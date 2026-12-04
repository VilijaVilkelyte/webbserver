// Tokenisering, parsning, utvärdering och jämförelse av SQL-resultat.

/* ================================================================
   SQL-MOTOR (förenklad, SQLite-lik)
   Stöd: SELECT [*|kolumner [AS alias]] FROM tabell
         [WHERE villkor] [ORDER BY kolumn [ASC|DESC], ...]
   Villkor: = != <> < > <= >=, AND, OR, NOT, ( ), BETWEEN,
            IS [NOT] NULL, [NOT] IN (...), [NOT] LIKE
   ================================================================ */
class SqlError extends Error {}

const KEYWORDS = new Set(['SELECT','FROM','WHERE','ORDER','BY','ASC','DESC','AND','OR','NOT','AS','BETWEEN','IS','NULL','IN','LIKE']);
const UNSUPPORTED = new Set(['LIMIT','DISTINCT','GROUP','HAVING','JOIN','INSERT','UPDATE','DELETE','COUNT','SUM','AVG','MIN','MAX','INNER','LEFT','UNION']);

function tokenize(src) {
  const toks = [];
  let i = 0, start = 0;
  const push = tok => { tok.pos = start; toks.push(tok); };
  const idStart = c => /[\p{L}_]/u.test(c);
  const idChar = c => /[\p{L}\p{N}_]/u.test(c);
  while (i < src.length) {
    const c = src[i];
    start = i;
    if (/\s/.test(c)) { i++; continue; }
    if ('“”„″'.includes(c)) throw new SqlError(`Använd vanliga raka citattecken, inte ${c}. Text skrivs inom enkla citattecken: 'text'.`);
    if ('‘’´`'.includes(c)) throw new SqlError(`Tecknet ${c} är inte ett citattecken i SQL. Text skrivs inom raka enkla citattecken: 'text'.`);
    if (c === '[' || c === ']') throw new SqlError('Hakparenteser [ ] ska inte användas. Skriv alias med mellanslag inom dubbla citattecken: AS "Mitt alias".');
    if (c === '-' && src[i + 1] === '-') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === "'") {
      let j = i + 1, s = '';
      for (;;) {
        if (j >= src.length) throw new SqlError("En text saknar avslutande enkelt citattecken ( ' ).");
        if (src[j] === "'") { if (src[j + 1] === "'") { s += "'"; j += 2; continue; } break; }
        s += src[j++];
      }
      push({ t: 'str', v: s, raw: src.slice(i, j + 1) }); i = j + 1; continue;
    }
    if (c === '"') {
      const j = src.indexOf('"', i + 1);
      if (j < 0) throw new SqlError('Ett alias saknar avslutande dubbelt citattecken ( " ).');
      push({ t: 'qid', v: src.slice(i + 1, j), raw: src.slice(i, j + 1) }); i = j + 1; continue;
    }
    const num = /^(\d+(\.\d+)?|\.\d+)/.exec(src.slice(i));
    if (num) {
      if (idChar(src[i + num[0].length] || '') && !/\d/.test(src[i + num[0].length])) {
        // t.ex. 2015abc – läs som identifierare
      } else { push({ t: 'num', v: parseFloat(num[0]), raw: num[0] }); i += num[0].length; continue; }
    }
    if (idStart(c) || /\d/.test(c)) {
      let j = i; while (j < src.length && idChar(src[j])) j++;
      const w = src.slice(i, j), up = w.toUpperCase();
      push(KEYWORDS.has(up) ? { t: 'kw', v: up, raw: w } : { t: 'id', v: w, raw: w });
      i = j; continue;
    }
    const two = src.slice(i, i + 2);
    if (two === '==') throw new SqlError('Använd ett likhetstecken = i SQL, inte ==.');
    if (['!=', '<>', '<=', '>='].includes(two)) { push({ t: 'op', v: two, raw: two }); i += 2; continue; }
    if ('=<>(),*;-'.includes(c)) { push({ t: 'op', v: c, raw: c }); i++; continue; }
    throw new SqlError(`Okänt tecken: ${c}`);
  }
  toks.push({ t: 'eof', raw: '', pos: src.length });
  toks.src = src;
  return toks;
}

// Stilregler: nyckelord med versaler och varje del av frågan på en egen rad
const MUST_UPPER = KEYWORDS;
const NEW_LINE = new Set(['SELECT','FROM','WHERE','ORDER']);
function styleCheck(toks) {
  const src = toks.src;
  for (const t of toks) {
    if (t.t !== 'kw') continue;
    if (MUST_UPPER.has(t.v) && t.raw !== t.v)
      throw new SqlError(`Skriv ${t.v === 'ORDER' || t.v === 'BY' ? 'ORDER BY' : t.v} med versaler (stora bokstäver). Du skrev "${t.raw}".`);
    if (t.v === 'BY') {
      const k = toks.indexOf(t);
      if (k === 0 || toks[k - 1].t !== 'kw' || toks[k - 1].v !== 'ORDER' || src.slice(toks[k - 1].pos, t.pos).includes('\n'))
        throw new SqlError('Skriv ORDER BY tillsammans på samma rad.');
    }
    if (NEW_LINE.has(t.v)) {
      const lineStart = src.lastIndexOf('\n', t.pos - 1) + 1;
      const before = src.slice(lineStart, t.pos);
      const name = t.v === 'ORDER' ? 'ORDER BY' : t.v;
      if (before.trim() !== '') throw new SqlError(`${name} ska börja på en ny rad.`);
      if (before !== '') throw new SqlError(`${name} ska stå först på raden, utan mellanslag eller tabb framför.`);
    }
  }
}

function describe(tok) { return tok.t === 'eof' ? 'slutet av frågan' : `"${tok.raw}"`; }

function parse(src) {
  const toks = tokenize(src);
  let p = 0;
  const peek = (o = 0) => toks[p + o];
  const next = () => toks[p++];
  const isKw = (k, o = 0) => peek(o).t === 'kw' && peek(o).v === k;
  const isOp = (k, o = 0) => peek(o).t === 'op' && peek(o).v === k;
  const unsupportedCheck = tok => {
    if (tok.t === 'id' && UNSUPPORTED.has(tok.v.toUpperCase()))
      throw new SqlError(`${tok.v.toUpperCase()} ingår inte i den här lektionen. Lös uppgiften med SELECT, FROM, WHERE och ORDER BY.`);
  };

  if (peek().t === 'eof') throw new SqlError('Skriv en SQL-fråga först.');
  styleCheck(toks);
  if (!isKw('SELECT')) { unsupportedCheck(peek()); throw new SqlError(`En fråga ska börja med SELECT (hittade ${describe(peek())}).`); }
  next();

  // SELECT-lista
  const items = [];
  if (isOp('*')) { next(); items.push({ star: true }); }
  else {
    for (;;) {
      const tok = peek();
      if (isKw('FROM')) throw new SqlError(items.length ? 'Det finns ett kommatecken för mycket precis före FROM.' : 'Du har inte skrivit vilka kolumner du vill visa efter SELECT.');
      unsupportedCheck(tok);
      if (tok.t === 'qid' || tok.t === 'str') throw new SqlError(`Kolumnnamn skrivs utan citattecken: ${tok.v}`);
      if (tok.t !== 'id') throw new SqlError(`Förväntade ett kolumnnamn efter SELECT men hittade ${describe(tok)}.`);
      next();
      const item = { name: tok.v };
      if (isKw('AS')) {
        next();
        const a = next();
        if (a.t === 'str') throw new SqlError(`Ett alias skrivs inom dubbla citattecken, inte enkla: AS "${a.v}".`);
        if (a.t !== 'id' && a.t !== 'qid') throw new SqlError(`Förväntade ett alias efter AS men hittade ${describe(a)}.`);
        if (a.t === 'qid' && !a.v.trim()) throw new SqlError('Aliaset är tomt.');
        item.alias = a.v;
      }
      items.push(item);
      if (isOp(',')) { next(); continue; }
      if (peek().t === 'qid' && item.alias === undefined)
        throw new SqlError(`Skriv AS före aliaset: ${tok.v} AS ${peek().raw}`);
      if ((peek().t === 'id' || peek().t === 'qid' || peek().t === 'str') && item.alias !== undefined)
        throw new SqlError(`Ett alias med mellanslag måste stå inom dubbla citattecken, t.ex. AS "${item.alias} ${peek().v} …".`);
      if (peek().t === 'id' || peek().t === 'qid' || peek().t === 'str')
        throw new SqlError(`Det verkar saknas ett kommatecken mellan ${describe(toks[p - 1])} och ${describe(peek())}. (Vill du byta rubrik? Skriv AS före aliaset.)`);
      break;
    }
  }

  if (!isKw('FROM')) {
    if (isKw('WHERE') || isKw('ORDER')) throw new SqlError('FROM saknas – ange vilken tabell du hämtar från innan WHERE/ORDER BY.');
    throw new SqlError(`Förväntade FROM men hittade ${describe(peek())}.`);
  }
  next();
  const tTok = next();
  if (tTok.t === 'qid' || tTok.t === 'str') throw new SqlError(`Tabellnamn skrivs utan citattecken: ${tTok.v}`);
  if (tTok.t !== 'id') throw new SqlError(`Förväntade ett tabellnamn efter FROM men hittade ${describe(tTok)}.`);
  const table = tTok.v;

  // Uttryck
  function parseOr() { let l = parseAnd(); while (isKw('OR')) { next(); l = { k: 'or', l, r: parseAnd() }; } return l; }
  function parseAnd() { let l = parseNot(); while (isKw('AND')) { next(); l = { k: 'and', l, r: parseNot() }; } return l; }
  function parseNot() { if (isKw('NOT')) { next(); return { k: 'not', e: parseNot() }; } return parseCmp(); }
  function parseCmp() {
    const l = parseOperand();
    const tok = peek();
    if (tok.t === 'op' && ['=', '!=', '<>', '<', '>', '<=', '>='].includes(tok.v)) { next(); return { k: 'cmp', op: tok.v, l, r: parseOperand() }; }
    let neg = false;
    if (isKw('NOT') && (isKw('BETWEEN', 1) || isKw('IN', 1) || isKw('LIKE', 1))) { next(); neg = true; }
    if (isKw('BETWEEN')) {
      next(); const lo = parseOperand();
      if (dateHint(peek())) throw new SqlError(`Något ser fel ut nära ${describe(peek())} efter BETWEEN.` + dateHint(peek()));
      if (!isKw('AND')) throw new SqlError(`BETWEEN behöver formen: BETWEEN värde1 AND värde2 (hittade ${describe(peek())}).`);
      next(); const hi = parseOperand();
      return { k: 'between', e: l, lo, hi, neg };
    }
    if (isKw('IN')) {
      next(); if (!isOp('(')) throw new SqlError('IN ska följas av en lista inom parentes, t.ex. IN (\'A\', \'B\').');
      next(); const list = [parseOperand()];
      while (isOp(',')) { next(); list.push(parseOperand()); }
      if (!isOp(')')) throw new SqlError('Listan efter IN saknar avslutande parentes.');
      next(); return { k: 'in', e: l, list, neg };
    }
    if (isKw('LIKE')) { next(); return { k: 'like', e: l, pat: parseOperand(), neg }; }
    if (isKw('IS')) {
      next(); let n = false; if (isKw('NOT')) { next(); n = true; }
      if (!isKw('NULL')) throw new SqlError(`IS används bara med NULL: IS NULL eller IS NOT NULL (hittade ${describe(peek())}).`);
      next(); return { k: 'isnull', e: l, neg: n };
    }
    return l;
  }
  function parseOperand() {
    const tok = next();
    if (tok.t === 'num') return { k: 'lit', v: tok.v };
    if (tok.t === 'str') return { k: 'lit', v: tok.v };
    if (tok.t === 'kw' && tok.v === 'NULL') return { k: 'lit', v: null };
    if (tok.t === 'id') { unsupportedCheck(tok); return { k: 'ref', name: tok.v }; }
    if (tok.t === 'qid') throw new SqlError(`Text skrivs inom enkla citattecken: '${tok.v}'. Dubbla citattecken används bara för alias.`);
    if (tok.t === 'op' && tok.v === '-') return { k: 'neg', e: parseOperand() };
    if (tok.t === 'op' && tok.v === '(') {
      const e = parseOr();
      if (!isOp(')')) throw new SqlError(dateHint(peek()) ? `Något ser fel ut nära ${describe(peek())}.` + dateHint(peek()) : `En parentes saknar sin avslutande ")" (hittade ${describe(peek())}).`);
      next(); return e;
    }
    if (tok.t === 'op' && tok.v === '=' ) throw new SqlError('Två operatorer i rad – kontrollera villkoret.');
    throw new SqlError(`Förväntade ett värde eller en kolumn men hittade ${describe(tok)}.`);
  }

  // Varje villkor måste vara en jämförelse, inte bara en kolumn eller ett värde
  function checkCond(n) {
    if (['and', 'or'].includes(n.k)) { checkCond(n.l); checkCond(n.r); return; }
    if (n.k === 'not') { checkCond(n.e); return; }
    if (['cmp', 'between', 'isnull', 'in', 'like'].includes(n.k)) return;
    const what = n.k === 'lit' ? (n.v === null ? 'NULL' : typeof n.v === 'string' ? `'${n.v}'` : n.v) : n.k === 'ref' ? n.name : 'ett värde';
    throw new SqlError(`${what} står ensamt i WHERE-villkoret. Varje villkor behöver en kolumn, en operator och ett värde, t.ex. Genre = 'Sci-fi'. Även efter AND/OR måste kolumnen skrivas igen.`);
  }
  const dateHint = t => t.t === 'op' && t.v === '-' ? " Datum skrivs som text inom enkla citattecken, t.ex. '2026-10-01'." : '';

  let where = null;
  if (isKw('WHERE')) {
    next();
    if (isKw('ORDER') || peek().t === 'eof') throw new SqlError('WHERE saknar ett villkor.');
    where = parseOr();
    checkCond(where);
    const t = peek();
    if (!(isKw('ORDER') || isOp(';') || t.t === 'eof')) {
      if (isOp(')')) throw new SqlError('Det finns en avslutande parentes ")" som saknar en startparentes "(".');
      if (dateHint(t)) throw new SqlError(`Något ser fel ut nära ${describe(t)} i WHERE-villkoret.` + dateHint(t));
      throw new SqlError(`Något ser fel ut nära ${describe(t)} i WHERE-villkoret. Saknas AND/OR, eller citattecken runt en text?`);
    }
  }

  const order = [];
  if (isKw('ORDER')) {
    next();
    if (!isKw('BY')) throw new SqlError('Det ska stå ORDER BY (BY saknas).');
    next();
    for (;;) {
      const tok = next();
      let ref;
      if (tok.t === 'id' || tok.t === 'qid') ref = { name: tok.v };
      else if (tok.t === 'str') throw new SqlError(`Kolumnnamn efter ORDER BY skrivs utan enkla citattecken: ORDER BY ${tok.v}. Med citattecken blir det en text och ingenting sorteras.`);
      else if (tok.t === 'num') throw new SqlError('Skriv kolumnens namn efter ORDER BY, inte ett nummer.');
      else throw new SqlError(`Förväntade en kolumn efter ORDER BY men hittade ${describe(tok)}.`);
      let desc = false;
      if (isKw('ASC')) next(); else if (isKw('DESC')) { next(); desc = true; }
      order.push({ ...ref, desc });
      if (isOp(',')) { next(); continue; }
      break;
    }
  }

  if (isKw('WHERE')) throw new SqlError('Fel ordning: WHERE måste stå före ORDER BY.');
  if (isKw('FROM')) throw new SqlError('FROM står på fel ställe – ordningen ska vara SELECT, FROM, WHERE, ORDER BY.');
  if (peek().t === 'eof') throw new SqlError('Frågan måste avslutas med semikolon ( ; ).');
  if (!isOp(';')) {
    if (isKw('SELECT')) throw new SqlError('Skriv bara en fråga åt gången i varje ruta.');
    unsupportedCheck(peek());
    throw new SqlError(`Oväntat ${describe(peek())} i slutet av frågan.`);
  }
  next();
  if (peek().t !== 'eof') {
    if (isKw('SELECT')) throw new SqlError('Skriv bara en fråga åt gången i varje ruta.');
    unsupportedCheck(peek());
    throw new SqlError(`Oväntat ${describe(peek())} i slutet av frågan.`);
  }
  return { items, table, where, order };
}

function toBool(v) { if (v === null || v === undefined) return null; if (typeof v === 'boolean') return v; if (typeof v === 'number') return v !== 0; const n = parseFloat(v); return isNaN(n) ? false : n !== 0; }
function isNumStr(s) { return typeof s === 'string' && /^\s*-?(\d+(\.\d+)?|\.\d+)\s*$/.test(s); }
function cmpVals(a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return null;
  if (typeof a === 'number' && typeof b === 'string' && isNumStr(b)) b = parseFloat(b);
  if (typeof b === 'number' && typeof a === 'string' && isNumStr(a)) a = parseFloat(a);
  if (typeof a === typeof b) return a < b ? -1 : a > b ? 1 : 0;
  return typeof a === 'number' ? -1 : 1;
}
function sortCmp(a, b) {
  const an = a === null || a === undefined, bn = b === null || b === undefined;
  if (an && bn) return 0; if (an) return -1; if (bn) return 1;
  if (typeof a !== typeof b) return typeof a === 'number' ? -1 : 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

function evalNode(n, row) {
  switch (n.k) {
    case 'lit': return n.v;
    case 'col': return row[n.i];
    case 'neg': { const v = evalNode(n.e, row); return v === null ? null : -v; }
    case 'cmp': {
      const c = cmpVals(evalNode(n.l, row), evalNode(n.r, row));
      if (c === null) return null;
      return { '=': c === 0, '!=': c !== 0, '<>': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[n.op];
    }
    case 'and': { const a = toBool(evalNode(n.l, row)), b = toBool(evalNode(n.r, row)); if (a === false || b === false) return false; if (a === null || b === null) return null; return true; }
    case 'or': { const a = toBool(evalNode(n.l, row)), b = toBool(evalNode(n.r, row)); if (a === true || b === true) return true; if (a === null || b === null) return null; return false; }
    case 'not': { const v = toBool(evalNode(n.e, row)); return v === null ? null : !v; }
    case 'between': {
      const v = evalNode(n.e, row), c1 = cmpVals(v, evalNode(n.lo, row)), c2 = cmpVals(v, evalNode(n.hi, row));
      const a = c1 === null ? null : c1 >= 0, b = c2 === null ? null : c2 <= 0;
      let r = (a === false || b === false) ? false : (a === null || b === null) ? null : true;
      return n.neg && r !== null ? !r : r;
    }
    case 'isnull': { const v = evalNode(n.e, row); const r = v === null || v === undefined; return n.neg ? !r : r; }
    case 'in': {
      const v = evalNode(n.e, row); if (v === null) return null;
      let found = false, sawNull = false;
      for (const x of n.list) { const c = cmpVals(v, evalNode(x, row)); if (c === null) sawNull = true; else if (c === 0) found = true; }
      const r = found ? true : sawNull ? null : false;
      return n.neg && r !== null ? !r : r;
    }
    case 'like': {
      const v = evalNode(n.e, row), pat = evalNode(n.pat, row);
      if (v === null || pat === null) return null;
      const re = new RegExp('^' + String(pat).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'is');
      const r = re.test(String(v));
      return n.neg ? !r : r;
    }
  }
  throw new SqlError('Internt fel i uttrycket.');
}

function runQuery(sql, tables) {
  const q = parse(sql);
  let table = tables.find(t => t.name === q.table);
  const near = tables.find(t => t.name.toLowerCase() === q.table.toLowerCase());
  if (!table && near) throw new SqlError(`Tabellen heter ${near.name} – skriv namnet exakt som det står, med samma stora och små bokstäver.`);
  if (!table) throw new SqlError(`Tabellen "${q.table}" finns inte. I den här övningen finns: ${tables.map(t => t.name).join(', ')}.`);
  const colIdx = name => {
    const i = table.columns.indexOf(name);
    if (i >= 0) return i;
    const j = table.columns.findIndex(c => c.toLowerCase() === name.toLowerCase());
    if (j >= 0) throw new SqlError(`Kolumnen heter ${table.columns[j]} – skriv namnet exakt som i tabellen, med samma stora och små bokstäver (du skrev ${name}).`);
    return -1;
  };
  const colList = table.columns.join(', ');

  // Kolumner i SELECT
  const out = [];
  for (const it of q.items) {
    if (it.star) table.columns.forEach((c, i) => out.push({ i, header: c }));
    else {
      const i = colIdx(it.name);
      if (i < 0) throw new SqlError(`Kolumnen "${it.name}" finns inte i tabellen ${table.name}. Tillgängliga kolumner: ${colList}.`);
      out.push({ i, header: it.alias !== undefined ? it.alias : table.columns[i] });
    }
  }

  // Lös upp kolumnnamn i WHERE
  function resolve(n) {
    if (!n) return n;
    if (n.k === 'ref') {
      const i = colIdx(n.name);
      if (i >= 0) return { k: 'col', i };
      let msg = `Kolumnen "${n.name}" finns inte i tabellen ${table.name}. Tillgängliga kolumner: ${colList}.`;
      msg += ` Om du menade texten ${n.name} måste den stå inom enkla citattecken: '${n.name}'.`;
      throw new SqlError(msg);
    }
    const c = { ...n };
    for (const key of ['l', 'r', 'e', 'lo', 'hi', 'pat']) if (c[key]) c[key] = resolve(c[key]);
    if (c.list) c.list = c.list.map(resolve);
    return c;
  }
  const where = resolve(q.where);

  // Siffror utan citattecken, text med citattecken
  const isNumCol = i => table.rows.every(r => r[i] === null || typeof r[i] === 'number');
  function typeCheck(n) {
    if (!n) return;
    const pairs = [];
    if (n.k === 'cmp') pairs.push([n.l, n.r], [n.r, n.l]);
    if (n.k === 'between') pairs.push([n.e, n.lo], [n.e, n.hi]);
    if (n.k === 'in') n.list.forEach(x => pairs.push([n.e, x]));
    for (const [a, b] of pairs) {
      if (a.k !== 'col') continue;
      const lit = b.k === 'lit' ? b : (b.k === 'neg' && b.e.k === 'lit' ? b.e : null);
      if (!lit || lit.v === null) continue;
      const col = table.columns[a.i];
      if (isNumCol(a.i) && typeof lit.v === 'string')
        throw new SqlError(`${col} innehåller siffror – skriv siffran utan citattecken: ${lit.v} (inte '${lit.v}').`);
      if (!isNumCol(a.i) && typeof lit.v === 'number')
        throw new SqlError(`${col} innehåller text – skriv värdet inom enkla citattecken: '${lit.v}'.`);
    }
    for (const key of ['l', 'r', 'e']) if (n[key] && typeof n[key] === 'object') typeCheck(n[key]);
  }
  typeCheck(where);

  // ORDER BY: alias först, sedan kolumn i tabellen, eller kolumnnummer
  const order = q.order.map(o => {
    const a = out.find(x => x.header === o.name);
    if (a) return { i: a.i, desc: o.desc };
    const i = colIdx(o.name);
    if (i < 0) throw new SqlError(`Kan inte sortera på "${o.name}" – den kolumnen finns inte. Tillgängliga kolumner: ${colList}.`);
    return { i, desc: o.desc };
  });

  let rows = table.rows.filter(r => !where || toBool(evalNode(where, r)) === true);
  if (order.length) {
    rows = rows.slice().sort((a, b) => {
      for (const o of order) { const c = sortCmp(a[o.i], b[o.i]); if (c) return o.desc ? -c : c; }
      return 0;
    });
  }
  return { columns: out.map(o => o.header), rows: rows.map(r => out.map(o => r[o.i])), ordered: order.length > 0 };
}

function compareResults(stu, exp) {
  const norm = h => String(h);
  const eh = exp.columns.map(norm), sh = stu.columns.map(norm);
  if (sh.length !== eh.length)
    return { level: 'err', msg: `Ditt resultat har ${sh.length} ${sh.length === 1 ? 'kolumn' : 'kolumner'}, men uppgiften vill ha ${eh.length}: ${exp.columns.join(', ')}.` };
  const map = eh.map(h => sh.indexOf(h));
  if (map.some(i => i < 0)) {
    const missing = exp.columns.filter((h, k) => map[k] < 0);
    const caseOnly = missing.find(m => sh.some(x => x.toLowerCase() === m.toLowerCase()));
    if (caseOnly) return { level: 'err', msg: `Rubriken ska skrivas exakt "${caseOnly}", med samma stora och små bokstäver.` };
    return { level: 'err', msg: `Kolumnerna stämmer inte. Uppgiften vill ha rubrikerna: ${exp.columns.join(', ')}. Det saknas: ${missing.join(', ')}.` };
  }
  const sk = stu.rows.map(r => JSON.stringify(map.map(i => r[i])));
  const ek = exp.rows.map(r => JSON.stringify(r));
  const sameSet = sk.length === ek.length && [...sk].sort().join('\n') === [...ek].sort().join('\n');
  if (!sameSet) {
    if (sk.length !== ek.length)
      return { level: 'err', msg: `Du får ${sk.length} ${sk.length === 1 ? 'rad' : 'rader'}, men rätt svar har ${ek.length}. Kontrollera villkoren i WHERE.` };
    return { level: 'err', msg: `Rätt antal rader (${ek.length}), men inte rätt rader. Kontrollera villkoren i WHERE.` };
  }
  if (exp.ordered && sk.join('\n') !== ek.join('\n'))
    return { level: 'warn', msg: 'Rätt rader, men i fel ordning. Kontrollera ORDER BY: vilken kolumn du sorterar på och om det ska vara ASC eller DESC.' };
  return { level: 'ok' };
}

/* ================================================================
   GRÄNSSNITT
   ================================================================ */

// Gränssnitt, navigering, svarskontroll och progress.
const STORAGE_KEY = 'sql-ovningar-lektion1-v4';

if (typeof document !== 'undefined') (function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const letters = 'abcdefghij';
  let state = { done: {}, wrong: {}, skipped: {}, code: {} };
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (s && s.code) state = { done: s.done || {}, wrong: s.wrong || {}, skipped: s.skipped || {}, code: s.code };
  } catch (e) {}
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} };
  const totalTasks = EXERCISES.reduce((n, ex) => n + ex.tasks.length, 0);
  const pages = [];
  let currentTask = 0;

  function tableHTML(columns, rows) {
    let h = '<div class="twrap"><table class="data"><thead><tr>' + columns.map(c => `<th>${esc(c)}</th>`).join('') + '</tr></thead><tbody>';
    for (const r of rows) h += '<tr>' + r.map(v => v === null || v === undefined ? '<td class="null">NULL</td>' : typeof v === 'number' ? `<td class="num">${esc(v)}</td>` : `<td>${esc(v)}</td>`).join('') + '</tr>';
    return h + '</tbody></table></div>';
  }

  const container = document.getElementById('exercises');

  EXERCISES.forEach((ex, xi) => {
    const n = xi + 1;
    const sec = document.createElement('section');
    sec.className = 'ex'; sec.id = 'ovning-' + n;
    let html = `<div class="ex-head"><h2>${n}. ${esc(ex.title)}</h2></div><div class="tables">`;
    for (const t of ex.tables) {
      html += `<p class="tcap">Tabell: <b>${esc(t.name)}</b></p>` + tableHTML(t.columns, t.rows);
      if (t.note) html += `<p class="tnote">${esc(t.note)}</p>`;
    }
    html += '</div>';
    sec.innerHTML = html;

    ex.tasks.forEach((task, ti) => {
      const key = `${n}${letters[ti]}`;
      const el = document.createElement('div');
      el.className = 'task';
      el.innerHTML = `<div class="task-text"><p>${task.text.replace(/<pre>([\s\S]*?)<\/pre>/g, (m, c) => '</p><pre>' + esc(c).replace(/&amp;#39;|&#39;/g, "'") + '</pre><p>')}</p></div>
        <div class="editor">
          <textarea spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Skriv din SQL-fråga här…" aria-label="SQL för övning ${n}${letters[ti]}"></textarea>
          <div class="actions">
            <button class="primary check" type="button">Kör</button>
          </div>
          <div class="feedback"></div>
          <div class="result"></div>
        </div>`;
      const ta = el.querySelector('textarea');
      ta.value = state.code[key] !== undefined ? state.code[key] : (task.starter || '');
      ta.rows = Math.max(4, ta.value.split('\n').length + 1);
      const fb = el.querySelector('.feedback'), res = el.querySelector('.result');
      const setFb = (level, msg) => { fb.className = 'feedback ' + level; fb.textContent = msg; };
      const markWrong = () => {
        if (state.done[key]) return;
        state.wrong[key] = true;
        save();
      };

      function exec() {
        const sql = ta.value.trim();
        state.code[key] = ta.value; save();
        res.innerHTML = '';
        if (!sql) { setFb('info', 'Skriv en SQL-fråga i rutan först.'); return; }
        let r;
        try { r = runQuery(sql, ex.tables); }
        catch (e) { markWrong(); setFb('err', (e instanceof SqlError ? 'Fel: ' : 'Oväntat fel: ') + e.message); return; }
        res.innerHTML = `<p class="rcount">Resultat: ${r.rows.length} ${r.rows.length === 1 ? 'rad' : 'rader'}</p>` + (r.rows.length ? tableHTML(r.columns, r.rows) : '<p class="rcount">Frågan gav inga rader.</p>');
        const exp = runQuery(task.solution, ex.tables);
        const c = compareResults(r, exp);
        if (c.level === 'ok') {
          setFb('ok', ['✓ Rätt! Bra jobbat.', '✓ Helt rätt!', '✓ Korrekt, snyggt!'][Math.floor(Math.random() * 3)]);
          state.done[key] = true;
          delete state.wrong[key];
          delete state.skipped[key];
          save();
          updateProgress();
        } else {
          markWrong();
          setFb(c.level, c.msg);
        }
      }
      el.querySelector('.check').addEventListener('click', exec);
      ta.addEventListener('keydown', e => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); exec(); }
        else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); }
      });
      ta.addEventListener('input', () => { state.code[key] = ta.value; save(); });
      sec.appendChild(el);
      pages.push({ section: sec, task: el, key });
    });
    container.appendChild(sec);
  });

  function showTask(index, scroll = false) {
    if (index < 0 || index >= pages.length) return;
    currentTask = index;
    pages.forEach((page, pageIndex) => {
      page.section.hidden = pageIndex !== currentTask;
      page.task.hidden = pageIndex !== currentTask;
    });
    document.getElementById('prevBtn').disabled = currentTask === 0;
    document.getElementById('nextBtn').disabled = currentTask === pages.length - 1;
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateProgress() {
    let done = 0;
    let skipped = 0;
    let taskNumber = 0;
    const progressBar = document.getElementById('progressBar');
    progressBar.innerHTML = '';
    EXERCISES.forEach((ex, xi) => {
      ex.tasks.forEach((_, ti) => {
        const key = `${xi + 1}${letters[ti]}`;
        const isDone = Boolean(state.done[key]);
        const isSkipped = !isDone && Boolean(state.skipped[key]);
        if (isDone) done++;
        if (isSkipped) skipped++;
        const segment = document.createElement('span');
        segment.className = isDone ? 'done' : isSkipped ? 'skipped' : '';
        segment.title = `Uppgift ${taskNumber + 1}: ${isDone ? 'klar' : isSkipped ? 'fel och överhoppad' : 'inte klar'}`;
        progressBar.appendChild(segment);
        taskNumber++;
      });
    });
    document.getElementById('progressText').textContent = `${done} av ${totalTasks} uppgifter klara`;
    progressBar.setAttribute('aria-label', `${done} av ${totalTasks} klara, ${skipped} felaktiga uppgifter överhoppade`);
  }

  showTask(currentTask);
  updateProgress();

  document.getElementById('prevBtn').addEventListener('click', () => showTask(currentTask - 1, true));
  document.getElementById('nextBtn').addEventListener('click', () => {
    const currentPage = pages[currentTask];
    if (state.wrong[currentPage.key] && !state.done[currentPage.key]) {
      state.skipped[currentPage.key] = true;
      save();
      updateProgress();
    }
    showTask(currentTask + 1, true);
  });
  const rules = document.getElementById('skrivregler');
  const rulesSummary = rules.querySelector('summary');
  rules.addEventListener('toggle', () => {
    rulesSummary.textContent = rules.open ? 'Dölj skrivregler' : 'Visa skrivregler';
  });
  document.getElementById('rulesLink').addEventListener('click', () => {
    rules.hidden = false;
    rules.open = true;
  });
})();

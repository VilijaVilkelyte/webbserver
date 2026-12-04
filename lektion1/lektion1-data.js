// Övningar och exempeldata för lektion 1.

const EXERCISES = [
{
  title: 'Hämta data med SELECT och FROM',
  trains: ['SELECT', 'FROM', '*'],
  concept: `<p><code>SELECT</code> väljer vilka kolumner du vill se och <code>FROM</code> anger vilken tabell de ska hämtas från. Stjärnan <code>*</code> betyder <em>alla kolumner</em>. Flera kolumner separeras med kommatecken.</p>
<pre>SELECT Namn, Ålder
FROM Husdjur;</pre>`,
  tables: [{ name: 'Spel', columns: ['ID','Titel','Genre','År','Pris','Betyg'], rows: [
    [1,'Minecraft','Sandlåda',2011,299,9],
    [2,'Fortnite','Battle royale',2017,0,7],
    [3,'Tetris','Pussel',1984,49,8],
    [4,'Rocket League','Sport',2015,0,8],
    [5,'Stardew Valley','Simulering',2016,149,9],
    [6,'Among Us','Socialt',2018,49,7]
  ]}],
  tasks: [
    { text: 'Visa <code>Titel</code>, <code>År</code> och <code>Pris</code> för alla spel.',
      hint: 'Samma som förra uppgiften, men med tre kolumner.',
      solution: 'SELECT Titel, År, Pris\nFROM Spel;' }
  ]
},
{
  title: 'Byt rubrik på kolumner med alias (AS)',
  trains: ['AS', 'alias', 'citattecken'],
  concept: `<p>Med <code>AS</code> ger du en kolumn en ny rubrik i resultatet, ett <em>alias</em>. Tabellen i databasen ändras inte. Undvik helst mellanslag i alias, men om du behöver dem måste aliaset stå inom dubbla citattecken.</p>
<pre>SELECT Namn AS Djurnamn
FROM Husdjur;

SELECT Ålder AS "Ålder i år"
FROM Husdjur;</pre>`,
  tables: [{ name: 'Meny', columns: ['ID','Rätt','Kategori','Pris','Kalorier','Vegetarisk'], rows: [
    [1,'Pizza Margherita','Huvudrätt',119,850,'Ja'],
    [2,'Hamburgare','Huvudrätt',139,950,'Nej'],
    [3,'Caesarsallad','Förrätt',95,450,'Nej'],
    [4,'Tomatsoppa','Förrätt',79,300,'Ja'],
    [5,'Kladdkaka','Efterrätt',65,500,'Ja'],
    [6,'Pannacotta','Efterrätt',69,400,'Ja']
  ]}],
  tasks: [
    { text: 'Visa <code>Rätt</code> och <code>Pris</code>. Priset ska ha rubriken <code>Pris i kronor</code> (med mellanslag).',
      hint: 'Ett alias med mellanslag måste stå inom dubbla citattecken: "Så här".',
      solution: 'SELECT Rätt, Pris AS "Pris i kronor"\nFROM Meny;' }
  ]
},
{
  title: 'Filtrera rader med WHERE',
  trains: ['WHERE', '=', '>', '<', '!='],
  concept: `<p><code>WHERE</code> begränsar sökningen till de rader som uppfyller ett villkor. Text skrivs inom enkla citattecken, siffror utan.</p>
<pre>SELECT *
FROM Husdjur
WHERE Art = 'Katt';

SELECT Namn
FROM Husdjur
WHERE Ålder >= 3;</pre>
<p>Operatorer: <code>=</code> lika med, <code>!=</code> eller <code>&lt;&gt;</code> inte lika med, <code>&gt;</code> större än, <code>&lt;</code> mindre än, <code>&gt;=</code> större än eller lika med, <code>&lt;=</code> mindre än eller lika med.</p>`,
  tables: [{ name: 'Böcker', columns: ['ID','Titel','Författare','Genre','Sidor','Utgivningsår'], rows: [
    [1,'Sagan om ringen','J.R.R. Tolkien','Fantasy',576,1954],
    [2,'Bröderna Lejonhjärta','Astrid Lindgren','Äventyr',230,1973],
    [3,'Män som hatar kvinnor','Stieg Larsson','Deckare',540,2005],
    [4,'1984','George Orwell','Dystopi',328,1949],
    [5,'Hungerspelen','Suzanne Collins','Dystopi',374,2008],
    [6,'Mio, min Mio','Astrid Lindgren','Fantasy',180,1954],
    [7,'Mördarens apa','Jakob Wegelius','Äventyr',610,2014]
  ]}],
  tasks: [
    { text: 'Visa all data om böckerna som är skrivna av <b>Astrid Lindgren</b>.',
      hint: "Text inom enkla citattecken: Författare = '…'",
      solution: "SELECT *\nFROM Böcker\nWHERE Författare = 'Astrid Lindgren';" }
  ]
},
{
  title: 'Flera villkor: AND, OR och NOT',
  trains: ['AND', 'OR', 'NOT', '>=', '<='],
  concept: `<p>Med <code>AND</code> måste <em>alla</em> villkor vara sanna. Med <code>OR</code> räcker det att <em>ett</em> villkor är sant. <code>NOT</code> vänder på ett villkor.</p>
<pre>SELECT *
FROM Husdjur
WHERE Art = 'Hund' AND Ålder < 5;

SELECT *
FROM Husdjur
WHERE Art = 'Hund' OR NOT Ålder > 10;</pre>`,
  tables: [{ name: 'Lägenheter', columns: ['ID','Stad','Rum','Kvm','Hyra','Balkong'], rows: [
    [1,'Stockholm',2,52,9800,'Ja'],
    [2,'Göteborg',3,72,10500,'Nej'],
    [3,'Malmö',1,32,6200,'Ja'],
    [4,'Stockholm',1,28,7900,'Nej'],
    [5,'Uppsala',3,80,11200,'Ja'],
    [6,'Göteborg',2,55,8400,'Ja'],
    [7,'Malmö',4,95,13900,'Nej']
  ]}],
  tasks: [
    { text: 'Visa <code>Stad</code>, <code>Kvm</code> och <code>Hyra</code> för lägenheter som är <b>större än 50 kvm</b>, <b>har balkong</b> och har en hyra på <b>högst 11 000 kr</b>.',
      hint: 'Tre villkor med AND emellan. "Högst" betyder <=.',
      solution: "SELECT Stad, Kvm, Hyra\nFROM Lägenheter\nWHERE Kvm > 50 AND Balkong = 'Ja' AND Hyra <= 11000;" }
  ]
},
{
  title: 'Intervall och saknade värden: BETWEEN och IS NULL',
  trains: ['BETWEEN', 'IS NULL', 'IS NOT NULL'],
  concept: `<p><code>BETWEEN a AND b</code> hittar värden i ett intervall, där både <code>a</code> och <code>b</code> räknas med. Datum skrivs som text i formatet <code>'ÅÅÅÅ-MM-DD'</code>.</p>
<p><code>NULL</code> betyder att ett värde <em>saknas</em>. Det går inte att skriva <code>= NULL</code>. Använd <code>IS NULL</code> eller <code>IS NOT NULL</code>.</p>
<pre>SELECT *
FROM Husdjur
WHERE Född BETWEEN '2020-01-01' AND '2020-12-31';

SELECT *
FROM Husdjur
WHERE Chip_nr IS NULL;</pre>`,
  tables: [{ name: 'Beställningar', columns: ['ID','Kund','Produkt','Belopp','Orderdatum','Leveransdatum','Kommentar'], rows: [
    [1,'Sara','Hörlurar',899,'2026-09-02','2026-09-05',null],
    [2,'Ali','Tangentbord',1299,'2026-09-15','2026-09-18','Lämna vid dörren'],
    [3,'Emma','Datormus',349,'2026-10-01',null,null],
    [4,'Jonas','Bildskärm',2499,'2026-10-12','2026-10-16','Ring innan leverans'],
    [5,'Lina','Webbkamera',599,'2026-10-28',null,'Presentförpackning'],
    [6,'Omar','USB-minne',149,'2026-11-03',null,null]
  ]}],
  tasks: [
    { text: 'Visa alla beställningar som <b>ännu inte har levererats</b> (de saknar leveransdatum).',
      hint: 'Ett saknat värde är NULL. Använd IS NULL.',
      solution: 'SELECT *\nFROM Beställningar\nWHERE Leveransdatum IS NULL;' }
  ]
},
{
  title: 'Sortera resultatet med ORDER BY',
  trains: ['ORDER BY', 'ASC', 'DESC', 'flera nivåer'],
  concept: `<p><code>ORDER BY</code> sorterar resultatet. <code>ASC</code> betyder stigande (A–Ö, lägst först) och är standard. <code>DESC</code> betyder fallande (Ö–A, högst först). Du kan sortera på flera kolumner: den andra kolumnen avgör ordningen när två rader har samma värde i den första.</p>
<pre>SELECT Namn, Ålder
FROM Husdjur
ORDER BY Ålder DESC;

SELECT Namn, Art, Ålder
FROM Husdjur
ORDER BY Art ASC, Ålder DESC;</pre>`,
  tables: [{ name: 'Städer', note: 'Temperatur = medeltemperatur i november (°C).', columns: ['ID','Stad','Land','Temperatur','Nederbörd_mm','Invånare_tusen'], rows: [
    [1,'Stockholm','Sverige',4,38,985],
    [2,'Göteborg','Sverige',6,72,600],
    [3,'Oslo','Norge',2,55,710],
    [4,'Bergen','Norge',7,140,290],
    [5,'Köpenhamn','Danmark',5,48,660],
    [6,'Aarhus','Danmark',3,50,290],
    [7,'Kiruna','Sverige',-8,30,23]
  ]}],
  tasks: [
    { text: 'Visa <code>Land</code>, <code>Stad</code> och <code>Nederbörd_mm</code>. Sortera först efter <b>land (A–Ö)</b> och sedan, inom samma land, efter <b>nederbörd (mest först)</b>.',
      hint: 'ORDER BY kolumn1 ASC, kolumn2 DESC',
      solution: 'SELECT Land, Stad, Nederbörd_mm\nFROM Städer\nORDER BY Land ASC, Nederbörd_mm DESC;' }
  ]
},
{
  title: 'Fotbollsspelare: WHERE + ORDER BY',
  fromLesson: true,
  trains: ['WHERE', 'OR', 'ORDER BY', 'flera nivåer'],
  concept: `<p>När du kombinerar flera delar ska de alltid stå i den här ordningen: <code>SELECT</code> → <code>FROM</code> → <code>WHERE</code> → <code>ORDER BY</code>.</p>
<pre>SELECT Namn, Ålder
FROM Husdjur
WHERE Art = 'Katt'
ORDER BY Ålder DESC;</pre>`,
  tables: [{ name: 'Fotbollsspelare', columns: ['ID','Namn','Klubb','Mål','Ålder','Nationalitet'], rows: [
    [1,'Lionel Messi','Inter Miami',20,38,'Argentina'],
    [2,'Erling Haaland','Manchester City',22,25,'Norge'],
    [3,'Alexander Isak','Liverpool',23,26,'Sverige'],
    [4,'Kylian Mbappé','Real Madrid',31,26,'Frankrike'],
    [5,'Lewandowski','Barcelona',27,37,'Polen']
  ]}],
  tasks: [
    { text: 'Hitta spelare som har gjort <b>fler än 25 mål</b> förra säsongen <b>eller</b> spelar för <b>Inter Miami</b>. Visa <code>Namn</code>, <code>Klubb</code> och <code>Mål</code> och sortera efter mål från <b>lägst till högst</b>.',
      hint: "WHERE Mål > 25 OR Klubb = '…' och sedan ORDER BY.",
      solution: "SELECT Namn, Klubb, Mål\nFROM Fotbollsspelare\nWHERE Mål > 25 OR Klubb = 'Inter Miami'\nORDER BY Mål ASC;" }
  ]
},
{
  title: 'Kombinera allt och använd parenteser',
  trains: ['AND + OR', '( )', 'BETWEEN', 'AS', 'ORDER BY'],
  concept: `<p>SQL räknar <code>AND</code> <em>före</em> <code>OR</code>, ungefär som gånger kommer före plus i matematik. Blandar du dem behöver du parenteser för att få rätt betydelse.</p>
<pre>-- Hundar eller katter som är yngre än 5 år:
SELECT *
FROM Husdjur
WHERE (Art = 'Hund' OR Art = 'Katt') AND Ålder < 5;</pre>
<p>Utan parenteserna skulle frågan betyda: <em>alla hundar</em>, plus katter yngre än 5.</p>`,
  tables: [{ name: 'Produkter', columns: ['ID','Namn','Kategori','Pris','Lager','Betyg'], rows: [
    [1,'Trådlösa hörlurar','Elektronik',1499,12,4.5],
    [2,'Löparskor','Sport',1199,0,4.2],
    [3,'Yogamatta','Sport',299,25,4.7],
    [4,'Laddare USB-C','Elektronik',249,40,3.9],
    [5,'Ryggsäck','Väskor',699,8,4.4],
    [6,'Smartklocka','Elektronik',2999,3,4.1],
    [7,'Vattenflaska','Sport',149,0,4.8],
    [8,'Laptopväska','Väskor',549,15,3.6]
  ]}],
  tasks: [
    { text: 'Visa <code>Namn</code>, <code>Kategori</code> och <code>Betyg</code> för produkter i kategorierna <b>Sport eller Väskor</b> som har betyget <b>4.4 eller högre</b>. Högst betyg först.',
      hint: 'Sätt parenteser runt OR-delen: (Kategori = … OR Kategori = …) AND Betyg >= 4.4. Decimaltal skrivs med punkt.',
      solution: "SELECT Namn, Kategori, Betyg\nFROM Produkter\nWHERE (Kategori = 'Sport' OR Kategori = 'Väskor') AND Betyg >= 4.4\nORDER BY Betyg DESC;" }
  ]
},
{
  title: 'SQL för en dynamisk webbplats',
  trains: ['allt hittills', 'från krav till SQL'],
  concept: `<p>Du bygger backend till streamingtjänsten <b>StreamIT</b>. Varje uppgift motsvarar en sida eller funktion på webbplatsen. PHP-koden skickar din SQL-fråga till databasen och visar resultatet som HTML, och samma sida visar olika innehåll beroende på vad användaren väljer. Det är det som gör sidan dynamisk.</p>
<p>Läs kraven noga och översätt dem till SQL. Tänk på att "och" i vardagsspråk ibland betyder <code>OR</code> i SQL.</p>`,
  tables: [{ name: 'Filmer', note: 'Åldersgräns 0 = barntillåten. NULL i Betyg = filmen har inte fått något betyg än.', columns: ['ID','Titel','Genre','År','Längd_min','Betyg','Åldersgräns'], rows: [
    [1,'Nattens ekon','Skräck',2019,104,6.8,15],
    [2,'Kodknäckarna','Thriller',2022,118,7.9,11],
    [3,'Rymdkadetterna','Sci-fi',2015,132,8.3,7],
    [4,'Sommarlov i Visby','Komedi',2023,95,6.1,0],
    [5,'Den sista servern','Sci-fi',2024,141,null,15],
    [6,'Spöket i skolan','Skräck',2021,88,5.4,11],
    [7,'Datalogens dilemma','Drama',2018,126,8.7,11],
    [8,'Pixelpiraterna','Animerat',2020,92,7.4,0],
    [9,'Molnet','Thriller',2025,110,null,15],
    [10,'Algoritmen','Drama',2016,101,7.1,15],
    [11,'Brandväggen','Thriller',2020,99,6.9,15],
    [12,'Månbasen','Sci-fi',2019,115,7.6,11]
  ]}],
  tasks: [
    { text: '<b>Sökfiltret:</b> En användare har valt genrerna <b>Thriller och Sci-fi</b>, filmer från <b>2015 till och med 2023</b>, och vill <b>inte</b> se filmer med åldersgräns 15. Visa <code>Titel</code>, <code>Genre</code> och <code>År</code>. Sortera efter genre (A–Ö) och sedan efter år (nyast först).',
      hint: 'En film kan inte vara både Thriller och Sci-fi samtidigt, så det blir OR (inom parentes!). Använd BETWEEN för åren och != för åldersgränsen.',
      solution: "SELECT Titel, Genre, År\nFROM Filmer\nWHERE (Genre = 'Thriller' OR Genre = 'Sci-fi')\n  AND År BETWEEN 2015 AND 2023\n  AND Åldersgräns != 15\nORDER BY Genre ASC, År DESC;" }
  ]
},
{
  title: 'Mästarprovet: en avancerad fråga',
  trains: ['parenteser', 'IS NULL', 'datum', 'AS', 'ORDER BY', 'allt'],
  concept: `<p>Tabellen nedan kommer från skolans elevportal. Nu kombinerar du allt du har lärt dig i en och samma fråga.</p>
<p>Datum i formatet <code>'ÅÅÅÅ-MM-DD'</code> kan jämföras med <code>&lt;</code> och <code>&gt;</code>. Ett tidigare datum räknas som mindre.</p>`,
  tables: [{ name: 'Användare', note: 'NULL i Senast_inloggad = har aldrig loggat in.', columns: ['ID','Användarnamn','Roll','Klass','Poäng','Senast_inloggad','Aktiv'], rows: [
    [1,'anna_k','elev','TE22',340,'2026-11-17','Ja'],
    [2,'bjorn99','elev','TE22',120,'2026-09-03','Ja'],
    [3,'c.lind','lärare',null,null,'2026-11-18','Ja'],
    [4,'dino_x','elev','TE23',510,null,'Nej'],
    [5,'ella.s','elev','TE23',275,'2026-11-10','Ja'],
    [6,'farah_m','elev','TE22',455,'2026-10-29','Ja'],
    [7,'g.berg','admin',null,null,'2026-11-01','Ja'],
    [8,'hugo_t','elev','TE23',90,'2026-08-21','Nej'],
    [9,'isak.n','elev','TE22',275,'2026-11-15','Ja'],
    [10,'julia_p','lärare',null,null,null,'Nej']
  ]}],
  tasks: [
    { text: 'Rektorn vill ha en lista över <b>elever</b> som kan behöva stöd. En elev ska vara med om <b>minst ett</b> av följande stämmer:<br>• eleven har inte loggat in sedan 1 oktober 2026 (senast inloggad <b>före 2026-10-01</b>)<br>• eleven har <b>aldrig loggat in</b><br>• eleven har <b>färre än 150 poäng</b><br><br>Visa <code>Användarnamn</code> med rubriken <code>Elev</code>, <code>Klass</code>, <code>Poäng</code> och <code>Senast_inloggad</code> med rubriken <code>Senast inloggad</code>. Sortera efter <b>klass (A–Ö)</b> och sedan efter <b>poäng (lägst först)</b>.',
      hint: "Bygg villkoret i delar: Roll = 'elev' AND ( … OR … OR … ). Den som aldrig loggat in har NULL, och NULL fångas bara med IS NULL. En jämförelse med < missar alltså de raderna.",
      solution: "SELECT Användarnamn AS Elev, Klass, Poäng, Senast_inloggad AS \"Senast inloggad\"\nFROM Användare\nWHERE Roll = 'elev'\n  AND (Senast_inloggad < '2026-10-01'\n       OR Senast_inloggad IS NULL\n       OR Poäng < 150)\nORDER BY Klass ASC, Poäng ASC;" }
  ]
}
];

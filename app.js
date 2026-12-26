'use strict';
{
/* ---------- Helfer und Speicher ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const speicher = {
  lies(k, sonst) { try { const v = localStorage.getItem('sz.' + k); return v === null ? sonst : JSON.parse(v); } catch { return sonst; } },
  schreib(k, v) { try { localStorage.setItem('sz.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
const alleDienste = Object.keys(DIENSTE);
let key = speicher.lies('key', '');
let an = speicher.lies('dienste', alleDienste).filter(d => DIENSTE[d]);
let liste = speicher.lies('liste', []);
let tab = 'start', blatt = null;
const start = { dienst: '', genre: '', alle: '', sort: 'beliebt' };
const zufall = { typ: '', dienst: '', genre: '', max: 0 };
let suchtext = '', listenFilter = 'offen';

// Genre-Nummern von TMDB: [Film, Serie]. null = gibt es dort nicht.
const GENRES = { Action: [28, 10759], Abenteuer: [12, 10759], Komödie: [35, 35], Krimi: [80, 80], Thriller: [53, null], Drama: [18, 18], 'Sci-Fi': [878, 10765], Fantasy: [14, 10765], Horror: [27, null], Liebe: [10749, null], Animation: [16, 16], Familie: [10751, 10751], Doku: [99, 99], Mystery: [9648, 9648], Reality: [null, 10764] };

/* ---------- TMDB ---------- */
const merker = new Map();
async function tmdb(pfad, params = {}, versuch = 0) {
  if (!key) throw new Error('kein-schluessel');
  const u = new URL('https://api.themoviedb.org/3/' + pfad);
  const p = { language: 'de-DE', ...params };
  for (const k in p) if (p[k] !== '' && p[k] != null) u.searchParams.set(k, p[k]);
  const id = u.href;
  if (merker.has(id)) return merker.get(id);
  // Kurzer Schlüssel (32 Zeichen) oder langes "Lesezugriffstoken" – beides geht.
  const kopf = {};
  if (key.length > 40) kopf.Authorization = 'Bearer ' + key; else u.searchParams.set('api_key', key);
  let r;
  try { r = await fetch(u, { headers: kopf }); } catch { throw new Error('offline'); }
  if (r.status === 401) throw new Error('schluessel-falsch');
  if (r.status === 429 && versuch < 2) { await new Promise(f => setTimeout(f, 1200)); return tmdb(pfad, params, versuch + 1); }
  if (!r.ok) throw new Error('tmdb-' + r.status);
  const j = await r.json();
  if (merker.size > 300) merker.clear();
  merker.set(id, j);
  return j;
}
const FEHLER = { 'kein-schluessel': 'Mir fehlt noch dein TMDB-Schlüssel. Trag ihn unter „Optionen“ ein.', offline: 'Kein Netz. Selbst der beste Film braucht WLAN.', 'schluessel-falsch': 'TMDB mag deinen Schlüssel nicht. Prüf ihn bitte unter „Optionen“.' };
const fehlertext = e => FEHLER[e.message] || 'TMDB antwortet gerade nicht richtig. Versuch es gleich noch mal.';
const bild = (p, w) => p && /^\/[\w.-]+$/.test(p) ? `https://image.tmdb.org/t/p/${w}${p}` : '';
const jahr = x => (x.release_date || x.first_air_date || '').slice(0, 4);
const normal = (x, typ) => ({ typ: typ || x.media_type, id: x.id, titel: x.title || x.name || x.original_title || x.original_name || '?', jahr: jahr(x), poster: x.poster_path || '', hinter: x.backdrop_path || '', note: x.vote_count ? x.vote_average : 0, text: x.overview || '' });
const note = n => n ? '★ ' + n.toFixed(1).replace('.', ',') : '';
const art = t => t === 'movie' ? 'Film' : 'Serie';

/* Anbieter-Nummern (Netflix hat z. B. mehrere: mit und ohne Werbung) holt sich die App selbst. */
let anbieterIds;
async function idsFuer(dienste) {
  if (!anbieterIds) {
    const m = {};
    try {
      const a = await Promise.all(['movie', 'tv'].map(t => tmdb('watch/providers/' + t, { watch_region: 'DE' })));
      a.flatMap(x => x.results || []).forEach(x => { const d = dienstVon(x.provider_name); if (d) (m[d] = m[d] || new Set()).add(x.provider_id); });
      anbieterIds = m;
    } catch (e) { if (/schluessel|offline/.test(e.message)) throw e; }
    if (!anbieterIds) return dienste.flatMap(d => DIENSTE[d].notfallIds).join('|');
  }
  return dienste.flatMap(d => anbieterIds[d] ? [...anbieterIds[d]] : DIENSTE[d].notfallIds).join('|');
}
async function entdecke(typ, { dienst, genre }, extra = {}) {
  const g = genre ? GENRES[genre][typ === 'movie' ? 0 : 1] : '';
  const wahl = dienst ? [dienst] : an;
  if (g === null || !wahl.length) return { results: [], total_pages: 0 };
  return tmdb('discover/' + typ, { watch_region: 'DE', region: 'DE', with_watch_providers: await idsFuer(wahl), with_watch_monetization_types: 'flatrate|free|ads', with_genres: g, include_adult: false, sort_by: 'popularity.desc', ...extra });
}

/* Anbieterdaten aufteilen: im Abo (meine / andere) und leihen/kaufen */
function verteile(daten) {
  const de = (daten && daten.results && daten.results.DE) || {}, abo = new Map(), kauf = new Map();
  for (const [k, wie] of [['flatrate', ''], ['free', 'kostenlos'], ['ads', 'mit Werbung']])
    for (const p of de[k] || []) if (!abo.has(p.provider_id)) abo.set(p.provider_id, { name: p.provider_name, logo: p.logo_path, dienst: dienstVon(p.provider_name), wie });
  for (const [k, wie] of [['rent', 'leihen'], ['buy', 'kaufen']])
    for (const p of de[k] || []) { const x = kauf.get(p.provider_id); if (x) x.wie += ' oder ' + wie; else kauf.set(p.provider_id, { name: p.provider_name, logo: p.logo_path, wie }); }
  const a = [...abo.values()].map(p => ({ ...p, mein: !!p.dienst && an.includes(p.dienst) })).sort((x, y) => y.mein - x.mein);
  return { abo: a, kauf: [...kauf.values()], meine: alleDienste.filter(d => a.some(p => p.mein && p.dienst === d)) };
}

/* ---------- Wikidata: Titel-IDs der Dienste ---------- */
const wikiMerker = speicher.lies('wiki', {});
async function wikidata(params) {
  const u = new URL('https://www.wikidata.org/w/api.php');
  Object.entries({ format: 'json', origin: '*', ...params }).forEach(([k, v]) => u.searchParams.set(k, v));
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6000);
  try { const r = await fetch(u, { signal: stop.signal }); if (!r.ok) throw 0; const j = await r.json(); if (j.error) throw 0; return j; } finally { clearTimeout(t); }
}
async function titelIds(typ, id, q) {
  const k = typ + id, alt = wikiMerker[k];
  if (alt && Date.now() - alt.t < 14 * 864e5) return alt.ids;
  if (!/^Q\d+$/.test(q || '')) {
    const s = await wikidata({ action: 'query', list: 'search', srlimit: 1, srsearch: `haswbstatement:${typ === 'movie' ? 'P4947' : 'P4983'}=${id}` });
    q = s.query && s.query.search[0] && s.query.search[0].title;
  }
  let ids = {};
  if (/^Q\d+$/.test(q || '')) {
    const j = await wikidata({ action: 'wbgetentities', ids: q, props: 'claims' });
    ids = idsAusClaims((Object.values(j.entities || {})[0] || {}).claims);
  }
  wikiMerker[k] = { t: Date.now(), ids };
  const alle = Object.entries(wikiMerker);
  if (alle.length > 400) alle.sort((a, b) => a[1].t - b[1].t).slice(0, 100).forEach(([x]) => delete wikiMerker[x]);
  speicher.schreib('wiki', wikiMerker);
  return ids;
}

/* ---------- Bausteine ---------- */
const gemerkt = (typ, id) => liste.find(x => x.typ === typ && x.id === id);
const poster = (x, w = 'w342', hak = true) => `<div class="poster"><i>${esc(x.titel)}</i>${bild(x.poster, w) ? `<img loading="lazy" alt="" src="${bild(x.poster, w)}">` : ''}${hak && (gemerkt(x.typ, x.id) || {}).gesehen ? '<span class="hak">gesehen</span>' : ''}</div>`;
const karte = x => `<button class="karte" data-auf="${x.typ}/${x.id}">${poster(x)}<b>${esc(x.titel)}</b><small>${[x.jahr, note(x.note)].filter(Boolean).join(' · ')}</small></button>`;
const chips = (name, werte, aktiv, label) => `<div class="chips" role="group" aria-label="${label}">${werte.map(([w, t]) => `<button data-chip="${name}" data-wert="${esc(w)}" aria-pressed="${String(w) === String(aktiv)}">${esc(t)}</button>`).join('')}</div>`;
const dienstChips = (name, a) => chips(name, [['', 'Alle Dienste'], ...an.map(d => [d, DIENSTE[d].name])], a, 'Dienst');
const genreChips = (name, a) => chips(name, [['', 'Alle Genres'], ...Object.keys(GENRES).map(g => [g, g])], a, 'Genre');
const leer = (h, p, knopf = '') => `<div class="leer auf"><h2>${h}</h2><p class="dim">${p}</p>${knopf}</div>`;
const problem = e => leer('Filmriss!', esc(fehlertext(e)), `<div class="stapel"><button class="btn" data-a="neu">Noch mal versuchen</button></div>`);
const lader = n => '<div><div class="poster lade"></div></div>'.repeat(n);
let toastUhr, rueck;
function toast(text, knopf, tun) {
  rueck = tun; $('#toast').innerHTML = `<span>${esc(text)}</span>${knopf ? `<button data-a="rueck">${esc(knopf)}</button>` : ''}`;
  $('#toast').classList.add('da'); clearTimeout(toastUhr); toastUhr = setTimeout(() => $('#toast').classList.remove('da'), 5000);
}

/* ---------- Der große Knopf ---------- */
const WEG = { abspielen: 'startet direkt den Film', titel: 'direkt zum Titel', suche: 'öffnet die Suche, Name wird kopiert', kopieren: 'Name wird kopiert, dort einfach in die Suche einfügen' };
const linkAttr = (l, d, titel) => `href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" data-weg="${l.art}" data-dienst="${d}"${l.kopieren ? ` data-kopie="${esc(titel)}"` : ''}`;
function losKnopf(f) {
  if (!f.meine.length) {
    const wo = f.abo.length ? 'Im Abo bei: ' + f.abo.map(p => p.name).join(', ') + '.' : f.kauf.length ? 'Gibt es aber zum Leihen oder Kaufen.' : 'In Deutschland gerade nirgends im Angebot.';
    return `<div class="nix"><b>Läuft bei keinem deiner Dienste</b>${esc(wo)}</div>`;
  }
  if (f.meine.length > 1) return `<button class="btn los" data-a="waehlen">Jetzt ansehen<small>${esc(f.meine.map(d => DIENSTE[d].name).join(' oder '))}</small></button>`;
  const d = f.meine[0], l = baueLink(d, f.ids, f.titel, f.typ);
  return `<a class="btn los" ${linkAttr(l, d, f.titel)}>Jetzt ansehen<small>${esc(DIENSTE[d].name)}: ${f.ids ? WEG[l.art] : 'suche den direkten Weg …'}</small></a>`;
}
function zeigeAuswahl(f) {
  $('#pick').innerHTML = `<h2>Wo darf’s sein?</h2>${f.meine.map(d => { const l = baueLink(d, f.ids, f.titel, f.typ); return `<a class="btn los" style="background:${DIENSTE[d].farbe};color:#fff" ${linkAttr(l, d, f.titel)}>${DIENSTE[d].name}<small>${WEG[l.art]}</small></a>`; }).join('')}<button class="btn" data-a="pick-zu">Doch nicht</button>`;
  $('#pick').hidden = false; $('#pick').focus();
}

async function ladeTitel(typ, id) {
  const j = await tmdb(`${typ}/${id}`, { append_to_response: 'watch/providers,external_ids' });
  const f = { ...normal(j, typ), genres: (j.genres || []).map(g => g.name), wikidata: (j.external_ids || {}).wikidata_id, roh: j['watch/providers'], ids: null,
    dauer: typ === 'movie' ? j.runtime : ((j.episode_run_time || [])[0] || (j.last_episode_to_air || {}).runtime || 0), staffeln: j.number_of_seasons };
  if (!f.text) { try { f.text = (await tmdb(`${typ}/${id}`, { language: 'en-US' })).overview || ''; f.englisch = !!f.text; } catch {} }
  return Object.assign(f, verteile(f.roh));
}
function sucheIds(f, fertig) {
  if (!f.meine.length) return;
  titelIds(f.typ, f.id, f.wikidata).catch(() => ({})).then(ids => { f.ids = ids; fertig(); });
}
const dauer = f => f.dauer ? (f.dauer >= 60 ? `${Math.floor(f.dauer / 60)} Std. ${f.dauer % 60} Min.` : `${f.dauer} Min.`) + (f.typ === 'tv' ? ' pro Folge' : '') : '';

/* ---------- Detailblatt ---------- */
async function oeffne(typ, id, ohneVerlauf) {
  const ich = blatt = { typ, id };
  if (!ohneVerlauf) history.pushState({ blatt: typ + '/' + id }, '');
  const s = $('#sheet'); s.hidden = $('#shade').hidden = false; document.body.classList.add('zu');
  s.innerHTML = `<div class="rolle"><div class="bild lade"></div></div><div class="fuss"><button class="btn" data-a="zu">Schließen</button></div>`; s.focus();
  try {
    const f = await ladeTitel(typ, id);
    if (blatt !== ich) return;
    ich.f = f; malBlatt(); sucheIds(f, () => { if (blatt === ich) malFuss(); });
  } catch (e) { if (blatt === ich) s.querySelector('.rolle').innerHTML = leer('Filmriss!', esc(fehlertext(e))); }
}
function malBlatt() {
  const f = blatt.f, reihe = p => `<li class="${p.mein ? 'mein' : 'fremd'}">${bild(p.logo, 'w92') ? `<img alt="" src="${bild(p.logo, 'w92')}">` : ''}${esc(p.name)}<small>${esc([p.mein ? 'dein Dienst' : '', p.wie].filter(Boolean).join(', '))}</small></li>`;
  $('#sheet').innerHTML = `<div class="rolle"><div class="bild">${bild(f.hinter || f.poster, 'w780') ? `<img alt="" src="${bild(f.hinter || f.poster, 'w780')}">` : ''}</div>
  <div class="titel">${poster(f, 'w342', false)}<h1 style="font-size:${f.titel.length > 28 ? 25 : 31}px;padding-top:62px">${esc(f.titel)}</h1></div>
  <p class="daten"><b>${note(f.note) || 'Noch keine Bewertung'}</b>${[art(f.typ), f.jahr, dauer(f), f.typ === 'tv' && f.staffeln ? f.staffeln + (f.staffeln > 1 ? ' Staffeln' : ' Staffel') : ''].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</p>
  <p class="klein dim" style="margin-top:4px">${esc(f.genres.join(', '))}</p>
  <p class="txt">${esc(f.text || 'Keine Beschreibung vorhanden. Mut zur Überraschung!')}</p>${f.englisch ? '<p class="klein dim">Eine deutsche Beschreibung gibt es leider nicht.</p>' : ''}
  <section class="anb"><h3>Im Abo enthalten</h3>${f.abo.length ? `<ul>${f.abo.map(reihe).join('')}</ul>` : '<p class="dim">Bei keinem Dienst in Deutschland.</p>'}</section>
  <section class="anb"><h3>Leihen oder kaufen</h3>${f.kauf.length ? `<ul>${f.kauf.map(reihe).join('')}</ul>` : '<p class="dim">Kein Angebot gefunden.</p>'}</section>
  <div id="wege"></div><p class="klein dim" style="margin-top:20px">Filmdaten: TMDB. Verfügbarkeit: JustWatch.</p></div><div class="fuss"></div>`;
  malFuss();
}
function malFuss() {
  const f = blatt && blatt.f; if (!f) return; const g = gemerkt(f.typ, f.id);
  $('#sheet .fuss').innerHTML = `${losKnopf(f)}<div class="drei"><button class="btn" data-a="merken" aria-pressed="${!!g}">${g ? 'Gemerkt' : 'Merken'}</button><button class="btn" data-a="gesehen" aria-pressed="${!!(g && g.gesehen)}">Gesehen</button><button class="btn" data-a="zu">Schließen</button></div>`;
  const offen = !!$('#wege details[open]');
  const w = f.ids ? f.meine.flatMap(d => andereWege(d, f.ids, f.titel, f.typ).map(l => `<a class="btn" ${linkAttr(l, d, f.titel)}>${DIENSTE[d].name}: ${l.art === 'titel' ? 'Titelseite statt Abspielen' : l.art === 'suche' ? 'Suche öffnen' : 'öffnen, Name kopieren'}</a>`)) : [];
  $('#wege').innerHTML = w.length ? `<details${offen ? ' open' : ''}><summary>Falscher Titel oder geht nicht auf?</summary>${w.join('')}</details>` : '';
}
function schliesse() {
  blatt = null; $('#sheet').hidden = $('#shade').hidden = $('#pick').hidden = true; $('#sheet').innerHTML = ''; document.body.classList.remove('zu');
  if (tab === 'liste') zeichne(true);
}

/* ---------- Merkliste ---------- */
const sichere = () => { if (!speicher.schreib('liste', liste)) toast('Speichern hat nicht geklappt. Ist der Handyspeicher voll?'); };
function merke(f, gesehen = false) { liste.unshift({ typ: f.typ, id: f.id, titel: f.titel, jahr: f.jahr, poster: f.poster, note: f.note, gesehen, seit: Date.now() }); sichere(); }
function vergiss(typ, id) {
  const i = liste.findIndex(x => x.typ === typ && x.id === id); if (i < 0) return;
  const [weg] = liste.splice(i, 1); sichere();
  toast(`„${weg.titel}“ ist raus.`, 'Zurückholen', () => { if (!gemerkt(typ, id)) liste.splice(i, 0, weg); sichere(); if (tab === 'liste') zeichne(true); malFuss(); });
}
function saubereListe(roh) {
  const a = Array.isArray(roh) ? roh : roh && roh.merkliste;
  if (!Array.isArray(a)) throw new Error('format');
  return a.filter(x => x && (x.typ === 'movie' || x.typ === 'tv') && Number.isInteger(x.id) && x.id > 0 && typeof x.titel === 'string')
    .map(x => ({ typ: x.typ, id: x.id, titel: x.titel.slice(0, 300), jahr: /^\d{4}$/.test(x.jahr) ? String(x.jahr) : '', poster: /^\/[\w.-]+$/.test(x.poster) ? x.poster : '', note: Number(x.note) || 0, gesehen: x.gesehen === true, seit: Number(x.seit) || Date.now() }));
}
async function exportiere() {
  const d = new Date(), tag = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const datei = new File([JSON.stringify({ app: 'streaming-zentrale', version: 1, merkliste: liste }, null, 1)], `merkliste-${tag}.json`, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [datei] })) return await navigator.share({ files: [datei] }); }
  catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = datei.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4);
  toast('Merkliste als Datei gespeichert.');
}
async function importiere(datei) {
  try {
    if (datei.size > 5e6) throw 0;
    const neu = saubereListe(JSON.parse(await datei.text())); let plus = 0;
    neu.forEach(x => { const da = gemerkt(x.typ, x.id); if (da) da.gesehen = da.gesehen || x.gesehen; else { liste.push(x); plus++; } });
    sichere(); zeichne(true); toast(`${plus} ${plus === 1 ? 'Titel' : 'Titel'} dazugekommen, ${liste.length} insgesamt.`);
  } catch { toast('Diese Datei ist keine Merkliste aus der Streaming-Zentrale.'); }
}

/* ---------- Seiten ---------- */
let lauf = 0;
const schluesselBox = willkommen => `<section class="box"><h2>${willkommen ? 'Einmal Eintrittskarte, bitte' : 'TMDB-Schlüssel'}</h2>
 <p>${willkommen ? 'Die Filmdaten kommen von TMDB. Dafür brauchst du einen kostenlosen Schlüssel.' : key ? 'Ein Schlüssel ist gespeichert, nur auf diesem Gerät.' : 'Noch kein Schlüssel gespeichert.'}</p>
 ${willkommen ? '<ol><li>Kostenlos bei <a href="https://www.themoviedb.org/signup" target="_blank" rel="noopener noreferrer">themoviedb.org</a> anmelden.</li><li>Im Konto unter „Einstellungen“ den Punkt „API“ öffnen und einen Schlüssel beantragen.</li><li>Den API-Schlüssel kopieren und hier einfügen.</li></ol>' : ''}
 <input class="feld" id="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="TMDB-Schlüssel" placeholder="Schlüssel hier einfügen">
 <button class="btn rot" data-a="key">Prüfen und speichern</button>${key && !willkommen ? '<button class="btn" data-a="key-weg">Schlüssel löschen</button>' : ''}</section>`;

/* Alle Titel meiner Dienste als endloses Raster */
const heute = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
async function zeigeAlle(v, ich) {
  const typ = start.alle, film = typ === 'movie', wort = film ? 'Filme' : 'Serien', datum = film ? 'primary_release_date' : 'first_air_date';
  const sort = { beliebt: {}, neu: { sort_by: datum + '.desc', [datum + '.lte']: heute() }, gut: { sort_by: 'vote_average.desc', 'vote_count.gte': 200 } }[start.sort];
  v.innerHTML = `<button class="zurueck" data-a="alle-zu">‹ Zurück</button><h1>${start.genre ? esc(start.genre) : 'Alle ' + wort}</h1><p class="dim" id="anzahl" style="margin-top:4px">Zähle …</p>
   ${chips('start.alle', [['movie', 'Filme'], ['tv', 'Serien']], typ, 'Art')}${chips('start.sort', [['beliebt', 'Beliebt'], ['neu', 'Neueste'], ['gut', 'Beste']], start.sort, 'Sortierung')}${dienstChips('start.dienst', start.dienst)}${genreChips('start.genre', start.genre)}
   <div class="raster" id="raster">${lader(6)}</div><div id="ende" style="min-height:90px"></div>`;
  const el = $('#raster'), ende = $('#ende'), da = new Set(); let seite = 0, seiten = 1, laedt = false;
  const lade = async () => {
    if (laedt || seite >= seiten || ich !== lauf) return; laedt = true;
    try {
      const j = await entdecke(typ, start, { ...sort, page: seite + 1 }); if (ich !== lauf) return;
      if (!seite) { el.innerHTML = ''; $('#anzahl').textContent = `${(j.total_results || 0).toLocaleString('de-DE')} ${wort} gefunden`; }
      seite++; seiten = Math.min(j.total_pages, 500); // Mehr als 500 Seiten gibt TMDB nicht heraus.
      el.insertAdjacentHTML('beforeend', j.results.filter(x => !da.has(x.id) && da.add(x.id)).map(x => karte(normal(x, typ))).join(''));
      ende.innerHTML = da.size ? (seite >= seiten ? '<p class="dim mitte" style="padding:24px">Das war’s. Abspann!</p>' : '') : leer('Leerer Saal', 'Mit diesem Filter läuft gerade nichts.');
    } catch (e) { if (ich === lauf) { if (!seite) el.innerHTML = ''; ende.innerHTML = `<div class="stapel" style="margin-inline:18px"><p>${esc(fehlertext(e))}</p><button class="btn" data-a="alle-mehr">Weiter laden</button></div>`; mehrLaden = lade; } laedt = false; return; }
    laedt = false;
    if (ende.getBoundingClientRect().top < innerHeight + 900) lade();
  };
  // Bei jedem Scrollen nachsehen, damit auch schnelles Wischen das Nachladen nie abhängt.
  const wisch = () => { if (ich !== lauf) return removeEventListener('scroll', wisch); if (seite && !ende.querySelector('button') && ende.getBoundingClientRect().top < innerHeight + 900) lade(); };
  addEventListener('scroll', wisch, { passive: true });
  await lade();
}
let mehrLaden = null;

const FARBEN = ['#e8433f', '#0f8f86', '#f08a24', '#3d63dd', '#b8327f', '#4f8f2f', '#7a4fd0', '#c9541d'];
const gruss = () => { const d = new Date(), h = d.getHours(), t = d.toLocaleDateString('de-DE', { weekday: 'long' }); return h < 5 ? 'Noch wach? Respekt.' : `${t}${h < 11 ? 'morgen' : h < 14 ? 'mittag' : h < 18 ? 'nachmittag' : 'abend'}, bester Platz im Haus.`; };

/* Plakat-Karussell: Das mittlere Plakat ist groß und färbt den Hintergrund. */
function deck(el, a, ich) {
  if (a.length > 2) [a[0], a[1]] = [a[1], a[0]]; // Nummer 1 startet in der Mitte
  el.innerHTML = a.map(x => `<button class="karte" data-auf="${x.typ}/${x.id}" aria-label="${esc(x.titel)}">${poster(x, 'w500')}</button>`).join('');
  const k = [...el.children], ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; let mitte = -1, bildlauf = 0;
  const zeige = i => {
    if (i === mitte) return; mitte = i; const x = a[i];
    $('#info').innerHTML = `<h2>${esc(x.titel)}</h2><p>${[x.jahr, note(x.note)].filter(Boolean).join(' · ')}</p><div><button class="btn los" data-auf="${x.typ}/${x.id}">Ansehen</button><button class="btn" data-a="alle" data-typ="movie">Alle Filme</button></div>`;
    const u = bild(x.poster, 'w92'), am = $('#ambi'); if (!u) return;
    const im = new Image(); im.alt = ''; im.onload = () => { if (mitte !== i || ich !== lauf) return; am.append(im); requestAnimationFrame(() => im.classList.add('da')); setTimeout(() => { while (am.children.length > 1 && am.lastChild === im) am.firstChild.remove(); }, 700); }; im.src = u;
  };
  const male = () => {
    bildlauf = 0; if (ich !== lauf) return; const m = el.scrollLeft + el.clientWidth / 2; let best = 0, bd = 1e9;
    k.forEach((c, i) => { const d = (c.offsetLeft + c.offsetWidth / 2 - m) / c.offsetWidth, e = Math.min(1.4, Math.abs(d)); if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
      if (!ruhig) c.firstElementChild.style.transform = `translateY(${e * 16}px) rotate(${Math.max(-1.4, Math.min(1.4, d)) * 4}deg) scale(${1 - e * .12})`; });
    zeige(best);
  };
  el.addEventListener('scroll', () => { if (!bildlauf) bildlauf = requestAnimationFrame(male); }, { passive: true });
  const start0 = k[Math.min(1, k.length - 1)]; el.style.scrollSnapType = 'none'; el.scrollLeft = start0.offsetLeft + start0.offsetWidth / 2 - el.clientWidth / 2; el.style.scrollSnapType = ''; male();
}

const seiten = {
  async start(v, ich) {
    if (key && an.length && start.alle) return zeigeAlle(v, ich);
    if (!key) { v.innerHTML = `<h1 class="auf">Streaming-Zentrale</h1><p class="dim auf" style="margin-top:8px">Schluss mit 40 Minuten Suchen für 20 Minuten Film.</p>${schluesselBox(true)}`; return; }
    if (!an.length) { v.innerHTML = `<h1>Streaming-Zentrale</h1>` + leer('Kein Dienst an', 'Ohne Dienst kein Kino. Schalte unter „Optionen“ mindestens einen ein.'); return; }
    const offen = liste.filter(x => !x.gesehen).slice(0, 12), alle = typ => `<button data-a="alle" data-typ="${typ}">Alle ansehen</button>`;
    v.innerHTML = `<div id="ambi" aria-hidden="true"></div>
     <header class="gruss"><p>${gruss()}</p><h1>Was läuft heute?</h1></header>
     <div class="dienste" role="group" aria-label="Dienst">${an.map(d => `<button data-chip="start.dienst" data-wert="${d}" aria-pressed="${start.dienst === d}" style="--f:${DIENSTE[d].farbe}">${DIENSTE[d].name.replace(' ', '<br>')}</button>`).join('')}</div>
     <section id="s-f"><div class="deck" id="r-f">${'<div class="karte"><div class="poster lade"></div></div>'.repeat(3)}</div><div id="info"></div></section>
     ${offen.length ? `<section><div class="kopf zwei"><h2>Wolltest du noch gucken</h2><button data-tab="liste">Zur Liste</button></div><div class="reihe klein-r">${offen.map(karte).join('')}</div></section>` : ''}
     <section id="s-s"><div class="kopf zwei"><h2>Top 10 Serien</h2>${alle('tv')}</div><div class="reihe zehn" id="r-s">${lader(3)}</div></section>
     <section><div class="kopf zwei"><h2>Worauf hast du Lust?</h2></div><div class="genres">${Object.keys(GENRES).map((g, n) => `<button data-a="genre" data-genre="${g}" style="--f:${FARBEN[n % FARBEN.length]}"><b>${g}</b></button>`).join('')}</div></section>
     <section id="s-k"><div class="kopf zwei"><h2>Noch schnell vorm Bett</h2><span class="dim klein">unter 100 Min.</span></div><div class="reihe breit" id="r-k">${lader(2)}</div></section>
     <section id="s-g"><div class="kopf zwei"><h2>Richtig gut bewertet</h2></div><div class="bento" id="r-g">${lader(5)}</div></section>`;
    const quellen = { f: ['movie', {}], s: ['tv', {}], k: ['movie', { 'with_runtime.lte': 100, 'with_runtime.gte': 60, 'vote_count.gte': 100 }], g: ['movie', { sort_by: 'vote_average.desc', 'vote_count.gte': 1000 }] }, topf = [];
    const erg = await Promise.allSettled(Object.entries(quellen).map(async ([i, [typ, extra]]) => {
      const j = await entdecke(typ, { dienst: start.dienst, genre: '' }, extra); if (ich !== lauf) return;
      const a = j.results.map(x => normal(x, typ)), el = $('#r-' + i);
      if (!a.length) { $('#s-' + i).hidden = true; return 0; }
      topf.push(...j.results.map(x => ({ g: x.genre_ids || [], typ, poster: x.poster_path })));
      if (i === 'f') deck(el, a.slice(0, 10), ich);
      else if (i === 's') el.innerHTML = a.slice(0, 10).map((x, n) => `<button class="karte" data-auf="${x.typ}/${x.id}"><span class="zahl">${n + 1}</span>${poster(x)}<b>${esc(x.titel)}</b></button>`).join('');
      else if (i === 'k') el.innerHTML = a.map(x => `<button class="quer" data-auf="${x.typ}/${x.id}">${bild(x.hinter || x.poster, 'w780') ? `<img loading="lazy" alt="" src="${bild(x.hinter || x.poster, 'w780')}">` : ''}<span><b>${esc(x.titel)}</b>${[x.jahr, note(x.note)].filter(Boolean).join(' · ')}</span></button>`).join('');
      else el.innerHTML = a.slice(0, 5).map(x => `<button data-auf="${x.typ}/${x.id}" aria-label="${esc(x.titel)}">${poster(x, 'w500')}<span class="note">${note(x.note)}</span></button>`).join('');
      return a.length;
    }));
    if (ich !== lauf) return;
    const kaputt = erg.find(e => e.status === 'rejected');
    if (erg.every(e => e.status === 'rejected')) { v.innerHTML = '<h1>Streaming-Zentrale</h1>' + problem(kaputt.reason); return; }
    if (kaputt) v.querySelectorAll('.lade').forEach(x => { x.closest('section').hidden = true; });
    if (erg.every(e => !e.value)) v.insertAdjacentHTML('beforeend', leer('Leerer Saal', 'Bei diesem Dienst finde ich gerade nichts.'));
    // Jede Genre-Kachel bekommt ein Poster, das gerade wirklich bei deinen Diensten läuft.
    const weg = new Set();
    v.querySelectorAll('[data-genre]').forEach(b => {
      const g = GENRES[b.dataset.genre], x = topf.find(x => bild(x.poster, 'w185') && !weg.has(x.poster) && x.g.includes(g[x.typ === 'movie' ? 0 : 1]));
      if (x) { weg.add(x.poster); b.insertAdjacentHTML('beforeend', `<img loading="lazy" alt="" src="${bild(x.poster, 'w185')}">`); }
    });
  },

  suche(v) {
    v.innerHTML = `<div class="kasten"><input class="feld" id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" placeholder="Film oder Serie" aria-label="Film oder Serie suchen" value="${esc(suchtext)}"></div><div id="treffer" style="margin-inline:0"></div>`;
    $('#treffer').addEventListener('click', () => $('#q').blur()); suchen();
  },

  zufall(v) {
    if (zufall.dienst && !an.includes(zufall.dienst)) zufall.dienst = '';
    v.innerHTML = `<h1>Was gucken wir?</h1><p class="dim" style="margin-top:6px">Einer entscheidet, keiner ist schuld.</p><div id="wurf"><div class="walze"><div class="frage">?</div></div></div>
     <div class="stapel"><button class="btn los" data-a="wurf">Würfeln</button></div>
     <p class="lbl">Film oder Serie</p>${chips('zufall.typ', [['', 'Egal'], ['movie', 'Film'], ['tv', 'Serie']], zufall.typ, 'Art')}
     <p class="lbl">Höchstens so lang <span class="dim klein">(bei Serien pro Folge)</span></p>${chips('zufall.max', [[0, 'Egal'], [30, '30 Min.'], [60, '1 Std.'], [90, '1½ Std.'], [120, '2 Std.'], [150, '2½ Std.']], zufall.max, 'Laufzeit')}
     <p class="lbl">Dienst</p>${dienstChips('zufall.dienst', zufall.dienst)}<p class="lbl">Genre</p>${genreChips('zufall.genre', zufall.genre)}`;
  },

  liste(v) {
    const z = { offen: liste.filter(x => !x.gesehen), gesehen: liste.filter(x => x.gesehen), alle: liste };
    v.innerHTML = `<h1>Merkliste</h1>${chips('liste', [['offen', `Noch offen (${z.offen.length})`], ['gesehen', `Gesehen (${z.gesehen.length})`], ['alle', 'Alle']], listenFilter, 'Anzeige')}
     ${z[listenFilter].length ? z[listenFilter].map(x => `<div class="zeile${x.gesehen ? ' weg' : ''}"><button data-auf="${x.typ}/${x.id}" aria-label="${esc(x.titel)} öffnen">${poster(x, 'w185', false)}</button><button class="t" data-auf="${x.typ}/${x.id}"><b>${esc(x.titel)}</b><br><span class="dim klein">${[art(x.typ), x.jahr, note(x.note)].filter(Boolean).join(' · ')}</span></button><button class="rund" data-a="l-gesehen" data-id="${x.typ}/${x.id}" aria-pressed="${x.gesehen}" aria-label="${esc(x.titel)}: gesehen">✓</button><button class="x" data-a="l-weg" data-id="${x.typ}/${x.id}" aria-label="${esc(x.titel)} entfernen">×</button></div>`).join('')
      : !liste.length ? leer('Noch nichts gemerkt', 'Hier landet alles, was du „irgendwann mal“ gucken willst.') : listenFilter === 'offen' ? leer('Alles geguckt!', 'Respekt. Zeit für Nachschub.') : leer('Noch nichts abgehakt', 'Die Couch wartet auf dich.')}`;
  },

  mehr(v) {
    v.innerHTML = `<h1>Optionen</h1><section class="box"><h2>Meine Dienste</h2>${alleDienste.map(d => `<button class="sch" role="switch" data-a="dienst" data-id="${d}" aria-checked="${an.includes(d)}"><span>${DIENSTE[d].name}</span><span></span></button>`).join('')}</section>
     ${schluesselBox(false)}
     <section class="box"><h2>Merkliste sichern</h2><p>${liste.length} Titel, gespeichert nur auf diesem Handy. Mach ab und zu eine Sicherung. Dein Schlüssel ist nicht in der Datei.</p>
      <button class="btn" data-a="export"${liste.length ? '' : ' disabled style="opacity:.5"'}>Merkliste exportieren</button><button class="btn" data-a="import">Merkliste importieren</button><input type="file" id="datei" accept=".json,application/json" hidden></section>
     <section class="box"><h2>Woher die Daten kommen</h2><p>Filmdaten und Bilder: <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a>. Verfügbarkeit: <a href="https://www.justwatch.com/de" target="_blank" rel="noopener noreferrer">JustWatch</a>. Titel-Nummern der Dienste: <a href="https://www.wikidata.org" target="_blank" rel="noopener noreferrer">Wikidata</a>.</p>
      <p class="klein dim" style="margin-top:10px">This product uses the TMDB API but is not endorsed or certified by TMDB.</p><p class="klein dim" style="margin-top:6px">Die App spielt selbst nichts ab und fragt nie nach deinen Streaming-Passwörtern.</p></section>`;
  },
};
function zeichne(leise) {
  const v = $('#view'); lauf++;
  document.querySelectorAll('#tabs button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const y = scrollY; seiten[tab](v, lauf); scrollTo(0, leise ? y : 0);
}

/* ---------- Suche ---------- */
let suchLauf = 0, suchUhr;
async function suchen(seite = 1) {
  const ich = ++suchLauf, q = suchtext.trim(), el = $('#treffer'); if (!el) return;
  if (!key) { el.innerHTML = problem(new Error('kein-schluessel')); return; }
  if (q.length < 2) { el.innerHTML = leer('Was darf’s sein?', 'Tipp einen Titel ein. „Der eine da mit dem Typen“ versteht TMDB leider nicht.'); return; }
  if (seite === 1) el.innerHTML = `<div class="treffer"><div class="poster lade"></div></div>`.repeat(3);
  try {
    const j = await tmdb('search/multi', { query: q, region: 'DE', include_adult: false, page: seite });
    if (ich !== suchLauf || !$('#treffer')) return;
    const r = j.results.filter(x => x.media_type === 'movie' || x.media_type === 'tv').map(x => normal(x));
    if (seite === 1) el.innerHTML = ''; else { const m = $('#mehr'); if (m) m.remove(); }
    if (!r.length && seite === 1 && j.total_pages < 2) { el.innerHTML = leer('Nichts gefunden', 'Entweder ein Geheimtipp oder ein Tippfehler.'); return; }
    el.insertAdjacentHTML('beforeend', r.map(x => `<button class="treffer auf" data-auf="${x.typ}/${x.id}">${poster(x, 'w185')}<div><h3>${esc(x.titel)}</h3><span class="klein dim">${[art(x.typ), x.jahr].filter(Boolean).join(' · ')}${x.note ? ` · <b style="color:var(--gold)">${note(x.note)}</b>` : ''}</span><p>${esc(x.text || 'Keine Beschreibung vorhanden.')}</p><div data-wo="${x.typ}/${x.id}"><span class="klein dim">Schaue nach, wo es läuft …</span></div></div></button>`).join(''));
    if (seite < Math.min(j.total_pages, 10)) el.insertAdjacentHTML('beforeend', `<div id="mehr" style="margin:16px 18px"><button class="btn" style="width:100%" data-a="mehr" data-seite="${seite + 1}">Mehr Treffer</button></div>`);
    // Anbieter erst laden, wenn der Treffer in Sicht kommt
    const seh = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seh.unobserve(e.target); ladeWo(e.target); } }), { rootMargin: '300px' });
    el.querySelectorAll('[data-wo]').forEach(x => seh.observe(x));
  } catch (e) { if (ich === suchLauf && $('#treffer')) { if (seite === 1) el.innerHTML = problem(e); else toast(fehlertext(e)); } }
}
async function ladeWo(el) {
  const pfad = el.dataset.wo; el.removeAttribute('data-wo');
  const logos = a => a.slice(0, 6).map(p => bild(p.logo, 'w92') ? `<img src="${bild(p.logo, 'w92')}" alt="${esc(p.name)}" class="${p.mein === false ? 'fremd' : ''}">` : esc(p.name)).join('');
  try {
    const w = verteile(await tmdb(pfad + '/watch/providers', { language: '' }));
    el.innerHTML = (w.abo.length ? `<div class="wo abo"><b>${w.meine.length ? 'Im Abo enthalten' : 'Im Abo, aber nicht bei deinen Diensten'}</b>${logos(w.abo)}</div>` : '') + (w.kauf.length ? `<div class="wo kauf"><b>Leihen oder kaufen</b>${logos(w.kauf)}</div>` : '') || '<span class="klein dim">Läuft in Deutschland gerade nirgends.</span>';
  } catch { el.innerHTML = '<span class="klein dim">Anbieter gerade nicht abrufbar.</span>'; }
}

/* ---------- Zufall ---------- */
let wurf = null;
const irgendwas = a => a[Math.floor(Math.random() * a.length)];
async function wuerfle() {
  const ich = wurf = {}, w = $('#wurf'), knopf = $('[data-a=wurf]'), z = { ...zufall }; w.innerHTML = `<div class="walze dreht"><div class="frage">?</div></div>`; knopf.disabled = true; scrollTo({ top: 0, behavior: 'smooth' });
  const da = () => wurf === ich && tab === 'zufall' && $('#wurf') === w;
  try {
    if (!an.length) throw new Error('keine-dienste');
    let typen = (z.typ ? [z.typ] : ['movie', 'tv']).filter(t => !z.genre || GENRES[z.genre][t === 'movie' ? 0 : 1] !== null);
    typen.sort(() => Math.random() - .5);
    let topf = [];
    for (const typ of typen) {
      const extra = { 'vote_count.gte': typ === 'movie' ? 50 : 10 }; if (z.max) { extra['with_runtime.lte'] = z.max; extra['with_runtime.gte'] = 1; }
      const a = await entdecke(typ, z, extra); if (!a.results.length) continue;
      const s = 1 + Math.floor(Math.random() * Math.min(a.total_pages, 15));
      const b = s > 1 ? await entdecke(typ, z, { ...extra, page: s }) : a;
      topf.push(...(b.results.length ? b : a).results.map(x => normal(x, typ)));
      if (topf.length > 5) break;
    }
    const frisch = topf.filter(x => !(gemerkt(x.typ, x.id) || {}).gesehen); let f = null, bilder = frisch.filter(x => x.poster);
    const uhr = setInterval(() => { if (!da() || !bilder.length) return clearInterval(uhr); w.innerHTML = `<div class="walze dreht">${poster(irgendwas(bilder), 'w185', false)}</div>`; }, 160), los = Date.now();
    try {
      // Jeden Kandidaten nachprüfen: läuft er wirklich bei mir, und passt die Laufzeit?
      for (let i = 0; i < 8 && frisch.length && !f; i++) {
        const x = frisch.splice(Math.floor(Math.random() * frisch.length), 1)[0], t = await ladeTitel(x.typ, x.id);
        if (t.meine.length && (!z.dienst || t.meine.includes(z.dienst)) && (!z.max || (t.dauer && t.dauer <= z.max))) f = t;
      }
      await new Promise(r => setTimeout(r, Math.max(0, 1100 - (Date.now() - los))));
    } finally { clearInterval(uhr); }
    if (!da()) return;
    if (!f) { w.innerHTML = leer('Der Würfel zuckt mit den Schultern', 'Damit finde ich nichts Neues für dich. Lockere einen Filter und versuch es noch mal.'); return; }
    if (z.dienst) f.meine = [z.dienst];
    ich.f = f;
    const mal = () => { if (da()) w.innerHTML = `<button class="walze" style="display:block" data-auf="${f.typ}/${f.id}" aria-label="Details zu ${esc(f.titel)}">${poster(f, 'w500', false)}</button><div class="mitte"><h2>${esc(f.titel)}</h2><p class="dim">${[art(f.typ), f.jahr, dauer(f), note(f.note)].filter(Boolean).join(' · ')}</p></div><div class="stapel">${losKnopf(f)}</div>`; };
    mal(); knopf.innerHTML = 'Noch mal würfeln'; knopf.style.cssText = 'background:var(--box2);color:var(--ink)'; sucheIds(f, mal);
  } catch (e) { if (da()) w.innerHTML = e.message === 'keine-dienste' ? leer('Kein Dienst an', 'Schalte unter „Optionen“ mindestens einen ein.') : leer('Filmriss!', esc(fehlertext(e))); }
  finally { knopf.disabled = false; }
}

/* ---------- Bedienung ---------- */
const finde = s => { const [t, i] = s.split('/'); return gemerkt(t, +i); };
const taten = {
  neu: () => zeichne(), rueck: () => { $('#toast').classList.remove('da'); if (rueck) rueck(); rueck = null; },
  zu: () => history.back(), wurf: wuerfle, 'pick-zu': () => { $('#pick').hidden = true; },
  waehlen: () => zeigeAuswahl(blatt ? blatt.f : wurf.f),
  mehr: b => { b.disabled = true; b.textContent = 'Lade …'; suchen(+b.dataset.seite); },
  alle: b => { start.genre = ''; start.alle = b.dataset.typ; history.pushState({ alle: 1 }, ''); zeichne(); },
  genre: b => { const g = b.dataset.genre; start.genre = g; start.alle = GENRES[g][0] === null ? 'tv' : 'movie'; history.pushState({ alle: 1 }, ''); zeichne(); },
  'alle-zu': () => history.back(), 'alle-mehr': () => mehrLaden && mehrLaden(),
  merken() { const f = blatt.f; if (gemerkt(f.typ, f.id)) vergiss(f.typ, f.id); else { merke(f); toast('Gemerkt! Jetzt musst du es nur noch gucken.'); } malFuss(); },
  gesehen() { const f = blatt.f, g = gemerkt(f.typ, f.id); if (g) { g.gesehen = !g.gesehen; sichere(); } else merke(f, true); malFuss(); },
  'l-gesehen': b => { const x = finde(b.dataset.id); x.gesehen = !x.gesehen; sichere(); zeichne(true); toast(x.gesehen ? 'Abgehakt. Und, war’s gut?' : 'Wieder auf „offen“ gesetzt.'); },
  'l-weg': b => { const [t, i] = b.dataset.id.split('/'); vergiss(t, +i); zeichne(true); },
  dienst: b => { const d = b.dataset.id; an = alleDienste.filter(x => x === d ? !an.includes(d) : an.includes(x)); if (!an.includes(start.dienst)) start.dienst = ''; speicher.schreib('dienste', an); b.setAttribute('aria-checked', an.includes(d)); },
  async key(b) {
    const neu = $('#key').value.trim().replace(/^Bearer\s+/i, ''), alt = key;
    if (!/^[\w.-]{20,}$/.test(neu)) return toast('Das sieht nicht nach einem Schlüssel aus. Bitte komplett kopieren.');
    b.disabled = true; b.textContent = 'Prüfe …'; key = neu; merker.clear(); anbieterIds = null;
    try { await tmdb('configuration', { language: '' }); if (!speicher.schreib('key', key)) toast('Der Schlüssel stimmt, ließ sich aber nicht speichern.'); else toast('Schlüssel passt. Vorhang auf!'); tab = 'start'; zeichne(); }
    catch (e) { key = alt; toast(e.message === 'schluessel-falsch' ? 'TMDB kennt diesen Schlüssel nicht. Hast du ihn ganz kopiert?' : fehlertext(e)); b.disabled = false; b.textContent = 'Prüfen und speichern'; }
  },
  'key-weg': () => { key = ''; merker.clear(); anbieterIds = null; speicher.schreib('key', ''); zeichne(true); toast('Schlüssel gelöscht.'); },
  export: exportiere, import: () => $('#datei').click(),
};
document.addEventListener('click', e => {
  const l = e.target.closest('a[data-weg]');
  if (l) { // Kein preventDefault: Nur ein echter Tipp auf einen echten Link öffnet zuverlässig die App.
    if (l.dataset.kopie) {
      const ok = () => toast('Name kopiert, einfach einfügen.'), nein = () => toast(`Kopieren ging nicht. Such nach „${l.dataset.kopie}“.`);
      try { navigator.clipboard.writeText(l.dataset.kopie).then(ok, nein); } catch { nein(); }
    }
    setTimeout(() => { $('#pick').hidden = true; }, 400); return;
  }
  const b = e.target.closest('button'); if (!b) { if (e.target.id === 'shade') history.back(); return; }
  if (b.dataset.tab) { tab = b.dataset.tab; start.alle = ''; zeichne(); if (tab === 'suche') $('#q').focus(); }
  else if (b.dataset.auf) { const [t, i] = b.dataset.auf.split('/'); oeffne(t, +i); }
  else if (b.dataset.chip) {
    const [wo, was] = b.dataset.chip.split('.'), w = b.dataset.wert;
    if (wo === 'liste') { listenFilter = w; return zeichne(true); }
    if (wo === 'zufall') { zufall[was] = was === 'max' ? +w : w; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    if (was === 'dienst' && !start.alle && start.dienst === w) start.dienst = ''; else start[was] = w; const x = [...document.querySelectorAll('.chips')].map(c => c.scrollLeft); zeichne(true); document.querySelectorAll('.chips').forEach((c, i) => { c.scrollLeft = x[i]; });
  } else if (taten[b.dataset.a]) taten[b.dataset.a](b);
});
document.addEventListener('input', e => { if (e.target.id === 'q') { suchtext = e.target.value; clearTimeout(suchUhr); suchUhr = setTimeout(() => { scrollTo(0, 0); suchen(); }, 350); } });
document.addEventListener('change', e => { if (e.target.id === 'datei' && e.target.files[0]) { importiere(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'q') { e.target.blur(); clearTimeout(suchUhr); suchen(); }
  if (e.key === 'Enter' && e.target.id === 'key') taten.key($('[data-a=key]'));
  if (e.key === 'Escape') { if (!$('#pick').hidden) $('#pick').hidden = true; else if (blatt) history.back(); }
});
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
addEventListener('popstate', e => { const s = e.state && e.state.blatt; if (s) { const [t, i] = s.split('/'); oeffne(t, +i, true); } else if (blatt) schliesse(); else if (start.alle && !(e.state && e.state.alle)) { start.alle = ''; if (tab === 'start') zeichne(); } });
if (history.state && (history.state.blatt || history.state.alle)) history.replaceState(null, '');
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) {
  // Neue Fassung da? Dann einmal neu laden, aber niemanden mitten in etwas unterbrechen.
  const sw = navigator.serviceWorker; let hatte = !!sw.controller;
  sw.addEventListener('controllerchange', () => {
    if (!hatte) { hatte = true; return; }
    if (tab === 'start' && !blatt && !start.alle && key) location.reload(); else toast('Es gibt eine neue Version.', 'Neu laden', () => location.reload());
  });
  sw.register('sw.js', { updateViaCache: 'none' }).then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); })).catch(() => {});
}
zeichne();
}

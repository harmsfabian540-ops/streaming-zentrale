'use strict';
/* Alles rund um die Links zu den Streaming-Diensten.
   Geprüft im Dezember 2026 anhand der offiziellen App-Link-Listen der Dienste
   (apple-app-site-association) und der Eigenschaften in Wikidata.
   Ändert ein Dienst seine Adressen, muss nur diese Datei angepasst werden. */
const DIENSTE = {
  netflix: { name: 'Netflix',     farbe: '#8f3b40', notfallIds: [8],   passt: /^netflix/i },
  rtl:     { name: 'RTL+',        farbe: '#66559a', notfallIds: [298], passt: /^rtl ?(\+|plus)/i },
  prime:   { name: 'Prime Video', farbe: '#35719c', notfallIds: [9],   passt: /^(amazon )?prime video/i },
  disney:  { name: 'Disney+',     farbe: '#3a5094', notfallIds: [337], passt: /^disney ?(\+|plus)/i },
};

/* Gehört ein TMDB-Anbieter zu einem meiner Dienste?
   "Channels" (z. B. RTL+ über Amazon) kosten extra und zählen deshalb nicht. */
function dienstVon(anbieterName) {
  const n = String(anbieterName || '').trim();
  if (/channel/i.test(n)) return null;
  return Object.keys(DIENSTE).find(k => DIENSTE[k].passt.test(n)) || null;
}

/* Wikidata-Eigenschaften mit strenger Formatprüfung: Was nicht passt, wird ignoriert. */
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const WIKIDATA = {
  netflix:      { p: 'P1874',  ok: /^\d{5,9}$/ },
  disneyEntity: { p: 'P13902', ok: new RegExp('^entity-' + UUID + '$', 'i') },
  disneyFilm:   { p: 'P7595',  ok: /^[0-9A-Za-z]{12}$/ },
  disneySerie:  { p: 'P7596',  ok: /^[0-9A-Za-z]{12}$/ },
  primeGti:     { p: 'P14462', ok: new RegExp('^amzn\\d\\.dv\\.gti\\.' + UUID + '$', 'i') },
  primeId:      { p: 'P14440', ok: new RegExp('^(0[0-9A-Z]{20,30}|amzn\\d\\.dv\\.gti\\.' + UUID + ')$', 'i') },
};

function idsAusClaims(claims) {
  const ids = {};
  for (const [name, { p, ok }] of Object.entries(WIKIDATA)) {
    const werte = ((claims || {})[p] || [])
      .filter(c => c.rank !== 'deprecated' && c.mainsnak && c.mainsnak.datavalue)
      .sort((a, b) => (b.rank === 'preferred') - (a.rank === 'preferred'))
      .map(c => String(c.mainsnak.datavalue.value))
      .filter(v => ok.test(v));
    if (werte.length) ids[name] = werte[0];
  }
  return ids;
}

/* Liefert { url, art, kopieren }.
   art: 'abspielen' | 'titel' | 'suche' | 'kopieren' */
function baueLink(dienst, ids, titel, typ) {
  const q = encodeURIComponent(titel);
  ids = ids || {};
  const direkt = (url, art = 'titel') => ({ url, art, kopieren: false });
  const suche = url => ({ url, art: 'suche', kopieren: true });
  if (dienst === 'netflix') {
    // Bei Serien ist die ID die der ganzen Serie, darum dort die Titelseite.
    if (ids.netflix) return typ === 'movie'
      ? direkt('https://www.netflix.com/watch/' + ids.netflix, 'abspielen')
      : direkt('https://www.netflix.com/title/' + ids.netflix);
    return suche('https://www.netflix.com/search?q=' + q);
  }
  if (dienst === 'prime') {
    const id = ids.primeGti || ids.primeId;
    if (id) return direkt('https://www.primevideo.com/detail/' + id);
    return suche('https://www.primevideo.com/search?phrase=' + q);
  }
  if (dienst === 'disney') {
    if (ids.disneyEntity) return direkt('https://www.disneyplus.com/browse/' + ids.disneyEntity);
    if (typ === 'movie' && ids.disneyFilm) return direkt('https://www.disneyplus.com/movies/wd/' + ids.disneyFilm);
    if (typ === 'tv' && ids.disneySerie) return direkt('https://www.disneyplus.com/series/wp/' + ids.disneySerie);
    // Disney+ hat keinen öffentlichen Such-Link.
    return { url: 'https://www.disneyplus.com/', art: 'kopieren', kopieren: true };
  }
  // RTL+: Wikidata kennt keine RTL+-IDs.
  return suche('https://plus.rtl.de/suche?query=' + q);
}

/* Weitere Wege, falls der erste nicht klappt. */
function andereWege(dienst, ids, titel, typ) {
  const erster = baueLink(dienst, ids, titel, typ), liste = [];
  if (dienst === 'netflix' && erster.art === 'abspielen')
    liste.push({ url: 'https://www.netflix.com/title/' + ids.netflix, art: 'titel', kopieren: false });
  const suche = baueLink(dienst, {}, titel, typ);
  if (suche.url !== erster.url) liste.push(suche);
  return liste;
}

if (typeof module !== 'undefined') module.exports = { DIENSTE, dienstVon, idsAusClaims, baueLink, andereWege };

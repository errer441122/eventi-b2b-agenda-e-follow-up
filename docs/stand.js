// Gli appunti presi allo stand: cosa manca da chiedere, l'email della sera, le promesse. Lo usano la pagina e i test. Nessuna AI, nessun server.
"use strict";

// ---------- quello che l'azienda cambia. Richieste, paesi e consenso sono scritti come nella scheda «Regole» di follow-up.xlsx
const EVENTO = "Fiera di Bologna 2026";
const CHIEDI = {         // per ogni richiesta, i dati che servono dopo: [per noi, domanda in italiano, inglese, tedesco]
  Offerta: {
    prodotto: ["Prodotto", "Quale prodotto dovete confezionare?", "Which product do you need to pack?", "Welches Produkt möchten Sie verpacken?"],
    formato: ["Formato", "In quale confezione (tipo, dimensioni o peso)?", "In which pack (type, size or weight)?", "In welcher Verpackung (Art, Größe oder Gewicht)?"],
    velocita: ["Velocità", "Quanti pezzi al minuto o all'ora vi servono?", "How many pieces per minute or per hour do you need?", "Wie viele Stück pro Minute oder pro Stunde benötigen Sie?"],
    tempi: ["Tempi", "Entro quando vi serve?", "When do you need it?", "Bis wann benötigen Sie sie?"],
  },
  Demo: { prodotto: ["Prodotto", "Quale prodotto volete vedere in prova?", "Which product would you like to see running?", "Welches Produkt möchten Sie im Test sehen?"], quando: ["Quando", "Quando vi va bene?", "When would suit you?", "Wann passt es Ihnen?"] },
  "Visita in sede": { quando: ["Quando", "In quali giorni potete venire?", "Which days could you come?", "An welchen Tagen könnten Sie kommen?"], persone: ["Quante persone", "In quanti venite?", "How many of you will come?", "Mit wie vielen Personen kommen Sie?"] },
  Materiali: { macchina: ["Macchina", "Quale macchina vi interessa?", "Which machine are you interested in?", "Für welche Maschine interessieren Sie sich?"] },
};
const PAESI = ["Italia", "Svizzera", "Austria", "Germania", "Spagna", "Francia"], LINGUE = ["it", "en", "de"];
const PROMESSE = {
  offerta: ["mandare l'offerta", "la nostra offerta", "our quotation", "unser Angebot"],
  scheda: ["mandare la scheda tecnica", "la scheda tecnica", "the data sheet", "das Datenblatt"],
  telefonata: ["telefonare", "una telefonata", "a phone call", "ein Anruf"],
  date: ["proporre due date", "due date possibili", "two possible dates", "zwei mögliche Termine"],
  campioni: ["provare i suoi campioni", "la prova con i vostri campioni", "a test with your samples", "ein Test mit Ihren Mustern"],
};
const TESTI = {
  ciao: ["Buongiorno", "Hello", "Guten Tag"], grazie: ["grazie per la visita al nostro stand.", "thank you for visiting our stand.", "vielen Dank für Ihren Besuch an unserem Stand."],
  detto: ["Ci avete detto: «{0}».", "You told us: “{0}”.", "Sie haben uns gesagt: „{0}“."],
  promesso: ["Come promesso, entro il {1}: {0}.", "As promised, by {1}: {0}.", "Wie versprochen, bis zum {1}: {0}."],
  manca: ["Per prepararci bene ci serve ancora sapere:", "To prepare it well we still need to know:", "Zur Vorbereitung benötigen wir noch folgende Angaben:"],
  saluti: ["Cordiali saluti", "Kind regards", "Mit freundlichen Grüßen"], oggetto: ["Dopo la fiera: {0}", "After the show: {0}", "Nach der Messe: {0}"],
};

// ---------- una nota. Arriva anche dai file dei colleghi: si tengono solo i campi noti, come testo
const CAMPI = ["id", "modificata", "chi", "nome", "azienda", "email", "paese", "lingua", "piva", "richiesta", "parole", "promessa", "entro", "consenso", "fatta"];
const riga = (s, n = 200) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
function pulita(x) {
  const n = Object.fromEntries(CAMPI.map((c) => [c, riga(x?.[c], c === "parole" ? 600 : 200)]));
  if (!Object.hasOwn(CHIEDI, n.richiesta)) n.richiesta = "Offerta"; if (!LINGUE.includes(n.lingua)) n.lingua = "it"; if (!Object.hasOwn(PROMESSE, n.promessa)) n.promessa = "";
  for (const c of ["entro", "fatta"]) if (!/^\d{4}-\d\d-\d\d$/.test(n[c])) n[c] = ""; n.consenso = { "sì": "Sì", si: "Sì", yes: "Sì", no: "No" }[n.consenso.toLowerCase()] || "";
  if (!/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(n.modificata) || n.modificata > new Date().toISOString()) n.modificata = "";     // un orologio sbagliato non deve vincere sempre
  n.dati = Object.fromEntries(Object.keys(CHIEDI[n.richiesta]).map((c) => [c, riga(x?.dati?.[c])])); return n;
}
const giorno = (iso, lingua) => iso.split("-").reverse().join(lingua === "de" ? "." : "/"), metti = (s, ...x) => s.replace(/\{(\d)\}/g, (_, i) => x[i]);
const valida = (email) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email);

// quello che va chiesto finché la persona è lì: [campo, etichetta, domanda nella sua lingua]
function manca(n) {
  const i = LINGUE.indexOf(n.lingua) + 1, out = Object.entries(CHIEDI[n.richiesta]).filter(([c]) => !n.dati[c]).map(([c, v]) => [c, v[0], v[i]]);
  if (!valida(n.email)) out.push(["email", "Email", ""]); if (!n.paese) out.push(["paese", "Paese", ""]); if (!n.consenso) out.push(["consenso", "Consenso a ricontattare", ""]);
  if (!n.parole) out.push(["parole", "Le sue parole", ""]); if (!n.promessa || !n.entro) out.push(["promessa", "Cosa abbiamo promesso, ed entro quando", ""]); return out;
}
// l'email della sera, nella lingua del cliente. Se non si può scrivere, dice perché
function email(n) {
  if (n.consenso !== "Sì") return { perche: n.consenso === "No" ? "consenso" : "chiedi" }; if (!valida(n.email)) return { perche: "email" };
  const i = LINGUE.indexOf(n.lingua), dati = manca(n).filter(([, , domanda]) => domanda), p = PROMESSE[n.promessa]?.[i + 1];
  return { a: n.email, oggetto: metti(TESTI.oggetto[i], p || EVENTO), testo: [`${TESTI.ciao[i]}${n.nome ? " " + n.nome : ""},`, "", TESTI.grazie[i][0].toUpperCase() + TESTI.grazie[i].slice(1), ...(n.parole ? [metti(TESTI.detto[i], n.parole.replace(/[.\s]+$/, ""))] : []), ...(p && n.entro ? [metti(TESTI.promesso[i], p, giorno(n.entro, n.lingua))] : []),
    ...(dati.length ? ["", TESTI.manca[i], ...dati.map((d) => "- " + d[2])] : []), "", TESTI.saluti[i], n.chi].join("\n").trim() };
}

// ---------- le promesse: prima quelle in ritardo
const giorni = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
function promesse(note, oggi) {
  return note.filter((n) => n.promessa && n.entro).map((n) => ({ n, cosa: PROMESSE[n.promessa][0], ritardo: giorni(n.entro, n.fatta || oggi), stato: n.fatta ? "fatta" : n.entro < oggi ? "ritardo" : n.entro === oggi ? "oggi" : "attesa" }))
    .sort((a, b) => (a.stato === "fatta") - (b.stato === "fatta") || a.n.entro.localeCompare(b.n.entro) || a.n.id.localeCompare(b.n.id));
}
// Le righe da incollare nel foglio «Iscrizioni» di follow-up.xlsx, colonne da A a J. Un testo che comincia con = + - @ sarebbe una formula, e le virgolette iniziali la nasconderebbero.
const perExcel = (note) => note.map((n) => [n.id, n.nome, n.email, "Allo stand", n.richiesta, "", n.azienda, n.paese, n.consenso, n.piva].map((v) => v.replace(/^["'=+\-@\s]+/, "")).join("\t")).join("\n");
// Le promesse come appuntamenti: si aprono in Outlook, Google e sul telefono, che avvisa la mattina prima
function calendario(note, adesso) {
  const t = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n"), g = (iso, piu = 0) => new Date(Date.parse(iso) + piu * 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  const piega = (r) => { const b = [...r], out = []; let x = ""; for (const c of b) { if (new TextEncoder().encode(x + c).length > 73) { out.push(x); x = " "; } x += c; } return [...out, x].join("\r\n"); };
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//appunti dallo stand//IT", ...promesse(note, "").filter((p) => p.stato !== "fatta").flatMap(({ n, cosa }) => ["BEGIN:VEVENT", `UID:${n.id}@stand`, `DTSTAMP:${adesso.replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${g(n.entro)}`, `DTEND;VALUE=DATE:${g(n.entro, 1)}`,
    `SUMMARY:${t(`Promesso in fiera: ${cosa}, ${[n.nome, n.azienda].filter(Boolean).join(", ")}`)}`, `DESCRIPTION:${t([n.parole, n.email].filter(Boolean).join("\n"))}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Promesso in fiera", "TRIGGER:-PT15H", "END:VALARM", "END:VEVENT"]), "END:VCALENDAR", ""].map(piega).join("\r\n");
}
// Gli appunti di più telefoni: la stessa nota si tiene una volta, nella versione più recente. Un «No» al consenso resta «No», da qualunque telefono arrivi
function unisci(mie, altre) {
  const m = new Map(mie.map((n) => [n.id, n])); let nuove = 0;
  for (const x of Array.isArray(altre) ? altre.slice(0, 2000) : []) { const n = pulita(x); if (!n.id) continue; const c = m.get(n.id); if (!c) nuove++; const vince = !c || n.modificata > c.modificata ? n : c; m.set(n.id, [n, c].some((y) => y?.consenso === "No") ? { ...vince, consenso: "No" } : vince); }
  return { note: [...m.values()], nuove };
}

if (typeof module !== "undefined") module.exports = { EVENTO, CHIEDI, PAESI, PROMESSE, pulita, manca, email, promesse, perExcel, calendario, unisci };

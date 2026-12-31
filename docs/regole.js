// Le regole dei due fogli Excel, uguali a quelle nelle formule. tests/regole.test.mjs controlla che i risultati siano gli stessi.
"use strict";
const ALTRI_ESITI = ["posti", "sospeso", "referente", "iniziato"];
const pulito = (x) => String(x ?? "").trim(), piccolo = (x) => pulito(x).toLowerCase();

// ---- allo stand. Un momento è "2027-03-09 10:30": si confronta come testo.
const quando = (t) => `${t.giorno} ${t.ora}`;
const minuti = (ora) => ora.split(":").reduce((h, m) => h * 60 + +m, 0), inOra = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const liberi = (S, t) => t.capienza - S.gruppi.filter((g) => g.turno === t.id && ["Confermata", "Svolta"].includes(g.stato)).reduce((n, g) => n + g.persone, 0);
const utile = (S, t, persone, adesso) => t.stato === "Aperto" && !!pulito(t.referente) && quando(t) > adesso && liberi(S, t) >= persone;
const perOra = (a, b) => quando(a).localeCompare(quando(b));
const alVisitatore = (t) => `${quando(t)} ${t.area}`, alReferente = (t, g) => `${t.referente} ${g.nome} ${g.persone} ${alVisitatore(t)}`;

function decidi(S, idGruppo, idTurno, adesso) {
  const g = S.gruppi.find((x) => x.id === idGruppo), t = S.turni.find((x) => x.id === idTurno);
  const residui = liberi(S, t), suo = t.id === g.turno;
  const esito = g.stato !== "Confermata" ? "chiusa" : g.invito !== "Verificato" ? "invito" : quando(t) <= adesso ? "iniziato" : t.stato !== "Aperto" ? "sospeso"
    : !pulito(t.referente) ? "referente" : suo && residui >= 0 ? "suo" : (suo ? residui < 0 : residui < g.persone) ? "posti" : "si";
  const alternativa = ALTRI_ESITI.includes(esito) ? S.turni.filter((x) => x.giorno === t.giorno && x.area === t.area && quando(x) > quando(t) && x.id !== g.turno && utile(S, x, g.persone, adesso)).sort(perOra)[0] : undefined;
  return { esito, residui, alternativa };
}
const senzaAppuntamento = (S, persone, area, adesso) => persone >= 1 ? S.turni.filter((t) => (!area || t.area === area) && utile(S, t, persone, adesso)).sort(perOra).slice(0, 6) : [];
function azione(S, g) {
  const t = S.turni.find((x) => x.id === g.turno);
  if (g.stato !== "Confermata") return "chiusa";
  if (g.invito !== "Verificato") return "invito";
  if (t.stato !== "Aperto") return "sospeso";
  if (!pulito(t.referente)) return "referente";
  if (liberi(S, t) < 0) return "capienza";
  const v = g.dettoV !== alVisitatore(t), r = g.dettoR !== alReferente(t, g);
  return v && r ? "entrambi" : v ? "visitatore" : r ? "ospite" : "fatto";
}
// due turni alla stessa ora nella stessa area sono un errore: il ritardo non si registra
function slitta(S, t, di) {
  const ora = inOra(minuti(t.ora) + di);
  if (minuti(ora) >= 1440 || S.turni.some((x) => x !== t && x.giorno === t.giorno && x.area === t.area && x.ora === ora)) return false;
  t.ora = ora; return true;
}

// ---- dopo l'evento
const REGOLE = {
  richieste: { demo: { lista: "Sales", azione: "Proporre due orari per la demo.", giorni: 2 }, offerta: { lista: "Sales", azione: "Preparare l’offerta richiesta.", giorni: 3 },
    "visita in sede": { lista: "Sales", azione: "Concordare una data per la visita in sede.", giorni: 5 }, materiali: { lista: "Marketing", a: "Team eventi", azione: "Inviare slide e registrazione richieste.", giorni: 2 } },
  permessi: { confermato: "Confermato", "sì": "Confermato", si: "Confermato", yes: "Confermato", confirmed: "Confermato", revocato: "Revocato", no: "Revocato", withdrawn: "Revocato", sconosciuto: "Da verificare", unknown: "Da verificare" },
  paesi: { italia: "Sara Neri", svizzera: "Elio Riva", austria: "Elio Riva", germania: "Elio Riva", spagna: "Paola Gatti", francia: "Paola Gatti" },
  fine: "2027-03-10", giorniRevisione: 3,
  revisione: { "Ticket da verificare": "Recuperare il ticket originale da chi ha raccolto le iscrizioni.", "Iscrizioni duplicate": "Confermare quale iscrizione usare.", "Email discordanti": "Confermare quale email appartiene al partecipante.",
    "Email su più ticket": "Verificare se i ticket appartengono alla stessa persona.", "Duplicato nel CRM": "Identificare il record CRM corretto.", "Annullato con accesso": "Confermare col team eventi se la richiesta resta valida.",
    "Contatto CRM assente": "Verificare identità e permesso prima di creare il contatto.", "Permesso da verificare": "Verificare la preferenza email nel CRM.", "Richiesta da verificare": "Chiarire la richiesta o aggiungerla nelle Regole.", "Solo check-in": "Recuperare iscrizione e richiesta originale." },
};
function giornoLavorativo(da, n) {
  const d = new Date(da + "T00:00:00Z");
  while (n > 0) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6) n--; }
  return d.toISOString().slice(0, 10);
}
const raggruppa = (righe, chiave) => righe.reduce((m, r) => m.set(chiave(r), [...(m.get(chiave(r)) ?? []), r]), new Map());

function smista(D, R = REGOLE) {
  const riga = (r, i, sigla) => ({ ...r, t: pulito(r.ticket).toUpperCase() || `VER-${sigla}-${i + 6}`, e: piccolo(r.email) });
  const isc = D.iscrizioni.map((r, i) => riga(r, i, "I")), pre = D.presenze.map((r, i) => riga(r, i, "P"));
  const perTicket = raggruppa(isc, (r) => r.t), ingressi = raggruppa(pre, (r) => r.t), crm = raggruppa(D.crm, (r) => piccolo(r.email)), perEmail = raggruppa([...isc, ...pre], (r) => r.e);
  return [...new Set([...isc, ...pre].map((r) => r.t))].map((t) => {
    const I = perTicket.get(t) ?? [], P = ingressi.get(t) ?? [], email = (I[0] ?? P[0]).e, una = I.length === 1 ? I[0] : {}, C = email ? crm.get(email) ?? [] : [];
    const stato = pulito(una.stato), richiesta = piccolo(una.richiesta), regola = R.richieste[richiesta], leggiPermesso = (x) => R.permessi[piccolo(x)] ?? "";
    const permesso = C.length === 1 ? leggiPermesso(C[0].permesso) : C.length === 0 && I.length === 1 ? leggiPermesso(una.consenso) : "";
    const identita = t.startsWith("VER-") ? "Ticket da verificare" : I.length > 1 ? "Iscrizioni duplicate" : !/^[^@\s]+@[^@\s.][^@\s]*\.[^@\s]*[^@\s.]$/.test(email) ? "Email da verificare"
      : P.some((p) => p.e !== email) ? "Email discordanti" : perEmail.get(email).some((r) => r.t !== t) ? "Email su più ticket" : C.length > 1 ? "Duplicato nel CRM" : "";
    const evento = !I.length ? "Solo check-in" : stato === "Annullato" ? (P.length ? "Annullato con accesso" : "Iscrizione annullata") : !["Iscritto", "Allo stand"].includes(stato) ? "Stato da verificare"
      : stato === "Iscritto" && !P.length ? "Assente" : !regola ? "Richiesta da verificare" : "";
    const contatto = !C.length ? (permesso === "Confermato" ? "Nuovo contatto" : permesso === "Revocato" ? "Senza consenso" : "Contatto CRM assente") : C.length > 1 ? "Permesso da verificare" : permesso === "Revocato" ? "Permesso revocato"
      : stato === "Allo stand" && leggiPermesso(una.consenso) === "Revocato" ? (permesso === "Confermato" ? "Permessi in conflitto" : "Senza consenso") : permesso !== "Confermato" ? "Permesso da verificare" : pulito(C[0].id) ? "Confermato" : "ID CRM mancante";
    const no = ["Permesso revocato", "Senza consenso"].includes(contatto), via = ["Confermato", "Nuovo contatto"].includes(contatto);
    const esito = identita ? "Revisione" : no || evento === "Iscrizione annullata" || evento === "Assente" ? "Escluso" : evento || !via ? "Revisione" : regola.lista;
    const motivo = identita || (no ? contatto : esito === "Revisione" && (contatto === "Permessi in conflitto" || (contatto === "ID CRM mancante" && !evento)) ? contatto : evento || (via ? `Richiesta ${richiesta}${contatto === "Nuovo contatto" ? " · nuovo contatto" : ""}` : contatto));
    const aperto = esito === "Sales" || esito === "Marketing", id = aperto ? (C.length === 1 ? pulito(C[0].id) : "Da creare") : "";
    const a = esito === "Revisione" ? "CRM Ops" : esito === "Escluso" ? "—" : regola.a || (C.length === 1 && pulito(C[0].responsabile)) || R.paesi[piccolo(una.paese)] || "Coda Sales";
    const passo = esito === "Escluso" ? "Escludere da questo follow-up." : esito === "Revisione" ? R.revisione[motivo] ?? "Verificare il caso." : (id === "Da creare" ? "Creare il contatto nel CRM. " : "") + (a === "Coda Sales" ? "Assegnare un commerciale. " : "") + regola.azione;
    return { ticket: t, email, nome: pulito(I[0]?.nome), esito, a, motivo, id, azienda: pulito(una.azienda), paese: pulito(una.paese), entro: esito === "Escluso" || !R.fine ? "" : giornoLavorativo(R.fine, esito === "Revisione" ? R.giorniRevisione : regola.giorni), passo,
      fonti: { iscrizioni: I.length, ingressi: P.length, crm: C.length } };
  });
}
const situazione = (p, fatti, oggi) => p.esito === "Escluso" ? "" : fatti.has(p.ticket) ? "fatto" : p.entro && p.entro < oggi ? "ritardo" : "aperta";

// ---- file CSV: virgola o punto e virgola, intestazioni in italiano o in inglese
const COLONNE = {
  iscrizioni: { ticket: ["ticket"], nome: ["nome", "name"], email: ["email iscrizione", "email"], stato: ["stato", "status"], richiesta: ["richiesta", "request"], azienda: ["azienda", "company"], paese: ["paese", "country"], consenso: ["consenso all’evento", "consenso all'evento", "consent at the event"] },
  presenze: { ticket: ["ticket"], email: ["email check-in", "email"] },
  crm: { id: ["id crm", "crm id"], email: ["email crm", "crm email", "email"], permesso: ["permesso follow-up", "follow-up permission"], responsabile: ["responsabile", "owner"] },
};
const VALORI = { registered: "Iscritto", iscritto: "Iscritto", cancelled: "Annullato", canceled: "Annullato", annullato: "Annullato", "at the stand": "Allo stand", "allo stand": "Allo stand", quote: "Offerta", "on-site visit": "Visita in sede", materials: "Materiali",
  italy: "Italia", switzerland: "Svizzera", austria: "Austria", germany: "Germania", spain: "Spagna", france: "Francia", brazil: "Brasile" };
function righeCsv(testo) {
  testo = testo.replace(/^\uFEFF/, "");
  const prima = testo.split(/\r?\n/, 1)[0], sep = prima.split(";").length > prima.split(",").length ? ";" : ",", righe = [[""]];
  for (let i = 0, dentro = false; i < testo.length; i++) {
    const c = testo[i], r = righe.at(-1);
    if (dentro) { if (c !== '"') r[r.length - 1] += c; else if (testo[i + 1] === '"') { r[r.length - 1] += c; i++; } else dentro = false; }
    else if (c === '"') dentro = true; else if (c === sep) r.push(""); else if (c === "\n") righe.push([""]); else if (c !== "\r") r[r.length - 1] += c;
  }
  return righe.filter((r) => r.some((x) => x.trim()));
}
function leggi(testo, tipo) {
  const [testa = [], ...righe] = righeCsv(testo), nomi = testa.map(piccolo), dove = Object.entries(COLONNE[tipo]).map(([k, alias]) => [k, nomi.findIndex((n) => alias.includes(n)), alias]);
  const mancano = dove.filter(([k, i]) => i < 0 && !["nome", "azienda", "paese", "consenso", "responsabile"].includes(k)).map(([, , alias]) => alias);
  if (mancano.length) return { mancano };
  return { righe: righe.map((r) => Object.fromEntries(dove.map(([k, i]) => { const x = i < 0 ? "" : r[i] ?? ""; return [k, ["stato", "richiesta", "paese"].includes(k) ? VALORI[piccolo(x)] ?? x : x]; }))) };
}
// un valore che comincia con = + - @ in Excel diventerebbe una formula
const inCsv = (righe) => "\uFEFF" + righe.map((r) => r.map((x) => `"${String(x ?? "").replace(/^[\s]*[=+\-@]/, "'$&").replace(/"/g, '""')}"`).join(",")).join("\r\n");
if (typeof module !== "undefined") module.exports = { quando, minuti, inOra, liberi, alVisitatore, alReferente, decidi, senzaAppuntamento, azione, slitta, REGOLE, smista, situazione, leggi, inCsv, giornoLavorativo };

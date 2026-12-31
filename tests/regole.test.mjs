// La pagina deve decidere come i due fogli Excel. node --test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const carica = createRequire(import.meta.url), R = carica("../docs/regole.js"), { DATI } = carica("../docs/dati.js"), file = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const agenda = () => structuredClone(DATI.agenda), ora = DATI.agenda.adesso, pratiche = (cambia = () => {}) => { const D = structuredClone(DATI.elenchi); cambia(D); return R.smista(D); }, di = (P, t) => P.find((p) => p.ticket === t);

test("il gruppo da tre alle 10:30 non ci sta: si propongono le 11:00 nella stessa sala", () => {
  const S = agenda(), d = R.decidi(S, "V101", "S02", ora);
  assert.deepEqual([d.esito, d.residui, d.alternativa.id], ["posti", 2, "S03"]);
  assert.equal(R.liberi(S, S.turni[0]), 1);
  assert.equal(R.decidi(S, "V101", "S03", ora).esito, "si");
  S.gruppi[0].turno = "S03";
  assert.deepEqual([R.liberi(S, S.turni[0]), R.liberi(S, S.turni[2]), R.azione(S, S.gruppi[0])], [4, 0, "entrambi"]);
  S.gruppi[0].dettoV = R.alVisitatore(S.turni[2]); assert.equal(R.azione(S, S.gruppi[0]), "ospite");
  S.gruppi[0].dettoR = R.alReferente(S.turni[2], S.gruppi[0]); assert.equal(R.azione(S, S.gruppi[0]), "fatto");
  assert.ok(R.slitta(S, S.turni[2], 20)); assert.equal(S.turni[2].ora, "11:20"); assert.equal(R.azione(S, S.gruppi[0]), "entrambi"); assert.equal(R.azione(S, S.gruppi[2]), "entrambi");
  assert.equal(R.slitta(S, S.turni[2], 10), false);
});
test("turno sospeso, già iniziato, senza referente, invito da verificare, il suo stesso turno", () => {
  const S = agenda(), e = (g, t, q = ora) => R.decidi(S, g, t, q).esito;
  assert.deepEqual([e("V101", "S04"), e("V101", "S02", "2027-03-09 10:30"), e("V104", "S03"), e("V101", "S01"), e("V105", "S03")], ["sospeso", "iniziato", "invito", "suo", "chiusa"]);
  assert.equal(R.decidi(S, "V101", "S04", ora).alternativa.id, "S05"); assert.equal(R.decidi(S, "V108", "S10", ora).esito, "si");
  S.turni[2].referente = " "; assert.equal(e("V101", "S03"), "referente"); assert.equal(R.decidi(S, "V101", "S02", ora).alternativa.id, "S05");
  assert.equal(R.azione(S, S.gruppi[2]), "referente"); assert.equal(R.azione(S, S.gruppi[5]), "ospite"); S.gruppi[1].persone = 5; assert.equal(R.azione(S, S.gruppi[1]), "capienza");
});
test("due persone senza appuntamento: gli stessi sei turni del foglio", () => {
  const S = agenda(), ids = (n, area = "", q = ora) => R.senzaAppuntamento(S, n, area, q).map((t) => t.id);
  assert.deepEqual(ids(2), ["S02", "S07", "S03", "S08", "S05", "S10"]); assert.deepEqual(ids(5), ["S08"]); assert.deepEqual(ids(9), []); assert.deepEqual(ids(0), []); assert.deepEqual(ids(2, "Sala demo B"), ["S07", "S08"]);
});
test("le 26 pratiche sono quelle dei CSV usciti da Excel, colonna per colonna", () => {
  const P = pratiche(), data = (d) => d && d.split("-").reverse().join("/"), riga = (p) => [p.ticket, p.email, p.esito, p.a, p.motivo, p.id, p.azienda, p.paese, data(p.entro), p.passo];
  assert.equal(P.length, 26);
  for (const [nome, vale] of Object.entries({ "richieste-per-sales": "Sales", "materiali-da-inviare": "Marketing", revisione: "Revisione", esclusi: "Escluso" })) {
    const [, ...attese] = file(`../liste/${nome}.csv`).trim().split(/\r?\n/).map((r) => [...r.matchAll(/"([^"]*)"/g)].map((m) => m[1]));
    assert.deepEqual(P.filter((p) => p.esito === vale).map(riga), attese, nome);
  }
});
test("chi è in ritardo: due richieste, tutte e due di Paola Gatti, dal 15 al 16 anche le offerte e i casi da verificare", () => {
  const P = pratiche(), F = new Set(DATI.fatti), late = (g) => P.filter((p) => R.situazione(p, F, g) === "ritardo");
  assert.deepEqual(late(DATI.oggi).map((p) => p.a), ["Paola Gatti", "Paola Gatti"]); assert.equal(late("2027-03-16").length, 17);
  assert.equal(P.filter((p) => R.situazione(p, F, DATI.oggi) === "aperta").length, 16);
});
test("cambia un dato e cambia la lista", () => {
  const crm = (id, campo, x) => (D) => { D.crm.find((c) => c.id === id)[campo] = x; };
  assert.deepEqual([di(pratiche(crm("C-001", "permesso", "Revocato")), "T-0001")].map((p) => [p.esito, p.motivo]), [["Escluso", "Permesso revocato"]]);
  assert.equal(di(pratiche(crm("C-001", "id", "")), "T-0001").motivo, "ID CRM mancante");
  assert.equal(di(pratiche((D) => { D.iscrizioni.find((i) => i.ticket === "INT-0106").consenso = "No"; }), "INT-0106").motivo, "Permessi in conflitto");
  assert.equal(di(pratiche((D) => { D.iscrizioni[0].stato = "Boh"; }), "T-0001").motivo, "Stato da verificare");
  for (const e of ["ada", "@example.org", "ada@example", "ada@example.", "a da@example.org", "ada@@example.org", ""]) assert.equal(di(pratiche((D) => { D.iscrizioni[0].email = e; }), "T-0001").motivo, "Email da verificare", e);
});
test("legge file con punto e virgola e in inglese, dice che cosa manca, e il CSV in uscita non contiene formule", () => {
  const { righe } = R.leggi('Ticket;Name;Email;Status;Request;Country;Consent at the event\r\nA1;"Lee; Jo";lee@example.org;At the stand;Quote;Italy;Yes\r\n\r\n', "iscrizioni");
  assert.deepEqual(righe, [{ ticket: "A1", nome: "Lee; Jo", email: "lee@example.org", stato: "Allo stand", richiesta: "Offerta", azienda: "", paese: "Italia", consenso: "Yes" }]);
  assert.deepEqual(R.smista({ iscrizioni: righe, presenze: [], crm: [] }).map((p) => [p.esito, p.a, p.id]), [["Sales", "Sara Neri", "Da creare"]]);
  assert.deepEqual(R.leggi("Ticket,Name\nA,B", "iscrizioni").mancano.map((a) => a[0]), ["email iscrizione", "stato", "richiesta"]);
  assert.equal(R.leggi("", "crm").mancano.length, 3); assert.equal(R.inCsv([['=1+1', 'a"b', "ok"]]), '\uFEFF"\'=1+1","a""b","ok"');
});
test("docs/dati.js è quello scritto dai file del progetto", () => {
  for (const n of ["iscrizioni", "presenze", "crm"]) assert.deepEqual(DATI.elenchi[n], R.leggi(file(`../dati/${n}.csv`), n).righe);
  assert.deepEqual(DATI.agenda, JSON.parse(file("../dati/agenda.json")));
});

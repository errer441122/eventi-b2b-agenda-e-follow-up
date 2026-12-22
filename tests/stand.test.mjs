import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const S = createRequire(import.meta.url)("../docs/stand.js");
const klaus = S.pulita({ id: "INT-K1", modificata: "2026-05-12T10:00:00.000Z", chi: "Elio Riva", nome: "Klaus", azienda: "Azienda Rho", email: "klaus@rho.example", paese: "Germania", lingua: "de", richiesta: "Offerta", dati: { prodotto: "Müsliriegel", velocita: "200/min" }, parole: "Unsere alte Maschine schafft nur 80 Riegel.", promessa: "offerta", entro: "2026-05-15", consenso: "Sì" });
const con = (x) => S.pulita({ ...klaus, ...x });

test("dice cosa chiedere, nella lingua del cliente, finché è allo stand", () => { assert.deepEqual(S.manca(klaus).map((x) => x[0]), ["formato", "tempi"]); assert.match(S.manca(klaus)[0][2], /Verpackung/); assert.deepEqual(S.manca(con({ dati: { ...klaus.dati, formato: "x", tempi: "y" } })), []); });
test("cambiando richiesta cambiano le domande", () => { assert.deepEqual(S.manca(con({ richiesta: "Visita in sede" })).map((x) => x[0]), ["quando", "persone"]); });
test("l'email ripete le sue parole, la promessa con la data e solo le domande rimaste", () => {
  const e = S.email(klaus); assert.equal(e.a, "klaus@rho.example"); assert.match(e.testo, /^Guten Tag Klaus,\n\nVielen Dank/); assert.match(e.testo, /„Unsere alte Maschine schafft nur 80 Riegel“/); assert.match(e.testo, /bis zum 15\.05\.2026: unser Angebot/); assert.equal(e.testo.match(/^- /gm).length, 2); assert.match(e.testo, /Elio Riva$/);
  for (const lingua of ["it", "en"]) assert.ok(!/undefined|\{\d\}/.test(S.email(con({ lingua })).testo));
});
test("senza consenso o senza indirizzo non prepara nessuna email", () => { assert.equal(S.email(con({ consenso: "No" })).perche, "consenso"); assert.equal(S.email(con({ email: "klaus@" })).perche, "email"); assert.equal(S.email(con({ consenso: "" })).perche, "chiedi"); assert.equal(S.email(con({ consenso: "NO" })).perche, "consenso"); });
test("le promesse in ritardo vengono prima, quelle fatte dopo", () => {
  const p = S.promesse([con({ id: "a", entro: "2026-05-20" }), con({ id: "b", entro: "2026-05-14", fatta: "2026-05-14" }), klaus, con({ id: "d", entro: "2026-05-19" })], "2026-05-19");
  assert.deepEqual(p.map((x) => [x.n.id, x.stato, x.ritardo]), [["INT-K1", "ritardo", 4], ["d", "oggi", 0], ["a", "attesa", -1], ["b", "fatta", 0]]);
});
test("le righe per Excel hanno le 10 colonne del foglio e nessuna formula", () => { const r = S.perExcel([klaus, con({ nome: "=1+1\tx", azienda: '"=SUM(A1)' })]).split("\n").map((x) => x.split("\t")); assert.deepEqual(r[0], ["INT-K1", "Klaus", "klaus@rho.example", "Allo stand", "Offerta", "", "Azienda Rho", "Germania", "Sì", ""]); assert.equal(r[1].length, 10); assert.equal(r[1][1], "1+1 x"); assert.equal(r[1][6], "SUM(A1)"); });
test("il calendario: un giorno intero, righe corte, niente promesse già mantenute", () => {
  const c = S.calendario([con({ parole: "è lunga, ".repeat(40) }), con({ id: "x", fatta: "2026-05-13" })], "2026-05-12T18:00:00.000Z"); assert.equal(c.match(/BEGIN:VEVENT/g).length, 1); assert.match(c, /DTSTART;VALUE=DATE:20260515\r\nDTEND;VALUE=DATE:20260516/); assert.match(c, /DTSTAMP:20260512T180000Z/);
  for (const r of c.split("\r\n")) assert.ok(Buffer.byteLength(r) <= 75, r); assert.match(c.replace(/\r\n /g, ""), /è lunga\\, /);
});
test("unendo i telefoni un «No» non diventa «Sì», e una data nel futuro non vince", () => {
  const no = con({ consenso: "No", modificata: "2026-05-12T09:00:00.000Z" });
  assert.equal(S.unisci([klaus], [no]).note[0].consenso, "No"); assert.equal(S.unisci([no], [klaus]).note[0].consenso, "No"); assert.equal(S.unisci([klaus], [{ ...klaus, nome: "Falso", modificata: "2999-01-01T00:00:00.000Z" }]).note[0].nome, "Klaus");
});
test("unisce i telefoni: niente doppioni, vince la più recente, i file strani non rompono", () => {
  const r = S.unisci([klaus], [{ ...klaus, nome: "Klaus B.", modificata: "2026-05-12T11:00:00.000Z" }, { ...klaus, nome: "vecchio", modificata: "2026-05-11T10:00:00.000Z" }, { id: "n", dati: null, richiesta: "constructor", promessa: "toString", entro: "domani" }, null, { nome: "senza id" }]);
  assert.equal(r.note.length, 2); assert.equal(r.nuove, 1); assert.equal(r.note[0].nome, "Klaus B."); assert.equal(r.note[1].richiesta, "Offerta"); assert.equal(r.note[1].promessa + r.note[1].entro, ""); assert.deepEqual(S.unisci([klaus], "x").note, [klaus]);
});

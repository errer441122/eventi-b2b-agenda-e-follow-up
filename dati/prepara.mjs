// Scrive docs/dati.js dai file del progetto: l'agenda viene da fiera/agenda-demo.xlsx, gli elenchi da dati/*.csv. node dati/prepara.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const R = createRequire(import.meta.url)("../docs/regole.js"), leggi = (n) => R.leggi(readFileSync(new URL(`${n}.csv`, import.meta.url), "utf8"), n).righe;
const agenda = JSON.parse(readFileSync(new URL("agenda.json", import.meta.url), "utf8"));
const dati = { agenda, elenchi: { iscrizioni: leggi("iscrizioni"), presenze: leggi("presenze"), crm: leggi("crm") }, fatti: ["T-0001", "T-0003", "T-0015", "T-0011"], oggi: "2027-03-15" };
writeFileSync(new URL("../docs/dati.js", import.meta.url), `// Scritto da dati/prepara.mjs. Persone e aziende inventate.\nconst DATI = ${JSON.stringify(dati, null, 1)};\nif (typeof module !== "undefined") module.exports = { DATI };\n`);

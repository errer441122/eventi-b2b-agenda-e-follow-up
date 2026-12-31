"use strict";
const $ = (s, d = document) => d.querySelector(s), esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const vuole = new URLSearchParams(location.search), IT = (vuole.get("lang") ?? (/^it/i.test(navigator.language) ? "it" : "en")) === "it", T = TESTI[IT ? "it" : "en"], v = (s) => esc(IT ? s : inInglese(s));
const dataBreve = (d) => new Date(d + "T00:00:00Z").toLocaleDateString(IT ? "it-IT" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
document.documentElement.lang = IT ? "it" : "en"; document.title = T.nome;
for (const e of document.querySelectorAll("[data-t]")) e.textContent = T[e.dataset.t];
Object.assign($("#lingua"), { textContent: T.altra, href: `?lang=${IT ? "en" : "it"}`, lang: IT ? "en" : "it" });
const annuncia = (s) => { $("#annuncio").textContent = s; };
// ridisegna senza far perdere il posto a chi usa la tastiera
function disegna(dove, html) { const qui = dove.contains(document.activeElement) && document.activeElement.dataset.f; dove.innerHTML = html; if (qui) dove.querySelector(`[data-f="${CSS.escape(qui)}"]`)?.focus(); }
const scelte = (voci, scelta) => voci.map(([val, nome]) => `<option value="${esc(val)}"${val === scelta ? " selected" : ""}>${nome}</option>`).join("");

// ---- allo stand
let S, vista, frase = "";
function daCapo() { S = structuredClone(DATI.agenda); vista = { giorno: S.adesso.slice(0, 10), gruppo: "V101", turno: "S02", persone: 2, area: "" }; frase = ""; }
const turno = (id) => S.turni.find((t) => t.id === id), gruppo = (id) => S.gruppi.find((g) => g.id === id), aree = () => [...new Set(S.turni.map((t) => t.area))];
function disegnaTurno(t, da, proposto) {
  const li = liberi(S, t), dentro = S.gruppi.filter((g) => g.turno === t.id && g.stato === "Confermata"), sosp = t.stato !== "Aperto";
  const posti = dentro.flatMap((g) => Array(g.persone).fill(g.id === vista.gruppo ? "suo" : "pieno")).map((c, i) => `<i class="${i >= t.capienza ? "troppo" : c}"></i>`).join("") + "<i></i>".repeat(Math.max(li, 0));
  return `<div class="turno${t.id === vista.turno ? " scelto" : ""}${t.id === proposto ? " proposto" : ""}${sosp ? " sospeso" : ""}" style="grid-column:${(minuti(t.ora) - da) / 5 + 1} / span 6">
    <button data-turno="${t.id}" data-f="t-${t.id}" aria-pressed="${t.id === vista.turno}"><strong>${t.ora}</strong> ${esc(t.referente)}</button><span class="posti" aria-hidden="true">${posti}</span>
    <small>${sosp ? T.sospeso : li < 0 ? T.oltre(-li) : T.posti(li)}</small>${dentro.map((g) => `<small>${v(g.nome)}, ${g.persone}${g.note ? `. ${v(g.note)}` : ""}</small>`).join("")}</div>`;
}
function stand() {
  const g = gruppo(vista.gruppo), t = turno(vista.turno), d = decidi(S, g.id, t.id, S.adesso), suo = turno(g.turno), va = d.esito === "si" ? t : d.alternativa;
  const [grande] = T["e_" + d.esito](g.persone, d.residui), oggi = S.turni.filter((x) => x.giorno === vista.giorno), giorni = [...new Set(S.turni.map((x) => x.giorno))].sort();
  const da = Math.floor(Math.min(...oggi.map((x) => minuti(x.ora))) / 60) * 60, fino = Math.ceil((Math.max(...oggi.map((x) => minuti(x.ora))) + 30) / 30) * 30, colonne = Math.max((fino - da) / 5, 36);
  const righe = [va ? (d.esito === "si" ? "" : T.offri(va.ora, "", va.referente, T.posti(liberi(S, va)))) : d.esito === "invito" ? T.invitoP : d.esito === "chiusa" ? T.chiusaP : d.esito === "suo" ? T.suoP : T.nessuna, va ? T.tieni(suo.ora) : ""].filter(Boolean);
  const S1 = senzaAppuntamento(S, vista.persone, vista.area, S.adesso), aperte = S.gruppi.map((x) => [x, azione(S, x)]).filter(([, a]) => !["chiusa", "fatto"].includes(a));
  const nomeTurno = (x) => `${x.ora}, ${v(x.area)}${x.giorno === vista.giorno ? "" : `, ${dataBreve(x.giorno)}`}`;
  disegna($("#stand"), `<div class="stand"><div>
    <div class="barra"><div class="giorni">${giorni.map((x) => `<button data-giorno="${x}" data-f="g-${x}" aria-pressed="${x === vista.giorno}">${dataBreve(x)}</button>`).join("")}</div><label>${T.ora}<input type="time" id="ora" data-f="ora" value="${S.adesso.slice(11)}"></label></div>
    <div class="binario ore" style="--colonne:${colonne}" aria-hidden="true">${Array.from({ length: colonne / 6 }, (_, i) => `<span>${inOra(da + i * 30)}</span>`).join("")}</div>
    ${aree().filter((a) => oggi.some((x) => x.area === a)).map((a) => `<div class="sala"><h3>${v(a)}</h3><div class="binario" style="--colonne:${colonne}">${oggi.filter((x) => x.area === a).sort(perOra).map((x) => disegnaTurno(x, da, va?.id)).join("")}</div></div>`).join("")}
    <div class="sotto"><span>${T.sceltoTurno(t.ora, v(t.area))}</span><button data-fai="ritardo" data-f="ritardo">${T.ritardo}</button><button data-fai="sospendi" data-f="sospendi">${t.stato === "Aperto" ? T.sospendi : T.riapri}</button><button data-fai="capo" data-f="capo">${T.ricomincia}</button></div>
  </div>
  <div class="banco"><h2>${T.cambioT}</h2><div class="campi">
    <label>${T.gruppo}<select id="gruppo" data-f="gruppo">${scelte(S.gruppi.filter((x) => x.stato === "Confermata").map((x) => [x.id, `${v(x.nome)} (${x.persone})`]), g.id)}</select></label>
    <label>${T.vorrebbe}<select id="turno" data-f="turno">${scelte([...S.turni].sort(perOra).map((x) => [x.id, nomeTurno(x)]), t.id)}</select></label></div>
    <div class="esito${d.esito === "si" ? " bene" : ""}"><strong>${grande}</strong>${righe.map((r) => `<p>${r}</p>`).join("")}${va ? `<button class="si" data-fai="sposta" data-a="${va.id}" data-f="sposta">${T.haDettoSi(va.ora)}</button>` : ""}</div>${frase ? `<p>${frase}</p>` : ""}</div></div>
  <div class="due"><div><h2>${T.avvisaT}</h2><p>${T.avvisaP}</p>${aperte.length ? `<ul class="voci">${aperte.map(([x, a]) => { const q = turno(x.turno); return `<li><span>${v(x.nome)}<small>${typeof T["a_" + a] === "function" ? T["a_" + a](esc(q.referente)) : T["a_" + a]}${["entrambi", "visitatore", "ospite"].includes(a) ? `: ${q.ora}, ${v(q.area)}` : ""}</small></span><span class="azioni">${["entrambi", "visitatore"].includes(a) ? `<button data-detto="dettoV" data-g="${x.id}" data-f="v-${x.id}">${T.dettoV}</button>` : ""}${["entrambi", "ospite"].includes(a) ? `<button data-detto="dettoR" data-g="${x.id}" data-f="r-${x.id}">${T.dettoR(esc(q.referente))}</button>` : ""}</span></li>`; }).join("")}</ul>` : `<p>${T.tuttiSanno}</p>`}</div>
  <div><h2>${T.senzaT}</h2><div class="campi-riga"><label>${T.quante}<input type="number" id="persone" data-f="persone" min="1" max="50" value="${vista.persone || ""}"></label><label>${T.area}<select id="area" data-f="area">${scelte([["", T.tutte], ...aree().map((a) => [a, v(a)])], vista.area)}</select></label></div>
    ${S1.length ? `<ul class="voci">${S1.map((x) => `<li><span>${nomeTurno(x)}<small>${esc(x.referente)}, ${T.posti(liberi(S, x))}</small></span><button data-prenota="${x.id}" data-f="p-${x.id}">${T.prenota}</button></li>`).join("")}</ul>` : `<p>${vista.persone >= 1 ? T.nessunTurno : T.quanteErr}</p>`}</div></div>`);
}
$("#stand").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const { fai, detto, g, prenota } = b.dataset, t = turno(vista.turno); frase = "";
  if (b.dataset.giorno) vista.giorno = b.dataset.giorno;
  if (b.dataset.turno) vista.turno = b.dataset.turno;
  if (fai === "ritardo" && !slitta(S, t, 20)) frase = T.noRitardo;
  if (fai === "sospendi") t.stato = t.stato === "Aperto" ? "Sospeso" : "Aperto";
  if (fai === "capo") daCapo();
  if (fai === "sposta") { const x = gruppo(vista.gruppo), a = turno(b.dataset.a); x.turno = a.id; vista.turno = a.id; vista.giorno = a.giorno; frase = T.spostato(v(x.nome), a.ora); }
  if (detto) { const x = gruppo(g), q = turno(x.turno); x[detto] = detto === "dettoV" ? alVisitatore(q) : alReferente(q, x); }
  if (prenota) { const q = turno(prenota), n = S.gruppi.length + 1; S.gruppi.push({ id: "V" + (100 + n), nome: `${T.arrivo} ${n - DATI.agenda.gruppi.length}`, persone: vista.persone, turno: q.id, stato: "Confermata", invito: "Verificato", dettoV: alVisitatore(q), dettoR: "", note: "" }); vista.giorno = q.giorno; frase = T.prenotato(q.ora); }
  stand(); annuncia(frase ? frase : $("#stand .esito").innerText);
});
$("#stand").addEventListener("change", (e) => {
  const { id, value } = e.target; frase = "";
  if (id === "ora" && value) S.adesso = S.adesso.slice(0, 11) + value;
  if (id === "gruppo") { vista.gruppo = value; vista.giorno = turno(gruppo(value).turno).giorno; }
  if (id === "turno") { vista.turno = value; vista.giorno = turno(value).giorno; }
  if (id === "persone") vista.persone = Math.min(Math.max(Math.floor(+value) || 0, 0), 50);
  if (id === "area") vista.area = value;
  stand(); annuncia($("#stand .esito").innerText);
});

// ---- dopo la fiera
let D, R, fatti, oggi, lista, aperta, caricati, avvisi, miei;
const REGOLE_IT = structuredClone(REGOLE), nomiPaesi = { italia: "Italia", svizzera: "Svizzera", austria: "Austria", germania: "Germania", spagna: "Spagna", francia: "Francia" };
function esempio() { D = structuredClone(DATI.elenchi); R = structuredClone(REGOLE_IT); fatti = new Set(DATI.fatti); oggi = DATI.oggi; lista = "Sales"; aperta = "T-0002"; caricati = {}; avvisi = {}; miei = false; }
const LISTE = ["Sales", "Marketing", "Revisione", "Escluso"], paesiTesto = () => Object.entries(R.paesi).map(([p, c]) => `${IT ? nomiPaesi[p] ?? p : inInglese(nomiPaesi[p] ?? p)} = ${c}`).join("\n");
function dopo() {
  const P = smista(D, R), quali = P.filter((p) => p.esito === lista), persone = new Map();
  for (const p of P) if (p.esito !== "Escluso") { const x = persone.get(p.a) ?? { aperta: 0, ritardo: 0, fatto: 0 }; x[situazione(p, fatti, oggi)]++; persone.set(p.a, x); }
  const riga = (p) => {
    const s = situazione(p, fatti, oggi), c = D.crm.filter((x) => x.email.trim().toLowerCase() === p.email && p.email);
    return `<details data-ticket="${esc(p.ticket)}"${p.ticket === aperta ? " open" : ""}><summary data-f="s-${esc(p.ticket)}"><span>${esc(p.nome || p.email)}<small>${v(p.azienda || p.ticket)}</small></span><span>${v(p.motivo)}<small>${v(p.paese)}</small></span><span>${v(p.a)}</span><span>${s === "fatto" ? `<span class="fatta">${T.fatta}</span>` : s === "ritardo" ? `<span class="tardi">${T.tardi(dataBreve(p.entro))}</span>` : p.entro ? T.entro(dataBreve(p.entro)) : ""}</span></summary>
    <div class="dettaglio"><p><b>${v(p.passo)}</b><br>${T.perche}: ${v(p.motivo).toLowerCase().replace(/crm/g, "CRM")}. ${T.fonti(p.fonti)}.</p>${c.length === 1 ? `<label>${T.permesso}<select data-permesso="${esc(p.ticket)}" data-f="x-${esc(p.ticket)}">${scelte(Object.entries(T.permessi), { Confermato: "Confermato", Revocato: "Revocato" }[REGOLE.permessi[c[0].permesso.trim().toLowerCase()]] ?? "Sconosciuto")}</select></label>` : ""}${p.esito === "Escluso" ? "" : `<button data-fatto="${esc(p.ticket)}" data-f="f-${esc(p.ticket)}">${s === "fatto" ? T.riapriP : T.segna}</button>`}</div></details>`;
  };
  const tipi = ["iscrizioni", "presenze", "crm"], mancano = tipi.filter((t) => !caricati[t]);
  disegna($("#dopo"), `<div class="barra"><p>${T.dopoP(P.length)}</p><label>${T.oggi}<input type="date" id="oggi" data-f="oggi" value="${oggi}"></label></div>
  <div class="liste">${LISTE.map((l) => `<button data-lista="${l}" data-f="l-${l}" aria-pressed="${l === lista}"><b>${P.filter((p) => p.esito === l).length}</b><span>${T[l]}</span><small>${T["s_" + l]}</small></button>`).join("")}</div>
  <div class="dopo"><div>${quali.length ? `<div class="pratiche">${quali.map(riga).join("")}</div><p style="margin-top:14px"><button data-scarica="lista" data-f="scarica">${T.scaricaLista}</button></p>` : `<p>${T.vuota}</p>`}</div>
  <div class="persone"><h2>${T.personeT}</h2><table><thead><tr><th scope="col">${T.chi}</th><th scope="col">${T.daFare}</th><th scope="col">${T.inRitardo}</th><th scope="col">${T.fatte}</th></tr></thead><tbody>${[...persone].map(([n, x]) => `<tr><td>${v(n)}</td><td>${x.aperta}</td><td${x.ritardo ? ' class="tardi"' : ""}>${x.ritardo}</td><td>${x.fatto}</td></tr>`).join("")}</tbody></table></div></div>
  <div class="tuoi"><h2>${T.tuoiT}</h2><p>${T.tuoiP}</p><div class="file">${tipi.map((t) => `<div><label>${T["f_" + t]}<input type="file" accept=".csv,text/csv" data-file="${t}" data-f="file-${t}"></label>${avvisi[t] ? `<span class="${caricati[t] ? "letto" : "errore"}">${esc(avvisi[t])}</span>` : ""}<button data-scarica="${t}" data-f="m-${t}">${T.modello}</button></div>`).join("")}</div>
  ${mancano.length < 3 ? `<p role="status">${mancano.length ? T.mancaGli(mancano.map((t) => T["f_" + t].toLowerCase().replace("crm", "CRM")).join(", ")) : T.tuoiOk}</p>` : ""}
  ${miei ? `<div class="regole"><label>${T.fine}<input type="date" id="fine" data-f="fine" value="${R.fine}"></label><label>${T.paesi}<textarea id="paesi" data-f="paesi" spellcheck="false">${esc(paesiTesto())}</textarea></label></div>` : ""}${mancano.length < 3 || miei ? `<p><button data-scarica="esempio" data-f="esempio">${T.ripristina}</button></p>` : ""}</div>`);
}
function scarica(nome, righe) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([inCsv(righe)], { type: "text/csv" })); a.download = nome + ".csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
$("#dopo").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const { fatto, scarica: s } = b.dataset;
  if (b.dataset.lista) { lista = b.dataset.lista; aperta = ""; }
  else if (fatto) { fatti.has(fatto) ? fatti.delete(fatto) : fatti.add(fatto); aperta = fatto; }
  else if (s === "esempio") esempio();
  else if (s === "lista") return scarica(`${T.filePratiche}-${T[lista].toLowerCase().replace(/\s+/g, "-")}`, [INTESTAZIONI[IT ? "it" : "en"].lista, ...smista(D, R).filter((p) => p.esito === lista).map((p) => [p.ticket, p.email, ...[p.esito === "Escluso" || p.esito === "Revisione" || p.esito === "Marketing" ? T[p.esito] : p.esito, p.a, p.motivo, p.id, p.azienda, p.paese].map((x) => (IT ? x : inInglese(x))), p.entro, IT ? p.passo : inInglese(p.passo)])]);
  else if (s) { const campi = Object.keys(COLONNE[s]); return scarica(IT ? s : { iscrizioni: "sign-ups", presenze: "entries", crm: "crm" }[s], [INTESTAZIONI[IT ? "it" : "en"][s], ...DATI.elenchi[s].map((r) => campi.map((c) => (IT ? r[c] : VALORI_EN[r[c]] ?? r[c].replace(/^Azienda /, "Company "))))]); }
  dopo();
});
$("#dopo").addEventListener("toggle", (e) => { if (e.target.open) aperta = e.target.dataset.ticket; else if (aperta === e.target.dataset.ticket) aperta = ""; }, true);
$("#dopo").addEventListener("change", async (e) => {
  const { id, value, dataset } = e.target;
  if (id === "oggi" && value) oggi = value;
  if (id === "fine") R.fine = value;
  if (id === "paesi") R.paesi = Object.fromEntries(value.split("\n").map((r) => r.split("=").map((x) => x.trim())).filter((r) => r[0] && r[1]).map(([p, c]) => [(VALORI[p.toLowerCase()] ?? p).toLowerCase(), c]));
  if (dataset.permesso) { const t = dataset.permesso, p = smista(D, R).find((x) => x.ticket === t); D.crm.find((c) => c.email.trim().toLowerCase() === p.email).permesso = value; const ora = smista(D, R).find((x) => x.ticket === t).esito; aperta = t; if (ora !== lista) annuncia(T.spostata(T[ora])); lista = ora; }
  if (dataset.file) {
    const t = dataset.file, f = e.target.files[0]; if (!f) return;
    delete caricati[t];
    try { const x = leggi(await f.text(), t); if (x.mancano) avvisi[t] = T.manca(x.mancano.map((a) => a[IT ? 0 : a.length - 1]).join(", ")); else { caricati[t] = x.righe; avvisi[t] = T.lette(x.righe.length); } } catch { avvisi[t] = T.illeggibile; }
    if (caricati.iscrizioni && caricati.presenze && caricati.crm) { D = { ...caricati }; if (!miei) { fatti = new Set(); oggi = new Date().toLocaleDateString("sv"); R.fine = oggi; miei = true; } lista = "Sales"; aperta = ""; }
  }
  dopo();
});

function scheda(quale) { for (const b of document.querySelectorAll("[data-scheda]")) { const su = b.dataset.scheda === quale; b.setAttribute("aria-selected", su); b.tabIndex = su ? 0 : -1; $("#" + b.dataset.scheda).hidden = !su; } }
$(".schede").addEventListener("click", (e) => { const q = e.target.dataset.scheda; if (q) { scheda(q); history.replaceState(null, "", "#" + q); } });
$(".schede").addEventListener("keydown", (e) => { if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return; const q = document.activeElement.dataset.scheda === "stand" ? "dopo" : "stand"; scheda(q); $(`[data-scheda=${q}]`).focus(); });
daCapo(); esempio(); stand(); dopo(); scheda(location.hash === "#dopo" ? "dopo" : "stand");

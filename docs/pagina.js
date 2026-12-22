// Comune alle due pagine: la lingua e due piccoli aiuti. Nessuna libreria, nessuna chiamata a terzi.
"use strict";
const $ = (id) => document.getElementById(id);
const el = (t, p = {}, ...k) => { const n = Object.assign(document.createElement(t), p); n.append(...k.map((x) => (x instanceof Node ? x : String(x ?? "")))); return n; };

// La lingua: ?lang= nel link, poi quella scelta su una delle mie pagine, poi quella del browser.
function saveLang(lang) { try { localStorage.setItem("portfolio_lang", lang); } catch {} }
function startLang() {
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked === "en" || asked === "it") { saveLang(asked); return asked; }
  try { const saved = localStorage.getItem("portfolio_lang"); if (saved === "en" || saved === "it") return saved; } catch {}
  for (const l of navigator.languages || [navigator.language || ""]) { const x = String(l).slice(0, 2).toLowerCase(); if (x === "en" || x === "it") return x; }
  return "en";
}
let LANG = startLang();

// L'italiano sta nell'HTML, l'inglese in tr. ridisegna() rifà le parti che nascono dai dati.
function avvia(tr, ridisegna) {
  const orig = { titolo: document.title }, nodi = [...document.querySelectorAll("[data-i18n]")], bottoni = [...document.querySelectorAll(".lang-switch button")];
  for (const n of nodi) orig[n.dataset.i18n] = n.innerHTML;
  const applica = () => {
    const t = LANG === "it" ? orig : tr;
    document.documentElement.lang = LANG; document.title = t.titolo;
    for (const b of bottoni) b.setAttribute("aria-pressed", String(b.dataset.lang === LANG));
    for (const n of nodi) n.innerHTML = t[n.dataset.i18n];
    ridisegna();
  };
  for (const b of bottoni) b.addEventListener("click", () => {
    LANG = b.dataset.lang; saveLang(LANG);
    const u = new URL(location.href); if (u.searchParams.has("lang")) { u.searchParams.set("lang", LANG); history.replaceState(null, "", u); }
    applica();
  });
  applica();
}

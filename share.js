/* Partager l'appli + aide à l'installation sur l'écran d'accueil (iPhone, Android).
   Chargé après ui.js. La carte d'installation ne s'affiche que dans le navigateur, jamais dans l'appli déjà installée. */
(() => {
const URL_APP = "https://ath-ens.github.io/Twizy/twizy-bornes.html";
const TXT = "Bornes Twizy 45 : appli gratuite pour trouver les bornes avec prise domestique et planifier ses trajets en Twizy (sans voies rapides, recharges et météo prises en compte).";
const css = document.createElement("style");
css.textContent = `
.inst{position:fixed;inset:0;z-index:2100;background:rgba(0,0,0,.4);display:flex;align-items:flex-end;justify-content:center;padding:12px}
.inst-card{background:var(--solid,#fff);color:var(--fg);width:100%;max-width:440px;border-radius:24px;padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 18px);box-shadow:0 10px 40px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:14px}
@media (prefers-color-scheme: dark){.inst-card{background:#1c1c1e}}
.inst-top{display:flex;gap:14px;align-items:center}
.inst-top img{width:58px;height:58px;border-radius:14px;flex:none}
.inst-h{font:700 20px/1.2 var(--f-display)}
.inst-s{font-size:14px;color:var(--muted)}
.inst ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px}
.inst li{display:flex;gap:12px;align-items:center;font-size:15px}
.inst li b.n{flex:none;width:28px;height:28px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:14px}
.inst .ico{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:7px;background:var(--field);vertical-align:middle;margin:0 2px}
.inst-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.shareapp{width:100%}
`;
document.head.appendChild(css);

async function shareApp(){
  try { if (navigator.share){ await navigator.share({title:"Bornes Twizy 45", text:TXT, url:URL_APP}); return; } } catch(e){ if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(TXT + " " + URL_APP); alert("Lien copié : collez-le dans un message."); } catch(e){ prompt("Copiez ce lien :", URL_APP); }
}

/* Bouton « Partager l'appli » dans « Réglages de ma Twizy » */
const btn = document.createElement("button"); btn.type = "button"; btn.className = "act shareapp"; btn.textContent = "📤 Partager l'appli";
btn.onclick = shareApp;
const dg = document.querySelector("#carSet .dgrid"), ver = dg && dg.querySelector(".verlink");
if (dg) dg.insertBefore(btn, ver || null);

/* Carte d'installation */
const standalone = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
const shareIco = `<span class="ico"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></span>`;
function steps(){
  if (ios) return [`Touchez ${shareIco} <b>Partager</b> (en bas de Safari, ou à côté de l'adresse)`, `Choisissez <b>« Sur l'écran d'accueil »</b> (faites défiler si besoin)`, `Touchez <b>« Ajouter »</b> : l'icône Bornes Twizy apparaît`];
  if (android) return [`Touchez le menu <b>⋮</b> en haut à droite de Chrome`, `Choisissez <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>`, `Confirmez : l'icône Bornes Twizy apparaît`];
  return [`Ouvrez ce lien sur votre téléphone : <b>ath-ens.github.io/Twizy/twizy-bornes.html</b>`, `Sur iPhone : Partager → « Sur l'écran d'accueil »`, `Sur Android : menu ⋮ → « Installer l'application »`];
}
function showInstall(force){
  if (document.querySelector(".inst")) return;
  const box = document.createElement("div"); box.className = "inst";
  const icon = ($("touchIcon") && $("touchIcon").href) || "";
  box.innerHTML = `<div class="inst-card" role="dialog" aria-label="Installer l'appli">
    <div class="inst-top">${icon ? `<img src="${icon}" alt="">` : ""}<div><div class="inst-h">Installez Bornes Twizy</div>
      <div class="inst-s">Gratuit, sans App Store : l'appli s'ouvre en plein écran depuis votre écran d'accueil et garde vos réglages.</div></div></div>
    <ol>${steps().map((s, i) => `<li><b class="n">${i + 1}</b><span>${s}</span></li>`).join("")}</ol>
    <div class="inst-btns"><button type="button" class="act" id="instShare">📤 Partager</button><button type="button" class="primary" id="instOk" style="height:50px">J'ai compris</button></div>
    ${force ? "" : `<button type="button" class="ghost" id="instNever" style="margin-top:0">Ne plus afficher</button>`}</div>`;
  box.onclick = e => { if (e.target === box) close(); };
  document.body.appendChild(box);
  const close = (days) => { box.remove(); if (days) store.set("installHide", String(Date.now() + days * 864e5)); };
  $("instOk").onclick = () => close(force ? 0 : 7);
  $("instShare").onclick = shareApp;
  if ($("instNever")) $("instNever").onclick = () => close(3650);
}
// Bouton d'aide dans les réglages, utile pour montrer à quelqu'un comment l'installer.
const help = document.createElement("button"); help.type = "button"; help.className = "act shareapp"; help.textContent = "📲 Comment installer l'appli";
help.onclick = () => showInstall(true);
if (dg) dg.insertBefore(help, ver || null);

const hideUntil = +store.get("installHide") || 0;
if (!standalone && Date.now() > hideUntil && !/[?&]go=/.test(location.search)) setTimeout(() => { if (!document.querySelector(".news")) showInstall(false); }, 1500);
})();

/* ---------- Panneau du bas : on peut le faire glisser de partout (comme dans Plans) ----------
   - sur les onglets, la recherche, les filtres et le titre ;
   - dans le contenu : vers le bas quand la liste est déjà tout en haut, vers le haut quand le panneau n'est pas en grand.
   Un geste horizontal (filtres, curseurs) ou un défilement normal de la liste n'est pas gêné. */
(() => {
  const sheetEl = $("sheet"); let tg = null;
  sheetEl.addEventListener("touchstart", e => {
    if (e.touches.length !== 1 || document.body.classList.contains("guiding")) { tg = null; return; }
    const t = e.touches[0], el = e.target;
    if (el.closest(".sugg") || el.closest("input[type=range]") || el.closest("textarea")) { tg = null; return; }
    if (el.closest("#handle") && !el.closest(".tabs, #mapBar")) { tg = null; return; }   // déjà géré par la poignée d'origine
    tg = {x:t.clientX, y:t.clientY, py:t.clientY, pt:performance.now(), vy:0, vis:curVis, pane:el.closest(".pane"), active:false};
  }, {passive:true, capture:true});   // capture : les onglets et la recherche arrêtent l'événement plus bas
  sheetEl.addEventListener("touchmove", e => {
    if (!tg) return;
    const t = e.touches[0], dy = t.clientY - tg.y, dx = t.clientX - tg.x;
    if (!tg.active){
      if (Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy)) { tg = null; return; }               // geste horizontal : filtres, curseurs
      if (tg.pane){
        if (dy > 0 && tg.pane.scrollTop > 2) { tg = null; return; }          // la liste défile vers le haut d'abord
        if (dy < 0 && snapName === "full") { tg = null; return; }            // déjà en grand : la liste défile
      } else if (dy < 0 && snapName === "full") { tg = null; return; }
      tg.active = true; tg.y = t.clientY; tg.vis = curVis;
      document.body.classList.add("dragging");
      if (document.activeElement && document.activeElement.blur && dy > 0) document.activeElement.blur();
    }
    e.preventDefault();
    const s = snaps(), d = t.clientY - tg.y;
    setVis(Math.max(s.peek, Math.min(s.full, tg.vis - d)), false);
    const now = performance.now(); tg.vy = (t.clientY - tg.py) / Math.max(1, now - tg.pt); tg.py = t.clientY; tg.pt = now;
  }, {passive:false});
  const end = () => {
    if (!tg) return; const g = tg; tg = null;
    if (!g.active) return;
    document.body.classList.remove("dragging");
    const s = snaps(), order = ["peek", "half", "full"]; let pick;
    if (g.vy > 0.35) pick = [...order].reverse().find(n => s[n] < curVis - 10) || "peek";
    else if (g.vy < -0.35) pick = order.find(n => s[n] > curVis + 10) || "full";
    else pick = order.reduce((a, b) => Math.abs(s[b] - curVis) < Math.abs(s[a] - curVis) ? b : a);
    setSnap(pick);
  };
  sheetEl.addEventListener("touchend", end); sheetEl.addEventListener("touchcancel", end);
})();

/* ---------- Écran entier sur iPhone (appli installée) ----------
   Sur certains iPhone, l'appli installée laissait une bande noire en bas : la zone d'affichage s'arrêtait avant le bas
   de l'écran et coupait le panneau. On mesure l'écart et on prolonge la carte et le panneau jusqu'en bas. */
(() => {
  const st = document.createElement("style");
  st.textContent = `#map,#glmap{bottom:calc(-1 * var(--gap,0px))!important}
.sheet,.fab,.cpill,.g-bot{bottom:calc(-1 * var(--gap,0px))!important}
.sheet{padding-bottom:calc(env(safe-area-inset-bottom,0px) + var(--gap,0px))!important}
.g-bot{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 14px + var(--gap,0px))!important}`;
  document.head.appendChild(st);
  const sa = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  function fit(){
    let g = 0;
    if (sa && innerHeight > innerWidth) g = Math.round(screen.height - innerHeight);
    g = g > 0 && g < 160 ? g : 0;
    if (getComputedStyle(document.documentElement).getPropertyValue("--gap").trim() !== g + "px"){
      document.documentElement.style.setProperty("--gap", g + "px");
      try { setSnap(snapName); map.invalidateSize(); } catch(e) {}
    }
  }
  fit(); addEventListener("resize", fit); addEventListener("orientationchange", () => setTimeout(fit, 300));
  if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(fit, 100));
  document.addEventListener("focusout", () => setTimeout(fit, 400));
  // Couleur de la barre du haut de Safari : celle de la carte (plus de bandeau bleu foncé).
  const tc = document.querySelector('meta[name="theme-color"]');
  if (tc) tc.setAttribute("content", dark ? "#1f2329" : "#f8f4ec");
})();

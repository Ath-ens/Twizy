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

/* ---------- Panneau du bas, version 24 ----------
   - il descend plus bas : il ne reste que les onglets (comme Plans) ;
   - glissement plus fluide : suivi du doigt image par image, effet élastique aux bouts, élan pris en compte ;
   - on peut l'attraper de partout : poignée, onglets, recherche, et dans la liste quand elle est tout en haut ;
   - changer d'onglet ne le fait plus monter ou descendre tout seul. */
(() => {
  const R = document.documentElement, sheetEl = $("sheet"), hd = $("handle");
  const css = document.createElement("style");
  css.textContent = `body:not(.dragging) .sheet,body:not(.dragging) .fab,body:not(.dragging) .cpill{transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .2s!important}
body.dragging .sheet,body.dragging .fab,body.dragging .cpill{transition:none!important}
.sheet,.fab,.cpill{will-change:transform;backface-visibility:hidden}
.pane{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}`;
  document.head.appendChild(css);

  // Positions : « peek » = juste les onglets, « half » = moitié, « full » = grand.
  const pad = () => parseFloat(getComputedStyle(sheetEl).paddingBottom) || 0;
  function S(){
    const s = snaps(), tabs = hd.querySelector(".tabs");
    if (tabs && !tabs.hidden){
      const low = Math.round(tabs.getBoundingClientRect().bottom - hd.getBoundingClientRect().top + 10 + pad());
      if (low > 40 && low < s.peek) s.peek = low;
    }
    return s;
  }
  window.snaps2 = S;
  setSnap = function(name){
    snapName = name; const s = S();
    R.style.setProperty("--full", s.full + "px"); setVis(s[name], true);
  };

  // Changer d'onglet garde la hauteur du panneau (s'il était tout en bas, il s'ouvre à moitié pour montrer le contenu).
  const oldMode = setMode;
  setMode = function(m){
    const keep = snapName; oldMode(m);
    setSnap(keep === "peek" ? "half" : keep);
  };

  // Le glissement d'origine (souris) reste pour l'ordinateur ; au doigt, c'est ce code qui s'en occupe.
  sheetEl.addEventListener("pointerdown", e => { if (e.pointerType === "touch" && e.target.closest("#handle")) e.stopPropagation(); }, true);

  const movers = () => [sheetEl, $("fab"), $("cpill")].filter(Boolean);
  let tg = null, raf = 0, want = 0;
  const draw = () => { raf = 0; movers().forEach(el => el.style.setProperty("--vis", want + "px")); };
  const put = v => { want = v; if (!raf) raf = requestAnimationFrame(draw); };
  const clearInline = () => { if (raf) cancelAnimationFrame(raf); raf = 0; movers().forEach(el => el.style.removeProperty("--vis")); };

  sheetEl.addEventListener("touchstart", e => {
    if (e.touches.length !== 1 || document.body.classList.contains("guiding")) { tg = null; return; }
    const t = e.touches[0], el = e.target;
    if (el.closest(".sugg") || el.closest("input[type=range]") || el.closest("textarea")) { tg = null; return; }
    const inHandle = !!el.closest("#handle");
    tg = {x:t.clientX, y:t.clientY, py:t.clientY, pt:performance.now(), t0:performance.now(), vy:0, vis:curVis, v:curVis,
      pane:inHandle ? null : el.closest(".pane"), active:false,
      tap:inHandle && !el.closest("button, input, select, a, .tabs, #mapBar")};
  }, {passive:true, capture:true});

  sheetEl.addEventListener("touchmove", e => {
    if (!tg) return;
    const t = e.touches[0], dy = t.clientY - tg.y, dx = t.clientX - tg.x;
    if (!tg.active){
      if (Math.abs(dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { tg = null; return; }
      if (tg.pane){
        if (dy > 0 && tg.pane.scrollTop > 2) { tg = null; return; }
        if (dy < 0 && snapName === "full") { tg = null; return; }
      }
      tg.active = true; tg.y = t.clientY; tg.vis = curVis; tg.s = S();
      document.body.classList.add("dragging");
      if (dy > 0 && document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
    e.preventDefault();
    const s = tg.s; let v = tg.vis - (t.clientY - tg.y);
    if (v > s.full) v = s.full + (v - s.full) * 0.25;           // élastique en haut
    if (v < s.peek) v = s.peek - (s.peek - v) * 0.25;           // élastique en bas
    tg.v = v; put(v);
    const now = performance.now(), dt = Math.max(1, now - tg.pt);
    tg.vy = 0.7 * ((t.clientY - tg.py) / dt) + 0.3 * tg.vy; tg.py = t.clientY; tg.pt = now;
  }, {passive:false});

  const end = () => {
    if (!tg) return; const g = tg; tg = null;
    if (!g.active){
      if (g.tap && performance.now() - g.t0 < 350) setSnap(snapName === "peek" ? "half" : snapName === "half" ? "full" : "half");
      return;
    }
    const s = g.s, order = ["peek", "half", "full"];
    if (performance.now() - g.pt > 80) g.vy = 0;               // doigt arrêté avant de lâcher : pas d'élan
    const proj = g.v - g.vy * 200;                              // où le panneau irait avec son élan
    let pick = order.reduce((a, b) => Math.abs(s[b] - proj) < Math.abs(s[a] - proj) ? b : a);
    const startIdx = order.indexOf(snapName);
    if (pick === snapName && Math.abs(g.vy) > 0.35){
      const i = Math.max(0, Math.min(2, startIdx + (g.vy < 0 ? 1 : -1))); pick = order[i];
    }
    curVis = g.v; R.style.setProperty("--vis", g.v + "px");     // repart d'où est le doigt
    clearInline();
    void sheetEl.offsetHeight;                                  // applique cette position avant l'animation
    document.body.classList.remove("dragging");
    setSnap(pick);
  };
  sheetEl.addEventListener("touchend", end); sheetEl.addEventListener("touchcancel", end);

  setSnap(snapName);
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

/* ---------- Position gardée en mémoire ----------
   Sur iPhone, une appli installée depuis Safari redemande souvent l'autorisation de position à chaque ouverture.
   L'appli garde donc la dernière position connue : pendant 10 minutes elle la réutilise sans rien demander,
   et à l'ouverture elle s'en sert pour trier les bornes (si elle date de moins de 12 h), sans afficher de demande. */
(() => {
  const KEY = "lastPos";
  const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY) || "null"); return c && Number.isFinite(c.lat) && Number.isFinite(c.lng) ? c : null; } catch(e){ return null; } };
  const save = p => { try { localStorage.setItem(KEY, JSON.stringify({lat:p.lat, lng:p.lng, t:Date.now()})); } catch(e) {} };
  const apply = c => {
    me = {lat:c.lat, lng:c.lng};
    if (meMarker) meMarker.setLatLng([me.lat, me.lng]);
    else meMarker = L.circleMarker([me.lat, me.lng], {renderer, radius:8, color:"#fff", weight:3, fillColor:"#1a73e8", fillOpacity:1, interactive:false}).addTo(map);
    return me;
  };
  const real = getPos;
  getPos = function(){
    const c = read();
    if (c && Date.now() - c.t < 10 * 60e3) return Promise.resolve(apply(c));
    return real().then(p => { save(p); return p; });
  };
  if (me) save(me);
  else { const c = read(); if (c && Date.now() - c.t < 12 * 3600e3) { apply(c); try { if (mode === "map") renderList(); } catch(e) {} } }
})();

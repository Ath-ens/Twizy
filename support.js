/* Bouton « Soutenir l'appli » (dons sur Ko-fi).
   - dans « Réglages de ma Twizy », à côté de « Partager l'appli » ;
   - sur la carte d'arrivée à destination (voiture arrêtée), au plus une fois par jour.
   Jamais pendant la conduite. */
(() => {
  const KOFI = "https://ko-fi.com/bornestwizy";
  const css = document.createElement("style");
  css.textContent = `.kofi{display:flex;align-items:center;justify-content:center;gap:8px;height:50px;border-radius:14px;background:#ff5e5b;color:#fff!important;font-weight:700;font-size:15px;text-decoration:none;width:100%}
.kofi:active{transform:scale(.97)}
.kofi-note{font-size:12px;color:var(--muted);text-align:center;margin-top:-8px}
.kofi-small{display:block;text-align:center;font-size:14px;font-weight:600;color:var(--muted)!important;text-decoration:none;padding:6px 0 0}`;
  document.head.appendChild(css);

  // Réglages de ma Twizy
  const dg = document.querySelector("#carSet .dgrid");
  if (dg && !dg.querySelector(".kofi")){
    const a = document.createElement("a");
    a.className = "kofi"; a.href = KOFI; a.target = "_blank"; a.rel = "noopener";
    a.textContent = "☕ Soutenir l'appli";
    const note = document.createElement("div"); note.className = "kofi-note";
    note.textContent = "Appli gratuite et sans pub : un café aide à la faire vivre. Merci !";
    const first = dg.querySelector(".shareapp") || dg.querySelector(".verlink");
    dg.insertBefore(a, first || null); dg.insertBefore(note, first || null);
  }

  // Arrivée à destination : petit lien discret, une fois par jour maximum
  if (typeof arrived === "function"){
    const prev = arrived;
    arrived = function(){
      prev.apply(this, arguments);
      try {
        const card = $("gCard"), end = $("gEnd");
        if (!card || !end || card.querySelector(".kofi-small")) return;
        const today = new Date().toDateString();
        if (store.get("kofiDay") === today) return;
        store.set("kofiDay", today);
        end.closest(".acts").insertAdjacentHTML("afterend", `<a class="kofi-small" href="${KOFI}" target="_blank" rel="noopener">☕ L'appli vous a aidé ? Offrez un café</a>`);
      } catch(e) {}
    };
  }
})();

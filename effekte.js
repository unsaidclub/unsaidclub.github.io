/* unsaid – Effekte: Licht am Cursor und Logo-Auftakt beim Laden */
(() => {
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Licht am Cursor ----------
     Das Licht folgt dem Zeiger leicht verzögert und hellt das Foto dort auf.
     Die Werte landen als CSS-Variablen auf .bg (siehe style.css). */
  const bg = document.querySelector(".bg");
  if (bg && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const RADIUS = 340;                       // Größe des Lichts in px
    let zx = innerWidth / 2, zy = innerHeight / 2;   // Ziel (Zeiger)
    let x = zx, y = zy, r = 0, zr = 0, laeuft = false;

    const schritt = () => {
      const k = ruhig ? 1 : 0.12;             // Trägheit: kleiner = weicher
      x += (zx - x) * k; y += (zy - y) * k; r += (zr - r) * 0.08;
      bg.style.setProperty("--x", x.toFixed(1) + "px");
      bg.style.setProperty("--y", y.toFixed(1) + "px");
      bg.style.setProperty("--r", Math.max(0, r).toFixed(1) + "px");
      laeuft = Math.abs(zx - x) + Math.abs(zy - y) + Math.abs(zr - r) > 0.3;
      if (laeuft) requestAnimationFrame(schritt);
    };
    const los = () => { if (!laeuft) { laeuft = true; requestAnimationFrame(schritt); } };

    addEventListener("pointermove", e => { zx = e.clientX; zy = e.clientY; zr = RADIUS; los(); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { zr = 0; los(); });
  }

  /* ---------- Logo-Auftakt ----------
     Erst steht nur das "un" groß in der Mitte, dann zieht es den Rest des Schriftzugs heraus.
     Danach fährt das Logo an seinen Platz und der Text erscheint.
     Die Klasse "intro-on" setzt ein kleines Skript im <head>, damit nichts aufblitzt. */
  const root = document.documentElement;
  const intro = document.querySelector(".intro");
  if (!intro || !root.classList.contains("intro-on")) return;

  const gross = intro.querySelector("img");
  const ziel = document.querySelector(".logo img");
  const fertig = () => {
    root.classList.add("intro-done");
    root.classList.remove("intro-on");
    intro.remove();
  };

  const fahren = () => {
    const a = gross.getBoundingClientRect(), b = ziel.getBoundingClientRect();
    if (!a.width || !b.width) return fertig();
    const s = b.width / a.width;
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    intro.classList.add("geht");
    gross.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
    setTimeout(fertig, 950);
  };

  // 0,2 s Pause + 1,5 s Auftakt ("un" erscheint, dann wird "said" herausgezogen) + kurzer Halt, dann an den Platz fahren.
  const start = () => setTimeout(fahren, 2050);
  if (gross.complete) start(); else { gross.addEventListener("load", start); gross.addEventListener("error", fertig); }
})();

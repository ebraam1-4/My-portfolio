/* Custom cursor: dot follows instantly, ring trails behind. Mouse only. */
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mk = (cls) => {
    const el = document.createElement("div");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    el.appendChild(document.createElement("i"));
    document.body.appendChild(el);
    return el;
  };
  const dot = mk("cursor-dot");
  const ring = mk("cursor-ring");
  root.classList.add("has-custom-cursor");

  const HOVER = 'a, button, summary, label, select, [role="button"], .project-card, .stack-tile, .filter-btn';
  const TEXT = "input, textarea";
  let x = -100, y = -100, rx = -100, ry = -100, started = false;

  const place = (el, px, py) => { el.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%)`; };
  const loop = () => {
    const k = reduce ? 1 : 0.18;
    rx += (x - rx) * k;
    ry += (y - ry) * k;
    place(ring, rx, ry);
    requestAnimationFrame(loop);
  };

  document.addEventListener("mousemove", (e) => {
    x = e.clientX; y = e.clientY;
    place(dot, x, y);
    if (!started) { started = true; rx = x; ry = y; requestAnimationFrame(loop); }
    root.classList.add("cursor-visible");
  }, { passive: true });

  document.addEventListener("mouseover", (e) => {
    const t = e.target;
    root.classList.toggle("cursor-hover", !!t.closest(HOVER));
    root.classList.toggle("cursor-hidden", !!t.closest(TEXT) || t.tagName === "IFRAME");
  });
  document.addEventListener("mousedown", () => root.classList.add("cursor-down"));
  document.addEventListener("mouseup", () => root.classList.remove("cursor-down"));
  document.documentElement.addEventListener("mouseleave", () => root.classList.remove("cursor-visible"));
  document.documentElement.addEventListener("mouseenter", () => root.classList.add("cursor-visible"));
})();

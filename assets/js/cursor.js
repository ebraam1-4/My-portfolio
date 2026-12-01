/* Custom cursor.
   Mouse: dot follows instantly, ring trails behind.
   Touch: ring + dot follow the finger while it is down, with a ripple on every tap. */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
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
  if (fine) root.classList.add("has-custom-cursor"); // hide the native arrow on desktop only

  const HOVER =
    'a, button, summary, label, select, [role="button"], .project-card, .stack-tile, .filter-btn';
  const TEXT = "input, textarea";
  let x = -100,
    y = -100,
    rx = -100,
    ry = -100,
    running = false,
    touching = false;

  const place = (el, px, py) => {
    el.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%)`;
  };
  const loop = () => {
    const k = reduce || touching ? 1 : 0.18;
    rx += (x - rx) * k;
    ry += (y - ry) * k;
    place(ring, rx, ry);
    requestAnimationFrame(loop);
  };
  const start = () => {
    if (!running) {
      running = true;
      rx = x;
      ry = y;
      requestAnimationFrame(loop);
    }
  };
  const move = (cx, cy) => {
    x = cx;
    y = cy;
    place(dot, x, y);
    start();
  };
  const flag = (t) => {
    root.classList.toggle(
      "cursor-hover",
      !!(t && t.closest && t.closest(HOVER)),
    );
    root.classList.toggle(
      "cursor-hidden",
      !!(t && t.closest && (t.closest(TEXT) || t.tagName === "IFRAME")) &&
        !touching,
    );
  };

  /* ---- mouse ---- */
  if (fine) {
    document.addEventListener(
      "mousemove",
      (e) => {
        if (touching) return;
        move(e.clientX, e.clientY);
        root.classList.add("cursor-visible");
      },
      { passive: true },
    );
    document.addEventListener("mouseover", (e) => {
      if (!touching) flag(e.target);
    });
    document.addEventListener("mousedown", () => {
      if (!touching) root.classList.add("cursor-down");
    });
    document.addEventListener("mouseup", () =>
      root.classList.remove("cursor-down"),
    );
    root.addEventListener("mouseleave", () =>
      root.classList.remove("cursor-visible"),
    );
    root.addEventListener("mouseenter", () =>
      root.classList.add("cursor-visible"),
    );
  }

  /* ---- touch ---- */
  const ripple = (px, py) => {
    if (reduce) return;
    const r = document.createElement("div");
    r.className = "cursor-ripple";
    r.style.left = px + "px";
    r.style.top = py + "px";
    r.addEventListener("animationend", () => r.remove());
    document.body.appendChild(r);
  };
  document.addEventListener(
    "touchstart",
    (e) => {
      const t = e.touches[0];
      touching = true;
      x = rx = t.clientX;
      y = ry = t.clientY;
      place(dot, x, y);
      place(ring, x, y);
      start();
      flag(e.target);
      root.classList.add("cursor-touch", "cursor-visible", "cursor-down");
      ripple(x, y);
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (e) => {
      const t = e.touches[0];
      move(t.clientX, t.clientY);
    },
    { passive: true },
  );
  const end = () => {
    touching = false;
    root.classList.remove(
      "cursor-touch",
      "cursor-visible",
      "cursor-down",
      "cursor-hover",
    );
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
})();

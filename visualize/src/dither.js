  /* Dither fills are dithercn's coverage masks (lib/dither/matrices.ts bayerRanks, pattern.tsx ditherMask, fill ditherRamp), ported here.
     Matrix: bayer8 (64 tones) on 2px cells (CELL), so one tile is 16px. A level of k/64 inks exactly k of the 64 cells,
     so lower levels nest inside higher ones. Bars use dithercn's stepped ramp: one cell per step, densest at the tip
     (under a solid 2px cap), thinning over FADE cells to a 25% floor that runs back to the origin. Ramp and floor are
     both anchored at the tip, so they share one grid. */
  const N = 8, STEPS = N * N, CELL = 2, FADE = 64, HI = 0.75, LO = 0.25;   // matrix size; cell px; ramp length in cells; tip / floor coverage
  const RANK = Array.from({ length: STEPS }, (_, i) => {   // dithercn bayerRanks(8)
    const x = i % N, y = Math.floor(i / N); let r = 0;
    for (let bit = 1; bit < N; bit *= 2) { const xb = Math.floor(x / bit) % 2, yb = Math.floor(y / bit) % 2; r = r * 4 + 2 * ((xb + yb) % 2) + yb; }
    return r;
  });
  const svgUrl = (w, hh, rects) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hh}" shape-rendering="crispEdges">${rects}</svg>`)}")`;
  const mask = (t) => svgUrl(N, N, RANK.map((r, i) => (r < Math.round(t * STEPS) ? `<rect x="${i % N}" y="${Math.floor(i / N)}" width="1" height="1"/>` : "")).join(""));
  const lvl = (d) => Math.round(STEPS * (HI + (LO - HI) * Math.min(1, (d + 0.5) / FADE)));
  const ramp = (dir) => {   // dir: R tip at right, L tip at left, T tip at top
    let r = "";
    for (let a = 0; a < FADE; a++) for (let b = 0; b < N; b++) {
      const x = dir === "T" ? b : a, y = dir === "T" ? a : b, d = dir === "R" ? FADE - 1 - a : a;
      if (RANK[(y % N) * N + (x % N)] < lvl(d)) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    return dir === "T" ? svgUrl(N, FADE, r) : svgUrl(FADE, N, r);
  };
  const dither = `:root { --dm25: ${mask(0.25)}; --dm50: ${mask(0.5)}; --dm75: ${mask(0.75)}; --rampR: ${ramp("R")}; --rampL: ${ramp("L")}; --rampT: ${ramp("T")}; --dt: ${N * CELL}px; --dr: ${FADE * CELL}px; }`;

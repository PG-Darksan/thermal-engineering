/* ==========================================================================
   熱工学アトラス (Thermal Engineering Atlas) — Interactive Physics Canvas Engines
   All 6 HTML5 Canvas simulations (HiDPI, theme-aware, mathematically verified)
   ========================================================================== */

window.THERMAL_SIMS = (function () {
  "use strict";

  function getPalette() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      dark,
      bg: dark ? "#1a1e24" : "#f9f6f0",
      cardBg: dark ? "#1e2228" : "#ffffff",
      grid: dark ? "rgba(242,237,229,0.08)" : "rgba(28,25,23,0.08)",
      axis: dark ? "rgba(242,237,229,0.34)" : "rgba(28,25,23,0.34)",
      text: dark ? "#ebe5dc" : "#1c1917",
      muted: dark ? "#9a9389" : "#6c655d",
      hot: dark ? "#ef7047" : "#c8431d",
      hotSoft: dark ? "rgba(239,112,71,0.22)" : "rgba(200,67,29,0.16)",
      cold: dark ? "#54ace3" : "#1d6391",
      coldSoft: dark ? "rgba(84,172,227,0.22)" : "rgba(29,99,145,0.16)",
      work: dark ? "#e5b855" : "#b7791f",
      workSoft: dark ? "rgba(229,184,85,0.22)" : "rgba(183,121,31,0.18)",
      eq: dark ? "#45bfa9" : "#1e7a6d",
      eqSoft: dark ? "rgba(69,191,169,0.20)" : "rgba(30,122,109,0.15)",
      metal: dark ? "#3f4752" : "#cfd5dc",
      metalStroke: dark ? "#6c7684" : "#6f7782"
    };
  }

  function setupHiDPI(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || logicalW));
    const h = Math.round(w * (logicalH / logicalW));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = h + "px";
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawAxes(ctx, pad, w, h, xLabel, yLabel, pal) {
    const x0 = pad.l;
    const y0 = h - pad.b;
    const x1 = w - pad.r;
    const y1 = pad.t;

    // Subtle gridlines
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const gx = x0 + ((x1 - x0) * i) / 4;
      const gy = y0 - ((y0 - y1) * i) / 4;
      ctx.beginPath();
      ctx.moveTo(gx, y1);
      ctx.lineTo(gx, y0);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x0, gy);
      ctx.lineTo(x1, gy);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x0, y1 - 4);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x1 + 4, y0);
    ctx.stroke();

    // Labels
    ctx.fillStyle = pal.muted;
    ctx.font = '600 11px "Space Grotesk", "Noto Sans JP", sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(xLabel, x1 + 4, h - 6);
    ctx.textAlign = "left";
    ctx.fillText(yLabel, x0 - 4, y1 - 10);

    return { x0, y0, x1, y1, pw: x1 - x0, ph: y0 - y1 };
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function tempToRGB(norm) {
    // Calibrated scientific thermal palette (deep indigo -> cobalt -> teal -> amber -> vermilion -> incandescent yellow)
    const stops = [
      [0.0, [11, 22, 54]],
      [0.22, [29, 78, 216]],
      [0.44, [13, 148, 136]],
      [0.66, [234, 179, 8]],
      [0.85, [234, 88, 12]],
      [1.0, [254, 243, 160]]
    ];
    const t = clamp(norm, 0, 1);
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (t >= t0 && t <= t1) {
        const u = (t - t0) / (t1 - t0);
        return [
          Math.round(lerp(c0[0], c1[0], u)),
          Math.round(lerp(c0[1], c1[1], u)),
          Math.round(lerp(c0[2], c1[2], u))
        ];
      }
    }
    return [254, 243, 160];
  }

  /* ========================================================================
     1. Hero Interactive Visual: Carnot Engine Piston + Molecules + Live P-V
     ======================================================================== */
  class HeroCarnotEngine {
    constructor(canvas, onUpdate) {
      this.canvas = canvas;
      this.onUpdate = onUpdate;
      this.TH = 800; // K
      this.TL = 300; // K
      this.kappa = 1.4;
      this.phase = 0; // 0..4 (4 strokes)
      this.paused = false;
      this.particles = [];
      for (let i = 0; i < 34; i++) {
        this.particles.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9
        });
      }
      this.lastTs = 0;
      this.rafId = 0;
    }

    setTemps(TH, TL) {
      this.TH = Math.max(TL + 60, TH);
      this.TL = TL;
      this.emitMetrics();
    }

    emitMetrics() {
      const eff = 1 - this.TL / this.TH;
      const qh = 100; // kJ normalized input
      const wNet = qh * eff;
      const ql = qh - wNet;
      if (this.onUpdate) {
        this.onUpdate({ TH: this.TH, TL: this.TL, eff, wNet, ql });
      }
    }

    computeCarnotPoints() {
      const k = this.kappa;
      const V1 = 1.0;
      const V2 = 2.0; // Isothermal expansion ratio
      const adRatio = Math.pow(this.TH / this.TL, 1 / (k - 1));
      // Keep visual aspect crisp by gently scaling display exponent if ratio gets huge
      const visRatio = Math.min(adRatio, 4.2);
      const V3 = V2 * visRatio;
      const V4 = V1 * visRatio;
      const R = 1.0;
      const P1 = (R * this.TH) / V1;
      const P2 = (R * this.TH) / V2;
      const P3 = (R * this.TL) / V3;
      const P4 = (R * this.TL) / V4;
      const kEff = Math.log(this.TH / this.TL) / Math.log(visRatio) + 1;
      return { V1, V2, V3, V4, P1, P2, P3, P4, kEff };
    }

    sampleState(phase, c) {
      const seg = Math.floor(phase) % 4;
      const u = phase - Math.floor(phase);
      let V, P, T, strokeName, heatMode;
      if (seg === 0) {
        // 1->2 Isothermal expansion (Hot reservoir)
        V = lerp(c.V1, c.V2, u);
        P = (c.P1 * c.V1) / V;
        T = this.TH;
        strokeName = "1→2 等温膨張（高温吸熱 Q_H）";
        heatMode = "in";
      } else if (seg === 1) {
        // 2->3 Adiabatic expansion
        V = lerp(c.V2, c.V3, u);
        P = c.P2 * Math.pow(c.V2 / V, c.kEff);
        T = this.TH * Math.pow(c.V2 / V, c.kEff - 1);
        strokeName = "2→3 断熱膨張（温度低下）";
        heatMode = "none";
      } else if (seg === 2) {
        // 3->4 Isothermal compression (Cold reservoir)
        V = lerp(c.V3, c.V4, u);
        P = (c.P3 * c.V3) / V;
        T = this.TL;
        strokeName = "3→4 等温圧縮（低温放熱 Q_L）";
        heatMode = "out";
      } else {
        // 4->1 Adiabatic compression
        V = lerp(c.V4, c.V1, u);
        P = c.P4 * Math.pow(c.V4 / V, c.kEff);
        T = this.TL * Math.pow(c.V4 / V, c.kEff - 1);
        strokeName = "4→1 断熱圧縮（温度上昇）";
        heatMode = "none";
      }
      return { V, P, T, seg, u, strokeName, heatMode };
    }

    draw(ts) {
      const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
      this.lastTs = ts;
      if (!this.paused) {
        this.phase = (this.phase + dt * 0.55) % 4;
      }

      const { ctx, w, h } = setupHiDPI(this.canvas, 560, 310);
      const pal = getPalette();
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const c = this.computeCarnotPoints();
      const st = this.sampleState(this.phase, c);

      // Left Panel: Cylinder + Piston + Gas Particles
      const cylX = 28;
      const cylY = 44;
      const cylW = Math.max(120, w * 0.31);
      const cylH = h - 98;
      const volNorm = clamp((st.V - c.V1 * 0.72) / (c.V3 * 1.06 - c.V1 * 0.72), 0.16, 0.92);
      const pistonY = cylY + cylH * (1 - volNorm);
      const gasH = cylY + cylH - pistonY;

      // Temperature color interpolation
      const tNorm = clamp((st.T - 240) / 1000, 0, 1);
      const hotMix = clamp((st.T - this.TL) / Math.max(1, this.TH - this.TL), 0, 1);
      const gasFill =
        hotMix > 0.5
          ? `rgba(200, 67, 29, ${0.14 + hotMix * 0.16})`
          : `rgba(29, 99, 145, ${0.14 + (1 - hotMix) * 0.16})`;

      // Gas cavity
      ctx.fillStyle = gasFill;
      ctx.fillRect(cylX + 4, pistonY, cylW - 8, gasH);

      // Update & draw gas molecules (speed scales with sqrt(T))
      const speedScale = Math.sqrt(st.T / 300) * (this.paused ? 0 : 1);
      const rgb = tempToRGB(0.18 + tNorm * 0.76);
      ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      for (const p of this.particles) {
        p.x += p.vx * dt * speedScale * 0.95;
        p.y += p.vy * dt * speedScale * 0.95;
        if (p.x < 0.04) { p.x = 0.04; p.vx = Math.abs(p.vx); }
        if (p.x > 0.96) { p.x = 0.96; p.vx = -Math.abs(p.vx); }
        if (p.y < 0.06) { p.y = 0.06; p.vy = Math.abs(p.vy); }
        if (p.y > 0.94) { p.y = 0.94; p.vy = -Math.abs(p.vy); }

        const px = cylX + 8 + p.x * (cylW - 16);
        const py = pistonY + 6 + p.y * Math.max(12, gasH - 12);
        ctx.beginPath();
        ctx.arc(px, py, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cylinder walls
      ctx.strokeStyle = pal.metalStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cylX, cylY);
      ctx.lineTo(cylX, cylY + cylH);
      ctx.lineTo(cylX + cylW, cylY + cylH);
      ctx.lineTo(cylX + cylW, cylY);
      ctx.stroke();

      // Piston head & rod
      ctx.fillStyle = pal.metal;
      ctx.strokeStyle = pal.metalStroke;
      ctx.lineWidth = 1.6;
      ctx.fillRect(cylX + 3, pistonY - 12, cylW - 6, 12);
      ctx.strokeRect(cylX + 3, pistonY - 12, cylW - 6, 12);
      ctx.fillRect(cylX + cylW / 2 - 4, cylY - 16, 8, Math.max(6, pistonY - cylY + 4));

      // Heat reservoir bar at cylinder bottom
      const baseY = cylY + cylH + 8;
      if (st.heatMode === "in") {
        ctx.fillStyle = pal.hot;
        ctx.fillRect(cylX, baseY, cylW, 12);
        ctx.fillStyle = "#ffffff";
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(`高温熱源 T_H = ${Math.round(this.TH)} K ▲ Q_H`, cylX + cylW / 2, baseY + 9.5);
      } else if (st.heatMode === "out") {
        ctx.fillStyle = pal.cold;
        ctx.fillRect(cylX, baseY, cylW, 12);
        ctx.fillStyle = "#ffffff";
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(`低温熱源 T_L = ${Math.round(this.TL)} K ▼ Q_L`, cylX + cylW / 2, baseY + 9.5);
      } else {
        ctx.fillStyle = pal.grid;
        ctx.strokeStyle = pal.axis;
        ctx.lineWidth = 1;
        ctx.fillRect(cylX, baseY, cylW, 12);
        ctx.strokeRect(cylX, baseY, cylW, 12);
        ctx.fillStyle = pal.muted;
        ctx.font = '600 9.5px "Noto Sans JP", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("断熱カバー（Q = 0）", cylX + cylW / 2, baseY + 9.5);
      }

      // Live T label inside top-left
      ctx.textAlign = "left";
      ctx.fillStyle = pal.text;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(`T = ${Math.round(st.T)} K`, cylX, 24);

      // Right Panel: Synchronized P-V Diagram
      const pvLeft = cylX + cylW + 46;
      const pvPad = { l: pvLeft, r: 22, t: 36, b: 48 };
      const ax = drawAxes(ctx, pvPad, w, h, "体積 V", "圧力 P", pal);

      const vMin = 0.65;
      const vMax = c.V3 * 1.12;
      const pMax = c.P1 * 1.14;
      const mapX = (v) => ax.x0 + ((v - vMin) / (vMax - vMin)) * ax.pw;
      const mapY = (p) => ax.y0 - (p / pMax) * ax.ph;

      // Sample complete Carnot loop polygon
      const pts = [];
      const steps = 28;
      for (let s = 0; s < 4; s++) {
        for (let i = 0; i < steps; i++) {
          const stP = this.sampleState(s + i / steps, c);
          pts.push({ x: mapX(stP.V), y: mapY(stP.P), seg: s });
        }
      }

      // Shaded net work area W_net
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.closePath();
      ctx.fillStyle = pal.workSoft;
      ctx.fill();

      // Stroke each of the 4 curves in semantic color
      const segColors = [pal.hot, pal.muted, pal.cold, pal.muted];
      for (let s = 0; s < 4; s++) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const stP = this.sampleState(s + (i / steps) * 0.9999, c);
          const x = mapX(stP.V);
          const y = mapY(stP.P);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = segColors[s];
        ctx.lineWidth = s === st.seg ? 3.2 : 2;
        ctx.stroke();
      }

      // State labels 1..4
      const corners = [
        { v: c.V1, p: c.P1, lbl: "1", dx: -12, dy: -6 },
        { v: c.V2, p: c.P2, lbl: "2", dx: 8, dy: -6 },
        { v: c.V3, p: c.P3, lbl: "3", dx: 8, dy: 4 },
        { v: c.V4, p: c.P4, lbl: "4", dx: -14, dy: 12 }
      ];
      ctx.font = '700 11px "Space Grotesk", sans-serif';
      ctx.fillStyle = pal.text;
      ctx.textAlign = "left";
      for (const cn of corners) {
        const cx = mapX(cn.v);
        const cy = mapY(cn.p);
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillText(cn.lbl, cx + cn.dx, cy + cn.dy);
      }

      // Center W_net label inside loop
      const cxMid = mapX((c.V1 + c.V2 + c.V3 + c.V4) / 4);
      const cyMid = mapY((c.P1 + c.P2 + c.P3 + c.P4) / 4.2);
      ctx.fillStyle = pal.work;
      ctx.font = '700 11px "Space Grotesk", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("W_net", cxMid, cyMid);

      // Moving state dot
      const dotX = mapX(st.V);
      const dotY = mapY(st.P);
      ctx.beginPath();
      ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
      ctx.fillStyle = st.seg === 0 ? pal.hot : st.seg === 2 ? pal.cold : pal.work;
      ctx.fill();
      ctx.strokeStyle = pal.cardBg;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Current stroke caption at bottom
      ctx.textAlign = "left";
      ctx.fillStyle = pal.text;
      ctx.font = '600 11px "Noto Sans JP", sans-serif';
      ctx.fillText(st.strokeName, cylX, h - 10);

      this.rafId = requestAnimationFrame((t) => this.draw(t));
    }

    start() {
      this.emitMetrics();
      if (!this.rafId) {
        this.rafId = requestAnimationFrame((t) => this.draw(t));
      }
    }

    togglePause() {
      this.paused = !this.paused;
      return this.paused;
    }
  }

  /* ========================================================================
     2. Polytropic Process Dual P-V & T-S Synchronized Simulator
     ======================================================================== */
  function drawPolytropicDiagrams(pvCanvas, tsCanvas, params) {
    const pal = getPalette();
    const { mode, nVal, vRatio, kappa } = params;
    // Reference: 1 kg ideal gas (air-like R = 0.287 kJ/(kg·K))
    const R = 0.287;
    const cv = R / (kappa - 1);
    const cp = cv + R;
    const T1 = 300; // K
    const P1 = 100; // kPa
    const V1 = (R * T1) / P1; // m³/kg ≈ 0.861

    const pts = [];
    const N = 64;
    let P2, V2, T2, W, Q, dU, dS;

    if (mode === "isochoric") {
      // Vary P2/P1 using vRatio slider as pressure ratio
      const pRatio = vRatio;
      V2 = V1;
      P2 = P1 * pRatio;
      T2 = T1 * pRatio;
      W = 0;
      dU = cv * (T2 - T1);
      Q = dU;
      dS = cv * Math.log(T2 / T1);
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const P = lerp(P1, P2, u);
        const T = lerp(T1, T2, u);
        const S = cv * Math.log(T / T1);
        pts.push({ V: V1, P, T, S });
      }
    } else {
      const n =
        mode === "isobaric" ? 0 :
        mode === "isothermal" ? 1 :
        mode === "adiabatic" ? kappa :
        nVal;
      V2 = V1 * vRatio;
      P2 = P1 * Math.pow(V1 / V2, n);
      T2 = T1 * Math.pow(V1 / V2, n - 1);
      dU = cv * (T2 - T1);
      if (Math.abs(n - 1) < 0.005) {
        W = R * T1 * Math.log(V2 / V1);
      } else {
        W = (P1 * V1 - P2 * V2) / (n - 1);
      }
      Q = dU + W;
      dS = cv * Math.log(T2 / T1) + R * Math.log(V2 / V1);

      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const V = lerp(V1, V2, u);
        const P = P1 * Math.pow(V1 / V, n);
        const T = T1 * Math.pow(V1 / V, n - 1);
        const S = cv * Math.log(T / T1) + R * Math.log(V / V1);
        pts.push({ V, P, T, S });
      }
    }

    // --- Draw P-V Canvas ---
    {
      const { ctx, w, h } = setupHiDPI(pvCanvas, 420, 290);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      const pad = { l: 48, r: 20, t: 34, b: 36 };
      const ax = drawAxes(ctx, pad, w, h, "比体積 v [m³/kg]", "圧力 P [kPa]", pal);

      const vMin = 0.25;
      const vMax = Math.max(2.9, V2 * 1.18, V1 * 1.35);
      const pMax = Math.max(360, P1 * 1.3, P2 * 1.18);

      const mx = (v) => ax.x0 + ((v - vMin) / (vMax - vMin)) * ax.pw;
      const my = (p) => ax.y0 - clamp(p / pMax, 0, 1.02) * ax.ph;

      // Reference isotherm (T1) & adiabat (κ) dashed guide curves
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.1;

      // Isotherm guide
      ctx.strokeStyle = pal.cold;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const v = lerp(vMin + 0.05, vMax, i / 50);
        const p = (P1 * V1) / v;
        const x = mx(v), y = my(p);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Adiabat guide
      ctx.strokeStyle = pal.hot;
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const v = lerp(vMin + 0.05, vMax, i / 50);
        const p = P1 * Math.pow(V1 / v, kappa);
        const x = mx(v), y = my(p);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Shade Work W under curve
      if (mode !== "isochoric") {
        ctx.beginPath();
        ctx.moveTo(mx(pts[0].V), ax.y0);
        pts.forEach((pt) => ctx.lineTo(mx(pt.V), my(pt.P)));
        ctx.lineTo(mx(pts[pts.length - 1].V), ax.y0);
        ctx.closePath();
        ctx.fillStyle = W >= 0 ? pal.workSoft : pal.coldSoft;
        ctx.fill();
      }

      // Main process curve
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(mx(pt.V), my(pt.P)) : ctx.lineTo(mx(pt.V), my(pt.P))));
      ctx.strokeStyle = pal.hot;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Start (1) & End (2) points
      const pStart = pts[0];
      const pEnd = pts[pts.length - 1];
      drawPoint(ctx, mx(pStart.V), my(pStart.P), "1", pal.cold, pal);
      drawPoint(ctx, mx(pEnd.V), my(pEnd.P), "2", pal.hot, pal);

      // Legend
      ctx.font = '600 10px "Noto Sans JP", sans-serif';
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "right";
      ctx.fillText("青破線: 等温 / 赤破線: 断熱", w - 14, 15);
    }

    // --- Draw T-S Canvas ---
    {
      const { ctx, w, h } = setupHiDPI(tsCanvas, 420, 290);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      const pad = { l: 48, r: 20, t: 34, b: 36 };
      const ax = drawAxes(ctx, pad, w, h, "比エントロピー変化 Δs [kJ/(kg·K)]", "絶対温度 T [K]", pal);

      const sVals = pts.map((p) => p.S);
      const sSpan = Math.max(0.55, Math.max(...sVals.map(Math.abs)) * 1.35);
      const sMin = -sSpan;
      const sMax = sSpan;
      const tMax = Math.max(760, T2 * 1.22, T1 * 1.45);

      const mx = (s) => ax.x0 + ((s - sMin) / (sMax - sMin)) * ax.pw;
      const my = (t) => ax.y0 - clamp(t / tMax, 0, 1.02) * ax.ph;

      // Zero Δs vertical reference line (Isentropic)
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx(0), ax.y1);
      ctx.lineTo(mx(0), ax.y0);
      ctx.stroke();
      ctx.restore();

      // Shade Heat Q under T-S curve
      if (Math.abs(dS) > 0.005) {
        ctx.beginPath();
        ctx.moveTo(mx(pts[0].S), ax.y0);
        pts.forEach((pt) => ctx.lineTo(mx(pt.S), my(pt.T)));
        ctx.lineTo(mx(pts[pts.length - 1].S), ax.y0);
        ctx.closePath();
        ctx.fillStyle = Q >= 0 ? pal.hotSoft : pal.coldSoft;
        ctx.fill();
      }

      // Main T-S curve
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(mx(pt.S), my(pt.T)) : ctx.lineTo(mx(pt.S), my(pt.T))));
      ctx.strokeStyle = pal.eq;
      ctx.lineWidth = 3;
      ctx.stroke();

      drawPoint(ctx, mx(pts[0].S), my(pts[0].T), "1", pal.cold, pal);
      drawPoint(ctx, mx(pts[pts.length - 1].S), my(pts[pts.length - 1].T), "2", pal.hot, pal);

      ctx.font = '600 10px "Noto Sans JP", sans-serif';
      ctx.fillStyle = pal.muted;
      ctx.textAlign = "right";
      ctx.fillText("面積 ∫Tds = 授受熱量 q", w - 14, 15);
    }

    return { P2, T2, V2, W, Q, dU, dS, cv, cp };
  }

  function drawPoint(ctx, x, y, label, color, pal) {
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = pal.cardBg;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = pal.text;
    ctx.font = '700 11px "Space Grotesk", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(label, x + 8, y - 5);
  }

  /* ========================================================================
     3. Thermodynamic Cycles Comparator (Carnot / Otto / Diesel / Brayton / HP)
     ======================================================================== */
  function computeCycleData(cycleId, opts) {
    const k = 1.4;
    const R = 0.287;
    const cv = R / (k - 1);
    const cp = cv + R;
    const T1 = 300;
    const P1 = 100; // kPa
    const V1 = (R * T1) / P1; // 0.861 m³/kg

    let segments = []; // array of 4 arrays of {V,P,T,S}
    let eff = 0, copH = 0, copC = 0, qIn = 0, qOut = 0, wNet = 0, tMax = 0;
    const steps = 28;

    if (cycleId === "carnot" || cycleId === "heatpump") {
      const TH = opts.TH || 900;
      const TL = opts.TL || 300;
      const isHP = cycleId === "heatpump";
      // Normalized Carnot states
      const vA = 1.0;
      const vB = 2.0;
      const adR = Math.pow(TH / TL, 1 / (k - 1));
      const visAd = Math.min(adR, 4.0);
      const vC = vB * visAd;
      const vD = vA * visAd;
      const kVis = Math.log(TH / TL) / Math.log(visAd) + 1;
      const sSpan = R * Math.log(vB / vA);

      const seg1 = [], seg2 = [], seg3 = [], seg4 = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        // 1->2 Isothermal at TH
        const v1 = lerp(vA, vB, u);
        seg1.push({ V: v1, P: (R * TH) / v1, T: TH, S: u * sSpan });
        // 2->3 Adiabatic expansion
        const v2 = lerp(vB, vC, u);
        const p2 = ((R * TH) / vB) * Math.pow(vB / v2, kVis);
        const t2 = TH * Math.pow(vB / v2, kVis - 1);
        seg2.push({ V: v2, P: p2, T: t2, S: sSpan });
        // 3->4 Isothermal at TL
        const v3 = lerp(vC, vD, u);
        seg3.push({ V: v3, P: (R * TL) / v3, T: TL, S: (1 - u) * sSpan });
        // 4->1 Adiabatic compression
        const v4 = lerp(vD, vA, u);
        const p4 = ((R * TL) / vD) * Math.pow(vD / v4, kVis);
        const t4 = TL * Math.pow(vD / v4, kVis - 1);
        seg4.push({ V: v4, P: p4, T: t4, S: 0 });
      }
      if (isHP) {
        // Reverse cycle (counter-clockwise on P-V & T-S)
        segments = [seg4.slice().reverse(), seg3.slice().reverse(), seg2.slice().reverse(), seg1.slice().reverse()];
        copH = TH / (TH - TL);
        copC = TL / (TH - TL);
        wNet = 100; // kJ work input
        qIn = wNet * copC; // QL absorbed from cold
        qOut = wNet * copH; // QH delivered to hot
        eff = copH;
      } else {
        segments = [seg1, seg2, seg3, seg4];
        eff = 1 - TL / TH;
        qIn = TH * sSpan;
        qOut = TL * sSpan;
        wNet = qIn - qOut;
      }
      tMax = TH;
    } else if (cycleId === "otto") {
      const r = opts.r || 9;
      const V2 = V1 / r;
      const T2 = T1 * Math.pow(r, k - 1);
      const P2 = P1 * Math.pow(r, k);
      const T3 = Math.max(T2 + 400, 2100);
      const P3 = P2 * (T3 / T2);
      const T4 = T3 / Math.pow(r, k - 1);
      const P4 = P3 / Math.pow(r, k);
      const S1 = 0;
      const S3 = cv * Math.log(T3 / T2);

      const seg1 = [], seg2 = [], seg3 = [], seg4 = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        // 1->2 Adiabatic compression
        const va = lerp(V1, V2, u);
        seg1.push({ V: va, P: P1 * Math.pow(V1 / va, k), T: T1 * Math.pow(V1 / va, k - 1), S: S1 });
        // 2->3 Isochoric heat addition
        const tb = lerp(T2, T3, u);
        seg2.push({ V: V2, P: P2 * (tb / T2), T: tb, S: cv * Math.log(tb / T2) });
        // 3->4 Adiabatic expansion
        const vc = lerp(V2, V1, u);
        seg3.push({ V: vc, P: P3 * Math.pow(V2 / vc, k), T: T3 * Math.pow(V2 / vc, k - 1), S: S3 });
        // 4->1 Isochoric heat rejection
        const td = lerp(T4, T1, u);
        seg4.push({ V: V1, P: P4 * (td / T4), T: td, S: cv * Math.log(td / T1) });
      }
      segments = [seg1, seg2, seg3, seg4];
      qIn = cv * (T3 - T2);
      qOut = cv * (T4 - T1);
      wNet = qIn - qOut;
      eff = 1 - 1 / Math.pow(r, k - 1);
      tMax = T3;
    } else if (cycleId === "diesel") {
      const r = opts.r || 18;
      const sigma = opts.sigma || 2.0; // cutoff ratio V3/V2
      const V2 = V1 / r;
      const V3 = Math.min(V1 * 0.92, V2 * sigma);
      const sActual = V3 / V2;
      const T2 = T1 * Math.pow(r, k - 1);
      const P2 = P1 * Math.pow(r, k);
      const T3 = T2 * sActual;
      const P3 = P2;
      const T4 = T3 * Math.pow(V3 / V1, k - 1);
      const P4 = P3 * Math.pow(V3 / V1, k);
      const S3 = cp * Math.log(T3 / T2);

      const seg1 = [], seg2 = [], seg3 = [], seg4 = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const va = lerp(V1, V2, u);
        seg1.push({ V: va, P: P1 * Math.pow(V1 / va, k), T: T1 * Math.pow(V1 / va, k - 1), S: 0 });
        const vb = lerp(V2, V3, u);
        const tb = T2 * (vb / V2);
        seg2.push({ V: vb, P: P2, T: tb, S: cp * Math.log(tb / T2) });
        const vc = lerp(V3, V1, u);
        seg3.push({ V: vc, P: P3 * Math.pow(V3 / vc, k), T: T3 * Math.pow(V3 / vc, k - 1), S: S3 });
        const td = lerp(T4, T1, u);
        seg4.push({ V: V1, P: P4 * (td / T4), T: td, S: cv * Math.log(td / T1) });
      }
      segments = [seg1, seg2, seg3, seg4];
      qIn = cp * (T3 - T2);
      qOut = cv * (T4 - T1);
      wNet = qIn - qOut;
      eff = 1 - (1 / Math.pow(r, k - 1)) * ((Math.pow(sActual, k) - 1) / (k * (sActual - 1)));
      tMax = T3;
    } else if (cycleId === "brayton") {
      const rp = opts.rp || 12;
      const P2 = P1 * rp;
      const T2 = T1 * Math.pow(rp, (k - 1) / k);
      const V2 = (R * T2) / P2;
      const T3 = Math.max(T2 + 450, 1550);
      const P3 = P2;
      const V3 = (R * T3) / P3;
      const P4 = P1;
      const T4 = T3 / Math.pow(rp, (k - 1) / k);
      const V4 = (R * T4) / P4;
      const S3 = cp * Math.log(T3 / T2);

      const seg1 = [], seg2 = [], seg3 = [], seg4 = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const pa = lerp(P1, P2, u);
        const ta = T1 * Math.pow(pa / P1, (k - 1) / k);
        seg1.push({ V: (R * ta) / pa, P: pa, T: ta, S: 0 });
        const tb = lerp(T2, T3, u);
        seg2.push({ V: (R * tb) / P2, P: P2, T: tb, S: cp * Math.log(tb / T2) });
        const pc = lerp(P3, P4, u);
        const tc = T3 * Math.pow(pc / P3, (k - 1) / k);
        seg3.push({ V: (R * tc) / pc, P: pc, T: tc, S: S3 });
        const td = lerp(T4, T1, u);
        seg4.push({ V: (R * td) / P1, P: P1, T: td, S: cp * Math.log(td / T1) });
      }
      segments = [seg1, seg2, seg3, seg4];
      qIn = cp * (T3 - T2);
      qOut = cp * (T4 - T1);
      wNet = qIn - qOut;
      eff = 1 - 1 / Math.pow(rp, (k - 1) / k);
      tMax = T3;
    }

    return { segments, eff, copH, copC, qIn, qOut, wNet, tMax, isHP: cycleId === "heatpump" };
  }

  function drawCycleDiagrams(pvCanvas, tsCanvas, cycleId, opts, animPhase) {
    const pal = getPalette();
    const data = computeCycleData(cycleId, opts);
    const allPts = data.segments.flat();

    const segColors = data.isHP
      ? [pal.muted, pal.cold, pal.muted, pal.hot]
      : cycleId === "carnot"
      ? [pal.hot, pal.muted, pal.cold, pal.muted]
      : [pal.muted, pal.hot, pal.work, pal.cold];

    const segIdx = Math.floor(animPhase) % 4;
    const uIdx = Math.min(data.segments[segIdx].length - 1, Math.floor((animPhase - Math.floor(animPhase)) * data.segments[segIdx].length));
    const markerPt = data.segments[segIdx][uIdx];

    function renderDiagram(canvas, getX, getY, xLbl, yLbl) {
      const { ctx, w, h } = setupHiDPI(canvas, 420, 280);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);
      const pad = { l: 48, r: 22, t: 32, b: 36 };
      const ax = drawAxes(ctx, pad, w, h, xLbl, yLbl, pal);

      const xs = allPts.map(getX);
      const ys = allPts.map(getY);
      const xMin = Math.min(...xs);
      const xMax = Math.max(...xs);
      const yMin = Math.min(...ys);
      const yMax = Math.max(...ys);
      const xPad = (xMax - xMin) * 0.14 || 0.2;
      const yPad = (yMax - yMin) * 0.15 || 50;

      const mx = (v) => ax.x0 + ((v - (xMin - xPad * 0.4)) / (xMax + xPad - (xMin - xPad * 0.4))) * ax.pw;
      const my = (v) => ax.y0 - ((v - Math.max(0, yMin - yPad * 0.5)) / (yMax + yPad - Math.max(0, yMin - yPad * 0.5))) * ax.ph;

      // Fill cycle interior
      ctx.beginPath();
      allPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(mx(getX(pt)), my(getY(pt))) : ctx.lineTo(mx(getX(pt)), my(getY(pt)))));
      ctx.closePath();
      ctx.fillStyle = data.isHP ? pal.coldSoft : pal.workSoft;
      ctx.fill();

      // Draw each of the 4 strokes
      data.segments.forEach((seg, s) => {
        ctx.beginPath();
        seg.forEach((pt, i) => {
          const x = mx(getX(pt));
          const y = my(getY(pt));
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = segColors[s];
        ctx.lineWidth = s === segIdx ? 3.2 : 2.1;
        ctx.stroke();

        // Corner node
        const p0 = seg[0];
        ctx.beginPath();
        ctx.arc(mx(getX(p0)), my(getY(p0)), 3.2, 0, Math.PI * 2);
        ctx.fillStyle = pal.text;
        ctx.fill();
        ctx.font = '700 11px "Space Grotesk", sans-serif';
        ctx.textAlign = "left";
        ctx.fillText(String(s + 1), mx(getX(p0)) + 6, my(getY(p0)) - 5);
      });

      // Animated marker
      const dx = mx(getX(markerPt));
      const dy = my(getY(markerPt));
      ctx.beginPath();
      ctx.arc(dx, dy, 6, 0, Math.PI * 2);
      ctx.fillStyle = pal.hot;
      ctx.fill();
      ctx.strokeStyle = pal.cardBg;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Rotation direction caption
      ctx.fillStyle = pal.muted;
      ctx.font = '600 10px "Noto Sans JP", sans-serif';
      ctx.textAlign = "right";
      ctx.fillText(data.isHP ? "反時計回り（仕事入力・熱移動）" : "時計回り（正味仕事 W_net 出力）", w - 14, 15);
    }

    renderDiagram(pvCanvas, (p) => p.V, (p) => p.P, "比体積 v", "圧力 P");
    renderDiagram(tsCanvas, (p) => p.S, (p) => p.T, "比エントロピー s", "絶対温度 T");

    return data;
  }

  /* ========================================================================
     4A. Composite Wall 1D Steady-State Heat Conduction Simulator
     ======================================================================== */
  const SHORT_MAT_NAMES = {
    copper: "純銅",
    aluminum: "アルミ",
    steel: "炭素鋼",
    concrete: "コンクリート",
    glass: "ガラス",
    wood: "木材",
    glasswool: "グラスウール",
    eps: "発泡EPS",
    air: "空気層"
  };

  function drawCompositeWall(canvas, state) {
    const pal = getPalette();
    const { ctx, w, h } = setupHiDPI(canvas, 600, 340);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const { tIn, tOut, hIn, hOut, layers } = state;
    // Thermal resistances [m²·K/W]
    const rConvIn = 1 / Math.max(1, hIn);
    const rConvOut = 1 / Math.max(1, hOut);
    const rLayers = layers.map((ly) => (ly.thicknessMm / 1000) / Math.max(0.001, ly.mat.lambda));
    const rTotal = rConvIn + rLayers.reduce((a, b) => a + b, 0) + rConvOut;
    const U = 1 / rTotal; // Overall heat transfer coefficient W/(m²·K)
    const q = (tIn - tOut) / rTotal; // Heat flux W/m²

    // Interface temperatures
    const temps = [tIn];
    temps.push(tIn - q * rConvIn); // Wall inner surface
    let curT = temps[1];
    for (let i = 0; i < rLayers.length; i++) {
      curT -= q * rLayers[i];
      temps.push(curT);
    }
    temps.push(tOut);

    const pad = { l: 54, r: 44, t: 40, b: 64 };
    const x0 = pad.l;
    const x1 = w - pad.r;
    const y0 = h - pad.b;
    const y1 = pad.t;
    const pw = x1 - x0;
    const ph = y0 - y1;

    // Allocate horizontal bands: 16% left fluid, 68% solid layers, 16% right fluid
    const fluidW = pw * 0.16;
    const solidW = pw - fluidW * 2;
    const totalMm = layers.reduce((a, b) => a + b.thicknessMm, 0) || 1;

    // Background fluid zones
    ctx.fillStyle = tIn >= tOut ? pal.hotSoft : pal.coldSoft;
    ctx.fillRect(x0, y1, fluidW, ph);
    ctx.fillStyle = tIn >= tOut ? pal.coldSoft : pal.hotSoft;
    ctx.fillRect(x1 - fluidW, y1, fluidW, ph);

    // Draw each material layer proportionally (minimum 22% share guarantees crisp, non-overlapping labels)
    const minShare = 0.22;
    const rawShares = layers.map((ly) => ly.thicknessMm / totalMm);
    const adjShares = rawShares.map((s) => Math.max(minShare, s));
    const shareSum = adjShares.reduce((a, b) => a + b, 0);
    const normShares = adjShares.map((s) => s / shareSum);

    const xs = [x0, x0 + fluidW];
    let cx = x0 + fluidW;
    layers.forEach((ly, idx) => {
      const lw = solidW * normShares[idx];
      ctx.fillStyle = ly.mat.color;
      ctx.globalAlpha = pal.dark ? 0.34 : 0.28;
      ctx.fillRect(cx, y1, lw, ph);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx, y1, lw, ph);

      // Layer title at bottom (short name guaranteed not to overlap adjacent layer)
      const shortLbl = SHORT_MAT_NAMES[ly.mat.id] || ly.mat.name.split(" ")[0];
      ctx.fillStyle = pal.text;
      ctx.font = '600 10.5px "Noto Sans JP", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(shortLbl, cx + lw / 2, y0 + 18, lw - 6);
      ctx.fillStyle = pal.muted;
      ctx.font = '500 9.5px "JetBrains Mono", monospace';
      ctx.fillText(`${ly.thicknessMm}mm`, cx + lw / 2, y0 + 32, lw - 4);
      const rPct = Math.round((rLayers[idx] / rTotal) * 100);
      ctx.fillText(`R ${rPct}%`, cx + lw / 2, y0 + 45, lw - 4);

      cx += lw;
      xs.push(cx);
    });
    xs.push(x1);

    // Fluid labels
    ctx.fillStyle = pal.muted;
    ctx.font = '600 10px "Noto Sans JP", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("室内対流", x0 + fluidW / 2, y0 + 18);
    ctx.fillText(`h₁=${hIn}`, x0 + fluidW / 2, y0 + 32);
    ctx.fillText("室外対流", x1 - fluidW / 2, y0 + 18);
    ctx.fillText(`h₂=${hOut}`, x1 - fluidW / 2, y0 + 32);

    // Temperature Y scale
    const tMinScale = Math.min(tIn, tOut) - 6;
    const tMaxScale = Math.max(tIn, tOut) + 6;
    const my = (t) => y0 - ((t - tMinScale) / Math.max(1, tMaxScale - tMinScale)) * ph;

    // Horizontal temperature reference ticks
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.fillStyle = pal.muted;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const tv = lerp(tMinScale, tMaxScale, i / 4);
      const py = my(tv);
      ctx.beginPath();
      ctx.moveTo(x0, py);
      ctx.lineTo(x1, py);
      ctx.stroke();
      ctx.fillText(`${Math.round(tv)}°C`, x0 - 6, py + 3);
    }

    // Draw temperature profile curve (curved in convective boundary layers, straight in solid layers)
    ctx.beginPath();
    ctx.moveTo(xs[0], my(temps[0]));
    ctx.quadraticCurveTo(xs[1] - fluidW * 0.25, my(temps[0]), xs[1], my(temps[1]));
    for (let i = 1; i <= layers.length; i++) {
      ctx.lineTo(xs[i + 1], my(temps[i + 1]));
    }
    ctx.quadraticCurveTo(xs[layers.length + 1] + fluidW * 0.25, my(temps[temps.length - 1]), xs[xs.length - 1], my(temps[temps.length - 1]));

    ctx.strokeStyle = pal.hot;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Plot interface temperature nodes
    for (let i = 0; i < temps.length; i++) {
      const px = xs[i];
      const py = my(temps[i]);
      ctx.beginPath();
      ctx.arc(px, py, 4.3, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? pal.hot : i === temps.length - 1 ? pal.cold : pal.work;
      ctx.fill();
      ctx.strokeStyle = pal.cardBg;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = pal.text;
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = i === 0 ? "left" : i === temps.length - 1 ? "right" : "center";
      const yOff = py < y1 + 22 ? 16 : -10;
      ctx.fillText(`${temps[i].toFixed(1)}°C`, px, py + yOff);
    }

    // Header summary
    ctx.textAlign = "left";
    ctx.fillStyle = pal.text;
    ctx.font = '700 11.5px "Noto Sans JP", sans-serif';
    ctx.fillText("壁断面温度分布 T(x) と直列熱抵抗", x0, 22);
    ctx.textAlign = "right";
    ctx.fillStyle = pal.hot;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`熱流束 q = ${q.toFixed(1)} W/m² ${q >= 0 ? "→" : "←"}`, x1, 22);

    return { q, U, rTotal, rConvIn, rConvOut, rLayers, temps };
  }

  /* ========================================================================
     4B. Planck Blackbody Radiation Spectrum & Stefan-Boltzmann Simulator
     ======================================================================== */
  function drawPlanckSpectrum(canvas, T, emissivity) {
    const pal = getPalette();
    const { ctx, w, h } = setupHiDPI(canvas, 600, 310);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const pad = { l: 54, r: 24, t: 36, b: 44 };
    const ax = drawAxes(ctx, pad, w, h, "波長 λ [μm]（対数スケール）", "分光放射強度（正規化）", pal);

    // Log wavelength range: 0.1 μm to 40 μm
    const logMin = Math.log10(0.1);
    const logMax = Math.log10(40);
    const mx = (um) => ax.x0 + ((Math.log10(um) - logMin) / (logMax - logMin)) * ax.pw;

    // Visible light rainbow band (0.38 - 0.78 μm)
    const visX0 = mx(0.38);
    const visX1 = mx(0.78);
    const rainbow = ctx.createLinearGradient(visX0, 0, visX1, 0);
    rainbow.addColorStop(0.0, "rgba(110, 60, 220, 0.32)");
    rainbow.addColorStop(0.25, "rgba(37, 99, 235, 0.34)");
    rainbow.addColorStop(0.5, "rgba(22, 163, 74, 0.34)");
    rainbow.addColorStop(0.75, "rgba(234, 179, 8, 0.36)");
    rainbow.addColorStop(1.0, "rgba(220, 38, 38, 0.34)");
    ctx.fillStyle = rainbow;
    ctx.fillRect(visX0, ax.y1, visX1 - visX0, ax.ph);

    ctx.fillStyle = pal.muted;
    ctx.font = '600 9.5px "Noto Sans JP", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("可視光", (visX0 + visX1) / 2, ax.y1 + 13);
    ctx.fillText("UV", (ax.x0 + visX0) / 2, ax.y1 + 13);
    ctx.fillText("赤外線 (IR) 領域", (visX1 + ax.x1) / 2, ax.y1 + 13);

    // X-axis log ticks
    const ticks = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 40];
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = pal.muted;
    ctx.textAlign = "center";
    for (const tk of ticks) {
      const tx = mx(tk);
      ctx.strokeStyle = pal.grid;
      ctx.beginPath();
      ctx.moveTo(tx, ax.y1);
      ctx.lineTo(tx, ax.y0);
      ctx.stroke();
      ctx.fillText(String(tk), tx, ax.y0 + 15);
    }

    // Planck formula: B_λ(λ, T) ∝ 1 / (λ^5 * (exp(c2 / (λ T)) - 1)), c2 = 14387.77 μm·K
    const c2 = 14387.77;
    function planckRel(um, temp) {
      const expo = c2 / (um * temp);
      if (expo > 500) return 0;
      return 1 / (Math.pow(um, 5) * (Math.exp(expo) - 1));
    }

    const lamPeak = 2897.77 / T; // μm (Wien's displacement law)
    const peakVal = planckRel(lamPeak, T) || 1;

    const pts = [];
    const samples = 180;
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const um = Math.pow(10, lerp(logMin, logMax, u));
      const rel = (planckRel(um, T) / peakVal) * emissivity;
      pts.push({ um, x: mx(um), y: ax.y0 - clamp(rel, 0, 1) * (ax.ph * 0.88) });
    }

    // Fill area under curve
    ctx.beginPath();
    ctx.moveTo(pts[0].x, ax.y0);
    pts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, ax.y0);
    ctx.closePath();
    ctx.fillStyle = pal.hotSoft;
    ctx.fill();

    // Stroke curve
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = pal.hot;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Wien peak vertical guide
    if (lamPeak >= 0.1 && lamPeak <= 40) {
      const px = mx(lamPeak);
      const py = ax.y0 - emissivity * (ax.ph * 0.88);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal.work;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, ax.y0);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = pal.work;
      ctx.fill();

      ctx.fillStyle = pal.text;
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = px > w * 0.7 ? "right" : "left";
      ctx.fillText(`λ_max = ${lamPeak.toFixed(2)} μm`, px + (px > w * 0.7 ? -8 : 8), py + 4);
    }

    const sigma = 5.670374e-8;
    const E = emissivity * sigma * Math.pow(T, 4); // W/m²
    return { lamPeak, E };
  }

  /* ========================================================================
     5. Heat Exchanger (Counter-flow vs Parallel-flow) Spatial Profile & LMTD
     ======================================================================== */
  function drawHeatExchanger(canvas, cfg) {
    const pal = getPalette();
    const { ctx, w, h } = setupHiDPI(canvas, 620, 340);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const { flow, ThIn, TcIn, Ch, Cc, UA } = cfg;
    const Cmin = Math.min(Ch, Cc);
    const Cmax = Math.max(Ch, Cc);
    const Cr = Cmin / Cmax;
    const ntu = UA / Cmin;

    let eff = 0;
    if (flow === "parallel") {
      eff = (1 - Math.exp(-ntu * (1 + Cr))) / (1 + Cr);
    } else {
      if (Math.abs(1 - Cr) < 1e-4) {
        eff = ntu / (1 + ntu);
      } else {
        const expTerm = Math.exp(-ntu * (1 - Cr));
        eff = (1 - expTerm) / (1 - Cr * expTerm);
      }
    }

    const Qmax = Cmin * (ThIn - TcIn);
    const Qdot = eff * Qmax;
    const ThOut = ThIn - Qdot / Ch;
    const TcOut = TcIn + Qdot / Cc;

    // LMTD calculation
    let dT1, dT2;
    if (flow === "parallel") {
      dT1 = ThIn - TcIn;
      dT2 = ThOut - TcOut;
    } else {
      dT1 = ThIn - TcOut;
      dT2 = ThOut - TcIn;
    }
    let lmtd;
    if (Math.abs(dT1 - dT2) < 1e-3) {
      lmtd = (dT1 + dT2) / 2;
    } else {
      lmtd = (dT1 - dT2) / Math.log(Math.max(1e-6, dT1) / Math.max(1e-6, dT2));
    }

    // Analytical spatial temperature profiles along xi in [0, 1]
    const N = 64;
    const hotPts = [];
    const coldPts = [];
    const betaP = UA * (1 / Ch + 1 / Cc);
    const betaC = UA * (1 / Ch - 1 / Cc);

    for (let i = 0; i <= N; i++) {
      const xi = i / N;
      let Th, Tc;
      if (flow === "parallel") {
        const expX = Math.exp(-betaP * xi);
        const qSoFar = ((ThIn - TcIn) * (1 - expX)) / (1 / Ch + 1 / Cc);
        Th = ThIn - qSoFar / Ch;
        Tc = TcIn + qSoFar / Cc;
      } else {
        if (Math.abs(betaC) < 1e-4) {
          Th = lerp(ThIn, ThOut, xi);
          Tc = lerp(TcOut, TcIn, xi);
        } else {
          const dT0 = ThIn - TcOut;
          const dTx = dT0 * Math.exp(-betaC * xi);
          const rhs = Ch * ThIn - Cc * TcOut;
          Tc = (rhs - Ch * dTx) / (Ch - Cc);
          Th = Tc + dTx;
        }
      }
      hotPts.push({ xi, T: Th });
      coldPts.push({ xi, T: Tc });
    }

    const pad = { l: 54, r: 30, t: 58, b: 42 };
    const ax = drawAxes(ctx, pad, w, h, "熱交換器内の位置 x / L", "流体温度 T [°C]", pal);

    // Schematic direction header above graph
    ctx.font = '600 10.5px "Noto Sans JP", sans-serif';
    ctx.textAlign = "left";
    ctx.fillStyle = pal.hot;
    ctx.fillText(`高温流体: 左 → 右 (${ThIn.toFixed(0)}°C → ${ThOut.toFixed(1)}°C)`, ax.x0, 18);
    ctx.textAlign = "right";
    ctx.fillStyle = pal.cold;
    ctx.fillText(
      flow === "counter"
        ? `低温流体: 右 → 左 (${TcIn.toFixed(0)}°C → ${TcOut.toFixed(1)}°C)`
        : `低温流体: 左 → 右 (${TcIn.toFixed(0)}°C → ${TcOut.toFixed(1)}°C)`,
      ax.x1,
      18
    );

    const tMin = Math.min(TcIn, ThOut) - 10;
    const tMax = Math.max(ThIn, TcOut) + 10;
    const mx = (xi) => ax.x0 + xi * ax.pw;
    const my = (t) => ax.y0 - ((t - tMin) / Math.max(1, tMax - tMin)) * ax.ph;

    // Y ticks
    ctx.fillStyle = pal.muted;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    for (let i = 0; i <= 4; i++) {
      const tv = lerp(tMin, tMax, i / 4);
      ctx.fillText(`${Math.round(tv)}°C`, ax.x0 - 6, my(tv) + 3);
    }

    // Shade driving temperature gap ΔT(x) between curves
    ctx.beginPath();
    hotPts.forEach((p, i) => (i === 0 ? ctx.moveTo(mx(p.xi), my(p.T)) : ctx.lineTo(mx(p.xi), my(p.T))));
    for (let i = coldPts.length - 1; i >= 0; i--) {
      ctx.lineTo(mx(coldPts[i].xi), my(coldPts[i].T));
    }
    ctx.closePath();
    ctx.fillStyle = pal.workSoft;
    ctx.fill();

    // Temperature cross dashed line & clear top-right badge (never overlaps curves)
    if (flow === "counter" && TcOut > ThOut) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal.eq;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ax.x0, my(TcOut));
      ctx.lineTo(ax.x1, my(TcOut));
      ctx.stroke();
      ctx.restore();

      const badgeText = `温度交差達成: T_c,out ${TcOut.toFixed(1)}°C > T_h,out ${ThOut.toFixed(1)}°C`;
      ctx.font = '700 10px "Noto Sans JP", sans-serif';
      const tw = ctx.measureText(badgeText).width + 14;
      const bx = ax.x1 - tw;
      const by = 26;
      ctx.fillStyle = pal.eqSoft;
      ctx.fillRect(bx, by, tw, 18);
      ctx.fillStyle = pal.eq;
      ctx.textAlign = "right";
      ctx.fillText(badgeText, ax.x1 - 7, by + 12.5);
    }

    // Plot Hot curve
    ctx.beginPath();
    hotPts.forEach((p, i) => (i === 0 ? ctx.moveTo(mx(p.xi), my(p.T)) : ctx.lineTo(mx(p.xi), my(p.T))));
    ctx.strokeStyle = pal.hot;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Plot Cold curve
    ctx.beginPath();
    coldPts.forEach((p, i) => (i === 0 ? ctx.moveTo(mx(p.xi), my(p.T)) : ctx.lineTo(mx(p.xi), my(p.T))));
    ctx.strokeStyle = pal.cold;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Endpoints
    drawPoint(ctx, mx(0), my(hotPts[0].T), "T_h,in", pal.hot, pal);
    drawPoint(ctx, mx(1), my(hotPts[N].T), "", pal.hot, pal);
    drawPoint(ctx, mx(flow === "counter" ? 1 : 0), my(TcIn), "", pal.cold, pal);
    drawPoint(ctx, mx(flow === "counter" ? 0 : 1), my(TcOut), "", pal.cold, pal);

    return { ThOut, TcOut, Qdot, lmtd, eff, ntu, tempCross: TcOut > ThOut };
  }

  /* ========================================================================
     6. 2D Transient Heat Equation (∂T/∂t = α∇²T) Interactive Thermography Lab
     ======================================================================== */
  class HeatDiffusion2D {
    constructor(canvas, onProbe) {
      this.canvas = canvas;
      this.onProbe = onProbe;
      this.nx = 96;
      this.ny = 56;
      this.T = new Float32Array(this.nx * this.ny);
      this.nextT = new Float32Array(this.nx * this.ny);
      // cellType: 0 = conductor, 1 = fixed hot (200°C), 2 = fixed cold (0°C), 3 = insulator wall
      this.cellType = new Uint8Array(this.nx * this.ny);
      this.ambient = 22;
      this.diffusivityFactor = 0.22; // scaled by material alpha
      this.materialName = "純銅 (α = 116 mm²/s)";
      this.brush = "hot"; // hot | cold | wall | erase
      this.brushRadius = 3;
      this.paused = false;
      this.simTime = 0;
      this.painting = false;
      this.hoverCell = null;

      this.offscreen = document.createElement("canvas");
      this.offscreen.width = this.nx;
      this.offscreen.height = this.ny;
      this.offCtx = this.offscreen.getContext("2d");
      this.imgData = this.offCtx.createImageData(this.nx, this.ny);

      this.bindPointerEvents();
      this.loadPreset("heatsink");
    }

    idx(x, y) {
      return y * this.nx + x;
    }

    setMaterial(matId) {
      const map = {
        copper: { f: 0.23, sub: 5, label: "純銅 (α = 116 mm²/s)" },
        aluminum: { f: 0.22, sub: 4, label: "アルミニウム (α = 97 mm²/s)" },
        steel: { f: 0.14, sub: 2, label: "炭素鋼 (α = 14.5 mm²/s)" },
        glass: { f: 0.05, sub: 1, label: "ガラス (α = 0.50 mm²/s)" }
      };
      const cfg = map[matId] || map.copper;
      this.diffusivityFactor = cfg.f;
      this.substeps = cfg.sub;
      this.materialName = cfg.label;
    }

    loadPreset(name) {
      this.T.fill(this.ambient);
      this.cellType.fill(0);
      this.simTime = 0;
      if (!this.substeps) this.setMaterial("copper");

      const nx = this.nx, ny = this.ny;
      if (name === "heatsink") {
        // CPU heat source at bottom-center, cold air cooling along top fins, insulator gaps forming fins
        for (let x = Math.floor(nx * 0.36); x <= Math.floor(nx * 0.64); x++) {
          for (let y = ny - 4; y < ny - 1; y++) {
            this.cellType[this.idx(x, y)] = 1;
            this.T[this.idx(x, y)] = 200;
          }
        }
        // Top cold boundary
        for (let x = 2; x < nx - 2; x++) {
          this.cellType[this.idx(x, 1)] = 2;
          this.T[this.idx(x, 1)] = 5;
        }
        // Insulating air channels between metal fins
        for (let fin = 0; fin < 5; fin++) {
          const cx = Math.floor(nx * (0.16 + fin * 0.17));
          for (let y = 3; y < Math.floor(ny * 0.66); y++) {
            for (let dx = -2; dx <= 2; dx++) {
              const xx = cx + dx;
              if (xx > 1 && xx < nx - 2) {
                this.cellType[this.idx(xx, y)] = 3;
              }
            }
          }
        }
      } else if (name === "slit") {
        // Left hot wall, right cold wall, vertical insulator barrier with narrow slit
        for (let y = 2; y < ny - 2; y++) {
          this.cellType[this.idx(2, y)] = 1;
          this.T[this.idx(2, y)] = 200;
          this.cellType[this.idx(nx - 3, y)] = 2;
          this.T[this.idx(nx - 3, y)] = 0;
        }
        const midX = Math.floor(nx * 0.5);
        for (let y = 0; y < ny; y++) {
          if (Math.abs(y - ny / 2) > 5) {
            for (let dx = -1; dx <= 1; dx++) {
              this.cellType[this.idx(midX + dx, y)] = 3;
            }
          }
        }
      } else if (name === "dipole") {
        // Two opposing hot and cold sources
        this.paintDisk(Math.floor(nx * 0.28), Math.floor(ny * 0.5), 5, "hot");
        this.paintDisk(Math.floor(nx * 0.72), Math.floor(ny * 0.5), 5, "cold");
        this.paintDisk(Math.floor(nx * 0.5), Math.floor(ny * 0.22), 4, "hot");
      } else if (name === "pulse") {
        // Free-decaying central heat pulse (no fixed boundary, watches Gaussian spread!)
        const cx = nx / 2, cy = ny / 2;
        for (let y = 0; y < ny; y++) {
          for (let x = 0; x < nx; x++) {
            const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
            this.T[this.idx(x, y)] = this.ambient + 178 * Math.exp(-d2 / 55);
          }
        }
      }
      this.render();
    }

    paintDisk(gx, gy, r, brushType) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          const x = gx + dx;
          const y = gy + dy;
          if (x < 1 || x >= this.nx - 1 || y < 1 || y >= this.ny - 1) continue;
          const k = this.idx(x, y);
          if (brushType === "hot") {
            this.cellType[k] = 1;
            this.T[k] = 200;
          } else if (brushType === "cold") {
            this.cellType[k] = 2;
            this.T[k] = 0;
          } else if (brushType === "wall") {
            this.cellType[k] = 3;
          } else {
            this.cellType[k] = 0;
            this.T[k] = this.ambient;
          }
        }
      }
    }

    getGridPos(e) {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      const x = Math.floor(((clientX - rect.left) / rect.width) * this.nx);
      const y = Math.floor(((clientY - rect.top) / rect.height) * this.ny);
      return { x: clamp(x, 0, this.nx - 1), y: clamp(y, 0, this.ny - 1) };
    }

    bindPointerEvents() {
      const onDown = (e) => {
        this.painting = true;
        const pos = this.getGridPos(e);
        this.hoverCell = pos;
        this.paintDisk(pos.x, pos.y, this.brushRadius, this.brush);
        this.updateProbe();
      };
      const onMove = (e) => {
        const pos = this.getGridPos(e);
        this.hoverCell = pos;
        if (this.painting) {
          this.paintDisk(pos.x, pos.y, this.brushRadius, this.brush);
        }
        this.updateProbe();
      };
      const onUp = () => {
        this.painting = false;
      };
      const onLeave = () => {
        this.painting = false;
        this.hoverCell = null;
        this.updateProbe();
      };

      this.canvas.addEventListener("pointerdown", onDown);
      this.canvas.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      this.canvas.addEventListener("pointerleave", onLeave);
    }

    updateProbe() {
      if (!this.onProbe) return;
      if (!this.hoverCell) {
        this.onProbe(null, this.simTime);
        return;
      }
      const { x, y } = this.hoverCell;
      const k = this.idx(x, y);
      this.onProbe({ x, y, T: this.T[k], type: this.cellType[k] }, this.simTime);
    }

    step() {
      const nx = this.nx, ny = this.ny;
      const T = this.T, next = this.nextT, ct = this.cellType;
      const r = this.diffusivityFactor; // <= 0.24 for strict FTCS stability
      const loops = this.substeps || 3;

      for (let s = 0; s < loops; s++) {
        for (let y = 0; y < ny; y++) {
          for (let x = 0; x < nx; x++) {
            const k = y * nx + x;
            const tCode = ct[k];
            if (tCode === 1) {
              next[k] = 200;
              continue;
            }
            if (tCode === 2) {
              next[k] = 0;
              continue;
            }
            if (tCode === 3) {
              next[k] = T[k];
              continue;
            }

            // Neumann adiabatic boundary condition on domain edge & insulator neighbors
            const Tc = T[k];
            const Tl = x > 0 && ct[k - 1] !== 3 ? T[k - 1] : Tc;
            const Tr = x < nx - 1 && ct[k + 1] !== 3 ? T[k + 1] : Tc;
            const Tu = y > 0 && ct[k - nx] !== 3 ? T[k - nx] : Tc;
            const Td = y < ny - 1 && ct[k + nx] !== 3 ? T[k + nx] : Tc;

            // Slight ambient convective heat loss so equilibrium is realistic
            const lap = Tl + Tr + Tu + Td - 4 * Tc;
            next[k] = Tc + r * lap - 0.00055 * (Tc - this.ambient);
          }
        }
        T.set(next);
        this.simTime += 0.08 * r;
      }
    }

    render() {
      const data = this.imgData.data;
      const nx = this.nx, ny = this.ny;
      for (let i = 0; i < nx * ny; i++) {
        const p = i * 4;
        if (this.cellType[i] === 3) {
          // Matte dark ceramic insulator pattern
          data[p] = 52;
          data[p + 1] = 56;
          data[p + 2] = 64;
          data[p + 3] = 255;
        } else {
          const norm = clamp(this.T[i] / 200, 0, 1);
          const rgb = tempToRGB(norm);
          // Subtle isotherm contour lines every 25°C
          const iso = Math.abs(((this.T[i] + 2) % 25) - 2) < 0.75;
          data[p] = iso ? Math.min(255, rgb[0] + 34) : rgb[0];
          data[p + 1] = iso ? Math.min(255, rgb[1] + 34) : rgb[1];
          data[p + 2] = iso ? Math.min(255, rgb[2] + 34) : rgb[2];
          data[p + 3] = 255;
        }
      }
      this.offCtx.putImageData(this.imgData, 0, 0);

      const { ctx, w, h } = setupHiDPI(this.canvas, 680, 396);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.offscreen, 0, 0, w, h);

      // Draw crosshair at hover cursor
      if (this.hoverCell) {
        const px = ((this.hoverCell.x + 0.5) / nx) * w;
        const py = ((this.hoverCell.y + 0.5) / ny) * h;
        const pr = (this.brushRadius / nx) * w;
        ctx.strokeStyle = "rgba(255,255,255,0.75)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(8, pr), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    loop() {
      if (!this.paused) {
        this.step();
        if (this.hoverCell) this.updateProbe();
      }
      this.render();
      this.rafId = requestAnimationFrame(() => this.loop());
    }

    start() {
      if (!this.rafId) {
        this.rafId = requestAnimationFrame(() => this.loop());
      }
    }
  }

  return {
    HeroCarnotEngine,
    drawPolytropicDiagrams,
    drawCycleDiagrams,
    drawCompositeWall,
    drawPlanckSpectrum,
    drawHeatExchanger,
    HeatDiffusion2D
  };
})();

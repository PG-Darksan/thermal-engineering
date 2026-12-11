/* ==========================================================================
   熱工学アトラス (Thermal Engineering Atlas) — App Controller & Visitor Counter
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.THERMAL_DATA;
  const SIMS = window.THERMAL_SIMS;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Storage & Visitor Counter Config (Abacus API with JST daily + total + personal visits)
  const VISITOR_API_BASE = "https://abacus.jasoncameron.dev";
  const VISITOR_NAMESPACE = "thermal-engineering-pg-darksan";
  const THEME_STORAGE = "thermal-atlas.theme.v1";
  const VISITED_STORAGE = "thermal-atlas.visited.v1";
  const QUIZ_BEST_STORAGE = "thermal-atlas.quiz-best.v1";
  const VISITOR_DAY_STORAGE = "thermal-atlas.visitor-day.v1";
  const VISITOR_CACHE_TOTAL = "thermal-atlas.visitor-total.v1";
  const VISITOR_CACHE_TODAY = "thermal-atlas.visitor-today.v1";
  const PERSONAL_VISIT_STORAGE = "thermal-atlas.personal-visits.v1";
  const SESSION_VISIT_FLAG = "thermal-atlas.session-counted.v1";

  const redrawCallbacks = [];
  function registerRedraw(fn) {
    redrawCallbacks.push(fn);
  }
  function triggerAllRedraws() {
    redrawCallbacks.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     Theme Toggle
     ------------------------------------------------------------------------ */
  function initTheme() {
    const btn = $("#theme-toggle");
    let saved = null;
    try { saved = localStorage.getItem(THEME_STORAGE); } catch (_) {}
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved || (prefersDark ? "dark" : "light");
    applyTheme(initial);

    if (btn) {
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        try { localStorage.setItem(THEME_STORAGE, next); } catch (_) {}
        triggerAllRedraws();
      });
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = $("#theme-toggle");
    if (!btn) return;
    const isDark = theme === "dark";
    btn.setAttribute("aria-label", isDark ? "ライトテーマに切替" : "ダークテーマに切替");
    btn.title = isDark ? "ライトテーマ（製図紙モード）へ切替" : "ダークテーマ（鋳鉄ラボモード）へ切替";
    btn.innerHTML = isDark
      ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`
      : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
  }

  /* ------------------------------------------------------------------------
     Navigation, Reading Progress & Visited Chapters Tracker
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const mobileBtn = $("#mobile-nav-toggle");
    const nav = $("#main-nav");
    if (mobileBtn && nav) {
      mobileBtn.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        mobileBtn.setAttribute("aria-expanded", String(open));
      });
      $$(".nav-link", nav).forEach((a) => {
        a.addEventListener("click", () => {
          nav.classList.remove("is-open");
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const progressBar = $("#reading-progress");
    const navLinks = $$(".nav-link");
    const sections = $$("section.chapter[id]");
    const roadmapSteps = $$(".roadmap-step");
    const progressLabel = $("#roadmap-progress-pill");

    let visited = new Set();
    try {
      const raw = JSON.parse(localStorage.getItem(VISITED_STORAGE) || "[]");
      if (Array.isArray(raw)) visited = new Set(raw);
    } catch (_) {}

    function renderVisitedUI() {
      roadmapSteps.forEach((step) => {
        const id = (step.getAttribute("href") || "").replace("#", "");
        step.classList.toggle("is-visited", visited.has(id));
      });
      if (progressLabel) {
        progressLabel.textContent = `学習済チャプター: ${visited.size} / ${sections.length}`;
      }
    }
    renderVisitedUI();

    function onScroll() {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      if (progressBar) progressBar.style.width = pct.toFixed(1) + "%";

      const navSections = $$("section.video-theater-section[id], section.chapter[id]");
      let activeNavId = "";
      let currentChapterId = "";
      const offset = 150;
      for (const sec of navSections) {
        if (sec.getBoundingClientRect().top <= offset) {
          activeNavId = sec.id;
          if (sec.classList.contains("chapter")) {
            currentChapterId = sec.id;
          }
        }
      }
      if (activeNavId) {
        navLinks.forEach((a) => {
          a.classList.toggle("is-active", a.getAttribute("href") === `#${activeNavId}`);
        });
      }
      if (currentChapterId && !visited.has(currentChapterId)) {
        visited.add(currentChapterId);
        try { localStorage.setItem(VISITED_STORAGE, JSON.stringify(Array.from(visited))); } catch (_) {}
        renderVisitedUI();
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(triggerAllRedraws, 140);
    });
  }

  /* ------------------------------------------------------------------------
     Hero Interactive Carnot Engine
     ------------------------------------------------------------------------ */
  function initHeroCarnot() {
    const canvas = $("#hero-carnot-canvas");
    if (!canvas) return;
    const thSlider = $("#hero-th");
    const tlSlider = $("#hero-tl");
    const thVal = $("#hero-th-val");
    const tlVal = $("#hero-tl-val");
    const effOut = $("#hero-eff-out");
    const workOut = $("#hero-work-out");
    const rejectOut = $("#hero-reject-out");
    const pauseBtn = $("#hero-pause-btn");

    const engine = new SIMS.HeroCarnotEngine(canvas, (m) => {
      if (thVal) thVal.textContent = `${m.TH} K (${m.TH - 273}°C)`;
      if (tlVal) tlVal.textContent = `${m.TL} K (${m.TL - 273}°C)`;
      if (effOut) effOut.textContent = (m.eff * 100).toFixed(1) + "%";
      if (workOut) workOut.textContent = m.wNet.toFixed(1) + " kJ";
      if (rejectOut) rejectOut.textContent = m.ql.toFixed(1) + " kJ";
    });

    function sync() {
      let th = parseInt(thSlider.value, 10);
      let tl = parseInt(tlSlider.value, 10);
      if (th <= tl + 60) {
        th = tl + 60;
        thSlider.value = String(th);
      }
      engine.setTemps(th, tl);
    }

    thSlider.addEventListener("input", sync);
    tlSlider.addEventListener("input", sync);
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        const paused = engine.togglePause();
        pauseBtn.textContent = paused ? "▶ 再生" : "⏸ 一時停止";
      });
    }

    sync();
    engine.start();
  }

  /* ------------------------------------------------------------------------
     Chapter 1: Four Laws + First Law & Temperature Interactive Tool
     ------------------------------------------------------------------------ */
  function initChapter1() {
    const grid = $("#laws-grid");
    if (grid) {
      grid.innerHTML = DATA.laws
        .map(
          (law) => `
          <article class="card">
            <span class="card-tag ${law.accent}">${escapeHtml(law.num)} · ${escapeHtml(law.en)}</span>
            <h3>${escapeHtml(law.title)}</h3>
            <div class="formula-box">
              <span class="formula-main">${escapeHtml(law.formula)}</span>
              <span class="formula-unit">${escapeHtml(law.unit)}</span>
            </div>
            <p>${escapeHtml(law.summary)}</p>
            <ul class="var-list">
              ${law.vars.map(([k, v]) => `<li><strong>${escapeHtml(k)}</strong>：${escapeHtml(v)}</li>`).join("")}
            </ul>
            <div class="callout ${law.accent}"><strong>身近な例：</strong>${escapeHtml(law.example)}</div>
          </article>`
        )
        .join("");
    }

    // First Law Energy Balance Interactive Calculator
    const qSlider = $("#fl-q");
    const wSlider = $("#fl-w");
    const qVal = $("#fl-q-val");
    const wVal = $("#fl-w-val");
    const duOut = $("#fl-du-out");
    const stateOut = $("#fl-state-out");
    const tempCInput = $("#temp-c-input");
    const tempKOut = $("#temp-k-out");
    const tempFOut = $("#temp-f-out");

    function updateFirstLaw() {
      const q = parseInt(qSlider.value, 10);
      const w = parseInt(wSlider.value, 10);
      const du = q - w;
      qVal.textContent = `${q >= 0 ? "+" : ""}${q} kJ`;
      wVal.textContent = `${w >= 0 ? "+" : ""}${w} kJ`;
      duOut.textContent = `${du >= 0 ? "+" : ""}${du} kJ`;
      duOut.className = "stat-tile-value " + (du > 0 ? "is-hot" : du < 0 ? "is-cold" : "is-eq");
      stateOut.textContent =
        du > 0
          ? "内部エネルギー増加（気体温度が上昇）"
          : du < 0
          ? "内部エネルギー減少（気体温度が低下）"
          : "内部エネルギー不変（等温変化：Q = W）";
    }

    if (qSlider && wSlider) {
      qSlider.addEventListener("input", updateFirstLaw);
      wSlider.addEventListener("input", updateFirstLaw);
      updateFirstLaw();
    }

    function updateTempConv() {
      const c = parseFloat(tempCInput.value);
      if (!Number.isFinite(c)) return;
      const clampedC = Math.max(-273.15, c);
      const k = clampedC + 273.15;
      const f = (clampedC * 9) / 5 + 32;
      tempKOut.textContent = `${k.toFixed(2)} K`;
      tempFOut.textContent = `${f.toFixed(1)} °F`;
    }

    if (tempCInput) {
      tempCInput.addEventListener("input", updateTempConv);
      updateTempConv();
    }
  }

  /* ------------------------------------------------------------------------
     Chapter 2: Polytropic Process P-V & T-S Synchronized Lab
     ------------------------------------------------------------------------ */
  function initChapter2() {
    // Populate processes reference table
    const tbody = $("#process-table-body");
    if (tbody) {
      tbody.innerHTML = DATA.processes
        .map(
          (p) => `
          <tr>
            <td><strong>${escapeHtml(p.name)}</strong><br><span style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(p.en)}</span></td>
            <td class="mono">${escapeHtml(p.n)}</td>
            <td class="mono">${escapeHtml(p.law)}</td>
            <td class="mono">${escapeHtml(p.work)}</td>
            <td class="mono">${escapeHtml(p.heat)}</td>
            <td class="mono">${escapeHtml(p.ds)}</td>
            <td>${escapeHtml(p.note)}</td>
          </tr>`
        )
        .join("");
    }

    const pvCanvas = $("#poly-pv-canvas");
    const tsCanvas = $("#poly-ts-canvas");
    if (!pvCanvas || !tsCanvas) return;

    const modeBtns = $$("#poly-mode-tabs .tab-btn");
    const nSlider = $("#poly-n");
    const nVal = $("#poly-n-val");
    const vSlider = $("#poly-vratio");
    const vVal = $("#poly-vratio-val");
    const vLabel = $("#poly-vratio-label");
    const gasSel = $("#poly-gas");

    const outP2 = $("#poly-out-p2");
    const outT2 = $("#poly-out-t2");
    const outW = $("#poly-out-w");
    const outQ = $("#poly-out-q");
    const outDU = $("#poly-out-du");
    const outDS = $("#poly-out-ds");
    const explain = $("#poly-explain");

    let currentMode = "isothermal";

    function updatePoly() {
      const kappa = parseFloat(gasSel.value);
      const vRatio = parseFloat(vSlider.value);
      let n = parseFloat(nSlider.value);

      if (currentMode === "isobaric") {
        n = 0;
        nSlider.value = "0";
      } else if (currentMode === "isothermal") {
        n = 1;
        nSlider.value = "1";
      } else if (currentMode === "adiabatic") {
        n = kappa;
        nSlider.value = String(kappa);
      }

      nSlider.disabled = currentMode !== "custom";
      nVal.textContent = currentMode === "isochoric" ? "∞ (定積)" : n.toFixed(2);
      vLabel.textContent = currentMode === "isochoric" ? "圧力比 P₂ / P₁" : "体積比 V₂ / V₁";
      vVal.textContent = vRatio.toFixed(2) + "×";

      const res = SIMS.drawPolytropicDiagrams(pvCanvas, tsCanvas, {
        mode: currentMode,
        nVal: n,
        vRatio,
        kappa
      });

      const fmtSigned = (v, dec) => {
        const clean = Math.abs(v) < Math.pow(10, -(dec + 1)) ? 0 : v;
        return `${clean > 0 ? "+" : ""}${clean.toFixed(dec)}`;
      };

      outP2.textContent = `${res.P2.toFixed(1)} kPa`;
      outT2.textContent = `${res.T2.toFixed(1)} K`;
      outW.textContent = `${fmtSigned(res.W, 1)} kJ/kg`;
      outQ.textContent = `${fmtSigned(res.Q, 1)} kJ/kg`;
      outDU.textContent = `${fmtSigned(res.dU, 1)} kJ/kg`;
      outDS.textContent = `${fmtSigned(res.dS, 3)} kJ/(kg·K)`;

      const modeNotes = {
        isochoric: "等容変化ではピストンが動かないため仕事 W = 0。加えた熱 Q がそのまま100%内部エネルギー ΔU に変わります。",
        isobaric: "等圧変化（n = 0）では圧力一定のまま膨張し、温度上昇と外部仕事の双方に熱が使われます（Q = ΔH = c_p ΔT）。",
        isothermal: "等温変化（n = 1）では理想気体の内部エネルギー変化 ΔU = 0 となり、吸熱量 Q と膨張仕事 W が厳密に等しくなります。",
        adiabatic: `可逆断熱変化（n = κ = ${kappa.toFixed(2)}）では Q = 0・ΔS = 0（T-S線図で垂直線）。外部への仕事は自身の内部エネルギー減少（温度低下）だけで賄われます。`,
        custom: `ポリトロープ指数 n = ${n.toFixed(2)} の一般過程です。1 < n < κ の範囲では膨張しながら温度が下がりつつ外部から吸熱します。`
      };
      explain.textContent = modeNotes[currentMode] || "";
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        modeBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        currentMode = btn.dataset.mode;
        updatePoly();
      });
    });

    nSlider.addEventListener("input", () => {
      currentMode = "custom";
      modeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.mode === "custom"));
      updatePoly();
    });
    vSlider.addEventListener("input", updatePoly);
    gasSel.addEventListener("change", updatePoly);

    registerRedraw(updatePoly);
    updatePoly();
  }

  /* ------------------------------------------------------------------------
     Chapter 3: Thermodynamic Cycles Interactive Comparator
     ------------------------------------------------------------------------ */
  function initChapter3() {
    const pvCanvas = $("#cycle-pv-canvas");
    const tsCanvas = $("#cycle-ts-canvas");
    if (!pvCanvas || !tsCanvas) return;

    const tabBtns = $$("#cycle-tabs .tab-btn");
    const param1Wrap = $("#cycle-p1-wrap");
    const param1Label = $("#cycle-p1-label");
    const param1Slider = $("#cycle-p1");
    const param1Val = $("#cycle-p1-val");

    const param2Wrap = $("#cycle-p2-wrap");
    const param2Label = $("#cycle-p2-label");
    const param2Slider = $("#cycle-p2");
    const param2Val = $("#cycle-p2-val");

    const titleEl = $("#cycle-info-title");
    const formulaEl = $("#cycle-info-formula");
    const procEl = $("#cycle-info-proc");
    const appEl = $("#cycle-info-app");
    const insightEl = $("#cycle-info-insight");

    const effLabel = $("#cycle-eff-label");
    const effOut = $("#cycle-eff-out");
    const qInOut = $("#cycle-qin-out");
    const wNetOut = $("#cycle-wnet-out");
    const tMaxOut = $("#cycle-tmax-out");

    const flowTitle = $("#flow-bar-title");
    const flowWorkBar = $("#flow-work-bar");
    const flowRejectBar = $("#flow-reject-bar");
    const flowLegend = $("#flow-legend");

    let activeCycle = "carnot";
    let animPhase = 0;

    const sliderConfigs = {
      carnot: {
        p1: { label: "高温熱源温度 T_H", min: 500, max: 1400, step: 20, val: 900, fmt: (v) => `${v} K` },
        p2: { label: "低温熱源温度 T_L", min: 250, max: 450, step: 10, val: 300, fmt: (v) => `${v} K` }
      },
      otto: {
        p1: { label: "圧縮比 r = V₁ / V₂", min: 5, max: 15, step: 0.5, val: 10, fmt: (v) => `${Number(v).toFixed(1)}` },
        p2: null
      },
      diesel: {
        p1: { label: "圧縮比 r = V₁ / V₂", min: 12, max: 22, step: 0.5, val: 18, fmt: (v) => `${Number(v).toFixed(1)}` },
        p2: { label: "締切比 σ = V₃ / V₂", min: 1.3, max: 3.2, step: 0.1, val: 2.0, fmt: (v) => `${Number(v).toFixed(1)}` }
      },
      brayton: {
        p1: { label: "圧力比 r_p = P₂ / P₁", min: 4, max: 30, step: 1, val: 14, fmt: (v) => `${v}` },
        p2: null
      },
      heatpump: {
        p1: { label: "室内目標温度 T_H", min: 290, max: 340, step: 1, val: 300, fmt: (v) => `${v} K (${v - 273}°C)` },
        p2: { label: "外気温度 T_L", min: 253, max: 288, step: 1, val: 273, fmt: (v) => `${v} K (${v - 273}°C)` }
      }
    };

    function configureSliders(id) {
      const cfg = sliderConfigs[id];
      param1Label.textContent = cfg.p1.label;
      param1Slider.min = cfg.p1.min;
      param1Slider.max = cfg.p1.max;
      param1Slider.step = cfg.p1.step;
      param1Slider.value = cfg.p1.val;
      param1Wrap.style.display = "flex";

      if (cfg.p2) {
        param2Label.textContent = cfg.p2.label;
        param2Slider.min = cfg.p2.min;
        param2Slider.max = cfg.p2.max;
        param2Slider.step = cfg.p2.step;
        param2Slider.value = cfg.p2.val;
        param2Wrap.style.display = "flex";
      } else {
        param2Wrap.style.display = "none";
      }

      const meta = DATA.cycles[id];
      titleEl.textContent = `${meta.name}（${meta.en}）`;
      formulaEl.textContent = meta.formula;
      procEl.textContent = meta.processes;
      appEl.textContent = meta.realApp;
      insightEl.textContent = meta.insight;
    }

    function readOpts() {
      const v1 = parseFloat(param1Slider.value);
      const v2 = parseFloat(param2Slider.value);
      const cfg = sliderConfigs[activeCycle];
      param1Val.textContent = cfg.p1.fmt(v1);
      if (cfg.p2) param2Val.textContent = cfg.p2.fmt(v2);

      if (activeCycle === "carnot" || activeCycle === "heatpump") {
        const TH = Math.max(v2 + 5, v1);
        return { TH, TL: v2 };
      }
      if (activeCycle === "otto") return { r: v1 };
      if (activeCycle === "diesel") return { r: v1, sigma: v2 };
      if (activeCycle === "brayton") return { rp: v1 };
      return {};
    }

    function renderCycleFrame() {
      const opts = readOpts();
      const res = SIMS.drawCycleDiagrams(pvCanvas, tsCanvas, activeCycle, opts, animPhase);

      if (res.isHP) {
        if (flowTitle) flowTitle.textContent = "ヒートポンプ熱移動バランス（投入電力 vs 外気熱）";
        effLabel.textContent = "暖房 / 冷房 理論 COP";
        effOut.textContent = `${res.copH.toFixed(2)} / ${res.copC.toFixed(2)}`;
        qInOut.textContent = `${res.qIn.toFixed(0)} kJ (外気吸熱)`;
        wNetOut.textContent = `${res.wNet.toFixed(0)} kJ (投入仕事)`;
        tMaxOut.textContent = `${res.qOut.toFixed(0)} kJ (暖房出力)`;

        const workPct = clampPct((res.wNet / res.qOut) * 100);
        const airPct = 100 - workPct;
        flowWorkBar.style.width = `${workPct}%`;
        flowWorkBar.textContent = `電力 ${workPct.toFixed(0)}%`;
        flowRejectBar.style.width = `${airPct}%`;
        flowRejectBar.textContent = `外気熱 ${airPct.toFixed(0)}%`;
        flowLegend.innerHTML = `<span>暖房出力 Q_H = 投入仕事 W (${workPct.toFixed(0)}%) + 外気から汲み上げた熱 Q_L (${airPct.toFixed(0)}%)</span>`;
      } else {
        if (flowTitle) flowTitle.textContent = "エネルギー変換バランス（仕事 vs 排熱）";
        effLabel.textContent = "理論熱効率 η_th";
        effOut.textContent = `${(res.eff * 100).toFixed(1)}%`;
        qInOut.textContent = `${res.qIn.toFixed(0)} kJ/kg`;
        wNetOut.textContent = `${res.wNet.toFixed(0)} kJ/kg`;
        tMaxOut.textContent = `${res.tMax.toFixed(0)} K`;

        const wPct = clampPct(res.eff * 100);
        const rejPct = 100 - wPct;
        flowWorkBar.style.width = `${wPct}%`;
        flowWorkBar.textContent = `仕事 ${wPct.toFixed(1)}%`;
        flowRejectBar.style.width = `${rejPct}%`;
        flowRejectBar.textContent = `排熱 ${rejPct.toFixed(1)}%`;
        flowLegend.innerHTML = `<span>入熱 Q_H (100%) → 正味仕事 W_net (${wPct.toFixed(1)}%) ＋ 低温排熱 Q_L (${rejPct.toFixed(1)}%)</span>`;
      }
    }

    function clampPct(p) {
      return Math.max(8, Math.min(92, p));
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeCycle = btn.dataset.cycle;
        configureSliders(activeCycle);
        renderCycleFrame();
      });
    });

    param1Slider.addEventListener("input", renderCycleFrame);
    param2Slider.addEventListener("input", renderCycleFrame);

    configureSliders(activeCycle);
    registerRedraw(renderCycleFrame);

    // Smooth lightweight cycle tracer animation
    let lastT = 0;
    function tick(ts) {
      const dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0.016;
      lastT = ts;
      animPhase = (animPhase + dt * 0.65) % 4;
      renderCycleFrame();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     Chapter 4: Heat Transfer (Composite Wall + Planck Radiation + Dimensionless)
     ------------------------------------------------------------------------ */
  function initChapter4() {
    // Dimensionless numbers cards
    const dimGrid = $("#dimensionless-grid");
    if (dimGrid) {
      dimGrid.innerHTML = DATA.dimensionless
        .map(
          (d) => `
          <article class="card">
            <span class="card-tag is-cold">${escapeHtml(d.symbol)} · ${escapeHtml(d.en)}</span>
            <h3>${escapeHtml(d.name)}</h3>
            <div class="formula-box">
              <span class="formula-main">${escapeHtml(d.formula)}</span>
              <span class="formula-unit">${escapeHtml(d.ratio)}</span>
            </div>
            <p>${escapeHtml(d.meaning)}</p>
          </article>`
        )
        .join("");
    }

    // Material thermal properties table
    const matTbody = $("#materials-table-body");
    if (matTbody) {
      matTbody.innerHTML = DATA.materials
        .map(
          (m) => `
          <tr>
            <td><strong>${escapeHtml(m.name)}</strong></td>
            <td class="mono">${m.lambda}</td>
            <td class="mono">${m.alpha}</td>
            <td class="mono">${m.rho.toLocaleString("ja-JP")}</td>
            <td class="mono">${m.cp.toLocaleString("ja-JP")}</td>
            <td>${escapeHtml(m.note)}</td>
          </tr>`
        )
        .join("");
    }

    // Tab switcher between Wall Conduction & Planck Radiation
    const htTabs = $$("#ht-sim-tabs .tab-btn");
    const wallPane = $("#ht-pane-wall");
    const radPane = $("#ht-pane-rad");

    htTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        htTabs.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const mode = btn.dataset.ht;
        wallPane.hidden = mode !== "wall";
        radPane.hidden = mode !== "rad";
        triggerAllRedraws();
      });
    });

    // --- 4A: Composite Wall Simulator ---
    const wallCanvas = $("#wall-canvas");
    const layerSelects = [$("#wall-mat-1"), $("#wall-mat-2"), $("#wall-mat-3")];
    const layerThicks = [$("#wall-th-1"), $("#wall-th-2"), $("#wall-th-3")];
    const layerThickVals = [$("#wall-th-1-val"), $("#wall-th-2-val"), $("#wall-th-3-val")];
    const tInSlider = $("#wall-tin");
    const tOutSlider = $("#wall-tout");
    const tInVal = $("#wall-tin-val");
    const tOutVal = $("#wall-tout-val");
    const wallQOut = $("#wall-q-out");
    const wallUOut = $("#wall-u-out");
    const wallROut = $("#wall-r-out");

    const defaultMats = ["concrete", "glasswool", "wood"];
    const selectShortLabel = {
      copper: "純銅",
      aluminum: "アルミ",
      steel: "炭素鋼",
      concrete: "コンクリート",
      glass: "ガラス",
      wood: "木材 (スギ)",
      glasswool: "グラスウール",
      eps: "発泡EPS",
      air: "静止空気層"
    };
    layerSelects.forEach((sel, idx) => {
      if (!sel) return;
      sel.innerHTML = DATA.materials
        .map((m) => `<option value="${m.id}" ${m.id === defaultMats[idx] ? "selected" : ""}>${selectShortLabel[m.id] || m.name} (λ=${m.lambda})</option>`)
        .join("");
    });

    function updateWall() {
      if (!wallCanvas || wallPane.hidden) return;
      const tIn = parseFloat(tInSlider.value);
      const tOut = parseFloat(tOutSlider.value);
      tInVal.textContent = `${tIn}°C`;
      tOutVal.textContent = `${tOut}°C`;

      const layers = layerSelects.map((sel, i) => {
        const mat = DATA.materials.find((m) => m.id === sel.value) || DATA.materials[0];
        const mm = parseInt(layerThicks[i].value, 10);
        layerThickVals[i].textContent = `${mm} mm`;
        return { mat, thicknessMm: mm };
      });

      const res = SIMS.drawCompositeWall(wallCanvas, {
        tIn,
        tOut,
        hIn: 9,
        hOut: 23,
        layers
      });

      wallQOut.textContent = `${res.q.toFixed(1)} W/m²`;
      wallUOut.textContent = `${res.U.toFixed(2)} W/(m²·K)`;
      wallROut.textContent = `${res.rTotal.toFixed(2)} m²·K/W`;
    }

    // Presets for Composite Wall
    $$("#wall-presets .btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.dataset.preset;
        if (p === "house") {
          layerSelects[0].value = "concrete"; layerThicks[0].value = 120;
          layerSelects[1].value = "glasswool"; layerThicks[1].value = 100;
          layerSelects[2].value = "wood"; layerThicks[2].value = 20;
          tInSlider.value = 22; tOutSlider.value = 0;
        } else if (p === "pairglass") {
          layerSelects[0].value = "glass"; layerThicks[0].value = 6;
          layerSelects[1].value = "air"; layerThicks[1].value = 14;
          layerSelects[2].value = "glass"; layerThicks[2].value = 6;
          tInSlider.value = 22; tOutSlider.value = 0;
        } else if (p === "cpu") {
          layerSelects[0].value = "copper"; layerThicks[0].value = 10;
          layerSelects[1].value = "aluminum"; layerThicks[1].value = 30;
          layerSelects[2].value = "steel"; layerThicks[2].value = 5;
          tInSlider.value = 85; tOutSlider.value = 25;
        }
        updateWall();
      });
    });

    [...layerSelects, ...layerThicks, tInSlider, tOutSlider].forEach((el) => {
      if (el) el.addEventListener("input", updateWall);
    });
    registerRedraw(updateWall);
    updateWall();

    // --- 4B: Planck Blackbody Radiation Spectrum ---
    const radCanvas = $("#rad-canvas");
    const radTSlider = $("#rad-temp");
    const radTVal = $("#rad-temp-val");
    const radESlider = $("#rad-eps");
    const radEVal = $("#rad-eps-val");
    const radPeakOut = $("#rad-peak-out");
    const radFluxOut = $("#rad-flux-out");
    const radBandOut = $("#rad-band-out");

    function updateRad() {
      if (!radCanvas || radPane.hidden) return;
      const T = parseInt(radTSlider.value, 10);
      const eps = parseFloat(radESlider.value);
      radTVal.textContent = `${T.toLocaleString("ja-JP")} K (${(T - 273).toLocaleString("ja-JP")}°C)`;
      radEVal.textContent = eps.toFixed(2);

      const res = SIMS.drawPlanckSpectrum(radCanvas, T, eps);
      radPeakOut.textContent = `${res.lamPeak.toFixed(2)} μm`;
      radFluxOut.textContent =
        res.E >= 1e6
          ? `${(res.E / 1e6).toFixed(2)} MW/m²`
          : res.E >= 1e3
          ? `${(res.E / 1e3).toFixed(2)} kW/m²`
          : `${res.E.toFixed(1)} W/m²`;
      radBandOut.textContent =
        res.lamPeak < 0.38
          ? "紫外線 (UV)"
          : res.lamPeak <= 0.78
          ? "可視光領域（白熱・太陽）"
          : res.lamPeak <= 3.0
          ? "近赤外線（赤熱・炉内）"
          : "遠赤外線（サーモグラフィ帯）";
    }

    $$("#rad-presets .btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        radTSlider.value = btn.dataset.temp;
        radESlider.value = btn.dataset.eps || "0.95";
        updateRad();
      });
    });

    if (radTSlider && radESlider) {
      radTSlider.addEventListener("input", updateRad);
      radESlider.addEventListener("input", updateRad);
    }
    registerRedraw(updateRad);
  }

  /* ------------------------------------------------------------------------
     Chapter 5: Heat Exchanger (Counter vs Parallel) & Real Applications
     ------------------------------------------------------------------------ */
  function initChapter5() {
    const appGrid = $("#applications-grid");
    if (appGrid) {
      appGrid.innerHTML = DATA.applications
        .map(
          (a) => `
          <article class="card">
            <span class="card-tag ${a.accent}">${escapeHtml(a.tag)}</span>
            <h3>${escapeHtml(a.title)}</h3>
            <div class="formula-box">
              <span class="formula-main">${escapeHtml(a.metric)}</span>
              <span class="formula-unit">実務熱設計</span>
            </div>
            <p>${escapeHtml(a.desc)}</p>
          </article>`
        )
        .join("");
    }

    const canvas = $("#hx-canvas");
    if (!canvas) return;

    const flowBtns = $$("#hx-flow-tabs .tab-btn");
    const thIn = $("#hx-thin");
    const tcIn = $("#hx-tcin");
    const uaEl = $("#hx-ua");
    const chEl = $("#hx-ch");
    const ccEl = $("#hx-cc");

    const thInVal = $("#hx-thin-val");
    const tcInVal = $("#hx-tcin-val");
    const uaVal = $("#hx-ua-val");
    const chVal = $("#hx-ch-val");
    const ccVal = $("#hx-cc-val");

    const qOut = $("#hx-q-out");
    const lmtdOut = $("#hx-lmtd-out");
    const effOut = $("#hx-eff-out");
    const ntuOut = $("#hx-ntu-out");
    const noteEl = $("#hx-note");

    let flowMode = "counter";

    function updateHX() {
      let thi = parseFloat(thIn.value);
      const tci = parseFloat(tcIn.value);
      if (thi <= tci + 10) {
        thi = tci + 10;
        thIn.value = String(thi);
      }
      const UA = parseFloat(uaEl.value);
      const Ch = parseFloat(chEl.value);
      const Cc = parseFloat(ccEl.value);

      thInVal.textContent = `${thi}°C`;
      tcInVal.textContent = `${tci}°C`;
      uaVal.textContent = `${UA.toFixed(1)} kW/K`;
      chVal.textContent = `${Ch.toFixed(1)} kW/K`;
      ccVal.textContent = `${Cc.toFixed(1)} kW/K`;

      const res = SIMS.drawHeatExchanger(canvas, {
        flow: flowMode,
        ThIn: thi,
        TcIn: tci,
        Ch,
        Cc,
        UA
      });

      qOut.textContent = `${res.Qdot.toFixed(1)} kW`;
      lmtdOut.textContent = `${res.lmtd.toFixed(1)} K`;
      effOut.textContent = `${(res.eff * 100).toFixed(1)}%`;
      ntuOut.textContent = res.ntu.toFixed(2);

      if (flowMode === "counter") {
        noteEl.textContent = res.tempCross
          ? `向流の威力：低温出口 (${res.TcOut.toFixed(1)}°C) が高温出口 (${res.ThOut.toFixed(1)}°C) を上回る「温度交差」が実現しています！これは並流では熱力学的に不可能です。`
          : `向流では熱交換器の全長にわたって温度差が均等に保たれるため、同じ伝熱面積 UA でも並流より高い熱交換効率を達成します。UA を上げると温度交差が起きます。`;
      } else {
        noteEl.textContent = `並流では入口端で温度差が極端に大きく出口に向かって急減するため、UA をどれだけ増やしても両流体の出口温度は中間値に頭打ちになり、温度交差は起きません。`;
      }
    }

    flowBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        flowBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        flowMode = btn.dataset.flow;
        updateHX();
      });
    });

    [thIn, tcIn, uaEl, chEl, ccEl].forEach((el) => el.addEventListener("input", updateHX));
    registerRedraw(updateHX);
    updateHX();
  }

  /* ------------------------------------------------------------------------
     Chapter 6: 2D Transient Heat Equation Thermography Lab
     ------------------------------------------------------------------------ */
  function initChapter6() {
    const canvas = $("#heat2d-canvas");
    if (!canvas) return;
    const probeEl = $("#heat2d-probe");
    const matSel = $("#heat2d-mat");
    const pauseBtn = $("#heat2d-pause");
    const clearBtn = $("#heat2d-clear");
    const brushBtns = $$("#heat2d-brushes .tab-btn");
    const presetBtns = $$("#heat2d-presets .btn");

    const lab = new SIMS.HeatDiffusion2D(canvas, (cell, simTime) => {
      if (!probeEl) return;
      if (!cell) {
        probeEl.textContent = `${lab.materialName}  |  t = ${simTime.toFixed(1)} s  |  キャンバス上をドラッグして熱源・冷却・断熱壁を描画`;
        return;
      }
      const kind =
        cell.type === 1 ? "固定高温源" :
        cell.type === 2 ? "固定冷却シンク" :
        cell.type === 3 ? "断熱壁" : "伝熱媒質";
      probeEl.textContent = `座標 (${cell.x}, ${cell.y}) [${kind}] : ${cell.T.toFixed(1)} °C (${(cell.T + 273.15).toFixed(1)} K)  |  t = ${simTime.toFixed(1)} s`;
    });

    brushBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        brushBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        lab.brush = btn.dataset.brush;
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        lab.loadPreset(btn.dataset.preset);
      });
    });

    if (matSel) {
      matSel.addEventListener("change", () => {
        lab.setMaterial(matSel.value);
        lab.updateProbe();
      });
    }

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        lab.paused = !lab.paused;
        pauseBtn.textContent = lab.paused ? "▶ 再開" : "⏸ 一時停止";
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        lab.T.fill(lab.ambient);
        lab.cellType.fill(0);
        lab.simTime = 0;
      });
    }

    lab.start();
  }

  /* ------------------------------------------------------------------------
     Chapter 7: Interactive Quiz & Searchable Glossary
     ------------------------------------------------------------------------ */
  function initQuizAndGlossary() {
    const stage = $("#quiz-stage");
    const catBtns = $$("#quiz-cat-tabs .tab-btn");
    let currentCat = "all";
    let list = DATA.quiz.slice();
    let idx = 0;
    let score = 0;
    let answered = false;

    let bestScore = 0;
    try { bestScore = parseInt(localStorage.getItem(QUIZ_BEST_STORAGE) || "0", 10) || 0; } catch (_) {}

    function filterQuiz(cat) {
      currentCat = cat;
      list = cat === "all" ? DATA.quiz.slice() : DATA.quiz.filter((q) => q.cat === cat);
      idx = 0;
      score = 0;
      answered = false;
      renderQuestion();
    }

    function renderQuestion() {
      if (!stage) return;
      if (idx >= list.length) {
        const pct = Math.round((score / list.length) * 100);
        if (currentCat === "all" && score > bestScore) {
          bestScore = score;
          try { localStorage.setItem(QUIZ_BEST_STORAGE, String(bestScore)); } catch (_) {}
        }
        stage.innerHTML = `
          <div style="text-align:center;padding:18px 8px;">
            <p class="chapter-eyebrow" style="margin-bottom:6px;">RESULT · 演習完了</p>
            <h3 style="font-size:1.45rem;margin-bottom:8px;">スコア：${score} / ${list.length} 問正解（${pct}%）</h3>
            <p style="color:var(--text-secondary);margin-bottom:18px;">
              ${pct >= 85 ? "素晴らしい理解度です！熱力学から伝熱設計まで体系的に身についています。" : pct >= 60 ? "着実に力がついています。間違えた分野のシミュレーターを動かして直感を補強しましょう。" : "各章のインタラクティブ線図と公式カードを見直してから再挑戦してみてください！"}
            </p>
            <button type="button" class="btn btn-primary" id="quiz-retry-btn">もう一度挑戦する</button>
          </div>`;
        const retry = $("#quiz-retry-btn", stage);
        if (retry) retry.addEventListener("click", () => filterQuiz(currentCat));
        return;
      }

      const item = list[idx];
      answered = false;
      const keys = ["A", "B", "C", "D"];
      stage.innerHTML = `
        <div class="quiz-meta">
          <span>問題 <strong>${idx + 1}</strong> / ${list.length} · <span class="glossary-cat">${escapeHtml(item.catLabel)}</span></span>
          <span>現在の正解数: <strong class="mono" id="quiz-score-now">${score}</strong>${currentCat === "all" && bestScore > 0 ? ` · 自己ベスト: ${bestScore}/${DATA.quiz.length}` : ""}</span>
        </div>
        <div class="quiz-q">${escapeHtml(item.q)}</div>
        <div class="quiz-options">
          ${item.options
            .map(
              (opt, i) => `
            <button type="button" class="quiz-option" data-opt="${i}">
              <span class="quiz-opt-key">${keys[i]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>`
            )
            .join("")}
        </div>
        <div id="quiz-fb-slot"></div>
        <div class="quiz-nav">
          <span style="font-size:0.8rem;color:var(--text-muted);">選択肢をクリックすると即時に数式解説が表示されます</span>
          <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn" disabled>${idx + 1 === list.length ? "結果を見る" : "次の問題へ →"}</button>
        </div>`;

      const nextBtn = $("#quiz-next-btn", stage);
      const fbSlot = $("#quiz-fb-slot", stage);
      const scoreNowEl = $("#quiz-score-now", stage);
      $$(".quiz-option", stage).forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const chosen = parseInt(btn.dataset.opt, 10);
          const ok = chosen === item.answer;
          if (ok) {
            score++;
            if (scoreNowEl) scoreNowEl.textContent = String(score);
          }

          $$(".quiz-option", stage).forEach((b) => {
            b.disabled = true;
            const oi = parseInt(b.dataset.opt, 10);
            if (oi === item.answer) b.classList.add("is-correct");
            else if (oi === chosen && !ok) b.classList.add("is-wrong");
          });

          fbSlot.innerHTML = `
            <div class="quiz-feedback ${ok ? "" : "is-wrong"}">
              <strong>${ok ? "✓ 正解！" : "✕ 不正解 — 正答は " + keys[item.answer]}</strong><br>
              ${escapeHtml(item.explain)}
            </div>`;
          nextBtn.disabled = false;
        });
      });

      nextBtn.addEventListener("click", () => {
        idx++;
        renderQuestion();
      });
    }

    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        catBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        filterQuiz(btn.dataset.qcat);
      });
    });

    filterQuiz("all");

    // --- Glossary Search & Render ---
    const gGrid = $("#glossary-grid");
    const gInput = $("#glossary-filter-input");
    const gCount = $("#glossary-count-label");

    function renderGlossary(query) {
      if (!gGrid) return;
      const q = (query || "").trim().toLowerCase();
      const filtered = !q
        ? DATA.glossary
        : DATA.glossary.filter((g) =>
            `${g.term} ${g.en} ${g.cat} ${g.formula} ${g.def}`.toLowerCase().includes(q)
          );
      if (gCount) gCount.textContent = `${filtered.length} / ${DATA.glossary.length} 語を表示中`;
      gGrid.innerHTML = filtered.length
        ? filtered
            .map(
              (g) => `
          <article class="glossary-item">
            <div class="glossary-term-row">
              <h4 class="glossary-term">${escapeHtml(g.term)}</h4>
              <span class="glossary-cat">${escapeHtml(g.cat)}</span>
            </div>
            <div class="glossary-en">${escapeHtml(g.en)}</div>
            <div class="glossary-formula">${escapeHtml(g.formula)}</div>
            <p class="glossary-def">${escapeHtml(g.def)}</p>
          </article>`
            )
            .join("")
        : `<p style="color:var(--text-muted);grid-column:1/-1;">該当する熱工学用語が見つかりませんでした。</p>`;
    }

    if (gInput) {
      gInput.addEventListener("input", () => renderGlossary(gInput.value));
    }
    renderGlossary("");
  }

  /* ------------------------------------------------------------------------
     Explainer Video Theater & Inline Chapter Videos (All 18 HD Videos)
     ------------------------------------------------------------------------ */
  let selectTheaterVideoById = null;

  function initVideos() {
    const videos = DATA.videos || [];
    if (!videos.length) return;

    const OUTRO_AD_START_SEC = 23.2;
    const allVideoEls = new Set();

    function pauseOtherVideos(activeEl) {
      allVideoEls.forEach((el) => {
        if (el !== activeEl && !el.paused) {
          try { el.pause(); } catch (_) {}
        }
      });
    }

    function wireVideoStage(stageEl, videoEl, playCover, outroPill, endAd, replayBtn) {
      allVideoEls.add(videoEl);

      function startPlayback() {
        if (playCover) playCover.hidden = true;
        if (endAd) endAd.hidden = true;
        videoEl.controls = true;
        stageEl.classList.add("is-playing");
        pauseOtherVideos(videoEl);
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      }

      if (playCover) {
        playCover.addEventListener("click", startPlayback);
      }

      if (replayBtn) {
        replayBtn.addEventListener("click", () => {
          videoEl.currentTime = 0;
          startPlayback();
        });
      }

      videoEl.addEventListener("play", () => {
        if (playCover) playCover.hidden = true;
        if (endAd) endAd.hidden = true;
        stageEl.classList.add("is-playing");
        pauseOtherVideos(videoEl);
      });

      function syncOutroPill() {
        if (!outroPill) return;
        const inOutro = !videoEl.ended && videoEl.currentTime >= OUTRO_AD_START_SEC;
        outroPill.hidden = !inOutro;
      }

      videoEl.addEventListener("timeupdate", syncOutroPill);

      videoEl.addEventListener("seeking", () => {
        if (endAd && videoEl.currentTime < (videoEl.duration || 28) - 0.25) {
          endAd.hidden = true;
        }
        syncOutroPill();
      });

      videoEl.addEventListener("seeked", syncOutroPill);

      videoEl.addEventListener("ended", () => {
        if (outroPill) outroPill.hidden = true;
        if (endAd) endAd.hidden = false;
      });
    }

    // --- 1) Featured Video Theater (#videos) ---
    const theaterStage = $("#theater-stage");
    const theaterVideo = $("#theater-video");
    const theaterPlayCover = $("#theater-play-cover");
    const theaterOutroPill = $("#theater-outro-pill");
    const theaterEndAd = $("#theater-end-ad");
    const theaterReplayBtn = $("#theater-replay-btn");
    const theaterEndNextBtn = $("#theater-end-next-btn");
    const theaterDuration = $("#theater-duration");
    const theaterMetaTag = $("#theater-meta-tag");
    const theaterMetaFormula = $("#theater-meta-formula");
    const theaterMetaTitle = $("#theater-meta-title");
    const theaterMetaDesc = $("#theater-meta-desc");
    const theaterJumpChapter = $("#theater-jump-chapter");
    const theaterPrevBtn = $("#theater-prev-btn");
    const theaterNextBtn = $("#theater-next-btn");
    const theaterPlaylist = $("#theater-playlist");
    const theaterPlaylistCount = $("#theater-playlist-count");
    const theaterCatTabs = $$("#theater-cat-tabs .tab-btn");

    let activeFilter = "all";
    let filteredList = videos.slice();
    let currentVideoId = videos[0].id;

    if (theaterStage && theaterVideo) {
      wireVideoStage(theaterStage, theaterVideo, theaterPlayCover, theaterOutroPill, theaterEndAd, theaterReplayBtn);
    }

    function loadTheaterVideo(videoObj, autoPlay = false) {
      if (!videoObj || !theaterVideo) return;
      currentVideoId = videoObj.id;
      theaterVideo.pause();
      theaterVideo.poster = videoObj.poster;
      const srcEl = theaterVideo.querySelector("source");
      if (srcEl) srcEl.src = videoObj.src;
      theaterVideo.src = videoObj.src;
      theaterVideo.load();

      if (theaterDuration) theaterDuration.textContent = videoObj.duration;
      if (theaterMetaTag) {
        theaterMetaTag.textContent = `VIDEO ${videoObj.num} · ${videoObj.chapterLabel}`;
        theaterMetaTag.className = `card-tag ${videoObj.accent || ""}`.trim();
      }
      if (theaterMetaFormula) theaterMetaFormula.textContent = videoObj.formula;
      if (theaterMetaTitle) theaterMetaTitle.textContent = videoObj.title;
      if (theaterMetaDesc) theaterMetaDesc.textContent = videoObj.desc;
      if (theaterJumpChapter) {
        theaterJumpChapter.href = videoObj.sectionHref === "#videos" ? "#laws" : videoObj.sectionHref;
      }
      if (theaterOutroPill) theaterOutroPill.hidden = true;
      if (theaterEndAd) theaterEndAd.hidden = true;

      if (autoPlay) {
        if (theaterPlayCover) theaterPlayCover.hidden = true;
        theaterVideo.controls = true;
        theaterStage.classList.add("is-playing");
        pauseOtherVideos(theaterVideo);
        const pr = theaterVideo.play();
        if (pr && typeof pr.catch === "function") pr.catch(() => {});
      } else {
        if (theaterPlayCover) theaterPlayCover.hidden = false;
        theaterVideo.controls = false;
        theaterStage.classList.remove("is-playing");
      }

      if (theaterPlaylist) {
        $$(".playlist-item", theaterPlaylist).forEach((btn) => {
          btn.classList.toggle("is-active", btn.dataset.vid === currentVideoId);
        });
      }
    }

    function renderPlaylist() {
      if (!theaterPlaylist) return;
      filteredList = activeFilter === "all" ? videos.slice() : videos.filter((v) => v.chapter === activeFilter);
      if (theaterPlaylistCount) {
        theaterPlaylistCount.textContent =
          activeFilter === "all" ? `全 ${filteredList.length} 本のプレイリスト` : `絞り込み表示: ${filteredList.length} 本`;
      }
      theaterPlaylist.innerHTML = filteredList
        .map(
          (v) => `
          <button type="button" class="playlist-item ${v.id === currentVideoId ? "is-active" : ""}" data-vid="${escapeHtml(v.id)}" role="listitem">
            <span class="playlist-thumb">
              <img src="${escapeHtml(v.poster)}" alt="" loading="lazy" decoding="async" />
              <span class="playlist-thumb-num">${escapeHtml(v.num)}</span>
            </span>
            <span class="playlist-info">
              <span class="playlist-ch">${escapeHtml(v.chapterLabel)}</span>
              <span class="playlist-title">${escapeHtml(v.title)}</span>
            </span>
          </button>`
        )
        .join("");

      $$(".playlist-item", theaterPlaylist).forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = videos.find((v) => v.id === btn.dataset.vid);
          if (found) loadTheaterVideo(found, true);
        });
      });
    }

    function stepTheater(delta) {
      const idx = videos.findIndex((v) => v.id === currentVideoId);
      const nextIdx = (idx + delta + videos.length) % videos.length;
      if (activeFilter !== "all" && videos[nextIdx].chapter !== activeFilter) {
        activeFilter = "all";
        theaterCatTabs.forEach((b) => b.classList.toggle("is-active", b.dataset.vcat === "all"));
        renderPlaylist();
      }
      loadTheaterVideo(videos[nextIdx], true);
    }

    if (theaterPrevBtn) theaterPrevBtn.addEventListener("click", () => stepTheater(-1));
    if (theaterNextBtn) theaterNextBtn.addEventListener("click", () => stepTheater(1));
    if (theaterEndNextBtn) theaterEndNextBtn.addEventListener("click", () => stepTheater(1));

    theaterCatTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        theaterCatTabs.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeFilter = btn.dataset.vcat;
        renderPlaylist();
        if (filteredList.length && !filteredList.some((v) => v.id === currentVideoId)) {
          loadTheaterVideo(filteredList[0], false);
        }
      });
    });

    selectTheaterVideoById = (vid) => {
      const found = videos.find((v) => v.id === vid);
      if (!found) return;
      if (activeFilter !== "all" && found.chapter !== activeFilter) {
        activeFilter = "all";
        theaterCatTabs.forEach((b) => b.classList.toggle("is-active", b.dataset.vcat === "all"));
        renderPlaylist();
      }
      loadTheaterVideo(found, true);
    };

    renderPlaylist();
    loadTheaterVideo(videos[0], false);

    // --- 2) Inline Chapter Video Grids (Chapters 1 - 7) ---
    const chapterMeta = {
      ch1: { heading: "第1章 解説動画（全3本）", sub: "熱力学の4法則・エンタルピー・絶対温度 K をアニメーションで確認" },
      ch2: { heading: "第2章 解説動画（全2本）", sub: "等容・等圧・等温・断熱・ポリトロープの P-V / T-S 線図を比較" },
      ch3: { heading: "第3章 解説動画（全4本）", sub: "カルノー・オットー・ディーゼル・ブレイトン・ヒートポンプを徹底図解" },
      ch4: { heading: "第4章 解説動画（全3本）", sub: "熱伝導・対流境界層・プランク黒体放射を動くグラフで理解" },
      ch5: { heading: "第5章 解説動画（全2本）", sub: "向流 vs 並流の温度交差と CPU・EV・宇宙機の熱マネジメント" },
      ch6: { heading: "第6章 解説動画（全2本）", sub: "有限差分法 2D サーモグラフィで銅 vs ガラスやヒートシンクを解析" },
      ch7: { heading: "第7章 試験直前まとめ動画（1本）", sub: "演習クイズの前に全7章の最重要公式と4大引っかけを確認" }
    };

    $$(".chapter-videos[data-video-chapter]").forEach((slot) => {
      const chKey = slot.dataset.videoChapter;
      const list = videos.filter((v) => v.chapter === chKey);
      if (!list.length) return;
      const meta = chapterMeta[chKey] || { heading: "解説動画", sub: "" };
      const gridClass = list.length === 3 ? "video-grid is-3col" : list.length === 1 ? "video-grid is-1col" : "video-grid";

      slot.innerHTML = `
        <div class="chapter-videos-head">
          <h3 class="chapter-videos-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            <span>${escapeHtml(meta.heading)}</span>
          </h3>
          <span class="chapter-videos-sub">${escapeHtml(meta.sub)}</span>
        </div>
        <div class="${gridClass}">
          ${list
            .map(
              (v) => `
            <article class="video-card" id="video-card-${escapeHtml(v.id)}">
              <div class="video-stage">
                <video playsinline preload="none" poster="${escapeHtml(v.poster)}">
                  <source src="${escapeHtml(v.src)}" type="video/mp4" />
                </video>
                <button type="button" class="video-play-cover" aria-label="${escapeHtml(v.title)} を再生">
                  <span class="video-play-circle">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"></polygon></svg>
                  </span>
                </button>
                <span class="video-duration-badge">${escapeHtml(v.duration)}</span>
                <a class="video-outro-pill" href="https://hisator-notebook.com/" target="_blank" rel="sponsored noopener noreferrer" hidden>
                  <img src="./assets/hisator-logo.png" width="22" height="22" alt="" aria-hidden="true" />
                  <span>HisatorNotebook ↗</span>
                </a>
                <div class="video-end-ad" hidden>
                  <div class="video-end-ad-body">
                    <img class="video-end-ad-icon" src="./assets/hisator-logo.png" width="56" height="56" alt="HisatorNotebook" decoding="async" />
                    <div class="video-end-ad-copy">
                      <span class="video-end-ad-badge">PR · 広告</span>
                      <h4>HisatorNotebook</h4>
                      <p>マインドマップ・ノート・PDF・AI を 1 つのアプリに</p>
                    </div>
                  </div>
                  <div class="video-end-ad-actions">
                    <a class="video-end-ad-cta" href="https://hisator-notebook.com/" target="_blank" rel="sponsored noopener noreferrer">公式サイトへ ↗</a>
                    <button type="button" class="video-end-ad-replay">↻ もう一度見る</button>
                  </div>
                </div>
              </div>
              <div class="video-card-head">
                <span class="card-tag ${escapeHtml(v.accent || "")}">VIDEO ${escapeHtml(v.num)}</span>
                <span class="mono" style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(v.duration)} HD</span>
              </div>
              <h4>${escapeHtml(v.title)}</h4>
              <p class="video-card-desc">${escapeHtml(v.desc)}</p>
              <div class="video-card-formula">${escapeHtml(v.formula)}</div>
            </article>`
            )
            .join("")}
        </div>`;

      $$(".video-card", slot).forEach((card) => {
        const st = $(".video-stage", card);
        const vid = $("video", card);
        const cover = $(".video-play-cover", card);
        const pill = $(".video-outro-pill", card);
        const endAd = $(".video-end-ad", card);
        const replay = $(".video-end-ad-replay", card);
        if (st && vid) {
          wireVideoStage(st, vid, cover, pill, endAd, replay);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Global Quick Search Modal (Ctrl+K or /)
     ------------------------------------------------------------------------ */
  function initQuickSearch() {
    const openBtn = $("#quick-search-btn");
    const backdrop = $("#search-modal");
    const input = $("#modal-search-input");
    const results = $("#modal-search-results");
    const closeBtn = $("#modal-close-btn");
    if (!backdrop || !input || !results) return;

    const index = [
      { title: "解説動画シアター（全18本 HDアニメーション）", meta: "全7章のモーション解説動画・プレイリスト再生", href: "#videos" },
      { title: "第1章：熱力学の4つの法則とエネルギー保存", meta: "第0〜3法則・エンタルピー・エントロピー", href: "#laws" },
      { title: "第2章：理想気体と状態変化・P-V / T-S 線図ラボ", meta: "等容・等圧・等温・断熱・ポリトロープ変化", href: "#processes" },
      { title: "第3章：熱機関サイクルとヒートポンプ", meta: "カルノー・オットー・ディーゼル・ブレイトン・COP", href: "#cycles" },
      { title: "第4章：伝熱の3形態（伝導・対流・放射）", meta: "フーリエの法則・多層壁・ヌセルト数・プランク放射", href: "#heat-transfer" },
      { title: "第5章：熱交換器（向流 vs 並流）と実工学熱設計", meta: "LMTD・ε-NTU法・コンバインドサイクル・EV・宇宙機", href: "#heat-exchanger" },
      { title: "第6章：2D 非定常熱拡散 サーモグラフィ実験室", meta: "∂T/∂t = α∇²T・インタラクティブ描画シミュレーション", href: "#lab2d" },
      { title: "第7章：4択演習クイズ＆熱工学用語ミニ辞書", meta: "全20問演習・36語リファレンス", href: "#quiz-glossary" },
      ...(DATA.videos || []).map((v) => ({
        title: `▶ 動画 ${v.num}：${v.title}`,
        meta: `${v.chapterLabel} · ${v.formula}`,
        href: "#videos",
        videoId: v.id
      })),
      ...DATA.glossary.map((g) => ({
        title: `${g.term} (${g.en})`,
        meta: `${g.formula} — ${g.def.slice(0, 56)}…`,
        href: "#glossary",
        term: g.term
      }))
    ];

    function render(q) {
      const s = (q || "").trim().toLowerCase();
      const hits = (!s ? index.slice(0, 8) : index.filter((x) => `${x.title} ${x.meta}`.toLowerCase().includes(s))).slice(0, 14);
      results.innerHTML = hits.length
        ? hits
            .map(
              (h) => `
          <a class="search-result-item" href="${h.href}" data-term="${escapeHtml(h.term || "")}" data-vid="${escapeHtml(h.videoId || "")}">
            <div class="search-result-title">${escapeHtml(h.title)}</div>
            <div class="search-result-meta">${escapeHtml(h.meta)}</div>
          </a>`
            )
            .join("")
        : `<p style="padding:14px;font-size:0.86rem;color:var(--text-muted);">一致する項目がありません。</p>`;

      $$(".search-result-item", results).forEach((a) => {
        a.addEventListener("click", () => {
          const term = a.dataset.term;
          const vid = a.dataset.vid;
          if (vid && typeof selectTheaterVideoById === "function") {
            selectTheaterVideoById(vid);
          }
          if (term) {
            const gIn = $("#glossary-filter-input");
            if (gIn) {
              gIn.value = term;
              gIn.dispatchEvent(new Event("input"));
            }
          }
          close();
        });
      });
    }

    function open() {
      backdrop.hidden = false;
      input.value = "";
      render("");
      setTimeout(() => input.focus(), 20);
    }

    function close() {
      backdrop.hidden = true;
    }

    if (openBtn) openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    input.addEventListener("input", () => render(input.value));

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      } else if (e.key === "Escape" && !backdrop.hidden) {
        close();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Live Visitor Counter (来客数カウンター — Abacus API + JST Today + Personal)
     ------------------------------------------------------------------------ */
  function getJstDateKey() {
    try {
      const fmt = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      });
      return fmt.format(new Date()); // YYYY-MM-DD
    } catch (_) {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
  }

  function renderOdometer(num) {
    const odo = $("#vc-odometer");
    if (!odo) return;
    const digits = String(Math.max(1, Math.floor(num))).padStart(6, "0");
    let html = "";
    for (let i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 === 0) {
        html += `<span class="vc-sep">,</span>`;
      }
      html += `<span class="vc-digit">${digits[i]}</span>`;
    }
    odo.innerHTML = html;
  }

  function initVisitorCounter() {
    const headerCountEl = $("#header-visitor-count");
    const headerDot = $("#header-vc-dot");
    const todayEl = $("#vc-today-val");
    const personalEl = $("#vc-personal-val");
    const statusDot = $("#vc-status-dot");
    const statusNote = $("#vc-status-note");

    // 1) Personal browser visit count (once per session)
    let personalVisits = 1;
    try {
      const prev = parseInt(localStorage.getItem(PERSONAL_VISIT_STORAGE) || "0", 10);
      const validPrev = Number.isFinite(prev) && prev >= 0 ? prev : 0;
      const countedSession = sessionStorage.getItem(SESSION_VISIT_FLAG) === "1";
      personalVisits = countedSession ? Math.max(1, validPrev) : validPrev + 1;
      if (!countedSession) {
        localStorage.setItem(PERSONAL_VISIT_STORAGE, String(personalVisits));
        sessionStorage.setItem(SESSION_VISIT_FLAG, "1");
      }
    } catch (_) {
      personalVisits = 1;
    }
    if (personalEl) personalEl.textContent = `${personalVisits.toLocaleString("ja-JP")} 回`;

    // 2) Global cumulative + JST daily visitor counter via Abacus API
    const todayKey = `day-${getJstDateKey()}`;
    let lastDay = null;
    let cachedTotal = null;
    let cachedToday = null;
    try {
      lastDay = localStorage.getItem(VISITOR_DAY_STORAGE);
      const rawT = parseInt(localStorage.getItem(VISITOR_CACHE_TOTAL) || "", 10);
      const rawD = parseInt(localStorage.getItem(VISITOR_CACHE_TODAY) || "", 10);
      if (Number.isFinite(rawT) && rawT > 0) cachedTotal = rawT;
      if (Number.isFinite(rawD) && rawD > 0 && lastDay === todayKey) cachedToday = rawD;
    } catch (_) {}

    const isLocalHost =
      !/^https?:$/.test(window.location.protocol) ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const alreadyCountedToday = lastDay === todayKey;

    function updateDisplay(totalNum, todayNum, isLive, noteText) {
      const safeTotal = Math.max(1, Math.floor(totalNum));
      if (headerCountEl) headerCountEl.textContent = safeTotal.toLocaleString("ja-JP");
      renderOdometer(safeTotal);
      if (todayEl) {
        todayEl.textContent = todayNum != null ? `${Math.max(1, Math.floor(todayNum)).toLocaleString("ja-JP")} 名` : "—";
      }
      if (headerDot) headerDot.classList.toggle("is-fallback", !isLive);
      if (statusDot) statusDot.classList.toggle("is-fallback", !isLive);
      if (statusNote) statusNote.textContent = noteText;
    }

    function applyFallback() {
      const fallbackTotal = cachedTotal ? Math.max(cachedTotal, personalVisits) : personalVisits;
      updateDisplay(
        fallbackTotal,
        cachedToday || 1,
        false,
        isLocalHost ? "ローカル環境（公開後に全体集計）" : "ローカル記録モード（オフライン）"
      );
    }

    if (typeof window.fetch !== "function" || !/^https?:$/.test(window.location.protocol)) {
      applyFallback();
      return;
    }

    const action = isLocalHost || alreadyCountedToday ? "get" : "hit";

    async function fetchAbacusKey(key) {
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 7000) : 0;
      try {
        const url = `${VISITOR_API_BASE}/${action}/${VISITOR_NAMESPACE}/${key}`;
        let res = await fetch(url, { cache: "no-store", credentials: "omit", signal: controller ? controller.signal : undefined });
        if (res.status === 404 && action === "get" && !isLocalHost) {
          res = await fetch(`${VISITOR_API_BASE}/hit/${VISITOR_NAMESPACE}/${key}`, {
            cache: "no-store",
            credentials: "omit",
            signal: controller ? controller.signal : undefined
          });
        }
        if (!res.ok) return null;
        const json = await res.json();
        const val = Number(json.value !== undefined ? json.value : json.count);
        return Number.isFinite(val) && val >= 0 ? val : null;
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    Promise.all([fetchAbacusKey("total"), fetchAbacusKey(todayKey)])
      .then(([totalVal, todayVal]) => {
        if (totalVal === null) {
          applyFallback();
          return;
        }
        const dispTotal = Math.max(1, totalVal);
        const dispToday = todayVal !== null ? Math.max(1, todayVal) : null;
        updateDisplay(
          dispTotal,
          dispToday,
          true,
          isLocalHost ? "全体集計（ローカル閲覧は非加算）" : "全訪問者リアルタイム集計中"
        );
        try {
          localStorage.setItem(VISITOR_CACHE_TOTAL, String(dispTotal));
          if (dispToday !== null) localStorage.setItem(VISITOR_CACHE_TODAY, String(dispToday));
          if (action === "hit" && !alreadyCountedToday) {
            localStorage.setItem(VISITOR_DAY_STORAGE, todayKey);
          }
        } catch (_) {}
      })
      .catch(() => {
        applyFallback();
      });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initHeroCarnot();
    initVideos();
    initChapter1();
    initChapter2();
    initChapter3();
    initChapter4();
    initChapter5();
    initChapter6();
    initQuizAndGlossary();
    initQuickSearch();
    initVisitorCounter();
  });
})();

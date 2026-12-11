/* ==========================================================================
   熱工学アトラス (Thermal Engineering Atlas) — Curriculum, Constants, Quiz & Glossary
   ========================================================================== */

window.THERMAL_DATA = {
  /* ------------------------------------------------------------------------
     Chapter 1: Four Laws of Thermodynamics
     ------------------------------------------------------------------------ */
  laws: [
    {
      num: "第0法則",
      en: "Zeroth Law · Thermal Equilibrium",
      accent: "is-eq",
      title: "温度の定義と熱平衡の推移律",
      formula: "T_A = T_C かつ T_B = T_C  ⇒  T_A = T_B",
      unit: "SI単位: K (ケルビン)",
      summary:
        "物体Aと物体Cが熱平衡にあり、物体Bと物体Cも熱平衡にあるなら、AとBを接触させても正味の熱移動は起きず熱平衡にある。温度計による温度測定の物理的根拠",
      vars: [
        ["T", "絶対温度 [K]（T [K] = t [°C] + 273.15）"],
        ["熱平衡", "巨視的な熱の流れが止まり温度が一様になった状態"]
      ],
      example: "体温計（C）が体（A）と熱平衡になると、体温計の目盛りを介して別の基準（B）と温度を比較できる。"
    },
    {
      num: "第1法則",
      en: "First Law · Conservation of Energy",
      accent: "",
      title: "エネルギー保存則（熱と仕事の等価性）",
      formula: "dU = δQ − δW   /   ΔU = Q − W",
      unit: "SI単位: J (ジュール)",
      summary:
        "系に加えた熱量 Q は、系の内部エネルギー増加 ΔU と、系が外部へした仕事 W の和に等しい。開放系（定常流）ではエンタルピー h = u + Pv を用いて q − w_t = Δh + Δ(v²/2) + gΔz と書く",
      vars: [
        ["U", "内部エネルギー [J]（状態量・理想気体では温度のみの関数）"],
        ["Q", "系へ流入する熱量 [J]（経路関数・吸熱が正）"],
        ["W", "系が外部へなす仕事 [J]（経路関数・膨張仕事 ∫PdV が正）"]
      ],
      example: "入力エネルギーなしに永遠に仕事を生み出し続ける「第一種永久機関」は絶対に作れない。"
    },
    {
      num: "第2法則",
      en: "Second Law · Entropy & Direction",
      accent: "is-cold",
      title: "不可逆性とエントロピー増大の原理",
      formula: "dS ≥ δQ / T    （孤立系では ΔS_univ ≥ 0）",
      unit: "SI単位: J/K",
      summary:
        "熱は自然には高温から低温へしか移動せず（クラウジウスの表現）、単一の熱源から熱を受け取ってすべてを仕事に変える循環機関は作れない（トムソンの表現）。孤立系のエントロピーは可逆過程で不変、不可逆過程で必ず増大する",
      vars: [
        ["S", "エントロピー [J/K]（エネルギーの「質」や乱雑さの指標）"],
        ["η_C", "カルノー最大効率 1 − T_L / T_H（これを超える熱機関は不可）"]
      ],
      example: "海水の熱をそのまま動力に変えて走る船のような「第二種永久機関」は第1法則に反しないが第2法則が禁じる。"
    },
    {
      num: "第3法則",
      en: "Third Law · Absolute Zero",
      accent: "is-work",
      title: "絶対零度とエントロピーの基準（ネルンストの熱定理）",
      formula: "lim (T → 0 K) S = 0   （完全結晶）",
      unit: "絶対零度: 0 K = −273.15 °C",
      summary:
        "完全結晶のエントロピーは絶対零度（0 K）に近づくにつれてゼロへ収束する。有限回の操作でいかなる系も絶対零度に到達させることはできない",
      vars: [
        ["S(0 K)", "完全結晶では微視的状態数 W = 1 となり S = k_B ln 1 = 0"],
        ["到達不可能性", "温度が 0 K に近づくほど比熱が 0 に向かい冷却効率が極限まで低下"]
      ],
      example: "極低温物理（超伝導・希釈冷凍機）でも数ミリケルビンには迫れるが厳密な 0 K には到達しない。"
    }
  ],

  /* ------------------------------------------------------------------------
     Chapter 2: Ideal Gas State Changes Reference Table
     ------------------------------------------------------------------------ */
  processes: [
    {
      name: "等容変化（定積）",
      en: "Isochoric",
      n: "n = ±∞",
      law: "P / T = const (V = const)",
      work: "W = 0",
      heat: "Q = m c_v (T₂ − T₁)",
      du: "ΔU = Q",
      ds: "ΔS = m c_v ln(T₂/T₁)",
      note: "ピストンを固定した加熱・冷却。オットーサイクルの燃焼・排気過程。"
    },
    {
      name: "等圧変化（定圧）",
      en: "Isobaric",
      n: "n = 0",
      law: "V / T = const (P = const)",
      work: "W = P(V₂ − V₁) = mR(T₂ − T₁)",
      heat: "Q = m c_p (T₂ − T₁) = ΔH",
      du: "ΔU = m c_v (T₂ − T₁)",
      ds: "ΔS = m c_p ln(T₂/T₁)",
      note: "大気圧下の加熱やボイラ・ガスタービン燃焼器・ディーゼル噴射燃焼。"
    },
    {
      name: "等温変化",
      en: "Isothermal",
      n: "n = 1",
      law: "P V = const (T = const)",
      work: "W = mRT ln(V₂/V₁)",
      heat: "Q = W",
      du: "ΔU = 0",
      ds: "ΔS = mR ln(V₂/V₁)",
      note: "理想気体では内部エネルギー不変。カルノーサイクルの吸熱・放熱過程。"
    },
    {
      name: "可逆断熱変化（等エントロピー）",
      en: "Adiabatic / Isentropic",
      n: "n = κ = c_p/c_v",
      law: "P V^κ = const",
      work: "W = (P₁V₁ − P₂V₂)/(κ − 1)",
      heat: "Q = 0",
      du: "ΔU = −W",
      ds: "ΔS = 0",
      note: "熱の出入りなし。理想圧縮機・タービン・カルノー/オットーの圧縮・膨張。"
    },
    {
      name: "ポリトロープ変化",
      en: "Polytropic",
      n: "任意の実数 n",
      law: "P V^n = const",
      work: "W = (P₁V₁ − P₂V₂)/(n − 1)",
      heat: "Q = m c_v (n − κ)/(n − 1)·ΔT",
      du: "ΔU = m c_v (T₂ − T₁)",
      ds: "ΔS = m c_v (n − κ)/(n − 1) ln(T₂/T₁)",
      note: "実機の冷却付き圧縮機や非断熱膨張を統一的に記述する一般式。"
    }
  ],

  /* ------------------------------------------------------------------------
     Chapter 3: Thermodynamic Cycles
     ------------------------------------------------------------------------ */
  cycles: {
    carnot: {
      id: "carnot",
      name: "カルノーサイクル",
      en: "Carnot Cycle",
      badge: "理論上限モデル",
      processes: "1→2 等温膨張(吸熱) / 2→3 断熱膨張 / 3→4 等温圧縮(放熱) / 4→1 断熱圧縮",
      formula: "η_Carnot = 1 − T_L / T_H",
      realApp: "すべての実在熱機関の効率上限を与える理想基準。T-S線図では美しい長方形になる。",
      insight: "高温熱源 T_H を高く、低温熱源 T_L を低くするほど理論効率は上昇する。作動流体（空気・水蒸気など）の種類に依存しないのが熱力学第2法則の帰結"
    },
    otto: {
      id: "otto",
      name: "オットーサイクル",
      en: "Otto Cycle (ガソリン機関)",
      badge: "火花点火・定積燃焼",
      processes: "1→2 断熱圧縮 / 2→3 等容加熱 / 3→4 断熱膨張 / 4→1 等容放熱",
      formula: "η_Otto = 1 − 1 / r^(κ − 1)",
      realApp: "ガソリンエンジン自動車・ハイブリッド車（アトキンソン/ミラー変形含む）の理論モデル。",
      insight: "圧縮比 r = V₁/V₂ を上げるほど効率は高まるが、実機では混合気の異常自己着火（ノッキング）が圧縮比の上限（通常 r ≈ 10〜14）を決める"
    },
    diesel: {
      id: "diesel",
      name: "ディーゼルサイクル",
      en: "Diesel Cycle (圧縮着火)",
      badge: "高圧縮・定圧燃焼",
      processes: "1→2 断熱圧縮 / 2→3 等圧加熱 / 3→4 断熱膨張 / 4→1 等容放熱",
      formula: "η_Diesel = 1 − (1 / r^(κ − 1)) · (σ^κ − 1) / [κ(σ − 1)]",
      realApp: "大型トラック・船舶主機・非常用発電機など高効率・大トルクが求められる機関。",
      insight: "空気だけを圧縮してから燃料を噴射するためノッキングが起きにくく、圧縮比 r = 15〜22 まで高められる。同じ圧縮比ならオットーより効率はやや低いが、実機では高圧縮比により実効率が高い"
    },
    brayton: {
      id: "brayton",
      name: "ブレイトンサイクル",
      en: "Brayton Cycle (ガスタービン)",
      badge: "定圧燃焼・連続流",
      processes: "1→2 断熱圧縮(圧縮機) / 2→3 等圧加熱(燃焼器) / 3→4 断熱膨張(タービン) / 4→1 等圧放熱",
      formula: "η_Brayton = 1 − 1 / r_p^((κ − 1)/κ)",
      realApp: "ジェットエンジン（航空機）・コンバインドサイクル火力発電（排熱をランキンサイクルへ供給）。",
      insight: "圧力比 r_p = P₂/P₁ が大きいほど理論効率は向上する。高温の排ガスエネルギーを蒸気タービンで再回収するコンバインドサイクル発電では熱効率 60% 超を達成する"
    },
    heatpump: {
      id: "heatpump",
      name: "冷凍サイクル / ヒートポンプ",
      en: "Reverse Carnot · Heat Pump",
      badge: "逆サイクル・熱移動",
      processes: "蒸発器(低温吸熱 Q_L) → 圧縮機(仕事入力 W) → 凝縮器(高温放熱 Q_H) → 膨張弁",
      formula: "COP_H = T_H / (T_H − T_L)   |   COP_C = T_L / (T_H − T_L)",
      realApp: "エアコン・エコキュート（CO₂冷媒）・冷蔵庫・データセンター冷却チラー。",
      insight: "電気ヒータは投入電力の最大100%（COP=1）しか熱にできないが、ヒートポンプは外気から熱を汲み上げるため、投入電力の数倍の熱量（実機 COP = 3〜6）を運べる。温度差 (T_H − T_L) が小さいほど COP は大きく上がる"
    }
  },

  /* ------------------------------------------------------------------------
     Chapter 4: Materials & Dimensionless Numbers
     ------------------------------------------------------------------------ */
  materials: [
    { id: "copper", name: "純銅 (Cu)", lambda: 398, alpha: 116, rho: 8960, cp: 385, color: "#c96f43", note: "ヒートパイプ・CPUベースプレート" },
    { id: "aluminum", name: "アルミニウム (Al)", lambda: 237, alpha: 97, rho: 2700, cp: 897, color: "#8fa2b2", note: "ヒートシンク・自動車ラジエーター" },
    { id: "steel", name: "炭素鋼 (Fe-C)", lambda: 52, alpha: 14.5, rho: 7850, cp: 465, color: "#6c7682", note: "ボイラ伝熱管・構造部材" },
    { id: "concrete", name: "コンクリート", lambda: 1.6, alpha: 0.78, rho: 2300, cp: 880, color: "#9c9489", note: "建築躯体（蓄熱性が大きい）" },
    { id: "glass", name: "ソーダガラス", lambda: 1.0, alpha: 0.50, rho: 2500, cp: 800, color: "#6ea4b8", note: "窓ガラス（単板は断熱性が低い）" },
    { id: "wood", name: "木材（スギ・乾燥）", lambda: 0.12, alpha: 0.14, rho: 450, cp: 1600, color: "#b68553", note: "金属の1/3000の熱伝導率" },
    { id: "glasswool", name: "グラスウール断熱材", lambda: 0.038, alpha: 0.85, rho: 24, cp: 840, color: "#d8b467", note: "静止空気を閉じ込めた住宅断熱材" },
    { id: "eps", name: "発泡ポリスチレン (EPS)", lambda: 0.034, alpha: 0.90, rho: 25, cp: 1300, color: "#d7d2c9", note: "保冷箱・外張り断熱ボード" },
    { id: "air", name: "静止空気層 (20°C)", lambda: 0.026, alpha: 21.5, rho: 1.2, cp: 1005, color: "#9ac5e0", note: "複層ガラスの断熱原理（対流を抑止）" }
  ],

  dimensionless: [
    {
      symbol: "Re",
      name: "レイノルズ数",
      en: "Reynolds Number",
      formula: "Re = ρ v L / μ = v L / ν",
      ratio: "慣性力 / 粘性力",
      meaning: "流れが滑らかな「層流」か、渦を伴う「乱流」かを判定する指標。円管内流では Re ≈ 2,300 以上で乱流遷移し、対流熱伝達が大幅に増える"
    },
    {
      symbol: "Pr",
      name: "プラントル数",
      en: "Prandtl Number",
      formula: "Pr = ν / α = μ c_p / λ",
      ratio: "運動量拡散率 / 熱拡散率",
      meaning: "流体固有の物性比で、速度境界層と温度境界層の厚さの比を決める。空気 Pr ≈ 0.71、水 Pr ≈ 7、エンジン油 Pr ≈ 100〜1000、液体金属 Pr ≪ 0.1"
    },
    {
      symbol: "Nu",
      name: "ヌセルト数",
      en: "Nusselt Number",
      formula: "Nu = h L / λ_f",
      ratio: "対流熱伝達 / 流体熱伝導",
      meaning: "対流熱伝達率 h を無次元化した数。強制対流では Nu = f(Re, Pr)（例：管内乱流 Dittus-Boelter 式 Nu = 0.023 Re^0.8 Pr^0.4）として整理される"
    },
    {
      symbol: "Gr / Ra",
      name: "グラスホフ数・レイリー数",
      en: "Grashof / Rayleigh",
      formula: "Gr = g β ΔT L³ / ν² ,  Ra = Gr · Pr",
      ratio: "浮力 / 粘性力",
      meaning: "ファンやポンプを使わない「自然対流（自由対流）」の強さを表す。温められた流体が軽くなって上昇する浮力駆動の放熱設計で使う"
    },
    {
      symbol: "Bi",
      name: "ビオ数",
      en: "Biot Number",
      formula: "Bi = h L_c / λ_s",
      ratio: "固体内部の熱抵抗 / 表面対流の熱抵抗",
      meaning: "非定常加熱・冷却で物体内部の温度分布を無視できるかの判定基準。Bi < 0.1 なら物体内部を均一温度とみなす「集中熱容量法」が使える"
    },
    {
      symbol: "Fo",
      name: "フーリエ数",
      en: "Fourier Number",
      formula: "Fo = α t / L_c²",
      ratio: "熱伝導による拡散速度 / 蓄熱速度",
      meaning: "非定常熱伝導の「無次元時間」。厚み L が2倍になると同じ温度変化に達する時間は 2² = 4倍かかるという拡散スケーリング則を示す"
    }
  ],

  /* ------------------------------------------------------------------------
     Chapter 5: Real-World Thermal Engineering Applications
     ------------------------------------------------------------------------ */
  applications: [
    {
      tag: "POWER GENERATION",
      accent: "",
      title: "コンバインドサイクル発電（GTCC）",
      metric: "熱効率 62〜64%（LHV）",
      desc: "1,600°C級のガスタービン（ブレイトンサイクル）で発電した後、600°Cの排ガスで蒸気を作り蒸気タービン（ランキンサイクル）を回す二段構えのエネルギー変換。単体サイクルのカルノー限界を「高温入口＋排熱カスケード利用」で突破する"
    },
    {
      tag: "ELECTRONICS COOLING",
      accent: "is-cold",
      title: "CPU・AIチップの熱設計（TDP 100〜1,000W）",
      metric: "熱抵抗 θ_ja < 0.15 K/W",
      desc: "ダイ発熱 → TIM（サーマルグリス）→ ヒートスプレッダ → ベイパーチャンバー（相変化潜熱輸送）→ アルミフィン群（拡大伝熱面）→ 強制対流または液冷ラジエーターへと、直列熱抵抗を最小化する設計技術"
    },
    {
      tag: "ELECTRIC VEHICLES",
      accent: "is-eq",
      title: "EVバッテリー統合熱マネジメント",
      metric: "適正温度域 20〜35°C",
      desc: "リチウムイオン電池は低温で内部抵抗が増大して航続距離が落ち、高温で劣化や熱暴走リスクが高まる。ヒートポンプと冷却プレートを組み合わせ、モーター・インバータの廃熱を冬季の暖房や電池予熱へ再利用する"
    },
    {
      tag: "SPACE THERMAL CONTROL",
      accent: "is-work",
      title: "宇宙機・人工衛星の放射熱制御",
      metric: "宇宙背景 2.7 K / 太陽光 1,361 W/m²",
      desc: "真空の宇宙空間では対流伝熱がなく、外部との熱交換は「熱放射（ステファン・ボルツマン則）」のみ。多層断熱材（MLI）や、太陽光吸収率 α_s と赤外放射率 ε の比（α_s/ε）を調整した放熱ラジエーターで機器温度を守る"
    }
  ],

  /* ------------------------------------------------------------------------
     Chapter 7: Interactive Quiz (20 Questions across 4 Categories)
     ------------------------------------------------------------------------ */
  quiz: [
    {
      cat: "laws",
      catLabel: "熱力学の法則",
      q: "密閉シリンダー内の理想気体に 600 J の熱を加えたところ、気体がピストンを押して外部に 250 J の仕事をした。このとき内部エネルギー変化 ΔU はいくらか？",
      options: ["+850 J", "+350 J", "−350 J", "+250 J"],
      answer: 1,
      explain: "熱力学第1法則 ΔU = Q − W に Q = +600 J（吸熱）、W = +250 J（外部への仕事）を代入すると、ΔU = 600 − 250 = +350 J"
    },
    {
      cat: "laws",
      catLabel: "熱力学の法則",
      q: "次の物理量のうち、「状態量（経路によらず始状態と終状態だけで決まる量）」ではないものはどれか？",
      options: ["内部エネルギー U", "エンタルピー H", "エントロピー S", "仕事 W"],
      answer: 3,
      explain: "U・H・S・P・V・T は状態量だが、熱量 Q と仕事 W は変化の経路（P-V線図上）に依存する「経路関数」"
    },
    {
      cat: "laws",
      catLabel: "熱力学の法則",
      q: "理想気体の定圧比熱 c_p、定容比熱 c_v、気体定数 R の間に成り立つ「マイヤーの関係式」として正しいものはどれか？",
      options: ["c_p + c_v = R", "c_p − c_v = R", "c_p / c_v = R", "c_p · c_v = R"],
      answer: 1,
      explain: "等圧加熱では温度上昇による内部エネルギー増加（c_v ΔT）に加えて膨張仕事（PΔv = RΔT）が必要なため、常に c_p = c_v + R、すなわち c_p − c_v = R が成り立つ"
    },
    {
      cat: "laws",
      catLabel: "熱力学の法則",
      q: "熱力学第2法則の表現として誤っているものはどれか？",
      options: [
        "熱は外部からの仕事なしに低温物体から高温物体へ自発的に移動しない",
        "単一熱源から熱を奪い、ほかに何の変化も残さず100%仕事に変える循環機関は作れない",
        "孤立系で起こる不可逆過程ではエントロピーが必ず減少する",
        "任意の2熱源間で働く熱機関の最高効率はカルノー効率である"
      ],
      answer: 2,
      explain: "孤立系のエントロピーは不可逆過程では必ず「増大」する（ΔS_univ > 0）。可逆過程では ΔS_univ = 0 で、減少することはない"
    },
    {
      cat: "laws",
      catLabel: "熱力学の法則",
      q: "開放系（定常流のボイラやタービン）のエネルギー収支で主役となる状態量「エンタルピー H」の定義式はどれか？",
      options: ["H = U − PV", "H = U + PV", "H = U − TS", "H = Q / T"],
      answer: 1,
      explain: "エンタルピーは H = U + PV で定義される。流体を検査体積に押し込む・押し出す流動仕事 PV を内部エネルギー U に合算することで、定常流エネルギー式が簡潔に書ける"
    },
    {
      cat: "cycles",
      catLabel: "状態変化・サイクル",
      q: "高温熱源 T_H = 600 K、低温熱源 T_L = 300 K の間で動作するカルノー熱機関の理論熱効率 η_C はいくらか？",
      options: ["25%", "50%", "66.7%", "75%"],
      answer: 1,
      explain: "カルノー効率は絶対温度（ケルビン）で計算する：η_C = 1 − T_L / T_H = 1 − 300 / 600 = 0.50 = 50%。摂氏温度（°C）のまま代入しない"
    },
    {
      cat: "cycles",
      catLabel: "状態変化・サイクル",
      q: "理想気体を「等温膨張」させるとき、系の内部エネルギー変化 ΔU と外部への仕事 W・吸熱量 Q の関係はどうなるか？",
      options: ["ΔU = 0、Q = W > 0", "ΔU > 0、Q = 0", "ΔU = −W、Q = 0", "W = 0、Q = ΔU"],
      answer: 0,
      explain: "理想気体の内部エネルギー U は温度のみの関数なので等温変化では ΔU = 0。第1法則 ΔU = Q − W より Q = W となり、吸収した熱がそのまま膨張仕事になる"
    },
    {
      cat: "cycles",
      catLabel: "状態変化・サイクル",
      q: "圧縮比 r = 8、比熱比 κ = 1.4 の理想オットーサイクル（ガソリン機関モデル）の理論熱効率に最も近い値はどれか？（8^0.4 ≈ 2.30）",
      options: ["32.5%", "43.5%", "56.5%", "72.0%"],
      answer: 2,
      explain: "η_Otto = 1 − 1 / r^(κ−1) = 1 − 1 / 8^0.4 ≈ 1 − 1 / 2.30 ≈ 1 − 0.435 = 0.565（約 56.5%）"
    },
    {
      cat: "cycles",
      catLabel: "状態変化・サイクル",
      q: "室温 27°C (300 K) を保つために外気 −3°C (270 K) から熱を汲み上げる理想カルノーヒートポンプの暖房成績係数 COP_H はいくらか？",
      options: ["1.0", "5.0", "9.0", "10.0"],
      answer: 3,
      explain: "暖房ヒートポンプの理論最大値は COP_H = T_H / (T_H − T_L) = 300 / (300 − 270) = 300 / 30 = 10.0。投入した仕事の10倍の熱を室内に供給できる計算（実機では不可逆損失により COP 3〜6 程度）"
    },
    {
      cat: "cycles",
      catLabel: "状態変化・サイクル",
      q: "P-V 線図上の同じ点から膨張を始めるとき、「等温変化曲線 (PV = const)」と「断熱変化曲線 (PV^κ = const, κ > 1)」の傾きが急なのはどちらか？",
      options: ["等温変化のほうが急", "断熱変化のほうが急", "常に同じ傾き", "気体の分子量によって逆転する"],
      answer: 1,
      explain: "等温変化の傾きは dP/dV = −P/V、断熱変化の傾きは dP/dV = −κ(P/V)。常に κ > 1 なので、断熱変化のほうが圧力が急激に低下する（温度も低下するため）"
    },
    {
      cat: "cycles",
      catLabel: "状態変化・サイクル",
      q: "コンバインドサイクル火力発電が従来の汽力発電（ランキンサイクル単独）より大幅に高い熱効率（60%超）を達成できる最大の理由は？",
      options: [
        "高温のガスタービン（ブレイトン）の排熱を蒸気タービン（ランキン）の熱源にカスケード利用するため",
        "カルノーの定理を破ってエントロピーを減少させるため",
        "冷却水を絶対零度付近まで冷やすため",
        "燃焼を完全に等温過程で行うため"
      ],
      answer: 0,
      explain: "ガスタービンの 1,600°C 級の高い最高温度と、蒸気タービンの 30°C 級の低い復水器温度を組み合わせることで、システム全体の平均吸熱温度を高め平均放熱温度を下げ、カルノー限界に近づける"
    },
    {
      cat: "heat-transfer",
      catLabel: "伝熱工学",
      q: "厚さ L = 0.05 m、熱伝導率 λ = 0.04 W/(m·K) の断熱壁の両面に 20 K の温度差があるとき、定常1次元熱伝導による熱流束 q はいくらか？",
      options: ["1.6 W/m²", "16 W/m²", "40 W/m²", "160 W/m²"],
      answer: 1,
      explain: "フーリエの法則 q = λ · ΔT / L = 0.04 × 20 / 0.05 = 0.80 / 0.05 = 16 W/m²"
    },
    {
      cat: "heat-transfer",
      catLabel: "伝熱工学",
      q: "黒体の絶対温度 T を 2 倍にすると、ステファン・ボルツマンの法則による単位面積あたりの全放射発散度 E = σ T⁴ は何倍になるか？",
      options: ["2倍", "4倍", "8倍", "16倍"],
      answer: 3,
      explain: "熱放射エネルギーは絶対温度の 4 乗に比例するため、温度が 2 倍になると 2⁴ = 16 倍になる。高温炉や宇宙機では放射伝熱が支配的になる理由"
    },
    {
      cat: "heat-transfer",
      catLabel: "伝熱工学",
      q: "ウィーンの変位則 λ_max · T = 2898 μm·K によると、表面温度約 310 K（約 37°C）の人体が最も強く放射する電磁波の波長域はどれか？",
      options: ["紫外線（約 0.3 μm）", "可視光（約 0.5 μm）", "遠赤外線（約 9.3 μm）", "マイクロ波（約 10 mm）"],
      answer: 2,
      explain: "λ_max ≈ 2898 / 310 ≈ 9.35 μm の遠赤外線領域。サーモグラフィカメラはこの 8〜14 μm 帯の赤外放射を検出して、非接触で体温や異常発熱を可視化する"
    },
    {
      cat: "heat-transfer",
      catLabel: "伝熱工学",
      q: "強制対流熱伝達において、流体固有の「運動量拡散率 ν と熱拡散率 α の比」を表す無次元数はどれか？",
      options: ["レイノルズ数 Re", "プラントル数 Pr", "ヌセルト数 Nu", "ビオ数 Bi"],
      answer: 1,
      explain: "Pr = ν / α = μ c_p / λ はプラントル数と呼ばれ、速度境界層と温度境界層の相対的な厚みを決める"
    },
    {
      cat: "heat-transfer",
      catLabel: "伝熱工学",
      q: "住宅の複層ガラス（ペアガラス）が単板ガラスよりはるかに高い断熱性能を持つ主な物理的理由は？",
      options: [
        "ガラスの厚みが2倍になり熱容量が増えるため",
        "2枚のガラス間に閉じ込めた薄い静止空気（またはアルゴンガス）層の熱伝導率が極めて低く、対流も抑えられるため",
        "空気の熱伝導率がガラスより高いため",
        "光速で熱が反射し消滅するため"
      ],
      answer: 1,
      explain: "ガラスの熱伝導率 λ ≈ 1.0 W/(m·K) に対し、静止空気は λ ≈ 0.026 W/(m·K) で約 1/40。隙間を適切（約 12〜16 mm）にして自然対流を抑えることで大きな熱抵抗を作る"
    },
    {
      cat: "design",
      catLabel: "熱交換器・実務設計",
      q: "同じ入口温度・流量・伝熱面積 UA の条件下で、「向流（対向流）熱交換器」が「並流熱交換器」より常に優れた熱交換性能を示す特徴はどれか？",
      options: [
        "向流では低温流体の出口温度が高温流体の出口温度を上回る（温度交差）ことが可能",
        "並流では高温流体の温度が上昇してしまう",
        "向流では圧力損失が必ずゼロになる",
        "並流は液体にしか使えない"
      ],
      answer: 0,
      explain: "並流では両流体が出口に向かって同じ中間温度に漸近するため T_c,out < T_h,out が限界だが、向流では全長にわたって温度差を均一に保てるため T_c,out > T_h,out を実現でき、対数平均温度差 LMTD も常に大きくなる"
    },
    {
      cat: "design",
      catLabel: "熱交換器・実務設計",
      q: "電子機器のヒートシンクに多数の薄いアルミ「フィン（拡大伝熱面）」を取り付ける直接的な目的はどれか？",
      options: [
        "アルミの熱伝導率を銅より高くするため",
        "空気側の低い対流熱伝達率 h を補うために伝熱面積 A を大幅に増やし、対流熱抵抗 1/(hA) を下げるため",
        "CPU内部の発熱量そのものを減らすため",
        "宇宙空間での放射率を 0 にするため"
      ],
      answer: 1,
      explain: "空気の対流熱伝達率 h（10〜100 W/(m²·K)）は金属の熱伝導に比べてボトルネックになりやすいため、フィンで表面積 A を稼いで熱抵抗 R_conv = 1/(hA) を大きく低減する"
    },
    {
      cat: "design",
      catLabel: "熱交換器・実務設計",
      q: "多層壁の総括熱抵抗 R_total = 1/h₁ + L₁/λ₁ + L₂/λ₂ + 1/h₂ において、断熱性能を最も効率よく改善する方針は？",
      options: [
        "最も熱抵抗が小さい層（例：金属板）を少し厚くする",
        "すでに最も大きな熱抵抗を持つ断熱材層をさらに厚くする、またはより λ の小さい材料を使う",
        "金属層の厚さを半分にする",
        "壁の面積を2倍にする"
      ],
      answer: 1,
      explain: "直列熱抵抗は電気回路の直列抵抗と同じく足し算で決まる。金属板（L/λ ≈ 0.0001）を変えても総抵抗はほぼ変わらないが、λ が小さい断熱層（L/λ ≈ 2.5）を増やすと総熱抵抗が直接増え、熱損失が大きく減る"
    },
    {
      cat: "design",
      catLabel: "熱交換器・実務設計",
      q: "非定常熱伝導で、厚さ L のスラブ内部が一定の温度変化に達するのにかかる特性時間 τ は、熱拡散率 α と厚さ L を用いてどのようにスケールするか？",
      options: ["τ ∝ L / α", "τ ∝ L² / α", "τ ∝ α / L²", "τ ∝ √L / α"],
      answer: 1,
      explain: "フーリエ数 Fo = α t / L² が一定となるスケーリングより、熱拡散時間は厚さの「2乗」に比例する（τ ∼ L²/α）。肉の厚さが2倍になると中心まで火が通る時間は約4倍"
    }
  ],

  /* ------------------------------------------------------------------------
     Chapter 7: Searchable Glossary (36 Terms)
     ------------------------------------------------------------------------ */
  glossary: [
    { term: "内部エネルギー", en: "Internal Energy", cat: "熱力学基礎", formula: "U [J],  du = c_v dT (理想気体)", def: "系を構成する分子の熱運動エネルギーと分子間ポテンシャルエネルギーの総和。状態量であり、理想気体では温度のみの関数。" },
    { term: "エンタルピー", en: "Enthalpy", cat: "熱力学基礎", formula: "H = U + PV [J],  dh = c_p dT", def: "内部エネルギーに流動仕事 PV を加えた状態量。定圧変化での吸熱量および開放定常流（タービン・ボイラ・ノズル）のエネルギー解析の主役。" },
    { term: "エントロピー", en: "Entropy", cat: "熱力学基礎", formula: "dS = δQ_rev / T [J/K]", def: "エネルギーの散逸・不可逆性の度合いを表す状態量。熱力学第2法則により孤立系では常に ΔS ≥ 0。ボルツマンの式 S = k_B ln W と結びつく" },
    { term: "エクセルギー（有効エネルギー）", en: "Exergy", cat: "熱力学基礎", formula: "E_x = (H − H₀) − T₀(S − S₀)", def: "環境状態（T₀, P₀）との平衡に至るまでに取り出せる最大理論仕事。エネルギーの「量」だけでなく「質」を評価する" },
    { term: "比熱（定圧・定容）", en: "Specific Heat", cat: "熱力学基礎", formula: "c_p = (∂h/∂T)_p ,  c_v = (∂u/∂T)_v", def: "単位質量の物質の温度を 1 K 上げるのに必要な熱量 [J/(kg·K)]。理想気体では常に c_p − c_v = R。" },
    { term: "比熱比（断熱指数）", en: "Heat Capacity Ratio", cat: "熱力学基礎", formula: "κ = γ = c_p / c_v", def: "定圧比熱と定容比熱の比。単原子分子（He, Ar）で 1.67、二原子分子（空気・N₂・O₂）で 1.40、多原子分子（CO₂・水蒸気）で 1.28〜1.33。" },
    { term: "理想気体の状態方程式", en: "Ideal Gas Law", cat: "状態変化", formula: "PV = mRT = n R_u T", def: "低圧・高温領域の気体が従う基本関係式。普遍気体定数 R_u = 8.3145 J/(mol·K)、乾燥空気の比気体定数 R = 287.0 J/(kg·K)。" },
    { term: "準静的過程", en: "Quasi-static Process", cat: "状態変化", formula: "δW = P dV", def: "系が常に熱力学的平衡の極近傍を保ちながら無限にゆっくり進む理想過程。P-V線図上に連続曲線として描くことができる。" },
    { term: "可逆・不可逆過程", en: "Reversible / Irreversible", cat: "状態変化", formula: "ΔS_univ = 0 (可逆) / > 0 (不可逆)", def: "摩擦・有限温度差の熱移動・自由膨張・混合があると不可逆となり、エントロピー生成 S_gen > 0 が生じて有効仕事（エクセルギー）が失われる" },
    { term: "ポリトロープ変化", en: "Polytropic Process", cat: "状態変化", formula: "P V^n = const", def: "ポリトロープ指数 n を変えることで等圧(0)・等温(1)・断熱(κ)・等容(±∞)をすべて包含する一般的な状態変化モデル。" },
    { term: "ポアソンの式", en: "Poisson's Equation", cat: "状態変化", formula: "P V^κ = const,  T V^(κ−1) = const", def: "理想気体の可逆断熱変化（等エントロピー変化）における圧力・体積・温度の関係式。" },
    { term: "P-V 線図（インジケータ線図）", en: "P-V Diagram", cat: "状態変化", formula: "W = ∮ P dV", def: "横軸に体積 V、縦軸に圧力 P をとった線図。時計回りの閉ループの面積が1サイクルの正味仕事（動力）を表す。" },
    { term: "T-S 線図", en: "T-S Diagram", cat: "状態変化", formula: "Q = ∮ T dS", def: "横軸にエントロピー S、縦軸に絶対温度 T をとった線図。可逆過程の曲線下面積が授受する熱量を表し、カルノーサイクルは長方形になる。" },
    { term: "カルノーサイクル", en: "Carnot Cycle", cat: "熱機関サイクル", formula: "η_C = 1 − T_L / T_H", def: "2つの等温過程と2つの可逆断熱過程からなる理想熱機関。2熱源温度だけで決まる理論最大熱効率を与える。" },
    { term: "オットーサイクル", en: "Otto Cycle", cat: "熱機関サイクル", formula: "η = 1 − 1 / r^(κ−1)", def: "定積加熱を特徴とする火花点火（ガソリン）エンジンの標準空気サイクル。圧縮比 r が効率を支配する。" },
    { term: "ディーゼルサイクル", en: "Diesel Cycle", cat: "熱機関サイクル", formula: "η = 1 − r^(1−κ)(σ^κ−1)/[κ(σ−1)]", def: "高圧縮空気への燃料噴射による定圧燃焼をモデル化したサイクル。締切比 σ = V₃/V₂ が小さいほど高効率。" },
    { term: "ブレイトンサイクル", en: "Brayton Cycle", cat: "熱機関サイクル", formula: "η = 1 − 1 / r_p^((κ−1)/κ)", def: "圧縮機・定圧燃焼器・タービンからなるガスタービンおよびジェットエンジンの基本サイクル。" },
    { term: "ランキンサイクル", en: "Rankine Cycle", cat: "熱機関サイクル", formula: "η = (w_t − w_p) / q_in", def: "水の蒸発・凝縮（相変化）を利用する蒸気タービン発電所の基本サイクル。再熱・再生により効率を高める。" },
    { term: "成績係数（COP）", en: "Coefficient of Performance", cat: "熱機関サイクル", formula: "COP_C = Q_L / W ,  COP_H = Q_H / W", def: "冷凍機やヒートポンプの性能指標。投入仕事 W の何倍の熱量を移動できたかを表し、常に COP_H = COP_C + 1。" },
    { term: "潜熱・顕熱", en: "Latent & Sensible Heat", cat: "相変化", formula: "Q_sens = m c ΔT ,  Q_lat = m L", def: "顕熱は温度変化を伴う熱、潜熱は温度一定の相変化（融解・蒸発）に費やされる熱。水の蒸発潜熱（2,257 kJ/kg @100°C）は大きく、ヒートパイプ等に活用される" },
    { term: "フーリエの法則", en: "Fourier's Law", cat: "伝熱工学", formula: "q = −λ (dT / dx) [W/m²]", def: "熱伝導の基本法則。熱流束は温度勾配に比例し、高温から低温方向（負号）へ流れる。比例定数 λ が熱伝導率。" },
    { term: "熱伝導率 λ（k）", en: "Thermal Conductivity", cat: "伝熱工学", formula: "単位: W/(m·K)", def: "物質の熱の伝えやすさ。銅 398、アルミ 237、鋼 52、水 0.60、木材 0.12、グラスウール 0.038、静止空気 0.026 と4桁以上の幅がある" },
    { term: "熱拡散率 α", en: "Thermal Diffusivity", cat: "伝熱工学", formula: "α = λ / (ρ c_p) [m²/s]", def: "非定常熱伝導で温度変化が物質内部へ伝播する速さ。熱を伝える能力 λ と熱を蓄える能力 ρc_p の比。" },
    { term: "熱伝導方程式", en: "Heat Equation", cat: "伝熱工学", formula: "∂T / ∂t = α ∇²T + q̇ / (ρ c_p)", def: "固体・静止流体内部の時間的・空間的な温度分布を支配する放物型偏微分方程式。" },
    { term: "ニュートンの冷却法則", en: "Newton's Law of Cooling", cat: "伝熱工学", formula: "q = h (T_w − T_∞) [W/m²]", def: "固体壁面と移動流体間の対流熱伝達を表す式。熱伝達率 h [W/(m²·K)] は流れの速度・乱流度・物性・形状に強く依存する。" },
    { term: "境界層（速度・温度）", en: "Boundary Layer", cat: "伝熱工学", formula: "δ / δ_t ≈ Pr^(1/3)", def: "壁面近傍で粘性や熱伝導の影響が集中する薄い領域。境界層が薄い（流速が速い・乱流）ほど壁面温度勾配が急になり熱伝達率 h が上がる。" },
    { term: "ヌセルト数 Nu", en: "Nusselt Number", cat: "伝熱工学", formula: "Nu = h L / λ_f", def: "無次元化された対流熱伝達率。静止流体層の純粋な熱伝導に比べて対流で何倍熱が伝わりやすくなったかを表す。" },
    { term: "レイノルズ数 Re", en: "Reynolds Number", cat: "伝熱工学", formula: "Re = ρ v L / μ", def: "慣性力と粘性力の比。層流・乱流の遷移を決め、強制対流熱伝達と圧力損失の設計に必須の無次元数。" },
    { term: "ステファン・ボルツマンの法則", en: "Stefan-Boltzmann Law", cat: "伝熱工学", formula: "E = ε σ T⁴  (σ = 5.670×10⁻⁸)", def: "物体表面からの熱放射エネルギーが絶対温度の 4 乗に比例する法則。真空中でも電磁波として熱を運ぶ。" },
    { term: "放射率 ε（エミシビティ）", en: "Emissivity", cat: "伝熱工学", formula: "0 ≤ ε ≤ 1（黒体で ε = 1）", def: "同温度の理想黒体に対する実物体の熱放射能力の比。鏡面研磨アルミは ε ≈ 0.04、黒色塗装や人体皮膚は ε ≈ 0.95〜0.98。" },
    { term: "ウィーンの変位則", en: "Wien's Displacement Law", cat: "伝熱工学", formula: "λ_max · T = 2898 [μm·K]", def: "黒体放射スペクトルが最大強度をとる波長が絶対温度に反比例する法則。高温になるほど放射色は赤→橙→白→青白へ移る。" },
    { term: "熱抵抗回路", en: "Thermal Resistance", cat: "熱設計", formula: "R_cond = L/(λA) ,  R_conv = 1/(hA)", def: "温度差 ΔT を電圧、熱流 Q̇ を電流に対応させる電気回路アナロジー。多層壁やCPU放熱経路のボトルネック特定に有効" },
    { term: "熱通過率 U（K）", en: "Overall Heat Transfer Coeff.", cat: "熱設計", formula: "1/U = 1/h₁ + Σ(L_i/λ_i) + 1/h₂", def: "流体1 → 壁面 → 流体2 の一連の伝熱経路を1つの係数にまとめた指標 [W/(m²·K)]。建築の U_A 値や熱交換器設計で用いる。" },
    { term: "対数平均温度差（LMTD）", en: "Log Mean Temp. Difference", cat: "熱設計", formula: "ΔT_lm = (ΔT₁ − ΔT₂) / ln(ΔT₁ / ΔT₂)", def: "熱交換器の両端で温度差が変化するとき、正確な総伝熱量 Q̇ = U A ΔT_lm を計算するための平均温度差。" },
    { term: "ε-NTU 法", en: "Effectiveness-NTU Method", cat: "熱設計", formula: "NTU = U A / C_min ,  ε = Q̇ / Q̇_max", def: "出口温度が未知の熱交換器を反復計算なしで直接解析できる手法。伝達単位数 NTU と温度効率 ε の関係式を用いる。" },
    { term: "フィン効率（拡大伝熱面）", en: "Fin Efficiency", cat: "熱設計", formula: "η_f = Q̇_fin / Q̇_max = tanh(mL) / (mL)", def: "フィン付け根の温度が先端まで均一と仮定した理想放熱量に対する実際の放熱量の比。ヒートシンク最適化の基本指標。" }
  ],

  /* ------------------------------------------------------------------------
     Educational Explainer Video Library (18 HD Videos across all chapters)
     Each video ends with a clean icon + text HisatorNotebook sponsor card.
     ------------------------------------------------------------------------ */
  videos: [
    {
      id: "00-thermal-overview",
      num: "00",
      chapter: "overview",
      chapterLabel: "全体導入",
      sectionHref: "#videos",
      accent: "",
      title: "熱工学の全体像：熱力学と伝熱工学の2本柱",
      desc: "エネルギーを仕事に変える熱力学と、熱の移動速度を設計する伝熱工学の関係・応用分野・全7章マップを30秒で俯瞰。",
      formula: "熱力学 (変換・効率) × 伝熱工学 (移動速度 W)",
      duration: "0:28",
      src: "./videos/00-thermal-overview.mp4",
      poster: "./videos/posters/00-thermal-overview.jpg"
    },
    {
      id: "01-zeroth-first-law",
      num: "01",
      chapter: "ch1",
      chapterLabel: "第1章 · 基本法則",
      sectionHref: "#laws",
      accent: "",
      title: "第0法則（熱平衡）と第1法則（ΔU = Q − W）",
      desc: "分子振動が揃う熱平衡の推移律、シリンダーのエネルギー収支、状態量 (U, H, S) と経路関数 (Q, W) の違いを図解。",
      formula: "ΔU = Q − W",
      duration: "0:28",
      src: "./videos/01-zeroth-first-law.mp4",
      poster: "./videos/posters/01-zeroth-first-law.jpg"
    },
    {
      id: "02-second-third-law",
      num: "02",
      chapter: "ch1",
      chapterLabel: "第1章 · 基本法則",
      sectionHref: "#laws",
      accent: "is-cold",
      title: "第2法則（エントロピー増大）と第3法則（絶対零度）",
      desc: "仕切り除去による不可逆拡散と S = k_B ln W、第二種永久機関の不可能、0 K で結晶振動が止まる第3法則を可視化。",
      formula: "ΔS_univ ≥ 0  /  lim(T→0) S = 0",
      duration: "0:28",
      src: "./videos/02-second-third-law.mp4",
      poster: "./videos/posters/02-second-third-law.jpg"
    },
    {
      id: "03-enthalpy-kelvin",
      num: "03",
      chapter: "ch1",
      chapterLabel: "第1章 · 基本法則",
      sectionHref: "#laws",
      accent: "is-work",
      title: "エンタルピー H = U + PV と絶対温度 K を使う理由",
      desc: "タービン・ボイラ・ノズルで流動仕事込みのエンタルピーを使う意味と、カルノー効率で °C を代入すると破綻する理由。",
      formula: "H = U + PV  |  T[K] = t[°C] + 273.15",
      duration: "0:28",
      src: "./videos/03-enthalpy-kelvin.mp4",
      poster: "./videos/posters/03-enthalpy-kelvin.jpg"
    },
    {
      id: "04-isochoric-isobaric",
      num: "04",
      chapter: "ch2",
      chapterLabel: "第2章 · 状態変化",
      sectionHref: "#processes",
      accent: "",
      title: "等容変化 vs 等圧変化とマイヤーの関係式（c_p − c_v = R）",
      desc: "固定ピストンと自由膨張ピストンの比較、P-V / T-S 線図の傾き差、定圧比熱が定容比熱より常に大きい物理的理由。",
      formula: "c_p − c_v = R",
      duration: "0:28",
      src: "./videos/04-isochoric-isobaric.mp4",
      poster: "./videos/posters/04-isochoric-isobaric.jpg"
    },
    {
      id: "05-isothermal-adiabatic",
      num: "05",
      chapter: "ch2",
      chapterLabel: "第2章 · 状態変化",
      sectionHref: "#processes",
      accent: "is-eq",
      title: "等温変化 vs 可逆断熱変化とポリトロープ指数 n",
      desc: "断熱曲線が等温曲線より κ 倍急勾配になる理由、T-S 線図の水平・垂直関係、指数 n の連続スイープで全変化を統一。",
      formula: "PV = const  vs  PV^κ = const",
      duration: "0:28",
      src: "./videos/05-isothermal-adiabatic.mp4",
      poster: "./videos/posters/05-isothermal-adiabatic.jpg"
    },
    {
      id: "06-carnot-cycle",
      num: "06",
      chapter: "ch3",
      chapterLabel: "第3章 · 熱サイクル",
      sectionHref: "#cycles",
      accent: "",
      title: "カルノーサイクルの4工程と理論最大効率 η_C = 1 − T_L/T_H",
      desc: "ピストン分子運動・P-V 線図・T-S 長方形の3画面同期アニメーションで、すべての熱機関の効率上限とカルノー定理を理解。",
      formula: "η_Carnot = 1 − T_L / T_H",
      duration: "0:28",
      src: "./videos/06-carnot-cycle.mp4",
      poster: "./videos/posters/06-carnot-cycle.jpg"
    },
    {
      id: "07-otto-diesel",
      num: "07",
      chapter: "ch3",
      chapterLabel: "第3章 · 熱サイクル",
      sectionHref: "#cycles",
      accent: "is-work",
      title: "オットー機関 vs ディーゼル機関（圧縮比とノッキング）",
      desc: "火花定積燃焼と圧縮着火定圧燃焼のピストン・P-V 線図重ね比較、圧縮比 r に対する効率曲線と実用域の違い。",
      formula: "η_Otto = 1 − 1 / r^(κ−1)",
      duration: "0:28",
      src: "./videos/07-otto-diesel.mp4",
      poster: "./videos/posters/07-otto-diesel.jpg"
    },
    {
      id: "08-brayton-gtcc",
      num: "08",
      chapter: "ch3",
      chapterLabel: "第3章 · 熱サイクル",
      sectionHref: "#cycles",
      accent: "",
      title: "ブレイトンサイクルとコンバインドサイクル発電（効率60%超）",
      desc: "連続流ガスタービンの仕組みと、600°C 排ガスをランキンサイクルで回収し T-S 面積を最大化する2段発電の原理。",
      formula: "η_Brayton = 1 − 1 / r_p^((κ−1)/κ)",
      duration: "0:28",
      src: "./videos/08-brayton-gtcc.mp4",
      poster: "./videos/posters/08-brayton-gtcc.jpg"
    },
    {
      id: "09-heatpump-cop",
      num: "09",
      chapter: "ch3",
      chapterLabel: "第3章 · 熱サイクル",
      sectionHref: "#cycles",
      accent: "is-cold",
      title: "冷凍サイクル＆ヒートポンプ：なぜ COP は 1 を超えるのか？",
      desc: "蒸発器→圧縮機→凝縮器→膨張弁の相変化ループ、電気ヒータ (COP=1) との比較、温度差 ΔT と COP_H の関係曲線。",
      formula: "COP_H = T_H / (T_H − T_L)",
      duration: "0:28",
      src: "./videos/09-heatpump-cop.mp4",
      poster: "./videos/posters/09-heatpump-cop.jpg"
    },
    {
      id: "10-conduction-wall",
      num: "10",
      chapter: "ch4",
      chapterLabel: "第4章 · 伝熱三形態",
      sectionHref: "#heat-transfer",
      accent: "",
      title: "熱伝導（フーリエ則）と多層壁の直列熱抵抗回路",
      desc: "格子振動による熱伝導、3層住宅壁の温度勾配折れ線と電気抵抗アナロジー、複層ガラスの静止空気層による断熱効果。",
      formula: "q = −λ (dT / dx)  |  R = L / (λA)",
      duration: "0:28",
      src: "./videos/10-conduction-wall.mp4",
      poster: "./videos/posters/10-conduction-wall.jpg"
    },
    {
      id: "11-convection-boundary",
      num: "11",
      chapter: "ch4",
      chapterLabel: "第4章 · 伝熱三形態",
      sectionHref: "#heat-transfer",
      accent: "is-cold",
      title: "対流熱伝達・境界層と無次元数（Re・Pr・Nu）",
      desc: "平板上の層流→乱流遷移と渦攪拌、強制対流（ファン・液冷）vs 自然対流（浮力）の比較、Re・Pr・Nu の物理的意味。",
      formula: "q = h (T_w − T_∞)  |  Nu = f(Re, Pr)",
      duration: "0:28",
      src: "./videos/11-convection-boundary.mp4",
      poster: "./videos/posters/11-convection-boundary.jpg"
    },
    {
      id: "12-radiation-planck",
      num: "12",
      chapter: "ch4",
      chapterLabel: "第4章 · 伝熱三形態",
      sectionHref: "#heat-transfer",
      accent: "is-work",
      title: "熱放射・プランク黒体スペクトルと T⁴ 法則・ウィーン則",
      desc: "温度2倍で放射16倍になる T⁴ 法則、700 K→5778 K のプランク曲線＆可視光シフト、放射率 ε による遮熱・放熱制御。",
      formula: "E = ε σ T⁴  |  λ_max · T = 2898 μm·K",
      duration: "0:28",
      src: "./videos/12-radiation-planck.mp4",
      poster: "./videos/posters/12-radiation-planck.jpg"
    },
    {
      id: "13-heat-exchanger-lmtd",
      num: "13",
      chapter: "ch5",
      chapterLabel: "第5章 · 熱交換器",
      sectionHref: "#heat-exchanger",
      accent: "is-eq",
      title: "熱交換器：向流 vs 並流の温度交差と LMTD / ε-NTU",
      desc: "二重管内の同方向・逆方向フロー、並流の効率50%頭打ち vs 向流の温度交差 (T_c,out > T_h,out)、LMTD と ε-NTU 法。",
      formula: "Q̇ = U A ΔT_lm  |  NTU = UA / C_min",
      duration: "0:28",
      src: "./videos/13-heat-exchanger-lmtd.mp4",
      poster: "./videos/posters/13-heat-exchanger-lmtd.jpg"
    },
    {
      id: "14-thermal-design",
      num: "14",
      chapter: "ch5",
      chapterLabel: "第5章 · 熱交換器",
      sectionHref: "#heat-exchanger",
      accent: "",
      title: "最先端熱設計：CPU冷却・EV電池・宇宙機の熱制御",
      desc: "AIチップのベイパーチャンバー＆液冷熱抵抗チェーン、EV統合ヒートポンプ廃熱回収、人工衛星の太陽光α_s vs 2.7 K 放射制御。",
      formula: "θ_ja = ΔT / P  |  α_s·S·A = εσT⁴·A",
      duration: "0:28",
      src: "./videos/14-thermal-design.mp4",
      poster: "./videos/posters/14-thermal-design.jpg"
    },
    {
      id: "15-2d-heat-diffusion",
      num: "15",
      chapter: "ch6",
      chapterLabel: "第6章 · 2D実験室",
      sectionHref: "#lab2d",
      accent: "",
      title: "2D 非定常熱拡散（∂T/∂t = α∇²T）と拡散時間 τ ∝ L²/α",
      desc: "有限差分法サーモグラフィで純銅・炭素鋼・ガラスの熱拡散速度を3並列比較。フーリエ数による「厚さ2倍→時間4倍」の法則。",
      formula: "∂T / ∂t = α ∇²T  |  τ ∼ L² / α",
      duration: "0:28",
      src: "./videos/15-2d-heat-diffusion.mp4",
      poster: "./videos/posters/15-2d-heat-diffusion.jpg"
    },
    {
      id: "16-insulation-diffraction",
      num: "16",
      chapter: "ch6",
      chapterLabel: "第6章 · 2D実験室",
      sectionHref: "#lab2d",
      accent: "is-eq",
      title: "断熱スリットの熱回折とヒートシンク放熱の 2D 解析",
      desc: "断熱境界 (∂T/∂n = 0) の隙間を回り込む熱橋現象、CPU多フィンヒートシンクの温度勾配、等温線と熱流線の直交性を可視化。",
      formula: "∂T / ∂n = 0  |  η_f = tanh(mL)/(mL)",
      duration: "0:28",
      src: "./videos/16-insulation-diffraction.mp4",
      poster: "./videos/posters/16-insulation-diffraction.jpg"
    },
    {
      id: "17-exam-formulas",
      num: "17",
      chapter: "ch7",
      chapterLabel: "第7章 · 演習・総復習",
      sectionHref: "#quiz-glossary",
      accent: "is-work",
      title: "試験対策：熱工学の最重要公式・引っかけポイント総まとめ",
      desc: "熱力学・伝熱工学の必携公式10選と、絶対温度 K 代入忘れ・経路関数混同・温度交差など試験頻出の4大引っかけを一挙確認。",
      formula: "全7章 試験直前チェックリスト",
      duration: "0:28",
      src: "./videos/17-exam-formulas.mp4",
      poster: "./videos/posters/17-exam-formulas.jpg"
    }
  ]
};

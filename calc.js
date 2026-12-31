var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
(function(root) {
  const num = (v) => typeof v === "number" && isFinite(v);
  const soma = (a) => a.reduce((s, v) => s + v, 0);
  const r1 = (v) => Math.round(v * 10) / 10;
  const CHAPA = { c: 2750, l: 1840, serra: 4, refilo: 10 };
  const MATS = [
    { id: "branco", n: "Branco", cor: "#f1f0ec", veio: 0 },
    { id: "cinza", n: "Cinza claro", cor: "#b9bab8", veio: 0 },
    { id: "grafite", n: "Grafite", cor: "#4a4c4f", veio: 0 },
    { id: "preto", n: "Preto", cor: "#232323", veio: 0 },
    { id: "fendi", n: "Fendi", cor: "#a89a88", veio: 0 },
    { id: "verde", n: "Verde sálvia", cor: "#8b9a83", veio: 0 },
    { id: "azul", n: "Azul petróleo", cor: "#2f4a56", veio: 0 },
    { id: "carvalho", n: "Carvalho claro", cor: "#c8a679", veio: 1 },
    { id: "freijo", n: "Freijó", cor: "#a9794a", veio: 1 },
    { id: "nogueira", n: "Nogueira", cor: "#6d472c", veio: 1 }
  ];
  const TAMPOS = [
    { id: "branco", n: "Branco", cor: "#f4f4f1" },
    { id: "cinza", n: "Cinza", cor: "#9b9b97" },
    { id: "preto", n: "Preto", cor: "#1f2021" },
    { id: "bege", n: "Bege", cor: "#d8c9b0" }
  ];
  const DOB = { reta: "reta", curva: "curva", super: "supercurva" };
  const COR = {
    rol: { n: "Corrediça de roldana", desc: 25 },
    tel: { n: "Corrediça telescópica", desc: 26 },
    ocu: { n: "Corrediça oculta", desc: 12 }
  };
  const PUX = { sob: "Sobreposto", perf: "Perfil", c45: "Corte 45°", toq: "Fecho-toque" };
  const TIPOS = { gab: "Gabinete", base: "Balcão", aereo: "Aéreo", torre: "Torre", guarda: "Guarda-roupa", male: "Maleiro", vao: "Espaço" };
  const VAOS = { geladeira: ["Geladeira", 1850, 700], fogao: ["Fogão de piso", 880, 620], lava: ["Lava-louças", 820, 600], livre: ["Espaço livre", 850, 100] };
  const TRILHO = 85;
  const aberto = (t) => /^(nicho|forno|micro|aberto|cabide|gavi)$/.test(t);
  const PONTOS = { esgoto: "Esgoto", agua: "Água", registro: "Registro", tomada: "Tomada", outro: "Outro" };
  const lista = (a) => (a || []).filter(num);
  const cheia = (a) => (a || []).length > 0 && a.every(num);
  const faixa = (a) => {
    const v = lista(a);
    return v.length > 1 ? Math.max(...v) - Math.min(...v) : 0;
  };
  function angulo(q) {
    if (!q || !num(q.a) || !num(q.b) || !num(q.d) || q.a <= 0 || q.b <= 0) return null;
    const c = (q.a ** 2 + q.b ** 2 - q.d ** 2) / (2 * q.a * q.b);
    return Math.abs(c) < 1 ? Math.acos(c) * 180 / Math.PI : null;
  }
  function perda(q, prof) {
    const a = angulo(q);
    return a !== null && a < 90 ? prof * Math.tan((90 - a) * Math.PI / 180) : 0;
  }
  function faltas(med) {
    const f = [];
    if (!cheia(med.piso)) f.push("Preencher as medidas até o piso");
    if (!cheia(med.teto)) f.push("Preencher as medidas até o teto");
    if (med.pe && !cheia(med.esq)) f.push("Preencher as medidas até a parede esquerda");
    if (med.pd && !cheia(med.dir)) f.push("Preencher as medidas até a parede direita");
    return f;
  }
  function vao(med, prof) {
    const r = { avisos: [] };
    const P = lista(med.piso), T = lista(med.teto), E = med.pe ? lista(med.esq) : [], D = med.pd ? lista(med.dir) : [];
    r.pisoY = P.length ? -Math.min(...P) : -1e3;
    r.tetoY = T.length ? Math.min(...T) : null;
    r.altura = P.length && T.length ? Math.min(...P) + Math.min(...T) : null;
    r.pE = E.length ? perda(med.qe, prof) : 0;
    r.pD = D.length ? perda(med.qd, prof) : 0;
    r.xE = E.length ? -Math.min(...E) : null;
    r.xD = D.length ? Math.min(...D) : null;
    r.largura = E.length && D.length ? r.xD - r.xE - r.pE - r.pD : null;
    r.dPiso = faixa(med.piso);
    r.dTeto = faixa(med.teto);
    r.dE = faixa(E);
    r.dD = faixa(D);
    r.dFundo = faixa(med.fundo);
    r.angE = angulo(med.qe);
    r.angD = angulo(med.qd);
    return r;
  }
  function calc(p, mats, m = p.movs[0], ctx = {}) {
    var _a, _b;
    const med = ctx.med || p.med, e = m.ec, ef = m.ef, g = m.folga, tipo = m.kind || "gab";
    const correr = tipo === "guarda" && m.portas === "correr", ov = correr || m.frente === "sobre";
    const cheio = /aereo|torre|guarda|male/.test(tipo), sobTampo = !cheio;
    const ext = m.sis !== "uma", tE = ext && ((_a = ctx.painE) != null ? _a : m.painE !== false) ? ef : 0, tD = ext && ((_b = ctx.painD) != null ? _b : m.painD !== false) ? ef : 0, tB = ext && m.painB ? ef : 0;
    const Lt = m.L, At = m.A, L = Lt - tE - tD, A = At - tB, P = m.P, n = m.cols.length;
    const REC = 15, FU = 6, CAN = 7, ZF = REC + FU;
    const pc = correr ? P - TRILHO : ov ? P - ef : P;
    const avisos = [], dicas = [], dica = (t, sel) => dicas.push({ t, sel }), partes = [], frentes = [], furos = [], hw = {};
    const aviso = (t, sel) => avisos.push({ t, sel });
    const mat = { C: ext ? m.corI || "branco" : m.corC, F: m.corF, B: m.corB };
    const ferr = (k, nome, q, un, grupo) => {
      (hw[k] = hw[k] || { k, n: nome, q: 0, un, grupo }).q += q;
    };
    const peca = (nome, k, c, l, esp, mt, fita, box, x2 = {}) => {
      const ed = m.fitas && m.fitas[k] || fita;
      partes.push(__spreadValues({ n: nome, k, c: r1(c), l: r1(l), e: esp, mat: mat[mt], mt, fita: ed, fm: ext && mt === "C" && !x2.grp ? m.corF : mat[mt], box }, x2));
    };
    const v = vao(med, P), susp = tipo === "aereo" || tipo === "gab" && m.mont === "susp";
    const yBase = tipo === "male" ? ctx.y || 0 : tipo === "aereo" ? m.y : susp ? m.topo - m.tampo.e - At : m.pe;
    const cE = v.xE === null ? null : v.xE + v.pE, cD = v.xD === null ? null : v.xD - v.pD;
    let x0;
    if (num(ctx.x)) x0 = ctx.x;
    else if (m.pos === "esq" && cE !== null) x0 = cE + m.dist;
    else if (m.pos === "dir" && cD !== null) x0 = cD - m.dist - Lt;
    else x0 = (cE !== null && cD !== null ? (cE + cD) / 2 : 0) - Lt / 2;
    const folE = cE === null ? null : x0 - cE, folD = cD === null ? null : cD - (x0 + Lt);
    if (v.largura !== null && Lt > v.largura + 0.5) aviso("O móvel tem ".concat(Lt, " mm e o vão útil é de ").concat(Math.floor(v.largura), " mm."));
    else if (folE !== null && folE < -0.5 || folD !== null && folD < -0.5) aviso("Nesta posição o móvel invade a parede. Ajuste a posição ou a distância.");
    if (v.altura !== null && yBase + At + (sobTampo ? m.tampo.e : 0) > v.altura) aviso("O topo do móvel passa da altura útil do vão.");
    else if (v.altura !== null && cheio && !susp && Math.hypot(At, P) > v.altura) aviso("Montado deitado, este móvel não consegue ser levantado neste pé-direito. ".concat(tipo === "guarda" ? "Separe o maleiro em outro módulo, monte" : "Monte", " em pé no local ou reduza a altura."));
    if (yBase < 0) aviso("A altura do móvel é maior que a altura final do tampo: ele entraria no piso.");
    else if (tipo === "gab" && susp && yBase < 150) aviso("Sobram só ".concat(Math.round(yBase), " mm livres do piso ao móvel suspenso."));
    const util = L - 2 * e - (n - 1) * e, fixas = soma(m.cols.filter((c) => num(c.w)).map((c) => c.w)), livres = m.cols.filter((c) => !num(c.w)).length;
    const auto = livres ? (util - fixas) / livres : 0;
    if (!livres && Math.abs(fixas - util) > 0.5) aviso("As larguras fixas somam ".concat(fixas, " mm e o interno é ").concat(util, " mm. Deixe um módulo no automático."));
    if (livres && auto < 120) aviso("As larguras fixas deixam pouco espaço para os outros módulos.");
    let x = e;
    const cols = m.cols.map((c, i) => {
      const w = Math.max(40, num(c.w) ? c.w : auto), o = { x, w, c, i };
      x += w + e;
      return o;
    });
    const vis = susp ? 1 : 0;
    peca("Lateral esquerda", "lat", A, pc, e, "C", [1, 0, vis, 0], [0, 0, 0, e, A, pc]);
    peca("Lateral direita", "lat", A, pc, e, "C", [1, 0, vis, 0], [L - e, 0, 0, e, A, pc]);
    peca("Base", "base", L - 2 * e, pc, e, "C", [1, 0, 0, 0], [e, 0, 0, L - 2 * e, e, pc]);
    let trav = 5;
    if (cheio) {
      peca("Topo", "topo", L - 2 * e, pc, e, "C", [1, 0, 0, 0], [e, A - e, 0, L - 2 * e, e, pc]);
      peca("Travessa de fixação na parede", "fix", L - 2 * e, 80, e, "C", [0, 0, 0, 0], [e, A - e - 80, 0, L - 2 * e, 80, REC]);
    } else {
      peca("Travessa superior frontal", "trf", L - 2 * e, 80, e, "C", [1, 0, 0, 0], [e, A - e, pc - 80, L - 2 * e, e, 80]);
      peca("Travessa superior traseira", "trt", L - 2 * e, 80, e, "C", [0, 0, 0, 0], [e, A - e, ZF, L - 2 * e, e, 80]);
      peca("Travessa de fixação na parede", "fix", L - 2 * e, 80, e, "C", [0, 0, 0, 0], [e, A - 80, 0, L - 2 * e, 80, REC]);
    }
    if (susp) {
      peca("Travessa de fixação na parede", "fix", L - 2 * e, 80, e, "C", [0, 0, 0, 0], [e, e, 0, L - 2 * e, 80, REC]);
      trav++;
    }
    const hFu = cheio ? A - 2 * e + 2 * CAN - 1 : A - e + CAN - 1, hBx = cheio ? A - 2 * e : A - e, lim = hFu > 1810 ? 1810 : 2700, gr = [[]];
    cols.forEach((c) => {
      const u = gr[gr.length - 1], w = u.length ? c.x + c.w - u[0].x : 0;
      if (u.length && w + 2 * CAN > lim) gr.push([c]);
      else u.push(c);
    });
    gr.forEach((u, i) => {
      const a = i ? u[0].x - e / 2 : e, z = u[u.length - 1], b = i < gr.length - 1 ? z.x + z.w + e / 2 : L - e, c = b - a + (i ? 0 : CAN) + (i < gr.length - 1 ? 0 : CAN) - (gr.length > 1 ? 0.5 : 1);
      peca("Fundo", "fundo", c, hFu, FU, "B", [0, 0, 0, 0], [a, e, REC, b - a, hBx, FU], { nota: "Canal de ".concat(FU, " mm × ").concat(CAN, " mm nas laterais").concat(cheio ? ", na base e no topo" : " e na base", ", a ").concat(REC, " mm da borda de trás").concat(gr.length > 1 ? ". Emenda atrás da divisória" : "") });
    });
    const cega = (i) => cols[i] && cols[i].c.itens.some((t) => t.t === "cega");
    const ligado = (i) => i >= 0 && i < n - 1 && (cega(i) || cega(i + 1));
    cols.slice(1).forEach((c) => {
      if (ligado(c.i - 1)) return;
      peca("Divisória", "div", A - 2 * e, pc - ZF, e, "C", [1, 0, 0, 0], [c.x - e, e, ZF, e, A - 2 * e, pc - ZF]);
      trav++;
    });
    const cb = m.cuba, tem = sobTampo && cb.t !== "nenhuma", livreC = cb.col === -2, mxC = livreC && num(cb.mx) ? cb.mx - tE : null;
    const cubaCol = livreC ? cols.find((c) => mxC !== null && mxC >= c.x && mxC <= c.x + c.w) : cols[cb.col], cxC = mxC !== null ? mxC : cubaCol ? cubaCol.x + cubaCol.w / 2 : L / 2, entra = tem && cb.t !== "apoio", czC = livreC && num(cb.mz) ? cb.mz : entra ? cb.p / 2 + 60 : Math.max(cb.p / 2 + 60, P / 2);
    const desce = !tem || cb.t === "apoio" ? 0 : cb.t === "semi" ? cb.h * 0.5 : cb.t === "esculpida" ? Math.max(0, cb.h - m.tampo.e) : cb.h;
    if (tem && desce > e) cols.slice(1).forEach((c) => {
      if (!ligado(c.i - 1) && Math.abs(c.x - e / 2 - cxC) < cb.l / 2 + 10) aviso("A cuba passa sobre uma divisória. Mude a cuba de módulo ou rebaixe a divisória.");
    });
    if (desce > 0) {
      partes.splice(partes.findIndex((q) => q.k === "trt"), 1);
      trav--;
      if (czC + cb.p / 2 > pc - 80) aviso("A cuba bate na travessa da frente. Aumente a profundidade do móvel ou use uma cuba menor.");
    } else if (tem && czC + cb.p / 2 > P - 20) aviso("A cuba fica muito perto da frente para esta profundidade.");
    if (tem && cubaCol && cb.l > cubaCol.w && desce > 0) aviso("A cuba é mais larga que o módulo onde está.");
    if (tem && livreC) {
      if (cxC + tE - cb.l / 2 < 20 || cxC + tE + cb.l / 2 > Lt - 20) aviso("Nesta posição a cuba passa da lateral do móvel ou fica a menos de 20 mm dela.");
      if (czC - cb.p / 2 < 20) aviso("Nesta posição a cuba encosta na parede do fundo.");
      else if (czC - cb.p / 2 < 55) dica("Entre a cuba e a parede sobram ".concat(Math.round(czC - cb.p / 2), " mm. Confira se a torneira cabe."));
    }
    const pts = (med.pts || []).filter((q) => num(q.x) && num(q.y)).map((q) => ({ t: q.t, x: (q.sx === "e" ? -q.x : q.x) - x0 - tE, y: (q.sy === "b" ? -q.y : q.y) - v.pisoY - yBase - tB }));
    const atras = pts.filter((q) => q.x > 0 && q.x < L && q.y > 0 && q.y < A);
    atras.forEach((q) => {
      const nome = PONTOS[q.t] || "Ponto";
      furos.push({ n: "Recorte no fundo: ".concat(nome.toLowerCase()), t: "centro a ".concat(Math.round(q.x), " mm da face externa esquerda da caixa e ").concat(Math.round(q.y), " mm da borda de baixo da caixa"), q: 1 });
      cols.slice(1).forEach((c) => {
        if (!ligado(c.i - 1) && Math.abs(c.x - e / 2 - q.x) < 45) aviso("".concat(nome, " cai em cima de uma divisória."));
      });
      if (susp && q.y < 80 + e || q.y > A - 80) aviso("".concat(nome, " cai sobre a travessa de fixação. Será preciso recortar a travessa."));
      if (q.t === "tomada" || q.t === "registro") aviso("".concat(nome, " fica atrás do móvel."));
    });
    const vaos = [], gavs = [], varoes = [];
    const alturaPux = (f) => Math.max(100, Math.min(f.h - 100, 1050 - yBase - tB - f.y));
    function dobra(fr, ponta, am, onde) {
      const tp = !ov ? "super" : ponta ? "reta" : "curva", fh = fr.h, fw = fr.w, kg = fw * fh * ef * 73e-8;
      const q = Math.max(fh <= 900 ? 2 : fh <= 1600 ? 3 : fh <= 2e3 ? 4 : fh <= 2400 ? 5 : 6, Math.ceil(kg / 7)), passo = (fh - 200) / (q - 1);
      ferr("dob|".concat(tp, "|").concat(am), "Dobradiça ".concat(DOB[tp], " 35 mm").concat(am ? " com amortecedor" : ""), q, "un", "Ferragens");
      fr.dob = { tp, q };
      furos.push({ n: "Caneco 35 mm: porta ".concat(fr.lado === "E" ? "esquerda" : "direita", " ").concat(onde, " (").concat(Math.round(fw), " × ").concat(Math.round(fh), ")"), t: "centro a 21,5 mm da borda; alturas ".concat(Array.from({ length: q }, (_, k) => Math.round(100 + k * passo)).join(" / "), " mm a partir de baixo"), q });
    }
    const profUtil = (ov ? pc : pc - ef) - ZF, comPorta = (c) => tipo === "guarda" && !correr && c.porta && c.porta !== "nenhuma";
    const puxDe = (it2) => it2.pux || m.pux.t, amDe = (it2) => it2.am === "s" ? 1 : it2.am === "n" ? 0 : m.am, corDe = (it2) => it2.cor || m.cor;
    const y0R = ov ? 0 : e, y1R = ov ? A : A - e;
    cols.forEach(({ x: xi, w, c, i }) => {
      const ult = i === n - 1, pri = i === 0;
      const xl = ov ? pri ? 0 : xi - e / 2 : xi, xr = ov ? ult ? L : xi + w + e / 2 : xi + w;
      const its = c.itens, hF = soma(its.filter((t) => num(t.h)).map((t) => t.h)), hL = its.filter((t) => !num(t.h)).length;
      const hA = hL ? (y1R - y0R - hF) / hL : 0, nm = "Módulo ".concat(i + 1);
      if (!hL && Math.abs(hF - (y1R - y0R)) > 0.5) aviso("".concat(nm, ": as alturas somam ").concat(hF, " mm e o espaço é ").concat(y1R - y0R, " mm. Deixe um item no automático."), [i, 0]);
      const sep = (k) => k >= 0 && k < its.length - 1 && (aberto(its[k].t) || aberto(its[k + 1].t) || /^porta/.test(its[k].t) && its[k].pb !== false);
      let yt = y1R;
      its.forEach((it2, j) => {
        const h = Math.max(30, num(it2.h) ? it2.h : hA), yb = yt - h, id = i + "-" + j, sel = [i, j], topo = yt === y1R, base = j === its.length - 1;
        const gx = ov ? g / 2 : g, fx0 = xl + gx, fx1 = xr - gx;
        const ehF = !aberto(it2.t), porta = /^(porta|basc)/.test(it2.t), movel = ehF && !/^(fixa|cega)$/.test(it2.t);
        const pega = !porta ? "topo" : it2.t !== "basc" && h > 1e3 ? "meio" : tipo === "aereo" || yBase + yb >= 1200 ? "base" : "topo";
        const px = puxDe(it2) === "c45" && (pega === "meio" || tipo === "male") ? "toq" : puxDe(it2), ft = !sobTampo ? g / 2 : num(m.ft) ? m.ft : 5;
        const prats = [];
        let fy0 = yb + (!ov && base ? g : g / 2);
        let fy1 = yt - (!ov && topo ? g : ov && topo && (px !== "c45" || pega !== "topo") ? ft : g / 2);
        if (!ov && sep(j)) fy0 += e / 2;
        if (!ov && sep(j - 1)) fy1 -= e / 2;
        if (movel && pega === "topo") {
          if (px === "c45") fy1 -= m.pux.vao;
          if (px === "perf") fy1 -= m.pux.desc;
        }
        if (movel && pega === "base") {
          if (px === "c45") fy0 += base && ov && susp ? -m.pux.vao - g / 2 : m.pux.vao;
          if (px === "perf" && !(base && ov && susp)) fy0 += m.pux.desc;
        }
        const fh = fy1 - fy0, zf = ov ? pc : P - ef;
        let bb = null;
        if (movel && m.band !== false && (sobTampo || px === "c45" && pega === "topo")) {
          const cima = its[j - 1], ab = fy1 - (px === "c45" && pega === "topo" ? ef : 0), teto = topo ? A - e : sep(j - 1) ? yt - e / 2 : yt + 12;
          const vaza = topo ? ab < (ov ? A - e + 3 : A - e - 8) : sep(j - 1) ? ab < yt - e / 2 - 5 : yt - ab > 8;
          if (it2.t !== "gaveta" || vaza) {
            bb = Math.min(ab - (it2.t === "gaveta" ? 12 : 20), teto - (it2.t === "gaveta" ? 40 : 50));
            bb = teto - Math.ceil(teto - bb);
            peca("Bandeira", "bnd" + i, w, teto - bb, ef, "F", [1, 0, 0, 0], [xi, bb, zf - ef, w, teto - bb, ef], { nota: "Fixar entre as laterais, rente à frente da caixa" + (ov ? "" : ", atrás da porta") });
            trav++;
          }
        }
        if (h < 100 && ehF) aviso("".concat(nm, ": frente com só ").concat(Math.round(h), " mm de altura."), sel);
        const iy0 = base ? e : sep(j) ? yb + e / 2 : yb, iy1 = topo ? A - e : sep(j - 1) ? yt - e / 2 : yt;
        const viz = its[j + 1];
        if (sep(j)) {
          peca("Prateleira fixa", "pfx" + i, w, pc - ZF, e, "C", [1, 0, 0, 0], [xi, yb - e / 2, ZF, w, e, pc - ZF]);
          trav++;
        }
        if (it2.t === "nicho" && topo && !cheio) {
          peca("Teto do nicho", "tni" + i, w, pc - ZF, e, "C", [1, 0, 0, 0], [xi, A - 2 * e, ZF, w, e, pc - ZF]);
          trav++;
        }
        const profP = (max) => {
          if (!num(it2.pp)) return max;
          if (it2.pp > max) aviso("".concat(nm, ": a prateleira pode ter no máximo ").concat(Math.floor(max), " mm de profundidade aqui."), sel);
          return Math.max(80, Math.min(max, it2.pp));
        };
        const nf = it2.t === "porta2" ? 2 : ehF ? 1 : 0, perfV = px === "perf" && pega === "meio" ? m.pux.desc : 0;
        const fw = nf === 2 ? (fx1 - fx0 - g) / 2 - perfV : fx1 - fx0 - perfV;
        for (let f = 0; f < nf; f++) {
          const vert = m.veioF === "v" || fh > 1815, a = vert ? fh : fw, b = vert ? fw : fh;
          const c45 = px === "c45" && movel, fita = c45 ? vert ? [1, 1, 1, 0] : [1, 0, 1, 1] : [1, 1, 1, 1];
          const lado = it2.t === "portaE" || it2.t === "porta2" && f === 0 ? "E" : it2.t === "portaD" || it2.t === "porta2" ? "D" : null;
          const fr = { id, sel, t: it2.t, lado, x: fx0 + f * (fw + g + 2 * perfV) + (nf === 1 && lado === "D" ? perfV : 0), y: fy0, z: zf, w: fw, h: fh, px: movel ? px : null, c45, pega, bas: it2.t === "basc" };
          frentes.push(fr);
          const nome = lado ? "Porta" : it2.t === "basc" ? "Porta basculante" : it2.t === "gaveta" ? "Frente de gaveta" : it2.t === "cega" ? "Frente cega" : "Frente fixa";
          peca(nome, "fr" + id, a, b, ef, "F", fita, null, { frente: fr, nota: c45 ? "Borda ".concat(pega === "base" ? "inferior" : "superior", " em corte 45°, com acabamento da borda chanfrada") : "" });
          if (lado) {
            if (lado === "E" ? ligado(i - 1) : ligado(i)) aviso("".concat(nm, ": esta porta não tem onde prender a dobradiça, porque ao lado fica o canto cego. Inverta o lado da porta."), sel);
            dobra(fr, lado === "E" ? pri : ult, amDe(it2), "do módulo ".concat(i + 1));
            const fol = lado === "E" ? pri ? folE : null : ult ? folD : null;
            if (fol !== null && fol < 15) aviso("".concat(nm, ": a porta abre encostada na parede. Preveja um fechamento de pelo menos 20 mm."), sel);
          }
          if (it2.t === "basc") {
            const am = amDe(it2);
            ferr("dob|".concat(ov ? "reta" : "super", "|").concat(am), "Dobradiça ".concat(DOB[ov ? "reta" : "super"], " 35 mm").concat(am ? " com amortecedor" : ""), fw > 900 ? 3 : 2, "un", "Ferragens");
            ferr("pistao", "Pistão a gás para porta basculante", fw > 900 ? 2 : 1, "un", "Ferragens");
            furos.push({ n: "Caneco 35 mm: basculante do módulo ".concat(i + 1, " (").concat(Math.round(fw), " × ").concat(Math.round(fh), ")"), t: "centro a 21,5 mm da borda de cima; a 100 mm de cada lado".concat(fw > 900 ? " e no meio" : ""), q: 2 });
          }
          if (movel) {
            if (px === "toq") ferr("pux|toq", "Fecho-toque", 1, "un", "Ferragens");
            if (px === "sob") {
              ferr("pux|sob|".concat(m.pux.mod), "Puxador sobreposto ".concat(m.pux.mod, " mm"), 1, "un", "Ferragens");
              furos.push({ n: "Puxador: ".concat(nome.toLowerCase(), " do módulo ").concat(i + 1), t: "dois furos com ".concat(m.pux.mod, " mm entre centros, ").concat(lado ? "na vertical, a 40 mm da borda de abertura e ".concat(pega === "meio" ? "centro a ".concat(Math.round(alturaPux(fr)), " mm da base da porta") : "60 mm ".concat(pega === "base" ? "da borda de baixo" : "do topo")) : it2.t === "basc" ? "centralizados, a 50 mm da borda de baixo" : m.pux.pos === "centro" ? "no centro da frente" : "centralizados, a 50 mm do topo"), q: 1 });
            }
            if (px === "perf") ferr("pux|perf", "Perfil puxador", (pega === "meio" ? fh : fw) / 1e3, "m", "Ferragens");
            if (px === "sob" && m.pux.mod > (lado ? fh : fw) - 60) aviso("".concat(nm, ": o puxador é grande demais para esta frente."), sel);
          }
        }
        if (nf && it2.t.startsWith("porta")) {
          const np = it2.prat || 0, vh2 = iy1 - iy0;
          for (let k = 1; k <= np; k++) {
            const y = iy0 + vh2 * k / (np + 1) - e / 2;
            const ea = ligado(i - 1) ? cols[i - 1].x : xi, ez = ligado(i) ? cols[i + 1].x + cols[i + 1].w : xi + w, lp = ez - ea;
            peca("Prateleira móvel", "pmv" + i, lp - 2, profP(profUtil - 20), e, "C", [1, 0, 0, 0], [ea + 1, y, ZF, lp - 2, e, profP(profUtil - 20)]);
            prats.push([y, profP(profUtil - 20)]);
            if (lp > 900 && k === 1) dica("".concat(nm, ": prateleira com ").concat(Math.round(lp), " mm pode envergar com peso."), sel);
            ferr("sup", "Suporte de prateleira", 4, "un", "Ferragens");
            if (tem && cxC > xi && cxC < xi + w && y + e > A - desce - 60) aviso("".concat(nm, ": a prateleira bate na cuba ou no sifão."), sel);
          }
          if (fw > 600) aviso("".concat(nm, ": porta com ").concat(Math.round(fw), " mm de largura. Duas portas pesam menos nas dobradiças."), sel);
        }
        if (it2.t === "nicho") for (let k = 1; k <= (it2.prat || 0); k++) {
          peca("Prateleira fixa", "pfx" + i, w, profP(pc - ZF), e, "C", [1, 0, 0, 0], [xi, iy0 + (iy1 - iy0) * k / (it2.prat + 1) - e / 2, ZF, w, e, profP(pc - ZF)]);
          trav++;
          prats.push([iy0 + (iy1 - iy0) * k / (it2.prat + 1) - e / 2, profP(pc - ZF)]);
        }
        const ia = base ? e : yb + e / 2, iz = topo ? A - e : yt - e / 2;
        if (it2.t === "aberto") for (let k = 1; k <= (it2.prat || 0); k++) {
          peca("Prateleira móvel", "pmv" + i, w - 2, profP(profUtil - 20), e, "C", [1, 0, 0, 0], [xi + 1, ia + (iz - ia) * k / (it2.prat + 1) - e / 2, ZF, w - 2, e, profP(profUtil - 20)]);
          prats.push([ia + (iz - ia) * k / (it2.prat + 1) - e / 2, profP(profUtil - 20)]);
          ferr("sup", "Suporte de prateleira", 4, "un", "Ferragens");
        }
        if (it2.t === "cabide") {
          ferr("cab", "Tubo cabideiro", Math.ceil(w) / 1e3, "m", "Ferragens");
          ferr("cabs", "Suporte de cabideiro", 2, "un", "Ferragens");
          varoes.push({ x: xi, y: iz - 60, z: ZF + profUtil / 2, w });
          if (iz - ia < 850) aviso("".concat(nm, ": vão de cabideiro com ").concat(Math.round(iz - ia), " mm. Para camisas, use pelo menos 900 mm."), sel);
          if (profUtil < 500) aviso("".concat(nm, ": com ").concat(Math.round(profUtil), " mm livres de profundidade, o cabide encosta na porta. O ideal é 520 mm ou mais."), sel);
          if (w > 1e3) dica("".concat(nm, ": tubo com ").concat(Math.round(w), " mm. Preveja um apoio central."), sel);
        }
        if ((it2.t === "forno" || it2.t === "micro") && w < (it2.t === "forno" ? 560 : 500)) aviso("".concat(nm, ": o vão do ").concat(it2.t === "forno" ? "forno" : "micro-ondas", " tem só ").concat(Math.round(w), " mm de largura. Confira a medida de embutir do aparelho."), sel);
        if (it2.t === "gavi") {
          const q = it2.q || 1, hq = (iz - ia) / q, cal = comPorta(c) ? 1 : 0;
          if (hq < 110) aviso("".concat(nm, ": gavetas internas com ").concat(Math.round(hq), " mm de altura cada. Aumente a altura do item ou reduza a quantidade."), sel);
          for (let k = 0; k < q; k++) {
            gaveta(ia + hq * k - 15, ia + hq * (k + 1), null, id + "g" + k, pc - 20, xi + 15 * cal, w - 30 * cal, true);
            if (cal) {
              const lc = Math.floor(profUtil - 25);
              [xi, xi + w - 15].forEach((cx) => peca("Calço de corrediça", "calco", lc, 60, 15, "C", [0, 0, 0, 0], [cx, ia + hq * k + 15, ZF, 15, 60, lc]));
            }
          }
        }
        if (it2.t === "gaveta") gaveta(yb, yt, bb, id, zf, xi, w, false);
        function gaveta(yb2, yt2, bb2, id2, zf2, xi2, w2, interna) {
          const ct = corDe(it2), cr = COR[ct], am = ct === "rol" ? 0 : amDe(it2);
          const len = Math.min(550, Math.floor((zf2 - ZF - 5) / 50) * 50);
          if (len < 250) aviso("".concat(nm, ": não cabe corrediça de 250 mm nesta profundidade."), sel);
          const lg = Math.max(250, len);
          ferr("cor|".concat(ct, "|").concat(lg, "|").concat(am), "".concat(cr.n, " ").concat(lg, " mm").concat(am ? " com amortecedor" : ""), 1, "par", "Ferragens");
          const wb = w2 - cr.desc, hu = Math.floor(Math.min(yt2 - 25 - (topo && m.cook ? 35 : 0), bb2 === null ? Infinity : bb2 - 5) - (yb2 + 25)), hb = Math.max(60, Math.min(220, hu)), zb = zf2 - lg, bx = xi2 + cr.desc / 2, by = yb2 + 25, grp = id2;
          const it15 = 15, inn = wb - 2 * it15, G = { grp };
          if (hu < 60) aviso("".concat(nm, ": a gaveta fica rasa demais no espaço que tem. Aumente a altura deste item."), sel);
          if (inn < 120) aviso("".concat(nm, ": gaveta estreita demais (").concat(Math.round(inn), " mm internos)."), sel);
          gavs.push({ i, j, x: bx, w: wb, y0: by, h: hb, util: hb - 14, frente: interna ? null : fh, len: lg, interna: !!interna });
          const topoG = by + hb, noModulo = tem && cxC > xi2 && cxC < xi2 + w2;
          const bateCuba = noModulo && desce > 0 && topoG > A - desce - 5;
          const fechada = its.some((q, k) => k < j && sep(k));
          const alcanca = noModulo && topoG > A - desce - 220, bateSif = alcanca && !fechada;
          const ponto = atras.find((q) => q.t === "esgoto" && q.x > xi2 && q.x < xi2 + w2 && q.y > by - 30 && q.y < topoG + 60);
          const autoU = !interna && (bateSif || !!ponto), U = !interna && (it2.u === "s" || it2.u !== "n" && autoU);
          if (U && fechada) furos.push({ n: "Recorte na prateleira fixa acima da gaveta do módulo ".concat(i + 1), t: "para a passagem do sifão; marcar no local pela saída de esgoto", q: 1 });
          if (!interna && alcanca && fechada && !ponto && !it2.u) dica("".concat(nm, ': a gaveta saiu inteira porque o sifão fica acima da prateleira. Se a saída de esgoto for mais baixa, escolha "Sim" no recorte em U.'), sel);
          if (it2.u === "n" && autoU) aviso("".concat(nm, ": esta gaveta deve bater no sifão ou na cuba sem o recorte em U."), sel);
          const uw = bateCuba ? cb.l + 40 : m.uw, ud = Math.min(lg, (bateCuba ? czC + cb.p / 2 + 20 : tem && noModulo ? czC + 80 : 160) - zb);
          const cx = (noModulo ? cxC : ponto ? ponto.x : xi2 + w2 / 2) - bx - it15;
          peca("Lateral de gaveta", "gl", lg, hb, it15, "C", [1, 0, 0, 0], [bx, by, zb, it15, hb, lg], G);
          peca("Lateral de gaveta", "gl", lg, hb, it15, "C", [1, 0, 0, 0], [bx + wb - it15, by, zb, it15, hb, lg], G);
          peca("Frente interna de gaveta", "gf", inn, hb, it15, "C", [1, 0, 0, 0], [bx + it15, by, zf2 - it15, inn, hb, it15], G);
          const s1 = Math.max(0, cx - uw / 2 - it15), s2 = Math.max(0, inn - (cx + uw / 2) - it15);
          const cabe = U && s1 >= 40 && s2 >= 40 && ud <= lg - 70 && ud > 0;
          if (U && !cabe) aviso("".concat(nm, ": o recorte em U não deixa espaço útil nesta gaveta. Troque por frente fixa ou mude a cuba de módulo."), sel);
          if (cabe) {
            peca("Traseira de gaveta (U)", "gt", s1, hb, it15, "C", [1, 0, 0, 0], [bx + it15, by, zb, s1, hb, it15], G);
            peca("Traseira de gaveta (U)", "gt", s2, hb, it15, "C", [1, 0, 0, 0], [bx + wb - it15 - s2, by, zb, s2, hb, it15], G);
            peca("Lateral do U", "gu", ud, hb, it15, "C", [1, 0, 0, 0], [bx + it15 + s1, by, zb, it15, hb, ud], G);
            peca("Lateral do U", "gu", ud, hb, it15, "C", [1, 0, 0, 0], [bx + it15 + cx + uw / 2, by, zb, it15, hb, ud], G);
            peca("Fechamento do U", "gc", uw, hb, it15, "C", [1, 0, 0, 0], [bx + it15 + cx - uw / 2, by, zb + ud - it15, uw, hb, it15], G);
          } else peca("Traseira de gaveta", "gt", inn, hb, it15, "C", [1, 0, 0, 0], [bx + it15, by, zb, inn, hb, it15], G);
          const cfu = lg - 2 * it15 + 13, lfu = inn + 13;
          peca(
            "Fundo de gaveta",
            "gb",
            Math.max(cfu, lfu),
            Math.min(cfu, lfu),
            FU,
            "B",
            [0, 0, 0, 0],
            [bx + it15, by + 8, zb + it15, inn, FU, lg - 2 * it15],
            __spreadProps(__spreadValues({}, G), { U: cabe ? { x: cx - uw / 2, w: uw, d: ud - it15 } : null, nota: cabe ? "Recorte em U de ".concat(Math.round(uw), " × ").concat(Math.round(ud), " mm na traseira") : "" })
          );
          hw._gav = (hw._gav || 0) + 1;
        }
        if (it2.t !== "gaveta" && it2.t !== "gavi" && !/^(fixa|cega)$/.test(it2.t)) {
          const de = iy0, ate = iy1 - (topo && it2.t === "nicho" && !cheio ? e : 0);
          const l = prats.sort((a, b) => a[0] - b[0]), y0s = [de, ...l.map((q) => q[0] + e)], y1s = [...l.map((q) => q[0]), ate];
          y0s.forEach((a, k) => vaos.push({ i, j, x: xi, w, y0: a, y1: y1s[k], pp: k ? l[k - 1][1] : null, tubo: it2.t === "cabide" ? iz - 60 - ia : null }));
        }
        yt = yb;
      });
      if (comPorta(c)) {
        const nf = c.porta === "porta2" ? 2 : 1, px = m.pux.t === "c45" ? "toq" : m.pux.t, pv = px === "perf" ? m.pux.desc : 0, gx = ov ? g / 2 : g;
        const fx0 = xl + gx, fx1 = xr - gx, fy0 = y0R + gx, fh = y1R - y0R - 2 * gx, fw = nf === 2 ? (fx1 - fx0 - g) / 2 - pv : fx1 - fx0 - pv, zf = ov ? pc : P - ef, sel = [i, 0];
        for (let f = 0; f < nf; f++) {
          const lado = c.porta === "portaE" || nf === 2 && !f ? "E" : "D", vert = m.veioF === "v" || fh > 1815;
          const fr = { id: i + "-p", sel, t: "porta", lado, x: fx0 + f * (fw + g + 2 * pv) + (nf === 1 && lado === "D" ? pv : 0), y: fy0, z: zf, w: fw, h: fh, px, pega: "meio" };
          frentes.push(fr);
          peca("Porta", "frp" + i, vert ? fh : fw, vert ? fw : fh, ef, "F", [1, 1, 1, 1], null, { frente: fr, nota: "" });
          dobra(fr, lado === "E" ? pri : ult, m.am, "da coluna ".concat(i + 1));
          if (px === "sob") {
            ferr("pux|sob|".concat(m.pux.mod), "Puxador sobreposto ".concat(m.pux.mod, " mm"), 1, "un", "Ferragens");
            furos.push({ n: "Puxador: porta da coluna ".concat(i + 1), t: "dois furos com ".concat(m.pux.mod, " mm entre centros, na vertical, a 40 mm da borda de abertura e centro a ").concat(Math.round(alturaPux(fr)), " mm da base da porta"), q: 1 });
          }
          if (px === "perf") ferr("pux|perf", "Perfil puxador", fh / 1e3, "m", "Ferragens");
          if (px === "toq") ferr("pux|toq", "Fecho-toque", 1, "un", "Ferragens");
          const fol = lado === "E" ? pri ? folE : null : ult ? folD : null;
          if (fol !== null && fol < 15) aviso("".concat(nm, ": a porta abre encostada na parede. Preveja um fechamento de pelo menos 20 mm."), sel);
          if (fw > 600) aviso("".concat(nm, ": porta com ").concat(Math.round(fw), " mm de largura. Use duas portas nesta coluna."), sel);
        }
      }
    });
    if (correr) {
      const nf = m.folhas || 2, sb = 50, lw = (L + (nf - 1) * sb) / nf, fh = A - 40, vert = m.veioF === "v" || fh > 1815, kg = lw * fh * ef * 73e-8;
      for (let f = 0; f < nf; f++) {
        const fr = { id: "corr" + f, sel: [Math.min(f, n - 1), 0], t: "correr", x: f * (lw - sb), y: 20, z: P - (f % 2 ? 26 : 62), w: lw, h: fh, px: "cava", pega: "meio", desl: (f ? -1 : 1) * (lw - sb) };
        frentes.push(fr);
        peca("Porta de correr", "corr", vert ? fh : lw, vert ? lw : fh, ef, "F", [1, 1, 1, 1], null, { frente: fr, nota: "Altura considera 40 mm para trilhos e roldanas. Confirme no catálogo do kit" });
      }
      ferr("trilho", "Trilho para porta de correr (par, em cima e embaixo)", L / 1e3, "m", "Ferragens");
      ferr("rold", "Kit de roldanas por folha", nf, "un", "Ferragens");
      ferr("cava", "Puxador cava de embutir", nf, "un", "Ferragens");
      if (lw > 1300 || kg > 40) aviso("Cada folha de correr tem ".concat(Math.round(lw), " mm e cerca de ").concat(Math.round(kg), " kg. Use mais folhas ou confirme a carga do kit."));
      const jan = Array.from({ length: nf }, (_, k) => [k ? k * (lw - sb) + sb : 0, k === nf - 1 ? L : (k + 1) * (lw - sb)]);
      cols.forEach(({ x: a, w, c, i }) => {
        if (c.itens.some((t) => t.t === "gavi") && !jan.some((j) => a >= j[0] - 1 && a + w <= j[1] + 1)) aviso("Coluna ".concat(i + 1, ": as gavetas internas batem na folha de correr. Alinhe a coluna com uma das folhas."), [i, 0]);
      });
    }
    [...partes.map((q) => q.box).filter(Boolean)].forEach((b) => {
      b[0] += tE;
      b[1] += tB;
    });
    frentes.forEach((f) => {
      f.x += tE;
      f.y += tB;
    });
    varoes.forEach((b) => {
      b.x += tE;
      b.y += tB;
    });
    gavs.forEach((b) => {
      b.x += tE;
      b.y0 += tB;
    });
    vaos.forEach((b) => {
      b.x += tE;
      b.y0 += tB;
      b.y1 += tB;
    });
    const vh = m.veioF !== "v" && At <= 1815, npn = (tE ? 1 : 0) + (tD ? 1 : 0) + (tB ? 1 : 0);
    const painel = (nome, x2) => peca(nome, "pext", vh ? P : At, vh ? At : P, ef, "F", vh ? [vis, 0, 1, 0] : [1, 0, vis, 0], [x2, 0, 0, ef, At, P], { eixo: vh ? 2 : 1 });
    if (tE) painel("Painel externo lateral", 0);
    if (tD) painel("Painel externo lateral", Lt - ef);
    if (tB) peca("Painel externo inferior", "pinf", L, P, ef, "F", [1, 0, 0, 0], [tE, 0, 0, L, ef, P], { eixo: 0 });
    if (npn) ferr("par25", "Parafuso 3,5 × 25 mm (painéis, por dentro da caixa)", npn * 6, "un", "Fixação e consumo");
    const fecho = (lado, fol, arr, per) => {
      if (fol === null) return;
      const maior = fol + per + Math.max(...arr) - Math.min(...arr);
      peca("Fechamento ".concat(lado), "fec", At, Math.ceil(maior) + 10, ef, "F", [1, 0, vis, 0], [lado === "esquerdo" ? -fol : Lt, 0, P - ef, Math.max(1, fol), At, ef], { nota: "Ajustar no local conforme a parede" });
    };
    if (m.fechE && folE !== null) fecho("esquerdo", folE, lista(med.esq), v.pE);
    if (m.fechD && folD !== null) fecho("direito", folD, lista(med.dir), v.pD);
    if (tipo === "male") ferr("uniao", "Parafuso de união entre módulos", 4, "un", "Ferragens");
    else if (!susp) ferr("pe", "Pé regulável", 2 * (1 + Math.ceil(L / 700)), "un", "Ferragens");
    const nd = Object.values(hw).filter((h) => h.k && h.k.startsWith("dob")).reduce((s, h) => s + h.q, 0), ng = hw._gav || 0;
    delete hw._gav;
    ferr("par45", "Parafuso 4,0 × 45 mm (caixa)", trav * 4 + ng * 8, "un", "Fixação e consumo");
    if (nd + ng) ferr("par14", "Parafuso 3,5 × 14 mm (ferragens)", nd * 4 + ng * 12, "un", "Fixação e consumo");
    ferr("cav", "Cavilha 8 × 30 mm", trav * 4, "un", "Fixação e consumo");
    ferr("bucha", "Bucha e parafuso para parede", (susp ? 2 : 1) * Math.max(2, 1 + Math.ceil((L - 100) / 400)), "un", "Fixação e consumo");
    ferr("cola", "Cola para madeira", 1, "un", "Fixação e consumo");
    ferr("sil", "Silicone antifungo", 1, "un", "Fixação e consumo");
    return { L: Lt, A: At, P, pc, tB, ext, yBase, x0, vao: v, folE, folD, tipo, susp, tE, vaos, gavs, pMax: Math.floor(profUtil - 20), e, varoes, dicas, partes, frentes, furos, hw: Object.values(hw), avisos: avisos.filter((a, i) => avisos.findIndex((b) => b.t === a.t) === i), cols, cuba: { tem, x: cxC + tE, z: czC, desce }, pts: pts.map((q) => __spreadProps(__spreadValues({}, q), { x: q.x + tE, y: q.y + tB })), topo: yBase + At + (sobTampo ? m.tampo.e : 0) };
  }
  const FORMAS = { I: ["A"], LD: ["A", "B"], LE: ["A", "C"], U: ["A", "B", "C"] };
  const PAREDE = { A: "Principal", B: "Direita", C: "Esquerda" }, CHMED = { A: "med", B: "medB", C: "medC" };
  const paredes = (p) => FORMAS[p.forma || "I"] || FORMAS.I;
  const kindDe = (m) => m.kind || "gab", ehAlto = (m) => /aereo|male/.test(kindDe(m)), baseDe = (p, m) => p.movs.find((q) => q.id && q.id === m.sobre);
  function faltasProj(p) {
    const f = [];
    const ws = paredes(p);
    ws.forEach((w) => faltas(__spreadProps(__spreadValues({}, p[CHMED[w]]), { fotos: [1] })).forEach((t) => f.push(ws.length > 1 ? "Parede ".concat(PAREDE[w].toLowerCase(), ": ").concat(t.toLowerCase()) : t)));
    return f;
  }
  function limites(p, w) {
    const v = vao(p[CHMED[w]], w === "A" && p.movs.length && kindDe(p.movs[0]) === "gab" ? p.movs[0].P : 580);
    return { v, cE: v.xE === null ? null : v.xE + v.pE, cD: v.xD === null ? null : v.xD - v.pD };
  }
  function posicionar(p) {
    const ws = paredes(p), lim = {}, canto = num(p.canto) ? p.canto : 50, us = p.movs.map((m, i) => ({ m, i, par: ws.includes(m.par) ? m.par : "A", alto: ehAlto(m) }));
    p.movs.forEach((m) => {
      const b = m.kind === "male" && baseDe(p, m);
      if (b) {
        m.L = b.L;
        m.P = b.P;
        m.par = b.par;
      }
    });
    us.forEach((u) => {
      const k = kindDe(u.m);
      u.P = u.m.P;
      u.L = u.m.L;
      u.A = u.m.A;
      u.y = k === "aereo" ? u.m.y : k === "vao" ? 0 : k === "gab" && u.m.mont === "susp" ? u.m.topo - u.m.tampo.e - u.m.A : u.m.pe;
      if (k === "vao") u.A = VAOS[u.m.vao][1];
    });
    ws.forEach((w) => lim[w] = limites(p, w));
    ws.forEach((w) => {
      const { cE, cD } = lim[w], meus = us.filter((u) => u.par === w), A = us.filter((u) => u.par === "A");
      const reserva = (alto) => {
        if (w === "A") return 0;
        const perto = A.filter((u) => (alto ? u.alto || u.y + u.A > 1300 : !u.alto) && (w === "B" ? u.x + u.L > lim.A.cD - 700 : u.x < lim.A.cE + 700));
        return perto.length ? Math.max(...perto.map((u) => u.P)) + canto : 0;
      };
      const direita = w === "C" || w === "A" && (cE === null ? cD !== null : p.forma === "LD");
      [false, true].forEach((alto) => {
        const fl = meus.filter((u) => u.alto === alto && kindDe(u.m) !== "male");
        if (!fl.length) return;
        const res = reserva(alto), a = fl[0], z = fl[fl.length - 1], tot = soma(fl.map((u) => u.L + (u.m.antes || 0)));
        let x = direita ? cD - res - tot - (w === "A" && z.m.fechD ? 20 : 0) : cE !== null ? cE + res + (w !== "B" && a.m.fechE ? 20 : 0) : -tot / 2;
        if (alto && direita) {
          let d = cD - res - (w === "A" && z.m.fechD ? 20 : 0);
          fl.slice().reverse().forEach((u) => {
            let n = d - u.L;
            for (let k = 0; k < 9; k++) {
              const o = meus.find((b) => !b.alto && b.x < n + u.L - 1 && b.x + b.L > n + 1 && b.y + b.A > u.y + 1);
              if (!o) break;
              n = o.x - u.L;
            }
            u.x = n;
            d = n - (u.m.antes || 0);
          });
          return;
        }
        fl.forEach((u) => {
          if (kindDe(u.m) === "gab" && fl.length === 1) {
            u.livre = true;
            return;
          }
          x += u.m.antes || 0;
          if (alto) for (let k = 0; k < 9; k++) {
            const o = meus.find((b) => !b.alto && num(b.x) && b.x < x + u.L - 1 && b.x + b.L > x + 1 && b.y + b.A > u.y + 1);
            if (!o) break;
            x = o.x + o.L;
          }
          u.x = x;
          x += u.L;
        });
      });
      meus.filter((u) => u.livre).forEach((u) => {
        const m = u.m;
        u.x = m.pos === "esq" && cE !== null ? cE + m.dist : m.pos === "dir" && cD !== null ? cD - m.dist - m.L : (cE !== null && cD !== null ? (cE + cD) / 2 : 0) - m.L / 2;
      });
    });
    us.filter((u) => kindDe(u.m) === "male").forEach((u) => {
      const b = us.find((o) => o.m === baseDe(p, u.m));
      if (b) {
        u.x = b.x;
        u.y = b.y + b.A;
      } else {
        u.x = 0;
        u.y = 2e3;
      }
    });
    return { us, lim, ws, canto };
  }
  function montagem(p, mats) {
    const { us, lim, ws, canto } = posicionar(p), avisos = [], dicas = [], extras = [], tampos = [];
    const cont = {};
    us.slice().sort((a, b) => ws.indexOf(a.par) - ws.indexOf(b.par) || a.x - b.x).forEach((u) => {
      const k = kindDe(u.m), b = k === "vao" ? VAOS[u.m.vao][0] : TIPOS[k];
      cont[b] = (cont[b] || 0) + 1;
      u.num = cont[b];
      u.base = b;
    });
    us.forEach((u) => {
      u.nome = u.m.nome || (cont[u.base] > 1 ? "".concat(u.base, " ").concat(u.num) : u.base);
    });
    const xD = lim.A.v.xD, xE = lim.A.v.xE, planta = (w, x, z) => w === "A" ? [x, z] : w === "B" ? [xD - z, x - lim.B.v.xE] : [xE + z, lim.C.v.xD - x];
    us.forEach((u) => {
      const a = planta(u.par, u.x, 0), b = planta(u.par, u.x + u.L, u.P);
      u.bb = [Math.min(a[0], b[0]), u.y, Math.min(a[1], b[1]), Math.max(a[0], b[0]), u.y + u.A, Math.max(a[1], b[1])];
    });
    const toca = (a, b, f = 1) => a[0] < b[3] - f && b[0] < a[3] - f && a[1] < b[4] - f && b[1] < a[4] - f && a[2] < b[5] - f && b[2] < a[5] - f;
    us.forEach((u, i) => us.slice(i + 1).forEach((o) => {
      if (toca(u.bb, o.bb)) avisos.push({ t: "".concat(u.nome, " e ").concat(o.nome, " ocupam o mesmo espaço."), u: u.i });
    }));
    const escondido = (u, lado) => {
      const { cE, cD } = lim[u.par], ponta = lado === "E" ? u.x : u.x + u.L, par = lado === "E" ? cE : cD;
      if (par !== null && Math.abs(ponta - par) < 60) return true;
      if (u.par !== "A" && (u.par === "B" ? lado === "E" : lado === "D")) {
        const c = planta(u.par, ponta, 0)[1];
        if (us.some((o) => o.par === "A" && o.m.kind !== "vao" && Math.abs(o.P - c) < canto + 25 && o.y <= u.y + 5 && o.y + o.A >= u.y + u.A - 5)) return true;
      }
      return us.some((o) => o !== u && o.par === u.par && kindDe(o.m) !== "vao" && Math.abs((lado === "E" ? o.x + o.L : o.x) - ponta) < 5 && o.P >= u.P - 20 && o.y <= u.y + 5 && o.y + o.A >= u.y + u.A - 5);
    };
    us.forEach((u) => {
      if (kindDe(u.m) === "vao") return;
      const pn = (v, l) => v === "auto" ? !escondido(u, l) : v !== false;
      u.r = calc(p, mats, u.m, { med: p[CHMED[u.par]], x: u.x, y: u.y, painE: pn(u.m.painE, "E"), painD: pn(u.m.painD, "D") });
      const pre = us.length > 1 ? u.nome + ": " : "";
      u.r.avisos.forEach((a) => avisos.push({ t: pre + (pre ? a.t[0].toLowerCase() + a.t.slice(1) : a.t), u: u.i, sel: a.sel }));
      u.r.dicas.forEach((a) => dicas.push({ t: pre + (pre ? a.t[0].toLowerCase() + a.t.slice(1) : a.t), u: u.i, sel: a.sel }));
    });
    us.filter((u) => u.par === "A" && u.r).forEach((u) => u.r.frentes.filter((f) => f.t !== "cega" && f.t !== "fixa").forEach((f) => {
      const a = u.x + f.x, b = a + f.w;
      const o = us.find((q) => q.par !== "A" && q.bb[0] < b - 5 && q.bb[3] > a + 5 && q.bb[1] < u.y + f.y + f.h && q.bb[4] > u.y + f.y && q.bb[2] < u.P + 700);
      if (o) avisos.push({ t: "".concat(u.nome, ": uma porta ou gaveta fica presa atrás de ").concat(o.nome, ". Use frente cega nesse canto."), u: u.i, sel: f.sel });
    }));
    const ref = p.movs.find((m) => kindDe(m) !== "vao"), ef = ref ? ref.ef : 18, corF = ref ? ref.corF : "branco";
    const extra = (n, k, par, box, c, l, fita, nota) => extras.push({ n, k, par, box, c: r1(c), l: r1(l), e: ef, mat: corF, fm: corF, mt: "F", fita, nota: nota || "" });
    ws.forEach((w) => {
      const { cE, cD } = lim[w], bx = us.filter((u) => u.par === w && !u.alto).sort((a, b) => a.x - b.x), al = us.filter((u) => u.par === w && u.alto).sort((a, b) => a.x - b.x);
      const grupos = (l, ok) => l.reduce((g, u) => {
        if (!ok(u)) {
          g.push(null);
          return g;
        }
        const q = g[g.length - 1];
        if (q && Math.abs(q[q.length - 1].x + q[q.length - 1].L - u.x) < 25) q.push(u);
        else g.push([u]);
        return g;
      }, []).filter(Boolean);
      const noCanto = (u) => w === "B" ? Math.abs(planta(w, u.x, 0)[1] - canto) < 1e9 && u === (u.alto ? al : bx)[0] : w === "C" ? u === (u.alto ? al : bx)[(u.alto ? al : bx).length - 1] : false;
      [bx, al].forEach((l) => {
        const u = w === "B" ? l[0] : w === "C" ? l[l.length - 1] : null;
        if (!u || !u.r || !us.some((o) => o.par === "A" && o.alto === u.alto)) return;
        const f = w === "B" ? u.x - canto : u.x + u.L;
        extra("Fechamento de canto", "fcan", w, [f, u.y, u.P - ef, canto, u.A, ef], u.A, canto, [1, 0, u.alto ? 1 : 0, 0], "Une ".concat(u.nome, " ao móvel da parede principal"));
      });
      grupos(bx, (u) => u.r && !u.r.susp).forEach((g) => {
        const a = g[0], z = g[g.length - 1], h = Math.min(...g.map((u) => u.y)) - 5, P = Math.min(...g.map((u) => u.P)) - 50;
        let x0 = a.x, x1 = z.x + z.L;
        if (w === "B" && noCanto(a) && us.some((o) => o.par === "A" && !o.alto)) x0 -= canto + 50;
        if (w === "C" && noCanto(z) && us.some((o) => o.par === "A" && !o.alto)) x1 += canto + 50;
        const q = Math.ceil((x1 - x0) / 2700), c = (x1 - x0) / q;
        for (let i = 0; i < q; i++) extra("Rodapé", "rod", w, [x0 + c * i, 2, P - ef, c, h, ef], c, h, [1, 0, 0, 0], "Preso aos pés por presilhas");
      });
      grupos(bx, (u) => u.m.kind === "base" || u.m.kind === "vao" && u.m.vao === "lava").forEach((g) => {
        const a = g[0], z = g[g.length - 1], t = (g.find((u) => u.r) || { m: ref }).m.tampo, D = Math.max(...g.map((u) => u.P)) + t.bf, viz = (x) => bx.some((o) => !g.includes(o) && (Math.abs(o.x + o.L - x) < 25 || Math.abs(o.x - x) < 25));
        const tA = us.filter((o) => o.par === "A" && o.m.kind === "base"), pA = tA.length ? Math.max(...tA.map((o) => o.P)) + t.bf : 0;
        const x0 = w === "B" && a === bx[0] && pA ? lim.B.v.xE + pA : cE !== null && a.x - cE < 60 ? cE : a.x - (viz(a.x) ? 0 : t.bal), x1 = w === "C" && z === bx[bx.length - 1] && pA ? lim.C.v.xD - pA : cD !== null && cD - z.x - z.L < 60 ? cD : z.x + z.L + (viz(z.x + z.L) ? 0 : t.bal);
        const y = Math.max(...g.map((u) => u.r ? u.y + u.A : 0));
        if (g.some((u) => u.r && Math.abs(u.y + u.A - y) > 1)) avisos.push({ t: "Os balcões têm alturas diferentes sob o mesmo tampo.", u: a.i });
        tampos.push({ par: w, x0, x1, P: D, y, e: t.e, cor: t.cor, cubas: g.filter((u) => u.r && u.r.cuba.tem).map((u) => ({ x: u.x + u.r.cuba.x, z: u.r.cuba.z, cb: u.m.cuba, m: u.m })), cooks: g.filter((u) => u.m.cook).map((u) => ({ x: u.x + u.L / 2, w: Math.min(u.L - 40, 590) })) });
      });
    });
    const map = {}, hw = {}, furos = [], junta = (q, nome) => {
      const n = q.n.replace(/ (esquerda|direita|esquerdo|direito)$/, ""), k = [n, q.c, q.l, q.e, q.mat, q.fm, q.fita.join(""), q.nota || ""].join("|"), o = map[k] = map[k] || __spreadProps(__spreadValues({}, q), { n, q: 0, onde: [] });
      o.q++;
      if (nome && !o.onde.includes(nome)) o.onde.push(nome);
    };
    us.forEach((u) => {
      if (!u.r) return;
      const nm = us.length > 1 ? u.nome : "";
      u.r.partes.forEach((q) => junta(q, nm));
      u.r.hw.forEach((h) => {
        (hw[h.k] = hw[h.k] || __spreadProps(__spreadValues({}, h), { q: 0 })).q += h.q;
      });
      u.r.furos.forEach((f) => furos.push(__spreadProps(__spreadValues({}, f), { n: (nm ? nm + ". " : "") + f.n })));
    });
    extras.forEach((q) => junta(q, ws.length > 1 ? "Parede " + PAREDE[q.par].toLowerCase() : ""));
    const nu = us.filter((u) => u.r).length;
    if (hw.cola) hw.cola.q = Math.ceil(nu / 4);
    if (hw.sil) hw.sil.q = Math.ceil(nu / 6);
    if (extras.some((q) => q.k === "rod")) hw.pres = { k: "pres", n: "Presilha de rodapé", un: "un", grupo: "Ferragens", q: soma(extras.filter((q) => q.k === "rod").map((q) => Math.max(2, Math.ceil(q.c / 600)))) };
    const pecas = Object.values(map).sort((a, b) => b.e - a.e || (a.mat > b.mat ? 1 : a.mat < b.mat ? -1 : 0) || b.c * b.l - a.c * a.l);
    pecas.forEach((q, i) => {
      q.num = i + 1;
    });
    const beira = (m, r) => (r.L + (r.folE === null ? m.tampo.bal : Math.min(m.tampo.bal, Math.max(0, r.folE))) + (r.folD === null ? m.tampo.bal : Math.min(m.tampo.bal, Math.max(0, r.folD)))) * (r.P + m.tampo.bf) / 1e6;
    const tampoM2 = soma(us.filter((u) => u.r && kindDe(u.m) === "gab").map((u) => beira(u.m, u.r))) + soma(tampos.map((t) => (t.x1 - t.x0) * t.P / 1e6));
    const uni = (a, i) => a.findIndex((b) => b.t === a[i].t) === i;
    return { us, ws, lim, canto, extras, tampos, tampoM2, nCubas: us.filter((u) => u.r && u.r.cuba.tem).length, pecas, hw: Object.values(hw), furos, avisos: avisos.filter((a, i) => uni(avisos, i)), dicas: dicas.filter((a, i) => uni(dicas, i)) };
  }
  const it = (t, h, x) => __spreadValues({ t, h: num(h) ? h : null, prat: 0 }, x), umaCol = (...i) => [{ w: null, itens: i }];
  const GERAIS = ["corF", "corC", "corI", "corB", "sis", "veioF", "ec", "ef", "folga", "ft", "band", "frente", "am", "cor", "sobra", "uw", "pux", "tampo"];
  function padrao(kind, ref) {
    const g = { corC: "branco", corF: "carvalho", sis: "ext", corI: "branco", corB: "branco", painB: false, veioF: kind === "guarda" ? "v" : "h", pos: "centro", dist: 0, fechE: false, fechD: false, ec: 15, ef: 18, folga: 3, frente: "sobre", uw: 240, am: 1, cor: "tel", pux: { t: "sob", mod: kind === "guarda" ? 192 : 160, cor: "preto", pos: "topo", vao: 20, desc: 3 }, band: true, ft: 5, tampo: { e: 20, bal: 0, bf: 20, cor: "branco" }, cuba: { t: "nenhuma", col: 0, l: 500, p: 400, h: 180 }, sobra: 10, fitas: {} };
    if (ref) GERAIS.forEach((k) => {
      if (ref[k] !== void 0) g[k] = JSON.parse(JSON.stringify(ref[k]));
    });
    const m = __spreadProps(__spreadValues({}, g), { kind, par: "A", antes: 0, painE: "auto", painD: "auto" });
    if (kind === "base") return __spreadProps(__spreadValues({}, m), { L: 800, A: 780, P: 580, pe: 100, mont: "pes", cols: umaCol(it("porta2", null, { prat: 1 })) });
    if (kind === "aereo") return __spreadProps(__spreadValues({}, m), { L: 800, A: 700, P: 350, y: 1500, cols: umaCol(it("porta2", null, { prat: 1 })) });
    if (kind === "male") return __spreadProps(__spreadValues({}, m), { L: 1700, A: 380, P: 580, cols: umaCol(it("porta2")) });
    if (kind === "torre") return __spreadProps(__spreadValues({}, m), { L: 650, A: 2100, P: 580, pe: 100, mont: "pes", cols: umaCol(it("porta2", 440, { prat: 0 }), it("micro", 400), it("forno", 600), it("gaveta"), it("gaveta")) });
    if (kind === "guarda") return __spreadProps(__spreadValues({}, m), { L: 1700, A: 2200, P: 580, pe: 100, mont: "pes", portas: "abrir", folhas: 2, cols: interior(2, "porta2") });
    return { kind: "vao", vao: "geladeira", L: 900, P: 700, A: 1850, par: "A", antes: 0 };
  }
  const idMov = () => "m" + Math.random().toString(36).slice(2, 9);
  function separaMaleiro(movs, i) {
    const m = movs[i];
    if (m.kind !== "guarda" || movs.some((q) => q.kind === "male" && q.sobre === m.id)) return -1;
    m.id = m.id || idMov();
    const tem = (c) => c.itens.length > 1 && c.itens[0].t === "aberto" && num(c.itens[0].h), hs = m.cols.filter(tem).map((c) => c.itens[0].h), h = (hs.length ? Math.max(...hs) : 350) + 2 * m.ec, util = (m.L - 60) / m.cols.length;
    if (m.A - h < 1e3) return -1;
    const a = padrao("male", m);
    Object.assign(a, { id: idMov(), sobre: m.id, L: m.L, P: m.P, par: m.par, A: h, fechE: m.fechE, fechD: m.fechD, painE: m.painE, painD: m.painD, cols: m.cols.map((c) => ({ w: c.w, itens: [it(c.porta && c.porta !== "nenhuma" ? c.porta : (c.w || util) < 480 ? "portaE" : "porta2")] })) });
    m.cols.forEach((c) => {
      if (tem(c)) c.itens.shift();
      if (c.itens.every((q) => num(q.h))) (c.itens.find((q) => q.t === "cabide") || c.itens[c.itens.length - 1]).h = null;
    });
    m.A -= h;
    movs.splice(i + 1, 0, a);
    return i + 1;
  }
  function juntaMaleiro(movs, i) {
    const m = movs[i], j = movs.findIndex((q) => q.kind === "male" && q.sobre === m.id);
    if (j < 0) return false;
    const a = movs[j];
    m.A += a.A;
    m.cols.forEach((c) => c.itens.unshift(it("aberto", a.A - 2 * m.ec)));
    movs.splice(j, 1);
    return true;
  }
  function parteGuarda(movs, i) {
    const m = movs[i], n = m.cols.length;
    if (m.kind !== "guarda" || n < 2) return false;
    const tinha = juntaMaleiro(movs, i), k = Math.ceil(n / 2), b = JSON.parse(JSON.stringify(m));
    b.id = idMov();
    b.cols = b.cols.slice(k);
    m.cols = m.cols.slice(0, k);
    [m, b].forEach((q) => {
      if (q.cols.every((c) => num(c.w))) q.cols[0].w = null;
    });
    b.L = Math.floor(m.L * (n - k) / n);
    m.L -= b.L;
    b.antes = 0;
    b.fechE = false;
    m.fechD = false;
    if (m.portas === "correr") [m, b].forEach((q) => {
      q.folhas = 2;
    });
    movs.splice(i + 1, 0, b);
    if (tinha) {
      separaMaleiro(movs, i + 1);
      separaMaleiro(movs, i);
    }
    return true;
  }
  const INTERIOR = [() => [it("aberto", 350), it("cabide")], () => [it("aberto", 350), it("cabide", 950), it("gavi", 540, { q: 3 }), it("aberto", null, { prat: 1 })], () => [it("aberto", 350), it("aberto", null, { prat: 4 })]];
  function interior(n, porta) {
    return Array.from({ length: n }, (_, i) => ({ w: null, porta, itens: INTERIOR[(i + (n === 1 ? 1 : 0)) % 3]() }));
  }
  const GAVETEIRO = () => umaCol(it("gaveta", 160), it("gaveta"), it("gaveta"));
  function gerarCozinha(p, o) {
    const ws = paredes(p), ref = o.ref, PB = 580, PA = 350, CT = num(p.canto) ? p.canto : 50, movs = [], base = {}, erros = [];
    const novoM = (k, x) => Object.assign(padrao(k, ref), x), fixoEm = p.forma === "LE" || p.forma === "U" ? "C" : p.forma === "LD" ? "B" : "A";
    const cEde = (w) => {
      const l = limites(__spreadProps(__spreadValues({}, p), { movs: [] }), w);
      return l.cE !== null && b0(w, l);
    }, b0 = (w, l) => {
      const W = num(o.comp && o.comp[w]) ? o.comp[w] : Infinity;
      return !((w === "C" || p.forma === "LD") && l.v.largura !== null && W < l.v.largura - 60);
    };
    const divide = (R) => {
      if (R < 250) return [];
      const n = Math.ceil(R / 900), w = Math.floor(R / n);
      return Array.from({ length: n }, (_, i) => i ? w : R - w * (n - 1));
    };
    ws.forEach((w) => {
      const { v, cE, cD } = limites(__spreadProps(__spreadValues({}, p), { movs: [] }), w), larg = v.largura === null ? Infinity : Math.floor(v.largura), W = Math.min(larg, num(o.comp && o.comp[w]) ? o.comp[w] : larg === Infinity ? 2400 : larg);
      const cantoE = w === "A" && ws.includes("C"), cantoD = w === "A" && ws.includes("B"), solta = W < larg - 60;
      const mE = !cantoE && w !== "B" && cE !== null && !(solta && (w === "C" || p.forma === "LD")) && !(w === fixoEm && o.geladeira && w !== "B") ? 20 : 0, mD = !cantoD && w !== "C" && cD !== null && !(solta && !(w === "A" && p.forma === "LD")) ? 20 : 0;
      const res = w === "A" ? 0 : PB + CT, fx = [];
      if (w === fixoEm) {
        if (o.geladeira) fx.push(novoM("vao", { vao: "geladeira", L: 900 }));
        if (o.torre) fx.push(novoM("torre"));
      }
      const fE = w !== "B", cegaW = PB + CT - 22, quina = (lado) => novoM("base", { L: 1100, canto: lado, cols: lado === "D" ? [{ w: null, itens: [it("portaE", null, { prat: 1 })] }, { w: cegaW, itens: [it("cega")] }] : [{ w: cegaW, itens: [it("cega")] }, { w: null, itens: [it("portaD", null, { prat: 1 })] }] });
      let R = W - mE - mD - res - soma(fx.map((m) => m.L)) - (cantoE ? 1100 : 0) - (cantoD ? 1100 : 0);
      if (R < 0) erros.push("A parede ".concat(PAREDE[w].toLowerCase(), " é curta para esses itens: faltam ").concat(Math.ceil(-R), " mm."));
      const mods = divide(R).map((L) => novoM("base", { L, livre: 1 })), sobra = mods.length ? 0 : Math.max(0, R);
      const seq = [...cantoE ? [quina("E")] : [], ...fE ? fx : [], ...mods, ...fE ? [] : fx.slice().reverse(), ...cantoD ? [quina("D")] : []];
      if (sobra && (cantoE || cantoD)) seq.find((m) => m.canto).L += sobra;
      seq.forEach((m) => {
        m.par = w;
      });
      if (mE && seq[0] && seq[0].kind !== "vao") seq[0].fechE = true;
      if (mD && seq.length && seq[seq.length - 1].kind !== "vao") seq[seq.length - 1].fechD = true;
      base[w] = { seq, mods, W, mE, mD, fx, cantoE, cantoD, fE };
    });
    const A = base.A.mods, outra = ws.slice(1).map((w) => base[w].mods).find((l) => l.length), pia = A[Math.floor((A.length - 1) / 2)] || outra && outra[0];
    if (pia) {
      pia.livre = 0;
      pia.cols = umaCol(it(pia.L < 500 ? "portaE" : "porta2"));
      pia.cuba.t = "embutida";
      pia.cuba.l = Math.min(500, pia.L - 140);
    } else erros.push("Não sobrou módulo para a pia.");
    const cand = (outra || []).filter((m) => m !== pia), fog = cand.length ? cand[Math.floor((cand.length - 1) / 2)] : A.filter((m) => m !== pia && Math.abs(A.indexOf(m) - A.indexOf(pia)) > 1).pop() || A.filter((m) => m !== pia).pop();
    if (fog) {
      fog.livre = 0;
      if (o.fogao === "piso") Object.assign(fog, { kind: "vao", vao: "fogao", A: 880 });
      else {
        fog.cook = true;
        fog.cols = umaCol(it("gaveta"), it("gaveta"));
      }
    } else erros.push("Não sobrou módulo para o fogão.");
    const todos = ws.flatMap((w) => base[w].mods), lv = todos.filter((m) => m.livre);
    if (o.lava && pia) {
      const l = Object.values(base).map((b) => b.mods).find((l2) => l2.includes(pia)), i = l.indexOf(pia), v = [l[i + 1], l[i - 1]].find((m) => m && m.livre && m.L >= 600);
      if (v) {
        const dif = v.L - 610;
        Object.assign(v, { kind: "vao", vao: "lava", L: 610, A: 820, livre: 0 });
        pia.L += dif;
      } else erros.push("Não sobrou espaço para a lava-louças ao lado da pia.");
    }
    lv.filter((m) => m.livre).forEach((m, i) => {
      if (!i) m.cols = GAVETEIRO();
      else if (m.L < 500) m.cols = umaCol(it("portaE", null, { prat: 1 }));
    });
    ws.forEach((w) => {
      const b = base[w];
      b.seq.forEach((m) => {
        delete m.livre;
        delete m.canto;
        movs.push(m);
      });
      if (!o.aereo) return;
      const res = w === "A" ? 0 : PA + CT, gel = b.fx.find((m) => m.kind === "vao"), fixo = soma(b.fx.map((m) => m.L)), quinaA = (b.cantoE ? 1 : 0) + (b.cantoD ? 1 : 0), cw = PA + CT - 22, R = b.W - b.mE - b.mD - res - fixo - 850 * quinaA;
      const q = (l) => novoM("aereo", { L: 850, cols: l === "D" ? [{ w: null, itens: [it("portaE", null, { prat: 1 })] }, { w: cw, itens: [it("cega")] }] : [{ w: cw, itens: [it("cega")] }, { w: null, itens: [it("portaD", null, { prat: 1 })] }] });
      const ms = divide(R).map((L) => novoM("aereo", { L, cols: umaCol(it(L < 500 ? "portaE" : "porta2", null, { prat: 1 })) })), naParede = gel && b.fE && cEde(w), sg = gel ? [novoM("aereo", { L: gel.L - (naParede ? 20 : 0), fechE: !!naParede, y: 1900, A: 300, P: 580, cols: umaCol(it("porta2")) })] : [];
      const s = [...b.cantoE ? [q("E")] : [], ...b.fE ? sg : [], ...ms, ...b.fE ? [] : sg, ...b.cantoD ? [q("D")] : []];
      s.forEach((m) => {
        m.par = w;
      });
      if (b.mE && s[0]) {
        if (!(gel && b.fE)) s[0].fechE = true;
      }
      if (b.mD && s.length && !(gel && !b.fE)) s[s.length - 1].fechD = true;
      movs.push(...s);
    });
    return { movs, erros };
  }
  function gerarGuarda(p, o) {
    const { v, cE, cD } = limites(__spreadProps(__spreadValues({}, p), { movs: [] }), "A"), larg = v.largura === null ? Infinity : Math.floor(v.largura), W = Math.min(larg, num(o.comp && o.comp.A) ? o.comp.A : larg === Infinity ? 1800 : larg), solta = W < larg - 60;
    const mE = cE !== null ? 20 : 0, mD = cD !== null && !solta ? 20 : 0, P = o.portas === "correr" ? 650 : 580, alt = v.altura || 2500;
    const A = Math.max(1600, Math.min(2300, Math.floor((Math.sqrt(alt ** 2 - P ** 2) - 10) / 10) * 10, Math.floor((alt - 130) / 10) * 10)), R = W - mE - mD, n = Math.max(1, Math.ceil(R / 2400)), movs = [];
    for (let i = 0; i < n; i++) {
      const L = i ? Math.floor(R / n) : R - Math.floor(R / n) * (n - 1), m = Object.assign(padrao("guarda", o.ref), { L, A, P, portas: o.portas, fechE: !!mE && !i, fechD: !!mD && i === n - 1 });
      if (o.portas === "correr") {
        m.folhas = L > 2100 ? 3 : 2;
        const lw = (L + (m.folhas - 1) * 50) / m.folhas;
        m.cols = interior(m.folhas, "nenhuma");
        const g = m.cols.find((c) => c.itens.some((t) => t.t === "gavi"));
        if (g) {
          const c = m.cols;
          c.splice(c.indexOf(g), 1);
          c.push(g);
          g.w = Math.floor(lw - 50 - 15 - 18 - 5);
        }
      } else {
        const k = Math.max(1, Math.ceil((L - 60) / 1e3));
        m.cols = interior(k, (L - 60) / k < 480 ? "portaE" : "porta2");
      }
      movs.push(m);
    }
    if (o.male) for (let i = movs.length - 1; i >= 0; i--) separaMaleiro(movs, i);
    return { movs, erros: R < 400 ? ["O espaço é curto para um guarda-roupa."] : [] };
  }
  function encaixar(itens, W, H, k, ordem, corte) {
    const ch = [], fora = [];
    itens.slice().sort(ordem).forEach((it2) => {
      let best = null;
      const tenta = (s2, si) => s2.livre.forEach((f2, fi2) => {
        [[it2.c, it2.l, 0], ...it2.gira ? [[it2.l, it2.c, 1]] : []].forEach(([w2, h2, g2]) => {
          if (w2 > f2.w + 1e-6 || h2 > f2.h + 1e-6) return;
          const pt = si * 1e7 + Math.min(f2.w - w2, f2.h - h2);
          if (!best || pt < best.pt) best = { pt, s: s2, fi: fi2, w: w2, h: h2, g: g2 };
        });
      });
      ch.forEach(tenta);
      if (!best) {
        const s2 = { livre: [{ x: 0, y: 0, w: W, h: H }], pos: [] };
        tenta(s2, ch.length);
        if (!best) {
          fora.push(it2);
          return;
        }
        ch.push(s2);
      }
      const { s, fi, w, h, g } = best, f = s.livre.splice(fi, 1)[0];
      s.pos.push({ x: f.x, y: f.y, w, h, g, it: it2 });
      const rw = f.w - w - k, rh = f.h - h - k, hor = corte === "h" ? true : corte === "v" ? false : rw < rh;
      if (rw > 0) s.livre.push({ x: f.x + w + k, y: f.y, w: rw, h: hor ? h : f.h });
      if (rh > 0) s.livre.push({ x: f.x, y: f.y + h + k, w: hor ? f.w : w, h: rh });
    });
    return { ch, fora };
  }
  function plano(pecas, mats, cfg = CHAPA) {
    const W = cfg.c - 2 * cfg.refilo, H = cfg.l - 2 * cfg.refilo, gr = {};
    pecas.forEach((q) => {
      const k = q.mat + "|" + q.e;
      (gr[k] = gr[k] || []).push(q);
    });
    return Object.entries(gr).map(([k, qs]) => {
      const [id, esp] = k.split("|"), mt = mats.find((x) => x.id === id) || MATS[0], itens = [];
      qs.forEach((q) => {
        for (let i = 0; i < q.q; i++) itens.push({ c: q.c, l: q.l, num: q.num, n: q.n, gira: !mt.veio });
      });
      const ords = [(a, b) => b.c * b.l - a.c * a.l, (a, b) => Math.max(b.c, b.l) - Math.max(a.c, a.l) || b.l - a.l, (a, b) => b.l - a.l || b.c - a.c, (a, b) => b.c - a.c || b.l - a.l];
      let melhor = null;
      ords.forEach((o) => ["h", "v", "a"].forEach((s) => {
        const r = encaixar(itens, W, H, cfg.serra, o, s), u = r.ch[r.ch.length - 1], sob = u ? Math.max(0, ...u.livre.map((f) => f.w * f.h)) : 0;
        r.nota = r.fora.length * 1e9 + r.ch.length * 1e8 - sob;
        if (!melhor || r.nota < melhor.nota) melhor = r;
      }));
      const area = soma(itens.map((i) => i.c * i.l)) / 1e6;
      return { k, mat: mt, e: +esp, chapas: melhor.ch, fora: melhor.fora, area, uso: melhor.ch.length ? area / (melhor.ch.length * cfg.c * cfg.l / 1e6) : 0, itens };
    }).sort((a, b) => b.e - a.e);
  }
  function custo(p, r, pl, mats, preco) {
    const li = [], m = p.movs.find((x) => x.kind !== "vao") || {}, add = (grupo, k, n, q, un, x = {}) => {
      const v = preco(k);
      li.push(__spreadValues({ grupo, k, n, q, un, p: v, t: num(v) ? v * q : null }, x));
    };
    const ach = CHAPA.c * CHAPA.l / 1e6;
    pl.forEach((g) => add("Chapas", "mdf|".concat(g.mat.id, "|").concat(g.e), "MDF ".concat(g.mat.n, " ").concat(g.e, " mm"), g.chapas.length, "chapa", { area: g.area, usada: g.area / ach }));
    const fita = {};
    r.pecas.forEach((q) => {
      const c = (q.fita[0] + q.fita[1]) * q.c + (q.fita[2] + q.fita[3]) * q.l;
      if (c) fita[q.fm] = (fita[q.fm] || 0) + c * q.q / 1e3;
    });
    Object.entries(fita).forEach(([id, mt]) => add("Fita de borda", "fita|".concat(id), "Fita ".concat((mats.find((x) => x.id === id) || MATS[0]).n, " 22 mm"), Math.ceil(mt * (1 + (m.sobra || 0) / 100)), "m", { liq: mt }));
    r.hw.forEach((h) => add(h.grupo, h.k, h.n, h.un === "m" ? Math.ceil(h.q * 10) / 10 : h.q, h.un));
    const o = p.opc || {};
    if (o.tampo && r.tampoM2 > 0) add("Itens opcionais", "opc|tampo", "Tampo", Math.round(r.tampoM2 * 100) / 100, "m²");
    if (o.cuba && r.nCubas) add("Itens opcionais", "opc|cuba", "Cuba", r.nCubas, "un");
    if (o.espelho) add("Itens opcionais", "opc|espelho", "Espelho", p.opcq.espelho || 0, "m²", { ed: "espelho" });
    if (o.vidro) add("Itens opcionais", "opc|vidro", "Vidro", p.opcq.vidro || 0, "m²", { ed: "vidro" });
    if (o.led) add("Itens opcionais", "opc|led", "Fita de LED", p.opcq.led || 0, "m", { ed: "led" });
    const total = soma(li.map((l) => l.t || 0)), semPreco = li.filter((l) => !num(l.p)).length;
    const usado = total - soma(li.filter((l) => l.usada !== void 0 && l.t !== null).map((l) => l.t - l.usada * l.p));
    return { li, total, usado, semPreco };
  }
  root.M = { separaMaleiro, juntaMaleiro, parteGuarda, TIPOS, VAOS, FORMAS, PAREDE, CHMED, GERAIS, paredes, faltasProj, limites, montagem, padrao, interior, gaveteiro: GAVETEIRO, gerarCozinha, gerarGuarda, aberto, num, soma, CHAPA, MATS, TAMPOS, DOB, COR, PUX, PONTOS, angulo, perda, faltas, vao, calc, plano, custo, faixa };
  if (typeof module !== "undefined") module.exports = root.M;
})(typeof window !== "undefined" ? window : globalThis);

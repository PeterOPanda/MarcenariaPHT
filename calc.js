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
  const PUX = { sob: "Sobreposto", perf: "Perfil de topo", c45: "Corte 45°" };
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
    if (!(med.fotos || []).length) f.push("Anexar pelo menos uma foto do espaço");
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
  function calc(p, mats) {
    const m = p.mov, med = p.med, e = m.ec, ef = m.ef, g = m.folga, ov = m.frente === "sobre";
    const ext = m.sis !== "uma", tE = ext && m.painE !== false ? ef : 0, tD = ext && m.painD !== false ? ef : 0, tB = ext && m.painB ? ef : 0;
    const Lt = m.L, At = m.A, L = Lt - tE - tD, A = At - tB, P = m.P, n = m.cols.length;
    const REC = 15, FU = 6, CAN = 7, ZF = REC + FU;
    const pc = ov ? P - ef : P;
    const avisos = [], partes = [], frentes = [], furos = [], hw = {};
    const aviso = (t, sel) => avisos.push({ t, sel });
    const mat = { C: ext ? m.corI || "branco" : m.corC, F: m.corF, B: m.corB };
    const ferr = (k, nome, q, un, grupo) => {
      (hw[k] = hw[k] || { k, n: nome, q: 0, un, grupo }).q += q;
    };
    const peca = (nome, k, c, l, esp, mt, fita, box, x2 = {}) => {
      const ed = m.fitas && m.fitas[k] || fita;
      partes.push(__spreadValues({ n: nome, k, c: r1(c), l: r1(l), e: esp, mat: mat[mt], mt, fita: ed, fm: ext && mt === "C" && !x2.grp ? m.corF : mat[mt], box }, x2));
    };
    const v = vao(med, P), yBase = m.mont === "pes" ? m.pe : m.topo - m.tampo.e - At;
    const cE = v.xE === null ? null : v.xE + v.pE, cD = v.xD === null ? null : v.xD - v.pD;
    let x0;
    if (m.pos === "esq" && cE !== null) x0 = cE + m.dist;
    else if (m.pos === "dir" && cD !== null) x0 = cD - m.dist - Lt;
    else x0 = (cE !== null && cD !== null ? (cE + cD) / 2 : 0) - Lt / 2;
    const folE = cE === null ? null : x0 - cE, folD = cD === null ? null : cD - (x0 + Lt);
    if (v.largura !== null && Lt > v.largura) aviso("O móvel tem ".concat(Lt, " mm e o vão útil é de ").concat(Math.floor(v.largura), " mm."));
    else if (folE !== null && folE < 0 || folD !== null && folD < 0) aviso("Nesta posição o móvel invade a parede. Ajuste a posição ou a distância.");
    if (v.altura !== null && yBase + At + m.tampo.e > v.altura) aviso("O topo do móvel passa da altura útil do vão.");
    if (yBase < 0) aviso("A altura do móvel é maior que a altura final do tampo: ele entraria no piso.");
    else if (m.mont === "susp" && yBase < 150) aviso("Sobram só ".concat(Math.round(yBase), " mm livres do piso ao móvel suspenso."));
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
    const vis = m.mont === "susp" ? 1 : 0;
    peca("Lateral esquerda", "lat", A, pc, e, "C", [1, 0, vis, 0], [0, 0, 0, e, A, pc]);
    peca("Lateral direita", "lat", A, pc, e, "C", [1, 0, vis, 0], [L - e, 0, 0, e, A, pc]);
    peca("Base", "base", L - 2 * e, pc, e, "C", [1, 0, 0, 0], [e, 0, 0, L - 2 * e, e, pc]);
    peca("Travessa superior frontal", "trf", L - 2 * e, 80, e, "C", [1, 0, 0, 0], [e, A - e, pc - 80, L - 2 * e, e, 80]);
    peca("Travessa superior traseira", "trt", L - 2 * e, 80, e, "C", [0, 0, 0, 0], [e, A - e, ZF, L - 2 * e, e, 80]);
    peca("Travessa de fixação na parede", "fix", L - 2 * e, 80, e, "C", [0, 0, 0, 0], [e, A - 80, 0, L - 2 * e, 80, REC]);
    let trav = 5;
    if (m.mont === "susp") {
      peca("Travessa de fixação na parede", "fix", L - 2 * e, 80, e, "C", [0, 0, 0, 0], [e, e, 0, L - 2 * e, 80, REC]);
      trav++;
    }
    peca("Fundo", "fundo", L - 2 * e + 2 * CAN - 1, A - e + CAN - 1, FU, "B", [0, 0, 0, 0], [e, e, REC, L - 2 * e, A - e, FU], { nota: "Canal de ".concat(FU, " mm × ").concat(CAN, " mm nas laterais e na base, a ").concat(REC, " mm da borda de trás") });
    cols.slice(1).forEach((c) => {
      peca("Divisória", "div", A - 2 * e, pc - ZF, e, "C", [1, 0, 0, 0], [c.x - e, e, ZF, e, A - 2 * e, pc - ZF]);
      trav++;
    });
    const cb = m.cuba, tem = cb.t !== "nenhuma", cubaCol = cols[cb.col];
    const cxC = cubaCol ? cubaCol.x + cubaCol.w / 2 : L / 2, entra = tem && cb.t !== "apoio", czC = entra ? cb.p / 2 + 60 : Math.max(cb.p / 2 + 60, P / 2);
    const desce = !tem || cb.t === "apoio" ? 0 : cb.t === "semi" ? cb.h * 0.5 : cb.t === "esculpida" ? Math.max(0, cb.h - m.tampo.e) : cb.h;
    if (tem && desce > e) cols.slice(1).forEach((c) => {
      if (Math.abs(c.x - e / 2 - cxC) < cb.l / 2 + 10) aviso("A cuba passa sobre uma divisória. Mude a cuba de módulo ou rebaixe a divisória.");
    });
    if (desce > 0) {
      partes.splice(partes.findIndex((q) => q.k === "trt"), 1);
      trav--;
      if (czC + cb.p / 2 > pc - 80) aviso("A cuba bate na travessa da frente. Aumente a profundidade do móvel ou use uma cuba menor.");
    } else if (tem && czC + cb.p / 2 > P - 20) aviso("A cuba fica muito perto da frente para esta profundidade.");
    if (tem && cubaCol && cb.l > cubaCol.w && desce > 0) aviso("A cuba é mais larga que o módulo onde está.");
    const pts = (med.pts || []).filter((q) => num(q.x) && num(q.y)).map((q) => ({ t: q.t, x: (q.sx === "e" ? -q.x : q.x) - x0 - tE, y: (q.sy === "b" ? -q.y : q.y) - v.pisoY - yBase - tB }));
    const atras = pts.filter((q) => q.x > 0 && q.x < L && q.y > 0 && q.y < A);
    atras.forEach((q) => {
      const nome = PONTOS[q.t] || "Ponto";
      furos.push({ n: "Recorte no fundo: ".concat(nome.toLowerCase()), t: "centro a ".concat(Math.round(q.x), " mm da face externa esquerda da caixa e ").concat(Math.round(q.y), " mm da borda de baixo da caixa"), q: 1 });
      cols.slice(1).forEach((c) => {
        if (Math.abs(c.x - e / 2 - q.x) < 45) aviso("".concat(nome, " cai em cima de uma divisória."));
      });
      if (q.y < 80 + e || q.y > A - 80) aviso("".concat(nome, " cai sobre a travessa de fixação. Será preciso recortar a travessa."));
      if (q.t === "tomada" || q.t === "registro") aviso("".concat(nome, " fica atrás do móvel."));
    });
    const profUtil = (ov ? pc : pc - ef) - ZF;
    const puxDe = (it) => it.pux || m.pux.t, amDe = (it) => it.am === "s" ? 1 : it.am === "n" ? 0 : m.am, corDe = (it) => it.cor || m.cor;
    const y0R = ov ? 0 : e, y1R = ov ? A : A - e;
    cols.forEach(({ x: xi, w, c, i }) => {
      const ult = i === n - 1, pri = i === 0;
      const xl = ov ? pri ? 0 : xi - e / 2 : xi, xr = ov ? ult ? L : xi + w + e / 2 : xi + w;
      const its = c.itens, hF = soma(its.filter((t) => num(t.h)).map((t) => t.h)), hL = its.filter((t) => !num(t.h)).length;
      const hA = hL ? (y1R - y0R - hF) / hL : 0, nm = "Módulo ".concat(i + 1);
      if (!hL && Math.abs(hF - (y1R - y0R)) > 0.5) aviso("".concat(nm, ": as alturas somam ").concat(hF, " mm e o espaço é ").concat(y1R - y0R, " mm. Deixe um item no automático."), [i, 0]);
      let yt = y1R;
      its.forEach((it, j) => {
        const h = Math.max(30, num(it.h) ? it.h : hA), yb = yt - h, id = i + "-" + j, sel = [i, j], topo = yt === y1R, base = j === its.length - 1;
        const gx = ov ? g / 2 : g, fx0 = xl + gx, fx1 = xr - gx;
        const px = puxDe(it), ehF = it.t !== "nicho", ft = num(m.ft) ? m.ft : 5;
        let fy0 = yb + (!ov && base ? g : g / 2);
        let fy1 = yt - (!ov && topo ? g : ov && topo && px !== "c45" ? ft : g / 2);
        if (!ov && its[j + 1] && its[j + 1].t === "nicho") fy0 += e / 2;
        if (!ov && its[j - 1] && its[j - 1].t === "nicho") fy1 -= e / 2;
        if (ehF && it.t !== "fixa") {
          if (px === "c45") fy1 -= m.pux.vao;
          if (px === "perf") fy1 -= m.pux.desc;
        }
        const fh = fy1 - fy0, zf = ov ? pc : P - ef;
        let bb = null;
        if (ehF && it.t !== "fixa" && m.band !== false) {
          const cima = its[j - 1], ab = fy1 - (px === "c45" ? ef : 0), teto = topo ? A - e : cima.t === "nicho" ? yt - e / 2 : yt + 12;
          const vaza = topo ? ab < (ov ? A - e + 3 : A - e - 8) : cima.t === "nicho" ? ab < yt - e / 2 - 5 : yt - ab > 8;
          if (it.t !== "gaveta" || vaza) {
            bb = Math.min(ab - (it.t === "gaveta" ? 12 : 20), teto - (it.t === "gaveta" ? 40 : 50));
            bb = teto - Math.ceil(teto - bb);
            peca("Bandeira", "bnd" + i, w, teto - bb, ef, "F", [1, 0, 0, 0], [xi, bb, zf - ef, w, teto - bb, ef], { nota: "Fixar entre as laterais, rente à frente da caixa" + (ov ? "" : ", atrás da porta") });
            trav++;
          }
        }
        if (h < 100 && ehF) aviso("".concat(nm, ": frente com só ").concat(Math.round(h), " mm de altura."), sel);
        const iy0 = base ? e : yb, iy1 = topo ? A - e : yt;
        const viz = its[j + 1];
        if (viz && (it.t === "nicho" || viz.t === "nicho")) {
          peca("Prateleira fixa", "pfx" + i, w, pc - ZF, e, "C", [1, 0, 0, 0], [xi, yb - e / 2, ZF, w, e, pc - ZF]);
          trav++;
        }
        if (it.t === "nicho" && topo) {
          peca("Teto do nicho", "tni" + i, w, pc - ZF, e, "C", [1, 0, 0, 0], [xi, A - 2 * e, ZF, w, e, pc - ZF]);
          trav++;
        }
        const nf = it.t === "porta2" ? 2 : it.t === "nicho" ? 0 : 1, fw = nf === 2 ? (fx1 - fx0 - g) / 2 : fx1 - fx0;
        for (let f = 0; f < nf; f++) {
          const vert = m.veioF === "v", a = vert ? fh : fw, b = vert ? fw : fh;
          const c45 = px === "c45" && it.t !== "fixa", fita = c45 ? vert ? [1, 1, 1, 0] : [1, 0, 1, 1] : [1, 1, 1, 1];
          const lado = it.t === "portaE" || it.t === "porta2" && f === 0 ? "E" : it.t === "portaD" || it.t === "porta2" ? "D" : null;
          const fr = { id, sel, t: it.t, lado, x: fx0 + f * (fw + g), y: fy0, z: zf, w: fw, h: fh, px: it.t === "fixa" ? null : px, c45 };
          frentes.push(fr);
          const nome = lado ? "Porta" : it.t === "gaveta" ? "Frente de gaveta" : "Frente fixa";
          peca(nome, "fr" + id, a, b, ef, "F", fita, null, { frente: fr, nota: c45 ? "Borda superior em corte 45°, com acabamento da borda chanfrada" : "" });
          if (lado) {
            const extE = lado === "E" ? pri : ult, tp = !ov ? "super" : extE ? "reta" : "curva", am = amDe(it);
            const kg = fw * fh * ef * 73e-8, q = Math.max(fh <= 900 ? 2 : fh <= 1600 ? 3 : fh <= 2e3 ? 4 : 5, Math.ceil(kg / 7));
            ferr("dob|".concat(tp, "|").concat(am), "Dobradiça ".concat(DOB[tp], " 35 mm").concat(am ? " com amortecedor" : ""), q, "un", "Ferragens");
            fr.dob = { tp, q };
            const passo = (fh - 200) / (q - 1);
            furos.push({ n: "Caneco 35 mm: porta ".concat(lado === "E" ? "esquerda" : "direita", " do módulo ").concat(i + 1, " (").concat(Math.round(fw), " × ").concat(Math.round(fh), ")"), t: "centro a 21,5 mm da borda; alturas ".concat(Array.from({ length: q }, (_, k) => Math.round(100 + k * passo)).join(" / "), " mm a partir de baixo"), q });
            const fol = lado === "E" ? pri ? folE : null : ult ? folD : null;
            if (fol !== null && fol < 15) aviso("".concat(nm, ": a porta abre encostada na parede. Preveja um fechamento de pelo menos 20 mm."), sel);
          }
          if (it.t !== "fixa") {
            if (px === "sob") {
              ferr("pux|sob|".concat(m.pux.mod), "Puxador sobreposto ".concat(m.pux.mod, " mm"), 1, "un", "Ferragens");
              furos.push({ n: "Puxador: ".concat(nome.toLowerCase(), " do módulo ").concat(i + 1), t: "dois furos com ".concat(m.pux.mod, " mm entre centros, ").concat(lado ? "na vertical, a 40 mm da borda de abertura e 60 mm do topo" : m.pux.pos === "centro" ? "no centro da frente" : "centralizados, a 50 mm do topo"), q: 1 });
            }
            if (px === "perf") ferr("pux|perf", "Perfil puxador de topo", fw / 1e3, "m", "Ferragens");
            if (px === "sob" && m.pux.mod > (lado ? fh : fw) - 60) aviso("".concat(nm, ": o puxador é grande demais para esta frente."), sel);
          }
        }
        if (nf && it.t.startsWith("porta")) {
          const np = it.prat || 0, vh2 = iy1 - iy0;
          for (let k = 1; k <= np; k++) {
            const y = iy0 + vh2 * k / (np + 1) - e / 2;
            peca("Prateleira móvel", "pmv" + i, w - 2, profUtil - 20, e, "C", [1, 0, 0, 0], [xi + 1, y, ZF, w - 2, e, profUtil - 20]);
            ferr("sup", "Suporte de prateleira", 4, "un", "Ferragens");
            if (tem && cxC > xi && cxC < xi + w && y + e > A - desce - 60) aviso("".concat(nm, ": a prateleira bate na cuba ou no sifão."), sel);
          }
          if (fw > 600) aviso("".concat(nm, ": porta com ").concat(Math.round(fw), " mm de largura. Duas portas pesam menos nas dobradiças."), sel);
        }
        if (it.t === "nicho") for (let k = 1; k <= (it.prat || 0); k++) {
          peca("Prateleira fixa", "pfx" + i, w, pc - ZF, e, "C", [1, 0, 0, 0], [xi, iy0 + (iy1 - iy0) * k / (it.prat + 1) - e / 2, ZF, w, e, pc - ZF]);
          trav++;
        }
        if (it.t === "gaveta") {
          const ct = corDe(it), cr = COR[ct], am = ct === "rol" ? 0 : amDe(it);
          const len = Math.min(550, Math.floor((profUtil - 5) / 50) * 50);
          if (len < 250) aviso("".concat(nm, ": não cabe corrediça de 250 mm nesta profundidade."), sel);
          const lg = Math.max(250, len);
          ferr("cor|".concat(ct, "|").concat(lg, "|").concat(am), "".concat(cr.n, " ").concat(lg, " mm").concat(am ? " com amortecedor" : ""), 1, "par", "Ferragens");
          const wb = w - cr.desc, hu = Math.floor(Math.min(yt - 25, bb === null ? Infinity : bb - 5) - (yb + 25)), hb = Math.max(60, Math.min(220, hu)), zb = zf - lg, bx = xi + cr.desc / 2, by = yb + 25, grp = id;
          const it15 = 15, inn = wb - 2 * it15, G = { grp };
          if (hu < 60) aviso("".concat(nm, ": a gaveta fica rasa demais para caber abaixo da bandeira. Aumente a altura deste item."), sel);
          if (inn < 120) aviso("".concat(nm, ": gaveta estreita demais (").concat(Math.round(inn), " mm internos)."), sel);
          const topoG = by + hb, noModulo = tem && cxC > xi && cxC < xi + w;
          const bateCuba = noModulo && desce > 0 && topoG > A - desce - 5;
          const bateSif = noModulo && topoG > A - desce - 220;
          const ponto = atras.find((q) => q.t === "esgoto" && q.x > xi && q.x < xi + w && q.y > by - 30 && q.y < topoG + 60);
          const autoU = bateSif || !!ponto, U = it.u === "s" || it.u !== "n" && autoU;
          if (it.u === "n" && autoU) aviso("".concat(nm, ": esta gaveta deve bater no sifão ou na cuba sem o recorte em U."), sel);
          const uw = bateCuba ? cb.l + 40 : m.uw, ud = Math.min(lg, (bateCuba ? czC + cb.p / 2 + 20 : tem && noModulo ? czC + 80 : 160) - zb);
          const cx = (noModulo ? cxC : ponto ? ponto.x : xi + w / 2) - bx - it15;
          peca("Lateral de gaveta", "gl", lg, hb, it15, "C", [1, 0, 0, 0], [bx, by, zb, it15, hb, lg], G);
          peca("Lateral de gaveta", "gl", lg, hb, it15, "C", [1, 0, 0, 0], [bx + wb - it15, by, zb, it15, hb, lg], G);
          peca("Frente interna de gaveta", "gf", inn, hb, it15, "C", [1, 0, 0, 0], [bx + it15, by, zf - it15, inn, hb, it15], G);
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
        yt = yb;
      });
    });
    [...partes.map((q) => q.box).filter(Boolean)].forEach((b) => {
      b[0] += tE;
      b[1] += tB;
    });
    frentes.forEach((f) => {
      f.x += tE;
      f.y += tB;
    });
    const vh = m.veioF !== "v", npn = (tE ? 1 : 0) + (tD ? 1 : 0) + (tB ? 1 : 0);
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
    if (m.mont === "pes") ferr("pe", "Pé regulável", 2 * (1 + Math.ceil(L / 700)), "un", "Ferragens");
    const nd = Object.values(hw).filter((h) => h.k && h.k.startsWith("dob")).reduce((s, h) => s + h.q, 0), ng = hw._gav || 0;
    delete hw._gav;
    ferr("par45", "Parafuso 4,0 × 45 mm (caixa)", trav * 4 + ng * 8, "un", "Fixação e consumo");
    if (nd + ng) ferr("par14", "Parafuso 3,5 × 14 mm (ferragens)", nd * 4 + ng * 12, "un", "Fixação e consumo");
    ferr("cav", "Cavilha 8 × 30 mm", trav * 4, "un", "Fixação e consumo");
    ferr("bucha", "Bucha e parafuso para parede", (m.mont === "susp" ? 2 : 1) * Math.max(2, 1 + Math.ceil((L - 100) / 400)), "un", "Fixação e consumo");
    ferr("cola", "Cola para madeira", 1, "un", "Fixação e consumo");
    ferr("sil", "Silicone antifungo", 1, "un", "Fixação e consumo");
    const map = {};
    partes.forEach((q) => {
      const k = [q.n.replace(/ (esquerda|direita|esquerdo|direito)$/, ""), q.c, q.l, q.e, q.mat, q.fm, q.fita.join(""), q.nota || ""].join("|");
      (map[k] = map[k] || __spreadProps(__spreadValues({}, q), { n: k.split("|")[0], q: 0 })).q++;
    });
    const pecas = Object.values(map).sort((a, b) => b.e - a.e || (a.mat > b.mat ? 1 : a.mat < b.mat ? -1 : 0) || b.c * b.l - a.c * a.l);
    pecas.forEach((q, i) => {
      q.num = i + 1;
      if (q.c < 60 && q.fita.some(Boolean)) q.curta = 1;
    });
    return { L: Lt, A: At, P, pc, tB, ext, yBase, x0, vao: v, folE, folD, partes, pecas, frentes, furos, hw: Object.values(hw), avisos: avisos.filter((a, i) => avisos.findIndex((b) => b.t === a.t) === i), cols, cuba: { tem, x: cxC + tE, z: czC, desce }, pts: pts.map((q) => __spreadProps(__spreadValues({}, q), { x: q.x + tE, y: q.y + tB })), topo: yBase + At + m.tampo.e };
  }
  function encaixar(itens, W, H, k, ordem, corte) {
    const ch = [], fora = [];
    itens.slice().sort(ordem).forEach((it) => {
      let best = null;
      const tenta = (s2, si) => s2.livre.forEach((f2, fi2) => {
        [[it.c, it.l, 0], ...it.gira ? [[it.l, it.c, 1]] : []].forEach(([w2, h2, g2]) => {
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
          fora.push(it);
          return;
        }
        ch.push(s2);
      }
      const { s, fi, w, h, g } = best, f = s.livre.splice(fi, 1)[0];
      s.pos.push({ x: f.x, y: f.y, w, h, g, it });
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
    const li = [], m = p.mov, add = (grupo, k, n, q, un, x = {}) => {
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
    const o = p.opc || {}, at = (r.L + (r.folE === null ? m.tampo.bal : Math.min(m.tampo.bal, Math.max(0, r.folE))) + (r.folD === null ? m.tampo.bal : Math.min(m.tampo.bal, Math.max(0, r.folD)))) * (r.P + m.tampo.bf) / 1e6;
    if (o.tampo) add("Itens opcionais", "opc|tampo", "Tampo", Math.round(at * 100) / 100, "m²");
    if (o.cuba) add("Itens opcionais", "opc|cuba", "Cuba", 1, "un");
    if (o.espelho) add("Itens opcionais", "opc|espelho", "Espelho", p.opcq.espelho || 0, "m²", { ed: "espelho" });
    if (o.vidro) add("Itens opcionais", "opc|vidro", "Vidro", p.opcq.vidro || 0, "m²", { ed: "vidro" });
    if (o.led) add("Itens opcionais", "opc|led", "Fita de LED", p.opcq.led || 0, "m", { ed: "led" });
    const total = soma(li.map((l) => l.t || 0)), semPreco = li.filter((l) => !num(l.p)).length;
    const usado = total - soma(li.filter((l) => l.usada !== void 0 && l.t !== null).map((l) => l.t - l.usada * l.p));
    return { li, total, usado, semPreco };
  }
  root.M = { num, soma, CHAPA, MATS, TAMPOS, DOB, COR, PUX, PONTOS, angulo, perda, faltas, vao, calc, plano, custo, faixa };
  if (typeof module !== "undefined") module.exports = root.M;
})(typeof window !== "undefined" ? window : globalThis);

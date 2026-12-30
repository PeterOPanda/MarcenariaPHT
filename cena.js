var __defProp = Object.defineProperty;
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
(function() {
  function toqueAntigo(dom) {
    dom.addEventListener("gesturestart", (e) => e.preventDefault());
    if (window.PointerEvent) return;
    dom.setPointerCapture = dom.releasePointerCapture = () => {
    };
    const passa = (tipo, e) => {
      e.preventDefault();
      for (const t of Array.from(e.changedTouches)) {
        const v = new Event(tipo, { bubbles: true, cancelable: true });
        Object.assign(v, { pointerId: t.identifier, pointerType: "touch", button: 0, clientX: t.clientX, clientY: t.clientY, pageX: t.pageX, pageY: t.pageY, ctrlKey: false, metaKey: false, shiftKey: false });
        dom.dispatchEvent(v);
      }
    };
    [["touchstart", "pointerdown"], ["touchmove", "pointermove"], ["touchend", "pointerup"], ["touchcancel", "pointercancel"]].forEach(([a, b]) => dom.addEventListener(a, (e) => passa(b, e), { passive: false }));
  }
  const K = 1e-3;
  const LUZ = 0.62;
  const ENV = 0.42;
  window.criarCena = function(el, aoTocar) {
    THREE.ColorManagement.legacyMode = false;
    const T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.05, 40);
    const R = new T.WebGLRenderer({ antialias: true });
    const leve = !R.capabilities.isWebGL2 || (navigator.hardwareConcurrency || 4) < 4 || (navigator.deviceMemory || 4) < 3;
    R.shadowMap.type = leve ? T.PCFShadowMap : T.PCFSoftShadowMap;
    R.shadowMap.autoUpdate = false;
    const Mat = (o) => leve ? new T.MeshLambertMaterial(o.map ? { map: o.map } : { color: o.color }) : new T.MeshStandardMaterial(o);
    R.outputEncoding = T.sRGBEncoding;
    R.shadowMap.enabled = true;
    toqueAntigo(R.domElement);
    R.setPixelRatio(Math.min(leve ? 1.25 : 2, devicePixelRatio || 1));
    el.appendChild(R.domElement);
    scene.background = new T.Color("#d9d8d4");
    if (leve) scene.add(new T.HemisphereLight("#ffffff", "#cfc9c0", LUZ));
    else {
      const pm = new T.PMREMGenerator(R);
      scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    }
    const sol = new T.DirectionalLight("#fff8f0", 0.62);
    sol.castShadow = true;
    sol.shadow.mapSize.set(leve ? 1024 : 2048, leve ? 1024 : 2048);
    sol.shadow.radius = 6;
    sol.shadow.bias = -4e-4;
    sol.shadow.normalBias = 0.01;
    Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -1.4, near: 0.1, far: 9 });
    scene.add(sol, sol.target);
    const ctl = new T.OrbitControls(cam, R.domElement);
    ctl.enableDamping = true;
    ctl.minDistance = 0.6;
    ctl.maxDistance = 7;
    ctl.maxPolarAngle = 1.62;
    ctl.enablePan = true;
    let fundos = {};
    const naSombra = (m) => {
      const f = fundos[m.uuid] = fundos[m.uuid] || { m: m.clone(), cor: m.color.clone() };
      return f.m;
    };
    let raiz = null, moveis = [], abre = 0, alvo = 0, mostraCotas = true, mostraTampo = true, tampoG = null, sujo = 1, ultimo = null, enquadrado = false, cotasG = null, selId = null, realces = {};
    const tex = {};
    const rnd = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
    function madeira(cor) {
      if (tex[cor]) return tex[cor];
      const c = document.createElement("canvas");
      c.width = 1024;
      c.height = 512;
      const g = c.getContext("2d"), r = rnd(parseInt(cor.slice(1), 16) % 9999 + 7);
      g.fillStyle = cor;
      g.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 420; i++) {
        const y = r() * 512, a = 3 + r() * 9, f = 1 + Math.floor(r() * 2), ph = r() * 6.28, esc = r() > 0.42;
        g.strokeStyle = esc ? "rgba(40,22,8,".concat(0.03 + r() * 0.1, ")") : "rgba(255,240,215,".concat(0.03 + r() * 0.08, ")");
        g.lineWidth = 0.5 + r() * 2.4;
        for (const dy of [-512, 0, 512]) {
          g.beginPath();
          for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + dy + Math.sin(x / 1024 * 6.2832 * f + ph) * a);
          g.stroke();
        }
      }
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.encoding = T.sRGBEncoding;
      t.anisotropy = 8;
      return tex[cor] = t;
    }
    const cache = {};
    function mdf(m) {
      const k = m.cor + m.veio;
      return cache[k] = cache[k] || Mat(m.veio ? { map: madeira(m.cor), roughness: 0.7, envMapIntensity: ENV } : { color: m.cor, roughness: 0.65, envMapIntensity: ENV });
    }
    const liso = (cor, o) => {
      const k = cor + JSON.stringify(o || {});
      return cache[k] = cache[k] || Mat(__spreadValues({ color: cor, roughness: 0.5, envMapIntensity: ENV }, o));
    };
    const METAL = { preto: ["#1b1b1c", { roughness: 0.45, metalness: 0.5 }], inox: ["#c9cbcc", { roughness: 0.28, metalness: 1, envMapIntensity: 0.8 }], dourado: ["#c8a45c", { roughness: 0.3, metalness: 1, envMapIntensity: 0.8 }] };
    const metal = (c) => liso(...METAL[c] || METAL.preto);
    function veio(geo, eixo, off) {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) {
        const N = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], q = [p.getX(i), p.getY(i), p.getZ(i)];
        const d = N.indexOf(Math.max(...N)), ax = [0, 1, 2].filter((a) => a !== d), u = ax.includes(eixo) ? eixo : ax[0], v = ax.find((a) => a !== u);
        uv[i * 2] = q[u] / 1.4 + off;
        uv[i * 2 + 1] = q[v] / 0.7 + off * 1.7;
      }
      g.setAttribute("uv", new T.BufferAttribute(uv, 2));
      return g;
    }
    function caixa(b, m, eixo, off) {
      const [x, y, z, w, h, d] = b.map((v) => v * K), me = new T.Mesh(veio(new T.BoxGeometry(w, h, d), eixo || 0, off || 0), m);
      me.position.set(x + w / 2, y + h / 2, z + d / 2);
      me.castShadow = me.receiveShadow = true;
      return me;
    }
    const eixoDe = (b, c) => {
      const d = [b[3], b[4], b[5]];
      let k = 0;
      d.forEach((v, i) => {
        if (Math.abs(v - c) < Math.abs(d[k] - c)) k = i;
      });
      return k;
    };
    function chanfro(w, h, e) {
      const s = new T.Shape();
      s.moveTo(0, 0);
      s.lineTo(e, 0);
      s.lineTo(e, h);
      s.lineTo(0, h - e);
      s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
      g.rotateY(-Math.PI / 2);
      g.translate(w, 0, 0);
      return g;
    }
    function redondo(w, h, r, buraco) {
      const s = buraco ? new T.Path() : new T.Shape(), x = -w / 2, y = -h / 2;
      r = Math.min(r, w / 2, h / 2);
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
      s.lineTo(x + w, y + h - r);
      s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
      s.lineTo(x + r, y + h);
      s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
      s.lineTo(x, y + r);
      s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
      return s;
    }
    function extr(shape, h, mt) {
      const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 16 });
      g.rotateX(-Math.PI / 2);
      const m = new T.Mesh(g, mt);
      m.castShadow = m.receiveShadow = true;
      return m;
    }
    function cil(r, h, mt) {
      const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 24), mt);
      m.castShadow = true;
      return m;
    }
    function texto(t, h) {
      const c = document.createElement("canvas"), g = c.getContext("2d");
      c.width = 256;
      c.height = 80;
      g.fillStyle = "#17191b";
      g.beginPath();
      const w = 40 + t.length * 27;
      g.roundRect ? g.roundRect(128 - w / 2, 8, w, 64, 12) : g.rect(128 - w / 2, 8, w, 64);
      g.fill();
      g.fillStyle = "#fff";
      g.font = "600 44px Barlow, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(t, 128, 42);
      const tx = new T.CanvasTexture(c);
      tx.encoding = T.sRGBEncoding;
      const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, toneMapped: false }));
      s.scale.set(h * 3.2, h, 1);
      s.renderOrder = 9;
      return s;
    }
    function cota(a, b, t, tick) {
      const g = new T.Group(), A = new T.Vector3(...a), B = new T.Vector3(...b), D = new T.Vector3(...tick).multiplyScalar(0.022);
      const pts = [A, B, A.clone().add(D), A.clone().sub(D), B.clone().add(D), B.clone().sub(D)];
      g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: "#d8261c" })));
      const s = texto(t, 0.062);
      s.position.copy(A).add(B).multiplyScalar(0.5);
      g.add(s);
      return g;
    }
    const limpar = (o) => o && o.traverse((n) => {
      if (n.geometry) n.geometry.dispose();
      if (n.isSprite) {
        n.material.map.dispose();
        n.material.dispose();
      }
    });
    let pisoT = null;
    function piso() {
      if (pisoT) return pisoT;
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      const g = c.getContext("2d"), r = rnd(91);
      g.fillStyle = "#b9b6b0";
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = "rgba(".concat(r() > 0.5 ? "255,255,255" : "60,55,50", ",").concat(r() * 0.05, ")");
        g.beginPath();
        g.arc(r() * 512, r() * 512, 4 + r() * 26, 0, 7);
        g.fill();
      }
      g.strokeStyle = "#96938d";
      g.lineWidth = 3;
      g.strokeRect(0, 0, 512, 512);
      pisoT = new T.CanvasTexture(c);
      pisoT.wrapS = pisoT.wrapT = T.RepeatWrapping;
      pisoT.encoding = T.sRGBEncoding;
      pisoT.anisotropy = 8;
      return pisoT;
    }
    function montar(r, p, mats) {
      ultimo = { r, p, mats };
      if (raiz) {
        scene.remove(raiz);
        limpar(raiz);
      }
      Object.values(fundos).forEach((f) => f.m.dispose());
      fundos = {};
      raiz = new T.Group();
      scene.add(raiz);
      moveis = [];
      realces = {};
      const m = p.mov, L = r.L, y0 = r.yBase, mt = (id) => mats.find((x) => x.id === id) || M.MATS[0];
      const xa = r.folE === null ? -1500 : -r.folE, xb = r.folD === null ? L + 1500 : L + r.folD, alt = Math.min(2700, r.vao.altura || 2500), prof = 2600;
      const wMat = liso("#e4e2dd", { roughness: 0.95 });
      const par = (w, h, x, y, z, ry) => {
        const q = new T.Mesh(new T.PlaneGeometry(w * K, h * K), wMat);
        q.position.set(x * K, y * K, z * K);
        q.rotation.y = ry;
        q.receiveShadow = true;
        raiz.add(q);
      };
      par(xb - xa, alt, (xa + xb) / 2, alt / 2, 0, 0);
      if (r.folE !== null) par(prof, alt, xa, alt / 2, prof / 2, Math.PI / 2);
      if (r.folD !== null) par(prof, alt, xb, alt / 2, prof / 2, -Math.PI / 2);
      const pt = piso();
      pt.repeat.set((xb - xa) / 600, prof / 600);
      const chao = new T.Mesh(new T.PlaneGeometry((xb - xa) * K, prof * K), Mat({ map: pt, roughness: 0.4, envMapIntensity: ENV }));
      chao.rotation.x = -Math.PI / 2;
      chao.position.set((xa + xb) / 2 * K, 0, prof / 2 * K);
      chao.receiveShadow = true;
      raiz.add(chao);
      r.pts.forEach((q) => {
        const d = cil((q.t === "esgoto" ? 25 : 12) * K, 0.02, q.t === "tomada" ? liso("#fafafa") : liso(q.t === "esgoto" ? "#f4f4f4" : "#8d9194", { metalness: q.t === "esgoto" ? 0 : 0.8 }));
        d.rotation.x = Math.PI / 2;
        d.position.set(q.x * K, (q.y + y0) * K, 8e-3);
        raiz.add(d);
      });
      const mv = new T.Group();
      mv.position.y = y0 * K;
      raiz.add(mv);
      const grupos = {};
      let sem = 1;
      const grupo = (id) => {
        if (!grupos[id]) {
          grupos[id] = new T.Group();
          mv.add(grupos[id]);
          moveis.push({ g: grupos[id], tipo: "gav" });
        }
        return grupos[id];
      };
      r.partes.forEach((q) => {
        var _a;
        const mat = mdf(mt(q.mat)), off = (sem = (sem * 7 + 3) % 97) / 97;
        if (q.frente) {
          const f = q.frente, geo = f.c45 ? chanfro(f.w * K, f.h * K, q.e * K) : new T.BoxGeometry(f.w * K, f.h * K, q.e * K);
          if (!f.c45) geo.translate(f.w * K / 2, f.h * K / 2, q.e * K / 2);
          geo.computeVertexNormals();
          const me = new T.Mesh(veio(geo, m.veioF === "v" ? 1 : 0, off), mat);
          me.castShadow = me.receiveShadow = true;
          me.userData.sel = f.sel;
          const g = new T.Group();
          g.add(me);
          puxador(g, f, m, q.e);
          if (f.lado) {
            const pv = new T.Group(), hx = f.lado === "E" ? 0 : f.w;
            pv.position.set((f.x + hx) * K, f.y * K, f.z * K);
            g.position.set(-hx * K, 0, 0);
            pv.add(g);
            mv.add(pv);
            moveis.push({ g: pv, tipo: "porta", s: f.lado === "E" ? -1 : 1, x: pv.position.x, z: pv.position.z, d: m.frente === "sobre" ? q.e * K : 0 });
          } else {
            g.position.set(f.x * K, f.y * K, f.z * K);
            (f.t === "gaveta" ? grupo(f.id) : mv).add(g);
          }
          (realces[f.sel.join("-")] = realces[f.sel.join("-")] || []).push(me);
          return;
        }
        const dest = q.grp ? grupo(q.grp) : mv;
        if (q.U) {
          const [x, y, z, w, h, d] = q.box, u = q.U;
          [[x, y, z, Math.max(1, u.x), h, d], [x + u.x + u.w, y, z, Math.max(1, w - u.x - u.w), h, d], [x + u.x, y, z + u.d, u.w, h, Math.max(1, d - u.d)]].forEach((b) => dest.add(caixa(b, mat, 0, off)));
          return;
        }
        dest.add(caixa(q.box, q.n === "Bandeira" ? naSombra(mat) : mat, (_a = q.eixo) != null ? _a : eixoDe(q.box, q.c), off));
        if (q.fm !== q.mat && q.fita[0]) {
          const [x, y, z, w, h, d] = q.box;
          dest.add(caixa([x, y, z + d, w, h, 0.8], naSombra(mdf(mt(q.fm))), w > h ? 0 : 1, off));
        }
      });
      if (m.mont === "pes") for (let i = 0, n = 1 + Math.ceil(L / 700); i < n; i++) for (const z of [60, r.pc - 60]) {
        const c = cil(0.018, y0 * K, metal(m.pux.cor));
        c.position.set((50 + (L - 100) * i / (n - 1)) * K, -y0 * K / 2, z * K);
        mv.add(c);
      }
      const tp = m.tampo, cb = m.cuba, corT = (M.TAMPOS.find((t) => t.id === tp.cor) || M.TAMPOS[0]).cor, mT = liso(corT, { roughness: 0.22 }), lou = liso("#fbfbf9", { roughness: 0.12 });
      const bE = r.folE === null ? tp.bal : Math.min(tp.bal, Math.max(0, r.folE)), bD = r.folD === null ? tp.bal : Math.min(tp.bal, Math.max(0, r.folD));
      const W = L + bE + bD, D = r.P + tp.bf, sh = new T.Shape();
      sh.moveTo(-bE * K, 0);
      sh.lineTo((L + bD) * K, 0);
      sh.lineTo((L + bD) * K, -D * K);
      sh.lineTo(-bE * K, -D * K);
      sh.closePath();
      const cu = r.cuba, furo = cu.tem && cb.t !== "apoio";
      if (furo) {
        const h = redondo((cb.l - 16) * K, (cb.p - 16) * K, 0.06, 1), pts = h.getPoints(12).map((q) => new T.Vector2(q.x + cu.x * K, q.y - cu.z * K));
        sh.holes.push(new T.Path(pts));
      }
      const tam2 = extr(sh, tp.e * K, mT);
      tam2.position.y = r.A * K;
      tampoG = new T.Group();
      tampoG.visible = mostraTampo;
      mv.add(tampoG);
      tampoG.add(tam2);
      const topo = r.A + tp.e;
      if (cu.tem) {
        const h = cb.h, base = cb.t === "apoio" ? topo : cb.t === "semi" ? topo - h * 0.5 : cb.t === "esculpida" ? topo - h : r.A - h, altC = cb.t === "semi" || cb.t === "apoio" || cb.t === "embutida" ? h : h - 2;
        const mC = cb.t === "esculpida" ? mT : lou, fora = redondo(cb.l * K, cb.p * K, 0.07), dent = redondo((cb.l - 26) * K, (cb.p - 26) * K, 0.06, 1);
        fora.holes.push(dent);
        const g = new T.Group(), anel = extr(fora, altC * K, mC), fun = extr(redondo((cb.l - 6) * K, (cb.p - 6) * K, 0.06), 0.012, mC), ral = cil(0.022, 4e-3, metal("inox"));
        ral.position.y = 0.015;
        g.add(anel, fun, ral);
        g.position.set(cu.x * K, base * K, cu.z * K);
        tampoG.add(g);
        const mt2 = metal(m.pux.cor === "dourado" ? "dourado" : m.pux.cor), at = (cb.t === "apoio" ? h + 120 : 170) * K, z0 = Math.max(35, cu.z - cb.p / 2 - 35) * K, tr = new T.Group(), c1 = cil(0.012, at, mt2), c2 = cil(0.01, 0.15, mt2), c3 = cil(0.01, 0.03, mt2), c4 = cil(0.02, 0.012, mt2);
        c1.position.y = at / 2;
        c2.rotation.x = Math.PI / 2;
        c2.position.set(0, at - 0.01, 0.07);
        c3.position.set(0, at - 0.025, 0.14);
        c4.position.y = 6e-3;
        tr.add(c1, c2, c3, c4);
        tr.position.set(cu.x * K, topo * K, z0);
        tampoG.add(tr);
      }
      if (p.opc.espelho) {
        const w = Math.min(L, 1200), h = 800, e = new T.Mesh(new T.BoxGeometry(w * K, h * K, 6e-3), liso("#cfd6d8", { metalness: 1, roughness: 0.04 }));
        e.position.set(L / 2 * K, (r.topo + 250 + h / 2) * K, 6e-3);
        raiz.add(e);
      }
      cotasG = new T.Group();
      cotasG.visible = mostraCotas;
      raiz.add(cotasG);
      const zf = (r.P + 40) * K, X = L * K;
      cotasG.add(
        cota([0, y0 * K - 0.07, zf], [X, y0 * K - 0.07, zf], "".concat(L), [0, 1, 0]),
        cota([-0.07, y0 * K, zf], [-0.07, (y0 + r.A) * K, zf], "".concat(r.A), [1, 0, 0]),
        cota([X + 0.07, 0, zf], [X + 0.07, r.topo * K, zf], "".concat(Math.round(r.topo)), [1, 0, 0]),
        cota([X + 0.03, r.topo * K + 0.03, 0], [X + 0.03, r.topo * K + 0.03, r.P * K], "".concat(r.P), [1, 0, 0])
      );
      sol.position.set((L / 2 - 900) * K, 2.6, 2.6);
      sol.target.position.set(L / 2 * K, 0.5, 0.1);
      posicionar();
      realcar(selId);
      if (!enquadrado) enquadrar();
      sujo = 3;
    }
    function puxador(g, f, m, ef) {
      if (!f.px) return;
      const mt = metal(m.pux.cor), W = f.w * K, H = f.h * K, z = ef * K;
      if (f.px === "sob") {
        const c = m.pux.mod * K, b = new T.Group(), bar = cil(5e-3, c + 0.024, mt);
        b.add(bar);
        for (const s of [-1, 1]) {
          const q = cil(35e-4, 0.028, mt);
          q.rotation.x = Math.PI / 2;
          q.position.set(0, s * c / 2, -0.014);
          b.add(q);
        }
        if (f.lado) b.position.set(f.lado === "E" ? W - 0.04 : 0.04, H - 0.06 - c / 2, z + 0.028);
        else {
          b.rotation.z = Math.PI / 2;
          b.position.set(W / 2, m.pux.pos === "centro" ? H / 2 : H - 0.05, z + 0.028);
        }
        g.add(b);
      } else if (f.px === "perf") {
        const a = new T.Mesh(new T.BoxGeometry(W, 3e-3, z + 0.016), mt), b = new T.Mesh(new T.BoxGeometry(W, 0.014, 2e-3), mt);
        a.position.set(W / 2, H + 15e-4, (z + 0.016) / 2);
        b.position.set(W / 2, H - 5e-3, z + 0.015);
        a.castShadow = b.castShadow = true;
        g.add(a, b);
      }
    }
    function posicionar() {
      R.shadowMap.needsUpdate = true;
      const k = abre * abre * (3 - 2 * abre);
      Object.values(fundos).forEach((f) => f.m.color.copy(f.cor).multiplyScalar(0.38 + 0.62 * k));
      moveis.forEach((o) => {
        if (o.tipo === "porta") {
          o.g.rotation.y = o.s * k * 1.66;
          o.g.position.x = o.x - o.s * k * (o.d + 3e-3);
          o.g.position.z = o.z + k * o.d;
        } else o.g.position.z = k * 0.3;
      });
    }
    function enquadrar() {
      if (!ultimo) return;
      const { r } = ultimo, w = r.L * K, a = cam.aspect, h = r.topo * K;
      const d = Math.max((w + 0.75) / a, h + 0.35) / (2 * Math.tan(cam.fov * Math.PI / 360)) + r.P * K;
      ctl.target.set(w / 2, h * 0.54, r.P * K / 2);
      cam.position.set(w / 2 + (r.folD !== null && r.folD < 200 ? -0.32 : 0.38) * d, h * 0.54 + d * 0.3, r.P * K / 2 + d * 0.9);
      enquadrado = true;
      sujo = 3;
      ctl.update();
    }
    function realcar(id) {
      selId = id;
      Object.entries(realces).forEach(([k, l]) => l.forEach((me) => {
        const c = me.children[0];
        if (c) {
          me.remove(c);
          c.geometry.dispose();
        }
        if (k === id) {
          const o = new T.LineSegments(new T.EdgesGeometry(me.geometry, 30), new T.LineBasicMaterial({ color: "#ff3a2e" }));
          me.add(o);
        }
      }));
      sujo = 2;
    }
    function tam() {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const a0 = cam.aspect;
      R.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      if (Math.abs(a0 - cam.aspect) > 0.15) enquadrar();
      sujo = 3;
      pinta();
    }
    function pinta() {
      R.render(scene, cam);
    }
    const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
    (function anda() {
      requestAnimationFrame(anda);
      if (!el.offsetParent) return;
      if (abre !== alvo) {
        abre = calmo ? alvo : alvo > abre ? Math.min(alvo, abre + 0.035) : Math.max(alvo, abre - 0.035);
        posicionar();
        sujo = 2;
      }
      if (ctl.update()) sujo = 2;
      if (sujo > 0) {
        sujo--;
        pinta();
      }
    })();
    if (window.ResizeObserver) new ResizeObserver(tam).observe(el);
    else addEventListener("resize", tam);
    let ini = null;
    const dom = R.domElement;
    let dedos = 0;
    dom.addEventListener("pointerdown", (e) => {
      ini = ++dedos > 1 ? null : [e.clientX, e.clientY];
    });
    dom.addEventListener("pointercancel", () => {
      dedos = 0;
      ini = null;
    });
    dom.addEventListener("pointerup", (e) => {
      dedos = Math.max(0, dedos - 1);
      if (!ini || Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 6 || !raiz) return;
      const b = dom.getBoundingClientRect(), rc = new T.Raycaster();
      rc.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam);
      const hit = rc.intersectObjects(Object.values(realces).flat(), false)[0];
      if (hit && hit.object.userData.sel) aoTocar(hit.object.userData.sel);
    });
    return {
      montar,
      enquadrar,
      realcar,
      tam,
      abrir: (v) => {
        alvo = v ? 1 : 0;
        sujo = 2;
      },
      aberto: () => alvo === 1,
      cotas: (v) => {
        mostraCotas = v;
        if (cotasG) cotasG.visible = v;
        sujo = 2;
      },
      tampo: (v) => {
        mostraTampo = v;
        if (tampoG) tampoG.visible = v;
        R.shadowMap.needsUpdate = true;
        sujo = 2;
      },
      foto: () => new Promise((ok) => {
        const c = cotasG && cotasG.visible, s = selId;
        realcar(null);
        pinta();
        dom.toBlob((b) => {
          realcar(s);
          ok(b);
        }, "image/png");
      })
    };
  };
})();

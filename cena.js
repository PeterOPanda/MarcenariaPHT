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
    let chaoMat = null, raiz = null, moveis = [], abre = 0, alvo = 0, mostraCotas = 2, mostraTampo = true, tampoG = null, sujo = 1, ultimo = null, enquadrado = false, cotasG = null, selId = null, selU = 0, realces = {}, bb = null, lados = [0, 0];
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
        const y = r() * 512, a = 3 + r() * 9, f = 1 + Math.floor(r() * 2), ph = r() * 6.28, esc2 = r() > 0.42;
        g.strokeStyle = esc2 ? "rgba(40,22,8,".concat(0.03 + r() * 0.1, ")") : "rgba(255,240,215,".concat(0.03 + r() * 0.08, ")");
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
    function chanfro(w, h, e, baixo) {
      const s = new T.Shape();
      if (baixo) {
        s.moveTo(0, e);
        s.lineTo(e, 0);
        s.lineTo(e, h);
        s.lineTo(0, h);
      } else {
        s.moveTo(0, 0);
        s.lineTo(e, 0);
        s.lineTo(e, h);
        s.lineTo(0, h - e);
      }
      s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
      g.rotateY(-Math.PI / 2);
      g.translate(w, 0, 0);
      return g;
    }
    function juntar(g) {
      g.updateMatrixWorld(true);
      const inv = new T.Matrix4().copy(g.matrixWorld).invert(), por = {}, fica = [];
      g.traverse((o) => {
        if (o.isMesh) (por[o.material.uuid] = por[o.material.uuid] || { mat: o.material, l: [] }).l.push(o);
      });
      Object.values(por).forEach(({ mat, l }) => {
        const gs = l.map((o) => {
          const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
          q.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
          o.geometry.dispose();
          return q;
        }), n = gs.reduce((a, q) => a + q.attributes.position.count, 0), b = new T.BufferGeometry();
        [["position", 3], ["normal", 3], ["uv", 2]].forEach(([k, d]) => {
          const v = new Float32Array(n * d);
          let p = 0;
          gs.forEach((q) => {
            if (q.attributes[k]) v.set(q.attributes[k].array, p);
            p += q.attributes.position.count * d;
          });
          b.setAttribute(k, new T.BufferAttribute(v, d));
        });
        gs.forEach((q) => q.dispose());
        const m = new T.Mesh(b, mat);
        m.castShadow = m.receiveShadow = true;
        fica.push(m);
      });
      while (g.children.length) g.remove(g.children[0]);
      fica.forEach((m) => g.add(m));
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
    let esc = 1;
    function cota(a, b, t, tick, tam2 = 1) {
      const g = new T.Group(), A = new T.Vector3(...a), B = new T.Vector3(...b), D = new T.Vector3(...tick).multiplyScalar(0.022);
      const pts = [A, B, A.clone().add(D), A.clone().sub(D), B.clone().add(D), B.clone().sub(D)];
      g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: "#d8261c" })));
      const s = texto(t, 0.062 * esc * tam2);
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
    function parede(g, w, R2) {
      const A = R2.lim.A.v;
      if (w === "B") {
        g.rotation.y = -Math.PI / 2;
        g.position.set(A.xD * K, 0, -R2.lim.B.v.xE * K);
      }
      if (w === "C") {
        g.rotation.y = Math.PI / 2;
        g.position.set(A.xE * K, 0, R2.lim.C.v.xD * K);
      }
      return g;
    }
    function cubaEm(g, cx, cz, r, cb, m, mT, topo, topoCx) {
      const lou = liso("#fbfbf9", { roughness: 0.12 }), h = cb.h, base = cb.t === "apoio" ? topo : cb.t === "semi" ? topo - h * 0.5 : cb.t === "esculpida" ? topo - h : topoCx - h, altC = cb.t === "esculpida" ? h - 2 : h;
      const mC = cb.t === "esculpida" ? mT : lou, fora = redondo(cb.l * K, cb.p * K, 0.07);
      fora.holes.push(redondo((cb.l - 26) * K, (cb.p - 26) * K, 0.06, 1));
      const c = new T.Group(), ral = cil(0.022, 4e-3, metal("inox"));
      ral.position.y = 0.015;
      c.add(extr(fora, altC * K, mC), extr(redondo((cb.l - 6) * K, (cb.p - 6) * K, 0.06), 0.012, mC), ral);
      c.position.set(cx * K, base * K, cz * K);
      g.add(c);
      const mt = metal(m.pux.cor), at = (cb.t === "apoio" ? h + 120 : m.kind === "base" ? 260 : 170) * K, z0 = Math.max(35, cz - cb.p / 2 - 35) * K, tr = new T.Group(), c1 = cil(0.012, at, mt), c2 = cil(0.01, 0.15, mt), c3 = cil(0.01, 0.03, mt), c4 = cil(0.02, 0.012, mt);
      c1.position.y = at / 2;
      c2.rotation.x = Math.PI / 2;
      c2.position.set(0, at - 0.01, 0.07);
      c3.position.set(0, at - 0.025, 0.14);
      c4.position.y = 6e-3;
      tr.add(c1, c2, c3, c4);
      tr.position.set(cx * K, topo * K, z0);
      g.add(tr);
    }
    function placa(x0, x1, D, e, mt, furos) {
      const s = new T.Shape();
      s.moveTo(x0 * K, 0);
      s.lineTo(x1 * K, 0);
      s.lineTo(x1 * K, -D * K);
      s.lineTo(x0 * K, -D * K);
      s.closePath();
      furos.forEach((f) => s.holes.push(new T.Path(redondo((f.l - 16) * K, (f.p - 16) * K, 0.06, 1).getPoints(12).map((q) => new T.Vector2(q.x + f.x * K, q.y - f.z * K)))));
      return extr(s, e * K, mt);
    }
    function aparelho(g, u) {
      const t = u.m.vao;
      if (t === "livre") return;
      const L = u.L, cx = (v) => (v - 0) * K, aco = liso("#c3c5c6", { roughness: 0.35 }), esc2 = liso("#1d1f20", { roughness: 0.2 }), w = Math.min(L - 20, { geladeira: 830, fogao: 760, lava: 600 }[t]), a = (L - w) / 2;
      if (t === "geladeira") {
        g.add(caixa([a, 30, 20, w, 1790, 610], aco, 0, 0), caixa([a, 32, 634, w, 560, 40], aco, 0, 0), caixa([a, 600, 634, w, 1220, 40], aco, 0, 0), caixa([a + 40, 640, 676, 14, 420, 22], esc2, 0, 0), caixa([a + 40, 380, 676, 14, 180, 22], esc2, 0, 0));
      }
      if (t === "fogao") {
        g.add(caixa([a, 60, 20, w, 810, 560], aco, 0, 0), caixa([a, 870, 20, w, 12, 560], esc2, 0, 0), caixa([a + 50, 260, 580, w - 100, 380, 8], esc2, 0, 0), caixa([a + 50, 680, 584, w - 100, 14, 22], aco, 0, 0));
      }
      if (t === "lava") {
        g.add(caixa([a, 60, 20, w, 760, 540], aco, 0, 0), caixa([a, 740, 560, w, 80, 12], esc2, 0, 0), caixa([a, 60, 560, w, 676, 12], aco, 0, 0));
      }
    }
    function montar(R2, p, mats) {
      ultimo = { R: R2, p, mats };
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
      const mt = (id) => mats.find((x) => x.id === id) || M.MATS[0], us = R2.us;
      bb = us.reduce((b, u) => {
        const c = u.bb;
        return [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.min(b[2], c[2]), Math.max(b[3], c[3]), Math.max(b[4], c[4], u.r ? u.r.topo : 0), Math.max(b[5], c[5])];
      }, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
      const A = R2.lim.A.v, xa = A.xE === null ? bb[0] - 1500 : A.xE, xb = A.xD === null ? bb[3] + 1500 : A.xD, alt = Math.min(3200, A.altura || 2500), prof = Math.max(2600, bb[5] + 900), wMat = liso("#e4e2dd", { roughness: 0.95 });
      const par = (w, x, z, ry) => {
        const q = new T.Mesh(new T.PlaneGeometry(w * K, alt * K), wMat);
        q.position.set(x * K, alt / 2 * K, z * K);
        q.rotation.y = ry;
        q.receiveShadow = true;
        raiz.add(q);
      };
      par(xb - xa, (xa + xb) / 2, 0, 0);
      if (A.xE !== null) par(prof, xa, prof / 2, Math.PI / 2);
      if (A.xD !== null) par(prof, xb, prof / 2, -Math.PI / 2);
      const pt = piso();
      pt.repeat.set((xb - xa) / 600, prof / 600);
      const chao = new T.Mesh(new T.PlaneGeometry((xb - xa) * K, prof * K), chaoMat || (chaoMat = Mat({ map: pt, roughness: 0.4, envMapIntensity: ENV })));
      chao.rotation.x = -Math.PI / 2;
      chao.position.set((xa + xb) / 2 * K, 0, prof / 2 * K);
      chao.receiveShadow = true;
      raiz.add(chao);
      tampoG = new T.Group();
      tampoG.visible = mostraTampo;
      raiz.add(tampoG);
      const fixo = new T.Group();
      raiz.add(fixo);
      let sem = 1;
      const prox = () => (sem = (sem * 7 + 3) % 97) / 97;
      const poePeca = (dest, q, off) => {
        var _a;
        const mat = mdf(mt(q.mat));
        dest.add(caixa(q.box, q.n === "Bandeira" ? naSombra(mat) : mat, (_a = q.eixo) != null ? _a : eixoDe(q.box, q.c), off));
        if (q.fm !== q.mat && q.fita[0]) {
          const [x, y, z, w, h, d] = q.box;
          dest.add(caixa([x, y, z + d, w, h, 0.8], naSombra(mdf(mt(q.fm))), w > h ? 0 : 1, off));
        }
      };
      us.forEach((u) => {
        const w = parede(new T.Group(), u.par, R2), est = new T.Group();
        est.position.set(u.x * K, 0, 0);
        const wf = parede(new T.Group(), u.par, R2);
        wf.add(est);
        fixo.add(wf);
        raiz.add(w);
        if (!u.r) {
          aparelho(est, u);
          return;
        }
        const r = u.r, m = u.m, y0 = r.yBase, mv = new T.Group(), mf = new T.Group();
        mv.position.set(u.x * K, y0 * K, 0);
        w.add(mv);
        mf.position.y = y0 * K;
        est.add(mf);
        r.pts.forEach((q) => {
          const d = cil((q.t === "esgoto" ? 25 : 12) * K, 0.02, q.t === "tomada" ? liso("#fafafa") : liso(q.t === "esgoto" ? "#f4f4f4" : "#8d9194", { metalness: q.t === "esgoto" ? 0 : 0.8 }));
          d.rotation.x = Math.PI / 2;
          d.position.set(q.x * K, (q.y + y0) * K, 8e-3);
          est.add(d);
        });
        const grupos = {}, grupo = (id) => {
          if (!grupos[id]) {
            grupos[id] = new T.Group();
            mv.add(grupos[id]);
            moveis.push({ g: grupos[id], tipo: "gav", i: grupos[id].userData.pre = new T.Group(), int: /g/.test(id), preso: m.portas === "correr" && /g/.test(id) });
            grupos[id].add(grupos[id].userData.pre);
          }
          return grupos[id];
        };
        r.partes.forEach((q) => {
          const off = prox();
          if (q.frente) {
            const f = q.frente, vert = m.veioF === "v" || f.h > 1815, geo = f.c45 ? chanfro(f.w * K, f.h * K, q.e * K, f.pega === "base") : new T.BoxGeometry(f.w * K, f.h * K, q.e * K);
            if (!f.c45) geo.translate(f.w * K / 2, f.h * K / 2, q.e * K / 2);
            geo.computeVertexNormals();
            const me = new T.Mesh(veio(geo, vert ? 1 : 0, off), mdf(mt(q.mat)));
            me.castShadow = me.receiveShadow = true;
            me.userData.sel = [u.i, ...f.sel];
            const g = new T.Group(), pg = new T.Group();
            puxador(pg, f, m, q.e);
            g.add(me);
            if (pg.children.length) g.add(juntar(pg));
            if (f.lado) {
              const pv = new T.Group(), hx = f.lado === "E" ? 0 : f.w;
              pv.position.set((f.x + hx) * K, f.y * K, f.z * K);
              g.position.set(-hx * K, 0, 0);
              pv.add(g);
              mv.add(pv);
              moveis.push({ g: pv, tipo: "porta", s: f.lado === "E" ? -1 : 1, x: pv.position.x, z: pv.position.z, d: m.frente === "sobre" ? q.e * K : 0 });
            } else if (f.bas) {
              const pv = new T.Group();
              pv.position.set(f.x * K, (f.y + f.h) * K, f.z * K);
              g.position.set(0, -f.h * K, 0);
              pv.add(g);
              mv.add(pv);
              moveis.push({ g: pv, tipo: "basc" });
            } else {
              g.position.set(f.x * K, f.y * K, f.z * K);
              (f.t === "gaveta" ? grupo(f.id) : mv).add(g);
              if (f.desl && !(f.id !== "corr0")) moveis.push({ g, tipo: "corr", x: g.position.x, dx: f.desl * K });
            }
            const k = u.i + ":" + f.sel.join("-");
            (realces[k] = realces[k] || []).push(me);
            return;
          }
          const dest = q.grp ? grupo(q.grp).userData.pre : mf;
          if (q.U) {
            const [x, y, z, w2, h, d] = q.box, U = q.U, mat = mdf(mt(q.mat));
            [[x, y, z, Math.max(1, U.x), h, d], [x + U.x + U.w, y, z, Math.max(1, w2 - U.x - U.w), h, d], [x + U.x, y, z + U.d, U.w, h, Math.max(1, d - U.d)]].forEach((b) => dest.add(caixa(b, mat, 0, off)));
            return;
          }
          poePeca(dest, q, off);
        });
        r.varoes.forEach((v) => {
          const c = cil(0.0125, v.w * K, metal("inox"));
          c.rotation.z = Math.PI / 2;
          c.position.set((v.x + v.w / 2) * K, v.y * K, v.z * K);
          mf.add(c);
        });
        if (!r.susp && m.kind !== "male") for (let i = 0, n = 1 + Math.ceil(r.L / 700); i < n; i++) for (const z of [60, r.pc - (m.kind === "gab" ? 60 : 110)]) {
          const c = cil(0.018, y0 * K, metal(m.kind === "gab" ? m.pux.cor : "preto"));
          c.position.set((50 + (r.L - 100) * i / (n - 1)) * K, y0 * K / 2, z * K);
          est.add(c);
        }
        r.cols.forEach((c) => {
          let yt = r.A;
          c.c.itens.forEach((it) => {
            const h = M.num(it.h) ? it.h : (r.A - M.soma(c.c.itens.filter((q) => M.num(q.h)).map((q) => q.h))) / Math.max(1, c.c.itens.filter((q) => !M.num(q.h)).length);
            if (it.t === "forno" || it.t === "micro") {
              const x = c.x + r.tE, a = [x + 4, yt - h + 12, 60, c.w - 8, h - 24, r.pc - 62], esc2 = liso("#1b1d1e", { roughness: 0.15 }), aco = liso("#c3c5c6", { roughness: 0.35 });
              mf.add(caixa(a, aco, 0, 0), caixa([a[0] + 18, a[1] + 18, r.pc - 2, a[3] - 36, a[4] - (it.t === "forno" ? 110 : 36), 6], esc2, 0, 0));
              if (it.t === "forno") mf.add(caixa([a[0] + 40, a[1] + a[4] - 74, r.pc + 14, a[3] - 80, 12, 14], aco, 0, 0));
            }
            yt -= h;
          });
        });
        if (m.kind === "gab") {
          const tp = m.tampo, cb = m.cuba, mT = liso((M.TAMPOS.find((t2) => t2.id === tp.cor) || M.TAMPOS[0]).cor, { roughness: 0.22 }), g = new T.Group(), gw = parede(new T.Group(), u.par, R2), bE = r.folE === null ? tp.bal : Math.min(tp.bal, Math.max(0, r.folE)), bD = r.folD === null ? tp.bal : Math.min(tp.bal, Math.max(0, r.folD)), cu = r.cuba;
          g.position.set(u.x * K, y0 * K, 0);
          gw.add(g);
          tampoG.add(gw);
          const t = placa(-bE, r.L + bD, r.P + tp.bf, tp.e, mT, cu.tem && cb.t !== "apoio" ? [{ x: cu.x, z: cu.z, l: cb.l, p: cb.p }] : []);
          t.position.y = r.A * K;
          g.add(t);
          if (cu.tem) cubaEm(g, cu.x, cu.z, r, cb, m, mT, r.A + tp.e, r.A);
        }
      });
      R2.extras.forEach((q) => {
        const w = parede(new T.Group(), q.par, R2);
        fixo.add(w);
        w.add(caixa(q.box, mdf(mt(q.mat)), q.k === "rod" ? 0 : 1, prox()));
      });
      R2.tampos.forEach((t) => {
        const w = parede(new T.Group(), t.par, R2), mT = liso((M.TAMPOS.find((q) => q.id === t.cor) || M.TAMPOS[0]).cor, { roughness: 0.22 }), pl = placa(t.x0, t.x1, t.P, t.e, mT, t.cubas.map((c) => ({ x: c.x, z: c.z, l: c.cb.l, p: c.cb.p })));
        pl.position.y = t.y * K;
        tampoG.add(w);
        w.add(pl);
        t.cubas.forEach((c) => cubaEm(w, c.x, c.z, null, c.cb, c.m, mT, t.y + t.e, t.y));
        t.cooks.forEach((c) => {
          w.add(caixa([c.x - c.w / 2, t.y + t.e, t.P / 2 - 250, c.w, 6, 500], liso("#141516", { roughness: 0.1 }), 0, 0));
          [[-0.25, -0.24], [0.25, -0.24], [-0.25, 0.24], [0.25, 0.24]].forEach(([a, b]) => {
            const f = cil(0.055, 0.012, metal("preto"));
            f.position.set((c.x + a * c.w) * K, (t.y + t.e + 12) * K, (t.P / 2 + b * 500) * K);
            w.add(f);
          });
        });
      });
      juntar(fixo);
      juntar(tampoG);
      moveis.forEach((o) => {
        if (o.i) juntar(o.i);
      });
      if (p.opc.espelho && us[0].r) {
        const u = us[0], w = Math.min(u.L, 1200), h = 800, e = new T.Mesh(new T.BoxGeometry(w * K, h * K, 6e-3), liso("#cfd6d8", { metalness: 1, roughness: 0.04 }));
        e.position.set((u.x + u.L / 2) * K, (u.r.topo + 250 + h / 2) * K, 6e-3);
        raiz.add(e);
      }
      lados = [R2.ws.includes("C") || A.xE !== null && bb[0] - A.xE < 200, R2.ws.includes("B") || A.xD !== null && A.xD - bb[3] < 200, R2.ws.length];
      fazCotas();
      const cx = (bb[0] + bb[3]) / 2 * K, larg = Math.max(2, (bb[3] - bb[0]) * K * 0.75 + 1, bb[5] * K);
      Object.assign(sol.shadow.camera, { left: -larg, right: larg, top: larg + 0.4, bottom: -larg, far: 9 + larg });
      sol.shadow.camera.updateProjectionMatrix();
      sol.position.set(cx - 0.9, 2.7, bb[5] * K / 2 + 2.4);
      sol.target.position.set(cx, 0.5, bb[5] * K * 0.2);
      if (R2.ws.length === 3) {
        sol.position.x = cx - 0.3;
      }
      posicionar();
      realcar(selId);
      if (!enquadrado) enquadrar();
      sujo = 3;
    }
    function cotasTodas(g, u) {
      const r = u.r;
      if (!r) return;
      const y = (v) => (u.y + v) * K, t = (v) => String(Math.round(v)), put = (a, b, n, k) => {
        const c = cota(a, b, n, k, 0.82);
        c.traverse((o) => {
          if (o.isLineSegments) {
            o.material.depthTest = false;
            o.renderOrder = 8;
          }
        });
        g.add(c);
      };
      if (r.cuba.tem && mostraTampo && alvo === 0) {
        const yy = y(r.A + u.m.tampo.e) + 6e-3, cx = r.cuba.x * K, cz = r.cuba.z * K;
        put([0, yy, cz], [cx, yy, cz], t(r.cuba.x), [0, 0, 1]);
        put([cx, yy, 0], [cx, yy, cz], t(r.cuba.z), [1, 0, 0]);
      }
      if (alvo === 0) {
        const feito = {};
        r.frentes.forEach((f) => {
          const x = (f.x + Math.min(f.w * 0.22, 90)) * K, z2 = (f.z + 22) * K;
          const k = Math.round(f.y) + "|" + Math.round(f.h) + "|" + f.sel[0];
          if (!feito[k]) {
            feito[k] = 1;
            put([x, y(f.y), z2], [x, y(f.y + f.h), z2], t(f.h), [1, 0, 0]);
          }
        });
        const baixo = r.frentes.filter((f) => !r.frentes.some((o) => o !== f && o.y < f.y - 5 && o.x < f.x + f.w - 5 && o.x + o.w > f.x + 5));
        if (r.frentes.length > 1) baixo.forEach((f) => put([f.x * K, y(f.y + Math.min(40, f.h * 0.2)), (f.z + 22) * K], [(f.x + f.w) * K, y(f.y + Math.min(40, f.h * 0.2)), (f.z + 22) * K], t(f.w), [0, 1, 0]));
        return;
      }
      const z = (r.pc + 4) * K, cols = {};
      r.vaos.forEach((v) => {
        const x = (v.x + v.w * 0.5) * K;
        put([x, y(v.y0), z], [x, y(v.y1), z], t(v.y1 - v.y0), [1, 0, 0]);
        (cols[v.i] = cols[v.i] || []).push(v);
        if (v.pp) {
          const xx = (v.x + v.w * 0.8) * K, yy = y(v.y0) + 4e-3;
          put([xx, yy, 21 * K], [xx, yy, (21 + v.pp) * K], "P " + t(v.pp), [1, 0, 0]);
        }
      });
      Object.values(cols).forEach((l) => {
        const v = l.reduce((a, b) => b.y1 - b.y0 > a.y1 - a.y0 + 1 ? b : a), yy = y(v.y0 + (v.y1 - v.y0) * 0.22);
        put([v.x * K, yy, z], [(v.x + v.w) * K, yy, z], t(v.w), [0, 1, 0]);
      });
      r.gavs.forEach((q) => {
        const zz = (r.pc + (q.interna ? u.m.portas === "correr" ? 0 : 180 : 300) + 26) * K, f = r.frentes.find((o) => !q.interna && o.sel[0] === q.i && o.sel[1] === q.j), x = (q.x + 40) * K;
        if (f) put([x, y(f.y), zz], [x, y(f.y + f.h), zz], t(f.h), [1, 0, 0]);
        else put([x, y(q.y0), zz], [x, y(q.y0 + q.h), zz], t(q.h), [1, 0, 0]);
      });
    }
    function fazCotas() {
      if (cotasG) {
        cotasG.parent && cotasG.parent.remove(cotasG);
        limpar(cotasG);
      }
      const { R: R2 } = ultimo, u = R2.us[selU] || R2.us[0];
      cotasG = new T.Group();
      cotasG.visible = mostraCotas > 0;
      raiz.add(cotasG);
      if (!u) return;
      esc = Math.max(1, Math.max(bb[3] - bb[0], bb[4] - bb[1], bb[5]) / 1150);
      const w = parede(new T.Group(), u.par, R2), g = new T.Group();
      g.position.x = u.x * K;
      w.add(g);
      cotasG.add(w);
      const zf = (u.P + 40) * K, X = u.L * K, y0 = u.y * K, y1 = (u.y + u.A) * K, topo = u.r ? u.r.topo : u.A, so = R2.us.length === 1, dx = so ? 0.07 : -0.05;
      const yl = y0 > 0.09 ? y0 - 0.07 : y0 + 0.03;
      g.add(cota([0, yl, zf], [X, yl, zf], "".concat(u.L), [0, 1, 0]), cota([-dx, y0, zf], [-dx, y1, zf], "".concat(u.A), [1, 0, 0]));
      if (so) g.add(cota([X + 0.07, 0, zf], [X + 0.07, topo * K, zf], "".concat(Math.round(topo)), [1, 0, 0]));
      g.add(cota([X + (so ? 0.03 : -0.03), topo * K + 0.03, 0], [X + (so ? 0.03 : -0.03), topo * K + 0.03, u.P * K], "".concat(u.P), [1, 0, 0]));
      if (mostraCotas === 2) cotasTodas(g, u);
    }
    function puxador(g, f, m, ef) {
      if (!f.px) return;
      const mt = metal(m.pux.cor), W = f.w * K, H = f.h * K, z = ef * K, ab = f.lado === "E" ? W - 0.04 : 0.04;
      if (f.px === "sob") {
        const c = m.pux.mod * K, b = new T.Group(), bar = cil(5e-3, c + 0.024, mt);
        b.add(bar);
        for (const s of [-1, 1]) {
          const q = cil(35e-4, 0.028, mt);
          q.rotation.x = Math.PI / 2;
          q.position.set(0, s * c / 2, -0.014);
          b.add(q);
        }
        if (f.lado) b.position.set(ab, f.pega === "meio" ? Math.max(0.1 + c / 2, Math.min(H - 0.1, 0.95 - f.y * K)) : f.pega === "base" ? 0.06 + c / 2 : H - 0.06 - c / 2, z + 0.028);
        else {
          b.rotation.z = Math.PI / 2;
          b.position.set(W / 2, f.bas ? 0.05 : m.pux.pos === "centro" ? H / 2 : H - 0.05, z + 0.028);
        }
        g.add(b);
      } else if (f.px === "perf") {
        const barra = (w, h, d, x, y, zz) => {
          const a = new T.Mesh(new T.BoxGeometry(w, h, d), mt);
          a.position.set(x, y, zz);
          a.castShadow = true;
          g.add(a);
        };
        if (f.pega === "meio") {
          const x = f.lado === "E" ? W + 15e-4 : -15e-4;
          barra(3e-3, H, z + 0.016, x, H / 2, (z + 0.016) / 2);
          barra(0.014, H, 2e-3, f.lado === "E" ? W - 5e-3 : 5e-3, H / 2, z + 0.015);
        } else {
          const y = f.pega === "base" ? -15e-4 : H + 15e-4;
          barra(W, 3e-3, z + 0.016, W / 2, y, (z + 0.016) / 2);
          barra(W, 0.014, 2e-3, W / 2, f.pega === "base" ? 5e-3 : H - 5e-3, z + 0.015);
        }
      } else if (f.px === "cava") {
        const a = new T.Mesh(new T.BoxGeometry(0.03, 0.18, 4e-3), mt);
        a.position.set(f.x < 5 ? 0.05 : W - 0.05, Math.min(H - 0.15, 0.95), z + 1e-3);
        g.add(a);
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
        } else if (o.tipo === "basc") o.g.rotation.x = -k * 1.5;
        else if (o.tipo === "corr") o.g.position.x = o.x + k * o.dx;
        else o.g.position.z = k * (o.preso ? 0 : o.int ? 0.18 : 0.3);
      });
    }
    function enquadrar() {
      if (!ultimo || !bb) return;
      const c = new T.Vector3((bb[0] + bb[3]) / 2 * K, (bb[1] + bb[4]) / 2 * K, (bb[2] + bb[5]) / 2 * K), n = lados[2], so = n === 1;
      const dir = new T.Vector3(n === 3 ? 0.1 : n > 1 ? lados[1] && !ultimo.R.ws.includes("C") ? -1.15 : 1.15 : lados[1] && !lados[0] ? -0.36 : 0.4, n === 2 ? 0.7 : n === 3 ? 0.55 : 0.32, 1).normalize(), pts = [];
      [bb[0] * K - 0.1, bb[3] * K + 0.12].forEach((x) => [so && ultimo.R.us.length === 1 ? Math.max(0, bb[1] * K - 0.1) : bb[1] * K, bb[4] * K + (tampoG && so && bb[4] < 1200 ? 0.22 : 0.06)].forEach((y) => [bb[2] * K, bb[5] * K + 0.05].forEach((z) => pts.push(new T.Vector3(x, y, z)))));
      const tg = Math.tan(cam.fov * Math.PI / 360);
      let d = 3;
      for (let k = 0; k < 14; k++) {
        cam.position.copy(c).addScaledVector(dir, d);
        cam.lookAt(c);
        cam.updateMatrixWorld(true);
        const v = pts.map((q) => q.clone().project(cam)), xs = v.map((q) => q.x), ys = v.map((q) => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const e = cam.matrixWorld.elements;
        c.addScaledVector(new T.Vector3(e[0], e[1], e[2]), (x0 + x1) / 2 * d * tg * cam.aspect).addScaledVector(new T.Vector3(e[4], e[5], e[6]), ((y0 + y1) / 2 - 0.06) * d * tg);
        d = Math.max(0.9, Math.min(18, d * Math.max((x1 - x0) / 1.84, (y1 - y0) / 1.66)));
      }
      cam.position.copy(c).addScaledVector(dir, d);
      ctl.target.copy(c);
      ctl.maxDistance = Math.max(7, d * 1.8);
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
      reenquadrar: () => {
        enquadrado = false;
      },
      selecionar: (i) => {
        if (selU !== i) {
          selU = i;
          if (ultimo) fazCotas();
          sujo = 2;
        }
      },
      enquadrar,
      realcar,
      tam,
      abrir: (v) => {
        alvo = v ? 1 : 0;
        if (ultimo) fazCotas();
        sujo = 2;
      },
      aberto: () => alvo === 1,
      cotas: (v) => {
        mostraCotas = v;
        if (ultimo) fazCotas();
        sujo = 2;
      },
      tampo: (v) => {
        mostraTampo = v;
        if (tampoG) tampoG.visible = v;
        if (ultimo) fazCotas();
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

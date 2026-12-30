(function() {
  const CH = "mpht:nuvem", le = () => {
    try {
      return JSON.parse(localStorage.getItem(CH)) || {};
    } catch (e) {
      return {};
    }
  };
  let C = le(), erro = "", ultima = 0;
  const poe = (o) => {
    C = o;
    try {
      localStorage.setItem(CH, JSON.stringify(o));
    } catch (e) {
    }
  };
  const b64 = (u8) => {
    let s = "";
    for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
    return btoa(s);
  };
  const utf8 = (t2) => {
    const s = unescape(encodeURIComponent(t2)), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  };
  const txt = (b) => decodeURIComponent(escape(atob(b.replace(/\s/g, ""))));
  const api = async (cam, o, cfg) => {
    const c = cfg || C, r = await fetch("https://api.github.com/repos/" + c.repo + cam, Object.assign({ cache: "no-store" }, o, { headers: Object.assign({ Authorization: "Bearer " + c.token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, (o || {}).headers) }));
    if (!r.ok) {
      const e = new Error("GitHub " + r.status);
      e.st = r.status;
      throw e;
    }
    return r;
  };
  const explica = (e) => e.st === 401 ? "A chave de acesso venceu ou está errada." : e.st === 403 ? "A chave não tem permissão para este repositório, ou o limite de uso foi atingido." : e.st === 404 ? "Repositório não encontrado com esta chave." : e.st ? "O GitHub respondeu com erro " + e.st + "." : "Sem conexão com a internet.";
  const docs = {}, recentes = {}, velhas = {}, ouv = [];
  let fila = Promise.resolve(), lendo = false, ramo = "";
  const naFila = (f) => {
    const p = fila.then(f, f);
    fila = p.catch(() => {
    });
    return p;
  };
  const nomeArq = (p) => p + ".json", snap = (id, d) => ({ id, exists: !!d, data: () => d && d.dado, metadata: { fromCache: false } });
  const avisa = () => ouv.forEach((o) => {
    if (o.col) o.cb({ docs: Object.keys(docs).filter((k) => k.indexOf(o.p + "/") === 0).map((k) => snap(k.slice(o.p.length + 1), docs[k])), metadata: { fromCache: false } });
    else o.cb(snap(o.p.split("/").pop(), docs[o.p]));
  });
  async function lista() {
    if (!ramo) ramo = (await (await api("?t=" + Date.now())).json()).default_branch || "main";
    try {
      const j = await (await api("/git/trees/" + encodeURIComponent(ramo) + "?recursive=1&t=" + Date.now())).json();
      if (j.truncated) throw new Error("lista incompleta");
      return j.tree;
    } catch (e) {
      if (e.st === 409) return [];
      if (e.st === 404) {
        await api("?t=" + Date.now());
        const c = await (await api("/commits?per_page=1&t=" + Date.now()).catch((x) => {
          if (x.st === 409) return { json: () => [] };
          throw x;
        })).json();
        if (!c.length) return [];
      }
      throw e;
    }
  }
  async function puxa() {
    if (lendo) return;
    lendo = true;
    try {
      const arv = await lista(), vi = {};
      let mudou = !ultima;
      for (const a of arv) {
        const m = a.type === "blob" && /^((projetos|config)\/[\w-]+)\.json$/.exec(a.path);
        if (!m) continue;
        const k = m[1];
        vi[k] = 1;
        if (docs[k] && docs[k].sha === a.sha || velhas[k] && velhas[k][a.sha]) continue;
        const j = await (await api("/git/blobs/" + a.sha)).json();
        let d = null;
        try {
          d = JSON.parse(txt(j.content));
        } catch (e) {
        }
        if (d && !(velhas[k] && velhas[k][a.sha])) {
          docs[k] = { sha: a.sha, dado: d };
          mudou = true;
        }
      }
      Object.keys(docs).forEach((k) => {
        if (!vi[k] && Date.now() - (recentes[k] || 0) > 9e4) {
          delete docs[k];
          mudou = true;
        }
      });
      ultima = Date.now();
      erro = "";
      if (mudou) avisa();
    } catch (e) {
      erro = explica(e);
    } finally {
      lendo = false;
    }
  }
  async function shaDe(arq) {
    try {
      return (await (await api("/contents/" + arq + "?t=" + Date.now())).json()).sha;
    } catch (e) {
      if (e.st === 404) return null;
      throw e;
    }
  }
  async function grava(arq, conteudo, sha, msg) {
    const manda = (s) => api("/contents/" + arq, { method: "PUT", body: JSON.stringify(Object.assign({ message: msg, content: conteudo }, s ? { sha: s } : {})) }).then((r) => r.json());
    try {
      return (await manda(sha)).content.sha;
    } catch (e) {
      if (e.st !== 409 && e.st !== 422) throw e;
      return (await manda(await shaDe(arq))).content.sha;
    }
  }
  async function tira(arq, sha) {
    const s = sha || await shaDe(arq);
    if (!s) return;
    const manda = (x) => api("/contents/" + arq, { method: "DELETE", body: JSON.stringify({ message: "Exclui " + arq, sha: x }) });
    try {
      await manda(s);
    } catch (e) {
      if (e.st === 404) return;
      if (e.st !== 409 && e.st !== 422) throw e;
      const n = await shaDe(arq);
      if (n) await manda(n);
    }
  }
  const erra = (e) => {
    erro = explica(e);
    throw Object.assign(e, { code: "unavailable" });
  };
  const db = {
    doc: (p) => ({
      set: (d) => naFila(async () => {
        try {
          recentes[p] = Date.now();
          const ant = docs[p] && docs[p].sha, sha = await grava(nomeArq(p), b64(utf8(JSON.stringify(d))), docs[p] && docs[p].sha, "Atualiza " + (d.nome || "cadastro"));
          if (ant && ant !== sha) (velhas[p] = velhas[p] || {})[ant] = 1;
          if (velhas[p]) delete velhas[p][sha];
          docs[p] = { sha, dado: d };
          recentes[p] = Date.now();
          erro = "";
        } catch (e) {
          delete recentes[p];
          erra(e);
        }
      }),
      delete: () => naFila(async () => {
        try {
          recentes[p] = Date.now();
          await tira(nomeArq(p), docs[p] && docs[p].sha);
          if (docs[p]) (velhas[p] = velhas[p] || {})[docs[p].sha] = 1;
          delete docs[p];
          recentes[p] = Date.now();
        } catch (e) {
          delete recentes[p];
          erra(e);
        }
      }),
      onSnapshot: (cb) => {
        ouv.push({ p, cb });
        if (ultima) avisa();
      }
    }),
    collection: (p) => ({ onSnapshot: (cb) => {
      ouv.push({ p, col: 1, cb });
      puxa();
    } })
  };
  const assets = {
    upload: async (b) => {
      const id = "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), buf = await new Response(b).arrayBuffer();
      await naFila(() => grava("fotos/" + id + ".jpg", b64(new Uint8Array(buf)), null, "Foto da medição")).catch(erra);
      return { id };
    },
    delete: (id) => naFila(() => tira("fotos/" + id + ".jpg"))
  };
  const downloads = {
    save: async (f) => {
      const b = f.data instanceof Blob ? f.data : new Blob([f.data], { type: /csv$/.test(f.filename) ? "text/csv" : /html$/.test(f.filename) ? "text/html" : "application/octet-stream" });
      const app = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
      if (app && navigator.canShare) {
        const a = new File([b], f.filename, { type: b.type });
        if (navigator.canShare({ files: [a] })) {
          try {
            await navigator.share({ files: [a] });
            return;
          } catch (e) {
            if (e.name === "AbortError") throw { code: "declined" };
          }
        }
      }
      const l = document.createElement("a");
      l.href = URL.createObjectURL(b);
      l.download = f.filename;
      document.body.appendChild(l);
      l.click();
      l.remove();
      setTimeout(() => URL.revokeObjectURL(l.href), 6e4);
    }
  };
  const ligada = () => !!(C.repo && C.token);
  window.claude = { use: async (n) => n === "downloads" ? downloads : !ligada() ? null : n === "db" ? db : n === "assets" ? assets : null };
  window.MPHT = {
    versao: "8 de 30/12/2026",
    espera: 5e3,
    foto: async (id) => {
      try {
        return await (await api("/contents/fotos/" + id + ".jpg", { headers: { Accept: "application/vnd.github.raw+json" } })).blob();
      } catch (e) {
        return null;
      }
    },
    ligada,
    painel: function(dialogo, esc) {
      const d = dialogo(ligada() ? '<div class="pil"><h2>Sincronização ligada</h2><p>Repositório <b>' + esc(C.repo) + "</b>. " + (erro ? esc(erro) : ultima ? "Última conferência às " + new Date(ultima).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + "." : "Conferindo…") + '</p><div class="lin"><button class="pri" id="nv-ja">Conferir agora</button><button class="perigo" id="nv-sai">Desligar neste aparelho</button><button data-fecha>Fechar</button></div></div>' : '<form class="pil" id="nv-f"><h2>Sincronizar aparelhos</h2><p>Os projetos ficam num repositório privado do seu GitHub. Repita em cada aparelho, com os mesmos dados.</p><label class="c">Repositório privado<input id="nv-r" required autocapitalize="off" autocorrect="off" spellcheck="false" value="' + esc(C.repo || C.antes || "PeterOPanda/MarcenariaDados") + '"></label><label class="c">Chave de acesso do GitHub (token)<input id="nv-t" type="password" required autocomplete="off" placeholder="github_pat_…"></label><p class="pq leve">A chave fica só neste aparelho. Ela precisa de permissão de leitura e escrita em "Contents", apenas neste repositório.</p><p id="nv-e" style="color:var(--laser)"></p><div class="lin"><button class="pri" id="nv-ok">Conectar</button><button type="button" data-fecha>Cancelar</button></div></form>');
      const q = (i) => d.querySelector("#" + i);
      if (q("nv-ja")) q("nv-ja").onclick = async () => {
        q("nv-ja").disabled = true;
        await puxa();
        window.MPHT.painel(dialogo, esc);
      };
      if (q("nv-sai")) q("nv-sai").onclick = () => {
        poe({ antes: C.repo });
        location.reload();
      };
      if (q("nv-f")) q("nv-f").onsubmit = async (ev) => {
        ev.preventDefault();
        const n = { repo: q("nv-r").value.trim().replace(/^https?:\/\/github\.com\//, "").replace(/(\.git)?\/?$/, ""), token: q("nv-t").value.trim() }, er = (t2) => {
          q("nv-e").textContent = t2;
          q("nv-ok").disabled = false;
        };
        if (!/^[\w.-]+\/[\w.-]+$/.test(n.repo)) return er("Escreva o repositório como usuário/nome.");
        q("nv-ok").disabled = true;
        try {
          const j = await (await api("?t=" + Date.now(), {}, n)).json();
          if (!j.private) return er("Este repositório é público. Use um privado, porque ele guarda dados e fotos de clientes.");
          if (j.permissions && !j.permissions.push) return er("A chave não tem permissão de escrita neste repositório.");
        } catch (e) {
          return er(explica(e));
        }
        if (C.antes !== n.repo) {
          const s = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k.indexOf("mpht:p:") === 0) s.push(k.slice(7));
            if (k === "mpht:cfg") s.push("cfg");
          }
          localStorage.setItem("mpht:sujos", JSON.stringify(s));
          localStorage.setItem("mpht:mortos", "[]");
        }
        n.antes = n.repo;
        poe(n);
        location.reload();
      };
    }
  };
  if (ligada()) {
    setInterval(() => {
      if (!document.hidden) puxa();
    }, 45e3);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) puxa();
    });
    addEventListener("online", puxa);
  }
  const D = document.getElementById("dlg");
  if (D && !D.showModal) {
    let ab = false;
    Object.defineProperty(D, "open", { get: () => ab });
    const v = document.createElement("div");
    v.className = "veu";
    v.hidden = true;
    document.body.insertBefore(v, D);
    D.showModal = () => {
      ab = true;
      D.setAttribute("open", "");
      v.hidden = false;
    };
    D.close = () => {
      if (!ab) return;
      ab = false;
      D.removeAttribute("open");
      v.hidden = true;
      if (D.onclose) D.onclose();
    };
  }
  const t = document.createElement("div");
  t.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden";
  t.innerHTML = "<i></i><i></i>";
  document.body.appendChild(t);
  if (t.scrollHeight !== 1) document.documentElement.className += " semgap";
  t.remove();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    const tinha = !!navigator.serviceWorker.controller;
    let foi = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (tinha && !foi) {
        foi = true;
        location.reload();
      }
    });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => {
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) r.update().catch(() => {
        });
      });
    }).catch(() => {
    });
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {
  });
})();

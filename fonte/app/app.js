/* Marcenaria PHT: telas, gravação e sincronização. */
{
const $ = id => document.getElementById(id), num = M.num;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mm = v => num(v) ? Math.round(v).toLocaleString('pt-BR') : '–', md = v => num(v) ? (Math.round(v * 10) / 10).toLocaleString('pt-BR') : '–';
const rs = v => num(v) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '–';
const ler = s => { s = String(s).trim().replace(/[^\d.,-]/g, ''); if (!s) return null; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const v = Number(s); return isFinite(v) ? v : null; };
const mostra = v => num(v) ? String(v).replace('.', ',') : '';
const copia = o => JSON.parse(JSON.stringify(o)), novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const guarda = { ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, por(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, tira(k) { try { localStorage.removeItem(k); } catch {} } };

/* ---------- modelo ---------- */
const vazias = n => Array(n).fill(null);
const MODELOS = {
  'Portas e gavetas': () => [{ w: null, itens: [{ t: 'porta2', h: null, prat: 0 }] }, { w: 300, itens: [{ t: 'gaveta', h: null }, { t: 'gaveta', h: null }, { t: 'gaveta', h: null }] }],
  'Duas portas': () => [{ w: null, itens: [{ t: 'porta2', h: null, prat: 0 }] }],
  'Dois gavetões': () => [{ w: null, itens: [{ t: 'gaveta', h: null }, { t: 'gaveta', h: null }] }],
  'Porta, nicho e gavetas': () => [{ w: null, itens: [{ t: 'porta2', h: null, prat: 0 }] }, { w: 260, itens: [{ t: 'gaveta', h: null }, { t: 'nicho', h: 180, prat: 0 }] }],
};
const ITENS = { portaE: 'Porta, abre à esquerda', portaD: 'Porta, abre à direita', porta2: 'Duas portas', gaveta: 'Gaveta', nicho: 'Nicho aberto', fixa: 'Frente fixa' };
const CURTO = { portaE: 'Porta', portaD: 'Porta', porta2: '2 portas', gaveta: 'Gaveta', nicho: 'Nicho', fixa: 'Fixa' };
const medVazia = () => ({ n: 3, piso: vazias(3), teto: vazias(3), esq: vazias(3), dir: vazias(3), pe: true, pd: true, fundo: vazias(9), qe: { a: 600, b: 800, d: null }, qd: { a: 600, b: 800, d: null }, pts: [], obs: '' });
const gabinete = () => ({ kind: 'gab', virgem: true, L: 900, A: 450, P: 460, topo: 850, mont: 'susp', pe: 150, ec: 15, ef: 18, folga: 3, frente: 'sobre', corC: 'carvalho', corF: 'carvalho', sis: 'ext', corI: 'branco', painE: true, painD: true, painB: false, corB: 'branco', veioF: 'h', pos: 'centro', dist: 0, fechE: false, fechD: false, uw: 240, am: 1, cor: 'tel',
  pux: { t: 'sob', mod: 128, cor: 'preto', pos: 'topo', vao: 20, desc: 3 }, band: true, ft: 5, tampo: { e: 20, bal: 0, bf: 10, cor: 'branco' }, cuba: { t: 'apoio', col: 0, l: 400, p: 300, h: 130 }, sobra: 10, cols: MODELOS['Portas e gavetas'](), fitas: {} });
const AMB = { banheiro: 'Banheiro', cozinha: 'Cozinha', guarda: 'Guarda-roupa' }, FORMA = { I: 'Reta, uma parede', LD: 'Em L, com a direita', LE: 'Em L, com a esquerda', U: 'Em U, três paredes' };
const novo = (nome, cliente, amb = 'banheiro', forma = 'I') => arruma({ id: novoId(), nome, cliente, criado: Date.now(), alt: Date.now(), amb, forma, canto: 50, med: { ...medVazia(), fotos: [], ok: false }, movs: amb === 'banheiro' ? [gabinete()] : [],
  ger: { geladeira: true, torre: false, fogao: 'cook', aereo: true, lava: false, portas: 'abrir', corF: 'carvalho', comp: {} }, opc: { tampo: true, cuba: true, espelho: false, vidro: false, led: false }, opcq: {}, precos: {}, central: null });
/* deixa qualquer projeto no formato atual, inclusive os das primeiras versões */
function arruma(p) {
  if (p.mov) { p.movs = p.movs || [p.mov]; delete p.mov; } p.movs = p.movs || []; p.amb = p.amb || 'banheiro'; p.forma = p.forma || 'I'; if (!num(p.canto)) p.canto = 50; p.ger = p.ger || { fogao: 'cook', portas: 'abrir', corF: 'carvalho', aereo: true }; p.ger.comp = p.ger.comp || {};
  p.movs.forEach(m => { if (m.kind === 'vao') return; m.kind = m.kind || 'gab'; if (!m.sis) Object.assign(m, { sis: 'ext', corI: 'branco', painE: !m.fechE, painD: !m.fechD, painB: false }); if (m.band === undefined) m.band = true; if (!num(m.ft)) m.ft = 5; });
  p.movs.forEach(m => { if (m.kind === 'guarda' && !m.id) m.id = novoId(); }); p.movs = p.movs.filter(m => m.kind !== 'male' || p.movs.some(q => q.id === m.sobre));
  const ws = M.paredes(p); if (ws.includes('B')) { p.medB = p.medB || medVazia(); p.medB.pe = true; p.med.pd = true; } if (ws.includes('C')) { p.medC = p.medC || medVazia(); p.medC.pd = true; p.med.pe = true; } return p;
}
let projs = {}, cfg = { cat: {}, mats: [], alt: 0 }, P = null, aba = 'medir', tela = 'lista', iM = 0, wM = 'A', alvo = 'todos', refaz = false, sel = [0, 0], hist = [], ultHist = 0, R = null, cena = null, apr = false, cotas = 2, comTampo = true;
const mats = () => M.MATS.concat(cfg.mats || []), matDe = id => mats().find(m => m.id === id) || M.MATS[0];
const pronta = p => p.med.ok && !M.faltasProj(p).length;
const mv = () => P.movs[iM] || (iM = 0, P.movs[0]), medW = () => P[M.CHMED[wM]], chave = () => iM + ':' + sel.join('-');
// 'mov' é o móvel selecionado e 'med' a parede em edição
const raizDe = k => k === 'mov' ? mv() : k === 'med' ? medW() : P[k];
const get = path => { const [a, ...ks] = path.split('.'); return ks.reduce((o, k) => o == null ? o : o[k], raizDe(a)); };
const poe = (o, ks, v) => { const u = ks[ks.length - 1]; ks.slice(0, -1).reduce((q, k) => q[k] ?? (q[k] = {}), o)[u] = v; };
function set(path, v) {
  const [a, ...ks] = path.split('.'); if (!ks.length) { P[a] = v; return; }
  if (a === 'mov' && M.GERAIS.includes(ks[0])) { const k = mv().kind; P.movs.forEach(m => { if (m.kind !== 'vao' && (m === mv() || alvo === 'todos' || (alvo === 'tipo' && m.kind === k))) poe(m, ks, v); }); return; }
  if (!raizDe(a)) P[a] = {}; poe(raizDe(a), ks, v);
}

function avisa(t) { const a = $('aviso'); a.textContent = t; a.hidden = false; clearTimeout(avisa.t); avisa.t = setTimeout(() => a.hidden = true, 3800); }

/* ---------- gravação: aparelho primeiro, depois online ---------- */
let db = null, assets = null, downs = null, online = false, sujos = new Set(guarda.ler('mpht:sujos') || []), mortos = new Set(guarda.ler('mpht:mortos') || []), gravando = {}, tempos = {}, estado = 'aparelho';
const marca = () => { guarda.por('mpht:sujos', [...sujos]); guarda.por('mpht:mortos', [...mortos]); };
function sinal(e) { if (e) estado = e; const s = $('sinc'); s.textContent = P && P.exemplo ? 'Exemplo' : { ok: 'Sincronizado', indo: 'Salvando…', espera: 'Salvo aqui, falta enviar', aparelho: 'Salvo neste aparelho', cheio: 'Sem espaço online' }[estado]; }
function salva(p = P) {
  if (p.exemplo) return; p.alt = Date.now(); projs[p.id] = p;
  if (!guarda.por('mpht:p:' + p.id, p) && !online) avisa('Não foi possível gravar neste aparelho.');
  sujos.add(p.id); marca(); agenda(p.id);
}
function salvaCfg() { cfg.alt = Date.now(); guarda.por('mpht:cfg', cfg); sujos.add('cfg'); marca(); agenda('cfg'); }
function agenda(id, t = window.MPHT ? MPHT.espera : 700) { sinal(online ? 'indo' : db ? 'espera' : 'aparelho'); clearTimeout(tempos[id]); tempos[id] = setTimeout(() => envia(id), t); }
async function envia(id) {
  if (!db || !online || gravando[id] || !sujos.has(id)) return;
  const corpo = id === 'cfg' ? cfg : projs[id]; if (!corpo) { sujos.delete(id); marca(); return; }
  gravando[id] = 1; const v = corpo.alt; let ok = false;
  try { await db.doc(id === 'cfg' ? 'config/geral' : 'projetos/' + id).set(copia(corpo)); ok = true; if ((id === 'cfg' ? cfg : projs[id] || {}).alt === v) sujos.delete(id); marca(); }
  catch (e) { sinal(e && e.code === 'quota_exceeded' ? 'cheio' : 'espera'); }
  gravando[id] = 0; if (sujos.has(id)) agenda(id, ok ? 300 : 15000); else if (!sujos.size) sinal('ok');
}
function apaga(p) { delete projs[p.id]; guarda.tira('mpht:p:' + p.id); sujos.delete(p.id); mortos.add(p.id); marca(); enterra(); (p.med.fotos || []).forEach(f => { if (f.a && assets) assets.delete(f.a).catch(() => {}); fotoBd('delete', f.id); }); }
function enterra() { if (db && online) mortos.forEach(id => db.doc('projetos/' + id).delete().then(() => { mortos.delete(id); marca(); }).catch(() => {})); }
function carregaLocal() { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('mpht:p:')) { const p = guarda.ler(k); if (p && p.id) projs[p.id] = arruma(p); } } } catch {} const c = guarda.ler('mpht:cfg'); if (c) cfg = c; }
function chegou(snap) {
  const firme = !snap.metadata.fromCache, vistos = new Set(); let mudou = false, saiu = false;
  snap.docs.forEach(d => { const r = d.data(), id = d.id; vistos.add(id); if (mortos.has(id) || !r || !r.med) return; const l = projs[id]; if (l && (sujos.has(id) ? true : l.alt >= r.alt)) return; projs[id] = arruma(copia(r)); guarda.por('mpht:p:' + id, r); mudou = true; if (P && P.id === id) { P = projs[id]; hist = []; } });
  if (firme) {
    Object.keys(projs).forEach(id => { if (!vistos.has(id) && !sujos.has(id)) { delete projs[id]; guarda.tira('mpht:p:' + id); mudou = true; if (P && P.id === id) { P = null; tela = 'lista'; saiu = true; } } });
    if (!online) { online = true; sinal(sujos.size ? 'indo' : 'ok'); sujos.forEach(id => id !== 'cfg' && envia(id)); enterra(); fotosPendentes(); }
  }
  const at = document.activeElement; if (saiu || (mudou && !(at && /INPUT|TEXTAREA|SELECT/.test(at.tagName)))) desenha();
}
async function liga() {
  const c = window.claude; if (!c || !c.use) { sinal('aparelho'); return; }
  c.use('downloads').then(d => { downs = d; if (d && P && tela === 'proj') desenha(); }).catch(() => {});
  c.use('assets').then(a => { assets = a; fotosPendentes(); }).catch(() => {});
  db = await c.use('db').catch(() => null); if (!db) { sinal('aparelho'); return; }
  const caiu = () => { online = false; db = null; sinal('aparelho'); };
  db.collection('projetos').onSnapshot(chegou, caiu);
  db.doc('config/geral').onSnapshot(s => {
    if (s.metadata.fromCache) return; const r = s.exists ? copia(s.data()) : null;
    if (r && !sujos.has('cfg')) { if (r.alt > (cfg.alt || 0)) { cfg = r; guarda.por('mpht:cfg', cfg); } }
    else if (sujos.has('cfg') && !gravando.cfg && !liga.cfg) { if (r) { cfg.cat = { ...r.cat, ...cfg.cat }; cfg.mats = (r.mats || []).filter(m => !cfg.mats.some(x => x.id === m.id)).concat(cfg.mats); } online = true; envia('cfg'); }
    liga.cfg = 1;
  }, () => {});
}

/* ---------- fotos ---------- */
const urls = {};
function bd() { return new Promise((ok, no) => { const q = indexedDB.open('mpht', 1); q.onupgradeneeded = () => q.result.createObjectStore('fotos'); q.onsuccess = () => ok(q.result); q.onerror = no; }); }
async function fotoBd(op, id, blob) { try { const b = await bd(); return await new Promise((ok, no) => { const s = b.transaction('fotos', op === 'get' ? 'readonly' : 'readwrite').objectStore('fotos'), q = op === 'put' ? s.put(blob, id) : s[op](id); q.onsuccess = () => ok(q.result); q.onerror = no; }); } catch { return null; } }
async function urlFoto(f) { if (f.url) return f.url; if (urls[f.id]) return urls[f.id]; const b = await fotoBd('get', f.id); if (b) return urls[f.id] = URL.createObjectURL(b); if (f.a && window.MPHT) { const n = await MPHT.foto(f.a); if (!n) return ''; fotoBd('put', f.id, n); return urls[f.id] = URL.createObjectURL(n); } return f.a ? '/_blob/' + f.a : ''; }
function mostraFotos(raiz) { raiz.querySelectorAll('img[data-foto]').forEach(async i => { const f = P.med.fotos.find(x => x.id === i.dataset.foto); if (f) { const u = await urlFoto(f); if (u) i.src = u; else i.alt = 'Foto ainda não enviada pelo outro aparelho'; } }); }
// Safari antigo não gira a foto da câmera sozinho: lê a orientação gravada no JPG
async function orienta(file) {
  if (window.CSS && CSS.supports && CSS.supports('image-orientation', 'from-image')) return 1;
  try {
    const v = new DataView(await new Response(file.slice(0, 131072)).arrayBuffer()); if (v.getUint16(0) !== 0xFFD8) return 1;
    for (let p = 2; p < v.byteLength - 4;) { const m = v.getUint16(p), n = v.getUint16(p + 2); if (m === 0xFFE1 && v.getUint32(p + 4) === 0x45786966) { const t = p + 10, le = v.getUint16(t) === 0x4949, i = t + v.getUint32(t + 4, le), q = v.getUint16(i, le); for (let k = 0; k < q; k++) if (v.getUint16(i + 2 + k * 12, le) === 0x0112) return v.getUint16(i + 10 + k * 12, le); return 1; } if ((m & 0xFF00) !== 0xFF00) return 1; p += 2 + n; }
  } catch (e) {} return 1;
}
// Abre a imagem de dois jeitos: o endereço temporário falha em alguns Safaris antigos
const abreImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => im.naturalWidth ? ok(im) : no(new Error('imagem vazia')); im.onerror = () => no(new Error('formato não reconhecido')); im.src = src; });
async function reduz(file) {
  const u = URL.createObjectURL(file); let im;
  try { im = await abreImg(u); } catch (e) { im = await abreImg(await lerUrl(file)); }
  try {
    const o = await orienta(file);
    for (const lado of [1600, 1024]) { // se faltar memória, tenta uma imagem menor
      const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k), g = c.getContext('2d'); if (!g) continue;
      c.width = o > 4 ? h : w; c.height = o > 4 ? w : h; if (o === 3) g.transform(-1, 0, 0, -1, w, h); if (o === 6) g.transform(0, 1, -1, 0, h, 0); if (o === 8) g.transform(0, -1, 1, 0, 0, w); g.drawImage(im, 0, 0, w, h);
      const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .8)); c.width = c.height = 1; if (b && b.size > 500) return b;
    }
    return file.size < 8e6 ? file : null; // sem conseguir reduzir, guarda a original
  } finally { URL.revokeObjectURL(u); }
}
async function addFotos(files) {
  const p = P; let erro = '';
  for (const file of files) {
    let b = null; try { b = await reduz(file); if (!b) erro = 'imagem grande demais'; } catch (e) { erro = (e && e.message) || 'erro ao abrir'; }
    if (!b) continue;
    const f = { id: novoId(), a: null, l: p.med.fotos.length ? 'Fundo' : 'Geral', marcas: [], em: Date.now() }; urls[f.id] = URL.createObjectURL(b);
    if (await fotoBd('put', f.id, b) === null) { erro = 'o aparelho não deixou gravar a foto'; if (!(assets && online)) continue; }
    p.med.fotos.push(f); salva(p);
  }
  if (P === p) desenha(); if (erro) avisa(`A foto não foi anexada: ${erro}. Você pode continuar sem ela.`); fotosPendentes();
}
let subindo = false;
async function fotosPendentes() {
  if (!assets || !online || subindo) return; subindo = true;
  for (const p of Object.values(projs)) for (const f of p.med.fotos) if (!f.a) { const b = await fotoBd('get', f.id); if (!b) continue; try { const r = await assets.upload(b); const q = projs[p.id], g = q && q.med.fotos.find(x => x.id === f.id); if (g) { g.a = r.id; salva(q); } } catch (e) { avisa('Uma foto ainda não foi enviada. Ela continua salva neste aparelho.'); subindo = false; return; } }
  subindo = false;
}

/* ---------- componentes ---------- */
const campo = (rot, path, o = {}) => `<label class="c">${rot}<input id="f-${path.replace(/\./g, '-')}" data-b="${path}" data-t="${o.t || 'n'}" ${o.t === 's' ? '' : 'inputmode="decimal"'} autocomplete="off" value="${esc(o.t === 's' ? get(path) : mostra(get(path)))}" placeholder="${o.ph || ''}"></label>`;
const seg = (rot, path, ops, o = {}) => `<div><div class="pq leve" style="margin-bottom:4px">${rot}</div><div class="seg" role="group" aria-label="${esc(rot)}">${ops.map(([v, t]) => `<button data-set="${path}" data-v='${JSON.stringify(v)}' aria-pressed="${get(path) === v || (o.vazio && get(path) == null && v === null)}">${t}</button>`).join('')}</div></div>`;
const escolha = (rot, path, ops) => `<label class="c">${rot}<select id="f-${path.replace(/\./g, '-')}" data-b="${path}" data-t="j">${ops.map(([v, t]) => `<option value='${JSON.stringify(v)}' ${(get(path) ?? null) === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const cores = (rot, path, l) => { const at = l.find(m => m.id === get(path)) || l[0]; return `<div><div class="pq leve" style="margin-bottom:6px">${rot}: <b style="color:var(--ink)">${esc(at.n)}</b></div><div class="cores">${l.map(m => `<button data-set="${path}" data-v='${JSON.stringify(m.id)}' aria-pressed="${m.id === at.id}" title="${esc(m.n)}" aria-label="${esc(m.n)}" style="background:${corSeg(m.cor)}${m.veio ? ';background-image:repeating-linear-gradient(8deg,#0002 0 1px,#0000 1px 5px)' : ''}"></button>`).join('')}</div></div>`; };
const corSeg = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#999999';
const tick = (rot, path) => `<label class="k"><input type="checkbox" data-b="${path}" data-t="b" ${get(path) ? 'checked' : ''}>${rot}</label>`;

/* ---------- lista ---------- */
const desenhoVazio = `<svg viewBox="0 0 640 250" role="img" aria-label="Parede com a cruz do laser e um gabinete de banheiro"><rect x="20" y="10" width="600" height="222" fill="var(--sup)" stroke="none"/><path d="M20 226L620 238V250H20z" fill="var(--fio)" stroke="none"/><rect x="190" y="112" width="260" height="84" fill="#c8a679" stroke="none"/><rect x="184" y="104" width="272" height="9" fill="var(--ink)" stroke="none"/><rect x="225" y="84" width="96" height="20" rx="7" fill="var(--leve)" stroke="none"/><path d="M273 113v83M356 113v83M356 141h94M356 168h94" stroke="#0005" stroke-width="2"/><path d="M20 62H620M480 10V236" stroke="var(--laser)" stroke-width="2.5"/></svg>`;
const resumo = p => { if (!pronta(p)) return 'medição em rascunho'; const m = p.movs[0]; return !m ? 'pronto para montar' : p.movs.length > 1 ? `${p.movs.filter(x => x.kind !== 'vao').length} móveis` : `${mm(m.L)} × ${mm(m.A)} × ${mm(m.P)}`; };
const naNuvem = () => window.MPHT ? MPHT.ligada() : online;
const rodape = () => { const n = Object.keys(projs).length, b = guarda.ler('mpht:bk') || 0, velho = n && !naNuvem() && Date.now() - b > 6048e5;
  return `<div class="pil" style="margin-top:26px">${velho ? `<div class="alertas"><span>${b ? `Último backup em ${new Date(b).toLocaleDateString('pt-BR')}.` : 'Seus projetos estão só neste aparelho.'} Faça um backup para não correr o risco de perder.</span></div>` : ''}<div><button data-a="backup">Backup e sincronização</button></div>${window.MPHT ? `<p class="pq leve">Versão ${MPHT.versao}</p>` : ''}</div>`; };
const exemplos = `<div class="lin"><button data-ex="banheiro">Banheiro</button><button data-ex="cozinha">Cozinha em L</button><button data-ex="guarda">Guarda-roupa</button></div>`;
function telaLista() {
  const l = Object.values(projs).sort((a, b) => b.alt - a.alt);
  $('tela').innerHTML = l.length ? `<div class="lin sep"><h1>Projetos</h1><div class="lin"><button data-a="precos">Cadastro de preços</button><button class="pri" data-a="novo">Novo projeto</button></div></div><div style="margin-top:14px">${l.map(p => `<div class="proj"><button data-abre="${esc(p.id)}"><strong>${esc(p.nome)}</strong><span class="leve pq">${esc(p.cliente || 'Sem cliente')} · ${AMB[p.amb]} · ${resumo(p)}</span></button><button class="ico" data-menu="${esc(p.id)}" aria-label="Opções de ${esc(p.nome)}"><svg viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/></svg></button></div>`).join('')}</div><div class="pil sec"><h2>Exemplos prontos</h2>${exemplos}</div>${rodape()}`
    : `<div class="vazio">${desenhoVazio}<h1>Comece pela medição do ambiente</h1><p>Anote as distâncias a partir da cruz do laser, se quiser anexe uma foto, e monte banheiro, cozinha ou guarda-roupa em 3D. As peças, o corte e o custo saem do mesmo projeto.</p><div class="lin"><button class="pri" data-a="novo">Novo projeto</button><button class="txt" data-a="precos">Cadastro de preços</button></div><h2>Exemplos prontos</h2>${exemplos}${rodape()}</div>`;
}

/* ---------- medição ---------- */
function telaMedir() {
  const ws = M.paredes(P); if (!ws.includes(wM)) wM = 'A'; const m = medW(), fotos = P.med.fotos, cE = wM === 'B' || (wM === 'A' && ws.includes('C')), cD = wM === 'C' || (wM === 'A' && ws.includes('B')), ent = (k, i, r) => `<input id="m-${k}-${i}" data-b="med.${k}.${i}" data-t="n" inputmode="decimal" autocomplete="off" placeholder=" " aria-label="${r} ${i + 1}" value="${mostra(m[k][i])}">`, lin = (k, r) => m[k].map((_, i) => ent(k, i, r)).join('');
  $('tela').innerHTML = `<div class="pil"><div class="lin sep"><h1>Medição</h1><div style="width:210px">${seg('Pontos por lado', 'med.n', [[3, '3'], [5, '5']])}</div></div>
  ${ws.length > 1 ? `<div class="seg" role="group" aria-label="Parede">${ws.map(w => `<button data-parede="${w}" aria-pressed="${w === wM}">Parede ${M.PAREDE[w].toLowerCase()}${M.faltas({ ...P[M.CHMED[w]], fotos: [1] }).length ? '' : ' ✓'}</button>`).join('')}</div>` : ''}
  <p class="leve">Projete a cruz na parede ${ws.length > 1 ? M.PAREDE[wM].toLowerCase() + ', olhando de frente para ela' : 'do fundo'}. Meça em milímetros da linha vermelha até cada superfície, da esquerda para a direita e de cima para baixo.</p>
  <div class="quadro"><div class="h">${lin('teto', 'Até o teto, ponto')}</div><div class="v">${m.pe ? lin('esq', 'Até a parede esquerda, altura') : '<span class="livre">Lado livre</span>'}</div><svg id="dia"></svg><div class="v">${m.pd ? lin('dir', 'Até a parede direita, altura') : '<span class="livre">Lado livre</span>'}</div><div class="h">${lin('piso', 'Até o piso, ponto')}</div></div>
  <div class="lin">${cE ? '<span class="leve">À esquerda fica o canto com a outra parede.</span>' : tick('Tem parede à esquerda', 'med.pe')}${cD ? '<span class="leve">À direita fica o canto com a outra parede.</span>' : tick('Tem parede à direita', 'med.pd')}</div>
  <div id="res"></div>
  <h2>Fotos do espaço</h2><p class="leve">Opcional. Uma foto com a cruz do laser ligada ajuda a conferir as medidas depois.</p>
  <div class="fotos">${fotos.map(f => `<button class="foto" data-verfoto="${esc(f.id)}"><img data-foto="${esc(f.id)}" alt="Foto: ${esc(f.l)}"><span>${esc(f.l)}${f.marcas.length ? ` · ${f.marcas.length} ${f.marcas.length > 1 ? 'marcações' : 'marcação'}` : ''}</span></button>`).join('')}<label class="add">${fotos.length ? 'Adicionar foto' : 'Tirar ou anexar foto'}<input id="arq" type="file" accept="image/*" multiple></label></div>
  <h2>Pontos na parede</h2><p class="leve">Esgoto, água, registros e tomadas, medidos a partir da mesma cruz.</p>
  <div>${m.pts.map((q, i) => `<div class="pt">${escolha('Tipo', `med.pts.${i}.t`, Object.entries(M.PONTOS))}${campo('Observação', `med.pts.${i}.o`, { t: 's' })}<button class="ico perigo" data-tira="med.pts.${i}" aria-label="Remover ponto"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
   <div class="par">${campo('Da vertical', `med.pts.${i}.x`)}${escolha('&nbsp;', `med.pts.${i}.sx`, [['e', 'à esquerda'], ['d', 'à direita']])}</div><div class="par">${campo('Da horizontal', `med.pts.${i}.y`)}${escolha('&nbsp;', `med.pts.${i}.sy`, [['b', 'abaixo'], ['c', 'acima']])}</div></div>`).join('')}</div>
  <div><button data-a="ponto">Adicionar ponto</button></div>
  <div class="sec g2 duas"><div class="pil"><h2>Fundo</h2><p class="leve pq">Gire o laser até a linha correr paralela à parede e meça da linha até o fundo em 9 pontos. Mostra barriga e desaprumo.</p><div class="g3">${lin('fundo', 'Fundo, ponto')}</div></div>
  <div class="pil"><h2>Esquadro dos cantos</h2><p class="leve pq">Marque 600 mm na parede do fundo e 800 mm na lateral. Se a diagonal der 1.000 mm, o canto tem 90°.</p>
  ${[['pe', 'qe', 'Canto esquerdo'], ['pd', 'qd', 'Canto direito']].filter(c => m[c[0]]).map(([, k, r]) => `<div><h3 style="margin-bottom:6px">${r}</h3><div class="g3">${campo('Fundo', `med.${k}.a`)}${campo('Lateral', `med.${k}.b`)}${campo('Diagonal', `med.${k}.d`)}</div></div>`).join('')}</div></div>
  <label class="c sec">Observações (box, abertura da porta, rodapé)<textarea id="f-obs" rows="3" data-b="med.obs" data-t="s">${esc(m.obs)}</textarea></label><div id="fim"></div></div>`;
  mostraFotos($('tela')); saiMedir();
}
function saiMedir() {
  const m = medW(), v = M.vao(m, P.amb === 'banheiro' && P.movs[0] ? P.movs[0].P : 580), f = M.faltasProj(P), lado = (a, rot) => { const l = a.filter(num); if (l.length < 2 || M.faixa(a) === 0) return ''; const i = a.indexOf(Math.min(...l)); return rot[i === 0 ? 0 : i === a.length - 1 ? 2 : 1]; };
  $('res').innerHTML = `<div class="res"><div><b>${m.pe && m.pd ? mm(v.largura && Math.floor(v.largura)) : 'Livre'}</b><span>largura útil${v.pE + v.pD > .5 ? `, já com ${md(v.pE + v.pD)} de perda no esquadro` : ''}</span></div><div><b>${mm(v.altura)}</b><span>altura útil</span></div>
  <div><b>${md(v.dPiso)}</b><span>desnível do piso${lado(m.piso, [', mais alto à esquerda', ', mais alto no meio', ', mais alto à direita'])}</span></div><div><b>${md(v.dTeto)}</b><span>variação do teto</span></div>
  ${m.pe ? `<div><b>${md(v.dE)}</b><span>desaprumo à esquerda${v.angE ? `, canto com ${md(v.angE)}°` : ''}</span></div>` : ''}${m.pd ? `<div><b>${md(v.dD)}</b><span>desaprumo à direita${v.angD ? `, canto com ${md(v.angD)}°` : ''}</span></div>` : ''}${m.fundo.some(num) ? `<div><b>${md(v.dFundo)}</b><span>ondulação do fundo</span></div>` : ''}</div>`;
  $('fim').innerHTML = pronta(P) ? `<div class="lin"><strong style="color:var(--ok)">Medição concluída</strong><button class="pri" data-aba="montar">Montar o móvel</button></div>` : `${f.length ? `<div class="alertas"><strong>Falta para concluir</strong>${f.map(x => `<span>${x}</span>`).join('')}</div>` : ''}<p style="margin-top:12px"><button class="pri" data-a="concluir">Concluir medição</button></p>`;
  diagrama(v);
}
function diagrama(v) {
  const s = $('dia'), W = s.clientWidth, H = s.clientHeight, m = medW(); if (!W || !H) return; s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  // forma ampliada: cada parede entorta conforme o desvio em relação ao ponto mais próximo
  const des = a => { const l = a.filter(num), b = l.length ? Math.min(...l) : 0, mx = Math.max(1, M.faixa(a)); return a.map(x => num(x) ? (x - b) / Math.max(mx, 8) * 16 : 0); }, n = m.n, px = i => W * (i + .5) / n, py = i => H * (i + .5) / n, g = 22;
  const t = des(m.teto).map((d, i) => [px(i), g - d]), p = des(m.piso).map((d, i) => [px(i), H - g + d]), e = m.pe ? des(m.esq).map((d, i) => [g - d, py(i)]) : [[0, 0], [0, H]], d = m.pd ? des(m.dir).map((q, i) => [W - g + q, py(i)]) : [[W, 0], [W, H]];
  const qn = (a, b) => [a[0], b[1]], u = a => a[a.length - 1];
  const pol = [qn(e[0], t[0]), ...t, qn(d[0], u(t)), ...d, qn(u(d), u(p)), ...p.slice().reverse(), qn(u(e), p[0]), ...e.slice().reverse()].map(q => q.map(Math.round).join()).join(' ');
  const cx = v.xE !== null && v.xD !== null ? g + (W - 2 * g) * -v.xE / (v.xD - v.xE) : W / 2, cy = v.tetoY && v.pisoY ? g + (H - 2 * g) * v.tetoY / (v.tetoY - v.pisoY) : H / 2;
  const ex = v.xE !== null && v.xD !== null ? (W - 2 * g) / (v.xD - v.xE) : (W - 2 * g) / 2400, ey = v.altura ? (H - 2 * g) / v.altura : (H - 2 * g) / 2500;
  s.innerHTML = `<polygon points="${pol}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>${m.pts.filter(q => num(q.x) && num(q.y)).map(q => { const x = cx + (q.sx === 'e' ? -1 : 1) * q.x * ex, y = cy + (q.sy === 'b' ? 1 : -1) * q.y * ey; return `<circle cx="${x}" cy="${y}" r="6" fill="var(--ink)" stroke="none"/><text x="${x}" y="${y + (q.t === 'esgoto' ? 22 : -11)}" text-anchor="middle" font-size="14" fill="var(--ink)" stroke="none">${M.PONTOS[q.t] || ''}</text>`; }).join('')}
  <path d="M0 ${cy}H${W}M${cx} 0V${H}" stroke="var(--laser)" stroke-width="2"/>${M.faixa(m.piso) + M.faixa(m.teto) + M.faixa(m.esq) + M.faixa(m.dir) ? `<text x="${g + 10}" y="${g + 22}" font-size="13" fill="var(--leve)" stroke="none">Distorções ampliadas</text>` : ''}`;
}

/* ---------- móvel ---------- */
const trava = () => `<div class="pil" style="max-width:560px"><h1>Conclua a medição primeiro</h1><p>O móvel é montado a partir do vão medido.</p>${M.faltasProj(P).length ? `<div class="alertas">${M.faltasProj(P).map(x => `<span>${x}</span>`).join('')}</div>` : ''}<div><button class="pri" data-aba="medir">Ir para a medição</button></div></div>`;
function recalc() { R = M.montagem(P, mats()); return R; }
function ultimaMont() { if (cena) { cena.selecionar(iM); cena.montar(R, P, mats()); cena.realcar(apr ? null : chave()); } }
const ultimaSel = () => { if (cena) { cena.selecionar(iM); cena.realcar(apr ? null : chave()); } };
function telaMontar() {
  if (!cena && window.THREE && THREE.OrbitControls) try { cena = criarCena($('cena'), s => { if (apr) return; iM = s[0]; sel = [s[1], s[2]]; painel(); ultimaSel(); }); } catch (e) { cena = null; }
  if (!cena) $('cena').innerHTML = '<p style="padding:20px;color:#17191b">O 3D não abriu neste aparelho. Verifique a internet e recarregue; o restante do projeto continua funcionando.</p>';
  recalc(); painel(); if (cena) { cena.tam(); ultimaMont(); }
}
const corPrinc = () => (P.movs.find(m => m.kind !== 'vao') || {}).corF;
function barra() {
  $('barra3d').innerHTML = `<button data-3="abre" aria-pressed="${!!cena && cena.aberto()}">Abrir<span class="lg"> portas</span></button><button data-3="tampo" aria-pressed="${comTampo}" title="Mostrar ou esconder o tampo">Tampo</button><button data-3="cotas" aria-pressed="${cotas > 0}">Medidas<span class="lg">${['', ': gerais', ': todas'][cotas]}</span></button><button data-3="centro">Centralizar</button><button data-3="apr">${apr ? 'Sair da apresentação' : 'Apresentar'}</button>`;
  const a = $('apresenta'); a.hidden = !apr; document.body.classList.toggle('apr', apr);
  if (apr) a.innerHTML = `<div class="lin sep"><div class="cores">${mats().map(m => `<button data-cor="${esc(m.id)}" aria-pressed="${corPrinc() === m.id}" title="${esc(m.n)}" aria-label="${esc(m.n)}" style="background:${corSeg(m.cor)}${m.veio ? ';background-image:repeating-linear-gradient(8deg,#0002 0 1px,#0000 1px 5px)' : ''}"></button>`).join('')}</div>${downs ? '<button data-3="foto">Salvar imagem</button>' : ''}</div><p class="pq" style="margin-top:8px">${esc(matDe(corPrinc()).n)}. Cor aproximada: confirme com a amostra do MDF.</p>`;
}
/* Montagem inicial de cozinha e guarda-roupa */
function telaGerar() {
  const g = P.amb === 'guarda', ws = M.paredes(P), tem = P.movs.length;
  $('tela').innerHTML = `<div class="pil" style="max-width:640px"><h1>${tem ? 'Refazer a montagem' : g ? 'Montar o guarda-roupa' : 'Montar a cozinha'}</h1><p>O app divide as paredes em módulos a partir da medição. Depois você muda, troca e acrescenta cada móvel.</p>${tem ? '<div class="alertas"><span>Os móveis atuais deste projeto serão trocados. Se mudar de ideia, use o botão de desfazer.</span></div>' : ''}
  ${ws.map(w => { const l = M.limites({ ...P, movs: [] }, w).v.largura; return `<label class="c">Quanto usar${ws.length > 1 ? ' da parede ' + M.PAREDE[w].toLowerCase() : ' da parede'} (mm)<input id="gc-${w}" data-b="ger.comp.${w}" data-t="n" inputmode="decimal" autocomplete="off" value="${mostra(P.ger.comp[w])}" placeholder="${l === null ? 'Lado livre: informe o comprimento' : 'Parede inteira: ' + mm(Math.floor(l))}"></label>`; }).join('')}
  ${g ? seg('Portas', 'ger.portas', [['abrir', 'De abrir'], ['correr', 'De correr']]) + tick('Maleiro em módulo separado', 'ger.male') : `${seg('Fogão', 'ger.fogao', [['cook', 'Cooktop no tampo'], ['piso', 'Fogão de piso']])}<div>${tick('Espaço para geladeira', 'ger.geladeira')}${tick('Torre com forno e micro-ondas', 'ger.torre')}${tick('Armários suspensos (aéreos)', 'ger.aereo')}${tick('Lava-louças ao lado da pia', 'ger.lava')}</div>`}
  ${cores('Cor das portas', 'ger.corF', mats())}<div id="ger-e"></div><div class="lin"><button class="pri" data-a="gerar">${tem ? 'Trocar pelos novos' : 'Montar'}</button>${tem ? '<button data-aba="montar">Cancelar</button>' : ''}</div></div>`;
}
const ITG = { aberto: 'Vão com prateleiras', cabide: 'Cabideiro', gavi: 'Gavetas internas', nicho: 'Nicho' };
const itensDe = m => m.kind === 'guarda' ? ITG : { ...ITENS, ...(m.kind === 'aereo' || m.kind === 'male' ? { basc: 'Porta basculante' } : {}), ...(m.kind === 'torre' ? { forno: 'Vão do forno', micro: 'Vão do micro-ondas' } : {}), ...(m.kind === 'base' || m.kind === 'aereo' ? { cega: 'Frente cega (canto)' } : {}) };
Object.assign(CURTO, { aberto: 'Vão', cabide: 'Cabide', gavi: 'Gavetas', forno: 'Forno', micro: 'Micro', basc: 'Bascul.', cega: 'Cega' });
const item = (t, h, x) => ({ t, h: h || null, prat: 0, ...x }), col = (w, ...i) => ({ w, itens: i });
const modelosDe = k => k === 'gab' ? MODELOS : k === 'male' ? { 'Uma coluna, duas portas': () => [col(null, item('porta2'))], 'Duas colunas': () => [col(null, item('porta2')), col(null, item('porta2'))], Basculantes: () => [col(null, item('basc')), col(null, item('basc'))] } : k === 'base' ? { 'Duas portas': () => [col(null, item('porta2', null, { prat: 1 }))], 'Três gavetas': M.gaveteiro, 'Dois gavetões': () => [col(null, item('gaveta'), item('gaveta'))], 'Gaveta e portas': () => [col(null, item('gaveta', 160), item('porta2', null, { prat: 1 }))], 'Canto cego à direita': () => [col(null, item('portaE', null, { prat: 1 })), col(608, item('cega'))], 'Canto cego à esquerda': () => [col(608, item('cega')), col(null, item('portaD', null, { prat: 1 }))] }
  : k === 'aereo' ? { 'Duas portas': () => [col(null, item('porta2', null, { prat: 1 }))], Basculante: () => [col(null, item('basc'))], 'Portas e nicho': () => [col(null, item('porta2', null, { prat: 1 }), item('nicho', 250))], 'Canto cego à direita': () => [col(null, item('portaE', null, { prat: 1 })), col(378, item('cega'))], 'Canto cego à esquerda': () => [col(378, item('cega')), col(null, item('portaD', null, { prat: 1 }))] }
  : k === 'torre' ? { 'Forno e micro-ondas': () => M.padrao('torre').cols, Despensa: () => [col(null, item('porta2', 900, { prat: 2 }), item('porta2', null, { prat: 3 }))], 'Só forno': () => [col(null, item('porta2', 700, { prat: 1 }), item('forno', 600), item('gaveta'), item('gaveta'))] }
  : { 'Cabideiro alto': () => M.interior(2, mv().portas === 'correr' ? 'nenhuma' : 'porta2').map(c => ({ ...c, itens: [item('aberto', 350), item('cabide')] })), 'Duas colunas': () => M.interior(2, mv().portas === 'correr' ? 'nenhuma' : 'porta2'), 'Três colunas': () => M.interior(3, mv().portas === 'correr' ? 'nenhuma' : 'porta2') };
const TRI = [['auto', 'Automático'], [true, 'Com painel'], [false, 'Sem painel']];
function seletor() { // móveis por parede, na ordem em que aparecem
  if (P.amb === 'banheiro' && P.movs.length === 1) return `<div><button data-a="unmais">Adicionar outro móvel</button></div>`;
  const ws = R.ws, fila = (l, n) => l.length ? `<div class="fila" aria-label="${n}">${l.sort((a, b) => a.x - b.x).map(u => `<button data-un="${u.i}" aria-pressed="${u.i === iM}">${esc(u.nome)}<small>${mm(u.L)}</small></button>`).join('')}</div>` : '';
  return `<div class="mods">${ws.map(w => `${ws.length > 1 ? `<div class="pq leve">Parede ${M.PAREDE[w].toLowerCase()}</div>` : ''}${fila(R.us.filter(u => u.par === w && u.alto), 'Aéreos')}${fila(R.us.filter(u => u.par === w && !u.alto), 'No piso')}`).join('')}</div>
  <div class="lin"><button data-a="unmais">Adicionar</button><button data-a="undup">Duplicar</button><button data-a="unesq" aria-label="Mover para a esquerda">←</button><button data-a="undir" aria-label="Mover para a direita">→</button><button class="perigo" data-a="untira" ${P.movs.length > 1 ? '' : 'disabled'}>Remover</button></div>`;
}
function painel() {
  const m = mv(), u = R.us[iM], r = u.r, ws = R.ws, varios = P.movs.length > 1, sc = $('painel').scrollTop, ab = [...$('painel').querySelectorAll('details')].filter(d => d.open).map(d => d.id), dt = (id, t, c) => `<details id="${id}" ${ab.includes(id) ? 'open' : ''}><summary>${t}</summary><div>${c}</div></details>`;
  const onde = `${ws.length > 1 ? escolha('Parede', 'mov.par', ws.map(w => [w, M.PAREDE[w]])) : ''}${campo('Espaço antes deste móvel', 'mov.antes')}`, refz = P.amb === 'banheiro' ? '' : '<p><button class="txt" data-a="refazer">Refazer a montagem inteira</button></p>';
  if (m.kind === 'vao') {
    $('painel').innerHTML = `<div class="pil"><div id="alertas"></div>${seletor()}<h2>${esc(u.nome)}</h2>${escolha('Para', 'mov.vao', Object.entries(M.VAOS).map(([k, v]) => [k, v[0]]))}<div class="g2">${campo('Largura do espaço', 'mov.L')}${campo('Profundidade', 'mov.P')}</div><p class="pq leve">Confira a largura no manual do aparelho, com a folga de ventilação.</p>${onde}${refz}</div>`;
    $('painel').scrollTop = sc; alertas(); barra(); return;
  }
  if (!m.cols[sel[0]]) sel = [0, 0]; if (!m.cols[sel[0]].itens[sel[1]]) sel[1] = 0; const [i, j] = sel, it = m.cols[i].itens[j], pi = `mov.cols.${i}.itens.${j}`, px = it.pux || m.pux.t, gd = m.kind === 'guarda', gab = m.kind === 'gab', porta = /porta|basc/.test(it.t), vl = r.vao.largura, usaPux = t => m.pux.t === t || px === t, mds = modelosDe(m.kind);
  $('painel').innerHTML = `<div class="pil"><div id="alertas"></div>${seletor()}${varios ? `<h2>${esc(u.nome)}</h2>` : ''}
  ${m.kind === 'male' ? `${campo('Altura do maleiro', 'mov.A')}<p class="pq leve">Largura (${mm(m.L)}) e profundidade (${mm(m.P)}) acompanham o módulo de baixo. Altura do conjunto, com os pés: ${mm(r.yBase + m.A)} mm.</p><div><button data-a="juntamal">Juntar ao módulo de baixo</button></div>` : `<div class="g3">${campo('Largura', 'mov.L')}${campo('Altura', 'mov.A')}${campo('Profund.', 'mov.P')}</div>`}
  <p class="pq leve" ${m.kind === 'male' ? 'hidden' : ''}>${gab && vl !== null ? `Vão útil: ${mm(Math.floor(vl))} mm. ` : ''}Largura e altura são totais${r.ext ? ', com os painéis externos' : ''}${gab || m.kind === 'base' ? `${r.ext ? ' e' : ','} sem o tampo${gab ? '' : ' e sem os pés'}` : m.kind === 'aereo' ? '' : ', sem os pés'}.${gab && vl !== null && !varios ? ' <button class="txt" data-a="encher" style="min-height:0;padding:0">Preencher de parede a parede</button>' : ''}</p>
  ${gd ? `<h3>Módulos</h3><div class="lin">${P.movs.some(q => q.kind === 'male' && q.sobre === m.id) ? '<button data-a="juntamal">Juntar o maleiro</button>' : '<button data-a="maleiro">Separar o maleiro</button>'}${m.cols.length > 1 ? '<button data-a="partir">Dividir em dois lado a lado</button>' : ''}</div><p class="pq leve">Cada módulo vira uma caixa própria, com suas peças e seu desenho.</p>` : ''}
  ${gd ? seg('Portas', 'mov.portas', [['abrir', 'De abrir'], ['correr', 'De correr']]) + (m.portas === 'correr' ? seg('Folhas', 'mov.folhas', [[2, '2'], [3, '3'], [4, '4']]) : '') : ''}
  ${m.kind === 'base' ? `<div>${seg('Pia neste balcão', 'mov.cuba.t', [['nenhuma', 'Não'], ['embutida', 'Cuba embutida']])}${tick('Cooktop em cima deste balcão', 'mov.cook')}</div>` : ''}
  <h3>${gd ? 'Divisão interna' : 'Divisão do móvel'}</h3>
  <div class="elev" ${m.A > 1200 ? 'style="height:260px"' : ''}>${r.cols.map((c, a) => `<div style="flex:${c.w} 1 0">${c.c.itens.map((q, b) => `<button data-item="${a}-${b}" aria-pressed="${a === i && b === j}" style="flex:${num(q.h) ? q.h : Math.max(150, m.A / 5)} 1 0">${CURTO[q.t]}</button>`).join('')}</div>`).join('')}</div>
  <div class="lin"><button data-a="colmais">${gd ? 'Nova coluna ao lado' : 'Novo módulo ao lado'}</button><button data-a="itmais">Dividir na altura</button></div>
  <h3>Item selecionado: ${gd ? 'coluna' : 'módulo'} ${i + 1}, ${CURTO[it.t].toLowerCase()} ${m.cols[i].itens.length > 1 ? `${j + 1} de cima` : ''}</h3>
  ${gd && m.portas !== 'correr' ? escolha('Porta desta coluna', `mov.cols.${i}.porta`, [['porta2', 'Duas portas'], ['portaE', 'Uma, abre à esquerda'], ['portaD', 'Uma, abre à direita'], ['nenhuma', 'Sem porta']]) : ''}
  ${escolha('Tipo', pi + '.t', Object.entries(itensDe(m)))}
  <div class="g2">${campo(gd ? 'Largura da coluna' : 'Largura do módulo', `mov.cols.${i}.w`, { ph: 'Auto: ' + Math.round(r.cols[i].w) })}${campo('Altura do item', pi + '.h', { ph: 'Automática' })}</div>
  ${/porta|nicho|aberto/.test(it.t) ? seg('Prateleiras', pi + '.prat', (it.t === 'aberto' ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3]).map(n => [n, String(n)])) : ''}${/porta|nicho|aberto/.test(it.t) && it.prat ? `${campo('Profundidade das prateleiras', pi + '.pp', { ph: `Automática: ${it.t === 'nicho' ? Math.round(r.pc - 21) : r.pMax}` })}${num(it.pp) ? '<div><button data-a="pptodas">Usar em todas as prateleiras deste móvel</button></div>' : ''}` : ''}${it.t === 'gavi' ? seg('Quantas gavetas', pi + '.q', [1, 2, 3, 4, 5].map(n => [n, String(n)])) : ''}
  ${/^porta/.test(it.t) && j < m.cols[i].itens.length - 1 ? `<label class="k"><input type="checkbox" id="f-pb" data-b="${pi}.pb" data-t="b" ${it.pb !== false ? 'checked' : ''}>Prateleira fixa embaixo ${it.t === 'porta2' ? 'das portas' : 'da porta'}</label>` : ''}
  ${porta || it.t === 'gaveta' ? escolha('Puxador deste item', pi + '.pux', [[null, `Padrão (${M.PUX[m.pux.t]})`], ...Object.entries(M.PUX)]) : ''}
  ${/gaveta|gavi/.test(it.t) ? `<div class="g2">${escolha('Corrediça', pi + '.cor', [[null, 'Padrão do móvel'], ['rol', 'Roldana'], ['tel', 'Telescópica'], ['ocu', 'Oculta']])}${it.t === 'gaveta' ? escolha('Recorte em U do sifão', pi + '.u', [[null, 'Automático'], ['s', 'Sim'], ['n', 'Não']]) : ''}</div>` : ''}
  ${porta || /gaveta|gavi/.test(it.t) ? escolha('Amortecedor', pi + '.am', [[null, 'Padrão do móvel'], ['s', 'Com amortecedor'], ['n', 'Sem amortecedor']]) : ''}
  <div class="lin"><button data-a="itsobe" ${j ? '' : 'disabled'}>Mover para cima</button><button class="perigo" data-a="ittira" ${m.cols.length + m.cols[i].itens.length > 2 ? '' : 'disabled'}>Remover item</button></div>
  <div>${dt('d-mod', 'Modelos prontos', `<div class="lin">${Object.keys(mds).map(k => `<button data-modelo="${k}">${k}</button>`).join('')}</div>`)}
  ${varios ? `<div style="padding:14px 0;border-top:1px solid var(--fio)">${seg('Cores, puxadores e ferragens abaixo valem para', '_alvo', [['todos', 'Todos'], ['tipo', 'Iguais a este'], ['este', 'Só este']]).replace(/data-set="_alvo"/g, 'data-alvo="1"')}</div>` : ''}
  ${dt('d-cor', 'Cores e acabamento', seg('Sistema de montagem', 'mov.sis', [['ext', 'Caixa interna + painéis'], ['uma', 'Caixa sem painéis']]) + cores(r.ext ? 'Portas, frentes e painéis externos' : 'Frentes', 'mov.corF', mats()) + (r.ext ? cores('Interior: caixa, prateleiras e gavetas', 'mov.corI', mats()) + `<div><div class="pq leve">Painéis externos de ${m.ef} mm</div>${gab ? tick('Lateral esquerda', 'mov.painE') + tick('Lateral direita', 'mov.painD') : `<div class="g2">${escolha('Lateral esquerda', 'mov.painE', TRI)}${escolha('Lateral direita', 'mov.painD', TRI)}</div><p class="pq leve">No automático, o painel entra só no lado que fica à vista.</p>`}${gab || m.kind === 'aereo' ? tick('Parte de baixo', 'mov.painB') : ''}</div>` : cores('Caixa', 'mov.corC', mats())) + (matDe(m.corF).veio ? seg('Sentido do veio nas frentes', 'mov.veioF', [['h', 'Horizontal'], ['v', 'Vertical']]) : '') + cores('Fundo de 6 mm', 'mov.corB', mats()) + `<div><button data-a="novacor">Cadastrar outra cor</button></div><p class="pq leve">Cada cor e espessura diferente pede pelo menos uma chapa. Peças com mais de 1.815 mm de altura saem sempre com o veio na vertical, por causa do tamanho da chapa.</p>`)}
  ${dt('d-pux', 'Puxadores, folga e bandeira', seg('Padrão do móvel', 'mov.pux.t', Object.entries(M.PUX)) + (usaPux('sob') ? escolha('Distância entre furos', 'mov.pux.mod', [96, 128, 160, 192, 256, 320].map(v => [v, v + ' mm'])) + seg('Posição nas gavetas', 'mov.pux.pos', [['topo', 'Perto do topo'], ['centro', 'No centro']]) : '') + (usaPux('c45') ? campo(m.kind === 'aereo' ? 'Quanto a porta desce abaixo da caixa' : 'Vão para os dedos, até o tampo', 'mov.pux.vao') + (gd || m.kind === 'torre' ? '<p class="pq leve">Porta alta não tem corte 45°: o app usa fecho-toque nela.</p>' : '') : '') + (usaPux('perf') ? campo('Desconto do perfil na frente (veja o catálogo)', 'mov.pux.desc') : '') + (gab || m.kind === 'base' ? (m.pux.t !== 'c45' ? campo('Folga entre a porta e o tampo', 'mov.ft') : '') + tick('Bandeira atrás das portas', 'mov.band') + '<p class="pq leve">Régua na cor das frentes, atrás do topo da porta. Fecha o vão e serve de batente. Nas gavetas, entra quando o vão deixaria ver o interior.</p>' : '') + seg('Cor do metal', 'mov.pux.cor', [['preto', 'Preto'], ['inox', 'Inox'], ['dourado', 'Dourado']]))}
  ${dt('d-fer', 'Dobradiças e corrediças', seg('Corrediça padrão', 'mov.cor', [['rol', 'Roldana'], ['tel', 'Telescópica'], ['ocu', 'Oculta']]) + seg('Amortecedor', 'mov.am', [[1, 'Com'], [0, 'Sem']]) + seg('Portas e frentes', 'mov.frente', [['sobre', 'Por fora da caixa'], ['emb', 'Embutidas']]) + `<p class="pq leve">A dobradiça é escolhida pela posição: reta na lateral, curva na divisória e supercurva na frente embutida. Neste móvel: ${esc(r.hw.filter(h => /^(dob|cor|pistao|trilho)/.test(h.k)).map(h => `${md(h.q)} ${h.n.replace(/^./, c => c.toLowerCase())}`).join('; ') || 'nenhuma')}.</p>`)}
  ${gab || m.kind === 'base' ? dt('d-cub', 'Cuba e tampo', (gab ? escolha('Tipo de cuba', 'mov.cuba.t', [['apoio', 'De apoio'], ['embutida', 'Embutida'], ['semi', 'Semiencaixe'], ['esculpida', 'Esculpida no tampo'], ['nenhuma', 'Sem cuba']]) : '') + (m.cuba.t !== 'nenhuma' ? escolha('Posição da cuba', 'mov.cuba.col', [[-1, 'Centro do móvel'], ...m.cols.map((_, a) => [a, `Centro do módulo ${a + 1}`]), [-2, 'Digitar a medida']]) + (m.cuba.col === -2 ? `<div class="g2">${campo('Da lateral esquerda ao centro da cuba', 'mov.cuba.mx')}${campo('Da parede ao centro da cuba', 'mov.cuba.mz')}</div><p class="pq leve">Medidas em milímetros. O lado esquerdo é o de quem olha o móvel de frente, já contando o painel externo.</p>` : '') + `<div class="g3">${campo('Largura', 'mov.cuba.l')}${campo('Profund.', 'mov.cuba.p')}${campo('Altura', 'mov.cuba.h')}</div>` : '') + cores('Tampo', 'mov.tampo.cor', M.TAMPOS) + `<div class="g3">${campo('Espessura', 'mov.tampo.e')}${campo('Sobra frente', 'mov.tampo.bf')}${campo('Sobra lados', 'mov.tampo.bal')}</div>` + campo('Largura do recorte em U', 'mov.uw')) : ''}
  ${dt('d-ins', 'Posição e instalação', (gab ? seg('Montagem', 'mov.mont', [['susp', 'Suspenso'], ['pes', 'Com pés']]) + (m.mont === 'susp' ? campo('Altura final do tampo, a partir do ponto mais alto do piso', 'mov.topo') : campo('Altura dos pés', 'mov.pe')) + (varios ? onde : seg('Posição no vão', 'mov.pos', [['esq', 'Esquerda'], ['centro', 'Centro'], ['dir', 'Direita']]) + (m.pos !== 'centro' ? campo('Distância da parede', 'mov.dist') : '')) : (m.kind === 'male' ? '' : m.kind === 'aereo' ? campo('Altura do piso até a base do armário', 'mov.y') : campo('Altura dos pés e do rodapé', 'mov.pe')) + (m.kind === 'male' ? '' : onde)) + `<div>${r.folE !== null ? tick('Fechamento na esquerda', 'mov.fechE') : ''}${r.folD !== null ? tick('Fechamento na direita', 'mov.fechD') : ''}</div><p class="pq leve">Distância até a parede: ${r.folE === null ? 'livre' : md(r.folE) + ' mm'} à esquerda e ${r.folD === null ? 'livre' : md(r.folD) + ' mm'} à direita.</p>` + (ws.length > 1 ? campo('Folga no canto entre as paredes', 'canto') : ''))}
  ${dt('d-esp', 'Espessuras e folgas', `<div class="g3">${escolha('Caixa', 'mov.ec', [[15, '15 mm'], [18, '18 mm']])}${escolha('Frentes', 'mov.ef', [[15, '15 mm'], [18, '18 mm'], [25, '25 mm']])}${campo('Entre frentes', 'mov.folga')}</div>`)}</div>${refz}</div>`;
  $('painel').querySelectorAll('[data-alvo]').forEach(b => b.setAttribute('aria-pressed', JSON.parse(b.dataset.v) === alvo)); const f = $('painel').querySelector('.fila [aria-pressed=true]'); if (f) f.parentNode.scrollLeft = f.offsetLeft - 60;
  $('painel').scrollTop = sc; alertas(); barra();
}
function alertas() { const a = $('alertas'); if (!a) return; const l = R.avisos.map(x => x.sel || P.movs.length > 1 ? `<button data-un="${x.u}" data-item="${(x.sel || [0, 0]).join('-')}">${esc(x.t)}</button>` : `<span>${esc(x.t)}</span>`), d = R.dicas.filter(x => x.u === iM); a.innerHTML = (l.length ? `<div class="alertas">${l.slice(0, 5).join('')}${l.length > 5 ? `<span>E mais ${l.length - 5}.</span>` : ''}</div>` : '') + (d.length ? `<p class="pq leve" style="margin-top:8px">${d.map(x => esc(x.t)).join(' ')}</p>` : ''); }

/* ---------- peças e plano de corte ---------- */
const ladosSvg = f => `<svg viewBox="0 0 46 34"><rect x="8" y="7" width="30" height="20" stroke="var(--fio)" stroke-width="1.5" fill="var(--sup)"/>${[['M8 7H38', 0], ['M8 27H38', 1], ['M8 7V27', 2], ['M38 7V27', 3]].map(([d, i]) => f[i] ? `<path d="${d}" stroke="var(--laser)" stroke-width="3.5"/>` : '').join('')}</svg>`;
const nomeF = f => { const c = f[0] + f[1], l = f[2] + f[3]; return !c && !l ? 'sem fita' : [c && `${c} no comprimento`, l && `${l} na largura`].filter(Boolean).join(', '); };
function svgChapa(ch, g) {
  const C = M.CHAPA, t = C.refilo;
  return `<svg viewBox="0 0 ${C.c} ${C.l}" role="img" aria-label="Chapa com ${ch.pos.length} peças"><rect width="${C.c}" height="${C.l}" fill="var(--fio,#ccc)" stroke="none"/>${ch.pos.map(q => { const p = q.w * q.h > 0, fs = Math.min(64, q.h * .42, q.w / 4.6), v = q.h > q.w * 1.5 && q.w < 210, f2 = v ? Math.min(64, q.w * .42, q.h / 4.6) : fs, cx = t + q.x + q.w / 2, cy = t + q.y + q.h / 2, dim = `${Math.round(q.w)}×${Math.round(q.h)}`, duas = (v ? q.w : q.h) > f2 * 2.6; return p ? `<rect x="${t + q.x}" y="${t + q.y}" width="${q.w}" height="${q.h}" fill="${corSeg(g.mat.cor)}" stroke="#111" stroke-width="4"/><g transform="translate(${cx} ${cy})${v ? ' rotate(-90)' : ''}" fill="${claro(g.mat.cor) ? '#111' : '#fff'}" stroke="none" font-family="Barlow,sans-serif" font-weight="600" text-anchor="middle" font-size="${f2}">${duas ? `<text y="${-f2 * .15}">${q.it.num}</text><text y="${f2 * .95}" font-size="${f2 * .85}">${dim}</text>` : `<text y="${f2 * .35}">${q.it.num}</text>`}</g>` : ''; }).join('')}</svg>`;
}
const claro = c => { const n = parseInt(corSeg(c).slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 125; };
const tabPecas = (r, edita) => `<table class="cel"><thead><tr><th>Nº</th><th>Peça</th><th class="n">Compr. × larg.</th><th class="n">Qtd.</th><th>Fita</th></tr></thead><tbody>${r.pecas.map((q, i) => `<tr><td>${q.num}</td><td>${esc(q.n)}<div class="pq leve">MDF ${esc(matDe(q.mat).n)} ${q.e} mm${q.fm !== q.mat && q.fita.some(Boolean) ? `, fita ${esc(matDe(q.fm).n)}` : ''}${q.nota ? '. ' + esc(q.nota) : ''}${q.onde && q.onde.length ? `. <b>${esc(q.onde.join(', '))}</b>` : ''}</div></td><td class="n">${md(q.c)} × ${md(q.l)}</td><td class="n">${q.q}</td><td>${edita ? `<button class="lados" data-fita="${i}" aria-label="Fita: ${nomeF(q.fita)}. Tocar para mudar">${ladosSvg(q.fita)}</button>` : nomeF(q.fita)}</td></tr>`).join('')}</tbody></table>`;
const juntaFuros = r => { const g = {}; r.furos.forEach(f => { const k = f.n + '|' + f.t; (g[k] = g[k] || { ...f, v: 0 }).v++; }); return Object.values(g); };
const planoTxt = g => `${g.chapas.length} ${g.chapas.length === 1 ? 'chapa' : 'chapas'}, ${Math.round(g.uso * 100)}% aproveitado`;
/* Desenho técnico do móvel: frentes e interior, com todas as cotas */
function desenhoTec(u) {
  const r = u.r, L = r.L, A = r.A, f = Math.max(26, Math.min(70, Math.max(L, A) / 26)), t = v => String(Math.round(v)), mg = f * 4.2, Y = y => A - y, ink = 'var(--ink,#111)', las = 'var(--laser,#d8261c)', le = 'var(--leve,#555)', sup = 'var(--sup,#fff)';
  const ret = (x, y, w, h, x2 = '') => `<rect x="${x}" y="${Y(y + h)}" width="${w}" height="${h}" fill="${sup}" stroke="${ink}" stroke-width="${f * .07}" ${x2}/>`, tx = (x, y, s, cor, x2 = '') => `<text x="${x}" y="${y}" font-size="${f}" fill="${cor || ink}" stroke="${sup}" stroke-width="${f * .28}" paint-order="stroke" text-anchor="middle" ${x2}>${s}</text>`;
  const v = (x, a, b, s) => `<path d="M${x} ${Y(a)}V${Y(b)}M${x - f * .25} ${Y(a)}h${f * .5}M${x - f * .25} ${Y(b)}h${f * .5}" stroke="${las}" stroke-width="${f * .06}"/>${b - a > f * 1.05 ? tx(x, (Y(a) + Y(b)) / 2 + f * .35, s || t(b - a)) : tx(x + f * 1.3, (Y(a) + Y(b)) / 2 + f * .35, s || t(b - a))}`;
  const h = (y, a, b, s) => `<path d="M${a} ${y}H${b}M${a} ${y - f * .25}v${f * .5}M${b} ${y - f * .25}v${f * .5}" stroke="${las}" stroke-width="${f * .06}"/>${tx((a + b) / 2, y + f * 1.15, s || t(b - a))}`;
  const quadro = (tit, c, extra) => `<svg viewBox="${-mg} ${-f * 2} ${L + 2 * mg} ${A + f * 7}" role="img" aria-label="${esc(u.nome)}: ${tit}" font-family="Barlow,Arial,sans-serif" font-weight="600">${tx(L / 2, -f * .7, tit, le)}${c}${v(-f * 2, 0, A)}${h(A + f * 3.6, 0, L)}${extra || ''}</svg>`;
  // frentes
  const fr = r.frentes.filter(q => q.t !== 'correr' || true), baixo = fr.filter(q => !fr.some(o => o !== q && o.y < q.y - 5 && o.x < q.x + q.w - 5 && o.x + o.w > q.x + 5));
  const c1 = ret(0, 0, L, A) + fr.map(q => ret(q.x, q.y, q.w, q.h)).join('') + fr.map(q => v(q.x + q.w / 2, q.y, q.y + q.h)).join('') + baixo.map(q => h(A + f * 1.1, q.x, q.x + q.w)).join('');
  // interior
  const caixa = r.partes.filter(q => q.box && !q.grp && !/^(fundo|fix|bnd|calco|fec|pinf)/.test(q.k) && q.k !== 'trt').map(q => ret(q.box[0], q.box[1], q.box[3], q.box[4])).join(''), cs = {}; r.vaos.forEach(q => { (cs[q.i] = cs[q.i] || []).push(q); });
  const gv = r.gavs.map(q => ret(q.x, q.y0, q.w, q.h, `stroke-dasharray="${f * .3} ${f * .2}"`) + v(q.x + q.w * .3, q.y0, q.y0 + q.h) + (q.w > f * 7 ? tx(q.x + q.w * .68, Y(q.y0 + q.h / 2) + f * .35, `útil ${t(q.util)}`, le) : '')).join('');
  const tubo = r.varoes.map(q => `<path d="M${q.x} ${Y(q.y)}h${q.w}" stroke="${le}" stroke-width="${f * .3}"/>`).join('');
  const vs = r.vaos.map(q => v(q.x + q.w * .3, q.y0, q.y1) + (q.pp ? tx(q.x + q.w * .7, Y(q.y0) - f * .35, `P ${t(q.pp)}`, le) : '') + (q.tubo ? tx(q.x + q.w * .68, Y((q.y0 + q.y1) / 2), `tubo a ${t(q.tubo)}`, le) : '')).join('');
  const larg = r.cols.map(c => h(A + f * 1.1, c.x + r.tE, c.x + r.tE + c.w)).join('');
  // tampo visto de cima, com o centro da cuba
  const cu = r.cuba, cb = u.m.cuba, tD = r.P + (u.m.tampo ? u.m.tampo.bf : 0), cima = !cu.tem ? '' : `<svg viewBox="${-mg} ${-f * 2} ${L + 2 * mg} ${tD + f * 5}" role="img" aria-label="${esc(u.nome)}: tampo visto de cima" font-family="Barlow,Arial,sans-serif" font-weight="600">${tx(L / 2, -f * .7, 'Tampo visto de cima, parede no alto', le)}<rect width="${L}" height="${tD}" fill="${sup}" stroke="${ink}" stroke-width="${f * .07}"/><rect x="${cu.x - cb.l / 2}" y="${cu.z - cb.p / 2}" width="${cb.l}" height="${cb.p}" rx="${f}" fill="none" stroke="${ink}" stroke-width="${f * .07}"/><path d="M0 ${cu.z}H${cu.x}M${cu.x} 0V${cu.z}M0 ${cu.z - f * .25}v${f * .5}M${cu.x - f * .25} 0h${f * .5}" stroke="${las}" stroke-width="${f * .06}"/><circle cx="${cu.x}" cy="${cu.z}" r="${f * .18}" fill="${las}"/>${tx(Math.max(f, (cu.x - cb.l / 2) / 2 + f * .4), cu.z - f * .35, t(cu.x))}${tx(cu.x + f * 1.2, Math.max(f, (cu.z - cb.p / 2) * .5 + f * .8), t(cu.z))}${tx(cu.x + cb.l * .18, cu.z + cb.p * .3, `${t(cb.l)} × ${t(cb.p)}`, le)}${h(tD + f * 1.1, 0, L)}</svg>`;
  const lista = [...new Set(r.gavs.map(q => `${q.interna ? 'gaveta interna' : 'gaveta'}: caixa de ${t(q.w)} × ${t(q.h)} × ${t(q.len)} mm${q.frente ? `, frente de ${t(q.frente)} mm de altura` : ''}`))];
  return `<div class="tec">${quadro('Frente', c1)}${quadro('Interior', caixa + tubo + gv + vs + larg)}${cima}</div><p class="pq leve">Profundidade total ${mm(r.P)} mm, caixa ${mm(r.pc)} mm. P é a profundidade da prateleira.${lista.length ? ' ' + lista.map(q => q[0].toUpperCase() + q.slice(1)).join('. ') + '.' : ''}</p>`;
}
function telaPecas() {
  const r = recalc(), pl = M.plano(r.pecas, mats()), fora = pl.flatMap(g => g.fora);
  $('tela').innerHTML = `<div class="pil"><div class="lin sep"><h1>Peças e corte</h1><div class="lin">${downs ? '<button class="pri" data-a="csv">Lista para a central</button><button data-a="rel">Relatório para imprimir</button>' : ''}<button data-a="copiar">Copiar lista</button></div></div>
  ${r.avisos.length ? `<div class="alertas"><span>${r.avisos.length === 1 ? 'Há 1 alerta' : `Há ${r.avisos.length} alertas`} na montagem. Resolva antes de enviar para corte.</span><button data-aba="montar">Ver alertas</button></div>` : ''}${fora.length ? `<div class="alertas">${fora.map(q => `<span>${esc(q.n)} (${md(q.c)} × ${md(q.l)}) não cabe na chapa.</span>`).join('')}</div>` : ''}
  <p class="leve">O comprimento segue o veio. Medidas finais, com a fita incluída: confirme com a central se ela desconta a fita no corte. Toque no desenho da fita para mudar os lados.</p>${tabPecas(r, true)}
  <h2>Desenho com as medidas</h2><p class="leve">Medidas em milímetros. À esquerda, as frentes. À direita, o interior, com o vão livre entre prateleiras.</p>${r.us.filter(u => u.r).map(u => r.us.length > 1 ? `<details><summary>${esc(u.nome)} <span class="leve" style="font-weight:500">${mm(u.L)} × ${mm(u.A)} × ${mm(u.P)}</span></summary><div>${desenhoTec(u)}</div></details>` : desenhoTec(u)).join('')}
  <h2>Plano de corte</h2><p class="leve">Chapa de ${mm(M.CHAPA.c)} × ${mm(M.CHAPA.l)} mm, com ${M.CHAPA.refilo} mm de refilo em volta e ${M.CHAPA.serra} mm de serra. Os números são os da lista.</p>
  ${pl.map(g => `<div class="pil"><h3>MDF ${esc(g.mat.n)} ${g.e} mm <span class="leve" style="font-weight:500">${planoTxt(g)}</span></h3>${g.chapas.map(c => `<div class="chapa">${svgChapa(c, g)}</div>`).join('')}</div>`).join('')}
  <h2>Furação e recortes</h2><p class="leve">Posições de referência para dobradiça de 35 mm. Confirme com o catálogo da marca.</p><table>${juntaFuros(r).map(f => `<tr><td>${esc(f.n)}<div class="pq leve">${esc(f.t)}</div></td><td class="n">${f.v > 1 ? f.v + ' vezes' : ''}</td></tr>`).join('')}</table></div>`;
}
function csv() {
  const q = v => /[;"\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v, n = v => String(v).replace('.', ',');
  return [['Nº', 'Peça', 'Material', 'Espessura', 'Comprimento (veio)', 'Largura', 'Quantidade', 'Fita comprimento', 'Fita largura', 'Cor da fita', 'Móvel', 'Observação'], ...R.pecas.map(p => [p.num, p.n, 'MDF ' + matDe(p.mat).n, p.e, n(p.c), n(p.l), p.q, p.fita[0] + p.fita[1], p.fita[2] + p.fita[3], p.fita.some(Boolean) ? matDe(p.fm).n : '', (p.onde || []).join(', '), p.nota || ''])];
}
const csvTxt = s => csv().map(l => l.map(v => { v = String(v); if (/^[=+@-]/.test(v)) v = "'" + v; return s === '\t' ? v : /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(s)).join('\r\n');
const arquivo = s => (s + ' ' + P.nome).normalize('NFD').replace(/[^\w -]/g, '').trim().replace(/\s+/g, '-');
async function baixa(nome, data) { try { await downs.save({ filename: nome, data }); avisa('Arquivo salvo'); } catch (e) { if (e && e.code !== 'declined') avisa('Não foi possível salvar o arquivo aqui. Tente pelo computador.'); } }
function relatorio() {
  const pl = M.plano(R.pecas, mats()), m = P.movs[0];
  return `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(P.nome)}</title><style>body{font:14px/1.4 Arial,sans-serif;margin:24px;color:#111}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #bbb;padding:5px 8px 5px 0;text-align:left;vertical-align:top}.n{text-align:right;white-space:nowrap}.leve{color:#555}.pq{font-size:12px}svg{width:100%;height:auto;margin:6px 0 14px}.tec{display:flex;flex-wrap:wrap}.tec svg{width:50%;max-height:60vh}h2{margin-top:26px}.f{break-inside:avoid}</style><h1>${esc(P.nome)}</h1><p>${esc(P.cliente || '')} ${AMB[P.amb]}. ${P.movs.length > 1 ? R.us.filter(u => u.r).map(u => `${esc(u.nome)}: ${mm(u.L)} × ${mm(u.A)} × ${mm(u.P)}`).join('; ') : `${mm(m.L)} × ${mm(m.A)} × ${mm(m.P)} mm`}. Emitido em ${new Date().toLocaleDateString('pt-BR')}.</p><h2>Peças</h2>${tabPecas(R, false)}<h2>Desenho com as medidas</h2>${R.us.filter(u => u.r).map(u => `<div class="f"><h3>${esc(u.nome)}</h3>${desenhoTec(u)}</div>`).join('')}<h2>Plano de corte</h2>${pl.map(g => g.chapas.map((c, i) => `<div class="f"><b>MDF ${esc(g.mat.n)} ${g.e} mm, chapa ${i + 1} de ${g.chapas.length}</b>${svgChapa(c, g)}</div>`).join('')).join('')}<h2>Furação e recortes</h2><table>${juntaFuros(R).map(f => `<tr><td>${esc(f.n)}</td><td>${esc(f.t)}</td><td>${f.v > 1 ? f.v + ' vezes' : ''}</td></tr>`).join('')}</table><h2>Ferragens</h2><table>${R.hw.map(h => `<tr><td>${esc(h.n)}</td><td class="n">${md(h.q)} ${h.un}</td></tr>`).join('')}</table></html>`;
}

/* ---------- custo ---------- */
const precoDe = k => { const a = P.precos[k]; if (a && num(a.p)) return a.p; const c = cfg.cat[k]; return c && num(c.p) ? c.p : null; };
const calcCusto = (p, r) => M.custo(p, r, M.plano(r.pecas, mats()), mats(), precoDe);
function telaCusto() {
  const r = recalc(), c = calcCusto(P, r); let fix = false;
  c.li.forEach(l => { if (!P.exemplo && num(l.p) && !(P.precos[l.k] && num(P.precos[l.k].p))) { P.precos[l.k] = { ...cfg.cat[l.k] }; fix = true; } }); if (fix) salva();
  const gr = [...new Set(c.li.map(l => l.grupo))];
  $('tela').innerHTML = `<div class="pil"><h1>Custo de materiais</h1><div id="tot"></div>${P.exemplo ? '<p class="leve">Preços fictícios, só para demonstrar o cálculo.</p>' : '<p class="leve">Digite o preço uma vez: ele fica neste projeto e no cadastro para os próximos. Mudar depois não altera projetos antigos.</p>'}
  ${gr.map(g => `<div><h2 class="sec" style="margin-bottom:6px">${g}</h2><table class="cel"><thead><tr><th>Item</th><th class="n">Preço por unidade</th><th class="n">Total</th></tr></thead><tbody>${c.li.map((l, i) => l.grupo !== g ? '' : `<tr><td>${esc(l.n)}<div class="pq leve">${l.ed ? `<input id="oq-${l.ed}" data-b="opcq.${l.ed}" data-t="n" inputmode="decimal" style="width:84px;min-width:0;display:inline-block" value="${mostra(P.opcq[l.ed])}" aria-label="Quantidade de ${esc(l.n)}"> ${l.un}` : `${md(l.q)} ${l.un === 'chapa' && l.q > 1 ? 'chapas' : l.un}${num(l.usada) ? `, usa ${md(l.usada * 100)}% de uma` : ''}`} ${P.precos[l.k] && P.precos[l.k].r ? '· ' + esc(P.precos[l.k].r) : ''} <button class="txt pq" style="min-height:0;padding:0" data-ref="${esc(l.k)}">marca/código</button></div></td><td class="n"><input id="pr-${i}" data-preco="${esc(l.k)}" inputmode="decimal" autocomplete="off" value="${mostra(l.p)}" placeholder="R$" aria-label="Preço de ${esc(l.n)}"></td><td class="n" id="t-${i}"></td></tr>`).join('')}</tbody></table></div>`).join('')}
  <h2>O que você vai fornecer</h2><div class="lin">${tick('Tampo', 'opc.tampo')}${tick('Cuba', 'opc.cuba')}${tick('Espelho', 'opc.espelho')}${tick('Vidro', 'opc.vidro')}${tick('LED', 'opc.led')}</div>
  <div class="g2">${campo('Sobra de fita (%)', 'mov.sobra')}${campo('Corte e fita cobrados pela central (não soma)', 'central')}</div>
  <h2>Comparar ferragens</h2><p class="leve">Custo só das ferragens do projeto em cada opção.</p><table><tbody id="comp"></tbody></table>
  ${P.exemplo ? '' : '<div><button data-a="atualiza">Trazer os preços atuais do cadastro</button></div>'}</div>`;
  saiCusto();
}
function saiCusto() {
  const r = recalc(), c = calcCusto(P, r); if (!$('tot')) return;
  $('tot').innerHTML = `<div class="tot"><div><b>${rs(c.total)}</b><span class="leve">com as chapas inteiras</span></div><div><b class="leve" style="font-size:30px;line-height:44px">${rs(c.usado)}</b><span class="leve">só com a área usada das chapas</span></div></div>${c.semPreco ? `<p style="color:var(--alerta);font-weight:500;margin-top:10px">${c.semPreco === 1 ? 'Falta 1 preço' : `Faltam ${c.semPreco} preços`}. O total ainda está incompleto.</p>` : ''}`;
  c.li.forEach((l, i) => { const t = $('t-' + i); if (t) t.textContent = rs(l.t); });
  const op = [['Roldana, sem amortecedor', { cor: 'rol', am: 0 }], ['Telescópica, sem amortecedor', { cor: 'tel', am: 0 }], ['Telescópica, com amortecedor', { cor: 'tel', am: 1 }], ['Oculta, com amortecedor', { cor: 'ocu', am: 1 }]];
  $('comp').innerHTML = op.map(([n, o]) => { const p = copia(P); p.movs.forEach(m => { if (m.kind === 'vao') return; Object.assign(m, o); m.cols.forEach(k => k.itens.forEach(i => { delete i.cor; delete i.am; })); }); const l = M.custo(p, M.montagem(p, mats()), [], mats(), precoDe).li.filter(x => x.grupo === 'Ferragens'), f = l.filter(x => !num(x.p)), m0 = P.movs.find(m => m.kind !== 'vao'), at = m0.cor === o.cor && m0.am === o.am; return `<tr><td>${n}${at ? ' <b>(atual)</b>' : ''}<div class="pq leve">${f.length ? 'Sem preço: ' + esc(f.map(x => x.n).join(', ')) : ''}</div></td><td class="n">${f.length ? (f.length === l.length ? '–' : 'incompleto') : rs(M.soma(l.map(x => x.t)))}</td></tr>`; }).join('');
}

/* ---------- cadastro ---------- */
function itensCad() {
  const l = []; mats().forEach(m => { [6, 15, 18].forEach(e => l.push(['MDF por chapa', `mdf|${m.id}|${e}`, `${m.n} ${e} mm`])); }); mats().forEach(m => l.push(['Fita de borda por metro', `fita|${m.id}`, m.n]));
  Object.entries(M.DOB).forEach(([k, n]) => [0, 1].forEach(a => l.push(['Dobradiças por unidade', `dob|${k}|${a}`, `${n[0].toUpperCase() + n.slice(1)}${a ? ' com amortecedor' : ''}`])));
  Object.entries(M.COR).forEach(([k, c]) => [250, 300, 350, 400, 450, 500, 550].forEach(t => (k === 'rol' ? [0] : [0, 1]).forEach(a => l.push(['Corrediças por par', `cor|${k}|${t}|${a}`, `${c.n.replace('Corrediça ', '').replace('de ', '')} ${t} mm${a ? ' com amortecedor' : ''}`]))));
  [96, 128, 160, 192, 256, 320].forEach(v => l.push(['Puxadores', `pux|sob|${v}`, `Sobreposto ${v} mm`])); l.push(['Puxadores', 'pux|perf', 'Perfil, por metro'], ['Puxadores', 'pux|toq', 'Fecho-toque'], ['Puxadores', 'cava', 'Cava de embutir']);
  [['pistao', 'Pistão a gás'], ['cab', 'Tubo cabideiro, por metro'], ['cabs', 'Suporte de cabideiro'], ['uniao', 'Parafuso de união'], ['trilho', 'Trilho de correr, par, por metro'], ['rold', 'Kit de roldanas, por folha']].forEach(([k, n]) => l.push(['Guarda-roupa e aéreos', k, n]));
  [['par45', 'Parafuso 4,0 × 45 mm'], ['par14', 'Parafuso 3,5 × 14 mm'], ['par25', 'Parafuso 3,5 × 25 mm'], ['cav', 'Cavilha 8 × 30 mm'], ['bucha', 'Bucha e parafuso para parede'], ['cola', 'Cola para madeira'], ['sil', 'Silicone antifungo'], ['sup', 'Suporte de prateleira'], ['pe', 'Pé regulável'], ['pres', 'Presilha de rodapé']].forEach(([k, n]) => l.push(['Fixação e consumo por unidade', k, n]));
  [['opc|tampo', 'Tampo, por m²'], ['opc|cuba', 'Cuba'], ['opc|espelho', 'Espelho, por m²'], ['opc|vidro', 'Vidro, por m²'], ['opc|led', 'Fita de LED, por metro']].forEach(([k, n]) => l.push(['Itens opcionais', k, n])); return l;
}
function telaPrecos() {
  const l = itensCad(), g = [...new Set(l.map(x => x[0]))];
  $('tela').innerHTML = `<div class="pil"><h1>Cadastro de preços</h1><p class="leve">Vale para projetos novos. Projetos já calculados mantêm os valores que tinham.</p><div>${g.map((n, i) => `<details ${i ? '' : 'open'}><summary>${n}</summary><table><tbody>${l.filter(x => x[0] === n).map(([, k, t]) => `<tr><td style="vertical-align:middle">${esc(t)}</td><td class="n" style="width:130px"><input data-cat="${esc(k)}" inputmode="decimal" autocomplete="off" placeholder="R$" aria-label="Preço de ${esc(t)}" value="${mostra(cfg.cat[k] && cfg.cat[k].p)}"></td></tr>`).join('')}</tbody></table></details>`).join('')}</div></div>`;
}

/* ---------- navegação ---------- */
const ABAS = [['medir', 'Medição'], ['montar', 'Móvel'], ['pecas', 'Peças'], ['custo', 'Custo']];
function desenha() {
  const pj = tela === 'proj' && P; if (!pj) apr = false;
  $('voltar').hidden = tela === 'lista'; $('abas').hidden = !pj; $('desfaz').hidden = !pj; $('desfaz').disabled = !hist.length; document.body.classList.toggle('com', !!pj); document.body.classList.toggle('apr', apr);
  $('titulo').textContent = pj ? P.nome : 'Marcenaria PHT'; $('sub').textContent = pj ? [AMB[P.amb], P.cliente].filter(Boolean).join(' · ') : ''; sinal();
  if (pj) $('abas').innerHTML = ABAS.map(([k, n]) => `<button data-aba="${k}" ${k === aba ? 'aria-current="page"' : ''}>${n}</button>`).join('');
  if (pj && iM >= P.movs.length) iM = 0; const vazio = pj && (!P.movs.length || refaz), of = pj && aba === 'montar' && pronta(P) && !vazio, sc = $('tela').scrollTop, mesma = desenha.u === tela + aba + (P && P.id); desenha.u = tela + aba + (P && P.id);
  $('oficina').hidden = !of; $('tela').hidden = !!of;
  if (of) telaMontar(); else if (pj) { if (aba !== 'medir' && !pronta(P)) $('tela').innerHTML = trava(); else if (aba !== 'medir' && vazio) telaGerar(); else ({ medir: telaMedir, pecas: telaPecas, custo: telaCusto })[aba](); } else if (tela === 'precos') telaPrecos(); else telaLista();
  if (!mesma) $('aviso').hidden = true; $('tela').scrollTop = mesma ? sc : 0; if (!mesma) $('painel').scrollTop = 0;
}
function vai(a) { aba = a; apr = false; refaz = false; desenha(); }
// projetos da primeira versão passam para a caixa interna branca com painéis
function abre(p) { P = arruma(p); tela = 'proj'; hist = []; sel = [0, 0]; iM = 0; wM = 'A'; refaz = false; aba = pronta(p) ? 'montar' : 'medir'; if (cena) cena.reenquadrar(); desenha(); }
const foto = () => JSON.stringify({ med: P.med, medB: P.medB, medC: P.medC, movs: P.movs, forma: P.forma, canto: P.canto, ger: P.ger, opc: P.opc, opcq: P.opcq });
function antes(forca) { const t = Date.now(); if (forca || t - ultHist > 900) { hist.push(foto()); if (hist.length > 60) hist.shift(); } ultHist = t; $('desfaz').disabled = false; }
function muda(f) { antes(true); f(); salva(); desenha(); }
let t3 = 0; const depois3 = () => { clearTimeout(t3); t3 = setTimeout(() => { if (P && !$('oficina').hidden) { recalc(); alertas(); ultimaMont(); } }, 160); };
const LIM = { 'mov.L': [250, 2700], 'mov.A': [150, 2700], 'mov.y': [300, 2600], 'mov.antes': [0, 6000], 'canto': [0, 200], 'mov.P': [200, 900], 'mov.folga': [1, 10], 'mov.ft': [0, 40], 'mov.tampo.e': [6, 200], 'mov.cuba.mx': [50, 2700], 'mov.cuba.mz': [50, 900], 'mov.cuba.l': [150, 1200], 'mov.cuba.p': [150, 700], 'mov.cuba.h': [40, 300], 'mov.topo': [200, 2400], 'mov.pe': [30, 400], 'mov.uw': [120, 700], 'mov.pux.vao': [10, 60], 'mov.pux.desc': [0, 60], 'mov.tampo.bf': [0, 200], 'mov.tampo.bal': [0, 200], 'mov.dist': [0, 5000], 'mov.sobra': [0, 100] };

function dialogo(html) { const d = $('dlg'); d.innerHTML = html; if (!d.open) d.showModal(); return d; }
function pedeNovo(p) {
  dialogo(`<form class="pil" id="fnovo"><h2>${p ? 'Editar projeto' : 'Novo projeto'}</h2><label class="c">Nome do projeto<input id="n-nome" required maxlength="80" value="${esc(p ? p.nome : '')}" placeholder="Banheiro da suíte"></label><label class="c">Cliente<input id="n-cli" maxlength="80" value="${esc(p ? p.cliente : '')}"></label>${p ? '' : `<label class="c">Ambiente<select id="n-amb">${Object.entries(AMB).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label class="c" id="n-fl" hidden>Formato da cozinha<select id="n-for">${Object.entries(FORMA).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>`}<div class="lin"><button class="pri">${p ? 'Salvar' : 'Criar e medir'}</button><button type="button" data-fecha>Cancelar</button></div></form>`);
  if (!p) $('n-amb').onchange = () => { $('n-fl').hidden = $('n-amb').value !== 'cozinha'; };
  $('fnovo').onsubmit = e => { e.preventDefault(); const n = $('n-nome').value.trim(), c = $('n-cli').value.trim(); if (!n) return; $('dlg').close(); if (p) { p.nome = n; p.cliente = c; salva(p); desenha(); } else { const am = $('n-amb').value, q = novo(n, c, am, am === 'cozinha' ? $('n-for').value : 'I'); projs[q.id] = q; salva(q); abre(q); } };
}
async function verFoto(id) {
  const f = P.med.fotos.find(x => x.id === id); if (!f) return;
  const pinta = () => { dialogo(`<div class="pil"><div class="lin sep"><h2>Foto</h2><button data-fecha>Fechar</button></div><label class="c">O que a foto mostra<select id="fl">${['Geral', 'Fundo', 'Parede esquerda', 'Parede direita', 'Cruz do laser', 'Hidráulica'].map(o => `<option ${o === f.l ? 'selected' : ''}>${o}</option>`).join('')}</select></label><p class="pq leve">Toque na imagem para marcar um ponto e escrever a medida.</p><div class="marca"><img data-foto="${esc(f.id)}" alt="${esc(f.l)}">${f.marcas.map((q, i) => `<i style="left:${+q.x}%;top:${+q.y}%">${i + 1}</i>`).join('')}</div>${f.marcas.map((q, i) => `<div class="lin" style="flex-wrap:nowrap"><b>${i + 1}</b><input data-marca="${i}" value="${esc(q.t)}" placeholder="Ex.: tomada a 300 mm do canto"><button class="ico perigo" data-tiramarca="${i}" aria-label="Remover marcação"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`).join('')}<div><button class="perigo" id="fx">Excluir foto</button></div></div>`); mostraFotos($('dlg')); };
  pinta(); const d = $('dlg');
  d.oninput = e => { if (e.target.id === 'fl') f.l = e.target.value; if (e.target.dataset.marca) f.marcas[e.target.dataset.marca].t = e.target.value; salva(); };
  d.onclick = e => { const im = e.target.closest('.marca img'); if (im) { const b = im.getBoundingClientRect(); f.marcas.push({ x: +((e.clientX - b.left) / b.width * 100).toFixed(1), y: +((e.clientY - b.top) / b.height * 100).toFixed(1), t: '' }); salva(); pinta(); const l = d.querySelectorAll('[data-marca]'); l[l.length - 1].focus(); }
    const x = e.target.closest('[data-tiramarca]'); if (x) { f.marcas.splice(x.dataset.tiramarca, 1); salva(); pinta(); }
    if (e.target.id === 'fx') { if (!e.target.dataset.certo) { e.target.dataset.certo = 1; e.target.textContent = 'Tocar de novo para excluir'; return; } P.med.fotos = P.med.fotos.filter(q => q !== f); if (f.a && assets) assets.delete(f.a).catch(() => {}); fotoBd('delete', f.id); hist = []; salva(); d.close(); } };
  d.onclose = () => { d.oninput = d.onclick = d.onclose = null; desenha(); };
}

/* ---------- backup ---------- */
function telaBackup() {
  const n = Object.keys(projs).length, b = guarda.ler('mpht:bk');
  dialogo(`<div class="pil"><h2>Backup e sincronização</h2>
  <h3>Automático, pelo GitHub</h3><p>${naNuvem() ? 'Ligado. Cada alteração vai sozinha para o seu repositório privado, com histórico, e aparece nos outros aparelhos.' : 'Desligado. Quando ligado, cada alteração vai sozinha para um repositório privado seu, com histórico, e aparece nos outros aparelhos.'}</p>${window.MPHT ? `<div><button class="${naNuvem() ? '' : 'pri'}" data-a="nuvem">${naNuvem() ? 'Ver sincronização' : 'Ligar'}</button></div>` : ''}
  <h3 class="sec">Em arquivo</h3><p>${b ? `Último backup em ${new Date(b).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}. ` : ''}Guarda ${n === 1 ? 'o projeto' : `os ${n} projetos`}, os preços e as cores.</p><label class="k"><input type="checkbox" id="bk-f" checked>Incluir as fotos</label>
  <div class="lin">${downs ? `<button id="bk-s" data-a="bksalva" ${n ? '' : 'disabled'}>Salvar backup</button>` : ''}<label class="arqb">Restaurar backup<input id="bk-r" type="file" accept=".json,application/json"></label></div><p id="bk-e" class="pq leve">Restaurar junta os projetos do arquivo com os daqui. Se o mesmo projeto existir nos dois, fica o mais recente.</p><div><button data-fecha>Fechar</button></div></div>`);
  $('bk-r').onchange = e => { const f = e.target.files[0]; if (f) restauraBackup(f); };
}
const lerUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function salvaBackup() {
  const comF = $('bk-f').checked, bt = $('bk-s'), fotos = {}; let falta = 0; bt.disabled = true; bt.textContent = 'Preparando…';
  if (comF) for (const p of Object.values(projs)) for (const f of p.med.fotos) { try { let b = await fotoBd('get', f.id); if (!b && f.a) b = window.MPHT ? await MPHT.foto(f.a) : await (await fetch('/_blob/' + f.a)).blob(); if (b) fotos[f.id] = await lerUrl(b); else falta++; } catch { falta++; } }
  const d = new Date(), z = x => String(x).padStart(2, '0'), nome = `Backup-Marcenaria-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`;
  try { await downs.save({ filename: nome, data: JSON.stringify({ app: 'marcenaria-pht', v: 1, em: Date.now(), projetos: Object.values(projs), cfg, fotos }) }); guarda.por('mpht:bk', Date.now()); telaBackup(); $('bk-e').textContent = `Backup gerado: ${nome}.${falta ? ` ${falta} ${falta === 1 ? 'foto não estava' : 'fotos não estavam'} neste aparelho.` : ''} Confira se ele aparece nos seus arquivos.`; if (tela === 'lista') telaLista(); }
  catch (e) { telaBackup(); $('bk-e').textContent = e && e.code === 'declined' ? 'Backup cancelado.' : 'Não foi possível salvar o arquivo neste aparelho. Use a sincronização pelo GitHub.'; }
}
async function restauraBackup(file) {
  const er = t => { $('bk-e').textContent = t; }; let d;
  try { d = JSON.parse(await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsText(file); })); } catch { return er('Este arquivo não é um backup válido.'); }
  if (!d || d.app !== 'marcenaria-pht' || !Array.isArray(d.projetos)) return er('Este arquivo não é um backup do Marcenaria PHT.');
  let novos = 0, trocados = 0, iguais = 0;
  for (const q of d.projetos) {
    if (!q || !/^[\w-]{4,40}$/.test(q.id || '') || !q.med || !Array.isArray(q.med.piso)) continue; const l = projs[q.id]; if (l && l.alt >= q.alt) { iguais++; continue; }
    for (const f of q.med.fotos || []) { const u = d.fotos && d.fotos[f.id]; if (typeof u === 'string' && u.startsWith('data:image/')) { const s = atob(u.split(',')[1]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); await fotoBd('put', f.id, new Blob([b], { type: 'image/jpeg' })); } }
    const alt = q.alt; try { projs[q.id] = arruma(q); } catch { delete projs[q.id]; if (l) projs[q.id] = l; continue; } mortos.delete(q.id); q.alt = alt; guarda.por('mpht:p:' + q.id, q); sujos.add(q.id); agenda(q.id); l ? trocados++ : novos++;
  }
  if (d.cfg && d.cfg.cat) { cfg.cat = { ...d.cfg.cat, ...cfg.cat }; cfg.mats = (d.cfg.mats || []).filter(m => m && !cfg.mats.some(x => x.id === m.id)).concat(cfg.mats); salvaCfg(); }
  marca(); if (tela === 'lista') telaLista(); telaBackup(); $('bk-e').textContent = `Restaurado: ${novos} ${novos === 1 ? 'projeto novo' : 'projetos novos'}, ${trocados} ${trocados === 1 ? 'atualizado' : 'atualizados'} e ${iguais} já em dia.`;
}
function trocaUn(d) {
  if (mv().kind === 'male') { avisa('O maleiro acompanha o módulo de baixo. Mova o de baixo.'); return; }
  const a = R.us[iM], l = R.us.filter(u => u.par === a.par && u.alto === a.alto && u.m.kind !== 'male').sort((x, y) => x.x - y.x), o = l[l.indexOf(a) + d]; if (!o) { avisa('Este móvel já está na ponta.'); return; }
  // troca de lugar com o vizinho; os fechamentos ficam nas pontas da parede
  muda(() => { const x = P.movs[a.i], y = P.movs[o.i]; [['fechE'], ['fechD'], ['antes']].forEach(([k]) => { const t = x[k]; x[k] = y[k]; y[k] = t; }); P.movs[a.i] = y; P.movs[o.i] = x; iM = o.i; });
}

/* ---------- exemplo ---------- */
function exemplo(tipo = 'banheiro') {
  const p = novo({ banheiro: 'Banheiro de exemplo', cozinha: 'Cozinha de exemplo', guarda: 'Guarda-roupa de exemplo' }[tipo], 'Projeto fictício', tipo, tipo === 'cozinha' ? 'LD' : 'I'); p.exemplo = true; p.id = 'exemplo-' + tipo; const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d');
  g.fillStyle = '#dcdad4'; g.fillRect(0, 0, 640, 480); g.fillStyle = '#a8a49c'; g.beginPath(); g.moveTo(0, 392); g.lineTo(640, 404); g.lineTo(640, 480); g.lineTo(0, 480); g.fill(); g.fillStyle = '#c9c6be'; g.fillRect(0, 0, 60, 400); g.fillStyle = '#f6f6f6'; g.beginPath(); g.arc(250, 330, 16, 0, 7); g.fill(); g.fillStyle = '#777'; g.beginPath(); g.arc(250, 330, 9, 0, 7); g.fill(); g.beginPath(); g.arc(300, 300, 6, 0, 7); g.fill();
  g.strokeStyle = '#ff2a1c'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 220); g.lineTo(640, 220); g.moveTo(330, 0); g.lineTo(330, 400); g.stroke();
  Object.assign(p.med, { piso: [1000, 1005, 1011], teto: [1482, 1479, 1484], esq: [640, 643, 648], dir: [662, 659, 655], fundo: [500, 502, 505, 499, 501, 504, 498, 501, 503], qe: { a: 600, b: 800, d: 997 }, qd: { a: 600, b: 800, d: 1002 }, ok: true, pts: [{ t: 'esgoto', x: 205, sx: 'e', y: 470, sy: 'b', o: '' }, { t: 'agua', x: 120, sx: 'e', y: 390, sy: 'b', o: '' }], fotos: [{ id: 'ex', url: c.toDataURL('image/jpeg', .85), l: 'Geral', marcas: [{ x: 39, y: 69, t: 'Esgoto a 205 mm da vertical' }] }] });
  if (tipo !== 'banheiro') { const l = tipo === 'cozinha' ? 1600 : 1050, md0 = (e, d) => ({ piso: [1000, 1003, 1007], teto: [1600, 1598, 1601], esq: e ? [l, l + 2, l + 4] : vazias(3), dir: d ? [l + 3, l + 1, l] : vazias(3), pe: e, pd: d, pts: [], fundo: vazias(9), qe: { a: 600, b: 800, d: null }, qd: { a: 600, b: 800, d: null } }); Object.assign(p.med, md0(true, true)); p.med.fotos[0].marcas = [];
    if (tipo === 'cozinha') { Object.assign(p.medB, md0(true, false)); Object.assign(p.ger, { torre: true, comp: { B: 2900 } }); } }
  if (tipo === 'cozinha') p.movs = M.gerarCozinha(p, { ...p.ger, ref: M.padrao('base', { corF: 'verde' }) }).movs; if (tipo === 'guarda') p.movs = M.gerarGuarda(p, { portas: 'abrir', ref: M.padrao('guarda', { corF: 'freijo' }) }).movs; if (p.movs[0].virgem) p.movs[0].virgem = false;
  const pr = { uniao: 1, pistao: 30, cab: 25, cabs: 3, trilho: 80, rold: 120, cava: 15, pres: 1, mdf: 300, fita: 2, dob: 10, cor: 50, pux: 25, par45: .2, par14: .1, par25: .1, cav: .1, bucha: 1, cola: 20, sil: 25, sup: .5, pe: 5 };
  const r = M.montagem(p, mats()); [...r.hw.map(h => h.k), ...r.pecas.flatMap(q => [`mdf|${q.mat}|${q.e}`, `fita|${q.fm}`])].forEach(k => p.precos[k] = { p: pr[k.split('|')[0]] }); Object.assign(p.precos, { 'opc|tampo': { p: 600 }, 'opc|cuba': { p: 250 } }); abre(p);
}

/* ---------- eventos ---------- */
document.addEventListener('input', e => {
  const t = e.target, b = t.dataset.b;
  if (t.dataset.cat) { const k = t.dataset.cat; cfg.cat[k] = { ...cfg.cat[k], p: ler(t.value) }; salvaCfg(); return; }
  if (t.dataset.preco) { const k = t.dataset.preco, v = ler(t.value); P.precos[k] = { ...cfg.cat[k], ...P.precos[k], p: v }; if (!P.exemplo && v !== null) { cfg.cat[k] = { ...cfg.cat[k], ...P.precos[k] }; salvaCfg(); } salva(); saiCusto(); return; }
  if (!b || t.tagName === 'SELECT' || t.type === 'checkbox') return;
  antes(); const nm = t.dataset.t === 'n'; let v = nm ? ler(t.value) : t.value;
  if (LIM[b]) { if (v === null || v < LIM[b][0] || v > LIM[b][1]) return; }
  set(b, v); salva(); if (aba === 'medir') { if (nm) saiMedir(); } else if (aba === 'montar') depois3(); else if (aba === 'custo') saiCusto();
});
document.addEventListener('change', e => {
  const t = e.target, b = t.dataset.b; if (t.id === 'arq') { addFotos([...t.files]).then(() => { t.value = ''; }); return; }
  if (!b) return;
  if (t.tagName === 'SELECT' || t.type === 'checkbox') { antes(true); if (b === 'mov.cuba.col' && t.value === '-2') { const c = R.us[iM].r.cuba; mv().cuba.mx = Math.round(c.x); mv().cuba.mz = Math.round(c.z); } set(b, t.type === 'checkbox' ? t.checked : JSON.parse(t.value)); if (/itens\.\d+\.t$/.test(b)) { const it = mv().cols[sel[0]].itens[sel[1]]; delete it.u; delete it.cor; if (!it.prat) it.prat = 0; if (it.t === 'gavi' && !it.q) it.q = 2; } if (b === 'mov.vao') { mv().P = M.VAOS[mv().vao][2]; mv().L = { geladeira: 900, fogao: 780, lava: 610, livre: 600 }[mv().vao]; } salva(); desenha(); return; }
  if (LIM[b]) { const v = ler(t.value), [a, z] = LIM[b]; if (v === null || v < a || v > z) { const w = v === null ? get(b) : Math.min(z, Math.max(a, v)); set(b, w); t.value = mostra(w); salva(); avisa(`Use um valor entre ${mm(a)} e ${mm(z)}.`); } }
  if (aba === 'montar' && !$('oficina').hidden) { recalc(); setTimeout(() => { if (!$('painel').contains(document.activeElement) || !/INPUT/.test(document.activeElement.tagName)) painel(); }, 0); ultimaMont(); }
});
const acoes = {
  novo: () => pedeNovo(), exemplo, nuvem: () => MPHT.painel(dialogo, esc), precos: () => { tela = 'precos'; desenha(); },
  ponto: () => muda(() => medW().pts.push({ t: medW().pts.length ? 'agua' : 'esgoto', x: null, sx: 'e', y: null, sy: 'b', o: '' })),
  concluir: () => {
    const f = M.faltasProj(P); if (f.length) { const w = M.paredes(P).find(w => M.faltas({ ...P[M.CHMED[w]], fotos: [1] }).length); if (w && w !== wM) { wM = w; desenha(); } avisa(f[0]); return; } P.med.ok = true; const m = P.movs[0], v = M.vao(P.med, m ? m.P : 580);
    if (m && m.virgem) { if (v.largura !== null) m.L = Math.max(300, Math.min(900, Math.floor((v.largura - 40) / 10) * 10)); if (m.L < 700) m.cols = MODELOS['Duas portas'](); m.virgem = false; } salva(); vai('montar'); },
  encher: () => muda(() => { const m = mv(), v = R.us[iM].r.vao.largura; m.L = Math.max(250, Math.min(2700, Math.floor(v) - 40)); m.fechE = m.fechD = true; m.painE = m.painD = false; m.pos = 'centro'; m.cols.forEach(c => { if (m.cols.every(k => num(k.w))) c.w = null; }); }),
  refazer: () => { refaz = true; desenha(); },
  gerar: () => {
    const o = { ...P.ger, ref: M.padrao(P.amb === 'guarda' ? 'guarda' : 'base', P.movs.find(m => m.kind !== 'vao') ? { ...P.movs.find(m => m.kind !== 'vao'), corF: P.ger.corF } : { corF: P.ger.corF }) }, g = P.amb === 'guarda' ? M.gerarGuarda(P, o) : M.gerarCozinha(P, o), curto = g.erros.filter(e => /curt/.test(e));
    if (curto.length || !g.movs.length) { $('ger-e').innerHTML = `<div class="alertas">${g.erros.map(e => `<span>${esc(e)}</span>`).join('')}<span>Tire algum item ou aumente o comprimento.</span></div>`; return; }
    antes(true); P.movs = g.movs; iM = 0; sel = [0, 0]; refaz = false; salva(); if (cena) cena.reenquadrar(); desenha(); if (g.erros.length) avisa(g.erros[0]); },
  unmais: () => {
    const ws = M.paredes(P), ks = P.amb === 'guarda' ? ['guarda', 'torre', 'base', 'aereo', 'vao'] : P.amb === 'cozinha' ? ['base', 'aereo', 'torre', 'vao'] : ['aereo', 'torre', 'base', 'vao'];
    dialogo(`<div class="pil"><h2>Adicionar móvel</h2>${ws.length > 1 ? `<label class="c">Parede<select id="u-w">${ws.map(w => `<option value="${w}" ${P.movs.length && mv().par === w ? 'selected' : ''}>${M.PAREDE[w]}</option>`).join('')}</select></label>` : ''}${ks.map(k => `<button data-novoun="${k}">${{ base: 'Balcão, com pés e rodapé', aereo: 'Armário suspenso (aéreo)', torre: 'Torre alta', guarda: 'Guarda-roupa', vao: 'Espaço para geladeira, fogão ou lava-louças' }[k]}</button>`).join('')}<button data-fecha>Cancelar</button></div>`); },
  undup: () => muda(() => { const m0 = mv(), ma = P.movs.find(q => q.kind === 'male' && q.sobre === m0.id && m0.id); if (m0.kind === 'male') { avisa('Duplique o módulo de baixo: o maleiro vai junto.'); return; } const c = copia(m0); if (c.id) c.id = novoId(); if (ma) { const d = copia(ma); d.id = novoId(); d.sobre = c.id; d.fechE = d.fechD = false; P.movs.push(d); } c.fechE = c.fechD = false; delete c.nome; P.movs.splice(iM + 1, 0, c); iM++; sel = [0, 0]; }),
  untira: () => muda(() => { if (cena) cena.reenquadrar(); const m0 = mv(); P.movs = P.movs.filter(q => q !== m0 && !(q.kind === 'male' && q.sobre === m0.id)); iM = Math.max(0, Math.min(iM - 1, P.movs.length - 1)); sel = [0, 0]; }),
  unesq: () => trocaUn(-1), undir: () => trocaUn(1),
  backup: () => telaBackup(), bksalva: () => salvaBackup(),
  colmais: () => muda(() => { mv().cols.splice(sel[0] + 1, 0, mv().kind === 'guarda' ? { w: null, porta: mv().portas === 'correr' ? 'nenhuma' : 'porta2', itens: [{ t: 'aberto', h: 350, prat: 0 }, { t: 'aberto', h: null, prat: 4 }] } : { w: null, itens: [{ t: 'portaE', h: null, prat: 0 }] }); if (mv().cuba.col > sel[0]) mv().cuba.col++; sel = [sel[0] + 1, 0]; }),
  pptodas: () => muda(() => { const v = mv().cols[sel[0]].itens[sel[1]].pp; mv().cols.forEach(c => c.itens.forEach(q => { if (/porta|nicho|aberto/.test(q.t)) q.pp = v; })); avisa('Profundidade aplicada neste móvel'); }),
  maleiro: () => { let k = -1; muda(() => { k = M.separaMaleiro(P.movs, iM); if (cena) cena.reenquadrar(); }); avisa(k < 0 ? 'O corpo ficaria baixo demais para separar o maleiro.' : 'Maleiro separado. Cada módulo tem suas peças.'); },
  juntamal: () => muda(() => { const m = mv(), i = m.kind === 'male' ? P.movs.findIndex(q => q.id === m.sobre) : iM; M.juntaMaleiro(P.movs, i); iM = Math.min(i, P.movs.length - 1); sel = [0, 0]; if (cena) cena.reenquadrar(); }),
  partir: () => muda(() => { M.parteGuarda(P.movs, iM); sel = [0, 0]; }),
  itmais: () => muda(() => { const c = mv().cols[sel[0]].itens, a = copia(c[sel[1]]); a.h = null; c[sel[1]].h = null; c.splice(sel[1] + 1, 0, a); }),
  itsobe: () => muda(() => { const c = mv().cols[sel[0]].itens, [x] = c.splice(sel[1], 1); c.splice(--sel[1], 0, x); }),
  ittira: () => muda(() => { const m = mv(), c = m.cols[sel[0]].itens; c.splice(sel[1], 1); if (!c.length) { m.cols.splice(sel[0], 1); if (m.cuba.col > sel[0] || m.cuba.col >= m.cols.length) m.cuba.col--; sel = [Math.max(0, sel[0] - 1), 0]; if (m.cols.every(k => num(k.w))) m.cols[0].w = null; } else if (c.every(k => num(k.h))) c[0].h = null; }),
  novacor: () => { dialogo(`<form class="pil" id="fcor"><h2>Cadastrar cor de MDF</h2><label class="c">Nome no catálogo<input id="c-n" required maxlength="60"></label><label class="c">Cor aproximada<input id="c-c" type="color" value="#b08d62"></label><label class="k"><input type="checkbox" id="c-v" checked>Tem veio de madeira</label><div class="lin"><button class="pri">Cadastrar</button><button type="button" data-fecha>Cancelar</button></div></form>`); $('fcor').onsubmit = e => { e.preventDefault(); const n = $('c-n').value.trim(); if (!n) return; const c = { id: 'm' + novoId(), n, cor: $('c-c').value, veio: $('c-v').checked ? 1 : 0 }; cfg.mats.push(c); salvaCfg(); $('dlg').close(); muda(() => { set('mov.corF', c.id); }); }; },
  csv: () => baixa(arquivo('Corte') + '.csv', '\ufeff' + csvTxt(';')), rel: () => baixa(arquivo('Relatorio') + '.html', relatorio()),
  copiar: () => navigator.clipboard.writeText(csvTxt('\t')).then(() => avisa('Lista copiada. Cole no Excel ou numa mensagem.'), () => avisa('Não foi possível copiar neste aparelho.')),
  atualiza: () => { Object.keys(cfg.cat).forEach(k => { if (num(cfg.cat[k].p)) P.precos[k] = { ...cfg.cat[k] }; }); salva(); desenha(); avisa('Preços atualizados neste projeto'); },
};
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if ('fecha' in d) { $('dlg').close(); return; }
  if (d.a) return acoes[d.a](); if (d.aba) return vai(d.aba); if (d.abre) return projs[d.abre] && abre(projs[d.abre]); if (d.verfoto) return verFoto(d.verfoto);
  if (d.alvo) { alvo = JSON.parse(d.v); painel(); return; }
  if (d.set) { const v = JSON.parse(d.v); if (get(d.set) === v) return; if (d.set === 'med.n') { muda(() => { const m = medW(); ['piso', 'teto', 'esq', 'dir'].forEach(k => { const a = m[k]; m[k] = v === 5 ? [a[0], null, a[1], null, a[2]] : [a[0], a[2], a[4]]; }); m.n = v; }); return; } return muda(() => set(d.set, v)); }
  if (d.tira) return muda(() => { const k = d.tira.split('.'), i = k.pop(); get(k.join('.')).splice(i, 1); });
  if (d.item || d.un) { if (d.un) { iM = +d.un; sel = [0, 0]; } if (d.item) sel = d.item.split('-').map(Number); painel(); ultimaSel(); return; }
  if (d.parede) { wM = d.parede; desenha(); return; }
  if (d.ex) return exemplo(d.ex);
  if (d.novoun) { const w = $('u-w') ? $('u-w').value : 'A', k = d.novoun, ref = P.movs.find(m => m.kind !== 'vao'); $('dlg').close(); return muda(() => { const m = M.padrao(k, ref), u0 = R && R.us[0]; m.par = w; if (P.amb === 'banheiro' && u0 && u0.r && P.movs[0].kind === 'gab') { const c = M.limites(P, 'A').cE, x = c === null ? 0 : Math.max(0, Math.round(u0.x - c)); if (k === 'aereo') { m.L = P.movs[0].L; m.P = 160; m.antes = P.movs.some(q => q.kind === 'aereo') ? 0 : x; } else if (P.movs.length === 1) P.movs[0].antes = x; }
    const i = P.movs.length && mv().par === w && (mv().kind === 'aereo') === (k === 'aereo') ? iM + 1 : P.movs.length; P.movs.splice(i, 0, m); iM = i; sel = [0, 0]; if (cena) cena.reenquadrar(); }); }
  if (d.modelo) return muda(() => { mv().cols = modelosDe(mv().kind)[d.modelo](); mv().cuba.col = 0; sel = [0, 0]; });
  if (d.cor) return muda(() => P.movs.forEach(m => { if (m.kind === 'vao') return; if (m.corC === m.corF) m.corC = d.cor; m.corF = d.cor; }));
  if (d.fita) { const q = R.pecas[d.fita], ciclo = [[1, 1, 1, 1], [1, 0, 0, 0], [1, 1, 0, 0], [1, 0, 1, 0], [1, 0, 1, 1], [0, 0, 0, 0]], i = ciclo.findIndex(c => c.join() === q.fita.join()); if (/^(rod|fcan)$/.test(q.k)) { avisa('A fita desta peça é fixa.'); return; } return muda(() => P.movs.forEach(m => { if (m.kind !== 'vao') (m.fitas = m.fitas || {})[q.k] = ciclo[(i + 1) % ciclo.length]; })); }
  if (d.ref) { const k = d.ref, a = P.precos[k] || {}; dialogo(`<form class="pil" id="fref"><h2>Marca e código</h2><label class="c">Como pedir na loja<input id="r-t" maxlength="80" value="${esc(a.r || '')}" placeholder="Marca, linha, código"></label><div class="lin"><button class="pri">Salvar</button><button type="button" data-fecha>Cancelar</button></div></form>`); $('fref').onsubmit = ev => { ev.preventDefault(); const r = $('r-t').value.trim(); P.precos[k] = { p: null, ...a, r }; if (!P.exemplo) { cfg.cat[k] = { p: null, ...cfg.cat[k], r }; salvaCfg(); } salva(); $('dlg').close(); desenha(); }; return; }
  if (d.menu) { const p = projs[d.menu]; if (!p) return; const x = dialogo(`<div class="pil"><h2>${esc(p.nome)}</h2><button id="o-ed">Editar nome e cliente</button><button id="o-du">Duplicar projeto</button><button id="o-ex" class="perigo">Excluir projeto</button><button data-fecha>Fechar</button></div>`); $('o-ed').onclick = () => pedeNovo(p); $('o-du').onclick = async () => { const q = copia(p); q.id = novoId(); q.nome += ' (cópia)'; q.criado = Date.now(); for (const f of q.med.fotos) { const a = f.id; f.id = novoId(); let b = await fotoBd('get', a); if (!b && f.a) try { b = window.MPHT ? await MPHT.foto(f.a) : await (await fetch('/_blob/' + f.a)).blob(); } catch {} f.a = null; if (b) await fotoBd('put', f.id, b); else f.falta = 1; } q.med.fotos = q.med.fotos.filter(f => !f.falta); salva(q); x.close(); desenha(); fotosPendentes(); }; $('o-ex').onclick = ev => { if (!ev.target.dataset.certo) { ev.target.dataset.certo = 1; ev.target.textContent = 'Tocar de novo para excluir de vez'; return; } apaga(p); x.close(); desenha(); }; return; }
  if (d['3']) { const a = d['3']; if (a === 'apr') { apr = !apr; barra(); if (cena) { cena.abrir(false); if (apr) { comTampo = true; cena.tampo(true); } cena.cotas(apr ? 0 : cotas); cena.realcar(apr ? null : chave()); setTimeout(() => { cena.tam(); cena.enquadrar(); }, 30); } barra(); return; } if (!cena) return; if (a === 'abre') cena.abrir(!cena.aberto()); if (a === 'tampo') { comTampo = !comTampo; cena.tampo(comTampo); } if (a === 'cotas') { cotas = (cotas + 2) % 3; cena.cotas(cotas); avisa(['Sem medidas', 'Medidas gerais do móvel', 'Todas as medidas. Abra as portas para ver o interior'][cotas]); } if (a === 'centro') cena.enquadrar(); if (a === 'foto') { const b = await cena.foto(); if (b) baixa(arquivo('Apresentacao') + '.png', b); return; } barra(); }
});
$('voltar').onclick = () => { P = null; tela = 'lista'; apr = false; desenha(); };
$('desfaz').onclick = () => { if (!hist.length) return; const s = JSON.parse(hist.pop()), f = P.med.fotos; Object.assign(P, s); P.med.fotos = f; if (iM >= P.movs.length) iM = 0; sel = [0, 0]; ultHist = 0; salva(); desenha(); };
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (P && tela === 'proj' && aba === 'medir' && $('dia')) saiMedir(); }, 120); });

/* ---------- início ---------- */
function comeca(st) {
  carregaLocal(); const v = st && st.tela ? st : guarda.ler('mpht:vista') || {};
  if (/^exemplo/.test(v.id || '')) { exemplo(v.id.split('-')[1]); aba = v.aba || aba; } else if (v.id && projs[v.id]) { abre(projs[v.id]); aba = v.aba || aba; } desenha(); liga();
  setTimeout(() => { if (!online && db) sinal('espera'); }, 10000);
}
const vista = () => ({ tela, id: P && P.id, aba });
addEventListener('pagehide', () => guarda.por('mpht:vista', vista())); document.addEventListener('visibilitychange', () => { guarda.por('mpht:vista', vista()); if (!document.hidden) sujos.forEach(id => envia(id)); });
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(vista);
if (hot && hot.ready) hot.ready(comeca); else comeca((hot && hot.data) || {});
}

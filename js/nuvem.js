/* Arcade do Código: progresso salvo na nuvem (Supabase), igual em todos os aparelhos.
   Usa só fetch na API do Supabase (sem biblioteca), então funciona offline e sincroniza quando a internet volta.
   Regra de ouro: nunca sobrescreve às cegas. Sempre baixa o da nuvem, junta com o do aparelho (fica o melhor
   de cada fase) e só então envia. A chave abaixo é pública por natureza; quem protege os dados são as regras
   RLS do banco (cada pessoa só lê e grava a própria linha). */
(()=>{
const SUPA_URL = 'https://kkveichivvucjcyzhqjs.supabase.co';
const SUPA_KEY = 'sb_publishable_uDb3zIe3FclQBxRSEKtBRA_mEk0WbyP';  // pública por natureza: quem protege são as regras RLS
if (!SUPA_URL || !SUPA_KEY) return;

const K = 'arcade.nuvem.sessao';
let ses = (() => { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } })();
let timer = null, ocupado = false, pendente = false, estado = '';
const guardaSes = s => { ses = s; try { s ? localStorage.setItem(K, JSON.stringify(s)) : localStorage.removeItem(K); } catch (e) {} };

/* ---------- API ---------- */
async function auth(caminho, corpo) {
  const r = await fetch(SUPA_URL + '/auth/v1/' + caminho, { method: 'POST', headers: { apikey: SUPA_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.msg || j.error_description || j.message || ('erro ' + r.status));
  return j;
}
const deSessao = j => ({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, id: j.user && j.user.id, email: j.user && j.user.email });
async function token() {
  if (!ses) return null;
  if (Date.now() < ses.exp - 60000) return ses.at;
  const j = await auth('token?grant_type=refresh_token', { refresh_token: ses.rt });
  guardaSes(deSessao(j));
  return ses.at;
}
async function rest(metodo, qs, corpo, extra) {
  const t = await token();
  const r = await fetch(SUPA_URL + '/rest/v1/arcade_progresso' + (qs || ''), { method: metodo,
    headers: Object.assign({ apikey: SUPA_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, extra || {}),
    body: corpo ? JSON.stringify(corpo) : undefined });
  if (r.status === 401) { guardaSes(null); desenha(); throw new Error('sessão expirada'); }
  if (!r.ok) throw new Error('erro ' + r.status);
  return r.status === 204 ? null : r.json().catch(() => null);
}

/* ---------- sincronizar: baixa, junta, envia ---------- */
async function sincronizar() {
  if (!ses) return;
  if (ocupado) { pendente = true; return; }
  if (!navigator.onLine) { pendente = true; mostra('offline'); return; }
  ocupado = true; mostra('salvando');
  try {
    const linhas = await rest('GET', '?select=dados&user_id=eq.' + ses.id);
    const E = window.ARC_ESTADO, antes = JSON.stringify(E.S);
    if (linhas && linhas[0] && linhas[0].dados) E.juntar(linhas[0].dados);
    if (JSON.stringify(E.S) !== antes) { E.salvarLocal(); if (!E.emJogo()) E.mapa(); }
    await rest('POST', '', { user_id: ses.id, dados: E.S, atualizado: new Date().toISOString() }, { Prefer: 'resolution=merge-duplicates,return=minimal' });
    mostra('ok');
  } catch (e) { pendente = true; mostra(ses ? 'erro' : ''); }
  ocupado = false;
  if (pendente) { pendente = false; setTimeout(sincronizar, 4000); }
}
window.arcadeNuvem = () => { if (!ses) return; clearTimeout(timer); timer = setTimeout(sincronizar, 2500); };
addEventListener('online', () => sincronizar());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizar(); });

/* ---------- tela ---------- */
const css = document.createElement('style');
css.textContent = `
.nv-chip{display:inline-flex;align-items:center;gap:8px;margin-left:8px;min-height:36px;padding:4px 14px;font-size:13px}
.nv-pt{width:8px;height:8px;border-radius:50%;background:#7d7396}
.nv-pt.ok{background:#5fe0c8;box-shadow:0 0 8px #5fe0c8}.nv-pt.salvando{background:#c9b6ff;animation:nvp 1s infinite}
.nv-pt.offline{background:#e9c47c}.nv-pt.erro{background:#ff8f9e}
@keyframes nvp{50%{opacity:.3}}
.nv-fundo{position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:rgba(8,4,20,.7);backdrop-filter:blur(6px);padding:16px}
.nv-caixa{width:min(420px,100%);padding:28px}
.nv-caixa h3{font-family:"Barlow Condensed";font-size:28px;letter-spacing:.04em;margin:0 0 6px}
.nv-caixa p{opacity:.85;margin:0 0 16px;line-height:1.45}
.nv-caixa label{display:block;margin:10px 0 4px;font-size:14px;opacity:.9}
.nv-caixa input{width:100%;box-sizing:border-box;min-height:46px;padding:10px 14px;border-radius:14px;border:1px solid rgba(205,170,255,.42);background:rgba(10,6,24,.7);color:#fff;font-size:16px}
.nv-acoes{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.nv-msg{min-height:22px;margin-top:12px;font-size:14px;color:#ffc2cb}
.nv-msg.bom{color:#9ff0de}`;
document.head.appendChild(css);

const chip = document.createElement('button');
chip.className = 'bt2 nv-chip'; chip.type = 'button';
const zerar = document.getElementById('zerar');
zerar.parentNode.insertBefore(chip, zerar);
const TXT = { ok: 'Salvo na nuvem', salvando: 'Salvando…', offline: 'Sem internet: salvo aqui e envio depois', erro: 'Não consegui salvar: tento de novo', '': 'Na nuvem' };
function mostra(e) { estado = e; desenha(); }
function desenha() {
  chip.innerHTML = ses ? '<span class="nv-pt ' + estado + '"></span>' + (TXT[estado] || TXT['']) : '<span class="nv-pt"></span>Entrar para salvar na nuvem';
  chip.title = ses ? 'Conectada como ' + ses.email + '. Toque para sair.' : 'Salva seu progresso e deixa igual em todos os aparelhos';
}
chip.onclick = () => ses ? sair() : abrir();

function sair() {
  if (!confirm('Sair da conta neste aparelho? Seu progresso continua salvo na nuvem e neste aparelho.')) return;
  token().then(t => t && fetch(SUPA_URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + t } })).catch(() => {});
  guardaSes(null); mostra('');
}
function abrir() {
  const f = document.createElement('div'); f.className = 'nv-fundo';
  f.innerHTML = '<form class="vidro nv-caixa"><h3>Salvar na nuvem</h3><p>Entre com e-mail e senha em cada aparelho. Seu progresso é salvo sozinho e fica igual em todos eles.</p>'
    + '<label for="nvE">E-mail</label><input id="nvE" type="email" autocomplete="email" required>'
    + '<label for="nvS">Senha</label><input id="nvS" type="password" autocomplete="current-password" minlength="6" required>'
    + '<div class="nv-acoes"><button class="bt" type="submit">Entrar</button><button class="bt2" type="button" id="nvC">Criar conta</button><button class="bt2" type="button" id="nvX">Cancelar</button></div><p class="nv-msg" id="nvM" role="status"></p></form>';
  document.body.appendChild(f);
  const m = f.querySelector('#nvM'), em = f.querySelector('#nvE'), se = f.querySelector('#nvS');
  const fecha = () => f.remove();
  f.querySelector('#nvX').onclick = fecha;
  f.addEventListener('click', e => { if (e.target === f) fecha(); });
  const traduz = x => /invalid login/i.test(x) ? 'E-mail ou senha errados.' : /not confirmed/i.test(x) ? 'Confirme o e-mail primeiro: abra o link que chegou na sua caixa de entrada.' : /already registered/i.test(x) ? 'Esse e-mail já tem conta: use Entrar.' : /signups not allowed|disabled/i.test(x) ? 'Novas contas estão desligadas.' : /fetch|network/i.test(x) ? 'Sem internet agora.' : x;
  f.querySelector('form').onsubmit = async e => {
    e.preventDefault(); m.className = 'nv-msg'; m.textContent = 'Entrando…';
    try { guardaSes(deSessao(await auth('token?grant_type=password', { email: em.value.trim(), password: se.value })));
      fecha(); mostra('salvando'); sincronizar();
    } catch (x) { m.textContent = traduz(x.message); }
  };
  f.querySelector('#nvC').onclick = async () => {
    if (!em.reportValidity() || !se.reportValidity()) return;
    m.className = 'nv-msg'; m.textContent = 'Criando…';
    try { const j = await auth('signup', { email: em.value.trim(), password: se.value });
      if (j.access_token) { guardaSes(deSessao(j)); fecha(); mostra('salvando'); sincronizar(); }
      else { m.className = 'nv-msg bom'; m.textContent = 'Conta criada! Abra o e-mail de confirmação e depois toque em Entrar.'; }
    } catch (x) { m.textContent = traduz(x.message); }
  };
  em.focus();
}
desenha();
if (ses) sincronizar();
})();

/* Arcade do Código: "Perguntar ao professor", um chat pequeno com o Gemini em toda fase de código.
   Só aparece quando a aluna aperta o botão "Perguntar". Ao abrir, já lê a fase (pedido, lição, tabelas, código dela)
   e explica o enunciado sozinho; depois ela pode perguntar o que quiser.
   A chave do Gemini fica SÓ no localStorage do navegador dela (nunca no código nem no GitHub).
   Tudo que vem da IA passa por esc() antes de virar HTML. */
(()=>{
const CHAVE='arcade.gemini',MODELOS=['gemini-3.5-flash-lite','gemini-flash-lite-latest','gemini-3.6-flash','gemini-flash-latest'], /* os Lite primeiro: quase não "pensam", então respondem rápido */
 ESPERA=15000; /* ms sem chegar nada antes de tentar o próximo modelo */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pega=()=>{try{return localStorage.getItem(CHAVE)||''}catch(e){return''}};
const guarda=v=>{try{v?localStorage.setItem(CHAVE,v):localStorage.removeItem(CHAVE)}catch(e){}};
const css=`.prof-bt{display:inline-flex;align-items:center;gap:6px}
.prof{position:fixed;right:20px;bottom:20px;z-index:60;width:min(390px,calc(100vw - 24px));height:min(540px,calc(100vh - 100px));display:flex;flex-direction:column;border-radius:22px;border:1px solid var(--lin);background:linear-gradient(160deg,rgba(52,26,104,.92),rgba(16,11,34,.96));backdrop-filter:blur(18px);box-shadow:0 20px 60px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.04) inset;overflow:hidden}
:root[data-theme=light] .prof{background:linear-gradient(160deg,#f6f0ff,#ffffff);color:#1d1433}
.prof header{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--lin)}
.prof header b{flex:1;font-family:"Barlow Condensed";font-size:19px;letter-spacing:.04em;text-transform:uppercase}
.prof header .pt{width:10px;height:10px;border-radius:50%;background:var(--holo);box-shadow:0 0 12px #b27bff}
.prof header button{background:none;border:0;color:inherit;font-size:20px;cursor:pointer;opacity:.7;padding:2px 6px}
.prof.min{height:auto;width:min(290px,calc(100vw - 24px))}.prof.min header b{white-space:nowrap}.prof.min .corpo{display:none!important}.prof.min header{border-bottom:0;cursor:pointer}
.prof.min.nova{border-color:#b27bff;box-shadow:0 0 26px rgba(178,123,255,.55)}
.prof .msgs{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.prof .m{max-width:92%;padding:10px 13px;border-radius:16px;line-height:1.5;font-size:15px}
.prof .m.ia{align-self:flex-start;background:rgba(255,255,255,.06);border:1px solid var(--lin);border-bottom-left-radius:6px}
.prof .m.eu{align-self:flex-end;background:var(--holo);color:#140a2a;border-bottom-right-radius:6px}
.prof .m.er{align-self:stretch;border:1px solid var(--err);color:var(--err);background:rgba(255,92,122,.08)}
.prof .m p{margin:0 0 6px}.prof .m p:last-child{margin:0}
.prof .m code{font-family:"JetBrains Mono",monospace;font-size:13px;background:rgba(0,0,0,.3);padding:1px 5px;border-radius:6px}
.prof .m pre{margin:6px 0;padding:8px 10px;border-radius:10px;background:var(--code);overflow:auto;font-size:13px}
.prof .m pre code{background:none;padding:0}
.prof .pensando{opacity:.7;font-style:italic}
.prof .pensando.vindo{opacity:1;font-style:normal}
.prof form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--lin)}
.prof textarea{flex:1;resize:none;height:44px;border-radius:14px;border:1px solid var(--lin);background:var(--code);color:inherit;padding:10px 12px;font:inherit;font-size:14px}
.prof .env{border:0;border-radius:14px;padding:0 16px;background:var(--holo);color:#140a2a;font-weight:600;cursor:pointer}
.prof .rapidas{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 4px}
.prof .rapidas button{border:1px solid var(--lin);background:rgba(255,255,255,.05);color:inherit;border-radius:999px;padding:5px 11px;font-size:13px;cursor:pointer}
.prof .cfg{padding:16px;line-height:1.55;font-size:15px;overflow:auto}
.prof .cfg ol{padding-left:20px;margin:8px 0}
.prof .cfg input{width:100%;box-sizing:border-box;margin:10px 0;border-radius:12px;border:1px solid var(--lin);background:var(--code);color:inherit;padding:10px 12px;font-family:"JetBrains Mono",monospace;font-size:13px}
.prof .cfg a{color:#c9a2ff}
.prof .rod{font-size:12px;opacity:.65;padding:0 14px 10px;display:flex;justify-content:space-between}
.prof .rod button{background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;font-size:12px}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* markdown mínimo e seguro: escapa tudo e só depois liga negrito, código e blocos */
function md(t){
 const blocos=[];t=String(t).replace(/```[a-zA-Z]*\n?([\s\S]*?)```/g,(_,c)=>{blocos.push(c.replace(/\n$/,''));return'\u0000'+(blocos.length-1)+'\u0000'});
 return esc(t).split(/\n{2,}/).map(p=>'<p>'+p.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')+'</p>').join('')
  .replace(/\u0000(\d+)\u0000/g,(_,i)=>'</p><pre><code>'+esc(blocos[+i])+'</code></pre><p>').replace(/<p><\/p>/g,'')}

/* tabelas e colunas que a fase usa (só para SQL) */
function esquema(f,w){const db=f.db||w.db||'';if(!db)return'';const usadas=new Set([...String(f.s||'').matchAll(/\b(?:FROM|JOIN|INTO|UPDATE|TABLE)\s+([A-Za-z_]\w*)/gi)].map(m=>m[1].toLowerCase()));
 const out=[];for(const m of db.matchAll(/CREATE TABLE\s+(?:IF NOT EXISTS\s+)?([A-Za-z_]\w*)\s*\(([^;]*?)\)\s*;/gi)){if(usadas.size&&!usadas.has(m[1].toLowerCase()))continue;
  out.push(m[1]+': '+m[2].split(',').map(c=>c.trim().split(/\s+/)[0]).filter(c=>c&&!/^(PRIMARY|FOREIGN|UNIQUE|CHECK|CONSTRAINT)$/i.test(c)).join(', '))}
 return out.join('\n')}

let F=null,hist=[],painel=null,espera=null; /* espera = pedido em andamento desta fase */
function regras(){const f=F.f,w=F.w,ling={sql:'SQL',py:'Python',js:'JavaScript',web:'HTML e CSS',soc:'análise de alertas de segurança'}[f.m]||f.m;
 const est=(F.el.querySelector('#estado')||{}).textContent||'',sai=((F.el.querySelector('#saida')||{}).textContent||'').slice(0,600);
 return `Você é o professor do Arcade do Código, um jogo para aprender programação. Sua aluna é a Thai: iniciante, neurodivergente, estuda cibersegurança e quer ser QA.
Como você fala:
- Português do Brasil, frases curtas, palavras simples. Nada de jargão sem explicar.
- Explique em passos pequenos e numerados (no máximo 4). Use uma comparação do dia a dia quando ajudar.
- Traduza para o português os nomes em inglês das colunas e valores que aparecem no pedido (ex.: salary = salário).
- Respostas curtas: no máximo uns 120 palavras. Use **negrito** só para o que importa e \`código\` para nomes de colunas e comandos.
- NUNCA escreva o código completo da solução desta fase, mesmo se ela pedir. Você pode dar um exemplo parecido com OUTRA tabela ou outro caso, e pode apontar onde está o erro no código dela.
${f.tr?'- Esta fase é um TREINO: o pedido não diz qual comando usar de propósito. Não diga o nome do comando; descreva a ideia (ex.: "você precisa ficar só com as linhas em que..."). Só diga o nome do comando se ela pedir isso com todas as letras.':'- Esta fase tem lição: você pode citar os comandos da lição.'}
- Se ela já resolveu, parabenize e explique por que funcionou.

A fase agora:
Linguagem: ${ling}
Módulo: ${w.n}
Fase: ${f.t}
${f.tr?'':'Lição da fase: '+String(f.l||'').slice(0,900)+'\n'}Pedido (enunciado): ${f.task}
${f.m==='sql'?'Tabelas da missão e colunas:\n'+esquema(f,w)+'\n':''}${F.extra?F.extra():`Código que ela escreveu até agora:
${(F.ed&&F.ed.value.trim())||'(vazio)'}`}
${est?'Mensagem do jogo: '+est+'\n':''}${sai&&!/Rode o código/.test(sai)?'Resultado na tela: '+sai+'\n':''}`}

/* O painel pode ser fechado, reaberto ou trocar de fase enquanto o Gemini pensa: a resposta vai para o histórico
   e a tela é redesenhada a partir dele. Resposta de uma fase que já saiu é descartada. */
async function pergunta(txt,auto){if(espera||!F)return;const k=pega();if(!k)return telaChave();
 const h=hist,eu=espera={ac:new AbortController()};h.push({role:'user',parts:[{text:txt}]});if(!auto)bolha('eu',esc(txt));pensando();
 let r,erro;try{r=await chama(k,h,eu.ac.signal,t=>{const b=espera===eu&&painel&&painel.querySelector('.pensando');if(b){b.classList.add('vindo');b.innerHTML=md(t);b.parentNode.scrollTop=b.parentNode.scrollHeight}})}catch(e){erro=e}
 if(espera!==eu)return;
 espera=null;const pz=painel&&painel.querySelector('.pensando');pz&&pz.remove();
 if(erro){h.pop();bolha('er',esc(erro.message));if(erro.chave)setTimeout(()=>{if(painel&&!pega())telaChave()},1800)}
 else{h.push({role:'model',parts:[{text:r}]});bolha('ia',md(r))}
 avisa();
 const t=painel&&painel.querySelector('textarea');t&&t.focus()}
const pensando=()=>bolha('ia pensando','Pensando...');
function cancela(){if(espera){espera.ac.abort();espera=null}}
/* A resposta vem em pedaços (SSE) e aparece enquanto é escrita. O relógio zera a cada pedaço. */
async function chama(k,h,sinal,parcial){let falha;const conta=[];const corpo=JSON.stringify({systemInstruction:{parts:[{text:regras()}]},contents:h,generationConfig:{temperature:.6}});
 const dados=l=>{if(!l.startsWith('data:'))return'';let j;try{j=JSON.parse(l.slice(5))}catch(e){return''}return(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('')};
 for(const m of MODELOS){const ac=new AbortController(),para=()=>ac.abort();let rel=setTimeout(para,ESPERA);sinal.addEventListener('abort',para);let r,j={},t='';
  try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':streamGenerateContent?alt=sse',{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json','x-goog-api-key':k},body:corpo});
   if(!r.ok)j=await r.json().catch(e=>{if(ac.signal.aborted)throw e;return{}});
   else{const le=r.body.getReader(),dec=new TextDecoder();let resto='';for(;;){const{done,value}=await le.read();clearTimeout(rel);if(!done)rel=setTimeout(para,ESPERA);
     resto+=done?dec.decode()+'\n':dec.decode(value,{stream:true});const ls=resto.split(/\r?\n/);resto=ls.pop();const novo=ls.map(dados).join('');if(novo){t+=novo;parcial(t)}if(done)break}}}
  catch(e){if(sinal.aborted)throw e;if(ac.signal.aborted){falha='O Gemini demorou demais para responder. Tente de novo.';conta.push(m+': demorou');continue}
   throw new Error('Não consegui falar com o Gemini. Confira a internet.')}
  finally{clearTimeout(rel);sinal.removeEventListener('abort',para)}
  if(r.status===400&&/API key|API_KEY/i.test(JSON.stringify(j))||r.status===401||r.status===403){const e=new Error('A chave do Gemini não funcionou. Vamos colar de novo.');e.chave=1;guarda('');throw e}
  if(r.ok&&t.trim())return t.trim();
  conta.push(m+': '+(r.ok?'vazio':r.status));
  if(r.ok)falha='O Gemini não mandou resposta. Tente perguntar de outro jeito.';
  else if(r.status===404)falha=falha||'Nenhum modelo do Gemini respondeu.';
  else if(r.status===429)falha='O limite grátis do Gemini acabou por agora. Espere um minutinho e tente de novo.';
  else if(r.status>=500)falha='O Gemini está sobrecarregado. Tente de novo daqui a pouco.';
  else throw new Error('O Gemini respondeu com erro ('+r.status+'). Tente de novo daqui a pouco.')}
 throw new Error(falha+' ('+conta.join(', ')+')')}

function bolha(cl,html){const d=document.createElement('div');d.className='m '+cl;d.innerHTML=html;const box=painel&&painel.querySelector('.msgs');if(!box)return d;box.appendChild(d);box.scrollTop=box.scrollHeight;return d}
function monta(){if(painel)return;painel=document.createElement('section');painel.className='prof';painel.setAttribute('role','dialog');painel.setAttribute('aria-label','Perguntar ao professor');
 painel.innerHTML='<header><span class="pt"></span><b>Professor</b><button type="button" data-min></button><button type="button" aria-label="Fechar" data-x>×</button></header><div class="corpo" style="flex:1;display:flex;flex-direction:column;min-height:0"></div>';
 painel.querySelector('[data-x]').onclick=fechaPainel;document.body.appendChild(painel);
 painel.querySelector('header').onclick=e=>{if(!painel)return;if(e.target.closest('[data-min]')||painel.classList.contains('min')&&!e.target.closest('[data-x]'))minimiza(!painel.classList.contains('min'))};minimiza(false);
 document.addEventListener('keydown',escFecha)}
function minimiza(sim){painel.classList.toggle('min',sim);painel.classList.remove('nova');const b=painel.querySelector('[data-min]'),n=sim?'Abrir de novo':'Minimizar';b.textContent=sim?'▴':'–';b.title=n;b.setAttribute('aria-label',n);b.setAttribute('aria-expanded',String(!sim));
 painel.querySelector('header b').textContent='Professor';if(!sim){const m=painel.querySelector('.msgs');if(m)m.scrollTop=m.scrollHeight}}
/* chegou resposta (ou erro) com o painel minimizado: avisa na barrinha */
function avisa(){if(painel&&painel.classList.contains('min')){painel.classList.add('nova');painel.querySelector('header b').textContent='Já respondi!'}}
const escFecha=e=>{if(e.key==='Escape'&&painel)fechaPainel()};
function fechaPainel(){if(painel){painel.remove();painel=null;document.removeEventListener('keydown',escFecha)}}
function telaChave(){monta();painel.querySelector('.corpo').innerHTML='<div class="cfg"><p><b>Primeira vez? Ligue o professor em 2 minutos.</b></p><ol><li>Abra o <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> e entre com sua conta Google.</li><li>Clique em <b>Create API key</b> (criar chave).</li><li>Copie a chave e cole aqui embaixo.</li></ol><input type="password" placeholder="Cole a chave aqui" autocomplete="off" spellcheck="false"><button class="bt" type="button" data-salva>Salvar e começar</button><p style="font-size:13px;opacity:.75;margin-top:12px">A chave fica guardada só neste navegador. Ela não vai para o GitHub nem para ninguém, só para o Google quando você pergunta.</p></div>';
 const i=painel.querySelector('.cfg input');i.focus();const salva=()=>{const v=i.value.trim();if(v.length<20){i.style.borderColor='var(--err)';return}guarda(v);telaChat(true)};
 painel.querySelector('[data-salva]').onclick=salva;i.onkeydown=e=>{if(e.key==='Enter')salva()}}
function telaChat(explicar){monta();const c=painel.querySelector('.corpo');
 c.innerHTML='<div class="msgs" aria-live="polite"></div><div class="rapidas"><button type="button">Explica de outro jeito</button><button type="button">Por que deu errado?</button><button type="button">Me dá um exemplo parecido</button></div><form><textarea placeholder="Pergunte o que não entendeu..." aria-label="Sua pergunta"></textarea><button class="env" type="submit">Enviar</button></form><div class="rod"><span>Gemini · não dá a resposta pronta</span><button type="button" data-ch>Trocar chave</button></div>';
 hist.forEach(h=>bolha(h.role==='user'?'eu':'ia',h.role==='user'?esc(h.parts[0].text):md(h.parts[0].text)));if(espera)pensando();
 const ta=c.querySelector('textarea'),env=()=>{const v=ta.value.trim();if(v&&!espera){ta.value='';pergunta(v)}};
 c.querySelector('form').onsubmit=e=>{e.preventDefault();env()};ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();env()}};
 c.querySelectorAll('.rapidas button').forEach(b=>b.onclick=()=>pergunta(b.textContent));
 c.querySelector('[data-ch]').onclick=()=>{cancela();if(hist.length&&hist[hist.length-1].role==='user')hist.pop();guarda('');telaChave()};
 if(explicar&&!hist.length)pergunta('Me explica, de um jeito simples, o que esse enunciado está pedindo?',true);else ta.focus()}

window.ARC_PROF={
 abre(ctx){cancela();F=ctx;hist=[];fechaPainel();const ac=ctx.el.querySelector('.acoes');if(!ac)return;
  const b=document.createElement('button');b.className='bt2 prof-bt';b.type='button';b.textContent='Perguntar';b.title='Abre o professor, que explica o enunciado';
  b.onclick=()=>{if(painel&&painel.classList.contains('min')){minimiza(false);return}if(painel){fechaPainel();return}pega()?telaChat(true):telaChave()};
  const dica=ac.querySelector('#dica');dica?dica.after(b):ac.appendChild(b)},
 fecha(){cancela();F=null;hist=[];fechaPainel()}};
})();

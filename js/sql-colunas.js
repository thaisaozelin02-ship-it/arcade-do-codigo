/* Arcade do Código: mostra as colunas das tabelas da missão (com tradução) e avisa quando a consulta usa
   uma coluna que não existe (o alasql devolve NULL calado em vez de dar erro). */
(()=>{
const PT={id:'número (id)',name:'nome',role:'cargo',age:'idade',salary:'salário',module_id:'módulo (id)',email:'e-mail',hired:'contratação',boss_id:'chefe (id)',
deck:'andar da estação',capacity:'capacidade, vagas',item:'item',category:'categoria',qty:'quantidade',price:'preço',crew_id:'tripulante (id)',action:'ação',hour:'hora',ip:'endereço IP',ok:'deu certo? 1 sim, 0 não',
title:'título',status:'situação',budget:'orçamento',leader_id:'líder (id)',start_date:'data de início',mission_id:'missão (id)',username:'nome de usuário',pass_hash:'senha guardada (hash)',last_login:'último login',locked:'bloqueada? 1 sim, 0 não',
day:'dia',kwh:'energia gasta (kWh)',module:'módulo',created:'criado em',severity:'gravidade',amount:'valor',total:'total',date:'data',user_id:'usuário (id)',product_id:'produto (id)',quantity:'quantidade',value:'valor',score:'pontuação'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cache=new Map();
function esquema(db){if(!db)return{};if(cache.has(db))return cache.get(db);const t={};
 for(const m of db.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z_]\w*)\s*\(([\s\S]*?)\)\s*;/gi)){
  t[m[1].toLowerCase()]=m[2].split(/,(?![^(]*\))/).map(c=>c.trim().split(/\s+/)[0]).filter(c=>c&&!/^(PRIMARY|FOREIGN|UNIQUE|CHECK|CONSTRAINT)$/i.test(c))}
 cache.set(db,t);return t}
/* cada coluna numa linha própria: nome de um lado, tradução do outro. Começa sempre escondida (pedido da Thai): abre no botão. */
const TPT={crew:'tripulantes',missions:'missões',modules:'módulos',mission_crew:'liga missões a tripulantes',supplies:'suprimentos',access_log:'registro de acessos',logs:'registros',users:'usuários',orders:'pedidos',products:'produtos',customers:'clientes',accounts:'contas',energy:'energia',alerts:'alertas',employees:'funcionários',logins:'entradas no sistema'};
const css=document.createElement('style');css.textContent=`.tab-lista{margin-top:14px;border-top:1px solid var(--lin);padding-top:10px}
.tab-lista summary{cursor:pointer;min-height:36px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;list-style:none}.tab-lista summary::-webkit-details-marker{display:none}
.tab-lista summary::after{content:"ver colunas ▾";margin-left:auto;color:var(--mut);font-size:14px}.tab-lista[open] summary::after{content:"esconder ▴"}
.tab-lista dl{margin:6px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0 22px}
.tab-lista dl div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:10px;align-items:baseline;padding:6px 0;border-bottom:1px solid rgba(190,150,255,.14)}
.tab-lista dt{font:14.5px "JetBrains Mono",monospace;overflow-wrap:anywhere}.tab-lista dd{margin:0;color:var(--mut);font-size:14.5px;line-height:1.3}
.tab-lista .so{margin:10px 0 0;color:var(--mut);font-size:14.5px}`;document.head.appendChild(css);
function html(tabs,db){const e=esquema(db);
 return tabs.map(t=>{const lo=t.toLowerCase(),cols=e[lo],nome='<span>Tabela</span> <code>'+esc(t)+'</code>'+(TPT[lo]?' <span>'+TPT[lo]+'</span>':'');
  return cols&&cols.length?'<details class="tab-lista"><summary>'+nome+'</summary><dl>'+cols.map(c=>'<div><dt>'+esc(c)+'</dt><dd>'+esc(PT[c]||'')+'</dd></div>').join('')+'</dl>'+(cols.length>3?'<p class="so">Você não precisa de todas. Procure só as que o pedido cita.</p>':'')+'</details>':'<p class="tab-lista">'+nome+'</p>'}).join('')}
const PAL=new Set(('select from where and or not in is null like between as on join left right inner outer full cross group by order having limit offset distinct all union intersect except case when then else end asc desc '+
 'count sum avg min max round coalesce upper lower length substring substr replace instr trim ltrim rtrim abs cast ifnull nullif exists with recursive over partition row_number rank dense_rank lag lead ntile first_value last_value '+
 'insert into values update set delete create table drop alter add column primary key foreign references unique check default index view if begin commit rollback transaction int integer text real string date datetime strftime julianday printf concat true false rows preceding following current row unbounded glob escape trigger after before for each new old raise').split(' '));
function sugere(nome,f,w){const e=esquema(f.db||w.db),n=String(nome).toLowerCase(),tabs=Object.keys(e);
 const usadas=[...String(f.s||'').matchAll(/\b(?:FROM|JOIN)\s+([A-Za-z_]\w*)/gi)].map(m=>m[1].toLowerCase()).filter(t=>e[t]);
 const cols=[...new Set((usadas.length?usadas:tabs).flatMap(t=>e[t]))];if(!cols.length)return'';
 const PTi={data:'date',inicio:'start',início:'start',nome:'name',salario:'salary',idade:'age',cargo:'role',preco:'price',quantidade:'qty',vagas:'capacity',capacidade:'capacity',titulo:'title',hora:'hour',acao:'action',orcamento:'budget',lider:'leader',chefe:'boss',senha:'pass',usuario:'username'};
 const tk=x=>x.split(/_+/).filter(Boolean).map(t=>PTi[t]||t).filter(t=>!/^(of|the|de|do|da)$/.test(t));
 const lev=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
 let best=null,bs=-1;for(const c of cols){const a=tk(n),b=tk(c);let sc=a.filter(t=>b.some(u=>u===t||u.startsWith(t)||t.startsWith(u))).length*10-lev(n,c)/10;if(sc>bs){bs=sc;best=c}}
 const ok=bs>=5||(lev(n,best)<=2&&n.length>3&&best.length>3);
 return '<p class="msg mau aviso-col">'+(ok?'Você quis dizer <code>'+esc(best)+'</code>? ':'')+'As colunas que existem aqui são: '+cols.map(c=>'<code>'+esc(c)+'</code>'+(PT[c]?' ('+esc(PT[c])+')':'')).join(', ')+'.</p>'}
function aviso(code,f,w){try{if((f.eng||w.eng)==='lite'||/\b(CREATE|ALTER|DROP|INSERT|UPDATE|DELETE|WITH|TRIGGER|INDEX|VIEW|PRAGMA)\b/i.test(code))return'';const e=esquema(f.db||w.db),cols=new Set(Object.values(e).flat().map(c=>c.toLowerCase())),tabs=new Set(Object.keys(e));
 if(!cols.size)return'';let s=String(code).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/'(?:[^']|'')*'/g,"''").replace(/"[^"]*"/g,'""').replace(/--.*$/gm,'').replace(/\/\*[\s\S]*?\*\//g,'');
 const ali=new Set();for(const m of s.matchAll(/\bAS\s+([A-Za-z_]\w*)/gi))ali.add(m[1].toLowerCase());
 for(const m of s.matchAll(/\b(?:FROM|JOIN|UPDATE|INTO)\s+([A-Za-z_]\w*)(?:\s+(?:AS\s+)?([A-Za-z_]\w*))?/gi)){tabs.add(m[1].toLowerCase());if(m[2])ali.add(m[2].toLowerCase())}
 for(const m of s.matchAll(/\b(?:WITH|,)\s*([A-Za-z_]\w*)\s*(?:\([^)]*\))?\s+AS\s*\(/gi))tabs.add(m[1].toLowerCase());
 for(const m of s.matchAll(/\)\s+(?:AS\s+)?([A-Za-z_]\w*)/gi))ali.add(m[1].toLowerCase());
 const ruins=new Set();
 for(const m of s.matchAll(/(?<![\w.])([A-Za-z_]\w*)(?:\.([A-Za-z_]\w*))?/g)){const a=m[1].toLowerCase(),b=m[2]&&m[2].toLowerCase();
  if(/^\d/.test(a))continue;const depois=s.slice(m.index+m[0].length);if(/^\s*\(/.test(depois)&&!b)continue;
  if(b){if(!cols.has(b)&&!ali.has(b)&&b!=='*')ruins.add(m[2]);continue}
  if(PAL.has(a)||cols.has(a)||tabs.has(a)||ali.has(a))continue;ruins.add(m[1])}
 if(!ruins.size)return'';if(ruins.size===1){const r=sugere([...ruins][0],f,w);if(r)return r.replace('<p class="msg mau aviso-col">','<p class="msg mau aviso-col">Não achei a coluna <code>'+esc([...ruins][0])+'</code>. ')}const lista=[...ruins].map(r=>'<code>'+esc(r)+'</code>').join(', ');
 return '<p class="msg mau aviso-col">Não achei '+(ruins.size>1?'as colunas ':'a coluna ')+lista+' nas tabelas da missão. Confira os nomes das colunas na caixa "Sua missão": o banco usa os nomes em inglês.</p>'}catch(x){return''}}
const st=document.createElement('style');st.textContent='.tab-usa .tab-cols{margin-top:6px;line-height:1.9}.tab-usa .tab-cols code.col{font-size:12.5px}.tab-usa .tab-cols small{opacity:.75;font-size:12.5px}.aviso-col{margin:10px 0 0}';st.textContent+='.termos{margin-top:12px;padding:10px 14px;border-radius:14px;background:rgba(10,6,24,.45);font-size:14.5px;line-height:1.5}.termos ul{margin:4px 0 0;padding-left:18px}.termos li{margin:3px 0}';document.head.appendChild(st);
/* comando com letra trocada (SLEECT, FORM): diz qual palavra está errada e como se escreve */
const CMDS=['select','from','where','order','group','having','limit','distinct','between','join','inner','left','union','insert','update','delete','values'];
const dist=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]};
function digitou(code,f,w){try{const e=esquema(f.db||w.db),ok=new Set([...PAL,...Object.keys(e),...Object.values(e).flat().map(c=>c.toLowerCase())]);
 const s=String(code).replace(/'(?:[^']|'')*'/g,"''").replace(/"[^"]*"/g,'""').replace(/--.*$/gm,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\bAS\s+[\p{L}_][\p{L}\p{N}_]*/giu,'');
 const semT=String(code).replace(/'(?:[^']|'')*'/g,"''"),av=t=>'<p class="msg mau aviso-col">'+t+'</p>';
 /* comentário escrito como em JavaScript (//) ou Python (#) */
 const cm=/(?:^|[\s;])(\/\/|#)/.exec(semT.replace(/--.*$/gm,'').replace(/\/\*[\s\S]*?\*\//g,''));if(cm)return av('Em SQL, o comentário começa com dois traços: <code>--</code>. Troque o <code>'+cm[1]+'</code> por <code>--</code> e rode de novo.');
 const es=/\bAS\s+([\p{L}_][\p{L}\p{N}_]*)(\s+|\s*-\s*)([\p{L}_][\p{L}\p{N}_]*)/iu.exec(semT);if(es&&!PAL.has(es[1].toLowerCase())&&!PAL.has(es[3].toLowerCase())&&!CMDS.some(x=>dist(es[3].toLowerCase(),x)<=1))return av('O nome depois do <code>AS</code> precisa ser uma palavra só. Junte com _ assim: <code>'+esc(es[1]+'_'+es[3])+'</code>.');
 const rs=/\bAS\s+(order|group|select|from|where|desc|asc|index|set|table|column|default|check|all|any|end|case|on|in|is|no|to|of|by|values|row|rows|primary|unique|array|true|false|use|call)\s*(?:,|\bFROM\b|$)/i.exec(semT);if(rs)return av('<code>'+esc(rs[1])+'</code> é uma palavra que o SQL já usa. O nome é livre, mas não pode ser essa: tente <code>'+esc(rs[1].toLowerCase())+'_1</code> ou outro nome.');
 for(const[p]of s.matchAll(/[\p{L}_][\p{L}\p{N}_]*/gu)){const n=p.toLowerCase();if(ok.has(n)||n.length<3)continue;
  const c=CMDS.map(x=>[dist(n,x),x]).sort((a,b)=>a[0]-b[0])[0];if(c[0]<=(c[1].length>=6?2:1))return '<p class="msg mau aviso-col">Você escreveu <code>'+esc(p)+'</code>. O certo é <code>'+c[1].toUpperCase()+'</code>: confira a ordem das letras.</p>'}
 return''}catch(x){return''}}
/* o pedido não diz algum apelido da solução? Então a tela avisa que o nome é livre (a conferência olha só os valores) */
function livre(f){if(f.k||!f.s)return false;const t=String(f.task).toLowerCase();return[...f.s.replace(/'(?:[^']|'')*'/g,"''").matchAll(/\bAS\s+([A-Za-z_]\w*)(?=\s*(?:,|\bFROM\b|$))/gi)].some(m=>!t.includes(m[1].toLowerCase()))}
/* o pedido fala "engenheiros", mas no banco está engineer: mostra como cada valor está escrito, para ninguém ter que adivinhar */
const VPT={engineer:'engenheiro',scientist:'cientista',pilot:'piloto',commander:'comandante',medic:'médico',cook:'cozinheiro',security:'segurança',active:'ativa',planned:'planejada',done:'terminada',tools:'ferramentas',science:'ciência',food:'comida',life:'suporte à vida',user:'usuário comum',admin:'administrador',login:'entrada',logout:'saída',door:'porta'};
function palavras(f,w){if(!f.s)return'';const db=f.db||w.db||'',t=String(f.task).toLowerCase(),v=new Set();
 for(const m of f.s.replace(/--.*$/gm,'').matchAll(/'([^'%_]{2,})'/g)){const x=m[1];if(VPT[x]&&db.includes("'"+x+"'")&&!new RegExp('(^|[^a-z])'+x+'s?([^a-z]|$)').test(t))v.add(x)}
 return v.size?'<p class="nome-livre">No banco está escrito assim: '+[...v].map(x=>esc(VPT[x])+' = <code>'+x+'</code>').join(', ')+'.</p>':''}
/* termos do pedido que a pessoa não tem como adivinhar: [aparece no pedido, a solução usa, já está explicado no pedido, explicação] */
const TERMOS=[
 [/rede interna|de fora|vieram de dentro/i,/10\.%/,/10\./,'Rede interna = ip que começa com 10. O resto é de fora.'],
 [/texto puro/i,/sha256/i,/sha256/i,'Senha em texto puro = pass_hash que não começa com sha256:'],
 [/valor (?:total )?(?:em|do) estoque|valiosos em estoque|valor total em estoque/i,/qty \* (?:s\.)?price/i,/vezes/i,'Valor em estoque = quantidade (qty) vezes preço (price).'],
 [/\bfolha\b/i,/SUM\((?:\w+\.)?salary/i,/soma dos salários/i,'Folha de pagamento = soma dos salários.'],
 [/salários? anua/i,/\* 12/,/vezes 12|12 salários/i,'Salário anual = salário vezes 12.'],
 [/em milhares/i,/\/ 1000/,/1000/,'Em milhares = dividido por 1000.'],
 [/falh|deram certo|deu certo|sucesso|errou|acertos/i,/\bok\b/,/\bok\b/,'Nos logs, ok = 1 quer dizer que deu certo e ok = 0 que falhou.'],
 [/\bdono|não pertencem a/i,/crew_id/,/crew_id/,'Dono da conta = o tripulante do crew_id. Conta sem dono tem crew_id vazio.'],
 [/nunca entr|já entraram/i,/last_login/,/last_login/,'Quem nunca entrou tem last_login vazio.'],
 [/chefe|subordinad/i,/boss_id/,/boss_id/,'O chefe fica em boss_id: é o id de outra pessoa da própria tabela crew.'],
 [/\blíder|lidera/i,/leader_id/,/leader_id/,'O líder fica em leader_id: é o id de uma pessoa da tabela crew.'],
 [/escalad|em (?:alguma|nenhuma|mais de uma) missão/i,/mission_crew/,/mission_crew/,'Quem está escalado em cada missão fica na tabela mission_crew.'],
 [/rascunho com nome/i,/\bWITH\b/i,/\bWITH\b/,'Rascunho com nome = WITH nome AS ( ... ).'],
 [/tabela temporária/i,/FROM \(/i,/no FROM/,'Tabela temporária = um SELECT entre parênteses depois do FROM.'],
 [/pergunta dentro do SELECT/i,/\(SELECT/i,/^$/,'Pergunta dentro do SELECT = outro SELECT entre parênteses, no lugar de uma coluna.'],
 [/use (?:não )?existe/i,/EXISTS/i,/EXISTS/,'Existe = EXISTS. Não existe = NOT EXISTS.'],
 [/empatad/i,/ORDER BY/i,/^$/,'Empatados = quando dois valores são iguais, a coluna seguinte decide a ordem.'],
 [/lado a lado|na mesma linha|numa linha/i,/,/,/^$/,'Lado a lado = uma coluna para cada número.']];
function termos(f){if(!f.s||f.k)return'';const t=String(f.task),l=TERMOS.filter(([p,s,j])=>p.test(t)&&s.test(f.s)&&!j.test(t)).map(x=>x[3]);return l.length?'<div class="termos"><b>Para entender o pedido</b><ul>'+l.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':''}
/* nomes das colunas que a fase espera, para a mensagem de erro */
function esperadas(f){const c=window.ARC_SQL&&ARC_SQL.colunas(f.s);return c&&c.length?' Colunas esperadas: '+c.map(x=>x.simples?x.expr.split('.').pop():'uma conta ou texto novo').join(', ')+'.':''}
window.ARC_COLS={termos,palavras,esperadas,html,aviso,esquema,sugere,digitou,livre};
})();

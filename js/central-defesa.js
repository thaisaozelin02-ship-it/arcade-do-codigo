/* Arcade do Código: mundo "Central de Defesa" (SOC, trilha Cibersegurança).
   A aluna é a analista: lê o alerta, investiga os registros, marca as provas, decide se é ataque ou alarme falso,
   contém o invasor e escreve o relatório. Tudo é simulado: empresas, pessoas e endereços são inventados
   (os IPs externos são das faixas reservadas para documentação). */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const A=()=>window.ARC;
EXT.modos.soc={n:'Central de Defesa',d:'Leia o alerta, investigue os registros, marque as provas e contenha o invasor.',i:'<path d="M3 5h18v12H3zM8 21h8M12 17v4"/><path d="M6 11h3l2-3 2 6 2-3h3"/>'};

const st=document.createElement('style');st.textContent=`
.soc{display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1.28fr);gap:24px;align-items:start}
.soc .alerta{padding:16px 18px;border-radius:18px;border:1.5px solid var(--err);background:rgba(255,92,122,.1);box-shadow:0 0 26px -10px var(--err)}
.soc .alerta small{display:block;color:var(--err);font-weight:600;letter-spacing:.08em;text-transform:uppercase;font-size:13px}
.soc .alerta b{display:block;font-size:19px;margin:4px 0}.soc .alerta p{margin:0}
.soc .alerta.media{border-color:var(--ouro);background:rgba(233,196,124,.09);box-shadow:0 0 26px -10px var(--ouro)}.soc .alerta.media small{color:var(--ouro)}
.soc .passos{margin:16px 0 0;padding-left:22px;display:grid;gap:4px}
.soc .busca{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.soc .busca input[type=search]{flex:1 1 200px;min-height:44px;border-radius:14px;border:1px solid var(--lin);background:var(--code);color:#e6e9ff;padding:8px 14px;font:15px "JetBrains Mono",monospace}
.soc .busca label{display:flex;gap:8px;align-items:center;font-size:14.5px;min-height:44px;cursor:pointer}
.soc .conta-l{color:var(--mut);font-size:14px;margin:8px 0}
.soc .regs{max-height:430px;overflow:auto;border:1px solid var(--lin);border-radius:18px;background:var(--code);color:#e6e9ff}
.soc .reg{display:grid;grid-template-columns:44px 78px minmax(0,1fr);gap:4px 8px;padding:8px 12px 8px 6px;border-bottom:1px solid rgba(190,150,255,.13);align-items:start}
.soc .reg:last-child{border-bottom:0}.soc .reg.prova{background:rgba(155,92,255,.24);box-shadow:inset 4px 0 0 #c79bff}
.soc .reg .mk{width:44px;height:44px;display:grid;place-items:center;font-size:20px;color:#c9b8ee;border-radius:12px}.soc .reg.prova .mk{color:#ffe08a}
.soc .reg time{font:13.5px/44px "JetBrains Mono",monospace;color:#b6a8dc}
.soc .reg .ents{display:flex;gap:6px;flex-wrap:wrap}
.soc .ent{font:13px "JetBrains Mono",monospace;padding:4px 9px;border-radius:999px;border:1px solid rgba(127,240,255,.4);background:rgba(127,240,255,.08);color:#c9f6ff}
.soc .ent:hover{border-color:#7ff0ff}.soc .ent.cont{border-color:#5fe0c8;background:rgba(95,224,200,.2);color:#aef5e6}
.soc .reg code{display:block;font-size:13.5px;margin-top:6px;overflow-wrap:anywhere;white-space:pre-wrap}.soc .reg em{display:block;font-style:normal;font-size:14px;color:#cbbcf0;margin-top:2px}
.soc .ficha{margin-top:14px;padding:14px 16px;border-radius:18px;border:1px solid rgba(127,240,255,.4);background:rgba(127,240,255,.06)}.soc .ficha p{margin:6px 0 0}.soc .ficha .acoes{margin-top:10px}
.soc .decide{margin-top:18px;padding:16px;border-radius:18px;border:1px solid var(--lin);background:rgba(139,77,255,.1)}
.soc .decide .rot:first-child{margin-top:0}.soc .ver{display:flex;gap:10px;flex-wrap:wrap}
.soc .ver .bt2[aria-pressed=true]{border-color:#c79bff;background:rgba(155,92,255,.45);box-shadow:0 0 18px -4px #9b5cff}
.soc .relat{margin-top:18px;padding:16px;border-radius:18px;border:1px solid var(--ok)}.soc .relat textarea.ed{min-height:120px;margin-top:8px}
.soc .relat pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;max-height:260px;overflow:auto;background:var(--code);color:#e6e9ff;padding:12px;border-radius:14px}
@media(max-width:900px){.soc{grid-template-columns:1fr}}
@media(max-width:560px){.soc .reg{grid-template-columns:44px minmax(0,1fr)}.soc .reg .corpo-r{grid-column:1/-1;padding-left:8px}}`;
document.head.appendChild(st);

/* ---------- a empresa ---------- */
const GENTE=[['ana','PC-01','10.0.0.11'],['rui','PC-02','10.0.0.12'],['bia','PC-03','10.0.0.13'],['leo','PC-04','10.0.0.14'],['caio','PC-05','10.0.0.15'],['duda','PC-06','10.0.0.16']];
const FICHAS={
 ana:'Ana, programadora. Trabalha das 9h às 18h, em São Paulo.',rui:'Rui, do financeiro. Trabalha das 9h às 18h. Cuida dos salários.',bia:'Bia, da equipe de segurança.',leo:'Leo, programador. Trabalha das 8h às 17h.',caio:'Caio, do suporte. Trabalha das 9h às 18h.',duda:'Duda, do RH. Trabalha das 8h às 17h.',admin:'Conta de administrador do servidor. É o alvo preferido de quem ataca.',
 'svc-backup':'Conta de serviço: um programa usa esta conta para fazer a cópia de segurança toda madrugada, às 2h.',
 'SRV-WEB':'Servidor do site da loja. Se for desligado, a loja sai do ar.','SRV-ARQ':'Servidor de arquivos da empresa. Todos usam.','SRV-VPN':'Porta de entrada de quem trabalha de casa.','SRV-MAIL':'Servidor de e-mail da empresa.'};
GENTE.forEach(([u,pc,ip])=>{FICHAS[pc]='Computador de trabalho da conta '+u+'. Endereço: '+ip+'.';FICHAS[ip]='Endereço interno. É o computador '+pc+', da conta '+u+'.'});
const tipo=e=>/^\d+\.\d+\.\d+\.\d+$/.test(e)?'ip':/^(PC|SRV)-/.test(e)?'pc':'conta';
const NOME={ip:'o endereço',conta:'a conta',pc:'o computador'},BOTAO={ip:'Bloquear IP',conta:'Bloquear conta',pc:'Isolar computador'};

/* um registro: hora, IP, conta, computador, texto original, tradução, etiqueta de prova ('' = linha normal) */
const L=(h,ip,u,pc,raw,pt,ev)=>({h,ip,u,pc,raw,pt,ev:ev||''});
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const p2=n=>String(n).padStart(2,'0'),hora=s=>p2(Math.floor(s/3600))+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60),seg=h=>h.split(':').reduce((a,b)=>a*60+ +b,0);
const mais=(h,s)=>hora(seg(h)+s);
/* movimento normal do dia, para a investigação ter o que separar */
function rotina(semente,n,de,ate,fora=[]){const r=rng(semente),a=seg(de),b=seg(ate),gente=GENTE.filter(g=>!fora.includes(g[0])),pick=v=>v[Math.floor(r()*v.length)];
 return Array.from({length:n},()=>{const h=hora(a+Math.floor(r()*(b-a))),[u,pc,ip]=pick(gente),k=Math.floor(r()*4);
  if(k===0){const pg=pick(['/index.html','/products','/cart','/contact']);return L(h,'198.51.100.'+(140+Math.floor(r()*50)),'','SRV-WEB','GET '+pg+' 200 '+(1200+Math.floor(r()*3000))+' bytes','Um cliente abriu uma página do site.')}
  if(k===1)return L(h,ip,u,'SRV-ARQ','file read: /docs/'+pick(['agenda.docx','notes.txt','manual.pdf','ideas.md']),'Abriu um arquivo comum de trabalho.');
  if(k===2)return L(h,ip,u,pc,'browser open: https://'+pick(['docs','wiki','mail'])+'.nebula.example','Abriu um site interno da empresa.');
  return L(h,ip,u,pc,'screen unlocked','Desbloqueou a tela do computador.')})}
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const junta=(...v)=>v.flat().sort((a,b)=>a.h<b.h?-1:a.h>b.h?1:0);

/* ---------- os casos ---------- */
const F=[
{t:'Caso 1: a porta que não abriu',sev:'media',al:['Muitas senhas erradas','09:14','A conta admin do site recebeu várias senhas erradas em poucos segundos.'],
 l:'**Força bruta** (brute force) é tentar uma senha atrás da outra até acertar. É como testar todas as chaves de um chaveiro numa porta.\n\nNos registros aparece como `Failed password`: **senha errada**. O IP mostra **de onde** veio a tentativa.',
 task:'Descubra quem está tentando entrar na conta admin. Marque pelo menos 3 provas e bloqueie só o culpado.',
 logs:junta(rotina(11,8,'09:00:00','09:30:00'),rep(8,i=>L(mais('09:14:01',i*3),'203.0.113.50','admin','SRV-WEB','Failed password for admin from 203.0.113.50','Senha errada para a conta admin.','f'))),
 fichas:{'203.0.113.50':'Endereço de fora da empresa. Nenhum funcionário usa. Já apareceu em listas de ataques.'},
 v:'ataque',cont:['203.0.113.50'],prova:{f:[3,'quais linhas mostram senha errada, uma atrás da outra?']},
 inoc:{admin:'As senhas falharam: ninguém entrou na conta admin. Quem precisa ser barrado é o endereço que tenta.'},
 dicas:['Escreva Failed na busca. Failed quer dizer "falhou".','Olhe o IP dessas linhas. É sempre o mesmo? Clique nele para ver a ficha.','São 3 decisões: marque 3 linhas de senha errada, escolha "É um ataque" e bloqueie o IP que se repete.'],
 fim:'Era força bruta. O invasor errou todas as senhas e você fechou a porta antes que ele acertasse.'},

{t:'Caso 2: segunda-feira de manhã',sev:'media',al:['Senhas erradas na conta duda','08:05','A conta duda errou a senha 4 vezes seguidas.'],
 l:'Nem todo alerta é ataque. Um **alarme falso** (false positive) é quando o sistema se assusta com algo normal.\n\nAntes de decidir, pergunte: **de onde** veio? É o computador da própria pessoa? Existe uma **explicação** nos registros, como um chamado do suporte (`ticket`)?',
 task:'Descubra se alguém está atacando a conta duda. Marque 2 linhas de senha errada e a linha que explica o motivo.',
 logs:junta(rotina(22,9,'08:00:00','08:40:00',['duda']),rep(4,i=>L(mais('08:05:10',i*14),'10.0.0.16','duda','PC-06','Failed password for duda from 10.0.0.16','Senha errada para a conta duda.','f')),
  [L('08:01:00','','duda','SRV-MAIL','password expired for duda (90 days)','A senha da conta duda venceu: já tinha 90 dias.','m'),L('08:12:30','10.0.0.15','caio','PC-05','ticket #481: password reset for duda, identity confirmed','Chamado 481: o suporte trocou a senha da Duda e confirmou que era ela.','m'),L('08:14:05','10.0.0.16','duda','PC-06','Accepted password for duda from 10.0.0.16','Senha certa: a conta duda entrou.','o')]),
 v:'falso',cont:[],prova:{f:[2,'quais linhas dispararam o alerta?'],m:[1,'qual linha explica por que a senha parou de funcionar ou como isso foi resolvido?']},
 dicas:['Clique no IP das senhas erradas. De quem é esse computador?','Escreva duda na busca e leia a história na ordem da hora, de cima para baixo.','A senha venceu e o suporte trocou. Marque 2 senhas erradas e uma dessas explicações. Ninguém precisa ser bloqueado.'],
 fim:'Alarme falso! A senha da Duda venceu no fim de semana. Bloquear a conta teria atrapalhado o trabalho dela à toa.'},

{t:'Caso 3: dessa vez, abriu',sev:'alta',al:['Login fora do horário','02:41','A conta rui entrou pela VPN de madrugada, depois de várias senhas erradas.'],
 l:'O perigo de verdade está na palavra `Accepted`: **senha aceita**. Muitos `Failed` e depois um `Accepted` do **mesmo IP** quer dizer que o invasor acertou.\n\nAí não basta bloquear o IP: ele já sabe a senha e pode voltar de outro lugar. É preciso bloquear **a conta também**.',
 task:'Mostre como o invasor entrou e o que ele fez depois. Marque 3 senhas erradas, a entrada e o arquivo aberto. Depois, contenha tudo que ele controla.',
 logs:junta(rotina(33,9,'02:00:00','03:10:00',['rui','ana']),rep(9,i=>L(mais('02:38:02',i*17),'198.51.100.23','rui','SRV-VPN','Failed password for rui from 198.51.100.23','Senha errada para a conta rui.','f')),
  [L('02:41:09','198.51.100.23','rui','SRV-VPN','Accepted password for rui from 198.51.100.23','Senha certa: alguém entrou na conta rui.','s'),L('02:44:30','198.51.100.23','rui','SRV-ARQ','file read: /finance/payroll.xlsx','Abriu a planilha de salários.','a'),
   L('02:15:12','10.0.0.11','ana','PC-01','Failed password for ana from 10.0.0.11','Senha errada para a conta ana.'),L('02:15:20','10.0.0.11','ana','PC-01','Accepted password for ana from 10.0.0.11','Senha certa: a conta ana entrou.'),L('02:10:00','10.0.0.13','bia','PC-03','ticket #502: ana on night duty until 04:00','Chamado 502: a Ana está de plantão até as 4h.')]),
 fichas:{'198.51.100.23':'Endereço de fora da empresa. A conta rui nunca usou este endereço antes.'},
 v:'ataque',cont:['198.51.100.23','rui'],prova:{f:[3,'quais linhas mostram as tentativas que falharam?'],s:[1,'em qual linha o invasor conseguiu entrar?'],a:[1,'o que ele abriu depois de entrar?']},
 inoc:{ana:'A Ana errou uma vez no próprio computador e estava de plantão.'},
 dicas:['Clique na conta rui e depois em "Ver só os registros".','Procure a linha com Accepted que vem do mesmo IP das senhas erradas. O que acontece 3 minutos depois?','Contenha 2 coisas: o IP de fora e a conta rui.'],
 fim:'O invasor descobriu a senha e chegou aos salários. Você tirou dele o caminho (o IP) e a chave (a conta).'},

{t:'Caso 4: uma senha, muitas portas',sev:'media',al:['Falhas espalhadas','11:00','Várias contas tiveram uma única senha errada nesta manhã.'],
 l:'Se errar muitas vezes na mesma conta, ela trava. Então o atacante esperto faz o contrário: testa **uma senha comum em várias contas**. Isso é **password spraying**.\n\nCada conta tem só um erro, e parece normal. O segredo é olhar pelo **IP**, e não pela conta.',
 task:'Ache o endereço que testou várias contas. Marque pelo menos 4 provas e bloqueie o culpado.',
 logs:junta(rotina(44,14,'10:20:00','11:20:00'),GENTE.map(([u],i)=>L(mais('10:28:15',i*317),'192.0.2.77',u,'SRV-VPN','Failed password for '+u+' from 192.0.2.77','Senha errada para a conta '+u+'.','f')),
  [L('10:41:03','10.0.0.14','leo','PC-04','Failed password for leo from 10.0.0.14','Senha errada para a conta leo.'),L('10:41:11','10.0.0.14','leo','PC-04','Accepted password for leo from 10.0.0.14','Senha certa: a conta leo entrou.')]),
 fichas:{'192.0.2.77':'Endereço de fora da empresa. Primeira vez que aparece nos registros.'},
 v:'ataque',cont:['192.0.2.77'],prova:{f:[4,'quais senhas erradas vieram todas do mesmo endereço de fora?']},
 inoc:{leo:'O Leo errou uma vez no próprio computador e entrou logo depois.','10.0.0.14':'Este é o computador do Leo. Ele só digitou errado uma vez.'},
 dicas:['Busque Failed e compare os IPs das linhas.','Um dos erros é do Leo, no computador dele. Esse não conta.','O IP que começa com 192 tentou 6 contas diferentes. Marque 4 dessas linhas e bloqueie esse IP.'],
 fim:'Era password spraying. Olhando conta por conta ninguém perceberia. Você viu o padrão pelo IP.'},

{t:'Caso 5: o vizinho barulhento',sev:'alta',al:['Varredura de portas','14:02','Um endereço testou várias portas do servidor do site.'],
 l:'Uma **varredura de portas** (port scan) é bater em todas as portas de um servidor para ver quais abrem. Atacantes fazem isso. A **equipe de segurança também**, para achar problemas antes.\n\nPor isso, sempre procure se havia uma **mudança autorizada** (`change`) naquele horário.',
 task:'Descubra quem fez a varredura e se tinha autorização. Marque 2 linhas da varredura e a linha que prova a sua decisão.',
 logs:junta(rotina(55,14,'13:30:00','14:40:00'),[[22,'acesso remoto'],[80,'site'],[443,'site seguro'],[445,'arquivos'],[3306,'banco de dados'],[3389,'área de trabalho remota']].map(([p,n],i)=>L(mais('14:02:00',i*2),'10.0.0.200','','SRV-WEB','connection attempt from 10.0.0.200 to port '+p,'Testou a porta '+p+' ('+n+').','p')),
  [L('13:45:00','10.0.0.13','bia','PC-03','change CHG-118 approved: vulnerability scan 14:00-15:00, source 10.0.0.200','Mudança 118 aprovada: teste de segurança das 14h às 15h, feito pelo endereço 10.0.0.200.','c')]),
 fichas:{'10.0.0.200':'Endereço interno. É a máquina de testes da equipe de segurança.'},
 v:'falso',cont:[],prova:{p:[2,'quais linhas mostram as portas sendo testadas?'],c:[1,'qual linha mostra se o teste estava autorizado?']},
 dicas:['Clique no IP que testou as portas. Ele é de dentro ou de fora?','Busque change e confira o horário e o endereço.','A mudança CHG-118 autoriza esse IP nesse horário. Marque essa linha e 2 da varredura.'],
 fim:'Alarme falso, com prova. Horário e endereço batem com a mudança aprovada. Sem ela, seria um caso grave.'},

{t:'Caso 6: o computador que liga para casa',sev:'alta',al:['Conexões repetidas','10:20','O computador PC-06 fala com um endereço desconhecido de minuto em minuto.'],
 l:'Um programa malicioso (**malware**) costuma "ligar para casa": de tempos em tempos ele pergunta ao dono o que fazer. Isso se chama **beaconing**. A pista é o **ritmo certinho**, como um relógio.\n\nDesconfie de nomes com duas terminações, como `foto.jpg.exe`: o final `.exe` é um **programa**.',
 task:'Ache o programa que começou tudo e as conexões que ele fez. Marque o programa e 3 conexões. Depois, contenha o computador e o endereço de fora.',
 logs:junta(rotina(66,14,'10:00:00','10:40:00',['duda']),[L('10:11:20','10.0.0.16','duda','SRV-MAIL','mail received: "Overdue invoice" attachment invoice.pdf.exe','Chegou um e-mail "Fatura atrasada" com um anexo.','o'),L('10:13:02','10.0.0.16','duda','PC-06','process started: invoice.pdf.exe','O programa invoice.pdf.exe começou a rodar.','e')],
  rep(8,i=>L(mais('10:14:00',i*60),'203.0.113.91','','PC-06','outbound connection to 203.0.113.91:443 (312 bytes)','O computador mandou um recado pequeno para fora.','b')),
  rep(4,i=>L(mais('10:03:40',i*550),'192.0.2.10','','PC-03','outbound connection to 192.0.2.10:443 (update check)','O computador procurou atualizações.'))),
 fichas:{'203.0.113.91':'Endereço de fora. Criado há 2 dias. Nenhum outro computador da empresa fala com ele.','192.0.2.10':'Servidor oficial de atualizações do sistema. Todos os computadores usam.'},
 v:'ataque',cont:['PC-06','203.0.113.91'],tolera:['duda','10.0.0.16'],prova:{e:[1,'qual programa começou a rodar pouco antes das conexões?'],b:[3,'quais conexões se repetem de minuto em minuto?']},
 inoc:{'PC-03':'O PC-03 só procurava atualizações no servidor oficial.','192.0.2.10':'Este é o servidor oficial de atualizações.'},
 dicas:['Clique em PC-06 e veja só os registros dele.','Olhe os minutos: 10:14, 10:15, 10:16... E o que começou às 10:13?','Isole o PC-06 e bloqueie o IP que recebe os recados.'],
 fim:'Era malware escondido num anexo. Isolar o computador corta a conversa e impede que ele contamine os outros.'},

{t:'Caso 7: em dois lugares ao mesmo tempo',sev:'alta',al:['Viagem impossível','09:20','Uma mesma conta entrou de dois lugares muito distantes em 18 minutos.'],
 l:'**Viagem impossível** (impossible travel) é quando a conta aparece em duas cidades sem dar tempo de viajar. Uma das entradas não é da pessoa.\n\nA cidade não aparece no registro: ela está na **ficha do IP**. Cuidado com quem usa a **VPN** da empresa.\n\nA partir daqui, a tradução começa desligada. Tente ler primeiro; se precisar, ligue.',
 task:'Descubra qual conta foi roubada. Marque a entrada verdadeira, a entrada falsa e o que o invasor configurou no e-mail. Depois, contenha.',
 logs:junta(rotina(77,18,'08:40:00','10:00:00',['ana','leo']),[L('09:02:11','10.0.0.11','ana','PC-01','Accepted password for ana from 10.0.0.11','Senha certa: a conta ana entrou.','n'),L('09:20:37','198.51.100.60','ana','SRV-MAIL','Accepted password for ana from 198.51.100.60','Senha certa: a conta ana entrou no e-mail.','x'),L('09:23:05','198.51.100.60','ana','SRV-MAIL','mail rule created: forward all to box@mail.example','Criou uma regra: mandar cópia de todos os e-mails para fora.','r'),
   L('08:55:00','10.0.0.14','leo','PC-04','Accepted password for leo from 10.0.0.14','Senha certa: a conta leo entrou.'),L('09:15:48','10.0.0.250','leo','SRV-VPN','Accepted password for leo from 10.0.0.250','Senha certa: a conta leo entrou pela VPN.'),L('08:50:00','10.0.0.13','bia','PC-03','ticket #533: leo leaves office 09:00, VPN from phone allowed','Chamado 533: o Leo sai às 9h e pode usar a VPN pelo celular.')]),
 fichas:{'198.51.100.60':'Endereço de fora da empresa. Cidade: Lisboa, Portugal.','10.0.0.11':'Endereço interno, em São Paulo. É o computador PC-01, da conta ana.','10.0.0.250':'Saída da VPN da empresa. Quem está fora do escritório aparece com este endereço.'},
 v:'ataque',cont:['ana','198.51.100.60'],prova:{n:[1,'qual foi a entrada verdadeira, no computador da própria pessoa?'],x:[1,'qual entrada veio de uma cidade distante?'],r:[1,'o que foi configurado no e-mail depois da entrada falsa?']},
 inoc:{leo:'O Leo tinha autorização para usar a VPN pelo celular.','10.0.0.250':'Esta é a VPN da empresa: bloquear deixaria todos de fora.'},
 dicas:['Busque Accepted. Quais contas aparecem duas vezes?','Clique nos IPs dessas contas e compare as cidades.','É a conta ana: São Paulo às 09:02 e Lisboa às 09:20. Veja também o que aconteceu às 09:23.'],
 fim:'A conta da Ana foi roubada, e a regra copiaria todos os e-mails dela para o invasor. No trabalho real, você também apagaria essa regra.'},

{t:'Caso 8: madrugada movimentada',sev:'alta',al:['Muitos dados saindo','03:31','Um grande volume de dados saiu da empresa de madrugada.'],
 l:'**Exfiltração** é roubar dados mandando para fora. Costuma seguir uma ordem: juntar arquivos, **compactar** (`zip`) e **enviar** (`upload`).\n\nMas tamanho não é prova: a **cópia de segurança** (backup) também envia muita coisa. Veja quem enviou, para onde e se é rotina.',
 task:'Separe o roubo da rotina. Marque 3 arquivos copiados e o envio para fora. Depois, contenha a conta, o computador e o destino.',
 logs:junta(rotina(88,8,'01:30:00','04:00:00',['caio','rui','duda']),[L('02:00:00','10.0.0.90','svc-backup','SRV-ARQ','backup job started','Começou a cópia de segurança.'),L('02:48:19','192.0.2.20','svc-backup','SRV-ARQ','upload to 192.0.2.20: backup.tar 40 GB','Enviou a cópia de segurança: 40 GB.'),L('02:48:30','10.0.0.90','svc-backup','SRV-ARQ','backup job finished: ok','A cópia de segurança terminou bem.'),
   L('03:10:44','10.0.0.15','caio','PC-05','Accepted password for caio from 10.0.0.15','Senha certa: a conta caio entrou.','o'),L('03:27:10','10.0.0.15','caio','PC-05','process started: zip -r c.zip /customers','Juntou a pasta de clientes num arquivo só.','o'),L('03:31:52','203.0.113.140','caio','PC-05','upload to 203.0.113.140: c.zip 2.1 GB','Enviou o arquivo c.zip para fora: 2,1 GB.','u')],
  rep(7,i=>L(mais('03:14:05',i*71),'10.0.0.15','caio','SRV-ARQ','file read: /customers/'+['north','south','east','west','vip','cards','contracts'][i]+'.csv','Copiou uma lista de clientes.','d'))),
 fichas:{'203.0.113.140':'Endereço de fora. Site de compartilhar arquivos. A empresa não usa.','192.0.2.20':'Cofre de backup contratado pela empresa. Recebe dados toda madrugada.','10.0.0.90':'Endereço interno. É o servidor de arquivos, SRV-ARQ.'},
 v:'ataque',cont:['caio','PC-05','203.0.113.140'],tolera:['10.0.0.15'],prova:{d:[3,'quais arquivos de clientes foram abertos em sequência?'],u:[1,'em qual linha os dados saíram para um lugar que a empresa não usa?']},
 inoc:{'svc-backup':'O backup roda toda madrugada, às 2h. É rotina.','192.0.2.20':'Este é o cofre de backup da empresa.','SRV-ARQ':'O servidor de arquivos não fez nada errado, e todos precisam dele.'},
 dicas:['Busque upload. São dois envios: clique nos destinos e compare as fichas.','O envio maior é o backup. Siga a conta que fez o envio menor.','Contenha 3 coisas: a conta caio, o PC-05 e o IP que recebeu o c.zip.'],
 fim:'Você não caiu na pegadinha dos 40 GB. E repare: os registros provam que a conta caio fez isso, mas não que foi o Caio. Alguém pode ter usado a senha dele.'},

{t:'Caso 9: o cliente esquisito',sev:'alta',al:['Pedido estranho no site','15:22','O site recebeu endereços com pedaços de SQL.'],
 l:'Na **injeção de SQL**, o atacante escreve comandos de banco de dados num campo do site. Procure `OR 1=1` e `UNION SELECT`.\n\nO número depois do endereço diz se deu certo: `403` é **barrado** e `200` é **aceito**. Uma resposta com **muitos bytes** pode ser um vazamento.',
 task:'Ache o atacante e descubra se ele conseguiu dados. Marque 2 tentativas barradas e a que funcionou. Cuidado com clientes inocentes!',
 logs:junta(rotina(99,20,'15:00:00','15:50:00'),["/login?user=' OR 1=1--","/login?user=admin'--","/products?id=1 OR 1=1"].map((u,i)=>L(mais('15:18:20',i*41),'198.51.100.44','','SRV-WEB','GET '+u+' 403 210 bytes','Tentou enganar o banco de dados. O site barrou.','i')),
  [L('15:22:09','198.51.100.44','','SRV-WEB','GET /products?id=1 UNION SELECT name,password FROM users 200 48211 bytes','Pediu nomes e senhas dos usuários. O site respondeu com muitos dados.','u'),L('15:16:33','198.51.100.130','','SRV-WEB',"GET /search?q=O'Brien 200 1890 bytes","Pesquisou o nome O'Brien no site."),L('15:25:47','198.51.100.131','','SRV-WEB','GET /search?q=european union flag 200 2044 bytes','Pesquisou a bandeira da União Europeia.'),L('15:29:10','198.51.100.132','','SRV-WEB','GET /admin 403 210 bytes','Tentou abrir uma página fechada. O site barrou.')]),
 fichas:{'198.51.100.44':'Endereço de fora. Fez 4 pedidos em 4 minutos, todos fora do comum.','198.51.100.130':'Cliente antigo da loja. Compra todo mês.','198.51.100.131':'Cliente comum. Comprou uma bandeira hoje.','198.51.100.132':'Visitante. Um único pedido.'},
 v:'ataque',cont:['198.51.100.44'],prova:{i:[2,'quais pedidos com SQL o site barrou?'],u:[1,'qual pedido com SQL recebeu 200 e muitos bytes?']},
 inoc:{'SRV-WEB':'Isolar o servidor tira a loja do ar. Aqui basta barrar o atacante, e os programadores consertam a falha.','198.51.100.130':"O'Brien é um sobrenome: o apóstrofo faz parte dele.",'198.51.100.131':'A palavra union aqui é só parte de uma pesquisa comum.','198.51.100.132':'Foi um único pedido, sem SQL, e o site barrou.'},
 dicas:['Busque 1=1 e depois busque union. Nem todo resultado é ataque.','Clique no IP que usou OR 1=1 e veja só os registros dele.','O pedido com UNION SELECT recebeu 200 e 48211 bytes: esse funcionou.'],
 fim:'O pedido com UNION SELECT vazou nomes e senhas. Próximos passos no trabalho real: consertar com consulta parametrizada e trocar as senhas.'},

{t:'Caso 10: a manhã do sequestro',sev:'alta',al:['Arquivos trocando de nome','09:01','Arquivos do servidor estão ganhando o final .locked, um atrás do outro.'],
 l:'**Ransomware** embaralha os arquivos e cobra resgate. Ele quase nunca começa no servidor: entra por **uma pessoa** e pula de computador em computador. Esse pulo é o **movimento lateral**.\n\nInvestigue **de trás para a frente**: quem mudou os arquivos? De qual computador? Como o invasor chegou lá?',
 task:'Monte a história completa. Marque o e-mail falso, o programa que ele abriu, a ligação para fora, o pulo para outro computador e 3 arquivos sequestrados. Contenha tudo que o invasor controla.',
 logs:junta(rotina(110,24,'08:10:00','09:20:00',['leo','rui']),[
   L('08:31:12','10.0.0.14','leo','SRV-MAIL','mail received from finance@nebu1a.example: "Salary review" attachment salary.docm','Chegou um e-mail sobre salário, com anexo. O remetente é nebu1a, com o número 1.','m'),
   L('08:33:40','10.0.0.14','leo','PC-04','process started: powershell -enc SQBFAFgA (parent: WINWORD.EXE)','O Word abriu o PowerShell com um comando escondido.','p'),
   L('08:34:02','203.0.113.200','leo','PC-04','outbound connection to 203.0.113.200:443','O computador falou com um endereço de fora.','c'),
   L('08:50:27','10.0.0.14','leo','PC-02','remote login: leo from 10.0.0.14 (PC-04) to PC-02','A conta leo pulou do PC-04 para o PC-02.','l'),
   L('08:22:15','10.0.0.13','bia','PC-03','process started: powershell update.ps1 (change CHG-140 approved)','A Bia rodou uma atualização aprovada, a mudança 140.'),
   L('08:40:10','10.0.0.12','rui','SRV-ARQ','file rename: /finance/draft.xlsx -> /finance/march.xlsx','O Rui trocou o nome de uma planilha.'),
   L('08:41:55','10.0.0.12','rui','SRV-ARQ','file rename: /finance/old.xlsx -> /finance/april.xlsx','O Rui trocou o nome de uma planilha.'),
   L('08:28:00','10.0.0.16','duda','SRV-MAIL','mail received from finance@nebula.example: "Vacation calendar"','Chegou um e-mail da empresa sobre férias.')],
  rep(8,i=>L(mais('08:58:30',i*9),'10.0.0.12','leo','SRV-ARQ','file rename: /shared/'+['plan','budget','photos','clients','sales','stock','team','logo'][i]+'.dat -> .locked (from PC-02)','Arquivo sequestrado: ganhou o final .locked.','k'))),
 fichas:{'203.0.113.200':'Endereço de fora. Citado em alertas de ransomware desta semana.'},
 v:'ataque',cont:['PC-04','PC-02','leo','203.0.113.200'],tolera:['10.0.0.14','10.0.0.12'],prova:{k:[3,'quais arquivos ganharam o final .locked?'],l:[1,'como a conta leo chegou ao PC-02?'],c:[1,'com qual endereço de fora o PC-04 falou?'],p:[1,'qual programa o Word abriu no PC-04?'],m:[1,'qual e-mail começou tudo? Leia o remetente letra por letra.']},
 inoc:{bia:'O PowerShell da Bia era uma atualização aprovada.','PC-03':'O PC-03 rodou uma atualização aprovada.',rui:'O Rui só trocou o nome de duas planilhas. Quem usou o computador dele foi a conta leo.','SRV-ARQ':'O servidor é a vítima. Os comandos vinham do PC-02: isolando o PC-02, o ataque para.'},
 dicas:['Busque locked. Qual conta fez isso, e a partir de qual computador?','Clique na conta leo e leia só os registros dela, do último para o primeiro.','Contenha 4 coisas: a conta leo, o PC-04 (onde começou), o PC-02 (para onde pulou) e o IP de fora.'],
 fim:'Você montou o ataque inteiro: e-mail falso, programa escondido, ligação para fora, pulo e sequestro. É assim que uma analista de SOC conta a história de um incidente.'}
].map((f,i)=>({m:'soc',trad:i<6,...f}));

/* confere a decisão; devolve o primeiro problema (um de cada vez, para não confundir) ou null */
function confere(f,{v,provas,cont}){
 if(!v)return{txt:'Escolha primeiro: é um ataque ou um alarme falso?',leve:1};
 if(!provas.length)return{txt:'Marque as provas com a estrela, ao lado de cada linha.',leve:1};
 if(v!==f.v)return{txt:v==='ataque'?'Os registros não mostram um ataque. Veja de onde vieram as ações e procure uma explicação.':'Isso não é alarme falso. Clique no endereço envolvido e leia a ficha.'};
 const ruins=provas.filter(l=>!l.ev).length;
 if(ruins)return{txt:ruins===1?'Uma das linhas marcadas é movimento normal. Confira e desmarque.':ruins+' das linhas marcadas são movimento normal. Confira e desmarque.'};
 for(const[e,[n,q]]of Object.entries(f.prova)){const tem=provas.filter(l=>l.ev===e).length;if(tem<n)return{txt:(tem?'Você achou parte das provas ('+tem+' de '+n+'). Pense: ':'Falta uma prova. Pense: ')+q}}
 const ok=new Set([...f.cont,...(f.tolera||[])]),erro=cont.find(c=>!ok.has(c));
 if(erro)return{txt:'Você conteve '+erro+' sem precisar. '+((f.inoc||{})[erro]||'Não há prova contra '+NOME[tipo(erro)]+' '+erro+'.')+' Desfaça esse bloqueio.'};
 const falta=f.cont.filter(c=>!cont.includes(c));
 if(falta.length)return{txt:'As provas estão certas! Mas o invasor ainda controla '+({ip:'um endereço',conta:'uma conta',pc:'um computador'})[tipo(falta[0])]+'. Clique nele e contenha.'};
 return null}

EXT.motores.soc=(el,f,end,w,k)=>{const{esc,fb,txtL}=A();el.style.maxWidth='none';
 const s={v:'',provas:new Set(),cont:new Set(),ent:'',foco:''};let falhas=0,dicas=0,venceu=false;
 el.innerHTML='<div class="soc"><div class="missao"><div class="alerta '+f.sev+'"><small>Alerta '+(f.sev==='alta'?'grave':'médio')+' · '+f.al[1]+'</small><b>'+esc(f.al[0])+'</b><p>'+esc(f.al[2])+'</p></div><div class="tarefa"><b>Sua missão</b><p>'+esc(f.task)+'</p></div><div class="licao-t">'+txtL(f.l)+'</div><p class="rot">Como investigar</p><ol class="passos"><li>Leia os registros e use a busca.</li><li>Clique num IP, conta ou computador para ver a ficha.</li><li>Marque as provas com a estrela.</li><li>Decida, contenha e encerre o caso.</li></ol><div class="acoes"><button class="bt2" id="dica" type="button">Dica</button></div><ol class="dicas" id="dcs"></ol></div>'+
  '<div class="lado"><label class="rot" for="q" style="margin-top:0">Registros da empresa</label><div class="busca"><input type="search" id="q" placeholder="Buscar: Failed, um IP, uma conta..." autocomplete="off" spellcheck="false"><label><input type="checkbox" id="tr"'+(f.trad?' checked':'')+'> Tradução</label></div><p class="conta-l" id="ct" aria-live="polite"></p><div class="regs" id="regs" tabindex="0" role="region" aria-label="Lista de registros"></div><div id="ficha" aria-live="polite"></div>'+
  '<div class="decide"><p class="rot">Sua decisão</p><div class="ver"><button class="bt2" type="button" data-v="ataque" aria-pressed="false">É um ataque</button><button class="bt2" type="button" data-v="falso" aria-pressed="false">É alarme falso</button></div><p class="conta-l" id="res"></p><div class="acoes"><button class="bt" type="button" id="fecha">Encerrar caso ▸</button></div><p class="msg" id="estado" role="status"></p></div><div id="fim"></div></div></div>';
 const $=q=>el.querySelector(q),est=$('#estado'),provas=()=>f.logs.filter((l,i)=>s.provas.has(i));
 const chip=e=>e?'<button class="ent'+(s.cont.has(e)?' cont':'')+'" type="button" data-e="'+esc(e)+'">'+(s.cont.has(e)?'✓ ':'')+esc(e)+'</button>':'';
 function lista(){const q=$('#q').value.trim().toLowerCase(),tr=$('#tr').checked,topo=$('#regs').scrollTop;
  const vis=f.logs.map((l,i)=>[l,i]).filter(([l])=>(!s.ent||[l.ip,l.u,l.pc].includes(s.ent))&&(!q||[l.h,l.ip,l.u,l.pc,l.raw,l.pt].join(' ').toLowerCase().includes(q)));
  $('#ct').innerHTML='Mostrando '+vis.length+' de '+f.logs.length+(s.ent?' · só <b>'+esc(s.ent)+'</b> <button class="ent" type="button" data-limpa>Ver todos</button>':'');
  $('#regs').innerHTML=vis.map(([l,i])=>{const m=s.provas.has(i);return'<div class="reg'+(m?' prova':'')+'"><button class="mk" type="button" data-p="'+i+'" aria-pressed="'+m+'" aria-label="Marcar como prova o registro das '+l.h+'" title="Marcar como prova">'+(m?'★':'☆')+'</button><time>'+l.h+'</time><div class="corpo-r"><div class="ents">'+chip(l.ip)+chip(l.u)+chip(l.pc)+'</div><code>'+esc(l.raw)+'</code>'+(tr?'<em>'+esc(l.pt)+'</em>':'')+'</div></div>'}).join('')||'<p style="padding:14px;margin:0">Nada encontrado. Tente outra palavra.</p>';
  $('#regs').scrollTop=topo}
 function resumo(){$('#res').textContent='Provas marcadas: '+s.provas.size+' · Contidos: '+([...s.cont].join(', ')||'ninguém')}
 function ficha(){const e=s.foco;if(!e){$('#ficha').innerHTML='';return}const t=tipo(e),c=s.cont.has(e);
  $('#ficha').innerHTML='<div class="ficha"><b class="mono">'+esc(e)+'</b><p>'+esc((f.fichas||{})[e]||FICHAS[e]||'Endereço de fora. Visitante comum do site, sem nada de ruim registrado.')+'</p><div class="acoes"><button class="bt2" type="button" data-so>Ver só os registros</button><button class="bt2" type="button" data-cont>'+(c?'Desfazer':BOTAO[t])+'</button></div></div>'}
 el.querySelector('.soc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('limpa'in d){s.ent='';lista();return}
  if(d.e){s.foco=d.e;ficha();$('#ficha').scrollIntoView({block:'nearest',behavior:'smooth'});return}
  if('so'in d){s.ent=s.foco;$('#q').value='';lista();$('#regs').scrollTop=0;return}
  if(venceu)return;
  if(d.p!==undefined){const i=+d.p;s.provas.has(i)?s.provas.delete(i):s.provas.add(i);lista();resumo();const n=$('[data-p="'+i+'"]');n&&n.focus({preventScroll:true})}
  else if('cont'in d){s.cont.has(s.foco)?s.cont.delete(s.foco):s.cont.add(s.foco);ficha();lista();resumo();$('[data-cont]').focus({preventScroll:true})}
  else if(d.v){s.v=d.v;el.querySelectorAll('[data-v]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}
  else if(b.id==='dica'){if(dicas<f.dicas.length)$('#dcs').insertAdjacentHTML('beforeend','<li>'+esc(f.dicas[dicas++])+'</li>');if(dicas===f.dicas.length)b.disabled=true}
  else if(b.id==='fecha')encerra()});
 $('#q').addEventListener('input',lista);$('#tr').addEventListener('change',lista);
 function encerra(){const r=confere(f,{v:s.v,provas:provas(),cont:[...s.cont]});
  if(r){if(!r.leve)falhas++;est.className='msg mau';est.textContent=r.txt;return}
  venceu=true;est.className='msg bom';est.textContent='Caso resolvido!';$('#fecha').disabled=true;
  relatorio();fb($('#fim'),true,f.fim,'Concluir caso',()=>end(falhas===0&&dicas===0?3:falhas<=2&&dicas<=1?2:1))}
 /* relatório: os fatos vêm prontos; o resumo é ela quem escreve. Fica salvo neste navegador. */
 function relatorio(){const ch='arcade.soc.'+w.id+'-'+k;let salvo='';try{salvo=localStorage.getItem(ch)||''}catch(e){}
  const texto=r=>'RELATÓRIO DE INCIDENTE (laboratório simulado)\n'+f.t+'\nAlerta: '+f.al[0]+', às '+f.al[1]+'\nDecisão: '+(f.v==='ataque'?'ataque confirmado':'alarme falso')+'\nContenção: '+([...s.cont].map(c=>BOTAO[tipo(c)].toLowerCase()+' '+c).join('; ')||'nenhuma, não foi preciso')+'\n\nProvas:\n'+provas().map(l=>'- '+l.h+' '+l.raw).join('\n')+'\n\nResumo:\n'+(r.trim()||'(escreva o que aconteceu)');
  $('#fim').innerHTML='<div class="relat"><b>Relatório do caso</b> (opcional)<p style="margin:6px 0">Conte com suas palavras: o que aconteceu, como você descobriu e o que você fez. Duas ou três frases bastam.</p><textarea class="ed" id="rel" aria-label="Resumo do caso">'+esc(salvo)+'</textarea><pre id="prev" tabindex="0"></pre><div class="acoes"><button class="bt2" type="button" id="copia">Copiar relatório</button></div></div>';
  const t=$('#rel'),pv=()=>{$('#prev').textContent=texto(t.value)};pv();t.oninput=()=>{pv();try{localStorage.setItem(ch,t.value)}catch(e){}};
  $('#copia').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(texto(t.value));b.textContent='Copiado!'}catch(x){const g=getSelection();g.selectAllChildren($('#prev'));b.textContent='Selecionado: aperte Ctrl+C'}setTimeout(()=>{b.textContent='Copiar relatório'},2500)}}
 lista();resumo();
 if(window.ARC_PROF){ARC_PROF.abre({w,f,k,el,extra:()=>'Isto é uma investigação de registros (logs), não é código. NUNCA diga se é ataque ou alarme falso, nem quais linhas marcar, nem o que bloquear: faça perguntas que ajudem a aluna a descobrir. Pode explicar termos e traduzir registros.\nAlerta: '+f.al.join(' | ')+'\nRegistros que ela marcou como prova:\n'+(provas().map(l=>l.h+' '+l.raw).join('\n')||'(nenhum)')+'\nO que ela conteve: '+([...s.cont].join(', ')||'(nada)')+'\nTodos os registros:\n'+f.logs.map(l=>[l.h,l.ip,l.u,l.pc,l.raw].join(' | ')).join('\n')});A().limpar(()=>ARC_PROF.fecha())}
};
EXT.mundos.push({id:'central',n:'Central de Defesa',s:'SOC',c:'#ff8fb3',tr:'seguranca',lv:'Iniciante → avançado',d:'Você é a analista de plantão: investigue alertas, separe ataque de alarme falso e proteja a empresa Nebula.',f:F});
EXT.reliq.central='shield';
window.ARC_SOC={confere,casos:F}; /* usado pelos testes */
})();

/* Arcade do Código: Oficina de Projetos. Projetos reais para o portfólio, feitos no computador
   (DBeaver, VS Code) e publicados no GitHub da aluna. Cada projeto chega como pedido de cliente,
   com história de usuário, critérios de aceite e etapas pequenas com checklist.
   O progresso das etapas fica em localStorage 'arcade.ofi.<id>'. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[['oficina','Oficina de Projetos']],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const A=()=>window.ARC;

EXT.modos.ofi={n:'Oficina',d:'Projeto real para o portfólio: você faz no seu computador (DBeaver, VS Code) e publica no seu GitHub.',i:'<path d="M14 7l3-3 3 3-3 3M17 4v0M4 20l9-9M11 7l6 6"/><path d="M3 21l2-6 4 4z"/>'};

EXT.motores.ofi=(el,f,end)=>{const{esc,cod,fb,txtL}=A();const ch='arcade.ofi.'+f.id;
 let feitas=(()=>{try{return JSON.parse(localStorage.getItem(ch))||[]}catch(e){return[]}})();
 const salva=()=>{try{localStorage.setItem(ch,JSON.stringify(feitas))}catch(e){}};
 const atual=()=>{for(let i=0;i<f.etapas.length;i++)if(!feitas.includes(i))return i;return -1};
 function pinta(){const a=atual(),n=feitas.length,tot=f.etapas.length;
  el.innerHTML='<div class="ofi">'
  +'<div class="ofi-pedido"><span class="tag">Pedido do cliente · '+esc(f.cliente)+'</span><div class="ofi-fala">'+txtL(f.pedido)+'</div>'
  +'<p class="rot">História de usuário</p><div>'+txtL(f.historia)+'</div>'
  +'<p class="rot">Critérios de aceite</p><ul class="ofi-ac">'+f.aceite.map(x=>'<li>'+txtL(x)+'</li>').join('')+'</ul>'
  +'<p class="rot">Você vai usar</p><div>'+txtL(f.usa)+'</div></div>'
  +'<div class="ofi-barra"><span style="width:'+Math.round(n/tot*100)+'%"></span></div><p class="api">'+n+' de '+tot+' etapas</p>'
  +'<ol class="ofi-et">'+f.etapas.map((e,i)=>{const ok=feitas.includes(i),ab=i===a;
    return '<li class="'+(ok?'ok':ab?'ab':'')+'"><button class="ofi-tit" data-i="'+i+'"><span class="s">'+(ok?'✓':i+1)+'</span>'+esc(e.t)+'</button>'
    +(ab||(ok&&aberta===i)?'<div class="ofi-corpo">'+txtL(e.o)+(e.baixa?'<p class="ofi-bx">'+e.baixa.map(([h,n])=>'<a class="bt2" href="'+esc(h)+'" download="'+esc(n)+'">⬇ Baixar '+esc(n)+'</a>').join(' ')+'</p>':'')+(e.cod?cod(e.cod):'')+(e.confere?'<div class="ofi-conf"><b>Confira</b>'+txtL(e.confere)+'</div>':'')
    +(e.dica?'<details><summary>Preciso de uma pista</summary>'+txtL(e.dica)+'</details>':'')
    +(ok?'<button class="bt2" data-des="'+i+'">Desmarcar</button>':'<button class="bt" data-fiz="'+i+'">Fiz esta etapa ✓</button>')+'</div>':'')+'</li>'}).join('')+'</ol>'
  +'<div class="ofi-pedido"><p class="rot">O que entregar</p><ul class="ofi-ac">'+f.entrega.map(x=>'<li>'+txtL(x)+'</li>').join('')+'</ul></div>'
  +(a<0?'<div id="ofiFim"></div>':'')+'</div>';
  if(a<0)fb(el.querySelector('#ofiFim'),true,'Projeto completo! Agora ele é seu: publique no GitHub e coloque no LinkedIn.','Concluir projeto',()=>end(3))}
 let aberta=-1;
 el.onclick=e=>{const t=e.target.closest('[data-fiz],[data-des],.ofi-tit');if(!t)return;
  if(t.dataset.fiz){feitas.push(+t.dataset.fiz);salva();aberta=-1;pinta();el.querySelector('li.ab')?.scrollIntoView({behavior:'smooth',block:'center'})}
  else if(t.dataset.des){feitas=feitas.filter(x=>x!==+t.dataset.des);salva();pinta()}
  else{const i=+t.dataset.i;if(feitas.includes(i)){aberta=aberta===i?-1:i;pinta()}}};
 pinta()};

const css=document.createElement('style');css.textContent=`
.ofi{display:flex;flex-direction:column;gap:14px}.ofi-pedido{padding:18px 20px;border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}
.ofi-fala{font-size:17px;line-height:1.6;margin:10px 0 4px}.ofi-ac{margin:6px 0 0;padding-left:20px}.ofi-ac li{margin:4px 0}
.ofi-barra{height:10px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden}.ofi-barra span{display:block;height:100%;background:linear-gradient(90deg,#3fdcbf,#9b5cff);border-radius:9px;transition:width .4s}
.ofi-et{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.ofi-et li{border-radius:18px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03)}
.ofi-et li.ab{border-color:#c79bff;background:rgba(139,77,255,.12);box-shadow:0 0 22px -10px #9b5cff}.ofi-et li.ok{opacity:.75}
.ofi-tit{all:unset;cursor:pointer;display:flex;gap:12px;align-items:center;padding:12px 16px;width:calc(100% - 32px);font-weight:600}
.ofi-tit .s{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.08);font-size:13px;flex:none}.ofi-et li.ok .s{background:#3fdcbf;color:#06121a}
.ofi-corpo{padding:0 18px 16px 56px}.ofi-corpo details{margin:10px 0}.ofi-corpo summary{cursor:pointer;color:#7ff0d8}.ofi-conf p{margin:4px 0 0}.ofi-fala p,.ofi-ac p{margin:0}.ofi-conf{margin:10px 0;padding:10px 14px;border-radius:14px;background:rgba(63,220,191,.1);border:1px solid rgba(63,220,191,.35)}
.ofi-bx{display:flex;flex-wrap:wrap;gap:8px}.ofi-bx a{text-decoration:none;display:inline-block}
@media(max-width:700px){.ofi-corpo{padding-left:18px}}`;document.head.appendChild(css);

const P=(id,t,x)=>({m:'ofi',id,t,l:x.cliente,x:'',task:x.historia,...x});
const COPIA="Documentos\\portfolio";

EXT.mundos.push({id:'of1',n:'Oficina · SQL',s:'OF',c:'#c79bff',tr:'oficina',lv:'Projeto',d:'Projetos reais de SQL para o seu portfólio, no banco Chinook do DBeaver.',f:[
 P('sql-auditoria','Projeto 1 · Auditoria do faturamento',{
  cliente:'Diretora financeira da loja de música Chinook',
  pedido:'"Vamos passar por uma auditoria externa. Preciso de **provas** de que as nossas notas fiscais estão certas: que o total bate com os itens, que não há registros soltos e que o cadastro está limpo. E quero saber se os seus testes funcionam mesmo."',
  historia:'**Como** diretora financeira, **quero** um conjunto de testes SQL que confira o faturamento, **para** apresentar à auditoria um relatório com PASSOU ou FALHOU em cada regra.',
  aceite:['Cada teste é uma consulta que devolve **quantas falhas** encontrou (0 = passou).','Existe uma consulta final que mostra todos os testes numa tabela: nome do teste, falhas e status (PASS ou FAIL).','Você **provou** que os testes pegam defeitos: quebrou os dados de propósito numa transação, viu os testes falharem e desfez com ROLLBACK.','O repositório no GitHub tem o arquivo auditoria.sql comentado e um README explicando o projeto.'],
  usa:'DBeaver, o banco Chinook (uma cópia!), WITH, LEFT JOIN, GROUP BY, UNION ALL, CASE, BEGIN e ROLLBACK. Feito depois do capítulo SQL 19.',
  etapas:[
   {t:'Prepare a bancada',o:'Nunca teste no banco original. Crie a pasta '+COPIA+'\\auditoria-chinook e copie para lá o arquivo do Chinook (o caminho aparece no DBeaver: clique com o botão direito na conexão "DBeaver Sample Database" → Edit Connection). Renomeie a cópia para **chinook.db**. No DBeaver: Database → New Database Connection → SQLite → escolha a cópia.',
    confere:'a nova conexão abre e mostra 11 tabelas.',dica:'Se não achar o arquivo, procure por Chinook.db na pasta AppData\\Roaming\\DBeaverData.'},
   {t:'Conheça o terreno',o:'Abra um editor SQL (Ctrl + ]) na conexão nova e crie o arquivo **auditoria.sql** na pasta do projeto (File → Save As). Primeira consulta: quantas linhas tem cada tabela importante, numa tabela só (tabela e linhas).',
    cod:`-- 0. Inventário: quantas linhas tem cada tabela
SELECT 'Invoice' AS tabela, COUNT(*) AS linhas FROM Invoice
UNION ALL
SELECT 'InvoiceLine', COUNT(*) FROM InvoiceLine
-- continue: Customer e Track`,confere:'Invoice 412, InvoiceLine 2240, Customer 59, Track 3503.'},
   {t:'Teste 1: o total bate com os itens?',o:'Cada nota (Invoice) tem um Total. Os itens dela estão em InvoiceLine (UnitPrice × Quantity). Escreva uma consulta que conte as notas em que o Total é diferente da soma dos itens. Dinheiro com vírgula pode ter erro de arredondamento: compare com `ABS(a - b) > 0.001` em vez de `<>`.',
    confere:'0 falhas.',dica:'WITH soma AS (SELECT InvoiceId, SUM(UnitPrice * Quantity) AS s FROM InvoiceLine GROUP BY InvoiceId) SELECT COUNT(*) AS falhas FROM Invoice i JOIN soma ON soma.InvoiceId = i.InvoiceId WHERE ABS(i.Total - soma.s) > 0.001'},
   {t:'Teste 2: o preço da venda é o preço da música?',o:'Conte os itens (InvoiceLine) cujo UnitPrice é diferente do UnitPrice da música vendida (Track).',confere:'0 falhas.',dica:'JOIN Track t ON t.TrackId = l.TrackId WHERE l.UnitPrice <> t.UnitPrice'},
   {t:'Teste 3: registros soltos',o:'Três consultas, uma para cada problema: (a) notas sem nenhum item, (b) itens que apontam para uma nota que não existe, (c) clientes sem nenhuma nota. Use LEFT JOIN e `IS NULL`.',confere:'0 falhas nas três.',dica:'(a) FROM Invoice i LEFT JOIN InvoiceLine l ON l.InvoiceId = i.InvoiceId WHERE l.InvoiceLineId IS NULL'},
   {t:'Teste 4: cadastro limpo',o:"Conte: (a) clientes com e-mail vazio ou sem '@', (b) e-mails repetidos (ignorando maiúsculas: `lower(Email)`), (c) músicas sem compositor (Composer IS NULL), (d) artistas sem nenhum álbum.",
    confere:'(a) 0, (b) 0, (c) 978, (d) 71. Os dois últimos **não são erro de faturamento**: são achados de qualidade. Anote-os no README como observações.'},
   {t:'Relatório: uma tabela só',o:"Junte os testes 1 a 4 numa consulta só, com UNION ALL, mostrando teste, falhas e status: `CASE WHEN falhas = 0 THEN 'PASS' ELSE 'FAIL' END`. Os testes de observação (c e d do teste 4) podem ter status 'INFO'.",
    cod:`WITH resultados AS (
  SELECT 'Total bate com itens' AS teste, (SELECT COUNT(*) FROM ...) AS falhas
  UNION ALL
  SELECT 'Preço da venda = preço da música', (SELECT COUNT(*) FROM ...)
)
SELECT teste, falhas,
  CASE WHEN falhas = 0 THEN 'PASS' ELSE 'FAIL' END AS status
FROM resultados;`,confere:'todos PASS, menos os de observação.'},
   {t:'Prove que os testes funcionam',o:'Teste que nunca falha pode estar quebrado. Abra uma transação, **estrague os dados de propósito** e rode o relatório de novo. Depois desfaça.',
    cod:`BEGIN;
UPDATE Invoice SET Total = Total + 1 WHERE InvoiceId = 1;      -- defeito no teste 1
UPDATE InvoiceLine SET UnitPrice = 0.5 WHERE InvoiceLineId = 10; -- defeito no teste 2
DELETE FROM InvoiceLine WHERE InvoiceId = 2;                   -- defeito no teste 3
-- rode aqui o relatório: o que mudou?
ROLLBACK;`,confere:'com os defeitos, os testes 1, 2 e 3 mostram FAIL. Depois do ROLLBACK, tudo PASS de novo. Isso é o que QA chama de teste de mutação.',dica:'No DBeaver, deixe o modo de transação em "Auto-commit" e rode o bloco com Alt + X (executa o script inteiro).'},
   {t:'Organize o arquivo',o:'Deixe o auditoria.sql pronto para alguém ler: um comentário `-- ` antes de cada teste dizendo **o que** ele confere e **por que** isso importa. Ordem: inventário, testes 1 a 4, relatório, prova com ROLLBACK.'},
   {t:'README e GitHub',o:'Na pasta do projeto, crie o README.md com: o objetivo (1 parágrafo), como rodar (baixar o Chinook e abrir no DBeaver), a tabela de resultados, as observações (compositor e artistas) e o que você aprendeu. **Não suba o chinook.db**: crie um arquivo .gitignore com a linha `*.db`. Depois: git init, git add, git commit e publique num repositório público chamado **auditoria-sql-chinook**.',
    confere:'o repositório abre no navegador, o README aparece na página inicial e o .db não está lá.',dica:'Me chame na conversa quando chegar aqui: eu te ajudo a escrever o README, mas quem escreve e publica é você.'}],
  entrega:['auditoria.sql comentado','README.md com resultados e observações','.gitignore com *.db','Repositório público no seu GitHub, com o link no LinkedIn (seção Projetos)']}),
 P('sql-painel','Projeto 2 · Painel de vendas com janelas',{
  cliente:'Gerente comercial da Chinook',
  pedido:'"Toda segunda eu monto planilha na mão para saber como as vendas estão. Quero consultas prontas que respondam: estamos crescendo? Quem vende mais? O que cada país ouve? E quais clientes estão sumindo?"',
  historia:'**Como** gerente comercial, **quero** um conjunto de views SQL com os números do painel, **para** abrir no DBeaver (ou numa ferramenta de BI) e decidir onde agir.',
  aceite:['Cada pergunta do cliente tem uma VIEW com nome claro (por exemplo, vw_crescimento_mensal).','As views usam funções de janela onde fazem sentido (LAG, SUM acumulado, ROW_NUMBER, RANK).','A lista de clientes em risco tem uma regra explicada em palavras no README.','O README traz 3 conclusões escritas por você, com números.'],
  usa:'DBeaver, a cópia do Chinook do Projeto 1, strftime, WITH, LAG, SUM OVER, ROW_NUMBER, RANK, julianday e CREATE VIEW. Feito depois do capítulo SQL 18.',
  etapas:[
   {t:'Nova pasta, mesma cópia',o:'Crie '+COPIA+'\\painel-vendas-sql e o arquivo **painel.sql**. Pode usar a mesma conexão do Projeto 1 (a cópia).'},
   {t:'Faturamento por mês',o:"Some o Total das notas por mês. Use `strftime('%Y-%m', InvoiceDate)` como mês.",confere:'2009-01 = 35.64 e 2009-02 = 37.62.'},
   {t:'Estamos crescendo?',o:'Sobre a consulta anterior (num WITH), mostre para cada mês o faturamento, o do mês anterior (LAG) e o crescimento em %: `ROUND(100.0 * (atual - anterior) / anterior, 1)`.',
    confere:'em 2009-02 o crescimento é 5.6%. Atenção: se você filtrar o mês no WHERE do mesmo SELECT do LAG, o anterior some (vira NULL). Filtre depois, fora do WITH.'},
   {t:'Acumulado do ano',o:'Mostre o faturamento acumulado dentro de cada ano: SUM OVER com PARTITION BY ano e ORDER BY mês.',confere:'o último mês de 2009 tem acumulado 449.46.'},
   {t:'O artista campeão de cada país',o:'Receita por país (BillingCountry) e artista: InvoiceLine → Invoice, Track → Album → Artist. Depois ROW_NUMBER por país para ficar só com o 1º.',
    confere:'Brazil: Os Paralamas Do Sucesso (10.89). USA: The Office (33.83).',dica:'Desempate pelo nome do artista no ORDER BY do OVER, para o resultado não mudar de uma execução para outra.'},
   {t:'O gênero do ano',o:'Para cada ano, o gênero (Genre) que mais faturou, usando RANK.',confere:'Rock vence todos os anos (2009: 178.2).'},
   {t:'Ranking de vendedores',o:'Cada cliente tem um vendedor (Customer.SupportRepId → Employee). Mostre nome do vendedor, faturamento e % do total.',confere:'Jane Peacock 833.04 (35.8%), Margaret Park 775.40 (33.3%), Steve Johnson 720.16 (30.9%).'},
   {t:'Clientes sumindo',o:"Para cada cliente: data da última compra e média de dias entre compras (LAG sobre InvoiceDate, dentro do cliente). Em risco = está sem comprar há mais que o dobro da média dele, contando até '2013-12-31'.",
    confere:'10 clientes em risco.',dica:'WITH d AS (SELECT CustomerId, InvoiceDate, julianday(InvoiceDate) - julianday(LAG(InvoiceDate) OVER (PARTITION BY CustomerId ORDER BY InvoiceDate)) AS gap FROM Invoice) ...'},
   {t:'Transforme em views',o:'Para cada consulta das etapas 3 a 8, crie uma VIEW (CREATE VIEW vw_...). Confira abrindo cada uma com SELECT * FROM vw_....',dica:'Se errar uma view, apague com DROP VIEW vw_nome; e crie de novo.'},
   {t:'Conclusões, README e GitHub',o:'Escreva 3 conclusões para a gerente, cada uma com um número (exemplo de formato: "o país X concentra Y% da receita"). Monte o README (objetivo, como rodar, uma tabela por view, as conclusões), .gitignore com *.db e publique como **painel-vendas-sql**.',
    dica:'Me chame quando chegar aqui: eu reviso as suas conclusões como um gerente faria.'}],
  entrega:['painel.sql com as views comentadas','README.md com tabelas e 3 conclusões suas','Repositório público painel-vendas-sql no seu GitHub']})
]});
EXT.reliq.of1='book';
})();

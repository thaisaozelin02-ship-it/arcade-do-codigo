/* Arcade do Código: SQL Intermediário, parte 1 (capítulos 15 a 17: WITH, funções de janela 1 e 2).
   Mundos com eng:'lite' rodam no SQLite de verdade (sql.js), o mesmo do DBeaver.
   Andaime: começo do capítulo com lacunas (___), meio com o editor vazio, fim "do zero". */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const {AURORA,V,U}=window.ARC_SQL;
/* leituras de energia por dia, para LAG, LEAD e somas acumuladas */
const LEIT=`CREATE TABLE readings (day TEXT, module_id INT, kwh INT);
INSERT INTO readings VALUES ('2026-12-01',1,50),('2026-12-02',1,52),('2026-12-03',1,49),('2026-12-04',1,60),('2026-12-05',1,58),('2026-12-06',1,90),('2026-12-07',1,55),
('2026-12-01',3,120),('2026-12-02',3,118),('2026-12-03',3,125),('2026-12-04',3,130),('2026-12-05',3,128),('2026-12-06',3,127),('2026-12-07',3,200);`;
const AURORA_LITE=AURORA+';\n'+LEIT;
const VL={...V,rd:"INSERT INTO readings VALUES ('2026-12-08',1,57),('2026-12-08',3,140),('2026-12-09',1,99)"};
window.ARC_SQL_LITE={AURORA_LITE,VL};
const M=(id,n,s,c,d,f)=>{EXT.mundos.push({id,n,s,c,tr:'sql',lv:'Intermediário',eng:'lite',db:AURORA_LITE,d,f:f.map(x=>({m:'sql',c:'',...x}))});EXT.reliq[id]='book'};

M('q15','SQL 15 · Rascunhos com nome: WITH','Q15','#33c3a6','WITH (CTE): quebre uma consulta grande em pedaços com nome, como passos de uma receita.',[
 {t:'Primeiro WITH',ve:'Um WITH é um rascunho com nome: você escreve uma consulta, dá um apelido a ela e usa embaixo como se fosse uma tabela.',
  l:'`WITH apelido AS ( consulta )` cria uma tabela temporária que só existe durante essa consulta. Depois do parêntese vem o SELECT que usa o apelido. Esse pedaço tem um nome técnico: **CTE**.',
  x:`WITH big AS (
  SELECT * FROM modules WHERE capacity > 4
)
SELECT name FROM big;`,
  task:"Complete: crie o rascunho engineers com quem tem role 'engineer' e mostre name e salary deles.",
  c:`WITH engineers AS (
  ___
)
SELECT name, salary FROM engineers;`,ts:[U('WITH')],v:V.crew,h:"Dentro do parêntese: SELECT * FROM crew WHERE role = 'engineer'",
  s:`WITH engineers AS (SELECT * FROM crew WHERE role = 'engineer') SELECT name, salary FROM engineers`},
 {t:'Rascunho com contas',ve:'Primeiro você faz a conta num rascunho. Depois filtra o resultado da conta, com calma.',
  l:'O rascunho pode ter GROUP BY e contas. Dê **apelido** às contas (como avg_sal) para usar o nome lá embaixo.',
  x:`WITH per_deck AS (
  SELECT deck, SUM(capacity) AS seats FROM modules GROUP BY deck
)
SELECT deck, seats FROM per_deck WHERE seats > 8;`,
  task:'Complete: calcule a média de salário por role no rascunho pay e mostre só os roles com média acima de 7000 (colunas role e avg_sal).',
  c:`WITH pay AS (
  SELECT role, AVG(salary) AS avg_sal
  FROM crew
  ___
)
SELECT role, avg_sal FROM pay
WHERE ___;`,ts:[U('WITH'),U('GROUP BY')],v:V.crew,h:'GROUP BY role no rascunho; WHERE avg_sal > 7000 embaixo.',
  s:`WITH pay AS (SELECT role, AVG(salary) AS avg_sal FROM crew GROUP BY role) SELECT role, avg_sal FROM pay WHERE avg_sal > 7000`},
 {t:'Rascunho no JOIN',ve:'O rascunho vira uma tabela de verdade: dá até para juntar com outra tabela.',
  l:'Conte num rascunho e depois faça JOIN dele com outra tabela para trocar números por nomes.',
  x:`WITH per AS (
  SELECT module_id, COUNT(*) AS n FROM supplies GROUP BY module_id
)
SELECT * FROM per;`,
  task:'Complete: o rascunho per conta quantas pessoas da tripulação há em cada module_id. Mostre o name do módulo e o n.',
  c:`WITH per AS (
  SELECT module_id, COUNT(*) AS n
  FROM crew
  GROUP BY module_id
)
SELECT m.name, p.n
FROM modules m
___;`,ts:[U('WITH'),U('JOIN')],v:V.crew,h:'JOIN per p ON p.module_id = m.id',
  s:`WITH per AS (SELECT module_id, COUNT(*) AS n FROM crew GROUP BY module_id) SELECT m.name, p.n FROM modules m JOIN per p ON p.module_id = m.id`},
 {t:'Dois rascunhos seguidos',ve:'Como uma receita: o passo 2 usa o que saiu do passo 1.',
  l:'Separe os rascunhos por **vírgula**, com um só WITH no começo: `WITH a AS (...), b AS (SELECT ... FROM a)`. O segundo pode usar o primeiro.',
  x:`WITH stock AS (
  SELECT category, SUM(qty) AS q FROM supplies GROUP BY category
),
low AS (
  SELECT category FROM stock WHERE q < 20
)
SELECT * FROM low;`,
  task:'Crie fails (ip e n = falhas, ok = 0, por ip) e suspects (só os ip de fails com 3 ou mais falhas). Mostre ip e n de suspects.',
  ts:[U('WITH')],v:V.log,h:'WITH fails AS (SELECT ip, COUNT(*) AS n FROM logs WHERE ok = 0 GROUP BY ip), suspects AS (SELECT ip, n FROM fails WHERE n >= 3) SELECT ip, n FROM suspects',
  s:`WITH fails AS (SELECT ip, COUNT(*) AS n FROM logs WHERE ok = 0 GROUP BY ip), suspects AS (SELECT ip, n FROM fails WHERE n >= 3) SELECT ip, n FROM suspects`},
 {t:'Acima da média',ve:'Guarde a média num rascunho de uma linha só. Depois compare cada pessoa com ela.',
  l:'Um rascunho com uma única linha (como a média) pode ser juntado com vírgula no FROM: `FROM crew, m`. Cada pessoa ganha a coluna da média ao lado.',
  x:`WITH m AS (SELECT AVG(capacity) AS avg_cap FROM modules)
SELECT name, capacity FROM modules, m
WHERE capacity < avg_cap;`,
  task:'Mostre name, salary e diff (salary menos a média de todos) de quem ganha acima da média.',
  ts:[U('WITH')],v:V.crew,h:'WITH m AS (SELECT AVG(salary) AS avg_sal FROM crew) SELECT name, salary, salary - avg_sal AS diff FROM crew, m WHERE salary > avg_sal',
  s:`WITH m AS (SELECT AVG(salary) AS avg_sal FROM crew) SELECT name, salary, salary - avg_sal AS diff FROM crew, m WHERE salary > avg_sal`},
 {t:'Consertando o WITH',fix:1,ve:'Erro comum: esquecer a vírgula entre dois rascunhos, ou escrever WITH duas vezes.',
  l:'Leia o erro: "near busy: syntax error" quer dizer que o banco se perdeu logo antes da palavra busy.',
  x:`WITH a AS (SELECT 1 AS x),
b AS (SELECT x + 1 AS y FROM a)
SELECT y FROM b;`,
  task:'Conserte: deveria mostrar o name dos módulos com 2 ou mais pessoas.',
  c:`WITH per AS (SELECT module_id, COUNT(*) AS n FROM crew GROUP BY module_id)
busy AS (SELECT m.name, p.n FROM modules m JOIN per p ON p.module_id = m.id)
SELECT name FROM busy WHERE n >= 2;`,v:V.crew,h:'Falta uma vírgula no fim da primeira linha.',
  s:`WITH per AS (SELECT module_id, COUNT(*) AS n FROM crew GROUP BY module_id), busy AS (SELECT m.name, p.n FROM modules m JOIN per p ON p.module_id = m.id) SELECT name FROM busy WHERE n >= 2`},
 {t:'A escada: WITH RECURSIVE',ve:'Uma escada: o primeiro degrau é fixo, e cada degrau novo nasce do anterior, até chegar na condição de parada.',
  l:'`WITH RECURSIVE` tem duas partes ligadas por UNION ALL: o **começo** (um SELECT fixo) e o **passo** (um SELECT que usa o próprio rascunho). O WHERE do passo é o freio: sem ele, a escada não acaba.',
  x:`WITH RECURSIVE n(x) AS (
  SELECT 1
  UNION ALL
  SELECT x + 1 FROM n WHERE x < 5
)
SELECT x FROM n;`,
  task:'Gere os números de 1 a 12, numa coluna chamada x.',ts:[U('RECURSIVE')],h:'Igual ao exemplo, trocando o 5 por 12.',
  s:`WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 12) SELECT x FROM n`},
 {t:'Calendário sem buracos',ve:'Relatório de verdade não pode pular dias. A escada gera o calendário, e o LEFT JOIN encaixa as leituras.',
  l:"`date(d, '+1 day')` soma um dia a uma data do SQLite. A tabela readings tem day, module_id e kwh. Dias sem leitura aparecem como NULL no LEFT JOIN.",
  x:`WITH RECURSIVE cal(d) AS (
  SELECT '2026-12-01'
  UNION ALL
  SELECT date(d, '+1 day') FROM cal WHERE d < '2026-12-03'
)
SELECT d FROM cal;`,
  task:'Mostre cada dia (coluna d) de 2026-12-01 a 2026-12-10 e o kwh do módulo 1 naquele dia (NULL se não tiver leitura).',
  ts:[U('RECURSIVE'),U('LEFT JOIN')],v:VL.rd,h:"... LEFT JOIN readings r ON r.day = cal.d AND r.module_id = 1",
  s:`WITH RECURSIVE cal(d) AS (SELECT '2026-12-01' UNION ALL SELECT date(d, '+1 day') FROM cal WHERE d < '2026-12-10') SELECT cal.d, r.kwh FROM cal LEFT JOIN readings r ON r.day = cal.d AND r.module_id = 1`},
 {t:'Quem manda em quem',ve:'Um organograma é uma escada também: começa na chefe e desce um nível por vez.',
  l:'A coluna boss_id aponta para o id da chefe. O começo pega quem não tem chefe; o passo junta crew com o próprio rascunho, descendo um nível (lvl + 1).',
  x:`-- só os dois primeiros degraus, escritos à mão:
SELECT id, name, 0 AS lvl FROM crew WHERE boss_id IS NULL
UNION ALL
SELECT id, name, 1 FROM crew WHERE boss_id = 1;`,
  task:'Complete a escada: mostre name e lvl (o nível na hierarquia: a comandante é 0, quem responde a ela é 1, e assim por diante) de toda a tripulação.',
  c:`WITH RECURSIVE chain(id, name, lvl) AS (
  SELECT id, name, 0 FROM crew WHERE boss_id IS NULL
  UNION ALL
  SELECT c.id, c.name, chain.lvl + 1
  FROM crew c JOIN chain ON ___
)
SELECT name, lvl FROM chain;`,ts:[U('RECURSIVE')],v:V.crew,h:'O que falta: c.boss_id = chain.id',
  s:`WITH RECURSIVE chain(id, name, lvl) AS (SELECT id, name, 0 FROM crew WHERE boss_id IS NULL UNION ALL SELECT c.id, c.name, chain.lvl + 1 FROM crew c JOIN chain ON c.boss_id = chain.id) SELECT name, lvl FROM chain`},
 {t:'Do zero: risco por módulo',ve:'Agora sem lacunas. Planeje antes: que rascunhos você precisa? Escreva um de cada vez e rode.',
  l:'Pense em passos: (1) pessoas por módulo, (2) itens zerados (qty <= 0) por módulo, (3) juntar tudo com os módulos. Use LEFT JOIN para não perder módulo vazio e `COALESCE(x, 0)` para trocar NULL por 0.',
  x:`SELECT name, COALESCE(NULL, 0) AS zero FROM modules;`,
  task:'Mostre, para TODOS os módulos: name, people (pessoas da tripulação nele) e empty (itens de supplies com qty <= 0 nele). Sem pessoas ou sem itens, mostre 0.',
  ts:[U('WITH'),U('LEFT JOIN'),U('COALESCE')],v:V.sup,
  h:'WITH p AS (... GROUP BY module_id), e AS (... WHERE qty <= 0 GROUP BY module_id) SELECT m.name, COALESCE(p.n, 0) AS people, COALESCE(e.n, 0) AS empty FROM modules m LEFT JOIN p ... LEFT JOIN e ...',
  s:`WITH p AS (SELECT module_id, COUNT(*) AS n FROM crew GROUP BY module_id), e AS (SELECT module_id, COUNT(*) AS n FROM supplies WHERE qty <= 0 GROUP BY module_id) SELECT m.name, COALESCE(p.n, 0) AS people, COALESCE(e.n, 0) AS empty FROM modules m LEFT JOIN p ON p.module_id = m.id LEFT JOIN e ON e.module_id = m.id`}
]);

M('q16','SQL 16 · Funções de janela: ranking','Q16','#2fb3c9','OVER, PARTITION BY, ROW_NUMBER e RANK: cada linha enxerga as outras sem sumir.',[
 {t:'Olhando pela janela: OVER',ve:'Pense na janela de um ônibus: cada linha continua no seu banco, mas enxerga as outras lá fora.',
  l:'Com GROUP BY, as linhas se juntam numa só. Com `OVER ()`, a conta é feita com a tabela toda, mas **cada linha continua aparecendo**, com o resultado ao lado.',
  x:`SELECT name, salary,
  AVG(salary) OVER () AS avg_all
FROM crew;`,
  task:'Complete: mostre name, salary e payroll (a soma dos salários de todo mundo) em cada linha.',
  c:`SELECT name, salary,
  SUM(salary) ___ AS payroll
FROM crew;`,ts:[U('OVER')],v:V.crew,h:'SUM(salary) OVER () AS payroll',
  s:`SELECT name, salary, SUM(salary) OVER () AS payroll FROM crew`},
 {t:'Janela por grupo: PARTITION BY',ve:'PARTITION BY divide o ônibus em vagões: cada linha só enxerga quem está no mesmo vagão.',
  l:'`OVER (PARTITION BY coluna)` faz a conta separada para cada grupo, mas sem juntar as linhas.',
  x:`SELECT name, deck, capacity,
  MAX(capacity) OVER (PARTITION BY deck) AS deck_max
FROM modules;`,
  task:'Complete: mostre name, role, salary e role_avg (a média do salário do role da pessoa).',
  c:`SELECT name, role, salary,
  AVG(salary) OVER (___) AS role_avg
FROM crew;`,ts:[U('PARTITION BY')],v:V.crew,h:'OVER (PARTITION BY role)',
  s:`SELECT name, role, salary, AVG(salary) OVER (PARTITION BY role) AS role_avg FROM crew`},
 {t:'Longe da média do grupo',ve:'Com a média do grupo do lado, dá para fazer conta com ela na mesma linha.',
  l:'Uma função de janela pode entrar numa conta: `salary - AVG(salary) OVER (...)`.',
  x:`SELECT name, capacity,
  capacity - AVG(capacity) OVER (PARTITION BY deck) AS gap
FROM modules;`,
  task:'Mostre name, role e gap: quanto o salário da pessoa está acima (ou abaixo, negativo) da média do role dela.',
  ts:[U('PARTITION BY')],v:V.crew,h:'salary - AVG(salary) OVER (PARTITION BY role) AS gap',
  s:`SELECT name, role, salary - AVG(salary) OVER (PARTITION BY role) AS gap FROM crew`},
 {t:'Numerando: ROW_NUMBER',ve:'ROW_NUMBER é a fila do pódio: põe todo mundo em ordem e dá a senha 1, 2, 3...',
  l:'`ROW_NUMBER() OVER (ORDER BY coluna DESC)` numera as linhas na ordem que você mandar. O ORDER BY fica **dentro** do OVER.',
  x:`SELECT name, capacity,
  ROW_NUMBER() OVER (ORDER BY capacity DESC) AS pos
FROM modules;`,
  task:'Mostre name, salary e pos: a posição da pessoa no ranking de salário (1 = maior salário).',
  ts:[U('ROW_NUMBER')],v:V.crew,h:'ROW_NUMBER() OVER (ORDER BY salary DESC) AS pos',
  s:`SELECT name, salary, ROW_NUMBER() OVER (ORDER BY salary DESC) AS pos FROM crew`},
 {t:'Empates: RANK',ve:'Na corrida, dois chegam juntos em 4º: os dois ganham 4, e o próximo é o 6º.',
  l:'ROW_NUMBER nunca repete número, nem no empate. `RANK()` dá **o mesmo número** para quem empatou e depois pula. Em modules, dois módulos têm capacity 4.',
  x:`SELECT item, qty,
  RANK() OVER (ORDER BY qty DESC) AS rk
FROM supplies;`,
  task:'Mostre name, capacity e rk: o RANK dos módulos pela capacity (1 = maior).',
  ts:[U('RANK')],h:'RANK() OVER (ORDER BY capacity DESC) AS rk',
  s:`SELECT name, capacity, RANK() OVER (ORDER BY capacity DESC) AS rk FROM modules`},
 {t:'Sem pular: DENSE_RANK',ve:'DENSE_RANK é o pódio sem buracos: depois do empate em 4º, vem o 5º.',
  l:'`DENSE_RANK()` também repete no empate, mas **não pula** o número seguinte.',
  x:`SELECT name, capacity,
  RANK() OVER (ORDER BY capacity DESC) AS rk,
  DENSE_RANK() OVER (ORDER BY capacity DESC) AS dr
FROM modules;`,
  task:'Mostre name, capacity e dr (o DENSE_RANK pela capacity, 1 = maior). Rode o exemplo antes e compare as duas colunas.',
  ts:[U('DENSE_RANK')],h:'DENSE_RANK() OVER (ORDER BY capacity DESC) AS dr',
  s:`SELECT name, capacity, DENSE_RANK() OVER (ORDER BY capacity DESC) AS dr FROM modules`},
 {t:'Ranking dentro do grupo',ve:'Juntando os dois: um pódio separado para cada vagão.',
  l:'PARTITION BY e ORDER BY podem ir juntos no mesmo OVER: `OVER (PARTITION BY grupo ORDER BY coluna DESC)`. A numeração recomeça em 1 em cada grupo.',
  x:`SELECT item, category, qty,
  ROW_NUMBER() OVER (PARTITION BY category ORDER BY qty DESC) AS pos
FROM supplies;`,
  task:'Mostre name, role, salary e pos: a posição da pessoa no ranking de salário DENTRO do role dela.',
  ts:[U('PARTITION BY'),U('ROW_NUMBER')],v:V.crew,h:'ROW_NUMBER() OVER (PARTITION BY role ORDER BY salary DESC) AS pos',
  s:`SELECT name, role, salary, ROW_NUMBER() OVER (PARTITION BY role ORDER BY salary DESC) AS pos FROM crew`},
 {t:'O campeão de cada grupo',ve:'A janela não entra no WHERE. Então: numere num rascunho (WITH) e filtre depois.',
  l:'O WHERE roda **antes** das funções de janela, por isso `WHERE ROW_NUMBER() ...` dá erro. O jeito é: WITH com a numeração, e WHERE pos = 1 embaixo.',
  x:`WITH r AS (
  SELECT item, category, qty,
    ROW_NUMBER() OVER (PARTITION BY category ORDER BY qty DESC) AS pos
  FROM supplies
)
SELECT item, category FROM r WHERE pos = 1;`,
  task:'Mostre name, role e salary só da pessoa mais bem paga de cada role.',
  ts:[U('WITH'),U('ROW_NUMBER')],v:V.crew,h:'Rascunho com ROW_NUMBER() OVER (PARTITION BY role ORDER BY salary DESC) AS pos; depois WHERE pos = 1',
  s:`WITH r AS (SELECT name, role, salary, ROW_NUMBER() OVER (PARTITION BY role ORDER BY salary DESC) AS pos FROM crew) SELECT name, role, salary FROM r WHERE pos = 1`},
 {t:'Os 2 maiores estoques',ve:'Top 2 é a mesma ideia do campeão: só muda o filtro.',
  l:'Com `pos <= 2` você pega os dois primeiros de cada grupo. Esse "top N por grupo" cai muito em entrevista.',
  x:`SELECT 'pense: pos <= 2' AS dica;`,
  task:'Mostre item, category e qty dos 2 itens com maior qty de cada category.',
  ts:[U('ROW_NUMBER')],v:V.sup,h:'Igual à fase anterior, com supplies, PARTITION BY category ORDER BY qty DESC e WHERE pos <= 2',
  s:`WITH r AS (SELECT item, category, qty, ROW_NUMBER() OVER (PARTITION BY category ORDER BY qty DESC) AS pos FROM supplies) SELECT item, category, qty FROM r WHERE pos <= 2`},
 {t:'Consertando a janela',fix:1,ve:'Esta consulta tenta usar a janela no WHERE. Mova a numeração para um rascunho.',
  l:'O erro "misuse of window function" é o banco dizendo: "não posso filtrar por isso aqui".',
  x:`WITH r AS (SELECT name, ROW_NUMBER() OVER (ORDER BY hired) AS pos FROM crew)
SELECT name FROM r WHERE pos = 1;`,
  task:'Conserte: deveria mostrar name, role e hired de quem foi contratado mais recentemente em cada role.',
  c:`SELECT name, role, hired
FROM crew
WHERE ROW_NUMBER() OVER (PARTITION BY role ORDER BY hired DESC) = 1;`,ts:[U('WITH')],v:V.crew,
  h:'WITH r AS (SELECT name, role, hired, ROW_NUMBER() OVER (PARTITION BY role ORDER BY hired DESC) AS pos FROM crew) SELECT ... WHERE pos = 1',
  s:`WITH r AS (SELECT name, role, hired, ROW_NUMBER() OVER (PARTITION BY role ORDER BY hired DESC) AS pos FROM crew) SELECT name, role, hired FROM r WHERE pos = 1`},
 {t:'Do zero: ranking de suspeitos',ve:'Sem lacunas: primeiro conte as falhas por ip, depois dê o ranking. Dois passos.',
  l:'Um analista de SOC (centro de segurança) quer a lista dos IPs com falha de login, do pior para o melhor. Empate divide a posição.',
  x:`SELECT ip, ok FROM logs LIMIT 3;`,
  task:'Mostre ip, fails (quantas falhas de login, ok = 0) e rk (RANK pelo número de falhas, 1 = mais falhas), só dos ip que falharam.',
  ts:[U('RANK')],v:V.log,h:'WITH f AS (SELECT ip, COUNT(*) AS fails FROM logs WHERE ok = 0 GROUP BY ip) SELECT ip, fails, RANK() OVER (ORDER BY fails DESC) AS rk FROM f',
  s:`WITH f AS (SELECT ip, COUNT(*) AS fails FROM logs WHERE ok = 0 GROUP BY ip) SELECT ip, fails, RANK() OVER (ORDER BY fails DESC) AS rk FROM f`}
]);

M('q17','SQL 17 · Janelas no tempo','Q17','#2a9ee0','LAG, LEAD, soma acumulada e média móvel: compare cada dia com os anteriores.',[
 {t:'O retrovisor: LAG',ve:'LAG é o retrovisor: mostra o valor da linha de trás. LEAD é o farol: mostra o da frente.',
  l:'`LAG(coluna) OVER (ORDER BY dia)` traz o valor da linha anterior. Na primeira linha não há anterior, então vem NULL. A tabela readings tem day, module_id e kwh (energia gasta no dia).',
  x:`SELECT day, kwh,
  LAG(kwh) OVER (ORDER BY day) AS prev
FROM readings
WHERE module_id = 3;`,
  task:'Complete: mostre day, kwh e prev (o kwh do dia anterior) do módulo 1.',
  c:`SELECT day, kwh,
  ___ OVER (ORDER BY day) AS prev
FROM readings
WHERE module_id = 1;`,ts:[U('LAG')],v:VL.rd,h:'LAG(kwh) OVER (ORDER BY day) AS prev',
  s:`SELECT day, kwh, LAG(kwh) OVER (ORDER BY day) AS prev FROM readings WHERE module_id = 1`},
 {t:'Quanto mudou',ve:'Hoje menos ontem: é assim que se acha um salto.',
  l:'Faça conta com o LAG: `kwh - LAG(kwh) OVER (...)`. No primeiro dia o resultado é NULL (não tem ontem).',
  x:`SELECT day, kwh - LAG(kwh) OVER (ORDER BY day) AS diff
FROM readings WHERE module_id = 1;`,
  task:'Complete: mostre day, kwh e diff (hoje menos ontem) do módulo 3.',
  c:`SELECT day, kwh,
  kwh - ___ AS diff
FROM readings
WHERE module_id = 3;`,ts:[U('LAG')],v:VL.rd,h:'kwh - LAG(kwh) OVER (ORDER BY day) AS diff',
  s:`SELECT day, kwh, kwh - LAG(kwh) OVER (ORDER BY day) AS diff FROM readings WHERE module_id = 3`},
 {t:'Retrovisor por módulo',ve:'Sem PARTITION, o primeiro dia do módulo 3 olharia o último do módulo 1. Errado! Cada módulo tem o seu retrovisor.',
  l:'`LAG(kwh) OVER (PARTITION BY module_id ORDER BY day)`: o retrovisor recomeça em cada módulo.',
  x:`SELECT module_id, day, kwh,
  LAG(kwh) OVER (ORDER BY module_id, day) AS errado
FROM readings;`,
  task:'Mostre module_id, day, kwh e prev (kwh do dia anterior do MESMO módulo), para todos os módulos.',
  ts:[U('LAG'),U('PARTITION BY')],v:VL.rd,h:'LAG(kwh) OVER (PARTITION BY module_id ORDER BY day) AS prev',
  s:`SELECT module_id, day, kwh, LAG(kwh) OVER (PARTITION BY module_id ORDER BY day) AS prev FROM readings`},
 {t:'O farol: LEAD',ve:'LEAD olha para a frente: o valor da próxima linha.',
  l:'`LEAD(coluna) OVER (ORDER BY dia)` traz o valor da linha seguinte. Na última, vem NULL.',
  x:`SELECT day, LEAD(day) OVER (ORDER BY day) AS next_day
FROM readings WHERE module_id = 1;`,
  task:'Mostre day, kwh e next_kwh (o kwh do dia seguinte) do módulo 1.',
  ts:[U('LEAD')],v:VL.rd,h:'LEAD(kwh) OVER (ORDER BY day) AS next_kwh',
  s:`SELECT day, kwh, LEAD(kwh) OVER (ORDER BY day) AS next_kwh FROM readings WHERE module_id = 1`},
 {t:'Soma que vai crescendo',ve:'Como um cofrinho: cada dia você soma o que entrou ao que já tinha.',
  l:'`SUM(kwh) OVER (ORDER BY day)` soma do primeiro dia **até o dia atual**. Isso é a soma acumulada. (Se o mesmo dia aparecesse duas vezes, as duas linhas entrariam juntas na soma.)',
  x:`SELECT day, kwh,
  COUNT(*) OVER (ORDER BY day) AS days_so_far
FROM readings WHERE module_id = 1;`,
  task:'Mostre day, kwh e acc (a soma acumulada do kwh até aquele dia) do módulo 1.',
  ts:[U('SUM')],v:VL.rd,h:'SUM(kwh) OVER (ORDER BY day) AS acc',
  s:`SELECT day, kwh, SUM(kwh) OVER (ORDER BY day) AS acc FROM readings WHERE module_id = 1`},
 {t:'Um cofrinho por módulo',ve:'De novo o PARTITION: cada módulo com o seu cofrinho.',
  l:'Junte PARTITION BY e ORDER BY para ter uma soma acumulada separada em cada grupo.',
  x:`SELECT 'PARTITION BY module_id ORDER BY day' AS dica;`,
  task:'Mostre module_id, day, kwh e acc (soma acumulada do kwh dentro de cada módulo), de todos os módulos.',
  ts:[U('PARTITION BY'),U('SUM')],v:VL.rd,h:'SUM(kwh) OVER (PARTITION BY module_id ORDER BY day) AS acc',
  s:`SELECT module_id, day, kwh, SUM(kwh) OVER (PARTITION BY module_id ORDER BY day) AS acc FROM readings`},
 {t:'Média dos últimos 3 dias',ve:'A média móvel alisa o gráfico: em vez de um dia só, olha uma janelinha de 3 dias.',
  l:'Dá para dizer o tamanho da janela: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` = as 2 linhas de trás e a atual. Nos primeiros dias a janela é menor.',
  x:`SELECT day, kwh,
  SUM(kwh) OVER (ORDER BY day ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS two_days
FROM readings WHERE module_id = 1;`,
  task:'Mostre module_id, day, kwh e avg3: a média do kwh do dia e dos 2 dias anteriores, dentro de cada módulo.',
  ts:[U('ROWS BETWEEN'),U('PARTITION BY')],v:VL.rd,h:'AVG(kwh) OVER (PARTITION BY module_id ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS avg3',
  s:`SELECT module_id, day, kwh, AVG(kwh) OVER (PARTITION BY module_id ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS avg3 FROM readings`},
 {t:'Detector de pico',ve:'Um alarme de verdade: o dia de hoje está muito acima da média dos 3 dias antes dele?',
  l:'`ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING` olha só os 3 dias **antes** (sem hoje). Calcule num rascunho e filtre embaixo. No primeiro dia a média é NULL, e NULL nunca passa no filtro.',
  x:`WITH a AS (
  SELECT day, kwh,
    AVG(kwh) OVER (ORDER BY day ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING) AS base
  FROM readings WHERE module_id = 1
)
SELECT * FROM a;`,
  task:'Mostre module_id, day e kwh dos dias em que o kwh passou de 1.3 vezes a média dos 3 dias anteriores do mesmo módulo.',
  ts:[U('WITH'),U('PRECEDING')],v:VL.rd,h:'Rascunho com AVG(kwh) OVER (PARTITION BY module_id ORDER BY day ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING) AS base; embaixo WHERE kwh > 1.3 * base',
  s:`WITH a AS (SELECT module_id, day, kwh, AVG(kwh) OVER (PARTITION BY module_id ORDER BY day ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING) AS base FROM readings) SELECT module_id, day, kwh FROM a WHERE kwh > 1.3 * base`},
 {t:'Faixas: NTILE',ve:'NTILE corta a fila em pedaços do mesmo tamanho, como dividir a turma em 3 grupos.',
  l:'`NTILE(3) OVER (ORDER BY salary DESC)` divide as linhas em 3 faixas: 1 é a faixa de cima.',
  x:`SELECT item, price,
  NTILE(2) OVER (ORDER BY price DESC) AS half
FROM supplies;`,
  task:'Mostre name, salary e band: a faixa salarial da pessoa (1, 2 ou 3; 1 = os maiores salários).',
  ts:[U('NTILE')],v:V.crew,h:'NTILE(3) OVER (ORDER BY salary DESC) AS band',
  s:`SELECT name, salary, NTILE(3) OVER (ORDER BY salary DESC) AS band FROM crew`},
 {t:'Do zero: relatório de energia',ve:'Uma consulta comprida, de verdade. Escreva em pedaços: rascunho com as janelas, depois o SELECT final com o CASE.',
  l:'Junte tudo o que você aprendeu: LAG para a diferença, SUM para o acumulado, CASE para o alerta. Dica de profissional: escreva uma coluna, rode, e só depois escreva a próxima.',
  x:`SELECT kwh, CASE WHEN kwh > 100 THEN 'high' ELSE 'normal' END AS level
FROM readings;`,
  task:"Mostre, para cada módulo e dia: module_id, day, kwh, diff (hoje menos ontem, no mesmo módulo), acc (acumulado no módulo) e status: 'alert' se diff passou de 25, senão 'ok'.",
  ts:[U('LAG'),U('SUM'),U('CASE')],v:VL.rd,
  h:"WITH r AS (SELECT module_id, day, kwh, kwh - LAG(kwh) OVER (PARTITION BY module_id ORDER BY day) AS diff, SUM(kwh) OVER (PARTITION BY module_id ORDER BY day) AS acc FROM readings) SELECT ..., CASE WHEN diff > 25 THEN 'alert' ELSE 'ok' END AS status FROM r",
  s:`WITH r AS (SELECT module_id, day, kwh, kwh - LAG(kwh) OVER (PARTITION BY module_id ORDER BY day) AS diff, SUM(kwh) OVER (PARTITION BY module_id ORDER BY day) AS acc FROM readings) SELECT module_id, day, kwh, diff, acc, CASE WHEN diff > 25 THEN 'alert' ELSE 'ok' END AS status FROM r`}
]);
})();

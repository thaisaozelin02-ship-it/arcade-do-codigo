/* Arcade do Código: SQL Intermediário, parte 2 (capítulos 18 a 20: datas e textos; views, transações,
   restrições e índices; modelagem e consultas longas do zero). SQLite de verdade (eng:'lite').
   Fases com k: o código pode ter vários comandos; o jogo confere a tabela com a consulta k. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const {V,U}=window.ARC_SQL,{AURORA_LITE,VL}=window.ARC_SQL_LITE;
/* pedidos "bagunçados", tudo numa tabela só, para o capítulo de modelagem */
const FLAT=`CREATE TABLE orders_flat (order_id INT, customer TEXT, customer_email TEXT, product TEXT, price REAL, qty INT);
INSERT INTO orders_flat VALUES (1,'Ana Lima','ana@aurora.space','Oxygen tank',120,2),(2,'Rui Costa','rui@aurora.space','Wrench',15,1),(3,'Ana Lima','ana@aurora.space','Water pack',2.5,10),(4,'Bia Souza','bia@aurora.space','Bandage',0.8,30),(5,'Rui Costa','rui.costa@mail.com','Oxygen tank',120,1),(6,'Leo Martins','leo@aurora','Wrench',15,2),(7,'Bia Souza','bia@aurora.space','Water pack',2.5,4);`;
const VF="INSERT INTO orders_flat VALUES (8,'Duda Alves','duda@aurora.space','Bandage',0.8,5),(9,'Leo Martins','leo@aurora.space','Oxygen tank',120,1)";
const M=(id,n,s,c,d,f,db)=>{EXT.mundos.push({id,n,s,c,tr:'sql',lv:'Intermediário',eng:'lite',db:db||AURORA_LITE,d,f:f.map(x=>({m:'sql',c:'',...x}))});EXT.reliq[id]='book'};
const HOJE="'2026-12-18'";

M('q18','SQL 18 · Datas e textos','Q18','#4d8ff0','Recorte anos, conte dias, monte logins e e-mails: as funções do dia a dia do SQLite.',[
 {t:'Recortando a data: strftime',ve:'Uma data é como um bolo em fatias: ano, mês e dia. strftime corta a fatia que você pedir.',
  l:"No SQLite, datas são texto no formato 'AAAA-MM-DD'. `strftime('%Y', data)` pega o ano; '%m' o mês; '%d' o dia.",
  x:`SELECT title, strftime('%m', start_date) AS month FROM missions;`,
  task:'Complete: mostre name e yr (o ano em que a pessoa foi contratada, coluna hired).',
  c:`SELECT name, ___ AS yr
FROM crew;`,ts:[U('strftime')],v:V.crew,h:"strftime('%Y', hired) AS yr",
  s:`SELECT name, strftime('%Y', hired) AS yr FROM crew`},
 {t:'Contratações por ano',ve:'Recortou o ano? Agora é só agrupar por ele.',
  l:'Dá para usar a função direto no GROUP BY.',
  x:`SELECT strftime('%Y', start_date) AS yr, COUNT(*) AS n
FROM missions GROUP BY yr;`,
  task:'Mostre yr e n: quantas pessoas foram contratadas em cada ano.',
  c:`SELECT strftime('%Y', hired) AS yr, COUNT(*) AS n
FROM crew
___;`,ts:[U('GROUP BY')],v:V.crew,h:'GROUP BY yr',
  s:`SELECT strftime('%Y', hired) AS yr, COUNT(*) AS n FROM crew GROUP BY yr`},
 {t:'Quantos dias: julianday',ve:'julianday transforma a data num número de dias. Aí é só fazer conta de menos.',
  l:"`julianday('2026-12-18') - julianday(hired)` dá os dias entre as duas datas (com vírgula). `CAST(... AS INT)` tira a vírgula. Aqui o \"hoje\" é sempre 2026-12-18, para o resultado não mudar.",
  x:`SELECT title, CAST(julianday('2026-12-18') - julianday(start_date) AS INT) AS days
FROM missions;`,
  task:"Mostre name e days: há quantos dias a pessoa foi contratada (até '2026-12-18'), sem vírgula.",
  ts:[U('julianday')],v:V.crew,h:"CAST(julianday('2026-12-18') - julianday(hired) AS INT) AS days",
  s:`SELECT name, CAST(julianday(${HOJE}) - julianday(hired) AS INT) AS days FROM crew`},
 {t:'Somando dias: date',ve:'date anda no calendário: +90 days, +1 month, -1 year.',
  l:"`date(hired, '+90 days')` devolve a data 90 dias depois. Funciona com 'days', 'months' e 'years', e com sinal de menos.",
  x:`SELECT title, date(start_date, '+6 months') AS check_in FROM missions;`,
  task:'Mostre name e trial_end: o fim do período de experiência, 90 dias depois de hired.',
  ts:[U('date')],v:V.crew,h:"date(hired, '+90 days') AS trial_end",
  s:`SELECT name, date(hired, '+90 days') AS trial_end FROM crew`},
 {t:'Contas esquecidas',ve:'Conta que ninguém usa é porta aberta para invasor. Ache as paradas há mais de 30 dias.',
  l:'Em segurança, contas sem uso devem ser revisadas. A coluna last_login de accounts pode ser NULL (nunca entrou), e NULL também é risco.',
  x:`SELECT username, last_login FROM accounts;`,
  task:"Mostre o username das contas sem login há mais de 30 dias (até '2026-12-18') ou que nunca entraram.",
  ts:[U('julianday'),U('IS NULL')],h:"WHERE julianday('2026-12-18') - julianday(last_login) > 30 OR last_login IS NULL",
  s:`SELECT username FROM accounts WHERE julianday(${HOJE}) - julianday(last_login) > 30 OR last_login IS NULL`},
 {t:'Cortando texto: substr e instr',ve:'instr acha a posição de uma letra. substr corta o texto a partir dali.',
  l:"`instr(email, '@')` diz em que posição está o @. `substr(texto, início)` corta do início até o fim. Então `substr(email, instr(email, '@') + 1)` é tudo depois do @.",
  x:`SELECT name, instr(name, ' ') AS space_at FROM crew;`,
  task:'Mostre name e domain (o que vem depois do @ do email), só de quem tem email.',
  ts:[U('substr'),U('instr')],v:V.crew,h:"substr(email, instr(email, '@') + 1) AS domain ... WHERE email IS NOT NULL",
  s:`SELECT name, substr(email, instr(email, '@') + 1) AS domain FROM crew WHERE email IS NOT NULL`},
 {t:'Montando o login',ve:'Peça por peça: primeiro nome, um ponto, sobrenome. O || cola os pedaços.',
  l:"`substr(name, 1, instr(name, ' ') - 1)` é o primeiro nome; `substr(name, instr(name, ' ') + 1)` é o sobrenome. `lower()` deixa minúsculo e `||` junta textos.",
  x:`SELECT lower(name) || '@aurora.space' AS mail FROM crew;`,
  task:"Mostre name e login no formato nome.sobrenome, tudo minúsculo (Ana Lima vira ana.lima).",
  ts:[U('lower')],v:V.crew,h:"lower(substr(name, 1, instr(name, ' ') - 1)) || '.' || lower(substr(name, instr(name, ' ') + 1)) AS login",
  s:`SELECT name, lower(substr(name, 1, instr(name, ' ') - 1)) || '.' || lower(substr(name, instr(name, ' ') + 1)) AS login FROM crew`},
 {t:'Etiquetas com printf',ve:'printf é um molde: os buracos %s (texto) e %d (número inteiro) são preenchidos na ordem.',
  l:"`printf('%s: %d un.', item, qty)` monta 'Wrench: 12 un.'. Use '%.2f' para número com 2 casas.",
  x:`SELECT printf('%s custa %.2f', item, price) AS tag FROM supplies;`,
  task:"Mostre label no formato 'Item (qty)', por exemplo 'Wrench (12)', para todos os supplies.",
  ts:[U('printf')],v:V.sup,h:"printf('%s (%d)', item, qty) AS label",
  s:`SELECT printf('%s (%d)', item, qty) AS label FROM supplies`},
 {t:'Consertando a data',fix:1,ve:"Data no formato errado engana a comparação: o banco compara texto letra por letra.",
  l:"'1/1/2023' > '2019-03-10' compara o '1' com o '2' e erra. Sempre escreva datas como 'AAAA-MM-DD'.",
  x:`SELECT title FROM missions WHERE start_date >= '2026-01-01';`,
  task:'Conserte: deveria mostrar name e hired de quem foi contratado em 2023 ou depois.',
  c:`SELECT name, hired FROM crew
WHERE hired >= '1/1/2023';`,v:V.crew,h:"WHERE hired >= '2023-01-01'",
  s:`SELECT name, hired FROM crew WHERE hired >= '2023-01-01'`},
 {t:'Do zero: relatório de contas',ve:'Relatório de segurança de verdade. Monte coluna por coluna, rodando a cada uma.',
  l:'Planeje: (1) dias parado com julianday, (2) situação com CASE (cuidado: teste o NULL primeiro), (3) senha guardada como hash ou não.',
  x:`SELECT username, CASE WHEN locked = 1 THEN 'locked' ELSE 'open' END AS st FROM accounts;`,
  task:"Mostre de todas as contas: username, idle (dias sem login até '2026-12-18', sem vírgula; NULL se nunca entrou), status ('never' se nunca entrou, 'stale' se idle > 30, senão 'active') e hashed ('yes' se pass_hash começa com 'sha256:', senão 'no').",
  ts:[U('CASE'),U('julianday')],
  h:"CAST(julianday('2026-12-18') - julianday(last_login) AS INT) AS idle, CASE WHEN last_login IS NULL THEN 'never' WHEN ... > 30 THEN 'stale' ELSE 'active' END, CASE WHEN pass_hash LIKE 'sha256:%' THEN 'yes' ELSE 'no' END",
  s:`SELECT username, CAST(julianday(${HOJE}) - julianday(last_login) AS INT) AS idle, CASE WHEN last_login IS NULL THEN 'never' WHEN julianday(${HOJE}) - julianday(last_login) > 30 THEN 'stale' ELSE 'active' END AS status, CASE WHEN pass_hash LIKE 'sha256:%' THEN 'yes' ELSE 'no' END AS hashed FROM accounts`}
]);

M('q19','SQL 19 · Views, transações e índices','Q19','#5a7ff2','Guarde consultas, desfaça erros, proteja os dados com regras e deixe o banco rápido.',[
 {t:'Consulta guardada: VIEW',ve:'Uma VIEW é um atalho na área de trabalho: guarda a consulta com um nome, e você abre quando quiser.',
  l:'`CREATE VIEW nome AS SELECT ...` guarda a consulta. Depois, `SELECT * FROM nome` roda ela de novo, sempre com os dados atuais. Aqui o jogo confere a sua view com uma consulta (ela aparece no resultado).',
  x:`CREATE VIEW big_modules AS
SELECT name, capacity FROM modules WHERE capacity > 4;`,
  task:"Complete: crie a view active_missions com title e budget das missões com status 'active'.",
  c:`CREATE VIEW active_missions AS
___;`,k:'SELECT * FROM active_missions',ts:[U('CREATE VIEW')],v:V.mis,h:"SELECT title, budget FROM missions WHERE status = 'active'",
  s:`CREATE VIEW active_missions AS SELECT title, budget FROM missions WHERE status = 'active'`},
 {t:'View que esconde segredos',ve:'Nem todo mundo precisa ver o salário. A view mostra só o que pode ser público.',
  l:'Um uso de segurança das views: dar acesso a uma view com **só as colunas seguras**, em vez da tabela inteira.',
  x:`CREATE VIEW public_modules AS SELECT name, deck FROM modules;`,
  task:'Crie a view public_crew com só id, name e role da tripulação (sem salário, sem e-mail).',
  k:'SELECT * FROM public_crew',ts:[U('CREATE VIEW')],v:V.crew,h:'CREATE VIEW public_crew AS SELECT id, name, role FROM crew',
  s:`CREATE VIEW public_crew AS SELECT id, name, role FROM crew`},
 {t:'Tudo ou nada: transação',ve:'Transferência de dinheiro: tirar de um lado e pôr no outro tem que acontecer junto. Ou as duas coisas, ou nenhuma.',
  l:'`BEGIN;` abre a transação, os comandos vêm no meio e `COMMIT;` confirma tudo de uma vez. Atenção: se um comando falhar no meio, o banco desfaz só aquele comando. Para não ficar nada pela metade, você manda `ROLLBACK;` (próxima fase).',
  x:`BEGIN;
UPDATE supplies SET qty = qty - 5 WHERE id = 2;
UPDATE supplies SET qty = qty + 5 WHERE id = 3;
COMMIT;`,
  task:'Numa transação, passe 10000 do budget da missão 4 para a missão 3.',
  c:`BEGIN;
UPDATE missions SET budget = budget - 10000 WHERE id = 4;
___
COMMIT;`,k:'SELECT id, budget FROM missions WHERE id IN (3, 4)',ts:[U('BEGIN'),U('COMMIT')],h:'UPDATE missions SET budget = budget + 10000 WHERE id = 3;',
  s:`BEGIN; UPDATE missions SET budget = budget - 10000 WHERE id = 4; UPDATE missions SET budget = budget + 10000 WHERE id = 3; COMMIT;`},
 {t:'O botão desfazer: ROLLBACK',ve:'ROLLBACK é o Ctrl+Z do banco: desfaz tudo desde o BEGIN.',
  l:'Em vez de COMMIT, `ROLLBACK;` cancela a transação. Em QA isso é ouro: você testa um DELETE perigoso e desfaz.',
  x:`BEGIN;
DELETE FROM modules;
ROLLBACK;`,
  task:'Abra uma transação, apague TODOS os logs e desfaça. No fim, a tabela logs tem que continuar inteira.',
  k:'SELECT COUNT(*) AS n FROM logs',ts:[U('DELETE'),U('ROLLBACK')],v:V.log,h:'BEGIN; DELETE FROM logs; ROLLBACK;',
  s:`BEGIN; DELETE FROM logs; ROLLBACK;`},
 {t:'Regras na tabela: CHECK',ve:'CHECK é o porteiro da tabela: valor que não passa na regra nem entra.',
  l:'`level INT CHECK (level BETWEEN 1 AND 5)` faz o banco recusar qualquer level fora de 1 a 5. No exemplo, a regra é n > 0: o 9 entra e o -1 é barrado. Rode e veja o porteiro em ação.',
  x:`CREATE TABLE t (n INT CHECK (n > 0));
INSERT INTO t VALUES (9);
INSERT INTO t VALUES (-1);`,
  task:'Crie badges (id INTEGER PRIMARY KEY, crew_id INT, level INT com CHECK de 1 a 5) e insira (1, 1, 3) e (2, 4, 5).',
  k:'SELECT * FROM badges',ts:[U('CHECK'),U('CREATE TABLE')],h:'CREATE TABLE badges (id INTEGER PRIMARY KEY, crew_id INT, level INT CHECK (level BETWEEN 1 AND 5)); INSERT INTO badges VALUES (1, 1, 3), (2, 4, 5);',
  s:`CREATE TABLE badges (id INTEGER PRIMARY KEY, crew_id INT, level INT CHECK (level BETWEEN 1 AND 5)); INSERT INTO badges VALUES (1, 1, 3), (2, 4, 5);`},
 {t:'Sem repetidos: UNIQUE',ve:'UNIQUE é a lista de convidados: o mesmo nome não entra duas vezes.',
  l:'`username TEXT UNIQUE NOT NULL` recusa nome repetido e nome NULL (sem valor). Cuidado: texto vazio (duas aspas sem nada dentro) não é NULL, então ele passa. Com `INSERT OR IGNORE`, o repetido é só pulado, sem erro.',
  x:`CREATE TABLE tags (name TEXT UNIQUE);
INSERT OR IGNORE INTO tags VALUES ('a'), ('a'), ('b');`,
  task:"Crie users2 (username TEXT UNIQUE NOT NULL) e insira 'ana', 'rui' e 'ana' com INSERT OR IGNORE.",
  k:'SELECT username FROM users2',ts:[U('UNIQUE'),U('OR IGNORE')],h:"CREATE TABLE users2 (username TEXT UNIQUE NOT NULL); INSERT OR IGNORE INTO users2 VALUES ('ana'), ('rui'), ('ana');",
  s:`CREATE TABLE users2 (username TEXT UNIQUE NOT NULL); INSERT OR IGNORE INTO users2 VALUES ('ana'), ('rui'), ('ana');`},
 {t:'Ligações seguras: FOREIGN KEY',ve:'A chave estrangeira é o crachá: só entra quem aponta para um time que existe.',
  l:'`team_id INT REFERENCES teams(id)` liga a tabela members à teams. No SQLite (e no DBeaver) as chaves estrangeiras vêm **desligadas**: é preciso rodar `PRAGMA foreign_keys = ON;`. Aqui no jogo elas já estão ligadas, então um membro com team_id 99 dá erro. Experimente no exemplo.',
  x:`CREATE TABLE teams (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE members (id INTEGER PRIMARY KEY, team_id INT REFERENCES teams(id), name TEXT);
INSERT INTO teams VALUES (1, 'Red');
INSERT INTO members VALUES (1, 99, 'Zed');`,
  task:"Crie teams e members como no exemplo, cadastre o time (1, 'Red') e os membros (1, 1, 'Ana') e (2, 1, 'Rui').",
  k:'SELECT m.name, t.name AS team FROM members m JOIN teams t ON t.id = m.team_id',ts:[U('REFERENCES')],
  h:"Os dois CREATE TABLE do exemplo; INSERT INTO teams VALUES (1, 'Red'); INSERT INTO members VALUES (1, 1, 'Ana'), (2, 1, 'Rui');",
  s:`CREATE TABLE teams (id INTEGER PRIMARY KEY, name TEXT); CREATE TABLE members (id INTEGER PRIMARY KEY, team_id INT REFERENCES teams(id), name TEXT); INSERT INTO teams VALUES (1, 'Red'); INSERT INTO members VALUES (1, 1, 'Ana'), (2, 1, 'Rui');`},
 {t:'Busca rápida: INDEX',ve:'Índice é o índice remissivo do livro: em vez de ler tudo (SCAN), o banco pula direto para a página (SEARCH).',
  l:"`CREATE INDEX nome ON tabela(coluna)` cria o índice. `EXPLAIN QUERY PLAN SELECT ...` mostra como o banco vai buscar: SCAN = lê tudo; SEARCH ... USING INDEX = usa o atalho.",
  x:`EXPLAIN QUERY PLAN
SELECT * FROM logs WHERE ip = '10.0.0.1';`,
  task:'Crie o índice idx_logs_ip na coluna ip de logs. O jogo confere com o EXPLAIN QUERY PLAN da busca por ip.',
  k:"EXPLAIN QUERY PLAN SELECT * FROM logs WHERE ip = '10.0.0.1'",ts:[U('CREATE INDEX')],h:'CREATE INDEX idx_logs_ip ON logs(ip);',
  s:`CREATE INDEX idx_logs_ip ON logs(ip)`},
 {t:'Índice na coluna errada',fix:1,ve:'Um índice só ajuda a busca que usa a coluna dele.',
  l:'O plano continua dizendo SCAN? Então o índice não serve para essa busca. Olhe qual coluna está no WHERE.',
  x:`EXPLAIN QUERY PLAN
SELECT * FROM logs WHERE crew_id = 5;`,
  task:'Conserte: o índice idx_logs_crew deveria acelerar a busca por crew_id (mantenha o nome).',
  c:`CREATE INDEX idx_logs_crew ON logs(hour);`,k:'EXPLAIN QUERY PLAN SELECT * FROM logs WHERE crew_id = 5',h:'ON logs(crew_id)',
  s:`CREATE INDEX idx_logs_crew ON logs(crew_id)`},
 {t:'Do zero: trancando contas fracas',ve:'Um script de verdade, com vários comandos. Escreva um por linha e pense na ordem.',
  l:"Juntando tudo: tabela de auditoria com NOT NULL, transação, UPDATE e um registro do que foi feito. Senha fraca = pass_hash que não começa com 'sha256:'.",
  x:`SELECT username, pass_hash FROM accounts;`,
  task:"Crie audit (id INTEGER PRIMARY KEY, action TEXT NOT NULL, at TEXT NOT NULL). Numa transação: tranque (locked = 1) as contas com senha fraca (pass_hash que não começa com sha256:) e registre em audit a action 'lock weak accounts' com at '2026-12-18'.",
  k:'SELECT (SELECT group_concat(username) FROM accounts WHERE locked = 1) AS locked, (SELECT group_concat(action) FROM audit) AS actions',
  ts:[U('BEGIN'),U('COMMIT'),U('NOT NULL')],
  h:"CREATE TABLE audit (...); BEGIN; UPDATE accounts SET locked = 1 WHERE pass_hash NOT LIKE 'sha256:%'; INSERT INTO audit (action, at) VALUES ('lock weak accounts', '2026-12-18'); COMMIT;",
  s:`CREATE TABLE audit (id INTEGER PRIMARY KEY, action TEXT NOT NULL, at TEXT NOT NULL); BEGIN; UPDATE accounts SET locked = 1 WHERE pass_hash NOT LIKE 'sha256:%'; INSERT INTO audit (action, at) VALUES ('lock weak accounts', '2026-12-18'); COMMIT;`}
]);

M('q20','SQL 20 · Modelagem e consultas longas','Q20','#6a6ff0','Organize dados bagunçados em tabelas e escreva consultas grandes, sozinha.',[
 {t:'Dados repetidos são perigo',ve:'Se o e-mail do cliente está escrito em 5 lugares, um dia vai estar diferente em algum. É isso que a modelagem evita.',
  l:'A tabela orders_flat tem tudo junto: pedido, cliente, e-mail, produto, preço e qty. O cliente se repete a cada pedido. Primeiro passo: separar os clientes, sem repetir.',
  x:`SELECT * FROM orders_flat;`,
  task:'Complete: crie a tabela customers com name e email distintos tirados de orders_flat.',
  c:`CREATE TABLE customers AS
SELECT ___ customer AS name, customer_email AS email
FROM orders_flat;`,k:'SELECT * FROM customers',ts:[U('DISTINCT')],v:VF,h:'SELECT DISTINCT customer AS name, ...',
  s:`CREATE TABLE customers AS SELECT DISTINCT customer AS name, customer_email AS email FROM orders_flat`},
 {t:'Caçando a inconsistência',ve:'Olhe a tabela de clientes da fase anterior: o Rui aparece duas vezes, com e-mails diferentes. Qual é o certo?',
  l:'Teste de qualidade de dados: um mesmo cliente com mais de um e-mail. `COUNT(DISTINCT coluna)` conta valores diferentes.',
  x:`SELECT customer, COUNT(*) AS orders FROM orders_flat GROUP BY customer;`,
  task:'Mostre customer e emails (quantos e-mails diferentes) só dos clientes com mais de um e-mail.',
  ts:[U('HAVING')],v:VF,h:'GROUP BY customer HAVING COUNT(DISTINCT customer_email) > 1',
  s:`SELECT customer, COUNT(DISTINCT customer_email) AS emails FROM orders_flat GROUP BY customer HAVING COUNT(DISTINCT customer_email) > 1`},
 {t:'Produtos com chave',ve:'Cada produto ganha um número só dele (id). Os pedidos passam a apontar para esse número.',
  l:'`id INTEGER PRIMARY KEY` numera sozinho se você não passar o id. Dá para preencher uma tabela com `INSERT INTO ... SELECT ...`.',
  x:`CREATE TABLE p (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO p (name) VALUES ('a'), ('b');
SELECT * FROM p;`,
  task:'Crie products (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, price REAL) e preencha com os produtos distintos de orders_flat (name e price).',
  k:'SELECT name, price FROM products',ts:[U('INSERT INTO'),U('PRIMARY KEY')],v:VF,h:'INSERT INTO products (name, price) SELECT DISTINCT product, price FROM orders_flat;',
  s:`CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, price REAL); INSERT INTO products (name, price) SELECT DISTINCT product, price FROM orders_flat;`},
 {t:'Muitos para muitos',ve:'Uma pessoa vai em várias missões e uma missão tem várias pessoas. A tabela do meio (mission_crew) é a ponte.',
  l:'mission_crew liga crew e missions. Para contar missões por pessoa, inclusive quem tem zero: crew LEFT JOIN mission_crew e COUNT(coluna da ponte), que não conta NULL.',
  x:`SELECT m.title, COUNT(mc.crew_id) AS people
FROM missions m LEFT JOIN mission_crew mc ON mc.mission_id = m.id
GROUP BY m.id;`,
  task:'Mostre name e missions (em quantas missões a pessoa está; 0 se nenhuma) de toda a tripulação.',
  ts:[U('LEFT JOIN')],v:V.mis,h:'FROM crew c LEFT JOIN mission_crew mc ON mc.crew_id = c.id GROUP BY c.id',
  s:`SELECT c.name, COUNT(mc.mission_id) AS missions FROM crew c LEFT JOIN mission_crew mc ON mc.crew_id = c.id GROUP BY c.id`},
 {t:'O alarme automático: TRIGGER',ve:'Um TRIGGER é uma câmera de segurança: quando alguém mexe no salário, ela grava sozinha.',
  l:'`CREATE TRIGGER nome AFTER UPDATE OF salary ON crew BEGIN ... END;` roda o que está dentro a cada mudança. OLD é o valor antigo e NEW o novo.',
  x:`CREATE TABLE seen (x TEXT);
CREATE TRIGGER t1 AFTER INSERT ON modules BEGIN
  INSERT INTO seen VALUES (NEW.name);
END;
INSERT INTO modules VALUES (7, 'Dock', 'C', 9);
SELECT * FROM seen;`,
  task:'Crie salary_log (crew_id INT, old_salary INT, new_salary INT) e um trigger que grava nela cada mudança de salário. Depois dê 500 de aumento para os pilotos.',
  k:'SELECT * FROM salary_log',ts:[U('CREATE TRIGGER')],v:V.crew,
  h:"CREATE TRIGGER log_salary AFTER UPDATE OF salary ON crew BEGIN INSERT INTO salary_log VALUES (NEW.id, OLD.salary, NEW.salary); END; UPDATE crew SET salary = salary + 500 WHERE role = 'pilot';",
  s:`CREATE TABLE salary_log (crew_id INT, old_salary INT, new_salary INT); CREATE TRIGGER log_salary AFTER UPDATE OF salary ON crew BEGIN INSERT INTO salary_log VALUES (NEW.id, OLD.salary, NEW.salary); END; UPDATE crew SET salary = salary + 500 WHERE role = 'pilot';`},
 {t:'Esquema completo: biblioteca',ve:'Você é a arquiteta agora: três tabelas ligadas, criadas do zero.',
  l:'Pense nas entidades (livros, leitores) e no que liga os dois (empréstimos). Cada empréstimo aponta para um livro e um leitor.',
  x:`CREATE TABLE a (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE b (id INTEGER PRIMARY KEY, a_id INT REFERENCES a(id));`,
  task:"Crie books (id INTEGER PRIMARY KEY, title TEXT NOT NULL), readers (id INTEGER PRIMARY KEY, name TEXT NOT NULL) e loans (book_id INT REFERENCES books(id), reader_id INT REFERENCES readers(id), day TEXT). Cadastre o livro (1, 'Dune'), a leitora (1, 'Ana') e o empréstimo do livro 1 para a leitora 1 em '2026-12-18'.",
  k:'SELECT r.name, b.title, l.day FROM loans l JOIN books b ON b.id = l.book_id JOIN readers r ON r.id = l.reader_id',ts:[U('REFERENCES')],
  h:'Três CREATE TABLE, depois três INSERT, na ordem: books, readers, loans (o empréstimo precisa que os outros já existam).',
  s:`CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL); CREATE TABLE readers (id INTEGER PRIMARY KEY, name TEXT NOT NULL); CREATE TABLE loans (book_id INT REFERENCES books(id), reader_id INT REFERENCES readers(id), day TEXT); INSERT INTO books VALUES (1, 'Dune'); INSERT INTO readers VALUES (1, 'Ana'); INSERT INTO loans VALUES (1, 1, '2026-12-18');`},
 {t:'Do zero: relatório de missões',ve:'Consulta longa. Rascunho 1: a equipe de cada missão. Depois junte com a missão e a líder.',
  l:'Dica de profissional: escreva o WITH, rode só ele (com um SELECT * embaixo), confira, e só depois escreva o SELECT final.',
  x:`SELECT mission_id, COUNT(*) AS n FROM mission_crew GROUP BY mission_id;`,
  task:'Mostre, para cada missão: title, status, team (pessoas na equipe), team_pay (soma dos salários da equipe), leader (nome da líder, leader_id) e per_head (budget dividido pelo team, com 2 casas; NULL se o budget for NULL). Cuidado: no SQLite, inteiro dividido por inteiro perde a vírgula (7 / 2 dá 3). Multiplique por 1.0 antes de dividir.',
  ts:[U('WITH'),U('JOIN')],v:V.mis,
  h:'WITH t AS (SELECT mc.mission_id, COUNT(*) AS team, SUM(c.salary) AS team_pay FROM mission_crew mc JOIN crew c ON c.id = mc.crew_id GROUP BY mc.mission_id) SELECT m.title, m.status, t.team, t.team_pay, l.name AS leader, ROUND(m.budget * 1.0 / t.team, 2) AS per_head FROM missions m JOIN t ... JOIN crew l ON l.id = m.leader_id',
  s:`WITH t AS (SELECT mc.mission_id, COUNT(*) AS team, SUM(c.salary) AS team_pay FROM mission_crew mc JOIN crew c ON c.id = mc.crew_id GROUP BY mc.mission_id) SELECT m.title, m.status, t.team, t.team_pay, l.name AS leader, ROUND(m.budget * 1.0 / t.team, 2) AS per_head FROM missions m JOIN t ON t.mission_id = m.id JOIN crew l ON l.id = m.leader_id`},
 {t:'Do zero: placar de risco',ve:'Você é a analista do SOC. Cada comportamento estranho vale pontos. Quem soma mais é investigado primeiro.',
  l:"Some por pessoa com `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`. Pontos: cada falha de login vale 2, cada ação de IP de fora (que não começa com '10.') vale 3, cada download vale 1.",
  x:`SELECT crew_id, SUM(CASE WHEN ok = 0 THEN 1 ELSE 0 END) AS fails FROM logs GROUP BY crew_id;`,
  task:'Mostre name, score e rk (RANK pelo score, 1 = maior) das pessoas da tripulação com score maior que 0.',
  ts:[U('WITH'),U('RANK'),U('CASE')],v:VL.log,
  h:"WITH s AS (SELECT crew_id, SUM(CASE WHEN action = 'login' AND ok = 0 THEN 2 ELSE 0 END) + SUM(CASE WHEN ip NOT LIKE '10.%' THEN 3 ELSE 0 END) + SUM(CASE WHEN action = 'download' THEN 1 ELSE 0 END) AS score FROM logs GROUP BY crew_id) SELECT c.name, s.score, RANK() OVER (ORDER BY s.score DESC) AS rk FROM s JOIN crew c ON c.id = s.crew_id WHERE s.score > 0",
  s:`WITH s AS (SELECT crew_id, SUM(CASE WHEN action = 'login' AND ok = 0 THEN 2 ELSE 0 END) + SUM(CASE WHEN ip NOT LIKE '10.%' THEN 3 ELSE 0 END) + SUM(CASE WHEN action = 'download' THEN 1 ELSE 0 END) AS score FROM logs GROUP BY crew_id) SELECT c.name, s.score, RANK() OVER (ORDER BY s.score DESC) AS rk FROM s JOIN crew c ON c.id = s.crew_id WHERE s.score > 0`},
 {t:'Do zero: painel do estoque',ve:'Um painel para a chefe do almoxarifado: uma linha por categoria, com o item mais valioso de cada uma.',
  l:'Dois rascunhos: (1) números por categoria, (2) o item de maior valor (qty * price) de cada categoria com ROW_NUMBER. Itens com qty <= 0 não têm valor em estoque.',
  x:`SELECT category, SUM(qty * price) AS v FROM supplies GROUP BY category;`,
  task:'Mostre category, items (quantos itens), stock_value (soma de qty * price só dos itens com qty > 0; 0 se nenhum), out (itens com qty <= 0) e top_item (o item com maior qty * price da categoria).',
  ts:[U('WITH'),U('ROW_NUMBER')],v:V.sup,
  h:'WITH c AS (SELECT category, COUNT(*) AS items, SUM(CASE WHEN qty > 0 THEN qty * price ELSE 0 END) AS stock_value, SUM(CASE WHEN qty <= 0 THEN 1 ELSE 0 END) AS out FROM supplies GROUP BY category), t AS (SELECT category, item, ROW_NUMBER() OVER (PARTITION BY category ORDER BY qty * price DESC) AS pos FROM supplies) SELECT ... FROM c JOIN t ON t.category = c.category AND t.pos = 1',
  s:`WITH c AS (SELECT category, COUNT(*) AS items, SUM(CASE WHEN qty > 0 THEN qty * price ELSE 0 END) AS stock_value, SUM(CASE WHEN qty <= 0 THEN 1 ELSE 0 END) AS out FROM supplies GROUP BY category), t AS (SELECT category, item, ROW_NUMBER() OVER (PARTITION BY category ORDER BY qty * price DESC) AS pos FROM supplies) SELECT c.category, c.items, c.stock_value, c.out, t.item AS top_item FROM c JOIN t ON t.category = c.category AND t.pos = 1`},
 {t:'Projeto final: auditoria completa',ve:'A consulta mais longa até agora: cinco testes de qualidade e segurança, empilhados num relatório só.',
  l:'Cada achado é um SELECT com duas colunas: kind (o tipo do problema) e target (quem ou o quê). O UNION ALL empilha os cinco. Escreva e rode um por vez.',
  x:`SELECT 'no email' AS kind, name AS target FROM crew WHERE email IS NULL;`,
  task:"Mostre kind e target para: 'weak password' (username de accounts cujo pass_hash não começa com 'sha256:'), 'orphan account' (username de accounts sem crew_id), 'no email' (name da crew sem email), 'bad stock' (item de supplies com qty < 0) e 'brute force' (ip com 3 ou mais logins falhos).",
  ts:[U('UNION ALL'),U('HAVING')],v:VL.log,
  h:"SELECT 'weak password' AS kind, username AS target FROM accounts WHERE pass_hash NOT LIKE 'sha256:%' UNION ALL SELECT 'orphan account', username FROM accounts WHERE crew_id IS NULL UNION ALL ... UNION ALL SELECT 'brute force', ip FROM logs WHERE action = 'login' AND ok = 0 GROUP BY ip HAVING COUNT(*) >= 3",
  s:`SELECT 'weak password' AS kind, username AS target FROM accounts WHERE pass_hash NOT LIKE 'sha256:%' UNION ALL SELECT 'orphan account', username FROM accounts WHERE crew_id IS NULL UNION ALL SELECT 'no email', name FROM crew WHERE email IS NULL UNION ALL SELECT 'bad stock', item FROM supplies WHERE qty < 0 UNION ALL SELECT 'brute force', ip FROM logs WHERE action = 'login' AND ok = 0 GROUP BY ip HAVING COUNT(*) >= 3`}
],AURORA_LITE+'\n'+FLAT);
})();

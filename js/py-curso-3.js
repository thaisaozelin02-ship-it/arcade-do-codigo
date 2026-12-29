/* Arcade do Código: curso "Python do zero", parte 3 (capítulos 7 a 9). Ajudantes em py-curso-1.js. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const r=String.raw,{O,TEM,SEM,OUTRO}=window.ARC_PY;
const M=(id,n,s,c,d,f)=>{EXT.mundos.push({id,n,s,c,tr:'python',lv:'Iniciante',d,f:f.map(x=>({m:'py',...x}))});EXT.reliq[id]='orb'};

M('p07','Py 7 · Laço while','P7','#2656d0','A Vigília da Torre: repita enquanto uma condição for verdade.',[
 {t:'while',l:'`while condição:` repete o bloco **enquanto** a condição for verdade. Diferente do for, você controla a variável: se esquecer de mudá-la, o laço nunca termina (laço infinito).',x:r`i = 1
while i <= 3:
    print(i)
    i += 1`,task:'Mostre de 1 a 5 usando while.',c:'',ts:[O('1\n2\n3\n4\n5'),TEM('while','Usa while'),SEM('for ','Não usa for')],h:'i = 1; while i <= 5: print(i); i += 1',s:r`i = 1
while i <= 5:
    print(i)
    i += 1`},
 {t:'Até chegar lá',l:'O while brilha quando você **não sabe** quantas voltas serão: "repita até juntar o dinheiro".',x:r`saved = 0
while saved < 50:
    saved += 20`,task:'A heroína guarda 15 moedas por dia. Guarde em days quantos dias até ter pelo menos goal moedas.',c:r`goal = 100
`,ts:[['days == 7','days == 7'],OUTRO('Funciona com meta 30','goal = 100','goal = 30','r["days"] == 2'),TEM('while','Usa while')],h:'gold = 0; days = 0; while gold < goal: gold += 15; days += 1',s:r`goal = 100
gold = 0
days = 0
while gold < goal:
    gold += 15
    days += 1`},
 {t:'Dobrando',l:'Coisas que dobram crescem muito rápido. Isso explica vírus de computador que se espalham sozinhos (worms): cada máquina infectada infecta outras.',x:r`n = 1
while n < 100:
    n *= 2`,task:'Começa com 1 computador infectado e o número dobra a cada hora. Guarde em hours quantas horas até passar de limit infectados (mais que limit).',c:r`limit = 1000
`,ts:[['hours == 10','hours == 10'],OUTRO('Funciona com limite 100','limit = 1000','limit = 100','r["hours"] == 7')],h:'infected = 1; hours = 0; while infected <= limit: infected *= 2; hours += 1',s:r`limit = 1000
infected = 1
hours = 0
while infected <= limit:
    infected *= 2
    hours += 1`},
 {t:'Bloqueio por tentativas',l:'Sistemas seguros limitam as tentativas de senha. Aqui as tentativas vêm numa lista; `tries[i]` é a tentativa número i (começando do 0), e `len(tries)` diz quantas existem.',x:r`tries = ["abc", "123", "moon"]
i = 0
while i < len(tries):
    print(tries[i])
    i += 1`,task:'Teste as tentativas em ordem, no máximo 3. Se alguma for igual a correct, mostre "Access granted" e pare. Se as 3 (ou todas, se forem menos) falharem, mostre "Account locked".',c:r`correct = "dragon"
tries = ["123", "abc", "dragon", "x"]
`,ts:[O('Access granted'),OUTRO('Quarta tentativa não vale','tries = ["123", "abc", "dragon", "x"]','tries = ["1", "2", "3", "dragon"]','r["_out"] == "Account locked"'),OUTRO('Acerta de primeira','tries = ["123", "abc", "dragon", "x"]','tries = ["dragon"]','r["_out"] == "Access granted"'),OUTRO('Poucas tentativas erradas','tries = ["123", "abc", "dragon", "x"]','tries = ["no"]','r["_out"] == "Account locked"')],h:'i = 0; granted = False; while i < 3 and i < len(tries): if tries[i] == correct: granted = True; break; i += 1. Depois um if granted.',s:r`correct = "dragon"
tries = ["123", "abc", "dragon", "x"]
i = 0
granted = False
while i < 3 and i < len(tries):
    if tries[i] == correct:
        granted = True
        break
    i += 1
if granted:
    print("Access granted")
else:
    print("Account locked")`},
 {t:'Somando os dígitos',l:'`n % 10` é o último dígito de n, e `n // 10` tira esse dígito. Repita enquanto n for maior que 0 e você passa por todos os dígitos.',x:r`n = 345
print(n % 10)    # 5
print(n // 10)   # 34`,task:'Guarde em total a soma dos dígitos de n.',c:r`n = 4096
`,ts:[['total == 19','total == 19'],OUTRO('Funciona com 999','n = 4096','n = 999','r["total"] == 27'),SEM('str(','Sem converter para texto')],h:'total = 0; while n > 0: total += n % 10; n //= 10',s:r`n = 4096
total = 0
while n > 0:
    total += n % 10
    n //= 10`},
 {t:'Invertendo um número',l:'Mesmo truque: tire o último dígito e "empurre" para o resultado multiplicando por 10.',x:r`n = 47
rev = 0
rev = rev * 10 + n % 10
print(rev)`,task:'Guarde em rev o número n de trás para frente (1234 vira 4321), sem converter para texto.',c:r`n = 1234
`,ts:[['rev == 4321','rev == 4321'],OUTRO('Funciona com 507','n = 1234','n = 507','r["rev"] == 705'),SEM('str(','Sem converter para texto')],h:'rev = 0; while n > 0: rev = rev * 10 + n % 10; n //= 10',s:r`n = 1234
rev = 0
while n > 0:
    rev = rev * 10 + n % 10
    n //= 10`},
 {t:'while True com break',l:'`while True:` roda para sempre, até um `break`. É o formato de menus e servidores: "fique esperando comandos até mandarem sair".',x:r`commands = ["look", "walk", "quit", "jump"]
i = 0
while True:
    cmd = commands[i]
    i += 1
    if cmd == "quit":
        break
    print(cmd)`,task:'Processe os comandos da lista em ordem até achar "quit". Guarde em actions quantos comandos vieram antes do quit e mostre "Bye".',c:r`commands = ["look", "take", "quit", "look"]
`,ts:[['actions == 2','actions == 2'],O('Bye'),OUTRO('Funciona com quit no começo','commands = ["look", "take", "quit", "look"]','commands = ["quit"]','r["actions"] == 0'),TEM('while True','Usa while True')],h:'i = 0; actions = 0; while True: if commands[i] == "quit": break; actions += 1; i += 1',s:r`commands = ["look", "take", "quit", "look"]
i = 0
actions = 0
while True:
    if commands[i] == "quit":
        break
    actions += 1
    i += 1
print("Bye")`},
 {t:'A sequência de Collatz',l:'Um mistério da matemática: pegue um número; se for par, divida por 2; se for ímpar, multiplique por 3 e some 1. Repita. Ninguém provou, mas parece que sempre se chega ao 1!',x:r`n = 6
n = n // 2 if n % 2 == 0 else 3 * n + 1
print(n)`,task:'Regra: se n é par, divida por 2; se é ímpar, faça 3 * n + 1. Repita até n virar 1 e guarde em steps quantos passos foram.',c:r`n = 27
`,ts:[['steps == 111','steps == 111'],OUTRO('Funciona com 6','n = 27','n = 6','r["steps"] == 8'),OUTRO('1 já chegou','n = 27','n = 1','r["steps"] == 0')],h:'steps = 0; while n != 1: ...; steps += 1',s:r`n = 27
steps = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    steps += 1`},
 {t:'MDC de Euclides',l:'Um dos algoritmos mais antigos (300 a.C.!) e usado até hoje na criptografia RSA: o máximo divisor comum de a e b é o mesmo de b e `a % b`. Repita até b virar 0; aí a é a resposta.',x:r`a, b = 48, 18
a, b = b, a % b
print(a, b)`,task:'Guarde em gcd o MDC de a e b.',c:r`a = 48
b = 18
`,ts:[['gcd == 6','gcd == 6'],OUTRO('Funciona com 17 e 5','a = 48','a = 17','r["gcd"] == 1')],h:'while b != 0: a, b = b, a % b; depois gcd = a',s:r`a = 48
b = 18
while b != 0:
    a, b = b, a % b
gcd = a`},
 {t:'Adivinhando pela metade',l:'Para adivinhar um número de 1 a 100, chute sempre **o meio** do intervalo que sobrou. Se for alto, o novo máximo é chute - 1; se for baixo, o novo mínimo é chute + 1. Em no máximo 7 chutes você acerta!',x:r`low, high = 1, 100
guess = (low + high) // 2
print(guess)`,task:'Ache secret chutando sempre o meio. Guarde em guesses quantos chutes foram e mostre cada chute.',c:r`secret = 73
low = 1
high = 100
`,ts:[['Acha com até 7 chutes','guesses <= 7 and str(secret) in _out.split()'],OUTRO('Acha o 1','secret = 73','secret = 1','r["guesses"] <= 7 and r["_out"].split()[-1] == "1"'),OUTRO('Acha o 100','secret = 73','secret = 100','r["guesses"] <= 7 and r["_out"].split()[-1] == "100"')],h:'guesses = 0; while True: guess = (low + high) // 2; print(guess); guesses += 1; if guess == secret: break; elif guess < secret: low = guess + 1; else: high = guess - 1',s:r`secret = 73
low = 1
high = 100
guesses = 0
while True:
    guess = (low + high) // 2
    print(guess)
    guesses += 1
    if guess == secret:
        break
    elif guess < secret:
        low = guess + 1
    else:
        high = guess - 1`},
 {t:'Até a entrada ser válida',l:'Programas pedem de novo até a pessoa digitar algo válido. Aqui as "digitações" estão numa lista.',x:r`inputs = ["a", "hi", "moon"]
i = 0
while len(inputs[i]) < 3:
    i += 1
print(inputs[i])`,task:'Ache o primeiro nome válido de inputs (depois do strip, com pelo menos 3 letras e só letras: use .isalpha()). Guarde em name e em tries quantas digitações foram usadas.',c:r`inputs = ["", "ab", "l1a", "  Lia ", "Rui"]
`,ts:[['name == "Lia" e tries == 4','name == "Lia" and tries == 4'],OUTRO('Primeira válida','inputs = ["", "ab", "l1a", "  Lia ", "Rui"]','inputs = ["Bia"]','r["name"] == "Bia" and r["tries"] == 1')],h:'i = 0; while not (len(inputs[i].strip()) >= 3 and inputs[i].strip().isalpha()): i += 1; name = inputs[i].strip(); tries = i + 1',s:r`inputs = ["", "ab", "l1a", "  Lia ", "Rui"]
i = 0
while True:
    name = inputs[i].strip()
    if len(name) >= 3 and name.isalpha():
        break
    i += 1
tries = i + 1`},
 {t:'Desafio: espera progressiva',l:'Defesa contra força bruta: a cada senha errada, o sistema espera o **dobro** do tempo antes da próxima tentativa (1, 2, 4, 8... segundos). Isso deixa o ataque lento demais.',x:r`wait = 1
wait *= 2`,task:'Guarde em total_wait a soma das esperas depois de failures erros seguidos (1 + 2 + 4 + ...), e em last_wait a última espera. Use while.',c:r`failures = 5
`,ts:[['total 31, última 16','total_wait == 31 and last_wait == 16'],OUTRO('Funciona com 10 erros','failures = 5','failures = 10','r["total_wait"] == 1023 and r["last_wait"] == 512'),TEM('while','Usa while')],h:'wait = 1; total_wait = 0; n = 0; while n < failures: total_wait += wait; last_wait = wait; wait *= 2; n += 1',s:r`failures = 5
wait = 1
total_wait = 0
n = 0
while n < failures:
    total_wait += wait
    last_wait = wait
    wait *= 2
    n += 1`},
]);

M('p08','Py 8 · Listas','P8','#1f4ac0','O Inventário da Aventureira: guarde muitos valores numa lista e domine cada operação.',[
 {t:'Criando uma lista',l:'Uma **lista** guarda vários valores em ordem, entre colchetes e separados por vírgula. As posições começam do 0, como nos textos, e `[-1]` é o último.',x:r`bag = ["rope", "torch", "map"]
print(bag[0])    # rope
print(bag[-1])   # map`,task:'Crie inventory com "sword", "shield" e "potion" (nessa ordem) e mostre o primeiro e o último item, um por linha.',c:'',ts:[['inventory certo','inventory == ["sword", "shield", "potion"]'],O('sword\npotion'),TEM('inventory[','Usa as posições da lista')],h:'print(inventory[0]) e print(inventory[-1])',s:r`inventory = ["sword", "shield", "potion"]
print(inventory[0])
print(inventory[-1])`},
 {t:'Tamanho e mudança',l:'`len(lista)` diz quantos itens ela tem. Diferente dos textos, listas podem ser **alteradas**: `lista[1] = "novo"` troca o item da posição 1.',x:r`bag = ["key", "torch"]
bag[1] = "lamp"
print(len(bag), bag)`,task:'O escudo quebrou: troque o item da posição 1 por "broken shield". Guarde em size o tamanho da lista.',c:r`inventory = ["sword", "shield", "potion"]
`,ts:[['Item trocado','inventory == ["sword", "broken shield", "potion"]'],['size == 3','size == 3']],h:'inventory[1] = "broken shield"',s:r`inventory = ["sword", "shield", "potion"]
inventory[1] = "broken shield"
size = len(inventory)`},
 {t:'append: adicionar no fim',l:'`lista.append(x)` coloca x no **fim** da lista. É o jeito mais comum de montar uma lista aos poucos.',x:r`bag = ["key"]
bag.append("rope")
print(bag)`,task:'Adicione "bow" e depois "map" ao inventário.',c:r`inventory = ["sword"]
`,ts:[['inventory certo','inventory == ["sword", "bow", "map"]'],TEM('.append(','Usa append')],h:'inventory.append("bow")',s:r`inventory = ["sword"]
inventory.append("bow")
inventory.append("map")`},
 {t:'insert e remove',l:'`lista.insert(posição, x)` põe x numa posição e empurra os outros para frente. `lista.remove(x)` tira a **primeira** ocorrência de x.',x:r`bag = ["torch", "map"]
bag.insert(0, "key")
bag.remove("torch")
print(bag)`,task:'Coloque "helmet" no começo e tire "rock".',c:r`inventory = ["sword", "rock", "potion"]
`,ts:[['inventory certo','inventory == ["helmet", "sword", "potion"]'],TEM('.insert(','Usa insert'),TEM('.remove(','Usa remove')],h:'inventory.insert(0, "helmet") e inventory.remove("rock")',s:r`inventory = ["sword", "rock", "potion"]
inventory.insert(0, "helmet")
inventory.remove("rock")`},
 {t:'pop: tirar e usar',l:'`lista.pop()` tira o **último** item e devolve ele, para você usar. `lista.pop(0)` tira o primeiro. Assim funciona uma pilha de cartas ou uma fila de atendimento.',x:r`bag = ["key", "torch", "map"]
last = bag.pop()
print(last, bag)`,task:'Beba a última poção: tire o último item de potions e guarde em drunk. Depois atenda o primeiro da fila: tire o primeiro de queue e guarde em served.',c:r`potions = ["heal", "mana", "speed"]
queue = ["ana", "rui", "bia"]
`,ts:[['drunk == "speed"','drunk == "speed" and potions == ["heal", "mana"]'],['served == "ana"','served == "ana" and queue == ["rui", "bia"]']],h:'drunk = potions.pop() e served = queue.pop(0)',s:r`potions = ["heal", "mana", "speed"]
queue = ["ana", "rui", "bia"]
drunk = potions.pop()
served = queue.pop(0)`},
 {t:'Está na lista?',l:'`x in lista` responde se x está na lista. Ótimo para listas de bloqueio.',x:r`bag = ["key", "map"]
if "key" in bag:
    print("Open the door")`,task:'Se ip estiver em blocked, mostre "Blocked"; senão "Allowed".',c:r`blocked = ["203.0.113.66", "198.51.100.23"]
ip = "10.0.0.5"
`,ts:[O('Allowed'),OUTRO('IP bloqueado','ip = "10.0.0.5"','ip = "198.51.100.23"','r["_out"] == "Blocked"'),TEM(' in blocked','Usa in')],h:'if ip in blocked:',s:r`blocked = ["203.0.113.66", "198.51.100.23"]
ip = "10.0.0.5"
if ip in blocked:
    print("Blocked")
else:
    print("Allowed")`},
 {t:'Percorrendo a lista',l:'`for item in lista:` passa por cada item, do primeiro ao último.',x:r`bag = ["key", "torch", "map"]
for item in bag:
    print(item)`,task:'Mostre cada item do inventário no formato "- sword".',c:r`inventory = ["sword", "shield", "potion"]
`,ts:[O('- sword\n- shield\n- potion'),OUTRO('Funciona com outra lista','inventory = ["sword", "shield", "potion"]','inventory = ["map"]','r["_out"] == "- map"')],h:'for item in inventory: print(f"- {item}")',s:r`inventory = ["sword", "shield", "potion"]
for item in inventory:
    print(f"- {item}")`},
 {t:'Somando a lista',l:'`sum(lista)` soma todos os números. A média é a soma dividida por `len(lista)`. Cuidado com a lista vazia: dividir por zero dá erro!',x:r`print(sum([1, 2, 3]))   # 6`,task:'Guarde em total a soma de prices e em average a média com 2 casas (0 se a lista estiver vazia).',c:r`prices = [12.5, 30, 7.25, 50]
`,ts:[['total e average certos','total == 99.75 and average == 24.94'],OUTRO('Lista vazia','prices = [12.5, 30, 7.25, 50]','prices = []','r["total"] == 0 and r["average"] == 0')],h:'average = round(total / len(prices), 2) if prices else 0',s:r`prices = [12.5, 30, 7.25, 50]
total = sum(prices)
average = round(total / len(prices), 2) if prices else 0`},
 {t:'Ordenando',l:'`sorted(lista)` devolve uma **lista nova** ordenada e não mexe na original. `lista.sort()` ordena a própria lista. Os dois aceitam `reverse=True` para ordem decrescente. `min()` e `max()` também funcionam em listas.',x:r`print(sorted([3, 1, 2]))   # [1, 2, 3]`,task:'Crie ranking com scores do maior para o menor, sem mudar scores. Guarde em best o maior e em worst o menor.',c:r`scores = [70, 95, 40, 88]
`,ts:[['ranking certo','ranking == [95, 88, 70, 40]'],['scores não mudou','scores == [70, 95, 40, 88]'],['best e worst','best == 95 and worst == 40']],h:'ranking = sorted(scores, reverse=True)',s:r`scores = [70, 95, 40, 88]
ranking = sorted(scores, reverse=True)
best = max(scores)
worst = min(scores)`},
 {t:'Filtrando',l:'Para filtrar, crie uma lista vazia e use `append` só nos itens que passam no if.',x:r`nums = [4, 12, 7, 30]
big = []
for n in nums:
    if n > 10:
        big.append(n)
print(big)`,task:'Crie expensive com os preços acima de 50, na mesma ordem.',c:r`prices = [12, 80, 55, 50, 99, 3]
`,ts:[['expensive certo','expensive == [80, 55, 99]'],OUTRO('Funciona com outra lista','prices = [12, 80, 55, 50, 99, 3]','prices = [51, 1]','r["expensive"] == [51]')],h:'expensive = []; for p in prices: if p > 50: expensive.append(p)',s:r`prices = [12, 80, 55, 50, 99, 3]
expensive = []
for p in prices:
    if p > 50:
        expensive.append(p)`},
 {t:'List comprehension',l:'Python tem um atalho para criar listas a partir de outras: `[expressão for x in lista if condição]`. O if é opcional. Lê-se: "x vezes 2, para cada x da lista".',x:r`nums = [1, 2, 3, 4]
doubled = [x * 2 for x in nums]
evens = [x for x in nums if x % 2 == 0]
print(doubled, evens)`,task:'Numa linha cada: crie with_tax com cada preço vezes 1.1 arredondado para 2 casas, e cheap com os preços menores que 20.',c:r`prices = [10, 25, 15, 40]
`,ts:[['with_tax certo','with_tax == [11.0, 27.5, 16.5, 44.0]'],['cheap certo','cheap == [10, 15]'],SEM('.append(','Sem append (use a forma curta)')],h:'with_tax = [round(p * 1.1, 2) for p in prices]',s:r`prices = [10, 25, 15, 40]
with_tax = [round(p * 1.1, 2) for p in prices]
cheap = [p for p in prices if p < 20]`},
 {t:'Fatias de lista',l:'Fatias funcionam em listas como nos textos: `lista[:3]` são os 3 primeiros, `lista[-2:]` os 2 últimos, `lista[::-1]` a lista invertida.',x:r`scores = [40, 95, 70, 88]
top = sorted(scores, reverse=True)[:3]
print(top)`,task:'Guarde em top3 os 3 maiores scores (do maior para o menor) e em reversed_log o log de trás para frente.',c:r`scores = [70, 95, 40, 88, 91]
log = ["start", "login", "logout"]
`,ts:[['top3 certo','top3 == [95, 91, 88]'],['reversed_log certo','reversed_log == ["logout", "login", "start"]']],h:'top3 = sorted(scores, reverse=True)[:3] e reversed_log = log[::-1]',s:r`scores = [70, 95, 40, 88, 91]
log = ["start", "login", "logout"]
top3 = sorted(scores, reverse=True)[:3]
reversed_log = log[::-1]`},
 {t:'Contar e achar posição',l:'`lista.count(x)` conta quantas vezes x aparece. `lista.index(x)` diz a posição da primeira vez (e dá erro se não existir, então confira com `in` antes).',x:r`print(["a", "b", "a"].count("a"))   # 2`,task:'Guarde em fails quantas vezes "FAIL" aparece em results e em first_ok a posição do primeiro "OK" (-1 se não houver).',c:r`results = ["FAIL", "FAIL", "OK", "FAIL", "OK"]
`,ts:[['fails 3 e first_ok 2','fails == 3 and first_ok == 2'],OUTRO('Sem OK dá -1','results = ["FAIL", "FAIL", "OK", "FAIL", "OK"]','results = ["FAIL"]','r["first_ok"] == -1')],h:'first_ok = results.index("OK") if "OK" in results else -1',s:r`results = ["FAIL", "FAIL", "OK", "FAIL", "OK"]
fails = results.count("FAIL")
first_ok = results.index("OK") if "OK" in results else -1`},
 {t:'Lista de listas',l:'Uma lista pode guardar outras listas: é uma **tabela** (matriz). `grid[1][2]` é a linha 1, coluna 2. Para percorrer, use um for dentro de outro, ou some cada linha.',x:r`grid = [[1, 2], [3, 4]]
print(grid[1][0])   # 3`,task:'sales tem as vendas de 3 dias (uma linha por dia). Guarde em daily a lista com o total de cada dia e em grand o total geral.',c:r`sales = [
    [10, 20, 5],
    [7, 0, 13],
    [30, 1, 4],
]
`,ts:[['daily certo','daily == [35, 20, 35]'],['grand == 90','grand == 90']],h:'daily = [sum(day) for day in sales]; grand = sum(daily)',s:r`sales = [
    [10, 20, 5],
    [7, 0, 13],
    [30, 1, 4],
]
daily = [sum(day) for day in sales]
grand = sum(daily)`},
 {t:'A armadilha da cópia',l:'`b = a` **não copia** a lista: as duas variáveis apontam para a mesma lista, e mudar uma muda a outra! Para copiar de verdade, use `a.copy()` (ou `a[:]`). Esse bug acontece com muita gente.',x:r`a = [1, 2]
b = a.copy()
b.append(3)   # a continua [1, 2]`,task:'O backup está sendo estragado junto com a lista original. Conserte para que backup fique com os dados antigos.',c:r`users = ["ana", "rui"]
backup = users
users.append("hacker")
print(backup)
`,ts:[['backup ficou intacto','backup == ["ana", "rui"]'],['users tem o novo nome','users == ["ana", "rui", "hacker"]']],h:'backup = users.copy()',s:r`users = ["ana", "rui"]
backup = users.copy()
users.append("hacker")
print(backup)`},
 {t:'Tirando repetidos',l:'Para tirar repetidos **mantendo a ordem**, monte uma lista nova e só adicione o item se ele ainda não estiver nela.',x:r`unique = ["10.0.0.1"]
ip = "10.0.0.2"
if ip not in unique:
    unique.append(ip)
print(unique)`,task:'Crie unique com os IPs do log sem repetição, na ordem em que apareceram.',c:r`log_ips = ["10.0.0.5", "203.0.113.66", "10.0.0.5", "8.8.8.8", "203.0.113.66"]
`,ts:[['unique certo','unique == ["10.0.0.5", "203.0.113.66", "8.8.8.8"]'],OUTRO('Funciona com outra lista','log_ips = ["10.0.0.5", "203.0.113.66", "10.0.0.5", "8.8.8.8", "203.0.113.66"]','log_ips = ["a", "a", "a"]','r["unique"] == ["a"]')],h:'unique = []; for ip in log_ips: if ip not in unique: unique.append(ip)',s:r`log_ips = ["10.0.0.5", "203.0.113.66", "10.0.0.5", "8.8.8.8", "203.0.113.66"]
unique = []
for ip in log_ips:
    if ip not in unique:
        unique.append(ip)`},
 {t:'Desafio: o pódio',l:'Duas listas "paralelas": `names[i]` é dono de `scores[i]`. Para achar o dono de uma nota, use `scores.index(nota)`.',x:r`names = ["Ana", "Rui", "Bia"]
scores = [70, 95, 80]
i = scores.index(max(scores))
print(names[i])`,task:'Mostre o pódio com os 3 melhores, no formato "1. bia - 95". (As notas são todas diferentes.)',c:r`names = ["ana", "bia", "caio", "duda", "leo"]
scores = [70, 95, 40, 88, 91]
`,ts:[O('1. bia - 95\n2. leo - 91\n3. duda - 88'),OUTRO('Funciona com outras notas','scores = [70, 95, 40, 88, 91]','scores = [99, 1, 2, 3, 4]','r["_out"] == "1. ana - 99\\n2. leo - 4\\n3. duda - 3"')],h:'for pos, sc in enumerate(sorted(scores, reverse=True)[:3], 1): name = names[scores.index(sc)]',s:r`names = ["ana", "bia", "caio", "duda", "leo"]
scores = [70, 95, 40, 88, 91]
top = sorted(scores, reverse=True)[:3]
for pos, sc in enumerate(top, 1):
    name = names[scores.index(sc)]
    print(f"{pos}. {name} - {sc}")`},
 {t:'Desafio: analisando o log',l:'Cada linha do log é um texto "ip status". Quebre com split e filtre. Status 401 quer dizer "não autorizado" (senha errada).',x:r`line = "10.0.0.1 200"
ip, status = line.split()
print(ip)
print(status)`,task:'Crie bad_ips com os IPs (sem repetir, na ordem) das linhas com status 401, e mostre "Suspicious: N" com quantos são.',c:r`log = [
    "10.0.0.5 200",
    "203.0.113.66 401",
    "203.0.113.66 401",
    "10.0.0.7 200",
    "198.51.100.23 401",
]
`,ts:[['bad_ips certo','bad_ips == ["203.0.113.66", "198.51.100.23"]'],O('Suspicious: 2')],h:'for line in log: ip, status = line.split(); if status == "401" and ip not in bad_ips: bad_ips.append(ip)',s:r`log = [
    "10.0.0.5 200",
    "203.0.113.66 401",
    "203.0.113.66 401",
    "10.0.0.7 200",
    "198.51.100.23 401",
]
bad_ips = []
for line in log:
    ip, status = line.split()
    if status == "401" and ip not in bad_ips:
        bad_ips.append(ip)
print(f"Suspicious: {len(bad_ips)}")`},
]);

M('p09','Py 9 · Tuplas e conjuntos','P9','#1a3fae','O Cofre das Coleções: tuplas que não mudam e conjuntos sem repetição.',[
 {t:'Tuplas',l:'Uma **tupla** é como uma lista, mas com parênteses e **imutável**: depois de criada, não muda. Use para coisas que andam juntas, como coordenadas. Dá para "desempacotar": `x, y = ponto`.',x:r`point = (3, 4)
x, y = point`,task:'Desempacote point em x e y e guarde em distance a distância até a origem: a raiz de x² + y² (raiz é ** 0.5).',c:r`point = (3, 4)
`,ts:[['distance == 5.0','distance == 5.0'],OUTRO('Funciona com (6, 8)','point = (3, 4)','point = (6, 8)','r["distance"] == 10.0'),TEM('x, y = point','Desempacota a tupla')],h:'x, y = point; distance = (x ** 2 + y ** 2) ** 0.5',s:r`point = (3, 4)
x, y = point
distance = (x ** 2 + y ** 2) ** 0.5`},
 {t:'Tupla não muda',l:'Tentar mudar uma tupla dá **TypeError**. Isso é uma proteção: dados que não devem mudar (como a configuração de fábrica) ficam seguros. Para "mudar", crie uma tupla nova.',x:r`color = (255, 0, 0)
new = (color[0], 128, color[2])`,task:'O código tenta mudar a tupla e dá erro. Em vez disso, crie new_color: uma tupla nova igual a color, mas com o verde (posição 1) valendo 128.',c:r`color = (255, 0, 0)
color[1] = 128
`,ts:[['new_color certo','new_color == (255, 128, 0)'],['color continua igual','color == (255, 0, 0)']],h:'new_color = (color[0], 128, color[2])',s:r`color = (255, 0, 0)
new_color = (color[0], 128, color[2])`},
 {t:'zip: andando junto',l:'`zip(a, b)` anda por duas listas ao mesmo tempo, entregando um par (tupla) a cada volta.',x:r`names = ["Ana", "Rui"]
scores = [90, 75]
for name, score in zip(names, scores):
    print(name, score)`,task:'Mostre cada aluna e sua nota no formato "ana: 7".',c:r`names = ["ana", "bia", "lia"]
grades = [7, 9, 10]
`,ts:[O('ana: 7\nbia: 9\nlia: 10'),TEM('zip(','Usa zip')],h:'for name, g in zip(names, grades): print(f"{name}: {g}")',s:r`names = ["ana", "bia", "lia"]
grades = [7, 9, 10]
for name, g in zip(names, grades):
    print(f"{name}: {g}")`},
 {t:'Lista de tuplas',l:'Uma lista de tuplas é como uma pequena tabela. No for, desempacote cada linha direto: `for name, price in products:`.',x:r`products = [("rope", 5), ("lamp", 12)]
for name, price in products:
    print(name, price)`,task:'Guarde em total o valor do estoque: soma de preço vezes quantidade de cada produto.',c:r`products = [("sword", 50, 2), ("shield", 30, 1), ("potion", 5, 10)]
`,ts:[['total == 180','total == 180'],OUTRO('Funciona com outra lista','products = [("sword", 50, 2), ("shield", 30, 1), ("potion", 5, 10)]','products = [("x", 3, 3)]','r["total"] == 9')],h:'for name, price, qty in products: total += price * qty',s:r`products = [("sword", 50, 2), ("shield", 30, 1), ("potion", 5, 10)]
total = 0
for name, price, qty in products:
    total += price * qty`},
 {t:'Ordenando tuplas',l:'Tuplas são comparadas item por item: primeiro o 1º; se empatar, o 2º. Por isso `sorted` numa lista de tuplas (nota, nome) ordena pela nota e desempata pelo nome.',x:r`print(sorted([(2, "b"), (1, "z"), (2, "a")]))
# [(1, 'z'), (2, 'a'), (2, 'b')]`,task:'Crie ranking: a lista de (nota, nome) ordenada da maior nota para a menor. Empates ficam em ordem alfabética invertida (é o que reverse=True faz).',c:r`players = [(88, "leo"), (95, "bia"), (88, "ana")]
`,ts:[['ranking certo','ranking == [(95, "bia"), (88, "leo"), (88, "ana")]']],h:'ranking = sorted(players, reverse=True)',s:r`players = [(88, "leo"), (95, "bia"), (88, "ana")]
ranking = sorted(players, reverse=True)`},
 {t:'Conjuntos (set)',l:'Um **set** (conjunto) guarda valores **sem repetição** e sem ordem. `set(lista)` tira os repetidos na hora. É também muito rápido para perguntar "x está aqui?".',x:r`print(set([1, 1, 2]))   # {1, 2}`,task:'Guarde em visitors quantos IPs diferentes aparecem no log, usando set.',c:r`log_ips = ["10.0.0.5", "8.8.8.8", "10.0.0.5", "1.1.1.1", "8.8.8.8"]
`,ts:[['visitors == 3','visitors == 3'],TEM('set(','Usa set')],h:'visitors = len(set(log_ips))',s:r`log_ips = ["10.0.0.5", "8.8.8.8", "10.0.0.5", "1.1.1.1", "8.8.8.8"]
visitors = len(set(log_ips))`},
 {t:'add e discard',l:'`s.add(x)` coloca x no conjunto (se já existir, nada muda). `s.discard(x)` tira x (sem erro se não existir). Um conjunto vazio se cria com `set()`, porque `{}` é outra coisa (um dicionário).',x:r`blocked = set()
blocked.add("1.2.3.4")`,task:'Bloqueie todos os IPs de attackers e depois desbloqueie "10.0.0.5", que era um falso positivo.',c:r`blocked = {"203.0.113.66"}
attackers = ["198.51.100.23", "203.0.113.66", "10.0.0.5"]
`,ts:[['blocked certo','blocked == {"203.0.113.66", "198.51.100.23"}'],TEM('.add(','Usa add'),TEM('.discard(','Usa discard')],h:'for ip in attackers: blocked.add(ip); depois blocked.discard("10.0.0.5")',s:r`blocked = {"203.0.113.66"}
attackers = ["198.51.100.23", "203.0.113.66", "10.0.0.5"]
for ip in attackers:
    blocked.add(ip)
blocked.discard("10.0.0.5")`},
 {t:'União, interseção e diferença',l:'Conjuntos fazem contas de grupos: `a | b` junta os dois (união), `a & b` fica com o que está nos dois (interseção), `a - b` fica com o que está em a mas não em b (diferença).',x:r`print({1, 2} & {2, 3})   # {2}`,task:'Guarde em both os IPs vistos nos dois dias, em new os que só apareceram hoje, e em everyone todos.',c:r`yesterday = {"10.0.0.5", "8.8.8.8", "1.1.1.1"}
today = {"8.8.8.8", "203.0.113.66", "1.1.1.1"}
`,ts:[['both certo','both == {"8.8.8.8", "1.1.1.1"}'],['new certo','new == {"203.0.113.66"}'],['everyone certo','everyone == yesterday | today and len(everyone) == 4']],h:'both = yesterday & today; new = today - yesterday; everyone = yesterday | today',s:r`yesterday = {"10.0.0.5", "8.8.8.8", "1.1.1.1"}
today = {"8.8.8.8", "203.0.113.66", "1.1.1.1"}
both = yesterday & today
new = today - yesterday
everyone = yesterday | today`},
 {t:'Lista de permissão',l:'Conferir se alguém está autorizado é perfeito para set. Note a diferença: o resultado aqui deve ser uma **lista** na ordem dos logins, então percorra os logins e pergunte ao set.',x:r`allowed = {"ana", "rui"}
user = "zed"
if user not in allowed:
    print("Intruder!")`,task:'Crie intruders: os usuários de logins que não estão em allowed, na ordem e sem repetir.',c:r`allowed = {"ana", "rui", "bia"}
logins = ["ana", "mallory", "rui", "eve", "mallory"]
`,ts:[['intruders certo','intruders == ["mallory", "eve"]']],h:'intruders = []; for u in logins: if u not in allowed and u not in intruders: intruders.append(u)',s:r`allowed = {"ana", "rui", "bia"}
logins = ["ana", "mallory", "rui", "eve", "mallory"]
intruders = []
for u in logins:
    if u not in allowed and u not in intruders:
        intruders.append(u)`},
 {t:'Desafio: permissões',l:'`a <= b` pergunta se a está contido em b (todo item de a está em b). Em segurança, cada ação exige um conjunto de permissões, e o usuário precisa ter todas.',x:r`print({"read"} <= {"read", "write"})   # True`,task:'Guarde em missing as permissões que faltam ao usuário (como lista em ordem alfabética) e em can_deploy se ele tem todas as exigidas.',c:r`required = {"read", "write", "deploy"}
user_perms = {"read", "write", "comment"}
`,ts:[['missing certo','missing == ["deploy"]'],['can_deploy False','can_deploy is False'],OUTRO('Usuário com tudo','user_perms = {"read", "write", "comment"}','user_perms = {"read", "write", "deploy", "admin"}','r["missing"] == [] and r["can_deploy"] is True')],h:'missing = sorted(required - user_perms); can_deploy = required <= user_perms',s:r`required = {"read", "write", "deploy"}
user_perms = {"read", "write", "comment"}
missing = sorted(required - user_perms)
can_deploy = required <= user_perms`},
]);
})();

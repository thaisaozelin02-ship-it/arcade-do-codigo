/* Arcade do Código: curso "Python do zero", parte 4 (capítulos 10 e 11). Ajudantes em py-curso-1.js. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const r=String.raw,{O,TEM,SEM,OUTRO}=window.ARC_PY;
const M=(id,n,s,c,d,f)=>{EXT.mundos.push({id,n,s,c,tr:'python',lv:'Intermediário',d,f:f.map(x=>({m:'py',...x}))});EXT.reliq[id]='orb'};

M('p10','Py 10 · Dicionários','P10','#7a5cff','O Arquivo do Reino: guarde dados com nome (chave e valor) e organize informações de verdade.',[
 {t:'Chave e valor',l:'Um **dicionário** guarda pares **chave: valor** entre chaves. Em vez de posição, você busca pelo nome: `hero["hp"]`. É como uma ficha de cadastro.',x:r`hero = {"name": "Aria", "hp": 100}
print(hero["name"])`,task:'Crie user com as chaves "name" ("lia"), "role" ("analyst") e "active" (True). Mostre o role usando a chave.',c:'',ts:[['user certo','user == {"name": "lia", "role": "analyst", "active": True}'],O('analyst'),TEM('user["role"]','Busca pela chave')],h:'user = {"name": "lia", "role": "analyst", "active": True}',s:r`user = {"name": "lia", "role": "analyst", "active": True}
print(user["role"])`},
 {t:'Adicionar e alterar',l:'`d[chave] = valor` cria a chave se ela não existir, ou troca o valor se já existir. Os atalhos `+=` e `-=` também funcionam.',x:r`hero = {"name": "Lia", "hp": 100}
hero["level"] = 2
hero["hp"] -= 30
print(hero)`,task:'O herói subiu de nível: crie a chave "level" com 2, tire 30 de "hp" e troque "weapon" para "axe".',c:r`hero = {"name": "Aria", "hp": 100, "weapon": "sword"}
`,ts:[['hero certo','hero == {"name": "Aria", "hp": 70, "weapon": "axe", "level": 2}']],h:'hero["level"] = 2; hero["hp"] -= 30; hero["weapon"] = "axe"',s:r`hero = {"name": "Aria", "hp": 100, "weapon": "sword"}
hero["level"] = 2
hero["hp"] -= 30
hero["weapon"] = "axe"`},
 {t:'get: buscar sem erro',l:'Buscar uma chave que não existe com `d["x"]` dá **KeyError**. `d.get("x", padrão)` devolve o padrão em vez de dar erro.',x:r`prices = {"sword": 50}
print(prices.get("dragon egg", 0))   # 0`,task:'Guarde em price o preço de item, ou 0 se ele não estiver no catálogo.',c:r`prices = {"sword": 50, "potion": 5}
item = "dragon egg"
`,ts:[['price == 0','price == 0'],OUTRO('Item que existe','item = "dragon egg"','item = "sword"','r["price"] == 50'),TEM('.get(','Usa get')],h:'price = prices.get(item, 0)',s:r`prices = {"sword": 50, "potion": 5}
item = "dragon egg"
price = prices.get(item, 0)`},
 {t:'in e del',l:'`chave in d` pergunta se a chave existe. `del d[chave]` apaga o par. Segurança: dados sensíveis (como senhas temporárias) devem ser apagados assim que não forem mais necessários.',x:r`d = {"name": "Lia", "temp": 1}
if "temp" in d:
    del d["temp"]
print(d)`,task:'Apague "temp_password" do registro, se existir, e guarde em has_email se o registro tem a chave "email".',c:r`record = {"user": "lia", "temp_password": "x9!k", "email": "lia@nebula.com"}
`,ts:[['Senha apagada','"temp_password" not in record and record["user"] == "lia"'],['has_email True','has_email is True'],OUTRO('Sem a senha temporária, não dá erro','"temp_password": "x9!k", ','','"user" in r["record"]')],h:'if "temp_password" in record: del record["temp_password"]',s:r`record = {"user": "lia", "temp_password": "x9!k", "email": "lia@nebula.com"}
if "temp_password" in record:
    del record["temp_password"]
has_email = "email" in record`},
 {t:'Percorrendo pares',l:'`for chave, valor in d.items():` passa por cada par. Só `for chave in d:` passa pelas chaves.',x:r`prices = {"sword": 50, "potion": 8}
for item, price in prices.items():
    print(item, price)`,task:'Mostre cada item do catálogo no formato "sword: 50".',c:r`prices = {"sword": 50, "shield": 30, "potion": 5}
`,ts:[O('sword: 50\nshield: 30\npotion: 5'),TEM('.items()','Usa items()')],h:'for item, price in prices.items(): print(f"{item}: {price}")',s:r`prices = {"sword": 50, "shield": 30, "potion": 5}
for item, price in prices.items():
    print(f"{item}: {price}")`},
 {t:'keys e values',l:'`d.keys()` são as chaves e `d.values()` os valores. Dá para usar `sum()`, `max()`, `len()` e `sorted()` neles.',x:r`stock = {"rope": 3, "lamp": 7}
print(sum(stock.values()))`,task:'Guarde em total_items a soma do estoque e em names a lista dos nomes em ordem alfabética.',c:r`stock = {"sword": 3, "potion": 12, "arrow": 40}
`,ts:[['total_items == 55','total_items == 55'],['names certo','names == ["arrow", "potion", "sword"]']],h:'total_items = sum(stock.values()); names = sorted(stock.keys())',s:r`stock = {"sword": 3, "potion": 12, "arrow": 40}
total_items = sum(stock.values())
names = sorted(stock.keys())`},
 {t:'Contando com dicionário',l:'O uso mais famoso do dicionário: **contar**. Para cada item, `count[item] = count.get(item, 0) + 1`. Na primeira vez o get devolve 0.',x:r`words = ["sun", "moon", "sun"]
count = {}
for w in words:
    count[w] = count.get(w, 0) + 1
print(count)`,task:'Crie count com quantas vezes cada palavra aparece.',c:r`words = ["fire", "ice", "fire", "wind", "fire", "ice"]
`,ts:[['count certo','count == {"fire": 3, "ice": 2, "wind": 1}'],OUTRO('Funciona com outra lista','words = ["fire", "ice", "fire", "wind", "fire", "ice"]','words = ["a"]','r["count"] == {"a": 1}')],h:'count = {}; for w in words: count[w] = count.get(w, 0) + 1',s:r`words = ["fire", "ice", "fire", "wind", "fire", "ice"]
count = {}
for w in words:
    count[w] = count.get(w, 0) + 1`},
 {t:'Falhas por IP',l:'O mesmo padrão de contagem, agora como analista de segurança: conte as falhas de login de cada IP.',x:r`attempts = [("10.0.0.1", True), ("9.9.9.9", False)]
for ip, ok in attempts:
    if not ok:
        print("fail:", ip)`,task:'Crie fails: para cada IP, quantas tentativas falharam (ok é False). IPs sem falha não entram.',c:r`attempts = [
    ("203.0.113.66", False),
    ("10.0.0.5", True),
    ("203.0.113.66", False),
    ("198.51.100.23", False),
    ("203.0.113.66", True),
]
`,ts:[['fails certo','fails == {"203.0.113.66": 2, "198.51.100.23": 1}']],h:'if not ok: fails[ip] = fails.get(ip, 0) + 1',s:r`attempts = [
    ("203.0.113.66", False),
    ("10.0.0.5", True),
    ("203.0.113.66", False),
    ("198.51.100.23", False),
    ("203.0.113.66", True),
]
fails = {}
for ip, ok in attempts:
    if not ok:
        fails[ip] = fails.get(ip, 0) + 1`},
 {t:'Quem tem o maior valor?',l:'`max(d, key=d.get)` devolve a **chave** com o maior valor. O `key=` diz ao max: "compare usando o valor de cada chave".',x:r`scores = {"Ana": 70, "Rui": 95}
best = max(scores, key=scores.get)
print(best)`,task:'Guarde em top_ip o IP com mais falhas e em top_count quantas foram.',c:r`fails = {"203.0.113.66": 14, "198.51.100.23": 31, "10.0.0.7": 2}
`,ts:[['top_ip e top_count','top_ip == "198.51.100.23" and top_count == 31'],TEM('key=','Usa key=')],h:'top_ip = max(fails, key=fails.get); top_count = fails[top_ip]',s:r`fails = {"203.0.113.66": 14, "198.51.100.23": 31, "10.0.0.7": 2}
top_ip = max(fails, key=fails.get)
top_count = fails[top_ip]`},
 {t:'Agrupando',l:'Um dicionário pode guardar listas como valores. Para agrupar: se a chave ainda não existe, crie uma lista vazia; depois dê append.',x:r`groups = {}
cls, name = "mage", "Lia"
if cls not in groups:
    groups[cls] = []
groups[cls].append(name)
print(groups)`,task:'Crie by_class agrupando os nomes dos jogadores pela classe, na ordem em que aparecem.',c:r`players = [("aria", "mage"), ("bruno", "warrior"), ("caio", "mage"), ("duda", "rogue")]
`,ts:[['by_class certo','by_class == {"mage": ["aria", "caio"], "warrior": ["bruno"], "rogue": ["duda"]}']],h:'by_class = {}; for name, cls in players: ...',s:r`players = [("aria", "mage"), ("bruno", "warrior"), ("caio", "mage"), ("duda", "rogue")]
by_class = {}
for name, cls in players:
    if cls not in by_class:
        by_class[cls] = []
    by_class[cls].append(name)`},
 {t:'Lista de dicionários',l:'Dados reais (de APIs, bancos e planilhas) quase sempre chegam como uma **lista de dicionários**: cada dicionário é um registro.',x:r`users = [{"name": "Ana"}, {"name": "Rui"}]
for u in users:
    print(u["name"])`,task:'Crie admins com os nomes dos usuários ativos que têm role "admin".',c:r`users = [
    {"name": "ana", "role": "admin", "active": True},
    {"name": "rui", "role": "user", "active": True},
    {"name": "old_admin", "role": "admin", "active": False},
    {"name": "bia", "role": "admin", "active": True},
]
`,ts:[['admins certo','admins == ["ana", "bia"]']],h:'admins = [u["name"] for u in users if u["role"] == "admin" and u["active"]]',s:r`users = [
    {"name": "ana", "role": "admin", "active": True},
    {"name": "rui", "role": "user", "active": True},
    {"name": "old_admin", "role": "admin", "active": False},
    {"name": "bia", "role": "admin", "active": True},
]
admins = [u["name"] for u in users if u["role"] == "admin" and u["active"]]`},
 {t:'Dicionário dentro de dicionário',l:'Configurações costumam ter níveis: `config["db"]["port"]`. Para mudar um valor de dentro, use as duas chaves.',x:r`config = {"db": {"host": "localhost", "port": 5432}}
print(config["db"]["host"])`,task:'Guarde em port a porta do banco, troque debug para False (deixar debug ligado em produção é falha de segurança) e mostre a porta.',c:r`config = {
    "app": {"name": "nebula", "debug": True},
    "db": {"host": "localhost", "port": 5432},
}
`,ts:[['port == 5432','port == 5432'],['debug desligado','config["app"]["debug"] is False'],O('5432')],h:'port = config["db"]["port"]; config["app"]["debug"] = False',s:r`config = {
    "app": {"name": "nebula", "debug": True},
    "db": {"host": "localhost", "port": 5432},
}
port = config["db"]["port"]
config["app"]["debug"] = False
print(port)`},
 {t:'Dict comprehension',l:'Como nas listas, há um atalho para criar dicionários: `{chave: valor for ... in ...}`.',x:r`squares = {n: n * n for n in range(4)}`,task:'Numa linha, crie sale com os preços 10% mais baratos (arredondados para 2 casas). Em outra, crie cheap só com os itens que custam menos de 20.',c:r`prices = {"sword": 50, "potion": 5.5, "map": 12}
`,ts:[['sale certo','sale == {"sword": 45.0, "potion": 4.95, "map": 10.8}'],['cheap certo','cheap == {"potion": 5.5, "map": 12}']],h:'sale = {k: round(v * 0.9, 2) for k, v in prices.items()}',s:r`prices = {"sword": 50, "potion": 5.5, "map": 12}
sale = {k: round(v * 0.9, 2) for k, v in prices.items()}
cheap = {k: v for k, v in prices.items() if v < 20}`},
 {t:'Ordenando por valor',l:'`sorted(d.items())` dá uma lista de pares (chave, valor) ordenada pela chave. Para ordenar pelo **valor**, passe `key=lambda par: par[1]`. Uma **lambda** é uma mini função de uma linha: recebe par e devolve `par[1]`, o valor.',x:r`d = {"Ana": 70, "Rui": 40}
print(sorted(d.items(), key=lambda p: p[1]))`,task:'Crie ranking: a lista de pares (nome, pontos) do maior para o menor número de pontos.',c:r`points = {"ana": 30, "rui": 85, "bia": 50}
`,ts:[['ranking certo','ranking == [("rui", 85), ("bia", 50), ("ana", 30)]'],TEM('lambda','Usa lambda')],h:'ranking = sorted(points.items(), key=lambda p: p[1], reverse=True)',s:r`points = {"ana": 30, "rui": 85, "bia": 50}
ranking = sorted(points.items(), key=lambda p: p[1], reverse=True)`},
 {t:'Invertendo o dicionário',l:'Às vezes você tem nome → id e precisa de id → nome. Percorra os pares e monte o dicionário ao contrário.',x:r`d = {"a": 1, "b": 2}
inv = {v: k for k, v in d.items()}
print(inv)`,task:'Crie by_id, que vai do id para o nome de usuário.',c:r`ids = {"ana": 101, "rui": 102, "bia": 103}
`,ts:[['by_id certo','by_id == {101: "ana", 102: "rui", 103: "bia"}']],h:'by_id = {v: k for k, v in ids.items()}',s:r`ids = {"ana": 101, "rui": 102, "bia": 103}
by_id = {v: k for k, v in ids.items()}`},
 {t:'Desafio: carrinho de compras',l:'Junte dicionários, listas e tuplas: o catálogo é um dicionário, e o carrinho uma lista de (item, quantidade). Itens que não existem no catálogo não podem quebrar o programa.',x:r`cart = [("rope", 2), ("lamp", 1)]
for item, qty in cart:
    print(item, qty)`,task:'Guarde em total o valor do carrinho e em unknown a lista dos itens que não estão no catálogo.',c:r`catalog = {"sword": 50, "potion": 5, "arrow": 1}
cart = [("sword", 1), ("potion", 4), ("dragon", 1), ("arrow", 20)]
`,ts:[['total == 90','total == 90'],['unknown certo','unknown == ["dragon"]'],OUTRO('Funciona com outro carrinho','cart = [("sword", 1), ("potion", 4), ("dragon", 1), ("arrow", 20)]','cart = [("x", 1), ("arrow", 3)]','r["total"] == 3 and r["unknown"] == ["x"]')],h:'if item in catalog: total += catalog[item] * qty; else: unknown.append(item)',s:r`catalog = {"sword": 50, "potion": 5, "arrow": 1}
cart = [("sword", 1), ("potion", 4), ("dragon", 1), ("arrow", 20)]
total = 0
unknown = []
for item, qty in cart:
    if item in catalog:
        total += catalog[item] * qty
    else:
        unknown.append(item)`},
 {t:'Desafio: relatório de acessos',l:'Agora um relatório de verdade a partir de registros: conte as falhas por usuário e liste quem passou do limite.',x:r`events = [{"user": "ana", "result": "ok"}, {"user": "zed", "result": "fail"}]
for e in events:
    if e["result"] == "fail":
        print("fail:", e["user"])`,task:'Crie fails (usuário → número de falhas) e alert: a lista, em ordem alfabética, dos usuários com 3 ou mais falhas.',c:r`events = [
    {"user": "ana", "result": "ok"},
    {"user": "rui", "result": "fail"},
    {"user": "rui", "result": "fail"},
    {"user": "eve", "result": "fail"},
    {"user": "rui", "result": "fail"},
    {"user": "eve", "result": "fail"},
    {"user": "eve", "result": "fail"},
    {"user": "eve", "result": "fail"},
    {"user": "ana", "result": "fail"},
]
`,ts:[['fails certo','fails == {"rui": 3, "eve": 4, "ana": 1}'],['alert certo','alert == ["eve", "rui"]']],h:'Conte com fails.get(user, 0) + 1 e depois alert = sorted(u for u, n in fails.items() if n >= 3)',s:r`events = [
    {"user": "ana", "result": "ok"},
    {"user": "rui", "result": "fail"},
    {"user": "rui", "result": "fail"},
    {"user": "eve", "result": "fail"},
    {"user": "rui", "result": "fail"},
    {"user": "eve", "result": "fail"},
    {"user": "eve", "result": "fail"},
    {"user": "eve", "result": "fail"},
    {"user": "ana", "result": "fail"},
]
fails = {}
for e in events:
    if e["result"] == "fail":
        fails[e["user"]] = fails.get(e["user"], 0) + 1
alert = sorted(u for u, n in fails.items() if n >= 3)`},
]);

M('p11','Py 11 · Funções','P11','#6b4fe8','A Oficina de Feitiços: crie suas próprias funções e reaproveite código.',[
 {t:'Criando uma função',l:'Uma **função** é um bloco de código com nome, que você roda quando quiser. `def nome():` cria; `nome()` chama. Criar não roda nada: só a chamada roda.',x:r`def cheer():
    print("Hooray!")

cheer()
cheer()`,task:'Crie a função welcome() que mostra "Welcome to the tavern!" e chame ela duas vezes.',c:'',ts:[['welcome existe','callable(welcome)'],O('Welcome to the tavern!\nWelcome to the tavern!'),['Um print só','_src.count("print") == 1']],h:'def welcome():\n    print("Welcome to the tavern!")',s:r`def welcome():
    print("Welcome to the tavern!")

welcome()
welcome()`},
 {t:'Parâmetros',l:'**Parâmetros** são as entradas da função, entre os parênteses. Cada chamada pode mandar um valor diferente.',x:r`def greet(name):
    print(f"Hi, {name}")

greet("Lia")`,task:'Crie greet(name) que mostra "Hello, NOME!" e chame com "Lia" e depois "Rui".',c:'',ts:[O('Hello, Lia!\nHello, Rui!'),TEM('def greet(name)','Cria greet(name)')],h:'def greet(name): print(f"Hello, {name}!")',s:r`def greet(name):
    print(f"Hello, {name}!")

greet("Lia")
greet("Rui")`},
 {t:'return',l:'`return` **devolve** um valor para quem chamou, e a função termina ali. Com ele, o resultado pode ser guardado numa variável e usado em contas.',x:r`def square(n):
    return n * n

x = square(4) + 1   # 17`,task:'Crie double(n) que devolve o dobro de n.',c:'',ts:[['double(4) == 8','double(4) == 8'],['double(-1) == -2','double(-1) == -2'],TEM('return','Usa return')],h:'def double(n):\n    return n * 2',s:r`def double(n):
    return n * 2`},
 {t:'print não é return',l:'Erro clássico: a função mostra o resultado com print, mas não devolve nada. Aí `x = area(3, 4)` guarda **None** (nada). Funções que calculam devem usar return; quem chama decide se mostra.',x:r`def f():
    print(5)

x = f()   # mostra 5, mas x é None`,task:'Conserte area para devolver o resultado. O total deve ser a soma de duas áreas.',c:r`def area(w, h):
    print(w * h)

total = area(3, 4) + area(2, 5)
`,ts:[['area(3, 4) == 12','area(3, 4) == 12'],['total == 22','total == 22']],h:'Troque o print por return.',s:r`def area(w, h):
    return w * h

total = area(3, 4) + area(2, 5)`},
 {t:'Vários parâmetros',l:'Separe os parâmetros por vírgula. Na chamada, os valores entram na mesma ordem.',x:r`def full(first, last):
    return first + " " + last`,task:'Crie price_after(price, qty, discount) que devolve price vezes qty menos discount por cento, arredondado para 2 casas.',c:'',ts:[['10 x 3 com 10%','price_after(10, 3, 10) == 27.0'],['Sem desconto','price_after(4.5, 2, 0) == 9.0'],['Desconto total','price_after(99, 1, 100) == 0']],h:'return round(price * qty * (1 - discount / 100), 2)',s:r`def price_after(price, qty, discount):
    return round(price * qty * (1 - discount / 100), 2)`},
 {t:'Valor padrão',l:'Um parâmetro pode ter um **valor padrão**: `def power(base, exp=2):`. Se a chamada não mandar exp, ele vale 2. Parâmetros com padrão vêm por último.',x:r`def hit(hp, damage=10):
    return hp - damage

hit(50)       # 40
hit(50, 25)   # 25`,task:'Crie power(base, exp=2) que devolve base elevado a exp.',c:'',ts:[['power(5) == 25','power(5) == 25'],['power(2, 10) == 1024','power(2, 10) == 1024'],TEM('exp=2','Usa valor padrão')],h:'def power(base, exp=2):\n    return base ** exp',s:r`def power(base, exp=2):
    return base ** exp`},
 {t:'Argumentos com nome',l:'Na chamada, dá para dizer o nome do parâmetro: `make_user(name="lia", role="admin")`. Fica mais claro e a ordem não importa.',x:r`print("a", "b", sep="-")   # sep é um argumento com nome`,task:'Crie make_user(name, role="user", active=True) que devolve um dicionário com essas três chaves. Depois guarde em admin o resultado de chamar com name="lia" e role="admin", usando nomes.',c:'',ts:[['Padrões funcionam','make_user("rui") == {"name": "rui", "role": "user", "active": True}'],['admin certo','admin == {"name": "lia", "role": "admin", "active": True}'],TEM('role="admin"','Chama com argumento com nome')],h:'def make_user(name, role="user", active=True):\n    return {"name": name, "role": role, "active": active}',s:r`def make_user(name, role="user", active=True):
    return {"name": name, "role": role, "active": active}

admin = make_user(name="lia", role="admin")`},
 {t:'Funções que respondem sim ou não',l:'Funções que devolvem True ou False deixam o código legível: `if is_strong(pw):`. O nome costuma começar com `is_` ou `has_`. Dá para devolver a comparação direto: `return n > 0`.',x:r`def is_adult(age):
    return age >= 18`,task:'Crie is_strong(pw): True se tiver 10 ou mais caracteres, pelo menos um dígito (.isdigit()) e pelo menos uma letra maiúscula (.isupper()).',c:'',ts:[['Forte','is_strong("Dragon2026x") is True'],['Sem dígito','is_strong("DragonTavern") is False'],['Sem maiúscula','is_strong("dragon2026x") is False'],['Curta','is_strong("Dr4gon") is False']],h:'has_digit = False; has_upper = False; for ch in pw: ...; return len(pw) >= 10 and has_digit and has_upper',s:r`def is_strong(pw):
    has_digit = False
    has_upper = False
    for ch in pw:
        if ch.isdigit():
            has_digit = True
        if ch.isupper():
            has_upper = True
    return len(pw) >= 10 and has_digit and has_upper`},
 {t:'Devolvendo vários valores',l:'`return a, b` devolve uma tupla com os dois. Quem chama desempacota: `lo, hi = min_max(nums)`.',x:r`def split_name(full):
    first, last = full.split()
    return first, last`,task:'Crie min_max(nums) que devolve o menor e o maior número, sem usar min() nem max().',c:'',ts:[['Funciona','min_max([4, 9, 1, 7]) == (1, 9)'],['Negativos','min_max([-3, -8]) == (-8, -3)'],['Um item','min_max([5]) == (5, 5)'],['Sem min() nem max()','not any(t in _src.replace("min_max(", "") for t in ["min(", "max("])']],h:'lo = hi = nums[0]; for n in nums: if n < lo: lo = n; if n > hi: hi = n; return lo, hi',s:r`def min_max(nums):
    lo = hi = nums[0]
    for n in nums:
        if n < lo:
            lo = n
        if n > hi:
            hi = n
    return lo, hi`},
 {t:'Função chamando função',l:'Programas grandes são feitos de funções pequenas que usam umas às outras. Cada uma faz **uma** coisa só, e bem feita.',x:r`def tax(p):
    return p * 0.1

def total(p):
    return p + tax(p)`,task:'Crie to_fahrenheit(c) (c × 9 / 5 + 32) e describe(c), que usa to_fahrenheit e devolve "hot" se passar de 86 °F, "cold" se for menor que 50 °F, senão "nice".',c:'',ts:[['to_fahrenheit(100) == 212','to_fahrenheit(100) == 212'],['describe','describe(35) == "hot" and describe(5) == "cold" and describe(20) == "nice"'],['describe usa to_fahrenheit','"to_fahrenheit(" in _src.split("def describe")[1]']],h:'def describe(c):\n    f = to_fahrenheit(c)\n    ...',s:r`def to_fahrenheit(c):
    return c * 9 / 5 + 32

def describe(c):
    f = to_fahrenheit(c)
    if f > 86:
        return "hot"
    if f < 50:
        return "cold"
    return "nice"`},
 {t:'Escopo: variáveis de dentro',l:'Variáveis criadas **dentro** de uma função só existem lá dentro (são locais). Mudar o valor de fora dentro da função não funciona do jeito que parece. O jeito limpo: receba o valor como parâmetro e devolva o novo.',x:r`def add_gold(gold, amount):
    return gold + amount

gold = 10
gold = add_gold(gold, 5)
print(gold)`,task:'O código dá erro. Mude add_xp para receber xp e amount e devolver o novo xp, e use o resultado para atualizar xp duas vezes (+50 e +25).',c:r`xp = 100

def add_xp(amount):
    xp = xp + amount

add_xp(50)
add_xp(25)
print(xp)
`,ts:[['xp == 175','xp == 175'],['add_xp(10, 5) == 15','add_xp(10, 5) == 15'],SEM('global','Sem global')],h:'def add_xp(xp, amount): return xp + amount; e depois xp = add_xp(xp, 50)',s:r`xp = 100

def add_xp(xp, amount):
    return xp + amount

xp = add_xp(xp, 50)
xp = add_xp(xp, 25)
print(xp)`},
 {t:'Funções com listas',l:'Funções que recebem listas devem pensar nos casos especiais, principalmente a **lista vazia**.',x:r`def first_or_none(items):
    return items[0] if items else None`,task:'Crie average(nums) que devolve a média com 2 casas, ou 0 para a lista vazia. E crie above(nums, limit) que devolve a lista dos números maiores que limit.',c:'',ts:[['average','average([7, 8, 10]) == 8.33 and average([]) == 0'],['above','above([5, 50, 20], 10) == [50, 20] and above([], 1) == []']],h:'return round(sum(nums) / len(nums), 2) if nums else 0',s:r`def average(nums):
    return round(sum(nums) / len(nums), 2) if nums else 0

def above(nums, limit):
    return [n for n in nums if n > limit]`},
 {t:'Quantos argumentos quiser (*args)',l:'`def total(*prices):` aceita quantos valores mandarem; dentro da função, prices é uma tupla com todos eles.',x:r`def show(*items):
    for i in items:
        print(i)

show("a", "b", "c")`,task:'Crie total(*prices) que devolve a soma de todos (0 se não vier nenhum).',c:'',ts:[['Três valores','total(10, 20, 5) == 35'],['Nenhum','total() == 0'],TEM('*prices','Usa *prices')],h:'def total(*prices):\n    return sum(prices)',s:r`def total(*prices):
    return sum(prices)`},
 {t:'lambda e key',l:'Uma **lambda** é uma função de uma linha, sem nome: `lambda u: u["age"]`. Ela é muito usada com `sorted`, `min` e `max` para dizer **por qual campo** comparar.',x:r`users = [{"name": "Ana", "age": 30}, {"name": "Rui", "age": 45}]
oldest = max(users, key=lambda u: u["age"])
print(oldest["name"])`,task:'Crie by_age (users ordenados pela idade, do mais novo ao mais velho) e oldest_name (o nome do mais velho).',c:r`users = [{"name": "ana", "age": 31}, {"name": "rui", "age": 19}, {"name": "bia", "age": 45}]
`,ts:[['by_age certo','[u["name"] for u in by_age] == ["rui", "ana", "bia"]'],['oldest_name certo','oldest_name == "bia"'],TEM('lambda','Usa lambda')],h:'by_age = sorted(users, key=lambda u: u["age"])',s:r`users = [{"name": "ana", "age": 31}, {"name": "rui", "age": 19}, {"name": "bia", "age": 45}]
by_age = sorted(users, key=lambda u: u["age"])
oldest_name = max(users, key=lambda u: u["age"])["name"]`},
 {t:'Recursão',l:'Uma função **recursiva** chama a si mesma com um problema menor. Ela sempre precisa de um **caso base**, que para a recursão. Fatorial: 5! = 5 × 4!, e 0! = 1.',x:r`def countdown(n):
    if n == 0:
        return
    print(n)
    countdown(n - 1)`,task:'Crie factorial(n) recursiva.',c:'',ts:[['factorial(5) == 120','factorial(5) == 120'],['factorial(0) == 1','factorial(0) == 1'],['Chama a si mesma','_src.count("factorial(") >= 2'],SEM('for ','Sem for'),SEM('while','Sem while')],h:'if n == 0: return 1\nreturn n * factorial(n - 1)',s:r`def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)`},
 {t:'Testando com assert',l:'Profissionais **testam** as próprias funções. `assert condição` não faz nada se a condição for verdade e dá erro se for falsa. Escreva os testes logo abaixo da função: se algo quebrar, você descobre na hora.',x:r`def double(n):
    return n * 2

assert double(3) == 6
assert double(0) == 0`,task:'Crie slugify(title): minúsculas, sem espaços nas pontas e com hífen no lugar dos espaços ("  Hello World " vira "hello-world"). Escreva pelo menos 3 asserts testando a sua função.',c:'',ts:[['slugify funciona','slugify("  Hello World ") == "hello-world" and slugify("Python") == "python"'],['Vários espaços viram um hífen','slugify("a  b") == "a-b"'],['Tem 3 ou mais asserts','_src.count("assert ") >= 3']],h:'return "-".join(title.lower().split())',s:r`def slugify(title):
    return "-".join(title.lower().split())

assert slugify("  Hello World ") == "hello-world"
assert slugify("Python") == "python"
assert slugify("a  b") == "a-b"`},
 {t:'Desafio: validador de senha',l:'Um validador profissional não diz só "fraca": ele lista **todos** os problemas, para a pessoa saber o que corrigir.',x:r`pw = "moon"
problems = []
if len(pw) < 12:
    problems.append("too short")
print(problems)`,task:'Crie check_password(pw) que devolve a lista de problemas, nesta ordem: "too short" (menos de 12), "no lowercase", "no uppercase", "no digit", "no symbol" (nenhum caractere que não seja letra nem dígito: use .isalnum()). Senha perfeita devolve [].',c:'',ts:[['Senha perfeita','check_password("Sunflower#2026") == []'],['Vários problemas','check_password("abc") == ["too short", "no uppercase", "no digit", "no symbol"]'],['Sem minúscula','check_password("SUNFLOWER#2026") == ["no lowercase"]'],['Sem símbolo','check_password("Sunflower2026x") == ["no symbol"]']],h:'Use any(): any(ch.islower() for ch in pw) é True se pelo menos uma letra for minúscula.',s:r`def check_password(pw):
    problems = []
    if len(pw) < 12:
        problems.append("too short")
    if not any(ch.islower() for ch in pw):
        problems.append("no lowercase")
    if not any(ch.isupper() for ch in pw):
        problems.append("no uppercase")
    if not any(ch.isdigit() for ch in pw):
        problems.append("no digit")
    if all(ch.isalnum() for ch in pw):
        problems.append("no symbol")
    return problems`},
 {t:'Desafio: cifra de César',l:'A cifra de César troca cada letra pela que está k posições à frente no alfabeto (com k = 3, a vira d). `ord(ch)` dá o número de uma letra e `chr(n)` faz o contrário. Para dar a volta no alfabeto use `% 26`. Para decifrar, é só cifrar com -k: **reaproveite** a função!',x:r`print(ord("a"), chr(98))   # 97 b`,task:'Crie encrypt(text, k) para letras minúsculas (outros caracteres continuam iguais) e decrypt(text, k) usando encrypt.',c:'',ts:[['encrypt','encrypt("attack at dawn", 3) == "dwwdfn dw gdzq"'],['Dá a volta no alfabeto','encrypt("xyz", 3) == "abc"'],['decrypt','decrypt("dwwdfn", 3) == "attack"'],['decrypt usa encrypt','"encrypt(" in _src.split("def decrypt")[1]']],h:'chr((ord(ch) - 97 + k) % 26 + 97)',s:r`def encrypt(text, k):
    out = ""
    for ch in text:
        if "a" <= ch <= "z":
            out += chr((ord(ch) - 97 + k) % 26 + 97)
        else:
            out += ch
    return out

def decrypt(text, k):
    return encrypt(text, -k)`},
]);
})();

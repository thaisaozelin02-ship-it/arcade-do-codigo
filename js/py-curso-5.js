/* Arcade do Código: curso "Python do zero", parte 5 (capítulos 12 e 13). Ajudantes em py-curso-1.js. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const r=String.raw,{O,TEM,SEM,OUTRO}=window.ARC_PY;
const RUNERR=(e,k='ValueError')=>'try:\n    '+e+'\n    _ok = False\nexcept '+k+':\n    _ok = True\n_ok';
const M=(id,n,s,c,d,f)=>{EXT.mundos.push({id,n,s,c,tr:'python',lv:'Intermediário',d,f:f.map(x=>({m:'py',...x}))});EXT.reliq[id]='orb'};

M('p12','Py 12 · Erros e exceções','P12','#9b4fe0','A Enfermaria dos Bugs: leia mensagens de erro sem medo e faça programas que não quebram.',[
 {t:'Lendo o NameError',l:'Quando o programa quebra, o Python mostra o **traceback**: a última linha diz o tipo do erro e o motivo, e a linha anterior diz **onde**. NameError quer dizer "não conheço esse nome": quase sempre é erro de digitação.',x:r`# rode e leia a última linha do erro
total = 10
print(totl)`,task:'Rode, leia o erro e conserte. A saída deve ser "Total: 30".',c:r`price = 10
quantity = 3
total = price * quantty
print(f"Total: {totl}")
`,ts:[O('Total: 30')],h:'Há dois nomes escritos errado.',s:r`price = 10
quantity = 3
total = price * quantity
print(f"Total: {total}")`},
 {t:'Lendo o TypeError',l:'TypeError quer dizer "tipo errado": você misturou coisas que não combinam, como somar texto com número, ou chamou uma função com a quantidade errada de argumentos.',x:r`# rode e leia a última linha do erro
print("Age: " + 30)`,task:'Conserte os erros de tipo. A saída deve ser "Lia has 15 points".',c:r`name = "Lia"
points = "10"
points = points + 5
print(name + " has " + points + " points")
`,ts:[O('Lia has 15 points'),['points é número','points == 15']],h:'Converta points com int() antes de somar e use f-string ou str() no print.',s:r`name = "Lia"
points = "10"
points = int(points) + 5
print(f"{name} has {points} points")`},
 {t:'Lendo o IndentationError',l:'Em Python o **recuo** é parte da linguagem. IndentationError quer dizer que um bloco está com recuo faltando ou sobrando. Todo bloco depois de `:` precisa de recuo, e linhas do mesmo bloco precisam do mesmo recuo.',x:r`ok = True
if ok:
    print("a")
    print("b")`,task:'Conserte o recuo para que a saída seja "Checking", "Even" e "Done", uma por linha.',c:r`n = 4
if n % 2 == 0:
print("Checking")
    print("Even")
  print("Done")
`,ts:[O('Checking\nEven\nDone')],h:'Os dois primeiros prints ficam dentro do if (4 espaços); o "Done" fica fora (sem recuo).',s:r`n = 4
if n % 2 == 0:
    print("Checking")
    print("Even")
print("Done")`},
 {t:'Lendo o IndexError',l:'IndexError: "posição fora da lista". Numa lista de 3 itens, as posições vão de 0 a 2. Um erro clássico é o **off-by-one** (errar por um): usar `range(len(x) + 1)` ou `<=` no lugar de `<`.',x:r`# rode e leia a última linha do erro
items = ["a", "b", "c"]
print(items[3])   # IndexError`,task:'Conserte o laço para mostrar os 3 nomes sem erro.',c:r`names = ["ana", "rui", "bia"]
for i in range(len(names) + 1):
    print(names[i])
`,ts:[O('ana\nrui\nbia')],h:'range(len(names))',s:r`names = ["ana", "rui", "bia"]
for i in range(len(names)):
    print(names[i])`},
 {t:'try e except',l:'`try:` tenta rodar um bloco; se der erro, em vez de quebrar o programa, o Python pula para o `except`. Use para coisas que podem falhar por causa dos **dados**, como converter um texto que a pessoa digitou.',x:r`try:
    n = int("abc")
except ValueError:
    n = 0`,task:'Crie safe_int(text) que devolve o número, ou None se o texto não for um número válido.',c:'',ts:[['Número válido','safe_int("42") == 42'],['Texto inválido','safe_int("abc") is None'],['Vazio','safe_int("") is None'],TEM('except','Usa try/except')],h:'try: return int(text)\nexcept ValueError: return None',s:r`def safe_int(text):
    try:
        return int(text)
    except ValueError:
        return None`},
 {t:'Pegando o erro certo',l:'Sempre diga **qual** erro espera: `except ZeroDivisionError:`. Um `except:` sem nada esconde todos os erros, inclusive os bugs do seu código, e isso é um pesadelo para achar problemas.',x:r`a, b = 10, 0
try:
    x = a / b
except ZeroDivisionError:
    x = 0
print(x)`,task:'Crie divide(a, b): devolve a / b, ou o texto "cannot divide by zero" se b for 0. Use except ZeroDivisionError.',c:'',ts:[['Divide','divide(10, 4) == 2.5'],['Zero','divide(1, 0) == "cannot divide by zero"'],TEM('except ZeroDivisionError','Pega o erro específico')],h:'try: return a / b\nexcept ZeroDivisionError: return "cannot divide by zero"',s:r`def divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "cannot divide by zero"`},
 {t:'else e finally',l:'Depois do try podem vir mais dois blocos: `else:` roda só se **não** deu erro; `finally:` roda **sempre**, com ou sem erro. O finally é usado para "arrumar a casa", como fechar arquivos e conexões.',x:r`try:
    ...
except ValueError:
    ...
else:
    ...
finally:
    print("done")`,task:'Crie parse(text) que devolve uma lista de eventos: tenta converter text em int; se der erro, adiciona "error"; senão adiciona "ok"; e sempre, no fim, adiciona "done".',c:'',ts:[['Sem erro','parse("5") == ["ok", "done"]'],['Com erro','parse("x") == ["error", "done"]'],TEM('finally','Usa finally'),TEM('else','Usa else')],h:'log = []; try: int(text); except ValueError: log.append("error"); else: log.append("ok"); finally: log.append("done"); return log',s:r`def parse(text):
    log = []
    try:
        int(text)
    except ValueError:
        log.append("error")
    else:
        log.append("ok")
    finally:
        log.append("done")
    return log`},
 {t:'raise: criando o erro',l:'Às vezes **você** precisa avisar que algo está errado: `raise ValueError("mensagem")` interrompe a função com um erro. Quem chamou pode tratar com try/except. É melhor falhar alto do que continuar com dados errados.',x:r`age = -5
try:
    if age < 0:
        raise ValueError("age cannot be negative")
except ValueError as e:
    print("error:", e)`,task:'Crie withdraw(balance, amount): dá ValueError se amount for 0 ou negativo, ou maior que balance. Senão, devolve o novo saldo.',c:'',ts:[['Saque normal','withdraw(100, 30) == 70'],['Saldo inteiro','withdraw(100, 100) == 0'],['Negativo dá erro',RUNERR('withdraw(100, -5)')],['Maior que o saldo dá erro',RUNERR('withdraw(100, 101)')],['Zero dá erro',RUNERR('withdraw(100, 0)')]],h:'if amount <= 0 or amount > balance: raise ValueError("invalid amount")',s:r`def withdraw(balance, amount):
    if amount <= 0 or amount > balance:
        raise ValueError("invalid amount")
    return balance - amount`},
 {t:'Validando entrada',l:'Nunca confie em dados que vêm de fora (formulários, arquivos, internet): **valide** tudo. Isso evita bugs e ataques. Junte o que aprendeu: confira o formato e o intervalo, e dê erro com uma mensagem clara.',x:r`text = "12a"
try:
    if not text.isdigit():
        raise ValueError("digits only")
except ValueError as e:
    print("error:", e)`,task:'Crie parse_age(text): tira espaços das pontas; dá ValueError se não for só dígitos, ou se a idade não estiver entre 0 e 130. Senão devolve a idade como int.',c:'',ts:[['Válida','parse_age(" 42 ") == 42'],['Letras dão erro',RUNERR('parse_age("4a")')],['Negativa dá erro',RUNERR('parse_age("-1")')],['Grande demais dá erro',RUNERR('parse_age("200")')],['Injeção dá erro',RUNERR('parse_age("1; DROP TABLE users")')]],h:'text = text.strip(); if not text.isdigit(): raise ...; age = int(text); if age > 130: raise ...',s:r`def parse_age(text):
    text = text.strip()
    if not text.isdigit():
        raise ValueError("digits only")
    age = int(text)
    if age > 130:
        raise ValueError("out of range")
    return age`},
 {t:'Seu próprio tipo de erro',l:'Dá para criar um tipo de erro com nome próprio: `class AccessDenied(Exception): pass`. Fica claro o que aconteceu, e quem chama pode tratar só esse erro. (Classes são o assunto do capítulo 14; aqui é só essa linha.)',x:r`class OutOfMana(Exception):
    pass

try:
    raise OutOfMana("need 10 mana")
except OutOfMana as e:
    print("error:", e)`,task:'Crie a exceção AccessDenied e a função open_vault(role): devolve "vault opened" se role for "admin"; senão faz raise AccessDenied.',c:'',ts:[['Admin abre','open_vault("admin") == "vault opened"'],['Outro dá AccessDenied',RUNERR('open_vault("user")','AccessDenied')]],h:'class AccessDenied(Exception):\n    pass',s:r`class AccessDenied(Exception):
    pass

def open_vault(role):
    if role != "admin":
        raise AccessDenied("admins only")
    return "vault opened"`},
 {t:'Desafio: linhas quebradas',l:'Arquivos reais têm linhas com defeito. Um bom programa **pula** as linhas ruins, conta quantas foram e continua, em vez de parar tudo.',x:r`lines = ["10", "abc", "7"]
errors = 0
for line in lines:
    try:
        print(int(line))
    except ValueError:
        errors += 1
print("errors:", errors)`,task:'Crie process(lines): cada linha é "nome,valor". Some os valores válidos e conte as linhas inválidas (sem vírgula, ou valor que não é número). Devolva (total, errors). Valores podem ter decimais.',c:'',ts:[['Exemplo','process(["ana,10", "rui,abc", "bia,5.5", "broken", "leo,-2"]) == (13.5, 2)'],['Tudo certo','process(["a,1", "b,2"]) == (3, 0)'],['Lista vazia','process([]) == (0, 0)']],h:'name, value = line.split(",") dá ValueError se não houver exatamente uma vírgula. float(value) também dá ValueError.',s:r`def process(lines):
    total = 0
    errors = 0
    for line in lines:
        try:
            name, value = line.split(",")
            total += float(value)
        except ValueError:
            errors += 1
    return total, errors`},
]);

M('p13','Py 13 · Módulos e arquivos','P13','#b04fd8','A Biblioteca de Pergaminhos: use módulos prontos e leia e escreva arquivos.',[
 {t:'import math',l:'Python vem com muitos **módulos** prontos. `import math` traz funções matemáticas: `math.sqrt` (raiz), `math.ceil` (arredonda para cima), `math.floor` (para baixo).',x:r`import math
print(math.ceil(4.1))   # 5`,task:'Guarde em bags quantos sacos são necessários para guardar items itens, cabendo per_bag em cada (arredonde para cima).',c:r`items = 47
per_bag = 10
`,ts:[['bags == 5','bags == 5'],OUTRO('Funciona com 50','items = 47','items = 50','r["bags"] == 5'),TEM('math.ceil(','Usa math.ceil')],h:'import math; bags = math.ceil(items / per_bag)',s:r`import math

items = 47
per_bag = 10
bags = math.ceil(items / per_bag)`},
 {t:'from ... import',l:'`from math import pi, sqrt` traz só o que você precisa, e aí você usa sem o `math.` na frente.',x:r`from math import sqrt
print(sqrt(16))   # 4.0`,task:'Usando from math import pi, guarde em area a área do círculo de raio r (pi × r²), com 2 casas.',c:r`r = 3
`,ts:[['area == 28.27','area == 28.27'],TEM('from math import','Usa from math import')],h:'from math import pi; area = round(pi * r ** 2, 2)',s:r`from math import pi

r = 3
area = round(pi * r ** 2, 2)`},
 {t:'random',l:'`random` sorteia: `random.randint(1, 6)` sorteia de 1 a 6 e `random.choice(lista)` sorteia um item. `random.seed(42)` fixa a "semente": com a mesma semente, os sorteios se repetem iguais, o que ajuda a testar jogos.',x:r`import random
random.seed(1)
print(random.randint(1, 6))`,task:'Com random.seed(42), sorteie 3 dados de 1 a 6 (um randint para cada) e guarde a lista em rolls.',c:'',ts:[['rolls certo','__import__("random").seed(42) or rolls == [__import__("random").randint(1, 6) for _ in range(3)]'],TEM('seed(42)','Usa seed(42)')],h:'import random; random.seed(42); rolls = [random.randint(1, 6) for _ in range(3)]',s:r`import random

random.seed(42)
rolls = [random.randint(1, 6) for _ in range(3)]`},
 {t:'secrets: sorteio seguro',l:'O `random` é **previsível** (quem descobre a semente adivinha tudo). Para senhas, tokens e códigos de verificação, use o módulo `secrets`, feito para segurança. O módulo `string` tem os alfabetos prontos: `string.ascii_letters` e `string.digits`.',x:r`import secrets, string
print(secrets.choice(string.digits))`,task:'Crie make_token(n) que devolve um texto de n caracteres sorteados com secrets.choice de letras e dígitos.',c:'',ts:[['Tamanho certo','len(make_token(16)) == 16 and make_token(0) == ""'],['Só letras e dígitos','make_token(50).isalnum()'],['Cada token é diferente','make_token(20) != make_token(20)'],TEM('secrets','Usa secrets'),SEM('random','Não usa random')],h:'alphabet = string.ascii_letters + string.digits\nreturn "".join(secrets.choice(alphabet) for _ in range(n))',s:r`import secrets
import string

def make_token(n):
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(n))`},
 {t:'Datas',l:'O módulo `datetime` faz contas com datas. `date(2026, 12, 25)` cria uma data; subtrair duas datas dá um intervalo, e `.days` diz quantos dias. `timedelta(days=30)` soma dias.',x:r`from datetime import date, timedelta
print(date(2026, 1, 1) + timedelta(days=10))   # 2026-01-11`,task:'Guarde em days_left os dias de today até deadline, e em expires a data 90 dias depois de today (validade de uma senha).',c:r`from datetime import date, timedelta

today = date(2026, 12, 17)
deadline = date(2026, 12, 25)
`,ts:[['days_left == 8','days_left == 8'],['expires certo','expires == date(2027, 3, 17)']],h:'days_left = (deadline - today).days; expires = today + timedelta(days=90)',s:r`from datetime import date, timedelta

today = date(2026, 12, 17)
deadline = date(2026, 12, 25)
days_left = (deadline - today).days
expires = today + timedelta(days=90)`},
 {t:'Escrevendo um arquivo',l:'`open("nome.txt", "w")` abre um arquivo para escrever (w = write; apaga o que tinha). Use sempre com `with`: ele fecha o arquivo sozinho no fim do bloco. `f.write(texto)` escreve; ponha `\\n` para pular linha.\n\n(Os arquivos daqui ficam numa pasta de mentira, dentro do navegador.)',x:r`with open("hello.txt", "w") as f:
    f.write("Hi!\n")`,task:'Escreva cada item de quests numa linha do arquivo quests.txt.',c:r`open("quests.txt", "w").close()  # começa vazio
quests = ["slay the dragon", "find the map", "rescue the cat"]
`,ts:[['Arquivo certo','open("quests.txt").read() == "slay the dragon\\nfind the map\\nrescue the cat\\n"'],TEM('with open(','Usa with open')],h:'with open("quests.txt", "w") as f:\n    for q in quests:\n        f.write(q + "\\n")',s:r`open("quests.txt", "w").close()  # começa vazio
quests = ["slay the dragon", "find the map", "rescue the cat"]
with open("quests.txt", "w") as f:
    for q in quests:
        f.write(q + "\n")`},
 {t:'Lendo um arquivo',l:'`open("nome.txt")` abre para ler. `f.read()` lê tudo de uma vez; `for line in f:` lê linha por linha (cada linha vem com o `\\n` no fim: use `.strip()`).',x:r`with open("hello.txt") as f:
    for line in f:
        print(line.strip())`,task:'O começo do código cria server.log. Leia o arquivo e guarde em errors quantas linhas contêm "ERROR".',c:r`with open("server.log", "w") as f:
    f.write("INFO start\nERROR disk full\nINFO user login\nERROR timeout\nWARN slow\n")

`,ts:[['errors == 2','errors == 2'],OUTRO('Funciona com outro log','ERROR timeout','ERROR a\\nERROR b','r["errors"] == 3')],h:'errors = 0; with open("server.log") as f: for line in f: if "ERROR" in line: errors += 1',s:r`with open("server.log", "w") as f:
    f.write("INFO start\nERROR disk full\nINFO user login\nERROR timeout\nWARN slow\n")

errors = 0
with open("server.log") as f:
    for line in f:
        if "ERROR" in line:
            errors += 1`},
 {t:'Acrescentando e conferindo',l:'O modo `"a"` (append) escreve **no fim**, sem apagar o que já tinha: é como se escreve um log. `os.path.exists("nome")` diz se o arquivo existe.',x:r`import os
with open("log.txt", "a") as f:
    f.write("new line\n")`,task:'Crie log_event(msg) que acrescenta msg numa nova linha de audit.log. O código já apaga o arquivo no começo; chame log_event com "login lia" e depois "logout lia".',c:r`import os
if os.path.exists("audit.log"):
    os.remove("audit.log")

`,ts:[['Arquivo com as duas linhas','open("audit.log").read() == "login lia\\nlogout lia\\n"'],TEM('"a"','Usa o modo "a"')],h:'def log_event(msg):\n    with open("audit.log", "a") as f:\n        f.write(msg + "\\n")',s:r`import os
if os.path.exists("audit.log"):
    os.remove("audit.log")

def log_event(msg):
    with open("audit.log", "a") as f:
        f.write(msg + "\n")

log_event("login lia")
log_event("logout lia")`},
 {t:'CSV',l:'**CSV** é o formato de planilha em texto: valores separados por vírgula, com um cabeçalho na primeira linha. O módulo `csv` lê sem dor de cabeça: `csv.DictReader(f)` devolve cada linha como um dicionário com os nomes do cabeçalho. Os valores vêm como texto!',x:r`import csv
with open("data.csv", "w") as f:
    f.write("name,age\nAna,30\nRui,45\n")

with open("data.csv") as f:
    for row in csv.DictReader(f):
        print(row["name"])`,task:'O começo cria sales.csv. Leia com csv.DictReader e guarde em total a soma de price vezes qty de todas as linhas.',c:r`import csv
with open("sales.csv", "w") as f:
    f.write("item,price,qty\nsword,50,2\npotion,5.5,4\narrow,1,30\n")

`,ts:[['total == 152.0','total == 152.0'],TEM('DictReader','Usa csv.DictReader')],h:'total += float(row["price"]) * int(row["qty"])',s:r`import csv
with open("sales.csv", "w") as f:
    f.write("item,price,qty\nsword,50,2\npotion,5.5,4\narrow,1,30\n")

total = 0
with open("sales.csv") as f:
    for row in csv.DictReader(f):
        total += float(row["price"]) * int(row["qty"])`},
 {t:'JSON',l:'**JSON** é o formato que as APIs da internet usam, e ele é quase igual a dicionários e listas do Python. `json.dump(dados, f)` salva num arquivo; `json.load(f)` lê de volta. Para texto, use `json.dumps` e `json.loads`.',x:r`import json
text = json.dumps({"a": 1})   # '{"a": 1}'
data = json.loads(text)`,task:'Salve settings em settings.json com json.dump. Depois leia o arquivo com json.load em loaded e mude loaded["theme"] para "light".',c:r`import json
open("settings.json", "w").close()  # começa vazio
settings = {"theme": "dark", "volume": 7, "users": ["ana", "rui"]}
`,ts:[['Arquivo salvo','__import__("json").load(open("settings.json")) == {"theme": "dark", "volume": 7, "users": ["ana", "rui"]}'],['loaded mudado','loaded == {"theme": "light", "volume": 7, "users": ["ana", "rui"]}'],TEM('json.load(','Usa json.load')],h:'with open("settings.json", "w") as f: json.dump(settings, f)',s:r`import json
open("settings.json", "w").close()  # começa vazio
settings = {"theme": "dark", "volume": 7, "users": ["ana", "rui"]}
with open("settings.json", "w") as f:
    json.dump(settings, f)
with open("settings.json") as f:
    loaded = json.load(f)
loaded["theme"] = "light"`},
 {t:'Seu próprio módulo',l:'Programas grandes são divididos em vários arquivos. Um arquivo `.py` é um módulo: `import tools` traz as funções de tools.py. Aqui o código cria o arquivo e depois importa ele.',x:r`# cria o arquivo tools.py
with open("tools.py", "w") as f:
    f.write("def shout(t):\n    return t.upper()\n")

import sys, importlib
if "" not in sys.path:
    sys.path.insert(0, "")
importlib.invalidate_caches()

import tools
print(tools.shout("hi"))`,task:'O começo cria geometry.py com a função area. Importe geometry e guarde em result a área de um retângulo 6 x 7 usando geometry.area.',c:r`with open("geometry.py", "w") as f:
    f.write("def area(w, h):\n    return w * h\n")

import importlib, sys
sys.path.insert(0, ".")
importlib.invalidate_caches()

`,ts:[['result == 42','result == 42'],TEM('geometry.area(','Usa geometry.area')],h:'import geometry; result = geometry.area(6, 7)',s:r`with open("geometry.py", "w") as f:
    f.write("def area(w, h):\n    return w * h\n")

import importlib, sys
sys.path.insert(0, ".")
importlib.invalidate_caches()

import geometry
result = geometry.area(6, 7)`},
 {t:'Desafio: relatório de arquivo',l:'Um programa completo de análise: lê um log, conta e **escreve** um relatório em outro arquivo.',x:r`counts = {}
...
with open("report.txt", "w") as f:
    ...`,task:'Leia access.log (cada linha: "ip método caminho status"). Conte as linhas por status e escreva report.txt com uma linha "status: quantidade" para cada status, em ordem crescente de status.',c:r`open("report.txt", "w").close()  # começa vazio
with open("access.log", "w") as f:
    f.write("10.0.0.5 GET / 200\n203.0.113.66 GET /admin 403\n10.0.0.7 POST /login 200\n203.0.113.66 GET /.env 404\n203.0.113.66 GET /admin 403\n")

`,ts:[['report.txt certo','open("report.txt").read().strip() == "200: 2\\n403: 2\\n404: 1"']],h:'status = line.split()[3]; counts[status] = counts.get(status, 0) + 1; depois for st in sorted(counts): f.write(f"{st}: {counts[st]}\\n")',s:r`open("report.txt", "w").close()  # começa vazio
with open("access.log", "w") as f:
    f.write("10.0.0.5 GET / 200\n203.0.113.66 GET /admin 403\n10.0.0.7 POST /login 200\n203.0.113.66 GET /.env 404\n203.0.113.66 GET /admin 403\n")

counts = {}
with open("access.log") as f:
    for line in f:
        status = line.split()[3]
        counts[status] = counts.get(status, 0) + 1
with open("report.txt", "w") as f:
    for st in sorted(counts):
        f.write(f"{st}: {counts[st]}\n")`},
]);
})();

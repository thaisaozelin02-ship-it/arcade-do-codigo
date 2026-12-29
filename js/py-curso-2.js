/* Arcade do Código: curso "Python do zero", parte 2 (capítulos 4 a 6). Ajudantes em py-curso-1.js. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const r=String.raw,{O,TEM,SEM,OUTRO}=window.ARC_PY;
const M=(id,n,s,c,d,f)=>{EXT.mundos.push({id,n,s,c,tr:'python',lv:'Iniciante',d,f:f.map(x=>({m:'py',...x}))});EXT.reliq[id]='orb'};

M('p04','Py 4 · Textos','P4','#3a7dff','O Escriba da Guilda: formate, corte, procure e transforme textos.',[
 {t:'f-strings',l:'Uma **f-string** tem um `f` antes das aspas e deixa colocar variáveis dentro do texto entre chaves: `f"Oi, {name}"`. É o jeito mais usado de montar textos em Python, e já converte números sozinha (sem `str()`).',x:r`name = "Lia"
level = 5
print(f"{name} is level {level}")`,task:'Mostre "Aria has 120 HP" usando uma f-string com as variáveis.',c:r`name = "Aria"
hp = 120
`,ts:[O('Aria has 120 HP'),TEM('f"','Usa f-string'),OUTRO('Funciona com outro HP','hp = 120','hp = 7','r["_out"] == "Aria has 7 HP"')],h:'print(f"{name} has {hp} HP")',s:r`name = "Aria"
hp = 120
print(f"{name} has {hp} HP")`},
 {t:'Contas dentro da f-string',l:'Dentro das chaves pode ir qualquer conta: `f"{a + b}"`.',x:r`n = 7
print(f"Double: {n * 2}")`,task:'Mostre "3 x 12 = 36" usando qty e price dentro de uma f-string (a conta também dentro das chaves).',c:r`qty = 3
price = 12
`,ts:[O('3 x 12 = 36'),OUTRO('Funciona com outra quantidade','qty = 3','qty = 5','r["_out"] == "5 x 12 = 60"')],h:'print(f"{qty} x {price} = {qty * price}")',s:r`qty = 3
price = 12
print(f"{qty} x {price} = {qty * price}")`},
 {t:'Casas decimais',l:'Depois do nome, `:.2f` mostra o número com exatamente 2 casas: `f"{x:.2f}"`. Para dinheiro, sempre use isso.',x:r`x = 7
print(f"{x:.2f}")   # 7.00`,task:'Mostre "Price: 7.50" formatando price com 2 casas.',c:r`price = 7.5
`,ts:[O('Price: 7.50'),TEM(':.2f','Usa :.2f'),OUTRO('Funciona com 10','price = 7.5','price = 10','r["_out"] == "Price: 10.00"')],h:'print(f"Price: {price:.2f}")',s:r`price = 7.5
print(f"Price: {price:.2f}")`},
 {t:'Tamanho do texto',l:'`len(texto)` conta quantos caracteres ele tem, contando espaços e símbolos.',x:r`print(len("dragon"))   # 6`,task:'Guarde em size o tamanho de password e mostre "Your password has N characters".',c:r`password = "Sunflower22"
`,ts:[['size certo','size == 11'],O('Your password has 11 characters'),OUTRO('Funciona com outra senha','password = "Sunflower22"','password = "abc"','r["_out"] == "Your password has 3 characters"')],h:'size = len(password)',s:r`password = "Sunflower22"
size = len(password)
print(f"Your password has {size} characters")`},
 {t:'Posições (índices)',l:'Cada caractere tem uma posição, começando do **0**: em `"dragon"`, `[0]` é d e `[1]` é r. Números negativos contam do fim: `[-1]` é o último.',x:r`word = "dragon"
print(word[0])    # d
print(word[-1])   # n`,task:'Guarde em first a primeira letra de word e em last a última.',c:r`word = "dragon"
`,ts:[['first e last certos','first == "d" and last == "n"'],OUTRO('Funciona com outra palavra','word = "dragon"','word = "potion"','r["first"] == "p" and r["last"] == "n"')],h:'first = word[0] e last = word[-1]',s:r`word = "dragon"
first = word[0]
last = word[-1]`},
 {t:'Fatias',l:'`texto[a:b]` corta do índice a até **antes** do b. Sem o a, começa do início; sem o b, vai até o fim. `[-4:]` são os 4 últimos.\n\nSegurança: sistemas mostram só o final do cartão (`************4444`). Isso se chama **mascarar** dados.',x:r`s = "nebula"
print(s[0:3])   # neb
print(s[-2:])   # la`,task:'Crie masked: 12 asteriscos seguidos dos 4 últimos dígitos de card.',c:r`card = "4111222233334444"
`,ts:[['masked certo','masked == "************4444"'],OUTRO('Funciona com outro cartão','card = "4111222233334444"','card = "5500000000000004"','r["masked"] == "************0004"'),TEM('[-4:]','Usa a fatia [-4:]')],h:'masked = "*" * 12 + card[-4:]',s:r`card = "4111222233334444"
masked = "*" * 12 + card[-4:]
print(masked)`},
 {t:'Limpando textos',l:'Textos digitados vêm bagunçados. **Métodos** são ações do texto, chamadas com ponto: `.strip()` tira espaços das pontas, `.lower()` deixa minúsculo e `.upper()` maiúsculo. Dá para encadear: `s.strip().lower()`. Eles não mudam o original: devolvem um texto novo.',x:r`print("  Hi  ".strip())   # Hi`,task:'A pessoa digitou o e-mail com espaços e maiúsculas. Guarde em email a versão limpa (sem espaços nas pontas e minúscula).',c:r`typed = "  ADMIN@Nebula.com "
`,ts:[['email limpo','email == "admin@nebula.com"'],OUTRO('Funciona com outro e-mail','typed = "  ADMIN@Nebula.com "','typed = "Lia@X.IO   "','r["email"] == "lia@x.io"')],h:'email = typed.strip().lower()',s:r`typed = "  ADMIN@Nebula.com "
email = typed.strip().lower()`},
 {t:'Trocando pedaços',l:'`.replace(velho, novo)` troca **todas** as ocorrências de um pedaço do texto.',x:r`print("a-b-c".replace("-", "+"))   # a+b+c`,task:'O log vazou a senha. Crie safe trocando o valor de secret por "[HIDDEN]" na linha do log.',c:r`secret = "hunter2"
line = "login user=lia password=hunter2 ok"
`,ts:[['safe certo','safe == "login user=lia password=[HIDDEN] ok"'],OUTRO('Funciona com outro segredo','secret = "hunter2"','secret = "lia"','r["safe"] == "login user=[HIDDEN] password=hunter2 ok"')],h:'safe = line.replace(secret, "[HIDDEN]")',s:r`secret = "hunter2"
line = "login user=lia password=hunter2 ok"
safe = line.replace(secret, "[HIDDEN]")`},
 {t:'Está dentro?',l:'`pedaço in texto` responde True ou False. Também tem o contrário: `not in`.',x:r`print("@" in "lia@x.io")   # True`,task:'Crie has_at (o e-mail tem @?) e is_https (url começa com "https://"? use .startswith).',c:r`email = "lia@nebula.com"
url = "http://shop.test"
`,ts:[['has_at True e is_https False','has_at is True and is_https is False'],OUTRO('Funciona com outra url','url = "http://shop.test"','url = "https://shop.test"','r["is_https"] is True'),TEM('.startswith(','Usa .startswith()')],h:'has_at = "@" in email e is_https = url.startswith("https://")',s:r`email = "lia@nebula.com"
url = "http://shop.test"
has_at = "@" in email
is_https = url.startswith("https://")`},
 {t:'Quebrando em partes',l:'`.split()` quebra o texto em pedaços (uma **lista**). Sem nada nos parênteses, quebra nos espaços. Com `.split(",")` quebra nas vírgulas. Dá para guardar as partes direto em variáveis: `a, b = "x y".split()`.',x:r`ip, method = "10.0.0.5 GET".split()`,task:'Separe a linha do log em ip, method, path e status (status como int).',c:r`line = "203.0.113.66 GET /admin 403"
`,ts:[['ip, method, path certos','(ip, method, path) == ("203.0.113.66", "GET", "/admin")'],['status é o número 403','status == 403'],OUTRO('Funciona com outra linha','line = "203.0.113.66 GET /admin 403"','line = "10.0.0.5 POST /login 200"','r["status"] == 200 and r["path"] == "/login"')],h:'ip, method, path, status = line.split() e depois status = int(status)',s:r`line = "203.0.113.66 GET /admin 403"
ip, method, path, status = line.split()
status = int(status)`},
 {t:'Juntando partes',l:'`.join()` é o contrário do split: junta uma lista de textos usando um separador. Ele é chamado **no separador**: `"-".join(partes)`.',x:r`print("-".join(["a", "b", "c"]))   # a-b-c`,task:'Transforme o caminho do Windows em caminho de Linux: troque as barras \\ por /. Use split e join.',c:r`path = "C:\\Users\\lia\\docs"
`,ts:[['linux certo','linux == "C:/Users/lia/docs"'],TEM('.join(','Usa join')],h:'linux = "/".join(path.split("\\\\"))',s:r`path = "C:\\Users\\lia\\docs"
linux = "/".join(path.split("\\"))`},
 {t:'Contar e procurar',l:'`.count(x)` conta quantas vezes x aparece. `.find(x)` diz a posição da primeira vez (ou -1 se não achar). `.endswith(x)` confere o final.',x:r`print("banana".count("a"))   # 3
print("banana".find("n"))    # 2`,task:'Crie dots (quantos pontos tem o nome do arquivo) e is_exe (o nome termina com ".exe"?). Arquivos com dois pontos e final .exe são um truque clássico de malware.',c:r`filename = "invoice.pdf.exe"
`,ts:[['dots 2 e is_exe True','dots == 2 and is_exe is True'],OUTRO('Funciona com outro arquivo','filename = "invoice.pdf.exe"','filename = "notes.txt"','r["dots"] == 1 and r["is_exe"] is False')],h:'dots = filename.count(".") e is_exe = filename.endswith(".exe")',s:r`filename = "invoice.pdf.exe"
dots = filename.count(".")
is_exe = filename.endswith(".exe")`},
 {t:'Desafio: nome de usuário',l:'Junte os métodos: limpar, quebrar, pegar partes e montar. Pense passo a passo e guarde cada passo numa variável.',x:r`parts = "a b c".split()
print(parts[0], parts[-1])`,task:'Crie username: o primeiro nome e o último sobrenome em minúsculas, ligados por ponto. "  ana LIMA souza " vira "ana.souza".',c:r`full_name = "  ana LIMA souza "
`,ts:[['username certo','username == "ana.souza"'],OUTRO('Funciona com outro nome','full_name = "  ana LIMA souza "','full_name = "Rui Costa"','r["username"] == "rui.costa"')],h:'parts = full_name.lower().split(); username = parts[0] + "." + parts[-1]',s:r`full_name = "  ana LIMA souza "
parts = full_name.lower().split()
username = parts[0] + "." + parts[-1]`},
 {t:'Desafio: iniciais',l:'Um texto dentro de uma lista também tem posições: `parts[1][0]` é a primeira letra da segunda palavra.',x:r`parts = ["Ana", "Lima"]
print(parts[1][0])   # L`,task:'Crie initials com as iniciais maiúsculas das 3 palavras. "ana lima souza" vira "ALS".',c:r`name = "ana lima souza"
`,ts:[['initials certo','initials == "ALS"'],OUTRO('Funciona com outro nome','name = "ana lima souza"','name = "rui dias costa"','r["initials"] == "RDC"')],h:'p = name.split(); initials = (p[0][0] + p[1][0] + p[2][0]).upper()',s:r`name = "ana lima souza"
p = name.split()
initials = (p[0][0] + p[1][0] + p[2][0]).upper()`},
]);

M('p05','Py 5 · Decisões','P5','#3370f0','O Portão do Castelo: o programa escolhe o caminho com if, elif e else.',[
 {t:'if',l:'`if condição:` só roda o bloco de baixo quando a condição é verdadeira. O bloco é marcado pelo **recuo** de 4 espaços (use a tecla Tab), e a linha do if termina com **dois-pontos**.',x:r`gold = 30
if gold >= 10:
    print("You can buy the sword")`,task:'Se hp for 0 ou menos, mostre "Game over". Não mude a primeira linha.',c:r`hp = 0
`,ts:[O('Game over'),OUTRO('Não mostra nada com hp = 5','hp = 0','hp = 5','r["_out"] == ""'),OUTRO('Mostra com hp = -3','hp = 0','hp = -3','r["_out"] == "Game over"')],h:'if hp <= 0:\n    print("Game over")',s:r`hp = 0
if hp <= 0:
    print("Game over")`},
 {t:'else',l:'`else:` é o "senão": roda quando a condição do if é falsa. Ele fica no mesmo recuo do if.',x:r`age = 20
if age >= 18:
    print("Adult")
else:
    print("Minor")`,task:'Se age for 18 ou mais, mostre "Welcome"; senão, "Entry denied".',c:r`age = 15
`,ts:[O('Entry denied'),OUTRO('18 entra','age = 15','age = 18','r["_out"] == "Welcome"'),OUTRO('30 entra','age = 15','age = 30','r["_out"] == "Welcome"')],h:'if age >= 18: ... else: ...',s:r`age = 15
if age >= 18:
    print("Welcome")
else:
    print("Entry denied")`},
 {t:'Comparando senhas',l:'`==` compara se dois valores são iguais (e `!=` se são diferentes). Na comparação de textos, maiúsculas importam: `"A" == "a"` é False.',x:r`answer = "yes"
if answer == "yes":
    print("ok")`,task:'Se password for exatamente "s3cret!", mostre "Access granted"; senão, "Access denied".',c:r`password = "dragon"
`,ts:[O('Access denied'),OUTRO('A senha certa entra','password = "dragon"','password = "s3cret!"','r["_out"] == "Access granted"'),OUTRO('Maiúscula diferente não entra','password = "dragon"','password = "S3cret!"','r["_out"] == "Access denied"')],h:'if password == "s3cret!":',s:r`password = "dragon"
if password == "s3cret!":
    print("Access granted")
else:
    print("Access denied")`},
 {t:'elif',l:'`elif` ("senão, se") testa outra condição quando a anterior falhou. O Python testa de cima para baixo e para no **primeiro** que for verdade. Por isso a ordem importa: comece pela faixa mais alta.',x:r`score = 85
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
else:
    print("F")`,task:'Mostre a nota: 90 ou mais "A", 80 ou mais "B", 70 ou mais "C", senão "F".',c:r`score = 85
`,ts:[O('B'),OUTRO('90 é A','score = 85','score = 90','r["_out"] == "A"'),OUTRO('79 é C','score = 85','score = 79','r["_out"] == "C"'),OUTRO('69 é F','score = 85','score = 69','r["_out"] == "F"')],h:'if score >= 90 / elif score >= 80 / elif score >= 70 / else',s:r`score = 85
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
elif score >= 70:
    print("C")
else:
    print("F")`},
 {t:'and',l:'`and` junta duas condições: o resultado só é True se **as duas** forem verdade. Um login precisa do usuário certo **e** da senha certa.',x:r`hp = 30
mana = 15
if hp > 0 and mana >= 10:
    print("Cast spell")`,task:'Mostre "Welcome, lia" se user for "lia" e password for "Sunflower22"; senão, "Invalid login". (A mensagem de erro é a mesma nos dois casos: assim quem ataca não descobre qual dos dois errou.)',c:r`user = "lia"
password = "sunflower22"
`,ts:[O('Invalid login'),OUTRO('Login certo entra','password = "sunflower22"','password = "Sunflower22"','r["_out"] == "Welcome, lia"'),OUTRO('Usuário errado não entra','user = "lia"','user = "rui"','r["_out"] == "Invalid login"'),TEM(' and ','Usa and')],h:'if user == "lia" and password == "Sunflower22":',s:r`user = "lia"
password = "sunflower22"
if user == "lia" and password == "Sunflower22":
    print("Welcome, lia")
else:
    print("Invalid login")`},
 {t:'or',l:'`or` é True se **pelo menos uma** das condições for verdade. Atenção: `day == "sat" or "sun"` está errado! Repita a comparação: `day == "sat" or day == "sun"`.',x:r`weather = "rain"
if weather == "rain" or weather == "snow":
    print("Take a coat")`,task:'Se day for "sat" ou "sun", mostre "Tavern closed"; senão, "Tavern open".',c:r`day = "mon"
`,ts:[O('Tavern open'),OUTRO('Sábado fecha','day = "mon"','day = "sat"','r["_out"] == "Tavern closed"'),OUTRO('Domingo fecha','day = "mon"','day = "sun"','r["_out"] == "Tavern closed"'),TEM(' or ','Usa or')],h:'if day == "sat" or day == "sun":',s:r`day = "mon"
if day == "sat" or day == "sun":
    print("Tavern closed")
else:
    print("Tavern open")`},
 {t:'not',l:'`not` inverte: `not True` é False. Lê-se como "não": `if not is_banned:` quer dizer "se não está banido".',x:r`is_ready = False
if not is_ready:
    print("Wait")`,task:'Se o usuário NÃO estiver banido, mostre "Welcome"; senão, "Banned". Use not.',c:r`is_banned = False
`,ts:[O('Welcome'),OUTRO('Banido não entra','is_banned = False','is_banned = True','r["_out"] == "Banned"'),TEM('not ','Usa not')],h:'if not is_banned:',s:r`is_banned = False
if not is_banned:
    print("Welcome")
else:
    print("Banned")`},
 {t:'Faixas de valores',l:'Python deixa escrever faixas como na matemática: `12 <= age < 65` quer dizer "age é pelo menos 12 e menor que 65".',x:r`x = 7
if 0 <= x < 10:
    print("one digit")`,task:'Guarde em price o preço do ingresso: menores de 12 pagam 5; de 12 a 64 pagam 10; 65 ou mais pagam 6.',c:r`age = 30
`,ts:[['30 paga 10','price == 10'],OUTRO('11 paga 5','age = 30','age = 11','r["price"] == 5'),OUTRO('12 paga 10','age = 30','age = 12','r["price"] == 10'),OUTRO('65 paga 6','age = 30','age = 65','r["price"] == 6')],h:'if age < 12: price = 5 / elif age < 65: price = 10 / else: price = 6',s:r`age = 30
if age < 12:
    price = 5
elif age < 65:
    price = 10
else:
    price = 6`},
 {t:'if dentro de if',l:'Um if pode ficar dentro de outro: é só aumentar o recuo. Use quando a segunda pergunta só faz sentido se a primeira for verdade.',x:r`logged_in = True
is_admin = True
if logged_in:
    if is_admin:
        print("Admin panel")`,task:'Sem ingresso: "Buy a ticket". Com ingresso e 18 anos ou mais: "Enjoy the show". Com ingresso e menos de 18: "Adult required".',c:r`has_ticket = True
age = 16
`,ts:[O('Adult required'),OUTRO('Adulto com ingresso','age = 16','age = 20','r["_out"] == "Enjoy the show"'),OUTRO('Sem ingresso','has_ticket = True','has_ticket = False','r["_out"] == "Buy a ticket"')],h:'if has_ticket:\n    if age >= 18: ... else: ...\nelse: ...',s:r`has_ticket = True
age = 16
if has_ticket:
    if age >= 18:
        print("Enjoy the show")
    else:
        print("Adult required")
else:
    print("Buy a ticket")`},
 {t:'Vazio é falso',l:'Num if, valores "vazios" contam como False: o texto vazio `""`, o número `0` e a lista vazia `[]`. Qualquer outro conta como True. Por isso `if name:` quer dizer "se name não está vazio".',x:r`items = []
if not items:
    print("Empty bag")`,task:'Se name estiver vazio (depois de tirar os espaços com strip), mostre "Name required"; senão, "Hello, " e o nome limpo.',c:r`name = "   "
`,ts:[O('Name required'),OUTRO('Com nome','name = "   "','name = "  Lia "','r["_out"] == "Hello, Lia"')],h:'name = name.strip() e depois if not name:',s:r`name = "   "
name = name.strip()
if not name:
    print("Name required")
else:
    print(f"Hello, {name}")`},
 {t:'Força da senha',l:'Regras de segurança viram ifs. A ordem importa: confira primeiro o caso mais grave.',x:r`pw = "purple-moon-42"
if len(pw) >= 12:
    level = "strong"
    print(level)`,task:'Guarde em level: "terrible" se pw em minúsculas for "password" ou "123456"; senão "strong" com 12+ caracteres; "medium" com 8+; senão "weak".',c:r`pw = "dragon2026"
`,ts:[['dragon2026 é medium','level == "medium"'],OUTRO('PASSWORD é terrible','pw = "dragon2026"','pw = "PASSWORD"','r["level"] == "terrible"'),OUTRO('12 caracteres é strong','pw = "dragon2026"','pw = "dragon2026!!"','r["level"] == "strong"'),OUTRO('Curta é weak','pw = "dragon2026"','pw = "abc"','r["level"] == "weak"'),OUTRO('123456 é terrible','pw = "dragon2026"','pw = "123456"','r["level"] == "terrible"')],h:'if pw.lower() == "password" or pw == "123456": level = "terrible"\nelif len(pw) >= 12: ...',s:r`pw = "dragon2026"
if pw.lower() == "password" or pw == "123456":
    level = "terrible"
elif len(pw) >= 12:
    level = "strong"
elif len(pw) >= 8:
    level = "medium"
else:
    level = "weak"`},
 {t:'Validando e-mail',l:'Validar entrada é a primeira defesa de um sistema. Combine as condições com `and`. Dica: `email.split("@")[-1]` é o domínio.',x:r`domain = "lia@x.io".split("@")[-1]   # x.io`,task:'Mostre "valid" se o e-mail tiver exatamente um @, não começar com @ e o domínio tiver um ponto; senão "invalid".',c:r`email = "ana@nebula.com"
`,ts:[O('valid'),OUTRO('Dois @ é inválido','email = "ana@nebula.com"','email = "a@b@c.com"','r["_out"] == "invalid"'),OUTRO('Começar com @ é inválido','email = "ana@nebula.com"','email = "@nebula.com"','r["_out"] == "invalid"'),OUTRO('Domínio sem ponto é inválido','email = "ana@nebula.com"','email = "ana@nebula"','r["_out"] == "invalid"')],h:'if email.count("@") == 1 and not email.startswith("@") and "." in email.split("@")[-1]:',s:r`email = "ana@nebula.com"
if email.count("@") == 1 and not email.startswith("@") and "." in email.split("@")[-1]:
    print("valid")
else:
    print("invalid")`},
 {t:'if numa linha só',l:'Para escolher entre dois valores, existe a forma curta: `x if condição else y`. Ela devolve x quando a condição é verdade e y quando não é.',x:r`connected = True
status = "online" if connected else "offline"
print(status)`,task:'Guarde em kind "even" se n for par e "odd" se for ímpar, numa linha só. (Par: o resto da divisão por 2 é 0.)',c:r`n = 7
`,ts:[['7 é odd','kind == "odd"'],OUTRO('10 é even','n = 7','n = 10','r["kind"] == "even"'),['Usa a forma de uma linha','" if " in _src and " else " in _src and "else:" not in _src']],h:'kind = "even" if n % 2 == 0 else "odd"',s:r`n = 7
kind = "even" if n % 2 == 0 else "odd"`},
 {t:'Desafio: caixa eletrônico',l:'Um caixa precisa recusar operações perigosas antes de mexer no dinheiro. Confira os erros primeiro e só no final altere o saldo.',x:r`amount = 0
if amount <= 0:
    print("Invalid amount")
elif amount > 1000:
    print("Too much")`,task:'Saque de amount: se for 0 ou negativo, "Invalid amount"; se for maior que balance, "Insufficient funds"; se não for múltiplo de 10, "Notes of 10 only"; senão tire do saldo e mostre "New balance: N".',c:r`balance = 500
amount = 120
`,ts:[O('New balance: 380'),OUTRO('Valor negativo','amount = 120','amount = -5','r["_out"] == "Invalid amount" and r["balance"] == 500'),OUTRO('Mais que o saldo','amount = 120','amount = 600','r["_out"] == "Insufficient funds"'),OUTRO('Não é múltiplo de 10','amount = 120','amount = 125','r["_out"] == "Notes of 10 only"'),OUTRO('Saldo inteiro pode','amount = 120','amount = 500','r["_out"] == "New balance: 0"')],h:'if amount <= 0 / elif amount > balance / elif amount % 10 != 0 / else: balance -= amount',s:r`balance = 500
amount = 120
if amount <= 0:
    print("Invalid amount")
elif amount > balance:
    print("Insufficient funds")
elif amount % 10 != 0:
    print("Notes of 10 only")
else:
    balance -= amount
    print(f"New balance: {balance}")`},
]);

M('p06','Py 6 · Laço for','P6','#2c63e0','A Forja das Repetições: faça o computador repetir o trabalho com for.',[
 {t:'Repetindo com range',l:'`for i in range(5):` repete o bloco 5 vezes, e i vale 0, 1, 2, 3 e 4. Com dois números, `range(1, 6)` vai de 1 até **5** (o final não entra).',x:r`for i in range(3):
    print("Hit!")`,task:'Mostre os números de 1 a 10, um por linha, usando for.',c:'',ts:[O('1\n2\n3\n4\n5\n6\n7\n8\n9\n10'),TEM('for','Usa for'),['Um print só','_src.count("print") == 1']],h:'for i in range(1, 11):\n    print(i)',s:r`for i in range(1, 11):
    print(i)`},
 {t:'Contagem regressiva',l:'O terceiro número do range é o **passo**: `range(0, 10, 2)` dá 0, 2, 4, 6, 8. Passo negativo conta para trás: `range(5, 0, -1)` dá 5, 4, 3, 2, 1.',x:r`for i in range(10, 0, -3):
    print(i)   # 10 7 4 1`,task:'Mostre 10, 8, 6, 4, 2, 0 (um por linha) e depois "Launch!".',c:'',ts:[O('10\n8\n6\n4\n2\n0\nLaunch!'),TEM('-2','Usa passo -2')],h:'for i in range(10, -1, -2):',s:r`for i in range(10, -1, -2):
    print(i)
print("Launch!")`},
 {t:'Acumulador',l:'Para somar muitos números, crie uma variável **antes** do laço começando em 0 e, a cada volta, some nela. Esse padrão se chama **acumulador** e aparece em todo lugar.',x:r`total = 0
for i in range(1, 4):
    total += i
print(total)   # 6`,task:'Guarde em total a soma de 1 até n (incluindo n).',c:r`n = 100
`,ts:[['total == 5050','total == 5050'],OUTRO('Funciona com n = 10','n = 100','n = 10','r["total"] == 55'),TEM('for','Usa for')],h:'total = 0, depois for i in range(1, n + 1): total += i',s:r`n = 100
total = 0
for i in range(1, n + 1):
    total += i
print(total)`},
 {t:'Contador',l:'Um **contador** é um acumulador que soma 1 só quando algo acontece. Use um if dentro do for.',x:r`count = 0
for i in range(10):
    if i > 6:
        count += 1`,task:'Guarde em count quantos números de 1 até limit são múltiplos de 7.',c:r`limit = 100
`,ts:[['count == 14','count == 14'],OUTRO('Funciona até 50','limit = 100','limit = 50','r["count"] == 7')],h:'if i % 7 == 0: count += 1',s:r`limit = 100
count = 0
for i in range(1, limit + 1):
    if i % 7 == 0:
        count += 1`},
 {t:'Percorrendo um texto',l:'O for também anda por **cada letra** de um texto: `for ch in word:`.',x:r`for ch in "abc":
    print(ch)`,task:'Guarde em vowels quantas vogais (a, e, i, o, u) a palavra tem.',c:r`word = "cybersecurity"
`,ts:[['vowels == 4','vowels == 4'],OUTRO('Funciona com outra palavra','word = "cybersecurity"','word = "aeiou xyz"','r["vowels"] == 5')],h:'if ch in "aeiou": vowels += 1',s:r`word = "cybersecurity"
vowels = 0
for ch in word:
    if ch in "aeiou":
        vowels += 1`},
 {t:'Tabuada',l:'Use a variável do laço dentro de uma f-string para montar cada linha.',x:r`for i in range(1, 4):
    print(f"{i} squared is {i * i}")`,task:'Mostre a tabuada de n de 1 a 10 no formato "7 x 1 = 7".',c:r`n = 7
`,ts:[['Primeira e última linhas','_out.strip().split("\\n")[0] == "7 x 1 = 7" and _out.strip().split("\\n")[-1] == "7 x 10 = 70"'],['10 linhas','len(_out.strip().split("\\n")) == 10'],OUTRO('Funciona com 3','n = 7','n = 3','r["_out"].split("\\n")[4] == "3 x 5 = 15"')],h:'for i in range(1, 11): print(f"{n} x {i} = {n * i}")',s:r`n = 7
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")`},
 {t:'FizzBuzz',l:'O exercício mais famoso de entrevista. Dica de ouro: confira primeiro o caso que junta as duas regras (múltiplo de 3 **e** de 5, ou seja, de 15).',x:r`i = 30
if i % 15 == 0:
    print("FizzBuzz")`,task:'De 1 a 15: múltiplos de 3 e 5 mostram "FizzBuzz", só de 3 "Fizz", só de 5 "Buzz", e os outros o próprio número.',c:'',ts:[O('1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz')],h:'if i % 15 == 0 / elif i % 3 == 0 / elif i % 5 == 0 / else',s:r`for i in range(1, 16):
    if i % 15 == 0:
        print("FizzBuzz")
    elif i % 3 == 0:
        print("Fizz")
    elif i % 5 == 0:
        print("Buzz")
    else:
        print(i)`},
 {t:'break: parar no meio',l:'`break` sai do laço na hora. Use quando já achou o que procurava e não precisa continuar.',x:r`for i in range(100):
    if i * i > 50:
        print(i)
        break`,task:'Guarde em first o primeiro número maior que start que é divisível por 13. Use break.',c:r`start = 100
`,ts:[['first == 104','first == 104'],OUTRO('Funciona a partir de 200','start = 100','start = 200','r["first"] == 208'),TEM('break','Usa break')],h:'for i in range(start + 1, start + 100):\n    if i % 13 == 0:\n        first = i\n        break',s:r`start = 100
for i in range(start + 1, start + 100):
    if i % 13 == 0:
        first = i
        break`},
 {t:'continue: pular a vez',l:'`continue` pula o resto do bloco e vai direto para a próxima volta do laço.',x:r`for i in range(5):
    if i == 2:
        continue
    print(i)   # 0 1 3 4`,task:'Mostre os números de 1 a 10, pulando os múltiplos de 3. Use continue.',c:'',ts:[O('1\n2\n4\n5\n7\n8\n10'),TEM('continue','Usa continue')],h:'if i % 3 == 0: continue',s:r`for i in range(1, 11):
    if i % 3 == 0:
        continue
    print(i)`},
 {t:'Laço dentro de laço',l:'Um for dentro de outro: para cada volta do de fora, o de dentro roda inteiro. Perfeito para linhas e colunas.',x:r`for row in range(2):
    for col in range(3):
        print(row, col)`,task:'Desenhe um triângulo de n linhas: a linha 1 tem um *, a linha 2 tem dois, e assim por diante. (Pode usar "*" * i ou um laço interno.)',c:r`n = 4
`,ts:[O('*\n**\n***\n****'),OUTRO('Funciona com n = 2','n = 4','n = 2','r["_out"] == "*\\n**"')],h:'for i in range(1, n + 1): print("*" * i)',s:r`n = 4
for i in range(1, n + 1):
    print("*" * i)`},
 {t:'Numerando com enumerate',l:'Uma lista é uma sequência de valores entre colchetes (vamos estudar a fundo no capítulo 8). `enumerate(lista, 1)` entrega o número e o item juntos, contando a partir de 1.',x:r`for i, item in enumerate(["a", "b"], 1):
    print(i, item)`,task:'Mostre o inventário numerado no formato "1. sword".',c:r`inventory = ["sword", "shield", "potion"]
`,ts:[O('1. sword\n2. shield\n3. potion'),TEM('enumerate(','Usa enumerate')],h:'for i, item in enumerate(inventory, 1): print(f"{i}. {item}")',s:r`inventory = ["sword", "shield", "potion"]
for i, item in enumerate(inventory, 1):
    print(f"{i}. {item}")`},
 {t:'Força bruta num PIN',l:'Um PIN de 4 dígitos tem só 10 mil opções: um laço testa todas em segundos. Por isso sistemas **bloqueiam** depois de poucas tentativas. `f"{i:04d}"` escreve o número com 4 dígitos (7 vira "0007").\n\nA função check(pin) já está pronta e responde se o PIN está certo, sem mostrar o segredo.',x:r`print(f"{42:04d}")   # 0042`,task:'Descubra o PIN testando de 0000 a 9999 com check(). Guarde o PIN em found e o número de tentativas em attempts. Pare quando achar.',c:r`SECRET = "0427"
def check(pin):
    return pin == SECRET

`,ts:[['found certo','found == "0427"'],['attempts == 428','attempts == 428'],OUTRO('Acha outro PIN','SECRET = "0427"','SECRET = "9100"','r["found"] == "9100" and r["attempts"] == 9101'),TEM('check(','Usa check()')],h:'attempts = 0\nfor i in range(10000):\n    pin = f"{i:04d}"\n    attempts += 1\n    if check(pin): found = pin; break',s:r`SECRET = "0427"
def check(pin):
    return pin == SECRET

attempts = 0
for i in range(10000):
    pin = f"{i:04d}"
    attempts += 1
    if check(pin):
        found = pin
        break`},
 {t:'Desafio: números primos',l:'Um número é **primo** se só é divisível por 1 e por ele mesmo. Para cada número, teste os divisores possíveis com um laço interno; use uma variável "bandeira" (`is_prime = True`) e mude para False quando achar um divisor.',x:r`n = 9
is_prime = True
for d in range(2, n):
    if n % d == 0:
        is_prime = False
        break
print(is_prime)`,task:'Monte o texto primes com os primos de 2 até limit separados por espaço (ex.: "2 3 5 7") e mostre.',c:r`limit = 50
`,ts:[['primes até 50','primes.strip() == "2 3 5 7 11 13 17 19 23 29 31 37 41 43 47"'],OUTRO('Funciona até 10','limit = 50','limit = 10','r["primes"].strip() == "2 3 5 7"')],h:'primes = ""; para cada n: confira os divisores; se for primo: primes += str(n) + " "',s:r`limit = 50
primes = ""
for n in range(2, limit + 1):
    is_prime = True
    for d in range(2, n):
        if n % d == 0:
            is_prime = False
            break
    if is_prime:
        primes += str(n) + " "
primes = primes.strip()
print(primes)`},
]);
})();

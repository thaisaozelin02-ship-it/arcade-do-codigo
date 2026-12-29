/* Arcade do Código: curso "Python do zero", parte 1 (capítulos 1 a 3).
   Ajudantes dos testes:
   O(texto)          a saída do programa é exatamente esse texto
   TEM / SEM         o código contém (ou não) um pedaço
   OUTRO(rótulo, linha_velha, linha_nova, condição)
                     roda o código de novo trocando uma linha (ex.: "hp = 0" por "hp = 5") e confere a condição
                     sobre r (as variáveis dessa nova rodada; r["_out"] é a saída). Assim não dá para "decorar" a resposta. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[['python','Python do zero']],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const r=String.raw,J=JSON.stringify;
const O=e=>['A saída está certa','_out.strip() == '+J(e)];
const TEM=(f,l)=>[l,J(f)+' in _src'];
const SEM=(f,l)=>[l,'not ('+J(f)+' in _src)'];
const RUN='import io, contextlib\ndef _run(old, new):\n    assert old in _src\n    g = {}\n    with contextlib.redirect_stdout(io.StringIO()) as f:\n        exec(_src.replace(old, new, 1), g)\n    g["_out"] = f.getvalue().strip()\n    return g\n';
const OUTRO=(l,old,nw,cond)=>[l,RUN+'r = _run('+J(old)+', '+J(nw)+')\n'+cond];
window.ARC_PY={O,TEM,SEM,OUTRO,J};
const M=(id,n,s,c,d,f)=>{EXT.mundos.push({id,n,s,c,tr:'python',lv:'Iniciante',d,f:f.map(x=>({m:'py',...x}))});EXT.reliq[id]='orb'};

M('p01','Py 1 · Primeiros passos','P1','#5aa9ff','A Taverna do Dragão abre as portas: escreva seus primeiros programas e aprenda a ler os erros.',[
 {t:'Olá, mundo',l:'Todo programa começa mostrando algo na tela. Em Python, `print()` escreve o que estiver entre os parênteses. Texto vai entre aspas: `"assim"`.\n\nO código é escrito em inglês, porque é assim no mundo profissional. As explicações ficam em português.',x:r`print("Hello!")`,task:'Mostre exatamente: Hello, world!',c:'# escreva seu código abaixo\n',ts:[O('Hello, world!')],h:'print("Hello, world!")',s:r`print("Hello, world!")`},
 {t:'Uma linha de cada vez',l:'Cada `print()` mostra uma linha. O Python lê o programa de **cima para baixo**, uma linha por vez, na ordem.',x:r`print("Line one")
print("Line two")`,task:'Mostre duas linhas: primeiro "Welcome, traveler", depois "The tavern is open".',c:'',ts:[O('Welcome, traveler\nThe tavern is open')],h:'Use dois print, um em cada linha.',s:r`print("Welcome, traveler")
print("The tavern is open")`},
 {t:'Comentários',l:'Tudo depois de `#` é um **comentário**: o Python ignora. Comentários servem para explicar o código ou "desligar" uma linha sem apagar.\n\nSegurança: nunca deixe senhas no código, nem em comentário! Qualquer pessoa que lê o código vê.',x:r`# this line is ignored
print("This runs")`,task:'O programa abaixo vaza uma senha. Transforme a linha do meio em comentário para que a saída tenha só "Open" e "Close".',c:r`print("Open")
print("SECRET PASSWORD: dragon123")
print("Close")
`,ts:[O('Open\nClose'),TEM('#','Usa um comentário')],h:'Coloque # no começo da linha do meio.',s:r`print("Open")
# print("SECRET PASSWORD: dragon123")
print("Close")`},
 {t:'Números e contas',l:'Números vão **sem aspas**. Sem aspas, o Python faz a conta: `print(2 + 3)` mostra 5. Com aspas, `print("2 + 3")` mostra o texto 2 + 3. As contas usam `+`, `-`, `*` (vezes) e `/` (dividir).',x:r`print(2 + 3)
print("2 + 3")`,task:'Uma caneca custa 15 moedas. Mostre quanto custam 4 canecas, deixando o Python fazer a conta com *.',c:'',ts:[O('60'),TEM('*','Usa o *'),SEM('60','Não escreve o 60 à mão')],h:'print(15 * 4)',s:r`print(15 * 4)`},
 {t:'Vários valores num print',l:'Separe valores com **vírgula** dentro do `print()`. O Python coloca um espaço entre eles. Dá para misturar texto e número.',x:r`print("Level:", 7)`,task:'Mostre "Gold: 50", com o texto "Gold:" e o número 50 separados por vírgula no print.',c:'',ts:[O('Gold: 50'),TEM('",','Usa vírgula entre texto e número')],h:'print("Gold:", 50)',s:r`print("Gold:", 50)`},
 {t:'Separador (sep)',l:'O `print()` tem opções. `sep` troca o espaço entre os valores por outro texto. Opções vão no final, com nome: `sep="-"`.',x:r`print(10, 20, 30, sep="-")   # 10-20-30`,task:'Mostre a data 17/12/2026 passando os números 17, 12 e 2026 separados por vírgula e usando sep.',c:'',ts:[O('17/12/2026'),TEM('sep','Usa sep')],h:'print(17, 12, 2026, sep="/")',s:r`print(17, 12, 2026, sep="/")`},
 {t:'Final da linha (end)',l:'Normalmente o `print()` pula de linha no fim. A opção `end` troca esse final. Com `end=""` o próximo print continua na mesma linha.',x:r`print("Hi", end="")
print("!")   # Hi!`,task:'Use dois print para mostrar "Loading..." numa linha só: o primeiro mostra "Loading" e o segundo "...".',c:'',ts:[O('Loading...'),TEM('end=','Usa end')],h:'print("Loading", end="") e depois print("...")',s:r`print("Loading", end="")
print("...")`},
 {t:'Aspas dentro do texto',l:'Como mostrar aspas dentro de um texto que já usa aspas? Ponha uma **barra invertida** antes: `\\"`. Isso se chama **escape**. Outra saída é usar aspas simples por fora: `\'Ele disse "oi"\'`.',x:r`print("The sign says \"OPEN\"")`,task:'Mostre exatamente: She said "run!"',c:'',ts:[O('She said "run!"')],h:'print("She said \\"run!\\"")',s:r`print("She said \"run!\"")`},
 {t:'Quebra de linha (\\n)',l:'Dentro do texto, `\\n` quer dizer "pule de linha aqui". Assim um único print mostra várias linhas.',x:r`print("Line 1\nLine 2")`,task:'Com UM único print, mostre três linhas: Sword, Shield e Potion.',c:'',ts:[O('Sword\nShield\nPotion'),['Usa um print só','_src.count("print") == 1']],h:'print("Sword\\nShield\\nPotion")',s:r`print("Sword\nShield\nPotion")`},
 {t:'Texto vezes número',l:'Texto multiplicado por um número se repete: `"ab" * 3` dá `ababab`. Ótimo para desenhar linhas.',x:r`print("-" * 10)`,task:'Mostre o letreiro: uma linha com 20 sinais de =, depois "  DRAGON TAVERN" (com 2 espaços antes), depois outra linha de 20 sinais de =. Use * para as linhas.',c:'',ts:[O('====================\n  DRAGON TAVERN\n===================='),TEM('*','Usa o *')],h:'print("=" * 20)',s:r`print("=" * 20)
print("  DRAGON TAVERN")
print("=" * 20)`},
 {t:'Consertando erros 1',l:'Errar faz parte! Quando o código está escrito errado, o Python mostra um **SyntaxError** (erro de escrita) e diz a linha. Leia a mensagem com calma: ela aponta onde ele se perdeu. Erro comum: esquecer de fechar aspas ou parênteses.',x:r`print("ok")   # aspas e parênteses fechados`,task:'Rode o código, leia o erro e conserte. A saída deve ser "Hello, tavern".',c:r`print("Hello, tavern)
`,ts:[O('Hello, tavern')],h:'Falta fechar as aspas antes do parêntese.',s:r`print("Hello, tavern")`},
 {t:'Consertando erros 2',l:'O Python diferencia **maiúsculas de minúsculas**: `Print` e `print` são coisas diferentes. Escrever um nome que não existe dá **NameError**. Os erros aparecem um de cada vez: conserte, rode de novo e veja o próximo.',x:r`print("ok")`,task:'O código tem três erros. Conserte até mostrar "Ready" e depois "Go".',c:r`Print("Ready")
print("Go"
`,ts:[O('Ready\nGo')],h:'Print com p minúsculo e feche o parêntese do segundo print.',s:r`print("Ready")
print("Go")`},
 {t:'Desafio: o cardápio',l:'Junte tudo: vários print, linhas desenhadas com *, vírgulas e sep.',x:r`print("-" * 5)
print("Ale", 4, sep=" ..... ")`,task:'Mostre o cardápio abaixo, usando "-" * 20 para as linhas e sep=" ..... " para os preços.\n\n--------------------\nMENU\n--------------------\nAle ..... 4\nStew ..... 7\n--------------------',c:'',ts:[O('--------------------\nMENU\n--------------------\nAle ..... 4\nStew ..... 7\n--------------------'),TEM('sep','Usa sep'),TEM('*','Usa * nas linhas')],h:'print("Ale", 4, sep=" ..... ")',s:r`print("-" * 20)
print("MENU")
print("-" * 20)
print("Ale", 4, sep=" ..... ")
print("Stew", 7, sep=" ..... ")
print("-" * 20)`},
]);

M('p02','Py 2 · Variáveis e tipos','P2','#4f9cff','O Livro de Registros da taverna: guarde valores em variáveis e entenda os tipos de dado.',[
 {t:'Primeira variável',l:'Uma **variável** é uma caixa com nome que guarda um valor. O `=` quer dizer "guarde": `name = "Lia"` guarda o texto Lia na caixa name. Depois é só usar o nome, **sem aspas**.',x:r`name = "Lia"
print(name)`,task:'Crie a variável hero com o texto "Aria" e mostre o valor dela usando a variável.',c:'',ts:[['hero vale "Aria"','hero == "Aria"'],O('Aria'),TEM('print(hero)','Mostra a variável (e não o texto direto)')],h:'hero = "Aria" e depois print(hero)',s:r`hero = "Aria"
print(hero)`},
 {t:'Mudando o valor',l:'Uma variável pode receber um valor novo. O antigo é jogado fora. O que vale é sempre o **último** valor guardado antes da linha que usa a variável.',x:r`gold = 10
gold = 25
print(gold)   # 25`,task:'Complete: a variável gold começa com 10. Depois de vender uma espada, ela passa a valer 40. Mostre gold no final.',c:r`gold = 10
print(gold)
`,ts:[['gold termina valendo 40','gold == 40'],O('10\n40')],h:'Depois do primeiro print: gold = 40 e print(gold) de novo.',s:r`gold = 10
print(gold)
gold = 40
print(gold)`},
 {t:'Contas com variáveis',l:'Variáveis podem entrar nas contas, e o resultado pode ir para outra variável. Assim o programa funciona para qualquer preço, sem mudar a conta.',x:r`width = 4
height = 3
area = width * height`,task:'Calcule total = price vezes qty e mostre o total. Não escreva o resultado à mão.',c:r`price = 12
qty = 3
`,ts:[['total certo','total == 36'],OUTRO('Funciona com outro preço (não mude a linha price = 12)','price = 12','price = 7','r["total"] == 21'),O('36')],h:'total = price * qty',s:r`price = 12
qty = 3
total = price * qty
print(total)`},
 {t:'Os tipos de dado',l:'Cada valor tem um **tipo**:\n\n`int`: número inteiro (19)\n`float`: número com casas decimais, com **ponto** (1.68)\n`str`: texto, entre aspas ("Lia")\n`bool`: verdadeiro ou falso (`True` ou `False`, com maiúscula)',x:r`level = 3
speed = 2.5
title = "Mage"
is_online = True`,task:'Crie age = 19 (int), height = 1.68 (float), name = "Lia" (str) e is_admin = False (bool).',c:'',ts:[['age é int 19','age == 19 and type(age) == int'],['height é float 1.68','height == 1.68'],['name é str "Lia"','name == "Lia"'],['is_admin é False','is_admin is False']],h:'Atenção ao False com F maiúsculo.',s:r`age = 19
height = 1.68
name = "Lia"
is_admin = False`},
 {t:'Descobrindo o tipo',l:'`type(valor)` diz o tipo de um valor. É útil quando algo dá errado e você não sabe se uma variável é texto ou número. Repare: `"5"` (com aspas) é texto!',x:r`print(type(5))     # <class 'int'>
print(type("5"))   # <class 'str'>`,task:'Mostre o tipo de a, de b e de c, nessa ordem, um por linha.',c:r`a = 42
b = "42"
c = 4.2
`,ts:[O("<class 'int'>\n<class 'str'>\n<class 'float'>"),TEM('type(','Usa type()')],h:'print(type(a)) e assim por diante.',s:r`a = 42
b = "42"
c = 4.2
print(type(a))
print(type(b))
print(type(c))`},
 {t:'Juntando textos',l:'O `+` entre dois textos **junta** os dois (concatenação). Ele não põe espaço sozinho: o espaço tem que estar dentro das aspas.',x:r`first = "Ana"
print("Sir " + first)`,task:'Crie greeting juntando "Welcome, ", o nome e "!". Mostre greeting.',c:r`name = "Lia"
`,ts:[['greeting certo','greeting == "Welcome, Lia!"'],OUTRO('Funciona com outro nome','name = "Lia"','name = "Rui"','r["greeting"] == "Welcome, Rui!"'),O('Welcome, Lia!')],h:'greeting = "Welcome, " + name + "!"',s:r`name = "Lia"
greeting = "Welcome, " + name + "!"
print(greeting)`},
 {t:'Texto mais número dá erro',l:'Juntar texto com número usando `+` dá **TypeError**: o Python não sabe se você quer somar ou juntar. Converta o número em texto com `str()`: `str(50)` vira `"50"`.',x:r`level = 3
print("Level " + str(level))`,task:'Rode, veja o TypeError e conserte usando str(). A saída deve ser "Gold: 50".',c:r`gold = 50
print("Gold: " + gold)
`,ts:[O('Gold: 50'),TEM('str(','Usa str()')],h:'print("Gold: " + str(gold))',s:r`gold = 50
print("Gold: " + str(gold))`},
 {t:'Texto que parece número',l:'Dados que chegam de formulários, arquivos e da internet vêm como **texto**. `"7" + "5"` dá `"75"`, e não 12! Converta com `int()` (inteiro) ou `float()` (decimal) antes de fazer contas.',x:r`a = "10"
print(int(a) + 1)   # 11`,task:'As quantidades chegaram como texto. Calcule total como número (a soma de a e b).',c:r`a = "7"
b = "5"
total = a + b
print(total)
`,ts:[['total é o número 12','total == 12'],OUTRO('Funciona com outro valor','a = "7"','a = "30"','r["total"] == 35')],h:'total = int(a) + int(b)',s:r`a = "7"
b = "5"
total = int(a) + int(b)
print(total)`},
 {t:'Decimais vindos como texto',l:'Para números com casas decimais use `float()`. Contas com float às vezes dão resultados como `59.699999`: é um efeito de como o computador guarda decimais. `round(valor, 2)` arredonda para 2 casas.',x:r`print(round(0.1 + 0.2, 2))   # 0.3`,task:'O preço e a quantidade chegaram como texto. Calcule total = preço vezes quantidade, arredondado para 2 casas.',c:r`price_text = "19.90"
qty_text = "3"
`,ts:[['total == 59.7','total == 59.7'],TEM('float(','Usa float()'),TEM('round(','Usa round()')],h:'total = round(float(price_text) * int(qty_text), 2)',s:r`price_text = "19.90"
qty_text = "3"
total = round(float(price_text) * int(qty_text), 2)
print(total)`},
 {t:'Verdadeiro ou falso',l:'Comparações respondem com um **bool** (`True` ou `False`): `>` maior, `<` menor, `>=` maior ou igual, `<=` menor ou igual, `==` igual (dois sinais!) e `!=` diferente. Um só `=` guarda valor; `==` compara.',x:r`gold = 30
can_buy = gold >= 25
print(can_buy)   # True`,task:'Crie can_enter, que é True se age for 18 ou mais. Mostre can_enter.',c:r`age = 16
`,ts:[['can_enter é False para 16','can_enter is False'],OUTRO('É True para 18','age = 16','age = 18','r["can_enter"] is True'),TEM('>=','Usa >=')],h:'can_enter = age >= 18',s:r`age = 16
can_enter = age >= 18
print(can_enter)`},
 {t:'Nomes de variáveis',l:'Regras dos nomes: só letras, números e `_`; não podem começar com número; não podem ter espaço nem hífen; e não podem ser palavras do Python (como `class`, `if`, `for`). Em Python se usa **snake_case**: palavras minúsculas ligadas por `_`, como `player_name`.',x:r`max_hp = 100
player_name = "Lia"`,task:'Os nomes abaixo são inválidos. Troque por second_place, player_name e hero_class (mantendo os valores).',c:r`2nd_place = "Rui"
player-name = "Ana"
class = "mage"
`,ts:[['second_place','second_place == "Rui"'],['player_name','player_name == "Ana"'],['hero_class','hero_class == "mage"']],h:'Só renomeie: second_place = "Rui" etc.',s:r`second_place = "Rui"
player_name = "Ana"
hero_class = "mage"`},
 {t:'Várias de uma vez',l:'Dá para guardar várias variáveis numa linha: `a, b = 1, 2`. E o truque famoso para **trocar** os valores de duas variáveis: `a, b = b, a`.',x:r`hp, mana = 100, 50
x, y = 1, 2
x, y = y, x
print(hp, mana)
print(x, y)`,task:'As armas estão nas mãos trocadas. Troque os valores de left e right numa linha só.',c:r`left = "shield"
right = "sword"
`,ts:[['left virou sword','left == "sword"'],['right virou shield','right == "shield"'],SEM('"sword"\nright','Não reescreve os valores à mão'),['Troca com uma linha a, b = b, a','"left, right = right, left" in _src or "right, left = left, right" in _src']],h:'left, right = right, left',s:r`left = "shield"
right = "sword"
left, right = right, left`},
 {t:'Desafio: ficha do herói',l:'Junte variáveis, tipos e conversões. Lembre: para juntar texto com número, use `str()` ou a vírgula do print.',x:r`name = "Lia"
print("Name:", name)`,task:'Com as variáveis dadas, calcule hp_left = hp - damage e mostre exatamente:\n\nAria | level 5 | HP 70',c:r`name = "Aria"
level = 5
hp = 120
damage = 50
`,ts:[O('Aria | level 5 | HP 70'),['hp_left == 70','hp_left == 70'],OUTRO('Funciona com outro dano','damage = 50','damage = 20','r["_out"] == "Aria | level 5 | HP 100"')],h:'print(name, "level " + str(level), "HP " + str(hp_left), sep=" | ")',s:r`name = "Aria"
level = 5
hp = 120
damage = 50
hp_left = hp - damage
print(name, "level " + str(level), "HP " + str(hp_left), sep=" | ")`},
]);

M('p03','Py 3 · Contas','P3','#3f8cff','O Caixa da Taverna: domine as operações e resolva contas do dia a dia (e de segurança).',[
 {t:'As quatro operações',l:'`+` soma, `-` subtrai, `*` multiplica, `/` divide. A divisão com `/` sempre dá um **float** (com ponto), mesmo quando é exata: `10 / 2` dá `5.0`.',x:r`print(10 / 4)   # 2.5`,task:'Mostre, um por linha: a + b, a - b, a * b e a / b.',c:r`a = 17
b = 5
`,ts:[O('22\n12\n85\n3.4'),OUTRO('Funciona com outros números','a = 17','a = 20','r["_out"] == "25\\n15\\n100\\n4.0"')],h:'print(a + b) e assim por diante.',s:r`a = 17
b = 5
print(a + b)
print(a - b)
print(a * b)
print(a / b)`},
 {t:'Divisão inteira e resto',l:'`//` divide e joga fora a parte quebrada (divisão inteira). `%` dá o **resto** da divisão. `17 // 5` é 3 e `17 % 5` é 2, porque 17 = 3 × 5 + 2.',x:r`print(17 // 5)   # 3
print(17 % 5)    # 2`,task:'Guardamos coins moedas em sacos de 12. Calcule bags (sacos cheios) e left (moedas que sobram).',c:r`coins = 125
`,ts:[['bags == 10','bags == 10'],['left == 5','left == 5'],OUTRO('Funciona com outra quantidade','coins = 125','coins = 50','r["bags"] == 4 and r["left"] == 2')],h:'bags = coins // 12 e left = coins % 12',s:r`coins = 125
bags = coins // 12
left = coins % 12`},
 {t:'Potência e senhas',l:'`**` é potência: `2 ** 3` é 2 × 2 × 2 = 8. Ela mede a força de uma senha: um PIN de 4 dígitos tem 10 opções em cada posição, então são `10 ** 4` combinações. Uma senha de 8 letras minúsculas tem `26 ** 8`.',x:r`print(2 ** 10)   # 1024`,task:'Calcule pins (combinações de um PIN de 4 dígitos) e letters (senhas de 8 letras minúsculas), usando **.',c:'',ts:[['pins == 10000','pins == 10000'],['letters certo','letters == 208827064576'],TEM('**','Usa **')],h:'pins = 10 ** 4',s:r`pins = 10 ** 4
letters = 26 ** 8
print(pins, letters)`},
 {t:'Ordem das contas',l:'O Python segue a ordem da matemática: primeiro `**`, depois `*` `/` `//` `%`, por último `+` e `-`. Use **parênteses** para mandar fazer algo antes.',x:r`print(2 + 3 * 4)     # 14
print((2 + 3) * 4)   # 20`,task:'A média das três notas está errada. Conserte com parênteses.',c:r`a = 7
b = 8
c = 9
average = a + b + c / 3
print(average)
`,ts:[['average == 8','average == 8'],OUTRO('Funciona com outras notas','a = 7','a = 10','r["average"] == 9')],h:'average = (a + b + c) / 3',s:r`a = 7
b = 8
c = 9
average = (a + b + c) / 3
print(average)`},
 {t:'Atalhos +=, -=, *=',l:'`hp = hp - 30` é tão comum que tem atalho: `hp -= 30`. Também existem `+=`, `*=` e `/=`.',x:r`gold = 10
gold += 5   # 15`,task:'O herói começa com 100 de HP. Usando os atalhos, nesta ordem: perde 30, ganha 15 e o HP dobra. Mostre hp.',c:r`hp = 100
`,ts:[['hp == 170','hp == 170'],TEM('-=','Usa -='),TEM('+=','Usa +='),TEM('*=','Usa *=')],h:'hp -= 30, depois hp += 15, depois hp *= 2',s:r`hp = 100
hp -= 30
hp += 15
hp *= 2
print(hp)`},
 {t:'round e abs',l:'`round(x, 2)` arredonda para 2 casas. `abs(x)` é o valor absoluto: tira o sinal de menos. Ótimo para a **diferença** entre dois números, não importa qual é maior.',x:r`print(abs(-7))         # 7
print(round(3.14159, 2))   # 3.14`,task:'Calcule diff, a diferença entre as temperaturas (sempre positiva), e share, o valor de 10 moedas divididas por 3 pessoas, com 2 casas.',c:r`morning = -7
night = 5
`,ts:[['diff == 12','diff == 12'],['share == 3.33','share == 3.33'],TEM('abs(','Usa abs()')],h:'diff = abs(morning - night)',s:r`morning = -7
night = 5
diff = abs(morning - night)
share = round(10 / 3, 2)`},
 {t:'min e max',l:'`min()` devolve o menor dos valores e `max()` o maior. Eles aceitam quantos valores você quiser.',x:r`print(max(3, 9, 4))   # 9`,task:'Guarde em lowest e highest o menor e o maior preço do dia.',c:r`a = 34
b = 12
c = 57
d = 20
`,ts:[['lowest == 12','lowest == 12'],['highest == 57','highest == 57'],OUTRO('Funciona com outros preços','a = 34','a = 99','r["highest"] == 99')],h:'lowest = min(a, b, c, d)',s:r`a = 34
b = 12
c = 57
d = 20
lowest = min(a, b, c, d)
highest = max(a, b, c, d)`},
 {t:'Horas, minutos e segundos',l:'`//` e `%` juntos convertem unidades. Uma hora tem 3600 segundos: `total // 3600` são as horas, e o que sobra (`total % 3600`) ainda tem minutos e segundos.',x:r`minutes = 135
h = minutes // 60   # 2
m = minutes % 60    # 15`,task:'Converta total (em segundos) em h, m e s. Para 3725 segundos: 1 hora, 2 minutos e 5 segundos.',c:r`total = 3725
`,ts:[['h, m, s certos','(h, m, s) == (1, 2, 5)'],OUTRO('Funciona com 7384 segundos','total = 3725','total = 7384','(r["h"], r["m"], r["s"]) == (2, 3, 4)')],h:'h = total // 3600; rest = total % 3600; m = rest // 60; s = rest % 60',s:r`total = 3725
h = total // 3600
rest = total % 3600
m = rest // 60
s = rest % 60
print(h, m, s)`},
 {t:'O troco',l:'Problema real de caixa: dar o troco com o menor número de moedas. Pegue o máximo de moedas grandes com `//` e continue com o resto, usando `%`.',x:r`change = 13
fives = change // 5   # 2
ones = change % 5     # 3`,task:'Calcule change (troco), tens (moedas de 10), fives (de 5) e ones (de 1).',c:r`price = 73
paid = 100
`,ts:[['troco 27: 2, 1, 2','(change, tens, fives, ones) == (27, 2, 1, 2)'],OUTRO('Funciona com preço 52','price = 73','price = 52','(r["change"], r["tens"], r["fives"], r["ones"]) == (48, 4, 1, 3)')],h:'tens = change // 10; rest = change % 10; fives = rest // 5; ones = rest % 5',s:r`price = 73
paid = 100
change = paid - price
tens = change // 10
rest = change % 10
fives = rest // 5
ones = rest % 5`},
 {t:'Média ponderada',l:'Na média ponderada, cada nota tem um **peso**: multiplique cada nota pelo peso, some tudo e divida pela soma dos pesos.',x:r`nota1, nota2 = 8, 6
peso1, peso2 = 3, 1
print((nota1 * peso1 + nota2 * peso2) / (peso1 + peso2))`,task:'Calcule final, a média ponderada das provas (pesos 2, 3 e 5), arredondada para 1 casa.',c:r`test1 = 8
test2 = 6
test3 = 9
`,ts:[['final == 7.9','final == 7.9'],OUTRO('Funciona com outra nota','test3 = 9','test3 = 5','r["final"] == 5.9')],h:'final = round((test1 * 2 + test2 * 3 + test3 * 5) / 10, 1)',s:r`test1 = 8
test2 = 6
test3 = 9
final = round((test1 * 2 + test2 * 3 + test3 * 5) / 10, 1)`},
 {t:'Juros compostos',l:'Com juros compostos de 1% ao mês, o valor é multiplicado por 1.01 todo mês. Em 12 meses: `valor * 1.01 ** 12`. A potência é feita antes da multiplicação.',x:r`print(100 * 1.1 ** 2)   # 121.0...`,task:'Calcule final, quanto vira o investimento depois de months meses com rate por cento ao mês, arredondado para 2 casas.',c:r`amount = 1000
rate = 1
months = 12
`,ts:[['final == 1126.83','final == 1126.83'],OUTRO('Funciona com 24 meses','months = 12','months = 24','r["final"] == 1269.73')],h:'final = round(amount * (1 + rate / 100) ** months, 2)',s:r`amount = 1000
rate = 1
months = 12
final = round(amount * (1 + rate / 100) ** months, 2)`},
 {t:'Quanto tempo para quebrar a senha?',l:'Quem ataca testa senhas por força bruta. Se a senha usa letras maiúsculas, minúsculas e dígitos, são 62 opções por posição. Com tamanho 8: `62 ** 8` combinações. Dividindo pela velocidade (palpites por segundo), temos os segundos. Em Python você pode escrever `1_000_000_000` com `_` para ler melhor.',x:r`seconds = 26 ** 6 / 1_000_000`,task:'Calcule days, os dias para testar todas as senhas com length caracteres a speed palpites por segundo, arredondado para 2 casas. (Um dia tem 86400 segundos.)',c:r`length = 8
speed = 1_000_000_000
`,ts:[['days certo para 8','days == 2.53'],OUTRO('Funciona com 10 caracteres','length = 8','length = 10','r["days"] == 9714.11')],h:'days = round(62 ** length / speed / 86400, 2)',s:r`length = 8
speed = 1_000_000_000
days = round(62 ** length / speed / 86400, 2)
print(days)`},
 {t:'Desafio: a conta da mesa',l:'Junte tudo o que aprendeu: multiplicação, soma, porcentagem, divisão e arredondamento.',x:r`total = 80
tip = total * 0.10
print(tip)`,task:'A mesa pediu ales (4.5 cada) e stews (7.25 cada). Some 10% de gorjeta e divida entre people pessoas. Guarde em each, arredondado para 2 casas.',c:r`ales = 3
stews = 2
people = 3
`,ts:[['each == 10.27','each == 10.27'],OUTRO('Funciona com 4 pessoas','people = 3','people = 4','r["each"] == 7.7')],h:'total = ales * 4.5 + stews * 7.25; each = round(total * 1.1 / people, 2)',s:r`ales = 3
stews = 2
people = 3
total = ales * 4.5 + stews * 7.25
each = round(total * 1.1 / people, 2)
print(each)`},
]);
})();

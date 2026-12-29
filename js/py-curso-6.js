/* Arcade do Código: curso "Python do zero", parte 6 (capítulos 14 e 15). Ajudantes em py-curso-1.js. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const r=String.raw,{O,TEM,SEM,OUTRO}=window.ARC_PY;
const RUNERR=(e,k='ValueError')=>'try:\n    '+e+'\n    _ok = False\nexcept '+k+':\n    _ok = True\n_ok';
const LIMPA='import os\nfor _n in ["t1.json", "t2.json", "t3.json", "t4.json"]:\n    if os.path.exists(_n):\n        os.remove(_n)\n';
const M=(id,n,s,c,lv,d,f)=>{EXT.mundos.push({id,n,s,c,tr:'python',lv,d,f:f.map(x=>({m:'py',...x}))});EXT.reliq[id]='orb'};

M('p14','Py 14 · Classes e objetos','P14','#c44fc8','Intermediário','A Guilda dos Moldes: crie seus próprios tipos com classes, como os profissionais organizam sistemas grandes.',[
 {t:'Primeira classe',l:'Uma **classe** é um molde; um **objeto** é uma coisa feita com o molde. `class Hero:` cria o molde, e `Hero()` cria um herói. O método especial `__init__` roda quando o objeto nasce e guarda os dados em `self`, que é "o próprio objeto".',x:r`class Pet:
    def __init__(self, name):
        self.name = name

dog = Pet("Rex")
print(dog.name)`,task:'Crie a classe Hero com __init__(self, name, hp) guardando name e hp. Crie aria = Hero("Aria", 100) e mostre o nome dela.',c:'',ts:[['aria certo','aria.name == "Aria" and aria.hp == 100'],['Outro herói','Hero("Rui", 7).hp == 7'],O('Aria')],h:'class Hero:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp',s:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

aria = Hero("Aria", 100)
print(aria.name)`},
 {t:'Métodos',l:'**Métodos** são funções dentro da classe: as ações do objeto. O primeiro parâmetro é sempre `self`. Chame com ponto: `aria.take_damage(30)`.',x:r`class Pet:
    def __init__(self, name):
        self.name = name
    def speak(self):
        return f"{self.name} says hi"`,task:'Complete take_damage(amount): tira amount do hp, mas o hp nunca fica abaixo de 0. E heal(amount): soma, sem passar de max_hp.',c:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp
        self.max_hp = hp

    def take_damage(self, amount):
        pass

    def heal(self, amount):
        pass
`,ts:[['take_damage','(lambda h: (h.take_damage(30), h.hp)[1])(Hero("A", 100)) == 70'],['Não fica negativo','(lambda h: (h.take_damage(500), h.hp)[1])(Hero("A", 100)) == 0'],['heal com limite','(lambda h: (h.take_damage(50), h.heal(80), h.hp)[2])(Hero("A", 100)) == 100'],['heal normal','(lambda h: (h.take_damage(50), h.heal(20), h.hp)[2])(Hero("A", 100)) == 70']],h:'self.hp = max(0, self.hp - amount) e self.hp = min(self.max_hp, self.hp + amount)',s:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp
        self.max_hp = hp

    def take_damage(self, amount):
        self.hp = max(0, self.hp - amount)

    def heal(self, amount):
        self.hp = min(self.max_hp, self.hp + amount)`},
 {t:'Métodos que respondem',l:'Métodos também devolvem valores com return, como qualquer função.',x:r`def is_empty(self):
    return len(self.items) == 0`,task:'Acrescente is_alive() (True se hp > 0) e status(), que devolve "Aria: 70/100 HP".',c:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp
        self.max_hp = hp
`,ts:[['is_alive','Hero("A", 5).is_alive() is True and Hero("A", 0).is_alive() is False'],['status','(lambda h: (setattr(h, "hp", 70), h.status())[1])(Hero("Aria", 100)) == "Aria: 70/100 HP"']],h:'def status(self):\n    return f"{self.name}: {self.hp}/{self.max_hp} HP"',s:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp
        self.max_hp = hp

    def is_alive(self):
        return self.hp > 0

    def status(self):
        return f"{self.name}: {self.hp}/{self.max_hp} HP"`},
 {t:'Vários objetos',l:'Cada objeto tem seus **próprios** dados: mudar um não muda os outros. Listas de objetos são muito comuns.',x:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

party = [Hero("A", 10), Hero("B", 20)]
for h in party:
    print(h.name)`,task:'Crie party com 3 heróis: Aria (100), Bruno (150) e Caio (80). Guarde em total_hp a soma dos hp e em strongest o nome de quem tem mais hp.',c:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp
`,ts:[['party tem 3','len(party) == 3 and all(isinstance(h, Hero) for h in party)'],['total_hp == 330','total_hp == 330'],['strongest == "Bruno"','strongest == "Bruno"']],h:'strongest = max(party, key=lambda h: h.hp).name',s:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

party = [Hero("Aria", 100), Hero("Bruno", 150), Hero("Caio", 80)]
total_hp = sum(h.hp for h in party)
strongest = max(party, key=lambda h: h.hp).name`},
 {t:'__str__: como o objeto aparece',l:'Sem ajuda, `print(objeto)` mostra algo feio como `<Hero object at 0x...>`. O método especial `__str__` diz como o objeto vira texto.',x:r`def __str__(self):
    return f"Pet {self.name}"`,task:'Acrescente __str__ para que print(Hero("Aria", 100)) mostre "Aria (HP 100)". Depois mostre aria.',c:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

aria = Hero("Aria", 100)
`,ts:[['str certo','str(Hero("Rui", 7)) == "Rui (HP 7)"'],O('Aria (HP 100)')],h:'def __str__(self):\n    return f"{self.name} (HP {self.hp})"',s:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

    def __str__(self):
        return f"{self.name} (HP {self.hp})"

aria = Hero("Aria", 100)
print(aria)`},
 {t:'Atributo da classe',l:'Um atributo criado direto na classe (fora do `__init__`) é **compartilhado** por todos os objetos. Use `NomeDaClasse.atributo` para mexer nele, por exemplo para contar quantos objetos já foram criados.',x:r`class Ticket:
    issued = 0
    def __init__(self):
        Ticket.issued += 1`,task:'Faça cada Hero novo receber um id sequencial (1, 2, 3...) usando um contador da classe Hero.count.',c:r`class Hero:
    count = 0

    def __init__(self, name):
        self.name = name
`,ts:[['ids sequenciais','(lambda a, b: b.id == a.id + 1)(Hero("a"), Hero("b"))'],['count acompanha','(lambda h: Hero.count == h.id)(Hero("c"))']],h:'Hero.count += 1; self.id = Hero.count',s:r`class Hero:
    count = 0

    def __init__(self, name):
        self.name = name
        Hero.count += 1
        self.id = Hero.count`},
 {t:'Conta bancária',l:'Classes protegem **regras**: o saldo só muda pelos métodos, que conferem tudo antes. É assim que sistemas financeiros evitam estados impossíveis.',x:r`def deposit(self, amount):
    if amount <= 0:
        raise ValueError("invalid")
    self.balance += amount`,task:'Crie Account(owner) com balance começando em 0, deposit(amount) e withdraw(amount). Os dois dão ValueError para valor 0 ou negativo; withdraw também dá ValueError se faltar saldo. Guarde em history uma lista de textos: "deposit 50", "withdraw 20".',c:'',ts:[['Depósito e saque','(lambda a: (a.deposit(50), a.withdraw(20), a.balance)[2])(Account("lia")) == 30'],['history','(lambda a: (a.deposit(50), a.withdraw(20), a.history)[2])(Account("lia")) == ["deposit 50", "withdraw 20"]'],['Saque sem saldo dá erro',RUNERR('Account("x").withdraw(1)')],['Depósito negativo dá erro',RUNERR('Account("x").deposit(-5)')]],h:'No __init__: self.owner = owner; self.balance = 0; self.history = []',s:r`class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0
        self.history = []

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("invalid amount")
        self.balance += amount
        self.history.append(f"deposit {amount}")

    def withdraw(self, amount):
        if amount <= 0 or amount > self.balance:
            raise ValueError("invalid amount")
        self.balance -= amount
        self.history.append(f"withdraw {amount}")`},
 {t:'Encapsulamento e @property',l:'Por convenção, atributos que começam com `_` são **internos**: quem usa a classe não deve mexer neles direto. `@property` cria um atributo "só de leitura", calculado por um método: dá para ler `conta.balance`, mas não trocar.',x:r`class Box:
    def __init__(self):
        self._items = []

    @property
    def size(self):
        return len(self._items)`,task:'Guarde o saldo em self._balance e crie a property balance que só lê. Assim, account.balance = 1000000 dá erro (AttributeError).',c:r`class Account:
    def __init__(self):
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount
`,ts:[['Lê o saldo','(lambda a: (a.deposit(10), a.balance)[1])(Account()) == 10'],['Não deixa trocar',RUNERR('setattr(Account(), "balance", 1000000)','AttributeError')],TEM('@property','Usa @property')],h:'@property\ndef balance(self):\n    return self._balance',s:r`class Account:
    def __init__(self):
        self._balance = 0

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        self._balance += amount`},
 {t:'Herança',l:'**Herança** cria uma classe a partir de outra: `class Mage(Hero):` ganha tudo o que Hero tem e pode acrescentar coisas. Evita copiar e colar código.',x:r`class Animal:
    def eat(self):
        return "eating"

class Cat(Animal):
    def meow(self):
        return "meow"`,task:'Crie Mage(Hero) com o método cast(): se mana >= 10, tira 10 de mana e devolve "Fireball!"; senão devolve "Not enough mana". Todo Mage começa com mana 30 (crie no __init__ da Mage chamando o da Hero com super().__init__(name, hp)).',c:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

    def is_alive(self):
        return self.hp > 0
`,ts:[['Mage é um Hero','issubclass(Mage, Hero) and Mage("M", 50).is_alive()'],['cast','(lambda m: [m.cast() for _ in range(4)])(Mage("M", 50)) == ["Fireball!", "Fireball!", "Fireball!", "Not enough mana"]'],TEM('super().__init__','Usa super().__init__')],h:'class Mage(Hero):\n    def __init__(self, name, hp):\n        super().__init__(name, hp)\n        self.mana = 30',s:r`class Hero:
    def __init__(self, name, hp):
        self.name = name
        self.hp = hp

    def is_alive(self):
        return self.hp > 0

class Mage(Hero):
    def __init__(self, name, hp):
        super().__init__(name, hp)
        self.mana = 30

    def cast(self):
        if self.mana >= 10:
            self.mana -= 10
            return "Fireball!"
        return "Not enough mana"`},
 {t:'Sobrescrevendo métodos',l:'A classe filha pode ter um método com o mesmo nome da mãe: ele **substitui** o da mãe (sobrescrever). Com `super().metodo()` dá para usar o da mãe e acrescentar algo.',x:r`class Animal:
    def speak(self):
        return "hello"

class Loud(Animal):
    def speak(self):
        return super().speak().upper()

print(Loud().speak())`,task:'Crie Warrior(Hero) que sobrescreve attack(): devolve o dano da Hero vezes 2. E Rogue(Hero), cujo attack() devolve o da Hero mais 5.',c:r`class Hero:
    def __init__(self, name, strength):
        self.name = name
        self.strength = strength

    def attack(self):
        return self.strength * 3
`,ts:[['Hero normal','Hero("h", 4).attack() == 12'],['Warrior','Warrior("w", 4).attack() == 24'],['Rogue','Rogue("r", 4).attack() == 17'],TEM('super().attack()','Usa super().attack()')],h:'def attack(self):\n    return super().attack() * 2',s:r`class Hero:
    def __init__(self, name, strength):
        self.name = name
        self.strength = strength

    def attack(self):
        return self.strength * 3

class Warrior(Hero):
    def attack(self):
        return super().attack() * 2

class Rogue(Hero):
    def attack(self):
        return super().attack() + 5`},
 {t:'Objetos dentro de objetos',l:'**Composição**: um objeto pode ter outros objetos dentro. O herói "tem um" inventário. Cada classe cuida das suas próprias regras.',x:r`class Car:
    def __init__(self):
        self.engine = Engine()`,task:'Crie Inventory(capacity) com add(item) (devolve False se estiver cheio, True se adicionou) e items (lista). Hero deve criar self.bag = Inventory(3) no __init__.',c:r`class Hero:
    def __init__(self, name):
        self.name = name
`,ts:[['Adiciona até a capacidade','(lambda b: [b.add(x) for x in "abcd"])(Inventory(3)) == [True, True, True, False]'],['Hero tem bag','(lambda h: (h.bag.add("sword"), h.bag.items)[1])(Hero("A")) == ["sword"]'],['Bag do Hero com capacidade 3','Hero("A").bag.capacity == 3']],h:'class Inventory:\n    def __init__(self, capacity):\n        self.capacity = capacity\n        self.items = []',s:r`class Inventory:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = []

    def add(self, item):
        if len(self.items) >= self.capacity:
            return False
        self.items.append(item)
        return True

class Hero:
    def __init__(self, name):
        self.name = name
        self.bag = Inventory(3)`},
 {t:'Desafio: sistema de login',l:'Sistemas de verdade **nunca** guardam a senha em si: guardam o **hash** dela (SHA-256 aqui; no mundo real, algoritmos lentos como bcrypt). No login, calcula-se o hash da senha digitada e compara. Também bloqueiam a conta depois de várias falhas.',x:r`import hashlib
h = hashlib.sha256("abc".encode()).hexdigest()`,task:'Crie UserDB com: add(user, pw) guardando só o hash; login(user, pw) que devolve "ok", "wrong password", "no such user" ou "locked". Depois de 3 falhas seguidas o usuário fica bloqueado (até a senha certa não entra); um login certo antes disso zera as falhas.',c:r`import hashlib

def hash_pw(pw):
    return hashlib.sha256(pw.encode()).hexdigest()

class UserDB:
    def __init__(self):
        self.hashes = {}
        self.fails = {}
`,ts:[['Não guarda a senha pura','(lambda d: (d.add("lia", "Sunflower22"), "Sunflower22" not in str(d.__dict__))[1])(UserDB())'],['Login certo','(lambda d: (d.add("lia", "pw1"), d.login("lia", "pw1"))[1])(UserDB()) == "ok"'],['Senha errada e usuário que não existe','(lambda d: (d.add("lia", "pw1"), d.login("lia", "x"), d.login("bob", "x"))[1:])(UserDB()) == ("wrong password", "no such user")'],['Bloqueia depois de 3','(lambda d: (d.add("lia", "pw1"), [d.login("lia", "x") for _ in range(3)], d.login("lia", "pw1"))[2])(UserDB()) == "locked"'],['Acerto zera as falhas','(lambda d: (d.add("lia", "pw1"), d.login("lia", "x"), d.login("lia", "x"), d.login("lia", "pw1"), d.login("lia", "x"), d.login("lia", "pw1"))[5])(UserDB()) == "ok"']],h:'No login: confira se existe; se self.fails.get(user, 0) >= 3: "locked"; compare hash_pw(pw) com self.hashes[user].',s:r`import hashlib

def hash_pw(pw):
    return hashlib.sha256(pw.encode()).hexdigest()

class UserDB:
    def __init__(self):
        self.hashes = {}
        self.fails = {}

    def add(self, user, pw):
        self.hashes[user] = hash_pw(pw)
        self.fails[user] = 0

    def login(self, user, pw):
        if user not in self.hashes:
            return "no such user"
        if self.fails[user] >= 3:
            return "locked"
        if hash_pw(pw) == self.hashes[user]:
            self.fails[user] = 0
            return "ok"
        self.fails[user] += 1
        return "wrong password"`},
]);

M('p15','Py 15 · Projetos completos','P15','#e04fb0','Avançado','A Prova da Mestra: programas inteiros, escritos por você do começo ao fim, juntando tudo o que aprendeu.',[
 {t:'Lista de tarefas',l:'Primeiro projeto completo. Antes de programar, pense: **que dados** preciso guardar (uma lista de dicionários com título e se está feita) e **que ações** o programa faz (cada ação vira uma função). Programe uma função de cada vez e teste.',x:r`tasks = [{"title": "study", "done": False}]`,task:'Crie: add_task(tasks, title) que adiciona {"title": title, "done": False}; complete(tasks, title) que marca como feita e devolve True (ou False se não achar); pending(tasks) que devolve a lista de títulos não feitos.',c:'',ts:[['Fluxo completo','(lambda t: (add_task(t, "a"), add_task(t, "b"), add_task(t, "c"), complete(t, "b"), pending(t))[4])([]) == ["a", "c"]'],['complete devolve True/False','(lambda t: (add_task(t, "a"), complete(t, "a"), complete(t, "zzz"))[1:])([]) == (True, False)']],h:'Em complete, percorra tasks e compare t["title"] == title.',s:r`def add_task(tasks, title):
    tasks.append({"title": title, "done": False})

def complete(tasks, title):
    for t in tasks:
        if t["title"] == title:
            t["done"] = True
            return True
    return False

def pending(tasks):
    return [t["title"] for t in tasks if not t["done"]]`},
 {t:'Jogo da velha',l:'O tabuleiro é uma lista de 3 textos, como "XO ". Para saber quem ganhou, confira as **8 linhas** possíveis: 3 horizontais, 3 verticais e 2 diagonais. Dica: monte uma lista com as 8 linhas como textos e procure "XXX" ou "OOO".',x:r`board = ["XOX",
         " X ",
         "O X"]`,task:'Jogo da velha: board é uma lista com 3 textos, um por linha do tabuleiro. Crie winner(board) que devolve "X" ou "O" se alguém fechou uma linha, coluna ou diagonal, ou None se ninguém ganhou.',c:'',ts:[['Diagonal','winner(["XOX", " X ", "O X"]) == "X"'],['Coluna','winner(["OX ", "OX ", "O  "]) == "O"'],['Linha','winner(["XXX", "OO ", "   "]) == "X"'],['Ninguém','winner(["XOX", "XOO", "OXX"]) is None'],['Outra diagonal','winner(["  O", " O ", "O  "]) == "O"']],h:'lines = list(board) + ["".join(row[c] for row in board) for c in range(3)] + [board[0][0] + board[1][1] + board[2][2], board[0][2] + board[1][1] + board[2][0]]',s:r`def winner(board):
    lines = list(board)
    for c in range(3):
        lines.append("".join(row[c] for row in board))
    lines.append(board[0][0] + board[1][1] + board[2][2])
    lines.append(board[0][2] + board[1][1] + board[2][0])
    for p in "XO":
        if p * 3 in lines:
            return p
    return None`},
 {t:'Agenda de contatos',l:'Uma agenda guarda nome → telefone. A busca deve ser amigável: sem diferenciar maiúsculas e achando pelo começo do nome.',x:r`name, prefix = "Marina", "mar"
if name.lower().startswith(prefix.lower()):
    print("match:", name)`,task:'Crie a classe Contacts com add(name, phone), search(prefix) (devolve os nomes que começam com prefix, sem diferenciar maiúsculas, em ordem alfabética) e remove(name) (devolve True se removeu, False se não existia).',c:'',ts:[['search','(lambda c: (c.add("Ana", "1"), c.add("anabela", "2"), c.add("Rui", "3"), c.search("AN"))[3])(Contacts()) == ["Ana", "anabela"]'],['remove','(lambda c: (c.add("Ana", "1"), c.remove("Ana"), c.remove("Ana"), c.search("a"))[1:])(Contacts()) == (True, False, [])']],h:'Guarde self.book = {} e use sorted(n for n in self.book if n.lower().startswith(prefix.lower()))',s:r`class Contacts:
    def __init__(self):
        self.book = {}

    def add(self, name, phone):
        self.book[name] = phone

    def search(self, prefix):
        p = prefix.lower()
        return sorted(n for n in self.book if n.lower().startswith(p))

    def remove(self, name):
        if name in self.book:
            del self.book[name]
            return True
        return False`},
 {t:'Boletim escolar',l:'Transformar dados brutos em relatório: para cada aluna, calcule a média e decida a situação. Pense na saída primeiro e depois volte para o cálculo.',x:r`{"ana": [7, 8, 10]}`,task:'Crie report(grades): recebe aluno → lista de notas e devolve uma lista de textos "nome: média (situação)", em ordem alfabética. Média com 1 casa; situação "approved" (média >= 7), "recovery" (>= 5) ou "failed". Aluno sem notas tem média 0.',c:'',ts:[['Exemplo','report({"rui": [4, 5], "ana": [7, 8, 10], "bia": []}) == ["ana: 8.3 (approved)", "bia: 0 (failed)", "rui: 4.5 (failed)"]'],['Recuperação','report({"leo": [5, 6]}) == ["leo: 5.5 (recovery)"]']],h:'avg = round(sum(g) / len(g), 1) if g else 0',s:r`def report(grades):
    lines = []
    for name in sorted(grades):
        g = grades[name]
        avg = round(sum(g) / len(g), 1) if g else 0
        if avg >= 7:
            status = "approved"
        elif avg >= 5:
            status = "recovery"
        else:
            status = "failed"
        lines.append(f"{name}: {avg} ({status})")
    return lines`},
 {t:'Controle de estoque',l:'Um sistema de estoque processa **movimentos** (entradas e saídas) e não pode deixar o estoque ficar negativo.',x:r`moves = [("in", "sword", 5), ("out", "sword", 2)]`,task:'Crie apply_moves(stock, moves): aplica os movimentos no dicionário stock (item novo começa em 0) e dá ValueError se uma saída deixar o item negativo. Crie low_stock(stock, limit) que devolve, em ordem alfabética, os itens com quantidade menor que limit.',c:'',ts:[['Aplica','(lambda s: (apply_moves(s, [("in", "sword", 5), ("out", "sword", 2), ("in", "bow", 1)]), s)[1])({"sword": 0}) == {"sword": 3, "bow": 1}'],['Saída demais dá erro',RUNERR('apply_moves({"a": 1}, [("out", "a", 2)])')],['low_stock','low_stock({"a": 1, "b": 10, "c": 0}, 5) == ["a", "c"]']],h:'stock[item] = stock.get(item, 0) + qty (ou - qty). Confira antes de tirar.',s:r`def apply_moves(stock, moves):
    for kind, item, qty in moves:
        current = stock.get(item, 0)
        if kind == "in":
            stock[item] = current + qty
        else:
            if qty > current:
                raise ValueError(f"not enough {item}")
            stock[item] = current - qty

def low_stock(stock, limit):
    return sorted(item for item, q in stock.items() if q < limit)`},
 {t:'Números romanos',l:'Algoritmo "guloso": tenha a tabela dos valores do maior para o menor, **incluindo** os casos especiais (900 = CM, 400 = CD, 90 = XC, 40 = XL, 9 = IX, 4 = IV). Enquanto o número for maior ou igual ao valor da vez, escreva o símbolo e subtraia.',x:r`table = [(1000, "M"), (900, "CM"), (500, "D"), ...]`,task:'Crie to_roman(n) para números de 1 a 3999.',c:'',ts:[['Simples','to_roman(3) == "III" and to_roman(8) == "VIII"'],['Casos especiais','to_roman(4) == "IV" and to_roman(9) == "IX" and to_roman(40) == "XL"'],['Grandes','to_roman(1994) == "MCMXCIV" and to_roman(2026) == "MMXXVI" and to_roman(3999) == "MMMCMXCIX"']],h:'table = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"), (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]',s:r`def to_roman(n):
    table = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
             (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
    out = ""
    for value, sym in table:
        while n >= value:
            out += sym
            n -= value
    return out`},
 {t:'Validador de CPF',l:'O CPF tem 2 **dígitos verificadores**, calculados a partir dos 9 primeiros. 1º dígito: multiplique os 9 dígitos por 10, 9, 8... 2, some, e calcule `soma * 10 % 11` (se der 10, vira 0). 2º dígito: o mesmo com os 10 primeiros e pesos 11, 10... 2. CPFs com todos os dígitos iguais (111.111.111-11) são inválidos.',x:r`cpf = "529.982.247-25"
digits = [int(c) for c in cpf if c.isdigit()]
print(digits)`,task:'Crie is_valid_cpf(cpf): aceita com ou sem pontos e traço.',c:'',ts:[['CPF válido','is_valid_cpf("529.982.247-25") is True and is_valid_cpf("52998224725") is True'],['Dígito errado','is_valid_cpf("529.982.247-26") is False'],['Todos iguais','is_valid_cpf("111.111.111-11") is False'],['Tamanho errado','is_valid_cpf("123") is False']],h:'def check(digits, start): total = sum(d * w for d, w in zip(digits, range(start, 1, -1))); return total * 10 % 11 % 10',s:r`def is_valid_cpf(cpf):
    d = [int(c) for c in cpf if c.isdigit()]
    if len(d) != 11 or len(set(d)) == 1:
        return False
    for size in (9, 10):
        total = sum(x * w for x, w in zip(d[:size], range(size + 1, 1, -1)))
        if total * 10 % 11 % 10 != d[size]:
            return False
    return True`},
 {t:'Senhas vazadas',l:'Serviços como o "Have I Been Pwned" guardam hashes de senhas que vazaram. Dá para conferir se a senha de alguém está na lista **sem** ver a lista de senhas: compare hashes.',x:r`import hashlib
hashlib.sha256("x".encode()).hexdigest()`,task:'Crie exposed(users, leaked_hashes): users é nome → senha. Devolva, em ordem alfabética, quem usa uma senha cujo SHA-256 está em leaked_hashes.',c:r`import hashlib

LEAKED = {hashlib.sha256(p.encode()).hexdigest() for p in ["123456", "password", "dragon"]}
`,ts:[['Exemplo','exposed({"ana": "dragon", "rui": "S3gur@!2026", "bia": "123456"}, LEAKED) == ["ana", "bia"]'],['Ninguém exposto','exposed({"x": "long unique phrase 77"}, LEAKED) == []']],h:'sorted(u for u, p in users.items() if hashlib.sha256(p.encode()).hexdigest() in leaked_hashes)',s:r`import hashlib

LEAKED = {hashlib.sha256(p.encode()).hexdigest() for p in ["123456", "password", "dragon"]}

def exposed(users, leaked_hashes):
    return sorted(u for u, p in users.items()
                  if hashlib.sha256(p.encode()).hexdigest() in leaked_hashes)`},
 {t:'Detector de força bruta com tempo',l:'Contar falhas não basta: 5 falhas num mês é normal; 5 em 1 minuto é ataque. Converta "HH:MM:SS" em segundos e, para cada IP, veja se existem 5 falhas dentro de uma janela de 60 segundos (da primeira à quinta, contando em ordem).',x:r`h, m, s = map(int, "10:02:30".split(":"))
seconds = h * 3600 + m * 60 + s`,task:'Crie detect(lines): cada linha é "HH:MM:SS ip FAIL" ou "... OK". Devolva, em ordem alfabética, os IPs com 5 falhas em 60 segundos ou menos (entre a 1ª e a 5ª de algum grupo de 5 seguidas).',c:'',ts:[['Pega o ataque rápido','detect(["10:00:0" + str(i) + " 6.6.6.6 FAIL" for i in range(5)]) == ["6.6.6.6"]'],['Ignora falhas espalhadas','detect(["10:0" + str(i) + ":00 7.7.7.7 FAIL" for i in range(6)]) == []'],['Ignora OK e mistura','detect(["10:00:00 1.1.1.1 FAIL", "10:00:10 1.1.1.1 OK", "10:00:20 1.1.1.1 FAIL", "10:00:30 1.1.1.1 FAIL", "10:00:40 1.1.1.1 FAIL", "10:01:00 1.1.1.1 FAIL", "10:00:05 2.2.2.2 FAIL"]) == ["1.1.1.1"]'],['Janela deslizante','detect(["09:00:00 3.3.3.3 FAIL"] + ["09:10:0" + str(i) + " 3.3.3.3 FAIL" for i in range(5)]) == ["3.3.3.3"]']],h:'Junte os tempos das falhas por IP (dicionário de listas). Para cada lista t (em ordem): se existir i com t[i + 4] - t[i] <= 60, é ataque.',s:r`def to_seconds(hms):
    h, m, s = map(int, hms.split(":"))
    return h * 3600 + m * 60 + s

def detect(lines):
    fails = {}
    for line in lines:
        hms, ip, result = line.split()
        if result == "FAIL":
            fails.setdefault(ip, []).append(to_seconds(hms))
    attackers = []
    for ip, times in fails.items():
        times.sort()
        for i in range(len(times) - 4):
            if times[i + 4] - times[i] <= 60:
                attackers.append(ip)
                break
    return sorted(attackers)`},
 {t:'Banco de dados em JSON',l:'Um mini banco de dados: os registros ficam num arquivo JSON, e a classe carrega no início e salva a cada mudança. Assim os dados sobrevivem quando o programa fecha.',x:r`import json

records = [{"id": 1, "name": "Lia"}]
with open("db.json", "w") as f:
    json.dump(records, f)
with open("db.json") as f:
    print(json.load(f))`,task:'Crie JsonDB(path): carrega os registros do arquivo se ele existir (senão começa com lista vazia); insert(record) adiciona um id automático (1, 2, 3...) ao dicionário, salva e devolve o id; find(**filters) devolve os registros cujos campos batem com todos os filtros.',c:r`import json
import os
if os.path.exists("db.json"):
    os.remove("db.json")
`,ts:[['insert e find',LIMPA+'(lambda d: (d.insert({"name": "ana", "role": "admin"}), d.insert({"name": "rui", "role": "user"}), d.find(role="admin"))[2])(JsonDB("t1.json")) == [{"name": "ana", "role": "admin", "id": 1}]'],['ids sequenciais',LIMPA+'(lambda d: (d.insert({"a": 1}), d.insert({"a": 2})))(JsonDB("t2.json")) == (1, 2)'],['Dados sobrevivem',LIMPA+'(lambda d: (d.insert({"name": "bia"}), JsonDB("t3.json").find(name="bia")[0]["id"])[1])(JsonDB("t3.json")) == 1'],['Vários filtros',LIMPA+'(lambda d: (d.insert({"x": 1, "y": 2}), d.insert({"x": 1, "y": 3}), len(d.find(x=1)), len(d.find(x=1, y=3)))[2:])(JsonDB("t4.json")) == (2, 1)']],h:'find: [r for r in self.records if all(r.get(k) == v for k, v in filters.items())].',s:r`import json
import os
if os.path.exists("db.json"):
    os.remove("db.json")

class JsonDB:
    def __init__(self, path):
        self.path = path
        if os.path.exists(path):
            with open(path) as f:
                self.records = json.load(f)
        else:
            self.records = []

    def save(self):
        with open(self.path, "w") as f:
            json.dump(self.records, f)

    def insert(self, record):
        record["id"] = max((r["id"] for r in self.records), default=0) + 1
        self.records.append(record)
        self.save()
        return record["id"]

    def find(self, **filters):
        return [r for r in self.records if all(r.get(k) == v for k, v in filters.items())]`},
 {t:'Calculadora sem eval',l:'`eval()` roda qualquer texto como código: usar com dados de fora é uma **falha de segurança grave** (o atacante manda um comando e o servidor executa). Escreva sua própria calculadora: separe os números e os operadores, faça primeiro todas as `*` e `/`, depois `+` e `-`.',x:r`tokens = "3 + 4 * 2".split()   # ["3", "+", "4", "*", "2"]`,task:'Crie calc(expr): os itens vêm separados por espaço; números inteiros; operadores + - * /. Respeite a precedência (vezes e divisão antes). Não use eval nem exec.',c:'',ts:[['Precedência','calc("3 + 4 * 2") == 11'],['Ordem da esquerda','calc("20 / 4 / 5") == 1 and calc("10 - 3 - 2") == 5'],['Mistura','calc("2 * 3 + 8 / 4 - 1") == 7'],['Um número','calc("42") == 42'],['Sem eval','"eval(" not in _src and "exec(" not in _src']],h:'1ª passada: percorra os tokens montando uma pilha; quando o operador for * ou /, calcule com o último da pilha. 2ª passada: some e subtraia da esquerda para a direita.',s:r`def calc(expr):
    tokens = expr.split()
    stack = [float(tokens[0])]
    ops = []
    i = 1
    while i < len(tokens):
        op, num = tokens[i], float(tokens[i + 1])
        if op == "*":
            stack[-1] *= num
        elif op == "/":
            stack[-1] /= num
        else:
            ops.append(op)
            stack.append(num)
        i += 2
    result = stack[0]
    for op, num in zip(ops, stack[1:]):
        result = result + num if op == "+" else result - num
    return result`},
 {t:'Aventura em texto',l:'Jogos de texto são ótimos para treinar estruturas: o mapa é um dicionário de salas; cada sala tem saídas (direção → sala) e itens. Os comandos vêm numa lista.',x:r`ROOMS = {"hall": {"exits": {"north": "library"}, "items": ["key"]}}`,task:'Crie play(commands): começa no "hall" com o inventário vazio. "go DIREÇÃO" muda de sala se a saída existir (senão ignora); "take ITEM" pega o item se estiver na sala (e tira da sala). A sala "vault" só pode ser aberta com "key" no inventário. Devolva (sala_final, inventário).',c:r`import copy

MAP = {
    "hall": {"exits": {"north": "library", "east": "vault"}, "items": ["torch"]},
    "library": {"exits": {"south": "hall"}, "items": ["key", "book"]},
    "vault": {"exits": {"west": "hall"}, "items": ["gold"]},
}
`,ts:[['Caminho completo','play(["take torch", "go east", "go north", "take key", "go south", "go east", "take gold"]) == ("vault", ["torch", "key", "gold"])'],['Saída inexistente é ignorada','play(["go west", "take sword"]) == ("hall", [])'],['Não altera o MAP original','play(["take torch"]) == ("hall", ["torch"]) and play(["take torch"]) == ("hall", ["torch"])']],h:'rooms = copy.deepcopy(MAP) no começo de play, para cada jogo começar do zero.',s:r`import copy

MAP = {
    "hall": {"exits": {"north": "library", "east": "vault"}, "items": ["torch"]},
    "library": {"exits": {"south": "hall"}, "items": ["key", "book"]},
    "vault": {"exits": {"west": "hall"}, "items": ["gold"]},
}

def play(commands):
    rooms = copy.deepcopy(MAP)
    room = "hall"
    bag = []
    for cmd in commands:
        verb, arg = cmd.split()
        if verb == "go":
            target = rooms[room]["exits"].get(arg)
            if target == "vault" and "key" not in bag:
                continue
            if target:
                room = target
        elif verb == "take" and arg in rooms[room]["items"]:
            rooms[room]["items"].remove(arg)
            bag.append(arg)
    return room, bag`},
 {t:'Relatório de vendas',l:'Análise de dados de verdade, só com Python puro: leia um CSV, agrupe por produto e por mês, e ache o campeão.',x:r`import csv, io

text = "item,qty\nrope,2\nlamp,1\n"
rows = list(csv.DictReader(io.StringIO(text)))
print(rows)`,task:'Crie sales_report(text): text é um CSV com date (AAAA-MM-DD), product, qty e price. Devolva um dicionário com "by_product" (produto → total em dinheiro, arredondado em 2 casas), "by_month" (AAAA-MM → total) e "top" (o produto que mais faturou).',c:r`import csv
import io

DATA = """date,product,qty,price
2026-11-03,sword,2,50
2026-11-15,potion,10,5.5
2026-12-01,sword,1,50
2026-12-09,shield,3,30
2026-12-17,potion,4,5.5
"""
`,ts:[['by_product','sales_report(DATA)["by_product"] == {"sword": 150.0, "potion": 77.0, "shield": 90.0}'],['by_month','sales_report(DATA)["by_month"] == {"2026-11": 155.0, "2026-12": 162.0}'],['top','sales_report(DATA)["top"] == "sword"']],h:'value = int(row["qty"]) * float(row["price"]); month = row["date"][:7]',s:r`import csv
import io

DATA = """date,product,qty,price
2026-11-03,sword,2,50
2026-11-15,potion,10,5.5
2026-12-01,sword,1,50
2026-12-09,shield,3,30
2026-12-17,potion,4,5.5
"""

def sales_report(text):
    by_product = {}
    by_month = {}
    for row in csv.DictReader(io.StringIO(text)):
        value = int(row["qty"]) * float(row["price"])
        p = row["product"]
        m = row["date"][:7]
        by_product[p] = round(by_product.get(p, 0) + value, 2)
        by_month[m] = round(by_month.get(m, 0) + value, 2)
    top = max(by_product, key=by_product.get)
    return {"by_product": by_product, "by_month": by_month, "top": top}`},
 {t:'Projeto final: cofre de senhas',l:'O projeto final junta classes, dicionários, funções, erros, módulos e segurança. Um gerenciador de senhas guarda as credenciais por site, gera senhas fortes com `secrets` e **nunca** mostra senhas inteiras na listagem.\n\nSe você chegou até aqui escrevendo cada fase, você já sabe programar em Python.',x:r`import secrets
import string

print(secrets.choice(string.digits))
pw = "moonlight-42"
print(pw[:2] + "*" * (len(pw) - 2))`,task:'Crie Vault com: add(site, user, pw) (ValueError se a senha tiver menos de 12 caracteres); get(site) devolve (user, pw) ou dá KeyError; generate(n) gera senha de n caracteres com letras, dígitos e "!@#$%" usando secrets, garantindo pelo menos um de cada tipo; listing() devolve textos "site: user / ab**********" (2 primeiros caracteres da senha e o resto em *), em ordem de site.',c:r`import secrets
import string
`,ts:[['add e get','(lambda v: (v.add("github", "lia", "Sunflower#2026"), v.get("github"))[1])(Vault()) == ("lia", "Sunflower#2026")'],['Senha curta dá erro',RUNERR('Vault().add("x", "u", "short")')],['Site inexistente dá KeyError',RUNERR('Vault().get("nada")','KeyError')],['generate forte','all((lambda p: len(p) == 16 and any(c.islower() for c in p) and any(c.isupper() for c in p) and any(c.isdigit() for c in p) and any(c in "!@#$%" for c in p))(Vault().generate(16)) for _ in range(30))'],['listing mascarada','(lambda v: (v.add("zeta", "rui", "abcdefghijkl"), v.add("alpha", "lia", "Sunflower#2026"), v.listing())[2])(Vault()) == ["alpha: lia / Su************", "zeta: rui / ab**********"]'],TEM('secrets','Usa secrets')]
,h:'Em generate, sorteie um de cada tipo primeiro e complete com o alfabeto todo; depois embaralhe com secrets.SystemRandom().shuffle(lista).',s:r`import secrets
import string

class Vault:
    def __init__(self):
        self._items = {}

    def add(self, site, user, pw):
        if len(pw) < 12:
            raise ValueError("password too short")
        self._items[site] = (user, pw)

    def get(self, site):
        return self._items[site]

    def generate(self, n):
        groups = [string.ascii_lowercase, string.ascii_uppercase, string.digits, "!@#$%"]
        alphabet = "".join(groups)
        chars = [secrets.choice(g) for g in groups]
        chars += [secrets.choice(alphabet) for _ in range(n - len(groups))]
        secrets.SystemRandom().shuffle(chars)
        return "".join(chars)

    def listing(self):
        out = []
        for site in sorted(self._items):
            user, pw = self._items[site]
            out.append(f"{site}: {user} / {pw[:2]}{'*' * (len(pw) - 2)}")
        return out`},
]);
})();

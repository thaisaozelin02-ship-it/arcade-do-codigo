/* Arcade do Código: Python Intermediário, parte 2 (capítulos 19 a 21: pytest, pytest avançado, APIs com requests).
   Nas fases de teste, a aluna escreve testes de verdade; o pytest do Arcade (window.ARC_PYI.PYTEST) roda tudo
   e mostra o relatório. "Mutantes" (_MUT) são cópias do código com um defeito plantado: bons testes pegam todos. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const r=String.raw,J=JSON.stringify;
const {O,TEM,SEM}=window.ARC_PY;
const {PYTEST,REQ,T}=window.ARC_PYI;
const PT=(l,c)=>[l,'_r = _pt()\n'+c];
const OK=n=>PT('Seus testes passam no código certo (pelo menos '+n+')','_r["failed"] == 0 and _r["passed"] >= '+n);
const MT=['Seus testes pegam todos os mutantes (defeitos plantados)','_pt()["failed"] == 0 and all(_mt())'];
const MUT=(nome,...fontes)=>PYTEST+'\n_MUT = ('+J(nome)+', '+J(fontes)+')\n';
const M=(id,n,s,c,d,f,pre)=>{EXT.mundos.push({id,n,s,c,tr:'python',lv:'Intermediário',d,pre,f:f.map(x=>({m:'py',...x}))});EXT.reliq[id]='orb'};
const SIG=n=>'__import__("inspect").signature(globals()['+J(n)+']).parameters';

/* ---------------- Capítulo 19: pytest ---------------- */
M('p19','Py 19 · pytest: testes automáticos','P19','#7dff9b','O trabalho de QA em código: testes que conferem sozinhos, valores-limite e caça a mutantes.',[
 {t:'assert e o primeiro teste',ve:'Um teste é um robô conferente: você diz o que espera, ele roda o código e avisa se não bateu.',
  l:'No VS Code, os testes ficam num arquivo que começa com `test_` (ex.: `test_loja.py`), e cada teste é uma função que começa com `test_`. Dentro dela, `assert condição`: se for falsa, o teste **FALHA**. No terminal você roda `pytest -v`.\n\nAqui no Arcade, os testes rodam sozinhos quando você aperta Rodar, e o relatório aparece na saída do mesmo jeito: PASSED ou FAILED em cada teste.',
  x:r`def double(n):
    return n * 2

def test_double():
    assert double(4) == 8

def test_double_zero():
    assert double(0) == 0

def test_wrong_on_purpose():
    assert double(3) == 7   # mude para 6 e rode de novo`,
  task:'Complete os dois testes de apply_discount: 10% de desconto em 200 dá 180.0; 0% em 50 dá 50.0.',
  c:r`def apply_discount(price, pct):
    return price - price * pct / 100

def test_ten_percent():
    assert ___

def test_zero_percent():
    assert ___
`,ts:[OK(2),TEM('apply_discount(200, 10)','Testa 10% de 200'),MT],pre:MUT('apply_discount','def apply_discount(price, pct):\n    return price - pct','def apply_discount(price, pct):\n    return price * pct / 100'),
  h:'assert apply_discount(200, 10) == 180.0 e assert apply_discount(50, 0) == 50.0',s:r`def apply_discount(price, pct):
    return price - price * pct / 100

def test_ten_percent():
    assert apply_discount(200, 10) == 180.0

def test_zero_percent():
    assert apply_discount(50, 0) == 50.0`},
 {t:'Teste vermelho é boa notícia',ve:'Um teste que falha achou um defeito antes do cliente. Vermelho primeiro, conserto depois, verde no fim.',
  l:'O jeito profissional de corrigir um bug: **1)** escreva um teste que mostra o bug (ele fica vermelho, FAILED); **2)** conserte o código; **3)** rode de novo e veja ficar verde (PASSED). Assim você prova que consertou, e o teste fica de guarda para o bug não voltar.',
  x:r`def is_even(n):
    return n % 2 == 1   # bug!

def test_four_is_even():
    assert is_even(4)    # rode: FAILED. Depois troque 1 por 0.`,
  task:'A regra: 18 anos já é maior de idade. Escreva test_18_is_adult (confere que is_adult(18) é True), rode e veja falhar. Depois conserte is_adult.',
  c:r`def is_adult(age):
    return age > 18

# escreva o teste test_18_is_adult aqui embaixo
`,ts:[OK(1),T('is_adult foi consertada','is_adult(18) is True and is_adult(17) is False'),MT],pre:MUT('is_adult','def is_adult(age):\n    return age > 18'),
  h:'def test_18_is_adult():\n    assert is_adult(18) is True\nE na função: return age >= 18',s:r`def is_adult(age):
    return age >= 18

def test_18_is_adult():
    assert is_adult(18) is True`},
 {t:'Valores-limite',ve:'Os bugs moram nas bordas: no 29, no 30 e no 31. Quem testa só o meio da faixa deixa passar.',
  l:'**Análise de valor-limite** é uma técnica clássica de QA: para uma regra "abaixo de 30", teste o 29, o 30 e o 31. Erros de `<` no lugar de `<=` só aparecem ali. Dê nomes que contam a história: `test_30_is_medium` diz tudo.\n\nAqui entram os **mutantes**: o Arcade cria cópias da função com um defeito plantado (ex.: troca `<` por `<=`). Se nenhum teste falhar com o mutante, ele "sobrevive", e isso mostra um buraco nos seus testes.',
  x:r`def grade(n):
    return "pass" if n >= 6 else "fail"

def test_6_passes():
    assert grade(6) == "pass"

def test_5_fails():
    assert grade(5) == "fail"`,
  task:'classify(score): abaixo de 30 é "low", abaixo de 70 é "medium", o resto é "high". Escreva pelo menos 3 testes que peguem os 3 mutantes. Pense nos limites 30 e 70!',
  c:r`def classify(score):
    if score < 30:
        return "low"
    if score < 70:
        return "medium"
    return "high"

# seus testes aqui
`,ts:[OK(3),MT],pre:MUT('classify','def classify(score):\n    if score <= 30:\n        return "low"\n    if score < 70:\n        return "medium"\n    return "high"','def classify(score):\n    if score < 30:\n        return "low"\n    if score <= 70:\n        return "medium"\n    return "high"','def classify(score):\n    if score < 30:\n        return "low"\n    if score < 70:\n        return "high"\n    return "medium"'),
  h:'Teste classify(29) == "low", classify(30) == "medium", classify(69) == "medium", classify(70) == "high".',s:r`def classify(score):
    if score < 30:
        return "low"
    if score < 70:
        return "medium"
    return "high"

def test_29_is_low():
    assert classify(29) == "low"

def test_30_is_medium():
    assert classify(30) == "medium"

def test_69_is_medium():
    assert classify(69) == "medium"

def test_70_is_high():
    assert classify(70) == "high"`},
 {t:'pytest.raises',ve:'Às vezes o certo é o código dar erro: sacar dinheiro negativo tem que ser recusado. O teste confere que a recusa acontece.',
  l:'Para testar que o código **levanta um erro**, use o bloco `with pytest.raises(TipoDoErro):` e chame a função dentro dele. Se o erro não acontecer, o teste falha com "DID NOT RAISE". Lembre: `import pytest` no começo.',
  x:r`import pytest

def div(a, b):
    return a / b

def test_div_by_zero():
    with pytest.raises(ZeroDivisionError):
        div(1, 0)`,
  task:'Teste withdraw: um saque normal (100 - 30 = 70), um saque negativo (ValueError) e um saque maior que o saldo (ValueError). Pegue os 3 mutantes.',
  c:r`import pytest

def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise ValueError("insufficient funds")
    return balance - amount

def test_normal_withdraw():
    assert ___

def test_negative_amount():
    with pytest.raises(___):
        ___

def test_too_much():
    ___
`,ts:[OK(3),TEM('pytest.raises','Usa pytest.raises'),MT],pre:MUT('withdraw','def withdraw(balance, amount):\n    if amount > balance:\n        raise ValueError("insufficient funds")\n    return balance - amount','def withdraw(balance, amount):\n    if amount <= 0:\n        raise ValueError("amount must be positive")\n    return balance - amount','def withdraw(balance, amount):\n    if amount <= 0:\n        raise ValueError("amount must be positive")\n    if amount > balance:\n        raise ValueError("insufficient funds")\n    return balance + amount'),
  h:'with pytest.raises(ValueError):\n    withdraw(100, -5)',s:r`import pytest

def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise ValueError("insufficient funds")
    return balance - amount

def test_normal_withdraw():
    assert withdraw(100, 30) == 70

def test_negative_amount():
    with pytest.raises(ValueError):
        withdraw(100, -5)

def test_too_much():
    with pytest.raises(ValueError):
        withdraw(100, 500)`},
 {t:'raises com match',ve:'Não basta dar erro: tem que ser o erro certo, com a mensagem certa. Senão o teste passa por sorte.',
  l:'`pytest.raises(ValueError, match="texto")` confere também a **mensagem** do erro (match aceita regex). Sem isso, um código que dá o erro errado pela razão errada ainda passaria.',
  x:r`import pytest

def age(n):
    if n < 0:
        raise ValueError("age cannot be negative")
    return n

def test_negative_age():
    with pytest.raises(ValueError, match="negative"):
        age(-1)`,
  task:'parse_port dá ValueError "not a number" para texto que não é número e "port out of range" fora de 1 a 65535. Escreva testes com match para os dois erros (incluindo a porta 0) e um teste de sucesso.',
  c:r`import pytest

def parse_port(text):
    if not text.isdigit():
        raise ValueError("not a number")
    port = int(text)
    if not 1 <= port <= 65535:
        raise ValueError("port out of range")
    return port

# seus testes aqui
`,ts:[OK(3),TEM('match=','Usa match='),MT],pre:MUT('parse_port','def parse_port(text):\n    if not text.isdigit():\n        raise ValueError("port out of range")\n    port = int(text)\n    if not 1 <= port <= 65535:\n        raise ValueError("not a number")\n    return port','def parse_port(text):\n    if not text.isdigit():\n        raise ValueError("not a number")\n    port = int(text)\n    if not 0 <= port <= 65535:\n        raise ValueError("port out of range")\n    return port','def parse_port(text):\n    if not text.isdigit():\n        raise ValueError("not a number")\n    port = int(text)\n    if not 1 <= port <= 65535:\n        raise ValueError("port out of range")\n    return text'),
  h:'with pytest.raises(ValueError, match="not a number"): parse_port("abc")\nwith pytest.raises(ValueError, match="out of range"): parse_port("0")\nassert parse_port("443") == 443',s:r`import pytest

def parse_port(text):
    if not text.isdigit():
        raise ValueError("not a number")
    port = int(text)
    if not 1 <= port <= 65535:
        raise ValueError("port out of range")
    return port

def test_valid_port():
    assert parse_port("443") == 443

def test_not_a_number():
    with pytest.raises(ValueError, match="not a number"):
        parse_port("abc")

def test_zero_out_of_range():
    with pytest.raises(ValueError, match="out of range"):
        parse_port("0")

def test_too_big():
    with pytest.raises(ValueError, match="out of range"):
        parse_port("65536")`},
 {t:'Números quebrados: approx',ve:'Para o computador, 0,1 + 0,2 não é exatamente 0,3 (dá 0,30000000000000004). approx diz "perto o bastante".',
  l:'Números com vírgula (float) têm pequenos erros de arredondamento. Comparar com `==` dá falso alarme. Use `pytest.approx(valor)`: `assert total == pytest.approx(0.3)`. Para dinheiro de verdade, sistemas usam `decimal.Decimal` ou guardam centavos em int.',
  x:r`import pytest
print(0.1 + 0.2)

def test_sum():
    assert 0.1 + 0.2 == pytest.approx(0.3)`,
  task:'O teste test_total falha por causa do arredondamento. Conserte com approx (sem mudar a função) e escreva test_average: a média de [0.1, 0.2, 0.3] é 0.2.',
  c:r`import pytest

def total(prices):
    return sum(prices)

def average(prices):
    return total(prices) / len(prices)

def test_total():
    assert total([0.1, 0.2]) == 0.3
`,ts:[OK(2),TEM('approx','Usa pytest.approx'),T('A função total não mudou','total([1, 2]) == 3'),MT],pre:MUT('average','def average(prices):\n    return total(prices) / (len(prices) - 1)','def average(prices):\n    return total(prices[1:]) / len(prices)'),
  h:'assert total([0.1, 0.2]) == pytest.approx(0.3) e assert average([0.1, 0.2, 0.3]) == pytest.approx(0.2)',s:r`import pytest

def total(prices):
    return sum(prices)

def average(prices):
    return total(prices) / len(prices)

def test_total():
    assert total([0.1, 0.2]) == pytest.approx(0.3)

def test_average():
    assert average([0.1, 0.2, 0.3]) == pytest.approx(0.2)`},
 {t:'parametrize: um teste, vários casos',ve:'Em vez de copiar o mesmo teste 6 vezes, você faz uma tabela de casos e o pytest roda um por linha.',
  l:'`@pytest.mark.parametrize("entrada, esperado", [(1, True), (0, False)])` em cima do teste faz o pytest rodar o teste **uma vez para cada par**. O teste recebe os valores como parâmetros. No relatório cada caso aparece separado, com os valores entre colchetes.',
  x:r`import pytest

@pytest.mark.parametrize("n, expected", [(2, True), (3, False), (0, True)])
def test_is_even(n, expected):
    assert (n % 2 == 0) == expected`,
  task:'Troque os 4 testes repetidos por UM teste com parametrize, com pelo menos 6 casos, incluindo os limites 0, 1, 65535 e 65536.',
  c:r`import pytest

def is_valid_port(p):
    return 1 <= p <= 65535

def test_port_80():
    assert is_valid_port(80) is True

def test_port_443():
    assert is_valid_port(443) is True

def test_port_negative():
    assert is_valid_port(-1) is False

def test_port_huge():
    assert is_valid_port(99999) is False
`,ts:[OK(6),T('Só um teste (def test...)','_src.count("def test") == 1'),TEM('parametrize','Usa parametrize'),MT],pre:MUT('is_valid_port','def is_valid_port(p):\n    return 0 <= p <= 65535','def is_valid_port(p):\n    return 1 <= p < 65535','def is_valid_port(p):\n    return 1 < p <= 65535','def is_valid_port(p):\n    return 1 <= p <= 65536'),
  h:'@pytest.mark.parametrize("port, expected", [(0, False), (1, True), (80, True), (65535, True), (65536, False), (-1, False)])\ndef test_is_valid_port(port, expected):\n    assert is_valid_port(port) is expected',s:r`import pytest

def is_valid_port(p):
    return 1 <= p <= 65535

@pytest.mark.parametrize("port, expected", [
    (-1, False), (0, False), (1, True), (2, True),
    (443, True), (65534, True), (65535, True), (65536, False),
])
def test_is_valid_port(port, expected):
    assert is_valid_port(port) is expected`},
 {t:'Política de senha',ve:'Agora você é a QA da tela de cadastro: a regra tem limites, e cada limite vira um caso na tabela.',
  l:'Regra: a senha precisa ter **de 8 a 64 caracteres** e **pelo menos um dígito**. Com parametrize, monte a tabela pensando como QA: o menor válido, o maior válido, um abaixo, um acima, e o que quebra cada regra separadamente. Dica: `"a" * 7 + "1"` monta uma senha de 8 caracteres.',
  x:r`print(len("a" * 7 + "1"))`,
  task:'Escreva um teste com parametrize para password_ok que pegue os 4 mutantes.',
  c:r`import pytest

def password_ok(pw):
    return 8 <= len(pw) <= 64 and any(c.isdigit() for c in pw)

# seu teste com parametrize aqui
`,ts:[OK(5),TEM('parametrize','Usa parametrize'),MT],pre:MUT('password_ok','def password_ok(pw):\n    return 8 < len(pw) <= 64 and any(c.isdigit() for c in pw)','def password_ok(pw):\n    return 8 <= len(pw) < 64 and any(c.isdigit() for c in pw)','def password_ok(pw):\n    return 8 <= len(pw) and any(c.isdigit() for c in pw)','def password_ok(pw):\n    return 8 <= len(pw) <= 64'),
  h:'Casos: 7 caracteres com dígito (False), 8 com dígito (True), 64 com dígito (True), 65 com dígito (False), 10 letras sem dígito (False).',s:r`import pytest

def password_ok(pw):
    return 8 <= len(pw) <= 64 and any(c.isdigit() for c in pw)

@pytest.mark.parametrize("pw, expected", [
    ("a" * 6 + "1", False),
    ("a" * 7 + "1", True),
    ("a" * 63 + "1", True),
    ("a" * 64 + "1", False),
    ("abcdefghij", False),
])
def test_password_ok(pw, expected):
    assert password_ok(pw) is expected`},
 {t:'Classe de teste',ve:'Quando há muitos testes do mesmo objeto, você junta todos numa pasta com nome: a classe de teste.',
  l:'Uma classe que começa com `Test` (sem `__init__`) agrupa testes. Cada método `test_...` recebe `self` e é um teste separado: o relatório mostra `TestCart::test_total`. Cada teste começa com um objeto novo, para um não atrapalhar o outro.',
  x:r`class Counter:
    def __init__(self):
        self.n = 0
    def inc(self):
        self.n += 1

class TestCounter:
    def test_starts_at_zero(self):
        assert Counter().n == 0
    def test_inc(self):
        c = Counter()
        c.inc()
        assert c.n == 1`,
  task:'Escreva a classe TestCart com pelo menos 3 testes que peguem os 3 mutantes do carrinho: o total conta a quantidade, adicionar o mesmo item soma a quantidade, e remover item que não está no carrinho dá KeyError.',
  c:r`import pytest

class Cart:
    def __init__(self):
        self.items = {}

    def add(self, name, price, qty=1):
        old = self.items.get(name, (price, 0))[1]
        self.items[name] = (price, old + qty)

    def remove(self, name):
        if name not in self.items:
            raise KeyError(name)
        del self.items[name]

    def total(self):
        return sum(price * qty for price, qty in self.items.values())

# sua classe TestCart aqui
`,ts:[OK(3),TEM('class Test','Tem uma classe de teste'),MT],pre:MUT('Cart','class Cart:\n    def __init__(self):\n        self.items = {}\n    def add(self, name, price, qty=1):\n        old = self.items.get(name, (price, 0))[1]\n        self.items[name] = (price, old + qty)\n    def remove(self, name):\n        if name not in self.items:\n            raise KeyError(name)\n        del self.items[name]\n    def total(self):\n        return sum(price for price, qty in self.items.values())','class Cart:\n    def __init__(self):\n        self.items = {}\n    def add(self, name, price, qty=1):\n        self.items[name] = (price, qty)\n    def remove(self, name):\n        if name not in self.items:\n            raise KeyError(name)\n        del self.items[name]\n    def total(self):\n        return sum(price * qty for price, qty in self.items.values())','class Cart:\n    def __init__(self):\n        self.items = {}\n    def add(self, name, price, qty=1):\n        old = self.items.get(name, (price, 0))[1]\n        self.items[name] = (price, old + qty)\n    def remove(self, name):\n        self.items.pop(name, None)\n    def total(self):\n        return sum(price * qty for price, qty in self.items.values())'),
  h:'test_total_counts_qty: add("pen", 2.5, 2) e total == 5.0\ntest_add_same_item_sums: add("pen", 1) duas vezes, quantidade 2\ntest_remove_missing: with pytest.raises(KeyError): Cart().remove("x")',s:r`import pytest

class Cart:
    def __init__(self):
        self.items = {}

    def add(self, name, price, qty=1):
        old = self.items.get(name, (price, 0))[1]
        self.items[name] = (price, old + qty)

    def remove(self, name):
        if name not in self.items:
            raise KeyError(name)
        del self.items[name]

    def total(self):
        return sum(price * qty for price, qty in self.items.values())

class TestCart:
    def test_total_counts_qty(self):
        c = Cart()
        c.add("pen", 2.5, 2)
        assert c.total() == 5.0

    def test_add_same_item_sums(self):
        c = Cart()
        c.add("pen", 1.0)
        c.add("pen", 1.0)
        assert c.items["pen"][1] == 2

    def test_remove_missing(self):
        with pytest.raises(KeyError):
            Cart().remove("ink")`},
 {t:'Do zero: suíte de parse_money',ve:'Sem esqueleto: você recebe só a função, como no trabalho, e escreve a suíte inteira.',
  l:'parse_money transforma texto de dinheiro brasileiro em número: `"R$ 1.234,56"` vira `1234.56`. Ela tira o "R$", tira o ponto de milhar, troca a vírgula por ponto, recusa valor negativo e dá ValueError para texto que não é dinheiro. Planeje como QA: caminho feliz, milhar, centavos, sem "R$", negativo, lixo.',
  x:r`print("1.234,56".replace(".", "").replace(",", "."))`,
  task:'Escreva os testes de parse_money (do jeito que quiser: funções, classe, parametrize) para pegar os 4 mutantes.',
  c:r`import pytest

def parse_money(text):
    t = text.strip().replace("R$", "").strip()
    if t.startswith("-"):
        raise ValueError("negative value")
    t = t.replace(".", "").replace(",", ".")
    return round(float(t), 2)

# sua suíte de testes aqui
`,ts:[OK(4),MT],pre:MUT('parse_money','def parse_money(text):\n    t = text.strip().strip()\n    if t.startswith("-"):\n        raise ValueError("negative value")\n    t = t.replace(".", "").replace(",", ".")\n    return round(float(t), 2)','def parse_money(text):\n    t = text.strip().replace("R$", "").strip()\n    if t.startswith("-"):\n        raise ValueError("negative value")\n    t = t.replace(",", ".")\n    return round(float(t), 2)','def parse_money(text):\n    t = text.strip().replace("R$", "").strip()\n    if t.startswith("-"):\n        raise ValueError("negative value")\n    t = t.replace(".", "").replace(",", ".")\n    return float(int(float(t)))','def parse_money(text):\n    t = text.strip().replace("R$", "").strip()\n    t = t.replace(".", "").replace(",", ".")\n    return round(float(t), 2)'),
  h:'Casos: parse_money("R$ 1.234,56") == 1234.56; parse_money("0,99") == 0.99; com pytest.raises(ValueError): parse_money("-5,00") e parse_money("abc").',s:r`import pytest

def parse_money(text):
    t = text.strip().replace("R$", "").strip()
    if t.startswith("-"):
        raise ValueError("negative value")
    t = t.replace(".", "").replace(",", ".")
    return round(float(t), 2)

@pytest.mark.parametrize("text, expected", [
    ("R$ 1.234,56", 1234.56),
    ("R$0,99", 0.99),
    ("10,50", 10.5),
    ("1.000.000,00", 1000000.0),
])
def test_parse_money_ok(text, expected):
    assert parse_money(text) == pytest.approx(expected)

@pytest.mark.parametrize("bad", ["-5,00", "R$ -1,00", "abc", ""])
def test_parse_money_rejects(bad):
    with pytest.raises(ValueError):
        parse_money(bad)`},
],PYTEST);

/* ---------------- Capítulo 20: pytest avançado ---------------- */
const ALERTS_MOD=r`
import types as _t2, sys as _s2
_al = _t2.ModuleType("alerts")
def _send_email(to, subject):
    raise RuntimeError("Nada de e-mail de verdade durante os testes! Troque alerts.send_email com monkeypatch.")
_al.send_email = _send_email
_s2.modules["alerts"] = _al
`;
M('p20','Py 20 · Fixtures, mocks e TDD','P20','#3fe0a0','Preparar o terreno com fixtures, trocar peças perigosas por dublês e escrever o teste antes do código.',[
 {t:'Fixture',ve:'Uma fixture é a bancada já arrumada: antes de cada teste, alguém deixa as ferramentas no lugar.',
  l:'`@pytest.fixture` marca uma função que **prepara** algo para os testes. O teste pede a fixture pelo **nome do parâmetro**: `def test_x(cart):` recebe o que a fixture `cart` devolveu. Cada teste ganha uma cópia nova, então um teste não suja o outro.',
  x:r`import pytest

@pytest.fixture
def numbers():
    return [3, 1, 2]

def test_sorted(numbers):
    assert sorted(numbers) == [1, 2, 3]

def test_len(numbers):
    assert len(numbers) == 3`,
  task:'Crie a fixture cart, que devolve um Cart com 2 canetas de 2.5 já adicionadas. Escreva 2 testes que usam a fixture: o total começa em 5.0; depois de adicionar "ink" de 10.0, o total vai para 15.0.',
  c:r`import pytest

class Cart:
    def __init__(self):
        self.items = []
    def add(self, name, price, qty=1):
        self.items.append((name, price, qty))
    def total(self):
        return sum(p * q for _, p, q in self.items)

@pytest.fixture
def cart():
    ___

def test_starts_with_pens(cart):
    ___

def test_add_ink(cart):
    ___
`,ts:[OK(2),TEM('@pytest.fixture','Usa @pytest.fixture'),T('Os testes pedem a fixture cart','sum(1 for n, f in list(globals().items()) if n.startswith("test") and "cart" in __import__("inspect").signature(f).parameters) >= 2'),MT],
  pre:MUT('Cart','class Cart:\n    def __init__(self):\n        self.items = []\n    def add(self, name, price, qty=1):\n        self.items.append((name, price, qty))\n    def total(self):\n        return sum(p for _, p, q in self.items)'),
  h:'Na fixture: c = Cart(); c.add("pen", 2.5, 2); return c',s:r`import pytest

class Cart:
    def __init__(self):
        self.items = []
    def add(self, name, price, qty=1):
        self.items.append((name, price, qty))
    def total(self):
        return sum(p * q for _, p, q in self.items)

@pytest.fixture
def cart():
    c = Cart()
    c.add("pen", 2.5, 2)
    return c

def test_starts_with_pens(cart):
    assert cart.total() == 5.0

def test_add_ink(cart):
    cart.add("ink", 10.0)
    assert cart.total() == 15.0`},
 {t:'tmp_path: arquivos de mentira',ve:'tmp_path é uma pasta descartável: o teste escreve à vontade, e nada do seu computador de verdade é tocado.',
  l:'A fixture pronta `tmp_path` dá uma **pasta temporária nova** para cada teste (um objeto Path). `arquivo = tmp_path / "app.log"` monta o caminho; `arquivo.write_text("...")` escreve. Assim você testa funções que leem arquivos sem depender de arquivos reais.',
  x:r`def test_write(tmp_path):
    f = tmp_path / "note.txt"
    f.write_text("hi")
    assert f.read_text() == "hi"`,
  task:'Teste count_errors com tmp_path: um log com 2 linhas ERROR (uma delas a última linha) e uma INFO dá 2; um arquivo vazio dá 0. Pegue os 2 mutantes.',
  c:r`def count_errors(path):
    with open(path) as f:
        return sum(1 for line in f if "ERROR" in line)

# seus testes aqui (use tmp_path)
`,ts:[OK(2),TEM('tmp_path','Usa tmp_path'),MT],pre:MUT('count_errors','def count_errors(path):\n    with open(path) as f:\n        return sum(1 for line in f)','def count_errors(path):\n    with open(path) as f:\n        lines = f.read().split("\\n")\n    return sum(1 for line in lines[:-1] if "ERROR" in line)'),
  h:'f = tmp_path / "app.log"; f.write_text("ERROR a\\nINFO b\\nERROR c"); assert count_errors(f) == 2',s:r`def count_errors(path):
    with open(path) as f:
        return sum(1 for line in f if "ERROR" in line)

def test_two_errors(tmp_path):
    f = tmp_path / "app.log"
    f.write_text("ERROR disk\nINFO ok\nERROR db")
    assert count_errors(f) == 2

def test_empty_file(tmp_path):
    f = tmp_path / "empty.log"
    f.write_text("")
    assert count_errors(f) == 0`},
 {t:'Fixture com yield: arrumar e limpar',ve:'É o restaurante: antes do cliente, a mesa é posta; depois que ele sai, a mesa é limpa. O yield é a hora do cliente.',
  l:'Uma fixture pode usar `yield` em vez de return: o que vem **antes** do yield prepara, o valor do yield vai para o teste, e o que vem **depois** roda quando o teste acaba, **mesmo se ele falhar**. É o lugar de apagar arquivos, fechar conexões e desfazer mudanças.',
  x:r`import pytest

@pytest.fixture
def resource():
    print("  arrumando")
    yield "pronto"
    print("  limpando")

def test_uses(resource):
    assert resource == "pronto"`,
  task:'Complete a fixture notes_file: crie o arquivo "notes_test.txt" vazio, entregue o nome com yield e apague o arquivo depois (os.remove). Escreva um teste que usa save_note e confere o conteúdo.',
  c:r`import os, pytest

def save_note(path, text):
    with open(path, "a") as f:
        f.write(text + "\n")

@pytest.fixture
def notes_file():
    open("notes_test.txt", "w").close()
    ___
    ___

def test_save_note(notes_file):
    ___
`,ts:[OK(1),TEM('yield','A fixture usa yield'),T('O arquivo foi apagado no fim','_pt() and not __import__("os").path.exists("notes_test.txt")'),MT],pre:MUT('save_note','def save_note(path, text):\n    with open(path, "a") as f:\n        f.write(text)','def save_note(path, text):\n    pass'),
  h:'yield "notes_test.txt" e depois os.remove("notes_test.txt"). No teste: save_note(notes_file, "oi"); assert open(notes_file).read() == "oi\\n"',s:r`import os, pytest

def save_note(path, text):
    with open(path, "a") as f:
        f.write(text + "\n")

@pytest.fixture
def notes_file():
    open("notes_test.txt", "w").close()
    yield "notes_test.txt"
    os.remove("notes_test.txt")

def test_save_note(notes_file):
    save_note(notes_file, "check firewall")
    assert open(notes_file).read() == "check firewall\n"`},
 {t:'monkeypatch: dublê do sorteio',ve:'Como testar algo aleatório? Você troca o dado por um dublê que sempre tira 42, só durante o teste.',
  l:'A fixture `monkeypatch` troca uma peça por outra **só durante o teste** e desfaz sozinha no fim. `monkeypatch.setattr(modulo, "nome", substituto)`. Com o sorteio trocado por algo previsível, o teste sempre dá o mesmo resultado.',
  x:r`import random

def roll():
    return random.randint(1, 6)

def test_roll(monkeypatch):
    monkeypatch.setattr(random, "randint", lambda a, b: 6)
    assert roll() == 6`,
  task:'make_otp gera um código de 6 dígitos com secrets.randbelow. Escreva um teste que troca secrets.randbelow por um dublê que devolve 42 e confere que o código é "000042".',
  c:r`import secrets

def make_otp():
    return str(secrets.randbelow(1_000_000)).zfill(6)

# seu teste aqui (peça a fixture monkeypatch)
`,ts:[OK(1),TEM('monkeypatch.setattr','Usa monkeypatch.setattr'),T('O secrets de verdade voltou no fim','_pt() and __import__("secrets").randbelow.__name__ == "randbelow"'),MT],pre:MUT('make_otp','import secrets\ndef make_otp():\n    return str(secrets.randbelow(1_000_000))'),
  h:'def test_otp(monkeypatch):\n    monkeypatch.setattr(secrets, "randbelow", lambda n: 42)\n    assert make_otp() == "000042"',s:r`import secrets

def make_otp():
    return str(secrets.randbelow(1_000_000)).zfill(6)

def test_otp_has_six_digits(monkeypatch):
    monkeypatch.setattr(secrets, "randbelow", lambda n: 42)
    assert make_otp() == "000042"`},
 {t:'Dublê de e-mail',pre:PYTEST+ALERTS_MOD+'\n_MUT = ("check_login", '+J(['import alerts\ndef check_login(user, score):\n    if score > 90:\n        alerts.send_email("soc@aurora.dev", "ALERT " + user)\n        return "blocked"\n    return "ok"','import alerts\ndef check_login(user, score):\n    if score >= 90:\n        return "blocked"\n    return "ok"','import alerts\ndef check_login(user, score):\n    if score >= 90:\n        alerts.send_email("soc@aurora.dev", "ALERT")\n        return "blocked"\n    return "ok"'])+')\n',
  ve:'O teste não pode mandar e-mail de verdade para o time de segurança. Você põe um dublê que só anota o que teria sido enviado.',
  l:'Um **mock** (dublê) substitui uma peça perigosa ou lenta (e-mail, banco, internet) e **anota as chamadas**, para o teste conferir. Crie uma lista vazia e uma função falsa que guarda os argumentos nela. Troque com `monkeypatch.setattr(alerts, "send_email", fake)`. Aqui o módulo `alerts` já existe e o send_email de verdade dá erro de propósito.',
  x:r`sent = []
def fake(to, subject):
    sent.append((to, subject))

fake("a@b.c", "hi")
print(sent)`,
  task:'Teste check_login: com score 95, devolve "blocked" e manda UM e-mail para soc@aurora.dev com o assunto "ALERT bob"; com score 50, devolve "ok" e não manda nada. Pegue os 3 mutantes (inclusive o do limite 90).',
  c:r`import alerts

def check_login(user, score):
    if score >= 90:
        alerts.send_email("soc@aurora.dev", "ALERT " + user)
        return "blocked"
    return "ok"

# seus testes aqui
`,ts:[OK(2),TEM('monkeypatch','Usa monkeypatch'),MT],
  h:'def test_blocks(monkeypatch):\n    sent = []\n    monkeypatch.setattr(alerts, "send_email", lambda to, s: sent.append((to, s)))\n    assert check_login("bob", 95) == "blocked"\n    assert sent == [("soc@aurora.dev", "ALERT bob")]\nTeste também o 90!',s:r`import alerts

def check_login(user, score):
    if score >= 90:
        alerts.send_email("soc@aurora.dev", "ALERT " + user)
        return "blocked"
    return "ok"

def fake_mail(monkeypatch):
    sent = []
    monkeypatch.setattr(alerts, "send_email", lambda to, subject: sent.append((to, subject)))
    return sent

def test_high_score_blocks_and_alerts(monkeypatch):
    sent = fake_mail(monkeypatch)
    assert check_login("bob", 95) == "blocked"
    assert sent == [("soc@aurora.dev", "ALERT bob")]

def test_90_is_blocked(monkeypatch):
    sent = fake_mail(monkeypatch)
    assert check_login("eve", 90) == "blocked"
    assert len(sent) == 1

def test_low_score_ok(monkeypatch):
    sent = fake_mail(monkeypatch)
    assert check_login("ana", 50) == "ok"
    assert sent == []`},
 {t:'TDD: o teste vem primeiro',pre:MUT('slugify','import re\ndef slugify(title):\n    return re.sub(r"[^a-z0-9]+", "-", title.lower())','import re\ndef slugify(title):\n    return re.sub(r"[^a-z0-9]+", "-", title).strip("-")','def slugify(title):\n    return title.strip().lower().replace(" ", "-")'),
  ve:'TDD é desenhar o alvo antes de atirar: primeiro o teste diz o que é acertar, depois você escreve o código até acertar.',
  l:'**TDD** (Test-Driven Development) tem 3 passos que se repetem: **vermelho** (escreva um teste para algo que ainda não existe; ele falha), **verde** (escreva o código mais simples que faz passar), **refatorar** (melhore o código com os testes de guarda).\n\nRegra do slugify (transforma título em pedaço de URL): tudo minúsculo; cada sequência de caracteres que não é letra ou dígito (a-z, 0-9) vira um único "-"; sem "-" no começo nem no fim.',
  x:r`import re
print(re.sub(r"[^a-z0-9]+", "-", "hello,  world!"))`,
  task:'Primeiro escreva pelo menos 3 testes para slugify (ex.: "Hello World" vira "hello-world"; "  SQL Injection 101!! " vira "sql-injection-101"). Depois escreva a função até tudo passar.',
  c:r`import re

# 1) VERMELHO: escreva os testes primeiro

# 2) VERDE: depois escreva a função slugify(title)
`,ts:[OK(3),T('slugify segue a regra','slugify("Hello World") == "hello-world" and slugify("  SQL Injection 101!! ") == "sql-injection-101" and slugify("a--b__c") == "a-b-c" and slugify("XSS & CSRF: guia") == "xss-csrf-guia"'),MT],
  h:'def slugify(title):\n    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")',s:r`import re

def test_spaces_become_dash():
    assert slugify("Hello World") == "hello-world"

def test_trims_symbols_at_ends():
    assert slugify("  SQL Injection 101!! ") == "sql-injection-101"

def test_mixed_case_and_symbols():
    assert slugify("XSS & CSRF: Guia") == "xss-csrf-guia"

def slugify(title):
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")`},
 {t:'Testes de segurança: path traversal',ve:'O atacante manda "../../etc/passwd" no nome do arquivo para escapar da pasta. Seu teste faz o papel do atacante.',
  l:'**Path traversal**: com `../` o atacante sobe de pasta e lê ou grava onde não devia. A defesa de safe_name é uma lista branca (só letras, dígitos, `_`, `.` e `-`) e recusa "." e "..". Teste de segurança bom ataca de vários jeitos: com barra, com `..`, vazio, e também confere que nomes normais continuam funcionando.',
  x:r`import re
print(re.fullmatch(r"[\w.-]+", "report.pdf") is not None)
print(re.fullmatch(r"[\w.-]+", "../etc/passwd") is not None)`,
  task:'Escreva testes que ataquem safe_name e peguem os 3 mutantes. Use parametrize para a lista de ataques.',
  c:r`import re, pytest

def safe_name(name):
    if not re.fullmatch(r"[\w.-]+", name) or name in (".", ".."):
        raise ValueError("unsafe file name")
    return "uploads/" + name

# seus testes aqui
`,ts:[OK(4),TEM('parametrize','Usa parametrize'),MT],pre:MUT('safe_name','import re\ndef safe_name(name):\n    if not re.fullmatch(r"[\\w./-]+", name) or name in (".", ".."):\n        raise ValueError("unsafe file name")\n    return "uploads/" + name','import re\ndef safe_name(name):\n    if not re.fullmatch(r"[\\w.-]+", name):\n        raise ValueError("unsafe file name")\n    return "uploads/" + name','import re\ndef safe_name(name):\n    if not re.match(r"[\\w.-]*", name) or name in (".", ".."):\n        raise ValueError("unsafe file name")\n    return "uploads/" + name'),
  h:'@pytest.mark.parametrize("bad", ["../etc/passwd", "..", "a/b", "", "..\\\\win.ini"])\ndef test_blocks(bad):\n    with pytest.raises(ValueError):\n        safe_name(bad)\nE um teste para "report.pdf".',s:r`import re, pytest

def safe_name(name):
    if not re.fullmatch(r"[\w.-]+", name) or name in (".", ".."):
        raise ValueError("unsafe file name")
    return "uploads/" + name

@pytest.mark.parametrize("bad", ["../etc/passwd", "..", ".", "a/b", "", "..\\win.ini"])
def test_blocks_attacks(bad):
    with pytest.raises(ValueError):
        safe_name(bad)

def test_normal_name_works():
    assert safe_name("report-2026.pdf") == "uploads/report-2026.pdf"`},
 {t:'Teste de regressão',pre:MUT('average_response','def average_response(times):\n    return sum(times) / len(times)','def average_response(times):\n    if not times:\n        return 0.0\n    return sum(times) / (len(times) + 1)'),
  ve:'Um cliente achou um bug. Antes de consertar, você grava o bug num teste: assim ele nunca mais volta escondido.',
  l:'**Bug report #142**: "O painel quebra quando um servidor ainda não tem medições. `average_response([])` dá ZeroDivisionError; o esperado é 0.0." Um **teste de regressão** reproduz exatamente o bug relatado. Ele falha agora, passa depois do conserto e fica para sempre na suíte.',
  x:r`def average_response(times):
    return sum(times) / len(times)

print(average_response([100, 200]))
# print(average_response([]))   # o bug`,
  task:'Escreva test_empty_list_returns_zero (reproduz o bug #142) e um teste do caso normal. Depois conserte average_response.',
  c:r`def average_response(times):
    return sum(times) / len(times)

# seus testes aqui
`,ts:[OK(2),T('O bug foi consertado','average_response([]) == 0.0 and average_response([100, 200, 300]) == 200'),T('Tem o teste test_empty_list_returns_zero','"test_empty_list_returns_zero" in globals()'),MT],
  h:'if not times: return 0.0',s:r`def average_response(times):
    if not times:
        return 0.0
    return sum(times) / len(times)

def test_empty_list_returns_zero():
    assert average_response([]) == 0.0

def test_average_of_three():
    assert average_response([100, 200, 300]) == 200`},
 {t:'Do zero: TDD do limitador',pre:MUT('RateLimiter','class RateLimiter:\n    def __init__(self, limit):\n        self.limit = limit\n        self.hits = {}\n    def allow(self, ip):\n        self.hits[ip] = self.hits.get(ip, 0) + 1\n        return self.hits[ip] <= self.limit + 1\n    def reset(self, ip):\n        self.hits.pop(ip, None)','class RateLimiter:\n    def __init__(self, limit):\n        self.limit = limit\n        self.n = 0\n    def allow(self, ip):\n        self.n += 1\n        return self.n <= self.limit\n    def reset(self, ip):\n        self.n = 0','class RateLimiter:\n    def __init__(self, limit):\n        self.limit = limit\n        self.hits = {}\n    def allow(self, ip):\n        self.hits[ip] = self.hits.get(ip, 0) + 1\n        return self.hits[ip] <= self.limit\n    def reset(self, ip):\n        pass'),
  ve:'Página em branco, do jeito TDD: testes primeiro, classe depois. É assim que se protege um login contra força bruta.',
  l:'Um **rate limiter** (limitador) segura a força bruta: cada IP pode tentar só `limit` vezes. `RateLimiter(3)` cria um limitador; `allow(ip)` devolve True nas 3 primeiras tentativas daquele IP e False depois; cada IP tem a sua própria conta; `reset(ip)` zera a conta daquele IP (por exemplo, depois de um login certo).',
  x:r`hits = {}
hits["1.2.3.4"] = hits.get("1.2.3.4", 0) + 1
print(hits)`,
  task:'Escreva os testes (pelo menos 4) e a classe RateLimiter. Seus testes precisam pegar os 3 mutantes, e a sua classe precisa seguir a regra.',
  c:'',ts:[OK(4),T('A classe segue a regra','(lambda rl: [rl.allow("a") for _ in range(4)] == [True, True, True, False] and rl.allow("b") is True and (rl.reset("a") or rl.allow("a")) is True)(RateLimiter(3))'),T('limit 1 também funciona','(lambda rl: (rl.allow("x"), rl.allow("x")) == (True, False))(RateLimiter(1))'),MT],
  h:'Testes: as 3 primeiras passam e a 4ª não; IPs diferentes não se misturam; reset libera de novo. Classe: um dicionário ip -> tentativas.',s:r`class RateLimiter:
    def __init__(self, limit):
        self.limit = limit
        self.hits = {}

    def allow(self, ip):
        self.hits[ip] = self.hits.get(ip, 0) + 1
        return self.hits[ip] <= self.limit

    def reset(self, ip):
        self.hits.pop(ip, None)

def test_allows_up_to_limit():
    rl = RateLimiter(3)
    assert [rl.allow("1.1.1.1") for _ in range(3)] == [True, True, True]

def test_blocks_after_limit():
    rl = RateLimiter(3)
    for _ in range(3):
        rl.allow("1.1.1.1")
    assert rl.allow("1.1.1.1") is False

def test_ips_are_separate():
    rl = RateLimiter(1)
    rl.allow("1.1.1.1")
    assert rl.allow("2.2.2.2") is True

def test_reset_unblocks():
    rl = RateLimiter(1)
    rl.allow("1.1.1.1")
    rl.reset("1.1.1.1")
    assert rl.allow("1.1.1.1") is True`},
],PYTEST);

/* ---------------- Capítulo 21: APIs com requests ---------------- */
const API='https://api.aurora.dev';
const CALLS='__import__("requests")._calls';
M('p21','Py 21 · APIs com requests','P21','#ffd166','Conversar com servidores: buscar dados, mandar relatórios, lidar com erro, demora e limite, e testar sem internet.',[
 {t:'Primeiro GET',ve:'Uma API é o balcão de um restaurante: você faz o pedido (request) e recebe o prato (response), com um número dizendo se deu certo.',
  l:'`requests.get(url)` pede algo ao servidor e devolve uma **resposta**. `r.status_code` é o número do resultado (200 = deu certo) e `r.json()` transforma o corpo em dicionário ou lista do Python.\n\nNo Arcade não há internet: existe só uma API simulada, `https://api.aurora.dev`. No seu computador, depois de `pip install requests`, o código é igualzinho com APIs reais.',
  x:r`import requests
r = requests.get("https://api.aurora.dev/status")
print(r.status_code)
print(r.json())`,
  task:'Complete: busque /status, guarde o código em code e a versão do serviço (campo "version" do JSON) em version.',
  c:r`import requests

r = requests.get("https://api.aurora.dev/___")
code = ___
version = ___
print(code, version)
`,ts:[O('200 2.4'),T('code e version vêm da resposta',CALLS+' and code == 200 and version == "2.4"')],
  h:'code = r.status_code; version = r.json()["version"]',s:r`import requests

r = requests.get("https://api.aurora.dev/status")
code = r.status_code
version = r.json()["version"]
print(code, version)`},
 {t:'Parâmetros na URL',ve:'Parâmetros são os detalhes do pedido: "uma pizza, tamanho grande, sem cebola".',
  l:'Filtros vão na URL depois do `?`: `/cves?severity=critical`. Em vez de montar o texto na mão, passe um dicionário em `params=`: o requests monta e codifica a URL certinho (inclusive espaços e acentos). `r.url` mostra a URL final.',
  x:r`import requests
r = requests.get("https://api.aurora.dev/cves", params={"product": "struts"})
print(r.url)
for c in r.json():
    print(c["id"], c["cvss"])`,
  task:'Escreva critical_ids(): busca /cves só com severity "critical" (usando params=) e devolve a lista de ids. Mostre quantos são.',
  c:r`import requests

def critical_ids():
    # seu código aqui
    pass

print(len(critical_ids()))
`,ts:[O('5'),T('Devolve os ids certos','critical_ids() == ["CVE-2021-44228", "CVE-2017-5638", "CVE-2022-22965", "CVE-2020-1472", "CVE-2019-0708"]'),T('Usa params= (o servidor recebe o filtro)',CALLS+'[-1]["params"] == {"severity": "critical"}'),TEM('params=','Usa params=')],
  h:'r = requests.get("https://api.aurora.dev/cves", params={"severity": "critical"}); return [c["id"] for c in r.json()]',s:r`import requests

def critical_ids():
    r = requests.get("https://api.aurora.dev/cves", params={"severity": "critical"})
    return [c["id"] for c in r.json()]

print(len(critical_ids()))`},
 {t:'Chave de API sem vazar',ve:'A chave de API é o crachá. Crachá não fica colado na porta (no código): fica no bolso (variável de ambiente).',
  l:'Muitas APIs pedem uma chave num **cabeçalho**: `headers={"X-API-Key": chave}`. Sem chave, o servidor responde **401** (não autorizado).\n\nSegurança: **nunca** escreva a chave no código, porque ela vai parar no GitHub e robôs varrem o GitHub atrás de chaves. Leia de uma **variável de ambiente**: `os.environ["AURORA_KEY"]`. Aqui ela já está definida.',
  x:r`import os, requests
r = requests.get("https://api.aurora.dev/ips/8.8.8.8")
print(r.status_code, r.json())
r = requests.get("https://api.aurora.dev/ips/8.8.8.8", headers={"X-API-Key": os.environ["AURORA_KEY"]})
print(r.status_code, r.json())`,
  task:'Escreva ip_score(ip): busca /ips/<ip> com a chave lida de os.environ["AURORA_KEY"] no cabeçalho X-API-Key e devolve o campo score.',
  c:r`import os, requests

def ip_score(ip):
    # seu código aqui
    pass

print(ip_score("185.220.101.4"))
`,ts:[O('97'),T('Funciona com outro IP','ip_score("8.8.8.8") == 0'),T('Manda a chave no cabeçalho',CALLS+'[-1]["headers"].get("X-API-Key") == "demo-123"'),SEM('demo-123','A chave não está escrita no código'),TEM('os.environ','Lê de os.environ')],
  h:'headers = {"X-API-Key": os.environ["AURORA_KEY"]}; r = requests.get(f"https://api.aurora.dev/ips/{ip}", headers=headers); return r.json()["score"]',s:r`import os, requests

def ip_score(ip):
    headers = {"X-API-Key": os.environ["AURORA_KEY"]}
    r = requests.get(f"https://api.aurora.dev/ips/{ip}", headers=headers)
    return r.json()["score"]

print(ip_score("185.220.101.4"))`},
 {t:'Códigos de status',ve:'200 é "aqui está", 404 é "não temos esse prato", 401 é "você não pode pedir isso", 500 é "a cozinha pegou fogo".',
  l:'Famílias de status: **2xx** deu certo, **4xx** o erro foi do pedido (404 não existe, 401 sem permissão, 400 pedido mal feito, 429 calma aí), **5xx** o erro foi do servidor. `r.ok` é True para sucesso. `r.raise_for_status()` levanta `requests.HTTPError` se for 4xx ou 5xx: ótimo para não seguir em frente com uma resposta de erro sem perceber.',
  x:r`import requests
r = requests.get("https://api.aurora.dev/nada")
print(r.status_code, r.ok)
try:
    r.raise_for_status()
except requests.HTTPError as e:
    print("erro:", e)`,
  task:'Escreva lookup(ip): devolve o dicionário do IP; se o servidor disser 404, devolve None; qualquer outro erro deve subir (use raise_for_status).',
  c:r`import os, requests
KEY = {"X-API-Key": os.environ["AURORA_KEY"]}

def lookup(ip):
    r = requests.get(f"https://api.aurora.dev/ips/{ip}", headers=KEY)
    # seu código aqui
`,ts:[T('IP conhecido devolve o dicionário','lookup("45.83.64.1")["tags"] == ["scanner"]'),T('IP desconhecido (404) devolve None','lookup("1.2.3.4") is None'),T('Erro 401 sobe como HTTPError','KEY["X-API-Key"] = "errada"\ntry:\n    lookup("8.8.8.8")\n    _e = False\nexcept __import__("requests").HTTPError:\n    _e = True\nKEY["X-API-Key"] = "demo-123"\n_e'),TEM('raise_for_status','Usa raise_for_status')],
  h:'if r.status_code == 404: return None\nr.raise_for_status()\nreturn r.json()',s:r`import os, requests
KEY = {"X-API-Key": os.environ["AURORA_KEY"]}

def lookup(ip):
    r = requests.get(f"https://api.aurora.dev/ips/{ip}", headers=KEY)
    if r.status_code == 404:
        return None
    r.raise_for_status()
    return r.json()

print(lookup("45.83.64.1"))`},
 {t:'timeout: não espere para sempre',ve:'Ligar para um lugar e ficar na espera para sempre trava o seu dia. timeout é dizer: "se não atenderem em 5 segundos, desligo".',
  l:'Sem `timeout=`, o requests pode esperar **para sempre** um servidor que não responde, e o seu programa trava. Sempre passe `timeout=5` (segundos). Se estourar, vem `requests.Timeout`, que você trata com try/except. Ferramentas de análise de código (como o Bandit) acusam requests sem timeout como problema de segurança.',
  x:r`import requests
try:
    requests.get("https://api.aurora.dev/slow", timeout=2)
except requests.Timeout:
    print("desisti de esperar")`,
  task:'Escreva fetch(path): faz GET em https://api.aurora.dev + path com timeout=5; se der Timeout, devolve "timeout"; senão devolve o JSON. Teste com /slow e /status.',
  c:r`import requests

def fetch(path):
    # seu código aqui
    pass

print(fetch("/slow"))
print(fetch("/status")["status"])
`,ts:[O('timeout\nonline'),T('Todas as chamadas têm timeout',CALLS+' and all(c["timeout"] for c in '+CALLS+')'),TEM('except requests.Timeout','Trata requests.Timeout')],
  h:'try:\n    r = requests.get("https://api.aurora.dev" + path, timeout=5)\n    return r.json()\nexcept requests.Timeout:\n    return "timeout"',s:r`import requests

def fetch(path):
    try:
        r = requests.get("https://api.aurora.dev" + path, timeout=5)
        return r.json()
    except requests.Timeout:
        return "timeout"

print(fetch("/slow"))
print(fetch("/status")["status"])`},
 {t:'Tentar de novo (retry)',ve:'Se a linha deu ocupado, você liga de novo, mas não infinitas vezes: tenta umas 3 e depois desiste e avisa.',
  l:'Erros **5xx** muitas vezes são passageiros (servidor sobrecarregado). Um padrão comum é **retry**: tentar de novo algumas vezes. Erros 4xx não melhoram tentando de novo, então não repita. O endpoint `/flaky` falha 2 vezes com 503 e depois responde.',
  x:r`for attempt in range(1, 4):
    print("tentativa", attempt)`,
  task:'Escreva get_with_retry(url, tries): tenta até tries vezes enquanto a resposta for 5xx; devolve o JSON da primeira resposta boa; se todas falharem, levanta RuntimeError("gave up"). Sempre com timeout.',
  c:r`import requests

def get_with_retry(url, tries):
    # seu código aqui
    pass

print(get_with_retry("https://api.aurora.dev/flaky", 3))
`,ts:[T('Com 3 tentativas consegue','get_with_retry is not None and '+CALLS+' and len([c for c in '+CALLS+' if c["path"] == "/flaky"]) == 3 and "attempt" in _out'),T('Com poucas tentativas desiste com RuntimeError','__import__("requests")._ST["flaky"] = 0\ntry:\n    get_with_retry("https://api.aurora.dev/flaky", 2)\n    _g = False\nexcept RuntimeError:\n    _g = True\n_g'),T('Não repete erro 4xx',CALLS+'.clear()\ntry:\n    get_with_retry("https://api.aurora.dev/nada", 3)\nexcept Exception:\n    pass\nlen('+CALLS+') == 1'),T('Usa timeout',CALLS+' and all(c["timeout"] for c in '+CALLS+')')],
  h:'for _ in range(tries):\n    r = requests.get(url, timeout=5)\n    if r.status_code < 500:\n        r.raise_for_status()\n        return r.json()\nraise RuntimeError("gave up")',s:r`import requests

def get_with_retry(url, tries):
    for _ in range(tries):
        r = requests.get(url, timeout=5)
        if r.status_code < 500:
            r.raise_for_status()
            return r.json()
    raise RuntimeError("gave up")

print(get_with_retry("https://api.aurora.dev/flaky", 3))`},
 {t:'429: o servidor pede calma',ve:'O 429 é o atendente dizendo "volte em 1 minuto". Quem é educado espera o tempo pedido antes de chamar de novo.',
  l:'APIs limitam quantos pedidos você faz por minuto (**rate limit**). Passou do limite, vem **429 Too Many Requests**, muitas vezes com o cabeçalho `Retry-After` dizendo quantos segundos esperar. `r.headers["Retry-After"]` lê o cabeçalho (é texto: converta com int). `time.sleep(segundos)` espera.',
  x:r`import requests
r = requests.get("https://api.aurora.dev/limited", timeout=5)
print(r.status_code, r.headers.get("Retry-After"))`,
  task:'Escreva polite_get(url): faz o GET; se vier 429, espera os segundos do Retry-After e tenta UMA vez de novo; devolve o JSON. Use timeout.',
  c:r`import requests, time

def polite_get(url):
    # seu código aqui
    pass

print(polite_get("https://api.aurora.dev/limited"))
`,ts:[O("{'status': 'ok'}"),T('Fez 2 pedidos (o primeiro levou 429)','len([c for c in '+CALLS+' if c["path"] == "/limited"]) == 2'),TEM('Retry-After','Lê o Retry-After'),TEM('sleep','Espera com time.sleep'),T('Usa timeout','all(c["timeout"] for c in '+CALLS+')')],
  h:'r = requests.get(url, timeout=5)\nif r.status_code == 429:\n    time.sleep(int(r.headers["Retry-After"]))\n    r = requests.get(url, timeout=5)\nreturn r.json()',s:r`import requests, time

def polite_get(url):
    r = requests.get(url, timeout=5)
    if r.status_code == 429:
        time.sleep(int(r.headers["Retry-After"]))
        r = requests.get(url, timeout=5)
    return r.json()

print(polite_get("https://api.aurora.dev/limited"))`},
 {t:'Paginação',ve:'O servidor não manda o catálogo inteiro de uma vez: manda página por página, e cada página diz se tem próxima.',
  l:'Listas grandes vêm em **páginas**. Em `/alerts?page=1`, a resposta traz `items` (os alertas daquela página) e `next` (o número da próxima página, ou `None` quando acabou). O padrão é um `while`: pede a página, junta os itens, vai para `next` até ser None. Um **gerador** combina muito bem aqui!',
  x:r`import requests
r = requests.get("https://api.aurora.dev/alerts", params={"page": 1}, timeout=5)
print(r.json())`,
  task:'Escreva o gerador all_alerts(), que entrega todos os alertas de todas as páginas, e critical_msgs(), que devolve a lista de msg dos alertas "critical".',
  c:r`import requests

def all_alerts():
    page = 1
    # seu código aqui (while, yield from, next)

def critical_msgs():
    # seu código aqui
    pass

print(critical_msgs())
`,ts:[O("['ransomware note found', 'admin created at 3am']"),T('all_alerts entrega os 8 alertas','[a["id"] for a in all_alerts()] == [1, 2, 3, 4, 5, 6, 7, 8]'),T('Para quando next é None (não pede página a mais)',CALLS+'.clear() is None and len(list(all_alerts())) == 8 and len('+CALLS+') == 3'),T('all_alerts é um gerador','__import__("inspect").isgeneratorfunction(all_alerts)')],
  h:'while page is not None:\n    data = requests.get(URL, params={"page": page}, timeout=5).json()\n    yield from data["items"]\n    page = data["next"]',s:r`import requests

def all_alerts():
    page = 1
    while page is not None:
        r = requests.get("https://api.aurora.dev/alerts", params={"page": page}, timeout=5)
        data = r.json()
        yield from data["items"]
        page = data["next"]

def critical_msgs():
    return [a["msg"] for a in all_alerts() if a["level"] == "critical"]

print(critical_msgs())`},
 {t:'POST: mandando dados',ve:'GET é pedir algo do cardápio. POST é entregar um formulário preenchido para o servidor guardar.',
  l:'`requests.post(url, json=dados)` manda um dicionário como JSON. Quando o servidor cria algo, responde **201 Created** com o que criou. Se faltou campo, **400 Bad Request** com uma mensagem de erro no JSON. O endpoint `/reports` recebe denúncias de IP e precisa da chave.',
  x:r`import os, requests
r = requests.post("https://api.aurora.dev/reports", json={"ip": "1.2.3.4"},
                  headers={"X-API-Key": os.environ["AURORA_KEY"]}, timeout=5)
print(r.status_code, r.json())`,
  task:'Escreva report(ip, reason): manda o POST com ip e reason (com a chave e timeout) e devolve o id criado; se o servidor responder 400, levante ValueError com a mensagem de erro dele.',
  c:r`import os, requests
HEADERS = {"X-API-Key": os.environ["AURORA_KEY"]}

def report(ip, reason):
    # seu código aqui
    pass

print(report("185.220.101.4", "ssh brute force"))
`,ts:[T('Devolve um id R-...','report("45.83.64.1", "port scan").startswith("R-")'),T('Manda ip e reason como JSON',CALLS+'[-1]["json"] == {"ip": "45.83.64.1", "reason": "port scan"} and '+CALLS+'[-1]["method"] == "POST"'),T('400 vira ValueError com a mensagem','try:\n    report("1.1.1.1", "")\n    _v = ""\nexcept ValueError as e:\n    _v = str(e)\n"required" in _v'),T('Usa timeout','all(c["timeout"] for c in '+CALLS+')')],
  h:'r = requests.post(URL, json={"ip": ip, "reason": reason}, headers=HEADERS, timeout=5)\nif r.status_code == 400: raise ValueError(r.json()["error"])\nr.raise_for_status()\nreturn r.json()["id"]',s:r`import os, requests
HEADERS = {"X-API-Key": os.environ["AURORA_KEY"]}

def report(ip, reason):
    r = requests.post("https://api.aurora.dev/reports", json={"ip": ip, "reason": reason},
                      headers=HEADERS, timeout=5)
    if r.status_code == 400:
        raise ValueError(r.json()["error"])
    r.raise_for_status()
    return r.json()["id"]

print(report("185.220.101.4", "ssh brute force"))`},
 {t:'Testando API sem internet',pre:REQ+PYTEST+'\n_MUT = ("is_dangerous", '+J(['import requests\ndef is_dangerous(ip):\n    r = requests.get("https://api.aurora.dev/ips/" + ip, timeout=5)\n    return r.json()["score"] > 80','import requests\ndef is_dangerous(ip):\n    r = requests.get("https://api.aurora.dev/ips/" + ip, timeout=5)\n    if r.status_code == 404:\n        return True\n    return r.json()["score"] >= 80','import requests\ndef is_dangerous(ip):\n    return True'])+')\n',
  ve:'Teste que depende da internet quebra quando a internet cai. Você troca o requests.get por um dublê que responde o que você quiser.',
  l:'Em testes, troque `requests.get` com `monkeypatch.setattr(requests, "get", fake)`. O dublê é uma função que devolve um objeto com o que o código usa (`status_code` e `json()`). Assim você testa respostas raras (404, score no limite) sem depender do servidor. Abaixo, `FakeResponse` já está pronta para você usar.',
  x:r`class FakeResponse:
    def __init__(self, status, data):
        self.status_code = status
        self._data = data
    def json(self):
        return self._data

fake = lambda url, **kw: FakeResponse(200, {"score": 99})
print(fake("qualquer").json())`,
  task:'Teste is_dangerous trocando requests.get por dublês: score 80 é perigoso, score 79 não é, e IP desconhecido (404) não é. Pegue os 3 mutantes.',
  c:r`import requests

def is_dangerous(ip):
    r = requests.get("https://api.aurora.dev/ips/" + ip, timeout=5)
    if r.status_code == 404:
        return False
    return r.json()["score"] >= 80

class FakeResponse:
    def __init__(self, status, data):
        self.status_code = status
        self._data = data
    def json(self):
        return self._data

# seus testes aqui (use monkeypatch)
`,ts:[OK(3),TEM('monkeypatch.setattr(requests','Troca requests.get com monkeypatch'),T('requests.get voltou ao normal no fim','_pt() and __import__("requests").get("https://api.aurora.dev/status").status_code == 200'),MT],
  h:'def test_80_is_dangerous(monkeypatch):\n    monkeypatch.setattr(requests, "get", lambda url, **kw: FakeResponse(200, {"score": 80}))\n    assert is_dangerous("1.1.1.1") is True',s:r`import requests, pytest

def is_dangerous(ip):
    r = requests.get("https://api.aurora.dev/ips/" + ip, timeout=5)
    if r.status_code == 404:
        return False
    return r.json()["score"] >= 80

class FakeResponse:
    def __init__(self, status, data):
        self.status_code = status
        self._data = data
    def json(self):
        return self._data

@pytest.mark.parametrize("status, data, expected", [
    (200, {"score": 80}, True),
    (200, {"score": 79}, False),
    (404, {"error": "ip not found"}, False),
])
def test_is_dangerous(monkeypatch, status, data, expected):
    monkeypatch.setattr(requests, "get", lambda url, **kw: FakeResponse(status, data))
    assert is_dangerous("1.2.3.4") is expected`},
 {t:'Do zero: triagem de ameaças',ve:'Último desafio do capítulo, sem esqueleto: um script de verdade de analista de SOC, que junta tudo o que você viu.',
  l:'O SOC recebeu uma lista de IPs suspeitos. Seu script precisa: consultar cada IP em `/ips/<ip>` (chave de `os.environ["AURORA_KEY"]`, timeout); pular IP desconhecido (404); separar os de score **80 ou mais**; mandar um POST em `/reports` para cada um deles, com reason "auto-triage score N" (N é o score); e devolver a lista de pares (ip, id_do_relatorio), do score maior para o menor.',
  x:r`pairs = [("a", 50), ("b", 90)]
print(sorted(pairs, key=lambda p: p[1], reverse=True))`,
  task:'Escreva triage(ips) seguindo o pedido do SOC.',
  c:'',ts:[T('Devolve os 2 perigosos, do maior score para o menor','[ip for ip, _ in triage(["8.8.8.8", "45.83.64.1", "9.9.9.9", "185.220.101.4", "203.0.113.9"])] == ["185.220.101.4", "45.83.64.1"]'),T('Cada par traz o id do relatório','all(rid.startswith("R-") for _, rid in triage(["45.83.64.1"]))'),T('Manda os relatórios com o reason certo','[c["json"]["reason"] for c in '+CALLS+' if c["method"] == "POST"][-1] == "auto-triage score 88"'),T('Todas as chamadas com chave e timeout','all(c["timeout"] and c["headers"].get("X-API-Key") == "demo-123" for c in '+CALLS+')'),SEM('demo-123','A chave não está no código')],
  h:'Duas fases: 1) para cada ip, GET; se 404 continue; raise_for_status; guarde (ip, score) se score >= 80. 2) ordene por score e, para cada um, POST e guarde (ip, id).',s:r`import os, requests

API = "https://api.aurora.dev"
HEADERS = {"X-API-Key": os.environ["AURORA_KEY"]}

def score_of(ip):
    r = requests.get(f"{API}/ips/{ip}", headers=HEADERS, timeout=5)
    if r.status_code == 404:
        return None
    r.raise_for_status()
    return r.json()["score"]

def triage(ips):
    bad = []
    for ip in ips:
        s = score_of(ip)
        if s is not None and s >= 80:
            bad.append((ip, s))
    bad.sort(key=lambda p: p[1], reverse=True)
    out = []
    for ip, s in bad:
        r = requests.post(f"{API}/reports", json={"ip": ip, "reason": f"auto-triage score {s}"},
                          headers=HEADERS, timeout=5)
        r.raise_for_status()
        out.append((ip, r.json()["id"]))
    return out

print(triage(["8.8.8.8", "45.83.64.1", "185.220.101.4"]))`},
],REQ);
})();

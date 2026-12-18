/* Arcade do Código: Oficina de Projetos · Python. Projetos feitos no VS Code, que crescem
   de ~150 linhas (Projeto 3) até um programa em pacote com várias partes (Projeto 6).
   Usa o motor 'ofi' de js/oficina.js. Arquivos de dados em dados/. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const P=(id,t,x)=>({m:'ofi',id,t,l:x.cliente,x:'',task:x.historia,...x});
const PASTA="Documentos\\portfolio";
const BANCADA=(nome,pacotes)=>({t:'Prepare a bancada',
 o:"Crie a pasta "+PASTA+"\\"+nome+" e abra no VS Code (File → Open Folder). Abra o terminal do VS Code (Ctrl + ') e crie um **ambiente virtual**: uma caixinha só deste projeto, para as bibliotecas não se misturarem com as de outros projetos.",
 cod:String.raw`py --version
py -m venv .venv
.venv\Scripts\activate
pip install `+pacotes,
 confere:"o terminal mostra (.venv) no começo da linha. No canto de baixo do VS Code, o Python escolhido é o da .venv (se não for: Ctrl + Shift + P → Python: Select Interpreter).",
 dica:"Se o activate der erro de \"execução de scripts desabilitada\", rode uma vez: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned e tente de novo."});
const GIT=(repo,extra)=>({t:'README e GitHub',
 o:"Crie o README.md com: o problema (1 parágrafo, como se fosse para o cliente), como instalar e rodar (copie os comandos do seu terminal), um exemplo da saída, como rodar os testes e o que você aprendeu. Crie o .gitignore com as linhas `.venv/`, `__pycache__/` e `.pytest_cache/`"+(extra||'')+". Depois: `pip freeze > requirements.txt`, git init, git add, git commit e publique num repositório público chamado **"+repo+"**.",
 confere:"o repositório abre no navegador, o README aparece na página inicial e a pasta .venv NÃO está lá.",
 dica:"Me chame na conversa quando chegar aqui: eu leio o seu README como um recrutador leria. Quem escreve e publica é você."});

EXT.mundos.push({id:'of2',n:'Oficina · Python',s:'OP',c:'#7ff0d8',tr:'oficina',lv:'Projeto',d:'Projetos reais de Python no VS Code, cada um maior que o anterior, até um programa completo com testes e CI.',f:[

/* ---------------- Projeto 3 ---------------- */
P('py-vigia','Projeto 3 · Vigia: detector de ataques em logs',{
 cliente:'Analista de segurança (SOC) de uma loja online',
 pedido:'"Ontem à noite alguém mexeu no nosso servidor. Tenho o log de acessos do dia inteiro, mas são 1.500 linhas e eu não consigo ler tudo na mão. Preciso de um programa que leia o log e me diga: quem tentou adivinhar senhas, quem tentou invadir pelo endereço e quais ferramentas de ataque passaram por aqui."',
 historia:'**Como** analista de SOC, **quero** um programa de linha de comando que analise um log de acesso, **para** receber um relatório com os ataques e os IPs suspeitos sem ler o log na mão.',
 aceite:['`py vigia.py dados/acessos.log` gera o arquivo relatorio.md.','O relatório mostra: resumo (linhas, inválidas, IPs), força bruta, ataques pelo endereço (traversal, SQL injection, XSS) e scanners.','Linhas quebradas não derrubam o programa: são contadas e puladas.','Há testes com pytest para o parser e para os detectores, e eles passam.'],
 usa:'VS Code, geradores (yield), re, collections (Counter, deque, defaultdict), datetime, urllib.parse.unquote, argparse e pytest. Feito depois dos capítulos Python 16, 17 e 19.',
 etapas:[
  BANCADA('vigia','pytest'),
  {t:'Traga o log',o:"Dentro da pasta do projeto, crie a pasta **dados** e salve nela o arquivo abaixo. Abra o arquivo no VS Code e leia umas 20 linhas: cada linha é um pedido que chegou ao site. Descubra sozinha o que é cada pedaço (IP, data, método, endereço, status, tamanho, navegador).",
   baixa:[['dados/acessos.log','acessos.log']],confere:"o arquivo tem 1.531 linhas (o número aparece no canto de baixo do VS Code com Ctrl + End).",dica:"O status 401 quer dizer \"senha errada\"; 302 depois de um POST /login quer dizer \"login deu certo, vá para outra página\"."},
  {t:'Leia linha a linha com um gerador',o:"Crie **vigia.py**. Escreva `ler_linhas(caminho)`: abre o arquivo com encoding utf-8 e `errors=\"replace\"`, e entrega (yield) uma linha por vez, sem o \\n do fim. Um gerador não carrega o arquivo inteiro na memória: num servidor de verdade o log tem gigabytes.\n\nNo fim do arquivo, teste rápido:",
   cod:`if __name__ == "__main__":
    total = sum(1 for _ in ler_linhas("dados/acessos.log"))
    print(total, "linhas")`,confere:"aparece 1531 linhas. Rode com `py vigia.py`."},
  {t:'Quebre a linha com regex',o:"Escreva `parse_linha(linha)`: usa um regex com **grupos com nome** e devolve um dicionário com ip, data, metodo, caminho, protocolo, status, tamanho, referer e agente. Se a linha não casar, devolve **None**. Converta: status para int; tamanho para int (o tamanho `-` vira 0); data para datetime com `datetime.strptime(texto, \"%d/%b/%Y:%H:%M:%S %z\")`.\n\nO começo do regex está aqui. Complete:",
   cod:String.raw`PADRAO = re.compile(
    r'^(?P<ip>\S+) \S+ \S+ \[(?P<data>[^\]]+)\] '
    r'"(?P<metodo>[A-Z]+) (?P<caminho>\S+) (?P<protocolo>[^"]+)" '
    # continue: status (3 dígitos), tamanho (número ou -), "referer", "agente"
)`,confere:"das 1.531 linhas, 1.524 são válidas e 7 são inválidas (o arquivo tem linhas quebradas escondidas de propósito).",dica:String.raw`O resto é: r'(?P<status>\d{3}) (?P<tamanho>\d+|-) "(?P<referer>[^"]*)" "(?P<agente>[^"]*)"$'. Use PADRAO.match(linha) e m.groupdict().`},
  {t:'Testes do parser primeiro',o:"Crie a pasta **tests** e dentro dela test_parser.py. Escreva 4 testes: (1) uma linha boa vira o dicionário certo (confira ip, status e caminho); (2) uma linha quebrada devolve None; (3) tamanho `-` vira 0; (4) a linha vazia devolve None. Para importar o seu código nos testes, crie um arquivo vazio **conftest.py** na raiz do projeto.",
   cod:`from vigia import parse_linha

LINHA = '198.51.100.10 - - [12/Dec/2026:08:00:01 -0300] "GET / HTTP/1.1" 200 512 "-" "Mozilla/5.0"'

def test_linha_boa():
    r = parse_linha(LINHA)
    assert r["ip"] == "198.51.100.10"
    assert r["status"] == 200`,confere:"`pytest -v` mostra 4 passed.",dica:"Se der ModuleNotFoundError: vigia, confira se o conftest.py está na MESMA pasta que o vigia.py (não dentro de tests)."},
  {t:'Os números do dia',o:"Escreva `resumo(registros)` que devolve um dicionário com: total de linhas válidas, quantidade de IPs diferentes, contagem por status (Counter), os 5 IPs com mais pedidos e os 5 caminhos mais pedidos (`most_common(5)`).",
   confere:"51 IPs diferentes; status 200 = 1056, 401 = 106, 404 = 96; o caminho mais pedido é /login (277). O 2º IP com mais pedidos é 203.0.113.66 (63): guarde esse IP, ele vai aparecer de novo."},
  {t:'Detector de força bruta',o:"Força bruta é tentar muitas senhas em pouco tempo. Regra: um IP com **10 ou mais** respostas 401 em POST /login dentro de **5 minutos**. Escreva `forca_bruta(registros, limite=10, janela=300)` que devolve um dicionário {ip: hora da primeira falha da rajada}.\n\nUse uma janela deslizante: para cada IP, uma `deque` com os horários das falhas. A cada falha nova, coloque no fim e tire do começo as que ficaram mais velhas que 5 minutos. Se sobrarem 10 ou mais, achou.",
   confere:"2 IPs: 203.0.113.66 (às 03:10) e 198.18.7.21 (às 19:40). O IP 203.0.113.99 errou 12 vezes, mas espalhadas em 2 horas: NÃO é força bruta. Se ele apareceu, a sua janela não está funcionando.",dica:"defaultdict(deque) cria a fila de cada IP sozinho. (q[-1] - q[0]).total_seconds() dá a distância entre a falha mais nova e a mais velha."},
  {t:'A pergunta que importa: ele entrou?',o:"Um analista não para no \"tentou\". Para cada IP da força bruta, procure se depois das falhas houve um POST /login com status **302** (login certo). Se houve, mostre o que ele fez depois: os caminhos que esse IP pediu após o login.",
   confere:"203.0.113.66 ENTROU às 03:21:58 e logo depois baixou /conta/exportar (88 KB). Esse é o incidente: no relatório, ele vai em destaque."},
  {t:'Ataques pelo endereço',o:"Muitos ataques vêm escondidos no caminho pedido. Use este dicionário de regras e escreva `ataques(registros)` que devolve, para cada regra, quantas linhas casaram e quais IPs. **Importante:** antes de procurar, decodifique o caminho com `unquote(caminho).lower()` (de urllib.parse): os atacantes escrevem `%27` no lugar de `'` para escapar de filtros.",
   cod:String.raw`REGRAS = {
    "traversal": r"\.\./|\.\.\\|/etc/(passwd|shadow|hosts)|win\.ini|/proc/self",
    "sqli": r"'|union\s+(all\s+)?select|;\s*drop\s|sleep\(|\b(and|or)\s+\d+=\d+|@@version",
    "xss": r"<script|<iframe|<svg|onerror\s*=|onload\s*=|javascript:",
}`,confere:"traversal 7 (do IP 45.33.12.8), sqli 12, xss 6 (do IP 203.0.113.150). Agora tire o unquote e rode de novo: cai para 4, 4 e 4. Foi por isso que ele existe."},
  {t:'Desafio de QA: falso positivo e falso negativo',o:"A regra de sqli tem dois defeitos, e achar defeito em regra de detecção é trabalho de QA. (1) **Falso positivo:** um IP que NÃO usou SQL injection apareceu na lista de sqli. Qual, e por quê? (2) **Falso negativo:** uma linha do sqlmap (IP 45.33.12.9) escapou da regra. Ache qual (compare as linhas desse IP com as que casaram) e melhore o regex para pegá-la.",
   confere:"(1) 203.0.113.150, por causa da aspa em fetch('...'), que é um ataque de XSS. (2) a linha com `1) or (1=1`. Depois da sua melhoria, o sqlmap tem 12 linhas casadas. Anote os dois casos no README: é ótimo de mostrar numa entrevista.",dica:String.raw`O \b(and|or)\s+\d+=\d+ exige um número logo depois do OR; ali vem um parêntese. Tente \b(and|or)\s+\(?\d+=\d+.`},
  {t:'Scanners pelo navegador',o:"Ferramentas de ataque costumam se identificar no campo agente (User-Agent). Escreva `scanners(registros)` que conta, por IP, as linhas cujo agente casa com `sqlmap|nikto|nmap|masscan` (ignorando maiúsculas: `re.I`).",
   confere:"4 IPs: 185.220.101.4 (Nikto, 20 pedidos), 45.33.12.9 (sqlmap, 12), 71.6.199.23 (Nmap, 2) e 80.82.77.33 (masscan, 1)."},
  {t:'O relatório',o:"Escreva `gerar_relatorio(registros, invalidas)` que monta um texto em Markdown e grave em relatorio.md. Seções: Resumo, **Incidente** (o IP que entrou, em destaque), Força bruta, Ataques pelo endereço (uma tabela: tipo, linhas, IPs), Scanners e Linhas inválidas. Use f-strings e `\"\\n\".join(lista)` para juntar as linhas.",
   cod:`linhas = ["# Relatório do Vigia", "", "## Resumo", ""]
linhas.append(f"- Linhas válidas: {total}")
...
linhas.append("| Tipo | Linhas | IPs |")
linhas.append("|---|---|---|")`,confere:"abra relatorio.md no VS Code e aperte Ctrl + Shift + V: ele aparece formatado, com as tabelas."},
  {t:'Vire um programa de verdade (argparse)',o:"Troque o bloco `if __name__` por uma função `main()` com argparse: o caminho do log (obrigatório), `--saida` (padrão relatorio.md), `--limite` (padrão 10) e `--janela` (padrão 300). No fim, mostre no terminal uma linha só: quantos ataques e onde salvou.",
   cod:`py vigia.py dados/acessos.log
py vigia.py dados/acessos.log --limite 20 --saida rel-20.md
py vigia.py --help`,confere:"com --limite 20, só 203.0.113.66 aparece na força bruta (198.18.7.21 errou só 11). O --help mostra a ajuda sozinho."},
  {t:'Testes dos detectores',o:"Crie tests/test_detectores.py. Monte registros falsos (dicionários) dentro do teste. Escreva pelo menos: 10 falhas em 4 minutos é força bruta; 10 falhas em 1 hora não é; 9 falhas não é; um caminho com `%3Cscript%3E` é xss; um caminho normal não casa nenhuma regra. Use `@pytest.mark.parametrize` nos caminhos. E um teste de ponta a ponta com `tmp_path`: escreve um log de 3 linhas num arquivo temporário e confere o resumo.",
   confere:"`pytest -v` passa tudo. Agora seja o mutante: troque `>= limite` por `> limite` no seu código e rode de novo. Algum teste tem que ficar vermelho. Se nenhum ficou, falta o teste das 10 falhas certinhas. Desfaça a mutação.",dica:"Para criar horários nos testes: base = datetime(2026, 12, 12, 3, 0, tzinfo=timezone.utc) e base + timedelta(seconds=20 * i)."},
  GIT('vigia-log-analyzer',', e `relatorio.md` (o relatório se gera de novo; o log de exemplo pode subir, ele é falso)')],
 entrega:['vigia.py com funções pequenas e um main()','tests/ com os testes do parser e dos detectores','README.md com o incidente encontrado e o desafio do falso positivo','Repositório público vigia-log-analyzer']}),

/* ---------------- Projeto 4 ---------------- */
P('py-cofre','Projeto 4 · Cofre: auditor de senhas',{
 cliente:'Coordenador de TI de um escritório de contabilidade',
 pedido:'"Vamos trocar as senhas de todo mundo. Quero uma ferramenta que diga se uma senha nova é boa, se ela já vazou em algum ataque e que guarde só o hash, do jeito certo. E não quero ver a senha de ninguém: nem na tela, nem em arquivo."',
 historia:'**Como** coordenador de TI, **quero** um programa que avalie senhas, consulte vazamentos sem enviar a senha e gere hashes seguros, **para** aprovar senhas novas sem nunca expor nenhuma.',
 aceite:['A senha é digitada sem aparecer na tela (getpass) e nunca é gravada em texto puro.','A política é conferida por regras testadas: 12+ caracteres, minúscula, maiúscula, número, símbolo, fora da lista de senhas comuns e sem caractere repetido 3 vezes.','A consulta de vazamento usa k-anonimato: só os 5 primeiros caracteres do SHA-1 saem do computador.','Sem internet, o programa avisa e continua; os testes não usam a internet (monkeypatch).','O hash guardado usa scrypt com sal aleatório, e a verificação usa comparação em tempo constante.'],
 usa:'VS Code, re, hashlib (sha1 e scrypt), secrets, hmac, getpass, requests, argparse, pytest com parametrize e monkeypatch, pytest-cov. Feito depois dos capítulos Python 18, 20 e 21.',
 etapas:[
  BANCADA('cofre','pytest requests pytest-cov'),
  {t:'Traga os arquivos',o:"Crie a pasta **dados** e salve os dois arquivos. comuns.txt tem 102 senhas comuns (no mundo e no Brasil). senhas-teste.txt tem 15 senhas **inventadas** para testar o modo em lote: nunca use senhas reais de ninguém num projeto.",
   baixa:[['dados/comuns.txt','comuns.txt'],['dados/senhas-teste.txt','senhas-teste.txt']]},
  {t:'A política em regras',o:"Crie **politica.py** com `avaliar(senha, comuns)`, que devolve uma **lista de problemas** (lista vazia = senha aprovada). Problemas possíveis: \"curta\", \"sem minúscula\", \"sem maiúscula\", \"sem número\", \"sem símbolo\", \"comum\" (compare em minúsculas) e \"repetição\" (o mesmo caractere 3 vezes seguidas). E `carregar_comuns(caminho)`, que devolve um set.",
   confere:"avaliar(\"Gato!Azul#Chuva7\", comuns) devolve []. avaliar(\"Senha@123\", comuns) devolve [\"curta\", \"comum\"].",dica:String.raw`Repetição: re.search(r"(.)\1\1", senha). O \1 quer dizer "o mesmo caractere que o grupo 1 pegou". Símbolo: qualquer coisa que não seja letra nem número, r"[^A-Za-z0-9]".`},
  {t:'Testes da política com parametrize',o:"Em tests/test_politica.py, uma tabela de casos com `@pytest.mark.parametrize(\"senha, esperado\", [...])`: pelo menos 8 senhas, uma para cada problema e uma aprovada. Use uma **fixture** que carrega comuns.txt uma vez só.",
   confere:"`pytest -v` mostra cada senha como um teste separado, todos passando."},
  {t:'Modo lote',o:"Escreva `auditar_arquivo(caminho, comuns)` que lê senhas-teste.txt e devolve, para cada linha, a senha **mascarada** e os problemas. Máscara: primeiro caractere, asteriscos e último caractere (`G**************7`). Mostre uma tabela no terminal e, no fim, quantas foram aprovadas.",
   confere:"4 de 15 aprovadas: Gato!Azul#Chuva7, Ip3_Cafe_Morno_2026, x7$Kq!92mZ@pL e EuAmoPython3!. Repare: correto-cavalo-bateria-grampo é longa e difícil de adivinhar, mas reprovou por regra. Anote no README: política de senha também pode ter falso positivo."},
  {t:'Já vazou? (k-anonimato)',o:"Crie **vazamentos.py** com `vezes_vazada(senha)`. O serviço Pwned Passwords guarda bilhões de senhas vazadas, mas você **não manda a senha** para ele: (1) calcule o SHA-1 da senha em maiúsculas; (2) mande só os 5 primeiros caracteres para `https://api.pwnedpasswords.com/range/<5 primeiros>`; (3) ele devolve centenas de linhas `RESTO:QUANTIDADE`; (4) procure o resto do seu hash ali. Use timeout=5 e o cabeçalho `Add-Padding: true` (ele embaralha o tamanho da resposta, para ninguém adivinhar pela rede).",
   cod:`import hashlib, requests

def vezes_vazada(senha):
    h = hashlib.sha1(senha.encode("utf-8")).hexdigest().upper()
    prefixo, resto = h[:5], h[5:]
    # continue: requests.get(...), percorra resposta.text.splitlines()`,confere:"\"password\" vazou mais de 50 milhões de vezes (o número cresce com o tempo). Gato!Azul#Chuva7 deve dar 0. Linhas com quantidade 0 são o enchimento do padding: ignore.",dica:"Para cada linha: r, qtd = linha.split(\":\"). Se r == resto, devolva int(qtd). Se acabar o laço, devolva 0."},
  {t:'Testes sem internet',o:"Teste que depende da internet é teste frágil. Em tests/test_vazamentos.py, use **monkeypatch** para trocar `requests.get` por uma função falsa que devolve um objeto com `.text` e `.status_code` escolhidos por você. Teste: achou o resto (devolve o número), não achou (devolve 0), e o prefixo enviado tem exatamente 5 caracteres (guarde a URL que a função falsa recebeu e confira).",
   cod:`class Resposta:
    def __init__(self, text, status_code=200):
        self.text, self.status_code = text, status_code
    def raise_for_status(self):
        if self.status_code >= 400:
            raise requests.HTTPError(self.status_code)

def test_achou(monkeypatch):
    chamadas = []
    def falso(url, **kw):
        chamadas.append(url)
        return Resposta("1E4C9B93F3F0682250B6CF8331B7EE68FD8:3\\nAAAA:1")
    monkeypatch.setattr("vazamentos.requests.get", falso)
    ...`,confere:"tire o cabo de rede (ou desligue o Wi-Fi) e rode `pytest`: tudo passa mesmo assim."},
  {t:'E quando a internet falha?',o:"Faça `vezes_vazada` devolver **None** (\"não sei\") em vez de quebrar quando der timeout, erro de conexão ou status diferente de 200. Pegue `requests.RequestException` (ela é mãe de todos esses erros). Escreva um teste para cada caso, com a função falsa levantando a exceção.",
   confere:"o programa mostra \"Não consegui consultar vazamentos agora\" e continua avaliando a política."},
  {t:'Guardar do jeito certo (scrypt)',o:"Crie **guarda.py**. Nunca guarde a senha nem um hash rápido (SHA-1, SHA-256): eles são feitos para ser rápidos, e atacante adora rápido. Use **scrypt**, que é lento de propósito, com um **sal** aleatório de 16 bytes (`secrets.token_bytes(16)`). Formato guardado: `scrypt$16384$8$1$<sal em hex>$<hash em hex>`. Escreva `gerar_hash(senha)` e `verificar(senha, guardado)`; na verificação, compare com `hmac.compare_digest`.",
   cod:`h = hashlib.scrypt(senha.encode(), salt=sal, n=16384, r=8, p=1, dklen=32)`,confere:"gerar_hash da mesma senha duas vezes dá resultados DIFERENTES (por causa do sal), e verificar aceita os dois.",dica:"No verificar: guardado.split(\"$\") dá as 6 partes; bytes.fromhex(...) volta o sal para bytes."},
  {t:'Testes do guarda',o:"Teste: verificar aceita a senha certa; recusa a errada; recusa uma senha que difere só na última letra; dois hashes da mesma senha são diferentes; um texto guardado mal formado devolve False em vez de quebrar.",
   confere:"todos passam. Mutante: troque compare_digest por `==`. Os testes continuam verdes! Isso mostra o limite dos testes: a diferença é de **tempo** (ataque de temporização), não de resultado. Escreva isso no README."},
  {t:'A linha de comando',o:"Crie **cofre.py** com argparse e **subcomandos** (`add_subparsers`): `checar` (pede a senha com getpass, mostra problemas e vazamentos), `lote <arquivo>`, `hash` (pede a senha duas vezes; se não baterem, avisa) e `verificar <arquivo-do-hash>`. A senha nunca aparece na tela.",
   cod:`py cofre.py checar
py cofre.py lote dados/senhas-teste.txt
py cofre.py hash > minha.hash
py cofre.py verificar minha.hash`,confere:"py cofre.py --help lista os 4 comandos; py cofre.py checar --help explica um deles."},
  {t:'Quanto do código os testes cobrem?',o:"Rode a medição de cobertura. Ela mostra, linha por linha, o que nenhum teste executou.",
   cod:`pytest --cov=. --cov-report=term-missing`,confere:"politica.py, vazamentos.py e guarda.py com 90% ou mais. O cofre.py pode ficar mais baixo (ele é a casca de entrada e saída). Olhe a coluna Missing e escreva testes para o que faltar."},
  GIT('cofre-auditor-senhas',', `*.hash` e `htmlcov/`')],
 entrega:['politica.py, vazamentos.py, guarda.py e cofre.py','tests/ com parametrize, fixture e monkeypatch, sem usar a internet','README.md explicando k-anonimato, scrypt e os dois limites que você achou','Repositório público cofre-auditor-senhas']}),

/* ---------------- Projeto 5 ---------------- */
P('py-api-qa','Projeto 5 · Testes automatizados de uma API',{
 cliente:'Líder de QA de uma startup',
 pedido:'"Vamos contratar uma pessoa de QA e o teste prático é este: escreva uma suíte de testes automatizados para uma API pública, com plano de testes, relatório e rodando sozinha a cada mudança no GitHub. Quero ver organização, não só código."',
 historia:'**Como** líder de QA, **quero** uma suíte de testes de API em pytest com plano de testes, relatório HTML e integração contínua, **para** avaliar se a candidata sabe testar uma API do jeito que um time faz.',
 aceite:['PLANO.md com os casos de teste numa tabela (ID, cenário, passos, resultado esperado), e cada teste do código cita o seu ID.','Os testes cobrem status, contrato (formato do JSON), filtros, criação/edição/remoção e tempo de resposta.','Configuração num lugar só (URL base, timeout) e um cliente reaproveitado pelos testes (fixture).','Um relatório HTML é gerado a cada execução.','Os testes rodam sozinhos no GitHub Actions a cada push, com o selo verde no README.','Há pelo menos 1 relatório de defeito escrito por você.'],
 usa:'VS Code, requests, pytest (fixtures, conftest, parametrize, marcadores, xfail), jsonschema, pytest-html e GitHub Actions. A API é a JSONPlaceholder (https://jsonplaceholder.typicode.com), pública e feita para testes. Feito depois do capítulo Python 21.',
 etapas:[
  BANCADA('api-tests-jsonplaceholder','pytest requests jsonschema pytest-html'),
  {t:'Explore antes de testar',o:"Teste exploratório vem primeiro. Abra no navegador https://jsonplaceholder.typicode.com/posts/1, depois /posts, /users/1 e /posts?userId=1. Anote: que recursos existem, quantos itens cada um tem, que campos tem um post e um usuário.",
   confere:"posts 100, comments 500, albums 100, photos 5000, todos 200, users 10. Um post tem userId, id, title e body."},
  {t:'Plano de testes',o:"Crie **PLANO.md** com uma tabela de pelo menos 12 casos. Agrupe: CT01 a CT03 status (lista, item, item que não existe), CT04 e CT05 contrato, CT06 a CT08 filtros e quantidades, CT09 a CT11 criar/editar/apagar, CT12 tempo de resposta. Escreva o resultado esperado ANTES de rodar qualquer coisa.",
   cod:`| ID | Cenário | Passos | Resultado esperado |
|----|---------|--------|--------------------|
| CT01 | Listar posts | GET /posts | 200 e 100 itens |
| CT03 | Post inexistente | GET /posts/9999 | 404 e corpo {} |`},
  {t:'Configuração e cliente',o:"Crie **config.py** (URL_BASE e TIMEOUT = 5) e **tests/conftest.py** com uma fixture `api` de escopo **session**: uma `requests.Session()` criada uma vez para todos os testes (fica mais rápido) e fechada no fim com yield. Faça também uma função `url(caminho)` que junta a base com o caminho.",
   cod:`import pytest, requests
from config import URL_BASE

@pytest.fixture(scope="session")
def api():
    s = requests.Session()
    s.headers["Accept"] = "application/json"
    yield s
    s.close()`,dica:"Crie também um conftest.py vazio na raiz, para os testes acharem o config.py."},
  {t:'Testes de status',o:"tests/test_status.py com CT01 a CT03. No nome ou na docstring de cada teste, cite o ID do plano (`def test_ct01_listar_posts(api):`). Sempre passe timeout.",
   confere:"`pytest -v` mostra 3 passed. GET /posts/9999 dá 404 com o corpo {}."},
  {t:'Testes de contrato',o:"Contrato é o formato combinado da resposta. Em tests/schemas.py escreva o schema de um post (todos os campos obrigatórios, id e userId inteiros, title e body texto, sem campos extras com `additionalProperties: False`). Em test_contrato.py, valide /posts/1 (CT04) e **todos** os itens de /posts (CT05) com `jsonschema.validate`.",
   cod:`POST = {
    "type": "object",
    "required": ["userId", "id", "title", "body"],
    "properties": {
        "userId": {"type": "integer"},
        # continue
    },
    "additionalProperties": False,
}`,confere:"passa. Agora teste o seu teste: troque \"integer\" por \"string\" no id. Tem que falhar com uma mensagem dizendo qual campo. Desfaça."},
  {t:'Muitos casos com parametrize',o:"CT06: um teste só, parametrizado, que confere a quantidade de cada recurso (posts 100, comments 500, albums 100, photos 5000, todos 200, users 10). CT07: /posts?userId=N para N de 1 a 10 devolve 10 posts e **todos** com aquele userId. CT08: /posts/1/comments devolve 5 comentários, todos com postId 1. Use `ids=` no parametrize para os nomes ficarem legíveis.",
   confere:"pytest -v mostra test_ct06_quantidade[photos] e por aí vai: 6 + 10 + 1 testes."},
  {t:'Criar, editar, apagar',o:"CT09: POST /posts com um JSON (title, body, userId) devolve **201**, o mesmo conteúdo e id 101. CT10: PUT /posts/1 devolve 200 e o conteúdo novo. CT11: DELETE /posts/1 devolve 200. Atenção: a JSONPlaceholder **finge** que grava. Escreva no PLANO.md que, numa API real, o teste seguinte seria um GET para conferir que gravou.",
   cod:`r = api.post(url("/posts"), json={"title": "QA", "body": "teste", "userId": 1}, timeout=TIMEOUT)`},
  {t:'Marcadores e tempo',o:"Crie **pytest.ini** registrando os marcadores `contrato`, `lento` e `smoke`. Marque os testes de status como smoke. CT12: GET /posts responde em menos de 2 segundos (`r.elapsed.total_seconds()`), marcado como lento.",
   cod:`[pytest]
markers =
    smoke: testes rápidos que dizem se a API está de pé
    contrato: formato das respostas
    lento: medem tempo
addopts = -v`,confere:"`pytest -m smoke` roda só os 3 de status. `pytest -m \"not lento\"` pula o de tempo."},
  {t:'Ache um defeito e documente',o:"Teste o que **não** devia funcionar: POST /posts com corpo vazio `{}`. O certo seria 400 (faltam campos). Escreva o teste esperando 400 e marque com `@pytest.mark.xfail(reason=\"BUG-01: aceita post sem campos\")`. Depois crie **BUGS.md** com o relatório: título, ambiente, passos para reproduzir, resultado esperado, resultado obtido, severidade e evidência (o JSON da resposta).",
   confere:"a API devolve 201 com {\"id\": 101}: o teste aparece como XFAIL (falha esperada, documentada). Isso é exatamente o que um time faz com um bug conhecido."},
  {t:'Relatório HTML',o:"Gere um relatório que dá para mandar para quem não usa terminal.",cod:`pytest --html=relatorio/relatorio.html --self-contained-html`,
   confere:"abra relatorio/relatorio.html no navegador: tem o resumo, cada teste e o tempo. Tire um print para o README."},
  {t:'Rodar sozinho no GitHub (CI)',o:"Crie o arquivo **.github/workflows/testes.yml**. A cada push, o GitHub liga uma máquina, instala o Python e as bibliotecas e roda a suíte. Antes, gere o requirements.txt com `pip freeze > requirements.txt`.",
   cod:`name: testes
on: [push, pull_request]
jobs:
  api:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: pytest --html=relatorio.html --self-contained-html
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: relatorio
          path: relatorio.html`,confere:"depois do push, a aba Actions do repositório mostra um ✓ verde, e o relatório fica para baixar dentro da execução.",dica:"Se falhar com erro de instalação, abra o requirements.txt e apague linhas de pacotes que só existem no Windows (por exemplo, pywin32)."},
  GIT('api-tests-jsonplaceholder',', e `relatorio/`. No README, ponha o selo do CI no topo (Actions → o workflow → ⋯ → Create status badge), o link para o PLANO.md e para o BUGS.md')],
 entrega:['PLANO.md e BUGS.md','tests/ com conftest, schemas e os testes citando os IDs','pytest.ini e .github/workflows/testes.yml','README.md com o selo verde e um print do relatório','Repositório público api-tests-jsonplaceholder']}),

/* ---------------- Projeto 6 ---------------- */
P('py-sentinela','Projeto 6 · Sentinela: scanner de cabeçalhos de segurança',{
 cliente:'Agência que mantém 30 sites de clientes',
 pedido:'"Cada site nosso foi feito por uma pessoa diferente e ninguém sabe quais estão protegidos. Quero um programa que receba uma lista de sites, confira os cabeçalhos de segurança de cada um, dê uma nota de A a F, diga o que corrigir e gere relatório em Markdown e JSON. Tem que ser rápido com muitos sites e não pode travar se um site estiver fora do ar."',
 historia:'**Como** responsável técnica da agência, **quero** um scanner que avalie os cabeçalhos de segurança de vários sites ao mesmo tempo, **para** saber quais sites corrigir primeiro e o que mudar em cada um.',
 aceite:['O código é um **pacote** com módulos separados: modelos, regras, coleta, nota, relatórios e linha de comando.','Confere 6 cabeçalhos (HSTS, CSP, X-Content-Type-Options, X-Frame-Options ou frame-ancestors, Referrer-Policy e Permissions-Policy) e avisa vazamento de versão no Server ou X-Powered-By.','Vários sites são consultados ao mesmo tempo (threads), e um site fora do ar vira um resultado de erro, sem derrubar o resto.','Relatório em Markdown e em JSON; código de saída 1 se algum site tirar nota pior que a mínima (para usar em CI).','Testes de unidade (sem rede) e testes de integração com um servidor local de verdade, subido pelo próprio pytest.'],
 usa:'VS Code, pacotes e módulos, dataclasses, enum, requests, concurrent.futures, logging, json, argparse, pytest (fixtures com servidor local em thread, monkeypatch, tmp_path, cobertura) e GitHub Actions. É o projeto mais longo: junta tudo dos projetos 3, 4 e 5.',
 etapas:[
  BANCADA('sentinela','pytest requests pytest-cov'),
  {t:'Ética antes do código',o:"Este programa só faz um GET na página inicial e lê os cabeçalhos, como qualquer navegador faz. Mesmo assim, a regra de segurança é: **só aponte para sites seus, da empresa que te contratou por escrito, ou feitos para teste**. Nos testes você vai usar um servidor que roda no seu próprio computador. Para um site real, use o seu Arcade no GitHub Pages. Escreva essa regra na primeira seção do README."},
  {t:'A estrutura de pacote',o:"Programa longo precisa de gavetas. Crie esta estrutura (os __init__.py podem ficar vazios). Cada módulo tem uma responsabilidade só: se um arquivo começar a fazer duas coisas, ele quer ser dois.",
   cod:`sentinela/
    __init__.py
    __main__.py      # permite: py -m sentinela
    modelos.py       # dataclasses Achado e Resultado
    regras.py        # as 6 regras e os vazamentos
    coleta.py        # requests + threads
    nota.py          # pontos -> A..F
    relatorio.py     # markdown e json
    cli.py           # argparse
tests/
    conftest.py
sites.txt`,confere:"`py -m sentinela` roda sem erro (mesmo que ainda não faça nada): o __main__.py só chama `from sentinela.cli import main; main()`."},
  {t:'Os modelos (dataclasses)',o:"Em modelos.py, um `Enum` Gravidade (ALTA, MEDIA, BAIXA, INFO) e duas dataclasses: **Achado** (regra, gravidade, mensagem, como_corrigir) e **Resultado** (url, status, cabecalhos: dict, achados: list, nota: str = \"\", erro: str | None = None). Dataclass escreve o __init__ e o __repr__ para você.",
   cod:`from dataclasses import dataclass, field
from enum import Enum

class Gravidade(Enum):
    ALTA = 3
    MEDIA = 2
    BAIXA = 1
    INFO = 0

@dataclass
class Achado:
    regra: str
    gravidade: Gravidade
    mensagem: str
    como_corrigir: str`,dica:"Para lista e dicionário como padrão numa dataclass, use field(default_factory=list), nunca = []."},
  {t:'As regras',o:"Em regras.py, cada regra é uma **função** que recebe os cabeçalhos e devolve um Achado ou None. Junte todas numa lista REGRAS. Cuidado: nomes de cabeçalho não ligam para maiúsculas (`Content-Type` e `content-type` são o mesmo). requests já resolve isso, mas nos seus testes use um dicionário com as chaves em minúsculas e compare sempre em minúsculas.\n\nAs 6 regras: HSTS ausente ou com max-age menor que 15552000 (ALTA); CSP ausente (ALTA); X-Content-Type-Options diferente de nosniff (MEDIA); sem X-Frame-Options **e** sem frame-ancestors na CSP (MEDIA); Referrer-Policy ausente (BAIXA); Permissions-Policy ausente (BAIXA). E duas de vazamento (INFO): Server com número de versão, X-Powered-By presente.",
   confere:"a função `avaliar(cabecalhos)` roda todas as regras e devolve só os achados (sem os None).",dica:String.raw`Versão no Server: re.search(r"\d+\.\d+", valor). max-age: re.search(r"max-age=(\d+)", valor) e int(m.group(1)).`},
  {t:'Testes das regras (sem rede)',o:"tests/test_regras.py: para cada regra, um teste com o cabeçalho certo (não acha nada) e um com o errado (acha, com a gravidade certa). Inclua os casos de borda: HSTS com max-age=100, frame-ancestors só dentro da CSP, `Server: nginx` (sem versão, não vaza) e `Server: nginx/1.25.3` (vaza).",
   confere:"pytest passa, e nenhum teste fez acesso à rede: rode com o Wi-Fi desligado para ter certeza."},
  {t:'A nota',o:"Em nota.py: comece com 100 pontos e tire ALTA 25, MEDIA 15, BAIXA 5, INFO 0. Nota: A com 90 ou mais, B com 75, C com 60, D com 40 e F abaixo disso. Um Resultado com erro recebe a nota \"?\". Teste os limites exatos: 90 é A, 89 é B.",
   confere:"um site sem nenhum dos 6 cabeçalhos perde 25+25+15+15+5+5 = 90 pontos e fica com 10: nota F."},
  {t:'A coleta, com cuidado',o:"Em coleta.py, `coletar(url, timeout)` faz um GET (siga redirecionamentos, cabeçalho User-Agent `sentinela/1.0 (scanner de cabeçalhos)`) e devolve um Resultado. Qualquer `requests.RequestException` vira um Resultado com erro, nunca uma exceção. Depois `coletar_varios(urls, workers=8)` com **ThreadPoolExecutor**: os sites esperam a rede ao mesmo tempo, em vez de um por um.",
   cod:`from concurrent.futures import ThreadPoolExecutor

def coletar_varios(urls, timeout=5, workers=8):
    with ThreadPoolExecutor(max_workers=workers) as ex:
        return list(ex.map(lambda u: coletar(u, timeout), urls))`,confere:"ex.map devolve os resultados na mesma ordem das URLs, mesmo que terminem fora de ordem."},
  {t:'Um servidor de verdade nos testes',o:"Teste de integração: em tests/conftest.py, crie uma fixture que sobe um **servidor HTTP no seu computador**, numa thread, numa porta livre (porta 0 = o sistema escolhe), e que devolve cabeçalhos escolhidos pelo teste. No fim, desliga.",
   cod:`import threading
from http.server import HTTPServer, BaseHTTPRequestHandler
import pytest

@pytest.fixture
def servidor():
    cabecalhos = {}
    class H(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            for k, v in cabecalhos.items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(b"ok")
        def log_message(self, *a):
            pass
    srv = HTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{srv.server_port}/", cabecalhos
    srv.shutdown()`,confere:"escreva 2 testes: sem cabeçalhos, a nota é F; com os 6 cabeçalhos bons (você os põe no dicionário antes de coletar), a nota é A. E um terceiro: uma URL numa porta fechada (http://127.0.0.1:9/) vira Resultado com erro e nota \"?\", sem exceção."},
  {t:'Relatórios em Markdown e JSON',o:"Em relatorio.py: `para_markdown(resultados)` faz uma tabela geral (site, nota, quantos achados ALTA/MEDIA) ordenada da pior nota para a melhor, e depois uma seção por site com o que corrigir. `para_json(resultados)` usa `dataclasses.asdict`; o Enum não vira JSON sozinho, então troque pela `.name`. Teste com tmp_path: grave, leia de volta com json.load e confira.",
   dica:"json.dumps(dados, ensure_ascii=False, indent=2) mantém os acentos legíveis."},
  {t:'Logs em vez de print',o:"Troque os prints de diagnóstico por **logging**: `log = logging.getLogger(__name__)` em cada módulo. Na coleta: log.info ao começar cada site, log.warning quando der erro. No cli, `--verbose` liga o nível DEBUG. Assim o terminal fica limpo no uso normal e detalhado quando você precisa investigar.",
   cod:`logging.basicConfig(level=logging.DEBUG if args.verbose else logging.WARNING,
                    format="%(asctime)s %(levelname)s %(name)s: %(message)s")`},
  {t:'A linha de comando e o código de saída',o:"Em cli.py: lê as URLs de um arquivo (uma por linha, pulando vazias e as que começam com #) ou direto dos argumentos; `--md`, `--json`, `--workers`, `--timeout`, `--nota-minima` (padrão C). No fim, `sys.exit(1)` se algum site ficou abaixo da nota mínima, senão 0. Esse número é o que o GitHub Actions usa para decidir entre ✓ e ✗.",
   cod:`py -m http.server 8000          # num terminal: um site de teste local
py -m sentinela http://localhost:8000 --md rel.md --json rel.json
echo $LASTEXITCODE                 # PowerShell: mostra o código de saída`,confere:"o servidor local tira F (sem nenhum dos 6 cabeçalhos) e o Server vaza a versão do Python (SimpleHTTP Python/3.15.3). O código de saída é 1. Rode também com o seu Arcade: https://thaisaozelin02-ship-it.github.io/arcade-do-codigo/ e compare.",dica:"Teste do cli: chame main([\"url\", \"--json\", str(tmp_path / \"r.json\")]) com pytest.raises(SystemExit) e confira o .value.code."},
  {t:'Cobertura e CI',o:"Meta: 85% ou mais de cobertura (`pytest --cov=sentinela --cov-report=term-missing`). Depois crie o workflow do GitHub Actions (igual ao do Projeto 5) rodando `pytest --cov=sentinela --cov-fail-under=85`: se a cobertura cair, o CI fica vermelho.",
   confere:"o Actions fica verde. Os testes de integração funcionam lá também, porque o servidor sobe dentro do próprio teste."},
  {t:'Revisão de código (com você mesma)',o:"Antes de publicar, leia o projeto inteiro como se fosse de outra pessoa e corrija: funções com mais de ~25 linhas (divida), nomes que não dizem o que guardam, números mágicos soltos no código (vire constante com nome, como PONTOS_ALTA = 25), docstring de uma linha em cada função pública e `py -m sentinela --help` claro.",
   dica:"Me chame aqui: eu faço uma revisão de código como um sênior faria num pull request, com comentários por linha. Você corrige."},
  GIT('sentinela-security-headers',', `rel*.md` e `rel*.json`. No README: a seção de ética, um diagrama simples dos módulos (texto mesmo: cli → coleta → regras → nota → relatorio), um exemplo do relatório e o selo do CI')],
 entrega:['Pacote sentinela/ com 7 módulos','tests/ com unidade e integração (servidor local) e cobertura de 85%+','CI com --cov-fail-under','README.md com ética, arquitetura, exemplo e selo','Repositório público sentinela-security-headers: o projeto principal do seu portfólio']})
]});
EXT.reliq.of2='book';
})();

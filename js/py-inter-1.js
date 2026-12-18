/* Arcade do Código: Python Intermediário, parte 1 (capítulos 16 a 18: geradores, re, hashes e segredos).
   Também traz as peças que a parte 2 usa (window.ARC_PYI):
   PYTEST  um pytest pequeno que roda no navegador (raises, approx, fixture, mark.parametrize, monkeypatch, tmp_path).
           _pt() roda os testes da aluna uma vez e devolve {passed, failed, res}; _mt() solta os mutantes de _MUT.
   REQ     um "requests" de mentira, ligado à API simulada https://api.aurora.dev (sem internet de verdade).
   Andaime: começo do capítulo com lacunas (___), meio com a função vazia, fim "do zero". */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const r=String.raw,J=JSON.stringify;
const {O,TEM,SEM}=window.ARC_PY;
const T=(l,cond)=>[l,cond];

const PYTEST=r`
import sys as _sys, types as _types, re as _re, builtins as _bi, inspect as _insp, traceback as _tbm
_pm = _types.ModuleType("pytest")
class _Raises:
    def __init__(s, exc, match=None):
        s.exc, s.match, s.value = exc, match, None
    def __enter__(s):
        return s
    def __exit__(s, t, v, tb):
        nome = getattr(s.exc, "__name__", str(s.exc))
        if t is None:
            raise AssertionError("DID NOT RAISE " + nome)
        if not issubclass(t, s.exc):
            return False
        if s.match is not None and not _re.search(s.match, str(v)):
            raise AssertionError("Regex pattern did not match. Regex: %r Input: %r" % (s.match, str(v)))
        s.value = v
        return True
class _Approx:
    def __init__(s, v, rel=1e-6, abs=1e-12):
        s.v, s.rel, s.ab = v, rel, abs
    def _eq(s, a, b):
        return a == b or _bi.abs(a - b) <= max(s.ab, s.rel * _bi.abs(b))
    def __eq__(s, o):
        if isinstance(s.v, (list, tuple)):
            return len(o) == len(s.v) and all(s._eq(a, b) for a, b in zip(o, s.v))
        return s._eq(o, s.v)
    def __repr__(s):
        return "approx(%r)" % (s.v,)
def _fixture(fn=None, **kw):
    def dec(f):
        f._arcade_fixture = True
        return f
    return dec(fn) if callable(fn) else dec
class _Mark:
    def parametrize(s, names, values):
        def dec(f):
            ns = [n.strip() for n in names.split(",")] if isinstance(names, str) else list(names)
            f._arcade_params = [(ns, list(values))] + getattr(f, "_arcade_params", [])
            return f
        return dec
    def skip(s, reason="skipped"):
        def dec(f):
            f._arcade_skip = reason
            return f
        return dec
class _MonkeyPatch:
    def __init__(s):
        s._undo = []
    def setattr(s, target, name, value):
        s._undo.append(("a", target, name, getattr(target, name)))
        setattr(target, name, value)
    def setitem(s, d, k, v):
        s._undo.append(("i", d, k, d.get(k, _MonkeyPatch)))
        d[k] = v
    def undo(s):
        for kind, t, n, old in reversed(s._undo):
            if kind == "a":
                setattr(t, n, old)
            elif old is _MonkeyPatch:
                t.pop(n, None)
            else:
                t[n] = old
        s._undo = []
_pm.raises = lambda exc, match=None: _Raises(exc, match)
_pm.approx = lambda v, rel=1e-6, abs=1e-12: _Approx(v, rel, abs)
_pm.fixture = _fixture
_pm.mark = _Mark()
_pm.MonkeyPatch = _MonkeyPatch
_sys.modules["pytest"] = _pm
def _arcade_ids(vals):
    return "-".join(str(v) for v in vals)
def _arcade_run(g, verbose=True):
    import itertools, tempfile, pathlib
    fixtures = {n: f for n, f in g.items() if getattr(f, "_arcade_fixture", False)}
    casos = []
    for n, f in list(g.items()):
        if n.startswith("test") and callable(f) and not isinstance(f, type) and not getattr(f, "_arcade_fixture", False):
            casos.append((n, f, None))
        elif n.startswith("Test") and isinstance(f, type):
            for mn in dir(f):
                if mn.startswith("test") and callable(getattr(f, mn)):
                    casos.append((n + "::" + mn, getattr(f(), mn), None))
    itens = []
    for n, f, _ in casos:
        ps = getattr(f, "_arcade_params", [])
        if not ps:
            itens.append((n, f, {}))
            continue
        grupos = []
        for ns, vals in ps:
            grupos.append([dict(zip(ns, v if len(ns) > 1 else (v,))) for v in vals])
        for combo in itertools.product(*grupos):
            ex = {}
            for d in combo:
                ex.update(d)
            itens.append((n + "[" + _arcade_ids(ex.values()) + "]", f, ex))
    res, falhas = {}, {}
    for nome, fn, extra in itens:
        if getattr(fn, "_arcade_skip", None):
            res[nome] = "SKIPPED"
            continue
        cache, gens, mp = {}, [], _MonkeyPatch()
        def pega(a, fn=fn, extra=extra, cache=cache, gens=gens, mp=mp):
            if a in extra:
                return extra[a]
            if a in cache:
                return cache[a]
            if a == "monkeypatch":
                v = mp
            elif a == "tmp_path":
                v = pathlib.Path(tempfile.mkdtemp())
            elif a in fixtures:
                fx = fixtures[a]
                v = fx(**{b: pega(b) for b in _insp.signature(fx).parameters})
                if _insp.isgenerator(v):
                    gens.append(v)
                    v = next(v)
            else:
                raise NameError("fixture '%s' not found" % a)
            cache[a] = v
            return v
        try:
            fn(**{a: pega(a) for a in _insp.signature(fn).parameters})
            res[nome] = "PASSED"
        except Exception as e:
            res[nome] = "FAILED"
            linha = ""
            src = g.get("_src", "").split("\n")
            for fr in _tbm.extract_tb(e.__traceback__):
                if fr.filename == "<exec>" and 0 < fr.lineno <= len(src):
                    linha = "linha %d: %s" % (fr.lineno, src[fr.lineno - 1].strip())
            falhas[nome] = (linha + " -> " if linha else "") + type(e).__name__ + (": " + str(e) if str(e) else "")
        finally:
            for gn in reversed(gens):
                try:
                    next(gn)
                except StopIteration:
                    pass
            mp.undo()
    p = sum(1 for v in res.values() if v == "PASSED")
    f = sum(1 for v in res.values() if v == "FAILED")
    sk = sum(1 for v in res.values() if v == "SKIPPED")
    if verbose:
        print("====== pytest (Arcade) ======")
        if not res:
            print("nenhum teste encontrado: o nome da função precisa começar com test_")
        for k, v in res.items():
            print(k, v)
            if k in falhas:
                print("    " + falhas[k])
        print("====== %d passed, %d failed%s ======" % (p, f, ", %d skipped" % sk if sk else ""))
    return {"passed": p, "failed": f, "skipped": sk, "res": res}
def _pt():
    g = globals()
    if "_PT" not in g:
        g["_PT"] = _arcade_run(g)
    return g["_PT"]
def _mt():
    g = globals()
    if "_MT" in g:
        return g["_MT"]
    nome, fontes = g["_MUT"]
    orig, mortos = g[nome], []
    for i, fonte in enumerate(fontes, 1):
        h = dict(g)
        exec(fonte, h)
        g[nome] = h[nome]
        try:
            r = _arcade_run(g, verbose=False)
        finally:
            g[nome] = orig
        mortos.append(r["failed"] > 0)
        print("mutante %d: %s" % (i, "MORTO (seus testes pegaram o defeito)" if mortos[-1] else "VIVO (nenhum teste falhou com ele)"))
    g["_MT"] = mortos
    return mortos
`;

const REQ_MOD=r`
import types as _types, json as _json, re as _re
from urllib.parse import urlsplit as _us, parse_qsl as _pq
_rx = _types.ModuleType("requests.exceptions")
class RequestException(Exception):
    def __init__(s, *a, response=None):
        super().__init__(*a)
        s.response = response
class HTTPError(RequestException): pass
class Timeout(RequestException): pass
class ConnectionError(RequestException): pass
for _c in (RequestException, HTTPError, Timeout, ConnectionError):
    setattr(_rx, _c.__name__, _c)
exceptions = _rx
class _Headers(dict):
    def get(s, k, d=None):
        for kk, v in s.items():
            if kk.lower() == str(k).lower():
                return v
        return d
    def __getitem__(s, k):
        v = s.get(k, _Headers)
        if v is _Headers:
            raise KeyError(k)
        return v
    def __contains__(s, k):
        return s.get(k, _Headers) is not _Headers
class Response:
    def __init__(s, status, body, headers, url):
        s.status_code, s.url = status, url
        s.headers = _Headers({"Content-Type": "application/json"}, **(headers or {}))
        s.text = body if isinstance(body, str) else _json.dumps(body)
        s.reason = {200: "OK", 201: "Created", 400: "Bad Request", 401: "Unauthorized", 404: "Not Found", 429: "Too Many Requests", 500: "Internal Server Error", 503: "Service Unavailable"}.get(status, "")
    @property
    def ok(s):
        return 200 <= s.status_code < 400
    def json(s):
        return _json.loads(s.text)
    def raise_for_status(s):
        if s.status_code >= 400:
            raise HTTPError("%d %s for url: %s" % (s.status_code, s.reason, s.url), response=s)
    def __repr__(s):
        return "<Response [%d]>" % s.status_code
_calls = []
_ST = {"flaky": 0, "limited": 0, "next": 1001}
KEY = "demo-123"
_IPS = {
    "185.220.101.4": {"score": 97, "country": "DE", "tags": ["tor", "bruteforce"]},
    "45.83.64.1": {"score": 88, "country": "NL", "tags": ["scanner"]},
    "203.0.113.9": {"score": 64, "country": "BR", "tags": ["spam"]},
    "10.0.0.5": {"score": 5, "country": "--", "tags": ["internal"]},
    "8.8.8.8": {"score": 0, "country": "US", "tags": ["dns"]},
}
_ALERTS = [{"id": i, "level": lv, "msg": m} for i, (lv, m) in enumerate([
    ("high", "brute force on ssh"), ("low", "new device"), ("critical", "ransomware note found"),
    ("medium", "port scan"), ("low", "password changed"), ("high", "login from tor"),
    ("medium", "large download"), ("critical", "admin created at 3am")], 1)]
_CVES = [
    {"id": "CVE-2021-44228", "product": "log4j", "severity": "critical", "cvss": 10.0},
    {"id": "CVE-2014-0160", "product": "openssl", "severity": "high", "cvss": 7.5},
    {"id": "CVE-2017-5638", "product": "struts", "severity": "critical", "cvss": 10.0},
    {"id": "CVE-2023-4863", "product": "libwebp", "severity": "high", "cvss": 8.8},
    {"id": "CVE-2022-22965", "product": "spring", "severity": "critical", "cvss": 9.8},
    {"id": "CVE-2020-1472", "product": "netlogon", "severity": "critical", "cvss": 10.0},
    {"id": "CVE-2019-0708", "product": "rdp", "severity": "critical", "cvss": 9.8},
    {"id": "CVE-2023-38545", "product": "curl", "severity": "high", "cvss": 9.8},
    {"id": "CVE-2021-3156", "product": "sudo", "severity": "high", "cvss": 7.8},
    {"id": "CVE-2018-11776", "product": "struts", "severity": "high", "cvss": 8.1},
]
def _auth(h):
    return h.get("X-API-Key") == KEY
def _rota(met, path, q, h, js, timeout):
    if path == "/status" and met == "GET":
        return 200, {"status": "online", "version": "2.4"}, None
    m = _re.fullmatch(r"/ips/([0-9.]+)", path)
    if m and met == "GET":
        if not _auth(h):
            return 401, {"error": "missing or invalid API key"}, None
        ip = m.group(1)
        if ip not in _IPS:
            return 404, {"error": "ip not found"}, None
        return 200, dict(ip=ip, **_IPS[ip]), None
    if path == "/alerts" and met == "GET":
        try:
            pg = int(q.get("page", "1"))
        except ValueError:
            return 400, {"error": "page must be a number"}, None
        itens = _ALERTS[(pg - 1) * 3: pg * 3]
        return 200, {"page": pg, "items": itens, "next": pg + 1 if pg * 3 < len(_ALERTS) else None}, None
    if path == "/cves" and met == "GET":
        out = [c for c in _CVES if all(str(c.get(k)) == v for k, v in q.items() if k in ("severity", "product"))]
        return 200, out, None
    if path == "/reports" and met == "POST":
        if not _auth(h):
            return 401, {"error": "missing or invalid API key"}, None
        if not isinstance(js, dict) or not js.get("ip") or not js.get("reason"):
            return 400, {"error": "fields ip and reason are required"}, None
        _ST["next"] += 1
        return 201, {"id": "R-%d" % _ST["next"], "ip": js["ip"], "reason": js["reason"], "status": "received"}, None
    if path == "/flaky" and met == "GET":
        _ST["flaky"] += 1
        if _ST["flaky"] <= 2:
            return 503, {"error": "service unavailable, try again"}, None
        return 200, {"status": "ok", "attempt": _ST["flaky"]}, None
    if path == "/limited" and met == "GET":
        _ST["limited"] += 1
        if _ST["limited"] == 1:
            return 429, {"error": "too many requests"}, {"Retry-After": "1"}
        return 200, {"status": "ok"}, None
    if path == "/slow" and met == "GET":
        if timeout is None:
            raise RuntimeError("Seu programa travou: o servidor /slow nunca responde e voce nao passou timeout=. Sem timeout, o programa ficaria esperando para sempre.")
        raise Timeout("Read timed out. (read timeout=%s)" % timeout)
    return 404, {"error": "no route " + met + " " + path}, None
def request(method, url, params=None, headers=None, json=None, data=None, timeout=None, **kw):
    met = method.upper()
    p = _us(url)
    q = dict(_pq(p.query))
    if params:
        q.update({str(k): str(v) for k, v in params.items()})
    h = _Headers(headers or {})
    _calls.append({"method": met, "url": url, "path": p.path, "params": dict(q), "headers": dict(h), "json": json, "timeout": timeout})
    if p.scheme != "https" or p.netloc != "api.aurora.dev":
        raise ConnectionError("Failed to resolve '%s': no Arcade so a API https://api.aurora.dev existe (sem internet de verdade)." % (p.netloc or url))
    st, body, hd = _rota(met, p.path, q, h, json, timeout)
    full = url.split("?")[0] + ("?" + "&".join(k + "=" + v for k, v in q.items()) if q else "")
    return Response(st, body, hd, full)
def get(url, **kw):
    return request("GET", url, **kw)
def post(url, **kw):
    return request("POST", url, **kw)
def put(url, **kw):
    return request("PUT", url, **kw)
def delete(url, **kw):
    return request("DELETE", url, **kw)
`;
/* o requests de mentira vive no próprio módulo, para os nomes internos não se misturarem com os da aluna */
const REQ='\nimport sys as _sys, types as _types, os as _os\n_rq = _types.ModuleType("requests")\nexec(compile(r\'\'\''+REQ_MOD+'\'\'\', "requests", "exec"), _rq.__dict__)\n_sys.modules["requests"] = _rq\n_sys.modules["requests.exceptions"] = _rq.exceptions\n_os.environ["AURORA_KEY"] = _rq.KEY\n';
window.ARC_PYI={PYTEST,REQ,T};

const M=(id,n,s,c,d,f,pre)=>{EXT.mundos.push({id,n,s,c,tr:'python',lv:'Intermediário',d,pre,f:f.map(x=>({m:'py',...x}))});EXT.reliq[id]='orb'};

/* ---------------- Capítulo 16: iteradores e geradores ---------------- */
M('p16','Py 16 · Geradores','P16','#5ad1ff','O SOC da Estação Aurora recebe milhões de linhas de log. Geradores leem uma de cada vez, sem lotar a memória.',[
 {t:'iter e next',ve:'Um iterador é como uma fila de senhas no banco: cada next() chama a próxima pessoa. Quando a fila acaba, ele avisa.',
  l:'`iter(lista)` cria um iterador. Cada `next(it)` entrega o próximo item. Quando não sobra nada, o Python levanta `StopIteration`. É isso que o `for` faz por baixo dos panos.',
  x:r`alerts = ["scan", "login fail", "malware"]
it = iter(alerts)
print(next(it))
print(next(it))
print(next(it))
# print(next(it))   # tire o # e rode: StopIteration`,
  task:'Complete: crie o iterador da fila e mostre os DOIS primeiros alertas, um por linha, usando next.',
  c:r`queue = ["ssh brute force", "port scan", "phishing"]
it = ___
print(___)
print(___)
`,ts:[O('ssh brute force\nport scan'),TEM('next(','Usa next')],h:'it = iter(queue) e depois print(next(it)) duas vezes.',
  s:r`queue = ["ssh brute force", "port scan", "phishing"]
it = iter(queue)
print(next(it))
print(next(it))`},
 {t:'Primeiro gerador: yield',ve:'Uma função normal entrega tudo de uma vez, como um caminhão. Um gerador entrega aos poucos, como uma esteira: um item, pausa, outro item.',
  l:'Quando uma função tem `yield`, ela vira um **gerador**. Cada `yield valor` entrega um item e **pausa** a função ali. No próximo pedido, ela continua de onde parou. `list(gerador)` junta tudo numa lista.',
  x:r`def three():
    yield "one"
    yield "two"
    yield "three"

for word in three():
    print(word)
print(list(three()))`,
  task:'Complete o gerador countdown(n): ele entrega n, n-1, ... até 1.',
  c:r`def countdown(n):
    while n > 0:
        ___
        n -= 1

print(list(countdown(3)))
`,ts:[T('countdown(3) entrega 3, 2, 1','list(countdown(3)) == [3, 2, 1]'),T('countdown(5) também funciona','list(countdown(5)) == [5, 4, 3, 2, 1]'),T('countdown(0) não entrega nada','list(countdown(0)) == []'),TEM('yield','Usa yield')],
  h:'Na lacuna: yield n',s:r`def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))`},
 {t:'Preguiça boa',ve:'O gerador só trabalha quando alguém pede. Por isso ele pode até ser infinito: ninguém vai pedir todos.',
  l:'Um gerador com `while True` nunca acaba, e tudo bem: ele só calcula o próximo quando você pede. Para pegar só alguns itens use `itertools.islice(gerador, quantos)`. O código depois do `yield` só roda no próximo pedido.',
  x:r`import itertools

def numbers():
    n = 1
    while True:
        print("  (calculando", n, ")")
        yield n
        n += 1

for x in itertools.islice(numbers(), 3):
    print("recebi", x)`,
  task:'Escreva o gerador infinito ticket_ids() que entrega "T-1", "T-2", "T-3"... para sempre. Mostre os 3 primeiros com islice.',
  c:r`import itertools

def ticket_ids():
    # seu código aqui (use while True e yield)
    pass

for t in itertools.islice(ticket_ids(), 3):
    print(t)
`,ts:[O('T-1\nT-2\nT-3'),T('O 100º número é T-100','list(__import__("itertools").islice(ticket_ids(), 100))[-1] == "T-100"'),TEM('while True','Usa while True')],
  h:'n = 1; while True: yield "T-" + str(n); n += 1',s:r`import itertools

def ticket_ids():
    n = 1
    while True:
        yield "T-" + str(n)
        n += 1

for t in itertools.islice(ticket_ids(), 3):
    print(t)`},
 {t:'Expressão geradora',ve:'É uma compreensão de lista com parênteses no lugar dos colchetes: em vez de montar a lista toda, vai entregando um por um.',
  l:'`[x * 2 for x in nums]` monta uma lista inteira na memória. `(x * 2 for x in nums)` é uma **expressão geradora**: mesma ideia, mas preguiçosa. Funções como `sum()`, `max()` e `any()` aceitam direto, sem parênteses extras: `sum(x for x in nums if x > 0)`.',
  x:r`sizes = [120, 5000, 80, 9000]
print(sum(s for s in sizes if s > 1000))
print(any(s > 8000 for s in sizes))`,
  task:'Complete com expressões geradoras: big_total é a soma dos tamanhos acima de 1000 bytes, e has_huge diz se algum arquivo passa de 1.000.000.',
  c:r`sizes = [512, 2048, 1_500_000, 700, 4096]
big_total = sum(___)
has_huge = any(___)
print(big_total, has_huge)
`,ts:[T('big_total = 1.506.144','big_total == 1506144'),T('has_huge é True','has_huge is True'),T('Sem lista nova: só a expressão geradora','_src.count("[") == 1')],
  h:'sum(s for s in sizes if s > 1000) e any(s > 1_000_000 for s in sizes)',s:r`sizes = [512, 2048, 1_500_000, 700, 4096]
big_total = sum(s for s in sizes if s > 1000)
has_huge = any(s > 1_000_000 for s in sizes)
print(big_total, has_huge)`},
 {t:'Filtrando um fluxo',ve:'Pense numa peneira na esteira: as linhas passam, só as que interessam caem do outro lado.',
  l:'Um gerador pode receber outro fluxo (uma lista, um arquivo, outro gerador) e entregar só uma parte dele, já transformada. Ele não precisa saber de onde as linhas vêm.',
  x:r`def errors(lines):
    for line in lines:
        if "ERROR" in line:
            yield line.strip()

log = ["INFO start", "ERROR disk full", "INFO ok", "ERROR no memory"]
print(list(errors(log)))`,
  task:'Escreva o gerador failed_users(lines): para cada linha que começa com "FAIL", entregue só o nome depois de "user=". Ex.: "FAIL user=bob" entrega "bob".',
  c:r`def failed_users(lines):
    # seu código aqui
    pass

log = ["FAIL user=ana", "OK user=bia", "FAIL user=caio", "OK user=ana"]
print(list(failed_users(log)))
`,ts:[O("['ana', 'caio']"),T('Funciona com outro log','list(failed_users(["OK user=x", "FAIL user=root", "FAIL user=admin"])) == ["root", "admin"]'),T('É um gerador (usa yield)','__import__("inspect").isgeneratorfunction(failed_users)')],
  h:'for line in lines: if line.startswith("FAIL"): yield line.split("user=")[1]',s:r`def failed_users(lines):
    for line in lines:
        if line.startswith("FAIL"):
            yield line.split("user=")[1]

log = ["FAIL user=ana", "OK user=bia", "FAIL user=caio", "OK user=ana"]
print(list(failed_users(log)))`},
 {t:'Linha de montagem',ve:'Cada gerador faz uma tarefa pequena e passa adiante, como estações numa fábrica: corta, pinta, embala.',
  l:'Geradores se encaixam: a saída de um vira a entrada do próximo. `parse(lines)` transforma texto em dicionários; `only_level(registros, nivel)` filtra. Nada é processado até alguém pedir o resultado no fim.',
  x:r`def parse(lines):
    for line in lines:
        level, msg = line.split(" ", 1)
        yield {"level": level, "msg": msg}

log = ["WARN disk 90%", "INFO ok"]
for rec in parse(log):
    print(rec)`,
  task:'O parse já está pronto. Escreva only_level(records, level), que entrega só os registros com aquele nível, e monte a linha: high = os textos (msg) dos registros HIGH, numa lista.',
  c:r`def parse(lines):
    for line in lines:
        level, msg = line.split(" ", 1)
        yield {"level": level, "msg": msg}

def only_level(records, level):
    # seu código aqui
    pass

log = ["HIGH root login", "LOW new device", "HIGH tor exit node", "MEDIUM port scan"]
high = [r["msg"] for r in only_level(parse(log), "HIGH")]
print(high)
`,ts:[T('high tem os 2 textos HIGH','high == ["root login", "tor exit node"]'),T('only_level funciona com outro nível','[r["msg"] for r in only_level(parse(["LOW a", "LOW b", "HIGH c"]), "LOW")] == ["a", "b"]'),T('only_level é um gerador','__import__("inspect").isgeneratorfunction(only_level)')],
  h:'for rec in records: if rec["level"] == level: yield rec',s:r`def parse(lines):
    for line in lines:
        level, msg = line.split(" ", 1)
        yield {"level": level, "msg": msg}

def only_level(records, level):
    for rec in records:
        if rec["level"] == level:
            yield rec

log = ["HIGH root login", "LOW new device", "HIGH tor exit node", "MEDIUM port scan"]
high = [r["msg"] for r in only_level(parse(log), "HIGH")]
print(high)`},
 {t:'yield from',ve:'yield from é como dizer "agora quem entrega é esse outro aqui" e passar a vez até ele acabar.',
  l:'`yield from outro` entrega, um por um, todos os itens de outro iterável (lista ou gerador). Serve para "achatar" listas dentro de listas.',
  x:r`def flat(groups):
    for g in groups:
        yield from g

print(list(flat([[1, 2], [3], [4, 5]])))`,
  task:'Escreva all_hosts(networks): networks é um dicionário rede → lista de hosts. Entregue todos os hosts, rede por rede, usando yield from.',
  c:r`def all_hosts(networks):
    # seu código aqui
    pass

nets = {"dmz": ["web1", "web2"], "lan": ["pc1"], "lab": ["kali", "win10"]}
print(list(all_hosts(nets)))
`,ts:[O("['web1', 'web2', 'pc1', 'kali', 'win10']"),T('Funciona com outras redes','list(all_hosts({"a": ["x"], "b": []})) == ["x"]'),TEM('yield from','Usa yield from')],
  h:'for hosts in networks.values(): yield from hosts',s:r`def all_hosts(networks):
    for hosts in networks.values():
        yield from hosts

nets = {"dmz": ["web1", "web2"], "lan": ["pc1"], "lab": ["kali", "win10"]}
print(list(all_hosts(nets)))`},
 {t:'Arquivo gigante, memória pequena',ve:'Ler um arquivo inteiro de uma vez é encher a mesa de papel. Com o gerador você lê uma folha, anota e joga fora.',
  l:'`for line in arquivo:` já lê **uma linha por vez**. Embrulhando isso num gerador, você processa arquivos de vários gigabytes com pouca memória. `line.rstrip("\\n")` tira a quebra de linha do fim.',
  x:r`with open("demo.log", "w") as f:
    f.write("a\nb\nc\n")

def read_lines(path):
    with open(path) as f:
        for line in f:
            yield line.rstrip("\n")

print(list(read_lines("demo.log")))`,
  task:'Escreva read_lines(path), um gerador de linhas sem o \\n, e deny_count(path), que conta quantas linhas têm "DENY", usando read_lines e sum com expressão geradora.',
  c:r`with open("firewall.log", "w") as f:
    f.write("ALLOW 10.0.0.2:443\nDENY 45.83.64.1:22\nDENY 45.83.64.1:23\nALLOW 10.0.0.3:80\nDENY 185.220.101.4:3389\n")

def read_lines(path):
    # seu código aqui
    pass

def deny_count(path):
    # seu código aqui
    pass

print(deny_count("firewall.log"))
`,ts:[O('3'),T('Funciona com outro arquivo','open("fw2.log", "w").write("DENY a\\nDENY b\\nALLOW c\\nDENY d\\nDENY e\\n") and deny_count("fw2.log") == 4'),T('read_lines tira o \\n','list(read_lines("fw2.log"))[0] == "DENY a"'),T('read_lines é um gerador','__import__("inspect").isgeneratorfunction(read_lines)'),TEM('sum(','Usa sum')],
  h:'deny_count: return sum(1 for line in read_lines(path) if "DENY" in line)',s:r`with open("firewall.log", "w") as f:
    f.write("ALLOW 10.0.0.2:443\nDENY 45.83.64.1:22\nDENY 45.83.64.1:23\nALLOW 10.0.0.3:80\nDENY 185.220.101.4:3389\n")

def read_lines(path):
    with open(path) as f:
        for line in f:
            yield line.rstrip("\n")

def deny_count(path):
    return sum(1 for line in read_lines(path) if "DENY" in line)

print(deny_count("firewall.log"))`},
 {t:'Rajadas com groupby',ve:'groupby junta vizinhos iguais, como contar quantas vezes seguidas a mesma pessoa bateu na porta.',
  l:'`itertools.groupby(itens, key=função)` junta itens **seguidos** que têm a mesma chave. Ele entrega pares (chave, grupo); o grupo é um iterador: use `len(list(grupo))` ou `sum(1 for _ in grupo)` para contar. Ótimo para achar força bruta: várias falhas seguidas do mesmo usuário.',
  x:r`from itertools import groupby
events = ["ana", "ana", "bia", "ana"]
for user, grp in groupby(events):
    print(user, len(list(grp)))`,
  task:'Escreva bursts(events, limit): events é uma lista de (usuario, "FAIL" ou "OK"). Devolva a lista de (usuario, quantas) para cada sequência de FAILs seguidos do mesmo usuário que tenha pelo menos limit falhas.',
  c:r`from itertools import groupby

def bursts(events, limit):
    # seu código aqui
    pass

evs = [("ana", "FAIL"), ("ana", "FAIL"), ("ana", "FAIL"), ("ana", "OK"),
       ("root", "FAIL"), ("root", "FAIL"), ("bia", "FAIL"), ("root", "FAIL")]
print(bursts(evs, 2))
`,ts:[O("[('ana', 3), ('root', 2)]"),T('Com limit 3 só sobra a ana','bursts(evs, 3) == [("ana", 3)]'),T('Funciona com outros eventos','bursts([("x","FAIL")]*4 + [("x","OK")] + [("x","FAIL")]*4, 4) == [("x", 4), ("x", 4)]'),TEM('groupby(','Usa groupby')],
  h:'Agrupe por evento inteiro: for (user, st), grp in groupby(events): n = len(list(grp)); if st == "FAIL" and n >= limit: guarde (user, n)',
  s:r`from itertools import groupby

def bursts(events, limit):
    out = []
    for (user, status), grp in groupby(events):
        n = len(list(grp))
        if status == "FAIL" and n >= limit:
            out.append((user, n))
    return out

evs = [("ana", "FAIL"), ("ana", "FAIL"), ("ana", "FAIL"), ("ana", "OK"),
       ("root", "FAIL"), ("root", "FAIL"), ("bia", "FAIL"), ("root", "FAIL")]
print(bursts(evs, 2))`},
 {t:'Do zero: detector de varredura',ve:'Agora sem andaime: a página está em branco e o programa é seu.',
  l:'Um **port scan** é quando um IP tenta muitas portas diferentes. Você vai escrever um detector que lê o fluxo de conexões e avisa **na hora**, sem esperar o fim do log. Pense: um dicionário IP → conjunto de portas, e um conjunto dos IPs já avisados.',
  x:r`seen = {}
seen.setdefault("1.2.3.4", set()).add(22)
print(seen)`,
  task:'Escreva o gerador scan_alerts(stream, limit). stream entrega pares (ip, porta). Assim que um IP tiver tentado limit portas DIFERENTES, entregue esse IP (uma vez só). Mostre a lista para o fluxo de exemplo com limit 3.',
  c:'',ts:[T('Com o fluxo de exemplo e limit 3, avisa 45.83.64.1','list(scan_alerts([("45.83.64.1",22),("10.0.0.2",443),("45.83.64.1",23),("45.83.64.1",22),("45.83.64.1",80),("10.0.0.2",443),("45.83.64.1",8080)], 3)) == ["45.83.64.1"]'),T('Avisa na ordem em que cada IP passou do limite','list(scan_alerts([("a",1),("b",1),("b",2),("a",2)], 2)) == ["b", "a"]'),T('Avisa na hora (funciona com fluxo infinito)','next(scan_alerts((("x", p) for p in __import__("itertools").count()), 5)) == "x"'),T('É um gerador','__import__("inspect").isgeneratorfunction(scan_alerts)')],
  h:'ports = {}; alerted = set(); for ip, port in stream: ports.setdefault(ip, set()).add(port); if len(ports[ip]) >= limit and ip not in alerted: alerted.add(ip); yield ip',
  s:r`def scan_alerts(stream, limit):
    ports = {}
    alerted = set()
    for ip, port in stream:
        ports.setdefault(ip, set()).add(port)
        if len(ports[ip]) >= limit and ip not in alerted:
            alerted.add(ip)
            yield ip

flow = [("45.83.64.1", 22), ("10.0.0.2", 443), ("45.83.64.1", 23), ("45.83.64.1", 80)]
print(list(scan_alerts(flow, 3)))`},
]);

/* ---------------- Capítulo 17: expressões regulares com re ---------------- */
M('p17','Py 17 · Regex com re','P17','#ff7ad9','Caçar padrões em logs: IPs, usuários, cartões vazados e ataques escondidos na URL.',[
 {t:'re.search',ve:'Uma regex é um "procura" com curinga: em vez de procurar a palavra exata, você descreve o formato do que quer achar.',
  l:'`re.search(padrao, texto)` procura o padrão em qualquer lugar do texto. Se acha, devolve um **match**; `m.group()` é o pedaço achado. Se não acha, devolve `None`. Escreva o padrão com **r** na frente (`r"..."`): assim a barra invertida não vira outra coisa. `\\d` é um dígito, `+` é "um ou mais".',
  x:r`import re
m = re.search(r"\d+", "port 8080 open")
print(m.group())`,
  task:'Complete o padrão para achar o primeiro IP da linha (quatro grupos de dígitos separados por ponto; o ponto literal é \\.) e mostre o IP.',
  c:r`import re
line = "2026-12-18 03:12 DENY src=185.220.101.4 dst=10.0.0.5 port=22"
m = re.search(r"___", line)
print(m.group())
`,ts:[O('185.220.101.4'),T('O padrão acha IP em outra linha','__import__("re").search(_src.split(\'r"\')[1].split(\'"\')[0], "x 8.8.4.4 y").group() == "8.8.4.4"')],
  h:'r"\\d+\\.\\d+\\.\\d+\\.\\d+"',s:r`import re
line = "2026-12-18 03:12 DENY src=185.220.101.4 dst=10.0.0.5 port=22"
m = re.search(r"\d+\.\d+\.\d+\.\d+", line)
print(m.group())`},
 {t:'Classes de caracteres',ve:'São os curingas: \\d qualquer dígito, \\w letra ou número, \\s espaço, [A-Z] uma letra maiúscula.',
  l:'Classes prontas: `\\d` dígito, `\\w` letra/número/_ , `\\s` espaço. Com colchetes você monta a sua: `[A-Z]` maiúscula, `[!@#$%]` um desses símbolos. Como `re.search` devolve `None` quando não acha, `re.search(...) is not None` vira um True/False.',
  x:r`import re
print(re.search(r"[A-Z]", "abc") is not None)
print(re.search(r"[A-Z]", "aBc") is not None)`,
  task:'Escreva strong_enough(pw): True só se a senha tiver pelo menos uma maiúscula, uma minúscula, um dígito e um destes símbolos: !@#$%&*',
  c:r`import re

def strong_enough(pw):
    # seu código aqui
    pass

print(strong_enough("Aurora#2026"), strong_enough("aurora2026"))
`,ts:[O('True False'),T('Recusa senha sem símbolo','strong_enough("Aurora2026") is False'),T('Recusa senha sem maiúscula','strong_enough("aurora#2026") is False'),T('Recusa senha sem dígito','strong_enough("Aurora#abc") is False'),T('Aceita outra senha forte','strong_enough("x9*Y") is True')],
  h:'return all(re.search(p, pw) for p in [r"[A-Z]", r"[a-z]", r"\\d", r"[!@#$%&*]"])',s:r`import re

def strong_enough(pw):
    checks = [r"[A-Z]", r"[a-z]", r"\d", r"[!@#$%&*]"]
    return all(re.search(p, pw) is not None for p in checks)

print(strong_enough("Aurora#2026"), strong_enough("aurora2026"))`},
 {t:'re.findall',ve:'search acha o primeiro. findall é a rede de pesca: traz todos de uma vez, numa lista.',
  l:'`re.findall(padrao, texto)` devolve a **lista** de todos os pedaços que casam. `\\b` marca a "borda" de uma palavra, para não pegar pedaço de número maior. `{1,3}` quer dizer "de 1 a 3 vezes".',
  x:r`import re
print(re.findall(r"\b\d{3}\b", "codes 404 and 500, not 12345"))`,
  task:'Escreva ips(text): devolve a lista de todos os IPs do texto, na ordem, usando \\d{1,3}.',
  c:r`import re

def ips(text):
    # seu código aqui
    pass

log = """Dec 18 sshd: Failed password from 45.83.64.1
Dec 18 sshd: Accepted password from 10.0.0.2
Dec 18 sshd: Failed password from 185.220.101.4"""
print(ips(log))
`,ts:[O("['45.83.64.1', '10.0.0.2', '185.220.101.4']"),T('Funciona com outro texto','ips("a 1.2.3.4 b 255.255.255.0") == ["1.2.3.4", "255.255.255.0"]'),T('Texto sem IP dá lista vazia','ips("nada aqui") == []'),TEM('findall','Usa findall')],
  h:'return re.findall(r"\\b\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\b", text)',s:r`import re

def ips(text):
    return re.findall(r"\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b", text)

log = """Dec 18 sshd: Failed password from 45.83.64.1
Dec 18 sshd: Accepted password from 10.0.0.2
Dec 18 sshd: Failed password from 185.220.101.4"""
print(ips(log))`},
 {t:'Grupos ( )',ve:'Parênteses são saquinhos: você marca as partes que quer guardar separadas.',
  l:'Parênteses no padrão criam **grupos**. `m.group(1)` é o primeiro grupo, `m.group(2)` o segundo, e `m.groups()` devolve todos numa tupla. Assim você acha a linha **e** já separa as partes.',
  x:r`import re
m = re.search(r"user=(\w+) ip=(\S+)", "FAIL user=bob ip=10.0.0.7")
print(m.group(1), m.group(2))
print(m.groups())`,
  task:'Escreva parse_fail(line): para "FAIL user=X ip=Y" devolva a tupla (X, Y); se a linha não for de falha nesse formato, devolva None.',
  c:r`import re

def parse_fail(line):
    # seu código aqui
    pass

print(parse_fail("2026-12-18 10:02 FAIL user=root ip=45.83.64.1"))
print(parse_fail("2026-12-18 10:03 OK user=ana ip=10.0.0.2"))
`,ts:[O("('root', '45.83.64.1')\nNone"),T('Funciona com outra linha','parse_fail("FAIL user=admin_2 ip=1.1.1.1") == ("admin_2", "1.1.1.1")'),T('Linha qualquer dá None','parse_fail("hello") is None')],
  h:'m = re.search(r"FAIL user=(\\w+) ip=(\\S+)", line); return m.groups() if m else None',s:r`import re

def parse_fail(line):
    m = re.search(r"FAIL user=(\w+) ip=(\S+)", line)
    return m.groups() if m else None

print(parse_fail("2026-12-18 10:02 FAIL user=root ip=45.83.64.1"))
print(parse_fail("2026-12-18 10:03 OK user=ana ip=10.0.0.2"))`},
 {t:'Grupos com nome',ve:'Em vez de lembrar "o grupo 3 era a mensagem", você põe uma etiqueta no saquinho.',
  l:'`(?P<nome>...)` é um grupo com nome. Depois use `m["nome"]` ou `m.groupdict()`, que devolve um dicionário com todos. O código fica muito mais fácil de ler.',
  x:r`import re
m = re.search(r"(?P<hour>\d\d):(?P<min>\d\d)", "at 03:12")
print(m["hour"], m.groupdict())`,
  task:'Escreva parse(line) para linhas como "2026-12-18 WARN disk almost full": devolva o dicionário com date, level e msg, usando grupos com nome e groupdict(). Linha fora do formato devolve None.',
  c:r`import re

def parse(line):
    m = re.fullmatch(r"(?P<date>___) (?P<level>___) (?P<msg>.+)", line)
    ___

print(parse("2026-12-18 WARN disk almost full"))
`,ts:[O("{'date': '2026-12-18', 'level': 'WARN', 'msg': 'disk almost full'}"),T('Funciona com outra linha','parse("2025-01-02 ERROR db down") == {"date": "2025-01-02", "level": "ERROR", "msg": "db down"}'),T('Linha fora do formato dá None','parse("oops") is None'),TEM('groupdict','Usa groupdict')],
  h:'date: \\d{4}-\\d{2}-\\d{2}; level: [A-Z]+; depois: return m.groupdict() if m else None',s:r`import re

def parse(line):
    m = re.fullmatch(r"(?P<date>\d{4}-\d{2}-\d{2}) (?P<level>[A-Z]+) (?P<msg>.+)", line)
    return m.groupdict() if m else None

print(parse("2026-12-18 WARN disk almost full"))`},
 {t:'fullmatch: lista branca',ve:'Validar entrada é como o segurança da porta com a lista de convidados: só entra quem está no formato certo, o resto fica fora.',
  l:'`re.search` acha o padrão em **qualquer parte**, então "bob; DROP TABLE" ainda "contém" um nome. Para validar, use `re.fullmatch`: o texto **inteiro** tem que casar. `{3,16}` é "de 3 a 16 vezes". Isso é uma **lista branca** (allowlist): você diz o que é permitido, e todo o resto é recusado. É a defesa mais forte contra entrada maliciosa.',
  x:r`import re
print(re.search(r"\w+", "bob; DROP TABLE users") is not None)
print(re.fullmatch(r"\w+", "bob; DROP TABLE users") is not None)`,
  task:'Escreva valid_username(u): True só se tiver de 3 a 16 caracteres, apenas letras sem acento, dígitos ou _, e começar com letra.',
  c:r`import re

def valid_username(u):
    # seu código aqui
    pass

for u in ["thai_qa", "x", "bob; DROP TABLE users", "9lives", "a" * 17]:
    print(u[:12], valid_username(u))
`,ts:[T('Aceita thai_qa e Neo2026','valid_username("thai_qa") and valid_username("Neo2026")'),T('Recusa injeção','not valid_username("bob; DROP TABLE users") and not valid_username("admin\'--")'),T('Recusa curto, longo e começo com dígito','not valid_username("ab") and not valid_username("a"*17) and not valid_username("9lives")'),T('Aceita no limite de 16','valid_username("a"*16)'),T('Recusa quebra de linha no fim','not valid_username("admin\\n")'),TEM('fullmatch','Usa fullmatch')],
  h:'re.fullmatch(r"[A-Za-z][A-Za-z0-9_]{2,15}", u) is not None',s:r`import re

def valid_username(u):
    return re.fullmatch(r"[A-Za-z][A-Za-z0-9_]{2,15}", u) is not None

for u in ["thai_qa", "x", "bob; DROP TABLE users", "9lives", "a" * 17]:
    print(u[:12], valid_username(u))`},
 {t:'re.sub: mascarando dados',ve:'re.sub é o marca-texto preto: acha o padrão e cobre, deixando só o que pode aparecer.',
  l:'`re.sub(padrao, troca, texto)` substitui tudo o que casar. Na troca, `\\1` é o grupo 1. Logs nunca devem mostrar o cartão inteiro (regra PCI): mostre só os 4 últimos dígitos. `[ -]?` é "um espaço ou hífen, ou nada".',
  x:r`import re
print(re.sub(r"\d", "#", "pin 1234"))
print(re.sub(r"(\w+)@(\w+)", r"***@\2", "mail ana@aurora"))`,
  task:'Escreva mask_cards(text): troque cada cartão de 16 dígitos (em 4 blocos, separados ou não por espaço ou hífen) por "**** **** **** " + os 4 últimos dígitos.',
  c:r`import re

def mask_cards(text):
    # seu código aqui
    pass

print(mask_cards("paid with 4111 1111 1111 1234 ok"))
print(mask_cards("card=5500-0000-0000-9876;card2=4000000000005555"))
`,ts:[O('paid with **** **** **** 1234 ok\ncard=**** **** **** 9876;card2=**** **** **** 5555'),T('Não mexe em número curto','mask_cards("order 12345") == "order 12345"'),T('Não sobra nenhum número de cartão','"4111" not in mask_cards("4111 2222 3333 4444")')],
  h:'re.sub(r"\\d{4}[ -]?\\d{4}[ -]?\\d{4}[ -]?(\\d{4})", r"**** **** **** \\1", text)',s:r`import re

def mask_cards(text):
    return re.sub(r"\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?(\d{4})", r"**** **** **** \1", text)

print(mask_cards("paid with 4111 1111 1111 1234 ok"))
print(mask_cards("card=5500-0000-0000-9876;card2=4000000000005555"))`},
 {t:'compile e flags',ve:'Compilar é preparar o crachá uma vez e usar o dia inteiro, em vez de fazer um novo para cada visita.',
  l:'`re.compile(padrao, flags)` prepara o padrão uma vez; depois use `PADRAO.search(texto)`. A flag `re.IGNORECASE` ignora maiúsculas, porque o atacante escreve "UnIoN SeLeCt" para enganar filtros. `|` quer dizer "ou". Isso é um **IDS** simples (sistema de detecção de intrusão).',
  x:r`import re
BAD = re.compile(r"<script|onerror=", re.IGNORECASE)
print(bool(BAD.search("/p?q=<ScRiPt>alert(1)")))`,
  task:'Crie SQLI = re.compile(...) que pega: union seguido de espaço(s) e select; or 1=1 (com espaços opcionais em volta do =); e o comentário --. Escreva is_suspicious(url) usando SQLI.',
  c:r`import re

SQLI = re.compile(r"___", re.IGNORECASE)

def is_suspicious(url):
    ___

for u in ["/item?id=5", "/item?id=5 UNION   SELECT pass FROM users", "/login?u=admin'--", "/q?x=1 Or 1 = 1"]:
    print(is_suspicious(u))
`,ts:[O('False\nTrue\nTrue\nTrue'),T('Pega uNiOn sElEcT','is_suspicious("/a?b=1 uNiOn sElEcT 1")'),T('Não acusa texto inocente','not is_suspicious("/blog/reunion-selection") and not is_suspicious("/store?color=orange")'),TEM('re.compile','Usa re.compile')],
  h:'r"union\\s+select|or\\s*1\\s*=\\s*1|--" e return SQLI.search(url) is not None. Para não pegar "reunion-selection", exija o espaço com \\s+.',
  s:r`import re

SQLI = re.compile(r"union\s+select|\bor\s*1\s*=\s*1|--", re.IGNORECASE)

def is_suspicious(url):
    return SQLI.search(url) is not None

for u in ["/item?id=5", "/item?id=5 UNION   SELECT pass FROM users", "/login?u=admin'--", "/q?x=1 Or 1 = 1"]:
    print(is_suspicious(u))`},
 {t:'finditer + Counter',ve:'finditer entrega um achado de cada vez (como um gerador!), e o Counter é o placar que conta quem apareceu mais.',
  l:'`re.finditer` é o `findall` preguiçoso: entrega um match por vez, com grupos. `collections.Counter` conta coisas: `c[ip] += 1`, e `c.most_common()` devolve do maior para o menor.',
  x:r`import re
from collections import Counter
c = Counter(m.group(1) for m in re.finditer(r"from (\S+)", "from a from b from a"))
print(c.most_common())`,
  task:'Escreva attackers(text, limit): conte as linhas "Failed password for ... from IP" por IP e devolva a lista de (ip, falhas) dos IPs com pelo menos limit falhas, do maior para o menor.',
  c:r`import re
from collections import Counter

def attackers(text, limit):
    # seu código aqui
    pass

auth = """Failed password for root from 45.83.64.1 port 51122
Failed password for admin from 45.83.64.1 port 51123
Accepted password for ana from 10.0.0.2 port 40000
Failed password for root from 185.220.101.4 port 1222
Failed password for root from 45.83.64.1 port 51124
Failed password for test from 185.220.101.4 port 1223"""
print(attackers(auth, 2))
`,ts:[O("[('45.83.64.1', 3), ('185.220.101.4', 2)]"),T('Com limit 3 sobra um IP','attackers(auth, 3) == [("45.83.64.1", 3)]'),T('Não conta senha aceita','attackers("Accepted password for a from 1.1.1.1 port 1\\n" * 5, 1) == []'),TEM('finditer','Usa finditer')],
  h:'c = Counter(m.group(1) for m in re.finditer(r"Failed password for \\S+ from (\\S+)", text)); return [(ip, n) for ip, n in c.most_common() if n >= limit]',
  s:r`import re
from collections import Counter

def attackers(text, limit):
    c = Counter(m.group(1) for m in re.finditer(r"Failed password for \S+ from (\S+)", text))
    return [(ip, n) for ip, n in c.most_common() if n >= limit]

auth = """Failed password for root from 45.83.64.1 port 51122
Failed password for admin from 45.83.64.1 port 51123
Accepted password for ana from 10.0.0.2 port 40000
Failed password for root from 185.220.101.4 port 1222
Failed password for root from 45.83.64.1 port 51124
Failed password for test from 185.220.101.4 port 1223"""
print(attackers(auth, 2))`},
 {t:'Do zero: log de servidor web',ve:'Página em branco de novo. Esse é o tipo de script que analista de segurança escreve de verdade.',
  l:'Uma linha de log de acesso (formato "combined" do Apache/Nginx) é assim: `45.83.64.1 - - [18/Dec/2026:03:12:01 +0000] "GET /admin HTTP/1.1" 404 512`. Ela tem IP, data entre colchetes, o pedido entre aspas (método, caminho, versão), o status e o tamanho. Linhas quebradas acontecem: seu código não pode cair por causa delas.',
  x:r`line = '10.0.0.2 - - [18/Dec/2026:03:12:01 +0000] "GET / HTTP/1.1" 200 1024'
print(line.split('"'))`,
  task:'Escreva parse_access(line), que devolve o dicionário {"ip", "method", "path", "status" (int), "size" (int)} ou None se a linha não estiver no formato; e top_404(lines, n), que devolve a lista dos n IPs com mais respostas 404, como [(ip, quantas)], do maior para o menor.',
  c:'',ts:[T('parse_access lê uma linha boa','parse_access(\'45.83.64.1 - - [18/Dec/2026:03:12:01 +0000] "GET /admin HTTP/1.1" 404 512\') == {"ip": "45.83.64.1", "method": "GET", "path": "/admin", "status": 404, "size": 512}'),T('parse_access devolve None para linha quebrada','parse_access("lixo no log") is None and parse_access(\'1.1.1.1 - - [x] "GET /" 200\') is None'),
   T('top_404 conta certo e ignora linhas quebradas','top_404([\'1.1.1.1 - - [d] "GET /a HTTP/1.1" 404 1\', \'2.2.2.2 - - [d] "GET /b HTTP/1.1" 404 1\', \'1.1.1.1 - - [d] "POST /c HTTP/1.1" 404 9\', \'1.1.1.1 - - [d] "GET / HTTP/1.1" 200 5\', "broken"], 1) == [("1.1.1.1", 2)]'),
   T('top_404 com n maior que o número de IPs','len(top_404([\'3.3.3.3 - - [d] "GET /x HTTP/1.1" 404 0\'], 5)) == 1')],
  h:'Padrão: r\'(\\S+) \\S+ \\S+ \\[[^\\]]*\\] "(\\w+) (\\S+) [^"]*" (\\d{3}) (\\d+)\' com fullmatch. Para top_404, Counter dos IPs com status 404 e .most_common(n).',
  s:r`import re
from collections import Counter

ACCESS = re.compile(r'(\S+) \S+ \S+ \[[^\]]*\] "(\w+) (\S+) [^"]*" (\d{3}) (\d+)')

def parse_access(line):
    m = ACCESS.fullmatch(line.strip())
    if not m:
        return None
    ip, method, path, status, size = m.groups()
    return {"ip": ip, "method": method, "path": path, "status": int(status), "size": int(size)}

def top_404(lines, n):
    c = Counter()
    for line in lines:
        rec = parse_access(line)
        if rec and rec["status"] == 404:
            c[rec["ip"]] += 1
    return c.most_common(n)

print(parse_access('45.83.64.1 - - [18/Dec/2026:03:12:01 +0000] "GET /admin HTTP/1.1" 404 512'))`},
]);

/* ---------------- Capítulo 18: hashes e segredos ---------------- */
const PWNED=r`
import hashlib as _h
_LEAK = {"123456": 37359195, "password": 9545824, "qwerty": 3946737, "dragon": 1145, "aurora2026": 3}
_queries = []
def range_query(prefix):
    """API simulada no estilo Have I Been Pwned: recebe os 5 primeiros caracteres do SHA-1 e devolve linhas SUFIXO:CONTAGEM."""
    _queries.append(prefix)
    prefix = prefix.upper()
    out = []
    for pw, n in _LEAK.items():
        hx = _h.sha1(pw.encode()).hexdigest().upper()
        if hx.startswith(prefix):
            out.append(hx[5:] + ":" + str(n))
    for i in range(25):
        out.append(_h.sha1((prefix + str(i)).encode()).hexdigest().upper()[5:] + ":" + str(i + 1))
    return out
`;
const PBK=r`
import hashlib as _hl
if not hasattr(_hl, "pbkdf2_hmac"):
    # o Python do navegador (Pyodide) vem sem pbkdf2_hmac: esta é a mesma conta, em Python puro
    _T5C = bytes((x ^ 0x5C) for x in range(256))
    _T36 = bytes((x ^ 0x36) for x in range(256))
    def _pbkdf2_hmac(hash_name, password, salt, iterations, dklen=None):
        inner, outer = _hl.new(hash_name), _hl.new(hash_name)
        bs = inner.block_size
        if len(password) > bs:
            password = _hl.new(hash_name, password).digest()
        password = password + b"\x00" * (bs - len(password))
        inner.update(password.translate(_T36))
        outer.update(password.translate(_T5C))
        def prf(msg):
            i, o = inner.copy(), outer.copy()
            i.update(msg)
            o.update(i.digest())
            return o.digest()
        dklen = dklen or outer.digest_size
        dkey, loop = b"", 1
        while len(dkey) < dklen:
            prev = prf(salt + loop.to_bytes(4, "big"))
            acc = int.from_bytes(prev, "big")
            for _ in range(iterations - 1):
                prev = prf(prev)
                acc ^= int.from_bytes(prev, "big")
            loop += 1
            dkey += acc.to_bytes(inner.digest_size, "big")
        return dkey[:dklen]
    _hl.pbkdf2_hmac = _pbkdf2_hmac
`;
const HL='__import__("hashlib")';
M('p18','Py 18 · Hashes e segredos','P18','#ffb347','hashlib, hmac e secrets: provar que um arquivo não foi mexido, guardar senhas do jeito certo e assinar mensagens.',[
 {t:'Primeiro hash',ve:'Um hash é a impressão digital de um texto: sempre igual para o mesmo texto, e não dá para voltar dela para o texto.',
  l:'`hashlib.sha256(dados).hexdigest()` devolve a impressão digital em 64 letras e números (hexadecimal). O hash trabalha com **bytes**: `b"texto"` é um texto em bytes. Mesmo texto, mesmo hash, sempre.',
  x:r`import hashlib
print(hashlib.sha256(b"hello").hexdigest())
print(hashlib.sha256(b"hello").hexdigest() == hashlib.sha256(b"hello").hexdigest())`,
  task:'Complete: mostre o SHA-256 (em hexadecimal) dos bytes b"aurora".',
  c:r`import hashlib
digest = hashlib.___(b"aurora").___()
print(digest)
`,ts:[T('Mostra o SHA-256 certo','_out.strip() == '+HL+'.sha256(b"aurora").hexdigest()'),T('digest tem 64 caracteres','len(digest) == 64')],
  h:'hashlib.sha256(b"aurora").hexdigest()',s:r`import hashlib
digest = hashlib.sha256(b"aurora").hexdigest()
print(digest)`},
 {t:'Texto vira bytes: encode',ve:'O hash só entende bytes. encode() é o tradutor: transforma o texto em bytes, letra por letra.',
  l:'Para um texto qualquer (variável), use `texto.encode("utf-8")`. Sempre diga **utf-8**: assim "ação" vira os mesmos bytes em qualquer computador, e o hash bate.',
  x:r`word = "ação"
print(word.encode("utf-8"))`,
  task:'Escreva sha256_text(s): devolve o SHA-256 em hexadecimal de um texto, usando utf-8.',
  c:r`import hashlib

def sha256_text(s):
    # seu código aqui
    pass

print(sha256_text("ação"))
`,ts:[T('Hash certo para "ação"','sha256_text("ação") == '+HL+'.sha256("ação".encode("utf-8")).hexdigest()'),T('Hash certo para outro texto','sha256_text("Estação Aurora") == '+HL+'.sha256("Estação Aurora".encode()).hexdigest()'),TEM('encode','Usa encode')],
  h:'return hashlib.sha256(s.encode("utf-8")).hexdigest()',s:r`import hashlib

def sha256_text(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()

print(sha256_text("ação"))`},
 {t:'Efeito avalanche',ve:'Mude uma vírgula e a impressão digital fica irreconhecível. Por isso o hash denuncia qualquer alteração.',
  l:'Em um bom hash, trocar **um** caractere muda quase todos os caracteres do resultado. Isso se chama **efeito avalanche**. `zip(a, b)` anda nos dois textos juntos, letra a letra.',
  x:r`import hashlib
print(hashlib.sha256(b"cat").hexdigest()[:16])
print(hashlib.sha256(b"cau").hexdigest()[:16])`,
  task:'Calcule h1 e h2, os SHA-256 de "transfer 100" e "transfer 900", e diff: quantas posições dos dois textos hexadecimais são diferentes. Mostre diff.',
  c:r`import hashlib
h1 = ___
h2 = ___
diff = ___
print(diff)
`,ts:[T('h1 e h2 certos','h1 == '+HL+'.sha256(b"transfer 100").hexdigest() and h2 == '+HL+'.sha256(b"transfer 900").hexdigest()'),T('diff está certo','diff == sum(1 for a, b in zip(h1, h2) if a != b)'),T('Mostra diff','_out.strip() == str(diff)'),TEM('zip(','Usa zip')],
  h:'diff = sum(1 for a, b in zip(h1, h2) if a != b)',s:r`import hashlib
h1 = hashlib.sha256(b"transfer 100").hexdigest()
h2 = hashlib.sha256(b"transfer 900").hexdigest()
diff = sum(1 for a, b in zip(h1, h2) if a != b)
print(diff)`},
 {t:'Hash de arquivo, aos pedaços',ve:'Para pesar um caminhão de areia, você não põe tudo na balança de uma vez: pesa balde por balde e soma.',
  l:'Arquivos grandes não cabem na memória. Abra em modo **binário** (`"rb"`), leia pedaços com `f.read(4096)` e vá alimentando o hash com `h.update(pedaco)`. No fim, `h.hexdigest()`. Quando `read` devolve `b""`, o arquivo acabou.',
  x:r`import hashlib
h = hashlib.sha256()
h.update(b"hel")
h.update(b"lo")
print(h.hexdigest() == hashlib.sha256(b"hello").hexdigest())`,
  task:'Escreva file_sha256(path): lê o arquivo em modo "rb", em pedaços de 4096 bytes, e devolve o SHA-256 em hexadecimal.',
  c:r`import hashlib

with open("backup.bin", "wb") as f:
    f.write(b"AURORA" * 5000)

def file_sha256(path):
    h = hashlib.sha256()
    # seu código aqui
    return h.hexdigest()

print(file_sha256("backup.bin"))
`,ts:[T('Hash certo do backup','file_sha256("backup.bin") == '+HL+'.sha256(b"AURORA" * 5000).hexdigest()'),T('Funciona com arquivo vazio','open("vazio.bin", "wb").close() or file_sha256("vazio.bin") == '+HL+'.sha256(b"").hexdigest()'),TEM('"rb"','Abre em modo "rb"'),TEM('update','Usa update')],
  h:'with open(path, "rb") as f:\n    while True:\n        chunk = f.read(4096)\n        if not chunk: break\n        h.update(chunk)',s:r`import hashlib

with open("backup.bin", "wb") as f:
    f.write(b"AURORA" * 5000)

def file_sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            chunk = f.read(4096)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()

print(file_sha256("backup.bin"))`},
 {t:'O download foi alterado?',ve:'O site publica a impressão digital oficial. Se a do seu arquivo for diferente, alguém mexeu no caminho.',
  l:'Sites sérios publicam o SHA-256 dos instaladores. Você calcula o hash do arquivo baixado e compara. Diferente = arquivo corrompido ou **adulterado** (malware no meio do caminho). Hash em hexadecimal pode vir com maiúsculas: compare com `.lower()`.',
  x:r`official = "ABC123"
mine = "abc123"
print(mine == official.lower())`,
  task:'Escreva verify(path, expected): True se o SHA-256 do arquivo for igual a expected (ignore maiúsculas e espaços nas pontas). Use file_sha256, que já está pronta.',
  c:r`import hashlib

def file_sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            h.update(chunk)
    return h.hexdigest()

def verify(path, expected):
    # seu código aqui
    pass

with open("tool.exe", "wb") as f:
    f.write(b"legit installer v1")
official = hashlib.sha256(b"legit installer v1").hexdigest().upper()
print(verify("tool.exe", official))
`,ts:[O('True'),T('Denuncia arquivo adulterado','open("tool.exe", "wb").write(b"legit installer v1 + malware") and verify("tool.exe", official) is False'),T('Aceita hash com espaço no fim','open("ok.bin", "wb").write(b"x") and verify("ok.bin", '+HL+'.sha256(b"x").hexdigest() + "  \\n")')],
  h:'return file_sha256(path) == expected.strip().lower()',s:r`import hashlib

def file_sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            h.update(chunk)
    return h.hexdigest()

def verify(path, expected):
    return file_sha256(path) == expected.strip().lower()

with open("tool.exe", "wb") as f:
    f.write(b"legit installer v1")
official = hashlib.sha256(b"legit installer v1").hexdigest().upper()
print(verify("tool.exe", official))`},
 {t:'Por que senha precisa de sal',ve:'Sem sal, duas pessoas com a mesma senha têm o mesmo hash, e o atacante quebra as duas de uma vez com uma tabela pronta.',
  l:'Se o banco guarda `sha256(senha)`, senhas iguais viram hashes iguais, e existem tabelas gigantes com o hash de senhas comuns (**rainbow tables**). O **sal** (salt) é um valor aleatório diferente para cada usuário, juntado à senha antes do hash. `bytes.fromhex("ab12")` transforma hexadecimal em bytes.',
  x:r`import hashlib
print(hashlib.sha256(b"123456").hexdigest()[:12])
print(hashlib.sha256(b"123456").hexdigest()[:12], "<- igual: o atacante descobre as duas")`,
  task:'Escreva salted(pw, salt_hex): devolve o SHA-256 em hexadecimal de (bytes do sal) + (senha em utf-8). Depois mostre se ana e bia, com a mesma senha e sais diferentes, ficaram com hashes diferentes.',
  c:r`import hashlib

def salted(pw, salt_hex):
    # seu código aqui
    pass

ana = salted("123456", "a1b2c3d4")
bia = salted("123456", "99ff0011")
print(ana != bia)
`,ts:[O('True'),T('Hash certo','salted("x", "00ff") == '+HL+'.sha256(bytes.fromhex("00ff") + b"x").hexdigest()'),T('Mesmo sal e mesma senha dão o mesmo hash','salted("a", "abcd") == salted("a", "abcd")'),TEM('fromhex','Usa bytes.fromhex')],
  h:'return hashlib.sha256(bytes.fromhex(salt_hex) + pw.encode("utf-8")).hexdigest()',s:r`import hashlib

def salted(pw, salt_hex):
    return hashlib.sha256(bytes.fromhex(salt_hex) + pw.encode("utf-8")).hexdigest()

ana = salted("123456", "a1b2c3d4")
bia = salted("123456", "99ff0011")
print(ana != bia)`},
 {t:'Senha do jeito certo: PBKDF2',pre:PBK,ve:'sha256 é rápido demais: o atacante testa bilhões por segundo. PBKDF2 repete o hash milhares de vezes de propósito, como uma porta pesada.',
  l:'`hashlib.pbkdf2_hmac("sha256", senha_bytes, sal_bytes, iteracoes)` devolve bytes; use `.hex()` para guardar. O sal vem de `secrets.token_bytes(16)`: aleatório e próprio para segurança. Aqui usamos 10.000 iterações para o Arcade ficar rápido; **no mundo real use 600.000 ou mais**, ou bibliotecas como bcrypt e argon2.',
  x:r`import hashlib, secrets
salt = secrets.token_bytes(16)
key = hashlib.pbkdf2_hmac("sha256", b"pw", salt, 10_000)
print(salt.hex(), key.hex()[:16])`,
  task:'Escreva make_hash(pw), que devolve (sal_hex, hash_hex) com sal novo de 16 bytes, e check(pw, salt_hex, hash_hex), que diz se a senha confere. Use ITER.',
  c:r`import hashlib, secrets
ITER = 10_000

def make_hash(pw):
    # seu código aqui
    pass

def check(pw, salt_hex, hash_hex):
    # seu código aqui
    pass

salt, h = make_hash("Aurora#2026")
print(check("Aurora#2026", salt, h), check("aurora#2026", salt, h))
`,ts:[O('True False'),T('Sal de 16 bytes (32 caracteres hex)','len(make_hash("x")[0]) == 32'),T('A mesma senha gera hashes diferentes (sal novo a cada vez)','make_hash("x") != make_hash("x")'),T('O hash é PBKDF2 de verdade','(lambda s, h: h == '+HL+'.pbkdf2_hmac("sha256", b"k", bytes.fromhex(s), ITER).hex())(*make_hash("k"))'),TEM('secrets','Usa secrets')],
  h:'salt = secrets.token_bytes(16); key = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, ITER); return salt.hex(), key.hex()',s:r`import hashlib, secrets
ITER = 10_000

def make_hash(pw):
    salt = secrets.token_bytes(16)
    key = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), salt, ITER)
    return salt.hex(), key.hex()

def check(pw, salt_hex, hash_hex):
    key = hashlib.pbkdf2_hmac("sha256", pw.encode("utf-8"), bytes.fromhex(salt_hex), ITER)
    return key.hex() == hash_hex

salt, h = make_hash("Aurora#2026")
print(check("Aurora#2026", salt, h), check("aurora#2026", salt, h))`},
 {t:'compare_digest: comparar sem vazar',ve:'O == para na primeira letra diferente. Medindo o tempo, o atacante descobre letra por letra. compare_digest sempre demora o mesmo.',
  l:'Comparar segredos com `==` abre um **ataque de tempo** (timing attack): a comparação termina mais cedo quando a primeira letra já é diferente, e isso dá para medir. `hmac.compare_digest(a, b)` compara em tempo constante. Use sempre que comparar tokens, hashes de senha e assinaturas.',
  x:r`import hmac
print(hmac.compare_digest("abc123", "abc123"))
print(hmac.compare_digest("abc123", "abc999"))`,
  task:'A função check_token compara com ==. Conserte para usar hmac.compare_digest. Ela deve continuar dizendo True para o token certo e False para os errados.',
  c:r`import hmac

API_TOKEN = "tk_9f8e7d6c5b4a"

def check_token(given):
    return given == API_TOKEN

print(check_token("tk_9f8e7d6c5b4a"), check_token("tk_000"))
`,ts:[O('True False'),TEM('compare_digest','Usa hmac.compare_digest'),SEM('== API_TOKEN','Não compara com =='),T('Recusa token vazio','check_token("") is False')],
  h:'return hmac.compare_digest(given, API_TOKEN)',s:r`import hmac

API_TOKEN = "tk_9f8e7d6c5b4a"

def check_token(given):
    return hmac.compare_digest(given, API_TOKEN)

print(check_token("tk_9f8e7d6c5b4a"), check_token("tk_000"))`},
 {t:'HMAC: assinando mensagens',ve:'O HMAC é um lacre com a chave secreta: quem tem a chave consegue conferir que a carta não foi aberta nem trocada.',
  l:'Serviços como GitHub e Stripe mandam **webhooks** com uma assinatura: `hmac.new(chave, corpo, hashlib.sha256).hexdigest()`. Você recalcula com a sua chave e compara (com compare_digest!). Se não bater, a mensagem é falsa ou foi alterada. Chave e corpo são bytes.',
  x:r`import hmac, hashlib
sig = hmac.new(b"secret", b'{"paid": true}', hashlib.sha256).hexdigest()
print(sig[:20])`,
  task:'Escreva sign(secret, body), que devolve a assinatura HMAC-SHA256 em hexadecimal, e verify_webhook(secret, body, signature), que confere com compare_digest.',
  c:r`import hmac, hashlib

SECRET = b"whsec_aurora"

def sign(secret, body):
    # seu código aqui
    pass

def verify_webhook(secret, body, signature):
    # seu código aqui
    pass

body = b'{"event": "payment", "amount": 100}'
sig = sign(SECRET, body)
print(verify_webhook(SECRET, body, sig))
print(verify_webhook(SECRET, b'{"event": "payment", "amount": 9999}', sig))
`,ts:[O('True\nFalse'),T('Assinatura certa','sign(b"k", b"m") == __import__("hmac").new(b"k", b"m", '+HL+'.sha256).hexdigest()'),T('Chave errada não passa','verify_webhook(b"other", body, sig) is False'),TEM('compare_digest','Usa compare_digest')],
  h:'sign: return hmac.new(secret, body, hashlib.sha256).hexdigest(); verify: return hmac.compare_digest(sign(secret, body), signature)',s:r`import hmac, hashlib

SECRET = b"whsec_aurora"

def sign(secret, body):
    return hmac.new(secret, body, hashlib.sha256).hexdigest()

def verify_webhook(secret, body, signature):
    return hmac.compare_digest(sign(secret, body), signature)

body = b'{"event": "payment", "amount": 100}'
sig = sign(SECRET, body)
print(verify_webhook(SECRET, body, sig))
print(verify_webhook(SECRET, b'{"event": "payment", "amount": 9999}', sig))`},
 {t:'Gerador de senhas fortes',ve:'O módulo random é um dado viciado que dá para prever. secrets é o dado de cassino lacrado.',
  l:'`random` serve para jogos, **nunca** para senhas e tokens: dá para prever. Use `secrets.choice(texto)` para sortear um caractere e `secrets.token_urlsafe(16)` para tokens. Em `string` há listas prontas: `string.ascii_lowercase`, `ascii_uppercase`, `digits`, `punctuation`.',
  x:r`import secrets, string
print(secrets.choice(string.digits))
print(secrets.token_urlsafe(12))`,
  task:'Escreva strong_password(n) com secrets: n caracteres, com pelo menos uma minúscula, uma maiúscula, um dígito e um símbolo de string.punctuation. Sorteie de novo enquanto faltar algum tipo.',
  c:r`import secrets, string

def strong_password(n):
    # seu código aqui
    pass

print(len(strong_password(16)))
`,ts:[O('16'),T('30 senhas de 12: todas com os 4 tipos e todas diferentes','(lambda ps: len(set(ps)) == 30 and all(len(p) == 12 and any(c.islower() for c in p) and any(c.isupper() for c in p) and any(c.isdigit() for c in p) and any(c in __import__("string").punctuation for c in p) for p in ps))([strong_password(12) for _ in range(30)])'),T('Funciona com n = 4','len(strong_password(4)) == 4'),SEM('random','Não usa random'),TEM('secrets.choice','Usa secrets.choice')],
  h:'alphabet = string.ascii_letters + string.digits + string.punctuation; while True: pw = "".join(secrets.choice(alphabet) for _ in range(n)); if (testes dos 4 tipos): return pw',
  s:r`import secrets, string

def strong_password(n):
    alphabet = string.ascii_letters + string.digits + string.punctuation
    while True:
        pw = "".join(secrets.choice(alphabet) for _ in range(n))
        if (any(c.islower() for c in pw) and any(c.isupper() for c in pw)
                and any(c.isdigit() for c in pw) and any(c in string.punctuation for c in pw)):
            return pw

print(len(strong_password(16)))`},
 {t:'Do zero: senha vazada?',pre:PWNED,ve:'Você quer saber se a sua senha vazou, mas sem contar a senha para ninguém. O truque: mandar só o começo do hash.',
  l:'O serviço "Have I Been Pwned" tem bilhões de senhas vazadas. Ele usa **k-anonimato**: você calcula o SHA-1 da senha (em maiúsculas), manda **só os 5 primeiros caracteres** e recebe centenas de linhas `SUFIXO:CONTAGEM` que começam igual. Você procura o resto do seu hash nessa lista, no seu computador. O servidor nunca vê a sua senha nem o hash inteiro. Aqui a função `range_query(prefixo)` já existe e imita esse serviço.',
  x:r`import hashlib
hx = hashlib.sha1(b"dragon").hexdigest().upper()
print(hx[:5], hx[5:])
print(range_query(hx[:5])[:3])`,
  task:'Escreva pwned_count(pw): quantas vezes a senha apareceu em vazamentos (0 se nunca), mandando para range_query só os 5 primeiros caracteres do SHA-1 em maiúsculas.',
  c:'',ts:[T('"dragon" vazou 1145 vezes','pwned_count("dragon") == 1145'),T('"123456" vazou 37359195 vezes','pwned_count("123456") == 37359195'),T('Senha forte dá 0','pwned_count("Tr0ub4dor&3-aurora") == 0'),T('Nunca manda mais que 5 caracteres','_queries and all(len(q) == 5 for q in _queries)'),T('Devolve um número inteiro','type(pwned_count("qwerty")) is int')],
  h:'hx = hashlib.sha1(pw.encode()).hexdigest().upper(); prefix, suffix = hx[:5], hx[5:]; for line in range_query(prefix): s, n = line.split(":"); if s == suffix: return int(n); return 0',
  s:r`import hashlib

def pwned_count(pw):
    hx = hashlib.sha1(pw.encode("utf-8")).hexdigest().upper()
    prefix, suffix = hx[:5], hx[5:]
    for line in range_query(prefix):
        s, n = line.split(":")
        if s == suffix:
            return int(n)
    return 0

print(pwned_count("dragon"))`},
]);
})();

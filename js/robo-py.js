/* Arcade do Código: mundo "Robô em Python" (trilha Lógica).
   Motor 'robopy': o tabuleiro do robô, mas o código é Python de verdade (Pyodide).
   Mapa: R início, . livre, # parede, * terminal (objetivo), o chip de dados,
   1-9 casas com número (scan()), D porta trancada (unlock(senha)).
   Cada fase pode ter vários mapas: o mesmo código precisa vencer todos. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const A=()=>window.ARC;

/* O motor em Python. Roda antes do código dela, no mesmo worker do Python. */
const ENGINE=String.raw`
import json as _json, traceback as _tb, builtins as _bi
class _Bateu(Exception): pass
class _Limite(Exception): pass
class _Erro(Exception): pass
_D=[(0,1),(1,0),(0,-1),(-1,0)]
def _roda_tudo(mapas, porta, src):
    res=[]
    for m in mapas:
        res.append(_roda_um(m, porta, src))
    print('\x01ROBO'+_json.dumps(res))
def _roda_um(mapa, porta, src):
    G=[list(r) for r in mapa]
    s={'r':0,'c':0,'d':0,'n':0,'chips':0,'aberta':False,'falas':[]}
    for i,row in enumerate(G):
        for j,ch in enumerate(row):
            if ch=='R': s['r'],s['c']=i,j; G[i][j]='.'
    total=sum(row.count('o') for row in G)
    digs=[ch for row in G for ch in row if ch.isdigit()]
    senha=None
    if porta=='soma': senha=sum(int(x) for x in digs)
    elif porta=='max': senha=max(int(x) for x in digs) if digs else 0
    elif porta=='texto': senha=''.join(digs)
    st=[]
    def lim():
        s['n']+=1
        if s['n']>4000: raise _Limite()
    def livre(a,b):
        if a<0 or b<0 or a>=len(G) or b>=len(G[a]): return False
        ch=G[a][b]
        if ch=='#': return False
        if ch=='D' and not s['aberta']: return False
        return True
    def frente(k=0):
        dr,dc=_D[(s['d']+k)%4]
        return s['r']+dr, s['c']+dc
    def move():
        lim(); a,b=frente()
        if not livre(a,b): raise _Bateu()
        s['r'],s['c']=a,b; st.append(['m',a,b,s['d']])
    def turn_left():
        lim(); s['d']=(s['d']+3)%4; st.append(['t',s['r'],s['c'],s['d']])
    def turn_right():
        lim(); s['d']=(s['d']+1)%4; st.append(['t',s['r'],s['c'],s['d']])
    def front_is_clear():
        lim(); return livre(*frente())
    def left_is_clear():
        lim(); return livre(*frente(3))
    def right_is_clear():
        lim(); return livre(*frente(1))
    def at_goal():
        lim(); return G[s['r']][s['c']]=='*'
    def gem_here():
        lim(); return G[s['r']][s['c']]=='o'
    def pick():
        lim()
        if G[s['r']][s['c']]!='o': raise _Erro('pick() numa casa sem chip')
        G[s['r']][s['c']]='.'; s['chips']+=1; st.append(['p',s['r'],s['c'],s['d']])
    def scan():
        lim(); ch=G[s['r']][s['c']]
        return int(ch) if ch.isdigit() else 0
    def unlock(x):
        lim()
        if senha is None: raise _Erro('aqui não tem porta')
        if x!=senha: raise _Erro('senha errada: ' + repr(x) + '. O alarme disparou!')
        s['aberta']=True; st.append(['u',s['r'],s['c'],s['d']])
    def say(*a):
        txt=' '.join(str(x) for x in a); s['falas'].append(txt); print(txt)
    g={'__builtins__':_bi,'__name__':'__main__'}
    for f in (move,turn_left,turn_right,front_is_clear,left_is_clear,right_is_clear,at_goal,gem_here,pick,scan,unlock,say):
        g[f.__name__]=f
    err=None
    try:
        exec(compile(src,'<robo>','exec'), g)
    except _Bateu: err='BATEU'
    except _Limite: err='LIMITE'
    except _Erro as e: err='ROBO: '+str(e)
    except SyntaxError as e: err='SINTAXE: linha '+str(e.lineno)+': '+str(e.msg)
    except Exception as e:
        ln=[f.lineno for f in _tb.extract_tb(e.__traceback__) if f.filename=='<robo>']
        err=type(e).__name__+': '+str(e)+(' (linha '+str(ln[-1])+')' if ln else '')
    return {'st':st,'err':err,'goal':G[s['r']][s['c']]=='*','chips':s['chips'],'total':total,'falas':s['falas'],'aberta':s['aberta']}
`;

const CSS='.rp>div:first-child{position:sticky;top:84px}@media(max-width:760px){.rp>div:first-child{position:static}}.cel.chip,.cel.dig,.cel.porta{display:grid;place-items:center}.cel.chip svg{width:46%;filter:drop-shadow(0 0 6px #7ff0ff)}.cel.dig{font:700 clamp(10px,2.4vw,18px)/1 ui-monospace,monospace;color:#ffd479;text-shadow:0 0 8px rgba(255,212,121,.6)}.cel.porta{background:linear-gradient(135deg,#4a1d3f,#2a1238);box-shadow:inset 0 0 0 2px #ff6f91}.cel.porta svg{width:50%}.cel.porta.aberta{background:none;box-shadow:inset 0 0 0 1px rgba(127,240,255,.4)}.cel.porta.aberta svg{opacity:.25}.rp-mapas{display:flex;gap:6px;margin:8px 0 0;flex-wrap:wrap}.rp-mapas span{font-size:12px;padding:3px 10px;border-radius:99px;border:1px solid rgba(255,255,255,.15);color:var(--mut,#aab)}.rp-mapas span.ok{border-color:#3fdcbf;color:#3fdcbf}.rp-mapas span.mau{border-color:#ff6f91;color:#ff6f91}.rp-mapas span.at{box-shadow:0 0 0 2px rgba(127,240,255,.35)}';
const BOT='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#e8ecff"/><circle cx="20" cy="20" r="15" fill="none" stroke="#7ff0ff" stroke-width="2"/><rect x="22" y="13" width="9" height="14" rx="4" fill="#10122a"/><circle cx="27" cy="17" r="2" fill="#ffd479"/><circle cx="27" cy="23" r="2" fill="#ffd479"/></svg>';
const GEM='<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="3" fill="#2a2e55" stroke="#ffa6dc" stroke-width="1.6"/><path d="M9 8h6M9 12h6M9 16h3" stroke="#ffa6dc" stroke-width="1.6"/></svg>';
const CHIP='<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="#10122a" stroke="#7ff0ff" stroke-width="1.6"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" stroke="#7ff0ff" stroke-width="1.4"/></svg>';
const LOCK='<svg viewBox="0 0 24 24"><path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="#ff6f91" stroke-width="1.8"/></svg>';
const CMDS='<code>move()</code> <code>turn_left()</code> <code>turn_right()</code> <code>front_is_clear()</code> <code>left_is_clear()</code> <code>right_is_clear()</code> <code>at_goal()</code> <code>gem_here()</code> <code>pick()</code> <code>scan()</code> <code>unlock(senha)</code> <code>say(x)</code>';

/* Confere se um resultado venceu a fase. Devolve null (venceu) ou o motivo. */
const julga=(f,r)=>{
 if(r.err==='BATEU')return 'O robô bateu na parede.';
 if(r.err==='LIMITE')return 'Passos demais: o robô andou em círculos?';
 if(r.err&&r.err.startsWith('SINTAXE'))return 'Erro de sintaxe na '+r.err.slice(9)+'. Confira os dois-pontos (:) no fim do for/while/if/def e a indentação.';
 if(r.err&&r.err.startsWith('ROBO: '))return 'O robô reclamou: '+r.err.slice(6)+'.';
 if(r.err)return 'Erro do Python: '+r.err;
 if(!r.goal)return 'O código terminou, mas o robô não está no terminal.';
 if(f.todos&&r.chips<r.total)return 'Chegou, mas faltaram chips: pegou '+r.chips+' de '+r.total+'.';
 if(f.fala&&r.falas[r.falas.length-1]!==String(r.chips))return 'Chegou, mas a última coisa dita com say() precisa ser o número de chips pegos ('+r.chips+').';
 return null};
const linhasDe=c=>c.split('\n').filter(l=>l.trim()&&!l.trim().startsWith('#')).length;
self.ARC_ROBOPY={ENGINE,julga,linhasDe};

EXT.motores.robopy=(el,f,end)=>{const{esc,cod,fb}=A();const mapas=f.mapas;let tent=0,anim=0,atual=0;
 if(!document.getElementById('rp-css')){const st=document.createElement('style');st.id='rp-css';st.textContent=CSS;document.head.appendChild(st)}
 const chave='arcade.robopy.'+f.t;const salvo=(()=>{try{return localStorage.getItem(chave)}catch(e){return null}})();
 el.innerHTML='<div class="robo rp"><div><div id="tab"></div>'+(mapas.length>1?'<div class="rp-mapas" id="rpm">'+mapas.map((_,i)=>'<span data-i="'+i+'">Mapa '+(i+1)+'</span>').join('')+'</div>':'')+'<p class="api">Comandos: '+CMDS+'</p></div><div><div class="licao-t">'+A().txtL(f.l)+'</div>'+cod(f.x)+'<div class="tarefa"><b>Sua missão</b><p>'+esc(f.task)+(f.max?' Limite: <b>'+f.max+' linhas</b>.':'')+(mapas.length>1?' O mesmo código precisa vencer os '+mapas.length+' mapas.':'')+'</p></div><label for="edRp" class="rot">Seu código (Python)</label><textarea class="ed" id="edRp" spellcheck="false" autocapitalize="off">'+esc(salvo??f.c)+'</textarea><div class="acoes"><button class="bt" id="rodar">Rodar ▸</button><button class="bt2" id="dica">Dica</button><button class="bt2" id="sol" hidden>Ver solução</button><button class="bt2" id="reset">Recomeçar</button></div><p class="msg" id="msg"></p><p class="rot">Saída (print e say)</p><div class="saida" id="saida"><span class="api">Rode o código para ver o que o robô disse.</span></div></div></div>';
 const msg=el.querySelector('#msg'),ed=el.querySelector('#edRp'),saida=el.querySelector('#saida'),tab=el.querySelector('#tab');let bot,svg,C,R,sr,sc;
 const desenha=i=>{atual=i;const m=mapas[i];R=m.length;C=Math.max(...m.map(r=>r.length));m.forEach((row,a)=>{const b=row.indexOf('R');if(b>=0){sr=a;sc=b}});
  tab.innerHTML='<div class="grade" style="grid-template-columns:repeat('+C+',1fr)">'+m.map((r,a)=>r.padEnd(C,'#').split('').map((ch,b)=>'<div class="cel '+(ch==='#'?'p':ch==='*'?'g':ch==='o'?'chip':ch==='D'?'porta':/\d/.test(ch)?'dig':'')+'" data-p="'+a+'-'+b+'">'+(ch==='*'?GEM:ch==='o'?CHIP:ch==='D'?LOCK:/\d/.test(ch)?ch:'')+'</div>').join('')).join('')+'<div class="bot" style="width:'+100/C+'%;height:'+100/R+'%">'+BOT+'</div></div>';
  bot=tab.querySelector('.bot');svg=bot.querySelector('svg');poe(sr,sc,0);el.querySelectorAll('#rpm span').forEach(s=>s.classList.toggle('at',+s.dataset.i===i))};
 const poe=(r,c,d)=>{bot.style.transform='translate('+c*100+'%,'+r*100+'%)';svg.style.transform='rotate('+d*90+'deg)'};
 desenha(0);
 el.querySelectorAll('#rpm span').forEach(s=>s.onclick=()=>{clearTimeout(anim);desenha(+s.dataset.i)});
 ed.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();ed.setRangeText('    ',ed.selectionStart,ed.selectionEnd,'end')}if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();rodar()}});
 ed.addEventListener('input',()=>{try{localStorage.setItem(chave,ed.value)}catch(e){}});
 let dicas=0,falhas=0;
 el.querySelector('#dica').onclick=()=>{dicas++;msg.className='msg';msg.innerHTML='Dica: '+esc(f.h)};
 el.querySelector('#sol').onclick=()=>{msg.className='msg';msg.innerHTML='Uma solução (tente entender cada linha antes de copiar):'+cod(f.s)};
 el.querySelector('#reset').onclick=()=>{ed.value=f.c;try{localStorage.removeItem(chave)}catch(e){}};
 const anima=(r,depois)=>{desenha(atual);const st=r.st;let i=0;const vel=st.length>60?60:st.length>25?120:220;
  const passo=()=>{if(i<st.length){const[t,a,b,d]=st[i++];if(t==='p'){const c=tab.querySelector('[data-p="'+a+'-'+b+'"]');if(c){c.className='cel';c.innerHTML=''}}if(t==='u')tab.querySelectorAll('.cel.porta').forEach(c=>c.classList.add('aberta'));poe(a,b,d);anim=setTimeout(passo,vel);return}depois()};passo()};
 async function rodar(){const bt=el.querySelector('#rodar');if(bt.disabled)return;clearTimeout(anim);const code=ed.value;
  if(f.max&&linhasDe(code)>f.max){msg.className='msg mau';msg.textContent='Seu código tem '+linhasDe(code)+' linhas (sem contar comentários); o limite é '+f.max+'. Use um laço!';return}
  for(const[re,txt]of(f.nao||[]))if(new RegExp(re,'m').test(code)){msg.className='msg mau';msg.textContent=txt;return}
  for(const[re,txt]of(f.req||[]))if(!new RegExp(re,'m').test(code)){msg.className='msg mau';msg.textContent=txt;return}
  bt.disabled=true;tent++;msg.className='msg';msg.textContent=typeof pyPronto!=='undefined'&&!pyPronto?'Preparando o Python... (só demora na primeira vez)':'Rodando...';
  const call='_roda_tudo('+JSON.stringify(mapas)+','+JSON.stringify(f.porta||'')+','+JSON.stringify(code)+')';
  const r=await rodaPy(call,[],ENGINE);bt.disabled=false;
  if(r.err==='CARGA'){msg.className='msg mau';msg.textContent='Não consegui carregar o Python. Confira a internet e recarregue.';return}
  if(r.err==='TEMPO'){msg.className='msg mau';msg.textContent='Seu código não terminou. Algum while está sem fim (e sem mover o robô)?';return}
  const linhas=(r.out||'').split('\n'),dump=linhas.find(l=>l.startsWith('\x01ROBO'));
  if(!dump){msg.className='msg mau';msg.textContent='Algo deu errado: '+(r.err||'sem resposta');return}
  const res=JSON.parse(dump.slice(5)),txt=linhas.filter(l=>!l.startsWith('\x01ROBO')).join('\n');
  saida.innerHTML=txt.trim()?'<pre>'+esc(txt)+'</pre>':'<span class="api">(o robô não disse nada)</span>';
  const motivos=res.map(x=>julga(f,x));const ruim=motivos.findIndex(x=>x);
  el.querySelectorAll('#rpm span').forEach((s,i)=>{s.classList.toggle('ok',!motivos[i]);s.classList.toggle('mau',!!motivos[i])});
  atual=ruim>=0?ruim:0;
  anima(res[atual],()=>{if(ruim>=0){falhas++;if(falhas>=2)el.querySelector('#sol').hidden=false;msg.className='msg mau';msg.textContent=(mapas.length>1?'Mapa '+(ruim+1)+': ':'')+motivos[ruim]}
   else{msg.className='msg bom';msg.textContent=mapas.length>1?'Venceu os '+mapas.length+' mapas!':'Chegou ao terminal!';const n=tent===1&&!dicas?3:tent<=3?2:1;fb(el,true,'Tentativas: '+tent+'.','Concluir fase',()=>end(n))}})}
 el.querySelector('#rodar').onclick=rodar};

EXT.modos.robopy={n:'Robô em Python',d:'Escreva Python de verdade para guiar o robô de patrulha: laços, condições, funções e listas.',i:'<rect x="5" y="8" width="14" height="11" rx="4"/><path d="M12 8V4M9 13h.01M15 13h.01"/>'};

const F=(o)=>Object.assign({m:'robopy'},o);
EXT.mundos.push({id:'robopy',n:'Robô em Python',s:'R.py',c:'#ffd479',tr:'sistemas',lv:'Iniciante → intermediário',d:'O Robô de Patrulha da Estação Aurora: guie o robô com Python, recolha chips de dados, descubra senhas de portas e escape de labirintos com um algoritmo que serve para qualquer mapa.',f:[
 F({t:'Ligando o robô',l:'O robô entende **Python**. Cada comando é uma linha, com parênteses no fim: `move()` anda uma casa para a frente. Em Python não tem ponto e vírgula: a linha acabou, o comando acabou. Leve o robô até o terminal (o quadrado rosa).',x:'move()\nmove()',task:'Leve o robô até o terminal.',mapas:['R....*'],c:'move()\n',h:'O terminal está 5 casas à frente: são 5 move().',s:'move()\nmove()\nmove()\nmove()\nmove()'}),
 F({t:'Virando',l:'`turn_left()` e `turn_right()` giram o robô sem sair do lugar. O robô começa olhando para a **direita**. Os nomes têm um traço embaixo (_) no meio: é o jeito do Python escrever nomes com duas palavras (snake_case).',x:'move()\nturn_right()\nmove()',task:'Desvie das paredes e chegue ao terminal.',mapas:['R..##','##.##','##..*'],c:'move()\nmove()\n',h:'Ande 2, vire à direita (para baixo), ande 2, vire à esquerda (de volta para a direita), ande 2.',s:'move()\nmove()\nturn_right()\nmove()\nmove()\nturn_left()\nmove()\nmove()'}),
 F({t:'Repetir com for',l:'`for i in range(5):` repete 5 vezes o que vem embaixo. Duas regras do Python: a linha do for termina com **dois-pontos (:)**, e o que se repete fica **mais para dentro** (4 espaços, ou a tecla Tab). Esse recuo se chama **indentação**, e no Python ele é obrigatório: é ele que diz o que está dentro do laço.',x:'for i in range(3):\n    move()      # dentro: repete 3 vezes\nturn_left()     # fora: roda 1 vez só',task:'Atravesse o corredor comprido.',max:2,mapas:['R...........*'],c:'',h:'for i in range(12):\n    move()',s:'for i in range(12):\n    move()'}),
 F({t:'A escada',l:'Dentro do for pode ter **vários** comandos: todos com o mesmo recuo. O laço repete o bloco inteiro, na ordem.',x:'for i in range(3):\n    move()\n    turn_left()',task:'Desça a escada até o terminal.',max:6,mapas:['R.####','#..###','##..##','###..#','####.*'],c:'',h:'Um degrau é: move(), turn_right(), move(), turn_left(). São 4 degraus, e no fim falta um passo.',s:'for i in range(4):\n    move()\n    turn_right()\n    move()\n    turn_left()\nmove()'}),
 F({t:'Até a parede (while)',l:'`front_is_clear()` pergunta "a frente está livre?" e responde `True` ou `False`. O `while` repete **enquanto** a resposta for `True`. Assim você não precisa contar casas, e o mesmo código serve para corredores de qualquer tamanho.',x:'while front_is_clear():\n    move()',task:'Ande até a parede. Os corredores têm tamanhos diferentes.',max:2,mapas:['R......*','R..............*','R..*'],c:'for i in range(7):\n    move()\n',h:'Troque o for por: while front_is_clear():',s:'while front_is_clear():\n    move()'}),
 F({t:'Não chegou? (not)',l:'`at_goal()` responde `True` quando o robô está no terminal. A palavra `not` inverte: `not at_goal()` quer dizer "ainda não cheguei". Junte com `if`: dentro do laço, **se** a frente estiver bloqueada, vire.',x:'while not at_goal():\n    if not front_is_clear():\n        turn_right()\n    move()',task:'Siga o corredor em zigue-zague até o terminal.',mapas:['R.....','#####.','#####.','*.....'],c:'',h:'O corredor vira sempre para a direita. Use o exemplo: enquanto não chegou, se a frente está bloqueada vire à direita, depois ande.',s:'while not at_goal():\n    if not front_is_clear():\n        turn_right()\n    move()'}),
 F({t:'Recolhendo chips',l:'Chips de dados (os quadradinhos azuis) estão espalhados. `gem_here()` diz se tem chip na casa onde o robô está, e `pick()` recolhe. Cuidado: `pick()` numa casa vazia é erro. Por isso, confira antes com `if`. Os chips mudam de lugar em cada mapa.',x:'if gem_here():\n    pick()',task:'Recolha todos os chips e chegue ao terminal.',todos:true,mapas:['R.o..o.o*','Ro.o.o..*','R..ooo..*'],c:'while not at_goal():\n    move()\n',h:'Dentro do while, antes de andar: if gem_here(): pick()',s:'while not at_goal():\n    if gem_here():\n        pick()\n    move()'}),
 F({t:'Contando (variáveis)',l:'Uma **variável** guarda um valor com nome: `chips = 0`. Para somar 1: `chips = chips + 1` (ou `chips += 1`). No fim, `say(chips)` faz o robô falar o número. Assim o relatório de patrulha sai certo, em qualquer mapa.',x:'total = 0\ntotal += 1\nsay(total)   # o robô diz 1',task:'Recolha todos os chips, chegue ao terminal e diga (say) quantos você pegou.',todos:true,fala:true,mapas:['R.oo..o.*','Ro......*','Rooooo..*'],c:'while not at_goal():\n    if gem_here():\n        pick()\n    move()\n',h:'Crie chips = 0 antes do laço; some 1 junto com cada pick(); no fim, depois do laço (sem recuo), say(chips).',s:'chips = 0\nwhile not at_goal():\n    if gem_here():\n        pick()\n        chips += 1\n    move()\nsay(chips)'}),
 F({t:'Seu próprio comando (def)',l:'Com `def` você ensina um comando novo ao robô. Escreve uma vez, usa quantas vezes quiser. Não existe `turn_around()`... mas você pode criar! O que fica dentro da função também vai com recuo. A função só roda quando você a chama: `turn_around()`.',x:'def turn_around():\n    turn_left()\n    turn_left()\n\nturn_around()',task:'O robô começa de costas para o caminho. Crie a função turn_around() e uma função degrau(), e use as duas para descer até o terminal.',req:[['^def turn_around\\(\\):','Crie a função com: def turn_around():'],['^def degrau\\(\\):','Crie também a função degrau() com: def degrau():']],max:12,mapas:['#####.R','####..#','###..##','##*.###'],c:'def turn_around():\n    \n\n',h:'turn_around() são dois turn_left(). Depois de dar meia-volta o robô olha para a esquerda; um degrau é: move(), turn_left() (agora olha para baixo), move(), turn_right(). São 3 degraus e um último move().',s:'def turn_around():\n    turn_left()\n    turn_left()\n\ndef degrau():\n    move()\n    turn_left()\n    move()\n    turn_right()\n\nturn_around()\nfor i in range(3):\n    degrau()\nmove()'}),
 F({t:'Decidindo (if, elif, else)',l:'`if` testa uma condição; `elif` ("senão, se") testa outra quando a primeira falhou; `else` é "em qualquer outro caso". Só **um** dos blocos roda. Com `left_is_clear()` e `right_is_clear()` o robô olha para os lados.',x:'if front_is_clear():\n    move()\nelif left_is_clear():\n    turn_left()\nelse:\n    turn_right()',task:'Siga o corredor que vira para os dois lados. Um só código, três mapas.',mapas:['R..#####','##.#####','##....##','#####.##','#####..*'],c:'while not at_goal():\n    move()\n',h:'Use o exemplo dentro do while not at_goal(). Se a frente está livre, ande; senão vire para o lado que estiver livre.',s:'while not at_goal():\n    if front_is_clear():\n        move()\n    elif left_is_clear():\n        turn_left()\n    else:\n        turn_right()',extra:['R.#####','#.#####','#....##','####.##','####..*'],extra2:['R....#','####.#','*....#']}),
 F({t:'Labirinto (mão na parede)',l:'Um truque antigo para sair de labirintos: **encoste a mão direita na parede e nunca solte**. Em código: se a direita está livre, vire à direita e ande; senão, se a frente está livre, ande; senão, vire à esquerda. Isso é um **algoritmo**: uma receita que funciona em qualquer labirinto (sem ilhas soltas).',x:'if right_is_clear():\n    turn_right()\n    move()\nelif front_is_clear():\n    move()\nelse:\n    turn_left()',task:'Saia dos três labirintos com o mesmo código.',mapas:['R.#....','#.#.##.','#...#..','####.#.','*....#.','####...'],c:'while not at_goal():\n    \n',h:'Coloque o exemplo inteiro dentro de while not at_goal():',s:'while not at_goal():\n    if right_is_clear():\n        turn_right()\n        move()\n    elif front_is_clear():\n        move()\n    else:\n        turn_left()',extra:['R...#*','.##.#.','.#..#.','.#.##.','......','##.###'],extra2:['R.....','#####.','*.#...','.##.##','......']}),
 F({t:'A senha é a soma (listas)',l:'Uma **lista** guarda vários valores em ordem: `nums = []` começa vazia e `nums.append(7)` põe um no fim. `scan()` lê o número da casa onde o robô está (0 se não tiver). A porta vermelha só abre com `unlock(senha)`, e a senha é a **soma** de todos os números do corredor. `sum(nums)` soma a lista. Senha errada dispara o alarme!',x:'nums = []\nnums.append(scan())\nprint(nums, sum(nums))',task:'Leia os números do corredor, abra a porta com a soma e chegue ao terminal. Os números mudam em cada mapa.',porta:'soma',mapas:['R3.5.2D*','R.9.1.4D*','R12345D*'],c:'nums = []\nwhile front_is_clear():\n    move()\n',h:'Dentro do while: ande e depois nums.append(scan()). Quando a frente bloquear (é a porta), unlock(sum(nums)), move() e mais um move().',s:'nums = []\nwhile front_is_clear():\n    move()\n    nums.append(scan())\nprint(nums)\nunlock(sum(nums))\nwhile not at_goal():\n    move()'}),
 F({t:'O maior número (max)',l:'Esta porta usa outra regra: a senha é o **maior** número do corredor. O Python tem `max(lista)`. Mas também vale entender como ele funciona por dentro: guarde o maior até agora numa variável e troque quando aparecer um maior. Essa ideia aparece em análise de logs (o maior pico de acessos, por exemplo).',x:'maior = 0\nn = scan()\nif n > maior:\n    maior = n',task:'Abra a porta com o maior número e chegue ao terminal, sem usar a função max().',porta:'max',nao:[['\\bmax\\s*\\(','Desta vez, sem max(): use uma variável maior e um if.']],mapas:['R3.8.2D*','R9...1D*','R1.2.3.4D*'],c:'maior = 0\nwhile front_is_clear():\n    move()\n',h:'Depois de cada move(): n = scan(); if n > maior: maior = n. No fim: unlock(maior).',s:'maior = 0\nwhile front_is_clear():\n    move()\n    n = scan()\n    if n > maior:\n        maior = n\nunlock(maior)\nwhile not at_goal():\n    move()'}),
 F({t:'Senha em texto (str e join)',l:'Agora a senha é um **texto** com os dígitos na ordem em que aparecem: se o corredor tem 4, uma casa vazia e 7, a senha é `"47"`. Número e texto são tipos diferentes no Python: `str(4)` vira `"4"`, e `"".join(["4", "7"])` junta uma lista de textos em `"47"`. Repare: `unlock(47)` (número) é diferente de `unlock("47")` (texto).',x:'partes = []\npartes.append(str(4))\npartes.append(str(7))\nprint("".join(partes))   # 47',task:'Monte a senha em texto com os dígitos do corredor (só as casas com número) e chegue ao terminal.',porta:'texto',mapas:['R4.7.D*','R.2.5.9D*','R3141D*'],c:'partes = []\nwhile front_is_clear():\n    move()\n',h:'Depois de cada move(): n = scan(); if n > 0: partes.append(str(n)). Casa vazia dá 0 e não entra na senha. No fim, unlock("".join(partes)).',s:'partes = []\nwhile front_is_clear():\n    move()\n    n = scan()\n    if n > 0:\n        partes.append(str(n))\nunlock("".join(partes))\nwhile not at_goal():\n    move()'}),
 F({t:'Patrulha final',l:'Tudo junto: um labirinto com chips espalhados, que você precisa recolher, e um relatório no fim. Escreva funções para deixar o código organizado: uma para dar um passo seguindo a parede e outra para recolher chip. Código de verdade é assim: pequenos pedaços com nome.',x:'def passo():\n    ...\n\ndef recolhe():\n    ...\n\nwhile not at_goal():\n    recolhe()\n    passo()',task:'Recolha todos os chips dos três labirintos, chegue ao terminal e diga quantos pegou. Use pelo menos uma função sua.',todos:true,fala:true,req:[['^def \\w+\\(','Crie pelo menos uma função com def.']],mapas:['R.#o...','#o#.##.','#...#o.','####.#.','*.o..#.','####..o'],c:'chips = 0\n\ndef passo():\n    pass\n\n',h:'passo() é o algoritmo da mão direita da fase do labirinto. recolhe() confere gem_here() e chama pick(). Para mudar a variável chips dentro de uma função, escreva global chips na primeira linha da função (ou conte fora dela).',s:'chips = 0\n\ndef passo():\n    if right_is_clear():\n        turn_right()\n        move()\n    elif front_is_clear():\n        move()\n    else:\n        turn_left()\n\ndef recolhe():\n    global chips\n    if gem_here():\n        pick()\n        chips += 1\n\nwhile not at_goal():\n    recolhe()\n    passo()\nsay(chips)',extra:['R...#*','o##.#.','.#..#o','.#.##.','..o...','##o###'],extra2:['R.o.o.','#####.','*.#o..','.##.##','o.....']}),
]});
/* Junta os mapas extras (escritos à parte para ler melhor) */
for(const w of EXT.mundos)for(const f of w.f){f.mapas=f.mapas.every(r=>r.includes('R'))&&f.mapas.length>1?f.mapas.map(r=>[r]):[f.mapas];if(f.extra){f.mapas.push(f.extra);delete f.extra}if(f.extra2){f.mapas.push(f.extra2);delete f.extra2}}
EXT.reliq.robopy='crown';
})();

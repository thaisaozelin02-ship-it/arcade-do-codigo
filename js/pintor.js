/* Arcade do Código: mundo "Pintor de código" (trilha Web).
   Motor 'pintor': o código é Python (Pyodide). Os comandos de desenho viram uma lista,
   que o navegador pinta num canvas 200x200 e compara, ponto por ponto, com o modelo
   (a solução). Fases com `dados` rodam com vários conjuntos de dados: o mesmo código
   precisa acertar todos, então não dá para "decorar" o desenho. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const A=()=>window.ARC;

const ENGINE=String.raw`
import json as _json, math as _math, builtins as _bi, traceback as _tb, io as _io, contextlib as _ctx
class _Muito(Exception): pass
def _roda_tudo(dados, fontes):
    out=[]
    for i,d in enumerate(dados):
        linha=[]
        for j,src in enumerate(fontes):
            if i==0 and j==0:
                linha.append(_roda_um(d,src))
            else:
                with _ctx.redirect_stdout(_io.StringIO()):
                    linha.append(_roda_um(d,src))
        out.append(linha)
    print('\x01PINTA'+_json.dumps(out))
def _roda_um(dado, src):
    cmds=[]
    s={'fill':'white','stroke':None,'lw':2,'x':100.0,'y':100.0,'a':0.0,'pen':True,'pc':'white','ps':2}
    def add(c):
        if len(cmds)>20000: raise _Muito()
        cmds.append(c)
    def cor(c):
        if not isinstance(c,str): raise TypeError('a cor precisa ser um texto, como "red" ou "#ff0000", mas veio '+repr(c))
        return c
    def num(*v):
        for x in v:
            if isinstance(x,bool) or not isinstance(x,(int,float)): raise TypeError('as medidas precisam ser números, mas veio '+repr(x))
    def fill(c): s['fill']=cor(c)
    def no_fill(): s['fill']=None
    def stroke(c, width=None):
        s['stroke']=cor(c)
        if width is not None:
            num(width); s['lw']=width
    def no_stroke(): s['stroke']=None
    def background(c): add(['bg',cor(c)])
    def rect(x,y,w,h):
        num(x,y,w,h); add(['r',x,y,w,h,s['fill'],s['stroke'],s['lw']])
    def circle(x,y,r):
        num(x,y,r); add(['c',x,y,abs(r),s['fill'],s['stroke'],s['lw']])
    def line(x1,y1,x2,y2):
        num(x1,y1,x2,y2); add(['l',x1,y1,x2,y2,s['stroke'] or 'white',s['lw']])
    def polygon(pontos):
        ps=[]
        for p in pontos:
            num(p[0],p[1]); ps.append([p[0],p[1]])
        add(['p',ps,s['fill'],s['stroke'],s['lw']])
    def _vai(nx,ny):
        if s['pen']: add(['l',s['x'],s['y'],nx,ny,s['pc'],s['ps']])
        s['x'],s['y']=nx,ny
    def forward(n):
        num(n); a=_math.radians(s['a']); _vai(s['x']+n*_math.cos(a), s['y']-n*_math.sin(a))
    def back(n):
        num(n); forward(-n)
    def left(g):
        num(g); s['a']+=g
    def right(g):
        num(g); s['a']-=g
    def set_heading(g):
        num(g); s['a']=g
    def goto(x,y):
        num(x,y); _vai(float(x),float(y))
    def pen_up(): s['pen']=False
    def pen_down(): s['pen']=True
    def pen_color(c): s['pc']=cor(c)
    def pen_size(n):
        num(n); s['ps']=n
    g={'__builtins__':_bi,'__name__':'__main__'}
    for f in (fill,no_fill,stroke,no_stroke,background,rect,circle,line,polygon,forward,back,left,right,set_heading,goto,pen_up,pen_down,pen_color,pen_size):
        g[f.__name__]=f
    err=None
    try:
        exec(dado, g)
        exec(compile(src,'<pintor>','exec'), g)
    except _Muito: err='MUITO'
    except SyntaxError as e: err='SINTAXE: linha '+str(e.lineno)+': '+str(e.msg)
    except Exception as e:
        ln=[f.lineno for f in _tb.extract_tb(e.__traceback__) if f.filename=='<pintor>']
        err=type(e).__name__+': '+str(e)+(' (linha '+str(ln[-1])+')' if ln else '')
    return {'cmds':cmds,'err':err}
`;

const BG='#0b0d1f',BGc=[11,13,31],META=0.95;
const pinta=(cv,cmds)=>{const x=cv.getContext('2d');x.setTransform(cv.width/200,0,0,cv.height/200,0,0);x.fillStyle=BG;x.fillRect(0,0,200,200);x.lineCap='round';x.lineJoin='round';
 const fs=(f,s,w)=>{if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke()}};
 for(const c of cmds){const t=c[0];
  if(t==='bg'){x.fillStyle=c[1];x.fillRect(0,0,200,200)}
  else if(t==='r'){x.beginPath();x.rect(c[1],c[2],c[3],c[4]);fs(c[5],c[6],c[7])}
  else if(t==='c'){x.beginPath();x.arc(c[1],c[2],c[3],0,Math.PI*2);fs(c[4],c[5],c[6])}
  else if(t==='l'){x.beginPath();x.moveTo(c[1],c[2]);x.lineTo(c[3],c[4]);x.strokeStyle=c[5];x.lineWidth=c[6];x.stroke()}
  else if(t==='p'&&c[1].length){x.beginPath();x.moveTo(c[1][0][0],c[1][0][1]);for(const p of c[1].slice(1))x.lineTo(p[0],p[1]);x.closePath();fs(c[2],c[3],c[4])}}};
/* Cores que o navegador não entende são ignoradas em silêncio: avisamos. */
const corRuim=cmds=>{const x=document.createElement('canvas').getContext('2d');for(const c of cmds)for(const v of c.flat())if(typeof v==='string'&&v.length>1&&!['bg','r','c','l','p'].includes(v)){x.fillStyle='#010203';x.fillStyle=v;if(x.fillStyle==='#010203'&&v.replace(/\s/g,'').toLowerCase()!=='#010203')return v}return null};
const imagem=cmds=>{const cv=document.createElement('canvas');cv.width=cv.height=200;pinta(cv,cmds);return cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,200,200).data};
const compara=(a,b)=>{let rel=0,mis=0;const mask=new Uint8Array(40000);
 for(let p=0,i=0;p<40000;p++,i+=4){const fa=Math.abs(a[i]-BGc[0])+Math.abs(a[i+1]-BGc[1])+Math.abs(a[i+2]-BGc[2])>30,fb=Math.abs(b[i]-BGc[0])+Math.abs(b[i+1]-BGc[1])+Math.abs(b[i+2]-BGc[2])>30;
  if(fa||fb)rel++;if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>60){mis++;mask[p]=1}}
 return {nota:rel?1-mis/rel:1,mask}};
self.ARC_PINTOR={ENGINE,imagem,compara,META};

const CSS='.pt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:20px;align-items:start}.pt>div:first-child{position:sticky;top:84px}@media(max-width:760px){.pt{grid-template-columns:1fr}.pt>div:first-child{position:static}}.pt-telas{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pt-telas figure{margin:0}.pt-telas figcaption{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut,#aab);margin-bottom:6px}.pt-telas canvas{width:100%;aspect-ratio:1;border-radius:14px;border:1px solid rgba(255,255,255,.1);display:block;background:'+BG+'}.pt-nota{margin:10px 0 0;font-size:14px}.pt-nota b{font-size:18px}.pt-barra{height:8px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:6px}.pt-barra i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff6f91,#ffd479,#3fdcbf);transition:width .4s}.pt-dados{display:flex;gap:6px;margin:10px 0 0;flex-wrap:wrap;align-items:center}.pt-dados span{font-size:12px;padding:3px 10px;border-radius:99px;border:1px solid rgba(255,255,255,.15);color:var(--mut,#aab);cursor:pointer}.pt-dados span.ok{border-color:#3fdcbf;color:#3fdcbf}.pt-dados span.mau{border-color:#ff6f91;color:#ff6f91}.pt-dados span.at{box-shadow:0 0 0 2px rgba(127,240,255,.35)}';
const CMDS='Formas: <code>rect(x, y, w, h)</code> <code>circle(x, y, r)</code> <code>line(x1, y1, x2, y2)</code> <code>polygon(pontos)</code> · Cores: <code>fill(cor)</code> <code>stroke(cor, largura)</code> <code>no_fill()</code> <code>no_stroke()</code> <code>background(cor)</code> · Tartaruga: <code>forward(n)</code> <code>back(n)</code> <code>left(graus)</code> <code>right(graus)</code> <code>goto(x, y)</code> <code>set_heading(graus)</code> <code>pen_up()</code> <code>pen_down()</code> <code>pen_color(cor)</code> <code>pen_size(n)</code>';

EXT.motores.pintor=(el,f,end)=>{const{esc,cod,fb,txtL}=A();const dados=f.dados||[''];let tent=0,dicas=0,falhas=0,atual=0,ult=null,verDif=false;
 if(!document.getElementById('pt-css')){const st=document.createElement('style');st.id='pt-css';st.textContent=CSS;document.head.appendChild(st)}
 const chave='arcade.pintor.'+f.t;const salvo=(()=>{try{return localStorage.getItem(chave)}catch(e){return null}})();
 el.innerHTML='<div class="pt"><div><div class="pt-telas"><figure><figcaption>Modelo</figcaption><canvas id="cvM" width="200" height="200"></canvas></figure><figure><figcaption>Seu desenho</figcaption><canvas id="cvS" width="200" height="200"></canvas></figure></div>'+(dados.length>1?'<div class="pt-dados" id="ptd"><span class="api" style="border:0;cursor:default;padding:0">Dados:</span>'+dados.map((_,i)=>'<span data-i="'+i+'">'+(i+1)+'</span>').join('')+'</div>':'')+'<p class="pt-nota" id="nota">Parecido com o modelo: <b>—</b> (precisa de '+Math.round(META*100)+'%)</p><div class="pt-barra"><i id="barra"></i></div><div class="acoes" style="margin-top:10px"><button class="bt2" id="dif" disabled>Mostrar diferenças</button></div><p class="api">'+CMDS+'</p></div><div><div class="licao-t">'+txtL(f.l)+'</div>'+cod(f.x)+'<div class="tarefa"><b>Sua missão</b><p>'+esc(f.task)+(dados.length>1?' O mesmo código precisa acertar os '+dados.length+' conjuntos de dados.':'')+'</p>'+(f.dados?'<p class="api">Dados do conjunto 1 (já existem no seu código):</p>'+cod(dados[0]):'')+'</div><label for="edPt" class="rot">Seu código (Python)</label><textarea class="ed" id="edPt" spellcheck="false" autocapitalize="off">'+esc(salvo??f.c)+'</textarea><div class="acoes"><button class="bt" id="rodar">Pintar ▸</button><button class="bt2" id="dica">Dica</button><button class="bt2" id="sol" hidden>Ver solução</button><button class="bt2" id="reset">Recomeçar</button></div><p class="msg" id="msg"></p><p class="rot">Saída (print)</p><div class="saida" id="saida"><span class="api">Rode o código para ver o que ele imprimiu.</span></div></div></div>';
 const $=s=>el.querySelector(s),msg=$('#msg'),ed=$('#edPt'),cvM=$('#cvM'),cvS=$('#cvS');
 const tela=i=>{atual=i;el.querySelectorAll('#ptd span[data-i]').forEach(s=>s.classList.toggle('at',+s.dataset.i===i));if(!ult)return;const r=ult[i];pinta(cvM,r.sol.cmds);pinta(cvS,r.user.cmds);
  $('#nota').innerHTML='Parecido com o modelo'+(dados.length>1?' (dados '+(i+1)+')':'')+': <b>'+Math.floor(r.nota*100)+'%</b> (precisa de '+Math.round(META*100)+'%)';$('#barra').style.width=Math.max(0,r.nota*100)+'%';
  if(verDif){const x=cvS.getContext('2d'),im=x.getImageData(0,0,200,200);for(let p=0;p<40000;p++){const k=p*4;if(r.mask[p]){im.data[k]=255;im.data[k+1]=40;im.data[k+2]=200}else{im.data[k]=im.data[k]*.35;im.data[k+1]=im.data[k+1]*.35;im.data[k+2]=im.data[k+2]*.35}}x.putImageData(im,0,0)}};
 el.querySelectorAll('#ptd span[data-i]').forEach(s=>s.onclick=()=>tela(+s.dataset.i));
 $('#dif').onclick=()=>{verDif=!verDif;$('#dif').textContent=verDif?'Esconder diferenças':'Mostrar diferenças';tela(atual)};
 ed.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();ed.setRangeText('    ',ed.selectionStart,ed.selectionEnd,'end')}if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();rodar()}});
 ed.addEventListener('input',()=>{try{localStorage.setItem(chave,ed.value)}catch(e){}});
 $('#dica').onclick=()=>{dicas++;msg.className='msg';msg.innerHTML='Dica:'+cod(f.h)};
 $('#sol').onclick=()=>{msg.className='msg';msg.innerHTML='Uma solução (entenda cada linha antes de copiar):'+cod(f.s)};
 $('#reset').onclick=()=>{ed.value=f.c;try{localStorage.removeItem(chave)}catch(e){}};
 const mau=t=>{falhas++;if(falhas>=2)$('#sol').hidden=false;msg.className='msg mau';msg.textContent=t};
 async function rodar(){const bt=$('#rodar');if(bt.disabled)return;const code=ed.value;
  for(const[re,txt]of(f.nao||[]))if(new RegExp(re,'m').test(code)){msg.className='msg mau';msg.textContent=txt;return}
  for(const[re,txt]of(f.req||[]))if(!new RegExp(re,'m').test(code)){msg.className='msg mau';msg.textContent=txt;return}
  bt.disabled=true;tent++;msg.className='msg';msg.textContent=typeof pyPronto!=='undefined'&&!pyPronto?'Preparando o Python... (só demora na primeira vez)':'Pintando...';
  await previa;
  const r=await rodaPy('_roda_tudo('+JSON.stringify(dados)+','+JSON.stringify([code,f.s])+')',[],ENGINE);bt.disabled=false;
  if(r.err==='CARGA'){mau('Não consegui carregar o Python. Confira a internet e recarregue.');return}
  if(r.err==='TEMPO'){mau('Seu código não terminou. Algum while está sem fim?');return}
  const ls=(r.out||'').split('\n'),d=ls.find(l=>l.startsWith('\x01PINTA'));if(!d){mau('Algo deu errado: '+(r.err||'sem resposta'));return}
  const txt=ls.filter(l=>!l.startsWith('\x01PINTA')).join('\n');$('#saida').innerHTML=txt.trim()?'<pre>'+esc(txt)+'</pre>':'<span class="api">(nada impresso)</span>';
  const res=JSON.parse(d.slice(6)).map(([user,sol])=>{const c=compara(imagem(user.cmds),imagem(sol.cmds));return {user,sol,nota:c.nota,mask:c.mask}});
  ult=res;$('#dif').disabled=false;
  const ruim=res.findIndex(x=>x.user.err||x.nota<META);
  el.querySelectorAll('#ptd span[data-i]').forEach(s=>{const x=res[+s.dataset.i];s.classList.toggle('ok',!x.user.err&&x.nota>=META);s.classList.toggle('mau',!!x.user.err||x.nota<META)});
  tela(ruim>=0?ruim:0);
  const e=res.find(x=>x.user.err);
  if(e){const er=e.user.err;mau(er==='MUITO'?'Comandos de desenho demais (mais de 20 mil): algum laço está grande demais?':er.startsWith('SINTAXE')?'Erro de sintaxe na '+er.slice(9)+'. Confira os dois-pontos (:) e a indentação.':'Erro do Python: '+er);return}
  const cr=corRuim(res.flatMap(x=>x.user.cmds));
  if(ruim>=0){mau((dados.length>1?'Dados '+(ruim+1)+': ':'')+'ainda está diferente do modelo. Use "Mostrar diferenças" para ver onde (rosa = diferente).'+(cr?' Atenção: o navegador não conhece a cor "'+cr+'".':''));return}
  msg.className='msg bom';msg.textContent=dados.length>1?'Igual ao modelo nos '+dados.length+' conjuntos de dados!':'Igual ao modelo!';const n=tent===1&&!dicas?3:tent<=3?2:1;fb(el,true,'Tentativas: '+tent+'.','Concluir fase',()=>end(n))}
 $('#rodar').onclick=rodar;
 /* Mostra o modelo antes de rodar: pinta a solução com os dados 1 */
 const previa=(async()=>{try{const r=await rodaPy('_roda_tudo('+JSON.stringify([dados[0]])+','+JSON.stringify([f.s])+')',[],ENGINE);const d=(r.out||'').split('\n').find(l=>l.startsWith('\x01PINTA'));if(d&&!ult)pinta(cvM,JSON.parse(d.slice(6))[0][0].cmds)}catch(e){}})();
 pinta(cvS,[]);};

EXT.modos.pintor={n:'Pintor de código',d:'Escreva Python que desenha: o seu desenho precisa ficar igual ao modelo.',i:'<path d="M4 20l4-1 10-10-3-3L5 16zM14 5l3 3"/><circle cx="7" cy="7" r="2"/>'};

const F=o=>Object.assign({m:'pintor'},o);
EXT.mundos.push({id:'pintor',n:'Pintor de código',s:'✎',c:'#ff9ad5',tr:'web',lv:'Iniciante → avançado',d:'O Ateliê de Luz da Aurora: desenhe com Python. Formas, cores, laços, a tartaruga, gráficos de dados de segurança, pixel art, identicons gerados por hash e árvores com recursão.',f:[
 F({t:'O primeiro retângulo',l:'A tela tem **200 por 200** pontos. O `x` cresce para a **direita** e o `y` cresce para **baixo** (é ao contrário da matemática da escola!). O ponto (0, 0) é o canto de cima, à esquerda. `rect(x, y, largura, altura)` desenha um retângulo com o canto de cima-esquerdo em (x, y).',x:'rect(10, 20, 50, 30)   # canto em x=10, y=20; 50 de largura, 30 de altura',task:'Desenhe um retângulo branco com o canto em x=50, y=60, de largura 100 e altura 80.',c:'rect(0, 0, 30, 30)\n',h:'Troque os números: rect(50, 60, 100, 80)',s:'rect(50, 60, 100, 80)'}),
 F({t:'Cores e círculos',l:'`fill(cor)` escolhe a tinta das próximas formas. A cor é um texto: um nome em inglês (`"orange"`, `"cyan"`) ou um código `"#rrggbb"` (vermelho, verde e azul de 00 a ff). `circle(x, y, raio)` desenha um círculo com **centro** em (x, y). A ordem importa: o que vem depois fica por cima.',x:'fill("cyan")\ncircle(50, 50, 20)\nfill("#ff4d6d")\ncircle(60, 50, 10)   # por cima do ciano',task:'Pinte um sol: um círculo laranja ("orange") de raio 50 no centro da tela (100, 100) e, por cima, um círculo "#ffe08a" de raio 30 no mesmo centro.',c:'circle(100, 100, 50)\n',h:'fill("orange") antes do primeiro círculo; fill("#ffe08a") antes do segundo.',s:'fill("orange")\ncircle(100, 100, 50)\nfill("#ffe08a")\ncircle(100, 100, 30)'}),
 F({t:'Bandeira de faixas',l:'Desenhos são várias formas lado a lado. Pense nas medidas antes de escrever: se cada faixa tem 50 de largura e a primeira começa em x=25, a segunda começa em 25 + 50 = 75.',x:'fill("#1e90ff")\nrect(25, 50, 50, 100)',task:'Faça 3 faixas verticais de largura 50 e altura 100, com y=50: azul "#1e90ff" começando em x=25, branca ("white") logo depois e vermelha "#ff4d6d" por último.',c:'fill("#1e90ff")\nrect(25, 50, 50, 100)\n',h:'A branca começa em x=75 e a vermelha em x=125.',s:'fill("#1e90ff")\nrect(25, 50, 50, 100)\nfill("white")\nrect(75, 50, 50, 100)\nfill("#ff4d6d")\nrect(125, 50, 50, 100)'}),
 F({t:'Repetindo com for',l:'Para desenhar 5 bolinhas em fila, não escreva 5 linhas: use `for i in range(5)`. O `i` vale 0, 1, 2, 3, 4, e você usa ele na conta da posição: `20 + i * 40` dá 20, 60, 100, 140, 180.',x:'for i in range(3):\n    circle(30 + i * 50, 40, 10)',task:'Desenhe 5 círculos amarelos ("#ffd479") de raio 15 em fila, com y=100 e x = 20, 60, 100, 140 e 180.',req:[['\\bfor\\b','Use um laço for.']],c:'fill("#ffd479")\ncircle(20, 100, 15)\n',h:'for i in range(5):\n    circle(20 + i * 40, 100, 15)',s:'fill("#ffd479")\nfor i in range(5):\n    circle(20 + i * 40, 100, 15)'}),
 F({t:'Grade (for dentro de for)',l:'Um laço dentro de outro faz uma **grade**: o de fora escolhe a linha, o de dentro anda pelas colunas. Para cada linha, o de dentro roda inteiro. 5 linhas × 5 colunas = 25 quadrados.',x:'for linha in range(2):\n    for col in range(3):\n        rect(col * 30, linha * 30, 26, 26)',task:'Desenhe uma grade 5 × 5 de quadrados ciano ("#5ee0ff") de 26 por 26. O primeiro fica em (25, 25) e cada um anda 30 para o lado e 30 para baixo.',c:'fill("#5ee0ff")\nfor col in range(5):\n    rect(25 + col * 30, 25, 26, 26)\n',h:'Coloque o for col dentro de um for linha in range(5): e troque o y por 25 + linha * 30.',s:'fill("#5ee0ff")\nfor linha in range(5):\n    for col in range(5):\n        rect(25 + col * 30, 25 + linha * 30, 26, 26)'}),
 F({t:'Tabuleiro (resto da divisão)',l:'O operador `%` dá o **resto** da divisão: `7 % 2` é 1, `8 % 2` é 0. Número par tem resto 0. Num tabuleiro, a casa é clara quando `(linha + col) % 2 == 0`. É o mesmo truque de "alternar" que aparece em tabelas zebradas.',x:'if (linha + col) % 2 == 0:\n    fill("white")\nelse:\n    fill("#2a2e55")',task:'Desenhe um tabuleiro 8 × 8 de casas 20 por 20, começando em (20, 20), sem espaço entre elas. Casa clara: "white"; escura: "#2a2e55". A casa do canto (linha 0, coluna 0) é clara.',c:'for linha in range(8):\n    for col in range(8):\n        rect(20 + col * 20, 20 + linha * 20, 20, 20)\n',h:'Antes do rect, escolha a cor com o if do exemplo.',s:'for linha in range(8):\n    for col in range(8):\n        if (linha + col) % 2 == 0:\n            fill("white")\n        else:\n            fill("#2a2e55")\n        rect(20 + col * 20, 20 + linha * 20, 20, 20)'}),
 F({t:'Degradê (f-string)',l:'Uma cor também pode ser escrita como `"rgb(vermelho, verde, azul)"`, cada um de 0 a 255. Para pôr o valor de uma variável dentro de um texto, use **f-string**: um `f` antes das aspas e a variável entre chaves. `f"rgb({r}, 80, 220)"` com r = 24 vira `"rgb(24, 80, 220)"`.',x:'r = 24\nfill(f"rgb({r}, 80, 220)")',task:'Pinte a tela inteira com 20 faixas verticais de 10 de largura e 200 de altura. A faixa i começa em x = i * 10 e tem a cor rgb(i * 12, 80, 220).',c:'fill("rgb(0, 80, 220)")\nrect(0, 0, 200, 200)\n',h:'for i in range(20):\n    fill(f"rgb({i * 12}, 80, 220)")\n    rect(i * 10, 0, 10, 200)',s:'for i in range(20):\n    fill(f"rgb({i * 12}, 80, 220)")\n    rect(i * 10, 0, 10, 200)'}),
 F({t:'Cidade com funções',l:'Uma função com **parâmetros** desenha a mesma coisa em lugares e tamanhos diferentes: `def predio(x, altura):`. E `enumerate(lista)` entrega a posição e o valor juntos: `for i, a in enumerate(alturas)` dá (0, 60), (1, 120)... A lista `alturas` já existe e muda de um conjunto de dados para outro.',x:'for i, a in enumerate([60, 120]):\n    print(i, a)   # 0 60, depois 1 120',task:'Crie def predio(x, altura): um retângulo "#2a2e55" de largura 30 e a altura dada, com a base no chão (y = 180 - altura); e uma janela "#ffd479" de 10 por 10 em (x + 10, 190 - altura). Desenhe um prédio para cada altura de alturas, com x = 10 + i * 40.',req:[['^def predio\\(','Crie a função com def predio(x, altura):']],dados:['alturas = [60, 120, 90, 150, 40]','alturas = [100, 30, 140, 70, 110]'],c:'def predio(x, altura):\n    fill("#2a2e55")\n    rect(x, 180 - altura, 30, altura)\n\npredio(10, 60)\n',h:'Dentro da função, depois do prédio: fill("#ffd479") e rect(x + 10, 190 - altura, 10, 10). Fora dela: for i, a in enumerate(alturas): predio(10 + i * 40, a)',s:'def predio(x, altura):\n    fill("#2a2e55")\n    rect(x, 180 - altura, 30, altura)\n    fill("#ffd479")\n    rect(x + 10, 190 - altura, 10, 10)\n\nfor i, a in enumerate(alturas):\n    predio(10 + i * 40, a)'}),
 F({t:'A tartaruga',l:'Outro jeito de desenhar: uma **tartaruga** com uma caneta. Ela começa no meio (100, 100), olhando para a direita. `forward(n)` anda n pontos riscando o chão; `left(graus)` e `right(graus)` giram. Para fechar um quadrado: anda e vira 90 graus, 4 vezes.',x:'forward(50)\nleft(90)    # agora olha para cima\nforward(50)',task:'Com a caneta "lime" (pen_color("lime")), desenhe um quadrado de lado 80: forward e left(90), 4 vezes.',req:[['\\bfor\\b','Use um laço for para repetir.']],c:'pen_color("lime")\nforward(80)\n',h:'for i in range(4):\n    forward(80)\n    left(90)',s:'pen_color("lime")\nfor i in range(4):\n    forward(80)\n    left(90)'}),
 F({t:'Qualquer polígono',l:'Para fechar um polígono, a tartaruga dá **uma volta inteira** (360 graus) ao todo. Então, com `lados` lados, cada giro é `360 / lados`. Um triângulo gira 120, um hexágono 60. A variável `lados` já existe e muda em cada conjunto de dados.',x:'lados = 6\ngiro = 360 / lados   # 60.0',task:'Com a caneta "#ff9ad5", desenhe o polígono de lados lados, cada um com 40 de comprimento, girando com left.',dados:['lados = 5','lados = 8','lados = 3'],c:'pen_color("#ff9ad5")\nfor i in range(4):\n    forward(40)\n    left(90)\n',h:'Troque o 4 por lados e o 90 por 360 / lados.',s:'pen_color("#ff9ad5")\nfor i in range(lados):\n    forward(40)\n    left(360 / lados)'}),
 F({t:'Espiral',l:'Se o passo **cresce** a cada volta, o quadrado vira uma **espiral**. Use o `i` do laço no tamanho: `forward(5 + i * 5)`.',x:'for i in range(3):\n    forward(10 + i * 10)\n    left(90)',task:'Com a caneta "#ff7ad9", faça 30 passos: o passo i anda 5 + i * 5 e depois vira left(90).',c:'pen_color("#ff7ad9")\nfor i in range(4):\n    forward(50)\n    left(90)\n',h:'for i in range(30):\n    forward(5 + i * 5)\n    left(90)',s:'pen_color("#ff7ad9")\nfor i in range(30):\n    forward(5 + i * 5)\n    left(90)'}),
 F({t:'Painel de ataques (gráfico de barras)',l:'Num SOC (centro de monitoramento de segurança), um gráfico mostra **tentativas de login com erro** por hora. A barra fica vermelha quando passa do limite: é um possível ataque de força bruta. Cada valor vira uma barra: altura = valor × 8, com a base em y = 190. A lista `tentativas` já existe.',x:'v = 12\naltura = v * 8          # 96\ny = 190 - altura        # a barra "nasce" do chão',task:'Para cada valor v (posição i) em tentativas, desenhe uma barra de largura 20 em x = 10 + i * 25, com altura v * 8 e base em y = 190. Cor "#ff4d6d" se v > 10; senão "#5ee0ff".',dados:['tentativas = [2, 4, 3, 15, 18, 5, 1, 12]','tentativas = [14, 3, 2, 2, 6, 20, 9, 11]'],c:'for i, v in enumerate(tentativas):\n    fill("#5ee0ff")\n    rect(10 + i * 25, 190 - v * 8, 20, v * 8)\n',h:'Troque o fill fixo por um if v > 10: fill("#ff4d6d") / else: fill("#5ee0ff").',s:'for i, v in enumerate(tentativas):\n    if v > 10:\n        fill("#ff4d6d")\n    else:\n        fill("#5ee0ff")\n    rect(10 + i * 25, 190 - v * 8, 20, v * 8)'}),
 F({t:'Pixel art (listas e dicionários)',l:'Uma imagem pode ser uma **lista de textos**: cada texto é uma linha, cada letra é um quadradinho. Um **dicionário** diz a cor de cada letra: `cores["r"]` é `"red"`. Letra que não está no dicionário (como `.`) fica sem pintar. Confira com `if letra in cores:`.',x:'arte = ["r.r", ".r."]\ncores = {"r": "red"}\nfor l, linha in enumerate(arte):\n    for c, letra in enumerate(linha):\n        print(l, c, letra)',task:'Pinte a arte: cada letra vira um quadrado 20 por 20 em (c * 20, l * 20), com a cor do dicionário cores. Pule as letras que não estão em cores.',dados:['arte = ["..........", ".rr....rr.", "rrrr..rrrr", "rrrrrrrrrr", "rrrrrrrrrr", ".rrrrrrrr.", "..rrrrrr..", "...rrrr...", "....rr...."]\ncores = {"r": "#ff4d6d"}','arte = ["...gggg...", "..g....g..", "..g....g..", ".yyyyyyyy.", ".yyyyyyyy.", ".yyykkyyy.", ".yyykkyyy.", ".yyyyyyyy.", ".yyyyyyyy."]\ncores = {"g": "#aab0c8", "y": "#ffd479", "k": "#10122a"}'],c:'for l, linha in enumerate(arte):\n    for c, letra in enumerate(linha):\n        rect(c * 20, l * 20, 20, 20)\n',h:'Dentro do segundo for:\nif letra in cores:\n    fill(cores[letra])\n    rect(c * 20, l * 20, 20, 20)',s:'for l, linha in enumerate(arte):\n    for c, letra in enumerate(linha):\n        if letra in cores:\n            fill(cores[letra])\n            rect(c * 20, l * 20, 20, 20)'}),
 F({t:'Identicon (desenho a partir de hash)',l:'Sites geram um avatar a partir do **hash** do nome da pessoa: o mesmo nome dá sempre o mesmo desenho, e mudar uma letra muda tudo (o **efeito avalanche** da criptografia). O hash SHA-256 em hexadecimal tem 64 caracteres de 0 a f. `int("c", 16)` converte um caractere hexadecimal em número (12). Para o desenho ficar simétrico, a coluna c é copiada na coluna 4 - c.',x:'import hashlib\nh = hashlib.sha256("lia".encode()).hexdigest()\nprint(h[:6])              # a cor\nprint(int(h[6], 16) % 2)  # 0 = pinta',task:'Com h = sha256 de usuario: a cor é "#" + h[:6]. Para cada linha l (0 a 4) e coluna c (0 a 2), leia o caractere h[6 + l * 3 + c]; se int(..., 16) for par, pinte quadrados 30 por 30 em (25 + c * 30, 25 + l * 30) e no espelho (25 + (4 - c) * 30, 25 + l * 30).',dados:['usuario = "lia"','usuario = "rui"','usuario = "aurora-admin"'],c:'import hashlib\nh = hashlib.sha256(usuario.encode()).hexdigest()\nprint(h)\n',h:'fill("#" + h[:6]) uma vez. Depois:\nfor l in range(5):\n    for c in range(3):\n        if int(h[6 + l * 3 + c], 16) % 2 == 0:\n            rect(...)  # o quadrado e o espelho',s:'import hashlib\nh = hashlib.sha256(usuario.encode()).hexdigest()\nfill("#" + h[:6])\nfor l in range(5):\n    for c in range(3):\n        if int(h[6 + l * 3 + c], 16) % 2 == 0:\n            rect(25 + c * 30, 25 + l * 30, 30, 30)\n            rect(25 + (4 - c) * 30, 25 + l * 30, 30, 30)'}),
 F({t:'Relógio (seno e cosseno)',l:'Para pôr pontos num **círculo**, a matemática usa cosseno e seno: o ponto no ângulo `a`, a uma distância `d` do centro (cx, cy), fica em `x = cx + d * cos(a)` e `y = cy + d * sin(a)`. O Python pede o ângulo em **radianos**: `math.radians(30)` converte graus. `stroke(cor, largura)` escolhe a cor e a grossura das linhas.',x:'import math\na = math.radians(90)\nprint(math.cos(a), math.sin(a))   # perto de 0 e 1',task:'Desenhe as 12 marcas de um relógio: para i de 0 a 11, ângulo i * 30 graus, uma linha de distância 60 até 80 do centro (100, 100), com stroke("white", 4). No meio, um círculo "#ff9ad5" de raio 6.',req:[['\\bmath\\.(cos|sin)','Use math.cos e math.sin.']],c:'import math\nstroke("white", 4)\nline(160, 100, 180, 100)\n',h:'for i in range(12):\n    a = math.radians(i * 30)\n    line(100 + 60 * math.cos(a), 100 + 60 * math.sin(a), 100 + 80 * math.cos(a), 100 + 80 * math.sin(a))',s:'import math\nstroke("white", 4)\nfor i in range(12):\n    a = math.radians(i * 30)\n    line(100 + 60 * math.cos(a), 100 + 60 * math.sin(a), 100 + 80 * math.cos(a), 100 + 80 * math.sin(a))\nno_stroke()\nfill("#ff9ad5")\ncircle(100, 100, 6)'}),
 F({t:'Mapa de calor',l:'Um **mapa de calor** mostra uma tabela de números como cores: quanto maior o número, mais quente. Aqui, `acessos` é uma **lista de listas** (linhas = dias, colunas = horas), com valores de 0 a 9. Um analista de segurança bate o olho e vê na hora o horário estranho.',x:'acessos = [[1, 2], [9, 0]]\nprint(acessos[1][0])   # linha 1, coluna 0: 9',task:'Para cada linha l e coluna c de acessos, com valor v, pinte um quadrado 22 por 22 em (12 + c * 22, 45 + l * 22) com a cor rgb(v * 28, 40, 255 - v * 28).',dados:['acessos = [[1, 2, 1, 0, 3, 2, 1, 0], [2, 1, 9, 8, 2, 1, 0, 1], [0, 1, 2, 9, 9, 3, 1, 2], [1, 0, 1, 2, 3, 2, 1, 1], [3, 2, 1, 0, 1, 2, 7, 9]]','acessos = [[9, 9, 0, 0, 1, 1, 2, 2], [0, 0, 5, 5, 1, 1, 0, 0], [1, 1, 1, 1, 9, 9, 9, 9], [2, 3, 4, 5, 6, 7, 8, 9], [0, 0, 0, 0, 0, 0, 0, 0]]'],c:'for l, linha in enumerate(acessos):\n    rect(12, 45 + l * 22, 22, 22)\n',h:'Um for c, v in enumerate(linha): dentro do primeiro; fill(f"rgb({v * 28}, 40, {255 - v * 28})") antes do rect.',s:'for l, linha in enumerate(acessos):\n    for c, v in enumerate(linha):\n        fill(f"rgb({v * 28}, 40, {255 - v * 28})")\n        rect(12 + c * 22, 45 + l * 22, 22, 22)'}),
 F({t:'Árvore fractal (recursão)',l:'**Recursão** é uma função que chama a si mesma com um problema menor. Um galho é: um tronco e, na ponta, dois galhos menores. Toda recursão precisa de uma **parada**: aqui, quando o galho fica menor que 6, a função volta (`return`) sem desenhar. No fim, a tartaruga volta (`back`) para onde começou, e o galho de cima pode continuar.',x:'def conta(n):\n    if n == 0:\n        return\n    print(n)\n    conta(n - 1)\n\nconta(3)   # 3, 2, 1',task:'Escreva def galho(t): se t < 6, return; senão forward(t), left(25), galho(t * 0.7), right(50), galho(t * 0.7), left(25), back(t). Comece com pen_up(), goto(100, 190), set_heading(90), pen_down(), pen_color("#3fdcbf") e chame galho(50).',req:[['^def galho\\(','Crie a função com def galho(t):']],c:'pen_up()\ngoto(100, 190)\nset_heading(90)\npen_down()\npen_color("#3fdcbf")\n\ndef galho(t):\n    forward(t)\n    back(t)\n\ngalho(50)\n',h:'Dentro de galho, antes de tudo: if t < 6: return. Depois do forward(t): left(25), galho(t * 0.7), right(50), galho(t * 0.7), left(25). E por último back(t).',s:'pen_up()\ngoto(100, 190)\nset_heading(90)\npen_down()\npen_color("#3fdcbf")\n\ndef galho(t):\n    if t < 6:\n        return\n    forward(t)\n    left(25)\n    galho(t * 0.7)\n    right(50)\n    galho(t * 0.7)\n    left(25)\n    back(t)\n\ngalho(50)'}),
]});
EXT.reliq.pintor='potion';
})();

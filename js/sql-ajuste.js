/* Arcade do Código: deixa o alasql tratar os nomes de coluna como um banco de verdade, para o apelido (AS) ser livre.
   1) palavras que só o alasql reserva (total, value, count...) viram nomes comuns;
   2) duas colunas com o mesmo nome aparecem as duas (o alasql apagava uma);
   3) EXCEPT e INTERSECT comparam pela posição, e não pelo nome da coluna.
   Só mexe em consultas (SELECT/WITH). Textos, comentários e nomes entre aspas ficam como estão. */
(()=>{
const LIVRES=new Set('total value count sum avg min max aggr percent class matrix graph edge vertex search print echo identity plan open close top temp show new'.split(' '));
const NAO_NOME=new Set(['end','null','true','false']);
const RE=/'(?:[^']|'')*'|"[^"]*"|`[^`]*`|\[[^\]]*\]|--[^\n]*|\/\*[\s\S]*?\*\/|[\p{L}_][\p{L}\p{N}_]*|\d+(?:\.\d+)?|\s+|[\s\S]/gu;
const vazio=t=>/^(\s|--|\/\*)/.test(t),pal=t=>/^[\p{L}_]/u.test(t),nomeT=t=>pal(t)||/^[`"[]./.test(t),limpo=t=>pal(t)?t:t.slice(1,-1);
/* lê uma coluna do SELECT: qual é o nome dela e onde a expressão termina, sem o apelido */
function coluna(ts){const ix=ts.map((t,i)=>i).filter(i=>!vazio(ts[i]));if(!ix.length)return null;const u=ix.length-1,at=j=>ts[ix[j]],lo=j=>(at(j)||'').toLowerCase();
 if(at(u)==='*')return at(u-1)==='.'||u===0?{estrela:1}:{nome:null,fim:ix[u]+1};
 if(u>=2&&lo(u-1)==='as')return{nome:limpo(at(u)),fim:ix[u-2]+1};
 if(nomeT(at(u))&&!NAO_NOME.has(lo(u))){if(u===0||at(u-1)==='.')return ix.every((_,j)=>j%2?at(j)==='.':nomeT(at(j)))?{nome:limpo(at(u)),fim:ix[u]+1}:{nome:null,fim:ix[u]+1};
  if(/^[\p{L}\p{N}_)'`"\]]/u.test(at(u-1))&&!/^(is|not|and|or|like|in|between|then|else|when)$/.test(lo(u-1)))return{nome:limpo(at(u)),fim:ix[u-1]+1}}
 return{nome:null,fim:ix[u]+1}}
function prepara(q){const ts=q.match(RE)||[],perto=(i,p)=>{for(i+=p;i>=0&&i<ts.length;i+=p)if(!vazio(ts[i]))return ts[i].toLowerCase();return''};
 if(!/^(select|with)$/.test(vazio(ts[0]||' ')?perto(0,1):ts[0].toLowerCase()))return q;
 for(let i=0;i<ts.length;i++){const t=ts[i].toLowerCase();if(!LIVRES.has(t))continue;const d=perto(i,1),a=perto(i,-1);
  if(d==='('||d==='.'||(t==='top'&&a==='select'&&/^\d/.test(d))||(t==='percent'&&/^\d/.test(a)))continue;ts[i]='`'+ts[i]+'`'}
 /* listas de colunas dos SELECT que não estão dentro de parênteses */
 const listas=[];let prof=0,atual=null,ini=0,conj=false,uniao=false;
 const fecha=i=>{if(atual){atual.push([ini,i]);listas.push(atual);atual=null}};
 for(let i=0;i<ts.length;i++){const t=ts[i].toLowerCase();if(t==='(')prof++;else if(t===')')prof--;if(prof)continue;
  if(t==='select'){atual=[];ini=i+1}
  else if(/^(distinct|all)$/.test(t)&&atual&&!atual.length&&/^(select)$/.test(perto(i,-1)))ini=i+1;
  else if(t===','&&atual){atual.push([ini,i]);ini=i+1}
  else if(/^(from|where|group|having|order|limit|union|except|intersect)$/.test(t)){fecha(i);if(/^(except|intersect)$/.test(t))conj=true;if(t==='union')uniao=true}}
 fecha(ts.length);
 const cols=listas.map(l=>l.map(([a,b])=>({a,b,...(coluna(ts.slice(a,b))||{estrela:1})})));if(cols.some(l=>l.some(c=>c.estrela)))return ts.join('');
 const troca=[];
 if(conj){const alvo=cols[0].map((c,j)=>c.nome||'c'+(j+1));cols.forEach(l=>{if(l.length===alvo.length)l.forEach((c,j)=>{if(c.nome!==alvo[j])troca.push([c,alvo[j]])})})}
 else if(!uniao)cols.forEach(l=>{const vistos={};l.forEach(c=>{if(!c.nome)return;const n=c.nome.toLowerCase();vistos[n]=(vistos[n]||0)+1;if(vistos[n]>1)troca.push([c,c.nome+':'+vistos[n]])})});
 troca.sort((x,y)=>y[0].a-x[0].a).forEach(([c,n])=>ts.splice(c.a+c.fim,c.b-c.a-c.fim,' AS `'+n+'` '));
 return ts.join('')}
/* colunas do primeiro SELECT (o que não está entre parênteses): [{nome, expr, simples}]; null se tiver * */
function colunas(q){const ts=String(q||'').match(RE)||[];let prof=0,ini=-1;const l=[];const poe=b=>{const p=ts.slice(ini,b),c=coluna(p);if(!c||c.estrela)return false;const expr=p.slice(0,c.fim).join('').trim();l.push({nome:c.nome,expr,simples:/^(\w+\.)?\w+$/.test(expr)&&/^[A-Za-z_]/.test(expr)});return true};
 for(let i=0;i<=ts.length;i++){const t=(ts[i]||'').toLowerCase();if(t==='(')prof++;else if(t===')')prof--;if(prof)continue;
  if(ini<0){if(t==='select'){ini=i+1}}
  else if(/^(distinct|all)$/.test(t)&&!ts.slice(ini,i).some(x=>!vazio(x)))ini=i+1;
  else if(t===','){if(!poe(i))return null;ini=i+1}
  else if(i===ts.length||t==='from'||/^(union|except|intersect|where|order|limit)$/.test(t))return poe(i)?l:null}
 return null}
window.ARC_SQL={prepara,colunas};
})();

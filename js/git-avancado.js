/* Arcade do Código: Git avançado. Motor 'git2': um Git de treino que guarda o conteúdo dos
   arquivos, com índice (stage) de verdade, merge de três vias por linha (com conflitos),
   reset, revert, stash, cherry-pick, rebase, tag e um remoto "origin" com uma colega.
   O núcleo (window.ARC_GIT2.Mundo) não depende da página, para poder ser testado no node. */
(()=>{
const EXT={mundos:[],motores:{},modos:{},trilhas:[],reliq:{}};
(window.ARCADE_EXT=window.ARCADE_EXT||[]).push(EXT);
const A=()=>window.ARC;

/* ---------------- núcleo ---------------- */
const cp=o=>JSON.parse(JSON.stringify(o));
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function hashDe(txt){let h1=0x811c9dc5,h2=0x1234567;for(let i=0;i<txt.length;i++){h1=Math.imul(h1^txt.charCodeAt(i),16777619)>>>0;h2=Math.imul(h2+txt.charCodeAt(i),2654435761)>>>0}return((h1^h2)>>>0).toString(16).padStart(8,'0').slice(0,7)}

/* diff por linhas (LCS) */
function difLinhas(a,b){const A=a===undefined?[]:a.split('\n'),B=b===undefined?[]:b.split('\n');const n=A.length,m=B.length;
 const L=Array.from({length:n+1},()=>new Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const r=[];let i=0,j=0;while(i<n&&j<m){if(A[i]===B[j]){r.push(' '+A[i]);i++;j++}else if(L[i+1][j]>=L[i][j+1])r.push('-'+A[i++]);else r.push('+'+B[j++])}
 while(i<n)r.push('-'+A[i++]);while(j<m)r.push('+'+B[j++]);return r}

/* merge de três vias: por linha quando as três versões têm o mesmo número de linhas; senão, o arquivo todo */
function junta(base,nos,eles,nomeEles){
 if(nos===eles)return{t:nos};if(base===nos)return{t:eles};if(base===eles)return{t:nos};
 if(nos===undefined||eles===undefined)return{t:nos===undefined?eles:nos,conf:true,apagado:true};
 const b=(base===undefined?'':base).split('\n'),o=nos.split('\n'),e=eles.split('\n');
 const bloco=(x,y)=>'<<<<<<< HEAD\n'+x+'\n=======\n'+y+'\n>>>>>>> '+nomeEles;
 if(base!==undefined&&b.length===o.length&&b.length===e.length){let conf=false;const r=b.map((l,i)=>{if(o[i]===e[i])return o[i];if(l===o[i])return e[i];if(l===e[i])return o[i];conf=true;return bloco(o[i],e[i])});return{t:r.join('\n'),conf}}
 return{t:bloco(nos,eles),conf:true}}

class Repo{
 constructor(M){this.M=M;this.files={};this.index={};this.branches={};this.head={b:'main'};this.stash=[];this.tags={};this.remotos={};this.merge=null;this.rebase=null}
 hc(){return this.head.b!==undefined?this.branches[this.head.b]:this.head.h}
 arvore(h){return h?this.M.obj[h].tree:{}}
 hTree(){return this.arvore(this.hc())}
 move(h){if(this.head.b!==undefined)this.branches[this.head.b]=h;else this.head.h=h}
 resolve(ref){if(!ref)return null;const M=this.M;let m=ref.match(/^(.*?)(~(\d*)|\^+)$/);let n=0,base=ref;
  if(m){base=m[1];n=m[2].startsWith('~')?(m[3]===''?1:+m[3]):m[2].length}
  let h=base==='HEAD'?this.hc():this.branches[base]||this.remotos[base]||this.tags[base]||(M.obj[base]?base:Object.keys(M.obj).find(k=>base.length>=4&&k.startsWith(base)));
  if(!h)return null;for(let i=0;i<n;i++){h=M.obj[h].pais[0];if(!h)return null}return h}
 anc(h){const s=new Set(),p=[h];while(p.length){const x=p.pop();if(!x||s.has(x))continue;s.add(x);p.push(...this.M.obj[x].pais)}return s}
 base(a,b){const sa=this.anc(a);const fila=[b],vis=new Set();while(fila.length){const x=fila.shift();if(!x||vis.has(x))continue;vis.add(x);if(sa.has(x))return x;fila.push(...this.M.obj[x].pais)}return null}
 commitar(msg,pais,tree){const M=this.M;M.n++;const h=hashDe(msg+'|'+pais.join(',')+'|'+M.n+'|'+JSON.stringify(tree));M.obj[h]={h,msg,pais,tree:cp(tree),n:M.n,autor:this.autor||'Thai'};return h}
 sujo(){const t=this.hTree();return!igual(t,this.index)||Object.keys(this.index).some(f=>this.files[f]!==this.index[f])}
}

class Mundo{
 constructor(){this.obj={};this.n=0;this.loc=new Repo(this);this.ori=null;this.ext={};this.log=[]}
 arq(f){return this.loc.files[f]}
 /* roda uma linha; devolve {o: texto, er: bool} */
 roda(linha,R){R=R||this.loc;const t=(linha.match(/"[^"]*"|'[^']*'|\S+/g)||[]).map(x=>x.replace(/^["']|["']$/g,''));this.log.push(t);
  const c=t[0];if(!c)return{o:''};
  try{
   if(c==='git')return this.git(t,R);
   if(c==='ls'){const k=Object.keys(R.files).sort();return{o:k.join('  ')||'(pasta vazia)'}}
   if(c==='cat'){if(!(t[1]in R.files))return{o:'cat: '+(t[1]||'')+': arquivo não existe',er:true};return{o:R.files[t[1]]===''?'(arquivo vazio)':R.files[t[1]]}}
   if(c==='echo'){const i=t.findIndex(x=>x==='>'||x==='>>');if(i<0)return{o:t.slice(1).join(' ')};const txt=t.slice(1,i).join(' '),f=t[i+1];if(!f)return{o:'echo: falta o arquivo',er:true};R.files[f]=t[i]==='>>'&&f in R.files&&R.files[f]!==''?R.files[f]+'\n'+txt:txt;return{o:''}}
   if(c==='rm'){if(!(t[1]in R.files))return{o:"rm: '"+(t[1]||'')+"' não existe",er:true};delete R.files[t[1]];return{o:''}}
   if(c==='touch'){if(!t[1])return{o:'touch: falta o nome',er:true};if(!(t[1]in R.files))R.files[t[1]]='';return{o:''}}
   if(c==='help')return{o:'ls  cat  echo "texto" > arq  echo "texto" >> arq  rm  touch  editar arq  clear\ngit status | add | rm --cached | commit [-a] [-m] [--amend] | log [--oneline] [--all] | diff [--staged]\n    show | restore [--staged] | branch [-d] | switch [-c] | checkout | merge [--abort] | reset [--soft|--hard]\n    revert | stash [pop|list] | cherry-pick | rebase [--abort] | tag | fetch | pull | push'};
   return{o:c+': comando não encontrado (digite help)',er:true}
  }catch(e){return{o:'erro: '+e.message,er:true}}}
 git(t,R){const s=t[1],M=this,E=(o)=>({o,er:true}),fl=x=>t.includes(x),args=t.slice(2).filter(x=>!x.startsWith('-'));
  const curto=h=>h.slice(0,7);
  const decor=h=>{const r=[];for(const b in R.branches)if(R.branches[b]===h)r.push(R.head.b===b?'HEAD -> '+b:b);if(R.head.h===h)r.unshift('HEAD');for(const b in R.remotos)if(R.remotos[b]===h)r.push(b);for(const g in R.tags)if(R.tags[g]===h)r.push('tag: '+g);return r.length?' ('+r.join(', ')+')':''};
  const aplicaArvore=(tree)=>{for(const f of Object.keys(R.hTree()))if(R.files[f]===R.index[f])delete R.files[f];for(const f in tree)R.files[f]=tree[f];R.index=cp(tree)};
  switch(s){
  case undefined:return E('Use: git <comando>. Digite help.');
  case'init':return{o:'Initialized empty Git repository'};
  case'status':{const h=R.hTree(),o=[];o.push(R.head.b!==undefined?'On branch '+R.head.b:'HEAD detached at '+curto(R.head.h));
   if(R.merge)o.push('You have unmerged paths. (resolva os conflitos e rode "git commit")');if(R.rebase)o.push('rebase em andamento');
   const st=[],nst=[],un=[],cf=R.merge?R.merge.conf.filter(f=>!R.merge.ok.includes(f)):[];
   for(const f of new Set([...Object.keys(h),...Object.keys(R.index)]))if(h[f]!==R.index[f]&&!cf.includes(f))st.push((f in h?(f in R.index?'modified:   ':'deleted:    '):'new file:   ')+f);
   for(const f in R.index)if(R.files[f]!==R.index[f]&&!cf.includes(f))nst.push((f in R.files?'modified:   ':'deleted:    ')+f);
   for(const f in R.files)if(!(f in R.index)&&!(M.ign(R).some(p=>p.test(f))))un.push(f);
   if(st.length)o.push('Changes to be committed:\n'+st.map(x=>'\t'+x).join('\n'));
   if(cf.length)o.push('Unmerged paths:\n'+cf.map(x=>'\tboth modified:   '+x).join('\n'));
   if(nst.length)o.push('Changes not staged for commit:\n'+nst.map(x=>'\t'+x).join('\n'));
   if(un.length)o.push('Untracked files:\n'+un.map(x=>'\t'+x).join('\n'));
   if(!st.length&&!nst.length&&!un.length&&!cf.length)o.push('nothing to commit, working tree clean');return{o:o.join('\n')}}
  case'add':{if(!args.length&&!fl('-A'))return E('Nothing specified, nothing added.');const alvo=args.includes('.')||fl('-A')?[...new Set([...Object.keys(R.files),...Object.keys(R.index)])].filter(f=>!M.ign(R).some(p=>p.test(f))||f in R.index):args;
   for(const f of alvo){if(!(f in R.files)&&!(f in R.index))return E("fatal: pathspec '"+f+"' did not match any files");if(f in R.files)R.index[f]=R.files[f];else delete R.index[f];if(R.merge&&R.merge.conf.includes(f)&&!R.merge.ok.includes(f)){if(/^<<<<<<<|^=======$|^>>>>>>>/m.test(R.files[f]||''))return{o:'Atenção: '+f+' ainda tem marcas de conflito (<<<<<<<). Edite o arquivo antes.',er:true};R.merge.ok.push(f)}}return{o:''}}
  case'rm':{const f=args[0];if(!(f in R.index))return E("fatal: pathspec '"+(f||'')+"' did not match any files");delete R.index[f];if(!fl('--cached'))delete R.files[f];return{o:"rm '"+f+"'"}}
  case'commit':{const i=t.indexOf('-m');let msg=i>=0?t[i+1]:null;const am=t.find(x=>/^-a/.test(x)&&x!=='--amend')||fl('-am');
   if(am)for(const f in R.index){if(f in R.files)R.index[f]=R.files[f];else delete R.index[f]}
   if(i<0&&t.includes('-am'))msg=t[t.indexOf('-am')+1];
   if(R.merge){const falta=R.merge.conf.filter(f=>!R.merge.ok.includes(f));if(falta.length)return E('error: Committing is not possible because you have unmerged files: '+falta.join(', '));const h=R.commitar(msg||R.merge.msg,[R.hc(),R.merge.eles],R.index);R.move(h);R.merge=null;return{o:'['+(R.head.b||'HEAD')+' '+h+'] '+(msg||'Merge concluído')}}
   if(fl('--amend')){const v=M.obj[R.hc()];const h=R.commitar(msg||v.msg,v.pais,R.index);R.move(h);return{o:'['+(R.head.b||'HEAD')+' '+h+'] '+(msg||v.msg)+' (amend: o commit antigo foi substituído)'}}
   if(!msg)return E('Use: git commit -m "mensagem"');if(igual(R.index,R.hTree()))return E('nothing to commit, working tree clean (use "git add" antes)');
   const h=R.commitar(msg,R.hc()?[R.hc()]:[],R.index);R.move(h);return{o:'['+(R.head.b||'HEAD')+' '+h+'] '+msg}}
  case'log':{const um=fl('--oneline');let ini=fl('--all')?[R.hc(),...Object.values(R.branches),...Object.values(R.remotos),...Object.values(R.tags)]:[args[0]?R.resolve(args[0]):R.hc()];
   const vis=new Set();for(const h of ini)if(h)for(const x of R.anc(h))vis.add(x);const cs=[...vis].map(h=>M.obj[h]).sort((a,b)=>b.n-a.n);
   if(!cs.length)return E('fatal: your current branch does not have any commits yet');
   return{o:cs.map(c=>um?(fl('--graph')?(c.pais.length>1?'*   ':'* '):'')+curto(c.h)+decor(c.h)+' '+c.msg:'commit '+c.h+decor(c.h)+(c.pais.length>1?'\nMerge: '+c.pais.map(curto).join(' '):'')+'\nAuthor: '+c.autor+'\n\n    '+c.msg).join(um?'\n':'\n\n')}}
  case'diff':{const de=fl('--staged')||fl('--cached')?R.hTree():R.index,para=fl('--staged')||fl('--cached')?R.index:R.files;const o=[];
   const fs=args.length?args:[...new Set([...Object.keys(de),...Object.keys(para)])].sort();
   for(const f of fs){if(!fl('--staged')&&!fl('--cached')&&!(f in R.index))continue;if(de[f]===para[f])continue;o.push('--- a/'+f+'\n+++ b/'+f+'\n'+difLinhas(de[f],para[f]).filter((l,i,a)=>l[0]!==' '||a.slice(Math.max(0,i-2),i+3).some(x=>x[0]!==' ')).join('\n'))}
   return{o:o.join('\n')}}
  case'show':{const h=R.resolve(args[0]||'HEAD');if(!h)return E("fatal: bad revision '"+args[0]+"'");const c=M.obj[h],p=c.pais[0]?M.obj[c.pais[0]].tree:{};const o=['commit '+h+decor(h),'Author: '+c.autor,'','    '+c.msg];
   for(const f of [...new Set([...Object.keys(p),...Object.keys(c.tree)])].sort())if(p[f]!==c.tree[f])o.push('--- a/'+f+'\n+++ b/'+f+'\n'+difLinhas(p[f],c.tree[f]).join('\n'));return{o:o.join('\n')}}
  case'restore':{const f=args[0];if(!f)return E('Diga o arquivo.');if(fl('--staged')){const h=R.hTree();if(f in h)R.index[f]=h[f];else delete R.index[f];return{o:''}}if(!(f in R.index))return E("error: pathspec '"+f+"' did not match any file(s) known to git");R.files[f]=R.index[f];return{o:''}}
  case'branch':{if(fl('-d')||fl('-D')){const b=args[0];if(!(b in R.branches))return E("error: branch '"+b+"' not found.");if(R.head.b===b)return E("error: Cannot delete branch '"+b+"' checked out");if(fl('-d')&&!R.anc(R.hc()).has(R.branches[b]))return E("error: The branch '"+b+"' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D "+b+"'.");delete R.branches[b];return{o:'Deleted branch '+b}}
   if(args[0]){if(args[0]in R.branches)return E("fatal: a branch named '"+args[0]+"' already exists");R.branches[args[0]]=R.hc();return{o:''}}
   return{o:Object.keys(R.branches).sort().map(b=>(R.head.b===b?'* ':'  ')+b).join('\n')+(fl('-a')?'\n'+Object.keys(R.remotos).map(b=>'  remotes/'+b).join('\n'):'')}}
  case'switch':case'checkout':{const cria=fl('-c')||fl('-b');let alvo=args[0];if(!alvo)return E('Diga o ramo.');
   if(R.merge)return E('error: você está no meio de um merge. Termine (commit) ou desista (git merge --abort).');
   if(cria){if(alvo in R.branches)return E("fatal: a branch named '"+alvo+"' already exists");R.branches[alvo]=R.hc();R.head={b:alvo};return{o:"Switched to a new branch '"+alvo+"'"}}
   let h,nova;if(alvo in R.branches){h=R.branches[alvo];nova={b:alvo}}else if(('origin/'+alvo)in R.remotos){R.branches[alvo]=R.remotos['origin/'+alvo];h=R.branches[alvo];nova={b:alvo}}else{h=R.resolve(alvo);if(!h||(s==='switch'&&!fl('--detach')))return E(h?"fatal: a branch is expected, got commit '"+alvo+"' (use --detach)":"fatal: invalid reference: "+alvo);nova={h}}
   const nt=R.arvore(h),ht=R.hTree();for(const f of new Set([...Object.keys(ht),...Object.keys(nt),...Object.keys(R.index)]))if(nt[f]!==ht[f]&&(R.files[f]!==ht[f]||R.index[f]!==ht[f]))return E('error: Your local changes to the following files would be overwritten by checkout:\n\t'+f+'\nPlease commit your changes or stash them before you switch branches.');
   for(const f of Object.keys(ht))if(R.files[f]===ht[f]&&!(f in nt))delete R.files[f];for(const f in nt)if(R.files[f]===ht[f]||!(f in R.files))R.files[f]=nt[f];
   for(const f of Object.keys(R.index))if(R.index[f]===ht[f])delete R.index[f];for(const f in nt)if(!(f in R.index)||R.index[f]===ht[f])R.index[f]=nt[f];
   R.head=nova;return{o:nova.b?"Switched to branch '"+nova.b+"'":'Note: switching to '+curto(h)+".\nYou are in 'detached HEAD' state. (olhe à vontade; para voltar: git switch main)"}}
  case'merge':{if(fl('--abort')){if(!R.merge)return E('fatal: There is no merge to abort');R.files=cp(R.merge.files);R.index=cp(R.hTree());R.merge=null;return{o:'Merge desfeito: tudo voltou a como estava antes.'}}
   if(R.merge)return E('error: Merging is not possible because you have unmerged files.');const nome=args[0],eles=R.resolve(nome);if(!eles)return E('merge: '+nome+' - not something we can merge');
   if(R.sujo())return E('error: Your local changes would be overwritten by merge. Commit or stash them.');const nos=R.hc(),b=R.base(nos,eles);
   if(b===eles)return{o:'Already up to date.'};
   if(b===nos&&!fl('--no-ff')){aplicaArvore(R.arvore(eles));R.move(eles);return{o:'Updating '+curto(nos)+'..'+curto(eles)+'\nFast-forward'}}
   const bt=R.arvore(b),nt=R.arvore(nos),et=R.arvore(eles),res={},conf=[];
   for(const f of new Set([...Object.keys(bt),...Object.keys(nt),...Object.keys(et)])){const j=junta(bt[f],nt[f],et[f],nome);if(j.t!==undefined)res[f]=j.t;if(j.conf)conf.push(f)}
   const msg="Merge branch '"+nome+"'";
   if(!conf.length){const h=R.commitar(msg,[nos,eles],res);aplicaArvore(res);R.move(h);return{o:"Merge made by the 'ort' strategy."}}
   R.merge={eles,msg,conf,ok:[],files:cp(R.files)};for(const f in res)R.files[f]=res[f];for(const f in res)if(!conf.includes(f))R.index[f]=res[f];
   return{o:conf.map(f=>'CONFLICT (content): Merge conflict in '+f).join('\n')+'\nAutomatic merge failed; fix conflicts and then commit the result.',er:false}}
  case'reset':{const modo=fl('--hard')?'hard':fl('--soft')?'soft':'mixed';const alvo=args[0]||'HEAD';
   if(!t.slice(2).some(x=>x.startsWith('-'))&&args[0]&&(args[0]in R.files||args[0]in R.index)&&!R.resolve(args[0])){const h=R.hTree(),f=args[0];if(f in h)R.index[f]=h[f];else delete R.index[f];return{o:'Unstaged changes after reset:\nM\t'+f}}
   const h=R.resolve(alvo);if(!h)return E("fatal: ambiguous argument '"+alvo+"'");R.merge=null;R.move(h);if(modo!=='soft')R.index=cp(R.arvore(h));if(modo==='hard'){R.files=Object.assign(Object.fromEntries(Object.entries(R.files).filter(([f])=>!(f in R.index)&&!(f in M.obj[h].tree)&&!Object.values(M.obj).some(c=>f in c.tree))),cp(R.arvore(h)))}
   return{o:modo==='hard'?'HEAD is now at '+curto(h)+' '+M.obj[h].msg:''}}
  case'revert':{const h=R.resolve(args[0]);if(!h)return E("fatal: bad revision '"+(args[0]||'')+"'");if(R.sujo())return E('error: your local changes would be overwritten by revert.');const c=M.obj[h],p=c.pais[0]?M.obj[c.pais[0]].tree:{},at=cp(R.hTree());
   for(const f of new Set([...Object.keys(p),...Object.keys(c.tree)]))if(p[f]!==c.tree[f]){if(at[f]!==c.tree[f])return E('error: could not revert '+curto(h)+' (o arquivo '+f+' mudou depois; neste treino, faça na mão)');if(f in p)at[f]=p[f];else delete at[f]}
   const msg='Revert "'+c.msg+'"';const n=R.commitar(msg,[R.hc()],at);aplicaArvore(at);R.move(n);return{o:'['+(R.head.b||'HEAD')+' '+n+'] '+msg}}
  case'stash':{const sub=t[2]||'push';if(sub==='list')return{o:R.stash.map((x,i)=>'stash@{'+i+'}: WIP on '+x.b+': '+x.msg).join('\n')};
   if(sub==='pop'||sub==='apply'){if(!R.stash.length)return E('No stash entries found.');const x=R.stash[0];for(const f in x.files)R.files[f]=x.files[f];for(const f of x.del)delete R.files[f];for(const f in x.idx)R.index[f]=x.idx[f];if(sub==='pop')R.stash.shift();return{o:'Mudanças guardadas voltaram.'+(sub==='pop'?' Dropped stash@{0}':'')}}
   if(!R.sujo())return E('No local changes to save');const ht=R.hTree(),x={b:R.head.b||'HEAD',msg:R.hc()?M.obj[R.hc()].msg:'',files:{},del:[],idx:{}};
   for(const f in R.index){if(R.files[f]!==ht[f]){if(f in R.files)x.files[f]=R.files[f];else x.del.push(f)}if(R.index[f]!==ht[f])x.idx[f]=R.index[f]}
   for(const f in x.files)if(f in ht)R.files[f]=ht[f];else delete R.files[f];for(const f of x.del)R.files[f]=ht[f];R.index=cp(ht);R.stash.unshift(x);return{o:'Saved working directory and index state WIP on '+x.b}}
  case'cherry-pick':{const h=R.resolve(args[0]);if(!h)return E("fatal: bad revision '"+(args[0]||'')+"'");if(R.sujo())return E('error: your local changes would be overwritten by cherry-pick.');const c=M.obj[h],p=c.pais[0]?M.obj[c.pais[0]].tree:{},at=cp(R.hTree());
   for(const f of new Set([...Object.keys(p),...Object.keys(c.tree)]))if(p[f]!==c.tree[f]){const j=junta(p[f],at[f],c.tree[f],curto(h));if(j.conf)return E('error: could not apply '+curto(h)+' (conflito em '+f+'; neste treino, escolha outro commit)');if(j.t===undefined)delete at[f];else at[f]=j.t}
   const n=R.commitar(c.msg,[R.hc()],at);aplicaArvore(at);R.move(n);return{o:'['+(R.head.b||'HEAD')+' '+n+'] '+c.msg}}
  case'rebase':{if(fl('--abort')){if(!R.rebase)return E('No rebase in progress?');return{o:''}}const onto=R.resolve(args[0]);if(!onto)return E('fatal: invalid upstream '+(args[0]||''));if(R.head.b===undefined)return E('fatal: rebase só num ramo');if(R.sujo())return E('error: cannot rebase: You have unstaged changes.');
   const b=R.base(R.hc(),onto);if(b===onto||R.anc(onto).has(R.hc())&&b===R.hc()&&R.hc()===onto)return{o:'Current branch '+R.head.b+' is up to date.'};
   if(b===R.hc()){aplicaArvore(R.arvore(onto));R.move(onto);return{o:'Fast-forwarded '+R.head.b+' to '+args[0]+'.'}}
   const lista=[];let x=R.hc();while(x&&x!==b){lista.unshift(x);x=M.obj[x].pais[0]}let novo=onto;
   for(const h of lista){const c=M.obj[h],p=c.pais[0]?M.obj[c.pais[0]].tree:{},at=cp(R.arvore(novo));for(const f of new Set([...Object.keys(p),...Object.keys(c.tree)]))if(p[f]!==c.tree[f]){const j=junta(p[f],at[f],c.tree[f],curto(h));if(j.conf)return E('CONFLICT ao reaplicar "'+c.msg+'". Neste treino o rebase foi cancelado: tudo continua como estava.');if(j.t===undefined)delete at[f];else at[f]=j.t}novo=R.commitar(c.msg,[novo],at)}
   aplicaArvore(R.arvore(novo));R.move(novo);return{o:'Successfully rebased and updated refs/heads/'+R.head.b+'.'}}
  case'tag':{if(!args[0])return{o:Object.keys(R.tags).sort().join('\n')};if(args[0]in R.tags)return E("fatal: tag '"+args[0]+"' already exists");const h=R.resolve(args[1]||'HEAD');if(!h)return E('fatal: Failed to resolve '+args[1]);R.tags[args[0]]=h;return{o:''}}
  case'fetch':{if(!M.ori)return E("fatal: 'origin' does not appear to be a git repository");for(const b in M.ori.branches)R.remotos['origin/'+b]=M.ori.branches[b];return{o:'From origin\n'+Object.keys(M.ori.branches).map(b=>'   '+b+' -> origin/'+b).join('\n')}}
  case'pull':{if(!M.ori)return E("fatal: no remote 'origin'");const r=M.git(['git','fetch'],R);const b=R.head.b;if(!(('origin/'+b)in R.remotos))return E('There is no tracking information for the current branch.');const m=M.git(['git','merge','origin/'+b],R);return{o:r.o+'\n'+m.o,er:m.er}}
  case'push':{if(!M.ori)return E("fatal: no remote 'origin'");const b=args[1]||R.head.b,h=R.branches[b];if(!h)return E('error: src refspec '+b+' does not match any');
   if(fl('--tags')){for(const g in R.tags)M.ori.tags[g]=R.tags[g];return{o:'To origin\n * [new tag]  '+Object.keys(R.tags).join(', ')}}
   const rh=M.ori.branches[b];if(rh&&!R.anc(h).has(rh)&&!fl('--force')&&!fl('-f'))return E(' ! [rejected]        '+b+' -> '+b+' (fetch first)\nerror: failed to push some refs to origin\nhint: Updates were rejected because the remote contains work that you do not have locally.\nhint: Use "git pull" before pushing again.');
   M.ori.branches[b]=h;M.ori.files=cp(M.obj[h].tree);M.ori.index=cp(M.obj[h].tree);R.remotos['origin/'+b]=h;return{o:'To origin\n   '+(rh?curto(rh)+'..'+curto(h):'* [new branch]')+'  '+b+' -> '+b}}
  default:return E("git: '"+s+"' is not a git command. Digite help.")}}
 ign(R){const g=R.files['.gitignore'];if(!g)return[];return g.split('\n').map(x=>x.trim()).filter(Boolean).map(p=>new RegExp('^'+p.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\/$/,'/.*')+'$'))}
 /* monta o cenário: linhas de comando; "@origin ..." roda no remoto; "@clone" copia o remoto para o local; "@autor Nome" troca o autor */
 monta(linhas){for(const l of linhas){if(l==='@clone'){const o=this.ori;this.loc.files=cp(o.files);this.loc.index=cp(o.index);this.loc.branches=cp(o.branches);this.loc.head={b:'main'};for(const b in o.branches)this.loc.remotos['origin/'+b]=o.branches[b];continue}
  if(l==='@origin'){this.ori=new Repo(this);this.ori.autor='Bia';continue}
  let R=this.loc;let x=l;if(l.startsWith('@origin ')){R=this.ori;x=l.slice(8)}
  if(x.startsWith('@set ')){const i=x.indexOf(' ',5);R.files[x.slice(5,i)]=x.slice(i+1).replace(/\\n/g,'\n');continue}
  const r=this.roda(x,R);if(r.er)throw new Error('cenário: '+x+' -> '+r.o)}this.log=[]}
 /* ajudantes para as missões */
 msgs(ref){const R=this.loc,h=ref?R.resolve(ref):R.hc();if(!h)return[];const o=[];let x=h;while(x){o.push(this.obj[x].msg);x=this.obj[x].pais[0]}return o}
 ultimo(){const h=this.loc.hc();return h?this.obj[h]:null}
 limpo(){const R=this.loc;return!R.sujo()&&!Object.keys(R.files).some(f=>!(f in R.index)&&!this.ign(R).some(p=>p.test(f)))}
 usou(...p){return this.log.some(t=>t[0]===p[0]&&(p.length<2||t[1]===p[1])&&p.slice(2).every(x=>t.includes(x)))}
 noHead(f){return this.loc.hTree()[f]}
}

window.ARC_GIT2={Mundo,junta,difLinhas};

/* ---------------- motor da página ---------------- */
EXT.modos.git2={n:'Git de verdade',d:'Um terminal com um Git de treino que guarda os arquivos de verdade: merge, conflitos, reset, stash, rebase e remoto. Use editar arquivo para abrir um editor.',i:'<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M6 8.5v7M18 11.5c0 4-6 3-11.5 5"/>'};
EXT.motores.git2=(el,f,end)=>{const{esc,fb}=A();const M=new Mundo();M.monta(f.cena);const it=f;let mi=0,erros=0,dicas=0;const hist=[];let hi=0;
 el.innerHTML='<div class="term"><div class="tela" id="tela"><pre id="saida">Git de treino. Digite help para ver os comandos. Para mudar um arquivo: editar nome-do-arquivo\n</pre><form id="tf"><span class="pr" id="pr"></span><input id="cmd" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Comando"></form><div class="g2-ed" id="ed" hidden><p class="rot" id="edn"></p><textarea class="ed" id="edt" spellcheck="false"></textarea><div class="acoes"><button class="bt" id="eds">Salvar</button><button class="bt2" id="edc">Cancelar</button></div></div></div><div><p class="perg" style="margin-top:0">Missões</p><ol class="missoes" id="ms"></ol><div class="acoes"><button class="bt2" id="dc">Mostrar dica</button></div><p class="msg" id="dmsg"></p></div></div>';
 const saida=el.querySelector('#saida'),inp=el.querySelector('#cmd'),tela=el.querySelector('#tela'),ed=el.querySelector('#ed'),edt=el.querySelector('#edt');let editando=null;
 const pr=()=>{const R=M.loc;el.querySelector('#pr').textContent='thai@arcade:~/'+(f.pasta||'projeto')+' ('+(R.head.b!==undefined?R.head.b:R.head.h.slice(0,7))+(R.merge?'|MERGING':'')+')$'};
 const lista=()=>el.querySelector('#ms').innerHTML=it.ms.map((x,i)=>'<li class="'+(i<mi?'feita':i===mi?'agora':'')+'">'+(i<mi?'✓ ':'')+esc(x.p)+'</li>').join('');
 const out=(t,cls)=>{const sp=document.createElement('span');if(cls)sp.className=cls;sp.textContent=t+'\n';saida.appendChild(sp);tela.scrollTop=tela.scrollHeight};
 const confere=()=>{while(mi<it.ms.length&&it.ms[mi].ok(M)){mi++;lista();el.querySelector('#dmsg').textContent='';
   if(mi===it.ms.length){out('\n✓ Todas as missões cumpridas!','pr');inp.disabled=true;fb(el.querySelector('.term').parentNode,true,(f.fim?f.fim+' ':'')+'Comandos com erro: '+erros+'. Dicas usadas: '+dicas+'.','Concluir fase',()=>end(erros+dicas<=2?3:erros+dicas<=5?2:1))}}};
 const roda=v=>{const t=v.split(/\s+/);if(t[0]==='clear'){saida.textContent='';return}
  if(t[0]==='editar'||t[0]==='nano'||t[0]==='code'){const n=t[1];if(!n){out('editar: diga o arquivo','er');erros++;return}editando=n;el.querySelector('#edn').textContent='Editando '+n+' (Salvar grava o arquivo)';edt.value=M.loc.files[n]||'';ed.hidden=false;edt.focus();return}
  const r=M.roda(v);if(r.o)out(r.o,r.er?'er':'');if(r.er)erros++;confere()};
 el.querySelector('#eds').onclick=()=>{M.loc.files[editando]=edt.value.replace(/\r/g,'').replace(/\n+$/,'');M.log.push(['editar',editando]);out('(salvo: '+editando+')');ed.hidden=true;inp.focus();confere()};
 el.querySelector('#edc').onclick=()=>{ed.hidden=true;inp.focus()};
 el.querySelector('#tf').onsubmit=e=>{e.preventDefault();const v=inp.value.trim();out(el.querySelector('#pr').textContent+' '+v,'pr');inp.value='';if(v){hist.push(v);hi=hist.length;roda(v)}pr()};
 inp.addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&hi>0){inp.value=hist[--hi];e.preventDefault()}else if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||''}});
 tela.onclick=e=>{if(!e.target.closest('#ed'))inp.focus({preventScroll:true})};
 el.querySelector('#dc').onclick=()=>{if(mi<it.ms.length){dicas++;el.querySelector('#dmsg').innerHTML='Tente: <code>'+esc(it.ms[mi].h)+'</code>'}};
 pr();lista();inp.focus({preventScroll:true})};
const css=document.createElement('style');css.textContent='.g2-ed{margin-top:10px;padding:12px;border-radius:14px;background:rgba(127,240,216,.06);border:1px solid rgba(127,240,216,.35)}.g2-ed textarea{width:100%;min-height:150px;box-sizing:border-box}';document.head.appendChild(css);

/* ---------------- fases ---------------- */
const BASE=['echo "print(\'Olá, loja\')" > app.py','echo "# Loja da Bia" > README.md','git init','git add .','git commit -m "primeira versão"'];
const CFG='@set config.py PRECO_FRETE = 15\\nDESCONTO = 0\\nMOEDA = "BRL"';
const F=(t,l,x,cena,ms,o)=>({m:'git2',t,l,x,cena,ms,task:ms.map(m=>m.p).join(' '),...(o||{})});
const S=(p,h,ok)=>({p,h,ok});

EXT.mundos.push({id:'gitx',n:'Git avançado',s:'GX',c:'#ff9a6b',tr:'ferramentas',lv:'Avançado',d:'O Git que você vai usar no trabalho: ver diferenças, desfazer, ramos que se juntam, conflitos, stash, rebase e trabalho em equipe com um remoto.',f:[
 F('O estado de tudo','O Git tem **três lugares**: a pasta (o que você edita), o **stage** (o que vai no próximo commit) e o **histórico** (os commits). `git status` mostra a diferença entre os três. `git log --oneline` mostra a história em uma linha por commit.','$ git status\n$ git add app.py\n$ git commit -m "mensagem curta e clara"\n$ git log --oneline',
  [...BASE,'@set app.py print(\'Olá, loja\')\\nprint(\'Promoção!\')'],[
  S('Veja o estado do projeto.','git status',M=>M.usou('git','status')),
  S('Leve app.py para o stage.','git add app.py',M=>M.loc.index['app.py']===M.arq('app.py')),
  S('Faça o commit com a mensagem "mostra promoção".','git commit -m "mostra promoção"',M=>M.ultimo().msg==='mostra promoção'),
  S('Veja a história, uma linha por commit.','git log --oneline',M=>M.usou('git','log','--oneline'))]),
 F('O que mudou? (diff)','`git diff` mostra o que mudou na pasta e ainda **não** está no stage. `git diff --staged` mostra o que já está no stage. Linhas com `-` saíram, com `+` entraram. Leia o diff antes de todo commit: é assim que se pega senha esquecida e print de teste.','$ git diff\n$ git add .\n$ git diff --staged',
  [...BASE,CFG,'git add config.py','git commit -m "configuração"','@set config.py PRECO_FRETE = 20\\nDESCONTO = 0\\nMOEDA = "BRL"','@set app.py print(\'Olá, loja\')\\nprint(\'DEBUG senha=1234\')'],[
  S('Veja o que mudou nos arquivos.','git diff',M=>M.usou('git','diff')),
  S('Uma das mudanças é um print de teste com senha. Volte app.py para a versão do último commit.','git restore app.py',M=>M.arq('app.py')===M.noHead('app.py')),
  S('Leve só a mudança boa (config.py) para o stage.','git add config.py',M=>M.loc.index['config.py']===M.arq('config.py')&&M.arq('config.py').includes('20')),
  S('Confira o que vai no commit.','git diff --staged',M=>M.usou('git','diff','--staged')),
  S('Commit: "frete passa a 20".','git commit -m "frete passa a 20"',M=>M.ultimo().msg==='frete passa a 20'&&!M.noHead('app.py').includes('senha'))]),
 F('Tirar do stage','Colocou no stage sem querer? `git restore --staged arquivo` tira do stage, **sem perder** o que você escreveu. Atalho para tracked: `git commit -am "msg"` faz o add de tudo que o Git já conhece e o commit de uma vez (arquivos novos ficam de fora).','$ git restore --staged notas.txt\n$ git commit -am "mensagem"',
  [...BASE,'@set app.py print(\'Olá, loja\')\\nprint(\'Frete grátis acima de 200\')','@set notas.txt rascunho pessoal: ligar para o banco','git add .'],[
  S('Veja o estado: os dois arquivos estão no stage.','git status',M=>M.usou('git','status')),
  S('Tire notas.txt do stage (é um rascunho seu).','git restore --staged notas.txt',M=>!('notas.txt'in M.loc.index)&&'notas.txt'in M.loc.files),
  S('Faça o commit de app.py com a mensagem "frete grátis".','git commit -m "frete grátis"',M=>M.ultimo().msg==='frete grátis'&&!('notas.txt'in M.loc.hTree())),
  S('notas.txt continua na pasta? Confira com ls.','ls',M=>M.usou('ls')&&'notas.txt'in M.loc.files)]),
 F('Consertar o último commit (amend)','Errou a mensagem ou esqueceu um arquivo no **último** commit? `git commit --amend` refaz o último commit. Ele cria um commit **novo** no lugar do antigo: só use em commit que você ainda não enviou (push).','$ git add esquecido.py\n$ git commit --amend -m "mensagem certa"',
  [...BASE,'@set teste_app.py def test_ola():\\n    assert True','@set app.py print(\'Olá, loja\')\\nprint(\'Carrinho\')','git add app.py','git commit -m "carinho"'],[
  S('Veja a história: a mensagem está errada (carinho).','git log --oneline',M=>M.usou('git','log')),
  S('O arquivo de teste também ficou de fora. Leve teste_app.py para o stage.','git add teste_app.py',M=>'teste_app.py'in M.loc.index),
  S('Refaça o último commit com a mensagem "carrinho e teste".','git commit --amend -m "carrinho e teste"',M=>M.ultimo().msg==='carrinho e teste'&&'teste_app.py'in M.loc.hTree()&&!M.msgs().includes('carinho')),
  S('Confira: só 2 commits na história.','git log --oneline',M=>M.usou('git','log')&&M.msgs().length===2)]),
 F('Juntar um ramo (merge rápido)','Trabalhe num ramo e depois junte no main com `git merge nome-do-ramo` (estando no main). Se o main não andou enquanto isso, o Git só **avança o ponteiro**: isso se chama fast-forward, e não cria commit novo.','$ git switch -c cupom\n...commits...\n$ git switch main\n$ git merge cupom\n$ git branch -d cupom',
  [...BASE],[
  S('Crie o ramo cupom e entre nele.','git switch -c cupom',M=>M.loc.head.b==='cupom'),
  S('Crie cupom.py com o texto DESCONTO_CUPOM = 10.','echo "DESCONTO_CUPOM = 10" > cupom.py',M=>(M.arq('cupom.py')||'').includes('DESCONTO_CUPOM')),
  S('Commit: "cupom de desconto" (lembre do add).','git add cupom.py e depois git commit -m "cupom de desconto"',M=>M.ultimo().msg==='cupom de desconto'&&M.loc.head.b==='cupom'),
  S('Volte para o main.','git switch main',M=>M.loc.head.b==='main'),
  S('Junte o ramo cupom no main.','git merge cupom',M=>M.loc.branches.main===M.loc.branches.cupom||(M.loc.hTree()['cupom.py']&&!('cupom'in M.loc.branches))),
  S('Apague o ramo cupom, que já foi juntado.','git branch -d cupom',M=>!('cupom'in M.loc.branches)&&'cupom.py'in M.loc.hTree())]),
 F('Merge de verdade','Se o main **também** andou, o Git faz um **commit de merge** com dois pais, juntando as duas histórias. Arquivos diferentes, ou linhas diferentes do mesmo arquivo, se juntam sozinhos.','$ git merge nome\n$ git log --oneline --graph --all',
  [...BASE,CFG,'git add .','git commit -m "configuração"','git switch -c frete','@set config.py PRECO_FRETE = 12\\nDESCONTO = 0\\nMOEDA = "BRL"','git commit -am "frete mais barato"','git switch main','@set config.py PRECO_FRETE = 15\\nDESCONTO = 5\\nMOEDA = "BRL"','git commit -am "desconto de 5"'],[
  S('Veja todos os ramos e a história.','git log --oneline --all',M=>M.usou('git','log')),
  S('Junte o ramo frete no main.','git merge frete',M=>M.ultimo().pais.length===2),
  S('Veja config.py: as duas mudanças estão lá?','cat config.py',M=>M.usou('cat','config.py')&&M.arq('config.py').includes('12')&&M.arq('config.py').includes('= 5'))],{fim:'O frete mudou numa linha e o desconto em outra: o Git juntou sozinho.'}),
 F('Conflito!','Quando os dois lados mudam a **mesma linha**, o Git não adivinha: ele marca o conflito no arquivo.\n\n`<<<<<<< HEAD` é a sua versão, `=======` separa, `>>>>>>> ramo` é a versão do outro. Para resolver: edite o arquivo, deixe o texto certo **sem as marcas**, depois `git add` e `git commit`.','<<<<<<< HEAD\nPRECO_FRETE = 18\n=======\nPRECO_FRETE = 12\n>>>>>>> frete',
  [...BASE,CFG,'git add .','git commit -m "configuração"','git switch -c frete','@set config.py PRECO_FRETE = 12\\nDESCONTO = 0\\nMOEDA = "BRL"','git commit -am "frete 12"','git switch main','@set config.py PRECO_FRETE = 18\\nDESCONTO = 0\\nMOEDA = "BRL"','git commit -am "frete 18"'],[
  S('Junte o ramo frete no main.','git merge frete',M=>!!M.loc.merge),
  S('Veja o status: qual arquivo está em conflito?','git status',M=>M.usou('git','status')),
  S('Abra config.py no editor e decida: o frete combinado com a Bia é 12. Deixe PRECO_FRETE = 12 e apague as 3 linhas de marca.','editar config.py',M=>/PRECO_FRETE = 12/.test(M.arq('config.py'))&&!/<<<<<<<|=======|>>>>>>>/.test(M.arq('config.py'))&&!/= 18/.test(M.arq('config.py'))),
  S('Marque como resolvido (add).','git add config.py',M=>M.loc.merge&&M.loc.merge.ok.includes('config.py')||!M.loc.merge),
  S('Termine o merge com um commit.','git commit -m "junta frete, fica 12"',M=>!M.loc.merge&&M.ultimo().pais.length===2)]),
 F('Desistir de um merge','No meio de um conflito difícil, você pode desistir: `git merge --abort` volta tudo para como estava antes do merge. Nada se perde.','$ git merge --abort',
  [...BASE,CFG,'git add .','git commit -m "configuração"','git switch -c moeda','@set config.py PRECO_FRETE = 15\\nDESCONTO = 0\\nMOEDA = "USD"','git commit -am "moeda em dólar"','git switch main','@set config.py PRECO_FRETE = 15\\nDESCONTO = 0\\nMOEDA = "EUR"','git commit -am "moeda em euro"'],[
  S('Junte o ramo moeda.','git merge moeda',M=>!!M.loc.merge),
  S('Ninguém decidiu a moeda ainda. Desista do merge.','git merge --abort',M=>!M.loc.merge&&M.usou('git','merge','--abort')),
  S('Confira que está tudo limpo.','git status',M=>M.usou('git','status')&&M.limpo()&&M.arq('config.py').includes('EUR'))]),
 F('Voltar no tempo (reset)','`git reset` move o ramo para trás. **--soft**: desfaz os commits mas deixa as mudanças no stage (bom para juntar vários commits em um). **--hard**: joga as mudanças fora de vez. `HEAD~2` quer dizer "dois commits antes do atual". Regra: só use reset em commits que você **não** enviou.','$ git reset --soft HEAD~3\n$ git commit -m "um commit só"',
  [...BASE,'@set busca.py def buscar(t):\\n    pass','git add .','git commit -m "wip"','@set busca.py def buscar(t):\\n    return []','git commit -am "wip 2"','@set busca.py def buscar(t):\\n    return [p for p in PRODUTOS if t in p]','git commit -am "agora vai"'],[
  S('Veja a história: 3 commits com mensagens ruins.','git log --oneline',M=>M.usou('git','log')),
  S('Desfaça os 3 commits, mantendo o trabalho no stage.','git reset --soft HEAD~3',M=>M.msgs().length===1&&(M.loc.index['busca.py']||'').includes('PRODUTOS')),
  S('Faça um commit só: "busca de produtos".','git commit -m "busca de produtos"',M=>M.ultimo().msg==='busca de produtos'&&M.msgs().length===2)]),
 F('Jogar fora de vez (reset --hard)','`git reset --hard` apaga mudanças **sem volta**. Antes de usar, confira com `git status` e `git diff` o que vai sumir.','$ git reset --hard HEAD~1',
  [...BASE,'@set app.py print(\'Olá, loja\')\\nimport os\\nos.system(\'del *\')','git commit -am "experimento perigoso"'],[
  S('Veja o que o último commit fez.','git show',M=>M.usou('git','show')),
  S('Esse commit é perigoso e não foi enviado. Apague-o de vez.','git reset --hard HEAD~1',M=>M.msgs().length===1&&!M.arq('app.py').includes('os.system')),
  S('Confira o log.','git log --oneline',M=>M.usou('git','log'))]),
 F('Desfazer o que já foi publicado (revert)','Se o commit ruim **já foi enviado**, outras pessoas podem ter ele. Não reescreva a história: use `git revert <hash>`, que cria um commit **novo** fazendo o contrário. Pegue o hash no `git log --oneline` (os 7 caracteres do começo).','$ git log --oneline\n$ git revert a1b2c3d',
  [...BASE,CFG,'git add .','git commit -m "configuração"','@set config.py PRECO_FRETE = 0\\nDESCONTO = 0\\nMOEDA = "BRL"','git commit -am "frete zero (bug!)"','@set README.md # Loja da Bia\\nAberta de seg a sex','git commit -am "horário no README"'],[
  S('Ache o hash do commit "frete zero (bug!)".','git log --oneline',M=>M.usou('git','log')),
  S('Desfaça esse commit com revert.','git revert <hash>',M=>M.ultimo().msg==='Revert "frete zero (bug!)"'),
  S('Confira: o frete voltou a 15 e o README continua com o horário.','cat config.py',M=>M.usou('cat')&&M.arq('config.py').includes('15')&&M.arq('README.md').includes('Aberta'))],{fim:'A história mostra o erro E a correção: num time, isso é o certo.'}),
 F('Guardar na gaveta (stash)','Você está no meio de uma tarefa e chega uma urgência. `git stash` guarda as mudanças numa gaveta e deixa a pasta limpa. Depois, `git stash pop` traz de volta.','$ git stash\n$ git switch -c urgente\n...\n$ git switch main\n$ git stash pop',
  [...BASE,'@set app.py print(\'Olá, loja\')\\nprint(\'Lista de desejos (pela metade)\')'],[
  S('Guarde a mudança pela metade.','git stash',M=>M.loc.stash.length===1&&!M.arq('app.py').includes('desejos')),
  S('Urgente: o README está sem contato. Crie o ramo hotfix.','git switch -c hotfix',M=>M.loc.head.b==='hotfix'),
  S('Acrescente ao README a linha "Contato: loja@bia.dev" e faça o commit "contato no README".','echo "Contato: loja@bia.dev" >> README.md e depois git commit -am "contato no README"',M=>M.ultimo().msg==='contato no README'&&M.noHead('README.md').includes('Contato')),
  S('Volte para o main e junte o hotfix.','git switch main e depois git merge hotfix',M=>M.loc.head.b==='main'&&(M.loc.hTree()['README.md']||'').includes('Contato')),
  S('Traga a sua tarefa de volta da gaveta.','git stash pop',M=>M.loc.stash.length===0&&M.arq('app.py').includes('desejos'))]),
 F('Só aquele commit (cherry-pick)','`git cherry-pick <hash>` copia **um** commit de outro ramo para o ramo atual. Bom para trazer só uma correção, sem trazer o resto do ramo.','$ git log --oneline --all\n$ git cherry-pick a1b2c3d',
  [...BASE,CFG,'git add .','git commit -m "configuração"','git switch -c novo-layout','@set estilo.css body { color: hotpink }','git add .','git commit -m "layout novo (não está pronto)"','@set config.py PRECO_FRETE = 15\\nDESCONTO = 0\\nMOEDA = "BRL"\\nTIMEOUT = 5','git commit -am "corrige timeout do pagamento"','git switch main'],[
  S('Veja todos os commits, de todos os ramos.','git log --oneline --all',M=>M.usou('git','log','--oneline','--all')||M.usou('git','log','--all')),
  S('Traga para o main só o commit "corrige timeout do pagamento".','git cherry-pick <hash>',M=>M.ultimo().msg==='corrige timeout do pagamento'&&M.loc.head.b==='main'),
  S('Confira: o main tem TIMEOUT, mas não tem estilo.css.','ls',M=>M.usou('ls')&&M.arq('config.py').includes('TIMEOUT')&&!('estilo.css'in M.loc.files))]),
 F('Atualizar o ramo (rebase)','O main andou enquanto você trabalhava no seu ramo. `git rebase main` (estando no seu ramo) **reaplica** os seus commits em cima do main mais novo: a história fica em linha reta, sem commit de merge. Os commits ganham hashes novos.','$ git switch meu-ramo\n$ git rebase main',
  [...BASE,'git switch -c avaliacoes','@set avaliacoes.py NOTAS = []','git add .','git commit -m "avaliações de produtos"','git switch main','@set README.md # Loja da Bia\\nAgora com Pix','git commit -am "aceita Pix"'],[
  S('Veja a história de todos os ramos.','git log --oneline --all',M=>M.usou('git','log')),
  S('Vá para o ramo avaliacoes.','git switch avaliacoes',M=>M.loc.head.b==='avaliacoes'),
  S('Reaplique o seu trabalho em cima do main.','git rebase main',M=>M.msgs()[1]==='aceita Pix'&&M.msgs()[0]==='avaliações de produtos'),
  S('Agora o merge no main é rápido. Volte para o main e junte.','git switch main e depois git merge avaliacoes',M=>M.loc.head.b==='main'&&M.ultimo().msg==='avaliações de produtos'&&M.ultimo().pais.length===1)]),
 F('Marcar uma versão (tag)','Uma **tag** é um nome fixo para um commit, como uma versão lançada: `git tag v1.0`. Diferente do ramo, ela não anda.','$ git tag v1.0\n$ git tag\n$ git log --oneline',
  [...BASE,'@set app.py print(\'Olá, loja\')\\nprint(\'v1 pronta\')','git commit -am "pronta para lançar"'],[
  S('Marque o commit atual como v1.0.','git tag v1.0',M=>M.loc.tags['v1.0']===M.loc.hc()),
  S('Faça mais uma mudança: acrescente print(\'v2 em breve\') no app.py e faça o commit "começa v2".','echo "print(\'v2 em breve\')" >> app.py e depois git commit -am "começa v2"',M=>M.ultimo().msg==='começa v2'),
  S('Veja o log: a tag ficou no commit antigo.','git log --oneline',M=>M.usou('git','log')&&M.loc.tags['v1.0']!==M.loc.hc())]),
 F('Trabalho em equipe (pull e push)','O **origin** é a cópia no GitHub. A Bia, sua colega, também envia commits para lá. Se ela enviou algo que você não tem, o seu `git push` é **recusado**: primeiro `git pull` (busca e junta), depois `git push`.','$ git pull\n$ git push',
  ['@origin','@origin echo "# Loja da Bia" > README.md','@origin echo "PRECO_FRETE = 15" > config.py','@origin git init','@origin git add .','@origin git commit -m "início"','@clone','@origin @set README.md # Loja da Bia\\nFeito em equipe','@origin git commit -am "README da Bia"'],[
  S('Faça a sua parte: crie pix.py com o texto CHAVE = \'loja@bia.dev\' e faça o commit "pagamento Pix".','echo "CHAVE = \'loja@bia.dev\'" > pix.py, git add pix.py e git commit -m "pagamento Pix"',M=>M.ultimo().msg==='pagamento Pix'),
  S('Envie para o origin.','git push',M=>M.usou('git','push')),
  S('Foi recusado: a Bia enviou antes. Traga o trabalho dela.','git pull',M=>M.loc.anc(M.loc.hc()).has(M.ori.branches.main)),
  S('Agora envie.','git push',M=>M.ori.branches.main===M.loc.hc())],{fim:'Recusa no push não é erro seu: é o Git protegendo o trabalho da colega.'}),
 F('Senha no repositório!','Você commitou o arquivo .env com uma senha. Três passos: (1) `git rm --cached .env` tira do Git **sem apagar** do seu computador; (2) ponha `.env` no **.gitignore**; (3) commit. **Atenção:** a senha continua nos commits antigos. Se já foi enviada, considere vazada: **troque a senha**. Apagar do histórico não basta, alguém pode já ter copiado.','$ git rm --cached .env\n$ echo ".env" >> .gitignore\n$ git add .gitignore\n$ git commit -m "para de versionar o .env"',
  [...BASE,'@set .env DB_SENHA=SuperSecreta123','git add .','git commit -m "conexão com o banco"'],[
  S('Confira o que foi no último commit.','git show',M=>M.usou('git','show')),
  S('Tire o .env do Git, mas mantenha o arquivo na pasta.','git rm --cached .env',M=>!('.env'in M.loc.index)&&'.env'in M.loc.files),
  S('Crie o .gitignore com a linha .env.','echo ".env" >> .gitignore',M=>(M.arq('.gitignore')||'').split('\n').includes('.env')),
  S('Leve o .gitignore para o stage e faça o commit "para de versionar o .env".','git add .gitignore e depois git commit -m "para de versionar o .env"',M=>M.ultimo().msg==='para de versionar o .env'&&!('.env'in M.loc.hTree())&&'.gitignore'in M.loc.hTree()),
  S('Confira: o status não mostra mais o .env.','git status',M=>M.usou('git','status')&&M.limpo())],{fim:'E agora a parte mais importante, fora do Git: trocar a senha DB_SENHA.'})
]});
EXT.reliq.gitx='star';
})();

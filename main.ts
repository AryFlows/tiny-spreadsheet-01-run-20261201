import fs from'node:fs';const iE=v=>v&&typeof v=='object';
const DV={e:'#DIV/0!'},VL={e:'#VALUE!'},RF={e:'#REF!'},NM={e:'#NAME?'},NA={e:'#N/A'},NU={e:'#NUM!'},CI={e:'#CIRC!'};
function lex(s){s=s.trim();let t=[],i=0;while(i<s.length){let m=/^\s*(?:(\d+(?:\.\d+)?)|"((?:[^"]|"")*)"|([A-Za-z_$][A-Za-z0-9_$]*)|(<=|>=|<>|[\s\S]))/.exec(s.slice(i));i+=m[0].length;
t.push(m[1]!=null?{t:'n',v:+m[1]}:m[2]!=null?{t:'s',v:m[2].replace(/""/g,'"')}:m[3]?{t:'w',v:m[3]}:{t:'o',v:m[4]})}return t}
let T,p;const iO=v=>{let t=T[p];return t&&t.t=='o'&&v.includes(t.v)};
const lvl=(n,ops)=>()=>{let l=n();while(iO(ops)){let o=T[p++].v;l={t:'O',o,l,r:n()}}return l};
const pSgn=()=>{if(iO('-')||iO('+')){let o=T[p++].v;return{t:'U',o,x:pSgn()}}let x=pPri();while(iO('%')){p++;x={t:'P',x}}return x};
const pTop=lvl(lvl(lvl(lvl(lvl(pSgn,'^'),'*/'),'+-'),'&'),['=','<>','<','>','<=','>=']);
const refOf=w=>{let m=/^\$?([A-Z])\$?([1-9]\d{0,2})$/.exec(w);return m?{c:m[1].charCodeAt(0)-65,r:+m[2]}:null};
function pPri(){let t=T[p++];if(t){if(t.t=='n')return{t:'N',v:t.v};if(t.t=='s')return{t:'S',v:t.v};
if(t.t=='o'){let e=pTop();p++;return e}
if(t.t=='w'){if(iO('(')){p++;let a=[];if(!iO(')'))do{a.push(pTop())}while(iO(',')&&p++);p++;return{t:'C',n:t.v.toUpperCase(),a}}
let u=t.v.toUpperCase();if(u=='TRUE'||u=='FALSE')return{t:'B',v:u[0]=='T'};
let f=refOf(t.v);if(f){if(iO(':')){p++;let g=refOf(T[p++]?.v);if(g)return{t:'G',c1:Math.min(f.c,g.c),r1:Math.min(f.r,g.r),c2:Math.max(f.c,g.c),r2:Math.max(f.r,g.r)}}return{t:'R',...f}}}}
return{t:'X'}}
const ty=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const tn=v=>{if(v===null)return 0;let y=ty(v);if(y==0)return v;if(y==2)return v?1:0;let m=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%)?\s*$/.exec(v);if(!m)throw VL;let x=+m[1];return m[2]?x/100:x};
const tt=v=>v===null?'':ty(v)==2?(v?'TRUE':'FALSE'):ty(v)==0?String(Number(v.toPrecision(15))):v;
const tb=v=>{if(v===null)return false;let y=ty(v);if(y==2)return v;if(y==0)return v!=0;let u=v.toUpperCase();if(u=='TRUE'||u=='FALSE')return u[0]=='T';throw VL};
function cmpv(a,b){if(a===null&&b===null)return 0;if(a===null)a=ty(b)==0?0:ty(b)==1?'':false;if(b===null)b=ty(a)==0?0:ty(a)==1?'':false;let x=ty(a),y=ty(b);if(x!=y)return x-y;if(x==0)return(a>b)-(a<b);if(x==1){let u=a.toLowerCase(),w=b.toLowerCase();return(u>w)-(u<w)}return a-b}
let CELLS,MEMO;
const cv=(c,r)=>{let cl=CELLS.get(c+','+r);return!cl?null:cl.k=='l'?cl.v:fV(cl)};
function fV(cl){let q=cl.q;if(MEMO.has(q))return MEMO.get(q);MEMO.set(q,CI);let v;try{v=ev(cl.a)}catch(e){v=iE(e)?e:VL}if(v===null)v=0;MEMO.set(q,v);return v}
const iR=n=>n.t=='R'||n.t=='G';
const rect=n=>n.t=='R'?{c1:n.c,r1:n.r,c2:n.c,r2:n.r,h:1,w:1}:{...n,h:n.r2-n.r1+1,w:n.c2-n.c1+1};
const cells=(rc,f)=>{for(let r=rc.r1;r<=rc.r2;r++)for(let c=rc.c1;c<=rc.c2;c++)f(c,r)};
function rvv(n){if(!iR(n))return null;let o=[];cells(rect(n),(c,r)=>o.push(cv(c,r)));return o}
function lk(v,ls,tp){let cd=-1;for(let[i,c]of ls.entries()){if(c===null||iE(c)||ty(c)!=ty(v))continue;
let cm=cmpv(c,v);if(tp==0){if(cm==0)return i}else if(tp==1){if(cm>0)break;cd=i}else{if(cm<0)break;cd=i}}return cd}
function ev(n){let v;switch(n.t){
case'N':case'S':case'B':return n.v;
case'X':throw NM;
case'R':case'C':v=n.t=='R'?cv(n.c,n.r):eCall(n);if(iE(v))throw v;return v;
case'G':throw VL;
case'P':return tn(ev(n.x))/100;
case'U':if(n.o=='+')return ev(n.x);v=-tn(ev(n.x));return v==0?0:v;
case'O':{let o=n.o,l=ev(n.l);
if(o=='&')return tt(l)+tt(ev(n.r));
if(!'+-*/^'.includes(o)){let c=cmpv(l,ev(n.r));return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}
let a=tn(l),b=tn(ev(n.r));if(o=='/'&&b==0)throw DV;if(o=='^'&&a==0){if(b==0)throw NU;if(b<0)throw DV}
let z=o=='+'?a+b:o=='-'?a-b:o=='*'?a*b:o=='/'?a/b:a**b;if(!isFinite(z))throw NU;return z}
}throw VL}
function eCall(n){let nm=n.n,a=n.a;
const A=(lo,hi)=>{if(a.length<lo||a.length>hi)throw VL},en=g=>tn(ev(g)),ei=g=>Math.trunc(en(g)),eb=g=>tb(ev(g));
const each=(rc,vc)=>{for(let g of a){let rv=rvv(g);if(rv)rv.forEach(rc);else vc(g)}};
switch(nm){
case'SUM':case'AVERAGE':case'MIN':case'MAX':{let ns=[];
each(v=>{if(ty(v)==0)ns.push(v);else if(iE(v))throw v},g=>ns.push(en(g)));
let s=0;for(let x of ns)s+=x;if(nm[0]=='A'&&!ns.length)throw DV;
if(nm[0]=='S'||nm[0]=='A'){if(!isFinite(s))throw NU;return nm[0]=='S'?s:s/ns.length}
return ns.length?(nm[1]=='I'?Math.min(...ns):Math.max(...ns)):0}
case'COUNT':{let c=0;each(v=>{if(ty(v)==0)c++},g=>{try{let v=ev(g);if(ty(v)==1)tn(v);if(v!==null)c++}catch(e){}});return c}
case'IF':A(2,3);return eb(a[0])?ev(a[1]):a[2]?ev(a[2]):false;
case'VLOOKUP':{A(3,4);let v=ev(a[0]);if(v===null)throw NA;if(!iR(a[1]))throw VL;
let col=ei(a[2]),ap=a[3]?eb(a[3]):true;if(col<1)throw VL;let rc=rect(a[1]);if(col>rc.w)throw RF;
let ps=lk(v,rvv({t:'G',...rc,c2:rc.c1}),ap?1:0);if(ps<0)throw NA;return cv(rc.c1+col-1,rc.r1+ps)}
case'INDEX':{A(2,3);if(!iR(a[0]))throw VL;let ri=ei(a[1]),rc=rect(a[0]),row,col;
if(a[2]){col=ei(a[2]);row=ri}else if(rc.h==1&&rc.w>1){row=1;col=ri}else{row=ri;col=1}
if(row<1||col<1)throw VL;if(row>rc.h||col>rc.w)throw RF;return cv(rc.c1+col-1,rc.r1+row-1)}
case'MATCH':{A(2,3);let v=ev(a[0]);if(v===null)throw NA;if(!iR(a[1]))throw VL;
let tp=a[2]?Math.sign(ei(a[2])):1,rc=rect(a[1]);
if(rc.h>1&&rc.w>1)throw NA;let ps=lk(v,rvv(a[1]),tp);if(ps<0)throw NA;return ps+1}
case'CONCAT':{let o='';each(v=>{if(iE(v))throw v;o+=tt(v)},g=>o+=tt(ev(g)));return o}
case'LEFT':case'RIGHT':case'LEN':{A(1,nm.length==3?1:2);let s=tt(ev(a[0]));
if(nm.length==3)return s.length;let ct=a[1]?ei(a[1]):1;if(ct<0)throw VL;
return nm[0]=='L'?s.slice(0,ct):s.slice(Math.max(0,s.length-ct))}
case'DATE':{A(3,3);let[y,m,d]=a.map(ei);if(y<1900||y>9999)throw NU;let ser=Date.UTC(y,m-1,1)/864e5+25568+d;if(ser<61||ser>2958465)throw NU;return ser}
case'YEAR':case'MONTH':case'DAY':{A(1,1);let f=Math.floor(en(a[0]));if(f<61||f>2958465)throw NU;let d=new Date((f-25569)*864e5);return nm[0]=='Y'?d.getUTCFullYear():nm[0]=='M'?d.getUTCMonth()+1:d.getUTCDate()}
}throw NM}
function rfs(n,o){if(iR(n))cells(rect(n),(c,r)=>o.push(c+','+r));
else if(n.t=='O'){rfs(n.l,o);rfs(n.r,o)}else if(n.t=='U'||n.t=='P')rfs(n.x,o);
else if(n.t=='C')for(let g of n.a)rfs(g,o)}
const fmt=v=>iE(v)?v.e:v===null?'0':ty(v)==0?String(v):ty(v)==1?JSON.stringify(v):v?'TRUE':'FALSE';
function runBook(text){CELLS=new Map();MEMO=new Map();let forms=[];
for(let line of text.split('\n')){let m=/^([A-Z])(\d+)\t/.exec(line);if(!m)continue;
let ref=m[0].slice(0,-1),ct=line.slice(m[0].length),k=(m[1].charCodeAt(0)-65)+','+(+m[2]);
if(ct[0]=='='){T=lex(ct.slice(1));p=0;let cl={k:'f',a:pTop(),ref,q:k};CELLS.set(k,cl);forms.push(cl)}
else if(ct[0]=="'")CELLS.set(k,{k:'l',v:ct.slice(1)});
else if(ct=='TRUE'||ct=='FALSE')CELLS.set(k,{k:'l',v:ct=='TRUE'});
else CELLS.set(k,{k:'l',v:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct})}
let edges=new Map();for(let cl of forms){let rf=[];rfs(cl.a,rf);let tg=new Set();for(let tk of rf)if(CELLS.get(tk)?.k=='f')tg.add(tk);edges.set(cl.q,tg)}
for(let cl of forms){let seen=new Set(),st=[...edges.get(cl.q)];while(st.length){let x=st.pop();if(x==cl.q){MEMO.set(cl.q,CI);break}if(seen.has(x))continue;seen.add(x);st.push(...edges.get(x))}}
return forms.map(cl=>cl.ref+'\t'+fmt(fV(cl))).join('\n')+(forms.length?'\n':'')}
const{MAKEFUN_INPUT_DIR:IN='/input',MAKEFUN_OUTPUT_DIR:OUT='/output'}=process.env;
for(let id of fs.readdirSync(IN)){let f=IN+'/'+id+'/workbook.txt';if(!fs.existsSync(f))continue;
fs.mkdirSync(OUT+'/'+id,{recursive:true});fs.writeFileSync(OUT+'/'+id+'/values.txt',runBook(fs.readFileSync(f,'utf8')))}

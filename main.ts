const fs=require('fs');
// Cavity belief-propagation (loopy BP, log-odds) guides a DFS; one weighted DP serves both BP and line solving.
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
function M(n,cl,w){
const k=cl.length,F=[],B=[];
for(let i=0;i<=n;i++){F.push(new Array(k+1).fill(0));B.push(new Array(k+1).fill(0));}
F[0][0]=1;
for(let i=1;i<=n;i++)F[i][0]=F[i-1][0]*(1-w[i-1]);
const pw=(a,b)=>{let p=1;for(let t=a;t<b;t++)p*=w[t];return p;};
for(let i=1;i<=n;i++)for(let j=1;j<=k;j++){const b=cl[j-1];
let v=F[i-1][j]*(1-w[i-1]);
if(i>=b){const q=pw(i-b,i);
if(j===1)v+=F[i-b][0]*q;else if(i-b-1>=0)v+=F[i-b-1][j-1]*(1-w[i-b-1])*q;}
F[i][j]=v;}
B[n][k]=1;
for(let i=n-1;i>=0;i--)B[i][k]=B[i+1][k]*(1-w[i]);
for(let i=n-1;i>=0;i--)for(let j=k-1;j>=0;j--){const b=cl[j];
let v=B[i+1][j]*(1-w[i]);
if(i+b<=n){const q=pw(i,i+b);
if(j===k-1)v+=B[i+b][k]*q;else if(i+b<n)v+=B[i+b+1][j+1]*(1-w[i+b])*q;}
B[i][j]=v;}
const Z=F[n][k];
if(!(Z>0))return null;
const m=new Float64Array(n);
for(let j=0;j<k;j++){const b=cl[j];
for(let s=0;s+b<=n;s++){const q=pw(s,s+b);if(!q)continue;let pr;
if(j===0)pr=F[s][0];else{if(s<1)continue;pr=F[s-1][j]*(1-w[s-1]);}
if(!pr)continue;const e=s+b;let sf;
if(j===k-1)sf=B[e][k];else{if(e>=n)continue;sf=B[e+1][j+1]*(1-w[e]);}
if(!sf)continue;const v=pr*q*sf/Z;
for(let t=s;t<e;t++)m[t]+=v;}}
return m;
}
function P(g,R,C,W,H,q){
while(q.length){const x=q.pop();let cl,r,n,w;
if(x>=0){const a=g[x];cl=R[x];r=1;n=W;w=new Float64Array(W);
for(let i=0;i<W;i++)w[i]=a[i]===1?1:a[i]===0?0:0.5;}
else{const c=~x, a=new Int8Array(H);for(let i=0;i<H;i++)a[i]=g[i][c];cl=C[c];r=0;n=H;w=new Float64Array(H);
for(let i=0;i<H;i++)w[i]=a[i]===1?1:a[i]===0?0:0.5;}
const m=M(n,cl,w);if(!m)return 0;
for(let p=0;p<n;p++){let o=-1;
if(m[p]>1-1e-12)o=1;else if(m[p]<1e-12)o=0;
if(o<0)continue;
if(r){if(g[x][p]<0){g[x][p]=o;q.push(~p);}}
else{if(g[p][~x]<0){g[p][~x]=o;q.push(p);}}}}
return 1;
}
const sg=x=>1/(1+Math.exp(-x));
const lg=p=>{p=p<1e-6?1e-6:p>0.999999?0.999999:p;return Math.log(p/(1-p));};
function bp(R,C,W,H,fx){
let lr=new Float64Array(W*H),lc=new Float64Array(W*H);
const wr=new Float64Array(W),wc=new Float64Array(H);
for(let it=0;it<60;it++){
for(let r=0;r<H;r++){
for(let c=0;c<W;c++){const f=fx[r*W+c];wr[c]=f>=0?f:sg(lc[r*W+c]);}
const m=M(W,R[r],wr);if(!m)return null;
for(let c=0;c<W;c++){const i=r*W+c;lr[i]=0.5*lr[i]+0.5*(lg(m[c])-lc[i]);}}
for(let c=0;c<W;c++){
for(let r=0;r<H;r++){const f=fx[r*W+c];wc[r]=f>=0?f:sg(lr[r*W+c]);}
const m=M(H,C[c],wc);if(!m)return null;
for(let r=0;r<H;r++){const i=r*W+c;lc[i]=0.5*lc[i]+0.5*(lg(m[r])-lr[i]);}}}
const p=new Float64Array(W*H);
for(let i=0;i<W*H;i++)p[i]=sg(lr[i]+lc[i]);
return p;
}
function sr(g,R,C,W,H,q,p){
if(!P(g,R,C,W,H,q))return null;
let br=-1,bc=-1;
for(let r=0;r<H&&br<0;r++)for(let c=0;c<W;c++)if(g[r][c]<0){br=r;bc=c;break;}
if(br<0)return g;
let cell=-1,best=-1;
for(let r=0;r<H;r++)for(let c=0;c<W;c++){if(g[r][c]>=0)continue;
const cf=Math.abs(p[r*W+c]-0.5);if(cf>best){best=cf;cell=r*W+c;}}
if(cell<0)cell=br*W+bc;
const r=(cell/W)|0,c=cell%W,ord=p[cell]>0.5?[1,0]:[0,1];
for(const v of ord){const h=g.map(x=>Int8Array.from(x));h[r][c]=v;
const s=sr(h,R,C,W,H,[r,~c],p);if(s)return s;}
return null;
}
for(let t=1;t<=10;t++){
const id='i'+String(t).padStart(3,'0');
const ls=fs.readFileSync(I+'/'+id+'/puzzle.txt','utf8').trim().split('\n');
const pp=ls[0].trim().split(/\s+/),W=+pp[0],H=+pp[1],R=[],C=[];
for(let r=0;r<H;r++){const s=ls[1+r].trim();R.push(s==='0'||s==='' ?[]:s.split(/\s+/).map(Number));}
for(let c=0;c<W;c++){const s=ls[1+H+c].trim();C.push(s==='0'||s==='' ?[]:s.split(/\s+/).map(Number));}
const g=[];
for(let r=0;r<H;r++){const a=new Int8Array(W);a.fill(-1);g.push(a);}
const fx=new Int8Array(W*H).fill(-1),p=bp(R,C,W,H,fx),q=[];
for(let r=0;r<H;r++)q.push(r);
for(let c=0;c<W;c++)q.push(~c);
const s=sr(g,R,C,W,H,q,p);
fs.mkdirSync(O+'/'+id,{recursive:true});
let out='';
for(let r=0;r<H;r++){let row='';for(let c=0;c<W;c++)row+=s[r][c]?'#':'.';out+=row+'\n';}
fs.writeFileSync(O+'/'+id+'/solution.txt',out);
}

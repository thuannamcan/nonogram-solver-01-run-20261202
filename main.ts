const fs=require('fs');
const IN=process.env.MAKEFUN_INPUT_DIR||'/input',OUT=process.env.MAKEFUN_OUTPUT_DIR||'/output';
function L(a,c){
  const n=a.length,k=c.length,z=[0];
  for(let i=0;i<n;i++)z.push(z[i]+(a[i]===0));
  const P=[],S=[];
  for(let i=0;i<=n;i++){P.push(new Array(k+1).fill(0));S.push(new Array(k+1).fill(0));}
  P[0][0]=1;
  for(let i=1;i<=n;i++)P[i][0]=P[i-1][0]&&a[i-1]!==1?1:0;
  for(let i=1;i<=n;i++)for(let j=1;j<=k;j++){
    const b=c[j-1];
    P[i][j]=(a[i-1]!==1&&P[i-1][j])||(i>=b&&z[i]-z[i-b]===0&&(j===1?P[i-b][0]:i-b-1>=0&&a[i-b-1]!==1&&P[i-b-1][j-1]))?1:0;
  }
  S[n][k]=1;
  for(let i=n-1;i>=0;i--)S[i][k]=S[i+1][k]&&a[i]!==1?1:0;
  for(let i=n-1;i>=0;i--)for(let j=k-1;j>=0;j--){
    const b=c[j];
    S[i][j]=(a[i]!==1&&S[i+1][j])||(i+b<=n&&z[i+b]-z[i]===0&&(j===k-1?S[i+b][k]:i+b<n&&a[i+b]!==1&&S[i+b+1][j+1]))?1:0;
  }
  if(!P[n][k])return null;
  const F=new Uint8Array(n),E=new Uint8Array(n);
  for(let p=0;p<n;p++)for(let j=0;j<=k;j++)if(P[p][j]&&a[p]!==1&&S[p+1][j]){E[p]=1;break;}
  for(let j=0;j<k;j++){
    const b=c[j];
    for(let s=0;s+b<=n;s++){
      if(z[s+b]-z[s]>0)continue;
      if(!(j===0?P[s][0]:s>0&&a[s-1]!==1&&P[s-1][j]))continue;
      const e=s+b;
      if(!(j===k-1?S[e][k]:e<n&&a[e]!==1&&S[e+1][j+1]))continue;
      for(let t=s;t<e;t++)F[t]=1;
    }
  }
  const o=new Int8Array(n);
  for(let p=0;p<n;p++){
    if(!F[p]&&!E[p])return null;
    o[p]=F[p]?(E[p]?-1:1):0;
  }
  return o;
}
function prop(g,R,C,W,H){
  let ch=1;
  while(ch){
    ch=0;
    for(let r=0;r<H;r++){
      const o=L(g[r],R[r]);
      if(!o)return 0;
      for(let c=0;c<W;c++)if(o[c]>-1&&g[r][c]<0){g[r][c]=o[c];ch=1;}
    }
    for(let c=0;c<W;c++){
      const a=new Int8Array(H);
      for(let r=0;r<H;r++)a[r]=g[r][c];
      const o=L(a,C[c]);
      if(!o)return 0;
      for(let r=0;r<H;r++)if(o[r]>-1&&g[r][c]<0){g[r][c]=o[r];ch=1;}
    }
  }
  return 1;
}
function search(g,R,C,W,H){
  if(!prop(g,R,C,W,H))return null;
  let br=-1,bc=-1;
  for(let r=0;r<H&&br<0;r++)for(let c=0;c<W;c++)if(g[r][c]<0){br=r;bc=c;break;}
  if(br<0)return g;
  for(const v of[1,0]){
    const h=g.map(x=>Int8Array.from(x));
    h[br][bc]=v;
    const s=search(h,R,C,W,H);
    if(s)return s;
  }
  return null;
}
for(let t=1;t<=10;t++){
  const id='i00'+t;
  const ls=fs.readFileSync(IN+'/'+id+'/puzzle.txt','utf8').trim().split('\n');
  const p=ls[0].trim().split(/\s+/);
  const W=+p[0],H=+p[1];
  const R=[],C=[];
  for(let r=0;r<H;r++){const s=ls[1+r].trim();R.push(s==='0'||s==='' ?[]:s.split(/\s+/).map(Number));}
  for(let c=0;c<W;c++){const s=ls[1+H+c].trim();C.push(s==='0'||s==='' ?[]:s.split(/\s+/).map(Number));}
  const g=[];
  for(let r=0;r<H;r++){const a=new Int8Array(W);a.fill(-1);g.push(a);}
  const s=search(g,R,C,W,H);
  fs.mkdirSync(OUT+'/'+id,{recursive:true});
  let out='';
  for(let r=0;r<H;r++){let row='';for(let c=0;c<W;c++)row+=s[r][c]?'#':'.';out+=row+'\n';}
  fs.writeFileSync(OUT+'/'+id+'/solution.txt',out);
}

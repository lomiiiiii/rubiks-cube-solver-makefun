import fs from 'node:fs';
import path from 'node:path';

const cpU=[3,0,1,2,4,5,6,7],coU=[0,0,0,0,0,0,0,0],epU=[3,0,1,2,4,5,6,7,8,9,10,11],eoU=[0,0,0,0,0,0,0,0,0,0,0,0];
const cpR=[4,1,2,0,7,5,6,3],coR=[2,0,0,1,1,0,0,2],epR=[8,1,2,3,11,5,6,7,4,9,10,0],eoR=[0,0,0,0,0,0,0,0,0,0,0,0];
const cpF=[1,5,2,3,0,4,6,7],coF=[1,2,0,0,2,1,0,0],epF=[0,9,2,3,4,8,6,7,1,5,10,11],eoF=[0,1,0,0,0,1,0,0,1,1,0,0];
const cpD=[0,1,2,3,5,6,7,4],coD=[0,0,0,0,0,0,0,0],epD=[0,1,2,3,5,6,7,4,8,9,10,11],eoD=[0,0,0,0,0,0,0,0,0,0,0,0];
const cpL=[0,2,6,3,4,1,5,7],coL=[0,1,2,0,0,2,1,0],epL=[0,1,10,3,4,5,9,7,8,2,6,11],eoL=[0,0,0,0,0,0,0,0,0,0,0,0];
const cpB=[0,1,3,7,4,5,2,6],coB=[0,0,1,2,0,0,2,1],epB=[0,1,2,11,4,5,6,10,8,9,3,7],eoB=[0,0,0,1,0,0,0,1,0,0,1,1];
const MN=['U','U2',"U'",'R','R2',"R'",'F','F2',"F'",'D','D2',"D'",'L','L2',"L'",'B','B2',"B'"];
const G1M=[0,1,2,4,7,9,10,11,13,16],NG1=[3,5,6,8,12,14,15,17],IM=[2,1,0,5,4,3,8,7,6,11,10,9,14,13,12,17,16,15];
const CF=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const CC=[[0,1,2],[0,2,4],[0,4,5],[0,5,1],[3,2,1],[3,4,2],[3,5,4],[3,1,5]];
const EF=[[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const EC=[[0,1],[0,2],[0,4],[0,5],[3,1],[3,2],[3,4],[3,5],[2,1],[2,4],[5,4],[5,1]];
const mk=(cp,co,ep,eo)=>({cp:Int8Array.from(cp),co:Int8Array.from(co),ep:Int8Array.from(ep),eo:Int8Array.from(eo)});
const idC=()=>mk([0,1,2,3,4,5,6,7],[0,0,0,0,0,0,0,0],[0,1,2,3,4,5,6,7,8,9,10,11],[0,0,0,0,0,0,0,0,0,0,0,0]);
function mulC(a,b){
  const cp=new Int8Array(8),co=new Int8Array(8),ep=new Int8Array(12),eo=new Int8Array(12);
  for(let i=0;i<8;i++){cp[i]=a.cp[b.cp[i]];co[i]=(a.co[b.cp[i]]+b.co[i])%3;}
  for(let i=0;i<12;i++){ep[i]=a.ep[b.ep[i]];eo[i]=a.eo[b.ep[i]]^b.eo[i];}
  return{cp,co,ep,eo};
}
function mulInto(a,b,o){
  const acp=a.cp,aco=a.co,aep=a.ep,aeo=a.eo,bcp=b.cp,bco=b.co,bep=b.ep,beo=b.eo,ocp=o.cp,oco=o.co,oep=o.ep,oeo=o.eo;
  for(let i=0;i<8;i++){const p=bcp[i];ocp[i]=acp[p];const s=aco[p]+bco[i];oco[i]=s>=3?s-3:s;}
  for(let i=0;i<12;i++){const p=bep[i];oep[i]=aep[p];oeo[i]=aeo[p]^beo[i];}
}
function invC(a){
  const cp=new Int8Array(8),co=new Int8Array(8),ep=new Int8Array(12),eo=new Int8Array(12);
  for(let i=0;i<8;i++){cp[a.cp[i]]=i;co[a.cp[i]]=(3-a.co[i])%3;}
  for(let i=0;i<12;i++){ep[a.ep[i]]=i;eo[a.ep[i]]=a.eo[i];}
  return{cp,co,ep,eo};
}
function isSol(c){
  for(let i=0;i<8;i++)if(c.cp[i]!==i||c.co[i]!==0)return false;
  for(let i=0;i<12;i++)if(c.ep[i]!==i||c.eo[i]!==0)return false;
  return true;
}
function parseF(str){
  const s=str.trim(),cm={U:0,R:1,F:2,D:3,L:4,B:5},f=new Int8Array(54);
  for(let i=0;i<54;i++)f[i]=cm[s[i]];
  const cp=new Int8Array(8),co=new Int8Array(8),ep=new Int8Array(12),eo=new Int8Array(12);
  for(let i=0;i<8;i++){
    const cf=CF[i];let o=0;for(;o<3;o++)if(f[cf[o]]===0||f[cf[o]]===3)break;
    const c1=f[cf[(o+1)%3]],c2=f[cf[(o+2)%3]];
    for(let j=0;j<8;j++)if(c1===CC[j][1]&&c2===CC[j][2]){cp[i]=j;co[i]=o%3;break;}
  }
  for(let i=0;i<12;i++){
    const ef=EF[i],c0=f[ef[0]],c1=f[ef[1]];
    for(let j=0;j<12;j++){
      if(c0===EC[j][0]&&c1===EC[j][1]){ep[i]=j;eo[i]=0;break;}
      if(c0===EC[j][1]&&c1===EC[j][0]){ep[i]=j;eo[i]=1;break;}
    }
  }
  return{cp,co,ep,eo};
}
const BM=[mk(cpU,coU,epU,eoU),mk(cpR,coR,epR,eoR),mk(cpF,coF,epF,eoF),mk(cpD,coD,epD,eoD),mk(cpL,coL,epL,eoL),mk(cpB,coB,epB,eoB)];
const MC=[];for(let f=0;f<6;f++){let c=BM[f];MC.push(c);c=mulC(c,BM[f]);MC.push(c);c=mulC(c,BM[f]);MC.push(c);}
const mSM=new Int32Array(18),mFM=new Int32Array(18);
for(let m=0;m<18;m++){let sm=0,fm=0;for(let e=0;e<12;e++){if(MC[m].ep[e]>=8)sm|=1<<e;if(MC[m].eo[e]===1)fm|=1<<e;}mSM[m]=sm;mFM[m]=fm;}
const sU3=mk([0,4,5,1,3,7,6,2],[1,2,1,2,2,1,2,1],[1,8,5,9,3,11,7,10,0,4,6,2],[1,0,1,0,1,0,1,0,1,1,1,1]);
const u3C=[idC(),sU3,mulC(sU3,sU3)],u3I=[idC(),invC(sU3),sU3];
const ax2S=[new Uint8Array(18),new Uint8Array(18),new Uint8Array(18)];
for(let a=0;a<3;a++)for(let m=0;m<18;m++){
  const d=mulC(mulC(u3I[a],MC[m]),u3C[a]);
  for(let m2=0;m2<18;m2++){let eq=true;for(let i=0;i<8;i++)if(d.cp[i]!==MC[m2].cp[i]||d.co[i]!==MC[m2].co[i]){eq=false;break;}if(eq){ax2S[a][m]=m2;break;}}
}
const sU4=mk([3,0,1,2,7,4,5,6],[0,0,0,0,0,0,0,0],[3,0,1,2,7,4,5,6,11,8,9,10],[0,0,0,0,0,0,0,0,1,1,1,1]);
const sF2=mk([5,4,7,6,1,0,3,2],[0,0,0,0,0,0,0,0],[6,5,4,7,2,1,0,3,9,8,11,10],[0,0,0,0,0,0,0,0,0,0,0,0]);
const sLR=mk([1,0,3,2,5,4,7,6],[3,3,3,3,3,3,3,3],[2,1,0,3,6,5,4,7,9,8,11,10],[0,0,0,0,0,0,0,0,0,0,0,0]);
function mulS(a,b){
  const cp=new Int8Array(8),co=new Int8Array(8),ep=new Int8Array(12),eo=new Int8Array(12);
  for(let i=0;i<8;i++){
    cp[i]=a.cp[b.cp[i]];const oA=a.co[b.cp[i]],oB=b.co[i];
    if(oA<3&&oB<3)co[i]=(oA+oB)%3;else if(oA<3)co[i]=((oA+oB)%3)+3;else if(oB<3)co[i]=((oA-oB+3)%3)+3;else co[i]=(oA-oB+3)%3;
  }
  for(let i=0;i<12;i++){ep[i]=a.ep[b.ep[i]];eo[i]=a.eo[b.ep[i]]^b.eo[i];}
  return{cp,co,ep,eo};
}
const syms=[];{let c=idC();for(let f=0;f<2;f++){for(let u=0;u<4;u++){for(let l=0;l<2;l++){syms.push(c);c=mulS(c,sLR);}c=mulS(c,sU4);}c=mulS(c,sF2);}}
const sInv=new Int32Array(16);
for(let i=0;i<16;i++)for(let j=0;j<16;j++){const m=mulS(syms[i],syms[j]);let eq=true;for(let p=0;p<8;p++)if(m.cp[p]!==p||m.co[p]!==0){eq=false;break;}if(eq){sInv[i]=j;break;}}
const Cnk=Array.from({length:13},()=>new Int32Array(13));
for(let i=0;i<=12;i++){Cnk[i][0]=1;for(let j=1;j<=i;j++)Cnk[i][j]=Cnk[i-1][j-1]+Cnk[i-1][j];}
const CnkF=new Int16Array(65);for(let i=0;i<=12;i++)for(let r=0;r<=4;r++)CnkF[i*5+r]=Cnk[i][r];
const gTw=c=>{let r=0;const co=c.co;for(let i=0;i<7;i++)r=r*3+co[i];return r;};
const sTw=(c,t)=>{let p=0;for(let i=6;i>=0;i--){const x=t%3;c.co[i]=x;p+=x;t=(t/3)|0;}c.co[7]=(3-(p%3))%3;};
const gFl=c=>{let r=0;const eo=c.eo;for(let i=0;i<11;i++)r=(r<<1)|eo[i];return r;};
const sFl=(c,f)=>{let p=0;for(let i=10;i>=0;i--){const x=f&1;c.eo[i]=x;p^=x;f>>=1;}c.eo[11]=p;};
const gSl=c=>{let idx=0,r=4;const ep=c.ep;for(let i=11;i>=0;i--)if(ep[i]>=8)idx+=Cnk[i][r--];return 494-idx;};
const sSl=(c,idx)=>{idx=494-idx;let r=4,s=8,o=0;for(let i=11;i>=0;i--){if(idx>=Cnk[i][r]){idx-=Cnk[i][r--];c.ep[i]=s++;}else c.ep[i]=o++;}};
function encP(a,n){let idx=0;for(let i=0;i<n-1;i++){let s=0;const v=a[i];for(let j=i+1;j<n;j++)if(a[j]<v)s++;idx=idx*(n-i)+s;}return idx;}
function decP(a,n,idx){const d=new Int8Array(n);for(let i=n-1;i>=0;i--){const b=n-i;d[i]=idx%b;idx=(idx/b)|0;}const av=[];for(let i=0;i<n;i++)av.push(i);for(let i=0;i<n;i++)a[i]=av.splice(d[i],1)[0];}
const tmp4=new Int8Array(4);
function g4E(ep,lo,hi){let cb=0,r=4,k=0;for(let i=0;i<12;i++){const e=ep[i];if(e>=lo&&e<=hi)tmp4[k++]=e-lo;}for(let i=11;i>=0;i--){const e=ep[i];if(e>=lo&&e<=hi)cb+=Cnk[i][r--];}return(494-cb)*24+encP(tmp4,4);}
function s4E(ep,lo,idx){const pm=idx%24;let cb=494-((idx/24)|0);const o=new Int8Array(4);decP(o,4,pm);let r=4,k=3,ot=0;for(let i=11;i>=0;i--){if(cb>=Cnk[i][r]){cb-=Cnk[i][r--];ep[i]=lo+o[k--];}else{while(ot>=lo&&ot<lo+4)ot++;ep[i]=ot++;}}}
const twM=new Uint16Array(2187*18),flM=new Uint16Array(2048*18),slM=new Uint16Array(495*18),twC=new Uint16Array(2187*16);
{
  const c=idC();
  for(let i=0;i<2187;i++){sTw(c,i);for(let m=0;m<18;m++)twM[i*18+m]=gTw(mulC(c,MC[m]));for(let s=0;s<16;s++)twC[i*16+s]=gTw(mulS(mulS(syms[sInv[s]],c),syms[s]));}
  for(let i=0;i<2048;i++){sFl(c,i);for(let m=0;m<18;m++)flM[i*18+m]=gFl(mulC(c,MC[m]));}
  for(let i=0;i<495;i++){sSl(c,i);for(let m=0;m<18;m++)slM[i*18+m]=gSl(mulC(c,MC[m]));}
}
function bSP1(nA,mA){
  const pr=new Uint8Array(495*nA).fill(255),q=new Int32Array(495*nA);let h=0,t=0;pr[0]=0;q[t++]=0;
  while(h<t){const idx=q[h++],d=pr[idx]+1,sl=(idx/nA)|0,a=idx-sl*nA,sB=sl*18,aB=a*18;for(let m=0;m<18;m++){const ni=slM[sB+m]*nA+mA[aB+m];if(pr[ni]===255){pr[ni]=d;q[t++]=ni;}}}
  return pr;
}
const slTwP=bSP1(2187,twM),slFlP=bSP1(2048,flM);
const RFS=2048*495,fsR2S=new Int32Array(RFS).fill(-1),fsC2R=new Int32Array(64430),fsSS=new Uint16Array(64430);
{
  const sEo=Array.from({length:16},(_,s)=>syms[s].eo),siEp=Array.from({length:16},(_,s)=>syms[sInv[s]].ep),siEo=Array.from({length:16},(_,s)=>syms[sInv[s]].eo);
  const ep=new Int8Array(12),eo=new Int8Array(12);let nc=0;
  for(let raw=0;raw<RFS;raw++){
    if(fsR2S[raw]!==-1)continue;const cls=nc++;fsC2R[cls]=raw;
    let f=(raw/495)|0,par=0;for(let i=10;i>=0;i--){const b=f&1;eo[i]=b;par^=b;f>>=1;}eo[11]=par;
    let idx=494-(raw%495),r=4;for(let i=11;i>=0;i--){if(idx>=Cnk[i][r]){idx-=Cnk[i][r--];ep[i]=1;}else ep[i]=0;}
    let sm=0;
    for(let s=0;s<16;s++){
      const se=sEo[s][8],sie=siEp[s],sieo=siEo[s];let nf=0,nsl=0,nr=4;
      for(let i=11;i>=0;i--){const j=sie[i],isS=ep[j];if(isS)nsl+=Cnk[i][nr--];if(i<11)nf|=(((isS?se:0)^eo[j]^sieo[i])<<(10-i));}
      const r2=nf*495+(494-nsl);if(r2===raw)sm|=1<<s;if(fsR2S[r2]===-1)fsR2S[r2]=(cls<<4)|s;
    }
    fsSS[cls]=sm;
  }
}
const fsMC=new Int32Array(64430*18),fsMRC=new Uint16Array(64430*18),fsMS=new Uint8Array(64430*18);
for(let cls=0;cls<64430;cls++){
  const raw=fsC2R[cls],fB=((raw/495)|0)*18,sB=(raw%495)*18,oB=cls*18;
  for(let m=0;m<18;m++){const v=fsR2S[flM[fB+m]*495+slM[sB+m]],c=v>>4;fsMRC[oB+m]=c;fsMC[oB+m]=c*2187;fsMS[oB+m]=v&15;}
}
const NTW=2187,p1P=new Uint8Array(64430*NTW).fill(10);p1P[0]=0;
{
  let qC=new Uint16Array([0]),qT=new Uint16Array([0]),qL=1;
  const nCB=new Uint16Array(800000),nTB=new Uint16Array(800000);
  for(let d=0;d<8;d++){
    const nd=d+1,sv=d<7;let nL=0;
    for(let i=0;i<qL;i++){
      const cls=qC[i],tw=qT[i],fB=cls*18,tB=tw*18;
      for(let m=0;m<18;m++){
        const nB=fsMC[fB+m],ntw=twC[(twM[tB+m]<<4)|fsMS[fB+m]],ni=nB+ntw;
        if(p1P[ni]===10){
          p1P[ni]=nd;const nc=fsMRC[fB+m];if(sv){nCB[nL]=nc;nTB[nL]=ntw;nL++;}
          const sf=fsSS[nc];if(sf!==1)for(let s=1;s<16;s++)if((sf>>s)&1){const st=twC[(ntw<<4)|s],si=nB+st;if(p1P[si]===10){p1P[si]=nd;if(sv){nCB[nL]=nc;nTB[nL]=st;nL++;}}}
        }
      }
    }
    if(sv){qC=nCB.slice(0,nL);qT=nTB.slice(0,nL);qL=nL;}
  }
  const nBs=new Int32Array(18),nSs=new Uint8Array(18),nSf=new Uint16Array(18);
  for(let cls=0;cls<64430;cls++){
    const base=cls*NTW,fB=cls*18;
    for(let m=0;m<18;m++){nBs[m]=fsMC[fB+m];nSs[m]=fsMS[fB+m];nSf[m]=fsSS[fsMRC[fB+m]];}
    for(let tw=0;tw<NTW;tw++){
      if(p1P[base+tw]!==8)continue;const tB=tw*18;
      for(let m=0;m<18;m++){
        const nB=nBs[m],ntw=twC[(twM[tB+m]<<4)|nSs[m]],ni=nB+ntw;
        if(p1P[ni]===10){p1P[ni]=9;const sf=nSf[m];if(sf!==1)for(let s=1;s<16;s++)if((sf>>s)&1){const si=nB+twC[(ntw<<4)|s];if(p1P[si]===10)p1P[si]=9;}}
      }
    }
  }
}
const cpM18=new Uint16Array(40320*18),u4M18=new Uint16Array(11880*18),d4M18=new Uint16Array(11880*18),e4M18=new Uint16Array(11880*18);
const udM10=new Uint16Array(40320*10),spM10=new Uint8Array(24*10),cpM10=new Uint16Array(40320*10);
{
  const c=idC(),t8=new Int8Array(8);
  for(let i=0;i<40320;i++){
    decP(c.cp,8,i);
    for(let m=0;m<18;m++){const mc=MC[m].cp;for(let k=0;k<8;k++)t8[k]=c.cp[mc[k]];cpM18[i*18+m]=encP(t8,8);}
    for(let g=0;g<10;g++)cpM10[i*10+g]=cpM18[i*18+G1M[g]];
  }
  const ep=new Int8Array(12),t12=new Int8Array(12);
  for(let i=0;i<11880;i++){
    s4E(ep,0,i);for(let m=0;m<18;m++){const me=MC[m].ep;for(let k=0;k<12;k++)t12[k]=ep[me[k]];u4M18[i*18+m]=g4E(t12,0,3);}
    s4E(ep,4,i);for(let m=0;m<18;m++){const me=MC[m].ep;for(let k=0;k<12;k++)t12[k]=ep[me[k]];d4M18[i*18+m]=g4E(t12,4,7);}
    s4E(ep,8,i);for(let m=0;m<18;m++){const me=MC[m].ep;for(let k=0;k<12;k++)t12[k]=ep[me[k]];e4M18[i*18+m]=g4E(t12,8,11);}
  }
  const ud=new Int8Array(8);
  for(let i=0;i<40320;i++){decP(ud,8,i);for(let g=0;g<10;g++){const me=MC[G1M[g]].ep;for(let k=0;k<8;k++)t8[k]=ud[me[k]];udM10[i*10+g]=encP(t8,8);}}
  const sp=new Int8Array(4),t4=new Int8Array(4);
  for(let i=0;i<24;i++){decP(sp,4,i);for(let g=0;g<10;g++){const me=MC[G1M[g]].ep;for(let k=0;k<4;k++)t4[k]=sp[me[8+k]-8];spM10[i*10+g]=encP(t4,4);}}
}
const u4C70=new Int8Array(495).fill(-1),mUd=new Uint16Array(70*24*24);
{
  const ep=new Int8Array(12),uO=new Int8Array(4),dO=new Int8Array(4),ud=new Int8Array(8);let c70=0;
  for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)for(let c=b+1;c<8;c++)for(let d=c+1;d<8;d++){
    ep.fill(8);ep[a]=0;ep[b]=1;ep[c]=2;ep[d]=3;const id=c70++;u4C70[(g4E(ep,0,3)/24)|0]=id;
    for(let up=0;up<24;up++){decP(uO,4,up);for(let dp=0;dp<24;dp++){decP(dO,4,dp);let ui=0,di=0;for(let p=0;p<8;p++)ud[p]=(p===a||p===b||p===c||p===d)?uO[ui++]:4+dO[di++];mUd[(id*24+up)*24+dp]=encP(ud,8);}}
  }
}
function bP2(pm){
  const pr=new Uint8Array(40320*24).fill(255),q=new Int32Array(40320*24);let h=0,t=0;pr[0]=0;q[t++]=0;
  while(h<t){const idx=q[h++],d=pr[idx]+1,p=(idx/24)|0,sp=idx-p*24,pB=p*10,sB=sp*10;for(let g=0;g<10;g++){const ni=pm[pB+g]*24+spM10[sB+g];if(pr[ni]===255){pr[ni]=d;q[t++]=ni;}}}
  return pr;
}
const cpSP=bP2(cpM10),udSP=bP2(udM10);
const al18=Array.from({length:7},(_,lf)=>{const l=[];for(let m=0;m<18;m++){const f=(m/3)|0;if(f===lf||(lf===3&&f===0)||(lf===4&&f===1)||(lf===5&&f===2))continue;l.push(m);}return Uint8Array.from(l);});
const alNG=Array.from({length:7},(_,lf)=>{const l=[];for(const m of NG1){const f=(m/3)|0;if(f===lf||(lf===4&&f===1)||(lf===5&&f===2))continue;l.push(m);}return Uint8Array.from(l);});
const al10=Array.from({length:7},(_,lf)=>{const l=[];for(let g=0;g<10;g++){const f=(G1M[g]/3)|0;if(f===lf||(lf===3&&f===0)||(lf===4&&f===1)||(lf===5&&f===2))continue;l.push(g);}return Uint8Array.from(l);});
const al10B=Array.from({length:7},(_,lf)=>{const l=[];for(let g=0;g<10;g++)if(((G1M[g]/3)|0)!==lf)l.push(g);return Uint8Array.from(l);});
const p2M=new Uint8Array(30),p1M=new Uint8Array(20),tC=Array.from({length:8},()=>idC()),tM=new Uint8Array(8);
let wu=0;
function sP2(cp,ud,sp,rem,lf,dp){
  if(rem===0)return cp===0&&ud===0&&sp===0;
  wu++;const mv=dp===0?al10B[lf]:al10[lf],cB=cp*10,uB=ud*10,sB=sp*10,nr=rem-1;
  for(let i=0;i<mv.length;i++){
    const g=mv[i],nc=cpM10[cB+g],ns=spM10[sB+g];if(cpSP[nc*24+ns]>nr)continue;
    const nu=udM10[uB+g];if(udSP[nu*24+ns]>nr)continue;
    p2M[dp]=G1M[g];if(sP2(nc,nu,ns,nr,(G1M[g]/3)|0,dp+1))return true;
  }
  return false;
}
function sP1(cube,fl,sl,tw,d1,maxT,lim,onF){
  let rCp=-1,rE4=0,rU4=-1,rD4=0;
  function chk(lf,dp){
    const mD2=maxT-dp;if(mD2<0)return;
    if(rCp===-1){rCp=encP(cube.cp,8);rE4=g4E(cube.ep,8,11);}
    let cp=rCp,e4=rE4;for(let i=0;i<dp;i++){const m=p1M[i];cp=cpM18[cp*18+m];e4=e4M18[e4*18+m];}
    const sp=e4%24,hC=cpSP[cp*24+sp];if(hC>mD2)return;
    if(rU4===-1){rU4=g4E(cube.ep,0,3);rD4=g4E(cube.ep,4,7);}
    let u4=rU4,d4=rD4;for(let i=0;i<dp;i++){const m=p1M[i];u4=u4M18[u4*18+m];d4=d4M18[d4*18+m];}
    const ude=mUd[(u4C70[(u4/24)|0]*24+(u4%24))*24+(d4%24)],hU=udSP[ude*24+sp],h2=hC>hU?hC:hU;
    if(h2>mD2)return;
    for(let d2=h2;d2<=mD2;d2++)if(sP2(cp,ude,sp,d2,lf,0)){
      const sol=new Uint8Array(dp+d2);for(let i=0;i<dp;i++)sol[i]=p1M[i];for(let i=0;i<d2;i++)sol[dp+i]=p2M[i];
      onF(sol);maxT=dp+d2-1;return;
    }
  }
  function dfs(f,s,t,rem,lf,dp){
    if(wu>=lim)return;
    if(rem===1){
      wu++;const mv=alNG[lf],fB=f*18,sB=s*18,tB=t*18;
      for(let i=0;i<mv.length;i++){const m=mv[i];if(flM[fB+m]!==0||slM[sB+m]!==0||twM[tB+m]!==0)continue;p1M[dp]=m;chk((m/3)|0,dp+1);if(wu>=lim||maxT<d1)return;}
      return;
    }
    wu++;const mv=al18[lf],fB=f*18,sB=s*18,tB=t*18,nr=rem-1;
    if(nr>=10){
      for(let i=0;i<mv.length;i++){const m=mv[i],nf=flM[fB+m],ns=slM[sB+m],nt=twM[tB+m];if(nf===0&&ns===0&&nt===0)continue;p1M[dp]=m;dfs(nf,ns,nt,nr,(m/3)|0,dp+1);if(wu>=lim||maxT<d1)return;}
    }else if(nr<=7){
      for(let i=0;i<mv.length;i++){
        const m=mv[i],ns=slM[sB+m],nt=twM[tB+m];if(slTwP[ns*2187+nt]>nr)continue;
        const nf=flM[fB+m];if(slFlP[ns*2048+nf]>nr)continue;
        const fss=fsR2S[nf*495+ns],h=p1P[(fss>>4)*2187+twC[(nt<<4)|(fss&15)]];if(h>nr||h===0)continue;
        p1M[dp]=m;dfs(nf,ns,nt,nr,(m/3)|0,dp+1);if(wu>=lim||maxT<d1)return;
      }
    }else{
      for(let i=0;i<mv.length;i++){
        const m=mv[i],nf=flM[fB+m],ns=slM[sB+m],nt=twM[tB+m],fss=fsR2S[nf*495+ns],h=p1P[(fss>>4)*2187+twC[(nt<<4)|(fss&15)]];
        if(h>nr||h===0)continue;p1M[dp]=m;dfs(nf,ns,nt,nr,(m/3)|0,dp+1);if(wu>=lim||maxT<d1)return;
      }
    }
  }
  if(d1===0)chk(6,0);else dfs(fl,sl,tw,d1,6,0);
}
function mapS(sol,ax,inv,tl){
  const full=[];for(let i=0;i<sol.length;i++)full.push(sol[i]);for(let i=tl-1;i>=0;i--)full.push(tM[i]);
  let aS=full;if(inv){aS=[];for(let i=full.length-1;i>=0;i--)aS.push(IM[full[i]]);}
  const cl=[];for(const m0 of aS){const m=ax2S[ax][m0];if(cl.length>0&&((cl[cl.length-1]/3)|0)===((m/3)|0)){const f=(m/3)|0,p=((cl[cl.length-1]%3)+1+(m%3)+1)%4;cl.pop();if(p>0)cl.push(f*3+(p-1));}else cl.push(m);}
  return cl;
}
function solve(cube){
  if(isSol(cube))return[];
  let best=null,bL=28;const inv=invC(cube),bases=[];
  for(let a=0;a<3;a++){bases.push({c:mulC(mulC(u3C[a],cube),u3I[a]),a,i:false});bases.push({c:mulC(mulC(u3C[a],inv),u3I[a]),a,i:true});}
  const rec=(sol,a,i,tl)=>{const mp=mapS(sol,a,i,tl);if(mp.length<bL){bL=mp.length;best=mp;}};
  function runL(b,tl,dMin,dMax,bud,ex=false){
    const lim=wu+bud;
    function tDfs(dp,lf){
      if(wu>=lim||tl>=bL)return;
      if(dp===tl-1){
        const pC=tC[dp],nC=tC[dp+1],pcp=pC.cp,pco=pC.co,pep=pC.ep,peo=pC.eo;
        let pFl=0;for(let j=0;j<11;j++)pFl=(pFl<<1)|peo[j];
        const mv=alNG[lf];
        for(let i=0;i<mv.length;i++){
          const m=mv[i],sm=mSM[m],fm=mFM[m],mco=MC[m].co;
          let sl=0,r=4;for(let j=11;j>=0;j--)if((sm>>pep[j])&1){sl+=CnkF[j*5+r];if(--r===0)break;}
          const slice=494-sl;
          let s0=mco[pcp[0]]+pco[0];if(s0>=3)s0-=3;let s1=mco[pcp[1]]+pco[1];if(s1>=3)s1-=3;
          let s2=mco[pcp[2]]+pco[2];if(s2>=3)s2-=3;let s3=mco[pcp[3]]+pco[3];if(s3>=3)s3-=3;
          let s4=mco[pcp[4]]+pco[4];if(s4>=3)s4-=3;let s5=mco[pcp[5]]+pco[5];if(s5>=3)s5-=3;
          let s6=mco[pcp[6]]+pco[6];if(s6>=3)s6-=3;
          const tw=((((((s0*3+s1)*3+s2)*3+s3)*3+s4)*3+s5)*3+s6);
          if(dMax<=8&&slTwP[slice*2187+tw]>dMax)continue;
          let f=pFl;if(fm!==0)for(let j=0;j<11;j++)if((fm>>pep[j])&1)f^=1<<(10-j);
          if(dMax<=8&&slFlP[slice*2048+f]>dMax)continue;
          const fss=fsR2S[f*495+slice],h1=p1P[(fss>>4)*2187+twC[(tw<<4)|(fss&15)]];
          if(h1>dMax||(ex&&h1<dMin))continue;
          mulInto(MC[m],pC,nC);tM[dp]=m;
          const lo=h1>dMin?h1:dMin;
          for(let d1=lo;d1<=dMax&&d1+tl<bL;d1++){if(h1===0&&d1>0)break;sP1(nC,f,slice,tw,d1,bL-1-tl,lim,s=>rec(s,b.a,b.i,tl));if(wu>=lim)return;}
        }
        return;
      }
      const mv=al18[lf],pC=tC[dp],nC=tC[dp+1];
      for(let i=0;i<mv.length;i++){const m=mv[i];mulInto(MC[m],pC,nC);tM[dp]=m;tDfs(dp+1,(m/3)|0);if(wu>=lim||tl>=bL)return;}
    }
    if(tl===0){
      const c=b.c,f=gFl(c),s=gSl(c),t=gTw(c),fss=fsR2S[f*495+s],h1=p1P[(fss>>4)*2187+twC[(t<<4)|(fss&15)]];
      if(h1>dMax||(ex&&h1<dMin))return;
      const lo=h1>dMin?h1:dMin;
      for(let d1=lo;d1<=dMax&&d1<bL;d1++){if(h1===0&&d1>0)break;sP1(c,f,s,t,d1,bL-1,lim,s=>rec(s,b.a,b.i,0));if(wu>=lim)return;}
      return;
    }
    tC[0].cp.set(b.c.cp);tC[0].co.set(b.c.co);tC[0].ep.set(b.c.ep);tC[0].eo.set(b.c.eo);tDfs(0,6);
  }
  wu=0;
  for(const b of bases)runL(b,0,0,12,80_000);
  for(const b of bases)runL(b,1,0,11,80_000);
  for(const b of bases)runL(b,2,0,10,80_000);
  for(const b of bases)runL(b,3,0,9,100_000);
  for(const b of bases)runL(b,4,0,8,120_000);
  if(bL>=16){
    for(const b of bases){if(bL<16)break;runL(b,4,9,9,120_000,true);}
    for(const b of bases){if(bL<16)break;runL(b,5,0,8,290_000);}
  }
  if(bL===17){
    for(const b of bases){if(bL<17)break;runL(b,3,10,10,180_000);}
    for(const b of bases){if(bL<17)break;runL(b,2,11,11,130_000);}
    for(const b of bases){if(bL<17)break;runL(b,1,12,12,110_000);}
    for(const b of bases){if(bL<17)break;runL(b,0,13,13,110_000);}
  }
  if(bL>=18){
    for(const b of bases){if(bL<18)break;runL(b,4,9,9,320_000);}
    for(const b of bases){if(bL<18)break;runL(b,3,10,10,280_000);}
    for(const b of bases){if(bL<18)break;runL(b,2,11,11,240_000);}
    for(const b of bases){if(bL<18)break;runL(b,1,12,12,240_000);}
    for(const b of bases){if(bL<18)break;runL(b,0,13,13,240_000);}
    for(const b of bases){if(bL<18)break;runL(b,1,13,13,180_000);}
    for(const b of bases){if(bL<18)break;runL(b,2,12,12,180_000);}
    for(const b of bases){if(bL<18)break;runL(b,3,11,11,180_000);}
  }
  if(!best){bL=35;for(const b of bases){runL(b,0,0,12,500_000);if(best)break;}}
  return best||[];
}
const IN='/input',OUT='/output';
const ids=fs.readdirSync(IN).filter(n=>fs.statSync(path.join(IN,n)).isDirectory()).sort();
for(const id of ids){
  const p=path.join(IN,id,'cube.txt');if(!fs.existsSync(p))continue;
  const sol=solve(parseF(fs.readFileSync(p,'utf8'))),od=path.join(OUT,id);
  fs.mkdirSync(od,{recursive:true});
  fs.writeFileSync(path.join(od,'solution.txt'),sol.map(m=>MN[m]).join(' '),'utf8');
}

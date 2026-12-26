/* 휴대폰 안에서 한국어를 받아 적는 귀. 소리는 어디에도 보내지 않아요.
   모델: SenseVoiceSmall (FunAudioLLM, Alibaba Group) - FunASR Model Open Source License Agreement 1.1, 자세한 것은 SenseVoiceSmall-LICENSE.txt
   한국어에 쓰는 글자만 남기고 8비트로 줄였어요. 변환 바탕: k2-fsa/sherpa-onnx (Apache-2.0), 실행: ONNX Runtime Web (MIT) */
'use strict';
const EAR=(()=>{
const N=400,H=160,M=80,W=new Float32Array(N).map((_,i)=>.54-.46*Math.cos(2*Math.PI*i/(N-1)));
const mel=f=>1127*Math.log(1+f/700),lo=mel(20),dl=(mel(8000)-lo)/(M+1),BK=[];
for(let b=0;b<M;b++){const l=lo+b*dl,c=l+dl,r=c+dl,q=[];for(let i=0;i<256;i++){const m=mel(31.25*i);if(m>l&&m<r)q.push([i,m<=c?(m-l)/dl:(r-m)/dl])}BK.push(q)}
const COS=new Float32Array(256),SIN=new Float32Array(256),REV=new Uint16Array(512);for(let i=0;i<256;i++){COS[i]=Math.cos(2*Math.PI*i/512);SIN[i]=-Math.sin(2*Math.PI*i/512)}for(let i=0;i<512;i++){let r=0;for(let b=0;b<9;b++)if(i>>b&1)r|=256>>b;REV[i]=r}
function pw(f,P){const R=new Float32Array(512),I=new Float32Array(512);for(let i=0;i<512;i++)R[i]=REV[i]<N?f[REV[i]]:0;for(let s=2;s<=512;s<<=1){const h=s>>1,k=512/s;for(let i=0;i<512;i+=s)for(let j=0;j<h;j++){const a=i+j,b=a+h,c=COS[j*k],d=SIN[j*k],x=R[b]*c-I[b]*d,y=R[b]*d+I[b]*c;R[b]=R[a]-x;I[b]=I[a]-y;R[a]+=x;I[a]+=y}}for(let i=0;i<256;i++)P[i]=R[i]*R[i]+I[i]*I[i]}
function fbank(x){const n=1+Math.floor((x.length-N)/H),o=new Float32Array(n*M),f=new Float32Array(N),P=new Float32Array(256);
for(let t=0;t<n;t++){const s=t*H;let m=0;for(let i=0;i<N;i++)m+=f[i]=x[s+i]*32768;m/=N;for(let i=0;i<N;i++)f[i]-=m;for(let i=N-1;i>0;i--)f[i]-=.97*f[i-1];f[0]-=.97*f[0];for(let i=0;i<N;i++)f[i]*=W[i];pw(f,P);
for(let b=0;b<M;b++){let e=0;for(const[i,w]of BK[b])e+=P[i]*w;o[t*M+b]=Math.log(Math.max(e,1.1920928955078125e-7))}}return[o,n]}
/* 7칸씩 묶고 6칸씩 넘어가요 */
function lfr(f,n){const T=Math.ceil(n/6),o=new Float32Array(T*560);for(let t=0;t<T;t++)for(let k=0;k<7;k++){const r=Math.max(0,Math.min(n-1,t*6+k-3))*M;for(let b=0;b<M;b++){const j=k*M+b;o[t*560+j]=(f[r+b]+MU[j])*SD[j]}}return[o,T]}
let EV=8,TG=.1,CS=.9,ort,E,TK,CH,MU,SD;
async function load(o,g){ort=o;TK=g.tk.t;MU=g.tk.m;SD=g.tk.s;CH=TK.map(t=>[...t.replace(/[^가-힣0-9A-Za-z]/g,'').toLowerCase()]);E=await o.InferenceSession.create(g.e,{executionProviders:['wasm'],graphOptimizationLevel:'all'})}
/* 미리 알려 준 낱말을 글자 나무로 만들어요 */
function graph(L){const R={ns:0,nx:new Map()};R.fail=R;for(const w of L){const q=[...w.replace(/[^가-힣0-9A-Za-z]/g,'').toLowerCase()];if(q.length<2)continue;let n=R;q.forEach((k,j)=>{let c=n.nx.get(k);if(!c){c={ns:n.ns+CS,end:0,nx:new Map()};n.nx.set(k,c)}if(j===q.length-1)c.end=1;n=c})}const Q=[...R.nx.values()];Q.forEach(c=>c.fail=R);while(Q.length){const c=Q.shift();for(const[k,n]of c.nx){let f=c.fail;while(f!==R&&!f.nx.has(k))f=f.fail;n.fail=f.nx.get(k)||R;Q.push(n)}}return R}
/* 낱말을 끝까지 들으면 점수를 지키고, 중간에 다른 말이면 돌려줘요. k: 지금 자리, d: 지킨 점수 */
function step(R,s,d,k){let c=s,g=s.end?s.ns:0;while(c!==R&&!c.nx.has(k)){if(g){d+=g;g=0;c=R;break}c=c.fail}const n=c.nx.get(k)||R;return[n,d]}
const la=(a,b)=>a===-Infinity?b:b===-Infinity?a:a>b?a+Math.log1p(Math.exp(b-a)):b+Math.log1p(Math.exp(a-b));
/* 크게 들린 곳과 작게 들린 곳을 고르게 맞춰요 */
function even(x){const h=1600,n=Math.ceil(x.length/h),R=[];for(let i=0;i<n;i++){let z=0,c=0;for(let k=i*h;k<Math.min(x.length,(i+1)*h);k++){z+=x[k]*x[k];c++}R.push(Math.sqrt(z/c))}const mx=Math.max(...R),L=R.map((_,i)=>{let m=0;for(let k=Math.max(0,i-EV);k<=Math.min(n-1,i+EV);k++)if(R[k]>m)m=R[k];return Math.max(m,mx*.08)}),G=L.map((_,i)=>{let a=0,c=0;for(let k=Math.max(0,i-3);k<=Math.min(n-1,i+3);k++){a+=Math.log(L[k]);c++}return TG/Math.exp(a/c)}),y=new Float32Array(x.length);
for(let i=0;i<x.length;i++){const f=i/h-.5,a=Math.max(0,Math.min(n-1,Math.floor(f))),b=Math.min(n-1,a+1),w=Math.max(0,Math.min(1,f-a)),v=x[i]*(G[a]*(1-w)+G[b]*w);y[i]=v>.99?.99:v<-.99?-.99:v}return y}
async function hear(x,words,beam=8){let p=0;for(let i=0;i<x.length;i++){const a=Math.abs(x[i]);if(a>p)p=a}if(p<.004)return{t:'',n:[]};const y=even(x);
const[f0,n0]=fbank(y);if(n0<20)return{t:'',n:[]};const[f,T]=lfr(f0,n0),i1=v=>new ort.Tensor('int32',Int32Array.from([v]),[1]);const r=await E.run({x:new ort.Tensor('float32',f,[1,T,560]),x_length:i1(T),language:i1(12),text_norm:i1(15)}),O=r[E.outputNames[0]],V=O.dims[2],Z=O.data,G=graph(words||[]);
let hy=[{y:[],pb:0,pn:-Infinity,s:G,d:0}];const sc=h=>h.v=la(h.pb,h.pn)+h.d+h.s.ns;
for(let t=4;t<O.dims[1];t++){const o=t*V;let m=-1e9;for(let k=0;k<V;k++)if(Z[o+k]>m)m=Z[o+k];let z=0;const c=[];for(let k=0;k<V;k++){const d=Z[o+k]-m;if(d>-16)z+=Math.exp(d);if(d>-9)c.push([k,d])}z=Math.log(z);c.sort((a,b)=>b[1]-a[1]);if(c.length>16)c.length=16;if(!c.some(x=>x[0]===0))c.push([0,Z[o]-m]);
const nh=new Map(),at=(y,s,d)=>{const k=y.join();let e=nh.get(k);if(!e)nh.set(k,e={y,pb:-Infinity,pn:-Infinity,s,d});return e};
for(const h of hy)for(const[k,q]of c){const p=q-z,l=h.y[h.y.length-1];if(k===0){const e=at(h.y,h.s,h.d);e.pb=la(e.pb,la(h.pb,h.pn)+p)}else{if(k===l){const e=at(h.y,h.s,h.d);e.pn=la(e.pn,h.pn+p)}const b=k===l?h.pb:la(h.pb,h.pn);if(b===-Infinity)continue;let s=h.s,d=h.d;for(const u of CH[k])[s,d]=step(G,s,d,u);const e=at(h.y.concat(k),s,d);e.pn=la(e.pn,b+p)}}
hy=[...nh.values()];hy.forEach(sc);hy.sort((a,b)=>b.v-a.v);if(hy.length>beam)hy.length=beam}
hy.forEach(h=>{h.v=la(h.pb,h.pn)+h.d+(h.s.end?h.s.ns:0)});hy.sort((a,b)=>b.v-a.v);const S=h=>h.y.map(k=>TK[k]).filter((c,i,A)=>{/* 대학교+학교, 습니다+습니처럼 겹쳐 들린 끝소리는 빼요 */if(!i||c[0]==='▁'||!/^[가-힣]+$/.test(c))return true;const p=A[i-1].replace('▁','');return!(p.length>c.length&&(p.endsWith(c)||c.length>1&&p.includes(c)))}).join('').replace(/▁/g,' ').trim().replace(/(?<=[가-힣])([가-힣]{2,4})\1(?=\s|$)/g,'$1'),a=hy.map(S);return{t:a[0],n:[...new Set(a.slice(1))].filter(v=>v!==a[0]).slice(0,3)}}
return{load,hear,set:(a,b,c)=>{EV=a;TG=b;CS=c}}})();
if(typeof module!=='undefined')module.exports=EAR;
if(typeof importScripts==='function'){let Q=Promise.resolve(),ok=0;onmessage=({data:m})=>{Q=Q.then(async()=>{try{if(m.k==='load'){importScripts('ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=m.wasmBinary;await EAR.load(ort,m);ok=1;postMessage({k:'ready'})}else if(m.k==='hear'){const t0=performance.now(),r=ok?await EAR.hear(m.x,m.w):{t:'',n:[]};postMessage({k:'text',id:m.id,t:r.t,n:r.n,ms:performance.now()-t0,s:m.x.length/16000})}}catch(e){postMessage({k:'err',id:m.id,on:m.k,e:String(e&&e.message||e).slice(0,200)})}})}}

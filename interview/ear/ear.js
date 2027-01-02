/* 휴대폰 안에서 한국어를 받아 적는 귀. 소리는 어디에도 보내지 않아요.
   모델: SenseVoiceSmall (FunAudioLLM, Alibaba Group) - FunASR Model Open Source License Agreement 1.1, 자세한 것은 SenseVoiceSmall-LICENSE.txt
   한국어에 쓰는 글자만 남기고 8비트로 줄였어요. 변환 바탕: k2-fsa/sherpa-onnx (Apache-2.0), 실행: ONNX Runtime Web (MIT)
   후보 고르기와 띄어쓰기: Kiwi 0.26 (bab2min, Apache-2.0), Kiwi-LICENSE.txt */
'use strict';
/* ---------- 또박또박 재기: 글자마다, 들은 소리가 그 글자일 가능성과 비슷한 다른 글자일 가능성을 견줘요 ----------
   자주 쓰는 말이라고 봐주지 않아요. 확실하지 않으면 맞다고 하지 않아요 */
const PRO=(()=>{let TK,MP;const L_='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
/* 소리 나는 대로: src/34의 VC.jm과 같아요 */
const cl=s=>String(s||'').replace(/[^가-힣0-9A-Za-z]/g,''),jm=(()=>{const L=L_,V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',T=['','ㄱ','ㄱ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㄷ','ㄷ','ㅇ','ㄷ','ㄷ','ㄱ','ㄷ','ㅂ','ㄷ'],JM=new Map(),jm=s=>{let r=JM.get(s);if(r)return r;r='';const Z=[...cl(s).toLowerCase()],K=Z.map(c=>c.charCodeAt(0)-44032);Z.forEach((c,i)=>{const k=K[i];if(k<0||k>11171){r+=c;return}const l=L[k/588|0],n=K[i+1],nl=n>=0&&n<11172?L[n/588|0]:'',v=V[(k%588)/28|0];let t=T[k%28];const ti=k%28;/* 소리 나는 대로: 좋아=조아, 입니다=임니다, ㅐ=ㅔ */if(nl==='ㅇ'&&ti===27)t='';else if(nl==='ㅇ'&&ti===6)t='ㄴ';else if(nl==='ㅇ'&&ti===15)t='ㄹ';else if(nl==='ㅇ'&&(ti===19||ti===20))t=ti===19?'ㅅ':'ㅆ';else if(nl==='ㅇ'&&ti===22)t='ㅈ';else if(nl==='ㅇ'&&ti===23)t='ㅊ';else if(nl==='ㅇ'&&ti===26)t='ㅍ';else if(nl==='ㅇ'&&ti===25)t='ㅌ';else if((nl==='ㄴ'||nl==='ㅁ')&&t.length<2)t={'ㅂ':'ㅁ','ㄱ':'ㅇ','ㄷ':'ㄴ'}[t]||t;r+=(l==='ㅇ'?'':l==='ㅆ'&&i&&T[K[i-1]%28]==='ㄷ'?'ㅅ':l)+({'ㅐ':'ㅔ','ㅒ':'ㅖ','ㅙ':'ㅚ','ㅞ':'ㅚ'}[v]||v)+t});if(JM.size>4000)JM.clear();JM.set(s,r);return r};return jm})();
const I=-Infinity,la=(a,b)=>a===I?b:b===I?a:a>b?a+Math.log1p(Math.exp(b-a)):b+Math.log1p(Math.exp(a-b)),HG=c=>{const k=c.charCodeAt(0)-44032;return k>=0&&k<11172?k:-1};
const init=t=>{TK=t;MP=new Map();t.forEach((x,i)=>{const c=x.replace('▁','').toLowerCase();if(/^[가-힣0-9a-z]+$/.test(c))MP.has(c)?MP.get(c).push(i):MP.set(c,[i])})};
const soft=(Z,V,T)=>{const o=new Float32Array(V*T);for(let t=4;t<T;t++){let m=-1e9,z=0;const b=t*V;for(let k=0;k<V;k++)if(Z[b+k]>m)m=Z[b+k];for(let k=0;k<V;k++)z+=Math.exp(Z[b+k]-m);z=Math.log(z)+m;for(let k=0;k<V;k++)o[b+k]=Z[b+k]-z}return{L:o,V,T}};
const net=s=>{const E=[],n=s.length,A=Array.from({length:n+1},()=>[]);for(let i=0;i<n;i++)for(let l=1;l<=7&&i+l<=n;l++){const q=MP.get(s.slice(i,i+l));if(q)for(const k of q){A[i+l].push(E.length);E.push([i,k,i+l])}}return[E,A]};
/* 이 글을 말했을 가능성: 글을 조각내는 모든 길을 더해요 */
const prob=({L,V},s,t0,t1)=>{const[E,A]=net(s),n=s.length,m=E.length,R=E.map(([a,k])=>A[a].filter(q=>E[q][1]===k).length?A[a].filter(q=>E[q][1]!==k):null);let B=new Float64Array(n+1).fill(I),N=new Float64Array(m).fill(I);B[0]=0;
for(let t=t0;t<t1;t++){const o=t*V,Q=B.slice(),X=new Float64Array(m);for(let i=1;i<=n;i++)for(const j of A[i])Q[i]=la(Q[i],N[j]);for(let j=0;j<m;j++){const a=E[j][0];let p=Q[a];if(R[j]){p=B[a];for(const q of R[j])p=la(p,N[q])}X[j]=la(N[j],p)+L[o+E[j][1]]}for(let i=0;i<=n;i++)Q[i]+=L[o];B=Q;N=X}
let r=B[n];for(const j of A[n])r=la(r,N[j]);return r};
/* 글자마다 언제 들렸는지 */
const when=({L,V,T},s)=>{const[E,A]=net(s),n=s.length,S=n+1+E.length;let p=new Float64Array(S).fill(I);p[0]=0;const K=[];for(let t=4;t<T;t++){const q=new Float64Array(S),b=new Int32Array(S),o=t*V;for(let i=0;i<=n;i++){let m=p[i],w=i;for(const j of A[i])if(p[n+1+j]>m){m=p[n+1+j];w=n+1+j}q[i]=m+L[o];b[i]=w}for(let j=0;j<E.length;j++){const[a,k]=E[j];let m=p[n+1+j],w=n+1+j;if(p[a]>m){m=p[a];w=a}for(const g of A[a])if(E[g][1]!==k&&p[n+1+g]>m){m=p[n+1+g];w=n+1+g}q[n+1+j]=m+L[o+k];b[n+1+j]=w}K.push(b);p=q}
let c=n;for(const j of A[n])if(p[n+1+j]>p[c])c=n+1+j;if(p[c]===I)return null;const at=Array(n).fill(0),en=Array(n).fill(0);for(let t=K.length-1;t>=0;t--){if(c>n){const[a,,z]=E[c-n-1];for(let i=a;i<z;i++){if(!en[i])en[i]=t+4;at[i]=t+4}}c=K[t][c]}return[at,en]};
/* 바꿔 볼 비슷한 소리 */
const CH=['ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ','ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],
NI={ㄱ:'ㄲㅋㄷㅇ',ㄲ:'ㄱㅋㄸ',ㄴ:'ㄷㄹㅁㅇ',ㄷ:'ㄸㅌㄱㄴㅈㄹ',ㄸ:'ㄷㅌㄲ',ㄹ:'ㄴㄷㅇ',ㅁ:'ㅂㄴㅇ',ㅂ:'ㅃㅍㅁㄷㅇ',ㅃ:'ㅂㅍㄸ',ㅅ:'ㅆㅈㅎㄷ',ㅆ:'ㅅㅉㅈ',ㅇ:'ㅎㄱㄴㄹㅁ',ㅈ:'ㅉㅊㄷㅅ',ㅉ:'ㅈㅊㅆ',ㅊ:'ㅈㅉㅌㅅ',ㅋ:'ㄱㄲㅌㅎ',ㅌ:'ㄷㄸㅋㅊ',ㅍ:'ㅂㅃㅎㅌ',ㅎ:'ㅇㅋㄱㅅ'},
NV={ㅏ:'ㅓㅑㅘㅗ',ㅐ:'ㅏㅣㅓ',ㅑ:'ㅏㅕ',ㅒ:'ㅕㅐ',ㅓ:'ㅏㅗㅡㅕㅜ',ㅔ:'ㅣㅓㅡ',ㅕ:'ㅓㅛㅑ',ㅖ:'ㅕㅣ',ㅗ:'ㅜㅓㅛㅘ',ㅘ:'ㅏㅗ',ㅙ:'ㅐㅗ',ㅚ:'ㅗㅔㅣ',ㅛ:'ㅗㅕㅠ',ㅜ:'ㅗㅡㅠㅓ',ㅝ:'ㅓㅜ',ㅞ:'ㅔㅜ',ㅟ:'ㅣㅜ',ㅠ:'ㅜㅛ',ㅡ:'ㅜㅓㅣ',ㅢ:'ㅡㅣㅔ',ㅣ:'ㅡㅔㅟ'},
NT={0:[4,8,21,1,16],1:[0,7,17,21],4:[0,21,16,8],7:[0,1,17,4],8:[0,4],16:[0,4,21,17],17:[0,7,1,16],21:[0,4,16]},TR=[0,1,1,1,4,4,4,7,8,1,16,8,8,8,17,8,16,17,17,7,7,21,7,7,1,7,17,7],
vars=(c,i)=>{const k=HG(c);if(k<0)return[];const l=k/588|0,v=(k%588)/28|0,t=k%28,mk=(a,b,d)=>String.fromCharCode(44032+a*588+b*28+d),R=[];
/* 낱말 안의 ㅎ은 약해지고, 둘째 글자부터 ‘의’는 ‘이, 에’로 소리 나도 맞아요 */
for(const x of NI[CH[0][l]])if(!(i&&l===18&&x==='ㅇ'))R.push(mk(CH[0].indexOf(x),v,t));for(const x of NV[CH[1][v]])if(!(i&&v===19&&x!=='ㅡ'))R.push(mk(l,CH[1].indexOf(x),t));for(const x of NT[TR[t]])R.push(mk(l,v,x));return R};
/* 들은 글과 읽을 글을 글자끼리 맞대요 */
const sim=(a,b)=>{if(a===b)return 0;const x=HG(a),y=HG(b);if(x<0||y<0)return 1;return((x/588|0)!==(y/588|0)?.4:0)+((x%588/28|0)!==(y%588/28|0)?.4:0)+(TR[x%28]!==TR[y%28]?.25:0)};
const pair=(H,S)=>{const n=H.length,m=S.length,D=[];for(let i=0;i<=n;i++){D.push(new Float32Array(m+1));for(let j=0;j<=m;j++)D[i][j]=!i?j*.7:!j?i*.7:Math.min(D[i-1][j-1]+sim(H[i-1],S[j-1]),D[i-1][j]+.7,D[i][j-1]+.7)}let i=n,j=m;const R=[];while(i||j){if(i&&j&&Math.abs(D[i][j]-D[i-1][j-1]-sim(H[i-1],S[j-1]))<1e-4){R.push([--i,--j])}else if(i&&Math.abs(D[i][j]-D[i-1][j]-.7)<1e-4)R.push([--i,-1]);else R.push([-1,--j])}return R.reverse()};
/* 모델이 모르는 글자는 소리가 같은 아는 글자로 바꿔 재요: 맬 → 멜 */
const VQ=[0,1,2,3,4,1,6,3,8,9,10,10,12,13,14,10,16,17,18,19,20],HO=new Map(),same=c=>{if(MP.has(c))return c;if(HO.has(c))return HO.get(c);const k=HG(c);let r='';if(k>=0){const l=k/588|0,v=VQ[(k%588)/28|0],t=TR[k%28];for(let b=0;b<21&&!r;b++)if(VQ[b]===v||v===6&&b===4&&/[ㅈㅉㅊ]/.test(L_[l]))for(let d=0;d<28&&!r;d++)if(TR[d]===t){const x=String.fromCharCode(44032+l*588+b*28+d);if(MP.has(x))r=x}}HO.set(c,r);return r};
/* C: [{p:소리 점수, t:들은 글}], W: 읽을 낱말, jm: 글을 소리 나는 대로. 낱말마다 [점수, 들린 소리]. 점수가 클수록 또렷해요 */
const run=(C,W)=>{const S=[],own=[];W.forEach((w,i)=>[...w.toLowerCase()].forEach((c,j)=>{S.push(same(c)||c);own.push([i,j])}));const H=[],hc=[];C.forEach((c,k)=>{for(const z of String(c.t).replace(/[^가-힣0-9A-Za-z]/g,'').toLowerCase()){H.push(z);hc.push(k)}});const P=pair(H,S),g=W.map(()=>[99,'',0]),hit=W.map(()=>0);P.forEach(([h,s])=>{if(h>=0&&s>=0)hit[own[s][0]]++});
/* 소리 토막마다, 읽을 글로 채운 줄을 만들어요. 통째로 빠진 낱말은 못 들은 말 */
const Q=C.map(()=>[]),wk=W.map(()=>0);let lc=hc.length?hc[0]:0;P.forEach(([h,s],x)=>{if(h>=0)lc=hc[h];if(s>=0)wk[own[s][0]]=lc;if(s<0){Q[lc].push([H[h],-1,''])}else if(hit[own[s][0]])Q[lc]&&Q[lc].push([S[s],s,h>=0?H[h]:''])});W.forEach((w,i)=>{if(!hit[i])g[i]=[-99,'',1]});
/* 모델이 모르는 글자는 소리로 잴 수 없어요. 들은 글이 아주 다를 때만 다르다고 해요 */
C.forEach((c,k)=>{const q=Q[k].filter(x=>{if(MP.has(x[0]))return 1;const e=x[1]>=0&&g[own[x[1]][0]];if(e){if(!x[2]||sim(x[2],x[0])<=.4)e[4]=1;else{e[0]=Math.min(e[0],-9);e[1]=x[2];e[3]=own[x[1]][1]}}return 0}),s=q.map(x=>x[0]).join('');if(!s)return;const A=when(c.p,s);if(!A){q.forEach(x=>{if(x[1]>=0)g[own[x[1]][0]][0]=-99});return}const[at,en]=A;
for(let i=0;i<s.length;i++){const si=q[i][1];if(si<0||HG(s[i])<0)continue;const[wi,wj]=own[si];let a=Math.max(0,i-4),b=Math.min(s.length-1,i+4);while(a>0&&en[a-1]>=at[a])a--;while(b<s.length-1&&at[b+1]<=en[b])b++;const t0=a?Math.ceil((en[a-1]+at[a])/2):4,t1=b<s.length-1?Math.ceil((en[b]+at[b+1])/2):c.p.T,pre=s.slice(a,i),suf=s.slice(i+1,b+1),J=jm(pre+s[i]+suf),z=prob(c.p,pre+s[i]+suf,t0,t1);let m=1e9,h='';
for(const v of vars(s[i],wj)){const u=pre+v+suf;if(!MP.has(v)||jm(u)===J)continue;const d=z-prob(c.p,u,t0,t1);if(d<m){m=d;h=v}}/* 약하게 말한 끝소리(는, 를)를 빠졌다고 하지 않게, 통째로 빠진 쪽은 2.5만큼 더 분명할 때만 */const d=z-prob(c.p,pre+suf,t0,t1)+2.5;if(d<m){m=d;h=''}const e=g[wi];if(m<e[0]){e[0]=m;e[1]=h;e[2]=0;e[3]=wj}}});return g.map((e,i)=>{const o=e[0]===99?[e[4]?1:-99,'']:e;if(o[0]>-99||o[2])o[6]=wk[i];return o})};
/* 읽는 길이 여럿인 말(3번: 세번|삼번)은 들은 글에 가장 가까운 쪽으로 재요 */
const pick=(C,W)=>{if(!W.some(w=>w.includes('|')))return W;const H=[...C.map(c=>c.t).join('').replace(/[^가-힣0-9A-Za-z]/g,'').toLowerCase()];return W.map(w=>{if(!w.includes('|'))return w;let b='',m=1e9;for(const v of w.split('|')){const S=[...v];let D=new Float32Array(H.length+1);S.forEach((c,i)=>{const N=new Float32Array(H.length+1);N[0]=i+1;for(let j=1;j<=H.length;j++)N[j]=Math.min(D[j-1]+sim(H[j-1],c),D[j]+.7,N[j-1]+.7);D=N});const d=Math.min(...D)/S.length;if(d<m-1e-6){m=d;b=v}}return b})};
return{init,soft,run,pick,vars,jm}})();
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
let KW=null,LW=.5,EV=8,TG=.1,CS=.8,ort,E,TK,CH,MU,SD;
async function load(o,g){ort=o;TK=g.tk.t;MU=g.tk.m;SD=g.tk.s;PRO.init(TK);CH=TK.map(t=>[...t.replace(/[^가-힣0-9A-Za-z]/g,'').toLowerCase()]);E=await o.InferenceSession.create(g.e,{executionProviders:['wasm'],graphOptimizationLevel:'all'})}
/* 미리 알려 준 낱말을 글자 나무로 만들어요 */
function graph(L){const R={ns:0,nx:new Map()};R.fail=R;for(const w of L){const q=[...w.replace(/[^가-힣0-9A-Za-z]/g,'').toLowerCase()];if(q.length<2)continue;let n=R;q.forEach((k,j)=>{let c=n.nx.get(k);if(!c){c={ns:n.ns+CS,end:0,nx:new Map()};n.nx.set(k,c)}if(j===q.length-1)c.end=1;n=c})}const Q=[...R.nx.values()];Q.forEach(c=>c.fail=R);while(Q.length){const c=Q.shift();for(const[k,n]of c.nx){let f=c.fail;while(f!==R&&!f.nx.has(k))f=f.fail;n.fail=f.nx.get(k)||R;Q.push(n)}}return R}
/* 낱말을 끝까지 들으면 점수를 지키고, 중간에 다른 말이면 돌려줘요. k: 지금 자리, d: 지킨 점수 */
function step(R,s,d,k){let c=s,g=s.end?s.ns:0;while(c!==R&&!c.nx.has(k)){if(g){d+=g;g=0;c=R;break}c=c.fail}const n=c.nx.get(k)||R;return[n,d]}
const la=(a,b)=>a===-Infinity?b:b===-Infinity?a:a>b?a+Math.log1p(Math.exp(b-a)):b+Math.log1p(Math.exp(a-b));
/* 크게 들린 곳과 작게 들린 곳을 고르게 맞춰요 */
function even(x){const h=1600,n=Math.ceil(x.length/h),R=[];for(let i=0;i<n;i++){let z=0,c=0;for(let k=i*h;k<Math.min(x.length,(i+1)*h);k++){z+=x[k]*x[k];c++}R.push(Math.sqrt(z/c))}const mx=Math.max(...R),L=R.map((_,i)=>{let m=0;for(let k=Math.max(0,i-EV);k<=Math.min(n-1,i+EV);k++)if(R[k]>m)m=R[k];return Math.max(m,mx*.08)}),G=L.map((_,i)=>{let a=0,c=0;for(let k=Math.max(0,i-3);k<=Math.min(n-1,i+3);k++){a+=Math.log(L[k]);c++}return TG/Math.exp(a/c)}),y=new Float32Array(x.length);
for(let i=0;i<x.length;i++){const f=i/h-.5,a=Math.max(0,Math.min(n-1,Math.floor(f))),b=Math.min(n-1,a+1),w=Math.max(0,Math.min(1,f-a)),v=x[i]*(G[a]*(1-w)+G[b]*w);y[i]=v>.99?.99:v<-.99?-.99:v}return y}
let KP=null;
/* 소리를 작게 넘겨주는 휴대폰도 있어서, 크기가 아니라 조용한 때보다 얼마나 커졌는지로 말소리를 가려요 */
const quiet=x=>{const R=[];for(let i=0;i+800<=x.length;i+=800){let z=0;for(let k=i;k<i+800;k++)z+=x[k]*x[k];R.push(Math.sqrt(z/800))}if(!R.length)return 1;R.sort((a,b)=>a-b);const f=R[Math.floor(R.length*.1)],p=R[Math.floor((R.length-1)*.95)];return p<.0002||p<.006&&p<f*2.2};
async function hear(x,words,beam=24){if(quiet(x))return{t:'',n:[],c:[]};const y=even(x);
const[f0,n0]=fbank(y);if(n0<20)return{t:'',n:[],c:[]};const[f,T]=lfr(f0,n0),i1=v=>new ort.Tensor('int32',Int32Array.from([v]),[1]);const r=await E.run({x:new ort.Tensor('float32',f,[1,T,560]),x_length:i1(T),language:i1(12),text_norm:i1(15)}),O=r[E.outputNames[0]],V=O.dims[2],Z=O.data,G=graph(words||[]);if(KP)KP.push({p:PRO.soft(Z,V,O.dims[1]),t:''});
let hy=[{y:[],pb:0,pn:-Infinity,s:G,d:0}];const sc=h=>h.v=la(h.pb,h.pn)+h.d+h.s.ns;
for(let t=4;t<O.dims[1];t++){const o=t*V;let m=-1e9;for(let k=0;k<V;k++)if(Z[o+k]>m)m=Z[o+k];let z=0;const c=[];for(let k=0;k<V;k++){const d=Z[o+k]-m;if(d>-16)z+=Math.exp(d);if(d>-9)c.push([k,d])}z=Math.log(z);c.sort((a,b)=>b[1]-a[1]);if(c.length>16)c.length=16;if(!c.some(x=>x[0]===0))c.push([0,Z[o]-m]);
const nh=new Map(),at=(y,s,d)=>{const k=y.join();let e=nh.get(k);if(!e)nh.set(k,e={y,pb:-Infinity,pn:-Infinity,s,d});return e};
for(const h of hy)for(const[k,q]of c){const p=q-z,l=h.y[h.y.length-1];if(k===0){const e=at(h.y,h.s,h.d);e.pb=la(e.pb,la(h.pb,h.pn)+p)}else{if(k===l){const e=at(h.y,h.s,h.d);e.pn=la(e.pn,h.pn+p)}const b=k===l?h.pb:la(h.pb,h.pn);if(b===-Infinity)continue;let s=h.s,d=h.d;for(const u of CH[k])[s,d]=step(G,s,d,u);const e=at(h.y.concat(k),s,d);e.pn=la(e.pn,b+p)}}
hy=[...nh.values()];hy.forEach(sc);hy.sort((a,b)=>b.v-a.v);if(hy.length>beam)hy.length=beam}
hy.forEach(h=>{h.v=la(h.pb,h.pn)+h.d+(h.s.end?h.s.ns:0);/* 대학교+학교, 습니다+습니처럼 겹쳐 들린 끝소리는 빼요 */h.k=h.y.map((k,i)=>[k,i]).filter(([k],i)=>{const c=TK[k];if(!i||c[0]==='▁'||!/^[가-힣]+$/.test(c))return true;const p=TK[h.y[i-1]].replace('▁','');return!(p.length>c.length&&(p.endsWith(c)||c.length>1&&p.includes(c)))});h.t=h.k.map(x=>TK[x[0]]).join('').replace(/▁/g,' ').trim().replace(/([가-힣])([가-힣]{2,4})\2(?=\s|$)/g,'$1$2')});
/* 글자가 같은 후보는 합치고, 한국어 문장으로 자연스러운 것을 골라요. 들은 소리 후보 안에서만 골라요 */
const Q=new Map();hy.sort((a,b)=>b.v-a.v).forEach(h=>{const k=h.t.replace(/\s/g,''),e=Q.get(k);if(!e)Q.set(k,h);else e.v=la(e.v,h.v)});let L=[...Q.values()];if(KP)KP[KP.length-1].t=L[0]?L[0].t:'';if(KW)try{L.forEach(h=>{h.v+=LW*KW.analyze(h.t).score})}catch(e){}L.sort((a,b)=>b.v-a.v);
const sp=t=>{if(!KW||!t)return t;try{const g=KW.space(t,true);return g.replace(/\s/g,'')===t.replace(/\s/g,'')?g:t}catch(e){return t}},H=L[0];return{t:sp(H.t),n:L.slice(1).filter(h=>h.t&&H.v-h.v<3.5).slice(0,3).map(h=>sp(h.t)),c:when(Z,V,O.dims[1],H),kw:!!KW}}
/* 낱글자가 들린 때(초)를 찾아요: 그 낱말만 다시 들려주려고 */
function when(Z,V,T,h){const y=h.y,L=y.length;if(!L)return[];const N=2*L+1,I=-1e30,B=[];let p=new Float64Array(N).fill(I),lz=t=>{let m=-1e9;for(let k=0;k<V;k++)if(Z[t*V+k]>m)m=Z[t*V+k];return m};const e=(t,s,m)=>Z[t*V+(s&1?y[s>>1]:0)]-m;for(let t=4;t<T;t++){const m=lz(t),q=new Float64Array(N).fill(I),b=new Uint8Array(N);for(let s=0;s<N;s++){let v=t===4?(s<2?0:I):p[s],w=0;if(t>4){if(s>0&&p[s-1]>v){v=p[s-1];w=1}if(s>1&&s&1&&y[s>>1]!==y[(s>>1)-1]&&p[s-2]>v){v=p[s-2];w=2}}q[s]=v+e(t,s,m);b[s]=w}B.push(b);p=q}
let s=p[N-1]>p[N-2]?N-1:N-2;const at=Array(L).fill(0);for(let t=B.length-1;t>=0;t--){if(s&1)at[s>>1]=t;s-=B[t][s]}const o=[];h.k.forEach(([k,i])=>{for(const c of TK[k].replace('▁',''))o.push([c,Math.round(at[i]*6)/100])});return o}
/* 잘게 자르면 앞뒤 소리를 잃어서, 다 들은 뒤 통째로 다시 들어요. 길면 7~13초 사이 가장 조용한 곳에서 나눠요 */
/* 아슬아슬한 말이 있는 토막은 목소리 높이를 조금 바꿔 두 번 더 듣고 셋을 함께 봐요. 시간이 오래 걸리는 휴대폰에서는 건너뛰어요 */
const rate=(x,r)=>{const n=Math.floor(x.length/r),y=new Float32Array(n),c=Math.min(1,1/r)*.95,H=10;for(let i=0;i<n;i++){const p=i*r,k=Math.floor(p);let s=0,w=0;for(let j=k-H+1;j<=k+H;j++){const d=p-j,v=Math.abs(d)<1e-7?c:Math.sin(Math.PI*d*c)/(Math.PI*d),h=v*(.5+.5*Math.cos(Math.PI*d/(H+1)));w+=h;s+=h*(j<0||j>=x.length?0:x[j])}y[i]=s/w}return y};
const judge=async(x,W,ms=6000)=>{const X=[],now=()=>Date.now(),t0=now();KP=[];try{let a=0;while(a<x.length){let b=x.length;if(b-a>14*16000){let m=1e9;for(let i=a+7*16000;i<a+13*16000;i+=800){let e=0;for(let k=i;k<i+1600;k++)e+=x[k]*x[k];if(e<m){m=e;b=i+800}}}const k=KP.length;await hear(x.slice(a,b),[]);if(KP.length>k)X.push(x.slice(a,b));a=b}if(!KP.length)return null;
const V=PRO.pick(KP,W),C0=KP,G=PRO.run(KP,V),one=(now()-t0)/X.length;G.forEach((e,i)=>{if(V[i]!==W[i])e[5]=V[i]});const C1=new Map();
for(const q of[.9,1.12]){const need=[...new Set(G.filter(e=>e[0]<.5&&e[6]!==undefined).map(e=>e[6]))].filter(k=>k>=0);if(!need.length)break;const C=C0.slice();let ok=0;for(const k of need){if(now()-t0+one*1.3>ms+one*X.length)break;KP=[];await hear(rate(X[k],q),[]);if(KP.length){C[k]=KP[0];ok=1}}if(!ok)break;C1.set(q,[C,new Set(need)])}
for(const[,[C,N]]of C1){PRO.run(C,V).forEach((e,i)=>{if(N.has(G[i][6]))(G[i].m=G[i].m||[]).push(e)})}
const lim=v=>Math.max(-15,Math.min(15,v));return G.map(e=>{if(!e.m)return e;const A=[e,...e.m],m=A.reduce((a,z)=>a+lim(z[0]),0)/A.length;if(m<=e[0])return e;const w=A.slice().sort((a,b)=>a[0]-b[0])[0],o=e.slice();o[0]=e[2]&&A.filter(z=>z[2]).length>1?e[0]:m;return o})}finally{KP=null}};
return{load,hear,judge,quiet,rate,kiwi:k=>{KW=k},set:(a,b,c)=>{EV=a;TG=b;CS=c}}})();
if(typeof module!=='undefined'){module.exports=EAR;EAR.PRO=PRO}
if(typeof importScripts==='function'){let Q=Promise.resolve(),ok=0;onmessage=({data:m})=>{Q=Q.then(async()=>{try{if(m.k==='load'){importScripts('ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=m.wasmBinary;await EAR.load(ort,m);ok=1;postMessage({k:'ready'})}else if(m.k==='kiwi'){const{KiwiBuilder}=await import('./kiwi/kiwi-builder.js'),u=URL.createObjectURL(new Blob([m.wasm],{type:'application/wasm'})),b=await KiwiBuilder.create(u);EAR.kiwi(await b.build({modelFiles:m.f,modelType:'cong',loadMultiDict:false}));URL.revokeObjectURL(u);postMessage({k:'kiwi'})}else if(m.k==='judge')postMessage({k:'judge',id:m.id,g:ok?await EAR.judge(m.x,m.w,m.b):null});else if(m.k==='hear'){const t0=performance.now(),r=ok?await EAR.hear(m.x,m.w):{t:'',n:[]};postMessage({k:'text',id:m.id,t:r.t,n:r.n,c:r.c||[],kw:r.kw,ms:performance.now()-t0,s:m.x.length/16000})}}catch(e){postMessage({k:'err',id:m.id,on:m.k,e:String(e&&e.message||e).slice(0,200)})}})}}

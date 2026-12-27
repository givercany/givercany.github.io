// 매주 자료(weekly.js) 검사기. 하나라도 틀리면 올리지 않아요.
// 쓰는 법: node check.mjs 새파일 [지금파일]
import fs from 'fs';import vm from 'vm';
const load=p=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(p,'utf8'),c,{timeout:1000});return JSON.parse(JSON.stringify(c.window.WK))};
const E=[],bad=(c,m)=>{if(c)E.push(m)};let W,O=null;
try{W=load(process.argv[2])}catch(e){console.log('파일을 읽을 수 없어요: '+e.message);process.exit(1)}
try{if(process.argv[3])O=load(process.argv[3])}catch(e){}
const MOVE=['breath','neck','feet','tall','look','up','bow','say','pick','think','ask','clock'],GO=['fill','voice','body','boss','quick','order','quiz','mind','draw','press','mock'];
const NO=[/%|퍼센트/,/연구|논문|통계|실험/,/합격률|보장|무조건|100점/,/안정화|해방/,/https?:|www\./,/[<>{}`]/,/[A-Za-z]{3,}/,/공황|장애|치료|처방|약을|우울/,/것 같습니다|수도 있습니다/,/포기하지|노력하면/];
const txt=(t,n,w)=>{bad(typeof t!=='string'||t.trim().length<2,w+': 글이 비었어요');if(typeof t!=='string')return;bad(t.length>n,`${w}: ${t.length}자예요. ${n}자까지만 돼요 → ${t}`);NO.forEach(r=>bad(r.test(t),`${w}: 쓰면 안 되는 말이 있어요 ${r} → ${t}`))};
bad(W.v!==1,'v는 1이어야 해요');bad(!/^\d{4}-\d\d-\d\d$/.test(W.d||''),'날짜 모양이 틀려요');bad(O&&W.d<O.d,'날짜가 지난번보다 앞이에요');
bad(!Array.isArray(W.worry)||W.worry.length<6||W.worry.length>12,'고민은 6~12개여야 해요');
const K=(W.worry||[]).map(x=>x.k);bad(new Set(K).size!==K.length,'같은 이름의 고민이 있어요');
(W.worry||[]).forEach(x=>{const w='고민 '+x.k;bad(!/^[a-z]{2,10}$/.test(x.k||''),w+': 이름은 소문자 2~10자');txt(x.t,18,w+' 제목');txt(x.w,110,w+' 까닭');bad((String(x.w).match(/[.?!]/g)||[]).length>3,w+': 까닭은 두세 문장까지');bad(!GO.includes(x.go),w+': 이어질 연습이 없어요 '+x.go);txt(x.gl,16,w+' 단추');
bad(!Array.isArray(x.s)||x.s.length!==3,w+': 따라 하기는 꼭 세 칸');(x.s||[]).forEach((s,i)=>{const q=`${w} ${i+1}칸`;bad(!MOVE.includes(s.m),q+': 없는 동작 '+s.m);txt(s.t,46,q);
if(['say','pick','think','ask','clock'].includes(s.m)){bad(!Array.isArray(s.p)||!s.p.length||s.p.length>3,q+': 그림에 넣을 글(p)이 1~3줄 있어야 해요')}(s.p||[]).forEach(z=>txt(z,16,q+' 그림 글'));
bad(s.m==='pick'&&!(s.i>=0&&s.i<s.p.length),q+': 고를 번호(i)가 틀려요');bad(s.m==='breath'&&!/4초/.test(s.t)&&!/숨/.test(s.t),q+': 숨 동작인데 글에 숨이 없어요');bad(s.m==='say'&&!/말/.test(s.t)&&!/받아/.test(s.t),q+': 말하는 동작인데 글에 말하기가 없어요');bad(s.m==='breath'&&/\d초/.test(s.t)&&!(/4초/.test(s.t)&&/6초/.test(s.t)),q+': 숨은 4초 들이마시고 6초 내쉬기만 써요')})});
(W.quiz||[]).forEach((q,i)=>{const w=`문제 ${i+1}`;bad(!Array.isArray(q)||q.length!==7,w+': [질문, 좋은 답, 아쉬운 답, 까닭, 한 줄 더, 면접관의 걱정, 면접관이 얻고 싶은 것]');(Array.isArray(q)?q:[]).forEach((z,j)=>txt(z,[40,80,80,40,80,26,24][j],w));if(Array.isArray(q)&&q.length===7){bad(!/까$/.test(q[5]||''),w+': 걱정은 “~지 않을까”처럼 까로 끝내요(물음표는 빼요) → '+q[5]);bad(!/(사람|학생|선생님)$/.test(q[6]||''),w+': 얻고 싶은 것은 사람, 학생, 선생님으로 끝내요 → '+q[6])}});
bad((W.quiz||[]).length>40,'문제는 40개까지');['univ','job'].forEach(t=>{const a=(W.ask||{})[t]||[];bad(a.length>20,t+' 질문은 20개까지');a.forEach(z=>txt(z,60,t+' 질문'));bad(new Set(a).size!==a.length,t+' 같은 질문이 있어요')});
bad(!Array.isArray(W.n)||W.n.some(k=>!K.includes(k)),'n에는 이번 주에 새로 넣거나 고친 고민 이름만');
if(O){const o=O.worry.map(x=>x.k);o.filter(k=>!K.includes(k)).forEach(k=>bad(true,`고민 ${k}이 사라졌어요. 쓰는 학생이 있어서 지우면 안 돼요`));const ch=W.worry.filter(x=>{const y=O.worry.find(z=>z.k===x.k);return !y||JSON.stringify(y)!==JSON.stringify(x)}).map(x=>x.k);bad(ch.length>3,`한 주에 3개까지만 바꿔요 (${ch})`);bad(ch.some(k=>!W.n.includes(k)),`바꾼 고민은 n에 적어요 (${ch})`);bad((W.quiz||[]).length-(O.quiz||[]).length>4,'문제는 한 주에 4개까지만 더해요');console.log('바뀐 고민:',ch.join(', ')||'없음','· 문제',(O.quiz||[]).length,'→',(W.quiz||[]).length)}
if(E.length){console.log(`틀린 것 ${E.length}개`);E.forEach(x=>console.log('-',x));process.exit(1)}console.log(`통과 · 고민 ${K.length}개, 문제 ${(W.quiz||[]).length}개, 질문 ${((W.ask||{}).univ||[]).length+((W.ask||{}).job||[]).length}개`);

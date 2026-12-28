/* Extracted, unmodified, from the 'Next step' Claude artifact dashboard (英语口语 tab), version 1798470108-d387.
   Reference only: it depends on the Claude artifact runtime (claude.use('dictation'|'sample'|'tts'|'db')) and on helpers defined elsewhere in that page (h, S, save, del, toast, render, openForm, dayOf, setDay, today, num, pad, weekStart). */
const SPQ=['Tell me about yourself.','Why are you making this career move, and why should we believe you can do the job?','Why credit investing, and why now?','Walk me through your most relevant experience.','Pitch me an investment idea in 90 seconds.','What is your view on private credit today?','Summarize a deal or credit you know well: the thesis, the key risk, and your conclusion.','Why our firm, and why this team?','Tell me about a time you disagreed with someone senior.','What is your biggest weakness, and what are you doing about it?','What do you most want to learn from me in this conversation?'];
const PROQ=['Is now a good time to lend to private credit borrowers, or should investors wait?','Should a credit fund lend to a company that was just downgraded to single-B?','Would you buy a five-year bond from a Chinese LGFV at current spreads?','Is the rapid growth of private credit a systemic risk?','The spread on this deal looks attractive, but the covenants are weak. Do you invest?','Is asset-based finance more attractive than direct lending today?','Should an investor take royalty exposure to a single drug?','Over the next twelve months, would you rather own investment-grade or high-yield credit?','Your PM wants to add to a position you think is deteriorating. What do you tell them?','A colleague says a downgrade is already priced in. Do you agree?'];
const SPM=[['free','自由回答'],['acq','ACQ · 结论先行'],['pro','PRO · 表达立场']];
const FW={acq:{name:'ACQ',when:'回答问题时用:面试、networking、被问到「为什么」',steps:[['A','Answer','第一句直接给出结论'],['C','Context','只补充支撑结论的必要背景'],['Q','Question','收尾确认对方要不要更多细节(面试里可以省略)']],ex:['Why did you leave Wellington to pursue an MBA?','A: I wanted to move closer to investment decision-making.','C: Wellington gave me a strong understanding of asset management. Over time, I realized how much I missed the analytical and decision-making responsibilities I had in credit underwriting. That is what brought me to MIT Sloan.','Q: I’d be happy to share more about how I’m making that transition.'],rule:'Give the answer first. Earn the right to elaborate.'},
  pro:{name:'PRO',when:'表达观点时用:投资判断、讨论分歧、被问「你怎么看」',steps:[['P','Position','明确说出你的立场,不说 it depends'],['R','Reason','一到两个具体依据:数字、机制、风险'],['O','Open','邀请挑战,但不收回立场']],ex:['Investment committee: do we do this deal?','P: I’d recommend passing on this deal for now.','R: The current spread doesn’t adequately compensate us for the refinancing risk.','O: I’d be interested to hear if anyone sees a stronger downside protection that I may have missed.'],rule:'You can be assertive and open-minded at the same time.'}};
const OPENERS=['Let me take a moment to organize my thoughts.','My initial take is…','There are two things I’d highlight.','The short answer is…'];
const PRINC=[['Pause before you speak.','开口前,先停顿。'],['Lead with your answer.','先说结论。'],['Share your judgment, not your entire thought process.','传递判断,省略不必要的思考过程。'],['Have a point of view. Stay open to challenge.','有观点,也愿意接受挑战。'],['Use your voice intentionally.','有意识地运用声音。']];
const FILL=[['well',/(^|[.!?,]\s*)well\b/gi],['I think',/\bI think\b/gi],['maybe',/\bmaybe\b/gi],['I guess',/\bI guess\b/gi],['it depends',/\bit (really )?depends\b/gi],['kind of',/\bkind of\b/gi],['sort of',/\bsort of\b/gi],['you know',/\byou know\b/gi],['basically',/\bbasically\b/gi],['actually',/\bactually\b/gi],['um / uh',/\b(um+|uh+|erm)\b/gi],['I mean',/\bI mean\b/gi]];
const HEDGE=[['fine with either',/\bfine with (either|anything)\b/gi],['open to anything',/\bopen to anything\b/gi],['whatever works',/\bwhatever works\b/gi],['that makes sense',/\bthat makes sense\b/gi],['probably',/\bprobably\b/gi],['might',/\bmight\b/gi],['perhaps',/\bperhaps\b/gi],['on the other hand',/\bon the other hand\b/gi]];
const fillCount=(t,list)=>list.map(([l,re])=>[l,(String(t||'').match(re)||[]).length]).filter(x=>x[1]);
const spPool=m=>m==='pro'?PROQ:SPQ;
let dict=null,sample=null,tts=null;
const sp={state:'idle',topic:SPQ[0],custom:'',cur:'',text:'',partial:'',t0:0,secs:0,timer:0,id:null,ts:'',fb:'',fbState:'',mic:'',listen:false,cl:90,lim:(()=>{try{const v=+localStorage.getItem('spLim');return[60,90,120,180].includes(v)?v:90}catch(_){return 90}})(),mode:(()=>{try{const v=localStorage.getItem('spMode');return['free','acq','pro'].includes(v)?v:'free'}catch(_){return'free'}})(),pz:(()=>{try{return localStorage.getItem('spPause')!=='0'}catch(_){return true}})(),curMode:'free',thinkEnd:0};
const SPL=[[60,'60 秒'],[90,'90 秒'],[120,'2 分钟'],[180,'3 分钟']];
const spLimTxt=s=>(SPL.find(x=>x[0]===s)||[0,s+' 秒'])[1];
const spLimEn=s=>s>=120?(s/60)+' minutes':s+' seconds';
const spClock=s=>Math.floor(s/60)+':'+pad(s%60);
const spTopic=()=>sp.custom.trim()||sp.topic;
const spWords=t=>(String(t||'').trim().match(/\S+/g)||[]).length;
const spPace=(w,s)=>s?Math.round(w/s*60):0;
function spLive(){const e=$('#splive');if(!e)return;if(!sp.text&&!sp.partial){e.replaceChildren(h('i',{text:'开始讲吧,文字会出现在这里…'}));return}e.replaceChildren(sp.text,sp.partial?h('i',{text:(sp.text?' ':'')+sp.partial}):'')}
function spTick(){const left=Math.max(0,sp.cl-Math.floor((Date.now()-sp.t0)/1000));const e=$('#spleft');if(e)e.textContent=spClock(left);if(left<=0)spStop()}
function spStart(){if(sp.state==='rec'||sp.state==='think')return;
  if(sp.pz){Object.assign(sp,{state:'think',cur:spTopic(),curMode:sp.mode,thinkEnd:Date.now()+3000});clearInterval(sp.timer);
    sp.timer=setInterval(()=>{const left=Math.ceil((sp.thinkEnd-Date.now())/1000);const e=$('#spthink');if(e)e.textContent=String(Math.max(0,left));if(left<=0){clearInterval(sp.timer);sp.state='idle';spGo()}},200);render();return}
  spGo()}
function spThinkCancel(){clearInterval(sp.timer);sp.state='idle';render()}
function spMode(v){const mine=S.qbank.map(x=>String(x.q||''));sp.mode=v;sp.custom='';try{localStorage.setItem('spMode',v)}catch(_){}
  if(!mine.includes(sp.topic)&&!spPool(v).includes(sp.topic))sp.topic=spPool(v)[0];
  if(v!=='free'&&sp.lim>90){sp.lim=60;try{localStorage.setItem('spLim','60')}catch(_){}}render()}
function spGo(){
  Object.assign(sp,{state:'rec',cl:sp.lim,cur:spTopic(),curMode:sp.mode,text:'',partial:'',t0:Date.now(),secs:0,id:null,ts:new Date().toISOString(),fb:'',fbState:'',mic:dict?'on':'none',listen:!!dict});
  if(dict)dict.start().catch(e=>{sp.mic=e&&e.code==='not_granted'?'denied':'fail';sp.listen=false;if(sp.state==='rec')render()});
  clearInterval(sp.timer);sp.timer=setInterval(spTick,250);render()}
async function spStop(){if(sp.state!=='rec')return;clearInterval(sp.timer);
  sp.secs=Math.max(1,Math.min(sp.cl,Math.round((Date.now()-sp.t0)/1000)));const ta=$('#sptext');if(ta)sp.text=ta.value;sp.state='done';render();
  if(dict&&sp.listen){try{await dict.stop()}catch(_){}}
  sp.listen=false;if(sp.partial){sp.text+=(sp.text?' ':'')+sp.partial;sp.partial=''}
  render();if(sp.text.trim())spSave(true)}
async function spSave(first){
  try{sp.id=await save('speaks',sp.id,{date:today(),ts:sp.ts,topic:sp.cur,mode:sp.curMode,lim:sp.cl,text:sp.text.trim(),secs:sp.secs,words:spWords(sp.text),feedback:sp.fb||undefined});
    if(first){if(!dayOf(today()).en)await setDay(today(),{en:true});toast('已保存这次练习,今天的「练英语」已打卡。')}}catch(_){}}
function spFwPrompt(text){const acq=sp.curMode==='acq',lim=spLimEn(sp.cl),max=Math.round(sp.cl*2.1);
  const head='You are an English speaking and executive-presence coach for a finance professional (native Mandarin speaker, MBA, credit and fixed-income background) preparing for interviews and networking in the US and Hong Kong. She is practicing the '+(acq?'ACQ framework (Answer first, then only the necessary Context, then optionally a closing Question that checks whether the listener wants more detail)':'PRO framework (state a clear Position, give specific Reasons, then stay Open by inviting challenge without retreating from the position)')+'. She was told to pause, form a view, then speak, and not to think out loud. Below are the question and a speech-to-text transcript of her answer, up to '+lim+'. The transcript may contain recognition errors and missing punctuation: ignore obvious transcription glitches.\n\nQuestion: '+sp.cur+'\nDuration: '+sp.secs+' seconds, about '+spWords(text)+' words.\nTranscript:\n\x22\x22\x22\n'+text+'\n\x22\x22\x22\n\nGive feedback in Simplified Chinese, as plain text with no Markdown symbols, in exactly these five numbered parts:\n';
  const p1=acq?'1. ACQ 检查: three lines. A: quote her first sentence and say whether it directly answers the question (是, 部分 or 否) and why. C: was the context necessary and concise? Name what to cut. Q: did she close with a check-in or next step? Note this step is optional in interviews.\n2. 边想边说: list the filler words, hedges and self-corrections in the transcript (for example well, I think, maybe, it depends, kind of) with counts, and point to where she seemed to be thinking out loud instead of stating a judgment. If there are none, say so.\n'
    :'1. PRO 检查: three lines. P: quote the sentence that states her position and say whether it is clear and committed (是, 部分 or 否). R: are her reasons specific, with numbers, mechanisms or risks, or generic? O: does she invite challenge without retreating from her position?\n2. 是否太随和: list hedging or overly agreeable phrases in the transcript (for example maybe, it depends, probably, that makes sense, I am open to anything) with counts, and say where her position softened. If there are none, say so.\n';
  const p4='3. 最值得改的三处: three items, each as the original English phrase, an arrow, a more natural English phrasing, then a short reason in Chinese. Focus on word choice, grammar and unnatural phrasing, not accent.\n4. 改写版: an improved English version she could say in '+lim+' (at most '+max+' words), written as one plain paragraph with no labels, following '+(acq?'Answer, then Context, then an optional closing Question':'Position, then Reason, then Open')+', keeping her facts and '+(acq?'':'her position, unless she never took one, in which case take the position her reasons best support, and ')+'inventing nothing.\n5. 下次只练一件事: one sentence.\nBe direct and specific. No generic praise.';
  return head+p1+p4}
async function spFeedback(){
  if(!sample||sp.fbState==='run')return;const text=sp.text.trim();if(!text){toast('还没有内容可以点评。');return}
  sp.fbState='run';sp.fb='';render();
  const prompt=sp.curMode==='acq'||sp.curMode==='pro'?spFwPrompt(text):'You are an English speaking coach for a finance professional (native Mandarin speaker, MBA, credit and fixed-income background) preparing for job-search conversations in the US. She just gave a spoken answer of up to '+spLimEn(sp.cl)+'. Below are the question and a speech-to-text transcript. The transcript may contain recognition errors and missing punctuation: ignore obvious transcription glitches.\n\nQuestion: '+sp.cur+'\nDuration: '+sp.secs+' seconds, about '+spWords(text)+' words.\nTranscript:\n"""\n'+text+'\n"""\n\nGive feedback in Simplified Chinese, as plain text with no Markdown symbols, in exactly these five numbered parts:\n1. 结论先行: did the first sentence state the conclusion? Answer 是, 部分 or 否, then one sentence why.\n2. 结构: two or three sentences on the structure and what was missing or unnecessary.\n3. 最值得改的三处: three items, each as the original English phrase, an arrow, a more natural English phrasing, then a short reason in Chinese. Focus on word choice, grammar and unnatural phrasing, not accent.\n4. 改写版: an improved English version she could say in '+spLimEn(sp.cl)+' (at most '+Math.round(sp.cl*2.1)+' words), conclusion first, keeping her facts and inventing none.\n5. 下次只练一件事: one sentence.\nBe direct and specific. No generic praise.';
  try{const r=await sample(prompt,{cache:false,onText:({text})=>{sp.fb=text;const e=$('#spfb');if(e)e.textContent=text}});sp.fb=r&&r.text?r.text:sp.fb;sp.fbState='ok';render();await spSave(false)}
  catch(e){const c=e&&e.code;sp.fbState='err';if(c==='not_granted')sample=null;toast(c==='rate_limited'?'点评用得太频繁了,过一会儿再试。':c==='not_granted'?'这个页面没有被允许请 Claude 点评。':'没有拿到点评,请再点一次。',6000);render()}}
/* ---------- shadowing: read the rewrite aloud ---------- */
const sh={on:false,key:'',idx:-1,rate:0.85,tok:0,wt:0,wr:null,voice:(()=>{try{return localStorage.getItem('shVoice')||''}catch(_){return''}})()};
const WS=typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined'?speechSynthesis:null;
const WSBAD=/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Grandma|Grandpa|Rocko|Eddy|Flo|Reed|Sandy|Shelley/i;
let wsVoices=[];function wsLoad(){try{wsVoices=WS.getVoices().filter(v=>/^en[-_]US/i.test(v.lang)&&!WSBAD.test(v.name))}catch(_){wsVoices=[]}}
if(WS){wsLoad();try{WS.addEventListener('voiceschanged',()=>{wsLoad();schedule()})}catch(_){}}
const canSay=()=>!!tts;
function shVoices(){const a=[];if(tts)for(const v of['buttery','airy','glassy','rounded'])a.push(['c:'+v,'Claude · '+v]);return a}
function shCur(){const a=shVoices();if(a.some(x=>x[0]===sh.voice))return sh.voice;return a[0]?a[0][0]:''}
function sayOne(text){const v=shCur();
  if(false)return new Promise((res,rej)=>{const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=sh.rate;const vo=wsVoices.find(x=>x.name===v.slice(2));if(vo)u.voice=vo;u.onend=()=>res();u.onerror=e=>rej({code:e&&(e.error==='interrupted'||e.error==='canceled')?'stopped':'ws_error'});WS.speak(u)});
  if(tts)return tts.speak(text,v.startsWith('c:')?{language:'en',rate:sh.rate,voice:v.slice(2)}:{language:'en',rate:sh.rate});
  return Promise.reject({code:'ws_error'})}
const spRewrite=fb=>{const m=String(fb||'').match(/(?:^|\n)\s*4\s*[.、．]\s*改写版\s*[::]?\s*([\s\S]*?)(?:\n\s*5\s*[.、．]|$)/);return m?m[1].trim():''};
const spSents=t=>(String(t||'').replace(/\s+/g,' ').match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g)||[]).map(s=>s.trim()).filter(s=>/[A-Za-z]/.test(s));
function shMark(i){document.querySelectorAll('.shs').forEach(e=>e.classList.toggle('on',e.dataset.k===sh.key&&+e.dataset.i===i))}
function shStop(){sh.tok++;sh.ci=null;clearTimeout(sh.wt);if(sh.wr){sh.wr();sh.wr=null}if(sh.on){try{if(tts)tts.stop()}catch(_){}try{if(WS)WS.cancel()}catch(_){}}sh.on=false;sh.idx=-1;schedule()}
async function shPlay(key,sents,mode,from){if(!canSay()||!sents.length)return;if(sh.on)shStop();const tok=++sh.tok;sh.on=true;sh.key=key;schedule();
  const alive=()=>tok===sh.tok;const say1=async i=>{sh.idx=i;shMark(i);await sayOne(sents[i])};
  try{if(mode==='one')await say1(from);
    else for(let i=from;i<sents.length&&alive();i++){await say1(i);if(mode==='shadow'&&alive())await new Promise(r=>{sh.wr=r;sh.wt=setTimeout(r,Math.round((spWords(sents[i])*0.5/sh.rate+1.5)*1000))})}}
  catch(e){if(alive()){const c=e&&e.code;if(c==='not_granted'){tts=null;schedule()}else if(c==='busy')toast('正在听写,先结束再播放。');else if(c==='rate_limited')toast('播放太频繁,稍后再试。');else if(c!=='viewer_stopped'&&c!=='stopped')toast('朗读没有成功,请再试一次。')}}
  if(alive()){sh.on=false;sh.idx=-1;schedule()}}
function shBox(key,text,title,extra){title=title||'跟读改写版';const hid=!!shHide[key];const show=(x,i)=>hid&&!shHide[key+':'+i]?x.split(' ').slice(0,3).join(' ')+' …':x;const reveal=i=>{if(hid){shHide[key+':'+i]=!shHide[key+':'+i];schedule()}};const s=spSents(text);if(!s.length)return null;const playing=sh.on&&sh.key===key;
  if(!canSay())return h('div',{class:'shbox'},h('div',{class:'hd'},h('strong',{text:title}),h('div',{class:'ctl'},extra)),h('p',{class:'note',text:'这个窗口用不了朗读。在 Claude 桌面版主窗口(对话旁边)或 Chrome 里打开看板就能听;现在可以先照着下面逐句大声读。'}),h('ol',{class:'shl'},s.map((x,i)=>h('li',{style:'padding:3px 6px;cursor:pointer',onclick:()=>reveal(i)},show(x,i)))));
  const rate=h('select',{class:'inl','aria-label':'语速',onchange:e=>{sh.rate=+e.target.value;if(tts&&tts.setRate){try{tts.setRate(sh.rate)}catch(_){}}}},[[0.75,'慢'],[0.85,'稍慢'],[1,'正常']].map(([v,l])=>{const o=h('option',{value:String(v),text:l+' '+v+'×'});if(v===sh.rate)o.selected=true;return o}));
  return h('div',{class:'shbox'},h('div',{class:'hd'},h('strong',{text:title}),h('div',{class:'ctl'},extra,h('select',{class:'inl','aria-label':'声音',title:'换一个声音后,点任意一句试听',onchange:e=>{sh.voice=e.target.value;try{localStorage.setItem('shVoice',sh.voice)}catch(_){}}},shVoices().map(([v,l])=>{const o=h('option',{value:v,text:l});if(v===shCur())o.selected=true;return o})),rate,
      playing?h('button',{class:'btn sm pri',type:'button',text:'停止',onclick:shStop}):[h('button',{class:'btn sm pri',type:'button',text:'逐句跟读',onclick:()=>shPlay(key,s,'shadow',0)}),h('button',{class:'btn sm',type:'button',text:'听全文',onclick:()=>shPlay(key,s,'all',0)})])),
    h('p',{class:'note',text:'逐句跟读:每读完一句会停一下,你跟着大声说一遍,再自动读下一句。点任意一句可以单独再听。'}),
    h('ol',{class:'shl'},s.map((x,i)=>h('li',{class:'shs','data-k':key,'data-i':String(i),onclick:()=>{reveal(i);shPlay(key,s,'one',i)}},show(x,i)))))}
/* ---------- standard answers ---------- */
const shHide={};
const ansId=q=>{let x=5381;for(const c of String(q||''))x=((x*33)^c.charCodeAt(0))>>>0;return'a'+x.toString(36)};
const ansOf=q=>S.answers.find(a=>a.id===ansId(q));
function editAns(q,text){if(!q){toast('这次练习没有题目,存不了。');return}const a=ansOf(q);
  openForm('标准答案 · '+q,[['text','标准答案:可以在这里随意改写、删减或全部重写,保存的就是你改完的版本','big']],{text:text!=null?text:(a&&a.text)||''},async v=>{if(!v.text){toast('答案是空的,没有保存。');throw new Error('x')}
    await save('answers',ansId(q),{...(a||{}),q,text:v.text,ts:new Date().toISOString()});toast(a?'已更新这道题的标准答案。':'已存为这道题的标准答案。')},a?()=>del('answers',a.id):null)}
function stdBoxOld(q){const a=ansOf(q);if(!a)return h('div',{class:'acts',style:'align-items:center'},h('span',{class:'note',text:'这道题还没有标准答案。可以自己写一份,也可以练完后把 Claude 的改写版改一改再存。'}),h('button',{class:'btn sm',type:'button',text:'自己写一份标准答案',onclick:()=>editAns(q,'')}));
  const key='std'+a.id,hid=!!shHide[key];
  return shBox(key,a.text,'我的标准答案',[h('button',{class:'btn sm',type:'button',text:hid?'显示全文':'遮住练背',onclick:()=>{shHide[key]=!hid;for(const k of Object.keys(shHide))if(k.startsWith(key+':'))delete shHide[k];render()}}),h('button',{class:'btn sm',type:'button',text:'修改',onclick:()=>editAns(q)})])}
function ansList(){const a=S.answers.slice().sort((x,y)=>String(y.ts||'').localeCompare(String(x.ts||'')));if(!a.length)return null;
  return h('section',{class:'card sp'},h('div',{class:'hd'},h('h2',{text:'我的标准答案'}),h('span',{class:'note',text:a.length+' 道题'})),
    h('div',null,a.map(x=>h('details',{class:'sph'},h('summary',null,h('strong',{text:String(x.q||'')})),h('div',{class:'sub',text:String(x.text||'')}),
      h('div',{class:'acts'},h('button',{class:'btn sm pri',type:'button',text:'练这道题',onclick:()=>{if(sp.state==='rec')return;if(sh.on)shStop();sp.state='idle';sp.custom=String(x.q||'');try{window.scrollTo({top:0,behavior:'smooth'})}catch(_){}render()}}),
        h('button',{class:'btn sm',type:'button',text:'修改',onclick:()=>editAns(String(x.q||''))}))))))}
async function addQ(){const q=sp.custom.trim();if(!q){toast('先在「或者自己写题目」里写一道题。');return}
  if(S.qbank.some(x=>x.q===q)||SPQ.includes(q)||PROQ.includes(q)){toast('问题库里已经有这道题了。');return}
  try{await save('qbank',null,{q,ord:Date.now()});sp.topic=q;sp.custom='';toast('已加入「我的问题」。');render()}catch(_){}}
async function delQ(q){const x=S.qbank.find(y=>y.q===q);if(!x)return;await del('qbank',x.id);sp.topic=SPQ[0];toast('已从问题库删掉。这道题存过的标准答案和练习记录都还在。',6000);render()}
/* ---------- chunked standard answers ---------- */
const chBusy={};
const txtHash=t=>ansId('t:'+String(t||''));
const plainWords=t=>(String(t||'').replace(/\/+/g,' ').toLowerCase().match(/[a-z0-9]+/g)||[]).join(' ');
function chParse(chunked){return spSents(chunked).map(s=>{const out=[];let cur='';for(const p of s.split(/(\/\/|\/)/)){if(p==='/'||p==='//'){if(cur.trim())out.push({t:cur.trim(),b:p});cur=''}else cur+=p}if(cur.trim())out.push({t:cur.trim(),b:''});return out}).filter(x=>x.length)}
function chMark(i,j){document.querySelectorAll('.chc').forEach(e=>e.classList.toggle('on',e.dataset.k===sh.key&&+e.dataset.i===i&&(j<0||+e.dataset.j===j)))}
async function chPlay(key,S2,mode,from){if(!canSay()||!S2.length)return;if(sh.on)shStop();const tok=++sh.tok;sh.on=true;sh.key=key;schedule();
  const alive=()=>tok===sh.tok;const wait=ms=>new Promise(r=>{sh.wr=r;sh.wt=setTimeout(r,ms)});const gap=t=>Math.round((spWords(t)*0.5/sh.rate+1)*1000);
  try{const end=mode==='one'?from+1:S2.length;
    for(let i=from;i<end&&alive();i++){const cs=S2[i];
      if(mode==='chunk'){for(let j=0;j<cs.length&&alive();j++){sh.ci=[i,j];chMark(i,j);await sayOne(cs[j].t);if(alive())await wait(gap(cs[j].t))}}
      else{sh.ci=[i,-1];chMark(i,-1);const t=cs.map(c=>c.t).join(' ');await sayOne(t);if(mode==='sent'&&alive())await wait(gap(t)+500)}}}
  catch(e){if(alive()){const c=e&&e.code;if(c==='not_granted'){tts=null;schedule()}else if(c==='busy')toast('正在听写,先结束再播放。');else if(c==='rate_limited')toast('播放太频繁,稍后再试。');else if(c!=='viewer_stopped'&&c!=='stopped')toast('朗读没有成功,请再试一次。')}}
  if(alive()){sh.on=false;sh.ci=null;schedule()}}
function shSels(){return[h('select',{class:'inl','aria-label':'声音',onchange:e=>{sh.voice=e.target.value;try{localStorage.setItem('shVoice',sh.voice)}catch(_){}}},shVoices().map(([v,l])=>{const o=h('option',{value:v,text:l});if(v===shCur())o.selected=true;return o})),
  h('select',{class:'inl','aria-label':'语速',onchange:e=>{sh.rate=+e.target.value;if(tts&&tts.setRate){try{tts.setRate(sh.rate)}catch(_){}}}},[[0.75,'慢'],[0.85,'稍慢'],[1,'正常']].map(([v,l])=>{const o=h('option',{value:String(v),text:l+' '+v+'×'});if(v===sh.rate)o.selected=true;return o}))]}
async function chGen(a){if(!sample){toast('这里用不了 Claude,不能自动断句。可以点「改断句/要点」自己标。',6000);return}
  if(chBusy[a.id])return;chBusy[a.id]=true;render();
  const prompt='You are an English pronunciation and public-speaking coach for a native Mandarin speaker preparing for finance job interviews in the US. Below is her standard answer, which she will memorize and say aloud.\n\n1. Insert pause marks for spoken delivery: put " / " between thought groups (natural sense groups, usually 3 to 7 words, where a fluent American speaker would briefly pause) and " // " for a longer pause where a point ends or the idea shifts. Do not add, remove, reorder or change any word or punctuation; only insert the marks. Not every comma needs a mark; avoid one-word chunks.\n2. List 3 to 6 key points in the order they appear, each a short English cue phrase of at most 8 words, so she can recall the structure without the full text.\n\nAnswer:\n"""\n'+a.text+'\n"""\n\nReturn only a JSON object: {"chunked": "the full answer with marks", "keys": ["...", "..."]}';
  try{const r=await sample.json(prompt,{modelTier:'default'});const ch=r&&typeof r.chunked==='string'?r.chunked.trim():'';const keys=Array.isArray(r&&r.keys)?r.keys.filter(x=>typeof x==='string'&&x.trim()).slice(0,8):[];
    if(!ch||plainWords(ch)!==plainWords(a.text))toast('Claude 的断句改动了原文的词,没有保存。请再点一次。',6000);
    else{await save('answers',a.id,{...a,chunked:ch,keys,chFor:txtHash(a.text)});toast('已生成断句和要点。')}}
  catch(e){const c=e&&e.code;toast(c==='rate_limited'?'请求太频繁,过一会儿再试。':c==='not_granted'?'页面没有被允许请 Claude 帮忙。':'没有生成成功,请再试一次。')}
  chBusy[a.id]=false;render()}
function chEdit(a){openForm('断句和要点',[['chunked','断句版:用 / 表示短停顿,// 表示长停顿。只加符号,不要改词','big'],['keys','要点:每行一条','area']],{chunked:a.chunked||a.text,keys:(a.keys||[]).join('\n')},async v=>{const ch=(v.chunked||'').trim();
  if(ch&&plainWords(ch)!==plainWords(a.text)){toast('断句版里的词和标准答案不一样了。要改词,请先点「修改答案」。',7000);throw new Error('x')}
  await save('answers',a.id,{...a,chunked:ch||undefined,keys:String(v.keys||'').split('\n').map(x=>x.trim()).filter(Boolean),chFor:txtHash(a.text)});toast('已保存。')})}
function stdBox(q){const a=ansOf(q);if(!a)return h('div',{class:'acts',style:'align-items:center'},h('span',{class:'note',text:'这道题还没有标准答案。可以自己写一份,也可以练完后把 Claude 的改写版改一改再存。'}),h('button',{class:'btn sm',type:'button',text:'自己写一份标准答案',onclick:()=>editAns(q,'')}));
  const key='std'+a.id,hid=!!shHide[key],fresh=!!a.chunked&&a.chFor===txtHash(a.text),playing=sh.on&&sh.key===key;
  const S2=fresh?chParse(a.chunked):spSents(a.text).map(s=>[{t:s,b:''}]);
  const keysEl=fresh&&Array.isArray(a.keys)&&a.keys.length?h('div',{class:'chkeys'},h('strong',{text:'要点'}),h('ol',null,a.keys.map(k=>h('li',{text:String(k)})))):null;
  const ctl=[h('button',{class:'btn sm',type:'button',text:hid?'显示全文':'遮住练背',onclick:()=>{shHide[key]=!hid;render()}}),
    sample?h('button',{class:'btn sm',type:'button',disabled:chBusy[a.id]||null,text:chBusy[a.id]?'正在断句…':fresh?'重新生成断句':'生成断句和要点',onclick:()=>chGen(a)}):null,
    h('button',{class:'btn sm',type:'button',text:'改断句/要点',onclick:()=>chEdit(a)}),h('button',{class:'btn sm',type:'button',text:'修改答案',onclick:()=>editAns(q)})];
  const play=canSay()?h('div',{class:'acts',style:'align-items:center'},shSels(),playing?h('button',{class:'btn sm pri',type:'button',text:'停止',onclick:shStop}):[
      fresh?h('button',{class:'btn sm pri',type:'button',text:'按意群跟读',onclick:()=>chPlay(key,S2,'chunk',0)}):null,
      h('button',{class:'btn sm'+(fresh?'':' pri'),type:'button',text:'逐句跟读',onclick:()=>chPlay(key,S2,'sent',0)}),
      h('button',{class:'btn sm',type:'button',text:'听全文',onclick:()=>chPlay(key,S2,'all',0)})]):h('p',{class:'note',text:'这个窗口用不了朗读,可以照着断句自己大声读。'});
  const note=h('p',{class:'note',text:fresh?'/ 是短停顿,// 是长停顿。按意群跟读:每读完一个意群停一下,你跟着说一遍。遮住练背:每个意群只露出第一个词,看着上面的要点把整段说出来。点任意一句可以单独听。':a.chunked?'标准答案改过了,断句还是旧的。点「重新生成断句」或「改断句/要点」更新。':'点「生成断句和要点」,Claude 会标出在哪里停顿,并列出这段话的要点。'});
  const list=h('ol',{class:'shl'},S2.map((cs,i)=>h('li',{class:'chs',onclick:()=>chPlay(key,S2,'one',i)},cs.map((c,j)=>[h('span',{class:'chc','data-k':key,'data-i':String(i),'data-j':String(j),text:hid?(fresh?c.t.split(' ')[0]:c.t.split(' ').slice(0,3).join(' '))+' …':c.t}),fresh&&c.b?h('span',{class:'chb',text:c.b==='//'?' // ':' / '}):' ']))));
  return h('div',{class:'shbox'},h('div',{class:'hd'},h('strong',{text:'我的标准答案'}),h('div',{class:'ctl'},ctl)),keysEl,play,note,list)}
function spCheck(){const fl=fillCount(sp.text,FILL),hg=sp.curMode==='pro'?fillCount(sp.text,HEDGE):[];
  const first=(spSents(sp.text)[0]||'').split(/\s+/).slice(0,30).join(' ');
  return h('div',{class:'chkeys'},sp.curMode!=='free'&&first?[h('strong',{text:sp.curMode==='acq'?'你的第一句(应该就是答案)':'你的第一句(应该就是立场)'}),h('p',{style:'margin:2px 0 6px',text:first})]:null,
    h('div',null,h('strong',{text:'填充词 '}),fl.length?fl.map(([l,n])=>l+' ×'+n).join(' · '):'没有发现常见的填充词'),
    sp.curMode==='pro'?h('div',null,h('strong',{text:'软化立场的说法 '}),hg.length?hg.map(([l,n])=>l+' ×'+n).join(' · '):'没有发现'):null)}
function fwBox(m,compact){const f=FW[m];if(!f)return null;
  if(compact)return h('p',{class:'note',text:f.name+':'+f.steps.map(x=>x[0]+' '+x[1]).join(' → ')+' · '+f.rule});
  return h('div',{class:'chkeys'},h('strong',{text:f.name+' 框架 · '+f.when}),h('ol',null,f.steps.map(([k,en,zh])=>h('li',null,h('b',{text:k+' — '+en}),':'+zh))),
    h('p',{class:'note',style:'margin:6px 0 0',text:f.rule}),
    h('details',null,h('summary',{text:'看例子'}),h('div',{class:'sub',style:'white-space:pre-wrap',text:f.ex.join('\n')})),
    h('details',null,h('summary',{text:'需要时间想?可以先说这几句'}),h('ul',null,OPENERS.map(x=>h('li',{text:x})))),
    h('details',null,h('summary',{text:'五条原则'}),h('ol',null,PRINC.map(([en,zh])=>h('li',null,en,' ',h('span',{class:'note',text:zh}))))))}
function speakView(){
  const mine=S.qbank.slice().sort((a,b)=>num(a.ord)-num(b.ord)).map(x=>String(x.q||'')).filter(Boolean);
  const inMine=!sp.custom.trim()&&mine.includes(sp.topic);
  const opt=x=>{const o=h('option',{value:x,text:x});if(x===sp.topic)o.selected=true;return o};
  const grp=(l,a)=>a.length?h('optgroup',{label:l},a.map(opt)):null;
  const rec=sp.state==='rec',done=sp.state==='done',think=sp.state==='think';const pool=spPool(sp.mode);
  const micNote=!dict?'这个窗口没有内置听写。可以用 Mac 自带的听写:点一下下面的文字框,再按两下 Fn(🌐)键开始说,说完按一下 Fn 结束。也可以在 Claude 桌面版主窗口或 Chrome 里打开看板。':sp.mic==='denied'?'麦克风没有被允许。可以照样开口讲,把内容打在框里。':sp.mic==='fail'?'听写中断了。可以继续讲,把内容打在框里。':'';
  const box=[];
  if(!rec&&!done&&!think)box.push(h('div',{class:'acts',role:'group','aria-label':'练习模式'},SPM.map(([v,l])=>h('button',{class:'btn sm'+(sp.mode===v?' pri':''),type:'button','aria-pressed':String(sp.mode===v),text:l,onclick:()=>spMode(v)})),
    h('label',{class:'spl',style:'flex-direction:row;align-items:center;gap:6px;margin-left:8px'},h('input',{type:'checkbox',checked:sp.pz?'':null,onchange:e=>{sp.pz=e.target.checked;try{localStorage.setItem('spPause',sp.pz?'1':'0')}catch(_){}}}),'开口前先停 3 秒')));
  box.push(h('div',{class:'spq',id:'spq',text:rec||done||think?sp.cur:spTopic()}));
  if(think)box.push(h('div',{class:'spclock'},h('span',{id:'spthink',text:String(Math.max(0,Math.ceil((sp.thinkEnd-Date.now())/1000)))}),h('small',{text:' 先别开口,想好第一句'+(sp.curMode==='pro'?'立场':'结论')})),
    sp.curMode!=='free'?fwBox(sp.curMode,true):null,
    h('div',{class:'acts'},h('button',{class:'btn pri',type:'button',text:'想好了,开始',onclick:()=>{sp.thinkEnd=Date.now()}}),h('button',{class:'btn',type:'button',text:'取消',onclick:spThinkCancel})));
  if(!rec&&!done&&!think){
    box.push(h('div',{class:'two'},h('label',{class:'spl'},'选一道题',h('select',{id:'sptopic',onchange:e=>{sp.topic=e.target.value;sp.custom='';render()}},grp('我的问题',mine),grp(sp.mode==='pro'?'立场题':'常见问题',pool))),
      h('label',{class:'spl'},'或者自己写题目',h('input',{id:'spcustom',type:'text',value:sp.custom,autocomplete:'off',placeholder:'用英文或中文写都可以',oninput:e=>{sp.custom=e.target.value;const q=$('#spq');if(q)q.textContent=spTopic()}}))),
      h('div',{class:'acts'},h('button',{class:'btn sm',type:'button',text:'把自己写的题目加入问题库',onclick:addQ}),inMine?h('button',{class:'btn sm danger',type:'button',text:'从问题库删掉当前这道',onclick:()=>delQ(sp.topic)}):null),
      h('div',{class:'acts'},h('label',{class:'spl',style:'flex-direction:row;align-items:center;gap:6px'},'时长',h('select',{id:'splim',class:'inl',onchange:e=>{sp.lim=+e.target.value;try{localStorage.setItem('spLim',String(sp.lim))}catch(_){}render()}},SPL.map(([v,l])=>{const o=h('option',{value:String(v),text:l});if(v===sp.lim)o.selected=true;return o}))),h('button',{class:'btn pri',type:'button',text:'开始 '+spLimTxt(sp.lim),onclick:spStart}),h('button',{class:'btn',type:'button',text:'随机一道',onclick:()=>{const all=[...mine,...pool];sp.custom='';sp.topic=all[Math.floor(Math.random()*all.length)];render()}})),
      h('p',{class:'note',text:micNote||(sp.mode==='acq'?'ACQ 练习建议选 60 秒:第一句就是答案,背景只留必要的,最后可以问一句对方要不要细节。':sp.mode==='pro'?'PRO 练习建议选 60 秒:第一句说清立场,再给一两个具体理由,最后邀请对方挑战。':'点「开始」后直接开口讲,结论放第一句。页面会把你说的话转成文字,到时间自动结束。一般问题 90 秒;Tell me about yourself、讲一笔交易或投资观点可以选 2–3 分钟。')}),fwBox(sp.mode),stdBox(spTopic()))}
  if(rec){
    box.push(sp.curMode!=='free'?fwBox(sp.curMode,true):null,h('div',{class:'spclock'},h('span',{id:'spleft',text:spClock(Math.max(0,sp.cl-Math.floor((Date.now()-sp.t0)/1000)))}),h('small',{text:' / '+spLimTxt(sp.cl)})),
      sp.mic==='on'?h('div',{class:'splive',id:'splive','aria-live':'off'}):h('textarea',{id:'sptext',placeholder:'把你讲的内容打在这里',oninput:e=>{sp.text=e.target.value}},sp.text),
      micNote?h('p',{class:'note',text:micNote}):null,
      h('div',{class:'acts'},h('button',{class:'btn pri',type:'button',text:'讲完了,结束',onclick:spStop})))}
  if(done){const w=spWords(sp.text);
    box.push(h('p',{class:'note',text:'用时 '+sp.secs+' 秒 · 约 '+w+' 词 · 每分钟 '+spPace(w,sp.secs)+' 词(自然语速大约每分钟 130–160 词)。听写有错的地方可以直接改。'}),spCheck(),
      h('textarea',{id:'sptext',placeholder:'把你讲的内容打在这里',oninput:e=>{sp.text=e.target.value}},sp.text),
      h('div',{class:'acts'},sample?h('button',{class:'btn pri',type:'button',disabled:sp.fbState==='run',text:sp.fbState==='run'?'正在点评…':sp.fb?'重新点评':'请 Claude 点评',onclick:spFeedback}):null,
        h('button',{class:'btn',type:'button',text:'再练一次',onclick:()=>{if(sh.on)shStop();sp.state='idle';render()}}),h('button',{class:'btn',type:'button',text:'用我自己的回答存为标准答案',onclick:()=>editAns(sp.cur,sp.text.trim())})),
      !sample?h('p',{class:'note',text:'这个页面现在用不了 Claude 点评,文字稿已经照常保存。'}):null,
      sp.fb||sp.fbState==='run'?h('div',{class:'spfb',id:'spfb',text:sp.fb||'Claude 正在看你的回答…'}):null,
      sp.fbState==='ok'&&spRewrite(sp.fb)?h('div',{class:'acts'},h('button',{class:'btn sm pri',type:'button',text:ansOf(sp.cur)?'用改写版更新标准答案(可先修改)':'编辑改写版并存为标准答案',onclick:()=>editAns(sp.cur,spRewrite(sp.fb))})):null,
      sp.fbState!=='run'?stdBox(sp.cur):null)}
  const ws=weekStart(),hist=S.speaks.slice().sort((a,b)=>String(b.ts||'').localeCompare(String(a.ts||'')));
  const wk=hist.filter(x=>x.date&&x.date>=ws).length;
  const rows=hist.slice(0,20).map(x=>h('details',{class:'sph'},h('summary',null,h('strong',{text:String(x.date||'').slice(5)}),(x.mode&&FW[x.mode]?' · ['+FW[x.mode].name+']':'')+' · '+String(x.topic||'')+' · '+num(x.words)+' 词 · 每分钟 '+spPace(num(x.words),num(x.secs))+' 词'+(x.feedback?' · 已点评':'')),
    h('div',{class:'sub',text:String(x.text||'')}),x.feedback?h('div',{class:'spfb',text:String(x.feedback)}):null,x.feedback&&spRewrite(x.feedback)?h('div',{class:'acts'},h('button',{class:'btn sm',type:'button',text:'编辑改写版并存为标准答案',onclick:()=>editAns(String(x.topic||''),spRewrite(x.feedback))})):null,
    h('div',{class:'acts'},h('button',{class:'btn sm danger',type:'button',text:'删除这条',onclick:()=>del('speaks',x.id)}))));
  return [h('section',{class:'card sp'},h('div',{class:'hd'},h('h2',{text:'英语口语'}),h('span',{class:'note',text:'本周练了 '+wk+' 次 · 共 '+hist.length+' 次'})),box),
    ansList(),h('section',{class:'card sp'},h('h2',{text:'练习记录'}),rows.length?h('div',null,rows):h('p',{class:'note',text:loaded.speaks?'还没有记录。练完一次会自动保存在这里。':'正在读取…'}))]}


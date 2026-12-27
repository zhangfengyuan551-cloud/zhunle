let track=()=>{};import('./feedback.mjs').then(m=>track=m.track).catch(()=>{})

const $=id=>document.getElementById(id),q=$('q'),go=$('go'),stage=$('stage'),ink='#191521',cream='#fffbea',yellow='#fff042',modal=$('modal')
let data={q:'',items:[],badges:[],sound:true},local=true
try{data=JSON.parse(localStorage.getItem('zhunle1'))||data}catch{local=false}
function save(){try{localStorage.setItem('zhunle1',JSON.stringify(data))}catch{local=false}}
q.oninput=()=>{data.draft=q.value;save()}
let phase='idle',press=0,timer,notice,answer=null,pair=null,ac,lastHit=0
function current(){return data.items.find(i=>i.q===data.q)}
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,2200)}
function clickSound(f=500,d=.08){if(!data.sound)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();for(let m of [1,1.62]){let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f*m;g.gain.setValueAtTime(.13/m,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}}catch{}}
function update(){
 $('count').textContent='这件小事 · 已掷 '+(current()?.n||0)+' 次'
 $('share').disabled=!answer
 $('wave').setAttribute('d',data.sound?'M17 8q4 4 0 8M20 4q6 8 0 16':'M17 9l6 6m0-6-6 6')
 $('hint').textContent=answer?'再掷一次？点一下就行':'多点几下更有劲'
 draw()
}
function text(c,t,x,y,size,color=ink,edge=0,max=765){
 c.font='1000 '+size+'px system-ui,"PingFang SC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 if(edge){c.strokeStyle=ink;c.lineWidth=edge;c.strokeText(t,x,y,max)}
 c.fillStyle=color;c.fillText(t,x,y,max)
}
import * as T from './three.mjs'
import {ready,point,release,simulate,dt,face,lens} from './sim.mjs'
const main=document.querySelector('main'),power=$('power'),view=new T.WebGLRenderer({canvas:stage,antialias:true,alpha:true,preserveDrawingBuffer:true})
const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,8,-8,.1,90)
cam.position.set(0,19,20);cam.lookAt(0,5,0)
scene.add(new T.HemisphereLight(0xfff2ff,0x7437ac,1.7))
for(let [x,y,z,c,i] of [[-4,8,4,0xffefe0,2.6],[4,4,-5,0xff7bfb,3.5],[4,1,2,0x72dcff,1]]){
let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
const names=['朱红木筊','明黄木筊','小辣椒','美甲片','酸黄瓜','我的圣杯']
let page='cover',skin=data.skin||0,photo=null,editing=null,idx=0,dx=0,dy=0
const beat=$('beat'),crop=$('crop'),cx=crop.getContext('2d')
const map=new T.CanvasTexture(crop);map.colorSpace=T.SRGBColorSpace
const mesh=[0,1].map(()=>new T.Group()),geo=new T.BufferGeometry()
const shape=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true,roughness:.62}))
let pos=[]
function model(type){
 let uv=[],rgb=[],flat=[],front=[],isPic=type===5
 function pt(i,j){
 let [x,y,z]=point(i,j),u=i/10
 if(type===2){let k=.24+u*1.25;z=(z-.87*(2*u-1)**2+.31)*k+.9*(2*u-1)**2-.31;y*=k}
 if(type===3){z*=.86;y*=.58;x*=.9}
 if(type===4){z*=.72;y*=.97}
 return {p:[x,y,z],uv:[u,j/6]}
 }
 for(let j=0;j<=6;j++)for(let i=0;i<10;i++){
 let a=pt(i,j),b=pt(i+1,j),c=pt(i+1,(j+1)%7),d=pt(i,(j+1)%7)
 for(let v of [a,c,b,a,d,c]) (j===6?flat:front).push(v)
 }
 pos=[];let colors=[0xcb1222,0xffb200,0xff1c08,0xff3e9a,0x609b19,0xffffff]
 for(let v of front.concat(flat)){
 let back=pos.length>=front.length*3
 let col=new T.Color(back?[0xff523e,0xffe44d,0xff6537,0xffacda,0xcada79,0xff3626][type]:colors[type])
 pos.push(...v.p);rgb.push(col.r,col.g,col.b);uv.push(...v.uv)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();geo.computeBoundingSphere()
 geo.clearGroups();geo.addGroup(0,front.length,0);geo.addGroup(front.length,flat.length,1)
 for(let [i,m] of mesh.entries()){
 m.traverse(child=>{if(child.isMesh){if(child.geometry!==geo)child.geometry.dispose();for(let mat of [child.material].flat())mat.dispose()}})
 m.clear()
 const mats=[0,1].map(j=>new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true,map:isPic&&!j?map:null,roughness:type===3?.21:.68}))
 m.add(new T.Mesh(geo,mats))
 function extra(g,col,x,y,z,r=0){let o=new T.Mesh(g,new T.MeshStandardMaterial({color:col,flatShading:true}));o.position.set(x,y,z);o.rotation.z=r;m.add(o);return o}
 if(type===2){
 extra(new T.CylinderGeometry(.13,.29,.32,6),0x398e19,1.24,.16,.36,-1.1)
 extra(new T.CylinderGeometry(.055,.09,.44,5),0x55a71a,1.53,.28,.43,-1.25)
 }
 if(type===3){
 for(let j=-1;j<2;j++)extra(new T.OctahedronGeometry(j?.125:.20),j?0xffedc0:0xf8faff,j*.47,.39,-.2+.11*Math.abs(j)).scale.z=1.45
 }
 if(type===4)for(let j=0;j<12;j++){
 let a=pt(2+j%7,2+j%3).p
 extra(new T.IcosahedronGeometry(.085),0x99b938,...a)
 }
 }
 $('skinName').textContent=names[type]
}
const shade=[0,1].map(()=>new T.Mesh(new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:0x0b0014,transparent:true,opacity:.48,depthWrite:false})))
scene.add(...mesh,...shade)
let origins,aspect,sim,elapsed=0,readyNow=false
function fit(){let w=stage.clientWidth,h=stage.clientHeight;aspect=w/h;view.setPixelRatio(Math.min(2,devicePixelRatio));view.setSize(w,h,false);paint()}
function paint(){
 let fly=!!sim
 lens(cam,elapsed,fly,aspect)
 let large=page==='cover',edit=page==='editor'
 cam.zoom=large?Math.min(1.72,.95/aspect):edit?1.23:1;cam.updateProjectionMatrix()
 scene.visible=page!=='ask'
 let n=Math.min(press,14),phaseT=performance.now()*.001*(17+n*4)
 for(let i=0;i<2;i++){
 let s=i?1:-1,m=mesh[i],d=shade[i]
 if(fly){let b=sim.bodies[i];m.position.copy(b.translation());m.quaternion.copy(b.rotation());let f=Math.max(0,1-elapsed/.24)**2;m.position.lerp(origins[i].p,f);m.quaternion.slerp(origins[i].q,f)}
 else{
 let shake=n*.009*Math.sin(phaseT)
 let float=large?Math.sin(performance.now()/740+i)*.09:0
 m.position.set(s*((large?1.34:1.43)+shake),5+cam.top*(large?.014-s*.034:edit?.39:.35)+n*.022+shake+float,0)
 m.rotation.set(.86+shake+float+(edit&&i?Math.PI:0),-s*1.07,large?-.18:shake,'XYZ')
 }
 d.rotation.set(-Math.PI/2,0,0);d.position.set(m.position.x,.003,m.position.z)
 d.scale.set(1.3,.65,1);d.material.opacity=fly?.48/(1+m.position.y*.64):0
 }
 view.render(scene,cam)
}
const lights=[...$('bars').children]
function bars(){lights.forEach((b,i)=>b.classList.toggle('on',i<press))}
function draw(){paint();bars()}
function shake(){if(phase!=='charging')return;paint();requestAnimationFrame(shake)}
function start(){
 if(phase==='flying'||!readyNow)return
 if(!press){phase='charging';requestAnimationFrame(shake)}
 press++;clearTimeout(timer);answer=null
 go.style.setProperty('--z',1+Math.min(12,press)*.058)
 go.animate?.([{scale:'.93'},{scale:'1.06'},{scale:'1'}],{duration:160})
 clickSound(360+Math.min(18,press)*35);navigator.vibrate?.(8);bars()
 power.textContent=press<3?'愿力不够，继续加油！':'×'+press+' COMBO'
 $('hint').textContent=press<3?'多点几下更有劲':press<8?'愿力攒满！':press<15?'手劲挺大！':'愿力爆棚，手下留情！'
 if(press>=3)timer=setTimeout(fly,600)
}
function reset(){
 clearTimeout(timer);sim?.free();sim=null;press=0;phase='idle';main.inert=false;answer=null;elapsed=0;main.classList.remove('fly');power.textContent='连续点按，积攒愿力';go.style.removeProperty('--z');go.disabled=false;q.disabled=false;update()
}
function fly(){
 beat.pause();phase='flying';go.disabled=q.disabled=true;main.inert=true;main.classList.add('fly')
 let input=release(press);origins=mesh.map(m=>({p:m.position.clone(),q:m.quaternion.clone()}))

 sim=simulate(input,true,(pair,speed)=>{let now=performance.now();if(now-lastHit>68){lastHit=now;clickSound((pair?510:235)+speed*11,.075)}})
 let last=performance.now(),acc=0
 function frame(now){
 acc+=Math.min(.07,(now-last)/1000)*1.65;last=now
 let done=false
 while(acc>=dt&&!done){acc-=dt;elapsed+=dt;done=sim.tick()}
 paint()
 if(!done&&elapsed<15){requestAnimationFrame(frame);return}
 if(!done||sim.bodies.some(b=>Math.abs(face(b))<.35)){
 let side=done?unlock([12]):[];save();setTimeout(()=>{reset();music();if(side.length)announce(side);else toast('没躺稳，再掷一次！')},440);return
 }
 setTimeout(settle,400)
 }
 requestAnimationFrame(frame)
}
const replies=[
 [['准了！','这次我站你。'],['可以！','谁反对，谁来掷。'],['就这么定！','请把这张图交给反方。'],['通过！','本筊投了赞成票。']],
 [['不准！','驳回，但允许撒娇。'],['不行！','我先唱个反调。'],['不太宜！','要不，留给明天的你？'],['驳回！','有异议可以再掷。']],
 [['再议！','我和另一半没谈拢。'],['随缘吧！','你先说，我听听。'],['难说！','两块木头，八百个心眼。'],['先等等！','想想刚才你盼的是哪面？']]]
const catalog=`不信邪|同一题掷满3次|前两次都不算是吧？|0|↻
直到满意为止|同一题掷满10次|你只是想让我同意你。|1|十
天意可违|同一题连遭三次否定后再掷|你多少有点自己的想法。|1|逆
选择性听天|同一题从否定掷到肯定|天意被你说服了。|1|听
已读乱回|同一题得到肯定后又掷|你到底想怎样？|0|？
手下留情|一次连点12下|按钮也是有感情的。|0|手
大力出奇迹|一次连点30下|感受到你的执念了。|1|力
电子木鱼|一次连点66下|手是真的酸。|1|鱼
指纹消失术|一次连点100下|建议换根手指。|2|指
空中接吻|两片圣杯在空中相撞|它俩好像看对眼了。|0|吻
贴贴|落地停稳时两片仍相贴|分不开，根本分不开。|1|双
分道扬镳|落地间距超过约两片木筊的长度|看来意见很大。|1|分
左右为难|圣杯侧立，无法判定|连木头都纠结了。|1|立
雨露均沾|同一题集齐三种结果|主打一个谁也不得罪。|1|雨
深夜发疯|凌晨2点至5点前掷筊|睡一觉再说？|1|月
早八受害者|早上6点至9点前问上班或上学|身体醒了，灵魂还没。|0|早
干饭第一名|问过5个不同的吃喝问题|民以食为天。|0|饭
恋爱脑|问过5个不同的感情问题|要不直接问问对方？|1|心
赛博失语|连续5次默念投掷|你倒是说句话啊。|0|默
造物主|制作一对自己的圣杯|今天，天意由你设计。|0|造
私人恩怨|用自制款连点30下|你俩是不是有什么过节？|1|怒
万物皆可掷|用过全部5款预设投掷|下一步准备扔什么？|1|万
天选之子|连续7次得到肯定|今天你说什么都对。|2|天
老天也烦了|同一题掷满50次|要不你来当老天？|2|烦`.split('\n').map(s=>s.split('|'))
const colors=['#ebacff','#49edff','#ffe245'],tiers=['普通','稀有','传说']
const st=data.stats??={skins:0,yes:0,silent:0,dates:{}}
const has=j=>data.badges.includes(catalog[j][0])
function unlock(ids,legacy=false){
 let out=[]
 ids.forEach(j=>{if(!has(j)){data.badges.push(catalog[j][0]);if(!legacy)st.dates[j]=Date.now();out.push(j)}})
 if(!legacy)for(let badge of out)track("badge",{badge})
 return out.sort((a,b)=>catalog[b][3]-catalog[a][3]||b-a)
}
function check(i,k,prev,run,dist,near,h){
 st.skins|=1<<skin
 st.yes=k===0?st.yes+1:0
 st.silent=i.q?0:st.silent+1
 if(prev===1)i.waitYes=true
 const flipped=k===0&&i.waitYes
 if(k===0)i.waitYes=false
 let count=re=>data.items.filter(x=>re.test(x.q)).length
 let rules=[i.n>=3,i.n>=10,prev===1&&run>=3,flipped,prev===0,press>=12,press>=30,press>=66,press>=100,sim.air,near,dist>5.8,false,i.seen.length===3,h>=2&&h<5,h>=6&&h<9&&/上班|上学|早八|上课|打卡|请假/.test(i.q),count(/吃|喝|饭|餐|奶茶|咖啡|火锅|烧烤|外卖|鸡公煲|沙县|加糖/)>=5,count(/恋爱|喜欢我|约会|表白|复合|分手|男友|女友|对象|前任|暗恋|脱单|相亲|男朋友|女朋友/)>=5,st.silent>=5,false,skin===5&&press>=30,(st.skins&31)===31,st.yes>=7,i.n>=50]
 return unlock(rules.flatMap((v,j)=>v?[j]:[]))
}
function medal(j,owned=true){
 let cv=document.createElement('canvas');cv.width=cv.height=96
 let c=cv.getContext('2d'),a=owned?colors[catalog[j][3]]:'#82539c'
 c.fillStyle=a
 for(let [x,y,w,h] of [[16,4,64,8],[8,12,80,8],[4,20,88,36],[8,56,80,8],[16,64,64,8],[24,72,48,8],[36,80,24,8],[44,88,8,4]])c.fillRect(x,y,w,h)
 c.fillStyle='#310a51';c.fillRect(16,16,64,44);c.fillRect(24,60,48,6);c.fillRect(36,66,24,6)
 for(let x of [4,80]){c.fillStyle=owned?'#fff9de':'#ac83c3';c.fillRect(x,32,12,12)}
 text(c,owned?catalog[j][4]:'?',48,39,38,a)
 return cv
}
function announce(ids){
 if(!ids.length)return
 let j=ids[0],b=catalog[j];let el0=$('toast');(modal.open?modal:main).append(el0);toast('')
 let el=$('toast');el.replaceChildren(medal(j),document.createTextNode('解锁「'+b[0]+'」'+(ids.length>1?' +'+(ids.length-1):'')+'\n'+b[2]))
 ;[620,830,1240].forEach((f,n)=>setTimeout(()=>clickSound(f,.14),n*90))
}
const old={'重要的事':'同一题连续三次结果相同','心里有数':'同一题掷满10次并集齐三种结果'}
function gallery(){
 let list=$('list'),detail=document.createElement('div'),grid=document.createElement('div')
 detail.className='detail';grid.className='medals'
 list.append(detail,grid)
 function select(j){
 let [name,rule,line,r]=catalog[j]
 detail.style.borderColor=colors[r]
 detail.replaceChildren(medal(j),document.createTextNode(name+' · '+tiers[r]+'\n'+rule+'\n'+line+(st.dates[j]?'\n'+new Date(st.dates[j]).toLocaleDateString('zh-CN'):'')))
 list.scrollTop=0
 }
 let order=catalog.map((_,j)=>j).sort((a,b)=>Number(has(b))-Number(has(a))||(st.dates[b]||0)-(st.dates[a]||0))
 if(has(order[0]))select(order[0]);else detail.textContent='小动作都会被发现哦。'
 order.forEach(j=>{
 let b=document.createElement('button'),owned=has(j)
 b.disabled=!owned;b.style.color=owned?colors[catalog[j][3]]:'#c09bd2'
 b.append(medal(j,owned),document.createTextNode(owned?catalog[j][0]:'？ ？ ？'));b.onclick=()=>select(j);grid.append(b)
 })
 for(let [n,v] of Object.entries(old))if(data.badges.includes(n)){let p=document.createElement('p');p.textContent='初版纪念 · '+n+' ｜ '+v;list.append(p)}
}
let hideMedal=document.createElement('input'),tag=document.createElement('label')
hideMedal.type='checkbox';tag.append(hideMedal,'隐藏徽章');$('hideCount').parentElement.after(tag)
hideMedal.onchange=()=>card()
function settle(){
 let nflat=sim.bodies.filter(b=>face(b)<0).length,k=[1,0,2][nflat],i=current()
 if(!i){i={q:data.q,n:0,seen:[],streak:0};data.items.unshift(i)}
 let prev=i.k,run=i.streak; i.date=Date.now();data.items=[i,...data.items.filter(v=>v!==i)];i.n++;i.streak=i.k===k?i.streak+1:1;i.k=k
 if(!i.seen.includes(k))i.seen.push(k)
 let pool=replies[k].filter(r=>r[0]!==i.title),[title,line]=pool[Math.floor(Math.random()*pool.length)]
 i.title=title
 if(i.n===3)line='前两次都不算是吧？'
 if(i.n===5)line='我看你挺有主见的嘛。'
 if(i.n===10)line='刚刚，你在期待哪个答案？'
 answer={title,line,k,n:i.n}
 answer.metrics={skin,taps:press,outcome:k,repeats:i.n,copy:({3:12,5:13,10:14})[i.n]??(4*k+replies[k].findIndex(r=>r[0]===title))}
 track('throw',answer.metrics)
 let [a,b]=sim.bodies
 let dist=new T.Vector3().copy(a.translation()).distanceTo(b.translation()),near=false
 for(let x=0;x<a.numColliders()&&!near;x++)for(let y=0;y<b.numColliders();y++)if(a.collider(x).contactCollider(b.collider(y),.035)){near=true;break}
 answer.won=check(i,k,prev,run,dist,near,new Date().getHours())
 save();phase='result';music();$('share').onclick();announce(answer.won)
 clickSound([666,250,418][k],.17)
}
go.onclick=start
function music(){
 beat.volume=.22
 if(data.sound&&!document.hidden&&phase!=='flying')beat.play().catch(()=>{})
 else beat.pause()
}
document.addEventListener('visibilitychange',()=>{if(beat.currentTime)music()})
$('sound').onclick=()=>{data.sound=!data.sound;save();music();clickSound();update()}
function show(where){
 page=where;main.className=where;reset();q.value=where==='ask'?(data.draft??data.q):data.q
 $('question').textContent=data.q||'心里默念的那件小事'
 if(where==='ask')suggest()
 if(where!=='cover')music()
 paint()
}
function choose(n){skin=n;data.skin=n;save();model(n);paint()}
function swap(step){let max=photo?6:5;choose((skin+step+max)%max);clickSound(350,.05)}
$('prev').onclick=()=>swap(-1);$('next').onclick=()=>swap(1)
let touch
$('carousel').onpointerdown=e=>{touch=e.clientX;if(e.target===$('carousel'))e.target.setPointerCapture(e.pointerId)}
$('carousel').onpointerup=e=>{if(Math.abs(touch-e.clientX)>30)swap(touch>e.clientX?1:-1);touch=null}
$('enter').onclick=()=>show('ask')
$('back').onclick=()=>{if(page==='editor')restore();show('cover')}
$('editq').onclick=()=>show('ask')
const ideas=['今天适合上班吗？','中午吃鸡公煲行吗？','奶茶要加糖吗？','再睡五分钟行吗？','今天要穿得隆重一点吗？','晚上要不要约饭？','要不要发这条消息？','今天吃沙县小吃行吗？','下班去散步吗？','要不要换个头像？','这局再来一把吗？','今天适合主动一点吗？']
function suggest(){
 $('suggestions').replaceChildren()
 for(let i=0;i<3;i++){
 let b=document.createElement('button');b.textContent=ideas[(idx+i)%ideas.length];b.onclick=()=>{q.value=b.textContent;q.oninput();clickSound()};$('suggestions').append(b)
 }
}
$('mix').onclick=()=>{idx=(idx+3)%ideas.length;suggest()}
$('accept').onclick=()=>{if(!q.value.trim()){q.focus();return}delete data.draft;data.q=q.value.trim();save();show('play')}
$('silent').onclick=()=>{delete data.draft;data.q='';save();show('play')}
function openPanel(t,preview=false){
 if(phase==='charging')reset()
 modal.classList.toggle('result',preview)
 $('heading').textContent=t;$('preview').hidden=!preview;$('list').replaceChildren();if(!modal.open)modal.showModal()
}
$('closeBtn').onclick=()=>modal.close()
$('historyBtn').onclick=()=>{
 openPanel('事件簿')
 if(!data.items.length)$('list').textContent='还没问过小事，先去掷一回吧。'
 for(let it of data.items){
 let wrap=document.createElement('div'),b=document.createElement('button'),del=document.createElement('button'),info=document.createElement('small')
 wrap.className='entry';b.textContent=it.q||'心里默念的那件小事'
 info.textContent=(it.date?new Date(it.date).toLocaleDateString('zh-CN')+'  ·  ':'')+'掷了 '+it.n+' 次  ·  '+['圣筊','阴筊','笑筊'][it.k];b.append(info)
 b.onclick=()=>{modal.close();delete data.draft;data.q=it.q;save();restore();show('play')}
 del.textContent='删除';del.style.flexShrink=0;del.onclick=()=>{if(confirm('删除这件小事的记录？')){data.items=data.items.filter(v=>v!==it);if(data.q===it.q)data.q='';if(data.draft===it.q)delete data.draft;save();wrap.remove();if(page==='play')show('ask');q.value=data.q}}
 wrap.append(b,del);$('list').append(wrap)
 }
}
function cropPhoto(){
 if(!editing)return
 let ratio=640/Math.min(editing.width,editing.height)*Number($('zoom').value),w=editing.width*ratio,h=editing.height*ratio
 dx=Math.max(320-w/2,Math.min(w/2-320,dx));dy=Math.max(320-h/2,Math.min(h/2-320,dy))
 cx.fillStyle='#fc4726';cx.fillRect(0,0,640,640);cx.drawImage(editing,320+dx-w/2,320+dy-h/2,w,h);map.needsUpdate=true;paint()
}
function editor(img){
 editing=img;dx=dy=0;$('zoom').value=1;$('remove').hidden=!photo
 show('editor');cropPhoto();model(5);paint()
}
function restore(){if(photo){cx.drawImage(photo,0,0,640,640);map.needsUpdate=true}editing=null;model(skin)}
$('make').onclick=()=>photo?editor(photo):$('file').click()
$('pick').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 let file=$('file').files[0];if(!file)return
 let url=URL.createObjectURL(file)
 try{let img=new Image;img.src=url;await img.decode();editor(img)}catch{toast('这张图没能打开，试试 JPG 或 PNG。')}
 finally{URL.revokeObjectURL(url);$('file').value=''}
}
let drag
crop.onpointerdown=e=>{crop.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,dx,dy]}
crop.onpointermove=e=>{if(!drag||!crop.hasPointerCapture(e.pointerId))return;let k=640/crop.clientWidth;dx=drag[2]+(e.clientX-drag[0])*k;dy=drag[3]+(e.clientY-drag[1])*k;cropPhoto()}
$('zoom').oninput=cropPhoto
$('apply').onclick=async()=>{
 let img=new Image;img.src=crop.toDataURL('image/jpeg',.88);await img.decode();photo=img;editing=null
 try{localStorage.setItem('zhunlePic',img.src)}catch{toast('空间不足，照片仅本次可用')}
 let made=unlock([19]);choose(5);show('cover');announce(made)
}
$('remove').onclick=()=>{if(confirm('删除本机上的自制款？')){photo=editing=null;try{localStorage.removeItem('zhunlePic')}catch{}cx.clearRect(0,0,640,640);choose(0);show('cover')}}
$('award').onclick=()=>{
 openPanel('隐藏成就 '+catalog.filter((_,j)=>has(j)).length+' / '+catalog.length)
 gallery()
}
const offline=location.protocol==='file:'
$('link').onclick=async()=>{
 const url=location.origin+location.pathname
 if(offline){openPanel('邀朋友试玩');$('list').textContent='这是离线版，把整个 HTML 文件发给朋友，用浏览器打开就能玩。你的问题和记录不会随文件发送。';return}
 try{if(navigator.share)await navigator.share({title:'准了！',url});else{await navigator.clipboard.writeText(url);toast('已复制试玩链接')}}catch(e){if(e.name!=='AbortError')prompt('复制试玩链接',url)}
}

function card(){
 let cv=document.createElement('canvas');cv.width=900;cv.height=1190
 let c=cv.getContext('2d');c.beginPath();c.moveTo(56,24)
 for(let i=0;i<7;i++)c.quadraticCurveTo(112+i*112,i%2?6:47,168+i*112,24)
 c.lineTo(883,96);for(let i=0;i<9;i++)c.quadraticCurveTo(i%2?858:900,151+i*115,883,211+i*115)
 c.lineTo(842,1162);for(let i=0;i<7;i++)c.quadraticCurveTo(786-i*112,i%2?1141:1185,730-i*112,1162)
 c.quadraticCurveTo(12,1164,18,1115)
 for(let i=0;i<9;i++)c.quadraticCurveTo(i%2?42:2,1056-i*116,18,999-i*116)
 c.closePath();c.strokeStyle='white';c.lineWidth=16;c.stroke();c.clip()
 let grad=c.createLinearGradient(0,0,400,1150);grad.addColorStop(0,'#fffbe8');grad.addColorStop(1,['#ffe45b','#ffdf90','#f8b2df'][answer.k]);c.fillStyle=grad;c.fillRect(0,0,900,1190)
 c.save();c.shadowColor='#43113e88';c.shadowBlur=24;c.shadowOffsetY=10;c.fillStyle='white';c.beginPath();c.moveTo(778,10);c.lineTo(903,126);c.quadraticCurveTo(786,84,778,10);c.fill();c.restore()
 let msg=Array.from(data.q||'心里默念的那件小事'),lines=Math.ceil(msg.length/14)
 for(let i=0;i<lines;i++)text(c,msg.slice(i*14,i*14+14).join(''),450,92+54*i,47,'#37064a',0,830)
 text(c,['一正一反 · 圣筊','两正 · 阴筊','两反 · 笑筊'][answer.k],450,258,40)
 text(c,answer.title,450,375,151,'#360445',0,814)
 text(c,answer.line,450,509,46)
 let w=stage.width,h=stage.height,x1=w,x2=0,y1=h,y2=0
 for(let m of mesh)for(let i=0;i<pos.length;i+=3){
 let v=new T.Vector3(...pos.slice(i,i+3)).applyMatrix4(m.matrixWorld).project(cam)
 let x=(v.x+1)*w/2,y=(1-v.y)*h/2
 x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)
 }
 let f=Math.min(760/(x2-x1),385/(y2-y1))
 c.save();c.beginPath();c.rect(0,548,900,482);c.clip();c.drawImage(stage,450-(x1+x2)*f/2,765-(y1+y2)*f/2,w*f,h*f);c.restore()
 text(c,($('hideCount').checked?'':'第 '+answer.n+' 次投掷   ·   ')+'连点 '+press+' 下',450,1043,36)
 text(c,'准了！',450,1113,40,'#510b80')
 if(answer.won.length&&!hideMedal.checked){
 let j=answer.won[0];c.save();c.translate(664,1101);c.rotate(-.07);c.fillStyle='#310a51';c.fillRect(-119,-41,275,82);c.drawImage(medal(j),-113,-35,70,70);text(c,catalog[j][0],51,0,30,colors[catalog[j][3]],0,183);c.restore()
 }
 $('pic').src=cv.toDataURL()
}
$('share').onclick=()=>{openPanel('晒给朋友看',true);tag.hidden=!answer.won.length;hideMedal.checked=false
 $('earned').replaceChildren()
 answer.won.forEach(j=>{let btn=document.createElement('button');btn.textContent='★ '+catalog[j][0];btn.onclick=()=>{answer.won=[j,...answer.won.filter(x=>x!==j)];hideMedal.checked=false;card()};$('earned').append(btn)})
 $('hideCount').checked=false;card()}
$('hideCount').onchange=card
$('save').onclick=()=>{let a=document.createElement('a');a.href=$('pic').src;a.download='准了.png';a.click()}
$('send').onclick=async()=>{try{let file=new File([await (await fetch($('pic').src)).blob()],'准了.png',{type:'image/png'});if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else $('save').click()}catch(e){if(e.name!=='AbortError')$('save').click()}}


let dest='play'
$('another').onclick=()=>{dest='ask';modal.close()}
$('again').onclick=()=>modal.close()
modal.onclose=()=>{main.append($("toast"));$("toast").hidden=true;if(phase==='result'){show(dest);dest='play'}}
window.addEventListener('resize',fit)
await ready
try{let src=localStorage.getItem('zhunlePic');if(src){let im=new Image;im.src=src;await im.decode();photo=im;cx.drawImage(im,0,0);map.needsUpdate=true}}catch{}
unlock([...(photo?[19]:[]),...data.items.flatMap(i=>[...(i.n>=3?[0]:[]),...(i.n>=10?[1]:[]),...(i.n>=50?[23]:[]),...(i.seen?.length===3?[13]:[])])],true);save()
if(skin===5&&!photo)skin=0
model(skin);readyNow=true;fit();reset();$('enter').disabled=false;$('enter').textContent='问个小事'
let lastPaint=0
function idle(now){if(page==='cover'&&!modal.open&&now-lastPaint>32){paint();lastPaint=now}requestAnimationFrame(idle)}
requestAnimationFrame(idle)

for(let [el,kind] of [['send','share'],['link','invite'],['save','save']])$(el).addEventListener('click',e=>{if(e.isTrusted)track(kind,answer?.metrics)})

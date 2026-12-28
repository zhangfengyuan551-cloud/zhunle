import {publishableKey} from './public-config.mjs'
async function send(p,controller=new AbortController()){
 const timer=setTimeout(()=>controller.abort(),12000)
 try{
 const r=await fetch('https://zhunle-d4ggv95lr73ea2ed3.api.tcloudbasegateway.com/v1/rdb/rest/rpc/zhunle_collect',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+publishableKey,apikey:publishableKey},body:JSON.stringify({p}),signal:controller.signal,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error('HTTP '+r.status)
 const result=await r.json()
 if(result!==true)throw Error(result===false?'接口返回 false':'回执格式不符')
 }finally{clearTimeout(timer)}
}
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
const button=document.createElement('button'),box=document.createElement('dialog')
button.id='feedback';button.textContent='有话对天说 · 反馈与隐私 ↗';document.querySelector('#home').append(button)
box.id='survey'
box.innerHTML=`<div class=row><h2>有话对天说</h2><button id=exitSurvey>返回</button></div>
<p>天意不一定听你的，但制作人会。</p>
<form><select name=rating aria-label="玩得怎么样"><option value="未评价">玩得怎么样？</option><option>上头了</option><option>还不错</option><option>一般般</option><option>想吐槽</option></select>
<textarea required maxlength=600 name=message aria-label="反馈内容" placeholder="哪里好玩，哪里想改？"></textarea>
<input name=name maxlength=30 placeholder="署名（不填就是匿名）"><input name=contact maxlength=100 placeholder="想收到回复？留个联系方式（选填）">
<small>提交后，制作人会在腾讯云收到以上内容和提交时间。请勿填写敏感信息。</small>
<button class=primary>上达天听</button><output role=status></output></form>
<label><input type=checkbox id=stats> 参与玩法统计（用固定随机编号统计回访）</label>
<small><span id="syncStatus" role="status"></span></small>
<small>开启后向腾讯云发送随机访客及会话编号、时间、前台时长、造型、连击、结果、同题次数、成就、进入来源及分享操作。不会上传提问和照片。可随时关闭，反馈表不含统计编号。</small>`
document.body.append(box)
const form=box.querySelector('form'),opt=box.querySelector('#stats'),out=box.querySelector('output')
button.onclick=()=>{out.textContent='';box.showModal()};box.querySelector('#exitSurvey').onclick=()=>box.close()
let key,last
form.onsubmit=async e=>{
 e.preventDefault()
 const fields=Object.fromEntries(new FormData(form))
 if(!fields.message.trim()){out.textContent='先写几句话吧。';return}
 if(last!==JSON.stringify(fields)){last=JSON.stringify(fields);key=id()}
 const b=form.querySelector('button');b.disabled=true;for(let x of form.elements)x.disabled=true;out.textContent='正在送达…'
 try{await send({...fields,id:key,kind:'feedback'});form.reset();last=null;out.textContent='已送达！谢谢你。'}
 catch{out.textContent='未确认送达，内容已保留，请稍后重试。'}finally{for(let x of form.elements)x.disabled=false}
}
const entry=new URL(location.href)
const source=new Map([['qr',81],['wx',82],['invite',83],['copy',84]]).get(entry.searchParams.get('src'))||80
if(source!==80){
 entry.searchParams.delete('src')
 try{history.replaceState(history.state,'',entry)}catch{}
}
let visitor,session,start
const status=box.querySelector('#syncStatus'),pending=new Set()
export function track(kind,fields={}){
 if(!visitor||pending.size>=64)return
 const payload={...fields,kind,visitor,session,id:id()}
 const job={controller:new AbortController()}
 pending.add(job)
 async function attempt(n){
  if(!pending.has(job))return
  try{
   await send(payload,job.controller)
   if(!pending.delete(job))return
   status.textContent='最近一次上报已确认'
  }catch(e){
   const reason=e.name==='AbortError'?'请求超时':e.name==='TypeError'?'网络或跨域请求失败':e.name==='SyntaxError'?'回执格式错误':e.message
   if(!pending.has(job))return
   if(n>=2){pending.delete(job);status.textContent='部分数据未确认送达 · '+reason;return}
   status.textContent='上报未确认，稍后重试 · '+reason
   job.controller=new AbortController()
   job.timer=setTimeout(()=>attempt(n+1),n?6000:1500)
  }
 }
 attempt(0)
}
export function applyChoice(value){
 const v=/^[a-f0-9]{32}$/.test(value)?value:null
 opt.checked=!!v
 if(visitor===v)return
 for(const job of pending){clearTimeout(job.timer);job.controller.abort()}
 pending.clear()
 visitor=v;session=null;start=null
 if(!v){status.textContent='玩法统计已关闭';return}
 status.textContent='正在确认上报…'
 session=id();start=document.hidden?null:Date.now();track('open',{copy:source})
}
export function init(value,choose){
 opt.onchange=()=>choose(opt.checked)
 applyChoice(value)
}
function flush(){
 if(!visitor||!start)return
 const seconds=Math.min(86400,Math.floor((Date.now()-start)/1000))
 if(seconds>0){track('active',{seconds});start=Date.now()}
}
setInterval(flush,60000)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();start=document.hidden?null:Date.now()})

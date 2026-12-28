import {publishableKey} from './public-config.mjs'
async function send(p){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000)
 try{
 const r=await fetch('https://zhunle-d4ggv95lr73ea2ed3.api.tcloudbasegateway.com/v1/rdb/rest/rpc/zhunle_collect',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+publishableKey,apikey:publishableKey},body:JSON.stringify({p}),signal:controller.signal,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok||await r.json()!==true)throw Error('unconfirmed')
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
<label><input type=checkbox id=stats> 自愿参与玩法统计</label>
<small>开启后记录随机访客及会话编号、时间、前台时长、造型、连击、结果、同题次数、成就、进入来源及分享操作。不会上传提问和照片。可随时关闭，反馈表不含统计编号。</small>`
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
export function track(kind,fields={}){
 if(visitor)send({kind,visitor,session,id:id(),...fields}).catch(()=>{})
}
function enable(v){
 visitor=v;session=id();start=document.hidden?null:Date.now();track('open',{copy:source})
}
try{const v=localStorage.getItem('zhOpt');if(v){opt.checked=true;enable(v)}}catch{}
opt.onchange=()=>{
 if(opt.checked)enable(id());else visitor=null
 try{if(visitor)localStorage.setItem('zhOpt',visitor);else localStorage.removeItem('zhOpt')}catch{}
}
function flush(){
 if(!visitor||!start)return
 let seconds=Math.min(86400,Math.floor((Date.now()-start)/1000))
 if(seconds>0){track('active',{seconds});start=Date.now()}
}
setInterval(flush,60000)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();start=document.hidden?null:Date.now()})

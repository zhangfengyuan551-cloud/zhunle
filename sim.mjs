import R from './rapier.mjs'
import {Quaternion,Euler,Vector3} from './three.mjs'
export const ready=R.init()
export const dt=1/120
export function point(i,j){
 const u=(i-5)/5,r=(1-u*u)**.62,t=j*Math.PI/6
 return [1.45*u,.72*r*Math.min(.91,Math.sin(t)),.87*u*u-.31+.59*r*Math.cos(t)]
}
export function release(taps,rand=Math.random){
 const rnd=()=>rand()-.5
 return [-1,1].map(s=>({
 p:[s*1.35,5.3+rnd()*.35,rnd()*.55],
 q:new Quaternion().setFromEuler(new Euler(rnd()*.55,s*1.25+rnd()*.38,rnd()*.31,'YXZ')),
 v:[-s*(1.15+rnd()*5.2),10.3+Math.min(12,taps)*.18+rnd()*1.5,rnd()*5.3],
 a:[rnd()*15,rnd()*12,rnd()*28]
 }))
}
export function cameraHeight(t,zoom=true){let u=zoom?Math.min(1,t/.42):0;return 10.5/(1+.23*u*u*(3-2*u))}
const up=new Vector3(0,1,0)
export function face(b){let q=b.rotation();return 1-2*(q.x*q.x+q.z*q.z)}
export function simulate(initial,collide=true,hit=()=>{}){
 const w=new R.World({x:0,y:-19,z:0}),ev=new R.EventQueue(true)
 w.timestep=dt;w.numSolverIterations=6
 const parts=new Map()
 for(let [x,y,z,a,b,c] of [[0,-.2,0,6,.2,6],[-4.2,4,0,.2,12,5],[4.2,4,0,.2,12,5],[0,4,-3.2,6,12,.2],[0,4,3.2,6,12,.2]]){
 let h=w.createCollider(R.ColliderDesc.cuboid(a,b,c).setTranslation(x,y,z).setRestitution(.27).setFriction(.57))
 parts.set(h.handle,-1)
 }
 const bodies=initial.map(({p,q,v,a},id)=>{
 let b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...p).setRotation(q).setLinvel(...v).setAngvel(new Vector3(...a)).setAngularDamping(1.05).setCcdEnabled(true))
 for(let i=0;i<10;i+=2){
 let pts=[]
 for(let j=i;j<=i+2;j++)for(let k=0;k<=6;k++)pts.push(...point(j,k))
 let desc=R.ColliderDesc.convexHull(new Float32Array(pts)).setFriction(.59).setRestitution(.295).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS)
 if(!collide)desc.setCollisionGroups(id?0x20002:0x10001)
 parts.set(w.createCollider(desc,b).handle,id)
 }
 return b
 })
 let quiet=0,steps=0,air=false,touch=false
 return {bodies,get air(){return air},get touch(){return touch},get steps(){return steps},
 tick(){
 steps++;w.step(ev)
 ev.drainCollisionEvents((a,b,start)=>{
 if(!start)return
 let pair=parts.get(a)>=0&&parts.get(b)>=0&&parts.get(a)!==parts.get(b)
 if(pair){touch=true;if(bodies.every(b=>b.translation().y>1.65))air=true}
 let speed=Math.max(...bodies.map(b=>new Vector3().copy(b.linvel()).length()))
 if(speed>1)hit(pair,speed)
 })
 quiet=bodies.every(b=>b.isSleeping()||(new Vector3().copy(b.linvel()).length()<.16&&new Vector3().copy(b.angvel()).length()<.27))?quiet+1:0
 return quiet>=24
 },free(){ev.free();w.free()}}
}
export function lens(cam,t,zoom,aspect){
 const width=cameraHeight(t,zoom)*Math.max(1,14*aspect/8.53)
 cam.left=-width/2;cam.right=width/2;cam.top=width/(2*aspect);cam.bottom=-cam.top;cam.updateProjectionMatrix()
}

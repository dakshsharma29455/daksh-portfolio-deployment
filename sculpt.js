(()=>{
const canvas=document.getElementById('sculpt'),c=canvas.getContext('2d'),toggle=document.getElementById('still')
const {PI,sin,cos,sqrt,exp,min,max,abs}=Math,P=PI*2
let seed=4901
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
let visible=true,spin=0,time=0,drag=null,prev=0,dirty=true
const media=matchMedia('(prefers-reduced-motion: reduce)')
let paused=media.matches
function status(){
 toggle.title=paused?'Play galaxy':'Pause galaxy'
 toggle.setAttribute('aria-label',toggle.title)
 toggle.innerHTML='<svg viewBox="0 0 20 20"><path stroke-width="2.5" d="'+(paused?'M6 4L15 10L6 16Z':'M7 4V16M13 4V16')+'"/></svg>'
}
toggle.onclick=()=>{paused=!paused;status()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,spin]}
canvas.onpointermove=e=>{if(drag){spin=drag[1]+(e.clientX-drag[0])*.006;dirty=true}}
canvas.onlostpointercapture=()=>drag=null
media.onchange=()=>{paused=media.matches;status()}
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas)
function size(){
 const box=canvas.getBoundingClientRect(),scale=min(1.75,devicePixelRatio||1)
 canvas.width=box.width*scale;canvas.height=box.height*scale
 dirty=true
}
addEventListener('resize',size)
function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,P);c.fillStyle=col;c.fill()}
const stars=Array.from({length:8700},(_,i)=>{
 const r=rand()**.83
 return [r,i%4*PI/2+r*5+(rand()-.5)*(.7+rand()**3*5),(rand()+rand()-1)*32,rand()]
})
// Scroll position drives the entire opening, so reversing scroll closes it exactly.
let opening=0,baseline=0,range=1
function measure(){
 const box=canvas.getBoundingClientRect()
 baseline=max(0,box.top+scrollY-innerHeight*.47)
 range=max(1,box.top+scrollY+box.height*.65-baseline)
}
measure()
addEventListener('resize',measure)
addEventListener('scroll',()=>{dirty=true},{passive:true})
function galaxy(t){
 const p=opening
 c.rotate(-.48+.43*p)
 const tilt=1.04-.83*p,ct=cos(tilt),st=sin(tilt)
 c.globalCompositeOperation='lighter'
 for(const [r,a,z,k] of stars){
 const q=a+t+.095*sin(time*2+r*3)+p*(3.1-1.35*r)
 const radius=302*(r+p*(.14+.45*r+.35*k*k))
 const v=sin(q)*radius, height=z*(1+p*3)
 const s=1/(1-(v*st+height*ct)/1350)
 const x=radius*cos(q)*s,y=(v*ct+height*st)*s
 const edge=min(1,max(0,(334-sqrt(x*x+y*y))/42))
 if(!edge)continue
 const d=(.32+2.35*k**6)*s
 c.globalAlpha=(.2+.8*k)*edge;c.fillStyle=r<.28?'#f4deb2':k>.76?'#dbfff5':'#73d7c4';c.fillRect(x,y,d,d)
 if(k>.965)dot(x,y,d*2.5,'#7de6dc22')
 }
 c.globalAlpha=1
 const light=c.createRadialGradient(0,0,0,0,0,112)
 light.addColorStop(0,'#fff4cd');light.addColorStop(.14,'#ffdaa695');light.addColorStop(1,'#ffd59600')
 c.globalAlpha=1-.88*p;c.scale(1,.63+.37*p);c.fillStyle=light;c.fillRect(-112,-112,224,224)
}
function tick(now){
 if(visible&&(dirty||(!paused&&now-prev>15))){
 if(!paused&&!drag)time+=min(65,now-prev)*P/60000
 if(!paused){
 const q=max(0,min(1,(scrollY-baseline)/range))
 opening=q*q*(3-2*q)
 }
 prev=now;dirty=false
 const {width:w,height:h}=canvas,s=min(w,h)/680
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(s,s)
 const glow=c.createRadialGradient(0,0,0,0,0,340)
 glow.addColorStop(0,'#65dec420');glow.addColorStop(.7,'#65dec40c');glow.addColorStop(1,'#65dec400')
 c.fillStyle=glow;c.fillRect(-340,-340,680,680)
 galaxy(time+spin)
 c.restore()
 }
 requestAnimationFrame(tick)
}
size();status();requestAnimationFrame(tick)
})()

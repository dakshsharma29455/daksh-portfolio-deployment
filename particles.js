(()=>{
const canvas=document.querySelector('#particles'),ctx=canvas.getContext('2d'),btn=document.querySelector('.control'),grip=document.querySelector('.art')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches,t=0,last=0,w,h,drag=null,offset=0,target=0,shift=0,dirty=true
const {sin,cos,pow,PI}=Math
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 const pixel=Math.min(1.65,devicePixelRatio||1)
 canvas.width=w*pixel;canvas.height=h*pixel
 ctx.setTransform(pixel,0,0,pixel,0,0);dirty=true
}
// A seeded spherical shell and a drifting foreground dust field.
let seed=189
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const points=Array.from({length:10900},()=>{
 const y=rand()*2-1,a=rand()*2*PI,r=Math.sqrt(1-y*y)
 return {x:r*cos(a),y,z:r*sin(a),spread:rand()**4,bright:rand(),speed:rand(),size:.42+2.25*rand()**3}
})
const dust=Array.from({length:1050},()=>[rand(),rand(),rand()**4,rand()])
function sprite(soft){
 const c=document.createElement('canvas');c.width=c.height=48
 const g=c.getContext('2d'),grad=g.createRadialGradient(24,24,0,24,24,24)
 grad.addColorStop(0,'white');grad.addColorStop(soft?.18:.27,soft?'#ffffff96':'#fffffffa')
 grad.addColorStop(soft?.55:.39,soft?'#ffffff3a':'#ffffff35');grad.addColorStop(1,'#ffffff00')
 g.fillStyle=grad;g.fillRect(0,0,48,48);return c
}
const sharp=sprite(false),blur=sprite(true)

const $=id=>document.getElementById(id)
const N=data.length, SUN=N, DURATION=10000
const chapters=[
 ...data.map(([name,tag,desc])=>[name,desc]),
 ['Let’s talk.','I’m looking for an AI/ML or full-stack engineering internship. I graduate in 2028.']
]
let scene=-1,elapsed=0,playing=false,clock=0,transition=0,goal=null
const intro=$('overview')
const tracks=chapters.slice(0,N).map(([title],i)=>{
 let button=document.createElement('button')
 button.setAttribute('aria-label','Show '+title)
 button.innerHTML='<i></i>';button.onclick=()=>choose(i)
 $('tracks').append(button);return button.firstChild
})
function shape(index){
 const image=document.createElement('canvas')
 image.width=720;image.height=336
 const g=image.getContext('2d')
 if(index===SUN){
 g.font='bold 246px Arial';g.fillStyle='white';g.textAlign='center';g.fillText('DS.',360,256)
 }else g.drawImage(illustrations[index],0,0)
 const pixels=g.getImageData(0,0,720,336).data,locations=[]
 for(let i=0;i<pixels.length;i+=4){
 if(pixels[i+3]>(index===1?241:84))locations.push(i/4)
 }
 return points.map((p,i)=>{
 const pos=locations[Math.floor(rand()*locations.length)]
 const scale=index===SUN?205:index===2?187:166
 return [(pos%720-360)/scale,(Math.floor(pos/720)-168)/scale,(rand()-.5)*.22,Math.min(1,pixels[4*pos+3]/190)]
 })
}
function updateTracks(){
 tracks.forEach((bar,i)=>bar.style.transform='scaleX('+(i<scene?1:i===scene?elapsed/DURATION:0)+')')
 $('pause').textContent=playing?'Pause':'Play'
}
function choose(i){
 if(i>N){exitTour();return}
 departure=positions[i]&&positions[SUN]?{dx:positions[i].x-positions[SUN].x,dy:positions[i].y-positions[SUN].y,r:positions[i].r}:null
 grip.classList.add('travelling');active=-1;keys.forEach(k=>k.classList.remove('lit'))
 $('tour').querySelector('.label').textContent=i===SUN?'Contact':names[i]+' · '+(i+1)+' / '+N
 $('closeTour').textContent='All planets'
 goal=shape(i);transition=performance.now();scene=i;elapsed=0;clock=transition;dirty=true
 const final=i===SUN
 if(final)playing=false
 $('story').innerHTML='<small>'+(final?'Daksh Sharma · B.Tech CSE':data[i][1])+'</small><h2>'+chapters[i][0]+'</h2><p>'+chapters[i][1]+'</p>'
 const actions=document.createElement('div');actions.className='projectActions'
 const a=document.createElement('a')
 if(final){
 a.href='mailto:dakshsharma2945@gmail.com?subject=Engineering%20internship';a.textContent='Email Daksh'
 }else{
 a.href='https://github.com/dakshsharma29455/'+data[i][5];a.target='_blank';a.rel='noopener noreferrer';a.textContent='View GitHub ↗'
 const details=document.createElement('button')
 details.textContent='Technical details';details.onclick=()=>{playing=false;updateTracks();openDetails[i]()}
 actions.append(a,details)
 }
 a.addEventListener('click',()=>{playing=false;updateTracks()})
 if(final){
 const social=document.createElement('a')
 social.href="https://www.linkedin.com/in/daksh-sharma-b28170368/"
 social.target='_blank';social.rel='noopener noreferrer';social.textContent='LinkedIn'
 actions.append(a,social)
 }
 $('story').append(actions)
 $('back').disabled=i===0;$('pause').hidden=final;$('next').textContent=final?'Replay':i===N-1?'Contact':'Next'
 updateTracks()
}
function exitTour(){
 scene=-1;goal=null;grip.classList.remove('travelling')
 nodes.forEach(b=>b.hidden=false);hovered=false;playing=false;dirty=true
 $('tour').hidden=true;intro.hidden=false;btn.hidden=false;(trigger||nodes[SUN]).focus({preventScroll:true})
}
$('next').onclick=()=>{if(scene===SUN){playing=true;choose(0)}else choose(scene+1)}
$('back').onclick=()=>choose(Math.max(0,scene-1))
$('closeTour').onclick=exitTour
$('pause').onclick=()=>{playing=!playing;clock=performance.now();updateTracks()}
document.addEventListener('keydown',e=>{
 if(scene<0||document.querySelector('dialog[open]'))return
 if(e.key==='Escape')exitTour()
 if(e.key==='ArrowRight')$('next').click()
 if(e.key==='ArrowLeft')$('back').click()
})
document.addEventListener('visibilitychange',()=>{clock=performance.now()})
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{if(scene>=0)exitTour()}))
function advance(now){
 if(scene<0||!playing)return
 if($('projects').getBoundingClientRect().bottom<100||$('projects').getBoundingClientRect().top>innerHeight-100){playing=false;updateTracks();return}
 elapsed+=Math.max(0,now-clock);clock=now
 if(elapsed>=DURATION)choose(scene+1)
 else tracks[scene].style.transform='scaleX('+elapsed/DURATION+')'
}

const names=['Earth','Mars','Saturn','Mercury','Venus','Neptune','Sun']
const colors=['#8edcd9','#eda183','#eed2a6','#b6c4c7','#e6c399','#8bafd8','#ffdfa0']
const nodes=names.map((name,i)=>{
 const b=document.createElement('button')
 b.className='world'+(i===SUN?' sun':'');b.style.setProperty('--tint',colors[i])
 b.innerHTML='<span>'+(i===SUN?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L20 12 7 20Z" fill="currentColor" stroke-linejoin="round"/></svg>':chapters[i][0])+'</span>'
 b.setAttribute('aria-label',name+' · '+(i===SUN?'Start full project tour':'Open '+chapters[i][0]))
 if(i!==SUN)b.replaceChildren()
 b.onclick=()=>startRide(i===SUN?0:i,i===SUN,b)
 grip.append(b);return b
})
let trigger,angle=0,positions=[],departure=null,hovered=false
function startRide(i,auto,button){
 trigger=button
 intro.hidden=true;$('tour').hidden=false;btn.hidden=true;playing=auto
 nodes.forEach(b=>b.hidden=true)
 choose(i)
 $('closeTour').focus({preventScroll:true})
 $('projects').scrollIntoView({block:'start',behavior:'instant'})
}
grip.addEventListener('pointerover',e=>{hovered=!!e.target.closest('button')})
grip.onpointerleave=()=>hovered=false
grip.addEventListener('pointermove',e=>{hovered=!!e.target.closest('button')})
const table=Float32Array.from({length:65536},rand)
function noise(x,y){
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
 a=a*a*(3-2*a);b=b*b*(3-2*b)
 let k=i+j*256
 return (1-b)*((1-a)*table[k&65535]+a*table[k+1&65535])+b*((1-a)*table[k+256&65535]+a*table[k+257&65535])
}
function fbm(x,y){
 let n=0,f=.52
 for(let i=0;i<6;i++){n+=f*noise(x,y);x=x*2.11+37;y=y*2.04+7;f*=.5}
 return n
}
// Render shaded spherical surfaces once, then move them in perspective.
function globe(id){
 const g=document.createElement('canvas'),s=448
 g.width=g.height=s
 const c=g.getContext('2d'),pixels=c.createImageData(s,s),p=pixels.data
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){
 let x=(i+.5)*2/s-1,y=(j+.5)*2/s-1,q=x*x+y*y
 if(q>1)continue
 let z=Math.sqrt(1-q),u=Math.atan2(x,z)+id*42,v=Math.asin(y),f=fbm(u*3+3,v*3+19),a=fbm(u*8+f,v*10),rgb
 if(id===0){
 const land=f>.52
 rgb=land?[90+a*85,132+a*75,95+a*60]:[13+f*50,62+f*102,116+f*130]
 const cloud=Math.min(1,Math.max(0,(fbm(u*5+f*3,v*11+f*2)-.54)*5))
 rgb=rgb.map(k=>k+(248-k)*cloud)
 }else if(id===1){
 let l=f*.68+a*.55+.32
 rgb=[227*l,116*l*l,79*l*l]
 }else if(id===2){
 let band=.83+.09*sin(47*v+f)+.055*sin(124*v)+.12*cos(14*v)+a*.12
 rgb=[248*band,207*band,155*band]
 }else if(id===3){
 let k=.55+.55*a;rgb=[165*k,174*k,176*k]
 }else if(id===4){
 let k=.72+.29*f+.12*sin(v*17+a*5);rgb=[241*k,190*k,126*k]
 }else if(id===5){
 let k=.73+.16*sin(v*21+f)+.2*a;rgb=[76*k,135*k,212*k]
 }else{
 let k=fbm(u*22+a*3,v*24+f*3)
 rgb=[255,127+111*k+63*z,39+102*k+75*z]
 }
 let light=id===SUN?1:.72+.35*z
 let idx=4*(i+j*s)
 for(let n=0;n<3;n++)p[idx+n]=rgb[n]*light+(id===SUN?0:Math.pow(1-z,3)*(n===0?115:165))
 p[idx+3]=Math.min(255,(1-q)*s*90)
 }
 c.putImageData(pixels,0,0);return g
}
const globes=names.map((_,i)=>globe(i))
function halo(x,y,r,color){
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color+'90');g.addColorStop(.36,color+'32');g.addColorStop(1,color+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function planet(i,x,y,r,light=-2.3){
 ctx.save()
 ctx.translate(x,y)
 const tilt=[-.22,.08,-.37,.1,-.13,.14,0][i]
 ctx.rotate(tilt)
 const a=light-tilt,dx=cos(a),dy=sin(a)
 halo(0,0,r*(i===SUN?3.15:1.48),i===SUN?'#f8aa5f':colors[i])
 function rings(start){
 for(let k=0;k<24;k++){
 const d=1.21+k*.03
 ctx.beginPath();ctx.ellipse(0,0,r*d,r*d*.255,0,start,start+PI)
 ctx.lineWidth=Math.max(.44,r*.029)
 ctx.strokeStyle=k===15||k===16?'#241c1690':'rgba(231,208,170,'+(.48+.2*cos(k*.48))+')'
 ctx.stroke()
 }}
 if(i===2)rings(PI)
 ctx.drawImage(globes[i],-r,-r,r*2,r*2)
 ctx.beginPath();ctx.arc(0,0,r,0,2*PI)
 if(i!==SUN){
 const night=ctx.createRadialGradient(dx*r*.77,dy*r*.77,0,dx*r*.77,dy*r*.77,1.76*r)
 for(const [p,c] of [[0,'#fff1d52a'],[.33,'#00050a03'],[.55,'#080e164d'],[.72,'#030710cb'],[1,'#010711ef']])night.addColorStop(p,c)
 ctx.fillStyle=night;ctx.fill()
 const edge=ctx.createLinearGradient(-dx*r,-dy*r,dx*r,dy*r)
 edge.addColorStop(0,colors[i]+'29');edge.addColorStop(.52,colors[i]+'52');edge.addColorStop(1,'#fff2d9df')
 ctx.strokeStyle=edge;ctx.lineWidth=Math.max(.65,r*.018);ctx.stroke()
 if(i===2)rings(0)
 }else{
 ctx.strokeStyle='#ffedb6';ctx.shadowBlur=r*.24;ctx.shadowColor='#ffb354';ctx.lineWidth=1.7;ctx.stroke()
 ctx.shadowBlur=0
 for(let k=0;k<280;k++){
 const p=points[k],u=p.speed*PI*2+t*.45,l=r*(1+.22*p.spread*(.6+.4*sin(t*8+k)))
 ctx.globalAlpha*=.72;ctx.fillStyle='#ffd296';ctx.fillRect(cos(u)*l,sin(u)*l,.8,.8);ctx.globalAlpha/=.72
 }
 }
 ctx.restore()
}
const legend=document.createElement('div')
legend.className='planetKey'
legend.setAttribute('role','group')
legend.setAttribute('aria-label','Choose a project')
let active=-1
const keys=nodes.slice(0,N).map((world,i)=>{
 const key=document.createElement('button')
 key.style.setProperty('--tone',colors[i])
 key.innerHTML='<span class=planetName>'+names[i]+'</span><strong>'+chapters[i][0]+'</strong><span class=projectType>'+data[i][1]+'</span>'
 key.onclick=()=>startRide(i,false,key)
 legend.append(key)
 for(const el of [world,key]){
 const highlight=on=>{
 active=on?i:-1;dirty=true
 key.classList.toggle('lit',on)
 }
 el.onpointerenter=()=>highlight(true)
 el.onpointerleave=()=>highlight(false)
 el.onfocus=()=>highlight(true)
 el.onblur=()=>highlight(false)
 }
 return key
})
intro.append(legend);grip.append(btn)
function solar(box,cx,cy,scale,alpha){
 ctx.save();ctx.globalAlpha=alpha
 const rot=-.30+shift*.16,ratio=.705+shift*.08
 const radii=[.76,.94,1.12,.40,.58,1.32]
 const map=(i,a)=>{
 const d=radii[i]*scale,X=d*cos(a),Y=d*ratio*sin(a)
 return {x:cx+X*cos(rot)-Y*sin(rot),y:cy+X*sin(rot)+Y*cos(rot),r:scale*[.102,.087,.09,.064,.086,.094][i]*(1+.13*sin(a))}
 }
 for(let i=0;i<N;i++){
 const d=radii[i]*scale
 ctx.beginPath();ctx.ellipse(cx,cy,d,d*ratio,rot,0,2*PI)
 const grad=ctx.createLinearGradient(cx+d*.3,cy-d*ratio,cx-d*.3,cy+d*ratio)
 grad.addColorStop(0,active===i?colors[i]+'65':'#b3d9d219')
 grad.addColorStop(1,active===i?colors[i]+'d9':'#c9e7df65')
 ctx.strokeStyle=grad;ctx.lineWidth=active===i?1.4:1;ctx.stroke()
 }
 const coords=[3.35,5.45,1.25,4.4,2.3,.18].map((a,i)=>map(i,a+angle+offset))
 coords.push({x:cx,y:cy,r:scale*.145})
 positions=coords
 coords.forEach(({x,y,r},i)=>{
 const b=nodes[i],size=Math.max(44,r*2.2)
 if(active===i)halo(x,y,r*1.5,colors[i])
 planet(i,x,y,r,Math.atan2(cy-y,cx-x))
 if(scene!==-1)return
 b.style.width=b.style.height=size+'px'
 b.style.setProperty('--planet-d',(r*2+4)+'px')
 b.style.transform='translate3d('+(x-box.left-size/2)+'px,'+(y-box.top-size/2)+'px,0)'
 })
 ctx.restore()
}
function draw(){
 const now=performance.now(),mobile=w<=850
 const box=grip.getBoundingClientRect(),usable=box.height
 const cx=box.left+box.width*.5,cy=box.top+usable*.5
 const scale=scene<0?Math.min(box.width/2.98,usable/2.43):Math.min(box.width/2.56,usable/2.18)
 const time=paused||reduced.matches?1:Math.min(1,Math.max(0,(now-transition)/1600))
 const ease=x=>x*x*(3-2*x)
 const mix=ease(time),fly=ease(Math.min(1,time*1.8))
 const glowY=Math.min(cy,h*.42),star=ctx.createRadialGradient(cx,glowY,0,cx,glowY,Math.max(w*.62,500))
 star.addColorStop(0,'#152122');star.addColorStop(.55,'#0c1114');star.addColorStop(1,'#090a0b')
 ctx.fillStyle=star;ctx.fillRect(0,0,w,h)

 ctx.globalCompositeOperation='lighter'
 for(const [u,v,k,b] of dust){
 const x=((u+t*.024*(1+k))%1)*w,y=((v+1-t*.003%1+1)%1)*h
 const s=(1+10*k)*(mobile?.7:1)
 ctx.globalAlpha=.1+.47*b
 ctx.drawImage(k>.25?blur:sharp,x,y,s,s)

 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 ctx.save()
 ctx.beginPath();ctx.rect(box.left,box.top,box.width,usable);ctx.clip()
 if(box.bottom<0||box.top>h){ctx.restore();return}
 if(scene<0){solar(box,cx,cy,scale,1);ctx.restore();return}
 if(fly<1)solar(box,cx,cy,Math.min(box.width/2.98,usable/2.43),1-fly)
 const R=scale*.82
 if(scene<N){
 const from={x:cx+(departure?.dx||0),y:cy+(departure?.dy||0),r:departure?.r||scale*.12}
 const X=from.x+(cx-from.x)*fly,Y=from.y+(cy-from.y)*fly
 const r=from.r+(R*(scene===2?.68:1)-from.r)*fly
 ctx.save();ctx.globalAlpha=1-.94*ease(Math.max(0,(time-.44)/.56))
 planet(scene,X,Y,r);ctx.restore()
 }
 const reveal=ease(Math.max(0,(time-.44)/.56))
 const yaw=.23*sin(t*2+shift),sy=sin(yaw),cyaw=cos(yaw)
 ctx.globalCompositeOperation='lighter'
 for(let i=0;i<(mobile?4900:9400);i++){
 const p=points[i],to=goal[i],q=to[0]*reveal+(1-reveal)*p.x,r=to[1]*reveal+(1-reveal)*p.y
 const depth=to[2]*reveal+(1-reveal)*p.z,k=1/(1-.23*(q*sy+depth*cyaw))
 const jitter=.006+.36*sin(reveal*PI)
 const X=cx+R*k*(q*cyaw-depth*sy+jitter*p.x),Y=cy+R*k*(r+jitter*p.y)
 const s=(mobile?1.5:2.35)*p.size
 ctx.globalAlpha=reveal*Math.min(1,(.32+p.bright*.88)*to[3])
 ctx.drawImage(sharp,X-s/2,Y-s/2,s,s)
 }
 ctx.restore()
}
function frame(now){
 if(now-last>35&&(dirty||(!paused&&scene<0)||playing||(!paused&&now-transition<1650))){
 if(scene<0&&active<0&&!paused&&!hovered&&!drag&&!grip.querySelector(':focus-visible'))angle+=Math.min(75,now-last)*.000079
 advance(now)
 if(!paused&&(scene<0||playing)){t+=Math.min(70,now-last)*.00014;shift+=(target-shift)*.065}
 last=now;dirty=false;draw()
 }
 requestAnimationFrame(frame)
}
function icon(){btn.title=paused?'Play background':'Pause background';btn.setAttribute('aria-label',btn.title);btn.innerHTML='<svg viewBox="0 0 20 20"><path stroke-width="2.5" d="'+(paused?'M6 4L15 10L6 16Z':'M7 4V16M13 4V16')+'"/></svg>'}
btn.onclick=()=>{paused=!paused;icon()}
grip.onpointerdown=e=>{if(e.target===grip&&scene<0){grip.setPointerCapture(e.pointerId);drag=[e.clientX,offset]}}
grip.onpointermove=e=>{if(drag){offset=drag[1]+(e.clientX-drag[0])*.012;dirty=true}}
grip.onlostpointercapture=()=>drag=null
addEventListener('pointermove',e=>target=(e.clientX/w-.5)*.5)
addEventListener('resize',resize)
addEventListener('scroll',()=>{dirty=true},{passive:true})
reduced.onchange=()=>{paused=reduced.matches;icon()}
resize();icon();draw();requestAnimationFrame(frame)
})()

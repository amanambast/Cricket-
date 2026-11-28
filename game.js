import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
renderer.setClearColor(0x87c9e8);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x87c9e8);
scene.fog=new THREE.Fog(0x87c9e8,35,95);
const camera=new THREE.PerspectiveCamera(48,1,.1,150);
camera.position.set(0,8,20); camera.lookAt(0,1,0);
scene.add(new THREE.HemisphereLight(0xffffff,0x315c37,2));
const sun=new THREE.DirectionalLight(0xffffff,2.1);sun.position.set(-8,18,10);sun.castShadow=true;scene.add(sun);
function mat(color,roughness=.8){return new THREE.MeshStandardMaterial({color,roughness});}
function box(w,h,d,color,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
const ground=new THREE.Mesh(new THREE.CircleGeometry(42,80),mat(0x25834a));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const inner=new THREE.Mesh(new THREE.CircleGeometry(23,80),mat(0x2e9652));inner.rotation.x=-Math.PI/2;inner.position.y=-.1;scene.add(inner);
const pitch=box(4,.12,19,0xc5a477,0,.02,0);
for(let z of [-8.5,8.5]){for(let x of [-.55,0,.55])box(.09,1.15,.09,0xf1e7ce,x,.62,z);box(1.8,.05,.12,0xffffff,0,.1,z);}
for(let i=0;i<36;i++){let a=i/36*Math.PI*2;let post=box(.16,1.6,.16,0xeeeeee,Math.sin(a)*31,.8,Math.cos(a)*31);}
for(let i=0;i<12;i++){let a=i/12*Math.PI*2;let stand=box(7,2.2,1.4,0x526477,Math.sin(a)*35,1.1,Math.cos(a)*35);stand.rotation.y=-a;}
function person(x,z,shirt){let g=new THREE.Group();let body=new THREE.Mesh(new THREE.CylinderGeometry(.28,.36,.9,10),mat(shirt));body.position.y=1.25;g.add(body);let head=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10),mat(0xb87951));head.position.y=1.9;g.add(head);let legs=new THREE.Mesh(new THREE.BoxGeometry(.45,.75,.25),mat(0x202b36));legs.position.y=.45;g.add(legs);g.position.set(x,0,z);scene.add(g);return g;}
const batter=person(0,6.6,0x163d9b);batter.scale.set(1.05,1.05,1.05);
const bowler=person(0,-7.5,0xd13e36);
const bat=box(.16,1.45,.22,0xc58a3c,.48,1.15,6.3);bat.rotation.z=-.35;
const ball=new THREE.Mesh(new THREE.SphereGeometry(.18,16,16),mat(0xc92828,.35));scene.add(ball);ball.visible=false;
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.35,20),new THREE.MeshBasicMaterial({color:0x142519,transparent:true,opacity:.35}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.01;scene.add(shadow);
let state='ready',frame=0,ballStart=0,shot='drive',score=0,wickets=0,balls=0,runsThis=0,paused=false,flight=null;
const $=s=>document.querySelector(s);
function updateScore(){ $('#runs').textContent=`${score}/${wickets}`;$('#overs').textContent=`${Math.floor(balls/6)}.${balls%6}`;$('#rr').textContent=balls?((score/(balls/6||1))).toFixed(2):'0.00';}
function say(t){$('#message').textContent=t;}
function showResult(t){$('#result').textContent=t;setTimeout(()=>{$('#result').textContent='';},1250);}
function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);resize();
function startBall(){if(paused||state==='bowling'||state==='hit')return;if(balls>=120||wickets>=10){say('Innings complete! Restart to play again.');return;}state='bowling';frame=0;ball.visible=true;ball.position.set(0,.35,-8.2);ballStart=performance.now();$('#hint').textContent='BALL INCOMING — TIME YOUR SHOT!';say('Choose DEFEND, DRIVE, LOFT or PULL as the ball approaches.');}
function choose(s){shot=s;document.querySelectorAll('.shot').forEach(b=>b.classList.toggle('active',b.dataset.shot===s));}
document.querySelectorAll('.shot').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.shot)));
$('#bowlBtn').addEventListener('click',startBall);
function hit(){if(state!=='bowling')return;state='hit';const power=Number($('#power').value)/100;let timing=Math.abs(ball.position.z-5.7);let quality=Math.max(0,1-timing/2.4);let base={defend:1,drive:2,loft:4,pull:3}[shot];let total=quality*power*base;let r=total>3.45?6:total>2.35?4:total>1.25?2:total>.55?1:0;
if(quality<.18){r=0;wickets++;showResult('BOWLED!');say('Too late or too early. Wicket!');}
else{score+=r;showResult(r===6?'SIX!':r===4?'FOUR!':`${r} RUN${r===1?'':'S'}`);say(`Shot timing ${(quality*100)|0}% • ${r} run(s)`);}
balls++;updateScore();ball.visible=false;state='ready';$('#hint').textContent='READY FOR NEXT BALL';}
window.addEventListener('keydown',e=>{if(e.code==='Space')hit();if(e.key==='1')choose('defend');if(e.key==='2')choose('drive');if(e.key==='3')choose('loft');if(e.key==='4')choose('pull');});
canvas.addEventListener('pointerdown',()=>{if(state==='bowling')hit();});
$('#pauseBtn').onclick=()=>{paused=true;$('#pauseOverlay').classList.remove('hidden');};
$('#resumeBtn').onclick=()=>{paused=false;$('#pauseOverlay').classList.add('hidden');};
$('#restartBtn').onclick=()=>{score=0;wickets=0;balls=0;updateScore();ball.visible=false;state='ready';paused=false;$('#pauseOverlay').classList.add('hidden');say('New innings started. Tap NEXT BALL.');};
choose('drive');updateScore();
function animate(now){requestAnimationFrame(animate);if(!paused){if(state==='bowling'){let t=Math.min((now-ballStart)/1500,1);ball.position.set(Math.sin(t*4)*.15,.35+Math.sin(t*Math.PI)*.15,-8.2+t*14);shadow.position.x=ball.position.x;shadow.position.z=ball.position.z;if(t>=1)hit();}if(state==='hit'){/* result is resolved at contact; ball animation is kept simple */}}
renderer.render(scene,camera);}
requestAnimationFrame(animate);

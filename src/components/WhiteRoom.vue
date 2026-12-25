<script setup>
import {onMounted,ref,watch} from 'vue'
import {useGameStore} from '../stores/game'
const store=useGameStore()
const emit=defineEmits(['close'])
const modal=ref()
const canvas=ref()
const replay=ref(false)
const answer=ref('')
const part=ref(0)
const records=[
 ['#103　载入前墙面已写入 11.04。更换日期参数，墙面同步改变。','模板写入'],
 ['#109　空房校准。起点 00，向前七步，坐标再次归零。','空间规则'],
 ['#116　餐盘换边三次。每次她都把碗推开，把勺子留下。','个人偏好']
]
function draw(){
const w=1080,h=570,c=canvas.value.getContext('2d'),q=replay.value?.87:.19
if(!c)return
const C=Math.cos,S=Math.sin,TAU=2*Math.PI,clock=0
const ease=t=>Math.max(0,Math.min(1,t))
const rand=i=>Math.abs(S(i*721.129)*3104)%1
function rect(x,y,b,d,col){c.fillStyle=col;c.fillRect(x,y,b,d)}
function path(points,fill,stroke,width){
 c.beginPath()
 points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}

const D=1.63+q*6.5,H=1.25+.24*q,X=-.38+.88*q,F=Math.min(w*1.1,h*1.24),aim=.843+.45*q,tilt=Math.atan((H-aim)/D),cs=C(tilt),sn=S(tilt);
function P(x,y,z){let d=(D+z)*cs+(H-y)*sn;return [w*.5+F*(x-X+X*(z+D)/D)/d,h*.46+F*((H-y)*cs-(D+z)*sn)/d]}
function poly(v,f,l=null,a=1){path(v.map(k=>P(...k)),f,l,a)}
function plane(x,y,z,b,d,col){poly([[x,y,z],[x+b,y,z],[x+b,y+d,z],[x,y+d,z]],col)}
function flat(x,y,z,b,d,col){poly([[x,y,z],[x+b,y,z],[x+b,y,z+d],[x,y,z+d]],col)}
function grad(p,r,cols){let g=c.createLinearGradient(...P(...p),...P(...r));cols.forEach((v,k)=>g.addColorStop(k/(cols.length-1),v));return g}
function ellipse(x,y,z,b,d,col){let a=[];for(let j=0;j<52;j++)a.push([x+C(j*TAU/52)*b,y,z+S(j*TAU/52)*d]);poly(a,col)}
function shadow(x,y,z,b,d){
 const [u,v]=P(x,y,z),rx=Math.max(1,Math.abs(P(x+b,y,z)[0]-u)),ry=Math.max(1,Math.abs(P(x,y,z+d)[1]-v))
 c.save();c.translate(u,v);c.scale(rx,ry)
 const soft=c.createRadialGradient(0,0,0,0,0,1)
 soft.addColorStop(0,'#13262a70');soft.addColorStop(1,'#13262a00')
 rect(-1,-1,2,2,soft);c.restore()
}
function cub(x,y,z,b,d,e,top,front,side){plane(x,y,z,b,d,front);let k=x+(X>x?b:0);poly([[k,y,z],[k,y,z+e],[k,y+d,z+e],[k,y+d,z]],side);flat(x,y+d,z,b,e,top)}
rect(0,0,w,h,'#b0c0be');
plane(-10,-5,3.2,20,12,grad([0,0,3.2],[0,3,3.2],['#798885','#c8d2cc','#e1e5dc','#a5b1af']));
for(let j=-4;j<=4;j++)plane(j*.98-.25,0,3.2,.007,3.1,'#53696330');
plane(-3,0,3.19,6,.105,'#718380');
flat(-10,0,-Math.min(D-.12,4),20,Math.min(D-.12,4)+3.2,grad([0,0,3.2],[0,0,-1],['#738382','#c1c9c0','#e1ded1','#abb6ad']));
if(D>2.8){for(let a of [-1,1]){let x=a*2.65;poly([[x,0,3.2],[x,3,3.2],[x,3,-2.45],[x,0,-2.45]],grad([x,0,3.2],[x,2,0],['#899897','#dae0d7']));}
flat(-3,3,-2.45,6,5.65,'#9da9a8');flat(-1.12,2.98,-.2,2.24,.68,'#fafcf2')}
poly([[-2.6,.001,1.3],[-2.6,.001,-.4],[1.9,.001,-1.9],[2.3,.001,-.45]],'#fffbdc4d');
shadow(.22,0,.15,1.44,.82);
for(let a of [-1,1])for(let b of [-1,1]){let x=.28+a*.197,z=.78+b*.192;shadow(x,0,z,.105,.094);cub(x,0,z,.031,b>0?.88:.43,.031,'#909996','#555f5c','#414a49')}
cub(.05,.42,.54,.49,.045,.48,'#adb6aa','#737d72','#647368');
cub(.048,.636,.953,.49,.235,.04,'#b6bcae',grad([0,.63,1],[0,.87,1],['#88968b','#acb7aa']),'#5d6d65');
for(let a of [-1,1])for(let b of [1,-1]){let x=a*.65,z=b*.34;shadow(x,0,z,.15,.1);cub(x,0,z,.044,.74,.045,'#798486','#596763','#3e504f')}
cub(-.69,.64,-.371,1.39,.081,.75,'#938777','#695444','#554337');
cub(-.74,.713,-.42,1.48,.054,.84,grad([-.73,0,0],[.72,0,0],['#eee3c9','#cfba99','#a89175']),'#937e62','#786548');
for(let j=0;j<60;j++)flat(-.73,.768,rand(j)*.82-.41,1.44,.0014,'#614e3826')
const branch=replay.value && part.value===2 && store.choices.mayaBowl
if(!branch){
shadow(.036,.769,-.045,.24,.16);shadow(.005,.769,-.05,.113,.084);
let ceramic=grad([-.13,.8,0],[.13,.8,0],['#919d96','#e5e5d9','#abb6b1','#697a78','#929f97']);
for(let k=0;k<42;k++){let a=k/41;ellipse(0,.77+.109*a,-.05,.056+.086*Math.sqrt(a),.056+.086*Math.sqrt(a),ceramic)}
ellipse(0,.88,-.05,.143,.143,'#fffdf0');ellipse(0,.881,-.05,.136,.136,'#909689');ellipse(0,.882,-.05,.127,.123,grad([-.11,.88,0],[.12,.88,0],['#b6ad59','#938339','#69562a']));
for(let j=0;j<12;j++)ellipse(S(j*4)*.091,.883,-.053+C(j*7)*.064,.006,.004,'#717334');
let [bx,by]=P(0,.89,0);for(let j=0;j<4;j++){let pts=[];for(let k=0;k<35;k++){let a=k/35;pts.push(P((j-2)*.028+.017*S(a*6+clock+j),.89+a*.18,-.05))}path(pts,null,'#fffffa27',Math.max(.5,F*.004/D))}
}else if(branch==='ask'){
shadow(.04,.77,0,.19,.045)
path([P(-.08,.778,0),P(.19,.778,.06)],null,'#46565b',5)
ellipse(-.09,.78,0,.055,.035,'#65747a')
ellipse(-.09,.782,0,.047,.026,'#c4ced0')
}
if(D>3.25){let a=ease((D-3.25)/2);c.save();c.globalAlpha=a;
let left=P(-1.87,1,-2.5)[0],right=P(1.87,1,-2.5)[0],top=P(0,2.4,-2.5)[1],bot=P(0,.36,-2.5)[1];
rect(0,0,w,h,'#10333822');path([[left,top],[left+(right-left)*.19,top],[left+(right-left)*.52,bot],[left+(right-left)*.4,bot]],'#fdffeb0e');
for(let [x,y,b,d] of [[0,0,left,h],[right,0,w,h],[0,0,w,top],[0,bot,w,h]])if(b>0&&d>0)rect(x,y,b,d,'#111c20');
c.strokeStyle='#3f4f50';c.lineWidth=7;c.strokeRect(left,top,right-left,bot-top);c.strokeStyle='#0c1419';c.lineWidth=3;c.strokeRect(left-5,top-5,right-left+10,bot-top+10);
if(top>30){c.fillStyle='#aec6bb';c.font='12px monospace';c.fillText('OBSERVATION  /  MAYA     117',left+5,top-17)}
c.restore()}
let g=c.createRadialGradient(w*.5,h*.43,h*.14,w*.5,h*.43,Math.max(w,h)*.72);g.addColorStop(0,'#16212600');g.addColorStop(1,'#08191eac');rect(0,0,w,h,g);}

onMounted(()=>{modal.value.showModal();draw()})
watch([replay,part,()=>store.choices.mayaBowl],draw)
function classify(s){
 if(s!==records[part.value][1]){answer.value='看哪项在没有人时也会发生，再比较换边后的动作。';return}
 answer.value=''
 store.setChoice('mayaReplay'+part.value,true)
 if(part.value<2)part.value++
}
</script>
<template>
<dialog ref="modal" @keydown.stop @cancel.prevent="emit('close')" aria-label="白色房间">
<header>PERSEPHONE　/　{{replay?'历史观察　·　只读':'环境重建　·　对象层未载入'}}<button @click="emit('close')">返回对话 ×</button></header>
<canvas ref="canvas" width="1080" height="570" aria-label="白色房间里一张桌，一把椅子，一碗豌豆汤。"></canvas>
<p v-if="!replay">桌上只有一碗汤。椅子朝着这边。墙面上没有门。<br><button @click="replay=true">看旧片段</button></p>
<template v-else>
<p>{{records[part][0]}}</p>
<button v-for="[,s] in records" :key="s" @click="classify(s)">{{s}}</button>
<p role="status">{{answer}}</p>
<div v-if="store.choices.mayaReplay2 && part===2">
<p>重复行为无法证明原始记忆。模拟分支　／　不会写入当前对象。</p>
<button @click="store.setChoice('mayaBowl','ask')">请她自己决定</button><button @click="store.setChoice('mayaBowl','remove')">替她拿走</button>
<p v-if="store.choices.mayaBowl">{{store.choices.mayaBowl==='ask'?'Maya　“汤端走吧。勺子留下。我想在桌上敲两下。”':'桌面空了。Maya　“……勺子也拿走了吗？”'}}</p>
</div>
<button v-if="store.choices.mayaMother && store.choices.sunBack" @click="store.setChoice('mayaForgiveness',true)">问起母亲</button><p v-if="store.choices.mayaForgiveness">Maya　“我不恨她了。那碗汤，我还是不想喝。”</p>
<button @click="replay=false;part=0;answer=''">返回重建画面</button></template>
<details v-if="store.choices.sunBack && !store.choices.trace_expired"><summary>询问 Maya　／　白大褂口袋里装的是什么？</summary>
<p>Maya　“太阳。她得把笔都拿出来才塞得下。后来右边破了，她拿手术线缝的。”</p></details>
<details v-if="store.choices.c4_entered"><summary>只读快照　／　封存前的处置记录</summary>
<button @click="store.addEvidence('ev_kessler_queue')">查看队列</button><button @click="store.addEvidence('ev_maya_reset_log')">查看重置摘要</button>
<p v-if="store.evidenceIds.includes('ev_kessler_queue')">Maya-13-7-19　暂停　／　等待操作员。队列未取消。</p>
<p v-if="store.evidenceIds.includes('ev_maya_reset_log')">最近重置 #117　2024-09-30 02:14　原因栏空白。</p>
</details>
<details><summary>本机缓存　／　2018 年维修通知</summary>
<p>暮色论坛 · R06　回复你的留言「借把小十字」<br>陈默　背盖两颗螺丝一黑一银。你修的，我认得。</p>
<button @click="store.setChoice('oldAliasSeen',true)">核对本机别名</button>
<p v-if="store.choices.oldAliasSeen">借把小十字　↔　F41　／　邻居留言：门铃什么时候修？</p>
<button v-if="store.choices.oldAliasSeen" @click="store.setChoice('leaseSeen',true)">同址附件 · 2022</button>
<p v-if="store.choices.leaseSeen">共同续约　／　陈默　关系　伴侣</p></details>
</dialog>
</template>
<style scoped>
dialog{background:#10191b;color:#c4d7ce;width:min(92vw,880px);box-sizing:border-box;padding:18px;border:1px solid #506265;font:14px/1.75 Consolas,"Microsoft YaHei",sans-serif}
dialog::backdrop{background:#020505eb}canvas{display:block;width:100%;max-height:48vh;object-fit:contain;background:#10191b}
header{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
button{color:inherit;font:inherit;background:#192628;border:1px solid #546865;margin:4px;padding:6px 12px}button,summary{cursor:pointer}button:hover{background:#304848}
</style>

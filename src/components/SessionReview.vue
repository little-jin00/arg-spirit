<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useGameStore } from '../stores/game'
import { EVIDENCE } from '../data/evidence'
import { FILES } from '../data/terminalFiles'
import { blocked, manifest, notes, ports, resolve } from '../data/disposition'
import InkTrace from './InkTrace.vue'
import IncidentFiles from './IncidentFiles.vue'

const props=defineProps({ files:Boolean })
const emit=defineEmits(['close','maya','finish'])
const store=useGameStore()
const c=computed(()=>store.choices)
const ids=computed(()=>store.evidenceIds)
const step=computed(()=>c.value.reviewStep ?? (c.value.c5_1_continue?5:0))
const drawer=ref(props.files)
const modal=ref()
const clock=ref(Date.now())
let interval
onMounted(()=>{
  modal.value.showModal()
  interval=setInterval(()=>{clock.value=Date.now()},1000)
})
onUnmounted(()=>clearInterval(interval))
const remaining=computed(()=>store.timerStart===null?null:Math.max(0,store.timerDuration+store.timerStart-clock.value))
const stages=['来源复核','本机通信','未发送','折返','接听记录','处置授权']
const fragments=[
 ['白大褂袖口有一小块蓝墨水','莱娜','Voss · 洗衣单　研究服袖口，蓝墨。'],
 ['两下很快，第三下隔得很久','E-13','本机便签　门铃又坏了。陈默，听见两短一迟就给我开门。'],
 ['胸口别着记者证','模板','overlay_v4 · 样例身份／职业：记者。无原始记忆编号。'],
 ['手按下拒接键','莱娜','E-09 · 值班对讲　拒接。'],
 ['第二遍盐','E-13','私人邮件 · 陈默　下次你在旁边看着我放盐。'],
 ['一件黄色雨衣','待定','源文件损坏。未找到索引。']
]
const sources=['E-13','莱娜','模板','待定']
const picked=ref(Math.max(0,fragments.findIndex((_,i)=>!c.value.fragmentMatches?.includes(i))))
const assigned=computed(()=>c.value.fragmentMatches || [])
const timeline=['10-06 22:13　打开原信 · 新建回复','10-07 20:56　最后编辑','10-07 21:40　东侧员工通道进入','10-07 22:06　搜索 陈默／余晖乐园／旋转木马','10-07 23:47　会话中断']
const aligned=computed(()=>c.value.aligned || 0)
const hint=ref('')
const port=ref('')
const note=ref('')
const copy=ref(null)
const order=ref(manifest(ids.value))
const confirm=ref(false)
const beforeDisconnect=ref('')
const detached=ref(false)
const trialHint=ref('')
function traceInput(s){
  if(!detached.value){beforeDisconnect.value=s;return}
  store.setChoice('sourceTest',[beforeDisconnect.value,s])
}
function restoreTrial(i){
  if(i!==1){trialHint.value=i===0?'试录时间与维修回执不符。':'设备与尾段长度均不符。';return}
  store.setChoice('trialHeard',true)
  trialHint.value=''
}
const result=computed(()=>c.value.sessionResult)
const frame=ref(0)
const preview={ A1:'交出唯一的值班台席位。E-13 维生继续。', A2:'陈默 · E-12　／　仅有一个唤醒配额。选择附言时将附带 R06 维修登记。', B:'Maya 请求删除原分区，不留副本。', C:'卸载 E-09 覆盖层。未能确认记忆可恢复。', D:'仅发送脱敏摘要。私信、照片、医疗原件及便笺不随附。按下列次序尝试发送。', 放弃:'关闭输入。未执行的处置将被撤销。' }
const basis=computed(()=>({
 A1:['值班台移交 · E-09','接听记录 / 旧值班室对讲',c.value.dualSigned?'例外签批已核实。签批不能证明当时的动机。':'签批责任未核。可查入场复核和旧件返修。'],
 A2:['申请唤醒 · B-4',c.value.receiptS12Matched?'接收联 S12':ids.value.includes('ev_e13_brain_log')?'神经日志 / brain.log':ids.value.includes('ev_kessler_queue')?'删除队列':'床位索引待核','核验只能确认身份，无法还原途中路线。'],
 B:['删除原分区，不保留副本。','白色房间 / Maya 本人','导出会额外留下一份数据。未取得保留副本的许可。'],
 C:['解除覆盖 · 保留宿主','来源复核 / 输入追踪',c.value.sourceTest?'断开后仍有本地输入。原有记忆能恢复多少，无法评估。':'尚未模拟断开外部接口。可回到来源复核测试。'],
 D:['向报社外发脱敏摘要','证据板 / 事件附件','接收端逐份确认。提交次序会影响中断前能送达的材料。'],
 放弃:['主动结束连接','当前会话 / 本机输入','不发出处置指令。断开后无法继续查看床旁状态。']
}[port.value]))
function go(n){
  hint.value=''
  port.value=''
  if(n===5) store.setChoice('c5_1_continue',true)
  store.setChoice('reviewStep',n)
}
function choose(s){
  if(s!==fragments[picked.value][1]){hint.value='来源不符。'+fragments[picked.value][2];return}
  const list=[...assigned.value,picked.value]
  store.setChoice('fragmentMatches',list)
  hint.value=''
  const next=fragments.findIndex((_,i)=>!list.includes(i))
  if(next>=0) picked.value=next
}
function align(i){
  if(i!==aligned.value){hint.value='依时间先后恢复。编辑完成不等于已经发送。';return}
  store.setChoice('aligned',i===1 && ids.value.includes('ev_e13_brain_log')?5:i+1)
  hint.value=''
}
function select(p){
  port.value=p
  if(p==='A2' && !blocked(p,c.value,ids.value)) store.setChoice('bedB4Verified',true)
  copy.value=null
  note.value=''
  confirm.value=false
  order.value=manifest(ids.value)
}
function move(i,j){
  order.value.splice(j,0,...order.value.splice(i,1))
}
function attachments(id){
  if(id==='ev_marta' && c.value.familyMatched && c.value.relayContact)return ' · 脱敏访客附页'
  if(id==='ev_carousel_memo') return (c.value.dualSigned?' · 双签复核':'')+(c.value.backupVerified?' · 保管链':'')
  return id==='ev_bait_protocol' && c.value.channelChecked?' · 通路复核':''
}
const early=computed(()=>!c.value.c5_1_continue)
const expired=computed(()=>c.value.trace_expired || remaining.value===0)
watch(expired,now=>{if(now && !early.value && !result.value)confirm.value=false},{flush:'sync'})
function commit(){
  if(result.value || c.value.c6_ending || !confirm.value)return
  clock.value=Date.now()
  if(!confirm.value)return
  const r=resolve({port:port.value,c:c.value,ids:ids.value,order:order.value,note:note.value,copy:copy.value,expired:expired.value,early:early.value})
  if(!r){select(port.value);return}
  if(expired.value)store.markTraceExpired()
  if(store.traceOverlay)store.closeTraceOverlay()
  if(r.sent) r.receipt=order.value.map((id,i)=>(i<r.sent.length?'确认　':'未知　')+EVIDENCE[id].title+attachments(id))
  store.setChoice('sessionResult',r)
  store.setChoice('c6_choice',({'B-':'b_minus','放弃':'abandon','被清理':'cleared'})[r.id] || r.id.toLowerCase())
  store.setChoice('c6_ending',r.id==='放弃'?'ABANDON':r.id)
  r.first = !store.arg_endings_v1.includes(r.id)
  store.setChoice('lastReceipt',r.id)
  store.persist()
  store.archiveScene(r)
  store.unlockEnding(r.id)
  store.persist()
}
watch([drawer,step,result,frame,confirm],()=>nextTick(()=>{modal.value.scrollTop=0}))
</script>

<template>
<dialog ref="modal" aria-label="维护会话" @cancel.prevent="!result && $emit('close')" @keydown.stop>
<main>
<header><span>CR-PARK-07　/　{{result?'ARCHIVE':drawer?'INCIDENTS':'SESSION · 0x14F'}}</span>
<small v-if="!result && remaining!==null">TRACE　{{Math.floor(remaining/3600000)}} h {{Math.floor(remaining/60000)%60}} min {{Math.floor(remaining/1000)%60}} s</small>
<button v-if="!result" @click="$emit('close')">返回终端</button></header>
<template v-if="result">
<section class="scene" :key="frame">
<img v-if="result.note==='door' && frame===5" src="/images/ward-window.png" alt="陈默站在病房玻璃外">
<p>{{result.lines[frame]}}</p>
<details v-if="!frame && result.receipt"><summary>传输回执</summary><div v-for="line in result.receipt" :key="line">{{line}}</div></details>
</section>
<footer><small>07　／　{{frame+1}} · {{result.lines.length}}</small>
<button v-if="frame" @click="frame--">上一页</button>
<button v-if="frame+1<result.lines.length" @click="frame++">继续　→</button><button v-else @click="$emit('finish')">归档　／　片尾</button></footer>
</template>
<template v-else-if="drawer">
<h2>事件附件　／　只读</h2><IncidentFiles/>
<button v-if="!files" @click="drawer=false">← 返回会话</button>
</template>
<template v-else-if="confirm">
<h2>{{expired && !early?'追踪归零　／　仅记录意向':'单次授权　／　提交后无法撤回'}}</h2>
<p>{{ports[port]}}　{{notes[note]}} {{port==='B'?(copy?'导出一份副本':'不导出副本'):''}}</p>
<p>{{expired && !early?'复核已接管。处置不会执行。':preview[port]}}</p>
<p v-if="port==='A2' && note==='none'">无附言　／　不附维修登记</p>
<p v-if="port==='D' && !expired">{{order.length}} 份　／　首批 {{order.slice(0,3).map(id=>EVIDENCE[id].title).join('、')}}</p>
<button @click="confirm=false">取消</button><button @click="commit">{{expired && !early?'登记意向':'确认执行'}}</button>
</template>
<template v-else>
<nav><button @click="drawer=true">事件附件 ↗</button><button @click="$emit('maya')">白色房间 ↗</button></nav>
<h2>{{step===5?'06　只有一次机会':'05　我曾经来过这里'}}　<small>/　{{stages[step]}}</small></h2>
<section v-if="step===0">
<p v-if="c.heardKnock">缓存　／　● ●　　●</p>
<p>{{c.sourceTest?'宿主 E-13　／　覆盖层 E-09':'异常 · E-13 与 E-09 同时活动，输入来源待核'}}　／　覆盖文件完整性 61%</p>
<details @toggle="$event.target.open && store.addEvidence('ev_e13_brain_log')"><summary>神经日志　／　brain.log</summary><pre>{{FILES['/system/e-13/brain']}}</pre></details>
<details><summary>人格备份　／　overlay_v4</summary><pre>{{FILES['/system/e-09/persona']}}</pre><button @click="store.addEvidence('ev_memory_seam_02')">展开已撤回</button><p v-if="ids.includes('ev_memory_seam_02')">10-03　他来找我。我隔着门听见他叫我。我没开门。</p></details>
<details :open="!c.sourceTest"><summary>输入追踪　／　模拟外部接口断开</summary>
<template v-if="!c.sourceTest">
<button v-for="s in (detached?['灯','汤','门']:['门','灯','汤'])" :key="s" :aria-pressed="!detached && beforeDisconnect===s" @click="traceInput(s)">{{s}}</button>
<button v-if="!detached" :disabled="!beforeDisconnect" @click="detached=true">模拟断开外部接口</button>
<p v-else>外部输入　0　／　再选择任意一项。</p>
</template>
<p v-else>断开前　{{c.sourceTest[0]}}　／　断开后　{{c.sourceTest[1]}}　／　活动源 E-13。外部设备未连接。</p>
</details>
<p>将前三项归回来源。其余可暂存。</p>
<div class="grid"><div><button v-for="([text],i) in fragments" :key="i" :aria-pressed="picked===i" @click="picked=i;hint=''">{{assigned.includes(i)?'✓ ':''}}{{text}}</button></div>
<div><details><summary>调阅比对依据</summary>{{fragments[picked][2]}}</details><button v-for="s in sources" :key="s" :disabled="assigned.includes(picked)" @click="choose(s)">{{s}}</button></div></div>
</section>
<section v-else-if="step===1">
<h3>2018　暮色论坛通知　／　借把小十字</h3>
<p>陈默　修好了？<br>借把小十字　R06 的螺丝我装回去了。多出来一颗。<br>陈默　那颗是我眼镜上的。</p>
<p>2022　／　续约回执　同住人 陈默　关系 伴侣</p>
<p>陈默　门铃还没修。你忘了带钥匙就敲两下，等一等，再敲一下。<br>陈默　上次是我不对。我不该每次吵架都把手机关了。</p>
<details><summary>维修回执　／　19:12 · R06 试录，尾段 11 秒</summary>
<button v-for="(s,i) in ['R06 · 19:21 · 11 秒','R06 · 19:12 · 11 秒','备用机 · 19:12 · 4 秒']" :key="s" @click="restoreTrial(i)">{{s}}</button>
<p>{{trialHint}}</p></details>
<figure v-if="c.trialHeard"><img src="/images/r06-home.png" alt="记忆里的厨房"><figcaption>关联记忆　／　试录转写　“记得关火。”　〔两个人的笑声〕</figcaption></figure>
</section>
<section v-else-if="step===2">
<p>陈默　／　群发 41　退回 6　送达 35</p>
<InkTrace/>
<div v-for="i in aligned" :key="i">{{timeline[i-1]}}</div>
<template v-if="aligned<5"><p>按时间恢复本机索引</p><button v-for="i in [3,1,4,0,2].filter(n=>n>=aligned)" :key="i" @click="align(i)">{{timeline[i]}}</button>
<button @click="store.setChoice('aligned',5);hint=''">自动对齐</button></template>
<article v-else>收件人　陈默　／　草稿 · 未发送<p>你是不是没认出那个账号。<br>借把小十字。给你修录音笔那次注册的。<br>四十一个人。你给四十一个人写了这么长一封信。<br>我昨晚把垃圾邮件也翻了两遍。<br>陈默，我知道你最后那句写的什么。<br>我看见了。<br>我带钥匙了。<br>我现在去找你。</p></article>
</section>
<section v-else-if="step===3">
<h3>INC-1007-13　／　受试者索引 · 外发失败</h3>
<p>该人员在具备撤离条件的情况下，主动返回限制区域。</p>
<details><summary>展开 22:06 — 23:47 的空白</summary>
<p>23:31:06　员工出口解锁　直通园外<br>23:31:11　内线缓存　“有人吗？这里还有人。能不能帮我告诉我妈妈，我还活着？”<br>23:31:29　出口关闭　出向通过数 0<br>23:32:04　同一凭条登录内廊终端<br>23:34:17　导出目录　仅本地行号残留</p>
<button @click="hint='解锁后，出向通过数是多少？'">已离园</button><button @click="store.setChoice('returnLog',true);hint=''">折返内廊</button><p v-if="c.returnLog">已核实　／　无人通过出口。求助人身份未知。</p>
</details>
</section>
<section v-else-if="step===4">
<p>10.03　旧值班室对讲　／　拒接　·　与酒店门禁无关联</p>
<p v-if="expired">本地操作回执　／　E-09 已应用 overlay_v4。通信冻结。</p>
<template v-else><p>莱娜　“是我按掉的。我听见陈默叫我了。我怕他再问一句，我就会告诉他怎么进来。”</p>
<p>“后来我把我的记忆补了进去。我挑了要留下的那些。我想活下去。”</p></template>
<template v-if="!c.lenaReply && !expired"><button @click="store.setChoice('lenaReply','refuse')">我不能原谅你。</button><button @click="store.setChoice('lenaReply','ask')">他知道我来了吗？</button><button @click="store.setChoice('lenaReply','silent')">结束通话</button></template>
<p v-else>{{c.lenaReply==='ask'?'莱娜　“……我不知道。”':c.lenaReply==='refuse'?'莱娜　“嗯。”':'通话结束'}}</p>
<label>本机便笺　／　不随处置传送<textarea maxlength="500" :value="c.localMemo" @input="store.setChoice('localMemo',$event.target.value)"></textarea></label>
<button @click="select('放弃');confirm=true">断开会话</button>
</section>
<section v-else>
<p>{{expired && !early?'追踪归零 · 处置被冻结，仅可登记意向':'授权剩余 01　／　选择接口以预演'}}</p>
<div class="ports">
<svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
<path v-for="(_,key,i) in ports" :key="key" :class="{live:port===key}" :d="'M300 90 H'+(i<3?256:344)+' V'+(30+i%3*60)+' H'+(i<3?100:500)"/>
</svg><b>E-13</b>
<button v-for="(text,p,i) in ports" :key="p" :aria-pressed="port===p" :style="{'grid-row':1+i%3,'grid-column':i<3?1:3}" @click="select(p)">{{text}}{{blocked(p,c,ids)?' · 锁':''}}</button>
</div>
<template v-if="port">
<p>{{blocked(port,c,ids)||preview[port]}}</p>
<details :key="port"><summary>请求摘要　／　资料出处与待核项</summary>
<p>{{basis[0]}}</p><p>出处　{{basis[1]}}</p><p>{{basis[2]}}</p>
<button v-if="port==='B'" @click="$emit('maya')">回到白色房间</button>
<button v-else-if="port==='C'" @click="go(0)">核查输入来源</button>
<button v-else-if="port!=='放弃'" @click="drawer=true">调阅事件附件</button>
</details>
<div v-if="blocked(port,c,ids)">
<button v-if="port==='B'" @click="$emit('maya')">回到白色房间</button>
<button v-else @click="drawer=true">补查事件附件 / S12</button>
<button v-if="port==='A2'" @click="go(0)">核对神经日志</button>
<details v-if="port==='D'"><summary>还缺 {{12-order.length}} 份 · 查阅未归档来源</summary><p v-for="id in Object.keys(EVIDENCE).filter(k=>!ids.includes(k))" :key="id">{{EVIDENCE[id].source}}</p></details>
</div>
<template v-if="!blocked(port,c,ids)">
<template v-if="port==='A2'"><p>本人核验联 · 陈默　／　E-12　／　B-4</p><button v-for="(s,k) in notes" :key="k" :aria-pressed="note===k" @click="note=k">{{s}}</button></template>
<template v-if="port==='B'"><button v-for="v in [false,true]" :key="String(v)" :aria-pressed="copy===v" @click="copy=v">{{v?'先导出一份':'不留副本'}}</button></template>
<template v-if="port==='D'">
<p>线路不稳定，按序投递。优先批次</p>
<p v-for="id in order.slice(0,3)" :key="id">{{EVIDENCE[id].title}}{{attachments(id)}} · {{EVIDENCE[id].source}}</p>
<button @click="order=manifest(ids)">恢复原序</button>
<div class="row" v-for="(id,i) in order" :key="id">{{i+1}}　{{EVIDENCE[id].title}}{{attachments(id)}}<span></span>
<button :disabled="!i" @click="move(i,0)">置顶</button><button :disabled="!i" @click="move(i,i-1)">上移</button><button :disabled="i===order.length-1" @click="move(i,i+1)">下移</button><button :disabled="i===order.length-1" @click="move(i,order.length-1)">置底</button></div>
</template>
<button :disabled="port==='A2'&&!note || port==='B'&&copy===null" @click="confirm=true">复核授权 →</button>
</template></template>
</section>
<p role="status">{{hint}}</p>
<footer><button v-if="step" @click="go(step-1)">← 上一项</button>
<button v-if="step<5" :disabled="step===0 && ![0,1,2].every(i=>assigned.includes(i)) || step===2 && aligned<5" @click="go(step+1)">{{stages[step+1]}} →</button></footer>
</template>
</main>
</dialog>
</template>

<style scoped>
dialog{position:fixed;inset:0;margin:0;width:100%;max-width:none;height:100%;max-height:none;box-sizing:border-box;border:none;background:radial-gradient(ellipse at 50% 20%,#101d19,#060a09 80%);color:#b9cfc6;font:15px/1.9 Consolas,"Microsoft YaHei",sans-serif;padding:0;overflow:auto}
main{margin:auto;width:min(800px,92%);padding:5vh 0 12vh;overflow-wrap:anywhere}
header,footer,nav,.row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
header,footer{justify-content:space-between;padding:14px 0;border-block:1px solid #294038;letter-spacing:1px}
small,header,figcaption{color:#81aa99;font-size:13px}
section{padding:18px 0;animation:enter .5s ease-out}
h2{font-weight:400;letter-spacing:2px}
:deep(button),:deep(select),:deep(input),textarea{font:inherit;color:inherit;background:#0c1613;border:1px solid #3d5b50;margin:4px 3px;padding:6px 12px;cursor:pointer}
:deep(button:hover:not(:disabled)),:deep([aria-pressed=true]){background:#18352b;border-color:#83d7ac;color:#ceffe1}
:deep(button:disabled){opacity:.48;cursor:default}
:deep(details),article{padding:10px 15px;margin:10px 0;border-left:2px solid #608577;background:#0c1513}
:deep(summary){cursor:pointer;color:#8ed6b7}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.grid>div:first-child button{width:100%;text-align:left}
textarea{display:block;width:96%;box-sizing:border-box}
pre,.scene p{white-space:pre-wrap}
.scene{min-height:45vh;display:grid;align-content:center;font-size:18px;letter-spacing:1px}
img{display:block;width:100%;max-height:48vh;object-fit:contain}
figure{margin:12px 0}
.ports{position:relative;display:grid;grid-template-columns:36% 28% 36%;grid-template-rows:repeat(3,1fr);min-height:210px}
.ports b{grid-area:2/2;justify-self:center;align-self:center;background:#14241e;border:1px solid #537564;padding:6px;z-index:1}
.ports button{position:relative;margin:8px 0;padding:4px}
svg{position:absolute;width:100%;height:100%;pointer-events:none}
path{fill:none;stroke:#345348;stroke-width:1.2}
.live{stroke:#adffcd;stroke-dasharray:5 3;animation:flow 1s linear infinite}
.row{border-bottom:1px solid #294038;font-size:13px}.row span{flex:1}
@keyframes flow{to{stroke-dashoffset:32}}
@keyframes enter{from{opacity:.1}}
@media(max-width:550px){.grid{grid-template-columns:1fr}dialog{font-size:14px}h2{font-size:17px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>

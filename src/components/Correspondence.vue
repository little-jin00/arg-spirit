<script setup>
import {computed,ref} from 'vue'
import {useGameStore} from '../stores/game'
import { notes,ports } from '../data/disposition'
const serial=ref('')
const choice=ref('')
defineProps({id:String})
const store=useGameStore()
const c=computed(()=>store.choices)
const hint=ref('')
const topics={
 list:['名单','我把名字都抹掉了。附件是三份导出摘要。对照邮局的批次凭据看看，别数原始行数。'],
 draft:['采访稿','9 月 27 日转发单里有 E-09。第二天陈默去看过那个人的主页。稿子的末尾只剩“乐园下面还有一家公司”。'],
 visit:['采访便笺','旧值班室，20:47。照片里陈默拿的是 R06，背盖一颗黑螺丝、一颗银螺丝。西门的票号解释不了这一张。']
}
function active(){
 if(store.choices.trace_expired || store.choices.c6_ending || (store.timerStart!==null && Date.now()>=store.timerStart+store.timerDuration)){
   hint.value='当前会话仅可查阅旧材料。';return false
 }
 return true
}
function outgoing(to,body){
 store.mail.sent.unshift({id:'relay-'+store.eventSeq+'-'+Date.now(),to,subject:'转寄核对',body,time:store.nextMailTime()})
}
function request(k){
 if(store.mail.delivered.includes('zhou_'+k)||!active())return
 const [subject,body]=topics[k]
 outgoing('zhouhan@nanan-weekly.com','请发一份'+subject+'。')
 store.pushDynamic({id:'zhou_'+k,subject,body:[body],preview:body,from:'周寒',addr:'zhouhan@nanan-weekly.com'})
}
function match(i){
 if(i===1){store.setChoice('listMatched',true);hint.value=''}
 else hint.value=i===0?'先按转发地址去重，再数一次。':'投递凭据用的是转发别名，订阅表里有这个字段吗？'
}
function sendMessage(){
 if(!active()||!c.value.cakeAllowed||!c.value.cakeSaved||!c.value.relayContact||c.value.cakeSent)return
 outgoing('zhouhan@nanan-weekly.com','仅转交本人：生日那天，第一块给她自己。')
 store.setChoice('cakeSent',true)
 store.markEvent('cake_queued')
}
function thankReader(){
 if(!active() || c.value.readerThanks)return
 outgoing('CM-1006 / 匿名转寄','谢谢你。涉及交接的记录只会匿名引用。')
 store.setChoice('readerThanks',true)
}
function relay(){
 if(!active()||c.value.extractSent)return
 outgoing('CM-1006 / 匿名转寄','内部车辆交接后停止游客计数，未见对应的出园核销。')
 store.setChoice('extractSent',true)
 store.markEvent('extract_sent')
}
</script>
<template>
<div class="extras">
<details v-if="id==='post_credit' && c.previousReceipt"><summary>手动调取本地回执</summary>
<p>参照 <router-link to="/records">结局记录</router-link>，请填上一轮结局首次解锁时的“第几个”，再选实际处置。不是同一结局下的记录号。</p>
<label>序号 <input v-model="serial" size="3" inputmode="numeric"></label>
<select v-model="choice" aria-label="处置"><option value="">—</option><option v-for="k in store.arg_endings_v1" :key="k" :value="k">{{ports[k]||({'B-':'保留外部副本','被清理':'复核结束'})[k]}}</option></select>
<button @click="choice===c.previousReceipt.id && Number(serial)===c.previousReceipt.number ? store.setChoice('receiptVerified',true) : hint='请对照归档次序和实际处置。'">核对</button>
<p v-if="c.receiptVerified">本地回执 · 编号匹配　{{notes[c.previousReceipt.note]}}</p>
</details>
<details v-if="id==='bounce' || id==='zhou_list'"><summary>投递凭据　／　CM-1006</summary>
<p>10-03 21:47 建档，10-06 21:47 陈默定时发出 · 系统抄送列表成员<br>按首次留言排序，转发地址去重。共 41 次，失败 6 次，送达 35 次。<br>失败序号　02、07、13、19、28、34<br>本机　41　／　转发地址 F41　已送达</p>
<button @click="store.setChoice('batchSaved',true)">{{c.batchSaved?'已收藏 CM-1006':'收藏凭据'}}</button></details>
<template v-if="id==='m01_editor'">
<p>向周寒索取材料</p>
<template v-for="([title],k) in topics" :key="k"><button :disabled="store.mail.delivered.includes('zhou_'+k)" @click="request(k)">{{title}} {{store.mail.delivered.includes('zhou_'+k)?'· 已收':''}}</button></template>
<button v-if="c.portal_visit_seen && !store.mail.delivered.includes('m08a')" @click="active() && store.markEvent('girl_requested')">请周寒转寄女孩的来信</button>
<p v-if="store.mail.delivered.includes('m08a')">已转入收件箱。默认经报社代转，不公开双方地址。</p>
</template>
<template v-if="id==='zhou_list'">
<p v-if="c.batchSaved">已收藏 CM-1006　／　41 个唯一转发别名 · 首次留言顺序 · 本机 F41</p>
<p>哪份名单能与投递批次对应？</p>
<button v-for="(s,i) in ['A　41 行 · 去重后 39 个地址','B　旧生活求助板块 · 43 行 · 41 个转发别名 · 首次留言顺序','C　41 个订阅地址 · 无别名']" :key="s" @click="match(i)">{{s}}</button>
<p v-if="c.listMatched">F41　最后一位历史留言者。旧帖关键词　<router-link to="/forum/search?q=螺丝">螺丝</router-link></p>
</template>
<template v-if="id==='zhou_visit'"><button @click="store.setChoice('r06Identified',true)">{{c.r06Identified?'已核实 · 陈默 / R06':'标记背盖特征'}}</button></template>
<template v-if="id==='m08a'||id==='m08b'||id==='m01_editor'">
<div v-if="id==='m08a' && !c.directConsent">
<p>回复将由周寒匿名转交。若交换邮箱，双方可见彼此的地址。</p>
<button @click="active() && (store.setChoice('anonymousOnly',false),store.setChoice('directConsent',true))">同意交换邮箱</button>
<button @click="store.setChoice('anonymousOnly',true)">{{c.anonymousOnly?'保持匿名 · 已选':'保持匿名'}}</button>
</div>
<details v-if="c.portal_visit_seen && c.relayContact"><summary>采访补件　／　门岗便笺</summary>
<p>2019.07.19　东侧长椅，六岁。妈妈进了 B 区。<br>女孩附注　“可以告诉妈妈，我现在自己够得着开关了。别告诉她我在等。”</p>
<button @click="store.setChoice('girlNote',true)">只记下获准转述的一句</button>
<template v-if="c.e07_daughter && c.relayContact"><p>通话时十一岁。给 2019 年的登记找对应年龄。</p>
<button v-for="n in [5,6,11]" :key="n" @click="n===6?store.setChoice('familyMatched',true):hint='请对照登记年份和通话年份。'">{{n}} 岁</button>
<p v-if="c.familyMatched">门岗日期、B 区记录与母亲所述年龄吻合。仅限家属复核。</p></template>
</details>
<details v-if="c.cakeSaved && c.cakeAllowed && c.relayContact && !c.cakeSent"><summary>预览给女孩的口信</summary>生日那天，第一块给她自己。<br><button @click="sendMessage">确认交给周寒转寄</button></details>
<p v-if="c.cakeSent">{{c.cakeConfirmed?'本人已收到。':c.cakeDelivered?'报社已签收。可继续调查，交付确认将另寄。':'已排队，等待报社回执。'}}</p>
</template>
<template v-if="id==='other_reader'">
<button :disabled="c.readerThanks" @click="thankReader()">致谢并承诺匿名</button>
</template>
<template v-if="id==='other_reader' && c.portal_visit_seen">
<details><summary>预览匿名摘录</summary><p>内部车辆交接后停止游客计数，未见对应的出园核销。</p>
<button :disabled="c.extractSent" @click="relay">{{c.extractSent?'已转寄':'确认转寄 · 不附访客原件'}}</button></details>
</template>
<p v-if="hint && !(id==='post_credit' && c.receiptVerified)" role="status">{{hint}}</p>
</div>
</template>
<style scoped>
.extras{font-size:14px;line-height:1.8}details{padding:10px 0;border-top:1px solid #8495ad55}summary,button{cursor:pointer}button{margin:4px;padding:6px 10px;background:#edf3fa;border:1px solid #bed0e5;color:#214870;border-radius:4px}button:disabled{opacity:.6}
</style>

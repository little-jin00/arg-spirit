<script setup>
import ReceptionLog from './ReceptionLog.vue'
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/game'
const store = useGameStore()
const c = computed(()=>store.choices)
const page = ref(0)
const fields = ref([])
const feedback = ref('')
const q = ref('')
const tabs = ['入场复核','旧件返修','S12 寄存','维护例外']
const questions = {
  dualSigned:['你知道第二页是谁放行的吗？','我知道他管那扇门。我不知道是他签的。……让我再看一眼日期。'],
  backupVerified:['维修单上写，原件归还本人。你想怎么处理？','先别打开。要是找到了，先问我。'],
  channelChecked:['那扇门，留给你的人知道有人在听吗？','他答应过，重启以后也能往外打。后来谁在听，我不知道。']
}
function check(key,ok,msg) {
  feedback.value = ok ? '' : msg
  if(ok) store.setChoice(key,true)
}
const answers=ref(['','','',''])
const hasLogs=computed(()=>store.readFiles.includes('/logs/system.log') && store.evidenceIds.includes('ev_bait_protocol'))
</script>

<template>
<nav><button v-for="(t,i) in tabs" :key="t" :aria-pressed="page===i" @click="page=i;feedback=''">{{t}}</button></nav>
<section v-if="page===0">
<details><summary>退单示例　2019.06　／　安全部</summary>
<p>Voss　我的访客申请又退回来了。<br>Thorne　你把日期填成明年了。<br>Voss　改好了。这次欠你几杯咖啡？<br>Thorne　七杯了。<br>Voss　那你能不能有一次准时下班？</p></details>
<h3>PV-1104-6　／　临时入场许可　·　2019.11.04</h3>
<p>申请　S. Kessler　　随行　L. Voss</p>
<p>Ⅰ　设备演示　本人已签<br>Ⅱ　采集许可　本人确认栏　＿＿＿＿<br>退回　请补签第二页。复核人仅可放行入场。</p>
<template v-if="!c.slipMatched">调取被退回的流转条
<button v-for="s in ['8 · Ⅱ','6 · Ⅰ','6 · Ⅱ']" :key="s" @click="check('slipMatched',s==='6 · Ⅱ','同时核对单号末位和用途。')">PV-1104-{{s}}</button>
</template>
<template v-else>
<p>缺页退回 → 例外通过　／　沿用首阶段授权。由我负责。　M. Thorne</p>
<details><summary>延期责任人需列席次日董事会</summary>改期通知 · 未发送　“明早的汇报照常。今晚的事我来处理。”</details>
<div v-if="!c.permitChecked">
<p>采集缺本人确认却获放行。标出两处依据。</p>
<label v-for="s in ['演示签字','采集确认栏','申请人','复核批示']" :key="s"><input type="checkbox" v-model="fields" :value="s">{{s}}　</label>
<button @click="check('permitChecked',fields.length===2 && fields.includes('采集确认栏') && fields.includes('复核批示'),'比较第二阶段的本人栏和决定放行的栏位。')">登记</button>
</div><p v-else>已核实　／　无本人确认，例外放行。关联返修联 RC-05。</p>
</template>
</section>
<section v-else-if="page===1">
<h3>RC-05　旋转木马控制台　／　2019.11.05</h3>
<p>维修员　底板下面多了一块盘。跟旧控制器一起处理？<br>Thorne　别格式化。放回去。<br>维修员　财务要写保管人。<br>Thorne　写我。原件归还本人。<br>维修员　本人是哪位？<br>Thorne　Lena Voss。</p>
<p>经办　M. Thorne　／　运营与安全　　旧标 LV-04　换封 71-C</p>
<div v-if="c.dualSigned"><details><summary>两份经办签名一致　／　调查说明 · M. Thorne · 未提交</summary>
<p>她叫我签字的时候，我看了第二页。<br>这句不能删。<br>我跟调查组说的是我没看见第二页。</p>那天我在楼下坐到打烊。第二天，我让他们把盘放了回去。</details></div>
<div v-else-if="c.permitChecked">对照返修经办人
<button v-for="(s,i) in ['许可申请人','许可复核人','随行研究员']" :key="s" @click="check('dualSigned',i===1,'核对岗位和姓名。')">{{s}}</button></div>
<p v-else>同名经办比对需要先核实入场复核联。</p>
<h3>资产移交簿　／　L. Voss　采集前基线　LV-04　原件 01</h3>
<div v-if="!c.backupVerified">
<button v-for="(s,i) in ['LV-04 → 71-A　预览 02　已清空','LV-04 → 71-C　原件 01 离线备份　交还本人','CT-04 → 71-C（作废）控制器镜像']" :key="s" @click="check('backupVerified',i===1,i===0?'核对原件序号。':'袋号已作废。')">{{s}}</button>
</div>
<template v-else><p>最后登记　控制台底板　／　未接入。实物状态未知。</p>
<details><summary>关联验收记录　／　演示前试音 · 文字转录</summary>
莱娜　说句话，看看这边听不听得见。<br>Marcus　七。<br>莱娜　你还记着啊。<br>Marcus　下班我在楼下等你。<br>莱娜　好。你先去占个位子。</details></template>
</section>
<section v-else-if="page===2">
<ReceptionLog/>
</section>
<section v-else>
<p>维护例外　／　2022.03.08 前　M. Thorne<br>值班台复位后，隔离区无法向外呼叫。仅保留单向呼出。接收端无人应答时也不撤销。</p>
<p v-if="!c.c5_entry_ready">监控复核　等待宿主自检。</p>
<p v-else-if="!hasLogs">返回终端读取　cat /logs/system.log　及　cat /etc/memos/bait_protocol.txt</p>
<template v-else>
<p>03.08　0x0C1　ALLOW / MONITOR 同秒　　03.11　撤销旧会话<br>2024.10.05　23:46:58　0x14F　授权　marcus.thorne<br>23:47:02　MONITOR　／　V2.3　签发 Alexander Cross</p>
<form v-if="!c.channelChecked" @submit.prevent="check('channelChecked',answers.join('|')==='4|M. Thorne|A. Cross|只有账号记录','核对跨分钟的秒差。签发人、经办人和实际操作者需分开。')">
<label>间隔秒数 <input v-model="answers[0]" maxlength="3" size="4"></label>
<label v-for="(s,i) in ['保留通路','规定监控','当晚操作者']" :key="s">{{s}} <select v-model="answers[i+1]"><option value="">—</option><option>M. Thorne</option><option>A. Cross</option><option>只有账号记录</option></select></label>
<button>复核</button></form>
<p v-else>授权后 4 秒监控。无法确认键盘前的人。</p>
</template></section>
<p role="status">{{feedback}}</p>
<template v-if="c.lenaReply && c.lenaReply!=='silent' && !c.trace_expired">
<template v-for="(pair,key) in questions" :key="key">
<details v-if="c[key]"><summary>询问莱娜　／　{{pair[0]}}</summary><button v-if="q!==key" @click="q=key">发出问题</button><p v-else>莱娜　{{pair[1]}}</p></details>
</template></template>
</template>

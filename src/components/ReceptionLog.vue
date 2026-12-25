<script setup>
import {computed,ref} from 'vue'
import {useGameStore} from '../stores/game'
const store=useGameStore()
const c=computed(()=>store.choices)
const records=[
 ['17:42','西门扫描 · 票码 T17','物'],
 ['20:47','旧值班室 · 记者证核验本人，领取 R06','人'],
 ['21:00','当日闭园广播 · 排程执行','自动'],
 ['21:34','酒店房卡读入','物'],
 ['21:36','门外呼叫 · 未登记来访人','人'],
 ['21:47','定时任务建立，10 月 6 日自动发送','自动'],
 ['22:18','酒店房门从里面开启 · 未登记去向','物'],
 ['23:09','R06 与采访证登记入袋，封条 S12','物'],
 ['23:12','接收联 · S12，采访证持有人当面核验','人']
]
const hint=ref('')
const sources={
 0:['西门 · 读头缓存','T17 / PASS　姓名栏空白，无人值守。'],
 1:['旧值班室 · 失物领取联','当面查验陈默采访证，签领 R06。背盖一黑一银。'],
 5:['CM-1006 · 邮件头','created 10-03 21:47 / dispatch 10-06 21:47 / scheduled'],
 8:['接收联 · S12','封条完整。经办人与采访证持有人当面比照证件照片，相符。']
}
function known(i){
 return c.value['proof'+i] || c.value['s12Source'+i] || (i===5 && c.value.batchSaved) || (i===1 && (c.value.foundR06||c.value.r06Identified))
}
function classify(i,s){
 if(records[i][2]!==s){hint.value='读头只认编号。查验照片需要本人到场。邮件看 dispatch 与 created。';return}
 store.setChoice('proof'+i,true)
 hint.value=''
}
</script>
<template>
<h3>10.03　／　S12　寄存物与接收联</h3>
<p>按 10 月 3 日建档时间合并。设备排程已同步。补查原件，区分谁在现场、什么被扫描、什么由系统执行。</p>
<div v-for="(r,i) in records" :key="i">
{{r[0]}}　{{!sources[i]||c.receiptS12Matched?r[1]:sources[i][0]}}
<details v-if="sources[i] && !c.receiptS12Matched" :open="!!known(i)" @toggle="$event.target.open && !known(i) && store.setChoice('s12Source'+i,true)"><summary>调阅原件</summary>{{sources[i][1]}}</details>
</div>
<template v-if="!c.receiptS12Matched">
<p>标记关键记录的核验对象</p>
<div v-for="i in [0,1,5,8]" :key="i">{{records[i][0]}}　
<span v-if="c['proof'+i]">{{records[i][2]}}</span>
<template v-else><button v-for="s in ['人','物','自动']" :key="s" :disabled="!known(i)" @click="classify(i,s)">{{s}}</button></template></div>
<template v-if="[0,1,5,8].every(i=>c['proof'+i])">
<button @click="hint='门禁没有记录返园路线。'">陈默从西门折返</button>
<button @click="store.setChoice('receiptS12Matched',true);hint=''">两次核验本人，途中路线不明</button>
<button @click="hint='呼叫记录未附身份证明。'">门外是接收联上的经办人</button>
</template></template>
<p v-else>17:42 仅票码过闸。20:47 与 23:12 有本人核验。{{c.c5_entry_ready?'陈默　／　E-12　B-4':'床位索引受限'}}</p>
<p role="status">{{hint}}</p>
</template>

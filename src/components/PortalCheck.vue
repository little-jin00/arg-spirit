<script setup>
import {ref} from 'vue'
import {useGameStore} from '../stores/game'
defineProps({docs:Boolean})
const store=useGameStore()
const rows=[['A17',1,1,0,'—'],['B04',2,1,1,'先出后返'],['C31',1,0,0,'B 区 20:06'],['D12',1,0,1,'—'],['E08',1,0,0,'B 区 20:16'],['F26',1,0,0,'B 区 20:24']]
const selected=ref([])
const hint=ref('')
const date=ref('')
function check(i){
  if(selected.value.slice().sort().join()!=='C31,E08,F26')hint.value='两处出口都要扣除。B04 再次入园后从侧门离开。对照交班时间。'
  else if(i!==1)hint.value='货梯没有随行人名单。仅凭交班单能确认到哪一步？'
  else store.setChoice('opsChecked',true)
}
</script>
<template>
<details v-if="docs"><summary>ND-04　／　员工培训样本保管办法　·　版本对照</summary>
<p>2018.01　p.2 §4　培训结束，样本<mark>应当删除</mark>。<br>2019.03　p.3 §4　培训结束，样本<mark>移入长期档案</mark>。</p>
<p>本次修订能够证明什么？</p>
<button @click="hint='请比较适用对象。个人授权另见本人确认栏。'">受试者已同意长期保存</button>
<button @click="store.setChoice('ndChecked',true)">员工培训样本由删除改为长期归档</button>
<p role="status">{{store.choices.ndChecked?'差异已登记。核对临床流程请另查 CR-COMP-014 第 8.1、9.2 和 10 条。':hint}}</p></details>
<details v-else><summary>T-2291　／　核对未配对记录</summary>
<form v-if="!store.choices.opsOpen && !store.evidenceIds.includes('ev_park_ops')" @submit.prevent="date==='20180520'?store.setChoice('opsOpen',true):hint='请填写开园当天的日期，格式 YYYYMMDD。'">
<p>2018.05.21 交班　“昨日开园，清场总数待核。”</p>
<label>开园日期 <input v-model="date" maxlength="8"></label><button>调取样本</button></form>
<template v-else>
<p>2018.05.20　31,207 入　31,204 出。其余凭据净差为零。请选择有入无出的通行凭据。</p>
<table><thead><tr><th v-for="s in ['通行凭据','入园','正门出','侧门出','交班']" :key="s">{{s}}</th></tr></thead>
<tbody><tr v-for="[id,...cells] in rows" :key="id"><td><label><input type="checkbox" v-model="selected" :value="id"> {{id}}</label></td><td v-for="(val,i) in cells" :key="i">{{val}}</td></tr></tbody></table>
<button @click="check(0)">三人乘 23:40 货梯离开</button><button @click="check(1)">转交后未见出园凭据</button>
</template>
<p role="status">{{store.choices.opsChecked?'已核对　／　内部交接后不计游客滞留。此项仅说明统计规则。':hint}}</p></details>
</template>
<style scoped>
details{padding:14px;margin:14px 0;background:#f4f8fa;color:#284559;border:1px solid #cedbe3;font-size:14px;line-height:1.9;overflow:auto}
summary,button,label{cursor:pointer}td,th{padding:3px 9px;text-align:left;white-space:nowrap;border-bottom:1px solid #dde6ed}button,input{border:1px solid #93abbe;padding:6px;background:white;color:#20476a;margin:5px}
</style>

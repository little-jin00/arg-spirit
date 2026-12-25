<script setup>
import {ref} from 'vue'
import {useGameStore} from '../stores/game'
const store=useGameStore()
const lamp=ref('')
const rotated=ref(false)
const bearing=ref('')
const feedback=ref('')
const points=['①','②','③']
function inspect(i){
  lamp.value=['左灯接在常亮线路上，闭园后也关不掉。','栏杆下还露着一截向下的扶手。','客服回复　楼梯的疏散照明由另一路供电。'][i]
  if(!i)store.setChoice('leftLamp',true)
}
function locate(id){
  if(bearing.value!=='西'){feedback.value='请先标记地面方位。';return}
  if(!rotated.value){feedback.value='两张图的北向相反。把北箭头对齐再核对。';return}
  if(id==='M2') store.setChoice('parkSector',true)
  feedback.value=id==='M4'?'这是东侧控制室。图上的北箭头指向哪里？':'请先在地面图上找南，再沿钟面走一格。'
}
</script>
<template>
<section>
<h2>游客问答　/　闭园以后，灯还亮着吗？</h2>
<details @toggle="$event.target.open && store.setChoice('foundR06',true)"><summary>失物领取记录 · 10 月 3 日</summary>
<p>20:47　旧值班室　／　R06 录音笔。背盖一黑一银两颗螺丝，凭证件领回。</p></details>
<details><summary>查看原图　·　雨夜的两处光源</summary>
<figure><img src="/images/park-rain.png" alt="游客上传的雨夜木马照片，灯带旁有一段栏杆"><button v-for="(p,i) in points" :key="p" :style="{left:[18,43,68][i]+'%',top:[42,63,78][i]+'%'}" @click="inspect(i)">{{p}}</button></figure>
<p aria-live="polite">{{lamp||'木马断电后，哪一道光还能照见向下的路？点标记查客服答复。'}}</p></details>
<details><summary>旧设施图　／　寻找下行楼梯</summary>
<p>从南侧排队区沿钟面顺时针走到下一个分区（四分之一圈），就是楼梯。维护图按施工人员进场方向印制。</p>
<p>地面定位　<button v-for="dir in ['东','西','北']" :key="dir" @click="bearing=dir;feedback=dir==='西'?'方位已标记。请核对两图北向。':'从六点钟方向沿指针前进三小时。'">{{dir}}</button></p><div class="maps"><div>地面 · 北 ↑<p>西　◎　东</p>南 · 排队区</div>
<div>地下 · 北 {{rotated?'↑':'↓'}}
<div class="map"><button v-for="id in (rotated?['M3','M2','M4','M1']:['M1','M4','M2','M3'])" :key="id" @click="locate(id)">{{id}}</button></div></div></div>
<button @click="rotated=!rotated">维护图旋转 180°</button>
<p role="status">{{store.choices.parkSector?'M2 · 已定位。公司档案索引「示范园区 · 星光回旋」。':feedback}}</p>
</details></section>
</template>
<style scoped>
section{padding:18px 0}details{border-bottom:1px solid #9995;padding:12px 0;line-height:1.8}summary,button{cursor:pointer}
figure{position:relative;margin:12px 0}img{width:100%;display:block}button{padding:6px 10px;border:1px solid #78949d;border-radius:5px;background:#f6faf7;color:#234454}
figure button{position:absolute;transform:translate(-50%,-50%);background:#112733d9;color:white;white-space:nowrap}
figure button:focus,figure button:hover{box-shadow:0 0 0 28px #ffffcc24,0 0 38px #fffac4}
.maps{display:flex;justify-content:space-evenly;text-align:center;flex-wrap:wrap;padding:16px 0}.map{display:grid;grid-template-columns:repeat(3,1fr)}.map button:first-child,.map button:last-child{grid-column:2}.map button:nth-child(2){grid-column:1}.map button:nth-child(3){grid-column:3}
</style>

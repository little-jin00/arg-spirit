<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
const canvas=ref()
let frame
onMounted(()=>{
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const node=canvas.value
  const ink=document.createElement('canvas')
  ink.width=node.width
  ink.height=60
  const src=ink.getContext('2d',{willReadFrequently:true})
  const ctx=node.getContext('2d')
  if (!src || !ctx) return
  src.font='32px "Microsoft YaHei",sans-serif'
  src.fillStyle='#c8dcd4'
  src.fillText('别找我。',0,40)
  const pixels=src.getImageData(0,0,ink.width,ink.height).data
  const strokes=[]
  for(let x=0;x<ink.width;x++){
    let base=0
    for(let y=0;y<60;y++) if(pixels[(y*ink.width+x)*4+3]>90)base=y
    if(!base)continue
    const depth=6+58*Math.pow(Math.cos(.18*x),16)+19*Math.pow(Math.sin(.51*x),6)
    strokes.push({x,base,depth,delay:1200+900*Math.sin(x/18)})
  }
  const start=performance.now()
  function draw(now){
    const elapsed=now-start
    ctx.clearRect(0,0,node.width,node.height)
    for(const {x,base,depth,delay} of strokes){
      const p=Math.min(1,Math.max(0,(elapsed-delay)/3800))
      const fall=p*p*depth
      ctx.globalAlpha=1-p*.35
      ctx.drawImage(ink,x,0,1,base+1,x,0,1,base+1+fall*.16)
      ctx.globalAlpha=.48*p
      ctx.drawImage(ink,x,base-3,1,4,x,base+fall*.16-2,1,4+fall)
    }
    if(elapsed<6000) frame=requestAnimationFrame(draw)
  }
  draw(start)
  node.parentElement.classList.add('running')
})
onBeforeUnmount(()=>cancelAnimationFrame(frame))
</script>

<template>
<p><span>别找我。</span><canvas ref="canvas" width="148" height="144" aria-hidden="true"></canvas></p>
</template>
<style scoped>
p{position:relative;height:72px}
canvas{position:absolute;left:0;top:0;width:74px;height:72px}
.running span{opacity:0}
.running:hover span,.running:focus-within span{opacity:1}
.running:hover canvas{opacity:0}
</style>

<script setup>
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/game'
import { SITES } from '../data/sites'
import { asset } from '../utils/asset'

const game = useGameStore()
const guide = ref(null)
const started = computed(() => game.visits.length > 0 || game.introSeen)
const destination = computed(() => {
  if (game.choices.c6_ending) return '/records'
  return SITES[game.visits[0]?.site]?.entry || '/inbox'
})
</script>

<template>
  <main class="welcome" :style="{ '--photo': 'url(' + asset('images/carousel-night.webp') + ')' }">
    <header>
      <span class="brand">
        <svg width="42" height="34" viewBox="0 0 42 34" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M1 23h40M6 27h30M13 31h16M8 23a13 13 0 0126 0M21 1v6M10 4l3 5M32 4l-3 5M2 12l5 3M40 12l-5 3" stroke-width="1.6"/>
        </svg>
        AFTERGLOW PARK
      </span>
      <button @click="guide.showModal()">游玩须知 <span aria-hidden="true">ⓘ</span></button>
    </header>
    <section>
      <div class="genre">沉浸式网页解谜游戏</div>
      <h1>余晖乐园</h1>
      <p class="hook">失踪的记者，给你寄来了一封定时邮件。</p>
      <p class="story">陈默最后一次出现在余晖乐园。园方说，他在傍晚就离开了。可那天夜里，还有人见过他。</p>
      <p class="story">从收件箱出发，翻阅旧帖，核对照片和档案，给知情人回信。你相信谁，又把真相交给谁，将改变故事的结局。</p>
      <router-link class="ticket" :to="destination">
        <span>{{ game.choices.c6_ending ? '查看结局记录' : started ? '继续调查' : '开始调查' }}</span>
        <svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true"><path d="M1 10h27m-8-8 8 8-8 8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
      </router-link>
    </section>
    <footer>
      <span>单人体验　 /　 七章故事　 /　 八种结局</span>
      <span>建议使用电脑游玩　·　进度自动保存在本浏览器</span>
    </footer>
    <dialog ref="guide" aria-labelledby="guide-title" @click.self="guide.close()">
      <article>
        <h2 id="guide-title">游玩须知</h2>
        <p>这是一款虚构的悬疑解谜游戏。邮箱、网站和终端都属于故事世界，无需真实账号，请勿输入个人信息或真实密码。</p>
        <p>建议使用电脑和键盘。部分链接会打开新标签页，你可以在不同页面之间来回核对线索。遇到疑点时，试着记下日期、名字和原话。</p>
        <p>进度保存在当前浏览器中。请避免使用无痕模式或清除网站数据。后期出现倒计时后，关闭页面也会继续计时。</p>
        <p>内容涉及失踪、医疗伦理与死亡，部分场景含闪烁和突发画面，请按自身情况选择游玩。</p>
        <button autofocus @click="guide.close()">返回</button>
      </article>
    </dialog>
  </main>
</template>

<style scoped>
.welcome {
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  padding: 0 7vw;
  background: linear-gradient(0deg,#03080ef5,transparent 22%),
    linear-gradient(90deg,#060c13ef,#070f1ad6 30%,#070f1990 46%,transparent 71%),
    var(--photo) center 43% / cover no-repeat #060c13;
  color: #f7eddb;
  --gold: #f5c28c;
  --serif: 'STSong','Songti SC','SimSun',serif;
}
header,footer,.brand,.ticket {display:flex;align-items:center}
header,footer {justify-content:space-between;gap:14px}
header {padding:clamp(22px,4vh,48px) 0}
.brand {gap:14px;color:var(--gold);font:600 13px Georgia,serif;letter-spacing:.22em}
button {font:inherit;font-size:14px;color:inherit;background:none;border:none;cursor:pointer;padding:10px 0;letter-spacing:.1em}
button span {margin-left:5px}
button:hover {color:var(--gold)}
section {margin:auto 0;padding:40px 0 56px}
.genre {color:var(--gold);font-size:14px;letter-spacing:.36em;display:flex;align-items:center;gap:16px}
.genre:before {content:'';width:44px;height:1px;background:currentColor}
h1 {font:600 clamp(68px,7.5vw,132px)/1.2 var(--serif);letter-spacing:.1em;margin:.2em 0 .35em -.04em;text-shadow:0 4px 28px #0009}
.hook {font:600 clamp(18px,1.5vw,26px)/1.7 var(--serif);margin:0 0 16px}
.story {font-size:clamp(15px,1.06vw,19px);color:#d2d8df;line-height:1.95;max-width:min(32em,41vw);margin:.5em 0;text-wrap:pretty;text-shadow:0 1px 5px #040912}
.ticket {margin-top:36px;width:max-content;text-decoration:none;background:var(--gold);color:#23190f;border-radius:3px;transition:background .2s;
  mask:radial-gradient(circle at calc(100% - 70px) 0,transparent 5px,black 6px) top/100% 51% no-repeat,radial-gradient(circle at calc(100% - 70px) 100%,transparent 5px,black 6px) bottom/100% 51% no-repeat}
.ticket span {padding:18px 36px;font-size:17px;font-weight:600;letter-spacing:.22em;border-right:1px dashed #6b482a99}
.ticket svg {margin:0 20px}
.ticket:hover,.ticket:focus-visible {background:#ffe0b8}
.ticket:focus-visible {box-shadow:inset 0 0 0 4px #a75820}
footer {padding:24px 0 30px;border-top:1px solid #f5e9d73b;font-size:13px;letter-spacing:.08em;color:#c5cbd0}
footer span:first-child {color:#e9d6bb}
dialog {padding:0;background:#0e1822;border:1px solid #82715c;width:min(490px,90vw);color:#d6dce1;line-height:1.85;font-size:15px}
dialog::backdrop {background:#02060bd9}
article {padding:26px 32px}
h2 {font:600 26px var(--serif);color:var(--gold);margin:0}
article button {border-bottom:1px solid var(--gold)}
@media(max-width:850px) {
  .welcome {background:linear-gradient(#02070da1,transparent 18%,#060c13e8 42%,#060c13 63%),var(--photo) 75% top / auto 56% no-repeat #060c13}
  .brand {font-size:10px;gap:8px;letter-spacing:.15em}
  .brand svg {width:30px}
  header {padding:16px 0}
  section {padding:clamp(145px,23svh,260px) 0 36px}
  h1 {font-size:clamp(48px,13vw,84px)}
  .story {max-width:34em}
  .genre {font-size:12px}
  .hook {font-size:clamp(16px,4.4vw,21px)}
  .ticket {margin-top:24px}
  footer {align-items:start;flex-direction:column;font-size:12px;gap:8px;line-height:1.6}
}
</style>

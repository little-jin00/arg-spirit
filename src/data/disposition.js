import { EVIDENCE } from './evidence.js'

export const ports = {
  A1: '交接值班台 · E-09', A2: '唤醒 · B-4', B: '执行删除 · Maya',
  C: '移除覆盖层 · E-13', D: '外发脱敏摘要', 放弃: '终止会话'
}
export const notes = { none:'不留附言', soup:'汤还是那么难喝。', door:'我开过门了。', stop:'别找我。' }
export function manifest(ids) {
  return Object.keys(EVIDENCE).filter(id => ids.includes(id))
}
export function blocked(port, c, ids) {
  if (port === 'A2' && !c.receiptS12Matched && !ids.includes('ev_kessler_queue') && !ids.includes('ev_e13_brain_log')) return '缺少床位索引。核对 S12、删除队列或神经日志。'
  if (port === 'B' && !c.c4_1_protocol_active) return '需回白色房间激活哀悼协议。'
  if (port === 'D' && manifest(ids).length < 12) return '至少需要 12 份不同的证据摘要。'
  return ''
}
export function resolve({port, c, ids, order, note, copy, expired, early}) {
  if (!Object.hasOwn(ports, port) || blocked(port,c,ids)) return
  if (port === 'A2' && !Object.hasOwn(notes,note)) return
  if (port === 'B' && typeof copy !== 'boolean') return
  const id = expired && !(early && port==='放弃') ? '被清理' : port === 'B' && copy ? 'B-' : port
  const lines = []
  const result = {id, lines, intent:port}
  if (id === '被清理') {
    lines.push('追踪归零　／　意向已登记　·　未执行','复核结束　　0x14F 已清理')
    if(!c.extractReceived)lines.push('值班室的打印机吐出一张空白页。','下一张纸上，只有半截时间。')
    if(c.extractReceived)lines.push('另一台设备　／　此前收到的匿名摘录仍在。','“东门的原表，我再去找一次。”')
  } else if (id === 'A1') {
    lines.push('E-13　维生继续　▏\nE-09　值班台接入　▏','窗口权限　只读　／　本人签收','窗玻璃里，走廊的灯一盏一盏熄了。天亮了。',c.lenaReply==='refuse'?'值班员退回了空表。“不用签交接人。签你自己的名字就行。”':'值班员把表转了半圈。“这里，签收人。”','交班记录　06:00\n签收人　Lena Voss')
    if(c.fridayRead)lines.push('交班台便笺　／　莱娜的字迹\n“今天星期五。明天换班，请给里面的人写一张星期六。”')
    if(c.e07_ended)lines.push('B-2　／　只读 · 探视记录 1。')
    else if(c.e07_light && c.e07_entered)lines.push('莱娜　“B-2 床头那盏小的，留着。”')
  } else if (id === 'A2') {
    result.note = note
    lines.push('B-4　唤醒成功　／　陈默','护士把 S12 领物袋放在床头。录音笔的电池盖还缠着胶布。')
    if(note !== 'none') lines.push('附言　／　借把小十字 · R06 维修登记\n'+notes[note])
    lines.push(...{
      none:['陈默　“我记得有人敲门。我没开。”','玄关只剩一只空钩。旧电脑上，那封群发信还开着。','陈默把寻人单折好。周寒接过一半。\n“走，先去东门。”'],
      soup:['陈默　“那天我就不该往里加第二遍盐。”','保温瓶旁边摆着两只碗。'+(c.trialHeard?'瓶盖上贴着一截胶布，写着“记得关火”。':''),'探视申请　／　陈默\n“能把椅子再往床边挪一点吗？”'],
      door:['探视申请　关系证明待补','次日　／　合租续约单　关系栏　伴侣','陈默抬手，在玻璃上轻轻敲了两下。','隔了好一会儿，第三下才落下来。'],
      stop:['陈默　“周寒，照片先别登了。”','周寒放下包，拉了把椅子坐在他身边。','S12　／　折起的纸条\n“对不起。写这三个字的时候，我以为我能自己回来。”\n未寄出']
    }[note])
  } else if (id === 'B') {
    lines.push('请求来源　Maya 本人　／　导出副本　否',...(c.mayaForgiveness?['Maya　“我不恨她了。”']:[]),'Maya　“豌豆汤真的很恶心。”','原分区删除完成。',...(c.sunBack?['家中旧物箱　／　太阳右侧的缝线还在。']:['物品标签　／　太阳布偶 · 旧藏']),'数年后　／　同城赠送\n旧太阳，布的。右边缝过，洗干净了。','“我女儿想知道，它晚上怕不怕黑？”\n“以前怕。你给它留盏灯吧。”','旧太阳　·　已送出')
  } else if (id === 'B-') {
    lines.push('Maya 请求　不留副本　／　执行　保留一份','外部副本写入完成。原分区已删除。','年度清点　01　／　未命名　无人认领　启动次数 0','年度清点　02　／　未命名　无人认领　启动次数 0','“这份也清掉？”\n“……先别删。”')
  } else if (id === 'C') {
    lines.push('E-13　覆盖层移除完成。','诊室　／　医生把一串钥匙放回透明袋。\n“慢慢来。今天先认一认回家的路。”','出院物品　钥匙一串，外套一件。','玄关。门外响了两下。手碰到了挂钩上的钥匙。','第三下还没落下来，门开了。','“您好，快递。”')
  } else if (id === '放弃') {
    lines.push(early?'自检后断开 · 未申请处置。':'处置预演已撤销 · 授权剩余 01。','停止接收输入。',c.cakeConfirmed?'周寒　“我亲手交给她了。”':c.e07_entered?'床旁通话　已接通':'本机缓存　／　陈默的邮件　10-06 22:13 已读')
  } else {
    const valid = manifest(ids)
    if(order.length!==valid.length || !valid.every(i=>order.includes(i))) return
    result.sent=order.slice(0,-3)
    result.pending=order.slice(-3)
    const has=i=>result.sent.includes(i)
    const S=has('ev_carousel_memo') && c.dualSigned
    const P=has('ev_carousel_memo') && c.backupVerified
    const R=has('ev_bait_protocol') && c.channelChecked
    lines.push((c.returnLog?'10-07　未送达\n':'')+'本次确认 '+result.sent.length+' 份　／　另有 3 份状态未知','凌晨　／　报社校样\n周寒划掉了标题里的“找到了”。\n“家属明天会拿着这张报纸来问，在哪儿。”','数日后　／　余晖乐园采集项目接受调查，家属复核窗口开放。')
    if(has('ev_bait_protocol')) lines.push('内部备忘录显示，求助通道被纳入监控。')
    if(S) lines.push('补充更正　17:06\n批准第二阶段例外放行、要求保留介质的，是同一名安全负责人。原报道已更正。')
    if(P) lines.push('调查组已收到保管记录，存储介质状态待核验。')
    if(S && P && R) lines.push('采访核实函　／　经办岗位、第二页、通路纳入监控的时间。','几天后　09:42　周寒收件箱　／　第二页\n周编辑：\n你问我当时有没有看见。\n第二页我看过。她没有签字。\n我知道她没有签字。\n当年调查组问过一次。我说没看见。\n今天下午我会把原件送过去。\nMarcus Thorne　〔扫描件 · 两页〕','09:43　回复：第二页\n还有一件事。那块盘不是公司的财产。\n找到以后，别替她决定。请先问她。\nM. Thorne','周寒　“先别把名字挂上去。”\n“他不是说下午来吗？”\n“那就等到下午。”','数日后　／　本人到场，调查组签收许可原件两页。\n科赛雷诺科技原分管运营与安全的副总裁 Marcus Thorne 已主动接受调查。介质下落仍待确认。')
    if(c.familyMatched && c.relayContact && has('ev_marta')) {
      lines.push('家属登记回执　／　门岗与病区材料已配对，母女两人的记录并入同一申请。')
      if(c.cakeConfirmed)lines.push('周寒收到一张照片。小盘子里是一块草莓蛋糕，整只蛋糕还没切第二刀。','背面写着：“第一块给我自己。”')
    }
    lines.push('家属复核窗口　08:30\n队伍一直排到了走廊拐角。有人搬来了一排椅子。')
  }
  return result
}

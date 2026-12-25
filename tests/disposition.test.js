import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EVIDENCE } from '../src/data/evidence.js'
import { resolve, notes, ports } from '../src/data/disposition.js'

const ids=Object.keys(EVIDENCE).slice(0,12)
const c={receiptS12Matched:true,c4_1_protocol_active:true,dualSigned:true,backupVerified:true,channelChecked:true}
const run=(port,args={})=>resolve({port,c,ids,order:ids,note:'none',copy:false,...args})
test('母女核验、访客附页回执和口信确认分别生效',()=>{
  for (const familyMatched of [false,true]) {
    for (const cakeConfirmed of [false,true]) {
      for (const delivered of [false,true]) {
        const order=delivered?ids:[...ids.filter(i=>i!=='ev_marta'),'ev_marta']
        const text=run('D',{order,c:{familyMatched,cakeConfirmed,relayContact:true}}).lines.join('')
        assert.equal(text.includes('母女两人'),familyMatched && delivered)
        assert.equal(text.includes('草莓蛋糕'),familyMatched && delivered && cakeConfirmed)
      }
    }
  }
})
test('归零后只回收此前实际签收的摘录',()=>{
  for(const extractReceived of [true,false]){
    const r=run('D',{expired:true,c:{...c,extractReceived}})
    assert.equal(r.lines.join('').includes('另一台设备'),extractReceived)
    assert.equal(r.lines.join('').includes('打印机'),!extractReceived)
    assert.equal(r.lines.join('').includes('主动接受调查'),false)
  }
})
test('留灯、维持撤除和未探视分开处理',()=>{
  const visit={leftLamp:true,e07_light:true,e07_entered:true}
  const a1=c=>run('A1',{c}).lines.join('')
  assert.match(a1(visit),/留着/)
  assert.doesNotMatch(a1({...visit,e07_ended:true}),/留着/)
  assert.doesNotMatch(a1({...visit,e07_entered:false}),/留着/)
  assert.doesNotMatch(a1({}),/星期五/)
  assert.match(a1({fridayRead:true}),/星期五/)
})
test('八种归档与四种留言',()=>{
  const all=Object.keys(ports).map(p=>run(p).id)
  all.push(run('B',{copy:true}).id,run('D',{expired:true}).id)
  assert.equal(new Set(all).size,8)
  const scenes=Object.keys(notes).map(note=>run('A2',{note}).lines.join(''))
  assert.equal(new Set(scenes).size,4)
  assert.ok(!scenes[0].includes('附言'))
})
test('权限、重复卡、伪造顺序与空白确认',()=>{
  for(const port of ['A2','B'])assert.equal(run(port,{c:{}}),undefined)
  assert.equal(run('B',{copy:null}),undefined)
  assert.equal(run('A2',{note:''}),undefined)
  const duplicates=[ids[0],...ids.slice(0,11)]
  assert.equal(run('D',{ids:duplicates,order:duplicates}),undefined)
  assert.equal(run('D',{order:duplicates}),undefined)
})
test('截止优先于处置，五章早退单列',()=>{
  for(const port of Object.keys(ports)){
    const r=run(port,{expired:true})
    assert.equal(r.id,'被清理')
    assert.ok(!r.sent && !r.note)
  }
  assert.equal(run('放弃',{early:true,expired:true}).id,'放弃')
})
test('第二页依赖三个附页和实际回执',()=>{
  for(let mask=0;mask<8;mask++){
    for(const tail of [null,ids[1],ids[2]]){
      const order=tail?[...ids.filter(x=>x!==tail),tail]:ids
      const r=run('D',{order,c:{dualSigned:mask&1,backupVerified:mask&2,channelChecked:mask&4}})
      assert.equal(r.sent.length,9)
      assert.deepEqual(r.pending,order.slice(-3))
      const text=r.lines.join('')
      assert.equal(text.includes('主动接受调查'),mask===7 && !tail)
      assert.equal(text.includes('补充更正'),!!(mask&1) && tail!==ids[1])
      assert.equal(text.includes('保管记录'),!!(mask&2) && tail!==ids[1])
      assert.equal(text.includes('纳入监控'),tail!==ids[2])
    }
  }
})

test('未建立转寄不得刊登家属信息',()=>{
 const result=run('D',{c:{familyMatched:true,cakeConfirmed:true}})
 assert.doesNotMatch(result.lines.join(''),/母女两人|草莓蛋糕/)
})
test('病房灯不依赖园区照片，撤除后不再留灯',()=>{
 const visit={e07_light:true,e07_entered:true}
 assert.match(run('A1',{c:visit}).lines.join(''),/床头/)
 assert.doesNotMatch(run('A1',{c:{...visit,e07_ended:true}}).lines.join(''),/床头/)
})
test('询问母亲后才有回答',()=>{
 assert.doesNotMatch(run('B',{c:{...c,mayaMother:true}}).lines.join(''),/不恨/)
 assert.match(run('B',{c:{...c,mayaForgiveness:true}}).lines.join(''),/不恨/)
})

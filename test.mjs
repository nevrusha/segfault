import {lessons,projects} from './site/course.mjs'
import {order,notes,examples} from './site/reading.mjs'
import {build,execute} from './site/engine.mjs'
import assert from 'node:assert/strict'
assert.deepEqual(order.slice().sort((a,b)=>a-b),lessons.map((_,i)=>i))
for(const id of order){
  assert.ok(notes[id]?.includes('\n\n>') || examples[id]?.[1], 'Missing example '+id)
  assert.ok(lessons[id].tests.length)
}
let count=0
for(const item of [...lessons,...projects]){
  console.log(item.title)
  const {module}=await build(item.solution)
  for(const [input,expected] of item.tests){
    assert.equal(execute(module,input).trim(),expected)
    count++
  }
}
console.log(count,'tests OK')

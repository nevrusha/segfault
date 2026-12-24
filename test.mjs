import {lessons,projects} from './site/course.mjs'
import {build,execute} from './site/engine.mjs'
import assert from 'node:assert/strict'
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

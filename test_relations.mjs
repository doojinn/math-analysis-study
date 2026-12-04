import {edges,positions} from './web/relations.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {knowledge}=JSON.parse(readFileSync('catalog.json'))
const adj=new Map(knowledge.map(k=>[k.id,new Set()]))
for(const [a,b,r] of edges){
 assert(a!==b&&r&&!adj.get(a).has(b))
 adj.get(a).add(b);adj.get(b).add(a)
}
const reached=new Set([knowledge[0].id])
for(const id of reached){
 assert(positions[id].every(Number.isFinite))
 for(const next of adj.get(id))reached.add(next)
}
assert.equal(reached.size,knowledge.length)
console.log(reached.size,'connected nodes,',edges.length,'edges')

const fs = require("fs"),
  assert = require("node:assert/strict");
eval(
  ["data", "engine"]
    .map((n) => fs.readFileSync("app/src/main/assets/" + n + ".js", "utf8"))
    .join("\n") +
    `
const g=start(0,'Test'),a=g.clubs[0],b=g.clubs[1]
let m=kickoff(a,b)
for(let k=1;k<6;k++)assert(change(m,0,k,bench(m,0)[0]))
assert(!change(m,0,6,bench(m,0)[0]))
let seed=991,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let cards=0,hurt=0
for(let i=0;i<100;i++){
 const t=kickoff(a,b)
 while(t.tick<540)advance(t,r)
 hurt+=t.log.filter(x=>x.includes("Sakatlık")).length
 cards+=t.red[0]+t.red[1]
 match(a,b,r,t)
 for(let team of [a,b]){
 const starters=eleven(team)
 assert.equal(starters.length,11)
 assert(starters.every(x=>!x.hurt&&!x.ban))
 }
}
assert(cards&&hurt)
console.log({cards,hurt})
`,
);

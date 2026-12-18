const assert = require("node:assert/strict"),
  fs = require("fs");
eval(
  ["data", "engine"]
    .map((n) => fs.readFileSync("app/src/main/assets/" + n + ".js", "utf8"))
    .join("\n") +
    `
let g=start(0,'Test')
assert.equal(g.clubs.length,134)
for(const c of g.clubs){
 assert.equal(new Set(eleven(c)).size,11)
 assert(roles.every(r=>c.squad.some(p=>p.pos===r)))
}
for(const weeks of g.schedule){
 let n=weeks[0].length*2
 assert.equal(new Set(weeks.flat().map(p=>p.join('-'))).size,n*(n-1))
 for(const w of weeks)assert.equal(new Set(w.flat()).size,n)
}
let buyerGame=start(0,"Purchase"),seller=buyerGame.clubs[1]
let candidate=seller.squad.find(p=>seller.squad.filter(x=>x.pos===p.pos).length>5)
let balance=buyerGame.clubs[0].cash,fee=price(candidate)
assert(deal(buyerGame,1,seller.squad.indexOf(candidate),'buy'))
assert(buyerGame.clubs[0].squad.includes(candidate))
assert.equal(buyerGame.clubs[0].cash,balance-fee)
let liveGame=start(0,"Match")
let pair=liveGame.schedule[0][0].find(x=>x.includes(0))
let m=kickoff(...pair.map(id=>liveGame.clubs[id]))
let h=pair.indexOf(0),sub=bench(m,h)[0]
assert(change(m,h,1,sub))
assert(!change(m,h,2,sub))
for(let i=0;i<270;i++)advance(m,Math.random,h)
assert.equal(m.tick,270)
let summary=next(liveGame,m)
assert.equal(m.tick,540)
assert.deepEqual(summary.score,pair.slice(2))
assert.equal(liveGame.week,1)
let proposal=terms(sub,'buy')
assert(counter(sub,'buy',{...proposal,fee:0}))
assert(counter(sub,'buy',{...proposal,wage:0}))
assert(!counter(sub,'buy',proposal))
let extra=start(0,"Bid"),idx=extra.clubs[0].squad.findIndex(p=>offer(extra,p));assert(idx>=0);assert(sell(extra,idx));assert.equal(extra.clubs.flatMap(c=>c.squad).length,3771)
let a=g.clubs[1],player=a.squad.find(p=>a.squad.filter(x=>x.pos===p.pos).length>5)
assert(deal(g,1,a.squad.indexOf(player),'loan'))
assert(deal(g,0,0,'renew'))
let old=g.clubs[0].cash;g.clubs[0].cash=0;assert(!deal(g,1,0,'buy'));g.clubs[0].cash=old
for(let year=0;year<3;year++){
 for(let j=0;j<38;j++)next(g)
 for(let t of g.clubs)assert.equal(t.w+t.d+t.b,2*(table(g,t.l).length-1))
 assert.equal(g.clubs.reduce((s,t)=>s+t.gf-t.ga,0),0)
 assert(g.cups.every(c=>c.rounds.length===4&&c.ids.length===1))
 let promoted=table(g,6).slice(0,3)
 next(g)
 assert(promoted.every(c=>c.l===5))
 assert(a.squad.includes(player))
 assert.equal(g.clubs.flatMap(c=>c.squad).length,3771)
}
assert.equal(JSON.parse(JSON.stringify(g)).year,2029)
console.log('OK 134 clubs, 3771 players, schedule, loans, renewal, budget, 3 seasons')
`,
);

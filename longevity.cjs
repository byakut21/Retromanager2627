const fs = require("fs");
eval(
  ["data", "engine"]
    .map((n) => fs.readFileSync("app/src/main/assets/" + n + ".js", "utf8"))
    .join("\n") +
    `
let g=start(96,'Test'),frequency=0,max=0,goals=0,games=0
let seed=258
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
for(let y=0;y<10;y++){
for(let i=0;i<38;i++)next(g)
for(let w of g.schedule.flat())for(let [a,b,x,y] of w){games++;goals+=x+y;max=Math.max(max,x,y);frequency+=x===y}
console.log(g.year,JSON.stringify(g).length,g.clubs.filter(c=>c.cash<0).length)
next(g)
}
console.log({games,goals,max,draws:frequency})
`,
);

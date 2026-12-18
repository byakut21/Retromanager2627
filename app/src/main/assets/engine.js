const leagues = [
  "Premier League",
  "Bundesliga",
  "La Liga",
  "Serie A",
  "Ligue 1",
  "Süper Lig",
  "1. Lig",
];
const roles = ["GK", "DF", "MF", "FW"];
function schedule(ids) {
  let weeks = [];
  for (let i = 1; i < ids.length; i++) {
    let w = [];
    for (let j = 0; j < ids.length / 2; j++) {
      let pair = [ids[j], ids[ids.length - 1 - j]];
      w.push((j ? j : i) % 2 ? pair.reverse() : pair);
    }
    weeks.push(w);
    ids.splice(1, 0, ids.pop());
  }
  return weeks.concat(weeks.map((w) => w.map(([a, b]) => [b, a])));
}
function start(id, name) {
  const clubs = data.map(([l, n, u, players, rank], i) => {
    let base = [79, 76, 77, 76, 74, 70, 62][l] + 6 - rank * 0.6;
    return {
      i,
      n,
      l,
      cash: Math.round((base - 50) ** 2 * 30),
      fans: Math.round((base - 50) * 1100),
      form: "433",
      press: 1,
      attack: 1,
      train: 1,
      squad: players.map(([name, pos], j) => {
        let q = Math.round(base + ((j * 7 + i) % 13) - 6);
        return {
          name,
          pos,
          q,
          fit: 100,
          wage: Math.round((q - 40) ** 2 / 24),
          years: 2 + (j % 3),
          goals: 0,
        };
      }),
    };
  });
  let g = {
    id,
    name,
    clubs,
    year: 2026,
    history: [],
    news: ["Yönetim ilk yarıda bitirmenizi bekliyor."],
  };
  reset(g);
  return g;
}
function reset(g) {
  g.week = 0;
  g.schedule = leagues.map((_, l) =>
    schedule(g.clubs.filter((c) => c.l === l).map((c) => c.i)),
  );
  for (let c of g.clubs) {
    Object.assign(c, { w: 0, d: 0, b: 0, gf: 0, ga: 0 });
    for (let p of c.squad) p.goals = 0;
  }
}
function points(c) {
  return c.w * 3 + c.d;
}
function table(g, l) {
  return g.clubs
    .filter((c) => c.l === l)
    .sort(
      (a, b) =>
        points(b) - points(a) || b.gf - b.ga - a.gf + a.ga || b.gf - a.gf,
    );
}
function eleven(c) {
  let pool = c.squad.slice().sort((a, b) => b.q * b.fit - a.q * a.fit);
  let team = [];
  for (let [i, count] of [...("1" + c.form)].entries()) {
    for (let j = 0; j < count; j++) {
      let p =
        pool.find((x) => x.pos === roles[i] && x.pick !== false) ||
        pool.find((x) => x.pos === roles[i]) ||
        pool[0];
      team.push(p);
      pool.splice(pool.indexOf(p), 1);
    }
  }
  return team;
}
function match(a, b, r = Math.random) {
  let sides = [a, b],
    teams = sides.map(eleven),
    score = [0, 0],
    events = [];
  let power = teams.map(
    (t, i) =>
      t.reduce((v, p) => v + p.q * (0.55 + 0.0045 * p.fit), 0) / 11 +
      sides[i].press * 1.4 +
      (i ? 0 : 3),
  );
  let ball = 0;
  for (let m = 1; m <= 90; m++) {
    let c = sides[ball],
      o = sides[1 - ball];
    let edge = power[ball] - power[1 - ball];
    if (r() > 0.55 + edge * 0.007 - o.press * 0.04) {
      ball = 1 - ball;
      continue;
    }
    if (
      r() >
      0.32 + 0.055 * c.attack + 0.035 * o.attack + 0.03 * (+c.form[2] - 2)
    )
      continue;
    let shooter = 10 - Math.floor(r() ** 2 * 7);
    let p = teams[ball][shooter];
    let xg = Math.min(
      0.42,
      Math.max(
        0.04,
        0.145 +
          (p.q - teams[1 - ball][0].q) * 0.004 +
          edge * 0.003 -
          0.018 * (+o.form[0] - 4),
      ),
    );
    let goal = r() < xg;
    if (goal) {
      score[ball]++;
      p.goals++;
    }
    events.push({ m, ball, shooter, name: p.name, goal, xg });
    ball = 1 - ball;
  }
  sides.forEach((c, i) => {
    let x = score[i],
      y = score[1 - i];
    c.gf += x;
    c.ga += y;
    c[x > y ? "w" : x < y ? "b" : "d"]++;
    c.income = 350 + (i ? 0 : Math.round(c.fans * 0.025)) + x * 30;
    c.cost = c.squad.reduce((s, p) => s + p.wage, 0);
    c.cash += c.income - c.cost;
    for (let p of c.squad) {
      p.fit = Math.max(
        50,
        Math.min(
          100,
          p.fit +
            22 -
            6 * c.train -
            (teams[i].includes(p) ? 11 + c.press * 6 : 0),
        ),
      );
      if (r() < c.train * 0.025 && p.q < 95) p.q++;
    }
  });
  return { score, events };
}
function next(g) {
  if (g.week === Math.max(...g.schedule.map((w) => w.length))) {
    let standings = leagues.map((_, l) => table(g, l));
    let c = g.clubs[g.id],
      place = standings[c.l].indexOf(c) + 1;
    g.history.push(
      g.year +
        " • " +
        leagues[c.l] +
        " • " +
        place +
        ". • " +
        points(c) +
        " puan",
    );
    for (let t of standings)
      t.forEach((club, i) => (club.cash += (t.length - i) * 400));
    for (let c of standings[5].slice(-3)) c.l = 6;
    for (let c of standings[6].slice(0, 3)) c.l = 5;
    for (let c of g.clubs)
      for (let p of [...c.squad]) {
        if (p.owner != null) {
          g.clubs[p.owner].squad.push(p);
          c.squad.splice(c.squad.indexOf(p), 1);
          delete p.owner;
        }
      }
    for (let c of g.clubs)
      for (let p of c.squad) {
        p.fit = 100;
        if (!--p.years) {
          p.years = 2;
          p.wage = Math.ceil(p.wage * 1.1);
          c.cash -= p.wage * 4;
        }
      }
    g.news.unshift(
      g.year + " şampiyonları • " + standings.map((t) => t[0].n).join(", "),
    );
    g.year++;
    reset(g);
    return;
  }
  let report;
  for (let weeks of g.schedule)
    for (let pair of weeks[g.week] || []) {
      let [a, b] = pair.map((i) => g.clubs[i]),
        result = match(a, b);
      pair.push(...result.score);
      if (a.i === g.id || b.i === g.id) {
        report = { a: a.i, b: b.i, ...result };
        g.news.unshift(
          g.year +
            " / " +
            (g.week + 1) +
            " • " +
            a.n +
            " " +
            result.score.join("–") +
            " " +
            b.n,
        );
      }
    }
  g.week++;
  return report;
}
function price(p) {
  return Math.round(p.wage * 40 * p.years);
}
function deal(g, from, index, type) {
  let source = g.clubs[from],
    p = source.squad[index],
    me = g.clubs[g.id],
    loan = type === "loan",
    renew = type === "renew";
  let fee = renew ? p.wage * 6 : Math.round(price(p) * (loan ? 0.16 : 1));
  if (
    !p ||
    p.owner != null ||
    renew !== (me === source) ||
    fee > me.cash ||
    (renew && p.years >= 5)
  )
    return false;
  if (!renew) {
    if (
      source.squad.length <= 16 ||
      source.squad.filter((x) => x.pos === p.pos && x.owner == null).length <=
        [2, 5, 5, 3][roles.indexOf(p.pos)]
    )
      return false;
    source.cash += fee;
    source.squad.splice(index, 1);
    me.squad.push(p);
    if (loan) p.owner = from;
  }
  if (!loan) {
    p.years = renew ? p.years + 1 : 3;
    p.wage = Math.ceil(p.wage * 1.1);
  }
  me.cash -= fee;
  g.news.unshift(
    p.name +
      " • " +
      (renew
        ? "Sözleşme uzatıldı"
        : loan
          ? "Sezon sonuna kadar kiralandı"
          : "Transfer tamamlandı") +
      " • " +
      fee +
      " bin €",
  );
  return true;
}

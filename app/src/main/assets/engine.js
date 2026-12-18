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
      tempo: 1,
      style: 1,
      focus: 0,
      broadcast: [1550, 1120, 1100, 1040, 870, 560, 260][l],
      squad: players.map(([name, pos], j) => {
        let q = Math.round(base + ((j * 7 + i) % 13) - 6);
        return {
          name,
          pos,
          q,
          age: 17 + ((j * 11 + i) % 18),
          fit: 100,
          finish: Math.round(base + ((j * 3 + i) % 15) - 7),
          pass: Math.round(base + ((j * 11 + i) % 17) - 8),
          defend: Math.round(base + ((j * 5 + i) % 13) - 6),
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
  for (const c of clubs) {
    const payroll = c.squad.reduce((sum, p) => sum + p.wage, 0);
    c.sponsor = Math.max(
      0,
      Math.round(payroll * 1.1 - c.broadcast - c.fans * 0.0125),
    );
  }
  seedCups(g);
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
  let pool = c.squad
    .filter((p) => !p.hurt && !p.ban && !p.academy)
    .sort((a, b) => b.q * b.fit - a.q * a.fit);
  if (pool.length < 11)
    pool.push(
      ...c.squad.filter((p) => !pool.includes(p)).slice(0, 11 - pool.length),
    );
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
function kickoff(a, b) {
  const sides = [a, b],
    teams = sides.map(eleven);
  return {
    sides,
    teams,
    used: teams.map((t) => new Set(t)),
    minutes: new Map(),
    subs: [0, 0],
    score: [0, 0],
    shots: [0, 0],
    possession: [0, 0],
    red: [0, 0],
    yellow: new Set(),
    events: [],
    log: [],
    tick: 0,
    side: 0,
    carrier: 6,
    x: 52,
    y: 34,
    action: "Başlama vuruşu",
  };
}
function bench(m, i) {
  return m.sides[i].squad.filter(
    (p) => !p.academy && !m.used[i].has(p) && !p.hurt && !p.ban,
  );
}
function change(m, i, k, p) {
  const old = m.teams[i][k];
  if (!old || m.subs[i] >= 5 || !bench(m, i).includes(p) || m.tick >= 540)
    return false;
  m.teams[i][k] = p;
  m.used[i].add(p);
  m.subs[i]++;
  m.log.unshift(Math.ceil(m.tick / 6) + "′ " + old.name + " → " + p.name);
  return true;
}
function advance(m, r = Math.random, human = -1) {
  if (m.tick >= 540) return;
  let i = m.side,
    j = 1 - i,
    c = m.sides[i],
    o = m.sides[j],
    a = m.teams[i],
    b = m.teams[j];
  const pick = (t, lo = 1, hi = 10) => {
    for (let n = 0; n < 15; n++) {
      let k = lo + Math.floor(r() * (hi - lo + 1));
      if (t[k] && !t[k].hurt) return k;
    }
    return Math.max(
      0,
      t.findIndex((p) => p && !p.hurt),
    );
  };
  if (m.restart != null) {
    m.x = m.restart;
    m.y = 34;
    delete m.restart;
    m.action = "Oyun başladı";
  }
  if (!a[m.carrier] || a[m.carrier].hurt) m.carrier = pick(a);
  const p = a[m.carrier],
    def = pick(b, 1, (i ? 105 - m.x : m.x) > 70 ? +o.form[0] : 9),
    d = b[def];
  const min = Math.floor(m.tick / 6) + 1;
  m.tick++;
  m.possession[i]++;
  if (m.tick % 6 === 0) {
    for (let h = 0; h < 2; h++) {
      const team = m.teams[h];
      for (const q of team)
        if (q && !q.hurt) m.minutes.set(q, (m.minutes.get(q) || 0) + 1);
      if (h !== human) {
        let k = team.findIndex((q) => q && q.hurt);
        if (k < 0 && [60, 70, 80].includes(min))
          k = team.reduce(
            (worst, q, l) =>
              q && l && (!team[worst] || q.fit < team[worst].fit) ? l : worst,
            1,
          );
        if (k >= 0 && team[k])
          change(
            m,
            h,
            k,
            bench(m, h).find((x) => x.pos === team[k].pos) || bench(m, h)[0],
          );
      }
    }
  }
  const log = (msg) => {
    m.action = msg;
    m.log.unshift(min + "′ " + msg);
  };
  const turn = (k) => {
    m.side = j;
    m.carrier = k;
  };
  const x = i ? 105 - m.x : m.x;
  const edge =
    p.pass -
    d.defend +
    (i ? -2 : 2) +
    (p.fit - 90) * 0.3 -
    (m.minutes.get(p) || 0) * 0.06 +
    4 * (m.red[j] - m.red[i]);
  if (r() < 0.021 + o.press * 0.006) {
    log("Faul • " + d.name);
    if (r() < (m.yellow.has(d) ? 0.065 : 0.25)) {
      if (
        (m.yellow.has(d) || r() < 0.023) &&
        b.filter(Boolean).length > 7 &&
        def > 0
      ) {
        m.red[j]++;
        b[def] = null;
        d.ban = 2;
        log("Kırmızı kart • " + d.name);
      } else {
        m.yellow.add(d);
        log("Sarı kart • " + d.name);
      }
    }
    if (r() < 0.025 && a.filter((q) => q && !q.hurt).length > 7) {
      p.hurt = 2 + Math.floor(r() * 5);
      log("Sakatlık • " + p.name);
    }
    return;
  }
  if (x >= 77 && r() < 0.37 + 0.055 * c.attack + 0.035 * (+c.form[2] - 2)) {
    const distance = Math.hypot(105 - x, 34 - m.y),
      angle = Math.atan2(m.y - 34, 105 - x);
    const xg = Math.min(
      0.55,
      Math.max(
        0.025,
        0.24 -
          distance * 0.0075 -
          Math.abs(angle) * 0.06 +
          (p.finish - b[0].q) * 0.004 +
          edge * 0.001,
      ),
    );
    const goal = r() < xg;
    m.events.push({
      distance,
      angle,
      m: min,
      ball: i,
      shooter: m.carrier,
      name: p.name,
      goal,
      xg,
    });
    m.shots[i]++;
    if (goal) {
      p.goals++;
      m.score[i]++;
      log("GOL • " + p.name);
    } else m.action = "Şut • " + p.name;
    m.x = i ? 0 : 105;
    m.y = goal ? 32 + r() * 4 : r() < 0.5 ? 27 : 41;
    turn(goal ? 6 : 0);
    m.restart = goal ? 52 : i ? 6 : 99;
    return;
  }
  if (
    r() >
      0.857 +
        edge * 0.002 -
        0.028 * o.press -
        0.02 * c.tempo -
        0.027 * c.style &&
    x > 22
  ) {
    turn(def);
    m.action = "Top kazanıldı • " + d.name;
    return;
  }
  const forward = r() < 0.72 + 0.045 * c.attack;
  const nx = Math.min(
    99,
    Math.max(
      7,
      x + (forward ? 1 : -1) * (5 + r() * 12 + c.style * 3 + c.tempo * 2),
    ),
  );
  m.x = i ? 105 - nx : nx;
  m.y = Math.max(6, Math.min(62, m.y * 0.68 + 34 * 0.32 + (r() - 0.5) * 29));
  m.carrier =
    nx > 74
      ? pick(a, 11 - Number(c.form[2]), 10)
      : nx > 40
        ? pick(a, 1 + Number(c.form[0]), 10 - Number(c.form[2]))
        : pick(a, 1, +c.form[0]);
  m.action = (forward ? "Pas" : "Geri pas") + " • " + a[m.carrier].name;
}
function match(a, b, r = Math.random, live = null, cup = false) {
  const m = live || kickoff(a, b);
  while (m.tick < 540) advance(m, r);
  const { sides, teams, score, events } = m;
  sides.forEach((c, i) => {
    let x = score[i],
      y = score[1 - i];
    if (cup) {
      for (let p of m.used[i]) p.fit = Math.max(50, p.fit - 6);
      return;
    }
    c.gf += x;
    c.ga += y;
    c[x > y ? "w" : x < y ? "b" : "d"]++;
    c.income =
      c.broadcast + c.sponsor + (i ? 0 : Math.round(c.fans * 0.025)) + x * 30;
    c.cost = c.squad.reduce((s, p) => s + p.wage, 0);
    c.cash += c.income - c.cost;
    for (let p of c.squad) {
      if (p.hurt) p.hurt--;
      if (p.ban) p.ban--;
      if (p.academy && r() < 0.07) {
        p.pass = Math.min(99, p.pass + 1);
        p.q = Math.min(95, p.q + 1);
      }
      p.fit = Math.max(
        50,
        Math.min(
          100,
          p.fit +
            22 -
            6 * c.train -
            ((m.minutes.get(p) || 0) / 90) *
              (11 + (c.tempo - 1) * 3 + c.press * 6),
        ),
      );
      if (r() < c.train * 0.055) {
        let skill = ["pass", "finish", "defend"][
          c.focus ? c.focus - 1 : Math.floor(r() * 3)
        ];
        if (p[skill] < 98) {
          p[skill]++;
          if (p.q < 95 && r() < 0.45) p.q++;
        }
      }
    }
  });
  return { score, events, log: m.log, shots: m.shots };
}
function next(g, live = null) {
  if (g.week === Math.max(...g.schedule.map((w) => w.length))) {
    seedCups(g);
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
        p.age++;
        p.fit = 100;
        if (p.age >= 33) {
          for (const stat of ["q", "pass", "finish", "defend"])
            p[stat] = Math.max(45, p[stat] - 2);
        }
        if (p.age > 21) p.academy = false;
        if (!--p.years) {
          p.years = 2;
          p.wage = Math.round((p.q - 40) ** 2 / 24);
          c.cash -= p.wage * 4;
        }
      }
    g.news.unshift(
      g.year + " şampiyonları • " + standings.map((t) => t[0].n).join(", "),
    );
    for (const club of g.clubs)
      club.sponsor += Math.round(
        0.04 * (club.broadcast + club.sponsor + club.fans * 0.0125),
      );
    g.year++;
    reset(g);
    return;
  }
  let report;
  for (let weeks of g.schedule)
    for (let pair of weeks[g.week] || []) {
      let [a, b] = pair.map((i) => g.clubs[i]),
        result = match(
          a,
          b,
          Math.random,
          live && live.sides[0] === a ? live : null,
        );
      pair.push(...result.score);
      if (a.i === g.id || b.i === g.id) {
        report = { forms: [a.form, b.form], a: a.i, b: b.i, ...result };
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
  cupRound(g);
  marketWeek(g);
  g.week++;
  return report;
}
function price(p) {
  return Math.round(p.wage * 40 * p.years);
}
function deal(g, from, index, type, bid = null) {
  let source = g.clubs[from],
    p = source.squad[index],
    me = g.clubs[g.id],
    loan = type === "loan",
    renew = type === "renew";
  if (!p) return false;
  bid = bid || terms(p, type);
  if (counter(p, type, bid)) return false;
  let fee = bid.fee;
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
      source.squad.filter((x) => !x.academy).length <= 16 ||
      source.squad.filter((x) => x.pos === p.pos && x.owner == null).length <=
        [2, 5, 5, 3][roles.indexOf(p.pos)]
    )
      return false;
    source.cash += fee;
    source.squad.splice(index, 1);
    delete p.academy;
    delete p.pick;
    me.squad.push(p);
    if (loan) p.owner = from;
  }
  if (!loan) {
    p.years = bid.years;
    p.wage = bid.wage;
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

function offer(g, p) {
  const c = g.clubs[g.id];
  if (
    p.owner != null ||
    c.squad.filter((x) => !x.academy).length <= 16 ||
    c.squad.filter((x) => x.pos === p.pos && x.owner == null).length <=
      [2, 5, 5, 3][roles.indexOf(p.pos)]
  )
    return;
  const fee = Math.floor(price(p) * 0.85);
  const buyer = g.clubs.find(
    (t) =>
      t !== c &&
      t.cash > fee * 1.2 &&
      t.squad.length < 34 &&
      t.squad.some((x) => x.pos === p.pos && x.q < p.q),
  );
  if (buyer) return { buyer, fee };
}
function sell(g, j) {
  const c = g.clubs[g.id],
    p = c.squad[j],
    bid = offer(g, p);
  if (!bid) return false;
  const { buyer, fee } = bid;
  c.cash += fee;
  buyer.cash -= fee;
  c.squad.splice(j, 1);
  delete p.academy;
  delete p.pick;
  buyer.squad.push(p);
  g.news.unshift(p.name + " → " + buyer.n + " • " + fee + " bin €");
  return true;
}
const cupNames = [
  "Avrupa Şampiyonlar Kupası",
  "Avrupa Kupası",
  "Konferans Kupası",
];
function seedCups(g) {
  const order = Array.from({ length: 6 }, (_, l) =>
    g.year === 2026
      ? g.clubs
          .filter((c) => c.l === l)
          .sort((a, b) => data[a.i][4] - data[b.i][4])
      : table(g, l),
  );
  const ids = [];
  for (let k = 0; k < 8; k++) for (let t of order) ids.push(t[k].i);
  g.cups = cupNames.map((name, i) => ({
    name,
    ids: ids.slice(i * 16, i * 16 + 16),
    rounds: [],
  }));
}
function cupRound(g) {
  if (![7, 16, 25, 33].includes(g.week)) return;
  for (let cup of g.cups) {
    let winners = [],
      results = [];
    for (let i = 0; i < cup.ids.length / 2; i++) {
      let a = g.clubs[cup.ids[i]],
        b = g.clubs[cup.ids[cup.ids.length - 1 - i]];
      const { score } = match(a, b, Math.random, null, true);
      let winner =
        score[0] === score[1]
          ? Math.random() < 0.5
            ? a
            : b
          : score[0] > score[1]
            ? a
            : b;
      winners.push(winner.i);
      winner.cash += 500 * (cup.rounds.length + 1);
      let line =
        a.n +
        " " +
        score.join("–") +
        " " +
        b.n +
        (score[0] === score[1] ? " • Pen. " + winner.n : "");
      results.push(line);
      if ([a.i, b.i].includes(g.id)) g.news.unshift(cup.name + " • " + line);
    }
    cup.ids = winners;
    cup.rounds.push(results);
    if (winners.length === 1)
      g.news.unshift(cup.name + " şampiyonu • " + g.clubs[winners[0]].n);
  }
}
function terms(p, type) {
  return {
    fee:
      type === "renew"
        ? p.wage * 6
        : Math.round(price(p) * (type === "loan" ? 0.16 : 1)),
    wage: type === "loan" ? p.wage : Math.ceil(p.wage * 1.1),
    years: type === "renew" ? Math.min(5, p.years + 1) : type === "buy" ? 3 : 1,
  };
}
function counter(p, type, bid) {
  const d = terms(p, type);
  if (
    ![bid.fee, bid.wage, bid.years].every(Number.isSafeInteger) ||
    bid.years < 1 ||
    bid.years > 5
  )
    return "Tam sayı girin.";
  const fee = Math.ceil(
    d.fee * (p.years === 1 ? 0.85 : p.q >= 80 ? 0.98 : 0.92),
  );
  if (bid.fee < fee) return "Karşı teklif • " + fee + " bin €";
  if (type === "renew" && bid.years <= p.years)
    return "Daha uzun süreli sözleşme isteniyor.";
  const wage =
    d.wage + Math.max(0, bid.years - d.years) * Math.ceil(p.wage * 0.05);
  if (bid.wage < wage)
    return "Oyuncunun alt sınırı haftalık " + wage + " bin €";
  return "";
}

// AI clubs target a weak position and leave room for the next payroll.
function marketWeek(g) {
  if (![0, 1, 2, 3, 18, 19, 20].includes(g.week)) return;
  for (let l = 0; l < 7; l++) {
    const clubs = g.clubs.filter((t) => t.l === l && t.i !== g.id);
    const buyer = clubs[(g.week + g.year) % clubs.length];
    if (buyer.squad.length >= 32) continue;
    const weak = eleven(buyer)
      .slice(1)
      .sort((a, b) => a.q - b.q)[0];
    const candidates = [];
    for (let seller of clubs) {
      if (seller === buyer || seller.squad.length <= 18) continue;
      const list = seller.squad.filter(
        (p) => p.pos === weak.pos && p.owner == null,
      );
      if (list.length <= (weak.pos === "FW" ? 3 : 5)) continue;
      for (let p of list)
        if (p.q > weak.q + 1 && !p.hurt && price(p) < buyer.cash * 0.25)
          candidates.push({ seller, p });
    }
    if (!candidates.length) continue;
    const { seller, p } = candidates.sort((a, b) => b.p.q - a.p.q)[0];
    const fee = price(p);
    seller.squad.splice(seller.squad.indexOf(p), 1);
    seller.cash += fee;
    buyer.cash -= fee;
    buyer.squad.push(p);
    p.years = 3;
    if (l === g.clubs[g.id].l)
      g.news.unshift(
        p.name + " • " + seller.n + " → " + buyer.n + " • " + fee + " bin €",
      );
  }
}

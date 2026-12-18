let live,
  human,
  speed = 1,
  paused = false,
  coords;
function watch() {
  clearInterval(timer);
  const pair = own(g.schedule[c.l][g.week]);
  human = pair.indexOf(c.i);
  live = kickoff(...pair.map((id) => g.clubs[id]));
  paused = false;
  coords = null;
  root.innerHTML =
    panel(
      "<small>" +
        fixture(pair) +
        "</small><h2 id=score></h2><canvas width=840 height=544 id=field></canvas><div id=event></div><small id=stats></small><div class=row>" +
        button("Durdur", "pauseGame()", "pause") +
        button(
          "Hız ×1",
          'speed=speed===4?1:speed*2;this.textContent="Hız ×"+speed',
        ) +
        button("Sonuca git", "finishLive()") +
        "</div>",
    ) + "<div id=dug></div><section id=comment></section>";
  speed = 1;
  field(1);
  window.scrollTo(0, 0);
  let last = performance.now();
  timer = setInterval(() => {
    if (paused) {
      last = performance.now();
      return;
    }
    let f = ((performance.now() - last) * speed) / 280;
    if (f >= 1) {
      last = performance.now();
      let unavailable = live.teams[human].filter((p) => p && p.hurt).length;
      advance(live, Math.random, human);
      if (live.tick === 540) {
        finishLive();
        return;
      }
      if (
        live.tick === 270 ||
        unavailable < live.teams[human].filter((p) => p && p.hurt).length
      )
        pauseGame();
      f = 0;
    }
    field(f);
  }, 32);
}
function finishLive() {
  clearInterval(timer);
  while (live.tick < 540) advance(live, Math.random, human);
  report = next(g, live);
  live = null;
  draw(0);
  window.scrollTo(0, 0);
}
function pauseGame() {
  paused = !paused;
  document.querySelector(".pause").textContent = paused ? "Devam" : "Durdur";
  el("dug").innerHTML = paused
    ? panel(
        "<h3>" +
          (live.tick === 270 ? "Devre arası" : "Teknik alan") +
          "</h3>Oyun anlayışı" +
          select(
            ["Temkinli", "Dengeli", "Hücum"],
            c.attack,
            "c.attack=+this.value",
          ) +
          "Pres" +
          select(
            ["Düşük", "Dengeli", "Yoğun"],
            c.press,
            "c.press=+this.value",
          ) +
          "Diziliş" +
          select(
            formationOptions,
            formationOptions.indexOf(c.form),
            "c.form=formationOptions[this.value]",
          ) +
          "Çıkan" +
          select(
            live.teams[human].map((p) =>
              !p
                ? "Kırmızı kart"
                : p.pos +
                  " " +
                  p.name +
                  (p.hurt ? " • Sakat" : live.yellow.has(p) ? " • Sarı" : ""),
            ),
            0,
            "",
            "out",
          ) +
          "Giren" +
          select(
            bench(live, human).map(
              (p) => p.pos + " " + p.name + " • %" + p.fit,
            ),
            0,
            "",
            "in",
          ) +
          button(
            "Değişiklik yap • " + live.subs[human] + "/5",
            "substitute()",
            "go",
          ) +
          "<div id=feedback></div>",
      )
    : "";
}
function substitute() {
  if (
    change(live, human, +el("out").value, bench(live, human)[+el("in").value])
  ) {
    pauseGame();
    pauseGame();
    field(1);
  } else
    el("feedback").textContent =
      "Değişiklik hakkı, yedek veya uygun oyuncu yok.";
}
function field(f) {
  const m = live,
    ctx = el("field").getContext("2d");
  el("score").textContent =
    Math.floor(m.tick / 6) + "′  •  " + m.score.join(" – ");
  el("event").textContent = m.action;
  el("stats").textContent =
    "Şut " +
    m.shots.join(" / ") +
    "　Topa sahip olma %" +
    Math.round((100 * m.possession[0]) / (m.tick || 1)) +
    " / %" +
    Math.round((100 * m.possession[1]) / (m.tick || 1));
  el("comment").innerHTML = m.log.slice(0, 10).join("<br>") || "Maç günlüğü";
  ctx.save();
  ctx.scale(8, 8);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? "#196846" : "#1d7450";
    ctx.fillRect(i * 7.5, 0, 7.5, 68);
  }
  ctx.strokeStyle = "#ffffff99";
  ctx.lineWidth = 0.24;
  ctx.strokeRect(1, 1, 103, 66);
  ctx.strokeRect(52.5, 1, 0, 66);
  function disc(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.stroke();
  }
  disc(52.5, 34, 9.15);
  for (let i of [0, 1]) {
    let x = i ? 104 : 1,
      s = i ? -1 : 1;
    ctx.strokeRect(x, 14, 16 * s, 40);
    ctx.strokeRect(x, 25, 5 * s, 18);
    ctx.strokeRect(x, 30, -s, 8);
  }
  if (!coords) coords = { ball: [52, 34], players: [] };
  const dest = [m.x, m.y];
  function move(pt, target, rate) {
    for (let dim = 0; dim < 2; dim++) pt[dim] += (target[dim] - pt[dim]) * rate;
    return pt;
  }
  let ball = move(coords.ball, dest, Math.min(1, 0.22 + f * 0.44));
  m.teams.forEach((team, i) => {
    let k = 0;
    [1, ...m.sides[i].form].forEach((count, line) => {
      for (let n = 0; n < count; n++, k++) {
        if (!team[k] || team[k].hurt) continue;
        let attack = m.side === i;
        let x = [4, 25, 48, 72][line] + (line ? (attack ? 10 : -4) : 0);
        x = (i ? 105 - x : x) + (m.x - 52) * (line ? 0.34 : 0.04);
        let y =
          (68 * (n + 1)) / (+count + 1) + (m.y - 34) * (line ? 0.23 : 0.13);
        if (attack && k === m.carrier && m.restart == null) {
          x = m.x + (i ? 2 : -2);
          y = m.y;
        }
        let idx = i * 11 + k;
        let pt = coords.players[idx] || (coords.players[idx] = [x, y]);
        move(
          pt,
          [Math.min(103, Math.max(2, x)), Math.max(2, Math.min(66, y))],
          Math.min(1, 0.16 * speed),
        );
        disc(...pt, 1.92, i ? "#ffa458" : "#8edaff");
        ctx.font = "bold 2.45px sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#092035";
        ctx.fillText(k + 1, pt[0], pt[1] + 0.8);
      }
    });
  });
  disc(...ball, 1, "white");
  ctx.restore();
}
function europe() {
  return g.cups
    .map((t) =>
      panel(
        "<h3>" +
          t.name +
          "</h3>" +
          t.rounds
            .map(
              (lines, i) =>
                "<details><summary>" +
                ["Son 16", "Çeyrek final", "Yarı final", "Final"][i] +
                "</summary>" +
                lines.join("<br>") +
                "</details>",
            )
            .join("") +
          (t.ids.length === 1
            ? row("Şampiyon", g.clubs[t.ids[0]].n)
            : "<h3>" +
              [8, 17, 26, 34][t.rounds.length] +
              ". hafta</h3>" +
              t.ids
                .slice(0, t.ids.length / 2)
                .map(
                  (id, i) =>
                    "<p>" + fixture([id, t.ids[t.ids.length - 1 - i]]) + "</p>",
                )
                .join("")),
      ),
    )
    .join("");
}
function youth() {
  return panel(
    "<h3>Gelişim takımı</h3><p>21 yaş ve altındaki oyuncuları özel antrenmana alabilirsin. Bu süre içinde maç kadrosuna giremezler. En az 16 oyuncu A takımda kalır. Yaşlar simülasyondur.</p>" +
      c.squad
        .map((p, i) =>
          p.age <= 21
            ? row(
                p.name + " • " + p.age + " • Güç " + p.q,
                button(
                  p.academy ? "A takıma al" : "Gelişime al",
                  "develop(" + i + ")",
                ),
              )
            : "",
        )
        .join(""),
  );
}
function develop(i) {
  let p = c.squad[i];
  if (
    !p.academy &&
    (c.squad.filter((x) => !x.academy).length <= 16 ||
      c.squad.filter((x) => !x.academy && x.pos === p.pos).length <=
        [2, 5, 5, 3][roles.indexOf(p.pos)])
  ) {
    el("msg").textContent = "Bu mevkide yeterli oyuncu yok.";
    return;
  }
  p.academy = !p.academy;
  draw();
}
function negotiate(i, j, type) {
  const p = g.clubs[i].squad[j],
    d = terms(p, type);
  root.innerHTML = panel(
    "<h2>" +
      p.name +
      "</h2>" +
      row("Bütçe", money(c.cash)) +
      row(type === "renew" ? "İmza talebi" : "Kulüp talebi", money(d.fee)) +
      "Teklif (bin €)<input id=bid type=number min=0 value=" +
      d.fee +
      ">Haftalık maaş (bin €)<input id=wage type=number min=1 value=" +
      d.wage +
      " " +
      (type === "loan" ? "disabled" : "") +
      ">" +
      (type === "loan"
        ? "Sezon sonuna kadar"
        : "Yeni sözleşme süresi" +
          select(
            ["1 yıl", "2 yıl", "3 yıl", "4 yıl", "5 yıl"],
            d.years - 1,
            "",
            "years",
          )) +
      button(
        "Teklifi sun",
        "submitOffer(" + i + "," + j + ",'" + type + "')",
        "go",
      ) +
      "<p id=msg></p>" +
      button("Vazgeç", "draw()"),
  );
  window.scrollTo(0, 0);
}
function submitOffer(i, j, type) {
  const p = g.clubs[i].squad[j],
    bid = {
      fee: +el("bid").value,
      wage: +el("wage").value,
      years: el("years") ? +el("years").value + 1 : 1,
    };
  let reason = counter(p, type, bid);
  if (reason) el("msg").textContent = reason;
  else if (deal(g, i, j, type, bid)) draw(0);
  else
    el("msg").textContent =
      "Kulüp teklifi reddetti. Bütçe veya mevki derinliği yetersiz.";
}

function scout() {
  const key = el("search").value.trim().toLocaleLowerCase("tr");
  const pos = roles[+el("position").value - 1];
  const affordable = el("funds").checked;
  let rows = [];
  for (let t of g.clubs)
    if (t !== c)
      t.squad.forEach((p, j) => {
        if (
          p.owner == null &&
          (!pos || p.pos === pos) &&
          (!affordable || price(p) <= c.cash) &&
          p.name.toLocaleLowerCase("tr").includes(key)
        )
          rows.push({ p, j, t });
      });
  el("results").innerHTML =
    rows.length +
    " sonuç • En güçlü 30 oyuncu" +
    rows
      .sort((a, b) => b.p.q - a.p.q)
      .slice(0, 30)
      .map(
        ({ p, j, t }) =>
          "<details><summary>" +
          p.pos +
          " • " +
          p.name +
          " <strong>" +
          p.q +
          "</strong></summary>" +
          row(t.n, money(price(p))) +
          button("Teklif ver", "negotiate(" + t.i + "," + j + ",'buy')") +
          button("Kiralama", "negotiate(" + t.i + "," + j + ",'loan')") +
          "</details>",
      )
      .join("");
}
function searchPanel() {
  return panel(
    '<h3>Oyuncu ara</h3><input type=search id=search placeholder="Futbolcu adı" oninput="scout()">' +
      select(["Her mevki", ...roles], 0, "scout()", "position") +
      '<label><input type=checkbox id=funds onchange="scout()"> Bütçeme uygun</label>' +
      button("Ara", "scout()", "go") +
      "<div id=results></div>",
  );
}
function leaders() {
  const rows = [];
  for (let t of table(g, league))
    for (let p of t.squad) if (p.goals) rows.push({ t, p });
  return panel(
    "<h3>Gol krallığı • Tüm turnuvalar</h3>" +
      rows
        .sort((a, b) => b.p.goals - a.p.goals)
        .slice(0, 10)
        .map(({ p, t }) => row(p.name + " • " + t.n, p.goals))
        .join(""),
  );
}

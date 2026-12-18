const root = document.querySelector("main"),
  tabs = [
    "Merkez",
    "Kadro",
    "Taktik",
    "Pazar",
    "Lig",
    "Fikstür",
    "Maliye",
    "Menü",
    "Avrupa",
    "Altyapı",
  ];
let g,
  c,
  page = 0,
  league = 0,
  target = 0,
  slot = 0,
  report,
  timer;
const el = (id) => document.getElementById(id);
const money = (x) => x.toLocaleString("tr-TR") + " bin €";
const select = (arr, i, action, id = "") =>
  '<select id="' +
  id +
  '" onchange="' +
  action.replace(/"/g, "&quot;") +
  '">' +
  arr
    .map(
      (v, j) =>
        "<option " +
        (i === j ? "selected" : "") +
        ' value="' +
        j +
        '">' +
        v +
        "</option>",
    )
    .join("") +
  "</select>";
const button = (label, action, style = "") =>
  '<button class="' +
  style +
  '" onclick="' +
  action.replace(/"/g, "&quot;") +
  '">' +
  label +
  "</button>";
const panel = (x) => "<section>" + x + "</section>";
const row = (a, b) => "<p class=row>" + a + "<b>" + b + "</b></p>";
const key = (i) => "retro2-" + i;
function menu() {
  clearInterval(timer);
  let slots = [0, 1, 2].map((i) => JSON.parse(localStorage.getItem(key(i))));
  root.innerHTML =
    '<section class=hero><small>2026–27　 /　 7 LİG　 /　 134 KULÜP</small><h1>RETRO<br>MANAGER<span style="color:#69efb7">.</span></h1><p>İlk on biri seç. Sezona damganı vur.</p></section><div class=grid>' +
    panel(
      '<h2>Yeni kariyer</h2><label>Menajer<input id=name maxlength=32 placeholder="Adınız"></label>Lig' +
        select(leagues, league, "league=+this.value;choose()") +
        "Kulüp<div id=clubs></div>Kayıt alanı" +
        select(
          slots.map((s, i) => i + 1 + " • " + (s ? s.clubs[s.id].n : "Boş")),
          slot,
          "slot=+this.value",
        ) +
        button("Göreve başla →", "create()", "go") +
        "<p id=msg></p>",
    ) +
    panel(
      "<h2>Kariyere devam et</h2>" +
        slots
          .map((s, i) =>
            s
              ? "<p>" +
                button(
                  s.clubs[s.id].n + " • " + s.year + " / " + s.week + ". hafta",
                  "resume(" + i + ")",
                ) +
                "</p>"
              : "<p><small>" + (i + 1) + " • Boş kayıt</small></p>",
          )
          .join("") +
        "<small>Maç bitince ve menülerde işlem yapınca otomatik kaydedilir.</small>",
    ) +
    "</div>" +
    panel(
      "<details><summary>Veriler ve lisans</summary>2026/27 sezon ve kulüp sayfalarından derlenen isimler ve mevkiler • Wikipedia katkıda bulunanlar, CC BY-SA 4.0 • creativecommons.org/licenses/by-sa/4.0/ • Kadrolar değişebilir. Yaşlar, güçler, fikstür, mali bilgiler ve sözleşmeler simülasyondur." +
        data.map((d) => "<p>en.wikipedia.org/wiki/" + d[2] + "</p>").join("") +
        "</details>",
    );
  choose();
}
function choose() {
  el("clubs").innerHTML = select(
    data.filter((d) => d[0] === league).map((d) => d[1]),
    0,
    "",
    "club",
  );
}
function create(force) {
  let name = el("name").value.trim().replace(/[<>&]/g, "");
  if (!name) {
    el("msg").textContent = "Menajer adınızı girin.";
    return;
  }
  if (!force && localStorage.getItem(key(slot))) {
    el("msg").innerHTML = button("Mevcut kaydın üzerine yaz", "create(true)");
    return;
  }
  g = start(
    data.indexOf(data.filter((d) => d[0] === league)[+el("club").value]),
    name,
  );
  enter();
}
function resume(i) {
  slot = i;
  g = JSON.parse(localStorage.getItem(key(i)));
  enter();
}
function enter() {
  if (!g.cups) {
    seedCups(g);
    for (let t of g.clubs)
      t.squad.forEach((p, j) => (p.age = 17 + ((j * 11 + t.i) % 18)));
  }
  report = null;
  target = g.id ? 0 : 1;
  league = g.clubs[g.id].l;
  draw(0);
}
function draw(i = page) {
  clearInterval(timer);
  if (i === 7) return menu();
  page = i;
  c = g.clubs[g.id];
  let warning = "";
  try {
    localStorage.setItem(key(slot), JSON.stringify(g));
  } catch (e) {
    warning = "Kayıt yapılamadı. Cihaz alanını kontrol edin.";
  }
  root.innerHTML =
    "<div class=row><h2>" +
    c.n +
    "</h2><small>" +
    g.year +
    "/" +
    ((g.year + 1) % 100) +
    " • " +
    g.week +
    ". hafta</small></div><nav>" +
    tabs
      .map((t, j) => button(t, "draw(" + j + ")", page === j ? "on" : ""))
      .join("") +
    "</nav><div id=msg>" +
    warning +
    "</div>" +
    [
      home,
      roster,
      tactics,
      market,
      standings,
      fixtures,
      finance,
      null,
      europe,
      youth,
    ][page]();
  if (page === 0 && report) replay();
}
function fixture(pair) {
  return pair
    ? g.clubs[pair[0]].n +
        " " +
        (pair.length > 2 ? pair.slice(2).join("–") : " – ") +
        " " +
        g.clubs[pair[1]].n
    : "Bay";
}
function own(w) {
  return w && w.find((p) => p[0] === c.i || p[1] === c.i);
}
function home() {
  let t = table(g, c.l),
    end = g.week === 38,
    p = own(g.schedule[c.l][g.week]);
  return (
    panel(
      "<small>" +
        g.name +
        " • " +
        leagues[c.l] +
        "</small>" +
        row(
          t.indexOf(c) + 1 + ". sıra • " + points(c) + " puan",
          money(c.cash),
        ) +
        "<h3>" +
        (end ? "Sezon sona erdi" : fixture(p)) +
        "</h3>" +
        (p ? button("Canlı 2D maç", "watch()", "live") : "") +
        button(
          end ? "Yeni sezona geç" : p ? "Hızlı sonuç →" : "Haftayı ilerlet",
          "report=next(g);draw()",
          "go",
        ),
    ) +
    (report
      ? panel(
          "<h3>" +
            g.clubs[report.a].n +
            " " +
            report.score.join("–") +
            " " +
            g.clubs[report.b].n +
            "</h3><canvas width=700 height=420 id=pitch></canvas><div id=play></div>" +
            button("Tekrar izle", "replay()") +
            "<details><summary>Maç günlüğü</summary>" +
            report.log.join("<br>") +
            "</details>" +
            report.events
              .filter((e) => e.goal)
              .map((e) =>
                row(
                  e.m + "′ " + e.name,
                  g.clubs[e.ball ? report.b : report.a].n,
                ),
              )
              .join(""),
        )
      : "") +
    "<div class=grid>" +
    panel(
      "<h3>Haber merkezi</h3>" +
        g.news
          .slice(0, 10)
          .map((x) => "<p>" + x + "</p>")
          .join(""),
    ) +
    panel(
      "<h3>Yönetim</h3><p>Hedef • İlk " +
        t.length / 2 +
        "</p>" +
        (t.indexOf(c) < t.length / 2
          ? "Hedef karşılanıyor"
          : "Sonuçlar beklentinin altında") +
        g.history.map((x) => "<p>" + x + "</p>").join(""),
    ) +
    "</div>"
  );
}
function transact(i, j, type) {
  if (deal(g, i, j, type)) draw(0);
  else
    el("msg").textContent =
      "İşlem reddedildi. Bütçe, sözleşme veya mevki derinliği yetersiz.";
}
function saleButton(p, j) {
  const bid = offer(g, p);
  return bid
    ? button(
        "Sat → " + bid.buyer.n + " • " + money(bid.fee),
        "sell(g," + j + ");draw(0)",
      )
    : "";
}
function players(team) {
  let first = eleven(team),
    mine = team === c;
  return team.squad
    .map(
      (p, j) =>
        "<details><summary>" +
        (first.includes(p) ? "<b>XI</b> " : "") +
        p.pos +
        " • " +
        p.name +
        "　<strong>" +
        p.q +
        "</strong>　" +
        p.fit +
        "%</summary>" +
        row("Simülasyon yaşı", p.age) +
        (p.hurt ? " Sakat • " + p.hurt + " maç" : "") +
        (p.ban ? " Cezalı • " + p.ban + " maç" : "") +
        (p.academy ? " Gelişim takımında" : "") +
        row("Pas / Şut / Savunma", [p.pass, p.finish, p.defend].join(" / ")) +
        (mine ? saleButton(p, j) : "") +
        row("Haftalık ücret", money(p.wage)) +
        row("Sözleşme", p.years + " yıl • " + p.goals + " gol") +
        (mine
          ? button(
              p.pick === false ? "Seçime aç" : "Yedeğe al",
              "c.squad[" + j + "].pick=c.squad[" + j + "].pick===false;draw()",
            )
          : "") +
        (p.owner != null
          ? " Kiralık • " + g.clubs[p.owner].n
          : mine
            ? button(
                "Uzat • " + money(p.wage * 6),
                "negotiate(" + team.i + "," + j + ",'renew')",
              )
            : button(
                "Al • " + money(price(p)),
                "negotiate(" + team.i + "," + j + ",'buy')",
              ) +
              button(
                "Kirala • " + money(Math.round(price(p) * 0.16)),
                "negotiate(" + team.i + "," + j + ",'loan')",
              )) +
        "</details>",
    )
    .join("");
}
function roster() {
  return panel(
    "<h3>Maç kadrosu</h3><small>Mevki • Güç • Kondisyon. Sistem uygun oyunculardan en güçlü on biri seçer. Alternatif yoksa yedek oynar. Uzatma için en az %10 zam gerekir. Biten kontratlar iki yıl yenilenir.</small>" +
      players(c),
  );
}
function market() {
  return (
    searchPanel() +
    panel(
      row("Bakiye", money(c.cash)) +
        select(
          g.clubs.map((t) => leagues[t.l] + " • " + t.n),
          target,
          "target=+this.value;draw()",
        ) +
        "<small>Satın alma • 3 yıl, %10 ücret artışı. Kiralama • sezon sonuna kadar.</small>" +
        (target === c.i ? "" : players(g.clubs[target])),
    )
  );
}
const formationOptions = ["433", "442", "352", "541", "451"];
function tactics() {
  return (
    "<div class=grid>" +
    panel(
      "<h3>Oyun planı</h3>Diziliş" +
        select(
          formationOptions.map((f) => f.split("").join("–")),
          formationOptions.indexOf(c.form),
          "c.form=formationOptions[this.value];draw()",
        ) +
        "Pres" +
        select(
          ["Düşük", "Dengeli", "Yoğun"],
          c.press,
          "c.press=+this.value;draw()",
        ) +
        "Risk" +
        select(
          ["Temkinli", "Dengeli", "Hücum"],
          c.attack,
          "c.attack=+this.value;draw()",
        ) +
        "Tempo" +
        select(
          ["Yavaş", "Normal", "Hızlı"],
          c.tempo,
          "c.tempo=+this.value;draw()",
        ) +
        "Pas tercihi" +
        select(
          ["Kısa", "Karma", "Direkt"],
          c.style,
          "c.style=+this.value;draw()",
        ) +
        "Çalışma odağı" +
        select(
          ["Dengeli", "Pas", "Bitiricilik", "Savunma"],
          c.focus,
          "c.focus=+this.value;draw()",
        ) +
        "Antrenman" +
        select(
          ["Dinlenme", "Normal", "Yoğun"],
          c.train,
          "c.train=+this.value;draw()",
        ) +
        "Yoğun pres ve çalışma kondisyonu düşürür. Yüksek risk iki takımın da şut fırsatlarını artırır.",
    ) +
    panel(
      "<h3>İlk 11</h3>" +
        eleven(c)
          .map((p) => row(p.pos + " • " + p.name, p.fit + "%"))
          .join(""),
    ) +
    "</div>"
  );
}
function standings() {
  return (
    leaders() +
    panel(
      select(leagues, league, "league=+this.value;draw()") +
        "<table><tr><th>Kulüp<th>O<th>G<th>B<th>M<th>AV<th>P</tr>" +
        table(g, league)
          .map(
            (t, i) =>
              '<tr class="' +
              (c === t ? "on" : "") +
              '"><td>' +
              (i + 1) +
              " " +
              t.n +
              "<td>" +
              [t.w + t.d + t.b, t.w, t.d, t.b, t.gf - t.ga, points(t)].join(
                "<td>",
              ) +
              "</tr>",
          )
          .join("") +
        "</table>",
    )
  );
}
function fixtures() {
  return panel(
    "<h3>" +
      leagues[c.l] +
      "</h3>" +
      g.schedule[c.l]
        .map(
          (w, i) =>
            "<details><summary>" +
            (i + 1) +
            " • " +
            fixture(own(w)) +
            "</summary>" +
            w.map((p) => "<p>" + fixture(p) + "</p>").join("") +
            "</details>",
        )
        .join(""),
  );
}
function finance() {
  return panel(
    row("Kasa", money(c.cash)) +
      row("Haftalık maaş", money(c.squad.reduce((s, p) => s + p.wage, 0))) +
      row("Maç başına yayın", money(c.broadcast)) +
      row("Maç başına sponsor", money(c.sponsor)) +
      row("Son maç geliri", money(c.income || 0)) +
      row("Taraftar", c.fans) +
      button(
        "Tanıtım • 1.000 bin €",
        'if(c.cash>=1000){c.cash-=1000;c.fans+=2000;draw()}else el("msg").textContent="Bakiye yetersiz"',
      ) +
      "<p>Tanıtım 2.000 taraftar kazandırır. Ev maçlarında taraftar başına 25 € gelir elde edilir.</p>",
  );
}
function replay() {
  clearInterval(timer);
  const ctx = el("pitch").getContext("2d"),
    begin = Date.now();
  let teams = [g.clubs[report.a], g.clubs[report.b]];
  function circle(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffffff99";
    ctx.stroke();
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function frame() {
    let time = (Date.now() - begin) / 1700;
    let e = report.events[Math.floor(time)];
    if (!e) {
      clearInterval(timer);
      el("play").textContent = "Özet sona erdi";
      return;
    }
    let f = time % 1;
    for (let j = 0; j < 14; j++) {
      ctx.fillStyle = j % 2 ? "#176944" : "#196f49";
      ctx.fillRect(j * 50, 0, 50, 420);
    }
    ctx.strokeStyle = "#ffffff99";
    ctx.strokeRect(15, 15, 670, 390);
    ctx.strokeRect(350, 15, 0, 390);
    circle(350, 210, 58);
    for (let x of [15, 685]) {
      ctx.strokeRect(x, 96, x === 15 ? 105 : -105, 228);
      ctx.strokeRect(x, 180, x === 15 ? -12 : 12, 60);
    }
    let start, shot;
    teams.forEach((t, i) => {
      let index = 0;
      [1, ...report.forms[i]].forEach((count, line) => {
        for (let k = 0; k < count; k++) {
          let x =
            [42, 208, 355, 510][line] +
            (line ? (e.ball === i ? 1 : -1) * f * 72 : 0);
          if (i) x = 700 - x;
          let y =
            (420 * (k + 1)) / (+count + 1) + Math.sin(f * 3 + index + e.m) * 14;
          if (i === e.ball && index === e.shooter) {
            const dx = e.distance * 6.38 * Math.cos(e.angle);
            const progress = Math.min(1, f * 2);
            x += ((i ? 15 + dx : 685 - dx) - x) * progress;
            y += (210 + e.distance * 6.38 * Math.sin(e.angle) - y) * progress;
            shot = [x, y];
          }
          if (i === e.ball && index === (e.shooter === 5 ? 6 : 5))
            start = [x, y];
          circle(x, y, 12, i ? "#ffac60" : "#65ceff");
          ctx.fillStyle = "#091824";
          ctx.textAlign = "center";
          ctx.font = "bold 14px sans-serif";
          ctx.fillText(++index, x, y + 5);
        }
      });
    });
    let u = Math.min(1, f * 2),
      v = Math.min(1, Math.max(0, (f - 0.5) * 2.6));
    circle(
      ...shot.map(
        (s, i) =>
          start[i] * (1 - u) +
          s * (u - v) +
          v * (i ? (e.goal ? 214 : 143) : e.ball ? 8 : 692),
      ),
      7,
      "white",
    );
    el("play").textContent =
      e.m +
      "′ " +
      teams[e.ball].n +
      " • " +
      e.name +
      " • " +
      (v === 1 && e.goal ? "GOL" : "Şut") +
      " • xG " +
      e.xg.toFixed(2);
  }
  timer = setInterval(frame, 33);
  frame();
}
menu();

const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    for (const width of [360, 1024]) {
      const p = await b.newPage({ viewport: { width, height: 780 } });
      p.setDefaultTimeout(3000);
      let errors = [];
      p.on("pageerror", (e) => errors.push(String(e)));
      await p.goto("http://127.0.0.1:8192/");
      const click = (text) =>
        p.getByRole("button", { name: text, exact: true }).click();
      await p.fill("#name", "Deneme");
      await click("Göreve başla →");
      for (let tab of [
        "Kadro",
        "Taktik",
        "Pazar",
        "Lig",
        "Fikstür",
        "Maliye",
        "Avrupa",
        "Altyapı",
        "Merkez",
      ]) {
        await click(tab);
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth),
          tab,
        );
      }
      await click("Pazar");
      await p.fill("#search", "Haaland");
      await p.locator("#results summary").first().click();
      await click("Teklif ver");
      await p.fill("#bid", "0");
      await click("Teklifi sun");
      assert((await p.locator("#msg").innerText()).includes("Karşı teklif"));
      await click("Vazgeç");
      await click("Taktik");
      await p.locator("select").first().selectOption("2");
      assert.equal(await p.evaluate(() => c.form), "352");
      await click("Maliye");
      const balance = await p.evaluate(() => c.cash);
      await click("Tanıtım • 1.000 bin €");
      assert.equal(await p.evaluate(() => c.cash), balance - 1000);
      await click("Merkez");
      await click("Canlı 2D maç");
      await click("Durdur");
      await click("Değişiklik yap • 0/5");
      assert.equal(await p.evaluate(() => live.subs[human]), 1);
      await click("Devam");
      await click("Sonuca git");
      await p.waitForTimeout(170);
      assert(await p.locator("#play").innerText());
      await p.reload();
      await click("Arsenal • 2026 / 1. hafta");
      assert.equal(await p.evaluate(() => c.form), "352");
      await click("Menü");
      await p.fill("#name", "İkinci");
      await p.locator("select").first().selectOption("6");
      await p.locator("select").last().selectOption("1");
      await click("Göreve başla →");
      assert.equal(await p.evaluate(() => c.l), 6);
      await click("Menü");
      await click("Arsenal • 2026 / 1. hafta");
      assert.deepEqual(errors, []);
      console.log(width, "OK");
    }
  } finally {
    await b.close();
  }
})();

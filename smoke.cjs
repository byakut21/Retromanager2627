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
        "Merkez",
      ]) {
        await click(tab);
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth),
          tab,
        );
      }
      await click("Maçı oyna →");
      await p.waitForTimeout(170);
      assert(await p.locator("#play").innerText());
      await p.reload();
      await click("Arsenal • 2026 / 1. hafta");
      assert.deepEqual(errors, []);
      console.log(width, "OK");
    }
  } finally {
    await b.close();
  }
})();

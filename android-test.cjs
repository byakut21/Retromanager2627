const assert = require("node:assert/strict");
(async () => {
  const tabs = await (await fetch("http://127.0.0.1:9222/json")).json();
  const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let id = 0;
  function run(expression) {
    return new Promise((resolve, reject) => {
      ws.onmessage = ({ data }) => {
        let msg = JSON.parse(data);
        if (msg.id === id) {
          if (!msg.result || msg.result.exceptionDetails) reject(Error(data));
          else resolve(msg.result.result.value);
        }
      };
      ws.send(
        JSON.stringify({
          id: ++id,
          method: "Runtime.evaluate",
          params: { expression, returnByValue: true },
        }),
      );
    });
  }
  assert(await run("document.body.innerText.includes('Yeni kariyer')"));
  await run("el('name').value='Test';document.querySelector('.go').click()");
  assert.equal(await run("c.n"), "Arsenal");
  await run("watch();pauseGame();substitute()");
  assert.equal(await run("live.subs[human]"), 1);
  assert(await run("!!el('field')"));
  await run("finishLive()");
  assert.equal(await run("g.week"), 1);
  assert(await run("!!el('pitch')"));
  await run("menu();resume(0)");
  assert.equal(await run("g.week"), 1);
  console.log("Android WebView career, match and save passed");
  ws.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

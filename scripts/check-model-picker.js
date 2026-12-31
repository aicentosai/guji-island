// Run with playwright-cli run-code on a disposable loopback lite build.
async (page) => {
  const base = page.url();
  if (!/^http:\/\/127\.0\.0\.1:\d+\/$/.test(base)) throw Error("Use a local test build.");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.locator('input[name="' + name + '"]');
  const options = page.locator(".ai-model-fetch ~ label select");
  const custom = () => button("自定义接口").click();
  const get = () => button("获取模型列表").click();
  const profile = base + "?profile=ui-" + Date.now();
  const address = "https://a.invalid/v1";
  for (const change of ["address", "key", "provider", "close"]) {
    let unblock, started;
    const pending = new Promise((resolve) => (unblock = resolve));
    const sent = new Promise((resolve) => (started = resolve));
    let calls = 0;
    const mock = async (route) => {
      const request = route.request();
      if (request.url().startsWith(base)) return route.fallback();
      if (request.method() !== "GET" || !request.url().endsWith("/models")) return route.abort();
      if (++calls === 1) {
        started();
        await pending;
        return route.fulfill({ status: change === "key" ? 401 : 200, json: { data: ["old"] } });
      }
      await route.fulfill({ json: { data: ["new"] } });
    };
    await page.route("**/*", mock);
    try {
      await page.goto(profile);
      await button("AI 配置").click();
      await custom();
      await field("endpoint").fill(address);
      await field("key").fill("mock-only");
      await get();
      await sent;
      if (change === "address") await field("endpoint").fill("https://b.invalid/v1");
      if (change === "key") await field("key").fill("mock-changed");
      if (change === "provider") {
        await button("更换服务商").click();
        await page.locator(".ai-providers button").filter({ hasText: "OpenAI" }).click();
        await field("key").fill("mock-only");
      }
      if (change === "close") {
        await button("关闭").click();
        await button("AI 配置").click();
        await custom();
        await field("endpoint").fill(address);
      }
      if (!(await button("获取模型列表").isEnabled({ timeout: 1000 })))
        throw Error(change + ": new lookup blocked");
      await get();
      await options.selectOption("new");
      unblock();
      await page.waitForTimeout(200);
      if ((await options.locator("option").allTextContents()).at(-1) !== "new")
        throw Error(change + ": stale response");
      await field("key").fill("mock-next");
      if ((await field("model").inputValue()) || (await options.count()))
        throw Error(change + ": stale selection");
      await field("model").fill("manual-id");
      await field("key").fill("mock-final");
      if ((await field("model").inputValue()) !== "manual-id")
        throw Error(change + ": manual ID lost");
    } finally {
      unblock();
      await page.unroute("**/*", mock);
    }
  }
}

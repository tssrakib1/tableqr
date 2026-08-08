const { chromium } = require('playwright');
(async()=>{
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto('http://localhost:3000/install', { waituntil: 'networkidle', timeout: 5000 });
  await page.getByRole('button', { name: 'Start installation' }).click();
  await page.getByRole('button', { name: 'Run checks' }).click();
  await page.getByText('Database connection').waitFor({ state: 'visible', timeout: 5000 });

  const inputEls = await page.locator('#main input').evaluateAll((els) =>
    els.map((el) => {
      const input = /** @type {HTMLInputElement} */ (el);
      const style = getComputedStyle(input);
      return {
        tag: input.tagName,
        type: input.type,
        disabled: input.disabled,
        readOnly: input.readOnly,
        ariaLabel: input.getAttribute('aria-label'),
        name: input.name,
        className: input.className,
        pointerEvents: style.pointerEvents,
        cursor: style.cursor,
        display: style.display,
        visibility: style.visibility,
        width: style.width,
        height: style.height,
        value: input.value,
      };
    })
  );

  console.log(JSON.stringify(inputEls, null, 2));

  const host = page.getByLabel('Database host');
  const hostBox = await host.boundingBox();
  console.log('hostbox', hostBox);
  if (hostBox) {
    const center = { x: hostBox.x + hostBox.width / 2, y: hostBox.y + hostBox.height / 2 };
    const el = await page.evaluate(({ x, y }) => {
      const e = document.elementFromPoint(x, y);
      if (!e) return null;
      const s = getComputedStyle(e);
      return {
        tag: e.tagName,
        id: e.id,
        className: e.className,
        aria: e.getAttribute('aria-label'),
        pointerEvents: s.pointerEvents,
        cursor: s.cursor,
        text: e.textContent?.slice(0, 50),
      };
    }, center);
    console.log('elementFromPoint center:', JSON.stringify(el));
  }

  const body = await page.evaluate(() => ({
    innerHTML: document.body.innerHTML.slice(0, 500),
    bodyOverflow: getComputedStyle(document.body).overflow,
    htmlOverflow: getComputedStyle(document.documentElement).overflow,
  }));
  console.log(JSON.stringify(body,null,2));

  await browser.close();
})();

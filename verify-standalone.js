const { spawn, execSync } = require('child_process');
const mysql = require('mysql2/promise');

const DB_NAME = 'qr_menu_standalone_test';
const PORT = 3020;
const HOST = `http://127.0.0.1:${PORT}`;
const envBase = {
  INSTALLER_ENABLED: 'false',
  DATABASE_URL: `mysql://root:@127.0.0.1:3306/${DB_NAME}`,
  APP_SECRET: 'standalone-test-secret',
  APP_URL: HOST,
  ADMIN_PASSWORD: 'admin123',
  PORT: String(PORT),
  HOSTNAME: '127.0.0.1',
};

async function resetDb() {
  const conn = await mysql.createConnection({ host: '127.0.0.1', port: 3306, user: 'root', password: '' });
  await conn.query(`DROP DATABASE IF EXISTS \`${DB_NAME}\`;`);
  await conn.query(`CREATE DATABASE \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  await conn.end();
}

async function fetchStatus(url) {
  const res = await fetch(url);
  return { status: res.status, ok: res.ok || res.status === 200, text: await res.text() };
}

async function waitForReady(urls, timeoutMs = 45000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    let ready = true;
    for (const url of urls) {
      try {
        const res = await fetchStatus(url);
        if (!res.ok) ready = false;
      } catch {
        ready = false;
      }
    }
    if (ready) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Server did not become ready');
}

async function getDbCounts() {
  const conn = await mysql.createConnection({ host: '127.0.0.1', port: 3306, user: 'root', password: '', database: DB_NAME });
  try {
    const [tables] = await conn.query('SHOW TABLES');
    const names = tables.map((row) => Object.values(row)[0]).sort();
    const [[m]] = await conn.query('SELECT COUNT(*) AS c FROM __drizzle_migrations');
    const [[s]] = await conn.query('SELECT COUNT(*) AS c FROM settings');
    const [[c]] = await conn.query('SELECT COUNT(*) AS c FROM categories');
    const [[p]] = await conn.query('SELECT COUNT(*) AS c FROM products');
    const [[o]] = await conn.query('SELECT COUNT(*) AS c FROM orders');
    const [[i]] = await conn.query('SELECT COUNT(*) AS c FROM order_items');
    const [[m2]] = await conn.query('SELECT COUNT(*) AS c FROM media');
    const [[d1]] = await conn.query('SELECT COUNT(*) AS c FROM delivery_jobs');
    const [[d2]] = await conn.query('SELECT COUNT(*) AS c FROM delivery_provider_configs');
    return {
      tables: names,
      migrations: m.c,
      settings: s.c,
      categories: c.c,
      products: p.c,
      orders: o.c,
      orderItems: i.c,
      media: m2.c,
      deliveryJobs: d1.c,
      deliveryProviderConfigs: d2.c,
    };
  } finally {
    await conn.end();
  }
}

async function checkAssets() {
  const home = await fetchStatus(`${HOST}/`);
  if (!home.ok) throw new Error(`home failed: ${home.status}`);
  const matches = [...home.text.matchAll(/(?:src|href)="([^"]*(?:\/_next\/static\/|\/favicon\.[^"]*))"/g)]
    .map((match) => match[1])
    .filter((value, index, arr) => arr.indexOf(value) === index);
  for (const assetPath of matches) {
    const result = await fetchStatus(`${HOST}${assetPath}`);
    if (!result.ok) throw new Error(`asset failed: ${assetPath} => ${result.status}`);
  }
}

async function startAndVerify(cwd, label) {
  const child = spawn(process.execPath, ['server.js'], {
    cwd,
    env: { ...process.env, ...envBase },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  try {
    const urls = [`${HOST}/`, `${HOST}/menu/dine-in`, `${HOST}/menu/delivery`, `${HOST}/admin/login`];
    await waitForReady(urls);
    for (const url of urls) {
      const result = await fetchStatus(url);
      if (!result.ok) throw new Error(`${label} route failed: ${url} ${result.status}`);
      console.log(`${label} ${url} => ${result.status}`);
    }
    await checkAssets();
    console.log(`${label} ASSETS=PASS`);

    const counts = await getDbCounts();
    console.log(`${label} TABLES=${counts.tables.join(',')}`);
    console.log(`${label} DB=${JSON.stringify(counts)}`);
    if (counts.migrations !== 9 || counts.settings !== 1) {
      throw new Error(`${label} BAD_COUNTS`);
    }
    return counts;
  } finally {
    child.kill('SIGTERM');
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
}

(async () => {
  try {
    try {
      execSync('powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3020 -ErrorAction SilentlyContinue | ForEach-Object { if ($_.OwningProcess) { Stop-Process -Id $_.OwningProcess -Force } }"', { stdio: 'ignore' });
    } catch {
      // ignore stale port cleanup errors
    }

    await resetDb();
    const first = await startAndVerify('C:/xampp/htdocs/production-staging', 'FIRST_BOOT');
    if (first.migrations !== 9 || first.settings !== 1) throw new Error('FIRST_BOOT_BAD_COUNTS');
    console.log('FIRST_BOOT=PASS');

    await resetDb();
    const second = await startAndVerify('C:/xampp/htdocs/production-staging', 'SECOND_BOOT');
    if (second.migrations !== 9 || second.settings !== 1) throw new Error('SECOND_BOOT_BAD_COUNTS');
    console.log('SECOND_BOOT=PASS');

    await resetDb();
    const extracted = await startAndVerify('C:/xampp/htdocs/production-extracted', 'EXTRACTED_ZIP');
    if (extracted.migrations !== 9 || extracted.settings !== 1) throw new Error('EXTRACTED_ZIP_BAD_COUNTS');
    console.log('EXTRACTED_ZIP=PASS');
    console.log('FINAL_VERIFICATION=PASS');
  } catch (error) {
    console.error(`VERIFY_ERROR=${error && error.message ? error.message : error}`);
    process.exit(1);
  }
})();

/**
 * Smoke test of the built daemon in Chromium: `make smoke`. The Vite dev
 * server, Vitest and Storybook never apply the page's Content-Security-Policy
 * or Trusted Types (internal/ui), so this is the check that the built UI runs
 * under them. It serves the binary on a free port, opens the page and a client
 * route, and fails on a policy violation, a console warning or error, an
 * uncaught exception, or a page that never shows the injected configuration
 * and an open event stream.
 *
 *   node e2e/smoke.ts <path to bbqd>
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { chromium, type Page } from 'playwright';

const TIMEOUT_MS = 15_000;

/** Reports each policy violation to the console, where the page's listener below collects it. */
const reportViolations = `document.addEventListener('securitypolicyviolation', e =>
  console.error('policy violation: ' + e.effectiveDirective + ' blocked ' + (e.blockedURI || 'inline')));`;

interface Daemon {
  url: string;
  logs: string[];
  stop: () => Promise<void>;
}

/** Starts bbqd on a free loopback port; its "serving" log line gives the address. */
async function serve(binary: string): Promise<Daemon> {
  const daemon = spawn(binary, ['-listen', '127.0.0.1:0', '-log-format', 'json'], {
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  const exited = once(daemon, 'exit');
  const logs: string[] = [];

  const url = await new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('bbqd did not start serving')), TIMEOUT_MS);
    daemon.once('error', reject);
    daemon.once('exit', code => reject(new Error(`bbqd exited with ${code}:\n${logs.join('\n')}`)));
    createInterface({ input: daemon.stderr }).on('line', line => {
      logs.push(line);
      const record = JSON.parse(line) as { msg?: string; addr?: string };
      if (record.msg === 'serving' && record.addr) {
        clearTimeout(timer);
        resolve(record.addr);
      }
    });
  });

  return {
    url,
    logs,
    stop: async () => {
      daemon.kill('SIGTERM');
      await exited;
    },
  };
}

/** Collects everything the page reports that a healthy page would not. */
function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error' || message.type() === 'warning') {
      problems.push(`console ${message.type()}: ${message.text()}`);
    }
  });
  page.on('pageerror', error => problems.push(`uncaught: ${error.message}`));
  return problems;
}

async function check(url: string): Promise<string[]> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const problems = watch(page);
    await page.addInitScript(reportViolations);

    // The page opens the event stream under its connect-src; nothing shows it any more.
    const stream = page.waitForResponse(r => new URL(r.url()).pathname === '/api/v1/stream' && r.ok(), {
      timeout: TIMEOUT_MS,
    });
    const home = await page.goto(url);
    const policy = home?.headers()['content-security-policy'] ?? '';
    if (!policy.includes("script-src 'self' 'sha256-") || !policy.includes('require-trusted-types-for')) {
      problems.push(`the page's Content-Security-Policy lacks the injected script's hash or Trusted Types: ${policy}`);
    }

    // The mark leads home, and the stream answered.
    await page.getByRole('banner').getByRole('link', { name: 'Home' }).waitFor({ timeout: TIMEOUT_MS });
    await stream;

    // A cook runs under the policy: the docket tailors it, cook mode steps and the drawings
    // repaint, and the step's timer carries on in the corner once cook mode closes.
    await page.goto(`${url}/steak`);
    await page.getByRole('group', { name: 'Side cutaway' }).waitFor({ timeout: TIMEOUT_MS });
    await page.getByRole('radio', { name: /^4 cm/ }).check({ force: true });
    await page.getByRole('group', { name: 'Which way round?' }).waitFor({ timeout: TIMEOUT_MS });
    await page.getByRole('button', { name: /Start cooking/ }).click();
    await page.getByRole('button', { name: 'Next step' }).click();
    await page.getByText('Step 2 of 8').waitFor({ timeout: TIMEOUT_MS });
    await page.getByRole('button', { name: 'Step 4: Grate on, lid on, preheat' }).click();
    await page.getByRole('button', { name: /^Timer · 5 min.*Start$/ }).click();
    await page.getByRole('button', { name: 'Leave cook mode' }).click();
    await page.getByRole('status').filter({ hasText: 'Preheat' }).waitFor({ timeout: TIMEOUT_MS });

    // Another cook's drawings: lamb cutlets, scrubbed to the step they go on.
    await page.goto(`${url}/lamb-chops`);
    await page.getByRole('radio', { name: /^Cutlets/ }).check({ force: true });
    await page.getByRole('button', { name: /Sear the first side/ }).click();
    await page.getByRole('group', { name: 'Top down' }).getByText('Sear here').waitFor({ timeout: TIMEOUT_MS });

    // Pork: a belly roast sets a two-basket fire, and its drawings show it crackling over the tray.
    await page.goto(`${url}/pork`);
    await page.getByRole('radio', { name: /^Belly roast/ }).check({ force: true });
    await page.getByRole('button', { name: /Oil, salt, pork on/ }).click();
    await page
      .getByRole('group', { name: 'Side cutaway' })
      .getByText('Rind up, over the tray')
      .waitFor({ timeout: TIMEOUT_MS });

    // Ham: just glazed, the 6 kg half leg goes on with its rind beside it over the water.
    await page.goto(`${url}/ham`);
    await page.getByRole('button', { name: /Foil the bare meat/ }).click();
    await page.getByRole('img', { name: /^Press foil flat over the cut face/ }).waitFor({ timeout: TIMEOUT_MS });
    await page.getByRole('radio', { name: /^Glazed, then cold/ }).check({ force: true });
    await page.getByRole('button', { name: /Ham on, with one cherry chunk/ }).click();
    await page
      .getByRole('group', { name: 'Side cutaway' })
      .getByText('Half leg, over the water')
      .waitFor({ timeout: TIMEOUT_MS });

    // A client route falls back to the page, and the router renders its not-found page.
    await page.goto(`${url}/no/such/page`);
    await page.getByRole('heading', { name: 'Not found' }).waitFor({ timeout: TIMEOUT_MS });

    return problems;
  } finally {
    await browser.close();
  }
}

const binary = process.argv[2];
if (!binary) throw new Error('usage: node e2e/smoke.ts <path to bbqd>');

const daemon = await serve(binary);
try {
  const problems = await check(daemon.url);
  if (problems.length > 0) {
    console.error(`smoke: ${problems.length} problem(s) at ${daemon.url}\n${problems.join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log(`smoke: the built UI renders and streams under its policies (${daemon.url})`);
  }
} catch (error) {
  console.error(`smoke: ${String(error)}\ndaemon log:\n${daemon.logs.join('\n')}`);
  process.exitCode = 1;
} finally {
  await daemon.stop();
}

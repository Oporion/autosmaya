import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Testet gegen eine lokale Datenbank-Attrappe mit gekennzeichneten Testfahrzeugen, nie gegen echte Daten.
const PORT = 3200; const MOCK = 'http://127.0.0.1:54331'; const local = '/opt/pw-browsers/chromium';
const env = { NEXT_PUBLIC_SUPABASE_URL: MOCK, NEXT_PUBLIC_SUPABASE_ANON_KEY: 'sb_publishable_test', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test', NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`, NEXT_DIST_DIR: '.next-test' };
export default defineConfig({
  testDir: 'tests/e2e', fullyParallel: true, workers: 3, timeout: 30_000, reporter: 'line',
  use: { baseURL: `http://localhost:${PORT}`, locale: 'de-DE', trace: 'off', launchOptions: existsSync(local) ? { executablePath: local } : {} },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }, { name: 'mobil', use: { ...devices['Pixel 7'] } }],
  webServer: [
    { command: 'node tests/fixtures/supabase-mock.mjs', url: `${MOCK}/rest/v1/cars?select=id`, env: { MOCK_PORT: '54331' } },
    { command: `node tests/fixtures/warten.mjs ${MOCK} && npx next build && npx next start -p ${PORT}`, url: `http://localhost:${PORT}/kontakt`, env, timeout: 180_000 },
  ],
});

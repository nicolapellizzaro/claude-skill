import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/** Prova la versione di produzione (serve prima `npm run build`) con un database dimostrativo nuovo a ogni avvio. */
const port = 3107;
export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-results',
  workers: 3,
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}`, locale: 'it-IT' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'telefono', use: { ...devices['Pixel 7'] }, testMatch: /layout/ },
  ],
  webServer: {
    command: `npx next start -p ${port}`,
    env: { DEMO: '1', DEMO_DIR: path.join(mkdtempSync(path.join(tmpdir(), 'anime-e2e-')), 'db'), DATABASE_URL: '' },
    url: `http://localhost:${port}/accedi`,
    timeout: 60_000,
  },
});

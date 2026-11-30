import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

/**
 * E2E contra o build de produção (vite preview). Reaproveita um Chromium já instalado
 * localmente se PW_CHROMIUM não for definido (sem download obrigatório).
 */
const localChromium = join(homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1234', 'chrome-win64', 'chrome.exe');
const executablePath = process.env['PW_CHROMIUM'] ?? (existsSync(localChromium) ? localChromium : undefined);
const launchOptions = executablePath ? { executablePath } : {};
const externalBaseUrl = process.env['EOF_BASE_URL'];

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  outputDir: './test-results',
  use: { baseURL: externalBaseUrl ?? 'http://localhost:4173', launchOptions, serviceWorkers: 'allow' },
  webServer: externalBaseUrl ? undefined : { command: 'npm run preview', port: 4173, reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'desktop-1280', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 }, launchOptions } },
    { name: 'mobile-retrato-390', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['Pixel 7'].userAgent, launchOptions } },
    { name: 'mobile-paisagem-844', use: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: devices['Pixel 7'].userAgent, launchOptions } },
  ],
});

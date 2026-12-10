import { defineConfig, devices } from "@playwright/test";

// Roda contra o servidor de desenvolvimento (porta 5177), reaproveitando-o se já estiver no ar.
// PW_CHROMIUM_PATH permite usar um Chromium já instalado de outra versão do Playwright.
const port = Number(process.env.PORT ?? 5177);

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    ...devices["Pixel 7"],
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
    trace: "off",
  },
  webServer: {
    command: `npm run dev -- --port ${port}`,
    url: `http://localhost:${port}/entrar`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});

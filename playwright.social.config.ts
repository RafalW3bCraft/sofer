import { defineConfig } from "@playwright/test";
const port = Number(process.env.SOFER_E2E_PORT ?? 5298);
export default defineConfig({
  testDir: "./tests/social-e2e",
  timeout: 60000,
  workers: 1,
  retries: 0,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    headless: true,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm --prefix client run dev -- --host 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 30000,
    env: {
      VITE_USE_FIREBASE_EMULATORS: "true",
      VITE_FIREBASE_API_KEY: "demo-key",
      VITE_FIREBASE_AUTH_DOMAIN: "demo-sofer.firebaseapp.com",
      VITE_FIREBASE_PROJECT_ID: "demo-sofer",
      VITE_FIREBASE_APP_ID: "1:123:web:demo",
      VITE_FIREBASE_RECAPTCHA_ENTERPRISE_SITE_KEY: "",
    },
  },
});

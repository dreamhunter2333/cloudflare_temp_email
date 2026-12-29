import { defineConfig } from '@playwright/test';

const assets = 'http://127.0.0.1:18781';
const pages = 'http://127.0.0.1:18782';
const env = { CLOUDFLARE_DEV_REGISTRY_PATH: `${import.meta.dirname}/.wrangler/registry-${process.pid}` };

export default defineConfig({
  testDir: './tests',
  outputDir: '../test-results/deployment',
  workers: 1,
  projects: [
    { name: 'worker-assets', use: { baseURL: assets } },
    { name: 'pages', use: { baseURL: pages } },
  ],
  webServer: [
    {
      env,
      command: '../../worker/node_modules/.bin/wrangler dev --local --ip 127.0.0.1 --port 18781 --inspector-port 19081',
      url: assets + '/health_check',
    },
    {
      cwd: '../../pages',
      env,
      command: '../worker/node_modules/.bin/wrangler pages dev ../frontend/dist --ip 127.0.0.1 --port 18782 --inspector-port 19082 --service BACKEND=mail-deployment-e2e',
      url: pages + '/open_api/settings',
    },
  ],
});

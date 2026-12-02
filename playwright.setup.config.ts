import 'dotenv/config';
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/setup',
  testMatch: /.*\.setup\.ts/,
  timeout: 180_000,
  use: {
    baseURL: process.env.BASE_URL,
    headless: false,
  },
});
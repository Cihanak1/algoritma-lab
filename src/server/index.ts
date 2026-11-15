import { loadConfig } from './config.js';
import { createApp } from './app.js';

const cfg = loadConfig();
const app = createApp();

app.listen(cfg.port, '127.0.0.1', () => {
  console.log(`[Algoritma Lab API] http://127.0.0.1:${cfg.port} adresinde çalışıyor.`);
});

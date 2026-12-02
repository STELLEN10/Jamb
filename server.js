import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const indexPath = path.join(__dirname, 'index.html');
const srcDir = path.join(__dirname, 'src');

app.use(
  '/src',
  express.static(srcDir, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.js')) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      }
    }
  })
);

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(indexPath);
});

app.use((_req, res) => {
  res.sendFile(indexPath);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`KG JAMB STUDY server listening on http://0.0.0.0:${PORT}`);
});

import express from 'express';
import { fileURLToPath } from 'node:url';

const app = express();
app.disable('x-powered-by');
const dist = fileURLToPath(new URL('./dist/', import.meta.url));

app.use(express.static(dist));
app.get('/{*path}', (req, res, next) => {
  if (/^\/(api|uploads|assets)(\/|$)/.test(req.path) || !req.accepts('html')) return next();
  res.sendFile('index.html', { root: dist });
});

app.listen(process.env.PORT || 3000);

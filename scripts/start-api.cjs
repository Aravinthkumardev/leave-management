const fs = require('node:fs');
const path = require('node:path');
const jsonServer = require('json-server');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'db.local.json');
if (!fs.existsSync(file)) fs.copyFileSync(path.join(root, 'db.json'), file);
const app = jsonServer.create();
const router = jsonServer.router(file);
app.use(jsonServer.defaults());
// Accept both prefixed and unprefixed URLs so Angular's dev proxy
// does not depend on a builder-specific pathRewrite implementation.
app.use('/api', router);
app.use(router);
app.listen(3000, '127.0.0.1', () => console.log('Mock API: http://127.0.0.1:3000/api/employees (db.local.json)'));

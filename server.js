const express = require('express');
const { createServer } = require('node:http');
const path = require('node:path');
const { apiResult } = require('./public/logic');

const publicDir = path.join(__dirname, 'public');

function createTemperatureServer() {
  const app = express();
  app.use(express.static(publicDir));
  app.get('/about', (request, response) => {
    response.sendFile(path.join(publicDir, 'about.html'));
  });
  app.get('/api/status', (request, response) => {
    response.json({ status: 'ok', app: 'temperature-converter' });
  });
  app.get('/api/status/:component', (request, response) => {
    const { component } = request.params;
    if (component !== 'server') {
      return response.status(404).json({ error: 'Unknown component' });
    }
    response.json({ status: 'ok', app: 'temperature-converter', component });
  });
  app.get('/api/temp', (request, response) => {
    const params = new URL(request.originalUrl, 'http://localhost').searchParams;
    const [status, body] = apiResult(params);
    response.set('Cache-Control', 'no-store').status(status).json(body);
  });
  return createServer(app);
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? 3000);
  const host = '127.0.0.1';
  const server = createTemperatureServer();
  server.listen(port, host, () => {
    console.log('Конвертер температур: http://' + host + ':' + server.address().port);
  });
}

module.exports = { createTemperatureServer };

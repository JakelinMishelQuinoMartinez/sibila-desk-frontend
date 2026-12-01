import { createStaticServer } from './static.server.js';

const server = createStaticServer();
const port = Number(process.env.PORT || 8080);
process.stdout.write(`Sibila Desk frontend disponible en http://localhost:${port}\n`);

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}

import { createApp } from './app.mjs';
import process from 'node:process';
import { resolve } from 'node:path';

const port = Number(process.env.PORT || 8080);
const dataFile = process.env.DATA_FILE ? resolve(process.env.DATA_FILE) : undefined;
createApp(dataFile).listen(port, '0.0.0.0', () => {
  console.log('BlaBla Hub écoute sur le port ' + port);
});

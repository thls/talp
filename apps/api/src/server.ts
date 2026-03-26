import dotenv from 'dotenv';

dotenv.config();

import { createApp } from './app';

const port = process.env.PORT ? Number(process.env.PORT) : 4000;

createApp().listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] ouvindo em http://localhost:${port}`);
});


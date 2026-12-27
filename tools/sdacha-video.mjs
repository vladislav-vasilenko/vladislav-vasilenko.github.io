import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// The source parts stay outside public so only one seekable video is deployed.
const video = Buffer.concat([0, 1, 2].map(i =>
  readFileSync(new URL('../media/sdacha/film-v15.part' + i, import.meta.url))
));
if (createHash('sha256').update(video).digest('hex') !== '881b572277fd556e2083d93f39fde07542fc80933cef7bddd5a67f23d36cfc51') {
  throw new Error('Incomplete Sdacha v15 video');
}
writeFileSync(new URL('../dist/sdacha/film-v15.mp4', import.meta.url), video);

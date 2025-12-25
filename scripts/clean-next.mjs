import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const targets = ['.next', 'out'].map((p) => path.join(projectRoot, p));

for (const target of targets) {
  try {
    fs.rmSync(target, { recursive: true, force: true });
    console.log(`[clean] removed ${path.relative(projectRoot, target)}`);
  } catch (err) {
    console.warn(`[clean] failed to remove ${path.relative(projectRoot, target)}:`, err);
  }
}

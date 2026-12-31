// npm run check: says for every app what is missing or wrong.
import { relative } from 'node:path';
import { appIds, appsFolder } from '../src/lib/apps.ts';
import { checkAll } from '../src/lib/check.ts';

const problems = checkAll();
if (problems.length === 0) {
  console.log(`${appIds().length} app(s) checked, all complete.`);
} else {
  for (const { file, message } of problems) console.error(`${relative('.', appsFolder)}/${file}: ${message}`);
  console.error(`\n${problems.length} problem(s). AGENTS.md explains every file of an app.`);
  process.exitCode = 1;
}

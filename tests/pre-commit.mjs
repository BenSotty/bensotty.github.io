// Pre-commit hook (simple-git-hooks, package.json): runs the lint, then the tests on desktop Chromium and Pixel 7,
// unless every staged file is in a path that has no effect on the site or its tests (SKIPPED_PATHS), or nothing is staged.
// A file outside these paths, even a new one, runs everything: the lint and the tests are never skipped by mistake.
// The deployment runs the lint and all the tests anyway, before it publishes.
import { execSync } from 'node:child_process';

const SKIPPED_PATHS = [
  '.claude/', // Claude commands
  'CLAUDE.md'
];

// --no-renames: a file moved from docs/ to .claude/ lists its old path too
const staged = execSync('git diff --cached --name-only --no-renames', { encoding: 'utf8' }).split('\n').filter(Boolean);
const hasNoEffect = (file) => SKIPPED_PATHS.some((skipped) => (skipped.endsWith('/') ? file.startsWith(skipped) : file === skipped));

// Also true with nothing staged, as when git commit --amend only changes the message
if (staged.every(hasNoEffect)) {
  console.log('No change to the site: lint and tests skipped.');
  process.exit(0);
}

try {
  execSync('npm run lint && npx playwright test --project=desktop-chromium --project=mobile-pixel', { stdio: 'inherit' });
} catch {
  process.exit(1);
}

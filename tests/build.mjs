// Builds the site for the tests in _site-test, from the real data, apart from
// _site/ and the dev server. The local URL keeps absolute links on the test server
// and does not load Umami (it only loads for the production URL), so test runs
// never count as visits.
import { execSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';

const run = (command) => execSync(command, { stdio: 'inherit' });
const configPath = 'tests/.config-test.yml';

rmSync('_site-test', { recursive: true, force: true });
writeFileSync(configPath, 'url: http://localhost:4100\n');
run(`bundle exec jekyll build --quiet --config _config.yml,${configPath} -d _site-test`);
rmSync(configPath);
run('npx webpack build --mode=production --stats=errors-only --output-path _site-test/dist');

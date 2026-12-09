const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const projectRoot = path.resolve(__dirname, '..');
const outputDir = path.join(projectRoot, 'static-build');

function getExpoPublicDomain() {
  const configuredDomain =
    process.env.REPLIT_INTERNAL_APP_DOMAIN ||
    process.env.REPLIT_DEV_DOMAIN ||
    process.env.EXPO_PUBLIC_DOMAIN;
  if (!configuredDomain) return undefined;

  const withProtocol = /^https?:\/\//i.test(configuredDomain)
    ? configuredDomain
    : `https://${configuredDomain}`;
  return new URL(withProtocol).origin;
}

if (fs.existsSync(outputDir)) {
  fs.rmSync(outputDir, { recursive: true, force: true });
}

const expoPublicDomain = getExpoPublicDomain();
const result = spawnSync(
  'pnpm',
  ['exec', 'expo', 'export', '--platform', 'web', '--output-dir', 'static-build'],
  {
    cwd: projectRoot,
    env: {
      ...process.env,
      ...(expoPublicDomain ? { EXPO_PUBLIC_DOMAIN: expoPublicDomain } : {}),
      NODE_ENV: 'production',
    },
    stdio: 'inherit',
  },
);

if (result.error) {
  console.error(`Unable to build the web app: ${result.error.message}`);
  process.exit(1);
}

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

if (!fs.existsSync(path.join(outputDir, 'index.html'))) {
  console.error('Web export completed without creating static-build/index.html');
  process.exit(1);
}

console.log('Web build ready in static-build/');
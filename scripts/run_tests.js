const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, '.test-dist');
const tscPath = path.join(rootDir, 'node_modules', 'typescript', 'bin', 'tsc');

try {
    fs.rmSync(distDir, { recursive: true, force: true });

    const compile = spawnSync(process.execPath, [tscPath, '-p', 'tsconfig.test.json'], {
        cwd: rootDir,
        stdio: 'inherit'
    });
    if (compile.status !== 0) {
        process.exit(compile.status || 1);
    }

    const run = spawnSync(process.execPath, ['--test', 'tests/app.test.js'], {
        cwd: rootDir,
        stdio: 'inherit'
    });
    process.exit(run.status ?? 1);
} finally {
    fs.rmSync(distDir, { recursive: true, force: true });
}

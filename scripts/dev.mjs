#!/usr/bin/env node
/**
 * Dev launcher that works around the electron-forge + macOS double-fork issue.
 *
 * Problem: `electron-forge start` runs Vite inline. On macOS, Electron
 * double-forks so the original child exits immediately with code 0. Forge
 * interprets this as "app closed" and shuts down, killing the Vite dev server.
 * The Electron app then can't load its renderer URL → black screen.
 *
 * Solution: After forge exits, we immediately start a standalone Vite dev
 * server on the same port (5173) with the same renderer config. The Electron
 * app's `waitForPort()` in main.ts (30s timeout) will detect this server and
 * successfully load the renderer.
 *
 * Flow:
 *   1. Run `electron-forge start` (builds main/preload, bakes port 5173 into
 *      MAIN_WINDOW_VITE_DEV_SERVER_URL, launches Electron, then forge exits)
 *   2. Detect forge exit
 *   3. Start standalone Vite on port 5173 with vite.renderer.config.mts
 *   4. Electron's waitForPort finds it → loadURL succeeds → app renders
 */

import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

let viteProcess = null;
let forgeProcess = null;
let shuttingDown = false;

function cleanup() {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('\n[dev] Cleaning up...');
  if (viteProcess && !viteProcess.killed) {
    viteProcess.kill('SIGTERM');
  }
  if (forgeProcess && !forgeProcess.killed) {
    forgeProcess.kill('SIGTERM');
  }
}

process.on('SIGINT', () => { cleanup(); process.exit(0); });
process.on('SIGTERM', () => { cleanup(); process.exit(0); });

function startViteRescue() {
  console.log('[dev] Starting standalone Vite dev server on port 5173...');
  viteProcess = spawn(
    'npx',
    ['vite', '--config', 'vite.renderer.config.mts', '--port', '5173', '--strictPort'],
    {
      cwd: projectRoot,
      stdio: 'inherit',
      env: { ...process.env },
    },
  );

  viteProcess.on('error', (err) => {
    console.error('[dev] Vite process error:', err.message);
  });

  viteProcess.on('exit', (code) => {
    if (!shuttingDown) {
      console.log(`[dev] Vite exited with code ${code}`);
    }
  });
}

// Step 1: Start electron-forge start
console.log('[dev] Starting electron-forge start...');
forgeProcess = spawn('npx', ['electron-forge', 'start'], {
  cwd: projectRoot,
  stdio: 'inherit',
  env: { ...process.env },
});

forgeProcess.on('error', (err) => {
  console.error('[dev] Forge process error:', err.message);
});

forgeProcess.on('exit', (code) => {
  if (shuttingDown) return;
  console.log(`[dev] Forge exited with code ${code} (expected on macOS due to Electron double-fork)`);
  // Step 2: Start rescue Vite server
  startViteRescue();
});

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const frontendDir = path.join(rootDir, 'frontend');
const warSource = path.join(rootDir, 'backend', 'target', 'CampusPulse.war');

const XAMPP_DIR = process.env.XAMPP_DIR || 'C:\\xampp';
const MYSQL_EXE = path.join(XAMPP_DIR, 'mysql', 'bin', 'mysqld.exe');
const MYSQL_INI = path.join(XAMPP_DIR, 'mysql', 'bin', 'my.ini');
const TOMCAT_DIR = process.env.CATALINA_HOME || path.join(XAMPP_DIR, 'tomcat');
const TOMCAT_WAR = path.join(TOMCAT_DIR, 'webapps', 'CampusPulse.war');
const TOMCAT_BAT = path.join(TOMCAT_DIR, 'bin', 'catalina.bat');

const children = [];

function resolveJavaHome() {
  if (process.env.JAVA_HOME && fs.existsSync(path.join(process.env.JAVA_HOME, 'bin', 'java.exe'))) {
    return process.env.JAVA_HOME;
  }
  const userJdks = path.join(process.env.USERPROFILE || '', '.jdks');
  if (fs.existsSync(userJdks)) {
    const dirs = fs.readdirSync(userJdks);
    for (const d of dirs) {
      const candidate = path.join(userJdks, d);
      if (fs.existsSync(path.join(candidate, 'bin', 'java.exe'))) {
        return candidate;
      }
    }
  }
  return null;
}

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function waitForPort(port, label, timeoutMs = 45000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await isPortOpen(port)) {
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${label} did not become ready on port ${port} within ${timeoutMs / 1000}s`);
}

async function waitForHealth(url, timeoutMs = 45000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait for Tomcat WAR deployment
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Backend health endpoint ${url} did not respond within ${timeoutMs / 1000}s`);
}

function shutdown() {
  for (const child of children) {
    try {
      if (process.platform === 'win32' && child.pid) {
        spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        child.kill('SIGTERM');
      }
    } catch {
      // Ignore cleanup errors
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

async function main() {
  console.log('\n[Campus Pulse] Starting full-stack development environment...\n');

  // 1. Start MySQL if not already running
  if (await isPortOpen(3306)) {
    console.log('[MySQL] Already running on port 3306.');
  } else if (fs.existsSync(MYSQL_EXE)) {
    console.log('[MySQL] Starting XAMPP MySQL on port 3306...');
    const mysqlProc = spawn(MYSQL_EXE, [`--defaults-file=${MYSQL_INI}`, '--standalone'], {
      cwd: XAMPP_DIR,
      stdio: 'ignore',
    });
    children.push(mysqlProc);
    await waitForPort(3306, 'MySQL');
    console.log('[MySQL] Ready on port 3306.');
  } else {
    console.warn('[MySQL] Not running on 3306 and XAMPP mysqld.exe not found; assuming external MySQL.');
  }

  // 2. Sync CampusPulse.war to Tomcat webapps if needed
  if (fs.existsSync(warSource) && fs.existsSync(path.dirname(TOMCAT_WAR))) {
    const needCopy =
      !fs.existsSync(TOMCAT_WAR) ||
      fs.statSync(warSource).mtimeMs > fs.statSync(TOMCAT_WAR).mtimeMs;
    if (needCopy) {
      fs.copyFileSync(warSource, TOMCAT_WAR);
      console.log('[Tomcat] Deployed latest CampusPulse.war to webapps.');
    }
  }

  // 3. Start Apache Tomcat if not already running
  if (await isPortOpen(8080)) {
    console.log('[Tomcat] Already running on port 8080.');
  } else if (fs.existsSync(TOMCAT_BAT)) {
    const javaHome = resolveJavaHome();
    if (!javaHome) {
      throw new Error('JAVA_HOME not found. Set JAVA_HOME to your JDK directory.');
    }
    console.log(`[Tomcat] Starting Apache Tomcat on port 8080 (JAVA_HOME=${javaHome})...`);
    const tomcatProc = spawn('cmd.exe', ['/c', TOMCAT_BAT, 'run'], {
      cwd: TOMCAT_DIR,
      env: {
        ...process.env,
        JAVA_HOME: javaHome,
        CATALINA_HOME: TOMCAT_DIR,
        CATALINA_BASE: TOMCAT_DIR,
      },
      stdio: 'ignore',
    });
    children.push(tomcatProc);
    await waitForHealth('http://127.0.0.1:8080/CampusPulse/api/health');
    console.log('[Tomcat] Backend API healthy at http://localhost:8080/CampusPulse/api');
  } else {
    console.warn('[Tomcat] catalina.bat not found; start Tomcat manually on port 8080.');
  }

  // 4. Start Vite frontend dev server
  console.log('[Frontend] Launching Vite dev server...\n');
  const viteProc =
    process.platform === 'win32'
      ? spawn('cmd.exe', ['/c', 'npm', 'run', 'dev'], { cwd: frontendDir, stdio: 'inherit' })
      : spawn('npm', ['run', 'dev'], { cwd: frontendDir, stdio: 'inherit' });
  children.push(viteProc);

  viteProc.on('exit', (code) => {
    shutdown();
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error('\n[Campus Pulse] Startup error:', err.message);
  shutdown();
  process.exit(1);
});

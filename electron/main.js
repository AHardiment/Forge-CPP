import { app, BrowserWindow, nativeImage, session, shell } from 'electron';
import path from 'node:path';
import { preview } from 'vite';

/**
 * Desktop wrapper for FORGE.
 *
 * Starts the built app on a local Vite preview server (which also serves
 * `/api/execute` and `/api/explain`), then opens it in a normal desktop window.
 * Run with `npm run desktop` from the project folder.
 */

let server = null;
let mainWindow = null;

// Native window buttons sit inside the FORGE top bar (56px tall).
// Keep the leading inset compact so the three buttons fit above the nav rail.
const TRAFFIC_LIGHT_POSITION = { x: 14, y: 20 };

app.setName('FORGE');

function appIconPath() {
  return path.join(app.getAppPath(), 'build', 'icon.png');
}

async function startServer() {
  const root = app.getAppPath();
  server = await preview({
    root,
    preview: {
      host: '127.0.0.1',
      port: 4173,
      strictPort: false,
      open: false,
    },
  });
  const url = server.resolvedUrls?.local?.[0];
  if (!url) throw new Error('The local preview server did not report a URL.');
  return url;
}

async function createWindow() {
  const appUrl = await startServer();
  const origin = new URL(appUrl).origin;

  const isMac = process.platform === 'darwin';
  if (isMac && app.dock) {
    const icon = nativeImage.createFromPath(appIconPath());
    if (!icon.isEmpty()) app.dock.setIcon(icon);
  }

  // The app only needs its own window. Deny camera, microphone and other
  // permission requests from the renderer.
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    title: `FORGE ${app.getVersion()} Beta`,
    backgroundColor: '#0b1118',
    icon: appIconPath(),
    // macOS: hide the grey title bar but keep the native close/minimise/zoom buttons
    // over the app's own top bar. Other platforms keep their standard frame.
    ...(isMac ? { titleBarStyle: 'hidden', trafficLightPosition: TRAFFIC_LIGHT_POSITION } : {}),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Links to other sites (for example API key pages) open in the normal browser.
  // The app window itself never leaves the local app origin.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      if (new URL(url).origin !== origin) {
        void shell.openExternal(url);
        return { action: 'deny' };
      }
    } catch {
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    try {
      if (new URL(url).origin === origin) return;
    } catch {
      // fall through to block
    }
    event.preventDefault();
  });

  if (isMac) {
    // AppKit can lay the title bar out again after the first paint. Apply the
    // position once more so the buttons stay where the top bar expects them.
    mainWindow.once('ready-to-show', () => {
      try {
        mainWindow?.setWindowButtonPosition(TRAFFIC_LIGHT_POSITION);
      } catch {
        // Older Electron builds may not expose this method. The constructor option still applies.
      }
    });
  }

  await mainWindow.loadURL(appUrl);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow).catch((error) => {
  console.error('FORGE desktop failed to start:', error);
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    void createWindow();
  }
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('will-quit', () => {
  server?.httpServer?.close();
});

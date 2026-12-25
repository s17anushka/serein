const { app, BrowserWindow, session } = require('electron');
const path = require('path');
const { bindSmartSpectraIpc } = require('@smartspectra/node-sdk/main');

const DEV_URL = 'http://localhost:5173';

app.whenReady().then(() => {
  // Allow the camera only for our own page
  session.defaultSession.setPermissionRequestHandler((wc, permission, callback) => {
    const url = wc.getURL();
    callback(permission === 'media' && (url.startsWith('file://') || url.startsWith(DEV_URL)));
  });

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: require.resolve('@smartspectra/node-sdk/preload'),
      contextIsolation: true,
      sandbox: true,
    },
  });
  bindSmartSpectraIpc(win);

  if (process.argv.includes('--dev')) win.loadURL(DEV_URL);
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

app.on('window-all-closed', () => app.quit());

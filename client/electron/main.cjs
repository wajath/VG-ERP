const { app, BrowserWindow } = require('electron');
const path = require('path');
const http = require('http');

function checkPort(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}`, (res) => {
      resolve(port);
      res.resume();
    });
    req.on('error', () => resolve(null));
  });
}

async function resolveActiveVitePort() {
  const ports = [5173, 5174, 5175, 5176];
  for (const port of ports) {
    const activePort = await checkPort(port);
    if (activePort) return activePort;
  }
  return 5173;
}

async function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    title: 'Generator Fleet Operations ERP',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const isDev = !app.isPackaged;
  if (isDev) {
    const port = process.env.VITE_PORT || await resolveActiveVitePort();
    win.loadURL(`http://localhost:${port}`);
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
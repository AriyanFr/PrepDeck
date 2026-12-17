const { app, BrowserWindow, Tray, Menu, globalShortcut, nativeImage } = require("electron");
const path = require("path");

let mainWindow = null;
let tray = null;
let isQuitting = false;

// Tiny 16x16 blue icon as base64 PNG so no external .ico file is needed
const TRAY_ICON_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAPklEQVQ4T2NkYGD4z0ABYBw1gGE0DBgZGBj+U6KRkZGRgZGRkYGRkZGBkZGRgZGRkYGRkZGBkZGRgZGBgQEAQ6YFAQ2Y09gAAAAASUVORK5CYII=";

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 980,
    height: 740,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));

  // Minimize to system tray instead of closing completely
  mainWindow.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function toggleWindowAndFocusInput() {
  if (!mainWindow) return;
  if (!mainWindow.isVisible()) {
    mainWindow.show();
  }
  mainWindow.focus();
  mainWindow.webContents.executeJavaScript(
    'if (typeof switchTab === "function") switchTab("reminders"); const el = document.getElementById("reminder-input"); if (el) { el.focus(); el.select(); }',
    true
  ).catch(() => {});
}

app.whenReady().then(() => {
  createWindow();

  const icon = nativeImage.createFromDataURL(TRAY_ICON_DATA_URL);
  tray = new Tray(icon);
  tray.setToolTip("StudyPulse — Reminders & Study Tracker");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Open StudyPulse", click: () => toggleWindowAndFocusInput() },
      { type: "separator" },
      {
        label: "Quit",
        click: () => {
          isQuitting = true;
          app.quit();
        }
      }
    ])
  );
  tray.on("click", () => toggleWindowAndFocusInput());

  // Global shortcut works from anywhere on Windows
  globalShortcut.register("CommandOrControl+Alt+Space", toggleWindowAndFocusInput);
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

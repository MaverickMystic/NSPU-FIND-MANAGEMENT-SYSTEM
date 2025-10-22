import {
  app,
  BrowserWindow,
  Notification,
  dialog,
  ipcMain,
  session,
  Tray,
  nativeImage,
  Menu,
} from "electron";
import fs from "fs";
import fsPromises from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

declare const MAIN_WINDOW_WEBPACK_ENTRY: string;
declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

const isDev = process.env.NODE_ENV !== "production";

try {
  // electron-squirrel-startup sometimes breaks bundlers; guard it
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const squirrel = require("electron-squirrel-startup");
  if (squirrel) {
    app.quit();
  }
} catch {
  // ignore if require is not available in this runtime
}

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;
let cspInstalled = false;

function getIconPath(filename: string) {
  if (app.isPackaged) {
  
    const candidate = path.join(process.resourcesPath, filename);
    if (fs.existsSync(candidate)) return candidate;
    // try resources/app
    const alt = path.join(process.resourcesPath, "app", filename);
    if (fs.existsSync(alt)) return alt;
    // fallback to original name (may be resolved by packager)
    return candidate;
  } else {
    return path.join(__dirname, "..", "public", filename);
  }
}

function installCSPOnce() {
  if (cspInstalled) return;
  cspInstalled = true;

  const csp = [
    "default-src 'self' data:",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.gstatic.com https://apis.google.com",
    "connect-src 'self' https://hjgbaakpsgllnjgkjmmh.supabase.co https://play.google.com https://content.googleapis.com",
    "style-src 'self' 'unsafe-inline' https://www.gstatic.com",
    "img-src 'self' data: https://hjgbaakpsgllnjgkjmmh.supabase.co https://ssl.gstatic.com",
    "frame-src 'self' https://docs.google.com https://docs.googleusercontent.com https://view.officeapps.live.com https://drive.google.com https://content.googleapis.com",
  ].join("; ");

  try {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      const headers = {
        ...details.responseHeaders,
        "Content-Security-Policy": [csp],
      };
      callback({ responseHeaders: headers });
    });
  } catch (err) {
    if (isDev) console.warn("Failed to attach CSP header hook:", err);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1500,
    height: 800,
    minWidth: 1000,
    minHeight: 800,
    icon: getIconPath("nspu.png"),
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  mainWindow.setMenuBarVisibility(false)

  // remove menu in production; keep in dev for debugging
  if (!isDev) {
    mainWindow.removeMenu();
  }

  installCSPOnce();

  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY).catch((err) => {
    console.error("Failed to load main window URL:", err);
  });

  if (isDev) {
    // allow developer to open tools in dev
    // mainWindow.webContents.openDevTools();
  }

  mainWindow.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });
}

function createTray() {
  if (tray) return;

  const iconPath = getIconPath("nspu-fotor-bg-remover-20250820204839.png");
  let image = nativeImage.createFromPath(iconPath);

  if (image.isEmpty()) {
    // fallback: try a packaged icon name or create empty placeholder
    const fallbackPath = getIconPath("nspu.png");
    image = nativeImage.createFromPath(fallbackPath);
  }

  if (!image.isEmpty()) {
    image = image.resize({ width: 23, height: 23 });
  } else {
    image = nativeImage.createEmpty();
  }

  tray = new Tray(image);
  tray.setToolTip("NSPU File management");

  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: "Show",
      click: () => {
        mainWindow?.show();
      },
    },
    {
      label: "Quit",
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ];

  tray.setContextMenu(Menu.buildFromTemplate(template));

  tray.on("click", () => {
    if (mainWindow?.isVisible()) mainWindow.hide();
    else mainWindow?.show();
  });
}

function safeShowNotification(title: string, body: string) {
  if (!Notification.isSupported()) return false;
  try {
    new Notification({ title, body }).show();
    return true;
  } catch (err) {
    if (isDev) console.warn("Notification error:", err);
    return false;
  }
}

app
  .whenReady()
  .then(() => {
    createWindow();
    createTray();

    try {
      // register protocol handler (may fail in some environments)
      app.setAsDefaultProtocolClient("myapp");
    } catch {
      // ignore
    }

    try {
      app.setName("NSPU");
    } catch {
    
    }
  })
  .catch((err) => {
    console.error("app.whenReady error:", err);
  });

app.on("window-all-closed", () => {
  // keep app alive for tray
});

app.on("activate", () => {
  if (!mainWindow) createWindow();
  else mainWindow.show();
});

app.on("open-url", (event, url) => {
  event.preventDefault();
  if (mainWindow) mainWindow.webContents.send("deep-link", url);
});

// Ensure single instance
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv) => {
    // On Windows the protocol URL may be the last arg, on macOS open-url is used
    const url = (argv || []).find((a) => typeof a === "string" && a.startsWith("myapp://"));
    if (url && mainWindow) mainWindow.webContents.send("deep-link", url);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

// IPC handlers
ipcMain.handle("dialog:openFile", async () => {
  if (!mainWindow) throw new Error("Main window not available");
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openFile"],
    filters: [{ name: "All Files", extensions: ["*"] }],
  });
  if (result.canceled || !result.filePaths || result.filePaths.length === 0) return null;
  return result.filePaths[0]; // return single path for simpler renderer logic
});

ipcMain.handle("read-file", async (_event, filePath: string) => {
  if (!filePath) throw new Error("No file path provided");
  // quick sync existence check is ok; heavy io uses async
  if (!fs.existsSync(filePath)) throw new Error("File does not exist: " + filePath);
  try {
    const buffer = await fsPromises.readFile(filePath);
    return buffer; // Buffer is serializable over Electron IPC
  } catch (err) {
    console.error("Failed to read file:", err);
    throw err;
  }
});

ipcMain.handle("notify", (_event, data: { title: string; body: string }) => {
  if (!data || typeof data.title !== "string") return false;
  return safeShowNotification(data.title, data.body || "");
});

console.log(isDev ? "Main process (dev) initialized." : "Main process initialized.");

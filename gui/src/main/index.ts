import { app, shell, BrowserWindow, ipcMain, desktopCapturer, session  } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import fs from 'fs'
import path from 'path'
import WebSocket, { WebSocketServer } from 'ws' // ← 新增

let mainWindow: BrowserWindow | null = null // ← 关键：提升到外部作用域
let wss: WebSocketServer | null = null // ← 新增：WebSocket 信令服务器

function createWindow(): void {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    frame: false,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      nodeIntegration: true,
      contextIsolation: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function setupWebSocketServer() {
  wss = new WebSocketServer({ port: 7000 })   // ← 手机端将连接 ws://PC_IP:7000

  console.log('WebSocket signaling server running on ws://0.0.0.0:7000')

  wss.on('connection', (ws) => {
    console.log('Mobile client connected via WebSocket')

    // 🔥 通知 GUI：有客户端接入
    mainWindow?.webContents.send('mobile-connected')

    ws.on('close', () => {
      console.log('Mobile client disconnected')
      mainWindow?.webContents.send('mobile-disconnected')
    })

    ws.on('message', (msg) => {
      const text = typeof msg === 'string' ? msg : msg.toString('utf8')
      mainWindow?.webContents.send('signal-from-mobile', text)
    })
  })


  // Electron renderer → 手机端
  ipcMain.on('signal-to-mobile', (_event, msg) => {
    if (!wss) return
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(msg)
      }
    })
  })
}


// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  session.defaultSession.setDisplayMediaRequestHandler(
  (request, callback) => {
    desktopCapturer.getSources({ types: ['screen'] }).then((sources) => {
      callback({
        video: sources[0],   // 你可以改成 sources[n]
        audio: 'loopback'   // 系统音频（WASAPI loopback）
      })
    })
  },
  { useSystemPicker: true }  // 弹出系统级屏幕选择器
)


  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })


  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  // Window control IPC handlers
  ipcMain.on('window-minimize', () => {
    mainWindow?.minimize()
  })

  ipcMain.on('window-maximize', () => {
    mainWindow?.isMaximized() ? mainWindow?.unmaximize() : mainWindow?.maximize()
  })

  ipcMain.on('window-close', () => {
    mainWindow?.close()
  })

  ipcMain.handle('get-ip', async () => {
    const os = await import('os')
    const nets = os.networkInterfaces()
    const results: string[] = []

    for (const name of Object.keys(nets)) {
      for (const net of nets[name]!) {
        // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
        if (net.family === 'IPv4' && !net.internal) {
          results.push(net.address)
        }
      }
    }

    return results
  })

  // preload和main需分别读取配置文件，防止相互依赖导致程序运行顺序错误
  const configPath = path.join(app.getAppPath(), 'config.json')
  const frontendConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'))

  ipcMain.handle('start-share', async () => {
    const backendUrl = frontendConfig.backend.base_url

    const res = await fetch(`${backendUrl}/webrtc/start`, {
      method: 'POST'
    })

    const data = await res.json()

    console.log("WebRTC 服务已启动，访问地址：", data.url)

    return data   // ← 关键：返回给 renderer
  })

  // ←←← 新增：启动 WebSocket 信令服务器 
  setupWebSocketServer()

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.


import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import fs from 'fs'
import path from 'path'

// 解析 config.json 路径（dev 和 build 都能用）
function resolveConfigPath() {
  const devPath = path.join(__dirname, '../../config.json')
  if (fs.existsSync(devPath)) return devPath

  const prodPath = path.join(process.resourcesPath, 'config.json')
  if (fs.existsSync(prodPath)) return prodPath

  throw new Error('config.json not found')
}

const configPath = resolveConfigPath()
const frontendConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'))

const api = {
  startShare: () => ipcRenderer.invoke('start-share')
}

const windowControl = {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close')
}

const config = {
  backendBaseUrl: frontendConfig.backend.base_url
}

const signal = {
  onFromMobile: (handler: (msg: string) => void) =>
    ipcRenderer.on('signal-from-mobile', (_e, msg) => {
      handler(String(msg))
    }),
  sendToMobile: (msg: string) =>
    ipcRenderer.send('signal-to-mobile', msg)
}



// 统一处理：要么全部用 contextBridge，要么全部挂在 window
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
    contextBridge.exposeInMainWorld('windowControl', windowControl)
    contextBridge.exposeInMainWorld('config', config)
    contextBridge.exposeInMainWorld('signal', signal)

  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
  // @ts-ignore
  window.windowControl = windowControl
  // @ts-ignore
  window.config = config
  // @ts-ignore
  window.signal = signal

}

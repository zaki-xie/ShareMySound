import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

import fs from 'fs'
import path from 'path'

// preload和main需分别读取配置文件，防止相互依赖导致程序运行顺序错误
// 解析 config.json 路径（dev 和 build 都能用）
function resolveConfigPath() {
  // dev 模式：__dirname = gui/out/preload
  const devPath = path.join(__dirname, '../../config.json')
  if (fs.existsSync(devPath)) return devPath

  // build 模式：config.json 会被复制到 resourcesPath
  const prodPath = path.join(process.resourcesPath, 'config.json')
  if (fs.existsSync(prodPath)) return prodPath

  throw new Error('config.json not found')
}

const configPath = resolveConfigPath()
const frontendConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'))


// Custom APIs for renderer
// const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    // contextBridge.exposeInMainWorld('api', api)


  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}

contextBridge.exposeInMainWorld('windowControl', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close')
})

contextBridge.exposeInMainWorld('config', {
  backendBaseUrl: frontendConfig.backend.base_url
})

contextBridge.exposeInMainWorld('api', {
  startShare: () => ipcRenderer.invoke('start-share')
})



import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: unknown
    config : {
      backendBaseUrl: frontendConfig.backend.base_url
    }
  }
}
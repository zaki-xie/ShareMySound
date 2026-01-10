import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: { 
      startShare: () => Promise<{ url: string }> 
    }

    config : {
      backendBaseUrl: string
    }
  }
}
import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI

    api: {
      startShare: () => Promise<{ url: string }>
    }

    config: {
      backendBaseUrl: string
    }

    windowControl: {
      minimize: () => void
      maximize: () => void
      close: () => void
    }

    signal: {
      sendToMobile: (msg: string) => void
      onFromMobile: (handler: (msg: string) => void) => void
    }


  }
}

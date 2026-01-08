export {}

declare global {
  interface Window {
    windowControl: {
      minimize: () => void
      maximize: () => void
      close: () => void
    }
  }
}

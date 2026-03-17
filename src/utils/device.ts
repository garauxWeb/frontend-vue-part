export const isPWAInstalled = (): boolean => {
  // Controlla se è in modalità standalone
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches

  // iOS Safari
  const isIOSStandalone = (window.navigator as any).standalone === true

  return isStandalone || isIOSStandalone
}

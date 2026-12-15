'use client'

import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { useLanguage } from '../../tools/LanguageProvider'

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

let pendingInstall: InstallEvent | null = null

export function InstallApp() {
  const { t } = useLanguage()
  const [available, setAvailable] = useState(false)
  const [ios, setIos] = useState(false)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      const register = () => { navigator.serviceWorker.register('/sw.js').catch(() => {}) }
      if (document.readyState === 'complete') register()
      else window.addEventListener('load', register, { once: true })
    }
    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    if (standalone) return
    const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent)
    if (appleMobile) { setIos(true); setAvailable(true) }
    const onPrompt = (event: Event) => {
      event.preventDefault()
      pendingInstall = event as InstallEvent
      setAvailable(true)
    }
    const onInstalled = () => { pendingInstall = null; setAvailable(false) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (!available) return null
  return <button type="button" className="install-app" title={t('Installer GamerToolLab')}
    onClick={async () => {
      if (ios) {
        window.alert(t('Pour installer GamerToolLab, touchez Partager dans Safari, puis « Sur l’écran d’accueil ».'))
        return
      }
      const event = pendingInstall
      if (!event) return
      pendingInstall = null
      await event.prompt()
      await event.userChoice
      setAvailable(false)
    }}>
    <Download size={18} aria-hidden="true" /><span>{t('Installer')}</span>
  </button>
}


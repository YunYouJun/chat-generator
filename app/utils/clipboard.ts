import { cloudHost } from '~~/packages/cloud-navigation'

/** Only call after a user requests a text copy. Never forward images or auto-sync drafts. */
export async function copyChatText(text: string) {
  const host = cloudHost()
  if (host?.setClipboard) {
    try {
      if (await host.canIUse('setClipboard')) {
        await host.setClipboard(text)
        if (host.haptic)
          void host.canIUse('haptic').then(ok => ok ? host.haptic?.('success') : undefined).catch(() => {})
        return
      }
    }
    catch { /* Older or restricted hosts may still expose the web clipboard. */ }
  }
  await navigator.clipboard.writeText(text)
}

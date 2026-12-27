import type { Ref } from 'vue'
import type { CloudNavigation, HostEnvironment } from './index'
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { cloudHost, currentTab, dispatchNavigation, hostInsets, navigationPayload } from './index'

/** Mount once at the app root. Web navigation remains visible until iOS acknowledges the same configuration. */
export function useCloudNavigation(config: Readonly<Ref<CloudNavigation>>, path: () => string, navigate: (path: string) => void, action: (id: string) => void) {
  const native = shallowRef(false)
  const hostTitle = shallowRef(false)
  const host = cloudHost()
  const edges = ['top', 'right', 'bottom', 'left'] as const
  let supported = false
  let disposed = false
  let installed = false
  let environment: HostEnvironment | undefined
  let pending = Promise.resolve()
  let revision = 0

  function layout() {
    const root = document.documentElement
    hostTitle.value = environment?.titleBarVisible === true
    root.classList.toggle('ylf-native', native.value)
    const insets = environment && hostInsets(environment, native.value)
    for (const edge of edges) {
      const inset = insets?.[edge]
      const key = `--ylf-host-${edge}`
      if (typeof inset === 'number' && Number.isFinite(inset) && inset >= 0)
        root.style.setProperty(key, `${inset}px`)
      else
        root.style.removeProperty(key)
    }
  }

  async function clear() {
    if (!installed)
      return
    installed = false
    await host?.setAppNavigation?.(null).catch(() => {})
  }

  // Serialize bridge writes. A slow, stale reply must never select an earlier route.
  function sync() {
    if (!supported || !host?.setAppNavigation)
      return
    const write = host.setAppNavigation.bind(host)
    const request = ++revision
    pending = pending.then(async () => {
      if (disposed || request !== revision)
        return
      const payload = navigationPayload(config.value, path())
      if (payload && await write(payload) === true) {
        installed = true
      }
      else {
        await clear()
      }
      if (disposed || request !== revision)
        return
      native.value = installed
      layout()
    }).catch(async () => {
      native.value = false
      if (!disposed)
        layout()
      await clear()
    })
  }

  function receive(event: Event) {
    if (native.value && event instanceof CustomEvent)
      dispatchNavigation(config.value, event.detail, navigate, action)
  }

  async function refresh() {
    const env = await host?.getEnv().catch(() => undefined)
    if (!env || disposed)
      return
    environment = env
    layout()
  }

  function restore(event: PageTransitionEvent) {
    if (event.persisted) {
      void refresh()
      sync()
    }
  }

  watch([config, () => currentTab(config.value, path())?.id], sync)
  onMounted(async () => {
    if (!host?.getEnv)
      return
    window.addEventListener('ylf:navigation', receive)
    window.addEventListener('pageshow', restore)
    window.addEventListener('resize', refresh)
    await refresh()
    if (disposed || !host.setAppNavigation || environment?.platform !== 'ios' || !hostTitle.value)
      return
    supported = await host.canIUse('setAppNavigation').catch(() => false)
    if (!disposed)
      sync()
  })
  onBeforeUnmount(() => {
    if (!host)
      return
    disposed = true
    window.removeEventListener('ylf:navigation', receive)
    window.removeEventListener('pageshow', restore)
    window.removeEventListener('resize', refresh)
    environment = undefined
    native.value = false
    layout()
    void pending.then(clear)
  })
  return { native, hostTitle }
}

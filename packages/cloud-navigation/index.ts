/** Shared by the web renderer and the iOS host. URLs and callbacks stay on the page. */
export interface NavigationItem {
  id: string
  title: string
  icon: string
  webIcon: string
}

export interface NavigationTab extends NavigationItem {
  path: string
  /** Additional subtrees owned by this tab, e.g. /dataset. */
  sections?: readonly string[]
}

export interface CloudNavigation {
  title: string
  /** Omit to let the host follow its own system appearance. */
  appearance?: 'light' | 'dark'
  tabs: readonly NavigationTab[]
  menu: readonly NavigationItem[]
}

export function currentTab(config: CloudNavigation, pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return config.tabs.find(tab => tab.path === path)
    ?? config.tabs.find(tab => tab.sections?.some(section => path === section || path.startsWith(`${section}/`)))
}

function nativeItem({ id, title, icon }: NavigationItem) {
  return { id, title, icon }
}

export function navigationPayload(config: CloudNavigation, pathname: string) {
  const tab = currentTab(config, pathname)
  if (!tab)
    return null
  return {
    version: 1,
    title: config.title,
    ...(config.appearance ? { appearance: config.appearance } : {}),
    tabs: config.tabs.map(nativeItem),
    menu: config.menu.map(nativeItem),
    selectedTab: tab.id,
  }
}

export interface HostEnvironment {
  platform: string
  titleBarVisible?: boolean
  displayMode?: 'titlebar' | 'immersive'
  safeAreaInsets?: Record<'top' | 'right' | 'bottom' | 'left', number>
  capsuleVisible?: boolean
  capsuleRect?: { y: number, height: number }
}

export interface CloudHost {
  inYunleApp: boolean
  getEnv: () => Promise<HostEnvironment>
  canIUse: (method: string) => Promise<boolean>
  setAppNavigation?: (config: ReturnType<typeof navigationPayload>) => Promise<boolean>
  setClipboard?: (text: string) => Promise<void>
  haptic?: (style: 'success' | 'light') => Promise<void>
}

export function cloudHost(): CloudHost | undefined {
  const host = typeof window === 'undefined' ? undefined : (window as Window & { ylf?: CloudHost }).ylf
  return host?.inYunleApp ? host : undefined
}

export function hostInsets(env: HostEnvironment, nativeTabs: boolean) {
  const safe = env.safeAreaInsets
  const capsule = env.capsuleVisible !== false && !env.titleBarVisible ? env.capsuleRect : undefined
  return {
    top: env.titleBarVisible ? 0 : Math.max(safe?.top ?? 0, capsule ? capsule.y + capsule.height + 6 : 0),
    right: safe?.right,
    bottom: nativeTabs ? 0 : safe?.bottom,
    left: safe?.left,
  }
}

/** Resolve IDs exclusively against the current configuration, never a path supplied by an event. */
export function dispatchNavigation(config: CloudNavigation, detail: unknown, navigate: (path: string) => void, action: (id: string) => void) {
  if (!detail || typeof detail !== 'object' || !('kind' in detail) || !('id' in detail))
    return
  if (detail.kind === 'tab') {
    const tab = config.tabs.find(tab => tab.id === detail.id)
    if (tab)
      navigate(tab.path)
  }
  else if (detail.kind === 'menu') {
    const item = config.menu.find(item => item.id === detail.id)
    if (item)
      action(item.id)
  }
}

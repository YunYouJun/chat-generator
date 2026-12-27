// @unocss-include
import type { CloudNavigation } from '~~/packages/cloud-navigation'
import { appName } from '../constants'

export function chatNavigation(dark: boolean, preference = 'system') {
  const appearance: CloudNavigation['appearance'] = preference === 'light' || preference === 'dark' ? preference : undefined
  return {
    title: appName,
    appearance,
    tabs: [
      { id: 'library', path: '/', sections: ['/dataset'], title: '合集', icon: 'square.stack', webIcon: 'i-ri-stack-line' },
      { id: 'edit', path: '/user', title: '编辑', icon: 'square.and.pencil', webIcon: 'i-ri-pencil-line' },
      { id: 'random', path: '/random', title: '随机', icon: 'shuffle', webIcon: 'i-ri-shuffle-line' },
      { id: 'settings', path: '/settings', sections: ['/about'], title: '设置', icon: 'gearshape', webIcon: 'i-ri-settings-3-line' },
    ],
    menu: [
      { id: 'help', title: '使用说明', icon: 'questionmark.circle', webIcon: 'i-ri-question-line' },
      { id: 'appearance', title: dark ? '切换为浅色' : '切换为深色', icon: dark ? 'sun.max' : 'moon', webIcon: dark ? 'i-ri-sun-line' : 'i-ri-moon-line' },
    ],
  } satisfies CloudNavigation
}

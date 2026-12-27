# 云应用导航

在项目里拷贝 `index.ts`、`vue.ts` 和 `CloudNavigationBar.vue` 即可接入。Vue 3 + Vue Router 4 项目可以直接用组件，其他框架可以只引用无运行时依赖的 `index.ts`。当前交付为源码，未发布 npm 包。

## 同一份配置用于 Web 和 iOS

在路由出口外挂载一次。示例使用 UnoCSS 的 Remix Icon 集合，已使用其他图标库的项目可将 `webIcon` 替换为能显示图标的 CSS 类。若配置放在独立 TypeScript 文件中，记得把文件纳入 CSS 扫描范围。

```vue
<script setup lang="ts">
import type { CloudNavigation } from './cloud-navigation'
import CloudNavigationBar from './cloud-navigation/CloudNavigationBar.vue'

const config: CloudNavigation = {
  title: '我的笔记',
  tabs: [
    { id: 'notes', title: '笔记', path: '/', sections: ['/note'], icon: 'note', webIcon: 'i-ri-book-line' },
    { id: 'search', title: '搜索', path: '/search', icon: 'magnifyingglass', webIcon: 'i-ri-search-line' },
  ],
  menu: [
    { id: 'help', title: '帮助', icon: 'questionmark.circle', webIcon: 'i-ri-question-line' },
  ],
}

function handleAction(id: string) {
  if (id === 'help')
    document.querySelector<HTMLDialogElement>('#help')?.showModal()
}
</script>

<template>
  <CloudNavigationBar :config="config" @action="handleAction" />
  <main class="content">
    <RouterView />
  </main>
  <dialog id="help">
    <form method="dialog">
      <button>关闭</button>
    </form>
  </dialog>
</template>

<style>
@media (max-width: 760px) {
  html:not(.ylf-native) .content {
    padding-bottom: calc(60px + var(--ylf-host-bottom, env(safe-area-inset-bottom, 0px)));
  }
}
</style>
```

- 默认在 Web 端渲染顶部品牌与操作，窄屏标签移至底部。可选的 `logo` 提供品牌图标，`unread` 提供要显示提示点的菜单 ID。接入 `@yunlefun/ui/css` 后自动使用云乐坊语义色。
- `path` 是本地目标。精确路由优先，`sections` 包含对应子路径。返回手势、路由跳转和历史恢复后，以确认的路由为准。未匹配时恢复网页导航。用新的配置对象更新标题或菜单。
- iOS JSAPI v8 的 `canIUse('setAppNavigation')` 和安装操作都成功后才隐藏网页控件。应用保留系统「更多」与返回入口，Chat 的帮助和外观操作进入独立的应用菜单。旧版、普通浏览器与安装失败场景继续使用网页导航。
- 可选的 `appearance` 接受 `'light'` 或 `'dark'`，适合与网页的手动选择同步。跟随系统时省略，以便响应系统明暗切换。
- 配置格式版本为数字 1。标签 2–5 个，菜单 0–6 个。每项使用全局唯一的字母开头 ID（最多 32 位，可含数字、短横线、下划线）、纯文本标题和 SF Symbols 名称。标签标题最多 12 字，其他标题最多 32 字。每次只发送界面配置，不传递路由、参数或用户数据。
- 有自定义布局时可直接使用 `useCloudNavigation(configRef, getPath, navigate, onAction)`，根据其 `native`、`hostTitle` 决定是否显示网页控件。页面安全区来自 `--ylf-host-top`、`--ylf-host-right`、`--ylf-host-bottom` 和 `--ylf-host-left`。宿主接管时无需再给标签栏占位。

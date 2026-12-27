<script setup lang="ts">
import { kApp, kButton, kToast } from 'konsta/vue'
import { appName } from '~/constants'

const color = useColorMode()
const isDark = computed(() => color.value === 'dark')

useHead({
  title: appName,
  meta: [
    {
      name: 'keywords',
      content: '聊天记录, 生成器, 小丑, 模拟器',
    },
    // 顶部浏览器主题色跟随 App 明暗模式（useColorMode），而非系统 prefers-color-scheme，
    // 否则手动切暗色、系统仍为亮色时，顶部会停留在亮色 meta（白）。
    {
      name: 'theme-color',
      content: computed(() => (isDark.value ? '#1b263b' : '#ffffff')),
    },
  ],
})
const { toasts, close } = useIosToast()

const route = useRoute()
const viewport = useTemplateRef<HTMLElement>('viewport')
watch(() => route.path, () => {
  if (viewport.value)
    viewport.value.scrollTop = 0
}, { flush: 'post' })
</script>

<template>
  <kApp theme="ios" :dark="isDark">
    <div class="cg-shell">
      <TheMenuBar />
      <VitePwaManifest />
      <div ref="viewport" class="cg-viewport">
        <NuxtLayout>
          <NuxtPage />
        </NuxtLayout>
      </div>
      <CGGuideOverlay />

      <kToast
        v-for="toast in toasts"
        :key="toast.id"
        role="status"
        position="center"
        :opened="toast.visible"
      >
        <template #button>
          <kButton class="whitespace-nowrap text-$ios-blue" clear inline rounded @click="close(toast.id)">
            关闭
          </kButton>
        </template>
        <div class="flex shrink items-center gap-2">
          <div v-if="toast.severity === 'success'" class="i-ri-check-line" />
          <div v-else-if="toast.severity === 'error'" class="i-ri-close-line" />
          <div v-else class="i-ri-information-line" />
          <span>{{ toast.summary }}<template v-if="toast.detail"> · {{ toast.detail }}</template></span>
        </div>
      </kToast>
    </div>
  </kApp>
</template>

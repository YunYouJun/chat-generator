<script setup lang="ts">
import { submitSheetUrl } from '~/config'

definePageMeta({ layout: 'blank' })

const uStore = useUserStore()
const color = useColorMode()
const { openGuide } = useGuide()

const appearanceOptions = [
  { value: 'light', label: '浅色', icon: 'i-ri-sun-line' },
  { value: 'dark', label: '深色', icon: 'i-ri-moon-line' },
  { value: 'system', label: '跟随系统', icon: 'i-ri-computer-line' },
] as const

const externalLinks = [
  { label: '提交聊天记录', icon: 'i-ri-file-list-3-line', href: submitSheetUrl, owner: '' },
  { label: 'GitHub', icon: 'i-ri-github-line', href: 'https://github.com/YunYouJun/chat-generator', owner: 'YunYouJun' },
  { label: 'B 站', icon: 'i-ri-bilibili-line', href: 'https://space.bilibili.com/1579790', owner: '云游君' },
]
</script>

<template>
  <div class="cg-page">
    <div class="cg-heading">
      <h1>设置</h1>
    </div>

    <div class="settings-grid">
      <section class="cg-panel preferences">
        <h2 class="cg-title">
          <i class="i-ri-user-line" aria-hidden="true" />我的头像
        </h2>
        <div class="avatar-row">
          <img :src="uStore.me.avatar || '/avatars/puppy.webp'" alt="我的聊天头像" width="68" height="68">
          <RouterLink to="/user" class="cg-btn">
            <i class="i-ri-edit-line" aria-hidden="true" />
            编辑头像
          </RouterLink>
        </div>

        <!-- Appearance -->
        <h2 id="appearance" class="cg-title">
          <i class="i-ri-contrast-2-line" aria-hidden="true" />外观
        </h2>
        <div class="modes" role="group" aria-labelledby="appearance">
          <button
            v-for="option in appearanceOptions"
            :key="option.value"
            type="button"
            :aria-pressed="color.preference === option.value"
            @click="color.preference = option.value"
          >
            <i :class="option.icon" aria-hidden="true" />
            {{ option.label }}
          </button>
        </div>
      </section>

      <section class="cg-panel resources">
        <h2 class="cg-title">
          <i class="i-ri-question-line" aria-hidden="true" />帮助与关于
        </h2>
        <button type="button" class="setting-link" aria-haspopup="dialog" @click="openGuide">
          <i class="i-ri-book-open-line" aria-hidden="true" />
          使用说明
          <i class="i-ri-arrow-right-s-line" aria-hidden="true" />
        </button>
        <RouterLink to="/about" class="setting-link">
          <i class="i-ri-information-line" aria-hidden="true" />
          关于项目
          <i class="i-ri-arrow-right-s-line" aria-hidden="true" />
        </RouterLink>
        <a
          v-for="link in externalLinks"
          :key="link.href"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          class="setting-link"
        >
          <i :class="link.icon" aria-hidden="true" />
          {{ link.label }}
          <small v-if="link.owner">{{ link.owner }}</small>
          <i class="i-ri-external-link-line" aria-hidden="true" />
        </a>
      </section>
    </div>
    <TheFooter />
  </div>
</template>

<style scoped>
.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--cg-gap);
}
.preferences,
.resources {
  padding: var(--cg-panel-pad);
}
.modes i {
  font-size: 22px;
}
.avatar-row {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 18px 0 22px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--cg-line);
}
.avatar-row img {
  border-radius: 50%;
  object-fit: cover;
}
.modes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-top: 16px;
  border-radius: 14px;
  padding: 5px;
  background: var(--cg-soft);
}
.modes button {
  display: grid;
  justify-items: center;
  gap: 6px;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 10px 0;
  color: var(--ios-secondary-label);
  font-size: 14px;
  font-weight: 600;
}
.modes button:hover {
  color: var(--ios-blue);
}
.modes button[aria-pressed='true'] {
  border-color: var(--ios-blue);
  color: var(--ios-blue);
  background: var(--ios-card-bg);
}
.resources h2 {
  margin-bottom: 10px;
}
.setting-link {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 52px;
  font-weight: 500;
}
.setting-link + .setting-link {
  border-top: 1px solid var(--cg-line);
}
.setting-link i {
  font-size: 20px;
}
.setting-link i:first-child {
  color: var(--ios-blue);
}
.setting-link small,
.setting-link i:last-child {
  margin-left: auto;
  color: var(--ios-secondary-label);
}
.setting-link small + i:last-child {
  margin-left: 0;
}
.setting-link:hover,
.setting-link:hover i:last-child {
  color: var(--ios-blue);
}
@media (max-width: 760px) {
  .settings-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .modes button {
    font-size: 13px;
  }
}
</style>

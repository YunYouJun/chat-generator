<script setup lang="ts">
import { appName } from '~/constants'

const route = useRoute()
const color = useColorMode()
const { openGuide, hasSeenGuide } = useGuide()
const dark = computed(() => color.value === 'dark')
const tabs = [
  { name: '合集', to: '/', icon: 'i-ri-stack-line' },
  { name: '编辑', to: '/user', icon: 'i-ri-pencil-line' },
  { name: '随机', to: '/random', icon: 'i-ri-shuffle-line' },
  { name: '设置', to: '/settings', icon: 'i-ri-settings-3-line' },
]
const activeTab = computed(() => {
  const path = route.path.replace(/\/$/, '')
  if (path.startsWith('/dataset/'))
    return '/'
  return path === '/about' ? '/settings' : path || '/'
})
</script>

<template>
  <header class="bar">
    <div class="bar-inner">
      <RouterLink to="/" class="brand">
        <img src="/favicon.svg" alt="" width="45" height="34">
        {{ appName }}
      </RouterLink>
      <nav aria-label="主导航">
        <RouterLink v-for="tab in tabs" :key="tab.to" :to="tab.to" :class="{ selected: activeTab === tab.to }">
          <i :class="tab.icon" aria-hidden="true" />{{ tab.name }}
        </RouterLink>
      </nav>
      <div class="utilities">
        <button class="cg-icon-btn" :class="{ unseen: !hasSeenGuide }" title="使用说明" aria-label="使用说明" @click="openGuide">
          <i class="i-ri-question-line" />
        </button>
        <button class="cg-icon-btn" :aria-label="dark ? '切换为浅色' : '切换为深色'" :title="dark ? '切换为浅色' : '切换为深色'" @click="color.preference = dark ? 'light' : 'dark'">
          <i :class="dark ? 'i-ri-sun-line' : 'i-ri-moon-line'" />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.bar {
  z-index: 90;
  padding-top: var(--sat);
  border-bottom: 1px solid var(--cg-line);
  background: var(--ios-card-bg);
}
.bar-inner {
  width: min(calc(100% - 2 * var(--cg-gutter)), 1180px);
  margin-inline: auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  height: 64px;
  align-items: center;
}
.brand,
.utilities,
nav,
nav a {
  display: flex;
  align-items: center;
}
.brand {
  justify-self: start;
  gap: 10px;
  font-weight: 750;
  font-size: 20px;
  letter-spacing: -0.025em;
  white-space: nowrap;
}
.utilities {
  justify-self: end;
  gap: 4px;
}
.unseen {
  position: relative;
}
.unseen::after {
  content: '';
  position: absolute;
  top: 7px;
  right: 6px;
  width: 7px;
  height: 7px;
  background: var(--ios-blue);
  border: 1px solid var(--ios-card-bg);
  border-radius: 50%;
}
nav {
  height: 100%;
  gap: clamp(12px, 2.2vw, 36px);
}
nav a {
  height: 100%;
  padding: 0 7px;
  gap: 8px;
  font-weight: 550;
  font-size: 16px;
  position: relative;
}
nav i {
  font-size: 21px;
}
nav a:hover,
nav a.selected {
  color: var(--ios-blue);
}
nav a.selected::after {
  content: '';
  position: absolute;
  inset: auto 0 -1px;
  height: 3px;
  background: currentColor;
  border-radius: 2px;
}
@media (max-width: 960px) {
  .brand {
    font-size: 17px;
    gap: 6px;
  }
  .brand img {
    width: 35px;
  }
  nav a {
    padding: 0 4px;
    font-size: 15px;
  }
}
@media (max-width: 760px) {
  .bar-inner {
    display: flex;
    justify-content: space-between;
    height: 55px;
  }
  .utilities {
    gap: 0;
    margin-right: -6px;
  }
  nav {
    background: var(--ios-card-bg);
    position: fixed;
    inset: auto 0 0;
    gap: 0;
    height: calc(58px + var(--sab));
    padding-bottom: var(--sab);
    border-top: 1px solid var(--cg-line);
  }
  nav a {
    flex: 1;
    flex-direction: column;
    justify-content: center;
    padding: 0;
    gap: 4px;
    font-size: 11px;
  }
  nav a.selected::after {
    display: none;
  }
  nav i {
    font-size: 22px;
  }
}
</style>

<script setup lang="ts">
import type { CloudNavigation } from './index'
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { currentTab } from './index'
import { useCloudNavigation } from './vue'

const props = defineProps<{ config: CloudNavigation, logo?: string, unread?: string }>()
const emit = defineEmits<{ action: [id: string], navigate: [path: string] }>()
const route = useRoute()
const router = useRouter()
const activeTab = computed(() => currentTab(props.config, route.path)?.id)

const { native, hostTitle } = useCloudNavigation(computed(() => props.config), () => route.path, (path) => {
  emit('navigate', path)
  void router.push(path)
}, id => emit('action', id))
</script>

<template>
  <header v-if="!native" class="bar" :class="{ embedded: hostTitle }">
    <div class="bar-inner">
      <RouterLink v-if="!hostTitle" :to="config.tabs[0]?.path ?? '/'" class="brand">
        <img v-if="logo" :src="logo" alt="" width="45" height="34">
        {{ config.title }}
      </RouterLink>
      <nav aria-label="主导航">
        <RouterLink v-for="tab in config.tabs" :key="tab.id" :to="tab.path" :aria-current="activeTab === tab.id ? 'page' : undefined" :class="{ selected: activeTab === tab.id }">
          <i :class="tab.webIcon" />{{ tab.title }}
        </RouterLink>
      </nav>
      <div class="utilities">
        <button
          v-for="item in config.menu" :key="item.id" type="button" class="action"
          :class="{ unseen: unread === item.id }" :title="item.title"
          :aria-label="item.title" @click="emit('action', item.id)"
        >
          <i :class="item.webIcon" />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.bar a,
.action {
  color: inherit;
  text-decoration: none;
}
.action {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: none;
  padding: 0;
  border-radius: 50%;
  background: transparent;
  font-size: 22px;
  cursor: pointer;
}
.action:hover {
  background: var(--ylf-c-brand-soft, #e5eefc);
  color: var(--ylf-c-brand, #006aeb);
}
.embedded .bar-inner {
  display: flex;
  height: 46px;
}
.embedded .utilities {
  margin-left: auto;
}
.bar {
  position: relative;
  z-index: 90;
  padding-top: var(--ylf-host-top, env(safe-area-inset-top, 0px));
  border-bottom: 1px solid var(--ylf-c-border, #dce5f2);
  background: var(--ylf-c-surface, Canvas);
}
.bar-inner {
  width: min(calc(100% - 2 * var(--ylf-navigation-gutter, clamp(14px, 4vw, 48px))), 1180px);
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
  overflow-x: auto;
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
  background: var(--ylf-c-brand, #006aeb);
  border: 1px solid var(--ylf-c-surface, Canvas);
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
  color: var(--ylf-c-brand, #006aeb);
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
    background: var(--ylf-c-surface, Canvas);
    position: fixed;
    inset: auto 0 0;
    box-sizing: border-box;
    gap: 0;
    height: calc(58px + var(--ylf-host-bottom, env(safe-area-inset-bottom, 0px)));
    padding-bottom: var(--ylf-host-bottom, env(safe-area-inset-bottom, 0px));
    border-top: 1px solid var(--ylf-c-border, #dce5f2);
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

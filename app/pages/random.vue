<script setup lang="ts">
const user = useUserStore()
const sessions = getDataSetById('joker')?.sessions ?? []
const index = shallowRef(0)
const session = computed(() => sessions[index.value])
const { pause, isActive } = useIntervalFn(() => {
  index.value = (index.value + 1) % sessions.length
}, 500, { immediate: sessions.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches })

function pick() {
  pause()
  const step = 1 + Math.floor(Math.random() * (sessions.length - 1))
  index.value = (index.value + step) % sessions.length
}
</script>

<template>
  <div class="cg-page random">
    <div class="cg-heading">
      <h1>随机对话</h1>
      <button v-if="sessions.length > 1" class="cg-btn primary" @click="pick">
        <i class="i-ri-shuffle-line" />{{ isActive ? '停一下' : '换一段' }}
      </button>
    </div>
    <div v-if="session" class="cg-panel pick" @focusin="pause()" @pointerdown="pause()">
      <h2 v-if="session.title" class="cg-title">
        {{ session.title }}
      </h2>
      <ChatSessionUI :session="session" :q-avatar="user.she.avatar" :a-avatar="user.me.avatar" show-action />
    </div>
    <RouterLink v-else class="cg-text-btn" to="/">
      返回合集
    </RouterLink>
  </div>
</template>

<style scoped>
.random {
  max-width: 580px;
}
.pick {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: var(--cg-panel-pad);
}
</style>

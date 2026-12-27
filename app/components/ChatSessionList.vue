<script setup lang="ts">
import type { ChatSession } from '~~/packages/chat-ui'

defineProps<{ sessions: ChatSession[] }>()
const user = useUserStore()
</script>

<template>
  <div class="sessions">
    <article v-for="(session, i) in sessions" :key="session.id ?? i" class="cg-panel">
      <h2 v-if="session.title">
        {{ session.title }}
      </h2>
      <ChatSessionUI :session="session" show-action :q-avatar="user.she.avatar" :a-avatar="user.me.avatar" />
    </article>
  </div>
</template>

<style scoped>
.sessions {
  columns: 3;
  column-gap: var(--cg-gap);
}
article {
  display: flex;
  flex-direction: column;
  padding: 12px;
  gap: 12px;
  break-inside: avoid;
  margin-bottom: var(--cg-gap);
  --avatar-size: 32px;
  --bubble-size: 14px;
}
h2 {
  font-size: 16px;
  font-weight: 650;
  padding: 4px 3px 0;
  overflow-wrap: anywhere;
}
article :deep(.chat-session-ui) {
  padding: 14px;
}
@media (max-width: 1040px) {
  .sessions {
    columns: 2;
  }
}
@media (max-width: 700px) {
  .sessions {
    columns: 1;
  }
}
</style>

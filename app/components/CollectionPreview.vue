<script setup lang="ts">
import type { ChatDataSet } from '~~/packages/chat-ui'
import { parseQAMessage } from '~~/packages/datasets/utils'

const { dataset } = defineProps<{ dataset: ChatDataSet }>()

// Prefer a short, two-sided excerpt. Collections can also contain monologues.
const excerpt = computed(() => {
  const choices = (dataset.sessions || []).map(({ messages }) => {
    const entries = typeof messages === 'string' ? parseQAMessage(messages) : messages
    return entries.filter(m => m.content && typeof m.sender !== 'string' && m.sender?.type !== 'system')
      .slice(0, 2)
      .map(m => ({ text: m.content, me: typeof m.sender !== 'string' && m.sender?.type === 'user' }))
  })
  return choices.find(([a, b]) => a && b && a.me !== b.me && a.text.length <= 17 && b.text.length <= 17)
    ?? choices.find(([a, b]) => a && b && a.text.length <= 26 && b.text.length <= 26)
    ?? choices[0]
})
</script>

<template>
  <RouterLink :to="`/dataset/${dataset.id}`" class="collection cg-panel">
    <div class="sample" aria-hidden="true">
      <div v-for="(line, index) in excerpt" :key="index" class="example" :class="{ me: line.me }">
        <img :src="line.me ? '/avatars/puppy.webp' : '/avatars/kitten.webp'" alt="">
        <span>{{ line.text }}</span>
      </div>
      <i v-if="!excerpt?.length" class="i-ri-chat-3-line" />
    </div>
    <div class="label">
      <span aria-hidden="true">{{ dataset.emoji }}</span>
      <h2>{{ dataset.name }}</h2>
      <small>{{ dataset.sessions?.length ?? 0 }} 段</small>
      <i class="i-ri-arrow-right-s-line" />
    </div>
  </RouterLink>
</template>

<style scoped>
.collection {
  padding: 12px;
  transition:
    border-color 0.18s,
    box-shadow 0.18s;
}
.collection:hover {
  border-color: var(--cg-border);
  box-shadow: var(--ylf-shadow);
}
.sample {
  height: 156px;
  padding: 18px 14px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  border-radius: 10px;
  background: var(--c-bg-chat);
}
.example {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.example img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
}
.example span {
  padding: 7px 10px;
  font-size: 13px;
  line-height: 1.45;
  max-width: 81%;
  overflow: hidden;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  color: var(--ios-label);
  background: var(--ios-card-bg);
  border-radius: 10px;
}
.me {
  flex-direction: row-reverse;
}
.me span {
  background: var(--cg-bubble);
  color: var(--ylf-c-text-on-accent);
}
.label {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 15px 5px 4px;
}
.label span {
  font-size: 22px;
}
.label h2 {
  font-size: 17px;
  font-weight: 650;
}
.label small {
  margin-left: auto;
  font-size: 13px;
  color: var(--ios-secondary-label);
}
.label i {
  font-size: 20px;
  color: var(--ios-tertiary-label);
}
.collection:hover .label i {
  color: var(--ios-blue);
}
@media (max-width: 560px) {
  .sample {
    height: 124px;
    gap: 9px;
    padding: 10px 12px;
  }
  .label {
    padding-top: 10px;
  }
}
</style>

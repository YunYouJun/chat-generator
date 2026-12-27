<script setup lang="ts">
const { id } = defineProps<{ id: string }>()
const dataset = computed(() => getDataSetById(id))
</script>

<template>
  <div class="cg-page">
    <div class="cg-heading">
      <h1>{{ dataset ? `${dataset.emoji} ${dataset.name}` : '未找到这个合集' }}</h1>
      <RouterLink class="cg-text-btn" to="/">
        <i class="i-ri-arrow-left-line" />返回合集
      </RouterLink>
    </div>
    <ChatSessionList v-if="dataset?.sessions?.length" :sessions="dataset.sessions" />
    <p v-else>
      这里暂时没有对话。
    </p>
  </div>
</template>

<script setup lang="ts">
import { collections } from '~/config'
</script>

<template>
  <div class="cg-page">
    <div class="cg-heading">
      <h1>聊天记录合集</h1>
      <RouterLink class="cg-btn primary" to="/user">
        <i class="i-ri-pencil-line" />编辑对话
      </RouterLink>
    </div>
    <div class="library">
      <CollectionPreview v-for="dataset in collections" :key="dataset.id" :dataset="dataset" />
    </div>
  </div>
</template>

<style scoped>
.library {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--cg-gap);
}
@media (max-width: 900px) {
  .library {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 560px) {
  .library {
    grid-template-columns: minmax(0, 1fr);
  }
  .cg-heading .cg-btn {
    min-height: 38px;
    font-size: 13px;
  }
}
</style>

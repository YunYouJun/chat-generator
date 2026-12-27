<script setup lang="ts">
const route = useRoute<'dataset-id'>()
</script>

<template>
  <ChatCollection :id="route.params.id" />
</template>

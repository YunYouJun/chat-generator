<template>
  <footer class="footer">
    <CurrentVersion />
    <div class="links">
      <a href="https://github.com/YunYouJun/chat-generator" target="_blank" rel="noopener"><i class="i-ri-github-fill" /> GitHub</a>
      <a href="https://space.bilibili.com/1579790" target="_blank" rel="noopener"><i class="i-ri-bilibili-line" /> 云游君</a>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  color: var(--ios-tertiary-label);
  padding: 16px 0 24px;
  font-size: 12px;
}
.links,
.links a {
  display: flex;
  justify-content: center;
  gap: 6px;
  align-items: center;
}
.links {
  gap: 18px;
  margin-top: 6px;
}
.links a:hover {
  color: var(--ios-blue);
}
.links i {
  font-size: 15px;
}
</style>

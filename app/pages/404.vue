<template>
  <div class="cg-page missing-page">
    <div class="cg-panel">
      <i class="i-ri-chat-off-line" aria-hidden="true" />
      <h1>404</h1>
      <p>没有找到这页聊天记录</p>
      <RouterLink to="/" class="cg-btn primary">
        <i class="i-ri-arrow-left-line" aria-hidden="true" />
        返回合集
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.missing-page {
  display: grid;
  place-items: center;
  min-height: 62dvh;
  text-align: center;
}
.missing-page .cg-panel {
  width: min(100%, 440px);
  padding: 40px 20px;
}
.missing-page .i-ri-chat-off-line {
  display: block;
  margin: 0 auto;
  color: var(--ios-blue);
  font-size: 42px;
}
.missing-page h1 {
  margin-top: 12px;
  font-size: 44px;
  font-weight: 750;
  line-height: 1.2;
}
.missing-page p {
  margin: 8px 0 24px;
  color: var(--ios-secondary-label);
}
</style>

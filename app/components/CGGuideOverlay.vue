<script setup lang="ts">
const { showGuide, closeGuide } = useGuide()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const current = shallowRef(0)

const steps = [
  {
    icon: 'i-ri-chat-3-line',
    title: '浏览聊天合集',
    description: '在「合集」里选择一个主题，打开喜欢的对话。点「编辑」就能把这段对话带到编辑页，继续改写。',
  },
  {
    icon: 'i-ri-edit-line',
    title: '设置双方头像',
    description: '点头像上传本地图片，或输入 QQ 号获取头像。中间的双箭头可以交换双方头像。「分享头像」只分享 QQ 号，不包含本地图片和聊天内容。',
  },
  {
    icon: 'i-ri-message-2-line',
    title: '编写对话',
    description: '每行写一条消息。英文冒号后留一个空格，预览会跟着输入更新。',
    examples: [
      ['Q: 你好', '对方 · 左侧'],
      ['A: 早上好', '我 · 右侧'],
      ['T: 08:30', '时间'],
      ['A!: 等等', '发送失败'],
    ],
  },
  {
    icon: 'i-ri-image-line',
    title: '复制与下载',
    description: '点气泡复制单条消息。要保存整段对话，可以复制文本、复制图片，或下载 PNG 图片。',
  },
  {
    icon: 'i-ri-send-plane-line',
    title: '分享有趣的对话',
    description: '从「设置」进入「提交聊天记录」，把你的故事写进投稿表格。发布前请先删去姓名、联系方式等个人信息。',
  },
]

const step = computed(() => steps[current.value]!)
const isLast = computed(() => current.value === steps.length - 1)

watch(showGuide, (open) => {
  if (open) {
    current.value = 0
    dialog.value?.showModal()
  }
  else {
    dialog.value?.close()
  }
})
</script>

<template>
  <dialog
    ref="dialog"
    class="cg-panel guide"
    aria-label="使用说明"
    @cancel.prevent="closeGuide"
    @click.self="closeGuide"
    @keydown.left.prevent="current = Math.max(0, current - 1)"
    @keydown.right.prevent="current = Math.min(steps.length - 1, current + 1)"
  >
    <div class="guide-body">
      <div class="guide-heading">
        <span>使用说明 · {{ current + 1 }} / {{ steps.length }}</span>
        <button type="button" class="guide-close" aria-label="关闭使用说明" @click="closeGuide">
          <span class="i-ri-close-line" aria-hidden="true" />
        </button>
      </div>

      <div class="guide-content" aria-live="polite" aria-atomic="true">
        <span class="guide-icon" aria-hidden="true"><span :class="step.icon" /></span>
        <h2>{{ step.title }}</h2>
        <p>{{ step.description }}</p>
        <div v-if="step.examples" class="examples">
          <div v-for="[sample, label] in step.examples" :key="sample">
            <code>{{ sample }}</code>
            <span>{{ label }}</span>
          </div>
        </div>
      </div>

      <div class="guide-actions">
        <button v-if="current" type="button" class="cg-btn" @click="current--">
          上一步
        </button>
        <button v-else type="button" class="cg-btn" @click="closeGuide">
          跳过
        </button>
        <button type="button" class="cg-btn primary" autofocus @click="isLast ? closeGuide() : current++">
          {{ isLast ? '开始使用' : '下一步' }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.guide {
  width: min(430px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 0;
  color: var(--ios-label);
  text-align: left;
  overscroll-behavior: contain;
}
.guide::backdrop {
  background: rgb(9 23 51 / 38%);
  backdrop-filter: blur(5px);
}
.guide-body {
  padding: 14px clamp(20px, 5vw, 28px) 24px;
}
.guide-heading,
.examples > div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--ios-secondary-label);
  font-size: 14px;
}
.guide-close,
.guide-icon {
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--cg-accent-soft);
  color: var(--ios-blue);
}
.guide-close {
  margin-right: -8px;
  width: 40px;
  height: 40px;
  font-size: 24px;
  color: inherit;
  background: transparent;
}
.guide-close:hover {
  color: var(--ios-label);
  background: var(--cg-soft);
}
.guide-content {
  margin: 10px 0 24px;
}
.guide-icon {
  width: 54px;
  height: 54px;
  font-size: 27px;
}
.guide-content h2 {
  font-size: 22px;
  font-weight: 700;
  margin: 16px 0 8px;
}
.guide-content p {
  line-height: 1.75;
  font-size: 15px;
}
.examples {
  margin-top: 14px;
  padding: 10px 14px;
  background: var(--cg-soft);
  border-radius: 12px;
  line-height: 2;
}
.examples code {
  color: var(--ios-label);
}
.guide-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
</style>

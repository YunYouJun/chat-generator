<script setup lang="ts">
import type { Options } from 'html-to-image/lib/types'
import type { ChatMember, ChatMessageItem, ChatSession } from '../../types'
import { copyImageToClipboard } from 'copy-image-clipboard'

import { toPng } from 'html-to-image'
import { convertMessagesToQAText, parseQAMessage } from '~~/packages/datasets/utils'
import { useIosToast } from '~/composables/useIosToast'
import { copyChatText } from '~/utils/clipboard'
import { A_AVATAR_SYMBOL, Q_AVATAR_SYMBOL } from '../constants'

const props = withDefaults(defineProps<{
  session: ChatSession
  /**
   * show action buttons
   */
  showAction?: boolean

  /**
   * Q avatar
   * other avatar
   */
  qAvatar?: string
  /**
   * A avatar
   * self avatar
   */
  aAvatar?: string
  actions?: string[]
}>(), {
  actions: () => ['copyImage', 'copyText', 'download', 'custom'],
})

// provide for bubble
provide(Q_AVATAR_SYMBOL, computed(() => props.qAvatar || ''))
provide(A_AVATAR_SYMBOL, computed(() => props.aAvatar || ''))

/**
 * get sender from id
 * @param message
 */
function getSender(message: ChatMessageItem): ChatMember | undefined {
  if (typeof message.sender === 'string') {
    return props.session.members?.find(member => member.id === message.sender)
  }
  return message.sender
}

const sessionRef = useTemplateRef<HTMLElement>('sessionRef')
const parsedQAMessages = computed(() => {
  if (typeof props.session.messages === 'string') {
    return parseQAMessage(props.session.messages)
  }
  return props.session.messages
})

// Match the chat background even at the rounded corners of the exported image.
function imageOptions(el: HTMLElement): Options {
  return { backgroundColor: getComputedStyle(el).backgroundColor, skipFonts: true }
}

const toast = useIosToast()
/**
 * copy image
 */
function copyImage() {
  const el = sessionRef.value
  if (!el) {
    return
  }
  toPng(el, imageOptions(el))
    .then((dataUrl: string) => {
      return copyImageToClipboard(dataUrl)
    })
    .then(() => {
      toast.add({
        severity: 'success',
        summary: '拷贝成功',
        detail: '已将图片拷贝到剪贴板',
        life: 3000,
      })
    })
    .catch(() => {
      toast.add({
        severity: 'error',
        summary: '拷贝失败',
        detail: '生成或复制图片时出错',
        life: 3000,
      })
    })
}

/**
 * copy text
 * @example
 * Q: Hello!
 * A: Hi!
 */
function copyText() {
  const el = sessionRef.value
  if (!el) {
    return
  }

  const qaText = convertMessagesToQAText(parsedQAMessages.value)
  copyChatText(qaText)
    .then(() => {
      toast.add({
        severity: 'success',
        summary: '拷贝成功',
        detail: '已将文本拷贝到剪贴板',
        life: 3000,
      })
    })
    .catch(() => {
      toast.add({
        severity: 'error',
        summary: '拷贝失败',
        detail: '复制文本时出错',
        life: 3000,
      })
    })
}

/**
 * copy content of a single message
 */
async function copyMessage(content: string) {
  try {
    await copyChatText(content)
    toast.add({
      severity: 'success',
      summary: '拷贝成功',
      detail: '已将这条消息拷贝到剪贴板',
      life: 2000,
    })
  }
  catch {
    toast.add({
      severity: 'error',
      summary: '拷贝失败',
      detail: '复制消息时出错',
      life: 3000,
    })
  }
}

function download() {
  const el = sessionRef.value
  if (!el) {
    return
  }
  toPng(el, imageOptions(el))
    .then((dataUrl: string) => {
      const a = document.createElement('a')
      a.href = dataUrl
      const filename = `${props.session.id || props.session.title || 'joker'}-chat-generator.png`
      a.download = filename
      a.click()

      toast.add({
        severity: 'success',
        summary: '下载成功',
        detail: '已下载图片',
        life: 3000,
      })
    })
    .catch(() => {
      toast.add({
        severity: 'error',
        summary: '下载失败',
        detail: '生成图片时出错',
        life: 3000,
      })
    })
}

const router = useRouter()
const uStore = useUserStore()
function custom() {
  const qaText = convertMessagesToQAText(parsedQAMessages.value)
  uStore.sessionText = qaText
  router.push({
    path: '/user',
  })
}
</script>

<template>
  <div ref="sessionRef" class="chat-session-ui">
    <div v-if="!parsedQAMessages.length" class="empty">
      <i class="i-ri-chat-3-line" />在对话内容中输入消息
    </div>
    <template v-for="(message, i) in parsedQAMessages" :key="message.id ?? i">
      <div v-if="getSender(message)?.type === 'system'" class="stamp">
        {{ message.content }}
      </div>
      <QqChatBubble
        v-else
        :sender="getSender(message)"
        :message="message"
        @copy="copyMessage"
      />
    </template>
  </div>
  <div v-if="showAction" class="chat-actions" :class="{ compact: actions.includes('custom') }">
    <CGButton v-if="actions.includes('copyImage')" title="复制图片" aria-label="复制图片" :disabled="!parsedQAMessages.length" @click="copyImage">
      <i class="i-ri-image-line" /><span>复制图片</span>
    </CGButton>
    <CGButton v-if="actions.includes('copyText')" title="复制文本" aria-label="复制文本" :disabled="!parsedQAMessages.length" @click="copyText">
      <i class="i-ri-file-text-line" /><span>复制文本</span>
    </CGButton>
    <CGButton v-if="actions.includes('download')" title="下载图片" aria-label="下载图片" :disabled="!parsedQAMessages.length" :class="{ primary: !actions.includes('custom') }" @click="download">
      <i class="i-ri-download-2-line" /><span>下载图片</span>
    </CGButton>
    <CGButton v-if="actions.includes('custom')" class="primary" @click="custom">
      <i class="i-ri-pencil-line" />编辑
    </CGButton>
  </div>
</template>

<style scoped>
.chat-session-ui {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background: var(--c-bg-chat);
  padding: 20px;
  border-radius: 13px;
  min-width: 0;
}
.stamp {
  color: var(--ios-secondary-label);
  font-size: 13px;
  text-align: center;
  overflow-wrap: anywhere;
}
.empty {
  margin: auto;
  display: grid;
  gap: 8px;
  justify-items: center;
  color: var(--ios-secondary-label);
  font-size: 14px;
}
.empty i {
  font-size: 32px;
}
.chat-actions {
  display: flex;
  gap: 10px;
}
.chat-actions button {
  flex: 1;
  padding-inline: 6px;
  min-width: 0;
}
.compact {
  gap: 6px;
}
.compact button {
  min-height: 39px;
}
.compact button:last-child {
  flex: 1.7;
}
.compact span {
  display: none;
}
@media (max-width: 460px) {
  .chat-actions {
    gap: 6px;
  }
  .chat-actions button {
    font-size: 13px;
    gap: 4px;
  }
  .chat-session-ui {
    padding: 14px;
  }
}
@media (max-width: 365px) {
  .chat-actions:not(.compact) i {
    display: none;
  }
}
</style>

<script setup lang="ts">
import type { ChatMember, ChatMessageItem } from '../../types'
import { fetchQQAvatar } from '~/api'
import { A_AVATAR_SYMBOL, Q_AVATAR_SYMBOL } from '../constants'

const props = defineProps<{
  sender?: ChatMember
  message: ChatMessageItem
}>()

const emit = defineEmits<{
  /**
   * click bubble to copy its content
   */
  copy: [content: string]
}>()

function onBubbleClick() {
  if (props.message.content)
    emit('copy', props.message.content)
}

const isUser = computed(() => {
  return props.sender?.type === 'user'
})

const senderAvatar = computedAsync(async () => {
  if (props.sender?.avatar) {
    return props.sender.avatar
  }
  else if (props.sender?.qq) {
    try {
      const base64 = await fetchQQAvatar(props.sender.qq)
      return typeof base64 === 'string' ? base64 : ''
    }
    catch {
      return ''
    }
  }
  else {
    return ''
  }
}, '')

const aAvatar = inject(A_AVATAR_SYMBOL)
const qAvatar = inject(Q_AVATAR_SYMBOL)
const injectedAvatar = computed(() => {
  return props.sender?.type === 'user' ? aAvatar?.value : qAvatar?.value
})

const iAvatar = computed(() => {
  return injectedAvatar.value || senderAvatar.value || (isUser.value ? '/avatars/puppy.webp' : '/avatars/kitten.webp')
})
</script>

<template>
  <div class="message" :class="{ mine: isUser }">
    <img :src="iAvatar" :alt="sender?.nickname || (isUser ? '我' : '对方')" class="avatar">
    <div class="body">
      <div v-if="sender?.nickname" class="qq-chat-nickname">
        {{ sender.nickname }}
      </div>
      <div class="line">
        <button
          type="button" class="qq-chat-bubble" :disabled="!message.content"
          :aria-label="message.content ? `复制消息：${message.content}` : undefined"
          @click="onBubbleClick"
        >
          {{ message.content || '\u00A0' }}
        </button>
        <i v-if="message.banned" class="i-ri-error-warning-line" role="img" aria-label="发送失败" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.message {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding-right: 13%;
}
.message.mine {
  flex-direction: row-reverse;
  padding-right: 0;
  padding-left: 13%;
}
.avatar {
  width: var(--avatar-size, 38px);
  height: var(--avatar-size, 38px);
  border-radius: 50%;
  object-fit: cover;
}
.body {
  min-width: 0;
  overflow-wrap: anywhere;
}
.qq-chat-nickname {
  color: var(--ios-secondary-label);
  font-size: 12px;
  margin-bottom: 4px;
}
.mine .qq-chat-nickname {
  text-align: right;
}
.line {
  display: flex;
  align-items: center;
  gap: 8px;
}
.mine .line {
  flex-direction: row-reverse;
}
.line i {
  flex: none;
  font-size: 20px;
  color: var(--ios-red);
}
.qq-chat-bubble {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
  border-radius: 12px;
  border: 1px solid var(--cg-line);
  padding: 8px 13px;
  font-size: var(--bubble-size, 15px);
  text-align: left;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: var(--ios-card-bg);
  user-select: text;
}
.qq-chat-bubble:enabled:active {
  opacity: 0.7;
}
.mine .qq-chat-bubble {
  background: var(--cg-bubble);
  border-color: transparent;
  color: var(--ylf-c-text-on-accent);
}
</style>

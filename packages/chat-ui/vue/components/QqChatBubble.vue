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
  return injectedAvatar.value || senderAvatar.value
})
</script>

<template>
  <div
    class="flex-reverse flex gap-2"
    :class="{
      'justify-start flex-row-reverse': isUser,
    }"
  >
    <div
      class="size-9 rounded-full"
      :class="{
        'bg-blue': isUser,
        'bg-pink': !isUser,
      }"
    >
      <Transition mode="out-in">
        <img
          v-if="iAvatar"
          :src="iAvatar"
          :alt="sender?.nickname || '头像'"
          class="size-9 rounded-full object-cover object-center"
        >
      </Transition>
    </div>

    <div
      class="flex flex-1 flex-col items-start gap-1"
      :class="{
        'items-end': isUser,
      }"
    >
      <div v-if="sender?.nickname" class="qq-chat-nickname text-xs text-#808080">
        {{ sender?.nickname }}
      </div>
      <div
        class="flex items-center gap-2"
        :class="{
          'flex-row-reverse': !isUser,
        }"
      >
        <div
          v-if="message.banned"
          class="i-ri-error-warning-fill text-base text-#f74c30"
        />
        <button
          type="button"
          :disabled="!message.content"
          :aria-label="message.content ? `复制消息：${message.content}` : undefined"
          class="qq-chat-bubble flex-1 select-text rounded-lg p-2 transition enabled:cursor-pointer enabled:active:op-70"
          text="sm left"
          dark="bg-#262626 text-white"
          :class="{
            'bg-#4397f7 text-white': isUser,
            'bg-white text-black': !isUser,
          }"
          @click="onBubbleClick"
        >
          <span v-if="message.content">
            {{ message.content }}
          </span>
          <span v-else>
            &nbsp;
          </span>
        </button>
      </div>
    </div>

    <!-- reset space placeholder -->
    <div class="size-9" />
  </div>
</template>

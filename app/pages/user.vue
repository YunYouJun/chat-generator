<script setup lang="ts">
import { parseQAMessage } from '~~/packages/datasets/utils'

const user = useUserStore()
const session = computed(() => ({ title: '聊天记录', messages: parseQAMessage(user.sessionText) }))
const messageCount = computed(() => session.value.messages.filter(({ sender }) => typeof sender === 'string' || sender?.type !== 'system').length)
const friend = computed(() => user.isAvatarExchanged ? '/avatars/puppy.webp' : '/avatars/kitten.webp')
const me = computed(() => user.isAvatarExchanged ? '/avatars/kitten.webp' : '/avatars/puppy.webp')
</script>

<template>
  <div class="cg-page">
    <div class="cg-heading">
      <h1>编辑对话</h1>
      <button class="cg-text-btn" title="仅分享 QQ 头像链接，不包含聊天内容" @click="user.copyLink">
        <i class="i-ri-link" />分享头像
      </button>
    </div>
    <div class="workspace">
      <section class="cg-panel editor">
        <h2 class="cg-title">
          <i class="i-ri-user-line" />对话头像
        </h2>
        <div class="people">
          <CGAvatarInput v-model:qq="user.she.qq" v-model:avatar="user.she.avatar" nickname="对方" :fallback="friend" />
          <button class="swap cg-btn" title="交换头像" aria-label="交换头像" @click="user.exchangeAvatar">
            <i class="i-ri-arrow-left-right-line" />
          </button>
          <CGAvatarInput v-model:qq="user.me.qq" v-model:avatar="user.me.avatar" nickname="我" :fallback="me" />
        </div>
        <div class="cg-row">
          <label class="cg-title" for="chat-text"><i class="i-ri-message-3-line" />对话内容</label>
          <div class="tools">
            <button class="cg-text-btn" @click="user.exchangeMessage">
              <i class="i-ri-arrow-left-right-line" />交换发言
            </button>
            <button class="cg-text-btn" @click="user.sessionText = rawSessionText">
              <i class="i-ri-restart-line" />重置
            </button>
          </div>
        </div>
        <textarea id="chat-text" v-model="user.sessionText" aria-describedby="syntax" placeholder="输入对话内容" spellcheck="false" />
        <div id="syntax">
          <span v-for="(label, key) in { 'Q': '对方', 'A': '我', 'T': '时间', '!': '发送失败' }" :key="key">
            <kbd>{{ key }}</kbd>{{ label }}
          </span>
        </div>
      </section>
      <section class="cg-panel preview">
        <div class="cg-row">
          <h2 class="cg-title">
            <i class="i-ri-eye-line" />实时预览
          </h2>
          <span>{{ messageCount }} 条消息</span>
        </div>
        <ChatSessionUI
          :session="session"
          show-action
          :q-avatar="user.she.avatar || friend"
          :a-avatar="user.me.avatar || me"
          :actions="['copyImage', 'copyText', 'download']"
        />
      </section>
    </div>
  </div>
</template>

<style scoped>
.workspace {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--cg-gap);
  align-items: start;
}
.editor,
.preview {
  display: flex;
  flex-direction: column;
  padding: var(--cg-panel-pad);
  min-height: 510px;
}
.people {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 34px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
  padding-block: 22px 30px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--cg-line);
}
.swap {
  min-height: 34px;
  color: var(--ios-blue);
  padding: 0;
  border-radius: 8px;
}
.tools,
#syntax,
#syntax span {
  display: flex;
  align-items: center;
}
.tools {
  gap: 21px;
}
textarea {
  width: 100%;
  flex: 1 1 176px;
  margin-top: 12px;
  padding: 14px 16px;
  color: var(--ios-label);
  background: var(--cg-soft);
  border-radius: 12px;
  border: 1px solid var(--cg-border);
  font-size: 16px;
  line-height: 1.55;
  resize: vertical;
  min-height: 150px;
}
textarea:focus {
  border-color: var(--ios-blue);
  outline: 3px solid var(--cg-accent-soft);
}
#syntax {
  flex-wrap: wrap;
  margin-top: 18px;
  gap: 10px clamp(12px, 2.5vw, 32px);
  font-size: 13px;
  color: var(--ios-secondary-label);
}
#syntax span {
  gap: 6px;
}
kbd {
  min-width: 25px;
  border-radius: 5px;
  text-align: center;
  font: inherit;
  font-weight: 650;
  color: var(--ios-blue);
  background: var(--cg-accent-soft);
  padding-block: 2px;
}
.preview {
  gap: 19px;
}
.preview .cg-title i {
  color: var(--ios-blue);
}
.preview .cg-row span {
  font-size: 14px;
  color: var(--ios-secondary-label);
}
.preview :deep(.chat-session-ui) {
  flex: 1;
  padding-block: 32px;
  gap: 24px;
}
@media (min-width: 901px) {
  .preview {
    --avatar-size: 46px;
    --bubble-size: 17px;
  }
  .editor {
    position: sticky;
    top: 20px;
  }
}
@media (max-width: 900px) {
  .workspace {
    grid-template-columns: minmax(0, 1fr);
  }
  .editor,
  .preview {
    min-height: auto;
  }
  .people {
    gap: 8px;
    padding-block: 14px 17px;
    margin-bottom: 10px;
  }
  .tools {
    gap: 12px;
  }
  textarea {
    flex-basis: 135px;
    min-height: 124px;
    padding: 10px 12px;
    margin-top: 7px;
  }
  #syntax {
    font-size: 12px;
    margin-top: 12px;
  }
  #syntax span {
    gap: 3px;
  }
  kbd {
    min-width: 18px;
  }
  .preview {
    gap: 12px;
  }
  .preview :deep(.chat-session-ui) {
    padding-block: 18px;
    gap: 16px;
  }
}
@media (max-width: 370px) {
  .people {
    margin-inline: -5px;
    grid-template-columns: minmax(0, 1fr) 30px minmax(0, 1fr);
  }
  .tools {
    gap: 10px;
  }
  .tools i {
    display: none;
  }
}
</style>

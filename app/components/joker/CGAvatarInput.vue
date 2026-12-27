<script setup lang="ts">
import { fetchQQAvatar } from '~/api'

defineProps<{ nickname: string, fallback: string }>()
const qq = defineModel<number>('qq')
const avatar = defineModel<string>('avatar')
const users = useUserStore()
const toast = useIosToast()
const input = useTemplateRef<HTMLInputElement>('upload')
const digits = shallowRef('')
const pending = shallowRef(false)
const historyOpen = shallowRef(false)
let revision = 0

watch(qq, (value) => {
  digits.value = value ? String(value) : ''
  revision++
  pending.value = false
}, { immediate: true, flush: 'sync' })

async function loadAvatar() {
  const value = digits.value.trim()
  if (!/^[1-9]\d{4,11}$/.test(value)) {
    toast.add({ severity: 'error', summary: '请输入正确的 QQ 号' })
    return
  }
  const request = ++revision
  pending.value = true
  historyOpen.value = false
  const number = Number(value)
  const image = await fetchQQAvatar(number)
  if (revision !== request)
    return
  pending.value = false
  if (typeof image !== 'string' || !image.startsWith('data:image/')) {
    toast.add({ severity: 'error', summary: '头像获取失败', detail: '请检查 QQ 号或点击头像上传图片' })
    return
  }
  qq.value = number
  avatar.value = image
  users.addUser({ qq: number, avatar: image })
}

function selectQQ(value?: number) {
  if (value) {
    digits.value = String(value)
    loadAvatar()
  }
}

function uploadImage(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file)
    return
  target.value = ''
  const request = ++revision
  pending.value = false
  const reader = new FileReader()
  const fail = () => toast.add({ severity: 'error', summary: '无法读取头像，请选择图片文件' })
  reader.onerror = fail
  reader.onload = async () => {
    const image = new Image()
    image.src = String(reader.result)
    try {
      await image.decode()
      if (request !== revision)
        return
      // Bound the stored data URL, including when a phone uploads a full-size photo.
      const canvas = document.createElement('canvas')
      const size = Math.min(image.naturalWidth, image.naturalHeight)
      canvas.width = canvas.height = Math.min(320, size)
      canvas.getContext('2d')!.drawImage(image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) / 2, size, size, 0, 0, canvas.width, canvas.height)
      avatar.value = canvas.toDataURL('image/png')
      digits.value = ''
      qq.value = 0
    }
    catch { fail() }
  }
  reader.readAsDataURL(file)
}

function leave(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null))
    historyOpen.value = false
}

onMounted(() => {
  if (qq.value)
    loadAvatar()
})
</script>

<template>
  <div class="person" @focusout="leave" @keydown.esc="historyOpen = false">
    <button class="photo" :aria-label="`上传${nickname}的头像`" title="上传头像" @click="input?.click()">
      <img :src="avatar || fallback" :alt="nickname">
      <i class="i-ri-camera-line" aria-hidden="true" />
    </button>
    <input ref="upload" type="file" hidden accept="image/*" @change="uploadImage">
    <div class="account">
      <strong>{{ nickname }}</strong>
      <form class="qq-field" @submit.prevent="loadAvatar">
        <input
          v-model="digits" inputmode="numeric" maxlength="12" placeholder="QQ 号" :aria-label="`${nickname}的 QQ 号`"
          @focus="historyOpen = true" @input="revision++; pending = false"
        >
        <button :disabled="pending" :aria-label="`获取${nickname}的 QQ 头像`">
          {{ pending ? '获取中' : '获取' }}
        </button>
      </form>
      <div v-if="historyOpen && users.previousUsers.length" class="history cg-panel">
        <div v-for="user in users.previousUsers" :key="user.qq">
          <button class="recent" @click="selectQQ(user.qq)">
            <img v-if="user.avatar" :src="user.avatar" alt="" width="22" height="22">{{ user.qq }}
          </button>
          <button :aria-label="`移除历史记录 ${user.qq}`" @click="users.removeUser(user)">
            <i class="i-ri-close-line" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.person {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  position: relative;
}
.photo {
  position: relative;
  flex: none;
  width: 62px;
  border-radius: 50%;
  overflow: hidden;
}
.photo img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}
.photo i {
  position: absolute;
  inset: 0;
  margin: auto;
  color: white;
  font-size: 22px;
  opacity: 0;
}
.photo:focus-visible i,
.photo:hover i {
  opacity: 1;
}
.photo:focus-visible img,
.photo:hover img {
  filter: brightness(0.55);
}
.account {
  flex: 1;
  min-width: 0;
}
.account strong {
  font-weight: 650;
  display: block;
  margin-bottom: 6px;
}
.qq-field {
  display: flex;
  align-items: center;
  border: 1px solid var(--cg-border);
  border-radius: 9px;
  background: var(--ios-card-bg);
  font-size: 14px;
}
.qq-field:focus-within {
  border-color: var(--ios-blue);
  box-shadow: 0 0 0 3px var(--cg-accent-soft);
}
.qq-field input {
  min-width: 0;
  flex: 1;
  background: transparent;
  padding-left: 9px;
  outline: none;
}
.qq-field input::placeholder {
  color: var(--ios-tertiary-label);
}
.qq-field button {
  color: var(--ios-blue);
  font-size: 13px;
  font-weight: 600;
  height: 35px;
  padding-inline: 9px;
}
.history {
  position: absolute;
  z-index: 8;
  top: 100%;
  width: max(100%, 165px);
  margin-top: 5px;
  max-height: 190px;
  overflow-y: auto;
  padding: 4px;
  box-shadow: 0 8px 24px #14254620;
}
.person:first-child .history {
  left: 0;
}
.person:last-child .history {
  right: 0;
}
.history > div,
.history button {
  display: flex;
  align-items: center;
  gap: 6px;
}
.history button {
  padding: 9px 6px;
  font-size: 13px;
}
.history img {
  border-radius: 50%;
}
.history > div:hover {
  background: var(--cg-soft);
}
.recent {
  flex: 1;
}
@media (max-width: 1050px) {
  .person {
    flex-direction: column;
    gap: 6px;
  }
  .account {
    width: 100%;
    text-align: center;
  }
  .photo {
    width: 50px;
  }
  .account strong {
    font-size: 13px;
  }
  .qq-field input {
    font-size: 16px;
  }
  .qq-field input::placeholder {
    font-size: 13px;
  }
}
@media (max-width: 440px) {
  .qq-field button {
    padding-inline: 5px;
    font-size: 12px;
  }
  .qq-field input {
    padding-left: 6px;
  }
}
</style>

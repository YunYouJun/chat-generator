import { useStorage } from '@vueuse/core'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { useRoute } from 'vue-router'
import { copyChatText } from '~/utils/clipboard'

export interface UserInfo {
  /**
   * QQ 号
   */
  qq?: number
  /**
   * 自定义头像
   */
  avatar?: string
}

export const rawSessionTextArr = [
  'A: Hello?',
  'Q: World!',
  'T: 2025.2.14 5:20',
  'A!: Hello?',
]
export const rawSessionText = rawSessionTextArr.join('\n')

export const useUserStore = defineStore('user', () => {
  const route = useRoute()
  const meQQ = Number.parseInt((route.query.meQQ as string) ?? '')
  const sheQQ = Number.parseInt((route.query.sheQQ as string) ?? '')

  // 历史设置过的 QQ
  const previousUsers = useStorage<UserInfo[]>('previous-qq', [])

  /**
   * 我
   */
  const me = useStorage<UserInfo>('cg:user:me', {
    qq: 0,
  })
  /**
   * 她/他
   */
  const she = useStorage<UserInfo>('cg:user:she', {
    qq: 0,
  })

  const sessionText = useStorage('cg:user:sessionText', rawSessionText)

  // init
  if (meQQ)
    me.value.qq = meQQ
  if (sheQQ)
    she.value.qq = sheQQ

  function addUser(user: UserInfo) {
    const pUser = previousUsers.value.find(u => u.qq === user.qq)
    if (pUser) {
      pUser.avatar = user.avatar
    }
    else {
      previousUsers.value.push(user)
    }
  }

  function removeUser(user: UserInfo) {
    previousUsers.value = previousUsers.value.filter(u => u.qq !== user.qq)
  }

  const isAvatarExchanged = ref(false)
  /**
   * 立场交换
   */
  function exchangeAvatar() {
    const rawShe = { ...she.value }
    she.value.qq = me.value.qq
    she.value.avatar = me.value.avatar
    me.value.qq = rawShe.qq
    me.value.avatar = rawShe.avatar

    isAvatarExchanged.value = !isAvatarExchanged.value
  }

  const isMessageExchanged = ref(false)
  function exchangeMessage() {
    /**
     * 消息位移
     */
    sessionText.value = sessionText.value.replace(/^[AQ](?=[(!:])/gm, from => from === 'A' ? 'Q' : 'A')

    isMessageExchanged.value = !isMessageExchanged.value
  }

  const toast = useIosToast()
  /**
   * 复制链接
   */
  async function copyLink() {
    const url = new URL('/user', window.location.origin)
    url.searchParams.set('meQQ', me.value.qq?.toString() || '')
    url.searchParams.set('sheQQ', she.value.qq?.toString() || '')
    try {
      await copyChatText(url.toString())
      toast.add({
        severity: 'success',
        summary: '复制成功',
        detail: '链接只包含 QQ 号，不含上传图片和对话',
        life: 3000,
      })
    }
    catch {
      toast.add({ severity: 'error', summary: '复制头像链接失败' })
    }
  }

  return {
    me,
    she,
    sessionText,
    previousUsers,
    addUser,
    removeUser,

    exchangeAvatar,
    isAvatarExchanged,

    exchangeMessage,
    isMessageExchanged,

    copyLink,
  }
})

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))

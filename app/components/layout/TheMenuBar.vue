<script setup lang="ts">
import CloudNavigationBar from '~~/packages/cloud-navigation/CloudNavigationBar.vue'
import { chatNavigation } from '~/config/navigation'

const color = useColorMode()
const { openGuide, closeGuide, showGuide, hasSeenGuide } = useGuide()
const config = computed(() => chatNavigation(color.value === 'dark', color.preference))

function runAction(id: string) {
  if (id === 'help')
    openGuide()
  else if (id === 'appearance')
    color.preference = color.value === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <CloudNavigationBar
    :config="config" logo="/favicon.svg" :unread="hasSeenGuide ? undefined : 'help'"
    @action="runAction" @navigate="showGuide && closeGuide()"
  />
</template>

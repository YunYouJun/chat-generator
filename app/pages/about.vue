<script setup lang="ts">
const { data: about, refresh, status } = await useAsyncData('about', () => queryCollection('content').path('/about').first())

useSeoMeta({
  title: () => about.value?.title || '关于项目',
  description: () => about.value?.description,
})

const body = computed(() => about.value?.body)
const { tocItems, activeId, scrollTo } = useContentToc(body)
const expanded = shallowRef(true)
</script>

<template>
  <div class="cg-page">
    <div class="about-layout">
      <nav v-if="tocItems.length" class="cg-panel article-toc" aria-label="文章目录">
        <button
          class="contents-heading" type="button"
          :aria-expanded="expanded" aria-controls="contents-links"
          @click="expanded = !expanded"
        >
          <i class="i-ri-list-unordered" aria-hidden="true" />
          目录
          <i class="i-ri-arrow-down-s-line" aria-hidden="true" />
        </button>
        <div v-show="expanded" id="contents-links" class="contents-links">
          <button
            v-for="item in tocItems"
            :key="item.id"
            type="button"
            :aria-current="activeId === item.id ? 'location' : undefined"
            @click="scrollTo(item.id)"
          >
            {{ item.text }}
          </button>
        </div>
      </nav>

      <article class="cg-panel article">
        <ContentRenderer v-if="about" class="ios-markdown" :value="about" />
        <div v-else class="empty" role="status">
          <h1>关于项目</h1>
          <p v-if="status === 'pending'">
            正在加载文章…
          </p>
          <template v-else>
            <p>暂时无法加载文章。</p>
            <button type="button" class="cg-btn" @click="refresh()">
              重新加载
            </button>
          </template>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.about-layout {
  display: grid;
  grid-template-columns: minmax(176px, 1fr) minmax(0, 3.5fr);
  align-items: start;
  gap: var(--cg-gap);
  text-align: left;
}
.article-toc {
  position: sticky;
  top: 24px;
  padding: 12px;
}
.contents-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  font-size: 17px;
  font-weight: 700;
}
.contents-heading i {
  font-size: 20px;
}
.contents-heading i:last-child {
  margin-left: auto;
  color: var(--ios-secondary-label);
}
.contents-heading[aria-expanded='true'] i:last-child {
  transform: rotate(180deg);
}
.contents-links {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}
.contents-links button {
  padding: 10px 12px;
  text-align: left;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 500;
}
.contents-links button:hover {
  background: var(--cg-soft);
}
.contents-links [aria-current] {
  color: var(--ios-blue);
  background: var(--cg-accent-soft);
}
.article {
  grid-column: -2 / -1;
  padding: clamp(18px, 3.6vw, 40px);
}
.empty {
  display: grid;
  justify-items: center;
  gap: 16px;
}
@media (max-width: 760px) {
  .about-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .article-toc {
    position: static;
    padding: 8px 12px;
  }
  .contents-links {
    flex-flow: row wrap;
    margin-top: 0;
  }
}
</style>

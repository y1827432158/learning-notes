<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

type CategoryKey = 'all' | 'embedded'

interface TabItem {
  key: CategoryKey
  label: string
}

interface ChapterLink {
  title: string
  subtitle: string
  href: string
}

const tabs: TabItem[] = [
  { key: 'all', label: '全部' },
  { key: 'embedded', label: '嵌入式开发' }
]

const activeTab = ref<CategoryKey>('all')
const tablistRef = ref<HTMLElement | null>(null)
const tabRefs = ref<(HTMLButtonElement | null)[]>([])
const indicatorLeft = ref(0)
const indicatorWidth = ref(0)
const indicatorReady = ref(false)

const mainNoteHref = withBase('/embedded/hardware-circuit-basics')
const exercisesHref = withBase('/embedded/hardware-circuit-exercises')

const chapters: ChapterLink[] = [
  {
    title: '电学基础',
    subtitle: '电压、电流、电阻与欧姆定律',
    href: withBase('/embedded/hardware-circuit-basics#basics')
  },
  {
    title: '常见电子元器件',
    subtitle: '电阻、电容、电感与选型要点',
    href: withBase('/embedded/hardware-circuit-basics#components')
  },
  {
    title: '模拟电路和半导体元器件',
    subtitle: '二极管、三极管与 MOSFET',
    href: withBase('/embedded/hardware-circuit-basics#semiconductors')
  },
  {
    title: '典型用例',
    subtitle: '分压、去耦、驱动与保护电路',
    href: withBase('/embedded/hardware-circuit-basics#applications')
  }
]

const exerciseSets: ChapterLink[] = [
  {
    title: '习题一：电学基础与无源器件',
    subtitle: '15 题 · 物理量、定律、阻容识读与节点电压',
    href: withBase('/embedded/hardware-circuit-exercises#set-1')
  },
  {
    title: '习题二：半导体器件与电路计算',
    subtitle: '10 题 · 二极管、三极管、MOSFET 与符号识别',
    href: withBase('/embedded/hardware-circuit-exercises#set-2')
  }
]

const upcomingTopics = [
  'C 语言指针与内存模型',
  'STM32 外设驱动',
  'FreeRTOS 任务调度'
]

const showUpcoming = computed(() => activeTab.value === 'all')

function setTabRef(el: HTMLButtonElement | null, index: number) {
  tabRefs.value[index] = el
}

function updateIndicator() {
  const index = tabs.findIndex((t) => t.key === activeTab.value)
  const target = tabRefs.value[index]
  if (!target) return
  indicatorLeft.value = target.offsetLeft
  indicatorWidth.value = target.offsetWidth
  indicatorReady.value = true
}

function selectTab(key: CategoryKey) {
  activeTab.value = key
}

function handleTabKeydown(event: KeyboardEvent, index: number) {
  let nextIndex = index
  if (event.key === 'ArrowRight') {
    nextIndex = (index + 1) % tabs.length
  } else if (event.key === 'ArrowLeft') {
    nextIndex = (index - 1 + tabs.length) % tabs.length
  } else if (event.key === 'Home') {
    nextIndex = 0
  } else if (event.key === 'End') {
    nextIndex = tabs.length - 1
  } else {
    return
  }
  event.preventDefault()
  activeTab.value = tabs[nextIndex].key
  nextTick(() => {
    tabRefs.value[nextIndex]?.focus()
  })
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  nextTick(() => {
    updateIndicator()
  })
  if (typeof ResizeObserver !== 'undefined' && tablistRef.value) {
    resizeObserver = new ResizeObserver(() => {
      updateIndicator()
    })
    resizeObserver.observe(tablistRef.value)
  }
  window.addEventListener('resize', updateIndicator, { passive: true })
})

onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  window.removeEventListener('resize', updateIndicator)
})

watch(activeTab, () => {
  nextTick(() => {
    updateIndicator()
  })
})
</script>

<template>
  <section class="home-workspace" aria-label="学习工作台">
    <header class="workspace-header">
      <h1 class="workspace-title">个人学习笔记</h1>
      <p class="workspace-subtitle">
        体系化沉淀嵌入式硬件与计算机底层知识，保持专注、结构化与可查。
      </p>
    </header>

    <div
      ref="tablistRef"
      class="category-tablist"
      role="tablist"
      aria-label="学科分类筛选"
    >
      <button
        v-for="(tab, index) in tabs"
        :key="tab.key"
        :id="`tab-${tab.key}`"
        :ref="(el) => setTabRef(el as HTMLButtonElement | null, index)"
        type="button"
        role="tab"
        class="category-tab"
        :class="{ 'is-active': activeTab === tab.key }"
        :aria-selected="activeTab === tab.key"
        :tabindex="activeTab === tab.key ? 0 : -1"
        aria-controls="workspace-panel"
        @click="selectTab(tab.key)"
        @keydown="handleTabKeydown($event, index)"
      >
        {{ tab.label }}
      </button>
      <span
        v-if="indicatorReady"
        class="category-indicator"
        aria-hidden="true"
        :style="{
          width: `${indicatorWidth}px`,
          transform: `translateX(${indicatorLeft}px)`
        }"
      />
    </div>

    <div
      id="workspace-panel"
      role="tabpanel"
      :aria-labelledby="`tab-${activeTab}`"
      class="workspace-panel"
    >
      <article class="note-card">
        <div class="note-card-top">
          <div class="note-card-meta">嵌入式开发</div>
          <h2 class="note-card-title">硬件电路基础</h2>
          <p class="note-card-summary">
            从电学基本物理量、无源器件特性到二极管与 MOSFET 开关电路，构建单片机与嵌入式硬件分析所需的底层直觉。
          </p>
          <a :href="mainNoteHref" class="note-primary-link">
            <span>开始阅读</span>
            <span class="arrow-glyph" aria-hidden="true">→</span>
          </a>
        </div>

        <div class="note-card-divider" />

        <div class="chapter-grid" role="list" aria-label="章节快捷入口">
          <a
            v-for="chapter in chapters"
            :key="chapter.href"
            :href="chapter.href"
            class="chapter-item"
            role="listitem"
          >
            <div class="chapter-text">
              <span class="chapter-title">{{ chapter.title }}</span>
              <span class="chapter-subtitle">{{ chapter.subtitle }}</span>
            </div>
            <span class="chapter-arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </article>

      <article class="note-card">
        <div class="note-card-top">
          <div class="note-card-meta">配套自测 · 25 题</div>
          <h2 class="note-card-title">硬件电路基础习题集</h2>
          <p class="note-card-summary">
            覆盖电学基础、无源器件识读、节点电压与半导体导通特性，支持隐藏答案自测与本地掌握进度打卡。
          </p>
          <a :href="exercisesHref" class="note-primary-link">
            <span>开始刷题</span>
            <span class="arrow-glyph" aria-hidden="true">→</span>
          </a>
        </div>

        <div class="note-card-divider" />

        <div class="chapter-grid" role="list" aria-label="习题分组入口">
          <a
            v-for="item in exerciseSets"
            :key="item.href"
            :href="item.href"
            class="chapter-item"
            role="listitem"
          >
            <div class="chapter-text">
              <span class="chapter-title">{{ item.title }}</span>
              <span class="chapter-subtitle">{{ item.subtitle }}</span>
            </div>
            <span class="chapter-arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </article>

      <div v-if="showUpcoming" class="upcoming-section">
        <span class="upcoming-label">后续计划</span>
        <span class="upcoming-list">{{ upcomingTopics.join(' / ') }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-workspace {
  box-sizing: border-box;
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: 36px 24px 56px;
}

.workspace-header {
  margin-bottom: 32px;
}

.workspace-title {
  margin: 0 0 10px;
  font-size: clamp(1.75rem, 3vw, 2.25rem);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.025em;
  color: var(--vp-c-text-1);
}

.workspace-subtitle {
  margin: 0;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--vp-c-text-2);
  max-width: 56ch;
}

.category-tablist {
  position: relative;
  display: flex;
  align-items: center;
  gap: 24px;
  border-bottom: 1px solid var(--vp-c-divider);
  margin-bottom: 24px;
}

.category-tab {
  position: relative;
  padding: 10px 2px 12px;
  border: none;
  background: transparent;
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
  cursor: pointer;
  white-space: nowrap;
  transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.category-tab:hover {
  color: var(--vp-c-text-1);
}

.category-tab.is-active {
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.category-tab:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
  border-radius: 4px;
}

.category-indicator {
  position: absolute;
  left: 0;
  bottom: -1px;
  height: 2px;
  background-color: var(--vp-c-brand-1);
  border-radius: 2px;
  pointer-events: none;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    width 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.workspace-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.note-card {
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  overflow: hidden;
}

.note-card-top {
  padding: 24px 24px 20px;
}

.note-card-meta {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  margin-bottom: 8px;
  letter-spacing: 0.01em;
}

.note-card-title {
  margin: 0 0 10px;
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--vp-c-text-1);
  border-top: none;
  padding-top: 0;
}

.note-card-summary {
  margin: 0 0 18px;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.note-primary-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.note-primary-link .arrow-glyph {
  display: inline-block;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.note-primary-link:hover {
  color: var(--vp-c-brand-2);
}

.note-primary-link:hover .arrow-glyph {
  transform: translateX(4px);
}

.note-primary-link:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 4px;
  border-radius: 4px;
}

.note-card-divider {
  height: 1px;
  width: 100%;
  background-color: var(--vp-c-divider);
}

.chapter-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.chapter-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 24px;
  min-width: 0;
  text-decoration: none;
  background-color: transparent;
  border-bottom: 1px solid var(--vp-c-divider);
  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.chapter-item:nth-child(odd) {
  border-right: 1px solid var(--vp-c-divider);
}

.chapter-item:nth-last-child(-n + 2) {
  border-bottom: none;
}

.chapter-item:hover {
  background-color: var(--surface-hover);
}

.chapter-item:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.chapter-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.chapter-title {
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.45;
  color: var(--vp-c-text-1);
  transition: color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.chapter-subtitle {
  font-size: 0.8125rem;
  line-height: 1.45;
  color: var(--vp-c-text-3);
}

.chapter-arrow {
  flex-shrink: 0;
  font-size: 0.95rem;
  color: var(--vp-c-text-3);
  transition:
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.chapter-item:hover .chapter-title,
.chapter-item:hover .chapter-arrow {
  color: var(--vp-c-brand-1);
}

.chapter-item:hover .chapter-arrow {
  transform: translateX(4px);
}

.upcoming-section {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px 14px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--vp-c-text-3);
}

.upcoming-label {
  font-weight: 600;
  color: var(--vp-c-text-2);
  flex-shrink: 0;
}

.upcoming-list {
  color: var(--vp-c-text-3);
  word-break: break-word;
}

@media (max-width: 640px) {
  .home-workspace {
    padding: 32px 16px 56px;
  }

  .workspace-header {
    margin-bottom: 24px;
  }

  .note-card-top {
    padding: 20px 18px 18px;
  }

  .chapter-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .chapter-item {
    padding: 14px 18px;
  }

  .chapter-item:nth-child(odd) {
    border-right: none;
  }

  .chapter-item:nth-last-child(-n + 2) {
    border-bottom: 1px solid var(--vp-c-divider);
  }

  .chapter-item:last-child {
    border-bottom: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .category-tab,
  .category-indicator,
  .note-primary-link,
  .note-primary-link .arrow-glyph,
  .chapter-item,
  .chapter-title,
  .chapter-arrow {
    transition-duration: 0.01ms;
  }
}
</style>

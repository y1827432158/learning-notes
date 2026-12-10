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

interface ReadingProgress {
  title: string
  href: string
}

interface CourseModule {
  id: string
  meta: string
  title: string
  summary: string
  noteHref: string
  exerciseHref: string
  exerciseStorageKey: string
  exerciseTotal: number
  chapters: ChapterLink[]
}

const READING_STORAGE_KEY = 'learning-notes-reading-v1'

const courses: CourseModule[] = [
  {
    id: 'hardware-basics',
    meta: '嵌入式开发 · 第 1 篇',
    title: '硬件电路基础',
    summary:
      '从电学基本物理量、无源器件特性到二极管与 MOSFET 开关电路，构建单片机与嵌入式硬件分析所需的底层直觉。',
    noteHref: withBase('/embedded/hardware-circuit-basics'),
    exerciseHref: withBase('/embedded/hardware-circuit-exercises'),
    exerciseStorageKey: 'hardware-circuit-exercises-v1',
    exerciseTotal: 25,
    chapters: [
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
  },
  {
    id: 'computer-from-scratch',
    meta: '嵌入式开发 · 第 2 篇',
    title: '从零搭建计算机',
    summary:
      '从二进制、逻辑门、加法器与寄存器出发，亲手搭建 8 位 ALU、指令集控制器与带 GPIO 的简易单片机，打通软硬件底层衔接。',
    noteHref: withBase('/embedded/computer-from-scratch'),
    exerciseHref: withBase('/embedded/computer-from-scratch-exercises'),
    exerciseStorageKey: 'computer-from-scratch-exercises-v1',
    exerciseTotal: 10,
    chapters: [
      {
        title: '数字电路基础',
        subtitle: '二进制、逻辑门、加法器与触发器',
        href: withBase('/embedded/computer-from-scratch#digital-basics')
      },
      {
        title: '计算机组成原理',
        subtitle: '冯·诺依曼模型、三大总线与机器周期',
        href: withBase('/embedded/computer-from-scratch#computer-org')
      },
      {
        title: '设计简单单片机',
        subtitle: '8 位 ALU、指令集、CU 与 GPIO 流水灯',
        href: withBase('/embedded/computer-from-scratch#simple-mcu')
      },
      {
        title: '常用数字芯片',
        subtitle: '74 系列逻辑门、74HC245N、74HC138 与 DS1302',
        href: withBase('/embedded/computer-from-scratch#digital-chips')
      }
    ]
  }
]

const categories: TabItem[] = [
  { key: 'embedded', label: '嵌入式开发' }
]

const showCategoryFilter = computed(() => categories.length > 1)

const tabs = computed<TabItem[]>(() =>
  showCategoryFilter.value
    ? [{ key: 'all', label: '全部' }, ...categories]
    : categories
)

const activeTab = ref<CategoryKey>(showCategoryFilter.value ? 'all' : categories[0].key)
const tablistRef = ref<HTMLElement | null>(null)
const tabRefs = ref<(HTMLButtonElement | null)[]>([])
const indicatorLeft = ref(0)
const indicatorWidth = ref(0)
const indicatorReady = ref(false)

const lastRead = ref<ReadingProgress | null>(null)
const masteredByCourse = ref<Record<string, number>>({})

const totalExercises = computed(() =>
  courses.reduce((sum, item) => sum + item.exerciseTotal, 0)
)
const totalMastered = computed(() =>
  courses.reduce((sum, item) => sum + (masteredByCourse.value[item.id] ?? 0), 0)
)
const totalUnmastered = computed(() => Math.max(0, totalExercises.value - totalMastered.value))
const hasExerciseProgress = computed(() => totalMastered.value > 0)
const hasResumeItems = computed(() => Boolean(lastRead.value || hasExerciseProgress.value))

const resumeExerciseHref = computed(() => {
  const nextCourse = courses.find(
    (item) => (masteredByCourse.value[item.id] ?? 0) < item.exerciseTotal
  )
  return (nextCourse ?? courses[0]).exerciseHref
})

const exerciseResumeText = computed(() => {
  if (totalUnmastered.value > 0) {
    return `继续练习：还有 ${totalUnmastered.value} 题未掌握`
  }
  return `继续练习：${totalExercises.value} 题已全部掌握`
})

const exerciseSets: ChapterLink[] = [
  {
    title: '硬件电路基础 · 习题一',
    subtitle: '15 题 · 电学基础、阻容识读与节点电压',
    href: withBase('/embedded/hardware-circuit-exercises#set-1')
  },
  {
    title: '硬件电路基础 · 习题二',
    subtitle: '10 题 · 二极管、三极管、MOSFET 与符号识别',
    href: withBase('/embedded/hardware-circuit-exercises#set-2')
  },
  {
    title: '从零搭建计算机 · Day 01~02',
    subtitle: '6 题 · 逻辑门识图、冯·诺依曼、总线与 ALU',
    href: withBase('/embedded/computer-from-scratch-exercises#day-1')
  },
  {
    title: '从零搭建计算机 · Day 03',
    subtitle: '4 题 · PC、GPIO 使能译码与 8 bit 机器指令',
    href: withBase('/embedded/computer-from-scratch-exercises#day-3')
  }
]

const upcomingTopics = [
  'C 语言指针与内存模型',
  'STM32 外设驱动',
  'FreeRTOS 任务调度'
]

const showUpcoming = computed(() => !showCategoryFilter.value || activeTab.value === 'all')

function loadLocalProgress() {
  if (typeof window === 'undefined') return

  try {
    const rawRead = window.localStorage.getItem(READING_STORAGE_KEY)
    if (rawRead) {
      const parsed = JSON.parse(rawRead) as { path?: unknown; hash?: unknown; title?: unknown }
      if (typeof parsed.path === 'string' && typeof parsed.title === 'string' && parsed.title.trim()) {
        const hash = typeof parsed.hash === 'string' ? parsed.hash : ''
        lastRead.value = {
          title: parsed.title.trim(),
          href: withBase(`${parsed.path}${hash}`)
        }
      }
    }
  } catch {
    // 忽略无效阅读记录
  }

  const nextMastered: Record<string, number> = {}
  for (const course of courses) {
    try {
      const rawExercise = window.localStorage.getItem(course.exerciseStorageKey)
      if (rawExercise) {
        const parsed = JSON.parse(rawExercise)
        if (Array.isArray(parsed)) {
          const uniqueIds = new Set(parsed.filter((item): item is string => typeof item === 'string'))
          nextMastered[course.id] = Math.min(course.exerciseTotal, uniqueIds.size)
        }
      }
    } catch {
      // 忽略无效刷题记录
    }
  }
  masteredByCourse.value = nextMastered
}

function setTabRef(el: HTMLButtonElement | null, index: number) {
  tabRefs.value[index] = el
}

function updateIndicator() {
  if (!showCategoryFilter.value) return
  const index = tabs.value.findIndex((t) => t.key === activeTab.value)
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
  const list = tabs.value
  let nextIndex = index
  if (event.key === 'ArrowRight') {
    nextIndex = (index + 1) % list.length
  } else if (event.key === 'ArrowLeft') {
    nextIndex = (index - 1 + list.length) % list.length
  } else if (event.key === 'Home') {
    nextIndex = 0
  } else if (event.key === 'End') {
    nextIndex = list.length - 1
  } else {
    return
  }
  event.preventDefault()
  activeTab.value = list[nextIndex].key
  nextTick(() => {
    tabRefs.value[nextIndex]?.focus()
  })
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  loadLocalProgress()
  if (showCategoryFilter.value) {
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
  }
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
      v-if="showCategoryFilter"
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

    <div v-if="hasResumeItems" class="resume-bar" aria-label="继续上次学习">
      <a
        v-if="lastRead"
        :href="lastRead.href"
        class="resume-chip"
      >
        <span class="resume-dot" aria-hidden="true" />
        <span class="resume-text">继续阅读：{{ lastRead.title }}</span>
        <span class="resume-arrow" aria-hidden="true">→</span>
      </a>
      <a
        v-if="hasExerciseProgress"
        :href="resumeExerciseHref"
        class="resume-chip"
      >
        <span class="resume-dot is-secondary" aria-hidden="true" />
        <span class="resume-text">{{ exerciseResumeText }}</span>
        <span class="resume-arrow" aria-hidden="true">→</span>
      </a>
    </div>

    <div
      id="workspace-panel"
      :role="showCategoryFilter ? 'tabpanel' : undefined"
      :aria-labelledby="showCategoryFilter ? `tab-${activeTab}` : undefined"
      class="workspace-panel"
    >
      <article
        v-for="course in courses"
        :key="course.id"
        class="note-card is-primary"
      >
        <div class="note-card-top">
          <div class="note-card-meta-row">
            <span class="note-card-meta">{{ course.meta }}</span>
            <span v-if="(masteredByCourse[course.id] ?? 0) > 0" class="progress-badge">
              已掌握 {{ masteredByCourse[course.id] }} / {{ course.exerciseTotal }}
            </span>
          </div>
          <h2 class="note-card-title">{{ course.title }}</h2>
          <p class="note-card-summary">
            {{ course.summary }}
          </p>
          <div class="card-actions">
            <a :href="course.noteHref" class="cta-primary">
              <span>开始学习</span>
              <span class="arrow-glyph" aria-hidden="true">→</span>
            </a>
            <a :href="course.exerciseHref" class="cta-secondary">
              <span>配套自测（{{ course.exerciseTotal }} 题）</span>
              <span class="arrow-glyph" aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div class="note-card-divider" />

        <div class="chapter-grid" role="list" aria-label="章节快捷入口">
          <a
            v-for="chapter in course.chapters"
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

      <article class="note-card is-secondary">
        <div class="note-card-top">
          <div class="note-card-meta-row">
            <span class="note-card-meta is-muted">配套自测 · 共 {{ totalExercises }} 题</span>
            <span v-if="hasExerciseProgress" class="progress-badge">
              已掌握 {{ totalMastered }} / {{ totalExercises }}
            </span>
          </div>
          <h2 class="note-card-title is-secondary">每日一考习题集</h2>
          <p class="note-card-summary">
            收录硬件电路基础与从零搭建计算机两套每日一考原题，支持折叠答案自测、本地进度打卡与知识点回跳。
          </p>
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

.resume-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 18px;
}

.resume-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 8px 13px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.4;
  text-decoration: none;
  transition:
    border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.resume-chip:hover {
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.resume-chip:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.resume-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background-color: var(--vp-c-brand-1);
  flex-shrink: 0;
}

.resume-dot.is-secondary {
  background-color: var(--vp-c-text-3);
}

.resume-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.resume-arrow {
  flex-shrink: 0;
  color: var(--vp-c-text-3);
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.resume-chip:hover .resume-arrow {
  color: var(--vp-c-brand-1);
  transform: translateX(3px);
}

.workspace-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.note-card {
  border-radius: 12px;
  overflow: hidden;
}

.note-card.is-primary {
  background-color: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-border);
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.note-card.is-secondary {
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}

.note-card-top {
  padding: 24px 24px 20px;
}

.note-card-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.note-card-meta {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  margin-bottom: 8px;
  letter-spacing: 0.01em;
}

.note-card-meta-row .note-card-meta {
  margin-bottom: 0;
}

.note-card-meta.is-muted {
  color: var(--vp-c-text-2);
}

.progress-badge {
  font-family: var(--vp-font-family-mono);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  padding: 2px 8px;
  border-radius: 9999px;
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

.note-card-title.is-secondary {
  font-size: 1.2rem;
}

.note-card-summary {
  margin: 0 0 18px;
  font-size: 0.9375rem;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.card-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.cta-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border-radius: 8px;
  background-color: var(--vp-c-brand-1);
  color: var(--cta-primary-text, #ffffff);
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.35;
  text-decoration: none;
  transition:
    background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.cta-primary:hover {
  background-color: var(--vp-c-brand-2);
  color: var(--cta-primary-text, #ffffff);
}

.cta-primary .arrow-glyph,
.cta-secondary .arrow-glyph {
  display: inline-block;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.cta-primary:hover .arrow-glyph,
.cta-secondary:hover .arrow-glyph {
  transform: translateX(4px);
}

.cta-primary:focus-visible,
.cta-secondary:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.cta-secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-border);
  background-color: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.35;
  text-decoration: none;
  transition:
    border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.cta-secondary:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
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
    margin-bottom: 20px;
  }

  .resume-bar {
    flex-direction: column;
  }

  .resume-chip {
    width: 100%;
    justify-content: flex-start;
  }

  .resume-arrow {
    margin-left: auto;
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
  .resume-chip,
  .resume-arrow,
  .cta-primary,
  .cta-secondary,
  .cta-primary .arrow-glyph,
  .cta-secondary .arrow-glyph,
  .chapter-item,
  .chapter-title,
  .chapter-arrow {
    transition-duration: 0.01ms;
  }
}
</style>

<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, withBase } from 'vitepress'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import ImageLightbox from './components/ImageLightbox.vue'
import {
  clearExerciseReturn,
  exerciseReturn,
  hydrateExerciseReturn,
  normalizeDocPath as normalizeReturnPath
} from './utils/exerciseReturn'

const READING_STORAGE_KEY = 'learning-notes-reading-v1'

const { Layout } = DefaultTheme
const { frontmatter, site } = useData()
const route = useRoute()

const progress = ref(0)
const showBackToTop = ref(false)
let lastSavedKey = ''
let cancelHashResnap: (() => void) | null = null

const activeExerciseReturn = computed(() => {
  const ctx = exerciseReturn.value
  if (!ctx) return null
  return normalizeReturnPath(route.path, site.value.base || '/') === ctx.targetPath ? ctx : null
})

const returnToExerciseHref = computed(() => {
  const ctx = activeExerciseReturn.value
  return ctx ? withBase(`${ctx.fromPath}#${ctx.exerciseId}`) : ''
})

function syncExerciseReturn() {
  hydrateExerciseReturn()
  if (
    exerciseReturn.value &&
    normalizeReturnPath(route.path, site.value.base || '/') !== exerciseReturn.value.targetPath
  ) {
    clearExerciseReturn()
  }
}

function alignHashTarget() {
  if (typeof window === 'undefined') return
  if (cancelHashResnap) {
    cancelHashResnap()
    cancelHashResnap = null
  }

  const rawHash = window.location.hash
  if (!rawHash || rawHash.length <= 1) return

  let targetId = ''
  try {
    targetId = decodeURIComponent(rawHash.slice(1))
  } catch {
    targetId = rawHash.slice(1)
  }

  const scrollTarget = () => {
    const el = document.getElementById(targetId)
    if (!el) return
    el.scrollIntoView({ block: 'start', behavior: 'auto' })
    saveReadingSection(true)
  }

  let cancelled = false
  const cleanups: Array<() => void> = []

  const stop = () => {
    if (cancelled) return
    cancelled = true
    cleanups.forEach((fn) => fn())
    cleanups.length = 0
  }

  cancelHashResnap = stop

  const onUserInteract = () => stop()
  window.addEventListener('wheel', onUserInteract, { passive: true, once: true })
  window.addEventListener('touchstart', onUserInteract, { passive: true, once: true })
  window.addEventListener('pointerdown', onUserInteract, { passive: true, once: true })
  cleanups.push(() => {
    window.removeEventListener('wheel', onUserInteract)
    window.removeEventListener('touchstart', onUserInteract)
    window.removeEventListener('pointerdown', onUserInteract)
  })

  requestAnimationFrame(() => {
    if (cancelled) return
    scrollTarget()

    const pendingImgs = Array.from(document.querySelectorAll<HTMLImageElement>('.vp-doc img')).filter(
      (img) => !img.complete
    )

    if (pendingImgs.length > 0) {
      let remaining = pendingImgs.length
      const onImgDone = () => {
        if (cancelled) return
        scrollTarget()
        remaining -= 1
        if (remaining <= 0) {
          stop()
        }
      }
      pendingImgs.forEach((img) => {
        img.addEventListener('load', onImgDone, { once: true })
        img.addEventListener('error', onImgDone, { once: true })
        cleanups.push(() => {
          img.removeEventListener('load', onImgDone)
          img.removeEventListener('error', onImgDone)
        })
      })
    }

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        scrollTarget()
        stop()
      }
    }, 350)
    cleanups.push(() => window.clearTimeout(timer))
  })
}

const showProgressBar = computed(() => {
  const layout = frontmatter.value.layout
  return layout !== 'page' && layout !== 'home'
})

function normalizeDocPath(rawPath: string): string {
  const base = site.value.base || '/'
  let normalized = rawPath
  if (base !== '/' && normalized.startsWith(base)) {
    normalized = '/' + normalized.slice(base.length)
  }
  return normalized.replace(/\.html$/, '')
}

function isTrackableNotePage(path: string): boolean {
  if (!showProgressBar.value) return false
  if (!path || path === '/' || path.endsWith('/')) return false
  if (path.includes('exercises')) return false
  return true
}

function extractHeadingTitle(el: HTMLElement): string {
  const clone = el.cloneNode(true) as HTMLElement
  clone.querySelectorAll('.header-anchor').forEach((node) => node.remove())
  return (clone.textContent || '').replace(/\u200B/g, '').trim()
}

function saveReadingSection(preferHash = false) {
  if (typeof window === 'undefined') return
  const normalizedPath = normalizeDocPath(route.path)
  if (!isTrackableNotePage(normalizedPath)) return

  const headings = Array.from(
    document.querySelectorAll<HTMLElement>('.vp-doc h2[id], .vp-doc h3[id], .vp-doc h4[id]')
  )

  let activeHeading: HTMLElement | null = null

  if (preferHash && window.location.hash) {
    const targetId = decodeURIComponent(window.location.hash.slice(1))
    activeHeading = headings.find((h) => h.id === targetId) || null
  }

  if (!activeHeading && headings.length > 0) {
    const threshold = 124
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top <= threshold) {
        activeHeading = heading
      } else {
        break
      }
    }
    if (!activeHeading) {
      activeHeading = headings[0]
    }
  }

  let hash = ''
  let title = ''

  if (activeHeading) {
    hash = `#${activeHeading.id}`
    title = extractHeadingTitle(activeHeading)
  } else {
    const h1 = document.querySelector<HTMLElement>('.vp-doc h1')
    title = h1 ? extractHeadingTitle(h1) : document.title
  }

  if (!title) return

  const saveKey = `${normalizedPath}${hash}`
  if (saveKey === lastSavedKey) return
  lastSavedKey = saveKey

  try {
    window.localStorage.setItem(
      READING_STORAGE_KEY,
      JSON.stringify({
        path: normalizedPath,
        hash,
        title,
        updatedAt: Date.now()
      })
    )
  } catch {
    // 忽略隐私模式或存储配额异常
  }
}

let rafId: number | null = null
let isListening = false

function updateScrollState() {
  rafId = null
  const scrollTop = window.scrollY || document.documentElement.scrollTop || 0
  const docHeight = document.documentElement.scrollHeight - window.innerHeight

  if (docHeight > 0 && showProgressBar.value) {
    const ratio = Math.min(1, Math.max(0, scrollTop / docHeight))
    progress.value = ratio
  } else {
    progress.value = 0
  }

  showBackToTop.value = scrollTop > 360
  saveReadingSection(false)
}

function handleScroll() {
  if (rafId !== null) return
  rafId = window.requestAnimationFrame(updateScrollState)
}

function scrollToTop() {
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  window.scrollTo({
    top: 0,
    behavior: prefersReduced ? 'auto' : 'smooth'
  })
}

function handleHashChange() {
  nextTick(() => {
    alignHashTarget()
    saveReadingSection(true)
  })
}

onMounted(() => {
  syncExerciseReturn()
  updateScrollState()
  alignHashTarget()
  saveReadingSection(true)
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleScroll, { passive: true })
  window.addEventListener('hashchange', handleHashChange)
  isListening = true
})

onUnmounted(() => {
  if (cancelHashResnap) {
    cancelHashResnap()
    cancelHashResnap = null
  }
  if (isListening) {
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', handleScroll)
    window.removeEventListener('hashchange', handleHashChange)
    isListening = false
  }
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId)
    rafId = null
  }
})

watch(
  () => route.path,
  () => {
    if (typeof window === 'undefined') return
    syncExerciseReturn()
    lastSavedKey = ''
    nextTick(() => {
      updateScrollState()
      alignHashTarget()
      saveReadingSection(true)
    })
  }
)
</script>

<template>
  <Layout>
    <template #layout-top>
      <div
        v-if="showProgressBar"
        class="reading-progress-track"
        aria-hidden="true"
      >
        <div
          class="reading-progress-bar"
          :style="{ transform: `scaleX(${progress})` }"
        />
      </div>
    </template>

    <template #layout-bottom>
      <div class="floating-actions">
        <Transition name="pill-fade">
          <div
            v-if="activeExerciseReturn"
            class="return-exercise-pill"
            role="region"
            aria-label="返回题目"
          >
            <a
              :href="returnToExerciseHref"
              class="return-exercise-link"
              :title="`返回第 ${activeExerciseReturn.exerciseNum} 题：${activeExerciseReturn.exerciseTitle}`"
            >
              <svg class="pill-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M12.5 8H3.5M3.5 8L7.5 4M3.5 8L7.5 12"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>返回第 {{ activeExerciseReturn.exerciseNum }} 题</span>
            </a>
            <button
              type="button"
              class="return-exercise-close"
              aria-label="关闭返回题目按钮"
              title="关闭"
              @click="clearExerciseReturn"
            >
              ×
            </button>
          </div>
        </Transition>

        <Transition name="pill-fade">
          <button
            v-if="showBackToTop"
            type="button"
            class="back-to-top-pill"
            aria-label="回到顶部"
            @click="scrollToTop"
          >
            <svg
              class="back-to-top-icon"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <span class="back-to-top-text">顶部</span>
          </button>
        </Transition>
      </div>
      <ImageLightbox />
    </template>
  </Layout>
</template>

<style scoped>
.reading-progress-track {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  z-index: 60;
  pointer-events: none;
  background-color: transparent;
}

.reading-progress-bar {
  width: 100%;
  height: 100%;
  background-color: var(--vp-c-brand-1);
  transform-origin: left center;
  transform: scaleX(0);
  will-change: transform;
}

.floating-actions {
  position: fixed;
  right: 20px;
  bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  z-index: 45;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  pointer-events: none;
}

.return-exercise-pill {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  height: 36px;
  border-radius: 9999px;
  border: 1px solid var(--vp-c-brand-1);
  background-color: var(--vp-nav-bg-color);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--vp-c-brand-1);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition:
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.return-exercise-pill:hover {
  transform: translateY(-2px);
  background-color: var(--vp-c-bg-soft);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
}

.return-exercise-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 100%;
  padding: 0 10px 0 13px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  color: inherit;
  text-decoration: none;
  white-space: nowrap;
}

.return-exercise-link:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.return-exercise-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 100%;
  padding: 0;
  border: none;
  border-left: 1px solid var(--vp-c-divider);
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  transition:
    color 160ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.return-exercise-close:hover {
  color: var(--vp-c-text-1);
  background-color: var(--vp-c-brand-soft);
}

.return-exercise-close:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.pill-icon,
.back-to-top-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.back-to-top-pill {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 9999px;
  border: 1px solid var(--vp-c-divider);
  background-color: var(--vp-nav-bg-color);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  transition:
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.back-to-top-pill:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg-soft);
  transform: translateY(-2px);
}

.back-to-top-pill:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.pill-fade-enter-active,
.pill-fade-leave-active {
  transition:
    opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

.pill-fade-enter-from,
.pill-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 768px) {
  .floating-actions {
    right: 16px;
    bottom: calc(20px + env(safe-area-inset-bottom, 0px));
    gap: 8px;
  }

  .return-exercise-pill,
  .back-to-top-pill {
    height: 34px;
  }

  .back-to-top-pill {
    padding: 0 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .return-exercise-pill,
  .return-exercise-close,
  .back-to-top-pill,
  .pill-fade-enter-active,
  .pill-fade-leave-active {
    transition-duration: 0.01ms;
  }
}
</style>

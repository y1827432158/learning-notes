<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute } from 'vitepress'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const { Layout } = DefaultTheme
const { frontmatter } = useData()
const route = useRoute()

const progress = ref(0)
const showBackToTop = ref(false)

const showProgressBar = computed(() => {
  const layout = frontmatter.value.layout
  return layout !== 'page' && layout !== 'home'
})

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

onMounted(() => {
  updateScrollState()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleScroll, { passive: true })
  isListening = true
})

onUnmounted(() => {
  if (isListening) {
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', handleScroll)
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
    nextTick(() => {
      updateScrollState()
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
      <button
        type="button"
        class="back-to-top-pill"
        :class="{ 'is-visible': showBackToTop }"
        aria-label="回到顶部"
        :tabindex="showBackToTop ? 0 : -1"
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

.back-to-top-pill {
  position: fixed;
  right: 20px;
  bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  z-index: 45;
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
  opacity: 0;
  pointer-events: none;
  transform: translateY(10px);
  transition:
    opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
    color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.back-to-top-pill.is-visible {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.back-to-top-pill.is-visible:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg-soft);
  transform: translateY(-2px);
}

.back-to-top-pill:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.back-to-top-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .back-to-top-pill {
    right: 16px;
    bottom: calc(20px + env(safe-area-inset-bottom, 0px));
    padding: 0 12px;
    height: 34px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .back-to-top-pill {
    transition-duration: 0.01ms;
  }
}
</style>

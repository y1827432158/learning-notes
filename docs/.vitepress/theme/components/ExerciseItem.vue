<script setup lang="ts">
import { useData, useRoute, withBase } from 'vitepress'
import { computed, inject, onMounted, onUnmounted, ref } from 'vue'
import type { ExerciseContext } from './ExerciseBoard.vue'
import { normalizeDocPath, setExerciseReturn } from '../utils/exerciseReturn'

const props = defineProps<{
  id: string
  num: string | number
  title: string
  score?: string
  reviewHref?: string
  reviewLabel?: string
}>()

const { route, site } = { route: useRoute(), site: useData().site }
const resolvedReviewHref = computed(() =>
  props.reviewHref ? withBase(props.reviewHref) : ''
)

const ctx = inject<ExerciseContext | null>('exercise-board-context', null)
const localRevealed = ref(false)
const localMastered = ref(false)
const isTargeted = ref(false)

function syncTargeted() {
  if (typeof window === 'undefined') return
  const rawHash = window.location.hash
  if (!rawHash || rawHash.length <= 1) {
    isTargeted.value = false
    return
  }
  try {
    isTargeted.value = decodeURIComponent(rawHash.slice(1)) === props.id
  } catch {
    isTargeted.value = rawHash.slice(1) === props.id
  }
}

onMounted(() => {
  ctx?.registerId(props.id)
  syncTargeted()
  window.addEventListener('hashchange', syncTargeted)
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('hashchange', syncTargeted)
  }
})

function handleReviewClick(event: MouseEvent) {
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0 ||
    !props.reviewHref
  ) {
    return
  }
  const base = site.value.base || '/'
  const fromPath = normalizeDocPath(route.path, base)
  const targetPath = normalizeDocPath(props.reviewHref, base)
  if (fromPath && targetPath && fromPath !== targetPath) {
    setExerciseReturn({
      fromPath,
      exerciseId: props.id,
      exerciseNum: String(props.num),
      exerciseTitle: props.title,
      targetPath
    })
  }
}

const isRevealed = computed(() =>
  ctx ? ctx.revealedIds.value.has(props.id) : localRevealed.value
)

const isMastered = computed(() =>
  ctx ? ctx.masteredIds.value.has(props.id) : localMastered.value
)

const isVisible = computed(() => {
  if (!ctx) return true
  if (ctx.filterMode.value === 'unmastered' && isMastered.value) {
    return false
  }
  return true
})

function handleToggleAnswer() {
  if (ctx) {
    ctx.toggleRevealed(props.id)
  } else {
    localRevealed.value = !localRevealed.value
  }
}

function handleToggleMastered() {
  if (ctx) {
    ctx.toggleMastered(props.id)
  } else {
    localMastered.value = !localMastered.value
  }
}
</script>

<template>
  <article
    :id="id"
    v-show="isVisible"
    class="exercise-card"
    :class="{ 'is-mastered': isMastered, 'is-targeted': isTargeted }"
  >
    <div class="exercise-head">
      <div class="exercise-title-row">
        <span class="exercise-num">{{ num }}</span>
        <span class="exercise-title">{{ title }}</span>
        <span v-if="score" class="exercise-score">{{ score }}</span>
      </div>

      <button
        type="button"
        class="master-btn"
        :class="{ 'is-checked': isMastered }"
        :aria-pressed="isMastered"
        @click="handleToggleMastered"
      >
        <span class="check-dot" aria-hidden="true">{{ isMastered ? '✓' : '' }}</span>
        <span>{{ isMastered ? '已掌握' : '标记掌握' }}</span>
      </button>
    </div>

    <div v-if="$slots.default" class="exercise-body">
      <slot />
    </div>

    <div class="exercise-footer">
      <button
        type="button"
        class="answer-toggle"
        :aria-expanded="isRevealed"
        @click="handleToggleAnswer"
      >
        <span>{{ isRevealed ? '收起参考答案' : '查看参考答案' }}</span>
        <span class="toggle-chevron" :class="{ 'is-open': isRevealed }" aria-hidden="true">▸</span>
      </button>
    </div>

    <div v-if="isRevealed" class="exercise-answer">
      <div class="answer-label">参考答案</div>
      <div class="answer-content">
        <slot name="answer" />
      </div>
      <div v-if="resolvedReviewHref" class="answer-review">
        <a :href="resolvedReviewHref" class="review-link" @click="handleReviewClick">
          <span>{{ reviewLabel || '回看知识点' }}</span>
          <span class="review-arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  </article>
</template>

<style scoped>
.exercise-card {
  margin: 14px 0;
  padding: 16px 18px;
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  scroll-margin-top: calc(var(--vp-nav-height, 64px) + 20px);
  transition:
    border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.exercise-card:target,
.exercise-card.is-targeted {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.exercise-card.is-mastered {
  border-color: var(--vp-c-brand-1);
}

.exercise-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.exercise-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.exercise-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  border-radius: 6px;
  flex-shrink: 0;
}

.exercise-title {
  font-size: 0.975rem;
  font-weight: 600;
  line-height: 1.55;
  color: var(--vp-c-text-1);
}

.exercise-score {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--vp-c-text-3);
  background-color: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  padding: 1px 8px;
}

.master-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background-color: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-border);
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    color 160ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.master-btn:hover {
  color: var(--vp-c-text-1);
  background-color: var(--surface-hover);
}

.master-btn.is-checked {
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
}

.check-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  font-size: 0.7rem;
  line-height: 1;
  border-radius: 999px;
  border: 1px solid currentColor;
}

.exercise-body {
  margin-top: 12px;
}

.exercise-body :deep(img) {
  display: block;
  max-width: min(100%, 560px);
  height: auto;
  padding: 10px;
  background-color: #ffffff;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.exercise-body :deep(p:first-child) {
  margin-top: 0;
}

.exercise-body :deep(p:last-child) {
  margin-bottom: 0;
}

.exercise-footer {
  margin-top: 12px;
}

.answer-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  background-color: transparent;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  cursor: pointer;
  transition:
    background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.answer-toggle:hover {
  background-color: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
}

.toggle-chevron {
  display: inline-block;
  font-size: 0.75rem;
  transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.toggle-chevron.is-open {
  transform: rotate(90deg);
}

.exercise-answer {
  margin-top: 12px;
  padding: 12px 14px;
  background-color: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 8px;
}

.answer-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  margin-bottom: 6px;
  letter-spacing: 0.02em;
}

.answer-content {
  font-size: 0.92rem;
  line-height: 1.7;
  color: var(--vp-c-text-1);
}

.answer-content :deep(p:first-child),
.answer-content :deep(ul:first-child),
.answer-content :deep(ol:first-child) {
  margin-top: 0;
}

.answer-content :deep(p:last-child),
.answer-content :deep(ul:last-child),
.answer-content :deep(ol:last-child) {
  margin-bottom: 0;
}

.answer-review {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed var(--vp-c-divider);
}

.review-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  transition: color 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.review-link:hover {
  color: var(--vp-c-brand-2);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.review-arrow {
  display: inline-block;
  transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.review-link:hover .review-arrow {
  transform: translateX(3px);
}

@media (max-width: 640px) {
  .exercise-card {
    padding: 14px;
  }

  .exercise-head {
    flex-direction: column;
    gap: 8px;
  }
}
</style>

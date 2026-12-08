<script setup lang="ts">
import { computed, onMounted, provide, ref } from 'vue'

export interface ExerciseContext {
  masteredIds: ReturnType<typeof ref<Set<string>>>
  revealedIds: ReturnType<typeof ref<Set<string>>>
  filterMode: ReturnType<typeof ref<'all' | 'unmastered'>>
  registerId: (id: string) => void
  toggleMastered: (id: string) => void
  toggleRevealed: (id: string) => void
}

const props = withDefaults(
  defineProps<{
    storageKey?: string
    total?: number
  }>(),
  {
    storageKey: 'learning-notes-exercises-v1',
    total: 0
  }
)

const registeredIds = ref<string[]>([])
const masteredIds = ref<Set<string>>(new Set())
const revealedIds = ref<Set<string>>(new Set())
const filterMode = ref<'all' | 'unmastered'>('all')

const totalCount = computed(() =>
  registeredIds.value.length > 0 ? registeredIds.value.length : props.total
)
const masteredCount = computed(() => masteredIds.value.size)
const progressPercent = computed(() => {
  if (totalCount.value === 0) return 0
  return Math.round((masteredCount.value / totalCount.value) * 100)
})
const allRevealed = computed(
  () => totalCount.value > 0 && revealedIds.value.size >= totalCount.value
)

function saveMastered() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      props.storageKey,
      JSON.stringify(Array.from(masteredIds.value))
    )
  } catch {
    // 忽略隐私模式或存储配额异常
  }
}

function registerId(id: string) {
  if (!registeredIds.value.includes(id)) {
    registeredIds.value.push(id)
  }
}

function toggleMastered(id: string) {
  const next = new Set(masteredIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  masteredIds.value = next
  saveMastered()
}

function toggleRevealed(id: string) {
  const next = new Set(revealedIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  revealedIds.value = next
}

function revealAll() {
  revealedIds.value = new Set(registeredIds.value)
}

function hideAll() {
  revealedIds.value = new Set()
}

function resetProgress() {
  masteredIds.value = new Set()
  filterMode.value = 'all'
  saveMastered()
}

onMounted(() => {
  try {
    const raw = window.localStorage.getItem(props.storageKey)
    if (!raw) return
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      masteredIds.value = new Set(parsed.filter((item): item is string => typeof item === 'string'))
    }
  } catch {
    // 忽略无效本地缓存
  }
})

provide('exercise-board-context', {
  masteredIds,
  revealedIds,
  filterMode,
  registerId,
  toggleMastered,
  toggleRevealed
})
</script>

<template>
  <div class="exercise-board">
    <div class="exercise-toolbar" role="region" aria-label="刷题控制台">
      <div class="toolbar-progress">
        <div class="progress-text">
          <span class="progress-label">自测进度</span>
          <span class="progress-count">{{ masteredCount }} / {{ totalCount }} 已掌握</span>
          <span class="progress-percent">{{ progressPercent }}%</span>
        </div>
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" :style="{ width: `${progressPercent}%` }" />
        </div>
      </div>

      <div class="toolbar-actions">
        <div class="filter-group" role="group" aria-label="题目筛选">
          <button
            type="button"
            class="tool-btn"
            :class="{ 'is-active': filterMode === 'all' }"
            @click="filterMode = 'all'"
          >
            全部
          </button>
          <button
            type="button"
            class="tool-btn"
            :class="{ 'is-active': filterMode === 'unmastered' }"
            @click="filterMode = 'unmastered'"
          >
            未掌握
          </button>
        </div>

        <div class="action-group">
          <button
            type="button"
            class="tool-btn"
            @click="allRevealed ? hideAll() : revealAll()"
          >
            {{ allRevealed ? '全部隐藏答案' : '全部展开答案' }}
          </button>
          <button
            v-if="masteredCount > 0"
            type="button"
            class="tool-btn is-subtle"
            @click="resetProgress"
          >
            重置进度
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="filterMode === 'unmastered' && masteredCount >= totalCount && totalCount > 0"
      class="all-mastered-banner"
    >
      所有题目均已标记掌握，可切换回「全部」复习或重置进度重新自测。
    </div>

    <div class="exercise-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.exercise-board {
  margin-top: 16px;
}

.exercise-toolbar {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 18px;
  margin-bottom: 24px;
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}

.toolbar-progress {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-text {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 0.875rem;
}

.progress-label {
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.progress-count {
  color: var(--vp-c-text-2);
}

.progress-percent {
  margin-left: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.progress-track {
  width: 100%;
  height: 6px;
  background-color: var(--vp-c-divider);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: var(--vp-c-brand-1);
  border-radius: 999px;
  transition: width 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.filter-group,
.action-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.tool-btn {
  padding: 5px 12px;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  background-color: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-border);
  border-radius: 7px;
  cursor: pointer;
  transition:
    color 160ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.tool-btn:hover {
  color: var(--vp-c-text-1);
  background-color: var(--surface-hover);
}

.tool-btn.is-active {
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
  font-weight: 600;
}

.tool-btn.is-subtle {
  background-color: transparent;
  border-color: transparent;
  color: var(--vp-c-text-3);
}

.tool-btn.is-subtle:hover {
  color: var(--vp-c-text-1);
  background-color: var(--surface-hover);
}

.all-mastered-banner {
  padding: 16px 18px;
  margin-bottom: 20px;
  border-radius: 10px;
  background-color: var(--vp-c-brand-soft);
  border: 1px solid var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
  font-size: 0.9rem;
}
</style>

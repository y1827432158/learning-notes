<script setup lang="ts">
import { computed, ref } from 'vue'

type CalcMode = 'ohm' | 'parallel' | 'reactance'

interface ModeOption {
  key: CalcMode
  label: string
}

const modes: ModeOption[] = [
  { key: 'ohm', label: '欧姆定律与功率' },
  { key: 'parallel', label: '两路并联电阻' },
  { key: 'reactance', label: '容抗与感抗' }
]

const isOpen = ref(false)
const activeMode = ref<CalcMode>('ohm')

// 欧姆定律与功率默认参数
const voltage = ref<string | number>('5')
const resistance = ref<string | number>('1000')

// 两路并联电阻默认参数
const r1 = ref<string | number>('1000')
const r2 = ref<string | number>('1000')

// 容抗与感抗默认参数
const freq = ref<string | number>('1000')
const capacitance = ref<string | number>('0.1')
const inductance = ref<string | number>('10')

function parsePositive(raw: unknown): number | null {
  if (raw === null || raw === undefined) return null
  const trimmed = String(raw).trim()
  if (!trimmed) return null
  const num = Number(trimmed)
  if (!Number.isFinite(num) || num <= 0) return null
  return num
}

function formatNumber(val: number, maxDecimals = 4): string {
  if (!Number.isFinite(val)) return '—'
  if (val >= 1000) return val.toFixed(2)
  if (val >= 10) return val.toFixed(3)
  return Number(val.toFixed(maxDecimals)).toString()
}

function formatCurrent(amps: number): string {
  if (!Number.isFinite(amps)) return '—'
  if (amps < 1) {
    const ma = amps * 1000
    return `${formatNumber(ma, 3)} mA (${formatNumber(amps, 5)} A)`
  }
  return `${formatNumber(amps, 4)} A`
}

function formatPower(watts: number): string {
  if (!Number.isFinite(watts)) return '—'
  if (watts < 0.01) {
    return `${formatNumber(watts * 1000, 3)} mW (${formatNumber(watts, 6)} W)`
  }
  return `${formatNumber(watts, 4)} W`
}

const ohmResult = computed(() => {
  const u = parsePositive(voltage.value)
  const r = parsePositive(resistance.value)
  if (u === null || r === null) {
    return { valid: false as const, message: '请输入大于 0 的数值' }
  }
  const current = u / r
  const power = (u * u) / r
  if (!Number.isFinite(current) || current <= 0 || !Number.isFinite(power) || power <= 0) {
    return { valid: false as const, message: '请输入大于 0 的数值' }
  }
  return {
    valid: true as const,
    currentText: formatCurrent(current),
    powerText: formatPower(power)
  }
})

const parallelResult = computed(() => {
  const v1 = parsePositive(r1.value)
  const v2 = parsePositive(r2.value)
  if (v1 === null || v2 === null) {
    return { valid: false as const, message: '请输入大于 0 的数值' }
  }
  const total = (v1 * v2) / (v1 + v2)
  if (!Number.isFinite(total) || total <= 0) {
    return { valid: false as const, message: '请输入大于 0 的数值' }
  }
  return {
    valid: true as const,
    totalText: `${formatNumber(total, 4)} Ω`
  }
})

const reactanceResult = computed(() => {
  const f = parsePositive(freq.value)
  const c = parsePositive(capacitance.value)
  const l = parsePositive(inductance.value)

  if (f === null) {
    return {
      xcValid: false as const,
      xcText: '请输入大于 0 的频率与电容值',
      xlValid: false as const,
      xlText: '请输入大于 0 的频率与电感值'
    }
  }

  let xcValid = false
  let xcText = '请输入大于 0 的电容值'
  if (c !== null) {
    const xc = 1 / (2 * Math.PI * f * c * 1e-6)
    if (Number.isFinite(xc) && xc > 0) {
      xcValid = true
      xcText = `${formatNumber(xc, 4)} Ω`
    }
  }

  let xlValid = false
  let xlText = '请输入大于 0 的电感值'
  if (l !== null) {
    const xl = 2 * Math.PI * f * l * 1e-3
    if (Number.isFinite(xl) && xl > 0) {
      xlValid = true
      xlText = `${formatNumber(xl, 4)} Ω`
    }
  }

  return { xcValid, xcText, xlValid, xlText }
})

function toggleOpen() {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <div class="circuit-calc">
    <button
      type="button"
      class="calc-trigger"
      :aria-expanded="isOpen"
      aria-controls="circuit-calc-panel"
      @click="toggleOpen"
    >
      <span class="calc-trigger-left">
        <span class="calc-title">电路参数速算工具</span>
        <span class="calc-hint">欧姆定律 · 并联电阻 · 容抗感抗</span>
      </span>
      <svg
        class="calc-chevron"
        :class="{ 'is-open': isOpen }"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 6L8 10L12 6"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <div
      id="circuit-calc-panel"
      class="calc-collapse"
      :class="{ 'is-open': isOpen }"
      :aria-hidden="!isOpen"
    >
      <div class="calc-collapse-inner">
        <div class="calc-body">
          <div class="segmented-control" role="tablist" aria-label="计算模式选择">
            <button
              v-for="mode in modes"
              :key="mode.key"
              type="button"
              role="tab"
              class="segmented-tab"
              :class="{ 'is-active': activeMode === mode.key }"
              :aria-selected="activeMode === mode.key"
              :tabindex="isOpen ? 0 : -1"
              @click="activeMode = mode.key"
            >
              {{ mode.label }}
            </button>
          </div>

          <div v-if="activeMode === 'ohm'" class="calc-pane">
            <div class="input-grid">
              <label class="field">
                <span class="field-label">电压 U (V)</span>
                <input
                  v-model="voltage"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  placeholder="例如 5"
                  class="field-input"
                  :tabindex="isOpen ? 0 : -1"
                />
              </label>
              <label class="field">
                <span class="field-label">电阻 R (Ω)</span>
                <input
                  v-model="resistance"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  placeholder="例如 1000"
                  class="field-input"
                  :tabindex="isOpen ? 0 : -1"
                />
              </label>
            </div>

            <div v-if="ohmResult.valid" class="result-grid">
              <div class="result-row">
                <span class="result-label">电流 I</span>
                <span class="result-value">{{ ohmResult.currentText }}</span>
              </div>
              <div class="result-row">
                <span class="result-label">功率 P</span>
                <span class="result-value">{{ ohmResult.powerText }}</span>
              </div>
            </div>
            <p v-else class="calc-notice">{{ ohmResult.message }}</p>
          </div>

          <div v-else-if="activeMode === 'parallel'" class="calc-pane">
            <div class="input-grid">
              <label class="field">
                <span class="field-label">电阻 R₁ (Ω)</span>
                <input
                  v-model="r1"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  placeholder="例如 1000"
                  class="field-input"
                  :tabindex="isOpen ? 0 : -1"
                />
              </label>
              <label class="field">
                <span class="field-label">电阻 R₂ (Ω)</span>
                <input
                  v-model="r2"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  placeholder="例如 1000"
                  class="field-input"
                  :tabindex="isOpen ? 0 : -1"
                />
              </label>
            </div>

            <div v-if="parallelResult.valid" class="result-grid">
              <div class="result-row">
                <span class="result-label">总电阻 R总</span>
                <span class="result-value">{{ parallelResult.totalText }}</span>
              </div>
            </div>
            <p v-else class="calc-notice">{{ parallelResult.message }}</p>
          </div>

          <div v-else class="calc-pane">
            <div class="input-grid input-grid-3">
              <label class="field">
                <span class="field-label">频率 f (Hz)</span>
                <input
                  v-model="freq"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  placeholder="例如 1000"
                  class="field-input"
                  :tabindex="isOpen ? 0 : -1"
                />
              </label>
              <label class="field">
                <span class="field-label">电容 C (μF)</span>
                <input
                  v-model="capacitance"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  placeholder="例如 0.1"
                  class="field-input"
                  :tabindex="isOpen ? 0 : -1"
                />
              </label>
              <label class="field">
                <span class="field-label">电感 L (mH)</span>
                <input
                  v-model="inductance"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  placeholder="例如 10"
                  class="field-input"
                  :tabindex="isOpen ? 0 : -1"
                />
              </label>
            </div>

            <div class="result-grid">
              <div class="result-row">
                <span class="result-label">容抗 Xc</span>
                <span
                  :class="reactanceResult.xcValid ? 'result-value' : 'result-notice'"
                >
                  {{ reactanceResult.xcText }}
                </span>
              </div>
              <div class="result-row">
                <span class="result-label">感抗 Xl</span>
                <span
                  :class="reactanceResult.xlValid ? 'result-value' : 'result-notice'"
                >
                  {{ reactanceResult.xlText }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.circuit-calc {
  margin: 1.25rem 0;
  background-color: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: hidden;
}

.calc-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-1);
  text-align: left;
  cursor: pointer;
  transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.calc-trigger:hover {
  background-color: var(--surface-hover);
}

.calc-trigger:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.calc-trigger-left {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
  min-width: 0;
}

.calc-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.calc-hint {
  font-size: 0.8125rem;
  color: var(--vp-c-text-3);
}

.calc-chevron {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--vp-c-text-2);
  transform: rotate(0deg);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.calc-chevron.is-open {
  transform: rotate(180deg);
}

.calc-collapse {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.calc-collapse.is-open {
  grid-template-rows: 1fr;
}

.calc-collapse-inner {
  overflow: hidden;
}

.calc-body {
  padding: 14px 16px 16px;
  border-top: 1px solid var(--vp-c-divider);
}

.segmented-control {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 3px;
  margin-bottom: 14px;
  background-color: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  gap: 3px;
}

.segmented-tab {
  padding: 7px 8px;
  border: none;
  border-radius: 6px;
  background-color: transparent;
  color: var(--vp-c-text-2);
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.3;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition:
    background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
    color 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.segmented-tab:hover {
  color: var(--vp-c-text-1);
}

.segmented-tab.is-active {
  background-color: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.segmented-tab:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}

.input-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.input-grid-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.field-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.field-input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  transition: border-color 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.field-input:focus {
  outline: none;
  border-color: var(--vp-c-brand-1);
}

.result-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  background-color: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

.result-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.result-label {
  font-size: 0.875rem;
  color: var(--vp-c-text-2);
}

.result-value {
  font-family: var(--vp-font-family-mono);
  font-size: 0.9375rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-brand-1);
}

.result-notice,
.calc-notice {
  margin: 0;
  font-size: 0.875rem;
  color: var(--vp-c-text-3);
}

.calc-notice {
  padding: 10px 12px;
  background-color: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}

@media (max-width: 640px) {
  .segmented-control {
    grid-template-columns: minmax(0, 1fr);
  }

  .input-grid,
  .input-grid-3 {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .calc-trigger,
  .calc-chevron,
  .calc-collapse,
  .segmented-tab,
  .field-input {
    transition-duration: 0.01ms;
  }
}
</style>

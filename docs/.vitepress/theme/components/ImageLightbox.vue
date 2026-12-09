<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const isOpen = ref(false)
const imageSrc = ref('')
const imageAlt = ref('')
const isZoomed = ref(false)

function closeLightbox() {
  if (!isOpen.value) return
  isOpen.value = false
  isZoomed.value = false
  if (typeof document !== 'undefined') {
    document.documentElement.style.overflow = ''
  }
}

function openLightbox(src: string, alt: string) {
  imageSrc.value = src
  imageAlt.value = alt
  isZoomed.value = false
  isOpen.value = true
  if (typeof document !== 'undefined') {
    document.documentElement.style.overflow = 'hidden'
  }
}

function toggleZoom() {
  isZoomed.value = !isZoomed.value
}

function handleDocumentClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null
  if (!target || target.tagName !== 'IMG') return
  if (target.closest('.image-lightbox-overlay')) return
  if (!target.closest('.vp-doc')) return

  const img = target as HTMLImageElement
  const src = img.currentSrc || img.src
  if (!src) return

  event.preventDefault()
  openLightbox(src, img.alt || '示意图')
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    closeLightbox()
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
  window.removeEventListener('keydown', handleKeydown)
  if (typeof document !== 'undefined') {
    document.documentElement.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="image-lightbox-overlay"
      role="dialog"
      aria-modal="true"
      :aria-label="imageAlt || '图片预览'"
      @click.self="closeLightbox"
    >
      <div class="lightbox-toolbar">
        <button
          type="button"
          class="lightbox-btn"
          @click="toggleZoom"
        >
          {{ isZoomed ? '适应屏幕' : '放大查看' }}
        </button>
        <button
          type="button"
          class="lightbox-btn is-close"
          aria-label="关闭大图预览"
          @click="closeLightbox"
        >
          关闭 ×
        </button>
      </div>

      <div
        class="lightbox-stage"
        :class="{ 'is-zoomed': isZoomed }"
        @click.self="closeLightbox"
      >
        <div class="lightbox-frame" :class="{ 'is-zoomed': isZoomed }">
          <img
            :src="imageSrc"
            :alt="imageAlt"
            class="lightbox-img"
            :class="{ 'is-zoomed': isZoomed }"
            @click="toggleZoom"
          />
        </div>
      </div>

      <p v-if="imageAlt" class="lightbox-caption">{{ imageAlt }}</p>
    </div>
  </Teleport>
</template>

<style scoped>
.image-lightbox-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 56px 16px 24px;
  background-color: rgba(11, 14, 20, 0.84);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.lightbox-toolbar {
  position: fixed;
  top: 14px;
  right: 16px;
  z-index: 210;
  display: flex;
  align-items: center;
  gap: 8px;
}

.lightbox-btn {
  padding: 6px 12px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background-color: rgba(17, 24, 39, 0.85);
  color: #f8fafc;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease;
}

.lightbox-btn:hover {
  background-color: rgba(30, 41, 59, 0.96);
  border-color: rgba(255, 255, 255, 0.4);
}

.lightbox-btn:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.lightbox-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  max-height: calc(100vh - 120px);
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}

.lightbox-stage.is-zoomed {
  align-items: flex-start;
  justify-content: flex-start;
}

.lightbox-frame {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  margin: auto;
}

.lightbox-img {
  display: block;
  max-width: min(92vw, 1100px);
  max-height: calc(100vh - 156px);
  width: auto;
  height: auto;
  cursor: zoom-in;
}

.lightbox-img.is-zoomed {
  max-width: none;
  max-height: none;
  width: min(175vw, 1400px);
  cursor: zoom-out;
}

.lightbox-caption {
  margin: 0;
  max-width: 90vw;
  font-size: 0.875rem;
  line-height: 1.5;
  color: #e2e8f0;
  text-align: center;
}
</style>

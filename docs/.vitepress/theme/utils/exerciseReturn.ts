import { ref } from 'vue'

export interface ExerciseReturnContext {
  fromPath: string
  exerciseId: string
  exerciseNum: string
  exerciseTitle: string
  targetPath: string
}

const STORAGE_KEY = 'learning-notes-exercise-return-v1'

export const exerciseReturn = ref<ExerciseReturnContext | null>(null)

export function normalizeDocPath(rawPath: string, base = '/'): string {
  let path = rawPath.split('#')[0].split('?')[0]
  if (!path) return ''
  if (base !== '/' && path.startsWith(base)) {
    path = '/' + path.slice(base.length)
  }
  path = path.replace(/\.html$/, '')
  if (!path.startsWith('/')) {
    path = '/' + path
  }
  return path
}

export function setExerciseReturn(ctx: ExerciseReturnContext): void {
  exerciseReturn.value = ctx
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ctx))
  } catch {
    // 忽略隐私模式或存储配额异常
  }
}

export function clearExerciseReturn(): void {
  exerciseReturn.value = null
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // 忽略隐私模式或存储配额异常
  }
}

export function hydrateExerciseReturn(): void {
  if (typeof window === 'undefined' || exerciseReturn.value !== null) return
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as Partial<ExerciseReturnContext> | null
    if (
      parsed &&
      typeof parsed.fromPath === 'string' &&
      parsed.fromPath.length > 0 &&
      typeof parsed.exerciseId === 'string' &&
      parsed.exerciseId.length > 0 &&
      typeof parsed.exerciseNum === 'string' &&
      parsed.exerciseNum.length > 0 &&
      typeof parsed.exerciseTitle === 'string' &&
      parsed.exerciseTitle.length > 0 &&
      typeof parsed.targetPath === 'string' &&
      parsed.targetPath.length > 0
    ) {
      exerciseReturn.value = {
        fromPath: parsed.fromPath,
        exerciseId: parsed.exerciseId,
        exerciseNum: parsed.exerciseNum,
        exerciseTitle: parsed.exerciseTitle,
        targetPath: parsed.targetPath
      }
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // 忽略无效本地缓存
  }
}

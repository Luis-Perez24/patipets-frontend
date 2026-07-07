import { ref, onMounted, onUnmounted } from 'vue'
import { prefersReducedMotion } from '@/utils/motion'

export function useScrollReveal(options = {}) {
  const target = ref(null)
  const visible = ref(prefersReducedMotion())
  let observer = null

  onMounted(() => {
    if (visible.value || !target.value) return
    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          visible.value = true
          observer?.unobserve(target.value)
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px', ...options },
    )
    observer.observe(target.value)
  })

  onUnmounted(() => {
    observer?.disconnect()
  })

  return { target, visible }
}

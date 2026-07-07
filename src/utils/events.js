import { ref } from 'vue'

export const globalRefreshTrigger = ref(0)

export function triggerGlobalRefresh() {
  globalRefreshTrigger.value++
}

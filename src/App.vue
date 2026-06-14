<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import AppNav from '@/components/layout/AppNav.vue'
import AppFooter from '@/components/layout/AppFooter.vue'

const auth = useAuthStore()
onMounted(() => auth.restoreSession())
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <AppNav />
    <router-view class="flex-1" />
    <AppFooter />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppNav from '@/components/layout/AppNav.vue'
import AppFooter from '@/components/layout/AppFooter.vue'

const auth = useAuthStore()
const route = useRoute()
onMounted(() => auth.ensureSession())
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <AppNav />
    <router-view class="flex-1" />
    <AppFooter v-if="!route.path.startsWith('/panel-admin') && !route.path.startsWith('/panel-refugio')" />
  </div>
</template>

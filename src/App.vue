<script setup>
import AppNav from '@/components/layout/AppNav.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <AppNav />
    <router-view class="flex-1" />
    <AppFooter />
  </div>
</template>

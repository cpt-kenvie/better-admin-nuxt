<script setup lang="ts">
import NoticesPage from '@/features/notice/NoticesPage.vue'
</script>

<template>
  <!-- 直达或刷新公告详情时，交给子页面渲染已过滤图片来源的正文。 -->
  <NuxtPage v-if="'noticeId' in $route.params" />
  <NoticesPage v-else />
</template>

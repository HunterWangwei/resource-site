<template>
  <div class="video-page">
    <div class="card">
      <div class="section-title">开奖直播</div>
      <div v-if="list.length" class="video-list">
        <a v-for="v in list" :key="v.id" :href="v.url || 'javascript:;'" target="_blank" class="video-cell">
          <div class="video-thumb">🎬</div>
          <div class="video-title">{{ v.title }}</div>
        </a>
      </div>
      <div v-else class="empty">暂无视频内容</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const list = ref([])

onMounted(async () => {
  try {
    const d = await api.getGalleryList({ category: 'video', limit: 100 })
    list.value = d.list || []
  } catch (e) {}
})
</script>

<style scoped>
.video-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.video-cell { display: block; }
.video-thumb { aspect-ratio: 16/9; background: #222; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 32px; }
.video-title { font-size: 12px; text-align: center; margin-top: 4px; color: #333; }
</style>

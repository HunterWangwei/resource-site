<template>
  <div class="gallery-page">
    <div class="card">
      <div class="section-title">图库</div>
      <div v-if="list.length" class="gallery-grid">
        <router-link
          v-for="g in list"
          :key="g.id"
          :to="`/gallery/detail/${g.id}`"
          class="gallery-cell"
        >
          <div class="gallery-img">
            <img v-if="g.image" :src="g.image" :alt="g.title" loading="lazy">
            <span v-else class="gallery-placeholder">🖼</span>
          </div>
          <div class="gallery-title">{{ g.title }}</div>
        </router-link>
      </div>
      <div v-else class="empty">暂无图库内容</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const list = ref([])

onMounted(async () => {
  try {
    const d = await api.getGalleryList({ limit: 100 })
    list.value = d.list || []
  } catch (e) {}
})
</script>

<style scoped>
.gallery-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.gallery-cell { display: block; }
.gallery-img { aspect-ratio: 4/3; background: #f0f0f0; border-radius: 6px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.gallery-img img { width: 100%; height: 100%; object-fit: cover; }
.gallery-placeholder { font-size: 32px; color: #ccc; }
.gallery-title { font-size: 12px; text-align: center; margin-top: 4px; color: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>

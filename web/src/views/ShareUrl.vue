<template>
  <div class="share-page">
    <div class="card">
      <div class="section-title">分享地址</div>
      <div v-if="list.length" class="share-list">
        <a v-for="s in list" :key="s.id" :href="s.url" target="_blank" class="share-item">
          <div class="share-title">{{ s.title }}</div>
          <div class="share-url">{{ s.url }}</div>
        </a>
      </div>
      <div v-else class="empty">暂无分享地址</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const list = ref([])

onMounted(async () => {
  try {
    const d = await api.getShareList()
    list.value = d.list || []
  } catch (e) {}
})
</script>

<style scoped>
.share-list { display: flex; flex-direction: column; gap: 8px; }
.share-item { background: #fafafa; border: 1px solid #eee; border-radius: 6px; padding: 10px; }
.share-title { font-weight: 600; font-size: 14px; }
.share-url { font-size: 11px; color: #999; margin-top: 3px; word-break: break-all; }
</style>

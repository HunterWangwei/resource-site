<template>
  <div class="gallery-detail-page">
    <div class="card">
      <div class="section-title">{{ item.title || '图库详情' }}</div>
      <div class="detail-img" v-if="item.image">
        <img :src="item.image" :alt="item.title">
      </div>
      <div v-else class="empty">暂无图片</div>
      <div v-if="item.url" class="detail-link">
        <a :href="item.url" target="_blank">
          <van-button type="primary" round block>查看原文</van-button>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api'

const route = useRoute()
const item = ref({})

onMounted(async () => {
  try {
    const d = await api.getGalleryList({ limit: 200 })
    const list = d.list || []
    item.value = list.find(x => String(x.id) === String(route.params.id)) || {}
  } catch (e) {}
})
</script>

<style scoped>
.detail-img { border-radius: 6px; overflow: hidden; }
.detail-img img { width: 100%; display: block; }
.detail-link { margin-top: 12px; }
</style>

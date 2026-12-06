<template>
  <div class="forum-page">
    <!-- 资料分类横滑导航 -->
    <div class="card">
      <div class="type-nav">
        <div
          v-for="t in cmsTypes"
          :key="t.id"
          class="type-nav-item"
          :class="{ active: currentType == t.type_no }"
          @click="switchType(t.type_no)"
        >{{ t.name }}</div>
      </div>
    </div>

    <!-- 资料内容 -->
    <div class="card">
      <div class="section-title">{{ currentTypeName || '资料内容' }}</div>
      <div v-if="cmsList.length" class="cms-list">
        <div v-for="c in cmsList" :key="c.id" class="cms-item">
          <div class="cms-head">
            <span class="cms-period">{{ c.action_no }}期</span>
            <span class="cms-title">{{ c.title }}</span>
            <span v-if="c.author" class="cms-author">{{ c.author }}</span>
          </div>
          <div v-if="c.image" class="cms-img"><img :src="c.image" :alt="c.title" loading="lazy"></div>
          <div v-if="c.content" class="cms-content" v-html="c.content"></div>
        </div>
      </div>
      <div v-else class="empty">该分类下暂无资料</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api'

const route = useRoute()
const cmsTypes = ref([])
const cmsList = ref([])
const currentType = ref(route.params.id ? Number(route.params.id) : 48)

const currentTypeName = computed(() => {
  const t = cmsTypes.value.find(x => x.type_no == currentType.value)
  return t ? t.name : ''
})

async function loadTypes() {
  try {
    const d = await api.getCmsTypes(); cmsTypes.value = d.list || []
    loadCms()
  } catch (e) {}
}
async function loadCms() {
  try {
    const d = await api.getCmsList({ typeNo: currentType.value, limit: 30 })
    cmsList.value = d.list || []
  } catch (e) {}
}
function switchType(no) { currentType.value = no; loadCms() }

onMounted(loadTypes)
watch(() => route.params.id, (v) => { if (v) { currentType.value = Number(v); loadCms() } })
</script>

<style scoped>
.type-nav { display: flex; gap: 6px; overflow-x: auto; white-space: nowrap; padding-bottom: 4px; }
.type-nav-item { padding: 4px 12px; border-radius: 14px; background: #f0f0f0; font-size: 13px; cursor: pointer; }
.type-nav-item.active { background: var(--primary); color: #fff; font-weight: 600; }

.cms-list { display: flex; flex-direction: column; gap: 10px; }
.cms-item { border: 1px solid #eee; border-radius: 6px; padding: 10px; }
.cms-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap; }
.cms-period { background: var(--primary); color: #fff; border-radius: 4px; padding: 1px 6px; font-size: 11px; }
.cms-title { font-weight: 600; font-size: 14px; }
.cms-author { font-size: 11px; color: #999; margin-left: auto; }
.cms-img img { width: 100%; border-radius: 4px; }
.cms-content { font-size: 13px; line-height: 1.7; color: #444; }
</style>

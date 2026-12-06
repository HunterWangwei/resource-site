<template>
  <div class="helper-page">
    <!-- 工具箱入口 -->
    <div class="card">
      <div class="section-title">工具箱</div>
      <div class="helper-grid">
        <div class="helper-cell" @click="$router.push('/record')">
          <div class="helper-icon">🎯</div>
          <div class="helper-name">开奖查询</div>
        </div>
        <div class="helper-cell" @click="$router.push('/zoushi')">
          <div class="helper-icon">📈</div>
          <div class="helper-name">走势分析</div>
        </div>
        <div class="helper-cell" @click="$router.push('/forum')">
          <div class="helper-icon">📚</div>
          <div class="helper-name">资料大全</div>
        </div>
        <div class="helper-cell" @click="$router.push('/gallery')">
          <div class="helper-icon">🖼</div>
          <div class="helper-name">图库</div>
        </div>
      </div>
    </div>

    <!-- 生肖对照 -->
    <div class="card" v-if="shengxiao.length">
      <div class="section-title">生肖对照</div>
      <div class="zodiac-grid">
        <div v-for="s in shengxiao" :key="s.id" class="zodiac-cell">
          <span class="zodiac-name">{{ s.zodiac }}</span>
          <span class="zodiac-nums">{{ s.numbers }}</span>
        </div>
      </div>
    </div>

    <!-- 五行对照 -->
    <div class="card" v-if="wuxing.length">
      <div class="section-title">五行对照</div>
      <div class="wuxing-list">
        <div v-for="w in wuxing" :key="w.id" class="wuxing-cell">
          <span class="wuxing-name">{{ w.element }}</span>
          <span class="wuxing-nums">{{ w.numbers }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const shengxiao = ref([])
const wuxing = ref([])

onMounted(async () => {
  try {
    const s = await api.getShengXiaoList()
    const arr = s.list || []
    if (arr.length) {
      const latestYear = Math.max(...arr.map(x => x.year))
      shengxiao.value = arr.filter(x => x.year === latestYear)
    }
    const w = await api.getWuXingList(); wuxing.value = w.list || []
  } catch (e) {}
})
</script>

<style scoped>
.helper-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.helper-cell { text-align: center; padding: 10px 4px; }
.helper-cell:active { opacity: 0.7; }
.helper-icon { font-size: 28px; }
.helper-name { font-size: 12px; color: #333; margin-top: 4px; }

.zodiac-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.zodiac-cell { background: #fafafa; border: 1px solid #eee; border-radius: 6px; padding: 6px; text-align: center; }
.zodiac-name { display: block; font-weight: 700; color: var(--primary); font-size: 13px; }
.zodiac-nums { font-size: 11px; color: #666; word-break: break-all; }

.wuxing-list { display: flex; flex-direction: column; gap: 6px; }
.wuxing-cell { background: #fafafa; border: 1px solid #eee; border-radius: 6px; padding: 8px; display: flex; gap: 10px; align-items: center; }
.wuxing-name { font-weight: 700; color: var(--primary); width: 30px; }
.wuxing-nums { font-size: 12px; color: #666; word-break: break-all; }
</style>

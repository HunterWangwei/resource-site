<template>
  <div class="home-content">
    <!-- 开奖结果卡 -->
    <div class="card">
      <div class="game-tabs">
        <div
          v-for="g in games"
          :key="g.id"
          class="game-tab"
          :class="{ active: currentGame === g.game_no }"
          @click="switchGame(g.game_no)"
        >{{ g.game_name }}</div>
      </div>

      <div class="open-block" v-if="latestOpen">
        <div class="open-period">
          <span class="period-label">第</span>
          <span class="period-no">{{ latestOpen.action_no }}</span>
          <span class="period-label">期</span>
        </div>
        <div class="open-time">{{ formatTime(latestOpen.action_time) }}</div>
        <NumberBall :lottery-no="latestOpen.lottery_no" />
        <div class="open-actions">
          <van-button size="small" type="primary" round @click="$router.push(`/record/${currentGame}`)">开奖历史</van-button>
          <van-button size="small" plain round type="primary" @click="$router.push(`/zoushi/${currentGame}`)">走势图</van-button>
        </div>
      </div>
      <div v-else class="loading">加载中...</div>
    </div>

    <!-- 论坛列表 -->
    <div class="card">
      <div class="section-title">论坛导航</div>
      <div v-if="forums.length" class="forum-grid">
        <a
          v-for="f in forums"
          :key="f.id"
          :href="f.url || 'javascript:;'"
          target="_blank"
          class="forum-cell"
        >
          <div class="forum-name">{{ f.name }}</div>
        </a>
      </div>
      <div v-else class="loading">加载中...</div>
    </div>

    <!-- 资料类型入口 -->
    <div class="card">
      <div class="section-title">彩票资料</div>
      <div v-if="cmsTypes.length" class="cms-type-grid">
        <div
          v-for="t in cmsTypes"
          :key="t.id"
          class="cms-type-cell"
          @click="$router.push(`/forum/${t.type_no}`)"
        >{{ t.name }}</div>
      </div>
      <div v-else class="loading">加载中...</div>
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
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import api from '../api'
import NumberBall from '../components/NumberBall.vue'

const games = ref([])
const currentGame = ref('hk6')
const openData = ref([])
const forums = ref([])
const cmsTypes = ref([])
const shengxiao = ref([])

const latestOpen = computed(() => openData.value[0] || null)

function formatTime(t) {
  if (!t) return ''
  return String(t).replace('T', ' ').slice(0, 16)
}

async function loadGames() {
  try {
    const d = await api.getGameList()
    games.value = d.list || []
    if (games.value.length) currentGame.value = games.value[0].game_no
    await loadOpenData()
  } catch (e) {}
}

async function loadOpenData() {
  try {
    const d = await api.getOpenData({ gameNo: currentGame.value, limit: 1 })
    openData.value = d.list || []
  } catch (e) {}
}

function switchGame(no) {
  currentGame.value = no
  localStorage.setItem('curlottery', no)
  loadOpenData()
}

async function loadAll() {
  loadGames()
  try {
    const f = await api.getForumList(); forums.value = f.list || []
    const t = await api.getCmsTypes(); cmsTypes.value = t.list || []
    const s = await api.getShengXiaoList()
    const arr = s.list || []
    if (arr.length) {
      const latestYear = Math.max(...arr.map(x => x.year))
      shengxiao.value = arr.filter(x => x.year === latestYear)
    }
  } catch (e) {}
}

onMounted(loadAll)
// keep-alive 激活时刷新（后台发布后切回首页即可看到最新数据）
onActivated(() => {
  loadGames()
  loadAll()
})
</script>

<style scoped>
.home-content { padding-bottom: 8px; }

.game-tabs { display: flex; gap: 6px; overflow-x: auto; margin-bottom: 10px; }
.game-tab {
  padding: 4px 12px; border-radius: 14px; font-size: 13px; cursor: pointer;
  background: #f0f0f0; white-space: nowrap;
}
.game-tab.active { background: var(--primary); color: #fff; font-weight: 600; }

.open-block { text-align: center; }
.open-period { margin-bottom: 4px; }
.period-label { font-size: 13px; color: #999; }
.period-no { font-size: 20px; font-weight: 700; color: var(--primary); margin: 0 4px; }
.open-time { font-size: 12px; color: #999; margin-bottom: 10px; }
.open-block :deep(.number-box) { justify-content: center; }
.open-actions { display: flex; gap: 10px; justify-content: center; margin-top: 12px; }

.forum-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.forum-cell {
  background: #fafafa; border: 1px solid #eee; border-radius: 6px;
  padding: 12px 6px; text-align: center;
}
.forum-cell:active { border-color: var(--primary); }
.forum-name { font-size: 13px; color: #333; }

.cms-type-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; max-height: 300px; overflow-y: auto; }
.cms-type-cell {
  background: #fafafa; border: 1px solid #eee; border-radius: 6px;
  padding: 8px; text-align: center; font-size: 13px; color: #333;
}
.cms-type-cell:active { border-color: var(--primary); color: var(--primary); }

.zodiac-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.zodiac-cell { background: #fafafa; border: 1px solid #eee; border-radius: 6px; padding: 6px; text-align: center; }
.zodiac-name { display: block; font-weight: 700; color: var(--primary); font-size: 13px; }
.zodiac-nums { font-size: 11px; color: #666; word-break: break-all; }
</style>

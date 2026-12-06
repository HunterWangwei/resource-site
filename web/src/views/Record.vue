<template>
  <div class="record-page">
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

      <div v-if="list.length" class="record-list">
        <div v-for="(r, i) in list" :key="r.id" class="record-row" :class="{ newest: i === 0 }">
          <div class="record-head">
            <span class="record-period">{{ r.action_no }}期</span>
            <span class="record-time">{{ formatTime(r.action_time) }}</span>
          </div>
          <NumberBall :lottery-no="r.lottery_no" />
        </div>
      </div>
      <div v-else class="loading">加载中...</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api'
import NumberBall from '../components/NumberBall.vue'

const route = useRoute()
const games = ref([])
const list = ref([])
const currentGame = ref(route.params.id || 'hk6')

function formatTime(t) {
  return String(t || '').replace('T', ' ').slice(0, 16)
}

async function loadGames() {
  try {
    const d = await api.getGameList()
    games.value = d.list || []
    if (!route.params.id && games.value.length) currentGame.value = games.value[0].game_no
    loadData()
  } catch (e) {}
}

async function loadData() {
  try {
    const d = await api.getOpenData({ gameNo: currentGame.value, limit: 50 })
    list.value = d.list || []
  } catch (e) {}
}

function switchGame(no) {
  currentGame.value = no
  localStorage.setItem('curlottery', no)
  loadData()
}

onMounted(loadGames)
watch(() => route.params.id, (v) => { if (v) { currentGame.value = v; loadData() } })
</script>

<style scoped>
.game-tabs { display: flex; gap: 6px; overflow-x: auto; margin-bottom: 10px; }
.game-tab { padding: 4px 12px; border-radius: 14px; font-size: 13px; cursor: pointer; background: #f0f0f0; white-space: nowrap; }
.game-tab.active { background: var(--primary); color: #fff; font-weight: 600; }

.record-list { display: flex; flex-direction: column; gap: 10px; }
.record-row { background: #fafafa; border-radius: 8px; padding: 10px; }
.record-row.newest { background: #f0fbf5; border: 1px solid #d0f0e0; }
.record-head { display: flex; justify-content: space-between; margin-bottom: 6px; }
.record-period { font-weight: 700; color: var(--primary); font-size: 14px; }
.record-time { font-size: 11px; color: #999; }
</style>

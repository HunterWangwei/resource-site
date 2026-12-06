<template>
  <div class="zoushi-page">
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

      <div v-if="list.length" class="trend-list">
        <div v-for="r in list" :key="r.id" class="trend-row">
          <div class="trend-period">{{ r.action_no }}</div>
          <div class="trend-balls">
            <span
              v-for="(n, i) in normalNums(r.lottery_no)"
              :key="i"
              class="tball"
              :class="waveClass(n)"
            >{{ n }}</span>
            <span class="tball special" :class="waveClass(specialNum(r.lottery_no))">{{ specialNum(r.lottery_no) }}</span>
          </div>
          <div class="trend-zodiac">{{ zodiacOf(specialNum(r.lottery_no)) }}</div>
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

const route = useRoute()
const games = ref([])
const list = ref([])
const currentGame = ref(route.params.id || 'hk6')
const zodiacMap = ref({})
const waveMap = ref({}) // 号码 -> 波色

function nums(s) { return String(s || '').split(/[+,，\s]+/).filter(Boolean) }
function normalNums(s) { const a = nums(s); return a.length > 1 ? a.slice(0, -1) : a }
function specialNum(s) { const a = nums(s); return a[a.length - 1] || '-' }

// 波色映射（六合彩标准：红17蓝16绿16）
const redWaves = [1,2,7,8,12,13,18,19,23,24,29,30,34,35,40,45,46]
const blueWaves = [3,4,9,10,14,15,20,25,26,31,36,37,41,42,47,48]
const greenWaves = [5,6,11,16,17,21,22,27,28,32,33,38,39,43,44,49]

function waveClass(n) {
  const num = parseInt(n, 10)
  if (redWaves.includes(num)) return 'red'
  if (blueWaves.includes(num)) return 'blue'
  if (greenWaves.includes(num)) return 'green'
  return ''
}

function zodiacOf(n) {
  if (!n || n === '-') return '-'
  for (const z of Object.values(zodiacMap.value)) {
    if (String(z.numbers || '').split(',').includes(String(n).padStart(2, '0'))) return z.zodiac
  }
  return '-'
}

async function loadGames() {
  try {
    const d = await api.getGameList(); games.value = d.list || []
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
async function loadZodiac() {
  try {
    const d = await api.getShengXiaoList()
    const arr = d.list || []
    if (!arr.length) return
    const latestYear = Math.max(...arr.map(y => y.year))
    zodiacMap.value = arr.filter(x => x.year === latestYear)
  } catch (e) {}
}
function switchGame(no) { currentGame.value = no; localStorage.setItem('curlottery', no); loadData() }

onMounted(() => { loadGames(); loadZodiac() })
watch(() => route.params.id, (v) => { if (v) { currentGame.value = v; loadData() } })
</script>

<style scoped>
.game-tabs { display: flex; gap: 6px; overflow-x: auto; margin-bottom: 10px; }
.game-tab { padding: 4px 12px; border-radius: 14px; font-size: 13px; cursor: pointer; background: #f0f0f0; white-space: nowrap; }
.game-tab.active { background: var(--primary); color: #fff; font-weight: 600; }

.trend-list { display: flex; flex-direction: column; }
.trend-row {
  display: flex; align-items: center; gap: 8px; padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}
.trend-period { width: 70px; font-size: 12px; color: #666; flex-shrink: 0; }
.trend-balls { display: flex; gap: 4px; flex-wrap: wrap; flex: 1; align-items: center; }
.tball {
  width: 26px; height: 26px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; color: #fff;
}
.tball.red { background: #d21e1e; }
.tball.blue { background: #2196f3; }
.tball.green { background: #10c366; }
.tball.special { border: 2px solid #333; }
.trend-zodiac { width: 34px; font-size: 13px; font-weight: 700; color: var(--primary); text-align: center; flex-shrink: 0; }
</style>

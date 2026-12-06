<template>
  <div class="cesu-page">
    <div class="card">
      <div class="section-title">测速</div>
      <div class="speed-result">
        <div class="speed-item">
          <span class="speed-label">站点状态</span>
          <span class="speed-value" :class="online ? 'ok' : 'fail'">{{ online ? '正常' : '异常' }}</span>
        </div>
        <div class="speed-item">
          <span class="speed-label">API 延迟</span>
          <span class="speed-value">{{ latency }}ms</span>
        </div>
      </div>
      <van-button round block type="primary" style="margin-top:12px;" @click="test">重新测速</van-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const online = ref(false)
const latency = ref(0)

async function test() {
  const start = Date.now()
  try {
    await api.getSysInfo()
    latency.value = Date.now() - start
    online.value = true
  } catch (e) {
    online.value = false
    latency.value = 0
  }
}

onMounted(test)
</script>

<style scoped>
.speed-result { display: flex; flex-direction: column; gap: 10px; }
.speed-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
.speed-label { font-size: 13px; color: #666; }
.speed-value { font-size: 13px; font-weight: 700; }
.speed-value.ok { color: #10c366; }
.speed-value.fail { color: #d21e1e; }
</style>

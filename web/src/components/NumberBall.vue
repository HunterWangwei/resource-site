<template>
  <div class="number-box">
    <span
      v-for="n in numbers"
      :key="n.key"
      :class="['ball', 'wave-' + waveOf(n.num), { special: n.last }]"
    >{{ pad(n.num) }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  // 号码字符串，如 "06,01,03,17,02,10,46"（最后一个为特码）
  lotteryNo: { type: String, default: '' }
})

// 六合彩标准波色
const RED = [1,2,7,8,12,13,18,19,23,24,29,30,34,35,40,45,46]
const BLUE = [3,4,9,10,14,15,20,25,26,31,36,37,41,42,47,48]
const GREEN = [5,6,11,16,17,21,22,27,28,32,33,38,39,43,44,49]

const numbers = computed(() => {
  const arr = String(props.lotteryNo || '').split(/[+,，\s]+/).filter(Boolean)
  return arr.map((n, i) => ({
    num: parseInt(n, 10),
    key: `${n}-${i}`,
    last: i === arr.length - 1 // 最后一个为特码
  }))
})

function waveOf(num) {
  if (RED.includes(num)) return 'red'
  if (BLUE.includes(num)) return 'blue'
  if (GREEN.includes(num)) return 'green'
  return 'green'
}

function pad(n) {
  return String(n).padStart(2, '0')
}
</script>

<style scoped>
.number-box { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }

/* 桌球样式号码球：纯色圆球 + 白色数字 + 高光 */
.ball {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  font-family: Arial, Helvetica, sans-serif;
  position: relative;
  box-shadow: inset -4px -6px 8px rgba(0,0,0,0.25), 0 1px 3px rgba(0,0,0,0.2);
  text-shadow: 0 1px 2px rgba(0,0,0,0.4);
}

/* 波色背景（桌球配色，带高光渐变） */
.ball.wave-red {
  background: radial-gradient(circle at 32% 28%, #ff7b6b, #e02e1e 55%, #a80f0f 100%);
}
.ball.wave-blue {
  background: radial-gradient(circle at 32% 28%, #6db3ff, #1e6fff 55%, #0b4bb8 100%);
}
.ball.wave-green {
  background: radial-gradient(circle at 32% 28%, #5fe89a, #0fa958 55%, #067a3c 100%);
}

/* 特码：加大 + 金色描边突出 */
.ball.special {
  width: 40px;
  height: 40px;
  font-size: 17px;
  border: 2px solid #ffd700;
  box-shadow: inset -4px -6px 8px rgba(0,0,0,0.25), 0 0 0 2px rgba(255,215,0,0.5), 0 2px 6px rgba(0,0,0,0.3);
}

/* 小尺寸（列表内） */
.ball.sm {
  width: 28px;
  height: 28px;
  font-size: 13px;
}
</style>

<template>
  <div class="maintenance">
    <div class="m-box">
      <div class="m-icon">⏳</div>
      <h2>网站维护中</h2>
      <p>请稍后再来</p>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.maintenance { min-height: 70vh; display: flex; align-items: center; justify-content: center; }
.m-box { text-align: center; }
.m-icon { font-size: 70px; }
.m-box h2 { margin: 16px 0 8px; color: #666; }
.m-box p { color: #999; }
</style>

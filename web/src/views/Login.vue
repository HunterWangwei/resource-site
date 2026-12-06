<template>
  <div class="login-page">
    <div class="card">
      <div class="section-title">登录</div>
      <van-form @submit="onSubmit">
        <van-cell-group inset>
          <van-field v-model="username" label="用户名" placeholder="请输入用户名" />
          <van-field v-model="password" type="password" label="密码" placeholder="请输入密码" />
        </van-cell-group>
        <div style="margin: 16px;">
          <van-button round block type="primary" native-type="submit">登录</van-button>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { showToast } from 'vant'

const username = ref('')
const password = ref('')

function onSubmit() {
  if (!username.value || !password.value) {
    showToast('请输入用户名和密码')
    return
  }
  showToast('演示环境，前台登录仅作展示')
}
</script>

<style scoped>
.login-page { padding-top: 8px; }
</style>

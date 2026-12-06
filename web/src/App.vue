<template>
  <div class="layout-container" :class="themeClass">
    <!-- 维护模式 -->
    <div v-if="maintenance" class="maintenance-page">
      <div class="m-box">
        <div class="m-icon">⏳</div>
        <h2>{{ maintenanceTip || '维护中' }}</h2>
      </div>
    </div>

    <template v-else>
      <!-- 公告栏 Notice -->
      <div v-if="config.FIsGg == 1 && notices.length" class="notice-bar">
        <div class="notice-scroll">
          <span class="notice-label">📢</span>
          <span v-for="n in notices" :key="n.id" class="notice-item">{{ n.title }}</span>
        </div>
      </div>

      <!-- 微信客服浮窗 TouchIcon -->
      <div v-if="config.FIsWX == 1 && wxList.length" class="touch-icon" @click="showWx = true">
        <span class="touch-icon-text">客服</span>
      </div>

      <!-- 企业微信浮窗 TouchIcon2 -->
      <div v-if="config.FIsQyWX == 1 && qywxList.length" class="touch-icon touch-icon2" @click="showQyWx = true">
        <span class="touch-icon-text">企微</span>
      </div>

      <!-- 子页面返回栏 -->
      <div v-if="showBack" class="back-bar">
        <span class="back-btn" @click="goBack">
          <van-icon name="arrow-left" />
          <span>返回</span>
        </span>
        <span class="back-title">{{ pageTitle }}</span>
        <span class="back-placeholder"></span>
      </div>

      <!-- 主内容 -->
      <div class="layout-content">
        <router-view v-slot="{ Component }">
          <keep-alive include="HomeIndex">
            <component :is="Component" :key="$route.fullPath" />
          </keep-alive>
        </router-view>
      </div>

      <!-- 底部 TabBar（route 模式：自动匹配高亮 + 路由跳转） -->
      <div class="layout-footer">
        <van-tabbar route active-color="#fff" inactive-color="#fff" :style="tabbarStyle">
          <van-tabbar-item replace to="/" icon="wap-home-o">首页</van-tabbar-item>
          <van-tabbar-item replace :to="`/record/${curlottery}`" icon="records">开奖历史</van-tabbar-item>
          <van-tabbar-item replace :to="`/video/${curlottery}`" icon="video-o">开奖直播</van-tabbar-item>
          <van-tabbar-item replace :to="`/gallery/${curlottery}`" icon="photo-o">图库</van-tabbar-item>
          <van-tabbar-item replace :to="`/zoushi/${curlottery}`" icon="chart-trending-o">走势图</van-tabbar-item>
        </van-tabbar>
      </div>

      <!-- 微信弹窗 -->
      <van-popup v-model:show="showWx" round class="wx-popup" position="bottom">
        <div class="pop-cpt">
          <div class="pop-cpt-bd">
            <div class="pop-cpt-con">
              <div class="wechat-img-wrapper" v-for="w in wxList" :key="w.id">
                <div class="erweima">📱</div>
                <div class="desc">
                  <span class="wechat-number">{{ w.wx_id }}</span>
                  <p>{{ w.tip }}</p>
                </div>
              </div>
            </div>
          </div>
          <div class="pop-cpt-close" @click="showWx = false">✕</div>
        </div>
      </van-popup>

      <!-- 企业微信弹窗 -->
      <van-popup v-model:show="showQyWx" round class="wx-popup" position="bottom">
        <div class="pop-cpt">
          <div class="pop-cpt-bd">
            <div class="pop-cpt-con">
              <div class="wechat-img-wrapper" v-for="w in qywxList" :key="w.id">
                <div class="erweima">📱</div>
                <div class="desc">
                  <span class="wechat-number">{{ w.wx_id }}</span>
                  <p>{{ w.tip }}</p>
                </div>
              </div>
            </div>
          </div>
          <div class="pop-cpt-close" @click="showQyWx = false">✕</div>
        </div>
      </van-popup>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from './api'

const route = useRoute()
const router = useRouter()
const config = ref({})
const notices = ref([])
const wxList = ref([])
const qywxList = ref([])
const maintenance = ref(false)
const maintenanceTip = ref('')
const showWx = ref(false)
const showQyWx = ref(false)
const curlottery = ref(localStorage.getItem('curlottery') || 'hk6')

const tabbarStyle = computed(() => ({
  maxWidth: '720px',
  left: '50%',
  transform: 'translate(-50%)',
  background: 'rgb(26, 187, 119)',
  height: '50px'
}))

const themeClass = computed(() => 'theme-' + (localStorage.getItem('skin') || 'bb111'))

// ===== 子页面返回栏 =====
const TAB_PATHS = ['record', 'video', 'gallery', 'zoushi']

const showBack = computed(() => {
  const p = route.path
  if (p === '/') return false
  const segs = p.split('/').filter(Boolean)
  // 主 TabBar 页：/record/hk6、/video/hk6、/gallery/hk6、/zoushi/hk6（两段且首段在 tab 内）
  if (segs.length === 2 && TAB_PATHS.includes(segs[0])) return false
  // 其余（/forum、/forum/48、/gallery/detail/1、/lottery-helper、/share-url…）都显示返回
  return true
})

const pageTitle = computed(() => (route.meta && route.meta.title) || '')

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

async function loadConfig() {
  try {
    const data = await api.getSysConfig()
    config.value = data.config || {}
    wxList.value = data.wx || []
    qywxList.value = data.qywx || []
    maintenance.value = config.value.Websitestatus == 1
    maintenanceTip.value = config.value.FMaintenanceTip || ''
  } catch (e) {
    console.error('加载系统配置失败', e)
  }
}

async function loadNotice() {
  try {
    const data = await api.getNoticeList()
    notices.value = data.list || []
  } catch (e) {}
}

// 首页 keep-alive 激活时刷新（保证后台发布后前端能拉到最新）
function onActivatedRefresh() {
  loadConfig()
  loadNotice()
}

onMounted(() => {
  loadConfig()
  loadNotice()
})

defineExpose({ onActivatedRefresh })
</script>

<style scoped>
.layout-container { padding-bottom: 50px; }

.maintenance-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; }
.m-box { text-align: center; }
.m-icon { font-size: 60px; }
.m-box h2 { color: #666; font-size: 18px; font-weight: 500; margin-top: 12px; }

.notice-bar { background: #fff8e6; padding: 6px 12px; font-size: 12px; color: #856404; overflow: hidden; white-space: nowrap; }
.notice-scroll { overflow: hidden; }
.notice-label { margin-right: 6px; }
.notice-item { margin-right: 20px; }

/* 子页面返回栏 */
.back-bar {
  position: sticky; top: 0; z-index: 95;
  display: flex; align-items: center;
  height: 44px; padding: 0 10px;
  background: #fff; border-bottom: 1px solid #f0f0f0;
}
.back-btn {
  display: flex; align-items: center; gap: 2px;
  font-size: 15px; color: #333; cursor: pointer;
  padding: 4px 6px; flex-shrink: 0;
}
.back-btn:active { opacity: 0.5; }
.back-title {
  flex: 1; text-align: center; font-size: 15px; font-weight: 600; color: #222;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.back-placeholder { width: 56px; flex-shrink: 0; }

.touch-icon {
  position: fixed; right: 8px; bottom: 120px; width: 48px; height: 48px;
  background: var(--primary); color: #fff; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  z-index: 99; box-shadow: 0 2px 10px rgba(0,0,0,0.2); cursor: pointer;
}
.touch-icon2 { bottom: 178px; }
.touch-icon-text { font-size: 11px; }

.layout-content { min-height: calc(100vh - 50px); }
.layout-footer { position: fixed; bottom: 0; left: 0; right: 0; z-index: 100; }

.wx-popup { border-radius: 12px 12px 0 0; }
.pop-cpt { padding: 20px; position: relative; }
.pop-cpt-con { display: flex; flex-direction: column; gap: 12px; }
.wechat-img-wrapper { display: flex; align-items: center; gap: 12px; }
.erweima { width: 90px; height: 90px; background: #f5f5f5; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 48px; flex-shrink: 0; }
.wechat-number { font-weight: 700; font-size: 15px; color: var(--primary); }
.desc p { font-size: 12px; color: #999; margin-top: 4px; }
.pop-cpt-close { position: absolute; top: 8px; right: 12px; font-size: 18px; color: #999; cursor: pointer; }
</style>

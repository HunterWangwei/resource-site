import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'HomeIndex', component: () => import('../views/Home.vue'), meta: { title: '首页', keepAlive: true } },
  { path: '/record/:id?', name: 'Record', component: () => import('../views/Record.vue'), meta: { title: '开奖记录' } },
  { path: '/video/:id?', name: 'Video', component: () => import('../views/Video.vue'), meta: { title: '开奖直播' } },
  { path: '/gallery/:id?', name: 'Gallery', component: () => import('../views/Gallery.vue'), meta: { title: '图库' } },
  { path: '/gallery/detail/:id', name: 'GalleryDetail', component: () => import('../views/GalleryDetail.vue'), meta: { title: '图库详情' } },
  { path: '/zoushi/:id?', name: 'Zoushi', component: () => import('../views/Zoushi.vue'), meta: { title: '走势图' } },
  { path: '/lottery-helper', name: 'LotteryHelper', component: () => import('../views/LotteryHelper.vue'), meta: { title: '工具箱' } },
  { path: '/forum/:id?', name: 'Forum', component: () => import('../views/Forum.vue'), meta: { title: '论坛' } },
  { path: '/login', name: 'Login', component: () => import('../views/Login.vue'), meta: { title: '登录' } },
  { path: '/cesu', name: 'Cesu', component: () => import('../views/Cesu.vue'), meta: { title: '测速' } },
  { path: '/share-url', name: 'ShareUrl', component: () => import('../views/ShareUrl.vue'), meta: { title: '分享' } },
  { path: '/maintenance', name: 'Maintenance', component: () => import('../views/Maintenance.vue'), meta: { title: '维护中' } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() { return { top: 0 } }
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - 六合彩图库论坛` : '六合彩图库论坛'
})

export default router

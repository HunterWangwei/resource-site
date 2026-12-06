import axios from 'axios'

// API 前缀（与原系统一致，走 /api 代理）
const baseURL = '/api'

const http = axios.create({
  baseURL,
  timeout: 10000
})

// 请求拦截：加时间戳防缓存（保证后台发布后前端拉到最新数据）
http.interceptors.request.use((config) => {
  config.params = { ...(config.params || {}), _t: Date.now() }
  return config
})

http.interceptors.response.use(
  (res) => {
    // 统一解包 { code, msg, data }
    const d = res.data
    if (d && typeof d === 'object' && 'code' in d) {
      return d.data !== undefined ? d.data : d
    }
    return d
  },
  (err) => {
    return Promise.reject(err)
  }
)

export default {
  // 系统配置
  getSysConfig: () => http.get('/system/sysconfig'),
  getSysInfo: () => http.get('/user/getSysInfo'),
  // 论坛
  getForumList: () => http.get('/forum/list'),
  getForumDetail: (id) => http.get('/forum/detail', { params: { id } }),
  // 开奖
  getOpenData: (params) => http.get('/open/data', { params }),
  getGameList: () => http.get('/game/list'),
  getOpenTime: () => http.get('/open/time'),
  // 公告
  getNoticeList: () => http.get('/notice/list'),
  // 导航
  getNavList: () => http.get('/nav/list'),
  // 资料
  getCmsTypes: () => http.get('/cms/types'),
  getCmsList: (params) => http.get('/cms/list', { params }),
  // 图库
  getGalleryList: (params) => http.get('/gallery/list', { params }),
  // 广告
  getGgList: () => http.get('/gg/list'),
  // 分享
  getShareList: () => http.get('/share/list'),
  // 生肖五行
  getShengXiaoList: () => http.get('/shengxiao/list'),
  getWuXingList: () => http.get('/wuxing/list'),
  getYearZodiac: () => http.get('/yearzodiac/list')
}

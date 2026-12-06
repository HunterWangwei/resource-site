import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import Vant from 'vant'
import 'vant/lib/index.css'
import '@vant/icons/src/index.less'
import { Tabbar, TabbarItem, Icon, Popup, Button, Field, CellGroup, Form, showToast, Toast } from 'vant'
import './style.css'

const app = createApp(App)
app.use(router)
app.use(Vant)
// 注册图标组件（Vant 4 图标需显式引入）
app.use(Icon)
app.use(Tabbar)
app.use(TabbarItem)
app.use(Popup)
app.use(Button)
app.use(Field)
app.use(CellGroup)
app.use(Form)
app.mount('#app')

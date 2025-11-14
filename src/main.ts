import { createApp } from 'vue'
// 引入全局api请求方法
import request from '@/config/axios'
// 引入unocss css
import '@/plugins/unocss'

// 导入全局的svg图标
import '@/plugins/svgIcon'

// 初始化多语言
import { setupI18n } from '@/plugins/vueI18n'

// 引入状态管理
import { setupStore } from '@/store'

// 全局组件
import { setupGlobCom } from '@/components'

// 引入 element-plus
import { setupElementPlus } from '@/plugins/elementPlus'

// 引入动态表单插件
import MForm3 from '@/../lib/MForm/designer.umd.js'
import '../lib/MForm/designer.style.css'
import ElementPlus, { dayjs, ElDialog } from 'element-plus'
import 'element-plus/dist/index.css'
import {registerIcon} from '@/utils/el-icons'
import SvgIcon from '@/components/svgIcon/index.vue'  //svg组件

import JsBridge from "./utils/JsBridge"
if (typeof window !== 'undefined') {
  window.$jsbridge = JsBridge;
  window.$req = request
  if(/(android)/i.test(navigator.userAgent)){
    window.$isApp = true
  }else{
    window.$isApp = false
  }
}

// 引入 form-create
// import { setupFormCreate } from '@/plugins/formCreate'

// 引入全局样式
import '@/styles/index.scss'

// 引入流程设计样式
import '@/styles/bpmn.css'

// 引入动画
import '@/plugins/animate.css'

// 路由
import router, { setupRouter } from '@/router'

// 权限
import { setupAuth } from '@/directives'



import App from './App.vue'

import './permission'

import '@/plugins/tongji' // 百度统计
import Logger from '@/utils/Logger'

import VueDOMPurifyHTML from 'vue-dompurify-html' // 解决v-html 的安全隐患

import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import duration from 'dayjs/plugin/duration'

dayjs.extend(duration)

// 创建实例
const setupAll = async () => {
  const app = createApp(App)
  registerIcon(app)
  app.component('svg-icon', SvgIcon)

  await setupI18n(app)

  setupStore(app)

  setupGlobCom(app)

  setupElementPlus(app)

  // setupFormCreate(app)

  setupRouter(app)

  setupAuth(app)

  await router.isReady()

  for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
  }

  ElDialog.props.closeOnClickModal.default = false;
  app.use(VueDOMPurifyHTML)
  app.use(ElementPlus)
  app.use(MForm3)  //同时注册了m-form-designer、m-form-render等组件
  app.config.globalProperties.$dayjs = dayjs

  app.mount('#app')
}

setupAll()

Logger.prettyPrimary(`欢迎使用`, import.meta.env.VITE_APP_TITLE)

import 'element-plus/dist/index.css'
import './styles.css'

import { ElButton, ElEmpty, ElIcon, ElInput, ElOption, ElSelect, ElSwitch } from 'element-plus'
import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import { router } from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)

for (const component of [ElButton, ElEmpty, ElIcon, ElInput, ElOption, ElSelect, ElSwitch]) {
  app.use(component)
}

app.mount('#app')

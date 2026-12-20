import { createApp } from 'vue'
import '@pedromagalhaes/nau-lib-ui/base.css'
import '@pedromagalhaes/nau-lib-ui/components.css'
import App from './App.vue'
import { createAppRouter } from './router'

createApp(App).use(createAppRouter()).mount('#app')

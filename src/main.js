import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './assets/main.css'
import BaseIcon from '@/components/ui/icon/BaseIcon.vue'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'



import App from './App.vue'
import router from './router'
import i18n from './i18n'
import { useAuthStore } from '@/stores/auth/auth.js'


const app = createApp(App)
const pinia = createPinia()

app.component('BaseIcon', BaseIcon)
app.use(Toast, {
  position: 'top-right',
  timeout: 2000,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  hideProgressBar: false
})

app.use(pinia)
app.use(router)
app.use(i18n)

const authStore = useAuthStore()
authStore.initializeAuth()


app.mount('#app')


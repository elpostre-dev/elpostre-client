import Vue from 'vue'
import App from './App.vue'
import router from './router'
import axios from 'axios'
import store from './store'
import vuetify from './plugins/vuetify'
import { mixs } from '@/mixins';
import 'vue-toastification/dist/index.css';
import Toast from 'vue-toastification';


Vue.config.productionTip = false

// set axios as global var
window.DB = axios

// Sesión vencida: cualquier 401 con sesión abierta lleva a Login una sola vez,
// en lugar de dejar cada pantalla fallando en silencio.
axios.interceptors.response.use(
  res => res,
  err => {
    const status = err.response && err.response.status
    const isLogin = err.config && /\/auth\/login$/.test(err.config.url || '')
    if (status === 401 && !isLogin && store.state.loggedIn) {
      Vue.prototype.$toast.error('Tu sesión terminó. Inicia sesión de nuevo.', {
        id: 'sesion-vencida',
        timeout: 4000,
      })
      store.dispatch('logout')
    }
    return Promise.reject(err)
  }
)

// mixin for alerts
Vue.mixin(mixs)

// alerts
Vue.use(Toast, {
  transition: 'Vue-Toastification__bounce',
  maxToasts: 20,
  newestOnTop: true
})




// URL de la API. En local: crear .env.local con VUE_APP_API_URL=http://127.0.0.1:3001/api/v1
window.URI =
  process.env.VUE_APP_API_URL ||
  'https://quiet-leandra-elpostre-a2b95fa0.koyeb.app/api/v1'

new Vue({
  router,
  store,
  vuetify,
  render: function (h) { return h(App) }
}).$mount('#app')

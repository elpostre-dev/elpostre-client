import Vue from 'vue'
import VueRouter from 'vue-router'
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Catalogo from '../views/Catalogo.vue'
import Store from '@/store';

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/catalogo',
    name: 'Catalogo',
    component: Catalogo,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  // Cualquier dirección desconocida regresa a Pedidos (o a Login sin sesión)
  { path: '*', redirect: '/' }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})


router.beforeEach((to, from, next) => {
  if (to.matched.some(m => m.meta.requiresAuth)) {
    if (Store.state.loggedIn && Store.state.sToken != '') {
      next();
    } else {
      next({ path: '/login' });
    }
  } else {
    next();
  }
});


export default router

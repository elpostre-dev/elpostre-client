# elpostre-client

Frontend del sistema de pedidos de temporada de El Postre (Vue 2 + Vuetify 2 + Vuex).
En producción está en **Netlify** (https://elpostrepedidos.netlify.app) y se publica solo con cada push a `main`.

La documentación general está en `DOCUMENTACION.md`, en la carpeta que contiene los dos repos.

## Requisitos

- Node.js 16 (Vue CLI 4 / webpack 4). Con Node 17 o superior el build falla con `ERR_OSSL_EVP_UNSUPPORTED`; en ese caso usa `NODE_OPTIONS=--openssl-legacy-provider`.
- El backend (`elpostre-server`) corriendo en local, o usar la API de producción.

## Correr en local

```bash
npm install
```

Crea `.env.local` (ya está ignorado por git) para que el front use tu API local:

```bash
echo "VUE_APP_API_URL=http://127.0.0.1:3001/api/v1" > .env.local
```

Sin ese archivo, el front usa la API de **producción** en Koyeb.

```bash
npm run serve
```

Abre http://localhost:8080. Para levantar el backend local, ver el README de `elpostre-server`. Con `NODE_ENV=development` el backend ya acepta `localhost:8080` en CORS.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run serve` | Servidor de desarrollo con recarga en caliente (http://localhost:8080) |
| `npm run build` | Build de producción en `dist/` (lo que publica Netlify) |

## Estructura (equivalencias con React)

```
src/main.js                 Arranque; define window.URI (URL de la API) y axios global (window.DB)
src/router/index.js         Rutas "/" (protegida) y "/login"
src/store/index.js          Vuex (≈ Redux/Zustand): token y sesión, guardados en localStorage
src/views/Home.vue          Lista de pedidos: buscador, filtros, etiquetas de pago, impresiones PDF
src/views/Login.vue
src/components/CreateOrder.vue   Alta de pedido (canal, anticipo opcional)
src/components/EditOrder.vue     Edición (el folio no cambia; pagos solo desde el detalle)
src/components/PaymentsDialog.vue  Detalle e historial de pagos, registrar pago, liquidar saldo
src/utils/pedidos.js        Constantes (canales, métodos de pago) y helpers (money, normalizar)
```

En un archivo `.vue`:

| Vue | React |
|---|---|
| `data()` | `useState` |
| `computed` | `useMemo` |
| `watch` | `useEffect` con dependencias |
| `props` | `props` |
| `this.$emit('evento')` | llamar a un prop `onEvento` |
| `v-if`, `v-for` | `cond && <X/>`, `.map()` |

## Publicar

Merge o push a `main`: Netlify hace `npm run build` y publica `dist/`. Como el router usa modo `history`, Netlify necesita la regla de redirect `/* → /index.html 200`.

Si el backend agrega campos o endpoints nuevos, publica primero el backend (y sus migraciones) y después el front.

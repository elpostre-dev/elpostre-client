<template>
    <v-app>
        <v-app-bar app color="primary" dark elevate-on-scroll>
            <v-toolbar-title class="text-no-wrap titulo-app"
                >El Postre Pedidos</v-toolbar-title
            >
            <v-spacer></v-spacer>
            <template v-if="loggedIn">
                <v-btn text to="/" exact class="mr-1">Pedidos</v-btn>
                <v-btn text to="/catalogo" class="mr-2">Catálogo</v-btn>
                <v-btn text @click="logout()">
                    <v-icon left small>mdi-logout</v-icon>Cerrar sesión
                </v-btn>
            </template>
        </v-app-bar>
        <v-main>
            <router-view />
        </v-main>
    </v-app>
</template>

<script>
import { mapState, mapActions } from 'vuex'
export default {
    name: 'App',
    computed: mapState({
        loggedIn: 'loggedIn',
    }),
    methods: {
        ...mapActions(['logout']),
    },
}
</script>

<style>
* {
    font-family: 'Poppins', sans-serif;
}

.titulo-app {
    font-weight: 600;
    letter-spacing: -0.01em;
}

/* Botones en tipo oración: se leen mejor que en mayúsculas espaciadas */
.v-btn {
    text-transform: none !important;
    letter-spacing: 0 !important;
    font-weight: 500;
}

/* Cifras alineadas en columnas de dinero, folios y horas */
.v-data-table td,
.v-data-table th,
.monto {
    font-variant-numeric: tabular-nums;
}

/* Foco visible al navegar con teclado */
.v-btn:focus-visible {
    outline: 2px solid #1976d2;
    outline-offset: 2px;
}

.theme--dark.v-btn--active::before {
    opacity: 0 !important;
}

/* Sección actual en la barra superior */
.v-app-bar .v-btn--active.v-btn--text {
    border-bottom: 2px solid white;
    border-radius: 0;
}

/* Movimiento reducido: sin deslizamientos ni rebotes, solo cambios inmediatos */
@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
    }
}
</style>

<template>
    <v-app>
        <v-app-bar app color="primary" dark elevate-on-scroll>
            <v-toolbar-title class="text-no-wrap">El Postre Pedidos</v-toolbar-title>
            <v-spacer></v-spacer>
            <template v-if="loggedIn">
                <v-btn text to="/" exact class="mr-1">Pedidos</v-btn>
                <v-btn text to="/catalogo" class="mr-2">Catálogo</v-btn>
            </template>
            <v-btn v-if="!loggedIn" color="primary" depressed to="/login"
                >Login</v-btn
            >

            <v-btn v-else color="primary" depressed @click="logout()"
                >Logout</v-btn
            >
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

    data: () => ({
        sucursales: ['Mississippi', 'Lomas'],
        sucursal: '',
    }),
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

.theme--dark.v-btn--active::before {
    opacity: 0 !important;
}

/* Sección actual en la barra superior */
.v-app-bar .v-btn--active.v-btn--text {
    border-bottom: 2px solid white;
    border-radius: 0;
}
</style>

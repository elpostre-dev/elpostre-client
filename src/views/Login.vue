<template>
    <v-container fill-height class="justify-center">
        <v-card class="login-card pa-8" elevation="3">
            <h1 class="login-titulo">Inicia sesión</h1>
            <p class="login-sub">Usa la cuenta de tu sucursal.</p>
            <v-form ref="form" v-model="valid" @submit.prevent="login">
                <v-text-field
                    v-model="sEmail"
                    label="Correo"
                    type="email"
                    autocomplete="username"
                    prepend-inner-icon="mdi-account"
                    outlined
                    autofocus
                    :rules="notEmptyRules"
                    :disabled="loading"
                ></v-text-field>
                <v-text-field
                    v-model="sPassword"
                    label="Contraseña"
                    :type="verPassword ? 'text' : 'password'"
                    autocomplete="current-password"
                    prepend-inner-icon="mdi-lock"
                    :append-icon="verPassword ? 'mdi-eye-off' : 'mdi-eye'"
                    @click:append="verPassword = !verPassword"
                    outlined
                    :rules="notEmptyRules"
                    :disabled="loading"
                ></v-text-field>
                <v-alert
                    v-if="error"
                    type="error"
                    text
                    dense
                    class="mb-4"
                    >{{ error }}</v-alert
                >
                <v-btn
                    type="submit"
                    color="primary"
                    block
                    large
                    depressed
                    :disabled="!valid"
                    :loading="loading"
                    >Entrar</v-btn
                >
            </v-form>
        </v-card>
    </v-container>
</template>

<script>
export default {
    name: 'Login',
    data() {
        return {
            sEmail: '',
            sPassword: '',
            verPassword: false,
            loading: false,
            valid: false,
            error: '',
            notEmptyRules: [value => !!value || 'Campo requerido'],
        }
    },
    beforeMount() {
        if (this.$store.state.loggedIn) {
            this.$router.push({ name: 'Home' })
        }
    },
    watch: {
        // el aviso de error se quita en cuanto el usuario corrige
        sEmail() {
            this.error = ''
        },
        sPassword() {
            this.error = ''
        },
    },
    methods: {
        login() {
            if (!this.valid || this.loading) return
            this.loading = true
            this.error = ''
            DB.post(`${URI}/auth/login`, {
                email: this.sEmail.trim(),
                password: this.sPassword,
            })
                .then(res => {
                    this.$store.commit('setLoggedIn', true)
                    this.$store.commit('setToken', res.data.token)
                    this.$router.push({ name: 'Home' })
                })
                .catch(err => {
                    this.$store.commit('setLoggedIn', false)
                    // credenciales incorrectas vs. sin conexión: mensajes distintos
                    this.error = err.response
                        ? 'Correo o contraseña incorrectos.'
                        : 'No hay conexión con el servidor. Intenta de nuevo.'
                })
                .finally(() => {
                    this.loading = false
                })
        },
    },
}
</script>

<style scoped>
.login-card {
    width: 100%;
    max-width: 420px;
}

.login-titulo {
    font-size: 1.6rem;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.02em;
    margin-bottom: 4px;
}

.login-sub {
    color: rgba(0, 0, 0, 0.6);
    margin-bottom: 24px;
}
</style>

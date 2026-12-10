<template>
    <v-card>
        <v-card-title class="confirm-titulo">{{ title }}</v-card-title>
        <v-card-text v-if="message" class="confirm-texto">{{
            message
        }}</v-card-text>
        <v-card-actions class="px-6 pb-4">
            <v-spacer></v-spacer>
            <v-btn text :disabled="loading" @click="$emit('close-dialog')"
                >Cancelar</v-btn
            >
            <v-btn
                :color="color"
                depressed
                dark
                :loading="loading"
                @click="!loading && $emit('confirm')"
                >{{ confirmText }}</v-btn
            >
        </v-card-actions>
    </v-card>
</template>

<script>
// Confirmación genérica: nombra el elemento afectado, Cancelar discreto y la
// acción con color según su efecto (rojo = borrar, verde = entregar).
export default {
    name: 'ConfirmDialog',
    props: {
        title: { type: String, default: '¿Quieres continuar?' },
        message: { type: String, default: '' },
        confirmText: { type: String, default: 'Confirmar' },
        color: { type: String, default: 'error' },
        loading: { type: Boolean, default: false },
    },
}
</script>

<style scoped>
.confirm-titulo {
    word-break: normal;
    font-weight: 600;
    line-height: 1.35;
}
.confirm-texto {
    color: rgba(0, 0, 0, 0.7) !important;
}
</style>

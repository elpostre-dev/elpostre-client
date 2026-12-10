<template>
    <v-card>
        <v-card-title class="text-break">{{ title }}</v-card-title>
        <v-card-text v-if="message">{{ message }}</v-card-text>
        <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn @click="$emit('close-dialog')" text>Cancelar</v-btn>
            <v-btn
                @click="$emit('confirm')"
                color="error"
                depressed
                :loading="loading"
                >{{ confirmText }}</v-btn
            >
        </v-card-actions>
    </v-card>
</template>

<script>
// Diálogo genérico de confirmación (basado en DeleteOrder.vue)
export default {
    name: 'ConfirmDelete',
    props: {
        title: { type: String, default: '¿Quieres borrarlo?' },
        message: { type: String, default: '' },
        confirmText: { type: String, default: 'Borrar' },
        loading: { type: Boolean, default: false },
    },
}
</script>

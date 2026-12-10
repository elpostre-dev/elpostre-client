<template>
    <v-card>
        <v-card-title>
            <span>{{ category ? 'Editar categoría' : 'Nueva categoría' }}</span>
            <v-spacer></v-spacer>
            <v-btn icon @click="closeDialog" :disabled="saving" aria-label="Cerrar" title="Cerrar"><v-icon>mdi-close</v-icon></v-btn>
        </v-card-title>
        <v-card-text>
            <v-form ref="form" v-model="valid" @submit.prevent="guardar">
                <v-text-field
                    v-model="sName"
                    label="Nombre*"
                    :rules="nameRules"
                    autofocus
                ></v-text-field>
                <v-switch
                    v-if="category"
                    v-model="bActive"
                    label="Activa (visible al crear pedidos)"
                    inset
                ></v-switch>
            </v-form>
        </v-card-text>
        <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn text @click="closeDialog" :disabled="saving">Cancelar</v-btn>
            <v-btn
                color="primary"
                depressed
                :disabled="!valid"
                :loading="saving"
                @click="guardar"
                >Guardar</v-btn
            >
        </v-card-actions>
    </v-card>
</template>

<script>
import { authHeaders } from '@/utils/pedidos'

// Crear o editar una categoría. Si recibe `category`, edita; si no, crea.
export default {
    name: 'CategoryForm',
    props: {
        category: { type: Object, default: null },
    },
    data: () => ({
        valid: false,
        saving: false,
        sName: '',
        bActive: true,
        nameRules: [v => !!(v && v.trim()) || 'El nombre es obligatorio'],
    }),
    watch: {
        saving(v) {
            this.$emit('saving', v)
        },
        // El diálogo reutiliza el componente: recargar al cambiar de categoría
        category: {
            immediate: true,
            handler(c) {
                this.sName = c ? c.sName : ''
                this.bActive = c ? c.bActive : true
                if (this.$refs.form) this.$refs.form.resetValidation()
            },
        },
    },
    methods: {
        closeDialog() {
            // no cerrar a medio guardado: el padre refresca la tabla con 'saved'
            if (!this.saving) this.$emit('close-dialog')
        },
        guardar() {
            if (!this.$refs.form.validate() || this.saving) return
            this.saving = true
            const body = { sName: this.sName.trim() }
            const req = this.category
                ? DB.put(
                      `${URI}/categories/${this.category.sCategoryId}`,
                      { ...body, bActive: this.bActive },
                      authHeaders(this.$store)
                  )
                : DB.post(`${URI}/categories`, body, authHeaders(this.$store))
            req.then(() => {
                this.mixSuccess(
                    this.category ? 'Categoría actualizada.' : 'Categoría creada.'
                )
                this.$emit('saved')
            })
                .catch(err => {
                    this.mixError(
                        (err.response && err.response.data.message) ||
                            'No se pudo guardar la categoría.'
                    )
                })
                .finally(() => {
                    this.saving = false
                })
        },
    },
}
</script>

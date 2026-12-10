<template>
    <v-card>
        <v-card-title>
            <span>{{ product ? 'Editar producto' : 'Nuevo producto' }}</span>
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
                <v-select
                    v-model="sCategoryId"
                    :items="categoryItems"
                    item-text="label"
                    item-value="sCategoryId"
                    label="Categoría*"
                    :rules="categoryRules"
                ></v-select>
                <v-text-field
                    v-model="dPrice"
                    label="Precio*"
                    type="number"
                    min="0"
                    step="1"
                    hint="Pesos enteros, sin centavos"
                    prefix="$"
                    :rules="priceRules"
                ></v-text-field>
                <v-switch
                    v-if="product"
                    v-model="bActive"
                    label="Activo (visible al crear pedidos)"
                    inset
                ></v-switch>
                <div v-if="product" class="nota">
                    Cambiar el precio no modifica los pedidos ya registrados.
                </div>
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

// Crear o editar un producto. Si recibe `product`, edita; si no, crea.
export default {
    name: 'ProductForm',
    props: {
        product: { type: Object, default: null },
        categories: { type: Array, default: () => [] },
        // categoría preseleccionada al crear (filtro actual de la tabla)
        defaultCategoryId: { type: String, default: null },
    },
    data: () => ({
        valid: false,
        saving: false,
        sName: '',
        sCategoryId: null,
        dPrice: '',
        bActive: true,
        nameRules: [v => !!(v && v.trim()) || 'El nombre es obligatorio'],
        categoryRules: [v => !!v || 'Selecciona una categoría'],
        priceRules: [
            v => (v !== '' && v !== null) || 'El precio es obligatorio',
            v => (!isNaN(Number(v)) && Number(v) >= 0) || 'Precio inválido',
            // los totales y pagos de los pedidos son en pesos enteros
            v => Number.isInteger(Number(v)) || 'Sin centavos (pesos enteros)',
        ],
    }),
    computed: {
        categoryItems() {
            return this.categories.map(c => ({
                sCategoryId: c.sCategoryId,
                label: c.bActive ? c.sName : `${c.sName} (inactiva)`,
            }))
        },
    },
    watch: {
        saving(v) {
            this.$emit('saving', v)
        },
        product: {
            immediate: true,
            handler(p) {
                this.sName = p ? p.sName : ''
                this.sCategoryId = p ? p.sCategoryId : this.defaultCategoryId
                this.dPrice = p ? Number(p.dPrice) : ''
                this.bActive = p ? p.bActive : true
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
            const body = {
                sName: this.sName.trim(),
                sCategoryId: this.sCategoryId,
                dPrice: Number(this.dPrice),
            }
            const req = this.product
                ? DB.put(
                      `${URI}/products/${this.product.sProductId}`,
                      { ...body, bActive: this.bActive },
                      authHeaders(this.$store)
                  )
                : DB.post(`${URI}/products`, body, authHeaders(this.$store))
            req.then(() => {
                this.mixSuccess(
                    this.product ? 'Producto actualizado.' : 'Producto creado.'
                )
                this.$emit('saved')
            })
                .catch(err => {
                    this.mixError(
                        (err.response && err.response.data.message) ||
                            'No se pudo guardar el producto.'
                    )
                })
                .finally(() => {
                    this.saving = false
                })
        },
    },
}
</script>

<style scoped>
.nota {
    font-size: 0.8rem;
    color: rgba(0, 0, 0, 0.6);
}
</style>

<template>
    <v-container class="pagina">
        <v-card>
            <v-card-title>
                <span>Catálogo</span>
            </v-card-title>
            <v-tabs v-model="tab">
                <v-tab>Productos</v-tab>
                <v-tab>Categorías</v-tab>
            </v-tabs>

            <v-tabs-items v-model="tab">
                <!-- PRODUCTOS -->
                <v-tab-item>
                    <v-card-text>
                        <div class="filtros">
                            <v-text-field
                                v-model="searchProd"
                                prepend-inner-icon="mdi-magnify"
                                label="Buscar producto..."
                                clearable
                                outlined
                                dense
                                hide-details
                                class="buscador"
                            ></v-text-field>
                            <v-select
                                v-model="filtroCategoria"
                                :items="opcionesCategoria"
                                item-text="label"
                                item-value="value"
                                label="Categoría"
                                outlined
                                dense
                                hide-details
                                class="filtroSelect"
                            ></v-select>
                            <v-checkbox
                                v-model="mostrarInactivosProd"
                                label="Mostrar inactivos"
                                hide-details
                                dense
                                class="mt-0"
                            ></v-checkbox>
                            <v-spacer></v-spacer>
                            <v-btn
                                color="primary"
                                @click="abrirProducto(null)"
                                :disabled="!categorias.length"
                                >Nuevo producto</v-btn
                            >
                        </div>
                        <v-data-table
                            :headers="headersProd"
                            :items="productosFiltrados"
                            item-key="sProductId"
                            class="elevation-1"
                            :loading="cargando"
                            :items-per-page="25"
                            :footer-props="{
                                'items-per-page-text': 'Filas por página:',
                                'items-per-page-options': [10, 25, 50, -1],
                                'items-per-page-all-text': 'Todas',
                            }"
                            no-data-text="No hay productos"
                            no-results-text="Sin resultados"
                            loading-text="Cargando..."
                        >
                            <template v-slot:item.sName="{ item }">
                                <span :class="{ inactivo: !item.bActive }">{{
                                    item.sName
                                }}</span>
                            </template>
                            <template v-slot:item.dPrice="{ item }">
                                {{ money(item.dPrice) }}
                            </template>
                            <template v-slot:item.bActive="{ item }">
                                <v-chip
                                    small
                                    label
                                    text-color="white"
                                    :color="item.bActive ? 'green' : 'grey'"
                                    >{{ item.bActive ? 'Activo' : 'Inactivo' }}</v-chip
                                >
                            </template>
                            <template v-slot:item.actions="{ item }">
                                <div class="acciones">
                                    <v-icon
                                        @click="abrirProducto(item)"
                                        title="Editar"
                                        >mdi-pencil</v-icon
                                    >
                                    <v-icon
                                        v-if="item.bActive"
                                        @click="confirmarBorrado('producto', item)"
                                        title="Borrar"
                                        >mdi-trash-can</v-icon
                                    >
                                    <v-icon
                                        v-else
                                        @click="reactivar('producto', item)"
                                        title="Reactivar"
                                        >mdi-restore</v-icon
                                    >
                                </div>
                            </template>
                        </v-data-table>
                    </v-card-text>
                </v-tab-item>

                <!-- CATEGORÍAS -->
                <v-tab-item>
                    <v-card-text>
                        <div class="filtros">
                            <v-text-field
                                v-model="searchCat"
                                prepend-inner-icon="mdi-magnify"
                                label="Buscar categoría..."
                                clearable
                                outlined
                                dense
                                hide-details
                                class="buscador"
                            ></v-text-field>
                            <v-checkbox
                                v-model="mostrarInactivosCat"
                                label="Mostrar inactivas"
                                hide-details
                                dense
                                class="mt-0"
                            ></v-checkbox>
                            <v-spacer></v-spacer>
                            <v-btn color="primary" @click="abrirCategoria(null)"
                                >Nueva categoría</v-btn
                            >
                        </div>
                        <v-data-table
                            :headers="headersCat"
                            :items="categoriasFiltradas"
                            item-key="sCategoryId"
                            class="elevation-1"
                            :loading="cargando"
                            :items-per-page="25"
                            :footer-props="{
                                'items-per-page-text': 'Filas por página:',
                                'items-per-page-options': [10, 25, 50, -1],
                                'items-per-page-all-text': 'Todas',
                            }"
                            no-data-text="No hay categorías"
                            no-results-text="Sin resultados"
                            loading-text="Cargando..."
                        >
                            <template v-slot:item.sName="{ item }">
                                <span :class="{ inactivo: !item.bActive }">{{
                                    item.sName
                                }}</span>
                            </template>
                            <template v-slot:item.bActive="{ item }">
                                <v-chip
                                    small
                                    label
                                    text-color="white"
                                    :color="item.bActive ? 'green' : 'grey'"
                                    >{{ item.bActive ? 'Activa' : 'Inactiva' }}</v-chip
                                >
                            </template>
                            <template v-slot:item.actions="{ item }">
                                <div class="acciones">
                                    <v-icon
                                        @click="verProductos(item)"
                                        title="Ver productos"
                                        >mdi-format-list-bulleted</v-icon
                                    >
                                    <v-icon
                                        @click="abrirCategoria(item)"
                                        title="Editar"
                                        >mdi-pencil</v-icon
                                    >
                                    <v-icon
                                        v-if="item.bActive"
                                        @click="confirmarBorrado('categoria', item)"
                                        title="Borrar"
                                        >mdi-trash-can</v-icon
                                    >
                                    <v-icon
                                        v-else
                                        @click="reactivar('categoria', item)"
                                        title="Reactivar"
                                        >mdi-restore</v-icon
                                    >
                                </div>
                            </template>
                        </v-data-table>
                    </v-card-text>
                </v-tab-item>
            </v-tabs-items>
        </v-card>

        <v-dialog v-model="bProducto" max-width="500" :persistent="formSaving">
            <product-form
                :key="formKey"
                :product="productoSel"
                :categories="categorias"
                :default-category-id="filtroCategoria"
                @close-dialog="bProducto = false"
                @saved="guardado('bProducto')"
                @saving="formSaving = $event"
            />
        </v-dialog>

        <v-dialog v-model="bCategoria" max-width="450" :persistent="formSaving">
            <category-form
                :key="formKey"
                :category="categoriaSel"
                @close-dialog="bCategoria = false"
                @saved="guardado('bCategoria')"
                @saving="formSaving = $event"
            />
        </v-dialog>

        <v-dialog v-model="bBorrar" max-width="450">
            <confirm-delete
                :title="borrarTitulo"
                :message="borrarMensaje"
                :loading="borrando"
                @close-dialog="bBorrar = false"
                @confirm="borrar"
            />
        </v-dialog>
    </v-container>
</template>

<script>
import { mapActions } from 'vuex'
import ProductForm from '@/components/ProductForm.vue'
import CategoryForm from '@/components/CategoryForm.vue'
import ConfirmDelete from '@/components/ConfirmDelete.vue'
import { authHeaders, money, normalizar } from '@/utils/pedidos'

export default {
    name: 'Catalogo',
    components: { ProductForm, CategoryForm, ConfirmDelete },
    data: () => ({
        tab: 0,
        cargando: false,
        categorias: [],
        productos: [],
        searchProd: '',
        searchCat: '',
        filtroCategoria: null,
        mostrarInactivosProd: false,
        mostrarInactivosCat: false,
        // diálogos
        formKey: 0,
        formSaving: false,
        bProducto: false,
        productoSel: null,
        bCategoria: false,
        categoriaSel: null,
        bBorrar: false,
        borrando: false,
        borrarTipo: null,
        borrarItem: null,
        headersProd: [
            { text: 'Producto', value: 'sName' },
            { text: 'Categoría', value: 'categoria' },
            { text: 'Precio', value: 'dPrice', align: 'end' },
            { text: 'Estado', value: 'bActive' },
            { text: 'Acciones', value: 'actions', sortable: false },
        ],
        headersCat: [
            { text: 'Categoría', value: 'sName' },
            { text: 'Productos activos', value: 'nProductos', align: 'end' },
            { text: 'Estado', value: 'bActive' },
            { text: 'Acciones', value: 'actions', sortable: false },
        ],
    }),
    computed: {
        nombreCategoria() {
            const m = {}
            this.categorias.forEach(c => (m[c.sCategoryId] = c.sName))
            return m
        },
        opcionesCategoria() {
            return [
                { label: 'Todas', value: null },
                ...this.categorias.map(c => ({
                    label: c.bActive ? c.sName : `${c.sName} (inactiva)`,
                    value: c.sCategoryId,
                })),
            ]
        },
        productosFiltrados() {
            const q = normalizar(this.searchProd)
            return this.productos
                .filter(p => this.mostrarInactivosProd || p.bActive)
                .filter(
                    p =>
                        !this.filtroCategoria ||
                        p.sCategoryId === this.filtroCategoria
                )
                .map(p => ({
                    ...p,
                    dPrice: Number(p.dPrice),
                    categoria: this.nombreCategoria[p.sCategoryId] || '—',
                }))
                .filter(
                    p =>
                        !q ||
                        normalizar(p.sName).includes(q) ||
                        normalizar(p.categoria).includes(q)
                )
        },
        categoriasFiltradas() {
            const q = normalizar(this.searchCat)
            const conteo = {}
            this.productos
                .filter(p => p.bActive)
                .forEach(
                    p => (conteo[p.sCategoryId] = (conteo[p.sCategoryId] || 0) + 1)
                )
            return this.categorias
                .filter(c => this.mostrarInactivosCat || c.bActive)
                .filter(c => !q || normalizar(c.sName).includes(q))
                .map(c => ({ ...c, nProductos: conteo[c.sCategoryId] || 0 }))
        },
        borrarTitulo() {
            if (!this.borrarItem) return ''
            return this.borrarTipo === 'producto'
                ? `¿Borrar el producto "${this.borrarItem.sName}"?`
                : `¿Borrar la categoría "${this.borrarItem.sName}"?`
        },
        borrarMensaje() {
            return this.borrarTipo === 'producto'
                ? 'Dejará de aparecer al crear pedidos. Los pedidos ya registrados no cambian y puedes reactivarlo después.'
                : 'La categoría y sus productos dejarán de aparecer al crear pedidos. Los pedidos ya registrados no cambian y puedes reactivarla después.'
        },
    },
    mounted() {
        this.cargar()
    },
    methods: {
        ...mapActions(['logout']),
        money,
        cargar() {
            this.cargando = true
            const cfg = { ...authHeaders(this.$store), params: { all: true } }
            Promise.all([
                DB.get(`${URI}/categories`, cfg),
                DB.get(`${URI}/products`, cfg),
            ])
                .then(([cats, prods]) => {
                    this.categorias = cats.data.data
                    this.productos = prods.data.data
                })
                .catch(err => this.manejarError(err, 'No se pudo cargar el catálogo.'))
                .finally(() => {
                    this.cargando = false
                })
        },
        manejarError(err, fallback) {
            const data = err.response && err.response.data
            if (data && data.code == 401) {
                this.mixError('Sesión cerrada.')
                this.logout()
                return
            }
            this.mixError((data && data.message) || fallback)
        },
        abrirProducto(item) {
            this.productoSel = item
            this.formKey++
            this.bProducto = true
        },
        abrirCategoria(item) {
            this.categoriaSel = item
            this.formKey++
            this.bCategoria = true
        },
        verProductos(cat) {
            this.filtroCategoria = cat.sCategoryId
            this.searchProd = ''
            if (!cat.bActive) this.mostrarInactivosProd = true
            this.tab = 0
        },
        guardado(dialogo) {
            this.formSaving = false
            this[dialogo] = false
            this.cargar()
        },
        confirmarBorrado(tipo, item) {
            this.borrarTipo = tipo
            this.borrarItem = item
            this.bBorrar = true
        },
        ruta(tipo, item) {
            return tipo === 'producto'
                ? `${URI}/products/${item.sProductId}`
                : `${URI}/categories/${item.sCategoryId}`
        },
        borrar() {
            this.borrando = true
            DB.delete(this.ruta(this.borrarTipo, this.borrarItem), authHeaders(this.$store))
                .then(() => {
                    this.mixSuccess(
                        this.borrarTipo === 'producto'
                            ? 'Producto borrado.'
                            : 'Categoría borrada.'
                    )
                    this.bBorrar = false
                    this.cargar()
                })
                .catch(err => this.manejarError(err, 'No se pudo borrar.'))
                .finally(() => {
                    this.borrando = false
                })
        },
        reactivar(tipo, item) {
            DB.put(this.ruta(tipo, item), { bActive: true }, authHeaders(this.$store))
                .then(() => {
                    this.mixSuccess(
                        tipo === 'producto'
                            ? 'Producto reactivado.'
                            : 'Categoría reactivada.'
                    )
                    this.cargar()
                })
                .catch(err => this.manejarError(err, 'No se pudo reactivar.'))
        },
    },
}
</script>

<style scoped>
.filtros {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 1rem;
}

.buscador {
    max-width: 24rem;
}

.filtroSelect {
    max-width: 16rem;
}

.inactivo {
    color: rgba(0, 0, 0, 0.45);
    text-decoration: line-through;
}

.acciones {
    white-space: nowrap;
}

.acciones .v-icon {
    margin: 0 2px;
}

@media (max-width: 1024px) {
    .pagina {
        padding: 4px;
    }
}
</style>

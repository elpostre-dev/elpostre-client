<template>
    <v-card>
        <v-card-title>
            <span class="titulo-dialogo">Nuevo pedido</span> <v-spacer></v-spacer>
            <v-btn icon @click="closeDialog" aria-label="Cerrar" title="Cerrar"><v-icon>mdi-close</v-icon></v-btn>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pt-4">
            <v-form>
                <v-row>
                    <v-col cols="12">
                        <div>
                            <b class="section-title">Cliente</b>
                        </div>
                    </v-col>
                    <v-col cols="6" sm="6" xs="12">
                        <v-text-field
                            v-model="sClientName"
                            label="Nombre*"
                        ></v-text-field>
                    </v-col>
                    <v-col cols="6" sm="6" xs="12">
                        <v-text-field
                            v-model="sClientLastname"
                            label="Apellido*"
                            required
                        ></v-text-field>
                    </v-col>
                    <v-col cols="6" sm="6" xs="12">
                        <v-text-field
                            v-model="sClientPhone"
                            label="Teléfono*"
                            :rules="phoneRules"
                            required
                        ></v-text-field>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <div class="campo-label">Canal del pedido*</div>
                        <v-radio-group
                            v-model="eChannel"
                            row
                            hide-details
                            class="mt-1"
                        >
                            <v-radio
                                v-for="c in canales"
                                :key="c"
                                :label="c"
                                :value="c"
                            ></v-radio>
                        </v-radio-group>
                    </v-col>
                    <v-col cols="12" sm="12" xs="12">
                        <div><b>Fecha y Horario</b></div>
                    </v-col>
                    <v-col cols="6" md="6">
                        <v-menu
                            v-model="dateMenu"
                            :close-on-content-click="false"
                            :nudge-right="40"
                            transition="scale-transition"
                            offset-y
                            max-width="290px"
                            min-width="290px"
                        >
                            <template v-slot:activator="{ on }">
                                <v-text-field
                                    label="Día"
                                    prepend-icon="mdi-calendar"
                                    readonly
                                    :value="diaDateDisp"
                                    v-on="on"
                                ></v-text-field>
                            </template>
                            <v-date-picker
                                locale="es-MX"
                                :first-day-of-week="1"
                                v-model="diaDateVal"
                                no-title
                                @input="dateMenu = false"
                                :min="minDate"
                            ></v-date-picker>
                        </v-menu>
                    </v-col>
                    <v-col cols="6">
                        <v-select
                            v-model="hora"
                            prepend-icon="mdi-clock"
                            label="Hora"
                            :items="horarios"
                        >
                        </v-select>
                    </v-col>
                    <v-col cols="12">
                        <div><b>Productos</b></div>
                    </v-col>
                    <v-col cols="3" md="4" sm="6" xs="12">
                        <v-autocomplete
                            auto-select-first
                            dense
                            label="Categoría"
                            v-model="currentCat"
                            :items="cats"
                            return-object
                            item-text="sName"
                            @change="searchCat()"
                        ></v-autocomplete>
                    </v-col>
                    <v-col cols="3" md="4" sm="6" xs="12">
                        <v-autocomplete
                            auto-select-first
                            v-model="currentProd"
                            dense
                            label="Producto"
                            :items="prods"
                            item-text="sName"
                            return-object
                        ></v-autocomplete>
                    </v-col>
                    <v-col cols="2" md="2" sm="6" xs="12">
                        <v-text-field
                            v-model="prodQuant"
                            type="number"
                            min="1"
                            step="1"
                            dense
                            label="Cantidad"
                            @keyup.enter="!addProdValid && addProd()"
                        ></v-text-field>
                    </v-col>
                    <v-col cols="2" md="2" sm="6" xs="12">
                        <v-btn
                            :disabled="addProdValid"
                            @click="addProd()"
                            color="primary"
                            >Agregar</v-btn
                        >
                    </v-col>
                    <v-col cols="12">
                        <v-simple-table>
                            <template v-slot:default>
                                <thead>
                                    <tr>
                                        <th class="text-left">Producto</th>
                                        <th class="text-right">Precio</th>
                                        <th class="text-right">Cantidad</th>
                                        <th class="text-right">Total</th>
                                        <th class="text-center">Quitar</th>
                                    </tr>
                                </thead>
                                <tbody v-if="buyProducts.length > 0">
                                    <tr
                                        v-for="product in buyProducts"
                                        :key="product.sProductId"
                                    >
                                        <td>{{ product.sName }}</td>
                                        <td class="text-right">{{ money(product.dPrice) }}</td>
                                        <td class="text-right">{{ product.dQuantity }}</td>
                                        <td class="text-right">{{ money(product.dTotal) }}</td>
                                        <td class="text-center">
                                            <v-btn icon small @click="removeProd(product)" aria-label="Quitar producto" title="Quitar"><v-icon size="20">mdi-close-circle-outline</v-icon></v-btn>
                                        </td>
                                    </tr>
                                </tbody>
                                <tbody v-else>
                                    <tr style="text-align: center">
                                        <td colspan="5" class="vacio">Elige una categoría y un producto, luego «Agregar».</td>
                                    </tr>
                                </tbody>
                            </template>
                        </v-simple-table>
                    </v-col>
                    <v-col cols="4">
                        <div class="campo-label">Total</div>
                        <div class="monto">{{ money(dTotalOrder) }}</div>
                    </v-col>
                    <v-col cols="4">
                        <div class="campo-label">Pagado</div>
                        <div class="monto">{{ money(anticipoMonto) }}</div>
                    </v-col>
                    <v-col cols="4">
                        <div class="campo-label">Saldo pendiente</div>
                        <div
                            class="monto"
                            :class="{ 'red--text': dTotalOrder - anticipoMonto > 0 }"
                        >
                            {{ money(dTotalOrder - anticipoMonto) }}
                        </div>
                    </v-col>
                    <v-col cols="12">
                        <div><b>Anticipo (opcional)</b></div>
                    </v-col>
                    <v-col cols="6">
                        <v-text-field
                            v-model="dAnticipo"
                            type="number"
                            prefix="$"
                            label="Monto del anticipo"
                            :rules="anticipoRules"
                        ></v-text-field>
                    </v-col>
                    <v-col cols="6">
                        <v-select
                            v-model="eAnticipoMethod"
                            :items="metodos"
                            label="Método de pago"
                            :disabled="!anticipoMonto"
                        ></v-select>
                    </v-col>
                    <v-col cols="12">
                        <div><b>Comentario adicional</b></div>
                    </v-col>
                    <v-col cols="12">
                        <v-textarea
                            v-model="sComment"
                            outlined
                            name="input-7-4"
                            label="Comentario"
                        >
                        </v-textarea>
                    </v-col>
                    <v-col cols="12">
                        <div><b>Atendido Por</b></div>
                    </v-col>
                    <v-col cols="12">
                        <v-text-field v-model="sSalesAgent" label="Atendió">
                        </v-text-field>
                    </v-col>

                </v-row>
            </v-form>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions class="px-6 py-3 pie">
            <span v-if="faltantes.length" class="faltan"
                >Falta: {{ faltantes.join(', ') }}</span
            >
            <v-spacer></v-spacer>
            <v-btn text @click="closeDialog" :disabled="guardando">Cancelar</v-btn>
            <v-btn
                :disabled="validOrder"
                :loading="guardando"
                @click="createOrder()"
                color="primary"
                depressed
                >Crear pedido</v-btn
            >
        </v-card-actions>
    </v-card>
</template>

<script>
import Vue from 'vue'
import {
    CANALES,
    METODOS_PAGO,
    HORARIOS,
    money,
    hoyISO,
    fechaLarga,
} from '../utils/pedidos'

export default {
    name: 'CreateOrder',
    props: ['neworder'],
    data() {
        return { ...this.initialState(), createChild: false }
    },
    beforeMount() {
        DB.get(`${URI}/categories`, {
            headers: {
                authorization: `Bearer ${this.$store.state.sToken}`,
            },
        })
            .then(res => {
                this.cats = res.data.data
            })
            .catch(err => {
                console.log(err)
            })
        DB.get(`${URI}/products`, {
            headers: {
                authorization: `Bearer ${this.$store.state.sToken}`,
            },
        })
            .then(res => {
                this.prods = res.data.data
            })
            .catch(err => {
                console.log(err)
            })
    },
    watch: {
        neworder: function () {
            DB.get(`${URI}/categories`, {
                headers: {
                    authorization: `Bearer ${this.$store.state.sToken}`,
                },
            })
                .then(res => {
                    this.cats = res.data.data
                })
                .catch(err => {
                    console.log(err)
                })
            DB.get(`${URI}/products`, {
                headers: {
                    authorization: `Bearer ${this.$store.state.sToken}`,
                },
            })
                .then(res => {
                    this.prods = res.data.data
                })
                .catch(err => {
                    console.log(err)
                })
        },
    },
    computed: {
        diaDateDisp() {
            return fechaLarga(this.diaDateVal)
        },
        minDate() {
            return hoyISO()
        },
        // Qué falta para poder crear el pedido (se muestra junto al botón)
        faltantes() {
            const f = []
            if (!this.sClientName || !this.sClientLastname) f.push('nombre y apellido')
            if (String(this.sClientPhone || '').length !== 10) f.push('teléfono de 10 dígitos')
            if (!this.eChannel) f.push('canal')
            if (!this.diaDateVal || !this.hora) f.push('día y hora')
            if (!this.buyProducts.length) f.push('productos')
            if (!this.sSalesAgent) f.push('quién atendió')
            if (!this.anticipoValido) f.push('anticipo válido')
            return f
        },
        addProdValid() {
            const q = Number(this.prodQuant)
            return !(!!this.currentProd && Number.isInteger(q) && q >= 1)
        },
        anticipoMonto() {
            const n = Number(this.dAnticipo)
            return Number.isFinite(n) && n > 0 ? n : 0
        },
        anticipoValido() {
            // Validar el valor capturado tal cual (antes de convertir vacíos a 0)
            if (this.dAnticipo === '' || this.dAnticipo === null) return true
            const n = Number(this.dAnticipo)
            if (!Number.isInteger(n) || n < 0) return false
            if (n === 0) return true
            return n <= this.dTotalOrder && !!this.eAnticipoMethod
        },
        validOrder() {
            return !(
                !!this.sClientName &&
                !!this.sClientLastname &&
                !!this.sClientPhone &&
                !!this.diaDateVal &&
                this.dTotalOrder > 0 &&
                this.buyProducts.length > 0 &&
                !!this.eChannel &&
                this.sSalesAgent &&
                this.hora &&
                this.sClientPhone.toString().length == 10 &&
                this.anticipoValido &&
                !this.guardando
            )
        },
    },
    methods: {
        initialState() {
            return {
                // client info
                sClientName: '',
                sClientLastname: '',
                sClientPhone: '',
                eChannel: '',
                canales: CANALES,
                // dates
                diaDateVal: null,
                dateMenu: false,
                // anticipo opcional
                dAnticipo: '',
                eAnticipoMethod: 'Efectivo',
                metodos: METODOS_PAGO,
                dTotalOrder: 0,
                guardando: false,
                // order products
                buyProducts: [],
                // add product to order
                currentCat: '',
                currentProd: '',
                prodQuant: 1,
                // all products and cats
                prods: [],
                cats: [],
                sComment: '',
                sSalesAgent: '',
                hora: '',
                horarios: HORARIOS,
                anticipoRules: [
                    v =>
                        v === '' ||
                        v === null ||
                        Number(v) >= 0 ||
                        'No puede ser negativo',
                    v =>
                        v === '' ||
                        v === null ||
                        Number.isInteger(Number(v)) ||
                        'Solo pesos enteros',
                    v =>
                        !v ||
                        Number(v) <= this.dTotalOrder ||
                        'No puede ser mayor al total',
                ],
                phoneRules: [
                    value =>
                        value.toString().length == 10 ||
                        'Teléfono debe tener 10 dígitos',
                ],
            }
        },
        money,
        closeDialog() {
            this.$emit('close-dialog')
        },
        searchCat() {
            const params = {
                sCategoryId: this.currentCat.sCategoryId,
            }
            DB.get(`${URI}/products`, {
                params,
                headers: {
                    authorization: `Bearer ${this.$store.state.sToken}`,
                },
            })
                .then(res => {
                    this.prods = res.data.data
                })
                .catch(err => {})
        },
        addProd() {
            const newProd = {
                Product: {
                    sName: this.currentProd.sName,
                    dPrice: this.currentProd.dPrice,
                },
                sName: this.currentProd.sName,
                dPrice: this.currentProd.dPrice,
                dQuantity: this.prodQuant,
                dTotal:
                    parseInt(this.prodQuant) *
                    parseInt(this.currentProd.dPrice),
                sProductId: this.currentProd.sProductId,
            }
            // check if product already in order products
            var index = this.buyProducts.findIndex(
                p => p.sProductId == newProd.sProductId
            )
            if (index == -1) {
                // no match
                this.buyProducts.push(newProd)
            } else {
                Vue.set(this.buyProducts, index, {
                    ...this.buyProducts[index],
                    dQuantity:
                        parseInt(this.buyProducts[index].dQuantity) +
                        parseInt(newProd.dQuantity),
                })
                this.buyProducts[index].dTotal =
                    parseInt(this.buyProducts[index].dQuantity) *
                    parseInt(this.buyProducts[index].dPrice)
            }
            this.dTotalOrder += newProd.dTotal
            this.currentCat = ''
            this.currentProd = ''
            this.prodQuant = 1
        },
        removeProd(product) {
            const index = this.buyProducts.indexOf(product)
            if (index > -1) {
                this.buyProducts.splice(index, 1)
            }
            this.dTotalOrder -= product.dPrice * product.dQuantity
        },
        createOrder() {
            const data = {
                sClientName: this.sClientName.trim(),
                sClientLastname: this.sClientLastname.trim(),
                sClientPhone: this.sClientPhone,
                dTotal: this.dTotalOrder,
                tDay: this.diaDateVal,
                tHour: this.hora,
                sSalesAgent: this.sSalesAgent,
                aProducts: this.buyProducts,
                sComment: this.sComment,
                eChannel: this.eChannel,
                oInitialPayment: this.anticipoMonto
                    ? {
                          dAmount: this.anticipoMonto,
                          eMethod: this.eAnticipoMethod,
                      }
                    : null,
            }

            this.guardando = true
            DB.post(`${URI}/orders`, data, {
                headers: {
                    Authorization: `Bearer ${this.$store.state.sToken}`,
                },
            })
                .then(res => {
                    const folio = res.data.data.iFolio
                    this.mixSuccess(
                        `Pedido #${String(folio).padStart(3, '0')} creado!`
                    )
                    Object.assign(this.$data, this.initialState())
                    this.$emit('crear-pedido', data)
                    this.$emit('close-dialog')
                })
                .catch(err => {
                    const msg =
                        (err.response && err.response.data.message) ||
                        'No se pudo crear el pedido.'
                    this.mixError(msg)
                })
                .finally(() => (this.guardando = false))
        },
    },
}
</script>

<style scoped>
.section-title {
    font-size: 1rem;
}
.campo-label {
    font-size: 0.85rem;
    color: rgba(0, 0, 0, 0.6);
}
.monto {
    font-size: 1.4rem;
    font-weight: 600;
}
.titulo-dialogo {
    font-weight: 600;
    letter-spacing: -0.01em;
}
.faltan {
    font-size: 0.85rem;
    color: rgba(0, 0, 0, 0.6);
}
.vacio {
    text-align: center;
    color: rgba(0, 0, 0, 0.55);
}
</style>
<template>
    <v-card>
        <v-card-title>
            <span class="titulo-dialogo">Editar pedido {{ pedido.sFolio }}</span> <v-spacer></v-spacer>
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
                            v-model="order.Client.sName"
                            label="Nombre*"
                        ></v-text-field>
                    </v-col>
                    <v-col cols="6" sm="6" xs="12">
                        <v-text-field
                            v-model="order.Client.sLastname"
                            label="Apellido*"
                            required
                        ></v-text-field>
                    </v-col>
                    <v-col cols="6" sm="6" xs="12">
                        <v-text-field
                            v-model="order.Client.sPhone"
                            label="Teléfono*"
                            :rules="phoneRules"
                            required
                        ></v-text-field>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <div class="campo-label">Canal del pedido*</div>
                        <v-radio-group
                            v-model="order.eChannel"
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
                                v-model="order.tDay"
                                no-title
                                @input="dateMenu = false"
                            ></v-date-picker>
                        </v-menu>
                    </v-col>
                    <v-col cols="6">
                        <v-select
                            v-model="order.tHour"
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
                                <tbody v-if="order.OrderProducts.length > 0">
                                    <tr
                                        v-for="product in order.OrderProducts"
                                        :key="product.sProductId"
                                    >
                                        <td>{{ product.Product.sName }}</td>
                                        <td class="text-right">{{ money(product.dPrice) }}</td>
                                        <td class="text-right">{{ product.dQuantity }}</td>
                                        <td class="text-right">
                                            {{
                                                money(
                                                    Number(product.dPrice) *
                                                        Number(product.dQuantity)
                                                )
                                            }}
                                        </td>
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
                        <div class="monto">{{ money(dTotal) }}</div>
                    </v-col>
                    <v-col cols="4">
                        <div class="campo-label">Pagado</div>
                        <div class="monto">{{ money(order.dPaid) }}</div>
                    </v-col>
                    <v-col cols="4">
                        <div class="campo-label">
                            {{ dTotal - order.dPaid < 0 ? 'Saldo a favor' : 'Saldo pendiente' }}
                        </div>
                        <div
                            class="monto"
                            :class="dTotal - order.dPaid > 0 ? 'red--text' : 'blue--text'"
                        >
                            {{ money(Math.abs(dTotal - order.dPaid)) }}
                        </div>
                    </v-col>
                    <v-col cols="12" class="pt-0">
                        <small
                            >Los pagos se registran desde el botón
                            <v-icon small>mdi-eye</v-icon> (Detalle de
                            pagos).</small
                        >
                    </v-col>
                    <v-col cols="12">
                        <div><b>Comentario adicional</b></div>
                    </v-col>
                    <v-col cols="12">
                        <v-textarea
                            v-model="order.sComment"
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
                        <v-text-field
                            v-model="order.sSalesAgent"
                            label="Atendió"
                        >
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
                @click="editOrder()"
                color="primary"
                depressed
                >Guardar cambios</v-btn
            >
        </v-card-actions>
    </v-card>
</template>

<script>
import Vue from 'vue'
import { CANALES, HORARIOS, money, fechaLarga } from '../utils/pedidos'
export default {
    name: 'EditOrder',
    props: ['pedido'],
    data() {
        return this.resetData()
    },
    watch: {
        pedido() {
            this.parsePedido()
        },
    },
    computed: {
        diaDateDisp() {
            return fechaLarga(this.order.tDay)
        },
        faltantes() {
            const o = this.order
            const f = []
            if (!o.Client.sName || !o.Client.sLastname) f.push('nombre y apellido')
            if (String(o.Client.sPhone || '').length !== 10) f.push('teléfono de 10 dígitos')
            if (!o.eChannel) f.push('canal')
            if (!o.tDay || !o.tHour) f.push('día y hora')
            if (!o.OrderProducts.length) f.push('productos')
            if (!o.sSalesAgent) f.push('quién atendió')
            return f
        },
        addProdValid() {
            const q = Number(this.prodQuant)
            return !(!!this.currentProd && Number.isInteger(q) && q >= 1)
        },
        validOrder() {
            return !(
                !!this.order.Client.sName &&
                !!this.order.Client.sLastname &&
                !!this.order.Client.sPhone &&
                !!this.order.tDay &&
                this.dTotal > 0 &&
                this.order.OrderProducts.length > 0 &&
                !!this.order.eChannel &&
                this.order.sSalesAgent &&
                this.order.tHour &&
                this.order.Client.sPhone.toString().length == 10 &&
                !this.guardando
            )
        },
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
            .catch(err => {})
        DB.get(`${URI}/products`, {
            headers: {
                authorization: `Bearer ${this.$store.state.sToken}`,
            },
        })
            .then(res => {
                this.prods = res.data.data
            })
            .catch(err => {})
        // this.order = { ...this.pedido }
        // this.order.bDelivery = this.order.bDelivery == 'Si' ? 1 : 0
        // this.order.tDay = new Date(this.order.tDay).toISOString()
        // if (this.order.tHour[0] == 0)
        //     this.order.tHour = this.order.tHour.substring(1)
    },
    methods: {
        resetData() {
            return {
                order: {
                    ...this.pedido,
                    Client: { ...this.pedido.Client },
                    OrderProducts: (this.pedido.OrderProducts || []).map(p => ({
                        ...p,
                    })),
                    tDay: new Date(this.pedido.tDay).toISOString().slice(0, 10),
                    tHour:
                        this.pedido.tHour[0] == '0'
                            ? this.pedido.tHour.substring(1)
                            : this.pedido.tHour,
                },
                dTotal: this.pedido.dTotal,
                guardando: false,
                dateMenu: false,
                canales: CANALES,
                currentCat: '',
                currentProd: '',
                prodQuant: 1,
                prods: [],
                cats: [],
                horarios: HORARIOS,
                phoneRules: [
                    value =>
                        value.toString().length == 10 ||
                        'Teléfono debe tener 10 dígitos',
                ],
            }
        },
        parsePedido() {
            this.order = {
                ...this.pedido,
                Client: { ...this.pedido.Client },
                OrderProducts: (this.pedido.OrderProducts || []).map(p => ({
                    ...p,
                })),
                tDay: new Date(this.pedido.tDay).toISOString().slice(0, 10),
                tHour:
                    this.pedido.tHour[0] == '0'
                        ? this.pedido.tHour.substring(1)
                        : this.pedido.tHour,
            }
            this.dTotal = this.order.dTotal
        },
        money,
        closeDialog() {
            if (this.guardando) return
            this.$emit('close-dialog')
            this.parsePedido()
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
                dQuantity: parseInt(this.prodQuant),
                dTotal:
                    parseInt(this.prodQuant) *
                    parseInt(this.currentProd.dPrice),
                sProductId: this.currentProd.sProductId,
            }
            // check if product already in order products
            var index = this.order.OrderProducts.findIndex(
                p => p.sProductId == newProd.sProductId
            )
            if (index == -1) {
                // no match
                this.order.OrderProducts.push(newProd)
            } else {
                Vue.set(this.order.OrderProducts, index, {
                    ...this.order.OrderProducts[index],
                    dQuantity:
                        parseInt(this.order.OrderProducts[index].dQuantity) +
                        parseInt(newProd.dQuantity),
                })
            }
            this.dTotal += newProd.dTotal
            this.currentCat = ''
            this.currentProd = ''
            this.prodQuant = 1
        },
        removeProd(product) {
            const index = this.order.OrderProducts.indexOf(product)
            if (index > -1) {
                this.order.OrderProducts.splice(index, 1)
            }
            this.dTotal -= product.dPrice * product.dQuantity
        },
        editOrder() {
            const data = {
                sName: this.order.Client.sName.trim(),
                sLastname: this.order.Client.sLastname.trim(),
                sPhone: this.order.Client.sPhone,
                dTotal: this.dTotal,
                tDay: this.order.tDay,
                tHour: this.order.tHour,
                sSalesAgent: this.order.sSalesAgent,
                aProducts: this.order.OrderProducts,
                sComment: this.order.sComment,
                eChannel: this.order.eChannel,
            }
            if (this.guardando) return
            this.guardando = true
            DB.put(`${URI}/orders/${this.order.sOrderId}`, data, {
                headers: {
                    Authorization: `Bearer ${this.$store.state.sToken}`,
                },
            })
                .then(res => {
                    // console.log(res)
                    this.$emit('editar-pedido')
                    this.mixSuccess('Pedido actualizado exitosamente.')
                    this.$emit('close-dialog')
                })
                .catch(err => {
                    const msg =
                        (err.response && err.response.data.message) ||
                        'Pedido no se pudo actualizar. Favor de verificar los campos.'
                    this.mixError(msg)
                })
                .finally(() => (this.guardando = false))
        },
    },
}
</script>

<style scoped>
.campo-label {
    font-size: 0.85rem;
    color: rgba(0, 0, 0, 0.6);
}
.monto {
    font-size: 1.4rem;
    font-weight: 600;
}
.section-title {
    font-size: 1rem;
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
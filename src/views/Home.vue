<template>
    <v-container class="pagina">
        <v-card>
            <v-card-title>
                <span>Pedidos</span>
                <v-spacer></v-spacer>
                <v-btn class="mr-1" color="primary" @click="printCocina()"
                    >Imprimir Cocina</v-btn
                >
                <v-btn class="mr-1" color="primary" @click="printCaja()"
                    >Imprimir Caja</v-btn
                >
                <v-btn color="primary" @click="bCreateOrder = !bCreateOrder"
                    >Nuevo Pedido</v-btn
                >
            </v-card-title>
            <v-card-text>
                <v-menu
                    v-model="fromDateMenu"
                    :close-on-content-click="false"
                    transition="scale-transition"
                    offset-y
                    max-width="290px"
                    min-width="290px"
                >
                    <template v-slot:activator="{ on }">
                        <v-text-field
                            label="Desde"
                            prepend-icon="mdi-calendar"
                            readonly
                            :value="fromDateDisp"
                            v-on="on"
                            class="dateCal"
                            max-width="100px"
                        ></v-text-field>
                    </template>
                    <v-date-picker
                        locale="en-in"
                        v-model="fromDateVal"
                        no-title
                        @input="fromDate()"
                    ></v-date-picker>
                </v-menu>
                <v-menu
                    v-model="toDateMenu"
                    :close-on-content-click="false"
                    transition="scale-transition"
                    offset-y
                    max-width="290px"
                    min-width="290px"
                >
                    <template v-slot:activator="{ on }">
                        <v-text-field
                            label="Hasta"
                            prepend-icon="mdi-calendar"
                            readonly
                            class="dateCal"
                            :value="toDateDisp"
                            v-on="on"
                        ></v-text-field>
                    </template>
                    <v-date-picker
                        locale="en-in"
                        v-model="toDateVal"
                        no-title
                        @input="toDate()"
                    ></v-date-picker>
                </v-menu>
                <v-select
                    :items="['Todos', ...estadosPago]"
                    v-model="filtroEstado"
                    label="Estado de pago"
                    outlined
                    dense
                    class="filtroSelect"
                ></v-select>
                <v-select
                    :items="['Todos', ...canales]"
                    v-model="filtroCanal"
                    label="Canal"
                    outlined
                    dense
                    class="filtroSelect"
                ></v-select>
                <v-btn
                    v-if="fromDateVal || toDateVal"
                    text
                    small
                    class="limpiarFechas"
                    @click="limpiarFechas()"
                    >Quitar fechas</v-btn
                >
                <v-text-field
                    v-model="search"
                    prepend-inner-icon="mdi-magnify"
                    label="Buscar por nombre, apellido, teléfono o folio..."
                    clearable
                    outlined
                    dense
                    hide-details
                    class="buscador"
                ></v-text-field>
                <div class="contador">
                    Pedidos registrados esta temporada:
                    <b>{{ totalSeason }}</b>
                    · Mostrando <b>{{ pedidosFiltrados.length }}</b>
                    {{ pedidosFiltrados.length === 1 ? 'pedido' : 'pedidos' }}
                    pendientes de entregar
                </div>
                <v-data-table
                    :headers="headers"
                    :items="pedidosFiltrados"
                    item-key="sOrderId"
                    show-expand
                    class="elevation-1"
                    id="tableDiv"
                    :footer-props="{ 'items-per-page-text': 'Filas por página:' }"
                    no-data-text="No hay pedidos pendientes"
                    no-results-text="Sin resultados"
                >
                    <template v-slot:item.sFolio="{ item }">
                        <b>{{ item.sFolio || '—' }}</b>
                    </template>
                    <template v-slot:item.eChannel="{ item }">
                        {{ item.eChannel || '—' }}
                    </template>
                    <template v-slot:item.ePaymentStatus="{ item }">
                        <v-chip
                            small
                            label
                            :color="estadoColor(item.ePaymentStatus)"
                            :text-color="
                                item.ePaymentStatus === 'Pago parcial'
                                    ? 'black'
                                    : 'white'
                            "
                            class="font-weight-bold"
                            >{{ item.ePaymentStatus.toUpperCase() }}</v-chip
                        >
                    </template>
                    <template v-slot:item.dTotal="{ item }">
                        {{ money(item.dTotal) }}
                    </template>
                    <template v-slot:item.dBalance="{ item }">
                        <span v-if="item.dBalance < 0" class="aFavor"
                            >A favor {{ money(-item.dBalance) }}</span
                        >
                        <span v-else>{{ money(item.dBalance) }}</span>
                    </template>
                    <template v-slot:item.actions="{ item }">
                        <div class="acciones">
                            <v-icon @click="editar(item)" title="Editar"
                                >mdi-pencil</v-icon
                            >
                            <v-icon @click="verPagos(item)" title="Pagos"
                                >mdi-eye</v-icon
                            >
                            <v-icon @click="deleteOrder(item)" title="Borrar"
                                >mdi-trash-can</v-icon
                            >
                            <v-icon
                                @click="goToDeliver(item)"
                                title="Entregar"
                                :class="{ greenButton: item.bDelivered }"
                                >mdi-checkbox-marked-circle
                            </v-icon>
                        </div>
                    </template>
                    <template v-slot:item.OrderProducts="{ item }">
                        <div
                            v-for="product in item.OrderProducts"
                            :key="product.sOrderProductId"
                        >
                            {{ product.dQuantity }} ×
                            {{ product.Product.sName }}
                        </div>
                    </template>
                    <template v-slot:expanded-item="{ headers, item }">
                        <td :colspan="headers.length">
                            <v-row class="mt-1 mb-1">
                                <v-col cols="12" md="6">
                                    <b>Pedido {{ item.sFolio }}</b>
                                    <br />
                                    <span>Total: {{ money(item.dTotal) }}, </span>
                                    <span
                                        >Pagado: {{ money(item.dPaid) }},
                                    </span>
                                    <b>Saldo: {{ money(item.dBalance) }}</b>
                                    <br />
                                    Pedido de: {{ item.Client.fullName }},
                                    {{ item.Client.sPhone }}
                                    <br />
                                    Canal: {{ item.eChannel || '—' }} ·
                                    Atendió: {{ item.sSalesAgent }}
                                </v-col>
                                <v-col cols="12" md="6">
                                    <div v-if="item.sComment">
                                        Comentarios: {{ item.sComment }}
                                        <br />
                                        <br />
                                    </div>
                                    <ul>
                                        <li
                                            v-for="product in item.OrderProducts"
                                            :key="product.sOrderProductId"
                                        >
                                            {{ product.dQuantity }}
                                            {{ product.Product.sName }}
                                        </li>
                                    </ul>
                                </v-col>
                            </v-row>
                        </td>
                    </template>
                </v-data-table>
            </v-card-text>
        </v-card>
        <v-dialog
            persistent
            transition="dialog-bottom-transition"
            v-model="bCreateOrder"
            max-width="1000px"
        >
            <create-order
                :neworder="bCreateOrder"
                @close-dialog="bCreateOrder = false"
                @crear-pedido="getPedidos"
            ></create-order>
        </v-dialog>
        <v-dialog persistent v-model="bEditOrder" max-width="1000px">
            <edit-order
                :pedido="editOrder"
                @close-dialog="bEditOrder = false"
                @editar-pedido="getPedidos"
            ></edit-order>
        </v-dialog>
        <v-dialog v-model="bPayments" max-width="800px">
            <payments-dialog
                v-if="bPayments"
                :pedido="pedidoPagos"
                @close-dialog="bPayments = false"
                @pago-registrado="getPedidos"
            ></payments-dialog>
        </v-dialog>
        <v-dialog v-model="bDeliverOrder" max-width="600">
            <deliver-order
                @close-dialog="bDeliverOrder = false"
                @deliver-order="entregar"
            ></deliver-order>
        </v-dialog>
        <v-dialog v-model="bDeleteOrder" max-width="600">
            <delete-order
                @close-dialog="bDeleteOrder = false"
                @delete-order="borrar"
            ></delete-order>
        </v-dialog>
    </v-container>
</template>

<script>
import CreateOrder from '../components/CreateOrder.vue'
import EditOrder from '../components/EditOrder.vue'
import DeliverOrder from '../components/DeliverOrder.vue'
import DeleteOrder from '../components/DeleteOrder.vue'
import PaymentsDialog from '../components/PaymentsDialog.vue'
import {
    CANALES,
    ESTADOS_PAGO,
    estadoColor,
    money,
    normalizar,
} from '../utils/pedidos'
import { jsPDF } from 'jspdf'
import 'jspdf-autotable'
import { mapActions } from 'vuex'

export default {
    name: 'Home',
    components: {
        CreateOrder,
        EditOrder,
        DeliverOrder,
        DeleteOrder,
        PaymentsDialog,
    },
    data() {
        return {
            // date filters
            fromDateMenu: false,
            fromDateVal: null,
            toDateMenu: false,
            toDateVal: null,
            // home page
            bCreateOrder: false,
            bEditOrder: false,
            bDeliverOrder: false,
            bDeleteOrder: false,
            bPayments: false,
            pedidoPagos: null,
            pedidoParaEntregar: {
                sOrderId: '',
                bDelivered: 0,
            },
            pedidoParaBorrar: {
                sOrderId: '',
                bDelivered: 0,
            },
            editOrder: {},
            pedidos: [],
            totalSeason: 0,
            // filtros en el navegador (instantáneos)
            search: '',
            filtroEstado: 'Todos',
            filtroCanal: 'Todos',
            canales: CANALES,
            estadosPago: ESTADOS_PAGO,
            headers: [
                { text: 'Folio', align: 'start', value: 'sFolio' },
                {
                    text: 'Cliente',
                    align: 'start',
                    value: 'clientFullName',
                },
                {
                    text: 'Productos',
                    align: 'start',
                    sortable: false,
                    value: 'OrderProducts',
                },
                {
                    text: 'Fecha entrega',
                    align: 'start',
                    sortable: false,
                    value: 'tDayDisplay',
                },
                {
                    text: 'Hora entrega',
                    align: 'start',
                    sortable: false,
                    value: 'tHour',
                },
                { text: 'Canal', align: 'start', value: 'eChannel' },
                {
                    text: 'Estado de pago',
                    align: 'center',
                    value: 'ePaymentStatus',
                },
                { text: 'Total', align: 'end', value: 'dTotal' },
                { text: 'Saldo', align: 'end', value: 'dBalance' },
                {
                    text: 'Acciones',
                    align: 'center',
                    sortable: false,
                    value: 'actions',
                },
                { text: '', value: 'data-table-expand' },
            ],
        }
    },
    computed: {
        // Equivale a un useMemo: se recalcula solo cuando cambian pedidos o filtros
        pedidosFiltrados() {
            const q = normalizar(this.search)
            const qDigits = q.replace(/[^0-9]/g, '')
            const qFolio = q.replace(/^#/, '')
            return this.pedidos.filter(p => {
                if (
                    this.filtroEstado !== 'Todos' &&
                    p.ePaymentStatus !== this.filtroEstado
                )
                    return false
                if (this.filtroCanal !== 'Todos' && p.eChannel !== this.filtroCanal)
                    return false
                if (!q) return true
                const soloFolio = q.startsWith('#')
                const nombre = normalizar(
                    `${p.Client.sName} ${p.Client.sLastname}`
                )
                if (!soloFolio && nombre.includes(q)) return true
                // teléfono: mínimo 4 dígitos para no confundir con folios
                if (
                    !soloFolio &&
                    qDigits.length >= 4 &&
                    String(p.Client.sPhone || '').includes(qDigits)
                )
                    return true
                // folio: "3", "#3", "#003" o "003"
                if (
                    /^[0-9]+$/.test(qFolio) &&
                    p.iFolio != null &&
                    Number(qFolio) === p.iFolio
                )
                    return true
                return false
            })
        },
        fromDateDisp() {
            if (!this.fromDateVal) {
                return this.fromDateVal
            }
            return new Date(
                this.fromDateVal.replace(/-/g, '\/')
            ).toLocaleDateString('es-MX')
        },
        toDateDisp() {
            if (!this.toDateVal) {
                return this.toDateVal
            }
            return new Date(
                this.toDateVal.replace(/-/g, '\/')
            ).toLocaleDateString('es-MX')
        },
    },
    beforeMount() {
        this.getPedidos()
    },

    methods: {
        ...mapActions(['logout']),
        fromDate() {
            this.fromDateMenu = false
            this.getPedidos()
        },
        toDate() {
            this.toDateMenu = false
            this.getPedidos()
        },
        estadoColor,
        money,
        limpiarFechas() {
            this.fromDateVal = null
            this.toDateVal = null
            this.getPedidos()
        },
        verPagos(item) {
            this.pedidoPagos = item
            this.bPayments = true
        },
        imprimir(columns) {
            const doc = new jsPDF()
            doc.autoTable({
                columns,
                body: this.pedidosFiltrados.map(p => ({
                    ...p,
                    folio: p.sFolio,
                    total: money(p.dTotal),
                    pagado: money(p.dPaid),
                    saldo: money(p.dBalance),
                    canal: p.eChannel || '',
                })),
                margin: { bottom: 30 },
                styles: { fontSize: 8 },
            })
            doc.autoPrint()
            doc.output('dataurlnewwindow')
        },
        printCocina() {
            // Cocina: solo lo necesario para producción (sin montos)
            this.imprimir([
                { header: 'Folio', dataKey: 'folio' },
                { header: 'Cliente', dataKey: 'clientFullName' },
                { header: 'Productos', dataKey: 'prodsStr' },
                { header: 'Fecha Entrega', dataKey: 'tDayDisplay' },
                { header: 'Hora Entrega', dataKey: 'tHour' },
                { header: 'Comentarios', dataKey: 'sComment' },
            ])
        },
        printCaja() {
            this.imprimir([
                { header: 'Folio', dataKey: 'folio' },
                { header: 'Cliente', dataKey: 'clientFullName' },
                { header: 'Productos', dataKey: 'prodsStr' },
                { header: 'Hora Entrega', dataKey: 'tHour' },
                { header: 'Total', dataKey: 'total' },
                { header: 'Pagado', dataKey: 'pagado' },
                { header: 'Saldo', dataKey: 'saldo' },
                { header: 'Estado', dataKey: 'ePaymentStatus' },
                { header: 'Comentarios', dataKey: 'sComment' },
            ])
        },
        entregar() {
            this.pedidoParaEntregar.bDelivered =
                this.pedidoParaEntregar.bDelivered == 0 ? false : true
            DB.patch(
                `${URI}/orders/${this.pedidoParaEntregar.sOrderId}`,
                { bDelivered: true },
                {
                    headers: {
                        authorization: `Bearer ${this.$store.state.sToken}`,
                    },
                }
            )
                .then(res => {
                    // console.log(res)
                    this.$confetti.start()
                    this.mixSuccess('Pedido Entregado.')
                    setTimeout(() => {
                        this.$confetti.stop()
                    }, 1500)
                    this.bDeliverOrder = false
                    this.getPedidos()
                })
                .catch(err => {
                    let message = err.response.data.message
                    this.mixError(message)
                })
        },
        borrar() {
            this.pedidoParaBorrar.bDelivered =
                this.pedidoParaBorrar.bDelivered == 0 ? false : true
            DB.delete(`${URI}/orders/${this.pedidoParaBorrar.sOrderId}`, {
                headers: {
                    authorization: `Bearer ${this.$store.state.sToken}`,
                },
            })
                .then(res => {
                    // console.log(res)
                    this.mixSuccess('Pedido Borrado exitosamente.')
                    this.bDeleteOrder = false
                    this.getPedidos()
                })
                .catch(err => {
                    let message = err.response.data.message
                    this.mixError(message)
                })
        },
        goToDeliver(item) {
            this.pedidoParaEntregar = item
            this.bDeliverOrder = true
        },
        deleteOrder(item) {
            this.pedidoParaBorrar = item
            this.bDeleteOrder = true
        },
        editar(item) {
            this.editOrder = item
            this.bEditOrder = true
        },
        getPedidos() {
            DB.get(`${URI}/orders`, {
                headers: {
                    authorization: `Bearer ${this.$store.state.sToken}`,
                },
                params: {
                    fromDate: this.fromDateVal || undefined,
                    toDate: this.toDateVal || undefined,
                },
            })
                .then(res => {
                    this.pedidos = res.data.data
                    this.totalSeason = (res.data.meta || {}).totalSeason || 0
                    // si el diálogo de pagos está abierto, refrescar su pedido
                    if (this.pedidoPagos) {
                        const p = this.pedidos.find(
                            x => x.sOrderId === this.pedidoPagos.sOrderId
                        )
                        if (p) this.pedidoPagos = p
                    }
                })
                .catch(err => {
                    // console.log(err.response)
                    if (
                        err.response.data.code == 401 &&
                        err.response.data.message ==
                            'Token de autorización inválido.'
                    ) {
                        this.mixError('Sesión cerrada.')
                        this.logout()
                    }
                })
        },
    },
}
</script>

<style scoped>
.greenButton {
    color: green;
}

.v-text-field--box .v-input__slot,
.v-text-field--outline .v-input__slot {
    min-height: auto !important;
    display: flex !important;
    align-items: center !important;
}

.v-input {
    position: relative;
    top: 0.9rem;
    margin-right: 1rem;
}

.dateCal {
    width: 22%;
    min-width: 150px;
    display: inline-flex;
}

.filtroSelect {
    max-width: 12rem;
    display: inline-flex;
}

.buscador {
    max-width: 32rem;
    margin-top: 1.5rem;
    top: 0;
}

.contador {
    margin: 1rem 0;
    color: rgba(0, 0, 0, 0.7);
}

.acciones {
    white-space: nowrap;
}

.acciones .v-icon {
    margin: 0 2px;
}

.aFavor {
    color: #1565c0;
}

/* Tablet: celdas compactas para que quepan Total, Saldo y Acciones */
@media (max-width: 1024px) {
    #tableDiv >>> th,
    #tableDiv >>> td {
        padding: 0 4px !important;
        font-size: 0.75rem !important;
    }
    #tableDiv >>> .v-chip.v-size--small {
        font-size: 0.65rem;
        padding: 0 6px;
    }
    .acciones .v-icon {
        margin: 0;
    }
    .pagina {
        padding: 4px;
    }
    .pagina >>> .v-card__text {
        padding: 8px;
    }
}
</style>
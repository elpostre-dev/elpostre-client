<template>
    <v-card>
        <v-card-title>
            <span>Detalle de pagos — Pedido {{ pedido.sFolio }}</span>
            <v-spacer></v-spacer>
            <v-icon @click="$emit('close-dialog')">mdi-close</v-icon>
        </v-card-title>
        <v-card-subtitle>
            {{ pedido.clientFullName }} · {{ pedido.tDayDisplay }}
            {{ pedido.tHour }}
        </v-card-subtitle>
        <v-card-text>
            <v-row class="resumen">
                <v-col cols="4">
                    <div class="etiqueta">Total del pedido</div>
                    <div class="monto">{{ money(pedido.dTotal) }}</div>
                </v-col>
                <v-col cols="4">
                    <div class="etiqueta">Total pagado</div>
                    <div class="monto green--text text--darken-2">
                        {{ money(pedido.dPaid) }}
                    </div>
                </v-col>
                <v-col cols="4">
                    <div class="etiqueta">
                        {{ saldo < 0 ? 'Saldo a favor del cliente' : 'Saldo pendiente' }}
                    </div>
                    <div
                        class="monto"
                        :class="saldo > 0 ? 'red--text' : 'blue--text'"
                    >
                        {{ money(Math.abs(saldo)) }}
                    </div>
                </v-col>
            </v-row>

            <div class="seccion">Historial de pagos</div>
            <v-simple-table dense>
                <template v-slot:default>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Concepto</th>
                            <th>Método</th>
                            <th>Comentario</th>
                            <th class="text-right">Monto</th>
                        </tr>
                    </thead>
                    <tbody v-if="pagos.length">
                        <tr v-for="p in pagos" :key="p.sPaymentId">
                            <td>{{ fecha(p.created_at) }}</td>
                            <td>{{ p.eConcept }}</td>
                            <td>{{ p.eMethod || '—' }}</td>
                            <td>{{ p.sComment }}</td>
                            <td
                                class="text-right"
                                :class="{ 'red--text': p.dAmount < 0 }"
                            >
                                {{ p.dAmount < 0 ? '−' : '' }}{{ money(Math.abs(p.dAmount)) }}
                            </td>
                        </tr>
                    </tbody>
                    <tbody v-else>
                        <tr>
                            <td colspan="5" class="text-center">
                                {{ cargando ? 'Cargando...' : 'Sin pagos registrados' }}
                            </td>
                        </tr>
                    </tbody>
                </template>
            </v-simple-table>

            <div class="seccion mt-6">Registrar pago</div>
            <v-radio-group v-model="eConcept" row hide-details class="mt-0">
                <v-radio
                    v-for="c in conceptos"
                    :key="c"
                    :label="c"
                    :value="c"
                ></v-radio>
            </v-radio-group>
            <v-row class="mt-2">
                <v-col cols="12" sm="4">
                    <v-text-field
                        v-model="dAmount"
                        type="number"
                        :label="eConcept === 'Corrección' ? 'Monto (+/−)*' : 'Monto*'"
                        prefix="$"
                        :hint="hintMonto"
                        persistent-hint
                    ></v-text-field>
                </v-col>
                <v-col cols="12" sm="4">
                    <v-select
                        v-model="eMethod"
                        :items="metodos"
                        :label="eConcept === 'Corrección' ? 'Método' : 'Método*'"
                        clearable
                    ></v-select>
                </v-col>
                <v-col cols="12" sm="4">
                    <v-text-field
                        v-model="sComment"
                        label="Comentario"
                    ></v-text-field>
                </v-col>
            </v-row>
        </v-card-text>
        <v-card-actions class="px-6 pb-4">
            <v-btn
                outlined
                color="primary"
                :disabled="saldo <= 0"
                @click="liquidar()"
                >Liquidar saldo pendiente</v-btn
            >
            <v-spacer></v-spacer>
            <v-btn
                color="primary"
                :disabled="!valido || guardando"
                :loading="guardando"
                @click="registrar()"
                >Registrar pago</v-btn
            >
        </v-card-actions>
    </v-card>
</template>

<script>
import { METODOS_PAGO, money, authHeaders } from '../utils/pedidos'

export default {
    name: 'PaymentsDialog',
    props: ['pedido'],
    data() {
        return {
            pagos: [],
            cargando: false,
            guardando: false,
            conceptos: ['Anticipo', 'Abono', 'Devolución', 'Corrección'],
            metodos: METODOS_PAGO,
            eConcept: 'Abono',
            dAmount: '',
            eMethod: 'Efectivo',
            sComment: '',
        }
    },
    computed: {
        saldo() {
            return this.pedido.dTotal - this.pedido.dPaid
        },
        monto() {
            return Number(this.dAmount)
        },
        hintMonto() {
            if (this.eConcept === 'Devolución')
                return 'Se resta de lo pagado'
            if (this.eConcept === 'Corrección')
                return 'Usa negativo para restar (ej. -50)'
            return ''
        },
        valido() {
            const m = this.monto
            if (!Number.isInteger(m) || m === 0) return false
            if (this.eConcept === 'Corrección') return true
            return m > 0 && !!this.eMethod
        },
    },
    watch: {
        // useEffect([pedido.sOrderId]): recargar historial si cambia el pedido
        'pedido.sOrderId': {
            immediate: true,
            handler() {
                this.cargarPagos()
            },
        },
    },
    methods: {
        money,
        fecha(iso) {
            return new Date(iso).toLocaleString('es-MX', {
                dateStyle: 'medium',
                timeStyle: 'short',
            })
        },
        cargarPagos() {
            this.cargando = true
            DB.get(
                `${URI}/orders/${this.pedido.sOrderId}/payments`,
                authHeaders(this.$store)
            )
                .then(res => {
                    this.pagos = res.data.data
                })
                .catch(() => this.mixError('No se pudo cargar el historial.'))
                .finally(() => (this.cargando = false))
        },
        liquidar() {
            // Prellena; el usuario confirma con "Registrar pago"
            this.eConcept = 'Abono'
            this.dAmount = String(this.saldo)
            if (!this.eMethod) this.eMethod = 'Efectivo'
        },
        registrar() {
            this.guardando = true
            DB.post(
                `${URI}/orders/${this.pedido.sOrderId}/payments`,
                {
                    eConcept: this.eConcept,
                    dAmount: this.monto,
                    eMethod: this.eMethod || null,
                    sComment: this.sComment || '',
                },
                authHeaders(this.$store)
            )
                .then(res => {
                    this.pagos = res.data.data.payments
                    this.mixSuccess('Pago registrado.')
                    this.dAmount = ''
                    this.sComment = ''
                    this.$emit('pago-registrado')
                })
                .catch(err => {
                    const msg =
                        (err.response && err.response.data.message) ||
                        'No se pudo registrar el pago.'
                    this.mixError(msg)
                })
                .finally(() => (this.guardando = false))
        },
    },
}
</script>

<style scoped>
.resumen .etiqueta {
    font-size: 0.85rem;
    color: rgba(0, 0, 0, 0.6);
}
.resumen .monto {
    font-size: 1.6rem;
    font-weight: 600;
    color: rgba(0, 0, 0, 0.87);
}
.seccion {
    font-weight: 600;
    margin: 0.5rem 0;
    color: rgba(0, 0, 0, 0.87);
}
</style>

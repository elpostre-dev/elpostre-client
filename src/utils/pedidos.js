// Constantes y helpers compartidos (equivalente a un módulo utils en React)
export const CANALES = ['Mostrador', 'Teléfono', 'WhatsApp']
export const METODOS_PAGO = ['Efectivo', 'Tarjeta', 'Transferencia']
export const ESTADOS_PAGO = ['Sin pagar', 'Pago parcial', 'Liquidado']

export const estadoColor = estado =>
    ({ 'Sin pagar': 'red', 'Pago parcial': 'amber', Liquidado: 'green' }[
        estado
    ] || 'grey')

export const money = n =>
    '$' +
    Number(n || 0).toLocaleString('es-MX', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })

// minúsculas y sin acentos: "María" -> "maria"
export const normalizar = s =>
    String(s || '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .trim()

export const authHeaders = store => ({
    headers: { authorization: `Bearer ${store.state.sToken}` },
})

export const HORARIOS = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
    '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
    '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM',
]

// Mensaje de error del API, o uno claro si no hubo respuesta (sin conexión)
export const mensajeError = (err, fallback) => {
    if (err && err.response && err.response.data && err.response.data.message)
        return err.response.data.message
    if (err && !err.response) return 'Sin conexión con el servidor. Intenta de nuevo.'
    return fallback
}

// Hoy en formato YYYY-MM-DD con la hora local. toISOString() usa UTC y,
// después de las 6 p. m. en México, ya marca mañana (no dejaba elegir hoy).
export const hoyISO = () => {
    const d = new Date()
    const pad = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// "2026-12-24" -> "jueves, 24 de diciembre de 2026"
export const fechaLarga = iso => {
    if (!iso) return ''
    const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number)
    return new Date(y, m - 1, d).toLocaleDateString('es-MX', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
}

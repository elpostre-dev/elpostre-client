export const mixs = {
    methods: {
        mixSuccess(e) {
            this.$toast.success(e, {
                position: 'top-right',
                timeout: 2500,
                closeOnClick: true,
                pauseOnFocusLoss: true,
                pauseOnHover: true,
                draggable: true,
                draggablePercent: 0.6,
                showCloseButtonOnHover: false,
                hideProgressBar: true,
                closeButton: 'button',
                icon: true,
                rtl: false
            });
        },
        mixError(e) {
            // Sin sesión no se muestran errores de pantalla: si una petición falló
            // por sesión vencida, el interceptor (main.js) ya avisó y cerró sesión.
            if (!this.$store.state.loggedIn) return
            this.$toast.error(e, {
                position: 'top-right',
                timeout: 2500,
                closeOnClick: true,
                pauseOnFocusLoss: true,
                pauseOnHover: true,
                draggable: true,
                draggablePercent: 0.6,
                showCloseButtonOnHover: false,
                hideProgressBar: true,
                closeButton: 'button',
                icon: true,
                rtl: false
            });
        }
    }
};

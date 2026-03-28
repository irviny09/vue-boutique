const overlay = document.querySelector(".page-transition");

/* ENTRADA */
window.addEventListener("load", () => {
    if (overlay) {
        setTimeout(() => {
            overlay.classList.add("exit");
        }, 300);
    }
});

/* SALIDA */
document.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", function(e) {
        const href = this.getAttribute("href");

        if (!href || href.startsWith("#") || href.startsWith("http")) return;

        e.preventDefault();

        if (overlay) {
            overlay.classList.remove("exit");

            // 🔥 FORZAR ENTRADA LATERAL DERECHA
            overlay.style.transform = "translateX(100%)";

            requestAnimationFrame(() => {
                overlay.classList.add("active");
            });

            setTimeout(() => {
                window.location.href = href;
            }, 700);
        } else {
            window.location.href = href;
        }
    });
});

// Obtener subtotal desde el HTML
function calcularTotal() {
    let subtotalTexto = document.getElementById("subtotal").innerText;
    
    // quitar $
    let subtotal = parseInt(subtotalTexto.replace("$", ""));

    let envio = 0;

    if (subtotal > 500) {
        envio = 0;
        document.getElementById("envio").innerText = "Gratis";
    } else {
        envio = 99;
        document.getElementById("envio").innerText = "$99";
    }

    let total = subtotal + envio;

    document.getElementById("total").innerText = "$" + total;
}

// Ejecutar al cargar
window.addEventListener("DOMContentLoaded", calcularTotal);
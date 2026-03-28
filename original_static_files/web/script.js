const toggle = document.getElementById("toggleTheme");

toggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});


const overlay = document.querySelector(".page-transition");

/* ENTRADA (cuando carga la página) */
window.addEventListener("load", () => {
    if (overlay) {
        setTimeout(() => {
            overlay.classList.add("exit");
        }, 300);
    }1
});

/* SALIDA (cuando cambias de página) */
document.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", function(e) {
        const href = this.getAttribute("href");

        if (!href || href.startsWith("#") || href.startsWith("http")) return;

        e.preventDefault();

        if (overlay) {
            overlay.classList.remove("exit");
            overlay.classList.add("active");

            setTimeout(() => {
                window.location.href = href;
            }, 700);
        } else {
            window.location.href = href;
        }
    });
});
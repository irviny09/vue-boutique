function mostrar(seccion) {
    document.querySelectorAll(".section").forEach(sec => {
        sec.classList.remove("active");
    });

    document.getElementById(seccion).classList.add("active");
}

function agregarProducto() {
    alert("Aquí agregarías un producto 😎");
}
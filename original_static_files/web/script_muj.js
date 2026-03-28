let index = 0;

const slides = document.querySelector(".slides");
const totalSlides = document.querySelectorAll(".slide").length;

function moverCarrusel() {
    index++;

    if (index >= totalSlides) {
        index = 0;
    }

    slides.style.transform = `translateX(-${index * 100}%)`;
}

// automático cada 3 segundos
setInterval(moverCarrusel, 3000);
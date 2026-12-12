(() => {
    const preview = document.querySelector('.image-carousel-container');
    const slides = [...preview.querySelectorAll('.carousel-slide')];
    const dots = [...preview.querySelectorAll('.indicator')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let timer;

    function show(index) {
        current = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === current);
            dots[i].classList.toggle('active', i === current);
            dots[i].setAttribute('aria-pressed', i === current);
        });
    }

    function schedule() {
        clearInterval(timer);
        if (!motion.matches && !document.hidden && !preview.matches(':hover, :focus-within')) {
            timer = setInterval(() => show(current + 1), 5000);
        }
    }

    dots.forEach((dot, i) => {
        dot.setAttribute('aria-label', slides[i].querySelector('.slide-caption').textContent);
        dot.addEventListener('click', () => show(i));
    });
    preview.querySelector('.prev-btn').addEventListener('click', () => show(current - 1));
    preview.querySelector('.next-btn').addEventListener('click', () => show(current + 1));
    for (const type of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) {
        preview.addEventListener(type, () => queueMicrotask(schedule));
    }
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    show(0);
    schedule();
})();

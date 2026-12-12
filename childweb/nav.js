(() => {
    const narrow = matchMedia('(max-width: 768px)');
    const menu = document.querySelector('.sidebar .menu');
    const categories = [...menu.querySelectorAll('.menu-category')];

    function closeMenus(except) {
        for (const category of categories) {
            if (category === except) continue;
            category.classList.remove('nav-open');
            category.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
        }
    }

    function markSection() {
        const links = [...menu.querySelectorAll('.submenu a[href]')];
        const match = links.find(link => link.pathname === location.pathname && link.hash === location.hash);
        if (!match) return;
        for (const link of links) {
            link.querySelector('.submenu-item')?.classList.toggle('active-page', link === match);
        }
    }

    for (const category of categories) {
        const item = category.querySelector('.menu-item');
        const parentLink = item.closest('a');
        const submenu = category.querySelector('.submenu');
        if (parentLink?.pathname === location.pathname) category.classList.add('active-category');
        if (!submenu?.querySelector('.submenu-item')) continue;

        function reset() {
            const open = !narrow.matches && category.classList.contains('active-category');
            category.classList.toggle('nav-open', open);
            if (parentLink && !narrow.matches) item.removeAttribute('aria-expanded');
            else item.setAttribute('aria-expanded', open);
        }
        reset();
        narrow.addEventListener('change', reset);
        item.addEventListener('click', event => {
            if (parentLink && !narrow.matches) return;
            event.preventDefault();
            if (narrow.matches) closeMenus(category);
            item.setAttribute('aria-expanded', category.classList.toggle('nav-open'));
        });
    }

    document.addEventListener('click', event => {
        if (narrow.matches && !event.target.closest('.menu-item')) closeMenus();
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const category = menu.querySelector('.nav-open:focus-within');
        closeMenus();
        category?.querySelector('[aria-expanded]')?.focus();
    });
    window.addEventListener('hashchange', markSection);
    markSection();
})();

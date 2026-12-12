// 阅读时让左侧目录跟随当前章节，不改动地址栏和浏览历史。
(() => {
    const links = [...document.querySelectorAll('.active-category .submenu a')];
    const sections = links.map(link => document.querySelector(link.hash));
    let previous;

    function updateSection() {
        const line = window.innerWidth <= 768 ? 110 : 48;
        const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const current = end ? links.length - 1 : Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= line));
        if (previous === current) return;
        links.forEach((link, index) => {
            link.querySelector('.submenu-item').classList.toggle('active-page', index === current);
            if (index === current) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        previous = current;
    }

    window.addEventListener('scroll', updateSection, { passive: true });
    window.addEventListener('resize', updateSection);
    window.addEventListener('hashchange', () => {
        previous = undefined;
        updateSection();
    });
    updateSection();
})();

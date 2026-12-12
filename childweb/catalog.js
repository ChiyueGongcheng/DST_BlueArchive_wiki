// 角色页、物品详情和总览共用同一份物品目录。
(async () => {
    const catalog = document.querySelector('.catalog');
    const grid = catalog.querySelector('#iconGrid');
    const search = catalog.querySelector('#searchInput');
    const buttons = [...catalog.querySelectorAll('.category-btn')];
    let category = 'all';

    function message(title, detail) {
        const block = document.createElement('div');
        block.className = 'empty-state';
        const heading = document.createElement('h3');
        const text = document.createElement('p');
        heading.textContent = title;
        text.textContent = detail;
        block.append(heading, text);
        grid.replaceChildren(block);
    }

    function createCard(item) {
        const link = document.createElement('a');
        link.className = 'card';
        link.href = item.link;
        const icon = new Image();
        icon.className = 'icon-img';
        icon.alt = '';
        icon.src = item.imageUrl;
        const name = document.createElement('span');
        name.textContent = item.name;
        link.append(icon, name);
        return link;
    }

    grid.setAttribute('aria-busy', 'true');
    let items;
    try {
        const response = await fetch(catalog.dataset.source);
        if (!response.ok) throw new Error(response.status);
        items = (await response.json()).icons;
    } catch (error) {
        message('物品目录加载失败', location.protocol === 'file:' ?
            '请通过本地 HTTP 服务打开 Wiki，以便读取物品数据。' : '请检查网络连接后刷新页面。');
        return;
    } finally {
        grid.removeAttribute('aria-busy');
    }

    function render() {
        const term = search.value.trim().toLowerCase();
        const results = items.filter(item => {
            const tags = [item.category, ...item.tags].map(tag => tag.toLowerCase());
            return (category === 'all' || tags.includes(category)) &&
                (item.name.toLowerCase().includes(term) || tags.some(tag => tag.includes(term)));
        });
        if (results.length) grid.replaceChildren(...results.map(createCard));
        else message('未找到匹配的物品', '请尝试其他搜索词或选择其他分类。');
    }

    search.addEventListener('input', render);
    catalog.querySelector('.search-box button').addEventListener('click', () => {
        render();
        search.focus();
    });
    for (const button of buttons) {
        button.setAttribute('aria-pressed', button.dataset.category === category);
        button.addEventListener('click', () => {
            category = button.dataset.category;
            for (const choice of buttons) {
                choice.classList.toggle('active', choice === button);
                choice.setAttribute('aria-pressed', choice === button);
            }
            render();
        });
    }
    render();
})();

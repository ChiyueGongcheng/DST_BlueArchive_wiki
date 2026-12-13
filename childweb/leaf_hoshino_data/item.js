// 详情与总览使用同一页。只有从目录打开某个物品时才读取详情。
(async () => {
    const id = new URLSearchParams(location.search).get('id');
    if (!id) return;

    const detail = document.querySelector('#detail');
    const heading = document.querySelector('.content-header h1');
    const showError = message => {
        detail.textContent = message;
        detail.hidden = false;
    };

    let data;
    try {
        const response = await fetch('./leaf_hoshino_data/details.json');
        if (!response.ok) throw new Error(response.status);
        data = await response.json();
    } catch {
        showError('物品详情加载失败，请通过 HTTP 服务打开 Wiki 后重试。');
        return;
    }

    const {items, materials} = data;
    if (!Object.hasOwn(items, id)) {
        showError('未找到该物品，请在下方的物品总览中重新选择。');
        return;
    }

    const item = items[id];
    const link = (key, label) => `<a href="./leaf_hoshino_item.html?id=${key}">${label}</a>`;

    function recipe(ingredients) {
        return Object.entries(ingredients).map(([prefab, count], index) => {
            const key = prefab.replace(/^hoshino_/, '');
            const material = items[key] || materials[prefab];
            const icon = `<abbr title="${material.name}"><img src="${material.imageUrl}" alt="${material.name}" class="u-ic32"></abbr>`;
            const label = items[key] ? link(key, icon) : material.link ? `<a href="${material.link}">${icon}</a>` : icon;
            return `<span class="ingredient"><b>${index ? '+' : ''}${count}</b>${label}</span>`;
        }).join('');
    }

    const stats = [...item.stats];
    if (item.unlock === '无需解锁') {
        stats.unshift(item.unlock);
    } else if (item.unlock) {
        const station = item.unlock === '千年战术委托终端';
        stats.unshift(station ? '需要：' + link('building_millennium_tactics_delegate_terminal', '<u>千年战术委托终端</u>') : '解锁：' + item.unlock);
    }
    const usedIn = Object.entries(items)
        .filter(([, entry]) => entry.recipe?.['hoshino_' + id])
        .map(([key, entry]) => link(key, `<u>${entry.name}</u>`));

    heading.textContent = '物品详情';
    document.title = item.name + ' | 小鸟游星野（葉）';
    // 正文只使用本地词条中的富文本，网址参数仅用于查找词条。
    detail.innerHTML = `
        <article class="charitem">
            <div class="item_text">
                <div class="item_content">
                    <div class="u-glass">
                        ${item.text.map(line => `<p>${line}</p>`).join('')}
                        ${(item.upgrades || []).map((cost, i) => `<p><b>升到${i+2}级</b>　${recipe(cost)}</p>`).join('')}
                        ${usedIn.length ? `<p><b>可以用来制作</b>　${usedIn.join('、')}</p>` : ''}
                    </div>
                </div>
            </div>
            <div class="item_info">
                <div class="top-box"><div class="item_content u-drop"><h3>${item.name}</h3></div></div>
                <div class="top-box"><div class="item_content u-tint"><img src="${item.imageUrl}" alt="${item.name}"></div></div>
                <div class="bottom-box"><div class="item_content u-drop">
                    <p><b>制作配方</b></p>
                    <p>${item.recipe ? recipe(item.recipe) : '不可制作'}</p>
                </div></div>
                <div class="bottom-box"><div class="item_content u-blur">
                    ${stats.map(line => `<p><b>${line}</b></p>`).join('')}
                    <p><b>物品id：<wbr>${item.prefab}</b></p>
                </div></div>
            </div>
        </article>
        <h2>物品总览</h2>`;
    detail.hidden = false;
})();

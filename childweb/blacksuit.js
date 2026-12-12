(() => {
    const toggle = document.querySelector('.pose-toggle');
    const portrait = document.querySelector('.display-art img');
    const still = portrait.src;
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
        const play = toggle.getAttribute('aria-pressed') !== 'true';
        toggle.setAttribute('aria-pressed', String(play));
        toggle.title = play ? '显示静态立绘' : '播放待机动作';
        portrait.src = play ? '../image/yuzu/blacksuit/idle_loop.gif' : still;
    });

    const byId = id => document.getElementById(id);
    const list = byId('list');
    const picker = byId('bsTabs');
    const choose = byId('roleToggle');
    const search = byId('tradeSearch');
    const grid = byId('bsGrid');
    const pager = list.querySelector('.trade-pages');
    const dialog = byId('tradeModal');
    const roles = new Map([['all', '全部角色'], ['common', '通用']]);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let role = new URL(location.href).searchParams.get('role') || 'all';
    let trades, perPage, results;
    let page = 0;
    let cycle;

    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    function button(text, action) {
        const node = element('button', text);
        node.type = 'button';
        node.addEventListener('click', action);
        return node;
    }

    function image(path, className) {
        const node = element('img', '', className);
        node.src = '../image/' + path;
        node.alt = '';
        return node;
    }

    function avatar(key) {
        return image('yuzu/avatars/' + (key === 'common' ? 'all' : key) + '.png', 'role-avatar');
    }

    function quantity(item) {
        if (item.count === 0) return item.name + '（不消耗）';
        if (item.type === 'effect' || !item.count) return item.name;
        return item.name + ' ×' + item.count;
    }

    function costs(cost) {
        if (cost.type === 'items') return cost.items.map(item => ({
            label: quantity(item), icon: 'yuzu/trade/' + item.icon
        }));
        if (cost.type === 'tag') return [{label: quantity(cost)}];
        if (cost.type === 'stat') {
            const meter = { health: 'Health', sanity: 'Sanity', hunger: 'Hunger' }[cost.stat];
            const amount = cost.percent != null ? cost.percent + '%' : cost.value + ' 点';
            return [{label: cost.name + ' ' + amount, icon: '40px-' + meter + '_Meter.png'}];
        }
        return [{label: '免费'}];
    }

    function isAliceShield(trade) {
        return trade.role === 'alice' && trade.reward.prefab?.endsWith('_shield');
    }

    function rewardIcon(trade) {
        const { reward } = trade;
        const folder = isAliceShield(trade) ? 'AL1S/items/' : 'yuzu/trade/';
        const node = image(folder + reward.icon, 'reward-icon');
        if (reward.icons?.length) node.dataset.icons = reward.icons.join('|');
        return node;
    }

    // 只有当前可见的交易含多种电路图标时才轮播。
    function cycleIcons() {
        clearInterval(cycle);
        if (reduced.matches || document.hidden) return;
        const icons = [...(dialog.open ? dialog : grid).querySelectorAll('[data-icons]')];
        if (!icons.length) return;
        let index = 0;
        cycle = setInterval(() => {
            index++;
            for (const icon of icons) {
                const names = icon.dataset.icons.split('|');
                icon.src = '../image/yuzu/trade/' + names[index % names.length];
            }
        }, 900);
    }

    function showDeal(trade) {
        const {reward, payment, roleName, note} = trade;
        byId('modalTitle').textContent = reward.name;
        byId('modalCost').replaceChildren(...payment.map(item => {
            const row = element('div', '', 'payment');
            if (item.icon) row.append(image(item.icon));
            row.append(element('span', item.label));
            return row;
        }));
        byId('modalReward').replaceChildren(rewardIcon(trade), element('b', quantity(reward)));
        byId('modalDesc').textContent = reward.desc;
        const local = note.includes('需要本局有' + roleName);
        const conditions = note.filter(text => text !== '代价不消耗' && text !== '需要本局有' + roleName);
        const who = trade.role === 'common' ? '所有角色均可兑换' : local ? '本局需要有' + roleName : roleName + '可兑换';
        byId('modalMeta').replaceChildren(avatar(trade.role), element('b', who), ...conditions.map(text => element('span', text)));
        const wiki = byId('modalWiki');
        const related = isAliceShield(trade) ? ['./alice_item_' + reward.prefab + '.html', '查看物品详情'] : {
            '方块入侵': ['./yuzu_mob_creeper.html#spawn', '查看苦力怕'],
            '神秘研究报告': ['#get', '查看召唤方式']
        }[reward.name];
        wiki.hidden = !reward.wiki && !related;
        wiki.href = reward.wiki || related?.[0] || '';
        wiki.textContent = reward.wiki ? '在灰机 Wiki 查看 ↗' : related?.[1] || '';
        wiki.target = reward.wiki ? '_blank' : '_self';
        wiki.rel = 'noopener noreferrer';
        dialog.showModal();
        dialog.querySelector('.deal-content').scrollTop = 0;
        cycleIcons();
    }

    function card(trade) {
        const node = button('', () => showDeal(trade));
        node.className = 'bs-card';
        node.dataset.id = trade.id;
        node.setAttribute('aria-haspopup', 'dialog');
        const text = element('span', '', 'trade-text');
        const price = trade.cost.type === 'free' ? '免费领取' : '所需 ' + trade.price;
        text.append(element('b', quantity(trade.reward)), element('span', price));
        const who = element('span', '', 'trade-role');
        who.append(avatar(trade.role), trade.roleName);
        node.append(rewardIcon(trade), text, who);
        return node;
    }

    function renderPage(index) {
        const pages = Math.ceil(results.length / perPage);
        page = Math.max(0, Math.min(index, pages - 1));
        const start = page * perPage;
        grid.replaceChildren(...results.slice(start, start + perPage).map(card));
        if (!results.length) {
            const clear = button('重置筛选', () => {
                search.value = '';
                selectRole('all');
                search.focus();
            });
            grid.append(element('p', '没有找到符合条件的交易。'), clear);
        }
        byId('tradeCount').textContent = results.length + ' 项';
        pager.hidden = pages <= 1;
        byId('bsPrev').disabled = page === 0;
        byId('bsNext').disabled = page >= pages - 1;
        byId('bsDots').replaceChildren(...Array.from({length: pages}, (_, i) => {
            const dot = button(String(i + 1), () => turn(i));
            dot.setAttribute('aria-label', '第 ' + (i + 1) + ' 页');
            if (i === page) dot.setAttribute('aria-current', 'page');
            return dot;
        }));
        cycleIcons();
    }

    function turn(index) {
        renderPage(index);
        if (list.getBoundingClientRect().top < 0) list.scrollIntoView();
        grid.querySelector('button')?.focus({preventScroll: true});
    }

    function filter() {
        const terms = search.value.trim().toLowerCase().split(/\s+/);
        results = trades.filter(trade => (role === 'all' || trade.role === role)
            && terms.every(term => trade.keywords.includes(term)));
        renderPage(0);
    }

    function togglePicker(open) {
        picker.hidden = !open;
        choose.setAttribute('aria-expanded', String(open));
    }

    function selectRole(key) {
        role = key;
        choose.replaceChildren(avatar(key), roles.get(key));
        const address = new URL(location.href);
        if (key === 'all') address.searchParams.delete('role');
        else address.searchParams.set('role', key);
        if (location.href !== address.href) history.replaceState(null, '', address.href);
        for (const item of picker.children) {
            item.setAttribute('aria-pressed', String(item.dataset.role === key));
        }
        togglePicker(false);
        filter();
    }

    function init(data) {
        perPage = data.perPage || 8;
        trades = data.trades.map(entry => {
            if (entry.role) roles.set(entry.role, entry.roleName);
            const payment = costs(entry.cost);
            const price = payment.map(item => item.label).join(' ＋ ');
            const keywords = [price, entry.reward.name, entry.roleName, entry.reward.desc, entry.role].join(' ').toLowerCase();
            return {...entry, role: entry.role || 'common', payment, price, keywords};
        });
        for (const [key, name] of roles) {
            const option = button(name, () => {
                selectRole(key);
                choose.focus({preventScroll: true});
            });
            option.dataset.role = key;
            option.prepend(avatar(key));
            picker.append(option);
        }
        selectRole(roles.has(role) ? role : 'all');
        list.querySelector('.filters').hidden = false;
        choose.addEventListener('click', () => {
            togglePicker(picker.hidden);
            if (!picker.hidden) picker.querySelector('[aria-pressed="true"]').focus({preventScroll: true});
        });
        document.addEventListener('click', event => {
            if (!picker.hidden && !choose.contains(event.target) && !picker.contains(event.target)) togglePicker(false);
        });
        list.addEventListener('focusin', event => {
            if (event.target !== choose && !picker.contains(event.target)) togglePicker(false);
        });
        list.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !picker.hidden) {
                togglePicker(false);
                choose.focus();
            }
        });
        search.addEventListener('input', filter);
        byId('bsPrev').addEventListener('click', () => turn(page - 1));
        byId('bsNext').addEventListener('click', () => turn(page + 1));
        byId('tradeClose').addEventListener('click', () => dialog.close());
        byId('modalWiki').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', event => {
            if (event.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', cycleIcons);
        document.addEventListener('visibilitychange', cycleIcons);
        reduced.addEventListener('change', cycleIcons);
    }

    async function load() {
        try {
            const response = await fetch('./yuzu_data/trades.json');
            if (!response.ok) throw new Error(response.statusText);
            init(await response.json());
        } catch (error) {
            console.error('交易清单加载失败', error);
            grid.replaceChildren(element('p', location.protocol === 'file:'
                ? '请通过 Wiki 网站或本地预览服务打开交易清单。'
                : '暂时无法读取交易清单。'), button('重新加载', load));
        }
    }
    load();
})();

// 图鉴条目保留在正文中，未启用脚本时也能阅读并打开委托原图。
(() => {
    const config = {
        cards: {
            hint: '搜索卡牌名称、效果',
            unit: '张',
            filters: [
                ['全部效果', ['生存', '战斗', '探索', '资源', '卡牌', '技能', '随从', '固有'], (el, value) =>
                    value === '固有' ? el.textContent.includes('（固有）') : el.dataset.tag === value]
            ]
        },
        task: {
            hint: '搜索委托名称、要求、奖励',
            unit: '项',
            filters: [
                ['全部奖励', ['信用点', '青辉石', '神秘核心', '窥秘权柄', '最高神秘', '高纯度合金', '以太精髓'],
                    (el, value) => el.querySelector('.lh-reward').textContent.includes(value)]
            ]
        },
        shop: {
            hint: '搜索商品名称、价格',
            unit: '条',
            filters: [
                ['全部交易', ['信用点', '青辉石', '可回收'], (el, value) =>
                    value === '可回收' ? el.textContent.includes('回收') : el.dataset.currency === value],
                ['全部等级', ['0级可购', '1级可购', '2级可购', '3级可购'], (el, value) =>
                    Number(el.dataset.level) <= parseInt(value, 10)]
            ]
        }
    };
    const normalize = text => text.normalize('NFKC').toLowerCase().trim();
    const pageSize = 12;

    function setup(section) {
        const kind = section.dataset.kind;
        const {hint, unit, filters} = config[kind];
        const items = [...section.querySelectorAll('article')];
        const grades = [...new Set(items.map(el => el.dataset.grade))];
        const keywords = new Map(items.map(el => [el, normalize(el.textContent).replace(/\s+/g, '')]));
        const name = section.getAttribute('aria-label');
        section.insertAdjacentHTML('afterbegin', `
            <div class="lh-tools" role="search" aria-label="${name}" tabindex="-1">
                <div class="lh-fields">
                    <input type="search" placeholder="${hint}" aria-label="${hint}" autocomplete="off">
                    ${filters.map(([title, options]) => `<select aria-label="${title}">
                        <option value="">${title}</option>
                        ${options.map(value => `<option>${value}</option>`).join('')}
                    </select>`).join('')}
                    <button type="button" class="lh-reset">重置</button>
                </div>
                <div class="lh-choices" role="group" aria-label="${name}分类">
                    ${['', ...grades].map(value => `<button type="button" data-choice="${value}">${value || '全部'}</button>`).join('')}
                    <output aria-live="polite"></output>
                </div>
            </div>`);
        section.insertAdjacentHTML('beforeend', `
            <div class="lh-empty" hidden>没有符合条件的结果，请更换关键词或重置筛选。</div>
            <div class="lh-pager">
                <button type="button">上一页</button>
                <select aria-label="${name}页码"></select>
                <button type="button">下一页</button>
            </div>`);
        const tools = section.querySelector('.lh-tools');
        const search = tools.querySelector('input');
        const selects = [...tools.querySelectorAll('select')];
        const choices = [...tools.querySelectorAll('[data-choice]')];
        const count = tools.querySelector('output');
        const empty = section.querySelector('.lh-empty');
        const pager = section.querySelector('.lh-pager');
        const [prev, pages, next] = pager.children;
        let grade = '';
        let matches = [];
        let current = 1;

        function showPage(number, scroll = true) {
            current = number;
            const offset = (number - 1) * pageSize;
            const visible = new Set(matches.slice(offset, offset + pageSize));
            for (const item of items) item.hidden = !visible.has(item);
            pages.value = String(number);
            prev.disabled = number === 1;
            next.disabled = number === pages.length;
            if (scroll) {
                tools.focus({preventScroll: true});
                tools.scrollIntoView({block: 'start'});
            }
        }

        function filter() {
            const words = normalize(search.value).split(/\s+/);
            matches = items.filter(item =>
                (!grade || item.dataset.grade === grade) &&
                words.every(word => keywords.get(item).includes(word)) &&
                selects.every((select, i) => !select.value || filters[i][2](item, select.value))
            );
            for (const button of choices) {
                button.setAttribute('aria-pressed', String(button.dataset.choice === grade));
            }
            count.textContent = `${matches.length} / ${items.length} ${unit}`;
            const total = Math.ceil(matches.length / pageSize);
            pages.replaceChildren();
            for (let i = 1; i <= total; i++) pages.add(new Option(`第 ${i} / ${total} 页`, i));
            empty.hidden = total !== 0;
            pager.hidden = total <= 1;
            showPage(1, false);
        }

        function reset(value = '') {
            grade = value;
            search.value = '';
            selects.forEach(select => select.value = '');
            filter();
        }

        search.addEventListener('input', filter);
        selects.forEach(select => select.addEventListener('change', filter));
        choices.forEach(button => button.addEventListener('click', () => {
            grade = button.dataset.choice;
            filter();
        }));
        tools.querySelector('.lh-reset').addEventListener('click', () => reset());
        prev.addEventListener('click', () => showPage(current - 1));
        next.addEventListener('click', () => showPage(current + 1));
        pages.addEventListener('change', () => showPage(Number(pages.value)));

        // 物品详情页和旧书签仍会链接到各品质的锚点。
        if (kind === 'cards') {
            const anchors = {'#white': '白色', '#golden': '金色', '#colourful': '彩色', '#black': '诅咒'};
            window.addEventListener('hashchange', () => {
                if (anchors[location.hash] || location.hash === '#cards') reset(anchors[location.hash]);
            });
            reset(anchors[location.hash]);
        } else {
            filter();
        }
    }

    document.querySelectorAll('.lh-index').forEach(setup);

    const dialog = document.querySelector('.lh-viewer');
    const tasks = document.querySelector('[data-kind="task"]');
    if (tasks && dialog) {
        const board = dialog.querySelector('img');
        const caption = dialog.querySelector('h3');
        tasks.addEventListener('click', event => {
            const link = event.target.closest('.lh-notice');
            if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            caption.textContent = link.querySelector('img').alt;
            board.src = link.href;
            dialog.showModal();
        });
    }
    if (dialog) {
        dialog.querySelector('header button').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', event => {
            if (event.target === dialog) dialog.close();
        });
    }
})();

// 顺序与原档案目录一致。未发布的角色只提供形象预览。
const students = [
    {
        id: 'hina', name: '空崎日奈', label: '日奈', academy: 'gehenna', club: '风纪委员会',
        mod: 'hina/hina_none.png', page: 'hina', items: 'hina_item', status: 'beta',
        quote: '风纪委员长日奈。你应该听过我的名字...请多关照。', stats: [200, 100, 250]
    },
    {
        id: 'yuzu', name: '花冈柚子', label: '柚子', academy: 'millennium', club: '游戏开发部',
        mod: 'yuzu/yuzu_none.png', page: 'yuzu', items: 'yuzu_item',
        quote: '游戏开发部，部长……柚子。真…真的要……把我带上吗？', stats: [125, 150, 120]
    },
    {
        id: 'iroha', pair: 'ibuki', name: '虎丸车组', label: '虎丸车组', academy: 'gehenna', club: '万魔殿',
        mod: 'iroha_ibuki/iroha_ibuki.png', page: 'iroha_ibuki', items: 'iroha_ibuki_item', status: 'dev',
        quote: '啊！伊吕波前辈，在那边！\n我们走吧，伊吹。',
        pairStats: [
            { name: '枣伊吕波', stats: [150, 150, 200] },
            { name: '丹花伊吹', stats: [75, 150, 180] }
        ]
    },
    {
        id: 'swimsuit', name: '小鸟游星野', edition: '葉', label: '星野·葉', academy: 'abydos',
        club: '对策委员会', mod: 'hoshino_leaf/hoshino2_none.png', page: 'leaf_hoshino', items: 'leaf_hoshino_item',
        quote: '呼啊~摸鱼可是很重要的~', stats: [200, 100, 150]
    },
    {
        id: 'hoshino', name: '小鸟游星野', edition: '鲸', label: '星野·鲸', academy: 'abydos',
        club: '对策委员会', mod: 'hoshino_whale/whale_hoshino_none.png', page: 'whale_hoshino', items: 'hoshino_item',
        quote: '呼哇，随便做做吧~ 摸鱼可是很重要的~', stats: [225, 150, 150]
    },
    { id: 'fuuka', name: '爱清枫香', label: '枫香', academy: 'gehenna', club: '给食部' },
    {
        id: 'aris', name: '天童爱丽丝', label: '爱丽丝', academy: 'millennium', club: '游戏开发部',
        mod: 'AL1S/alice.png', page: 'alice', items: 'alice_item',
        quote: '勇者啊。愿光明与你同在。', stats: [100, 100, 100]
    },
    {
        id: 'kei', name: '天童柯伊', label: '柯伊', academy: 'millennium', club: '特异现象调查部',
        mod: 'kei/kei.png',
        page: 'https://caihangnnn.github.io/Tendou-Kei-Wiki/index.html',
        items: 'https://caihangnnn.github.io/Tendou-Kei-Wiki/items.html',
        quote: '我的名字是柯伊——我，就是我。', stats: [180, 180, 180],
        statMeta: [
            { label: '生命', icon: './image/kei/vital_integrity_full.png' },
            { label: '能量', icon: './image/kei/vital_power_full.png' },
            { label: '心神', icon: './image/kei/vital_stability_full.png' }
        ]
    },
    { id: 'hikari', pair: 'nozomi', name: '铁道双子', label: '铁道双子', academy: 'highlander', club: '中央控制中心', mod: 'CCC_Tachibana/CCC_Tachibana.jpg' },
    { id: 'seia', name: '百合园圣娅', label: '圣娅', academy: 'trinity', club: '茶话会', mod: 'seia/seia_none.png' },
    { id: 'minori', name: '安守实梨', label: '实梨', academy: 'redwinter', club: '工务部', mod: 'minori/minori_none.png' },
    { id: 'maki', name: '小涂真纪', label: '真纪', academy: 'millennium', club: '真理部', mod: 'maki/maki_none.png' },
    {
        id: 'atsuko', name: '秤亚津子', label: '亚津子', academy: 'arius', club: '阿里乌斯小队',
        mod: 'atsuko/atsuko.png',
        quote: '......我的名字是秤亚津子。\n老师有什么希望我做的吗？\n如果是我能做到的就好了。'
    }
];

const schools = {
    abydos: '阿拜多斯高中', gehenna: '格黑娜学园', millennium: '千年科学学园',
    highlander: '海兰德铁道学院', trinity: '圣三一综合学园', redwinter: '红冬联邦学园',
    arius: '阿里乌斯分校'
};

const modStatuses = {
    beta: { label: '内测', title: '内测中（未正式发布）' },
    dev: { label: '开发中', title: '开发中（未正式发布）' }
};

const defaultStatMeta = [
    { label: '生命', icon: './image/40px-Health_Meter.png' },
    { label: '饱食', icon: './image/40px-Hunger_Meter.png' },
    { label: '理智', icon: './image/40px-Sanity_Meter.png' }
];

const roster = document.querySelector('.roster-list');
const stage = document.querySelector('.stage');
const artArea = document.querySelector('.art-area');
const art = document.querySelector('#art');
const artSwitch = document.querySelector('#art-switch');
const profileSheet = document.querySelector('.profile-sheet');
const community = document.querySelector('#image-popup');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = students.findIndex(student => student.id === 'hina');
let modView = false;
let position = current;
let gesture;
let snapFrame;
let profileMotion;
const slides = new Map();

function wrap(index) {
    return (index % students.length + students.length) % students.length;
}

function fullName(student) {
    return student.name + (student.edition ? '（' + student.edition + '）' : '');
}

const selectors = students.map((student, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'student';
    const status = student.page && student.status ? modStatuses[student.status] : null;
    button.title = fullName(student) + (student.page ? (status ? ' · ' + status.title : '') : ' · 暂未开放');
    button.setAttribute('aria-label', button.title);
    button.innerHTML = `
        <span class="face">
            <img src="image/ba/${student.pair ? 'portraits' : 'faces'}/${student.id}.webp" alt="" draggable="false">
            ${student.pair ? '<img src="image/ba/portraits/' + student.pair + '.webp" alt="" draggable="false">' : ''}
            <span>${student.label}</span>
        </span>
        ${student.page ? (status ? `<span class="status-badge is-${student.status}" aria-hidden="true">${status.label}</span>` : '') : '<svg class="locked" aria-hidden="true"><use href="#lock"/></svg>'}`;
    button.addEventListener('click', () => select(index));
    roster.append(button);
    return button;
});

function getSlide(index) {
    const student = students[wrap(index)];
    if (slides.has(student)) return slides.get(student);
    const slide = document.createElement('span');
    const useMod = modView && student.mod;
    const sources = useMod ? ['image/' + student.mod] :
        [student.id, student.pair].filter(Boolean).map(id => 'image/ba/portraits/' + id + '.webp');
    slide.className = 'art ' + (useMod ? 'mod' : student.id);
    slide.append(...sources.map(src => {
        const image = new Image();
        image.alt = '';
        image.draggable = false;
        image.src = src;
        return image;
    }));
    slides.set(student, slide);
    return slide;
}

// 位置以相邻立绘的间距为单位，允许跨过首尾。只挂载视野中的一到两张立绘。
const slideSpacing = 0.76;
function drawArt(next, appear = false) {
    position = next;
    const left = Math.floor(position);
    const right = Math.ceil(position);
    const first = getSlide(left);
    const last = getSlide(right);
    if (art.firstElementChild !== first || art.lastElementChild !== last) {
        if (first === last) art.replaceChildren(first);
        else art.replaceChildren(first, last);
    }
    for (let i = left; i <= right; i++) {
        const slide = getSlide(i);
        const distance = i - position;
        slide.classList.toggle('appear', appear);
        slide.style.transform = distance ? `translate3d(${distance * slideSpacing * 100}%,0,0)` : '';
        slide.style.opacity = distance ? 1 - Math.abs(distance) ** 3 : '';
    }
}

function snapTo(index, previousHeight) {
    if (reduceMotion.matches) {
        drawArt(index);
        return;
    }
    const from = position;
    const duration = 160 + Math.abs(index - from) * 280;
    // 手机上资料卡与立绘共用高度，切换到未开放的角色时避免立绘突然变大。
    const height = profileSheet.getBoundingClientRect().height;
    if (height !== previousHeight) {
        profileMotion = profileSheet.animate(
            [{ height: previousHeight + 'px' }, { height: height + 'px' }],
            { duration, easing: 'cubic-bezier(.33, 1, .67, 1)' }
        );
    }
    const start = performance.now();
    function step(now) {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        drawArt(index + (from - index) * (1 - t) ** 3);
        if (t < 1) snapFrame = requestAnimationFrame(step);
    }
    if (from !== index) snapFrame = requestAnimationFrame(step);
}

function setLink(link, page) {
    if (page) {
        const external = /^https?:\/\//i.test(page);
        link.href = external ? page : 'childweb/' + page + '.html';
        if (external) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        } else {
            link.removeAttribute('target');
            link.removeAttribute('rel');
        }
    } else {
        link.removeAttribute('href');
        link.removeAttribute('target');
        link.removeAttribute('rel');
    }
}

function select(index, { focus = false, snap = false } = {}) {
    cancelAnimationFrame(snapFrame);
    const previousHeight = snap ? profileSheet.getBoundingClientRect().height : 0;
    profileMotion?.cancel();
    const previous = current;
    current = wrap(index);
    if (previous !== current) document.dispatchEvent(new Event('wiki:student-change'));
    const student = students[current];
    selectors.forEach((button, i) => {
        button.setAttribute('aria-pressed', i === current);
        button.tabIndex = i === current ? 0 : -1;
    });
    const active = selectors[current];
    if (focus) active.focus({ preventScroll: true });
    // 只滚动头像列表，避免手机上的整个页面随选角跳动。
    roster.scrollTo({
        left: active.offsetLeft + (active.offsetWidth - roster.clientWidth) / 2,
        behavior: reduceMotion.matches ? 'instant' : 'smooth'
    });
    artSwitch.hidden = !student.mod;
    artSwitch.querySelector('span').textContent = modView && student.mod ? '学生立绘' : '模组形象';
    art.setAttribute('aria-label', fullName(student));
    setLink(art, student.page);
    setLink(document.querySelector('#profile-link'), student.page);
    setLink(document.querySelector('#items-link'), student.items);
    document.querySelector('.school').textContent = schools[student.academy];
    document.querySelector('.club').textContent = student.club;
    document.querySelector('.crest').src = 'image/ba/schools/' + student.academy + '.webp';
    document.querySelector('#current').textContent = String(current + 1).padStart(2, '0');
    const title = document.querySelector('#character-name');
    title.textContent = student.name;
    if (student.edition) {
        const edition = document.createElement('span');
        edition.textContent = student.edition;
        title.append(edition);
    }
    document.querySelector('.quote').textContent = student.quote || '';
    document.querySelector('.pending').hidden = Boolean(student.page);
    const statsEl = document.querySelector('.stats');
    const pairStatsEl = document.querySelector('.stats-pair');
    statsEl.hidden = !student.stats;
    pairStatsEl.hidden = !student.pairStats;
    const statMeta = student.statMeta || defaultStatMeta;
    document.querySelectorAll('.stats > div').forEach((el, i) => {
        const dt = el.querySelector('dt');
        dt.querySelector('img').src = statMeta[i].icon;
        dt.lastChild.textContent = statMeta[i].label;
        el.querySelector('dd').textContent = student.stats?.[i] ?? '';
    });
    if (student.pairStats) {
        pairStatsEl.replaceChildren(...student.pairStats.map(member => {
            const col = document.createElement('div');
            col.className = 'stats-pair-col';
            const heading = document.createElement('div');
            heading.className = 'stats-pair-name';
            heading.textContent = member.name;
            const list = document.createElement('dl');
            list.className = 'stats-pair-list';
            member.stats.forEach((val, i) => {
                const row = document.createElement('div');
                const dt = document.createElement('dt');
                const img = document.createElement('img');
                img.src = statMeta[i].icon;
                img.alt = statMeta[i].label;
                img.title = statMeta[i].label;
                dt.append(img);
                const dd = document.createElement('dd');
                dd.textContent = val;
                row.append(dt, dd);
                list.append(row);
            });
            col.append(heading, list);
            return col;
        }));
    } else {
        pairStatsEl.replaceChildren();
    }
    if (snap) snapTo(index, previousHeight);
    else drawArt(current, true);
}

artSwitch.addEventListener('click', () => {
    modView = !modView;
    slides.clear();
    select(current);
});
document.querySelector('#previous-character').addEventListener('click', () => select(current - 1));
document.querySelector('#next-character').addEventListener('click', () => select(current + 1));
document.addEventListener('keydown', event => {
    if (gesture?.dragging || document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1), { focus: roster.contains(document.activeElement) });
});

let lastWheelStep = -Infinity;
document.querySelector('.character-directory').addEventListener('wheel', event => {
    if (event.ctrlKey || community.open) return;
    if (document.documentElement.scrollHeight > innerHeight && !roster.contains(event.target)) return;
    if (roster.contains(event.target) && Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const delta = event.deltaY || event.deltaX;
    if (!delta) return;
    event.preventDefault();
    if (gesture?.dragging || event.timeStamp - lastWheelStep < 230) return;
    lastWheelStep = event.timeStamp;
    select(current + Math.sign(delta));
}, { passive: false });

// 确认横拖后再捕获指针，轻点仍打开档案，纵向滚动交给浏览器。
stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button, .profile-actions')) return;
    if (event.pointerType === 'mouse' && !artArea.contains(event.target)) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    getSlide(current - 1);
    getSlide(current + 1);
});

window.addEventListener('pointermove', event => {
    if (event.pointerId !== gesture?.id) return;
    const dx = event.clientX - gesture.x;
    if (!gesture.dragging) {
        const dy = event.clientY - gesture.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
        if (Math.abs(dx) <= Math.abs(dy)) {
            gesture = null;
            return;
        }
        cancelAnimationFrame(snapFrame);
        gesture.dragging = true;
        gesture.start = position;
        gesture.spacing = art.clientWidth * slideSpacing;
        stage.setPointerCapture(event.pointerId);
        artArea.classList.add('is-dragging');
    }
    drawArt(gesture.start - dx / gesture.spacing);
});

function finishDrag(event) {
    if (!gesture || (event.pointerId != null && event.pointerId !== gesture.id)) return;
    const drag = gesture;
    gesture = null;
    if (!drag.dragging) return;
    artArea.classList.remove('is-dragging');
    if (stage.hasPointerCapture(drag.id)) stage.releasePointerCapture(drag.id);
    if (event.type === 'pointerup') drawArt(drag.start - (event.clientX - drag.x) / drag.spacing);
    select(Math.round(position), { snap: true });
}
window.addEventListener('pointerup', finishDrag);
window.addEventListener('pointercancel', finishDrag);
window.addEventListener('blur', finishDrag);
stage.addEventListener('lostpointercapture', event => {
    // 触屏从图片转交捕获时，图片自身也会冒泡该事件。
    if (event.target === stage) finishDrag(event);
});
document.querySelector('#icon-btn').addEventListener('click', () => community.showModal());
community.addEventListener('click', event => {
    const bounds = community.getBoundingClientRect();
    if (event.target === community && (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom)) community.close();
});

select(current);

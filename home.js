// 顺序与原档案目录一致。未发布的角色只提供形象预览。
const students = [
    {
        id: 'hina', name: '空崎日奈', label: '日奈', academy: 'gehenna', club: '风纪委员会',
        mod: 'hina/hina_none.png', page: 'hina', items: 'hina_item',
        quote: '风纪委员长日奈。你应该听过我的名字...请多关照。', stats: [200, 100, 250]
    },
    {
        id: 'yuzu', name: '花冈柚子', label: '柚子', academy: 'millennium', club: '游戏开发部',
        mod: 'yuzu/yuzu_none.png', page: 'yuzu', items: 'yuzu_item',
        quote: '游戏开发部，部长……柚子。真…真的要……把我带上吗？', stats: [125, 150, 120]
    },
    {
        id: 'swimsuit', name: '小鸟游星野', edition: '葉', label: '星野·葉', academy: 'abydos',
        club: '对策委员会', mod: 'hoshino_leaf/hoshino2_none.png'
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
    { id: 'hikari', pair: 'nozomi', name: '铁道双子', label: '铁道双子', academy: 'highlander', club: '中央控制中心', mod: 'CCC_Tachibana/CCC_Tachibana.jpg' },
    { id: 'seia', name: '百合园圣娅', label: '圣娅', academy: 'trinity', club: '茶话会', mod: 'seia/seia_none.png' },
    { id: 'minori', name: '安守实梨', label: '实梨', academy: 'redwinter', club: '工务部', mod: 'minori/minori_none.png' },
    { id: 'maki', name: '小涂真纪', label: '真纪', academy: 'millennium', club: '真理部', mod: 'maki/maki_none.png' }
];

const schools = {
    abydos: '阿拜多斯高中', gehenna: '格黑娜学园', millennium: '千年科学学园',
    highlander: '海兰德铁道学院', trinity: '圣三一综合学园', redwinter: '红冬联邦学园'
};

const roster = document.querySelector('.roster-list');
const stage = document.querySelector('.stage');
const art = document.querySelector('#art');
const artSwitch = document.querySelector('#art-switch');
const community = document.querySelector('#image-popup');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = students.findIndex(student => student.id === 'hina');
let modView = false;

function fullName(student) {
    return student.name + (student.edition ? '（' + student.edition + '）' : '');
}

const selectors = students.map((student, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'student';
    button.title = fullName(student) + (student.page ? '' : ' · 暂未开放');
    button.setAttribute('aria-label', button.title);
    button.innerHTML = `
        <span class="face">
            <img src="image/ba/${student.pair ? 'portraits' : 'faces'}/${student.id}.webp" alt="" draggable="false">
            ${student.pair ? '<img src="image/ba/portraits/' + student.pair + '.webp" alt="" draggable="false">' : ''}
            <span>${student.label}</span>
        </span>
        ${student.page ? '' : '<svg class="locked" aria-hidden="true"><use href="#lock"/></svg>'}`;
    button.addEventListener('click', () => select(index));
    roster.append(button);
    return button;
});

function showArt(student) {
    const useMod = modView && student.mod;
    const sources = useMod ? ['image/' + student.mod] :
        [student.id, student.pair].filter(Boolean).map(id => 'image/ba/portraits/' + id + '.webp');
    art.className = 'art ' + (useMod ? 'mod' : student.id);
    art.replaceChildren(...sources.map(src => {
        const image = new Image();
        image.alt = '';
        image.draggable = false;
        image.src = src;
        return image;
    }));
    artSwitch.hidden = !student.mod;
    artSwitch.querySelector('span').textContent = useMod ? '学生立绘' : '模组形象';
}

function setLink(link, page) {
    if (page) link.href = 'childweb/' + page + '.html';
    else link.removeAttribute('href');
}

function select(index, focus = false) {
    current = (index + students.length) % students.length;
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
    showArt(student);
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
    document.querySelector('.stats').hidden = !student.stats;
    document.querySelectorAll('.stats dd').forEach((el, i) => el.textContent = student.stats?.[i] ?? '');
}

artSwitch.addEventListener('click', () => {
    modView = !modView;
    showArt(students[current]);
});
document.querySelector('#previous-character').addEventListener('click', () => select(current - 1));
document.querySelector('#next-character').addEventListener('click', () => select(current + 1));
document.addEventListener('keydown', event => {
    if (community.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1), roster.contains(document.activeElement));
});

let lastWheelStep = -Infinity;
document.querySelector('.character-directory').addEventListener('wheel', event => {
    if (event.ctrlKey || community.open) return;
    if (document.documentElement.scrollHeight > innerHeight && !roster.contains(event.target)) return;
    if (roster.contains(event.target) && Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const delta = event.deltaY || event.deltaX;
    if (!delta) return;
    event.preventDefault();
    if (event.timeStamp - lastWheelStep < 230) return;
    lastWheelStep = event.timeStamp;
    select(current + Math.sign(delta));
}, { passive: false });

// 立绘区滑动切换，底栏保留原生的横向滚动。
let gesture;
stage.addEventListener('touchstart', event => {
    gesture = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
stage.addEventListener('touchend', event => {
    if (!gesture) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - gesture.clientX;
    const dy = touch.clientY - gesture.clientY;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
        event.preventDefault();
        select(current - Math.sign(dx));
    }
    gesture = null;
}, { passive: false });
stage.addEventListener('touchcancel', () => { gesture = null; });
document.querySelector('#icon-btn').addEventListener('click', () => community.showModal());
community.addEventListener('click', event => {
    const bounds = community.getBoundingClientRect();
    if (event.target === community && (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom)) community.close();
});

select(current);

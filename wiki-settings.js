// 在首屏绘制前恢复外观。声音只响应用户操作。
(() => {
    const root = document.documentElement;
    const base = new URL('audio/ui/', document.currentScript.src);
    const key = 'ba-wiki.preferences.v1';
    const defaults = { theme: 'day', volume: 45, muted: false };

    function read() {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            return {
                theme: saved?.theme === 'night' ? 'night' : 'day',
                volume: Number.isFinite(saved?.volume) ? Math.min(100, Math.max(0, saved.volume)) : defaults.volume,
                muted: saved?.muted === true
            };
        } catch { return { ...defaults }; }
    }

    let prefs = read();
    root.dataset.theme = prefs.theme;

    // 来自本地 sfx_ui 资源包。按各段原始响度补偿，避免连续操作时音量突变。
    const clips = {
        tap:    ['Button_Touch', 1.4],
        select: ['Button_Carrier_Click', .85],
        open:   ['Button_Carrier_Open', .8],
        back:   ['Button_Back', .65],
        switch: ['Button_Field_M', 1.9],
        notice: ['Notice', 1.2]
    };
    const buffers = new Map();
    let context, master, last = -Infinity;
    const gain = () => prefs.muted ? 0 : prefs.volume / 100;
    const url = name => new URL('UI_' + clips[name][0] + '.wav', base);

    // 首次手势内解锁音频，兼容手机浏览器；静音时不启动音频设备。
    function unlock() {
        if (!gain() || !window.AudioContext || location.protocol === 'file:') return;
        try {
            if (!context) {
                context = new AudioContext();
                master = context.createGain();
                master.gain.value = gain();
                master.connect(context.destination);
                for (const name of Object.keys(clips)) {
                    buffers.set(name, fetch(url(name)).then(r => r.arrayBuffer())
                        .then(data => context.decodeAudioData(data)).catch(() => null));
                }
            }
            if (context.state !== 'running') context.resume().catch(() => {});
        } catch { /* 音频设备不可用时保留页面操作。 */ }
    }

    async function play(name) {
        const now = performance.now();
        if (!gain() || document.hidden || now - last < 45) return;
        last = now;
        unlock();
        const buffer = await buffers.get(name);
        if (last !== now || !gain() || document.hidden || performance.now() - now > 400) return;
        if (!buffer) {
            const sound = new Audio(url(name));
            sound.volume = Math.min(1, gain() * clips[name][1]);
            sound.play().catch(() => {});
            return;
        }
        const source = context.createBufferSource();
        const level = context.createGain();
        level.gain.value = clips[name][1];
        source.buffer = buffer;
        source.connect(level).connect(master);
        source.start();
    }

    const icons = {
        gear: '<path d="m9.5 3 .6-1h3.8l.6 2.5 2 .9 2.2-1.2 2.7 3-1.3 2.2.6 2.1 2.1 1-.7 4-2.5.2-1.4 1.8.4 2.3-3.6 1.7-1.8-1.9h-2.4L9 22.5l-3.6-1.7.4-2.3-1.4-1.8-2.5-.2-.7-4 2.1-1 .6-2.1-1.3-2.2 2.7-3 2.2 1.2 2-.9Z"/><circle cx="12" cy="12" r="3.7"/>',
        close: '<path d="m5 5 14 14M5 19 19 5"/>',
        sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
        mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
        check: '<path d="m5 12 5 5 9-10"/>'
    };
    const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24">' + icons[name] + '</svg>';

    function setup() {
        const home = document.querySelector('.home-header-inner');
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'wiki-settings-trigger' + (home ? ' bevel' : '');
        trigger.title = '设置';
        trigger.setAttribute('aria-label', '设置');
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.innerHTML = icon('gear');
        if (home) home.querySelector('.community-button').before(trigger);
        else document.querySelector('.sidebar-header').append(trigger);

        const dialog = document.createElement('dialog');
        dialog.className = 'wiki-settings';
        dialog.setAttribute('aria-labelledby', 'settings-title');
        dialog.innerHTML = `
            <header><h2 id="settings-title">设置</h2>
                <button type="button" class="settings-close" aria-label="关闭设置">${icon('close')}</button>
            </header>
            <div class="settings-body">
                <fieldset>
                    <legend>界面配色</legend>
                    <div class="theme-options">
                        <label><input type="radio" name="wiki-theme" value="day">
                            <span class="theme-preview day"></span><span>日间模式${icon('check')}</span>
                        </label>
                        <label><input type="radio" name="wiki-theme" value="night">
                            <span class="theme-preview night"></span><span>夜间模式${icon('check')}</span>
                        </label>
                    </div>
                </fieldset>
                <div class="volume-title"><label for="wiki-volume">交互音效</label><output for="wiki-volume"></output></div>
                <div class="volume-controls">
                    <button type="button" class="mute-button"></button>
                    <input type="range" id="wiki-volume" min="0" max="100" step="1">
                    <button type="button" class="test-sound">试听</button>
                </div>
            </div>`;
        document.body.append(dialog);
        const range = dialog.querySelector('input[type=range]');
        const mute = dialog.querySelector('.mute-button');
        const test = dialog.querySelector('.test-sound');
        const themes = dialog.querySelectorAll('input[type=radio]');

        function render() {
            root.dataset.theme = prefs.theme;
            themes.forEach(input => input.checked = input.value === prefs.theme);
            if (master) master.gain.value = gain();
            range.value = prefs.volume;
            range.style.setProperty('--volume', prefs.volume + '%');
            dialog.querySelector('output').textContent = prefs.muted ? '已静音' : prefs.volume + '%';
            const label = gain() ? '静音' : '开启音效';
            if (mute.title !== label) {
                mute.title = label;
                mute.setAttribute('aria-label', label);
                mute.innerHTML = icon(gain() ? 'sound' : 'mute');
            }
            test.disabled = !gain();
        }
        function update(changes) {
            Object.assign(prefs, changes);
            render();
            try { localStorage.setItem(key, JSON.stringify(prefs)); } catch { /* 隐私模式下仍能在当前页使用 */ }
        }
        function restore() { prefs = read(); render(); }
        render();
        window.addEventListener('storage', event => { if (event.key === key || !event.key) restore(); });
        window.addEventListener('pageshow', event => { if (event.persisted) restore(); });

        trigger.addEventListener('click', () => dialog.showModal());
        dialog.querySelector('.settings-close').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', event => {
            if (event.target !== dialog) return;
            const box = dialog.getBoundingClientRect();
            if (event.clientX < box.left || event.clientX > box.right ||
                event.clientY < box.top || event.clientY > box.bottom) dialog.close();
        });
        themes.forEach(input => input.addEventListener('change', () => {
            update({ theme: input.value });
            play('switch');
        }));
        range.addEventListener('input', () => update({ volume: range.valueAsNumber, muted: false }));
        range.addEventListener('change', () => play('notice'));
        mute.addEventListener('click', () => {
            update({ muted: Boolean(gain()), volume: prefs.volume || defaults.volume });
            play('notice');
        });
        test.addEventListener('click', () => play('notice'));
    }

    document.addEventListener('DOMContentLoaded', setup, { once: true });
    // 有些旧导航把 .menu-item 包在链接里，按下与点击必须识别为同一次操作。
    let soundedLink;
    document.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !event.isPrimary) return;
        unlock();
        // 鼠标按下时先响，避免离开页面截断短音。触屏等确认点击，滑动不响。
        const link = event.target.closest('a[href]');
        soundedLink = null;
        if (event.pointerType === 'mouse' && link && !link.matches('#art, .menu-item[aria-expanded]')) {
            soundedLink = link;
            play(link.id === 'icon-btn' ? 'back' : 'tap');
        }
    }, { capture: true, passive: true });
    document.addEventListener('wiki:student-change', () => play('notice'));
    document.addEventListener('close', event => {
        if (event.target instanceof HTMLDialogElement) play('back');
    }, true);
    document.addEventListener('change', event => {
        if (event.target.matches('input:is([type=checkbox], [type=radio])') && !event.target.closest('.wiki-settings')) play('switch');
    });
    document.addEventListener('click', event => {
        const el = event.target.closest('a[href], button, summary, .menu-item, .indicator');
        if (!el || el.closest('.wiki-settings, :disabled, [aria-disabled=true]') ||
            el.matches('.audio-btn, .student, .directory-arrow, .community-close, #tradeClose, #modalWiki')) return;
        if (event.detail && soundedLink && el.closest('a[href]') === soundedLink) return;
        if (el.matches('[aria-haspopup=dialog], .bs-card, [aria-expanded=false]')) play('open');
        else if (el.matches('[aria-expanded=true], .wiki-article #icon-btn, details[open] > summary')) play('back');
        else if (el.matches('.carousel-btn, .indicator, .category-btn, #bsTabs button, .trade-pages button')) play('select');
        else if (el.matches('#art-switch, .pose-toggle')) play('switch');
        else play('tap');
    }, true);
})();

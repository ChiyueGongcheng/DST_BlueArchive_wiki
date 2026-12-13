// 只在主动揭晓时把套装说明加入弹窗，避免正文搜索和预览直接展示。
(() => {
    const effects = `
        <details name="set-effect">
            <summary>嗝屁猫</summary>
            <p>获得<b>嗝屁猫、嗝屁猫的尾巴、嗝屁猫的项圈、嗝屁猫的爪子</b>中的任意<b>3种</b>后，可以在平板的套装栏中召唤或收回<b>大虎</b>。</p>
            <p>大虎初始拥有<b>500点生命值、45点攻击力</b>。每喂一条淡水鱼或鳗鱼，大虎的生命上限和攻击力提高<b>3%</b>，喂海鱼则提高<b>7%</b>。</p>
            <p>喂齐<b>春、夏、秋、冬</b>四种季节鱼后，大虎会获得<b>扇形爪击和反伤</b>的效果。大虎死亡后会在<b>2天</b>后复活。</p>
        </details>
        <details name="set-effect">
            <summary>圣光</summary>
            <p>同时拥有<b>净化之光、战车和涤荡</b>后，使用卡牌光环击杀<b>5只传奇生物</b>即可解锁。</p>
            <p>净化之光与战车的效果合并，每<b>0.3秒</b>造成1次伤害。附近作物的生长速度变为原来的<b>4倍</b>，并自动补充水分和养分。</p>
        </details>
        <details name="set-effect">
            <summary>电灯泡套装</summary>
            <p>电灯泡的层数<b>超过100层</b>后解锁。可以在套装栏中调整生效的层数，每层增加<b>0.5单位距离</b>的光照半径。</p>
            <p>星野所在位置的光照越强，造成的伤害越高，最高增加<b>100%</b>。</p>
        </details>
        <details name="set-effect">
            <summary>水族馆馆长</summary>
            <p>将<b>6种不同的鱼</b>放入 <a href="./leaf_hoshino_item.html?id=mini_aquarium"><u><b>阿拜多斯迷你水族箱</b></u></a> 后解锁。此时星野获得<b>70%的防水和12%的移动速度加成</b>。</p>
            <p>每多收集一种鱼，额外获得<b>5%的防水和1%的移动速度加成</b>，最高为<b>100%的防水和18%的移动速度加成</b>。</p>
            <p>开启光环后，周围<b>8单位距离</b>内的大虎攻击速度增加<b>30%</b>，每<b>5秒</b>恢复<b>生命上限1%</b>的生命值。</p>
        </details>
        <details name="set-effect">
            <summary>商业大亨</summary>
            <p>信用点的收入与支出累计达到<b>50000</b>，或同时持有<b>30000信用点</b>时解锁。商店内物品<b>打八五折</b>，每天额外获得<b>2次</b>免费刷新次数。</p>
            <ul>
                <li><strong>钞能力：</strong> 开启后，每次触发消耗<b>25信用点</b>，额外造成<b>120点位面伤害</b>。</li>
                <li><strong>紧急空投：</strong> 消耗<b>500信用点</b>获得随机物资，每天可以使用<b>1次</b>，有概率获得 <a href="./leaf_hoshino_item.html?id=food_energy_drink"><u><b>能量饮料</b></u></a>。</li>
            </ul>
        </details>`;

    const portrait = document.querySelector('.lh-nap button');
    const line = document.querySelector('.lh-nap [aria-live]');
    const sleeping = line.textContent;
    const dialog = document.querySelector('#set-viewer');
    const content = dialog.querySelector('.lh-effects');
    let taps = 0;
    let timeout;

    function fallAsleep() {
        clearTimeout(timeout);
        taps = 0;
        if (line.textContent !== sleeping) line.textContent = sleeping;
    }

    portrait.disabled = false;
    portrait.addEventListener('keydown', event => {
        if (event.repeat && event.key === 'Enter') event.preventDefault();
    });
    portrait.addEventListener('click', () => {
        if (dialog.open) return;
        // 台词中的“五分钟”是线索。五秒内点五次，不累计零散的点击。
        taps++;
        if (taps === 1) timeout = setTimeout(fallAsleep, 5000);
        if (taps === 3) line.textContent = '嗯……老师，别戳啦，大叔还没睡醒呢……';
        if (taps < 5) return;
        fallAsleep();
        content.innerHTML = effects;
        dialog.showModal();
    });
    portrait.addEventListener('blur', fallAsleep);
    dialog.addEventListener('close', () => content.replaceChildren());
    // 从浏览器的前进、后退缓存恢复时也不展示上一次的剧透。
    window.addEventListener('pagehide', () => {
        if (dialog.open) dialog.close();
        content.replaceChildren();
        fallAsleep();
    });
})();

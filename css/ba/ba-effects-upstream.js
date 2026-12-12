/* Wiki-specific input and visual settings. The vendored renderer is unchanged. */
const instances=new WeakMap();
export function install(options={}) {
  const root=options.root||document;
  if(instances.has(root))return instances.get(root);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=options.enabled!==false,dead=false,engine=null,host=null,loading=null,revision=0;
  const listeners=[],observe=(target,type,fn,opts)=>{target.addEventListener(type,fn,opts);listeners.push(()=>target.removeEventListener(type,fn,opts));};
  const active=()=>enabled&&!dead&&!motion.matches&&!document.hidden;
  const clear=()=>{engine?.clear();if(host?.matches(':popover-open'))host.hidePopover();};
  const raise=()=>{if(host?.showPopover){if(host.matches(':popover-open'))host.hidePopover();host.showPopover();}};
  function release(){revision++;engine?.destroy();engine=null;host?.remove();host=null;}
  async function ready(){
    if(!active())return null;
    if(engine)return engine;
    if(loading){await loading;return active()?(engine||ready()):null;}
    const ticket=revision;
    loading=(async()=>{
      const {BAClickFX}=await import('./vendor/ba-click-fx/fx.js');
      if(!active()||ticket!==revision)return null;
      host=document.createElement('div');host.className='ba-fx-host';host.setAttribute('aria-hidden','true');
      Object.assign(host.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',padding:'0',margin:'0',border:'0',background:'transparent',pointerEvents:'none',zIndex:'2147483647',overflow:'hidden'});
      if(typeof host.showPopover==='function')host.setAttribute('popover','manual');
      document.body.append(host);raise();
      try{
        engine=new BAClickFX({
          target:host, inputSource:'manual', outputCompositing:'browser-overlay',
          hostCompositing:'screen', hostCompositingSurface:'dom-backdrop',
          scale:0.65, opacity:0.72, themeColor:'#51bef4', clickTimeScale:1.32, trailEnabled:true,
          ...(options.effectBackend?{effectBackend:options.effectBackend}:{}),
          ...(options.bloomBackend?{bloomBackend:options.bloomBackend}:{})
        });
        engine.canvas.classList.add('ba-fx-canvas');
        if(host.matches(':popover-open'))host.hidePopover();
        return engine;
      }catch(error){release();throw error;}
    })();
    try{return await loading;}finally{loading=null;}
  }
  const scoped=el=>el instanceof Element&&el.isConnected&&el.closest('.ba-theme')&&!el.closest('[data-ba-fx="off"]');
  // 鼠标和笔由引擎接管按下、拖尾和松开。触屏仍只在确认轻点后播放，滚动不触发。
  let press=null,tap=null,sequence=0;
  function input(event){
    return {x:event.clientX,y:event.clientY,pointerId:event.pointerId,pointerType:event.pointerType};
  }
  async function down(event){
    const target=event.composedPath().find(el=>el instanceof Element);
    cancel();
    if(event.button!==0||!event.isPrimary||!scoped(target)||!active())return;
    if(target.closest('input,textarea,select,[contenteditable],:disabled,[aria-disabled="true"]'))return;
    if(event.pointerType==='touch'){tap=event;return;}
    const token=sequence,point=input(event);
    press=point.pointerId;
    const fx=engine||await ready();
    if(!fx||!active()||token!==sequence)return;
    raise();
    fx.pointerDown(point);
    if(press!==point.pointerId)fx.pointerUp(point.pointerId);
  }
  function move(event){
    if(tap?.pointerId===event.pointerId&&Math.hypot(event.clientX-tap.clientX,event.clientY-tap.clientY)>10)tap=null;
    if(press!==event.pointerId)return;
    if(!(event.buttons&1)){up(event);return;}
    engine?.pointerMove(input(event));
  }
  function up(event){
    if(press!==event.pointerId)return;
    engine?.pointerUp(press);
    press=null;
  }
  function click(event){
    const start=tap;
    tap=null;
    if(!start||!event.detail||event.timeStamp-start.timeStamp>500||!scoped(event.target))return;
    queueMicrotask(()=>api.emit(event.clientX,event.clientY));
  }
  function cancel(){
    sequence++;
    if(press!==null)engine?.pointerCancel(press);
    press=null;tap=null;
  }
  function escape(event){if(event.key==='Escape'){cancel();clear();}}
  function sync(){if(!active()){cancel();release();}else ready().catch(error=>console.error('BA click effect initialization failed',error));}
  observe(root,'pointerdown',down,{capture:true,passive:true});observe(root,'pointermove',move,{capture:true,passive:true});
  observe(window,'pointerup',up,{capture:true,passive:true});
  observe(window,'pointercancel',cancel,{capture:true,passive:true});observe(window,'blur',cancel);
  observe(root,'click',click,{capture:true,passive:true});
  observe(root,'dragstart',event=>{
    if(scoped(event.target)&&event.target.closest('img,a')&&!event.target.closest('[draggable="true"]'))event.preventDefault();
  },true);
  observe(root,'keydown',escape,{capture:true,passive:true});observe(document,'visibilitychange',sync);observe(motion,'change',sync);
  const api={ready,clear,async emit(x,y){if(!Number.isFinite(x)||!Number.isFinite(y)||!active())return;const fx=await ready();if(!fx||!active())return;raise();fx.boom(x,y);},setEnabled(value){enabled=Boolean(value);sync();},get engine(){return engine;},get canvas(){return engine?.canvas||null;},getConfig(){return engine?.getConfig()||null;},destroy(){dead=true;cancel();release();listeners.forEach(off=>off());instances.delete(root);}};
  instances.set(root,api);sync();return api;
}
window.BAUpstreamEffects={install};
if(document.querySelector('[data-ba-effects="3"]')){
  window.baEffects=install();
}

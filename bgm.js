/* Scene BGM is independent of the 90-day game save. */
const BGM = (() => {
  const FILES = Object.freeze({
    opening:'assets/audio/bgm_opening.ogg', shop:'assets/audio/bgm_shop.ogg',
    ending_01:'assets/audio/bgm_ending_01.ogg', ending_02:'assets/audio/bgm_ending_02.ogg',
    ending_03:'assets/audio/bgm_ending_03.ogg', ending_04:'assets/audio/bgm_ending_04.ogg'
  });
  const TRACK_GAIN = Object.freeze({
    opening: 0.85,
    shop: 1.0,
    ending_01: 0.38,
    ending_02: 0.84,
    ending_03: 0.95,
    ending_04: 0.78
  });
  const MAX_GAIN = 0.16;
  const SETTING_KEY = 'angel-curio-shop-bgm-settings-v1';
  let settings = {enabled:true, volume:25};
  try {
    const saved = JSON.parse(localStorage.getItem(SETTING_KEY));
    if (typeof saved?.enabled === 'boolean') settings.enabled=saved.enabled;
    if (Number.isFinite(saved?.volume)) settings.volume=Math.max(0,Math.min(100,saved.volume));
  } catch {}
  let audio=null, current=null, fade=null, blocked=false, pausedByBackground=false, runToken=0;
  const level=(key=current)=>{
    if(!settings.enabled || settings.volume<=0)return 0;
    const norm=Math.max(0,Math.min(1,settings.volume/100));
    const track=TRACK_GAIN[key] ?? 1;
    return Math.min(1,norm*norm*MAX_GAIN*track);
  };
  function cancelFade(){if(fade!==null){clearInterval(fade);fade=null;}}
  function fadeTo(target,duration,whenDone){
    cancelFade();if(!audio){whenDone?.();return;}
    const item=audio, from=item.volume, start=Date.now();
    if(!duration||from===target){item.volume=target;whenDone?.();return;}
    fade=setInterval(()=>{
      if(audio!==item){cancelFade();return;}
      const t=Math.min(1,(Date.now()-start)/duration);
      item.volume=Math.max(0,Math.min(1,from+(target-from)*t));
      if(t===1){cancelFade();whenDone?.();}
    },30);
  }
  function tryPlay(item,token){
    if(!settings.enabled || level()===0)return;
    try {const p=item.play();if(p?.catch)p.catch(()=>{if(audio===item&&runToken===token)blocked=true;});blocked=false;}
    catch {blocked=true;}
  }
  function play(key,opts={}){
    if(!FILES[key])return;
    const restart=!!opts.restart;
    pausedByBackground=false;
    if(current===key&&audio){
      if(restart){audio.currentTime=0;const token=++runToken;tryPlay(audio,token);}
      else if(blocked)tryPlay(audio,runToken);
      return;
    }
    cancelFade();if(audio){audio.pause();audio=null;}
    current=key;blocked=false;
    if(typeof Audio!=='function')return;
    try{
      audio=new Audio(FILES[key]);audio.loop=(key==='shop');audio.volume=0;
      const token=++runToken;
      tryPlay(audio,token);
      fadeTo(level(key),800);
    }catch{audio=null;}
  }
  function stop(duration=0){
    const old=audio;current=null;blocked=false;pausedByBackground=false;++runToken;
    if(!old)return;
    cancelFade();
    if(duration>0)fadeTo(0,duration,()=>{old.pause();if(audio===old)audio=null;});
    else{old.pause();audio=null;}
  }
  function handleBackground(){
    if(!audio)return;
    cancelFade();
    if(!audio.paused){
      pausedByBackground=true;
      try{audio.pause();}catch{}
    }
  }
  function handleForeground(){
    if(!pausedByBackground||!audio||!current)return;
    pausedByBackground=false;
    if(settings.enabled&&level()>0){
      audio.volume=level();
      tryPlay(audio,runToken);
    }
  }
  if(typeof document!=='undefined'){
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='hidden')handleBackground();
      else handleForeground();
    });
  }
  if(typeof window!=='undefined'){
    window.addEventListener('pagehide',handleBackground);
    window.addEventListener('pageshow',handleForeground);
  }
  function saveSettings(){try{localStorage.setItem(SETTING_KEY,JSON.stringify(settings));}catch{}}
  function setEnabled(enabled){settings.enabled=!!enabled;pausedByBackground=false;saveSettings();if(audio){cancelFade();if(settings.enabled&&level()>0){tryPlay(audio,runToken);fadeTo(level(),180);}else{audio.pause();audio.volume=0;}}}
  function setVolume(value){settings.volume=Math.max(0,Math.min(100,Number(value)||0));saveSettings();if(audio){cancelFade();const target=level();audio.volume=target;if(target<=0){audio.pause();}else if(settings.enabled&&(blocked||audio.paused)&&!pausedByBackground){tryPlay(audio,runToken);}}}
  function retry(){if((blocked||pausedByBackground)&&audio){pausedByBackground=false;tryPlay(audio,runToken);}}
  function reloadSettings(){
    try{
      const saved=JSON.parse(localStorage.getItem(SETTING_KEY));
      if(typeof saved?.enabled==='boolean')settings.enabled=saved.enabled;
      if(Number.isFinite(saved?.volume))settings.volume=Math.max(0,Math.min(100,saved.volume));
      if(audio){
        cancelFade();
        const target=level();
        audio.volume=target;
        if(target<=0||!settings.enabled)audio.pause();
        else if(!pausedByBackground)tryPlay(audio,runToken);
      }
    }catch{}
  }
  return {play,stop,retry,setEnabled,setVolume,reloadSettings,handleBackground,handleForeground,getSettings:()=>({...settings}),getCurrent:()=>current,getGain:()=>level()};
})();

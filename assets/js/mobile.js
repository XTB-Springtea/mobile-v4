
(function initXtbMobileBuild(){
  const root=document.documentElement;
  const forced=root.classList.contains('xtb-force-mobile') || /(^|\/)mobile\.html$/i.test(location.pathname) || /[?&]mobile=1\b/.test(location.search);
  const WATCHLIST_VISIBLE_KEY='xtb_watchlist_visible_v2';
  let initialWatchlistClosed=false;
  let raf=0;
  function phoneLike(){
    try{
      return forced || window.matchMedia('(max-width: 820px)').matches || (window.matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) <= 820);
    }catch(e){ return forced || Math.min(window.innerWidth||0, window.innerHeight||0) <= 820; }
  }
  function viewportHeight(){
    const vv=window.visualViewport;
    return Math.max(320, Math.round((vv && vv.height) || window.innerHeight || document.documentElement.clientHeight || 640));
  }
  function viewportWidth(){
    const vv=window.visualViewport;
    return Math.max(240, Math.round((vv && vv.width) || window.innerWidth || document.documentElement.clientWidth || 360));
  }
  function applyRootFlags(){
    const mobile=phoneLike();
    root.classList.toggle('xtb-phone', mobile);
    root.style.setProperty('--xtb-app-height', viewportHeight() + 'px');
    root.style.setProperty('--xtb-app-width', viewportWidth() + 'px');
    if(document.body) document.body.classList.toggle('xtb-phone-body', mobile);
    return mobile;
  }
  function closeWatchlistOnce(){
    if(initialWatchlistClosed || !phoneLike()) return;
    initialWatchlistClosed=true;
    try{ localStorage.setItem(WATCHLIST_VISIBLE_KEY, '0'); }catch(e){}
    const workspace=document.getElementById('workspace');
    if(workspace) workspace.classList.remove('watchlist-open');
  }
  function getLayoutHeight(){
    const layout=document.querySelector('.chart-layout');
    if(!layout) return 0;
    const rect=layout.getBoundingClientRect();
    return Math.max(0, Math.round(rect.height || layout.clientHeight || 0));
  }
  function targetRsiHeight(){
    const h=getLayoutHeight();
    if(!h) return 112;
    const w=viewportWidth(), vh=viewportHeight();
    const landscape=w>vh;
    const ratio=landscape ? 0.28 : 0.31;
    const min=landscape ? 82 : 96;
    const max=landscape ? Math.min(132, Math.round(h*0.40)) : Math.min(178, Math.round(h*0.40));
    return Math.max(min, Math.min(max, Math.round(h*ratio)));
  }
  function applyMobileRsiHeight(){
    if(!phoneLike()) return;
    const h=targetRsiHeight();
    try{
      const range=typeof getActiveLogicalRange==='function' ? getActiveLogicalRange() : null;
      if(typeof setRsiHeight==='function') setRsiHeight(h, false, range);
      else root.style.setProperty('--rsi-height', h+'px');
    }catch(e){ root.style.setProperty('--rsi-height', h+'px'); }
  }
  function syncCharts(){
    try{ if(typeof resizeCharts==='function') resizeCharts(); }catch(e){}
    try{ if(typeof hardSyncTimeScalesFrom==='function') hardSyncTimeScalesFrom('price'); }catch(e){}
    try{ window.xtbLinkedCrosshairGuide && window.xtbLinkedCrosshairGuide.resize && window.xtbLinkedCrosshairGuide.resize(); }catch(e){}
    try{ window.xtbDrawingTools && window.xtbDrawingTools.redraw && window.xtbDrawingTools.redraw(); }catch(e){}
    try{ window.xtbRsiDrawingTools && window.xtbRsiDrawingTools.redraw && window.xtbRsiDrawingTools.redraw(); }catch(e){}
  }
  function refresh(){
    raf=0;
    const mobile=applyRootFlags();
    if(mobile){
      closeWatchlistOnce();
      applyMobileRsiHeight();
    }
    syncCharts();
    if(mobile){
      setTimeout(()=>{applyRootFlags(); applyMobileRsiHeight(); syncCharts();}, 80);
      setTimeout(()=>{applyRootFlags(); applyMobileRsiHeight(); syncCharts();}, 240);
    }
  }
  function schedule(){
    if(raf) cancelAnimationFrame(raf);
    raf=requestAnimationFrame(refresh);
  }
  function init(){
    applyRootFlags();
    closeWatchlistOnce();
    schedule();
    window.addEventListener('resize', schedule, {passive:true});
    window.addEventListener('orientationchange', ()=>{setTimeout(schedule, 80); setTimeout(schedule, 320);}, {passive:true});
    document.addEventListener('fullscreenchange', schedule);
    if(window.visualViewport){
      window.visualViewport.addEventListener('resize', schedule, {passive:true});
      window.visualViewport.addEventListener('scroll', schedule, {passive:true});
    }
    const workspace=document.getElementById('workspace');
    if(workspace && typeof ResizeObserver!=='undefined'){
      try{ new ResizeObserver(schedule).observe(workspace); }catch(e){}
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.xtbMobileFix={refresh:schedule,isMobile:phoneLike};
})();

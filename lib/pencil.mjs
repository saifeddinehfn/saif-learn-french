// Scope these listeners to the lifetime of a visible writing surface.
export function watchPencil(win, paper, handlers) {
  let pen=null, quietUntil=0, suppressTap=false;
  const touches=new Set();
  const blocked=new Set();
  const drawing=()=>pen!==null || Date.now()<quietUntil;
  const stop=e=>{
    if(e.cancelable)e.preventDefault();
    e.stopImmediatePropagation();
  };
  function down(e){
    const id=e.pointerId;
    blocked.delete(id);
    if(e.pointerType==="touch"){
      touches.add(id);
      const palm=drawing() || Math.max(e.width||0,e.height||0)>45;
      suppressTap=palm || e.target===paper;
      if(palm){
        blocked.add(id);
        stop(e);
        return;
      }
    }else{
      suppressTap=e.target===paper;
      if(e.pointerType==="pen" && pen!==null && e.target!==paper){
        pen=null;
        handlers.cancel();
      }
    }
    if(e.target!==paper)return;
    if(e.pointerType==="pen"){
      pen=id;
      for(const touch of touches)blocked.add(touch);
    }
    // A pen tip may report a non-primary contact when the palm lands first.
    if(e.cancelable)e.preventDefault();
    handlers.start(e);
  }
  function move(e){
    if(blocked.has(e.pointerId)){stop(e);return;}
    handlers.move(e);
  }
  function up(e){
    const id=e.pointerId;
    touches.delete(id);
    if(blocked.delete(id)){
      suppressTap=true;
      stop(e);
      return;
    }
    if(id===pen){
      pen=null;
      quietUntil=Date.now()+650;
      suppressTap=true;
    }
    handlers.finish(e);
  }
  function click(e){
    // Keyboard activation and intentional taps with the pen must still work.
    if(e.target===paper || (e.detail && e.pointerType!=="pen" &&
      (suppressTap || (e.pointerType==="touch" && drawing()))))stop(e);
  }
  function reset(){
    touches.clear();blocked.clear();pen=null;quietUntil=0;suppressTap=false;
    handlers.cancel();
  }
  const listeners={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,click,blur:reset};
  for(const [name,fn] of Object.entries(listeners))
    win.addEventListener(name,fn,{capture:name!=="blur",passive:false});
  return ()=>{
    for(const [name,fn] of Object.entries(listeners))
      win.removeEventListener(name,fn,name!=="blur");
  };
}

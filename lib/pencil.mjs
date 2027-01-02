// One logical stroke even when WebKit reports both Pointer and Touch events.
// Only a confirmed stylus contact can take over a cancelled pen stream.
export function watchPencil(win,paper,handlers){
  let pen=null, stylus=null, quietUntil=0, suppressTap=false;
  let touchDriver=false, lastMove=0;
  const touches=new Set(), blocked=new Set();
  const drawing=()=>pen!==null || Date.now()<quietUntil;
  function stop(e){
    if(e.cancelable)e.preventDefault();
    e.stopImmediatePropagation();
  }
  function begin(id,e){
    pen=id;
    lastMove=0;
    for(const touch of touches)blocked.add(touch);
    handlers.start(e);
  }
  function end(e){
    pen=null;stylus=null;touchDriver=false;
    quietUntil=Date.now()+650;suppressTap=true;
    handlers.finish(e);
  }
  function down(e){
    const id=e.pointerId;
    blocked.delete(id);
    if(e.pointerType==="touch"){
      touches.add(id);
      const palm=drawing()||Math.max(e.width||0,e.height||0)>45;
      suppressTap=palm||e.target===paper;
      if(palm){blocked.add(id);stop(e);return;}
    }else suppressTap=e.target===paper;
    if(e.target!==paper){
      if(e.pointerType==="pen"&&pen!==null)reset();
      return;
    }
    if(e.cancelable)e.preventDefault();
    if(e.pointerType==="pen"){
      if(stylus!==null&&touchDriver&&typeof pen==="string"&&e.timeStamp-startedAt<30)return;
      if(pen!==null)end();
      stylus=null;touchDriver=false;
      begin(id,e);
    }else handlers.start(e);
  }
  function move(e){
    if(blocked.has(e.pointerId)){stop(e);return;}
    if(e.pointerType==="pen"){
      if(touchDriver)return;
      if(e.pointerId!==pen){
        // Recover a missing down event, never draw from hover.
        if(pen!==null||e.target!==paper||!(e.buttons&1)||!(e.pressure>0))return;
        begin(e.pointerId,e);
        return;
      }
      lastMove=e.timeStamp;
    }
    handlers.move(e);
  }
  function up(e){
    const id=e.pointerId;
    touches.delete(id);
    if(blocked.delete(id)){suppressTap=true;stop(e);return;}
    if(id===pen){
      if(e.type==="pointercancel"&&stylus!==null){
        touchDriver=true;
        return;
      }
      end(e);
    }else if(e.pointerType!=="pen")handlers.finish(e);
  }
  function touchEvent(t,type){
    return {type,pointerId:pen,pointerType:"pen",clientX:t.clientX,clientY:t.clientY,
      pressure:t.force>0?Math.min(t.force,1):.5};
  }
  function touch(e){
    const changed=Array.from(e.changedTouches||[]);
    const start=e.type==="touchstart", moving=e.type==="touchmove";
    const contact=changed.find(t=>start?t.touchType==="stylus"&&t.target===paper:t.identifier===stylus);
    if((start||moving)&&e.cancelable&&(contact||e.target===paper||pen!==null))e.preventDefault();
    if(!contact)return;
    if(start){
      if(stylus!==null&&stylus!==contact.identifier)reset();
      stylus=contact.identifier;
      if(pen===null){
        touchDriver=true;
        pen="pencil-"+stylus;
        begin(pen,touchEvent(contact,"pointerdown"));
      }
    }else if(moving){
      // In normal operation the coalesced pointer stream has higher resolution.
      // If it stalls, stay on touch until lift to avoid doubled lines.
      if(!touchDriver&&lastMove&&e.timeStamp-lastMove<36)return;
      if(!touchDriver&&!lastMove&&e.timeStamp-startedAt<36)return;
      touchDriver=true;
      handlers.move(touchEvent(contact,"pointermove"));
    }else{
      end(touchEvent(contact,e.type==="touchend"?"pointerup":"pointercancel"));
    }
  }
  let startedAt=0;
  function onTouch(e){
    if(e.type==="touchstart"&&stylus===null)startedAt=e.timeStamp;
    touch(e);
  }
  function click(e){
    if(e.target===paper||(e.detail&&e.pointerType!=="pen"&&
      (suppressTap||(e.pointerType==="touch"&&drawing()))))stop(e);
  }
  function reset(){
    touches.clear();blocked.clear();pen=null;stylus=null;touchDriver=false;
    quietUntil=0;suppressTap=false;handlers.cancel();
  }
  const listeners={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,click,blur:reset,
    touchstart:onTouch,touchmove:onTouch,touchend:onTouch,touchcancel:onTouch};
  for(const [name,fn] of Object.entries(listeners))
    win.addEventListener(name,fn,{capture:name!=="blur",passive:false});
  return ()=>{
    for(const [name,fn] of Object.entries(listeners))
      win.removeEventListener(name,fn,name!=="blur");
  };
}

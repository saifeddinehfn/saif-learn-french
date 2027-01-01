// The bundled French worker runs locally, without sending card text to a service.
let worker, idle, serial=0;
const pending=new Map();
function close(){
  worker?.terminate();
  worker=null;
}
export function localVoice(text){
  return new Promise((resolve,reject)=>{
    clearTimeout(idle);
    if(!worker){
      worker=new Worker("/voice/fr.js");
      worker.onmessage=({data})=>{
        const call=pending.get(data.id);
        if(!call)return;
        pending.delete(data.id);
        if(data.wav?.byteLength>44)call.resolve(new Blob([data.wav],{type:"audio/wav"}));
        else call.reject(Error("Audio local indisponible."));
        if(!pending.size)idle=setTimeout(close,30000);
      };
      worker.onerror=()=>{
        for(const call of pending.values())call.reject(Error("Impossible de charger la voix française."));
        pending.clear();
        close();
      };
    }
    const id=++serial;
    pending.set(id,{resolve,reject});
    worker.postMessage({id,text,speed:155});
  });
}

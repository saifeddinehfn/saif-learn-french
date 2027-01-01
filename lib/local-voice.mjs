// The bundled French worker runs locally. Recycle its legacy synthesizer before
// its fixed heap fills, including during long runs of saved cards.
let worker, idle, uses=0, characters=0;
let queue=Promise.resolve();
function close(){
  worker?.terminate();
  worker=null;
  uses=characters=0;
}
function render(text){
  clearTimeout(idle);
  if(uses>=12 || characters+text.length>2200)close();
  return new Promise((resolve,reject)=>{
    worker ||= new Worker("/voice/fr.js");
    const timer=setTimeout(fail,30000);
    function fail(){
      clearTimeout(timer);
      close();
      reject(Error("Impossible de préparer la voix locale. Réessaie."));
    }
    worker.onerror=fail;
    worker.onmessage=({data})=>{
      if(!(data.wav?.byteLength>44))return fail();
      clearTimeout(timer);
      idle=setTimeout(close,30000);
      resolve(new Blob([data.wav],{type:"audio/wav"}));
    };
    characters+=text.length;
    worker.postMessage({id:++uses,text,speed:155});
  });
}
export function localVoice(text){
  const audio=queue.then(()=>render(text));
  queue=audio.then(()=>{},()=>{});
  return audio;
}

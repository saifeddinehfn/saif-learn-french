// Coordinates are fractions of the rendered page, independent of CSS zoom.
export function wordsOnPage(items, viewport, transform, context) {
  const words = [];
  context.save();
  context.font = "40px serif";
  for (const item of items) {
    if (!item.str?.trim() || !item.width) continue;
    const [a,b,,,x,y] = transform(viewport.transform,item.transform);
    if (Math.abs(b) > Math.abs(a)) continue;
    const height = Math.hypot(a,b)/viewport.height;
    const width = item.width*viewport.scale/viewport.width;
    const ratio = width / (context.measureText(item.str).width || 1);
    for (const match of item.str.matchAll(/\S+/gu)) {
      const left = x/viewport.width + context.measureText(item.str.slice(0,match.index)).width*ratio;
      words.push({text:match[0],left,top:y/viewport.height-height*.86,
        width:context.measureText(match[0]).width*ratio,height:height*1.12});
    }
  }
  context.restore();
  return words;
}
export function selectWords(words, start, end) {
  function nearest({x,y}) {
    let best = Infinity, index = -1;
    words.forEach((w,i)=>{
      const dx=Math.max(w.left-x,0,x-w.left-w.width);
      const dy=Math.abs(w.top+w.height/2-y);
      const distance=Math.hypot(dx,dy*1.6);
      if (distance<best && distance<Math.max(.015,w.height*1.6)) {best=distance;index=i;}
    });
    return index;
  }
  const a=nearest(start),b=nearest(end);
  return a<0 || b<0 ? [] : words.slice(Math.min(a,b),Math.max(a,b)+1);
}
export function rect(a,b) {
  return {left:Math.min(a.x,b.x),top:Math.min(a.y,b.y),width:Math.abs(a.x-b.x),height:Math.abs(a.y-b.y)};
}
export function crop(canvas, box) {
  const out=document.createElement("canvas");
  const w=box.width*canvas.width,h=box.height*canvas.height;
  const scale=Math.min(1,1800/Math.max(w,h));
  out.width=Math.max(1,Math.round(w*scale));
  out.height=Math.max(1,Math.round(h*scale));
  out.getContext("2d").drawImage(canvas,box.left*canvas.width,box.top*canvas.height,w,h,0,0,out.width,out.height);
  const image=out.toDataURL("image/png");
  out.width=out.height=0;
  return image;
}

// Keep binary files separate from the lightweight library and shared progress.
export async function library(action, key, value) {
  const db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open("saif-reading",1);
    req.onupgradeneeded=()=>{req.result.createObjectStore("books");req.result.createObjectStore("files");};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  try {
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(["books","files"],action==="list"||action==="open"?"readonly":"readwrite");
      const books=tx.objectStore("books"),files=tx.objectStore("files");
      let query;
      if(action==="list")query=books.getAll();
      if(action==="open")query=files.get(key);
      if(action==="save"){books.put(value.meta,key);files.put(value.file,key);}
      if(action==="delete"){files.delete(key);books.delete(key);}
      if(action==="page"){
        const request=books.get(key);
        request.onsuccess=()=>{if(request.result)books.put({...request.result,page:value,updated:Date.now()},key);};
      }
      tx.oncomplete=()=>resolve(query?.result);
      tx.onabort=()=>reject(tx.error);
    });
  } finally { db.close(); }
}

export function readingKey(text){
  return text.normalize("NFKC").replace(/[’‘]/g,"'").replace(/\s+/g," ").trim().toLocaleLowerCase("fr");
}
export function findHighlight(cards,text){
  const key=readingKey(text);
  return cards.find(card=>readingKey(card.front)===key);
}
export function timeLeft(timer,now){
  return Math.max(0,timer.end ? timer.end-now : timer.left);
}
export function loadTimer(value){
  const minutes=Number.isInteger(value?.minutes)&&value.minutes>=1&&value.minutes<=240?value.minutes:10;
  const max=minutes*60000;
  return {minutes,left:Number.isFinite(value?.left)&&value.left>=0&&value.left<=max?value.left:max,
    end:Number.isFinite(value?.end)&&value.end>0?value.end:0};
}

"use client";
import {useState,useRef,useEffect} from "react";
export default function SpeedAudio({src,...props}){
 const [rate,setRate]=useState(1);
 const ref=useRef(null);
 useEffect(()=>{if(ref.current)ref.current.playbackRate=rate},[rate,src]);
 return <div style={{display:"grid",gap:8,minWidth:0}}>
 <audio {...props} ref={ref} src={src} controls style={{width:"100%"}} onLoadedMetadata={()=>{if(ref.current)ref.current.playbackRate=rate}}/>
 <label style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>Vitesse de lecture
 <select aria-label="Vitesse de lecture" value={rate} onChange={e=>setRate(Number(e.target.value))} style={{width:"auto",minHeight:44,fontSize:16}}>
 {[0.5,0.75,1,1.25,1.5,2].map(v=><option key={v} value={v}>{v}×</option>)}
 </select></label></div>
}

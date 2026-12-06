"use client";
import {useEffect,useRef,useState} from 'react';
import {Play,Square,Volume2} from 'lucide-react';
import {ToneEngine} from '@/lib/tone-engine';

export function TonePlayer({frequency,note,color}:{frequency:number;note:string;color:string}){
 const engine=useRef<ToneEngine|null>(null),canvas=useRef<HTMLCanvasElement|null>(null),mounted=useRef(false);
 const [playing,setPlaying]=useState(false),[pending,setPending]=useState(false),[volume,setVolume]=useState(40),[low,setLow]=useState(false),[error,setError]=useState('');
 const hz=Math.round(frequency*(low?.5:1)*100)/100;
 useEffect(()=>{mounted.current=true;engine.current=new ToneEngine();const stop=()=>{engine.current?.stop();setPlaying(false)};const hidden=()=>{if(document.hidden)stop()};document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',stop);return()=>{mounted.current=false;document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',stop);engine.current?.dispose();engine.current=null}},[]);
 useEffect(()=>{
  const target=canvas.current,ctx=target?.getContext('2d');if(!target||!ctx)return;
  let frame=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const samples=new Float32Array(2048);
  const draw=()=>{ctx.clearRect(0,0,target.width,target.height);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();const analyser=engine.current?.analyser;if(playing&&analyser)analyser.getFloatTimeDomainData(samples);else samples.fill(0);for(let x=0;x<target.width;x++){const value=samples[Math.floor(x/target.width*768)];const y=target.height/2-value*target.height*2;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();if(playing&&!reduced)frame=requestAnimationFrame(draw)};
  draw();return()=>cancelAnimationFrame(frame);
 },[playing,color,volume,low]);
 async function toggle(){
  if(playing){engine.current?.stop();setPlaying(false);return}
  setError('');setPending(true);
  try{engine.current?.setVolume(volume);const started=await engine.current?.start(hz);if(mounted.current)setPlaying(!!started)}catch{if(mounted.current)setError('Не удалось включить звук. Попробуйте ещё раз или откройте приложение отдельно в браузере.')}finally{if(mounted.current)setPending(false)}
 }
 function register(value:boolean){engine.current?.stop();setPlaying(false);setLow(value)}
 return <div className="space-y-5 py-2">
  <div className="text-center"><p className="font-serif text-5xl" style={{color}}>{note}</p><p className="mt-3 text-sm">{hz} Гц · синусоидальный тон</p></div>
  <canvas ref={canvas} width={500} height={100} className="h-24 w-full rounded-xl bg-white/[.02]" aria-label="Осциллограмма звука" role="img"/>
  <div className="flex justify-center gap-2"><button aria-pressed={!low} onClick={()=>register(false)} className={`min-h-11 rounded-xl border border-white/10 px-4 text-sm ${!low?'bg-violet-400/20':'bg-white/5'}`}>Обычный регистр</button><button aria-pressed={low} onClick={()=>register(true)} className={`min-h-11 rounded-xl border border-white/10 px-4 text-sm ${low?'bg-violet-400/20':'bg-white/5'}`}>Низкий регистр</button></div>
  <label className="block space-y-3 text-sm"><span className="flex items-center justify-between"><span className="flex items-center gap-2"><Volume2 size={16}/>Громкость</span><span>{volume}%</span></span><input type="range" min="0" max="100" step="1" aria-label="Громкость" value={volume} onChange={e=>{const next=Number(e.target.value);setVolume(next);engine.current?.setVolume(next)}} className="h-11 w-full accent-violet-300"/></label>
  <button onClick={toggle} disabled={pending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-200 px-5 text-sm font-medium text-[#241a36] transition hover:bg-violet-100 disabled:opacity-60">{playing?<Square size={17}/>:<Play size={17}/>} {pending?'Подключаем звук…':playing?'Остановить':'Включить ноту'}</button>
  <p role="status" className="text-center text-xs text-[#b7acc8]">{error||(playing?'Звук включён':'Звук остановлен')}</p>
 </div>;
}

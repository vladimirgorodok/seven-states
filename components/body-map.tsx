"use client";

import {chakras} from '@/lib/chakra-data';

// Landmarks match the generated full-body artwork, in a 420 × 540 frame.
// Image occupies x=30..390; the figure's midline is x=210.
const points=[274,214,178,142,98,53,28];
const shortZones=['Промежность','Пупок','Солнечное сплетение','Сердце','Горло','Межбровье','Макушка'];

type Props={
  focus:number;
  selected:number;
  labels:boolean;
  layer:string;
  onSelect:(index:number)=>void;
};

export function BodyMap({focus,selected,labels,layer,onSelect}:Props){
  return <div className="relative mx-auto my-2 aspect-[7/9] w-full max-w-[326px]" role="group" aria-label="Интерактивная карта тела">
    <img src="/energy-figure.webp" alt="Художественная фигура человека спереди в мягком индиговом свете" width={768} height={1152} draggable={false} className="pointer-events-none absolute inset-y-0 left-[7.142857%] h-full w-[85.714286%] select-none object-contain" style={{maskImage:'linear-gradient(to bottom, transparent, black 8%, black 93%, transparent), linear-gradient(to right, transparent, black 25%, black 75%, transparent)',maskComposite:'intersect'}}/>
    <svg viewBox="0 0 420 540" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <ellipse cx="210" cy="518" rx="63" ry="9" fill="#b59be3" opacity=".06"/>
      <path d="M210 28V274" stroke="#e6d6ff" strokeWidth=".6" strokeDasharray="2 5" opacity=".28"/>
      {chakras.map((c,i)=>(focus<0||focus===i)&&<g key={c.code}>
        <ellipse cx="210" cy={points[i]} rx={i>4?39:67} ry={i>4?8:13} fill="none" stroke={c.color} strokeWidth={i===selected?1.1:.7} opacity={i===selected?.65:.28}/>
        <circle cx="210" cy={points[i]} r={i===selected?14:10} fill={c.color} opacity=".1"/>
      </g>)}
    </svg>
    {chakras.map((c,i)=>{
      if(focus>=0&&focus!==i)return null;
      const left=i%2===1;
      const text=layer==='Горы'?c.mountain.name:layer==='Зоны тела'?shortZones[i]:`${i+1} · ${c.name}`;
      const dot=<span className="pointer-events-none flex h-11 w-11 shrink-0 items-center justify-center"><span className="pointer-events-auto h-4 w-4 rounded-full border border-white/70 transition-transform group-hover:scale-125 group-focus-visible:scale-125" style={{background:c.color,boxShadow:`0 0 ${i===selected?17:10}px ${c.color}aa`}}/></span>;
      return <button key={c.code} type="button" aria-label={layer==='Горы'?`Открыть гору ${c.mountain.name}, чакра ${i+1}`:`Открыть чакру ${i+1}: ${c.zone}`} aria-pressed={selected===i} onClick={()=>onSelect(i)} className={`group pointer-events-none absolute flex h-11 -translate-y-1/2 items-center rounded-xl text-left transition hover:bg-white/[.04] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-cyan-200 ${left?'flex-row-reverse':''}`} style={{top:`${points[i]/540*100}%`,...(left?{right:'calc(50% - 22px)'}:{left:'calc(50% - 22px)'}),width:labels?'calc(50% + 22px)':'44px',color:c.color}}>
        {dot}
        {labels&&<><span className="h-px min-w-2 flex-1 opacity-30" style={{background:c.color}}/><span className={`pointer-events-auto flex min-h-11 max-w-[100px] items-center px-1.5 py-1 text-[10px] leading-tight [text-shadow:0_1px_5px_#100e20] ${left?'text-right':'text-left'}`}>{text}</span></>}
      </button>;
    })}
  </div>;
}

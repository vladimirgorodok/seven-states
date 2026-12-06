"use client";
import {useCallback,useEffect,useRef,useState} from 'react';
export type AtlasScreen={tab:string;selected:number;modal:string;query:string;rules:boolean;pose:number;filter:number;layer:string;labels:boolean;install:boolean};
type Entry={screen:AtlasScreen;depth:number;scroll:number;overlayRoot?:number};
const initial:AtlasScreen={tab:'Сегодня',selected:2,modal:'',query:'',rules:false,pose:0,filter:-1,layer:'Чакры',labels:true,install:false};
export function useAtlasNavigation(){
 const [entry,setEntry]=useState<Entry>({screen:initial,depth:0,scroll:0});
 const current=useRef(entry);
 useEffect(()=>{
  const saved=history.state?.atlas as Entry|undefined;
  const first=saved?.screen?{...saved,screen:{...initial,...saved.screen}}:{screen:{...initial,selected:(new Date().getDay()+6)%7},depth:0,scroll:0};
  current.current=first;setEntry(first);
  history.replaceState({...history.state,atlas:first},'');
  const restore=(event:PopStateEvent)=>{const next=event.state?.atlas as Entry|undefined;if(!next?.screen)return;current.current=next;setEntry(next);requestAnimationFrame(()=>window.scrollTo({top:next.scroll,behavior:'instant'}))};
  window.addEventListener('popstate',restore);
  return()=>window.removeEventListener('popstate',restore);
 },[]);
 const navigate=useCallback((patch:Partial<AtlasScreen>,replace=false)=>{
  const previous=current.current;
  const screen={...previous.screen,...patch};
  if(JSON.stringify(screen)===JSON.stringify(previous.screen))return;
  const next:Entry={screen,depth:previous.depth+(replace?0:1),scroll:screen.tab===previous.screen.tab?window.scrollY:0};
  if(screen.modal||screen.install)next.overlayRoot=(previous.screen.modal||previous.screen.install)?previous.overlayRoot:previous.depth;
  if(!replace)history.replaceState({...history.state,atlas:{...previous,scroll:window.scrollY}},'');
  history[replace?'replaceState':'pushState']({...history.state,atlas:next},'');
  current.current=next;setEntry(next);
  if(screen.tab!==previous.screen.tab)window.scrollTo({top:0,behavior:'instant'});
 },[]);
 const back=useCallback(()=>{if(current.current.depth>0)history.back();else navigate({modal:'',install:false},true)},[navigate]);
 const dismiss=useCallback(()=>{const value=current.current;if(value.overlayRoot!==undefined&&value.depth>value.overlayRoot)history.go(value.overlayRoot-value.depth);else back()},[back]);
 return {screen:entry.screen,navigate,back,dismiss,canBack:entry.depth>0};
}

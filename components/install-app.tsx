"use client";

import {useEffect,useRef,useState} from 'react';
import {Check,Download,ExternalLink} from 'lucide-react';
import {Dialog,DialogContent,DialogDescription,DialogTitle} from '@/components/ui/dialog';

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome:'accepted'|'dismissed';platform:string}>;
};
type Device='ios'|'android'|'desktop';
const button='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-violet-200/20 bg-violet-300/10 px-4 text-sm text-violet-100 transition hover:bg-violet-300/20 focus-visible:outline-2 focus-visible:outline-cyan-300 disabled:opacity-60';

export function InstallApp({open,onOpen,onClose}:{open:boolean;onOpen:()=>void;onClose:()=>void}){
  const deferred=useRef<InstallPrompt|null>(null);
  const [available,setAvailable]=useState(false);
  const [installed,setInstalled]=useState(false);
  const [busy,setBusy]=useState(false);
  const [device,setDevice]=useState<Device>('desktop');
  const [embedded,setEmbedded]=useState(false);
  const [notice,setNotice]=useState('');
  const [copied,setCopied]=useState(false);
  const link=useRef('');

  useEffect(()=>{
    link.current=location.href;
    setEmbedded(window.self!==window.top);
    const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    setDevice(ios?'ios':/Android/i.test(navigator.userAgent)?'android':'desktop');
    const standalone=window.matchMedia('(display-mode: standalone)');
    const sync=()=>setInstalled(standalone.matches||!!(navigator as Navigator & {standalone?:boolean}).standalone);
    const capture=(event:Event)=>{event.preventDefault();deferred.current=event as InstallPrompt;setAvailable(true);setNotice('')};
    const done=()=>{setInstalled(true);setAvailable(false);setBusy(false);deferred.current=null;setNotice('Приложение установлено. Его значок доступен на устройстве.')};
    sync();standalone.addEventListener('change',sync);
    window.addEventListener('beforeinstallprompt',capture);
    window.addEventListener('appinstalled',done);
    return()=>{standalone.removeEventListener('change',sync);window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('appinstalled',done)};
  },[]);

  async function install(){
    onOpen();setNotice('');
    const event=deferred.current;
    if(!event||installed||busy)return;
    // Consume once; browsers require the call directly inside a user gesture.
    deferred.current=null;setAvailable(false);setBusy(true);
    try{
      await event.prompt();
      const choice=await event.userChoice;
      setNotice(choice.outcome==='accepted'?'Запрос принят браузером. Завершите добавление в системном окне.':'Установка отменена. Можно добавить приложение позже через меню браузера.');
    }catch{
      setNotice('Браузер не открыл окно установки. Используйте инструкцию ниже.');
    }finally{setBusy(false)}
  }
  async function copyLink(){
    try{await navigator.clipboard.writeText(link.current);setCopied(true)}
    catch{setNotice('Не удалось скопировать автоматически. Откройте приложение отдельно и скопируйте адрес из строки браузера.')}
  }
  const steps=device==='ios'?
    ['Откройте страницу приложения в Safari на iPhone или iPad.','Нажмите «Поделиться», затем «На экран Домой». При необходимости прокрутите список действий вниз.','Если доступен переключатель «Открывать как веб-приложение», включите его. Нажмите «Добавить».']:
    device==='android'?
    ['Откройте страницу приложения в Chrome на Android.','В меню ⋮ выберите «Установить приложение» или «Добавить на главный экран».','Подтвердите установку или добавление значка в окне браузера.']:
    ['Откройте страницу приложения в Chrome или Edge.','Нажмите значок установки в адресной строке или выберите установку сайта как приложения в меню браузера.','Подтвердите действие. На Mac в Safari можно выбрать «Файл» → «Добавить в Dock».'];

  return <>
    <button className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-200/20 bg-violet-300/10 px-3 text-xs text-violet-100 transition hover:bg-violet-300/20 focus-visible:outline-2 focus-visible:outline-cyan-300 disabled:opacity-60 sm:px-4 sm:text-sm" aria-label={installed?'Приложение установлено':'Установить приложение'} onClick={install} disabled={busy}>
      {installed?<Check size={16}/>:<Download size={16}/>}<span>{installed?'Установлено':'Установить'}</span>
    </button>
    <Dialog open={open} onOpenChange={value=>{if(!value)onClose()}}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto border-white/15 bg-[#1c172c] text-[#eeeaf9] sm:max-w-lg">
<button className={`${button} mr-auto`} onClick={onClose}>Назад</button>
        <DialogTitle className="font-serif text-2xl">{installed?'Атлас на вашем устройстве':'Семь состояний — всегда рядом'}</DialogTitle>
        <DialogDescription className="text-[#b7acc8]">Отдельный значок для быстрого доступа к атласу и практикам.</DialogDescription>
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <img src="/icon-192.png" width={60} height={60} alt="Иконка Семь состояний" className="rounded-2xl"/>
          <div><p className="text-base">Семь состояний</p><p className="mt-1 text-xs text-[#b7acc8]">Чакральный атлас · без регистрации</p></div>
        </div>
        {installed?<p role="status" className="flex items-start gap-3 rounded-xl bg-emerald-300/10 p-4 text-sm leading-6 text-emerald-100"><Check size={20} className="mt-1 shrink-0"/>Приложение установлено или уже открыто в отдельном окне. Запускайте его через значок на устройстве.</p>:<>
          {embedded&&<div className="rounded-xl border border-violet-300/20 bg-violet-300/5 p-4 text-sm leading-6"><p>Вы открыли атлас во встроенном окне. Для установки откройте страницу отдельно в браузере.</p><div className="mt-3 flex flex-wrap gap-2"><a href={link.current||'/'} target="_blank" rel="noopener noreferrer" className={button}><ExternalLink size={15}/>Открыть отдельно</a><button className={button} onClick={copyLink}>{copied?'Ссылка скопирована':'Скопировать ссылку'}</button></div></div>}
          {available&&<button className={`${button} w-full`} onClick={install} disabled={busy}><Download size={17}/>Установить на устройство</button>}
          {notice&&<p role="status" className="rounded-xl bg-white/5 p-3 text-sm leading-6 text-[#d4c7e6]">{notice}</p>}
          <div className="flex flex-wrap gap-2" aria-label="Инструкции для устройства">{([{value:'ios',label:'iPhone / iPad'},{value:'android',label:'Android'},{value:'desktop',label:'Компьютер'}] as const).map(item=><button key={item.value} aria-pressed={device===item.value} className={`min-h-11 rounded-xl border px-3 text-xs transition ${device===item.value?'border-violet-300/50 bg-violet-300/15 text-violet-100':'border-white/10 text-[#b7acc8] hover:bg-white/5'}`} onClick={()=>setDevice(item.value)}>{item.label}</button>)}</div>
          <ol className="space-y-3">{steps.map((step,i)=><li key={step} className="flex items-start gap-3 text-sm leading-6"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/5 text-xs text-violet-200">{i+1}</span><span>{step}</span></li>)}</ol>
          <p className="text-xs leading-5 text-[#a99bbd]">Если пункта установки нет, откройте сайт в обычной вкладке поддерживаемого браузера. Наличие системной установки зависит от браузера и устройства; в некоторых браузерах доступен только ярлык.</p>
        </>}
        <p className="border-t border-white/10 pt-4 text-xs leading-5 text-[#b7acc8]">Для работы без сети сначала откройте атлас с интернетом, дождитесь загрузки и обновите страницу. Сохранённые материалы, иллюстрации и практики будут доступны автономно.</p>
      </DialogContent>
    </Dialog>
  </>;
}

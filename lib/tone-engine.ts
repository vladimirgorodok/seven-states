export function createToneVoice(context:BaseAudioContext,frequency:number,level:number){
 const oscillator=context.createOscillator();
 const envelope=context.createGain();
 const analyser=context.createAnalyser();
 oscillator.type='sine';
 oscillator.frequency.setValueAtTime(frequency,context.currentTime);
 analyser.fftSize=2048;
 oscillator.connect(envelope);envelope.connect(analyser);analyser.connect(context.destination);
 envelope.gain.setValueAtTime(0,context.currentTime);
 envelope.gain.linearRampToValueAtTime(level,context.currentTime+0.08);
 oscillator.start();
 let stopped=false;
 oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();analyser.disconnect()};
 return {
  analyser,
  setVolume(value:number){if(!stopped)envelope.gain.setTargetAtTime(value,context.currentTime,0.04)},
  stop(){if(stopped)return;stopped=true;const now=context.currentTime;const held=envelope.gain.value;if(typeof envelope.gain.cancelAndHoldAtTime==='function')envelope.gain.cancelAndHoldAtTime(now);else envelope.gain.cancelScheduledValues(now);envelope.gain.setValueAtTime(held,now);envelope.gain.linearRampToValueAtTime(0,now+0.12);oscillator.stop(now+0.14)}
 };
}

export class ToneEngine{
 private context:AudioContext|null=null;
 private voice:ReturnType<typeof createToneVoice>|null=null;
 private generation=0;
 private volume=0.1;
 get analyser(){return this.voice?.analyser??null}
 async start(frequency:number){
  this.stop();
  const generation=this.generation;
  if(!this.context||this.context.state==='closed')this.context=new AudioContext({latencyHint:'playback'});
  // resume() is called immediately within the user's click, including on iOS.
  await this.context.resume();
  if(generation!==this.generation||this.context.state!=='running')return false;
  this.voice=createToneVoice(this.context,frequency,this.volume);
  return true;
 }
 setVolume(percent:number){this.volume=Math.max(0,Math.min(100,percent))/100*0.25;this.voice?.setVolume(this.volume)}
 stop(){this.generation++;this.voice?.stop();this.voice=null}
 dispose(){this.stop();const context=this.context;this.context=null;if(context&&context.state!=='closed')setTimeout(()=>{void context.close().catch(()=>{})},180)}
}

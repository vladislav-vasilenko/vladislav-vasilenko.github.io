const clips=[
  {id:'strange_tram',title:'Retrofuturist tram',alt:'A blue commuter at a tram ticket machine in the rain',paired:true},
  {id:'mechanical_bloom',title:'Mechanical bloom',alt:'A pale flower on a copper stem in a greenhouse',paired:false},
  {id:'fox',title:'Fox in the snow',alt:'A red fox running across fresh snow at dawn',paired:true},
];
const asset=(id:string,engine='mlx')=>'/animatronics/'+id+'_baseline_seed42_'+engine;
export function mountReel(){
  const reel=document.querySelector<HTMLElement>('.reel')!;
  const mlx=reel.querySelector<HTMLVideoElement>('.mlx')!,torch=reel.querySelector<HTMLVideoElement>('.torch')!;
  const split=reel.querySelector<HTMLElement>('.split')!,handle=split.querySelector('input')!;
  const seek=reel.querySelector<HTMLInputElement>('.transport input')!;
  const counter=reel.querySelector('output')!,hint=reel.querySelector('[data-hint]')!;
  const button=(selector:string)=>reel.querySelector<HTMLButtonElement>(selector)!;
  const play=button('[data-play]'), sound=button('[data-sound]'), compare=button('.compare');
  const error=reel.querySelector<HTMLElement>('.error')!;
  let selected=0,frame=0;
  const buttons=clips.map((item,i)=>{
    const choice=document.createElement('button');
    choice.type='button';
    choice.innerHTML=`<img alt="" src="${asset(item.id)}-poster.webp"><span>${item.title}<small>5 s &nbsp; / &nbsp; 24 fps</small></span>`;
    choice.onclick=()=>select(i);
    reel.querySelector('.clips')!.append(choice);
    return choice;
  });
  const position=()=>Math.min(120,Math.floor(mlx.currentTime*24+.001));
  function update(){
    seek.value=String(position());
    counter.value=String(position()+1).padStart(3,'0')+' / 121';
    if(!torch.hidden&&Math.abs(torch.currentTime-mlx.currentTime)>1/24&&!torch.seeking)torch.currentTime=mlx.currentTime;
  }
  function tick(){
    update();
    if(!mlx.paused)frame=requestAnimationFrame(tick);
  }
  function pause(){mlx.pause();torch.pause();}
  function start(){
    error.hidden=true;
    const videos=torch.hidden?[mlx]:[mlx,torch];
    Promise.all(videos.map(v=>v.play())).catch(e=>{
      if(e.name!=='AbortError'){pause();error.hidden=false;}
    });
  }
  function syncPlay(){
    play.textContent=mlx.paused?'▶':'Ⅱ';
    play.setAttribute('aria-label',mlx.paused?'Play clip':'Pause clip');
    cancelAnimationFrame(frame);tick();
  }
  function jump(index:number){
    pause();
    const t=(Math.max(0,Math.min(120,index))+.1)/24;
    mlx.currentTime=t;
    if(!torch.hidden)torch.currentTime=t;
    update();
  }
  function setCompare(on:boolean){
    const wasPlaying=!mlx.paused;
    pause();
    const item=clips[selected];
    torch.hidden=split.hidden=!on;
    compare.setAttribute('aria-pressed',String(on));
    if(on){
      torch.muted=true;torch.preload='auto';
      torch.poster=asset(item.id,'torch_mps')+'-poster.webp';torch.src=asset(item.id,'torch_mps')+'.mp4';
      torch.currentTime=mlx.currentTime;
    }else{
      torch.removeAttribute('src');torch.load();
    }
    hint.textContent=on?'Drag the divider. Both runs use the same prompt and seed. Audio is from MLX.':item.paired?'Pause and step through the 121 frames, or compare the two implementations.':'MLX only. Select the tram or fox for a split-screen comparison.';
    if(wasPlaying)start();
  }
  function select(index:number){
    pause();
    selected=index;
    const item=clips[index];
    compare.disabled=!item.paired;
    setCompare(false);
    error.hidden=true;
    mlx.poster=asset(item.id)+'-poster.webp';
    mlx.src=asset(item.id)+'.mp4';
    mlx.setAttribute('aria-label',item.alt+' · MLX');
    torch.setAttribute('aria-label',item.alt+' · Torch MPS');
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    syncPlay();
  }
  play.onclick=()=>mlx.paused?start():pause();
  mlx.onclick=play.onclick;
  button('[data-prev]').onclick=()=>jump(position()-1);
  button('[data-next]').onclick=()=>jump(position()+1);
  seek.oninput=()=>jump(seek.valueAsNumber);
  compare.onclick=()=>setCompare(torch.hidden);
  handle.oninput=()=>reel.style.setProperty('--split',handle.value+'%');
  sound.onclick=()=>{
    mlx.muted=!mlx.muted;
    sound.setAttribute('aria-label',mlx.muted?'Unmute clip':'Mute clip');
    sound.querySelector('path')!.setAttribute('d','M3 9h4l5-4v14l-5-4H3z'+(mlx.muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14'));
  };
  mlx.onplay=mlx.onpause=syncPlay;
  mlx.onloadedmetadata=update;
  torch.onloadedmetadata=()=>{if(!torch.hidden)torch.currentTime=mlx.currentTime;};
  mlx.onerror=torch.onerror=()=>{pause();error.hidden=false;};
  mlx.muted=true;
  select(0);
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause();}).observe(reel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
}

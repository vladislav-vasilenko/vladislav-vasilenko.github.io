import { step } from './dynamics';

export function mountLab(){
  const lab=document.querySelector<HTMLElement>('.lab')!;
  const sliders=[...lab.querySelectorAll('input')];
  const outputs=lab.querySelectorAll('output');
  const arm=lab.querySelector('[data-arm]')!, target=lab.querySelector('[data-target]')!;
  const trace=lab.querySelector('[data-trace]')!, angle=lab.querySelector('[data-angle]')!;
  const goal=lab.querySelector('[data-goal]')!;
  let frame=0;
  function simulate(play:boolean){
    cancelAnimationFrame(frame);
    const [setpoint,hz,damping]=sliders.map(slider=>slider.valueAsNumber);
    outputs.forEach((output,i)=>output.value=sliders[i].value+['°',' Hz',''][i]);
    target.setAttribute('transform','rotate('+setpoint+' 124 135)');
    goal.setAttribute('d','M245 '+(140-setpoint)+'H560');
    const axis={position:0,velocity:0};
    const samples=[0];
    for(let i=0;i<480;i++){
      step(axis,setpoint,1/240,hz,damping);
      samples.push(axis.position);
    }
    const coords=samples.map((p,i)=>(245+315*i/480).toFixed(2)+','+(140-p).toFixed(2));
    const start=performance.now();
    function draw(now:number){
      const index=play?Math.max(0,Math.min(480,Math.floor((now-start)*.24))):480;
      arm.setAttribute('transform','rotate('+samples[index]+' 124 135)');
      trace.setAttribute('points',coords.slice(0,index+1).join(' '));
      angle.textContent=samples[index].toFixed(1)+'°';
      if(index<480)frame=requestAnimationFrame(draw);
    }
    draw(start);
  }
  sliders.forEach(input=>input.oninput=()=>simulate(!matchMedia('(prefers-reduced-motion: reduce)').matches));
  lab.querySelector<HTMLButtonElement>('[data-run]')!.onclick=()=>simulate(true);
  lab.querySelector<HTMLButtonElement>('[data-reset]')!.onclick=()=>{
    sliders.forEach(input=>input.value=input.defaultValue);
    simulate(false);
  };
  simulate(false);
}

import './portfolio.css';
import { mountReel } from './reel';
import { mountLab } from './lab';

const gh='https://github.com/vladislav-vasilenko';
const repo=gh+'/vladislav-vasilenko.github.io/tree/main/src/animatronics';
const hf='https://huggingface.co/VVladTech/Kandinsky-6.0-Lite-distill-5s-MLX';
const svg=(d:string)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const arrow=svg('M5 19 19 5M6 5h13v13');
const down=svg('M12 3v18m-7-7 7 7 7-7');
const eye=svg('M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12');
const mark=`<svg viewBox="0 0 48 32" width="43" height="32" fill="currentColor" aria-hidden="true"><path d="M0 2h9l10 18-4.6 8zM15 2h9l6 11L36 2h10L30 31z"/></svg>`;
const link=(href:string,label:string)=>`<a class="out" href="${href}" target="_blank" rel="noopener noreferrer">${label}${arrow}</a>`;

document.title='Vladislav Vasilenko — Motion & Intelligence';
document.querySelector('meta[name=theme-color]')?.setAttribute('content','#101113');
document.body.innerHTML=`
<header class="wrap mast">
  <a class="brand" href="#top">${mark}Vladislav Vasilenko</a>
  <nav aria-label="Portfolio"><a href="#work">Projects</a><a href="#lab">Motion lab</a><a href="#about">About</a></nav>
  <a class="cv" href="/?print=true&amp;lang=en&amp;role=animatronics" target="_blank" rel="noopener">View CV ${arrow}</a>
</header>
<main>
  <section class="wrap hero" aria-label="Engineering portfolio">
    <div class="intro">
      <div class="eyebrow"><i></i>Software engineer</div>
      <h1>Motion &amp;<br>Intelligence<span>.</span></h1>
      <p>I build software that connects hardware, real-time interaction and generative AI. Here’s a selection of my work in C++, Python and WebGL.</p>
      <div class="actions"><a class="primary" href="#work">Explore projects ${down}</a>${link(gh,'GitHub')}</div>
    </div>
    <div class="rig">
      <div class="dial" aria-hidden="true"><b></b><b></b><b></b><b></b></div>
      <canvas tabindex="0" aria-label="Mechanical owl simulation. Move your pointer, drag or use the arrow keys to steer its gaze."></canvas>
      <div class="rig-id micro">OWL–01 <span>/</span> WEBGL</div>
      <output class="micro" aria-live="off"></output>
      <div class="rig-controls">
        <button data-track type="button" aria-pressed="true">Tracking on</button>
        <button data-blink type="button">${eye} Blink</button>
      </div>
      <small>Move over the owl or use arrow keys to steer</small>
    </div>
  </section>
  <section class="block" id="work"><div class="wrap">
    <div class="eyebrow"><span>01</span> Generative video</div>
    <div class="heading"><h2>Kandinsky 6 MLX</h2><div class="actions">${link(gh+'/kandinsky6-mlx','GitHub')}${link(hf,'Hugging Face')}</div></div>
    <p class="lead">I ported Kandinsky Lab’s video and audio pipeline to MLX on Apple Silicon. These are my five-second generations from the 10-step distilled model.</p>
    <div class="reel">
      <div class="viewer">
        <div class="screen">
          <video class="mlx" playsinline muted loop preload="metadata" aria-label="MLX generation"></video>
          <video class="torch" playsinline muted loop preload="none" aria-label="Torch MPS reference" hidden></video>
          <div class="split" hidden><span>MLX</span><span>Torch MPS</span><b>‹ ›</b><input type="range" min="0" max="100" value="50" aria-label="Comparison split"></div>
          <p class="error" hidden>Video unavailable. ${link(hf,'View the originals')}</p>
        </div>
        <div class="transport">
          <button data-play type="button" aria-label="Play clip">▶</button>
          <button data-prev type="button" aria-label="Previous frame">${svg('M5 5v14m14 0L9 12l10-7z')}</button>
          <button data-next type="button" aria-label="Next frame">${svg('M19 5v14M5 19l10-7L5 5z')}</button>
          <input type="range" min="0" max="120" value="0" aria-label="Video frame">
          <output class="micro" aria-live="off">001 / 121</output>
          <button data-sound type="button" aria-label="Unmute clip">${svg('M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6')}</button>
        </div>
      </div>
      <div class="reel-side">
        <div class="micro">Select a scene</div>
        <div class="clips"></div>
        <button class="compare" type="button" aria-pressed="false">${svg('M12 2v20M8 5H3v14h5m8-14h5v14h-5')} Compare with Torch MPS</button>
        <p data-hint></p>
      </div>
    </div>
    <div class="notes">
      <div><h3>Numerical validation</h3><p>I checked each component against Diffusers. Across four seeds in float32, the full pipeline reached at least 96.6 dB for frames and 84.2 dB for audio.</p></div>
      <div><h3>Performance on M3 Max</h3><p>At 432 × 256, MLX took about 10–12% less time than Torch MPS on the 50-step Lite model. The 10-step test showed no clear speed difference.</p>${link(gh+'/kandinsky6-mlx/blob/main/BENCHMARK.md','Read the benchmark')}</div>
    </div>
  </div></section>
  <section class="block" id="lab"><div class="wrap">
    <div class="eyebrow"><span>02</span> Interactive simulation</div>
    <div class="heading"><h2>Motion lab</h2>${link(repo,'Source on GitHub')}</div>
    <p class="lead">How quickly should a character turn towards a sound? Tune the spring model behind the owl’s gaze, then change the target angle to see how the joint settles.</p>
    <div class="lab">
      <div class="scope">
        <svg viewBox="0 0 600 270" role="img" aria-label="Simulated rotary joint and graph of angular position over two seconds">
          <defs><pattern id="grid" width="35" height="35" patternUnits="userSpaceOnUse"><path d="M35 0H0V35" stroke="#34393c" fill="none"/></pattern></defs>
          <circle cx="124" cy="135" r="95" fill="none" stroke="#43474a" stroke-dasharray="1 5"/>
          <circle cx="124" cy="135" r="78" fill="none" stroke="#414446"/>
          <g data-target><path d="M124 135V30" stroke="#ddd" stroke-dasharray="4 5"/><circle cx="124" cy="40" r="4" fill="white"/></g>
          <g data-arm><path d="M124 135V60" stroke="#ff753e" stroke-width="14" stroke-linecap="round"/><circle cx="124" cy="60" r="3" fill="#141619"/></g>
          <circle cx="124" cy="135" r="22" stroke="#efede5" stroke-width="2" fill="#202327"/><circle cx="124" cy="135" r="7" fill="#888"/>
          <path fill="url(#grid)" d="M245 35H560V245H245z"/>
          <path d="M245 140H560" stroke="#67686b"/>
          <path data-goal stroke="#e9e9ea" stroke-dasharray="4 4"/>
          <polyline data-trace fill="none" stroke="#ff753e" stroke-width="2.5"/>
          <g font-size="13" fill="#b3b6b7" font-family="monospace"><text x="245" y="262">0 s</text><text x="538" y="262">2 s</text><text x="568" y="145">0°</text><text x="124" y="264" text-anchor="middle" data-angle></text></g>
        </svg>
      </div>
      <div class="tuning">
        <label>Target angle <output></output><input type="range" min="-55" max="55" value="35"></label>
        <label>Frequency <output></output><input type="range" min=".5" max="4" step=".1" value="2.1"></label>
        <label>Damping ratio <output></output><input type="range" min=".1" max="1.5" step=".05" value=".8"></label>
        <div class="actions"><button type="button" class="primary" data-run>Replay motion</button><button type="button" data-reset>Reset</button></div>
      </div>
    </div>
    <p class="caption">The dashed line marks the target. Orange shows the simulated response. I use a semi-implicit Euler integrator here, with steps of at most 1/240 second.</p>
    ${link(gh+'/generative-ai-research/tree/main/lecture_01','Related numerical experiments in Python')}
  </div></section>
  <section class="block" id="about"><div class="wrap about">
    <div><div class="eyebrow"><span>03</span> Background</div><h2>About me</h2></div>
    <div>
      <p>I'm Vladislav Vasilenko. At VIOFS I wrote C++/Qt software that transferred GPS time to Linux hosts over UDP with 1 μs accuracy. At Severstal I connected a Python voice assistant to live audio and a browser interface using WebRTC.</p>
      <p>What draws me to animatronics at Wētā Workshop is the chance to work alongside animators and mechanical engineers, tuning the small movements that make a character feel alive.</p>
      <div class="actions">${link('mailto:ivlad.skipper.us@gmail.com','Email me')}${link('https://linkedin.com/in/tech','LinkedIn')}${link('/?print=true&lang=en&role=animatronics','View CV')}</div>
    </div>
  </div></section>
</main>
<footer class="wrap">${mark}Vladislav Vasilenko <a href="#top">Back to top ↑</a></footer>`;
document.body.id='top';
mountReel();
mountLab();
const stage=document.querySelector<HTMLElement>('.rig')!;
function showStill(){
  stage.querySelector('output')!.textContent='';
  stage.classList.add('still');
  stage.querySelector('small')!.textContent='Static preview · Enable WebGL 2 for live tracking';
}
stage.querySelector('canvas')!.addEventListener('webglcontextlost',showStill);
import('./owl').then(({mountOwl})=>mountOwl(stage)).catch(showStill);

(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, playing = !paused, phase = 0, loopVisible = true, timer;
  const phases = [
    ['OBSERVE','A FRESH CAUSAL STATE','See what matters now.','Two RGB camera views and robot proprioception describe the current world. A compact execution receipt carries forward the last action’s outcome.','observation = {\n  cameras: [front_rgb, wrist_rgb],\n  robot: proprioception,\n  last_action: execution_receipt\n}','state.observe(rgb, proprioception)','OBSERVING'],
    ['REASON','NATIVE DELIBERATION','Plan the next physical move.','Native reasoning uses the current causal state to choose a useful action chunk. The sketch below describes the interface, not a recorded reasoning trace.','plan = reason(observation)\n\n// native deliberation\n// select the next action chunk','plan = reason(current_state)','DELIBERATING'],
    ['ACT','MULTI-WAYPOINT CONTROL','Turn intent into a motion chunk.','Execute several 6-DoF waypoints through the robot’s native URDF interface, then read the outcome before deciding again.','chunk = [waypoint_1, waypoint_2, waypoint_3]\nreceipt = robot.execute(chunk)\n\n// pure URDF control','robot.execute(waypoint_chunk)','EXECUTING'],
    ['VERIFY','CLOSE THE FEEDBACK LOOP','Let the outcome guide the next move.','A fresh observation and execution receipt reveal what changed. Continue from the new physical state instead of carrying the whole transcript forward.','next_state = observe()\nnext_state.last_action = receipt\n\n// observe again; update the plan','state.update(new_observation, receipt)','VERIFYING']
  ];
  function select(group, chosen) { $$(group).forEach(b => {const active=b===chosen;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));}); }
  function setPhase(n) {
    phase=n;root.dataset.phase=String(n);const p=phases[n];
    $('#hero-phase-label').textContent=`0${n+1} / ${p[0]}`;
    ['#loop-kicker','#loop-title','#loop-description','#loop-code','#hero-receipt','#hero-status'].forEach((s,i)=>$(s).textContent=p[i+1]);
    select('[data-step]', $(`[data-step="${n}"]`));
  }
  function schedule() {
    clearInterval(timer);const run=playing&&!paused&&!document.hidden&&loopVisible;
    if(run)timer=setInterval(()=>setPhase((phase+1)%4),3800);
    $('#loop-play').textContent=playing?'Pause loop':'Play loop';
    $('#loop-play').setAttribute('aria-pressed',String(!playing));
    $('#loop-play').setAttribute('aria-label',playing?'Pause loop playback':'Play loop playback');
  }
  function motion() {
    root.classList.toggle('motion-paused',paused);
    $('#motion-toggle').setAttribute('aria-pressed',String(paused));
    $('#motion-toggle').setAttribute('aria-label',paused?'Resume animations':'Pause animations');
    $('.motion-label').textContent=paused?'Resume motion':'Pause motion';
    $('.motion-icon').textContent=paused?'▷':'Ⅱ';schedule();
  }
  $('#motion-toggle').addEventListener('click',()=>{paused=!paused;motion();});
  $('#loop-play').addEventListener('click',()=>{playing=!playing;if(playing&&paused){paused=false;motion();}schedule();});
  $$('[data-step]').forEach(b=>b.addEventListener('click',()=>{playing=false;setPhase(Number(b.dataset.step));schedule();}));
  document.addEventListener('visibilitychange',()=>{root.classList.toggle('page-hidden',document.hidden);schedule();});
  reduced.addEventListener?.('change',e=>{if(e.matches){paused=true;playing=false;motion();}});
  setPhase(0);motion();
  if('IntersectionObserver' in window){const visible=new Set();const io=new IntersectionObserver(entries=>{entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));loopVisible=visible.size>0;schedule();});io.observe($('#home'));io.observe($('#loop'));}
  function menu(open){$('#main-nav').classList.toggle('is-open',open);$('#menu-toggle').setAttribute('aria-expanded',String(open));$('#menu-toggle').setAttribute('aria-label',open?'Close menu':'Open menu');}
  $('#menu-toggle').addEventListener('click',()=>menu($('#menu-toggle').getAttribute('aria-expanded')!=='true'));
  $$('#main-nav a').forEach(a=>a.addEventListener('click',()=>menu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);});
  const slider=$('#rounds');
  function memory(){const n=Number(slider.value);$('#rounds-value').textContent=n;$('#history-frames').replaceChildren(...Array.from({length:n},(_,i)=>{const el=document.createElement('span');el.className='memory-frame';el.textContent=i+1;el.setAttribute('aria-label',`Round ${i+1}`);return el;}));$('#memory-description').textContent=`At round ${n}, full history retains ${n} round${n===1?'':'s'}. Phycoder keeps one fresh state.`;}
  slider.addEventListener('input',memory);memory();
  $$('[data-balance]').forEach(b=>b.addEventListener('click',()=>{const raw=b.dataset.balance==='raw';select('[data-balance]',b);const t=raw?86.6:50,a=raw?13.4:50;$('#thought-weight').style.width=t+'%';$('#action-weight').style.width=a+'%';$('#thought-weight strong').textContent=t+'%';$('#action-weight strong').textContent=a+'%';$('#balance-note').textContent=raw?'Raw token share: 86.6% thought, 13.4% action.':'50/50 weighted token contribution; this does not imply equal parameter-gradient norms.';}));
  let data;
  function chart(el,names,ours,pear){
    el.replaceChildren(...names.map((name,i)=>{
      const row=document.createElement('div');row.className='chart-row';
      const label=document.createElement('span');label.className='chart-row-label';label.textContent=name;row.append(label);
      const bars=document.createElement('div');bars.className='chart-row-bars';
      [[ours[i],'Phycoder','teal'],[pear[i],'PEAR','violet']].forEach(([value,model,color])=>{
        const track=document.createElement('div');track.className='chart-track';track.tabIndex=0;track.setAttribute('role','img');track.setAttribute('aria-label',`${name}: ${model} ${value.toFixed(1)}% success`);track.title=`${model}: ${value.toFixed(1)}%`;
        const bar=document.createElement('span');bar.className=`chart-bar ${color}`;bar.style.width=value+'%';bar.style.setProperty('--bar',value+'%');
        const num=document.createElement('span');num.className='chart-value';num.textContent=value.toFixed(1);track.append(bar,num);bars.append(track);
      });row.append(bars);return row;
    }));
  }
  function benchmark(mode){if(!data)return;if(mode==='ood'){chart($('#benchmark-chart'),['LIBERO-Plus','LIBERO-Pro'],[data.ood.plus,data.ood.pro],[data.ood.pear_plus,data.ood.pear_pro]);$('#benchmark-note').textContent='Zero-shot transfer from the locked from-zero checkpoint. Published PEAR results are shown for comparison.';}else{chart($('#benchmark-chart'),data.suites.names,data.suites.phycoder,data.suites.pear);$('#benchmark-note').textContent='Fixed held-out starts and equal-suite macro averaging for Phycoder; published standard evaluation for PEAR.';}}
  $$('[data-benchmark]').forEach(b=>b.addEventListener('click',()=>{select('[data-benchmark]',b);benchmark(b.dataset.benchmark);}));
  const reasoning={one_round:[801,'SINGLE-ROUND SUCCESS','Median reasoning tokens for single-round successes.'],recovery:[1890,'SLIP RECOVERY','Median reasoning tokens per recovery turn.'],multi_round:[11600,'MULTI-ROUND EPISODE','Median cumulative reasoning tokens per multi-round episode.']};
  $$('[data-thinking]').forEach(b=>b.addEventListener('click',()=>{select('[data-thinking]',b);const [fallback,label,note]=reasoning[b.dataset.thinking];const value=data?.thinking?.[b.dataset.thinking]??fallback;$('#thinking-value').textContent=value.toLocaleString('en-US');$('#thinking-label').textContent=label;$('#thinking-note').textContent=note;$('#thinking-fill').style.width=(value/11600*100)+'%';}));
  fetch('assets/results.json').then(r=>{if(!r.ok)throw new Error('Data unavailable');return r.json();}).then(d=>{data=d;benchmark($('[data-benchmark].is-active')?.dataset.benchmark||'suites');chart($('#ood-chart'),d.ood.names,d.ood.phycoder,d.ood.pear);}).catch(()=>{});
  let queued=false;
  function progress(){queued=false;const max=document.documentElement.scrollHeight-innerHeight;$('#scroll-progress').style.transform=`scaleX(${max>0?scrollY/max:0})`;}
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(progress);}},{passive:true});addEventListener('resize',progress);progress();
  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');reveal.unobserve(e.target);}}),{threshold:.08});$$('.reveal').forEach(el=>reveal.observe(el));
    const sections=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)$$('#main-nav a').forEach(a=>{const current=a.hash==='#'+e.target.id;a.classList.toggle('is-active',current);if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}),{rootMargin:'-10% 0px -60% 0px'});$$('section[id]').forEach(el=>sections.observe(el));
    const numbers=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)return;numbers.unobserve(e.target);if(paused||reduced.matches)return;const el=e.target,goal=Number(el.dataset.count),dec=Number(el.dataset.decimals||0),start=performance.now();function tick(now){const p=Math.min(1,(now-start)/1100);el.textContent=(goal*(1-Math.pow(1-p,3))).toFixed(dec);if(p<1&&!paused)requestAnimationFrame(tick);else el.textContent=goal.toFixed(dec);}requestAnimationFrame(tick);}),{threshold:.3});$$('[data-count]').forEach(el=>numbers.observe(el));
  }
  const dialog=$('#figure-dialog');let opener;
  $$('[data-lightbox]').forEach(b=>b.addEventListener('click',()=>{opener=b;$('#figure-full').src=b.dataset.lightbox;$('#figure-caption').textContent=b.dataset.caption||'';if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');}));
  function closeFigure(){if(dialog.close)dialog.close();else{dialog.removeAttribute('open');opener?.focus();}}
  $('#close-figure').addEventListener('click',closeFigure);dialog.addEventListener('click',e=>{if(e.target===dialog)closeFigure();});dialog.addEventListener('close',()=>opener?.focus());
  $('#copy-citation').addEventListener('click',async()=>{const text=$('#citation-text').textContent;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);else{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();if(!document.execCommand('copy'))throw new Error('Copy failed');ta.remove();$('#copy-citation').focus();}$('#copy-status').textContent='Citation copied.';}catch{$('#copy-status').textContent='Select the citation text to copy it manually.';}});
})();

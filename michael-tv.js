'use strict';
/* Michael TV first-visit introduction. Real page HTML is never removed.
   No video or sound autoplay occurs before a user presses Play. */
(() => {
 const cardMotion=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
 const cardSelector='.mtv-choice-btn';
 document.addEventListener('pointermove', event => {
   if(!cardMotion.matches || event.pointerType==='touch')return;
   const card=event.target.closest(cardSelector);
   if(!card)return;
   const rect=card.getBoundingClientRect();
   const x=(event.clientX-rect.left)/rect.width;
   const y=(event.clientY-rect.top)/rect.height;
   card.style.setProperty('--shine-x', (x*100).toFixed(1)+'%');
   card.style.setProperty('--shine-y', (y*100).toFixed(1)+'%');
   card.style.setProperty('--tilt-x', ((.5-y)*8).toFixed(2)+'deg');
   card.style.setProperty('--tilt-y', ((x-.5)*8).toFixed(2)+'deg');
 }, {passive:true});
 document.addEventListener('pointerout', event => {
   const card=event.target.closest(cardSelector);
   if(!card || card.contains(event.relatedTarget))return;
   for(const property of ['--shine-x','--shine-y','--tilt-x','--tilt-y'])card.style.removeProperty(property);
 });
 if(document.documentElement.classList.contains('mobile-classic'))return;
 const KEY='michael-tv-intro-seen-v1';
 const VID='OT9HsNszYCI';
 const OUTRO_VIDEO='ISpZC7ebJBo';
 const COUCH_VIDEO='BhUG_YEAmsc';
 const COUCH_DURATION=10;
 const welcomeVoice=new Audio();
 welcomeVoice.preload='none';
 const WELCOME_KEY='michael-tv-welcome-played-v1';
 const captions=[
  [0,'Hey, I’m Michael. Welcome to my little corner of the internet.'],
  [6,'I’m a software engineer passionate about software engineering, data science, and AI.'],
  [14,'Using technology to drive innovation across industries and solve real-world problems.'],
  [22,'I love working at the intersection of finance and technology.'],
  [29,'This site reflects the projects I’m building, the experiences I’ve had, and my ambitions.'],
  [39,'Technology has the power to change finance, and I’m determined to be part of it.'],
  [47,'Enough about me. Look around, have a little wander, and enjoy the show.']
 ];


 const mobile=matchMedia('(max-width:767px)');
 const choice=document.createElement('dialog');
 choice.id='mtv-choice';
 choice.setAttribute('aria-labelledby','mtv-choice-title');
 choice.append(document.getElementById('mtv-choice-template').content.cloneNode(true));
 choice.querySelector('.mtv-choice-remember').remove();
 choice.querySelectorAll('[data-choice]').forEach(card=>{
   card.dataset.mtvChoice=card.dataset.choice;
 });
 document.body.appendChild(choice);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let previouslySeen=false;
 try{previouslySeen=sessionStorage.getItem(KEY)==='1'}catch{}
 // Welcome audio must not start until the video sequence completes.
 const footer=document.querySelector('.mk-footer');
 if(footer && !footer.querySelector('.mtv-replay')){
   const link=document.createElement('a');
   link.className='mtv-replay';link.href='#replay-intro';link.textContent='Replay intro';
   link.setAttribute('aria-label','Replay Michael TV (The Fin-Tech Network) introduction');
   footer.appendChild(link);
   link.addEventListener('click',e=>{e.preventDefault();openIntro(true)});
 }


 const dialog=document.createElement('dialog');
 dialog.id='mtv-intro';
 dialog.setAttribute('aria-label','Michael TV (The Fin-Tech Network) introduction');
 dialog.setAttribute('aria-describedby','mtv-intro-description');
 dialog.innerHTML=`
  <div class="mtv-screen">
   <div class="mtv-blue" aria-hidden="true"></div>
   <div class="mtv-spotlights" aria-hidden="true"><span></span><span></span></div>
   <div class="mtv-curtains" aria-hidden="true"><span class="mtv-curtain-left"></span><span class="mtv-curtain-right"></span></div>
   <div class="mtv-crt" aria-hidden="true"></div>
   <div class="mtv-video" aria-label="Introduction video"><div class="mtv-video-ratio"><div id="mtv-youtube-player"></div></div></div>
   <div class="mtv-handoff" aria-hidden="true"><div class="mtv-handoff-art"><span class="mtv-handoff-kicker">NOW PLAYING</span><strong>Michael TV (The Fin-Tech Network)</strong><span class="mtv-handoff-detail">TAPE 02 · TRACKING</span></div></div>
   <div class="mtv-announcement" aria-live="polite" aria-label="You’re watching the next big global FinTech SWE Engineer in real time!"><span class="mtv-announcement-kicker">YOU’RE WATCHING</span><strong>THE NEXT BIG GLOBAL<br><em>FINTECH SWE ENGINEER</em><br><span class="mtv-announcement-live">IN REAL TIME!</span></strong><span class="mtv-announcement-station">Michael TV (The Fin-Tech Network) · WORLDWIDE</span></div>
   <div class="mtv-welcome" hidden><video class="mtv-speech-video" data-src="/assets/michael-tv-welcome.mp4" preload="none" playsinline aria-hidden="true"></video><div class="mtv-welcome-label">A NOTE FROM MICHAEL</div><p class="mtv-welcome-caption" aria-live="polite">Hey.</p><button class="mtv-welcome-tap" type="button" hidden>Tap to hear a welcome ▶</button><button class="mtv-welcome-next" type="button">Enter website ›</button></div>
   <div class="mtv-idle">
    <div class="mtv-title">Michael TV (The Fin-Tech Network)</div>
    <p class="mtv-tagline">The world is changing. I plan to help build what's next.</p>
    <button class="mtv-play" type="button" aria-label="Play intro">PRESS PLAY ▶</button>
   </div>
   <span class="mtv-top-left mtv-idle-label" aria-live="polite">VIDEO 1</span>
   <span class="mtv-time" aria-label="Video timecode" hidden>0:00:00</span>
   <button class="mtv-mute" type="button" aria-label="Mute sound" aria-pressed="false">Sound on</button>
   <div class="mtv-vignette" aria-hidden="true"></div>
   <div class="mtv-scan" aria-hidden="true"></div>
   <div class="mtv-glitch" aria-hidden="true"></div>
   <p class="mtv-description" id="mtv-intro-description">Intro video. Press Skip to go to the site.</p>
   <div class="mtv-actions"><button class="mtv-skip" type="button" hidden>Skip Intro</button></div>
   <canvas class="mtv-noise" width="192" height="108" aria-hidden="true"></canvas>
  </div>`;
 document.body.appendChild(dialog);
 const welcomePanel=dialog.querySelector('.mtv-welcome');
 const welcomeCaption=dialog.querySelector('.mtv-welcome-caption');
 const welcomeTap=dialog.querySelector('.mtv-welcome-tap');
 const welcomeNext=dialog.querySelector('.mtv-welcome-next');
 const welcomeVideo=dialog.querySelector('.mtv-speech-video');
 let activeWelcomeMedia=welcomeVideo;
 let captionTicker=0;
 const stopWelcome=()=>{
   clearInterval(captionTicker);
   for(const media of [welcomeVoice,welcomeVideo]){
     try{media.pause();media.currentTime=0}catch{}
   }
   welcomePanel.hidden=true;
 };
 const playWelcome=()=>{
   // Allocate media sources only after Cinema mode has been chosen and playback is requested.
   if(!welcomeVoice.src)welcomeVoice.src='/audio/welcome.m4a?v=2';
   if(!welcomeVideo.src)welcomeVideo.src=welcomeVideo.dataset.src;
   // User's uploaded speech video is played inside Michael TV; audio-only is fallback.
   activeWelcomeMedia=welcomeVideo;
   const begin=(media)=>{
     try{media.currentTime=0}catch{}
     return media.play();
   };
   Promise.resolve(begin(welcomeVideo)).catch(()=>{
     activeWelcomeMedia=welcomeVoice;
     return begin(welcomeVoice);
   }).then(()=>{
     try{sessionStorage.setItem(WELCOME_KEY,'1')}catch{}
     welcomeTap.hidden=true;
     clearInterval(captionTicker);
     captionTicker=setInterval(()=>{
       for(const [at,line] of captions)
         if(activeWelcomeMedia.currentTime>=at)welcomeCaption.textContent=line;
     },200);
   }).catch(()=>{
     welcomeTap.hidden=false;
     welcomeCaption.textContent='Tap to hear my welcome.';
   });
 };
 const startWelcome=()=>{
   if(!active||exiting)return;
   try{player?.stopVideo?.()}catch{}
   // A deliberate replay includes the whole introduction, including the new speech.
   clearTimeout(maxDeadline);maxDeadline=0;
   welcomePanel.hidden=false;dialog.classList.add('mtv-welcome-active');
   welcomeCaption.textContent='Hey.';
   welcomeTap.hidden=false; // Explicit tap after VIDEO 2: reliable under browser audio rules.
 };
 welcomeTap.addEventListener('click',playWelcome);
 welcomeNext.addEventListener('click',()=>finish('welcome-skip'));
 welcomeVoice.addEventListener('ended',()=>{if(active&&!exiting&&activeWelcomeMedia===welcomeVoice)startOutro()});
 welcomeVideo.addEventListener('ended',()=>{if(active&&!exiting&&activeWelcomeMedia===welcomeVideo)startOutro()});
 welcomeVideo.addEventListener('error',()=>{
   if(!active||exiting||welcomePanel.hidden||activeWelcomeMedia!==welcomeVideo)return;
   activeWelcomeMedia=welcomeVoice;
   welcomeVoice.play().catch(()=>{welcomeTap.hidden=false});
 });
 const screen=dialog.querySelector('.mtv-screen');
 const playBtn=dialog.querySelector('.mtv-play');
 const muteBtn=dialog.querySelector('.mtv-mute');
 const skipBtn=dialog.querySelector('.mtv-skip');
 const label=dialog.querySelector('.mtv-top-left');
 const timecode=dialog.querySelector('.mtv-time');
 const staticCanvas=dialog.querySelector('.mtv-noise');
 const handoff=dialog.querySelector('.mtv-handoff');
 const staticCtx=staticCanvas.getContext('2d',{alpha:false});
 const pixels=staticCtx?.createImageData(192,108);
 let player=null, audio=null, master=null, muted=false, pending=false, active=false, exiting=false;
 let apiReady=false,apiFailed=false,apiLoading=false,playerStarted=false,trackingFinished=false;
 let clickDeadline=0,maxDeadline=0,timeTicker=0,apiScript=null,glitchTimer=0,bootTimer=0,staticFrame=0,handoffTimer=0,transitionTimer=0;
 let lastFocused=null,showingCouch=true,switching=false,handoffStartedAt=0,playingOutro=false;
 const markSeen=()=>{try{sessionStorage.setItem(KEY,'1')}catch{}};
 function showOutroFallback(){
   if(!active||exiting)return;
   clearTimeout(clickDeadline);clickDeadline=0;
   dialog.classList.remove('mtv-video-visible');
   welcomePanel.hidden=false;dialog.classList.add('mtv-welcome-active');
   welcomeCaption.textContent='The ending could not play automatically.';
   welcomeTap.hidden=true;
   let link=welcomePanel.querySelector('.mtv-outro-link');
   if(!link){link=document.createElement('a');link.className='mtv-outro-link';
     link.href='https://www.youtube.com/watch?v='+OUTRO_VIDEO;
     link.target='_blank';link.rel='noopener noreferrer';
     link.textContent='Watch the ending on YouTube ↗';
     link.style.cssText='display:inline-block;margin:12px;padding:10px 16px;color:#fff;text-decoration:underline;font-weight:700';
     welcomePanel.append(link);}
 }
 function startOutro(){
   if(!active||exiting||playingOutro)return;
   stopWelcome();
   playingOutro=true;showingCouch=false;switching=false;
   pending=true;playerStarted=false;trackingFinished=true;
   dialog.classList.remove('mtv-welcome-active','mtv-handoff-active');
   dialog.classList.add('mtv-video-visible');
   label.textContent='VIDEO 3';skipBtn.hidden=false;
   if(!player?.loadVideoById){showOutroFallback();return;}
   try{
     player.loadVideoById({videoId:OUTRO_VIDEO,startSeconds:0});
     // YouTube may block autoplay or embedding; offer an official link as fallback.
     clickDeadline=setTimeout(()=>{if(!playerStarted)showOutroFallback()},6500);
   }catch{showOutroFallback();}
 }
 const clearRun=()=>{
   clearTimeout(clickDeadline);clearTimeout(maxDeadline);clearTimeout(glitchTimer);clearTimeout(bootTimer);
   clearTimeout(handoffTimer);clearTimeout(transitionTimer);
   clearInterval(timeTicker);clickDeadline=maxDeadline=glitchTimer=bootTimer=timeTicker=handoffTimer=transitionTimer=0;
   if(staticFrame){cancelAnimationFrame(staticFrame);staticFrame=0}
 };
 const timeString=seconds=>{
   const value=Math.max(0,Math.floor(seconds||0));
   return Math.floor(value/3600)+':'+String(Math.floor(value/60)%60).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
 };
 const updateTime=()=>{
   if(!active||!playerStarted)return;
   try{
     const seconds=player?.getCurrentTime?.();
     if(Number.isFinite(seconds)){
       timecode.textContent=timeString(seconds+(showingCouch?0:COUCH_DURATION));
       if(showingCouch && seconds>=COUCH_DURATION-.12)playMainVideo();
     }
   }catch{}
 };
 const setMute=(value)=>{
   muted=Boolean(value);
   muteBtn.textContent=muted?'Sound off':'Sound on';
   muteBtn.setAttribute('aria-pressed',String(muted));
   muteBtn.setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
   if(master)master.gain.value=muted?0:.4;
   try{if(player){if(muted)player.mute();else player.unMute()}}catch{}
 };
 muteBtn.addEventListener('click',()=>setMute(!muted));
 const soundEffects=()=>{
   if(muted)return;
   try{
     const Audio=window.AudioContext||window.webkitAudioContext;
     if(!Audio)return;
     audio=audio||new Audio();
     audio.resume?.();
     master=audio.createGain();master.gain.value=.4;master.connect(audio.destination);
     const now=audio.currentTime;
     const tone=(freq,start,duration,gain,type='sine',endFreq=freq)=>{
       const o=audio.createOscillator(),g=audio.createGain();
       o.type=type;o.frequency.setValueAtTime(freq,now+start);
       o.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq),now+start+duration);
       g.gain.setValueAtTime(0.0001,now+start);
       g.gain.exponentialRampToValueAtTime(gain,now+start+.012);
       g.gain.exponentialRampToValueAtTime(.0001,now+start+duration);
       o.connect(g).connect(master);o.start(now+start);o.stop(now+start+duration+.02);
     };
     const noise=(start,duration,gain)=>{
       const length=Math.floor(audio.sampleRate*duration),buf=audio.createBuffer(1,length,audio.sampleRate);
       const data=buf.getChannelData(0);
       for(let i=0;i<length;i++)data[i]=Math.random()*2-1;
       const s=audio.createBufferSource(),g=audio.createGain(),low=audio.createBiquadFilter();
       s.buffer=buf;low.type='lowpass';low.frequency.value=480;
       g.gain.setValueAtTime(.0001,now+start);
       g.gain.linearRampToValueAtTime(gain,now+start+.025);
       g.gain.exponentialRampToValueAtTime(.0001,now+start+duration);
       s.connect(low).connect(g).connect(master);s.start(now+start);s.stop(now+start+duration+.02);
     };
     tone(145,0,.17,.32,'triangle',55);noise(0,.17,.2); // tape insert clunk
     tone(950,.22,.055,.16,'square',430); // play click
     noise(.31,.82,.035);tone(80,.34,.78,.026,'sine',72); // soft whirr
   }catch{}
 };
 function ensureAPI(){
   if(apiReady||apiFailed||apiLoading)return;
   if(window.YT?.Player){apiReady=true;return;}
   apiLoading=true;
   const previous=window.onYouTubeIframeAPIReady;
   window.onYouTubeIframeAPIReady=()=>{
     try{previous?.()}catch{}
     apiReady=true;apiLoading=false;
     if(pending&&!exiting)createPlayer();
   };
   apiScript=document.createElement('script');
   apiScript.async=true;
   apiScript.src='https://www.youtube.com/iframe_api';
   apiScript.onerror=()=>{
     apiFailed=true;apiLoading=false;
     if(pending)finish('error');
   };
   document.head.appendChild(apiScript);
 }
 function openIntro(replay=false){
   if(active)return;
   clearRun();
   active=true;pending=false;exiting=false;playerStarted=false;trackingFinished=false;showingCouch=true;switching=false;playingOutro=false;handoffStartedAt=0;
   lastFocused=document.activeElement;
   dialog.className='mtv-boot mtv-curtain-opening';welcomePanel.hidden=true;
   label.textContent='VIDEO 1';label.classList.add('mtv-idle-label');
   timecode.hidden=true;timecode.textContent='0:00:00';
   skipBtn.hidden=false; // Visitors can skip even before pressing Play.
   document.getElementById('mtv-youtube-player')?.replaceChildren();
   player=null;
   try{dialog.showModal()}catch{return}
   window.dispatchEvent(new CustomEvent('michael-tv:intro-open'));
   playBtn.disabled=false;
   playBtn.focus({preventScroll:true});
   bootTimer=setTimeout(()=>{dialog.classList.add('mtv-ready');dialog.classList.remove('mtv-curtain-opening')},reduced.matches?0:1300);
 }
 function revealVideo(){
   if(!active||exiting||!playerStarted||!trackingFinished)return;
   dialog.classList.add('mtv-video-visible');
   if(!timeTicker)timeTicker=setInterval(updateTime,125);
   updateTime();
 }
 function releaseHandoff(){
   if(!active||exiting||!switching||!playerStarted)return;
   const remaining=Math.max(0,(reduced.matches?100:300)-(performance.now()-handoffStartedAt));
   clearTimeout(transitionTimer);
   transitionTimer=setTimeout(()=>{
     if(!active||exiting||!playerStarted)return;
     switching=false;
     dialog.classList.remove('mtv-handoff-active');
     label.textContent='VIDEO 2';
     revealVideo();
   },remaining);
 }
 function playMainVideo(){
   if(!active||exiting||!showingCouch||!player)return;
   showingCouch=false;playerStarted=false;pending=true;switching=true;
   handoffStartedAt=performance.now();
   dialog.classList.add('mtv-handoff-active');
   label.textContent='TRACKING ▶';
   timecode.textContent=timeString(COUCH_DURATION);
   clearTimeout(clickDeadline);
   clickDeadline=setTimeout(()=>{if(!playerStarted)finish('timeout')},4000);
   try{
     player.loadVideoById({videoId:VID,startSeconds:0});
   }catch{finish('error')}
 }
 function createPlayer(){
   if(!active||!pending||exiting||player||!window.YT?.Player)return;
   try{
     player=new YT.Player('mtv-youtube-player',{
       host:'https://www.youtube-nocookie.com',
       videoId:COUCH_VIDEO,
       width:'100%',height:'100%',
       playerVars:{autoplay:1,controls:0,playsinline:1,rel:0,modestbranding:1,disablekb:1,fs:0,iv_load_policy:3,origin:location.origin,start:0},
       events:{
         onReady:event=>{
           try{
             if(muted)event.target.mute();else event.target.setVolume(40);
             event.target.playVideo();
           }catch{finish('error')}
         },
         onStateChange:event=>{
           if(!active||exiting)return;
           if(event.data===YT.PlayerState.PLAYING){
             playerStarted=true;pending=false;
             clearTimeout(clickDeadline);clickDeadline=0;
             // The 25-second limit includes both embedded videos and their handoff.
             if(switching)releaseHandoff();else revealVideo();
           }else if(event.data===YT.PlayerState.ENDED){
             // Ignore a late end event from the first clip during the handoff.
             if(switching)return;
             if(playingOutro)finish('outro-ended');else if(showingCouch)playMainVideo();else startWelcome();
           }
         },
         onError:()=>playingOutro?showOutroFallback():finish('error')
       }
     });
   }catch{finish('error')}
 }
 function start(){
   if(!active||pending||playerStarted||exiting)return;
   // Sound and YouTube playback only follow this explicit trusted gesture.
   pending=true;playBtn.disabled=true;
   // Keep voice silent during both videos; no early playback or silent unlock.
   soundEffects();
   dialog.classList.add('mtv-playing','mtv-announcing');
   setTimeout(()=>{if(active&&!exiting)dialog.classList.remove('mtv-announcing')},reduced.matches?1100:2700);
   label.textContent='PLAY ▶';label.classList.remove('mtv-idle-label');
   timecode.hidden=false;skipBtn.hidden=false;
   skipBtn.focus({preventScroll:true});
   if(!reduced.matches){dialog.classList.add('mtv-tracking')}
   glitchTimer=setTimeout(()=>{
     dialog.classList.remove('mtv-tracking');
     trackingFinished=true;
     revealVideo();
   },reduced.matches?0:700);
   // Fail open rather than trapping people in an empty/blocked embed.
   clickDeadline=setTimeout(()=>{if(!playerStarted)finish('timeout')},4000);
   maxDeadline=setTimeout(()=>finish('limit'),25000);
   if(apiFailed){finish('error');return}
   if(apiReady || window.YT?.Player){apiReady=true;createPlayer()}
   else ensureAPI();
 }
 playBtn.addEventListener('click',start);
 dialog.addEventListener('cancel',event=>{event.preventDefault();finish('escape')});
 skipBtn.addEventListener('click',()=>finish('skip'));
 const renderNoise=()=>{
   if(!staticCtx||!pixels)return;
   const d=pixels.data;
   for(let i=0;i<d.length;i+=4){
     const v=(Math.random()*256)|0;d[i]=v;d[i+1]=v;d[i+2]=v;d[i+3]=255;
   }
   staticCtx.putImageData(pixels,0,0);
 };
 function finish(reason){
   if(!active||exiting)return;
   if(reason==='ended'){startWelcome();return}
   exiting=true;pending=false;
   stopWelcome();
   clearRun();markSeen();
   dialog.classList.remove('mtv-handoff-active');
   try{player?.stopVideo?.()}catch{}
   const settle=()=>{
     try{player?.destroy?.()}catch{}
     player=null;
     if(dialog.open)dialog.close();
     active=false;
     dialog.className='';
     document.getElementById('mtv-youtube-player')?.replaceChildren();
     if(typeof window.portfolioEnterHomeFromIntro==='function')window.portfolioEnterHomeFromIntro();
     else if(location.hash!=='#home')location.hash='home';
     window.dispatchEvent(new CustomEvent('michael-tv:home-enter',{detail:{reason}}));
     const firstNav=document.querySelector('#apple-navlinks a[href="#home"]');
     (firstNav||lastFocused)?.focus?.({preventScroll:true});
   };
   if(reduced.matches){dialog.classList.add('mtv-leaving');setTimeout(settle,250);return}
   // Exit burst: 300ms like channel flipping. No idle canvas loop.
   const began=performance.now();
   renderNoise(); // One noise sample: fade the texture without rapid luminance flashing.
   const frame=now=>{
     const elapsed=now-began;
     staticCanvas.style.opacity=String(elapsed<140?Math.min(.9,elapsed/140*.9):Math.max(0,.9*(1-(elapsed-140)/160)));
     if(elapsed<300)staticFrame=requestAnimationFrame(frame);
     else{staticFrame=0;staticCanvas.style.opacity='0';settle();}
   };
   staticFrame=requestAnimationFrame(frame);
 }

 // Desktop defaults to the selector. A remembered choice is optional and reversible.
 const footerSelector=document.createElement('a');
 footerSelector.href='#choose-experience';
 footerSelector.className='mtv-replay';
 footerSelector.textContent='Choose experience';
 footerSelector.setAttribute('aria-label','Return to Michael TV (The Fin-Tech Network) experience selector');
 (document.querySelector('.mk-footer')||document.querySelector('footer'))?.append(footerSelector);
 const openPicker=()=>{
   choice.classList.remove('mtv-choice-leaving');
   try{choice.showModal()}catch{openIntro(false);return}
   choice.querySelector('[data-mtv-choice]')?.focus({preventScroll:true});
 };
 footerSelector.addEventListener('click',event=>{
   event.preventDefault();
   if(dialog.open)finish('skip');
   else openPicker();
 });
 choice.addEventListener('cancel',event=>event.preventDefault());
 const cards=[...choice.querySelectorAll('[data-mtv-choice]')];
 const moveFocus=event=>{
   if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(event.key))return;
   event.preventDefault();
   const index=cards.indexOf(document.activeElement);
   const step=['ArrowRight','ArrowDown'].includes(event.key)?1:-1;
   cards[(index+step+cards.length)%cards.length].focus();
 };
 choice.addEventListener('keydown',moveFocus);
 const completeInstant=()=>{
   markSeen();
   try{sessionStorage.setItem('michael-tv-spotlight-shown-v2','1')}catch{}
   if(typeof window.portfolioEnterHomeFromIntro==='function')window.portfolioEnterHomeFromIntro();
   else if(location.hash!=='#home')location.hash='home';
   window.dispatchEvent(new CustomEvent('michael-tv:home-enter',{detail:{reason:'instant'}}));
   document.querySelector('#apple-navlinks a[href="#home"]')?.focus?.({preventScroll:true});
 };
 const choose=selected=>{
   if(choice.classList.contains('mtv-choice-leaving'))return;
   choice.classList.add('mtv-choice-leaving');
   const proceed=()=>{
     if(choice.open)choice.close();
     if(selected==='cinema')openIntro(false);
     else completeInstant();
   };
   setTimeout(proceed,reduced.matches?170:420);
 };
 cards.forEach(card=>card.addEventListener('click',()=>{
   if(typeof navigator.vibrate==='function' && mobile.matches)navigator.vibrate(10);
   choose(card.dataset.mtvChoice);
 }));
 // The opening selector must not cover the green Sony startup slate.
 if(!previouslySeen){
   if(window.__sonyBootComplete === false)
     document.addEventListener('sony:startup-complete', openPicker, {once:true});
   else openPicker();
 }
})();

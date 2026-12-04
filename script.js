'use strict';const $=id=>document.getElementById(id),scene=$('scene');let phase='ready',collect=false,enabled=false,ctx,toastTimer,anim,modalFocus=null;
try{collect=localStorage.getItem('lost-developed-photo-01')==='yes'}catch(e){}function updateAlbum(){ $('count').textContent=collect?'1/1':'0/1';$('albumdesc').textContent=(collect?'1':'0')+' of 1 photographs discovered.';$('albumempty').hidden=collect;$('albumfull').hidden=!collect; }updateAlbum();
function audio(){if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC()}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}
const audioFolder = 'assets/audio/';
const levels = { music: .55, ambience: .55, effects: .70 };
const effects = {
  shutter: ['polaroid-shutter', .65],
  eject: ['polaroid-eject', .60],
  photo: ['photo-handling', .50],
  play: ['talkboy-play', .48],
  rewind: ['talkboy-rewind', .45],
  stop: ['talkboy-stop', .55],
};

function makeTrack(name, loop = false) {
  const track = new Audio(audioFolder + name + '.mp3');
  track.preload = loop ? 'metadata' : 'auto';
  track.loop = loop;
  track.volume = 0;
  return track;
}

const music = makeTrack('christmas-theme', true);
const ambience = makeTrack('wtc-winter-ambience', true);
const effectTracks = Object.fromEntries(
  Object.entries(effects).map(([id, [name]]) => [id, makeTrack(name)])
);
let customAmbience, mixFrame = 0, mixTime = 0;
let soundChosen = false, quietTrackGains;
const beds = [
  { track: music, target: 0, pending: false },
  { track: ambience, target: 0, pending: false },
];

function normalizeQuietTracks() {
  // Media element volume only attenuates. These two recordings measured
  // well below the other tracks, so boost them before the output.
  if (location.protocol === 'file:' || quietTrackGains) return;
  const context = audio();
  if (!context) return;
  quietTrackGains = {
    ambience: boost(ambience, 7),
    photo: boost(effectTracks.photo, 4),
  };

  function boost(track, level) {
    const gain = context.createGain();
    gain.gain.value = level;
    context.createMediaElementSource(track).connect(gain).connect(context.destination);
    return gain;
  }
}

function startBed(bed) {
  if (!bed.track.paused || bed.pending || bed.failed) return;
  bed.pending = true;
  bed.track.play().catch(error => {
    if (error.name === 'AbortError') return;
    bed.failed = true;
    toast('Could not start ' + (bed.track === music ? 'the theme.' : 'the ambience.'));
  }).finally(() => { bed.pending = false; });
}

function fadeBeds(now) {
  const fraction = 1 - Math.exp(-Math.min(100, now - mixTime) / 130);
  mixTime = now;
  let moving = false;
  for (const bed of beds) {
    const difference = bed.target - bed.track.volume;
    if (Math.abs(difference) > .001) {
      bed.track.volume += difference * fraction;
      moving = true;
    } else {
      bed.track.volume = bed.target;
      if (!bed.target && !bed.pending && !bed.track.paused) bed.track.pause();
    }
  }
  mixFrame = moving ? requestAnimationFrame(fadeBeds) : 0;
}

function updateMix() {
  const title = !$('start').hidden;
  beds[0].target = enabled && title ? levels.music * .42 : 0;
  beds[1].target = enabled && !title ? levels.ambience * .52 * (playing || recording ? .25 : 1) : 0;
  for (const bed of beds) if (bed.target) startBed(bed);
  mixTime = performance.now();
  if (!mixFrame) mixFrame = requestAnimationFrame(fadeBeds);
  for (const [id, track] of Object.entries(effectTracks)) {
    track.volume = enabled ? effects[id][1] * levels.effects : 0;
    if (!enabled) track.pause();
  }
  if (tapeGain && ctx) {
    tapeGain.gain.setTargetAtTime(levels.effects * .65, ctx.currentTime, .04);
  }
}

function toggleSound(on) {
  soundChosen = true;
  enabled = on;
  $('sound').textContent = on ? '♫' : '♪';
  $('sound').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
  $('sound').setAttribute('aria-pressed', String(on));
  $('titleSound').textContent = on ? 'Mute sound' : 'Enable sound';
  $('titleSound').setAttribute('aria-pressed', String(on));
  if (on) {
    normalizeQuietTracks();
    for (const bed of beds) bed.failed = false;
  } else {
    stopTape(false);
  }
  updateMix();
}

function clickSound(id) {
  if (!enabled || !levels.effects) return;
  const track = effectTracks[id];
  track.currentTime = 0;
  track.play().catch(() => {});
}

function replaceAmbience(file) {
  ambience.pause();
  ambience.volume = 0;
  if (customAmbience) URL.revokeObjectURL(customAmbience);
  customAmbience = file ? URL.createObjectURL(file) : null;
  if (quietTrackGains) quietTrackGains.ambience.gain.value = file ? 1 : 7;
  ambience.src = customAmbience || audioFolder + 'wtc-winter-ambience.mp3';
  beds[1].failed = false;
  $('windName').textContent = file ? file.name : 'World Trade Center winter ambience';
  updateMix();
}

function setupMixer() {
  $('audioSettings').onclick = () => showModal('audioModal');
  $('titleSound').onclick = () => toggleSound(!enabled);
  for (const [channel, slider, value] of [
    ['music', 'musicLevel', 'musicVal'],
    ['ambience', 'windLevel', 'windVal'],
    ['effects', 'effectsLevel', 'effectsVal'],
  ]) {
    $(slider).oninput = event => {
      levels[channel] = Number(event.target.value) / 100;
      $(value).textContent = event.target.value + '%';
      updateMix();
    };
  }
  $('loadWind').onclick = () => $('windFile').click();
  $('windFile').onchange = event => {
    const file = event.target.files[0];
    if (file) replaceAmbience(file);
    event.target.value = '';
  };
  $('defaultWind').onclick = () => replaceAmbience(null);
}

function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function showModal(id){modalFocus=document.activeElement;document.querySelectorAll('.modal').forEach(m=>m.hidden=true);$(id).hidden=false;if(id==='photoModal')clickSound('photo');updateMix();const b=$(id).querySelector('button');if(b)b.focus();}
function closeModal(){const active=document.querySelector('.modal:not([hidden])');if(active&&active.id==='talkModal'){stopTape(false);if(recording)finishRecording();}if(active)active.hidden=true;updateMix();if(modalFocus&&document.contains(modalFocus))modalFocus.focus();}
function ready(){clickSound('photo');phase='ready';scene.classList.remove('inspecting');scene.style.setProperty('--develop','0');$('camera').disabled=false;$('camera').querySelector('span').textContent='Take photo';$('view').disabled=true;$('hotspot').disabled=false;$('hotspot').setAttribute('aria-label','Take photograph');$('hint').textContent='Select the camera to take a photograph.';$('status').textContent='READY'}
function capture(){if(phase==='developing')return;if(phase==='done'){ready();return}phase='developing';$('camera').disabled=true;$('hotspot').disabled=true;$('hint').textContent='The photograph is developing…';$('status').textContent='DEVELOPING';clickSound('shutter');$('flash').classList.remove('fire');void $('flash').offsetWidth;$('flash').classList.add('fire');scene.classList.add('inspecting');setTimeout(()=>clickSound('eject'),350);const start=performance.now(),duration=7000;function frame(now){let t=Math.min(1,(now-start)/duration);scene.style.setProperty('--develop',String(Math.pow(t,1.35)));if(t<1){anim=requestAnimationFrame(frame)}else{phase='done';collect=true;try{localStorage.setItem('lost-developed-photo-01','yes')}catch(e){}updateAlbum();$('hint').textContent='Your photograph is ready. Select Inspect to see it up close.';$('status').textContent='PHOTO COLLECTED';$('camera').disabled=false;$('camera').querySelector('span').textContent='Lower photo';$('view').disabled=false;$('hotspot').disabled=false;$('hotspot').setAttribute('aria-label','Inspect photograph');toast('Photograph added to your album');clickSound('photo')}}anim=requestAnimationFrame(frame)}
$('camera').onclick=capture;$('hotspot').onclick=()=>phase==='done'?showModal('photoModal'):capture();$('view').onclick=()=>showModal('photoModal');$('album').onclick=()=>{updateAlbum();showModal('albumModal')};$('albuminspect').onclick=()=>showModal('photoModal');$('talk').onclick=()=>{showModal('talkModal');renderTape()};$('sound').onclick=()=>toggleSound(!enabled);$('home').onclick=()=>showModal('start');$('begin').onclick=()=>{closeModal();if(!soundChosen)toggleSound(true)};document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);document.querySelectorAll('.modal:not(.start)').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal()}));document.addEventListener('keydown',e=>{let active=document.querySelector('.modal:not([hidden])');if(e.key==='Escape'&&active&&active.id!=='start')closeModal();if(e.key==='Tab'&&active){const buttons=[...active.querySelectorAll('button:not([disabled]), input:not([hidden]), [tabindex="0"]')].filter(b=>b.offsetParent!==null);if(buttons.length){const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}});
// Cassette transport, local audio import and microphone recording.
let tapeBuffer=null,tapeSource=null,tapeGain=null,tapeOffset=0,tapeStarted=0,tapeSpeed=1,playing=false,tapeDuration=24,loadingTape=false,tapeRevision=0,recorderStream=null,mediaRecorder=null,recording=false,recordRequest=false,recChunks=[];
function position(){return Math.min(tapeDuration,tapeOffset+(playing&&ctx?(ctx.currentTime-tapeStarted)*tapeSpeed:0))}function fmt(sec){return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec%60)).padStart(2,'0')}
function renderTape(){let p=position();$('tapeprogress').style.width=(p/Math.max(.01,tapeDuration)*100)+'%';$('tapetime').textContent=fmt(p)+' / '+fmt(tapeDuration);$('recorder').classList.toggle('playing',playing);$('recorder').classList.toggle('recording',recording);$('rec').classList.toggle('recording',recording);$('rec').setAttribute('aria-label',recording?'Finish recording':'Record with microphone');$('play').textContent=playing?'Ⅱ':'▶';$('play').setAttribute('aria-label',playing?'Pause tape':'Play tape');$('play').classList.toggle('active',playing);$('play').disabled=recording||recordRequest||loadingTape;$('rec').disabled=recordRequest||loadingTape;$('seekbar').setAttribute('aria-valuemax',String(Math.ceil(tapeDuration)));$('seekbar').setAttribute('aria-valuenow',String(Math.floor(p)));document.querySelectorAll('[data-speed]').forEach(b=>{b.classList.toggle('selected',Number(b.dataset.speed)===tapeSpeed);b.setAttribute('aria-pressed',String(Number(b.dataset.speed)===tapeSpeed))})}
function stopTape(reset){playbackRequest++;let p=position();if(tapeSource){tapeSource.onended=null;try{tapeSource.stop()}catch(e){}tapeSource=null}playing=false;tapeOffset=reset?0:p;updateMix();renderTape()}
let playbackRequest = 0;
async function playTape(withCue = false){if(recording||recordRequest||loadingTape)return;if(playing){stopTape(false);clickSound('stop');return}const a=audio();if(!a){toast('Audio is not supported in this browser.');return}if(!enabled)toggleSound(true);const rev=tapeRevision, request=++playbackRequest;if(!tapeBuffer){loadingTape=true;renderTape();try{const response=await fetch(audioFolder+'original-talkboy-tape.mp3');if(!response.ok)throw new Error('Tape unavailable');const buf=await a.decodeAudioData(await response.arrayBuffer());if(rev!==tapeRevision)return;tapeBuffer=buf;tapeDuration=buf.duration}catch(e){toast('Tape audio could not be loaded. Open the game through a local web server.');return}finally{loadingTape=false;renderTape()}}if(request!==playbackRequest||rev!==tapeRevision||$('talkModal').hidden||!enabled)return;if(tapeOffset>=tapeDuration-.01)tapeOffset=0;tapeSource=a.createBufferSource();tapeSource.buffer=tapeBuffer;tapeSource.playbackRate.value=tapeSpeed;tapeGain=a.createGain();tapeGain.gain.value=.65*levels.effects;tapeSource.connect(tapeGain).connect(a.destination);tapeStarted=a.currentTime;playing=true;updateMix();tapeSource.onended=()=>{playing=false;tapeSource=null;tapeOffset=tapeDuration;updateMix();renderTape()};tapeSource.start(0,tapeOffset);if(withCue)clickSound('play');renderTape()}
function setPosition(value){if(recording)return;let was=playing;stopTape(false);tapeOffset=Math.max(0,Math.min(tapeDuration,value));if(was&&tapeOffset<tapeDuration)playTape();renderTape()}function seek(delta){if(recording||recordRequest)return;setPosition(position()+delta);if(delta<0)clickSound('rewind')}
function insertTape(buffer,name,desc){stopTape(true);tapeRevision++;tapeBuffer=buffer;tapeDuration=buffer?buffer.duration:24;$('tapename').textContent=name;$('tapestatus').textContent=desc;renderTape()}
function finishRecording(){if(mediaRecorder&&mediaRecorder.state==='recording')mediaRecorder.stop();recording=false;if(recorderStream){recorderStream.getTracks().forEach(t=>t.stop());recorderStream=null}updateMix();renderTape()}
async function recordTape(){if(recording){finishRecording();clickSound('stop');return}if(recordRequest)return;if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('Microphone recording is unavailable here. Try HTTPS or import an audio file.');return}stopTape(false);recordRequest=true;renderTape();try{recorderStream=await navigator.mediaDevices.getUserMedia({audio:true});if($('talkModal').hidden){recorderStream.getTracks().forEach(t=>t.stop());recorderStream=null;return}mediaRecorder=new MediaRecorder(recorderStream);recChunks=[];mediaRecorder.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data)};mediaRecorder.onstop=async()=>{try{const blob=new Blob(recChunks,{type:mediaRecorder.mimeType});const buf=await audio().decodeAudioData(await blob.arrayBuffer());insertTape(buf,'Side A · Your recording','Your own recorded tape. It stays in this browser session; use Insert audio tape to load another.');toast('Recording added to the Talkboy')}catch(e){toast('Recording could not be decoded.')}};mediaRecorder.start();recording=true;$('tapestatus').textContent='Recording… press the red button or STOP to finish.';updateMix();clickSound('play')}catch(e){toast('Microphone permission was not granted or the device is unavailable.')}finally{recordRequest=false;renderTape()}}
$('play').onclick=()=>playTape(true);$('stop').onclick=()=>{if(recording)finishRecording();else stopTape(true);clickSound('stop')};$('rew').onclick=()=>seek(-5);$('ff').onclick=()=>seek(5);$('rec').onclick=recordTape;$('loadTape').onclick=()=>{if(!recording)$('tapeFile').click()};$('tapeFile').onchange=async e=>{const f=e.target.files[0];if(!f||recording)return;try{const buf=await audio().decodeAudioData(await f.arrayBuffer());insertTape(buf,f.name,'Imported audio tape · use the physical controls to play, rewind or change speed.');toast('Tape inserted')}catch(err){toast('This audio file could not be opened.')}e.target.value=''};$('defaultTape').onclick=()=>{if(!recording)insertTape(null,'Tape 01 · Above the city','An imagined recording of the observation deck, with distant city sounds. Press ● to make your own recording.')};$('seekbar').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();setPosition(tapeDuration*(e.clientX-r.left)/r.width)};$('seekbar').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(e.key==='ArrowLeft'?-2:2)}};document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{let was=playing;stopTape(false);tapeSpeed=Number(b.dataset.speed);if(was)playTape();renderTape()});setInterval(()=>{if(playing)renderTape()},120);renderTape();
// Lightweight snow layer, independent of artwork.
const canvas=$('snow'),c=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let flakes=[],last=0;function resize(){const r=canvas.getBoundingClientRect();canvas.width=Math.max(1,Math.round(r.width));canvas.height=Math.max(1,Math.round(r.height));flakes=Array.from({length:Math.min(85,Math.round(r.width/13))},()=>({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:.4+Math.random()*1.4,v:9+Math.random()*22,drift:-5+Math.random()*12,a:.15+Math.random()*.43}))}new ResizeObserver(resize).observe(scene);resize();function snowfall(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;c.clearRect(0,0,canvas.width,canvas.height);for(let f of flakes){f.x+=f.drift*dt;f.y+=f.v*dt;if(f.y>canvas.height+4){f.y=-4;f.x=Math.random()*canvas.width}if(f.x<0)f.x=canvas.width;if(f.x>canvas.width)f.x=0;c.beginPath();c.fillStyle='rgba(255,250,237,'+f.a+')';c.arc(f.x,f.y,f.r,0,Math.PI*2);c.fill()}requestAnimationFrame(snowfall)}if(!reduced)requestAnimationFrame(snowfall);$('begin').focus();
setupMixer();

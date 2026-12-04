'use strict';const $=id=>document.getElementById(id),scene=$('scene');let phase='ready',enabled=false,ctx,toastTimer,modalFocus=null;
const locations = [
  {
    chapter: '06',
    mapButton: 'mapRoof',
    mapLabel: 'World Trade Center',
    photoLabel: 'rooftop',
    title: 'On Top of the World',
    label: 'World Trade Center observation deck',
    frames: ['observation-deck.webp', 'camera-inspection.webp', 'developed-overlay.webp'],
    sceneAlt: 'Kevin taking a photograph over a snowy observation deck in New York',
    photo: 'polaroid.webp',
    photoAlt: 'The snowy New York skyline and illuminated bridges',
    photoTitle: 'A little piece of New York',
    caption: 'I can see everything from up here!',
  },
  {
    chapter: '07',
    mapButton: 'mapNext',
    mapLabel: 'Fifth Avenue',
    photoLabel: 'Fifth Avenue',
    title: 'Christmas on Fifth Avenue',
    label: 'Snowy Fifth Avenue toy-store window',
    frames: ['fifth-avenue-storefront.png', 'fifth-avenue-developing.png'],
    sceneAlt: 'Kevin aiming his camera at a miniature Christmas train in a Fifth Avenue window',
    photo: 'fifth-avenue-polaroid.png',
    photoAlt: 'A red model train on a snowy stone bridge above miniature ice skaters',
    photoTitle: 'The little Christmas express',
    caption: 'A whole city in one window.',
  },
  {
    chapter: '08',
    mapButton: 'mapRink',
    photoLabel: 'Rockefeller Center',
    mapLabel: 'Rockefeller Center',
    title: 'Christmas on Ice',
    label: 'Rockefeller Center ice rink at Christmas',
    frames: ['rockefeller-rink.png', 'rockefeller-developing.png'],
    sceneAlt: 'Kevin aims his camera at a red-scarf skater beneath the Rockefeller Center Christmas tree',
    photo: 'rockefeller-polaroid.png',
    photoAlt: 'A red-scarf skater gliding on the rink in front of the golden fountain and Christmas tree',
    photoTitle: 'Christmas on Ice',
    caption: 'Her scarf was flying the whole way around.',
  },
  {
    chapter: '09',
    mapButton: 'mapPark',
    mapLabel: 'Central Park',
    title: 'Gapstow Bridge',
    label: 'Snowy Gapstow Bridge in Central Park at dusk',
    frames: ['central-park-bridge.png', 'central-park-developing.png'],
    sceneAlt: 'Kevin photographing four pigeons in flight above Gapstow Bridge',
    photo: 'central-park-polaroid.png',
    photoAlt: 'Four pigeons in a blue dusk sky above the snowy stone bridge and lamplit pond',
    photoTitle: 'A quiet corner of New York',
    caption: 'They all took off at once.',
  },
];

const images = 'assets/images/';
const savedPhotos = new Set();
const sceneFrames = [...scene.querySelectorAll('.frame')];
let locationIndex = 0;
const storageKey = index => 'lost-developed-photo-0' + (index + 1);
for (const index of locations.keys()) {
  try {
    if (localStorage.getItem(storageKey(index)) === 'yes') savedPhotos.add(index);
  } catch {}
}

function canVisit(index) {
  return index === 0 || savedPhotos.has(index - 1) || savedPhotos.has(index);
}

function updateAlbum() {
  const count = savedPhotos.size;
  $('count').textContent = count + '/' + locations.length;
  $('albumdesc').textContent = count + ' of ' + locations.length + ' photographs discovered.';
  for (const index of locations.keys()) {
    const saved = savedPhotos.has(index);
    $('albumPhoto' + index).hidden = !saved;
    $('albumEmpty' + index).hidden = saved;
    $(locations[index].mapButton).disabled = !canVisit(index);
  }
  const lockedIndex = locations.findIndex((_, index) => !canVisit(index));
  $('mapHint').textContent = lockedIndex < 0
    ? 'Choose a stop to revisit it.'
    : 'Develop the ' + locations[lockedIndex - 1].photoLabel + ' photo to unlock ' + locations[lockedIndex].mapLabel + '.';
}

let albumReturn = null;

function showPhoto(index, returnToAlbum = false) {
  const location = locations[index];
  albumReturn = returnToAlbum ? $('albumInspect' + index) : null;
  $('phototitle').textContent = location.photoTitle;
  $('photoImage').src = images + location.photo;
  $('photoImage').alt = location.photoAlt;
  $('photoCaption').textContent = location.caption;
  showModal('photoModal');
}

function changeLocation(index) {
  if (phase === 'developing' || !canVisit(index)) return;
  closeModal();
  if (index === locationIndex) return;
  locationIndex = index;
  const location = locations[index];
  scene.dataset.location = String(index);
  scene.setAttribute('aria-label', location.label);
  $('chapterNumber').textContent = 'New York City · Chapter ' + location.chapter;
  $('chapterName').textContent = location.title;
  for (const [frameIndex, frame] of sceneFrames.entries()) {
    const filename = location.frames[frameIndex];
    if (filename) frame.src = images + filename;
    frame.hidden = !filename;
  }
  sceneFrames[0].alt = location.sceneAlt;
  const hasPrint = !location.frames[2];
  scene.classList.toggle('has-print', hasPrint);
  if (hasPrint) $('scenePrint').src = images + location.photo;
  resetCamera();
  preloadLocation(index + 1);
  updateMix();
}

function resetCamera() {
  phase = 'ready';
  scene.classList.remove('inspecting');
  scene.style.setProperty('--develop', '0');
  $('camera').disabled = false;
  $('camera').querySelector('span').textContent = 'Take photo';
  $('view').disabled = true;
  $('hotspot').disabled = false;
  $('hotspot').setAttribute('aria-label', 'Take photograph');
  $('hint').textContent = 'Select the camera to take a photograph.';
  $('status').textContent = 'READY';
}

function capture() {
  if (phase === 'developing') return;
  if (phase === 'done') {
    clickSound('photo');
    resetCamera();
    return;
  }
  phase = 'developing';
  $('camera').disabled = true;
  $('hotspot').disabled = true;
  $('map').disabled = true;
  $('hint').textContent = 'The photograph is developing…';
  $('status').textContent = 'DEVELOPING';
  clickSound('shutter');
  $('flash').classList.remove('fire');
  void $('flash').offsetWidth;
  $('flash').classList.add('fire');
  scene.classList.add('inspecting');
  setTimeout(() => clickSound('eject'), 350);
  const start = performance.now();
  const duration = 7000;
  function develop(now) {
    const progress = Math.min(1, (now - start) / duration);
    scene.style.setProperty('--develop', String(Math.pow(progress, 1.35)));
    if (progress < 1) {
      requestAnimationFrame(develop);
      return;
    }
    phase = 'done';
    const firstCapture = !savedPhotos.has(locationIndex);
    savedPhotos.add(locationIndex);
    try { localStorage.setItem(storageKey(locationIndex), 'yes'); } catch {}
    updateAlbum();
    const nextStop = locations[locationIndex + 1];
    $('hint').textContent = firstCapture && nextStop
      ? nextStop.mapLabel + ' is now on your map. Select Inspect to see the photograph up close.'
      : 'Your photograph is ready. Select Inspect to see it up close.';
    $('status').textContent = 'PHOTO COLLECTED';
    $('camera').disabled = false;
    $('camera').querySelector('span').textContent = 'Lower photo';
    $('view').disabled = false;
    $('hotspot').disabled = false;
    $('map').disabled = false;
    $('hotspot').setAttribute('aria-label', 'Inspect photograph');
    toast(firstCapture ? 'Photograph added to your album' : 'Photograph developed');
    clickSound('photo');
  }
  requestAnimationFrame(develop);
}

function setupLocations() {
  $('camera').onclick = capture;
  $('hotspot').onclick = () => phase === 'done' ? showPhoto(locationIndex) : capture();
  $('view').onclick = () => showPhoto(locationIndex);
  $('album').onclick = () => {
    updateAlbum();
    showModal('albumModal');
  };
  for (const index of locations.keys()) {
    $('albumInspect' + index).onclick = () => showPhoto(index, true);
  }
  $('map').onclick = () => {
    updateAlbum();
    for (const [index, location] of locations.entries()) {
      $(location.mapButton).setAttribute('aria-current', locationIndex === index ? 'location' : 'false');
    }
    clickSound('map');
    showModal('mapModal');
  };
  for (const [index, location] of locations.entries()) {
    $(location.mapButton).onclick = () => changeLocation(index);
  }
  preloadLocation(1);
  updateAlbum();
}

function preloadLocation(index) {
  const location = locations[index];
  if (!location) return;
  for (const name of [...location.frames, location.photo]) {
    const image = new Image();
    image.src = images + name;
  }
}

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
  map: ['map-unfold', .65],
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
const street = makeTrack('fifth-avenue-winter-ambience', true);
const rink = makeTrack('rockefeller-rink-ambience', true);
const park = makeTrack('central-park-winter-ambience', true);
const effectTracks = Object.fromEntries(
  Object.entries(effects).map(([id, [name]]) => [id, makeTrack(name)])
);
let customAmbience, mixFrame = 0, mixTime = 0;
const introHoldMs = 10000;
const introCrossfadeMs = 5000;
let introPlaying = false, introTimer, introCrossfadeUntil = 0, photoNormalized = false;
const musicBed = { track: music, name: 'the Christmas theme', target: 0, pending: false };
const locationBeds = [
  { track: ambience, name: 'the observation deck ambience', scale: .52, target: 0, pending: false },
  { track: street, name: 'the Fifth Avenue ambience', scale: .46, target: 0, pending: false },
  { track: rink, name: 'the Rockefeller Center rink ambience', scale: .46, target: 0, pending: false },
  { track: park, name: 'the Central Park ambience', scale: .46, target: 0, pending: false },
];
const beds = [musicBed, ...locationBeds];

function normalizePhotoCue() {
  if (location.protocol === 'file:' || photoNormalized) return;
  const context = audio();
  if (!context) return;
  const gain = context.createGain();
  gain.gain.value = 4;
  context.createMediaElementSource(effectTracks.photo).connect(gain).connect(context.destination);
  photoNormalized = true;
}

function startBed(bed) {
  if (!bed.track.paused || bed.pending || bed.failed) return;
  bed.pending = true;
  bed.track.play().catch(error => {
    if (error.name === 'AbortError') return;
    bed.failed = true;
    toast('Could not start ' + bed.name + '.');
  }).finally(() => { bed.pending = false; });
}

function fadeBeds(now) {
  const fadeTime = now < introCrossfadeUntil ? introCrossfadeMs / 5 : 130;
  const fraction = 1 - Math.exp(-Math.min(100, now - mixTime) / fadeTime);
  mixTime = now;
  let moving = false;
  for (const bed of beds) {
    const difference = bed.target - bed.track.volume;
    if (Math.abs(difference) > .001) {
      bed.track.volume += difference * fraction;
      moving = true;
    } else {
      bed.track.volume = bed.target;
      const preparingAmbience = bed === locationBeds[locationIndex] && introPlaying && enabled;
      if (!bed.target && !preparingAmbience && !bed.pending && !bed.track.paused) bed.track.pause();
    }
  }
  mixFrame = moving ? requestAnimationFrame(fadeBeds) : 0;
}

function updateMix() {
  const title = !$('start').hidden;
  musicBed.target = enabled && (title || introPlaying) ? levels.music * .42 : 0;
  const locationVolume = enabled && !title && !introPlaying
    ? levels.ambience * (playing || recording ? .25 : 1)
    : 0;
  for (const [index, bed] of locationBeds.entries()) {
    bed.target = index === locationIndex ? locationVolume * bed.scale : 0;
  }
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
  enabled = on;
  $('sound').textContent = on ? '♫' : '♪';
  $('sound').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
  $('sound').setAttribute('aria-pressed', String(on));
  if (on) {
    normalizePhotoCue();
    for (const bed of beds) bed.failed = false;
  } else {
    endIntro();
    stopTape(false);
  }
  updateMix();
}

function endIntro(crossfade = false) {
  clearTimeout(introTimer);
  introPlaying = false;
  introCrossfadeUntil = crossfade ? performance.now() + introCrossfadeMs : 0;
  updateMix();
}

function beginAdventure() {
  introPlaying = levels.music > 0;
  closeModal();
  toggleSound(true);
  if (introPlaying) {
    // Start both tracks during the click, then bring ambience up after the theme.
    const localBed = locationBeds[locationIndex];
    if (levels.ambience > 0 && localBed) startBed(localBed);
    introTimer = setTimeout(() => endIntro(true), introHoldMs);
  }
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
  ambience.src = customAmbience || audioFolder + 'wtc-winter-ambience.mp3';
  locationBeds[0].failed = false;
  $('windName').textContent = file ? file.name : 'World Trade Center winter ambience';
  updateMix();
}

function setupMixer() {
  $('audioSettings').onclick = () => showModal('audioModal');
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
function closeModal(){const active=document.querySelector('.modal:not([hidden])');if(active?.id==='photoModal'&&albumReturn){active.hidden=true;$('albumModal').hidden=false;albumReturn.focus();albumReturn=null;modalFocus=$('album');return}if(active&&active.id==='talkModal'){stopTape(false);if(recording)finishRecording();}if(active)active.hidden=true;updateMix();if(modalFocus&&document.contains(modalFocus))modalFocus.focus();}
$('talk').onclick=()=>{showModal('talkModal');renderTape()};$('sound').onclick=()=>toggleSound(!enabled);$('home').onclick=()=>{endIntro();showModal('start')};$('begin').onclick=beginAdventure;document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);document.querySelectorAll('.modal:not(.start)').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal()}));document.addEventListener('keydown',e=>{let active=document.querySelector('.modal:not([hidden])');if(e.key==='Escape'&&active&&active.id!=='start')closeModal();if(e.key==='Tab'&&active){const buttons=[...active.querySelectorAll('button:not([disabled]), input:not([hidden]), [tabindex="0"]')].filter(b=>b.offsetParent!==null);if(buttons.length){const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}});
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
setupLocations();

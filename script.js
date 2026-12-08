'use strict';const $=id=>document.getElementById(id),scene=$('scene');let phase='ready',enabled=false,ctx,toastTimer,modalFocus=null;
const locations = [
  {
    chapter: '06',
    photoId: 0,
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
    photoId: 1,
    mapButton: 'mapNext',
    mapLabel: 'Fifth Avenue',
    photoLabel: 'Fifth Avenue',
    title: 'Christmas on Fifth Avenue',
    angleName: 'main window',
    label: 'Snowy Fifth Avenue toy-store window',
    frames: ['fifth-avenue-storefront.png', 'fifth-avenue-developing.png'],
    sceneAlt: 'Kevin aiming his camera at a miniature Christmas train in a Fifth Avenue window',
    photo: 'fifth-avenue-polaroid.png',
    photoAlt: 'A red model train on a snowy stone bridge above miniature ice skaters',
    photoTitle: 'The little Christmas express',
    caption: 'A whole city in one window.',
    extraPhotos: [
      {
        photoId: 6,
        angleName: 'side window',
        label: 'Wind-up drummer in the Fifth Avenue toy-store side window',
        frames: ['fifth-avenue-side-window.png', 'fifth-avenue-side-developing.png'],
        sceneAlt: 'Kevin aims his camera at a wind-up drummer in the toy-store side window',
        photo: 'fifth-avenue-drummer-polaroid.png',
        photoAlt: 'A red and blue toy drummer with a brass wind-up key and shoppers reflected in the glass',
        photoTitle: 'The little drummer',
        caption: 'I could see the whole street in the glass.',
      },
    ],
  },
  {
    chapter: '08',
    photoId: 2,
    mapButton: 'mapRink',
    photoLabel: 'Rockefeller Center',
    mapLabel: 'Rockefeller Center',
    title: 'Christmas on Ice',
    angleName: 'wide rink',
    label: 'Rockefeller Center ice rink at Christmas',
    frames: ['rockefeller-rink.png', 'rockefeller-developing.png'],
    sceneAlt: 'Kevin aims his camera at a red-scarf skater beneath the Rockefeller Center Christmas tree',
    photo: 'rockefeller-polaroid.png',
    photoAlt: 'A red-scarf skater gliding on the rink in front of the golden fountain and Christmas tree',
    photoTitle: 'Christmas on Ice',
    caption: 'Her scarf was flying the whole way around.',
    extraPhotos: [
      {
        photoId: 7,
        angleName: 'the ice',
        label: 'Close-up of white figure skates cutting across the Rockefeller Center rink',
        frames: ['rockefeller-skates.png', 'rockefeller-skates-developing.png'],
        sceneAlt: 'Kevin aims his camera at white skates tracing a curve across the ice',
        photo: 'rockefeller-skates-polaroid.png',
        photoAlt: 'White figure skates carve a curve through the red and gold reflections on the ice',
        photoTitle: 'Skate marks on the ice',
        caption: 'You could hear the blade before she went by.',
      },
    ],
  },
  {
    chapter: '09',
    photoId: 3,
    mapButton: 'mapPark',
    mapLabel: 'Central Park',
    photoLabel: 'Central Park',
    title: 'Gapstow Bridge',
    angleName: 'the bridge',
    benchView: 8,
    label: 'Snowy Gapstow Bridge in Central Park at dusk',
    frames: ['central-park-bridge.png', 'central-park-developing.png'],
    sceneAlt: 'Kevin photographing four pigeons in flight above Gapstow Bridge',
    photo: 'central-park-polaroid.png',
    photoAlt: 'Four pigeons in a blue dusk sky above the snowy stone bridge and lamplit pond',
    photoTitle: 'A quiet corner of New York',
    caption: 'They all took off at once.',
    extraPhotos: [
      {
        photoId: 8,
        angleName: 'the bench',
        label: 'An empty bench under a lamp in snowy Central Park',
        frames: ['central-park-bench.png', 'central-park-bench-developing.png'],
        sceneAlt: 'Kevin aims his camera at a lamplit bench and footprints in the snow',
        photo: 'central-park-bench-polaroid.png',
        photoAlt: 'A trail of footprints leads to a snow-covered bench beneath an amber park lamp',
        photoTitle: 'Footprints in the snow',
        caption: 'The tracks stopped at the bench.',
      },
      {
        photoId: 10,
        angleName: 'the Pigeon Lady',
        afterDoveGift: true,
        label: 'The Pigeon Lady holding a turtle dove by the Central Park pond',
        frames: ['central-park-pigeon-lady.png', 'central-park-pigeon-lady-developing.png'],
        sceneAlt: 'Kevin raises his camera as the Pigeon Lady holds her turtle dove',
        photo: 'central-park-dove-gift-polaroid.png',
        photoAlt: 'A white turtle dove passes from Kevin’s mitten to the Pigeon Lady’s glove',
        photoTitle: 'A dove for a friend',
        caption: 'She kept one. I kept the other.',
      },
    ],
  },
  {
    chapter: '10',
    photoId: 4,
    mapButton: 'mapPlaza',
    mapLabel: 'the Plaza',
    photoLabel: 'Plaza taxi',
    title: 'Outside the Plaza',
    angleName: 'street',
    label: 'The Plaza Hotel entrance on a snowy December night',
    frames: ['plaza-entrance.png', 'plaza-developing.png'],
    sceneAlt: 'Kevin aims his camera at a departing yellow taxi outside the Plaza Hotel',
    photo: 'plaza-polaroid.png',
    photoAlt: 'A yellow taxi pulling away beneath the Plaza’s Christmas lights, its red taillights reflected in the street',
    photoTitle: 'Taxi lights at the Plaza',
    caption: 'The whole street lit up when the taxi pulled away.',
    extraPhotos: [
      {
        photoId: 5,
        angleName: 'entrance',
        canOrderRoomService: true,
        label: 'The Plaza’s revolving door and snowy red carpet',
        frames: ['plaza-doors.png', 'plaza-doors-developing.png'],
        sceneAlt: 'Kevin aims his camera at the Plaza’s brass revolving door',
        photo: 'plaza-doors-polaroid.png',
        photoAlt: 'Christmas lights glint in the brass and glass above a snowy red carpet',
        photoTitle: 'The Plaza entrance',
        caption: 'The snow was already melting on the red carpet.',
      },
      {
        photoId: 11,
        angleName: 'hotel room',
        afterRoomService: true,
        indoors: true,
        label: 'Inside Kevin’s Plaza suite with the room-service cart',
        frames: ['plaza-room-service.png', 'plaza-room-service-developing.png'],
        sceneAlt: 'Kevin photographs a tower of ice cream and the Talkboy on a silver cart',
        photo: 'plaza-room-service-polaroid.png',
        photoAlt: 'A giant hot-fudge sundae and the Talkboy sit on a silver tray',
        photoTitle: 'Room service, please',
        caption: 'It was even taller than I asked for.',
      },
    ],
  },
  {
    chapter: '11',
    photoId: 9,
    mapButton: 'mapDuncans',
    mapLabel: 'Duncan’s Toy Chest',
    photoLabel: 'turtle-dove',
    title: 'Duncan’s Toy Chest',
    indoors: true,
    label: 'Inside Duncan’s Toy Chest at the checkout counter',
    frames: ['duncans-toy-chest.png', 'duncans-toy-chest-developing.png'],
    sceneAlt: 'Kevin photographs Mr. Duncan presenting two ceramic turtle-dove ornaments',
    photo: 'duncans-turtle-doves-polaroid.png',
    photoAlt: 'Mr. Duncan offers two white ceramic turtle doves in a velvet box',
    photoTitle: 'One to keep, one to give',
    caption: 'I knew who I wanted to give the other one to.',
  },
  {
    chapter: '12',
    photoId: 12,
    mapButton: 'mapBrownstone',
    mapLabel: 'the Brownstone Roof',
    photoLabel: 'rooftop',
    title: 'Lights Across the Rooftops',
    label: 'Snowy brownstone roof overlooking the children’s hospital',
    frames: ['brownstone-rooftop.png', 'brownstone-rooftop-developing.png'],
    readyHint: 'Select the hospital or Take photo to photograph the Christmas lights.',
    sceneAlt: 'Kevin’s first-person view of nearby colored Christmas bulbs and the distant children’s hospital, with bricks resting in the snow',
    photo: 'brownstone-hospital-polaroid.png',
    photoAlt: 'The children’s hospital aglow at Christmas beyond a row of snow-covered rooftops',
    photoTitle: 'Lights across the rooftops',
    caption: 'You could see their Christmas lights from blocks away.',
  },
  {
    chapter: '13',
    photoId: 13,
    mapButton: 'mapHospital',
    mapLabel: 'the Children’s Hospital',
    photoLabel: 'Christmas delivery',
    title: 'Christmas Delivery',
    label: 'Children’s hospital entrance with a Christmas toy delivery',
    frames: ['childrens-hospital-delivery.png', 'childrens-hospital-developing.png'],
    sceneAlt: 'Kevin aims his camera at Duncan’s cart of wrapped gifts outside the children’s hospital',
    photo: 'childrens-hospital-polaroid.png',
    photoAlt: 'A teddy bear peeks out from Duncan’s gift cart under the hospital’s Christmas lights',
    photoTitle: 'Christmas delivery',
    caption: 'Now I knew where Mr. Duncan’s toys were going.',
  },
  {
    chapter: '14',
    photoId: 14,
    mapButton: 'mapLimo',
    mapLabel: 'the Limo Tour',
    title: 'Times Square by Limo',
    indoors: true,
    angleName: 'Times Square',
    label: 'Inside Kevin’s limousine as it passes through Times Square',
    frames: ['limo-times-square.png', 'limo-times-square-developing.png'],
    sceneAlt: 'Kevin photographs a snowy Times Square marquee through the limo window beside his pizza and Talkboy',
    photo: 'limo-times-square-polaroid.png',
    photoAlt: 'A cab passes a lit theater marquee beyond the limo window',
    photoTitle: 'Times Square by limo',
    caption: 'I got the cab, the lights, and a little of the window.',
    extraPhotos: [
      {
        photoId: 15,
        angleName: 'the bakery',
        indoors: true,
        label: 'Inside the limo passing the Christmas Bakery and Santa’s red kettle',
        frames: ['limo-christmas-bakery.png', 'limo-bakery-developing.png'],
        sceneAlt: 'Kevin frames Santa and a shopper dropping a coin into the red kettle',
        photo: 'limo-bakery-polaroid.png',
        photoAlt: 'A coin falls toward the red kettle as Santa rings his bell outside the Christmas Bakery',
        photoTitle: 'The bell outside the bakery',
        caption: 'I caught the coin before it dropped.',
      },
      {
        photoId: 16,
        angleName: 'the Flatiron',
        indoors: true,
        label: 'Inside the limo passing the Flatiron Building on Broadway',
        frames: ['limo-flatiron.png', 'limo-flatiron-developing.png'],
        sceneAlt: 'Kevin photographs the Flatiron through the limo window, with colored lights and a vintage movie poster along Broadway',
        photo: 'limo-flatiron-polaroid.png',
        photoAlt: 'The Flatiron Building on a snowy Broadway night, framed by colored bulbs and a vintage movie poster',
        photoTitle: 'Broadway lights at the Flatiron',
        caption: 'I knew that movie poster looked familiar.',
      },
    ],
  },
];

const images = 'assets/images/';
const savedPhotos = new Set();
const sceneFrames = [...scene.querySelectorAll('.frame')];
let locationIndex = 0;
let currentPhoto = locations[0];
const viewsAt = location => [location, ...(location.extraPhotos || [])];
const albumPhotos = new Map(locations.flatMap(viewsAt).map(photo => [photo.photoId, photo]));
const storageKey = photoId => 'lost-developed-photo-' + String(photoId + 1).padStart(2, '0');
for (const photoId of albumPhotos.keys()) {
  try {
    if (localStorage.getItem(storageKey(photoId)) === 'yes') savedPhotos.add(photoId);
  } catch {}
}

function canVisit(index) {
  return index === 0 || savedPhotos.has(locations[index - 1].photoId) || savedPhotos.has(locations[index].photoId);
}

function updateAlbum() {
  const count = savedPhotos.size;
  $('count').textContent = count + '/' + albumPhotos.size;
  $('albumdesc').textContent = count + ' of ' + albumPhotos.size + ' photographs discovered.';
  for (const photoId of albumPhotos.keys()) {
    const saved = savedPhotos.has(photoId);
    $('albumPhoto' + photoId).hidden = !saved;
    $('albumEmpty' + photoId).hidden = saved;
  }
  for (const [index, location] of locations.entries()) {
    $(location.mapButton).disabled = !canVisit(index);
  }
  const lockedIndex = locations.findIndex((_, index) => !canVisit(index));
  $('mapHint').textContent = lockedIndex < 0
    ? 'Choose a stop to revisit it.'
    : 'Develop the ' + locations[lockedIndex - 1].photoLabel + ' photo to unlock ' + locations[lockedIndex].mapLabel + '.';
}

const bakeryPhotoId = 15;
const hospitalPhotoId = 13;
const gingerbreadKey = 'lost-developed-gingerbread-tin';
let gingerbread = null;
try { gingerbread = localStorage.getItem(gingerbreadKey); } catch {}

function canEnterBakery() {
  return currentPhoto.photoId === bakeryPhotoId && savedPhotos.has(bakeryPhotoId)
    && !gingerbread && phase !== 'developing';
}

function canDeliverTin() {
  return currentPhoto.photoId === hospitalPhotoId && gingerbread === 'carried' && phase !== 'developing';
}

function saveGingerbread(state) {
  gingerbread = state;
  try { localStorage.setItem(gingerbreadKey, state); } catch {}
  updateBackpack();
}

function takeTin() {
  if (!canEnterBakery() || $('bakeryModal').hidden) return;
  saveGingerbread('carried');
  closeModal();
  $('backpack').focus();
  $('hint').textContent = 'Take the tin to the gift-cart volunteers at the Children’s Hospital.';
  toast('Gingerbread tin added to your backpack');
}

function deliverTin() {
  if (!canDeliverTin()) return;
  const moveFocus = document.activeElement === $('deliverTin');
  saveGingerbread('delivered');
  if (moveFocus) $('backpack').focus();
  $('hint').textContent = 'The gift-cart volunteers thank you for the gingerbread.';
  toast('Gingerbread delivered to the hospital volunteers');
}

const turtleDovePhotoId = 9;
const doveSaveKey = 'lost-developed-turtle-doves';
const doveGiftKey = 'lost-developed-turtle-dove-given';
let hasTurtleDoves = false;
let doveGiven = false;
try {
  doveGiven = localStorage.getItem(doveGiftKey) === 'yes';
  hasTurtleDoves = doveGiven || localStorage.getItem(doveSaveKey) === 'yes';
} catch {}

function canGiveDove() {
  return currentPhoto.photoId === locations[locationIndex].benchView
    && hasTurtleDoves && !doveGiven && phase !== 'developing';
}

function giveDove() {
  if (!canGiveDove()) return;
  const moveFocus = document.activeElement === $('giveDove');
  doveGiven = true;
  try { localStorage.setItem(doveGiftKey, 'yes'); } catch {}
  setPhotoView(albumPhotos.get(10));
  if (moveFocus) $('camera').focus();
  $('hint').textContent = 'She has one dove and you have the other. Take a photo to remember it.';
  toast('You gave one turtle dove to the Pigeon Lady');
}

function canTakeDoves() {
  return locations[locationIndex].photoId === turtleDovePhotoId
    && savedPhotos.has(turtleDovePhotoId) && !hasTurtleDoves && phase !== 'developing';
}

function updateBackpack() {
  $('takeDoves').hidden = !canTakeDoves();
  $('giveDove').hidden = !canGiveDove();
  $('backpackPair').hidden = doveGiven;
  $('backpackSingle').hidden = !doveGiven;
  $('doveCount').textContent = doveGiven ? 'One turtle dove' : 'Two turtle doves';
  $('doveNote').textContent = doveGiven ? 'Its twin is with the Pigeon Lady.' : 'One to keep, one to give.';
  $('enterBakery').hidden = !canEnterBakery();
  $('deliverTin').hidden = !canDeliverTin();
  $('backpackTin').hidden = gingerbread !== 'carried';
  $('backpackEmpty').hidden = hasTurtleDoves || gingerbread === 'carried';
  $('backpackDoves').hidden = !hasTurtleDoves;
}

function takeDoves() {
  if (!canTakeDoves()) return;
  const moveFocus = document.activeElement === $('takeDoves');
  hasTurtleDoves = true;
  try { localStorage.setItem(doveSaveKey, 'yes'); } catch {}
  updateBackpack();
  if (moveFocus) $('backpack').focus();
  $('hint').textContent = 'The turtle doves are in your backpack. Look for the Pigeon Lady by the bench in Central Park.';
  toast('Two turtle doves added to your backpack');
}

const roomServicePhotoId = 11;
const roomServiceKey = 'lost-developed-room-service';
let roomServiceDelivered = false;
let roomServicePending = false;
let roomServiceTimer;
try { roomServiceDelivered = localStorage.getItem(roomServiceKey) === 'yes'; } catch {}

function updateRoomService() {
  const canOrder = currentPhoto.canOrderRoomService && !roomServiceDelivered && !roomServicePending;
  $('orderRoomService').hidden = !canOrder || phase === 'developing';
}

function finishRoomService() {
  if (!roomServicePending) return;
  clearTimeout(roomServiceTimer);
  roomServicePending = false;
  roomServiceRecording.pause();
  roomServiceDelivered = true;
  try { localStorage.setItem(roomServiceKey, 'yes'); } catch {}
  if (!$('roomServiceModal').hidden) closeModal();
  if (currentPhoto.canOrderRoomService && phase !== 'developing'
      && !document.querySelector('.modal:not([hidden])')) {
    setPhotoView(albumPhotos.get(roomServicePhotoId));
    $('hint').textContent = 'Room service has arrived. Take a photo of the sundae.';
    $('camera').focus();
  } else {
    updateAngleButton();
    updateRoomService();
    updateMix();
  }
  toast('Room service has arrived');
}

function orderRoomService() {
  if (!currentPhoto.canOrderRoomService || roomServiceDelivered
      || roomServicePending || phase === 'developing') return;
  roomServicePending = true;
  updateRoomService();
  updateMix();
  clickSound('play');
  showModal('roomServiceModal');
  roomServiceTimer = setTimeout(finishRoomService, enabled && levels.effects ? 12000 : 4000);
  if (enabled && levels.effects) {
    roomServiceRecording.currentTime = 0;
    roomServiceRecording.play().catch(() => {
      if (!roomServicePending) return;
      clearTimeout(roomServiceTimer);
      roomServiceTimer = setTimeout(finishRoomService, 4000);
    });
  }
}

let albumReturn = null;

function showPhoto(photoId, returnToAlbum = false) {
  const photo = albumPhotos.get(photoId);
  albumReturn = returnToAlbum ? $('albumInspect' + photoId) : null;
  $('phototitle').textContent = photo.photoTitle;
  $('photoImage').src = images + photo.photo;
  $('photoImage').alt = photo.photoAlt;
  $('photoCaption').textContent = photo.caption;
  showModal('photoModal');
}

function changeLocation(index) {
  if (phase === 'developing' || !canVisit(index)) return;
  closeModal();
  if (index === locationIndex) return;
  locationIndex = index;
  const location = locations[index];
  scene.dataset.location = String(index);
  $('chapterNumber').textContent = 'New York City · Chapter ' + location.chapter;
  $('chapterName').textContent = location.title;
  setPhotoView(location);
  preloadLocation(index + 1);
}

function nextPhotoView() {
  const views = viewsAt(locations[locationIndex]).filter(photo =>
    (!photo.afterDoveGift || doveGiven) && (!photo.afterRoomService || roomServiceDelivered));
  return views[(views.indexOf(currentPhoto) + 1) % views.length];
}

function setPhotoView(photo) {
  currentPhoto = photo;
  scene.classList.toggle('indoors', Boolean(photo.indoors));
  scene.dataset.photo = String(photo.photoId);
  scene.setAttribute('aria-label', photo.label);
  for (const [frameIndex, frame] of sceneFrames.entries()) {
    const filename = photo.frames[frameIndex];
    if (filename) frame.src = images + filename;
    frame.hidden = !filename;
  }
  sceneFrames[0].alt = photo.sceneAlt;
  const hasPrint = !photo.frames[2];
  scene.classList.toggle('has-print', hasPrint);
  if (hasPrint) $('scenePrint').src = images + photo.photo;
  updateAngleButton();
  resetCamera();
  updateMix();
}

function updateAngleButton() {
  const alternate = nextPhotoView();
  $('angle').hidden = alternate === currentPhoto;
  if (alternate !== currentPhoto) $('angle').textContent = 'View ' + alternate.angleName;
}

let developmentFrame;
let ejectTimer;

function guideFirstTrip() {
  const firstTrip = locationIndex === 0 && savedPhotos.has(0)
    && !savedPhotos.has(1) && phase !== 'developing';
  $('map').classList.toggle('map-next-step', firstTrip);
  if (firstTrip) $('hint').textContent = 'Open Map and select Fifth Avenue to keep exploring.';
}

function resetCamera() {
  const saved = savedPhotos.has(currentPhoto.photoId);
  phase = saved ? 'stowed' : 'ready';
  scene.classList.remove('inspecting');
  scene.style.setProperty('--develop', '0');
  $('camera').disabled = false;
  $('angle').disabled = false;
  $('camera').querySelector('span').textContent = 'Take photo';
  $('camera').classList.toggle('primary', !saved);
  $('view').disabled = !saved;
  $('view').classList.toggle('primary', saved);
  $('view').querySelector('span').textContent = 'Inspect';
  $('hotspot').disabled = false;
  $('hotspot').setAttribute('aria-label', saved ? 'Bring out photograph' : 'Take photograph');
  $('hint').textContent = saved ? 'Select Inspect to bring out your photograph.'
    : (currentPhoto.readyHint || 'Select the camera to take a photograph.');
  $('status').textContent = saved ? 'PHOTO STOWED' : 'READY';
  updateBackpack();
  updateRoomService();
  if (canGiveDove()) $('hint').textContent = 'The Pigeon Lady is nearby. You have a dove for her.';
  guideFirstTrip();
}

function showDevelopedPhoto() {
  phase = 'done';
  scene.classList.add('inspecting');
  scene.style.setProperty('--develop', '1');
  $('status').textContent = 'PHOTO COLLECTED';
  $('camera').disabled = false;
  $('camera').classList.remove('primary');
  $('camera').querySelector('span').textContent = 'Lower photo';
  $('view').disabled = false;
  $('view').classList.add('primary');
  $('view').querySelector('span').textContent = 'Stow photo';
  $('hotspot').disabled = false;
  $('map').disabled = false;
  $('angle').disabled = false;
  $('hotspot').setAttribute('aria-label', 'Inspect photograph');
}

function switchPhotoPosition() {
  if (phase === 'done') {
    resetCamera();
  } else if (phase === 'stowed') {
    showDevelopedPhoto();
    $('hint').textContent = 'Select the photograph to see it up close.';
    guideFirstTrip();
  } else {
    return;
  }
  clickSound('photo');
}

function resetProgress() {
  cancelAnimationFrame(developmentFrame);
  clearTimeout(ejectTimer);
  clearTimeout(roomServiceTimer);
  roomServicePending = false;
  roomServiceRecording.pause();
  endIntro();

  let persisted = true;
  for (const key of [...albumPhotos.keys()].map(storageKey).concat(doveSaveKey, doveGiftKey, roomServiceKey, gingerbreadKey)) {
    try { localStorage.removeItem(key); } catch { persisted = false; }
  }
  savedPhotos.clear();
  hasTurtleDoves = false;
  doveGiven = false;
  roomServiceDelivered = false;
  gingerbread = null;
  albumReturn = null;
  phase = 'ready';
  $('map').disabled = false;
  $('flash').classList.remove('fire');
  $('resetProgressModal').hidden = true;
  if (locationIndex === 0) resetCamera();
  else changeLocation(0);
  updateAlbum();
  showModal('start');
  toast(persisted ? 'Progress reset' : 'Progress reset for this session only');
}

function capture() {
  if (phase === 'developing') return;
  if (phase === 'done') {
    switchPhotoPosition();
    return;
  }
  phase = 'developing';
  guideFirstTrip();
  updateBackpack();
  updateRoomService();
  $('camera').disabled = true;
  $('view').disabled = true;
  $('hotspot').disabled = true;
  $('map').disabled = true;
  $('angle').disabled = true;
  const photoId = currentPhoto.photoId;
  $('hint').textContent = 'The photograph is developing…';
  $('status').textContent = 'DEVELOPING';
  clickSound('shutter');
  $('flash').classList.remove('fire');
  void $('flash').offsetWidth;
  $('flash').classList.add('fire');
  scene.classList.add('inspecting');
  ejectTimer = setTimeout(() => clickSound('eject'), 350);
  const start = performance.now();
  const duration = 5250;
  function develop(now) {
    const progress = Math.min(1, (now - start) / duration);
    scene.style.setProperty('--develop', String(Math.pow(progress, 1.35)));
    if (progress < 1) {
      developmentFrame = requestAnimationFrame(develop);
      return;
    }
    showDevelopedPhoto();
    const firstCapture = !savedPhotos.has(photoId);
    savedPhotos.add(photoId);
    try { localStorage.setItem(storageKey(photoId), 'yes'); } catch {}
    updateAlbum();
    const nextStop = locations[locationIndex + 1];
    $('hint').textContent = firstCapture && nextStop && photoId === locations[locationIndex].photoId
      ? 'You can now visit ' + nextStop.mapLabel + ' from the map. Select the photograph to see it up close.'
      : 'Your photograph is ready. Select it to see it up close.';
    updateBackpack();
    updateRoomService();
    if (canTakeDoves()) $('hint').textContent = 'Mr. Duncan offers you the two turtle doves.';
    if (canEnterBakery()) $('hint').textContent = 'You can stop and go inside the bakery.';
    guideFirstTrip();
    toast(firstCapture ? 'Photograph added to your album' : 'Photograph developed');
    clickSound('photo');
  }
  developmentFrame = requestAnimationFrame(develop);
}

function setupLocations() {
  $('camera').onclick = capture;
  $('takeDoves').onclick = takeDoves;
  $('giveDove').onclick = giveDove;
  $('enterBakery').onclick = () => {
    if (canEnterBakery()) showModal('bakeryModal');
  };
  $('takeTin').onclick = takeTin;
  $('deliverTin').onclick = deliverTin;
  $('orderRoomService').onclick = orderRoomService;
  roomServiceRecording.onended = finishRoomService;
  updateRoomService();
  $('backpack').onclick = () => {
    updateBackpack();
    clickSound('zipper');
    showModal('backpackModal');
  };
  updateBackpack();
  $('hotspot').onclick = () => {
    if (phase === 'done') showPhoto(currentPhoto.photoId);
    else if (phase === 'stowed') switchPhotoPosition();
    else capture();
  };
  $('view').onclick = switchPhotoPosition;
  $('angle').onclick = () => {
    if (phase !== 'developing') setPhotoView(nextPhotoView());
  };
  $('album').onclick = () => {
    updateAlbum();
    showModal('albumModal');
  };
  for (const photoId of albumPhotos.keys()) {
    $('albumInspect' + photoId).onclick = () => showPhoto(photoId, true);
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
  resetCamera();
}

function preloadLocation(index) {
  const location = locations[index];
  if (!location) return;
  for (const name of viewsAt(location).flatMap(photo => [...photo.frames, photo.photo])) {
    const image = new Image();
    image.src = images + name;
  }
}

function audio(){if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC()}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}
const audioFolder = 'assets/audio/';
const roomServiceRecording = new Audio(audioFolder + 'room-service-order.wav');
roomServiceRecording.preload = 'auto';
roomServiceRecording.playbackRate = .70;
roomServiceRecording.preservesPitch = false;
const levels = { music: .55, ambience: .55, effects: .70 };
const effects = {
  shutter: ['polaroid-shutter', .65],
  eject: ['polaroid-eject', .60],
  photo: ['photo-handling', .50],
  play: ['talkboy-play', .48],
  rewind: ['talkboy-rewind', .45],
  stop: ['talkboy-stop', .55],
  map: ['map-unfold', .65],
  zipper: ['backpack-zipper', .60],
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
const plaza = makeTrack('plaza-winter-ambience', true);
const toyShop = makeTrack('duncans-toy-chest-ambience', true);
const limo = makeTrack('limo-tour-ambience', true);
const suite = makeTrack('plaza-suite-ambience', true);
const bakery = makeTrack('christmas-bakery-ambience', true);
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
  { track: plaza, name: 'the Plaza ambience', scale: .46, target: 0, pending: false },
  { track: toyShop, name: 'the Duncan’s Toy Chest ambience', scale: .46, target: 0, pending: false },
  null, // Brownstone Roof ambience pending.
  null, // Children’s Hospital ambience pending.
  { track: limo, name: 'the limo cabin ambience', scale: .46, target: 0, pending: false },
];
const suiteBed = { track: suite, name: 'the Plaza suite ambience', scale: .42, target: 0, pending: false };
const bakeryBed = { track: bakery, name: 'the Christmas Bakery ambience', scale: .46, target: 0, pending: false };
const ambienceBeds = [...locationBeds.filter(Boolean), suiteBed, bakeryBed];
const beds = [musicBed, ...ambienceBeds];

function activeAmbienceBed() {
  if (!$('bakeryModal').hidden) return bakeryBed;
  return currentPhoto.afterRoomService ? suiteBed : locationBeds[locationIndex];
}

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
      const preparingAmbience = bed === activeAmbienceBed() && introPlaying && enabled;
      if (!bed.target && !preparingAmbience && !bed.pending && !bed.track.paused) bed.track.pause();
    }
  }
  mixFrame = moving ? requestAnimationFrame(fadeBeds) : 0;
}

function updateMix() {
  const title = !$('start').hidden;
  musicBed.target = enabled && (title || introPlaying) ? levels.music * .42 : 0;
  const locationVolume = enabled && !title && !introPlaying
    ? levels.ambience * (playing || recording || roomServicePending ? .25 : 1)
    : 0;
  const activeBed = activeAmbienceBed();
  for (const bed of ambienceBeds) {
    bed.target = bed === activeBed ? locationVolume * bed.scale : 0;
  }
  for (const bed of beds) if (bed.target) startBed(bed);
  mixTime = performance.now();
  if (!mixFrame) mixFrame = requestAnimationFrame(fadeBeds);
  roomServiceRecording.volume = enabled ? levels.effects * .85 : 0;
  if (!enabled) roomServiceRecording.pause();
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
    const localBed = activeAmbienceBed();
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
  $('resetProgress').onclick = () => showModal('resetProgressModal');
  $('confirmReset').onclick = resetProgress;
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
function closeModal(){const active=document.querySelector('.modal:not([hidden])');if(active?.id==='resetProgressModal'){active.hidden=true;$('audioModal').hidden=false;$('resetProgress').focus();modalFocus=$('audioSettings');return}if(active?.id==='photoModal'&&albumReturn){active.hidden=true;$('albumModal').hidden=false;albumReturn.focus();albumReturn=null;modalFocus=$('album');return}if(active&&active.id==='talkModal'){stopTape(false);if(recording)finishRecording();}if(active)active.hidden=true;updateMix();if(modalFocus&&document.contains(modalFocus))modalFocus.focus();}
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

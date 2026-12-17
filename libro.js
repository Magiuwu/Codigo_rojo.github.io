'use strict';

// La portada ocupa la posición 0. Las imágenes se muestran completas, sin recortes.
const pages = [
  {"title":"Portada","src":"assets/portada.jpg","text":"Código Rojo, de Inés Donate Álvarez."},
  {"title":"Guarda inicial","src":"assets/pagina-01.jpg","text":""},
  {"title":"Guarda inicial","src":"assets/pagina-02.jpg","text":""},
  {"title":"Página en blanco","src":"assets/pagina-03.jpg","text":""},
  {"title":"Portadilla","src":"assets/pagina-04.jpg","text":""},
  {"title":"Página 5","src":"assets/pagina-05.jpg","text":""},
  {"title":"Página 6","src":"assets/pagina-06.jpg","text":""},
  {"title":"Página 7","src":"assets/pagina-07.jpg","text":""},
  {"title":"Página 8","src":"assets/pagina-08.jpg","text":""},
  {"title":"Página 9","src":"assets/pagina-09.jpg","text":""},
  {"title":"Página 10","src":"assets/pagina-10.jpg","text":""},
  {"title":"Página 11","src":"assets/pagina-11.jpg","text":""},
  {"title":"Página 12","src":"assets/pagina-12.jpg","text":""},
  {"title":"Página 13","src":"assets/pagina-13.jpg","text":""},
  {"title":"Página 14","src":"assets/pagina-14.jpg","text":""},
  {"title":"Página 15","src":"assets/pagina-15.jpg","text":""},
  {"title":"Página 16","src":"assets/pagina-16.jpg","text":""},
  {"title":"Página 17","src":"assets/pagina-17.jpg","text":""},
  {"title":"Página 18","src":"assets/pagina-18.jpg","text":""},
  {"title":"Página 19","src":"assets/pagina-19.jpg","text":""},
  {"title":"Página 20","src":"assets/pagina-20.jpg","text":""},
  {"title":"Página 21","src":"assets/pagina-21.jpg","text":""},
  {"title":"Página 22","src":"assets/pagina-22.jpg","text":""},
  {"title":"Página 23","src":"assets/pagina-23.jpg","text":""},
  {"title":"Página 24","src":"assets/pagina-24.jpg","text":""},
  {"title":"Página 25","src":"assets/pagina-25.jpg","text":""},
  {"title":"Página 26","src":"assets/pagina-26.jpg","text":""},
  {"title":"Página 27","src":"assets/pagina-27.jpg","text":""},
  {"title":"Página 28","src":"assets/pagina-28.jpg","text":""},
  {"title":"Página 29","src":"assets/pagina-29.jpg","text":""},
  {"title":"Página 30","src":"assets/pagina-30.jpg","text":""},
  {"title":"Página 31","src":"assets/pagina-31.jpg","text":""},
  {"title":"Página 32","src":"assets/pagina-32.jpg","text":""},
  {"title":"Página en blanco","src":"assets/pagina-33.jpg","text":""},
  {"title":"Dedicatoria","src":"assets/pagina-34.jpg","text":""},
  {"title":"Guarda final","src":"assets/pagina-35.jpg","text":""},
  {"title":"Guarda final","src":"assets/pagina-36.jpg","text":""},
  {"title":"Contraportada","src":"assets/contraportada.jpg","text":"Sinopsis del cuento."}
];
const $ = id => document.getElementById(id);

const cover = $('cover');
const layers = $('layers');
const turn = $('turn');
const nav = document.querySelector('.navigation');
// En la vista integrada, la barra del chat ocupa la franja inferior.
if (window.self !== window.top) {
  document.body.classList.add('integrado');
  document.querySelector('header').append(nav);
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0, busy = false, sound = true, context, rustle, fallbackFull = false;
function element(className) {
  const node = document.createElement('div');
  node.className = className;
  return node;
}
function icon(button, name, title) {
  button.querySelector('use').setAttribute('href', '#i-' + name);
  button.title = title;
  button.setAttribute('aria-label', title);
}

// Un roce breve de papel, sin pistas externas ni música de fondo.
let pageAudio;
function playPage(cover = true) {
  if (!sound) return;
  if (!cover) {
    if (!pageAudio) { pageAudio = new window.Audio('assets/pasar-hoja.mp3'); pageAudio.preload = 'auto'; pageAudio.volume = .72; }
    pageAudio.currentTime = 0;
    pageAudio.play().catch(()=>{});
    return;
  }
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!context) {
      context = new Audio();
      rustle = context.createBuffer(1, Math.round(context.sampleRate * .54), context.sampleRate);
      const data = rustle.getChannelData(0);
      for (let i=0; i<data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (context.state === 'suspended') context.resume().catch(()=>{});
    const t = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = rustle;
    source.playbackRate.value = .96 + Math.random() * .11;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .63;
    filter.frequency.setValueAtTime(1900, t);
    filter.frequency.exponentialRampToValueAtTime(430, t + .34);
    filter.frequency.exponentialRampToValueAtTime(940, t + .48);
    const out = context.createGain();
    out.gain.setValueAtTime(0,t);
    for(const [delta, level] of [[.055,.046],[.125,.018],[.19,.078],[.32,.03],[.36,.006],[.405,.056],[.495,0]])
      out.gain.linearRampToValueAtTime(level, t + delta);
    source.connect(filter).connect(out).connect(context.destination);
    source.start(t);
  } catch { /* La lectura funciona también sin audio. */ }
}

// Cada pliego conserva exactamente sus dos caras originales: izquierda impar, derecha par.
const back = $('back');
const book = $('book');
const scarfHit = $('scarfHit');
let scarfTimer;
scarfHit.addEventListener('click',()=>{
  clearTimeout(scarfTimer);
  book.classList.remove('scarf-tapped');
  void book.offsetWidth;
  book.classList.add('scarf-tapped');
  scarfTimer = setTimeout(()=>book.classList.remove('scarf-tapped'),1350);
});
const interiorCount = pages.length - 2;
const last = Math.ceil(interiorCount / 2) + 1;
const isClosed = n => n === 0 || n === last;
const spreadOf = page => page === 0 ? 0 : page === pages.length-1 ? last : Math.ceil(page / 2);
function face(page, side) {
  const node = element('leaf ' + side + ' illustration');
  const img = new Image();
  img.alt = '';
  img.draggable = false;
  img.src = pages[page].src;
  node.append(img);
  if (page === 32) {
    const gift = element('scarf-gift');
    const cloth = new Image();
    cloth.src = 'assets/panuelo-regalo.png';
    cloth.alt = '';
    cloth.draggable = false;
    gift.append(cloth);
    node.append(gift);
  }
  return node;
}
const backCover = element('leaf cover real-cover');
const backImage = new Image();
backImage.src = pages[pages.length-1].src;
backImage.alt = '';
backImage.draggable = false;
backCover.append(backImage);
function makeSpread(n) {
  if (n === 0) return {right:cover};
  if (n === last) return {left:backCover};
  const leftPage = 2*n - 1;
  const rightPage = 2*n;
  return {left:face(leftPage,'verso'), right:face(Math.min(interiorCount,rightPage),'recto')};
}
let visible = makeSpread(0);
function syncControls() {
  const opened = !isClosed(current);
  const onBack = current === last;
  document.body.classList.toggle('reading',opened);
  document.body.classList.toggle('back-cover',onBack);
  $('start').hidden = current !== 0;
  nav.hidden = current === 0;
  back.hidden = !opened;
  scarfHit.hidden = current !== spreadOf(32);
  const first = 2*current - 1;
  const second = Math.min(interiorCount,2*current);
  $('counter').textContent = onBack ? 'Contraportada' : (opened ? first + (first!==second ? '–'+second : '') + ' / ' + interiorCount : 'Portada');
  $('description').textContent = (onBack ? [pages[pages.length-1]] : opened ? pages.slice(first,second+1) : [pages[0]])
    .map(p=>p.title+(p.text ? '. '+p.text : '')).join(' ');
  const nextText = onBack ? 'Volver a la portada' : current === last-1 ? 'Cerrar el libro' : 'Pasar página';
  const prevText = current === 1 ? 'Volver a la portada' : onBack ? 'Abrir por el final' : 'Página anterior';
  turn.setAttribute('aria-label',current === 0 ? 'Abrir Código Rojo' : nextText);
  back.setAttribute('aria-label',prevText);
  icon($('next'),onBack ? 'restart' : 'next',nextText);
  $('prev').setAttribute('aria-label',prevText);
  $('prev').title = prevText;
  Array.from($('thumbs').children).forEach((item,i)=>{
    if (spreadOf(i) === current) item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  });
}
async function flip(before, after, forward) {
  // La página derecha anterior y la nueva izquierda son las dos caras de la misma hoja.
  const earlier = forward ? before : after;
  const later = forward ? after : before;
  const opening = !earlier.left;
  const closing = !later.right;
  const animations = [];
  const overlays = [];
  const sheet = element('turning');
  const options = {duration:opening||closing?860:760, direction:forward?'normal':'reverse',
    fill:'both',easing:'cubic-bezier(.36,.08,.28,.98)'};
  const move = (node,keyframes)=>{
    const animation=node.animate(keyframes,options);
    animations.push(animation);
    return animation;
  };
  const lighting = (node,name,levels)=>{
    const shade=element(name);
    node.append(shade);
    overlays.push(shade);
    move(shade,levels.map(opacity=>({opacity})));
  };
  try {
    if (opening) {
      // Mantener la cubierta centrada antes de desplegar el libro completo.
      document.body.classList.remove('reading');
      const closed = book.getBoundingClientRect();
      document.body.classList.add('reading');
      const spread = book.getBoundingClientRect();
      const scale = 2 * closed.width / spread.width;
      const dy = closed.top + closed.height/2 - spread.top - spread.height/2;
      move(book,[
        {transform:'translate(' + (-closed.width/2) + 'px,' + dy + 'px) scale(' + scale + ')'},
        {transform:'translate(0,0) scale(1)'}
      ]);
      move($('leftStack'),[
        {transform:'scaleX(0)',opacity:0},
        {transform:'scaleX(0)',opacity:0,offset:.5},
        {transform:'scaleX(.68)',opacity:.3,offset:.76},
        {transform:'scaleX(1)',opacity:1}
      ]);
    }
    if (closing) {
      document.body.classList.remove('reading');
      const closed = book.getBoundingClientRect();
      document.body.classList.add('reading');
      const spread = book.getBoundingClientRect();
      const scale = 2 * closed.width / spread.width;
      const dy = closed.top + closed.height/2 - spread.top - spread.height/2;
      move(book,[{transform:'translate(0,0) scale(1)'},{transform:'translate(' + (closed.width/2) + 'px,' + dy + 'px) scale(' + scale + ')'}]);
      backCover.classList.add('verso');
    }
    sheet.append(earlier.right,later.left);
    layers.replaceChildren(...(opening?[]:[earlier.left]),...(closing?[]:[later.right]),sheet);
    if (later.right) lighting(later.right,'veil',[.95,.58,.04,0,0]);
    if (earlier.left) lighting(earlier.left,'veil',[0,0,.03,.43,.75]);
    lighting(earlier.right,'gloss',[0,.12,.58,.15,0]);
    lighting(later.left,'gloss',[0,.12,.55,.13,0]);
    const animation=move(sheet,[
      {transform:'rotateY(0deg) skewY(0deg)'},
      {transform:'rotateY(-45deg) skewY(-1deg)',offset:.26},
      {transform:'rotateY(-90deg) skewY(-1.3deg)',offset:.5},
      {transform:'rotateY(-138deg) skewY(-.65deg)',offset:.74},
      {transform:'rotateY(-180deg) skewY(0deg)'}
    ]);
    await animation.finished;
  } finally {
    animations.forEach(a=>a.cancel());
    overlays.forEach(n=>n.remove());
    if (closing) backCover.classList.remove('verso');
  }
}
async function show(index) {
  if (busy || index === current || index > last || index < 0) return;
  busy = true;
  scarfHit.hidden = true;
  clearTimeout(scarfTimer);
  book.classList.remove('scarf-tapped');
  const dest = makeSpread(index);
  const fixFocus = $('start') === document.activeElement ||
    (index === 0 && (nav.contains(document.activeElement) || document.activeElement===back));
  playPage(isClosed(current) || isClosed(index));
  try {
    await Promise.all(Object.values(dest).map(side=>{
      const img = side.querySelector('img');
      if (img.decode) return img.decode().catch(()=>{});
    }));
    $('start').hidden = true;
    if (!reduce.matches && book.animate && !(isClosed(current) && isClosed(index))) await flip(visible,dest,index>current);
  } finally {
    current=index;
    visible=dest;
    layers.replaceChildren(...Object.values(dest));
    syncControls();
    if (fixFocus) turn.focus({preventScroll:true});
    busy=false;
  }
}
const advance = () => show(current===last ? 0 : current+1);
const previous = () => show(current-1);
$('start').addEventListener('click',advance);
$('next').addEventListener('click',advance);
$('prev').addEventListener('click',previous);
$('sound').addEventListener('click',()=>{
  sound = !sound;
  if (!sound && pageAudio) pageAudio.pause();
  $('sound').querySelector('use').setAttribute('href',sound?'#i-sound':'#i-muted');
  $('sound').title = sound ? 'Silenciar páginas' : 'Activar sonido de las páginas';
  $('sound').setAttribute('aria-pressed',String(sound));
  if(sound) playPage();
});

let startPoint = null, suppressClick = false;
for (const zone of [turn,back]) {
  zone.addEventListener('pointerdown', e=>{
    if(!e.isPrimary || e.button !== 0) { startPoint=null; return; }
    suppressClick=false;
    startPoint={x:e.clientX,y:e.clientY,id:e.pointerId};
    zone.setPointerCapture?.(e.pointerId);
  });
  zone.addEventListener('pointercancel',()=>{ startPoint=null; });
  zone.addEventListener('pointerup',e=>{
    if(!startPoint || startPoint.id!==e.pointerId) return;
    const dx = e.clientX - startPoint.x;
    const dy = e.clientY - startPoint.y;
    startPoint=null;
    if(Math.abs(dx) > 33 && Math.abs(dx) > Math.abs(dy)*1.25){
      suppressClick=true;
      dx<0 ? advance() : previous();
    }
  });
  zone.addEventListener('click',e=>{
    if(suppressClick && e.detail){ suppressClick=false; return; }
    zone === back ? previous() : advance();
  });
}

pages.forEach(({title,src},index)=>{
  const item = document.createElement('button');
  item.className = 'thumb';
  const img = new Image();
  img.loading = index<=2 ? 'eager':'lazy';
  img.alt='';
  img.src=src;
  item.append(img, document.createTextNode(title));
  item.addEventListener('click',()=>{
    $('index').close();
    show(spreadOf(index));
  });
  $('thumbs').append(item);
});
$('pages').onclick=()=>$('index').showModal();
$('about').onclick=()=>$('info').showModal();
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) dialog.close();
  });
});

function updateFull() {
  const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement || fallbackFull);
  document.body.classList.toggle('cinema',active);
  icon($('fullscreen'),active?'shrink':'expand',active?'Salir de pantalla completa':'Pantalla completa');
}
async function fullscreen(){
  const root = document.documentElement;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else if (fallbackFull) fallbackFull=false;
    else if(root.requestFullscreen || root.webkitRequestFullscreen){
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    } else fallbackFull=true;
  } catch { fallbackFull=!fallbackFull; }
  updateFull();
}
$('fullscreen').onclick=fullscreen;
document.addEventListener('fullscreenchange',updateFull);
document.addEventListener('webkitfullscreenchange',updateFull);
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if(e.key==='ArrowRight' || e.key==='PageDown') advance();
  else if(e.key==='ArrowLeft' || e.key==='PageUp') previous();
  else if(e.key==='Home') show(0);
  else if(e.key==='End') show(last);
  else if(e.key==='Escape' && fallbackFull) fullscreen();
  else if(e.key===' ' && e.target===document.body) advance();
  else return;
  e.preventDefault();
});
syncControls();



// Bloquear la lectura en vertical sin modificar la orientación del sistema.
const rotationQuery = matchMedia('(orientation: portrait) and (max-width: 900px) and (any-pointer: coarse), (orientation: portrait) and (max-width: 700px) and (hover: none)');
const rotationGate = $('rotateGate');
function syncRotationGate() {
  if (rotationQuery.matches) {
    if (!rotationGate.open && typeof rotationGate.showModal === 'function') {
      try { rotationGate.showModal(); } catch { rotationGate.setAttribute('open',''); }
    }
  } else if (rotationGate.open) {
    if (typeof rotationGate.close === 'function') rotationGate.close();
    else rotationGate.removeAttribute('open');
  }
}
rotationGate.addEventListener('cancel',e=>e.preventDefault());
if (rotationQuery.addEventListener) rotationQuery.addEventListener('change',syncRotationGate);
else if (rotationQuery.addListener) rotationQuery.addListener(syncRotationGate);
syncRotationGate();

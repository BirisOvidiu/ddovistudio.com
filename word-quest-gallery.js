(() => {
  'use strict';
  const gallery = document.getElementById('wq-gallery');
  const player = document.getElementById('wq-player');
  const play = document.getElementById('wq-play');
  if (player && play) {
    play.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/4nlwluQ7oRk?autoplay=1&rel=0&playsinline=1';
      iframe.title = 'Word Quest 2.0 – Official Gameplay Trailer';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      player.replaceChildren(iframe);
      iframe.focus();
    }, { once: true });
  }
  if (!gallery) return;
  const cards = [...gallery.querySelectorAll('a[data-screen]')];
  const langs = { en:'English', ro:'Română', fr:'Français', 'pt-BR':'Português (Brasil)' };
  const labels = {
    en:['Choose your language','Home','Classic','Puzzle','Secret Link','Living Alphabet','Word Cascade','Quick Play','Word Files'],
    ro:['Alege limba','Acasă','Clasic','Puzzle','Legătura secretă','Alfabetul viu','Cascada cuvintelor','Joc rapid','Dosare'],
    fr:['Choisir la langue','Accueil','Classique','Puzzle','Lien secret','Alphabet vivant','Cascade de mots','Jeu rapide','Dossiers'],
    'pt-BR':['Escolha o idioma','Início','Clássico','Puzzle','Ligação secreta','Alfabeto vivo','Cascata de palavras','Jogo rápido','Dossiês']
  };
  let lang = 'en', index = 0, previousFocus;
  const dialog = document.getElementById('wq-lightbox');
  const dialogImage = document.getElementById('wq-lightbox-image');
  const title = document.getElementById('wq-lightbox-title');
  const count = document.getElementById('wq-lightbox-count');
  const supported = dialog && typeof dialog.showModal === 'function';
  const buttons = [...document.querySelectorAll('[data-lang]')];
  const path = (language, screen) => 'assets/word-quest/' + language + '/' + screen + '.webp';
  function refresh() {
    cards.forEach((card, i) => {
      const url = path(lang, card.dataset.screen);
      card.href = url;
      const img = card.querySelector('img');
      img.src = url;
      img.alt = labels[lang][i] + ' — Word Quest 2.0 · ' + langs[lang];
      card.setAttribute('aria-label','Enlarge ' + labels[lang][i] + ' screenshot ('+langs[lang]+')');
      const heading = card.parentElement.querySelector('h3');
      heading.textContent = labels[lang][i];
    });
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
    document.getElementById('wq-gallery-status').textContent = cards.length+' screenshots · '+langs[lang];
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    if (!Object.hasOwn(langs,b.dataset.lang) || lang === b.dataset.lang) return;
    lang = b.dataset.lang;
    refresh();
  }));
  function renderDialog() {
    const card = cards[index];
    dialogImage.src = card.href;
    dialogImage.alt = card.querySelector('img').alt;
    title.textContent = labels[lang][index]+' · '+langs[lang];
    count.textContent = (index+1)+' / '+cards.length;
  }
  function show(i) {
    if (!supported || i<0) return false;
    index=i;
    previousFocus=document.activeElement;
    renderDialog();
    dialog.showModal();
    dialog.querySelector('.wq-lightbox-close').focus();
    return true;
  }
  cards.forEach((card,i) => card.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !show(i)) return;
    e.preventDefault();
  }));
  if (supported) {
    function step(n){index=(index+n+cards.length)%cards.length;renderDialog()}
    dialog.querySelector('.wq-lightbox-close').addEventListener('click',()=>dialog.close());
    dialog.querySelector('.wq-lightbox-prev').addEventListener('click',()=>step(-1));
    dialog.querySelector('.wq-lightbox-next').addEventListener('click',()=>step(1));
    dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>{if(previousFocus instanceof HTMLElement) previousFocus.focus()});
    document.querySelectorAll('[data-wq-hero]').forEach(a=>a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      const i=cards.findIndex(c=>c.dataset.screen===a.dataset.wqHero);
      if(lang!=='en'){lang='en';refresh()}
      if(show(i))e.preventDefault();
    }));
  }
  document.querySelectorAll('[data-wq-mode]').forEach(a=>a.addEventListener('click',e=>{
    const card=cards.find(c=>c.dataset.screen===a.dataset.wqMode);
    if(!card)return;
    e.preventDefault();
    const figure=card.parentElement;
    figure.scrollIntoView({block:'center'});
    card.focus({preventScroll:true});
  }));
})();

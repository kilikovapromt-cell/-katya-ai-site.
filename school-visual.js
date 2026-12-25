/* Visual-only extension of the existing course. Original data, storage, media, prompts and lesson logic stay intact. */
(function(){
"use strict";
if(typeof data==="undefined"||typeof visibleModules==="undefined"||typeof show!=="function")return;
const wrap=document.querySelector('main.wrap'),hero=document.querySelector('.hero'),stats=document.querySelector('.stats'),program=document.getElementById('program'),viewer=document.getElementById('viewer'),header=document.querySelector('header');
if(!wrap||!hero||!stats||!program||!viewer||!header)return;
wrap.classList.add('aics-wrap');hero.classList.add('aics-hero');stats.classList.add('aics-stats');header.classList.add('aics-header');
const oldStart=document.getElementById('start');
hero.innerHTML='<div class="aics-hero-copy"><div class="eyebrow">ТВОЯ ТВОРЧЕСКАЯ МАСТЕРСКАЯ</div><h1>ИЗ ИДЕИ<br><span>В КИНО.</span></h1><div class="aics-subtitle">ИИ-мультфильмы и сериалы с нуля</div><p>12 модулей · Практика на реальных проектах</p></div><div class="aics-art h1" role="img" aria-label="Авторский 3D персонаж"><span class="aics-art-label">АВТОРСКИЙ 3D</span></div><div class="aics-art-column"><div class="aics-art h2" role="img" aria-label="Пластилиновая анимация"><span class="aics-art-label">ПЛАСТИЛИН</span></div><div class="aics-art h3" role="img" aria-label="Вязаный мир"><span class="aics-art-label">ВЯЗАНЫЙ МИР</span></div></div><button type="button" class="primary aics-mobile-start">Начать обучение →</button>';
if(oldStart){oldStart.className='primary';oldStart.textContent='Начать обучение →';hero.querySelector('.aics-hero-copy').append(oldStart);}
header.innerHTML='<button type="button" class="aics-logo" aria-label="На главную курса"><span class="aics-logo-mark">AI</span><span class="aics-logo-words">CREATOR<br>SCHOOL.</span></button><nav class="aics-header-nav" aria-label="Навигация"><button type="button" data-home>Мой курс</button><button type="button" data-route>Модули</button><button type="button" data-lesson>Материалы</button></nav><button type="button" class="primary" data-continue>Продолжить →</button>';
const statsLabels=stats.querySelectorAll('.stat');
if(statsLabels[0]){statsLabels[0].querySelector('strong').textContent=visibleModules.length;statsLabels[0].querySelector('small').textContent='модулей';}
if(statsLabels[1]){statsLabels[1].querySelector('strong').textContent=Object.keys(media).length;statsLabels[1].querySelector('small').textContent='уроков доступно';}
const progressEl=program.querySelector('[role="progressbar"]');if(progressEl)progressEl.setAttribute('aria-valuemax',Object.keys(media).length);
const oldHeading=program.querySelector(':scope > h2');const heading=document.createElement('div');heading.className='aics-route-heading';if(oldHeading){oldHeading.replaceWith(heading);heading.innerHTML='<div class="eyebrow">ТВОЙ МАРШРУТ ОБУЧЕНИЯ</div><h2>12 шагов к своей истории.</h2>';}
const route=document.createElement('div');route.className='aics-route';route.setAttribute('aria-label','Все модули курса');
const learnerBar=document.createElement('div');learnerBar.className='aics-learner-bar';learnerBar.innerHTML='<button type="button" class="secondary" data-return>← Все модули</button><button type="button" class="secondary aics-mobile-menu" aria-expanded="false" aria-controls="modules">Оглавление ☰</button><span class="aics-lesson-count">Твой курс · 12 модулей</span>';
const layout=program.querySelector(':scope > .layout');if(!layout)return;program.insertBefore(route,layout);program.insertBefore(learnerBar,layout);
const subnames=['Инструменты и первые промпты','Стиль, фактура, референсы','Хук, история, финал','Внешность, ракурсы, эмоции','Превращаем сюжет в кадры','Оживляем сцены','Голос, эмоции, атмосфера','Собираем сцены в историю','Обложки, подписи, площадки','Герои и новые эпизоды','От замысла до премьеры','Codex и своя мультстудия'];
const groups=[['01 / ОСНОВА','От идеи к своим героям'],['02 / ПРОДАКШЕН','От кадров к готовому видео'],['03 / ПРЕМЬЕРА','Сериалы и собственная ИИ-студия']];
function renderRoute(){
 route.replaceChildren();
 groups.forEach(([label,title],g)=>{
  const section=document.createElement('section');section.className='aics-group';const head=document.createElement('div');head.className='aics-group-head';const lab=document.createElement('span');lab.textContent=label;const h=document.createElement('h3');h.textContent=title;head.append(lab,h);section.append(head);
  const grid=document.createElement('div');grid.className='aics-card-grid';section.append(grid);
  visibleModules.slice(g*4,g*4+4).forEach(m=>{
   const i=visibleModules.indexOf(m),[name,lessons]=data[m];const button=document.createElement('button');button.type='button';button.className='aics-card m'+String(i+1).padStart(2,'0');button.dataset.module=m;button.setAttribute('aria-label','Модуль '+(i+1)+': '+name);
   const pic=document.createElement('div');pic.className='aics-card-image';pic.setAttribute('aria-hidden','true');const num=document.createElement('span');num.className='aics-card-num';num.textContent=String(i+1).padStart(2,'0');const arrow=document.createElement('span');arrow.className='aics-card-arrow';arrow.textContent='→';pic.append(num,arrow);
   const copy=document.createElement('div');copy.className='aics-card-copy';const heading=document.createElement('strong');heading.textContent=name;const sub=document.createElement('small');sub.textContent=subnames[i]||'Уроки и практика';copy.append(heading,sub);
   const published=lessons.filter((name,l)=>name&&media[m+'.'+l]).length,completed=lessons.filter((name,l)=>name&&done.has(m+'.'+l)).length;
   const completion=document.createElement('span');completion.className='aics-card-completion';completion.textContent=published?(completed?completed+' / '+published+' пройдено':published+' уроков доступно'):'В разработке';copy.append(completion);button.append(pic,copy);button.onclick=()=>openModule(m);grid.append(button);
  });route.append(section);
 });
}
function setView(view,scroll){
 wrap.dataset.view=view;wrap.classList.remove('nav-open');learnerBar.querySelector('.aics-mobile-menu').setAttribute('aria-expanded','false');
 if(view==='home'){renderRoute();if(scroll)window.scrollTo({top:0,behavior:'smooth'});}
 else if(scroll)requestAnimationFrame(()=>viewer.scrollIntoView({behavior:'smooth',block:'start'}));
}
function updateURL(m,l){try{const url=new URL(location.href);url.searchParams.set('lesson',(visibleModules.indexOf(m)+1)+'.'+(l+1));history.replaceState(null,'',url.href);}catch(e){}}
function openHome(scroll=true){try{const url=new URL(location.href);url.searchParams.delete('lesson');history.replaceState(null,'',url.href);}catch(e){}setView('home',scroll);}
function openModule(m){const lessons=data[m][1];let l=lessons.findIndex((n,i)=>!!n&&!!media[m+'.'+i]&&!done.has(m+'.'+i));if(l<0)l=lessons.findIndex(n=>!!n);if(l>=0){setView('lesson',false);show(m,l,true);updateURL(m,l);}}
function continueLearning(){let dest=null;for(const m of visibleModules){let l=data[m][1].findIndex((n,i)=>!!n&&!!media[m+'.'+i]&&!done.has(m+'.'+i));if(l>=0){dest=[m,l];break;}}if(!dest)dest=[visibleModules[0],0];setView('lesson',false);show(...dest,true);updateURL(...dest);}
function enhanceLesson(){
 // Restructure only the ordinary top-level video and material cards. All original nodes/listeners remain.
 const video=viewer.querySelector(':scope > video.course-video'),materials=viewer.querySelector(':scope > .materials');
 if(video&&materials&&materials.children.length>0&&materials.children.length<=6){
  const vh=video.previousElementSibling?.tagName==='H3'?video.previousElementSibling:null;const mh=materials.previousElementSibling?.tagName==='H3'?materials.previousElementSibling:null;
  if(vh!==mh){const overview=document.createElement('div');overview.className='aics-lesson-overview';const vp=document.createElement('div'),mp=document.createElement('div');vp.className='aics-video-panel';mp.className='aics-material-panel';
   viewer.insertBefore(overview,vh||video);if(vh)vp.append(vh);vp.append(video);if(mh)mp.append(mh);mp.append(materials);overview.append(vp,mp);
  }
 }
}
const previousShow=show;
show=function(m,l,scroll){
 const wasLesson=wrap.dataset.view==='lesson';
 if(scroll&&!wasLesson)setView('lesson',false);
 const result=previousShow.apply(this,arguments);
 enhanceLesson();
 if(scroll){updateURL(m,l);if(innerWidth<=760){wrap.classList.remove('nav-open');learnerBar.querySelector('.aics-mobile-menu').setAttribute('aria-expanded','false');requestAnimationFrame(()=>viewer.scrollIntoView({behavior:'smooth',block:'start'}));}}
 return result;
};
header.querySelector('.aics-logo').onclick=()=>openHome();header.querySelector('[data-home]').onclick=()=>openHome();
header.querySelector('[data-route]').onclick=()=>{openHome(false);requestAnimationFrame(()=>heading?.scrollIntoView({behavior:'smooth'}));};
header.querySelector('[data-lesson]').onclick=()=>{if(wrap.dataset.view==='home')continueLearning();else viewer.scrollIntoView({behavior:'smooth'});};
header.querySelector('[data-continue]').onclick=continueLearning;
hero.querySelector('.aics-mobile-start').onclick=()=>program.scrollIntoView({behavior:'smooth'});
if(oldStart)oldStart.onclick=()=>program.scrollIntoView({behavior:'smooth'});
learnerBar.querySelector('[data-return]').onclick=()=>openHome();
const toggle=learnerBar.querySelector('.aics-mobile-menu');toggle.onclick=()=>{const open=wrap.classList.toggle('nav-open');toggle.setAttribute('aria-expanded',String(open));};
const hasLesson=!!new URLSearchParams(location.search).get('lesson');
setView(hasLesson?'lesson':'home',false);
enhanceLesson();renderRoute();
if(hasLesson&&innerWidth<=760)requestAnimationFrame(()=>viewer.scrollIntoView({behavior:'instant',block:'start'}));
})();

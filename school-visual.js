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
header.innerHTML='<button type="button" class="aics-logo" aria-label="На главную курса"><span class="aics-logo-mark">AI</span><span class="aics-logo-words">CREATOR<br>SCHOOL.</span></button><nav class="aics-header-nav" aria-label="Навигация"><button type="button" data-home>Мой курс</button><button type="button" data-route>Модули</button><button type="button" data-lesson>Материалы</button></nav><div class="aics-header-actions"><button type="button" class="secondary aics-quick-top" data-quick>Оглавление</button><button type="button" class="primary" data-continue>Продолжить →</button></div>';
const statsLabels=stats.querySelectorAll('.stat');
if(statsLabels[0]){statsLabels[0].querySelector('strong').textContent=visibleModules.length;statsLabels[0].querySelector('small').textContent='модулей';}
if(statsLabels[1]){statsLabels[1].querySelector('strong').textContent=Object.keys(media).length;statsLabels[1].querySelector('small').textContent='уроков доступно';}
const progressEl=program.querySelector('[role="progressbar"]');if(progressEl)progressEl.setAttribute('aria-valuemax',Object.keys(media).length);
const oldHeading=program.querySelector(':scope > h2');const heading=document.createElement('div');heading.className='aics-route-heading';if(oldHeading){oldHeading.replaceWith(heading);heading.innerHTML='<div class="eyebrow">ТВОЙ МАРШРУТ ОБУЧЕНИЯ</div><h2>12 шагов к своей истории.</h2>';}
const route=document.createElement('div');route.className='aics-route';route.setAttribute('aria-label','Все модули курса');
const quick=document.createElement('section');quick.className='aics-quick-list';quick.hidden=true;quick.setAttribute('aria-label','Оглавление всех уроков');
const viewMode=document.createElement('div');viewMode.className='aics-view-choice';viewMode.innerHTML='<button type="button" class="secondary" data-cards aria-pressed="true">Карточки</button><button type="button" class="secondary" data-list aria-pressed="false">Список уроков</button>';
const dialog=document.createElement('dialog');dialog.className='aics-module-dialog';dialog.innerHTML='<div class="aics-dialog-head"><div><div class="eyebrow">ОГЛАВЛЕНИЕ МОДУЛЯ</div><h2></h2></div><button type="button" class="secondary" aria-label="Закрыть">×</button></div><div class="aics-dialog-lessons"></div>';document.body.append(dialog);dialog.querySelector('[aria-label="Закрыть"]').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
const learnerBar=document.createElement('div');learnerBar.className='aics-learner-bar';learnerBar.innerHTML='<button type="button" class="secondary" data-return>← Все модули</button><button type="button" class="secondary aics-mobile-menu" aria-expanded="false" aria-controls="modules">Оглавление ☰</button><span class="aics-lesson-count">Твой курс · 12 модулей</span>';
const layout=program.querySelector(':scope > .layout');if(!layout)return;program.insertBefore(viewMode,layout);program.insertBefore(route,layout);program.insertBefore(quick,layout);program.insertBefore(learnerBar,layout);
const subnames=['Инструменты и первые промпты','Стиль, фактура, референсы','Хук, история, финал','Внешность, ракурсы, эмоции','Превращаем сюжет в кадры','Оживляем сцены','Голос, эмоции, атмосфера','Собираем сцены в историю','Обложки, подписи, площадки','Герои и новые эпизоды','От замысла до премьеры','Codex и своя мультстудия'];
let homeMode='cards';const expandedModules=new Set();let homeScroll=0;
const groups=[['01 / ОСНОВА','От идеи к своим героям'],['02 / ПРОДАКШЕН','От кадров к готовому видео'],['03 / ПРЕМЬЕРА','Сериалы и собственная ИИ-студия']];
function renderRoute(){
 route.replaceChildren();
 groups.forEach(([label,title],g)=>{
  const section=document.createElement('section');section.className='aics-group';const head=document.createElement('div');head.className='aics-group-head';const lab=document.createElement('span');lab.textContent=label;const h=document.createElement('h3');h.textContent=title;head.append(lab,h);section.append(head);
  const grid=document.createElement('div');grid.className='aics-card-grid aics-strip-grid';section.append(grid);
  visibleModules.slice(g*4,g*4+4).forEach(m=>{
   const i=visibleModules.indexOf(m),[name,lessons]=data[m];const detail=document.createElement('details');detail.className='aics-module-strip';detail.dataset.module=m;detail.open=expandedModules.has(m);detail.addEventListener('toggle',()=>{if(detail.open)expandedModules.add(m);else expandedModules.delete(m);});
   const summary=document.createElement('summary');summary.className='aics-card aics-strip m'+String(i+1).padStart(2,'0');summary.setAttribute('aria-label','Модуль '+(i+1)+': '+name);
   const pic=document.createElement('div');pic.className='aics-card-image';pic.setAttribute('aria-hidden','true');const num=document.createElement('span');num.className='aics-card-num';num.textContent=String(i+1).padStart(2,'0');pic.append(num);
   const copy=document.createElement('div');copy.className='aics-card-copy';const heading=document.createElement('strong');heading.textContent=name;const sub=document.createElement('small');sub.textContent=subnames[i]||'Уроки и практика';copy.append(heading,sub);
   const published=lessons.filter((name,l)=>name&&media[m+'.'+l]).length,completed=lessons.filter((name,l)=>name&&done.has(m+'.'+l)).length;
   const completion=document.createElement('span');completion.className='aics-card-completion';completion.textContent=published?(completed?completed+' / '+published+' пройдено':published+(published%10===1&&published%100!==11?' урок доступен':(published%10>=2&&published%10<=4&&!(published%100>=12&&published%100<=14)?' урока доступно':' уроков доступно'))):'В разработке';copy.append(completion);
   const arrow=document.createElement('span');arrow.className='aics-strip-chevron';arrow.setAttribute('aria-hidden','true');summary.append(pic,copy,arrow);detail.append(summary);
   const list=document.createElement('div');list.className='aics-strip-lessons';
   lessons.forEach((label,l)=>{if(!label)return;list.append(lessonButton(m,l));if((m===5&&l===1)||(m===8&&l===3)){const guide=document.createElement('a');guide.className='aics-quick-lesson aics-sublesson';guide.href=m===5?'?lesson=6.2.1':'?lesson=8.4.1';const n=document.createElement('span');n.className='aics-quick-num';n.textContent=m===5?'6.2.1':'8.4.1';const title=document.createElement('span');title.textContent=m===5?'Инструкция по генерации видео в Google Flow':'Монтаж в CapCut через ChatGPT (ПК)';const arr=document.createElement('span');arr.className='aics-quick-state';arr.textContent='›';guide.append(n,title,arr);list.append(guide);}});
   detail.append(list);grid.append(detail);
  });route.append(section);
 });
}
function setView(view,scroll){
 wrap.dataset.view=view;wrap.classList.remove('nav-open');learnerBar.querySelector('.aics-mobile-menu').setAttribute('aria-expanded','false');
 if(view==='home'){renderRoute();chooseMode(homeMode,false);if(scroll)window.scrollTo({top:0,behavior:'smooth'});}
 else if(scroll)requestAnimationFrame(()=>viewer.scrollIntoView({behavior:'smooth',block:'start'}));
}
function updateURL(m,l){try{const url=new URL(location.href);const key=(visibleModules.indexOf(m)+1)+'.'+(l+1);if(url.searchParams.get('lesson')===key)return;url.searchParams.set('lesson',key);history.pushState({aicsView:'lesson'},'',url.href);}catch(e){}}
function openHome(scroll=true,returnToModule=false){try{const url=new URL(location.href);if(url.searchParams.has('lesson')){url.searchParams.delete('lesson');history.pushState({aicsView:'home'},'',url.href);}}catch(e){}if(returnToModule){expandedModules.add(current[0]);homeMode='cards';setView('home',false);requestAnimationFrame(()=>route.querySelector('.aics-module-strip[data-module="'+String(current[0])+'"]')?.scrollIntoView({behavior:'smooth',block:'start'}));}else setView('home',scroll);}
function jumpLesson(m,l){if(wrap.dataset.view==='home')homeScroll=window.scrollY;expandedModules.add(m);if(dialog.open)dialog.close();setView('lesson',false);show(m,l,true);}
function lessonButton(m,l){const btn=document.createElement('button');btn.type='button';btn.className='aics-quick-lesson';const num=document.createElement('span');num.className='aics-quick-num';num.textContent=(visibleModules.indexOf(m)+1)+'.'+(l+1);const text=document.createElement('span');text.textContent=data[m][1][l];const state=document.createElement('span');state.className='aics-quick-state';state.textContent=done.has(m+'.'+l)?'✓':media[m+'.'+l]?'›':'·';btn.append(num,text,state);btn.onclick=()=>jumpLesson(m,l);return btn;}
function openModule(m){dialog.querySelector('h2').textContent=(visibleModules.indexOf(m)+1)+'. '+data[m][0];const list=dialog.querySelector('.aics-dialog-lessons');list.replaceChildren();data[m][1].forEach((name,l)=>{if(name)list.append(lessonButton(m,l));});if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else{openHome(false);chooseMode('list',true);const section=quick.querySelectorAll('details')[visibleModules.indexOf(m)];if(section)section.open=true;}}
function renderQuick(){quick.replaceChildren();visibleModules.forEach(m=>{const section=document.createElement('details');const summary=document.createElement('summary');summary.textContent=String(visibleModules.indexOf(m)+1).padStart(2,'0')+' — '+data[m][0];section.append(summary);data[m][1].forEach((n,l)=>{if(n)section.append(lessonButton(m,l));});quick.append(section);});}
function chooseMode(mode,scroll){homeMode=mode;const list=mode==='list';route.hidden=list;quick.hidden=!list;viewMode.querySelector('[data-cards]').setAttribute('aria-pressed',String(!list));viewMode.querySelector('[data-list]').setAttribute('aria-pressed',String(list));if(list)renderQuick();if(scroll)requestAnimationFrame(()=>viewMode.scrollIntoView({behavior:'smooth',block:'start'}));}
viewMode.querySelector('[data-cards]').onclick=()=>chooseMode('cards',false);viewMode.querySelector('[data-list]').onclick=()=>chooseMode('list',false);
header.querySelector('[data-quick]').onclick=()=>{if(wrap.dataset.view==='lesson')openModule(current[0]);else{chooseMode('cards',false);requestAnimationFrame(()=>route.scrollIntoView({behavior:'smooth',block:'start'}));}};
function continueLearning(){let dest=null;for(const m of visibleModules){let l=data[m][1].findIndex((n,i)=>!!n&&!!media[m+'.'+i]&&!done.has(m+'.'+i));if(l>=0){dest=[m,l];break;}}if(!dest)dest=[visibleModules[0],0];setView('lesson',false);show(...dest,true);}
function enhanceLesson(){
 const prev=viewer.querySelector('#prev');if(prev){if(prev.disabled){prev.disabled=false;prev.textContent='← Все модули';prev.onclick=()=>openHome(false,true);}else{prev.textContent='← Предыдущий урок';}}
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
 if(scroll&&!wasLesson){homeScroll=window.scrollY;expandedModules.add(m);setView('lesson',false);}
 const result=previousShow.apply(this,arguments);
 enhanceLesson();
 if(scroll){updateURL(m,l);if(innerWidth<=760){wrap.classList.remove('nav-open');learnerBar.querySelector('.aics-mobile-menu').setAttribute('aria-expanded','false');requestAnimationFrame(()=>viewer.scrollIntoView({behavior:'smooth',block:'start'}));}}
 return result;
};
header.querySelector('.aics-logo').onclick=()=>openHome();header.querySelector('[data-home]').onclick=()=>openHome();
header.querySelector('[data-route]').onclick=()=>{openHome(false);chooseMode('cards',false);requestAnimationFrame(()=>route.scrollIntoView({behavior:'smooth',block:'start'}));};
header.querySelector('[data-lesson]').onclick=()=>{if(wrap.dataset.view==='home')continueLearning();else (viewer.querySelector('.materials')||viewer).scrollIntoView({behavior:'smooth'});};
header.querySelector('[data-continue]').onclick=continueLearning;
hero.querySelector('.aics-mobile-start').onclick=()=>program.scrollIntoView({behavior:'smooth'});
if(oldStart)oldStart.onclick=()=>program.scrollIntoView({behavior:'smooth'});
learnerBar.querySelector('[data-return]').onclick=()=>openHome(false,true);
const toggle=learnerBar.querySelector('.aics-mobile-menu');toggle.textContent='Уроки модуля ☰';toggle.onclick=()=>openModule(current[0]);
window.addEventListener('popstate',()=>{const request=new URLSearchParams(location.search).get('lesson');if(!request){homeMode='cards';setView('home',false);requestAnimationFrame(()=>window.scrollTo({top:homeScroll,behavior:'instant'}));return;}const target=(typeof redirects!=='undefined'&&Object.hasOwn(redirects,request))?redirects[request]:request;const parts=target.split('.').map(Number);const m=visibleModules[parts[0]-1];if(request==='6.2.1'&&typeof showFlowGuide==='function'){setView('lesson',false);showFlowGuide();return;}if(request==='8.4.1'&&typeof showCapcutCodexGuide==='function'){setView('lesson',false);showCapcutCodexGuide();return;}if(parts.length===2&&m!==undefined&&data[m][1][parts[1]-1]){setView('lesson',false);show(m,parts[1]-1,false);requestAnimationFrame(()=>viewer.scrollIntoView({behavior:'instant',block:'start'}));}else{setView('home',true);}});
const hasLesson=!!new URLSearchParams(location.search).get('lesson');
setView(hasLesson?'lesson':'home',false);
enhanceLesson();renderRoute();
if(hasLesson&&innerWidth<=760)requestAnimationFrame(()=>viewer.scrollIntoView({behavior:'instant',block:'start'}));
})();

/* AI Creator School: anonymous module feedback, gate opens only after accepted receipt. */
(() => {
  "use strict";
  const preview = document.querySelector('meta[name="aics-feedback-mode"]')?.content === "preview";
  if (preview && new URLSearchParams(location.search).get("feedback-test") !== "1") return;
  if (typeof show !== 'function' || typeof visibleModules === 'undefined') return;
  const endpoint = document.querySelector('meta[name="aics-feedback-endpoint"]')?.content || '';
  const key = preview ? 'aics-module-feedback-preview-v1' : 'aics-module-feedback-v1';
  let receipts = {};
  try { receipts = JSON.parse(AICStorage.getItem(key) || '{}') || {}; } catch {}
  const isRated = m => typeof receipts[String(moduleNumber(m))] === 'string';
  const firstUnrated = target => visibleModules.slice(0,visibleModules.indexOf(target)).find(m => !isRated(m));
  const realShow = show;
  let pending = null, requestId = null, timeout = null, inFlight = false;
  const style = document.createElement('style');
  style.textContent = `
    .aics-feedback {width:min(92vw,500px);max-height:90dvh;overflow:auto;border:1px solid #62624b;border-radius:24px;background:#181819;color:white;padding:24px;box-shadow:0 20px 90px #0009}
    .aics-feedback::backdrop{background:#000a;backdrop-filter:blur(5px)}
    .aics-feedback h2{font-size:clamp(23px,5vw,32px);margin:9px 0 14px;line-height:1.15}
    .aics-feedback p{color:#c9c9ca;margin:8px 0 14px;font-size:15px}
    .aics-feedback fieldset{border:0;padding:0;margin:0 0 18px;min-width:0}
    .aics-feedback legend{font-weight:750;margin-bottom:10px}
    .aics-feedback-scale{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
    .aics-feedback-scale label{position:relative;cursor:pointer}
    .aics-feedback-scale input{position:absolute;opacity:0;inset:0;cursor:pointer}
    .aics-feedback-scale span{display:flex;min-height:48px;align-items:center;justify-content:center;border-radius:12px;border:1px solid #545458;background:#2b2b2e;font-weight:800;font-size:20px;color:#fff}
    .aics-feedback-scale input:checked+span{background:#ffd52b;color:#161616;border-color:#ffd52b}
    .aics-feedback-scale input:focus-visible+span{outline:3px solid white;outline-offset:3px}
    .aics-feedback-labels{display:flex;justify-content:space-between;gap:16px;font-size:12px;color:#ccc;margin-top:8px}
    .aics-feedback textarea{width:100%;border-radius:12px;padding:12px;background:#242426;color:white;border:1px solid #666;font:inherit;resize:vertical;min-height:94px}
    .aics-feedback textarea:focus{outline:2px solid #ffd52b}
    .aics-feedback-info{font-size:12px!important;color:#bbb!important}
    .aics-feedback-actions{display:grid;gap:10px;margin-top:12px}
    .aics-feedback-actions button{min-height:46px}
    .aics-feedback-actions .primary:disabled{opacity:.45;cursor:not-allowed}
    .aics-feedback-status{min-height:20px;color:#ffd52b!important}
  `;
  document.head.append(style);
  const modal=document.createElement('dialog'); modal.className='aics-feedback'; modal.setAttribute('aria-labelledby','aics-feedback-title');
  modal.innerHTML=`<div class="eyebrow">ОБРАТНАЯ СВЯЗЬ</div><h2 id="aics-feedback-title">Оцени модуль</h2><p id="aics-feedback-module"></p>
  <form id="aics-feedback-form"><fieldset><legend>Насколько понятными были уроки?</legend>
  <div class="aics-feedback-scale">${[1,2,3,4,5].map(n=>'<label><input type="radio" name="rating" value="'+n+'" required aria-label="'+n+' из 5"><span>'+n+'</span></label>').join('')}</div>
  <div class="aics-feedback-labels"><span>1 · Непонятно</span><span>5 · Всё понятно</span></div></fieldset>
  <label for="aics-feedback-comment"><strong>Твой комментарий</strong> (по желанию)</label><textarea id="aics-feedback-comment" name="comment" maxlength="1200" placeholder="Что было сложно? Чего не хватило?"></textarea>
  <p class="aics-feedback-info">Не указывай имя, телефон или другие личные данные. Оценка и комментарий будут отправлены владельцу школы. <a href="legal.html#privacy" target="_blank" rel="noopener">Конфиденциальность</a>.</p>
  <p class="aics-feedback-status" role="status" aria-live="polite"></p>
  <div class="aics-feedback-actions"><button class="primary" type="submit" disabled>Отправить и продолжить →</button><button class="secondary" type="button" data-back>Вернуться к урокам</button></div></form>`;
  document.body.append(modal);
  const form=modal.querySelector('form'), submit=form.querySelector('[type=submit]'), back=form.querySelector('[data-back]'), status=modal.querySelector('[role=status]');
  form.addEventListener('input',()=>{submit.disabled=inFlight||!form.querySelector('input:checked')});
  const closeFrame=()=>{clearTimeout(timeout);timeout=null;document.getElementById('aics-feedback-transfer')?.remove();};
  const fail=message=>{closeFrame();inFlight=false;back.disabled=false;submit.disabled=!form.querySelector('input:checked');status.textContent=message;};
  function cancel(){if(inFlight)return;pending=null;requestId=null;if(modal.open)modal.close();}
  modal.addEventListener('cancel',e=>{e.preventDefault();cancel();});
  back.onclick=cancel;
  function showFeedback(m,target){
    if(inFlight)return;
    if(modal.open)modal.close();
    pending={m,target};requestId=crypto.randomUUID();
    form.reset();submit.disabled=true;back.disabled=false;status.textContent='';
    modal.querySelector('#aics-feedback-module').textContent='Модуль '+moduleNumber(m)+' · '+data[m][0];
    submit.textContent=target?'Отправить и продолжить →':'Отправить отзыв';
    modal.showModal();
  }
  function trustedOrigin(origin){try{const u=new URL(origin);return u.protocol==='https:'&&(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'||u.hostname.endsWith('.googleusercontent.com'));}catch{return false}}
  window.addEventListener('message',event=>{
    if(!inFlight||!pending||!trustedOrigin(event.origin)||event.data?.type!=='aics-feedback-v1'||event.data?.requestId!==requestId)return;
    if(event.data.ok!==true){fail('Не удалось сохранить отзыв. Попробуй ещё раз.');return;}
    const {m,target}=pending;receipts[String(moduleNumber(m))]=requestId;
    try{AICStorage.setItem(key,JSON.stringify(receipts))}catch{}
    closeFrame();inFlight=false;pending=null;requestId=null;modal.close();
    if(target)show(...target);else refreshFinish();
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();if(inFlight||!pending||!form.reportValidity())return;
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint)){status.textContent='Приём отзывов ещё не подключён. Обратись к администратору.';return;}
    inFlight=true;submit.disabled=true;back.disabled=true;status.textContent='Отправляем отзыв…';
    const frame=document.createElement('iframe');frame.id='aics-feedback-transfer';frame.name='aics-feedback-transfer';frame.hidden=true;frame.title='Отправка отзыва';document.body.append(frame);
    const transfer=document.createElement('form');transfer.method='POST';transfer.action=endpoint;transfer.target=frame.name;transfer.hidden=true;
    const values={requestId,module:String(moduleNumber(pending.m)),rating:form.querySelector('input:checked').value,comment:form.elements.namedItem('comment').value.trim()};
    for(const [n,v] of Object.entries(values)){let input=document.createElement('input');input.type='hidden';input.name=n;input.value=v;transfer.append(input);}
    document.body.append(transfer);transfer.submit();transfer.remove();
    timeout=setTimeout(()=>fail('Ответ не получен. Отзыв не подтверждён. Нажми ещё раз.'),20000);
  });
  function refreshFinish(){
    viewer.querySelector('[data-feedback-finish]')?.remove();
    const [m,l]=current;if(isRated(m))return;
    const lessons=data[m][1],last=lessons.findLastIndex(Boolean);
    if(l!==last)return;
    const next=visibleModules[visibleModules.indexOf(m)+1];
    const nav=viewer.querySelector('.nav');if(!nav)return;
    const btn=document.createElement('button');btn.type='button';btn.className='primary';btn.dataset.feedbackFinish='';btn.textContent='Оценить модуль ★';btn.onclick=()=>showFeedback(m,next===undefined?null:[next,0,true]);
    nav.insertAdjacentElement('beforebegin',btn);
  }
  function display(m,l,scroll){const result=realShow(m,l,scroll);refreshFinish();return result;}
  show=function(m,l,scroll){
    const missing=firstUnrated(m);
    if(missing!==undefined){
      if(current[0]!==missing)display(missing,0,true);
      showFeedback(missing,[m,l,scroll]);return;
    }
    return display.apply(this,arguments);
  };
  // Initial deep-link is rendered by the existing router before this extension loads.
  // It is brought back to the prerequisite module instead of allowing a forward jump.
  const requestedModule=current[0], requestedLesson=current[1];
  const missing=firstUnrated(requestedModule);
  if(missing!==undefined){display(missing,0,true);showFeedback(missing,[requestedModule,requestedLesson,true]);}
  else refreshFinish();
})();

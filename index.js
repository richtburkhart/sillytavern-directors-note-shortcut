const ID='st-lab-director-note';
const runtime=()=>window.SillyTavern?.getContext?.();
const note=()=>document.querySelector('#extension_floating_prompt');
const interval=()=>document.querySelector('#extension_floating_interval');
const noteValue=c=>typeof c?.chatMetadata?.note_prompt==='string'?c.chatMetadata.note_prompt:(note()?.value??'');
const noteInterval=c=>Number(c?.chatMetadata?.note_interval??interval()?.value);
let source=null, loadedContext=null, queued=false, installed=false, knownPopout=null, saving=false;
const popoutObserver=new MutationObserver(()=>schedule());
const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
const button=make('button','Director’s Note');
button.id=ID;button.type='button';button.className='qr--button';button.setAttribute('aria-haspopup','dialog');
const dialog=make('dialog');dialog.id=ID+'-dialog';dialog.setAttribute('aria-labelledby',ID+'-title');
const h=make('h2','Director’s Note');h.id=ID+'-title';
const blurb=make('p','Temporary guidance for the Narrator in this chat. It stays on until cleared. It is not canon and does not edit past messages.');
const label=make('label','Note for this chat');label.htmlFor=ID+'-text';
const box=make('textarea');box.id=ID+'-text';box.rows=5;
const row=make('div');row.className='note-actions';
const cancel=make('button','Cancel'),clear=make('button','Clear note'),save=make('button','Save note');
for(const control of [cancel,clear,save])control.type='button';
row.append(cancel,clear,save);
const status=make('p');status.setAttribute('role','status');
dialog.append(h,blurb,label,box,row,status);
const sameChat=(first,now)=>!!first?.chatId&&first.chatId===now?.chatId&&first.groupId===now.groupId&&first.characterId===now.characterId&&first.chatMetadata===now.chatMetadata;
const close=()=>{
  source=null;box.value='';status.textContent='';
  if(dialog.open)dialog.close();
};
const display=()=>{
  const c=runtime(), field=note();
  const popout=document.querySelector('#qr--popout');
  if(popout!==knownPopout){
    popoutObserver.disconnect();knownPopout=popout;
    if(popout)popoutObserver.observe(popout,{childList:true,subtree:true});
  }
  if(dialog.open&&!sameChat(source?.context,c))close();
  const targets=[...document.querySelectorAll('#qr--bar .qr--button-label,#qr--popout .qr--button-label')];
  const toggle=targets.find(x=>x.textContent.trim()==='Reading ↔ Visual Novel'&&x.getClientRects().length)??targets.find(x=>x.textContent.trim()==='Reading ↔ Visual Novel');
  const neighbor=toggle?.closest('.qr--button');
  if(neighbor&&neighbor.nextElementSibling!==button)neighbor.after(button);
  if(!neighbor&&button.isConnected)button.remove();
  button.disabled=!sameChat(loadedContext,c)||!field||!interval();
  const exists=!button.disabled&&!!noteValue(c).trim();
  const active=exists&&noteInterval(c)>0;
  const title=active?(noteInterval(c)===1?'Director’s Note · Active':'Director’s Note · Scheduled'):exists?'Director’s Note · Paused':'Director’s Note';
  if(button.textContent!==title)button.textContent=title;
  if(button.dataset.active!==String(active))button.dataset.active=String(active);
};
const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;display();});}};
const emit=(field,value)=>{
  field.value=value;
  field.dispatchEvent(new Event('input',{bubbles:true}));
};
const apply=async value=>{
  if(saving)return;
  const c=runtime(), field=note(), timing=interval();
  if(!sameChat(loadedContext,c)||!sameChat(source?.context,c)||!field||!timing){close();schedule();return;}
  // Avoid silently clobbering a native editor change while this dialog is open.
  if(noteValue(c)!==source.initial){status.textContent='The native note changed while this was open. Close and reopen to edit it.';return;}
  saving=true;
  for(const control of [box,cancel,clear,save])control.disabled=true;
  status.textContent='Saving…';
  try {
    if(value&&(noteInterval(c)!==1||Number(timing.value)!==1))emit(timing,'1');
    if(noteValue(c)!==value||field.value!==value)emit(field,value);
    // Native input updates prompt plumbing and schedules a save. Flush through
    // the native API before releasing the modal, so a fast chat switch cannot cancel it.
    await c.saveMetadata();
    close();
  } catch {
    if(sameChat(source?.context,runtime()))status.textContent='Save did not finish. Check the native Author’s Note before changing chats.';
    else close();
  } finally {
    saving=false;
    for(const control of [box,cancel,clear,save])control.disabled=false;
    schedule();
  }
};
button.onclick=()=>{
  const c=runtime(), field=note();
  if(saving||button.disabled||!sameChat(loadedContext,c)||!field)return;
  source={context:c,initial:noteValue(c)};
  box.value=source.initial;dialog.showModal();box.focus();
};
cancel.onclick=close;
clear.onclick=()=>apply('');
save.onclick=()=>apply(box.value.trim()?box.value:'');
dialog.addEventListener('cancel',e=>{e.preventDefault();if(!saving)close();});
dialog.addEventListener('close',()=>{if(dialog.open)return;source=null;box.value='';status.textContent='';if(button.isConnected)button.focus({preventScroll:true});});
function start(){
  if(installed)return;
  const c=runtime();
  if(!c?.eventSource||!c.eventTypes)return;
  installed=true;
  document.body.append(dialog);
  loadedContext=c;
  c.eventSource.on(c.eventTypes.CHAT_CHANGED,()=>{loadedContext=runtime();schedule();});
  document.addEventListener('input',e=>{if(e.target?.id==='extension_floating_prompt'||e.target?.id==='extension_floating_interval')schedule();},true);
  const watch=new MutationObserver(schedule);
  watch.observe(document.body,{childList:true});
  const composer=document.querySelector('#send_form');
  if(composer)watch.observe(composer,{childList:true,subtree:true});
  display();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();

'use strict';

const fs=require('fs');
const pageSource=fs.readFileSync('_pages/whiteboard.md','utf8');
// Exercise the exact production asset order, including Number Mobile extensions.
const styleTags=pageSource.split('\n').filter(line=>line.startsWith('<link rel="stylesheet" href="/assets/99club/goodies')).join('\n').replace(/\?v=[^\"]+/g,'');
const scriptTags=pageSource.split('\n').filter(line=>line.startsWith('<script src="/assets/99club/goodies')).map(line=>line.replace(' defer','')).join('\n').replace(/\?v=[^\"]+/g,'');
if(!styleTags||!scriptTags||!scriptTags.includes('goodies-number-mobile.js'))throw new Error('Production Goodies asset manifest is incomplete');

const mode=process.argv[2];
const BOARD='99club-goodies-composition-qa.html';
const EMBED='99club-goodies-embed-qa.html';
const HOST='99club-goodies-embed-host.html';
const REPORT='99club-goodies-composition-qa-report.json';

function shell(url,bodyScript){
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${styleTags}
<style>html{scroll-behavior:auto!important}body{margin:0}</style>
</head>
<body>
<header class="masthead" id="gd-qa-theme-header">Theme header</header>
<div id="tt99-goodies-root"></div>
<footer class="page__footer" id="gd-qa-theme-footer">Theme footer</footer>
<div id="gd-composition-qa-result" data-status="pending" data-kind="" data-message="" data-detail="">pending</div>
<script>history.replaceState(null,'','${url}');window.scrollTo=function(){};${url.includes('board=1')?`window.TT99_GOODIES_BOARD_EMBED_PATH='/${HOST}';`:''}</script>
${scriptTags}
<script>
${bodyScript}
</script>
</body>
</html>`;
}

function embedHost(){
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${styleTags}
<style>html{scroll-behavior:auto!important}body{margin:0}</style>
</head>
<body>
<div id="tt99-goodies-root"></div>
<script>window.scrollTo=function(){};</script>
${scriptTags}
</body>
</html>`;
}

if(mode==='prepare'){
  const common=`
function assert(value,message){if(!value)throw new Error(message)}
function tick(ms=0){return new Promise(resolve=>setTimeout(resolve,ms))}
function visible(el){if(!el)return false;const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'}
function result(status,kind,message,detail=''){const el=document.getElementById('gd-composition-qa-result');el.dataset.status=status;el.dataset.kind=kind;el.dataset.message=message||'';el.dataset.detail=detail||'';el.textContent=status+': '+message}
function pointer(target,type,x,y,id=1){target.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:id,pointerType:'mouse',button:0,clientX:x,clientY:y}))}
`;

  const boardScript=`(function(){
${common}
async function run(){
  assert(window.TT99Goodies&&TT99Goodies.compositionBoard,'Mixed whiteboard mounts from ?board=1');
  const board=document.getElementById('gd-mixed-board'),palette=document.querySelector('.gd-board-palette'),canvas=document.getElementById('gd-board-canvas');
  assert(board&&palette&&canvas,'Whiteboard shell, palette and canvas exist');
  assert(getComputedStyle(document.getElementById('gd-qa-theme-header')).display==='none','Mixed whiteboard hides the site masthead');
  assert(getComputedStyle(document.getElementById('gd-qa-theme-footer')).display==='none','Mixed whiteboard hides the site footer');
  const tools=[...document.querySelectorAll('[data-board-add]')];
  assert(tools.length===24&&new Set(tools.map(button=>button.dataset.boardAdd)).size===24,'All 24 distinct manipulatives are available in the grouped palette');
  assert(palette.getBoundingClientRect().width<=64,'Left category rail stays narrow');
  const groups=[...palette.querySelectorAll('[data-board-group]')],picker=document.getElementById('gd-board-tool-picker');
  assert(groups.length===8&&picker.hidden,'Eight groups replace the long icon list');
  const hub=palette.querySelector('[data-board-add="maths-canvas"]');
  assert(hub&&visible(hub)&&hub.getAttribute('aria-label')==='Add Arithmetic Hub'&&palette.firstElementChild===hub,'Arithmetic Hub is directly available as the first toolbar item');
  const rail=palette.getBoundingClientRect(),br=board.getBoundingClientRect();
  assert(rail.top>=br.top&&rail.bottom<=br.bottom,'Entire toolbar fits the board height');
  assert(getComputedStyle(canvas).backgroundImage.includes('radial-gradient'),'Whiteboard uses a fine dotted canvas');
  assert(getComputedStyle(canvas).backgroundSize==='10px 10px','Whiteboard dot spacing matches the 10px snap grid');
  for(const group of groups){
    group.click();await tick();
    assert(!picker.hidden&&group.getAttribute('aria-expanded')==='true','Category opens a labelled picker: '+group.dataset.boardGroup);
    const visibleTools=tools.filter(el=>picker.contains(el)&&visible(el));assert(visibleTools.length>0&&visibleTools.every(el=>el.closest('[data-board-tool-group]').dataset.boardToolGroup===group.dataset.boardGroup),'Only selected category tools are visible');
    assert(visibleTools.every(el=>el.textContent.trim().length>3&&el.getBoundingClientRect().height>=40),'Picker rows are labelled and touch sized');
    const labels=visibleTools.map(el=>el.querySelector('.gd-board-tool-name')),left=labels[0].getBoundingClientRect().left;
    assert(labels.every(el=>Math.abs(el.getBoundingClientRect().left-left)<1&&getComputedStyle(el).textAlign==='left'&&el.getBoundingClientRect().width>0),'All menu names share a left edge, including wrapped names');
    assert(visibleTools.every(el=>el.querySelector('.gd-board-tool-symbol svg')&&!el.querySelector('.gd-board-tool-plus')),'Consistent outline icons without redundant plus signs');
    const pr=picker.getBoundingClientRect();assert(pr.top>=br.top-1&&pr.bottom<=br.bottom+1&&pr.right<=br.right+1,'Category picker fits board');
    picker.querySelector('[data-board-picker-close]').click();
    assert(picker.hidden,'Picker closes independently');
  }
  // Reflow to a short landscape board; all eight category buttons stay visible.
  const oldHeight=board.style.height;board.style.height='320px';window.dispatchEvent(new Event('resize'));await tick();
  const shortRail=palette.getBoundingClientRect(),shortBoard=board.getBoundingClientRect();
  assert(palette.classList.contains('is-short')&&shortRail.bottom<=shortBoard.bottom+1&&shortRail.top>=shortBoard.top-1,'Compact rail fits a 320px board');
  groups.find(g=>g.dataset.boardGroup==='number').click();await tick();
  assert(picker.getBoundingClientRect().bottom<=shortBoard.bottom+1,'Short-screen picker remains contained');
  picker.querySelector('[data-board-picker-close]').click();board.style.height=oldHeight;window.dispatchEvent(new Event('resize'));await tick();
  groups.find(g=>g.dataset.boardGroup==='measure').click();await tick();
  document.querySelector('[data-board-add="clock"]').click();
  assert(picker.hidden,'Adding a widget closes the picker');
  groups.find(g=>g.dataset.boardGroup==='measure').click();await tick();
  document.querySelector('[data-board-add="money"]').click();
  await tick();
  let objects=[...document.querySelectorAll('[data-board-object]')];
  assert(objects.length===2,'Different manipulatives can coexist on one board');
  assert(TT99Goodies.compositionBoard.objects().length===2,'Board keeps independent object records');
  const clockSrc=objects[0].querySelector('iframe').getAttribute('src');
  assert(clockSrc.includes('?embed=1')&&clockSrc.endsWith('#clock'),'Clock runs as an isolated live board object');
  assert(objects[1].querySelector('iframe').getAttribute('src').includes('?embed=1#money'),'Money runs as an isolated live board object');

  const money=objects[1];
  for(let attempt=0;attempt<40&&!money.classList.contains('is-ready');attempt++)await tick(50);
  assert(money.classList.contains('is-ready'),'Money object reaches embedded ready state');
  assert(money.classList.contains('is-selected'),'Newest object is focused automatically');
  assert(parseFloat(getComputedStyle(money).borderTopWidth)<=1,'Focused object uses only a thin selection outline');
  assert(getComputedStyle(money).backgroundColor==='rgba(0, 0, 0, 0)','Board object frame stays transparent');
  const moneyFrame=money.querySelector('iframe');
  assert(getComputedStyle(moneyFrame).backgroundColor==='rgba(0, 0, 0, 0)','Embedded iframe surface stays transparent');
  assert(parseFloat(getComputedStyle(moneyFrame).borderTopLeftRadius)>=6,'Embedded manipulative surface keeps the same rounded corner treatment as its whiteboard frame');
  const quick=money.querySelector('[data-board-quick-actions]');
  assert(visible(quick),'Focused Money object exposes whiteboard-owned quick actions');
  const addMoney=[...quick.querySelectorAll('button')].find(button=>/Money/.test(button.textContent));
  assert(addMoney&&addMoney.getBoundingClientRect().height<=27,'Money add action is compact and contextual');
  const directDelete=money.querySelector('.gd-board-delete-direct');
  assert(visible(directDelete)&&directDelete.getBoundingClientRect().width<=30,'Focused object keeps delete directly available');
  const cover=money.querySelector('.gd-board-object-cover');cover.focus();
  assert(getComputedStyle(cover).outlineStyle==='none','Selecting an object does not leave a browser focus rectangle');
  const context=money.querySelector('[data-board-context]');
  assert(visible(context)&&context.getBoundingClientRect().width<=30,'Focused object exposes a tiny settings menu trigger');
  assert(getComputedStyle(money.querySelector('.gd-board-context-menu')).display==='none','Context actions stay hidden until requested');
  context.click();
  assert(visible(money.querySelector('.gd-board-context-menu')),'Context menu opens only after the focused-object button is pressed');
  const contextButtons=[...money.querySelectorAll('.gd-board-context-menu button')],visibleContextButtons=contextButtons.filter(visible);
  visibleContextButtons.forEach(button=>{
    const r=button.getBoundingClientRect();
    assert(r.width<=31&&r.height<=31,'Context action remains compact');
  });
  assert(visibleContextButtons.length===2,'Object overflow menu starts with only Settings and Lock when no history is available');
  assert(!money.querySelector('.gd-board-context-menu [data-board-delete]'),'Delete is not duplicated inside the overflow menu');

  const settings=money.querySelector('[data-board-settings]');
  settings.click();await tick();
  const floatingSettings=document.getElementById('gd-board-floating-controls');
  assert(money.classList.contains('has-settings'),'Context Settings marks the manipulative as having active settings');
  assert(visible(floatingSettings)&&/UK money settings/i.test(floatingSettings.textContent),'Context Settings opens a whiteboard-level floating palette outside the widget');
  const assertInspectorLayout=(panel,label)=>{
    const bounds=board.getBoundingClientRect(),r=panel.getBoundingClientRect(),head=panel.querySelector('[data-board-controls-drag]'),close=panel.querySelector('[data-board-controls-close]'),body=panel.querySelector('.gd-board-floating-controls-body'),c=close.getBoundingClientRect();
    assert(visible(panel)&&r.left>=bounds.left-2&&r.top>=bounds.top-2&&r.right<=bounds.right+2&&r.bottom<=bounds.bottom+2,'Inspector stays in available board: '+label+' '+JSON.stringify({board:[bounds.left,bounds.top,bounds.right,bounds.bottom],panel:[r.left,r.top,r.right,r.bottom],viewport:[innerWidth,innerHeight]}));
    assert(visible(close)&&c.left>=r.left-1&&c.right<=r.right+1&&c.top>=r.top-1&&c.bottom<=r.bottom+1,'Close control remains reachable: '+label);
    assert(head.querySelector('.gd-board-controls-grip')&&getComputedStyle(body).overflowY==='auto','Consistent drag header and scrolling body: '+label);
  };
  const floatingRect=floatingSettings.getBoundingClientRect();
  assert(floatingRect.width<=300&&floatingRect.height<=innerHeight*.7,'Floating settings palette stays compact enough to sit beside the maths');
  const boardBounds=document.getElementById('gd-mixed-board').getBoundingClientRect();assert(floatingRect.left>=boardBounds.left-1&&floatingRect.top>=boardBounds.top-1&&floatingRect.right<=boardBounds.right+1&&floatingRect.bottom<=boardBounds.bottom+1,'Settings inspector remains within the board');assert(floatingSettings.querySelector('.gd-board-controls-grip'),'Shared inspector has visible drag grip');assert(getComputedStyle(floatingSettings.querySelector('.gd-board-floating-controls-body')).overflowY==='auto','Inspector scrolls its body independently');
  const floatingHelp=floatingSettings.querySelector('.gd-help:not([role="status"])');
  if(floatingHelp)assert(getComputedStyle(floatingHelp).display==='none','Long instructional help is hidden in the compact whiteboard palette');
  assert(!money.classList.contains('has-context-menu'),'Settings closes the transient context menu');
  const floatingHead=floatingSettings.querySelector('[data-board-controls-drag]'),floatingBefore=floatingSettings.getBoundingClientRect();
  pointer(floatingHead,'pointerdown',floatingBefore.left+30,floatingBefore.top+15,39);
  pointer(document,'pointermove',floatingBefore.left+120,floatingBefore.top+85,39);
  pointer(document,'pointerup',floatingBefore.left+120,floatingBefore.top+85,39);
  const floatingAfter=floatingSettings.getBoundingClientRect();
  assert(Math.abs(floatingAfter.left-floatingBefore.left)>40||Math.abs(floatingAfter.top-floatingBefore.top)>30,'Floating settings palette can be dragged away from the manipulative');
  const panelTestHeight=board.style.height;board.style.height='320px';window.dispatchEvent(new Event('resize'));await tick(70);
  assertInspectorLayout(floatingSettings,'Money settings, short board');
  board.style.height=panelTestHeight;window.dispatchEvent(new Event('resize'));await tick(70);
  assertInspectorLayout(floatingSettings,'Money settings, restored board');
  floatingSettings.querySelector('[data-board-controls-close]').click();await tick();
  assert(!visible(floatingSettings)&&!money.classList.contains('has-settings'),'Floating settings palette closes independently without removing the widget');
  const helpFixture={title:'UK money',intro:'Count the coins.',steps:['Choose a coin','Add it to the board'],example:'Two 10p coins make 20p.',history:'UK currency uses pounds and pence.'};
  window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:money.querySelector('iframe').contentWindow,data:{type:'tt99-board-help',help:helpFixture}}));await tick(70);
  assert(visible(floatingSettings)&&floatingSettings.dataset.panelMode==='help'&&floatingSettings.getAttribute('aria-label')==='Manipulative help','Help opens through the shared board inspector with correct identity');
  assert(floatingSettings.querySelectorAll('.gd-board-help-steps li').length===2&&floatingSettings.querySelector('.gd-board-help-example').textContent.includes(helpFixture.example)&&!floatingSettings.querySelector('.gd-board-help-history').open,'Help preserves steps and example with optional history collapsed');
  floatingSettings.querySelector('[data-board-controls-close]').click();await tick();
  assert(!visible(floatingSettings)&&!money.classList.contains('has-settings'),'Help closes independently');
  context.click();
  assert(money.classList.contains('has-context-menu'),'Context menu can be reopened while the object remains focused');
  context.click();
  assert(!money.classList.contains('has-context-menu'),'Context menu can be dismissed without affecting the object');

  const beforeScale=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='money');
  const size=money.querySelector('[data-board-resize]');
  const sizeRect=size.getBoundingClientRect();
  pointer(size,'pointerdown',sizeRect.left+4,sizeRect.top+4,40);
  pointer(document,'pointermove',sizeRect.left-96,sizeRect.top-66,40);
  pointer(document,'pointerup',sizeRect.left-96,sizeRect.top-66,40);
  const scaled=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='money');
  assert(scaled.scale<beforeScale.scale,'Corner handle scales the whole manipulative down instead of reflowing a tiny webpage');
  assert(Math.abs((scaled.w/scaled.h)-(scaled.baseW/scaled.baseH))<0.02,'Whiteboard object scaling preserves the manipulative aspect ratio');
  assert(parseFloat(getComputedStyle(moneyFrame).width)===scaled.baseW,'Embedded manipulative keeps a stable logical width while the board scales it');

  const before=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='money');
  const move=money.querySelector('[data-board-move]');
  pointer(move,'pointerdown',100,100,41);
  pointer(document,'pointermove',137,146,41);
  pointer(document,'pointerup',137,146,41);
  const moved=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='money');
  assert(moved.x!==before.x||moved.y!==before.y,'Focused object moves from its small drag handle');
  assert(moved.x%10===0&&moved.y%10===0,'Object movement snaps cleanly to the dot grid');

  context.click();
  money.querySelector('[data-board-lock]').click();
  assert(!money.classList.contains('has-context-menu'),'Lock action closes the transient context menu');
  const locked=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='money');
  const lockedX=locked.x,lockedY=locked.y;
  pointer(move,'pointerdown',100,100,42);
  pointer(document,'pointermove',190,190,42);
  pointer(document,'pointerup',190,190,42);
  const afterLockedDrag=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='money');
  assert(afterLockedDrag.x===lockedX&&afterLockedDrag.y===lockedY,'Lock prevents accidental whole-object movement');

  const snap=document.getElementById('gd-board-snap');
  snap.click();
  assert(snap.getAttribute('aria-pressed')==='false','Snap can be disabled from a compact board control');
  snap.click();
  assert(snap.getAttribute('aria-pressed')==='true','Snap can be restored');

  const viewport=document.getElementById('gd-board-viewport');
  viewport.scrollLeft=180;viewport.scrollTop=160;
  const panBefore=TT99Goodies.compositionBoard.viewport();
  pointer(canvas,'pointerdown',700,650,44);
  pointer(document,'pointermove',620,580,44);
  pointer(document,'pointerup',620,580,44);
  const panAfter=TT99Goodies.compositionBoard.viewport();
  assert(panAfter.left>panBefore.left&&panAfter.top>panBefore.top,'Dragging empty board space pans the large whiteboard naturally');
  assert(!board.classList.contains('is-panning'),'Board leaves grab state when panning ends');

  directDelete.click();
  objects=[...document.querySelectorAll('[data-board-object]')];
  assert(objects.length===1,'Direct Delete removes only the focused manipulative');

  document.querySelector('[data-board-add="number-line"]').click();
  await tick();
  const nlRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='number-line');
  const nlFrame=nlRecord&&document.querySelector('[data-board-object="'+nlRecord.id+'"]');
  for(let attempt=0;attempt<40&&nlFrame&&!nlFrame.classList.contains('is-ready');attempt++)await tick(50);
  assert(nlFrame&&nlFrame.classList.contains('is-ready'),'Number Line reaches embedded ready state');
  const nlQuick=[...nlFrame.querySelectorAll('[data-board-quick-actions] button')];
  const nlLabels=nlQuick.map(button=>button.textContent.trim());
  assert(nlLabels.includes('+ Marker')&&nlLabels.includes('− Item')&&nlLabels.includes('+ Relation')&&nlLabels.includes('+ Line'),'Number Line exposes add/delete Marker, Relationship and Line construction actions directly');
  nlQuick.find(button=>button.textContent.trim()==='+ Marker').click();
  await tick();
  const nlStage=nlFrame.querySelector('iframe').contentDocument.getElementById('gd-stage');
  assert(nlStage.classList.contains('is-add-marker-mode'),'Number Line Marker action immediately enters place-a-marker mode');
  const hint=document.getElementById('gd-board-hint');
  assert(visible(hint)&&/Tap .*number line/i.test(hint.textContent),'Multi-step Number Line action explains what to do next');
  const nlSettings=nlFrame.querySelector('[data-board-settings]');nlSettings.click();await tick();
  const nlDoc=nlFrame.querySelector('iframe').contentDocument;
  assert(nlDoc.querySelector('[data-nl-active-line-top]'),'Expanded Number Line settings keep the active-line selector at the top');
  const nlFloating=document.getElementById('gd-board-floating-controls');
  assert(visible(nlFloating)&&nlFloating.querySelector('[data-nl-active-line-top]'),'Number Line settings are proxied into the floating whiteboard palette');
  nlSettings.click();await tick();
  nlFrame.querySelector('[data-board-quick-actions] button[aria-label="Choose a challenge"]').click();await tick();
  assert(nlFloating.classList.contains('is-challenge-launcher'),'Frame Challenge uses compact launcher styling');
  assert(!nlFloating.querySelector('[data-nl-active-line-top],.nl-workflow-tabs,#nl-generate'),'Quick launcher does not duplicate setup, workflow tabs or Generate');
  assert(nlFloating.querySelector('[data-gd-random-scope="all"]'),'Random all is directly available');
  nlFloating.querySelector('[data-nl-challenge-cat="calculate"]').click();await tick();
  assert(nlFloating.querySelector('[data-gd-random-scope="calculate"]'),'Random category is directly available after one category tap');
  nlFloating.querySelector('[data-nl-challenge-type="jump"]').click();await tick(100);
  assert(!visible(nlFloating),'Choosing a specific question generates and closes in one tap');
  assert(nlDoc.querySelector('.gd-challenge-banner'),'Specific question is generated without separate Generate button');
  nlDoc.querySelector('[data-challenge-action="end"]').click();await tick();
  nlFrame.querySelector('[data-board-quick-actions] button[aria-label="Choose a challenge"]').click();await tick();
  nlFloating.querySelector('[data-board-launcher-settings]').click();await tick();
  assert(!nlFloating.classList.contains('is-challenge-launcher')&&nlFloating.querySelector('.gd-challenge-tabs'),'Full standard and custom challenge settings remain accessible');
  nlFloating.querySelector('[data-board-controls-close]').click();await tick();
  nlDoc.querySelector('[data-nl-workflow="challenge"]').click();
  nlDoc.querySelector('[data-nl-challenge-cat="compare"]').click();
  nlDoc.querySelector('[data-nl-challenge-type="order-markers"]').click();
  nlDoc.getElementById('nl-generate').click();await tick(100);
  const orderInput=nlDoc.querySelector('[data-challenge-response]');orderInput.click();
  const orderPad=nlDoc.querySelector('.gd-touch-keypad');
  const orderAnswer=nlDoc.defaultView.TT99Goodies.lessonState.capture('number-line').model.state.challenge.answer;
  for(const letter of orderAnswer.match(/[ABC]/g))orderPad.querySelector('[data-gd-touch-key="'+letter+'"]').click();
  orderPad.querySelector('[data-gd-touch-check]').click();await tick(100);
  assert(nlDoc.querySelector('.nl-challenge-feedback.is-correct'),'Ordering challenge can be solved entirely using touch letter keys');
  nlDoc.querySelector('[data-challenge-action="end"]').click();await tick();
  // Generate through the actual teacher controls, not a synthetic question.
  nlDoc.querySelector('[data-nl-workflow="challenge"]').click();
  nlDoc.querySelector('[data-nl-challenge-cat="calculate"]').click();
  for(const type of ['jump','missing-start','repeated-jumps']){
    nlDoc.querySelector('[data-nl-challenge-type="'+type+'"]').click();
    nlDoc.getElementById('nl-generate').click();await tick(100);
    const stage=nlDoc.getElementById('gd-stage');
    assert(stage.querySelector('.gd-challenge-kicker').textContent.trim()==='Challenge','Standard challenge heading: '+type);
    assert(stage.querySelectorAll('.nl-challenge-jump').length===0,'Unsolved calculation never draws the answer-bearing jump: '+type);
    assert(stage.querySelectorAll('.nl-svg-marker--challenge-jump').length===1,'Unsolved calculation shows only the known marker: '+type);
    assert(stage.querySelectorAll('[data-challenge-action="end"],[data-nmb-v7-exit]').length===1,'Exactly one challenge exit: '+type);
    const model=nlDoc.defaultView.TT99Goodies.lessonState.capture('number-line').model.state;
    const input=stage.querySelector('[data-challenge-response]');
    input.click();await tick();
    const pad=nlDoc.querySelector('.gd-touch-keypad');
    assert(pad,'Numeric Number Line answer opens the touch keypad');
    pad.querySelector('[data-gd-touch-key="7"]').click();
    assert(input.value==='7','Touch keypad feeds the native answer field');
    pad.querySelector('[data-gd-touch-close]').click();
    input.value=model.challenge.answer;input.dispatchEvent(new nlDoc.defaultView.Event('input',{bubbles:true}));
    stage.querySelector('[data-challenge-check]').click();await tick(100);
    assert(stage.querySelectorAll('.nl-challenge-jump').length>0,'Correct answer shows the worked jump: '+type);
    assert(!stage.querySelector('.gd-challenge-reveal'),'Reveal is redundant after a correct answer: '+type);
    stage.querySelector('[data-challenge-action="end"]').click();await tick(50);
    nlDoc.querySelector('[data-nl-workflow="challenge"]').click();
    nlDoc.querySelector('[data-nl-challenge-cat="calculate"]').click();
  }
  TT99Goodies.compositionBoard.remove(nlRecord.id);

  const firstClockRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='clock');
  const firstClockFrame=firstClockRecord&&document.querySelector('[data-board-object="'+firstClockRecord.id+'"]');
  for(let attempt=0;attempt<40&&firstClockFrame&&!firstClockFrame.classList.contains('is-ready');attempt++)await tick(50);
  assert(firstClockFrame&&firstClockFrame.classList.contains('is-ready'),'First Clock reaches embedded ready state');
  TT99Goodies.compositionBoard.select(firstClockRecord.id);await tick();
  const firstClockDoc=firstClockFrame.querySelector('iframe').contentDocument;
  assert(firstClockDoc.querySelector('[data-cl-select-stage="0"]').textContent.includes('Clock A'),'First board clock starts as Clock A');
  const firstClockQuick=[...firstClockFrame.querySelectorAll('[data-board-quick-actions] button')];
  const addClockInsideFirst=firstClockQuick.find(button=>button.textContent.trim()==='+ Clock');
  assert(addClockInsideFirst,'Clock exposes Add Clock directly on its whiteboard frame');
  addClockInsideFirst.click();await tick();
  assert(firstClockDoc.querySelectorAll('.gd-clock-card').length===2,'Frame Add Clock creates a comparison clock in the same widget');
  assert(firstClockDoc.querySelector('[data-cl-select-stage="1"]').textContent.includes('Clock B'),'Internal Add Clock allocates Clock B');

  document.querySelector('[data-board-add="clock"]').click();await tick();
  const extraClockRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='clock'&&String(x.id)!==String(firstClockRecord.id));
  const extraClockFrame=extraClockRecord&&document.querySelector('[data-board-object="'+extraClockRecord.id+'"]');
  for(let attempt=0;attempt<40&&extraClockFrame&&!extraClockFrame.classList.contains('is-ready');attempt++)await tick(50);
  assert(extraClockFrame&&extraClockFrame.classList.contains('is-ready'),'Palette-added Clock reaches embedded ready state');
  const extraClockDoc=extraClockFrame.querySelector('iframe').contentDocument;
  assert(extraClockDoc.querySelector('[data-cl-select-stage="0"]').textContent.includes('Clock C'),'Separate palette Clock uses the next board-wide label, Clock C');
  const clockQuick=[...extraClockFrame.querySelectorAll('[data-board-quick-actions] button')];
  const addClock=clockQuick.find(button=>button.textContent.trim()==='+ Clock');
  assert(addClock,'Separate Clock keeps Add Clock available inside its own widget');
  addClock.click();await tick();
  assert(extraClockDoc.querySelectorAll('.gd-clock-card').length===2,'Separate widget can still add a comparison clock internally');
  assert(extraClockDoc.querySelector('[data-cl-select-stage="1"]').textContent.includes('Clock D'),'Internal Add Clock continues the board-wide sequence with Clock D');
  TT99Goodies.compositionBoard.remove(extraClockRecord.id);

  document.querySelector('[data-board-add="place-value"]').click();await tick();
  const pvRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='place-value');
  const pvFrame=pvRecord&&document.querySelector('[data-board-object="'+pvRecord.id+'"]');
  for(let attempt=0;attempt<40&&pvFrame&&!pvFrame.classList.contains('is-ready');attempt++)await tick(50);
  assert(pvFrame&&pvFrame.classList.contains('is-ready'),'Place Value reaches embedded ready state');
  assert(pvRecord.baseW>=800,'Place Value receives a wider logical whiteboard frame so column controls have breathing room');
  const pvIframe=pvFrame.querySelector('iframe'),pvDoc=pvIframe.contentDocument,pvWin=pvIframe.contentWindow;
  const pvSettings=pvFrame.querySelector('[data-board-settings]');pvSettings.click();await tick();
  const pvFloating=document.getElementById('gd-board-floating-controls');
  const pvRange=pvFloating.querySelector('#pv-range');
  assert(visible(pvFloating)&&pvRange,'Place Value exposes Visible place range through the floating whiteboard settings palette');
  assert(!pvFloating.querySelector('[data-pv-workflow="challenge"]')&&!pvFloating.querySelector('[data-pv-workflow="export"]'),'Place Value settings palette contains Setup / Teach only; Challenge and Export are not duplicated there');
  const pvTabs=[...pvFloating.querySelectorAll('.pv-mode-tabs>.gd-btn')];
  assert(pvTabs.length===2&&pvTabs.every(button=>getComputedStyle(button).whiteSpace==='nowrap'),'Place Value Setup and Teach/play stay on one compact row without wrapping');
  const pvQuickInput=pvFloating.querySelector('#pv-value');
  assert(pvQuickInput,'Floating Place Value settings exposes Quick setup number');
  const pvTotalBeforeDraft=pvDoc.getElementById('pv-total').textContent;
  pvQuickInput.focus();
  const pvInputNode=pvQuickInput;
  pvQuickInput.value='12';pvQuickInput.dispatchEvent(new Event('input',{bubbles:true}));await tick();
  pvQuickInput.value='123';pvQuickInput.dispatchEvent(new Event('input',{bubbles:true}));await tick();
  assert(document.activeElement===pvInputNode&&pvFloating.querySelector('#pv-value')===pvInputNode,'Quick setup number keeps the same focused input node across multiple keystrokes');
  assert(pvDoc.getElementById('pv-value').value==='123','Floating quick-number typing is forwarded to the live Place Value input without rebuilding the panel');
  assert(pvDoc.getElementById('pv-total').textContent===pvTotalBeforeDraft,'Uncommitted quick-number typing does not change the represented number');
  const draftStage=pvDoc.getElementById('gd-stage'),draftWidth=draftStage.style.width;
  draftStage.style.width=Math.max(320,Math.floor(draftStage.getBoundingClientRect().width)-48)+'px';
  await tick(150);draftStage.style.width=draftWidth;await tick(150);
  assert(pvDoc.getElementById('pv-value').value==='123'&&pvFloating.querySelector('#pv-value')===pvInputNode&&pvInputNode.value==='123','Quick-number draft survives actual embedded stage resize and refresh');
  pvFloating.querySelector('#pv-build').click();await tick(100);
  assert(Number(pvDoc.getElementById('pv-total').textContent.replace(/,/g,''))===123,'Floating Build commits the preserved draft to the actual counter board');
  pvRange.value='thousands';pvRange.dispatchEvent(new Event('change',{bubbles:true}));await tick();
  assert(pvDoc.getElementById('pv-range').value==='thousands','Changing place range in the floating palette updates the live Place Value widget');
  assert(pvDoc.querySelectorAll('.gd-pv-column').length===4,'Whiteboard Place Value can show a compact 1,000 → 1 four-column board');
  pvSettings.click();await tick();

  let pvQuick=[...pvFrame.querySelectorAll('[data-board-quick-actions] button')];
  const challengePV=pvQuick.find(button=>/^Challenge/.test(button.textContent.trim()));
  assert(challengePV,'Place Value exposes Challenge as a direct whiteboard frame action');
  const pvOriginal=JSON.stringify(pvDoc.defaultView.TT99Goodies.lessonState.capture('place-value').model.diagram);
  challengePV.click();await tick();
  assert(visible(pvFloating),'Frame Challenge opens the common challenge picker');
  assert(!pvDoc.querySelector('.gd-pv-activity--game'),'Opening Challenge does not replace the teaching board');
  pvFloating.querySelector('[data-gd-native-random="all"]').click();await tick();
  assert(!visible(pvFloating),'Generating a challenge closes the picker');
  const pvGame=pvDoc.querySelector('.gd-pv-activity--game');
  assert(pvGame,'Random-all generates an active Place Value pupil task');
  assert(pvGame.classList.contains('gd-native-challenge'),'Place Value uses the shared challenge presentation');
  assert(pvGame.querySelector('.gd-pv-activity-head span').textContent.trim()==='CHALLENGE','Place Value uses the common challenge heading');
  assert(pvGame.querySelector('[data-pv-activity-exit]'),'Place Value has a direct challenge exit');
  const pvRepresentationView=pvDoc.querySelector('.gd-pv-board-wrap,.gd-pv-abacus');
  const pvChallengeGap=Math.round(pvRepresentationView.getBoundingClientRect().top-pvGame.getBoundingClientRect().bottom);
  assert(pvChallengeGap>=6&&pvChallengeGap<=16,'Place Value challenge card keeps a small fixed gap before the table: '+pvChallengeGap+'px');
  const livePvRecord=()=>TT99Goodies.compositionBoard.objects().find(x=>String(x.id)===String(pvRecord.id));
  const pvBaseBeforeProbe=livePvRecord().baseH;
  const pvFitProbe=pvDoc.createElement('div');
  pvFitProbe.style.height='220px';pvFitProbe.style.minHeight='220px';pvFitProbe.style.flex='0 0 220px';pvFitProbe.style.width='10px';
  pvDoc.getElementById('gd-stage').appendChild(pvFitProbe);
  pvFitProbe.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  await tick(180);
  const pvBaseWithProbe=livePvRecord().baseH;
  assert(pvBaseWithProbe>pvBaseBeforeProbe+150,'Place Value auto-fit grows when real embedded content becomes taller: '+pvBaseBeforeProbe+' → '+pvBaseWithProbe+' (probe '+pvFitProbe.getBoundingClientRect().height+'px)');
  pvFitProbe.remove();
  pvDoc.getElementById('gd-stage').dispatchEvent(new MouseEvent('click',{bubbles:true}));
  await tick(180);
  assert(livePvRecord().baseH<pvBaseWithProbe-150,'Place Value auto-fit shrinks again after tall content is removed');
  const pvChallengeKinds=['build','exact','regroup','same','read','hidden','digit','add'];
  assert(pvChallengeKinds.includes(pvGame.dataset.pvActivityKind),'Random frame Challenge chooses from the full pupil-task set');
  assert(pvDoc.querySelector('[data-pv-activity-check]')&&pvDoc.querySelector('[data-pv-activity-another]'),'Generated pupil challenge exposes Check and Another directly on the board');
  if(['build','exact'].includes(pvGame.dataset.pvActivityKind))assert(pvDoc.querySelectorAll('[data-gd-object]').length===0,'Build/Exact random challenges start with an empty pupil board');
  else if(pvGame.dataset.pvActivityKind==='add'){
    const model=pvWin.TT99Goodies.lessonState.capture('place-value').model;
    const originalMode=JSON.parse(pvOriginal).representationMode;
    const mode=model.diagram.representationMode;
    assert(mode===originalMode,'Random Addition preserves the teacher-selected representation');
    assert((mode==='abacus'||mode==='both')===!!pvDoc.querySelector('.gd-pv-abacus'),'Addition shows the selected bead representation');
    assert((mode==='counters'||mode==='both')===!!pvDoc.querySelector('.gd-pv-board-wrap'),'Addition shows the selected counter representation');
    const displayed=Number((pvDoc.getElementById('pv-total').textContent||'').replace(/,/g,''));
    assert(Number.isFinite(model.additionA)&&displayed===model.additionA,'Random Addition starts from the exact first addend');
    if(mode!=='abacus')assert(pvDoc.querySelectorAll('#pv-canvas [data-gd-object]').length===model.paperActivityStart.reduce((a,b)=>a+b,0),'Addition renders every starting counter');
    if(mode!=='counters')assert([...pvDoc.querySelectorAll('.gd-pv-abacus-rod')].every((rod,i)=>rod.querySelectorAll('.gd-pv-abacus-bead.is-active').length===model.paperActivityStart[i]),'Addition renders the starting digits on the bead frame');
  }
  else assert(pvDoc.querySelectorAll('[data-gd-object]').length>0,'Interpret/regroup/same-value random challenges start with a meaningful board representation');

  const challengeKindBefore=pvGame.dataset.pvActivityKind;
  const challengePromptBefore=pvGame.querySelector('.gd-pv-activity-head strong')?.textContent||'';
  const challengeObjectsBefore=pvDoc.querySelectorAll('[data-gd-object]').length;
  let pvChallengeExportSvg=null;
  const pvOldChallengeSvg=pvWin.TT99Goodies.exportTools.downloadSvg;
  pvWin.TT99Goodies.exportTools.downloadSvg=(svg)=>{pvChallengeExportSvg=svg.cloneNode(true)};
  const pvChallengeExportButton=pvFrame.querySelector('[data-board-export]');
  pvChallengeExportButton.click();await tick();
  pvFrame.querySelector('[data-board-export-menu] [data-board-export-kind="svg"]').click();await tick();
  const challengeGameAfterExport=pvDoc.querySelector('.gd-pv-activity--game');
  assert(pvChallengeExportSvg&&pvChallengeExportSvg.dataset.worksheetCard==='1','Frame share export produces a worksheet for the current active Place Value challenge');
  assert(challengeGameAfterExport&&challengeGameAfterExport.dataset.pvActivityKind===challengeKindBefore,'Frame share export does not replace the current Place Value challenge');
  assert((challengeGameAfterExport.querySelector('.gd-pv-activity-head strong')?.textContent||'')===challengePromptBefore,'Frame share export preserves the exact current challenge prompt');
  assert(pvDoc.querySelectorAll('[data-gd-object]').length===challengeObjectsBefore,'Frame share export preserves the current challenge representation');
  pvWin.TT99Goodies.exportTools.downloadSvg=pvOldChallengeSvg;

  pvDoc.querySelector('[data-pv-activity-exit]').click();await tick();
  const restoredPV=pvDoc.defaultView.TT99Goodies.lessonState.capture('place-value').model.diagram;
  const initialPV=JSON.parse(pvOriginal);
  const pvCounts=d=>d.tokens.reduce((out,t)=>(out[t.place]=(out[t.place]||0)+1,out),{});
  assert(JSON.stringify(pvCounts(restoredPV))===JSON.stringify(pvCounts(initialPV))&&restoredPV.representationMode===initialPV.representationMode,'Exit challenge restores original Place Value representation and counts');
  const repControls=[...pvDoc.querySelectorAll('[data-pv-representation]')];
  assert(repControls.length===3,'Whiteboard Place Value settings exposes Counters / Abacus / Both');
  pvDoc.querySelector('[data-pv-representation="abacus"]').click();await tick();
  assert(pvDoc.querySelector('.gd-pv-abacus')&&!pvDoc.querySelector('.gd-pv-board-wrap'),'Whiteboard can switch the live Place Value widget into Abacus mode');
  pvDoc.querySelector('[data-pv-representation="both"]').click();await tick();
  assert(pvDoc.querySelector('.gd-pv-abacus')&&pvDoc.querySelector('.gd-pv-board-wrap'),'Whiteboard Both mode renders linked counters and abacus together');
  pvDoc.querySelector('[data-pv-representation="counters"]').click();await tick();
  const pvSetupValue=pvDoc.getElementById('pv-value');
  pvSetupValue.value='20';
  pvDoc.getElementById('pv-build').click();await tick();

  let pvExportSvg=null,pvExportName='';
  const pvOldSvg=pvWin.TT99Goodies.exportTools.downloadSvg;
  pvWin.TT99Goodies.exportTools.downloadSvg=(svg,name)=>{pvExportSvg=svg.cloneNode(true);pvExportName=name};
  const pvExportButton=pvFrame.querySelector('[data-board-export]');
  assert(pvExportButton,'Selected Place Value frame has a dedicated paper-export button');
  pvExportButton.click();await tick();
  const pvExportMenu=pvFrame.querySelector('[data-board-export-menu]');
  assert(visible(pvExportMenu)&&pvExportMenu.querySelector('[data-board-export-kind="svg"]'),'Frame export opens compact Copy / PNG / SVG / Print choices');
  pvExportMenu.querySelector('[data-board-export-kind="svg"]').click();await tick();
  assert(pvExportSvg&&pvExportSvg.dataset.pvExport==='board'&&/place-value/.test(pvExportName),'Frame SVG export delegates to the live clean Place Value export rather than capturing whiteboard chrome');
  pvWin.TT99Goodies.exportTools.downloadSvg=pvOldSvg;

  const pvTens=[...pvDoc.querySelectorAll('[data-gd-object][data-pv-place="2"]')][0]||[...pvDoc.querySelectorAll('[data-gd-object]')].find(el=>Number(el.dataset.pvPlace)<pvDoc.querySelectorAll('.gd-pv-column').length-1);
  const pvr=pvTens.getBoundingClientRect();
  pointer(pvTens,'pointerdown',pvr.left+pvr.width/2,pvr.top+pvr.height/2,55);
  pointer(pvTens,'pointerup',pvr.left+pvr.width/2,pvr.top+pvr.height/2,55);await tick(100);
  pvQuick=[...pvFrame.querySelectorAll('[data-board-quick-actions] button')];
  const splitPV=pvQuick.find(button=>button.textContent.includes('Split 1→10'));
  assert(splitPV,'Place Value exposes Split 1→10 directly on the selected whiteboard widget');
  const pvBefore=Number((pvDoc.getElementById('pv-total').textContent||'').replace(/,/g,''));
  splitPV.click();await tick();
  const pvAfterSplit=Number((pvDoc.getElementById('pv-total').textContent||'').replace(/,/g,''));
  assert(Math.abs(pvAfterSplit-pvBefore)<0.00001,'Whiteboard Split 1→10 preserves represented value');
  pvQuick=[...pvFrame.querySelectorAll('[data-board-quick-actions] button')];
  const exchangePV=pvQuick.find(button=>button.textContent.includes('Exchange 10→1'));
  assert(exchangePV,'After splitting, Place Value exposes Exchange 10→1 directly on the frame');
  exchangePV.click();await tick();
  const pvAfterExchange=Number((pvDoc.getElementById('pv-total').textContent||'').replace(/,/g,''));
  assert(Math.abs(pvAfterExchange-pvBefore)<0.00001,'Whiteboard Exchange 10→1 restores the grouped representation without changing value');

  const fakeReveal=pvDoc.createElement('button');
  fakeReveal.type='button';fakeReveal.dataset.boardAction='reveal';fakeReveal.textContent='Reveal answer';
  fakeReveal.style.position='fixed';fakeReveal.style.left='-9999px';fakeReveal.style.top='0';
  fakeReveal.onclick=()=>{fakeReveal.textContent=fakeReveal.textContent.includes('Reveal')?'Hide answer':'Reveal answer'};
  pvDoc.body.appendChild(fakeReveal);
  pvDoc.body.dispatchEvent(new MouseEvent('click',{bubbles:true}));await tick();
  pvQuick=[...pvFrame.querySelectorAll('[data-board-quick-actions] button')];
  const revealPV=pvQuick.find(button=>/Reveal answer/i.test(button.textContent));
  assert(revealPV,'Place Value whiteboard bridge exposes a live Reveal answer target as a direct frame action');
  revealPV.click();await tick();
  pvQuick=[...pvFrame.querySelectorAll('[data-board-quick-actions] button')];
  assert(pvQuick.some(button=>/Hide answer/i.test(button.textContent)),'Whiteboard answer action mirrors the live Reveal / Hide state');
  fakeReveal.remove();
  pvDoc.body.dispatchEvent(new MouseEvent('click',{bubbles:true}));await tick();
  TT99Goodies.compositionBoard.remove(pvRecord.id);

  document.querySelector('[data-board-add="abacus"]').click();await tick();
  const abRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='abacus');
  const abFrame=abRecord&&document.querySelector('[data-board-object="'+abRecord.id+'"]');
  for(let attempt=0;attempt<40&&abFrame&&!abFrame.classList.contains('is-ready');attempt++)await tick(50);
  assert(abFrame&&abFrame.classList.contains('is-ready'),'Classical Abacus reaches embedded ready state');
  assert(abRecord.baseW>=740,'Abacus receives enough width for the place-value rods');
  const abIframe=abFrame.querySelector('iframe'),abDoc=abIframe.contentDocument,abWin=abIframe.contentWindow;
  assert(abDoc.querySelector('.gd-ab-frame--western')&&abDoc.querySelectorAll('[data-ab-col]').length===5&&abDoc.querySelectorAll('[data-ab-bead]').length===50,'Whiteboard Abacus renders five Western rows of ten physical beads');

  const abSettings=abFrame.querySelector('[data-board-settings]');abSettings.click();await tick();
  const abFloating=document.getElementById('gd-board-floating-controls');
  assert(visible(abFloating)&&abFloating.querySelector('#ab-rows')&&!abFloating.querySelector('#ab-kind')&&abFrame.querySelector('[data-board-mode-picker] select').options.length===8,'Abacus exposes place-value column and instrument settings on the whiteboard');
  const visibleAbWorkflows=[...abFloating.querySelectorAll('[data-ab-workflow]')].filter(visible).map(b=>b.textContent.trim());
  assert(visibleAbWorkflows.includes('Setup')&&visibleAbWorkflows.includes('Teach / play')&&!visibleAbWorkflows.includes('Challenge')&&!visibleAbWorkflows.includes('Export'),'Embedded Abacus keeps Setup / Teach controls and removes duplicate Challenge / Export tabs');
  abSettings.click();await tick();

  abDoc.querySelector('[data-ab-bead="4:unit:0"]').click();await tick();
  assert(Number(abDoc.querySelector('[data-ab-total]').textContent)===1,'Whiteboard Western abacus moves its ones bead into the counted group');
  let abQuick=[...abFrame.querySelectorAll('[data-board-quick-actions] button')];
  const abClear=abQuick.find(button=>button.textContent.trim()==='Clear');
  assert(abClear,'Whiteboard Abacus exposes a contextual Clear frame action');
  abClear.click();await tick();
  assert(Number(abDoc.querySelector('[data-ab-total]').textContent)===0,'Whiteboard frame Clear resets every place-value row');
  abQuick=[...abFrame.querySelectorAll('[data-board-quick-actions] button')];
  const challengeAb=abQuick.find(button=>/^Challenge/.test(button.textContent.trim()));
  assert(challengeAb,'Abacus exposes a direct random Challenge frame action');
  abDoc.querySelector('[data-ab-bead="4:unit:2"]').click();await tick();
  const originalAb=abWin.TT99Goodies.lessonState.capture('abacus').model.counts;
  challengeAb.click();await tick();
  const abPicker=document.getElementById('gd-board-floating-controls')||document.querySelector('.gd-board-floating-controls');
  assert(abDoc.querySelector('[data-gd-native-random="all"]'),'Frame Challenge opens Abacus random and category options');
  abPicker.querySelector('[data-gd-native-random="all"]').click();await tick();
  assert(abDoc.querySelector('.gd-ab-task'),'Random-all starts an Abacus pupil task');
  assert(abDoc.querySelector('[data-ab-total]').textContent.trim()==='?','Abacus pupil challenge hides the live total');

  let abExportSvg=null,abExportName='';
  const abOldSvg=abWin.TT99Goodies.exportTools.downloadSvg;
  abWin.TT99Goodies.exportTools.downloadSvg=(svg,name)=>{abExportSvg=svg.cloneNode(true);abExportName=name};
  const abExportButton=abFrame.querySelector('[data-board-export]');
  assert(abExportButton,'Abacus uses the universal whiteboard export control');
  abExportButton.click();await tick();
  const abExportMenu=abFrame.querySelector('[data-board-export-menu]');
  abExportMenu.querySelector('[data-board-export-kind="svg"]').click();await tick();
  assert(abExportSvg&&abExportSvg.dataset.worksheetCard==='1'&&abExportSvg.querySelector('[data-ab-export-frame="1"]'),'Abacus frame export produces a clean worksheet containing the new place-value frame');
  assert(/^abacus-/.test(abExportName),'Abacus whiteboard export has a reusable filename');
  abWin.TT99Goodies.exportTools.downloadSvg=abOldSvg;
  abDoc.querySelector('[data-ab-exit]').click();await tick();
  assert(JSON.stringify(abWin.TT99Goodies.lessonState.capture('abacus').model.counts)===JSON.stringify(originalAb),'Exiting Abacus challenge restores original bead arrangement');
  const deviceSelector=abDoc.getElementById('ab-kind');deviceSelector.value='pascaline';deviceSelector.dispatchEvent(new abWin.Event('change',{bubbles:true}));await tick();
  const pascalOriginal=abWin.TT99Goodies.lessonState.capture('abacus').model;
  abDoc.querySelector('[data-ab-history-operation="subtract"]').click();await tick();
  let pascalTask=abWin.TT99Goodies.lessonState.capture('abacus').model.historyChallenge;
  assert(pascalTask.operation==='subtract'&&pascalTask.start-pascalTask.amount===pascalTask.target,'Pascaline subtraction launcher produces valid subtraction');
  abDoc.querySelector('[data-ab-history-another]').click();await tick();
  pascalTask=abWin.TT99Goodies.lessonState.capture('abacus').model.historyChallenge;
  assert(pascalTask.operation==='subtract','Another retains subtraction scope');
  abDoc.querySelector('[data-ab-history-reveal]').click();await tick();
  assert(abDoc.querySelector('[data-ab-history-check]').disabled&&!abDoc.querySelector('[data-ab-history-reveal]'),'Revealed historical challenge does not offer redundant checking');
  abDoc.querySelector('[data-ab-history-end]').click();await tick();
  const restoredPascal=abWin.TT99Goodies.lessonState.capture('abacus').model;
  assert(JSON.stringify(restoredPascal.pascalDigits)===JSON.stringify(pascalOriginal.pascalDigits)&&restoredPascal.pascalOperation===pascalOriginal.pascalOperation,'Exit restores original Pascaline state');
  TT99Goodies.compositionBoard.remove(abRecord.id);

  document.querySelector('[data-board-add="randomiser"]').click();await tick();
  const randomRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='randomiser');
  const randomFrame=randomRecord&&document.querySelector('[data-board-object="'+randomRecord.id+'"]');
  for(let attempt=0;attempt<40&&randomFrame&&!randomFrame.classList.contains('is-ready');attempt++)await tick(50);
  const go=[...randomFrame.querySelectorAll('[data-board-quick-actions] button')].find(button=>/Roll|Spin|Go/i.test(button.textContent));
  assert(go,'Dice / Spinner exposes its primary Roll or Spin action directly on the frame');
  const randomIframe=randomFrame.querySelector('iframe'),randomWin=randomIframe.contentWindow;
  let randomExportSvg=null,randomExportName='';
  const randomOldSvg=randomWin.TT99Goodies.exportTools.downloadSvg;
  randomWin.TT99Goodies.exportTools.downloadSvg=(svg,name)=>{randomExportSvg=svg.cloneNode(true);randomExportName=name};
  const randomExportButton=randomFrame.querySelector('[data-board-export]');
  assert(randomExportButton,'Randomiser uses the universal frame export control');
  randomExportButton.click();await tick();
  const randomExportMenu=randomFrame.querySelector('[data-board-export-menu]');
  randomExportMenu.querySelector('[data-board-export-kind="svg"]').click();await tick();
  assert(randomExportSvg&&/randomiser-dice/.test(randomExportName),'Randomiser frame export produces a clean vector paper result');
  randomWin.TT99Goodies.exportTools.downloadSvg=randomOldSvg;
  assert(TT99Goodies.publishing.supports('randomiser')&&!TT99Goodies.publishing.canGenerate('randomiser'),'Randomiser is available for current illustration capture only');
  randomExportButton.click();await tick();
  assert(randomExportMenu.querySelector('[data-board-export-kind="add-document"]')&&!randomExportMenu.querySelector('[data-board-export-kind="generate-document"]'),'Randomiser offers current item publishing without unsupported challenge generation');
  randomExportMenu.querySelector('[data-board-export-kind="add-document"]').click();await tick();
  const publisher=document.getElementById('gd-publishing-editor');
  assert(publisher.open&&publisher.querySelector('.gd-pub-preview svg')?.textContent.includes('Dice result'),'Randomiser illustration appears in the shared worksheet preview');
  publisher.querySelector('[data-pub-teacher]').click();await tick();
  assert(!publisher.querySelector('[data-worksheet-answer="annex"]'),'An illustration alone does not create a spurious answer annex');
  publisher.querySelector('[data-pub-builder]').click();await tick();
  const randomSource=publisher.querySelector('[data-pub-add-source="randomiser"]');
  assert(randomSource.disabled&&randomSource.textContent.includes('Current item only'),'Automatic builder explains why Randomiser is not a challenge source');
  publisher.querySelector('[data-pub-back]').click();await tick();
  publisher.querySelector('[data-pub-remove]').click();await tick();
  publisher.querySelector('[data-pub-close]').click();
  TT99Goodies.compositionBoard.remove(randomRecord.id);
  // Review navigation and print versions use the actual generated page set.
  {
    const P=TT99Goodies.publishing,draft=P.createDocument();
    draft.generate('geoboard',{gridSize:9},1,'build-area',()=>0.15);
    draft.generate('times-table',{},1,'find-total',()=>0.2);
    P.openEditor(draft);
    const dialog=document.getElementById('gd-publishing-editor');
    assert(dialog.querySelector('.gd-pub-review-count').textContent.includes('2 / 80'),'Review shows the document item count');
    assert(!dialog.querySelector('.gd-pub-sheet.is-annex')&&dialog.querySelector('[data-pub-jump-answers]').hidden,'Pupil version contains no annex');
    dialog.querySelector('[data-pub-teacher]').click();await tick();
    const annex=dialog.querySelector('.gd-pub-sheet.is-annex');
    assert(annex&&!annex.querySelector('.gd-pub-action-rail'),'Annex preview has no duplicate question editing controls');
    assert(!dialog.querySelector('[data-pub-jump-answers]').hidden,'Teacher view offers direct annex navigation');
    dialog.querySelector('[data-pub-jump-answers]').click();
    assert(dialog.querySelector('[data-pub-page]').selectedOptions[0].textContent.startsWith('Answers'),'Page selector navigates to annex');
    dialog.querySelector('[data-pub-zoom="large"]').click();
    assert(dialog.querySelector('.gd-pub-preview.is-large'),'Large preview mode is available');
    dialog.querySelector('[data-pub-pupil]').click();await tick();
    assert(!dialog.querySelector('.gd-pub-sheet.is-annex')&&dialog.querySelector('[data-pub-page]').value==='1','Switching back to pupil resets page navigation');
    dialog.querySelector('[data-pub-zoom="fit"]').click();
    dialog.querySelector('[data-pub-close]').click();await tick();
  }

  // Automatic builder supports search, independent sets and visible validation.
  {
    const P=TT99Goodies.publishing,draft=P.createDocument();
    P.openEditor(draft,{mode:'review'});
    const dialog=document.getElementById('gd-publishing-editor');
    assert(dialog.querySelectorAll('[data-pub-close]').length===1&&dialog.getAttribute('aria-labelledby')==='gd-pub-editor-title','Empty publisher has one exit and accessible title');
    dialog.querySelector('.gd-pub-empty [data-pub-builder]').click();
    const search=dialog.querySelector('[data-pub-search]');
    search.value='geoboard';search.dispatchEvent(new Event('input',{bubbles:true}));
    assert(dialog.querySelectorAll('[data-pub-add-source]').length===1,'Catalogue search filters widgets');
    dialog.querySelector('[data-pub-add-source="geoboard"]').click();
    dialog.querySelector('[data-pub-add-source="geoboard"]').click();
    let sets=dialog.querySelectorAll('[data-pub-block]');
    assert(sets.length===2&&sets[0].querySelector('.gd-pub-source-content').hidden&&!sets[1].querySelector('.gd-pub-source-content').hidden,'Repeated widget sets are independent and prior sets collapse');
    sets[0].querySelector('[data-pub-toggle-block]').click();
    sets=dialog.querySelectorAll('[data-pub-block]');
    assert(!sets[0].querySelector('.gd-pub-source-content').hidden,'Source settings can be reopened');
    sets[0].querySelector('[data-pub-no-types]').click();
    assert(dialog.querySelector('[data-pub-generate]').disabled&&dialog.querySelector('.gd-pub-source.is-invalid'),'Builder prevents generation when a set has no question types');
    dialog.querySelector('[data-pub-block] [data-pub-all-types]').click();
    assert(!dialog.querySelector('[data-pub-generate]').disabled,'Selecting compatible types restores the action');
    const searchAgain=dialog.querySelector('[data-pub-search]');searchAgain.value='';searchAgain.dispatchEvent(new Event('input',{bubbles:true}));
    assert(dialog.querySelectorAll('[data-pub-add-source]').length===24,'Clearing search restores the full catalogue');
    dialog.querySelector('[data-pub-collapse-all]').click();
    assert([...dialog.querySelectorAll('.gd-pub-source-content')].every(el=>el.hidden),'Collapse all preserves sets while hiding settings');
    assert(dialog.querySelector('[data-pub-collapse-all]').textContent==='Expand all','Collapsed question sets offer an explicit reverse action');
    dialog.querySelector('[data-pub-collapse-all]').click();
    assert([...dialog.querySelectorAll('.gd-pub-source-content')].every(el=>!el.hidden)&&dialog.querySelector('[data-pub-block] [data-pub-type-details]').open,'Expand all restores question sets and their previous disclosures');
    assert(dialog.querySelectorAll('[data-pub-close]').length===1&&getComputedStyle(dialog.querySelector('.gd-pub-editor-header')).position==='sticky'&&getComputedStyle(dialog.querySelector('.gd-pub-builder-footer')).position==='sticky','Publisher has one dismissal control and persistent navigation and generation actions');
    dialog.querySelector('[data-pub-collapse-all]').click();
    const counts=dialog.querySelectorAll('[data-pub-count]');counts[0].focus();counts[0].value='1';counts[0].dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.activeElement===dialog.querySelector('[data-pub-count]'),'Publisher restores keyboard focus to the same question set control');
    const second=dialog.querySelectorAll('[data-pub-count]')[1];second.value='1';second.dispatchEvent(new Event('change',{bubbles:true}));
    assert(dialog.querySelector('.gd-pub-draft-total').textContent.includes('2 / 80'),'Builder shows total capacity');
    dialog.querySelector('[data-pub-generate]').click();await tick();
    assert(draft.list().length===2,'Independent sets generate into one draft');
    dialog.querySelector('[data-pub-close]').click();await tick();
  }

  // Manual and automatic publishing share selection and validation.
  {
    const P=TT99Goodies.publishing,draft=P.createDocument();
    P.openQuickGenerate(draft,'geoboard',{gridSize:9,responseLines:2});
    const dialog=document.querySelector('.gd-publishing-generate');
    assert(dialog.open&&dialog.querySelectorAll('[data-pub-quick-type]:checked').length===TT99Goodies.geoboardPaperModel.types().length,'Quick publisher starts with all compatible types selected');
    dialog.querySelector('[data-pub-quick-none]').click();
    assert(dialog.querySelector('[data-pub-quick-add]').disabled,'Cannot generate without selected types');
    const type=dialog.querySelector('[data-pub-quick-type][value="build-area"]');type.click();
    const count=dialog.querySelector('[name=count]');count.value='1';count.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!dialog.querySelector('[data-pub-quick-add]').disabled&&dialog.querySelector('[data-pub-quick-add]').textContent==='Add 1 question','Quick publisher updates its count and action');
    dialog.querySelector('[data-pub-quick-add]').click();await tick();
    assert(draft.list().length===1&&draft.list()[0].data.type==='build-area'&&draft.list()[0].data.diagram.gridSize===9,'Quick publisher uses selected family and preserves live grid settings');
    document.getElementById('gd-publishing-editor').querySelector('[data-pub-close]').click();await tick();
  }

  // Geoboard paper generation uses exactly the selected pin count.
  {
    const P=TT99Goodies.publishing,G=TT99Goodies.geoboardPaperModel;
    assert(P.canGenerate('geoboard')&&G.types().length===101,'Geoboard supports all 101 publication families');
    const multi=id=>['cut-four-four-squares-rectangle','cut-four-two-triangles','cut-four-three-squares','cut-three-four-squares','cut-three-square-quarters','cut-three-triangle-quarters','cut-junction-thirds','cut-junction-squares','cut-junction-mixed','cut-square-thirds','cut-rectangle-three-squares','cut-rectangle-three-rectangles','cut-square-quarters','cut-rectangle-four-triangles','cut-triangle-thirds'].includes(id);
    const reflection=id=>id.startsWith('reflect-')||id==='symmetry-complete-half';
    // The catalogue is larger than the per-worksheet 80-item safety limit.
    // Exercise every family across independent, bounded publication drafts.
    const types=G.types(),items=[];
    for(let start=0;start<types.length;start+=40){
      const draft=P.createDocument();
      for(const {id} of types.slice(start,start+40))draft.generate('geoboard',{gridSize:11,responseLines:2},1,id,()=>0.15);
      items.push(...draft.list());
    }
    assert(items.length===types.length&&new Set(items.map(item=>item.data.type)).size===types.length,'Every Geoboard family generated across bounded drafts');
    const build=items.find(item=>item.data.type==='build-area');
    const pupil=P.renderItem(build,false),teacher=P.answerGraphic(build);
    assert(pupil.querySelectorAll('[data-ge-paper-pin]').length===121&&teacher.querySelectorAll('[data-ge-paper-pin]').length===121,'11 by 11 grid renders exactly 121 pins');
    assert(!pupil.querySelector('[data-ge-paper-shape]')&&teacher.querySelector('[data-ge-paper-shape]'),'Construction pupil grid is blank and teacher diagram is solved');
    assert(G.area(G.solution(build.data))===build.data.challenge.targetArea,'Teacher example has the target area');
    const both=items.find(item=>item.data.type==='perimeter-area'),bothPaper=P.renderItem(both,false);
    assert(bothPaper.querySelectorAll('[data-worksheet-response-field]').length===2,'Printed perimeter and area task has two separate boxes');
    assert([...bothPaper.querySelectorAll('text')].some(t=>t.textContent==='Perimeter')&&[...bothPaper.querySelectorAll('text')].some(t=>t.textContent==='Area'),'Printed answer boxes are individually labelled');
    assert(P.answerNote(build).includes('only one example'),'Geoboard marking accepts other correct polygons');
    for(const type of ['build-area-perimeter','build-triangle-property','build-quad-three-acute','complete-kite','complete-area-parallelogram','cut-square-halves','cut-triangle-halves','cut-rectangle-triangles','cut-rectangle-squares','cut-concave-rectangles','cut-concave-halves','cut-triangle-quadrilateral','cut-four-four-squares-rectangle','cut-four-two-triangles','cut-four-three-squares','cut-three-four-squares','cut-three-square-quarters','cut-three-triangle-quarters','cut-junction-thirds','cut-junction-squares','cut-junction-mixed','cut-square-quarters','cut-rectangle-four-triangles','cut-triangle-thirds','cut-square-thirds','cut-rectangle-three-squares','cut-rectangle-three-rectangles','symmetry-axis-one','symmetry-axis-all','reflect-vertical','reflect-horizontal','reflect-diagonal','symmetry-complete-half']){
      const item=items.find(x=>x.data.type===type);
      assert(!P.renderItem(item,false).querySelector('[data-ge-paper-shape]')&&P.answerGraphic(item).querySelector('[data-ge-paper-shape]'),'Open construction prints a blank grid and a solved example: '+type);
      if(reflection(type)){
        assert(P.answerNote(item).includes('either boundary traversal'),'Reflection marking accepts both traversal directions');
        const paper=P.renderItem(item,false);
        assert(paper.querySelector('[data-ge-mirror]')?.getAttribute('stroke-dasharray')&&paper.querySelector('[data-ge-reference]'),'Pupil receives mirror guide and original polygon: '+type);
        assert(!paper.querySelector('[data-ge-paper-shape]'),'No reflected answer leaked: '+type);
      }else if(type==='symmetry-axis-all'){
        const teacher=P.answerGraphic(item);
        assert(teacher.querySelectorAll('[data-ge-paper-shape]').length===item.data.challenge.axisCount,'All axes printed as separate lines');
        assert(!P.renderItem(item,false).querySelector('[data-ge-mirror]'),'No solution axis leaked');
        assert(P.answerNote(item).includes('endpoint spans'),'Alternative endpoint spans accepted');
      }else assert(P.answerNote(item).includes('only one example'),'Teacher guidance accepts alternative drawings: '+type);
      if(type==='symmetry-axis-one'){
        assert(!P.renderItem(item,false).querySelector('[data-ge-mirror]'),'No axis given in axis drawing question');
        assert(P.answerGraphic(item).querySelector('[data-ge-paper-shape]')?.localName==='polyline','Teacher receives example axis');
      }
      if(type.startsWith('cut-')){
        assert(P.renderItem(item,false).querySelector('[data-ge-reference]')?.localName==='polygon','Pupil receives fixed outline: '+type);
        const cuts=[...P.answerGraphic(item).querySelectorAll('[data-ge-paper-shape]')];
        assert(cuts.length===(type.startsWith('cut-four-')?4:type.startsWith('cut-three-')?3:multi(type)?2:1)&&cuts.every(node=>node.localName==='polyline'&&node.getAttribute('fill')==='none'),'Teacher receives independent open cuts: '+type);
        assert(P.answerGraphic(item).querySelector('[data-ge-paper-metrics]')?.textContent.startsWith('Areas:'),'Teacher key states both resulting areas: '+type);
      }
      if(type.startsWith('complete-')){
        const pupilGuide=P.renderItem(item,false).querySelector('[data-ge-reference]');
        assert(pupilGuide&&pupilGuide.localName==='polyline'&&pupilGuide.getAttribute('fill')==='none','Given edges printed as open, unshaded lines: '+type);
      }
    }
    for(const item of items.filter(item=>item.data.type.startsWith('symmetry-shade-'))){
      const paper=P.renderItem(item,false),key=P.answerGraphic(item),c=item.data.challenge;
      assert(paper.querySelectorAll('[data-ge-paper-cell]').length===100&&!paper.querySelector('[data-ge-paper-pin]'),'Shade task uses 10 by 10 square cells rather than pegs');
      assert(paper.querySelectorAll('[data-ge-given-cell]').length===c.referenceCells.length&&paper.querySelector('[data-ge-mirror]'),'Given cells and mirror line printed');
      assert(!paper.querySelector('[data-ge-paper-shape]')&&key.querySelectorAll('[data-ge-paper-shape]').length===c.solutionPts.length,'Only teacher key shows missing squares');
      assert(!paper.querySelector('[data-worksheet-response-field]'),'Pupil shades directly without a numeric response field');
    }
    const propertyTypes=['property-parallel-one','property-parallel-two','property-right-angle','property-equal-sides','property-diagonal-equal','property-diagonal-perpendicular','property-diagonal-bisect','property-triangle-acute','property-triangle-right','property-triangle-obtuse','property-triangle-isosceles','property-triangle-scalene','property-polygon-four','property-polygon-five','property-polygon-six','property-polygon-concave','property-metric-area','property-metric-perimeter','property-metric-both','property-metric-area-not-perimeter','property-metric-perimeter-not-area','property-statements-triangle','property-statements-quadrilateral','property-statements-metric','property-counterexample-parallel','property-counterexample-equal-diagonal','property-counterexample-perpendicular'];
    const selectTypes=['symmetry-identify','symmetry-identify-one','symmetry-identify-none','symmetry-axis-select',...propertyTypes];
    for(const item of items.filter(item=>selectTypes.includes(item.data.type))){
      const pupil=P.renderItem(item,false),key=P.answerGraphic(item),c=item.data.challenge;
      assert(pupil.querySelectorAll('[data-ge-option]').length===6&&key.querySelectorAll('[data-ge-option]').length===6,'Six shape options rendered in pupil and teacher output');
      assert(!pupil.querySelector('[data-ge-option-mark]')&&!pupil.querySelector('[data-ge-option-count]')&&!pupil.querySelector('[data-ge-option-property]'),'No selection or property hints revealed to pupil');
      assert(key.querySelectorAll('[data-ge-option-mark]').length===c.solutionPts.length,'Teacher key marks all correct choices');
      assert(!pupil.querySelector('[data-worksheet-response-field]'),'Pupil ticks the diagrams directly');
      if(c.type.startsWith('property-statements-')){
        assert(pupil.querySelectorAll('[data-ge-statement-shape]').length===1&&pupil.querySelectorAll('[data-ge-statement-text]').length===6,'Single fixed figure and six selectable statements');
        assert(key.querySelectorAll('[data-ge-option-property]').length===6,'Teacher key identifies every statement as true or false');
        if(c.type==='property-statements-metric')assert(pupil.querySelectorAll('[data-ge-statement-grid]').length===10,'One unit grid visible');
        if(c.type==='property-statements-quadrilateral')assert(pupil.querySelectorAll('[data-ge-statement-diagonal]').length===2,'Both diagonals visible');
      }else if(c.type==='symmetry-axis-select')assert(pupil.querySelectorAll('[data-ge-option-axis]').length===6,'Every proposed-axis diagram has a dashed line');
      else if(propertyTypes.includes(c.type)){assert(key.querySelectorAll('[data-ge-option-property]').length===6,'Teacher key explains the requested property for every diagram');if(c.type.startsWith('property-diagonal-')||['property-counterexample-equal-diagonal','property-counterexample-perpendicular'].includes(c.type))assert(pupil.querySelectorAll('[data-ge-option-diagonal]').length===12&&key.querySelectorAll('[data-ge-option-diagonal]').length===12,'Both diagonals visible in every quadrilateral without revealing the answer');if(c.type.startsWith('property-metric-'))assert(pupil.querySelectorAll('[data-ge-option-grid]').length===60&&key.querySelectorAll('[data-ge-option-outline]').length===6,'Identical unit grids and clear boundaries in all comparison diagrams');}
      else assert(key.querySelectorAll('[data-ge-option-count]').length===6,'Teacher key gives axis counts for every shape');
    }
    // Independent angle/length checks, not the generator's integer dot/cross tests.
    const propertyExpected=(type,points,target)=>{
      const edges=points.map((p,i)=>[points[(i+1)%points.length].x-p.x,points[(i+1)%points.length].y-p.y]);
      const angle=edges.map(([x,y])=>Math.atan2(y,x)),near=(a,b)=>Math.abs(a-b)<1e-9;
      if(type.startsWith('property-metric-')){
        // Independent unit-cell counting and exposed-edge count.
        const cells=new Set();
        for(let x=0;x<4;x++)for(let y=0;y<4;y++){
          let inside=false;const px=x+.5,py=y+.5;
          for(let i=0;i<points.length;i++){
            const a=points[i],b=points[(i+1)%points.length];
            if((a.y>py)!==(b.y>py)&&px<a.x+(b.x-a.x)*(py-a.y)/(b.y-a.y))inside=!inside;
          }
          if(inside)cells.add(x+','+y);
        }
        let perimeter=0;
        for(const cell of cells){
          const [x,y]=cell.split(',').map(Number);
          for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!cells.has((x+dx)+','+(y+dy)))perimeter++;
        }
        const A=cells.size===target.area,P=perimeter===target.perimeter;
        if(type==='property-metric-area')return A;
        if(type==='property-metric-perimeter')return P;
        if(type==='property-metric-both')return A&&P;
        if(type==='property-metric-area-not-perimeter')return A&&!P;
        return P&&!A;
      }
      if(type.startsWith('property-counterexample-')){
        if(points.length!==4)return false;
        const parallelPairs=angle.reduce((sum,a,i)=>sum+angle.slice(i+1).filter(b=>near(Math.sin(a-b),0)).length,0);
        const allRight=angle.every((a,i)=>near(Math.abs(Math.sin(a-angle[(i+1)%4])),1));
        const allEqual=edges.every(e=>near(Math.hypot(...e),Math.hypot(...edges[0])));
        if(type==='property-counterexample-parallel')return parallelPairs===2&&!allRight;
        const equal=propertyExpected('property-diagonal-equal',points),perp=propertyExpected('property-diagonal-perpendicular',points);
        return type==='property-counterexample-equal-diagonal'?equal&&!(allRight&&allEqual):perp&&!allEqual;
      }
      if(type.startsWith('property-diagonal-')){
        if(points.length!==4)return false;
        const [a,b,c,d]=points,ac=Math.hypot(c.x-a.x,c.y-a.y),bd=Math.hypot(d.x-b.x,d.y-b.y);
        if(type==='property-diagonal-equal')return near(ac,bd);
        if(type==='property-diagonal-perpendicular')return near(Math.abs(Math.sin(Math.atan2(c.y-a.y,c.x-a.x)-Math.atan2(d.y-b.y,d.x-b.x))),1);
        return near((a.x+c.x)/2,(b.x+d.x)/2)&&near((a.y+c.y)/2,(b.y+d.y)/2);
      }
      if(type==='property-polygon-concave'){
        // Compare area against the convex hull area, independent of turn signs.
        const sorted=points.slice().sort((a,b)=>a.x-b.x||a.y-b.y);
        const chain=arr=>{const out=[];for(const p of arr){while(out.length>1){const a=out.at(-2),b=out.at(-1);if((b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)>0)break;out.pop()}out.push(p)}return out.slice(0,-1)};
        const hull=[...chain(sorted),...chain(sorted.slice().reverse())];
        return G.area(hull)>G.area(points)+1e-9;
      }
      if(type.startsWith('property-polygon-'))return points.length===({'property-polygon-four':4,'property-polygon-five':5,'property-polygon-six':6}[type]);
      if(type==='property-triangle-isosceles'||type==='property-triangle-scalene'){
        if(points.length!==3)return false;
        const [a,b,c]=edges.map(([x,y])=>Math.hypot(x,y)).sort((a,b)=>a-b);
        return type==='property-triangle-isosceles'?(near(a,b)!==near(b,c)):!near(a,b)&&!near(b,c);
      }
      if(type.startsWith('property-triangle-')){
        if(points.length!==3)return false;
        // Largest squared side determines the largest interior angle.
        const [a,b,c]=edges.map(([x,y])=>Math.hypot(x,y)).sort((a,b)=>a-b),delta=c*c-a*a-b*b;
        return type==='property-triangle-right'?near(delta,0):type==='property-triangle-acute'?delta< -1e-9:delta>1e-9;
      }
      if(type==='property-right-angle')return angle.some((a,i)=>near(Math.abs(Math.sin(a-angle[(i+1)%angle.length])),1));
      if(type==='property-equal-sides')return edges.every(([x,y])=>near(Math.hypot(x,y),Math.hypot(...edges[0])));
      let pairs=0;for(let i=0;i<angle.length;i++)for(let j=i+1;j<angle.length;j++)if(near(Math.sin(angle[i]-angle[j]),0))pairs++;
      return points.length===4&&pairs===(type==='property-parallel-one'?1:2);
    };
    // Independent statement evaluation from geometry, not stored solution flags.
    const statementExpected=(c,o)=>{
      const points=c.statementPoints,n=points.length;
      const edges=points.map((p,i)=>[points[(i+1)%n].x-p.x,points[(i+1)%n].y-p.y]);
      const lengths=edges.map(([x,y])=>Math.hypot(x,y)),near=(a,b)=>Math.abs(a-b)<1e-9;
      const angles=edges.map(([x,y],i)=>{const [u,v]=edges[(i+n-1)%n];return Math.acos(Math.max(-1,Math.min(1,(-x*u-y*v)/(lengths[i]*lengths[(i+n-1)%n]))))});
      const right=angles.filter(a=>near(a,Math.PI/2)).length;
      const distinct=new Set(lengths.map(x=>x.toFixed(9))).size;
      let parallel=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(near(Math.sin(Math.atan2(...edges[i])-Math.atan2(...edges[j])),0))parallel++;
      // An orientation-reversing distance-preserving boundary correspondence
      // has a fixed reflection line. Count distinct reverse cyclic matches.
      const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
      let axes=0;for(let k=0;k<n;k++)if(points.every((p,i)=>points.every((q,j)=>near(dist(p,q),dist(points[(k-i+n)%n],points[(k-j+n)%n])))))axes++;
      const values={
        acute:angles.every(a=>a<Math.PI/2-1e-9),right:right===1,obtuse:angles.some(a=>a>Math.PI/2+1e-9),
        'two-equal':distinct===2,scalene:distinct===3,'all-equal':distinct===1,'one-axis':axes===1,'no-axis':axes===0,
        'angle-sum':true,'two-right':right===2,'parallel-one':parallel===1,'parallel-two':parallel===2,'parallel-none':parallel===0,
        'right-four':right===4,'right-none':right===0,symmetric:axes>0,
        'diagonal-equal':propertyExpected('property-diagonal-equal',points),'diagonal-perp':propertyExpected('property-diagonal-perpendicular',points),'diagonal-bisect':propertyExpected('property-diagonal-bisect',points),
        concave:propertyExpected('property-polygon-concave',points),convex:!propertyExpected('property-polygon-concave',points)
      };
      if(o.id.startsWith('area')||o.id.startsWith('perimeter')||o.id.startsWith('sides')){
        const value=Number(o.text.match(/[0-9]+/)?.[0]);
        if(o.id.startsWith('sides'))return value===n;
        const target={area:value,perimeter:value};
        return propertyExpected(o.id.startsWith('area')?'property-metric-area':'property-metric-perimeter',points,target);
      }
      assert(Object.prototype.hasOwnProperty.call(values,o.id),'Known statement identifier');
      return values[o.id];
    };
    for(const type of propertyTypes){
      const c=items.find(item=>item.data.type===type).data.challenge;
      const expected=c.options.flatMap((o,i)=>(type.startsWith('property-statements-')?statementExpected(c,o):propertyExpected(type,o.points,c.metricTarget))?[{x:i%3,y:Math.floor(i/3)}]:[]);
      assert(c.options.length===6&&expected.length>=2&&expected.length<=3,'Balanced shape property option bank: '+type+' ('+expected.length+' independent correct choices, '+c.options.length+' options)');
      assert(G.openCheck(expected,c,11),'Independent geometry result accepted');
      for(let mask=0;mask<64;mask++){
        const selected=Array.from({length:6},(_,i)=>i).filter(i=>mask&(1<<i)).map(i=>({x:i%3,y:Math.floor(i/3)}));
        const correct=selected.length===expected.length&&expected.every(p=>selected.some(q=>q.x===p.x&&q.y===p.y));
        assert(G.openCheck(selected,c,11)===correct,'Every selection subset assessed exactly');
      }
    }
    const transformTypes=['translate-draw','rotate-quarter','rotate-half','transform-two-step'];
    for(const item of items.filter(item=>transformTypes.includes(item.data.type))){
      const pupil=P.renderItem(item,false),key=P.answerGraphic(item),c=item.data.challenge;
      assert(pupil.querySelector('[data-ge-reference]')&&!pupil.querySelector('[data-ge-paper-shape]')&&key.querySelector('[data-ge-paper-shape]'),'Fixed original and blank response on pupil transformation card');
      assert(!!pupil.querySelector('[data-ge-centre]')===!!c.centre&&!!key.querySelector('[data-ge-centre]')===!!c.centre,'Rotation centre shared between pupil and teacher render');
      assert(P.answerNote(item).includes('either boundary traversal'),'Teacher accepts alternative boundary traversal');
      assert(!pupil.querySelector('[data-worksheet-response-field]'),'Transformation drawing requires no numeric response field');
    }
    const describe=items.find(item=>item.data.type==='translate-describe'),describePaper=P.renderItem(describe,false);
    assert(describePaper.querySelector('[data-ge-reference]')&&describePaper.querySelector('[data-ge-target]')&&!describePaper.querySelector('[data-ge-paper-metrics]'),'Translation description shows both shapes without answer');
    assert(P.answerGraphic(describe).querySelector('[data-ge-paper-metrics]').textContent===describe.data.challenge.expectedChoice,'Translation teacher key explains movement');
    const inverseTypes=['translate-inverse','rotate-inverse','rotate-centre-quarter','rotate-centre-half','rotate-describe','transform-identify','reflect-then-translate'];
    for(const item of items.filter(item=>inverseTypes.includes(item.data.type))){
      const pupil=P.renderItem(item,false),key=P.answerGraphic(item),c=item.data.challenge;
      assert(pupil.querySelector('[data-ge-reference]')&&!pupil.querySelector('[data-ge-paper-shape]'),'Inverse task preserves source without revealing solution');
      if(c.type.startsWith('rotate-centre')){
        assert(pupil.querySelector('[data-ge-target]')&&!pupil.querySelector('[data-ge-centre]')&&key.querySelector('[data-ge-centre][data-ge-paper-shape]'),'Missing centre is revealed only on teacher graphic');
      }else if(c.choices)assert(pupil.querySelector('[data-ge-target]')&&key.querySelector('[data-ge-paper-metrics]').textContent===c.expectedChoice,'Description/identification paper and key agree');
      else assert(key.querySelector('[data-ge-paper-shape]'),'Teacher key shows original or composed outline');
    }
    const similarityTypes=['enlarge-draw','reduce-draw','similarity-classify','similarity-scale-factor','similarity-missing-length','similarity-perimeter','similarity-area'];
    for(const item of items.filter(item=>similarityTypes.includes(item.data.type))){
      const pupil=P.renderItem(item,false),key=P.answerGraphic(item),c=item.data.challenge;
      assert(pupil.querySelector('[data-ge-reference]')&&!pupil.querySelector('[data-ge-paper-shape]'),'Similarity task prints fixed reference without revealing solution');
      if(c.solutionPts){
        assert(pupil.querySelector('[data-ge-centre]')&&key.querySelector('[data-ge-paper-shape]')&&!pupil.querySelector('[data-ge-target]'),'Scale drawing shows centre and blank response; key shows image');
        assert(!pupil.querySelector('[data-worksheet-response-field]'),'Scale drawing has no redundant response box');
      }else assert(pupil.querySelector('[data-ge-target]')&&!pupil.querySelector('[data-ge-paper-metrics]')&&key.querySelector('[data-ge-paper-metrics]').textContent===c.expectedChoice,'Similarity comparison shows both shapes and hides answer');
    }
    const advancedScaleTypes=['enlarge-fractional','enlarge-negative','enlarge-centre','similarity-factor-from-area','similarity-original-area','similarity-original-perimeter'];
    for(const item of items.filter(item=>advancedScaleTypes.includes(item.data.type))){
      const pupil=P.renderItem(item,false),key=P.answerGraphic(item),c=item.data.challenge;
      assert(pupil.querySelector('[data-ge-reference]')&&!pupil.querySelector('[data-ge-paper-shape]'),'Advanced scale tasks do not leak solution');
      if(c.type==='enlarge-centre')assert(pupil.querySelector('[data-ge-target]')&&!pupil.querySelector('[data-ge-centre]')&&key.querySelector('[data-ge-centre][data-ge-paper-shape]'),'Missing enlargement centre appears only in key');
      else if(c.solutionPts)assert(pupil.querySelector('[data-ge-centre]')&&key.querySelector('[data-ge-paper-shape]'),'Scale drawing preserves centre and solved outline');
      else assert(pupil.querySelector('[data-ge-target]')&&!pupil.querySelector('[data-ge-paper-metrics]')&&key.querySelector('[data-ge-paper-metrics]').textContent===c.expectedChoice,'Inverse reasoning hides answer on pupil paper');
    }
    const judge=items.find(item=>item.data.type==='symmetry-axis-judge');
    assert(P.renderItem(judge,false).querySelector('[data-ge-mirror]')&&!P.renderItem(judge,false).querySelector('[data-ge-paper-metrics]'),'Proposed line printed without answer');
    assert(P.answerGraphic(judge).querySelector('[data-ge-paper-metrics]').textContent.startsWith(judge.data.challenge.expectedChoice),'Teacher key explains axis judgment');
    const equal=items.find(item=>item.data.type==='equal-area-rectangle'),ref=equal.data.challenge.referencePts,answer=G.solution(equal.data),N=equal.data.diagram.gridSize;
    assert(P.renderItem(equal,false).querySelector('[data-ge-reference]')&&!P.renderItem(equal,false).querySelector('[data-ge-paper-shape]'),'Equivalent area pupil card shows only fixed reference');
    assert(P.answerGraphic(equal).querySelector('[data-ge-reference]')&&P.answerGraphic(equal).querySelector('[data-ge-paper-shape]'),'Teacher key shows reference and example rectangle');
    assert(G.equalRectangle(answer,equal.data.challenge,N)&&G.area(ref)===G.area(answer),'Model answer matches reference area');
    const rect=(x,y,w,h)=>[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}],dual={type:'build-area-perimeter',targetArea:6,targetPerimeter:10},quad={type:'build-quad-three-acute'},triangle={type:'build-triangle-property',property:'right-angled'};
    const cut=(ax,ay,bx,by)=>[{x:ax,y:ay},{x:bx,y:by}],sq={type:'cut-square-halves',referencePts:rect(0,0,4,4)};
    assert(G.openCheck(cut(0,0,4,4),sq,7)&&G.openCheck(cut(1,0,3,4),sq,7)&&G.openCheck(cut(0,2,4,2),sq,7),'Diagonal, oblique and horizontal equal-area cuts accepted');
    assert(!G.openCheck(cut(0,0,4,0),sq,7)&&!G.openCheck(cut(0,0,3,3),sq,7)&&!G.openCheck(cut(0,1,4,1),sq,7)&&!G.openCheck(cut(0,0,5,5),sq,7),'Boundary-only, interior endpoint, unequal area and outside cut rejected');
    const tr={type:'cut-triangle-halves',referencePts:[{x:0,y:0},{x:4,y:0},{x:0,y:4}]};
    assert(G.openCheck(cut(0,4,2,0),tr,7)&&G.openCheck(cut(4,0,0,2),tr,7)&&G.openCheck(cut(0,0,2,2),tr,7),'All three lattice medians accepted');
    assert(!G.openCheck(cut(0,4,1,0),tr,7)&&!G.openCheck(cut(2,0,0,2),tr,7),'Nonmedian and corner-trimming cut rejected');
    const rt={type:'cut-rectangle-triangles',referencePts:rect(0,0,4,2)},rs={...rt,type:'cut-rectangle-squares'};
    assert(G.openCheck(cut(0,0,4,2),rt,7)&&G.openCheck(cut(4,0,0,2),rt,7)&&!G.openCheck(cut(2,0,2,2),rt,7),'Both diagonals but not bisector accepted for two triangles');
    assert(G.openCheck(cut(2,0,2,2),rs,7)&&!G.openCheck(cut(0,0,4,2),rs,7)&&!G.openCheck(cut(1,0,1,2),rs,7),'Two squares required, not triangles or unequal rectangles');
    const lShape=[{x:0,y:0},{x:4,y:0},{x:4,y:2},{x:2,y:2},{x:2,y:4},{x:0,y:4}],lRect={type:'cut-concave-rectangles',referencePts:lShape},lEqual={...lRect,type:'cut-concave-halves'};
    assert(G.openCheck(cut(0,2,2,2),lRect,7)&&G.openCheck(cut(2,0,2,2),lRect,7),'Both valid rectangle partitions of a concave L-shape accepted');
    assert(G.openCheck(cut(0,0,2,2),lEqual,7)&&G.openCheck(cut(2,2,0,0),lEqual,7),'Concave equal-area partition accepted in either direction');
    for(const task of [lRect,lEqual])for(const points of [cut(4,2,2,4),cut(4,0,0,4),cut(0,0,4,0),cut(0,0,3,3),cut(1,1,2,2)])assert(!G.openCheck(points,task,7),'Exterior, grazing, boundary-only or non-boundary cut rejected');
    assert(!G.openCheck(cut(0,0,2,2),lRect,7)&&!G.openCheck(cut(0,2,2,2),lEqual,7),'Partition must meet the requested resulting shape or area constraints');
    const tq={type:'cut-triangle-quadrilateral',referencePts:tr.referencePts};
    assert(G.openCheck(cut(1,0,0,1),tq,7)&&G.openCheck(cut(2,0,3,1),tq,7)&&G.openCheck(cut(0,2,2,2),tq,7),'Alternative triangle and quadrilateral partitions accepted');
    assert(!G.openCheck(cut(0,4,2,0),tq,7)&&!G.openCheck(cut(0,0,4,0),tq,7),'Two triangles or a boundary segment cannot satisfy triangle-and-quadrilateral task');
    const fivePieces={type:'cut-four-four-squares-rectangle',referencePts:rect(0,0,4,4)},fiveCuts=[...cut(1,0,1,4),...cut(0,1,1,1),...cut(0,2,1,2),...cut(0,3,1,3)];
    assert(G.openCheck(fiveCuts,fivePieces,7)&&G.openCheck(fiveCuts.slice().reverse(),fivePieces,7),'Four cuts make four squares and a rectangle, including reversed order');
    assert(!G.openCheck([...fiveCuts.slice(0,6),...cut(1,3,2,3)],fivePieces,7)&&!G.openCheck([...fiveCuts.slice(0,6),...cut(0,2,1,2)],fivePieces,7),'Dangling or duplicate cut cannot create the fifth piece');
    const fiveMixed={type:'cut-four-two-triangles',referencePts:rect(0,0,4,4)},mixedFive=[...cut(2,0,2,4),...cut(0,2,2,2),...cut(2,2,4,2),...cut(0,0,2,2)];
    assert(G.openCheck(mixedFive,fiveMixed,7)&&G.openCheck(mixedFive.slice().reverse(),fiveMixed,7)&&!G.openCheck(fiveCuts,fiveMixed,7),'Five-piece mixed partition counts actual triangles and rectangles');
    const fiveStrip={type:'cut-four-three-squares',referencePts:rect(0,0,3,3)},fiveStripCuts=[...cut(1,0,1,3),...cut(0,1,1,1),...cut(0,2,1,2),...cut(2,0,2,3)];
    assert(G.openCheck(fiveStripCuts,fiveStrip,7)&&G.openCheck(fiveStripCuts.slice().reverse(),fiveStrip,7),'Three squares and exactly two nonsquare rectangles accepted in any order');
    const threeSq={type:'cut-three-square-quarters',referencePts:rect(0,0,4,4)},threeA=[...cut(2,0,2,4),...cut(0,2,2,2),...cut(2,2,4,2)],threeB=[...cut(0,2,4,2),...cut(2,0,2,2),...cut(2,2,2,4)];
    assert(G.openCheck(threeA,threeSq,7)&&G.openCheck(threeB,threeSq,7)&&G.openCheck(threeA.slice().reverse(),threeSq,7)&&G.openCheck([...threeA.slice(2,4),...threeA.slice(4),...threeA.slice(0,2)],threeSq,7),'Three cuts accept either perpendicular orientation and branch-first order');
    for(const invalid of [[...cut(2,0,2,4),...cut(0,2,2,2),...cut(2,2,3,2)],[...cut(2,0,2,4),...cut(0,2,4,2),...cut(2,2,4,2)],[...cut(2,0,2,4),...cut(0,2,2,2),...cut(0,2,2,2)],[...cut(1,0,1,4),...cut(1,2,4,2),...cut(0,2,1,2)]])assert(!G.openCheck(invalid,threeSq,7),'Incomplete, crossing, overlapping and unequal three-cut drawings rejected');
    const strip={type:'cut-three-four-squares',referencePts:rect(0,0,4,1)},stripCuts=[...cut(1,0,1,1),...cut(2,0,2,1),...cut(3,0,3,1)];
    assert(G.openCheck(stripCuts,strip,7)&&G.openCheck(stripCuts.slice().reverse(),strip,7),'Three separate cuts produce four equal squares');
    const fanFour={type:'cut-three-triangle-quarters',referencePts:[{x:0,y:0},{x:4,y:0},{x:0,y:4}]},fanFourCuts=[...cut(0,4,1,0),...cut(0,4,2,0),...cut(0,4,3,0)];
    assert(G.openCheck(fanFourCuts,fanFour,7)&&G.openCheck(fanFourCuts.slice().reverse(),fanFour,7),'Three cuts sharing a vertex produce four equal triangles');
    const medial=[...cut(2,0,0,2),...cut(2,0,2,2),...cut(0,2,2,2)];
    assert(G.openCheck(medial,fanFour,7)&&G.openCheck(medial.slice().reverse(),fanFour,7),'Four equal triangles can also be produced by joining the three midpoints; no fixed fan solution required');
    const junction={type:'cut-junction-thirds',referencePts:rect(0,0,6,4)},jA=[...cut(2,0,2,4),...cut(2,2,6,2)],jB=[...cut(4,0,4,4),...cut(0,2,4,2)];
    assert(G.openCheck(jA,junction,7)&&G.openCheck(jB,junction,7)&&G.openCheck(jA.slice().reverse(),junction,7)&&G.openCheck([...jA.slice(2),...jA.slice(0,2)],junction,7),'Both equal-area junction orientations and either cut/endpoint order accepted');
    for(const invalid of [[...cut(2,0,2,4),...cut(3,2,6,2)],[...cut(2,0,2,4),...cut(2,1,6,1)],[...cut(2,0,2,4),...cut(0,2,6,2)],[...cut(2,0,2,4),...cut(4,0,4,4)],[...cut(2,0,2,4),...cut(2,1,2,3)]])assert(!G.openCheck(invalid,junction,7),'Disconnected, unequal, crossing, separate or overlapping junction cut rejected');
    const jSq={type:'cut-junction-squares',referencePts:rect(0,0,4,4)},jMix={...jSq,type:'cut-junction-mixed'},sqT=[...cut(2,0,2,4),...cut(2,2,4,2)],mixT=[...cut(2,0,2,4),...cut(2,2,4,0)];
    assert(G.openCheck(sqT,jSq,7)&&!G.openCheck(mixT,jSq,7),'Two squares and one nonsquare rectangle checked by actual geometry');
    assert(G.openCheck(mixT,jMix,7)&&G.openCheck([...cut(2,0,2,4),...cut(2,2,0,4)],jMix,7)&&!G.openCheck(sqT,jMix,7),'Mixed junction requires triangle and two quadrilaterals, accepting either side');
    const quarters={type:'cut-square-quarters',referencePts:rect(0,0,6,6)},diagonals=[...cut(0,0,6,6),...cut(0,6,6,0)],cross=[...cut(3,0,3,6),...cut(0,3,6,3)],oblique=[...cut(1,0,5,6),...cut(0,5,6,1)];
    assert(G.openCheck(diagonals,quarters,7)&&G.openCheck(cross,quarters,7)&&G.openCheck(oblique,quarters,7),'Diagonal, perpendicular and oblique crossing equal-area cuts accepted');
    assert(!G.openCheck([...cut(2,0,2,6),...cut(0,3,6,3)],quarters,7)&&!G.openCheck([...cut(2,0,2,6),...cut(4,0,4,6)],quarters,7),'Unequal crossing areas and non-crossing chords rejected');
    const fourTriangles={type:'cut-rectangle-four-triangles',referencePts:rect(0,0,6,4)};
    assert(G.openCheck([...cut(0,0,6,4),...cut(0,4,6,0)],fourTriangles,7)&&!G.openCheck([...cut(3,0,3,4),...cut(0,2,6,2)],fourTriangles,7),'Four equal triangles distinguished from four equal rectangles');
    const fan={type:'cut-triangle-thirds',referencePts:[{x:0,y:0},{x:6,y:0},{x:0,y:6}]},fanA=[...cut(0,6,2,0),...cut(0,6,4,0)],fanB=[...cut(0,0,4,2),...cut(0,0,2,4)];
    assert(G.openCheck(fanA,fan,7)&&G.openCheck(fanB,fan,7)&&G.openCheck(fanA.slice().reverse(),fan,7),'Different shared boundary pegs, alternative fans and endpoint order accepted');
    assert(!G.openCheck([...cut(0,6,1,0),...cut(0,6,4,0)],fan,7)&&!G.openCheck([...cut(0,6,2,0),...cut(0,6,2,0)],fan,7),'Unequal and repeated fan cuts rejected');
    const thirds={type:'cut-square-thirds',referencePts:rect(0,0,6,6)},vertical=[...cut(2,0,2,6),...cut(4,0,4,6)],horizontal=[...cut(0,2,6,2),...cut(0,4,6,4)];
    assert(G.openCheck(vertical,thirds,7)&&G.openCheck(horizontal,thirds,7)&&G.openCheck([...cut(1,0,3,6),...cut(3,0,5,6)],thirds,7),'Vertical, horizontal and oblique three equal-area partitions accepted');
    assert(G.openCheck([...vertical.slice(2),...vertical.slice(0,2)],thirds,7)&&G.openCheck(vertical.slice().reverse(),thirds,7),'Cut and endpoint order do not affect assessment');
    assert(!G.openCheck([...cut(2,0,2,6),...cut(0,2,6,2)],thirds,7)&&!G.openCheck([...cut(2,0,2,6),...cut(2,0,4,6)],thirds,7),'Crossing cuts and shared endpoints rejected');
    assert(!G.openCheck([...cut(1,0,1,6),...cut(4,0,4,6)],thirds,7)&&!G.openCheck([...cut(0,0,6,0),...cut(4,0,4,6)],thirds,7),'Unequal areas and boundary-only cuts rejected');
    const threeSquares={type:'cut-rectangle-three-squares',referencePts:rect(0,0,6,2)},threeRect={...thirds,type:'cut-rectangle-three-rectangles'};
    assert(G.openCheck([...cut(2,0,2,2),...cut(4,0,4,2)],threeSquares,7)&&!G.openCheck([...cut(1,0,3,2),...cut(3,0,5,2)],threeSquares,7),'Squares require right angles as well as equal areas');
    assert(G.openCheck(horizontal,threeRect,7)&&!G.openCheck([...cut(1,0,3,6),...cut(3,0,5,6)],threeRect,7),'Equal-area rectangles require right angles');
    const axis={type:'symmetry-axis-one',referencePts:rect(1,1,4,4)};
    assert(G.openCheck(cut(3,0,3,6),axis,7)&&G.openCheck(cut(1,1,5,5),axis,7)&&G.openCheck(cut(0,6,6,0),axis,7)&&G.openCheck(cut(1,3,5,3),axis,7),'All four square axes accepted with varied endpoint spans');
    assert(!G.openCheck(cut(2,0,2,6),axis,7)&&!G.openCheck(cut(3,2,3,4),axis,7)&&!G.openCheck(cut(1,2,5,4),axis,7),'Offset, too-short and equal-area nonsymmetry cuts rejected');
    const allAxis={...axis,type:'symmetry-axis-all',axisCount:4},four=[...cut(3,0,3,6),...cut(1,1,5,5),...cut(0,6,6,0),...cut(1,3,5,3)];
    assert(G.openCheck(four,allAxis,7)&&G.openCheck(four.slice().reverse(),allAxis,7),'All four axes accepted in any line/endpoint order');
    assert(!G.openCheck(four.slice(0,-2),allAxis,7)&&!G.openCheck([...four.slice(0,-2),...cut(3,1,3,5)],allAxis,7),'Missing and duplicate axes rejected even with different endpoint spans');
    assert(!G.openCheck([...four.slice(0,-2),...cut(2,0,2,6)],allAxis,7),'Invalid fourth axis rejected');
    const oblong={type:'symmetry-axis-one',referencePts:rect(0,1,6,4)};
    assert(!G.openCheck(cut(0,1,6,5),oblong,7)&&G.openCheck(cut(3,0,3,6),oblong,7),'Rectangle diagonal is not a reflection axis');
    const source=[{x:0,y:1},{x:2,y:1},{x:2,y:3},{x:1,y:3},{x:1,y:4},{x:0,y:4}],reflect={type:'reflect-vertical',referencePts:source,mirrorPts:cut(3,0,3,6)};
    const exact=source.map(p=>({x:6-p.x,y:p.y})),extra=[exact[0],{x:5,y:1},...exact.slice(1)];
    assert(G.openCheck(exact,reflect,7)&&G.openCheck(exact.slice().reverse(),reflect,7)&&G.openCheck([...exact.slice(2),...exact.slice(0,2)],reflect,7)&&G.openCheck(extra,reflect,7),'Concave reflection accepts either traversal, cyclic start and redundant straight-edge peg');
    assert(!G.openCheck(source,reflect,7)&&!G.openCheck(exact.map(p=>({x:p.x,y:p.y-1})),reflect,7)&&!G.openCheck([exact[0],exact[2],exact[1],...exact.slice(3)],reflect,7),'Original, shifted and wrongly connected reflected vertices rejected');
    const diag={type:'reflect-diagonal',referencePts:source,mirrorPts:cut(0,0,6,6)};
    assert(G.openCheck(source.map(p=>({x:p.y,y:p.x})),diag,7),'Diagonal reflection checked against independently swapped coordinates');
    const k=[{x:1,y:3},{x:3,y:5},{x:5,y:3}],kite={type:'complete-kite',referencePts:k};
    assert(G.openCheck([...k,{x:3,y:2}],kite,7)&&G.openCheck([...k,{x:3,y:0}],kite,7),'Two distinct convex kites on fixed sides accepted');
    assert(!G.openCheck([...k,{x:3,y:1}],kite,7)&&!G.openCheck([...k,{x:4,y:2}],kite,7),'Rhombus and non-kite rejected');
    assert(!G.openCheck([...k,{x:3,y:2}].map(p=>({x:p.x+1,y:p.y})),kite,7),'Correct kite on wrong given sides rejected');
    const base=[{x:0,y:0},{x:3,y:0}],para={type:'complete-area-parallelogram',referencePts:base,targetArea:6};
    assert(G.openCheck(rect(0,0,3,2),para,7)&&G.openCheck([...base,{x:4,y:2},{x:1,y:2}],para,7),'Rectangle and slanted parallelogram with correct given base and area accepted');
    assert(!G.openCheck(rect(0,0,3,3),para,7)&&!G.openCheck(rect(1,1,3,2),para,7),'Wrong area or moved base rejected');
    assert(G.openCheck(rect(0,0,3,2),dual,7)&&G.openCheck(rect(2,1,2,3),dual,7),'Different position and orientation of dual target accepted');
    assert(!G.openCheck(rect(0,0,1,6),dual,7)&&!G.openCheck(rect(0,0,2,2),dual,7),'Area alone or wrong metrics rejected');
    assert(G.openCheck([{x:0,y:0},{x:3,y:0},{x:0,y:4}],triangle,7)&&G.openCheck([{x:1,y:1},{x:3,y:1},{x:1,y:3}],triangle,7),'Different right triangle dimensions accepted');
    assert(!G.openCheck([{x:0,y:0},{x:3,y:0},{x:1,y:1}],triangle,7),'Wrong angle property rejected');
    assert(G.openCheck([{x:0,y:0},{x:4,y:0},{x:3,y:2},{x:1,y:3}],quad,7)&&!G.openCheck(rect(0,0,3,2),quad,7),'Exactly three acute corners required');
    const fixture={targetArea:15,referencePts:[{x:2,y:7},{x:7,y:7},{x:8,y:10},{x:3,y:10}]};
    assert(G.equalRectangle(rect(0,0,5,3),fixture,11)&&G.equalRectangle(rect(4,0,3,5),fixture,11),'Multiple dimensions, locations and orientations are accepted');
    assert(!G.equalRectangle(rect(0,0,4,3),fixture,11)&&!G.equalRectangle([{x:0,y:0},{x:5,y:0},{x:6,y:3},{x:1,y:3}],fixture,11),'Wrong area and equal-area non-rectangle rejected');
    assert(!G.equalRectangle(rect(0,6,5,3),fixture,11)&&!G.equalRectangle([answer[0],answer[2],answer[1],answer[3]],equal.data.challenge,N),'Overlapping region and crossing order rejected');
    assert(P.pages(items,{teacher:true}).some(page=>page.getAttribute('data-worksheet-answer')==='annex'),'Geoboard worksheet includes graphical teacher annex');
    const captured=P.createDocument();captured.addCurrent('geoboard',{diagram:{gridSize:11,pts:G.solution(build.data)},challenge:{...build.data.challenge,revealed:true}});
    assert(P.signature(captured.list()[0])===P.signature(build),'Captured construction task remains blank after reveal');
    for(const gridSize of [5,7,9,11,13])for(const {id} of G.types())for(let i=0;i<20;i++){
      let seed=i+10;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
      const d=G.generate(id,{gridSize},rng),pts=G.solution(d);
      assert(pts.every(v=>Number.isInteger(v.x)&&Number.isInteger(v.y)&&v.x>=0&&v.y>=0&&v.x<d.diagram.gridSize&&v.y<d.diagram.gridSize),'Generated geometry fits actual pins');
      if(id==='equal-area-rectangle')assert(G.equalRectangle(pts,d.challenge,d.diagram.gridSize)&&G.area(d.challenge.referencePts)===d.challenge.targetArea,'Every shaded reference has a valid equal-area rectangle');
      if(id==='build-area')assert(G.area(pts)===d.challenge.targetArea,'Every target area has a valid example');
      if(['build-area-perimeter','build-triangle-property','build-quad-three-acute','complete-kite','complete-area-parallelogram','cut-square-halves','cut-triangle-halves','cut-rectangle-triangles','cut-rectangle-squares','cut-concave-rectangles','cut-concave-halves','cut-triangle-quadrilateral','cut-four-four-squares-rectangle','cut-four-two-triangles','cut-four-three-squares','cut-three-four-squares','cut-three-square-quarters','cut-three-triangle-quarters','cut-junction-thirds','cut-junction-squares','cut-junction-mixed','cut-square-quarters','cut-rectangle-four-triangles','cut-triangle-thirds','cut-square-thirds','cut-rectangle-three-squares','cut-rectangle-three-rectangles','symmetry-axis-one','symmetry-axis-all','reflect-vertical','reflect-horizontal','reflect-diagonal','symmetry-complete-half'].includes(id)){
        assert(G.openCheck(pts,d.challenge,d.diagram.gridSize),'Every open construction has valid example: '+id);
        assert(G.openCheck(pts.slice().reverse(),d.challenge,d.diagram.gridSize),'Reversed vertex order accepted: '+id);
        const mirror=pts.map(p=>({x:d.diagram.gridSize-1-p.x,y:p.y}));
        const flip=p=>({x:d.diagram.gridSize-1-p.x,y:p.y});
        const reflected=d.challenge.referencePts?{...d.challenge,referencePts:d.challenge.referencePts.map(flip),...(d.challenge.mirrorPts?{mirrorPts:d.challenge.mirrorPts.map(flip)}:{})}:d.challenge;
        assert(G.openCheck(mirror,reflected,d.diagram.gridSize),'Reflected solution with reflected given edges accepted: '+id);
        assert(!G.openCheck(pts.slice(0,id.startsWith('cut-')||id.startsWith('symmetry-axis-')?pts.length-1:2),d.challenge,d.diagram.gridSize),'Incomplete drawing rejected: '+id);
      }
      if(id.startsWith('symmetry-shade-')){
        const c=d.challenge,side=d.diagram.gridSize-1,[a,b]=c.mirrorPts;
        const transform=p=>a.x===b.x?{x:2*a.x-1-p.x,y:p.y}:a.y===b.y?{x:p.x,y:2*a.y-1-p.y}:(b.x-a.x)===(b.y-a.y)?{x:p.y,y:p.x}:{x:side-1-p.y,y:side-1-p.x};
        const key=p=>p.x+','+p.y,given=new Set(c.referenceCells.map(key));
        const expected=[...new Set(c.referenceCells.map(transform).map(key).filter(k=>!given.has(k)))].sort();
        assert(expected.length>0&&JSON.stringify(expected)===JSON.stringify(pts.map(key).sort()),'Independent reflection formula agrees with missing-cell model');
        assert(G.openCheck(pts,d.challenge,d.diagram.gridSize)&&G.openCheck(pts.slice().reverse(),d.challenge,d.diagram.gridSize),'All missing cells accepted in any order');
        assert(!G.openCheck(pts.slice(0,-1),c,d.diagram.gridSize)&&!G.openCheck([...pts,c.referenceCells[0]],c,d.diagram.gridSize)&&!G.openCheck([...pts,pts[0]],c,d.diagram.gridSize),'Missing, given and duplicate cells rejected');
      }
      if(selectTypes.includes(id)){
        const c=d.challenge,mask=pts.reduce((n,p)=>n|(1<<(p.y*3+p.x)),0);
        assert(c.options.length===6&&pts.length>=2&&pts.length<=3,'Six choices with two or three correct answers');
        if(id.startsWith('property-counterexample-')){
          const independent=c.options.reduce((bits,o,j)=>bits|(propertyExpected(id,o.points)?1<<j:0),0);
          assert(independent===mask,'Every selected counterexample satisfies the condition but contradicts the conclusion');
        }
        if(id.startsWith('property-statements-')){
          const independent=c.options.reduce((bits,o,j)=>bits|(statementExpected(c,o)?1<<j:0),0);
          assert(independent===mask,'Independent statement truth checks agree for every seeded figure');
        }
        if(id.startsWith('property-metric-')){
          const independent=c.options.reduce((bits,o,j)=>bits|(propertyExpected(id,o.points,c.metricTarget)?1<<j:0),0);
          assert(independent===mask,'Independent cell and exposed-edge count agrees for every generated comparison');
        }
        for(let i=0;i<64;i++){
          const chosen=Array.from({length:6},(_,j)=>({x:j%3,y:Math.floor(j/3)})).filter((_,j)=>i&(1<<j));
          assert(G.openCheck(chosen,c,d.diagram.gridSize)===(i===mask),'Exactly one complete selection set accepted');
        }
        assert(G.openCheck(pts.slice().reverse(),c,d.diagram.gridSize)&&!G.openCheck([...pts,pts[0]],c,d.diagram.gridSize),'Choice order irrelevant, duplicates rejected');
      }
      if(transformTypes.includes(id)||id==='translate-describe'){
        const c=d.challenge,ref=c.referencePts,target=c.solutionPts||c.targetPts,centre=c.centre||{x:0,y:0},turn=c.turns||0;
        // Independent explicit quarter/half-turn formulas, not the iterative
        // rotation implementation. The y-up convention is mathematical.
        const expected=ref.map(p=>{const x=p.x-centre.x,y=p.y-centre.y;
          const q=turn===1?{x:-y,y:x}:turn===-1?{x:y,y:-x}:turn===2?{x:-x,y:-y}:{x,y};
          return {x:q.x+centre.x+c.move.x,y:q.y+centre.y+c.move.y};
        });
        assert(JSON.stringify(target)===JSON.stringify(expected)&&G.area(ref)===G.area(target),'Independent formula matches congruent transformed outline');
        assert(target.concat(ref,c.centre?[c.centre]:[]).every(p=>p.x>=0&&p.y>=0&&p.x<d.diagram.gridSize&&p.y<d.diagram.gridSize),'Original, target and centre fit the grid');
        if(transformTypes.includes(id)){
          assert(G.openCheck(target,c,d.diagram.gridSize)&&G.openCheck(target.slice().reverse(),c,d.diagram.gridSize)&&G.openCheck([...target.slice(1),target[0]],c,d.diagram.gridSize),'Transformed boundary accepted in alternative orders');
          assert(!G.openCheck(ref,c,d.diagram.gridSize)&&!G.openCheck(target.slice(0,2),c,d.diagram.gridSize),'Unmoved and incomplete shapes rejected');
          const shifted=target.map(p=>({x:p.x+1,y:p.y}));
          assert(!G.openCheck(shifted,c,d.diagram.gridSize),'Incorrect location rejected even when congruent');
        }else assert(c.choices.length===4&&new Set(c.choices).size===4&&c.choices.includes(c.expectedChoice),'Four distinct translation descriptions with a unique answer');
      }
      if(inverseTypes.includes(id)){
        const c=d.challenge,N=d.diagram.gridSize,ref=c.referencePts,target=c.targetPts||pts;
        if(id.startsWith('rotate-centre')){
          const p=pts[0],mean=arr=>({x:arr.reduce((n,q)=>n+q.x,0)/arr.length,y:arr.reduce((n,q)=>n+q.y,0)/arr.length}),a=mean(ref),b=mean(target);
          const dx=a.x-p.x,dy=a.y-p.y,turn=c.turns,q=turn===1?{x:-dy,y:dx}:turn===-1?{x:dy,y:-dx}:{x:-dx,y:-dy};
          assert(Math.abs(p.x+q.x-b.x)<1e-9&&Math.abs(p.y+q.y-b.y)<1e-9,'Independent centroid relationship confirms rotation centre');
          let valid=0;
          for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(G.openCheck([{x,y}],c,N))valid++;
          assert(valid===1&&G.openCheck(pts,c,N),'Exactly one valid centre on the whole grid');
        }else if(c.choices){
          assert(c.choices.length===3&&new Set(c.choices).size===3&&c.choices.includes(c.expectedChoice),'Three distinct choices with correct transformation');
        }else{
          assert(G.openCheck(pts,c,N)&&G.openCheck(pts.slice().reverse(),c,N)&&!G.openCheck(ref,c,N),'Inverse/composite drawing accepts reversed boundary but not the unchanged shape');
          assert(G.area(ref)===G.area(pts),'Inverse/composite isometry preserves area');
        }
      }
      if(similarityTypes.includes(id)){
        const c=d.challenge,N=d.diagram.gridSize,a=c.referencePts,b=c.solutionPts||c.targetPts;
        const lengths=p=>p.map((q,i)=>(q.x-p[(i+1)%p.length].x)**2+(q.y-p[(i+1)%p.length].y)**2).sort((x,y)=>x-y),sa=lengths(a),sb=lengths(b);
        assert([...a,...b].every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<N&&p.y>=0&&p.y<N),'Scale diagrams fit actual grid');
        if(id==='similarity-classify'){
          // Generated comparisons are rectangles or right triangles, where
          // sorted side-length ratios independently determine similarity.
          const similar=sa.every((v,i)=>v*sb[0]===sb[i]*sa[0]);
          const expected=!similar?'Neither':sa[0]===sb[0]?'Congruent':'Similar but not congruent';
          assert(c.expectedChoice===expected,'Independent side-ratio classification agrees with model');
        }else{
          const k=c.scaleNum/c.scaleDen;
          assert(sa.every((v,i)=>v*c.scaleNum*c.scaleNum===sb[i]*c.scaleDen*c.scaleDen)&&Math.abs(G.area(b)-G.area(a)*k*k)<1e-9,'Linear distances scale by k and areas by k squared');
          if(c.solutionPts){
            assert(a.every((p,i)=>(p.x-c.centre.x)*c.scaleNum===(b[i].x-c.centre.x)*c.scaleDen&&(p.y-c.centre.y)*c.scaleNum===(b[i].y-c.centre.y)*c.scaleDen),'Independent centre-based scale formula');
            assert(G.openCheck(b,c,N)&&G.openCheck(b.slice().reverse(),c,N)&&!G.openCheck(a,c,N)&&!G.openCheck(b.map(p=>({x:p.x+1,y:p.y})),c,N),'Correct scale and position required in drawing');
          }else{
            const n=id==='similarity-missing-length'?Math.sqrt(sb[0]):id==='similarity-perimeter'?G.perimeter(b):id==='similarity-area'?G.area(b):k;
            const expected=id==='similarity-scale-factor'?(c.scaleDen===1?String(c.scaleNum):c.scaleNum+'/'+c.scaleDen):String(n)+(id==='similarity-area'?' square units':' units');
            assert(c.expectedChoice===expected&&c.choices.length===4&&new Set(c.choices).size===4&&c.choices.includes(expected),'Independent scale reasoning verifies unique answer');
          }
        }
      }
      if(advancedScaleTypes.includes(id)){
        const c=d.challenge,N=d.diagram.gridSize,a=c.referencePts,b=c.targetPts||c.solutionPts,k=c.scaleNum/c.scaleDen;
        assert([...a,...b].every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<N&&p.y>=0&&p.y<N),'Advanced scale task fits selected grid');
        assert(Math.abs(G.area(b)-G.area(a)*k*k)<1e-9,'Signed and fractional area ratio is squared');
        const maps=(p,o,q)=>(p.x-o.x)*c.scaleNum===(q.x-o.x)*c.scaleDen&&(p.y-o.y)*c.scaleNum===(q.y-o.y)*c.scaleDen;
        if(id==='enlarge-centre'){
          assert(a.every((p,i)=>maps(p,pts[0],b[i])),'Independent rational formula confirms centre');
          let count=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(G.openCheck([{x,y}],c,N))count++;
          assert(count===1&&G.openCheck(pts,c,N),'Exactly one centre is accepted');
        }else if(c.solutionPts){
          assert(a.every((p,i)=>maps(p,c.centre,b[i]))&&G.openCheck(b,c,N)&&G.openCheck(b.slice().reverse(),c,N)&&!G.openCheck(a,c,N),'Signed and rational constructions accept exact image only');
        }else{
          const expected=id==='similarity-factor-from-area'?(c.scaleDen===1?String(c.scaleNum):c.scaleNum+'/'+c.scaleDen):String(id==='similarity-original-area'?G.area(a):G.perimeter(a))+(id==='similarity-original-area'?' square units':' units');
          assert(c.expectedChoice===expected&&c.choices.length===4&&new Set(c.choices).size===4,'Inverse scale reasoning answer verified');
        }
      }
      if(id==='symmetry-axis-judge')assert(G.openCheck(d.challenge.mirrorPts,{...d.challenge,type:'symmetry-axis-one'},d.diagram.gridSize)===(d.challenge.expectedChoice==='Yes'),'Proposed axis judgment agrees with exact reflection');
      if(id==='find-length')assert(parseFloat(d.challenge.answer)===G.length(pts),'Segment length is exact');
      if(id==='find-area')assert(parseFloat(d.challenge.answer)===G.area(pts),'Area is exact');
      if(id==='find-perimeter'||id==='perimeter-area')assert(pts.every((p,i)=>p.x===pts[(i+1)%pts.length].x||p.y===pts[(i+1)%pts.length].y),'Primary grid perimeter never requires an unlabelled diagonal length');
      if(id==='find-perimeter')assert(parseFloat(d.challenge.answer)===G.perimeter(pts),'Perimeter uses integer side lengths');
    }
  }

  // Number Mobile paper models retain the recursive topology and freeze all answers.
  {
    const P=TT99Goodies.publishing,N=TT99Goodies.numberMobilePaperModel;
    assert(P.canGenerate('balance')&&N.types().length===6,'Number Mobile exposes all six publishing families');
    const draft=P.createDocument();
    for(const difficulty of ['easy','medium','hard'])for(const {id} of N.types())if(id!=='same-to-both'||difficulty==='easy')draft.generate('balance',{difficulty,responseLines:2},1,id,()=>difficulty==='easy'?0.1:difficulty==='medium'?0.4:0.8);
    const items=draft.list(),hard=items.find(item=>item.data.type==='missing-weight'&&item.data.difficulty==='hard');
    const pupil=P.renderItem(hard,false),teacher=P.answerGraphic(hard);
    assert(pupil.querySelectorAll('[data-nm-paper-bar]').length===3&&teacher.querySelectorAll('[data-nm-paper-bar]').length===3,'Hard missing-number paper retains both hanging branches');
    assert([...pupil.querySelectorAll('[data-nm-paper-value]')].filter(n=>n.textContent==='?').length===2&&!([...teacher.querySelectorAll('[data-nm-paper-value]')].some(n=>n.textContent==='?')),'Pupil unknowns remain hidden and teacher values are revealed');
    assert(P.answerSummary(hard).includes('A =')&&P.answerSummary(hard).includes('B ='),'Multiple missing answers are identified by position');
    assert(P.pages(items,{teacher:true}).some(page=>page.getAttribute('data-worksheet-answer')==='annex'),'Mixed Number Mobile worksheet includes marking annex');
    const d=hard.data,captured=P.createDocument();captured.addCurrent('balance',{diagram:d.diagram,topology:d.topology,session:{engine:{challenge:{mode:'custom',revealed:true,...d.challenge}},generator:{difficulty:'hard',spec:{...d.challenge,difficulty:'hard'}}}});
    assert(P.signature(captured.list()[0])===P.signature(hard),'Number Mobile captures exact recursive question topology');
    for(const difficulty of ['easy','medium','hard'])for(const {id} of N.types())for(let i=0;i<25;i++){
      let seed=i+100;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
      const v=N.generate(id,{difficulty},rng),ch=v.challenge,tokens=new Map([...v.diagram.left,...v.diagram.right].map(x=>[String(x.id),x]));
      const sum=ns=>ns.reduce((a,n)=>a+(n.kind==='branch'?sum(n.left)+sum(n.right):tokens.get(String(n.id)).value),0);
      const L=sum(v.topology.roots.left),R=sum(v.topology.roots.right);
      const walk=ns=>ns.forEach(n=>{if(n.kind==='branch'){assert(sum(n.left)===sum(n.right),'Each generated hanging bar is balanced');walk(n.left);walk(n.right)}});
      walk(v.topology.roots.left);walk(v.topology.roots.right);
      if(id==='missing-weight'||id==='same-to-both')assert(L===R,'Equality task is balanced');
      if(id==='make-balance'||id==='find-difference')assert(Number(ch.answer)===Math.abs(L-R),'Mobile difference is exact');
      if(id==='choose-relation')assert(ch.answer===(difficulty==='easy'?(L===R?'=':L>R?'>':'<'):(L>R?'Left side':'Right side')),'Mobile comparison is exact');
      if(id==='spot-false-equality')assert(L!==R&&ch.answer.startsWith('No.'),'False equality is indeed false');
    }
  }

  // Equal-groups worksheets must not expose solutions on the pupil page.
  {
    const P=TT99Goodies.publishing,T=TT99Goodies.timesTablePaperModel;
    assert(P.canGenerate('times-table')&&T.types().length===6,'Times-table publishing covers every challenge family');
    const draft=P.createDocument();
    for(const {id} of T.types())draft.generate('times-table',{responseLines:2},1,id,()=>0.1);
    const items=draft.list(),build=items.find(item=>item.data.type==='build-fact'),c=build.data.challenge;
    const pupil=P.renderItem(build,false),teacher=P.answerGraphic(build);
    assert(pupil.querySelector('[data-tv-paper-working]')&&!pupil.querySelector('[data-tv-paper-dot]'),'Build-fact pupil page supplies blank drawing space');
    assert(teacher.querySelectorAll('[data-tv-paper-group]').length===c.targetGroups&&teacher.querySelectorAll('[data-tv-paper-dot]').length===c.targetGroups*c.targetItems,'Teacher diagram has the exact target groups and dot count');
    assert(P.answerNote(build).includes('exactly'),'Equal groups annex states the marking criteria');
    assert(P.pages(items,{teacher:true}).some(page=>page.getAttribute('data-worksheet-answer')==='annex'),'Times-table worksheet includes teacher annex');
    const captured=P.createDocument();captured.addCurrent('times-table',{...build.data,diagram:{groupsCount:1,itemsPerGroup:1},challenge:{...c,revealed:true}});
    assert(P.signature(captured.list()[0])===P.signature(build),'Times-table capture preserves the original question after manipulation');
    for(const {id} of T.types())for(let i=0;i<30;i++){
      let seed=i+1;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
      const d=T.generate(id,{},rng),{groupsCount:g,itemsPerGroup:n}=d.diagram,q=d.challenge;
      if(id==='find-total')assert(Number(q.answer)===g*n,'Equal group total is exact');
      if(id==='related-division')assert(Number(q.answer)===n,'Related division is exact');
      if(id==='commutative-fact')assert(g!==n&&q.answer===n+' × '+g+' = '+g*n,'Reversed multiplication fact is correct');
      if(id==='spot-error')assert(q.answer.startsWith(q.wrongTotal===g*n?'Yes':'No'),'Error classification is correct');
      if(id==='build-fact')assert(q.answer===q.targetGroups+' × '+q.targetItems+' = '+q.targetGroups*q.targetItems,'Construction target is exact');
      if(id==='write-repeated')assert(q.answer===Array.from({length:g},()=>n).join(' + ')+' = '+g*n,'Repeated addition is correct');
    }
  }

  // Factor evidence and frozen solutions use the same question generator as the widget.
  {
    const P=TT99Goodies.publishing,F=TT99Goodies.factorPaperModel;
    assert(P.canGenerate('factors')&&F.types().length===7,'Factors publishes every existing challenge family');
    const draft=P.createDocument();
    for(const {id} of F.types())draft.generate('factors',{responseLines:2},1,id,()=>0.1);
    const items=draft.list();
    assert(items.length===7&&items.every(item=>P.answerSummary(item)),'Factors questions have frozen answers');
    const missing=items.find(item=>item.data.type==='missing-factor');
    const pupil=P.renderItem(missing,false),teacher=P.answerGraphic(missing);
    assert(pupil.querySelector('[data-fe-paper-equation]').textContent.includes('?')&&!teacher.querySelector('[data-fe-paper-equation]').textContent.includes('?'),'Factor rectangle pupil question hides the missing factor and teacher graphic solves it');
    assert(teacher.querySelectorAll('[data-fe-paper-cell]').length===missing.data.diagram.a,'Factor rectangle has the exact number of cells');
    assert(P.pages(items,{teacher:true}).some(page=>page.getAttribute('data-worksheet-answer')==='annex'),'Factors worksheet has graphical marking annex');
    const captured=P.createDocument();captured.addCurrent('factors',{...missing.data,challenge:{...missing.data.challenge,revealed:true}});
    assert(P.signature(captured.list()[0])===P.signature(missing),'Revealed factor challenge captures the original question');
    for(const {id} of F.types())for(let i=0;i<20;i++){
      const d=F.generate(id,{},()=>i/20),{a,b}=d.diagram,c=d.challenge;
      const factors=n=>Array.from({length:n},(_,j)=>j+1).filter(v=>n%v===0);
      if(id==='missing-factor')assert(Number(c.answer)*Number(c.prompt.split(' ×')[0].split(' ').pop())===a,'Factor pair product is exact');
      if(id==='common-factors')assert(c.answer===factors(a).filter(v=>b%v===0).join(', '),'Common factors are complete');
      if(id==='hcf')assert(Number(c.answer)===Math.max(...factors(a).filter(v=>b%v===0)),'Highest common factor is exact');
      if(id==='lcm'){const n=Number(c.answer);assert(n%a===0&&n%b===0&&!Array.from({length:n/a-1},(_,j)=>a*(j+1)).some(v=>v%b===0),'Lowest common multiple is minimal');}
      if(id==='prime-or-composite')assert(c.answer===(factors(a).length===2?'Prime':'Composite'),'Classification is correct');
      if(id==='explain-prime')assert(factors(a).length===2,'Prime reasoning uses a prime number');
      if(id==='divisible-by')assert(c.answer.startsWith(a%c.hiddenDivisor===0?'Yes':'No'),'Divisibility answer is exact');
    }
  }

  // The FDP publication model is shared with the live widget.
  {
    const P=TT99Goodies.publishing,F=TT99Goodies.fdpPaperModel;
    assert(P.canGenerate('fdp')&&F.types().length===6,'FDP publishes all six challenge families');
    const draft=P.createDocument();
    const ids=F.types().map(x=>x.id);
    for(const id of ids)draft.generate('fdp',{responseLines:2},1,id,()=>0.1);
    const items=draft.list();
    assert(items.length===6&&items.every(item=>P.answerSummary(item)),'All FDP challenge families have frozen answers');
    const build=items.find(item=>item.data.type==='build-percentage');
    const pupil=P.renderItem(build,false),teacher=P.answerGraphic(build);
    assert(!pupil.querySelector('[data-fdp-shaded="1"]')&&teacher.querySelectorAll('[data-fdp-shaded="1"]').length===build.data.challenge.targetNumerator,'FDP pupil shading is blank and teacher graphic is solved');
    assert(P.answerNote(build).includes('Accept any valid shading'),'FDP marking guidance accepts equivalent valid shading');
    assert(P.pages(items,{teacher:true}).some(page=>page.getAttribute('data-worksheet-answer')==='annex'),'FDP mixed-family worksheet includes teacher annex');
    const live=F.generate('build-percentage',{},()=>0.1);
    const captured=P.createDocument();captured.addCurrent('fdp',{...live,diagram:{numerator:0,denominator:1},challenge:{...live.challenge,revealed:true}});
    assert(P.signature(captured.list()[0])===P.signature(build),'FDP current challenge capture preserves original question after reveal or manipulation');
    for(const type of ids){
      for(let i=0;i<12;i++){
        const d=F.generate(type,{},()=>i/12),c=d.challenge,{numerator:n,denominator:den}=d.diagram;
        if(type==='to-decimal')assert(Number(c.answer)===n/den,'FDP decimal answer is exact');
        if(type==='to-percentage')assert(Math.abs(parseFloat(c.answer)-n/den*100)<1e-8,'FDP percentage answer is exact');
        if(type==='build-percentage')assert(Math.abs(c.targetNumerator/c.targetDenominator*100-c.targetPercent)<1e-8,'FDP shading target is exact');
        if(type==='simplify-fraction'){const [a,b]=c.answer.split('/').map(Number);assert(a*den===b*n,'FDP simplified answer is equivalent');}
      }
    }
  }


  hub.click();await tick();assert(picker.hidden,'Arithmetic Hub opens directly without a category menu');
  const mcRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='maths-canvas');
  const mcFrame=mcRecord&&document.querySelector('[data-board-object="'+mcRecord.id+'"]');
  for(let attempt=0;attempt<40&&mcFrame&&!mcFrame.classList.contains('is-ready');attempt++)await tick(50);
  const mcAdd=[...mcFrame.querySelectorAll('[data-board-quick-actions] button')].find(button=>button.textContent.trim()==='+ Tile');
  assert(mcAdd,'Maths Canvas exposes Add Tile directly on the frame');
  mcAdd.click();await tick();
  const mcDoc=mcFrame.querySelector('iframe').contentDocument;
  const tilePalette=document.getElementById('gd-board-floating-controls');
  const tilePick=tilePalette.querySelector('[data-board-control-index][data-mc-add], [data-board-control-index][data-mc-stage-add]');
  assert(visible(tilePalette)&&tilePalette.querySelector('.gd-mc-stage-palette')&&tilePalette.querySelectorAll('button[data-board-control-index]').length>4,'Frame Add Tile opens the contextual number / operation palette on the board');
  assert(mcDoc.querySelector('#mc-board-palette').hidden,'Embedded palette remains a hidden proxy source');
  TT99Goodies.compositionBoard.remove(mcRecord.id);

  document.querySelector('[data-board-add="measurement"]').click();await tick();
  const meRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='measurement');
  const meFrame=meRecord&&document.querySelector('[data-board-object="'+meRecord.id+'"]');
  for(let attempt=0;attempt<40&&meFrame&&!meFrame.classList.contains('is-ready');attempt++)await tick(50);
  let meQuick=[...meFrame.querySelectorAll('[data-board-quick-actions] button')];
  const addRuler=meQuick.find(button=>button.textContent.trim()==='+ Ruler');
  assert(addRuler,'Measurement exposes Add Ruler directly on the frame');
  addRuler.click();await tick();
  meQuick=[...meFrame.querySelectorAll('[data-board-quick-actions] button')];
  const syncRulers=meQuick.find(button=>button.textContent.trim()==='Sync');
  assert(syncRulers,'Measurement exposes Sync after a comparison ruler exists');
  syncRulers.click();await tick();
  assert(meFrame.querySelector('iframe').contentDocument.querySelector('.gd-ruler-sync-readout'),'Synced rulers show the metric / imperial correspondence');
  TT99Goodies.compositionBoard.remove(meRecord.id);

  document.querySelector('[data-board-add="hundred-square"]').click();await tick();
  const hsRecord=TT99Goodies.compositionBoard.objects().find(x=>x.toolId==='hundred-square');
  const hsFrame=hsRecord&&document.querySelector('[data-board-object="'+hsRecord.id+'"]');
  for(let attempt=0;attempt<40&&hsFrame&&!hsFrame.classList.contains('is-ready');attempt++)await tick(50);
  const hsRule=[...hsFrame.querySelectorAll('[data-board-quick-actions] button')].find(button=>button.textContent.trim()==='Rule');
  assert(hsRule,'Hundred Square exposes Rule directly on the frame');
  hsRule.click();await tick();
  const hsDoc=hsFrame.querySelector('iframe').contentDocument;
  assert(visible(hsDoc.querySelector('.gd-hs-rule-popover')),'Frame Rule opens the compact rule picker without the full Settings panel');
  const hsEven=hsDoc.querySelector('[data-hs-rule-mode="even"]');assert(hsEven,'Compact Hundred Square rule picker includes Even');
  hsEven.click();await tick();
  assert(hsDoc.querySelectorAll('.gd-hs-cell.is-rule').length===50,'Compact rule picker applies the selected rule immediately');
  hsDoc.querySelector('[data-hs-workflow="challenge"]').click();
  const hsPicker=hsDoc.querySelector('.gd-challenge-picker');
  assert(hsPicker.querySelector('[data-gd-random-scope="all"]'),'Standard picker offers random across all challenge types');
  hsPicker.querySelector('[data-gd-random-scope]:not([data-gd-random-scope="all"])').click();await tick();
  assert(hsDoc.querySelector('.gd-challenge-banner'),'Random category generates a challenge');
  hsDoc.querySelector('[data-hs-challenge-cat="patterns"]').click();
  hsDoc.querySelector('[data-hs-challenge-type="continue-pattern"]').click();
  hsDoc.getElementById('hs-generate').click();await tick(50);
  assert(hsDoc.querySelectorAll('.gd-hs-cell.is-marked').length===3,'Pattern task marks only the three given terms');
  assert(hsDoc.querySelectorAll('.gd-hs-cell.is-hidden-number').length===0,'Pattern task does not point to the next term');
  hsDoc.querySelector('[data-hs-challenge-cat="reason"]').click();
  hsDoc.querySelector('[data-hs-challenge-type="spot-wrong-mark"]').click();
  for(let attempt=0;attempt<8;attempt++){
    hsDoc.getElementById('hs-generate').click();await tick();
    const prompt=hsDoc.querySelector('.gd-challenge-prompt').textContent;
    const k=Number(prompt.match(/multiple of ([0-9]+)/)[1]);
    const marked=[...hsDoc.querySelectorAll('.gd-hs-cell.is-marked')].map(el=>Number(el.dataset.hsValue));
    assert(marked.filter(n=>n%k!==0).length===1,'Wrong-mark task has exactly one incorrect multiple');
    assert(marked.filter(n=>n%k===0).length>=2,'Wrong-mark task contains enough valid examples');
  }
  hsDoc.querySelector('[data-hs-challenge-cat="read"]').click();
  hsDoc.querySelector('[data-hs-challenge-type="ten-more"]').click();
  hsDoc.getElementById('hs-generate').click();await tick();
  assert(hsDoc.querySelectorAll('.gd-hs-cell.is-hidden-number').length===0,'Ten-more challenge does not mark the answer location');
  hsDoc.querySelector('[data-hs-challenge-cat="patterns"]').click();
  hsDoc.querySelector('[data-hs-challenge-type="mark-rule"]').click();
  hsDoc.getElementById('hs-generate').click();await tick();
  const hsMarkModel=hsDoc.defaultView.TT99Goodies.lessonState.capture('hundred-square').model;
  assert(!/✓|do not fit/.test(hsDoc.querySelector('[data-hs-target-status]').textContent),'Marking does not provide premature correctness feedback');
  hsDoc.querySelector('[data-board-action="reveal"]').click();await tick();
  assert(hsDoc.querySelectorAll('.gd-hs-cell.is-marked').length===hsMarkModel.challenge.targetValues.length,'Reveal shows the complete marking solution');
  hsDoc.querySelector('[data-board-action="reveal"]').click();await tick();
  assert(hsDoc.querySelectorAll('.gd-hs-cell.is-marked').length===0,'Hiding the solution restores the pupil marks');
  const checker=hsDoc.defaultView.TT99Goodies.challengeKit;
  assert(checker.pupilAnswerCorrect(checker.pupilSpec('multiplication-equation'),['12 = 3 x 4'],'4 × 3 = 12'),'Array accepts reversed factors and equality');
  assert(!checker.pupilAnswerCorrect(checker.pupilSpec('multiplication-equation'),['2 × 6 = 12'],'4 × 3 = 12'),'Array rejects unrelated factors with the same product');
  assert(!checker.pupilAnswerCorrect(checker.pupilSpec('equation'),['3 × 4 = 12'],'4 × 3 = 12'),'Explicit commutative tasks still require the requested factor order');
  assert(checker.pupilAnswerCorrect(checker.pupilSpec('clock-face'),['3:25'],'3:25 pm'),'Analogue reading does not require AM or PM');
  assert(checker.pupilAnswerCorrect(checker.pupilSpec('clock-face'),['3:25 am'],'3:25 pm'),'Analogue reading does not infer an invisible period');
  assert(!checker.pupilAnswerCorrect(checker.pupilSpec('clock-12'),['3:25 am'],'3:25 pm'),'Explicit AM/PM conversion still checks the period');
  const equation=checker.pupilSpec('addition-equation');
  assert(checker.pupilAnswerCorrect(equation,['5 + 9 + 4 = 18'],'4 + 5 + 9 = 18'),'Equivalent reordered addition equation is accepted');
  assert(checker.pupilAnswerCorrect(equation,['18 = 9 + 4 + 5'],'4 + 5 + 9 = 18'),'Reversed equality is accepted');
  assert(!checker.pupilAnswerCorrect(equation,['6 + 6 + 6 = 18'],'4 + 5 + 9 = 18'),'Unrelated equation with same total is rejected');
  assert(!checker.pupilAnswerCorrect(equation,['5 + 9 + 4 = 19'],'4 + 5 + 9 = 18'),'Incorrect sum is rejected');
  TT99Goodies.compositionBoard.remove(hsRecord.id);

  const clock=objects[0];
  const boardRect=canvas.getBoundingClientRect();
  pointer(canvas,'pointerdown',boardRect.left+5,boardRect.top+5,43);
  pointer(document,'pointerup',boardRect.left+5,boardRect.top+5,43);
  assert(!clock.classList.contains('is-selected'),'Touching blank canvas removes object focus');
  assert(getComputedStyle(clock.querySelector('[data-board-context]')).display==='none','Object chrome disappears completely when unfocused');

  // Clear the initial Clock at every viewport width. Only the expensive
  // all-widget catalogue smoke pass is desktop-only.
  assert(TT99Goodies.compositionBoard.objects().length===1&&TT99Goodies.compositionBoard.objects()[0].toolId==='clock','Only the initial Clock remains before fixture cleanup');
  TT99Goodies.compositionBoard.remove(firstClockRecord.id);
  assert(TT99Goodies.compositionBoard.objects().length===0&&document.querySelectorAll('[data-board-object]').length===0,'All initial test objects can be cleared before the next test');
  if(innerWidth>=900){
    const mounted=[],clipFailures=[];
    for(const toolButton of tools){
      toolButton.click();
      const record=TT99Goodies.compositionBoard.objects().slice(-1)[0];
      assert(record,'Board creates a record for '+toolButton.getAttribute('aria-label'));
      const frame=document.querySelector('[data-board-object="'+record.id+'"]');
      let ready=false;
      for(let attempt=0;attempt<40;attempt++){
        if(frame?.classList.contains('is-ready')){ready=true;break}
        await tick(50);
      }
      assert(ready,toolButton.getAttribute('aria-label')+' mounts successfully as an isolated live whiteboard object');
      await tick(80);
      const innerStage=frame?.querySelector('iframe')?.contentDocument?.getElementById('gd-stage');
      if(innerStage){
        const label=toolButton.getAttribute('aria-label');
        const vertical=innerStage.scrollHeight-innerStage.clientHeight;
        const horizontal=innerStage.scrollWidth-innerStage.clientWidth;
        if(vertical>3||horizontal>3)clipFailures.push(label+' (vertical +'+Math.max(0,vertical)+'px, horizontal +'+Math.max(0,horizontal)+'px)');
      }
      if(record.toolId!=='balance'){
        const stateApi=frame.querySelector('iframe').contentWindow.TT99Goodies.lessonState;
        assert(stateApi?.supports(record.toolId),'State adapter is registered for '+record.toolId);
        const saved=stateApi.capture(record.toolId);
        assert(saved.tool===record.toolId&&saved.version===1&&saved.model,'Captures editable state for '+record.toolId);
        assert(stateApi.restore(record.toolId,saved),'Restores editable state for '+record.toolId);
        assert(stateApi.capture(record.toolId).tool===saved.tool,'Restored state is readable for '+record.toolId);
      }
      mounted.push(record.toolId);
      TT99Goodies.compositionBoard.remove(record.id);
      await tick();
    }
    assert(mounted.length===tools.length,'Every palette manipulative completed the embedded-object smoke pass');
    assert(clipFailures.length===0,'Whiteboard frame clipping: '+clipFailures.join('; '));
  }

  // Exercise the actual saved-board library with a mixed editable lesson.
  const api=TT99Goodies.compositionBoard;
  async function addForSave(id){
    api.add(id);const record=api.objects().slice(-1)[0],frame=document.querySelector('[data-board-object="'+record.id+'"]');
    for(let i=0;i<50&&!frame.classList.contains('is-ready');i++)await tick(40);
    assert(frame.classList.contains('is-ready'),'Lesson object is ready: '+id);await tick(50);
    return {record,frame,doc:frame.querySelector('iframe').contentDocument};
  }
  // Shared mode picker: audit every catalogue item, dispatch real native mode
  // handlers, and preserve chart data when changing representations.
  const modeAudit=TT99Goodies.modeControl.audit();
  assert(modeAudit.length===24&&modeAudit.every(t=>t.multi||t.reason),'Every widget declares primary modes or a single-purpose reason');
  for(const item of modeAudit){
    const fixture=await addForSave(item.id),bridge=fixture.doc.defaultView.TT99Goodies.modeControl,picker=fixture.frame.querySelector('[data-board-mode-picker]'),select=picker.querySelector('select');
    const before=bridge.read();
    if(!item.multi){assert(picker.hidden&&!before,'Single-purpose widget does not add a mode control: '+item.id);api.remove(fixture.record.id);continue}
    assert(before&&before.options.length>=2&&!picker.hidden,'Shared mode control appears for '+item.id);
    const pr=picker.getBoundingClientRect(),sr=select.getBoundingClientRect(),cr=picker.querySelector('span').getBoundingClientRect(),mr=fixture.frame.querySelector('[data-board-move]').getBoundingClientRect();
    const center=r=>r.top+r.height/2;
    assert(Math.abs(center(pr)-center(sr))<1.5&&Math.abs(center(pr)-center(cr))<3,'Mode text control and chevron vertically centred: '+item.id);
    assert(Math.abs(center(pr)-center(mr))<2,'Mode dropdown and move handle aligned: '+item.id);
    assert(getComputedStyle(select).marginTop==='0px'&&getComputedStyle(select).marginBottom==='0px','Theme margins cannot shift native mode select: '+item.id);

    const alternate=before.options.find(o=>o.value!==before.value&&!o.disabled);
    assert(alternate,'Alternative mode available: '+item.id);
    const snapshot=()=>fixture.doc.defaultView.TT99Goodies.lessonState.capture(item.id).model;
    const original=item.id==='statistics-table'?JSON.stringify(snapshot().data.rows):null;
    select.value=alternate.value;select.dispatchEvent(new Event('change',{bubbles:true}));await tick(100);
    assert(bridge.read().value===alternate.value&&select.value===alternate.value,'Mode switch is applied to actual widget: '+item.id);
    if(item.id==='angles'){
      const targets=[['polygon:free-polygon','polygon','shapeView','free-polygon'],['polygon:free-quadrilateral','polygon','shapeView','free-quadrilateral'],['centre:euler','polygon','triangleCentre','euler'],['centre:centroid','polygon','showMedians',true],['circle:sector','circle','circleView','sector'],['circle:tangent','circle','circleView','tangent'],['construct','construct',null,null],['polygon:free-triangle','polygon','triangleCentre','none']];
      assert(select.querySelectorAll('optgroup').length>=6&&select.options.length>=25,'Geometry header presents grouped teaching topics and workspaces directly');
      for(const [value,mode,key,expected] of targets){
        select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));await tick(100);
        const d=snapshot().demo;
        assert(select.value===value&&bridge.read().value===value&&d.mode===mode&&(!key||d[key]===expected),'Direct geometry topic opens without inspector: '+value);
      }
      const shape=fixture.doc.getElementById('ag-shape-view');shape.value='rectangle';shape.dispatchEvent(new fixture.doc.defaultView.Event('change',{bubbles:true}));await tick(100);
      assert(select.value==='polygon:rectangle','Changes in geometry settings also synchronise the topic header');
    }
    if(item.id==='statistics-table'){
      assert(JSON.stringify(snapshot().data.rows)===original,'Changing statistical representation preserves dataset');
      assert(fixture.doc.querySelector('.gd-mode-hint')?.textContent===bridge.read().hint,'Data representation has its contextual teaching hint');
      fixture.frame.querySelector('[data-board-context]').click();await tick();
      fixture.frame.querySelector('[data-board-mode-hint]').click();await tick();
      assert(!fixture.doc.querySelector('.gd-mode-hint'),'Teaching hint can be hidden');
      fixture.frame.querySelector('[data-board-context]').click();await tick();
      fixture.frame.querySelector('[data-board-mode-hint]').click();await tick();
      assert(fixture.doc.querySelector('.gd-mode-hint'),'Teaching hint can be restored');
    }
    api.remove(fixture.record.id);
  }
  let geometryViewportSummary='';
  // G7: restore every generated family through the real mounted lesson
  // adapter. Seed the snapshot with a valid pupil attempt, capture the
  // result, leave the challenge, and restore the captured JSON again.
  {
    const id='angles',fixture=await addForSave(id),doc=fixture.doc,G=doc.defaultView.TT99Goodies,M=G.angles,CK=G.challengeKit,L=G.lessonState,P=G.publishing;
    const initial=L.capture(id),copy=x=>JSON.parse(JSON.stringify(x)),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    let seed=77121,checked=0,subpartChecks=0,actualResponseCaptures=0;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    let printSeed=41739;const printRng=()=>((printSeed=(Math.imul(printSeed,1664525)+1013904223)>>>0)/4294967296);
    // Audit every native family at real iframe viewport sizes, not CSS
    // transforms of one fixed layout. Scrolling on a compact screen is
    // acceptable; inaccessible clipped controls or zero-size diagrams are not.
    const iframe=fixture.frame.querySelector('iframe'),layoutFailures=[],layoutCounts={};
    function viewportSize(w,h){iframe.style.width=w+'px';iframe.style.height=h+'px';}
    function auditLayout(type,size,state='answered'){
      const stage=doc.getElementById('gd-stage'),visual=stage.querySelector('.gd-ag-visual'),svg=visual?.querySelector('svg.gd-ag-lab-canvas, :scope > svg, [data-ag-linked-work-panel] > svg'),banner=stage.querySelector('.gd-challenge-banner'),win=doc.defaultView;
      const key=state+' '+size.join('x'),stats=layoutCounts[key]||=( {checked:0,scroll:0,scrollFamilies:[]} );stats.checked++;
      const fail=message=>layoutFailures.push(type+' @ '+key+': '+message);
      if(!visual||!svg||!banner){fail('Missing challenge content');return}
      const s=stage.getBoundingClientRect(),v=visual.getBoundingClientRect(),g=svg.getBoundingClientRect(),b=banner.getBoundingClientRect();
      if(g.width<=0||g.height<=0)fail('Zero-size SVG');
      if(v.top<b.bottom-3)fail('Question overlaps workspace');
      if(stage.scrollWidth>stage.clientWidth+4)fail('Horizontal overflow '+stage.scrollWidth+'/'+stage.clientWidth);
      if(stage.scrollHeight>stage.clientHeight+4){
        stats.scroll++;stats.scrollFamilies.push(type);
        if(!['auto','scroll'].includes(win.getComputedStyle(stage).overflowY))fail('Vertical overflow is inaccessible');
      }
      const controls=[...banner.querySelectorAll('button,input,select,textarea'),...visual.querySelectorAll('button,input,select,textarea')].filter(n=>n.getClientRects().length&&win.getComputedStyle(n).visibility!=='hidden'&&!n.closest('[hidden]'));
      for(const control of controls){
        // Floating overlays manage their own clipping/positioning.
        if(control.closest('.gd-ag-local-instrument,.gd-ag-full-panel'))continue;
        const q=control.getBoundingClientRect();
        if(q.width<=0||q.height<=0)continue;
        if(q.left<s.left-4||q.right>s.right+4)fail('Control outside viewport: '+(control.getAttribute('aria-label')||control.textContent||control.placeholder||control.tagName).trim().slice(0,65));
        if(q.bottom-s.top+stage.scrollTop>stage.scrollHeight+6)fail('Control below reachable stage');
      }
      stage.scrollTop=0;
    }

    for(const family of M.types({enrichment:true})){
      const generated=M.generate({type:family.id,mode:family.mode,level:'medium',enrichment:true},rng);
      const task=CK.normalise({...generated,geometryMode:generated.mode,mode:'standard',answerMode:'manual',revealed:false});
      const isBuild=M.labTypes.includes(task.type),isDraw=['draw','draw-reflex'].includes(task.type);
      const values=isBuild||isDraw?[]:task.parts?task.parts.map(p=>String(p.answer)): [task.answer];
      const lab=isBuild?M.labSolution(task):null,attempt=isDraw?task.angle:null;
      const snapshot={...initial,model:{...initial.model,year:'custom',enrichment:true,workflow:'challenge',task,scope:task.type,lab,attempt,pupil:{values,status:'Correct!',correct:true}}};
      viewportSize(1000,760);
      L.restore(id,copy({...snapshot,model:{...snapshot.model,lab:null,attempt:null,pupil:{values:[],status:'',correct:false}}}));
      auditLayout(task.type,[1000,760],'unanswered');
      // Sample all three difficulty levels through the actual print adapter.
      for(const [level] of M.LEVELS){
        const sample=M.generate({type:family.id,mode:family.mode,level,enrichment:true},printRng),item=P.record(id,'challenge',sample),pupil=P.renderItem(item,false),teacher=P.renderItem(item,true),key=P.answerGraphic(item);
        for(const card of [pupil,teacher,key]){
          const vb=card.getAttribute('viewBox').split(/[ ,]+/).map(Number);
          assert(vb.length===4&&vb.every(Number.isFinite)&&vb[2]>0&&vb[3]>0,'Valid printable dimensions: '+family.id+' '+level);
          assert(![...card.querySelectorAll('*')].some(n=>[...n.attributes].some(a=>/(^|[ ,])(?:NaN|Infinity)(?=$|[ ,])/.test(a.value))),'No nonfinite printable coordinates: '+family.id+' '+level);
        }
        assert(pupil.getAttribute('data-worksheet-answer')==='pupil'&&teacher.getAttribute('data-worksheet-answer')==='teacher','Pupil and teacher cards use separate render paths: '+family.id);
        assert(!pupil.querySelector('[data-ag-linked-answer],[data-ag-construction-key]'),'No explicit teacher-only geometry overlay on pupil card: '+family.id);
        assert(pupil.querySelectorAll('[data-worksheet-response-field]').length===(sample.parts?.length||0),'One printed response field per answer part: '+family.id);
        assert(!teacher.querySelector('[data-worksheet-response-field]'),'Teacher card contains answers rather than blank part fields: '+family.id);
        assert(String(P.answerSummary(item))===String(sample.answer),'Published key preserves generated answer: '+family.id);
      }
      if(['linked-cyclic-angles','linked-intersecting-chords','linked-regular-polygon-reverse'].includes(task.type)){
        const visual=doc.querySelector('.gd-ag-visual'),diagram=visual.querySelector('svg'),fields=doc.querySelectorAll('[data-gd-pupil-field]');
        assert(fields.length===3&&Array.from(fields).every(f=>!f.value),'New linked challenge starts with three empty independent fields: '+task.type);
        assert(!diagram.querySelector('[data-ag-linked-answer]'),'No teacher answer annotation in pupil diagram');
        if(task.type!=='linked-regular-polygon-reverse'){
          assert(diagram.querySelector('[data-ag-linked-circle]'),'Circle reasoning has a genuine circle diagram');
          const names=Array.from(diagram.querySelectorAll('[data-ag-point-label]')).map(n=>n.textContent).sort().join('');
          assert(names===(task.type==='linked-cyclic-angles'?'ABCD':'ABCDP'),'Named geometry matches question: '+task.type);
        }else assert(!diagram.querySelector('polygon'),'Reverse polygon does not reveal its side count');
        doc.querySelector('[data-ag-linked-view="working"]').click();
        assert(doc.querySelector('[data-ag-linked-drawing] .gd-ag-lab-canvas'),'New linked challenge provides actual drawing workspace');
        doc.querySelector('[data-ag-linked-view="diagram"]').click();
        assert(Array.from(doc.querySelectorAll('[data-gd-pupil-field]')).every(f=>!f.value),'Returning to question preserves unanswered fields');
      }
      if(!doc.querySelector('[data-qa-answer-layout-done]')){
        const host=doc.createElement('div');host.dataset.qaAnswerLayoutDone='1';host.style.cssText='width: min(340px, 100%);position:absolute;visibility:hidden;pointer-events:none';host.innerHTML=TT99Goodies.challengeKit.bannerHtml({prompt:'Find the angles',answer:'a) x = 70 °; b) y = 110 °; c) 24 cm',revealed:true},{actions:[{action:'previous',label:'Previous'},{action:'next',label:'Next'},{action:'end',label:'Exit challenge'}]});doc.body.append(host);
        const answer=host.querySelector('.gd-challenge-answer'),units=[...answer.querySelectorAll('.gd-answer-unit')],win=doc.defaultView;
        assert(answer.parentElement.classList.contains('gd-challenge-banner')&&!answer.closest('.gd-challenge-actions'),'Revealed answer has its own banner row');
        assert(units.length===3&&units.map(n=>n.textContent).join('|')==='70 °|110 °|24 cm'&&units.every(n=>win.getComputedStyle(n).whiteSpace==='nowrap'),'Values and degree or length units are unbreakable');
        assert(answer.scrollWidth<=answer.clientWidth+1,'Complete answer fits within a narrow banner');
        host.remove();
      }
      const banner=doc.querySelector('.gd-challenge-banner'),kicker=banner.querySelector('.gd-challenge-kicker').getBoundingClientRect(),actions=banner.querySelector('.gd-challenge-actions').getBoundingClientRect();
      assert(Math.abs((kicker.top+kicker.height/2)-(actions.top+actions.height/2))<5,'Geometry navigation shares header row: '+task.type);
      // A restored green status is not proof that the actual pupil input
      // and marking route works. Exercise the fresh response before restore.
      if(!isBuild&&!isDraw){
        const check=doc.querySelector('[data-gd-pupil-check]'),fields=[...doc.querySelectorAll('[data-gd-pupil-field]')],choices=[...doc.querySelectorAll('[data-gd-pupil-choice]')],feedback=()=>doc.querySelector('.gd-pupil-feedback');
        assert(check&&check.disabled,'Fresh question starts unanswered: '+task.type);
        if(task.choices){
          assert(choices.length===task.choices.length,'All answer choices available: '+task.type);
          const wrong=choices.find(b=>b.dataset.gdPupilChoice!==String(task.answer)),right=choices.find(b=>b.dataset.gdPupilChoice===String(task.answer));
          assert(wrong&&right,'Distinct correct and incorrect choices: '+task.type);
          wrong.click();check.click();assert(feedback().classList.contains('is-wrong'),'Wrong choice rejected: '+task.type);
          right.click();check.click();
        }else{
          assert(fields.length===values.length,'Online response count matches answer parts: '+task.type);
          const put=(i,v)=>{fields[i].value=String(v);fields[i].dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}))};
          values.forEach((v,i)=>put(i,i===0?'not a number':v));check.click();assert(feedback().classList.contains('is-wrong'),'Invalid numeric response rejected: '+task.type);
          if(task.parts){
            // Each individual field must affect the result, including the
            // last field and tolerance-aware measurement responses.
            for(let i=0;i<values.length;i++){
              values.forEach((v,j)=>put(j,j===i?'':v));
              assert(check.disabled,'Incomplete response cannot be checked: '+task.type+' part '+i);
              values.forEach((v,j)=>put(j,j===i?Number(v)+Math.max(1,2*(task.parts[i].tolerance||0)):v));
              assert(!check.disabled,'Complete response can be checked: '+task.type+' part '+i);
              check.click();
              assert(feedback().classList.contains('is-wrong')&&feedback().textContent.includes((values.length-1)+' of '+values.length+' correct'),'Exactly one incorrect subpart is detected: '+task.type+' part '+i);
              subpartChecks++;
            }
          }
          values.forEach((v,i)=>put(i,v));check.click();
        }
        assert(feedback().classList.contains('is-correct')&&check.disabled,'Actual correct pupil response accepted: '+task.type);
        const actual=L.capture(id).model.pupil;
        assert(actual.correct&&equal(actual.values,values),'Actual assessed pupil response captured: '+task.type);
        snapshot.model.pupil=copy(actual);actualResponseCaptures++;
      }
      L.restore(id,copy(snapshot));const saved=L.capture(id);
      auditLayout(task.type,[1000,760]);
      viewportSize(620,480);
      auditLayout(task.type,[620,480]);
      const compact=doc.querySelector('[data-ag-compact-tabs]');
      if(compact){
        const toolbar=compact.parentElement,win=doc.defaultView,tools=toolbar.querySelector('[data-ag-compact-instruments]'),options=toolbar.querySelector('[data-ag-compact-options]'),stateBefore=L.capture(id);
        assert(win.getComputedStyle(compact).display!=='none'&&win.getComputedStyle(tools).display!=='none'&&win.getComputedStyle(options).display==='none','Compact drawing tools start visible with secondary options folded: '+task.type);
        compact.querySelector('[data-ag-compact-page-button="options"]').click();
        assert(win.getComputedStyle(tools).display==='none'&&win.getComputedStyle(options).display!=='none','Secondary actions remain accessible in compact mode: '+task.type);
        auditLayout(task.type,[620,480],'options');
        compact.querySelector('[data-ag-compact-page-button="tools"]').click();
        assert(equal(stateBefore,L.capture(id)),'Switching compact trays must not change the challenge or pupil drawing: '+task.type);
      }
      viewportSize(1000,760);
      if(compact)assert(doc.defaultView.getComputedStyle(compact).display==='none'&&doc.defaultView.getComputedStyle(compact.parentElement.querySelector('[data-ag-compact-options]')).display!=='none','Large viewport restores full toolbar: '+task.type);
      assert(equal(saved.model.task,task),'Restored challenge retains givens, prompt and marking: '+task.type);
      assert(saved.model.workflow==='challenge'&&saved.model.scope===task.type,'Restored challenge retains workflow and scope: '+task.type);
      assert(saved.model.pupil.correct&&equal(saved.model.pupil.values,values),'Restored correct pupil response: '+task.type);
      assert(doc.querySelector('#gd-stage .gd-challenge-banner')&&doc.querySelector('#gd-stage svg'),'Restored challenge renders: '+task.type);
      assert(doc.querySelector('[data-gd-pupil-check]')?.disabled,'Restored checked challenge remains checked: '+task.type);
      if(isBuild)assert(M.labCheck(saved.model.lab,task).correct,'Restored construction remains correct: '+task.type);
      if(isDraw)assert(saved.model.attempt===attempt,'Restored angle attempt remains exact: '+task.type);
      // Compare actual printable pupil card before and after restore, not
      // incidental SVG layout state in the embedded live workspace.
      const before=P.createDocument(),after=P.createDocument();
      before.addCurrent(id,{task});after.addCurrent(id,saved.model);
      assert(P.renderItem(before.list()[0],false).isEqualNode(P.renderItem(after.list()[0],false)),'Restored worksheet changes original question: '+task.type);
      L.restore(id,initial);
      L.restore(id,copy(saved));const reopened=L.capture(id);
      assert(equal(reopened.model.task,saved.model.task)&&equal(reopened.model.pupil,saved.model.pupil),'Capture / reopen loses task or pupil work: '+task.type);
      if(isBuild)assert(equal(reopened.model.lab.points,saved.model.lab.points)&&equal(reopened.model.lab.segments,saved.model.lab.segments)&&equal(reopened.model.lab.circles,saved.model.lab.circles),'Reopen changes construction ink: '+task.type);
      checked++;
      if(checked%12===0)await tick();
    }
    assert(checked===M.FAMILIES.length,'Every geometry family restored');
    assert(Object.entries(layoutCounts).filter(([key])=>!key.startsWith('options ')).every(([,s])=>s.checked===M.FAMILIES.length),'Every family audited at both viewport sizes');
    assert(layoutCounts['options 620x480']?.checked===M.labTypes.length+2,'Every construction and drawing reasoning family audits both compact trays');
    console.log('Geometry assessment audit: '+actualResponseCaptures+' actual assessed responses captured; '+subpartChecks+' individual blank/wrong subpart cases checked.');
    geometryViewportSummary=JSON.stringify(layoutCounts);
    console.log('Geometry viewport audit: '+geometryViewportSummary);
    assert(!layoutFailures.length,'Geometry viewport audit: '+layoutFailures.slice(0,40).join('; '));
    iframe.style.removeProperty('width');iframe.style.removeProperty('height');
    // Switch between an already maximised explorer and a linked working tab.
    // The iframe must never enter the free-drawing full-board mode simply
    // because the challenge happens to contain a scratch drawing.
    L.restore(id,initial);await tick();
    const max=fixture.frame.querySelector('[data-board-maximise]');
    max.click();await tick(80);
    const linked=M.generate({type:'linked-isosceles',enrichment:true},rng);
    const linkedTask=CK.normalise({...linked,geometryMode:linked.mode,mode:'standard',answerMode:'manual',revealed:false,workingView:'working'});
    L.restore(id,{...initial,model:{...initial.model,workflow:'challenge',task:linkedTask,scope:linkedTask.type,lab:M.labEmpty(true)}});
    await tick(100);
    assert(fixture.frame.classList.contains('is-geometry-teaching-max')&&!fixture.frame.classList.contains('is-geometry-board'),'Switching maximised geometry into linked working mode retains responsive challenge frame');
    assert(doc.querySelector('.gd-challenge-banner')?.getBoundingClientRect().height>0&&doc.querySelector('[data-ag-linked-drawing] [data-ag-free-workspace]'),'Maximised linked challenge retains prompt and drawing');
    L.restore(id,initial);
    const restoredFrame=()=>!fixture.frame.classList.contains('is-geometry-teaching-max')||!!doc.querySelector('#gd-stage > .gd-ag-shape-reference');
    for(let i=0;i<20&&!restoredFrame();i++)await tick(25);
    assert(restoredFrame(),'Leaving a maximised challenge restores the explorer layout: '+fixture.frame.className+'; mode='+L.capture(id).model.demo.mode+'; challenge='+!!doc.querySelector('.gd-challenge-banner'));
    max.click();await tick();
    api.remove(fixture.record.id);
  }
  // User-reported semicircle construction: visible names differ from
  // underlying point identities. Both automatic and explicit role mappings
  // must use the actual drawing, including edits made while the library is open.
  {
    const id='angles',fixture=await addForSave(id),doc=fixture.doc,win=doc.defaultView,G=win.TT99Goodies,M=G.angles,L=G.lessonState;
    const cap=()=>L.capture(id),initial=cap(),st=M.labEmpty(true);
    st.points=[[200,300],[600,300],[400,80],[400,520],[400,300],[520,140]];
    st.names=['A','B','C','D','E','F'];st.nextName=6;st.segments=[[0,1],[0,5],[1,5]];st.circles=[{i:4,r:200,construction:true}];st.pointLabels={E:{text:'O'}};
    L.restore(id,{...initial,model:{...initial.model,task:null,workflow:'build',demo:{...initial.model.demo,mode:'construct',labDrawing:st},freeLab:st}});await tick();
    doc.querySelector('[data-ag-tool="construction-library"]').click();
    for(let i=0;i<40&&!doc.querySelector('[data-ag-method-id="angle-in-semicircle"]');i++)await tick(50);
    const panel=doc.querySelector('[data-ag-method-panel]');panel.querySelector('[data-ag-method-id="angle-in-semicircle"]').click();
    const role=k=>panel.querySelector('[data-ag-method-role="'+k+'"]'),action=k=>panel.querySelector('[data-ag-method-action="'+k+'"]'),feedback=()=>panel.querySelector('[data-ag-method-independent-feedback]').textContent;
    role('T').closest('details').open=true;assert(role('T').value==='','Unlabelled role is not guessed');
    const rename=(index,label)=>{const work=doc.querySelector('.gd-ag-lab-canvas'),v=new win.DOMPoint(...st.points[index]).matrixTransform(work.getScreenCTM());for(const type of ['pointerdown','pointerup'])work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:47,button:0,clientX:v.x,clientY:v.y}));doc.querySelector('[data-ag-point-label-edit]').click();doc.querySelector('[data-ag-point-label-text]').value=label;doc.querySelector('[data-ag-point-label-action="apply"]').click();const confirm=doc.querySelector('[data-ag-selection-menu] [data-ag-rename-confirmation]');if(!confirm.hidden){assert(M.labPointText(cap().model.demo.labDrawing,index)!==label,'Duplicate request does not change names before confirmation');confirm.querySelector('[data-ag-rename-cancel]').click();assert(M.labPointText(cap().model.demo.labDrawing,index)!==label,'Cancel leaves both labels unchanged');doc.querySelector('[data-ag-point-label-action="apply"]').click();confirm.querySelector('[data-ag-rename-confirm]').click()}doc.querySelector('[data-ag-selection-close]')?.click()};
    rename(5,'T');
    role('T').dispatchEvent(new win.Event('focus'));assert(role('T').value==='F'&&role('T').selectedOptions[0].textContent==='T','Renamed point T is immediately visible and auto-selected using stable ID F');
    assert([...role('T').options].some(o=>o.textContent==='O'&&o.value==='E')&&![...role('T').options].some(o=>o.textContent==='F'),'All displayed dropdown names match canvas labels');
    action('check-independent').click();assert(feedback().includes('All checked relationships'),'Actual right-angle construction passes with renamed T');
    rename(2,'T');const renamed=cap().model.demo.labDrawing;assert(M.labPointText(renamed,2)==='T'&&M.labPointText(renamed,5)==='C','Confirmed duplicate rename swaps visible names');assert(new Set(renamed.points.map((_,i)=>M.labPointText(renamed,i).toUpperCase())).size===renamed.points.length,'All visible point labels remain unique');
    role('T').dispatchEvent(new win.Event('focus'));role('T').value='F';role('T').dispatchEvent(new win.Event('change',{bubbles:true}));action('refresh-points').click();assert(role('T').value==='F','Explicit point identity survives renaming and refresh');
    action('check-independent').click();assert(feedback().includes('All checked relationships'),'Stable point selection still verifies correct geometry');
    assert(JSON.stringify(cap().model.demo.labDrawing.names)===JSON.stringify(st.names),'Renaming never changes internal point identifiers');
    api.remove(fixture.record.id);
  }
  // A real compass keeps its opening when the sheet is put away. Persist
  // the exact setting independently of ink and never save a pending gesture.
  {
    const id='angles',fixture=await addForSave(id),doc=fixture.doc,win=doc.defaultView,G=win.TT99Goodies,M=G.angles,L=G.lessonState;
    const cap=()=>L.capture(id),reopen=s=>L.restore(id,JSON.parse(JSON.stringify(s)));
    const tool=k=>doc.querySelector('[data-ag-tool="'+k+'"]');
    const tap=p=>{const work=doc.querySelector('.gd-ag-lab-canvas'),v=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());for(const type of ['pointerdown','pointerup'])work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:47,button:0,clientX:v.x,clientY:v.y}))};
    const initial=cap(),st=M.labEmpty(true);st.points=[[200,200],[320.123456,200]];st.names=['A','B'];st.nextName=2;
    reopen({...initial,model:{...initial.model,task:null,workflow:'build',demo:{...initial.model.demo,mode:'construct',labDrawing:st},freeLab:st}});await tick();
    const radius=Math.hypot(st.points[1][0]-st.points[0][0],st.points[1][1]-st.points[0][1]);
    tool('compass').click();tool('compass-pickup').click();tap(st.points[0]);tap(st.points[1]);
    let saved=cap(),opening=saved.model.demo.labDrawing.compassOpening;
    assert(opening?.retained===true&&Math.abs(opening.radius-radius)<1e-9,'Picked-up exact opening saved before any circle is drawn');
    assert(saved.model.demo.labDrawing.circles.length===0,'Picking up a distance adds no ink');
    reopen(saved);await tick();tool('compass').click();
    assert(tool('compass-opening').getAttribute('aria-pressed')==='true','Retained setting restored');
    tap([500,300]);let drawing=cap().model.demo.labDrawing;
    assert(drawing.circles.length===1&&Math.abs(drawing.circles[0].r-radius)<1e-9,'Reopened compass transfers original unrounded distance');
    tool('compass-opening').click();saved=cap();assert(saved.model.demo.labDrawing.compassOpening.retained===false,'Explicit Change opening is persisted');
    reopen(saved);await tick();tool('compass').click();
    assert(!tool('compass-opening').disabled&&tool('compass-opening').getAttribute('aria-pressed')==='false','Previous exact opening remains available but not locked');
    tool('compass-opening').click();assert(cap().model.demo.labDrawing.compassOpening.radius===radius,'Keep opening restores previous exact radius');
    tool('reset').click();assert(!cap().model.demo.labDrawing.compassOpening,'Reset clears saved compass setting');
    const entry=()=>doc.querySelector('[data-ag-opening-entry]'),value=()=>doc.querySelector('[data-ag-opening-value]'),apply=()=>doc.querySelector('[data-ag-opening-apply]');
    assert(cap().model.demo.labDrawing.points.length===0&&!tool('compass-pickup').disabled,'Numeric pickup available on a blank sheet');
    tool('compass-pickup').click();
    assert(!entry().hidden&&value().dataset.gdKeypad==='dimension','Pickup opens a numerical radius field with touch keypad support');
    const blank=JSON.stringify(cap().model.demo.labDrawing);
    for(const invalid of ['','0','-2','NaN','3.2.5','3 cm']){
      value().value=invalid;apply().click();
      assert(value().getAttribute('aria-invalid')==='true'&&!entry().hidden&&JSON.stringify(cap().model.demo.labDrawing)===blank,'Invalid opening leaves geometry and retained setting unchanged: '+invalid);
    }
    value().value='3.25';apply().click();
    drawing=cap().model.demo.labDrawing;
    assert(entry().hidden&&drawing.compassOpening.retained&&drawing.compassOpening.radius===130&&!drawing.points.length&&!drawing.circles.length,'3.25 cm is retained exactly without adding any ink');
    tool('compass-pickup').click();value().value='8.99';tool('compass-pickup').click();
    assert(entry().hidden&&cap().model.demo.labDrawing.compassOpening.radius===130,'Cancel pickup leaves previous exact radius unchanged');
    tool('compass-pickup').click();value().value='2,37';value().dispatchEvent(new win.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    saved=cap();assert(entry().hidden&&Math.abs(saved.model.demo.labDrawing.compassOpening.radius-94.8)<1e-9,'Enter accepts a decimal comma and keeps full radius precision');
    reopen(saved);await tick();tool('compass').click();
    tap([350,250]);tap([600,250]);drawing=cap().model.demo.labDrawing;
    assert(drawing.circles.length===2&&drawing.circles.every(c=>Math.abs(c.r-94.8)<1e-9),'Numerical opening survives reopening and transfers to multiple circles');
    tool('compass-pickup').click();tap([350,250]);assert(!entry().hidden,'Numerical alternative remains available after first paper point');
    value().value='1.23';apply().click();
    assert(entry().hidden&&Math.abs(cap().model.demo.labDrawing.compassOpening.radius-49.2)<1e-9,'Numerical choice can replace an incomplete paper pickup without drawing');
    tool('compass-pickup').click();value().value='5';value().dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    assert(entry().hidden&&Math.abs(cap().model.demo.labDrawing.compassOpening.radius-49.2)<1e-9,'Escape cancels numerical entry without altering the retained setting');
    tool('compass-pickup').click();tool('compass').click();assert(entry().hidden,'Switching away from compass hides the numerical entry');

    api.remove(fixture.record.id);
  }
  // Angles: live construction, exact assessment and capture of revealed work.
  {
    const id='angles',fixture=await addForSave(id),doc=fixture.doc,G=doc.defaultView.TT99Goodies,M=G.angles,cap=()=>G.lessonState.capture(id).model;
    assert(doc.querySelector('#gd-stage svg'),'Angle explorer mounts a geometry diagram');
    const svg=()=>doc.querySelector('#gd-stage svg'),bounds=()=>svg().getAttribute('viewBox').split(' ').map(Number);
    assert(bounds()[2]<=550&&bounds()[3]<=310,'Default semicircular protractor uses a tight content viewBox');
    const scaleLabels=[...svg().querySelectorAll('text')].filter(el=>/^[0-9]+$/.test(el.textContent));
    assert(scaleLabels.length>=19&&scaleLabels.every(el=>{const r=Number(el.closest('[data-me-protractor-radius]')?.getAttribute('data-me-protractor-radius'));const f=Number(el.getAttribute('font-size'));return r>0&&f/r>=13/247-1e-8&&f/r<=14/247+1e-8}),'Protractor numerals use the compact proportional scale');
    const rot=doc.getElementById('ag-rotation');rot.value='90';rot.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}));await tick();
    assert(bounds()[2]<=310&&bounds()[3]<=550,'Rotated semicircle frames its geometry without clipping');
    const value=doc.getElementById('ag-value');value.value='270';value.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}));await tick();
    assert(bounds()[2]===bounds()[3]&&bounds()[2]<=550,'Reflex protractor uses a compact full-circle frame');
    // The same angle-fact renderer is used for the whiteboard and teacher key.
    const straight=TT99Goodies.publishing.createDocument();
    straight.generate('angles',TT99Goodies.publishing.defaultSettings('angles'),1,'straight');
    const graphic=TT99Goodies.publishing.answerGraphic(straight.list()[0]);
    const marks=[...graphic.querySelectorAll('[data-ag-angle-mark]')],labels=[...graphic.querySelectorAll('[data-ag-angle-label]')];
    assert(marks.length===2&&marks[0].getAttribute('data-ag-radius')!==marks[1].getAttribute('data-ag-radius'),'Adjacent angle arcs have distinct radii');
    assert(labels.length===2&&labels.every(n=>+n.getAttribute('font-size')===29),'Print geometry labels retain a consistent readable size');
    // Use the emitted print font, not the smaller live label size, when
    // checking clearance. Exercise narrow, reflex and rotated openings.
    {
      const checkPrintedAngles=(svg,type)=>{
        const [x,y,w,h]=svg.getAttribute('viewBox').split(/[ ,]+/).map(Number);
        for(const n of svg.querySelectorAll('[data-ag-angle-label][data-ag-angle-origin]')){
          const o=n.dataset.agAngleOrigin.split(' ').map(Number),start=Number(n.dataset.agAngleStart),sweep=Number(n.dataset.agAngleSweep),size=Number(n.getAttribute('font-size'));
          const box=M.labelBox([Number(n.getAttribute('x')),Number(n.getAttribute('y'))],0,n.textContent,size);
          assert(size>=29,'Printed angle retains readable size: '+type);
          for(const direction of [start,start+sweep])assert(!M.labelIntersectsLine(box,o,M.polar(...o,3000,direction)),'Printed angle label does not cross its arms: '+type+' '+n.textContent);
          assert(M.labelCorners(box).every(p=>p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h),'Printed angle label lies within diagram: '+type);
        }
      };
      checkPrintedAngles(graphic,'straight');
      let seed=83013;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      for(const type of ['straight','point','opposite','triangle','linked-isosceles','linked-parallelogram-angles','reflex']){
        for(let i=0;i<12;i++){
          const task=M.generate({type,enrichment:true,level:'hard'},rng),paper=G.publishing.createDocument();
          paper.addCurrent(id,{task});
          checkPrintedAngles(G.publishing.answerGraphic(paper.list()[0]),type);
        }
      }
    }

    
    doc.querySelector('[data-ag-workflow="challenge"]').click();await tick();
    doc.querySelector('[data-ag-challenge-mode="right-count"]').click();await tick();
    {
      const stage=doc.getElementById('gd-stage'),frame=fixture.frame,id=fixture.record.id,object=()=>api.objects().find(x=>x.id===id);
      const verifyFit=()=>{
        const bar=stage.querySelector('.gd-ag-inspect-tools').getBoundingClientRect(),svg=stage.querySelector('.gd-ag-visual > svg').getBoundingClientRect(),bounds=stage.getBoundingClientRect();
        assert(svg.height>0&&svg.top>=bar.bottom-2&&svg.bottom<=bounds.bottom+2,'Inspection diagram fully fits beneath toolbar and question');
      };
      const dragHeight=async dy=>{
        const handle=frame.querySelector('[data-board-resize]'),r=handle.getBoundingClientRect();
        pointer(handle,'pointerdown',r.left+4,r.top+4,68);
        pointer(document,'pointermove',r.left+4,r.top+4+dy,68);
        pointer(document,'pointerup',r.left+4,r.top+4+dy,68);await tick(100);
      };
      const before=object(),beforeTask=JSON.stringify(cap().task);
      await dragHeight(100);
      const after=object();
      assert(after.baseW===before.baseW&&after.scale===before.scale&&after.baseH>before.baseH,'Geometry corner drag grows logical height without scaling controls');
      assert(JSON.stringify(cap().task)===beforeTask,'Viewport resize preserves challenge givens');
      verifyFit();
      const max=frame.querySelector('[data-board-maximise]');max.click();await tick(100);
      assert(frame.style.getPropertyValue('--gd-board-scale')==='1'&&stage.querySelector('.gd-challenge-banner').getBoundingClientRect().height>0,'Maximised challenge uses actual viewport and retains prompt');
      verifyFit();
      const hostBoard=document.getElementById('gd-mixed-board'),hostViewport=document.getElementById('gd-board-viewport'),quick=frame.querySelector('[data-board-quick-actions]'),global=hostBoard.querySelector('.gd-board-global');
      const verifyDock=()=>{
        const a=quick.getBoundingClientRect(),b=global.getBoundingClientRect(),v=hostViewport.getBoundingClientRect(),bounds=hostBoard.getBoundingClientRect();
        assert(a.width>0&&a.height>0&&a.left>=bounds.left-1&&a.right<=bounds.right+1&&a.top>=bounds.top-1&&a.bottom<=v.top+1,'Expanded quick actions remain inside board and outside maths viewport');
        assert(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom,'Quick actions never overlap global toolbar');
        for(const title of ['Choose a challenge','Reveal or hide the challenge answer']){
          const button=quick.querySelector('button[aria-label="'+title+'"]'),r=button?.getBoundingClientRect();
          assert(button&&r.width>0&&r.height>0&&button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),'Expanded action is visible and hit-testable: '+title);
        }
      };
      verifyDock();
      const reveal=()=>quick.querySelector('[aria-label="Reveal or hide the challenge answer"]');
      reveal().click();await tick(80);assert(cap().task.revealed,'Docked reveal button forwards to the actual challenge');
      reveal().click();await tick(80);assert(!cap().task.revealed,'Docked hide button restores question');
      // Exercise the presentation layout class without depending on a
      // headless browser granting a user-gesture-only fullscreen request.
      hostBoard.classList.add('is-fullscreen');window.dispatchEvent(new Event('resize'));await tick(80);
      verifyDock();verifyFit();
      max.click();await tick(80);verifyDock();
      hostBoard.classList.remove('is-fullscreen');window.dispatchEvent(new Event('resize'));await tick(80);
      assert(getComputedStyle(quick).position==='absolute','Ordinary view restores object-local quick actions');
      assert(object().baseH===after.baseH&&object().scale===after.scale,'Restore preserves resized geometry widget');
    }
    doc.querySelector('[data-ag-challenge-mode="classify"]').click();await tick();
    const namedAngle=doc.querySelector('.gd-ag-visual>svg'),namedTask=cap().task,vertexName=namedAngle.querySelector('[data-ag-point-label="A"]');
    assert(vertexName,'Angle challenge names its vertex');
    const vertexDir=(Math.atan2(220-Number(vertexName.getAttribute('y')),Number(vertexName.getAttribute('x'))-400)*180/Math.PI-(namedTask.rotation||0)+720)%360;
    assert(vertexDir>=namedTask.angle,'Vertex name is outside the marked angle sector');
    const namesPaper=TT99Goodies.publishing.createDocument();namesPaper.addCurrent(id,cap());
    const paperVertex=TT99Goodies.publishing.renderItem(namesPaper.list()[0],false).querySelector('[data-ag-point-label="A"]'),paperDir=(Math.atan2(220-Number(paperVertex.getAttribute('y')),Number(paperVertex.getAttribute('x'))-400)*180/Math.PI-(namedTask.rotation||0)+720)%360;assert(paperDir>=namedTask.angle&&Number(paperVertex.getAttribute('font-size'))===29,'Published vertex remains outside the marked sector at print font size');
    doc.querySelector('[data-ag-challenge-mode="linked-isosceles"]').click();await tick();
    {
      const t=cap().task,inputs=[...doc.querySelectorAll('[data-gd-pupil-field]')],check=doc.querySelector('[data-gd-pupil-check]'),put=(i,v)=>{inputs[i].value=String(v);inputs[i].dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}))};
      assert(t.type==='linked-isosceles'&&inputs.length===3&&check.disabled,'Linked challenge starts with three independent answer fields');
      t.parts.forEach((p,i)=>put(i,p.answer+(i===1?1:0)));assert(!check.disabled,'Check enabled when all parts attempted');
      check.click();assert(doc.querySelector('.gd-pupil-feedback').textContent.includes('2 of 3 correct'),'Partial correctness feedback');
      put(1,t.parts[1].answer);check.click();assert(doc.querySelector('.gd-pupil-feedback').textContent.includes('Correct'),'All three correct answers pass');
      const working=()=>doc.querySelector('[data-ag-linked-view="working"]'),question=()=>doc.querySelector('[data-ag-linked-view="diagram"]');
      assert(question().getAttribute('aria-pressed')==='true','Linked challenge begins on the question diagram');
      working().click();await tick();
      assert(doc.querySelector('[data-ag-linked-drawing] [data-ag-free-workspace]'),'Working tab mounts the shared drawing workspace');
      const textField=doc.querySelector('[data-ag-linked-working-text]');textField.value='My angle calculation.';textField.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}));
      const tap=p=>{const work=doc.querySelector('.gd-ag-lab-canvas'),v=new doc.defaultView.DOMPoint(...p).matrixTransform(work.getScreenCTM());for(const type of ['pointerdown','pointerup'])work.dispatchEvent(new doc.defaultView.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:219,button:0,clientX:v.x,clientY:v.y}))};
      doc.querySelector('[data-ag-tool="segment"]').click();tap([100,100]);tap([300,100]);
      assert(cap().lab.segments.length===1,'Pupil can sketch in linked working space');
      question().click();assert(doc.querySelector('[data-ag-linked-work-panel] svg')&&!doc.querySelector('[data-ag-linked-drawing]'),'Question diagram restored without scratchpad overlay');
      assert(inputs.every((input,i)=>Number(input.value)===t.parts[i].answer),'Switching working tabs retains entered answers');
      working().click();assert(doc.querySelector('[data-ag-linked-working-text]').value==='My angle calculation.'&&cap().lab.segments.length===1,'Scratch drawing and written work survive tab changes');
      // Resize/maximise the real working tab, not the free drawing demo.
      {
        const frame=fixture.frame,object=()=>api.objects().find(x=>x.id===fixture.record.id),before=object(),beforeInk=JSON.stringify(cap().lab),handle=frame.querySelector('[data-board-resize]'),r=handle.getBoundingClientRect();
        pointer(handle,'pointerdown',r.left+4,r.top+4,69);
        pointer(document,'pointermove',r.left+84,r.top+4,69);
        pointer(document,'pointerup',r.left+84,r.top+4,69);await tick(100);
        const after=object();
        assert(after.baseW>before.baseW&&after.baseH===before.baseH&&after.scale===before.scale,'Linked working tab gains width without scaling challenge controls');
        assert(JSON.stringify(cap().lab)===beforeInk&&doc.querySelector('[data-ag-linked-working-text]').value==='My angle calculation.','Working viewport resize preserves exact pupil ink and text');
        const max=frame.querySelector('[data-board-maximise]');max.click();await tick(100);
        assert(!frame.classList.contains('is-geometry-board')&&frame.style.getPropertyValue('--gd-board-scale')==='1'&&doc.querySelector('.gd-challenge-banner').getBoundingClientRect().height>0,'Maximised linked drawing retains challenge interface');
        assert(JSON.stringify(cap().lab)===beforeInk&&working().getAttribute('aria-pressed')==='true','Maximising does not replace working paper or switch tabs');
        max.click();await tick(80);
        assert(object().baseW===after.baseW&&JSON.stringify(cap().lab)===beforeInk,'Restoring linked challenge preserves width and drawing');
      }
      const savedWorking=G.lessonState.capture(id);G.lessonState.restore(id,savedWorking);await tick();
      assert(doc.querySelector('[data-ag-linked-working-text]').value==='My angle calculation.'&&cap().lab.segments.length===1,'Working survives lesson restore');
      const worksheet=G.publishing.createDocument();worksheet.addCurrent(id,cap());const item=worksheet.list()[0];
      assert(!Object.hasOwn(item.data,'workingText')&&!Object.hasOwn(item.data,'workingView'),'Published question excludes private pupil working');
      doc.querySelector('[data-board-action="reveal"]').click();await tick();
      assert(doc.querySelector('[data-ag-linked-saved-working]').textContent.includes('My angle calculation.')&&cap().lab.segments.length===1,'Teacher answer preserves pupil working');
      doc.querySelector('[data-board-action="reveal"]').click();await tick();
      assert(working().getAttribute('aria-pressed')==='true','Hiding teacher answer returns to the previously selected working tab');
      assert(doc.querySelector('[data-ag-linked-working-text]').value==='My angle calculation.'&&cap().lab.segments.length===1,'Hiding teacher answer restores scratch work');
      const action=name=>doc.querySelector('[data-challenge-action="'+name+'"]');
      const old=JSON.parse(JSON.stringify(cap()));
      assert(action('next').disabled&&!action('previous').disabled,'Newest challenge has no next question but earlier questions are available');
      action('another').click();await tick();
      const newer=JSON.parse(JSON.stringify(cap()));
      assert(!newer.pupil?.values?.some(Boolean)&&!newer.lab?.segments?.length,'Another generates a fresh question without earlier answers or ink');
      action('previous').click();await tick();
      assert(cap().task.prompt===old.task.prompt&&JSON.stringify(cap().lab)===JSON.stringify(old.lab),'Previous restores exact original givens and drawing');
      assert(doc.querySelector('[data-ag-linked-working-text]').value==='My angle calculation.'&&JSON.stringify(cap().pupil.values)===JSON.stringify(old.pupil.values),'Previous restores written working and all entered answers');
      assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct')&&!action('next').disabled,'Previous retains marking and enables Next');
      const savedHistory=G.lessonState.capture(id);G.lessonState.restore(id,savedHistory);await tick();
      action('next').click();await tick();
      assert(cap().task.prompt===newer.task.prompt&&cap().task.type===newer.task.type&&!cap().pupil?.values?.some(Boolean)&&action('next').disabled,'Next restores the same later question after save and reopen');
      action('previous').click();await tick();
      assert(doc.querySelector('[data-ag-linked-working-text]').value==='My angle calculation.','Repeated navigation retains pupil work');

    }
    // Rectangle and parallel givens are shown without disclosing unknown angles.
    {
      const P=G.publishing;
      for(const type of ['linked-rectangle-diagonal-angles','linked-triangle-in-rectangle','linked-rectangle-perimeter','linked-parallelogram-angles','linked-parallel-triangle']){
        const t=M.generate({type,enrichment:true},()=>.45),item=P.record(id,'challenge',t),pupil=P.renderItem(item,false);
        assert(pupil.querySelectorAll('[data-ag-given-parallel]').length>=(type==='linked-parallel-triangle'?2:4),'Given parallel relationships are visible: '+type);
        if(type.startsWith('linked-rectangle')||type==='linked-triangle-in-rectangle')assert(pupil.querySelectorAll('[data-ag-angle-style="right-square"]').length>=2,'Known rectangle corners are marked: '+type);
        const previous=G.lessonState.capture(id);
        G.lessonState.restore(id,{...previous,model:{...previous.model,task:{...t,geometryMode:'polygon',mode:'standard',revealed:false},pupil:null,lab:null,challengeHistory:null}});await tick();
        const live=doc.querySelector('.gd-ag-visual svg');
        for(const label of live.querySelectorAll('text[data-ag-label-anchor]'))assert(label.dataset.agLabelLayout==='clear','Live point label avoids diagram marks and other labels: '+type+' '+label.textContent);
        G.lessonState.restore(id,previous);await tick();
      }
    }
    // A right-angle square must never disclose an unknown 90-degree answer.
    {
      const P=G.publishing;let seed=19;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      let example=null;
      for(let i=0;i<180;i++){const t=M.generate({type:'linked-parallel-triangle',enrichment:true},rng);if(t.parts[2].answer===90){example=t;break}}
      assert(example,'Find a seeded parallel-triangle example with unknown z=90°');
      const item=P.record(id,'challenge',example),pupil=P.renderItem(item,false),key=P.answerGraphic(item);
      assert(!pupil.querySelector('[data-ag-angle-style="right-square"]')&&key.querySelector('[data-ag-angle-style="right-square"]'),'Unknown right angle uses an arc in pupil paper and a square in the key');
      const saved=G.lessonState.capture(id);
      G.lessonState.restore(id,{...saved,model:{...saved.model,task:{...example,geometryMode:'polygon',mode:'standard',revealed:false},pupil:null,lab:null,challengeHistory:null}});await tick();
      assert(!doc.querySelector('.gd-ag-visual [data-ag-angle-style="right-square"]')&&doc.querySelector('.gd-ag-visual [data-ag-angle-style="arc"][data-ag-sweep]'),'Unknown right angle uses an arc in the live question');
      doc.querySelector('[data-board-action="reveal"]').click();await tick();
      assert(doc.querySelector('.gd-ag-visual [data-ag-angle-style="right-square"]'),'Revealed answer restores conventional right-angle marker');
      G.lessonState.restore(id,saved);await tick();
    }
    for(const type of ['measure','reflex']){
      doc.querySelector('[data-ag-challenge-mode="'+type+'"]').click();await tick();
      const t=cap().task,ms=doc.querySelector('.gd-ag-visual>svg'),w=doc.defaultView;
      assert(!ms.querySelector('[data-geometry-instrument]'),'Independent angle starts without aligned protractor: '+type);
      doc.querySelector('[data-ag-measure="show"]').click();
      assert(!ms.querySelector('[data-geometry-instrument]'),'Pupil must position instrument centre');
      const tap=(x,y)=>{const p=new w.DOMPoint(x,y).matrixTransform(ms.getScreenCTM());for(const event of ['pointerdown','pointerup'])ms.dispatchEvent(new w.PointerEvent(event,{bubbles:true,cancelable:true,pointerId:17,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}))};
      tap(403,222);assert(ms.querySelector('[data-geometry-instrument="protractor"]'),'Centre placement uses shared protractor');
      tap(...M.polar(400,220,208,t.rotation));
      const zero=ms.querySelector('[data-ag-measure-overlay]>line'),p=M.polar(400,220,208,t.rotation);
      assert(Math.hypot(+zero.getAttribute('x2')-p[0],+zero.getAttribute('y2')-p[1])<.1,'Pupil aligns zero to selected ray');
      assert(!doc.querySelector('.gd-ag-inspect-message').textContent.includes('Measured angle:'),'No numerical measurement readout');
      doc.querySelector('[data-ag-measure="format"]').click();
      assert(ms.querySelector('[data-geometry-instrument="protractor"]').textContent.includes('350'),'Full protractor available');
      const pp=TT99Goodies.publishing.createDocument();pp.addCurrent(id,cap());
      assert(!TT99Goodies.publishing.renderItem(pp.list()[0],false).querySelector('[data-geometry-instrument]'),'Printed angle requires real protractor');
      assert(TT99Goodies.publishing.answerGraphic(pp.list()[0]).querySelector('[data-geometry-instrument]'),'Teacher key includes aligned protractor');
    }
    {
      for(const relation of ['Parallel','Perpendicular','Neither']){
        const base=M.generate({type:'line-pair'},()=>.4),t={...base,relation,angle:relation==='Parallel'?0:relation==='Perpendicular'?90:85,rotation:35,answer:relation},m=M.linePairGeometry(t);
        const p=m.lines.map(([a,b])=>[b[0]-a[0],b[1]-a[1]]),cos=(p[0][0]*p[1][0]+p[0][1]*p[1][1])/(Math.hypot(...p[0])*Math.hypot(...p[1]));
        assert(relation==='Parallel'?Math.abs(Math.abs(cos)-1)<1e-8:relation==='Perpendicular'?Math.abs(cos)<1e-8:Math.abs(cos)>1e-4&&Math.abs(cos)<.99,'Actual rotated line geometry matches relationship');
        const pub=TT99Goodies.publishing,item=pub.record(id,'challenge',t),pupil=pub.renderItem(item,false),key=pub.answerGraphic(item);
        assert(pupil.querySelectorAll('[data-ag-line-pair]').length===2&&!pupil.querySelector('[data-ag-angle-mark],[data-ag-line-pair-answer],[data-geometry-instrument]'),'Pupil diagram contains only the two unmarked lines');
        assert(key.querySelector('[data-ag-line-pair-answer]').textContent===relation,'Teacher key identifies line relationship');
      }
      doc.querySelector('[data-ag-challenge-mode="line-pair"]').click();await tick();
      const t=cap().task,m=M.linePairGeometry(t),svg=doc.querySelector('.gd-ag-visual>svg'),win=doc.defaultView,picker=doc.querySelector('[data-ag-instrument]');
      const setButton=doc.querySelector('[data-ag-inspect="geometry-set"]'),setPanel=doc.querySelector('[data-ag-investigation-geometry]');
      assert(setButton&&setPanel.hidden&&!doc.querySelector('[data-ag-inspect="digital-tools"]'),'Challenge starts with a closed Geometry set and no digital category');
      setButton.click();assert(!setPanel.hidden&&setButton.getAttribute('aria-expanded')==='true','Geometry set opens from its category');
      assert(picker&&svg.querySelector('[data-ag-measure-overlay]')&&!svg.querySelector('[data-geometry-instrument]'),'Line relationship task offers physical instruments without positioning them automatically');
      assert(picker.getAttribute('role')==='group'&&picker.querySelectorAll('button[data-ag-instrument-choice]').length===5&&!picker.closest('.gd-ag-inspect-tools').querySelector('select'),'Line relationship uses five direct instrument buttons, not a dropdown');
      const tap=point=>{const p=new win.DOMPoint(...point).matrixTransform(svg.getScreenCTM());for(const type of ['pointerdown','pointerup'])svg.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:119,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}))};
      tap(m.parallel?m.points[0]:m.centre);
      for(const kind of ['protractor','ruler','square45','square30']){
        const button=picker.querySelector('[data-ag-instrument-choice="'+kind+'"]');button.click();
        assert(button.getAttribute('aria-pressed')==='true'&&picker.querySelectorAll('[aria-pressed="true"]').length===1,'Only the selected instrument is highlighted: '+kind);
        assert(svg.querySelector('[data-ag-measure-overlay] [data-geometry-instrument="'+kind+'"]'),'Line relationship offers '+kind);
      }
      assert(!svg.querySelector('[data-ag-line-pair-answer],[data-ag-angle-mark]')&&!doc.querySelector('.gd-ag-inspect-message').textContent.includes('Measured angle:'),'Instrument does not disclose the answer');
      const given=[...svg.querySelectorAll('[data-ag-line-pair]')].map(n=>n.outerHTML),draw=doc.querySelector('[data-ag-inspect="auxiliary"]');
      assert(draw,'Line relationship has the same investigation drawing palette');
      const overlay=svg.querySelector('[data-ag-measure-overlay]'),pose=()=>['centre','handle'].map(k=>{const e=overlay.querySelector('[data-ag-measure-'+k+']');return ['cx','cy'].map(n=>+e.getAttribute(n))}),before=pose();
      const [a,b]=before,at=t=>a.map((v,i)=>v+(b[i]-v)*t);
      draw.click();doc.querySelector('[data-ag-aux="line"]').click();
      assert(JSON.stringify(pose())===JSON.stringify(before),'Opening pencil preserves the set square position');
      // Separate taps by more than twice the maximum vertex snap tolerance.
      tap(at(.08));const guide=svg.querySelector('[data-ag-aux-edge-guide]');
      assert(guide,'Start on the actual set square edge locks the pencil guide');
      const edgeStart=['x1','y1'].map(k=>+guide.getAttribute(k)),edgeEnd=['x2','y2'].map(k=>+guide.getAttribute(k)),v=edgeEnd.map((n,i)=>n-edgeStart[i]);
      tap(at(.92));const line=svg.querySelector('[data-ag-aux-mark="line"]');
      assert(line,'Complete the guided line: '+JSON.stringify({before,edgeStart,edgeEnd,status:doc.querySelector('.gd-ag-inspect-message')?.textContent}));
      const distance=p=>Math.abs((p[0]-edgeStart[0])*v[1]-(p[1]-edgeStart[1])*v[0])/Math.hypot(...v);
      assert([['x1','y1'],['x2','y2']].every(keys=>distance(keys.map(k=>+line.getAttribute(k)))<1e-5),'Guided line is collinear with the actual set square edge');
      assert(JSON.stringify(pose())===JSON.stringify(before)&&overlay.querySelector('[data-geometry-instrument="square30"]'),'Drawing keeps the positioned set square unchanged');
      assert(setPanel.contains(draw)&&draw.textContent.includes('Pencil'),'Pencil belongs to the geometry set');
      const annotate=doc.querySelector('[data-ag-inspect="annotate"]');annotate.click();assert(doc.querySelector('[data-ag-investigation-annotations]').contains(doc.querySelector('[data-ag-aux-annotation-panel]'))&&JSON.stringify(pose())===JSON.stringify(before),'Annotation palette preserves the positioned set square');
      assert(doc.querySelector('[data-ag-aux="line"]').hidden,'Annotation mode does not offer a digital construction shortcut');
      assert(JSON.stringify([...svg.querySelectorAll('[data-ag-line-pair]')].map(n=>n.outerHTML))===JSON.stringify(given),'Given lines remain unchanged');
      doc.querySelector('[data-ag-inspect="clear"]').click();
      assert(!svg.querySelector('[data-ag-aux-mark]'),'Clear removes only investigation overlays');
    }
    for(const type of ['measure-side-angle','measure-longest-largest','measure-quad-features']){
      doc.querySelector('[data-ag-challenge-mode="'+type+'"]').click();await tick();
      const t=cap().task,m=M.calibratedGeometry(t),svg=doc.querySelector('.gd-ag-visual>svg'),w=doc.defaultView,picker=doc.querySelector('[data-ag-instrument]');
      doc.querySelector('[data-ag-inspect="geometry-set"]').click();
      assert(picker&&svg.querySelector('[data-ag-measure-overlay]'),'Combined measurement task supplies physical instruments');
      assert(picker.querySelectorAll('button[data-ag-instrument-choice]').length===5&&!picker.closest('.gd-ag-inspect-tools').querySelector('select'),'Combined measurement provides compact direct instrument toolbar');
      for(const b of picker.querySelectorAll('button[data-ag-instrument-choice]'))assert(b.querySelector('svg')&&b.getAttribute('aria-label')&&b.getBoundingClientRect().height>=40,'Shared icon, accessible name and touch-sized target: '+b.dataset.agInstrumentChoice);
      assert(!svg.querySelector('[data-ag-calibrated-answer]'),'No visible measurement answers');
      const tap=point=>{const p=new w.DOMPoint(...point).matrixTransform(svg.getScreenCTM());for(const event of ['pointerdown','pointerup'])svg.dispatchEvent(new w.PointerEvent(event,{bubbles:true,cancelable:true,pointerId:121,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}))};
      picker.querySelector('[data-ag-instrument-choice="ruler"]').click();tap(m.points[0]);tap(m.points[1]);
      const ruler=svg.querySelector('[data-ag-measure-overlay] [data-geometry-instrument="ruler"]'),ticks=[...ruler.querySelectorAll('[data-me-division]')];
      assert(ticks.length===101&&Math.abs(Number(ticks[1].getAttribute('x1'))-Number(ticks[0].getAttribute('x1'))-4)<1e-8,'Ruler has a calibrated 1 mm tick interval');
      picker.querySelector('[data-ag-instrument-choice="protractor"]').click();
      assert(svg.querySelector('[data-ag-measure-overlay] [data-geometry-instrument="protractor"]'),'Pupil can switch from ruler to protractor');
      assert(!doc.querySelector('.gd-ag-inspect-message').textContent.includes('Measured angle:'),'No automatic measurement result');
      const draw=doc.querySelector('[data-ag-inspect="auxiliary"]');assert(draw,'Combined measurement supports auxiliary construction');
      const centre=svg.querySelector('[data-ag-measure-centre]'),handle=svg.querySelector('[data-ag-measure-handle]'),a=['cx','cy'].map(k=>+centre.getAttribute(k)),b=['cx','cy'].map(k=>+handle.getAttribute(k)),at=t=>a.map((n,i)=>n+(b[i]-n)*t);
      draw.click();tap(at(-.65));assert(svg.querySelector('[data-ag-aux-edge-guide]'),'Protractor baseline locks the pencil guide');tap(at(.65));
      const guided=svg.querySelector('[data-ag-aux-mark="segment"]');
      assert(guided&&svg.querySelector('[data-geometry-instrument="protractor"]'),'Draw a guided auxiliary segment while the protractor remains positioned');
      const distance=p=>Math.abs((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))/Math.hypot(b[0]-a[0],b[1]-a[1]);
      assert([['x1','y1'],['x2','y2']].every(keys=>distance(keys.map(k=>+guided.getAttribute(k)))<1e-5),'Measurement segment lies along the protractor baseline');
      draw.click();picker.querySelector('[data-ag-instrument-choice="ruler"]').click();
      const rulerTicks=svg.querySelector('[data-geometry-instrument="ruler"]').querySelectorAll('[data-me-division]');
      assert(rulerTicks.length===101&&Math.abs(+rulerTicks[1].getAttribute('x1')-4)<1e-8,'Switching between modes preserves calibrated ruler scale');
      assert(svg.querySelector('[data-ag-aux-mark="segment"]'),'Changing instruments preserves the mark');
      assert(doc.querySelectorAll('[data-gd-pupil-field]').length===t.parts.length,'Every measurement has an independent online input');
      const fields=[...doc.querySelectorAll('[data-gd-pupil-field]')],mainCheck=doc.querySelector('[data-gd-pupil-check]');
      for(const [i,field] of fields.entries()){
        field.click();const pad=doc.querySelector('.gd-touch-keypad');
        assert(pad&&!pad.querySelector('[data-gd-touch-check]'),'Multi-part keypad has no redundant Check');
        pad.querySelector('[data-gd-touch-key="Clear"]').click();
        for(const key of String(t.parts[i].answer))pad.querySelector('[data-gd-touch-key="'+(key==='-'?'−':key)+'"]').click();
        pad.querySelector('[data-gd-touch-done]').click();
        assert(!doc.querySelector('.gd-touch-keypad')&&Number(field.value)===Number(t.parts[i].answer),'Done preserves the entered answer and closes only the keypad');
        assert(mainCheck.disabled===(i<fields.length-1),'Main Check becomes available only after every answer is entered');
      }
      mainCheck.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'One main Check assesses all keypad-entered answers');
      const pub=TT99Goodies.publishing,item=pub.record(id,'challenge',t),pages=pub.pages([item],{title:'Measurement check'});
      const page=pages[0],card=page.querySelector('[data-pub-item]'),nested=card.querySelector('svg'),mm=Number(page.getAttribute('data-gd-mm-per-unit')),scale=Number(card.getAttribute('width'))/card.viewBox.baseVal.width*Number(nested.getAttribute('width'))/nested.viewBox.baseVal.width;
      assert(Math.abs(mm*scale*40-10)<1e-8,'Published full-page worksheet retains exact centimetre scale');
    }
    doc.querySelector('[data-ag-challenge-mode="quad-type"]').click();await tick();
    const inspectSvg=doc.querySelector('.gd-ag-visual>svg'),inspectPoints=inspectSvg.querySelector('[data-ag-inspect-polygon]').getAttribute('points').trim().split(' ').filter(Boolean).map(v=>v.split(',').map(Number)),iw=doc.defaultView;
    const inspectTap=i=>{const p=new iw.DOMPoint(...inspectPoints[i]).matrixTransform(inspectSvg.getScreenCTM());inspectSvg.dispatchEvent(new iw.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}))};
    const dragInstrument=(svg,from,to)=>{const w=svg.ownerDocument.defaultView;for(const [type,p] of [['pointerdown',from],['pointermove',to],['pointerup',to]]){const v=new w.DOMPoint(...p).matrixTransform(svg.getScreenCTM());svg.dispatchEvent(new w.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:145,button:0,clientX:v.x,clientY:v.y}))}};
    const handlePosition=(svg,kind)=>{const el=svg.querySelector('[data-ag-measure-'+kind+']');return [+el.getAttribute('cx'),+el.getAttribute('cy')]};
    {
      const questionOutline=inspectSvg.querySelector('[data-ag-inspect-polygon]').getAttribute('points');
      const instrumentPicker=doc.querySelector('[data-ag-instrument]'),overlay=inspectSvg.querySelector('[data-ag-measure-overlay]'),physicalBtn=instrumentPicker.querySelector('[data-ag-instrument-choice="protractor"]');
      doc.querySelector('[data-ag-inspect="geometry-set"]').click();
      assert(instrumentPicker&&!instrumentPicker.closest('.gd-ag-inspect-tools').hidden&&instrumentPicker.querySelectorAll('[data-ag-instrument-choice]').length===5&&!doc.querySelector('[data-ag-inspect="ruler"],[data-ag-inspect="angle"],[data-ag-inspect="protractor"]'),'One visible physical toolbar without legacy guided shortcuts');
      const toolTiles=[...instrumentPicker.children],tileRects=toolTiles.map(e=>e.getBoundingClientRect());
      assert(toolTiles.length===6&&toolTiles[5].dataset.agInspect==='auxiliary'&&toolTiles[2].dataset.agInstrumentChoice==='compass','Geometry set contains five instruments and a pencil in the same grid');
      assert(iw.getComputedStyle(instrumentPicker).display==='grid'&&tileRects.every(r=>Math.abs(r.width-tileRects[0].width)<2&&Math.abs(r.height-tileRects[0].height)<2),'Geometry set tiles have equal dimensions: '+JSON.stringify(tileRects.map(r=>[r.width,r.height])));
      assert(tileRects[0].top===tileRects[2].top&&tileRects[3].top===tileRects[5].top&&tileRects[3].top>tileRects[0].top,'Geometry set tiles form two rows of three');
      physicalBtn.click();
      assert(overlay.querySelector('[data-geometry-instrument="protractor"]'),'One click immediately places physical protractor');
      dragInstrument(inspectSvg,handlePosition(inspectSvg,'centre'),inspectPoints[0]);
      assert(Math.hypot(...handlePosition(inspectSvg,'centre').map((v,i)=>v-inspectPoints[0][i]))<1e-6,'Centre drags and snaps to vertex: '+JSON.stringify({actual:handlePosition(inspectSvg,'centre'),expected:inspectPoints[0]}));
      const before=handlePosition(inspectSvg,'handle'),centre=handlePosition(inspectSvg,'centre'),dx=before[0]-centre[0],dy=before[1]-centre[1];
      // A random polygon edge may already be aligned with the handle. Request
      // a quarter turn instead so the movement assertion is deterministic.
      dragInstrument(inspectSvg,before,[centre[0]-dy,centre[1]+dx]);
      assert(Math.hypot(...handlePosition(inspectSvg,'handle').map((v,i)=>v-before[i]))>0.1,'Amber handle rotates the protractor');
      const instruction=doc.querySelector('.gd-ag-inspect-message'),style=iw.getComputedStyle(instruction);
      assert(parseFloat(style.fontSize)>=14&&Number(style.fontWeight)>=600&&style.color==='rgb(23, 75, 128)'&&style.backgroundColor==='rgb(237, 245, 255)','Contextual instructions use readable size, weight and contrasting blue treatment');
      for(const kind of ['protractor','ruler','square45','square30','compass']){
        instrumentPicker.querySelector('[data-ag-instrument-choice="'+kind+'"]').click();
        assert(overlay.querySelector('[data-geometry-instrument="'+kind+'"]'),'Physical overlay renders '+kind);
      }
      // A challenge must allow the same long ruler and guided diagonal as construction.
      instrumentPicker.querySelector('[data-ag-instrument-choice="ruler"]').click();
      const from=inspectPoints[1],to=inspectPoints[3],diagonal=to.map((x,i)=>x-from[i]),diagonalLength=Math.hypot(...diagonal),axis=diagonal.map(x=>x/diagonalLength);
      dragInstrument(inspectSvg,handlePosition(inspectSvg,'centre'),from);
      dragInstrument(inspectSvg,handlePosition(inspectSvg,'handle'),to);
      const resize=inspectSvg.querySelector('[data-ag-measure-resize]'),resizeAt=['x','y'].map((k,i)=>+resize.getAttribute(k)+(+resize.getAttribute(i?'height':'width'))/2),oldLength=+overlay.querySelector('[data-ag-ruler-length]').getAttribute('data-ag-ruler-length');
      dragInstrument(inspectSvg,resizeAt,resizeAt.map((x,i)=>x+axis[i]*Math.max(80,diagonalLength+24-oldLength*40)));
      const extended=overlay.querySelector('[data-ag-ruler-length]'),newLength=+extended.getAttribute('data-ag-ruler-length');
      assert(newLength>oldLength&&newLength*40>=diagonalLength,'Resize ruler to span the full diagonal: '+JSON.stringify({oldLength,newLength,diagonalLength}));
      const ticks=extended.querySelectorAll('[data-me-division]');assert(ticks.length>1&&Math.abs(+ticks[1].getAttribute('x1')-+ticks[0].getAttribute('x1')-4)<1e-8,'Resizing retains millimetre spacing');
      doc.querySelector('[data-ag-inspect="auxiliary"]').click();inspectTap(1);inspectTap(3);
      const diagonalMark=inspectSvg.querySelector('[data-ag-aux-mark="segment"]');
      assert(diagonalMark&&Math.hypot(+diagonalMark.getAttribute('x1')-from[0],+diagonalMark.getAttribute('y1')-from[1])<1e-5&&Math.hypot(+diagonalMark.getAttribute('x2')-to[0],+diagonalMark.getAttribute('y2')-to[1])<1e-5,'Extended ruler guides the entire vertex-to-vertex diagonal');
      doc.querySelector('[data-ag-aux="undo"]').click();
      instrumentPicker.querySelector('[data-ag-instrument-choice="compass"]').click();
      assert(!doc.querySelector('.gd-ag-inspect-message').textContent.includes('Measured angle:'),'Physical instruments never calculate the answer');
      assert(inspectSvg.querySelector('[data-ag-inspect-polygon]').getAttribute('points')===questionOutline,'Physical instrument operations preserve the original question');
      doc.querySelector('[data-ag-inspect="clear"]').click();assert(!overlay.children.length&&!instrumentPicker.closest('.gd-ag-inspect-tools').hidden,'Clear removes instrument while keeping toolbar available');
      {
        const layer=inspectSvg.querySelector('[data-ag-auxiliary]'),annotate=doc.querySelector('[data-ag-inspect="annotate"]'),kind=doc.querySelector('[data-ag-aux-annotation-kind]'),value=doc.querySelector('[data-ag-aux-annotation-text]'),select=k=>{kind.value=k;kind.dispatchEvent(new iw.Event('change',{bubbles:true}))},tap=p=>{const v=new iw.DOMPoint(...p).matrixTransform(inspectSvg.getScreenCTM());inspectSvg.dispatchEvent(new iw.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))},mid=inspectPoints[0].map((v,i)=>(v+inspectPoints[1][i])/2);
        annotate.click();select('equal2');tap(mid);assert(layer.querySelectorAll('[data-ag-aux-annotation="equal2"]').length===2,'Pupil can add equality ticks to the original diagram');
        select('equal3');tap(mid);assert(layer.querySelectorAll('[data-ag-aux-annotation="equal3"]').length===3&&!layer.querySelector('[data-ag-aux-annotation="equal2"]'),'Changing equality group replaces rather than stacks ticks');
        doc.querySelector('[data-ag-aux="undo"]').click();assert(layer.querySelectorAll('[data-ag-aux-annotation="equal2"]').length===2&&!layer.querySelector('[data-ag-aux-annotation="equal3"]'),'Undo restores the previous equality group');
        const tickPaths=()=>[...layer.querySelectorAll('[data-ag-aux-annotation="equal2"]')].map(n=>n.getAttribute('d')).join('|'),beforeParallel=tickPaths();
        select('parallel1');tap(mid);assert(layer.querySelector('[data-ag-aux-annotation="parallel1"]')&&layer.querySelectorAll('[data-ag-aux-annotation="equal2"]').length===2&&tickPaths()!==beforeParallel,'Parallel arrows coexist with spatially separated equality ticks');
        doc.querySelector('[data-ag-aux="undo"]').click();assert(!layer.querySelector('[data-ag-aux-annotation="parallel1"]')&&tickPaths()===beforeParallel,'Undo restores original tick layout');tap(mid);
        select('angle1');for(const i of [0,1,2])inspectTap(i);assert(layer.querySelector('[data-ag-aux-annotation="angle1"]'),'Three point selection adds angle notation');
        const corner=inspectPoints[0],prev=inspectPoints.at(-1),next=inspectPoints[1],unit=p=>{const d=p.map((v,i)=>v-corner[i]),n=Math.hypot(...d);return d.map(v=>v/n)},u=unit(prev),v=unit(next),bis=u.map((x,i)=>x+v[i]),bn=Math.hypot(...bis),inside=corner.map((x,i)=>x+35*bis[i]/bn);
        select('angle2');const cursor=new iw.DOMPoint(...inside).matrixTransform(inspectSvg.getScreenCTM());inspectSvg.dispatchEvent(new iw.PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerType:'mouse',clientX:cursor.x,clientY:cursor.y}));
        assert(layer.querySelector('[data-ag-aux-angle-preview]')&&!layer.querySelector('[data-ag-aux-annotation="angle2"]'),'Hovering inside a visible angle previews its sector without adding ink');
        tap(inside);assert(layer.querySelectorAll('[data-ag-aux-annotation="angle2"]').length===2&&!layer.querySelector('[data-ag-aux-angle-preview]'),'One tap inside an angle adds equality arcs');
        doc.querySelector('[data-ag-aux="undo"]').click();assert(!layer.querySelector('[data-ag-aux-annotation="angle2"]')&&layer.querySelector('[data-ag-aux-annotation="angle1"]'),'Undo directly selected angle keeps earlier notation');
        select('angle-custom');value.value='x';tap(inside);assert([...layer.querySelectorAll('[data-ag-aux-annotation-value]')].some(e=>e.textContent==='x'),'One tap inside an angle adds an authored unknown without revealing true value');doc.querySelector('[data-ag-aux="undo"]').click();
        const outside=corner.map((x,i)=>x-35*bis[i]/bn),outsideScreen=new iw.DOMPoint(...outside).matrixTransform(inspectSvg.getScreenCTM()),largeArc=node=>(node?.getAttribute('d')||'').split(' A ')[1]?.split(' ')[3]==='1';
        select('angle-custom');value.value='y';inspectSvg.dispatchEvent(new iw.PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerType:'mouse',clientX:outsideScreen.x,clientY:outsideScreen.y}));
        assert(largeArc(layer.querySelector('[data-ag-aux-angle-preview]')),'Hover outside the smaller angle previews the reflex sector: '+(layer.querySelector('[data-ag-aux-angle-preview]')?.getAttribute('d')||'no preview'));
        tap(outside);assert([...layer.querySelectorAll('[data-ag-aux-annotation="angle1"]')].some(largeArc)&&[...layer.querySelectorAll('[data-ag-aux-annotation-value]')].some(e=>e.textContent==='y'),'Direct reflex annotation preserves the large arc and authored label');
        doc.querySelector('[data-ag-aux="undo"]').click();assert(![...layer.querySelectorAll('[data-ag-aux-annotation="angle1"]')].some(largeArc)&&layer.querySelector('[data-ag-aux-annotation="angle1"]'),'Undo removes the reflex arc but keeps the earlier minor angle');
        select('right');tap(outside);assert(!layer.querySelector('[data-ag-aux-annotation="right"]')&&[...doc.querySelectorAll('.gd-ag-inspect-message')].some(e=>e.textContent.includes('reflex')),'Reject a right-angle symbol on the reflex side');
        select('right');tap(inside);assert(layer.querySelector('[data-ag-aux-annotation="right"]'),'Uncalibrated reasoning diagram accepts a pupil right-angle assertion');doc.querySelector('[data-ag-aux="undo"]').click();
        select('length');value.value='x';inspectTap(0);inspectTap(1);assert([...layer.querySelectorAll('[data-ag-aux-annotation-value]')].some(e=>e.textContent==='x'),'Custom unknown dimension is rendered without calculating an answer');
        assert(inspectSvg.querySelector('[data-ag-inspect-polygon]').getAttribute('points')===questionOutline,'Pupil annotations leave given geometry unchanged');
        doc.querySelector('[data-ag-aux="undo"]').click();assert(!layer.querySelector('[data-ag-aux-annotation="length"]')&&layer.querySelector('[data-ag-aux-annotation="angle1"]'),'Undo removes only latest annotation');
        const paperPoint=[400,100],nextPoint=[450,140],note=()=>layer.querySelector('[data-ag-aux-note]'),noteAction=k=>doc.querySelector('[data-ag-aux-note="'+k+'"]'),undoNote=()=>doc.querySelector('[data-ag-aux="undo"]').click();
        select('text');value.value='x + 45° = 180°';tap(paperPoint);
        assert(note()?.textContent==='x + 45° = 180°'&&Math.hypot(+note().getAttribute('x')-paperPoint[0],+note().getAttribute('y')-paperPoint[1])<2,'Free maths text can be placed independently on the paper');
        select('text-edit');tap(paperPoint);assert(note().hasAttribute('data-ag-aux-note-selected')&&value.value==='x + 45° = 180°','Tap an existing note to load its wording');
        value.value='Reason: straight line';noteAction('apply').click();assert(note().textContent==='Reason: straight line','Edit updates note without adding a second label');
        noteAction('move').click();tap(nextPoint);assert(Math.hypot(+note().getAttribute('x')-nextPoint[0],+note().getAttribute('y')-nextPoint[1])<2,'Reposition text independently of geometry');
        undoNote();assert(note().textContent==='Reason: straight line'&&Math.hypot(+note().getAttribute('x')-paperPoint[0],+note().getAttribute('y')-paperPoint[1])<2,'Undo move retains edited wording at original position');
        undoNote();assert(note().textContent==='x + 45° = 180°','Undo text edit restores wording');
        tap(paperPoint);noteAction('remove').click();assert(!note()&&layer.querySelector('[data-ag-aux-annotation="angle1"]'),'Remove note leaves mathematical markings alone');
        undoNote();assert(note()?.textContent==='x + 45° = 180°','Undo removal restores note');
        doc.querySelector('[data-ag-aux="erase"]').click();tap(paperPoint);assert(!note(),'Paper eraser also removes a text note');
        assert(inspectSvg.querySelector('[data-ag-inspect-polygon]').getAttribute('points')===questionOutline,'Text operations never alter given question geometry');
        annotate.click();assert(!kind.closest('[data-ag-aux-annotation-panel]').hidden,'Reopen annotations after using the eraser');select('arrow');const arrowStart=[300,80],arrowEnd=[400,110],newTail=[300,160],arrow=()=>layer.querySelector('[data-ag-aux-arrow]'),pointAttr=k=>arrow().getAttribute('data-ag-aux-arrow-'+k).split(',').map(Number),near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<2;
        tap(arrowStart);
        const previewPoint=new iw.DOMPoint(...arrowEnd).matrixTransform(inspectSvg.getScreenCTM());inspectSvg.dispatchEvent(new iw.PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerType:'touch',clientX:previewPoint.x,clientY:previewPoint.y}));
        assert(layer.querySelector('[data-ag-aux-arrow-preview]')&&!arrow(),'Pointer arrow previews before committing');
        tap(arrowEnd);assert(arrow()&&near(pointAttr('start'),arrowStart)&&near(pointAttr('end'),arrowEnd)&&!layer.querySelector('[data-ag-aux-arrow-preview]'),'Two arbitrary points create a paper pointer arrow');
        assert(!layer.querySelector('[data-ag-aux-edge-guide]')&&!layer.querySelector('[data-ag-aux-mark="segment"]'),'Paper arrows are not geometric straight-line construction marks');
        select('arrow-edit');tap([350,95]);assert(arrow().hasAttribute('data-ag-aux-arrow-selected'),'Arrow shaft can be selected');
        noteAction('move').click();tap(newTail);assert(near(pointAttr('start'),newTail)&&near(pointAttr('end'),[400,190]),'Moving a pointer arrow preserves its direction and length');
        undoNote();assert(near(pointAttr('start'),arrowStart)&&near(pointAttr('end'),arrowEnd),'Undo restores original arrow position');
        tap([350,95]);noteAction('remove').click();assert(!arrow()&&layer.querySelector('[data-ag-aux-annotation="angle1"]'),'Remove pointer arrow without changing mathematical marks');
        undoNote();assert(arrow(),'Undo restores removed pointer arrow');
        doc.querySelector('[data-ag-aux="erase"]').click();tap([350,95]);assert(!arrow(),'Eraser hits the pointer arrow shaft');
        assert(inspectSvg.querySelector('[data-ag-inspect-polygon]').getAttribute('points')===questionOutline,'Paper arrow operations leave question geometry unchanged');
        annotate.click();select('pen');
        const strokeEvent=(type,p,pointerType='mouse',id=71)=>{const v=new iw.DOMPoint(...p).matrixTransform(inspectSvg.getScreenCTM());inspectSvg.dispatchEvent(new iw.PointerEvent(type,{bubbles:true,cancelable:true,pointerType,pointerId:id,button:0,buttons:type==='pointerup'||type==='pointercancel'?0:1,clientX:v.x,clientY:v.y}))},ink=k=>layer.querySelector('[data-ag-aux-annotation="'+k+'"]');
        strokeEvent('pointerdown',[260,80]);strokeEvent('pointermove',[280,90]);
        assert(layer.querySelector('[data-ag-aux-ink-preview]')&&!ink('pen'),'Freehand pen previews before committing');
        strokeEvent('pointerup',[300,80]);assert(ink('pen')&&!layer.querySelector('[data-ag-aux-ink-preview]')&&ink('pen').getAttribute('d').split(' L ').length===3,'Pen commits one stroke including final release point');
        const penPath=ink('pen').getAttribute('d');select('highlighter');
        strokeEvent('pointerdown',[260,140],'touch',72);strokeEvent('pointermove',[280,150],'touch',72);strokeEvent('pointerup',[300,140],'touch',72);
        assert(ink('highlighter')&&+ink('highlighter').getAttribute('stroke-opacity')<.5&&+ink('highlighter').getAttribute('stroke-width')>+ink('pen').getAttribute('stroke-width'),'Highlighter is wider and translucent');
        undoNote();assert(!ink('highlighter')&&ink('pen').getAttribute('d')===penPath,'One undo removes one complete stroke');
        strokeEvent('pointerdown',[260,140],'touch',73);strokeEvent('pointermove',[300,140],'touch',73);strokeEvent('pointercancel',[300,140],'touch',73);
        assert(!ink('highlighter')&&!layer.querySelector('[data-ag-aux-ink-preview]'),'Cancelled pointer stroke leaves no ink');
        select('ink-edit');tap([280,90]);assert(ink('pen').hasAttribute('data-ag-aux-ink-selected'),'Select freehand stroke along its path');
        noteAction('move').click();tap([260,180]);assert(ink('pen').getAttribute('d')!==penPath,'Move complete freehand stroke');undoNote();assert(ink('pen').getAttribute('d')===penPath,'Undo restores stroke coordinates');
        doc.querySelector('[data-ag-aux="erase"]').click();tap([280,90]);assert(!ink('pen'),'Eraser removes an entire selected stroke');
        undoNote();assert(ink('pen').getAttribute('d')===penPath,'Undo restores erased stroke');
        assert(!layer.querySelector('[data-ag-aux-mark="segment"]')&&inspectSvg.querySelector('[data-ag-inspect-polygon]').getAttribute('points')===questionOutline,'Freehand annotation never alters question geometry or creates a construction segment');
        doc.querySelector('[data-ag-inspect="clear"]').click();assert(!layer.children.length,'Clear removes pupil annotations, not question diagram');
      }

      const auxiliary=inspectSvg.querySelector('[data-ag-auxiliary]'),drawMarks=doc.querySelector('[data-ag-inspect="auxiliary"]');
      instrumentPicker.querySelector('[data-ag-instrument-choice="square45"]').click();
      dragInstrument(inspectSvg,handlePosition(inspectSvg,'centre'),inspectPoints[0]);
      dragInstrument(inspectSvg,handlePosition(inspectSvg,'handle'),inspectPoints[1]);
      const placedCentre=handlePosition(inspectSvg,'centre'),placedHandle=handlePosition(inspectSvg,'handle');
      const instrumentUnchanged=()=>overlay.querySelector('[data-geometry-instrument="square45"]')&&JSON.stringify(handlePosition(inspectSvg,'centre'))===JSON.stringify(placedCentre)&&JSON.stringify(handlePosition(inspectSvg,'handle'))===JSON.stringify(placedHandle);
      drawMarks.click();assert(instrumentUnchanged(),'Draw marks keeps the aligned instrument in place');
      inspectTap(0);inspectTap(1);
      const firstSegment=auxiliary.querySelector('[data-ag-aux-mark="segment"]');
      assert(firstSegment&&instrumentUnchanged(),'Draw guided segment without moving or removing the set square');
      assert([['x1','y1'],['x2','y2']].every((keys,i)=>Math.hypot(...keys.map((k,j)=>+firstSegment.getAttribute(k)-inspectPoints[i][j]))<1e-5),'Starting at a shared square corner chooses the edge indicated by the second point');
      // Start at the very same corner, then deliberately choose the other leg.
      const squareOutline=overlay.querySelector('[data-me-square-body]').getAttribute('d').split(' Z')[0].split(' L ').map(v=>v.replace('M ','').split(' ').map(Number));
      const otherLeg=squareOutline[2],tapSquare=p=>{const v=new iw.DOMPoint(...p).matrixTransform(inspectSvg.getScreenCTM());inspectSvg.dispatchEvent(new iw.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))};
      tapSquare(placedCentre);tapSquare(otherLeg);
      const squareMarks=[...auxiliary.querySelectorAll('[data-ag-aux-mark="segment"]')],otherMark=squareMarks[1],uOther=otherLeg.map((v,i)=>v-placedCentre[i]);
      assert(squareMarks.length===2&&otherMark&&instrumentUnchanged(),'The same corner can guide a segment along the other leg');
      assert([['x1','y1'],['x2','y2']].every(keys=>{const p=keys.map(k=>+otherMark.getAttribute(k));return Math.abs((p[0]-placedCentre[0])*uOther[1]-(p[1]-placedCentre[1])*uOther[0])/Math.hypot(...uOther)<1e-5}),'Second segment follows the other actual edge');
      doc.querySelector('[data-ag-aux="undo"]').click();assert(auxiliary.querySelectorAll('[data-ag-aux-mark="segment"]').length===1,'Undo retains the first corner-guided segment');
      for(const kind of ['ray','line']){
        doc.querySelector('[data-ag-aux="'+kind+'"]').click();inspectTap(0);inspectTap(1);
        const mark=auxiliary.querySelector('[data-ag-aux-mark="'+kind+'"]'),a=[+mark.getAttribute('x1'),+mark.getAttribute('y1')],b=[+mark.getAttribute('x2'),+mark.getAttribute('y2')],distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
        assert(distance(a,b)>distance(inspectPoints[0],inspectPoints[1])&&instrumentUnchanged(),'Extended '+kind+' passes beyond its direction point while the instrument remains fixed');
        if(kind==='ray')assert(distance(a,inspectPoints[0])<1e-6,'Ray starts exactly at selected vertex');
        else assert(distance(a,inspectPoints[0])>1,'Infinite line extends behind its first point');
        doc.querySelector('[data-ag-aux="undo"]').click();assert(!auxiliary.querySelector('[data-ag-aux-mark="'+kind+'"]'),'Undo removes only the extended '+kind);
      }
      drawMarks.click();assert(instrumentUnchanged()&&inspectSvg.style.touchAction==='none','Leaving drawing resumes instrument movement without clearing its pose');
      dragInstrument(inspectSvg,handlePosition(inspectSvg,'centre'),inspectPoints[2]);
      assert(Math.hypot(...handlePosition(inspectSvg,'centre').map((v,i)=>v-inspectPoints[2][i]))<1e-6,'Instrument can be repositioned after drawing');
      doc.querySelector('[data-ag-measure="remove-instrument"]').click();assert(!overlay.children.length&&auxiliary.querySelector('[data-ag-aux-mark="segment"]'),'Remove instrument leaves auxiliary marks intact');
      drawMarks.click();
      inspectTap(0);inspectTap(1);
      assert(!doc.querySelector('[data-ag-aux="circle"]')&&!auxiliary.querySelector('[data-ag-aux-mark="circle"]')&&auxiliary.querySelectorAll('[data-ag-aux-mark="segment"]').length===1,'Without an instrument the pencil cannot draw another segment or a digital circle');
      physicalBtn.click();assert(auxiliary.querySelector('[data-ag-aux-mark="segment"]'),'Switching to physical tools retains construction marks');
      doc.querySelector('[data-ag-inspect="auxiliary"]').click();doc.querySelector('[data-ag-aux="erase"]').click();
      const mid=inspectPoints[0].map((v,i)=>(v+inspectPoints[1][i])/2),v=new iw.DOMPoint(...mid).matrixTransform(inspectSvg.getScreenCTM());
      inspectSvg.dispatchEvent(new iw.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}));
      assert(!auxiliary.querySelector('[data-ag-aux-mark]'),'Erase removes only auxiliary diagonal');
      assert(inspectSvg.querySelector('[data-ag-inspect-polygon]').getAttribute('points')===questionOutline,'Question geometry unchanged after auxiliary construction and erase');
      doc.querySelector('[data-ag-aux="undo"]').click();assert(auxiliary.querySelector('[data-ag-aux-mark="segment"]'),'Undo restores erased mark');
      doc.querySelector('[data-ag-inspect="clear"]').click();assert(!auxiliary.children.length,'Clear removes auxiliary marks as well as instruments');
      const tapPosition=p=>{const v=new iw.DOMPoint(...p).matrixTransform(inspectSvg.getScreenCTM());inspectSvg.dispatchEvent(new iw.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))};
      instrumentPicker.querySelector('[data-ag-instrument-choice="ruler"]').click();
      const origin=handlePosition(inspectSvg,'centre'),tip=handlePosition(inspectSvg,'handle'),length=Math.hypot(tip[0]-origin[0],tip[1]-origin[1]),u=tip.map((v,i)=>(v-origin[i])/length),normal=[-u[1],u[0]],at=(x,y=0)=>origin.map((v,i)=>v+x*u[i]+y*normal[i]);
      drawMarks.click();const guide=doc.querySelector('[data-ag-aux-guide="edge"]');assert(guide.hidden&&guide.getAttribute('aria-pressed')==='true','Physical pencil always requires a guide');
      tapPosition(at(30,60));assert(!auxiliary.querySelector('[data-ag-aux-edge-guide]')&&!auxiliary.querySelector('[data-ag-aux-preview]'),'Off-edge start is rejected');tapPosition(at(30));assert(auxiliary.querySelector('[data-ag-aux-edge-guide]'),'First tap locks a real ruler edge');
      tapPosition(at(180,25));const guided=auxiliary.querySelector('[data-ag-aux-mark="segment"]');
      const distanceToEdge=p=>Math.abs((p[0]-origin[0])*normal[0]+(p[1]-origin[1])*normal[1]);
      assert(guided&&distanceToEdge([+guided.getAttribute('x1'),+guided.getAttribute('y1')])<1e-5&&distanceToEdge([+guided.getAttribute('x2'),+guided.getAttribute('y2')])<1e-5,'Guided endpoints lie exactly on the drawn ruler edge despite an off-edge pointer');
      assert(!auxiliary.querySelector('[data-ag-aux-edge-guide]'),'Completed mark releases the temporary edge lock');
      const setButton=doc.querySelector('[data-ag-inspect="geometry-set"]'),setPanel=doc.querySelector('[data-ag-investigation-geometry]');
      setPanel.querySelector('[data-ag-close-panel]').click();assert(setPanel.hidden&&overlay.children.length&&auxiliary.querySelector('[data-ag-aux-mark="segment"]'),'Closing geometry set retains instrument and marks');
      setButton.click();assert(!setPanel.hidden&&Math.hypot(...handlePosition(inspectSvg,'centre').map((v,i)=>v-origin[i]))<1e-6,'Reopening geometry set retains ruler position');
      // Floating panels use the workspace's local coordinates, even if an ancestor is scaled.
      const panelHost=setPanel.parentElement,oldTransform=panelHost.style.transform,oldOrigin=panelHost.style.transformOrigin;
      panelHost.style.transformOrigin='top left';panelHost.style.transform='scale(.8)';
      const head=setPanel.querySelector('.gd-ag-full-panel-head'),hr=head.getBoundingClientRect(),bounds=panelHost.getBoundingClientRect();
      for(const [type,x,y] of [['pointerdown',hr.left+5,hr.top+5],['pointermove',bounds.left-120,bounds.top-120],['pointerup',bounds.left-120,bounds.top-120]])head.dispatchEvent(new iw.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:401,button:0,clientX:x,clientY:y}));
      let pr=setPanel.getBoundingClientRect();assert(pr.left>=bounds.left-1&&pr.top>=bounds.top-1,'Scaled geometry palette cannot escape its top-left workspace corner');
      const hr2=head.getBoundingClientRect();
      for(const [type,x,y] of [['pointerdown',hr2.left+5,hr2.top+5],['pointermove',bounds.right+120,bounds.bottom+120],['pointerup',bounds.right+120,bounds.bottom+120]])head.dispatchEvent(new iw.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:402,button:0,clientX:x,clientY:y}));
      pr=setPanel.getBoundingClientRect();assert(pr.right<=bounds.right+1&&pr.bottom<=bounds.bottom+1,'Scaled geometry palette cannot escape its bottom-right workspace corner');
      panelHost.style.transform=oldTransform;panelHost.style.transformOrigin=oldOrigin;setPanel.querySelector('[data-ag-close-panel]').click();setButton.click();

      instrumentPicker.querySelector('[data-ag-instrument-choice="ruler"]').click();
      instrumentPicker.querySelector('[data-ag-instrument-choice="compass"]').click();
      dragInstrument(inspectSvg,handlePosition(inspectSvg,'centre'),inspectPoints[0]);
      const pick=doc.querySelector('[data-ag-measure="radius-pickup"]');
      pick.click();assert(overlay.querySelector('[data-ag-inspection-radius-anchor]'),'Measurement challenge pickup starts at positioned compass centre');
      tapPosition(inspectPoints[1]);const pickupCircle=overlay.querySelector('[data-geometry-instrument="compass"]');
      assert(Math.abs(+pickupCircle.getAttribute('r')-Math.hypot(inspectPoints[1][0]-inspectPoints[0][0],inspectPoints[1][1]-inspectPoints[0][1]))<1e-6,'One endpoint sets exact compass opening');
      pick.click();doc.querySelector('[data-ag-measure="radius-transfer"]').click();tapPosition(inspectPoints[0]);tapPosition(inspectPoints[1]);
      assert(!overlay.querySelector('[data-ag-inspection-radius-anchor]'),'Two-point transfer completes without changing the original diagram');
      pick.click();doc.querySelector('[data-ag-measure="radius-cancel"]').click();
      const compass=overlay.querySelector('[data-geometry-instrument="compass"]');
      const expectedCircle=['cx','cy','r'].map(k=>+compass.getAttribute(k));drawMarks.click();
      const trace=doc.querySelector('[data-ag-aux-guide="compass"]');assert(!trace.hidden,'Positioned compass offers a trace action');trace.click();
      const traced=auxiliary.querySelector('[data-ag-aux-mark="circle"]');assert(traced&&['cx','cy','r'].every((k,i)=>Math.abs(+traced.getAttribute(k)-expectedCircle[i])<1e-6),'Traced circle uses the actual compass centre and aperture');
      doc.querySelector('[data-ag-aux="undo"]').click();assert(!auxiliary.querySelector('[data-ag-aux-mark="circle"]')&&auxiliary.querySelector('[data-ag-aux-mark="segment"]'),'Undo removes traced circle without affecting guided segment');
      const arcButton=doc.querySelector('[data-ag-aux-guide="arc"]'),arcDirection=doc.querySelector('[data-ag-aux-guide="arc-direction"]');
      assert(!arcButton.hidden,'Positioned compass offers arc tracing');
      const [cx,cy,radius]=expectedCircle,arcPoint=(angle,r=radius+100)=>[cx+r*Math.cos(angle*Math.PI/180),cy-r*Math.sin(angle*Math.PI/180)];
      arcButton.click();assert(!arcDirection.hidden,'Arc direction can be chosen');
      tapPosition(arcPoint(0));const previewPoint=new iw.DOMPoint(...arcPoint(90)).matrixTransform(inspectSvg.getScreenCTM());
      inspectSvg.dispatchEvent(new iw.PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:previewPoint.x,clientY:previewPoint.y}));
      assert(auxiliary.querySelector('path[data-ag-aux-preview]'),'Arc preview uses the locked compass');
      tapPosition(arcPoint(90));assert(!auxiliary.querySelector('[data-ag-aux-mark="arc"]'),'Arc remains provisional until confirmed');doc.querySelector('[data-ag-aux-guide="arc-confirm"]').click();
      const arcs=()=>[...auxiliary.querySelectorAll('[data-ag-aux-mark="arc"]')],sweep=n=>+n.getAttribute('data-ag-arc-sweep');
      assert(arcs().length===1&&Math.abs(sweep(arcs()[0])-90)<1e-5,'Anticlockwise arc sweeps 90 degrees');
      assert(Math.abs(+arcs()[0].getAttribute('data-ag-arc-radius')-radius)<1e-6&&arcs()[0].getAttribute('data-ag-arc-centre')===cx+','+cy,'Arc has exact compass centre and aperture');
      doc.querySelector('[data-ag-aux-guide="arc-clockwise"]').click();tapPosition(arcPoint(0));tapPosition(arcPoint(90));doc.querySelector('[data-ag-aux-guide="arc-confirm"]').click();
      assert(arcs().length===2&&Math.abs(sweep(arcs()[1])+270)<1e-5,'Clockwise arc can follow the major sweep');
      doc.querySelector('[data-ag-aux="undo"]').click();assert(arcs().length===1,'Undo removes only the latest arc');
      instrumentPicker.querySelector('[data-ag-instrument-choice="compass"]').click();
      dragInstrument(inspectSvg,handlePosition(inspectSvg,'centre'),inspectPoints[0]);
      assert(arcs().length===1&&arcs()[0].getAttribute('data-ag-arc-centre')===cx+','+cy,'Moving the compass leaves the completed arc unchanged');
      drawMarks.click();doc.querySelector('[data-ag-aux="erase"]').click();tapPosition(arcPoint(45,radius));
      assert(!arcs().length&&auxiliary.querySelector('[data-ag-aux-mark="segment"]'),'Erase can remove the arc without altering other construction marks');

      doc.querySelector('[data-ag-inspect="clear"]').click();
      {
        const rulerButton=instrumentPicker.querySelector('[data-ag-instrument-choice="ruler"]'),squareButton=instrumentPicker.querySelector('[data-ag-instrument-choice="square45"]'),keep=doc.querySelector('[data-ag-measure="keep-instruments"]');
        rulerButton.click();keep.click();
        // Exercise a non-axis-aligned ruler, deriving the reference from its
        // actual rendered measuring edge rather than a rounded visual handle.
        const o=handlePosition(inspectSvg,'centre');
        dragInstrument(inspectSvg,handlePosition(inspectSvg,'handle'),[o[0]+200*Math.cos(33*Math.PI/180),o[1]-200*Math.sin(33*Math.PI/180)]);
        const rulerBody=overlay.querySelector('[data-geometry-instrument="ruler"]'),matrix=rulerBody.transform.baseVal.getItem(0).matrix.multiply(rulerBody.transform.baseVal.getItem(1).matrix),rect=rulerBody.querySelector('rect'),magnitude=+rect.getAttribute('width'),retainedOrigin=[matrix.e,matrix.f],u=[matrix.a,matrix.b],n=[-u[1],u[0]];
        const rulerTransform=()=>overlay.querySelector('[data-geometry-instrument="ruler"]').getAttribute('transform'),initialTransform=rulerTransform();
        squareButton.click();assert(overlay.querySelector('[data-geometry-instrument="square45"]')&&rulerTransform()===initialTransform,'Adding set square retains independent ruler position');
        assert(rulerButton.dataset.agInstrumentRetained==='true'&&squareButton.getAttribute('aria-pressed')==='true','Retained and selected states are distinct');
        const slide=doc.querySelector('[data-ag-measure="slide-along-ruler"]');assert(!slide.hidden,'A retained ruler enables constrained square sliding');slide.click();
        const before=handlePosition(inspectSvg,'centre'),beforeHandle=handlePosition(inspectSvg,'handle'),desired=before.map((v,i)=>v+50*u[i]+25*n[i]);
        dragInstrument(inspectSvg,before,desired);
        const after=handlePosition(inspectSvg,'centre'),afterHandle=handlePosition(inspectSvg,'handle'),delta=after.map((v,i)=>v-before[i]);
        assert(Math.abs(delta[0]*n[0]+delta[1]*n[1])<1e-5&&Math.abs(delta[0]*u[0]+delta[1]*u[1]-50)<.05,'Square slides only parallel to retained ruler');
        assert(Math.hypot(...afterHandle.map((v,i)=>v-after[i]-(beforeHandle[i]-before[i])))<1e-6&&rulerTransform()===initialTransform,'Sliding preserves square orientation and fixed ruler');
        const alignBase=doc.querySelector('[data-ag-measure="align-base-to-ruler"]');
        assert(!alignBase.hidden,'Retained ruler offers exact base alignment');
        const along=p=>p.reduce((sum,v,i)=>sum+(v-retainedOrigin[i])*u[i],0),across=p=>p.reduce((sum,v,i)=>sum+(v-retainedOrigin[i])*n[i],0);
        const checkContact=()=>{const edge=overlay.querySelector('[data-ag-docked-square-base]');assert(edge,'Docked base highlighted');const ends=[[+edge.getAttribute('x1'),+edge.getAttribute('y1')],[+edge.getAttribute('x2'),+edge.getAttribute('y2')]];assert(ends.every(p=>Math.abs(across(p))<.001&&along(p)>=-.001&&along(p)<=magnitude+.001),'Actual square base contacts ruler and fits within finite ruler edge');return ends};
        alignBase.click();assert(alignBase.getAttribute('aria-pressed')==='true'&&slide.getAttribute('aria-pressed')==='true','Alignment activates contact-preserving sliding');
        checkContact();assert(alignBase.getAttribute('aria-label')==='Release ruler','Docking has an explicit release action');
        alignBase.click();assert(alignBase.getAttribute('aria-label')==='Align base to ruler'&&slide.getAttribute('aria-pressed')==='false'&&!overlay.querySelector('[data-ag-docked-square-base]'),'Release restores free movement without moving the ruler');
        alignBase.click();checkContact();
        for(const shift of [-500,500]){
          const p=handlePosition(inspectSvg,'centre');dragInstrument(inspectSvg,p,p.map((v,i)=>v+shift*u[i]+70*n[i]));checkContact();
        }
        assert(rulerTransform()===initialTransform,'Aligning and sliding never moves the retained ruler');
        doc.querySelector('[data-ag-measure="right"]').click();assert(alignBase.getAttribute('aria-pressed')==='false'&&slide.getAttribute('aria-pressed')==='false'&&!overlay.querySelector('[data-ag-docked-square-base]'),'Explicit rotation releases the contact constraint');
        alignBase.click();checkContact();
        const otherSquare=instrumentPicker.querySelector('[data-ag-instrument-choice="square30"]');otherSquare.click();alignBase.click();checkContact();
        doc.querySelector('[data-ag-measure="remove-instrument"]').click();assert(overlay.querySelector('[data-geometry-instrument="square45"]')&&overlay.querySelector('[data-geometry-instrument="ruler"]')&&!overlay.querySelector('[data-geometry-instrument="square30"]'),'30–60 square can also dock and be independently removed');
        drawMarks.click();assert(overlay.querySelectorAll('[data-ag-instrument-pose]').length===2,'Drawing preserves both instruments');tapPosition(retainedOrigin.map((v,i)=>v+.1*magnitude*u[i]));assert(auxiliary.querySelector('[data-ag-aux-edge-guide]'),'Pencil locks to a retained instrument edge');tapPosition(retainedOrigin.map((v,i)=>v+.9*magnitude*u[i]));assert(auxiliary.querySelector('[data-ag-aux-mark="segment"]'),'Guided drawing remains available with two instruments');
        rulerButton.click();assert(Math.hypot(...handlePosition(inspectSvg,'centre').map((v,i)=>v-retainedOrigin[i]))<.001,'Selecting retained ruler restores its independent pose');
        doc.querySelector('[data-ag-measure="remove-instrument"]').click();assert(!overlay.querySelector('[data-geometry-instrument="ruler"]')&&overlay.querySelector('[data-geometry-instrument="square45"]')&&auxiliary.querySelector('[data-ag-aux-mark="segment"]'),'Remove only selected instrument, keeping square and drawing');
        doc.querySelector('[data-ag-inspect="clear"]').click();assert(!overlay.children.length&&!auxiliary.children.length,'Clear removes retained tools and marks');keep.click();
      }



    }
    doc.querySelector('[data-ag-challenge-mode="diagonal-bisect"]').click();await tick();
    const ds=doc.querySelector('.gd-ag-visual>svg'),dp=ds.querySelector('[data-ag-inspect-polygon]').points,intersection=ds.querySelector('[data-ag-inspect-point="O"]');
    assert(intersection,'Diagonal intersection is a selectable inspection point');
    const o=[Number(intersection.getAttribute('cx')),Number(intersection.getAttribute('cy'))],a0=[dp.getItem(0).x,dp.getItem(0).y];
    doc.querySelector('[data-ag-inspect="geometry-set"]').click();doc.querySelector('[data-ag-instrument-choice="ruler"]').click();
    dragInstrument(ds,handlePosition(ds,'centre'),a0);
    dragInstrument(ds,handlePosition(ds,'handle'),o);
    assert(ds.querySelector('[data-ag-measure-overlay] [data-geometry-instrument="ruler"]'),'Ruler can align towards diagonal intersection');
    doc.querySelector('[data-ag-instrument-choice="protractor"]').click();
    dragInstrument(ds,handlePosition(ds,'centre'),o);
    assert(ds.querySelector('[data-ag-measure-overlay] [data-geometry-instrument="protractor"]')&&Math.hypot(...handlePosition(ds,'centre').map((v,i)=>v-o[i]))<1e-6,'Protractor centre snaps to diagonal intersection');
    {
    const diagonal=ds.querySelector('[data-ag-inspect-segment="AC"]');assert(diagonal,'Rendered diagonal explicitly participates in geometric snapping');
    const end=[+diagonal.getAttribute('x2'),+diagonal.getAttribute('y2')],start=[+diagonal.getAttribute('x1'),+diagonal.getAttribute('y1')],vec=end.map((v,i)=>v-start[i]),len=Math.hypot(...vec);
    const options=[.2,.8].map(t=>start.map((v,i)=>v+t*vec[i])),target=options.sort((a,b)=>Math.hypot(b[0]-o[0],b[1]-o[1])-Math.hypot(a[0]-o[0],a[1]-o[1]))[0];
    doc.querySelector('[data-ag-inspect="auxiliary"]').click();doc.querySelector('[data-ag-aux="point"]').click();
    const offset=[target[0]+vec[1]/len*3,target[1]-vec[0]/len*3],screen=new iw.DOMPoint(...offset).matrixTransform(ds.getScreenCTM());
    ds.dispatchEvent(new iw.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:screen.x,clientY:screen.y}));
    const mark=ds.querySelector('[data-ag-aux-mark="point"]');assert(mark,'Auxiliary point added near a given diagonal');
    const pos=[+mark.getAttribute('cx'),+mark.getAttribute('cy')];assert(Math.abs((pos[0]-start[0])*vec[1]-(pos[1]-start[1])*vec[0])/len<1e-5,'Auxiliary point snaps to the given diagonal, not an unrelated invisible guide');
    }
    const investigationPaper=TT99Goodies.publishing.createDocument();investigationPaper.addCurrent(id,cap());assert(!TT99Goodies.publishing.renderItem(investigationPaper.list()[0],false).querySelector('[data-ag-measure-overlay],[data-ag-inspection]'),'Inspection overlays do not leak into pupil publication');
    doc.querySelector('[data-ag-challenge-mode="draw"]').click();await tick();
    assert(!doc.querySelector('.gd-ag-inspect-tools'),'Calculation and construction tasks do not get inspection shortcuts');
    const t=cap().task;assert(t.type==='draw'&&doc.querySelector('[data-gd-pupil-check]').disabled,'Construction starts unanswered');
    assert(parseFloat(doc.defaultView.getComputedStyle(doc.querySelector('.gd-challenge-prompt')).fontSize)>=17,'Angle question uses classroom-sized text');
    assert(doc.querySelector('[data-gd-pupil-check]').getBoundingClientRect().height>=40,'Angle check action has a generous touch target');
    const win=doc.defaultView,box=doc.querySelector('.gd-ag-visual'),rad=Math.PI/180;
    const handle=()=>svg().querySelector('[data-ag-angle-handle]');
    const handleAngle=()=>((Math.atan2(220-Number(handle().getAttribute('cy')),Number(handle().getAttribute('cx'))-400)/rad-t.rotation)%360+360)%360;
    assert(Math.min(handleAngle(),360-handleAngle())<.02&&cap().attempt===null,'Initial construction arm is at zero, not the answer');
    assert(!svg().querySelector('[data-ag-angle-label]')&&!svg().querySelector('[data-ag-angle-mark]'),'No solved angle or angle label before construction');
    function anglePointer(type,angle,node){
      const theta=(t.rotation+angle)*rad,p=new win.DOMPoint(400+247*Math.cos(theta),220-247*Math.sin(theta)).matrixTransform(svg().getScreenCTM());
      node.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:8,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,clientX:p.x,clientY:p.y}));
    }
    anglePointer('pointerdown',0,svg().querySelector('[data-ag-angle-target]'));
    const wrong=t.angle>90?40:140;
    anglePointer('pointermove',wrong+.27,box);await tick();
    assert(cap().attempt===wrong&&Math.abs(handleAngle()-wrong)<.02,'Continuous pointer movement snaps to nearest whole degree');
    assert(!svg().querySelector('[data-ag-angle-label]')&&!doc.querySelector('#ag-attempt').textContent.includes('°'),'Construction does not display its numerical answer');
    anglePointer('pointermove',t.angle+.24,box);
    anglePointer('pointerup',t.angle,box);await tick();
    assert(cap().attempt===t.angle&&Math.abs(handleAngle()-t.angle)<.02,'Arm continues dragging after SVG redraw and reaches target graduation');
    doc.querySelector('[data-gd-pupil-check]').click();await tick();
    assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Constructed angle is assessed');
    const P=TT99Goodies.publishing,draft=P.createDocument();draft.addCurrent(id,cap());
    assert(draft.list()[0].data.mode==='angle','Published question retains geometry mode');
    assert(P.answerSummary(draft.list()[0])===String(t.angle),'Published key retains answer');
    const calls=[],X=G.exportTools;X.downloadSvg=svg=>calls.push(svg.textContent);X.printSvg=svg=>calls.push(svg.textContent);
    doc.querySelector('[data-gd-direct-export="svg"]').click();await tick();doc.querySelector('[data-gd-direct-export="key-print"]').click();await tick();
    assert(calls.length===2&&calls[0].includes(t.prompt)&&calls[1].includes('°'),'Direct pupil and teacher exports are connected');
    const pupilSvg=P.renderItem(draft.list()[0],false);
    assert(!pupilSvg.querySelector('[data-ag-angle-handle],[data-ag-moving-arm],[data-ag-angle-mark]'),'Printed construction question contains no answer arm');
    doc.querySelector('[data-challenge-action="another"]').click();await tick();
    assert(cap().attempt===null&&!svg().querySelector('[data-ag-angle-mark]'),'Another resets the construction independently of its new target');

    fixture.frame.querySelector('[data-board-export]').click();await tick();
    assert(!fixture.frame.querySelector('[data-pub-key-group]').hidden,'Angle teacher keys available in whiteboard');
    doc.querySelector('[data-ag-challenge-mode="shape-build"]').click();await tick();
    const labTask=cap().task,tray=doc.querySelector('.gd-ag-lab-toolbar'),tools=[...tray.querySelectorAll('.gd-ag-lab-tools button')].filter(b=>!b.hidden);
    assert(labTask.type==='shape-build'&&tools.length===10&&tray.querySelector('[data-ag-tool="select"]')&&tray.querySelector('[data-ag-tool="name"]')&&!tray.querySelector('[data-ag-tool="move"]'),'Construction opens with paper-equivalent tools and point naming, but no vertex move');
    assert(tools.every(b=>b.querySelector('svg path,svg rect,svg circle')&&b.getAttribute('aria-label')&&b.getBoundingClientRect().height>=44),'Instrument icons have accessible names and touch targets');
    assert(tray.querySelector('[data-ag-tool="segment"]').getAttribute('aria-pressed')==='true','Ruler selected initially');
    assert(tray.querySelectorAll('.gd-ag-lab-options input:checked').length===2&&!tray.querySelector('[data-ag-option="measure"]'),'Construction challenges keep snap and grid but hide numerical measurement shortcuts');
    tray.querySelector('[data-ag-tool="square30"]').click();await tick();
    assert(tray.querySelector('[data-ag-tool="square30"]').getAttribute('aria-pressed')==='true'&&!tray.querySelector('[data-ag-tool="corner"]').hidden,'Set square shows its contextual corner control');
    tray.querySelector('[data-ag-tool="segment"]').click();await tick();
    assert(tray.querySelector('[data-ag-tool="corner"]').hidden,'Irrelevant instrument controls remain hidden');
    const labSvg=doc.querySelector('.gd-ag-visual>svg');
    function tapLab(x,y){
      const p=new win.DOMPoint(x,y).matrixTransform(labSvg.getScreenCTM());
      for(const type of ['pointerdown','pointerup'])labSvg.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:11,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,clientX:p.x,clientY:p.y}));
    }
    const [cx,cy]=M.polar(340,302,labTask.length*40,labTask.angle);
    const readiness=()=>doc.querySelector('[data-ag-construction-readiness]');assert(readiness()?.textContent.includes('third vertex')&&readiness().dataset.ready==='false','Empty construction explains what is missing');
    {
      const kit=doc.querySelector('[data-ag-physical-panel]'),tool=id=>tray.querySelector('[data-ag-tool="'+id+'"]')||kit.querySelector('[data-ag-tool="'+id+'"]'),add=kind=>kit.querySelector('[data-ag-utensil-add="'+kind+'"]').click(),utensil=kind=>labSvg.querySelector('[data-ag-utensil-kind="'+kind+'"]'),action=id=>labSvg.querySelector('[data-ag-utensil-action="'+id+'"]');
      const event=(node,type,p,id)=>{const v=new win.DOMPoint(...p).matrixTransform(labSvg.getScreenCTM());node.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,clientX:v.x,clientY:v.y}))};
      const pose=kind=>{const g=utensil(kind),m=g.transform.baseVal.getItem(0).matrix;return {x:m.e,y:m.f,angle:Number(g.dataset.agUtensilAngle),size:Number(g.dataset.agUtensilSize)}};
      const move=(kind,p,q,id)=>{event(utensil(kind).querySelector('[data-geometry-instrument]'),'pointerdown',p,id);event(labSvg,'pointermove',q,id);event(labSvg,'pointerup',q,id)};
      const tap=(p,id,node=labSvg)=>{event(node,'pointerdown',p,id);event(labSvg,'pointerup',p,id)};
      tool('measuring-tools').click();add('ruler');let p=pose('ruler');move('ruler',[p.x+80,p.y+12],[420,314],111);
      p=pose('ruler');assert(Math.hypot(p.x-340,p.y-302)<1e-6&&Math.abs(p.angle)<1e-6,'Fixed challenge ruler aligns to the real given baseline');
      add('square45');action('square-dock').click();p=pose('square45');move('square45',[p.x,p.y],[340,302],112);
      const square=pose('square45');assert(Math.hypot(square.x-340,square.y-302)<1e-6&&utensil('square45').hasAttribute('data-ag-utensil-dock'),'Fixed challenge set square docks at endpoint A');
      const ink=()=>{const d=cap().lab||M.labEmpty(false,labTask);return JSON.stringify([d.points,d.segments,d.rays,d.circles,d.regions])},before=ink(),follow=tool('follow-instrument-edge'),snapBox=tray.querySelector('[data-ag-option="snap"]'),wasSnap=snapBox.checked;
      tool('physical-pencil').click();assert(tool('segment').hidden&&tool('physical-pencil').getAttribute('aria-pressed')==='true','Fixed challenge uses physical pencil rather than digital ruler');if(wasSnap)snapBox.click();
      // Start on the vertical leg, rather than the ambiguous corner.
      tap([341,202],114,utensil('square45').querySelector('[data-geometry-instrument]'));
      assert(labSvg.querySelector('[data-ag-construction-edge-guide]'),'Fixed challenge pencil locks the set-square leg');
      tap([355,302],115);
      const drawn=cap().lab,ends=drawn.segments.at(-1).map(i=>drawn.points[i]);assert(ends.length===2&&ends.every(p=>Math.abs(p[0]-340)<1e-6)&&ends.some(p=>Math.abs(p[1]-202)<1e-6)&&ends.some(p=>Math.abs(p[1]-302)<1e-6),'Guided ink produces an exact perpendicular at A in the assessed model');
      assert(utensil('square45').hasAttribute('data-ag-utensil-dock')&&JSON.stringify(pose('square45'))===JSON.stringify(square),'Fixed challenge drawing preserves docked pose');
      tool('undo').click();assert(ink()===before,'Undo restores fixed challenge givens and removes only drawn ink');
      if(wasSnap)snapBox.click();tool('position-utensils').click();
      add('compass');const c0=pose('compass');move('compass',[c0.x,c0.y],[340,302],113);const compassBefore=pose('compass');action('compass-pickup').click();
      assert(labSvg.querySelector('[data-ag-compass-pickup-point]'),'Pickup uses positioned centre immediately');event(labSvg,'pointermove',[580,302],115);assert(labSvg.querySelector('[data-ag-radius-preview]')&&parseFloat(labSvg.querySelector('[data-ag-radius-preview-value]').textContent)===6,'Radius preview shows exact distance before selecting endpoint');tap([580,302],115);assert(pose('compass').size===240&&ink()===before,'One point tap transfers radius from the positioned centre');
      action('compass-pickup').click();tool('physical-radius-transfer').click();tap([340,302],116);assert(labSvg.querySelector('[data-ag-compass-pickup-point]'),'Pickup marks the first existing point');
      tap([340,302],117);assert(labSvg.querySelector('[data-ag-compass-pickup-point]'),'Pickup rejects selecting the same point twice');
      tap([580,302],118);const picked=pose('compass');assert(picked.size===240&&picked.x===compassBefore.x&&picked.y===compassBefore.y&&ink()===before,'Pickup transfers exact AB length to compass without moving it or creating ink');
      action('compass-pickup').click();tool('physical-radius-transfer').click();tap([340,302],119);tool('position-utensils').click();assert(!labSvg.querySelector('[data-ag-compass-pickup-point]')&&pose('compass').size===240&&ink()===before,'Cancelling pickup preserves original opening and challenge geometry');
      action('remove').click();kit.querySelector('[data-ag-utensil-action="visibility"]').click();tool('measuring-tools').click();tool('segment').click();
      assert(readiness().dataset.ready==='false'&&!labSvg.querySelector('[data-ag-utensil]'),'Return to normal construction without revealing an answer');
    }
    tapLab(340,302);tapLab(cx,cy);assert(readiness().textContent.includes('Join B'),'Incomplete triangle gives specific missing connection');tapLab(580,302);tapLab(cx,cy);await tick();
    assert(readiness().dataset.ready==='true'&&readiness().textContent==='Drawing ready to check.','Completed drawing indicates readiness without revealing correctness');
    assert(M.labCheck(cap().lab,labTask).correct,'Illustrated ruler remains functional and shares geometric assessment');
    {
      const tool=id=>tray.querySelector('[data-ag-tool="'+id+'"]')||doc.querySelector('[data-ag-physical-panel] [data-ag-tool="'+id+'"]'),before=JSON.stringify(cap().lab),change=(el,value)=>{el.value=value;el.dispatchEvent(new win.Event('change',{bubbles:true}))};
      tool('measuring-tools').click();tool('select').click();
      const drawing=cap().lab,edge=drawing.segments.at(-1),p=edge.map(i=>drawing.points[i]),mid=[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2];
      tapLab(...mid);const mark=doc.querySelector('[data-ag-selection-menu] [data-ag-notation]'),dim=doc.querySelector('[data-ag-selection-menu] [data-ag-dimension-mode]');
      assert(!mark.hidden&&!dim.hidden,'Fixed challenge exposes shared segment annotation menu in physical mode');
      change(mark,'equal1');change(dim,'measured');assert(labSvg.querySelector('[data-ag-notation="equal1"]')&&Object.values(cap().lab.dimensionLabels||{}).some(d=>d.mode==='measured'),'Fixed challenge supports manual markings and measured dimensions');
      assert(M.labCheck(cap().lab,labTask).correct,'Annotation does not change assessment result');
      tool('undo').click();tool('undo').click();assert(JSON.stringify(cap().lab)===before,'Annotation undo preserves assessed drawing');
      tool('select').click();
      const base=drawing.points[0].map((v,i)=>(v+drawing.points[1][i])/2),menu=doc.querySelector('[data-ag-selection-menu]');
      tapLab(...base);assert(!mark.hidden&&dim.hidden&&[...menu.querySelectorAll('[data-ag-style],[data-ag-ink]')].every(b=>b.hidden),'Given baseline accepts notation but not style or supplied dimension edits');
      change(mark,'equal2');const parallel=menu.querySelector('select[data-ag-parallel-notation]');change(parallel,'1');
      assert(labSvg.querySelectorAll('path[data-ag-notation="equal2"]').length===2&&labSvg.querySelector('path[data-ag-notation="parallel1"]'),'Given baseline renders both equality and parallel marks');
      assert(JSON.stringify(cap().lab.segments)===JSON.stringify(drawing.segments)&&M.labCheck(cap().lab,labTask).correct,'Baseline marks never add assessable segments');
      const hit=labSvg.querySelector('[data-ag-line-mark-family="equal"]'),q=hit.getPointAtLength(hit.getTotalLength()/2),screen=new win.DOMPoint(q.x,q.y).matrixTransform(labSvg.getScreenCTM());
      hit.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:screen.x,clientY:screen.y}));
      assert(menu.dataset.agSelectionPage==='line-mark','Given baseline marks open their own editor');
      menu.querySelector('[data-ag-dimension-action="remove-mark"]').click();assert(!labSvg.querySelector('[data-ag-notation="equal2"]')&&labSvg.querySelector('[data-ag-notation="parallel1"]'),'Removing a given baseline mark preserves parallel notation');
      tool('undo').click();tool('undo').click();tool('undo').click();assert(JSON.stringify(cap().lab)===before,'Given baseline annotation undo restores assessed drawing');
      tool('select').click();tapLab(...drawing.points[0]);assert(doc.querySelector('[data-ag-selection-menu] [data-ag-point-label-edit]').hidden,'Given point name is protected in shared editor');
      tool('measuring-tools').click();assert(M.labCheck(cap().lab,labTask).correct,'Mode switch preserves assessed construction');
    }

    assert(!doc.querySelector('[data-gd-pupil-check]').disabled,'Completed triangle enables Check');
    tray.querySelector('[data-ag-tool="undo"]').click();await tick();
    assert(!M.labCheck(cap().lab,labTask).ready,'Illustrated Undo removes the last segment');assert(readiness().dataset.ready==='false'&&readiness().textContent.includes('Join B'),'Undo updates readiness feedback');
    assert(labSvg.querySelectorAll('[data-ag-dimension]').length===1,'Only given baseline dimension is shown in pupil construction');
    const fixedPoints=JSON.stringify(cap().lab.points);
    tray.querySelector('[data-ag-tool="compass"]').click();tapLab(340,302);
    const compassEnd=new win.DOMPoint(580,302).matrixTransform(labSvg.getScreenCTM());
    labSvg.dispatchEvent(new win.PointerEvent('pointermove',{bubbles:true,pointerId:11,pointerType:'touch',clientX:compassEnd.x,clientY:compassEnd.y}));
    assert(!labSvg.querySelector('[data-geometry-instrument="ruler"]')&&labSvg.textContent.includes('r = 6.00 cm'),'Compass preview shows its radius without a ruler or global measurement setting');
    tapLab(580,302);
    const opening=tray.querySelector('[data-ag-tool="compass-opening"]');assert(!opening.disabled&&opening.getAttribute('aria-pressed')==='true','Compass retains opening automatically after drawing');
    tapLab(580,302);
    const circles=cap().lab.circles;assert(circles.length===2&&Math.abs(circles[0].r-240)<1e-7&&circles[1].r===circles[0].r,'Compass transfers its exact opening to another centre');
    assert(JSON.stringify(cap().lab.points)===fixedPoints,'Compass operations preserve existing points');
    opening.click();assert(opening.getAttribute('aria-pressed')==='false','Compass can be reopened for a different radius');
    tray.querySelector('[data-ag-tool="help"]').click();await tick();
    assert(!doc.querySelector('.gd-ag-lab-guide').hidden&&!doc.querySelector('.gd-ag-guide-example'),'Challenge help provides technique without worked answers');
    {
      const model=win.TT99Goodies.angles,methods=await model.loadConstructionLibrary();
      assert(model.labTypes.every(type=>methods.some(m=>m.id===model.CONSTRUCTION_METHODS_BY_TASK[type])),'Every construction challenge has an associated method');
      for(const type of model.labTypes)for(let i=0;i<30;i++){
        const t=model.generate({type,enrichment:true}),base=methods.find(m=>m.id===model.CONSTRUCTION_METHODS_BY_TASK[type]),m=model.challengeConstructionMethod(base,t),sol=model.labSolution(t),end=model.constructionFrame(m,m.steps.length-1),pts=Object.fromEntries(end.filter(o=>o.kind==='point').map(o=>[o.label,o.at])),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
        assert(m.challengeSpecific&&m.steps.length===m.graphics.frames.length&&model.constructionMethodGraphic(m,m.steps.length-1).outerHTML.indexOf('NaN')===-1,'Challenge-specific vector stages render: '+type);
        if(type==='build-circle')assert(pts.A&&!pts.B&&m.graphics.initial.length===1,'Circle guide starts with its centre only');else assert(dist(pts.A,pts.B)===240,'Challenge baseline remains exactly 6 cm: '+type);
        const expected=[],cm=v=>Number(v.toFixed(3))+' cm',deg=v=>Number(v.toFixed(3))+'°';
        if(type==='build-circle')expected.push('Centre A','Radius = '+cm(t.length));else if(type==='build-copy-angle')expected.push('Given angle BAC and arm BA');else if(type==='build-find-circle-centre')expected.push('Given circle and chord AB');else if(['build-perpendicular-from-point','build-parallel-through-point'].includes(type))expected.push('Given segment AB and external point P');else expected.push('AB = 6 cm');
        if(type==='build-isosceles-trapezium'||type==='build-offset-trapezium')expected.push('CD = '+cm(t.rightLength),'Perpendicular height = '+cm(t.length));
        if(type==='build-offset-trapezium')expected.push('AF = '+cm(t.offset));
        if(type==='build-circle-chord-radius')expected.push('Radius = '+cm(t.length));
        if(['build-common-external-tangents','build-common-internal-tangents'].includes(type))expected.push('Radius at A = '+cm(t.length),'Radius at B = '+cm(t.rightLength));
        if(type==='build-two-distance-locus')expected.push('Distance from A and B = '+cm(t.length));
        if(type==='build-equidistant-locus')expected.push('Radius from midpoint M = '+cm(t.length));
        if(['shape-build','build-right','build-perpendicular','build-sss','build-equilateral'].includes(type))expected.push('AC = '+cm(t.length));
        if(['build-sss','build-equilateral'].includes(type))expected.push('BC = '+cm(t.rightLength));
        if(['build-right','build-perpendicular'].includes(type))expected.push('Angle BAC = 90°');
        if(type==='shape-build'||type==='build-asa')expected.push('Angle BAC = '+deg(t.angle));
        if(type==='build-asa')expected.push('Angle ABC = '+deg(t.rightAngle));
        if(['build-square','build-rectangle'].includes(type))expected.push('BC = '+cm(t.length),'Four right angles');
        if(['build-tangent','build-external-tangents','build-inscribed-pentagon','build-inscribed-square','build-inscribed-hexagon','build-inscribed-octagon'].includes(type))expected.push('Circle radius = '+cm(t.length));
        if(type==='build-tangent')expected.push('TU = '+cm(t.tangentLength));
        if(['build-centroid','build-circumcircle','build-incircle','build-orthocentre'].includes(type))expected.push('AC = '+cm(t.length),'Angle BAC = '+deg(t.angle));
        if(type==='build-angle-bisector')expected.push('AC = 4 cm','Angle BAC = '+deg(t.angle));
        if(type==='build-hypotenuse')expected.push('AC = '+cm(t.length),'Angle ACB = 90°');
        if(type==='build-parallelogram')expected.push('AD = '+cm(t.length),'Angle BAD = '+deg(t.angle));
        if(type==='build-rhombus')expected.push('All four sides = 6 cm','Angle BAD = '+deg(t.angle));
        if(['build-square-diagonal','build-rhombus-diagonals','build-kite-diagonals'].includes(type)){expected.push('CD = '+cm(t.length));if(type==='build-kite-diagonals')expected.push('AM = '+cm(t.offset))}
        if(type==='build-rectangle-diagonal')expected.push('One side = '+cm(t.rightLength));
        if(type==='build-parallelogram-diagonals')expected.push('CD = '+cm(t.length),'Acute angle between diagonals = '+deg(t.angle));
        assert(JSON.stringify(m.given)===JSON.stringify(expected)&&m.objective===t.prompt,'Method givens and task prompt agree: '+type);
        if(type==='build-midpoint'||type==='build-bisector')assert(m.title===(type==='build-midpoint'?'Construct the midpoint of AB':'Construct the perpendicular bisector of AB'),'Shared technique has challenge-specific title');
        const verification=model.labCheck(sol,t);
        assert(verification.correct&&verification.precise&&verification.precisionChecks.every(c=>c.ok),'Contextual method passes both practice and precision verification: '+type);
        const rotated=JSON.parse(JSON.stringify(sol)),a=.371,cs=Math.cos(a),sn=Math.sin(a);
        const rotate=([x,y])=>[100+x*cs-y*sn,30+x*sn+y*cs];rotated.points=rotated.points.map(rotate);if(rotated.givenCircle)rotated.givenCircle.o=rotate(rotated.givenCircle.o);
        assert(model.labCheck(rotated,t).precise,'Precision verification uses relative geometry, not a horizontal baseline: '+type);
        const mirrored=JSON.parse(JSON.stringify(sol));mirrored.points=mirrored.points.map(([x,y])=>[x,604-y]);if(mirrored.givenCircle)mirrored.givenCircle.o=[mirrored.givenCircle.o[0],604-mirrored.givenCircle.o[1]];
        assert(model.labCheck(mirrored,t).precise,'Reflected exact solution passes precision verification: '+type);
        const imperfect=JSON.parse(JSON.stringify(sol));
        if(['build-copy-angle','build-common-external-tangents','build-common-internal-tangents'].includes(type))imperfect.points.at(-1)[1]+=.8;
        else if(type==='build-perpendicular-from-point'||type==='build-isosceles-trapezium')imperfect.points.at(-1)[0]+=.8;
        else if(type==='build-parallel-through-point')imperfect.points.at(-1)[1]+=.8;
        else if(['build-find-circle-centre','build-two-distance-locus','build-equidistant-locus'].includes(type))imperfect.points.at(-1)[0]+=.8;
        else if(type==='build-circle')imperfect.circles[0].r+=.8;
        else if(type==='build-bisector'){for(const j of imperfect.segments[0])imperfect.points[j][0]+=.8}
        else if(type==='build-asa')imperfect.points[2][0]+=1.2;
        else if(['build-midpoint','build-golden-section','build-angle-bisector'].includes(type))imperfect.points[2][0]+=.8;
        else if(type==='build-semicircle')imperfect.points[2][1]-=.8;
        else if(type==='build-hypotenuse')imperfect.points[2][0]+=.8;
        else {const p=imperfect.points[2],o=type==='build-rectangle'||type==='build-square'||type==='build-rhombus'?imperfect.points[1]:imperfect.points[0],d=dist(p,o);p[0]+=.8*(p[0]-o[0])/d;p[1]+=.8*(p[1]-o[1])/d}
        const negative=model.labCheck(imperfect,t);
        assert(negative.correct&&!negative.precise&&negative.precisionChecks.some(c=>!c.ok),'Practice-level error is not mathematically verified: '+type);
        for(const precision of [1,2]){imperfect.measurementPrecision=precision;assert(!model.labCheck(imperfect,t).precise,'Display rounding cannot convert an error into precise geometry')}
        if(type==='build-circle')assert(end.some(o=>o.kind==='circle'&&o.radius===40*t.length),'Guide circle has task radius');
        if(type==='build-midpoint'||type==='build-bisector')assert(dist(pts.A,pts.M)===120&&dist(pts.B,pts.M)===120,'Guide midpoint exact');
        if(pts.C&&!['build-bisector','build-golden-section'].includes(type))assert(dist(pts.C,sol.points[2])<1e-7,'Guide C matches assessed solution: '+type);
        if(['build-hypotenuse','build-semicircle','build-external-tangents'].includes(type)){
          const start=model.labEmpty(false,t),[a,b]=start.points,m=a.map((x,j)=>(x+b[j])/2),r=dist(a,b)/2;
          assert(m[0]-r>=20&&m[0]+r<=780&&m[1]-r>=20&&m[1]+r<=380,'Complete diameter circle has usable clearance on the initial canvas: '+type);
          assert(end.some(o=>o.kind==='circle'&&dist(o.center,m)<1e-7&&Math.abs(o.radius-r)<1e-7),'Guide and canvas share the same diameter circle');
        }
        if(pts.D)assert(dist(pts.D,sol.points[3])<1e-7,'Guide D matches assessed solution');
        if(type==='build-thirds')assert(dist(pts.P,sol.points[2])<1e-7&&dist(pts.Q,sol.points[3])<1e-7,'Guide division points match verified solution');
        if(['build-centroid','build-circumcircle','build-incircle','build-orthocentre'].includes(type)){
          const labels={'build-centroid':'G','build-circumcircle':'O','build-incircle':'I','build-orthocentre':'H'},label=labels[type],centre=sol.points[3],triangle=sol.points.slice(0,3);
          assert(dist(pts[label],centre)<1e-7,'Triangle centre guide agrees with exact centre: '+type);
          assert(sol.points.every(([x,y])=>x>=0&&x<=800&&y>=0&&y<=400),'Triangle centre solution fits construction canvas');
          const missing=JSON.parse(JSON.stringify(sol));missing.points.pop();missing.circles=[];
          assert(!model.labCheck(missing,t).correct&&!model.labCheck(missing,t).precise,'Missing centre never passes: '+type);
          const incomplete=JSON.parse(JSON.stringify(sol));incomplete.segments.pop();
          assert(!model.labCheck(incomplete,t).precise,'Missing triangle side never passes: '+type);
          const perturbed=JSON.parse(JSON.stringify(sol));perturbed.points[3][0]+=.8;
          assert(model.labCheck(perturbed,t).correct&&!model.labCheck(perturbed,t).precise,'Imprecise triangle centre is practice-only: '+type);
          const reordered=JSON.parse(JSON.stringify(sol));reordered.points=[...triangle.slice(0,2),centre,triangle[2]];reordered.segments=sol.segments.map(e=>e.map(i=>i===2?3:i===3?2:i));reordered.circles=sol.circles.map(c=>({...c,i:2}));
          assert(model.labCheck(reordered,t).precise,'Triangle centre can be marked in any point insertion order: '+type);
          if(type==='build-centroid')assert(dist(centre,[0,1].map(k=>triangle.reduce((sum,p)=>sum+p[k],0)/3))<1e-7,'Centroid equals coordinate mean');
          if(type==='build-circumcircle')assert(triangle.every(p=>Math.abs(dist(p,centre)-sol.circles[0].r)<1e-7),'Circumcircle passes through three vertices');
          if(type==='build-incircle'||type==='build-orthocentre')for(let j=0;j<3;j++){const a=triangle[(j+1)%3],b=triangle[(j+2)%3],u=[b[0]-a[0],b[1]-a[1]],v=[centre[0]-a[0],centre[1]-a[1]],w=[centre[0]-triangle[j][0],centre[1]-triangle[j][1]];
            if(type==='build-incircle')assert(Math.abs(Math.abs(u[0]*v[1]-u[1]*v[0])/dist(a,b)-sol.circles[0].r)<1e-7,'Incircle tangent to side '+j);
            else assert(Math.abs(u[0]*w[0]+u[1]*w[1])<1e-6,'Altitude perpendicular to side '+j);
          }
          if(sol.circles.length){const noCircle=JSON.parse(JSON.stringify(sol));noCircle.circles=[];
            assert(!model.labCheck(noCircle,t).precise,'Required circle cannot be omitted: '+type);
            const wrongCircle=JSON.parse(JSON.stringify(sol));wrongCircle.circles[0].r+=.8;
            assert(!model.labCheck(wrongCircle,t).precise,'Incorrect circle radius fails precision: '+type);
            const radius=sol.circles[0].r;
            assert(centre[0]-radius>=0&&centre[0]+radius<=800&&centre[1]-radius>=0&&centre[1]+radius<=400,'Entire required circle fits canvas: '+type);
            assert(end.some(o=>o.kind==='circle'&&dist(o.center,centre)<1e-7&&Math.abs(o.radius-radius)<1e-7),'Guide circle matches exact solution: '+type);
          }
        }
        if(type==='build-find-circle-centre'){
          const start=model.labEmpty(false,t),g=start.givenCircle;
          assert(start.points.length===2&&start.circles.length===0&&start.points.every(p=>dist(p,g.o)>1e-7),'Given circle centre is not a selectable vertex');
          assert(m.graphics.initial.some(o=>o.kind==='circle')&&!m.graphics.initial.some(o=>o.kind==='point'&&o.label==='O'),'Starting guide shows outline but no centre');
          assert(dist(pts.O,sol.points[3])<1e-7,'Guide identifies the true centre');
          const c=sol.points[2],v=c.map((x,i)=>x-g.o[i]),r=Math.hypot(...v),hit=model.labSnap(start,c.map((x,i)=>x+v[i]/r),6);
          assert(dist(hit.p,sol.points[2])<1e-7,'Immutable given circle supports exact circumference snapping');
          const incomplete=JSON.parse(JSON.stringify(sol));incomplete.segments=[];
          assert(!model.labCheck(incomplete,t).precise,'A centre without a second chord cannot pass');
        }
        if(['build-two-distance-locus','build-equidistant-locus'].includes(type)){
          const eq=type==='build-equidistant-locus',p=sol.points[eq?3:2],q=sol.points[eq?4:3],a=sol.points[0],b=sol.points[1],o=eq?sol.points[2]:a;
          assert(dist(pts.P,p)<1e-7&&dist(pts.Q,q)<1e-7,'Both locus intersections match the guide');
          assert([p,q].every(v=>Math.abs(dist(v,a)-dist(v,b))<1e-7&&Math.abs(dist(v,o)-40*t.length)<1e-7),'Both points satisfy independent distance identities');
          const one=JSON.parse(JSON.stringify(sol));one.points.pop();assert(!model.labCheck(one,t).precise,'Single intersection cannot pass a two-solution task');
          const missing=JSON.parse(JSON.stringify(sol));missing.circles.pop();assert(!model.labCheck(missing,t).precise,'Required locus circle cannot be omitted');
          const wrong=JSON.parse(JSON.stringify(sol));wrong.circles[0].r+=.8;assert(!model.labCheck(wrong,t).precise,'Incorrect locus radius fails verification');
          for(const c of sol.circles){const p=sol.points[c.i];assert(p[0]-c.r>=0&&p[0]+c.r<=800&&p[1]-c.r>=0&&p[1]+c.r<=400,'Full locus circle fits the centred canvas')}
        }
        if(['build-perpendicular-from-point','build-parallel-through-point'].includes(type)){
          const start=model.labEmpty(false,t),[a,b,p,q]=sol.points,u=[b[0]-a[0],b[1]-a[1]],v=[q[0]-p[0],q[1]-p[1]],perp=type==='build-perpendicular-from-point';
          assert(start.givenCount===3&&start.names[2]==='P'&&dist(pts.P,p)<1e-7,'External point P is a given, not part of the answer');
          assert(m.graphics.initial.some(o=>o.kind==='point'&&o.label==='P'),'Guide starts with external point');
          assert(perp?Math.abs(u[0]*v[0]+u[1]*v[1])<1e-7&&Math.abs(q[1]-a[1])<1e-7:Math.abs(u[0]*v[1]-u[1]*v[0])<1e-7,'Independent perpendicular or parallel vector identity');
          assert(!model.labCheck(start,t).precise,'Given point alone cannot pass');
          const missing=JSON.parse(JSON.stringify(sol));missing.segments=[];assert(!model.labCheck(missing,t).precise,'Required line cannot be omitted');
        }
        if(type==='build-isosceles-trapezium'){
          const [a,b,c,d]=sol.points;assert(dist(pts.C,c)<1e-7&&dist(pts.D,d)<1e-7,'Trapezium guide matches the exact vertices');
          assert(Math.abs(dist(c,d)-40*t.rightLength)<1e-7&&Math.abs(dist(a,d)-dist(b,c))<1e-7&&Math.abs(a[1]-c[1]-40*t.length)<1e-7,'Independent shorter base, leg equality and height checks');
          const missing=JSON.parse(JSON.stringify(sol));missing.segments.pop();assert(!model.labCheck(missing,t).precise,'Open trapezium cannot pass');
          const reversed=JSON.parse(JSON.stringify(sol));reversed.points=[a,b,d,c];reversed.segments=sol.segments.map(e=>e.map(i=>i===2?3:i===3?2:i));assert(model.labCheck(reversed,t).precise,'Trapezium point insertion order does not matter');
        }
        if(type==='build-copy-angle'){
          const [a,b,c,d]=sol.points,start=model.labEmpty(false,t);
          assert(start.givenCount===3&&start.givenSegments.length===1&&dist(pts.D,d)<1e-7,'Copy angle keeps original angle and constructs only its copy');
          assert(Math.abs(dist(pts.X,c)-dist(pts.Y,d))<1e-7,'Independent equal chord check for exact angle transfer');
          const missing=JSON.parse(JSON.stringify(sol));missing.segments.pop();assert(!model.labCheck(missing,t).precise,'Original angle alone cannot pass');
          const wrong=JSON.parse(JSON.stringify(sol));wrong.points[3][1]=2*b[1]-wrong.points[3][1];assert(!model.labCheck(wrong,t).precise,'Copied angle on wrong side does not pass');
        }
        if(['build-common-external-tangents','build-common-internal-tangents'].includes(type)){
          const [a,b,...p]=sol.points,internal=type==='build-common-internal-tangents';
          assert(['T1','U1','T2','U2'].every((k,j)=>dist(pts[k],p[j])<1e-7),'All four guide contacts match assessed example');
          for(let j=0;j<4;j++){const o=j%2?b:a,v=p[j],w=p[j^1];assert(Math.abs(dist(o,v)-40*(j%2?t.rightLength:t.length))<1e-7&&Math.abs((o[0]-v[0])*(w[0]-v[0])+(o[1]-v[1])*(w[1]-v[1]))<1e-6,'Each contact radius is perpendicular to its tangent')}
          assert((p[0][1]-a[1])*(p[1][1]-b[1])*(internal?-1:1)>0,'Correct internal or external tangent side');
          const missing=JSON.parse(JSON.stringify(sol));missing.segments.pop();assert(!model.labCheck(missing,t).precise,'One common tangent is insufficient');
          const wrong=JSON.parse(JSON.stringify(sol));wrong.circles.pop();assert(!model.labCheck(wrong,t).precise,'Both original circles are required');
          const reversed=JSON.parse(JSON.stringify(sol)),order=[0,1,5,4,3,2];reversed.points=order.map(i=>sol.points[i]);reversed.segments=sol.segments.map(e=>e.map(i=>order.indexOf(i)));assert(model.labCheck(reversed,t).precise,'Common tangents accept any contact insertion order');
        }
        if(type==='build-golden-section'){assert(dist(pts.G,sol.points[2])<1e-7,'Golden-section guide matches verified point');assert(dist(pts.B,pts.C)===120&&Math.abs(dist(pts.A,pts.F)-dist(pts.A,pts.G))<1e-7,'Golden-section guide transfers the exact compass opening')}
        if(type==='build-semicircle')assert(dist(pts.T,sol.points[2])<1e-7&&dist(pts.M,sol.points[3])<1e-7,'Semicircle guide matches verified example');
        if(['build-tangent','build-external-tangents'].includes(type))assert(dist(pts.T,sol.points[2])<1e-7&&dist(pts.U,sol.points[3])<1e-7,'Tangent guide matches verified example');
        if(type==='build-external-tangents'){
          const [a,b,p,q]=sol.points,r=t.length*40;
          assert([p,q].every(v=>Math.abs(dist(a,v)-r)<1e-7&&Math.abs((a[0]-v[0])*(b[0]-v[0])+(a[1]-v[1])*(b[1]-v[1]))<1e-7),'Both contact radii are perpendicular to their tangents');
          assert(Math.abs(dist(b,p)-dist(b,q))<1e-7,'Both tangents from one external point have equal length');
          const one=JSON.parse(JSON.stringify(sol));one.segments.pop();assert(!model.labCheck(one,t).precise,'A single tangent cannot satisfy the two-tangent challenge');
          const missing=JSON.parse(JSON.stringify(sol));missing.circles=[];assert(!model.labCheck(missing,t).precise,'Missing target circle fails external tangents');
        }
        if(type==='build-inscribed-pentagon'){
          const chord=2*t.length*40*Math.sin(Math.PI/5);
          assert(Math.abs(dist(pts.P,pts.X)-chord)<1e-7&&Math.abs(dist(pts.M,pts.P)-dist(pts.M,pts.X))<1e-7,'Golden-ratio construction transfers the exact pentagon chord');
        }
        if(['build-inscribed-square','build-inscribed-hexagon','build-inscribed-octagon','build-inscribed-pentagon'].includes(type)){
          const n=sol.points.length-2,rad=t.length*40,labels=Array.from({length:n},(_,i)=>String.fromCharCode(80+i));
          assert(labels.every((k,i)=>dist(pts[k],sol.points[i+2])<1e-7),'Inscribed polygon guide vertices match verified example: '+type);
          assert(sol.points.slice(2).every((p,i)=>Math.abs(dist(p,sol.points[0])-rad)<1e-7&&Math.abs(dist(p,sol.points[2+(i+1)%n])-2*rad*Math.sin(Math.PI/n))<1e-7),'Independent chord and radius identities: '+type);
          const incomplete=JSON.parse(JSON.stringify(sol));incomplete.segments.pop();
          assert(!model.labCheck(incomplete,t).correct&&!model.labCheck(incomplete,t).precise,'A polygon with a missing closing side cannot pass: '+type);
          const noCircle=JSON.parse(JSON.stringify(sol));noCircle.circles=[];
          assert(!model.labCheck(noCircle,t).correct&&!model.labCheck(noCircle,t).precise,'A polygon without the specified circle cannot pass: '+type);
          const wrongCircle=JSON.parse(JSON.stringify(sol));wrongCircle.circles[0].r+=.8;
          assert(!model.labCheck(wrongCircle,t).precise,'Incorrect radius cannot pass precise polygon verification: '+type);
          const reversed=JSON.parse(JSON.stringify(sol)),order=[0,1,...Array.from({length:n},(_,i)=>n+1-i)],remap=i=>order.indexOf(i);
          reversed.points=order.map(i=>sol.points[i]);reversed.segments=sol.segments.map(e=>e.map(remap));reversed.circles=sol.circles.map(c=>({...c,i:remap(c.i)}));
          assert(model.labCheck(reversed,t).precise,'Polygon assessment is independent of vertex insertion order: '+type);
        }
      }
      const before=JSON.stringify(cap().lab),taskBefore=JSON.stringify(cap().task);
      doc.querySelector('[data-ag-tool="construction-library"]').click();await tick(50);
      const panel=doc.querySelector('[data-ag-method-panel]'),action=id=>panel.querySelector('[data-ag-method-action="'+id+'"]');
      assert(panel&&!panel.hidden&&panel.querySelector('[data-ag-method-task]'),'Challenge opens contextual method guide');
      assert(!panel.querySelector('[data-ag-method-graphic]')&&panel.querySelector('[data-ag-method-step]').dataset.agMethodStep==='-1','Challenge guidance starts text-first');
      action('next').click();action('graphics').click();assert(panel.querySelector('[data-ag-method-graphic]'),'Challenge graphic appears only by choice');
      action('check-drawing').click();assert(panel.querySelector('[data-ag-method-feedback]').textContent.length>0,'Optional verification returns drawing feedback');
      action('close').click();assert(JSON.stringify(cap().lab)===before&&JSON.stringify(cap().task)===taskBefore,'Method guide never modifies challenge drawing or assessment');
    }
    {
      const constructionModel=win.TT99Goodies.angles;
      for(const type of ['build-midpoint','build-perpendicular','build-circle','build-asa','build-bisector','build-rhombus']){
        for(let sample=0;sample<60;sample++){
          const t=constructionModel.generate({type,enrichment:true}),solution=constructionModel.labSolution(t);
          assert(constructionModel.labCheck(solution,t).correct,'Generated construction solution validates: '+type);
          assert(solution.points.every(p=>p[0]>=0&&p[0]<=800&&p[1]>=0&&p[1]<=400),'Construction solution fits canvas: '+type);
          assert(!constructionModel.labCheck(constructionModel.labEmpty(),t).correct,'Empty construction cannot pass: '+type);
          const reflected=JSON.parse(JSON.stringify(solution));reflected.points=reflected.points.map(p=>[p[0],604-p[1]]);
          assert(constructionModel.labCheck(reflected,t).correct,'Reflected construction is mathematically valid: '+type);
        }
        const t=constructionModel.generate({type,enrichment:true});
        assert(constructionModel.labCheck(constructionModel.labSolution(t),t).ready,'Construction answer ready: '+type);
      }
    }
    for(const type of ['build-sss','build-equilateral','build-right','build-rectangle','build-square']){
      doc.querySelector('[data-ag-challenge-mode="'+type+'"]').click();await tick();
      assert(cap().task.type===type&&doc.querySelector('.gd-ag-lab-tools'),'New construction family mounts interactive lab: '+type);
      const pubDraft=P.createDocument();pubDraft.addCurrent(id,cap());const item=pubDraft.list()[0];
      assert(P.renderItem(item,false).textContent.includes('Draw AB')||P.renderItem(item,false).textContent.includes('draw AB'),'Printed construction asks pupils to draw full-size baseline');
      assert(P.answerGraphic(item).querySelector('[data-ag-point-label]')&&P.answerGraphic(item).getAttribute('data-ag-construction-key')==='1','New construction has graphical key: '+type);
    }
    {
      doc.querySelector('[data-ag-challenge-mode="build-right"]').click();await tick();
      const model=win.TT99Goodies.angles,work=doc.querySelector('.gd-ag-lab-canvas'),win2=doc.defaultView;
      const tap=(p,target=work)=>{const v=new win2.DOMPoint(...p).matrixTransform(work.getScreenCTM());for(const type of ['pointerdown','pointerup'])(type==='pointerdown'?target:work).dispatchEvent(new win2.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:81,button:0,buttons:type==='pointerdown'?1:0,clientX:v.x,clientY:v.y}))};
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]');
      const task=cap().task,A=model.labEmpty(false,task).points[0],B=model.labEmpty(false,task).points[1],C=[A[0],A[1]-task.length*40];
      tool('point').click();tap(C);
      tool('name').click();tool('help').click();assert(doc.querySelector('.gd-ag-lab-guide').textContent.includes('Apply name'),'Point naming has contextual instructions');tool('help').click();tap(C);const input=doc.querySelector('[data-ag-fixed-point-name]'),apply=doc.querySelector('[data-ag-fixed-name-apply]');
      assert(!input.closest('.gd-ag-lab-toolbar')&&input.closest('[data-ag-fixed-naming]').style.position==='absolute','Fixed naming editor is contextual rather than in the toolbar');
      input.value='B';apply.click();assert(work.querySelector('[data-ag-point-label="C"]').textContent==='C','Given name cannot be duplicated');
      input.value='K';apply.click();assert(work.querySelector('[data-ag-point-label="C"]').textContent==='K','Fixed challenge can rename visible point without changing identifier');
      tap(A);assert(input.hidden,'Given point cannot be renamed');
      tool('name').click();tap(C);input.value='C';apply.click();
      tool('point').click();const auxiliary=[B[0]-5,B[1]-2.5];
      // Deliberately place an extra vertex close to B with snap disabled,
      // then tap B's actual marker from the side nearer the auxiliary point.
      const snap=doc.querySelector('[data-ag-option="snap"]');snap.click();tap(auxiliary);snap.click();
      const beforePoints=cap().lab.points.length;assert(beforePoints===4&&doc.querySelector('[data-ag-paper-construction]').textContent.includes('Separate points close together'),'Near-coincident points remain separate and are identified');
      tool('segment').click();tap(A);tap(C);tap(C);
      const givenMarker=work.querySelector('[data-ag-lab-vertex="1"]');tap([B[0]-3,B[1]-1.5],givenMarker);
      assert(cap().lab.points.length===beforePoints&&cap().lab.segments.some(e=>e.includes(1)&&e.includes(2)),'Explicit B marker tap reuses the given vertex despite a nearby auxiliary vertex');
      assert(!doc.querySelector('[data-gd-pupil-check]').disabled,'Renamed point still connects the triangle and enables Check');
      doc.querySelector('[data-gd-pupil-check]').click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Geometry assessment accepts renamed vertex');
      assert(doc.querySelector('.gd-pupil-feedback').textContent.includes('verified to 0.01'),'Live construction response distinguishes exact success');
      tool('reset').click();const W=[C[0],C[1]+16];tool('segment').click();tap(A);tap(W);tap(W);tap(B);doc.querySelector('[data-gd-pupil-check]').click();assert(doc.querySelector('.gd-pupil-feedback').textContent.includes('lengths and distances'),'Live failed check identifies length issue');tool('undo').click();assert(!doc.querySelector('.gd-pupil-feedback').textContent,'Editing clears stale check feedback');
    }
    {
      const model=win.TT99Goodies.angles;
      for(const type of model.labTypes){for(let i=0;i<12;i++){const task=model.generate({type,enrichment:true}),empty=model.labReadiness(model.labEmpty(false,task),task),solved=model.labReadiness(model.labSolution(task),task);assert(!empty.ready&&empty.message.length>8,'Every empty construction has useful readiness guidance: '+type);assert(solved.ready&&solved.message==='Drawing ready to check.','All valid model constructions are ready without answer leakage: '+type)}}
      // Verify diagnostic wording independently of display rounding.
      const target=model.generate({type:'build-right'},()=>.5),exact=model.labSolution(target),wrong=JSON.parse(JSON.stringify(exact)),approx=JSON.parse(JSON.stringify(exact));
      wrong.points[2][1]+=16;approx.points[2][1]+=.8;
      assert(model.labCheckFeedback(exact,target).includes('verified to 0.01'),'Exact construction is distinguished from approximate success');
      assert(model.labCheck(approx,target).correct&&!model.labCheck(approx,target).precise&&model.labCheckFeedback(approx,target).includes('practice tolerance'),'Accepted approximation is not presented as exact geometry');
      const diagnostic=model.labCheckFeedback(wrong,target);
      assert(!model.labCheck(wrong,target).correct&&diagnostic.includes('lengths and distances')&&!/[0-9]/.test(diagnostic),'Wrong length yields a qualitative diagnostic without numerical solution');
      const mixedConstruction=[];
      for(const type of model.labTypes){
        const task=model.generate({type,enrichment:true}),item=P.record(id,'challenge',task);
        mixedConstruction.push(item);
        const pupil=P.renderItem(item,false),key=P.answerGraphic(item);
        assert(!pupil.querySelector('[data-ag-point-label]')&&!pupil.querySelector('[data-ag-construction-key]'),'Construction pupil sheet contains no solution: '+type);
        assert(key.getAttribute('data-ag-construction-key')==='1'&&key.querySelector('[data-ag-point-label]'),'Every construction has compact graphical key: '+type);
        assert(!key.querySelector('[data-ag-grid]'),'Answer annex omits working grid: '+type);
        assert(P.answerNote(item).includes('Illustrative diagram'),'Answer note clarifies scale and valid alternatives: '+type);
        if(type==='build-circle'){assert(key.querySelector('[data-ag-radius-line]')&&!key.querySelector('[data-ag-point-label="B"]')&&!key.textContent.includes('6 cm'),'Circle answer labels radius without unrelated baseline');assert(!pupil.textContent.includes('Draw AB')&&pupil.textContent.includes('Mark centre A'),'Circle pupil prompt requires only its centre and specified radius');}
        if(type==='build-asa')assert(key.querySelectorAll('[data-ag-angle-mark]').length>=2,'ASA answer marks both angles');
        if(type==='build-midpoint'||type==='build-bisector')assert(key.querySelectorAll('[data-ag-midpoint-tick]').length===2,'Midpoint marks show equal halves: '+type);
        if(type==='build-thirds')assert(key.querySelectorAll('[data-ag-thirds-tick]').length===3,'Trisection answer marks all three equal intervals');
        if(type==='build-find-circle-centre'){
          assert(pupil.querySelectorAll('[data-ag-given-circle]').length===1&&pupil.querySelectorAll('[data-ag-given-point]').length===2,'Pupil gets the circle and chord without the centre');
          assert(!pupil.textContent.includes('Draw AB = 6 cm first'),'Given-circle pupil task does not ask to reconstruct its given chord');
          assert(key.querySelectorAll('[data-ag-circle-centre-bisector]').length===2,'Circle centre key shows the two chord bisectors');
        }
        if(['build-two-distance-locus','build-equidistant-locus'].includes(type))assert(key.querySelector('[data-ag-locus-bisector]')&&key.querySelectorAll('[data-ag-solution-circle]').length===(type==='build-two-distance-locus'?2:1),'Locus key shows the required circles and bisector');
        if(['build-perpendicular-from-point','build-parallel-through-point'].includes(type)){
          assert(pupil.querySelectorAll('[data-ag-given-point]').length===3&&!pupil.textContent.includes('Draw AB = 6 cm first'),'Pupil receives baseline and external point without solution');
          assert(type==='build-perpendicular-from-point'?key.querySelector('[data-ag-external-perpendicular]'):key.querySelectorAll('[data-ag-parallel-mark]').length===2,'Key marks line relation');
        }
        if(type==='build-isosceles-trapezium')assert(key.querySelector('[data-ag-trapezium-height]')&&key.querySelectorAll('[data-ag-equal-leg]').length===2,'Trapezium key shows perpendicular height and equal legs');
        if(type==='build-copy-angle'){
          assert(pupil.querySelectorAll('[data-ag-given-point]').length===3&&!pupil.textContent.includes('Draw AB = 6 cm first'),'Original angle supplied without its copy');
          assert(key.querySelectorAll('[data-ag-angle-mark]').length>=2,'Answer marks both equal angles');
          assert(key.querySelectorAll('[data-ag-given-segment]').length===1,'Answer distinguishes the immutable source arm from the copied arm');
        }
        if(['build-common-external-tangents','build-common-internal-tangents'].includes(type))assert(key.querySelectorAll('[data-ag-common-tangent-right-angle]').length===4&&key.querySelectorAll('[data-ag-solution-circle]').length===2,'Common tangent answer shows both circles and four right angles');
        if(type==='build-tangent')assert(key.querySelector('[data-ag-tangent-right-angle]'),'Tangent key marks perpendicular radius');
        if(type==='build-external-tangents')assert(key.querySelectorAll('[data-ag-external-tangent-right-angle]').length===2,'Both tangent contacts have right-angle markers');
        if(['build-inscribed-square','build-inscribed-hexagon','build-inscribed-octagon','build-inscribed-pentagon'].includes(type)){
          const n=model.labSolution(task).points.length-2;
          assert(Array.from({length:n},(_,i)=>String.fromCharCode(80+i)).every(k=>key.textContent.includes(k)),'Inscribed polygon key labels every vertex: '+type);
          if(n%2===0)assert(key.querySelectorAll('[data-ag-inscribed-diameter]').length===n/2,'Inscribed polygon key shows every diameter: '+type);
          else assert(key.querySelectorAll('[data-ag-inscribed-radius]').length===n,'Odd polygon key shows all radii: '+type);
        }
        if(['build-centroid','build-circumcircle','build-incircle','build-orthocentre'].includes(type)){
          const names={'build-centroid':'G','build-circumcircle':'O','build-incircle':'I','build-orthocentre':'H'};
          assert(key.textContent.includes(names[type])&&key.querySelectorAll('[data-ag-centre-construction]').length>=3,'Triangle centre answer shows construction lines and centre: '+type);
          if(['build-circumcircle','build-incircle'].includes(type))assert(key.querySelector('[data-ag-solution-circle]'),'Circle answer has circle outline: '+type);
        }
        if(type==='build-angle-bisector')assert(key.querySelectorAll('[data-ag-angle-mark]').length>=2,'Angle bisector answer marks both half angles');
        if(type==='build-golden-section')assert(key.textContent.includes('3.71 cm')&&key.textContent.includes('2.29 cm'),'Golden ratio answer shows approximate lengths');
        if(['build-hypotenuse','build-semicircle'].includes(type))assert(key.querySelector('[data-ag-construction-right-angle]'),'Circle construction answer marks the right angle at the circumference');
      }
      const pupilPages=P.pages(mixedConstruction,{title:'Mixed construction practice'}),teacherPages=P.pages(mixedConstruction,{title:'Mixed construction practice',teacher:true}),annex=teacherPages.filter(page=>page.getAttribute('data-worksheet-answer')==='annex');
      assert(pupilPages.length>1&&pupilPages.every(page=>!page.querySelector('[data-pub-answer-graphic],[data-ag-construction-key]')),'Mixed construction pupil pages contain no answer graphics');
      const areas=pupilPages.flatMap(page=>[...page.querySelectorAll('[data-ag-pupil-working]')].map(rect=>{
        const inner=rect.closest('svg'),card=inner.closest('[data-pub-item]'),iv=inner.viewBox.baseVal,cv=card.viewBox.baseVal;
        const scale=Math.min(Number(inner.getAttribute('width'))/iv.width,Number(inner.getAttribute('height'))/iv.height)*Math.min(Number(card.getAttribute('width'))/cv.width,Number(card.getAttribute('height'))/cv.height)*182/page.viewBox.baseVal.width;
        return [Number(rect.getAttribute('width'))*scale,Number(rect.getAttribute('height'))*scale];
      }));
      assert(areas.length===mixedConstruction.length&&areas.every(([w,h])=>w>=140&&h>=100),'Every construction pupil workspace provides at least 140 x 100 mm in the intended A4 printable layout');
      const indices=attribute=>annex.flatMap(page=>[...page.querySelectorAll('['+attribute+']')].map(n=>Number(n.getAttribute(attribute))));
      const expected=mixedConstruction.map((_,i)=>i+1);
      assert(JSON.stringify(indices('data-pub-answer-number'))===JSON.stringify(expected)&&JSON.stringify(indices('data-pub-answer-graphic'))===JSON.stringify(expected),'Mixed construction annex has one numbered graphical answer per challenge in order');
      assert(expected.every(i=>indices('data-pub-answer-note').includes(i)),'Every construction answer includes marking guidance');
    }
    {
      const enrichmentWasEnabled=doc.querySelector('#ag-enrich').checked;if(!enrichmentWasEnabled){doc.querySelector('#ag-enrich').click();await tick()}
      const bisector=doc.querySelector('[data-ag-challenge-mode="build-bisector"]');assert(bisector,'Enrichment exposes perpendicular bisector challenge');bisector.click();await tick();
      const model=win.TT99Goodies.angles,svg=doc.querySelector('.gd-ag-visual>svg'),tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),view=()=>svg.getAttribute('viewBox').split(' ').map(Number),state=()=>JSON.stringify(cap().lab);
      const screen=p=>new win.DOMPoint(...p).matrixTransform(svg.getScreenCTM()),send=(type,p,id=161)=>svg.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,clientX:p.x,clientY:p.y})),tap=p=>{const q=screen(p);send('pointerdown',q);send('pointerup',q)};
      tool('compass').click();tap([340,302]);tap([520,302]);assert(tool('compass-opening').getAttribute('aria-pressed')==='true','Assessed compass retains radius after drawing');tap([580,302]);
      const before=state(),[a,b]=cap().lab.points,intersections=model.labIntersections(cap().lab).map(v=>v.p).filter(p=>Math.abs(p[0]-460)<1e-6),upper=intersections.find(p=>p[1]<302),lower=intersections.find(p=>p[1]>400);
      assert(upper&&lower,'Equal compass circles have one intersection below initial assessed viewport');
      tool('point').click();tap(upper);const prior=state();tool('pan').click();const p=screen([400,300]),q=screen([400,150]);
      send('pointerdown',p);send('pointermove',q);send('pointerup',q);
      assert(Math.abs(view()[1]-150)<1e-6&&view()[2]===800&&view()[3]===400,'Assessed pan changes only view origin and exposes lower intersection');
      assert(state()===prior&&tool('point').getAttribute('aria-pressed')==='false','Panning creates no marks and suspends drawing');
      const yGrid=[...svg.querySelectorAll('[data-ag-grid]')].filter(n=>n.getAttribute('y1')===n.getAttribute('y2')).map(n=>Number(n.getAttribute('y1')));assert(yGrid.every(y=>Math.abs((y-22)/40-Math.round((y-22)/40))<1e-8),'Panned grid remains anchored to the mathematical sheet');
      const p2=screen([400,300]),q2=screen([400,250]);send('pointerdown',p2);send('pointermove',q2);send('pointercancel',q2);assert(Math.abs(view()[1]-150)<1e-6&&state()===prior,'Cancelled pan restores view and preserves marks');
      tool('pan').click();assert(tool('point').getAttribute('aria-pressed')==='true','Pan resumes previously selected instrument');tap(lower);
      assert(cap().lab.points.some(p=>Math.hypot(p[0]-lower[0],p[1]-lower[1])<1e-6),'Previously clipped intersection is reachable and snaps exactly');
      tool('segment').click();tap(upper);tap(lower);assert(model.labCheck(cap().lab,cap().task).correct,'Perpendicular bisector constructed across original view edge is correctly assessed');
      assert(model.labCheck(cap().lab,cap().task).precise,'User-constructed perpendicular bisector passes strict numerical verification');
      const finished=state();tool('construction-library').click();await tick(50);const method=doc.querySelector('[data-ag-method-panel]');method.querySelector('[data-ag-method-action="check-drawing"]').click();assert(method.querySelector('[data-ag-method-feedback]').textContent.includes('Mathematically verified'),'Method guide reports strict verification separately');method.querySelector('[data-ag-method-action="close"]').click();tool('reset-view').click();assert(view().join(' ')==='0 0 800 400'&&state()===finished&&model.labCheck(cap().lab,cap().task).correct,'Reset view preserves geometry and assessment');
      tool('undo').click();assert(!model.labCheck(cap().lab,cap().task).correct,'Undo removes construction action, not camera movement');
      if(!enrichmentWasEnabled){doc.querySelector('#ag-enrich').click();await tick()}
    }
    // Complete assessed constructions using the real instrument gestures,
    // not a pre-filled solution. Check independently calculated residuals.
    {
      const M=win.TT99Goodies.angles;
      for(const family of ['build-midpoint','build-circle','build-sss','build-equilateral','build-perpendicular','build-right','build-rectangle','build-square','build-asa','build-rhombus','build-thirds','build-parallelogram','build-hypotenuse','build-semicircle','build-angle-bisector','build-golden-section','build-tangent','build-inscribed-square','build-inscribed-hexagon','build-inscribed-octagon','build-centroid','build-external-tangents','build-inscribed-pentagon','build-find-circle-centre','build-two-distance-locus','build-equidistant-locus','build-perpendicular-from-point','build-parallel-through-point','build-isosceles-trapezium','build-copy-angle','build-common-external-tangents','build-common-internal-tangents','shape-build']){
        const enrich=doc.querySelector('#ag-enrich');if(!doc.querySelector('[data-ag-challenge-mode="'+family+'"]')&&!enrich.checked){enrich.click();await tick()}
        const choice=doc.querySelector('[data-ag-challenge-mode="'+family+'"]');assert(choice,'Assessed construction family available: '+family);choice.click();await tick();
        const t=cap().task,svg=doc.querySelector('.gd-ag-visual>svg'),tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),option=id=>doc.querySelector('[data-ag-option="'+id+'"]'),set=(id,value)=>{const el=option(id);el.value=String(value);el.dispatchEvent(new win.Event('change',{bubbles:true}))},snap=on=>{if(option('snap').checked!==on)option('snap').click()},select=id=>{if(tool(id).getAttribute('aria-pressed')!=='true')tool(id).click()};
        const tap=p=>{const q=new win.DOMPoint(...p).matrixTransform(svg.getScreenCTM());for(const type of ['pointerdown','pointerup'])svg.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:177,button:0,buttons:type==='pointerup'?0:1,clientX:q.x,clientY:q.y}))};
        const initial=cap().lab||M.labEmpty(false,t),A=initial.points[0],B=initial.points[1],polar=(o,r,a)=>[o[0]+r*Math.cos(a*Math.PI/180),o[1]-r*Math.sin(a*Math.PI/180)],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(p,q)=>d(p,q)<1e-6;
        const line=(a,b)=>{select('segment');tap(a);tap(b)},point=p=>{select('point');tap(p)},ray=(o,base,a)=>{select('protractor');set('angle-graduation',1);tap(o);tap(base);const direction=(Math.atan2(o[1]-base[1],base[0]-o[0])*180/Math.PI+360)%360;if((a-direction+360)%360>180)svg.querySelector('[data-ag-guided-action="mirror"]').click();snap(false);tap(polar(o,180,a));snap(true);const drawn=cap().lab.rays.at(-1),actual=M.labRayAngle(cap().lab,drawn);assert(Math.abs(((actual-a+540)%360)-180)<1e-8,'Guided graduated ray has exact direction: '+family+' expected '+a+' actual '+actual)};
        // Set an instrument opening using the chosen physical scale, with a
        // small off-graduation pointer error. Do not snap to unrelated ink.
        const circle=(o,r)=>{select('compass');if(tool('compass-opening').getAttribute('aria-pressed')==='true')tool('compass-opening').click();set('length-graduation',.1);tap(o);snap(false);tap(polar(o,r*40+.9,90));snap(true)};
        const verify=()=>{const result=M.labCheck(cap().lab,t);assert(result.precise,'Actual instrument construction meets 0.01 precision: '+family+' '+JSON.stringify(result.precisionChecks));return result};
        assert(t.type===family,'Correct generated task selected');
        if(family==='build-midpoint'){
          select('point');tap([(A[0]+B[0])/2,A[1]]);verify();
        }else if(family==='build-copy-angle'){
          const C=initial.points[2],X=[A[0]+80,A[1]],Y=[B[0]-80,B[1]],D=polar(B,80,180-t.angle);
          select('erase');tap([(A[0]+C[0])/2,(A[1]+C[1])/2]);assert((cap().lab||initial).segments.some(e=>e.includes(0)&&e.includes(2)),'Source angle arm is immutable');
          circle(A,2);point(X);const x=cap().lab.points.find(p=>near(p,X));assert(x,'Original equal-radius arc meets AB');circle(B,2);point(Y);const y=cap().lab.points.find(p=>near(p,Y));assert(y,'Copied equal-radius arc meets BA');
          select('compass');tool('compass-pickup').click();tap(x);tap(C);tap(y);
          assert(Math.abs(cap().lab.circles.at(-1).r-d(x,C))<1e-7,'Exact chord opening transferred from source angle');
          point([D[0]+.6,D[1]-.6]);const actual=cap().lab.points.find(p=>near(p,D));assert(actual,'Copied angle obtained at exact compass crossing '+JSON.stringify({angle:t.angle,A,B,C,D,X,Y,points:cap().lab.points,circles:cap().lab.circles,intersections:M.labIntersections(cap().lab)}));line(B,actual);verify();
        }else if(family==='build-common-external-tangents'||family==='build-common-internal-tangents'){
          const R=t.length*40,r=t.rightLength*40,internal=family==='build-common-internal-tangents',a=internal?R+r:R-r,mid=[(A[0]+B[0])/2,A[1]],nx=a/d(A,B),ny=Math.sqrt(1-nx*nx);
          const exactCircle=(o,rad)=>{select('compass');if(tool('compass-opening').getAttribute('aria-pressed')==='true')tool('compass-opening').click();set('length-graduation',.01);tap(o);snap(false);tap(polar(o,rad+.09,90));snap(true);assert(Math.abs(cap().lab.circles.at(-1).r-rad)<1e-7,'Specified exact compass opening')};
          exactCircle(A,R);exactCircle(B,r);point(mid);const m=cap().lab.points.find(p=>near(p,mid));assert(m,'Midpoint of circle centres: '+JSON.stringify({family,mid,points:cap().lab.points,circles:cap().lab.circles,scale:Math.hypot(svg.getScreenCTM().a,svg.getScreenCTM().b)}));exactCircle(m,120);exactCircle(A,a);
          for(const sign of [-1,1]){
            const x=[A[0]+a*nx,A[1]+sign*a*ny],p=[A[0]+R*nx,A[1]+sign*R*ny],q=[B[0]+(internal?-r:r)*nx,B[1]+(internal?-r:r)*sign*ny];
            point([x[0]+.6,x[1]-.6]);const hit=cap().lab.points.find(v=>near(v,x));assert(hit,'Auxiliary tangent contact snaps to exact circle crossing');
            // Establish exact radial directions before marking the contacts.
            // Translate AX to B by a compass-constructed parallelogram.
            select('ray');tap(A);tap(hit);
            point(p);const actualP=cap().lab.points.find(v=>near(v,p));assert(actualP,'Larger circle contact is the ray/circle crossing: '+JSON.stringify({family,p,x,points:cap().lab.points}));
            const Y=[B[0]+x[0]-A[0],B[1]+x[1]-A[1]];
            select('compass');tool('compass-pickup').click();tap(A);tap(hit);tap(B);
            select('compass');tool('compass-pickup').click();tap(A);tap(B);tap(hit);
            point(Y);const actualY=cap().lab.points.find(v=>near(v,Y));assert(actualY,'Compass parallelogram translates the radius direction: '+JSON.stringify({family,Y,points:cap().lab.points,circles:cap().lab.circles}));
            if(internal){const direction=(Math.atan2(B[1]-actualY[1],actualY[0]-B[0])*180/Math.PI+360)%360;ray(B,actualY,(direction+180)%360);}
            else{select('ray');tap(B);tap(actualY);}
            point(q);const actualQ=cap().lab.points.find(v=>near(v,q));assert(actualQ,'Smaller circle contact is the exact translated ray/circle crossing: '+JSON.stringify({family,q,Y,points:cap().lab.points,rays:cap().lab.rays}));line(actualP,actualQ);
          }
          verify();
        }else if(family==='build-perpendicular-from-point'||family==='build-parallel-through-point'){
          const P=initial.points[2],perp=family==='build-perpendicular-from-point',F=[P[0],A[1]];
          assert(svg.querySelector('[data-ag-point-label="P"]'),'Fixed external P is visibly labelled');
          select('erase');tap(P);assert((cap().lab||initial).points.some(p=>near(p,P)),'Given external point cannot be erased');
          // Establish a perpendicular reference at P using the compass rather than
          // rounding a direction relative to a slanted reference arm.
          const radius= Math.hypot(P[1]-A[1],40),x=[P[0]-40,A[1]],y=[P[0]+40,A[1]];
          // Use a picked-up exact opening from a point on the baseline.
          point(x);const actualX=cap().lab.points.find(p=>near(p,x));assert(actualX,'First chord endpoint on baseline');
          select('compass');tool('compass-pickup').click();tap(P);tap(actualX);tap(P);
          point(y);const actualY=cap().lab.points.find(p=>near(p,y));assert(actualY,'Second chord endpoint on baseline');
          circle(actualX,1.5);circle(actualY,1.5);
          const h=Math.sqrt(60*60-40*40),p=[P[0],A[1]-h],q=[P[0],A[1]+h];
          point(p);point(q);const pp=cap().lab.points.find(v=>near(v,p)),qq=cap().lab.points.find(v=>near(v,q));assert(pp&&qq,'Equal chord arcs yield exact bisector');
          line(pp,qq);point(F);const foot=cap().lab.points.find(p=>near(p,F));assert(foot,'Bisector meets baseline at exact foot');
          if(perp)line(P,foot);else ray(P,foot,0);
          verify();
        }else if(family==='build-isosceles-trapezium'){
          const mid=[(A[0]+B[0])/2,A[1]],h=t.length*40,r=t.rightLength*20,N=[mid[0],mid[1]-h];
          point(mid);const actualM=cap().lab.points.find(p=>near(p,mid));assert(actualM,'Trapezium midpoint');ray(actualM,B,90);circle(actualM,t.length);
          point([N[0]+.6,N[1]-.6]);const actualN=cap().lab.points.find(p=>near(p,N));assert(actualN,'Exact perpendicular height');
          ray(actualN,actualM,0);ray(actualN,actualM,180);circle(actualN,t.rightLength/2);
          const C=[N[0]+r,N[1]],D=[N[0]-r,N[1]];point(C);point(D);const c=cap().lab.points.find(p=>near(p,C)),d0=cap().lab.points.find(p=>near(p,D));assert(c&&d0,'Exact symmetric top vertices');
          line(B,c);line(c,d0);line(d0,A);verify();
        }else if(family==='build-find-circle-centre'){
          const g=initial.givenCircle,o=g.o,sign=Math.sign(o[1]-A[1]),expected=[o[0],o[1]+sign*g.r];
          assert(near(M.labSolution(t).points[2],expected),'Illustrated solution uses a well-separated third point on the circle');
          assert(svg.querySelectorAll('[data-ag-given-circle]').length===1&&svg.querySelectorAll('[data-ag-point-label]').length===2,'Given circle starts with two chord endpoints, not its centre');
          point([expected[0],expected[1]+sign]);const C=cap().lab.points.find(p=>near(p,expected));assert(C,'A slightly offset tap snaps to given circumference');line(B,C);const chord=cap().lab,ci=chord.points.findIndex(p=>near(p,C));assert(chord.segments.some(e=>e.includes(1)&&e.includes(ci)),'Chord BC is committed: '+JSON.stringify({points:chord.points,segments:chord.segments}));
          for(const [a,b] of [[A,B],[B,C]]){
            const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],length=d(a,b),opening=3.5,r=40*opening,u=[(b[0]-a[0])/length,(b[1]-a[1])/length],h=Math.sqrt(r*r-length*length/4),p=[m[0]-u[1]*h,m[1]+u[0]*h],q=[m[0]+u[1]*h,m[1]-u[0]*h];
            circle(a,opening);circle(b,opening);point(p);point(q);
            const pp=cap().lab.points.find(v=>near(v,p)),qq=cap().lab.points.find(v=>near(v,q));assert(pp&&qq,'Equal compass arcs locate perpendicular bisector endpoints');line(pp,qq);
          }
          point([o[0]+.6,o[1]-.6]);assert(cap().lab.points.some(p=>near(p,o)),'Centre snaps to the intersection of two constructed bisectors');const finished=cap().lab;assert(M.labCheck(finished,t).precise,'Circle-centre full drawing: '+JSON.stringify({task:t,points:finished.points,segments:finished.segments,givenCircle:finished.givenCircle,check:M.labCheck(finished,t)}));

        }else if(family==='build-two-distance-locus'||family==='build-equidistant-locus'){
          const eq=family==='build-equidistant-locus',mid=[(A[0]+B[0])/2,A[1]],r=t.length*40,h=eq?r:Math.sqrt(r*r-120*120);
          if(eq){point(mid);const actualM=cap().lab.points.find(p=>near(p,mid));assert(actualM,'Locate midpoint of AB');ray(actualM,B,90);ray(actualM,B,270);circle(actualM,t.length);}
          else{select('compass');set('length-graduation',.01);tap(A);snap(false);tap(polar(A,r+.09,90));snap(true);assert(Math.abs(cap().lab.circles.at(-1).r-r)<1e-7,'Exact given locus radius');tap(B);assert(Math.abs(cap().lab.circles.at(-1).r-r)<1e-7,'Transfer exact opening to B');}
          for(const y of [mid[1]-h,mid[1]+h]){const q=[mid[0],y];point([q[0]+.6,q[1]-.6]);assert(cap().lab.points.some(p=>near(p,q)),'Locus construction snaps to each exact intersection');}
          verify();
        }else if(family==='build-centroid'){
          ray(A,B,t.angle);circle(A,t.length);
          const C=polar(A,t.length*40,t.angle);point([C[0]+.6,C[1]-.6]);const actualC=cap().lab.points.find(p=>near(p,C));assert(actualC,'Construct triangle side using real compass and protractor');line(A,actualC);line(B,actualC);
          // Equal compass openings locate each midpoint, with both crossings visible.
          const midpoint=(a,b)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],length=d(a,b),opening=Math.ceil(length/80*10)/10+.1,r=opening*40,u=[(b[0]-a[0])/length,(b[1]-a[1])/length],h=Math.sqrt(r*r-length*length/4),x=[m[0]-u[1]*h,m[1]+u[0]*h],y=[m[0]+u[1]*h,m[1]-u[0]*h];
            circle(a,opening);circle(b,opening);point(x);point(y);const px=cap().lab.points.find(p=>near(p,x)),py=cap().lab.points.find(p=>near(p,y));assert(px&&py,'Equal compass arcs give both midpoint construction intersections');line(px,py);point(m);const p=cap().lab.points.find(p=>near(p,m));assert(p,'Perpendicular bisector intersects side at exact midpoint');return p;};
          const mAB=midpoint(A,B),mAC=midpoint(A,actualC);line(actualC,mAB);line(B,mAC);const G=[(A[0]+B[0]+actualC[0])/3,(A[1]+B[1]+actualC[1])/3];point([G[0]+.6,G[1]-.6]);assert(cap().lab.points.some(p=>near(p,G)),'Actual medians intersect at exact centroid');verify();
        }else if(family==='build-external-tangents'){
          const r=t.length*40,mid=[(A[0]+B[0])/2,A[1]],x=A[0]+r*r/d(A,B),h=Math.sqrt(r*r-(x-A[0])**2);
          circle(A,t.length);point(mid);const M0=cap().lab.points.find(p=>near(p,mid));assert(M0,'Exact midpoint on baseline');
          circle(M0,3);
          for(const y of [A[1]-h,A[1]+h]){const q=[x,y];point([q[0]+.6,q[1]-.6]);const contact=cap().lab.points.find(p=>near(p,q));assert(contact,'Diameter-circle intersection locates exact tangent contact');line(B,contact)}
          verify();
        }else if(family==='build-inscribed-pentagon'){
          const r=t.length*40,p=polar(A,r,0),m=[A[0],A[1]+r/2],x=[A[0],A[1]+r*(1-Math.sqrt(5))/2],chord=2*r*Math.sin(Math.PI/5);
          circle(A,t.length);point(p);ray(A,B,90);ray(A,B,270);point(m);
          const actualP=cap().lab.points.find(q=>near(q,p)),actualM=cap().lab.points.find(q=>near(q,m));assert(actualP&&actualM,'Pentagon construction locates reference vertex and radius midpoint');
          select('compass');tool('compass-pickup').click();tap(actualM);tap(actualP);tap(actualM);
          point([x[0]+.6,x[1]-.6]);const actualX=cap().lab.points.find(q=>near(q,x));assert(actualX,'Golden-ratio arc intersects perpendicular radius at X');
          select('compass');tool('compass-pickup').click();tap(actualP);tap(actualX);
          const verts=[actualP];for(let i=1;i<5;i++){select('compass');assert(tool('compass-opening').getAttribute('aria-pressed')==='true','Pentagon compass retains the exact irrational chord');tap(verts[i-1]);assert(Math.abs(cap().lab.circles.at(-1).r-chord)<1e-7,'Exact chord preserved without rounding');const q=polar(A,r,72*i);point([q[0]+.6,q[1]-.6]);const actual=cap().lab.points.find(p=>near(p,q));assert(actual,'Compass stepping acquires exact pentagon vertex '+i);verts.push(actual)}
          for(let i=0;i<5;i++)line(verts[i],verts[(i+1)%5]);verify();
        }else if(['build-tangent','build-inscribed-square','build-inscribed-hexagon','build-inscribed-octagon'].includes(family)){
          const r=t.length*40,P=polar(A,r,0);circle(A,t.length);point(P);
          const actualP=cap().lab.points.find(p=>near(p,P));assert(actualP,'Circle meets reference AB at exact point');
          if(family==='build-tangent'){
            ray(actualP,B,90);circle(actualP,t.tangentLength);
            const U=polar(actualP,t.tangentLength*40,90);point([U[0]+.6,U[1]-.6]);
            const actualU=cap().lab.points.find(p=>near(p,U));assert(actualU,'Tangent perpendicular and opening meet at U');line(actualP,actualU);
          }else{
            const n=family==='build-inscribed-square'?4:family==='build-inscribed-hexagon'?6:8,verts=[actualP];
            for(let i=1;i<n;i++){
              const a=360*i/n,q=polar(A,r,a);
              if(n===6){select('compass');assert(tool('compass-opening').getAttribute('aria-pressed')==='true','Compass retains the circle radius while stepping');tap(verts[i-1]);assert(Math.abs(cap().lab.circles.at(-1).r-r)<1e-7,'Hexagon step retains exact radius');}
              else ray(A,B,a);
              point([q[0]+.6,q[1]-.6]);const actual=cap().lab.points.find(p=>near(p,q));assert(actual,'Construction acquires exact vertex '+a+' of '+family);verts.push(actual);
            }
            for(let i=0;i<n;i++)line(verts[i],verts[(i+1)%n]);
          }
          verify();
        }else if(family==='build-golden-section'){
          const mid=[(A[0]+B[0])/2,A[1]],C=[B[0],B[1]-120],af=Math.hypot(240,120)-120,F=[A[0]+240*af/(af+120),A[1]-120*af/(af+120)],G=[A[0]+af,A[1]];
          point(mid);ray(B,A,90);circle(B,3);point([C[0]+.6,C[1]-.6]);const actualC=cap().lab.points.find(p=>near(p,C));assert(actualC,'Golden-section perpendicular and compass give exact C');
          line(A,actualC);circle(actualC,3);point([F[0]+.6,F[1]-.6]);const actualF=cap().lab.points.find(p=>near(p,F));assert(actualF,'Golden-section auxiliary compass crossing matches independent oracle');
          select('compass');tool('compass-pickup').click();tap(A);tap(actualF);tap(A);
          const transferred=cap().lab.circles.at(-1);assert(Math.abs(transferred.r-af)<1e-7,'Golden-section irrational compass opening transfers without graduation rounding');
          point([G[0]+.6,G[1]-.6]);assert(cap().lab.points.some(p=>near(p,G)),'Golden-section final point matches analytic result');verify();
        }else if(family==='build-angle-bisector'){
          ray(A,B,t.angle);circle(A,4);const C=polar(A,160,t.angle),X=polar(A,160,0);
          point(C);point(X);const actualC=cap().lab.points.find(p=>near(p,C)),actualX=cap().lab.points.find(p=>near(p,X));assert(actualC&&actualX,'Equal distances on both angle arms');
          circle(actualC,4);circle(actualX,4);const D=polar(A,320*Math.cos(t.angle*Math.PI/360),t.angle/2);point([D[0]+.6,D[1]-.6]);const actualD=cap().lab.points.find(p=>near(p,D));assert(actualD,'Interior compass crossing acquired');line(A,actualC);line(A,actualD);verify();
        }else if(['build-hypotenuse','build-semicircle'].includes(family)){
          const O=[(A[0]+B[0])/2,A[1]];point(O);circle(O,3);
          let C;
          if(family==='build-hypotenuse'){circle(A,t.length);C=polar(A,t.length*40,Math.acos(t.length/6)*180/Math.PI);}
          else C=polar(O,120,60);
          const off=family==='build-semicircle'?[C[0]+(C[0]-O[0])*.006,C[1]+(C[1]-O[1])*.006]:[C[0]+.6,C[1]-.6];
          point(off);const actual=cap().lab.points.find(p=>near(p,C));assert(actual,'Right-angle construction acquires a point on its diameter circle: '+family);
          line(A,actual);line(B,actual);verify();
        }else if(family==='build-thirds'){
          point([A[0]+80,A[1]]);point([A[0]+160,A[1]]);verify();
        }else if(family==='build-circle'){
          circle(A,t.length);assert(Math.abs(cap().lab.circles[0].r-t.length*40)<1e-8,'Calibrated compass sets assessed radius');verify();
        }else if(['build-sss','build-equilateral'].includes(family)){
          circle(A,t.length);circle(B,t.rightLength);
          const x=(d(A,B)**2+(40*t.length)**2-(40*t.rightLength)**2)/(2*d(A,B)),y=Math.sqrt((40*t.length)**2-x*x),C=[A[0]+x,A[1]-y];
          // Acquire the analytic crossing from a deliberately offset tap.
          point([C[0]+.8,C[1]-.8]);const actual=cap().lab.points.find(p=>near(p,C));assert(actual,'Compass intersection matches independent circle oracle');line(A,actual);line(B,actual);verify();
        }else if(family==='build-perpendicular'||family==='build-right'||family==='shape-build'){
          const a=family==='shape-build'?t.angle:90,C=polar(A,t.length*40,a);
          ray(A,B,a);circle(A,t.length);point([C[0]+.7,C[1]-.7]);
          const actual=cap().lab.points.find(p=>near(p,C));assert(actual,'Ray/circle intersection matches independent polar oracle: '+family);
          line(A,actual);if(family!=='build-perpendicular')line(B,actual);verify();
        }else if(family==='build-asa'){
          ray(A,B,t.angle);ray(B,A,180-t.rightAngle);
          const C=polar(A,t.length*40,t.angle);point([C[0]+.6,C[1]-.6]);const actual=cap().lab.points.find(p=>near(p,C));assert(actual,'Two constructed angle arms meet at correct third vertex '+JSON.stringify({expected:C,points:cap().lab.points,intersections:M.labIntersections(cap().lab),rays:cap().lab.rays,task:t}));line(A,actual);line(B,actual);verify();
        }else {
          // Complete the four required edges through independently computed
          // expected vertices, using exact geometric intersections where available.
          const a=['build-rhombus','build-parallelogram'].includes(family)?t.angle:90,h=family==='build-rhombus'?6:t.length,D=polar(A,h*40,a),C=[B[0]+D[0]-A[0],B[1]+D[1]-A[1]];
          ray(A,B,a);circle(A,h);point([D[0]+.6,D[1]-.6]);const actualD=cap().lab.points.find(p=>near(p,D));assert(actualD,'Constructed AD has exact opening and angle: '+family);
          circle(B,h);circle(actualD,6);point([C[0]+.6,C[1]-.6]);const actualC=cap().lab.points.find(p=>near(p,C));assert(actualC,'Fourth vertex acquired from exact compass crossings: '+family);
          line(A,actualD);line(actualD,actualC);line(actualC,B);verify();
        }
        const result=verify(),paper=P.createDocument();paper.addCurrent(id,cap());const item=paper.list()[0];assert(result.precise&&P.answerGraphic(item),'Verified assessed construction retains teacher answer publication: '+family);
        if(family==='build-find-circle-centre'){
          tool('reset').click();assert(cap().lab.points.length===2&&cap().lab.circles.length===0&&svg.querySelectorAll('[data-ag-given-circle]').length===1,'Reset restores the given outline and removes the discovered centre');
          assert(!M.labCheck(cap().lab,t).precise,'Reset drawing is no longer assessed as complete');
        }
      }
    }
    doc.querySelector('[data-ag-workflow="build"]').click();await tick();
    const mode=doc.getElementById('ag-mode');mode.value='construct';mode.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
    const freeSvg=doc.querySelector('.gd-ag-lab-canvas');
    assert(freeSvg&&freeSvg.getAttribute('viewBox')==='0 0 1188 840','Free construction defaults to A4 landscape');
    assert(cap().demo.labDrawing.points.length===0,'Free canvas has no compulsory baseline');assert(doc.querySelector('[data-ag-option="precision"]').value==='2','New construction defaults to two decimal places');
    doc.querySelector('[data-ag-tool="help"]').click();await tick();
    assert(doc.querySelector('.gd-ag-guide-example svg'),'Free mode provides worked instrument demonstration');
    const next=[...doc.querySelectorAll('.gd-ag-guide-example button')].find(b=>b.textContent==='Next step');next.click();await tick();
    assert(doc.querySelector('.gd-ag-guide-example').textContent.includes('Step 2 / 3')&&cap().demo.labDrawing.points.length===0,'Demo advances without altering free drawing');
    doc.querySelector('[data-ag-tool="help"]').click();
    {
      const model=win.TT99Goodies.angles,methods=await model.loadConstructionLibrary();
      assert(methods.length>=36,'Construction library has at least thirty-six methods');
      {
        const roleMap=model.INDEPENDENT_METHOD_ROLES;
        assert(Object.keys(roleMap).length===methods.length&&methods.every(m=>roleMap[m.id]),'Every library method has independent verification');
        for(const [methodId,roles] of Object.entries(roleMap)){
          const m=methods.find(m=>m.id===methodId),items=model.constructionFrame(m,m.steps.length-1);
          for(const [rotation,scale,reflect] of [[0,1,1],[.77,1.8,1],[1.2,1.4,-1]]){
            const st=model.labEmpty(true),assignment={},transform=p=>[500+scale*(p[0]*Math.cos(rotation)-p[1]*reflect*Math.sin(rotation)),300+scale*(p[0]*Math.sin(rotation)+p[1]*reflect*Math.cos(rotation))];
            function index(p){const q=transform(p),i=st.points.findIndex(v=>Math.hypot(v[0]-q[0],v[1]-q[1])<1e-6);if(i>=0)return i;st.points.push(q);return st.points.length-1}
            for(const o of items)if(o.kind==='point'&&roles.includes(o.label))assignment[o.label]=index(o.at);
            if(methodId==='parallel-through-point')assignment.Q=index(items.find(o=>o.kind==='line'&&o.style==='result').b);
            for(const o of items){if(o.kind==='line')st.segments.push([index(o.a),index(o.b)]);if(o.kind==='circle')st.circles.push({i:index(o.center),r:o.radius*scale})}
            const p=Object.fromEntries(roles.map(k=>[k,st.points[assignment[k]]])),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),angle=(a,o,b)=>Math.acos(Math.max(-1,Math.min(1,((a[0]-o[0])*(b[0]-o[0])+(a[1]-o[1])*(b[1]-o[1]))/(d(a,o)*d(b,o)))))*180/Math.PI;
            const targets={};
            for(const [key] of model.INDEPENDENT_METHOD_DIMENSIONS[methodId]||[]){
              if(['AB','AC','BC','AD','CD'].includes(key))targets[key]=d(p[key[0]],p[key[1]])/40;
              else if(key==='side')targets[key]=d(p.A,p.C)/40;
              else if(key==='angleDiagonals'){const m=p.A.map((v,i)=>(v+p.B[i])/2),a=angle(p.B,m,p.C);targets[key]=Math.min(a,180-a)}
              else if(key==='AM')targets[key]=d(p.A,p.C.map((v,i)=>(v+p.D[i])/2))/40;
              else if(key==='angleA')targets[key]=angle(p.B,p.A,p.D||p.C);
              else if(key==='angleB')targets[key]=angle(p.A,p.B,p.C);
              else if(key==='offset')targets[key]=((p.D[0]-p.A[0])*(p.B[0]-p.A[0])+(p.D[1]-p.A[1])*(p.B[1]-p.A[1]))/d(p.A,p.B)/40;
              else if(key==='height')targets[key]=Math.abs((p.B[0]-p.A[0])*(p.D[1]-p.A[1])-(p.B[1]-p.A[1])*(p.D[0]-p.A[0]))/d(p.A,p.B)/40;
              else if(key==='radius')targets[key]=['circle-given-radius','circle-through-two-points'].includes(methodId)?st.circles[0].r/40:methodId==='two-distance-locus'?d(p.A,p['P₁'])/40:d(p.M,p.P)/40;
            }
            const result=model.independentConstructionCheck(st,methodId,assignment,targets);
            if(Object.keys(targets).length){
              const missing=model.independentConstructionCheck(st,methodId,assignment,{});
              assert(!missing.correct&&missing.pending.length===Object.keys(targets).length,'Missing dimensions cannot pass '+methodId);
              const key=Object.keys(targets)[0],wrong={...targets,[key]:targets[key]+20};
              assert(!model.independentConstructionCheck(st,methodId,assignment,wrong).correct,'Incorrect given dimension rejected '+methodId);
            }
            assert(result.ready&&result.correct,'Independent construction accepts exact transformed '+methodId+': '+JSON.stringify(result));
            assert(!model.independentConstructionCheck(st,methodId,{}).ready,'Unassigned roles cannot pass '+methodId);
            const broken=JSON.parse(JSON.stringify(st));if(methodId==='circle-given-radius')broken.circles=[];else broken.points[assignment[roles.at(-1)]]=[-5000,-4000];
            assert(!model.independentConstructionCheck(broken,methodId,assignment,targets).correct,'Broken construction rejected '+methodId);
          }
        }
        for(const [separation,count] of [[240,'0'],[160,'1'],[100,'2'],[0,'infinite']]){
          const r=80,st=model.labEmpty(true),a=[100,200],b=[100+separation,200];st.points=[a,b];st.circles=[{i:0,r},{i:1,r}];const roles={A:0,B:1};
          if(count==='1'){roles['P₁']=2;st.points.push([180,200])}
          if(count==='2'){const h=Math.sqrt(r*r-separation*separation/4);roles['P₁']=2;roles['P₂']=3;st.points.push([150,200-h],[150,200+h])}
          if(count==='infinite')roles.B=0;
          assert(model.independentConstructionCheck(st,'two-distance-locus',roles,{radius:2,solutionCount:count}).correct,'Locus solution count verified: '+count);
          assert(!model.independentConstructionCheck(st,'two-distance-locus',roles,{radius:2,solutionCount:count==='0'?'infinite':'0'}).correct,'Wrong solution count cannot pass: '+count);
          assert(!model.independentConstructionCheck(st,'two-distance-locus',roles,{solutionCount:count}).correct,'Missing radius cannot pass: '+count);
        }
        // Unrounded residuals must reject geometrically incorrect work even when the displayed labels agree.
        {
          const make=(points,segments,circles=[])=>({...model.labEmpty(true),points,segments,circles,names:points.map((_,i)=>'P'+i)}),at=(a,r=200)=>[r*Math.cos(a*Math.PI/180),-r*Math.sin(a*Math.PI/180)],check=(st,id,roles)=>model.independentConstructionCheck(st,id,roles);
          for(const [angle,expected] of [[44.55,true],[44.9,false],[44.556,false],[44.554,true]]){
            const st=make([[0,0],at(0),at(89.1),at(angle)],[[0,1],[0,2],[0,3]]),roles={O:0,A:1,B:2,Z:3};
            for(const precision of [1,2]){st.measurementPrecision=precision;const result=check(st,'angle-bisector',roles);assert(result.correct===expected,'Bisector checks raw half-angle difference independently of display precision: '+angle+' '+JSON.stringify(result));assert(result.checks.some(c=>c.detail?.includes('tolerance 0.01°')),'Bisector feedback exposes actual angular tolerance')}
          }
          const midpoint=make([[0,0],[200,0],[100.5,0]],[[0,1]]);assert(!check(midpoint,'midpoint',{A:0,B:1,M:2}).correct,'Midpoint outside 0.01 cm tolerance fails');midpoint.points[2]=[100.2,0];assert(check(midpoint,'midpoint',{A:0,B:1,M:2}).correct,'Midpoint within tolerance passes');
          const parallel=make([[0,0],[200,0],[0,100],[200,100.07]],[[0,1],[2,3]]);assert(!check(parallel,'parallel-through-point',{A:0,B:1,P:2,Q:3}).correct,'Nearly parallel lines fail strict verification');parallel.points[3]=[200,100];assert(check(parallel,'parallel-through-point',{A:0,B:1,P:2,Q:3}).correct,'Exact parallel passes');
          const tangent=make([[0,0],[100,0],[100.05,100]],[[1,2]],[{i:0,r:100}]);assert(!check(tangent,'tangent-at-point',{O:0,T:1,X:2}).correct,'Nearly perpendicular tangent fails');tangent.points[2]=[100,100];assert(check(tangent,'tangent-at-point',{O:0,T:1,X:2}).correct,'Exact tangent passes');tangent.circles[0].r=100.5;assert(!check(tangent,'tangent-at-point',{O:0,T:1,X:2}).correct,'Tangent contact must be on actual circle');
          const triangle=make([[0,0],[200,0],[100,Math.sqrt(3)*100+.6]],[[0,1],[1,2],[2,0]]);assert(!check(triangle,'triangle-equilateral',{A:0,B:1,C:2}).correct,'Near-equilateral triangle fails');triangle.points[2][1]=Math.sqrt(3)*100;assert(check(triangle,'triangle-equilateral',{A:0,B:1,C:2}).correct,'Exact equilateral triangle passes');
        }
        // Remaining library checks must reject near misses rather than old 2° / 0.15 cm tolerances.
        {
          const make=(points,segments,circles=[])=>({...model.labEmpty(true),points,segments,circles,names:points.map((_,i)=>'P'+i)}),check=(st,id,roles,targets={})=>model.independentConstructionCheck(st,id,roles,targets);
          const square=make([[0,0],[200,0],[200.6,200],[.6,200]],[[0,1],[1,2],[2,3],[3,0]]),roles={A:0,B:1,C:2,D:3};
          assert(!check(square,'square-on-side',roles).correct,'Slightly skewed square fails angular residual check');
          square.points[2][0]=200;square.points[3][0]=0;assert(check(square,'square-on-side',roles).correct,'Exact square passes');
          assert(!check(square,'rectangle-sides',roles,{AB:5.02,AD:5}).correct,'Specified lengths outside 0.01 cm fail');
          assert(check(square,'rectangle-sides',roles,{AB:5.005,AD:5}).correct,'Specified lengths within tolerance pass');
          const radius=100,at=a=>[radius*Math.cos(a*Math.PI/180),radius*Math.sin(a*Math.PI/180)],hex=make([[0,0],...Array.from({length:6},(_,i)=>at(i*60))],Array.from({length:6},(_,i)=>[i+1,(i+1)%6+1]),[{i:0,r:radius}]),hexRoles={O:0,A:1,B:2,C:3,D:4,E:5,F:6};
          assert(check(hex,'regular-hexagon',hexRoles).correct,'Exact regular polygon passes');
          hex.points[2]=at(60.02);assert(!check(hex,'regular-hexagon',hexRoles).correct,'Central-angle deviation outside tolerance fails');
          const centre=make([[0,0]],[],[{i:0,r:100}]);assert(check(centre,'circle-given-radius',{A:0},{radius:2.5}).correct,'Exact circle radius passes');
          assert(!check(centre,'circle-given-radius',{A:0},{radius:2.52}).correct,'Incorrect given circle radius fails');
          centre.circles[0].construction=true;centre.showConstruction=false;assert(!check(centre,'circle-given-radius',{A:0},{radius:2.5}).correct,'Hidden circle cannot satisfy given radius');
        }
        assert(!model.independentConstructionCheck(model.labEmpty(true),'unknown-method',{}).supported,'Unsupported checks are explicitly marked unavailable');
      }
      for(const m of methods){
        for(const publicationMode of ['exercise','instructions','illustrated']){
          const draft=P.createDocument();draft.addCurrent(id,{constructionPublication:{type:'construction-method',constructionMethod:m,publicationMode}});
          const item=draft.list()[0],pupil=P.renderItem(item,false);
          assert(pupil.dataset.agMethodPublication===publicationMode&&!pupil.outerHTML.includes('NaN'),'Method publication renders: '+m.id+' '+publicationMode);
          if(publicationMode==='exercise'){
            assert(item.kind==='challenge'&&pupil.querySelector('[data-ag-method-working]')&&pupil.querySelectorAll('[data-ag-method-primitive]').length===m.graphics.initial.length,'Exercise exposes only starting geometry');
            const reference=pupil.querySelector('[data-ag-method-graphic]'),working=pupil.querySelector('[data-ag-method-working]');
            assert(Number(reference.getAttribute('y'))+Number(reference.getAttribute('height'))<=Number(working.getAttribute('y'))&&Number(working.getAttribute('height'))>=460,'Method reference is separate from the blank drawing area: '+m.id);
            const key=P.answerGraphic(item);assert(key.querySelectorAll('[data-ag-method-primitive]').length===model.constructionFrame(m,m.steps.length-1).length&&P.answerSummary(item)===m.checks.join('; '),'Method answer annex shows complete construction and criteria');
          }else{assert(item.kind==='diagram'&&P.answerSummary(item)===null,'Instruction handouts do not duplicate the answer annex');for(let i=0;i<m.steps.length;i++){const text=[...pupil.querySelectorAll('[data-ag-method-paper-step="'+i+'"]')].map(n=>n.textContent).join(' ');assert(text===(i+1)+'. '+m.steps[i],'Handout contains complete wrapped instruction: '+m.id+' step '+(i+1));}if(publicationMode==='illustrated')assert(pupil.querySelectorAll('[data-ag-method-graphic]').length===m.steps.length+1,'Illustrated handout contains every stage');else assert(!pupil.querySelector('[data-ag-method-graphic]'),'Text handout omits diagrams')}
          assert(P.pages([item],'Construction').length>0,'Method fits document pagination');
        }
      }
      assert(new Set(methods.map(m=>m.id)).size===methods.length,'Construction method IDs are unique');
      const finalPoints=id=>Object.fromEntries(model.constructionFrame(methods.find(m=>m.id===id),100).filter(o=>o.kind==='point').map(o=>[o.label,o.at])),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-6,dot=(a,b,c)=>(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]);
      const eq=finalPoints('triangle-equilateral');assert(near(dist(eq.A,eq.B),dist(eq.A,eq.C))&&near(dist(eq.A,eq.B),dist(eq.B,eq.C)),'Equilateral example is exact');
      for(const id of ['square-on-side','rectangle-sides','parallelogram-sas']){const p=finalPoints(id);assert(near(dist(p.A,p.B),dist(p.C,p.D))&&near(dist(p.A,p.D),dist(p.B,p.C)),'Quadrilateral opposite sides match: '+id);if(id!=='parallelogram-sas')assert(near(dot(p.B,p.A,p.D),0),'Rectangle example has right angle: '+id)}
      const sq=finalPoints('square-on-side');assert(near(dist(sq.A,sq.B),dist(sq.A,sq.D)),'Square has equal adjacent sides');
      const cc=finalPoints('triangle-circumcircle');assert(near(dist(cc.O,cc.A),dist(cc.O,cc.B))&&near(dist(cc.O,cc.A),dist(cc.O,cc.C)),'Circumcentre is equidistant from vertices');
      const ic=finalPoints('triangle-incircle'),lineDistance=(p,a,b)=>Math.abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/dist(a,b);assert([['A','B'],['B','C'],['C','A']].every(([a,b])=>near(lineDistance(ic.I,ic[a],ic[b]),dist(ic.I,ic.F))),'Incentre is equidistant from sides');
      const rh=finalPoints('rhombus-side-angle');assert([dist(rh.B,rh.C),dist(rh.C,rh.D),dist(rh.D,rh.A)].every(v=>near(v,dist(rh.A,rh.B))),'Rhombus example has equal sides');
      const tr=finalPoints('isosceles-trapezium');assert(near(dist(tr.A,tr.D),dist(tr.B,tr.C))&&near(tr.A[1],tr.B[1])&&near(tr.D[1],tr.C[1]),'Trapezium is symmetric with parallel bases');
      for(const [mid,labels] of [['square-in-circle','ABCD'],['regular-octagon','ABCDEFGH']]){const p=finalPoints(mid),v=[...labels];assert(v.every((n,i)=>near(dist(p[n],p[v[(i+1)%v.length]]),dist(p.A,p.B))&&near(dist(p[n],p.O),dist(p.A,p.O))),'Inscribed regular polygon has equal sides and common radius: '+mid)}
      const thirds=finalPoints('divide-segment-thirds');assert(near(dist(thirds.A,thirds.P),dist(thirds.P,thirds.Q))&&near(dist(thirds.P,thirds.Q),dist(thirds.Q,thirds.B)),'Segment is divided into exact thirds');
      const rt=finalPoints('right-triangle-hypotenuse');assert(near(dot(rt.A,rt.C,rt.B),0),'Hypotenuse construction preserves right angle');
      const cg=finalPoints('triangle-centroid');assert(near(dist(cg.C,cg.G),2*dist(cg.G,cg.M))&&near(dist(cg.A,cg.G),2*dist(cg.G,cg.N)),'Centroid divides medians 2:1');
      const semi=finalPoints('angle-in-semicircle');assert(near(dot(semi.A,semi.T,semi.B),0),'Semicircle construction creates right angle');
      const orth=finalPoints('triangle-orthocentre');assert(near(dot(orth.A,orth.F,orth.B),0)&&near(dot(orth.B,orth.G,orth.C),0)&&near((orth.H[0]-orth.B[0])*(orth.G[1]-orth.B[1])-(orth.H[1]-orth.B[1])*(orth.G[0]-orth.B[0]),0),'Orthocentre lies on the altitudes');
      const gold=finalPoints('golden-section');assert(near(dist(gold.A,gold.B)/dist(gold.A,gold.G),dist(gold.A,gold.G)/dist(gold.G,gold.B)),'Golden ratio exact');
      const pent=finalPoints('regular-pentagon'),vertices=[...'ABCDE'];assert(vertices.every((n,i)=>near(dist(pent[n],pent[vertices[(i+1)%5]]),dist(pent.A,pent.B))&&near(dist(pent[n],pent.O),dist(pent.A,pent.O)))&&near(dist(pent.A,pent.K),dist(pent.A,pent.B)),'Regular pentagon construction chord is exact');
      for(const id of ['common-internal-tangents','common-external-tangents']){const p=finalPoints(id);for(const i of [1,2]){const t=p['T'+i],u=p['U'+i];assert(near(dot(p.O,t,u),0)&&near(dot(p.P,u,t),0)&&near(dist(p.O,t),65)&&near(dist(p.P,u),30),'Common tangent contacts are exact: '+id)}}
      const lp=finalPoints('two-distance-locus');assert(['P₁','P₂'].every(n=>near(dist(lp[n],lp.A),110)&&near(dist(lp[n],lp.B),110)),'Both locus solutions satisfy both distances');
      for(const m of methods){assert(m.prerequisites.every(id=>methods.some(n=>n.id===id)),'Prerequisite methods exist: '+m.id);
        assert(m.objective&&m.steps.length===m.graphics.frames.length&&m.checks.length,'Method includes problem, matching written and graphical steps and checks: '+m.id);
        for(let i=-1;i<m.steps.length;i++){const svg=model.constructionMethodGraphic(m,i);assert(svg.querySelectorAll('[data-ag-method-primitive]').length===model.constructionFrame(m,i).length&&!svg.outerHTML.includes('NaN'),'Each construction step renders exact vector primitives: '+m.id)}
      }
      const originalDrawing=JSON.stringify(cap().demo.labDrawing);
      const libButton=doc.querySelector('[data-ag-tool="construction-library"]');assert(libButton,'Free construction exposes method library');libButton.click();await tick(50);
      const panel=doc.querySelector('[data-ag-method-panel]');assert(panel&&!panel.hidden&&panel.parentElement===doc.body,'Library floats independently outside widget');
      const search=panel.querySelector('[data-ag-method-search]');search.value='tangent';search.dispatchEvent(new win.Event('input',{bubbles:true}));assert(panel.querySelectorAll('[data-ag-method-id]').length===4,'Search filters the methods');
      panel.querySelector('[data-ag-method-id="tangents-external-point"]').click();
      const act=id=>panel.querySelector('[data-ag-method-action="'+id+'"]');
      assert(!panel.querySelector('[data-ag-method-graphic]')&&panel.querySelector('[data-ag-method-step]').dataset.agMethodStep==='-1','Text-first problem has no graphical spoilers');
      act('next').click();act('next').click();assert(panel.querySelector('[data-ag-method-step]').dataset.agMethodStep==='1','Written navigation advances step');
      act('graphics').click();assert(panel.querySelector('[data-ag-method-graphic]')&&panel.querySelector('[data-ag-method-step]').dataset.agMethodStep==='1','Graphical guide synchronises to current step');
      act('next').click();assert(panel.querySelector('[data-ag-method-graphic]').querySelectorAll('circle[data-ag-method-primitive="circle"]').length===2,'Auxiliary circle appears at correct step');
      const stepBeforeFold=panel.querySelector('[data-ag-method-step]').dataset.agMethodStep,guideGraphic=panel.querySelector('[data-ag-method-graphic]'),heightBeforeFold=panel.getBoundingClientRect().height;
      act('collapse').click();assert(act('collapse').getAttribute('aria-expanded')==='false'&&guideGraphic.closest('[hidden]')&&panel.getBoundingClientRect().height<heightBeforeFold,'Guide collapses independently to its header');
      act('collapse').click();assert(act('collapse').getAttribute('aria-expanded')==='true'&&panel.querySelector('[data-ag-method-graphic]')===guideGraphic&&panel.querySelector('[data-ag-method-step]').dataset.agMethodStep===stepBeforeFold,'Expanding retains graphical step and DOM');
      act('close').click();libButton.click();assert(!panel.hidden&&act('collapse').getAttribute('aria-expanded')==='true'&&panel.querySelector('[data-ag-method-step]').dataset.agMethodStep===stepBeforeFold&&panel.querySelector('[data-ag-method-graphic]'),'Reopening restores selected method and graphical step');
      assert(JSON.stringify(cap().demo.labDrawing)===originalDrawing,'Library collapse and reopen never change construction');
      panel.querySelector('details').open=true;panel.querySelector('[data-ag-method-related="midpoint"]').click();assert(panel.querySelector('[data-ag-method-step]').dataset.agMethodStep==='-1'&&!panel.querySelector('[data-ag-method-graphic]'),'Related technique opens independently in text-first mode');act('back').click();assert(panel.querySelector('[data-ag-method-step]').dataset.agMethodStep==='2'&&panel.querySelector('[data-ag-method-graphic]'),'Return from prerequisite restores original step and graphical mode');
      act('instructions').click();assert(!panel.querySelector('[data-ag-method-graphic]')&&panel.querySelector('[data-ag-method-step]').dataset.agMethodStep==='2','Returning to instructions preserves progress');
      act('verify').click();assert(panel.textContent.includes("Thales"),'Optional verification explains geometry');
      act('restart').click();assert(panel.querySelector('[data-ag-method-step]').dataset.agMethodStep==='-1','Restart returns to problem statement');
            const independent=panel.querySelector('[data-ag-method-action="check-independent"]');assert(independent,'Independent method offers geometric verification');independent.click();assert(panel.querySelector('[data-ag-method-independent-feedback]').textContent.includes('Assign a distinct existing point'),'Independent checker reports missing assignments without revealing answers');
assert(JSON.stringify(cap().demo.labDrawing)===originalDrawing,'Guide never alters the actual drawing');
            act('back').click();let methodSearch=panel.querySelector('[data-ag-method-search]');methodSearch.value='';methodSearch.dispatchEvent(new win.Event('input',{bubbles:true}));methodSearch.click();await tick();let keyboard=doc.querySelector('.gd-touch-keypad--text');assert(keyboard&&!keyboard.querySelector('[data-gd-touch-check]'),'Construction search opens text keyboard, not pupil check');for(const k of 'golden')keyboard.querySelector('[data-gd-touch-key="'+k+'"]').click();assert(methodSearch.value==='golden'&&panel.querySelectorAll('[data-ag-method-id]').length===1,'Touch keyboard filters construction methods');keyboard.querySelector('[data-gd-touch-close]').click();panel.querySelector('[data-ag-method-id="golden-section"]').click();assert(!panel.textContent.includes('beyond C')&&!panel.textContent.includes('segment CA'),'Golden ratio starting problem does not refer to future points');for(let i=0;i<3;i++)act('next').click();assert(panel.querySelector('[data-ag-method-step]').textContent.includes('segment CA'),'CA explicitly constructed before use');act('next').click();assert(panel.querySelector('[data-ag-method-step]').textContent.includes('between C and A'),'Correct intersection caution appears at step four');act('restart').click();assert(!panel.textContent.includes('beyond C'),'Restart clears later caution');act('back').click();methodSearch=panel.querySelector('[data-ag-method-search]');methodSearch.value='given radius';methodSearch.dispatchEvent(new win.Event('input',{bubbles:true}));panel.querySelector('[data-ag-method-id="circle-given-radius"]').click();const field=panel.querySelector('[data-ag-method-dimension="radius"]');field.closest('details').open=true;field.click();await tick();const touch=doc.querySelector('.gd-touch-keypad');assert(touch&&field.dataset.gdKeypad==='dimension'&&!touch.querySelector('[data-gd-touch-check]'),'Independent dimensions reuse shared whiteboard keypad without unrelated Check action');touch.querySelector('[data-gd-touch-key="2"]').click();assert(field.value==='2','Shared keypad enters dimension');touch.querySelector('[data-gd-touch-close]').click();
act('close').click();assert(panel.hidden,'Guide closes independently');
    }
    const work=doc.querySelector('.gd-ag-lab-canvas'),beforeView=work.viewBox.baseVal.height,beforeScale=Math.hypot(work.getScreenCTM().a,work.getScreenCTM().b);
    doc.querySelector('[data-ag-tool="expand"]').click();await tick();
    const wsField=id=>doc.querySelector('[data-ag-workspace="'+id+'"]');
    wsField('format').value='A4';wsField('format').dispatchEvent(new win.Event('change',{bubbles:true}));wsField('orientation').value='landscape';wsField('grid').value='5';wsField('apply').click();await tick();
    assert(work.viewBox.baseVal.width===1188&&work.viewBox.baseVal.height===840&&work.getBoundingClientRect().width<=work.parentElement.clientWidth,'A4 workspace fits visible sheet');
    work.parentElement.dispatchEvent(new win.CustomEvent('tt99-viewport-resize',{detail:{h:1000}}));await tick();
    assert(work.viewBox.baseVal.width===1188&&work.viewBox.baseVal.height===840&&cap().demo.labDrawing.workspace.format==='A4','Viewport resize preserves paper dimensions and preset');
    const verticalGrid=[...work.querySelectorAll('[data-ag-grid]')].filter(l=>l.getAttribute('x1')===l.getAttribute('x2'));
    assert(Number(verticalGrid[1].getAttribute('x1'))-Number(verticalGrid[0].getAttribute('x1'))===20,'Five millimetre grid is exactly 20 drawing units');
    doc.querySelector('[data-ag-tool="expand"]').click();wsField('format').value='A5';wsField('apply').click();await tick();
    assert(work.viewBox.baseVal.width===840&&work.viewBox.baseVal.height===592,'A5 format can shrink the empty sheet below the old minimum');
    const previewPointer=(type,p)=>{const v=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:47,button:0,clientX:v.x,clientY:v.y}))};
    const checkRuler=()=>{
      if(doc.querySelector('[data-ag-tool="segment"]').getAttribute('aria-pressed')!=='true')doc.querySelector('[data-ag-tool="segment"]').click();previewPointer('pointerdown',[60,160]);previewPointer('pointerup',[60,160]);
      for(const endpoint of [[460,160],[97,160],[183,236],[660,160],[260,160]]){
        previewPointer('pointermove',endpoint);
        const ruler=work.querySelector('[data-geometry-instrument="ruler"]');assert(ruler,'Construction ruler preview exists at '+endpoint.join(',')+'; '+JSON.stringify({viewport:[win.innerWidth,win.innerHeight],canvas:[work.clientWidth,work.clientHeight],viewBox:work.getAttribute('viewBox'),connected:work.isConnected,segment:doc.querySelector('[data-ag-tool="segment"]')?.getAttribute('aria-pressed'),hint:doc.querySelector('.gd-ag-lab-hint')?.textContent,points:cap().demo.labDrawing.points.length}));const ticks=ruler.querySelectorAll('[data-me-division]'),width=Number(ruler.querySelector('rect').getAttribute('width')),len=Math.hypot(endpoint[0]-60,endpoint[1]-160);
        assert(width-len>=20-.01&&width-len<24+.01,'Construction ruler extends only 5–6 mm beyond active endpoint');
        assert(ticks.length===Math.round(width/4)+1&&Math.abs(Number(ticks[1].getAttribute('x1'))-4)<1e-7&&Math.abs(Number(ticks[ticks.length-1].getAttribute('x1'))-width)<1e-7,'Growing and shrinking ruler maintains exact millimetre graduations');
        if(ticks.length>10)assert(Math.abs(Number(ticks[10].getAttribute('x1'))-40)<1e-7,'Centimetre graduations remain calibrated');
      }
      doc.querySelector('[data-ag-tool="undo"]').click();assert(cap().demo.labDrawing.points.length===0,'Ruler preview cleanup preserves empty sheet');
    };
    {
      const N='http://www.w3.org/2000/svg',sample=doc.createElementNS(N,'svg');
      sample.setAttribute('viewBox','-500 -500 1000 1000');sample.style.cssText='position:absolute;left:0;top:0;width:600px;height:600px;visibility:hidden;pointer-events:none';doc.body.append(sample);
      const centreOf=n=>new win.DOMPoint(Number(n.getAttribute('x')),Number(n.getAttribute('y')));
      for(const side of [-1,1]){const ruler=G.instruments.ruler(sample,{width:400,length:10,height:44,side,labelSize:11});for(const label of ruler.querySelectorAll('[data-me-ruler-label]')){const b=label.getBBox();assert(b.x>=-.1&&b.x+b.width<=400.1&&b.y>=Math.min(0,side*44)-.1&&b.y+b.height<=Math.max(0,side*44)+.1,'Ruler numerals fit inside physical body at both ends and on either side')}ruler.remove()}
      for(const radius of [120,170,350])for(const direction of [-1,1])for(const start of [0,37,120,270]){
        const g=G.instruments.protractor(sample,{radius,start,direction}),body=g.querySelector('path'),labels=[...g.querySelectorAll('[data-me-protractor-label]')];
        assert(labels.length===38&&body.getAttribute('d').includes(' A '),'Protractor has a true circular outline and two complete scales');
        for(const label of labels){const p=centreOf(label);assert(body.isPointInFill(p),'Protractor numeral centres lie within the semicircle on either side')}
        for(const label of labels){const ring=label.getAttribute('data-me-protractor-label'),p=centreOf(label),font=Number(label.getAttribute('font-size'));assert(font/radius<=14/247+1e-8,'Protractor numerals remain compact at every radius');assert(Math.abs(Math.hypot(p.x,p.y)/radius-(ring==='outer'?.85:.66))<1e-8,'Protractor rings remain clearly separated');const degree=Number(label.getAttribute('data-me-protractor-label-degree'));assert(Number(label.textContent)===(ring==='outer'?degree:180-degree),'Complementary scale values remain exact')}
        // Test actual rendered text bounds, transformed into the same SVG space.
        // The separating-axis test works for rotated labels without false
        // positives from axis-aligned bounding rectangles.
        const corners=n=>{const b=n.getBBox(),m=n.transform.baseVal.consolidate()?.matrix;return [[b.x,b.y],[b.x+b.width,b.y],[b.x+b.width,b.y+b.height],[b.x,b.y+b.height]].map(([x,y])=>{const p=new win.DOMPoint(x,y);return m?p.matrixTransform(m):p})};
        const separated=(a,b)=>[a,b].some(poly=>poly.some((p,i)=>{const q=poly[(i+1)%4],nx=q.y-p.y,ny=p.x-q.x,proj=points=>points.map(v=>nx*v.x+ny*v.y),u=proj(a),v=proj(b);return Math.max(...u)<=Math.min(...v)+1e-7||Math.max(...v)<=Math.min(...u)+1e-7}));
        for(const n of labels.filter(n=>['0','180'].includes(n.getAttribute('data-me-protractor-label-degree')))){
          for(const other of labels.filter(o=>o!==n))assert(separated(corners(n),corners(other)),'Endpoint label must not overlap any other numeral: '+[radius,start,direction,n.textContent,other.textContent].join('/'));
        }
        assert(g.querySelectorAll('[data-me-protractor-degree]').length===181,'Smaller numerals preserve every degree graduation');
        g.remove();
      }
      for(const kind of ['square45','square30'])for(const corner of [0,1,2])for(const hand of [-1,1]){
        const o=[0,0],{opening,other,last,v,w}=M.squareGeometry(o,37,kind,corner,hand),g=G.instruments.setSquare(sample,{points:[o,v,w],angles:[opening,other,last],kind,unitsPerCm:40}),body=g.querySelector('[data-me-square-body]');
        for(const n of g.querySelectorAll('[data-me-square-label]'))assert(body.isPointInFill(centreOf(n))&&n.hasAttribute('transform'),'Set-square numerals sit on the solid rim and follow the edge');
        for(const n of g.querySelectorAll('[data-me-square-mm]')){const x=Number(n.getAttribute('x1')),y=Number(n.getAttribute('y1')),xx=Number(n.getAttribute('x2')),yy=Number(n.getAttribute('y2'));if(Math.hypot(xx-x,yy-y)>1e-6)assert(body.isPointInFill(new win.DOMPoint(xx,yy)),'Set-square graduation ends remain inside the solid rim')}
        g.remove();
      }

      for(const [kind,pts,angles] of [['square45',[[0,0],[200,0],[0,200]],[90,45,45]],['square30',[[0,0],[200,0],[0,200*Math.sqrt(3)]],[90,60,30]]]){
        const g=G.instruments.setSquare(sample,{points:pts,angles,unitsPerCm:40,kind});
        assert(g.querySelector('[data-me-square-body]').getAttribute('fill-rule')==='evenodd','Set square has an open centre');
        for(let edge=0;edge<2;edge++){const ticks=[...g.querySelectorAll('[data-me-square-edge="'+edge+'"]')];
          assert(ticks.length>10,'Set square contains millimetre graduations on both legs');
          const xy=n=>[Number(n.getAttribute('x1')),Number(n.getAttribute('y1'))];
          assert(Math.abs(Math.hypot(xy(ticks[1])[0]-xy(ticks[0])[0],xy(ticks[1])[1]-xy(ticks[0])[1])-4)<1e-6,'Set square tick spacing is exactly one millimetre');
        }
      }
      sample.replaceChildren();
      const ruler=G.instruments.ruler(sample,{width:400,length:10,height:44}),protractor=G.instruments.protractor(sample,{radius:170}),square=G.instruments.setSquare(sample,{points:[[0,0],[200,0],[0,-200]],angles:[90,45,45],kind:'square45',unitsPerCm:40});
      const all=[...sample.querySelectorAll('[data-me-division],[data-me-protractor-degree],[data-me-square-mm]')],coordinates=all.map(n=>['x1','y1','x2','y2'].map(k=>n.getAttribute(k)).join(',')).join('|'),visible=(g,selector)=>[...g.querySelectorAll(selector)].filter(n=>n.getAttribute('display')!=='none').length;
      G.instruments.adaptMarkings(sample,.1);
      assert(visible(ruler,'[data-me-division]')<101&&visible(protractor,'[data-me-protractor-degree]')<181&&visible(square,'[data-me-square-mm]')<102,'Zoomed-out utensils suppress overcrowded minor marks');
      assert(visible(ruler,'[data-me-ruler-label]')<11&&visible(protractor,'[data-me-protractor-label]')<38,'Zoomed-out utensils reduce numeral density');
      G.instruments.adaptMarkings(sample,2);
      assert(visible(ruler,'[data-me-division]')===101&&visible(protractor,'[data-me-protractor-degree]')===181&&visible(square,'[data-me-square-mm]')===102,'Zoom restores full calibrated graduations');
      assert(all.map(n=>['x1','y1','x2','y2'].map(k=>n.getAttribute(k)).join(',')).join('|')===coordinates,'Adaptive markings never alter tick coordinates');
      sample.remove();
    }
    {
      const scene=M.labEmpty(true);scene.points=[[100,100],[400,200],[100,350]];scene.segments=[[0,1]];
      const p={kind:'ruler',x:104,y:110,angle:0,size:400};
      const near=M.utensilAlignment(scene,p,'move',1);assert(near.kind==='Point'&&near.x===100&&near.y===100,'Utensil aligns precisely to nearby point');
      const shared=G.instruments,raw={points:scene.points,lines:[{a:scene.points[0],b:scene.points[1],ray:false}]};
      assert(JSON.stringify(shared.align(raw,p,'move',1))===JSON.stringify(near),'Shared visible-geometry alignment matches Geometry adapter');
      const degree=83.27*Math.PI/180,independent={points:[[100,100],[200,100]],lines:[{a:[100,100],b:[100+100*Math.cos(degree),100-100*Math.sin(degree)],ray:true}]};
      const read=shared.readAngle(independent,{kind:'protractor',x:100,y:100,angle:0,hand:1,snap:true},83,1);
      assert(Math.abs(read.reading-83.27)<1e-8&&read.kind==='Edge','Shared protractor accepts exact visible ray without widget model');
      assert(shared.readAngle({points:[],lines:[]},{kind:'protractor',x:100,y:100,angle:0,hand:1,snap:true},83,1).kind==='','No hidden angle target enters shared measurement policy');
      assert(M.utensilAlignment(scene,p,'move',4)===null,'Magnet tolerance is measured in screen pixels rather than drawing units');
      const q=M.utensilAlignment(scene,{...p,x:250,y:155},'move',1);assert(q.kind==='Edge'&&Math.abs((q.x-100)/3-(q.y-100))<1e-8,'Utensil origin snaps onto exact segment');
      const a=Math.atan2(-100,300)*180/Math.PI+360,r=M.utensilAlignment(scene,{...p,x:250,y:150,angle:a+1},'rotate',1);
      assert(r.kind==='Edge'&&Math.abs(r.angle-a)<1e-8,'Rotation aligns to nearby actual edge');
      assert(M.utensilAlignment(scene,{...p,x:800,y:700,angle:46},'rotate',1).angle===45,'Rotation snaps gently to common angles');
      assert(M.utensilAlignment(scene,{...p,x:800,y:700,angle:52},'rotate',1)===null,'Rotation stays free between snap tolerances');
      assert(M.utensilAlignment(scene,p,'resize',1)===null,'Resize never changes origin or angle through snapping');
      const exact=M.labEmpty(true);exact.points=[[100,100],[500,100]];exact.segments=[[0,1]];
      const aligned=M.utensilAlignment(exact,{kind:'ruler',x:97,y:106,angle:2,size:400},'move',1);
      assert(aligned.kind==='Aligned vertex'&&aligned.x===100&&aligned.y===100&&aligned.angle===0,'Ruler zero and measuring edge align together');
      const mid=M.utensilAlignment(exact,{kind:'ruler',x:-100,y:106,angle:0,size:400},'move',1);
      assert(mid.kind==='Aligned edge'&&Math.abs(mid.x+100)<1e-8&&mid.y===100&&mid.angle===0,'Ruler aligns by its measuring edge even with zero outside the segment');
      const short=M.labEmpty(true);short.points=[[140,100],[170,100]];short.segments=[[0,1]];
      const shortAligned=M.utensilAlignment(short,{kind:'ruler',x:100,y:106,angle:0,size:400},'move',1);
      assert(shortAligned?.kind==='Aligned edge'&&Math.abs(shortAligned.y-100)<1e-8&&shortAligned.angle===0,'Ruler aligns to short segment between its usual anchor samples');
      assert(M.utensilAlignment(short,{kind:'ruler',x:100,y:106,angle:0,size:400},'move',4)===null,'Continuous overlap still respects screen-space tolerance');
      const pair=M.labEmpty(true);pair.points=[[100,100],[280,220]];
      const pairAngle=Math.atan2(-120,180)*180/Math.PI+360;
      const rotated=M.utensilAlignment(pair,{kind:'ruler',x:102,y:102,angle:pairAngle+1,size:400},'rotate',1);
      assert(rotated?.kind==='Aligned points'&&rotated.x===100&&rotated.y===100&&Math.abs(rotated.angle-pairAngle)<1e-8,'Ruler rotates precisely through two named points without a segment');
      assert(M.utensilAlignment(pair,{kind:'ruler',x:102,y:102,angle:pairAngle+1,size:100},'rotate',1)?.kind!=='Aligned points','Ruler does not snap to a point beyond its measuring edge');

      const tipScene=M.labEmpty(true);tipScene.points=[[500,100]];
      const tip=M.utensilAlignment(tipScene,{kind:'ruler',x:104,y:106,angle:0,size:400},'move',1);
      assert(tip.kind==='Endpoint'&&tip.x===100&&tip.y===100,'Ruler far endpoint can snap without changing length');
      const pro=M.utensilAlignment(exact,{kind:'protractor',x:105,y:105,angle:3,size:170},'move',1);
      assert(pro.kind==='Aligned vertex'&&pro.x===100&&pro.y===100&&pro.angle===0,'Protractor centre and baseline align in one gesture');
      // Exercise the common instrument-local annotation action independently
      // of the larger board's gesture fixtures.
      {
        const host=doc.createElement('div'),svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 500 400');svg.style.cssText='width:500px;height:400px';host.append(svg);doc.body.append(host);
        const model={...M.labEmpty(true),points:[[160,208],[360,208]],names:['A','B'],segments:[[0,1]]};
        let controller,allowed=true,applied=0;
        const paint=()=>{svg.replaceChildren();controller.paint(svg)};
        controller=G.instruments.movable(host,()=>svg,paint,{kinds:['ruler'],annotation:{target:(t,scale)=>allowed?M.labMeasurementTarget(model,t,scale):null,candidates:(t,scale)=>allowed?M.labRulerTargets(model,t,scale):[],apply:target=>{if(M.labApplyMeasurement(model,target))applied++;paint()}}});
        controller.add('ruler');
        const action=()=>svg.querySelector('[data-ag-utensil-action="annotate"]');
        assert(action()?.getAttribute('aria-label')==='Add length AB'&&svg.querySelectorAll('[data-ag-measurement-reference]').length===2,'Aligned instrument offers local annotation with reference preview');assert(action().textContent.includes('Add to drawing'),'Measurement saving action has a visible text label');
        action().click();assert(applied===1&&M.labDimensionText(model,0,1,false)==='5.00 cm','Local instrument button persists the measured segment');
        model.points.push([260,208]);model.names.push('C');paint();const choose=()=>svg.querySelector('[data-ag-utensil-action="choose-distance"]');assert(choose()&&!action(),'Three aligned points require explicit pair choice');choose().click();assert(action()&&svg.querySelectorAll('[data-ag-measurement-reference]').length===2,'Explicit pair choice enables Add to drawing');action().click();assert(applied===2&&M.labIndependentDimensions(model).length===1,'A ruler can annotate a distance without a segment');allowed=false;paint();assert(!action()&&!svg.querySelector('[data-ag-measurement-reference]'),'Host can disable measurement annotation and preview');
        host.remove();
      }
      // Exercise the real shared instrument pointer handlers and local mark action.
      {
        const host=doc.createElement('div'),svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 500 400');svg.style.cssText='width:500px;height:400px';host.append(svg);doc.body.append(host);
        const model={...M.labEmpty(true),points:[[190,230],[290,230],[190,130]],names:['A','B','C'],segments:[[0,1],[0,2]]};
        const original=JSON.stringify([model.points,model.segments]);let controller,applied=0;
        const paint=()=>{svg.replaceChildren();controller.paint(svg)};
        controller=G.instruments.movable(host,()=>svg,paint,{kinds:['square45'],align:(t,mode,scale)=>M.utensilAlignment(model,t,mode,scale),annotation:{target:(t,scale)=>M.labMeasurementTarget(model,t,scale),apply:t=>{if(M.labApplyMeasurement(model,t))applied++;paint()}}});
        controller.add('square45');
        const action=()=>svg.querySelector('[data-ag-utensil-action="annotate"]');
        assert(!action(),'Misaligned square has no Add mark action');
        const gesture=(node,type,p)=>{const q=new win.DOMPoint(...p).matrixTransform(svg.getScreenCTM());node.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:782,pointerType:'mouse',button:0,clientX:q.x,clientY:q.y}))};
        gesture(svg.querySelector('[data-ag-utensil]'),'pointerdown',[180,188]);gesture(svg,'pointermove',[208,208]);gesture(svg,'pointerup',[208,208]);
        assert(action()?.getAttribute('aria-label')==='Add 90° mark'&&svg.querySelectorAll('[data-ag-measurement-reference]').length===3,'Dragging square into aligned position exposes verified right angle');
        action().click();
        assert(applied===1&&model.angleNotation[0].kind==='right'&&JSON.stringify([model.points,model.segments])===original,'Local set square action creates only right angle annotation');
        host.remove();
      }
      // Instrument annotations resolve named, visible geometric references.
      const measured={...M.labEmpty(true),points:[[100,100],[500,100],[240,100]],names:['A','B','C'],segments:[[0,1]]};
      const rulerPose={kind:'ruler',x:80,y:100,angle:0,size:480};
      const target=M.labRulerTargets(measured,rulerPose,1).find(t=>t.names.join('')==='AB');assert(!M.labMeasurementTarget(measured,rulerPose,1),'Multiple aligned points require explicit selection');
      assert(target?.kind==='length'&&target.names.join('')==='AB','Ruler resolves actual covered segment rather than ruler size');
      assert(M.labApplyMeasurement(measured,target)&&M.labDimensionText(measured,0,1,false)==='10.00 cm','Instrument adds persistent exact length independent of automatic measurements');
      measured.points[1]=[460,100];assert(M.labDimensionText(measured,0,1,false)==='9.00 cm','Pinned measured dimension follows geometry');
      assert(!M.labMeasurementTarget(measured,{...rulerPose,y:110},1)&&!M.labMeasurementTarget(measured,{...rulerPose,size:100},1),'Misaligned or too-short ruler cannot annotate');
      measured.segments.push([0,2]);assert(!M.labMeasurementTarget(measured,rulerPose,1),'Ambiguous overlapping measured segments are not guessed');
      measured.segmentStyles={'A:C':true};measured.showConstruction=false;assert(M.labRulerTargets(measured,rulerPose,1).length===3,'Visible named points remain measurable independently of hidden edges');
      const theta=34.27*Math.PI/180,angleScene={...M.labEmpty(true),points:[[100,100],[300,100],[100+200*Math.cos(theta),100-200*Math.sin(theta)]],names:['A','B','C'],segments:[[0,1],[0,2]]};
      const anglePose={kind:'protractor',x:100,y:100,angle:0,reading:34.3,hand:1,size:170};
      const at=M.labMeasurementTarget(angleScene,anglePose,1);
      assert(at?.names.join('')==='BAC'&&M.labApplyMeasurement(angleScene,at),'Protractor matches actual vertex and named arms');
      const values=[];M.labNotation(angleScene,()=>{},(_,v)=>values.push(v));assert(values.join('')==='34.27°','Persistent angle uses exact geometry and display precision');
      {
        const o=[400,340],at=a=>[o[0]+240*Math.cos(a*Math.PI/180),o[1]-240*Math.sin(a*Math.PI/180)],s={...M.labEmpty(true),points:[o,at(0),at(44.55),at(89.1)],names:['O','A','Z','B'],segments:[[0,1],[0,2],[0,3]],measurementPrecision:2};
        s.angleNotation=[['A','O','B'],['A','O','Z'],['Z','O','B']].map(names=>({names,kind:'angle1',labelMode:'measured'}));
        const original=JSON.stringify(s),bounds=[0,0,800,680],plan=M.labAnnotationPlan(s,bounds),labels=plan.labels.map(([p,v])=>M.labelBox(p,0,v,13));
        assert(plan.labels.map(a=>a[1]).join(',')==='89.10°,44.55°,44.55°','Bisector annotation plan preserves all three measured values');
        assert(labels.every((box,i)=>labels.slice(i+1).every(other=>!M.boxesOverlap(box,other))),'Nested bisector labels reserve distinct positions');
        const dim=M.dimensionPlacement(o,s.points[2],'6.00 cm',{occupied:plan.boxes,lines:s.segments.map(e=>e.map(i=>s.points[i])),bounds});
        assert(dim&&labels.every(b=>!M.boxesOverlap(b,dim.box)),'Length label avoids reserved angle labels');
        assert(JSON.stringify(s)===original,'Annotation layout never mutates construction');
        assert(JSON.stringify(M.labAnnotationPlan(s,bounds).labels)===JSON.stringify(plan.labels),'Annotation plan is deterministic');
        s.angleNotation[1].labelOffset=[120,75];const moved=M.labAnnotationPlan(s,bounds);assert(moved.labels[1][0].join(',')==='520,415','Manual label location is preserved');
        s.rays=[{i:0,angle:110,relativeTo:'A',relativeAngle:110,mark:{base:'A',hand:1}}];
        const mixed=M.labAnnotationPlan(s,bounds);assert(mixed.automatic.length===1&&/ A 75 75 /.test(mixed.automatic[0][0]),'Automatic construction arc reserves a separate radius from explicit marks');
      }
      assert(!M.labMeasurementTarget(angleScene,{...anglePose,reading:40},1),'Unaligned measuring arm cannot annotate');
      angleScene.angleNotation[0].labelMode='custom';angleScene.angleNotation[0].label='x';M.labApplyMeasurement(angleScene,at);assert(angleScene.angleNotation.length===1&&angleScene.angleNotation[0].labelMode==='measured','Reapplying measurement edits existing annotation rather than duplicating');
      angleScene.segments=[[0,1]];angleScene.rays=[{i:0,angle:34.27,relativeTo:'C',relativeAngle:0,construction:false}];assert(M.labMeasurementTarget(angleScene,anglePose,1)?.names.join('')==='BAC','Referenced ray can serve as measured angle arm');
      // Named intersection E is internal to both rays, not their origin.
      const crossing={...M.labEmpty(true),points:[[0,200],[200,200],[400,200],[100,300],[300,100]],names:['A','E','D','B','C'],segments:[],rays:[{i:0,angle:0,construction:true},{i:3,angle:45,construction:true}],showConstruction:true};
      const crossPose={kind:'protractor',x:200,y:200,angle:0,reading:45,hand:1,size:170};
      const crossTarget=M.labMeasurementTarget(crossing,crossPose,2);
      assert(crossTarget?.names.join('')==='DEC','Intersection on two rays can be annotated without new geometry');
      assert(M.labApplyMeasurement(crossing,crossTarget)&&crossing.points.length===5,'Intersection annotation persists without artificial points');
      crossing.showConstruction=false;assert(!M.labMeasurementTarget(crossing,crossPose,2),'Hidden intersecting rays cannot create annotations');
      crossing.showConstruction=true;crossing.points.push([500,200]);crossing.names.push('F');assert(M.labMeasurementTarget(crossing,crossPose,2)?.names.join('')==='DEC','Collinear named points on one arm use nearest reference');
      assert(!M.labApplyMeasurement(angleScene,at),'Stale measurement cannot be reapplied after its source segment is replaced');
      const square=M.utensilAlignment(exact,{kind:'square45',x:100,y:106,angle:92,size:200},'move',1);
      assert(square.kind==='Aligned vertex'&&square.angle===90,'Set square can align perpendicular leg to existing edge');
      // Real local control and drag path for a reference comparison.
      {
        const host=doc.createElement('div'),svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 500 400');svg.style.cssText='width:500px;height:400px';host.append(svg);doc.body.append(host);
        const model={...M.labEmpty(true),points:[[160,208],[260,208],[160,300],[260,300]],names:['A','B','C','D'],segments:[[0,1],[2,3]]};
        let controller;const paint=()=>{svg.replaceChildren();controller.paint(svg)};
        controller=G.instruments.movable(host,()=>svg,paint,{kinds:['square45'],align:(t,mode,scale)=>M.utensilAlignment(model,t,mode,scale),annotation:{target:(t,scale)=>M.labMeasurementTarget(model,t,scale),squareComparison:(t,scale)=>M.labSquareComparison(model,t,scale),apply:t=>{assert(M.labApplyMeasurement(model,t),'Local parallel action applies verified annotation');paint()}}});
        controller.add('square45');
        const reference=()=>svg.querySelector('[data-ag-utensil-action="square-reference"]');
        assert(reference()?.getAttribute('aria-label')==='Set reference','Aligned square exposes local reference action');
        reference().click();assert(svg.querySelector('[data-ag-square-reference="locked"]'),'Locked reference is highlighted');
        const gesture=(node,type,p)=>{const q=new win.DOMPoint(...p).matrixTransform(svg.getScreenCTM());node.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:783,pointerType:'mouse',button:0,clientX:q.x,clientY:q.y}))};
        const slide=()=>svg.querySelector('[data-ag-utensil-action="square-slide"]'),utensil=()=>svg.querySelector('[data-ag-utensil]');
        assert(slide()?.getAttribute('aria-label')==='Slide: free','Default movement remains free');
        slide().click();assert(svg.querySelector('[data-ag-square-slide-guide="along"]'),'Along-base mode exposes guide');
        gesture(utensil(),'pointerdown',[180,188]);gesture(svg,'pointermove',[200,210]);gesture(svg,'pointerup',[200,210]);
        let matrix=utensil().transform.baseVal.getItem(0).matrix;assert(Math.abs(matrix.e-180)<1e-6&&Math.abs(matrix.f-208)<1e-6,'Along-base slide ignores normal displacement');
        slide().click();assert(svg.querySelector('[data-ag-square-slide-guide="across"]'),'Across-base mode exposes guide');
        gesture(utensil(),'pointerdown',[200,188]);gesture(svg,'pointermove',[230,276]);gesture(svg,'pointerup',[230,276]);
        matrix=utensil().transform.baseVal.getItem(0).matrix;assert(Math.abs(matrix.e-180)<1e-6&&Math.abs(matrix.f-300)<1e-6&&Number(utensil().dataset.agUtensilAngle)===0&&Number(utensil().dataset.agUtensilSize)===200,'Across slide snaps along its axis without rotating or resizing');
        assert(svg.querySelector('[data-ag-square-reference="candidate"]')&&svg.querySelector('[data-ag-local-instrument]').textContent.includes('Parallel'),'Dragging to a second segment reports parallel geometry');
        assert(!model.lineMarks||!Object.keys(model.lineMarks).length,'Comparison itself is read-only');
        const mark=()=>svg.querySelector('[data-ag-utensil-action="square-parallel"]');assert(mark(),'Verified comparison exposes explicit parallel arrows');mark().click();
        assert(M.labLineMarks(model,model.segments[0]).parallel===1&&M.labLineMarks(model,model.segments[1]).parallel===1&&!mark(),'Both segments receive the same arrow group; no duplicate action');
        reference().click();assert(!svg.querySelector('[data-ag-square-reference="locked"]'),'Local clear removes saved reference');
        slide().click();assert(!svg.querySelector('[data-ag-square-slide-guide]')&&slide().getAttribute('aria-label')==='Slide: free','Free mode removes guide');
        host.remove();
      }
      // Reference comparison uses actual segment geometry, not the set square's pose.
      {
        const model={...M.labEmpty(true),points:[[100,100],[200,100],[100,220],[200,220],[330,100],[330,200]],names:['A','B','C','D','E','F'],segments:[[0,1],[2,3],[4,5]]};
        const pose={kind:'square45',x:80,y:100,angle:0,size:200};
        for(const kind of ['square45','square30']){
          const ref=M.labSquareComparison(model,{...pose,kind},1).candidate;assert(ref?.key==='A:B','Square base identifies visible reference');
          const locked={...pose,kind,squareReference:ref.key},parallel={...locked,y:220};
          const before=JSON.stringify(model);
          let result=M.labSquareComparison(model,parallel,1);
          assert(result.relation==='Parallel'&&result.angle<1e-8&&result.candidate.key==='C:D','Set square compares separate parallel segments');
          result=M.labSquareComparison(model,{...locked,x:330,y:220,angle:90},1);
          assert(result.relation==='Perpendicular'&&Math.abs(result.angle-90)<1e-8,'Set square compares separate perpendicular segments');
          assert(JSON.stringify(model)===before,'Reference comparison never modifies geometry or markings');
          model.points[3]=[200,220.2];result=M.labSquareComparison(model,parallel,1);
          assert(result.relation==='Neither'&&result.angle>.01,'Visually aligned but nearly parallel segments are not verified');
          model.points[3]=[200,220];
          model.segmentStyles={'A:B':true};model.showConstruction=false;
          assert(M.labSquareComparison(model,parallel,1).missing,'Hidden reference cannot certify geometry');
          model.showConstruction=true;model.segmentStyles={};
          assert(!M.labSquareComparison(model,locked,1).candidate,'A reference cannot compare with itself');
          model.segments.push([2,3]);assert(!M.labSquareComparison(model,parallel,1).candidate,'Ambiguous targets cannot certify geometry');model.segments.pop();
          model.segments.shift();assert(M.labSquareComparison(model,parallel,1).missing,'Deleted reference cannot certify geometry');model.segments.unshift([0,1]);
        }
      }
      // Parallel symbols must not merge or overwrite unrelated notation groups.
      {
        const model={...M.labEmpty(true),points:[[0,0],[100,0],[0,50],[100,50],[0,100],[100,100],[200,0],[200,100],[250,0],[250,100]],names:['A','B','C','D','E','F','G','H','I','J'],segments:[[0,1],[2,3],[4,5],[6,7],[8,9]]};
        const [ab,cd,ef,gh,ij]=model.segments,keys=['A:B','C:D'];
        const plan=()=>M.labParallelMarkPlan(model,keys),apply=p=>M.labApplyMeasurement(model,{kind:'parallel',keys,group:p.group});
        M.labSetLineMark(model,ab,'equal',2);M.labSetLineMark(model,cd,'symmetry',true);M.labSetLineMark(model,gh,'parallel',1);M.labSetLineMark(model,ij,'parallel',1);
        const geometry=JSON.stringify([model.points,model.segments]);let p=plan();assert(p.group===2,'An unused group is allocated instead of joining unrelated arrows');
        model.points[3]=[100,50.001];assert(!plan().group&&!apply(p),'Near-parallel and stale targets cannot create permanent arrows');model.points[3]=[100,50];
        assert(apply(p)&&M.labLineMarks(model,ab).parallel===2&&M.labLineMarks(model,cd).parallel===2,'Both verified segments get matching arrows');
        assert(M.labLineMarks(model,ab).equal===2&&M.labLineMarks(model,cd).symmetry&&M.labLineMarks(model,gh).parallel===1&&JSON.stringify([model.points,model.segments])===geometry,'Geometry and independent markings are preserved');
        assert(!plan().group&&plan().reason==='Already marked','Repeated annotation is a no-op');
        M.labSetLineMark(model,cd,'parallel',0);assert(plan().group===2,'Existing compatible group can be extended');
        M.labSetLineMark(model,ef,'parallel',2);model.points[5]=[100,105];assert(!plan().group&&plan().reason==='Existing arrow group conflicts','Inconsistent existing group cannot be extended');model.points[5]=[100,100];
        M.labSetLineMark(model,cd,'parallel',3);assert(!plan().group&&plan().reason==='Different existing arrow groups','Conflicting existing groups are never merged');
        M.labSetLineMark(model,ab,'parallel',0);M.labSetLineMark(model,cd,'parallel',0);M.labSetLineMark(model,ij,'parallel',3);assert(!plan().group&&plan().reason==='All three arrow groups in use','Exhausted notation groups cannot be reassigned');
        M.labSetLineMark(model,ij,'parallel',0);p=plan();model.segments.splice(1,1);assert(!apply(p),'Deleted segment invalidates pending parallel mark');
      }
      // Guided sliding is an exact rigid translation, even on a rotated baseline.
      {
        for(const kind of ['square45','square30'])for(const mode of ['along','across']){
          const t={kind,x:100,y:200,angle:37.25,size:200,snap:true,slideMode:mode},p=[120,180],end=[153,231],a=(t.angle+(mode==='across'?90:0))*Math.PI/180,u=[Math.cos(a),-Math.sin(a)],k=33*u[0]+51*u[1],d=G.instruments.beginGesture(t,p,null,1);
          G.instruments.moveGesture(d,end,1,{align:(pose,gesture)=>{assert(gesture==='slide','Guided motion never invokes unconstrained snap');return null}});
          assert(Math.hypot(t.x-100-k*u[0],t.y-200-k*u[1])<1e-7&&t.angle===37.25&&t.size===200,'Rotated guided movement preserves angle and size');
          G.instruments.finishGesture(d,false);assert(t.x===100&&t.y===200,'Cancelled slide restores its original pose');
        }
        const model={...M.labEmpty(true),points:[[0,100],[100,100],[0,200],[100,200]],names:['A','B','C','D'],segments:[[0,1],[2,3]]},t={kind:'square45',x:0,y:196,angle:0,size:200,slideMode:'across'};
        assert(M.labSquareSlideSnap(model,t,2)?.y===200,'Across slide snaps to exact parallel supporting line');
        assert(!M.labSquareSlideSnap(model,t,4),'Magnetic distance scales with zoom');
        assert(!M.labSquareSlideSnap(model,{...t,slideMode:'along'},1),'Along-base slide cannot snap sideways');
        model.points[3]=[100,200.01];assert(!M.labSquareSlideSnap(model,t,1),'Guided snap cannot rotate to a nearly parallel segment');
      }
      // Independent physical corner fixtures, including the acute corners away from the origin.
      for(const [kind,angles] of [['square45',[[0,90],[135,180],[270,315]]],['square30',[[0,90],[120,180],[270,300]]]]){
        const size=200,base=[330,520],corners=[base,[base[0]+size,base[1]],[base[0],base[1]-size*(kind==='square30'?Math.sqrt(3):1)]];
        for(let i=0;i<3;i++){
          const o=corners[i],end=a=>[o[0]+70*Math.cos(a*Math.PI/180),o[1]-70*Math.sin(a*Math.PI/180)],pair=angles[i],expected=pair[1]-pair[0],scene={...M.labEmpty(true),points:[o,end(pair[0]),end(pair[1])],names:['A','B','C'],segments:[[0,1],[0,2]]},pose={kind,x:base[0],y:base[1],angle:0,size};
          const target=M.labMeasurementTarget(scene,pose,1);
          assert(target&&Math.abs(target.squareAngle-expected)<1e-7,'Set square identifies correct physical corner: '+kind+' '+expected);
          const before=JSON.stringify([scene.points,scene.segments]);assert(M.labApplyMeasurement(scene,target)&&JSON.stringify([scene.points,scene.segments])===before,'Verified set square annotation preserves geometry');
          assert(scene.angleNotation[0].kind===(expected===90?'right':'angle1'),'Only verified right angle receives square notation');
          const snap=M.utensilAlignment(scene,{...pose,x:pose.x+2,y:pose.y+2,angle:1},'move',1);
          assert(snap?.kind==='Aligned '+expected+'° corner'&&Math.hypot(snap.x-pose.x,snap.y-pose.y)<1e-6&&Math.abs(snap.angle)<1e-6,'Magnet aligns actual physical corner');
          if(expected===90){scene.angleNotation[0].kind='angle1';assert(M.labApplyMeasurement(scene,target)&&scene.angleNotation.length===1&&scene.angleNotation[0].kind==='right','Verified right angle upgrades an existing mark without duplication');}
          scene.points[2]=end(pair[1]-.9);assert(!M.labMeasurementTarget(scene,pose,1),'Incorrect angle cannot be certified by set square');
          const oldMarks=JSON.stringify(scene.angleNotation);assert(!M.labApplyMeasurement(scene,target)&&JSON.stringify(scene.angleNotation)===oldMarks,'Stale verified set-square target cannot mark changed geometry');
          scene.points[2]=end(pair[1]);assert(!M.labMeasurementTarget(scene,{...pose,x:pose.x+8,y:pose.y+8},1),'Displaced square cannot certify angle');
        }
      }


    }
    {
      const scene=M.labEmpty(true),o=[200,200],angle=37.42,baseline=23.17,end=a=>[o[0]+200*Math.cos(a*Math.PI/180),o[1]-200*Math.sin(a*Math.PI/180)];
      scene.points=[o,end(baseline),end(baseline+angle),end(baseline-angle)];scene.segments=[[0,1],[0,2],[0,3]];
      const t={kind:'protractor',x:o[0],y:o[1],angle:baseline,hand:1,snap:true};
      const exact=M.protractorReading(scene,t,38,1);
      assert(exact.kind==='Edge'&&Math.abs(exact.reading-angle)<1e-8&&exact.reading.toFixed(1)==='37.4','Protractor snaps to exact fractional angle relative to rotated baseline');
      const flipped=M.protractorReading(scene,{...t,hand:-1},36,1);assert(Math.abs(flipped.reading-angle)<1e-8,'Flipped protractor reads opposite half-plane accurately');
      const manual=M.protractorReading(scene,{...t,snap:false},37.46,1);assert(manual.reading===37.46&&manual.reading.toFixed(1)==='37.5'&&!manual.kind,'Manual measurement retains precision and displays tenths');
      const away=M.protractorReading(scene,{...t,x:900,y:900},37.46,1);assert(away.reading===37.46&&!away.kind,'Remote geometry cannot snap measuring arm');
      scene.rays=[{i:0,angle:baseline+83.27,construction:false}];assert(Math.abs(M.protractorReading(scene,t,83,1).reading-83.27)<1e-8,'Exact ray direction is preserved for measurement');
      {
      // A direction match alone is insufficient: the measuring arm must
      // share the actual ray's line, even when the centre is slightly offset.
      const I=G.instruments,theta=56.927*Math.PI/180,u=[Math.cos(theta),-Math.sin(theta)],ray={a:[200,200],b:[200+100*u[0],200+100*u[1]],ray:true},visible={points:[[200,200]],lines:[ray]},pose={kind:'protractor',x:202,y:200,angle:0,hand:1,size:170,reading:45,snap:true};
      const aligned=I.readAngle(visible,pose,56.9,4);
      assert(aligned.kind==='Edge'&&Math.abs(aligned.reading-56.927)<1e-8&&Math.hypot(aligned.x-200,aligned.y-200)<1e-8,'Magnified offset centre corrects along baseline to exact ray intersection');
      const pos=a=>[202+116*Math.cos(a*Math.PI/180),200-116*Math.sin(a*Math.PI/180)];
      const drag=I.beginGesture(pose,pos(45),'measure',81);
      I.moveGesture(drag,pos(56.9),4,{read:(t,a,scale)=>I.readAngle(visible,t,a,scale)});
      assert(Math.abs(pose.reading-56.927)<1e-8&&pose.x===aligned.x&&pose.y===aligned.y,'Measuring arm aligns exactly during drag, not only at release');
      I.finishGesture(drag,true);
      const end=[pose.x+pose.size*Math.cos(pose.reading*Math.PI/180),pose.y-pose.size*Math.sin(pose.reading*Math.PI/180)];
      assert(Math.abs(u[0]*(end[1]-200)-u[1]*(end[0]-200))<1e-8&&pose.reading.toFixed(1)==='56.9','Committed arm is collinear with ray; only displayed number is rounded');
      const remote=I.readAngle(visible,{...pose,x:207},56.9,4);assert(!remote.kind,'Centre shift outside screen tolerance is not silently applied');
      const parallel=I.readAngle({points:[],lines:[{a:[100,201],b:[300,201],ray:true}]},pose,0,4);assert(!parallel.kind,'Parallel displaced ray is not falsely marked aligned');
      const behind=I.readAngle({points:[],lines:[{a:[300,200],b:[400,200],ray:true}]},pose,0,1);assert(!behind.kind,'Ray cannot snap through its invisible backward extension');
      const manualDrag=I.beginGesture({...pose,snap:false},pos(45),'measure',82);
      I.moveGesture(manualDrag,[200+116*Math.cos(58.23*Math.PI/180),200-116*Math.sin(58.23*Math.PI/180)],4,{read:(t,a,scale)=>I.readAngle(visible,t,a,scale)});
      assert(Math.abs(manualDrag.t.reading-58.23)<1e-9&&manualDrag.t.reading.toFixed(1)==='58.2'&&!manualDrag.candidate,'Turning magnet off retains full precision and rounds only display');

      }
    }
    // Every guided corner is a rigid orientation of the same physical triangle.
    for(const kind of ['square45','square30']){
      const sides=(corner,hand)=>{const o=[123,217],{v,w}=M.squareGeometry(o,37,kind,corner,hand);return [[o,v],[o,w],[v,w]].map(([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1])).sort((a,b)=>a-b)};
      const original=sides(0,1);for(const corner of [0,1,2])for(const hand of [-1,1])assert(sides(corner,hand).every((v,i)=>Math.abs(v-original[i])<1e-6),'Changing set square corner or mirroring preserves all three physical side lengths');
    }
    const verifyInstruments=label=>{
      const tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),reset=()=>doc.querySelector('[aria-label="Reset construction"]').click();
      const c=[200,200],edge=[320,200],other=[500,200];
      tool('compass').click();tap(c);previewPointer('pointermove',edge);
      assert(work.textContent.includes('r = '+(3).toFixed(Number(doc.querySelector('[data-ag-option="precision"]').value))+' cm')&&!work.querySelector('[data-geometry-instrument="ruler"]'),'Compass preview uses exact radius without a ruler: '+label);
      tap(edge);assert(tool('compass-opening').getAttribute('aria-pressed')==='true','First circle retains exact opening: '+label);previewPointer('pointerdown',[other[0]-8,other[1]+5]);previewPointer('pointermove',other);assert(cap().demo.labDrawing.circles.length===1,'Retained compass can be refined before release: '+label);previewPointer('pointerup',other);
      const circles=cap().demo.labDrawing.circles;
      assert(circles.length===2&&circles.every(q=>Math.abs(q.r-120)<.001),'Compass preserves transferred 3 cm radius: '+label);
      const paper=P.createDocument();paper.addCurrent(id,cap());const printed=P.renderItem(paper.list()[0],false);
      assert([...printed.querySelectorAll('circle')].filter(q=>Math.abs(Number(q.getAttribute('r'))-120)<.001).length===2,'Both exact-radius circles survive publishing: '+label);
      // Explicitly change, then pick up an existing radius and an existing point span without adding marks.
      tool('compass-opening').click();assert(tool('compass-opening').getAttribute('aria-pressed')==='false','Change opening unlocks compass');tap([350,450]);tap([420.48,450]);let d=cap().demo.labDrawing;assert(d.circles.length===3&&Math.abs(d.circles[2].r-70.48)<1e-6&&tool('compass-opening').getAttribute('aria-pressed')==='true','Deliberately different fractional radius remains unrounded and is retained');
      const precision=doc.querySelector('[data-ag-option="precision"]'),oldPrecision=precision.value;precision.value='2';precision.dispatchEvent(new win.Event('change',{bubbles:true}));assert(tool('compass-opening').title.includes('1.76 cm')&&cap().demo.labDrawing.circles[2].r===d.circles[2].r,'Two-decimal display does not alter actual compass opening');precision.value=oldPrecision;precision.dispatchEvent(new win.Event('change',{bubbles:true}));d=cap().demo.labDrawing;
      const prior=JSON.stringify(d);previewPointer('pointerdown',[650,400]);previewPointer('pointermove',[655,405]);previewPointer('pointercancel',[655,405]);assert(JSON.stringify(cap().demo.labDrawing)===prior,'Cancelled retained compass gesture creates no geometry');
      const {compassOpening:previousOpening,...beforeInk}=d;tool('compass-pickup').click();tap([200,80]);const {compassOpening:pickedOpening,...afterInk}=cap().demo.labDrawing;assert(JSON.stringify(afterInk)===JSON.stringify(beforeInk)&&pickedOpening?.radius===d.circles[0].r&&pickedOpening.retained===true&&tool('compass-opening').getAttribute('aria-pressed')==='true','Picking up existing circle changes only the saved compass setting, not ink');tap([650,400]);d=cap().demo.labDrawing;assert(d.circles.length===4&&d.circles[3].r===d.circles[0].r,'Picked-up circle transfers exact original radius');
      tool('compass-pickup').click();tap(c);tap(other);tap([150,450]);d=cap().demo.labDrawing;assert(d.circles.length===5&&d.circles[4].r===Math.hypot(d.points[d.circles[0].i][0]-d.points[d.circles[1].i][0],d.points[d.circles[0].i][1]-d.points[d.circles[1].i][1]),'Exact marked point span transfers without rounding');
      reset();tool('protractor').click();
      const origin=[300,300],base=M.polar(...origin,160,30),aim=M.polar(...origin,180,67);
      tap(origin);tap(base);assert(work.querySelector('[data-geometry-instrument="protractor"]'),'Protractor aligns to a rotated baseline: '+label);assert(work.querySelector('[data-ag-local-instrument] [data-ag-guided-action="mirror"]'),'Guided instrument mirror control appears on canvas');
      tap(aim);const drawing=cap().demo.labDrawing,ray=drawing.rays[0];
      assert(drawing.rays.length===1&&Math.abs(ray.relativeAngle-37)<.001&&Math.abs(M.labRayAngle(drawing,ray)-67)<.001,'Rotated baseline yields exact 37 degree relative angle: '+label);
      assert(work.querySelector('[data-ag-angle-value]')?.textContent===M.labAngleText(cap().demo.labDrawing,37),'Rendered angle annotation agrees with geometry: '+label);
      reset();
      // Reuse a drawn ray without creating a second point or phantom segment.
      tool('ray').click();tap(origin);tap(base);const existing=cap().demo.labDrawing;tool('protractor').click();tap(origin);tap(M.polar(...origin,120,30));tap(aim);const derived=cap().demo.labDrawing,linked=derived.rays.at(-1);
      assert(derived.rays.length===2&&derived.points.length===existing.points.length&&derived.segments.length===existing.segments.length&&linked.referenceArm?.id===existing.rays[0].angleId,'Construction references existing ray without duplicate baseline: '+label);
      assert(Math.abs(M.labRayAngle(derived,linked)-67)<.001&&Math.abs(linked.relativeAngle-37)<.001&&work.querySelector('[data-ag-angle-value]')?.textContent===M.labAngleText(cap().demo.labDrawing,37),'Referenced instrument construction preserves exact angle and label: '+label);
      const moved=JSON.parse(JSON.stringify(derived));moved.points[1]=M.polar(...origin,160,50);assert(Math.abs(M.labRayAngle(moved,moved.rays[1])-87)<.001,'Relative construction follows its reference direction in model');
      const hidden={...M.labEmpty(true),points:[[100,100],[200,100]],names:['A','B'],rays:[{i:0,angle:0,construction:true}],showConstruction:false};assert(!M.labSnap(hidden,[150,102],5).kind,'Hidden construction rays cannot attract magnetic snaps');
      // Erasing the reference preserves the remaining ray and removes its now-invalid angle marking.
      tool('erase').click();tap(M.polar(...origin,240,30));const detached=cap().demo.labDrawing;
      assert(detached.rays.length===1&&!detached.rays[0].referenceArm&&Math.abs(M.labRayAngle(detached,detached.rays[0])-67)<.001&&!work.querySelector('[data-ag-angle-value]'),'Erase reference detaches remaining ray without changing its direction: '+label);
      tool('undo').click();const restored=cap().demo.labDrawing;assert(restored.rays.length===2&&restored.rays[1].referenceArm?.id===existing.rays[0].angleId,'Undo restores reference and geometry: '+label);
      reset();tool('protractor').click();tap(origin);const datumX=work.querySelector('[data-ag-guided-action="datum-x"]');assert(datumX,'Guided instrument exposes explicit datum reference locally: '+label);datumX.dispatchEvent(new win.MouseEvent('click',{bubbles:true}));tap(aim);const absolute=cap().demo.labDrawing;assert(absolute.points.length===1&&absolute.segments.length===0&&absolute.rays.length===1&&M.labRayDefinition(absolute,absolute.rays[0]).kind==='absolute-angle'&&Math.abs(M.labRayAngle(absolute,absolute.rays[0])-67)<.001,'Datum reference makes absolute ray without phantom baseline: '+label);
      reset();assert(cap().demo.labDrawing.points.length===0,'Instrument verification leaves empty sheet: '+label);
    };
    checkRuler();
    {
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},geometry=()=>{const d=cap().demo.labDrawing;return JSON.stringify([d.points,d.names,d.segments,d.rays,d.circles])},empty=geometry();
      if(tool('segment').getAttribute('aria-pressed')!=='true')tool('segment').click();
      tap([100,100]);assert(geometry()===empty&&!tool('undo').disabled,'First endpoint is provisional, Undo remains available');
      const paper=P.createDocument();paper.addCurrent(id,cap());assert(!P.renderItem(paper.list()[0],false).querySelector('[data-ag-point-label]'),'Provisional endpoint never enters publication');
      work.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));assert(geometry()===empty&&tool('select').getAttribute('aria-pressed')==='true','Escape cancels draft and exits tool');
      tool('line').click();tap([100,100]);tool('cancel-tool').click();assert(geometry()===empty&&tool('select').getAttribute('aria-pressed')==='true','Touch Cancel exits without orphan points');
      tool('segment').click();tap([100,100]);tap([300,100]);const completed=geometry();assert(cap().demo.labDrawing.points.length===2&&cap().demo.labDrawing.segments.length===1,'Completed segment commits both endpoints');
      tap([400,300]);tool('undo').click();assert(geometry()===completed,'Undo cancels pending second segment before touching committed history');
      tool('undo').click();assert(geometry()===empty,'One Undo removes segment and both new points');
      tool('redo').click();assert(geometry()===completed,'Redo restores segment and stable point names');
      tool('segment').click();tap([100,100]);tap([300,100]);assert(geometry()===completed,'Duplicate segment adds no geometry');tool('undo').click();assert(geometry()===empty,'Duplicate segment adds no history entry');
      tool('redo').click();tool('segment').click();tap([100,100]);tap([450,250]);assert(cap().demo.labDrawing.points.length===3,'Reused endpoint remains shared');tool('undo').click();assert(geometry()===completed,'Undo preserves previously committed endpoints');
      tool('undo').click();assert(geometry()===empty,'Fixture returns to empty board');
      if(tool('segment').getAttribute('aria-pressed')!=='true')tool('segment').click();tap([100,100]);tool('segment').click();assert(geometry()===empty&&tool('select').getAttribute('aria-pressed')==='true','Tapping active tool again exits');
      tool('ray').click();tap([100,100]);tool('compass').click();assert(geometry()===empty,'Switching tools cancels provisional endpoint');
      tap([100,100]);previewPointer('pointercancel',[100,100]);assert(geometry()===empty,'Pointer cancellation discards provisional centre');tool('cancel-tool').click();
      tool('point').click();tap([100,100]);assert(tool('redo').disabled,'New committed action clears redo history');tool('undo').click();tool('cancel-tool').click();assert(geometry()===empty,'Standalone point remains its own undoable action');
      const pointer=(type,p,id)=>{const v=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:id,button:0,clientX:v.x,clientY:v.y}))};
      tool('segment').click();tap([100,100]);pointer('pointerdown',[300,100],101);pointer('pointerdown',[450,250],102);pointer('pointermove',[450,250],102);pointer('pointercancel',[450,250],102);pointer('pointerup',[300,100],101);
      assert(cap().demo.labDrawing.segments.length===1&&cap().demo.labDrawing.points.length===2&&Math.hypot(...cap().demo.labDrawing.points[1].map((v,i)=>v-[300,100][i]))<1e-6,'Second pointer cannot replace or cancel active endpoint');
      tool('cancel-tool').click();const movement=doc.querySelector('[data-ag-option="movement"]');if(!movement.checked)movement.click();
      const original=geometry();pointer('pointerdown',[100,100],103);pointer('pointermove',[150,160],103);assert(geometry()!==original,'Point drag updates geometry while moving');
      pointer('pointerdown',[300,100],104);pointer('pointerup',[300,100],104);pointer('pointercancel',[150,160],103);assert(geometry()===original,'Cancelled point drag restores original geometry despite second pointer');
      pointer('pointerdown',[100,100],105);pointer('pointerup',[150,160],105);assert(Math.hypot(...cap().demo.labDrawing.points[0].map((v,i)=>v-[150,160][i]))<1e-6,'Release-only movement commits final point location');
      tool('undo').click();assert(geometry()===original,'Completed point gesture is one undoable action');tool('redo').click();assert(geometry()!==original,'Redo restores entire completed movement');
      tool('undo').click();tool('undo').click();assert(geometry()===empty,'Cancelled gesture did not leave an undo entry');
      tool('redo').click();assert(geometry()===original,'Redo restores original segment after previous undo');
      pointer('pointerdown',[100,100],106);pointer('pointermove',[170,180],106);tool('undo').click();assert(geometry()===original,'Undo during drag cancels gesture before committed history');
      pointer('pointerup',[170,180],106);assert(geometry()===original,'Release after Undo cancellation cannot change geometry');
      pointer('pointerdown',[100,100],107);pointer('pointermove',[170,180],107);movement.click();assert(geometry()===original&&!movement.checked,'Disabling point movement cancels drag before changing mode');
      pointer('pointerup',[170,180],107);assert(geometry()===original,'Release after disabling movement is harmless');
      movement.click();
      tool('measuring-tools').click();doc.querySelector('[data-ag-utensil-add="ruler"]').click();
      const ruler=()=>work.querySelector('[data-ag-utensil-kind="ruler"]'),pose=()=>ruler().getAttribute('transform'),initialPose=pose();
      const matrix=ruler().transform.baseVal.consolidate().matrix,p=[matrix.e+10,matrix.f],q=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM()),start=[matrix.e+matrix.a*40,matrix.f+matrix.b*40],end=[matrix.e+matrix.a*140,matrix.f+matrix.b*140];
      tool('physical-pencil').click();pointer('pointerdown',start,108);pointer('pointermove',end,108);
      ruler().dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',pointerId:109,button:0,clientX:q.x,clientY:q.y}));
      pointer('pointermove',[p[0]+45,p[1]+20],109);pointer('pointerup',[p[0]+45,p[1]+20],109);
      assert(pose()===initialPose,'Second pointer cannot start utensil movement during endpoint placement');pointer('pointerup',end,108);
      assert(cap().demo.labDrawing.segments.length===2,'Original drawing pointer retains ownership');
      tool('cancel-tool').click();tool('undo').click();tool('undo').click();assert(geometry()===empty,'Fixture returns to empty geometry after conflict test');
      // Hide and remove the temporary ruler so subsequent instrument fixtures start clean.
      const r=ruler(),rp=r.transform.baseVal.consolidate().matrix,screen=new win.DOMPoint(rp.e+10,rp.f).matrixTransform(work.getScreenCTM());
      r.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',pointerId:110,button:0,clientX:screen.x,clientY:screen.y}));pointer('pointerup',[rp.e+10,rp.f],110);
      const remove=work.querySelector('[data-ag-utensil-action="remove"]');if(remove)remove.dispatchEvent(new win.MouseEvent('click',{bubbles:true}));
      if(tool('measuring-tools').getAttribute('aria-expanded')==='true')tool('measuring-tools').click();

      if(movement.checked)movement.click();

    }
    // Construction marks and manually chosen protractor increments use the same precision.
    {
      const base=23.173456,angle=37.426781,origin=[200,200],end=a=>[origin[0]+200*Math.cos(a*Math.PI/180),origin[1]-200*Math.sin(a*Math.PI/180)];
      const scene={...M.labEmpty(true),points:[origin,end(base)],names:['A','B'],segments:[[0,1]],rays:[{i:0,angle:base+angle,relativeTo:'B',relativeAngle:angle,mark:{base:'B',hand:1}}]};
      const ink=JSON.stringify([scene.points,scene.rays,scene.segments]),labels=()=>{const v=[];M.labAngleGraphics(scene,(_,p,text)=>v.push(text));return v.join(',')};
      assert(labels()==='37.43°','Unspecified display precision defaults to hundredths');scene.measurementPrecision=1;assert(labels()==='37.4°','Explicit legacy tenth-degree precision remains available');
      assert(Math.abs(M.labProtractorDirection(scene,base,angle,1,true)-base-angle)<1e-9,'Free construction retains exact angle at tenth-degree display precision');
      scene.measurementPrecision=2;
      assert(labels()==='37.43°'&&Math.abs(M.labProtractorDirection(scene,base,angle,1,true)-base-angle)<1e-9,'Hundredth-degree display leaves construction angle unrounded');
      assert(Math.abs(M.labProtractorDirection(scene,base,angle,-1,true)-((base-angle+360)%360))<1e-9,'Mirrored protractor preserves unrounded angle');
      assert(Math.abs(M.labProtractorDirection(scene,base,angle,1,false)-base-37)<1e-9,'Guided whole-degree challenge keeps original increment');
      for(const step of [0,.01,.1,1])for(const hand of [1,-1])for(const v of [0,37.426781,89.9951,179.998,181,359]){
        const bounded=v<=180?v:v<270?180:0,expected=step?Math.min(180,Math.round(bounded/step)*step):bounded;
        assert(Math.abs(M.labProtractorDirection(scene,base,v,hand,true,step)-((base+hand*expected+360)%360))<1e-8,'Chosen angular graduations clamp correctly in either orientation');
      }
      assert(JSON.stringify([scene.points,scene.rays,scene.segments])===ink,'Changing display precision leaves existing mathematical geometry unchanged');
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},reset=()=>doc.querySelector('[aria-label="Reset construction"]').click(),precision=doc.querySelector('[data-ag-option="precision"]');
      reset();precision.value='2';precision.dispatchEvent(new win.Event('change',{bubbles:true}));tool('protractor').click();
      const o=[300,300],at=a=>[o[0]+160*Math.cos(a*Math.PI/180),o[1]-160*Math.sin(a*Math.PI/180)];
      tap(o);tap(at(30));tap(at(67.426781));
      const drawing=cap().demo.labDrawing;assert(Math.abs(drawing.rays[0].relativeAngle-37.426781)<1e-8&&work.querySelector('[data-ag-angle-value]')?.textContent==='37.43°','Actual free protractor gesture constructs a fractional angle and displays it consistently');
      const paper=P.createDocument();paper.addCurrent(id,cap());assert(P.renderItem(paper.list()[0],false).querySelector('[data-ag-angle-value]')?.textContent==='37.43°','Fractional construction label matches publication');
      precision.value='1';precision.dispatchEvent(new win.Event('change',{bubbles:true}));assert(work.querySelector('[data-ag-angle-value]')?.textContent==='37.4°'&&Math.abs(cap().demo.labDrawing.rays[0].relativeAngle-37.426781)<1e-8,'Changing display precision does not modify committed angle');
      reset();if(tool('select').getAttribute('aria-pressed')!=='true')tool('select').click();
    }
    // Construct a bisector using only the board's actual drawing and compass gestures.
    const verifyBisectors=label=>{
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},reset=()=>doc.querySelector('[aria-label="Reset construction"]').click(),model=()=>cap().demo.labDrawing;
      // Independent, unrounded mathematical oracle: production polar() rounds for graphics.
      const exactPolar=(x,y,r,a)=>[x+r*Math.cos(a*Math.PI/180),y-r*Math.sin(a*Math.PI/180)];
      const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),direction=(a,b)=>Math.atan2(a[1]-b[1],b[0]-a[0])*180/Math.PI,delta=(a,b)=>Math.abs(((a-b+540)%360)-180);
      const select=id=>{if(tool(id).getAttribute('aria-pressed')!=='true')tool(id).click()};
      for(const [start,sweep,radius] of [[18,72,100],[41,94,125],[110,60,85]]){
        reset();const B=[410,310],A=exactPolar(...B,200,start),C=exactPolar(...B,200,start+sweep);
        select('segment');tap(B);tap(A);tap(B);tap(C);
        const arms=model(),origin=arms.points[arms.segments[0][0]],armA=arms.points[arms.segments[0][1]],armC=arms.points[arms.segments[1][1]],a=direction(origin,armA),c=direction(origin,armC),actualSweep=((c-a)%360+360)%360;
        assert(arms.segments.length===2&&Math.abs(actualSweep-sweep)<2,'Pointer gestures establish the intended approximate angle');
        select('compass');tap(origin);tap(exactPolar(...origin,radius,a));
        const first=model(),r=first.circles[0].r;
        assert(Math.abs(r-radius)<Math.max(2,2/G.instruments.screenScale(work)),'First compass opening follows pointer placement');
        const G0=exactPolar(...origin,r,a),H0=exactPolar(...origin,r,c),crossings=M.labIntersections(first),near=p=>crossings.slice().sort((a,b)=>distance(a.p,p)-distance(b.p,p))[0].p;
        const g=near(G0),h=near(H0);assert(distance(g,G0)<1e-6&&distance(h,H0)<1e-6,'Initial circle cuts both actual arms at equal distance');
        assert(tool('compass-opening').getAttribute('aria-pressed')==='true','Default compass transfer retains the first opening');tap([g[0]+.7,g[1]-.6]);tap([h[0]-.6,h[1]+.7]);
        const d=model();assert(d.circles.length===3&&d.circles.every(q=>Math.abs(q.r-r)<1e-9),'Transferred compass circles preserve exact actual radius');
        assert(distance(d.points[d.circles[1].i],g)<1e-6&&distance(d.points[d.circles[2].i],h)<1e-6,'Both transferred centres snap to exact intersections');
        const expected=exactPolar(...origin,2*r*Math.cos(actualSweep*Math.PI/360),a+actualSweep/2),I=M.labIntersections(d).map(q=>q.p).sort((a,b)=>distance(a,expected)-distance(b,expected))[0];
        assert(distance(I,expected)<1e-6,'Analytic intersection lies on true bisector');
        select('segment');tap(origin);tap([I[0]+.8,I[1]-.6]);
        const final=model(),last=final.segments.at(-1),tip=final.points[last[1]],base=final.points[last[0]],half1=delta(direction(base,tip),a),half2=delta(direction(base,tip),c);
        assert(Math.abs(half1-half2)<1e-6&&Math.abs(half1-actualSweep/2)<1e-6,'Actual constructed segment bisects angle without rounding');
        const competing=JSON.parse(JSON.stringify(d));competing.points.push([I[0]+3,I[1]]);competing.names.push('nearby');const hit=M.labSnap(competing,I,10);
        assert(hit.kind==='Intersection'&&distance(hit.p,I)<1e-6,'Closer exact intersection wins over nearby unrelated point');
        const unequal=JSON.parse(JSON.stringify(d));unequal.circles[2].r*=1.05;
        const wrong=M.labIntersections(unequal).map(q=>q.p).sort((a,b)=>distance(a,I)-distance(b,I))[0];
        assert(Math.abs(delta(direction(origin,wrong),a)-delta(direction(origin,wrong),c))>.1,'Unequal compass radii produce a detectably inaccurate bisector');
      }
      reset();select('segment');
      // A classical perpendicular bisector must pass through the midpoint and be orthogonal.
      const A=exactPolar(410,310,90,203),B=exactPolar(410,310,90,23);
      tap(A);tap(B);const base=model(),edge=base.segments[0],[u,v]=edge.map(i=>base.points[i]),angle=direction(u,v),mid=[(u[0]+v[0])/2,(u[1]+v[1])/2];
      select('compass');tap(u);tap(exactPolar(...u,130,angle+90));const r=model().circles[0].r;
      assert(tool('compass-opening').getAttribute('aria-pressed')==='true','Default retained opening for perpendicular bisector');tap(v);
      const d=model();assert(d.circles.length===2&&d.circles[1].r===r,'Perpendicular bisector retains opening: '+label);
      const h=Math.sqrt(r*r-distance(u,v)**2/4),expected=[exactPolar(...mid,h,angle+90),exactPolar(...mid,h,angle-90)];
      const cross=M.labIntersections(d).map(q=>q.p),pair=expected.map(p=>cross.slice().sort((a,b)=>distance(a,p)-distance(b,p))[0]);
      assert(pair.every((p,i)=>distance(p,expected[i])<1e-6),'Both circle crossings are exact: '+label);
      select('segment');tap(pair[0]);tap(pair[1]);const done=model(),[p,q]=done.segments.at(-1).map(i=>done.points[i]);
      assert(Math.abs(delta(direction(p,q),angle)-90)<1e-6,'Constructed line perpendicular to baseline: '+label);
      assert(distance([(p[0]+q[0])/2,(p[1]+q[1])/2],mid)<1e-6,'Constructed perpendicular passes through midpoint: '+label);
      // Add a circle centred at one baseline endpoint and passing through the exact midpoint.
      // The already constructed perpendicular is then a tangent to that circle.
      select('compass');if(tool('compass-opening').getAttribute('aria-pressed')==='true')tool('compass-opening').click();
      tap(u);tap(mid);
      const tangent=model(),circle=tangent.circles.at(-1),centre=tangent.points[circle.i];
      const tangentPoint=[(p[0]+q[0])/2,(p[1]+q[1])/2];
      assert(distance(centre,u)<1e-6&&Math.abs(circle.r-distance(centre,tangentPoint))<1e-6,'Constructed tangent touches the circle at the midpoint: '+label);
      assert(Math.abs(delta(direction(centre,tangentPoint),direction(p,q))-90)<1e-6,'Tangent perpendicular to contact radius: '+label);
      // Equal circles with radius AB produce an equilateral triangle, then a rhombus.
      reset();select('segment');tap([340,340]);tap([500,300]);
      const triangleBase=model(),[a,b]=triangleBase.segments[0].map(i=>triangleBase.points[i]),len=distance(a,b),dir=direction(a,b);
      select('compass');tap(a);tap(b);assert(tool('compass-opening').getAttribute('aria-pressed')==='true','Equilateral construction retains opening automatically');tap(b);
      let drawing=model();assert(drawing.circles.length===2&&drawing.circles.every(c=>Math.abs(c.r-len)<1e-9),'Equilateral compass opening equals actual baseline: '+label);
      const apex=exactPolar(...a,len,dir+60),nearest=(m,t)=>M.labIntersections(m).map(c=>c.p).sort((x,y)=>distance(x,t)-distance(y,t))[0],c=nearest(drawing,apex);
      assert(distance(c,apex)<1e-6,'Equilateral apex is exact: '+label);
      tap(c);drawing=model();assert(drawing.circles.length===3,'Third equal compass circle constructed: '+label);
      const expectedFourth=[b[0]+c[0]-a[0],b[1]+c[1]-a[1]],d4=nearest(drawing,expectedFourth);
      assert(distance(d4,expectedFourth)<1e-6,'Rhombus fourth vertex is exact: '+label);
      select('segment');tap(a);tap(c);tap(b);tap(c);tap(b);tap(d4);tap(c);tap(d4);
      drawing=model();
      const actual=target=>drawing.points.slice().sort((x,y)=>distance(x,target)-distance(y,target))[0],aa=actual(a),bb=actual(b),cc=actual(c),dd=actual(d4);
      assert([distance(aa,bb),distance(bb,cc),distance(cc,aa)].every(n=>Math.abs(n-len)<1e-6),'Constructed equilateral triangle has three equal sides: '+label);
      assert(Math.abs(delta(direction(aa,cc),direction(bb,dd)))<1e-6&&Math.abs(delta(direction(aa,bb),direction(cc,dd)))<1e-6,'Both opposite sides of constructed rhombus are parallel: '+label);
      assert([aa,bb,cc,dd].every((x,i)=>distance(x,[a,b,c,d4][i])<1e-6)&&drawing.segments.length===5,'All construction edges placed on exact vertices: '+label);
      reset();select('select');
    };
    const verifyDrawingSnap=label=>{
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},reset=()=>doc.querySelector('[aria-label="Reset construction"]').click(),capture=()=>cap().demo.labDrawing;
      const select=id=>{if(tool(id).getAttribute('aria-pressed')!=='true')tool(id).click()};
      reset();select('segment');
      // The two existing segments supply a true intersection, not a hidden answer.
      tap([150,300]);tap([650,300]);tap([400,100]);tap([400,500]);
      const before=JSON.stringify(capture()),cross=M.labIntersections(capture()).map(x=>x.p).find(p=>Math.hypot(p[0]-400,p[1]-300)<1e-6);
      assert(cross,'Crossing fixture has exact analytic intersection: '+label);
      const tol=Math.min(42,20/G.instruments.screenScale(work)),near=[cross[0]+tol*.1,cross[1]],jitter=[cross[0]+tol*1.25,cross[1]+tol*.1],far=[cross[0]+tol*2,cross[1]+tol*2];
      const held=M.labSnap(capture(),near,tol,true),stable=M.labSnap(capture(),jitter,tol,true,-1,held);
      assert(held.kind==='Intersection'&&stable.kind==='Intersection'&&Math.hypot(stable.p[0]-cross[0],stable.p[1]-cross[1])<1e-8,'Analytic intersection retained inside release band');
      assert(M.labSnap(capture(),far,tol,true,-1,stable).kind!=='Intersection','Deliberate motion releases acquired intersection');
      assert(M.labSnap({...capture(),segments:[]},jitter,tol,true,-1,held).kind!=='Intersection','Deleted crossing cannot remain magnetic');
      select('point');previewPointer('pointerdown',near);previewPointer('pointermove',jitter);
      assert(JSON.stringify(capture())===before&&work.querySelector('[data-ag-snap-cue="Intersection"]'),'Drag previews exact crossing without adding marks');
      previewPointer('pointercancel',jitter);assert(JSON.stringify(capture())===before,'Cancelled placement creates no point');
      previewPointer('pointerdown',near);previewPointer('pointermove',jitter);previewPointer('pointerup',jitter);
      const points=capture().points;assert(points.length===5&&Math.hypot(points.at(-1)[0]-cross[0],points.at(-1)[1]-cross[1])<1e-8,'Release commits exact highlighted intersection');
      select('segment');const start=[650,100];previewPointer('pointerdown',[600,70]);previewPointer('pointermove',start);previewPointer('pointerup',start);
      previewPointer('pointerdown',near);previewPointer('pointermove',jitter);assert(work.querySelector('[data-ag-snap-cue="Vertex"]'),'Segment endpoint retains acquired named vertex');previewPointer('pointerup',jitter);
      const d=capture(),last=d.segments.at(-1).map(i=>d.points[i]);
      assert(Math.hypot(last[0][0]-start[0],last[0][1]-start[1])<1e-6&&Math.hypot(last[1][0]-cross[0],last[1][1]-cross[1])<1e-8,'Both line endpoints match their final preview: '+label);
      tool('undo').click();assert(capture().segments.length===2&&capture().points.length===5,'Completed segment is one atomic undo');
      reset();select('select');
    };
    const verifyGraduations=label=>{
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},reset=()=>doc.querySelector('[aria-label="Reset construction"]').click(),capture=()=>cap().demo.labDrawing;
      const select=id=>{if(tool(id).getAttribute('aria-pressed')!=='true')tool(id).click()},set=v=>{const input=doc.querySelector('[data-ag-option="length-graduation"]');input.value=String(v);input.dispatchEvent(new win.Event('change',{bubbles:true}))};
      const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lastLength=()=>{const d=capture(),[a,b]=d.segments.at(-1);return distance(d.points[a],d.points[b])/40};
      reset();select('segment');set(.1);tap([150,150]);previewPointer('pointerdown',[270.9,150]);previewPointer('pointermove',[271.1,150]);assert(work.querySelector('[data-ag-snap-cue="Graduation"]')&&work.querySelector('[data-ag-snap-caption]').textContent===(3).toFixed(Number(doc.querySelector('[data-ag-option="precision"]').value))+' cm · graduation','Physical millimetre mark preview: '+label);previewPointer('pointerup',[271.1,150]);assert(Math.abs(lastLength()-3)<1e-9,'Ruler commits exact selected millimetre');
      select('compass');set(.01);tap([450,300]);previewPointer('pointerdown',[571.18,300]);previewPointer('pointermove',[571.23,300]);assert(work.querySelector('[data-ag-snap-caption]').textContent==='3.03 cm · graduation','Fine compass setting reads hundredths');previewPointer('pointerup',[571.23,300]);let d=capture();assert(Math.abs(d.circles[0].r/40-3.03)<1e-9,'Compass commits exact fine opening');tap([150,450]);assert(capture().circles[1].r===d.circles[0].r,'Compass transfers calibrated opening without rounding');
      reset();select('segment');set(0);tap([150,150]);tap([350.53,150]);assert(Math.abs(lastLength()-200.53/40)<1e-7,'Free setting retains unrounded pointer length');
      set(.1);tap([150,150]);tap([271.1,150]);assert(Math.abs(lastLength()-3)<1e-9,'Graduation along a real collinear reference preserves its line');
      const actual=capture().points[1];tap([150,150]);tap(actual);assert(capture().segments.length===2,'Existing exact vertex takes priority over graduation, duplicate segment not added');
      select('compass');set(.1);tap([150,150]);tap(actual);assert(Math.abs(capture().circles[0].r-200.53)<1e-7,'Compass preserves exact picked geometry instead of rounding its radius');
      reset();select('segment');set(0);select('select');
    };
    const verifyAngularGraduations=label=>{
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},reset=()=>doc.querySelector('[aria-label="Reset construction"]').click(),capture=()=>cap().demo.labDrawing,precision=doc.querySelector('[data-ag-option="precision"]'),set=(input,value)=>{input.value=String(value);input.dispatchEvent(new win.Event('change',{bubbles:true}))};
      const select=id=>{if(tool(id).getAttribute('aria-pressed')!=='true')tool(id).click()};
      const o=[300,300],base=23.173456,relative=37.426781,at=(a,r=200)=>[o[0]+r*Math.cos(a*Math.PI/180),o[1]-r*Math.sin(a*Math.PI/180)];
      const old=precision.value;set(precision,2);
      for(const [step,wanted] of [[1,37],[.1,37.4],[.01,37.43],[0,relative]]){
        reset();select('protractor');set(doc.querySelector('[data-ag-option="angle-graduation"]'),step);
        tap(o);tap(at(base));tap(at(base+relative));const d=capture();
        assert(d.rays.length===1&&Math.abs(d.rays[0].relativeAngle-wanted)<1e-8,'Selected angular graduation preserves relative orientation: '+label);
        assert(work.querySelector('[data-ag-angle-value]')?.textContent===wanted.toFixed(2)+'°','Live mark uses selected display precision');
        const paper=P.createDocument();paper.addCurrent(id,cap());assert(P.renderItem(paper.list()[0],false).querySelector('[data-ag-angle-value]')?.textContent===wanted.toFixed(2)+'°','Printed mark uses same precision');
      }
      reset();select('point');tap(o);tap(at(base));tap(at(base+relative));select('protractor');set(doc.querySelector('[data-ag-option="angle-graduation"]'),1);tap(o);tap(at(base));tap(at(base+relative));let d=capture();
      assert(Math.abs(d.rays[0].relativeAngle-relative)<1e-8,'Exact existing point wins over selected degree graduation');
      reset();select('protractor');set(doc.querySelector('[data-ag-option="angle-graduation"]'),0);set(precision,old);select('select');
    };
    const verifyFinePlacement=label=>{
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},reset=()=>doc.querySelector('[aria-label="Reset construction"]').click(),capture=()=>cap().demo.labDrawing;
      const select=id=>{if(tool(id).getAttribute('aria-pressed')!=='true')tool(id).click()},option=id=>doc.querySelector('[data-ag-option="'+id+'"]'),set=(id,value)=>{const input=option(id);input.value=String(value);input.dispatchEvent(new win.Event('change',{bubbles:true}))},action=id=>work.querySelector('[data-ag-fine-action="'+id+'"]'),click=id=>{assert(action(id),'Fine placement action exists: '+id);action(id).click()};
      const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lastLength=()=>{const d=capture(),[a,b]=d.segments.at(-1);return dist(d.points[a],d.points[b])/40};
      reset();select('segment');set('length-graduation',.01);if(!option('fine-placement').checked)option('fine-placement').click();
      const empty=JSON.stringify(capture());tap([150,150]);tap([270.9,150]);
      assert(action('place')&&JSON.stringify(capture())===empty,'Fine ruler release is provisional: '+label);
      assert(action('plus').getBoundingClientRect().height>=43,'Local adjustment has touch-sized controls');
      click('plus');click('step');click('plus');click('minus');
      assert(JSON.stringify(capture())===empty,'Nudges do not write geometry');
      tap([600,400]);assert(action('place')&&JSON.stringify(capture())===empty,'Unrelated board tap cannot commit pending adjustment');
      click('place');assert(Math.abs(lastLength()-3.03)<1e-8&&!action('place'),'Fine ruler commits exact selected length');
      tool('undo').click();assert(!capture().segments.length&&!capture().points.length,'Fine placement remains one atomic undo');
      reset();select('compass');set('length-graduation',.01);tap([450,300]);tap([571.18,300]);assert(action('place')&&!capture().circles.length,'Compass opening is provisional');click('plus');click('place');
      const radius=capture().circles[0].r;assert(Math.abs(radius/40-3.04)<1e-8,'Fine compass opening exact');tap([150,450]);assert(capture().circles[1].r===radius&&!action('place'),'Retained radius bypasses adjustment');
      reset();select('protractor');set('angle-graduation',.01);const o=[300,300],at=a=>[o[0]+160*Math.cos(a*Math.PI/180),o[1]-160*Math.sin(a*Math.PI/180)];
      tap(o);tap(at(30));tap(at(67.426781));assert(action('place')&&!capture().rays.length,'Angular reading is provisional');click('minus');click('cancel');assert(!action('place')&&!capture().rays.length,'Cancel keeps anchor but writes no ink');tap(at(67.426781));click('minus');click('place');
      assert(Math.abs(capture().rays[0].relativeAngle-37.42)<1e-8,'Fine protractor places exact relative angle');
      reset();select('point');tap(o);tap(at(30));tap(at(67.426781));select('protractor');tap(o);tap(at(30));tap(at(67.426781));
      assert(!action('place')&&Math.abs(capture().rays[0].relativeAngle-37.426781)<1e-8,'Exact geometric target bypasses fine placement and graduation');
      reset();select('segment');tap([150,150]);tap([270.9,150]);assert(action('place'),'Fine state active');select('select');assert(!action('place')&&!capture().segments.length&&!capture().points.length,'Switching tool discards provisional placement');
      select('segment');if(option('fine-placement').checked)option('fine-placement').click();set('length-graduation',0);select('protractor');set('angle-graduation',0);select('select');
    };
    verifyFinePlacement('A5 normal');
    verifyAngularGraduations('A5 normal');
    verifyGraduations('A5 normal');
    verifyDrawingSnap('A5 normal');
    verifyBisectors('A5 normal');
    {
      const precision=doc.querySelector('[data-ag-option="precision"]');
      const before=JSON.stringify(cap().demo.labDrawing.points);
      precision.value='2';precision.dispatchEvent(new win.Event('change',{bubbles:true}));
      assert(cap().demo.labDrawing.measurementPrecision===2&&JSON.stringify(cap().demo.labDrawing.points)===before,'Display precision persists without altering geometry');
      const test={points:[[0,0],[100.52,0],[0,-100]],names:['A','B','C'],measurementPrecision:2,dimensionLabels:{'A:B':{mode:'measured'}},segments:[[0,1],[0,2]],rays:[],circles:[],given:false};
      assert(M.labDimensionText(test,0,1,false)==='2.51 cm','Two-decimal length formatting');const legacy={...test,measurementPrecision:1},implicit={...test};delete implicit.measurementPrecision;assert(M.labDimensionText(implicit,0,1,false)==='2.51 cm'&&M.labDimensionText(legacy,0,1,false)==='2.5 cm','Missing precision defaults to hundredths while explicitly saved tenths are preserved');
      assert(M.labAngleAnnotation(test,{names:['B','A','C'],labelMode:'measured'}).value==='90.00°','Two-decimal angle formatting including trailing zeros');assert(M.labAngleText(implicit,37.426781)==='37.43°'&&M.labAngleText(legacy,37.426781)==='37.4°','Automatic and measured annotations share default and explicit precision');
      const sample=JSON.parse(JSON.stringify(cap()));sample.demo.labDrawing={...test,points:[[200,300],[300.52,300],[200,200]],angleNotation:[{names:['B','A','C'],kind:'angle1',labelMode:'measured'}],showMeasurements:true};
      const published=P.createDocument();published.addCurrent(id,sample);const vector=P.renderItem(published.list()[0],false);
      assert(vector.querySelector('[data-ag-annotation-value]')?.textContent==='90.00°'&&vector.textContent.includes('2.51 cm'),'Published vector retains two-decimal angles and lengths');
      precision.value='1';precision.dispatchEvent(new win.Event('change',{bubbles:true}));
      assert(cap().demo.labDrawing.measurementPrecision===1,'One-decimal display restored');
    }
    verifyInstruments('A5 normal');
    {
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)},centre=[200,200];
      tool('compass').click();tool('compass-arc').click();tap(centre);tap([320,200]);previewPointer('pointermove',[200,80]);
      assert(work.querySelector('[data-ag-arc-preview]'),'Compass previews partial arc after choosing centre and radius');
      tap([200,80]);const d=cap().demo.labDrawing,c=d.circles[0];
      assert(M.isLabArc(c)&&Math.abs(c.r-120)<.001&&Math.abs(c.sweep-90)<.001&&work.querySelector('[data-ag-compass-arc]'),'Compass creates exact 3 cm quarter arc');
      const bounds=M.labContentBounds(d);assert(Math.abs(bounds[0]-200)<.001&&Math.abs(bounds[1]-80)<.001&&Math.abs(bounds[2]-320)<.001&&Math.abs(bounds[3]-200)<.001,'Fit bounds include only drawn arc and centre');
      const docDraft=P.createDocument();docDraft.addCurrent(id,cap());assert(P.renderItem(docDraft.list()[0],false).querySelector('[data-ag-compass-arc]'),'Partial arc survives vector publication');
      assert(tool('compass-opening').getAttribute('aria-pressed')==='true','Completed arc retains exact opening');tool('arc-direction').click();tap([500,200]);tap([550,200]);tap([500,320]);
      const transferred=cap().demo.labDrawing.circles[1];assert(M.isLabArc(transferred)&&Math.abs(transferred.r-120)<.001&&Math.abs(transferred.sweep+90)<.001,'Retained opening produces equal-radius clockwise arc');
      doc.querySelector('[aria-label="Reset construction"]').click();tool('compass-arc').click();
      const m=M.labEmpty(true);m.points=[[200,200],[320,200]];m.circles=[{i:0,r:120,start:0,sweep:120},{i:1,r:120,start:60,sweep:120}];
      const upper=[260,200-60*Math.sqrt(3)],lower=[260,200+60*Math.sqrt(3)];
      assert(M.labSnap(m,upper,.5).kind==='Intersection'&&M.labSnap(m,lower,.5).kind==='','Arc intersections snap only on visible sweeps');
      m.points.push([0,200],[450,200]);m.segments=[[2,3]];assert(M.labSnap(m,[80,200],.5).kind==='On line','Invisible continuation of arc is not a line intersection');
      assert(M.labSnap(m,[440,200],.5).kind==='On line','Other invisible arc continuation is not a line intersection');
    }
    doc.querySelector('[data-ag-tool="expand"]').click();wsField('format').value='A4';wsField('apply').click();await tick();
    checkRuler();verifyInstruments('A4 normal');verifyBisectors('A4 normal');verifyDrawingSnap('A4 normal');verifyGraduations('A4 normal');verifyAngularGraduations('A4 normal');verifyFinePlacement('A4 normal');
    {
      const frame=fixture.frame,max=frame.querySelector('[data-board-maximise]');
      api.select(fixture.record.id);max.click();await tick(150);
      assert(frame.classList.contains('is-geometry-board'),'Full board entered for instrument scale checks');
      checkRuler();verifyInstruments('A4 full board');verifyBisectors('A4 full board');verifyDrawingSnap('A4 full board');verifyGraduations('A4 full board');verifyAngularGraduations('A4 full board');verifyFinePlacement('A4 full board');
      doc.querySelector('[data-ag-tool="zoom-in"]').click();verifyBisectors('A4 full board zoomed in');
      {
        const r=work.getBoundingClientRect(),x=r.left+r.width*.31,y=r.top+r.height*.42;
        const wheel=deltaY=>new win.WheelEvent('wheel',{bubbles:true,cancelable:true,clientX:x,clientY:y,deltaY});
        const event=wheel(-100),world=e=>new win.DOMPoint(e.clientX,e.clientY).matrixTransform(work.getScreenCTM().inverse()),p=world(event),v=work.viewBox.baseVal.width,before=JSON.stringify(cap().demo.labDrawing);
        // Chromium may quantise synthetic MouseEvent coordinates. Measure the
        // actual dispatched position, not the fractional constructor inputs.
        work.dispatchEvent(event);const q=world(event),error=Math.hypot(q.x-p.x,q.y-p.y);
        assert(work.viewBox.baseVal.width<v&&error<.05,'Wheel zoom keeps geometry under the actual event cursor stationary: error '+error+', event '+event.clientX+','+event.clientY+', requested '+x+','+y);
        const reverse=wheel(100),prior=world(reverse);work.dispatchEvent(reverse);const restored=world(reverse);
        assert(Math.hypot(restored.x-prior.x,restored.y-prior.y)<.05,'Wheel zoom out preserves the actual cursor anchor');
        assert(Math.abs(work.viewBox.baseVal.width-v)<.05&&JSON.stringify(cap().demo.labDrawing)===before,'Reversing wheel zoom restores scale without changing ink');
      }
      {const before=JSON.stringify(cap().demo.labDrawing),v=work.viewBox.baseVal,x=v.x,y=v.y,active=doc.querySelector('[data-ag-tool="segment"]').getAttribute('aria-pressed'),p=work.getBoundingClientRect();for(const [type,dx,dy] of [['pointerdown',0,0],['pointermove',65,35],['pointerup',65,35]])work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'mouse',pointerId:177,button:type==='pointerdown'?1:0,buttons:type==='pointerup'?0:4,clientX:p.left+80+dx,clientY:p.top+80+dy}));assert(Math.hypot(work.viewBox.baseVal.x-x,work.viewBox.baseVal.y-y)>1&&JSON.stringify(cap().demo.labDrawing)===before&&doc.querySelector('[data-ag-tool="segment"]').getAttribute('aria-pressed')===active,'Middle-button pan changes camera, not drawing or active tool');}doc.querySelector('[data-ag-tool="zoom-out"]').click();
      const original=JSON.stringify(cap().demo.labDrawing),tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),add=kind=>doc.querySelector('[data-ag-utensil-add="'+kind+'"]').click(),action=id=>doc.querySelector('[data-ag-utensil-action="'+id+'"]'),utensil=kind=>work.querySelector('[data-ag-utensil-kind="'+kind+'"]');
      tool('measuring-tools').click();
      const emptyPencil=tool('physical-pencil'),emptyKind=doc.querySelector('[data-ag-physical-pencil-kind]');
      emptyPencil.click();
      for(const kind of ['segment','ray','line']){
        emptyKind.value=kind;emptyKind.dispatchEvent(new win.Event('change',{bubbles:true}));
        for(const p of [[70,120],[220,180]]){previewPointer('pointerdown',p);previewPointer('pointerup',p)}
        assert(JSON.stringify(cap().demo.labDrawing)===original&&!work.querySelector('[data-ag-construction-edge-guide]'),'Physical pencil cannot draw '+kind+' without an instrument');
      }
      emptyKind.value='segment';emptyKind.dispatchEvent(new win.Event('change',{bubbles:true}));tool('position-utensils').click();
      const eraser=tool('physical-eraser');assert(doc.querySelector('[data-ag-physical-panel]').contains(eraser),'Geometry set contains its own eraser');eraser.click();assert(eraser.getAttribute('aria-pressed')==='true','Physical eraser selects the shared erase tool');tool('position-utensils').click();
      for(const kind of ['ruler','protractor','square45','square30']){
        assert(tool('segment').hidden&&tool('compass').hidden&&tool('ray').hidden,'Digital construction tools are hidden in physical mode');tool('segment').click();assert(tool('position-utensils').getAttribute('aria-pressed')==='true','Hidden digital tool cannot bypass physical mode');emptyPencil.click();
        add(kind);assert(tool('position-utensils').getAttribute('aria-pressed')==='true'&&JSON.stringify(cap().demo.labDrawing)===original,'Adding '+kind+' cancels construction without committing provisional points');
      }
      assert(work.querySelectorAll('[data-ag-utensil]').length===4,'Four independent measuring utensils can coexist');
      const kit=doc.querySelector('[data-ag-physical-panel]');assert(kit&&!kit.hidden&&kit.querySelector('[data-ag-utensil-add]'),'Geometry set is an independent open palette');
      const retained=[...work.querySelectorAll('[data-ag-utensil]')].map(g=>g.getAttribute('transform')).sort().join('|');kit.querySelector('[data-ag-close-panel]').click();assert(kit.hidden&&tool('measuring-tools').getAttribute('aria-expanded')==='false'&&!work.querySelector('[data-ag-utensil]'),'Closing geometry set parks instruments and restores digital workspace');tool('measuring-tools').click();assert(!kit.hidden&&[...work.querySelectorAll('[data-ag-utensil]')].map(g=>g.getAttribute('transform')).sort().join('|')===retained,'Reopening the set preserves all instrument positions');
      assert(kit.contains(tool('follow-instrument-edge'))&&kit.contains(tool('physical-pencil'))&&kit.contains(tool('position-utensils')),'All physical drawing controls belong to the geometry set');
      const kitHead=kit.querySelector('.gd-ag-full-panel-head'),kitContent=kit.querySelector('.gd-ag-full-panel-content'),kitFold=kitHead.querySelector('button'),kitRect=kit.getBoundingClientRect();
      kitFold.click();assert(kitContent.hidden&&!kit.hidden,'Geometry set collapses without closing or removing instruments');kitFold.click();assert(!kitContent.hidden,'Geometry set expands independently');
      const h=kitHead.getBoundingClientRect();for(const [type,x,y] of [['pointerdown',h.left+10,h.top+8],['pointermove',h.left+55,h.top+18],['pointerup',h.left+55,h.top+18]])kitHead.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:140,button:0,clientX:x,clientY:y}));
      assert(kit.getBoundingClientRect().left>kitRect.left+15,'Geometry set can be dragged by its own header');
      emptyPencil.click();assert(emptyPencil.getAttribute('aria-pressed')==='true'&&tool('segment').hidden,'Pencil belongs to the physical construction mode');kit.querySelector('[data-ag-close-panel]').click();assert(!tool('segment').hidden&&emptyPencil.getAttribute('aria-pressed')==='false','Closing set restores digital construction tools and cancels physical pencil');tool('measuring-tools').click();assert(tool('segment').hidden&&!tool('select').hidden,'Physical mode retains shared selection without digital construction controls');
      assert([...work.querySelectorAll('[data-ag-utensil]')].map(g=>g.getAttribute('transform')).sort().join('|')===retained&&JSON.stringify(cap().demo.labDrawing)===original,'Panel drag, collapse and edge mode do not alter physical poses or ink');
      // Exercise the host-independent gesture engine with a different world calibration.
      const I=G.instruments,t={kind:'ruler',x:10,y:20,angle:0,size:200,snap:true},spec={min:20,max:600};
      let d=I.beginGesture(t,[30,30],null,81);
      assert(!I.moveGesture(d,[31,30],1,{spec,step:2}),'Shared gesture ignores incidental movement');
      assert(I.moveGesture(d,[70,50],1,{spec,step:2,align:()=>({x:51,y:41,kind:'Point'})})&&t.x===50&&t.y===40,'Shared gesture translates without stretching');
      I.finishGesture(d,true);assert(t.x===51&&t.y===41&&t.size===200,'Shared gesture commits host-supplied magnetic candidate');
      d=I.beginGesture(t,[251,41],'rotate',82);I.moveGesture(d,[51,-159],1,{spec,step:2});assert(t.angle===90&&t.x===51&&t.y===41,'Shared rotation preserves origin');
      d=I.beginGesture(t,[51,-159],'resize',83);I.moveGesture(d,[51,-222],1,{spec,step:2});assert(t.size===264&&t.angle===90,'Shared resize respects host calibration without changing angle');
      d=I.beginGesture(t,[51,41],null,84);I.moveGesture(d,[61,41],1,{spec,step:2,align:()=>({x:99,kind:'Point'})});I.finishGesture(d,false);assert(t.x===51,'Cancelled gesture restores original position and does not commit snap candidate');
      const ruler=utensil('ruler'),before=ruler.transform.baseVal.getItem(0).matrix,body=ruler.querySelector('rect'),worldToScreen=p=>new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());
      const event=(target,type,p,id)=>{const q=worldToScreen(p);target.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',button:0,clientX:q.x,clientY:q.y}))};
      const start=[before.e+100,before.f+15];event(body,'pointerdown',start,70);const duringDrag=work.getAttribute('viewBox'),screen=worldToScreen(start);work.dispatchEvent(new win.WheelEvent('wheel',{bubbles:true,cancelable:true,clientX:screen.x,clientY:screen.y,deltaY:-100}));assert(work.getAttribute('viewBox')===duringDrag,'Wheel cannot change camera while a physical ruler drag owns the pointer');event(work,'pointermove',[start[0]+60,start[1]-40],70);event(work,'pointerup',[start[0]+60,start[1]-40],70);
      const moved=utensil('ruler').transform.baseVal.getItem(0).matrix;
      assert(Math.abs(moved.e-before.e-60)<.01&&Math.abs(moved.f-before.f+40)<.01,'Independent ruler can be dragged without altering measurements');
      const handle=utensil('ruler').querySelector('[data-ag-utensil-handle="rotate"]'),origin=[moved.e,moved.f],arm=Number(handle.getAttribute('cx'));event(handle,'pointerdown',[origin[0]+arm,origin[1]],71);event(work,'pointermove',[origin[0],origin[1]-arm],71);event(work,'pointerup',[origin[0],origin[1]-arm],71);
      assert(Number(utensil('ruler').dataset.agUtensilAngle)===90,'Touch rotation handle rotates ruler by 90 degrees');
      const ticks=[...utensil('ruler').querySelectorAll('[data-me-division]')];assert(ticks.length===101&&Number(ticks[1].getAttribute('x1'))-Number(ticks[0].getAttribute('x1'))===4,'Ruler remains exactly ten centimetres with one millimetre divisions after rotation');
      const resize=utensil('ruler').querySelector('[data-ag-utensil-handle="resize"]');event(resize,'pointerdown',[origin[0],origin[1]-400],72);event(work,'pointermove',[origin[0],origin[1]-640],72);event(work,'pointerup',[origin[0],origin[1]-640],72);
      const extended=utensil('ruler'),extendedTicks=[...extended.querySelectorAll('[data-me-division]')];
      assert(Number(extended.dataset.agUtensilSize)===640&&extendedTicks.length===161&&Number(extendedTicks[1].getAttribute('x1'))===4&&Number(extendedTicks.at(-1).getAttribute('x1'))===640&&Number(extended.dataset.agUtensilAngle)===90,'Extending rotated ruler to 16 cm adds graduations without stretching or changing angle');
      for(const [kind,delta] of [['square45',120],['square30',80],['protractor',70]]){
        const old=utensil(kind),m=old.transform.baseVal.getItem(0).matrix,at=[m.e,m.f],startSize=Number(old.dataset.agUtensilSize);
        event(old.querySelector('[data-geometry-instrument]'),'pointerdown',at,73);event(work,'pointerup',at,73);
        const h=utensil(kind).querySelector('[data-ag-utensil-handle="resize"]'),p=kind==='protractor'?[at[0],at[1]-startSize]:[at[0]+startSize,at[1]],q=kind==='protractor'?[p[0],p[1]-delta]:[p[0]+delta,p[1]];
        event(h,'pointerdown',p,74);event(work,'pointermove',q,74);event(work,'pointerup',q,74);
        const next=utensil(kind);assert(Number(next.dataset.agUtensilSize)===startSize+delta,'Endpoint resize adjusts '+kind+' size');
        if(kind.startsWith('square')){const tt=[...next.querySelectorAll('[data-me-square-edge="0"]')];assert(Math.abs(Number(tt[1].getAttribute('x1'))-Number(tt[0].getAttribute('x1'))-4)<1e-6,'Resized set square retains exact millimetre spacing')}
        else{assert(next.querySelectorAll('[data-geometry-instrument="protractor"] line').length===182,'Resized protractor retains every degree and baseline');const handle=next.querySelector('[data-ag-utensil-handle="measure"]'),rad=Number(next.dataset.agUtensilSize)*.68,atAngle=a=>[at[0]+rad*Math.cos(a*Math.PI/180),at[1]-rad*Math.sin(a*Math.PI/180)];event(handle,'pointerdown',atAngle(45),77);event(work,'pointermove',atAngle(72.34),77);event(work,'pointerup',atAngle(72.34),77);assert(utensil(kind).querySelector('[data-ag-protractor-reading]').textContent==='72.3°','Touch measuring arm shows tenth-degree angle');action('flip').click();assert(utensil(kind).querySelector('[data-instrument-direction]').getAttribute('data-instrument-direction')==='-1','Local flip reverses measuring side without moving centre');action('flip').click()}
      }
      // A physical square can rest on a ruler without moving it or the drawing.
      {
        const pose=kind=>{const g=utensil(kind),m=g.transform.baseVal.getItem(0).matrix;return {x:m.e,y:m.f,angle:Number(g.dataset.agUtensilAngle),size:Number(g.dataset.agUtensilSize),id:g.dataset.agUtensil}};
        const rulerPose=pose('ruler'),u=[Math.cos(rulerPose.angle*Math.PI/180),-Math.sin(rulerPose.angle*Math.PI/180)],n=[-u[1],u[0]],close=(a,b)=>Math.abs(a-b)<.01;
        const select=kind=>{const t=pose(kind),at=[t.x,t.y];event(utensil(kind).querySelector('[data-geometry-instrument]'),'pointerdown',at,91);event(work,'pointerup',at,91)};
        const expectDock=(kind,end=null)=>{const t=pose(kind),dx=t.x-rulerPose.x,dy=t.y-rulerPose.y,k=dx*u[0]+dy*u[1];assert(utensil(kind).dataset.agUtensilDock===rulerPose.id&&close(t.angle,rulerPose.angle)&&close(dx*n[0]+dy*n[1],0)&&k>=-.01&&k+t.size<=rulerPose.size+.01,'Set square rests on finite ruler edge: '+kind);if(end!==null)assert(close(k,end),'Docked square stops exactly at ruler endpoint: '+kind);assert(JSON.stringify(pose('ruler'))===JSON.stringify(rulerPose),'Docking never moves ruler');assert(JSON.stringify(cap().demo.labDrawing)===original,'Docking never mutates mathematical drawing')};
        for(const kind of ['ruler','square45','square30']){
          select(kind);const initial=pose(kind),body=()=>utensil(kind).querySelector('[data-geometry-instrument]'),extent=()=>body().getBBox();const before=extent();action('flip').click();const after=extent();assert(utensil(kind).dataset.agUtensilHand==='-1'&&JSON.stringify(pose(kind))===JSON.stringify(initial),'Flip preserves the size and pose of '+kind);assert(kind==='ruler'?after.y<before.y:after.y>before.y,'Flip reflects actual instrument body across its base');action('flip').click();assert(utensil(kind).dataset.agUtensilHand==='1','Flip is reversible');
        }
        for(const kind of ['square45','square30']){
          select(kind);assert(action('square-dock')?.getAttribute('aria-label')==='Align base to ruler','Dock action available with retained ruler');
          action('square-dock').click();expectDock(kind);assert(action('square-dock').getAttribute('aria-pressed')==='true'&&!action('square-slide'),'Docking replaces free slide modes');const base=utensil(kind).querySelector('[data-ag-docked-square-base]');assert(base&&Number(base.getAttribute('x2'))===pose(kind).size&&!utensil(kind).querySelector('[data-ag-square-slide-guide]'),'Docked square highlights only its finite contact edge');
          for(const sign of [1,-1]){
            const t=pose(kind),p=[t.x,t.y],q=[p[0]+sign*u[0]*1000+n[0]*160,p[1]+sign*u[1]*1000+n[1]*160];event(utensil(kind).querySelector('[data-geometry-instrument]'),'pointerdown',p,92);event(work,'pointermove',q,92);event(work,'pointerup',q,92);expectDock(kind,sign===1?rulerPose.size-t.size:0);
          }
          action('square-dock').click();assert(!utensil(kind).hasAttribute('data-ag-utensil-dock')&&action('square-slide'),'Explicit release restores free slide controls');
          action('square-dock').click();action('rotate').click();assert(!utensil(kind).hasAttribute('data-ag-utensil-dock'),'Manual rotation releases the ruler constraint');
        }
        for(const kind of ['square45','square30']){
          select(kind);
          for(const side of [1,-1]){
          if(Number(utensil(kind).dataset.agUtensilHand)!==side)action('flip').click();
          for(const edge of [1,2,0]){
            action('choose-docking-edge').click();const choice=utensil(kind).querySelector('[data-ag-docking-edge="'+edge+'"]');assert(choice,'All three sides are individually selectable');
            const t=pose(kind);event(choice,'pointerdown',[t.x,t.y],121);event(work,'pointerup',[t.x,t.y],121);
            const verify=end=>{const q=pose(kind),g=utensil(kind),line=g.querySelector('[data-ag-docked-square-base]'),a=q.angle*Math.PI/180,project=(x,y)=>[q.x+x*Math.cos(a)+y*Math.sin(a),q.y-x*Math.sin(a)+y*Math.cos(a)],ends=[1,2].map(i=>project(+line.getAttribute('x'+i),+line.getAttribute('y'+i))),along=p=>(p[0]-rulerPose.x)*u[0]+(p[1]-rulerPose.y)*u[1],across=p=>(p[0]-rulerPose.x)*n[0]+(p[1]-rulerPose.y)*n[1],k=ends.map(along),len=Math.hypot(ends[1][0]-ends[0][0],ends[1][1]-ends[0][1]);
              assert(g.dataset.agUtensilDock===rulerPose.id&&ends.every(p=>Math.abs(across(p))<.01)&&Math.min(...k)>=-.01&&Math.max(...k)<=rulerPose.size+.01,'Selected side makes exact finite ruler contact: '+kind+'/'+edge);
              if(end!==undefined)assert(Math.abs((end===0?Math.min(...k):Math.max(...k))-end)<.01,'Any docked edge stops at ruler ends');
              assert(Math.abs(len-q.size*(edge===0?1:edge===1?(kind==='square30'?Math.sqrt(3):1):(kind==='square30'?2:Math.sqrt(2))))<.01,'Actual selected side has correct length');
              assert(JSON.stringify(pose('ruler'))===JSON.stringify(rulerPose)&&JSON.stringify(cap().demo.labDrawing)===original,'Docking does not change ruler or ink')};
            verify();
            for(const sign of [1,-1]){const p=pose(kind),a=[p.x,p.y],b=a.map((v,i)=>v+1000*sign*u[i]+150*n[i]);event(utensil(kind).querySelector('[data-geometry-instrument]'),'pointerdown',a,122);event(work,'pointermove',b,122);event(work,'pointerup',b,122);verify(sign===1?rulerPose.size:0)}
          }
          action('square-dock').click();
          }
          action('flip').click();
        }
        select('square45');action('square-dock').click();select('ruler');action('rotate').click();assert(!utensil('square45').hasAttribute('data-ag-utensil-dock'),'Moving ruler releases dependent square without moving the drawing');
        for(let i=0;i<23;i++)action('rotate').click();assert(close(pose('ruler').angle,rulerPose.angle),'Ruler orientation restored for subsequent checks');
      }
      // Display settings are not mathematical inputs to free instrument gestures.
      {
        const reading=72.3456789123,at=a=>[100+200*Math.cos(a*Math.PI/180),200-200*Math.sin(a*Math.PI/180)];
        for(const precision of [1,2]){
          const t={kind:'protractor',x:100,y:200,size:200,angle:0,reading:45,hand:1,snap:false};
          let d=I.beginGesture(t,at(45),'measure',200);I.moveGesture(d,at(reading),1,{spec,precision,read:(pose,raw)=>I.readAngle({lines:[]},pose,raw,1)});I.finishGesture(d,true);
          assert(Math.abs(t.reading-reading)<1e-9,'Unsnapped measuring arm stores unrounded angle at both display precisions');
          d=I.beginGesture(t,at(0),'rotate',200);I.moveGesture(d,at(reading),1,{spec,precision});I.finishGesture(d,true);
          assert(Math.abs(t.angle-reading)<1e-9,'Unsnapped rotation stores unrounded angle at both display precisions');
          assert(Math.abs(I.readAngle({lines:[]},t,reading,1).reading-reading)<1e-9,'Unsnapped reading fallback does not round');
        }
        const solution=M.labSolution({type:'build-rhombus',angle:37.426781}),a=solution.points[0],d=solution.points[3];assert(Math.abs(Math.hypot(d[0]-a[0],d[1]-a[1])-240)<1e-9,'Construction model uses unrounded polar coordinates');
      }
      // Retain only a real visible magnetic target, with an explicit release band.
      {
        const o=[200,200],at=(a,r=150)=>[o[0]+r*Math.cos(a*Math.PI/180),o[1]-r*Math.sin(a*Math.PI/180)],first=37.426781,second=42.1;
        const lines=[first,second].map(a=>({a:o,b:at(a)})),scene={points:[o,at(first),at(second)],lines};
        for(const scale of [.5,1,4]){
          const pose={kind:'protractor',x:o[0],y:o[1],size:170,angle:0,reading:20,hand:1,snap:true},d=I.beginGesture(pose,at(20),'measure',501);
          const read=(t,a,scale,prior)=>I.readAngle(scene,t,a,scale,prior);
          I.moveGesture(d,at(first+.8),scale,{read});assert(Math.abs(pose.reading-first)<1e-8,'Acquire exact fractional arm');
          I.moveGesture(d,at(first+3.8),scale,{read});assert(Math.abs(pose.reading-first)<1e-8&&pose.reading.toFixed(2)==='37.43','Retain acquired arm despite competing ray and jitter');
          I.moveGesture(d,at(second+.5),scale,{read});assert(Math.abs(pose.reading-second)<1e-8,'Release old arm and acquire next real ray');
          I.moveGesture(d,at(70),scale,{read});assert(!d.candidate&&Math.abs(pose.reading-70)<1e-8,'Dragging away restores unrestricted reading');
          I.finishGesture(d,true);
          const a=I.readAngle(scene,pose,first,scale),removed=I.readAngle({lines:[lines[1]]},pose,first+3.8,scale,a);
          assert(Math.abs(removed.reading-second)<1e-8,'Removed geometry cannot retain a stale snap');
          const ruler={kind:'ruler',x:o[0],y:o[1],size:200,angle:first+.8,snap:true},r1=I.align(scene,ruler,'rotate',scale);
          assert(r1&&Math.abs(r1.angle-first)<1e-8,'Ruler acquires exact marked span');
          ruler.angle=first+Math.min(3.8,Math.asin(Math.min(1,16/scale/150))*180/Math.PI);const r2=I.align(scene,ruler,'rotate',scale,r1);
          assert(r2&&Math.abs(r2.angle-first)<1e-8,'Ruler retains acquired span during jitter');
          ruler.angle=second+.5;const r3=I.align(scene,ruler,'rotate',scale,r2);
          assert(r3&&Math.abs(r3.angle-second)<1e-8,'Ruler releases to next actual span');
        }
      }
      // Keep the acquired real vertex/edge while dragging, but never freeze
      // motion along the edge or retain geometry that no longer exists.
      {
        const mk=(x,y)=>({kind:'ruler',x,y,angle:0,size:200,snap:true});
        for(const scale of [.5,1,4]){
          const v=[100,100],w=[100+20/scale,100],scene={points:[v,w],lines:[]};
          const a=I.align(scene,mk(100+3/scale,100),'move',scale);
          assert(a.kind==='Point'&&a.x===100,'Acquire actual nearby vertex');
          const b=I.align(scene,mk(100+15/scale,100),'move',scale,a);
          assert(b.kind==='Point'&&b.x===100,'Retain vertex across competing point');
          const c=I.align(scene,mk(100+21/scale,100),'move',scale,b);
          assert(c.kind==='Point'&&c.x===w[0],'Release to next visible point');
          const removed=I.align({points:[w],lines:[]},mk(100+15/scale,100),'move',scale,a);
          assert(removed?.x===w[0],'Deleted vertex cannot stay acquired');
          const lines=[{a:[0,100],b:[800,100]},{a:[0,100+20/scale],b:[800,100+20/scale]}],edges={points:[],lines};
          const e=I.align(edges,mk(200,100+3/scale),'move',scale);
          assert(e.kind==='Aligned edge'&&Math.abs(e.y-100)<1e-8,'Acquire actual measuring edge');
          const slid=I.align(edges,mk(260,100+15/scale),'move',scale,e);
          assert(Math.abs(slid.y-100)<1e-8&&Math.abs(slid.x-260)<1e-8,'Keep edge while freely sliding along it');
          const released=I.align(edges,mk(260,100+21/scale),'move',scale,slid);
          assert(Math.abs(released.y-lines[1].a[1])<1e-8,'Release to next exact parallel edge');
          const m={...M.labEmpty(true),points:[[100,100],[300,100],[100,100+20/scale],[300,100+20/scale]],names:['A','B','C','D'],segments:[[0,1],[2,3]]};
          const square=y=>({kind:'square45',x:100,y,angle:0,size:200,slideMode:'across',snap:true});
          const sa=M.labSquareSlideSnap(m,square(100+3/scale),scale),sb=M.labSquareSlideSnap(m,square(100+15/scale),scale,sa),sc=M.labSquareSlideSnap(m,square(100+21/scale),scale,sb);
          assert(sa.y===100&&sb.y===100&&Math.abs(sc.y-m.points[2][1])<1e-8,'Guided set-square slide retains and releases exact supporting edge');
          const corner={...M.labEmpty(true),points:[[100,100],[300,100],[100,-100]],names:['A','B','C'],segments:[[0,1],[0,2]]};
          const t={kind:'square45',x:100+2/scale,y:100,angle:0,size:150,snap:true};
          const ca=M.utensilAlignment(corner,t,'move',scale);
          assert(ca?.kind==='Aligned 90° corner'&&ca.x===100,'Acquire real right-angle corner');
          const cb=M.utensilAlignment(corner,{...t,x:100+15/scale},'move',scale,ca);
          assert(cb?.kind==='Aligned 90° corner'&&cb.x===100,'Hold exact right-angle corner through small motion');
          const cc=M.utensilAlignment({...corner,segments:[[0,1]]},{...t,x:100+15/scale},'move',scale,ca);
          assert(cc?.kind!=='Aligned 90° corner','Removed arm cannot retain corner');
        }
      }
      // Every interrupted gesture restores the entire original instrument pose.
      for(const kind of ['ruler','protractor','square45','square30'])for(const handle of [null,'rotate','resize',...(kind==='protractor'?['measure']:[])]){
        const pose={kind,x:100,y:200,angle:0,size:200,reading:45,hand:1,snap:true},before=JSON.stringify(pose),p=handle==='resize'&&kind==='protractor'?[100,0]:[300,200],q=handle==='rotate'?[100,0]:[350,150],d=I.beginGesture(pose,p,handle,100);
        I.moveGesture(d,q,1,{spec,step:2,align:()=>({x:105,y:205,angle:15,kind:'Edge'}),read:()=>({x:104,y:200,reading:63.4,kind:'Edge'})});
        I.finishGesture(d,false);assert(JSON.stringify(pose)===before,'Cancelled '+kind+' '+handle+' restores all fields');
      }
      // Use real controller events, independently of the saved drawing.
      {
        const host=doc.createElement('div'),svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 500 400');svg.style.cssText='width:500px;height:400px';host.append(svg);doc.body.append(host);
        let ctrl;const paint=()=>{svg.replaceChildren();ctrl.paint(svg)},u=()=>svg.querySelector('[data-ag-utensil]'),pose=()=>u().transform.baseVal.getItem(0).matrix;
        ctrl=I.movable(host,()=>svg,paint,{kinds:['ruler']});ctrl.add('ruler');
        const gesture=(node,type,p,id)=>{const q=new win.DOMPoint(...p).matrixTransform(svg.getScreenCTM());node.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',button:0,clientX:q.x,clientY:q.y}))};
        const start=[pose().e,pose().f];
        gesture(u(),'pointerdown',start,201);gesture(svg,'pointermove',[start[0]+30,start[1]+20],201);gesture(u(),'pointerdown',[start[0]+80,start[1]+80],202);gesture(svg,'pointermove',[start[0]+100,start[1]+100],202);gesture(svg,'pointerup',[start[0]+100,start[1]+100],202);
        assert(Math.abs(pose().e-start[0]-30)<1e-7,'Second pointer cannot replace active gesture');
        gesture(svg,'pointercancel',[start[0]+30,start[1]+20],201);assert(Math.hypot(pose().e-start[0],pose().f-start[1])<1e-7,'Pointer cancel restores original pose');
        gesture(u(),'pointerdown',start,203);gesture(svg,'pointerup',[start[0]+40,start[1]+10],203);assert(Math.abs(pose().e-start[0]-40)<1e-7,'Release uses final pointer position even without move event');
        for(const vb of ['0 0 500 400','0 0 125 100','0 0 2000 1600']){
          svg.setAttribute('viewBox',vb);paint();const handle=u().querySelector('[data-ag-utensil-handle="rotate"]'),scale=I.screenScale(svg);
          assert(Math.abs(Number(handle.getAttribute('r'))*scale-18)<1e-7&&handle.getAttribute('vector-effect')==='non-scaling-stroke','Rotation handle remains screen-sized across zoom');
        }
        host.remove();
      }
      // Reselect the ruler to verify selected-only removal below.
      const rr=utensil('ruler');event(rr.querySelector('rect'), 'pointerdown',[origin[0]+10,origin[1]-100],75);event(work,'pointerup',[origin[0]+10,origin[1]-100],75);
      assert(JSON.stringify(cap().demo.labDrawing)===original,'Measuring utensils never mutate drawing state');
      const publication=P.createDocument();publication.addCurrent(id,cap());assert(!P.renderItem(publication.list()[0],false).querySelector('[data-ag-utensil]'),'Temporary utensils are excluded from publication');
      const local=work.querySelector('[data-ag-local-instrument]');
      const localButton=local.querySelector('button'),hit=localButton.getBoundingClientRect();
      assert(hit.width>=44&&hit.height>=44,'Local instrument controls have whiteboard-sized touch targets');
      const localRect=local.getBoundingClientRect(),boardRect=work.getBoundingClientRect();assert(localRect.left>=Math.max(0,boardRect.left)-2&&localRect.right<=Math.min(win.innerWidth,boardRect.right)+2&&localRect.top>=Math.max(0,boardRect.top)-2&&localRect.bottom<=Math.min(win.innerHeight,boardRect.bottom)+2,'Local controls remain inside visible drawing viewport');
      const snap=action('snap');assert(local.contains(snap)&&snap.getAttribute('aria-pressed')==='true','Magnetic alignment is available at the selected utensil');
      snap.click();assert(action('snap').getAttribute('aria-pressed')==='false','Local snap can be disabled without entering settings');action('snap').click();
      assert(work.querySelector('[data-ag-local-instrument]')?.contains(action('remove'))&&work.querySelector('[data-ag-local-instrument]')?.contains(action('rotate'))&&!doc.querySelector('.gd-ag-utensils [data-ag-utensil-action="remove"]'),'Selected utensil actions are attached locally rather than in drawing options');
      assert(action('duplicate').querySelector('svg rect'),'Duplicate uses overlapping rectangle artwork rather than point crosshair');
      action('duplicate').click();assert(work.querySelectorAll('[data-ag-utensil-kind="ruler"]').length===2,'Local duplicate copies the selected calibrated instrument');
      action('remove').click();assert(work.querySelectorAll('[data-ag-utensil-kind="ruler"]').length===1,'Local removal affects only the duplicate');
      const remaining=utensil('ruler');event(remaining.querySelector('rect'),'pointerdown',[origin[0]+10,origin[1]-100],76);event(work,'pointerup',[origin[0]+10,origin[1]-100],76);
      action('remove').click();assert(!utensil('ruler')&&work.querySelectorAll('[data-ag-utensil]').length===3,'Remove affects only the selected measuring utensil');
      {const square=utensil('square45'),m=square.transform.baseVal.getItem(0).matrix;event(square,'pointerdown',[m.e,m.f],93);event(work,'pointerup',[m.e,m.f],93);assert(!action('square-dock')&&doc.querySelector('.gd-ag-utensils .gd-ag-inspect-message').textContent.includes('Add a ruler, position it'),'Set square explains docking prerequisites when no ruler is present')}
      action('visibility').click();assert(!work.querySelector('[data-ag-utensil]'),'Hide removes all utensil graphics without deleting them');
      action('visibility').click();assert(work.querySelectorAll('[data-ag-utensil]').length===3,'Show restores independently placed utensils');
      // Construct permanent ink with the same physical tools used for docking.
      {
        // Isolate the two instruments from the earlier crowded test fixture.
        for(const kind of ['protractor','square30']){const g=utensil(kind),m=g.transform.baseVal.getItem(0).matrix;event(g,'pointerdown',[m.e,m.f],94);event(work,'pointerup',[m.e,m.f],94);action('remove').click()}
        add('ruler');const r=utensil('ruler'),m=r.transform.baseVal.getItem(0).matrix,p=[m.e+80,m.f+12],q=[200+80,450+12];
        event(r.querySelector('rect'),'pointerdown',p,94);event(work,'pointermove',q,94);event(work,'pointerup',q,94);
        const square=utensil('square45'),sm=square.transform.baseVal.getItem(0).matrix;event(square,'pointerdown',[sm.e,sm.f],95);event(work,'pointerup',[sm.e,sm.f],95);
        action('square-dock').click();const docked=utensil('square45'),dm=docked.transform.baseVal.getItem(0).matrix,origin=[dm.e,dm.f],angle=Number(docked.dataset.agUtensilAngle)*Math.PI/180,u=[Math.cos(angle),-Math.sin(angle)],v=[-Math.sin(angle),-Math.cos(angle)];
        const poses=()=>[...work.querySelectorAll('[data-ag-utensil]')].map(g=>[g.dataset.agUtensil,g.getAttribute('transform'),g.dataset.agUtensilDock||'']).sort((a,b)=>a[0].localeCompare(b[0]));
        const before=JSON.stringify(poses()),follow=tool('follow-instrument-edge'),snapBox=doc.querySelector('[data-ag-option="snap"]'),oldSnap=snapBox.checked;if(oldSnap)snapBox.click();
        const tap=(p,id,target=work)=>{event(target,'pointerdown',p,id);event(work,'pointerup',p,id)};
        const onLeg=(distance,offset)=>[origin[0]+v[0]*distance+u[0]*offset,origin[1]+v[1]*distance+u[1]*offset];
        const pencil=tool('physical-pencil');pencil.click();assert(tool('segment').hidden,'Physical pencil replaces digital straight drawing');
        assert(pencil.getAttribute('aria-pressed')==='true'&&!work.querySelector('[data-ag-utensil-handle]'),'Drawing mode leaves physical tools visible but removes manipulation handles');event(work,'pointermove',onLeg(60,1),96);assert(work.querySelector('[data-ag-pencil-ready-edge]'),'Hover identifies the physical edge before the first mark');
        tap(onLeg(60,1),96,utensil('square45').querySelector('[data-geometry-instrument]'));const guide=work.querySelector('[data-ag-construction-edge-guide]');assert(guide,'First pencil tap locks the actual set-square edge');const a=[Number(guide.getAttribute('x1')),Number(guide.getAttribute('y1'))],b=[Number(guide.getAttribute('x2')),Number(guide.getAttribute('y2'))],delta=[b[0]-a[0],b[1]-a[1]],length=Math.hypot(...delta),distance=p=>Math.abs((p[0]-a[0])*delta[1]-(p[1]-a[1])*delta[0])/length;assert(distance(onLeg(60,0))<.01&&distance(onLeg(150,0))<.01,'Locked edge is the docked square perpendicular leg, not another instrument');
        tap(onLeg(150,24),97,utensil('square45').querySelector('[data-geometry-instrument]'));
        const drawn=cap().demo.labDrawing,prior=JSON.parse(original);assert(drawn.segments.length===prior.segments.length+1,'Guided pencil commits a real construction segment');
        const ends=drawn.segments.at(-1).map(i=>drawn.points[i]);for(const [i,p] of ends.entries()){const expected=onLeg(i?150:60,0);assert(distance(p)<1e-7,'Permanent ink lies exactly on the locked supporting line: '+JSON.stringify({p,a,b}));assert(Math.hypot(p[0]-expected[0],p[1]-expected[1])<.01+1/G.instruments.screenScale(work),'Projected endpoint agrees with intended pencil position within one screen pixel: '+JSON.stringify({p,expected}))}
        assert(JSON.stringify(poses())===before,'Drawing does not move or undock retained tools');
        const pub=P.createDocument();pub.addCurrent(id,cap());assert(!P.renderItem(pub.list()[0],false).querySelector('[data-ag-utensil],[data-ag-construction-edge-guide]'),'Publication excludes physical tools and transient guide');
        tool('undo').click();assert(JSON.stringify(cap().demo.labDrawing)===original,'Undo removes guided ink, not instruments');
        tool('position-utensils').click();assert(tool('position-utensils').getAttribute('aria-pressed')==='true'&&utensil('square45').hasAttribute('data-ag-utensil-dock'),'Position tools restores manipulation with docking retained');
        pencil.click();assert(pencil.getAttribute('aria-pressed')==='true'&&!doc.querySelector('[data-ag-physical-pencil-kind]').hidden,'Physical pencil opens guided drawing with a mark selector');
        event(utensil('square45').querySelector('[data-geometry-instrument]'),'pointerdown',onLeg(60,1),123);event(work,'pointermove',onLeg(150,20),123);assert(work.querySelector('[data-ag-physical-pencil]'),'Pencil tip is visible during the drawing gesture');assert(![...work.querySelectorAll('[data-geometry-instrument="ruler"]')].some(g=>!g.closest('[data-ag-utensil]')),'Physical pencil does not render an extra guided ruler');event(work,'pointerup',onLeg(150,20),123);
        const ink=cap().demo.labDrawing;assert(ink.segments.length===prior.segments.length+1&&ink.segments.at(-1).map(i=>ink.points[i]).every(p=>distance(p)<1e-7),'One pencil drag commits a segment on the physical edge');tool('undo').click();assert(JSON.stringify(cap().demo.labDrawing)===original,'Pencil ink uses normal undo');
        tool('position-utensils').click();assert(pencil.getAttribute('aria-pressed')==='false'&&!work.querySelector('[data-ag-physical-pencil]'),'Position tools exits pencil mode');if(oldSnap)snapBox.click();tool('position-utensils').click();
      }
      // Traditional construction: a physical protractor provides a permanent
      // pencil mark at a scale division, then a ruler can join that mark.
      {
        const before=JSON.stringify(cap().demo.labDrawing),snapBox=doc.querySelector('[data-ag-option="snap"]'),oldSnap=snapBox.checked;if(!oldSnap)snapBox.click();
        add('protractor');const pose=()=>{const g=utensil('protractor'),xy=g.getAttribute('transform').split('(')[1].split(')')[0].split(' ').map(Number);return {xy,angle:Number(g.dataset.agUtensilAngle),r:Number(g.dataset.agUtensilSize),hand:Number(g.dataset.agUtensilHand)}};
        const start=pose();event(utensil('protractor').querySelector('[data-geometry-instrument]'),'pointerdown',start.xy,151);event(work,'pointermove',[760,540],151);event(work,'pointerup',[760,540],151);
        action('measuring-arm').click();assert(!utensil('protractor').querySelector('[data-ag-protractor-arm]'),'Teacher may hide the digital measuring arm to read the scale manually');
        const kind=doc.querySelector('[data-ag-physical-pencil-kind]'),pencil=tool('physical-pencil');
        const mark=p=>{event(work,'pointerdown',p,152);event(work,'pointerup',p,152)};
        const expected=(pose,deg)=>[pose.xy[0]+pose.r*Math.cos((pose.angle+pose.hand*deg)*Math.PI/180),pose.xy[1]-pose.r*Math.sin((pose.angle+pose.hand*deg)*Math.PI/180)];
        function choosePoint(){pencil.click();kind.value='point';kind.dispatchEvent(new win.Event('change',{bubbles:true}))}
        function checkMark(p,label){mark(p);const d=cap().demo.labDrawing,actual=d.points.at(-1);assert(d.points.length===JSON.parse(before).points.length+1&&Math.hypot(actual[0]-p[0],actual[1]-p[1])<1e-6,label+': '+JSON.stringify({p,actual}));tool('undo').click();assert(JSON.stringify(cap().demo.labDrawing)===before,'Undo removes just the pencil mark')}
        choosePoint();checkMark(expected(pose(),60),'Pencil marks the exact 60 degree graduation');
        // Complete a traditional construction at an arbitrary graduation. A
        // non-multiple of 15 degrees distinguishes point alignment from generic
        // rotation increments; no desired direction is passed to the model.
        const vertex=pose().xy,graduation=expected(pose(),53);
        mark(vertex);mark(graduation);
        const marked=cap().demo.labDrawing;
        assert(marked.points.length===JSON.parse(before).points.length+2&&Math.hypot(...marked.points.at(-2).map((v,i)=>v-vertex[i]))<1e-6&&Math.hypot(...marked.points.at(-1).map((v,i)=>v-graduation[i]))<1e-6,'Pencil leaves two permanent defining points');
        tool('position-utensils').click();
        const protractorId=utensil('protractor').dataset.agUtensil;
        event(utensil('protractor').querySelector('[data-geometry-instrument]'),'pointerdown',vertex,161);event(work,'pointermove',[vertex[0]+150,vertex[1]+90],161);event(work,'pointerup',[vertex[0]+150,vertex[1]+90],161);
        assert(JSON.stringify(cap().demo.labDrawing)===JSON.stringify(marked),'Moving the protractor away leaves its pencil marks intact');
        add('ruler');
        const activeRuler=()=>[...work.querySelectorAll('[data-ag-utensil-kind="ruler"]')].find(g=>g.dataset.agUtensilSelected==='true'),rulerId=activeRuler().dataset.agUtensil,rulerById=()=>work.querySelector('[data-ag-utensil="'+rulerId+'"]'),rulerPose=()=>rulerById().getAttribute('transform').split('(')[1].split(')')[0].split(' ').map(Number);
        event(rulerById(),'pointerdown',rulerPose(),162);event(work,'pointermove',vertex,162);event(work,'pointerup',vertex,162);
        const rOrigin=rulerPose(),handle=rulerById().querySelector('[data-ag-utensil-handle="rotate"]'),arm=Number(handle.getAttribute('cx')),desired=Math.atan2(vertex[1]-graduation[1],graduation[0]-vertex[0])*180/Math.PI,atAngle=a=>[rOrigin[0]+arm*Math.cos(a*Math.PI/180),rOrigin[1]-arm*Math.sin(a*Math.PI/180)],startAngle=Number(rulerById().dataset.agUtensilAngle);
        event(handle,'pointerdown',atAngle(startAngle),163);event(work,'pointermove',atAngle(desired+1),163);event(work,'pointerup',atAngle(desired+1),163);
        const actual=Number(rulerById().dataset.agUtensilAngle);assert(Math.abs(Math.sin((actual-desired)*Math.PI/180))<1e-8,'Ruler snaps to exact direction through two pencil marks: '+JSON.stringify({actual,desired}));
        pencil.click();kind.value='ray';kind.dispatchEvent(new win.Event('change',{bubbles:true}));
        mark(vertex);mark(graduation);const constructed=cap().demo.labDrawing,ray=constructed.rays.at(-1);
        assert(constructed.rays.length===marked.rays.length+1&&Math.abs(Math.sin((M.labRayAngle(constructed,ray)-desired)*Math.PI/180))<1e-8,'Pencil commits the exact intended ray along ruler edge');
        tool('undo').click();tool('undo').click();tool('undo').click();assert(JSON.stringify(cap().demo.labDrawing)===before,'Undo restores drawing before the entire traditional construction');
        tool('position-utensils').click();const rpos=rulerPose();event(rulerById(),'pointerdown',rpos,164);event(work,'pointerup',rpos,164);action('remove').click();
        const pro=work.querySelector('[data-ag-utensil="'+protractorId+'"]'),pr=pose();event(pro,'pointerdown',pr.xy,165);event(work,'pointermove',vertex,165);event(work,'pointerup',vertex,165);choosePoint();

        tool('position-utensils').click();const t=pose();event(utensil('protractor').querySelector('[data-geometry-instrument]'),'pointerdown',t.xy,153);event(work,'pointerup',t.xy,153);action('flip').click();choosePoint();checkMark(expected(pose(),60),'Pencil marks the exact 60 degree graduation after flipping');
        tool('position-utensils').click();const q=pose();event(utensil('protractor').querySelector('[data-geometry-instrument]'),'pointerdown',q.xy,154);event(work,'pointerup',q.xy,154);action('remove').click();
        add('ruler');const rulers=[...work.querySelectorAll('[data-ag-utensil-kind="ruler"]')],ruler=rulers.find(g=>g.dataset.agUtensilSelected==='true'),xy=ruler.getAttribute('transform').split('(')[1].split(')')[0].split(' ').map(Number),a=Number(ruler.dataset.agUtensilAngle)*Math.PI/180;
        choosePoint();checkMark([xy[0]+128*Math.cos(a),xy[1]-128*Math.sin(a)],'Pencil marks the exact 3.2 cm ruler graduation');
        tool('position-utensils').click();const r=[...work.querySelectorAll('[data-ag-utensil-kind="ruler"]')].find(g=>g.dataset.agUtensil===ruler.dataset.agUtensil);event(r,'pointerdown',xy,155);event(work,'pointerup',xy,155);action('remove').click();
        choosePoint();snapBox.click();const p=[925,690];mark(p);const d=cap().demo.labDrawing;assert(d.points.length===JSON.parse(before).points.length+1&&Math.hypot(d.points.at(-1)[0]-p[0],d.points.at(-1)[1]-p[1])<1,'Pencil also marks free paper with snap disabled');tool('undo').click();tool('position-utensils').click();if(oldSnap)snapBox.click();kind.value='segment';
      }
      // A positioned compass uses its real opening for permanent circles/arcs.
      {
        const geometry=()=>{const d=cap().demo.labDrawing;return JSON.stringify([d.points,d.segments,d.rays,d.circles,d.regions])},before=geometry();
        const compassSettings=()=>JSON.stringify([tool('compass-arc').getAttribute('aria-pressed'),tool('arc-direction').textContent,tool('compass-opening').getAttribute('aria-pressed'),tool('compass-opening').title,cap().demo.labDrawing.compassOpening]);
        tool('measuring-tools').click();tool('compass').click();const ordinarySettings=compassSettings();tool('measuring-tools').click();
        add('compass');const radiusField=doc.querySelector('[data-ag-utensil-radius]'),apply=doc.querySelector('[data-ag-utensil-radius-apply]');
        radiusField.value='-2';apply.click();assert(radiusField.getAttribute('aria-invalid')==='true','Compass rejects a negative radius');
        radiusField.value='3.25';apply.click();assert(Number(utensil('compass').dataset.agUtensilSize)===130,'Positioned compass sets exact 3.25 cm opening');
        const centre=()=>utensil('compass').getAttribute('transform').split('(')[1].split(')')[0].split(' ').map(Number);
        const moveCentre=(to,id)=>{event(utensil('compass').querySelector('[data-ag-compass-centre]'),'pointerdown',centre(),id);event(work,'pointermove',to,id);event(work,'pointerup',to,id)};
        moveCentre([400,320],101);const a=centre();const openingGuide=utensil('compass').querySelector('[data-ag-compass-opening-guide]');assert(openingGuide&&Number(openingGuide.getAttribute('stroke-opacity'))<.5&&openingGuide.getAttribute('stroke-dasharray')&&geometry()===before,'Compass opening is a faint temporary guide, not committed ink');
        action('compass-circle').click();let d=cap().demo.labDrawing,c=d.circles.at(-1);
        assert(c.r===130&&Math.hypot(d.points[c.i][0]-a[0],d.points[c.i][1]-a[1])<1e-6&&!M.isLabArc(c),'Circle uses exact positioned centre and opening: '+JSON.stringify({c,centre:a,actual:d.points[c.i]}));
        moveCentre([760,320],102);const b=centre(),second=JSON.stringify(utensil('compass').getAttribute('transform'));
        assert(Number(utensil('compass').dataset.agUtensilSize)===130,'Moving compass preserves exact opening');
        action('compass-arc').click();assert(!work.querySelector('[data-ag-utensil-handle]'),'Arc drawing leaves tools stationary');const arcAction=id=>doc.querySelector('[data-ag-physical-arc-action="'+id+'"]');assert(['clockwise','anticlockwise'].every(id=>doc.querySelector('[data-ag-physical-panel]').contains(arcAction(id))&&!arcAction(id).closest('[hidden]'))&&arcAction('commit').disabled,'Both physical sweep choices are visible in the geometry set, with confirmation initially disabled');arcAction('anticlockwise').click();
        const tap=(p,id)=>{event(work,'pointerdown',p,id);event(work,'pointerup',p,id)};
        const afterCircle=geometry();tap(b,106);assert(!work.querySelector('[data-ag-physical-arc-marker="Start"]')&&geometry()===afterCircle,'Tapping compass centre does not select an arc direction');
        tap([b[0]+180,b[1]],103);assert(work.querySelector('[data-ag-physical-arc-marker="Start"]')&&geometry()===afterCircle,'Start direction projects onto circumference without committing ink');
        event(work,'pointermove',[b[0],b[1]-180],104);assert(work.querySelector('[data-ag-physical-arc-marker="End"]')&&work.querySelector('[data-ag-arc-preview]').getAttribute('stroke-dasharray'),'End marker and dashed sweep are distinct from permanent ink');
        tap([b[0],b[1]-180],104);assert(geometry()===afterCircle&&!arcAction('commit').disabled&&work.querySelector('[data-ag-physical-arc-marker="End"]'),'Two touch taps retain both endpoints without committing ink');arcAction('clockwise').click();const opposite=work.querySelector('[data-ag-arc-preview]').getAttribute('d');assert(arcAction('clockwise').getAttribute('aria-pressed')==='true'&&arcAction('anticlockwise').getAttribute('aria-pressed')==='false'&&arcAction('clockwise').textContent.includes('270°'),'Clockwise is explicitly selected with the complementary sweep');arcAction('anticlockwise').click();assert(work.querySelector('[data-ag-arc-preview]').getAttribute('d')!==opposite&&arcAction('anticlockwise').textContent.includes('90°')&&arcAction('anticlockwise').getAttribute('aria-pressed')==='true','Anticlockwise changes the retained sweep preview');
        arcAction('commit').click();assert(!work.querySelector('[data-ag-physical-arc-marker]')&&!work.querySelector('[data-ag-arc-preview]'),'Confirming arc clears temporary markers and preview');
        d=cap().demo.labDrawing;c=d.circles.at(-1);assert(c.r===130&&M.isLabArc(c)&&Math.abs(c.sweep-90)<.2&&Math.hypot(d.points[c.i][0]-b[0],d.points[c.i][1]-b[1])<1e-6,'Arc uses the same exact opening at the new centre: '+JSON.stringify({c,centre:b,actual:d.points[c.i]}));
        assert(JSON.stringify(utensil('compass').getAttribute('transform'))===second,'Drawing an arc never moves the compass');
        const positive=JSON.stringify(c);tool('undo').click();action('compass-arc').click();tap([b[0]+180,b[1]],108);tap([b[0],b[1]-180],109);arcAction('clockwise').click();arcAction('commit').click();d=cap().demo.labDrawing;c=d.circles.at(-1);assert(M.isLabArc(c)&&c.r===130&&Math.abs(c.sweep+270)<.2&&Math.abs(c.start-JSON.parse(positive).start)<.2,'Clockwise commits negative 270° sweep through the same endpoints');tool('undo').click();action('compass-arc').click();tap([b[0]+180,b[1]],110);tap([b[0],b[1]-180],111);arcAction('anticlockwise').click();arcAction('commit').click();
        tool('measuring-tools').click();tool('compass').click();assert(compassSettings()===ordinarySettings,'Completing a physical circle and arc preserves ordinary compass settings');tool('measuring-tools').click();event(utensil('compass'),'pointerdown',b,171);event(work,'pointerup',b,171);
        const pub=P.createDocument();pub.addCurrent(id,cap());assert(P.renderItem(pub.list()[0],false).querySelector('[data-ag-compass-arc]')&&!P.renderItem(pub.list()[0],false).querySelector('[data-ag-utensil]'),'Publication keeps actual arc but excludes physical compass');
        tool('undo').click();tool('undo').click();assert(geometry()===before,'Undo removes only committed circle and arc geometry');
        tool('position-utensils').click();action('compass-arc').click();tap([b[0]+130,b[1]],105);tap([b[0],b[1]-130],107);arcAction('cancel').click();assert(geometry()===before,'Cancelling chosen arc leaves no provisional centre or ink');
        tool('measuring-tools').click();tool('compass').click();assert(compassSettings()===ordinarySettings,'Cancelling a physical arc preserves ordinary compass settings');tool('measuring-tools').click();event(utensil('compass'),'pointerdown',b,172);event(work,'pointerup',b,172);action('remove').click();
      }
      action('visibility').click();tool('measuring-tools').click();max.click();await tick(150);
      assert(work.viewBox.baseVal.width===1188&&work.viewBox.baseVal.height===840,'Instrument review restores selected paper');
    }
    doc.querySelector('[data-ag-tool="point"]').click();
    const tapWork=(p)=>{const v=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());for(const type of ['pointerdown','pointerup'])work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))};
    for(const p of [[150,150],[450,150],[300,350]])tapWork(p);
    assert(doc.querySelector('[data-ag-tool="move"]').hidden&&doc.querySelector('[data-ag-option="measure"]').checked,'Free construction defaults to fixed marks with measurements enabled');
    const beforeInk=JSON.stringify(cap().demo.labDrawing.points);
    doc.querySelector('[data-ag-tool="expand"]').click();wsField('format').value='custom';wsField('format').dispatchEvent(new win.Event('change',{bubbles:true}));
    const enterDimension=(id,digits)=>{
      const input=wsField(id);input.click();const pad=doc.querySelector('.gd-touch-keypad');
      assert(pad&&input.dataset.gdKeypad==='dimension'&&input.getAttribute('inputmode')==='none','Workspace dimensions use the shared touch keypad');
      assert(!pad.querySelector('[data-gd-touch-check]'),'Settings keypad does not show pupil challenge Check');
      pad.querySelector('[data-gd-touch-key="Clear"]').click();
      for(const digit of digits)pad.querySelector('[data-gd-touch-key="'+digit+'"]').click();
      assert(input.value===digits,'Touch keypad enters exact custom dimension');
      pad.querySelectorAll('[data-gd-touch-close]')[1].click();assert(!doc.querySelector('.gd-touch-keypad'),'Done closes keypad without submitting the challenge or paper settings');
    };
    enterDimension('width','50.5');enterDimension('height','50');wsField('apply').click();await tick();
    assert(work.viewBox.baseVal.width===1188&&JSON.stringify(cap().demo.labDrawing.points)===beforeInk,'Smaller sheet cannot clip existing drawing');
    wsField('format').value='A4';wsField('grid').value='0';wsField('apply').click();await tick();assert(!work.querySelector('[data-ag-grid]'),'Plain paper removes the grid');
    assert(wsField('format').closest('.gd-ag-sheet-settings').hidden,'Successful paper settings close automatically');

    for(const [type,p] of [['pointerdown',[150,150]],['pointermove',[220,210]],['pointerup',[220,210]]]){const v=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:31,button:0,buttons:type==='pointerup'?0:1,clientX:v.x,clientY:v.y}))}
    assert(JSON.stringify(cap().demo.labDrawing.points)===beforeInk,'Dragging a drawn point does not move ink or create a new point');
    doc.querySelector('[data-ag-tool="shade"]').click();
    doc.querySelector('[data-ag-shade-mode]').click();
    for(const p of [[150,150],[450,150],[300,350]])tapWork(p);
    [...doc.querySelectorAll('.gd-ag-lab-toolbar button')].find(b=>b.textContent==='Shade selected').click();
    assert(work.querySelectorAll('[data-ag-region]').length===1&&cap().demo.labDrawing.regions.length===1,'Free construction stores a selected polygonal region');
    doc.querySelector('[data-ag-tool="undo"]').click();
    assert(!work.querySelector('[data-ag-region]'),'Undo removes the region without deleting its vertices');
    doc.querySelector('[data-ag-tool="segment"]').click();
    const lineTap=p=>{const v=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());for(const type of ['pointerdown','pointerup'])work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:21,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))};
    lineTap([150,150]);lineTap([300,350]);
    assert(work.querySelector('[data-ag-dimension]'),'Free construction defaults to measurement annotations');
    doc.querySelector('[data-ag-option="measure"]').click();await tick();assert(!work.querySelector('[data-ag-dimension]'),'Measurements can be switched off');doc.querySelector('[data-ag-option="measure"]').click();await tick();
    const dim=work.querySelector('[data-ag-dimension]');assert(dim&&Math.abs(+dim.getAttribute('transform').slice(7).split(' ')[0]-Math.atan2(200,150)*180/Math.PI)<.1,'Length label rotates parallel to its sloping segment');
    doc.querySelector('[data-ag-tool="select"]').click();tapWork([225,250]);const selectedDrawing=cap().demo.labDrawing,selectedEdge=selectedDrawing.segments.find(e=>{const a=selectedDrawing.points[e[0]],b=selectedDrawing.points[e[1]];return Math.hypot((a[0]+b[0])/2-225,(a[1]+b[1])/2-250)<.01});assert(selectedEdge,'Diagonal selection fixture exists');const [a,b]=selectedEdge.map(i=>selectedDrawing.points[i]),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    for(const i of selectedEdge){const cue=work.querySelector('[data-ag-point-centre="'+selectedDrawing.names[i]+'"]');assert(cue&&cue.dataset.agCentreDirection!=='neutral','Selected diagonal endpoints use directional marks');const m=cue.transform.baseVal.getItem(1).matrix;assert(Math.abs((m.c*dx+m.d*dy)/len)<1e-5,'Long centre mark is perpendicular to diagonal segment');const p=cue.querySelector('path').getBBox();assert(p.height>p.width,'Perpendicular stroke is longer than longitudinal stroke')}
    const mark=doc.querySelector('[data-ag-notation]');mark.value='equal2';mark.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();assert(work.querySelectorAll('[data-ag-notation="equal2"]').length===2,'Double equality ticks render on selected segment');const markDraft=P.createDocument();markDraft.addCurrent(id,cap());assert(P.renderItem(markDraft.list()[0],false).querySelectorAll('[data-ag-notation="equal2"]').length===2,'Manual marks survive publishing');
    const parallel=doc.querySelector('[data-ag-parallel-notation]');parallel.value='3';parallel.dispatchEvent(new win.Event('change',{bubbles:true}));assert(work.querySelectorAll('[data-ag-notation="parallel3"]').length===3&&work.querySelectorAll('[data-ag-notation="equal2"]').length===2,'Equality and parallel groups can coexist on one segment');const combined=P.createDocument();combined.addCurrent(id,cap());const combinedSvg=P.renderItem(combined.list()[0],false);assert(combinedSvg.querySelectorAll('[data-ag-notation="parallel3"]').length===3&&combinedSvg.querySelectorAll('[data-ag-notation="equal2"]').length===2,'Independent notation groups survive vector publication');
    {
      const geometry=()=>{const m=cap().demo.labDrawing;return JSON.stringify([m.points,m.segments,m.rays,m.circles])},original=geometry();
      const tapMark=family=>{const node=work.querySelector('[data-ag-line-mark-family="'+family+'"]'),p=node.getPointAtLength(node.getTotalLength()/2),q=new win.DOMPoint(p.x,p.y).matrixTransform(work.getScreenCTM());node.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:q.x,clientY:q.y}))};
      const menu=doc.querySelector('[data-ag-selection-menu]'),remove=doc.querySelector('[data-ag-dimension-action="remove-mark"]');
      doc.querySelector('[data-ag-selection-close]').click();tapMark('equal');
      assert(menu.dataset.agSelectionPage==='line-mark'&&!mark.hidden&&parallel.hidden&&!remove.hidden&&doc.querySelector('[data-ag-dimension-mode]').hidden,'Selecting equality marking opens only its relevant actions');
      work.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Delete',bubbles:true,cancelable:true}));
      assert(!work.querySelector('[data-ag-notation="equal2"]')&&work.querySelectorAll('[data-ag-notation="parallel3"]').length===3&&geometry()===original,'Delete removes equality marking only');
      doc.querySelector('[data-ag-tool="undo"]').click();
      assert(work.querySelectorAll('[data-ag-notation="equal2"]').length===2&&geometry()===original,'Undo restores equality marking independently');
      tapMark('parallel');
      assert(menu.dataset.agSelectionPage==='line-mark'&&mark.hidden&&!parallel.hidden&&!remove.hidden,'Parallel arrows open their own editor');
      remove.click();
      assert(!work.querySelector('[data-ag-notation="parallel3"]')&&work.querySelectorAll('[data-ag-notation="equal2"]').length===2&&geometry()===original,'Remove parallel marking preserves equality and geometry');
      doc.querySelector('[data-ag-tool="undo"]').click();
      assert(work.querySelectorAll('[data-ag-notation="parallel3"]').length===3&&geometry()===original,'Undo restores parallel marking independently');
      tapWork([225,250]);
    }
    parallel.value='0';parallel.dispatchEvent(new win.Event('change',{bubbles:true}));assert(!work.querySelector('[data-ag-notation="parallel3"]')&&work.querySelectorAll('[data-ag-notation="equal2"]').length===2,'Clearing parallel marking preserves equality marks');

    {const regionModel=win.TT99Goodies.angles,curves={given:false,points:[[250,250],[350,250]],names:['A','B'],segments:[],rays:[],circles:[{i:0,r:100},{i:1,r:100}],regions:[]};const lens=regionModel.labFaceAt(curves,[300,250]);assert(lens&&lens.path.includes('A ')&&regionModel.labFaces(curves).length===3,'Two overlapping circles form three bounded curved faces');assert(!regionModel.labFaceAt(curves,[50,50]),'Exterior remains unshaded');curves.regions.push({seed:[300,250],faceKey:lens.key,colour:0});assert(regionModel.labRegionShapes(curves)[0]?.path.includes('A '),'Curved region retains vector arcs');}
    {
      // Explicit labels replace automatic numerical dimensions in live and printed geometry.
      const capture=()=>cap().demo.labDrawing, mode=()=>doc.querySelector('[data-ag-dimension-mode]'),change=(el,v)=>{el.value=v;el.dispatchEvent(new win.Event('change',{bubbles:true}))};
      const before=JSON.stringify(capture().points),key=win.TT99Goodies.angles.labStyleKey(capture(),0,2);
      change(mode(),'custom');const dimInput=doc.querySelector('[data-ag-dimension-text]');dimInput.click();const dimKeys=doc.querySelector('.gd-touch-keypad--text');assert(dimKeys,'Custom dimension has touch keyboard');for(const k of ['Clear','Shift','x'])dimKeys.querySelector('[data-gd-touch-key="'+k+'"]').click();dimKeys.querySelector('[data-gd-touch-close]').click();doc.querySelector('[data-ag-dimension-apply]').click();
      assert(capture().dimensionLabels[key].text==='x'&&work.querySelector('[data-ag-dimension]').textContent==='x','Custom dimension replaces measured value');
      const pos=()=>{const e=work.querySelector('[data-ag-dimension]');return [Number(e.getAttribute('x')),Number(e.getAttribute('y'))]};
      const action=n=>doc.querySelector('[data-ag-dimension-action="'+n+'"]'),destination=[320,215],samePos=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.01;
      assert(!action('position').hidden,'Selected segment exposes length positioning');
      action('position').click();tapWork(destination);assert(samePos(pos(),destination)&&capture().dimensionLabels[key].offset,'Custom length label moves independently of geometry');
      const positioned=P.createDocument();positioned.addCurrent(id,cap());const published=positioned.list()[0]&&P.renderItem(positioned.list()[0],false).querySelector('[data-ag-dimension]');assert(published&&samePos([Number(published.getAttribute('x')),Number(published.getAttribute('y'))],destination),'Moved length label preserves exact paper coordinates');
      tapWork([225,250]);action('reset').click();assert(!capture().dimensionLabels[key].offset&&!samePos(pos(),destination),'Reset restores automatic length label positioning');
      action('position').click();tapWork(destination);change(mode(),'measured');assert(samePos(pos(),destination)&&capture().dimensionLabels[key].mode==='measured','Changing label mode retains manual position');
      action('reset').click();change(mode(),'custom');doc.querySelector('[data-ag-dimension-text]').value='x';doc.querySelector('[data-ag-dimension-apply]').click();

      doc.querySelector('[data-ag-option="measure"]').click();assert(work.querySelector('[data-ag-dimension]').textContent==='x','Explicit unknown remains with automatic measurements disabled');
      const draft=P.createDocument();draft.addCurrent(id,cap());assert(P.renderItem(draft.list()[0],false).querySelector('[data-ag-dimension]').textContent==='x','Unknown dimension is preserved in vector publication');
      change(mode(),'measured');const pinned=capture(),length=Math.hypot(pinned.points[2][0]-pinned.points[0][0],pinned.points[2][1]-pinned.points[0][1])/40,expected=length.toFixed(pinned.measurementPrecision===1?1:2)+' cm';assert(pinned.dimensionLabels[key].mode==='measured'&&work.querySelector('[data-ag-dimension]').textContent===expected,'Pinned measured length stays visible at selected precision independently of automatic measurements: '+expected);
      change(mode(),'hidden');assert(!work.querySelector('[data-ag-dimension]'),'Hide dimension suppresses the automatic value');
      change(mode(),'auto');doc.querySelector('[data-ag-option="measure"]').click();
      assert(JSON.stringify(capture().points)===before,'Editing dimensions never changes geometry');
      const geometryBefore=JSON.stringify([capture().points,capture().segments,capture().rays,capture().circles]);
      doc.querySelector('[data-ag-selection-close]').click();
      const directLengthTap=node=>{const r=node.getBoundingClientRect();node.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:r.left+r.width/2,clientY:r.top+r.height/2}))};
      directLengthTap(work.querySelector('[data-ag-dimension-key]'));
      assert(doc.querySelector('[data-ag-selection-menu]').dataset.agSelectionPage==='dimension'&&!action('remove').hidden&&doc.querySelector('[data-ag-parallel-notation]').hidden,'Direct length label opens only its own actions');
      work.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Delete',bubbles:true,cancelable:true}));
      assert(!work.querySelector('[data-ag-dimension]')&&capture().dimensionLabels[key].mode==='hidden'&&JSON.stringify([capture().points,capture().segments,capture().rays,capture().circles])===geometryBefore,'Removing automatic length suppresses only its label');
      doc.querySelector('[data-ag-tool="undo"]').click();
      assert(work.querySelector('[data-ag-dimension]')&&JSON.stringify([capture().points,capture().segments,capture().rays,capture().circles])===geometryBefore,'Undo restores length without changing geometry');
      tapWork(capture().points[0]);const other=capture().names[1],distance=doc.querySelector('[data-ag-distance-point]');change(distance,other);
      const independentKey=win.TT99Goodies.angles.labStyleKey(capture(),0,1);
      assert(capture().dimensionLabels[independentKey]?.mode==='measured','Independent distance is authored from two points');
      directLengthTap(work.querySelector('text[data-ag-dimension-key="'+independentKey+'"]'));action('remove').click();
      assert(!capture().dimensionLabels[independentKey]&&JSON.stringify([capture().points,capture().segments,capture().rays,capture().circles])===geometryBefore,'Independent length removal does not create or delete a segment');
      // Create the second actual geometric arm; disconnected named points are not angle arms.
      doc.querySelector('[data-ag-tool="segment"]').click();lineTap([150,150]);lineTap([450,150]);doc.querySelector('[data-ag-tool="select"]').click();tapWork([150,150]);
      assert(!doc.querySelector('[data-ag-manual-angle]'),'Obsolete standalone Choose arms button is removed');
      doc.querySelector('[data-ag-choose-angle]').click();const pickMenu=doc.querySelector('[data-ag-selection-menu]');assert(pickMenu.dataset.agSelectionPage==='pick-angle'&&pickMenu.offsetWidth>0&&pickMenu.contains(doc.querySelector('[data-ag-choose-directions]')),'Mark angle keeps a contextual page with arm selection');
      doc.querySelector('[data-ag-choose-directions]').click();tapWork([400,150]);assert(work.querySelectorAll('[data-ag-selected-arm]').length===1,'First arm remains selected');tapWork([270,310]);assert(work.querySelectorAll('[data-ag-selected-arm]').length===2&&work.querySelectorAll('[data-ag-angle-choice]').length===2,'Both selected arms stay highlighted and expose both angular sides');doc.querySelector('[data-ag-reset-arms]').click();assert(!work.querySelector('[data-ag-selected-arm]'),'Clear arms restarts selection without editing geometry');doc.querySelector('[data-ag-selection-back]').click();assert(pickMenu.dataset.agSelectionPage==='root'&&!work.querySelector('[data-ag-direction-choice]'),'Back cancels picking and returns to vertex menu');
      doc.querySelector('[data-ag-choose-angle]').click();const model=win.TT99Goodies.angles,sector=model.labAngleSectors(capture(),0).find(s=>s.sweep<180),r=42/G.instruments.screenScale(work),a=(sector.from+sector.sweep/2)*Math.PI/180;tapWork([150+r*Math.cos(a),150-r*Math.sin(a)]);change(doc.querySelector('[data-ag-edit-angle-mode]'),'custom');doc.querySelector('[data-ag-edit-angle-text]').click();const angleKeys=doc.querySelector('.gd-touch-keypad--text');assert(angleKeys,'Custom angle has touch keyboard');for(const k of ['Clear','?'])angleKeys.querySelector('[data-gd-touch-key="'+k+'"]').click();angleKeys.querySelector('[data-gd-touch-close]').click();doc.querySelector('[data-ag-edit-angle-action="apply"]').click();
      assert(work.querySelector('[data-ag-annotation-value]')?.textContent==='?','Vertex-first angle annotation adds custom label');
      const annotated=P.createDocument();annotated.addCurrent(id,cap());assert(P.renderItem(annotated.list()[0],false).querySelector('[data-ag-annotation-value]')?.textContent==='?','Angle annotation survives vector publication');
      tapWork([150,150]);change(doc.querySelector('[data-ag-angle-existing]'),'0');
      change(doc.querySelector('[data-ag-edit-angle-mode]'),'measured');doc.querySelector('[data-ag-edit-angle-action="apply"]').click();
      assert(work.querySelector('[data-ag-annotation-value]').textContent==='53.1°','Existing angle can switch from unknown to actual measurement');
      // The contextual editor is a compact palette, not a sheet-wide strip.
      const menu=doc.querySelector('[data-ag-selection-menu]'),header=menu.querySelector('[data-ag-selection-drag]'),fold=menu.querySelector('[data-ag-selection-fold]'),editor=menu.querySelector('[data-ag-edit-angle-action="apply"]');
      assert(menu.offsetWidth<=320&&menu.offsetWidth>0&&header.offsetHeight>0,'Angle editor is capped at a compact width and exposes a drag header');
      const old=menu.getBoundingClientRect(),viewport=menu.parentElement,frame=viewport.getBoundingClientRect(),cx=old.left+10,cy=old.top+12;
      const tx=old.left-frame.left>40?cx-35:cx+35,ty=old.top-frame.top>40?cy-35:cy+35;
      const dragEvent=(type,x,y)=>header.dispatchEvent(new win.PointerEvent(type,{bubbles:true,pointerId:71,pointerType:'mouse',button:0,buttons:type==='pointerup'?0:1,clientX:x,clientY:y}));
      dragEvent('pointerdown',cx,cy);dragEvent('pointermove',tx,ty);dragEvent('pointerup',tx,ty);
      const moved=menu.getBoundingClientRect();assert(Math.hypot(moved.left-old.left,moved.top-old.top)>10,'Drag header repositions the contextual editor');
      editor.click();const repainted=menu.getBoundingClientRect();assert(Math.hypot(moved.left-repainted.left,moved.top-repainted.top)<1,'Contextual editor retains its position when applying changes');
      fold.click();assert(fold.getAttribute('aria-expanded')==='false'&&editor.offsetWidth===0&&menu.offsetHeight<moved.height,'Collapse hides editor content but retains header');fold.click();assert(editor.offsetWidth>0&&fold.getAttribute('aria-expanded')==='true','Expand restores the selected angle editor');
      const back=menu.querySelector('[data-ag-selection-back]'),beforeBack=JSON.stringify(capture());assert(!back.hidden&&menu.dataset.agSelectionPage==='angle'&&doc.querySelector('[data-ag-choose-angle]').hidden,'Angle editor is a separate contextual page with Back');back.click();assert(menu.dataset.agSelectionPage==='root'&&back.hidden&&!doc.querySelector('[data-ag-point-label-edit]').hidden&&editor.offsetWidth===0&&JSON.stringify(capture())===beforeBack,'Back returns to vertex actions without changing geometry or labels');change(doc.querySelector('[data-ag-angle-existing]'),'0');assert(menu.dataset.agSelectionPage==='angle'&&editor.offsetWidth>0,'Existing annotation can be reopened from the vertex menu');menu.querySelector('[data-ag-selection-close]').click();assert(menu.offsetWidth===0&&JSON.stringify(capture())===beforeBack,'Close dismisses selection without changing geometry');tapWork([150,150]);change(doc.querySelector('[data-ag-angle-existing]'),'0');

      change(doc.querySelector('[data-ag-edit-angle-mode]'),'custom');doc.querySelector('[data-ag-edit-angle-text]').value='x';doc.querySelector('[data-ag-edit-angle-action="apply"]').click();
      assert(work.querySelector('[data-ag-annotation-value]').textContent==='x'&&capture().angleNotation.length===1,'Editing existing angle does not duplicate annotation');
      change(doc.querySelector('[data-ag-edit-angle-kind]'),'right');doc.querySelector('[data-ag-edit-angle-action="apply"]').click();assert(capture().angleNotation[0].kind==='angle1','Cannot falsely mark a non-right angle');
      change(doc.querySelector('[data-ag-edit-angle-kind]'),'angle2');doc.querySelector('[data-ag-edit-angle-action="apply"]').click();assert(work.querySelectorAll('[data-ag-notation="angle2"]').length===2,'Existing arc style is editable');const triple=JSON.parse(JSON.stringify(capture()));triple.angleNotation[0].kind='angle3';const triplePaths=[];win.TT99Goodies.angles.labNotation(triple,(d,k)=>{if(k==='angle3')triplePaths.push(d)});assert(triplePaths.length===3,'Triple arc provides a third equality group');
      doc.querySelector('[data-ag-edit-angle-action="position"]').click();tapWork([205,200]);
      const edited=work.querySelector('[data-ag-annotation-value]');assert(Math.hypot(Number(edited.getAttribute('x'))-205,Number(edited.getAttribute('y'))-200)<.01,'Angle label can be positioned independently');
      const revised=P.createDocument();revised.addCurrent(id,cap());const print=P.renderItem(revised.list()[0],false).querySelector('[data-ag-annotation-value]');assert(print.textContent==='x'&&Math.abs(Number(print.getAttribute('x'))-205)<.01,'Edited annotation position and unknown preserved in publication');
      assert(JSON.stringify(capture().points)===before,'Editing angles never changes coordinates');
      const geometry=()=>JSON.stringify([capture().points,capture().segments,capture().rays,capture().circles]),beforeRemoval=geometry();
      const directTap=(node,p)=>{const v=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());node.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))};
      doc.querySelector('[data-ag-selection-close]').click();
      const valueNode=work.querySelector('[data-ag-annotation-value]');directTap(valueNode,[205,200]);
      assert(menu.dataset.agSelectionPage==='angle'&&doc.querySelector('[data-ag-edit-angle-text]').value==='x','Tap on angle value opens its exact editor');
      doc.querySelector('[data-ag-selection-close]').click();
      const arc=work.querySelector('path[data-ag-angle-annotation="0"]'),mid=arc.getPointAtLength(arc.getTotalLength()/2);directTap(arc,[mid.x,mid.y]);
      assert(menu.dataset.agSelectionPage==='angle'&&doc.querySelector('[data-ag-edit-angle-kind]').value==='angle2','Tap on arc opens the existing double-arc editor');
      work.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Delete',bubbles:true,cancelable:true}));
      assert(capture().angleNotation.length===0&&geometry()===beforeRemoval,'Delete removes only selected angle mark, not construction');
      doc.querySelector('[data-ag-tool="undo"]').click();
      assert(capture().angleNotation.length===1&&geometry()===beforeRemoval,'Undo restores removed angle annotation independently');
      for(let i=0;i<8;i++)doc.querySelector('[data-ag-tool="undo"]').click();
      assert(!work.querySelector('[data-ag-annotation-value]')&&capture().segments.length===1,'Undo removes angle annotation and temporary baseline but preserves original diagonal');
    }
    // Point display names and positions are independent of stable geometry IDs.
    {
      const M=win.TT99Goodies.angles,model=()=>cap().demo.labDrawing,original=model(),name=original.names[0],label=()=>work.querySelector('[data-ag-point-label="'+name+'"]');
      tapWork(original.points[0]);doc.querySelector('[data-ag-point-label-edit]').click();assert(doc.querySelector('[data-ag-selection-menu]').dataset.agSelectionPage==='point-label','Point editing has its own page');doc.querySelector('[data-ag-selection-back]').click();assert(doc.querySelector('[data-ag-selection-menu]').dataset.agSelectionPage==='root','Back exits point label editing');doc.querySelector('[data-ag-point-label-edit]').click();
      const pointInput=doc.querySelector('[data-ag-point-label-text]');pointInput.click();const pointKeys=doc.querySelector('.gd-touch-keypad--text');assert(pointKeys&&!pointKeys.querySelector('[data-gd-touch-check]'),'Point label has on-screen keyboard without pupil Check');for(const k of ['Clear','P','₁'])pointKeys.querySelector('[data-gd-touch-key="'+k+'"]').click();assert(pointInput.value==='P₁','Touch keyboard enters upper-case point and subscript');pointKeys.querySelector('[data-gd-touch-close]').click();doc.querySelector('[data-ag-point-label-action="apply"]').click();
      assert(label().textContent==='P₁'&&M.labPointText(model(),0)==='P₁','Edited name renders on board');
      assert(JSON.stringify(model().names)===JSON.stringify(original.names)&&JSON.stringify(model().points)===JSON.stringify(original.points),'Renaming never changes point identity or coordinates');
      doc.querySelector('[data-ag-point-label-action="position"]').click();const p=[original.points[0][0]+35,original.points[0][1]-40];tapWork(p);
      assert(Math.hypot(Number(label().getAttribute('x'))-p[0],Number(label().getAttribute('y'))-p[1])<.01,'Point label can be positioned separately from point');
      const moved=JSON.parse(JSON.stringify(model()));moved.points[0]=[original.points[0][0]+20,original.points[0][1]+15];const follow=M.labLabel(moved,0);assert(Math.hypot(follow[0]-p[0]-20,follow[1]-p[1]-15)<.01,'Label offset follows its point when moved');
      const draft=P.createDocument();draft.addCurrent(id,cap());const printed=P.renderItem(draft.list()[0],false).querySelector('[data-ag-point-label="'+name+'"]');assert(printed.textContent==='P₁'&&Math.abs(Number(printed.getAttribute('x'))-p[0])<.01,'Custom point label and position survive vector publication');
      doc.querySelector('[data-ag-tool="undo"]').click();assert(label().textContent==='P₁'&&!model().pointLabels[name].offset,'Undo restores automatic positioning without losing edited name');
      doc.querySelector('[data-ag-tool="undo"]').click();assert(label().textContent===name,'Second undo restores original label');
    }
    // Physical mode shares the same selection, annotations and undo stack.
    {
      const tool=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),model=()=>cap().demo.labDrawing,original=JSON.stringify(model()),change=(el,value)=>{el.value=value;el.dispatchEvent(new win.Event('change',{bubbles:true}))};
      tool('measuring-tools').click();
      doc.querySelector('[data-ag-utensil-add="ruler"]').click();
      const poses=()=>[...work.querySelectorAll('[data-ag-utensil]')].map(g=>[g.dataset.agUtensil,g.getAttribute('transform')]).sort((a,b)=>a[0].localeCompare(b[0]));
      const initial=JSON.stringify(poses());assert(poses().length>0&&tool('segment').hidden,'Physical mode has a placed instrument and no digital construction shortcut');
      tool('select').click();assert(tool('select').textContent.includes('Inspect')&&!work.querySelector('[data-ag-utensil-handle]')&&tool('position-utensils').getAttribute('aria-pressed')==='false','Inspect disables instrument manipulation without removing instruments');
      tapWork([225,250]);const menu=doc.querySelector('[data-ag-selection-menu]'),mark=menu.querySelector('select[data-ag-notation]'),parallel=menu.querySelector('select[data-ag-parallel-notation]'),dimension=menu.querySelector('select[data-ag-dimension-mode]');
      assert(!menu.hidden&&menu.offsetWidth>0&&mark&&!mark.hidden&&parallel&&!parallel.hidden&&dimension&&!dimension.hidden,'Physical mode exposes the shared segment editor');
      const marks=()=>Object.values(model().lineMarks||{}),ticks=()=>work.querySelectorAll('path[data-ag-notation="equal3"]').length;
      change(mark,'equal3');
      assert(marks().some(m=>m.equal===3),'Physical mode saves triple equality marks: '+JSON.stringify(model().lineMarks));
      assert(ticks()===3,'Physical mode applies equality marks: rendered '+ticks()+' ticks');
      change(parallel,'1');
      assert(marks().some(m=>m.equal===3&&m.parallel===1),'Physical mode retains equality marks while adding parallel notation');
      assert(work.querySelector('path[data-ag-notation="parallel1"]')&&ticks()===3,'Physical mode renders both parallel and equality markings');
      change(dimension,'measured');assert(Object.values(model().dimensionLabels||{}).some(d=>d.mode==='measured'),'Physical mode pins a measured length');
      tool('undo').click();tool('undo').click();tool('undo').click();
      assert(JSON.stringify(model())===original,'Shared undo restores annotation state in physical mode');
      tapWork(model().points[0]);doc.querySelector('[data-ag-point-label-edit]').click();doc.querySelector('[data-ag-point-label-text]').value='P';doc.querySelector('[data-ag-point-label-action="apply"]').click();
      assert(win.TT99Goodies.angles.labPointText(model(),0)==='P','Point can be renamed in physical mode');tool('undo').click();
      assert(JSON.stringify(model())===original&&JSON.stringify(poses())===initial,'Renaming and annotation leave physical instrument poses unchanged');
      tool('physical-eraser').click();tapWork([225,250]);assert(model().segments.length===JSON.parse(original).segments.length-1,'Physical eraser removes the selected segment');
      tool('undo').click();assert(JSON.stringify(model())===original&&JSON.stringify(poses())===initial,'Physical eraser undo restores geometry without moving instruments');
      tool('measuring-tools').click();assert(!work.querySelector('[data-ag-utensil]')&&!tool('segment').hidden,'Returning to digital mode parks the instrument and restores direct tools');
      assert(JSON.stringify(model())===original,'Mode switching leaves the drawing unchanged');
    }
    // Visual sector selection is a transient aid, not printed geometry.
    {
      const M=win.TT99Goodies.angles,scene={...M.labEmpty(true),points:[[0,200],[200,200],[400,200],[100,300],[300,100],[500,200]],names:['A','E','D','B','C','F'],segments:[],rays:[{i:0,angle:0,construction:true},{i:3,angle:45,construction:true}],showConstruction:true};
      const sectors=M.labAngleSectors(scene,1);assert(sectors.length===8&&sectors.filter(x=>x.sweep<180).length===4&&sectors.filter(x=>x.sweep>180).length===4,'Crossing rays expose four ordinary and four reflex sectors without duplicate collinear arms');
      const cross={...M.labEmpty(true),points:[[0,100],[0,300],[200,200]],names:['A','B','C'],rays:[{i:0,angle:330,relativeTo:'C',relativeAngle:0},{i:1,angle:30,relativeTo:'C',relativeAngle:0}]};const all=M.labAngleSectors(cross,2);assert(all.length===8&&all.some(s=>s.ids[0]===null&&s.ids[2]===null),'Crossing rays need no extra named points on extensions');cross.angleNotation=all.map(s=>({...M.labSectorMark(cross,s),kind:'angle1',labelMode:'measured'}));const crossLabels=[];M.labNotation(cross,()=>{},(_,v)=>crossLabels.push(v));assert(crossLabels.sort().join(',')==='126.87°,126.87°,233.13°,233.13°,306.87°,306.87°,53.13°,53.13°','All eight angle marks render and measure correctly');const right=all.find(s=>s.ids[0]===null&&s.ids[2]===null&&s.sweep<180),t={kind:'protractor',x:200,y:200,angle:right.from,reading:right.sweep,hand:1,size:170};const target=M.labMeasurementTarget(cross,t,1);assert(target&&target.arms&&M.labApplyMeasurement(cross,target)&&cross.angleNotation.length===8,'Measurement on unnamed ray extensions updates the existing mark');const restored=JSON.parse(JSON.stringify(cross));assert(M.labAngleAnnotation(restored,restored.angleNotation[0]),'Ray references survive serialization');restored.rays.shift();assert(restored.angleNotation.every(m=>!M.labAngleAnnotation(restored,m)),'Removing a source ray invalidates linked marks rather than reassigning them');
      // Five directions matching the crowded-vertex example: the desired right-hand region spans an intermediate ray.
      const crowded={...M.labEmpty(true),points:[[250,240]],names:['A'],rays:[72,44,141,207,276].map(angle=>({i:0,angle,construction:true}))};const directions=M.labAngleArms(crowded,0),lo=directions.findIndex(a=>Math.abs(a.angle-276)<.001),hi=directions.findIndex(a=>Math.abs(a.angle-72)<.001),pair=M.labAnglePair(crowded,0,lo,hi);assert(pair.length===2&&Math.abs(pair[0].sweep-156)<.001&&Math.abs(pair[1].sweep-204)<.001,'Non-adjacent ray pair defines both angular regions even with intermediate rays');assert(!M.labAngleSectors(crowded,0).some(s=>Math.abs(s.sweep-156)<.001),'Desired region is not available from adjacent previews alone');for(let i=0;i<directions.length;i++)for(let j=i+1;j<directions.length;j++){const sides=M.labAnglePair(crowded,0,i,j);assert(sides.length===2&&Math.abs(sides[0].sweep+sides[1].sweep-360)<1e-6,'Every distinct arm pair covers both angular sides')}crowded.angleNotation=[{...M.labSectorMark(crowded,pair[0]),kind:'angle1',labelMode:'custom',label:'x'}];const crowdedLabels=[];M.labNotation(crowded,()=>{},(_,v)=>crowdedLabels.push(v));assert(crowdedLabels.join()==='x'&&Math.abs(M.labAngleAnnotation(crowded,crowded.angleNotation[0]).angle-156)<.001,'Non-adjacent angle persists and renders with an unknown label');
      scene.showConstruction=false;assert(!M.labAngleSectors(scene,1).length,'Hidden construction does not create ghost angles');
      const straight={...M.labEmpty(true),points:[[0,100],[100,100],[200,100]],names:['A','B','C'],segments:[[0,1],[1,2]],angleNotation:[]};const halves=M.labAngleSectors(straight,1);assert(halves.length===2&&halves.every(s=>s.sweep===180),'Opposite arms offer both straight-angle semicircles');straight.angleNotation=halves.map(s=>({names:s.ids.map(i=>straight.names[i]),sweepMode:'directed',kind:'angle1',labelMode:'measured'}));const arcs=[],labels=[];M.labNotation(straight,(d)=>arcs.push(d),(p,v)=>labels.push({p,v}));assert(arcs.length===2&&labels.every(l=>l.v==='180.00°')&&labels[0].p[1]<100&&labels[1].p[1]>100&&!M.labSameAngle(straight,...straight.angleNotation),'Straight-angle marks retain their chosen side and measured value');
      const beforeSector=cap().demo.labDrawing;assert(M.labAngleSectors(beforeSector,0).length===0,'A single connected arm does not offer an angle');
      doc.querySelector('[data-ag-tool="segment"]').click();lineTap([150,150]);lineTap([450,150]);
      const initial=cap().demo.labDrawing;assert(M.labAngleSectors(initial,0).length===2,'Explicitly connected baseline and diagonal form minor and reflex sectors');
      doc.querySelector('[data-ag-tool="select"]').click();tapWork([150,150]);assert(!doc.querySelector('[data-ag-choose-angle]').hidden&&doc.querySelector('[data-ag-angle-notation]').hidden,'Visual marking is the primary contextual workflow');doc.querySelector('[data-ag-choose-angle]').click();
      const ghost=work.querySelector('[data-ag-ghost-angle]');assert(ghost&&work.querySelectorAll('[data-ag-angle-choice]').length===2,'Two connected arms offer minor and reflex choices');
      doc.querySelector('[data-ag-choose-directions]').click();const arms=M.labAngleArms(initial,0),vertex=initial.points[0],scale=G.instruments.screenScale(work);assert(work.querySelectorAll('[data-ag-direction-choice]').length===2&&!work.querySelector('[data-ag-angle-choice]'),'Explicit mode displays actual arm directions first');for(const arm of arms){const a=arm.angle*Math.PI/180;tapWork([vertex[0]+54/scale*Math.cos(a),vertex[1]-54/scale*Math.sin(a)])}assert(work.querySelectorAll('[data-ag-angle-choice]').length===2,'Selecting two actual directions offers both angular sides');doc.querySelector('[data-ag-choose-directions]').click();
      const pending=P.createDocument();pending.addCurrent(id,cap());assert(!P.renderItem(pending.list()[0],false).querySelector('[data-ag-ghost-angle]'),'Ghost sectors never enter published drawings');
      const pick=s=>{const o=initial.points[0],r=42/G.instruments.screenScale(work),a=(s.from+s.sweep/2)*Math.PI/180;tapWork([o[0]+r*Math.cos(a),o[1]-r*Math.sin(a)])};const choices=M.labAngleSectors(initial,0);pick(choices.find(s=>s.sweep<180));
      assert(!work.querySelector('[data-ag-ghost-angle]')&&cap().demo.labDrawing.angleNotation.length===1,'Choosing a sector adds exactly one mark and clears previews');
      assert(!work.querySelector('[data-ag-annotation-value]')&&doc.querySelector('[data-ag-edit-angle-action="apply"]').offsetWidth>0,'New mark has no automatic numerical label and opens editor');
      doc.querySelector('[data-ag-edit-angle-mode]').value='custom';doc.querySelector('[data-ag-edit-angle-mode]').dispatchEvent(new win.Event('change',{bubbles:true}));doc.querySelector('[data-ag-edit-angle-text]').value='x';doc.querySelector('[data-ag-edit-angle-action="apply"]').click();
      assert(work.querySelector('[data-ag-annotation-value]').textContent==='x','Selected angle supports symbolic label');
      doc.querySelector('[data-ag-selection-back]').click();doc.querySelector('[data-ag-choose-angle]').click();pick(choices.find(s=>s.sweep>180));
      const change=(el,v)=>{el.value=v;el.dispatchEvent(new win.Event('change',{bubbles:true}))};change(doc.querySelector('[data-ag-edit-angle-mode]'),'measured');doc.querySelector('[data-ag-edit-angle-action="apply"]').click();
      const both=cap().demo.labDrawing,values=[...work.querySelectorAll('[data-ag-annotation-value]')].map(e=>e.textContent);assert(both.angleNotation.length===2&&values.includes('x')&&values.includes('306.9°'),'Minor and reflex annotations coexist with independent labels');
      const paper=P.createDocument();paper.addCurrent(id,cap());const printed=P.renderItem(paper.list()[0],false);assert([...printed.querySelectorAll('[data-ag-annotation-value]')].some(e=>e.textContent==='306.9°')&&[...printed.querySelectorAll('[data-ag-notation="angle1"]')].some(e=>/ 0 1 0 /.test(e.getAttribute('d'))),'Reflex value and large SVG arc survive publication');
      const measured=JSON.parse(JSON.stringify(both));M.labApplyMeasurement(measured,{kind:'angle',names:both.angleNotation[0].names});assert(measured.angleNotation.length===2&&measured.angleNotation[1].labelMode==='measured'&&M.labAngleAnnotation(measured,measured.angleNotation[1]).value==='306.9°','Minor measurement does not replace reflex sector');
      for(let i=0;i<4;i++)doc.querySelector('[data-ag-tool="undo"]').click();
      assert(!cap().demo.labDrawing.angleNotation?.length&&JSON.stringify(cap().demo.labDrawing.points)===JSON.stringify(initial.points),'Undo restores original geometry');
      tapWork([150,150]);doc.querySelector('[data-ag-choose-angle]').click();assert(work.querySelector('[data-ag-ghost-angle]'),'Angle preview can reopen after undo');
      doc.querySelector('[data-ag-cancel-angle-pick]').click();assert(!work.querySelector('[data-ag-ghost-angle]'),'Cancel clears preview without changing geometry');
      doc.querySelector('[data-ag-choose-angle]').click();doc.querySelector('[aria-label="Reset construction"]').click();assert(!work.querySelector('[data-ag-ghost-angle]')&&doc.querySelector('[data-ag-cancel-angle-pick]').hidden,'Reset exits angle selection');
      doc.querySelector('[data-ag-tool="undo"]').click();assert(JSON.stringify(cap().demo.labDrawing.points)===JSON.stringify(initial.points)&&JSON.stringify(cap().demo.labDrawing.segments)===JSON.stringify(initial.segments),'Undo reset restores drawing without reopening angle selection');
      // Add a third actual ray to the two-arm fixture, then mark across the intervening diagonal.
      doc.querySelector('[data-ag-tool="ray"]').click();lineTap([150,150]);lineTap([150,400]);doc.querySelector('[data-ag-tool="select"]').click();tapWork([150,150]);doc.querySelector('[data-ag-choose-angle]').click();
      assert(work.querySelectorAll('[data-ag-direction-choice]').length===3&&!work.querySelector('[data-ag-angle-choice]'),'Crowded vertices start directly in explicit arm selection');
      tapWork([150,390]);tapWork([400,150]);assert(work.querySelectorAll('[data-ag-selected-arm]').length===2&&work.querySelectorAll('[data-ag-angle-choice]').length===2,'Non-adjacent arms remain selected');
      assert([...doc.querySelectorAll('[data-ag-angle-side]')].filter(b=>!b.hidden).length===2,'Both sides are accessible through the contextual menu');
      tapWork([260,250]);const wide=cap().demo.labDrawing;assert(wide.angleNotation.length===1&&Math.abs(M.labAngleAnnotation(wide,wide.angleNotation[0]).angle-90)<.01,'Tapping inside a region marks the complete angle across an intermediate ray');
      for(let i=0;i<2;i++)doc.querySelector('[data-ag-tool="undo"]').click();assert(cap().demo.labDrawing.rays.length===initial.rays.length,'Undo restores two-arm fixture');
      doc.querySelector('[data-ag-tool="undo"]').click();assert(JSON.stringify(cap().demo.labDrawing.segments)===JSON.stringify(beforeSector.segments),'Remove temporary baseline to restore shared fixture');
    }
    // A ray through two named vertices must not round the exact direction.
    {
      const model=win.TT99Goodies.angles,check=(p,q,end)=>{const dx=q[0]-p[0],dy=q[1]-p[1];return Math.abs(dx*(end[1]-p[1])-dy*(end[0]-p[0]))/Math.hypot(dx,dy)<1e-6};
      doc.querySelector('[data-ag-tool="ray"]').click();lineTap([150,150]);lineTap([300,350]);
      const drawing=cap().demo.labDrawing,r=drawing.rays.at(-1),p=drawing.points[0],q=drawing.points[2],angle=model.labRayAngle(drawing,r);
      assert(r.relativeTo===drawing.names[2]&&r.relativeAngle===0&&Math.abs(angle-Math.round(angle))>.01,'Ray snapped to named vertex retains fractional direction and reference');
      for(const bounds of [[0,0,1188,840],[-2000,-1000,10000,8000]])assert(check(p,q,model.rayEnd(p,angle,bounds)),'Ray remains collinear over arbitrary board extents');
      const rayPaper=P.createDocument();rayPaper.addCurrent(id,cap());const graphic=P.renderItem(rayPaper.list()[0],false);
      const lines=[...graphic.querySelectorAll('line')],n=(el,k)=>Number(el.getAttribute(k));
      assert(lines.some(el=>Math.hypot(n(el,'x1')-p[0],n(el,'y1')-p[1])<.001&&Math.hypot(n(el,'x2')-p[0],n(el,'y2')-p[1])>Math.hypot(q[0]-p[0],q[1]-p[1])&&check(p,q,[n(el,'x2'),n(el,'y2')])),'Printed ray extends exactly through named vertex');
      const moved=JSON.parse(JSON.stringify(drawing));moved.points[2]=[321,367];assert(check(p,moved.points[2],model.rayEnd(p,model.labRayAngle(moved,moved.rays.at(-1)),[0,0,1188,840])),'Ray follows its referenced point when moved');
      const freeRay=model.labDirectRay(drawing,0,{p:[311,357],kind:''},false);assert(!freeRay.relativeTo&&check(p,[311,357],model.rayEnd(p,freeRay.angle,[0,0,1188,840])),'Free ray direction is exact without adding a reference');
      doc.querySelector('[data-ag-tool="undo"]').click();
      assert(cap().demo.labDrawing.rays.length===0,'Undo restores original geometry after ray regression');
      const original=JSON.stringify(cap().demo.labDrawing.points);
      lineTap([150,150]);lineTap([650,330]);const through=cap().demo.labDrawing,last=through.rays.at(-1),definition=model.labRayDefinition(through,last);
      assert(through.points.length===drawing.points.length+1&&definition.kind==='through-point'&&last.relativeTo===through.names.at(-1),'A new ray through an empty location creates a real defining point');
      doc.querySelector('[data-ag-tool="undo"]').click();assert(JSON.stringify(cap().demo.labDrawing.points)===original,'Undo removes newly created reference point');
      const input=doc.querySelector('[data-ag-ray-definition]');input.value='absolute';input.dispatchEvent(new win.Event('change',{bubbles:true}));lineTap([150,150]);
      const direction=doc.querySelector('[data-ag-ray-angle]'),commit=doc.querySelector('[data-ag-ray-commit]');direction.value='37.125';direction.dispatchEvent(new win.Event('input',{bubbles:true}));lineTap([650,330]);assert(cap().demo.labDrawing.rays.length===0,'A canvas click cannot silently commit an absolute direction');
      assert(!commit.disabled,'Exact direction can be committed after choosing origin');commit.click();const absolute=cap().demo.labDrawing,absRay=absolute.rays.at(-1);assert(model.labRayDefinition(absolute,absRay).kind==='absolute-angle'&&Math.abs(model.labRayAngle(absolute,absRay)-37.125)<1e-8&&JSON.stringify(absolute.points)===original,'Exact datum-referenced ray has no artificial reference point');
      const roundTrip=JSON.parse(JSON.stringify(absolute));assert(model.labRayAngle(roundTrip,roundTrip.rays.at(-1))===model.labRayAngle(absolute,absRay),'Absolute direction survives save and restore');
      doc.querySelector('[data-ag-tool="undo"]').click();assert(cap().demo.labDrawing.rays.length===0&&JSON.stringify(cap().demo.labDrawing.points)===original,'Undo absolute construction restores fixture');input.value='through';input.dispatchEvent(new win.Event('change',{bubbles:true}));
      // Infinite line is not two unrelated rays: one identity, two directions.
      doc.querySelector('[data-ag-tool="line"]').click();lineTap([150,150]);lineTap([450,150]);const straightLine=cap().demo.labDrawing,inf=straightLine.rays.at(-1);
      assert(inf.infinite===true&&inf.relativeTo===straightLine.names[1]&&straightLine.rays.length===1,'Line has a single identity and two real defining points');
      const ends=model.labStraightEnds(straightLine.points[0],model.labRayAngle(straightLine,inf),[0,0,1188,840],true);
      assert(ends[0][0]<0&&ends[1][0]>1188&&Math.abs(ends[0][1]-150)<1e-6,'Infinite line extends beyond both paper edges');
      doc.querySelector('[data-ag-tool="select"]').click();tapWork([70,150]);assert(doc.querySelector('[data-ag-ray-summary]').textContent.startsWith('Line '),'Backward extension selects the same line');
      const printedLine=P.createDocument();printedLine.addCurrent(id,cap());const lineSvg=P.renderItem(printedLine.list()[0],false);assert([...lineSvg.querySelectorAll('line')].some(l=>Number(l.getAttribute('x1'))<0&&Number(l.getAttribute('x2'))>1188&&Math.abs(Number(l.getAttribute('y1'))-150)<1e-6),'Publication retains both infinite extensions');
      doc.querySelector('[data-ag-tool="erase"]').click();tapWork([70,150]);assert(cap().demo.labDrawing.rays.length===0,'Erase on backward extension removes entire line');
      for(let i=0;i<2;i++)doc.querySelector('[data-ag-tool="undo"]').click();assert(cap().demo.labDrawing.rays.length===0&&JSON.stringify(cap().demo.labDrawing.points)===original,'Undo restores original fixture after infinite line');
      const crossLine={...model.labEmpty(true),points:[[200,200],[300,200],[100,300],[100,100]],names:['A','B','D','E'],segments:[[2,3]],rays:[{i:0,angle:0,infinite:true,relativeTo:'B',relativeAngle:0,construction:false}]};
      const detected=model.labIntersections(crossLine);assert(detected.length===1&&crossLine.points.length===4,'Intersection detection does not create named points');
      assert(model.labNewIntersections(crossLine,[],[0,0,500,500]).length===1&&model.labNewIntersections(crossLine,detected,[0,0,500,500]).length===0,'Automatic creation considers only new crossings inside sheet');
      crossLine.intersectionOptions={snap:false};assert(model.labSnap(crossLine,[100.7,199],5).kind!=='Intersection','Intersection snapping can be disabled independently');delete crossLine.intersectionOptions;
      const tangent={...model.labEmpty(true),points:[[100,100],[0,150],[200,150]],names:['A','B','C'],segments:[[1,2]],circles:[{i:0,r:50,construction:false}]};assert(model.labIntersections(tangent).length===1,'Tangency is deduplicated');
      const twoCircles={...model.labEmpty(true),points:[[100,100],[160,100]],names:['A','B'],circles:[{i:0,r:50,construction:false},{i:1,r:50,construction:false}]};assert(model.labIntersections(twoCircles).length===2,'Two circle intersections detected');twoCircles.circles[0].start=0;twoCircles.circles[0].sweep=90;assert(model.labIntersections(twoCircles).length===1,'Partial arc limits intersection to drawn sweep');
      const axesScene={...model.labEmpty(true),points:[[20,40],[80,100]],names:['A','B'],segments:[[0,1]],datum:{origin:[50,50],snapAxes:true}};assert(model.labIntersections(axesScene,{axes:true}).length===2&&model.labIntersections(axesScene).length===0,'Axis intersections require explicit axis snapping and are not automatic point candidates');
      const intersection=model.labSnap(crossLine,[100.7,199],5);assert(intersection.kind==='Intersection'&&Math.hypot(intersection.p[0]-100,intersection.p[1]-200)<1e-6,'Snap finds intersection behind first defining point');
      crossLine.points.push(intersection.p);crossLine.names.push('C');assert(model.labAngleArms(crossLine,4).length===4&&model.labAngleSectors(crossLine,4).length===8,'Infinite-line crossing exposes all four directions and their reflex counterparts');
      const measured=model.protractorReading(crossLine,{x:100,y:200,angle:90,hand:1,snap:true},89,1);assert(measured.kind==='Edge'&&Math.abs(measured.reading-90)<1e-6,'Protractor snaps to backward half of infinite line');
      const target=model.labMeasurementTarget(crossLine,{kind:'protractor',x:100,y:200,angle:90,reading:90,hand:1,size:170},1);assert(target&&model.labApplyMeasurement(crossLine,target),'Measured angle can reference backward half of infinite line');
      doc.querySelector('[data-ag-tool="expand"]').click();const show=doc.querySelector('[data-ag-intersection="show"]'),auto=doc.querySelector('[data-ag-intersection="auto"]');assert(!show.checked&&!auto.checked,'Intersection previews and automatic creation default off');
      doc.querySelector('[data-ag-tool="line"]').click();lineTap([60,250]);lineTap([650,250]);const crossing=cap().demo.labDrawing,expected=[225,250];assert(model.labIntersections(crossing).some(v=>Math.hypot(v.p[0]-expected[0],v.p[1]-expected[1])<.001)&&!crossing.points.some(p=>Math.hypot(p[0]-225,p[1]-250)<.001),'Crossing is detected but not defined by default');
      show.click();assert(work.querySelector('[data-ag-intersection-preview]'),'Optional intersection previews render');const previewDoc=P.createDocument();previewDoc.addCurrent(id,cap());assert(!P.renderItem(previewDoc.list()[0],false).querySelector('[data-ag-intersection-preview]'),'Preview markers are not published');
      doc.querySelector('[data-ag-tool="select"]').click();tapWork(expected);assert(cap().demo.labDrawing.points.some(p=>Math.hypot(p[0]-225,p[1]-250)<.001),'Selecting a visible crossing explicitly defines a point');doc.querySelector('[data-ag-tool="undo"]').click();show.click();
      doc.querySelector('[data-ag-tool="undo"]').click();assert(JSON.stringify(cap().demo.labDrawing.points)===original,'Undo restores drawing after explicit intersection');
      auto.click();doc.querySelector('[data-ag-tool="line"]').click();lineTap([60,250]);lineTap([650,250]);assert(cap().demo.labDrawing.points.some(p=>Math.hypot(p[0]-225,p[1]-250)<.001),'Opt-in auto creation defines newly drawn crossing');doc.querySelector('[data-ag-tool="erase"]').click();tapWork(expected);assert(!cap().demo.labDrawing.points.some(p=>Math.hypot(p[0]-225,p[1]-250)<.001),'Erasing automatic point does not recreate it');
      for(let i=0;i<2;i++)doc.querySelector('[data-ag-tool="undo"]').click();auto.click();doc.querySelector('[data-ag-tool="expand"]').click();assert(JSON.stringify(cap().demo.labDrawing.points)===original,'Intersection regression restores original fixture');



    }
    // A constructed angle must have permanent marks, even with measurements disabled.
    doc.querySelector('[data-ag-option="measure"]').click();
    doc.querySelector('[data-ag-tool="protractor"]').click();
    lineTap([450,150]);lineTap([650,150]);lineTap([590,10]);
    const angleDrawing=cap().demo.labDrawing;
    assert(angleDrawing.segments.some(e=>e.includes(1)&&e.includes(3)),'Protractor creates the missing baseline');
    assert(work.querySelector('[data-ag-angle-mark]')&&work.querySelector('[data-ag-angle-value]')?.textContent==='45°','Protractor retains 45 degree notation with measurements disabled');
    const vertex=work.querySelector('[data-ag-point-label="B"]');
    assert(vertex&&(+vertex.getAttribute('x')<450||+vertex.getAttribute('y')>150),'Vertex B label is outside the marked sector');
    const anglePaper=P.createDocument();anglePaper.addCurrent(id,cap());assert(P.renderItem(anglePaper.list()[0],false).querySelector('[data-ag-angle-mark]'),'Publishing retains construction angle notation');
    doc.querySelector('[data-ag-option="measure"]').click();
    const paperDimensions=P.createDocument();paperDimensions.addCurrent(id,cap());assert(P.renderItem(paperDimensions.list()[0],false).querySelector('[data-ag-dimension]'),'Published free construction retains its offset length labels');
    const sheetPaper=P.renderItem(paperDimensions.list()[0],false);assert(sheetPaper.getAttribute('data-ag-workspace-mm')==='297 210'&&!sheetPaper.querySelector('[data-ag-grid]'),'Publishing retains A4 landscape dimensions and plain paper');


    {
      const datumModel=()=>cap().demo.labDrawing,datumOrigin=JSON.stringify(datumModel().datum.origin),datumPoints=JSON.stringify(datumModel().points);
      assert(!work.querySelector('[data-ag-datum-axis]')&&!work.querySelector('[data-ag-datum-origin]')&&datumModel().datum.snapDirection,'Datum is saved but hidden by default');
      const model=win.TT99Goodies.angles,origin=datumModel().datum.origin,known=model.datumPoint(datumModel(),[2,-3]);assert(model.datumCoordinates(datumModel(),known).join(',')==='2,-3','Cartesian coordinates use centimetres with positive y upwards');
      doc.querySelector('[data-ag-tool="expand"]').click();const toggleDatum=key=>{const input=doc.querySelector('[data-ag-datum="'+key+'"]');input.click()};for(const k of ['axes','showOrigin','graduations','coordinates'])toggleDatum(k);
      assert(work.querySelectorAll('[data-ag-datum-axis]').length===2&&work.querySelector('[data-ag-datum-origin]')&&work.querySelector('[data-ag-datum-tick]')&&work.querySelector('[data-ag-point-label]').textContent.includes('('),'Optional coordinate display includes axes, origin, ticks and coordinates');
      const coordinateDoc=P.createDocument();coordinateDoc.addCurrent(id,cap());const coordinatePrint=P.renderItem(coordinateDoc.list()[0],false);assert(coordinatePrint.querySelectorAll('[data-ag-datum-axis]').length===2&&coordinatePrint.querySelector('[data-ag-point-label]').textContent.includes('('),'Published drawing preserves enabled coordinate display');
      for(const k of ['axes','showOrigin','graduations','coordinates'])toggleDatum(k);assert(!work.querySelector('[data-ag-datum-axis]')&&!work.querySelector('[data-ag-point-label]').textContent.includes('(')&&JSON.stringify(datumModel().points)===datumPoints,'Hiding coordinates never changes geometry');doc.querySelector('[data-ag-tool="expand"]').click();
      const initial=JSON.stringify(cap().demo.labDrawing.points),frame=fixture.frame,hostBoard=document.getElementById('gd-mixed-board'),hostViewport=document.getElementById('gd-board-viewport'),restore=frame.querySelector('[data-board-maximise]');
      api.select(fixture.record.id);restore.click();await tick(150);
      assert(frame.classList.contains('is-geometry-board')&&hostBoard.classList.contains('is-geometry-drawing'),'Free geometry maximises into a dedicated board');
      const rect=work.getBoundingClientRect(),vr=hostViewport.getBoundingClientRect(),matrix=work.getScreenCTM();
      assert(Math.abs(rect.width-vr.width)<3&&Math.abs(rect.height-vr.height)<3,'Drawing surface fills the entire whiteboard viewport');
      assert(Math.abs(matrix.a-matrix.d)<.001,'Full-screen geometry preserves equal horizontal and vertical scale');
      assert(JSON.stringify(cap().demo.labDrawing.points)===initial&&JSON.stringify(datumModel().datum.origin)===datumOrigin,'Entering full board preserves drawing points and datum');
      const palettes=[...doc.querySelectorAll('[data-ag-full-panel]')];assert(palettes.length===2&&!doc.querySelector('[data-ag-full-panel="Instrument help"]'),'Help is absent until requested');
      const helpButton=doc.querySelector('[data-ag-tool="help"]');helpButton.click();let help=doc.querySelector('[data-ag-full-panel="Instrument help"]');assert(help&&help.offsetWidth>0&&help.querySelector('.gd-ag-lab-guide ol li')&&help.querySelector('.gd-ag-full-panel-head').querySelectorAll('button').length===1,'Requested help opens with real guidance and only a close control');help.querySelector('[data-ag-close-panel]').click();assert(!doc.querySelector('[data-ag-full-panel="Instrument help"]')&&helpButton.getAttribute('aria-expanded')==='false','Closing help removes the panel rather than leaving an empty title');helpButton.click();help=doc.querySelector('[data-ag-full-panel="Instrument help"]');assert(help&&help.offsetWidth>0,'Help can be opened again');helpButton.click();assert(!doc.querySelector('[data-ag-full-panel="Instrument help"]'),'Help toggle dismisses the entire panel');
      const instrument=palettes[0],fold=instrument.querySelector('.gd-ag-full-panel-head button'),content=instrument.querySelector('.gd-ag-full-panel-content');fold.click();assert(content.hidden,'Floating panel collapses');fold.click();assert(!content.hidden,'Floating panel expands');
      const head=instrument.querySelector('.gd-ag-full-panel-head'),start=head.getBoundingClientRect(),oldLeft=instrument.getBoundingClientRect().left;
      for(const [type,x,y] of [['pointerdown',start.left+10,start.top+8],['pointermove',start.left+70,start.top+20],['pointerup',start.left+70,start.top+20]])head.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:44,button:0,clientX:x,clientY:y}));
      assert(instrument.getBoundingClientRect().left>oldLeft+20,'Floating instrument panel can be moved by touch');
      assert(head.querySelector('.gd-ag-panel-grip')&&win.getComputedStyle(content).overflowY==='auto','Floating panel has an explicit drag grip and independently scrollable content');
      const panelDock=doc.querySelector('[data-ag-full-panels]');instrument.querySelector('[data-ag-close-panel]').click();assert(instrument.hidden&&instrument.offsetWidth===0&&panelDock.textContent==='Show panels'&&!palettes[1].hidden,'Closing one floating panel leaves others visible');panelDock.click();assert(!instrument.hidden&&panelDock.textContent==='Hide panels','Show panels restores individually closed panel');
      doc.querySelector('[data-ag-tool="point"]').click();const dock=doc.querySelector('[data-ag-full-panels]');dock.click();assert(palettes.every(p=>p.hidden&&p.offsetWidth===0),'Hide panels clears the drawing area');
      const navigation=doc.querySelector('[data-ag-board-navigation]'),navigationRect=navigation.getBoundingClientRect();
      assert(navigation.parentElement.classList.contains('gd-ag-full-tools')&&navigationRect.width>0&&navigationRect.height>0&&navigation.querySelectorAll('button').length===4,'Independent navigation remains visible when construction palettes are hidden');
      const edge=[work.viewBox.baseVal.width-25,work.viewBox.baseVal.height-25];tapWork(edge);
      const drawn=cap().demo.labDrawing;assert(drawn.points.length===JSON.parse(initial).length+1&&Math.hypot(drawn.points.at(-1)[0]-edge[0],drawn.points.at(-1)[1]-edge[1])<2,'Draw near the far edge of the maximised board');
      assert(M.workspaceFits(drawn,drawn.workspace.w,drawn.workspace.h),'Expanded drawing extent is retained in saved model');
      dock.click();
      const applyGrid=value=>{doc.querySelector('[data-ag-tool="expand"]').click();const grid=doc.querySelector('[data-ag-workspace="grid"]');grid.value=value;grid.dispatchEvent(new win.Event('change',{bubbles:true}));doc.querySelector('[data-ag-workspace="apply"]').click()};
      const edgePoints=JSON.stringify(drawn.points),edgeBounds=work.getAttribute('viewBox');
      applyGrid('5');const gridded=cap().demo.labDrawing;
      assert(gridded.workspace.gridMm===5&&JSON.stringify(gridded.points)===edgePoints&&work.getAttribute('viewBox')===edgeBounds&&M.workspaceFits(gridded,gridded.workspace.w,gridded.workspace.h)&&JSON.stringify(gridded.datum.origin)===datumOrigin,'Grid-only change preserves expanded board, edge drawing and datum');
      assert(work.querySelector('#ag-full-grid')?.getAttribute('width')==='20','5 mm grid uses exact 20-unit spacing in full board');
      const frozenBoard=P.createDocument();frozenBoard.addCurrent(id,cap());const frozenItem=frozenBoard.list()[0],frozenData=JSON.stringify(frozenItem.data),frozenSvg=P.renderItem(frozenItem,false),frozenView=frozenSvg.viewBox.baseVal;
      assert(frozenItem.kind==='diagram'&&frozenView.width===gridded.workspace.w&&frozenView.height===gridded.workspace.h&&frozenSvg.getAttribute('data-ag-workspace-mm')===gridded.workspace.w/4+' '+gridded.workspace.h/4,'Publication uses actual expanded paper dimensions');
      assert(frozenSvg.querySelectorAll('[data-ag-point-label]').length===gridded.points.length,'All construction point labels survive full-board capture');
      const gridLines=[...frozenSvg.querySelectorAll('[data-ag-grid]')].filter(n=>n.getAttribute('x1')===n.getAttribute('x2'));
      assert(gridLines.length>2&&Number(gridLines[1].getAttribute('x1'))-Number(gridLines[0].getAttribute('x1'))===20,'Published expanded paper retains exact 5 mm grid');
      applyGrid('0');assert(!work.querySelector('[data-ag-grid]')&&cap().demo.labDrawing.workspace.gridMm===0,'Plain grid setting applies without cropping expanded board');
      doc.querySelector('[data-ag-tool="undo"]').click();restore.click();await tick(150);
      assert(!frame.classList.contains('is-geometry-board')&&!hostBoard.classList.contains('is-geometry-drawing'),'Restore leaves dedicated drawing mode');
      assert(work.viewBox.baseVal.width===1188&&work.viewBox.baseVal.height===840&&JSON.stringify(cap().demo.labDrawing.points)===initial&&JSON.stringify(datumModel().datum.origin)===datumOrigin,'Restore retains original A4 format, unchanged drawing and datum after undo');
      assert(!doc.querySelector('[data-ag-full-panel]')&&!doc.querySelector('[data-ag-board-navigation]')&&doc.querySelector('[data-ag-tool="point"]')&&doc.querySelectorAll('[data-ag-tool="pan"]').length===1,'Normal toolbar restored without duplicated controls');
      assert(JSON.stringify(frozenBoard.list()[0].data)===frozenData&&P.renderItem(frozenBoard.list()[0],false).querySelectorAll('[data-ag-point-label]').length===gridded.points.length,'Published full-board snapshot remains frozen after grid change, undo and restore');
      assert(P.answerSummary(frozenItem)===null&&P.pages([frozenItem],{teacher:true}).every(page=>page.getAttribute('data-worksheet-answer')!=='annex'),'Free construction does not create a spurious answer annex');
      const question=P.record(id,'challenge',M.generate({type:'build-square',enrichment:true})),mixed=P.pages([frozenItem,question],{teacher:true}),annex=mixed.filter(page=>page.getAttribute('data-worksheet-answer')==='annex'),numbers=annex.flatMap(page=>[...page.querySelectorAll('[data-pub-answer-number]')].map(n=>n.getAttribute('data-pub-answer-number')));
      assert(numbers.join(',')==='2'&&annex.some(page=>page.querySelector('[data-pub-answer-graphic="2"]')),'Mixed free construction and challenge retain correct answer numbering');
    }
    {
      const frame=fixture.frame,restore=frame.querySelector('[data-board-maximise]'),before=JSON.stringify(cap().demo.labDrawing);
      api.select(fixture.record.id);restore.click();await tick(150);
      const button=id=>doc.querySelector('[data-ag-tool="'+id+'"]'),view=()=>{const v=work.viewBox.baseVal;return [v.x,v.y,v.width,v.height]};
      const beforeView=view(),beforeScale=Math.hypot(work.getScreenCTM().a,work.getScreenCTM().b);
      button('zoom-out').click();assert(view()[2]>beforeView[2]&&Math.hypot(work.getScreenCTM().a,work.getScreenCTM().b)<beforeScale,'Zoom out changes the camera scale only');
      button('zoom-in').click();assert(Math.abs(view()[2]-beforeView[2])<.01,'Zoom in reverses zoom out');
      button('select').click();const rect=work.getBoundingClientRect(),startX=rect.left+20,startY=rect.top+20;
      for(const [type,x,y] of [['pointerdown',startX,startY],['pointermove',startX+rect.width*.7,startY+rect.height*.7],['pointerup',startX+rect.width*.7,startY+rect.height*.7]])work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:56,button:0,clientX:x,clientY:y}));
      assert(view()[0]<0&&view()[1]<0&&JSON.stringify(cap().demo.labDrawing)===before,'Dragging empty space in Select pans into negative coordinates without changing drawing or paper');
      const [x,y,w,h]=view(),centre=[x+w*.2,y+h*.2],r=Math.min(100,w*.12,h*.12),point=[centre[0]+r,centre[1]];
      button('compass').click();const normal=doc.querySelector('[data-ag-style="false"]'),construction=doc.querySelector('[data-ag-style="true"]');
      assert(!normal.closest('.gd-ag-lab-helpers').hidden,'New circle style is accessible before drawing');normal.click();
      const tap=p=>{previewPointer('pointerdown',p);previewPointer('pointerup',p)};tap(centre);
      const pendingCentre=JSON.stringify(cap().demo.labDrawing),pan=button('pan');
      pan.click();assert(pan.getAttribute('aria-pressed')==='true','Pan temporarily suspends active compass');
      const rr=work.getBoundingClientRect(),px=rr.left+rr.width*.5,py=rr.top+rr.height*.5;
      for(const [type,x,y] of [['pointerdown',px,py],['pointermove',px+20,py+12],['pointerup',px+20,py+12]])work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:61,button:0,clientX:x,clientY:y}));
      button('zoom-out').click();pan.click();
      assert(JSON.stringify(cap().demo.labDrawing)===pendingCentre&&button('compass').getAttribute('aria-pressed')==='true','Pan and zoom preserve pending compass centre and resume instrument');
      tap(point);
      const drawing=cap().demo.labDrawing,circle=drawing.circles.at(-1),actual=drawing.points[circle.i];
      assert(circle.construction===false&&Math.abs(circle.r-r)<2&&actual[0]<0&&actual[1]<0,'Normal circle can be drawn outside the original sheet');
      button('fit').click();const v=view(),bounds=M.labContentBounds(drawing);
      assert(v[0]<bounds[0]&&v[1]<bounds[1]&&v[0]+v[2]>bounds[2]&&v[1]+v[3]>bounds[3],'Fit includes the entire circle and all finite geometry');
      assert(JSON.stringify(cap().demo.labDrawing)===JSON.stringify(drawing),'Fit changes no drawing coordinates or styles');
      const rayModel=JSON.parse(JSON.stringify(drawing));rayModel.rays.push({i:circle.i,angle:45});assert(JSON.stringify(M.labContentBounds(rayModel))===JSON.stringify(bounds),'Infinite ray length has no influence on finite fit bounds');
      button('select').click();tapWork([actual[0]-circle.r,actual[1]]);construction.click();
      assert(cap().demo.labDrawing.circles.at(-1).construction===true,'Existing normal circle can become a construction circle');
      const centreCue=work.querySelector('[data-ag-point-centre="'+drawing.names[circle.i]+'"]');
      assert(centreCue&&centreCue.getAttribute('pointer-events')==='none','Selecting circle marks its exact centre without intercepting gestures');
      const checkCentre=()=>{const cue=work.querySelector('[data-ag-point-centre="'+drawing.names[circle.i]+'"]'),m=cue.transform.baseVal.getItem(0).matrix;assert(Math.hypot(m.e-actual[0],m.f-actual[1])<1e-3,'Centre crosshair coincides with stored geometry');const p=cue.querySelector('path'),span=p.getBBox().height*Math.hypot(work.getScreenCTM().a,work.getScreenCTM().b);assert(Math.abs(span-8)<.1,'Centre crosshair remains eight screen pixels wide')};
      checkCentre();button('zoom-in').click();checkCentre();button('zoom-out').click();checkCentre();
      const menu=doc.querySelector('[data-ag-selection-menu]');
      assert(menu.contains(normal)&&menu.contains(construction)&&getComputedStyle(menu).display!=='none','Selected circle style controls are local to the drawing');
      const red=menu.querySelector('[data-ag-ink="red"]');red.click();
      assert(cap().demo.labDrawing.circles.at(-1).colour==='red'&&cap().demo.labDrawing.circles.at(-1).construction===true,'Colour and construction style are independent');
      assert(work.querySelector('circle[stroke="#b42332"][stroke-dasharray="5 4"]'),'Selected construction circle retains red dashed stroke');
      normal.click();assert(cap().demo.labDrawing.circles.at(-1).construction===false&&cap().demo.labDrawing.circles.at(-1).colour==='red','Normal style preserves selected colour');
      const inkDoc=P.createDocument();inkDoc.addCurrent(id,cap());
      assert(P.renderItem(inkDoc.list()[0],false).querySelector('circle[stroke="#b42332"]'),'Published circle preserves teaching colour');
      menu.querySelector('[data-ag-ink="default"]').click();assert(!cap().demo.labDrawing.circles.at(-1).colour,'Default restores legacy ink');
      button('undo').click();assert(cap().demo.labDrawing.circles.at(-1).colour==='red','Undo restores colour');
      button('undo').click();button('undo').click();button('undo').click();
      assert(JSON.stringify(cap().demo.labDrawing.circles.at(-1))===JSON.stringify(circle),'Undo all four style and colour edits restores the original circle');
      const signed=P.createDocument();signed.addCurrent(id,cap());const printed=P.renderItem(signed.list()[0],false),pv=printed.viewBox.baseVal;
      assert(pv.x<=actual[0]-circle.r&&pv.y<=actual[1]-circle.r&&pv.x+pv.width>=actual[0]+circle.r&&pv.y+pv.height>=actual[1]+circle.r,'Published expanded board includes negative circle extent');
      button('undo').click(); // Undo the circle and centre atomically.
      restore.click();await tick(150);
      assert(JSON.stringify(cap().demo.labDrawing.points)===JSON.stringify(JSON.parse(before).points),'Undo and restore return to original geometry after camera navigation');
    }
    const modePicker=doc.getElementById('ag-mode');
    assert(modePicker.querySelectorAll('optgroup').length===2&&modePicker.querySelector('optgroup[label="Geometry workspaces"]').children.length===2,'Geometry workspaces are unified construction and constrained loci');
    const setGeometryMode=value=>{const el=doc.getElementById('ag-mode');el.value=value;el.dispatchEvent(new win.Event('change',{bubbles:true}))};
    const movement=doc.querySelector('[data-ag-option="movement"]'),beforeMove=JSON.stringify(cap().demo.labDrawing.points);
    assert(movement&&!movement.checked&&doc.querySelector('[data-ag-tool="move"]').hidden,'Fixed drawing starts with movement disabled');
    movement.click();await tick();
    const motion=doc.querySelector('.gd-ag-lab-canvas');
    assert(!doc.querySelector('[data-ag-tool="move"]').hidden&&!doc.querySelector('[data-ag-tool="trace"]').hidden&&JSON.stringify(cap().demo.labDrawing.points)===beforeMove,'Enabling movement preserves drawing and enables tracing');
    const motionPointer=(type,p)=>{const v=new win.DOMPoint(...p).matrixTransform(motion.getScreenCTM());motion.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:32,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,clientX:v.x,clientY:v.y}))};
    assert(doc.querySelector('[data-ag-tool="select"]').getAttribute('aria-pressed')==='true','Direct manipulation is the default after enabling movement');
    motionPointer('pointerdown',[450,150]);motionPointer('pointerup',[450,150]);const selectedTrace=doc.querySelector('[data-ag-tool="selected-trace"]');assert(!selectedTrace.hidden,'Tapping point exposes contextual trace action');selectedTrace.click();
    assert(JSON.stringify(cap().demo.labDrawing.points)===beforeMove,'Selecting and enabling trace does not move a point');motionPointer('pointerdown',[450,150]);motionPointer('pointermove',[420,230]);motionPointer('pointermove',[400,300]);motionPointer('pointerup',[400,300]);
    const moved=cap().demo.labDrawing;const cue=motion.querySelector('[data-ag-point-centre="'+moved.names[1]+'"]');assert(cue&&Math.hypot(cue.transform.baseVal.getItem(0).matrix.e-moved.points[1][0],cue.transform.baseVal.getItem(0).matrix.f-moved.points[1][1])<1e-3,'Centre cue follows moved point exactly');assert(Math.hypot(moved.points[1][0]-400,moved.points[1][1]-300)<.1&&moved.segments.length===angleDrawing.segments.length,'Free drag changes existing connected geometry');
    assert(motion.querySelector('[data-ag-trace]'),'Free movement leaves selected point trace');
    const motionDraft=P.createDocument();motionDraft.addCurrent(id,cap());const motionItem=motionDraft.list()[0],traceSvg=P.renderItem(motionItem,false);
    assert(traceSvg.querySelector('[data-ag-trace]'),'Free trace survives publication');
    assert(!traceSvg.querySelector('[data-ag-point-centre]'),'Temporary centre cues do not pollute printed drawings');
    assert([...traceSvg.querySelectorAll('[data-ag-trace]')].map(n=>n.getAttribute('points')).join('|')===Object.values(moved.traces).flatMap(trail=>M.traceParts(trail).map(pts=>pts.map(p=>p.join(',')).join(' '))).join('|'),'Published free-motion traces retain actual recorded coordinates');
    assert(P.answerSummary(motionItem)===null,'Free motion remains an illustration rather than an assessed challenge');
    movement.click();await tick();assert(doc.querySelector('[data-ag-tool="move"]').hidden&&JSON.stringify(cap().demo.labDrawing.points)===JSON.stringify(moved.points),'Disabling movement preserves the same scene');
    setGeometryMode('loci');await tick();
    const checkDynamicControls=()=>{
      for(const bar of doc.querySelectorAll('.gd-ag-dynamic-controls')){
        if(!bar.getBoundingClientRect().width||!bar.getBoundingClientRect().height)continue;
        const r=bar.getBoundingClientRect(),choice=bar.querySelector(':scope > select'),hint=bar.querySelector(':scope > .gd-ag-inspect-message');
        if(choice){const b=choice.getBoundingClientRect();assert(b.width>=r.width-24&&b.right<=r.right+1,'Dynamic selector occupies its own row without overflow')}
        if(hint){const b=hint.getBoundingClientRect();assert(b.width>=r.width-24&&b.right<=r.right+1,'Dynamic instruction has a dedicated full-width row')}
        for(const b of bar.querySelectorAll('.gd-ag-inspect-btn')){if(!b.getBoundingClientRect().height)continue;assert(b.classList.contains('gd-btn')&&b.getBoundingClientRect().right<=r.right+1,'Dynamic action uses shared compact button and remains within panel')}
      }
    };
    checkDynamicControls();
    const locusTap=(type,p)=>{const surface=doc.querySelector('[data-ag-locus-point="P"]').closest('svg').parentElement,v=new win.DOMPoint(...p).matrixTransform(surface.querySelector('svg').getScreenCTM());surface.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:33,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,clientX:v.x,clientY:v.y}))};
    doc.querySelector('[data-ag-locus-action="midpoint"]').click();assert(doc.querySelector('[data-ag-locus-action="midpoint"]').getAttribute('aria-pressed')==='true','Midpoint toggle exposes active state');
    const initialPoints=JSON.stringify(M.locusPoints(cap().demo.locusState));
    for(const [name,p] of [['P',[540,220]],['M',[470,220]]]){
      locusTap('pointerdown',p);locusTap('pointerup',p);
      const local=doc.querySelector('[data-ag-point-trace="toggle"]');assert(local&&local.getAttribute('aria-label')==='Start tracing '+name,'Tap exposes local trace action: '+name);local.click();
      assert(cap().demo.locusState.traceNames.includes(name)&&doc.querySelector('[data-ag-point-trace="toggle"]').getAttribute('aria-pressed')==='true','Local tracing activates without mode switch');
    }
    assert(JSON.stringify(M.locusPoints(cap().demo.locusState))===initialPoints,'Tapping points and activating trace does not move geometry');
    assert(doc.querySelector('[data-ag-locus-action="trace"]').getAttribute('aria-pressed')==='false','Global trace mode is not needed');
    locusTap('pointerdown',[540,220]);locusTap('pointermove',[400,70]);locusTap('pointermove',[260,220]);locusTap('pointerup',[260,220]);
    {
      const frame=fixture.frame,restore=frame.querySelector('[data-board-maximise]'),initial=JSON.stringify(cap().demo.locusState),hostViewport=document.getElementById('gd-board-viewport');
      api.select(fixture.record.id);restore.click();await tick(150);
      let surface=doc.querySelector('[data-ag-dynamic-workspace]'),svg=surface.querySelector('svg'),rect=svg.getBoundingClientRect(),vr=hostViewport.getBoundingClientRect(),matrix=svg.getScreenCTM();
      assert(frame.classList.contains('is-geometry-board')&&surface.dataset.agFullActive==='true','Preset dynamic geometry enters dedicated drawing mode');
      assert(Math.abs(rect.width-vr.width)<3&&Math.abs(rect.height-vr.height)<3&&Math.abs(matrix.a-matrix.d)<.001,'Dynamic board fills viewport without geometric distortion');
      assert(JSON.stringify(cap().demo.locusState)===initial,'Maximising preserves dynamic state and traces');
      const dynamicPalettes=[...doc.querySelectorAll('[data-ag-dynamic-panel]')],primary=dynamicPalettes[0],secondary=dynamicPalettes[1],header=primary.querySelector('.gd-ag-full-panel-head'),fold=header.querySelector('button'),body=primary.querySelector('.gd-ag-full-panel-content'),start=header.getBoundingClientRect(),oldLeft=primary.getBoundingClientRect().left;
      fold.click();assert(body.hidden&&fold.getAttribute('aria-expanded')==='false'&&fold.getAttribute('aria-label')==='Expand Dynamic geometry','Dynamic palette uses accessible shared collapse');fold.click();assert(!body.hidden&&fold.getAttribute('aria-expanded')==='true','Dynamic palette expands');
      for(const [type,x,y] of [['pointerdown',start.left+10,start.top+8],['pointermove',start.left+70,start.top+20],['pointerup',start.left+70,start.top+20]])header.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:46,button:0,clientX:x,clientY:y}));
      assert(primary.getBoundingClientRect().left>oldLeft+20&&Number(primary.style.zIndex)>Number(secondary.style.zIndex),'Dynamic palette moves by touch and rises above other panels');
      const dock=doc.querySelector('[data-ag-full-panels]');dock.click();assert(dynamicPalettes.every(p=>p.hidden)&&dock.getAttribute('aria-expanded')==='false','Dynamic palettes can be hidden');
      const persistent=doc.querySelector('[data-ag-board-navigation]'),pr=persistent.getBoundingClientRect(),stateWithHidden=JSON.stringify(cap().demo.locusState),widthBeforeHidden=surface.querySelector('svg').viewBox.baseVal.width;
      assert(pr.width>0&&pr.height>0&&persistent.querySelectorAll('button').length===4&&!persistent.closest('[data-ag-dynamic-panel]'),'Independent camera controls remain accessible with dynamic palettes hidden');
      persistent.querySelector('[data-ag-nav="zoom-out"]').click();assert(surface.querySelector('svg').viewBox.baseVal.width>widthBeforeHidden&&JSON.stringify(cap().demo.locusState)===stateWithHidden,'Hidden-panel navigation changes only the camera');
      persistent.querySelector('[data-ag-nav="zoom-in"]').click();dock.click();assert(dock.getAttribute('aria-expanded')==='true'&&!primary.hidden,'Dynamic palettes can be restored');

      const nav=id=>doc.querySelector('[data-ag-nav="'+id+'"]'),cameraView=()=>{const v=surface.querySelector('svg').viewBox.baseVal;return [v.x,v.y,v.width,v.height]},beforeNav=cameraView(),stateBeforeNav=JSON.stringify(cap().demo.locusState);
      nav('zoom-out').click();assert(cameraView()[2]>beforeNav[2],'Preset board zooms out');
      nav('zoom-in').click();assert(Math.abs(cameraView()[2]-beforeNav[2])<.02,'Preset zoom in restores scale');
      function verifyDynamicMouse(label){
        const r=surface.getBoundingClientRect(),x=r.left+r.width*.33,y=r.top+r.height*.41,state=JSON.stringify(cap().demo.locusState),before=cameraView(),world=e=>new win.DOMPoint(e.clientX,e.clientY).matrixTransform(surface.querySelector('svg').getScreenCTM().inverse()),wheel=deltaY=>new win.WheelEvent('wheel',{bubbles:true,cancelable:true,clientX:x,clientY:y,deltaY});
        for(const delta of [-100,100]){
          const e=wheel(delta),p=world(e),width=cameraView()[2];surface.dispatchEvent(e);const q=world(e);
          assert(Math.hypot(q.x-p.x,q.y-p.y)<.05&& (delta<0?cameraView()[2]<width:cameraView()[2]>width),label+' wheel zoom anchors at actual cursor');
        }
        assert(Math.abs(cameraView()[2]-before[2])<.05&&JSON.stringify(cap().demo.locusState)===state,label+' wheel round trip preserves drawing');
        const p=surface.querySelector('svg').getScreenCTM(),panState=nav('pan').getAttribute('aria-pressed'),origin=cameraView();
        for(const [type,dx,dy] of [['pointerdown',0,0],['pointermove',35,20],['pointerup',75,45]])surface.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'mouse',pointerId:159,button:type==='pointerdown'||type==='pointerup'?1:0,buttons:type==='pointerup'?0:4,clientX:x+dx,clientY:y+dy}));
        const moved=cameraView();assert(Math.abs(moved[0]-origin[0]+75/p.a)<.1&&Math.abs(moved[1]-origin[1]+45/p.d)<.1,label+' middle-button pan uses final release displacement');
        assert(JSON.stringify(cap().demo.locusState)===state&&nav('pan').getAttribute('aria-pressed')===panState,label+' middle pan changes no constraints, traces or selected navigation tool');
      }
      verifyDynamicMouse('Preset dynamic geometry');nav('fit').click();
      const beforeTouch=cameraView(),r=surface.getBoundingClientRect(),cx=r.left+r.width*.1,cy=r.top+r.height*.1;
      for(const [type,x,y] of [['pointerdown',cx,cy],['pointermove',cx+r.width*.4,cy+r.height*.4],['pointerup',cx+r.width*.4,cy+r.height*.4]])surface.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:59,button:0,clientX:x,clientY:y}));
      assert(cameraView()[0]<beforeTouch[0]&&cameraView()[1]<beforeTouch[1]&&JSON.stringify(cap().demo.locusState)===stateBeforeNav,'Dragging empty dynamic canvas pans without selecting Pan, preserving constraint and traces');
      nav('fit').click();const fitView=cameraView(),fitBounds=M.locusFitBounds(cap().demo.locusState);
      assert(fitView[0]<=fitBounds[0]+.02&&fitView[1]<=fitBounds[1]+.02&&fitView[0]+fitView[2]>=fitBounds[0]+fitBounds[2]-.02&&fitView[1]+fitView[3]>=fitBounds[1]+fitBounds[3]-.02,'Preset Fit includes finite geometry and traces');
      const choose=doc.querySelector('[data-ag-locus-preset]');choose.value='custom';choose.dispatchEvent(new win.Event('change',{bubbles:true}));await tick(150);
      surface=doc.querySelector('[data-ag-dynamic-workspace]');assert(surface.dataset.agFullActive==='true'&&frame.classList.contains('is-geometry-board'),'Switching to custom geometry retains full-board mode');checkDynamicControls();
      const customSvg=surface.querySelector('svg'),{x,y,width:w,height:h}=customSvg.viewBox.baseVal,p=[x+w-25,y+h-25],v=new win.DOMPoint(...p).matrixTransform(customSvg.getScreenCTM());
      assert([x,y,w,h,v.x,v.y].every(Number.isFinite)&&w>50&&h>50,'Custom full-board SVG has valid bounds and screen coordinates');doc.querySelector('[data-ag-custom-action="add"]').click();
      surface.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',pointerId:45,button:0,clientX:v.x,clientY:v.y}));
      const saved=cap().demo.locusState;assert(saved.nodes.length===1&&Math.hypot(saved.nodes[0].at[0]-p[0],saved.nodes[0].at[1]-p[1])<2,'Custom points can be placed near full-board edge');
      verifyDynamicMouse('Custom dynamic geometry');nav('fit').click();
      const [bx,by,bw,bh]=M.customBounds(saved);assert(p[0]>=bx&&p[0]<=bx+bw&&p[1]>=by&&p[1]<=by+bh,'Saved custom geometry bounds retain edge point');
      nav('zoom-out').click();const wide=cameraView();nav('fit').click();const fitted=cameraView();
      assert(fitted[2]<wide[2]&&p[0]>=fitted[0]&&p[0]<=fitted[0]+fitted[2]&&p[1]>=fitted[1]&&p[1]<=fitted[1]+fitted[3]&&JSON.stringify(cap().demo.locusState)===JSON.stringify(saved),'Custom Fit focuses on actual construction rather than default paper');
      const lineModel=M.customInitial(),a=M.customAppend(lineModel,'free',[],{at:[-500,-300]}),b=M.customAppend(lineModel,'free',[],{at:[-300,-300]});
      const finite=M.customBounds(lineModel,40,true);M.customAppend(lineModel,'line',[a,b],{});
      assert(JSON.stringify(M.customBounds(lineModel,40,true))===JSON.stringify(finite),'Infinite custom lines do not expand finite Fit bounds');
      restore.click();await tick(150);assert(!frame.classList.contains('is-geometry-board')&&!doc.querySelector('[data-ag-dynamic-panel]')&&JSON.stringify(cap().demo.locusState)===JSON.stringify(saved),'Restoring custom geometry retains drawing and removes floating chrome');
      G.lessonState.restore(id,{...G.lessonState.capture(id),model:{...cap(),locusState:JSON.parse(initial),demo:{...cap().demo,locusState:JSON.parse(initial)}}});await tick(100);
    }
    const ls=cap().demo.locusState;
    assert(Math.abs(Math.hypot(ls.p[0]-400,ls.p[1]-220)-140)<1e-7,'Constrained point preserves exact radius');
    assert(doc.querySelector('[data-ag-locus-trace="P"]')&&doc.querySelector('[data-ag-locus-trace="M"]'),'Selected driver and dependent midpoint leave separate traces');
    const lociDraft=P.createDocument();lociDraft.addCurrent(id,cap());assert(P.renderItem(lociDraft.list()[0],false).querySelectorAll('[data-ag-locus-trace]').length===2,'Locus traces publish as vector graphics');
    {
      const model=win.TT99Goodies.angles;
      const ellipse=model.locusInitial('ellipse',{major:5,minor:4});ellipse.traceNames=['P','M'];
      const ellipseAt=a=>[400+200*Math.cos(a*Math.PI/180),220+160*Math.sin(a*Math.PI/180)];
      for(let turn=0;turn<3;turn++)for(let a=45;a<=360;a+=45)model.locusTraceMove(ellipse,ellipseAt(a));
      for(let a=315;a>=180;a-=45)model.locusTraceMove(ellipse,ellipseAt(a));
      const ellipseParts=model.traceParts(ellipse.traces.P);assert(ellipseParts.length===1&&ellipseParts[0].length>100,'Repeated rapid ellipse revolutions and reversal retain a continuous sampled trace');
      for(const part of ellipseParts)for(let i=1;i<part.length;i++){
        const p=part[i-1],q=part[i],mid=p.map((x,j)=>(x+q[j])/2),error=Math.abs(((mid[0]-400)/200)**2+((mid[1]-220)/160)**2-1);
        assert(error<.003,'Ellipse trace contains no long false interior chords');
      }
      const focus=model.locusPreset('ellipse',ellipse.params).anchors.A;
      assert(ellipse.traces.M.every(p=>Math.abs(((2*p[0]-focus[0]-400)/200)**2+((2*p[1]-focus[1]-220)/160)**2-1)<1e-6),'Midpoint trace stays on its corresponding constrained locus');
      model.locusTraceMove(ellipse,ellipseAt(0));assert(ellipse.traces.P.at(-1)===null,'Ambiguous half-turn ends trace rather than inventing a path');
      model.locusTraceMove(ellipse,ellipseAt(45));assert(model.traceParts(ellipse.traces.P).length===2,'Tracing resumes after discontinuity');
      const parallel=model.locusInitial('parallel');parallel.traceNames=['P'];model.locusTraceMove(parallel,[500,100]);model.locusTraceMove(parallel,[500,340]);model.locusTraceMove(parallel,[600,340]);assert(model.traceParts(parallel.traces.P).length===2&&model.traceParts(parallel.traces.P).every(part=>part.every(p=>p[1]===part[0][1])),'Parallel branches are never joined by false traces');
      const bisector=model.locusInitial('angleBisector');bisector.traceNames=['P'];model.locusTraceMove(bisector,[450,170]);model.locusTraceMove(bisector,[500,320]);assert(bisector.traces.P.at(-1)===null,'Angle-bisector branch switch breaks trace');
      for(const kind of Object.keys(model.LOCUS_PRESETS)){
        const st=model.locusInitial(kind);st.traceNames=['P','M'];for(const target of [[700,50],[100,400],[400,50],[400,400],[500,300]])model.locusTraceMove(st,target);
        assert(Object.values(st.traces).every(path=>path.every(p=>p===null||p.every(Number.isFinite))),'Rapid trace samples are finite: '+kind);
        assert(Math.hypot(...model.locusPoints(st).P.map((x,i)=>x-st.p[i]))<1e-6,'Final driver remains on its constraint: '+kind);
      }
      for(const kind of Object.keys(model.LOCUS_PRESETS)){
        const params=model.locusParameters(kind,Object.fromEntries((model.LOCUS_PARAMETERS[kind]||[]).map(([id,,min,max])=>[id,max]))),st=model.locusInitial(kind,params);st.showLocus=true;st.showMidpoint=true;
        for(const target of [[700,50],[100,400],[400,50],[400,400]]){
          st.p=model.locusProject(kind,target,st.p,params);
          const svg=P.renderItem(P.record(id,'diagram',{type:'diagram',mode:'loci',locusState:st}),false),v=svg.viewBox.baseVal;
          const captions=[...svg.querySelectorAll('[data-ag-locus-caption]')];assert(captions.length>=2,'Locus publication includes explanation: '+kind);
          const capTop=Number(captions[0].getAttribute('y'))-29;
          const inside=(x,y,rx=0,ry=rx)=>x-rx>=v.x&&x+rx<=v.x+v.width&&y-ry>=v.y&&y+ry<capTop;
          for(const c of svg.querySelectorAll('circle,ellipse')){const n=k=>Number(c.getAttribute(k)),rx=c.tagName==='ellipse'?n('rx'):n('r'),ry=c.tagName==='ellipse'?n('ry'):rx;assert(inside(n('cx'),n('cy'),rx,ry),'Published locus circle/ellipse fits above captions: '+kind)}
          for(const line of svg.querySelectorAll('line')){const n=k=>Number(line.getAttribute(k));assert(inside(n('x1'),n('y1'))&&inside(n('x2'),n('y2')),'Published locus line fits above captions: '+kind)}
          assert(Number(captions.at(-1).getAttribute('y'))<v.y+v.height,'Locus caption fits printable bounds');
        }
      }
      const st=model.customInitial();model.customAppend(st,'free',[],{at:[1050,620]});
      const svg=P.renderItem(P.record(id,'diagram',{type:'diagram',mode:'loci',locusState:st}),false),v=svg.viewBox.baseVal;
      assert(v.x+v.width>=1098&&v.y+v.height>=668&&svg.querySelector('[data-ag-custom-point]'),'Custom publication retains extended edge point and label margin');
    }
    const preset=doc.querySelector('[data-ag-locus-preset]');preset.value='bisector';preset.dispatchEvent(new win.Event('change',{bubbles:true}));
    locusTap('pointerdown',[400,100]);locusTap('pointermove',[630,320]);locusTap('pointerup',[630,320]);
    assert(Math.abs(cap().demo.locusState.p[0]-400)<1e-7,'Equidistant point moves along its perpendicular bisector');
    {
      const prior=JSON.stringify(cap().demo.locusState),p=cap().demo.locusState.p;
      locusTap('pointerdown',p);locusTap('pointermove',[400,180]);locusTap('pointercancel',[400,180]);assert(JSON.stringify(cap().demo.locusState)===prior,'Interrupted locus drag restores position and traces');
      locusTap('pointerdown',p);locusTap('pointerup',[400,180]);assert(Math.abs(cap().demo.locusState.p[1]-180)<1e-6,'Locus release-only movement updates exact constrained position');
    }
    {
      const model=win.TT99Goodies.angles,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-6;
      for(const kind of Object.keys(model.LOCUS_PRESETS)){
        const state=model.locusInitial(kind);preset.value=kind;preset.dispatchEvent(new win.Event('change',{bubbles:true}));
        assert(doc.querySelector('[data-ag-locus-point="P"]'),'Locus preset mounts: '+kind);
        if(model.locusPreset(kind).guides.length){doc.querySelector('[data-ag-locus-action="guide"]').click();assert(doc.querySelector('[data-ag-locus-guide]'),'Locus reveal renders: '+kind)}
        for(let x=100;x<=700;x+=50)for(let y=50;y<=400;y+=50){
          state.p=model.locusProject(kind,[x,y],state.p);const p=model.locusPoints(state);
          assert(Object.values(p).every(q=>q.every(Number.isFinite)),'Finite dependent geometry: '+kind);
          if(kind==='circle')assert(near(dist(p.P,p.O),140),'Constant circle radius');
          if(kind==='bisector')assert(near(dist(p.P,p.A),dist(p.P,p.B)),'Equal point distances');
          if(kind==='parallel')assert(near(dist(p.P,p.F),120),'Fixed perpendicular distance');
          if(kind==='angleBisector')assert(near(dist(p.P,p.F),dist(p.P,p.G)),'Equal perpendicular distances');
          if(kind==='ellipse')assert(near(dist(p.P,p.A)+dist(p.P,p.B),400),'Constant ellipse focal sum');
          if(kind==='fixedAngle')assert(Math.abs((p.A[0]-p.P[0])*(p.B[0]-p.P[0])+(p.A[1]-p.P[1])*(p.B[1]-p.P[1]))<1e-6,'Right angle remains invariant');
          if(kind==='reflection')assert(near(p.P[0]+p.Q[0],800)&&near(p.P[1],p.Q[1]),'Reflection preserves symmetry');
        }
      }
    }
    {
      const model=win.TT99Goodies.angles,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-6;
      for(const kind of Object.keys(model.LOCUS_PARAMETERS)){
        const defs=model.LOCUS_PARAMETERS[kind];
        for(const factor of [0,.5,1]){
          const params=model.locusParameters(kind,Object.fromEntries(defs.map(([id,,min,max])=>[id,min+(max-min)*factor]))),st=model.locusInitial(kind,params);
          for(let x=100;x<=700;x+=100)for(let y=50;y<=400;y+=50){
            st.p=model.locusProject(kind,[x,y],st.p,params);const p=model.locusPoints(st);
            assert(Object.values(p).every(q=>q.every(Number.isFinite)),'Configurable locus finite: '+kind);
            if(kind==='circle')assert(near(dist(p.P,p.O),40*params.radius),'Adjustable radius');
            if(kind==='bisector')assert(near(dist(p.P,p.A),dist(p.P,p.B))&&near(dist(p.A,p.B),40*params.separation),'Adjustable bisector anchors');
            if(kind==='parallel')assert(near(dist(p.P,p.F),40*params.distance),'Adjustable parallel distance');
            if(kind==='angleBisector')assert(near(dist(p.P,p.F),dist(p.P,p.G)),'Adjustable angle bisectors');
            if(kind==='ellipse')assert(near(dist(p.P,p.A)+dist(p.P,p.B),80*params.major),'Adjustable ellipse focal sum');
            if(kind==='fixedAngle')assert(Math.abs((p.A[0]-p.P[0])*(p.B[0]-p.P[0])+(p.A[1]-p.P[1])*(p.B[1]-p.P[1]))<1e-6,'Adjustable diameter right angle');
            if(kind==='reflection')assert(near(p.P[0]+p.Q[0],80*params.axis)&&near(p.P[1],p.Q[1]),'Adjustable mirror axis');
          }
        }
      }
      preset.value='circle';preset.dispatchEvent(new win.Event('change',{bubbles:true}));
      doc.querySelector('[data-ag-locus-action="settings"]').click();
      const radiusControl=doc.querySelector('[data-ag-locus-parameter="radius"]');radiusControl.value='2';
      doc.querySelector('[data-ag-locus-action="apply"]').click();
      const saved=cap().demo.locusState;assert(saved.params.radius===2&&near(dist(model.locusPoints(saved).P,model.locusPoints(saved).O),80),'Dimensions apply and persist in snapshot');
      assert(!Object.keys(saved.traces).length,'Changing dimensions clears stale traces');
    }
    {
      const model=win.TT99Goodies.angles,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-6;
      const dot=(a,b,c)=>(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]);
      for(const kind of ['rectangle','areaRectangle','perimeterRectangle','isosceles','rhombus','rightTriangle']){
        for(const factor of [0,.5,1]){
          const params=model.locusParameters(kind,Object.fromEntries(model.LOCUS_PARAMETERS[kind].map(([id,,min,max])=>[id,min+(max-min)*factor]))),st=model.locusInitial(kind,params);
          for(let x=100;x<=700;x+=75)for(let y=50;y<=400;y+=50){
            st.p=model.locusProject(kind,[x,y],st.p,params);const p=model.locusPoints(st);
            assert(Object.values(p).every(q=>q.every(Number.isFinite)&&q[0]>=65&&q[0]<=735&&q[1]>=10&&q[1]<=412),'Constrained shape fits drawing space: '+kind);
            if(['rectangle','areaRectangle','perimeterRectangle'].includes(kind)){
              const w=dist(p.A,p.B),h=dist(p.B,p.P);
              assert(w>0&&h>0&&near(w,dist(p.C,p.P))&&near(h,dist(p.A,p.C))&&near(dot(p.A,p.B,p.P),0)&&near(dot(p.B,p.P,p.C),0)&&near(dot(p.P,p.C,p.A),0)&&near(dot(p.C,p.A,p.B),0),'All rectangle properties remain true');
              if(kind==='areaRectangle')assert(near(w*h/1600,params.area),'Area remains constant');
              if(kind==='perimeterRectangle')assert(near(2*(w+h)/40,params.perimeter),'Perimeter remains constant');
            }
            if(kind==='isosceles')assert(near(dist(p.A,p.P),dist(p.B,p.P)),'Isosceles equal sides preserved');
            if(kind==='rhombus')assert([dist(p.A,p.B),dist(p.B,p.P),dist(p.P,p.C),dist(p.C,p.A)].every(v=>near(v,40*params.side)),'Rhombus retains four equal sides');
            if(kind==='rightTriangle')assert(near(dot(p.B,p.A,p.P),0),'Right triangle retains perpendicular sides');
          }
        }
        preset.value=kind;preset.dispatchEvent(new win.Event('change',{bubbles:true}));
        assert(doc.querySelector('[data-ag-constrained-shape="'+kind+'"]'),'Constrained shape mounts: '+kind);
        const shapeDraft=P.createDocument();shapeDraft.addCurrent(id,cap());assert(P.renderItem(shapeDraft.list()[0],false).querySelector('[data-ag-constrained-shape="'+kind+'"]'),'Constrained shape publishes as vector graphic: '+kind);
      }
    }
    {
      const model=win.TT99Goodies.angles,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-6,dot=(a,b,c)=>(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]);
      for(const kind of ['tangent','externalTangents','circleChord','circleIntersection','circleTangency','internalTangency']){
        for(const factor of [0,.5,1]){
          const params=model.locusParameters(kind,Object.fromEntries(model.LOCUS_PARAMETERS[kind].map(([id,,min,max])=>[id,min+(max-min)*factor]))),st=model.locusInitial(kind,params),r=40*params.radius;
          for(let x=100;x<=700;x+=100)for(let y=50;y<=400;y+=50){
            st.p=model.locusProject(kind,[x,y],st.p,params);const p=model.locusPoints(st);
            assert(Object.values(p).every(q=>q.every(Number.isFinite)),'Circle dependency remains finite: '+kind);
            if(kind==='tangent')assert(near(dist(p.O,p.P),r)&&near(dot(p.O,p.P,p.A),0)&&near(dot(p.O,p.P,p.B),0),'Tangent stays perpendicular at contact');
            if(kind==='externalTangents')assert(near(dist(p.O,p.T),r)&&near(dist(p.O,p.U),r)&&near(dist(p.P,p.T),dist(p.P,p.U))&&near(dot(p.O,p.T,p.P),0)&&near(dot(p.O,p.U,p.P),0),'Both external tangents are exact and equal');
            if(kind==='circleChord')assert(near(dist(p.O,p.A),r)&&near(dist(p.O,p.B),r)&&near(dist(p.A,p.P),dist(p.B,p.P))&&near(dot(p.O,p.P,p.B),0),'Chord bisected by perpendicular');
            if(kind==='circleIntersection')assert([p.T,p.U].every(q=>near(dist(p.O,q),r)&&near(dist(p.P,q),40*params.secondRadius)),'Both circle intersections lie on both boundaries');
            if(['circleTangency','internalTangency'].includes(kind))assert(near(dist(p.O,p.T),r)&&near(dist(p.P,p.T),40*params.secondRadius)&&near(dist(p.O,p.P),kind==='internalTangency'?r-40*params.secondRadius:r+40*params.secondRadius),'Circle tangency preserves exact contact');
          }
        }
        preset.value=kind;preset.dispatchEvent(new win.Event('change',{bubbles:true}));
        assert(doc.querySelector('[data-ag-constraint-circle]'),'Circle relationship renders: '+kind);
        if(kind==='tangent'||kind==='externalTangents')assert(doc.querySelector('[data-ag-constraint-right-angle]'),'Tangent radius right-angle notation renders');
        const circleDraft=P.createDocument();circleDraft.addCurrent(id,cap());assert(P.renderItem(circleDraft.list()[0],false).querySelector('[data-ag-constraint-circle]'),'Circle relationship publishes as vector graphic: '+kind);
      }
    }
    {
      const model=win.TT99Goodies.angles,st=model.customInitial(),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-6,dot=(a,b,c)=>(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]);
      const O=model.customAppend(st,'free',[],{at:[350,220]}),R=model.customAppend(st,'free',[],{at:[450,220]}),P0=model.customAppend(st,'onCircle',[O,R],{at:[350,120]}),Q=model.customAppend(st,'tangentDirection',[O,P0],{value:2}),M=model.customAppend(st,'midpoint',[P0,Q]),N=model.customAppend(st,'ratio',[P0,Q],{value:.25}),E=model.customAppend(st,'free',[],{at:[600,220]}),T=model.customAppend(st,'tangentContact',[E,O,R],{branch:0}),U=model.customAppend(st,'tangentContact',[E,O,R],{branch:1}),F=model.customAppend(st,'foot',[E,O,R]),S=model.customAppend(st,'reflection',[P0,O,R]),V=model.customAppend(st,'parallel',[P0,O,R],{value:2}),W=model.customAppend(st,'perpendicular',[P0,O,R],{value:2}),K=model.customAppend(st,'angle',[O,R],{value:60}),H=model.customAppend(st,'distance',[O,R],{value:2}),I=model.customAppend(st,'lineIntersection',[P0,Q,O,E]);
      model.customAppend(st,'circle',[O,R]);model.customAppend(st,'line',[P0,Q]);model.customAppend(st,'segment',[E,T]);model.customAppend(st,'segment',[E,U]);model.traceToggle(st,M);
      for(let theta=0;theta<360;theta+=5){
        model.customMove(st,P0,[350+110*Math.cos(theta*Math.PI/180),220+110*Math.sin(theta*Math.PI/180)]);
        const {points:p}=model.customResolve(st);
        assert(near(dist(p[O],p[P0]),dist(p[O],p[R]))&&near(dot(p[O],p[P0],p[Q]),0),'Custom compound tangent stays exact');
        assert(near(dist(p[M],p[P0]),dist(p[M],p[Q]))&&near(dist(p[N],p[P0]),.25*dist(p[P0],p[Q])),'Midpoint and ratio follow tangent');
        assert(near(dist(p[E],p[T]),dist(p[E],p[U]))&&near(dot(p[O],p[T],p[E]),0),'External tangents valid');
        assert(near(p[F][1],220)&&near(p[S][1]+p[P0][1],440),'Foot and reflection remain valid');
        assert(near(p[V][1],p[P0][1])&&near(p[W][0],p[P0][0]),'Parallel and perpendicular dependent points');
        assert(near(dist(p[O],p[K]),100)&&near(dist(p[O],p[H]),80),'Fixed angle and distance');
        if(p[I])assert(Math.abs((p[I][0]-p[P0][0])*(p[Q][1]-p[P0][1])-(p[I][1]-p[P0][1])*(p[Q][0]-p[P0][0]))<1e-6,'Line intersection lies on tangent');
      }
      assert(st.traces[M].length>20,'Dependent custom point traces follow movement');
      const fast=model.customInitial(),o=model.customAppend(fast,'free',[],{at:[350,220]}),r=model.customAppend(fast,'free',[],{at:[450,220]}),driver=model.customAppend(fast,'onCircle',[o,r],{at:[450,220]}),mid=model.customAppend(fast,'midpoint',[o,driver]);fast.traceNames=[driver,mid];
      const at=theta=>[350+100*Math.cos(theta*Math.PI/180),220+100*Math.sin(theta*Math.PI/180)];
      for(let turn=0;turn<3;turn++)for(let theta=45;theta<=360;theta+=45)model.customMove(fast,driver,at(theta));
      for(let theta=315;theta>=180;theta-=45)model.customMove(fast,driver,at(theta));
      for(const [name,radius] of [[driver,100],[mid,50]]){
        const parts=model.traceParts(fast.traces[name]);assert(parts.length===1&&parts[0].length>100,'Custom fast circular trajectory stays continuous');
        for(const part of parts)for(let j=1;j<part.length;j++){const a=part[j-1],b=part[j],m=a.map((x,k)=>(x+b[k])/2);assert(near(dist(a,[350,220]),radius)&&radius-dist(m,[350,220])<.15,'Custom trace avoids false interior chords')}
      }
      const customTracePrint=P.renderItem(P.record(id,'diagram',{type:'diagram',mode:'loci',locusState:fast}),false);
      assert(customTracePrint.querySelectorAll('[data-ag-locus-trace]').length===2,'Custom sampled traces survive vector publishing');
      model.customMove(fast,driver,at(0));assert(fast.traces[driver].at(-1)===null,'Ambiguous custom half-turn breaks trace');
      model.customMove(fast,driver,at(45));assert(model.traceParts(fast.traces[driver]).length===2,'Custom trace resumes after gap');
      model.traceToggle(st,T);model.customMove(st,E,[570,220]);model.customMove(st,E,[100,220]);model.customMove(st,E,[80,220]);
      const tangentParts=model.traceParts(st.traces[T]);assert(tangentParts.length>=2,'Undefined intermediate tangent separates otherwise valid endpoints');
      assert(tangentParts.every(part=>part.slice(1).every((p,i)=>dist(p,part[i])<9)),'No false tangent jump across singularity');
      const rolling={traceNames:['P'],traces:{}};
      for(let i=1;i<=7000;i++)model.traceAdd(rolling,'P',[i,0],[i-1,0]);
      assert(rolling.traces.P.length<=6000&&rolling.traces.P.at(-1)[0]===7000&&rolling.traces.P[0][0]>0,'Trace capacity retains recent motion instead of silently stopping');
      model.customMove(st,E,[600,220]);

      model.customMove(st,E,[350,220]);assert(model.customResolve(st).invalid.includes(T),'Impossible tangent is marked undefined, not fabricated');model.customMove(st,E,[600,220]);assert(model.customResolve(st).points[T],'Tangent recovers when geometry becomes valid');
      const A=model.customAppend(st,'free',[],{at:[300,220]}),B=model.customAppend(st,'free',[],{at:[500,220]}),C=model.customAppend(st,'free',[],{at:[430,220]}),D=model.customAppend(st,'free',[],{at:[430,300]}),J=model.customAppend(st,'lineCircle',[A,B,O,R]),Z=model.customAppend(st,'circleCircle',[O,R,C,D]);const p=model.customResolve(st).points;
      assert(near(dist(p[J],p[O]),100)&&near(dist(p[Z],p[O]),100)&&near(dist(p[Z],p[C]),80),'Line/circle and circle/circle intersections exact');
      preset.value='custom';preset.dispatchEvent(new win.Event('change',{bubbles:true}));
      const place=(x,y)=>{doc.querySelector('[data-ag-custom-action="add"]').click();const svg=doc.querySelector('.gd-ag-visual svg'),surface=svg.parentElement,v=new win.DOMPoint(x,y).matrixTransform(svg.getScreenCTM());surface.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:44,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))};
      place(200,220);place(400,220);
      const operation=doc.querySelector('[data-ag-custom-operation]');operation.value='midpoint';operation.dispatchEvent(new win.Event('change',{bubbles:true}));doc.querySelector('[data-ag-custom-action="add"]').click();
      assert(doc.querySelector('[data-ag-custom-point="C"]')&&cap().demo.locusState.nodes.length===3,'Custom workspace places points and adds a dependent midpoint');
      const customTap=(type,p)=>{const svg=doc.querySelector('.gd-ag-visual svg'),surface=svg.parentElement,v=new win.DOMPoint(...p).matrixTransform(svg.getScreenCTM());surface.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:84,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))};
      {
        const prior=JSON.stringify(cap().demo.locusState);
        customTap('pointerdown',[200,220]);customTap('pointermove',[230,180]);customTap('pointercancel',[230,180]);assert(JSON.stringify(cap().demo.locusState)===prior,'Interrupted custom drag restores original graph and traces');
        customTap('pointerdown',[200,220]);customTap('pointerup',[230,180]);const q=model.customResolve(cap().demo.locusState).points;assert(dist(q.A,[230,180])<1e-6&&dist(q.C,[315,200])<1e-6,'Custom release-only movement updates driver and dependent midpoint');
        doc.querySelector('[data-ag-custom-action="undo"]').click();assert(JSON.stringify(cap().demo.locusState)===prior,'Custom completed movement is one history transaction');
      }
      const customBefore=JSON.stringify(model.customResolve(cap().demo.locusState).points);
      customTap('pointerdown',[300,220]);customTap('pointerup',[300,220]);
      const local=doc.querySelector('[data-ag-point-trace="toggle"]');assert(local&&local.getAttribute('aria-label')==='Start tracing C','Dependent custom point supports local trace action');local.click();
      assert(cap().demo.locusState.traceNames.includes('C')&&JSON.stringify(model.customResolve(cap().demo.locusState).points)===customBefore,'Local trace toggle preserves custom geometry');
      const customDraft=P.createDocument();customDraft.addCurrent(id,cap());assert(customDraft.list()[0]&&P.renderItem(customDraft.list()[0],false).querySelector('[data-ag-custom-point="C"]'),'Custom construction publishes as a vector diagram');
      assert(!P.renderItem(customDraft.list()[0],false).querySelector('[data-ag-point-trace]'),'Local trace controls are excluded from paper');
      doc.querySelector('[data-ag-custom-action="undo"]').click();assert(!cap().demo.locusState.traceNames.includes('C'),'Undo restores trace toggle');doc.querySelector('[data-ag-custom-action="undo"]').click();assert(!doc.querySelector('[data-ag-custom-point="C"]'),'Custom construction undo restores graph');
      const customPreset=doc.querySelector('[data-ag-locus-preset]');customPreset.value='circle';customPreset.dispatchEvent(new win.Event('change',{bubbles:true}));assert(doc.querySelector('[data-ag-locus-point="P"]'),'Return to predefined investigations');
    }
    const polygonMode=doc.getElementById('ag-mode');polygonMode.value='polygon';polygonMode.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
    const chooseShape=doc.getElementById('ag-shape-view');chooseShape.value='equilateral';chooseShape.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
    {
      const M=win.TT99Goodies.angles,svg=()=>doc.querySelector('.gd-ag-visual svg');
      assert(svg().querySelector('[data-ag-triangle-classification]').textContent==='Equilateral · Acute'&&svg().querySelector('[data-ag-triangle-family]'),'Teaching explorer distinguishes side and angle classification and inclusive family');
      doc.querySelector('#ag-properties').click();await tick();assert(!svg().querySelector('[data-ag-triangle-classification]'),'Teacher can hide classification to ask pupils to predict');
      doc.querySelector('#ag-properties').click();await tick();doc.querySelector('#ag-medians').click();await tick();
      assert(svg().querySelectorAll('[data-ag-triangle-median]').length===3&&svg().querySelector('[data-ag-centroid]'),'Teaching triangle reveals medians and centroid');
      const d=P.createDocument();d.addCurrent(id,cap());const out=P.renderItem(d.list()[0],false);assert(out.querySelectorAll('[data-ag-triangle-median]').length===3&&out.querySelector('[data-ag-centroid-rule]'),'Teaching diagram publishes revealed median relationships');
      const distances=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
      for(const shapeView of ['equilateral','isosceles','scalene','right-triangle'])for(const shapeBaseAngle of [20,25,40,60,75]){
        const points=M.shapeGeometry({shapeView,shapeBaseAngle}),p=M.triangleProperties(points);assert(p&&Math.abs(p.angles.reduce((a,b)=>a+b,0)-180)<1e-8,'Exact triangle angle sum');
        assert(p.midpoints.every((m,i)=>Math.abs(distances(points[i],p.centroid)-2*distances(p.centroid,m))<1e-7),'Centroid divides all three medians 2:1');
      }
      assert(M.triangleProperties(M.shapeGeometry({shapeView:'isosceles',shapeBaseAngle:60})).sides==='Equilateral','Actual geometry determines classification, not preset name');
      for(const [a,kind] of [[20,'Obtuse'],[25,'Right-angled'],[40,'Acute']])assert(M.triangleProperties(M.shapeGeometry({shapeView:'scalene',shapeBaseAngle:a})).kind===kind,'Scalene family supports three angle classes');
      assert(M.triangleProperties([[0,0],[10,0],[20,0]])===null,'Degenerate triangles have no valid classification');
      for(const type of ['triangle-angle-type','triangle-centroid-ratio']){
        for(let i=0;i<40;i++){const t=M.generate({type,enrichment:true});if(type==='triangle-angle-type')assert(M.triangleProperties(M.trianglePoints(t.angles[0],t.angles[1])).kind===t.answer,'Generated classification matches mathematical geometry');else assert(Number(t.answer)===t.median*(t.fromVertex?2:1)/3,'Generated centroid ratio answer matches given median')}
        const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},2,type);
        for(const item of pack.list()){const pupil=P.renderItem(item,false),key=P.answerGraphic(item),selector=type==='triangle-angle-type'?'[data-ag-triangle-classification]':'[data-ag-centroid-rule]';assert(!pupil.querySelector(selector)&&key.querySelector(selector),'New triangle family has separate pupil and teacher vector graphics: '+type)}
      }
    }
    {
      const M=win.TT99Goodies.angles,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
      for(const [a,b] of [[60,60],[40,65],[30,40],[30,60],[20,65]])for(const rotation of [0,47,155])for(const scale of [0.5,2]){
        const angle=rotation*Math.PI/180,pts=M.trianglePoints(a,b).map(([x,y])=>[100+scale*(x*Math.cos(angle)-y*Math.sin(angle)),80+scale*(x*Math.sin(angle)+y*Math.cos(angle))]),p=M.triangleCentres(pts);
        assert(p&&pts.every(q=>Math.abs(dist(q,p.circumcentre)-p.circumradius)<1e-7),'Circumcentre is equidistant from all vertices');
        for(let i=0;i<3;i++){const edge=sub(pts[(i+2)%3],pts[(i+1)%3]);assert(Math.abs(dot(sub(p.contacts[i],p.incentre),edge))<1e-6&&Math.abs(dist(p.contacts[i],p.incentre)-p.inradius)<1e-7,'Incircle touches all sides perpendicularly');assert(Math.abs(dot(sub(p.orthocentre,pts[i]),edge))<1e-6,'Orthocentre lies on all altitude lines');assert(Math.abs(cross(sub(p.bisectorFeet[i],pts[i]),sub(p.incentre,pts[i])))<1e-6,'Incentre lies on all angle bisectors')}
      }
      assert(M.triangleCentres([[0,0],[10,0],[20,0]])===null,'Collinear triangle has no finite centres');
      for(const kind of ['circumcentre','incentre','orthocentre']){
        const control=doc.querySelector('#ag-triangle-centre');control.value=kind;control.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
        const svg=doc.querySelector('.gd-ag-visual svg');assert(svg.querySelector('[data-ag-triangle-centre="'+kind+'"]')&&svg.querySelector('[data-ag-centre-rule]'),'Teaching centre renders its construction evidence and explanation');
        if(kind!=='orthocentre')assert(svg.querySelector('[data-ag-centre-circle="'+kind+'"]'),'Circle is shown for selected centre');
        const draft=P.createDocument();draft.addCurrent(id,cap());assert(P.renderItem(draft.list()[0],false).querySelector('[data-ag-triangle-centre="'+kind+'"]'),'Centre teaching diagram publishes');
      }
      const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},8,'triangle-centre');
      for(const item of pack.list()){const pupil=P.renderItem(item,false),key=P.answerGraphic(item);assert(pupil.querySelector('[data-ag-triangle-centre="unknown"]')&&!pupil.querySelector('[data-ag-centre-name]')&&!pupil.querySelector('[data-ag-centre-rule]'),'Centre question hides classification and explanation');assert(key.querySelector('[data-ag-centre-name]').textContent===item.data.answer&&key.querySelector('[data-ag-centre-rule]'),'Teacher centre key identifies and explains the answer')}
      const control=doc.querySelector('#ag-triangle-centre');control.value='none';control.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
    }
    {
      const M=win.TT99Goodies.angles,control=doc.querySelector('#ag-shape-view');control.value='free-triangle';control.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
      const svg=()=>doc.querySelector('.gd-ag-visual svg'),surface=()=>svg().parentElement,points=()=>M.freeTrianglePoints(cap().demo),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
      const tap=(type,p,id,target=surface())=>{const v=new win.DOMPoint(...p).matrixTransform(svg().getScreenCTM());target.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))};
      const start=points(),frame=svg().getAttribute('viewBox');assert(svg().querySelectorAll('[data-ag-triangle-vertex]').length===3,'Free triangle has three movable vertices');
      tap('pointerdown',start[2],141,svg().querySelector('[data-ag-triangle-vertex="2"]'));tap('pointermove',[170,95],141);
      assert(dist(points()[2],[170,95])<1e-6&&points().slice(0,2).every((p,i)=>dist(p,start[i])<1e-6),'Drag changes only the selected vertex');
      assert(svg().getAttribute('viewBox')===frame&&svg().querySelector('[data-ag-triangle-classification]').textContent.includes('Right-angled'),'View remains stable and live classification follows geometry');
      tap('pointerdown',start[0],142,svg().querySelector('[data-ag-triangle-vertex="0"]'));tap('pointermove',[200,200],142);tap('pointercancel',[200,200],142);
      assert(dist(points()[0],start[0])<1e-6,'Competing pointer cannot move another vertex');
      tap('pointercancel',[170,95],141);assert(points().every((p,i)=>dist(p,start[i])<1e-6),'Cancelled free triangle drag restores geometry');
      tap('pointerdown',start[2],143,svg().querySelector('[data-ag-triangle-vertex="2"]'));tap('pointerup',[170,95],143);
      assert(dist(points()[2],[170,95])<1e-6,'Release-only movement retains exact final vertex');
      const centre=doc.querySelector('#ag-triangle-centre');centre.value='circumcentre';centre.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
      assert(svg().querySelector('[data-ag-centre-circle="circumcentre"]'),'Centre follows the freely moved triangle');
      const saved=points(),draft=P.createDocument();draft.addCurrent(id,cap());const out=P.renderItem(draft.list()[0],false);
      assert(out.querySelector('[data-ag-centre-circle="circumcentre"]')&&!out.querySelector('[data-ag-triangle-vertex]'),'Publication includes actual centre geometry and excludes drag handles');
      tap('pointerdown',saved[2],144,svg().querySelector('[data-ag-triangle-vertex="2"]'));tap('pointerup',[400,310],144);
      assert(svg().querySelector('[data-ag-triangle-invalid]')&&!svg().querySelector('[data-ag-centre-circle]'),'Degenerate triangle suppresses undefined centre');
      doc.querySelector('[data-ag-action="reset-triangle"]').click();await tick();assert(points().every((p,i)=>dist(p,start[i])<1e-6),'Reset restores starting free triangle');
      const clear=doc.querySelector('#ag-triangle-centre');clear.value='none';clear.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
    }
    {
      const M=win.TT99Goodies.angles,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
      for(const factor of [.5,1,1.5,2])for(const rotation of [0,45,135,270])for(const mirror of [false,true])for(const distort of [false,true]){
        const [a,b]=M.triangleComparison({factor,rotation,mirror,distort}),expected=distort?'Neither':factor===1?'Congruent':'Similar, not congruent';
        for(const order of [[0,1,2],[1,2,0],[2,1,0]]){const r=M.triangleComparisonResult(a,order.map(i=>b[i]));assert(r.label===expected,'Triangle relationship invariant under rotation, reflection and relabelling');if(!distort)assert(Math.abs(r.factor-factor)<1e-8,'Similarity scale is exact')}
      }
      assert(M.triangleComparisonResult([[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1]])===null,'Degenerate comparison rejected');
      const select=doc.querySelector('#ag-shape-view');select.value='triangle-comparison';select.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
      const svg=()=>doc.querySelector('.gd-ag-visual svg'),result=()=>svg().querySelector('[data-ag-comparison-result]')?.textContent;
      const change=(id,value)=>{const node=doc.querySelector('#'+id);node.value=value;node.dispatchEvent(new win.Event('change',{bubbles:true}))};
      assert(result()==='Congruent'&&svg().querySelectorAll('[data-ag-comparison-length]').length===6,'Comparison starts with equal side lengths and congruence');
      change('ag-comparison-rotation','135');await tick();doc.querySelector('#ag-comparison-mirror').click();await tick();assert(result()==='Congruent','Rotating and reflecting preserve congruence');
      change('ag-comparison-factor','2');await tick();assert(result()==='Similar, not congruent','Enlargement preserves similarity, not congruence');
      const polys=[...svg().querySelectorAll('[data-ag-inspect-polygon]')].map(n=>n.getAttribute('points').split(' ').map(s=>s.split(',').map(Number)));assert(Math.abs(dist(polys[1][0],polys[1][1])/dist(polys[0][0],polys[0][1])-2)<1e-8,'Both rendered triangles share one scale');
      doc.querySelector('#ag-comparison-distort').click();await tick();assert(result()==='Neither','Changed proportions break similarity');
      doc.querySelector('[data-ag-action="comparison-reveal"]').click();await tick();assert(!result()&&!svg().querySelector('[data-ag-comparison-explanation]'),'Prediction mode conceals relationship');
      const draft=P.createDocument();draft.addCurrent(id,cap());assert(!P.renderItem(draft.list()[0],false).querySelector('[data-ag-comparison-result]'),'Saved teaching illustration respects reveal setting');
      doc.querySelector('[data-ag-action="comparison-reset"]').click();await tick();assert(result()==='Congruent','Reset restores comparison controls');
      for(let i=0;i<40;i++){const t=M.generate({type:'triangle-comparison',enrichment:true}),p=M.triangleComparison(t.comparison);assert(t.answer===M.triangleComparisonResult(...p).label,'Generated comparison answer matches analytic model')}
      const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},3,'triangle-comparison');
      for(const item of pack.list()){const pupil=P.renderItem(item,false),key=P.answerGraphic(item);assert(pupil.querySelectorAll('[data-ag-comparison-length]').length===6&&!pupil.querySelector('[data-ag-comparison-result]'),'Pupil comparison shows givens but not answer');assert(key.querySelector('[data-ag-comparison-result]').textContent===item.data.answer,'Teacher comparison identifies correct relationship')}
    }
    {
      const M=win.TT99Goodies.angles;
      for(const kind of ['SSS','SAS','ASA','RHS','SSA','AAA'])for(const size of [1,2,3]){
        const m=M.triangleCriterion(kind,size),[a,b]=m.triangles.map(M.triangleProperties),result=M.triangleComparisonResult(...m.triangles);
        assert(a&&b&&m.edges.every(i=>Math.abs(a.lengths[i]-b.lengths[i])<1e-8)&&m.angles.every(i=>Math.abs(a.angles[i]-b.angles[i])<1e-8),'Both examples satisfy every stated given for '+kind);
        const unique=['SSS','SAS','ASA','RHS'].includes(kind);
        assert(m.unique===unique&&result.label===(unique?'Congruent':kind==='AAA'?'Similar, not congruent':'Neither'),'Congruence criterion and counterexamples independently verified: '+kind);
        if(kind==='SSA')assert(Math.abs(a.lengths[2]-b.lengths[2])>1&&Math.abs(a.angles[0]-30)<1e-8,'Ambiguous SSA gives two distinct triangles for the same non-included angle');
      }
      const select=doc.querySelector('#ag-shape-view');select.value='triangle-criterion';select.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
      const svg=()=>doc.querySelector('.gd-ag-visual svg'),change=(id,value)=>{const n=doc.querySelector('#'+id);n.value=value;n.dispatchEvent(new win.Event('change',{bubbles:true}))};
      for(const kind of ['SSS','SAS','ASA','RHS','SSA','AAA']){
        change('ag-criterion',kind);await tick();
        assert(svg().querySelectorAll('[data-ag-inspect-polygon]').length===1&&!svg().querySelector('[data-ag-criterion-result]'),'Prediction initially hides second solution and result');
        doc.querySelector('[data-ag-action="criterion-reveal"]').click();await tick();
        assert(svg().querySelectorAll('[data-ag-inspect-polygon]').length===2&&svg().querySelector('[data-ag-criterion-result]').getAttribute('data-ag-criterion-result')=== (['SSA','AAA'].includes(kind)?'no':'yes'),'Reveal shows both solutions and the correct conclusion');
      }
      change('ag-criterion-size','2');await tick();assert(!svg().querySelector('[data-ag-criterion-result]'),'New example returns to prediction mode');
      const d=P.createDocument();d.addCurrent(id,cap());assert(!P.renderItem(d.list()[0],false).querySelector('[data-ag-criterion-result]'),'Teaching publication respects prediction state');
      for(let i=0;i<48;i++){const t=M.generate({type:'triangle-criterion',enrichment:true});assert(t.answer===(M.triangleCriterion(t.criterion,t.criterionSize).unique?'Yes':'No'),'Generated answer matches criterion');}
      const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},6,'triangle-criterion');
      for(const item of pack.list()){const pupil=P.renderItem(item,false),key=P.answerGraphic(item);assert(pupil.querySelectorAll('[data-ag-inspect-polygon]').length===1&&!pupil.querySelector('[data-ag-criterion-result]'),'Pupil worksheet gives only stated evidence');assert(key.querySelectorAll('[data-ag-inspect-polygon]').length===2&&key.querySelector('[data-ag-criterion-result]')&&key.querySelector('[data-ag-criterion-explanation]'),'Teacher annex shows second valid triangle and explanation')}
    }
    {
      const M=win.TT99Goodies.angles,dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
      for(let a=1;a<=15;a++)for(let b=1;b<=15;b++)for(let c=1;c<=15;c++){
        const m=M.triangleInequality([a,b,c]),sum=a+b+c,longest=Math.max(a,b,c),expected=2*longest<sum?'valid':2*longest===sum?'flat':'impossible';
        assert(m.kind===expected,'Triangle inequality classification for all integer side triples');
        if(expected==='valid'){const [p,q,r]=m.points,actual=[dist(p,q),dist(q,r),dist(r,p)].sort((x,y)=>x-y);assert(actual.every((v,i)=>Math.abs(v-m.sorted[i])<1e-8)&&r[1]<0,'Valid triangle realizes all three exact lengths and has positive area')}
        else if(expected==='flat')assert(m.points.every(p=>p[1]===0),'Equality gives only a zero-area straight line');
        else assert(m.points===null,'Impossible sides do not fabricate a triangle');
      }
      assert(M.triangleInequality([0,3,3])===null&&M.triangleInequality([2,-1,3])===null,'Nonpositive sides rejected');
      assert(M.triangleInequality([.1,.2,.3]).kind==='flat'&&M.triangleInequality([.1,.2,.299999999]).kind==='valid','Floating point boundary distinguished from small positive area');
      const shape=doc.querySelector('#ag-shape-view');shape.value='triangle-inequality';shape.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
      const svg=()=>doc.querySelector('.gd-ag-visual svg'),change=(id,value)=>{const n=doc.querySelector('#'+id);n.value=value;n.dispatchEvent(new win.Event('change',{bubbles:true}))},result=()=>svg().querySelector('[data-ag-inequality-result]')?.getAttribute('data-ag-inequality-result');
      for(const [c,kind] of [[5,'valid'],[7,'flat'],[9,'impossible']]){
        change('ag-inequality-2',String(c));await tick();assert(!result()&&svg().querySelectorAll('[data-ag-inequality-side]').length===3,'Changed side returns to prediction with exactly three givens');
        doc.querySelector('[data-ag-action="inequality-reveal"]').click();await tick();assert(result()===kind&&svg().querySelector('[data-ag-inequality-equation]'),'Reveal explains correct inequality');
        assert(!!svg().querySelector('[data-ag-inequality-gap]')===(kind==='impossible'),'Gap is displayed only for impossible lengths');
      }
      const draft=P.createDocument();draft.addCurrent(id,cap());assert(P.renderItem(draft.list()[0],false).querySelector('[data-ag-inequality-result="impossible"]'),'Revealed teaching diagram publishes actual case');
      doc.querySelector('[data-ag-action="inequality-reset"]').click();await tick();assert(!result()&&M.inequalitySettings(cap().demo).join(',')==='3,4,5','Reset returns to original prediction');
      const cases=new Set();for(let i=0;i<60;i++){const t=M.generate({type:'triangle-inequality',enrichment:true}),m=M.triangleInequality(t.inequalityLengths);cases.add(m.kind);assert(t.answer===(m.kind==='valid'?'Yes':'No')&&t.inequalityLengths.every(v=>v>=1&&v<=15),'Generated givens and answer agree with model')}
      assert(cases.size===3,'Generated family includes valid, flat and impossible cases');
      const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},6,'triangle-inequality');
      for(const item of pack.list()){const pupil=P.renderItem(item,false),key=P.answerGraphic(item);assert(pupil.querySelectorAll('[data-ag-inequality-given]').length===3&&!pupil.querySelector('[data-ag-inequality-result]'),'Pupil worksheet displays side lengths without the answer');assert(key.querySelector('[data-ag-inequality-equation]')&&key.querySelector('[data-ag-inequality-result]').getAttribute('data-ag-inequality-result')===M.triangleInequality(item.data.inequalityLengths).kind,'Teacher annex shows matching case and mathematical explanation')}
    }
    {
      const M=win.TT99Goodies.angles,sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
      for(const [a,b] of [[60,60],[40,65],[30,40],[30,60],[20,65]])for(const rotation of [0,47,155])for(const scale of [.5,2]){
        const angle=rotation*Math.PI/180,pts=M.trianglePoints(a,b).map(([x,y])=>[100+scale*(x*Math.cos(angle)-y*Math.sin(angle)),80+scale*(x*Math.sin(angle)+y*Math.cos(angle))]),m=M.eulerLineModel(pts);
        assert(m&&m.coincident===(a===60&&b===60),'Euler line distinguishes the equilateral coincidence');
        assert(Math.abs(cross(sub(m.G,m.O),sub(m.H,m.O)))<1e-6&&Math.abs(m.GH-2*m.OG)<1e-7&&Math.abs(m.OH-3*m.OG)<1e-7,'Euler centres collinear with exact distance ratios');
      }
      assert(M.eulerLineModel([[0,0],[10,0],[20,0]])===null,'Degenerate triangle has no Euler line');
      const change=(id,value)=>{const n=doc.querySelector('#'+id);n.value=value;n.dispatchEvent(new win.Event('change',{bubbles:true}))},svg=()=>doc.querySelector('.gd-ag-visual svg');
      change('ag-shape-view','equilateral');await tick();change('ag-triangle-centre','euler');await tick();assert(svg().querySelector('[data-ag-euler-coincident]')&&!svg().querySelector('[data-ag-euler-line]')&&svg().textContent.includes('no unique Euler line'),'Equilateral teaching diagram avoids arbitrary Euler line');
      change('ag-shape-view','free-triangle');await tick();assert(svg().querySelector('[data-ag-euler-line]')&&svg().querySelectorAll('[data-ag-euler-centre]').length===3,'Free triangle displays all three Euler centres');
      const draft=P.createDocument();draft.addCurrent(id,cap());assert(P.renderItem(draft.list()[0],false).querySelector('[data-ag-euler-line]'),'Euler teaching overlay publishes');
      const p=svg().querySelector('[data-ag-triangle-vertex="2"]'),surface=svg().parentElement,start=new win.DOMPoint(Number(p.getAttribute('cx')),Number(p.getAttribute('cy'))).matrixTransform(svg().getScreenCTM()),finish=new win.DOMPoint(170,95).matrixTransform(svg().getScreenCTM()),emit=(node,type,q)=>node.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:183,pointerType:'touch',button:0,clientX:q.x,clientY:q.y}));
      emit(p,'pointerdown',start);emit(surface,'pointerup',finish);assert(svg().querySelector('[data-ag-euler-line]')&&svg().textContent.includes('Right-angled'),'Euler overlay follows actual vertex movement');
      change('ag-triangle-centre','none');await tick();
      const weights={OG:1,GH:2,OH:3};
      for(let i=0;i<40;i++){const t=M.generate({type:'euler-ratio',enrichment:true});assert(t.eulerGiven!==t.eulerUnknown&&Number(t.answer)===t.eulerLength*weights[t.eulerUnknown]/weights[t.eulerGiven],'Euler ratio challenge answer agrees with exact theorem')}
      const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},6,'euler-ratio');
      for(const item of pack.list()){const pupil=P.renderItem(item,false),key=P.answerGraphic(item),unknown='[data-ag-euler-distance="'+item.data.eulerUnknown+'"]';assert(pupil.querySelector(unknown).textContent.endsWith('x')&&!pupil.querySelector('[data-ag-euler-rule]'),'Pupil Euler diagram withholds answer and rule');assert(key.querySelector(unknown).textContent.includes(item.data.answer+' cm')&&key.querySelector('[data-ag-euler-rule]'),'Euler teacher annex displays computed distance and rule')}
    }
    {
      const M=win.TT99Goodies.angles,properties=M.quadrilateralProperties;
      const cases=[
        ['Square',[[0,0],[4,0],[4,4],[0,4]],2,4,true,true,true],
        ['Rectangle',[[0,0],[6,0],[6,4],[0,4]],2,4,true,false,true],
        ['Rhombus',[[0,0],[5,0],[8,4],[3,4]],2,0,false,true,true],
        ['Parallelogram',[[0,0],[6,0],[9,4],[3,4]],2,0,false,false,true],
        ['Trapezium',[[0,0],[8,0],[6,4],[2,4]],1,0,true,false,false],
        ['Kite',[[0,0],[3,4],[0,10],[-3,4]],0,0,false,true,false],
        ['Concave quadrilateral',[[0,0],[6,0],[2,2],[0,6]],0,1,false,false,false]
      ];
      for(const [kind,points,pairs,right,eq,perp,bisect] of cases)for(const rotation of [0,37,151])for(const scale of [20,65])for(const mirror of [-1,1]){
        const a=rotation*Math.PI/180,pts=points.map(([x,y])=>[300+scale*(x*Math.cos(a)-mirror*y*Math.sin(a)),200+scale*(x*Math.sin(a)+mirror*y*Math.cos(a))]),m=properties(pts);
        assert(m&&m.kind===kind&&m.parallelPairs.length===pairs&&m.right===right,'Analytic quadrilateral classification invariant: '+kind+' '+JSON.stringify(m));
        assert(m.diagonalEqual===eq&&m.diagonalPerpendicular===perp&&m.diagonalBisect===bisect,'Diagonal relationships invariant: '+kind);
        assert(Math.abs(m.angles.reduce((a,b)=>a+b,0)-360)<1e-8,'Interior angles sum to 360 including concave cases');
      }
      assert(properties(cases[0][1].map(([x,y])=>[x*40,y*40])).families.includes('Rectangle')&&properties(cases[0][1].map(([x,y])=>[x*40,y*40])).families.includes('Rhombus'),'Square has inclusive family memberships');
      for(const pts of [[[0,0],[100,100],[0,100],[100,0]],[[0,0],[100,0],[200,0],[0,100]],[[0,0],[100,0],[100,0],[0,100]]])assert(!properties(pts),'Crossed and degenerate quadrilaterals rejected');
      const change=(id,value)=>{const n=doc.querySelector('#'+id);n.value=value;n.dispatchEvent(new win.Event('change',{bubbles:true}))},svg=()=>doc.querySelector('.gd-ag-visual svg'),action=id=>doc.querySelector('[data-ag-action="'+id+'"]');
      change('ag-shape-view','free-quadrilateral');await tick();assert(svg().querySelectorAll('[data-ag-quad-vertex]').length===4&&svg().querySelector('[data-ag-quad-classification]').textContent.startsWith('Rectangle'),'Free quadrilateral starts with movable rectangle');
      const move=(i,dest,cancel=false)=>{const p=svg().querySelector('[data-ag-quad-vertex="'+i+'"]'),surface=svg().parentElement,m=svg().getScreenCTM(),start=new win.DOMPoint(Number(p.getAttribute('cx')),Number(p.getAttribute('cy'))).matrixTransform(m),end=new win.DOMPoint(...dest).matrixTransform(m),emit=(node,type,q)=>node.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:184,pointerType:'touch',button:0,clientX:q.x,clientY:q.y}));emit(p,'pointerdown',start);emit(surface,'pointermove',end);emit(surface,cancel?'pointercancel':'pointerup',end)};
      move(2,[300,200]);assert(svg().querySelector('[data-ag-quad-classification]').textContent.includes('Concave'),'Dragging produces a concave example');
      const prior=JSON.stringify(cap().demo.quadrilateralPoints);move(2,[700,300],true);assert(JSON.stringify(cap().demo.quadrilateralPoints)===prior,'Cancelled drag restores saved vertices');
      const paper=P.createDocument();paper.addCurrent(id,cap());const printed=P.renderItem(paper.list()[0],false);assert(printed.querySelector('[data-ag-quad-classification]').textContent.includes('Concave')&&!printed.querySelector('[data-ag-quad-vertex]'),'Published explorer retains actual geometry without handles');
      action('reset-quad').click();await tick();assert(svg().querySelector('[data-ag-quad-classification]').textContent.startsWith('Rectangle'),'Reset restores initial rectangle');
      if(cap().demo.showDiagonals)action('diagonal').click();if(cap().demo.showParallel)action('parallel-marks').click();
    }
    {
      const M=win.TT99Goodies.angles,rows=M.QUAD_REASONING;
      const checks={
        'square-rectangle':m=>m.families.includes('Rectangle'),
        'rectangle-rhombus':m=>m.families.includes('Rhombus'),
        'rhombus-equal-diagonals':m=>m.diagonalEqual,
        'parallelogram-bisect':m=>m.diagonalBisect,
        'rectangle-perp':m=>m.diagonalPerpendicular,
        'one-pair-square':m=>m.families.includes('Square'),
        'equal-diagonals-rectangle':m=>m.families.includes('Rectangle'),
        'three-right':m=>m.right===3,
        'kite-parallel':m=>m.parallelPairs.length===2,
        'concave-square':m=>m.families.includes('Square')
      };
      for(const row of rows){
        const ms=row.examples.map(name=>M.quadrilateralProperties(M.quadReasoningPoints(name)));
        assert(ms.every(Boolean),'Every reasoning example is a valid quadrilateral: '+row.id);
        const results=ms.map(checks[row.id]);
        assert(row.answer==='Sometimes'?results.includes(true)&&results.includes(false):row.answer==='Always'?results.every(Boolean):results.every(x=>!x),'Examples support reasoning classification: '+row.id);
      }
      const seen=new Set();
      for(let i=0;i<rows.length;i++){
        const t=M.generate({type:'quad-reasoning'},()=> (i+.5)/rows.length),row=rows.find(r=>r.id===t.quadStatement);seen.add(t.quadStatement);
        assert(t.answer===row.answer&&t.choices.join(',')==='Always,Sometimes,Never'&&t.note===row.note,'Generated reasoning has matching proof or counterexample');
      }
      assert(seen.size===rows.length,'Every reasoning statement is generated');
      const pack=P.createDocument();pack.generate(id,P.defaultSettings(id),10,'quad-reasoning');
      for(const item of pack.list()){
        const pupil=P.renderItem(item,false),key=P.answerGraphic(item);
        assert(pupil.querySelector('[data-ag-quad-reasoning-space]')&&!pupil.querySelector('[data-ag-quad-reasoning-answer],[data-ag-quad-reasoning-example]'),'Pupil investigation withholds evidence and answer');
        assert(key.querySelector('[data-ag-quad-reasoning-answer]').textContent===item.data.answer&&key.querySelectorAll('[data-ag-quad-reasoning-example]').length===item.data.quadExamples.length,'Teacher graphic includes matched geometric evidence');
      }
    }
    {
      const M=win.TT99Goodies.angles,area=pts=>Math.abs(pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-p[1]*q[0]},0))/2;
      for(let n=3;n<=12;n++)for(const concave of [false,true])for(const rotation of [0,37,151])for(const mirror of [-1,1]){
        if(concave&&n===3)continue;
        const pts=Array.from({length:n},(_,i)=>{const a=(rotation+i*360/n)*Math.PI/180,r=concave&&i===1?(n===4?-30:15):150;return [400+r*Math.cos(a),195+mirror*r*Math.sin(a)]}),m=M.polygonProperties(pts);
        assert(m&&m.n===n&&m.regular===!concave&&m.convex===!concave,'Polygon classification survives reflection and rotation: '+n+' '+concave);
        assert(m.triangles.length===n-2&&m.diagonals.length===n-3&&m.diagonalCount===n*(n-3)/2,'Correct triangulation and diagonal counts');
        assert(Math.abs(m.triangles.reduce((sum,t)=>sum+area(t.map(i=>pts[i])),0)-area(pts))<1e-6,'Triangulation tiles exact polygon area');
        assert(Math.abs(m.interiorSum-(n-2)*180)<1e-7&&Math.abs(m.turnSum-360)<1e-7,'Interior and signed exterior sum invariants');
        assert(m.turns.some(t=>t<0)===concave&&m.angles.some(a=>a>180)===concave,'Concave vertex has a negative turn and reflex interior');
      }
      for(const pts of [[[0,0],[100,100],[0,100],[100,0]],[[0,0],[100,0],[200,0],[0,100]],[[0,0],[100,0],[100,0],[0,100]]])assert(M.polygonProperties(pts)===null,'Invalid polygon is not triangulated');
      const change=(id,value)=>{const n=doc.querySelector('#'+id);n.value=value;n.dispatchEvent(new win.Event('change',{bubbles:true}))},svg=()=>doc.querySelector('.gd-ag-visual svg'),action=id=>doc.querySelector('[data-ag-action="'+id+'"]');
      change('ag-shape-view','free-polygon');await tick();change('ag-sides','6');await tick();
      if(!doc.querySelector('#ag-triangulate').checked)doc.querySelector('#ag-triangulate').click();await tick();
      if(!doc.querySelector('#ag-polygon-turns').checked)doc.querySelector('#ag-polygon-turns').click();await tick();
      if(!doc.querySelector('#ag-properties').checked)doc.querySelector('#ag-properties').click();await tick();
      assert(svg().querySelectorAll('[data-ag-poly-vertex]').length===6&&svg().querySelectorAll('[data-ag-polygon-triangle]').length===4&&svg().querySelectorAll('[data-ag-polygon-diagonal]').length===3,'Free hexagon displays exact triangulation');
      change('ag-polygon-vertex','1');await tick();
      const move=(i,dest,cancel=false)=>{const p=svg().querySelector('[data-ag-poly-vertex="'+i+'"]'),surface=svg().parentElement,m=svg().getScreenCTM(),start=new win.DOMPoint(Number(p.getAttribute('cx')),Number(p.getAttribute('cy'))).matrixTransform(m),end=new win.DOMPoint(...dest).matrixTransform(m),emit=(node,type,q)=>node.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:185,pointerType:'touch',button:0,clientX:q.x,clientY:q.y}));emit(p,'pointerdown',start);emit(surface,'pointermove',end);emit(surface,cancel?'pointercancel':'pointerup',end)};
      move(1,[400,185]);assert(svg().querySelector('[data-ag-polygon-classification]').textContent.startsWith('Concave')&&svg().querySelector('[data-ag-polygon-turn-value]').textContent.includes('−'),'Touch drag exposes a negative exterior turn');
      assert(svg().querySelectorAll('[data-ag-polygon-triangle]').length===4&&svg().querySelector('[data-ag-polygon-sum]').textContent.includes('720°'),'Concave hexagon retains exact triangulation and angle sum');
      const prior=JSON.stringify(cap().demo.polygonPoints);move(1,[670,300],true);assert(JSON.stringify(cap().demo.polygonPoints)===prior,'Cancelling drag preserves saved geometry');
      const paper=P.createDocument();paper.addCurrent(id,cap());const printed=P.renderItem(paper.list()[0],false);assert(printed.querySelectorAll('[data-ag-polygon-triangle]').length===4&&!printed.querySelector('[data-ag-poly-vertex]')&&printed.querySelector('[data-ag-polygon-turn-value]').textContent.includes('−'),'Printed diagram preserves concavity and signed turn without handles');
      action('reset-polygon').click();await tick();assert(svg().querySelector('[data-ag-polygon-classification]').textContent.startsWith('Regular'),'Reset restores regular reference polygon');
      change('ag-sides','5');await tick();assert(svg().querySelectorAll('[data-ag-poly-vertex]').length===5,'Changing side count resets geometry and selected vertex');
    }
    {
      const M=win.TT99Goodies.angles,examples=M.polygonInvestigationExamples();
      for(const ex of examples){
        assert(M.validRegion(ex.points,ex.points.map((_,i)=>i)),'Investigation uses simple polygon: '+ex.name);
        const turns=M.polygonInvestigationTurns(ex.points),angles=turns.map(t=>180-t);
        assert(turns.reduce((a,b)=>a+b,0)===360&&angles.reduce((a,b)=>a+b,0)===(ex.points.length-2)*180,'Exact integer-angle examples satisfy both invariants');
        for(const rot of [0,37,151])for(const mirror of [-1,1]){
          const a=rot*Math.PI/180,pts=ex.points.map(([x,y])=>[100+20*(x*Math.cos(a)-mirror*y*Math.sin(a)),200+20*(x*Math.sin(a)+mirror*y*Math.cos(a))]);
          assert(JSON.stringify(M.polygonInvestigationTurns(pts))===JSON.stringify(turns),'Signed turns preserved by similarity and reflection');
        }
      }
      assert(examples.some(ex=>M.polygonInvestigationTurns(ex.points).some(t=>t<0)),'Concave investigations contain negative turns');
      for(const type of ['polygon-missing','polygon-turn-missing','polygon-diagonal-count']){
        const seen=new Set();
        for(let i=0;i<60;i++){
          const t=M.generate({type,enrichment:true},()=> (i+.5)/60);
          if(type==='polygon-diagonal-count'){assert(Number(t.answer)===t.n*(t.n-3)/2,'Diagonal count is exact');continue}
          const values=type==='polygon-missing'?t.investigationAngles:t.investigationTurns,sum=type==='polygon-missing'?180*(t.n-2):360;
          assert(Number(t.answer)===sum-values.filter((_,j)=>j!==t.unknownVertex).reduce((a,b)=>a+b,0),'Missing angle/turn answers follow exact geometric values');
          seen.add(JSON.stringify(t.investigationPoints));
        }
        if(type!=='polygon-diagonal-count')assert(seen.size===examples.length,'Every irregular example can be generated');
        const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},8,type);
        for(const item of pack.list()){
          const pupil=P.renderItem(item,false),key=P.answerGraphic(item);
          assert(!pupil.querySelector('[data-ag-polygon-investigation-answer]')&&key.querySelector('[data-ag-polygon-investigation-answer]'),'Only teacher diagram shows solution');
          if(type==='polygon-diagonal-count')assert(!pupil.querySelector('[data-ag-counted-diagonal]')&&key.querySelectorAll('[data-ag-counted-diagonal]').length===Number(item.data.answer),'Teacher graphic enumerates every distinct diagonal');
          else {const sel='[data-ag-polygon-investigation-value="'+item.data.unknownVertex+'"]';assert(pupil.querySelector(sel).textContent.endsWith('x')&&key.querySelector(sel).textContent.endsWith(item.data.answer+'°'),'Selected unknown is hidden on pupil sheet and correct on key')}
        }
      }
    }
    const shapeSelect=doc.getElementById('ag-shape-view');shapeSelect.value='rectangle';shapeSelect.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
    doc.querySelector('[data-ag-action="diagonal"]').click();await tick();
    assert(cap().demo.showDiagonals&&doc.querySelector('.gd-ag-visual svg').textContent.includes('Equal diagonals'),'Rectangle explorer displays its diagonal relationship');
    const shapeHeightBefore=cap().demo.shapeHeight||180;
    doc.querySelector('[data-ag-action="shape-taller"]').click();await tick();
    assert(cap().demo.shapeHeight>shapeHeightBefore&&doc.querySelector('.gd-ag-visual svg').textContent.includes('Equal diagonals'),'Rectangle changes proportions while retaining its properties');

    const regionSvg=doc.querySelector('.gd-ag-visual>svg'),regionOutline=regionSvg.querySelector('[data-ag-region-points]'),regionPoints=JSON.parse(regionOutline.getAttribute('data-ag-region-points'));
    assert(regionPoints.length===5&&regionSvg.querySelectorAll('[data-ag-point-label]').length===5,'Polygon vertices and diagonal intersection have names');
    doc.querySelector('[data-ag-polygon-shade]').click();
    function shadeTap(svg,p){const v=new win.DOMPoint(...p).matrixTransform(svg.getScreenCTM());svg.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',button:0,clientX:v.x,clientY:v.y}))}
    const shadeApply=()=>[...doc.querySelectorAll('.gd-ag-inspect-tools button')].find(b=>b.textContent==='Shade selected');
    const shadeBar=doc.querySelector('[data-ag-polygon-shade]').closest('.gd-ag-inspect-tools');assert(shadeBar.closest('[data-ag-shape-explore-controls]')&&shadeBar.querySelector('[data-ag-shade-method="inside"]').getAttribute('aria-pressed')==='true','Shading is grouped with explorer controls and defaults to click inside');
    const centroid=ids=>ids.map(j=>regionPoints[j]).reduce((a,p)=>[a[0]+p[0]/ids.length,a[1]+p[1]/ids.length],[0,0]),topFace=centroid([0,1,4]),bottomFace=centroid([2,3,4]);
    shadeTap(regionSvg,topFace);shadeTap(regionSvg,bottomFace);assert(regionSvg.querySelectorAll('[data-ag-region-face]').length===2,'Click inside shades two separate diagonal-bounded faces');
    const directDraft=P.createDocument();directDraft.addCurrent(id,cap());assert(P.renderItem(directDraft.list()[0],false).querySelectorAll('[data-ag-region-face]').length===2,'Direct face shading is published from the same geometry');
    shadeTap(regionSvg,topFace);assert(regionSvg.querySelectorAll('[data-ag-region-face]').length===1,'Clicking an already shaded face removes only that face');
    shadeTap(regionSvg,[-100,-100]);assert(regionSvg.querySelectorAll('[data-ag-region-face]').length===1,'Outside click cannot shade an open exterior');
    shadeTap(regionSvg,bottomFace);assert(!regionSvg.querySelector('[data-ag-region-face]'),'Both faces can be unshaded');
    shadeBar.querySelector('[data-ag-shade-method="vertices"]').click();assert(shadeBar.querySelector('[data-ag-shade-method="vertices"]').getAttribute('aria-pressed')==='true','Manual vertex method remains available');
    for(const j of [0,1,4])shadeTap(regionSvg,regionPoints[j]);shadeApply().click();
    doc.querySelector('.gd-ag-inspect-tools button[aria-label="Blue region"]').click();
    for(const j of [2,3,4])shadeTap(regionSvg,regionPoints[j]);shadeApply().click();
    assert(regionSvg.querySelectorAll('[data-ag-region]').length===2,'Two independently selected regions are shaded');
    const regionDraft=P.createDocument();regionDraft.addCurrent(id,cap());assert(P.renderItem(regionDraft.list()[0],false).querySelectorAll('[data-ag-region]').length===2,'Authored mathematical shading survives publication');
    doc.querySelector('[data-ag-polygon-shade]').click();

    {
      const M=win.TT99Goodies.angles,types=['circle-chord-half','circle-chord-distance','circle-arc-length','circle-sector-area','circle-segment-area','circle-tangent-angle'];
      for(const type of types){
        for(let i=0;i<60;i++){
          const d=M.generate({type,enrichment:true},()=> (i+.5)/60),m=M.circleInvestigation(d),theta=d.circleSpan*Math.PI/180;
          const expected=type==='circle-chord-half'?d.chordLength/2:type==='circle-chord-distance'?Math.sqrt(d.radius**2-(d.chordLength/2)**2):type==='circle-arc-length'?d.radius*theta:type==='circle-sector-area'?d.radius**2*theta/2:type==='circle-segment-area'?d.radius**2*(theta-Math.sin(theta))/2:90-d.tangentAngle;
          assert(Math.abs(Number(d.answer)-expected)<=.005000001,'Circle challenge answer independently verified: '+type);
          if(type.startsWith('circle-chord'))assert(Math.abs(m.chord-d.chordLength)<1e-8&&Math.abs(m.distance-d.chordDistance)<1e-8,'Chord challenge diagram faithfully represents given lengths');
        }
        const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},8,type);
        assert(pack.list().length===8,'Circle challenge can generate eight worksheet items: '+type);
        for(const item of pack.list()){
          const pupil=P.renderItem(item,false),key=P.answerGraphic(item);
          assert(!pupil.querySelector('[data-ag-circle-challenge-answer]')&&key.querySelector('[data-ag-circle-challenge-answer]').textContent.includes(item.data.answer),'Circle challenge separates pupil and teacher solutions: '+type);
          assert(pupil.querySelector('[data-ag-circle-challenge-given]')&&!pupil.querySelector('[data-ag-circle-handle]'),'Printed circle challenge includes givens without interactive handles');
          if(type==='circle-sector-area'||type==='circle-segment-area')assert(pupil.querySelector(type==='circle-sector-area'?'[data-ag-circle-sector]':'[data-ag-circle-segment]'),'Correct selected region shown on pupil worksheet');
        }
      }
    }
    {
      const M=win.TT99Goodies.angles,bridge=win.TT99Goodies.modeControl,relations=['corresponding','alternate','alternate-exterior','co-interior'];
      for(const fact of relations)for(let angle=35;angle<=145;angle+=5){
        const m=M.transversalModel({fact,angle}),n=M.transversalModel({fact,angle,transversalParallel:false});
        assert(m.match&&m.parallel&&!n.match&&!n.parallel,'Parallel relationship and nonparallel counterexample: '+fact);
        for(const [model,expected] of [[m,0],[n,15]]){
          const dx=model.upper[0]-model.lower[0],dy=model.lower[1]-model.upper[1];
          assert(Math.abs(Math.atan2(dy,dx)*180/Math.PI-angle)<1e-8&&model.tilt===expected,'Transversal geometry follows the actual two intersections');
        }
      }
      for(const [topic,total] of [['facts','180°'],['facts:point','360°'],['facts:opposite',null]]){
        assert(bridge.set(topic),'Angle fact reachable');await tick();const svg=doc.querySelector('.gd-ag-visual svg'),handle=svg.querySelector('[data-ag-fact-handle]');assert(handle&&svg.querySelector('[data-ag-fact-equation]')&&svg.querySelector('[data-ag-angle-shade]'),'Visible angle relationship and movable ray');if(total)assert(svg.querySelector('[data-ag-fact-equation]').textContent.endsWith(total),'Explicit angle sum');
        const pic=svg.parentElement,matrix=svg.getScreenCTM(),start=new win.DOMPoint(+handle.getAttribute('cx'),+handle.getAttribute('cy')).matrixTransform(matrix),a=(cap().demo.rotation||0)+75,end=new win.DOMPoint(400+165*Math.cos(a*Math.PI/180),220-165*Math.sin(a*Math.PI/180)).matrixTransform(matrix);handle.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,pointerId:91,button:0,clientX:start.x,clientY:start.y}));pic.dispatchEvent(new win.PointerEvent('pointermove',{bubbles:true,pointerId:91,clientX:end.x,clientY:end.y}));pic.dispatchEvent(new win.PointerEvent('pointerup',{bubbles:true,pointerId:91,clientX:end.x,clientY:end.y}));assert(cap().demo.angle===75,'Direct ray manipulation updates the actual angle');
      }
      for(const fact of relations){
        assert(bridge.set('facts:'+fact),'Direct navigation opens '+fact);await tick();
        let visual=doc.querySelector('.gd-ag-visual svg');
        assert(visual.querySelectorAll('[data-ag-transversal-parallel]').length===2&&visual.querySelectorAll('[data-ag-angle-mark]').length===2,'Teaching shows matched angle arcs and parallel markings');
        assert(visual.querySelectorAll('[data-ag-angle-shade]').length===2&&visual.querySelector('[data-ag-fact-handle="transversal"]'),'Angle pair highlighted and crossing line draggable');
        doc.querySelector('[data-ag-action="transversal-parallel"]').click();await tick();visual=doc.querySelector('.gd-ag-visual svg');
        assert(!visual.querySelector('[data-ag-transversal-parallel]')&&visual.querySelector('[data-ag-transversal-condition]').dataset.agTransversalCondition==='nonparallel','Nonparallel counterexample is visible');
        const pack=P.createDocument();pack.addCurrent(id,cap());const paper=P.renderItem(pack.list()[0],false);
        assert(paper.querySelector('[data-ag-transversal-condition]').dataset.agTransversalCondition==='nonparallel','Published teaching diagram retains counterexample');
        doc.querySelector('[data-ag-action="transversal-parallel"]').click();await tick();
      }
    }
    {
      const M=win.TT99Goodies.angles,ref=(shapeView,extra={})=>M.shapeTeachingReference({mode:'polygon',shapeView,...extra});
      for(const [shape,axes,order] of [['square',4,4],['rectangle',2,2],['rhombus',2,2],['parallelogram',0,2],['kite',1,1],['equilateral',3,3],['isosceles',1,1],['scalene',0,1],['right-triangle',0,1]]){
        const m=ref(shape);assert(m.valid&&m.symmetry.reflection===axes&&m.symmetry.rotation===order,'Shape reference correctly calculates symmetry: '+shape);
        assert(m.groups.length===3&&m.area>0&&m.perimeter>0,'Shape reference exposes properties, diagonals and formulae: '+shape);
      }
      for(let n=3;n<=12;n++){const m=ref('regular',{n});assert(m.symmetry.reflection===n&&m.symmetry.rotation===n,'Regular polygon symmetry: '+n);assert(m.groups[1].rows[0][1].endsWith('= '+n*(n-3)/2),'General diagonal formula: '+n)}
      const rect=ref('rectangle'),pts=rect.points;assert(Math.abs(rect.area-300*180/1600)<1e-9&&Math.abs(rect.perimeter-2*(300+180)/40)<1e-9,'Rectangle model dimensions agree with numerical area/perimeter');
      assert(!ref('free-polygon',{n:4,polygonPoints:[[0,0],[80,80],[0,80],[80,0]]}).valid,'Invalid polygon does not claim valid properties');
      assert(win.TT99Goodies.modeControl.set('polygon:rectangle'),'Rectangle reference accessible directly');await tick();
      const panel=doc.querySelector('.gd-ag-shape-reference');assert(panel?.dataset.agTeachingScreen==='explore'&&panel.querySelector('[data-ag-teaching-explore]').getAttribute('aria-pressed')==='true'&&panel.parentElement.firstElementChild===panel,'Explorer starts with persistent top navigation and no stacked lesson');assert(panel?.open&&panel.querySelectorAll('section[data-ag-teaching-panel="properties"]').length===3&&panel.querySelector('[data-ag-rotation-reference]')&&panel.textContent.includes('A = lw'),'Reference visible without opening settings');
      const pack=P.createDocument();pack.addCurrent(id,cap());const printed=P.renderItem(pack.list()[0],false);
      assert(printed.querySelectorAll('[data-ag-shape-reference-group]').length===3&&printed.textContent.includes('A = lw'),'Published teaching diagram includes reference');
      assert(panel.querySelectorAll('[data-ag-reference-graphic]').length===3,'Reference contains three dedicated visual explanations');
      assert(panel.querySelectorAll('[data-ag-reflection-axis]').length===2&&panel.querySelectorAll('[data-ag-reference-diagonal]').length===2&&panel.querySelector('[data-ag-reference-right-angle]'),'Rectangle graphics show actual reflection axes, diagonals and perpendicular height');
      assert(printed.querySelectorAll('[data-ag-reference-graphic]').length===3&&!printed.querySelector('[data-ag-polygon-proof-graphic],[data-ag-rotation-graphic],[data-ag-basic-area-graphic]'),'Properties publication excludes unrelated topics');
      assert(win.TT99Goodies.modeControl.set('polygon:square'),'Square visual reference accessible');await tick();
      assert(doc.querySelector('.gd-ag-shape-reference').querySelectorAll('[data-ag-reflection-axis]').length===4,'Square reference shows four axes, not rectangle defaults');
      assert(win.TT99Goodies.modeControl.set('polygon:free-polygon'),'Free polygon visual reference accessible');await tick();
      assert(doc.querySelector('.gd-ag-shape-reference').querySelectorAll('[data-ag-reference-triangle]').length===cap().demo.n-2,'Polygon reference shows actual ear-clipped triangulation');
      for(const shape of ['equilateral','isosceles','scalene','right-triangle','parallelogram','rhombus','trapezium']){
        const m=ref(shape),proof=M.shapeAreaProof(m);assert(proof&&Math.abs(proof.originalArea/1600-m.area)<1e-7,'Area proof starts from actual model: '+shape);
        assert(Math.abs(proof.finalArea-proof.originalArea*proof.copies)<1e-6,'Area proof preserves exact area: '+shape);
        const area=pts=>Math.abs(pts.reduce((sum,p,i)=>sum+p[0]*pts[(i+1)%pts.length][1]-p[1]*pts[(i+1)%pts.length][0],0))/2;
        assert(Math.abs(proof.steps[2].pieces.reduce((s,p)=>s+area(p),0)-proof.finalArea)<1e-6,'Final proof pieces have expected area: '+shape);
        const v=proof.target.map((p,i)=>p.map((x,k)=>proof.target[(i+1)%4][k]-x));
        assert(Math.hypot(v[0][0]+v[2][0],v[0][1]+v[2][1])<1e-6&&Math.hypot(v[1][0]+v[3][0],v[1][1]+v[3][1])<1e-6,'Final boundary is a parallelogram: '+shape);
      }
      for(const shape of ['rectangle','square','kite']){
        const m=ref(shape),a=M.basicAreaModel(m);assert(a&&Math.abs(a.area-m.area)<1e-8,'Basic area picture matches exact geometry: '+shape);
        assert(win.TT99Goodies.modeControl.set('polygon:'+shape),'Basic area topic accessible');await tick();doc.querySelector('[data-ag-teaching-tab="proof"]').click();await tick();
        const panel=doc.querySelector('[data-ag-basic-area]'),graphic=panel.querySelector('[data-ag-basic-area-graphic]');const basicFormula=panel.querySelector('[data-ag-basic-area-formula]');assert(basicFormula?.textContent.startsWith('A =')&&(basicFormula.compareDocumentPosition(graphic)&4),'Basic area formula precedes the diagram');const formulaBox=basicFormula.getBoundingClientRect(),graphicBox=graphic.getBoundingClientRect();assert(formulaBox.height>0&&graphicBox.height>0&&formulaBox.bottom<=graphicBox.top+1,'Formula visually appears above area diagram');
        assert(!panel.hidden&&graphic.dataset.agBasicAreaGraphic===a.kind,'Area picture shown');
        const verifyBasicDimensions=svg=>{
          const points=node=>node.getAttribute('points').split(' ').map(p=>p.split(',').map(Number)),edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]),rect=node=>{const x=Number(node.getAttribute('x')),y=Number(node.getAttribute('y')),w=Number(node.getAttribute('width')),h=Number(node.getAttribute('height'));return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]},ends=node=>[1,2].map(i=>[Number(node.getAttribute('x'+i)),Number(node.getAttribute('y'+i))]);
          let measured,lines;
          if(shape==='kite'){
            measured=['d1','d2'].map(d=>ends(svg.querySelector('[data-ag-basic-diagonal="'+d+'"]')));
            const [[left,right],[top,bottom]]=measured;
            lines=[...edges([left,top,right,bottom]),...measured];
            const box=svg.querySelector('[data-ag-kite-box]');if(box)lines.push(...edges(rect(box)));
          }else{
            const p=rect(svg.querySelector('[data-ag-basic-outline="rectangle"]'));measured=[[p[3],p[2]],[p[0],p[3]]];lines=edges(p);
          }
          const labels=[...svg.querySelectorAll('[data-ag-teaching-dimension]')],occupied=[];
          assert(labels.length===2,'Both basic area dimensions are visible: '+shape);
          if(shape!=='kite')assert(labels.every(n=>n.dataset.agDimensionPosition==='outside'),'Rectangle and square area dimensions are outside the shape');
          for(const [i,label] of labels.entries()){
            checkTeachingEdge(label,...measured[i]);
            const angle=Number(label.getAttribute('transform').slice(7).split(' ')[0]),box=M.labelBox([Number(label.getAttribute('x')),Number(label.getAttribute('y'))],angle,label.textContent,Number(label.getAttribute('font-size')));
            assert(!lines.some(([p,q])=>M.labelIntersectsLine(box,p,q)),'Basic area dimensions avoid actual SVG outlines and crossed diagonals: '+shape+' / '+label.textContent);
            if(shape!=='kite'){
              const [a,b]=measured[i],axis=i===0?1:0,extent=Math.abs(box.u[axis])*box.hw+Math.abs(box.v[axis])*box.hh;
              assert(i===0?box.p[axis]-extent>a[axis]:box.p[axis]+extent<a[axis],'Entire basic area dimension stays beyond its measured bottom or left edge: '+shape+' / '+label.textContent);
            }
            assert(!occupied.some(b=>M.boxesOverlap(box,b)),'Basic area dimensions do not overlap: '+shape);
            occupied.push(box);
          }
        };
        verifyBasicDimensions(graphic);

        assert(shape==='kite'?graphic.querySelectorAll('[data-ag-kite-inside]').length===4&&graphic.querySelectorAll('[data-ag-kite-outside]').length===4:graphic.querySelector('[data-ag-unit-square]'),'Meaningful area units or matched triangles');
        const actualArea=M.basicAreaModel(M.shapeTeachingReference(cap().demo)),progressPlay=panel.querySelector('[data-ag-basic-area-play]'),areaTotal=M.basicAreaProgress(actualArea).total;assert(progressPlay&&!progressPlay.disabled,'Basic area has an accessible demonstration');
        progressPlay.click();const reduced=win.matchMedia('(prefers-reduced-motion: reduce)').matches,initialStep=reduced?areaTotal:1;assert(Number(panel.querySelector('[data-ag-basic-area-graphic]').dataset.agBasicAreaStep)===initialStep,'Demonstration begins with first piece or completes with reduced motion');
        if(!reduced){progressPlay.click();await tick(100);assert(Number(panel.querySelector('[data-ag-basic-area-graphic]').dataset.agBasicAreaStep)===1,'Pause preserves first step');const first=M.basicAreaProgress(actualArea,1),progressText=panel.querySelector('[data-ag-basic-area-progress]').textContent;assert(progressText.includes(Number(first.area.toFixed(2))+' cm²'),'First step displays exact accumulated area: '+shape+' / expected '+first.area+' / actual '+progressText);if(shape==='kite')assert(panel.querySelectorAll('[data-ag-kite-inside]').length===1&&panel.querySelectorAll('[data-ag-kite-outside]').length===1,'Kite highlights one matching pair');else assert(Math.abs(Number(panel.querySelector('[data-ag-basic-covered-height]').dataset.agBasicCoveredHeight)-first.height)<1e-8,'Rectangle fills the first actual row');
          const progressPack=P.createDocument();progressPack.addCurrent(id,cap());const progressPaper=P.renderItem(progressPack.list()[0],false).querySelector('[data-ag-basic-area-graphic]');assert(progressPaper.dataset.agBasicAreaStep==='1','Printed demonstration preserves selected intermediate step');verifyBasicDimensions(progressPaper);
          progressPlay.click();for(let j=0;j<25*areaTotal&&Number(panel.querySelector('[data-ag-basic-area-graphic]').dataset.agBasicAreaStep)!==areaTotal;j++)await tick(50);assert(Number(panel.querySelector('[data-ag-basic-area-graphic]').dataset.agBasicAreaStep)===areaTotal,'Resume reaches full area without resetting');
        }
        panel.querySelector('[data-ag-basic-area-toggle]').click();assert(!panel.querySelector('[data-ag-unit-square],[data-ag-kite-box]'),'Can hide construction overlay');
        verifyBasicDimensions(panel.querySelector('[data-ag-basic-area-graphic]'));
        const basicPack=P.createDocument();basicPack.addCurrent(id,cap());const publishedBasic=P.renderItem(basicPack.list()[0],false).querySelector('[data-ag-basic-area-graphic]');assert(publishedBasic,'Basic area picture published');verifyBasicDimensions(publishedBasic);
      }
      assert(win.TT99Goodies.modeControl.set('polygon:parallelogram'),'Parallelogram proof accessible');await tick();
      const proofPanel=doc.querySelector('[data-ag-area-proof]');assert(proofPanel?.querySelector('[data-ag-proof-next]'),'Area proof has visible step controls');
      doc.querySelector('[data-ag-teaching-tab="proof"]').click();await tick();
      assert(proofPanel.querySelector('[data-ag-proof-play]')&&proofPanel.querySelector('[data-ag-proof-manual]').open===false,'Replay and result are primary; manual steps optional');
      proofPanel.querySelector('[data-ag-proof-play]').click();for(let j=0;j<100&&!proofPanel.querySelector('[data-ag-proof-play]').textContent.includes('Replay');j++)await tick(50);
      assert(proofPanel.querySelector('[data-ag-proof-outline]')&&proofPanel.querySelector('[data-ag-proof-play]').textContent.includes('Replay'),'Area rearrangement completes at exact result');
      proofPanel.querySelector('[data-ag-proof-reset]').click();proofPanel.querySelector('[data-ag-proof-final]').click();
      assert(proofPanel.querySelector('[data-ag-proof-outline]'),'Static result available without animation');
      proofPanel.querySelector('[data-ag-proof-reset]').click();proofPanel.querySelector('[data-ag-proof-next]').click();proofPanel.querySelector('[data-ag-proof-next]').click();
      assert(proofPanel.querySelector('[data-ag-proof-outline]')&&proofPanel.querySelector('[data-ag-proof-next]').disabled,'Area proof reaches completed dissection');
      proofPanel.querySelector('[data-ag-proof-reset]').click();assert(proofPanel.querySelector('[data-ag-proof-back]').disabled,'Area proof restarts');
      const proofDimensions=Array.from(proofPanel.querySelectorAll('[data-ag-teaching-dimension]')),proofHeight=proofDimensions.find(l=>l.textContent==='h'),proofBase=proofDimensions.find(l=>l.textContent==='b');assert(proofHeight&&proofBase,'Area proof identifies base and height on diagram');assert(Math.abs(Number(proofHeight.getAttribute('transform').slice(7).split(' ')[0]))===90&&Number(proofBase.getAttribute('transform').slice(7).split(' ')[0])===0,'Area proof height is vertical and base horizontal');
      assert(proofPanel.querySelector('.gd-ag-teaching-formula').textContent.includes('b')&&proofPanel.querySelector('.gd-ag-teaching-formula').textContent.includes('h'),'Formula uses the diagram variables');

      const verifyProofClearance=svg=>{
        const points=node=>node.getAttribute('points').split(' ').map(v=>v.split(',').map(Number)),ends=node=>[1,2].map(i=>[Number(node.getAttribute('x'+i)),Number(node.getAttribute('y'+i))]);
        const stage=Number(svg.dataset.agAreaProofGraphic),pieces=[...svg.querySelectorAll('[data-ag-proof-piece]')].map(points),outlineNode=svg.querySelector('[data-ag-proof-outline]'),outline=outlineNode?points(outlineNode):pieces[0],edges=pieces.flatMap(p=>p.map((a,i)=>[a,p[(i+1)%p.length]]));
        const rails=[...svg.querySelectorAll('[data-ag-proof-dimension-line="rail"]')],guides=[...svg.querySelectorAll('[data-ag-proof-dimension-line]')],labels=[...svg.querySelectorAll('[data-ag-teaching-dimension]')],occupied=[];
        if(stage===1){assert(!rails.length&&!labels.length,'Moving pieces are not covered by stationary dimensions');return}
        const top=Math.min(...outline.map(p=>p[1])),bottom=Math.max(...outline.map(p=>p[1])),left=Math.min(...outline.map(p=>p[0])),atY=y=>outline.filter(p=>Math.abs(p[1]-y)<1e-6).map(p=>p[0]),close=(a,b)=>Math.abs(a-b)<1e-6;
        assert(rails.length>=2&&labels.length===rails.length,'All proof rails have readable labels');
        for(const rail of rails){
          const name=rail.dataset.agProofDimensionName,[a,b]=ends(rail),label=labels.find(n=>n.dataset.agProofDimensionLabel===name);
          assert(label?.dataset.agDimensionPosition==='outside','Proof label is exterior: '+name);checkTeachingEdge(label,a,b);
          const extensions=guides.filter(n=>n.dataset.agProofDimensionLine==='extension'&&n.dataset.agProofDimensionName===name);
          assert(extensions.length===2,'Each dimension has two witness lines: '+name);
          for(const line of extensions){const [p,q]=ends(line);assert(outline.some(v=>close(v[0],p[0])&&close(v[1],p[1])),'Witness begins at actual shape vertex');assert([a,b].some(v=>close(v[0],q[0])&&close(v[1],q[1])),'Witness ends on dimension rail')}
          if(name==='h')assert(close(a[0],b[0])&&a[0]<left&&close(a[1],bottom)&&close(b[1],top),'Height rail stays outside and spans the perpendicular separation');
          else{const y=name==='a'?top:bottom,xx=atY(y);assert(close(a[1],b[1])&&(name==='a'?a[1]<top:a[1]>bottom)&&close(a[0],Math.min(...xx))&&close(b[0],Math.max(...xx)),'Base rail spans the real supporting edge: '+name)}
        }
        for(const label of labels){const rotation=Number(label.getAttribute('transform').slice(7).split(' ')[0]),box=M.labelBox([Number(label.getAttribute('x')),Number(label.getAttribute('y'))],rotation,label.textContent,Number(label.getAttribute('font-size')));assert(![...edges,...guides.map(ends)].some(([a,b])=>M.labelIntersectsLine(box,a,b)),'Area proof dimension avoids boundaries and dimension lines');assert(!occupied.some(b=>M.boxesOverlap(box,b)),'Area proof dimensions do not overlap');occupied.push(box)}
      };
      verifyProofClearance(proofPanel.querySelector('[data-ag-area-proof-graphic]'));
      const proofPack=P.createDocument();proofPack.addCurrent(id,cap());const printedProofs=P.renderItem(proofPack.list()[0],false).querySelectorAll('[data-ag-area-proof-graphic]');assert(printedProofs.length===3,'All proof stages included in print');for(const svg of printedProofs)verifyProofClearance(svg);
      for(const shape of ['equilateral','isosceles','scalene','right-triangle','rhombus','trapezium']){
        assert(win.TT99Goodies.modeControl.set('polygon:'+shape),'Area proof family accessible: '+shape);await tick();doc.querySelector('[data-ag-teaching-tab="proof"]').click();await tick();
        const panel=doc.querySelector('[data-ag-area-proof]');verifyProofClearance(panel.querySelector('[data-ag-area-proof-graphic]'));
        panel.querySelector('[data-ag-proof-final]').click();verifyProofClearance(panel.querySelector('[data-ag-area-proof-graphic]'));
        const pack=P.createDocument();pack.addCurrent(id,cap());const printed=P.renderItem(pack.list()[0],false).querySelectorAll('[data-ag-area-proof-graphic]');assert(printed.length===3,'Every area proof stage published: '+shape);for(const svg of printed)verifyProofClearance(svg);
        if(shape==='trapezium'){assert(printed[0].querySelector('[data-ag-proof-dimension-label="a"]')&&printed[0].querySelector('[data-ag-proof-dimension-label="b"]')&&printed[2].querySelector('[data-ag-proof-dimension-label="a + b"]'),'Trapezium proof distinguishes both original bases and their combined length')}
      }
      for(const [shape,order] of [['square',4],['rectangle',2],['equilateral',3],['scalene',1],['rhombus',2],['kite',1]]){
        const m=ref(shape),step=360/order;
        for(let i=0;i<=order;i++)assert(M.rotationInvestigation(m,i*step).matches,'Exact matching turn for '+shape);
        assert(!M.rotationInvestigation(m,step/2).matches,'Nonmatching intermediate turn for '+shape);
        assert(!M.rotationInvestigation(m,step-.001).matches,'Rounded near-match remains distinct: '+shape);
      }
      assert(win.TT99Goodies.modeControl.set('polygon:square'),'Rotation investigation accessible');await tick();
      const rotationPanel=doc.querySelector('[data-ag-rotation-reference]'),rotationSlider=rotationPanel.querySelector('[data-ag-rotation-slider]');
      rotationSlider.value=45;rotationSlider.dispatchEvent(new win.Event('input',{bubbles:true}));
      assert(rotationPanel.querySelector('[data-ag-rotation-graphic]').dataset.agRotationMatch==='false','45 degree square turn is not a match');
      assert(rotationPanel.querySelector('[data-ag-rotation-progress]').dataset.agRotationProgress==='0','No matching positions counted before the first quarter turn');
      const arcGraphic=rotationPanel.querySelector('[data-ag-rotation-graphic]'),turnArc=arcGraphic.querySelector('[data-ag-rotation-turn-arc]'),rayDirection=n=>Math.atan2(Number(n.getAttribute('cy'))-120,Number(n.getAttribute('cx'))-210),arcDirection=p=>Math.atan2(p.y-120,p.x-210),angleError=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));assert(turnArc&&angleError(arcDirection(turnArc.getPointAtLength(0)),rayDirection(arcGraphic.querySelector('[data-ag-rotation-start-vertex]')))<1e-5&&angleError(arcDirection(turnArc.getPointAtLength(turnArc.getTotalLength())),rayDirection(arcGraphic.querySelector('[data-ag-rotation-moving-vertex]')))<1e-5,'Rotation arc starts and ends on the actual corner rays');

      rotationPanel.querySelector('[data-ag-rotation-next-match]').click();assert(rotationPanel.querySelector('[data-ag-rotation-graphic]').dataset.agRotationMatch==='true'&&Number(rotationSlider.value)===90,'Next matching rotation moves to 90 degrees');
      assert(rotationPanel.querySelector('[data-ag-rotation-progress]').dataset.agRotationProgress==='1','First quarter turn counts one matching position');for(let j=2;j<=4;j++){rotationPanel.querySelector('[data-ag-rotation-next-match]').click();assert(rotationPanel.querySelector('[data-ag-rotation-progress]').dataset.agRotationProgress===String(j),'Count each matching position exactly once, including 360 degrees')}assert(Number(rotationSlider.value)===360,'Full turn completes order four');
      rotationPanel.querySelector('[data-ag-rotation-reset]').click();assert(Number(rotationSlider.value)===0,'Rotation reset');
      assert(rotationPanel.querySelector('[data-ag-rotation-order]').textContent.includes('360° ÷ 4 = 90°'),'Square order and smallest matching turn are explained');
      doc.querySelector('[data-ag-teaching-tab="symmetry"]').click();await tick();assert(!rotationPanel.hidden,'Rotation lesson is visible before starting animation');
      rotationPanel.querySelector('[data-ag-rotation-full-turn]').click();
      if(!win.matchMedia('(prefers-reduced-motion: reduce)').matches){for(let j=0;j<40&&Number(rotationSlider.value)!==90;j++)await tick(50);assert(Number(rotationSlider.value)===90&&rotationPanel.querySelector('[data-ag-rotation-graphic]').dataset.agRotationMatch==='true','Full turn pauses at first exact square match')}
      else assert(Number(rotationSlider.value)===360,'Reduced motion completes full revolution directly');
      if(!win.matchMedia('(prefers-reduced-motion: reduce)').matches){const fullTurn=rotationPanel.querySelector('[data-ag-rotation-full-turn]');fullTurn.click();const pausedAt=Number(rotationSlider.value);await tick(200);assert(Number(rotationSlider.value)===pausedAt&&fullTurn.getAttribute('aria-pressed')==='false','Pause freezes the rotation demonstration');fullTurn.click();for(let j=0;j<40&&Number(rotationSlider.value)!==180;j++)await tick(50);assert(Number(rotationSlider.value)===180&&rotationPanel.querySelector('[data-ag-rotation-progress]').dataset.agRotationProgress==='2','Continue reaches the second match without resetting')}
      rotationPanel.querySelector('[data-ag-rotation-reset]').click();await tick(80);assert(Number(rotationSlider.value)===0,'Reset cancels full-turn animation');

      doc.querySelector('[data-ag-teaching-tab="symmetry"]').click();await tick();
      const turnPic=rotationPanel.querySelector('[data-ag-rotation-picture]'),turnSvg=turnPic.querySelector('svg'),turnHandle=turnSvg.querySelector('[data-ag-rotation-moving-vertex]'),turnMatrix=turnSvg.getScreenCTM(),turnX=Number(turnHandle.getAttribute('cx')),turnY=Number(turnHandle.getAttribute('cy')),turnStart=new win.DOMPoint(turnX,turnY).matrixTransform(turnMatrix),turnEnd=new win.DOMPoint(210+turnY-120,120-(turnX-210)).matrixTransform(turnMatrix);
      turnHandle.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,pointerId:84,pointerType:'touch',button:0,clientX:turnStart.x,clientY:turnStart.y}));turnPic.dispatchEvent(new win.PointerEvent('pointermove',{bubbles:true,pointerId:84,pointerType:'touch',clientX:turnEnd.x,clientY:turnEnd.y}));turnPic.dispatchEvent(new win.PointerEvent('pointerup',{bubbles:true,pointerId:84,pointerType:'touch'}));
      assert(Number(rotationSlider.value)===90&&turnPic.querySelector('svg').dataset.agRotationMatch==='true','Drag a corner directly through a quarter turn');rotationPanel.querySelector('[data-ag-rotation-reset]').click();
      const rotationPack=P.createDocument();rotationPack.addCurrent(id,cap());const rotationPrint=P.renderItem(rotationPack.list()[0],false);
      assert(rotationPrint.querySelector('[data-ag-rotation-graphic]'),'Rotational symmetry graphic printed');
      assert(rotationPrint.querySelector('[data-ag-rotation-progress]').textContent.includes('0 / 4'),'Printed symmetry preserves matching position count and order');
      const printedView=rotationPrint.viewBox.baseVal;assert([printedView.x,printedView.y,printedView.width,printedView.height].every(Number.isFinite)&&printedView.width>0&&printedView.height>0&&!rotationPrint.outerHTML.includes('NaN'),'Teaching publication has finite SVG geometry: '+rotationPrint.getAttribute('viewBox'));
      for(const [shape,axes] of [['square',4],['rectangle',2],['equilateral',3],['scalene',0],['rhombus',2],['kite',1]]){
        const m=ref(shape),initial=M.reflectionInvestigation(m);
        assert(initial.axes.length===axes,'Reflection investigation finds exact axes: '+shape);
        for(const angle of initial.axes){
          assert(M.reflectionInvestigation(m,angle).matches,'Known axis reflects onto original: '+shape);
          assert(!M.reflectionInvestigation(m,angle,1).matches,'Offset axis cannot match: '+shape);
          assert(!M.reflectionInvestigation(m,Math.min(180,angle+.001)).matches,'Near-axis remains nonmatching: '+shape);
        }
        const v=M.reflectionInvestigation(m,31,12);
        for(let i=0;i<m.n;i++){
          const p=m.points[i],q=v.reflected[i],f=v.feet[i],x=p[0]-q[0],y=p[1]-q[1];
          assert(Math.hypot((p[0]+q[0])/2-f[0],(p[1]+q[1])/2-f[1])<1e-7&&Math.abs(x*v.u[0]+y*v.u[1])<1e-7,'Mirror line perpendicularly bisects corresponding points');
        }
      }
      const reflectionPanel=doc.querySelector('[data-ag-reflection-reference]'),mirrorAngle=reflectionPanel.querySelector('[data-ag-mirror-angle]'),mirrorOffset=reflectionPanel.querySelector('[data-ag-mirror-offset]');
      mirrorAngle.value=20;mirrorAngle.dispatchEvent(new win.Event('input',{bubbles:true}));assert(reflectionPanel.querySelector('[data-ag-reflection-graphic]').dataset.agReflectionMatch==='false','Non-axis visibly fails matching');
      reflectionPanel.querySelector('[data-ag-mirror-next-axis]').click();assert(reflectionPanel.querySelector('[data-ag-reflection-graphic]').dataset.agReflectionMatch==='true','Next exact reflection axis matches');
      mirrorOffset.value=10;mirrorOffset.dispatchEvent(new win.Event('input',{bubbles:true}));assert(reflectionPanel.querySelector('[data-ag-reflection-graphic]').dataset.agReflectionMatch==='false','Moving mirror line away from centre changes match');
      reflectionPanel.querySelector('[data-ag-mirror-reset]').click();assert(Number(mirrorOffset.value)===0&&Number(mirrorAngle.value)===0,'Mirror investigation resets');
      assert(reflectionPanel.querySelector('[data-ag-reflection-count]').textContent.includes('4 lines of symmetry'),'Square reflection lesson states the number of symmetry lines');
      assert(!reflectionPanel.querySelector('[data-ag-reflection-advanced]').open&&reflectionPanel.querySelector('[data-ag-fold-handle]'),'Physical fold is the default, exact mirror controls optional');
      reflectionPanel.querySelector('[data-ag-fold-play]').click();for(let j=0;j<60&&Number(reflectionPanel.querySelector('[data-ag-fold-progress]').dataset.agFoldProgress)!==1;j++)await tick(50);
      assert(Number(reflectionPanel.querySelector('[data-ag-fold-progress]').dataset.agFoldProgress)===1&&reflectionPanel.querySelector('[data-ag-reflection-result]').textContent.includes('fit exactly'),'Fold animation reaches exact matching half');
      reflectionPanel.querySelector('[data-ag-fold-play]').click();for(let j=0;j<60&&Number(reflectionPanel.querySelector('[data-ag-fold-progress]').dataset.agFoldProgress)!==0;j++)await tick(50);assert(Number(reflectionPanel.querySelector('[data-ag-fold-progress]').dataset.agFoldProgress)===0,'Fold is reversible');
      const allMirrors=reflectionPanel.querySelector('[data-ag-mirror-all]');allMirrors.click();const allMirrorGraphic=reflectionPanel.querySelector('[data-ag-reflection-overview]');assert(allMirrorGraphic&&allMirrors.getAttribute('aria-pressed')==='true'&&allMirrorGraphic.querySelectorAll('[data-ag-reflection-overview-axis]').length===4,'Show all four exact square axes simultaneously');assert(!allMirrorGraphic.querySelector('[data-ag-fold-layer],[data-ag-reflection-image]')&&reflectionPanel.querySelector('[data-ag-fold-play]').disabled,'All-lines view removes fold overlay and prevents contradictory folding');
      for(const axis of allMirrorGraphic.querySelectorAll('[data-ag-reflection-overview-axis]')){assert(M.reflectionInvestigation(ref('square'),Number(axis.dataset.agReflectionOverviewAxis)).matches,'Every displayed symmetry line is mathematically valid');assert(Math.abs((Number(axis.getAttribute('x1'))+Number(axis.getAttribute('x2')))/2-210)<1e-7&&Math.abs((Number(axis.getAttribute('y1'))+Number(axis.getAttribute('y2')))/2-137)<1e-7,'Overview axes pass through shape centre')}
      const allMirrorPack=P.createDocument();allMirrorPack.addCurrent(id,cap());assert(P.renderItem(allMirrorPack.list()[0],false).querySelectorAll('[data-ag-reflection-overview-axis]').length===4,'Printed lesson retains selected all-lines view');
      allMirrors.click();assert(reflectionPanel.querySelector('[data-ag-fold-handle]')&&!reflectionPanel.querySelector('[data-ag-reflection-overview]')&&!reflectionPanel.querySelector('[data-ag-fold-play]').disabled,'Return to folding restores original interaction');
      assert(rotationPrint.querySelector('[data-ag-reflection-graphic]'),'Reflection illustration included in publication');assert(rotationPrint.querySelectorAll('[data-ag-reflection-equal-distance]').length===2,'Printed mirror diagram marks equal perpendicular distances');
      for(const [shape,expected] of [['square',['Quadrilateral','Trapezium','Parallelogram','Rectangle','Kite','Rhombus','Square']],['rectangle',['Quadrilateral','Trapezium','Parallelogram','Rectangle']],['rhombus',['Quadrilateral','Trapezium','Parallelogram','Kite','Rhombus']],['parallelogram',['Quadrilateral','Trapezium','Parallelogram']],['kite',['Quadrilateral','Kite']],['trapezium',['Quadrilateral','Trapezium']]]){
        const f=M.quadrilateralFamilyModel(ref(shape).points);
        assert(f.members.length===expected.length&&expected.every(x=>f.members.includes(x)),'Inclusive family membership: '+shape);
        assert(f.links.every(e=>!f.members.includes(e.child)||f.members.includes(e.parent)),'All hierarchy implications hold: '+shape);
      }
      const familyPanel=doc.querySelector('[data-ag-family-reference]'),familySelect=familyPanel.querySelector('[data-ag-family-select]');
      assert(familyPanel.querySelectorAll('[data-ag-classification-right]').length===4&&familyPanel.querySelectorAll('[data-ag-classification-equal-side]').length===4&&!familyPanel.querySelector('[data-ag-family-more]').open,'Square shows sides and right angles before the hierarchy');assert(familyPanel.querySelectorAll('[data-ag-family-member="true"]').length===7,'Square belongs to all seven inclusive families');const parallelEdges=()=>new Set([...familyPanel.querySelectorAll('[data-ag-classification-parallel]')].map(n=>n.dataset.agClassificationEdge));assert(parallelEdges().size===4&&familyPanel.querySelector('[data-ag-family-also]').textContent.includes('Rectangle')&&familyPanel.querySelector('[data-ag-family-also]').textContent.includes('Rhombus'),'Square parallel pairs and inclusive relationships visible without opening hierarchy');
      familySelect.value='Rectangle';familySelect.dispatchEvent(new win.Event('change',{bubbles:true}));
      assert(familyPanel.querySelectorAll('[data-ag-family-member="true"]').length===4&&familyPanel.querySelector('[data-ag-family-node="Square"]').dataset.agFamilyMember==='false','Rectangle example is not necessarily square');
      familySelect.value='Trapezium';familySelect.dispatchEvent(new win.Event('change',{bubbles:true}));assert(parallelEdges().size===2,'Trapezium marks only its one pair of parallel edges');familySelect.value='Concave quadrilateral';familySelect.dispatchEvent(new win.Event('change',{bubbles:true}));assert(familyPanel.querySelectorAll('[data-ag-family-member="true"]').length===1,'Concave example belongs only to general quadrilateral family');
      familySelect.value='current';familySelect.dispatchEvent(new win.Event('change',{bubbles:true}));assert(familyPanel.querySelectorAll('[data-ag-family-member="true"]').length===7,'Return to current square');
      assert(!rotationPrint.querySelector('[data-ag-family-graphic],[data-ag-classification-picture]'),'Symmetry print excludes shape classification');
      doc.querySelector('[data-ag-teaching-tab="families"]').click();await tick();familySelect.value='Rectangle';familySelect.dispatchEvent(new win.Event('change',{bubbles:true}));
      const familyPack=P.createDocument();familyPack.addCurrent(id,cap());const familyPrint=P.renderItem(familyPack.list()[0],false);
      assert(familyPrint.querySelector('[data-ag-classification-picture]')&&familyPrint.textContent.includes('Rectangle')&&!familyPrint.querySelector('[data-ag-family-graphic],[data-ag-rotation-graphic]'),'Selected example printed without optional hierarchy');
      familyPanel.querySelector('[data-ag-family-more]').open=true;await tick();const fullFamilyPack=P.createDocument();fullFamilyPack.addCurrent(id,cap());assert(P.renderItem(fullFamilyPack.list()[0],false).querySelector('[data-ag-family-graphic]'),'Expanded hierarchy printed when requested');
      for(const sides of ['Equilateral','Isosceles','Scalene'])for(const kind of ['Acute','Right-angled','Obtuse']){
        const pts=M.triangleFamilyExample(sides,kind),possible=sides!=='Equilateral'||kind==='Acute';
        assert(!!pts===possible,'Triangle classification feasibility: '+sides+' '+kind);
        if(!pts)continue;
        const f=M.triangleFamilyModel(pts);assert(f.sides===sides&&f.kind===kind&&f.cells.filter(c=>c.selected).length===1,'Triangle example actually satisfies both classifications');
        assert(f.cells.filter(c=>c.possible).length===7,'Exactly seven feasible classification combinations');
        assert(Math.abs(f.angles.reduce((s,v)=>s+v,0)-180)<1e-8,'Triangle example angle sum');
        if(sides==='Equilateral')assert(f.members.includes('Isosceles'),'Equilateral triangle also has inclusive isosceles membership');
      }
      assert(win.TT99Goodies.modeControl.set('polygon:equilateral'),'Triangle classification investigation accessible');await tick();
      const trianglePanel=doc.querySelector('[data-ag-triangle-family-reference]'),triangleSelect=trianglePanel.querySelector('[data-ag-triangle-family-select]');
      assert(trianglePanel.querySelectorAll('[data-ag-classification-angle]').length===3&&trianglePanel.querySelectorAll('[data-ag-classification-equal-side]').length===3&&!trianglePanel.querySelector('[data-ag-triangle-family-more]').open,'Triangle classification starts with actual marked sides and angles');assert(trianglePanel.querySelector('[data-ag-triangle-family-cell="Equilateral|Acute"]').dataset.agFamilySelected==='true','Current equilateral example highlighted');assert(trianglePanel.querySelectorAll('[data-ag-classification-length]').length===3,'Triangle displays all three measured side lengths on diagram');assert([...trianglePanel.querySelectorAll('[data-ag-classification-length]')].every(n=>n.dataset.agDimensionPosition==='outside'),'Equilateral triangle classification keeps side dimensions outside');
      triangleSelect.value='Isosceles|Right-angled';triangleSelect.dispatchEvent(new win.Event('change',{bubbles:true}));
      assert(trianglePanel.querySelector('[data-ag-triangle-family-cell="Isosceles|Right-angled"]').dataset.agFamilySelected==='true'&&trianglePanel.textContent.includes('45°'),'Isosceles right triangle selection gives accurate example');
      assert(trianglePanel.querySelectorAll('[data-ag-family-possible="false"]').length===2,'Impossible equilateral right and obtuse cells explicitly shown');
      triangleSelect.value='current';triangleSelect.dispatchEvent(new win.Event('change',{bubbles:true}));
      doc.querySelector('[data-ag-teaching-tab="families"]').click();await tick();const trianglePack=P.createDocument();trianglePack.addCurrent(id,cap());const trianglePrint=P.renderItem(trianglePack.list()[0],false);assert(trianglePrint.querySelector('[data-ag-classification-picture]')&&!trianglePrint.querySelector('[data-ag-triangle-family-graphic]'),'Triangle classification primary picture printed');trianglePanel.querySelector('[data-ag-triangle-family-more]').open=true;await tick();const extendedTrianglePack=P.createDocument();extendedTrianglePack.addCurrent(id,cap());assert(P.renderItem(extendedTrianglePack.list()[0],false).querySelector('[data-ag-triangle-family-graphic]'),'Optional classification grid printed when open');trianglePanel.querySelector('[data-ag-triangle-family-more]').open=false;await tick();
      // Transformation invariants: use independent coordinate and metric checks.
      {
        const close=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
        assert(M.transformationInvestigation({valid:false})===null,'Invalid polygon cannot produce a transformation');
        for(const shape of ['square','rectangle','kite','scalene','free-polygon','regular']){
          const m=ref(shape),base=M.transformationInvestigation(m,{dx:0,dy:0});
          for(const kind of ['translation','rotation','reflection','enlargement'])for(const factor of [.25,1,1.5,2]){
            const t=M.transformationInvestigation(m,{kind,dx:-3.5,dy:2.25,angle:37,px:.65,py:-.4,factor}),k=kind==='enlargement'?factor:1;
            assert(close(t.after.length,t.before.length*k)&&close(t.after.perimeter,t.before.perimeter*k)&&close(t.after.area,t.before.area*k*k),'Transformation metric invariants: '+shape+' '+kind+' '+factor);
            assert(close(t.before.area,base.before.area)&&t.congruent===(k===1),'Original is unchanged and congruence is accurate');
            for(let i=0;i<t.original.length;i++){
              const a=t.original[i],b=t.image[i],o=t.pivot,v=[a[0]-o[0],a[1]-o[1]],w=[b[0]-o[0],b[1]-o[1]];
              for(let j=0;j<i;j++)assert(close(dist(a,t.original[j])*k,dist(b,t.image[j])),'Every corresponding pair scales uniformly');
              if(kind==='translation')assert(close(b[0]-a[0],-3.5*40)&&close(b[1]-a[1],-2.25*40),'Translation uses mathematical up and right');
              if(kind==='rotation'){const q=37*Math.PI/180;assert(close(w[0],v[0]*Math.cos(q)+v[1]*Math.sin(q))&&close(w[1],-v[0]*Math.sin(q)+v[1]*Math.cos(q)),'Positive rotation is anticlockwise in screen coordinates')}
              if(kind==='reflection')assert(close((v[0]+w[0])*(-t.u[1])+(v[1]+w[1])*t.u[0],0)&&close((w[0]-v[0])*t.u[0]+(w[1]-v[1])*t.u[1],0),'Mirror bisects corresponding segment at right angles');
              if(kind==='enlargement')assert(close(w[0],v[0]*k)&&close(w[1],v[1]*k),'Enlargement rays have correct scale about O');
            }
          }
        }
        const limits=M.transformationInvestigation(ref('square'),{kind:'reflection',angle:-30,px:8,py:-8});
        assert(limits.angle===0&&limits.px===1&&limits.py===-1,'Mirror slider and model share bounds');
        assert(M.transformationInvestigation(ref('square'),{factor:null}).factor===1.5,'Missing factor uses meaningful default');
        const tab=doc.querySelector('[data-ag-teaching-tab="transformations"]');assert(tab,'Transformation lesson accessible');tab.click();await tick();
        const lesson=doc.querySelector('[data-ag-transformation-reference]'),graphic=()=>lesson.querySelector('[data-ag-transformation-graphic]'),setField=(key,value)=>{const input=lesson.querySelector('[data-ag-transform-field="'+key+'"]');assert(input,'Transformation field exists: '+key);input.value=value;input.dispatchEvent(new win.Event('input',{bubbles:true}))};
        for(const kind of ['translation','rotation','reflection','enlargement']){
          lesson.querySelector('[data-ag-transform-kind="'+kind+'"]').click();await tick();
          assert(graphic().dataset.agTransformationGraphic===kind&&graphic().querySelectorAll('[data-ag-transform-correspondence]').length===3,'Correct visible original and image for '+kind);
          assert(lesson.querySelector('[data-ag-transform-kind="'+kind+'"]').getAttribute('aria-pressed')==='true','Selected mode announced');
          if(kind==='translation'){setField('dx',-3);setField('dy',2);assert(lesson.querySelector('[data-ag-transform-action]').textContent.includes('left')&&lesson.querySelector('[data-ag-transform-action]').textContent.includes('up'),'Translation describes actual movement')}
          if(kind==='rotation'){setField('angle',-90);assert(graphic().querySelector('[data-ag-transform-turn]')&&lesson.querySelector('[data-ag-transform-action]').textContent.includes('clockwise'),'Rotation includes actual turn')}
          if(kind==='reflection'){setField('angle',90);assert(graphic().querySelector('[data-ag-transform-mirror]'),'Reflection displays mirror line')}
          if(kind==='enlargement'){setField('factor',.5);assert(graphic().querySelectorAll('[data-ag-transform-ray]').length===3&&lesson.querySelector('[data-ag-transform-note]').textContent.includes('0.5:1'),'Reduction shows corresponding rays and ratio')}
          const item=P.createDocument();item.addCurrent(id,cap());const paper=P.renderItem(item.list()[0],false);
          assert(paper.querySelector('[data-ag-transformation-graphic]').dataset.agTransformationGraphic===kind&&[...paper.querySelectorAll('text')].map(n=>n.textContent).join(' ').includes(lesson.querySelector('[data-ag-transform-result]').textContent),'Published transformation preserves selected measurements: '+kind);
          assert(!paper.querySelector('[data-ag-transform-drag],[data-ag-rotation-graphic]'),'Published diagram has no interactive handles or unrelated lessons');
        }
        lesson.querySelector('[data-ag-transform-reset]').click();assert(Number(lesson.querySelector('[data-ag-transform-field="factor"]').value)===1.5,'Reset restores scale factor');
        const moveTransform=(kind,deltaX,deltaY,cancel=false)=>{
          const svg=graphic(),surface=svg.parentElement,node=svg.querySelector('[data-ag-transform-drag="'+kind+'"]'),matrix=svg.getScreenCTM(),frame=svg._agTransformFrame;
          const start=new win.DOMPoint(280,153).matrixTransform(matrix),end=new win.DOMPoint(280+deltaX*frame.s,153-deltaY*frame.s).matrixTransform(matrix);
          const emit=(target,type,p)=>target.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:197,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}));
          assert(node,'Transformation has a draggable handle: '+kind);emit(node,'pointerdown',start);emit(surface,'pointermove',end);emit(surface,cancel?'pointercancel':'pointerup',end);
        };
        lesson.querySelector('[data-ag-transform-kind="translation"]').click();lesson.querySelector('[data-ag-transform-reset]').click();moveTransform('translation',40,40);
        let state=cap().demo.transformationSettings;assert(state.dx===3&&state.dy===2,'Drag translation moves image by one centimetre in each axis');
        moveTransform('translation',-80,0,true);assert(cap().demo.transformationSettings.dx===3,'Cancelled translation restores initial state');
        lesson.querySelector('[data-ag-transform-kind="rotation"]').click();lesson.querySelector('[data-ag-transform-reset]').click();
        const extent=M.transformationInvestigation(ref('equilateral'),{kind:'rotation'}).extent;
        moveTransform('pivot',extent*.25,extent*.25);state=cap().demo.transformationSettings;assert(state.px===.25&&state.py===.25,'Centre drag follows pointer');
        moveTransform('pivot',extent*.5,0,true);assert(cap().demo.transformationSettings.px===.25,'Cancelled centre drag restores initial state');

      }
      {
        const tab=doc.querySelector('[data-ag-teaching-tab="measurement"]');assert(tab,'Measurement lesson accessible');tab.click();await tick();
        const lesson=doc.querySelector('[data-ag-measurement-reference]'),graphic=()=>lesson.querySelector('[data-ag-measurement-graphic]'),select=(key,value)=>{const input=lesson.querySelector('[data-ag-measurement-field="'+key+'"]');assert(input,'Measurement field exists: '+key);input.value=value;input.dispatchEvent(new win.Event('change',{bubbles:true}))};
        for(const kind of ['scale','units','compound']){
          lesson.querySelector('[data-ag-measurement-kind="'+kind+'"]').click();await tick();assert(graphic().dataset.agMeasurementGraphic===kind&&!graphic().querySelector('[data-ag-measurement-answer]'),'Measurement mode starts with prediction: '+kind);
          if(kind==='scale'){select('width',8);select('ratio',50);assert(graphic().querySelectorAll('[data-ag-measurement-edge]').length===2,'Scale plan shows dimensions along the sides');assert([...graphic().querySelectorAll('[data-ag-measurement-edge]')].every(n=>n.dataset.agDimensionPosition==='outside'),'Scale plan dimensions are exterior')}
          if(kind==='units'){select('unit','m');assert(graphic().querySelector('[data-ag-measurement-unit-cell]'),'Square unit diagram identifies a grid cell')}
          if(kind==='compound'){select('width',6);select('height',4);select('notchWidth',2);select('notchHeight',2);assert(graphic().querySelector('[data-ag-measurement-compound]'),'L-shape visible')}
          lesson.querySelector('[data-ag-measurement-reveal]').click();assert(graphic().querySelector('[data-ag-measurement-answer]')&&lesson.querySelector('[data-ag-measurement-result]').textContent.length>0,'Reveal shows computed answer');
          if(kind==='units')assert(lesson.querySelector('[data-ag-measurement-result]').textContent.includes('10000'),'Square metres convert to 10000 square centimetres');
          if(kind==='compound'){assert(graphic().querySelectorAll('[data-ag-measurement-part]').length===2,'Split method marks two parts');select('method','subtract');assert(!graphic().querySelector('[data-ag-measurement-answer]'),'Changing method returns to prediction');lesson.querySelector('[data-ag-measurement-reveal]').click();assert(graphic().querySelector('[data-ag-measurement-cutout]'),'Subtraction method marks missing rectangle')}
          const item=P.createDocument();item.addCurrent(id,cap());const paper=P.renderItem(item.list()[0],false);assert(paper.querySelector('[data-ag-measurement-graphic]').dataset.agMeasurementGraphic===kind&&paper.querySelector('[data-ag-measurement-answer]'),'Measurement publication retains revealed mode');
          lesson.querySelector('[data-ag-measurement-reveal]').click();const hidden=P.createDocument();hidden.addCurrent(id,cap());assert(!P.renderItem(hidden.list()[0],false).querySelector('[data-ag-measurement-answer]'),'Unrevealed measurement publication does not leak diagram answer');
        }
        lesson.querySelector('[data-ag-measurement-reset]').click();assert(cap().demo.measurementSettings.method==='split'&&!cap().demo.measurementSettings.reveal,'Measurement reset restores defaults');
      }
      result('pending','board','Geometry transformation and measurement checks complete; checking landscape teaching layout');
      // Real embedded layout: active tabs occupy space, inactive cards do not.
      const teaching=doc.querySelector('.gd-ag-shape-reference'),teachingStage=doc.getElementById('gd-stage'),teachingTab=key=>teaching.querySelector('[data-ag-teaching-tab="'+key+'"]');
      assert(teachingTab('properties')&&teachingTab('symmetry')&&teachingTab('families')&&teachingTab('proof'),'All triangle teaching groups directly accessible');
      for(const key of ['properties','polygon-proof','symmetry','families','proof']){
        teachingTab(key).click();await tick(60);
        const active=[...teaching.querySelectorAll('[data-ag-teaching-panel="'+key+'"]')];
        assert(active.length&&active.every(el=>!el.hidden&&el.getBoundingClientRect().height>0),'Selected teaching group is visible: '+key);
        assert([...teaching.querySelectorAll('[data-ag-teaching-panel]')].filter(el=>el.dataset.agTeachingPanel!==key).every(el=>el.hidden&&el.getBoundingClientRect().height===0),'Inactive sections take no layout space');
        assert(teachingStage.scrollWidth<=teachingStage.clientWidth+2,'No horizontal teaching overflow: '+key);
        assert(['auto','scroll'].includes(win.getComputedStyle(teachingStage).overflowY),'Embedded teaching stage has scroll fallback');
        teachingStage.scrollTop=teachingStage.scrollHeight;await tick();
        const bottom=Math.max(...active.map(el=>el.getBoundingClientRect().bottom));
        assert(bottom<=teachingStage.getBoundingClientRect().bottom+3,'Last active teaching card can be reached: '+key);
        teachingStage.scrollTop=0;
      }
      teachingTab('properties').click();
      assert(teaching.dataset.agTeachingScreen==='lesson'&&win.getComputedStyle(doc.querySelector('.gd-ag-visual')).display==='none','Lesson replaces rather than stacks underneath the explorer');teaching.querySelector('[data-ag-teaching-explore]').click();assert(teaching.dataset.agTeachingScreen==='explore'&&win.getComputedStyle(doc.querySelector('.gd-ag-visual')).display!=='none','Explore returns to the actual shape');teachingTab('properties').click();
      const stableGeometrySize=()=>[fixture.frame.style.width,fixture.frame.style.height,fixture.frame.style.getPropertyValue('--gd-board-base-w'),fixture.frame.style.getPropertyValue('--gd-board-base-h')].join('|');
      await tick(100);const geometrySize=stableGeometrySize();
      for(let repeat=0;repeat<3;repeat++){for(const key of ['properties','symmetry']){teachingTab(key).click();await tick(60);assert(stableGeometrySize()===geometrySize,'Geometry lesson switches must not resize the outer widget')}teaching.querySelector('[data-ag-teaching-explore]').click();await tick(60);assert(stableGeometrySize()===geometrySize,'Returning to explorer must retain allocated dimensions')}
      teachingTab('properties').click();await tick(100);assert(stableGeometrySize()===geometrySize,'Geometry size remains stable after layout settles');
      const max=fixture.frame.querySelector('[data-board-maximise]');max.click();await tick(80);
      assert(fixture.frame.classList.contains('is-geometry-teaching-max')&&fixture.frame.style.getPropertyValue('--gd-board-scale')==='1','Maximised teaching uses actual viewport width instead of scaling down a tall report');
      teachingTab('symmetry').click();await tick();
      teachingStage.scrollTop=teachingStage.scrollHeight;await tick();
      const reflectionBottom=teaching.querySelector('[data-ag-reflection-reference]').getBoundingClientRect().bottom;
      assert(reflectionBottom<=teachingStage.getBoundingClientRect().bottom+3,'Reflection controls reachable in maximised teaching widget');
      if(win.matchMedia('(min-width:800px) and (min-height:480px) and (orientation:landscape)').matches){
        teaching.querySelector('[data-ag-teaching-explore]').click();await tick(80);
        const title=teaching.querySelector('[data-ag-teaching-title]'),exploreControls=teachingStage.querySelector('[data-ag-shape-explore-controls]'),exploreSvg=teachingStage.querySelector('.gd-ag-visual>svg');
        assert(title.textContent==='Equilateral triangle'&&title.getBoundingClientRect().height>0,'Explorer has a descriptive visible shape title: '+title.textContent);
        assert(teachingStage.scrollHeight<=teachingStage.clientHeight+3&&exploreControls.getBoundingClientRect().bottom<=teachingStage.getBoundingClientRect().bottom+3&&exploreSvg.getBoundingClientRect().bottom<=teachingStage.getBoundingClientRect().bottom+3,'Explorer diagram fits remaining landscape height: '+teachingStage.scrollHeight+'/'+teachingStage.clientHeight);
        exploreControls.querySelector('[data-ag-polygon-shade]').click();await tick(60);assert(teachingStage.scrollHeight<=teachingStage.clientHeight+3,'Open shade tools do not cause explorer scrolling');exploreControls.querySelector('[data-ag-polygon-shade]').click();await tick(40);
        for(const key of ['properties','polygon-proof','symmetry','families','proof','shape-measures','area-comparison','transformations','measurement']){const tab=teachingTab(key);if(!tab)continue;tab.click();await tick(60);assert(teachingStage.scrollHeight<=teachingStage.clientHeight+3,'Landscape teaching fits a single screen: '+key+' '+teachingStage.scrollHeight+'/'+teachingStage.clientHeight);assert(teaching.querySelector('[data-ag-teaching-tabs]').getBoundingClientRect().top>=teachingStage.getBoundingClientRect().top-1,'Topic navigation remains at top: '+key);}
      }
      if(win.matchMedia('(min-width:800px) and (min-height:480px) and (orientation:landscape)').matches){
        for(const [key,selector,core] of [['polygon-proof','[data-ag-diagonal-enrichment]','[data-ag-angle-sum-picture]'],['families','[data-ag-triangle-family-more]','[data-ag-triangle-family-primary]'],['symmetry','[data-ag-reflection-advanced]','[data-ag-rotation-reference]']]){
          teachingTab(key).click();await tick(40);const detail=teaching.querySelector(selector),picture=teaching.querySelector(core);assert(detail&&picture,'Advanced page exists: '+key);
          detail.querySelector('summary').click();await tick(60);assert(detail.open&&win.getComputedStyle(picture).display==='none','Advanced page replaces primary content: '+key);
          assert(teachingStage.scrollHeight<=teachingStage.clientHeight+3,'Landscape detail fits a single screen: '+key+' '+teachingStage.scrollHeight+'/'+teachingStage.clientHeight);
          assert(detail.querySelector('[data-ag-detail-back]').getBoundingClientRect().height>0,'Back to lesson is visible: '+key);
          detail.querySelector('summary').click();await tick(40);assert(!detail.open&&win.getComputedStyle(picture).display!=='none','Returning restores the core lesson: '+key);
        }
      }
      // Exercise real iframe viewport sizes, not a CSS transform of a large lesson.
      const teachingIframe=fixture.frame.querySelector('iframe'),priorTeachingStyle=teachingIframe.style.cssText;
      const teachingAudit=[];
      try{
        for(const [width,height] of [[1280,720],[1024,600]]){
          teachingIframe.style.setProperty('width',width+'px','important');teachingIframe.style.setProperty('height',height+'px','important');await tick(80);
          assert(Math.abs(win.innerWidth-width)<=2&&Math.abs(win.innerHeight-height)<=2,'Teaching audit uses actual viewport '+width+'×'+height+' (got '+win.innerWidth+'×'+win.innerHeight+')');
          for(const shape of ['equilateral','right-triangle','rectangle','square','parallelogram','trapezium','kite','free-polygon']){
            assert(win.TT99Goodies.modeControl.set('polygon:'+shape),'Teaching audit shape accessible: '+shape);await tick(20);
            const panel=doc.querySelector('.gd-ag-shape-reference'),stage=doc.getElementById('gd-stage');
            for(const tab of [...panel.querySelectorAll('[data-ag-teaching-tab]')]){
              const key=tab.dataset.agTeachingTab;if(tab.hidden||tab.disabled)continue;tab.click();await tick(20);
              const bound=stage.getBoundingClientRect(),nav=panel.querySelector('[data-ag-teaching-tabs]').getBoundingClientRect();
              const overflowX=stage.scrollWidth-stage.clientWidth,overflowY=stage.scrollHeight-stage.clientHeight;
              if(key==='properties'&&['trapezium','kite'].includes(shape)){
                const area=panel.querySelector('[data-ag-reference-graphic="area"]'),checks=shape==='trapezium'?[['[data-ag-reference-second-base]','[data-ag-reference-parallel-base]']]:[['[data-ag-reference-diagonal-dimension="d₁"]','[data-ag-reference-area-diagonal="AC"]'],['[data-ag-reference-diagonal-dimension="d₂"]','[data-ag-reference-area-diagonal="BD"]']];
                for(const [labelSelector,lineSelector] of checks){
                  const label=area?.querySelector(labelSelector),line=area?.querySelector(lineSelector);
                  const angle=Number(label?.getAttribute('transform')?.slice(7).split(' ')[0]),dx=Number(line?.getAttribute('x2'))-Number(line?.getAttribute('x1')),dy=Number(line?.getAttribute('y2'))-Number(line?.getAttribute('y1'));
                  if(!label||!line||!Number.isFinite(angle)||Math.abs(angle)>90.00001||Math.abs(Math.sin(angle*Math.PI/180-Math.atan2(dy,dx)))>1e-6)teachingAudit.push({width,height,shape,key,dimension:labelSelector,problem:'missing or misaligned label'});
                }
              }
              if(overflowX>3||overflowY>3||nav.top<bound.top-2||nav.bottom>bound.bottom+2)teachingAudit.push({width,height,shape,key,overflowX,overflowY});
            }
          }
        }
      }finally{teachingIframe.style.cssText=priorTeachingStyle;await tick(60);win.TT99Goodies.modeControl.set('polygon:equilateral');await tick(40)}
      assert(!teachingAudit.length,'Landscape teaching audit overflow: '+JSON.stringify(teachingAudit));
      result('pending','board','Landscape teaching audit complete; continuing composition QA');
      max.click();await tick(80);assert(!fixture.frame.classList.contains('is-geometry-teaching-max'),'Restoring leaves teaching maximisation cleanly');
      for(const m of [...Array.from({length:10},(_,i)=>ref('regular',{n:i+3})),...M.polygonInvestigationExamples().map(e=>ref('free-polygon',{n:e.points.length,polygonPoints:e.points}))]){
        for(let vertex=0;vertex<m.n;vertex++){
          const p=M.polygonFormulaProof(m.points,vertex),n=m.n;
          assert(p.from.length===n-3&&p.all.length===n*(n-3)/2&&p.ordered.length===2*p.all.length,'Diagonal counting and double counting');
          assert(p.triangles.length===n-2&&p.internal.length===n-3,'Triangulation counts for convex and concave examples');
          const total=p.triangles.reduce((sum,tri)=>sum+M.polygonArea(tri.map(i=>p.points[i])),0);
          assert(Math.abs(total-M.polygonArea(p.points))<1e-6&&Math.abs(p.interiorSum-(n-2)*180)<1e-7,'Triangulation covers shape and explains angle sum');
        }
      }
      assert(win.TT99Goodies.modeControl.set('polygon'),'Polygon proof accessible');await tick();
      const polygonPanel=doc.querySelector('[data-ag-polygon-proof]');doc.querySelector('[data-ag-teaching-tab="polygon-proof"]').click();await tick();
      const polygonProof=M.polygonFormulaProof(M.shapeTeachingReference(cap().demo).points),nextProof=polygonPanel.querySelector('[data-ag-polygon-proof-next]'),vertexChoice=polygonPanel.querySelector('[data-ag-polygon-proof-vertex]'),extra=polygonPanel.querySelector('[data-ag-diagonal-enrichment]'),anglePicture=polygonPanel.querySelector('[data-ag-angle-sum-picture]');
      assert(!extra.open&&anglePicture.querySelectorAll('[data-ag-proof-triangle]').length===polygonProof.n-2&&anglePicture.querySelector('[data-ag-proof-equation]').textContent.includes(String((polygonProof.n-2)*180)+'°'),'Default lesson immediately shows angle sum using coloured triangles');
      assert(!anglePicture.querySelector('[data-ag-proof-counted-diagonal]'),'Diagonal counting is not part of the core lesson');
      const playSum=polygonPanel.querySelector('[data-ag-angle-sum-play]');assert(playSum&&Number(anglePicture.dataset.agAngleSumCount)===polygonProof.n-2,'Complete angle-sum example is shown by default');playSum.click();if(!win.matchMedia('(prefers-reduced-motion: reduce)').matches&&polygonProof.n>3){assert(anglePicture.querySelectorAll('[data-ag-angle-sum-counted="true"]').length===1&&anglePicture.querySelector('[data-ag-proof-equation]').textContent.includes('1 × 180°'),'Demonstration counts one triangle at a time');playSum.click()}assert(Number(anglePicture.dataset.agAngleSumCount)===polygonProof.n-2&&anglePicture.querySelectorAll('[data-ag-angle-sum-counted="true"]').length===polygonProof.n-2,'Show result restores complete triangulation');

      const polygonPack=P.createDocument();polygonPack.addCurrent(id,cap());assert(P.renderItem(polygonPack.list()[0],false).querySelectorAll('[data-ag-polygon-proof-graphic]').length===1,'Default publication contains angle sum only');
      extra.open=true;await tick();assert(win.getComputedStyle(anglePicture).display==='none'&&extra.querySelector('[data-ag-detail-back]').getBoundingClientRect().height>0,'Advanced diagonals replace angle sum and offer Back');vertexChoice.value=2;vertexChoice.dispatchEvent(new win.Event('change',{bubbles:true}));assert(extra.querySelectorAll('[data-ag-proof-counted-diagonal]').length===polygonProof.n-3,'Optional diagonal investigation retained');
      nextProof.click();assert(extra.querySelectorAll('[data-ag-proof-counted-diagonal]').length===polygonProof.all.length,'All unique diagonals shown');
      nextProof.click();assert(nextProof.disabled&&extra.querySelector('[data-ag-proof-double-example]'),'Optional double counting explanation');
      polygonPanel.querySelector('[data-ag-polygon-proof-reset]').click();assert(polygonPanel.querySelector('[data-ag-polygon-proof-back]').disabled,'Diagonal investigation reset');
      const extendedPack=P.createDocument();extendedPack.addCurrent(id,cap());assert(P.renderItem(extendedPack.list()[0],false).querySelectorAll('[data-ag-polygon-proof-graphic]').length===4,'Optional diagonal stages printable');
      assert(win.TT99Goodies.modeControl.set('polygon:scalene'),'Triangle angle sum accessible');await tick();doc.querySelector('[data-ag-teaching-tab="polygon-proof"]').click();await tick();
      const triangleSum=doc.querySelector('[data-ag-angle-sum-picture]');const angleFormula=doc.querySelector('[data-ag-angle-sum-formula]');assert(angleFormula?.textContent==='Interior angle sum = 180°'&&(angleFormula.compareDocumentPosition(triangleSum)&4),'Angle sum introduced before corner rearrangement');assert(angleFormula.getBoundingClientRect().bottom<=triangleSum.getBoundingClientRect().top+1,'Angle sum formula visibly above diagram');assert(triangleSum.querySelectorAll('[data-ag-angle-sum-corner]').length===3&&triangleSum.querySelectorAll('[data-ag-angle-sum-piece]').length===3&&triangleSum.textContent.includes('180°'),'Actual triangle corners rearranged on a straight line');
      const trianglePlay=doc.querySelector('[data-ag-angle-sum-play]');trianglePlay.click();if(!win.matchMedia('(prefers-reduced-motion: reduce)').matches){assert(triangleSum.querySelectorAll('[data-ag-angle-sum-piece]').length===1,'Triangle demonstration reveals first corner');trianglePlay.click()}assert(triangleSum.querySelectorAll('[data-ag-angle-sum-piece]').length===3,'Complete straight angle can be shown immediately');const triangleSumPack=P.createDocument();triangleSumPack.addCurrent(id,cap());assert(P.renderItem(triangleSumPack.list()[0],false).querySelector('[data-ag-triangle-angle-sum]'),'Triangle angle explanation printable');
      // Exact rearrangement of four congruent triangles; no rounding in model.
      for(const a of [1.25,3,4,7.5,12])for(const b of [1.5,4,5,9.75]){
        for(const angle of [0,.53,1.2]){
          const pts=[[0,0],[40*a,0],[0,40*b]].map(([x,y])=>[100+x*Math.cos(angle)-y*Math.sin(angle),80+x*Math.sin(angle)+y*Math.cos(angle)]),p=M.pythagorasProof(pts);
          const near=(x,y)=>Math.abs(x-y)<1e-8*Math.max(1,Math.abs(y));
          assert(p&&near(p.a*p.a+p.b*p.b,p.c*p.c),'Pythagoras on rotated fractional geometry');
          for(const layout of [p.around,p.together])for(const tri of layout){
            const sides=tri.map((q,i)=>Math.hypot(q[0]-tri[(i+1)%3][0],q[1]-tri[(i+1)%3][1])).sort((x,y)=>x-y),expected=[p.a,p.b,p.c].sort((x,y)=>x-y);
            assert(sides.every((v,i)=>near(v,expected[i]))&&near(M.polygonArea(tri),p.triangleArea),'All rearranged pieces congruent');
          }
          assert(near(M.polygonArea(p.centre),p.c*p.c)&&near(p.small.reduce((s,v)=>s+M.polygonArea(v),0),p.a*p.a+p.b*p.b),'Remaining squares match theorem');
          assert(near(4*p.triangleArea+M.polygonArea(p.centre),p.L*p.L),'Pieces and uncovered area fill outer square');
        }
      }
      assert(!M.pythagorasProof(ref('equilateral').points)&&!M.pythagorasProof(ref('square').points),'Proof only for right triangles');
      assert(win.TT99Goodies.modeControl.set('polygon:right-triangle'),'Pythagoras teaching accessible');await tick();
      doc.querySelector('[data-ag-teaching-tab="pythagoras"]').click();await tick();
      const pp=doc.querySelector('[data-ag-pythagoras-proof]'),pn=pp.querySelector('[data-ag-pythagoras-next]');
      assert(!pp.hidden&&pp.querySelectorAll('[data-ag-pythagoras-side-square]').length===3&&!pp.querySelector('[data-ag-pythagoras-details]').open,'Three squares first, proof optional');
      const verifyPythagorasSides=svg=>{const pts=svg.querySelector('[data-ag-pythagoras-triangle]').getAttribute('points').split(' ').map(p=>p.split(',').map(Number));for(const [name,i,j] of [['a',0,1],['b',0,2],['c',1,2]]){const label=svg.querySelector('[data-ag-pythagoras-side-dimension="'+name+'"]');assert(label&&label.textContent===name,'Pythagoras identifies side '+name);checkTeachingEdge(label,pts[i],pts[j]);assert(label.hasAttribute('data-ag-dimension-position'),'Pythagoras sides use exterior-first placement');}};
      verifyPythagorasSides(pp.querySelector('[data-ag-pythagoras-squares]'));
pp.querySelector('[data-ag-pythagoras-details]').open=true;assert(pp.querySelectorAll('[data-ag-pythagoras-piece]').length===4,'Four congruent triangles available');
      pn.click();assert(pp.querySelector('[data-ag-pythagoras-square="c"]'),'Central hypotenuse square');
      pn.click();assert(pp.querySelectorAll('[data-ag-pythagoras-square]').length===2,'Two leg squares');
      pn.click();assert(pn.disabled&&pp.querySelectorAll('[data-ag-pythagoras-piece]').length===8&&pp.querySelectorAll('[data-ag-pythagoras-outer]').length===2,'Two equal-area arrangements compared');
      pp.querySelector('[data-ag-pythagoras-reset]').click();assert(pp.querySelector('[data-ag-pythagoras-back]').disabled,'Proof reset');
      await tick();const pythPack=P.createDocument();pythPack.addCurrent(id,cap());assert(P.renderItem(pythPack.list()[0],false).querySelectorAll('[data-ag-pythagoras-graphic]').length===4,'Optional Pythagoras proof printable');
      pp.querySelector('[data-ag-pythagoras-details]').open=false;await tick();const pythCorePack=P.createDocument();pythCorePack.addCurrent(id,cap());const pythCore=P.renderItem(pythCorePack.list()[0],false);assert(pythCore.querySelectorAll('[data-ag-pythagoras-side-square]').length===3&&!pythCore.querySelector('[data-ag-pythagoras-graphic],[data-ag-area-proof-graphic]'),'Default Pythagoras publication is the three-square relationship only');
      verifyPythagorasSides(pythCore.querySelector('[data-ag-pythagoras-squares]'));
      const missing=new Set();for(let i=0;i<60;i++){const t=M.generate({type:'pythagoras',enrichment:true},()=> (i+.5)/60);missing.add(t.missingSide);assert(Number(t.answer)===(t.missingSide==='base'?t.baseLength:t.missingSide==='height'?t.length:t.hypotenuse),'Missing leg or hypotenuse answer');assert(t.baseLength*t.baseLength+t.length*t.length===t.hypotenuse*t.hypotenuse,'Generated exact Pythagorean triple');const item=P.record(id,'challenge',t),pupil=P.renderItem(item,false),teacher=P.renderItem(item,true);assert(pupil.textContent.includes('x')&&teacher.textContent.includes(String(t.answer)),'Pupil unknown and teacher answer published');}assert(missing.size===3,'All three missing-side cases generated');
      for(const kind of ['base-height','perimeter','area'])for(const base of [3,6,7.5])for(const height of [3,4,6.25]){
        const limits=M.areaComparison(kind,undefined,base,height);
        for(let value=limits.min;value<=limits.max;value+=.5){
          const m=M.areaComparison(kind,value,base,height),[a,b]=m.shapes,near=(x,y)=>Math.abs(x-y)<1e-8;
          assert(m.shapes.every(s=>near(M.polygonArea(s.points),s.area)&&s.height>0&&s.width>0),'Comparison exact positive geometry');
          assert(kind==='perimeter'?near(a.perimeter,b.perimeter):near(a.area,b.area),'Area/perimeter invariant across parameter range');
          if(kind==='base-height')assert(near(a.width,b.width)&&near(a.height,b.height),'Same perpendicular height including external altitude');
        }
      }
      const cases=[['base-height',8],['perimeter',2],['area',3]];
      for(const [kind,value] of cases){const [a,b]=M.areaComparison(kind,value).shapes;assert(kind==='perimeter'?a.area!==b.area:Math.abs(a.perimeter-b.perimeter)>1e-6,'Concrete counterexamples change the non-invariant quantity')}
      for(const m of [...Array.from({length:10},(_,i)=>ref('regular',{n:i+3})),...M.polygonInvestigationExamples().map(e=>ref('free-polygon',{n:e.points.length,polygonPoints:e.points}))]){
        const measures=M.shapeMeasureModel(m);
        assert(measures.triangles.length===m.n-2&&measures.edges.length===m.n,'Current polygon has exact decomposition and boundary');
        assert(Math.abs(measures.area-m.area)<1e-8&&Math.abs(measures.perimeter-m.perimeter)<1e-8,'Current shape totals agree with independent geometry model');
        assert(measures.triangles.every(t=>t.area>0)&&measures.edges.every(e=>e.length>0),'Nondegenerate triangle areas and boundary lengths');
      }
      assert(win.TT99Goodies.modeControl.set('polygon'),'General polygon teaching available');await tick();
      const currentReference=M.shapeTeachingReference(cap().demo),measures=M.shapeMeasureModel(currentReference);
      doc.querySelector('[data-ag-teaching-tab="shape-measures"]').click();await tick();
      const measurePanel=doc.querySelector('[data-ag-shape-measures]');
      assert(!measurePanel.hidden&&!doc.querySelector('[data-ag-area-comparison]'),'General polygon area is contextual, with no unrelated triangle/rectangle comparison');
      assert(measurePanel.querySelectorAll('[data-ag-measure-triangle]').length===measures.triangles.length,'Full current polygon area shown by default');
      const manual=measurePanel.querySelector('[data-ag-measure-manual]'),play=measurePanel.querySelector('[data-ag-shape-measure-play]');assert(manual&&!manual.open&&play&&play.getBoundingClientRect().height>0,'Area demonstration is primary; manual inspection starts collapsed');play.click();assert(measurePanel.querySelectorAll('[data-ag-measure-triangle]').length===1||win.matchMedia('(prefers-reduced-motion: reduce)').matches,'Area demonstration begins with a single triangle');manual.open=true;measurePanel.querySelector('[data-ag-shape-measure-restart]').click();assert(measurePanel.querySelectorAll('[data-ag-measure-triangle]').length===1,'Start with the first area piece');
      measurePanel.querySelector('[data-ag-shape-measure-next]').click();assert(measurePanel.querySelectorAll('[data-ag-measure-triangle]').length===Math.min(2,measures.triangles.length),'Build the area one triangle at a time');
      const areaProgress=M.shapeMeasureProgress(measures,'area',Math.min(2,measures.triangles.length));assert(measurePanel.querySelector('[data-ag-measure-added="area"]').textContent.includes(Number(areaProgress.added.toFixed(2))+' cm²')&&measurePanel.querySelector('[data-ag-measure-total="area"]').textContent.includes(Number(areaProgress.subtotal.toFixed(2))+' cm²'),'Area demonstration identifies the newly added piece and exact running total');
      const piecePack=P.createDocument();piecePack.addCurrent(id,cap());const piecePaper=P.renderItem(piecePack.list()[0],false);
      assert(piecePaper.querySelectorAll('[data-ag-measure-triangle]').length===Math.min(2,measures.triangles.length)&&!piecePaper.querySelector('[data-ag-area-comparison-graphic]'),'Selected area step printed without unrelated investigation');
       const printFormula=piecePaper.querySelector('[data-ag-printed-teaching-formula]');assert(printFormula?.textContent.startsWith('A =')&&(printFormula.compareDocumentPosition(piecePaper.querySelector('[data-ag-shape-measure-graphic]'))&4),'Printed area formula precedes the selected worked diagram');
      measurePanel.querySelector('[data-ag-shape-measure-all]').click();assert(measurePanel.querySelectorAll('[data-ag-measure-triangle]').length===measures.triangles.length,'Show all triangles');
      measurePanel.querySelector('[data-ag-shape-measure-mode="perimeter"]').click();assert(measurePanel.querySelector('[data-ag-measure-boundary]')&&!measurePanel.querySelector('[data-ag-measure-triangle]')&&measurePanel.querySelector('[data-ag-shape-measure-steps]').hidden,'Perimeter highlights only outside boundary');
      assert(win.getComputedStyle(measurePanel.querySelector('[data-ag-shape-measure-steps]')).display==='none','Perimeter area controls are actually invisible, not just marked hidden');
      const perimeterControls=measurePanel.querySelector('[data-ag-perimeter-steps]'),nextSide=measurePanel.querySelector('[data-ag-perimeter-next]');assert(win.getComputedStyle(perimeterControls).display!=='none','Perimeter walk has its own compact controls');
      nextSide.click();assert(measurePanel.querySelectorAll('[data-ag-measure-counted-edge]').length===1&&measurePanel.querySelector('[data-ag-measure-counted-edge="0"]'),'Perimeter begins with the first outside edge');
      nextSide.click();const perimeterProgress=M.shapeMeasureProgress(measures,'perimeter',2);assert(measurePanel.querySelectorAll('[data-ag-measure-counted-edge]').length===2&&measurePanel.querySelector('[data-ag-measure-total="perimeter"]').textContent.includes(Number(perimeterProgress.subtotal.toFixed(2))+' cm'),'Perimeter adds the next actual side length');
      const walkingPack=P.createDocument();walkingPack.addCurrent(id,cap());const walkingPaper=P.renderItem(walkingPack.list()[0],false);assert(walkingPaper.querySelectorAll('[data-ag-measure-counted-edge]').length===2&&walkingPaper.querySelector('[data-ag-measure-total="perimeter"]').textContent===measurePanel.querySelector('[data-ag-measure-total="perimeter"]').textContent,'Printed walkthrough preserves the selected step and subtotal');
      measurePanel.querySelector('[data-ag-shape-measure-mode="area"]').click();assert(win.getComputedStyle(perimeterControls).display==='none'&&measurePanel.querySelectorAll('[data-ag-measure-triangle]').length===measures.triangles.length,'Switching modes preserves the area state and hides perimeter controls');
      measurePanel.querySelector('[data-ag-shape-measure-mode="perimeter"]').click();assert(measurePanel.querySelectorAll('[data-ag-measure-counted-edge]').length===2,'Switching back preserves perimeter progress');measurePanel.querySelector('[data-ag-perimeter-all]').click();assert(!measurePanel.querySelector('[data-ag-measure-counted-edge]')&&measurePanel.querySelector('[data-ag-measure-total="perimeter"]').textContent.startsWith('Perimeter:'),'Show total restores the complete outside boundary');
      const perimeterPack=P.createDocument();perimeterPack.addCurrent(id,cap());assert(P.renderItem(perimeterPack.list()[0],false).querySelector('[data-ag-measure-boundary]'),'Perimeter selection captured in publication');
      assert(win.TT99Goodies.modeControl.set('polygon:equilateral'),'Single triangle measurement lesson accessible');await tick();doc.querySelector('[data-ag-teaching-tab="shape-measures"]').click();await tick();const singleMeasure=doc.querySelector('[data-ag-shape-measures]');for(const mode of ['area','perimeter']){singleMeasure.querySelector('[data-ag-shape-measure-mode="'+mode+'"]').click();assert(win.getComputedStyle(singleMeasure.querySelector('[data-ag-shape-measure-steps]')).display==='none','Single triangle never displays decomposition controls: '+mode)}assert(singleMeasure.querySelectorAll('[data-ag-measure-side]').length===3,'Each triangle perimeter side has its length labelled');
      function checkTeachingEdge(label,a,b){assert(label,'Teaching dimension is visible');const rotation=Number(label.getAttribute('transform')?.slice(7).split(' ')[0]);const expected=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;assert(Number.isFinite(rotation)&&Math.abs(rotation)<=90.00001&&Math.abs(Math.sin((rotation-expected)*Math.PI/180))<1e-6,'Teaching dimension follows its measured line upright')}
      const edgeSvg=singleMeasure.querySelector('[data-ag-shape-measure-graphic]'),vertices=edgeSvg.querySelector('[data-ag-measure-boundary]').getAttribute('points').split(' ').map(p=>p.split(',').map(Number));for(const label of edgeSvg.querySelectorAll('[data-ag-measure-side]')){const i=Number(label.dataset.agMeasureSide);checkTeachingEdge(label,vertices[i],vertices[(i+1)%vertices.length]);assert(label.dataset.agDimensionPosition==='outside','Triangle perimeter label stays outside')}
      singleMeasure.querySelector('[data-ag-shape-measure-mode="area"]').click();const measureFormula=singleMeasure.querySelector('[data-ag-shape-measure-formula]');assert(measureFormula?.textContent==='A = ½ × b × h'&&(measureFormula.compareDocumentPosition(singleMeasure.querySelector('[data-ag-shape-measure-picture]'))&4),'Triangle area formula precedes worked diagram');const triangleSvg=singleMeasure.querySelector('[data-ag-shape-measure-graphic]'),heightLine=triangleSvg.querySelector('[data-ag-measure-height]'),basePoints=triangleSvg.querySelector('[data-ag-measure-triangle]').getAttribute('points').split(' ').map(p=>p.split(',').map(Number));const heightEnds=[1,2].map(i=>[Number(heightLine.getAttribute('x'+i)),Number(heightLine.getAttribute('y'+i))]);checkTeachingEdge(triangleSvg.querySelector('[data-ag-measure-height-label]'),...heightEnds);const baseLabel=triangleSvg.querySelector('[data-ag-measure-base-label]');assert(baseLabel&&basePoints.some((a,i)=>{const b=basePoints[(i+1)%basePoints.length],rotation=Number(baseLabel.getAttribute('transform')?.slice(7).split(' ')[0]);return Math.abs(Math.sin(rotation*Math.PI/180-Math.atan2(b[1]-a[1],b[0]-a[0])))<1e-6}),'Triangle base label follows a side');

      // Audit the same SVG renderer used by both the lesson and publication.
      for(const [name,points,external] of [
        ['external-left',[[220,280],[520,280],[120,110]],true],
        ['external-right',[[220,280],[520,280],[640,110]],true],
        ['rotated-external',[[250,100],[440,240],[110,210]],true],
        ['thin',[[100,200],[650,201],[350,205]],false],
        ['short-base',[[300,250],[303,250],[550,70]],true]
      ]){
        const reference=ref('free-triangle',{trianglePoints:points}),measure=M.shapeMeasureModel(reference),area=M.shapeMeasureGraphic(measure,'area'),p=area.querySelector('[data-ag-measure-triangle]').getAttribute('points').split(' ').map(q=>q.split(',').map(Number)),h=area.querySelector('[data-ag-measure-height]'),ends=[1,2].map(i=>[Number(h.getAttribute('x'+i)),Number(h.getAttribute('y'+i))]),u=p[1].map((x,i)=>x-p[0][i]),v=ends[1].map((x,i)=>x-ends[0][i]);
        assert(Math.abs(u[0]*v[0]+u[1]*v[1])<1e-7*Math.hypot(...u)*Math.hypot(...v),'Perpendicular height stays exact: '+name);
        assert(!!area.querySelector('[data-ag-measure-base-extension]')===external,'Base extension is shown only when needed: '+name);
        assert(M.shapeMeasureNote(measure,'area').includes('outside the triangle')===external,'External altitude has a useful explanation: '+name);
        assert(Math.abs(measure.area-reference.area)<1e-8,'Area remains exact: '+name);
        const compact=M.shapeReferenceGraphic(reference,'area'),base=compact.querySelector('[data-ag-reference-base]'),height=compact.querySelector('[data-ag-reference-height]'),right=compact.querySelector('[data-ag-reference-right-angle]'),lineEnds=node=>[1,2].map(i=>[Number(node.getAttribute('x'+i)),Number(node.getAttribute('y'+i))]),[A,B]=lineEnds(base),[Q,F]=lineEnds(height),delta=(a,b)=>b.map((x,i)=>x-a[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],axis=delta(A,B),along=dot(delta(A,F),axis)/dot(axis,axis);
        assert(!!compact.querySelector('[data-ag-reference-base-extension]')===external,'Compact reference extends base when required: '+name);
        assert(Math.abs(dot(axis,delta(F,Q)))<1e-7*Math.hypot(...axis)*Math.hypot(...delta(F,Q)),'Compact height stays perpendicular: '+name);
        const corner=right.getAttribute('points').split(' ').map(q=>q.split(',').map(Number)),arm=delta(F,corner[0]),rise=delta(F,corner[2]);
        assert(dot(arm,axis)*(along>1?-1:1)>0&&dot(rise,delta(F,Q))>0,'Compact right-angle marker faces measured base and height: '+name);
        assert(Math.hypot(...arm)<=Math.hypot(...axis)*.14+1e-8&&Math.hypot(...rise)<=Math.hypot(...delta(F,Q))*.18+1e-8,'Compact right-angle marker scales down for thin or short triangles: '+name);

        for(const [selector,a,b] of [['[data-ag-measure-base-label]',p[0],p[1]],['[data-ag-measure-height-label]',...ends]]){
          const label=area.querySelector(selector);if(label)checkTeachingEdge(label,a,b);else assert(name==='thin'||name==='short-base','Ordinary external altitude must retain both labels: '+name);
        }
      }
      for(const points of [[[100,250],[650,250],[350,245]],[[100,100],[600,100],[600,300],[350,300],[350,150],[100,150]]]){
        const reference=ref(points.length===3?'free-triangle':'free-polygon',points.length===3?{trianglePoints:points}:{n:points.length,polygonPoints:points}),measure=M.shapeMeasureModel(reference),svg=M.shapeMeasureGraphic(measure,'perimeter'),vertices=[...svg.querySelectorAll('[data-ag-measure-vertex]')].map(n=>M.labelBox([Number(n.getAttribute('x')),Number(n.getAttribute('y'))],0,n.textContent,14)),edges=svg.querySelector('[data-ag-measure-boundary]').getAttribute('points').split(' ').map(q=>q.split(',').map(Number)),placed=[];
        for(const label of svg.querySelectorAll('[data-ag-measure-side]')){
          const i=Number(label.dataset.agMeasureSide),angle=Number(label.getAttribute('transform').slice(7).split(' ')[0]),box=M.labelBox([Number(label.getAttribute('x')),Number(label.getAttribute('y'))],angle,label.textContent,Number(label.getAttribute('font-size')));
          checkTeachingEdge(label,edges[i],edges[(i+1)%edges.length]);
          assert(![...vertices,...placed].some(b=>M.boxesOverlap(box,b)),'Perimeter dimensions avoid vertices and other dimension labels');
          assert(M.labelCorners(box).every(q=>q[0]>=4&&q[0]<=496&&q[1]>=4&&q[1]<=239),'Perimeter dimensions stay inside diagram');
          placed.push(box);
        }
        assert(placed.length>0,'Difficult polygon retains useful perimeter dimensions');
      }

      assert(win.TT99Goodies.modeControl.set('polygon:rectangle'),'Area comparison reachable');await tick();
      assert(doc.querySelector('[data-ag-teaching-tab="shape-measures"]').textContent==='Area & perimeter'&&doc.querySelector('[data-ag-teaching-tab="area-comparison"]').textContent==='Compare areas','Rectangle measurements and comparison are separate activities');
      doc.querySelector('[data-ag-teaching-tab="area-comparison"]').click();await tick();
      const cmp=doc.querySelector('[data-ag-area-comparison]'),cs=cmp.querySelector('[data-ag-area-comparison-kind]'),cr=cmp.querySelector('[data-ag-area-comparison-value]'),revealCmp=cmp.querySelector('[data-ag-area-comparison-reveal]');
      assert(!cmp.hidden&&cmp.querySelectorAll('[data-ag-area-comparison-shape]').length===2,'Two shapes compared at common scale');
      cs.value='base-height';cs.dispatchEvent(new win.Event('change',{bubbles:true}));
      cr.click();const entry=doc.querySelector('.gd-touch-keypad');assert(entry&&!entry.querySelector('[data-gd-touch-check]'),'Area comparison offers a signed decimal teaching keypad');
      for(const k of ['Clear','−','1','.','2','5'])entry.querySelector('[data-gd-touch-key="'+k+'"]').click();
      assert(cr.value==='-1.25'&&cap().demo.areaComparisonValue!==-1.25,'Keypad preserves intermediate numeric entry without premature redraw');
      entry.querySelector('[data-gd-touch-done]').click();
      assert(cap().demo.areaComparisonValue===-1.25&&Number(cr.value)===-1.25,'Done commits exact signed fractional apex offset');
      assert(!doc.querySelector('.gd-touch-keypad'),'Teaching keypad closes after committing');
      cr.value='invalid';cr.dispatchEvent(new win.Event('change',{bubbles:true}));assert(Number(cr.value)===-1.25&&cap().demo.areaComparisonValue===-1.25,'Invalid input restores previous valid value');
      for(const [kind,value] of cases){
        cs.value=kind;cs.dispatchEvent(new win.Event('change',{bubbles:true}));cr.value=value;cr.dispatchEvent(new win.Event('change',{bubbles:true}));
        assert(cmp.querySelector('[data-ag-area-comparison-area="1"]').textContent!=='Area = ?','Measurements visible by default');
        const pic=cmp.querySelector('[data-ag-area-comparison-picture]'),svg=pic.querySelector('svg'),handle=pic.querySelector('[data-ag-comparison-handle]'),fixed=pic.querySelector('[data-ag-area-comparison-shape="0"]').getAttribute('points');
        assert(handle&&(!svg.querySelector('[data-ag-comparison-track]')||kind==='base-height'),'Only B has a direct drag handle');
         const formula=cmp.querySelector('[data-ag-area-comparison-formula]'),expectedFormula=kind==='base-height'?'A = ½ × b × h':kind==='perimeter'?'P = 2 × (w + h)':'A = w × h';
         assert(formula?.textContent===expectedFormula&&(formula.compareDocumentPosition(svg)&4),'Comparison formula precedes the diagram');
         const verifyComparisonDimensions=()=>{const g=pic.querySelector('svg');for(let j=0;j<2;j++){const w=g.querySelector('[data-ag-area-comparison-width="'+j+'"]'),h=g.querySelector('[data-ag-area-comparison-height-label="'+j+'"]');assert(w&&h&&Number(w.getAttribute('transform')?.slice(7).split(' ')[0])===0&&Math.abs(Number(h.getAttribute('transform')?.slice(7).split(' ')[0]))===90,'Both shape dimensions remain edge-aligned at '+kind+' '+cr.value);for(const n of [w,h]){const b=M.labelBox([+n.getAttribute('x'),+n.getAttribute('y')],Number(n.getAttribute('transform').slice(7).split(' ')[0]),n.textContent,+n.getAttribute('font-size'));assert(M.labelCorners(b).every(p=>p[0]>=j*320+4-1e-6&&p[0]<=(j+1)*320-4+1e-6&&p[1]>=56-1e-6&&p[1]<=247+1e-6),'Comparison dimensions remain within their own panel')}}};
         for(const extreme of [cr.min,cr.max]){cr.value=extreme;cr.dispatchEvent(new win.Event('change',{bubbles:true}));verifyComparisonDimensions()}
         cr.value=value;cr.dispatchEvent(new win.Event('change',{bubbles:true}));verifyComparisonDimensions();
        const liveHandle=pic.querySelector('[data-ag-comparison-handle]'),liveSvg=pic.querySelector('svg'),x=+liveHandle.dataset.agComparisonOrigin+4.25*+liveHandle.dataset.agComparisonScale,y=+liveHandle.getAttribute('cy'),matrix=liveSvg.getScreenCTM(),start=new win.DOMPoint(+liveHandle.getAttribute('cx'),y).matrixTransform(matrix),end=new win.DOMPoint(x,y).matrixTransform(matrix);
        liveHandle.dispatchEvent(new win.PointerEvent('pointerdown',{bubbles:true,pointerId:71,pointerType:'touch',button:0,clientX:start.x,clientY:start.y}));
        pic.dispatchEvent(new win.PointerEvent('pointermove',{bubbles:true,pointerId:71,pointerType:'touch',clientX:end.x,clientY:end.y}));
        pic.dispatchEvent(new win.PointerEvent('pointerup',{bubbles:true,pointerId:71,pointerType:'touch'}));
        assert(cap().demo.areaComparisonValue===4.25&&pic.querySelector('[data-ag-area-comparison-shape="0"]').getAttribute('points')===fixed,'Dragging B preserves fixed shape and two-decimal coordinate');
        cr.value=value;cr.dispatchEvent(new win.Event('change',{bubbles:true}));
        revealCmp.click();assert(cmp.querySelector('[data-ag-area-comparison-area="1"]').textContent==='Area = ?','Prediction hides measurements');
        revealCmp.click();const snap=cap().demo;assert(snap.areaComparisonKind===kind&&snap.areaComparisonValue===value&&snap.areaComparisonReveal,'Comparison state captured');
        assert(cmp.querySelector('[data-ag-area-comparison-area="1"]').textContent!=='Area = ?','Reveal displays measurements');
         const pack=P.createDocument();pack.addCurrent(id,cap());const printed=P.renderItem(pack.list()[0],false),printedDiagram=printed.querySelector('[data-ag-area-comparison-graphic="'+kind+'"]'),printedFormula=printed.querySelector('[data-ag-printed-teaching-formula]');assert(printedDiagram,'Chosen investigation printable');assert(printedFormula?.textContent===expectedFormula&&(printedFormula.compareDocumentPosition(printedDiagram)&4),'Printed comparison formula precedes the diagram');
      }
      for(const type of ['area-same-base','area-same-perimeter','perimeter-same-area'])for(let i=0;i<40;i++){
        const t=M.generate({type},()=> (i+.5)/40),m=M.areaComparison(t.areaComparisonKind,t.areaComparisonValue,t.baseLength,t.height),b=m.shapes[1],item=P.record(id,'challenge',t),pupil=P.renderItem(item,false),teacher=P.renderItem(item,true);
        assert(Number(t.answer)===(type==='perimeter-same-area'?b.perimeter:b.area),'Generated comparison answer agrees with model');
        const key=type==='perimeter-same-area'?'perimeter':'area',selector='[data-ag-area-comparison-'+key+'="1"]';
        assert(pupil.querySelector(selector).textContent.includes('?')&&!teacher.querySelector(selector).textContent.includes('?'),'Pupil unknown separated from teacher result');
        const given=type==='perimeter-same-area'?'area':type==='area-same-perimeter'?'perimeter':null;
        if(given){const q=i=>'[data-ag-area-comparison-'+given+'="'+i+'"]';assert(pupil.querySelector(q(0)).textContent===pupil.querySelector(q(1)).textContent&&!pupil.querySelector(q(1)).textContent.includes('?'),'Both shapes explicitly display the shared given measurement: '+type);assert(pupil.querySelector('[data-ag-area-comparison-height-label="1"]').textContent==='h = ?','Intermediate height stays unknown');}
        else assert(!pupil.querySelector('[data-ag-area-comparison-perimeter]'),'Triangle area challenge omits irrelevant perimeter figures');
      }
      // Whole-shape givens must be repeated consistently on the diagram,
      // but never substitute the missing answer with a solved dimension.
      for(const type of ['linked-rectangle-perimeter','linked-frame-area','linked-joined-squares','linked-square-circle','linked-trapezium-area','linked-parallelogram-angles']){
        for(let i=0;i<12;i++){
          const task=M.generate({type,enrichment:true},()=> (i+.5)/12),item=P.record(id,'challenge',task),pupil=P.renderItem(item,false),teacher=P.renderItem(item,true),p=pupil.querySelector('[data-ag-linked-given]'),k=teacher.querySelector('[data-ag-linked-given]');
          assert(p&&k&&p.textContent===k.textContent&&!p.textContent.includes('?'),'Given caption consistent on pupil and teacher: '+type);
          const expected=type==='linked-rectangle-perimeter'?2*(task.width+task.height):type==='linked-frame-area'?task.length:type==='linked-joined-squares'||type==='linked-square-circle'?4*task.width:type==='linked-trapezium-area'?(task.width-task.offset)*task.height:task.angle;
          assert(p.textContent.includes(String(expected)),'Given caption agrees with generated task: '+type);
          assert(!pupil.querySelector('[data-ag-linked-answer]'),'Pupil caption does not reveal worked answers: '+type);
        }
      }
      const axes=M.generate({type:'linked-axes-complement'},()=>.5),axesPaper=P.renderItem(P.record(id,'challenge',axes),false);
      assert(!axes.prompt.includes('x-axis')&&![...axesPaper.querySelectorAll('text')].some(n=>/^[xy]-axis$/.test(n.textContent)),'Unknown angles x/y are distinct from coordinate axes');
      const reasoningRows=[...M.GEOMETRY_REASONING,...M.QUAD_REASONING];
      for(const row of reasoningRows){
        const m=M.geometryReasoning(row.id),truth=m.examples.map(ex=>ex.truth);
        assert(m.note&&m.examples.every(ex=>ex.points.every(p=>M.polygonProperties(p))&&ex.evidence),'Each reasoning witness has valid geometry and evidence');
        assert(row.answer==='Always'?truth.every(Boolean):row.answer==='Never'?truth.every(v=>!v):truth.includes(true)&&truth.includes(false),'Witnesses consistent with general reasoning: '+row.id);
      }
      assert(win.TT99Goodies.modeControl.set('polygon:rectangle'),'Reasoning teaching accessible');await tick();
      doc.querySelector('[data-ag-teaching-tab="reasoning"]').click();await tick();
      const rs=doc.querySelector('[data-ag-geometry-reasoning]'),rq=s=>rs.querySelector(s),rsel=rq('[data-ag-reasoning-select]');
      rsel.value='isosceles-right';rsel.dispatchEvent(new win.Event('change',{bubbles:true}));
      rq('[data-ag-reasoning-predict="Sometimes"]').click();
      assert(rq('[data-ag-reasoning-witness]').dataset.agReasoningWitness==='hidden','Prediction does not reveal answer');
      rq('[data-ag-reasoning-test]').click();assert(rq('[data-ag-reasoning-witness]').dataset.agReasoningWitness==='true','Example demonstrates possibility');
      rq('[data-ag-reasoning-next]').click();rq('[data-ag-reasoning-test]').click();assert(rq('[data-ag-reasoning-witness]').dataset.agReasoningWitness==='false','Counterexample checked independently');
      rq('[data-ag-reasoning-reveal]').click();assert(rq('[data-ag-reasoning-result]').textContent.startsWith('Sometimes.'),'General reason revealed separately');assert(rq('[data-ag-reasoning-picture]').querySelectorAll('[data-ag-reasoning-witness]').length===1,'Reasoning reveal keeps one example on screen');
      const rpack=P.createDocument();rpack.addCurrent(id,cap());const rp=P.renderItem(rpack.list()[0],false);assert(rp.querySelector('[data-ag-reasoning-graphic="isosceles-right"]')&&rp.querySelectorAll('[data-ag-reasoning-witness]').length===2,'Selected statement and witnesses published');
      rq('[data-ag-reasoning-reset]').click();assert(!cap().demo.reasoningReveal&&!cap().demo.reasoningPrediction,'Reasoning reset clears prediction');
      const generatedReasoning=new Set();
      for(let i=0;i<80;i++){
        const t=M.generate({type:'geometry-reasoning'},()=> (i+.5)/80),m=M.geometryReasoning(t.reasoningId),item=P.record(id,'challenge',t),pupil=P.renderItem(item,false),teacher=P.answerGraphic(item);
        generatedReasoning.add(t.reasoningId);assert(t.answer===m.answer&&t.note===m.note,'Generated reasoning answer and explanation match catalogue');
        assert(pupil.querySelector('[data-ag-reasoning-space]')&&!pupil.querySelector('[data-ag-reasoning-witness]')&&teacher.getAttribute('data-ag-reasoning-graphic')===m.id&&teacher.querySelectorAll('[data-ag-reasoning-witness]').length===m.examples.length,'Pupil workspace separate from worked examples');
      }
      assert(generatedReasoning.size===M.GEOMETRY_REASONING.length,'All new reasoning statements generated');
      {
      // Assess actual pupil-drawn polygons separately from the general proof.
      const evidenceState=groups=>{
        const st=M.labEmpty(true);st.names=[];
        groups.forEach((p,j)=>{const n=st.points.length;st.points.push(...p.map(([x,y])=>[x+100+j*500,y+100]));p.forEach((_,i)=>st.segments.push([n+i,n+(i+1)%p.length]));});
        st.names=st.points.map((_,i)=>'P'+i);return st;
      };
      const statementTask=row=>({type:M.QUAD_REASONING.includes(row)?'quad-reasoning':'geometry-reasoning',quadStatement:row.id,reasoningId:row.id});
      for(const row of reasoningRows){
        const task=statementTask(row),m=M.geometryReasoning(row.id);
        if(['three-right','two-obtuse','triangle-three-right','equilateral-obtuse'].includes(row.id)){assert(M.reasoningDrawingCheck(M.labEmpty(true),task).manual,'Impossible angle premise requires proof rather than invented drawing');continue}
        const groups=m.examples.flatMap(ex=>ex.points.map(p=>ex.points.length===2?p.map(([x,y])=>[40*x,40*y]):p));
        const st=evidenceState(groups),result=M.reasoningDrawingCheck(st,task);
        assert(result.complete,'Valid drawn witnesses accepted: '+row.id+' '+result.message);
        const blank=M.reasoningDrawingCheck(M.labEmpty(true),task);assert(!blank.complete,'Blank sheet cannot pass drawing check');
        if(row.answer==='Sometimes'){const first=evidenceState(m.examples[0].points.map(p=>m.examples[0].points.length===2?p.map(([x,y])=>[40*x,40*y]):p));assert(!M.reasoningDrawingCheck(first,task).complete,'Sometimes needs both outcomes: '+row.id)}
      }
      const concaveRow=M.QUAD_REASONING.find(r=>r.id==='concave-square'),concaveTask=statementTask(concaveRow),concave=M.quadReasoningPoints('Concave quadrilateral'),square=M.quadReasoningPoints('Square'),st=evidenceState([concave]);
      assert(!M.reasoningDrawingCheck(evidenceState([square]),concaveTask).complete,'Unrelated square is not a witness about concave quadrilaterals');
      const open=JSON.parse(JSON.stringify(st));open.segments.pop();assert(!M.reasoningDrawingCheck(open,concaveTask).complete,'Open polygon rejected');
      const hidden=JSON.parse(JSON.stringify(st));hidden.showConstruction=false;hidden.segmentStyles={};hidden.segmentStyles[hidden.segments[0].map(i=>hidden.names[i]).sort().join(':')]=true;assert(!M.reasoningDrawingCheck(hidden,concaveTask).complete,'Hidden construction lines do not supply evidence');
      const rotated=JSON.parse(JSON.stringify(st));rotated.points=rotated.points.map(([x,y])=>[x*Math.cos(.4)-y*Math.sin(.4),x*Math.sin(.4)+y*Math.cos(.4)]);assert(M.reasoningDrawingCheck(rotated,concaveTask).complete,'Rotated evidence accepted');
      // Native challenge session: actual drawing workspace, choice, explanation, reload and reveal.
      const saved=G.lessonState.capture(id),task=M.generate({type:'quad-reasoning'},()=>.95);
      const base={...saved.model,task:{...task,geometryMode:'polygon',mode:'standard',revealed:false},workflow:'challenge',lab:null,pupil:null};
      G.lessonState.restore(id,{...saved,model:base});await tick();
      assert(doc.querySelector('[data-ag-free-workspace]')&&doc.querySelector('[data-ag-tool="segment"]')&&doc.querySelector('[data-ag-check-reasoning-drawing]'),'Native reasoning has real construction tools, not a printed placeholder');
      assert(!doc.querySelector('[data-ag-quad-reasoning-space]'),'Native reasoning no longer displays static print placeholder');
      doc.querySelector('[data-ag-check-reasoning-drawing]').click();assert(doc.querySelector('[data-ag-reasoning-drawing-result]').dataset.agEvidenceComplete==='false','Empty native drawing cannot pass');
      doc.querySelector('[data-ag-tool="segment"]').click();
      const vertices=[[100,100],[340,100],[180,180],[100,340]],tapEvidence=p=>{const work=doc.querySelector('.gd-ag-lab-canvas'),v=new win.DOMPoint(...p).matrixTransform(work.getScreenCTM());for(const type of ['pointerdown','pointerup'])work.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:187,button:0,clientX:v.x,clientY:v.y}))};
      vertices.forEach((p,i)=>{tapEvidence(p);tapEvidence(vertices[(i+1)%vertices.length])});
      assert(cap().lab.segments.length===4,'Pupil can actually draw a closed counterexample with the ruler');
      doc.querySelector('[data-ag-check-reasoning-drawing]').click();assert(doc.querySelector('[data-ag-reasoning-drawing-result]').dataset.agEvidenceComplete==='true','Pupil-created counterexample passes the drawing assessment');
      const answer=doc.querySelector('[data-ag-reasoning-explanation]');answer.value='A reflex angle is greater than 180 degrees.';answer.dispatchEvent(new win.Event('input',{bubbles:true}));
      const ongoing=G.lessonState.capture(id);G.lessonState.restore(id,{...ongoing,model:{...ongoing.model,lab:st}});await tick();
      doc.querySelector('[data-ag-check-reasoning-drawing]').click();assert(doc.querySelector('[data-ag-reasoning-drawing-result]').dataset.agEvidenceComplete==='true','Restored pupil drawing checked from actual geometry');
      assert(doc.querySelector('[data-ag-reasoning-explanation]').value===answer.value,'Written explanation survives lesson restore');
      doc.querySelector('[data-board-action="reveal"]').click();await tick();assert(doc.querySelector('[data-ag-quad-reasoning-answer]'),'Worked answer available separately');
      doc.querySelector('[data-board-action="reveal"]').click();await tick();assert(doc.querySelector('[data-ag-free-workspace]')&&cap().lab.points.length===4,'Hiding the answer restores the original pupil drawing');
      G.lessonState.restore(id,saved);await tick();
      }

      const linkedGroups=M.challengeGroups({enrichment:true});for(const type of ['linked-isosceles','linked-l-area','linked-right-triangle'])assert(linkedGroups.filter(g=>g.ids.includes(type)).length===1,'Linked challenge appears in exactly one group: '+type);
      for(const type of ['linked-isosceles','linked-l-area','linked-right-triangle'])for(let i=0;i<60;i++){
        const t=M.generate({type,enrichment:true},()=> (i+.5)/60),m=M.linkedGeometry(t),parts=m.parts,near=(x,y)=>Math.abs(x-y)<1e-8;
        assert(parts.length===3&&parts.every((p,j)=>near(p.answer,t.parts[j].answer)),'Linked challenge stores all three exact answers');
        const p=M.polygonProperties(m.points);assert(p,'Valid linked challenge geometry');
        if(type==='linked-isosceles')assert(near(p.angles[0],parts[0].answer)&&near(p.angles[1],parts[1].answer)&&near(parts[1].answer+parts[2].answer,180),'Linked angles agree with actual diagram');
        else if(type==='linked-l-area')assert(near(M.polygonArea(m.points),parts[1].answer)&&near(p.lengths.reduce((a,b)=>a+b,0),parts[2].answer),'Compound area and perimeter agree with actual geometry');
        else assert(near(p.lengths[1],parts[0].answer)&&near(p.lengths.reduce((a,b)=>a+b,0),parts[1].answer)&&near(M.polygonArea(m.points),parts[2].answer),'Right triangle calculations agree with geometry');
        const ck=win.TT99Goodies.challengeKit,spec=ck.pupilSpec('ordered-parts',{parts}),answers=parts.map(p=>String(p.answer));
        assert(ck.pupilAnswerCorrect(spec,answers,t.answer),'All ordered parts accepted');
        const wrong=answers.slice();wrong[1]=String(Number(wrong[1])+1);assert(!ck.pupilAnswerCorrect(spec,wrong,t.answer),'A wrong subanswer cannot pass the whole problem');
        const item=P.record(id,'challenge',t),pupil=P.renderItem(item,false),key=P.answerGraphic(item);
        assert(pupil&&key&&!pupil.querySelector('[data-ag-linked-answer]'),'Linked task publishes a separate pupil diagram');
        assert(type==='linked-isosceles'||key.querySelector('[data-ag-linked-answer]'),'Teacher diagram has the worked values');
      }












    }
    const circleMode=doc.getElementById('ag-mode');circleMode.value='circle';circleMode.dispatchEvent(new win.Event('change',{bubbles:true}));await tick();
    assert(doc.querySelector('.gd-ag-visual svg').textContent.includes('Diameter = 2 × radius'),'Circle explorer explains radius-diameter relationship');
    const beforeRadius=cap().demo.radius||5;doc.querySelector('[data-ag-action="radius-up"]').click();await tick();
    assert(cap().demo.radius===beforeRadius+1,'Circle radius adjusts interactively');
    const circleSvg=()=>doc.querySelector('.gd-ag-visual svg');
    assert([...circleSvg().querySelectorAll('[data-ag-circle-symbol]')].map(n=>n.textContent).sort().join(',')==='D,r','Circle diagram uses only short mathematical symbols');
    assert(circleSvg().querySelector('[data-ag-circle-outline]').getAttribute('fill')==='none','Screen exploration defaults to clean outlines');
    const verifyCircleClearance=out=>{
      const centre=out.querySelector('[data-ag-circle-centre]'),outline=out.querySelector('[data-ag-circle-outline]'),cx=Number(centre.getAttribute('cx')),cy=Number(centre.getAttribute('cy')),r=Number(outline.getAttribute('r')),labels=[...out.querySelectorAll('[data-ag-point-label],[data-ag-circle-symbol]')],at=n=>[Number(n.getAttribute('x')),Number(n.getAttribute('y'))],size=n=>Number(n.getAttribute('font-size'));
      for(const n of labels){const [x,y]=at(n),name=n.textContent;
        assert(n.getAttribute('dominant-baseline')==='central','Circle labels have centred vertical alignment');
        if(name==='O')assert(Math.hypot(x-cx,y-cy)>=size(n),'Centre label clears centre dot and diameter');
        if(name==='D')assert(y-cy>=size(n)*.75,'Diameter symbol clears horizontal diameter');
        if(name==='D'||name==='r'){const transform=n.getAttribute('transform'),angle=Number(transform?.slice(7).split(' ')[0]);let expected=0;if(name==='r'){const edge=out.querySelector('[data-ag-circle-radius-line]');assert(edge,'Radius line present');const dx=Number(edge.getAttribute('x2'))-Number(edge.getAttribute('x1')),dy=Number(edge.getAttribute('y2'))-Number(edge.getAttribute('y1'));expected=Math.atan2(dy,dx)*180/Math.PI;assert(Math.abs(Math.hypot(dx,dy)-r)<1e-8,'Radius endpoint lies exactly on circumference')}assert(transform?.startsWith('rotate(')&&Number.isFinite(angle)&&Math.abs(angle)<=90&&Math.abs(Math.sin((angle-expected)*Math.PI/180))<1e-8,'Circle dimension follows its measurement line: '+name+' '+angle+' vs '+expected)}

        if(n.hasAttribute('data-ag-point-label')&&name!=='O')assert(Math.hypot(x-cx,y-cy)-r>=size(n),'Boundary point label clears circumference');
        if(name==='r'){const a=55*Math.PI/180;assert(Math.abs((x-cx)*Math.sin(a)+(y-cy)*Math.cos(a))>=size(n)*.75,'Radius symbol clears sloping radius')}
      }
      for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){const a=at(labels[i]),b=at(labels[j]);assert(Math.hypot(a[0]-b[0],a[1]-b[1])>=(size(labels[i])+size(labels[j]))/2,'Circle label centres remain separated')}
    };
    verifyCircleClearance(circleSvg());assert(circleSvg().querySelectorAll('[data-ag-diameter-half]').length===2&&circleSvg().querySelectorAll('[data-ag-radius-equal-mark]').length===2,'Diameter visibly comprises two equal radii');
    doc.querySelector('[data-ag-action="circle-extension"]').click();await tick();
    assert(circleSvg().querySelectorAll('[data-ag-circle-formula]').length===2&&circleSvg().querySelectorAll('[data-ag-circle-working]').length===2,'KS3 extension shows general formulae and substituted numerical working');
    const outline=circleSvg().querySelector('[data-ag-circle-outline]'),circleTop=Number(outline.getAttribute('cy'))-Number(outline.getAttribute('r'));assert([...circleSvg().querySelectorAll('[data-ag-circle-rule],[data-ag-circle-formula]')].every(n=>Number(n.getAttribute('y'))<circleTop),'General circle formulas appear above the diagram');

    {
      const M=win.TT99Goodies.angles,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
      for(const radius of [1,5,15])for(const circleStart of [0,31.234567,179.99,350])for(const circleSpan of [5,37.123456,90,180,270,355]){
        const d={radius,circleStart,circleSpan},m=M.circleInvestigation(d),theta=circleSpan*Math.PI/180,op=M.circleInvestigation({...d,circleStart:circleStart+circleSpan,circleSpan:360-circleSpan});
        assert(Math.abs(dist(m.O,m.A)-m.R)<1e-8&&Math.abs(dist(m.O,m.B)-m.R)<1e-8,'Boundary points remain exactly on circle');
        assert(Math.abs(dist(m.A,m.M)-dist(m.B,m.M))<1e-8&&Math.abs(dot(sub(m.M,m.O),sub(m.B,m.A)))<1e-7,'Chord midpoint and perpendicular are exact');
        assert(Math.abs(dist(m.A,m.B)*radius/m.R-m.chord)<1e-8&&Math.abs(dist(m.O,m.M)*radius/m.R-m.distance)<1e-8,'Measured chord and centre distance agree with geometry');
        assert(Math.abs(dot(sub(m.A,m.O),sub(m.T,m.U)))<1e-7,'Tangent perpendicular to radius at contact');
        assert(Math.abs(m.arc-radius*theta)<1e-8&&Math.abs(m.sector-radius*radius*theta/2)<1e-8&&Math.abs(m.segment-radius*radius*(theta-Math.sin(theta))/2)<1e-8,'Analytic arc, sector and segment formulas');
        assert(Math.abs(m.arc+op.arc-2*Math.PI*radius)<1e-8&&Math.abs(m.segment+op.segment-Math.PI*radius*radius)<1e-8,'Complementary arcs and segments complete circle');
      }
      const select=view=>{const n=doc.querySelector('#ag-circle-view');n.value=view;n.dispatchEvent(new win.Event('change',{bubbles:true}))};
      select('chord');await tick();assert(circleSvg().querySelectorAll('[data-ag-chord-equal-mark]').length===2,'Chord halves marked equal');const circleStage=doc.getElementById('gd-stage'),circleBounds=circleSvg().getBoundingClientRect(),stageBounds=circleStage.getBoundingClientRect();assert(circleBounds.bottom<=stageBounds.bottom+3&&circleBounds.top>=stageBounds.top-3,'Circle diagram including explanation fits the allocated stage');assert(circleSvg().querySelector('[data-ag-circle-investigation-title="chord"]'),'Chord has a descriptive teaching title');assert(circleSvg().querySelector('[data-ag-circle-chord]')&&circleSvg().querySelector('[data-ag-circle-chord-bisector]')&&circleSvg().querySelectorAll('[data-ag-circle-handle]').length===2,'Chord explorer exposes draggable endpoints and midpoint');
      const move=(which,angle,cancel=false)=>{const svg=circleSvg(),node=svg.querySelector('[data-ag-circle-handle="'+which+'"]'),surface=svg.parentElement,m=M.circleInvestigation(cap().demo),matrix=svg.getScreenCTM(),start=new win.DOMPoint(...m[which]).matrixTransform(matrix),end=new win.DOMPoint(m.O[0]+m.R*Math.cos(angle*Math.PI/180),m.O[1]-m.R*Math.sin(angle*Math.PI/180)).matrixTransform(matrix),emit=(target,type,p)=>target.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:186,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}));emit(node,'pointerdown',start);emit(surface,'pointermove',end);emit(surface,cancel?'pointercancel':'pointerup',end)};
      const verifyCircleRadiusClearance=(svg,required=false)=>{const label=svg.querySelector('[data-ag-circle-investigation-radius-label]');if(!label){assert(!required,'Ordinary circle investigation retains its radius dimension');return}const angle=Number(label.getAttribute('transform').slice(7).split(' ')[0]),size=Number(label.getAttribute('font-size')),box=M.labelBox([Number(label.getAttribute('x')),Number(label.getAttribute('y'))],angle,label.textContent,size);for(const line of svg.querySelectorAll('line[data-ag-circle-radius],line[data-ag-circle-chord],line[data-ag-circle-tangent],line[data-ag-circle-chord-bisector]')){const a=[Number(line.getAttribute('x1')),Number(line.getAttribute('y1'))],b=[Number(line.getAttribute('x2')),Number(line.getAttribute('y2'))];assert(!M.labelIntersectsLine(box,a,b),'Circle radius dimension avoids actual construction lines')}for(const point of svg.querySelectorAll('[data-ag-point-label]')){const b=M.labelBox([Number(point.getAttribute('x')),Number(point.getAttribute('y'))],0,point.textContent,Number(point.getAttribute('font-size')));assert(!M.boxesOverlap(box,b),'Circle radius dimension avoids point names')}};
      select('sector');await tick();let m=M.circleInvestigation(cap().demo);const sectorFormula=circleSvg().querySelector('[data-ag-circle-investigation-general-formula="sector"]'),sectorRadius=circleSvg().querySelector('[data-ag-circle-investigation-radius-label]');assert(sectorFormula?.textContent.includes('360°')&&Number(sectorFormula.getAttribute('y'))<m.O[1]-m.R,'Sector formula precedes actual circle');const radiusRotation=Number(sectorRadius?.getAttribute('transform')?.slice(7).split(' ')[0]);assert(sectorRadius&&Number.isFinite(radiusRotation)&&Math.abs(Math.sin((radiusRotation+m.start)*Math.PI/180))<1e-8,'Investigation radius dimension follows actual radius');verifyCircleRadiusClearance(circleSvg(),true);move('B',m.start+240.123456);m=M.circleInvestigation(cap().demo);assert(Math.abs(m.span-240.123456)<1e-6&&circleSvg().querySelector('[data-ag-circle-sector]').getAttribute('d').includes(' 0 1 0 '),'Dragging creates a major sector using unrounded angles');
      const prior=m.span;move('B',m.start+45,true);assert(Math.abs(M.circleInvestigation(cap().demo).span-prior)<1e-8,'Cancelled circle drag restores exact angle');
      select('segment');await tick();assert(circleSvg().querySelector('[data-ag-circle-segment]')&&circleSvg().textContent.includes('Major segment'),'Segment shares the selected arc');
      const paper=P.createDocument();paper.addCurrent(id,cap());const printed=P.renderItem(paper.list()[0],false);assert(printed.querySelector('[data-ag-circle-segment]')&&!printed.querySelector('[data-ag-circle-handle]'),'Published investigation preserves selected geometry without interactive handles');verifyCircleRadiusClearance(printed);
      select('tangent');await tick();assert(circleSvg().querySelector('[data-ag-circle-tangent]')&&circleSvg().querySelectorAll('[data-ag-circle-handle]').length===1,'Tangent uses one contact point');
      move('A',112.345678);assert(Math.abs(M.circleInvestigation(cap().demo).start-112.345678)<1e-6,'Tangent contact follows pointer at full precision');verifyCircleRadiusClearance(circleSvg(),true);
      doc.querySelector('[data-ag-action="circle-reset"]').click();await tick();assert(M.circleInvestigation(cap().demo).span===110,'Reset restores initial geometry');
      select('overview');await tick();assert(circleSvg().textContent.includes('Diameter = 2 × radius'),'Existing overview remains available');
      const circleFrameSize=()=>fixture.frame.style.width+'|'+fixture.frame.style.height;
      const fitCircleViews=async()=>{const size=circleFrameSize();for(const view of ['overview','chord','sector','segment','tangent','centre-angle','semicircle','same-segment','cyclic-quad','alternate-segment','equal-tangents']){select(view);await tick(40);const stage=doc.getElementById('gd-stage'),svg=circleSvg(),a=stage.getBoundingClientRect(),b=svg.getBoundingClientRect();assert(circleFrameSize()===size,'Circle mode does not resize allocated widget: '+view);assert(b.width>0&&b.height>0&&b.top>=a.top-3&&b.bottom<=a.bottom+3,'Entire circle diagram fits stage: '+view);const header=stage.querySelector('[data-ag-circle-teaching-header]'),notes=stage.querySelector('[data-ag-circle-teaching-notes]'),values=notes?.querySelector('[data-ag-circle-teaching-values]');assert(header?.querySelector('h3')?.textContent&&header.querySelector('strong')?.textContent&&values?.children.length,'Circle teaching has title, formula and live worked values: '+view);const h=header.getBoundingClientRect(),n=notes.getBoundingClientRect();assert(h.top>=a.top-3&&h.bottom<=b.top+3&&n.bottom<=a.bottom+3&&n.height>0,'Circle header precedes diagram and notes fit stage: '+view);if(win.innerWidth>=700){assert(n.left>=b.right-3,'Landscape circle copy sits beside the geometry: '+view);assert(notes.scrollHeight<=notes.clientHeight+3,'Landscape circle notes need no internal scroll: '+view)}}};
      await fitCircleViews();
      const circleMax=fixture.frame.querySelector('[data-board-maximise]');circleMax.click();await tick(80);await fitCircleViews();circleMax.click();await tick(80);select('overview');await tick();

      for(const view of ['centre-angle','semicircle','same-segment','cyclic-quad'])for(const span of [45,90,120,180,225,285])for(const c of [.09,.25,.4]){
        const m=M.circleTheoremModel({circleView:view,theoremSpan:span,theoremC:c,theoremD:.7});
        assert(Math.abs(m.Cangle*2-m.span)<1e-8,'Centre and circumference angles agree: '+view);
        if(view==='semicircle')assert(Math.abs(m.Cangle-90)<1e-8,'Diameter gives right angle');
        if(view==='same-segment')assert(Math.abs(m.Cangle-m.Dangle)<1e-8,'Same segment angles equal');
        if(view==='cyclic-quad')assert(Math.abs(m.Cangle+m.Dangle-180)<1e-8,'Cyclic quadrilateral opposite angles supplementary');
        for(const name of ['A','B','C','D'])assert(Math.abs(Math.hypot(m[name][0]-m.O[0],m[name][1]-m.O[1])-m.R)<1e-8,'Theorem vertices lie on circle');
      }
      select('centre-angle');await tick();assert(circleSvg().querySelector('[data-ag-circle-theorem="centre-angle"]')&&circleSvg().querySelectorAll('[data-ag-circle-handle]').length===1,'Centre angle investigation accessible');
      const dragTheorem=(which,fraction,cancel=false)=>{const svg=circleSvg(),node=svg.querySelector('[data-ag-circle-handle="'+which+'"]'),surface=svg.parentElement,m=M.circleTheoremModel(cap().demo),matrix=svg.getScreenCTM(),a=(m.ranges[which].start+fraction*m.ranges[which].span)*Math.PI/180,start=new win.DOMPoint(...m[which]).matrixTransform(matrix),end=new win.DOMPoint(m.O[0]+m.R*Math.cos(a),m.O[1]-m.R*Math.sin(a)).matrixTransform(matrix),emit=(target,type,p)=>target.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:187,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}));emit(node,'pointerdown',start);emit(surface,'pointermove',end);emit(surface,cancel?'pointercancel':'pointerup',end)};
      dragTheorem('C',.36123456);let theorem=M.circleTheoremModel(cap().demo);assert(Math.abs(theorem.c-.36123456)<1e-7,'Theorem point moves at full precision');
      dragTheorem('C',.7,true);assert(Math.abs(M.circleTheoremModel(cap().demo).c-theorem.c)<1e-8,'Theorem drag cancellation restores point');
      doc.querySelector('[data-ag-action="theorem-span-up"]').click();await tick();assert(M.circleTheoremModel(cap().demo).span===theorem.span+15,'Theorem arc is adjustable');
      for(const view of ['semicircle','same-segment','cyclic-quad']){
        select(view);await tick();assert(circleSvg().querySelector('[data-ag-circle-theorem="'+view+'"]'),'Theorem view available: '+view);
        const proof=P.createDocument();proof.addCurrent(id,cap());const printed=P.renderItem(proof.list()[0],false);assert(printed.querySelector('[data-ag-circle-theorem="'+view+'"]')&&!printed.querySelector('[data-ag-circle-handle]'),'Theorem publication excludes handles');
      }
      select('same-segment');await tick();dragTheorem('D',.8123456);assert(Math.abs(M.circleTheoremModel(cap().demo).f-.8123456)<1e-7,'Second inscribed angle is independently draggable');
      for(const span of [45,90,120,180,225,285])for(const c of [.1,.4,.8]){
        const m=M.circleTheoremModel({circleView:'alternate-segment',theoremSpan:span,theoremC:c});
        assert(Math.abs(m.tangentAngle-m.Cangle)<1e-8,'Alternate segment equality');
        const u=m.T.map((v,i)=>v-m.A[i]),v=m.O.map((v,i)=>v-m.A[i]);assert(Math.abs(u[0]*v[0]+u[1]*v[1])<1e-8,'Tangent perpendicular to radius');
      }
      for(const radius of [1,5,15])for(const ratio of [1.2,1.9,2.6])for(const direction of [-25,0,25]){
        const m=M.circleTheoremModel({circleView:'equal-tangents',radius,tangentRatio:ratio,tangentDirection:direction});
        assert(Math.abs(m.PA-m.PB)<1e-8&&Math.abs(m.PA*m.PA+radius*radius-m.OP*m.OP)<1e-8,'Equal tangents and Pythagoras');
        assert(Math.abs(m.angleA-90)<1e-8&&Math.abs(m.angleB-90)<1e-8&&Math.abs(m.halfA-m.halfB)<1e-8,'Tangent radii perpendicular and OP bisects angle');
      }
      select('alternate-segment');await tick();assert(circleSvg().querySelector('[data-ag-theorem-tangent]')&&circleSvg().querySelector('[data-ag-theorem-equation]').textContent.includes('TAB'),'Alternate segment diagram and angle statement');
      dragTheorem('C',.41234567);assert(Math.abs(M.circleTheoremModel(cap().demo).c-.41234567)<1e-7,'Alternate segment point draggable');
      select('equal-tangents');await tick();assert(circleSvg().querySelectorAll('[data-ag-equal-tangent]').length===2&&circleSvg().querySelectorAll('[data-ag-tangent-equal-mark]').length===2,'Equal tangent diagram contains two marked tangents');
      const dragExternal=(ratio,angle,cancel=false)=>{const svg=circleSvg(),node=svg.querySelector('[data-ag-circle-handle="P"]'),surface=svg.parentElement,m=M.circleTheoremModel(cap().demo),matrix=svg.getScreenCTM(),a=angle*Math.PI/180,start=new win.DOMPoint(...m.P).matrixTransform(matrix),end=new win.DOMPoint(m.O[0]+m.R*ratio*Math.cos(a),m.O[1]-m.R*ratio*Math.sin(a)).matrixTransform(matrix),emit=(target,type,p)=>target.dispatchEvent(new win.PointerEvent(type,{bubbles:true,cancelable:true,pointerId:188,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}));emit(node,'pointerdown',start);emit(surface,'pointermove',end);emit(surface,cancel?'pointercancel':'pointerup',end)};
      dragExternal(2.1234567,12.345678);let ext=M.circleTheoremModel(cap().demo);assert(Math.abs(ext.ratio-2.1234567)<1e-7&&Math.abs(ext.direction-12.345678)<1e-6,'External point follows pointer at full precision');
      dragExternal(1.5,-20,true);assert(Math.abs(M.circleTheoremModel(cap().demo).ratio-ext.ratio)<1e-8,'Cancelled external drag restores position');
      for(const view of ['alternate-segment','equal-tangents']){select(view);await tick();const pack=P.createDocument();pack.addCurrent(id,cap());const printed=P.renderItem(pack.list()[0],false);assert(printed.querySelector('[data-ag-circle-theorem="'+view+'"]')&&!printed.querySelector('[data-ag-circle-handle]'),'Tangent theorem print excludes handles');}

      select('overview');await tick();

    }
    for(const type of ['measure-side-angle','measure-longest-largest','measure-quad-features']){
      const pack=P.createDocument();pack.generate(id,P.defaultSettings(id),1,type);const item=pack.list()[0],t=item.data,pupil=P.renderItem(item,false),key=P.answerGraphic(item);
      assert(pupil.querySelectorAll('[data-worksheet-response-field]').length===t.parts.length,'Each measurement has an independent response field');
      assert(!pupil.querySelector('[data-ag-calibrated-answer]')&&key.querySelectorAll('[data-ag-calibrated-answer]').length===t.parts.length,'Measurement answers appear only in teacher graphic');
      const nested=pupil.querySelector('svg'),scale=Number(nested.getAttribute('width'))/nested.viewBox.baseVal.width,mm=Number(pupil.getAttribute('data-gd-mm-per-unit'));
      assert(Math.abs(scale*mm*40-10)<1e-8,'True-size paper geometry is exactly 10 mm per model centimetre');
      assert(pupil.querySelector('[data-ag-calibration-bar]')&&pupil.textContent.includes('Check: 5 cm'),'Pupil paper includes 50 mm calibration reference');
      const spec=G.angles.pupilSpec(t),answers=t.parts.map(p=>String(p.answer)),ck=G.challengeKit;
      assert(ck.pupilAnswerCorrect(spec,answers,t.answer),'Exact measurements accepted');
      for(let i=0;i<t.parts.length;i++){const p=t.parts[i],near=answers.slice(),far=answers.slice();near[i]=String(p.answer+p.tolerance);far[i]=String(p.answer+2*p.tolerance);assert(ck.pupilAnswerCorrect(spec,near,t.answer)&&!ck.pupilAnswerCorrect(spec,far,t.answer),'Measurement tolerance applied independently');}
    }
    // Audit every linked family, not only the reported examples. Every
    // emitted dimension must correspond to a guide for the same endpoints.
    for(const family of M.FAMILIES.filter(f=>f[0].startsWith('linked-')))for(const seed of [.19,.71]){
      const t=M.generate({type:family[0],enrichment:true},()=>seed),item=P.record(id,'challenge',t);
      for(const out of [P.renderItem(item,false),P.answerGraphic(item)]){
        const labels=[...out.querySelectorAll('text[data-ag-dimension]')],guides=[...out.querySelectorAll('[data-ag-distance-guide]')];
        assert(labels.length===guides.length,'Every dimension has exactly one endpoint guide: '+family[0]);
        const key=n=>n.getAttribute('data-ag-dimension-from')+'|'+n.getAttribute('data-ag-dimension-to');
        assert(labels.every(n=>n.hasAttribute('data-ag-dimension-from')&&guides.some(g=>key(g)===key(n))),'Every dimension label identifies its measured segment: '+family[0]);
        for(const guide of guides){
          const vb=guide.closest('svg').viewBox.baseVal,nums=(guide.getAttribute('d').match(/[-+]?(?:\\d*\\.\\d+|\\d+\\.?)(?:e[-+]?\\d+)?/gi)||[]).map(Number);
          assert(nums.length>0&&nums.length%2===0&&nums.every(Number.isFinite),'Finite dimension guide geometry');
          for(let i=0;i<nums.length;i+=2)assert(nums[i]>=vb.x-1e-6&&nums[i]<=vb.x+vb.width+1e-6&&nums[i+1]>=vb.y-1e-6&&nums[i+1]<=vb.y+vb.height+1e-6,'Full dimension guide stays inside diagram: '+family[0]);
        }
      }
    }
    for(const type of ['linked-equal-area-triangle','linked-equal-area-parallelogram']){
      for(let i=0;i<40;i++){
        let seed=i+1;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        const t=M.generate({type,enrichment:false},rng),m=M.linkedGeometry(t),r=m.points.slice(0,4),shape=m.points.slice(4,-1);
        const A=M.polygonArea(r),B=M.polygonArea(shape),h=Math.hypot(m.top[0]-m.foot[0],m.top[1]-m.foot[1]);
        assert(Math.abs(A-B)<1e-8&&A===t.parts[0].answer&&Math.abs(h-t.parts[1].answer)<1e-8,'Independent polygon area and perpendicular height agree with answers: '+type);
        assert(t.parts.length===2&&G.challengeKit.pupilAnswerCorrect(G.angles.pupilSpec(t),t.parts.map(p=>String(p.answer)),t.answer),'Both linked answers assess correctly');
      }
      const t=M.generate({type},()=>.37),item=P.record(id,'challenge',t),pupil=P.renderItem(item,false),key=P.answerGraphic(item);
      for(const svg of [pupil,key]){
        assert(svg.querySelector('[data-ag-perpendicular-height]')&&svg.querySelectorAll('[data-ag-distance-guide]').length===4,'Equal-area diagram marks all four dimensions and perpendicular height');
        assert(svg.textContent.includes('Same area'),'Shared area is explicit in diagram');
      }
      assert([...pupil.querySelectorAll('[data-ag-dimension]')].some(n=>n.textContent==='h')&&[...key.querySelectorAll('[data-ag-dimension]')].some(n=>n.textContent.replace(/ /g,'')===t.parts[1].answer+'cm'),'Pupil height remains unknown while teacher key shows numerical solution');
    }
    for(const [type,minimum] of [['linked-segment-ratio',2],['linked-strip-length',2],['linked-curved-perimeter',1],['linked-rectangle-square-difference',3],['linked-equal-perimeter-shapes',2],['linked-linear-gaps',3],['linked-square-arrangement',3],['linked-similar-rectangles',4],['linked-joined-squares',1],['linked-frame-area',2]]){
      const t=M.generate({type,enrichment:true},()=>.37),item=P.record(id,'challenge',t);
      for(const svg of [P.renderItem(item,false),P.answerGraphic(item)]){
        const guides=[...svg.querySelectorAll('[data-ag-distance-guide]')];
        assert(guides.length>=minimum,'Explicit dimensions for '+type);
        if(type==='linked-curved-perimeter'){
          const label=svg.querySelector('[data-ag-dimension]'),endpoints=label.getAttribute('data-ag-dimension-from').split(' ').map(Number),bottom=endpoints[1];
          assert(+label.getAttribute('y')>bottom+15,'Stadium dimension is outside the lower straight side');
          const v=svg.viewBox.baseVal;assert(+label.getAttribute('y')<v.y+v.height-12,'Exterior dimension is inside the diagram frame');
        }
        for(const g of guides){
          const a=g.getAttribute('data-ag-dimension-from').split(' ').map(Number),b=g.getAttribute('data-ag-dimension-to').split(' ').map(Number);
          assert(a.length===2&&b.length===2&&[...a,...b].every(Number.isFinite)&&Math.hypot(a[0]-b[0],a[1]-b[1])>0,'Dimension guide identifies two distinct endpoints');
          assert(!/NaN|Infinity/.test(g.getAttribute('d')),'Valid guide path');
        }
      }
    }
    // Exterior placement is a preference with a real geometric test, not
    // merely a hardcoded above/below direction. Cover small and large variants.
    for(const [type,minimum] of [['linked-rectangle-square-difference',3],['linked-equal-perimeter-shapes',2],['linked-equal-area-triangle',3],['linked-equal-area-parallelogram',3],['linked-similar-rectangles',4],['linked-tiled-rectangle',2],['linked-mixed-tile-dimensions',2],['linked-frame-area',2],['linked-joined-squares',1],['linked-rectangle-perimeter',2],['linked-trapezium-area',4],['linked-l-area',5]]){
      for(const seed of [.17,.49,.83]){
        const task=M.generate({type,enrichment:true},()=>seed),item=P.record(id,'challenge',task);
        for(const graphic of [P.renderItem(item,false),P.answerGraphic(item)]){
          const labels=[...graphic.querySelectorAll('[data-ag-dimension-position]')];
          assert(labels.length>=minimum,'Exterior placement applied to each boundary measurement: '+type);
          assert(labels.every(n=>n.dataset.agDimensionPosition==='outside'),'All boundary measurements fit outside the shape: '+type+' at '+seed);
        }
      }
    }
    for(const type of ['linked-mixed-tile-dimensions','linked-tiled-rectangle']){
      const pack=P.createDocument();pack.generate(id,P.defaultSettings(id),1,type);const item=pack.list()[0],pupil=P.renderItem(item,false),key=P.answerGraphic(item);
      for(const svg of [pupil,key]){
        const guides=[...svg.querySelectorAll('[data-ag-distance-guide]')];
        assert(guides.length===2&&guides.every(g=>g.hasAttribute('data-ag-dimension-from')&&g.hasAttribute('data-ag-dimension-to')),'Tile dimensions identify both exact endpoints');
        if(type==='linked-mixed-tile-dimensions'){
          const tiles=[...svg.querySelectorAll('[data-ag-mixed-tile]')];assert(tiles.length>1&&new Set(tiles.map(t=>t.getAttribute('fill'))).size===1,'Identical rotated tiles use identical styling');
        }
      }
    }
    for(const type of ['circle-match-basic','circle-match-lines','circle-match-regions']){
      const pack=P.createDocument();pack.generate(id,{...P.defaultSettings(id),enrichment:true},1,type);const item=pack.list()[0],t=item.data,pupil=P.renderItem(item,false),key=P.answerGraphic(item);
      assert(pupil.querySelectorAll('[data-ag-match-outline]').length===3&&pupil.querySelectorAll('[data-ag-match-feature]').length===3,'Each matching question shows three complete numbered diagrams');
      assert(pupil.querySelectorAll('[data-ag-match-number]').length===3&&pupil.querySelectorAll('[data-worksheet-response-field]').length===3,'Every circle term has its own response box');
      assert(!pupil.querySelector('[data-ag-match-answer]')&&key.querySelectorAll('[data-ag-match-answer]').length===3,'Only the teacher key names the features');
      assert([...key.querySelectorAll('[data-ag-match-answer]')].every(n=>t.circleParts[Number(n.dataset.agMatchAnswer)-1]===n.textContent),'Teacher graphic agrees with shuffled mappings');
      const spec=G.angles.pupilSpec(t),answers=t.parts.map(p=>String(p.answer)),ck=G.challengeKit;
      assert(ck.pupilAnswerCorrect(spec,answers,t.answer),'All three correct matches accepted');
      for(let i=0;i<3;i++){
        const wrong=answers.slice();wrong[i]=answers[(i+1)%3];assert(!ck.pupilAnswerCorrect(spec,wrong,t.answer),'Incorrect or duplicate matching number rejected');
      }
      const outlines=[...pupil.querySelectorAll('[data-ag-match-outline]')];
      const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-6;
      for(let i=0;i<3;i++){
        const o=outlines[i],R=Number(o.getAttribute('r')),C=[Number(o.getAttribute('cx')),Number(o.getAttribute('cy'))],feature=pupil.querySelector('[data-ag-match-feature="'+i+'"]'),name=t.circleParts[i];
        if(feature.localName==='line'){
          const A=['x1','y1'].map(k=>Number(feature.getAttribute(k))),B=['x2','y2'].map(k=>Number(feature.getAttribute(k))),mid=A.map((v,j)=>(v+B[j])/2);
          if(name==='Radius')assert(near(dist(A,C),0)&&near(dist(B,C),R),'Radius joins centre and boundary');
          if(name==='Diameter')assert(near(dist(A,C),R)&&near(dist(B,C),R)&&near(dist(mid,C),0),'Diameter crosses centre exactly');
          if(name==='Chord')assert(near(dist(A,C),R)&&near(dist(B,C),R)&&dist(mid,C)>1,'Non-diameter chord joins two boundary points');
          if(name==='Tangent')assert(near(dist(mid,C),R)&&near((B[0]-A[0])*(mid[0]-C[0])+(B[1]-A[1])*(mid[1]-C[1]),0),'Tangent perpendicular to radius at the contact point');
        }else if(name==='Arc')assert(feature.localName==='path'&&feature.getAttribute('fill')==='none','Arc highlights a curved boundary only');
        else if(name==='Sector'||name==='Segment')assert(feature.localName==='path'&&feature.getAttribute('fill')!=='none','Region is deliberately shaded');
      }
    }
    for(const type of ['regularity','triangle-type','quad-type','circle-diameter','circle-radius','circle-part']){
      const pack=P.createDocument();pack.generate(id,P.defaultSettings(id),1,type);const item=pack.list()[0];
      for(const out of [P.renderItem(item,false),P.answerGraphic(item)]){
        const outline=out.querySelector('[data-ag-inspect-polygon],[data-ag-circle-outline]');
        assert(outline&&outline.getAttribute('fill')==='none','Printed geometry shape has no decorative shading: '+type);
      }
      if(type==='circle-diameter'||type==='circle-radius'){
        verifyCircleClearance(P.renderItem(item,false));verifyCircleClearance(P.answerGraphic(item));
        const values=P.renderItem(item,false).querySelector('[data-ag-circle-values]').textContent;
        assert(type==='circle-diameter'?!values.includes('D ='):!values.includes('r ='),'Pupil print does not reveal missing circle dimension');
      }
    }
    for(const [type,expected] of [['circle-diameter','cm'],['circle-radius','cm'],['rectangle-length','cm'],['isosceles-angle','°'],['diagonal-equal','diagonals']]){
      const pack=P.createDocument();pack.generate(id,P.defaultSettings(id),1,type);const item=pack.list()[0];
      assert(P.renderItem(item,false).querySelector('svg,polygon,circle'),'Relationship question has pupil diagram: '+type);
      assert(P.answerGraphic(item).textContent.toLowerCase().includes(expected.toLowerCase()),'Relationship key displays relevant notation: '+type);
    }



    api.remove(fixture.record.id);
  }
  // Function machine live exploration, reverse and shared pupil assessment.
  {
    const id='function-machine',fixture=await addForSave(id),doc=fixture.doc,G=doc.defaultView.TT99Goodies,M=G.functionMachines,cap=()=>G.lessonState.capture(id).model;
    doc.getElementById('fm-next-step').click();await tick();assert(cap().progress===1,'Machine step demonstration advances one operation');
    doc.getElementById('fm-table').click();await tick();assert(cap().showTable&&doc.querySelector('#gd-stage table'),'Input/output table appears in explore mode');
    const pub=TT99Goodies.publishing;
    const demoDraft=pub.createDocument();demoDraft.addCurrent(id,cap());
    const demo=demoDraft.list()[0];assert(demo.kind==='diagram'&&demo.data.progress===1&&demo.data.rows.length===5,'Teaching capture preserves displayed step and table');
    const demoSvg=pub.renderItem(demo,false);assert(demoSvg.textContent.includes('Input')&&demoSvg.textContent.includes('Output')&&demoSvg.textContent.includes('?'),'Unfinished demonstration remains unfinished on paper');
    const exportCalls=[],X=G.exportTools;
    X.copyPng=async svg=>{exportCalls.push(['copy',svg.textContent])};X.downloadPng=async svg=>{exportCalls.push(['png',svg.textContent])};X.downloadSvg=svg=>{exportCalls.push(['svg',svg.textContent])};X.printSvg=svg=>{exportCalls.push(['print',svg.textContent])};
    for(const kind of ['copy','png','svg','print']){const button=doc.querySelector('[data-gd-direct-export="'+kind+'"]');assert(button,'Direct export exists in Explore: '+kind);button.click();await tick()}
    assert(exportCalls.length===4&&exportCalls.every(e=>e[1].includes('Input')&&e[1].includes('Output')),'All four direct exports use current machine diagram');
    const before=cap(),out=M.trace(before.input,before.steps).at(-1);
    doc.getElementById('fm-reverse').click();await tick();assert(cap().input===out&&M.trace(cap().input,cap().steps).at(-1)===before.input,'Machine inverse reverses the order and operations');
    doc.querySelector('[data-fm-workflow="challenge"]').click();await tick();
    doc.querySelector('[data-fm-challenge-mode="pairs-all"]').click();await tick();
    const task=cap().task,check=doc.querySelector('[data-gd-pupil-check]');assert(task.all.length>0&&check.disabled,'No pair is selected initially');
    for(const p of task.all){const button=[...doc.querySelectorAll('#gd-stage button[aria-pressed]')].find(b=>b.textContent==='('+p.join(', ')+')');assert(button,'Every valid pair is offered');button.click()}
    check.click();await tick();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'All valid pairs are accepted');
    const draft=TT99Goodies.publishing.createDocument();draft.addCurrent(id,cap());assert(draft.list()[0].data.type==='pairs-all','Saved challenge and teacher marking are preserved');
    doc.querySelector('[data-board-action="reveal"]').click();await tick();
    for(const kind of ['svg','key-copy','key-print']){const button=doc.querySelector('[data-gd-direct-export="'+kind+'"]');assert(button,'Challenge export exists: '+kind);button.click();await tick()}
    const pupil=exportCalls.at(-3)[1],key=exportCalls.at(-2)[1];assert(!pupil.includes(task.answer)&&key.includes(task.all.map(p=>'('+p.join(', ')+')').join('; ').slice(0,10)),'Revealed challenge exports remain answer-free; teacher key lists solutions');
    fixture.frame.querySelector('[data-board-export]').click();await tick();
    assert(!fixture.frame.querySelector('[data-pub-key-group]').hidden,'Whiteboard menu exposes teacher key for a live challenge');
    assert(!fixture.frame.querySelector('[data-board-export-kind="add-document"]').hidden&& !fixture.frame.querySelector('[data-board-export-kind="generate-document"]').hidden,'Whiteboard supports current and batch publication');
    const mixed=pub.createDocument();mixed.addCurrent(id,cap());mixed.generateBlocks([{tool:id,settings:pub.defaultSettings(id),types:['output','table','rule'],count:5},{tool:'statistics-table',settings:pub.defaultSettings('statistics-table'),types:['read'],count:2}]);
    assert(mixed.list().length===8&&pub.pages(mixed.list(),{teacher:true}).some(s=>s.getAttribute('data-worksheet-answer')==='annex'),'Current and generated machine items coexist with other widgets and answer annex');
    api.remove(fixture.record.id);
  }
  // Verify real widget challenge controls before the saved-board round trip.
  const qaFraction=await addForSave('fraction-wall'),fwDoc=qaFraction.doc;
  fwDoc.querySelector('[data-fw-workflow="challenge"]').click();
  fwDoc.querySelector('[data-fw-challenge-cat="read"]').click();
  fwDoc.querySelector('[data-fw-challenge-type="identify-strip"]').click();
  fwDoc.getElementById('fw-generate').click();await tick();
  const fixedFraction=fwDoc.defaultView.TT99Goodies.lessonState.capture('fraction-wall').model;
  assert(fwDoc.querySelectorAll('[data-fr-strip-piece]:disabled').length>0,'Generated fraction strips cannot be changed');
  assert(!fwDoc.querySelector('.gd-fr-workbench .gd-object-rail'),'Generated fraction strips do not offer simplify or delete tools');
  fwDoc.querySelector('[data-fr-strip-piece]').click();await tick();
  assert(JSON.stringify(fwDoc.defaultView.TT99Goodies.lessonState.capture('fraction-wall').model.diagram)===JSON.stringify(fixedFraction.diagram),'Tapping a given fraction cannot change the question');
  api.remove(qaFraction.record.id);
  const qaArray=await addForSave('array-builder'),arrayDoc=qaArray.doc;
  arrayDoc.querySelector('[data-ab-workflow="challenge"]').click();
  arrayDoc.querySelector('[data-ab-challenge-cat="build"]').click();
  arrayDoc.querySelector('[data-ab-challenge-type="build-array"]').click();
  arrayDoc.getElementById('ab-generate').click();await tick();
  const arrayApi=arrayDoc.defaultView.TT99Goodies.lessonState;
  const arrayInitial=arrayApi.capture('array-builder').model;
  arrayDoc.querySelector('[data-array-step="rows:1"]').click();await tick();
  const arrayEdited=arrayApi.capture('array-builder').model;
  assert(arrayEdited.diagram.rows===arrayInitial.diagram.rows+1,'Touch row stepper changes array without keyboard or drag');
  assert(!arrayDoc.querySelector('[data-ab-target-status]'),'Array does not announce correct answer before Check');
  arrayDoc.querySelector('[data-board-action="reveal"]').click();await tick();
  const arraySolution=arrayApi.capture('array-builder').model;
  assert(arraySolution.diagram.rows===arraySolution.challenge.targetRows&&arraySolution.diagram.cols===arraySolution.challenge.targetCols,'Reveal builds the correct array');
  arrayDoc.querySelector('[data-board-action="reveal"]').click();await tick();
  assert(JSON.stringify(arrayApi.capture('array-builder').model.diagram)===JSON.stringify(arrayEdited.diagram),'Hide answer restores pupil array');
  arrayDoc.querySelector('[data-ab-challenge-cat="read"]').click();
  arrayDoc.querySelector('[data-ab-challenge-type="multiplication-fact"]').click();
  arrayDoc.getElementById('ab-generate').click();await tick(100);
  assert(!arrayDoc.querySelector('.gd-array-maths,.gd-array-summary'),'Fixed array challenge omits redundant concealed teaching readouts');
  assert(arrayDoc.querySelector('.gd-challenge-prompt').textContent.includes('including the total'),'Multiplication question explicitly asks for a complete equation');
  assert(!arrayDoc.querySelector('[data-ab-resize="rows"] small').textContent.includes('↕'),'Fixed dimension labels no longer imply dragging');
  api.remove(qaArray.record.id);
  const qaClock=await addForSave('clock'),clockDoc=qaClock.doc;
  clockDoc.querySelector('[data-cl-workflow="challenge"]').click();
  clockDoc.querySelector('[data-cl-challenge-cat="set"]').click();
  clockDoc.querySelector('[data-cl-challenge-type="set-five"]').click();
  clockDoc.getElementById('cl-generate').click();await tick();
  assert(clockDoc.querySelectorAll('[data-cl-period-stage]').length===2,'Setting a time exposes both AM and PM');
  clockDoc.querySelector('[data-cl-period-stage="12"]').click();
  assert(Number(clockDoc.getElementById('cl-face').dataset.clHour)>=12,'PM selector actually changes the clock period');
  assert(!clockDoc.querySelector('[data-cl-target-status]'),'Clock setting does not reveal success before Check');
  assert(!clockDoc.querySelector('.gd-clock-readouts,.gd-clock-digital'),'Clock challenge omits concealed readout panels');
  const clockApi=clockDoc.defaultView.TT99Goodies.lessonState,clockAttempt=clockApi.capture('clock').model;
  clockDoc.querySelector('[data-board-action="reveal"]').click();await tick();
  const clockSolution=clockApi.capture('clock').model;
  assert(clockSolution.diagram.hour===clockSolution.challenge.targetHour&&clockSolution.diagram.minute===clockSolution.challenge.targetMinute,'Reveal moves the clock to the requested time');
  clockDoc.querySelector('[data-board-action="reveal"]').click();await tick();
  assert(clockApi.capture('clock').model.diagram.hour===clockAttempt.diagram.hour&&clockApi.capture('clock').model.diagram.minute===clockAttempt.diagram.minute,'Hide answer restores clock attempt');
  api.remove(qaClock.record.id);
  {
    const fixture=await addForSave('coordinates'),doc=fixture.doc,w=doc.defaultView,state=w.TT99Goodies.lessonState,cap=()=>state.capture('coordinates').model,nav=name=>doc.querySelector('[data-challenge-action="'+name+'"]');
    doc.querySelector('[data-co-workflow="challenge"]').click();
    doc.querySelector('[data-co-challenge-cat="read"]').click();
    doc.querySelector('[data-co-challenge-type="read-coordinate"]').click();doc.getElementById('co-generate').click();await tick();
    const given=JSON.parse(JSON.stringify(cap()));
    doc.querySelector('[data-co-challenge-type="plot-coordinate"]').click();doc.getElementById('co-generate').click();await tick();
    const svg=doc.getElementById('co-svg'),r=svg.getBoundingClientRect(),min=Number(svg.dataset.coMin),max=Number(svg.dataset.coMax),step=516/(max-min);
    const match=cap().challenge.targetCoordinate.match(/-?[0-9]+/g).map(Number);
    svg.dispatchEvent(new w.MouseEvent('click',{bubbles:true,clientX:r.left+(42+(match[0]-min)*step)/600*r.width,clientY:r.top+(42+(max-match[1])*step)/600*r.height}));
    await tick();assert(cap().diagram.points.length===1&&cap().diagram.points[0].x===match[0]&&cap().diagram.points[0].y===match[1],'Plot challenge records pupil point');
    doc.querySelector('[data-gd-pupil-check]').click();await tick();
    assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Plot challenge accepts correct point');
    const plotted=JSON.parse(JSON.stringify(cap()));
    nav('previous').click();await tick();
    assert(cap().challenge.type==='read-coordinate'&&JSON.stringify(cap().diagram)===JSON.stringify(given.diagram)&&nav('previous').disabled,'Previous restores fixed coordinate question');
    const saved=state.capture('coordinates');state.restore('coordinates',saved);await tick();
    nav('next').click();await tick();
    assert(cap().challenge.type==='plot-coordinate'&&JSON.stringify(cap().diagram)===JSON.stringify(plotted.diagram)&&nav('next').disabled,'Next restores plotted point after reopening');
    assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Assessment survives history navigation');
    const savedPlot=state.capture('coordinates');state.restore('coordinates',savedPlot);await tick();
    assert(!doc.querySelector('[data-co-undo-stage]').disabled,'Active plotting undo stack survives save and reopen');
    doc.querySelector('[data-co-undo-stage]').click();await tick();assert(!cap().diagram.points.length,'Undo affects only restored pupil plot');
    doc.querySelector('[data-co-redo-stage]').click();await tick();assert(JSON.stringify(cap().diagram.points)===JSON.stringify(plotted.diagram.points),'Redo restores plotted point');
    const model=w.TT99Goodies.coordinatePaperModel,P=w.TT99Goodies.publishing;
    let seed=7351;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const orientationCoverage=new Map();
    for(const scope of ['first','four'])for(const type of ['coordinate-midpoint','inverse-translation','coordinate-missing-endpoint','coordinate-rectangle-corner'])for(let i=0;i<60;i++){
      const d=model.generate(type,{scope},rng),c=d.challenge,p=d.diagram.points,t=c.solutionPoint,lo=scope==='four'?-10:0;
      assert([...p,t].every(v=>Number.isInteger(v.x)&&Number.isInteger(v.y)&&v.x>=lo&&v.x<=10&&v.y>=lo&&v.y<=10),'Coordinate reasoning stays on the selected grid');
      if(type==='coordinate-midpoint')assert(p.length===2&&p[0].x+p[1].x===2*t.x&&p[0].y+p[1].y===2*t.y,'Exact integer midpoint');
      else if(type==='coordinate-missing-endpoint')assert(p.length===2&&p[0].x+t.x===2*p[1].x&&p[0].y+t.y===2*p[1].y,'Missing endpoint reflects exactly through midpoint');
      else if(type==='coordinate-rectangle-corner'){
        assert(p.length===3&&p[0].x+p[2].x===p[1].x+t.x&&p[0].y+p[2].y===p[1].y+t.y,'Rectangle has matching diagonal midpoints');
        const a=[...p,t];for(let j=0;j<4;j++){const dx=a[(j+1)%4].x-a[j].x,dy=a[(j+1)%4].y-a[j].y;assert((dx===0)!==(dy===0),'Rectangle sides are nonzero and axis-aligned')}
        assert((p[0].x===p[1].x)!==(p[1].x===p[2].x),'Adjacent sides are perpendicular');
      }else assert(p.length===1&&t.x+c.translation.dx===p[0].x&&t.y+c.translation.dy===p[0].y,'Inverse translation recovers both original components');
      assert(c.answer==='('+t.x+', '+t.y+')','Coordinate answer agrees with independently checked geometry');
      const delta=type==='inverse-translation'?c.translation:{dx:p[1].x-p[0].x,dy:p[1].y-p[0].y};
      assert(delta.dx||delta.dy,'Reasoning never uses coincident endpoints or a zero translation');
      const key=scope+':'+type,seen=orientationCoverage.get(key)||new Set();seen.add(!delta.dx?'vertical':!delta.dy?'horizontal':'diagonal');orientationCoverage.set(key,seen);
      if(type==='inverse-translation')assert(!/\b0 (left|right|up|down)\b/.test(c.prompt),'Translation prompt omits zero components');
    }
    assert(orientationCoverage.size===8&&[...orientationCoverage].every(([key,s])=>s.size===(key.endsWith('rectangle-corner')?2:3)),'Both grids cover horizontal, vertical and diagonal cases where applicable');
    // Check tilted squares against an independent geometric oracle on both grids.
    for(const scope of ['first','four']){
      const wording=new Map(),patterns=new Set(),lo=scope==='four'?-10:0;
      for(let i=0;i<256;i++){
        const d=model.generate('coordinate-tilted-square',{scope},rng),c=d.challenge,p=[...d.diagram.points,c.solutionPoint];
        assert(p.length===4&&p.every(v=>Number.isInteger(v.x)&&Number.isInteger(v.y)&&v.x>lo&&v.x<10&&v.y>lo&&v.y<10),'All tilted square corners lie on interior integer grid points');
        const e=p.map((v,j)=>({x:p[(j+1)%4].x-v.x,y:p[(j+1)%4].y-v.y})),norm=v=>v.x*v.x+v.y*v.y,dot=(a,b)=>a.x*b.x+a.y*b.y;
        assert(e.every(v=>v.x&&v.y&&norm(v)===norm(e[0]))&&e.every((v,j)=>dot(v,e[(j+1)%4])===0),'Tilted square has four equal slanted sides and four right angles');
        assert(p[0].x+p[2].x===p[1].x+p[3].x&&p[0].y+p[2].y===p[1].y+p[3].y,'Diagonals share their midpoint');
        assert(c.answer==='('+p[3].x+', '+p[3].y+')'&&c.solutionExplanation.includes(c.answer),'Answer and worked solution agree with independent square geometry');
        assert(!wording.has(c.wording)||wording.get(c.wording)===c.prompt,'Wording id is reproducible');
        wording.set(c.wording,c.prompt);patterns.add(Math.sign(e[0].x)+','+Math.sign(e[0].y));
      }
      assert(wording.size===16&&new Set(wording.values()).size===16&&patterns.size===4,'All sixteen authored stems and all four slant directions are represented on each grid');
    }
    for(const [type,category,count] of [['coordinate-missing-endpoint','reason',2],['coordinate-rectangle-corner','reason',3],['coordinate-tilted-square','reason',3],['coordinate-midpoint','reason',2],['inverse-translation','transform',1]]){
      doc.querySelector('[data-co-challenge-cat="'+category+'"]').click();
      doc.querySelector('[data-co-challenge-type="'+type+'"]').click();doc.getElementById('co-generate').click();await tick();
      const original=JSON.parse(JSON.stringify(cap())),fields=[...doc.querySelectorAll('[data-gd-pupil-field]')],check=doc.querySelector('[data-gd-pupil-check]');
      assert(original.challenge.type===type&&original.diagram.points.length===count&&!doc.querySelector('[data-co-reasoning-answer]'),'Fresh reasoning task hides solution and shows exact givens');
      assert(fields.length===2&&check.disabled,'Coordinate response requires separate x and y values');
      const expected=[original.challenge.solutionPoint.x,original.challenge.solutionPoint.y];
      const put=(i,value)=>{fields[i].value=String(value);fields[i].dispatchEvent(new w.Event('input',{bubbles:true}))};
      for(let i=0;i<2;i++){
        expected.forEach((v,j)=>put(j,i===j?'':v));assert(check.disabled,'Incomplete coordinate cannot be checked');
        expected.forEach((v,j)=>put(j,i===j?'not a number':v));check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-wrong'),'Invalid coordinate component rejected');
        expected.forEach((v,j)=>put(j,i===j?v+1:v));check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-wrong'),'Incorrect coordinate component rejected');
      }
      expected.forEach((v,i)=>put(i,v));check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct coordinate accepted');
      const marked=state.capture('coordinates');
      doc.querySelector('[data-board-action="reveal"]').click();await tick();
      const overlay=doc.querySelector('[data-co-reasoning-answer]');
      assert(overlay&&JSON.stringify(cap().diagram)===JSON.stringify(original.diagram),'Reveal overlays solution without changing givens');
      assert(overlay.querySelector('text').textContent===({'coordinate-midpoint':'M','coordinate-missing-endpoint':'B','coordinate-rectangle-corner':'D','coordinate-tilted-square':'D','inverse-translation':'A'}[type]),'Live answer uses a concise point label');
      if(type==='inverse-translation')assert(doc.querySelector('[data-co-inverse-path]'),'Reveal illustrates the reverse move');
      if(type==='coordinate-missing-endpoint')assert(doc.querySelector('[data-co-endpoint-segment]')&&doc.querySelector('[data-co-endpoint-completion]'),'Reveal extends the segment through the midpoint');
      if(['coordinate-rectangle-corner','coordinate-tilted-square'].includes(type))assert(doc.querySelectorAll('[data-co-rectangle-side]').length===2&&doc.querySelectorAll('[data-co-rectangle-completion]').length===2,'Reveal completes both missing rectangle sides');
      const item=P.record('coordinates','challenge',model.generate(type,{scope:'first'},rng)),pupil=P.renderItem(item,false),teacher=P.answerGraphic(item);
      assert(pupil.querySelectorAll('[data-co-paper-point]').length===count&&teacher.querySelectorAll('[data-co-paper-point]').length===count+1,'Only teacher print includes solution point');
      if(type==='coordinate-midpoint')assert(pupil.querySelector('[data-co-midpoint-segment]')&&teacher.querySelector('[data-co-midpoint-segment]'),'Both diagrams retain original segment');
      if(type==='coordinate-missing-endpoint')assert(pupil.querySelector('[data-co-endpoint-segment]')&&!pupil.querySelector('[data-co-endpoint-completion]')&&teacher.querySelector('[data-co-endpoint-completion]'),'Only teacher paper extends the segment to B');
      if(['coordinate-rectangle-corner','coordinate-tilted-square'].includes(type))assert(pupil.querySelectorAll('[data-co-rectangle-side]').length===2&&!pupil.querySelector('[data-co-rectangle-completion]')&&teacher.querySelectorAll('[data-co-rectangle-completion]').length===2,'Only teacher paper completes rectangle ABCD');
      doc.querySelector('[data-board-action="reveal"]').click();await tick();assert(!doc.querySelector('[data-co-reasoning-answer],[data-co-inverse-path],[data-co-endpoint-completion],[data-co-rectangle-completion]'),'Hide removes solution overlay and working path');
      state.restore('coordinates',marked);await tick();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct')&&JSON.stringify(cap().diagram)===JSON.stringify(original.diagram),'Reopen preserves assessed reasoning and givens');
    }
    nav('previous').click();await tick();assert(cap().challenge.type==='coordinate-midpoint'&&doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'History restores assessed midpoint challenge');
    // Multi-coordinate answers use unordered pairs, not independently sorted x/y values.
    const ck=w.TT99Goodies.challengeKit,permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],pair=p=>'('+p.x+', '+p.y+')';
    for(const [type,scopes] of [['coordinate-square-centre',['first','four']],['coordinate-reflected-triangle-area',['four']]]){
      const variants=new Set();
      for(const scope of scopes)for(let i=0;i<256;i++){
        const d=model.generate(type,{scope},rng),c=d.challenge,p=d.diagram.points,t=c.solutionPoints,lo=scope==='first'?0:-10;
        assert(t.length===3&&new Set(t.map(pair)).size===3&&[...p,...t].every(v=>Number.isInteger(v.x)&&Number.isInteger(v.y)&&v.x>lo&&v.x<10&&v.y>lo&&v.y<10),'Distinct integer coordinates inside grid');
        if(type==='coordinate-square-centre'){
          const [o,v]=p,verts=[v,...t],edges=verts.map((q,j)=>[verts[(j+1)%4].x-q.x,verts[(j+1)%4].y-q.y]),norm=a=>a[0]**2+a[1]**2;
          assert(edges.every(e=>norm(e)===norm(edges[0])&&norm(e)>0)&&edges.every((e,j)=>e[0]*edges[(j+1)%4][0]+e[1]*edges[(j+1)%4][1]===0),'Four equal sides and perpendicular adjacent sides');
          assert(verts.every(q=>(q.x-o.x)**2+(q.y-o.y)**2===(v.x-o.x)**2+(v.y-o.y)**2)&&verts.reduce((a,q)=>a+q.x,0)===4*o.x&&verts.reduce((a,q)=>a+q.y,0)===4*o.y,'Given centre is exact centre of square');
        }else{
          const area=q=>Math.abs(q.reduce((sum,v,j)=>sum+v.x*q[(j+1)%q.length].y-v.y*q[(j+1)%q.length].x,0))/2;
          assert(t.every((v,j)=>c.reflectionAxis==='x'?v.x===p[j].x&&v.y===-p[j].y:v.x===-p[j].x&&v.y===p[j].y),'Exact mirror transformation for every vertex');
          assert(area(p)>0&&area(p)===area(t)&&area(t)===c.solutionArea,'Independent shoelace area invariant');
        }
        const spec=ck.pupilSpec('coordinate-set',{points:t,area:c.solutionArea}),tail=c.solutionArea===undefined?[]:[String(c.solutionArea)];
        for(const perm of permutations)assert(ck.pupilAnswerCorrect(spec,[...perm.map(j=>pair(t[j])),...tail],c.answer),'All six pair orders accepted');
        assert(!ck.pupilAnswerCorrect(spec,[pair(t[0]),pair(t[0]),pair(t[2]),...tail],c.answer),'Duplicate coordinates rejected');
        assert(!ck.pupilAnswerCorrect(spec,['(999, 999)',pair(t[1]),pair(t[2]),...tail],c.answer),'Incorrect pair rejected');
        assert(!ck.pupilAnswerCorrect(spec,['('+t[0].x+', '+t[0].y,pair(t[1]),pair(t[2]),...tail],c.answer),'Unbalanced pair notation rejected');
        if(tail.length)assert(!ck.pupilAnswerCorrect(spec,[...t.map(pair),String(c.solutionArea+1)],c.answer),'Wrong area rejected even if all vertices correct');
        variants.add(c.wording);
      }
      assert(variants.size===16,'Every authored wording generated: '+type);
    }
    assert(!model.types({scope:'first'}).some(t=>t.id==='coordinate-reflected-triangle-area'),'Axis reflection correctly excluded from first-quadrant scope');
    for(const [type,category,count] of [['coordinate-square-centre','reason',2],['coordinate-reflected-triangle-area','transform',3]]){
      const scope=doc.getElementById('co-scope');if(scope){scope.value='four';scope.dispatchEvent(new w.Event('change',{bubbles:true}));await tick()}
      doc.querySelector('[data-co-challenge-cat="'+category+'"]').click();
      doc.querySelector('[data-co-challenge-type="'+type+'"]').click();doc.getElementById('co-generate').click();await tick();
      const original=JSON.parse(JSON.stringify(cap())),c=original.challenge,fields=[...doc.querySelectorAll('[data-gd-pupil-field]')],check=doc.querySelector('[data-gd-pupil-check]'),values=[...c.solutionPoints.slice().reverse().map(pair),...(c.solutionArea===undefined?[]:[String(c.solutionArea)])];
      assert(c.type===type&&original.diagram.points.length===count&&fields.length===values.length&&check.disabled&&!doc.querySelector('[data-co-set-answer]'),'Fresh set challenge has correct response count and hides answers');
      const put=(i,v)=>{fields[i].value=v;fields[i].dispatchEvent(new w.Event('input',{bubbles:true}))};
      values.forEach((v,i)=>put(i,i===1?values[0]:v));check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-wrong'),'Live duplicate pair rejected');
      values.forEach((v,i)=>put(i,v));check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Live unordered coordinates accepted');
      const marked=state.capture('coordinates');doc.querySelector('[data-board-action="reveal"]').click();await tick();
      assert(doc.querySelectorAll('[data-co-set-answer]').length===3&&doc.querySelectorAll('[data-co-set-completion]').length===(count===2?4:3)&&JSON.stringify(cap().diagram)===JSON.stringify(original.diagram),'Reveal overlays complete solution without changing givens');
      const item=P.record('coordinates','challenge',model.generate(type,{scope:'four'},rng)),pupil=P.renderItem(item,false),teacher=P.answerGraphic(item);
      assert(pupil.querySelectorAll('[data-co-paper-point]').length===count&&!pupil.querySelector('[data-co-set-completion]')&&teacher.querySelectorAll('[data-co-paper-point]').length===count+3&&teacher.querySelector('[data-co-set-completion]'),'Teacher-only set solution in publication');
      state.restore('coordinates',marked);await tick();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Saved unordered answer remains correct');
    }

    // Independent grid-cell occupancy and mirror equations, both grid scopes.
    for(const type of ['coordinate-composite-region','coordinate-infer-mirror'])for(const scope of ['first','four']){
      const variants=new Map(),orientations=new Set(),lo=scope==='first'?0:-10;
      for(let i=0;i<256;i++){
        const d=model.generate(type,{scope},rng),c=d.challenge,p=d.diagram.points;
        assert(p.length===6&&new Set(p.map(pair)).size===6&&p.every(v=>Number.isInteger(v.x)&&Number.isInteger(v.y)&&v.x>lo&&v.x<10&&v.y>lo&&v.y<10),'Six distinct interior integer grid vertices');
        if(type==='coordinate-composite-region'){
          const e=p.map((v,j)=>[p[(j+1)%6].x-v.x,p[(j+1)%6].y-v.y]),perimeter=e.reduce((s,v)=>s+Math.abs(v[0])+Math.abs(v[1]),0);
          assert(e.every(v=>(v[0]===0)!==(v[1]===0))&&e.every((v,j)=>v[0]*e[(j+1)%6][0]+v[1]*e[(j+1)%6][1]===0),'Every side is a positive axis-aligned length and adjacent sides perpendicular');
          const inside=(x,y)=>{let result=false;for(let j=0,k=p.length-1;j<p.length;k=j++){const a=p[j],b=p[k];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)result=!result}return result};
          let cells=0;for(let y=lo;y<10;y++)for(let x=lo;x<10;x++)if(inside(x+.5,y+.5))cells++;
          const signed=p.reduce((s,v,j)=>s+v.x*p[(j+1)%6].y-v.y*p[(j+1)%6].x,0)/2,turns=e.map((v,j)=>Math.sign(v[0]*e[(j+1)%6][1]-v[1]*e[(j+1)%6][0]));
          assert(cells===Math.abs(signed)&&cells>0&&turns.filter(v=>v!==Math.sign(signed)).length===1,'Region has exactly one concave corner and area matches independent unit cell occupancy');
          assert(c.regionParts[0].answer===cells&&c.regionParts[1].answer===perimeter,'Area and perimeter equal independent geometric oracles');
          const [a,b]=c.regionPartition;
          assert(b.x===p[3].x&&b.y===p[3].y&&a.y===b.y&&inside((a.x+b.x)/2,a.y+.01)&&inside((a.x+b.x)/2,a.y-.01),'Teacher partition reaches the inward corner through the interior');
          const spec=ck.pupilSpec('ordered-parts',{parts:c.regionParts});
          assert(ck.pupilAnswerCorrect(spec,[String(cells),String(perimeter)],c.answer)&&!ck.pupilAnswerCorrect(spec,[String(cells+1),String(perimeter)],c.answer)&&!ck.pupilAnswerCorrect(spec,[String(cells),String(perimeter+1)],c.answer),'Both region answers independently assessed');
          orientations.add(turns[0]+':'+Math.sign(e[0][0]));
        }else{
          const m=c.mirrorLine,valid=opt=>{const [axis,value]=opt.split(' = '),k=Number(value),other=axis==='x'?'y':'x';return p.slice(0,3).every((a,j)=>a[other]===p[j+3][other]&&a[axis]+p[j+3][axis]===2*k&&a[axis]!==p[j+3][axis])};
          assert(m.min===lo&&m.max===10&&m.k>=lo&&m.k<=10&&new Set(c.mirrorChoices).size===4&&c.mirrorChoices.filter(valid).length===1&&valid(c.answer),'Unique mirror equation among four distinct choices');
          const spec=ck.pupilSpec('choice',{choices:c.mirrorChoices});
          assert(c.mirrorChoices.every(opt=>ck.pupilAnswerCorrect(spec,[opt],c.answer)===valid(opt)),'Choice marking matches exact inverse reflection');
          orientations.add(m.axis);
        }
        variants.set(c.wording,true);
      }
      assert(variants.size===16&&orientations.size===(type==='coordinate-composite-region'?4:2),'All sixteen stems and geometric orientations generated on each grid');
    }
    for(const [type,category] of [['coordinate-composite-region','reason'],['coordinate-infer-mirror','transform']]){
      doc.querySelector('[data-co-challenge-cat="'+category+'"]').click();doc.querySelector('[data-co-challenge-type="'+type+'"]').click();doc.getElementById('co-generate').click();await tick();
      const original=JSON.parse(JSON.stringify(cap())),c=original.challenge,check=doc.querySelector('[data-gd-pupil-check]'),isRegion=type==='coordinate-composite-region',tag=isRegion?'region-partition':'mirror-line',selector='[data-co-'+tag+']';
      assert(c.type===type&&original.diagram.points.length===6&&check.disabled&&!doc.querySelector(selector),'Fresh coordinate task hides construction evidence');
      if(isRegion){
        const fields=[...doc.querySelectorAll('[data-gd-pupil-field]')],put=(i,v)=>{fields[i].value=String(v);fields[i].dispatchEvent(new w.Event('input',{bubbles:true}))};
        assert(fields.length===2,'Separate area and perimeter fields');put(0,c.regionParts[0].answer);assert(check.disabled,'Partial response not checked');put(1,c.regionParts[1].answer+1);check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-wrong'),'Incorrect perimeter rejected');put(1,c.regionParts[1].answer);
      }else{
        const choices=[...doc.querySelectorAll('[data-gd-pupil-choice]')];assert(choices.length===4,'Four unique mirror equations presented');choices.find(el=>el.dataset.gdPupilChoice!==c.answer).click();check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-wrong'),'Wrong mirror rejected');choices.find(el=>el.dataset.gdPupilChoice===c.answer).click();
      }
      check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct region or reflection answer accepted');
      const marked=state.capture('coordinates');doc.querySelector('[data-board-action="reveal"]').click();await tick();
      assert(doc.querySelector(selector)&&JSON.stringify(cap().diagram)===JSON.stringify(original.diagram),'Reveal adds working without mutating givens');
      const item=P.record('coordinates','challenge',model.generate(type,{scope:'four'},rng)),pupil=P.renderItem(item,false),teacher=P.answerGraphic(item);
      assert(pupil.querySelectorAll('[data-co-paper-point]').length===6&&teacher.querySelectorAll('[data-co-paper-point]').length===6&&!pupil.querySelector(selector)&&teacher.querySelector(selector),'Teacher-only construction evidence in print');
      state.restore('coordinates',marked);await tick();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct assessment persists after save and restore');
    }
    // Four-point coordinate sets and noncommuting rigid transformations.
    const permutations4=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)for(let d=0;d<4;d++)if(new Set([a,b,c,d]).size===4)permutations4.push([a,b,c,d]);
    for(const [type,scopes] of [['coordinate-reflected-quadrilateral',['first','four']],['coordinate-rotate-translate',['four']]]){
      const variants=new Set(),forms=new Set();
      for(const scope of scopes)for(let i=0;i<256;i++){
        const d=model.generate(type,{scope},rng),c=d.challenge,p=d.diagram.points,q=c.solutionPoints,lo=scope==='first'?0:-10,area=v=>Math.abs(v.reduce((s,a,j)=>s+a.x*v[(j+1)%v.length].y-a.y*v[(j+1)%v.length].x,0))/2,dist=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
        assert(p.length===4&&q.length===4&&new Set([...p,...q].map(pair)).size===8&&[...p,...q].every(v=>Number.isInteger(v.x)&&Number.isInteger(v.y)&&v.x>lo&&v.x<10&&v.y>lo&&v.y<10),'Distinct original and image quadrilateral coordinates within the grid');
        assert(area(p)>0&&area(p)===area(q)&&area(q)===c.solutionArea&&p.every((a,j)=>p.every((b,k)=>dist(a,b)===dist(q[j],q[k]))),'Independent shoelace area and all pairwise distances preserved');
        if(type==='coordinate-reflected-quadrilateral'){
          const {axis,k}=c.givenMirrorLine,other=axis==='x'?'y':'x';
          assert(k!==0&&p.every((v,j)=>v[other]===q[j][other]&&v[axis]+q[j][axis]===2*k&&v[axis]!==q[j][axis]),'Every corresponding pair bisected perpendicularly by non-axis mirror');
          forms.add(axis);
        }else{
          const {sense,dx,dy,rotateFirst,intermediate}=c.transformSequence,rot=(a,b)=>a.x*b.x+a.y*b.y===0&&a.x*b.y-a.y*b.x===sense*(a.x*a.x+a.y*a.y)&&a.x*a.x+a.y*a.y===b.x*b.x+b.y*b.y,moved=(a,b)=>b.x-a.x===dx&&b.y-a.y===dy;
          assert(intermediate.length===4&&intermediate.every(v=>v.x>=-9&&v.x<=9&&v.y>=-9&&v.y<=9)&&p.every((v,j)=>rotateFirst?rot(v,intermediate[j])&&moved(intermediate[j],q[j]):moved(v,intermediate[j])&&rot(intermediate[j],q[j])),'Dot/cross products independently verify signed quarter-turn and translation in stated order');
          const reversed=p.map(v=>rotateFirst?{x:-sense*(v.y+dy),y:sense*(v.x+dx)}:{x:-sense*v.y+dx,y:sense*v.x+dy});
          assert(reversed.every((v,j)=>dist(v,q[j])>0),'Reversed order gives a different result');
          forms.add(sense+':'+rotateFirst);
        }
        const spec=ck.pupilSpec('coordinate-set',{points:q,area:c.solutionArea});
        for(const perm of permutations4)assert(ck.pupilAnswerCorrect(spec,[...perm.map(j=>pair(q[j])),String(c.solutionArea)],c.answer),'All 24 permutations of four coordinate pairs accepted');
        assert(!ck.pupilAnswerCorrect(spec,[pair(q[0]),pair(q[0]),pair(q[2]),pair(q[3]),String(c.solutionArea)],c.answer)&&!ck.pupilAnswerCorrect(spec,[...q.map(pair),String(c.solutionArea+1)],c.answer),'Duplicate vertex and incorrect area rejected');
        variants.add(c.wording);
      }
      assert(variants.size===16&&forms.size===(type==='coordinate-reflected-quadrilateral'?2:4),'All authored stems and transformation forms covered');
    }
    assert(!model.types({scope:'first'}).some(t=>t.id==='coordinate-rotate-translate'),'Origin quarter-turn sequence excluded from first-quadrant scope');
    for(const type of ['coordinate-reflected-quadrilateral','coordinate-rotate-translate']){
      const scope=doc.getElementById('co-scope');if(scope){scope.value='four';scope.dispatchEvent(new w.Event('change',{bubbles:true}));await tick()}
      doc.querySelector('[data-co-challenge-cat="transform"]').click();doc.querySelector('[data-co-challenge-type="'+type+'"]').click();doc.getElementById('co-generate').click();await tick();
      const original=JSON.parse(JSON.stringify(cap())),c=original.challenge,fields=[...doc.querySelectorAll('[data-gd-pupil-field]')],check=doc.querySelector('[data-gd-pupil-check]'),values=[...c.solutionPoints.slice().reverse().map(pair),String(c.solutionArea)],reflection=type==='coordinate-reflected-quadrilateral';
      assert(c.type===type&&fields.length===5&&check.disabled&&!doc.querySelector('[data-co-set-answer]')&&!!doc.querySelector('[data-co-given-mirror]')===reflection,'Four coordinate fields and area, with only given mirror shown');
      const put=(i,v)=>{fields[i].value=v;fields[i].dispatchEvent(new w.Event('input',{bubbles:true}))};
      values.forEach((v,i)=>put(i,i===4?String(c.solutionArea+1):v));check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-wrong'),'Live incorrect area rejected');
      values.forEach((v,i)=>put(i,v));check.click();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Live reversed order accepted');
      const marked=state.capture('coordinates');doc.querySelector('[data-board-action="reveal"]').click();await tick();
      assert(doc.querySelectorAll('[data-co-set-answer]').length===4&&doc.querySelectorAll('[data-co-set-completion]').length===4&&JSON.stringify(cap().diagram)===JSON.stringify(original.diagram),'Reveal adds final polygon without mutating givens');
      const item=P.record('coordinates','challenge',model.generate(type,{scope:'four'},rng)),pupil=P.renderItem(item,false),teacher=P.answerGraphic(item);
      assert(pupil.querySelectorAll('[data-co-paper-point]').length===4&&teacher.querySelectorAll('[data-co-paper-point]').length===8&&!pupil.querySelector('[data-co-set-completion]')&&teacher.querySelectorAll('[data-co-set-completion]').length===4&&!!pupil.querySelector('[data-co-given-mirror]')===reflection,'Paper preserves givens and separates solution polygon');
      state.restore('coordinates',marked);await tick();assert(doc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Saved four-point set assessment restored');
    }


    api.remove(fixture.record.id);
  }
  const qaRuler=await addForSave('measurement'),rulerDoc=qaRuler.doc;
  rulerDoc.querySelector('[data-me-workflow="challenge"]').click();
  rulerDoc.querySelector('[data-me-challenge-cat="read"]').click();
  rulerDoc.querySelector('[data-me-challenge-type="read-mark"]').click();
  rulerDoc.getElementById('me-generate').click();await tick();
  assert(rulerDoc.querySelectorAll('.gd-ruler-marker--secondary').length===0,'Single marker task does not invent a marker at zero');
  assert(!rulerDoc.querySelector('.gd-ruler-card .gd-fdp-readout'),'Ruler challenge omits concealed measurement panels');
  rulerDoc.querySelector('[data-me-challenge-type="place-mark"]').click();rulerDoc.getElementById('me-generate').click();await tick();
  const rulerApi=rulerDoc.defaultView.TT99Goodies.lessonState,rulerAttempt=rulerApi.capture('measurement').model;
  rulerDoc.querySelector('[data-board-action="reveal"]').click();await tick();
  const rulerSolution=rulerApi.capture('measurement').model;
  assert(rulerSolution.diagram.cm===rulerSolution.challenge.targetCm,'Reveal moves the marker to the correct length');
  rulerDoc.querySelector('[data-board-action="reveal"]').click();await tick();
  assert(rulerApi.capture('measurement').model.diagram.cm===rulerAttempt.diagram.cm,'Hide answer restores previous marker');
  {
    const nav=name=>rulerDoc.querySelector('[data-challenge-action="'+name+'"]'),cap=()=>rulerApi.capture('measurement').model;
    const attempt=JSON.parse(JSON.stringify(cap()));
    assert(!nav('previous').disabled&&nav('next').disabled,'Measurement history starts at latest question');
    nav('previous').click();await tick();
    const read=cap();
    assert(read.challenge.type==='read-mark'&&nav('previous').disabled&&!nav('next').disabled,'Previous returns to original reading question');
    assert(JSON.stringify(read.diagram)===JSON.stringify(attempt.challengeHistory.entries[0].diagram),'Original fixed marker is restored exactly');
    nav('next').click();await tick();
    assert(cap().challenge.type==='place-mark'&&JSON.stringify(cap().diagram)===JSON.stringify(attempt.diagram),'Next restores the marker-placement attempt');
    rulerDoc.querySelector('[data-me-challenge-cat="angle"]').click();await tick();
    rulerDoc.getElementById('me-generate').click();await tick();
    const angle=JSON.parse(JSON.stringify(cap()));
    assert(angle.challenge.angleMeasurement&&rulerDoc.querySelector('[data-me-angle-stage]'),'Angle challenge uses the same history');
    nav('previous').click();await tick();
    const saved=rulerApi.capture('measurement');rulerApi.restore('measurement',saved);await tick();
    nav('next').click();await tick();
    assert(cap().challenge.angleMeasurement&&JSON.stringify(cap().challenge)===JSON.stringify(angle.challenge)&&cap().angleAttempt===angle.angleAttempt,'Save/reopen retains forward angle question and attempt');
    nav('previous').click();await tick();
    assert(JSON.stringify(cap().diagram)===JSON.stringify(attempt.diagram),'Cross-mode history retains original marker attempt');
  }
  api.remove(qaRuler.record.id);
  {
    const P=TT99Goodies.publishing,fixture=await addForSave('geoboard'),live=fixture.doc.defaultView.TT99Goodies;
    const original=live.publishingLive(),draft=P.createDocument();
    assert(original.illustration,'Geoboard exposes its actual teaching illustration for publishing');
    draft.addCurrent('geoboard',live.lessonState.capture('geoboard').model,original);
    const first=draft.list()[0];
    assert(first.kind==='diagram'&&first.data.frozenSvg===original.illustration,'Current teaching SVG is frozen verbatim');
    const authored={title:'Teacher question',prompt:'Find the missing value.',answer:'42',pupilSvg:original.illustration,responseLines:2};
    draft.addCurrent('geoboard',{},null,authored);
    const item=draft.list()[1];
    assert(item.kind==='challenge'&&!item.recipe&&P.answerSummary(item)==='42','Authored challenges retain answers but cannot be randomly regenerated');
    assert(!P.renderItem(item,false).textContent.includes('42')||original.illustration.includes('42'),'Teacher answer is not inserted into the pupil question');
    assert(P.pages(draft.list(),{teacher:true}).some(svg=>svg.getAttribute('data-worksheet-answer')==='annex'),'Authored challenge receives teacher annex');
    let rejected=false;try{draft.addCurrent('geoboard',{},null,{...authored,answer:''})}catch(_){rejected=true}
    assert(rejected&&draft.list().length===2,'Incomplete custom tasks cannot silently create answerless documents');
    api.remove(fixture.record.id);
  }
  // Statistics: live representations, random challenge, current capture and generated worksheets.
  {
    const id='statistics-table',fixture=await addForSave(id),doc=fixture.doc,live=doc.defaultView.TT99Goodies;
    const capture=()=>live.lessonState.capture(id).model;
    const original=capture();
    const select=doc.getElementById('st-view');select.value='tally';select.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}));
    await tick();
    assert(capture().view==='tally'&&JSON.stringify(capture().data)===JSON.stringify(original.data),'Statistics representation switch preserves dataset');
    assert(doc.querySelectorAll('#gd-stage svg line').length>0,'Tally marks render as lines');
    doc.querySelector('[data-st-change="0,1"]').click();await tick();
    assert(capture().data.rows[0].value===original.data.rows[0].value+1,'Statistics touch increment changes frequency');
    const teaching=capture();
    doc.querySelector('[data-st-workflow="challenge"]').click();await tick();
    doc.querySelector('[data-st-challenge-mode="total"]').click();await tick();
    const question=capture();
    assert(question.task&&Number(question.task.answer)===question.data.rows.reduce((sum,r)=>sum+r.value,0),'Statistics challenge total matches dataset');
    const P=TT99Goodies.publishing,draft=P.createDocument();
    draft.addCurrent(id,question);
    draft.generate(id,question,3,'read');
    assert(draft.list().length===4,'Statistics current capture and batch generation');
    assert(Number(P.answerSummary(draft.list()[0]))===Number(question.task.answer),'Current question marking remains exact');
    assert(P.pages(draft.list(),{teacher:true}).some(svg=>svg.querySelector('[data-pub-answer-graphic]')),'Statistics graphical teacher annex');
    doc.querySelector('[data-challenge-action="end"]').click();await tick();
    assert(JSON.stringify(capture().data)===JSON.stringify(teaching.data),'Exiting statistics challenge restores teaching dataset');
    api.remove(fixture.record.id);
  }
  // Interactive construction: all five representations require a real model edit.
  {
    const id='statistics-table',fixture=await addForSave(id),doc=fixture.doc,live=doc.defaultView.TT99Goodies;
    const capture=()=>live.lessonState.capture(id).model;
    const stage=doc.querySelector('#gd-stage');
    for(const view of ['table','tally','pictogram','block','bar','line']){
      const select=doc.getElementById('st-view');select.value=view;select.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}));await tick();
      doc.querySelector('[data-st-workflow="challenge"]').click();await tick();
      doc.querySelector('[data-st-challenge-mode="complete"]').click();await tick();
      const model=capture(),target=model.data.rows[model.task.missing].value,check=stage.querySelector('[data-gd-pupil-check]');
      assert(check&&check.disabled&&model.attempt===null,'Construction starts blank: '+view);
      stage.querySelector('[data-st-edit="zero"]').click();await tick();
      assert(!check.disabled,'Explicit zero enables construction check: '+view);
      for(let i=0;i<target/(view==='pictogram'?model.key:1);i++)stage.querySelector('[data-st-edit="plus"]').click();
      assert(capture().attempt===target,'Touch controls build exact missing value: '+view);
      check.click();await tick();
      assert(stage.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct construction is accepted: '+view);
      const draft=TT99Goodies.publishing.createDocument();draft.addCurrent(id,capture());
      assert(draft.list()[0].data.missing===model.task.missing,'Publishing retains missing index rather than solved pupil state');
      doc.querySelector('[data-challenge-action="end"]').click();await tick();
    }
    api.remove(fixture.record.id);
  }
  // Full pie construction and a timetable question exercise the shared assessment UI.
  {
    const id='statistics-table',fixture=await addForSave(id),doc=fixture.doc,live=doc.defaultView.TT99Goodies,stage=doc.querySelector('#gd-stage'),capture=()=>live.lessonState.capture(id).model;
    const choose=view=>{const select=doc.getElementById('st-view');select.value=view;select.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}))};
    choose('pie');await tick();doc.querySelector('[data-st-workflow="challenge"]').click();await tick();
    doc.querySelector('[data-st-challenge-mode="pie-build"]').click();await tick();
    const angles=live.statistics.pie(capture().data).map(s=>Math.round(s.angle)),check=stage.querySelector('[data-gd-pupil-check]');
    assert(check.disabled,'Pie construction starts with no sectors allocated');
    for(let i=0;i<angles.length;i++){const select=stage.querySelector('[data-st-sector="'+i+'"]');select.value=String(angles[i]);select.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}));}
    assert(!check.disabled,'Pie check is enabled only after every angle is entered');check.click();await tick();
    assert(stage.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Complete pie construction is marked correctly');
    const draft=TT99Goodies.publishing.createDocument();draft.addCurrent(id,capture());assert(TT99Goodies.publishing.answerSummary(draft.list()[0])===angles.join(', '),'Pie marking keeps all angles');
    choose('timetable');await tick();doc.querySelector('[data-st-challenge-mode="time-elapsed"]').click();await tick();
    const model=capture();assert(model.task.type==='time-elapsed'&&Number(model.task.answer)>0,'Timetable journey duration is positive');
    api.remove(fixture.record.id);
  }
  // Work directly in actual embedded written-method grids with the shared keypad.
  for(const id of ['written-methods','column-addition','column-subtraction','written-multiplication','written-division']){
    const fixture=await addForSave(id),doc=fixture.doc,live=doc.defaultView.TT99Goodies,frame=fixture.frame;
    const choose=doc.querySelector('[data-wm-workflow="challenge"]');choose.click();await tick();
    doc.querySelector('[data-wm-challenge-mode]').click();await tick();
    const model=live.lessonState.capture(id).model,M=live.writtenMethods.calculate(model.method,model.a,model.b),slots=live.columnMethods.practiceCells(M);
    const stage=doc.querySelector('#gd-stage'),check=stage.querySelector('[data-gd-pupil-check]');
    assert(check.disabled&&stage.querySelectorAll('[data-wm-cell]').length===slots.length,id+' complete working starts blank and Check disabled');
    const first=stage.querySelector('[data-wm-cell]');first.click();await tick();
    assert(doc.querySelector('.gd-touch-keypad'),id+' working cell opens shared touch keypad');
    const pad=()=>doc.querySelector('.gd-touch-keypad'),second=stage.querySelectorAll('[data-wm-cell]')[1],blank=stage.querySelector('.gd-challenge-banner')||stage;
    pad().querySelector('[data-gd-touch-key="8"]').click();
    assert(first.value==='8'&&pad(),id+' keypad keys keep the panel open');
    blank.click();assert(!pad()&&first.value==='8'&&!first.hasAttribute('aria-expanded'),id+' outside click dismisses keypad without losing entry');
    first.click();second.click();assert(pad()&&second.getAttribute('aria-expanded')==='true'&&!first.hasAttribute('aria-expanded'),id+' next field opens its own keypad');
    document.getElementById('gd-board-viewport').click();assert(!pad()&&first.value==='8',id+' parent whiteboard click dismisses embedded keypad');
    if(id==='written-methods'){
      const peer=await addForSave('column-addition');
      first.click();assert(pad(),'Original keypad reopens before clicking a different widget');
      peer.doc.getElementById('gd-stage').click();assert(!pad()&&first.value==='8','Clicking a different embedded widget dismisses the original keypad');
      api.remove(peer.record.id);
    }
    first.click();pad().querySelector('[data-gd-touch-key="Clear"]').click();pad().querySelector('[data-gd-touch-close]').click();
    for(const slot of slots.filter(s=>!s.optional)){const input=stage.querySelector('[data-wm-cell="'+slot.id+'"]');input.value=String(slot.expected);input.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}))}
    assert(!check.disabled,id+' enables Check only after all required working');
    check.click();await tick();
    assert(stage.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),id+' correct working accepted');
    const P=TT99Goodies.publishing,draft=P.createDocument();draft.addCurrent(id,live.lessonState.capture(id).model);
    assert(!P.renderItem(draft.list()[0],false).querySelector('[data-wm-result],[data-wm-partial],[data-wm-quotient]'),id+' pupil publication never includes entered working');
    api.remove(fixture.record.id);
  }
  // Specialist native engines must work through the same full and quick panels.
  for(const id of ['place-value','abacus','maths-canvas','sequences','column-addition','column-subtraction','written-multiplication','written-division','statistics-table','function-machine','angles']){
    const fixture=await addForSave(id),panel=document.getElementById('gd-board-floating-controls');
    fixture.frame.querySelector('[data-board-settings]').click();await tick();
    assert(panel.dataset.panelMode==='settings'&&panel.querySelector('.gd-board-controls-proxy'),'Specialist teaching settings open: '+id);await tick(40);assertInspectorLayout(panel,id+' teaching settings');
    if(id==='maths-canvas'){
      const head=panel.querySelector('[data-board-controls-drag]'),before=panel.getBoundingClientRect();pointer(head,'pointerdown',before.left+20,before.top+14,97);pointer(document,'pointermove',board.getBoundingClientRect().right+300,board.getBoundingClientRect().bottom+300,97);pointer(document,'pointerup',board.getBoundingClientRect().right+300,board.getBoundingClientRect().bottom+300,97);await tick(40);assertInspectorLayout(panel,id+' dragged settings');
      const detail=panel.querySelector('details:not([open])');if(detail){detail.open=true;await tick(80);assertInspectorLayout(panel,id+' expanded settings');detail.open=false;await tick(40);}
    }
    panel.querySelector('[data-board-controls-close]').click();await tick();
    const challengeButton=fixture.frame.querySelector('[data-board-quick-actions] button[aria-label="Choose a challenge"]');assert(challengeButton,'Frame Challenge action exists for '+id);challengeButton.click();await tick();
    assert(panel.querySelector('[data-gd-native-random="all"]'),'Specialist quick launcher: '+id);await tick(40);assertInspectorLayout(panel,id+' quick challenge');
    if(id==='angles'){
      const groups=JSON.parse(fixture.doc.querySelector('[data-gd-native-prefix="ag"]').dataset.gdNativeGroups),group=groups.find(g=>g.id==='properties'),chip=[...panel.querySelectorAll('[data-board-launcher-category]')].find(n=>n.dataset.boardLauncherCategory===group.id);assert(chip,'Quick geometry category uses stable identity');chip.click();await tick();
      assert(panel.querySelector('[data-board-launcher-category="properties"]').getAttribute('aria-pressed')==='true'&&panel.querySelector('.gd-launch-category-random').textContent==='Random · '+group.label,'Selected category has explicit matching random action');
      assert([...panel.querySelectorAll('[data-ag-challenge-mode]')].every(n=>group.ids.includes(n.dataset.agChallengeMode)),'Specific questions belong to selected category');
    }
    panel.querySelector('[data-board-launcher-settings]').click();await tick();
    assert(panel.querySelector('.gd-panel-native-random')&&panel.querySelector('[data-board-launcher-back]'),'Specialist full challenge settings: '+id);await tick(40);assertInspectorLayout(panel,id+' challenge settings');
    if(id==='angles'){
      const catalogue=panel.querySelector('.gd-ag-challenge-catalogue'),settings=panel.querySelector('details[data-ag-section="settings"]');
      assert(catalogue&&catalogue.querySelectorAll('details[data-ag-section]').length===9&&!catalogue.querySelector('details[open]'),'Geometry full challenge panel starts with nine compact primary categories');
      const linkedSection=catalogue.querySelector('details[data-ag-section="linked"]');assert(linkedSection&&[...linkedSection.querySelectorAll('[data-ag-challenge-mode]')].map(n=>n.dataset.agChallengeMode).sort().join(',')===fixture.doc.defaultView.TT99Goodies.angles.FAMILIES.filter(f=>f[0].startsWith('linked-')&&f[3]!==7).map(f=>f[0]).sort().join(','),'Multi-step category contains every primary-level linked family and no enrichment families before opt-in');
      const section=catalogue.querySelector('details[data-ag-section="properties"]');section.open=true;settings.open=true;
      const en=panel.querySelector('#ag-enrich');en.checked=true;en.dispatchEvent(new Event('change',{bubbles:true}));await tick(100);
      assert(panel.querySelector('details[data-ag-section="properties"]').open&&panel.querySelector('details[data-ag-section="settings"]').open,'Open geometry sections survive generation settings changes');
      assert(panel.querySelector('details[data-ag-section="ks3"]')&&fixture.doc.querySelector('#ag-enrich').checked,'KS3 questions appear only after opt-in');
      const sections=[...panel.querySelectorAll('.gd-ag-challenge-catalogue details[data-ag-section]')],enrichmentSections=sections.filter(e=>e.dataset.agSection.startsWith('ks3'));
      assert(sections.length===17&&enrichmentSections.length===8&&panel.querySelector('details[data-ag-section="ks3-linked"]'),'Enrichment includes a dedicated compact multi-step category');
      const challengeIds=sections.flatMap(e=>[...e.querySelectorAll('[data-ag-challenge-mode]')].map(n=>n.dataset.agChallengeMode));
      const expectedIds=fixture.doc.defaultView.TT99Goodies.angles.types({enrichment:true}).map(t=>t.id);
      assert(challengeIds.length===expectedIds.length&&new Set(challengeIds).size===challengeIds.length&&expectedIds.every(id=>challengeIds.includes(id)),'Every available question appears once in the catalogue');
      assert(enrichmentSections.every(e=>e.querySelectorAll('[data-ag-challenge-mode]').length<=13),'No enrichment category is an unwieldy list');
      const circleSection=panel.querySelector('details[data-ag-section="ks3-tangents"]');
      assert(circleSection.querySelector('[data-ag-challenge-mode="build-common-internal-tangents"]')&&circleSection.querySelector('[data-ag-challenge-mode="build-find-circle-centre"]'),'Circle constructions are easy to find together');
      circleSection.open=true;const locusSection=panel.querySelector('details[data-ag-section="ks3-loci"]');
      assert(locusSection.querySelectorAll('[data-ag-challenge-mode]').length===2&&!locusSection.open,'Locus challenges have their own collapsed category');
      const propertyRandom=panel.querySelector('details[data-ag-section="properties"] [data-gd-native-random]');propertyRandom.click();await tick(100);
      const source=fixture.doc.querySelector('[data-gd-native-prefix="ag"]'),groups=JSON.parse(source.dataset.gdNativeGroups);
      const getTask=()=>fixture.doc.defaultView.TT99Goodies.lessonState.capture('angles').model.task;
      assert(groups.find(g=>g.id==='properties').ids.includes(getTask().type),'Scoped geometry random generation uses selected category');
      fixture.doc.querySelector('[data-challenge-action="another"]').click();await tick();
      assert(groups.find(g=>g.id==='properties').ids.includes(getTask().type),'Another preserves geometry random category');
    }
    if(id==='sequences'){const d=panel.querySelector('[data-seq-challenge-setting="difficulty"]');d.value='hard';d.dispatchEvent(new Event('change',{bubbles:true}));await tick();assert(fixture.doc.querySelector('[data-seq-challenge-setting="difficulty"]').value==='hard','Sequence difficulty forwards from full panel')}
    if(id==='sequences'){
      const source=fixture.doc.querySelector('#gd-controls'),probe=fixture.doc.createElement('details');probe.dataset.qaSection='disclosure';probe.innerHTML='<summary>Test settings <span>1</span></summary><p>Test content</p>';source.append(probe);await tick(100);
      const get=()=>panel.querySelector('details[data-qa-section="disclosure"]');assert(get(),'Shared inspector includes additional native disclosure');get().open=true;probe.querySelector('span').textContent='2';await tick(100);assert(get()?.open&&get().querySelector('span').textContent==='2','Shared inspector preserves open disclosure across source refresh');
      get().open=false;probe.querySelector('span').textContent='3';await tick(100);assert(get()&&!get().open,'Explicitly collapsed disclosure remains collapsed');probe.remove();await tick(100);
    }
    panel.querySelector('[data-gd-native-random="all"]').click();await tick(100);
    assert(fixture.doc.querySelector('#gd-stage .gd-native-challenge,#gd-stage .gd-challenge-banner,#gd-stage .gd-ab-task'),'Specialist full settings Random generates: '+id);
    panel.querySelector('[data-board-launcher-back]').click();await tick();
    if(id==='angles')assert(panel.querySelector('[data-board-launcher-category="properties"]')?.getAttribute('aria-pressed')==='true','Quick category retained across detailed settings');
    panel.querySelector('[data-gd-native-random="all"]').click();await tick(100);
    assert(!visible(panel),'Specialist quick generation closes launcher: '+id);
    if(['column-addition','column-subtraction','written-multiplication','written-division','statistics-table','function-machine','angles'].includes(id)){
      fixture.frame.querySelector('[data-board-quick-actions] button[aria-label="Choose a challenge"]').click();await tick();
      const specific=panel.querySelector('.gd-launch-native-type:not(:disabled)');
      assert(specific,'New widget has a specific question in the quick launcher: '+id);
      specific.click();await tick(100);
      assert(!visible(panel),'Specific question closes quick launcher: '+id);
      const banner=fixture.doc.querySelector('.gd-challenge-banner'),response=banner?.querySelector('.gd-pupil-response'),answer=response?.querySelector('.gd-pupil-field input'),check=response?.querySelector('[data-gd-pupil-check]');
      if(answer&&check){
        const ar=answer.getBoundingClientRect(),cr=check.getBoundingClientRect();
        assert(Math.abs(ar.height-cr.height)<1.5,'Answer and Check use equal height: '+id);
        if(Math.abs(ar.top-cr.top)<ar.height)assert(Math.abs(ar.top+ar.height/2-cr.top-cr.height/2)<1.5,'Answer and Check are vertically centred: '+id);
      }
      const actions=[...banner.querySelectorAll('.gd-challenge-actions button')].filter(b=>fixture.doc.defaultView.getComputedStyle(b).display!=='none'&&!b.hidden);
      assert(actions.every(b=>Math.abs(b.getBoundingClientRect().height-40)<1.5),'Compact equal-height challenge controls: '+id);

      const reveal=fixture.doc.querySelector('[data-board-action="reveal"]'),rail=fixture.frame.querySelector('[data-board-quick-actions]');
      const frameReveal=()=>[...rail.querySelectorAll('button')].filter(b=>/^(Reveal|Hide) answer$/.test(b.textContent.trim()));
      assert(reveal&&frameReveal().length===1&&reveal.hasAttribute('data-board-delegated-reveal')&&fixture.doc.defaultView.getComputedStyle(reveal).display==='none','Exactly one visible reveal action in selected frame: '+id);
      frameReveal()[0].click();await tick(100);
      const hidden=fixture.doc.querySelector('[data-board-action="reveal"]');
      assert(frameReveal().length===1&&frameReveal()[0].textContent.trim()==='Hide answer'&&hidden?.hasAttribute('data-board-delegated-reveal'),'Delegated reveal remains in sync after revealing: '+id);
      frameReveal()[0].click();await tick(100);
      assert(frameReveal().length===1&&frameReveal()[0].textContent.trim()==='Reveal answer','Delegated hide restores question: '+id);
      fixture.frame.querySelector('[data-board-context]').click();await tick();
      assert(!fixture.doc.querySelector('[data-board-action="reveal"]').hasAttribute('data-board-delegated-reveal'),'Native reveal available while frame context menu hides rail: '+id);
      fixture.frame.querySelector('[data-board-context]').click();await tick();
      assert(fixture.doc.querySelector('[data-board-action="reveal"]').hasAttribute('data-board-delegated-reveal'),'Frame delegation resumes when context menu closes: '+id);

    }
    api.remove(fixture.record.id);
  }
  {
    const fixture=await addForSave('balance');
    const panel=document.getElementById('gd-board-floating-controls');
    fixture.frame.querySelector('[data-board-settings]').click();await tick();
    assert(panel.dataset.panelMode==='settings'&&panel.querySelector('.gd-board-controls-proxy'),'Number Mobile teaching settings remain available');
    panel.querySelector('[data-board-controls-close]').click();await tick();
    for(let i=0;i<20&&!fixture.frame.querySelector('[data-nmb-board-challenge]');i++)await tick(50);
    fixture.frame.querySelector('[data-nmb-board-challenge]').click();await tick();
    const pop=fixture.doc.querySelector('.nmb-v5-challenge-popover');
    assert(pop&&pop.querySelector('[data-nmb-panel-close]'),'Number Mobile uses grouped challenge menu with close action');
    pop.querySelector('[data-nmb-v6-type="random"]').click();
    for(let i=0;i<30&&!fixture.doc.querySelector('#gd-stage .gd-challenge-banner');i++)await tick(60);
    assert(fixture.doc.querySelector('#gd-stage .gd-challenge-banner'),'Number Mobile frame Random generates an actual challenge');
    api.remove(fixture.record.id);
  }
  {
    const fixture=await addForSave('randomiser'),panel=document.getElementById('gd-board-floating-controls');
    fixture.frame.querySelector('[data-board-settings]').click();await tick();
    assert(panel.dataset.panelMode==='settings'&&panel.querySelector('.gd-board-controls-proxy'),'Randomiser teaching settings remain available without an invented challenge mode');
    panel.querySelector('[data-board-controls-close]').click();await tick();api.remove(fixture.record.id);
  }
  // The standard picker is shared, but validate the parent-to-iframe path on
  // every standard-picker widget with a fresh board object.
  for(const [id,prefix] of [['fraction-wall','fw'],['bar-model','bm'],['hundred-square','hs'],['multiplication-grid','mg'],['array-builder','ab'],['clock','cl'],['money','mo'],['coordinates','co'],['measurement','me'],['times-table','tv'],['factors','fe'],['fdp','fd']]){
    const fixture=await addForSave(id),panel=document.getElementById('gd-board-floating-controls');
    fixture.frame.querySelector('[data-board-settings]').click();await tick();
    assert(panel.dataset.panelMode==='settings'&&panel.querySelector('.gd-board-controls-proxy'),'Normal settings open for '+id);await tick(40);assertInspectorLayout(panel,id+' teaching settings');
    panel.querySelector('[data-board-controls-close]').click();await tick();
    fixture.frame.querySelector('[data-board-quick-actions] button[aria-label="Choose a challenge"]').click();await tick();
    assert(panel.dataset.panelMode==='challenge'&&panel.querySelector('[data-gd-random-scope="all"]'),'Quick challenge available for '+id);await tick(40);assertInspectorLayout(panel,id+' quick challenge');
    panel.querySelector('[data-board-launcher-settings]').click();await tick();
    assert(panel.dataset.panelMode==='challenge-settings'&&panel.querySelector('.gd-panel-challenge-picker'),'Shared full challenge settings for '+id);await tick(40);assertInspectorLayout(panel,id+' challenge settings');
    panel.querySelector('[data-gd-random-scope="all"]').click();await tick(70);
    const model=fixture.doc.defaultView.TT99Goodies.lessonState.capture(id).model;
    assert(model.challenge||model.state?.challenge||fixture.doc.querySelector('#gd-stage .gd-challenge-banner'),'Full settings Random actually generates for '+id);
    panel.querySelector('[data-board-launcher-back]').click();await tick();
    assert(panel.dataset.panelMode==='challenge','Back to quick challenge for '+id);
    panel.querySelector('[data-gd-random-scope="all"]').click();await tick(70);
    assert(!visible(panel)&&fixture.doc.querySelector('#gd-stage .gd-challenge-banner'),'Quick Random generates and closes for '+id);
    const reopen=async()=>{fixture.frame.querySelector('[data-board-quick-actions] button[aria-label="Choose a challenge"]').click();await tick(70)};
    await reopen();
    const chip=panel.querySelector('.gd-challenge-chip:not(.is-active):not(:disabled)');
    if(chip){const category=chip.textContent.trim();chip.click();await tick(70);assert(panel.querySelector('.gd-challenge-chip.is-active')?.getAttribute('aria-pressed')==='true'&&panel.querySelector('.gd-launch-category-random')?.textContent==='Random · '+category,'Standard category selection and matching scoped random action: '+id)}
    const scoped=panel.querySelector('.gd-launch-category-random:not(:disabled)');assert(scoped,'Scoped random available: '+id);scoped.click();await tick(100);
    assert(!visible(panel)&&fixture.doc.querySelector('#gd-stage .gd-challenge-banner'),'Scoped random generates and closes: '+id);
    await reopen();
    const specific=panel.querySelector('.gd-challenge-card:not(:disabled)');assert(specific,'Specific question available: '+id);specific.click();await tick(100);
    assert(!visible(panel)&&fixture.doc.querySelector('#gd-stage .gd-challenge-banner'),'Specific question generates and closes: '+id);
    api.remove(fixture.record.id);
  }
  const qaGeo=await addForSave('geoboard'),geoDoc=qaGeo.doc;
  // Exercise the real parent floating inspector, not only iframe controls.
  const geoPanel=document.getElementById('gd-board-floating-controls');
  qaGeo.frame.querySelector('[data-board-quick-actions] button[aria-label="Choose a challenge"]').click();await tick();
  assert(geoPanel.dataset.panelMode==='challenge'&&geoPanel.querySelector('[data-gd-random-scope="all"]'),'Geoboard has the common quick challenge launcher');
  geoPanel.querySelector('[data-board-launcher-settings]').click();await tick();
  assert(geoPanel.dataset.panelMode==='challenge-settings'&&geoPanel.querySelector('[data-board-launcher-back]'),'Challenge settings provide a clear route back to launcher');
  const proxyGrid=geoPanel.querySelector('#ge-grid-size');proxyGrid.value='13';proxyGrid.dispatchEvent(new Event('change',{bubbles:true}));await tick();
  geoPanel.querySelector('[data-gd-random-scope="all"]').click();await tick(100);
  const geoCapture=()=>geoDoc.defaultView.TT99Goodies.lessonState.capture('geoboard').model;
  assert(geoCapture().challenge&&geoCapture().diagram.gridSize===13,'Full settings Random all forwards into live widget using selected pin count');
  const firstRandom=JSON.stringify(geoCapture().challenge);
  geoPanel.querySelector('[data-gd-random-scope="all"]').click();await tick(100);
  assert(JSON.stringify(geoCapture().challenge)!==firstRandom,'Second Random all generates a different question');
  geoPanel.querySelector('[data-board-launcher-back]').click();await tick();
  assert(geoPanel.dataset.panelMode==='challenge','Back returns to quick launcher');
  geoPanel.querySelector('[data-gd-random-scope="all"]').click();await tick(100);
  assert(geoCapture().challenge&&!visible(geoPanel),'Quick Random all generates and closes the launcher');
  geoDoc.querySelector('[data-challenge-action="end"]').click();await tick();
  geoDoc.querySelector('[data-ge-workflow="explore"]').click();await tick();
  qaGeo.frame.querySelector('[data-board-settings]').click();await tick();
  assert(geoPanel.dataset.panelMode==='settings'&&geoPanel.querySelector('#ge-grid-size'),'Normal teaching settings preserve the grid selector');
  geoPanel.querySelector('[data-board-controls-close]').click();await tick();

  const geoGrid=geoDoc.getElementById('ge-grid-size');
  assert(geoGrid&&geoDoc.querySelectorAll('[data-gp]').length===49,'Geoboard defaults to 7 by 7 pins');
  geoDoc.querySelector('[data-gp="2,2"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));await tick();
  function changeGeoGrid(n){const select=geoDoc.getElementById('ge-grid-size');select.value=String(n);select.dispatchEvent(new geoDoc.defaultView.Event('change',{bubbles:true}))}
  changeGeoGrid(13);await tick();
  assert(geoDoc.querySelectorAll('[data-gp]').length===169&&geoDoc.querySelector('[data-ge-pos="2,2"]'),'Increasing pins preserves the existing vertex');
  geoDoc.querySelector('[data-gp="12,12"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));await tick();
  changeGeoGrid(5);await tick();
  assert(geoDoc.querySelectorAll('[data-gp]').length===169&&geoDoc.getElementById('ge-grid-status').textContent.includes('does not fit'),'Shrinking cannot silently delete an outlying vertex');
  geoDoc.getElementById('ge-clear').click();await tick();changeGeoGrid(5);await tick();
  assert(geoDoc.querySelectorAll('[data-gp]').length===25,'Cleared board can shrink to 5 by 5');

  geoDoc.querySelector('[data-ge-workflow="challenge"]').click();
  geoDoc.querySelector('[data-ge-challenge-cat="measure"]').click();
  geoDoc.querySelector('[data-ge-challenge-type="find-area"]').click();
  changeGeoGrid(11);await tick();
  geoDoc.getElementById('ge-generate').click();await tick();
  const geoState=geoDoc.defaultView.TT99Goodies.lessonState;
  assert(geoState.capture('geoboard').model.diagram.gridSize===11&&geoDoc.querySelectorAll('[data-gp]').length===121,'Live challenge uses its selected generation grid');
  const given=JSON.stringify(geoState.capture('geoboard').model.diagram.pts);
  geoDoc.querySelector('[data-gp]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
  assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===given,'Given geometry cannot be altered during a calculation question');
  geoDoc.querySelector('[data-ge-challenge-cat="construct"]').click();
  geoDoc.querySelector('[data-ge-challenge-type="equal-area-rectangle"]').click();
  geoDoc.getElementById('ge-generate').click();await tick();
  const eq=geoState.capture('geoboard').model,ref=geoDoc.querySelector('[data-ge-reference]').getAttribute('points'),[ew,eh]=eq.challenge.solutionSize;
  assert(!eq.diagram.pts.length&&eq.challenge.referencePts.length===({triangle:3,parallelogram:4,pentagon:5}[eq.challenge.referenceKind]),'Equal area challenge starts with fixed reference and blank working space: '+JSON.stringify(eq));
  for(const [x,y] of [[0,0],[ew,0],[ew,eh],[0,eh]])geoDoc.querySelector('[data-gp="'+x+','+y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
  assert(geoDoc.querySelector('[data-ge-reference]').getAttribute('points')===ref,'Drawing cannot change fixed parallelogram');
  const check=geoDoc.querySelector('[data-gd-pupil-check]');assert(!check.disabled,'Rectangle ready for checking');check.click();
  assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Actual pupil drawing passes equal-area rectangle assessment');
  const completed=geoState.capture('geoboard');geoState.restore('geoboard',completed);await tick();
  assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(completed.model.diagram.pts)&&geoDoc.querySelector('[data-ge-reference]').getAttribute('points')===ref,'Restore preserves reference and answer independently');
  {
    const nav=name=>geoDoc.querySelector('[data-challenge-action="'+name+'"]');
    const prior=JSON.parse(JSON.stringify(geoState.capture('geoboard').model));
    assert(!nav('previous').disabled&&nav('next').disabled,'Geoboard history navigation at newest question');
    nav('another').click();await tick();
    const later=JSON.parse(JSON.stringify(geoState.capture('geoboard').model));
    assert(!later.diagram.pts.length,'Another starts a fresh construction');
    nav('previous').click();await tick();
    const restored=geoState.capture('geoboard').model;
    assert(JSON.stringify(restored.diagram)===JSON.stringify(prior.diagram)&&JSON.stringify(restored.challenge.referencePts)===JSON.stringify(prior.challenge.referencePts),'Previous restores original board and given figure');
    assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct')&&!nav('next').disabled,'Previous restores assessed result');
    const history=geoState.capture('geoboard');geoState.restore('geoboard',history);await tick();
    nav('next').click();await tick();
    assert(JSON.stringify(geoState.capture('geoboard').model.challenge.referencePts)===JSON.stringify(later.challenge.referencePts)&&!geoState.capture('geoboard').model.diagram.pts.length,'Next restores later question after saving');
    nav('previous').click();await tick();
    nav('previous').click();await tick();
    const fixed=geoState.capture('geoboard').model;
    assert(fixed.challenge.type==='find-area'&&JSON.stringify(fixed.diagram.pts)===given,'Previous calculation question retains its fixed givens');
    // The earlier launcher tests created three questions before find-area.
    // Walk to the actual start of the recorded history, not a presumed start.
    const fixedIndex=prior.challengeHistory.index-1,entries=prior.challengeHistory.entries;
    assert(fixed.challengeHistory.index===fixedIndex&&fixedIndex>=0,'Calculation question restored at its original history index');
    for(let index=fixedIndex-1;index>=0;index--){
      assert(!nav('previous').disabled,'Earlier question remains reachable: '+index);
      nav('previous').click();await tick();
      const item=geoState.capture('geoboard').model;
      assert(item.challengeHistory.index===index&&item.challenge.type===entries[index].challenge.type&&item.challenge.prompt===entries[index].challenge.prompt&&JSON.stringify(item.diagram)===JSON.stringify(entries[index].diagram),'Earlier question restores its original givens and board: '+index);
    }
    assert(nav('previous').disabled,'Previous is disabled only at the actual oldest question');
    for(let index=1;index<=prior.challengeHistory.index;index++){
      assert(!nav('next').disabled,'Later question remains reachable: '+index);
      nav('next').click();await tick();
      const item=geoState.capture('geoboard').model;
      assert(item.challengeHistory.index===index&&item.challenge.type===entries[index].challenge.type&&item.challenge.prompt===entries[index].challenge.prompt&&JSON.stringify(item.diagram)===JSON.stringify(entries[index].diagram),'Forward history restores original question and board: '+index);
    }
    assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Forward navigation restores correct construction');
  }
  for(const type of ['build-area-perimeter','build-triangle-property','build-quad-three-acute','complete-kite','complete-area-parallelogram','cut-square-halves','cut-triangle-halves','cut-rectangle-triangles','cut-rectangle-squares','cut-concave-rectangles','cut-concave-halves','cut-triangle-quadrilateral','cut-four-four-squares-rectangle','cut-four-two-triangles','cut-four-three-squares','cut-three-four-squares','cut-three-square-quarters','cut-three-triangle-quarters','cut-junction-thirds','cut-junction-squares','cut-junction-mixed','cut-square-quarters','cut-rectangle-four-triangles','cut-triangle-thirds','cut-square-thirds','cut-rectangle-three-squares','cut-rectangle-three-rectangles','symmetry-axis-one','symmetry-axis-all','reflect-vertical','reflect-horizontal','reflect-diagonal','symmetry-complete-half']){
    const sym=type.startsWith('symmetry-')||type.startsWith('reflect-');
    geoDoc.querySelector('[data-ge-challenge-cat="'+(sym?'symmetry':'construct')+'"]').click();
    geoDoc.querySelector('[data-ge-challenge-type="'+type+'"]').click();
    geoDoc.getElementById('ge-generate').click();await tick();
    const model=geoState.capture('geoboard').model,solution=model.challenge.solutionPts;
    assert(!model.diagram.pts.length&&geoDoc.querySelector('[data-gd-pupil-check]').disabled,'Open drawing starts blank: '+type);
    if(type.startsWith('complete-'))assert(geoDoc.querySelector('[data-ge-reference]')?.localName==='polyline','Live given sides remain visible: '+type);
    if(type.startsWith('cut-')||sym)assert(geoDoc.querySelector('[data-ge-reference]')?.localName==='polygon','Live fixed shape remains visible: '+type);
    if(sym)assert(!!geoDoc.querySelector('[data-ge-mirror]')===!type.startsWith('symmetry-axis-'),'Live mirror guide only when provided');
    for(let i=0;i<solution.length;i++){
      const p=solution[i],prior=solution.slice(0,i).findIndex(q=>q.x===p.x&&q.y===p.y);
      if((type==='cut-triangle-thirds'||type.startsWith('cut-three-')||type.startsWith('cut-four-'))&&prior>=0){
        const vertex=geoDoc.querySelector('[data-ge-vertex="'+prior+'"]'),w=geoDoc.defaultView;
        for(const event of ['pointerdown','pointerup'])vertex.dispatchEvent(new w.PointerEvent(event,{bubbles:true,cancelable:true,pointerId:127,pointerType:'touch',button:0}));
      }else geoDoc.querySelector('[data-gp="'+p.x+','+p.y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
    }
    if(type.startsWith('cut-')){
      const count=solution.length,last=solution[count-1];
      assert(geoState.capture('geoboard').model.diagram.pts.length===count,'Cut has the correct number of endpoints: '+type);
      if(count>=4)assert((geoDoc.querySelector('[data-ge-poly]').getAttribute('d').match(/M/g)||[]).length===count/2,'Live cuts are disconnected path segments');
      const other={x:(last.x+1)%model.diagram.gridSize,y:last.y};
      if(!solution.some(p=>p.x===other.x&&p.y===other.y)){
        geoDoc.querySelector('[data-gp="'+other.x+','+other.y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
        assert(geoState.capture('geoboard').model.diagram.pts.length===count,'Extra tap replaces final endpoint instead of creating polygon');
        geoDoc.querySelector('[data-ge-undo-stage]').click();
        assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(solution),'Undo restores cut');
      }
    }
    if(type==='symmetry-axis-all')assert((geoDoc.querySelector('[data-ge-poly]').getAttribute('d').match(/M/g)||[]).length===model.challenge.axisCount,'All pupil axes drawn as independent paths');
    if(sym)assert(!geoDoc.querySelector('[data-ge-label]'),'No unnecessary labels over symmetry drawings');
    geoDoc.querySelector('[data-gd-pupil-check]').click();
    assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Actual peg drawing accepted: '+type);
    const saved=geoState.capture('geoboard');geoState.restore('geoboard',saved);await tick();
    assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(saved.model.diagram.pts),'Open drawing survives restore: '+type);
    if(type==='symmetry-axis-all'){
      const p=solution[0];geoDoc.querySelector('[data-gp="'+p.x+','+p.y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
      const del=geoDoc.querySelector('[data-ge-delete]');assert(del.textContent==='Delete line','Axis removal labelled correctly');del.click();
      assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(solution.slice(2)),'Removing axis preserves other lines');
      geoDoc.querySelector('[data-ge-undo-stage]').click();assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(solution),'Undo restores axes');
    }
    if(type.startsWith('cut-')&&solution.length>=4){
      const p=solution[0];
      geoDoc.querySelector('[data-gp="'+p.x+','+p.y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
      const del=geoDoc.querySelector('[data-ge-delete]');
      assert(del.textContent==='Delete cut','Removal explains whole-cut behaviour');
      del.click();
      assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(solution.slice(2)),'Removing a cut preserves the other segment');
      assert(geoDoc.querySelector('[data-gd-pupil-check]').disabled,'Incomplete multi-cut drawing cannot be submitted');
      geoDoc.querySelector('[data-ge-undo-stage]').click();
      assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(solution),'Undo restores both separate cuts');
    }
  }
  geoDoc.querySelector('[data-ge-challenge-cat="symmetry"]').click();geoDoc.querySelector('[data-ge-challenge-type="symmetry-axis-judge"]').click();
  geoDoc.getElementById('ge-generate').click();await tick();
  const judgment=geoState.capture('geoboard').model.challenge,choices=[...geoDoc.querySelectorAll('[data-gd-pupil-choice]')];
  assert(choices.length===2&&geoDoc.querySelector('[data-ge-mirror]'),'Proposed-axis question offers two choices and a fixed guide');
  choices.find(b=>b.textContent.trim()===judgment.expectedChoice).click();geoDoc.querySelector('[data-gd-pupil-check]').click();
  assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct proposed-axis choice accepted');
  for(const type of ['symmetry-shade-vertical','symmetry-shade-horizontal','symmetry-shade-diagonal','symmetry-shade-partial']){
    geoDoc.querySelector('[data-ge-challenge-cat="symmetry"]').click();geoDoc.querySelector('[data-ge-challenge-type="'+type+'"]').click();
    geoDoc.getElementById('ge-generate').click();await tick();
    const model=geoState.capture('geoboard').model,c=model.challenge,side=model.diagram.gridSize-1;
    const cell=p=>geoDoc.querySelector('[data-ge-cell="'+p.x+','+p.y+'"]');
    const tap=p=>cell(p).dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
    assert(geoDoc.querySelectorAll('[data-ge-cell]').length===side*side&&!geoDoc.querySelector('[data-gp]')&&geoDoc.querySelector('[data-ge-mirror]'),'Live shading mode uses cells and fixed mirror guide');
    assert(!model.diagram.pts.length&&geoDoc.querySelector('[data-gd-pupil-check]').disabled,'Shading starts with no pupil response');
    tap(c.referenceCells[0]);assert(!geoState.capture('geoboard').model.diagram.pts.length,'Given shaded cells cannot be toggled');
    const p=c.solutionPts[0];tap(p);assert(cell(p).getAttribute('aria-pressed')==='true','Tap shades a square');
    tap(p);assert(cell(p).getAttribute('aria-pressed')==='false','Second tap removes shading');
    geoDoc.querySelector('[data-ge-undo-stage]').click();assert(cell(p).getAttribute('aria-pressed')==='true','Undo restores shaded cell');
    geoDoc.querySelector('[data-ge-redo-stage]').click();assert(cell(p).getAttribute('aria-pressed')==='false','Redo removes it again');
    cell(p).dispatchEvent(new geoDoc.defaultView.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    assert(cell(p).getAttribute('aria-pressed')==='true','Keyboard also toggles square');
    for(const q of c.solutionPts.slice(1))tap(q);
    geoDoc.querySelector('[data-gd-pupil-check]').click();assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Exact reflected shading accepted online');
    const saved=geoState.capture('geoboard');geoState.restore('geoboard',saved);await tick();
    assert(c.solutionPts.every(p=>cell(p).getAttribute('aria-pressed')==='true')&&geoDoc.querySelectorAll('[data-ge-given-cell]').length===c.referenceCells.length,'Given and pupil shading restored independently');
    const extra=Array.from({length:side*side},(_,i)=>({x:i%side,y:Math.floor(i/side)})).find(p=>!c.referenceCells.concat(c.solutionPts).some(q=>p.x===q.x&&p.y===q.y));
    if(extra){tap(extra);geoDoc.querySelector('[data-gd-pupil-check]').click();assert(!geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Extra unmatched shading rejected');}
  }
  for(const type of ['symmetry-identify','symmetry-identify-one','symmetry-identify-none','symmetry-axis-select','property-parallel-one','property-parallel-two','property-right-angle','property-equal-sides','property-diagonal-equal','property-diagonal-perpendicular','property-diagonal-bisect','property-triangle-acute','property-triangle-right','property-triangle-obtuse','property-triangle-isosceles','property-triangle-scalene','property-polygon-four','property-polygon-five','property-polygon-six','property-polygon-concave','property-metric-area','property-metric-perimeter','property-metric-both','property-metric-area-not-perimeter','property-metric-perimeter-not-area','property-statements-triangle','property-statements-quadrilateral','property-statements-metric','property-counterexample-parallel','property-counterexample-equal-diagonal','property-counterexample-perpendicular']){
    geoDoc.querySelector('[data-ge-challenge-cat="'+(type.startsWith('property-')?'properties':'symmetry')+'"]').click();geoDoc.querySelector('[data-ge-challenge-type="'+type+'"]').click();
    geoDoc.getElementById('ge-generate').click();await tick();
    const model=geoState.capture('geoboard').model,c=model.challenge;
    const option=p=>geoDoc.querySelector('[data-ge-option="'+(p.y*3+p.x)+'"]');
    const tap=p=>option(p).dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
    assert(geoDoc.querySelectorAll('[data-ge-option][role="checkbox"]').length===6&&!geoDoc.querySelector('[data-gp]')&&!geoDoc.querySelector('[data-ge-option-count]')&&!geoDoc.querySelector('[data-ge-option-property]'),'Live task offers six unmarked selectable diagrams without answer hints');
    assert(!model.diagram.pts.length&&geoDoc.querySelector('[data-gd-pupil-check]').disabled,'Selection starts unanswered');
    const p=c.solutionPts[0];tap(p);assert(option(p).getAttribute('aria-checked')==='true','Click selects whole diagram');
    tap(p);assert(option(p).getAttribute('aria-checked')==='false','Second click removes selection');
    geoDoc.querySelector('[data-ge-undo-stage]').click();assert(option(p).getAttribute('aria-checked')==='true','Undo restores selection');
    geoDoc.querySelector('[data-ge-redo-stage]').click();assert(option(p).getAttribute('aria-checked')==='false','Redo removes selection');
    option(p).dispatchEvent(new geoDoc.defaultView.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    assert(option(p).getAttribute('aria-checked')==='true','Keyboard selects diagram');
    for(const q of c.solutionPts.slice(1))tap(q);
    geoDoc.querySelector('[data-gd-pupil-check]').click();assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct selection accepted online');
    const saved=geoState.capture('geoboard');geoState.restore('geoboard',saved);await tick();
    assert(c.solutionPts.every(p=>option(p).getAttribute('aria-checked')==='true'),'Selections survive reopening');
    const wrong=Array.from({length:6},(_,i)=>({x:i%3,y:Math.floor(i/3)})).find(p=>!c.solutionPts.some(q=>p.x===q.x&&p.y===q.y));
    tap(wrong);geoDoc.querySelector('[data-gd-pupil-check]').click();assert(!geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'One extra distractor rejected');
    tap(wrong);tap(p);geoDoc.querySelector('[data-gd-pupil-check]').click();assert(!geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'One missing correct choice rejected');
  }
  for(const type of ['translate-draw','rotate-quarter','rotate-half','transform-two-step']){
    geoDoc.querySelector('[data-ge-challenge-cat="transform"]').click();geoDoc.querySelector('[data-ge-challenge-type="'+type+'"]').click();
    geoDoc.getElementById('ge-generate').click();await tick();
    const model=geoState.capture('geoboard').model,c=model.challenge;
    assert(geoDoc.querySelector('[data-ge-reference]')&&!!geoDoc.querySelector('[data-ge-centre]')===!!c.centre&&!model.diagram.pts.length,'Transformation starts with fixed original and no pupil drawing');
    assert(geoDoc.querySelector('[data-gd-pupil-check]').disabled,'Incomplete transformation not ready');
    for(const p of c.solutionPts)geoDoc.querySelector('[data-gp="'+p.x+','+p.y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
    assert(!geoDoc.querySelector('[data-ge-label]'),'No automatic labels obscure transformed outline');
    geoDoc.querySelector('[data-gd-pupil-check]').click();assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct transformed drawing accepted');
    const saved=geoState.capture('geoboard');geoState.restore('geoboard',saved);await tick();
    assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(c.solutionPts),'Transformed drawing restored exactly');
  }
  geoDoc.querySelector('[data-ge-challenge-cat="transform"]').click();geoDoc.querySelector('[data-ge-challenge-type="translate-describe"]').click();
  geoDoc.getElementById('ge-generate').click();await tick();
  const movement=geoState.capture('geoboard').model.challenge,moveChoices=[...geoDoc.querySelectorAll('[data-gd-pupil-choice]')];
  assert(moveChoices.length===4&&geoDoc.querySelector('[data-ge-target]'),'Translation description has two outlines and four choices');
  moveChoices.find(b=>b.textContent.trim()===movement.expectedChoice).click();geoDoc.querySelector('[data-gd-pupil-check]').click();
  assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct translation description accepted');
  for(const type of ['translate-inverse','rotate-inverse','rotate-centre-quarter','rotate-centre-half','rotate-describe','transform-identify','reflect-then-translate']){
    geoDoc.querySelector('[data-ge-challenge-cat="transform"]').click();geoDoc.querySelector('[data-ge-challenge-type="'+type+'"]').click();
    geoDoc.getElementById('ge-generate').click();await tick();
    const model=geoState.capture('geoboard').model,c=model.challenge;
    const tap=p=>geoDoc.querySelector('[data-gp="'+p.x+','+p.y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
    assert(geoDoc.querySelector('[data-ge-reference]')&&!model.diagram.pts.length,'New reasoning task starts unanswered');
    if(type.startsWith('rotate-centre')){
      assert(!geoDoc.querySelector('[data-ge-centre]')&&geoDoc.querySelector('[data-ge-target]'),'Centre is initially missing');
      const p=c.solutionPts[0],wrong={x:(p.x+1)%model.diagram.gridSize,y:p.y};
      tap(wrong);assert(geoDoc.querySelector('[data-ge-centre]'),'Single selected peg is marked with cross');
      geoDoc.querySelector('[data-gd-pupil-check]').click();assert(!geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Wrong centre rejected');
      tap(p);assert(geoState.capture('geoboard').model.diagram.pts.length===1,'Second tap replaces rather than adds another centre');
      geoDoc.querySelector('[data-ge-undo-stage]').click();assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify([wrong]),'Undo restores previous centre');
      geoDoc.querySelector('[data-ge-redo-stage]').click();
    }else if(c.choices){
      const choices=[...geoDoc.querySelectorAll('[data-gd-pupil-choice]')];
      assert(choices.length===3&&geoDoc.querySelector('[data-ge-target]'),'Identification presents two fixed shapes and three choices');
      choices.find(b=>b.textContent.trim()===c.expectedChoice).click();
    }else{
      for(const p of c.solutionPts)tap(p);
      if(type==='reflect-then-translate')assert(geoDoc.querySelector('[data-ge-mirror]'),'Composite retains fixed mirror');
    }
    geoDoc.querySelector('[data-gd-pupil-check]').click();assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct reasoning task accepted: '+type);
    const saved=geoState.capture('geoboard');geoState.restore('geoboard',saved);await tick();
    assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(saved.model.diagram.pts),'Reasoning drawing saved and restored');
  }
  for(const type of ['enlarge-draw','reduce-draw','similarity-classify','similarity-scale-factor','similarity-missing-length','similarity-perimeter','similarity-area']){
    geoDoc.querySelector('[data-ge-challenge-cat="similarity"]').click();geoDoc.querySelector('[data-ge-challenge-type="'+type+'"]').click();
    geoDoc.getElementById('ge-generate').click();await tick();
    const model=geoState.capture('geoboard').model,c=model.challenge;
    assert(geoDoc.querySelector('[data-ge-reference]')&&!model.diagram.pts.length,'Similarity question begins unanswered');
    if(c.solutionPts){
      assert(geoDoc.querySelector('[data-ge-centre]')&&!geoDoc.querySelector('[data-ge-target]'),'Scale drawing centre shown without answer');
      for(const p of c.solutionPts)geoDoc.querySelector('[data-gp="'+p.x+','+p.y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
      assert(!geoDoc.querySelector('[data-ge-label]'),'No auto labels on scale construction');
    }else{
      const choices=[...geoDoc.querySelectorAll('[data-gd-pupil-choice]')];
      assert(choices.length===c.choices.length&&geoDoc.querySelector('[data-ge-target]'),'Similarity reasoning shows both shapes and answer choices');
      choices.find(b=>b.textContent.trim()===c.expectedChoice).click();
    }
    geoDoc.querySelector('[data-gd-pupil-check]').click();assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct similarity response accepted: '+type);
    const saved=geoState.capture('geoboard');geoState.restore('geoboard',saved);await tick();
    assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(saved.model.diagram.pts),'Scale response survives restore');
  }
  for(const type of ['enlarge-fractional','enlarge-negative','enlarge-centre','similarity-factor-from-area','similarity-original-area','similarity-original-perimeter']){
    geoDoc.querySelector('[data-ge-challenge-cat="similarity"]').click();geoDoc.querySelector('[data-ge-challenge-type="'+type+'"]').click();
    geoDoc.getElementById('ge-generate').click();await tick();
    const model=geoState.capture('geoboard').model,c=model.challenge;
    const tap=p=>geoDoc.querySelector('[data-gp="'+p.x+','+p.y+'"]').dispatchEvent(new geoDoc.defaultView.MouseEvent('click',{bubbles:true}));
    assert(geoDoc.querySelector('[data-ge-reference]')&&!model.diagram.pts.length,'Advanced similarity starts unanswered');
    if(type==='enlarge-centre'){
      assert(!geoDoc.querySelector('[data-ge-centre]')&&geoDoc.querySelector('[data-ge-target]'),'Missing enlargement centre is hidden');
      const p=c.solutionPts[0],wrong={x:(p.x+1)%model.diagram.gridSize,y:p.y};
      tap(wrong);geoDoc.querySelector('[data-gd-pupil-check]').click();
      assert(!geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Incorrect enlargement centre rejected');
      tap(p);assert(geoState.capture('geoboard').model.diagram.pts.length===1,'Centre replacement uses one peg');
      geoDoc.querySelector('[data-ge-undo-stage]').click();assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify([wrong]),'Undo restores previous centre');
      geoDoc.querySelector('[data-ge-redo-stage]').click();
    }else if(c.solutionPts){for(const p of c.solutionPts)tap(p)}
    else{
      const choices=[...geoDoc.querySelectorAll('[data-gd-pupil-choice]')];
      assert(choices.length===4&&geoDoc.querySelector('[data-ge-target]'),'Inverse reasoning shows both shapes and choices');
      choices.find(b=>b.textContent.trim()===c.expectedChoice).click();
    }
    geoDoc.querySelector('[data-gd-pupil-check]').click();assert(geoDoc.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct advanced similarity accepted: '+type);
    const saved=geoState.capture('geoboard');geoState.restore('geoboard',saved);await tick();
    assert(JSON.stringify(geoState.capture('geoboard').model.diagram.pts)===JSON.stringify(saved.model.diagram.pts),'Advanced similarity response survives reopening');
  }
  api.remove(qaGeo.record.id);
  assert(api.objects().length===0,'Saved-board fixture starts with an empty board at every viewport width');
  const saveAb=await addForSave('abacus');
  saveAb.doc.querySelector('[data-ab-bead="4:unit:0"]').click();
  const saveNl=await addForSave('number-line');
  const saved=api.capture();
  assert(saved.objects.length===2,'Mixed board captures both objects');
  document.getElementById('gd-board-saved').click();
  assert(document.getElementById('gd-board-library').open,'Saved boards library opens');
  const library=document.getElementById('gd-board-library');
  const saveButton=document.getElementById('gd-board-save-current');
  assert(getComputedStyle(library.querySelector('.gd-board-library-body')).overflowY==='auto'&&library.querySelector('.gd-board-library-head').contains(library.querySelector('[data-board-library-close]')),'Saved boards use independent body scrolling and accessible header');
  document.getElementById('gd-board-save-name').value='';saveButton.click();assert(document.activeElement===document.getElementById('gd-board-save-name')&&library.querySelector('[role="status"]').textContent.includes('Enter a name'),'Empty board name is explained and focused');
  api.select(saveNl.record.id);
  const modalDelete=new KeyboardEvent('keydown',{key:'Delete',bubbles:true,cancelable:true});
  saveButton.dispatchEvent(modalDelete);
  assert(api.objects().length===2&&!modalDelete.defaultPrevented,'Delete in the saved-board dialog cannot delete a board object');
  const modalBackspace=new KeyboardEvent('keydown',{key:'Backspace',bubbles:true,cancelable:true});
  saveButton.dispatchEvent(modalBackspace);
  assert(api.objects().length===2&&!modalBackspace.defaultPrevented,'Backspace in the saved-board dialog cannot delete a board object');
  const modalEscape=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true});
  saveButton.dispatchEvent(modalEscape);
  assert(!modalEscape.defaultPrevented,'Escape remains available for native modal dismissal');
  document.getElementById('gd-board-save-name').value='QA lesson';
  document.getElementById('gd-board-save-current').click();
  const stored=JSON.parse(localStorage.getItem('tt99-whiteboard-lessons-v1'));
  assert(stored.some(e=>e.name==='QA lesson'&&e.board.objects.length===2),'Library writes a named editable board');
  assert(library.querySelector('[aria-label="Open saved board QA lesson"]')&&library.querySelector('[aria-label="Delete saved board QA lesson"]'),'Saved board actions identify their target');
  document.querySelector('[data-board-library-close]').click();
  await api.restore(saved);await tick(80);
  const restored=api.capture();
  assert(restored.objects.length===2,'Mixed lesson opens with both objects');
  const restoredAb=restored.objects.find(o=>o.toolId==='abacus'),savedAb=saved.objects.find(o=>o.toolId==='abacus');
  assert(JSON.stringify(restoredAb.state.model.counts)===JSON.stringify(savedAb.state.model.counts),'Abacus bead positions survive save and restore');
  assert(restoredAb.x===savedAb.x&&restoredAb.y===savedAb.y&&restoredAb.scale===savedAb.scale,'Object position and scale survive save and restore');
  const broken=JSON.parse(JSON.stringify(saved));broken.objects[0].state.model.counts=null;
  let failed=false;try{await api.restore(broken)}catch(_){failed=true}
  assert(failed&&api.objects().length===2,'Failed restore keeps original lesson intact');
  const saveBalance=await addForSave('balance');
  const mobileApi=saveBalance.doc.defaultView.TT99Goodies.lessonState;
  const mobileSnapshot=mobileApi.capture('balance');
  // Restore an actual recursive model containing a branch and a blank box.
  mobileSnapshot.model.diagram.left=[{id:1,value:8,hidden:false},{id:2,value:0,hidden:false}];
  mobileSnapshot.model.topology={roots:{left:[{kind:'branch',id:'b1',left:[{kind:'tile',id:'1'}],right:[{kind:'tile',id:'2'}]}],right:[{kind:'tile',id:'3'}]},blankIds:['2'],nextBranch:2};
  mobileApi.restore('balance',mobileSnapshot);await tick(100);
  assert(saveBalance.doc.querySelectorAll('.nmb-branch').length===1,'Saved mobile restores its hanging branch');
  assert(saveBalance.doc.querySelector('[data-ba-token="2"]').classList.contains('is-blank-box'),'Saved mobile restores the blank number box');
  const mixedMobile=api.capture();
  await api.restore(mixedMobile);await tick(100);
  const reopened=api.capture();
  assert(reopened.objects.length===3,'Mixed board including Number Mobile Balance opens');
  assert(JSON.stringify(reopened.objects.find(o=>o.toolId==='balance').state.model.topology)===JSON.stringify(mobileSnapshot.model.topology),'Number Mobile topology round-trips through board library');
  const mobileRecord=api.objects().find(o=>o.toolId==='balance');
  const mobileDoc=document.querySelector('[data-board-object="'+mobileRecord.id+'"] iframe').contentDocument;
  mobileDoc.querySelector('[data-ba-workflow="challenge"]').click();
  mobileDoc.getElementById('ba-generate').click();await tick(100);
  const answerTile=mobileDoc.querySelector('.nmb-v8-answer-box');
  assert(answerTile,'Missing-number challenge provides an answer box');
  answerTile.click();await tick();
  mobileDoc.querySelector('[data-nmb-v8-key="1"]').click();
  const activeMobile=api.capture(),activeModel=activeMobile.objects.find(o=>o.toolId==='balance').state.model;
  assert(activeModel.session.pupil.answers.some(row=>row[1].buffer==='1'),'Partial pupil answer captured');
  document.getElementById('gd-board-saved').click();
  document.getElementById('gd-board-save-name').value='Active mobile lesson';
  document.getElementById('gd-board-save-current').click();
  assert(JSON.parse(localStorage.getItem('tt99-whiteboard-lessons-v1')).some(e=>e.name==='Active mobile lesson'),'Active generated mobile challenge can be saved');
  document.querySelector('[data-board-library-close]').click();
  await api.restore(activeMobile);await tick(150);
  const current=api.objects().find(o=>o.toolId==='balance');
  const currentDoc=document.querySelector('[data-board-object="'+current.id+'"] iframe').contentDocument;
  const activeRestored=api.capture().objects.find(o=>o.toolId==='balance').state.model;
  assert(activeRestored.session.engine.challenge.answer===activeModel.session.engine.challenge.answer,'Saved challenge keeps exactly the same answer');
  assert(JSON.stringify(activeRestored.session.pupil.answers)===JSON.stringify(activeModel.session.pupil.answers),'Partial answers survive a complete whiteboard round trip');
  assert(currentDoc.querySelector('.nmb-v8-answer-box strong').textContent==='1','Restored answer appears inside its number box');
  currentDoc.querySelector('[data-nmb-v7-exit]').click();
  for(let i=0;i<60&&currentDoc.querySelector('.gd-challenge-banner');i++)await tick(40);
  const returnedMobile=currentDoc.defaultView.TT99Goodies.lessonState.capture('balance');
  assert(JSON.stringify(returnedMobile.model.topology)===JSON.stringify(mobileSnapshot.model.topology),'Exiting a restored challenge recovers the original teaching topology and blank boxes');
  api.remove(current.id);
  localStorage.removeItem('tt99-whiteboard-lessons-v1');
  result('pass','board','Mixed whiteboard objects are frameless, scalable, contextual, all palette tools mount and editable lessons restore','tools='+tools.length+'; geometry viewport audit='+geometryViewportSummary);
}
window.addEventListener('load',()=>setTimeout(()=>run().catch(err=>result('fail','board',err&&err.message?err.message:String(err),err&&err.stack?err.stack:'')),180));
})();`;

  const embedScript=`(function(){
${common}
async function run(){
  assert(document.documentElement.classList.contains('gd-embed-page'),'Embedded manipulative mode is active');
  assert(getComputedStyle(document.getElementById('gd-qa-theme-header')).display==='none','Embedded manipulative hides the site masthead');
  assert(getComputedStyle(document.getElementById('gd-qa-theme-footer')).display==='none','Embedded manipulative hides the site footer');
  assert(!window.TT99Goodies.compositionBoard,'Embedded object does not recursively mount the mixed board');
  const shell=document.querySelector('.gd-shell'),stage=document.getElementById('gd-stage'),controls=document.getElementById('gd-controls');
  assert(shell&&stage&&controls,'Embedded manipulative keeps its live stage and controls');
  assert(visible(stage),'Embedded manipulative stage is visible');
  assert(getComputedStyle(controls).display==='none','Embedded controls are hidden until contextual Settings is requested');
  window.postMessage({type:'tt99-board-settings',open:true},location.origin);
  await tick();
  assert(shell.classList.contains('gd-embed-controls-open'),'Parent Settings message opens the compact contextual controls');
  assert(visible(controls),'Contextual controls become visible');
  const workflowButtons=[...controls.querySelectorAll('[role="tablist"] button')];
  const blockedButtons=workflowButtons.filter(button=>/^(challenge|export|present|task)(\b|\s|$)/i.test((button.textContent||'').trim()));
  blockedButtons.forEach(button=>assert(getComputedStyle(button).display==='none','Embedded Settings hides '+button.textContent.trim()));
  const usefulButtons=workflowButtons.filter(button=>/^(explore|setup|build|objects)$/i.test((button.textContent||'').trim()));
  usefulButtons.forEach(button=>assert(getComputedStyle(button).display!=='none','Embedded Settings keeps useful '+button.textContent.trim()+' access'));
  const presentButton=controls.querySelector('#nl-fullscreen,.nl-present-btn');
  if(presentButton)assert(getComputedStyle(presentButton).display==='none','Embedded Settings hides Present');
  assert(getComputedStyle(document.body).backgroundColor==='rgba(0, 0, 0, 0)','Embedded page body is transparent');
  assert(getComputedStyle(stage).backgroundColor==='rgba(0, 0, 0, 0)','Embedded stage is transparent');
  assert(getComputedStyle(stage).overflow==='hidden','Embedded stage does not show an internal page scrollbar');
  const cr=controls.getBoundingClientRect();
  assert(cr.width<=305,'Contextual settings panel stays narrow');
  [...controls.querySelectorAll('.gd-btn,.gd-input:not([type="range"]),.gd-select')].filter(visible).forEach(el=>{
    const r=el.getBoundingClientRect(),s=getComputedStyle(el);
    assert(r.height<=40,'Embedded control stays visually compact: '+(el.id||el.textContent.trim()));
    assert(parseFloat(s.borderTopWidth)<=1,'Embedded control avoids thick borders');
  });
  window.postMessage({type:'tt99-board-settings',open:false},location.origin);
  await tick();
  assert(getComputedStyle(controls).display==='none','Contextual settings close back to a clean object');
  result('pass','embed','Embedded manipulative controls stay compact and contextual');
}
window.addEventListener('load',()=>setTimeout(()=>run().catch(err=>result('fail','embed',err&&err.message?err.message:String(err),err&&err.stack?err.stack:'')),180));
})();`;

  // Parse the generated inline scripts before launching the browser.
  new Function(boardScript);new Function(embedScript);
  fs.writeFileSync(BOARD,shell('/goodies/?board=1',boardScript));
  fs.writeFileSync(EMBED,shell('/goodies/?embed=1#fraction-wall',embedScript));
  fs.writeFileSync(HOST,embedHost());
  console.log(BOARD+'\n'+EMBED+'\n'+HOST);
  process.exit(0);
}

if(mode==='check'){
  const file=process.argv[3];
  if(!file)throw new Error('Usage: node goodies-composition-browser-qa.js check <dumped-html>');
  const html=fs.readFileSync(file,'utf8');
  const match=html.match(/<div id="gd-composition-qa-result"[^>]*data-status="([^"]+)"[^>]*data-kind="([^"]*)"[^>]*data-message="([^"]*)"[^>]*data-detail="([^"]*)"/);
  const status=match?match[1]:'missing',kind=match?match[2]:'',message=match?match[3]:'Result element missing',detail=match?match[4]:'';
  const report={status,kind,message,detail,checkedAt:new Date().toISOString()};
  fs.writeFileSync(REPORT,JSON.stringify(report,null,2));
  if(status!=='pass')throw new Error('Goodies composition QA failed: '+(message||status)+'\n'+detail);
  console.log(message);
  if(detail.includes('geometry viewport audit='))console.log(detail.replace(/&quot;/g,'"'));
  process.exit(0);
}

throw new Error('Use prepare or check mode.');

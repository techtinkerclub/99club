'use strict';

const fs=require('fs');

const mode=process.argv[2];
const HARNESS='99club-goodies-browser-qa.html';

if(mode==='prepare'){
  const html=`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/assets/99club/goodies.css">
<link rel="stylesheet" href="/assets/99club/goodies-abacus.css">
</head>
<body>
<div id="tt99-goodies-root">
  <div id="gd-controls"></div>
  <div id="gd-stage"></div>
  <div id="gd-qa-result" data-status="pending">pending</div>
</div>
<script src="/assets/99club/goodies-core.js"></script>
<script src="/assets/99club/goodies-interaction.js"></script>
<script src="/assets/99club/goodies-challenge.js"></script>
<script src="/assets/99club/goodies-export.js"></script>
<script src="/assets/99club/goodies-publishing.js"></script>
<script src="/assets/99club/goodies-tools-a.js"></script>
<script src="/assets/99club/goodies-abacus.js"></script>
<script src="/assets/99club/goodies-number-line-v6.js"></script>
<script src="/assets/99club/goodies-tools-b.js"></script>
<script src="/assets/99club/goodies-angles.js"></script>
<script>
(function(){
  function assert(value,message){if(!value)throw new Error(message)}
  function numberText(selector){
    const el=document.querySelector(selector);
    return Number(String(el&&el.textContent||'').replace(/,/g,''));
  }
  function pointer(el,type,x,y,id){
    el.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:id||1,button:0,clientX:x,clientY:y}));
  }
  function result(status,message){
    const el=document.getElementById('gd-qa-result');
    el.dataset.status=status;
    el.dataset.message=message||'';
    el.textContent=status+': '+(message||'');
  }
  function testNumberLineChallenges(){
    assert(window.TT99Goodies&&TT99Goodies.numberLine,'Number Line is registered');
    assert(TT99Goodies.challengeKit&&TT99Goodies.challengeKit.editorHtml,'Shared challenge framework is registered');

    TT99Goodies.numberLine();
    assert(document.querySelectorAll('[data-nl-workflow]').length===4,'Number Line exposes four teacher workflow tabs');
    assert(document.querySelector('[data-nl-panel="setup"]'),'Number Line opens on Setup');

    document.getElementById('nl-add-line').click();
    assert(document.querySelector('[data-nl-active-line-top]').value==='l2','New comparison line becomes active');
    const ownScale=document.querySelector('[data-nl-scale-mode="own"]');
    assert(ownScale&&!ownScale.disabled,'Extra line can switch to its own scale');
    ownScale.click();
    const setInput=(id,value)=>{const el=document.getElementById(id);assert(el,'Expected scale input '+id);el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}))};
    setInput('nl-line-max',200);
    setInput('nl-line-min',100);
    setInput('nl-line-step',10);
    setInput('nl-line-label-every',2);
    document.querySelector('[data-nl-workflow="objects"]').click();
    document.getElementById('nl-add-marker').click();
    const ownMarker=document.querySelector('[data-line-id="l2"][data-marker-hit]');
    assert(ownMarker,'Independent line accepts its own marker');
    const ownValue=document.querySelector('[data-marker-value]');
    assert(ownValue&&Number(ownValue.value)===150,'New marker uses the midpoint of the independent 100–200 scale');
    assert(Number(ownValue.step)===10,'Marker editing uses the independent line tick step');
    const ownCx=Number(ownMarker.querySelector('circle').getAttribute('cx'));
    const ownAxis=document.querySelector('.nl-baseline[data-line-id="l2"]');
    const ownMid=(Number(ownAxis.getAttribute('x1'))+Number(ownAxis.getAttribute('x2')))/2;
    assert(Math.abs(ownCx-ownMid)<3,'Independent-scale midpoint renders at the centre of its own line');
    const ownText=document.getElementById('nl-svg').textContent;
    assert(ownText.includes('100')&&ownText.includes('200'),'Independent line renders its own endpoint labels');
    assert(ownText.includes('-10')&&ownText.includes('20'),'Main line keeps its original scale');

    document.querySelector('[data-nl-workflow="setup"]').click();
    document.querySelector('[data-nl-scale-mode="shared"]').click();
    document.querySelector('[data-nl-workflow="objects"]').click();
    const sharedValue=document.querySelector('[data-marker-value]');
    assert(sharedValue&&Number(sharedValue.value)<=20,'Returning to aligned scale clamps the marker to the main scale');

    TT99Goodies.numberLine();
    const zoomKind=document.getElementById('nl-new-line-mode');
    assert(zoomKind&&[...zoomKind.options].some(o=>o.value==='zoom')&&[...zoomKind.options].some(o=>o.value==='linked'),'Add teaching line exposes Zoomed interval and Double number line');
    zoomKind.value='zoom';
    document.getElementById('nl-add-line').click();
    assert(document.querySelector('[data-nl-line-mode="zoom"]'),'Zoom line renders as a distinct teaching-line mode');
    assert(document.querySelector('.nl-zoom-link'),'Zoom line visually connects its source interval to the enlarged line');
    assert(Number(document.getElementById('nl-line-min').value)===3&&Number(document.getElementById('nl-line-max').value)===8,'Zoom defaults to the two main-line markers when available');
    const followZoom=document.getElementById('nl-zoom-follow');
    assert(followZoom&&followZoom.checked,'Marker-based zoom follows the first two main markers by default');
    followZoom.checked=false;
    followZoom.dispatchEvent(new Event('change',{bubbles:true}));
    setInput('nl-line-min',4);
    setInput('nl-line-max',6);
    document.getElementById('nl-fit-zoom-markers').click();
    assert(Number(document.getElementById('nl-line-min').value)===3&&Number(document.getElementById('nl-line-max').value)===8,'Use current marker interval restores the teaching interval quickly');
    document.getElementById('nl-zoom-follow').checked=true;
    document.getElementById('nl-zoom-follow').dispatchEvent(new Event('change',{bubbles:true}));
    const zoomLineSelect=document.querySelector('[data-nl-active-line-top]');
    zoomLineSelect.value='l1';zoomLineSelect.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('[data-nl-workflow="objects"]').click();
    const mainA=document.querySelector('[data-marker-value="m1"]');
    mainA.value='4';mainA.dispatchEvent(new Event('input',{bubbles:true}));
    document.querySelector('[data-nl-workflow="setup"]').click();
    assert(!document.getElementById('nl-delete-line'),'The main reference line cannot be removed while dependent teaching lines exist');
    const backToZoom=document.querySelector('[data-nl-active-line-top]');
    backToZoom.value='l2';backToZoom.dispatchEvent(new Event('change',{bubbles:true}));
    assert(Number(document.getElementById('nl-line-min').value)===4&&Number(document.getElementById('nl-line-max').value)===8,'Moving a followed main marker updates the zoom interval live');

    TT99Goodies.numberLine();
    document.querySelector('[data-nl-preset="0-20"]').click();
    const linkedKind=document.getElementById('nl-new-line-mode');
    linkedKind.value='linked';
    document.getElementById('nl-add-line').click();
    assert(document.querySelector('[data-nl-line-mode="linked"]'),'Double number line renders as a linked teaching-line mode');
    assert(document.querySelectorAll('.nl-linked-guide').length===3,'Double number line shows restrained correspondence guides');
    setInput('nl-line-max',100);
    setInput('nl-line-step',10);
    assert(document.querySelector('.nl-linked-badge')?.textContent.includes('×5'),'Zero-based linked scales show the proportional factor when it is meaningful');
    document.querySelector('[data-nl-workflow="objects"]').click();
    const pairButton=document.getElementById('nl-add-correspondence');
    assert(pairButton,'Double number line exposes a direct corresponding-pair action');
    pairButton.click();
    let pairNodes=[...document.querySelectorAll('.nl-svg-marker[data-position-group="p1"]')];
    assert(pairNodes.length===2,'Corresponding pair adds one live marker to each line');
    assert(document.querySelector('.nl-linked-pair-guide[data-position-group="p1"]'),'Corresponding pair gets a restrained visual guide');
    let linkedValue=document.querySelector('[data-marker-value]');
    assert(linkedValue&&Number(linkedValue.value)===50&&Number(linkedValue.step)===10,'Corresponding marker uses the linked scale and tick step');
    linkedValue.value='80';linkedValue.dispatchEvent(new Event('input',{bubbles:true}));
    pairNodes=[...document.querySelectorAll('.nl-svg-marker[data-position-group="p1"]')];
    const mainPair=pairNodes.find(n=>n.getAttribute('data-line-id')==='l1'),linkedPair=pairNodes.find(n=>n.getAttribute('data-line-id')==='l2');
    assert(mainPair&&linkedPair&&mainPair.querySelector('circle').getAttribute('cx')===linkedPair.querySelector('circle').getAttribute('cx'),'Dragging/editing either corresponding marker keeps the pair proportionally aligned');
    assert(mainPair.textContent.includes('16')&&linkedPair.textContent.includes('80'),'A 0–20 to 0–100 pair maps 16 to 80');
    const pairLabel=document.querySelector('[data-marker-label]');
    pairLabel.value='Q';pairLabel.dispatchEvent(new Event('input',{bubbles:true}));
    pairNodes=[...document.querySelectorAll('.nl-svg-marker[data-position-group="p1"]')];
    assert(pairNodes.every(n=>n.textContent.includes('Q')),'Corresponding marker labels stay visually linked');
    document.querySelector('[data-marker-delete]').click();
    assert(!document.querySelector('[data-position-group="p1"]'),'Deleting a corresponding marker removes the paired correspondence cleanly');
    document.getElementById('nl-add-marker').click();
    linkedValue=document.querySelector('[data-marker-value]');
    assert(linkedValue&&Number(linkedValue.value)===50&&Number(linkedValue.step)===10,'Ordinary independent markers still work on a double number line');

    TT99Goodies.numberLine();
    document.querySelector('[data-nl-workflow="challenge"]').click();
    const standardCards=document.querySelectorAll('[data-nl-challenge-type]');
    assert(standardCards.length>=2,'Standard challenge cards are shown (found '+standardCards.length+'): '+String(document.getElementById('nl-controls')?.innerHTML||'').slice(0,500));
    assert(document.querySelector('[data-nl-challenge-type="identify"]'),'Existing marked-number challenge remains available');

    const intervalCat=document.querySelector('[data-nl-challenge-cat="read"]');
    assert(intervalCat,'Read & scale challenge category exists');
    const interval=document.querySelector('[data-nl-challenge-type="interval-value"]');
    assert(interval,'Interval-value challenge exists');
    interval.click();
    assert(document.getElementById('nl-generate').textContent.includes('Generate challenge'),'Standard picker starts with an explicit Generate challenge action');
    document.getElementById('nl-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated standard challenge appears above the number line');
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('interval'),'Generated interval challenge has contextual prompt');
    assert(document.querySelector('.gd-challenge-reveal'),'Generated challenge exposes answer contextually');
    assert(document.getElementById('nl-generate').textContent.includes('Another like this'),'Active standard challenge changes the editor action to Another like this');
    const another=document.querySelector('[data-challenge-action="another"]');
    assert(another&&another.textContent.trim()==='Another','Challenge banner exposes Another without reopening menus');
    another.click();
    assert(document.querySelector('[data-challenge-action="another"]'),'Another like this immediately produces the next challenge of the same type');
    assert(document.querySelector('.gd-challenge-reveal'),'Repeated classroom challenge still exposes contextual Reveal answer');

    // Missing labels must be actual pupil inputs, not overlapping SVG placeholders.
    document.querySelector('[data-nl-challenge-type="missing-labels"]').click();
    document.getElementById('nl-generate').click();
    const blanks=[...document.querySelectorAll('[data-nl-missing-slot]')];
    assert(blanks.length>0,'Missing-label challenge exposes a field for every hidden tick');
    assert(document.querySelector('[data-challenge-check]').disabled,'Checking waits until all missing labels are filled');
    for(let i=0;i<blanks.length;i++)for(let j=i+1;j<blanks.length;j++){
      const a=blanks[i].getBoundingClientRect(),b=blanks[j].getBoundingClientRect();
      assert(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top,'Missing-label answer fields must not overlap');
    }
    blanks.forEach(input=>{input.value='123456789';input.dispatchEvent(new Event('input',{bubbles:true}))});
    assert(!document.querySelector('[data-challenge-check]').disabled,'Checking is enabled after the final field is filled');
    document.querySelector('[data-challenge-check]').click();
    assert(document.querySelector('.nl-challenge-feedback.is-wrong'),'Incorrect answer produces feedback');
    assert([...document.querySelectorAll('[data-nl-missing-slot]')].every(input=>input.value==='123456789'),'Incorrect checking preserves entered answers');
    document.querySelector('[data-challenge-action="another"]').click();
    assert([...document.querySelectorAll('[data-nl-missing-slot]')].every(input=>input.value===''),'Another clears all answer fields');
    document.querySelector('[data-nl-challenge-type="interval-value"]').click();
    document.getElementById('nl-generate').click();

    document.querySelector('[data-nl-challenge-tab="custom"]').click();
    assert(document.getElementById('nl-custom-title'),'Custom challenge exposes editable title');
    assert(document.getElementById('nl-custom-prompt'),'Custom challenge exposes rich-text prompt editor');
    assert(document.querySelector('[data-gd-rich-action="bold"]'),'Custom challenge exposes bold formatting');
    assert(document.querySelector('[data-gd-rich-action="italic"]'),'Custom challenge exposes italic formatting');
    assert(document.querySelector('[data-gd-rich-action="size-large"]'),'Custom challenge exposes text-size formatting');

    const title=document.getElementById('nl-custom-title');
    title.value='Explain your thinking';
    title.dispatchEvent(new Event('input',{bubbles:true}));
    const prompt=document.getElementById('nl-custom-prompt');
    prompt.innerHTML='Why is <strong>this interval</strong> correct?';
    prompt.dispatchEvent(new Event('input',{bubbles:true}));
    assert(document.querySelector('.gd-challenge-banner h3').textContent==='Explain your thinking','Custom title appears on the challenge');
    assert(document.querySelector('.gd-challenge-prompt strong').textContent==='this interval','Allowed rich text appears in the challenge');

    const generatedSource=document.getElementById('nl-custom-answer-source');
    assert(generatedSource&&generatedSource.value==='generated','Converted standard challenge keeps its generated live answer');
    generatedSource.value='manual';
    generatedSource.dispatchEvent(new Event('change',{bubbles:true}));
    const answer=document.getElementById('nl-custom-answer');
    assert(answer,'Manual answer field appears when the teacher chooses to type the answer');
    answer.value='Because the equal spaces have the same value.';
    answer.dispatchEvent(new Event('input',{bubbles:true}));
    document.getElementById('nl-reveal').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Because the equal spaces'),'Custom answer reveals contextually');

    TT99Goodies.numberLine();
    const markerCount=document.querySelectorAll('[data-marker-hit]').length;
    document.querySelector('[data-nl-workflow="challenge"]').click();
    document.querySelector('[data-nl-challenge-tab="custom"]').click();
    assert(document.querySelectorAll('[data-marker-hit]').length===markerCount,'Starting a custom challenge preserves the current maths setup');
    const sourceSelect=document.getElementById('nl-custom-answer-source');
    assert(sourceSelect,'Custom challenge exposes an answer-source selector');
    assert([...sourceSelect.options].some(o=>o.value==='marker:l1:m1'),'Marker A can be used as a live answer');
    assert([...sourceSelect.options].some(o=>o.value==='relation:l1:r1'),'The A → B relationship can be used as a live answer');

    sourceSelect.value='marker:l1:m1';
    sourceSelect.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('nl-custom-live-answer').textContent.trim()==='3','Marker A live answer starts at its current value');
    assert(document.querySelector('[data-marker-hit="m1"] .nl-answer-box'),'The linked marker value is hidden in challenge mode');

    const liveMarker=document.querySelector('[data-marker-hit="m1"]');
    const liveSvg=document.getElementById('nl-svg'),liveSvgRect=liveSvg.getBoundingClientRect(),liveMarkerRect=liveMarker.getBoundingClientRect();
    const liveAxis=liveSvg.querySelector('.nl-baseline[data-line-id="l1"]');
    const axisLeft=Number(liveAxis.getAttribute('x1')),axisRight=Number(liveAxis.getAttribute('x2'));
    const targetSvgX=axisLeft+((6-(-10))/(20-(-10)))*(axisRight-axisLeft);
    const targetClientX=liveSvgRect.left+(targetSvgX/1000)*liveSvgRect.width;
    pointer(liveMarker,'pointerdown',liveMarkerRect.left+liveMarkerRect.width/2,liveMarkerRect.top+liveMarkerRect.height/2,41);
    pointer(liveMarker,'pointermove',targetClientX,liveMarkerRect.top+liveMarkerRect.height/2,41);
    pointer(liveMarker,'pointerup',targetClientX,liveMarkerRect.top+liveMarkerRect.height/2,41);
    assert(document.getElementById('nl-custom-live-answer').textContent.trim()==='6','Moving a linked marker updates the custom answer immediately');

    const relationSource=document.getElementById('nl-custom-answer-source');
    relationSource.value='relation:l1:r1';
    relationSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('[data-marker-hit="m1"] .nl-answer-box'),'Switching to a relationship source reveals the marker value again');
    assert(document.querySelectorAll('.nl-answer-box').length>=1,'A linked relationship hides its calculated label');
    assert(document.getElementById('nl-custom-live-answer').textContent.trim()==='2','Difference answer uses the current A and B positions');

    TT99Goodies.numberLine();
    document.getElementById('nl-add-line').click();
    document.querySelector('[data-nl-workflow="objects"]').click();
    document.getElementById('nl-add-marker').click();
    document.querySelector('[data-nl-workflow="challenge"]').click();
    document.querySelector('[data-nl-challenge-tab="custom"]').click();
    const multiSource=document.getElementById('nl-custom-answer-source');
    assert([...multiSource.options].some(o=>o.value==='marker:l2:m1'),'Second-line marker can be selected even when marker ids repeat across lines');
    multiSource.value='marker:l2:m1';
    multiSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-line-id="l2"][data-marker-hit="m1"] .nl-answer-box'),'Selected second-line marker is hidden');
    assert(!document.querySelector('[data-line-id="l1"][data-marker-hit="m1"] .nl-answer-box'),'Same-id marker on the main line remains visible');

    document.querySelector('[data-nl-challenge-tab="standard"]').click();
    document.querySelector('[data-nl-challenge-cat="round"]').click();
    const rounding=document.querySelector('[data-nl-challenge-type="rounding"]');
    assert(rounding,'Rounding challenge is available');
    rounding.click();
    document.getElementById('nl-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('nearest'),'Rounding challenge generates a rounding prompt');

    document.querySelector('[data-nl-challenge-cat="fractions"]').click();
    const equivalent=document.querySelector('[data-nl-challenge-type="equivalent-fractions"]');
    assert(equivalent,'Equivalent-fractions multi-line challenge is available');
    equivalent.click();
    document.getElementById('nl-generate').click();
    assert(document.querySelectorAll('[data-line-hit]').length===2,'Equivalent-fractions challenge builds two aligned number lines');
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('equivalent fraction'),'Equivalent-fractions challenge has an explicit prompt');
    assert(document.querySelectorAll('.nl-answer-box').length>=1,'Equivalent-fractions challenge hides the target value with an answer box');
    const eqTop=document.querySelector('[data-marker-hit="mEqTop"]');
    const eqBottom=()=>document.querySelector('[data-marker-hit="mEqBottom"]');
    const eqSvg=document.getElementById('nl-svg'),eqRect=eqSvg.getBoundingClientRect(),topRect=eqTop.getBoundingClientRect();
    pointer(eqTop,'pointerdown',topRect.left+topRect.width/2,topRect.top+topRect.height/2,31);
    pointer(eqTop,'pointermove',eqRect.left+eqRect.width*.7,topRect.top+topRect.height/2,31);
    pointer(eqTop,'pointerup',eqRect.left+eqRect.width*.7,topRect.top+topRect.height/2,31);
    const topX=document.querySelector('[data-marker-hit="mEqTop"] circle').getAttribute('cx');
    const bottomX=eqBottom().querySelector('circle').getAttribute('cx');
    assert(topX===bottomX,'Dragging one equivalent marker keeps the aligned marker synchronized');
    document.getElementById('nl-reveal').click();
    const eqBanner=document.querySelector('.gd-challenge-banner').textContent;
    const eqBottomText=document.querySelector('[data-marker-hit="mEqBottom"]').textContent;
    const eqValue=eqBottomText.replace('?','').trim();
    assert(eqBanner.includes('Answer:'),'Equivalent-fractions reveal exposes the answer');
    assert(eqValue&&eqBanner.includes('Answer: '+eqValue),'Equivalent-fractions target and revealed answer agree, including whole-number equivalents: '+eqBottomText);

    document.querySelector('[data-nl-challenge-cat="fractions"]').click();
    const fdp=document.querySelector('[data-nl-challenge-type="fdp-equivalence"]');
    assert(fdp,'Fraction-decimal-percent challenge is available');
    fdp.click();
    document.getElementById('nl-generate').click();
    assert(document.querySelectorAll('[data-line-hit]').length===3,'FDP challenge builds three aligned number lines');
    const svgText=document.getElementById('nl-svg').textContent;
    assert(svgText.includes('Fraction')&&svgText.includes('Decimal')&&svgText.includes('Percent'),'FDP challenge labels all three representations');
    document.getElementById('nl-reveal').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('%'),'FDP challenge reveals a percentage answer');

    document.querySelector('[data-nl-challenge-cat="fractions"]').click();
    const fractionSequence=document.querySelector('[data-nl-challenge-type="fraction-sequence"]');
    assert(fractionSequence,'Fraction-sequence challenge is available');
    fractionSequence.click();
    document.getElementById('nl-generate').click();
    assert(/Count on in|Make three jumps of/.test(document.querySelector('.gd-challenge-prompt').textContent),'Fraction-sequence challenge asks pupils to continue equal fractional steps');
    assert(document.querySelectorAll('[data-marker-hit]').length===1&&document.querySelector('[data-marker-hit="m1"]'),'Fraction-sequence challenge shows only the known start so pupils cannot read off the answer');
    assert(!document.querySelector('[data-marker-hit="m4"]'),'Fraction-sequence challenge conceals the landing position');
    document.getElementById('nl-reveal').click();
    assert(document.querySelectorAll('[data-marker-hit]').length===4,'Fraction-sequence reveal restores all four sequence positions');
    assert(document.querySelector('[data-marker-hit="m4"]')&&!document.querySelector('[data-marker-hit="m4"]').textContent.includes('?'),'Fraction-sequence reveal restores the final value');

    document.querySelector('[data-nl-challenge-cat="fractions"]').click();
    const fractionJump=document.querySelector('[data-nl-challenge-type="fraction-jump"]');
    assert(fractionJump,'Fraction-jump challenge is available');
    fractionJump.click();
    document.getElementById('nl-generate').click();
    assert(/fraction jump|Jump|jump/.test(document.querySelector('.gd-challenge-prompt').textContent),'Fraction-jump challenge has an explicit calculation prompt');
    assert(document.querySelector('[data-marker-hit="m1"]')&&!document.querySelector('[data-marker-hit="m2"]'),'Fraction-jump challenge conceals the landing position, not merely its label');
    document.getElementById('nl-reveal').click();
    assert(document.querySelector('[data-marker-hit="m2"]')&&!document.querySelector('[data-marker-hit="m2"]').textContent.includes('?'),'Fraction-jump reveal restores the landing marker');

    document.querySelector('[data-nl-challenge-cat="fractions"]').click();
    const compareFractions=document.querySelector('[data-nl-challenge-type="compare-fractions"]');
    assert(compareFractions,'Compare-fractions challenge is available');
    compareFractions.click();
    document.getElementById('nl-generate').click();
    assert(document.querySelectorAll('[data-line-hit]').length===2,'Compare-fractions challenge builds two aligned fraction scales');
    assert(document.querySelectorAll('.nl-answer-box').length>=2,'Compare-fractions challenge hides both compared values');
    assert(/<, > or =/.test(document.querySelector('.gd-challenge-prompt').textContent),'Compare-fractions challenge makes the comparison task explicit');

    document.querySelector('[data-nl-challenge-cat="read"]').click();
    const zoomRead=document.querySelector('[data-nl-challenge-type="zoom-read"]');
    assert(zoomRead,'Zoom-reading challenge is available');
    zoomRead.click();
    document.getElementById('nl-generate').click();
    assert(document.querySelectorAll('[data-line-hit]').length===2,'Zoom-reading challenge builds a main line and zoom line');
    assert(document.querySelector('[data-nl-line-mode="zoom"]'),'Zoom-reading challenge uses the real zoom teaching-line mode');
    assert(document.querySelector('.nl-zoom-link'),'Zoom-reading challenge visually connects the magnified interval');

    document.querySelector('[data-nl-challenge-cat="calculate"]').click();
    const doubleLineValue=document.querySelector('[data-nl-challenge-type="double-line-value"]');
    assert(doubleLineValue,'Double-number-line missing-value challenge is available');
    doubleLineValue.click();
    document.getElementById('nl-generate').click();
    assert(document.querySelector('[data-nl-line-mode="linked"]'),'Double-number-line challenge uses the real linked teaching-line mode');
    assert(document.querySelectorAll('.nl-linked-pair-guide').length===2,'Double-number-line challenge shows two corresponding pairs');
    assert(document.querySelector('[data-line-id="l2"][data-marker-hit="mTargetBottom"] .nl-answer-box'),'Double-number-line challenge hides only the target corresponding value');

    document.querySelector('[data-nl-challenge-cat="compare"]').click();
    const order=document.querySelector('[data-nl-challenge-type="order-markers"]');
    assert(order,'Order-markers challenge is available');
    order.click();
    document.getElementById('nl-generate').click();
    assert(document.querySelectorAll('[data-marker-hit]').length===3,'Order challenge displays three movable markers');
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('smallest to largest'),'Order challenge asks for positional ordering');

    document.querySelector('[data-nl-workflow="objects"]').click();
    assert(document.querySelector('[data-nl-panel="objects"]'),'Objects workflow replaces the challenge controls');
    assert(document.querySelector('[data-nl-object-tab="markers"]'),'Objects workflow has marker and relationship subtabs');
    document.querySelector('[data-nl-workflow="export"]').click();
    assert(document.querySelector('[data-nl-export-mode="challenge"]'),'Active challenge offers Challenge card export');
    assert(document.getElementById('nl-response-lines'),'Challenge export offers answer-space control');
    const card=TT99Goodies.exportTools.composeChallengeCardSvg(document.getElementById('nl-svg'),{
      title:'Example challenge',
      prompt:'Work out the missing value.',
      responseLabel:'Answer',
      responseLines:2
    });
    assert(card&&card.tagName.toLowerCase()==='svg','Challenge-card composer returns SVG');
    assert(card.textContent.includes('Example challenge')&&card.textContent.includes('Work out the missing value.'),'Challenge-card export includes title and prompt');
    assert(card.querySelectorAll('rect').length>=2,'Challenge-card export includes a response box');

    document.querySelectorAll('.nl-workflow-tab,.nl-export-mode button,.nl-export-grid .gd-btn').forEach(el=>{
      assert(el.scrollWidth<=el.clientWidth+3,'Number Line control text stays inside its container: '+el.textContent.trim());
    });
  }

  function testMathsCanvas(){
    assert(window.TT99Goodies&&TT99Goodies.mathsCanvas,'Maths Canvas is registered');
    assert(TT99Goodies.interaction&&TT99Goodies.interaction.mount,'Interaction controller is registered');
    TT99Goodies.mathsCanvas();

    const add=document.querySelector('[data-mc-add="1"]');
    assert(add,'Number tile palette exists');
    add.click();
    assert(document.querySelectorAll('[data-gd-object]').length===1,'Adding a tile creates one canvas object');

    let tile=document.querySelector('[data-gd-object]');
    const r=tile.getBoundingClientRect();
    pointer(tile,'pointerdown',r.left+10,r.top+10,1);
    pointer(tile,'pointerup',r.left+10,r.top+10,1);
    assert(document.querySelector('[data-gd-object].is-selected'),'Pointer selection marks the tile selected');

    let duplicate=document.querySelector('[data-gd-action="duplicate"]');
    assert(duplicate&&!duplicate.disabled,'Duplicate action is directly available');
    duplicate.click();
    assert(document.querySelectorAll('[data-gd-object]').length===2,'Duplicate creates a second tile');

    let lock=document.querySelector('[data-gd-action="lock"]');
    assert(lock,'Lock action exists');
    lock.click();
    assert(document.querySelector('[data-gd-object].is-selected.is-locked'),'Lock action locks selected tile');

    lock=document.querySelector('[data-gd-action="lock"]');
    lock.click();
    assert(!document.querySelector('[data-gd-object].is-selected.is-locked'),'Second lock action unlocks selected tile');

    const del=document.querySelector('[data-gd-action="delete"]');
    assert(del&&!del.disabled,'Delete action is directly available');
    del.click();
    assert(document.querySelectorAll('[data-gd-object]').length===1,'Delete removes selected tile');

    const undo=document.querySelector('[data-gd-action="undo"]');
    assert(undo&&!undo.disabled,'Undo becomes available after edits');
    undo.click();
    assert(document.querySelectorAll('[data-gd-object]').length===2,'Undo restores deleted tile');

    tile=document.querySelector('[data-gd-object]');
    let tileRect=tile.getBoundingClientRect();
    pointer(tile,'pointerdown',tileRect.left+10,tileRect.top+10,4);
    pointer(tile,'pointerup',tileRect.left+10,tileRect.top+10,4);
    const combine=document.querySelector('[data-gd-action="combine"]');
    assert(combine&&!combine.disabled,'Selected number tile exposes Combine (+)');
    combine.click();
    const combineChoice=document.querySelector('[data-gd-action="combine-with"]');
    assert(combineChoice,'Combine (+) offers another number tile as a target');
    combineChoice.click();
    assert(document.querySelectorAll('[data-gd-object]').length===1&&document.querySelector('[data-gd-object]').textContent.trim().startsWith('2'),'Combining two 1 tiles produces one 2 tile');
    const split=document.querySelector('[data-gd-action="split"]');
    assert(split&&!split.disabled,'Combined number tile exposes Split');
    split.click();
    const splitTwo=document.querySelector('[data-gd-action="split-into"][data-mc-parts="2"]');
    assert(splitTwo,'A 2 tile can be split into two equal tiles');
    splitTwo.click();
    assert(document.querySelectorAll('[data-gd-object]').length===2&&[...document.querySelectorAll('[data-gd-object]')].every(x=>x.textContent.trim().startsWith('1')),'Split restores two equal 1 tiles');

    const canvas=document.getElementById('mc-canvas');
    assert(canvas&&canvas.classList.contains('has-grid'),'Visible snap grid is enabled');
    assert(getComputedStyle(canvas).touchAction==='pan-y','Empty canvas preserves vertical touch scrolling');

    assert(document.querySelector('[data-mc-workflow="build"]')&&document.querySelector('[data-mc-workflow="task"]')&&document.querySelector('[data-mc-workflow="export"]'),'Maths Canvas exposes Build, Task and Export / reuse workflows');
    document.querySelector('[data-mc-workflow="task"]').click();
    const taskTitle=document.getElementById('mc-task-title'),taskPrompt=document.getElementById('mc-task-prompt');
    assert(taskTitle&&taskPrompt,'Maths Canvas Task workflow exposes title and pupil instructions');
    taskTitle.value='Make the equation true';taskTitle.dispatchEvent(new Event('input',{bubbles:true}));
    taskPrompt.value='Move the tiles to make a correct number sentence.';taskPrompt.dispatchEvent(new Event('input',{bubbles:true}));
    assert(document.querySelector('.gd-mc-task-preview').textContent.includes('Make the equation true'),'Task title previews above the live canvas');
    assert(document.querySelector('.gd-mc-task-preview').textContent.includes('correct number sentence'),'Task instructions preview above the live canvas');
    assert(document.querySelectorAll('[data-gd-object]').length===2,'Task workflow keeps the teacher canvas live and unchanged');

    document.querySelector('[data-mc-workflow="export"]').click();
    assert(document.getElementById('mc-copy-image')&&document.getElementById('mc-png')&&document.getElementById('mc-svg-download')&&document.getElementById('mc-print'),'Maths Canvas export exposes copy, PNG, SVG and Print/PDF actions');
    let mcSvg=null,mcName='';
    const mcOldDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{mcSvg=svg.cloneNode(true);mcName=name};
    document.getElementById('mc-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=mcOldDownload;
    assert(mcSvg&&mcSvg.dataset.mcExport==='canvas','Maths Canvas canvas-only export is a deterministic SVG');
    assert(mcSvg.querySelectorAll('[data-mc-export-tile]').length===2,'Maths Canvas export preserves the current tile arrangement');
    assert(mcSvg.textContent.includes('1'),'Maths Canvas export preserves tile labels');
    assert(mcName==='maths-canvas','Canvas-only export uses a reusable filename');

    document.querySelector('[data-mc-export-mode="task"]').click();
    let mcTaskSvg=null,mcTaskName='';
    const mcOldTaskDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{mcTaskSvg=svg.cloneNode(true);mcTaskName=name};
    document.getElementById('mc-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=mcOldTaskDownload;
    assert(mcTaskSvg&&mcTaskSvg.textContent.includes('Make the equation true'),'Maths Canvas task export includes the teacher title');
    assert(mcTaskSvg.textContent.includes('Move the tiles to make a correct number sentence.'),'Maths Canvas task export includes pupil instructions');
    assert(mcTaskSvg.querySelectorAll('[data-mc-export-tile]').length===2,'Maths Canvas task card embeds the starting tile layout');
    assert(mcTaskName==='maths-canvas-task','Task-card export uses a reusable filename');
  }
  function testBarModelWorkbench(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.barModel,'Bar Model is registered');
    TT99Goodies.barModel();

    let segments=[...document.querySelectorAll('[data-bm-part]')];
    assert(segments.length===3,'Bar Model opens with three parts');
    assert(document.querySelector('[data-bm-equation]').textContent.trim()==='30 + 20 + ? = 80','Bar Model opens with a clear part-whole equation');
    assert(document.querySelector('[data-bm-status]').textContent.includes('Unknown part = 30'),'One unknown is inferred from the fixed whole');
    assert(document.querySelectorAll('[data-bm-boundary]').length===2,'Bar Model exposes direct dividers between adjacent parts');
    const stageAdd=document.getElementById('bm-add-stage');
    assert(stageAdd&&!stageAdd.disabled,'Bar Model exposes + Part directly on the live stage');
    stageAdd.click();
    assert(document.querySelectorAll('[data-bm-part]').length===4,'Bar Model can add a part without opening teacher controls');
    assert(document.querySelector('[data-bm-selected]'),'A stage-added part becomes selected for immediate editing');
    document.getElementById('bm-undo').click();
    assert(document.querySelectorAll('[data-bm-part]').length===3,'Undo reverses a direct stage add cleanly');

    segments=[...document.querySelectorAll('[data-bm-part]')];
    segments[0].click();
    assert(document.querySelector('[data-bm-selected="1"]'),'A bar segment can be selected directly');
    segments=document.querySelectorAll('[data-bm-part]');
    segments[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert(document.querySelector('[data-bm-equation]').textContent.trim()==='31 + 20 + ? = 80','Arrow keys change a selected known part');
    assert(document.querySelector('[data-bm-status]').textContent.includes('Unknown part = 29'),'Unknown value updates live when another part changes');

    let boundary=document.querySelector('[data-bm-boundary="0"]');
    assert(boundary&&!boundary.disabled,'Divider between two known parts is directly adjustable');
    boundary.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    segments=[...document.querySelectorAll('[data-bm-part]')];
    assert(segments[0].querySelector('strong').textContent.trim()==='32'&&segments[1].querySelector('strong').textContent.trim()==='19','Divider keyboard adjustment repartitions adjacent parts');
    assert(Number(segments[0].querySelector('strong').textContent)+Number(segments[1].querySelector('strong').textContent)===51,'Divider adjustment preserves the adjacent pair total');

    boundary=document.querySelector('[data-bm-boundary="0"]');
    const track=document.getElementById('bm-track'),br=boundary.getBoundingClientRect(),tr=track.getBoundingClientRect();
    const beforeLeft=Number(document.querySelectorAll('[data-bm-part]')[0].querySelector('strong').textContent);
    pointer(boundary,'pointerdown',br.left+br.width/2,br.top+br.height/2,161);
    pointer(document,'pointermove',br.left+br.width/2+Math.max(25,tr.width*.06),br.top+br.height/2,161);
    pointer(document,'pointerup',br.left+br.width/2+Math.max(25,tr.width*.06),br.top+br.height/2,161);
    segments=[...document.querySelectorAll('[data-bm-part]')];
    const afterLeft=Number(segments[0].querySelector('strong').textContent),afterRight=Number(segments[1].querySelector('strong').textContent);
    assert(afterLeft>beforeLeft,'Dragging a divider changes the visual partition directly');
    assert(afterLeft+afterRight===51,'Dragging a divider also preserves the adjacent pair total');

    segments[2].click();
    const unknown=document.getElementById('bm-unknown');
    assert(unknown&&unknown.checked,'Unknown part is editable from the selected-part panel');
    unknown.checked=false;unknown.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('[data-bm-selected] #bm-unknown').checked,'Unknown part can be converted back to a known value');
    assert(!document.querySelector('[data-bm-equation]').textContent.includes('?'),'Converting the unknown reveals a fully numeric equation');

    document.getElementById('bm-duplicate').click();
    assert(document.querySelectorAll('[data-bm-part]').length===4,'Selected part can be duplicated without rebuilding the model');
    assert(document.getElementById('bm-delete')&&!document.getElementById('bm-delete').disabled,'Duplicated part can be deleted directly');
    document.getElementById('bm-delete').click();
    assert(document.querySelectorAll('[data-bm-part]').length===3,'Delete removes only the selected duplicated part');

    document.getElementById('bm-add-stage').click();
    assert(document.querySelectorAll('[data-bm-part]').length===4,'Stage + Part extends the Bar Model directly');
    document.getElementById('bm-undo').click();
    assert(document.querySelectorAll('[data-bm-part]').length===3,'Undo restores the previous Bar Model state');
    document.getElementById('bm-redo').click();
    assert(document.querySelectorAll('[data-bm-part]').length===4,'Redo reapplies the Bar Model edit');

    const last=document.querySelector('.gd-bar-segment.is-last');
    assert(last,'Final Bar Model segment has an explicit final-segment state');
    assert(getComputedStyle(document.querySelector('[data-bm-boundary]')).touchAction==='none','Bar Model divider reserves pointer gestures for direct horizontal resizing');

    TT99Goodies.barModel();
    const realBarRandom=Math.random;
    Math.random=()=>0;
    document.querySelector('[data-bm-workflow="challenge"]').click();
    assert(document.querySelector('[data-bm-challenge-tab="standard"]')&&document.querySelector('[data-bm-challenge-tab="custom"]'),'Bar Model uses the shared Standard / Custom challenge tabs');
    for(const type of ['missing-part','find-whole','write-equation']){
      assert(document.querySelector('[data-bm-challenge-type="'+type+'"]'),'Bar Model read challenge '+type+' is available');
    }
    document.getElementById('bm-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Bar Model challenge appears above the model');
    assert(document.querySelectorAll('[data-bm-part]').length===3,'Missing-part challenge builds a three-part model');
    assert(document.querySelectorAll('[data-bm-part]')[1].querySelector('strong').textContent.trim()==='?','Missing-part challenge hides the target part');
    assert(document.querySelector('[data-bm-status]').textContent.trim()==='?','Missing-part challenge hides the relationship shortcut');
    assert([...document.querySelectorAll('[data-bm-part]')].every(x=>x.disabled),'Read-only Bar Model challenge freezes supplied parts');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 8'),'Missing-part challenge reveals the deterministic answer contextually');
    assert(document.querySelector('[data-bm-status]').textContent.includes('Unknown part = 8'),'Reveal restores the mathematical relationship');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-type="find-whole"]').click();
    document.getElementById('bm-generate').click();
    assert(document.querySelector('.gd-bar-total-bracket strong').textContent.trim()==='Total ?','Find-whole challenge hides the whole on the bracket');
    assert(document.querySelector('[data-bm-equation]').textContent.trim()==='8 + 8 + 5 = ?','Find-whole challenge keeps the visible parts but hides the result');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 21'),'Find-whole challenge reveals the deterministic whole');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-cat="compare"]').click();
    assert(document.querySelector('[data-bm-challenge-type="compare-difference"]'),'Comparison challenge is available');
    document.getElementById('bm-generate').click();
    assert(document.querySelector('[data-bm-comparison]'),'Comparison challenge renders two aligned bars');
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('25')&&document.querySelector('.gd-challenge-prompt').textContent.includes('20'),'Deterministic comparison prompt matches the shown bar values');
    assert(document.querySelector('[data-bm-status]').textContent.trim()==='?','Comparison challenge hides the difference before Reveal');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 5'),'Comparison challenge reveals the deterministic difference');
    assert(document.querySelector('[data-bm-status]').textContent.trim()==='Difference = 5','Comparison Reveal restores the difference relationship');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-cat="groups"]').click();
    assert(document.querySelector('[data-bm-challenge-type="equal-groups-total"]')&&document.querySelector('[data-bm-challenge-type="equal-groups-part"]'),'Both equal-group challenge types are available');
    document.getElementById('bm-generate').click();
    assert(document.querySelectorAll('[data-bm-part]').length===3,'Equal-groups whole challenge builds the deterministic three groups');
    assert([...document.querySelectorAll('[data-bm-part] strong')].every(x=>x.textContent.trim()==='3'),'Equal-groups whole challenge shows equal part values');
    assert(document.querySelector('.gd-bar-total-bracket strong').textContent.trim()==='Total ?','Equal-groups whole challenge hides the whole');
    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-cat="groups"]').click();
    document.querySelector('[data-bm-challenge-type="equal-groups-part"]').click();
    document.getElementById('bm-generate').click();
    assert(document.querySelector('.gd-bar-total-bracket strong').textContent.trim()==='Total 9','Equal-groups part challenge gives the whole');
    assert([...document.querySelectorAll('[data-bm-part] strong')].every(x=>x.textContent.trim()==='?'),'Equal-groups part challenge hides each equal part');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-cat="build"]').click();
    assert(document.querySelector('[data-bm-challenge-type="build-model"]'),'Interactive build-model challenge is available');
    document.getElementById('bm-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('10 + ? + 5 = 23'),'Deterministic build challenge states the target model');
    assert([...document.querySelectorAll('[data-bm-part]')].every(x=>!x.disabled),'Build-model challenge keeps direct editing active');
    assert(document.getElementById('bm-add-stage'),'Interactive build-model challenge keeps + Part directly available on stage');
    let buildParts=[...document.querySelectorAll('[data-bm-part]')];
    buildParts[1].click();
    let buildUnknown=document.getElementById('bm-unknown');
    buildUnknown.checked=true;buildUnknown.dispatchEvent(new Event('change',{bubbles:true}));
    buildParts=[...document.querySelectorAll('[data-bm-part]')];
    buildParts[2].click();
    const buildValue=document.getElementById('bm-value');
    buildValue.value='5';buildValue.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('[data-bm-target-status]'),'Build-model does not disclose correctness before Check');
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Build-model challenge recognises a correct directly edited model after Check');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-bm-challenge-type="spot-error"]'),'Bar Model reasoning challenge is available');
    // Spot-error now includes both true and false pupil claims.
    document.getElementById('bm-generate').click();
    assert(document.querySelector('[data-bm-equation]').textContent.trim()==='8 + 8 + 5 = 21','Reasoning challenge can present a valid model');
    assert(document.querySelector('[data-bm-status]').textContent.trim()==='?','Reasoning challenge hides the diagnostic shortcut even for valid models');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Yes. The parts total 21.'),'Reveal confirms a valid claim');
    let bmReasonDraw=0;
    Math.random=()=>[0,0,0,.75,.75,0][bmReasonDraw++]??0;
    document.getElementById('bm-generate').click();
    Math.random=()=>0;
    assert(document.querySelector('[data-bm-equation]').textContent.trim()==='8 + 8 + 5 = 24','Reasoning challenge can present a deliberately inconsistent model');
    assert(document.querySelector('[data-bm-status]').textContent.trim()==='?','Reasoning challenge hides the diagnostic shortcut');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('The parts total 21, not 24'),'Reasoning Reveal explains the inconsistency');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-tab="custom"]').click();
    const bmSource=document.getElementById('bm-custom-answer-source');
    assert(bmSource&&['total','equation','parts-count','part:0'].every(source=>[...bmSource.options].some(o=>o.value===source)),'Bar Model custom challenges expose live model answer sources');
    bmSource.value='part:0';bmSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelectorAll('[data-bm-part]')[0].querySelector('strong').textContent.trim()==='?','Binding a custom answer to Part A hides that value on the live model');
    const barLiveBefore=document.getElementById('bm-custom-live-answer').textContent;
    document.querySelectorAll('[data-bm-part]')[0].click();
    const customValue=document.getElementById('bm-value');
    customValue.value='9';customValue.dispatchEvent(new Event('change',{bubbles:true}));
    const barLiveAfter=document.getElementById('bm-custom-live-answer').textContent;
    assert(barLiveAfter!==barLiveBefore&&barLiveAfter==='9','Bar Model custom live answer follows direct part edits');
    document.getElementById('bm-clear-challenge').click();
    assert(document.querySelector('[data-bm-equation]').textContent.trim()==='30 + 20 + ? = 80','Ending Bar Model challenges restores the teacher model');

    document.querySelector('[data-bm-workflow="export"]').click();
    assert(document.getElementById('bm-copy-image')&&document.getElementById('bm-png')&&document.getElementById('bm-svg-download')&&document.getElementById('bm-print'),'Bar Model export exposes copy, PNG, SVG and Print/PDF actions');
    let bmBoardSvg=null,bmBoardName='';
    const bmOldBoardDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{bmBoardSvg=svg.cloneNode(true);bmBoardName=name};
    document.getElementById('bm-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=bmOldBoardDownload;
    assert(bmBoardSvg&&bmBoardSvg.dataset.bmExport==='bar-model','Bar Model board export is a deterministic SVG model');
    assert(bmBoardSvg.querySelectorAll('[data-bm-export-part]').length===3,'Bar Model SVG preserves all current parts');
    assert(bmBoardSvg.querySelector('[data-bm-export-equation]').textContent.trim()==='30 + 20 + ? = 80','Bar Model board SVG preserves the visible equation');
    assert(bmBoardSvg.querySelector('[data-bm-export-total]').textContent.trim()==='Total 80','Bar Model board SVG preserves the whole');
    assert(bmBoardName.includes('bar-model'),'Bar Model board export has a reusable filename');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-cat="read"]').click();
    document.querySelector('[data-bm-challenge-type="missing-part"]').click();
    document.getElementById('bm-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-bm-workflow="export"]').click();
    assert(document.querySelector('[data-bm-export-mode="challenge"]')?.classList.contains('is-active'),'Generated Bar Model challenge defaults to Challenge card export');
    let bmMissingCard=null;
    const bmOldMissingDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{bmMissingCard=svg.cloneNode(true)};
    document.getElementById('bm-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=bmOldMissingDownload;
    assert(bmMissingCard&&bmMissingCard.querySelectorAll('[data-bm-paper-part]').length===3,'Missing-part pupil card embeds the simplified paper bar model');
    assert(bmMissingCard.querySelector('[data-bm-paper-value="1"]').textContent.trim()==='?','Missing-part pupil export re-hides the target part after teacher Reveal');
    assert(!bmMissingCard.textContent.includes('Unknown part = 8'),'Missing-part pupil export omits the relationship shortcut');
    assert(!bmMissingCard.textContent.includes('Answer:'),'Bar Model pupil challenge export never includes the revealed answer label');
    assert(bmMissingCard.textContent.includes('Find the missing part in this part–whole model.'),'Bar Model challenge-card export includes the pupil prompt');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-cat="compare"]').click();
    document.getElementById('bm-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-bm-workflow="export"]').click();
    let bmCompareCard=null;
    const bmOldCompareDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{bmCompareCard=svg.cloneNode(true)};
    document.getElementById('bm-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=bmOldCompareDownload;
    assert(bmCompareCard&&bmCompareCard.querySelector('[data-bm-paper-difference]'),'Comparison pupil card preserves the difference region of the aligned bars');
    assert(bmCompareCard.textContent.includes('?'),'Comparison pupil export re-hides the difference after teacher Reveal');
    assert(!bmCompareCard.textContent.includes('Difference = 5')&&!bmCompareCard.textContent.includes('Answer: 5'),'Comparison pupil export does not leak the difference through a readout');

    document.querySelector('[data-bm-workflow="challenge"]').click();
    document.querySelector('[data-bm-challenge-cat="build"]').click();
    document.getElementById('bm-generate').click();
    let exportBuildParts=[...document.querySelectorAll('[data-bm-part]')];
    exportBuildParts[0].click();
    let exportBuildValue=document.getElementById('bm-value');
    exportBuildValue.value='17';exportBuildValue.dispatchEvent(new Event('change',{bubbles:true}));
    exportBuildParts=[...document.querySelectorAll('[data-bm-part]')];
    exportBuildParts[1].click();
    let exportBuildUnknown=document.getElementById('bm-unknown');
    exportBuildUnknown.checked=true;exportBuildUnknown.dispatchEvent(new Event('change',{bubbles:true}));
    exportBuildParts=[...document.querySelectorAll('[data-bm-part]')];
    exportBuildParts[2].click();
    exportBuildValue=document.getElementById('bm-value');
    exportBuildValue.value='1';exportBuildValue.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-bm-equation]').textContent.trim()==='17 + ? + 1 = 23','Teacher can test a deliberately different build before exporting');
    document.querySelector('[data-bm-workflow="export"]').click();
    let bmBuildCard=null;
    const bmOldBuildDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{bmBuildCard=svg.cloneNode(true)};
    document.getElementById('bm-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=bmOldBuildDownload;
    assert(bmBuildCard&&bmBuildCard.querySelector('rect[stroke-dasharray="6 5"]'),'Build-model pupil card has blank drawing space');
    assert(bmBuildCard.querySelectorAll('[data-bm-paper-part]').length===0,'Build-model pupil card leaves the pupil to construct the model');
    assert(bmBuildCard.textContent.includes('10 + ? + 5 = 23'),'Build-model pupil card keeps the target equation in the instructions');
    assert(!bmBuildCard.textContent.includes('17 + ? + 1'),'Build-model pupil export strips the teacher trial values');
    assert(!bmBuildCard.textContent.includes('Answer: 8'),'Build-model pupil export does not reveal the inferred unknown');

    Math.random=realBarRandom;
  }

  function testEquationBalanceWorkbench(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.balanceTool,'Equation Balance is registered');
    TT99Goodies.balanceTool();

    let weights=[...document.querySelectorAll('[data-ba-token]')];
    assert(weights.length===3,'Equation Balance opens with three direct weights');
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 + 4 = 12','Equation Balance opens with a balanced 8 + 4 = 12 model');
    assert(document.querySelector('[data-ba-relation]').textContent.includes('12 = 12')&&document.querySelector('[data-ba-relation]').textContent.includes('balanced'),'Equation Balance reports equality from underlying pan totals');
    assert(document.querySelectorAll('[data-ba-drop]').length===2,'Equation Balance exposes both pans as direct drop areas');
    assert(document.querySelectorAll('[data-ba-stage-add]').length===2,'Equation Balance keeps a compact add action directly on each pan');
    document.querySelector('[data-ba-stage-add="right"]').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 + 4 < 12 + 1','Right-pan +1 builds the balance directly on stage');
    assert(document.querySelector('[data-ba-selected]')?.textContent.includes('1'),'A directly added weight becomes selected for immediate stage editing');
    document.getElementById('ba-undo').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 + 4 = 12','Undo cleanly reverses a direct on-stage add');

    weights=[...document.querySelectorAll('[data-ba-token]')];
    weights[0].click();
    assert(document.querySelector('[data-ba-selected="1"]'),'A weight can be selected directly');
    weights=document.querySelectorAll('[data-ba-token]');
    weights[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='9 + 4 > 12','Arrow keys edit a selected weight and update the relationship');
    document.getElementById('ba-undo').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 + 4 = 12','Undo restores the previous balanced equation');
    document.getElementById('ba-redo').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='9 + 4 > 12','Redo reapplies the direct weight edit');
    document.getElementById('ba-undo').click();

    const bothValue=document.getElementById('ba-both-value');
    bothValue.value='1';
    document.getElementById('ba-add-both').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 + 4 + 1 = 12 + 1','Adding the same value to both sides preserves the equation');
    assert(document.querySelector('[data-ba-relation]').textContent.includes('13 = 13'),'Adding the same amount preserves equality numerically');

    const hidden=document.getElementById('ba-hidden');
    assert(hidden,'Newly added weight is selected for contextual editing');
    hidden.checked=true;hidden.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 + 4 + 1 = 12 + ?','A selected weight can become a missing-number value without changing its underlying weight');
    assert(document.querySelector('[data-ba-relation]').textContent.includes('13 = 13'),'Hiding a value does not change balance physics');

    const totals=document.getElementById('ba-show-totals');
    totals.checked=false;totals.dispatchEvent(new Event('change',{bubbles:true}));
    assert([...document.querySelectorAll('.gd-eq-total')].every(x=>x.textContent.trim()===''),'Pan totals can be hidden for pupil-facing exploration');
    totals.checked=true;totals.dispatchEvent(new Event('change',{bubbles:true}));

    document.getElementById('ba-move').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 + 4 + 1 + ? > 12','Move-to-other-side acts on the selected weight directly');
    assert(document.querySelector('[data-ba-relation]').textContent.includes('14 > 12'),'Moving a positive weight across the balance changes the relationship');
    document.getElementById('ba-undo').click();
    assert(document.querySelector('[data-ba-relation]').textContent.includes('13 = 13'),'Undo restores equality after moving a weight');

    let first=document.querySelector('[data-ba-token="1"]');
    const fr=first.getBoundingClientRect(),rightPan=document.querySelector('[data-ba-drop="right"]').getBoundingClientRect();
    const sx=fr.left+fr.width/2,sy=fr.top+fr.height/2,tx=rightPan.left+rightPan.width/2,ty=rightPan.top+rightPan.height/2;
    pointer(first,'pointerdown',sx,sy,171);
    pointer(document,'pointermove',tx,ty,171);
    pointer(document,'pointerup',tx,ty,171);
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='4 + 1 < 12 + ? + 8','Dragging a weight across the centre moves it to the other pan');
    assert(document.querySelector('[data-ba-relation]').textContent.includes('5 < 21'),'Drag-across-pan updates the physical balance totals');
    document.getElementById('ba-undo').click();
    assert(document.querySelector('[data-ba-relation]').textContent.includes('13 = 13'),'Undo restores a dragged weight to its original side');

    const duplicate=document.getElementById('ba-duplicate');
    duplicate.click();
    assert(document.querySelectorAll('[data-ba-token]').length===6,'Selected weight can be duplicated directly');
    document.getElementById('ba-delete').click();
    assert(document.querySelectorAll('[data-ba-token]').length===5,'Delete removes only the selected duplicate');

    document.getElementById('ba-clear').click();
    assert(document.querySelectorAll('[data-ba-token]').length===0,'Clear all empties both Equation Balance pans');
    document.getElementById('ba-undo').click();
    assert(document.querySelectorAll('[data-ba-token]').length===5,'Undo restores a cleared Equation Balance');
    assert(getComputedStyle(document.querySelector('[data-ba-token]')).touchAction==='none','Equation Balance weights reserve pointer gestures for direct dragging');

    TT99Goodies.balanceTool();
    const realBalanceRandom=Math.random;
    Math.random=()=>0;
    document.querySelector('[data-ba-workflow="challenge"]').click();
    assert(document.querySelector('[data-ba-challenge-tab="standard"]')&&document.querySelector('[data-ba-challenge-tab="custom"]'),'Equation Balance uses the shared Standard / Custom challenge tabs');
    for(const type of ['missing-weight','choose-relation','find-difference']){
      assert(document.querySelector('[data-ba-challenge-type="'+type+'"]'),'Equation Balance read challenge '+type+' is available');
    }
    document.getElementById('ba-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Equation Balance challenge appears above the workbench');
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='4 + ? = 7','Missing-weight challenge shows the deterministic balanced equation with one hidden value');
    assert(document.querySelector('[data-ba-relation]').textContent.trim()==='?','Missing-weight challenge hides the diagnostic relationship shortcut');
    assert([...document.querySelectorAll('[data-ba-token]')].every(x=>x.disabled),'Read-only Equation Balance challenge freezes supplied weights');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 3'),'Missing-weight challenge reveals the deterministic answer contextually');
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='4 + 3 = 7','Reveal restores the hidden weight value');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-type="choose-relation"]').click();
    document.getElementById('ba-generate').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 ? 6','Relation challenge hides the comparison symbol');
    assert(document.querySelector('[data-ba-relation]').textContent.trim()==='?','Relation challenge also hides the verdict shortcut');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: >'),'Relation challenge reveals the deterministic greater-than answer');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-type="find-difference"]').click();
    document.getElementById('ba-generate').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='11 > 8','Difference challenge keeps the comparison model visible');
    assert(document.querySelector('[data-ba-relation]').textContent.trim()==='?','Difference challenge hides the numerical shortcut before Reveal');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 3'),'Difference challenge reveals the deterministic gap');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-cat="build"]').click();
    assert(document.querySelector('[data-ba-challenge-type="make-balance"]')&&document.querySelector('[data-ba-challenge-type="same-to-both"]'),'Both interactive balance-building challenge types are available');
    document.getElementById('ba-generate').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='5 + 2 ? 5','Make-balance challenge starts deliberately unequal without a comparison shortcut');
    assert([...document.querySelectorAll('[data-ba-token]')].every(x=>x.disabled),'Numeric Make-balance challenge protects the supplied weights');
    assert(document.querySelector('[data-ba-relation]').textContent.trim()==='?','Make-balance challenge hides the relationship');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 2'),'Make-balance reveals the exact amount needed');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-cat="build"]').click();
    document.querySelector('[data-ba-challenge-type="same-to-both"]').click();
    document.getElementById('ba-generate').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='5 = 5','Same-to-both challenge starts balanced');
    assert(document.getElementById('ba-both-value').value==='2','Same-to-both challenge preloads the requested operation');
    const stageBoth=document.querySelector('[data-ba-add-both-stage="2"]');
    assert(stageBoth&&stageBoth.textContent.trim()==='Add 2 to both sides','Same-to-both challenge exposes its exact operation directly on stage');
    stageBoth.click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='5 + 2 = 5 + 2','Same-to-both stage action preserves the equality visually');
    assert(document.querySelector('[data-ba-target-status]').textContent.includes('Added 2 to both sides'),'Same-to-both challenge validates the exact equal operation');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-ba-challenge-type="spot-false-equality"]'),'False-equality reasoning challenge is available');
    document.getElementById('ba-generate').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='4 + 3 ? 9','False-equality challenge hides the actual comparison sign');
    assert(document.querySelector('[data-ba-relation]').textContent.trim()==='?','False-equality challenge hides the relationship diagnostic');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('No. 7 is not equal to 9.'),'False-equality Reveal explains the inconsistency');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-tab="custom"]').click();
    const baSource=document.getElementById('ba-custom-answer-source');
    assert(baSource&&['left-total','right-total','difference','relation','equation','selected-value'].every(source=>[...baSource.options].some(o=>o.value===source)),'Equation Balance custom challenges expose live mathematical answer sources');
    baSource.value='difference';baSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-ba-relation]').textContent.trim()==='?','Binding a custom answer to difference hides the direct verdict shortcut');
    const baLiveBefore=document.getElementById('ba-custom-live-answer').textContent.trim();
    document.querySelector('[data-ba-token]').click();
    const baValue=document.getElementById('ba-value');
    baValue.value='5';baValue.dispatchEvent(new Event('change',{bubbles:true}));
    const baLiveAfter=document.getElementById('ba-custom-live-answer').textContent.trim();
    assert(baLiveBefore==='2'&&baLiveAfter==='1','Equation Balance custom live answer follows direct weight edits');
    baSource.value='selected-value';baSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-ba-token].is-selected strong').textContent.trim()==='?','Binding a custom answer to selected weight hides that live value');
    document.querySelector('[data-ba-workflow="export"]').click();
    let baCustomSelectedCard=null;
    const baOldCustomSelectedDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{baCustomSelectedCard=svg.cloneNode(true)};
    document.getElementById('ba-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=baOldCustomSelectedDownload;
    assert([...baCustomSelectedCard.querySelectorAll('[data-ba-export-weight-value]')].some(x=>x.textContent.trim()==='?'),'Selected-weight bound answer stays hidden in the custom pupil export');
    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.getElementById('ba-clear-challenge').click();
    assert(document.querySelector('[data-ba-equation]').textContent.trim()==='8 + 4 = 12','Ending Equation Balance challenges restores the teacher setup');

    document.querySelector('[data-ba-workflow="export"]').click();
    assert(document.getElementById('ba-copy-image')&&document.getElementById('ba-png')&&document.getElementById('ba-svg-download')&&document.getElementById('ba-print'),'Equation Balance export exposes copy, PNG, SVG and Print/PDF actions');
    let baBoardSvg=null,baBoardName='';
    const baOldBoardDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{baBoardSvg=svg.cloneNode(true);baBoardName=name};
    document.getElementById('ba-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=baOldBoardDownload;
    assert(baBoardSvg&&baBoardSvg.dataset.baExport==='equation-balance','Equation Balance board export is a deterministic SVG model');
    assert(baBoardSvg.querySelectorAll('[data-ba-export-weight]').length===3,'Equation Balance SVG preserves all current weights');
    assert(baBoardSvg.querySelector('[data-ba-export-equation]').textContent.trim()==='8 + 4 = 12','Equation Balance board SVG preserves the visible equation');
    assert(baBoardSvg.querySelector('[data-ba-export-relation]').textContent.includes('12 = 12'),'Equation Balance board SVG preserves the live relationship');
    assert(baBoardName.includes('equation-balance'),'Equation Balance board export has a reusable filename');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-cat="read"]').click();
    document.querySelector('[data-ba-challenge-type="missing-weight"]').click();
    document.getElementById('ba-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-ba-workflow="export"]').click();
    assert(document.querySelector('[data-ba-export-mode="challenge"]')?.classList.contains('is-active'),'Generated Equation Balance challenge defaults to Challenge card export');
    let baMissingCard=null;
    const baOldMissingDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{baMissingCard=svg.cloneNode(true)};
    document.getElementById('ba-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=baOldMissingDownload;
    assert(baMissingCard&&baMissingCard.querySelector('[data-ba-export-initial-state="1"]'),'Equation Balance pupil card is regenerated from the recorded challenge start');
    const baMissingValues=[...baMissingCard.querySelectorAll('[data-ba-export-weight-value]')].map(x=>x.textContent.trim());
    assert(baMissingValues.join('|')==='4|?|7','Missing-weight pupil export re-hides the hidden value after teacher Reveal');
    assert(baMissingCard.querySelector('[data-ba-export-relation]').textContent.trim()==='?','Missing-weight pupil export re-hides the relationship shortcut');
    assert(!baMissingCard.textContent.includes('Answer: 3'),'Equation Balance challenge-card export never includes the revealed answer');
    assert(baMissingCard.textContent.includes('What value is hidden by the question mark?'),'Equation Balance challenge-card export includes the pupil prompt');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-cat="read"]').click();
    document.querySelector('[data-ba-challenge-type="choose-relation"]').click();
    document.getElementById('ba-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-ba-workflow="export"]').click();
    let baRelationCard=null;
    const baOldRelationDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{baRelationCard=svg.cloneNode(true)};
    document.getElementById('ba-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=baOldRelationDownload;
    assert(baRelationCard.querySelector('[data-ba-export-equation]').textContent.trim()==='8 ? 6','Relation pupil export re-hides the comparison symbol after teacher Reveal');
    assert(baRelationCard.querySelector('[data-ba-export-relation]').textContent.trim()==='?','Relation pupil export also re-hides the verdict');

    document.querySelector('[data-ba-workflow="challenge"]').click();
    document.querySelector('[data-ba-challenge-cat="build"]').click();
    document.querySelector('[data-ba-challenge-type="make-balance"]').click();
    document.getElementById('ba-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 2'),'Teacher can reveal the make-balance answer before exporting');
    document.querySelector('[data-ba-workflow="export"]').click();
    let baBuildCard=null;
    const baOldBuildDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{baBuildCard=svg.cloneNode(true)};
    document.getElementById('ba-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=baOldBuildDownload;
    assert(baBuildCard&&baBuildCard.querySelector('[data-ba-export-initial-state="1"]'),'Interactive Equation Balance card explicitly uses the challenge start state');
    assert(baBuildCard.querySelector('[data-ba-export-equation]').textContent.trim()==='5 + 2 ? 5','Make-balance pupil card restores the original unequal problem without the comparison sign');
    assert(!baBuildCard.textContent.includes('Answer: 2')&&baBuildCard.querySelector('[data-ba-export-relation]').textContent.trim()==='?','Make-balance pupil export strips the revealed answer and verdict');

    Math.random=realBalanceRandom;
  }

  function testHundredSquareWorkbench(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.hundredSquare,'Hundred Square is registered');
    TT99Goodies.hundredSquare();

    let cells=[...document.querySelectorAll('[data-hs-index]')];
    assert(cells.length===100,'Hundred Square renders exactly 100 cells');
    assert(cells[0].textContent.trim()==='1'&&cells[99].textContent.trim()==='100','Hundred Square opens as 1–100');
    assert(document.querySelectorAll('.gd-hs-cell.is-rule').length===20,'Default multiples-of-5 rule highlights 20 cells');

    cells[41].click();
    assert(document.querySelector('[data-hs-selected="42"]'),'Clicking a cell selects the number directly');
    assert(document.querySelector('.gd-hs-selected__head strong').textContent.trim()==='42','Selected-number panel shows the chosen value');
    const relationText=[...document.querySelectorAll('.gd-hs-relation-item strong')].map(x=>x.textContent.trim()).join('|');
    assert(relationText==='41|43|32|52','Selected-number panel shows ±1 and ±10 relationships');

    cells=[...document.querySelectorAll('[data-hs-index]')];
    cells[41].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert(document.querySelector('[data-hs-selected="43"]'),'Arrow keys move the Hundred Square selection');
    const current=document.querySelector('[data-hs-index="42"]');
    current.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));
    assert(document.querySelector('[data-hs-index="42"]').classList.contains('is-marked'),'Space marks the selected number');
    document.getElementById('hs-undo').click();
    assert(!document.querySelector('[data-hs-index="42"]').classList.contains('is-marked'),'Undo removes a keyboard mark');
    document.getElementById('hs-redo').click();
    assert(document.querySelector('[data-hs-index="42"]').classList.contains('is-marked'),'Redo restores a keyboard mark');

    document.querySelector('[data-hs-interaction="mark"]').click();
    let c5=document.querySelector('[data-hs-value="5"]'),c6=document.querySelector('[data-hs-value="6"]');
    let r5=c5.getBoundingClientRect(),r6=c6.getBoundingClientRect();
    const x5=r5.left+r5.width/2,y5=r5.top+r5.height/2,x6=r6.left+r6.width/2,y6=r6.top+r6.height/2;
    pointer(c5,'pointerdown',x5,y5,181);
    pointer(document,'pointermove',x6,y6,181);
    pointer(document,'pointerup',x6,y6,181);
    assert(document.querySelector('[data-hs-value="5"]').classList.contains('is-marked')&&document.querySelector('[data-hs-value="6"]').classList.contains('is-marked'),'Paint mode can mark multiple cells in one drag');
    assert(getComputedStyle(document.querySelector('[data-hs-value="5"]')).touchAction==='none','Hundred Square paint mode reserves pointer gestures for painting');

    document.querySelector('[data-hs-interaction="hide"]').click();
    let c20=document.querySelector('[data-hs-value="20"]'),r20=c20.getBoundingClientRect(),x20=r20.left+r20.width/2,y20=r20.top+r20.height/2;
    pointer(c20,'pointerdown',x20,y20,182);
    pointer(document,'pointerup',x20,y20,182);
    c20=document.querySelector('[data-hs-value="20"]');
    assert(c20.textContent.trim()==='?'&&c20.classList.contains('is-hidden-number'),'Hide mode replaces a number with a question mark');
    assert(c20.getAttribute('aria-label')==='Hidden number','Hidden Hundred Square cell does not leak the number through its accessible label');
    assert(document.querySelector('.gd-hs-selected__head strong').textContent.trim()==='?','Hidden selected value stays hidden in the selected-number panel');
    assert(!document.querySelector('.gd-hs-relations'),'Hidden selected value does not leak through ±1 / ±10 relationships');
    document.getElementById('hs-hide-selected').click();
    assert(document.querySelector('[data-hs-value="20"]').textContent.trim()==='20','Selected hidden number can be revealed explicitly');

    document.querySelector('[data-hs-preset="0"]').click();
    cells=[...document.querySelectorAll('[data-hs-index]')];
    assert(cells[0].textContent.trim()==='0'&&cells[99].textContent.trim()==='99','0–99 preset rebuilds the full square');
    assert(document.querySelectorAll('.gd-hs-cell.is-marked').length===0&&document.querySelectorAll('.gd-hs-cell.is-hidden-number').length===0,'Changing the grid range clears stale manual marks and hidden values');

    const start=document.getElementById('hs-start');
    start.value='101';document.getElementById('hs-apply-start').click();
    cells=[...document.querySelectorAll('[data-hs-index]')];
    assert(cells[0].textContent.trim()==='101'&&cells[99].textContent.trim()==='200','Custom start supports a 101–200 square');

    document.querySelector('[data-hs-preset="1"]').click();
    const mode=document.getElementById('hs-mode');
    mode.value='prime';mode.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelectorAll('.gd-hs-cell.is-rule').length===25,'Prime-number rule highlights the 25 primes from 1 to 100');
    mode.value='even';mode.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelectorAll('.gd-hs-cell.is-rule').length===50,'Even-number rule highlights 50 cells');

    document.querySelector('[data-hs-interaction="select"]').click();
    assert(getComputedStyle(document.querySelector('[data-hs-index]')).touchAction==='pan-y','Select mode preserves vertical touch scrolling');

    TT99Goodies.hundredSquare();
    const realHundredRandom=Math.random;
    Math.random=()=>0;
    document.querySelector('[data-hs-workflow="challenge"]').click();
    assert(document.querySelector('[data-hs-challenge-tab="standard"]')&&document.querySelector('[data-hs-challenge-tab="custom"]'),'Hundred Square uses the shared Standard / Custom challenge tabs');
    for(const type of ['missing-number','one-more','one-less','ten-more','ten-less']){
      assert(document.querySelector('[data-hs-challenge-type="'+type+'"]'),'Hundred Square read challenge '+type+' is available');
    }
    document.getElementById('hs-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Hundred Square challenge appears above the grid');
    assert(document.querySelector('[data-hs-value="12"]').textContent.trim()==='?','Missing-number challenge hides the deterministic target cell');
    assert([...document.querySelectorAll('[data-hs-index]')].every(x=>x.disabled),'Read-only Hundred Square challenge freezes supplied cells');
    assert(!document.querySelector('.gd-hs-selected'),'Missing-number challenge hides the selected-number relationship panel');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 12'),'Missing-number challenge reveals the deterministic answer contextually');
    assert(document.querySelector('[data-hs-value="12"]').textContent.trim()==='12','Reveal restores the hidden target number');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-type="one-more"]').click();
    document.getElementById('hs-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('one more than 12'),'One-more challenge states the deterministic anchor');
    assert(document.querySelector('[data-hs-value="12"]').classList.contains('is-current'),'One-more challenge clearly identifies the anchor cell');
    assert(!document.querySelector('[data-hs-value="13"]').classList.contains('is-current'),'One-more challenge leaves pupils to locate the answer on the square');
    assert(!document.querySelector('.gd-hs-selected'),'One-more challenge does not leak the answer through the relationship panel');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 13'),'One-more Reveal shows the deterministic answer');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-cat="patterns"]').click();
    assert(document.querySelector('[data-hs-challenge-type="continue-pattern"]')&&document.querySelector('[data-hs-challenge-type="mark-rule"]'),'Hundred Square pattern challenge types are available');
    document.getElementById('hs-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('+2 pattern'),'Continue-pattern challenge uses the deterministic +2 step');
    assert(['1','3','5'].every(v=>document.querySelector('[data-hs-value="'+v+'"]').classList.contains('is-marked')),'Continue-pattern challenge shows the three seed marks');
    assert(!document.querySelector('[data-hs-value="7"]').classList.contains('is-marked'),'Continue-pattern challenge leaves the next term unmarked');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 7'),'Continue-pattern Reveal gives the next term');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-cat="patterns"]').click();
    document.querySelector('[data-hs-challenge-type="mark-rule"]').click();
    Math.random=()=>.4;
    document.getElementById('hs-generate').click();
    Math.random=()=>0;
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('multiples of 10'),'Mark-rule challenge deterministically asks for multiples of 10');
    assert([...document.querySelectorAll('[data-hs-index]')].every(x=>!x.disabled),'Mark-rule challenge keeps the grid directly interactive');
    assert(document.querySelector('[data-hs-target-status]').textContent.includes('press Check'),'Mark-rule starts with neutral instructions');
    document.querySelector('[data-hs-interaction="select"]').click();
    let wrongCell=document.querySelector('[data-hs-value="1"]');
    wrongCell.click();
    wrongCell=document.querySelector('[data-hs-value="1"]');
    wrongCell.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-wrong'),'Mark-rule Check rejects incorrect marks');
    document.getElementById('hs-undo').click();
    assert(!document.querySelector('[data-hs-value="1"]').classList.contains('is-marked'),'Undo removes the incorrect mark');
    for(const v of [10,20,30,40,50,60,70,80,90,100]){
      let cell=document.querySelector('[data-hs-value="'+v+'"]');
      cell.click();
      cell=document.querySelector('[data-hs-value="'+v+'"]');
      cell.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));
    }
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Mark-rule Check validates the exact completed pattern');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-hs-challenge-type="spot-wrong-mark"]'),'Hundred Square reasoning challenge is available');
    document.getElementById('hs-generate').click();
    const reasonMarks=[...document.querySelectorAll('.gd-hs-cell.is-marked')].map(el=>Number(el.dataset.hsValue));
    const wrongMarks=reasonMarks.filter(n=>n%3!==0);
    assert(reasonMarks.length===9&&wrongMarks.length===1&&wrongMarks[0]===1,'Spot-wrong-mark supplies eight correct multiples of three and one wrong mark');
    assert(!document.querySelector('[data-hs-value="1"]').classList.contains('is-current'),'Spot-wrong-mark does not outline the answer cell');
    assert(document.querySelector('.gd-hs-cell.is-current.is-marked'),'Reasoning challenge selects a neutral marked cell');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 1'),'Spot-wrong-mark Reveal identifies the incorrect mark');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-tab="custom"]').click();
    const hsSource=document.getElementById('hs-custom-answer-source');
    assert(hsSource&&['selected-value','one-more','ten-more','marked-count','hidden-count'].every(source=>[...hsSource.options].some(o=>o.value===source)),'Hundred Square custom challenges expose useful live grid answer sources');
    hsSource.value='selected-value';hsSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('.gd-hs-selected'),'Binding a custom answer to the selected number hides the selected-number panel');
    const hsBoundCell=document.querySelector('.gd-hs-cell.is-current'),hsBoundValue=hsBoundCell.dataset.hsValue;
    assert(document.getElementById('hs-custom-live-answer').textContent.trim()===hsBoundValue,'Selected-value custom answer matches the currently selected cell');
    assert(hsBoundCell.textContent.trim()==='?'&&hsBoundCell.getAttribute('aria-label')==='Hidden number','Selected-value binding hides the answer cell itself without an accessibility leak');
    document.querySelector('[data-hs-value="20"]').click();
    assert(document.getElementById('hs-custom-live-answer').textContent.trim()==='20','Selected-value custom answer follows direct cell selection');
    assert(document.querySelector('[data-hs-value="20"]').textContent.trim()==='?'&&document.querySelector('[data-hs-value="'+hsBoundValue+'"]').textContent.trim()===hsBoundValue,'Bound hidden cell follows the current selection dynamically');

    hsSource.value='marked-count';hsSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-hs-value="20"]').textContent.trim()==='20','Switching to a non-cell answer source restores the previously bound cell');
    const hsMarkCount=document.querySelectorAll('.gd-hs-cell.is-marked').length;
    assert(document.getElementById('hs-custom-live-answer').textContent.trim()===String(hsMarkCount),'Marked-count custom answer reflects the current marked set');
    let extraCell=[...document.querySelectorAll('[data-hs-value]')].find(cell=>!cell.classList.contains('is-marked'));
    const extraValue=extraCell.dataset.hsValue;
    extraCell.click();
    extraCell=document.querySelector('[data-hs-value="'+extraValue+'"]');
    extraCell.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));
    assert(document.getElementById('hs-custom-live-answer').textContent.trim()===String(hsMarkCount+1),'Marked-count custom answer updates after a direct mark');

    document.getElementById('hs-clear-challenge').click();
    assert(document.querySelector('[data-hs-value="1"]').textContent.trim()==='1'&&document.querySelector('[data-hs-value="100"]').textContent.trim()==='100','Ending Hundred Square challenges restores the teacher grid');
    assert(document.querySelectorAll('.gd-hs-cell.is-rule').length===20,'Ending Hundred Square challenges restores the teacher pattern highlight');

    document.querySelector('[data-hs-workflow="export"]').click();
    assert(document.getElementById('hs-copy-image')&&document.getElementById('hs-png')&&document.getElementById('hs-svg-download')&&document.getElementById('hs-print'),'Hundred Square export exposes copy, PNG, SVG and Print/PDF actions');
    let hsBoardSvg=null,hsBoardName='';
    const hsOldBoardDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{hsBoardSvg=svg.cloneNode(true);hsBoardName=name};
    document.getElementById('hs-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=hsOldBoardDownload;
    assert(hsBoardSvg&&hsBoardSvg.dataset.hsExport==='hundred-square','Hundred Square board export is a deterministic SVG grid');
    assert(hsBoardSvg.querySelectorAll('[data-hs-export-cell]').length===100,'Hundred Square SVG preserves all 100 cells');
    assert(hsBoardSvg.querySelector('[data-hs-export-cell-text="0"]').textContent.trim()==='1'&&hsBoardSvg.querySelector('[data-hs-export-cell-text="99"]').textContent.trim()==='100','Hundred Square board SVG preserves the full 1–100 range');
    assert(hsBoardSvg.querySelectorAll('[data-hs-export-rule="1"]').length===20,'Hundred Square board SVG preserves the multiples-of-5 rule highlight');
    assert(hsBoardName.includes('hundred-square-1-100'),'Hundred Square board export has a useful range-based filename');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-cat="read"]').click();
    document.querySelector('[data-hs-challenge-type="missing-number"]').click();
    document.getElementById('hs-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-hs-workflow="export"]').click();
    assert(document.querySelector('[data-hs-export-mode="challenge"]')?.classList.contains('is-active'),'Generated Hundred Square challenge defaults to Challenge card export');
    let hsMissingCard=null;
    const hsOldMissingDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{hsMissingCard=svg.cloneNode(true)};
    document.getElementById('hs-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=hsOldMissingDownload;
    assert(hsMissingCard&&hsMissingCard.querySelectorAll('[data-hs-paper-value]').length>0,'Hundred Square pupil card contains the original printed grid');
    assert(hsMissingCard.querySelectorAll('[data-hs-paper-value]').length>=10,'Missing-number pupil card retains neighbouring numbers');
    assert(hsMissingCard.querySelector('[data-hs-paper-value="11"]').textContent.trim()==='?','Missing-number pupil export re-hides the target after teacher Reveal');
    assert(!hsMissingCard.querySelector('[data-hs-export-value]'),'Hundred Square SVG does not store hidden answers in per-cell value metadata');
    assert(!hsMissingCard.textContent.includes('Answer: 12'),'Hundred Square pupil card never includes the revealed answer label');
    assert(hsMissingCard.textContent.includes('What number is hidden')&&/hundred square|this part/.test(hsMissingCard.textContent),'Hundred Square challenge-card export includes the pupil prompt');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-cat="read"]').click();
    document.querySelector('[data-hs-challenge-type="one-more"]').click();
    document.getElementById('hs-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-hs-workflow="export"]').click();
    let hsRelationCard=null;
    const hsOldRelationDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{hsRelationCard=svg.cloneNode(true)};
    document.getElementById('hs-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=hsOldRelationDownload;
    assert(hsRelationCard.querySelector('[data-hs-paper-index="11"] rect').getAttribute('stroke')==='#147d75','Relationship pupil card preserves the anchor selection');
    assert(hsRelationCard.querySelector('[data-hs-paper-value="12"]').textContent.trim()==='13','Relationship pupil export retains the ordinary number grid without marking the answer');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-cat="patterns"]').click();
    document.querySelector('[data-hs-challenge-type="mark-rule"]').click();
    Math.random=()=>.4;
    document.getElementById('hs-generate').click();
    Math.random=()=>0;
    document.querySelector('[data-hs-interaction="select"]').click();
    for(const v of [10,20]){
      let cell=document.querySelector('[data-hs-value="'+v+'"]');
      cell.click();
      cell=document.querySelector('[data-hs-value="'+v+'"]');
      cell.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));
    }
    assert(document.querySelectorAll('.gd-hs-cell.is-marked').length===2,'Teacher can trial marks before exporting an interactive Hundred Square challenge');
    document.querySelector('[data-hs-workflow="export"]').click();
    let hsMarkCard=null;
    const hsOldMarkDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{hsMarkCard=svg.cloneNode(true)};
    document.getElementById('hs-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=hsOldMarkDownload;
    assert(hsMarkCard.querySelectorAll('[data-hs-paper-value]').length===100,'Interactive Hundred Square challenge export preserves the full original grid');
    assert(hsMarkCard.querySelectorAll('[data-hs-paper-mark]').length===0,'Mark-rule pupil card strips the teacher trial solution marks');
    assert(hsMarkCard.textContent.includes('Circle all multiples of 10'),'Mark-rule pupil card retains the task prompt');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-cat="reason"]').click();
    document.querySelector('[data-hs-challenge-type="spot-wrong-mark"]').click();
    document.getElementById('hs-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-hs-workflow="export"]').click();
    let hsReasonCard=null;
    const hsOldReasonDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{hsReasonCard=svg.cloneNode(true)};
    document.getElementById('hs-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=hsOldReasonDownload;
    assert(hsReasonCard.querySelectorAll('[data-hs-paper-mark]').length===9,'Reasoning pupil card preserves eight correct marks and one incorrect mark');
    assert(hsReasonCard.querySelector('[data-hs-paper-index="0"] [data-hs-paper-mark]')&&hsReasonCard.querySelector('[data-hs-paper-value="0"]').textContent.trim()==='1','Reasoning pupil card retains the supplied wrong mark');
    assert(!hsReasonCard.querySelector('[data-hs-paper-answer]'),'Reasoning pupil export does not highlight the answer');
    assert(!hsReasonCard.textContent.includes('Answer: 1'),'Reasoning pupil export does not leak the revealed wrong-mark answer');

    document.querySelector('[data-hs-workflow="challenge"]').click();
    document.querySelector('[data-hs-challenge-tab="custom"]').click();
    const hsExportSource=document.getElementById('hs-custom-answer-source');
    hsExportSource.value='selected-value';hsExportSource.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('[data-hs-value="20"]').click();
    document.querySelector('[data-hs-workflow="export"]').click();
    let hsCustomCard=null;
    const hsOldCustomDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{hsCustomCard=svg.cloneNode(true)};
    document.getElementById('hs-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=hsOldCustomDownload;
    assert(!hsCustomCard.querySelector('[data-hs-export-initial-state="1"]'),'Custom Hundred Square card exports the current live grid rather than a Standard start snapshot');
    assert(hsCustomCard.querySelector('[data-hs-export-cell-text="19"]').textContent.trim()==='?','Custom selected-value pupil export hides the bound answer cell');
    assert(hsCustomCard.querySelector('[data-hs-export-cell="19"]').getAttribute('data-hs-export-hidden')==='1','Custom bound answer cell is explicitly hidden in the vector artifact');

    Math.random=realHundredRandom;
  }

  function testMultiplicationGridWorkbench(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.multiplicationGrid,'Multiplication Grid is registered');
    TT99Goodies.multiplicationGrid();

    let cells=[...document.querySelectorAll('[data-mg-cell]')];
    assert(cells.length===144,'Multiplication Grid opens as a 12 × 12 product grid');
    assert(document.querySelectorAll('.gd-mg-cell.is-focus').length===23,'Default 6-times-table focus highlights its row and column');
    assert(document.querySelector('[data-mg-cell="6-4"]').classList.contains('is-current'),'Multiplication Grid opens with 6 × 4 selected');
    assert(document.querySelector('[data-mg-cell="4-6"]').classList.contains('is-commutative'),'Selected fact highlights its commutative partner');
    assert(document.querySelector('.gd-mg-selected__head strong').textContent.trim()==='6 × 4 = 24','Selected-product panel shows the multiplication fact');
    const facts=[...document.querySelectorAll('.gd-mg-facts strong')].map(x=>x.textContent.trim()).join('|');
    assert(facts==='4 × 6 = 24|24 ÷ 6 = 4|24 ÷ 4 = 6','Selected-product panel shows commutative and inverse division facts');

    document.querySelector('[data-mg-focus="7"]').click();
    assert(Number(document.getElementById('mg-focus').value)===7,'Clicking a row/column header changes the focused times table');
    assert(document.querySelectorAll('.gd-mg-cell.is-focus').length===23,'Header focus continues to highlight one complete row and column');

    document.querySelector('[data-mg-cell="3-5"]').click();
    assert(document.querySelector('[data-mg-cell="3-5"]').classList.contains('is-current'),'Clicking a product selects it directly');
    assert(document.querySelector('[data-mg-cell="5-3"]').classList.contains('is-commutative'),'Direct selection updates the mirrored commutative highlight');

    let selected=document.querySelector('[data-mg-cell="3-5"]');
    selected.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert(document.querySelector('[data-mg-cell="3-6"]').classList.contains('is-current'),'Arrow keys move the selected product around the grid');
    selected=document.querySelector('[data-mg-cell="3-6"]');
    selected.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));
    assert(document.querySelector('[data-mg-cell="3-6"]').classList.contains('is-hidden-product'),'Space hides the selected product');
    assert(document.querySelector('[data-mg-cell="6-3"]').classList.contains('is-hidden-product'),'Commutative partner hides together by default');
    assert(document.querySelector('[data-mg-cell="3-6"]').textContent.trim()==='?'&&document.querySelector('[data-mg-cell="6-3"]').textContent.trim()==='?','Neither commutative cell reveals the hidden product');
    assert(!document.querySelector('.gd-mg-selected').textContent.includes('18'),'Selected fact panel does not leak a hidden product through related facts');

    document.getElementById('mg-undo').click();
    assert(!document.querySelector('[data-mg-cell="3-6"]').classList.contains('is-hidden-product')&&!document.querySelector('[data-mg-cell="6-3"]').classList.contains('is-hidden-product'),'Undo restores both commutative products');
    document.getElementById('mg-redo').click();
    assert(document.querySelector('[data-mg-cell="3-6"]').classList.contains('is-hidden-product')&&document.querySelector('[data-mg-cell="6-3"]').classList.contains('is-hidden-product'),'Redo re-hides both commutative products');
    document.getElementById('mg-toggle-selected').click();
    assert(!document.querySelector('[data-mg-cell="3-6"]').classList.contains('is-hidden-product'),'Contextual Reveal restores the selected product');

    const pair=document.getElementById('mg-pair');
    pair.checked=false;pair.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('[data-mg-cell="2-3"]').click();
    let independent=document.querySelector('[data-mg-cell="2-3"]');
    independent.dispatchEvent(new KeyboardEvent('keydown',{key:'h',bubbles:true}));
    assert(document.querySelector('[data-mg-cell="2-3"]').classList.contains('is-hidden-product'),'Independent mode still hides the chosen product');
    assert(!document.querySelector('[data-mg-cell="3-2"]').classList.contains('is-hidden-product'),'Turning pair mode off leaves the commutative partner visible');
    document.getElementById('mg-undo').click();
    const pairAgain=document.getElementById('mg-pair');
    pairAgain.checked=true;pairAgain.dispatchEvent(new Event('change',{bubbles:true}));

    document.querySelector('[data-mg-interaction="hide"]').click();
    let c24=document.querySelector('[data-mg-cell="2-4"]'),c25=document.querySelector('[data-mg-cell="2-5"]');
    const r24=c24.getBoundingClientRect(),r25=c25.getBoundingClientRect();
    const x24=r24.left+r24.width/2,y24=r24.top+r24.height/2,x25=r25.left+r25.width/2,y25=r25.top+r25.height/2;
    pointer(c24,'pointerdown',x24,y24,191);
    pointer(document,'pointermove',x25,y25,191);
    pointer(document,'pointerup',x25,y25,191);
    assert(document.querySelector('[data-mg-cell="2-4"]').classList.contains('is-hidden-product')&&document.querySelector('[data-mg-cell="2-5"]').classList.contains('is-hidden-product'),'Paint mode hides multiple products in one drag');
    assert(document.querySelector('[data-mg-cell="4-2"]').classList.contains('is-hidden-product')&&document.querySelector('[data-mg-cell="5-2"]').classList.contains('is-hidden-product'),'Paint mode also hides paired commutative products');
    assert(getComputedStyle(document.querySelector('[data-mg-cell="2-4"]')).touchAction==='none','Paint mode reserves touch gestures for hide/reveal painting');

    document.querySelector('[data-mg-interaction="select"]').click();
    assert(getComputedStyle(document.querySelector('[data-mg-cell]')).touchAction!=='none','Select mode preserves normal touch scrolling');

    let sizeInput=document.getElementById('mg-size');
    sizeInput.value='5';sizeInput.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelectorAll('[data-mg-cell]').length===25,'Grid size can be reduced directly to 5 × 5');
    assert(!document.querySelector('[data-mg-cell="6-3"]'),'Shrinking the grid removes out-of-range cells and stale hidden state safely');

    sizeInput=document.getElementById('mg-size');
    sizeInput.value='12';sizeInput.dispatchEvent(new Event('change',{bubbles:true}));
    document.getElementById('mg-show').click();
    assert(document.querySelectorAll('.gd-mg-cell.is-hidden-product').length===0,'Show all reveals every hidden product');

    TT99Goodies.multiplicationGrid();
    const realMgRandom=Math.random;
    let mgDraw=0;Math.random=()=>[0,.1,.75,0][mgDraw++]??0;
    document.querySelector('[data-mg-workflow="challenge"]').click();
    assert(document.querySelector('[data-mg-challenge-tab="standard"]')&&document.querySelector('[data-mg-challenge-tab="custom"]'),'Multiplication Grid uses the shared Standard / Custom challenge tabs');
    assert(document.querySelector('[data-mg-challenge-type="missing-product"]')&&document.querySelector('[data-mg-challenge-type="select-fact"]'),'Multiplication Grid read-and-locate challenges are available');
    mgDraw=0;document.getElementById('mg-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Multiplication Grid challenge appears above the grid');
    assert(document.querySelector('[data-mg-cell="2-3"]').textContent.trim()==='?','Missing-product challenge hides the deterministic 2 × 3 product');
    assert(document.querySelector('[data-mg-cell="3-2"]').textContent.trim()==='?','Missing-product challenge also hides its commutative partner');
    assert([...document.querySelectorAll('[data-mg-cell]')].every(x=>x.disabled),'Read-only Multiplication Grid challenge freezes supplied product cells');
    assert(!document.querySelector('.gd-mg-selected'),'Missing-product challenge hides the fact-family panel');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 6'),'Missing-product challenge reveals the deterministic answer contextually');
    assert(document.querySelector('[data-mg-cell="2-3"]').textContent.trim()==='6','Reveal restores the hidden product');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-type="select-fact"]').click();
    mgDraw=0;document.getElementById('mg-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('2 × 3'),'Select-fact challenge states the deterministic target fact');
    assert([...document.querySelectorAll('[data-mg-cell]')].every(x=>!x.disabled),'Select-fact challenge keeps product cells interactive');
    assert(document.querySelector('[data-mg-target-status]').textContent.includes('Select the matching'),'Select-fact challenge starts without identifying the target cell');
    document.querySelector('[data-mg-cell="2-3"]').click();
    assert(document.querySelector('[data-mg-cell="2-3"]').classList.contains('is-current'),'Pupil can select the requested fact directly');
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Select-fact challenge validates the exact requested cell after Check');
    let targetCell=document.querySelector('[data-mg-cell="2-3"]');
    targetCell.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));
    assert(!document.querySelector('[data-mg-cell="2-3"]').classList.contains('is-hidden-product'),'Select-only challenge does not let Space accidentally hide the answer');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-cat="connections"]').click();
    assert(document.querySelector('[data-mg-challenge-type="missing-factor"]')&&document.querySelector('[data-mg-challenge-type="commutative-fact"]')&&document.querySelector('[data-mg-challenge-type="related-division"]'),'Multiplication Grid fact-family challenge types are available');
    document.querySelector('[data-mg-challenge-type="missing-factor"]').click();
    mgDraw=0;document.getElementById('mg-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('2 × ? = 6'),'Missing-factor challenge states the deterministic fact');
    assert(document.querySelector('[data-mg-cell="2-3"]').textContent.trim()==='6','Missing-factor challenge leaves the supporting product grid readable');
    assert(!document.querySelector('.gd-mg-selected'),'Missing-factor challenge hides the selected fact panel');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 3'),'Missing-factor Reveal gives the deterministic factor');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-cat="connections"]').click();
    document.querySelector('[data-mg-challenge-type="commutative-fact"]').click();
    mgDraw=0;document.getElementById('mg-generate').click();
    assert(document.querySelector('[data-mg-cell="2-3"]').classList.contains('is-current')&&document.querySelector('[data-mg-cell="3-2"]').classList.contains('is-commutative'),'Commutative challenge visually pairs the two reversed facts');
    assert(!document.querySelector('.gd-mg-selected'),'Commutative challenge hides the panel that would state the answer');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 3 × 2 = 6'),'Commutative Reveal gives the reversed fact');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-cat="connections"]').click();
    document.querySelector('[data-mg-challenge-type="related-division"]').click();
    mgDraw=0;document.getElementById('mg-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('6 ÷ 2 = ?'),'Related-division challenge uses the deterministic multiplication fact');
    assert(!document.querySelector('.gd-mg-selected'),'Related-division challenge hides inverse facts from the selected panel');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 3'),'Related-division Reveal gives the missing quotient');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-mg-challenge-type="spot-error"]'),'Multiplication Grid reasoning challenge is available');
    mgDraw=0;document.getElementById('mg-generate').click();
    assert(document.querySelector('[data-mg-cell="2-3"]').textContent.trim()==='7','Spot-error challenge deliberately shows the wrong product in the target row');
    assert(document.querySelector('[data-mg-cell="3-2"]').textContent.trim()==='6','Commutative partner remains correct so pupils can use structure to diagnose the error');
    assert(!document.querySelector('[data-mg-cell="2-3"]').classList.contains('is-current'),'Spot-error challenge does not outline the incorrect cell');
    assert(document.querySelector('[data-mg-cell="2-3"]').getAttribute('aria-label').includes('equals 7'),'Incorrect display does not leak the true product through its accessibility label');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 2 × 3 = 6'),'Spot-error Reveal states the corrected fact');
    assert(document.querySelector('[data-mg-cell="2-3"]').textContent.trim()==='6','Spot-error Reveal restores the true product');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-tab="custom"]').click();
    const mgSource=document.getElementById('mg-custom-answer-source');
    assert(mgSource&&['selected-product','selected-fact','commutative-fact','division-row','division-col','hidden-count'].every(source=>[...mgSource.options].some(o=>o.value===source)),'Multiplication Grid custom challenges expose useful live fact-family answer sources');
    mgSource.value='selected-product';mgSource.dispatchEvent(new Event('change',{bubbles:true}));
    const mgBoundCell=document.querySelector('.gd-mg-cell.is-current'),mgBoundFactors=mgBoundCell.dataset.mgCell.split('-').map(Number);
    assert(mgBoundCell.textContent.trim()==='?','Binding a custom answer to selected product hides the selected cell on the grid');
    assert(!document.querySelector('.gd-mg-selected'),'Selected-product binding hides the fact-family panel');
    assert(document.getElementById('mg-custom-live-answer').textContent.trim()===String(mgBoundFactors[0]*mgBoundFactors[1]),'Selected-product custom answer matches the actual selected cell');
    document.querySelector('[data-mg-cell="4-5"]').click();
    assert(document.getElementById('mg-custom-live-answer').textContent.trim()==='20','Selected-product custom answer follows direct grid selection');
    assert(document.querySelector('[data-mg-cell="4-5"]').textContent.trim()==='?','Newly selected bound product is hidden live');

    mgSource.value='commutative-fact';mgSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('mg-custom-live-answer').textContent.trim()==='5 × 4 = 20','Commutative custom answer follows the selected fact');
    assert(!document.querySelector('.gd-mg-selected'),'Commutative binding hides the fact-family shortcut');
    assert(document.querySelector('[data-mg-cell="4-5"]').textContent.trim()==='20','Changing away from selected-product binding restores the visible product');

    mgSource.value='hidden-count';mgSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('mg-custom-live-answer').textContent.trim()==='0','Hidden-count custom answer starts from the current hidden set');
    targetCell=document.querySelector('[data-mg-cell="4-5"]');
    targetCell.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));
    assert(document.getElementById('mg-custom-live-answer').textContent.trim()==='2','Hidden-count custom answer updates when a commutative pair is hidden');

    document.getElementById('mg-clear-challenge').click();
    assert(document.querySelector('[data-mg-cell="6-4"]').classList.contains('is-current'),'Ending Multiplication Grid challenges restores the teacher-selected fact');
    assert(document.querySelectorAll('.gd-mg-cell.is-hidden-product').length===0,'Ending Multiplication Grid challenges restores the teacher hidden-product state');

    document.querySelector('[data-mg-workflow="export"]').click();
    assert(document.getElementById('mg-copy-image')&&document.getElementById('mg-png')&&document.getElementById('mg-svg-download')&&document.getElementById('mg-print'),'Multiplication Grid export exposes copy, PNG, SVG and Print/PDF actions');
    let mgBoardSvg=null,mgBoardName='';
    const mgOldBoardDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{mgBoardSvg=svg.cloneNode(true);mgBoardName=name};
    document.getElementById('mg-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=mgOldBoardDownload;
    assert(mgBoardSvg&&mgBoardSvg.dataset.mgExport==='multiplication-grid','Multiplication Grid board export is a deterministic SVG grid');
    assert(mgBoardSvg.querySelectorAll('[data-mg-export-cell]').length===144,'Multiplication Grid SVG preserves every product cell');
    assert(mgBoardSvg.querySelector('[data-mg-export-cell="6-4"]').getAttribute('data-mg-export-selected')==='1','Multiplication Grid SVG preserves the selected fact');
    assert(mgBoardSvg.querySelector('[data-mg-export-cell="4-6"]').getAttribute('data-mg-export-commutative')==='1','Multiplication Grid SVG preserves the commutative partner');
    assert(mgBoardSvg.querySelector('[data-mg-export-cell-text="6-4"]').textContent.trim()==='24','Multiplication Grid SVG preserves visible products');
    assert(mgBoardName.includes('multiplication-grid-12x12'),'Multiplication Grid board export has a reusable size-specific filename');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-cat="read"]').click();
    document.querySelector('[data-mg-challenge-type="missing-product"]').click();
    mgDraw=0;document.getElementById('mg-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-mg-workflow="export"]').click();
    assert(document.querySelector('[data-mg-export-mode="challenge"]')?.classList.contains('is-active'),'Generated Multiplication Grid challenge defaults to Challenge card export');
    let mgMissingCard=null;
    const mgOldMissingDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{mgMissingCard=svg.cloneNode(true)};
    document.getElementById('mg-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=mgOldMissingDownload;
    assert(mgMissingCard&&mgMissingCard.querySelectorAll('[data-mg-paper-blank]').length===2,'Multiplication Grid pupil card is regenerated with both original blanks');
    assert(mgMissingCard.querySelector('[data-mg-paper-value="2-3"]').textContent.trim()===''&&mgMissingCard.querySelector('[data-mg-paper-value="3-2"]').textContent.trim()==='','Missing-product pupil export blanks both commutative products after teacher Reveal');
    assert(!mgMissingCard.textContent.includes('Answer: 6'),'Multiplication Grid challenge-card export never includes the revealed answer');
    assert(mgMissingCard.textContent.includes('Complete the blank product 2 × 3'),'Multiplication Grid challenge card includes the pupil prompt');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-cat="read"]').click();
    document.querySelector('[data-mg-challenge-type="select-fact"]').click();
    mgDraw=0;document.getElementById('mg-generate').click();
    document.querySelector('[data-mg-cell="2-3"]').click();
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Teacher can test the interactive select-fact challenge before export after Check');
    document.querySelector('[data-mg-workflow="export"]').click();
    let mgSelectCard=null;
    const mgOldSelectDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{mgSelectCard=svg.cloneNode(true)};
    document.getElementById('mg-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=mgOldSelectDownload;
    assert(mgSelectCard.querySelectorAll('[data-mg-paper-cell]').length===144,'Select-fact pupil card contains the full grid');
    assert(mgSelectCard.querySelector('[data-mg-paper-cell="2-3"] rect').getAttribute('stroke')==='#a9bdc1','Select-fact pupil export does not highlight the teacher tested selection');
    assert(mgSelectCard.textContent.includes('Circle the cell in row 2, column 3'),'Select-fact pupil card keeps the target instruction');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-cat="reason"]').click();
    document.querySelector('[data-mg-challenge-type="spot-error"]').click();
    mgDraw=0;document.getElementById('mg-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-mg-workflow="export"]').click();
    let mgErrorCard=null;
    const mgOldErrorDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{mgErrorCard=svg.cloneNode(true)};
    document.getElementById('mg-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=mgOldErrorDownload;
    assert(mgErrorCard.querySelector('[data-mg-paper-cell="2-3"]').getAttribute('data-mg-paper-error')==='1','Spot-error pupil export restores the deliberate incorrect product after teacher Reveal');
    assert(mgErrorCard.querySelector('[data-mg-paper-value="2-3"]').textContent.trim()==='7','Spot-error pupil card keeps the incorrect displayed value');
    assert(!mgErrorCard.querySelector('[data-mg-paper-cell="3-2"]'),'Spot-error paper extract retains the relevant row only');
    assert(!mgErrorCard.textContent.includes('Answer: 2 × 3 = 6'),'Spot-error pupil export does not include the revealed correction');

    document.querySelector('[data-mg-workflow="challenge"]').click();
    document.querySelector('[data-mg-challenge-tab="custom"]').click();
    const mgExportSource=document.getElementById('mg-custom-answer-source');
    mgExportSource.value='selected-product';mgExportSource.dispatchEvent(new Event('change',{bubbles:true}));
    const mgCustomKey=document.querySelector('.gd-mg-cell.is-current').dataset.mgCell;
    document.querySelector('[data-mg-workflow="export"]').click();
    let mgCustomCard=null;
    const mgOldCustomDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{mgCustomCard=svg.cloneNode(true)};
    document.getElementById('mg-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=mgOldCustomDownload;
    assert(mgCustomCard.querySelector('[data-mg-export-cell-text="'+mgCustomKey+'"]').textContent.trim()==='?','Custom selected-product pupil export keeps the bound product hidden');
    assert(!mgCustomCard.textContent.includes('Answer: 1'),'Custom Multiplication Grid pupil export does not leak its bound answer');

    Math.random=realMgRandom;
  }

  function testTimesTableVisualWorkbench(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.timesTableVisual,'Times-table Visualiser is registered');
    TT99Goodies.timesTableVisual();

    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='4 × 6 = 24','Times-table Visualiser opens on 4 × 6 = 24');
    assert(document.querySelectorAll('[data-tv-group]').length===4,'Default model contains four equal groups');
    assert([...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===6),'Every default group contains six items');
    assert(document.querySelector('[data-tv-repeated]').textContent.trim()==='6 + 6 + 6 + 6 = 24','Repeated addition is linked to the equal-groups model');
    assert(document.querySelector('[data-tv-commutative]').textContent.trim()==='6 × 4 = 24','Commutative fact is linked to the model');
    assert(document.querySelector('[data-tv-division-a]').textContent.trim()==='24 ÷ 4 = 6','First inverse division fact is linked to the model');
    assert(document.querySelector('[data-tv-division-b]').textContent.trim()==='24 ÷ 6 = 4','Second inverse division fact is linked to the model');

    document.querySelector('[data-tv-group="1"]').click();
    assert(document.querySelector('[data-tv-selected="1"]'),'A group can be selected directly');
    assert(document.querySelector('.gd-tv-selected strong').textContent.includes('Group 2 · 6 items'),'Selected-group panel identifies the chosen equal group');

    document.getElementById('tv-duplicate').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='5 × 6 = 30','Duplicating a selected group increases the number of equal groups');
    assert(document.querySelectorAll('[data-tv-group]').length===5,'Duplicating creates one additional group');
    document.getElementById('tv-undo').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='4 × 6 = 24','Undo restores the previous equal-groups model');
    document.getElementById('tv-redo').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='5 × 6 = 30','Redo reapplies the duplicated group');
    document.getElementById('tv-delete').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='4 × 6 = 24','Deleting a selected group reduces the group count by one');

    document.getElementById('tv-items-plus').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='4 × 7 = 28','Direct item stepper changes every equal group together');
    assert([...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===7),'Changing items per group updates every group equally');
    document.getElementById('tv-groups-minus').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='3 × 7 = 21','Direct group stepper changes the number of groups');

    document.getElementById('tv-swap').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='7 × 3 = 21','Swap factors reverses the equal-groups interpretation');
    assert(document.querySelectorAll('[data-tv-group]').length===7,'Swap factors turns the former group size into the group count');
    assert([...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===3),'Swap factors turns the former group count into items per group');
    assert(document.querySelector('[data-tv-commutative]').textContent.trim()==='3 × 7 = 21','Commutative readout reverses after factor swap while preserving the product');

    document.getElementById('tv-reset').click();
    let group=document.querySelector('[data-tv-group="0"]');
    group.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert(document.querySelector('[data-tv-selected="1"]'),'Arrow keys move the selected equal group');
    group=document.querySelector('[data-tv-group="1"]');
    group.dispatchEvent(new KeyboardEvent('keydown',{key:'d',bubbles:true}));
    assert(document.querySelectorAll('[data-tv-group]').length===5,'D duplicates the selected group from the keyboard');
    group=document.querySelector('[data-tv-group="2"]');
    group.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));
    assert(document.querySelectorAll('[data-tv-group]').length===4,'Delete removes the selected group from the keyboard');

    document.getElementById('tv-add-group').click();
    assert(document.querySelectorAll('[data-tv-group]').length===5,'Add group tile extends the equal-groups model directly');
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='5 × 6 = 30','Add group updates the multiplication equation');

    let a=document.getElementById('tv-a'),b=document.getElementById('tv-b');
    a.value='8';a.dispatchEvent(new Event('change',{bubbles:true}));
    b=document.getElementById('tv-b');b.value='4';b.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='8 × 4 = 32','Quick setup can build an exact equal-groups fact');
    assert(document.querySelectorAll('[data-tv-jump]').length===8,'Equal-jumps view follows the group count');
    assert(document.querySelector('[data-tv-repeated]').textContent.trim()==='4 + 4 + 4 + 4 + 4 + 4 + 4 + 4 = 32','Repeated addition follows quick setup');

    const repeated=document.getElementById('tv-show-repeated');
    repeated.checked=false;repeated.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('[data-tv-repeated]'),'Repeated-addition view can be hidden to reduce visual density');
    const jumps=document.getElementById('tv-show-jumps');
    jumps.checked=false;jumps.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('.gd-tv-jump-section'),'Equal-jumps view can be hidden independently');
    const family=document.getElementById('tv-show-family');
    family.checked=false;family.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('.gd-tv-fact-family'),'Fact-family view can be hidden independently');

    document.getElementById('tv-undo').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='8 × 6 = 48','Undo steps back through the most recent quick-setup factor edit');
    document.getElementById('tv-undo').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='5 × 6 = 30','A second Undo restores the model before quick setup');

    TT99Goodies.timesTableVisual();
    const realTvRandom=Math.random;
    Math.random=()=>0;
    document.querySelector('[data-tv-workflow="challenge"]').click();
    assert(document.querySelector('[data-tv-challenge-tab="standard"]')&&document.querySelector('[data-tv-challenge-tab="custom"]'),'Times-table Visualiser uses the shared Standard / Custom challenge tabs');
    assert(document.querySelector('[data-tv-challenge-type="find-total"]'),'Find-total challenge is available');
    document.getElementById('tv-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Times-table challenge appears above the equal-groups model');
    assert(document.querySelectorAll('[data-tv-group]').length===3&&[...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===4),'Find-total challenge builds the deterministic 3 groups of 4 model');
    assert(!document.querySelector('[data-tv-equation]'),'Find-total challenge omits the multiplication equation');
    assert(!document.querySelector('[data-tv-repeated]'),'Find-total challenge omits the repeated-addition total');
    assert(!document.querySelector('[data-tv-commutative]')&&!document.querySelector('[data-tv-division-a]'),'Find-total challenge omits fact-family shortcuts');
    assert(!document.querySelector('.gd-tv-jump-section'),'Find-total challenge hides equal-jump endpoint shortcuts');
    assert([...document.querySelectorAll('[data-tv-group]')].every(g=>g.disabled),'Read-only equal-groups challenge freezes supplied groups');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 12'),'Find-total challenge reveals the deterministic answer');
    assert(!document.querySelector('[data-tv-equation]'),'Reveal keeps the focused groups and shows the answer in the banner');

    document.querySelector('[data-tv-workflow="challenge"]').click();
    document.querySelector('[data-tv-challenge-cat="connections"]').click();
    assert(document.querySelector('[data-tv-challenge-type="write-repeated"]')&&document.querySelector('[data-tv-challenge-type="commutative-fact"]')&&document.querySelector('[data-tv-challenge-type="related-division"]'),'Times-table fact-connection challenge types are available');
    document.querySelector('[data-tv-challenge-type="write-repeated"]').click();
    document.getElementById('tv-generate').click();
    assert(document.querySelectorAll('[data-tv-group]').length===3&&[...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===4),'Repeated-addition challenge keeps the equal groups visible');
    assert(!document.querySelector('[data-tv-repeated]'),'Repeated-addition challenge omits the exact target statement');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 4 + 4 + 4 = 12'),'Repeated-addition Reveal gives the deterministic statement');
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('4 + 4 + 4 = 12'),'Reveal displays the linked repeated addition in the banner');

    document.querySelector('[data-tv-workflow="challenge"]').click();
    document.querySelector('[data-tv-challenge-cat="connections"]').click();
    document.querySelector('[data-tv-challenge-type="commutative-fact"]').click();
    document.getElementById('tv-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('3 × 4 = 12'),'Commutative challenge keeps the original fact in the prompt');
    assert(!document.querySelector('[data-tv-commutative]'),'Commutative challenge omits its reversed fact shortcut');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 4 × 3 = 12'),'Commutative Reveal gives the reversed fact');

    document.querySelector('[data-tv-workflow="challenge"]').click();
    document.querySelector('[data-tv-challenge-cat="connections"]').click();
    document.querySelector('[data-tv-challenge-type="related-division"]').click();
    document.getElementById('tv-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('12 ÷ 3 = ?'),'Related-division challenge uses the deterministic 3 × 4 model');
    assert(!document.querySelector('[data-tv-division-a]'),'Related-division challenge omits the inverse-fact shortcut');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 4'),'Related-division Reveal gives the quotient');

    document.querySelector('[data-tv-workflow="challenge"]').click();
    document.querySelector('[data-tv-challenge-cat="build"]').click();
    assert(document.querySelector('[data-tv-challenge-type="build-fact"]'),'Interactive build-fact challenge is available');
    document.getElementById('tv-generate').click();
    assert(document.querySelectorAll('[data-tv-group]').length===2&&[...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===2),'Build-fact challenge starts from a neutral editable 2 × 2 model');
    assert([...document.querySelectorAll('[data-tv-group]')].every(g=>!g.disabled),'Build-fact challenge keeps direct equal-group editing active');
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('Build 3 equal groups with 4 items'),'Build-fact challenge states the live target');
    let tvA=document.getElementById('tv-a');
    tvA.value='3';tvA.dispatchEvent(new Event('change',{bubbles:true}));
    let tvB=document.getElementById('tv-b');
    tvB.value='4';tvB.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelectorAll('[data-tv-group]').length===3&&[...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===4),'Build-fact challenge can be completed by directly changing the equal-groups model');
    assert(!document.querySelector('[data-tv-target-status]'),'Model does not give automatic correctness feedback');
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Build-fact challenge validates the exact target model after Check');

    document.querySelector('[data-tv-workflow="challenge"]').click();
    document.querySelector('[data-tv-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-tv-challenge-type="spot-error"]'),'Times-table reasoning challenge is available');
    let tvReasonDraw=0;
    Math.random=()=>[0,0,.75,.75,0][tvReasonDraw++]??0;
    document.getElementById('tv-generate').click();
    Math.random=()=>0;
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('3 × 4 = 13'),'Spot-error challenge presents the deterministic incorrect equation');
    assert(document.querySelectorAll('[data-tv-group]').length===3&&[...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===4),'Spot-error challenge keeps the correct equal-groups model for diagnosis');
    assert(!document.querySelector('[data-tv-repeated]')||document.querySelector('[data-tv-repeated]').textContent.trim()==='?','Spot-error challenge does not leak the correct total through repeated addition');
    assert(!document.querySelector('.gd-tv-jump-section'),'Spot-error challenge hides jump endpoints that would give away the true total');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('No. 3 × 4 = 12, not 13.'),'Spot-error Reveal explains the incorrect equation');
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('3 × 4 = 12'),'Spot-error Reveal states the correct equation');

    document.querySelector('[data-tv-workflow="challenge"]').click();
    document.querySelector('[data-tv-challenge-tab="custom"]').click();
    let tvSource=document.getElementById('tv-custom-answer-source');
    assert(tvSource&&['total','equation','repeated','commutative','division-a','division-b'].every(source=>[...tvSource.options].some(o=>o.value===source)),'Times-table custom challenges expose useful live linked-representation answer sources');
    tvSource.value='total';tvSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='3 × 4 = ?','Binding a Custom answer to total hides the equation total');
    assert(document.querySelector('[data-tv-repeated]').textContent.trim()==='?','Total binding hides repeated-addition total');
    assert(document.querySelector('[data-tv-commutative]').textContent.trim()==='?','Total binding hides fact-family totals');
    assert(!document.querySelector('.gd-tv-jump-section'),'Total binding hides jump endpoint total');
    assert(document.getElementById('tv-custom-live-answer').textContent.trim()==='12','Custom total answer starts from the live model');
    tvB=document.getElementById('tv-b');
    tvB.value='5';tvB.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('tv-custom-live-answer').textContent.trim()==='15','Custom total answer follows direct equal-group edits');
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='3 × 5 = ?','Bound total stays hidden after model edits');

    tvSource=document.getElementById('tv-custom-answer-source');
    tvSource.value='commutative';tvSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('tv-custom-live-answer').textContent.trim()==='5 × 3 = 15','Custom commutative answer follows the edited equal-groups model');
    assert(document.querySelector('[data-tv-commutative]').textContent.trim()==='?','Commutative binding hides the matching fact-family shortcut');
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='3 × 5 = 15','Changing away from total binding restores the main multiplication equation');

    document.getElementById('tv-clear-challenge').click();
    assert(document.querySelector('[data-tv-equation]').textContent.trim()==='4 × 6 = 24','Ending Times-table challenges restores the teacher model');
    assert(document.querySelectorAll('[data-tv-group]').length===4,'Ending Times-table challenges restores the teacher group count');

    document.querySelector('[data-tv-workflow="export"]').click();
    assert(document.getElementById('tv-copy-image')&&document.getElementById('tv-png')&&document.getElementById('tv-svg-download')&&document.getElementById('tv-print'),'Times-table Visualiser export exposes copy, PNG, SVG and Print/PDF actions');
    let tvCapturedSvg=null,tvCapturedName='';
    const tvOldDownloadSvg=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{tvCapturedSvg=svg.cloneNode(true);tvCapturedName=name};
    document.getElementById('tv-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=tvOldDownloadSvg;
    assert(tvCapturedSvg&&tvCapturedSvg.dataset.tvExport==='model','Times-table model-only export is a deterministic SVG model');
    assert(tvCapturedSvg.querySelectorAll('[data-tv-export-group]').length===4,'Model-only SVG preserves all equal groups');
    assert(tvCapturedSvg.querySelector('[data-tv-export-equation]').textContent.trim()==='4 × 6 = 24','Model-only SVG includes the current equation');
    assert(tvCapturedName.includes('times-table-equal-groups'),'Times-table model export has a reusable filename');

    document.querySelector('[data-tv-workflow="challenge"]').click();
    document.querySelector('[data-tv-challenge-cat="read"]').click();
    document.querySelector('[data-tv-challenge-type="find-total"]').click();
    document.getElementById('tv-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 12'),'Teacher can reveal a standard challenge before export');
    document.querySelector('[data-tv-workflow="export"]').click();
    assert(document.querySelector('[data-tv-export-mode="challenge"]'),'Active Times-table challenge offers Challenge card export');
    let tvChallengeSvg=null;
    const tvOldChallengeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{tvChallengeSvg=svg.cloneNode(true)};
    document.getElementById('tv-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=tvOldChallengeDownload;
    assert(tvChallengeSvg&&tvChallengeSvg.querySelector('[data-tv-export-model]'),'Times-table challenge card embeds the vector equal-groups model');
    assert(!tvChallengeSvg.textContent.includes('Answer: 12'),'Pupil challenge export never includes the teacher Reveal answer');
    assert(!tvChallengeSvg.querySelector('[data-tv-export-equation]')&&tvChallengeSvg.querySelectorAll('[data-tv-export-group]').length===3,'Pupil find-total export retains three groups without the total equation after teacher Reveal');
    assert(tvChallengeSvg.textContent.includes('How many items are there altogether'),'Challenge-card export includes the pupil prompt');

    document.querySelector('[data-tv-workflow="challenge"]').click();
    document.querySelector('[data-tv-challenge-cat="build"]').click();
    document.querySelector('[data-tv-challenge-type="build-fact"]').click();
    document.getElementById('tv-generate').click();
    tvA=document.getElementById('tv-a');tvA.value='3';tvA.dispatchEvent(new Event('change',{bubbles:true}));
    tvB=document.getElementById('tv-b');tvB.value='4';tvB.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelectorAll('[data-tv-group]').length===3&&[...document.querySelectorAll('[data-tv-group]')].every(g=>g.querySelectorAll('.gd-tv-dots i').length===4),'Teacher can test-complete the build challenge');
    document.querySelector('[data-tv-workflow="export"]').click();
    let tvBuildSvg=null;
    const tvOldBuildDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{tvBuildSvg=svg.cloneNode(true)};
    document.getElementById('tv-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=tvOldBuildDownload;
    assert(tvBuildSvg&&tvBuildSvg.textContent.includes('Draw 3 equal groups')&&!tvBuildSvg.querySelector('[data-tv-export-equation]'),'Pupil build challenge export keeps the drawing instruction without a solved equation');
    assert(tvBuildSvg.querySelectorAll('[data-tv-export-group]').length===0&&tvBuildSvg.querySelector('rect[stroke="#aabcc0"]'),'Pupil build export provides blank drawing space without the teacher model');

    Math.random=realTvRandom;
  }

  function testFactorExplorerWorkbench(){
    const factorRandom=Math.random;Math.random=()=>0;
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.factorExplorer,'Factor Explorer is registered');
    TT99Goodies.factorExplorer();

    assert(document.querySelector('[data-fe-card="a"] .gd-fe-card-head strong').textContent.trim()==='36','Factor Explorer opens on 36');
    assert(document.querySelectorAll('[data-fe-card="a"] [data-fe-pair]').length===5,'36 exposes all five factor pairs');
    assert(document.querySelector('[data-fe-prime="a"]').textContent.trim()==='2 × 2 × 3 × 3','Prime factorisation of 36 is correct');
    assert(document.querySelectorAll('[data-fe-card="a"] .gd-fe-multiple').length===12,'Factor Explorer shows the first 12 multiples');
    assert(document.querySelector('[data-fe-divisor="a-3"]').classList.contains('is-divisible'),'Divisibility check identifies 36 as divisible by 3');
    assert(!document.querySelector('[data-fe-divisor="a-5"]').classList.contains('is-divisible'),'Divisibility check identifies 36 as not divisible by 5');

    const pairButtons=[...document.querySelectorAll('[data-fe-card="a"] [data-fe-pair]')];
    const fourByNine=pairButtons.find(x=>x.textContent.trim()==='4 × 9');
    assert(fourByNine,'4 × 9 factor pair is available for 36');
    fourByNine.click();
    assert(document.querySelector('[data-fe-selected-pair]').textContent.trim()==='4 × 9 = 36','Clicking a factor pair updates the visual rectangle');
    assert(document.querySelector('.gd-fe-array').getAttribute('aria-label').includes('4 rows by 9 columns'),'Factor rectangle exposes its row/column meaning accessibly');

    const compare=document.getElementById('fe-compare');
    compare.checked=true;compare.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-fe-card="b"]'),'Compare mode adds a second number card');
    assert(document.querySelector('[data-fe-common-summary]'),'Compare mode exposes shared-factor summary');
    assert(document.querySelector('[data-fe-hcf]').textContent.trim()==='12','36 and 24 have HCF 12');
    assert(document.querySelector('[data-fe-lcm]').textContent.trim()==='72','36 and 24 have LCM 72');
    assert(document.querySelector('[data-fe-common-summary]').textContent.includes('1, 2, 3, 4, 6, 12'),'Compare mode lists all common factors');
    assert(document.querySelectorAll('.gd-fe-pair.is-common').length>0,'Common factor pairs are visually highlighted');

    let aInput=document.getElementById('fe-a');
    aInput.value='37';aInput.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-fe-card="a"] .gd-fe-card-head em').textContent.includes('Prime number'),'Prime status updates when Number A becomes 37');
    assert(document.querySelectorAll('[data-fe-card="a"] [data-fe-pair]').length===1,'Prime number 37 has only one factor pair');
    assert(document.querySelector('[data-fe-prime="a"]').textContent.trim()==='37','Prime factorisation of a prime is itself');

    document.getElementById('fe-undo').click();
    assert(document.querySelector('[data-fe-card="a"] .gd-fe-card-head strong').textContent.trim()==='36','Undo restores the previous Number A');
    document.getElementById('fe-redo').click();
    assert(document.querySelector('[data-fe-card="a"] .gd-fe-card-head strong').textContent.trim()==='37','Redo reapplies the Number A edit');

    document.querySelector('[data-fe-step="a--"]').click();
    assert(document.querySelector('[data-fe-card="a"] .gd-fe-card-head strong').textContent.trim()==='36','Direct −1 control changes Number A on the model');
    document.querySelector('[data-fe-step="b-+"]').click();
    assert(document.querySelector('[data-fe-card="b"] .gd-fe-card-head strong').textContent.trim()==='25','Direct +1 control changes Number B on the model');
    assert(document.querySelector('[data-fe-hcf]').textContent.trim()==='1','HCF updates immediately after direct comparison edit');


    TT99Goodies.factorExplorer();
    document.querySelector('[data-fe-workflow="challenge"]').click();
    assert(document.querySelector('[data-fe-challenge-tab="standard"]')&&document.querySelector('[data-fe-challenge-tab="custom"]'),'Factor Explorer uses shared Standard / Custom challenge tabs');
    assert(document.querySelector('[data-fe-challenge-type="prime-or-composite"]'),'Prime/composite challenge is available');
    document.getElementById('fe-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Factor Explorer challenge appears above the workbench');
    assert(document.querySelector('.gd-fe-question-number').textContent.trim()==='29','Prime challenge uses the supplied number in its focused evidence');
    assert(!document.querySelector('[data-fe-card="a"] .gd-fe-card-head em'),'Prime challenge omits the classification');
    assert(!document.querySelector('[data-fe-prime="a"]'),'Prime challenge omits the factorisation shortcut');
    assert([...document.querySelectorAll('[data-fe-pair]')].every(x=>x.disabled),'Standard Factor Explorer challenge freezes factor-pair interaction');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: Prime'),'Prime challenge reveals the classification contextually');
    assert(document.querySelector('[data-fe-card="a"] .gd-fe-card-head em').textContent.includes('Prime number'),'Reveal restores the classification evidence');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-type="missing-factor"]').click();
    document.getElementById('fe-generate').click();
    assert(!document.querySelector('[data-fe-pair]'),'Missing-factor challenge omits the factor-pair table');
    assert(document.querySelector('[data-fe-selected-pair]').textContent.trim()==='4 × ? = 36','Missing-factor challenge also hides the answer in the selected factor rectangle label');
    assert(document.querySelector('.gd-fe-array').getAttribute('aria-label').includes('unknown number of columns'),'Missing-factor rectangle accessibility text does not leak the answer');
    document.querySelector('[data-board-action="reveal"]').click();
    assert([...document.querySelectorAll('[data-fe-pair]')].some(x=>x.textContent.trim()==='4 × 9'),'Reveal restores the missing factor');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-type="divisible-by"]').click();
    document.getElementById('fe-generate').click();
    assert(document.querySelector('.gd-fe-question-number').textContent.includes('÷ 6 = ?')&&!document.querySelector('[data-fe-divisor="a-6"]'),'Divisibility challenge gives the calculation but omits its result');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('[data-fe-divisor="a-6"] strong').textContent.trim()==='Yes','Reveal restores divisibility evidence');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-cat="compare"]').click();
    assert(document.querySelector('[data-fe-challenge-type="common-factors"]')&&document.querySelector('[data-fe-challenge-type="hcf"]')&&document.querySelector('[data-fe-challenge-type="lcm"]'),'Factor comparison challenge types are available');
    document.querySelector('[data-fe-challenge-type="common-factors"]').click();
    document.getElementById('fe-generate').click();
    assert(!document.querySelector('[data-fe-common-summary] strong')&&document.querySelectorAll('.gd-fe-question-number').length===2,'Common-factors challenge hides the shared-factor list while showing both numbers');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('[data-fe-common-summary]').textContent.includes('1, 2, 3, 4, 6, 12'),'Reveal restores the common factors');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-cat="compare"]').click();
    document.querySelector('[data-fe-challenge-type="hcf"]').click();
    document.getElementById('fe-generate').click();
    assert(!document.querySelector('[data-fe-hcf]')&&document.querySelectorAll('.gd-fe-question-number').length===2,'HCF challenge hides the HCF readout while showing both numbers');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('[data-fe-hcf]').textContent.trim()==='12','HCF challenge reveals 12');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-cat="compare"]').click();
    document.querySelector('[data-fe-challenge-type="lcm"]').click();
    document.getElementById('fe-generate').click();
    assert(!document.querySelector('[data-fe-lcm]')&&document.querySelectorAll('.gd-fe-question-number').length===2,'LCM challenge hides the LCM readout while showing both numbers');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('[data-fe-lcm]').textContent.trim()==='36','LCM challenge reveals 36');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-tab="custom"]').click();
    let feSource=document.getElementById('fe-custom-answer-source');
    assert(feSource&&['classification-a','factors-a','prime-a','common-factors','hcf','lcm'].every(source=>[...feSource.options].some(o=>o.value===source)),'Factor Explorer custom challenge exposes live model answer sources');
    feSource.value='factors-a';feSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert([...document.querySelectorAll('[data-fe-card="a"] [data-fe-pair]')].every(x=>x.textContent.includes('?')),'Custom all-factors binding hides factor-pair evidence');
    assert(document.getElementById('fe-custom-live-answer').textContent.trim()==='1, 2, 3, 4, 6, 12','Custom all-factors answer binds to Number A factors');

    feSource=document.getElementById('fe-custom-answer-source');
    feSource.value='hcf';feSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('fe-custom-live-answer').textContent.trim()==='6','Custom HCF answer binds to current 12 and 18 model');
    assert(document.querySelector('[data-fe-hcf]').textContent.trim()==='?','Custom HCF binding hides the matching readout');
    let feB=document.getElementById('fe-b');feB.value='24';feB.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('fe-custom-live-answer').textContent.trim()==='12','Custom HCF answer follows live Number B edits');
    assert(document.querySelector('[data-fe-hcf]').textContent.trim()==='?','Bound HCF stays hidden after live edits');

    document.getElementById('fe-clear-challenge').click();
    assert(document.querySelector('[data-fe-card="a"] .gd-fe-card-head strong').textContent.trim()==='36','Ending Factor Explorer challenge restores teacher Number A');

    document.querySelector('[data-fe-workflow="export"]').click();
    assert(document.getElementById('fe-copy-image')&&document.getElementById('fe-png')&&document.getElementById('fe-svg-download')&&document.getElementById('fe-print'),'Factor Explorer export exposes copy, PNG, SVG and Print/PDF actions');
    let feSvg=null,feName='';
    const feOldDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{feSvg=svg.cloneNode(true);feName=name};
    document.getElementById('fe-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=feOldDownload;
    assert(feSvg&&feSvg.dataset.feExport==='diagram','Factor Explorer diagram-only export is a deterministic SVG');
    assert(feSvg.querySelectorAll('[data-fe-export-card]').length===1,'Single-number Factor export contains one number card');
    assert(feSvg.textContent.includes('36'),'Factor export preserves the current teacher number');
    assert(feSvg.querySelector('[data-fe-export-array]'),'Factor export contains the selected factor rectangle');
    assert(feName.includes('factors-multiples'),'Factor diagram export has a reusable filename');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-cat="compare"]').click();
    document.querySelector('[data-fe-challenge-type="hcf"]').click();
    document.getElementById('fe-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('[data-fe-hcf]').textContent.trim()==='12','Teacher can Reveal the HCF before export');
    document.querySelector('[data-fe-workflow="export"]').click();
    let feChallengeSvg=null;
    const feOldChallengeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{feChallengeSvg=svg.cloneNode(true)};
    document.getElementById('fe-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=feOldChallengeDownload;
    assert(feChallengeSvg&&[...feChallengeSvg.querySelectorAll('text')].filter(x=>x.textContent.trim()==='Factor pairs').length===2,'Factor challenge card embeds both factor-pair evidence panels');
    assert(!feChallengeSvg.querySelector('[data-fe-export-hcf]'),'Pupil HCF export omits the HCF shortcut after Reveal');
    assert(!feChallengeSvg.textContent.includes('Answer: 12'),'Pupil Factor challenge export never includes the teacher Reveal answer');
    assert(feChallengeSvg.textContent.includes('highest common factor'),'Factor challenge card includes the pupil prompt');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-cat="read"]').click();
    document.querySelector('[data-fe-challenge-type="missing-factor"]').click();
    document.getElementById('fe-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-fe-workflow="export"]').click();
    let feMissingSvg=null;
    const feOldMissingDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{feMissingSvg=svg.cloneNode(true)};
    document.getElementById('fe-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=feOldMissingDownload;
    assert(feMissingSvg&&feMissingSvg.querySelectorAll('line').length>0&&feMissingSvg.textContent.includes('4 × ? = 36'),'Pupil missing-factor export contains the array and hidden-factor equation');
    assert(!feMissingSvg.textContent.includes('4 × 9 = 36'),'Pupil factor rectangle does not print the solved equation');

    document.querySelector('[data-fe-workflow="challenge"]').click();
    document.querySelector('[data-fe-challenge-tab="custom"]').click();
    feSource=document.getElementById('fe-custom-answer-source');
    feSource.value='factors-a';feSource.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('[data-fe-workflow="export"]').click();
    let feCustomSvg=null;
    const feOldCustomDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{feCustomSvg=svg.cloneNode(true)};
    document.getElementById('fe-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=feOldCustomDownload;
    assert(feCustomSvg&&[...feCustomSvg.querySelectorAll('[data-fe-export-pair^="a-"]')].every(x=>x.textContent.includes('?')),'Pupil Custom factor-list export keeps every factor pair hidden');
    Math.random=factorRandom;
  }
  function testFdpWorkbench(){
    const fdpRandom=Math.random;Math.random=()=>0;
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.fdpExplorer,'FDP Explorer is registered');
    TT99Goodies.fdpExplorer();

    assert(document.querySelector('[data-fd-source]').textContent.trim()==='3/8','FDP Explorer opens on 3/8');
    assert(document.querySelector('[data-fd-fraction]').textContent.trim()==='3/8','3/8 is already simplified');
    assert(document.querySelector('[data-fd-decimal]').textContent.trim()==='0.375','Decimal representation matches 3/8');
    assert(document.querySelector('[data-fd-percent]').textContent.trim()==='37.5%','Percentage representation matches 3/8');
    assert(document.querySelectorAll('[data-fd-piece]').length===8,'Fraction bar has eight equal parts');
    assert(document.querySelectorAll('[data-fd-piece].is-fill').length===3,'Fraction bar fills three of eight parts');
    assert(document.querySelector('[data-fd-hundred-exact]').dataset.fdHundredExact==='false','3/8 hundred-square cue is explicitly rounded');

    document.querySelector('[data-fd-piece="4"]').click();
    assert(document.querySelector('[data-fd-source]').textContent.trim()==='5/8','Tapping the fifth bar part sets numerator to 5');
    assert(document.querySelectorAll('[data-fd-piece].is-fill').length===5,'Direct bar edit updates filled fraction parts');
    document.getElementById('fd-undo').click();
    assert(document.querySelector('[data-fd-source]').textContent.trim()==='3/8','Undo restores the previous fraction');
    document.getElementById('fd-redo').click();
    assert(document.querySelector('[data-fd-source]').textContent.trim()==='5/8','Redo reapplies the direct fraction edit');

    document.querySelector('[data-fd-benchmark="1/2"]').click();
    assert(document.querySelector('[data-fd-source]').textContent.trim()==='1/2','Benchmark button jumps directly to one half');
    assert(document.querySelector('[data-fd-percent]').textContent.trim()==='50%','Benchmark keeps linked percentage correct');
    assert(document.querySelector('[data-fd-hundred-exact]').dataset.fdHundredExact==='true','One half maps exactly to 50 hundred-square cells');

    let n=document.getElementById('fd-n'),d=document.getElementById('fd-d');
    n.value='3';n.dispatchEvent(new Event('change',{bubbles:true}));
    d=document.getElementById('fd-d');d.value='4';d.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-fd-source]').textContent.trim()==='3/4','Quick fraction setup accepts 3/4');
    const sixEighths=[...document.querySelectorAll('[data-fd-equiv]')].find(x=>x.textContent.trim()==='6/8');
    assert(sixEighths,'Equivalent family includes 6/8 for 3/4');
    sixEighths.click();
    assert(document.querySelector('[data-fd-source]').textContent.trim()==='6/8','Equivalent-fraction button changes representation while preserving value');
    assert(document.querySelector('[data-fd-fraction]').textContent.trim()==='3/4','Equivalent representation still simplifies to 3/4');
    assert(document.querySelector('[data-fd-decimal]').textContent.trim()==='0.75','Equivalent representation preserves decimal value');
    assert(document.querySelector('[data-fd-percent]').textContent.trim()==='75%','Equivalent representation preserves percentage value');

    document.getElementById('fd-d-plus').click();
    assert(document.querySelector('[data-fd-denominator]').textContent.trim()==='9','Direct denominator stepper changes partition count');
    assert(Number(document.querySelector('[data-fd-numerator]').textContent)<=9,'Numerator remains valid after denominator edit');
    document.getElementById('fd-reset').click();
    assert(document.querySelector('[data-fd-source]').textContent.trim()==='3/8','Reset returns FDP Explorer to 3/8');


    TT99Goodies.fdpExplorer();
    document.querySelector('[data-fd-workflow="challenge"]').click();
    assert(document.querySelector('[data-fd-challenge-tab="standard"]')&&document.querySelector('[data-fd-challenge-tab="custom"]'),'FDP Explorer uses shared Standard / Custom challenge tabs');
    document.getElementById('fd-generate').click();
    assert(!document.querySelector('[data-fd-decimal]'),'Fraction-to-decimal challenge omits the decimal answer');
    assert(!document.querySelector('[data-fd-percent]'),'Fraction-to-decimal challenge omits the percentage shortcut');
    assert(!document.querySelector('[data-fd-hundred-exact]'),'Fraction-to-decimal challenge hides the hundred-square shortcut');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 0.375'),'Fraction-to-decimal challenge reveals the correct answer');

    document.querySelector('[data-fd-workflow="challenge"]').click();
    document.querySelector('[data-fd-challenge-cat="equivalent"]').click();
    document.querySelector('[data-fd-challenge-type="simplify-fraction"]').click();
    document.getElementById('fd-generate').click();
    assert(document.querySelector('.gd-fdp-section-head').textContent.includes('6 of 8 equal parts'),'Simplify challenge keeps the source fraction visible in the model');
    assert(!document.querySelector('[data-fd-fraction]'),'Simplify challenge omits simplest form');
    assert(!document.querySelector('[data-fd-equiv]'),'Simplify challenge omits equivalent-family shortcuts');

    document.querySelector('[data-fd-workflow="challenge"]').click();
    document.querySelector('[data-fd-challenge-cat="build"]').click();
    document.querySelector('[data-fd-challenge-type="build-percentage"]').click();
    document.getElementById('fd-generate').click();
    assert(document.querySelector('[data-fd-numerator]').textContent.trim()==='1'&&document.querySelector('[data-fd-denominator]').textContent.trim()==='2','Build-percentage challenge starts from a neutral 1/2 model');
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('75%'),'Build-percentage challenge states its target');
    let fn=document.getElementById('fd-n'),fd=document.getElementById('fd-d');
    fn.value='3';fn.dispatchEvent(new Event('change',{bubbles:true}));
    fd=document.getElementById('fd-d');fd.value='4';fd.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('[data-fd-target-status]'),'Build-percentage does not disclose correctness before Check');
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Build-percentage challenge validates 3/4 as 75% after Check');

    document.querySelector('[data-fd-workflow="challenge"]').click();
    document.querySelector('[data-fd-challenge-tab="custom"]').click();
    let fdSource=document.getElementById('fd-custom-answer-source');
    fdSource.value='source-fraction';fdSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('fd-custom-live-answer').textContent.trim()==='3/4','Custom displayed-fraction answer binds to the live model');
    assert(document.querySelector('[data-fd-source]').textContent.trim()==='?/?','Custom displayed-fraction binding hides the exact source fraction');

    fdSource=document.getElementById('fd-custom-answer-source');
    fdSource.value='percentage';fdSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('fd-custom-live-answer').textContent.trim()==='75%','Custom percentage answer binds to the live model');
    assert(document.querySelector('[data-fd-percent]').textContent.trim()==='?','Custom percentage binding hides percentage readout');
    assert(document.querySelector('[data-fd-decimal]').textContent.trim()==='?','Custom percentage binding hides decimal shortcut');
    assert(!document.querySelector('[data-fd-hundred-exact]'),'Custom percentage binding hides hundred-square shortcut');

    document.getElementById('fd-clear-challenge').click();
    document.querySelector('[data-fd-workflow="export"]').click();
    assert(document.getElementById('fd-copy-image')&&document.getElementById('fd-png')&&document.getElementById('fd-svg-download')&&document.getElementById('fd-print'),'FDP export exposes copy, PNG, SVG and Print/PDF actions');
    let fdSvg=null,fdName='';
    const fdOldDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{fdSvg=svg.cloneNode(true);fdName=name};
    document.getElementById('fd-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=fdOldDownload;
    assert(fdSvg&&fdSvg.dataset.fdExport==='diagram','FDP diagram-only export is a deterministic SVG');
    assert(fdSvg.querySelectorAll('[data-fd-export-piece]').length===8,'FDP model export preserves eight fraction-bar parts for 3/8');
    assert(fdSvg.querySelector('[data-fd-export-decimal]').textContent.trim()==='0.375','FDP model export preserves linked decimal value');
    assert(fdSvg.querySelector('[data-fd-export-percent]').textContent.trim()==='37.5%','FDP model export preserves linked percentage value');
    assert(fdName.includes('fraction-decimal-percentage'),'FDP export uses a reusable filename');

    document.querySelector('[data-fd-workflow="challenge"]').click();
    document.querySelector('[data-fd-challenge-cat="convert"]').click();
    document.querySelector('[data-fd-challenge-type="to-decimal"]').click();
    document.getElementById('fd-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-fd-workflow="export"]').click();
    let fdChallengeSvg=null;
    const fdOldChallengeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{fdChallengeSvg=svg.cloneNode(true)};
    document.getElementById('fd-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=fdOldChallengeDownload;
    assert(fdChallengeSvg&&fdChallengeSvg.querySelectorAll('[data-fd-export-piece]').length===8&&!fdChallengeSvg.querySelector('[data-fd-export-decimal]'),'Pupil fraction-to-decimal export preserves evidence and omits decimal after Reveal');
    assert(!fdChallengeSvg.querySelector('[data-fd-export-percent]'),'Pupil fraction-to-decimal export omits percentage shortcut');
    assert(!fdChallengeSvg.querySelector('[data-fd-export-cell]'),'Pupil fraction-to-decimal export omits hundred square');
    assert(!fdChallengeSvg.textContent.includes('Answer: 0.375'),'Pupil FDP challenge export never includes teacher Reveal answer');

    document.querySelector('[data-fd-workflow="challenge"]').click();
    document.querySelector('[data-fd-challenge-cat="build"]').click();
    document.querySelector('[data-fd-challenge-type="build-percentage"]').click();
    document.getElementById('fd-generate').click();
    fn=document.getElementById('fd-n');fn.value='3';fn.dispatchEvent(new Event('change',{bubbles:true}));
    fd=document.getElementById('fd-d');fd.value='4';fd.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('[data-fd-workflow="export"]').click();
    let fdBuildSvg=null;
    const fdOldBuildDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{fdBuildSvg=svg.cloneNode(true)};
    document.getElementById('fd-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=fdOldBuildDownload;
    assert(fdBuildSvg&&fdBuildSvg.textContent.includes('Shade 75%')&&fdBuildSvg.querySelectorAll('rect[stroke="#526b70"][fill="#ffffff"]').length===4,'Pupil Build 75% export supplies a blank four-part bar after teacher completion');

    document.querySelector('[data-fd-workflow="challenge"]').click();
    document.querySelector('[data-fd-challenge-tab="custom"]').click();
    fdSource=document.getElementById('fd-custom-answer-source');
    fdSource.value='source-fraction';fdSource.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelector('[data-fd-workflow="export"]').click();
    let fdCustomSvg=null;
    const fdOldCustomDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{fdCustomSvg=svg.cloneNode(true)};
    document.getElementById('fd-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=fdOldCustomDownload;
    assert(fdCustomSvg&&fdCustomSvg.querySelector('[data-fd-export-source]').textContent.trim()==='?/?','Pupil Custom displayed-fraction export keeps the bound source fraction hidden');
    Math.random=fdpRandom;
  }

  function testPlaceValue(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.placeValue,'Place Value is registered');
    TT99Goodies.placeValue();

    assert(document.querySelectorAll('.gd-pv-column').length===7,'Place Value has seven semantic columns');
    [...document.querySelectorAll('.gd-pv-head')].forEach((head,index)=>{
      const label=head.querySelector('strong'),name=head.querySelector('small'),actions=head.querySelector('.gd-pv-column-actions');
      assert(label&&name&&actions,'Place Value column '+index+' has a label, place name and control row');
      const labelRect=label.getBoundingClientRect(),nameRect=name.getBoundingClientRect(),actionRect=actions.getBoundingClientRect();
      assert(actionRect.top>=Math.max(labelRect.bottom,nameRect.bottom)-1,'Place Value column '+index+' controls sit below the heading instead of overlapping it');
      const minus=actions.querySelector('[data-pv-remove]'),count=actions.querySelector('[data-pv-count]'),plus=actions.querySelector('[data-pv-add]');
      assert(minus&&count&&plus,'Place Value column '+index+' control row contains minus, count and plus');
      const mr=minus.getBoundingClientRect(),cr=count.getBoundingClientRect(),pr=plus.getBoundingClientRect();
      assert(mr.right<=cr.left+1&&cr.right<=pr.left+1,'Place Value column '+index+' minus/count/plus controls do not overlap');
    });
    assert(numberText('#pv-total')===1234.5,'Default counters represent 1,234.5');
    assert(document.querySelectorAll('[data-gd-object]').length===15,'Default number is decomposed into 15 counters');

    const addOne=document.querySelector('[data-pv-add="4"]');
    assert(addOne,'Ones column has direct add control');
    addOne.click();
    assert(numberText('#pv-total')===1235.5,'Adding one ones-counter increases total by 1');
    const removeOne=document.querySelector('[data-pv-remove="4"]');
    assert(removeOne&&!removeOne.disabled,'Ones column has a direct remove control whenever a removable counter exists');
    removeOne.click();
    assert(numberText('#pv-total')===1234.5,'Removing one ones-counter decreases total by 1');
    document.querySelector('[data-pv-add="4"]').click();
    assert(numberText('#pv-total')===1235.5,'Place Value can add again immediately after a direct remove');

    let token=document.querySelector('[data-gd-object].is-selected');
    assert(token&&token.dataset.pvPlace==='4','New counter is selected in ones column');
    const tens=document.querySelector('[data-pv-column="3"]');
    const tr=token.getBoundingClientRect(),cr=tens.getBoundingClientRect();
    const startX=tr.left+tr.width/2,startY=tr.top+tr.height/2;
    const targetX=cr.left+cr.width/2,targetY=Math.max(cr.top+100,startY);
    pointer(token,'pointerdown',startX,startY,7);
    pointer(token,'pointermove',targetX,targetY,7);
    pointer(token,'pointerup',targetX,targetY,7);

    token=document.querySelector('[data-gd-object].is-selected');
    assert(token&&token.dataset.pvPlace==='3','Dragging a counter changes its semantic place');
    assert(numberText('#pv-total')===1244.5,'Moving one from ones to tens changes total by +9');

    const input=document.getElementById('pv-value');
    input.value='19';
    document.getElementById('pv-build').click();
    assert(numberText('#pv-total')===19,'Quick setup rebuilds the board from a number');
    document.querySelector('[data-pv-add="4"]').click();
    assert(numberText('#pv-total')===20,'Adding one to 19 gives total 20 before regrouping');
    assert(document.querySelector('[data-pv-count="4"]').textContent==='10','Non-standard representation keeps ten ones visible');
    const regroup=document.getElementById('pv-regroup');
    assert(regroup&&!regroup.disabled,'Regroup is available for a non-standard representation');
    regroup.click();
    assert(numberText('#pv-total')===20,'Regrouping preserves the represented total');
    assert(document.querySelector('[data-pv-count="3"]').textContent==='2','Regrouping converts to two tens');
    assert(document.querySelector('[data-pv-count="4"]').textContent==='0','Regrouping clears the ten ones');

    document.querySelector('[data-pv-workflow="export"]').click();
    assert(document.getElementById('pv-copy-image')&&document.getElementById('pv-png')&&document.getElementById('pv-svg-download')&&document.getElementById('pv-print'),'Place Value export exposes copy, PNG, SVG and Print/PDF actions');
    let pvCapturedSvg=null,pvCapturedName='';
    const pvOldDownloadSvg=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{pvCapturedSvg=svg.cloneNode(true);pvCapturedName=name};
    document.getElementById('pv-svg-download').click();
    assert(pvCapturedSvg&&pvCapturedSvg.dataset.pvExport==='board','Place Value board-only export is a deterministic SVG board');
    assert(pvCapturedSvg.firstElementChild?.getAttribute('fill')==='#ffffff','Place Value chart export uses a white paper background instead of transparent/dark rendering');
    const pvClip=pvCapturedSvg.querySelector('#pv-board-clip');
    const pvHeaders=[...pvCapturedSvg.querySelectorAll('[data-pv-export-header="1"]')];
    assert(pvClip&&pvHeaders.length>=4&&pvHeaders.every(el=>el.getAttribute('clip-path')==='url(#pv-board-clip)'),'Place Value export clips header fills to the rounded chart boundary so PNG/SVG corners stay clean');
    assert(pvCapturedSvg.querySelector('[data-pv-export-outline="1"]'),'Place Value export redraws the rounded outline above clipped header fills');
    assert(!pvCapturedSvg.textContent.includes('Number represented')&&!pvCapturedSvg.textContent.includes('Board representation'),'Place Value chart export contains the chart only, without dashboard summary cards');
    assert(pvCapturedSvg.querySelectorAll('text').length>=8,'Place Value SVG export carries semantic place headings');
    assert(pvCapturedName.includes('place-value-board'),'Place Value board export has a reusable filename');
    TT99Goodies.exportTools.downloadSvg=pvOldDownloadSvg;

    document.querySelector('[data-pv-workflow="challenge"]').click();
    assert(document.querySelector('[data-pv-challenge-tab="standard"]'),'Place Value keeps Standard / Custom challenge tabs');
    const pvChallengeModes=['build','exact','regroup','same','read','hidden','digit','add'];
    assert(pvChallengeModes.every(mode=>document.querySelector('[data-pv-challenge-mode="'+mode+'"]')),'Place Value Challenge tab exposes Build, Exact, Regroup, Same value, Read, Hidden place, Digit value and Addition');
    assert(document.querySelector('[data-gd-native-prefix="pv"] [data-gd-native-random="all"]'),'Place Value Challenge tab exposes the shared Random all-types action');

    document.querySelector('[data-pv-challenge-mode="read"]').click();
    let pvChallengeGame=document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="read"]');
    assert(pvChallengeGame&&pvChallengeGame.classList.contains('gd-native-challenge')&&pvChallengeGame.querySelector('.gd-pv-activity-head span').textContent.trim()==='CHALLENGE','Read challenge runs through the unified pupil-task engine');
    assert(pvChallengeGame.querySelector('[data-pv-activity-answer]'),'Read challenge provides a direct pupil answer box');
    assert(document.getElementById('pv-total').textContent.trim()==='?','Unified read challenge hides the represented total');
    assert(document.getElementById('pv-expanded').textContent.includes('Hidden'),'Unified read challenge hides the expanded representation');

    document.querySelector('[data-pv-workflow="export"]').click();
    let pvPupilSvg=null;
    const pvOldChallengeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{pvPupilSvg=svg.cloneNode(true)};
    document.getElementById('pv-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=pvOldChallengeDownload;
    assert(pvPupilSvg&&pvPupilSvg.dataset.worksheetCard==='1'&&pvPupilSvg.dataset.paperStyle==='plain','Unified Place Value challenge exports as a plain worksheet card');
    assert(pvPupilSvg.querySelectorAll('[data-pv-paper-counter]').length>0,'Unified Place Value challenge worksheet embeds the printed counter model');
    assert(pvPupilSvg.querySelectorAll('rect[stroke="#8fa5aa"]').length>0,'Unified challenge worksheet has a visible table boundary');
    assert(/What number is represented/.test(pvPupilSvg.textContent),'Unified read challenge worksheet carries the pupil prompt');

    document.querySelector('[data-pv-workflow="challenge"]').click();
    assert(document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="read"]'),'Returning from export keeps the active unified challenge');
    document.querySelector('[data-pv-challenge-mode="same"]').click();
    pvChallengeGame=document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="same"]');
    assert(pvChallengeGame&&/different way/i.test(pvChallengeGame.textContent),'Same-value challenge is selectable directly from the Challenge tab');
    assert(document.querySelectorAll('[data-gd-object]').length>0,'Same-value challenge starts from a representation the pupil can transform');

    document.querySelector('[data-pv-challenge-tab="custom"]').click();
    const pvSource=document.getElementById('pv-custom-answer-source');
    assert(pvSource,'Custom Place Value challenges remain available alongside the unified standard task set');
    assert([...pvSource.options].some(o=>o.value==='total'),'Custom challenge can still bind to the represented total');
    pvSource.value='total';
    pvSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('pv-total').textContent.trim()==='?','Binding a custom challenge answer still hides that pupil-facing value');
    const liveBefore=document.getElementById('pv-custom-live-answer').textContent.trim();
    document.querySelector('[data-pv-add="4"]').click();
    const liveAfter=document.getElementById('pv-custom-live-answer').textContent.trim();
    assert(liveAfter!==liveBefore,'Custom live answer still updates when the board changes');
    document.getElementById('pv-clear-challenge').click();
    assert(document.querySelector('[data-pv-challenge-mode="build"]'),'Ending a custom challenge returns to the unified standard challenge picker');

    document.querySelector('[data-pv-workflow="setup"]').click();

    const rangeSelect=document.getElementById('pv-range');
    assert(rangeSelect&&[...rangeSelect.options].some(o=>o.value==='thousands')&&[...rangeSelect.options].some(o=>o.value==='decimals'),'Place Value exposes compact whole-number and decimal place presets');
    const rangeInput=document.getElementById('pv-value');
    rangeInput.value='734';document.getElementById('pv-build').click();
    rangeSelect.value='thousands';rangeSelect.dispatchEvent(new Event('change',{bubbles:true}));
    assert(numberText('#pv-total')===734,'Changing to the 1,000 → 1 place window preserves a representable whole number');
    let headings=[...document.querySelectorAll('.gd-pv-head strong')].map(x=>x.textContent.trim());
    assert(headings.length===4&&headings[0]==='1,000'&&headings[3]==='1','Thousands preset renders only the four required whole-number columns');
    const high=document.getElementById('pv-range-high'),low=document.getElementById('pv-range-low');
    high.value='5';high.dispatchEvent(new Event('change',{bubbles:true}));
    document.getElementById('pv-range-low').value='8';document.getElementById('pv-range-low').dispatchEvent(new Event('change',{bubbles:true}));
    headings=[...document.querySelectorAll('.gd-pv-head strong')].map(x=>x.textContent.trim());
    assert(headings.join('|')==='100|10|1|0.1','Custom Highest/Lowest selectors can create a four-column mixed whole/decimal board');
    document.getElementById('pv-range').value='decimals';document.getElementById('pv-range').dispatchEvent(new Event('change',{bubbles:true}));
    headings=[...document.querySelectorAll('.gd-pv-head strong')].map(x=>x.textContent.trim());
    assert(headings[0]==='1,000'&&headings[headings.length-1]==='0.001','Decimal preset reaches thousandths');
    document.getElementById('pv-range').value='standard';document.getElementById('pv-range').dispatchEvent(new Event('change',{bubbles:true}));

    document.getElementById('pv-value').value='0';document.getElementById('pv-build').click();
    document.querySelector('[data-pv-add="3"]').click();
    assert(numberText('#pv-total')===10,'A selected tens counter starts the exchange test at value 10');
    let split=document.querySelector('[data-gd-action="split-down"]');
    assert(split&&!split.disabled,'Selected ten can split into ten ones');
    split.click();
    assert(numberText('#pv-total')===10&&document.querySelector('[data-pv-count="4"]').textContent==='10','Splitting one ten creates ten ones without changing value');
    let exchange=document.querySelector('[data-gd-action="exchange-up"]');
    assert(exchange&&!exchange.disabled,'Ten selected-place counters can exchange upward');
    exchange.click();
    assert(numberText('#pv-total')===10&&document.querySelector('[data-pv-count="3"]').textContent==='1'&&document.querySelector('[data-pv-count="4"]').textContent==='0','Exchanging ten ones creates one ten without changing value');

    document.querySelector('[data-pv-workflow="activity"]').click();
    const pvActivityModes=['powers','build','exact','regroup','same','read','hidden','digit','add'];
    assert(pvActivityModes.every(mode=>document.querySelector('[data-pv-activity-mode="'+mode+'"]')),'Teach / play exposes powers, build, exact, regroup, same-value, read, hidden-place, digit-value and addition activities');
    document.querySelector('[data-pv-activity-mode="powers"]').click();
    assert(document.querySelectorAll('.gd-pv-digit-row .gd-pv-digit-cell').length===7,'Powers-of-ten demo aligns one digit card with every visible place');
    assert(document.querySelectorAll('.gd-pv-digit-row .is-decimal-start').length===1,'Powers-of-ten demo keeps one fixed decimal boundary');
    const timesTen=document.querySelector('[data-pv-power="1"]');
    assert(timesTen&&!timesTen.disabled,'Powers-of-ten demo exposes ×10 when the result fits the active place range');
    timesTen.click();
    assert(numberText('#pv-total')===100,'×10 demo moves the represented value from 10 to 100 (actual: '+document.getElementById('pv-total').textContent+')');
    assert(document.querySelector('.gd-pv-activity-head em').textContent.includes('Digits moved 1 place left'),'×10 demo explicitly explains digit movement instead of moving the decimal point');

    document.querySelector('[data-pv-activity-mode="build"]').click();
    assert(document.querySelector('.gd-pv-activity--game [data-pv-activity-check]')&&document.querySelector('[data-pv-activity-another]'),'Build-target game puts Check and Another directly on the widget');
    assert(document.querySelectorAll('[data-gd-object]').length===0,'Build-target game starts with a clean board for the pupil');
    document.querySelector('[data-pv-workflow="export"]').click();
    let pvBuildSvg=null;
    const pvOldBuildDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{pvBuildSvg=svg.cloneNode(true)};
    document.getElementById('pv-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=pvOldBuildDownload;
    assert(pvBuildSvg&&pvBuildSvg.dataset.paperStyle==='plain','Build-target paper export uses the plain worksheet layout');
    assert(!pvBuildSvg.textContent.includes('Working / answer')&&!pvBuildSvg.textContent.includes('Number represented')&&!pvBuildSvg.textContent.includes('Board representation'),'Build-target paper export uses the chart itself as the response area and contains no dashboard leftovers');
    document.querySelector('[data-pv-workflow="activity"]').click();

    document.querySelector('[data-pv-activity-mode="exact"]').click();
    assert(document.getElementById('pv-activity-budget'),'Exact-counter game lets the teacher choose the counter budget');
    assert(/exactly 5 counters/i.test(document.querySelector('.gd-pv-activity--game').textContent),'Exact-counter game shows the counter constraint on the board');

    document.querySelector('[data-pv-activity-mode="regroup"]').click();
    assert(document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="regroup"]'),'Regroup activity uses the live Place Value board');
    assert([...document.querySelectorAll('[data-pv-count]')].some(el=>Number(el.textContent)>9),'Regroup activity starts from a genuinely non-standard representation');

    document.querySelector('[data-pv-activity-mode="same"]').click();
    const sameGame=document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="same"]');
    assert(sameGame&&/different way/i.test(sameGame.textContent),'Same-value activity explicitly asks for a different equivalent representation');
    assert(document.querySelectorAll('[data-gd-object]').length>0,'Same-value activity starts from a visible representation that the pupil can transform');

    document.querySelector('[data-pv-activity-mode="read"]').click();
    assert(document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="read"] [data-pv-activity-answer]'),'Read-number activity provides a direct pupil answer box');
    assert(document.getElementById('pv-total').textContent.trim()==='?'&&/Hidden for task/.test(document.getElementById('pv-expanded').textContent),'Read-number activity hides the dashboard answer');
    assert([...document.querySelectorAll('[data-pv-add]')].every(button=>button.disabled),'Read-number interpretation locks board editing while the pupil answers');

    document.querySelector('[data-pv-activity-mode="hidden"]').click();
    assert(document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="hidden"] [data-pv-activity-answer]'),'Hidden-place activity provides a pupil answer box');
    assert(document.querySelectorAll('.gd-pv-counter.is-activity-hidden').length>0,'Hidden-place activity genuinely hides one place-value column of counters');

    document.querySelector('[data-pv-activity-mode="digit"]').click();
    const digitGame=document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="digit"]');
    assert(digitGame&&/value of the digit/i.test(digitGame.textContent)&&digitGame.querySelector('[data-pv-activity-answer]'),'Digit-value activity asks for the value of a digit and accepts a direct answer');
    const digitTarget=document.querySelector('.gd-pv-column.is-activity-target');
    assert(digitTarget,'Digit-value activity visibly marks the place-value column being asked about');
    const digitPlace=Number(digitTarget.querySelector('.gd-pv-head strong').textContent.replace(/,/g,''));
    assert(Math.abs(digitPlace-1)>1e-12,'Digit-value activity prefers a place where digit and digit value are meaningfully different');

    document.querySelector('[data-pv-workflow="setup"]').click();
    const repButtons=[...document.querySelectorAll('[data-pv-representation]')];
    assert(repButtons.length===3&&repButtons.map(b=>b.dataset.pvRepresentation).join('|')==='counters|abacus|both','Place Value exposes Counters, Abacus and Both representations');
    document.getElementById('pv-value').value='99';document.getElementById('pv-build').click();
    document.querySelector('[data-pv-representation="abacus"]').click();
    assert(document.querySelector('.gd-pv-abacus')&&!document.querySelector('.gd-pv-board-wrap'),'Abacus mode replaces the counter chart with a place-value abacus');
    let onesRod=[...document.querySelectorAll('[data-pv-abacus-rod]')].find(rod=>rod.querySelector('.gd-pv-abacus-label strong')?.textContent.trim()==='1');
    assert(onesRod,'Abacus exposes an ones rod');
    assert(onesRod.querySelector('[data-pv-abacus-count]').textContent.trim()==='9','Abacus mirrors the existing number 99');
    onesRod.querySelector('[data-pv-abacus-nudge$=":1"]').click();
    assert(numberText('#pv-total')===100,'Adding the tenth ones bead automatically carries to the next place');
    assert(/Exchanged 10 ones for 1 ten/i.test(document.getElementById('pv-hint').textContent),'Abacus carry is explained as a 10-to-1 exchange');

    document.querySelector('[data-pv-representation="both"]').click();
    assert(document.querySelector('.gd-pv-abacus')&&document.querySelector('.gd-pv-board-wrap'),'Both mode shows linked counter and abacus representations together');
    const beforeLinked=numberText('#pv-total');
    onesRod=[...document.querySelectorAll('[data-pv-abacus-rod]')].find(rod=>rod.querySelector('.gd-pv-abacus-label strong')?.textContent.trim()==='1');
    onesRod.querySelector('[data-pv-abacus-nudge$=":1"]').click();
    assert(numberText('#pv-total')===beforeLinked+1,'Changing the abacus in Both mode updates the shared place-value number');
    assert(document.querySelectorAll('[data-gd-object][data-pv-place]').length>0,'Linked counter representation updates from the same shared number model');

    document.querySelector('[data-pv-workflow="activity"]').click();
    document.querySelector('[data-pv-activity-mode="add"]').click();
    assert(document.querySelector('.gd-pv-abacus'),'Starting Addition from Counters switches to the abacus representation');
    const addA=document.getElementById('pv-add-a'),addB=document.getElementById('pv-add-b');
    addA.value='247';addB.value='185';document.getElementById('pv-add-set').click();
    assert(numberText('#pv-total')===247,'Addition starts with the first addend already represented');
    assert(/Start with 247\. Add 185/.test(document.querySelector('.gd-pv-activity-head strong').textContent),'Addition gives explicit start-and-add wording');
    let nextPlace=document.querySelector('[data-pv-add-next]');
    assert(nextPlace&&!nextPlace.disabled,'Teach addition exposes a guided Next place action');
    nextPlace.click();
    assert(numberText('#pv-total')===252,'First guided addition step adds the ones');
    assert(/Exchanged 10 ones for 1 ten/i.test(document.querySelector('.gd-pv-activity-head em').textContent),'Guided addition visibly explains the ones carry in the activity card');
    document.querySelector('[data-pv-add-next]').click();
    assert(numberText('#pv-total')===332,'Second guided addition step adds the tens with regrouping');
    document.querySelector('[data-pv-add-next]').click();
    assert(numberText('#pv-total')===432,'Final guided addition step reaches the correct sum');
    document.querySelector('[data-pv-activity-check]').click();
    assert(/Correct/.test(document.querySelector('.gd-pv-activity-head em').textContent),'Addition Check confirms the completed abacus sum');

    document.querySelector('[data-pv-workflow="export"]').click();
    let pvAbacusSvg=null;
    const pvOldAbacusDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{pvAbacusSvg=svg.cloneNode(true)};
    document.getElementById('pv-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=pvOldAbacusDownload;
    assert(pvAbacusSvg&&pvAbacusSvg.querySelectorAll('[data-pv-paper-counter]').length>0&&pvAbacusSvg.textContent.includes('Starting representation')&&pvAbacusSvg.textContent.includes('Your representation'),'Addition worksheet provides starting counters and a blank final chart');

    document.querySelector('[data-pv-workflow="challenge"]').click();
    document.querySelector('[data-pv-challenge-mode="add"]').click();
    assert(document.querySelector('.gd-pv-activity--game[data-pv-activity-kind="add"]')&&document.querySelector('.gd-pv-abacus'),'Addition is available as a direct pupil challenge on the abacus');

    document.querySelector('[data-pv-workflow="setup"]').click();
    document.querySelector('[data-pv-representation="counters"]').click();
    const canvas=document.getElementById('pv-canvas');
    assert(canvas&&getComputedStyle(canvas).touchAction==='pan-y','Place Value empty board preserves vertical touch scrolling');
  }
  function testFractions(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.fractionWall,'Fraction Wall is registered');
    TT99Goodies.fractionWall();

    assert(document.querySelectorAll('[data-fw-row]').length===12,'Fraction Wall has denominators 1 to 12');
    assert(document.querySelectorAll('[data-fw-row="2"] .gd-fr-cell.is-on').length===1,'Default focus is one half');
    assert(document.querySelectorAll('[data-fw-row="4"] .gd-fr-cell.is-equivalent').length===2,'One half automatically highlights two quarters');
    assert(document.querySelectorAll('[data-fw-row="6"] .gd-fr-cell.is-equivalent').length===3,'One half automatically highlights three sixths');

    const threeQuarters=document.querySelector('[data-fw-wall="4:2"]');
    assert(threeQuarters,'Three-quarters endpoint exists on the wall');
    threeQuarters.click();
    assert(document.querySelector('.gd-fr-focus strong').textContent.trim()==='3/4','Wall tap selects three quarters');
    assert(document.querySelectorAll('[data-fw-row="8"] .gd-fr-cell.is-equivalent').length===6,'Three quarters automatically highlights six eighths');
    assert(document.querySelectorAll('[data-fw-row="12"] .gd-fr-cell.is-equivalent').length===9,'Three quarters automatically highlights nine twelfths');

    document.querySelector('[data-fw-use="a"]').click();
    assert(document.getElementById('fw-an').value==='3'&&document.getElementById('fw-ad').value==='4','Selected wall fraction can be sent directly to A');

    const bTwoThirds=document.querySelector('[data-fw-set="b:2"]');
    assert(bTwoThirds,'B comparison bar exposes direct numerator segments');
    bTwoThirds.click();
    assert(document.getElementById('fw-bn').value==='2'&&document.getElementById('fw-bd').value==='3','Tapping B bar changes its numerator to two thirds');
    assert(document.querySelector('.gd-fr-equation').textContent.replace(/\s+/g,'').includes('3/4>2/3'),'Comparison updates automatically after direct edits');

    const an=document.getElementById('fw-an'),ad=document.getElementById('fw-ad');
    an.value='7';ad.value='4';
    an.dispatchEvent(new Event('input',{bubbles:true}));
    assert(an.value==='7'&&ad.value==='4','Quick setup preserves improper fractions');
    assert(document.querySelectorAll('[data-fw-direct="a"] .gd-fr-bar').length===2,'Improper fraction renders across multiple wholes');
    assert(document.querySelectorAll('[data-fw-direct="a"] .gd-fr-piece.is-fill').length===7,'Improper fraction keeps all seven quarters visible');

    document.querySelector('[data-fw-mode="workbench"]').click();
    assert(document.getElementById('fw-strip-canvas'),'Fractions exposes a direct strip workbench');
    assert(document.querySelectorAll('#fw-strip-canvas [data-gd-object]').length===2,'Fraction workbench starts with two comparison strips');
    assert(getComputedStyle(document.getElementById('fw-strip-canvas')).touchAction==='pan-y','Fraction workbench preserves vertical touch scrolling outside strips');
    let stageAddStrip=document.querySelector('[data-gd-action="add"]');
    assert(stageAddStrip&&stageAddStrip.getAttribute('aria-label').includes('3/4'),'Fraction workbench exposes the selected wall fraction as a direct stage add action');
    stageAddStrip.click();
    assert(document.querySelectorAll('#fw-strip-canvas [data-gd-object]').length===3,'Fraction workbench can add a strip without reopening teacher controls');
    assert(document.querySelector('#fw-strip-canvas [data-gd-object].is-selected .gd-fr-strip-head strong').textContent.trim()==='3/4','New stage-added strip is selected for immediate manipulation');
    document.querySelector('[data-gd-action="undo"]').click();
    assert(document.querySelectorAll('#fw-strip-canvas [data-gd-object]').length===2,'Fraction workbench Undo reverses a stage add cleanly');

    let strip=document.querySelector('#fw-strip-canvas [data-gd-object]');
    let sr=strip.getBoundingClientRect();
    pointer(strip,'pointerdown',sr.left+20,sr.top+20,51);
    pointer(strip,'pointerup',sr.left+20,sr.top+20,51);
    assert(strip.classList.contains('is-selected'),'Fraction strip can be selected directly');

    document.querySelector('[data-gd-action="duplicate"]').click();
    assert(document.querySelectorAll('#fw-strip-canvas [data-gd-object]').length===3,'Duplicate creates another fraction strip');
    assert(document.querySelector('#fw-strip-canvas [data-gd-object].is-selected .gd-fr-strip-head strong').textContent.trim()==='1/2','Duplicated strip remains selected');

    document.querySelector('[data-gd-action="split"]').click();
    assert(document.querySelector('#fw-strip-canvas [data-gd-object].is-selected .gd-fr-strip-head strong').textContent.trim()==='2/4','Split partitions a strip into twice as many equal pieces');
    assert(document.querySelectorAll('#fw-strip-canvas [data-gd-object].is-equivalent').length>=1,'Equivalent strips highlight automatically after partitioning');

    document.querySelector('[data-gd-action="simplify"]').click();
    assert(document.querySelector('#fw-strip-canvas [data-gd-object].is-selected .gd-fr-strip-head strong').textContent.trim()==='1/2','Simplify returns an equivalent strip to lowest terms');

    document.getElementById('fw-align').click();
    const aligned=[...document.querySelectorAll('#fw-strip-canvas [data-gd-object]')].map(x=>x.style.left);
    assert(aligned.every(x=>x==='24px'),'Align strips gives all comparison strips a common starting point');

    strip=document.querySelector('#fw-strip-canvas [data-gd-object].is-selected');
    sr=strip.getBoundingClientRect();
    pointer(strip,'pointerdown',sr.left+20,sr.top+20,52);
    pointer(strip,'pointermove',sr.left+80,sr.top+20,52);
    pointer(strip,'pointerup',sr.left+80,sr.top+20,52);
    strip=document.querySelector('#fw-strip-canvas [data-gd-object].is-selected');
    assert(parseFloat(strip.style.left)>24,'Selected fraction strip can be dragged directly');

    document.querySelector('[data-fw-mode="wall"]').click();
    assert(document.querySelectorAll('[data-fw-row]').length===12,'Switching back restores the full fraction wall without losing the existing tool');

    document.querySelector('[data-fw-workflow="export"]').click();
    assert(document.getElementById('fw-copy-image')&&document.getElementById('fw-png')&&document.getElementById('fw-svg-download')&&document.getElementById('fw-print'),'Fractions export exposes copy, PNG, SVG and Print/PDF actions');
    let fwCapturedSvg=null,fwCapturedName='';
    const fwOldDownloadSvg=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{fwCapturedSvg=svg.cloneNode(true);fwCapturedName=name};
    document.getElementById('fw-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=fwOldDownloadSvg;
    assert(fwCapturedSvg&&fwCapturedSvg.dataset.fwExport==='wall','Fraction Wall exports as a deterministic SVG model');
    assert(fwCapturedSvg.querySelectorAll('rect').length>30,'Fraction Wall SVG keeps the segmented mathematical structure');
    assert(fwCapturedSvg.textContent.includes('Fraction wall'),'Fraction Wall SVG includes its semantic heading');
    assert(fwCapturedName.includes('fraction-wall'),'Fraction Wall export has a reusable filename');

    document.querySelector('[data-fw-workflow="challenge"]').click();
    assert(document.querySelector('[data-fw-challenge-tab="standard"]'),'Fractions uses the shared Standard / Custom challenge language');
    assert(document.querySelector('[data-fw-challenge-type="identify-strip"]'),'Read-a-strip challenge is available');
    document.querySelector('[data-fw-challenge-type="identify-strip"]').click();
    document.getElementById('fw-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Fractions challenge appears above the representation');
    assert(document.getElementById('fw-strip-canvas'),'Read-a-strip challenge switches to the strip representation');
    assert(!document.querySelector('[data-gd-action="add"]'),'Read-only standard strip challenge does not expose the stage add action');
    assert(!document.querySelector('#fw-strip-canvas [data-gd-object] .gd-fr-strip-head strong'),'Read-a-strip challenge omits the target fraction label');
    assert(document.querySelector('[data-challenge-action="another"]'),'Fractions standard challenge exposes Another like this');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer:'),'Fractions challenge reveals its answer contextually');
    assert(document.querySelector('#fw-strip-canvas [data-gd-object] .gd-fr-strip-head strong').textContent.trim()!=='?','Reveal restores the hidden strip fraction');

    document.querySelector('[data-fw-workflow="export"]').click();
    assert(document.querySelector('[data-fw-export-mode="challenge"]'),'Active Fractions challenge offers Challenge card export');
    let fwChallengeSvg=null;
    const fwOldChallengeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{fwChallengeSvg=svg.cloneNode(true)};
    document.getElementById('fw-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=fwOldChallengeDownload;
    assert(fwChallengeSvg&&fwChallengeSvg.querySelectorAll('rect[height="27"]').length>1,'Fractions challenge card embeds the vector strip model');
    assert(!fwChallengeSvg.textContent.includes('Answer:'),'Fractions pupil challenge export never includes a revealed answer label');
    assert(![...fwChallengeSvg.querySelectorAll('text')].some(x=>/^[0-9]+[/][0-9]+$/.test(x.textContent.trim())),'Fractions pupil export omits the target strip label after teacher reveal');
    assert(fwChallengeSvg.textContent.includes('shaded parts')&&fwChallengeSvg.textContent.includes('equal parts'),'Fractions challenge-card export includes the pupil prompt');

    document.querySelector('[data-fw-workflow="challenge"]').click();
    document.querySelector('[data-challenge-action="another"]').click();
    assert(!document.querySelector('#fw-strip-canvas [data-gd-object] .gd-fr-strip-head strong'),'Another creates the next hidden strip challenge directly');

    document.querySelector('[data-fw-workflow="challenge"]').click();
    document.querySelector('[data-fw-challenge-cat="read"]').click();
    const equivalentChallenge=document.querySelector('[data-fw-challenge-type="equivalent-strip"]');
    assert(equivalentChallenge,'Equivalent-strip challenge is available');
    equivalentChallenge.click();
    document.getElementById('fw-generate').click();
    assert(document.querySelectorAll('#fw-strip-canvas [data-gd-object]').length===2,'Equivalent challenge creates two aligned strips');
    assert(!document.querySelectorAll('#fw-strip-canvas [data-gd-object]')[1].querySelector('.gd-fr-strip-head strong'),'Equivalent challenge omits the target equivalent fraction label');

    document.querySelector('[data-fw-workflow="challenge"]').click();
    document.querySelector('[data-fw-challenge-tab="custom"]').click();
    assert(document.querySelector('[data-gd-action="add"]'),'Custom strip challenge restores the live stage add action');
    const fwSource=document.getElementById('fw-custom-answer-source');
    assert(fwSource,'Fractions custom challenge exposes live answer sources');
    assert([...fwSource.options].some(o=>o.value==='strip:1:fraction'),'Fractions custom answer can bind to a live strip fraction');
    assert([...fwSource.options].some(o=>o.value==='strip:1:simplified'),'Fractions custom answer can bind to a simplified strip value');
    assert([...fwSource.options].some(o=>o.value==='strip:1:mixed'),'Fractions custom answer can bind to a mixed-number value');
    fwSource.value='strip:1:fraction';
    fwSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('#fw-strip-canvas [data-gd-object="1"] .gd-fr-strip-head strong').textContent.trim()==='?'&&!document.querySelector('#fw-strip-canvas [data-gd-object="1"] small'),'Binding a custom answer hides both the strip label and equivalent-value hint');
    const fwLiveBefore=document.getElementById('fw-custom-live-answer').textContent.trim();
    const stripOnePieces=[...document.querySelectorAll('[data-fr-strip-piece^="1:"]')];
    assert(stripOnePieces.length>=2,'Bound strip exposes editable fraction segments');
    stripOnePieces[stripOnePieces.length-1].click();
    const fwLiveAfter=document.getElementById('fw-custom-live-answer').textContent.trim();
    assert(fwLiveAfter!==fwLiveBefore,'Editing a bound strip updates the custom answer immediately');

    document.getElementById('fw-clear-challenge').click();
    assert(document.querySelectorAll('[data-fw-row]').length===12,'Ending a Fractions challenge restores the teacher wall setup');
    assert(document.querySelector('.gd-fr-equation').textContent.replace(/\s+/g,'').includes('7/4>2/3'),'Fractions challenge restoration recovers the previous comparison values');

    document.querySelector('[data-fw-workflow="challenge"]').click();
    document.querySelector('[data-fw-challenge-cat="compare"]').click();
    assert(document.querySelector('[data-fw-challenge-type="compare-strips"]'),'Visual fraction comparison challenge is available');
    document.querySelector('[data-fw-challenge-cat="convert"]').click();
    assert(document.querySelector('[data-fw-challenge-type="simplify-strip"]'),'Simplify-fraction challenge is available');
    assert(document.querySelector('[data-fw-challenge-type="mixed-improper"]'),'Improper-to-mixed challenge is available');
    document.querySelector('[data-fw-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-fw-challenge-type="denominator-misconception"]'),'Denominator misconception challenge is available');
  }
  function testGeoboard(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.geoboard,'Geoboard is registered');
    TT99Goodies.geoboard();

    function clickPeg(pos){
      const peg=document.querySelector('[data-gp="'+pos+'"]');
      assert(peg,'Geoboard peg '+pos+' exists');
      peg.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    }

    clickPeg('0,0');
    clickPeg('4,0');
    clickPeg('4,3');
    assert(document.querySelectorAll('[data-ge-vertex]').length===3,'Three peg taps create three vertices');
    let readout=document.getElementById('ge-readout').textContent;
    assert(readout.includes('Perimeter ≈ 12.00 units'),'3-4-5 triangle perimeter is 12');
    assert(readout.includes('Area = 6.00 square units'),'3-4-5 triangle area is 6');

    let vertex=document.querySelector('[data-ge-vertex="1"]');
    const target=document.querySelector('[data-gp="3,0"]');
    const vr=vertex.getBoundingClientRect(),tr=target.getBoundingClientRect();
    const sx=vr.left+vr.width/2,sy=vr.top+vr.height/2;
    const tx=tr.left+tr.width/2,ty=tr.top+tr.height/2;
    pointer(vertex,'pointerdown',sx,sy,21);
    pointer(vertex,'pointermove',tx,ty,21);
    pointer(vertex,'pointerup',tx,ty,21);

    vertex=document.querySelector('[data-ge-vertex="1"]');
    assert(vertex&&vertex.dataset.gePos==='3,0','Dragging vertex B snaps it to the new peg');
    readout=document.getElementById('ge-readout').textContent;
    assert(readout.includes('Perimeter ≈ 11.16 units'),'Moved triangle perimeter updates immediately');
    assert(readout.includes('Area = 4.50 square units'),'Moved triangle area updates immediately');

    const del=document.querySelector('[data-ge-delete]');
    const stageUndoBefore=document.querySelector('[data-ge-undo-stage]'),stageRedoBefore=document.querySelector('[data-ge-redo-stage]');
    assert(stageUndoBefore&&stageRedoBefore,'Geoboard exposes Undo and Redo directly beside the live board');
    assert(!stageUndoBefore.disabled,'Geoboard on-stage Undo is available after vertex edits');
    assert(stageRedoBefore.disabled,'Geoboard on-stage Redo starts disabled before an undo');
    assert(del&&!del.hidden,'Selected vertex exposes direct delete');
    del.click();
    assert(document.querySelectorAll('[data-ge-vertex]').length===2,'Delete removes the selected vertex only');
    readout=document.getElementById('ge-readout').textContent;
    assert(readout.includes('Length ≈ 5.00 units'),'Two remaining vertices report segment length rather than a fake perimeter');

    let stageUndo=document.querySelector('[data-ge-undo-stage]');
    assert(stageUndo&&!stageUndo.disabled,'Geoboard on-stage Undo remains available after deletion');
    stageUndo.click();
    assert(document.querySelectorAll('[data-ge-vertex]').length===3,'Geoboard on-stage Undo restores the deleted vertex');
    assert(document.getElementById('ge-readout').textContent.includes('Area = 4.50 square units'),'Undo restores the moved triangle geometry');
    let stageRedo=document.querySelector('[data-ge-redo-stage]');
    assert(stageRedo&&!stageRedo.disabled,'Geoboard on-stage Redo becomes available after undo');
    stageRedo.click();
    assert(document.querySelectorAll('[data-ge-vertex]').length===2,'Geoboard on-stage Redo reapplies the deletion');
    stageUndo=document.querySelector('[data-ge-undo-stage]');
    stageUndo.click();
    assert(document.querySelectorAll('[data-ge-vertex]').length===3,'Geoboard on-stage Undo can restore the vertex again after redo');

    document.querySelector('[data-ge-workflow="export"]').click();
    assert(document.getElementById('ge-copy-image')&&document.getElementById('ge-png')&&document.getElementById('ge-svg-download')&&document.getElementById('ge-print'),'Geoboard export exposes copy, PNG, SVG and Print/PDF actions');
    let geCapturedSvg=null,geCapturedName='';
    const geOldDownloadSvg=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{geCapturedSvg=svg.cloneNode(true);geCapturedName=name};
    document.getElementById('ge-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=geOldDownloadSvg;
    assert(geCapturedSvg&&geCapturedSvg.dataset.geExport==='board','Geoboard board-only export is a deterministic SVG board');
    assert(geCapturedSvg.querySelectorAll('circle').length>=52,'Geoboard SVG export preserves the peg grid and vertices');
    assert(geCapturedSvg.querySelector('[data-ge-export-shape]'),'Geoboard SVG export carries the drawn geometry');
    assert(geCapturedSvg.textContent.includes('Area = 4.50 square units'),'Geoboard board-only export includes visible measurements');
    assert(geCapturedName.includes('geoboard-shape'),'Geoboard board export has a reusable filename');

    document.querySelector('[data-ge-workflow="challenge"]').click();
    assert(document.querySelector('[data-ge-challenge-tab="standard"]')&&document.querySelector('[data-ge-challenge-tab="custom"]'),'Geoboard uses the shared Standard / Custom challenge tabs');
    assert(document.querySelector('[data-ge-challenge-type="find-length"]'),'Geoboard length challenge is available');
    assert(document.querySelector('[data-ge-challenge-type="find-perimeter"]'),'Geoboard perimeter challenge is available');
    assert(document.querySelector('[data-ge-challenge-type="find-area"]'),'Geoboard area challenge is available');
    document.querySelector('[data-ge-challenge-type="find-length"]').click();
    document.getElementById('ge-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Geoboard challenge appears above the board');
    assert(document.querySelectorAll('[data-ge-vertex]').length===2,'Length challenge creates a two-point segment');
    assert(!document.getElementById('ge-readout'),'Length challenge omits the target measurement readout');
    assert(document.querySelector('[data-challenge-action="another"]'),'Geoboard standard challenge exposes Another like this');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer:'),'Geoboard challenge reveals its answer contextually');
    assert(!document.getElementById('ge-readout'),'Reveal keeps the focused diagram and shows the answer in the banner');

    document.querySelector('[data-ge-workflow="export"]').click();
    assert(document.querySelector('[data-ge-export-mode="challenge"]'),'Active Geoboard challenge offers Challenge card export');
    let geChallengeSvg=null;
    const geOldChallengeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{geChallengeSvg=svg.cloneNode(true)};
    document.getElementById('ge-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=geOldChallengeDownload;
    assert(geChallengeSvg&&geChallengeSvg.querySelector('[data-ge-export-board]'),'Geoboard challenge card embeds the vector board');
    assert(!geChallengeSvg.textContent.includes('Answer:'),'Geoboard pupil challenge export never includes a revealed answer label');
    assert(!geChallengeSvg.textContent.includes('Length ≈'),'Geoboard pupil export omits the calculated length after teacher reveal');
    assert(geChallengeSvg.textContent.includes('What is the length of segment AB?'),'Geoboard challenge-card export includes the pupil prompt');

    document.querySelector('[data-ge-workflow="challenge"]').click();
    document.querySelector('[data-ge-challenge-type="find-area"]').click();
    document.getElementById('ge-generate').click();
    assert(document.querySelectorAll('[data-ge-vertex]').length>=3,'Area challenge creates a polygon');
    assert(!document.getElementById('ge-readout'),'Area challenge omits the area readout while preserving the shape');

    document.querySelector('[data-ge-workflow="challenge"]').click();
    document.querySelector('[data-ge-challenge-tab="custom"]').click();
    const geSource=document.getElementById('ge-custom-answer-source');
    assert(geSource,'Geoboard custom challenge exposes live answer sources');
    for(const source of ['length','perimeter','area','perimeter-area','vertices']){
      assert([...geSource.options].some(o=>o.value===source),'Geoboard custom answer source '+source+' is available');
    }
    geSource.value='area';
    geSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('ge-readout').textContent.includes('Area = ?'),'Binding a custom answer to area hides the pupil-facing area');
    const geLiveBefore=document.getElementById('ge-custom-live-answer').textContent.trim();
    const geVertices=[...document.querySelectorAll('[data-ge-vertex]')].map(v=>{
      const [x,y]=v.dataset.gePos.split(',').map(Number);return{x,y};
    });
    const polygonArea=pts=>Math.abs(pts.reduce((sum,p,i)=>{
      const n=pts[(i+1)%pts.length];return sum+p.x*n.y-n.x*p.y;
    },0))/2;
    const geAreaBefore=polygonArea(geVertices),occupied=new Set(geVertices.map(p=>p.x+','+p.y));
    let geMove=null;
    for(let i=0;i<geVertices.length&&!geMove;i++){
      for(const peg of [...document.querySelectorAll('[data-gp]')]){
        if(occupied.has(peg.dataset.gp))continue;
        const [x,y]=peg.dataset.gp.split(',').map(Number),next=geVertices.map(p=>({...p}));
        next[i]={x,y};
        if(Math.abs(polygonArea(next)-geAreaBefore)>1e-9){geMove={i,peg};break}
      }
    }
    assert(geMove,'Geoboard has a deterministic vertex move that changes area');
    let geVertex=document.querySelector('[data-ge-vertex="'+geMove.i+'"]');
    const geVr=geVertex.getBoundingClientRect(),gePr=geMove.peg.getBoundingClientRect();
    pointer(geVertex,'pointerdown',geVr.left+geVr.width/2,geVr.top+geVr.height/2,71);
    pointer(geVertex,'pointermove',gePr.left+gePr.width/2,gePr.top+gePr.height/2,71);
    pointer(geVertex,'pointerup',gePr.left+gePr.width/2,gePr.top+gePr.height/2,71);
    const geLiveAfter=document.getElementById('ge-custom-live-answer').textContent.trim();
    assert(geLiveAfter!==geLiveBefore,'Geoboard live custom area answer updates when the polygon changes');

    document.getElementById('ge-clear-challenge').click();
    assert(document.querySelectorAll('[data-ge-vertex]').length===3,'Ending a Geoboard challenge restores the teacher shape');
    assert(document.getElementById('ge-readout').textContent.includes('Area = 4.50 square units'),'Ending a Geoboard challenge restores the original teacher measurements');

    document.querySelector('[data-ge-workflow="challenge"]').click();
    document.querySelector('[data-ge-challenge-cat="construct"]').click();
    assert(document.querySelector('[data-ge-challenge-type="build-area"]'),'Geoboard build-a-target-area challenge is available');
    document.querySelector('[data-ge-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-ge-challenge-type="area-perimeter-units"]'),'Geoboard units misconception challenge is available');
  }
  function testCoordinates(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.coordinateTool,'Coordinate tool is registered');
    TT99Goodies.coordinateTool();

    function coordClient(x,y){
      const svg=document.getElementById('co-svg');
      const min=Number(svg.dataset.coMin),max=Number(svg.dataset.coMax),W=600,pad=42;
      const step=(W-2*pad)/(max-min),r=svg.getBoundingClientRect();
      const px=pad+(x-min)*step,py=pad+(max-y)*step;
      return{svg,x:r.left+px/W*r.width,y:r.top+py/W*r.height};
    }
    function clickCoord(x,y){
      const p=coordClient(x,y);
      p.svg.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:p.x,clientY:p.y}));
    }

    clickCoord(2,3);
    clickCoord(8,4);
    assert(document.querySelectorAll('[data-co-point]').length===2,'Coordinate grid plots two points directly');
    assert(document.getElementById('co-readout').textContent.includes('(2, 3)'),'Coordinate readout includes the first point');

    let point=document.querySelector('[data-co-point="0"]');
    const start=point.getBoundingClientRect(),target=coordClient(4,5);
    pointer(point,'pointerdown',start.left+start.width/2,start.top+start.height/2,31);
    pointer(point,'pointermove',target.x,target.y,31);
    pointer(point,'pointerup',target.x,target.y,31);

    point=document.querySelector('[data-co-point="0"]');
    assert(point&&point.dataset.coPos==='4,5','Dragging a coordinate point snaps it to the new intersection');
    assert(document.getElementById('co-readout').textContent.includes('(4, 5)'),'Coordinate readout updates after drag');

    const del=document.querySelector('[data-co-delete]');
    const stageUndoBefore=document.querySelector('[data-co-undo-stage]'),stageRedoBefore=document.querySelector('[data-co-redo-stage]');
    assert(stageUndoBefore&&stageRedoBefore,'Coordinate grid exposes Undo and Redo directly beside the live grid');
    assert(!stageUndoBefore.disabled,'Coordinate on-stage Undo is available after point edits');
    assert(stageRedoBefore.disabled,'Coordinate on-stage Redo starts disabled before an undo');
    assert(del&&!del.hidden,'Selected coordinate point exposes direct delete');
    del.click();
    assert(document.querySelectorAll('[data-co-point]').length===1,'Delete removes only the selected coordinate point');

    let stageUndo=document.querySelector('[data-co-undo-stage]');
    assert(stageUndo&&!stageUndo.disabled,'Coordinate on-stage Undo remains available after deletion');
    stageUndo.click();
    assert(document.querySelectorAll('[data-co-point]').length===2,'Coordinate on-stage Undo restores the deleted point');
    assert(document.querySelector('[data-co-pos="4,5"]'),'Coordinate Undo restores the moved point position');
    let stageRedo=document.querySelector('[data-co-redo-stage]');
    assert(stageRedo&&!stageRedo.disabled,'Coordinate on-stage Redo becomes available after undo');
    stageRedo.click();
    assert(document.querySelectorAll('[data-co-point]').length===1,'Coordinate on-stage Redo reapplies the deletion');
    stageUndo=document.querySelector('[data-co-undo-stage]');
    stageUndo.click();
    assert(document.querySelectorAll('[data-co-point]').length===2,'Coordinate on-stage Undo can restore the point again after redo');

    const four=document.getElementById('co-four');
    four.checked=true;
    four.dispatchEvent(new Event('change',{bubbles:true}));
    clickCoord(-3,-2);
    assert(document.querySelectorAll('[data-co-point]').length===3,'Four-quadrant grid accepts a negative point');

    four.checked=false;
    four.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelectorAll('[data-co-point]').length===2,'Negative point is hidden in first-quadrant view');
    assert(document.getElementById('co-readout').textContent.includes('1 outside this grid is hidden'),'Grid switch reports preserved hidden point');

    four.checked=true;
    four.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelectorAll('[data-co-point]').length===3,'Negative point reappears when four quadrants return');
    assert(document.querySelector('[data-co-pos="-3,-2"]'),'Quadrant switching preserves the negative point data');

    document.querySelector('[data-co-workflow="export"]').click();
    assert(document.getElementById('co-copy-image')&&document.getElementById('co-png')&&document.getElementById('co-svg-download')&&document.getElementById('co-print'),'Coordinates export exposes copy, PNG, SVG and Print/PDF actions');
    let coCapturedSvg=null,coCapturedName='';
    const coOldDownloadSvg=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{coCapturedSvg=svg.cloneNode(true);coCapturedName=name};
    document.getElementById('co-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=coOldDownloadSvg;
    assert(coCapturedSvg&&coCapturedSvg.getAttribute('aria-label')==='Coordinate grid','Coordinates board-only export is a deterministic SVG grid');
    assert(coCapturedSvg.querySelectorAll('[data-co-paper-point]').length===3,'Coordinates SVG export preserves all visible four-quadrant points');
    assert(coCapturedSvg.textContent.includes('(-3, -2)'),'Coordinates SVG export preserves negative coordinates');
    assert(coCapturedName.includes('four-quadrants'),'Coordinates four-quadrant export has a reusable filename');

    document.querySelector('[data-co-workflow="challenge"]').click();
    assert(document.querySelector('[data-co-challenge-tab="standard"]')&&document.querySelector('[data-co-challenge-tab="custom"]'),'Coordinates uses the shared Standard / Custom challenge tabs');
    assert(document.querySelector('[data-co-challenge-type="read-coordinate"]'),'Read-coordinate challenge is available');
    assert(document.querySelector('[data-co-challenge-type="plot-coordinate"]'),'Plot-coordinate challenge is available');
    assert(document.querySelector('[data-co-challenge-type="missing-coordinate"]'),'Missing-coordinate challenge is available');

    document.querySelector('[data-co-challenge-type="read-coordinate"]').click();
    document.getElementById('co-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Coordinates challenge appears above the grid');
    let coPoint=document.querySelector('[data-co-point="0"]');
    assert(coPoint&&document.querySelector('[data-co-label="0"]').textContent.trim()==='A','Read-coordinate challenge hides the coordinate behind point A');
    assert(!coPoint.getAttribute('aria-label').includes('('),'Hidden coordinate does not leak through the point accessibility label');
    assert(!document.getElementById('co-readout'),'Hidden coordinate does not leak through the omitted grid readout');
    const fixedBefore=coPoint.dataset.coPos,fixedParts=fixedBefore.split(',').map(Number);
    const fixedTarget=coordClient(fixedParts[0]===10?9:fixedParts[0]+1,fixedParts[1]);
    const fixedRect=coPoint.getBoundingClientRect();
    pointer(coPoint,'pointerdown',fixedRect.left+fixedRect.width/2,fixedRect.top+fixedRect.height/2,61);
    pointer(coPoint,'pointermove',fixedTarget.x,fixedTarget.y,61);
    pointer(coPoint,'pointerup',fixedTarget.x,fixedTarget.y,61);
    coPoint=document.querySelector('[data-co-point="0"]');
    assert(coPoint.dataset.coPos===fixedBefore,'Given point stays fixed during a read-only Coordinates challenge');
    assert(!document.querySelector('[data-co-delete]')||document.querySelector('[data-co-delete]').hidden,'Fixed challenge point does not expose delete');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer:'),'Coordinates challenge reveals its answer contextually');
    assert(document.querySelector('[data-co-label="0"]').textContent.trim().includes('('),'Reveal restores the hidden coordinate label');

    document.querySelector('[data-co-workflow="export"]').click();
    assert(document.querySelector('[data-co-export-mode="challenge"]'),'Active Coordinates challenge offers Challenge card export');
    let coChallengeSvg=null;
    const coOldChallengeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{coChallengeSvg=svg.cloneNode(true)};
    document.getElementById('co-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=coOldChallengeDownload;
    assert(coChallengeSvg&&coChallengeSvg.querySelectorAll('[data-co-paper-point]').length===1&&coChallengeSvg.querySelectorAll('line').length>20,'Coordinates challenge card embeds the vector grid and supplied point');
    assert(!coChallengeSvg.textContent.includes('Answer:'),'Coordinates pupil challenge export never includes a revealed answer label');
    assert([...coChallengeSvg.querySelectorAll('text')].some(x=>x.textContent.trim()==='A')&&!coChallengeSvg.textContent.includes('Points:'),'Coordinates pupil export labels the point A without the coordinate readout after Reveal');
    assert(coChallengeSvg.textContent.includes('What are the coordinates of point A?'),'Coordinates challenge-card export includes the pupil prompt');

    document.querySelector('[data-co-workflow="challenge"]').click();
    document.querySelector('[data-co-challenge-cat="read"]').click();
    document.querySelector('[data-co-challenge-type="missing-coordinate"]').click();
    document.getElementById('co-generate').click();
    assert(document.querySelector('[data-co-label="0"]').textContent.includes('?'),'Missing-coordinate challenge hides only the requested coordinate component');

    document.querySelector('[data-co-workflow="challenge"]').click();
    document.querySelector('[data-co-challenge-type="plot-coordinate"]').click();
    document.getElementById('co-generate').click();
    assert(document.querySelectorAll('[data-co-point]').length===0,'Plot-coordinate challenge starts with a blank grid');
    clickCoord(3,4);
    assert(document.querySelectorAll('[data-co-point]').length===1,'Plot-coordinate challenge lets the pupil place a point directly');
    clickCoord(5,6);
    assert(document.querySelectorAll('[data-co-point]').length===1&&document.querySelector('[data-co-pos="5,6"]'),'Plot-coordinate challenge keeps one movable pupil point rather than accumulating guesses');

    document.querySelector('[data-co-workflow="export"]').click();
    let coPlotSvg=null;
    const coOldPlotDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{coPlotSvg=svg.cloneNode(true)};
    document.getElementById('co-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=coOldPlotDownload;
    assert(coPlotSvg&&!coPlotSvg.querySelector('[data-co-paper-point]'),'Plot-coordinate pupil card exports a blank grid even after the teacher tested a point');
    assert(coPlotSvg.textContent.includes('Plot and label point A at'),'Plot-coordinate pupil card keeps the target instruction');

    document.querySelector('[data-co-workflow="challenge"]').click();
    document.querySelector('[data-co-challenge-cat="transform"]').click();
    assert(document.querySelector('[data-co-challenge-type="reflect-axis"]'),'Axis-reflection challenge is available');
    assert(document.querySelector('[data-co-challenge-type="translate-point"]'),'Translation challenge is available');
    document.querySelector('[data-co-challenge-cat="reason"]').click();
    const quadrantChallenge=document.querySelector('[data-co-challenge-type="identify-quadrant"]');
    assert(quadrantChallenge,'Quadrant-identification challenge is available');
    quadrantChallenge.click();
    document.getElementById('co-generate').click();
    assert(Number(document.getElementById('co-svg').dataset.coMin)===-10,'Quadrant challenge automatically uses the four-quadrant grid');
    assert(document.querySelector('[data-co-label="0"]').textContent.trim()==='A','Quadrant challenge hides the coordinate while leaving the point visible');

    document.querySelector('[data-co-workflow="challenge"]').click();
    document.querySelector('[data-co-challenge-tab="custom"]').click();
    const coSource=document.getElementById('co-custom-answer-source');
    assert(coSource,'Coordinates custom challenge exposes live point answer sources');
    for(const source of ['point:0:coords','point:0:x','point:0:y','point:0:quadrant']){
      assert([...coSource.options].some(o=>o.value===source),'Coordinates custom answer source '+source+' is available');
    }
    coSource.value='point:0:coords';
    coSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-co-label="0"]').textContent.trim()==='A','Binding a custom coordinate answer hides the pupil-facing coordinate');
    const coLiveBefore=document.getElementById('co-custom-live-answer').textContent.trim();
    coPoint=document.querySelector('[data-co-point="0"]');
    const current=coPoint.dataset.coPos.split(',').map(Number);
    const nx=current[0]===10?9:current[0]+1,ny=current[1],coMove=coordClient(nx,ny),coRect=coPoint.getBoundingClientRect();
    pointer(coPoint,'pointerdown',coRect.left+coRect.width/2,coRect.top+coRect.height/2,62);
    pointer(coPoint,'pointermove',coMove.x,coMove.y,62);
    pointer(coPoint,'pointerup',coMove.x,coMove.y,62);
    assert(document.getElementById('co-custom-live-answer').textContent.trim()!==coLiveBefore,'Coordinates live custom answer updates when the bound point moves');

    document.getElementById('co-clear-challenge').click();
    assert(Number(document.getElementById('co-svg').dataset.coMin)===-10,'Ending a Coordinates challenge restores the teacher four-quadrant view');
    assert(document.querySelectorAll('[data-co-point]').length===3,'Ending a Coordinates challenge restores the teacher point set');
    assert(document.querySelector('[data-co-pos="-3,-2"]'),'Ending a Coordinates challenge restores the negative teacher point');
  }
  function testArrayWorkbench(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.arrayBuilder,'Array Builder is registered');
    TT99Goodies.arrayBuilder();

    let board=document.getElementById('ab-board');
    assert(board&&board.dataset.abRows==='4'&&board.dataset.abCols==='6','Array workbench opens as a 4 × 6 model');
    assert(document.querySelectorAll('[data-ab-cell]').length===24,'Array workbench renders one cell per object');
    assert(document.querySelector('[data-ab-equation]').textContent.trim()==='4 × 6 = 24','Array equation matches the model');
    assert(document.querySelector('.gd-array-maths').textContent.includes('6 + 6 + 6 + 6 = 24'),'Array shows repeated addition');
    assert(document.querySelector('.gd-array-maths').textContent.includes('24 ÷ 4 = 6'),'Array shows related division facts');
    assert(document.getElementById('ab-undo')?.disabled&&document.getElementById('ab-redo')?.disabled,'Array history starts clean');
    assert(document.querySelector('[data-ab-undo-stage]')?.disabled&&document.querySelector('[data-ab-redo-stage]')?.disabled,'Array stage exposes disabled Undo/Redo before the first edit');

    let colHandle=document.querySelector('[data-ab-resize="cols"]');
    colHandle.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    board=document.getElementById('ab-board');
    assert(board.dataset.abCols==='7'&&document.querySelectorAll('[data-ab-cell]').length===28,'Column resize handle changes the array with the keyboard');
    assert(!document.querySelector('[data-ab-undo-stage]').disabled,'Array stage Undo becomes available after a resize');
    document.querySelector('[data-ab-undo-stage]').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abCols==='6','Array stage Undo restores the previous column count');
    assert(!document.querySelector('[data-ab-redo-stage]').disabled,'Array stage Redo becomes available after Undo');
    document.querySelector('[data-ab-redo-stage]').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abCols==='7','Array stage Redo reapplies the column resize');
    let rowHandle=document.querySelector('[data-ab-resize="rows"]');
    rowHandle.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
    board=document.getElementById('ab-board');
    assert(board.dataset.abRows==='5'&&document.querySelectorAll('[data-ab-cell]').length===35,'Row resize handle changes the array with the keyboard');

    const setNumber=(id,value)=>{
      const input=document.getElementById(id);input.value=String(value);input.dispatchEvent(new Event('input',{bubbles:true}));
    };
    setNumber('ab-r',4);setNumber('ab-c',6);
    const rowSplit=document.getElementById('ab-row-split');
    rowSplit.value='2';rowSplit.dispatchEvent(new Event('change',{bubbles:true}));
    const colSplit=document.getElementById('ab-col-split');
    colSplit.value='3';colSplit.dispatchEvent(new Event('change',{bubbles:true}));
    board=document.getElementById('ab-board');
    assert(board.dataset.abRowSplit==='2'&&board.dataset.abColSplit==='3','Array stores row and column partitions explicitly');
    document.querySelector('[data-ab-undo-stage]').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abRowSplit==='2'&&board.dataset.abColSplit==='0','Array Undo removes only the most recent partition change');
    document.querySelector('[data-ab-redo-stage]').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abRowSplit==='2'&&board.dataset.abColSplit==='3','Array Redo restores the column partition');
    assert(document.querySelectorAll('.gd-array-cell.is-row-split').length===6,'Row partition crosses the full array width');
    assert(document.querySelectorAll('.gd-array-cell.is-col-split').length===4,'Column partition crosses the full array height');
    assert(document.querySelector('[data-ab-partial]').textContent.includes('2 × 3 + 2 × 3 + 2 × 3 + 2 × 3'),'Two partitions expose four partial products');

    document.getElementById('ab-swap').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abRows==='6'&&board.dataset.abCols==='4','Rotate / swap transposes the array dimensions');
    assert(board.dataset.abRowSplit==='3'&&board.dataset.abColSplit==='2','Rotate / swap transposes the partition positions too');
    assert(document.querySelector('[data-ab-equation]').textContent.trim()==='6 × 4 = 24','Rotated array keeps the same product');
    document.getElementById('ab-undo').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abRows==='4'&&board.dataset.abCols==='6'&&board.dataset.abRowSplit==='2'&&board.dataset.abColSplit==='3','Array panel Undo restores dimensions and partitions together');
    document.getElementById('ab-redo').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abRows==='6'&&board.dataset.abCols==='4'&&board.dataset.abRowSplit==='3'&&board.dataset.abColSplit==='2','Array panel Redo restores the rotated model');

    document.getElementById('ab-clear-splits').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abRowSplit==='0'&&board.dataset.abColSplit==='0'&&!document.querySelector('[data-ab-partial]'),'Clear partitions returns to a single whole array');

    setNumber('ab-r',4);setNumber('ab-c',6);
    board=document.getElementById('ab-board');
    colHandle=document.querySelector('[data-ab-resize="cols"]');
    const hr=colHandle.getBoundingClientRect(),br=board.getBoundingClientRect(),cellW=br.width/6;
    pointer(colHandle,'pointerdown',hr.left+hr.width/2,hr.top+hr.height/2,91);
    pointer(document,'pointermove',hr.left+hr.width/2+cellW*1.2,hr.top+hr.height/2,91);
    pointer(document,'pointerup',hr.left+hr.width/2+cellW*1.2,hr.top+hr.height/2,91);
    board=document.getElementById('ab-board');
    assert(Number(board.dataset.abCols)>=7,'Dragging the right edge directly increases columns');
    document.querySelector('[data-ab-undo-stage]').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abCols==='6','Array drag resize records one recoverable history step');

    setNumber('ab-r',4);setNumber('ab-c',6);
    board=document.getElementById('ab-board');
    rowHandle=document.querySelector('[data-ab-resize="rows"]');
    const rr=rowHandle.getBoundingClientRect(),br2=board.getBoundingClientRect(),cellH=br2.height/4;
    pointer(rowHandle,'pointerdown',rr.left+rr.width/2,rr.top+rr.height/2,92);
    pointer(document,'pointermove',rr.left+rr.width/2,rr.top+rr.height/2+cellH*1.2,92);
    pointer(document,'pointerup',rr.left+rr.width/2,rr.top+rr.height/2+cellH*1.2,92);
    board=document.getElementById('ab-board');
    assert(Number(board.dataset.abRows)>=5,'Dragging the bottom edge directly increases rows');

    setNumber('ab-r',4);setNumber('ab-c',6);
    let teacherRowSplit=document.getElementById('ab-row-split');
    teacherRowSplit.value='2';teacherRowSplit.dispatchEvent(new Event('change',{bubbles:true}));
    let teacherColSplit=document.getElementById('ab-col-split');
    teacherColSplit.value='3';teacherColSplit.dispatchEvent(new Event('change',{bubbles:true}));

    document.querySelector('[data-ab-workflow="export"]').click();
    assert(document.getElementById('ab-copy-image')&&document.getElementById('ab-png')&&document.getElementById('ab-svg-download')&&document.getElementById('ab-print'),'Array export exposes copy, PNG, SVG and Print/PDF actions');
    let abCapturedSvg=null,abCapturedName='';
    const abOldDownloadSvg=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{abCapturedSvg=svg.cloneNode(true);abCapturedName=name};
    document.getElementById('ab-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=abOldDownloadSvg;
    assert(abCapturedSvg&&abCapturedSvg.getAttribute('aria-label')==='Array diagram','Array-only export is a deterministic SVG model');
    assert(abCapturedSvg.querySelectorAll('[data-array-dot]').length===24,'Array SVG export preserves every object in the 4 × 6 model');
    assert(abCapturedSvg.querySelectorAll('line[stroke="#b77d16"]').length===2,'Array SVG export preserves both teacher partition lines');
    assert(abCapturedSvg.textContent.includes('4 × 6 = 24'),'Array-only export includes the visible multiplication fact');
    assert(abCapturedName.includes('array-4x6'),'Array-only export has a reusable dimension-based filename');

    const abRealRandom=Math.random;
    Math.random=()=>0;

    document.querySelector('[data-ab-workflow="challenge"]').click();
    assert(document.querySelector('[data-ab-challenge-tab="standard"]')&&document.querySelector('[data-ab-challenge-tab="custom"]'),'Arrays uses the shared Standard / Custom challenge tabs');
    for(const type of ['count-total','multiplication-fact','missing-factor']){
      assert(document.querySelector('[data-ab-challenge-type="'+type+'"]'),'Array challenge '+type+' is available');
    }
    document.getElementById('ab-generate').click();
    board=document.getElementById('ab-board');
    assert(document.querySelector('.gd-challenge-banner'),'Generated Array challenge appears above the board');
    assert(board.dataset.abFrozen==='true','Read-the-array challenge freezes the given array');
    assert(document.querySelector('[data-ab-undo-stage]').disabled&&document.querySelector('[data-ab-redo-stage]').disabled,'Frozen Array challenge disables stage history controls');
    assert(!document.querySelector('[data-ab-equation]'),'Count-the-array challenge omits the total equation');
    assert(!document.querySelector('[data-ab-repeated]')&&!document.querySelector('[data-ab-inverse]'),'Count-the-array challenge omits equivalent fact readouts');
    assert(document.querySelector('[data-ab-resize="cols"]').disabled&&document.querySelector('[data-ab-resize="rows"]').disabled,'Frozen Array challenge disables both resize handles');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer:'),'Array challenge reveals its answer contextually');
    assert(!document.querySelector('[data-ab-equation]').textContent.includes('?'),'Reveal restores the Array equation');
    assert(document.querySelector('[data-ab-repeated]').textContent.trim()!=='?','Reveal restores repeated addition');

    document.querySelector('[data-ab-workflow="export"]').click();
    assert(document.querySelector('[data-ab-export-mode="challenge"]'),'Active Array challenge offers Challenge card export');
    let abCountSvg=null;
    const abOldCountDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{abCountSvg=svg.cloneNode(true)};
    document.getElementById('ab-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=abOldCountDownload;
    assert(abCountSvg&&abCountSvg.querySelectorAll('[data-array-dot]').length>0,'Array challenge card embeds the vector array');
    assert(!abCountSvg.textContent.includes('Answer:'),'Array pupil challenge export never includes a revealed answer label');
    assert(!abCountSvg.querySelector('[data-ab-export-math]'),'Count-total pupil export omits the total and repeated-addition shortcuts after Reveal');

    document.querySelector('[data-ab-workflow="challenge"]').click();
    document.querySelector('[data-ab-challenge-type="missing-factor"]').click();
    document.getElementById('ab-generate').click();
    const hiddenHandle=[...document.querySelectorAll('[data-ab-resize]')].find(h=>h.querySelector('span').textContent.trim()==='?');
    assert(hiddenHandle,'Missing-factor challenge hides exactly one dimension handle');
    assert(!hiddenHandle.hasAttribute('aria-valuenow')&&hiddenHandle.getAttribute('aria-label').includes('hidden'),'Hidden Array dimension does not leak through slider accessibility metadata');
    assert(!document.querySelector('[data-ab-equation]'),'Missing-factor challenge omits the equation while hiding one dimension');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(![...document.querySelectorAll('[data-ab-resize]')].some(h=>h.querySelector('span').textContent.trim()==='?'),'Reveal restores the hidden Array dimension');

    document.querySelector('[data-ab-workflow="export"]').click();
    let abMissingSvg=null;
    const abOldMissingDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{abMissingSvg=svg.cloneNode(true)};
    document.getElementById('ab-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=abOldMissingDownload;
    assert([...abMissingSvg.querySelectorAll('text')].some(x=>x.textContent.trim().startsWith('?')),'Missing-factor pupil export re-hides the unknown dimension after Reveal');

    document.querySelector('[data-ab-workflow="challenge"]').click();
    document.querySelector('[data-ab-challenge-cat="build"]').click();
    assert(document.querySelector('[data-ab-challenge-type="related-division"]'),'Related-division challenge is available');
    const buildType=document.querySelector('[data-ab-challenge-type="build-array"]');
    assert(buildType,'Build-array challenge is available');
    buildType.click();
    document.getElementById('ab-generate').click();
    board=document.getElementById('ab-board');
    const targetRows=Number(board.dataset.abTargetRows),targetCols=Number(board.dataset.abTargetCols);
    assert(Number.isFinite(targetRows)&&Number.isFinite(targetCols)&&targetRows>=2&&targetCols>=2,'Build-array challenge exposes valid semantic target dimensions');
    assert(board.dataset.abFrozen==='false'&&!document.querySelector('[data-ab-resize="cols"]').disabled,'Build-array challenge keeps direct resizing active');
    for(let guard=0;guard<20&&Number(document.getElementById('ab-board').dataset.abRows)!==targetRows;guard++){
      board=document.getElementById('ab-board');
      const current=Number(board.dataset.abRows),handle=document.querySelector('[data-ab-resize="rows"]');
      handle.dispatchEvent(new KeyboardEvent('keydown',{key:current<targetRows?'ArrowDown':'ArrowUp',bubbles:true}));
    }
    for(let guard=0;guard<20&&Number(document.getElementById('ab-board').dataset.abCols)!==targetCols;guard++){
      board=document.getElementById('ab-board');
      const current=Number(board.dataset.abCols),handle=document.querySelector('[data-ab-resize="cols"]');
      handle.dispatchEvent(new KeyboardEvent('keydown',{key:current<targetCols?'ArrowRight':'ArrowLeft',bubbles:true}));
    }
    board=document.getElementById('ab-board');
    assert(Number(board.dataset.abRows)===targetRows&&Number(board.dataset.abCols)===targetCols,'Build-array challenge can be completed using the direct handles');
    assert(!document.querySelector('[data-ab-target-status]'),'Model does not give automatic correctness feedback');
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Build-array challenge confirms an exact construction after Check');

    document.querySelector('[data-ab-workflow="export"]').click();
    let abBuildSvg=null;
    const abOldBuildDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{abBuildSvg=svg.cloneNode(true)};
    document.getElementById('ab-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=abOldBuildDownload;
    assert(abBuildSvg.querySelector('rect[width="360"][height="360"]'),'Build-array pupil card contains a printable 12 × 12 construction scaffold');
    assert(abBuildSvg.querySelectorAll('line[stroke="#cbd9db"]').length===22,'Build-array pupil scaffold renders the internal 12 × 12 grid efficiently');
    assert(!abBuildSvg.querySelector('[data-array-dot]'),'Build-array pupil export does not include the teacher\\'s tested attempt');
    assert(abBuildSvg.textContent.includes('Draw or shade an array with'),'Build-array pupil card keeps the target instruction');

    document.querySelector('[data-ab-workflow="challenge"]').click();
    document.querySelector('[data-ab-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-ab-challenge-type="commutative-fact"]'),'Commutative-fact challenge is available');
    const partialType=document.querySelector('[data-ab-challenge-type="partial-products"]');
    assert(partialType,'Partial-products challenge is available');
    partialType.click();
    document.getElementById('ab-generate').click();
    board=document.getElementById('ab-board');
    assert(Number(board.dataset.abRowSplit)>0||Number(board.dataset.abColSplit)>0,'Partial-products challenge generates a real partition');
    assert(!document.querySelector('[data-ab-partial]'),'Partial-products challenge omits the decomposition answer');
    assert(!document.querySelector('[data-ab-equation]'),'Partial-products challenge omits the whole multiplication equation');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('[data-ab-partial]').textContent.includes('×'),'Reveal restores the partial-product calculation');

    document.querySelector('[data-ab-workflow="export"]').click();
    let abPartialSvg=null;
    const abOldPartialDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{abPartialSvg=svg.cloneNode(true)};
    document.getElementById('ab-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=abOldPartialDownload;
    assert(abPartialSvg.querySelector('line[stroke="#b77d16"]'),'Partial-products pupil export preserves the visual partition');
    assert(!abPartialSvg.querySelector('[data-ab-export-math]'),'Partial-products pupil export omits the decomposition after Reveal');

    document.querySelector('[data-ab-workflow="challenge"]').click();
    document.getElementById('ab-edit-challenge').click();
    assert(document.querySelector('[data-ab-challenge-tab="custom"]')?.classList.contains('is-active')||document.getElementById('ab-custom-answer-source'),'Editing an Array challenge opens Custom mode');
    assert(document.querySelector('[data-ab-equation]').textContent.trim()!=='?','Entering Custom mode clears generated hiding rules');
    const abSource=document.getElementById('ab-custom-answer-source');
    for(const source of ['rows','cols','total','multiplication','repeated','division','partial']){
      assert([...abSource.options].some(o=>o.value===source),'Array custom answer source '+source+' is available');
    }
    abSource.value='total';abSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('[data-ab-equation]').textContent.trim()==='?','Binding the Array total hides the direct multiplication answer');
    const abLiveBefore=document.getElementById('ab-custom-live-answer').textContent.trim();
    colHandle=document.querySelector('[data-ab-resize="cols"]');
    colHandle.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    const abLiveAfter=document.getElementById('ab-custom-live-answer').textContent.trim();
    assert(abLiveAfter!==abLiveBefore,'Array live custom total updates when the board resizes');

    const sourceAgain=document.getElementById('ab-custom-answer-source');
    sourceAgain.value='cols';sourceAgain.dispatchEvent(new Event('change',{bubbles:true}));
    colHandle=document.querySelector('[data-ab-resize="cols"]');
    assert(colHandle.querySelector('span').textContent.trim()==='?'&&!colHandle.hasAttribute('aria-valuenow'),'Binding the column count hides that dimension without accessibility leakage');

    document.querySelector('[data-ab-workflow="export"]').click();
    let abCustomSvg=null;
    const abOldCustomDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{abCustomSvg=svg.cloneNode(true)};
    document.getElementById('ab-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=abOldCustomDownload;
    assert(abCustomSvg.querySelector('[data-ab-export-cols]').textContent.trim().startsWith('?'),'Custom bound column remains hidden in the exported pupil card');

    document.querySelector('[data-ab-workflow="challenge"]').click();
    document.getElementById('ab-clear-challenge').click();
    board=document.getElementById('ab-board');
    assert(board.dataset.abRows==='4'&&board.dataset.abCols==='6','Ending an Array challenge restores the teacher dimensions');
    assert(board.dataset.abRowSplit==='2'&&board.dataset.abColSplit==='3','Ending an Array challenge restores the teacher partitions');
    Math.random=abRealRandom;
  }

  function testMoneyWorkbench(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.moneyTool,'UK Money tool is registered');
    TT99Goodies.moneyTool();

    function addMoneyFromStage(value){
      const add=document.querySelector('[data-gd-action="add-money"]');
      assert(add&&!add.disabled,'UK Money exposes Add money directly on the live board');
      if(!document.querySelector('.gd-money-stage-palette'))add.click();
      const palette=document.querySelector('.gd-money-stage-palette');
      assert(palette,'UK Money opens a temporary denomination palette on the board');
      const pick=palette.querySelector('[data-gd-action="add-money-piece"][data-mo-value="'+value+'"]');
      assert(pick,'UK Money stage palette contains denomination '+value+'p');
      pick.click();
    }

    let objects=[...document.querySelectorAll('#mo-canvas [data-gd-object]')];
    assert(objects.length===5,'UK Money opens with a five-piece £3.75 example');
    assert(document.querySelector('[data-mo-total]').textContent.trim()==='£3.75','UK Money totals the draggable pieces');
    assert(!document.querySelector('[data-mo-status]'),'UK Money does not display target feedback until a teacher activates a target');
    const fifty=document.querySelector('[data-mo-value="50"]'),pound=document.querySelector('[data-mo-value="100"]');
    assert(fifty.classList.contains('gd-money-object--hept'),'50p uses the curved seven-sided classroom coin silhouette');
    assert(fifty.querySelector('.gd-money-coin-art--hept path'),'50p artwork is a self-contained curved SVG shape rather than a cropped photograph');
    assert(pound.classList.contains('gd-money-object--dodec'),'£1 uses a recognisable twelve-sided token');
    assert(pound.classList.contains('gd-money-object--bimetal'),'£1 uses a bimetallic classroom treatment');
    assert([...document.querySelectorAll('#mo-canvas .gd-money-object--coin')].every(el=>el.querySelector('svg text')&&el.getAttribute('aria-label').includes('coin')),'Live coins include readable denomination artwork and accessible labels');
    assert(document.querySelectorAll('#mo-canvas .gd-money-object--coin .gd-money-coin-art').length===5,'Seeded live coins use clean scalable SVG artwork');
    assert(!document.querySelector('#mo-canvas .gd-money-object--coin img'),'Live coins no longer depend on cropped or filtered photographic imagery');
    const coinPicks=[...document.querySelectorAll('.gd-money-pick--coin')];
    assert(coinPicks.length===8,'UK Money exposes all eight circulating coin denominations');
    assert(coinPicks.every(p=>p.querySelector('.gd-money-coin-art')),'Every live coin palette choice uses the shared SVG classroom coin artwork');
    assert(document.querySelectorAll('.gd-money-pick__coin--copper').length===2&&document.querySelectorAll('.gd-money-pick__coin--silver').length===4&&document.querySelectorAll('.gd-money-pick__coin--bimetal').length===2,'Coin palette keeps copper, silver and bimetallic material families');
    const moneyCredits=[...document.querySelectorAll('.gd-money-credit')];
    assert(moneyCredits.some(x=>x.closest('#gd-controls')&&x.textContent.includes('Stylised UK classroom')),'UK Money explains that the teacher palette uses stylised classroom representations');
    assert([...document.querySelectorAll('#mo-canvas [data-gd-object]')].every(x=>x.getAttribute('aria-label').includes('stylised UK classroom')),'Live money retains accessible stylised-classroom labels');
    const notePicks=[...document.querySelectorAll('.gd-money-pick--note')];
    assert(notePicks.length===4&&notePicks.every(p=>!p.querySelector('img')),'Banknotes remain clearly stylised classroom representations rather than realistic note images');

    const stageMoneyAdd=document.querySelector('[data-gd-action="add-money"]');
    assert(stageMoneyAdd&&!stageMoneyAdd.disabled,'UK Money keeps a compact Add money action on the live board');
    stageMoneyAdd.click();
    assert(document.querySelectorAll('.gd-money-stage-palette [data-gd-action="add-money-piece"]').length===12,'Money stage palette exposes all 12 supported denominations');
    assert(document.querySelectorAll('.gd-money-stage-palette .gd-money-pick__coin .gd-money-coin-art').length===8,'Money stage palette uses the shared SVG artwork for all eight coins');
    assert(!document.querySelector('.gd-money-stage-palette .gd-money-pick__coin img'),'Money stage palette contains no cropped coin photography');
    document.querySelector('.gd-money-stage-palette [data-mo-value="500"]').click();
    assert(document.querySelector('.gd-money-stage-palette [data-gd-action="close-money"]'),'Money stage palette stays available for repeated denomination selection');
    document.querySelector('.gd-money-stage-palette [data-gd-action="close-money"]').click();
    assert(!document.querySelector('.gd-money-stage-palette'),'Teacher can close the denomination palette explicitly');
    objects=[...document.querySelectorAll('#mo-canvas [data-gd-object]')];
    assert(objects.length===6&&document.querySelector('#mo-canvas [data-mo-value="500"]').classList.contains('gd-money-object--note'),'A £5 note can be added directly from the live-stage palette');
    assert(document.querySelector('[data-mo-total]').textContent.trim()==='£8.75','Adding money updates the live total');

    const target=document.getElementById('mo-target');
    target.value='8.75';target.dispatchEvent(new Event('input',{bubbles:true}));
    assert(document.querySelector('[data-mo-status]').textContent.includes('Exactly right'),'Target checking updates immediately');

    let first=document.querySelector('#mo-canvas [data-gd-object]');
    let rect=first.getBoundingClientRect();
    pointer(first,'pointerdown',rect.left+rect.width/2,rect.top+rect.height/2,141);
    pointer(first,'pointerup',rect.left+rect.width/2,rect.top+rect.height/2,141);
    first=document.querySelector('#mo-canvas [data-gd-object].is-selected');
    assert(first,'A coin can be selected directly');
    const duplicate=document.querySelector('[data-gd-action="mo-copy"]');
    assert(duplicate&&!duplicate.disabled,'Selected money exposes duplicate without opening another menu');
    duplicate.click();
    assert(document.querySelectorAll('#mo-canvas [data-gd-object]').length===7,'Duplicate makes a second draggable copy');
    assert(document.querySelector('[data-mo-total]').textContent.trim()==='£10.75','Duplicating a £2 coin updates the total');

    let selected=document.querySelector('#mo-canvas [data-gd-object].is-selected');
    const lock=document.querySelector('[data-gd-action="mo-lock"]');
    lock.click();
    selected=document.querySelector('#mo-canvas [data-gd-object].is-selected');
    assert(selected.classList.contains('is-locked'),'Selected money can be locked in place');
    assert(document.querySelector('[data-gd-action="mo-delete"]').disabled,'Locked money cannot be accidentally deleted');
    document.querySelector('[data-gd-action="mo-lock"]').click();
    document.querySelector('[data-gd-action="mo-delete"]').click();
    assert(document.querySelectorAll('#mo-canvas [data-gd-object]').length===6,'Unlocked selected money can be deleted directly');
    assert(document.querySelector('[data-mo-total]').textContent.trim()==='£8.75','Deleting the duplicate restores the correct total');

    first=document.querySelector('#mo-canvas [data-gd-object]');
    rect=first.getBoundingClientRect();
    const oldLeft=parseFloat(first.style.left);
    pointer(first,'pointerdown',rect.left+rect.width/2,rect.top+rect.height/2,142);
    pointer(first,'pointermove',rect.left+rect.width/2+36,rect.top+rect.height/2+20,142);
    pointer(first,'pointerup',rect.left+rect.width/2+36,rect.top+rect.height/2+20,142);
    first=document.querySelector('#mo-canvas [data-gd-object].is-selected');
    assert(parseFloat(first.style.left)>oldLeft,'Money can be dragged directly around the board');

    document.getElementById('mo-tidy').click();
    const tidyRows=[...new Set([...document.querySelectorAll('#mo-canvas [data-gd-object]')].map(el=>parseFloat(el.style.top)).sort((a,b)=>a-b))];
    if(tidyRows.length>1)assert(tidyRows[1]-tidyRows[0]>=108,'Tidy money preserves clearance below external denomination labels');

    document.getElementById('mo-clear').click();
    assert(document.querySelectorAll('#mo-canvas [data-gd-object]').length===0,'Clear all empties the Money workbench');
    document.querySelector('[data-gd-action="undo"]').click();
    assert(document.querySelectorAll('#mo-canvas [data-gd-object]').length===6,'Undo restores a cleared Money workbench');
    assert(getComputedStyle(document.getElementById('mo-canvas')).touchAction==='pan-y','Money workbench preserves page scrolling outside draggable pieces');

    TT99Goodies.moneyTool();
    const realMoneyRandom=Math.random;
    Math.random=()=>0;
    const baselineTarget=document.getElementById('mo-target');
    baselineTarget.value='3.75';baselineTarget.dispatchEvent(new Event('input',{bubbles:true}));
    document.querySelector('[data-mo-workflow="challenge"]').click();
    assert(document.querySelector('[data-mo-challenge-tab="standard"]')&&document.querySelector('[data-mo-challenge-tab="custom"]'),'UK Money uses the shared Standard / Custom challenge tabs');
    for(const type of ['count-total','compare-amount','missing-to-target']){
      assert(document.querySelector('[data-mo-challenge-type="'+type+'"]'),'UK Money read challenge '+type+' is available');
    }
    document.getElementById('mo-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated UK Money challenge appears above the workbench');
    assert(document.querySelectorAll('#mo-canvas [data-gd-object]').length===4,'Deterministic count challenge shows four money pieces');
    assert(!document.querySelector('[data-mo-total]')&&!document.querySelector('[data-mo-target-readout]'),'Count-money challenge omits both total and target shortcuts');
    assert(!document.querySelector('[data-mo-status]'),'Count-money challenge omits the difference/status shortcut');
    let frozenMoney=document.querySelector('#mo-canvas [data-gd-object]');
    assert(frozenMoney.classList.contains('is-frozen'),'Read-money challenge visibly fixes the supplied pieces');
    assert(!document.querySelector('[data-gd-action="add-money"]')||document.querySelector('[data-gd-action="add-money"]').disabled,'Read-only money challenge prevents adding pieces');
    let frozenLeft=parseFloat(frozenMoney.style.left);
    let frozenRect=frozenMoney.getBoundingClientRect();
    pointer(frozenMoney,'pointerdown',frozenRect.left+frozenRect.width/2,frozenRect.top+frozenRect.height/2,151);
    pointer(frozenMoney,'pointerup',frozenRect.left+frozenRect.width/2,frozenRect.top+frozenRect.height/2,151);
    frozenMoney.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    frozenMoney=document.querySelector('#mo-canvas [data-gd-object].is-selected');
    assert(parseFloat(frozenMoney.style.left)===frozenLeft,'Frozen money challenge ignores direct keyboard movement');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: 20p'),'Count-money challenge reveals the deterministic 20p answer contextually');
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('20p'),'Reveal displays the total in the banner');

    document.querySelector('[data-mo-workflow="challenge"]').click();
    document.querySelector('[data-mo-challenge-cat="make"]').click();
    for(const type of ['make-target','exact-pieces','fewest-pieces']){
      assert(document.querySelector('[data-mo-challenge-type="'+type+'"]'),'UK Money make challenge '+type+' is available');
    }
    document.querySelector('[data-mo-challenge-type="make-target"]').click();
    document.getElementById('mo-generate').click();
    assert(document.querySelectorAll('#mo-canvas [data-gd-object]').length===0,'Make-target challenge starts with an empty money board');
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('35p'),'Make-target challenge exposes the pupil target in its prompt');
    assert(!document.querySelector('[data-mo-status]'),'Interactive money challenge does not leak the remaining difference');
    assert(!document.querySelector('[data-gd-action="add-money"]').disabled,'Editable make-target challenge keeps Add money available directly on stage');
    addMoneyFromStage(20);
    addMoneyFromStage(10);
    addMoneyFromStage(5);
    assert([...document.querySelectorAll('#mo-canvas [data-gd-object]')].reduce((sum,el)=>sum+Number(el.dataset.moValue),0)===35,'Pupil-built coins make the requested total');
    document.querySelector('[data-gd-pupil-check]').click(); assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Make-target challenge confirms the exact amount after Check');

    document.querySelector('[data-mo-workflow="challenge"]').click();
    document.querySelector('[data-mo-challenge-cat="make"]').click();
    document.querySelector('[data-mo-challenge-type="exact-pieces"]').click();
    document.getElementById('mo-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('exactly 3 coins or notes'),'Exact-pieces challenge states the required piece count');
    for(let i=0;i<3;i++)document.querySelector('[data-mo-add="5"]').click();
    document.querySelector('[data-gd-pupil-check]').click(); assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Exact-pieces challenge validates both amount and piece count after Check');

    document.querySelector('[data-mo-workflow="challenge"]').click();
    document.querySelector('[data-mo-challenge-cat="make"]').click();
    document.querySelector('[data-mo-challenge-type="fewest-pieces"]').click();
    document.getElementById('mo-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('fewest'),'Fewest-pieces challenge asks for an efficient representation');
    document.querySelector('[data-mo-add="50"]').click();
    document.querySelector('[data-mo-add="5"]').click();
    document.querySelector('[data-gd-pupil-check]').click(); assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Fewest-pieces challenge recognises the deterministic two-piece optimum after Check');

    document.querySelector('[data-mo-workflow="challenge"]').click();
    document.querySelector('[data-mo-challenge-cat="change"]').click();
    assert(document.querySelector('[data-mo-challenge-type="find-change"]'),'Find-change challenge is available');
    document.getElementById('mo-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('£1.25')&&document.querySelector('.gd-challenge-prompt').textContent.includes('£5'),'Deterministic change challenge states price and payment');
    assert(!document.querySelector('[data-mo-target-readout]'),'Change challenge omits the answer-bearing target');
    assert(!document.querySelector('[data-mo-status]'),'Change challenge omits the difference shortcut');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer: £3.75'),'Change challenge reveals the calculated change only on request');

    document.querySelector('[data-mo-workflow="challenge"]').click();
    document.querySelector('[data-mo-challenge-tab="custom"]').click();
    const moSource=document.getElementById('mo-custom-answer-source');
    assert(moSource&&['total','target','difference','pieces'].every(source=>[...moSource.options].some(o=>o.value===source)),'UK Money custom challenges expose all live answer sources');
    moSource.value='total';moSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('[data-mo-total]'),'Binding a custom answer to total hides the direct total shortcut');
    const moLiveBefore=document.getElementById('mo-custom-live-answer').textContent;
    document.querySelector('[data-mo-add="100"]').click();
    const moLiveAfter=document.getElementById('mo-custom-live-answer').textContent;
    assert(moLiveAfter!==moLiveBefore,'UK Money custom live answer updates as money is added');
    document.getElementById('mo-clear-challenge').click();
    assert(document.querySelector('[data-mo-total]').textContent.trim()==='£3.75','Ending UK Money challenges restores the teacher money setup');
    assert(document.querySelector('[data-mo-target-readout]').textContent.trim()==='£3.75','Ending UK Money challenges restores the teacher target');

    document.querySelector('[data-mo-workflow="export"]').click();
    assert(document.getElementById('mo-copy-image')&&document.getElementById('mo-png')&&document.getElementById('mo-svg-download')&&document.getElementById('mo-print'),'UK Money export exposes copy, PNG, SVG and Print/PDF actions');
    let moBoardSvg=null,moBoardName='';
    const moOldBoardDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{moBoardSvg=svg.cloneNode(true);moBoardName=name};
    document.getElementById('mo-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=moOldBoardDownload;
    assert(moBoardSvg&&moBoardSvg.dataset.moExport==='money','UK Money board export is a deterministic SVG model');
    assert(moBoardSvg.querySelectorAll('[data-mo-export-piece]').length===5,'UK Money board SVG preserves every current coin/note');
    assert(!moBoardSvg.querySelector('image'),'UK Money export stays self-contained vector artwork and never hot-links coin photography');
    const mo50Outline=moBoardSvg.querySelector('[data-mo-export-piece="50"] .gd-money-coin-art--hept g > path')?.getAttribute('d')||'';
    const mo100Outline=moBoardSvg.querySelector('[data-mo-export-piece="100"] .gd-money-coin-art--dodec g > path')?.getAttribute('d')||'';
    assert((mo50Outline.match(/Q/g)||[]).length===7&&(mo50Outline.match(/L/g)||[]).length===6&&mo50Outline.endsWith('Z'),'50p keeps the curved seven-sided silhouette in exported SVG');
    assert((mo100Outline.match(/L/g)||[]).length===11&&mo100Outline.endsWith('Z'),'£1 keeps its twelve-sided silhouette in exported SVG');
    assert(moBoardSvg.querySelector('[data-mo-export-summary="total"]').textContent.trim()==='£3.75','UK Money board SVG includes the live total');
    assert(moBoardSvg.querySelector('[data-mo-export-summary="target"]').textContent.trim()==='£3.75','UK Money board SVG includes the live target');
    assert(moBoardName.includes('uk-money-375p'),'UK Money board export has a reusable amount-based filename');

    document.querySelector('[data-mo-workflow="challenge"]').click();
    document.querySelector('[data-mo-challenge-cat="read"]').click();
    document.querySelector('[data-mo-challenge-type="count-total"]').click();
    document.getElementById('mo-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-mo-workflow="export"]').click();
    assert(document.querySelector('[data-mo-export-mode="challenge"]')?.classList.contains('is-active'),'Generated UK Money challenge defaults to Challenge card export');
    let moCountCard=null;
    const moOldCountDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{moCountCard=svg.cloneNode(true)};
    document.getElementById('mo-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=moOldCountDownload;
    assert(moCountCard&&moCountCard.querySelectorAll('[data-money-paper-value]').length===4,'Count-money pupil card preserves the supplied money pieces');
    assert(!moCountCard.querySelector('[data-mo-export-summary="total"]'),'Count-money pupil export omits total after Reveal');
    assert(!moCountCard.querySelector('[data-mo-export-summary="target"]'),'Count-money pupil export omits target after Reveal');
    assert(!moCountCard.querySelector('[data-mo-export-summary="status"]'),'Count-money pupil export omits status after Reveal');
    assert(!moCountCard.textContent.includes('Answer:'),'UK Money challenge-card export never contains the revealed answer label');
    assert(moCountCard.textContent.includes('How much money is shown altogether?'),'UK Money challenge-card export includes the pupil prompt');

    document.querySelector('[data-mo-workflow="challenge"]').click();
    document.querySelector('[data-mo-challenge-cat="make"]').click();
    document.querySelector('[data-mo-challenge-type="make-target"]').click();
    document.getElementById('mo-generate').click();
    document.querySelector('[data-mo-add="20"]').click();
    document.querySelector('[data-mo-add="10"]').click();
    document.querySelector('[data-mo-add="5"]').click();
    assert(document.querySelectorAll('#mo-canvas [data-gd-object]').length===3,'Teacher can test a make-target solution before export');
    document.querySelector('[data-mo-workflow="export"]').click();
    let moMakeCard=null;
    const moOldMakeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{moMakeCard=svg.cloneNode(true)};
    document.getElementById('mo-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=moOldMakeDownload;
    assert(moMakeCard&&moMakeCard.querySelectorAll('[data-money-paper-value]').length===0,'Make-target pupil card strips the teacher trial solution');
    assert(moMakeCard.textContent.includes('35p'),'Make-target pupil card keeps the target amount in the prompt');
    assert(!moMakeCard.querySelector('[data-mo-export-summary="total"]')&&moMakeCard.querySelector('rect[stroke-dasharray="5 4"]'),'Make-target pupil card provides blank drawing space');

    document.querySelector('[data-mo-workflow="challenge"]').click();
    document.querySelector('[data-mo-challenge-cat="change"]').click();
    document.getElementById('mo-generate').click();
    document.querySelector('[data-board-action="reveal"]').click();
    document.querySelector('[data-mo-workflow="export"]').click();
    let moChangeCard=null;
    const moOldChangeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{moChangeCard=svg.cloneNode(true)};
    document.getElementById('mo-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=moOldChangeDownload;
    assert(!moChangeCard.querySelector('[data-mo-export-summary="target"]')&&!moChangeCard.textContent.includes('£3.75'),'Find-change pupil export omits the answer-bearing target after Reveal');
    assert(moChangeCard.querySelectorAll('[data-money-paper-value]').length===0,'Find-change pupil card never includes a teacher-built change solution');
    assert(!moChangeCard.textContent.includes('Answer:'),'Find-change pupil card does not leak the revealed answer');

    Math.random=realMoneyRandom;
  }

  function testClockWorkbench(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.clockTool,'Clock tool is registered');
    TT99Goodies.clockTool();

    function faceClient(x,y){
      const svg=document.getElementById('cl-face'),r=svg.getBoundingClientRect();
      return{x:r.left+x/300*r.width,y:r.top+y/300*r.height};
    }
    function pointFor(angle,radius){
      const a=(angle-90)*Math.PI/180;
      return faceClient(150+radius*Math.cos(a),150+radius*Math.sin(a));
    }

    let face=document.getElementById('cl-face');
    assert(face&&face.dataset.clHour==='10'&&face.dataset.clMinute==='10','Clock workbench opens at 10:10');
    assert(document.querySelector('[data-cl-readout="24"]').textContent.trim()==='10:10','Clock shows a live 24-hour readout');
    assert(document.querySelector('[data-cl-readout="12"]').textContent.trim()==='10:10 am','Clock shows a live 12-hour readout');
    assert(!document.querySelector('[data-cl-digital]'),'Clock avoids a duplicate digital readout');
    assert(document.querySelectorAll('.gd-clock-tick').length===60,'Clock renders all 60 minute ticks');

    document.getElementById('cl-add-clock').click();
    assert(document.querySelectorAll('.gd-clock-card').length===2,'Clock workbench can add a second clock');
    assert(document.querySelector('[data-cl-difference-to="1"]').textContent.trim()==='1 h','New comparison clock starts one hour after the selected clock');
    const clockLabel=document.getElementById('cl-label');
    clockLabel.value='End';clockLabel.dispatchEvent(new Event('change',{bubbles:true}));
    assert([...document.querySelectorAll('.gd-clock-select')].some(x=>x.textContent.includes('End')),'Comparison clocks accept teacher-defined labels');
    const secondsToggle=document.getElementById('cl-show-seconds');
    secondsToggle.checked=true;secondsToggle.dispatchEvent(new Event('change',{bubbles:true}));
    const secondsInput=document.getElementById('cl-s');
    secondsInput.value='30';secondsInput.dispatchEvent(new Event('input',{bubbles:true}));
    assert(document.querySelectorAll('.gd-clock-second').length===2,'Optional seconds hands appear on all comparison clocks');
    assert([...document.querySelectorAll('[data-cl-readout-kind="12"]')].some(x=>x.textContent.includes(':30 ')),'Digital comparison includes seconds when seconds are enabled');
    const secondHour=document.getElementById('cl-h');
    secondHour.value='11';secondHour.dispatchEvent(new Event('input',{bubbles:true}));
    const secondMinute=document.getElementById('cl-m');
    secondMinute.value='25';secondMinute.dispatchEvent(new Event('input',{bubbles:true}));
    assert(document.querySelector('[data-cl-difference-to="1"]').textContent.trim()==='1 h 15 min','Clock comparison updates forward elapsed time live');
    document.getElementById('cl-remove-clock').click();
    assert(document.querySelectorAll('.gd-clock-card').length===1,'Clock workbench can remove the selected comparison clock');

    let minuteHand=document.getElementById('cl-minute-hit');
    const hourXBefore=Number(document.getElementById('cl-hour-hand').getAttribute('x2'));
    minuteHand.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    face=document.getElementById('cl-face');
    assert(face.dataset.clMinute==='15','Minute hand keyboard adjustment uses the default 5-minute step');
    const hourXAfter=Number(document.getElementById('cl-hour-hand').getAttribute('x2'));
    assert(hourXAfter!==hourXBefore,'Hour hand moves continuously when minutes change');

    const snap=document.getElementById('cl-snap');
    snap.value='1';snap.dispatchEvent(new Event('change',{bubbles:true}));
    minuteHand=document.getElementById('cl-minute-hit');
    minuteHand.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert(document.getElementById('cl-face').dataset.clMinute==='16','Clock supports 1-minute precision');

    let hourHand=document.getElementById('cl-hour-hit');
    hourHand.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert(document.getElementById('cl-face').dataset.clHour==='11','Hour hand keyboard adjustment changes one hour');

    document.getElementById('cl-toggle-period').click();
    assert(document.getElementById('cl-face').dataset.clHour==='23','Clock can switch the same analogue time from am to pm');
    assert(document.querySelector('[data-cl-readout="12"]').textContent.includes('pm'),'Period toggle updates the 12-hour readout');

    const numerals=document.getElementById('cl-numerals');
    numerals.value='roman';numerals.dispatchEvent(new Event('change',{bubbles:true}));
    assert([...document.querySelectorAll('.gd-clock-num')].some(x=>x.textContent.trim()==='XII'),'Clock face can use Roman numerals I–XII');

    const minuteInput=document.getElementById('cl-m');
    minuteInput.value='55';minuteInput.dispatchEvent(new Event('input',{bubbles:true}));
    const hourBeforeCarry=Number(document.getElementById('cl-face').dataset.clHour);
    minuteHand=document.getElementById('cl-minute-hit');
    const currentMinuteTip=pointFor(55*6,102),afterTwelve=pointFor(5*6,102);
    pointer(minuteHand,'pointerdown',currentMinuteTip.x,currentMinuteTip.y,121);
    pointer(document,'pointermove',afterTwelve.x,afterTwelve.y,121);
    pointer(document,'pointerup',afterTwelve.x,afterTwelve.y,121);
    face=document.getElementById('cl-face');
    assert(face.dataset.clMinute==='5','Dragging the minute hand snaps to the requested minute');
    assert(Number(face.dataset.clHour)===((hourBeforeCarry+1)%24),'Dragging the minute hand clockwise across 12 carries the hour forward');

    hourHand=document.getElementById('cl-hour-hit');
    const currentHourAngle=(Number(face.dataset.clHour)%12+Number(face.dataset.clMinute)/60)*30;
    const currentHourTip=pointFor(currentHourAngle,72),targetHourTip=pointFor((4+Number(face.dataset.clMinute)/60)*30,72);
    pointer(hourHand,'pointerdown',currentHourTip.x,currentHourTip.y,122);
    pointer(document,'pointermove',targetHourTip.x,targetHourTip.y,122);
    pointer(document,'pointerup',targetHourTip.x,targetHourTip.y,122);
    face=document.getElementById('cl-face');
    assert(Number(face.dataset.clHour)%12===4,'Dragging the hour hand directly selects the intended hour while preserving minutes');
    assert(face.dataset.clMinute==='5','Dragging the hour hand preserves the minute value');

    TT99Goodies.clockTool();
    const teacherHour=document.getElementById('cl-h');
    teacherHour.value='22';teacherHour.dispatchEvent(new Event('input',{bubbles:true}));
    const teacherMinute=document.getElementById('cl-m');
    teacherMinute.value='35';teacherMinute.dispatchEvent(new Event('input',{bubbles:true}));
    const teacherSnap=document.getElementById('cl-snap');
    teacherSnap.value='1';teacherSnap.dispatchEvent(new Event('change',{bubbles:true}));
    const teacherNumerals=document.getElementById('cl-numerals');
    teacherNumerals.value='roman';teacherNumerals.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('cl-face').dataset.clHour==='22'&&document.getElementById('cl-face').dataset.clMinute==='35','Teacher Clock setup is prepared before challenges');

    document.querySelector('[data-cl-workflow="export"]').click();
    assert(document.getElementById('cl-copy-image')&&document.getElementById('cl-png')&&document.getElementById('cl-svg-download')&&document.getElementById('cl-print'),'Clock export exposes copy, PNG, SVG and Print/PDF actions');
    let clCapturedSvg=null,clCapturedName='';
    const clOldDownloadSvg=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{clCapturedSvg=svg.cloneNode(true);clCapturedName=name};
    document.getElementById('cl-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=clOldDownloadSvg;
    assert(clCapturedSvg&&clCapturedSvg.getAttribute('aria-label')==='Clock illustration','Clock-only export is a deterministic SVG clock');
    assert(clCapturedSvg.querySelectorAll('line:not([stroke-linecap])').length===60,'Clock SVG export preserves all 60 minute ticks');
    assert(clCapturedSvg.querySelectorAll('line[stroke-linecap="round"]').length===2,'Clock SVG export preserves both analogue hands');
    assert([...clCapturedSvg.querySelectorAll('text')].some(x=>x.textContent.trim()==='XII'),'Clock SVG export preserves the Roman numeral face');
    assert([...clCapturedSvg.querySelectorAll('text')].some(x=>x.textContent.trim()==='22:35'),'Clock-only export includes the visible 24-hour readout');
    assert(clCapturedName.includes('clock-22-35'),'Clock-only export has a reusable time-based filename');

    const realClockRandom=Math.random;
    Math.random=()=>0;
    document.querySelector('[data-cl-workflow="challenge"]').click();
    assert(document.querySelector('[data-cl-challenge-tab="standard"]')&&document.querySelector('[data-cl-challenge-tab="custom"]'),'Clock uses the shared Standard / Custom challenge tabs');
    for(const type of ['read-five','read-minute','roman-read']){
      assert(document.querySelector('[data-cl-challenge-type="'+type+'"]'),'Clock read challenge '+type+' is available');
    }
    document.getElementById('cl-generate').click();
    face=document.getElementById('cl-face');
    assert(document.querySelector('.gd-challenge-banner'),'Generated Clock challenge appears above the clock');
    assert(face.dataset.clFrozen==='true','Read-the-clock challenge freezes both hands');
    assert(!document.querySelector('[data-cl-readout="24"]')&&!document.querySelector('[data-cl-readout="12"]'),'Read-the-clock challenge omits both digital representations');
    assert(face.getAttribute('aria-label')==='Analogue clock for challenge','Hidden Clock challenge does not leak the time through the SVG label');
    assert(!document.getElementById('cl-hour-hit').hasAttribute('aria-valuenow')&&!document.getElementById('cl-minute-hit').hasAttribute('aria-valuenow'),'Frozen Clock challenge does not leak the answer through hand slider metadata');
    const frozenHour=face.dataset.clHour,frozenMinute=face.dataset.clMinute;
    document.getElementById('cl-minute-hit').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    face=document.getElementById('cl-face');
    assert(face.dataset.clHour===frozenHour&&face.dataset.clMinute===frozenMinute,'Frozen Clock challenge ignores hand keyboard movement');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer:'),'Clock challenge reveals its answer contextually');
    assert(document.querySelector('[data-cl-readout="12"]').textContent.trim()!=='?','Reveal restores the hidden Clock readout');

    document.querySelector('[data-cl-workflow="export"]').click();
    assert(document.querySelector('[data-cl-export-mode="challenge"]'),'Active Clock challenge offers Challenge card export');
    let clReadSvg=null;
    const clOldReadDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{clReadSvg=svg.cloneNode(true)};
    document.getElementById('cl-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=clOldReadDownload;
    assert(clReadSvg&&clReadSvg.querySelectorAll('line:not([stroke-linecap])').length===60,'Clock challenge card embeds all 60 vector face ticks');
    assert(clReadSvg.querySelectorAll('line[stroke-linecap="round"]').length===2,'Read-the-clock pupil export preserves the shown analogue hands');
    assert(![...clReadSvg.querySelectorAll('text')].some(x=>/^[0-9]{1,2}:[0-9]{2}/.test(x.textContent.trim())),'Clock pupil export omits digital readouts after teacher reveal');
    assert(!clReadSvg.textContent.includes('Answer:'),'Clock pupil challenge export never includes the revealed answer label');
    assert(clReadSvg.textContent.includes('What time is shown on the analogue clock?'),'Clock challenge-card export includes the pupil prompt');

    document.querySelector('[data-cl-workflow="challenge"]').click();
    document.querySelector('[data-cl-challenge-type="roman-read"]').click();
    document.getElementById('cl-generate').click();
    assert([...document.querySelectorAll('.gd-clock-num')].some(x=>x.textContent.trim()==='XII'),'Roman-read challenge automatically switches the clock face to I–XII');
    assert(!document.querySelector('[data-cl-readout="24"]'),'Roman-read challenge remains pupil-safe');

    document.querySelector('[data-cl-challenge-cat="set"]').click();
    for(const type of ['set-five','set-minute','elapsed-forward']){
      assert(document.querySelector('[data-cl-challenge-type="'+type+'"]'),'Clock set challenge '+type+' is available');
    }
    document.querySelector('[data-cl-challenge-type="set-five"]').click();
    document.getElementById('cl-generate').click();
    face=document.getElementById('cl-face');
    const setTargetHour=Number(face.dataset.clTargetHour),setTargetMinute=Number(face.dataset.clTargetMinute);
    assert(Number.isFinite(setTargetHour)&&Number.isFinite(setTargetMinute),'Set-time challenge exposes a semantic target for QA');
    assert(face.dataset.clFrozen==='false','Set-time challenge keeps both hands interactive');
    assert(!document.querySelector('[data-cl-readout="24"]')&&!document.querySelector('[data-cl-readout="12"]'),'Set-time challenge omits digital shortcuts');
    for(let guard=0;guard<30&&(Number(document.getElementById('cl-face').dataset.clHour)!==setTargetHour||Number(document.getElementById('cl-face').dataset.clMinute)!==setTargetMinute);guard++){
      document.getElementById('cl-minute-hit').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    }
    face=document.getElementById('cl-face');
    assert(Number(face.dataset.clHour)===setTargetHour&&Number(face.dataset.clMinute)===setTargetMinute,'Set-time challenge can be completed using the minute hand');
    assert(!document.querySelector('[data-cl-target-status]'),'Model does not give automatic correctness feedback');
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Set-time challenge confirms an exact hand placement after Check');

    document.querySelector('[data-cl-workflow="export"]').click();
    let clSetSvg=null;
    const clOldSetDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{clSetSvg=svg.cloneNode(true)};
    document.getElementById('cl-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=clOldSetDownload;
    assert(clSetSvg.querySelectorAll('line[stroke-linecap="round"]').length===0,'Set-time pupil card exports a blank clock even after the teacher tests the target');
    assert(clSetSvg.querySelectorAll('line:not([stroke-linecap])').length===60&&clSetSvg.querySelector('circle[r="4"]'),'Set-time pupil card provides a clean draw-the-hands face');
    assert(clSetSvg.textContent.includes('Draw the clock hands to show'),'Set-time pupil card keeps the target instruction');

    document.querySelector('[data-cl-workflow="challenge"]').click();
    document.querySelector('[data-cl-challenge-cat="set"]').click();
    document.querySelector('[data-cl-challenge-type="elapsed-forward"]').click();
    document.getElementById('cl-generate').click();
    face=document.getElementById('cl-face');
    const elapsedTargetHour=Number(face.dataset.clTargetHour),elapsedTargetMinute=Number(face.dataset.clTargetMinute);
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('15 minutes'),'Elapsed-time challenge states the duration');
    for(let guard=0;guard<30&&(Number(document.getElementById('cl-face').dataset.clHour)!==elapsedTargetHour||Number(document.getElementById('cl-face').dataset.clMinute)!==elapsedTargetMinute);guard++){
      document.getElementById('cl-minute-hit').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    }
    assert(!document.querySelector('[data-cl-target-status]'),'Model does not give automatic correctness feedback');
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Elapsed-time challenge can be completed by advancing the analogue hands after Check');

    document.querySelector('[data-cl-workflow="export"]').click();
    let clElapsedSvg=null;
    const clOldElapsedDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{clElapsedSvg=svg.cloneNode(true)};
    document.getElementById('cl-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=clOldElapsedDownload;
    const elapsedHands=[...clElapsedSvg.querySelectorAll('line[stroke-linecap="round"]')];
    assert(elapsedHands.length===2&&elapsedHands.every(h=>Math.abs(Number(h.getAttribute('x1'))-Number(h.getAttribute('x2')))<.01&&Number(h.getAttribute('y2'))<Number(h.getAttribute('y1'))),'Elapsed-time pupil export restores both original midnight hands');
    assert(![...clElapsedSvg.querySelectorAll('text')].some(x=>/^[0-9]{1,2}:[0-9]{2}/.test(x.textContent.trim())),'Elapsed-time pupil export omits digital shortcuts');

    document.querySelector('[data-cl-workflow="challenge"]').click();
    document.querySelector('[data-cl-challenge-cat="convert"]').click();
    assert(document.querySelector('[data-cl-challenge-type="twelve-to-twentyfour"]')&&document.querySelector('[data-cl-challenge-type="twentyfour-to-twelve"]'),'Clock exposes both 12 / 24-hour conversion directions');
    document.querySelector('[data-cl-challenge-type="twelve-to-twentyfour"]').click();
    document.getElementById('cl-generate').click();
    assert(!document.querySelector('[data-cl-readout="24"]'),'12-to-24 challenge omits the 24-hour answer');
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('12:00 am'),'12-to-24 challenge keeps the 12-hour source in the prompt');
    assert(document.getElementById('cl-face').getAttribute('aria-label')==='Analogue clock for challenge','Conversion challenge does not leak the hidden representation through SVG accessibility text');

    document.querySelector('[data-cl-workflow="export"]').click();
    let clConvertSvg=null;
    const clOldConvertDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{clConvertSvg=svg.cloneNode(true)};
    document.getElementById('cl-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=clOldConvertDownload;
    assert(!clConvertSvg.textContent.includes('00:00'),'12-to-24 pupil export omits the 24-hour answer');
    assert(clConvertSvg.textContent.includes('12:00 am'),'12-to-24 pupil export preserves the source in the prompt');

    document.querySelector('[data-cl-workflow="challenge"]').click();
    document.querySelector('[data-cl-challenge-type="twentyfour-to-twelve"]').click();
    document.getElementById('cl-generate').click();
    assert(document.querySelector('.gd-challenge-prompt').textContent.includes('00:00'),'24-to-12 challenge keeps the source in the prompt');
    assert(!document.querySelector('[data-cl-readout="12"]'),'24-to-12 challenge omits the 12-hour answer');

    document.querySelector('[data-cl-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-cl-challenge-type="time-language"]')&&document.querySelector('[data-cl-challenge-type="hour-hand-misconception"]'),'Clock reasoning challenges are available');
    document.querySelector('[data-cl-challenge-type="time-language"]').click();
    document.getElementById('cl-generate').click();
    assert(!document.querySelector('[data-cl-readout="24"]'),'Time-language challenge omits digital answer shortcuts');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('12 o'),'Time-language challenge reveals the generated spoken-time answer');

    document.getElementById('cl-edit-challenge').click();
    assert(document.getElementById('cl-custom-answer-source'),'Editing a Clock challenge opens Custom mode');
    assert(document.querySelector('[data-cl-readout="24"]').textContent.trim()!=='?','Entering Custom mode clears generated readout hiding');
    const clockSource=document.getElementById('cl-custom-answer-source');
    for(const source of ['time24','time12','spoken','hour24','hour12','minute','period']){
      assert([...clockSource.options].some(o=>o.value===source),'Clock custom answer source '+source+' is available');
    }
    clockSource.value='time24';clockSource.dispatchEvent(new Event('change',{bubbles:true}));
    assert(!document.querySelector('[data-cl-readout="24"]')&&!document.querySelector('[data-cl-readout="12"]'),'Bound Clock time omits both equivalent digital readouts');
    assert(!document.getElementById('cl-minute-hit').hasAttribute('aria-valuenow'),'Custom bound Clock answer is not leaked through interactive hand metadata');
    const clockLiveBefore=document.getElementById('cl-custom-live-answer').textContent.trim();
    document.getElementById('cl-minute-hit').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    const clockLiveAfter=document.getElementById('cl-custom-live-answer').textContent.trim();
    assert(clockLiveAfter!==clockLiveBefore,'Clock live custom answer updates as a hand moves');

    document.querySelector('[data-cl-workflow="export"]').click();
    let clCustomSvg=null;
    const clOldCustomDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{clCustomSvg=svg.cloneNode(true)};
    document.getElementById('cl-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=clOldCustomDownload;
    assert(clCustomSvg.querySelector('[data-cl-export-readout="24"]').textContent.trim()==='?'&&clCustomSvg.querySelector('[data-cl-export-readout="12"]').textContent.trim()==='?','Custom bound Clock answer remains hidden in the pupil export');

    document.querySelector('[data-cl-workflow="challenge"]').click();
    document.getElementById('cl-clear-challenge').click();
    face=document.getElementById('cl-face');
    assert(face.dataset.clHour==='22'&&face.dataset.clMinute==='35','Ending a Clock challenge restores the teacher time');
    assert([...document.querySelectorAll('.gd-clock-num')].some(x=>x.textContent.trim()==='XII'),'Ending a Clock challenge restores the teacher Roman-numeral face');
    document.querySelector('[data-cl-workflow="explore"]').click();
    assert(document.getElementById('cl-snap').value==='1','Ending a Clock challenge restores the teacher 1-minute snapping');
    Math.random=realClockRandom;
    const angleModel=TT99Goodies.clockPaperModel,angleKit=TT99Goodies.challengeKit;
    let angleSeed=987321;const angleRng=()=>((angleSeed=(Math.imul(angleSeed,1664525)+1013904223)>>>0)/4294967296);
    for(const type of ['clock-angle-pair','clock-minute-hand-turn']){
      const wording=new Set(),turnDirections=new Set();let halfDegrees=0;
      for(let i=0;i<256;i++){
        const d=angleModel.generate(type,{clockCount:1},angleRng),c=d.challenge,v=d.diagram,turn=c.angleTurn,hr=(v.hour%12)*Math.PI/6+v.minute*Math.PI/360,mr=v.minute*Math.PI/30+turn*Math.PI/180;
        const u=[Math.sin(hr),-Math.cos(hr)],w=[Math.sin(mr),-Math.cos(mr)],small=Math.atan2(Math.abs(u[0]*w[1]-u[1]*w[0]),u[0]*w[0]+u[1]*w[1])*180/Math.PI,large=360-small;
        assert(Math.abs(c.angleParts[0].answer-small)<1e-7&&Math.abs(c.angleParts[1].answer-large)<1e-7&&small>0&&small<180,'Independent trigonometric oracle for smaller and reflex angles');
        assert(c.angleParts.every(p=>Number.isInteger(p.answer*2)&&p.unit==='°')&&c.freezeHands&&c.hiddenReadouts.length===2,'Exact half-degree answers and frozen hand evidence');
        if(c.angleParts[0].answer%1)halfDegrees++;
        assert(type==='clock-angle-pair'?turn===0:turn!==0&&turn%30===0&&c.prompt.includes('Keep the hour hand fixed'),'Independent hand rotation clearly distinguished from elapsed time');
        turnDirections.add(Math.sign(turn));wording.add(c.wording);
        const spec=angleKit.pupilSpec('ordered-parts',{parts:c.angleParts});
        assert(angleKit.pupilAnswerCorrect(spec,c.angleParts.map(p=>String(p.answer)),c.answer)&&!angleKit.pupilAnswerCorrect(spec,c.angleParts.slice().reverse().map(p=>String(p.answer)),c.answer),'Distinct smaller/reflex responses assessed in stated order');
      }
      assert(wording.size===16&&halfDegrees>0&&turnDirections.size===(type==='clock-angle-pair'?1:2),'All authored clock stems, half-degree cases and requested turn directions represented');
      const d=angleModel.generate(type,{clockCount:1},angleRng),pupil=angleModel.render(d,false),teacher=angleModel.render(d,true);
      assert(!pupil.querySelector('[data-cl-angle-solution]')&&teacher.querySelectorAll('[data-cl-angle-solution]').length===(type==='clock-angle-pair'?1:2),'Only teacher clock diagram shows angle construction and rotated ray');
      document.querySelector('[data-cl-workflow="challenge"]').click();document.querySelector('[data-cl-challenge-cat="angles"]').click();
      document.querySelector('[data-cl-challenge-type="'+type+'"]').click();document.getElementById('cl-generate').click();
      const c=TT99Goodies.lessonState.capture('clock').model.challenge;
      const fields=[...document.querySelectorAll('[data-gd-pupil-field]')],check=document.querySelector('[data-gd-pupil-check]');
      assert(c.type===type&&fields.length===2&&check.disabled&&document.getElementById('cl-face').dataset.clFrozen==='true'&&!document.querySelector('[data-cl-line="second"]')&&!document.querySelector('[data-cl-angle-solution]'),'Live clock task freezes original hands and hides angle evidence');
      const put=(i,value)=>{fields[i].value=String(value);fields[i].dispatchEvent(new Event('input',{bubbles:true}))};
      put(0,c.angleParts[0].answer);assert(check.disabled,'Both clock angle parts required');put(1,c.angleParts[1].answer+1);check.click();
      assert(document.querySelector('.gd-pupil-feedback').classList.contains('is-wrong'),'Wrong reflex angle rejected');
      put(1,c.angleParts[1].answer);check.click();assert(document.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct exact angle pair accepted');
      const saved=TT99Goodies.lessonState.capture('clock');document.querySelector('[data-board-action="reveal"]').click();
      assert(document.querySelectorAll('[data-cl-angle-solution]').length===(type==='clock-angle-pair'?1:2),'Live reveal displays the exact solution arc');
      TT99Goodies.lessonState.restore('clock',saved);assert(document.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Saved clock angle assessment restored');
      document.getElementById('cl-clear-challenge').click();
    }
  }

  function testMeasurement(){
    TT99Goodies.interaction.clear();
    assert(TT99Goodies.measurementTool,'Measurement tool is registered');
    TT99Goodies.measurementTool();

    function rulerClient(value){
      const ruler=document.getElementById('me-ruler'),r=ruler.getBoundingClientRect();
      return{ruler,x:r.left+Math.max(0,Math.min(1,value/30))*r.width,y:r.top+r.height/2};
    }
    let marker=document.getElementById('me-marker');
    assert(marker&&marker.getAttribute('aria-valuenow')==='12.3','Measurement ruler starts at the expected marker value');

    document.getElementById('me-add-ruler').click();
    assert(document.querySelectorAll('.gd-ruler-card').length===2,'Measurement workbench can add a second ruler');
    const syncRulers=document.getElementById('me-sync-rulers');
    assert(syncRulers&&!syncRulers.checked,'A newly added comparison ruler starts independent');
    syncRulers.checked=true;syncRulers.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('.gd-ruler-sync-readout')?.textContent.includes('↔'),'Linked rulers show the metric / imperial correspondence explicitly');
    const scale=document.getElementById('me-scale');
    scale.value='imperial';scale.dispatchEvent(new Event('change',{bubbles:true}));
    let imperialRuler=document.getElementById('me-ruler-1');
    assert(imperialRuler&&imperialRuler.dataset.meScale==='imperial','Second ruler can use an independent imperial scale');
    assert(imperialRuler.querySelectorAll('.gd-ruler-tick').length===193,'Imperial ruler renders 1/16-inch subdivisions across 12 inches');
    const ir=imperialRuler.getBoundingClientRect(),ix=ir.left+ir.width/2,iy=ir.top+ir.height/2;
    pointer(imperialRuler,'pointerdown',ix,iy,80);
    pointer(imperialRuler,'pointerup',ix,iy,80);
    const imperialMarker=document.getElementById('me-marker-1');
    assert(imperialMarker&&imperialMarker.getAttribute('aria-valuetext')==='6 inches','Imperial ruler snaps direct interaction to the expected inch value');
    document.getElementById('me-remove-ruler').click();
    assert(document.querySelectorAll('.gd-ruler-card').length===1,'Measurement workbench can remove the selected second ruler');

    const p=rulerClient(15.7);
    pointer(p.ruler,'pointerdown',p.x,p.y,81);
    marker=document.getElementById('me-marker');
    assert(marker&&marker.getAttribute('aria-valuenow')==='15.7','Tapping the ruler moves the marker to the nearest millimetre');
    const dragTo=rulerClient(16.4);
    pointer(p.ruler,'pointermove',dragTo.x,dragTo.y,81);
    pointer(p.ruler,'pointerup',dragTo.x,dragTo.y,81);
    marker=document.getElementById('me-marker');
    assert(marker.getAttribute('aria-valuenow')==='16.4','Dragging along the ruler updates the marker continuously');
    marker.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    marker=document.getElementById('me-marker');
    assert(marker.getAttribute('aria-valuenow')==='16.5','Focused ruler marker moves by 1 mm with the arrow keys');
    const teacherValue=marker.getAttribute('aria-valuenow');

    document.querySelector('[data-me-workflow="export"]').click();
    assert(document.getElementById('me-copy-image')&&document.getElementById('me-png')&&document.getElementById('me-svg-download')&&document.getElementById('me-print'),'Measurement export exposes copy, PNG, SVG and Print/PDF actions');
    let meCapturedSvg=null,meCapturedName='';
    const meOldDownloadSvg=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,name)=>{meCapturedSvg=svg.cloneNode(true);meCapturedName=name};
    document.getElementById('me-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=meOldDownloadSvg;
    assert(meCapturedSvg&&meCapturedSvg.getAttribute('aria-label')==='Measurement ruler diagram','Measurement ruler-only export is a deterministic SVG ruler');
    assert(meCapturedSvg.querySelectorAll('line').length>=300,'Measurement SVG export preserves the metric tick structure');
    assert(meCapturedSvg.querySelector('[data-me-paper-marker="main"]'),'Measurement board export preserves the current marker');
    assert(meCapturedSvg.textContent.includes(teacherValue+' cm'),'Measurement board export includes the visible centimetre readout');
    assert(meCapturedName.includes('measurement-ruler'),'Measurement ruler export has a reusable filename');

    document.querySelector('[data-me-workflow="explore"]').click();
    document.getElementById('me-add-ruler').click();
    const teacherSecondScale=document.getElementById('me-scale');
    teacherSecondScale.value='imperial';teacherSecondScale.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('me-ruler-1')?.dataset.meScale==='imperial','Teacher can keep a second imperial ruler ready before a challenge');

    document.querySelector('[data-me-workflow="challenge"]').click();
    assert(document.querySelector('[data-me-challenge-tab="standard"]')&&document.querySelector('[data-me-challenge-tab="custom"]'),'Measurement uses the shared Standard / Custom challenge tabs');
    for(const type of ['read-mark','place-mark','distance-between']){
      assert(document.querySelector('[data-me-challenge-type="'+type+'"]'),'Measurement challenge '+type+' is available');
    }
    document.querySelector('[data-me-challenge-type="read-mark"]').click();
    document.getElementById('me-generate').click();
    assert(document.querySelector('.gd-challenge-banner'),'Generated Measurement challenge appears above the ruler');
    assert([...document.querySelectorAll('.gd-fdp-value strong')].every(x=>x.textContent.trim()==='?'),'Read-the-ruler challenge hides all equivalent unit readouts');
    marker=document.getElementById('me-marker');
    const frozenBefore=marker.getAttribute('aria-valuenow'),frozenMove=rulerClient(4.2);
    pointer(frozenMove.ruler,'pointerdown',frozenMove.x,frozenMove.y,82);
    assert(document.getElementById('me-marker').getAttribute('aria-valuenow')===frozenBefore,'Read challenge keeps the given marker fixed');
    document.querySelector('[data-board-action="reveal"]').click();
    assert(document.querySelector('.gd-challenge-banner').textContent.includes('Answer:'),'Measurement challenge reveals its answer contextually');
    assert([...document.querySelectorAll('.gd-fdp-value strong')].some(x=>x.textContent.includes('cm')),'Reveal restores the live unit readouts');

    document.querySelector('[data-me-workflow="export"]').click();
    assert(document.querySelector('[data-me-export-mode="challenge"]'),'Active Measurement challenge offers Challenge card export');
    let meChallengeSvg=null;
    const meOldChallengeDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{meChallengeSvg=svg.cloneNode(true)};
    document.getElementById('me-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=meOldChallengeDownload;
    assert(meChallengeSvg&&meChallengeSvg.querySelector('[data-me-paper-marker="main"]')&&meChallengeSvg.querySelectorAll('line').length>=100,'Measurement challenge card embeds the ruler ticks and marker');
    assert(!meChallengeSvg.textContent.includes('Answer:'),'Measurement pupil challenge export never includes a revealed answer label');
    assert(![...meChallengeSvg.querySelectorAll('text')].some(x=>/[0-9]+ *cm *=/.test(x.textContent)),'Measurement pupil export omits equivalent unit readouts after Reveal');
    assert(meChallengeSvg.textContent.includes('What length does the orange marker show?'),'Measurement challenge-card export includes the pupil prompt');

    document.querySelector('[data-me-workflow="challenge"]').click();
    document.querySelector('[data-me-challenge-cat="read"]').click();
    document.querySelector('[data-me-challenge-type="place-mark"]').click();
    document.getElementById('me-generate').click();
    assert([...document.querySelectorAll('.gd-fdp-value strong')].every(x=>x.textContent.trim()==='?'),'Place-the-mark challenge hides the live numeric readouts');
    const targetValue=Number(document.getElementById('me-ruler').dataset.meTargetCm);
    assert(Number.isFinite(targetValue),'Place-the-mark challenge exposes a numeric centimetre target');
    assert(document.querySelector('.gd-challenge-banner').textContent.includes(targetValue+' cm'),'Place-the-mark pupil prompt states the same target');
    const targetPoint=rulerClient(targetValue);
    pointer(targetPoint.ruler,'pointerdown',targetPoint.x,targetPoint.y,83);
    pointer(targetPoint.ruler,'pointerup',targetPoint.x,targetPoint.y,83);
    assert(Number(document.getElementById('me-marker').getAttribute('aria-valuenow'))===targetValue,'Place-the-mark challenge keeps direct ruler interaction active');
    document.querySelector('[data-gd-pupil-check]').click();
    assert(document.querySelector('.gd-pupil-feedback.is-correct'),'Place-the-mark Check confirms an exact direct placement');

    document.querySelector('[data-me-workflow="export"]').click();
    let mePlaceSvg=null;
    const meOldPlaceDownload=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg)=>{mePlaceSvg=svg.cloneNode(true)};
    document.getElementById('me-svg-download').click();
    TT99Goodies.exportTools.downloadSvg=meOldPlaceDownload;
    assert(mePlaceSvg&&!mePlaceSvg.querySelector('[data-me-paper-marker="main"]'),'Place-the-mark pupil card exports a blank ruler even after the teacher tests the target');
    assert(mePlaceSvg.textContent.includes('Draw a mark at '+targetValue+' cm'),'Place-the-mark pupil card keeps the target instruction');

    document.querySelector('[data-me-workflow="challenge"]').click();
    document.querySelector('[data-me-challenge-type="distance-between"]').click();
    document.getElementById('me-generate').click();
    assert(document.querySelector('.gd-ruler-marker--secondary'),'Distance challenge shows a second fixed ruler mark');
    assert([...document.querySelectorAll('.gd-ruler-marker-label')].some(x=>x.textContent.trim()==='A')&&[...document.querySelectorAll('.gd-ruler-marker-label')].some(x=>x.textContent.trim()==='B'),'Distance challenge labels marks A and B');
    assert([...document.querySelectorAll('.gd-fdp-value strong')].every(x=>x.textContent.trim()==='?'),'Distance challenge does not leak the answer through unit readouts');

    document.querySelector('[data-me-workflow="challenge"]').click();
    document.querySelector('[data-me-challenge-cat="convert"]').click();
    for(const type of ['cm-to-mm','mm-to-cm','cm-to-m']){
      assert(document.querySelector('[data-me-challenge-type="'+type+'"]'),'Measurement conversion challenge '+type+' is available');
    }
    document.querySelector('[data-me-challenge-cat="reason"]').click();
    assert(document.querySelector('[data-me-challenge-type="unit-misconception"]'),'Measurement unit-conversion misconception challenge is available');

    document.querySelector('[data-me-challenge-tab="custom"]').click();
    const source=document.getElementById('me-custom-answer-source');
    assert(source,'Measurement custom challenge exposes live unit answer sources');
    for(const id of ['cm','mm','m','in','in-decimal'])assert([...source.options].some(o=>o.value===id),'Measurement custom source '+id+' is available');
    source.value='mm';source.dispatchEvent(new Event('change',{bubbles:true}));
    assert([...document.querySelectorAll('.gd-fdp-value strong')].every(x=>x.textContent.trim()==='?'),'Bound custom measurement answer hides all equivalent readouts');
    const liveBefore=document.getElementById('me-custom-live-answer').textContent.trim();
    marker=document.getElementById('me-marker');
    marker.dispatchEvent(new KeyboardEvent('keydown',{key:Number(marker.getAttribute('aria-valuenow'))>=Number(marker.getAttribute('aria-valuemax'))?'ArrowLeft':'ArrowRight',bubbles:true}));
    const liveAfter=document.getElementById('me-custom-live-answer').textContent.trim();
    assert(liveAfter!==liveBefore,'Measurement live custom answer updates when the marker moves');

    document.getElementById('me-clear-challenge').click();
    assert(document.getElementById('me-marker').getAttribute('aria-valuenow')===teacherValue,'Ending a Measurement challenge restores the teacher marker position');
    assert(document.querySelectorAll('.gd-ruler-card').length===2&&document.getElementById('me-ruler-1')?.dataset.meScale==='imperial','Ending a Measurement challenge restores the teacher dual-ruler metric/imperial setup');
    const MM=TT99Goodies.measurePaperModel,PP=TT99Goodies.publishing;
    for(const type of ['measure-line','measure-side','measure-compare','measure-perimeter']){
      for(const precision of ['whole','tenth'])for(let i=0;i<25;i++){
        const d=MM.generate(type,{precision,maxCm:10}),c=d.challenge,m=c.measurement;
        assert(m.edges.every(e=>Math.abs(Math.hypot(m.points[e.i][0]-m.points[e.j][0],m.points[e.i][1]-m.points[e.j][1])/4-e.mm)<1e-7),'Measurement coordinates match lengths');
        const expected=type==='measure-compare'?Math.abs(m.edges[0].mm-m.edges[1].mm):m.target.reduce((sum,j)=>sum+m.edges[j].mm,0);
        assert(c.answer===String(expected/10)+' cm','Measurement answer agrees with geometric data: '+type);
      }
      const d=MM.generate(type,{precision:'tenth',maxCm:10}),card=MM.render(d,false);
      assert(card.querySelector('[data-me-calibration="50"]')&&!card.querySelector('[data-geometry-instrument]')&&!card.querySelector('[data-me-point-centre]'),'Paper measurement task provides calibration without a solved ruler or temporary endpoint cues');
      assert(!card.textContent.includes('Answer: '+d.challenge.answer),'Paper measurement task hides the answer');
      const item=PP.record('measurement','challenge',d),pages=PP.pages([item],{teacher:false});
      const pg=pages[0],outer=pg.querySelector('[data-pub-item]'),inner=outer.querySelector('svg'),cal=inner.querySelector('[data-me-calibration]');
      const physical=Number(pg.getAttribute('data-gd-mm-per-unit')),scale=Number(outer.getAttribute('width'))/1120,innerScale=Number(inner.getAttribute('width'))/560;
      assert(Math.abs((Number(cal.getAttribute('x2'))-Number(cal.getAttribute('x1')))*physical*scale*innerScale-50)<.01,'A4 worksheet calibration is physically 50 mm');
    }
    document.querySelector('[data-me-workflow="challenge"]').click();
    document.querySelector('[data-me-challenge-cat="measure"]').click();
    document.querySelector('[data-me-challenge-type="measure-side"]').click();
    document.getElementById('me-generate').click();
    const ms=document.querySelector('[data-me-measure-diagram]'),vertices=[...ms.querySelectorAll('[data-me-measure-point]')];
    assert(vertices.length===4&&!ms.querySelector('[data-geometry-instrument]'),'Measuring starts with a shape and no aligned ruler');
    for(const p of vertices.slice(0,2)){const v=new DOMPoint(Number(p.getAttribute('cx')),Number(p.getAttribute('cy'))).matrixTransform(ms.getScreenCTM());pointer(ms,'pointerdown',v.x,v.y,91);pointer(ms,'pointerup',v.x,v.y,91)}
    assert(ms.querySelector('[data-geometry-instrument="ruler"]'),'Two snapped taps align the shared graduated ruler');
    const cues=[...ms.querySelectorAll('[data-me-point-centre]')];assert(cues.length===2,'Shared precise centre cues mark both measurement endpoints');
    const xy=vertices.slice(0,2).map(p=>[Number(p.getAttribute('cx')),Number(p.getAttribute('cy'))]),dx=xy[1][0]-xy[0][0],dy=xy[1][1]-xy[0][1],length=Math.hypot(dx,dy);
    for(let i=0;i<2;i++){const cue=cues[i],m=cue.transform.baseVal.getItem(0).matrix,rotation=cue.transform.baseVal.getItem(1).matrix;assert(Math.hypot(m.e-xy[i][0],m.f-xy[i][1])<.001,'Measurement cue uses exact vertex');assert(Math.abs((rotation.c*dx+rotation.d*dy)/length)<1e-5,'Measurement cue is perpendicular to measured line');assert(cue.getAttribute('pointer-events')==='none','Measurement cue does not intercept gestures')}
    document.querySelector('[data-me-flip-ruler]').click();assert(ms.querySelectorAll('[data-me-point-centre]').length===2,'Flipping ruler retains exact endpoint cues');
    document.querySelector('[data-me-reset-ruler]').click();
    assert(!ms.querySelector('[data-geometry-instrument]')&&!ms.querySelector('[data-me-point-centre]'),'Ruler reset removes the instrument and temporary cues without changing the task');
    {
    document.querySelector('[data-me-free-ruler]').click();
    const ruler=()=>ms.querySelector('[data-ag-utensil-kind="ruler"]');
    assert(ruler()&&document.querySelector('[data-me-free-ruler]').getAttribute('aria-pressed')==='true','Measurement challenge supports the shared independent ruler');
    const pose=ruler().transform.baseVal.getItem(0).matrix,size=Number(ruler().dataset.agUtensilSize),beforePoints=[...ms.querySelectorAll('[data-me-measure-point]')].map(n=>[n.getAttribute('cx'),n.getAttribute('cy')]);
    const send=(target,type,p)=>{const v=new DOMPoint(...p).matrixTransform(ms.getScreenCTM());target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:92,button:0,buttons:type==='pointerup'?0:1,clientX:v.x,clientY:v.y}))};
    const snap=ms.querySelector('[data-ag-utensil-action="snap"]');assert(snap,'Shared ruler has local magnetic control');snap.click();
    const p=[pose.e+50,pose.f+15];send(ruler().querySelector('rect'),'pointerdown',p);send(ms,'pointermove',[p[0]+30,p[1]-20]);send(ms,'pointerup',[p[0]+30,p[1]-20]);
    const after=ruler().transform.baseVal.getItem(0).matrix;
    assert(Math.abs(after.e-pose.e-30)<.01&&Math.abs(after.f-pose.f+20)<.01&&Number(ruler().dataset.agUtensilSize)===size,'Free ruler moves independently without changing scale');
    assert(JSON.stringify([...ms.querySelectorAll('[data-me-measure-point]')].map(n=>[n.getAttribute('cx'),n.getAttribute('cy')]))===JSON.stringify(beforePoints),'Free measuring leaves challenge geometry untouched');
    const ticks=ruler().querySelectorAll('[data-me-division]');assert(Number(ticks[1].getAttribute('x1'))-Number(ticks[0].getAttribute('x1'))===4,'Shared independent ruler retains calibrated millimetres');
    document.querySelector('[data-me-free-ruler]').click();assert(!ruler()&&!ms.querySelector('[data-ag-local-instrument]'),'Returning to guided measurement removes free utensil controls');
    }
    {
      const api=TT99Goodies.angleMeasurement,measurement=TT99Goodies.measurePaperModel,pub=TT99Goodies.publishing;
      assert(api.types().length===6&&api.types().every(t=>!measurement.types().some(m=>m.id===t.id)),'Angle families are shared without duplicating the global measurement catalogue');
      document.querySelector('[data-me-challenge-cat="angle"]').click();
      document.querySelector('[data-me-challenge-type="measure"]').click();
      document.getElementById('me-angle-level').value='hard';document.getElementById('me-angle-level').dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('me-generate').click();
      const stage=document.querySelector('[data-me-angle-stage]');assert(stage&&stage.querySelector('[data-ag-measure="show"]'),'Measurement angle challenge reuses Geometry protractor workspace');
      const snapshot=TT99Goodies.lessonState.capture('measurement'),task=snapshot.model.challenge;
      assert(task.angleMeasurement&&task.type==='measure'&&task.cfg.level==='hard','Measurement angle task retains canonical model and difficulty');
      const draft=pub.createDocument();draft.addCurrent('measurement',snapshot.model);
      const item=draft.list()[0];assert(item.tool==='angles'&&item.data.angle===task.angle&&item.recipe.type==='measure','Current angle challenge publishes through original Geometry adapter');
      const pupil=pub.renderItem(item,false);assert(!pupil.querySelector('[data-ag-measure-overlay]')&&!pupil.querySelector('[data-geometry-instrument]'),'Printed pupil angle has no temporary protractor');
      assert(pub.answerSummary(item)===task.answer,'Canonical teacher answer agrees with measurement challenge');
      draft.generate('angles',task.cfg,3,'measure');assert(draft.list().length===4,'Canonical angle batch generation works with the same difficulty');
      const mix=pub.createDocument();mix.addCurrent('measurement',snapshot.model);mix.generate('measurement',{precision:'tenth',maxCm:10},2,'measure-line');assert(mix.list().length===3&&mix.list().some(x=>x.tool==='angles')&&mix.list().some(x=>x.tool==='measurement'),'Mixed angle and length worksheets retain canonical source IDs');
      document.getElementById('me-reveal').click();assert(!document.querySelector('[data-ag-measure="show"]'),'Revealed angle removes temporary measuring tools');
      const revealed=TT99Goodies.lessonState.capture('measurement'),clean=pub.createDocument();clean.addCurrent('measurement',revealed.model);assert(clean.list()[0].data.revealed===false,'Captured revealed angle is reset for pupils');
      TT99Goodies.lessonState.restore('measurement',snapshot);assert(document.querySelector('[data-me-angle-stage]')&&document.getElementById('me-angle-level').value==='hard','Angle challenge survives saved measurement lesson restore');
      document.querySelector('[data-me-challenge-type="reflex"]').click();document.getElementById('me-generate').click();assert(TT99Goodies.lessonState.capture('measurement').model.challenge.angle>180,'Reflex task uses canonical reflex generator');
      document.querySelector('[data-me-challenge-type="estimate"]').click();document.getElementById('me-generate').click();assert(TT99Goodies.lessonState.capture('measurement').model.challenge.choices.length>1&&!document.querySelector('[data-ag-measure="show"]'),'Estimation does not offer a measuring shortcut');
      for(const type of ['draw','draw-reflex']){
        document.querySelector('[data-me-challenge-type="'+type+'"]').click();document.getElementById('me-generate').click();
        const cap=()=>TT99Goodies.lessonState.capture('measurement'),t=cap().model.challenge,box=document.querySelector('[data-me-angle-stage]');
        assert(t.type===type&&cap().model.angleAttempt===null&&document.querySelector('[data-gd-pupil-check]').disabled,'Shared drawing starts unanswered: '+type);
        assert(box.querySelector('[data-ag-angle-handle]')&&!box.querySelector('[data-ag-angle-label]'),'Unlabelled moving arm: '+type);
        const tap=angle=>{const svg=box.querySelector('svg'),r=(t.rotation+angle)*Math.PI/180,p=new DOMPoint(400+190*Math.cos(r),220-190*Math.sin(r)).matrixTransform(svg.getScreenCTM());for(const event of ['pointerdown','pointerup']){const node=event==='pointerdown'?box.querySelector('[data-ag-angle-target]'):box;node.dispatchEvent(new PointerEvent(event,{bubbles:true,cancelable:true,pointerId:71,pointerType:'touch',button:0,clientX:p.x,clientY:p.y}))}};
        tap(t.angle>90?40:140);document.querySelector('[data-gd-pupil-check]').click();assert(document.querySelector('.gd-pupil-feedback').classList.contains('is-wrong'),'Wrong constructed angle rejected: '+type);
        tap(t.angle);assert(cap().model.angleAttempt===t.angle,'Shared protractor gesture reaches target: '+type);
        document.querySelector('[data-gd-pupil-check]').click();assert(document.querySelector('.gd-pupil-feedback').classList.contains('is-correct'),'Correct constructed angle accepted: '+type);
        const saved=cap(),d=pub.createDocument();d.addCurrent('measurement',saved.model);
        assert(d.list()[0].tool==='angles'&&d.list()[0].recipe.type===type&&pub.answerSummary(d.list()[0])===t.answer,'Canonical paper source: '+type);
        assert(!pub.renderItem(d.list()[0],false).querySelector('[data-ag-moving-arm],[data-ag-angle-handle]'),'Pupil worksheet excludes attempt: '+type);
        TT99Goodies.lessonState.restore('measurement',saved);assert(cap().model.angleAttempt===t.angle&&document.querySelector('[data-gd-pupil-check]').disabled,'Saved construction attempt restored: '+type);
        document.getElementById('me-reveal').click();assert(!document.querySelector('[data-ag-angle-handle]'),'Reveal hides interactive construction arm: '+type);
        document.getElementById('me-reveal').click();assert(cap().model.angleAttempt===t.angle&&document.querySelector('[data-ag-angle-handle]'),'Hide reveal restores pupil attempt: '+type);
      }
      document.getElementById('me-clear-challenge').click();assert(!document.querySelector('[data-me-angle-stage]'),'Exiting an angle challenge restores ruler setup');

    }


  }

  function testAbacus(){
    assert(window.TT99Goodies&&TT99Goodies.abacusTool,'Dual-type Abacus is registered');
    TT99Goodies.abacusTool();
    assert(document.querySelector('.gd-ab-frame--western'),'Western place-value abacus opens by default');
    assert(document.querySelectorAll('[data-ab-col]').length===5,'Western abacus opens with five place-value rows');
    assert(document.querySelectorAll('[data-ab-bead]').length===50,'Western abacus has ten beads per horizontal row');
    assert(document.querySelectorAll('.gd-ab-rod').length===5,'Western frame has five horizontal rods');

    let setValue=document.getElementById('ab-set-number');
    setValue.value='7';document.getElementById('ab-set').click();
    assert(numberText('[data-ab-total]')===7,'Western Set number builds a decimal bead representation');
    assert(document.querySelectorAll('[data-ab-col="4"] .gd-ab-bead.is-active').length===7,'Seven moves seven ones beads');
    document.querySelector('[data-ab-bead="4:unit:7"]').click();
    assert(numberText('[data-ab-total]')===8,'Western tap moves the next ones bead');

    const columns=document.getElementById('ab-rows');
    columns.value='3';columns.dispatchEvent(new Event('change',{bubbles:true}));
    document.getElementById('ab-set-number').value='12';document.getElementById('ab-set').click();
    assert(document.querySelectorAll('[data-ab-col="1"] .gd-ab-bead.is-active').length===1 &&
      document.querySelectorAll('[data-ab-col="2"] .gd-ab-bead.is-active').length===2,'Western 12 uses one tens bead and two ones beads');

    let kind=document.getElementById('ab-kind');
    kind.value='soroban';kind.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('.gd-ab-frame--soroban'),'Type selector switches to Japanese soroban');
    assert(document.querySelectorAll('[data-ab-bead]').length===15,'Soroban has five beads per vertical rod');
    assert(document.querySelectorAll('.gd-ab-divider').length===3,'Soroban has a reckoning bar between upper and lower beads');
    document.getElementById('ab-set-number').value='7';document.getElementById('ab-set').click();
    assert(document.querySelector('[data-ab-bead="2:upper:0"]').classList.contains('is-active'),'Soroban upper five-bead is active for seven');
    assert(document.querySelectorAll('[data-ab-col="2"] .gd-ab-bead.is-active').length===3,'Soroban seven uses one five-bead and two lower one-beads');
    document.querySelector('[data-ab-bead="2:upper:0"]').click();
    assert(numberText('[data-ab-total]')===2,'Tapping upper soroban bead removes five');
    document.querySelector('[data-ab-bead="2:upper:0"]').click();
    assert(numberText('[data-ab-total]')===7,'Tapping upper soroban bead restores five');

    document.querySelector('[data-ab-workflow="play"]').click();
    const modes=['free','show','add','subtract','make10','bond','double','near','missing','skip'];
    assert(modes.every(mode=>document.querySelector('[data-ab-play-mode="'+mode+'"]')),'Teach / play retains the maths modes');
    document.querySelector('[data-ab-play-mode="add"]').click();
    document.getElementById('ab-a').value='7';document.getElementById('ab-b').value='5';document.getElementById('ab-custom-add').click();
    assert(numberText('[data-ab-total]')===7 && /Start at 7\. Add 5/.test(document.querySelector('.gd-ab-task-head strong').textContent),'Addition begins at seven');
    document.querySelector('[data-ab-bead="2:upper:0"]').click();
    document.querySelector('[data-ab-bead="1:lower:0"]').click();
    assert(numberText('[data-ab-total]')===12,'Soroban models 7 + 5 using one ten and two ones');
    document.querySelector('[data-ab-check]').click();
    assert(/Correct/.test(document.querySelector('[data-ab-status]').textContent),'Addition Check validates the represented result');

    document.querySelector('[data-ab-play-mode="skip"]').click();
    assert(document.querySelector('[data-ab-skip-next]'),'Skip-counting retains its next-step action');
    document.querySelector('[data-ab-workflow="challenge"]').click();
    const challengeModes=['show','add','subtract','make10','bond','double','near','missing','skip'];
    assert(challengeModes.every(mode=>document.querySelector('[data-ab-challenge-mode="'+mode+'"]')),'Challenge retains the maths modes');
    document.querySelector('[data-ab-challenge-mode="show"]').click();
    assert(document.querySelector('[data-ab-total]').textContent.trim()==='?','Challenge hides the value until checked or revealed');
    assert(document.querySelector('[data-ab-reveal]'),'Challenge offers contextual Reveal');
    document.querySelector('[data-ab-reveal]').click();
    assert(document.querySelector('[data-ab-total]').textContent.trim()!=='?','Reveal shows the abacus value');

    document.querySelector('[data-ab-workflow="export"]').click();
    let captured=null,name='';
    const old=TT99Goodies.exportTools.downloadSvg;
    TT99Goodies.exportTools.downloadSvg=(svg,filename)=>{captured=svg.cloneNode(true);name=filename};
    document.getElementById('ab-svg').click();
    TT99Goodies.exportTools.downloadSvg=old;
    assert(captured&&captured.dataset.worksheetCard==='1','Active challenge exports as a worksheet card');
    assert(captured.querySelector('[data-ab-export-frame="1"]'),'Export includes the actual abacus frame');
    assert(/abacus-/.test(name),'Export has a reusable filename');

    TT99Goodies.abacusTool();
    const showTotal=document.getElementById('ab-show-total');
    showTotal.checked=false;showTotal.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.querySelector('.gd-ab-summary').hidden,'Teacher can hide the numeric readout');
  }

  function testRandomiser(){
    assert(window.TT99Goodies&&TT99Goodies.randomiser,'Randomiser is registered');
    TT99Goodies.randomiser();
    const mode=document.getElementById('ra-mode'),go=document.getElementById('ra-go');
    assert(mode&&go,'Randomiser controls render');
    assert(mode.value==='dice','Randomiser opens on Dice');
    assert(go.textContent.trim()==='Roll dice','Dice uses a direct Roll dice action');
    assert(document.querySelectorAll('.gd-die-cube').length===2,'Default Randomiser shows two physical six-sided dice');
    assert(document.querySelectorAll('.gd-die-cube .gd-die-face').length===12,'Each six-sided die renders all six physical faces');
    assert(document.querySelectorAll('.gd-die-face .gd-die-pips').length===12,'Six-sided dice use pip faces rather than text-only results');
    let stageGo=document.querySelector('[data-ra-stage-go]');
    assert(stageGo&&stageGo.textContent.trim()==='Roll dice','Dice exposes Roll dice directly on the live stage');
    const savedRandom=Math.random;Math.random=()=>.49;
    stageGo.click();Math.random=savedRandom;
    stageGo=document.querySelector('[data-ra-stage-go]');
    assert(stageGo.disabled&&stageGo.textContent.includes('Rolling'),'Stage Roll dice locks while the dice tumble');
    assert(document.querySelectorAll('.gd-die-cube.is-rolling').length===2,'Stage Roll dice visibly tumbles the six-sided dice');
    assert(document.querySelectorAll('.gd-die-cube[data-ra-final-value="3"]').length===2,'Six-sided dice keep a visible physical cube even when the rolled face is not 1');
    assert(document.querySelectorAll('.gd-die-cube[data-ra-final-value="3"] .gd-die-face--front[data-ra-face-value="3"]').length===2,'The rolled value is the actual front face of each settled D6');
    assert(document.querySelectorAll('.gd-die-face--front[data-ra-face-value="3"] .gd-die-pips i.is-on').length===6,'The two visible rolled 3 faces contain three pips each');

    mode.value='spinner';mode.dispatchEvent(new Event('change',{bubbles:true}));
    assert(go.textContent.trim()==='Spin wheel','Spinner uses a direct Spin wheel action');
    assert(document.querySelector('.gd-spinner-pointer'),'Spinner has a fixed Wheel-of-Fortune-style pointer');
    assert(document.getElementById('ra-spinner-kind')?.value==='colours','Spinner opens in explicit colour mode');
    assert(document.getElementById('ra-wheel')?.dataset.raSpinnerKind==='colours','Colour spinner identifies its semantic mode on the wheel');
    assert([...document.querySelectorAll('.gd-spinner-label span')].map(x=>x.textContent.trim()).join('|')==='Red|Blue|Green|Yellow','Colour spinner labels match the four segment colours exactly');
    assert(document.querySelectorAll('.gd-spinner-label').length===4,'Colour spinner has four clear wheel segments');
    const colourWheel=document.getElementById('ra-wheel').style.getPropertyValue('--ra-wheel');
    assert(colourWheel.includes('#df4f4f')&&colourWheel.includes('#3976d3')&&colourWheel.includes('#399b64')&&colourWheel.includes('#f4cc45'),'Colour spinner uses red, blue, green and yellow segment backgrounds');

    const spinnerKind=document.getElementById('ra-spinner-kind');
    spinnerKind.value='custom';spinnerKind.dispatchEvent(new Event('change',{bubbles:true}));
    assert(document.getElementById('ra-wheel')?.dataset.raSpinnerKind==='custom','Spinner can switch to a separate custom words / numbers mode');
    const choices=document.getElementById('ra-choices');
    assert(choices,'Custom spinner exposes editable choices only in custom mode');
    choices.value='Alpha\\nBeta\\nGamma';choices.dispatchEvent(new Event('input',{bubbles:true}));
    assert(document.querySelectorAll('.gd-spinner-label').length===3,'Custom spinner redraws to match edited classroom choices');
    assert([...document.querySelectorAll('.gd-spinner-label span')].map(x=>x.textContent.trim()).join('|')==='Alpha|Beta|Gamma','Custom spinner keeps edited words or numbers on the wheel');
    const customWheel=document.getElementById('ra-wheel').style.getPropertyValue('--ra-wheel');
    assert(customWheel.includes('#b9ded8')&&customWheel.includes('#f2cf78')&&customWheel.includes('#a9c8ec'),'Custom spinner uses clearly coloured non-semantic pastel segments');
    assert([...document.querySelectorAll('.gd-spinner-label')].every(label=>!String(label.getAttribute('style')||'').includes('rotate(')),'Settled spinner labels stay upright rather than inheriting wheel rotation');
    assert(document.querySelector('.gd-spinner-label-layer')&&!document.getElementById('ra-wheel').contains(document.querySelector('.gd-spinner-label-layer')),'Spinner labels live in a stationary layer separate from the rotating wheel');
    stageGo=document.querySelector('[data-ra-stage-go]');
    assert(stageGo&&stageGo.textContent.trim()==='Spin wheel','Spinner exposes Spin wheel directly on the live stage');
    stageGo.click();
    stageGo=document.querySelector('[data-ra-stage-go]');
    assert(stageGo.disabled&&stageGo.textContent.includes('Spinning'),'Stage Spin wheel locks while the wheel spins');
    assert(document.querySelector('[data-ra-result]').textContent.includes('Spinning'),'Spinner result panel shows the in-progress state');
    assert(document.getElementById('ra-wheel'),'Spinner wheel remains visible while spinning');

    mode.value='number';mode.dispatchEvent(new Event('change',{bubbles:true}));
    stageGo=document.querySelector('[data-ra-stage-go]');
    assert(stageGo&&stageGo.textContent.trim()==='Pick number','Random number exposes its main action directly on stage');
    stageGo.click();
    assert(document.querySelector('.gd-random-number strong').textContent.trim()!=='—','Stage Pick number produces a result without opening teacher controls');

    mode.value='card';mode.dispatchEvent(new Event('change',{bubbles:true}));
    stageGo=document.querySelector('[data-ra-stage-go]');
    assert(stageGo&&stageGo.textContent.trim()==='Draw card','Playing card exposes its main action directly on stage');
    stageGo.click();
    assert(document.querySelector('.gd-playing-card strong').textContent.trim()!=='—','Stage Draw card produces a result without opening teacher controls');

    mode.value='dice';mode.dispatchEvent(new Event('change',{bubbles:true}));
    const sides=document.getElementById('ra-sides'),count=document.getElementById('ra-count');
    sides.value='20';sides.dispatchEvent(new Event('change',{bubbles:true}));
    count.value='3';count.dispatchEvent(new Event('input',{bubbles:true}));
    go.click();
    assert(document.querySelectorAll('.gd-poly-die.is-rolling').length===3,'Non-six-sided dice keep a visible polyhedral-style rolling result');
    assert([...document.querySelectorAll('.gd-poly-die small')].every(x=>x.textContent.trim()==='d20'),'Polyhedral dice identify their side count clearly');
  }

  function testSharedPupilResponses(){
    const savedRandom=Math.random;Math.random=()=>0;
    try{
      TT99Goodies.factorExplorer();
      document.querySelector('[data-fe-workflow="challenge"]').click();
      document.querySelector('[data-fe-challenge-type="prime-or-composite"]').click();
      document.getElementById('fe-generate').click();
      let panel=document.querySelector('.gd-pupil-response');
      assert(panel,'Factors exposes a pupil response');
      assert(panel.querySelector('[data-gd-pupil-check]').disabled,'Check starts disabled without a choice');
      panel.querySelector('[data-gd-pupil-choice="Composite"]').click();
      panel.querySelector('[data-gd-pupil-check]').click();
      assert(panel.querySelector('.gd-pupil-feedback.is-wrong'),'Incorrect choice gives feedback');
      panel.querySelector('[data-gd-pupil-choice="Prime"]').click();
      panel.querySelector('[data-gd-pupil-check]').click();
      assert(panel.querySelector('.gd-pupil-feedback.is-correct'),'Correct choice gives feedback');
      assert(document.querySelector('.gd-challenge-reveal').hidden,'Reveal disappears after a correct answer');
      const oldPrompt=document.querySelector('.gd-challenge-prompt').textContent;
      document.querySelector('[data-challenge-action="another"]').click();
      assert(document.querySelector('.gd-challenge-prompt').textContent!==oldPrompt,'Another chooses a different Factors question even with repeated RNG');
      assert(document.querySelector('[data-gd-pupil-check]').disabled,'Another clears the pupil response');
      document.querySelector('[data-challenge-action="end"]').click();
      assert(!document.querySelector('.gd-challenge-banner'),'Back to setup clears the challenge');
    }finally{Math.random=savedRandom}
  }
  window.addEventListener('load',function(){
    setTimeout(function(){
      const checks=[testSharedPupilResponses,testNumberLineChallenges,testMathsCanvas,testBarModelWorkbench,testEquationBalanceWorkbench,testHundredSquareWorkbench,testMultiplicationGridWorkbench,testTimesTableVisualWorkbench,testFactorExplorerWorkbench,testFdpWorkbench,testPlaceValue,testAbacus,testFractions,testGeoboard,testCoordinates,testMeasurement,testRandomiser,testArrayWorkbench,testMoneyWorkbench,testClockWorkbench];
      const failures=[],originalRandom=Math.random,originalExports={...TT99Goodies.exportTools};
      for(const check of checks){
        try{TT99Goodies.interaction.clear();check()}
        catch(err){failures.push(check.name+': '+(err&&err.stack?err.stack.split(String.fromCharCode(10)).join(' | '):String(err)))}
        finally{Math.random=originalRandom;Object.assign(TT99Goodies.exportTools,originalExports)}
      }
      if(failures.length)result('fail',failures.length+' of '+checks.length+' widget checks failed: '+failures.join(' || '));
      else result('pass',checks.length+' widget checks passed: '+checks.map(check=>check.name).join(', '));
    },100);
  });
})();
</script>
</body>
</html>`;
  // The test is inside an HTML template. Validate the generated script too,
  // because parsing this Node wrapper cannot catch template escaping bugs.
  const inline=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
  new Function(inline);
  fs.writeFileSync(HARNESS,html);
  console.log(HARNESS);
  process.exit(0);
}

if(mode==='check'){
  const path=process.argv[3];
  if(!path)throw new Error('Usage: node scripts/99club/goodies-browser-qa.js check <dumped-html>');
  const html=fs.readFileSync(path,'utf8');
  const status=(html.match(/id="gd-qa-result"[^>]*data-status="([^"]+)"/)||[])[1];
  const message=(html.match(/id="gd-qa-result"[^>]*data-status="[^"]+"[^>]*data-message="([^"]*)"/)||[])[1]||'';
  if(status!=='pass')throw new Error('Goodies browser QA failed: '+(message||status||'no result'));
  console.log('Goodies browser QA passed: '+message);
  process.exit(0);
}

throw new Error('Use prepare or check mode.');

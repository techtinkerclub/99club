/* Configurable paper-first arithmetic generator. Exact fixed-point arithmetic, no eval. */
(function(G){
'use strict';
if(!G)return;
const OPS=['+','−','×','÷'],REL=['<','=','>'],EXTRAS=['Brackets','Powers','Remainders'];
const topics=[
 ['fraction-quantity','Fraction of a quantity','Years 3–4'],['fraction-same','Same denominator + / −','Years 3–4'],['fraction-equivalent','Equivalent fractions','Years 3–5'],['fraction-related','Related denominators + / −','Year 5'],['fraction-times-whole','Fraction × whole number','Year 5'],['fraction-unlike','Different denominators + / −','Year 6'],['fraction-mixed','Mixed numbers + / −','Year 6'],['fraction-simplify','Simplify fractions','Year 6'],['fraction-times-fraction','Fraction × fraction','Year 6'],['fraction-divide-whole','Fraction ÷ whole number','Year 6'],['percentage-quantity','Percentage of a quantity','Year 6'],['square-root','Square roots (exact)','KS3 extension'],['cube-root','Cube roots (exact)','KS3 extension'],['fraction-divide-fraction','Fraction ÷ fraction','KS3 extension']
 ,['fdp-fraction-decimal','Fraction to decimal','Year 5'],['fdp-decimal-fraction','Decimal to fraction','Year 5'],['fdp-fraction-percent','Fraction to percentage','Year 5'],['fdp-percent-fraction','Percentage to fraction','Year 5'],['fdp-decimal-percent','Decimal to percentage','Year 5'],['fdp-percent-decimal','Percentage to decimal','Year 5'],['fraction-compare','Compare fractions','Year 5'],['fraction-order','Order fractions: smallest first','Year 5'],['expression-order','Order expressions: smallest first','Year 4'],['correct-result','Correct the wrong result','Year 3'],['target-number','Reach the target','Year 4']
].map(([id,label,stage])=>({id,label,stage}));
const groups=[
 {id:'arithmetic',label:'Arithmetic',ids:['missing-result','missing-number','missing-operation','number-bond']},
 {id:'equivalence',label:'Equality & comparison',ids:['equal-expressions','compare-values','true-false']},
 {id:'reasoning',label:'Reasoning',ids:['order-of-operations','inverse-operation','bracket-operation']},
 {id:'reasoning-extra',label:'Ordering & correcting',ids:['expression-order','correct-result','target-number']},
 {id:'extended',label:'Powers & remainders',ids:['power-result','division-remainder']},
 {id:'fractions',label:'Fractions',ids:topics.filter(t=>t.id.startsWith('fraction-')&&t.stage!=='KS3 extension').map(t=>t.id)},
 {id:'percentages',label:'Percentages',ids:['percentage-quantity']},
 {id:'conversions',label:'Fraction, decimal & percentage conversions',ids:topics.filter(t=>t.id.startsWith('fdp-')).map(t=>t.id)},
 {id:'secondary',label:'KS3 extension',ids:topics.filter(t=>t.stage==='KS3 extension').map(t=>t.id)}
];
const titles={'missing-result':'Calculate the result','missing-number':'Find the missing number','missing-operation':'Find the operator','number-bond':'Number bonds','equal-expressions':'Balance the equation','compare-values':'Compare expressions','true-false':'True or false','order-of-operations':'Order of operations','inverse-operation':'Use the inverse','bracket-operation':'Calculate with brackets','power-result':'Calculate a square or cube','division-remainder':'Find the remainder'};
Object.assign(titles,Object.fromEntries(topics.map(t=>[t.id,t.label])));
const presets={
 easy:{min:0,max:20,ops:['+','−'],relations:REL,left:2,right:1,precision:0},
 medium:{min:0,max:100,ops:OPS,relations:REL,left:2,right:0,precision:0},
 hard:{min:-20,max:1000,ops:OPS,relations:REL,left:0,right:0,precision:0}
};
function settings(raw={},level='medium'){
 const base=presets[level]||presets.medium;
 const valid=(v,options,def)=>options.includes(Number(v))?Number(v):def;
 const select=(v,allowed,def)=>Array.isArray(v)?allowed.filter(x=>v.includes(x)):def.slice();
 const max=valid(raw.max,[10,20,50,100,200,500,1000,10000],base.max),min=valid(raw.min,[-100,-20,-10,0,1,2,5,10,20,50,100,200,500,1000].filter(v=>v<max),Math.min(base.min,max-1));
 return {min,max,
 ops:select(raw.ops,OPS,base.ops),relations:select(raw.relations,REL,base.relations),left:valid(raw.left,[0,1,2,3,4],base.left),right:valid(raw.right,[0,1,2,3,4],base.right),precision:valid(raw.precision,[0,1,2],base.precision),extras:select(raw.extras,EXTRAS,EXTRAS),topics:select(raw.topics,topics.map(t=>t.id),[]),denominator:valid(raw.denominator,[4,6,8,10,12,20],12)};
}
// Curriculum presets are editable teaching starting points, not exhaustive
// mappings of all statutory objectives or times-table restrictions.
const curriculumProfiles=[
 {id:'custom',label:'Free choice'},
 ...Array.from({length:6},(_,i)=>({id:'y'+(i+1),label:'Year '+(i+1)})),
 {id:'ks3',label:'KS3 extension'}
];
function curriculumSettings(profile,level='medium'){
 const rank=level==='easy'?0:level==='hard'?2:1;
 const year=profile==='ks3'?7:Number(profile.slice(1));
 if(!Number.isInteger(year)||year<1||year>7)return settings({},level);
 const ranges=[[10,20,20],[20,50,100],[50,100,1000],[100,500,1000],[100,1000,10000],[100,1000,10000],[100,1000,10000]];
 const include=t=>year>=7||t.stage!=='KS3 extension'&&year>=(t.stage==='Year 6'?6:t.stage==='Year 5'?5:t.stage==='Year 4'?4:3);
 const raw={
   min:year>=6&&rank===2?-20:0,max:ranges[year-1][rank],
   ops:year===1?['+','−']:OPS,relations:year===1?['=']:REL,
   left:year>=6&&rank>0?0:2,right:year>=4?0:1,precision:0,
   extras:year>=6?EXTRAS:year===5?['Powers','Remainders']:year===4?['Remainders']:[],
   topics:topics.filter(t=>t.id!=='target-number'&&include(t)).map(t=>t.id),
   denominator:year<=3?[4,6,8][rank]:year<=4?[4,8,12][rank]:[6,12,20][rank]
 };
 return settings(raw,level);
}
function powerOptions(s){
 if(s.precision!==0)return [];
 const options=[];
 for(const exponent of [2,3]){
   if(exponent<s.min||exponent>s.max)continue;
   for(let base=Math.max(2,s.min);base<=Math.floor(s.max**(1/exponent)+1e-9);base++){
     const value=base**exponent;if(value>=s.min&&value<=s.max)options.push({base,exponent,value});
   }
 }
 return options;
}
function remainderLimits(s){
 const remainder=Math.max(1,s.min),divisor=Math.max(2,s.min,remainder+1),quotient=Math.max(1,s.min);
 return {remainder,divisor,quotient,possible:s.precision===0&&quotient*divisor+remainder<=s.max};
}
function gcdInt(a,b){a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a||1}
function rat(n,d=1){if(d<0){n=-n;d=-d}const g=gcdInt(n,d);return {n:n/g,d:d/g}}
function fractionText(n,d){return d===1?String(n):n+'/'+d}
function parseFractionToken(token){const m=String(token).match(/^(?:(\d+) )?(\d+)\/(\d+)$/);return m?{whole:m[1]||'',n:m[2],d:m[3]}:null}
function rootOptions(s,power){const out=[];for(let base=Math.max(0,s.min);base<=Math.floor(s.max**(1/power)+1e-9);base++){const value=base**power;if(value>=s.min&&value<=s.max)out.push({base,value})}return out}
function quantityOptions(s,percent=false){
 const out=[],lo=Math.max(1,s.min);
 const fractions=percent?[5,10,15,20,25,30,35,40,50,60,65,70,75,80,90,100].map(n=>[n,100]):Array.from({length:s.denominator-1},(_,i)=>i+2).flatMap(d=>Array.from({length:d-1},(_,i)=>[i+1,d]));
 for(const [n,d] of fractions){const step=d/gcdInt(n,d),first=Math.max(1,Math.ceil(lo/step),Math.ceil(lo*d/(step*n))),last=Math.floor(s.max/step);if(first<=last)out.push({n,d,step,first,last})}return out;
}
function wholeFactorOptions(s){const lo=Math.max(2,s.min),hi=Math.min(12,s.max);return lo<=hi?{lo,hi}:null}
function conversionOptions(s){
 const out=[];
 for(let d=2;d<=s.denominator;d++)for(let n=1;n<d;n++){
   if(gcdInt(n,d)===1&&(100*n)%d===0)out.push({n,d,p:100*n/d});
 }
 return out;
}
// A bounded pool of valid, exact two-term calculations. Use a small evenly
// sampled grid plus common whole numbers; never enumerate a huge number range.
function reasoningPool(s){
 const scale=10**s.precision,lo=s.min*scale,hi=s.max*scale;
 const grid=new Set([lo,hi]);
 for(let i=0;i<=12;i++)grid.add(Math.round(lo+(hi-lo)*i/12));
 for(const n of [-10,-5,-2,-1,0,1,2,3,4,5,6,7,8,9,10,12,20,25,50,100])if(n*scale>=lo&&n*scale<=hi)grid.add(n*scale);
 const values=[...grid],byValue=new Map();
 for(const a of values)for(const b of values)for(const op of s.ops){
   const v=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b/scale:b!==0?a*scale/b:NaN;
   if(!Number.isSafeInteger(v)||v<lo||v>hi)continue;
   if((op==='×'&&(a===0||b===0||a===scale||b===scale))||(op==='÷'&&(a===0||b===scale))||((op==='+'||op==='−')&&b===0))continue;
   const list=byValue.get(v)||[];if(list.length<18){list.push({a,b,op,v});byValue.set(v,list)}
 }
 return byValue;
}
// Restricted, exact arithmetic parser; no evaluation of arbitrary code.
function targetEvaluate(input,ops,brackets){
 const source=String(input??'').trim().replace(/[−–—]/g,'-').replace(/[×xX]/g,'*').replace(/÷/g,'/');
 if(!source||source.length>100||!/^\s*[\d+*/()\s-]+$/.test(source))return null;
 const tokens=source.match(/\d+|[+*/()-]/g)||[],used=[];let at=0;
 const allowed=new Set(ops.map(o=>({'−':'-','×':'*','÷':'/'}[o]||o)));
 function calculate(a,o,b){if(!allowed.has(o))throw Error('operation');const v=o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:b?a/b:NaN;if(!Number.isSafeInteger(v))throw Error('integer');return v}
 function atom(){const t=tokens[at++];if(t==='('&&brackets){const v=sum();if(tokens[at++]!==')')throw Error('bracket');return v}if(!/^\d+$/.test(t||'')||t.length>5)throw Error('number');const v=Number(t);used.push(v);return v}
 function product(){let v=atom();while(tokens[at]==='*'||tokens[at]==='/'){const o=tokens[at++];v=calculate(v,o,atom())}return v}
 function sum(){let v=product();while(tokens[at]==='+'||tokens[at]==='-'){const o=tokens[at++];v=calculate(v,o,product())}return v}
 try{const value=sum();return at===tokens.length?{value,used}:null}catch(_){return null}
}
function targetAnswerCorrect(question,input){
 const r=question?.targetRule;if(!r||!Array.isArray(r.numbers)||!Array.isArray(r.ops))return false;
 const parts=String(input??'').replace(/−/g,'-').split('=');
 if(parts.length>2||parts.length===2&&(!/^\s*-?\d+\s*$/.test(parts[1])||Number(parts[1])!==r.target))return false;
 const parsed=targetEvaluate(parts[0],r.ops,r.brackets),sorted=xs=>xs.slice().sort((a,b)=>a-b).join(',');
 return !!parsed&&parsed.value===r.target&&sorted(parsed.used)===sorted(r.numbers);
}
const targetCache=new Map();
function targetOptions(s){
 if(s.precision!==0||!s.ops.length)return [];
 const key=JSON.stringify([s.min,s.max,s.ops,s.extras.includes('Brackets')]);if(targetCache.has(key))return targetCache.get(key);
 const low=Math.max(1,s.min),high=s.max,brackets=s.extras.includes('Brackets'),grid=new Set();
 for(let n=Math.max(2,low);n<=Math.min(high,12);n++)grid.add(n);
 for(let i=0;i<=8;i++)grid.add(Math.max(low,Math.round(low+(high-low)*i/8)));
 const values=[...grid].filter(n=>n>=low&&n<=high),out=[],seen=new Set();
 let seed=253197;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 function add(a,b,c,o,p,g){
 const expr=g===1?'('+a+' '+o+' '+b+') '+p+' '+c:g===2?a+' '+o+' ('+b+' '+p+' '+c+')':a+' '+o+' '+b+' '+p+' '+c;
 const parsed=targetEvaluate(expr,s.ops,brackets);if(!parsed||parsed.value<s.min||parsed.value>s.max||parsed.value<0||[a,b,c].includes(parsed.value))return;
 const numbers=[a,b,c].sort((x,y)=>x-y),id=numbers.join(',')+'='+parsed.value;
 if(seen.has(id))return;seen.add(id);out.push({numbers,target:parsed.value,ops:s.ops.slice(),brackets,expr});
 }
 if(values.length){
 for(let i=0;i<2400&&out.length<320;i++)add(values[rand(values.length)],values[rand(values.length)],values[rand(values.length)],s.ops[rand(s.ops.length)],s.ops[rand(s.ops.length)],brackets?rand(3):0);
 if(out.length<10){outer:for(const a of values)for(const b of values)for(const c of values)for(const o of s.ops)for(const p of s.ops)for(let g=0;g<(brackets?3:1);g++){add(a,b,c,o,p,g);if(out.length>=40)break outer}}
 }
 if(targetCache.size>=24)targetCache.delete(targetCache.keys().next().value);targetCache.set(key,out);return out;
}
function available(raw,level='medium'){
 const s=settings(raw,level),has=n=>s.ops.includes(n),left=n=>s.left===0?n>=2&&n<=4:s.left===n,right=n=>s.right===0?n>=1&&n<=2:s.right===n;
 const expression=(s.left!==1||s.right!==1),canExpressions=!expression||s.ops.length>0;
 const valid={
 'missing-result':s.ops.length>0&&[2,3,4].some(left)&&right(1),
 'missing-number':canExpressions&&expression,
 'missing-operation':canExpressions&&expression&&s.ops.length>=2,
 'number-bond':has('+')&&left(2)&&right(1),
 'equal-expressions':canExpressions&&expression&&right(2)||canExpressions&&expression&&(s.right===3||s.right===4),
 'compare-values':canExpressions&&s.relations.length>0,
 'true-false':canExpressions,
 'order-of-operations':left(3)&&right(1)&&(has('+')||has('−'))&&(has('×')||has('÷')),
 'inverse-operation':left(2)&&right(1)&&has('×')&&has('÷'),
 'bracket-operation':s.extras.includes('Brackets')&&s.min<=1&&left(3)&&right(1)&&(has('+')||has('−'))&&(has('×')||has('÷')),
 'power-result':s.extras.includes('Powers')&&left(2)&&right(1)&&has('×')&&powerOptions(s).length>0,
 'division-remainder':s.extras.includes('Remainders')&&left(2)&&right(2)&&has('÷')&&remainderLimits(s).possible
 };
 const addSub=has('+')||has('−'),factor=wholeFactorOptions(s),enabled=id=>s.topics.includes(id);
 Object.assign(valid,{
 'fraction-quantity':enabled('fraction-quantity')&&quantityOptions(s).length>0,'fraction-same':addSub,'fraction-equivalent':true,
 'fraction-related':addSub,'fraction-times-whole':has('×')&&!!factor,'fraction-unlike':addSub,'fraction-mixed':addSub,'fraction-simplify':true,
 'fraction-times-fraction':has('×'),'fraction-divide-whole':has('÷')&&!!factor,
 'percentage-quantity':enabled('percentage-quantity')&&quantityOptions(s,true).length>0,
 'square-root':enabled('square-root')&&rootOptions(s,2).length>0,'cube-root':enabled('cube-root')&&rootOptions(s,3).length>0,'fraction-divide-fraction':has('÷'),
 'fraction-compare':s.relations.length>0,'fraction-order':true,
 'expression-order':false,'correct-result':false,
 ...Object.fromEntries(topics.filter(t=>t.id.startsWith('fdp-')).map(t=>[t.id,true]))
 });
 if(enabled('expression-order')||enabled('correct-result')){const pool=reasoningPool(s);valid['expression-order']=pool.size>=3;valid['correct-result']=pool.size>=1}
 valid['target-number']=enabled('target-number')&&targetOptions(s).length>0;
 const optional=new Set(topics.map(t=>t.id));
 return groups.map(g=>({...g,ids:g.ids.filter(id=>valid[id]&&(!optional.has(id)||enabled(id)))})).filter(g=>g.ids.length);
}
function generate(type,level='medium',rng=Math.random,raw={}){
 const s=settings(raw,level),scale=10**s.precision,lo=s.min*scale,hi=s.max*scale;
 if(!available(s,level).some(g=>g.ids.includes(type)))throw Error('This question type is not available with the selected settings.');
 const int=(a,b)=>a+Math.min(b-a,Math.floor(rng()*(b-a+1))),pick=a=>a[int(0,a.length-1)];
 const inRange=v=>Number.isSafeInteger(v)&&v>=lo&&v<=hi,fmt=v=>String(v/scale).replace(/^-/, '−');
 const calc=(a,o,b)=>{let v=o==='+'?a+b:o==='−'?a-b:o==='×'?a*b/scale:b!==0?a*scale/b:NaN;return Number.isSafeInteger(v)?v:NaN};
 const evaluate=(e)=>{let v=e.n[0];for(let i=0;i<e.o.length;i++)v=calc(v,e.o[i],e.n[i+1]);return v};
 function samples(){const a=[lo,hi,0,scale,2*scale,3*scale,5*scale,10*scale,-scale,1,-1];for(let i=0;i<32;i++)a.push(i%2?int(lo,hi):int(Math.ceil(lo/scale),Math.floor(hi/scale))*scale);return [...new Set(a.filter(inRange))].sort(()=>rng()-.5)}
 let searchBudget=0;
 function build(target,count,depth=0){
   if(--searchBudget<0||!inRange(target))return null;
   if(count===1)return {n:[target],o:[]};
   const candidates=[];for(const b of samples())for(const o of s.ops){let prev=o==='+'?target-b:o==='−'?target+b:o==='×'?(b?target*scale/b:NaN):target*b/scale;
     if(o==='÷'&&b===0||!inRange(prev)||calc(prev,o,b)!==target)continue;
     candidates.push({prev,b,o})}
   // Prefer meaningful calculations, but allow identities when constraints are narrow.
   const score=c=>(c.b===0||c.b===scale&&(c.o==='×'||c.o==='÷')?1:0);
   candidates.sort((a,b)=>score(a)-score(b));
   for(const c of candidates.slice(0,24)){const e=build(c.prev,count-1,depth+1);if(e)return{n:[...e.n,c.b],o:[...e.o,c.o]}}
   return null;
 }
 const count=(v,side)=>v||int(side==='left'?2:1,side==='left'?4:2);
 const relation=(a,b)=>a<b?'<':a>b?'>':'=';
 function tokens(e,hole=null){
   let out=[hole?.n===0?'?':fmt(e.n[0])];
   for(let i=0;i<e.o.length;i++){if(i>0)out=['(',...out,')'];out.push(hole?.o===i?'?':e.o[i],hole?.n===i+1?'?':fmt(e.n[i+1]));}
   return out;
 }
 function uniqueOperand(e,index){
   // Inverse of each step exists uniquely; avoid multiplying by zero or zero numerator
   // when the unknown is a divisor. Known divisions are exact and nonzero.
   let v=e.n[0];for(let i=0;i<e.o.length;i++){const b=e.n[i+1],o=e.o[i];if(i+1>=index&&o==='×'&&((i+1===index&&v===0)||(i+1>index&&b===0)))return false;if(i+1===index&&o==='÷'&&v===0)return false;v=calc(v,o,b)}return true;
 }
 function equation(a,b,hA,hB,sign='='){return [...tokens(a,hA),sign,...tokens(b,hB)]}
 function result(tiles,prompt,answer,kind='number',choices,solutionExplanation){
   return {mode:'standard',type,category:groups.find(g=>g.ids.includes(type)).id,title:'',prompt,answer:String(answer),answerMode:'manual',revealed:false,tiles,kind,choices,solutionExplanation:solutionExplanation||tiles.map(v=>v==='?'?String(answer):v).join(' '),level,settings:s};
 }
 if(type==='square-root'||type==='cube-root'){
   const power=type==='square-root'?2:3,{base,value}=pick(rootOptions(s,power));
   return result([(power===2?'√':'∛')+value,'=','?'],'Find the exact '+(power===2?'square':'cube')+' root.',String(base),'number',undefined,Array(power).fill(base).join(' × ')+' = '+value);
 }
 if(type==='fraction-quantity'||type==='percentage-quantity'){
   const isPercent=type==='percentage-quantity',{n,d,step,first,last}=pick(quantityOptions(s,isPercent)),whole=step*int(first,last),value=whole*n/d;
   return result([isPercent?n+'%':fractionText(n,d),'of',String(whole),'=','?'],'Find the '+(isPercent?'percentage':'fraction')+' of the quantity.',String(value),'number',undefined,whole+' × '+n+' ÷ '+d+' = '+value);
 }
 if(type.startsWith('fdp-')){
   // Exact terminating conversions in (0,1), with no floating-point rounding.
   // Fraction forms respect the input denominator limit, including reduced results.
   const fractionBased=type.includes('fraction'),f=fractionBased?pick(conversionOptions(s)):rat(int(1,99),100);
   const p=fractionBased?f.p:f.n*100/f.d,decimal=String(p/100),frac=fractionText(f.n,f.d);
   if(type==='fdp-fraction-decimal')return result([frac,'=','?'],'Write the equivalent decimal.',decimal);
   if(type==='fdp-decimal-fraction')return result([decimal,'=','?'],'Write the fraction in its simplest form.',frac,'fraction-form');
   if(type==='fdp-fraction-percent')return result([frac,'=','?','%'],'Write the equivalent percentage.',String(p));
   if(type==='fdp-percent-fraction')return result([p+'%','=','?'],'Write the fraction in its simplest form.',frac,'fraction-form');
   if(type==='fdp-decimal-percent')return result([decimal,'=','?','%'],'Write the equivalent percentage.',String(p));
   return result([p+'%','=','?'],'Write the equivalent decimal.',decimal);
 }
 if(type==='target-number'){
 const rule=pick(targetOptions(s)),numbers=rule.numbers.slice();
 for(let i=numbers.length-1;i>0;i--){const j=int(0,i);[numbers[i],numbers[j]]=[numbers[j],numbers[i]]}
 const prompt='Use all three numbers exactly once. Allowed: '+rule.ops.join(' ')+'. '+(rule.brackets?'Brackets allowed. ':'No brackets. ')+'Division must give a whole number.';
 const q=result(['Use:',...numbers.flatMap((n,i)=>[...(i?['·']:[]),String(n)]),' ; ','?','=',String(rule.target)],prompt,rule.expr,'target-expression',undefined,'One possible solution: '+rule.expr+' = '+rule.target);
 q.targetRule={numbers,target:rule.target,ops:rule.ops.slice(),brackets:rule.brackets};return q;
 }
 if(type==='fraction-order'){
   const pool=[];
   for(let d=2;d<=s.denominator;d++)for(let n=1;n<d;n++)if(gcdInt(n,d)===1)pool.push({n,d});
   const size=level==='hard'?4:3,selected=[];
   while(selected.length<size){const index=int(0,pool.length-1);selected.push(pool.splice(index,1)[0])}
   const labels=['①','②','③','④'];
   const ordered=selected.map((f,i)=>({...f,i})).sort((a,b)=>a.n*b.d-b.n*a.d);
   const answer=ordered.map(f=>f.i+1).join('');
   const row=selected.flatMap((f,i)=>[...(i?['·']:[]),labels[i],fractionText(f.n,f.d)]);
   return result([...row,' ; ','Order:','?'],'Enter the numbered labels from smallest to largest, as digits without spaces.',answer,'number',undefined,ordered.map(f=>fractionText(f.n,f.d)).join(' < '));
 }
 if(type==='expression-order'||type==='correct-result'){
   const pool=reasoningPool(s),keys=[...pool.keys()];
   if(type==='correct-result'){
     const v=pick(keys),e=pick(pool.get(v)),delta=pick([1,-1,scale,-scale,2*scale,-2*scale].filter(d=>inRange(v+d)));
     const wrong=v+delta;
     return result([fmt(e.a),e.op,fmt(e.b),'=',fmt(wrong),' ; ','Correct:','?'],'The calculation has an incorrect result. Enter the correct result.',fmt(v),'number',undefined,fmt(e.a)+' '+e.op+' '+fmt(e.b)+' = '+fmt(v));
   }
   const labels=['①','②','③'],selected=[];
   while(selected.length<3){const index=int(0,keys.length-1),v=keys.splice(index,1)[0];selected.push(pick(pool.get(v)))}
   const ordered=selected.map((e,i)=>({...e,i})).sort((a,b)=>a.v-b.v),answer=ordered.map(e=>e.i+1).join('');
   const rows=selected.flatMap((e,i)=>[...(i?[' ; ']:[]),labels[i],fmt(e.a),e.op,fmt(e.b)]);
   return result([...rows,' ; ','Order:','?'],'Calculate each expression. Enter the numbered labels from smallest to largest, as digits without spaces.',answer,'number',undefined,ordered.map(e=>fmt(e.v)).join(' < '));
 }
 if(type==='fraction-compare'){
   const fractions=Array.from({length:s.denominator-1},(_,i)=>i+2).flatMap(d=>Array.from({length:d-1},(_,i)=>({n:i+1,d})));
   const sign=pick(s.relations);
   // Prefer distinct forms for equality, otherwise allow identical fractions.
   for(let i=0;i<120;i++){
     const a=pick(fractions),b=pick(fractions),r=relation(a.n*b.d,b.n*a.d);
     if(r!==sign)continue;
     if(sign==='='&&a.n===b.n&&a.d===b.d&&i<100)continue;
     return result([fractionText(a.n,a.d),'?',fractionText(b.n,b.d)],'Choose the correct comparison symbol.',r,'choice',s.relations.slice());
   }
   for(const a of fractions)for(const b of fractions)if(relation(a.n*b.d,b.n*a.d)===sign)return result([fractionText(a.n,a.d),'?',fractionText(b.n,b.d)],'Choose the correct comparison symbol.',sign,'choice',s.relations.slice());
   throw Error('No comparison fits these settings.');
 }
 if(type.startsWith('fraction-')){
   const cap=s.denominator,proper=d=>({n:int(1,d-1),d}),text=a=>fractionText(a.n,a.d),addSub=s.ops.filter(o=>o==='+'||o==='−');
   const reduced=(a,b,o)=>o==='+'?rat(a.n*b.d+b.n*a.d,a.d*b.d):o==='−'?rat(a.n*b.d-b.n*a.d,a.d*b.d):o==='×'?rat(a.n*b.n,a.d*b.d):rat(a.n*b.d,a.d*b.n);
   if(type==='fraction-equivalent'||type==='fraction-simplify'){
     const d=int(2,Math.floor(cap/2)),a=rat(int(1,d-1),d),k=int(2,Math.floor(cap/a.d)),expanded={n:a.n*k,d:a.d*k};
     if(type==='fraction-simplify')return result([text(expanded),'=','?'],'Give the fraction in its simplest form.',text(a),'fraction-form',undefined,text(expanded)+' = '+text(a));
     return result([text(a),'=','?/'+expanded.d],'Find the missing numerator.',String(expanded.n),'number',undefined,text(a)+' = '+text(expanded));
   }
   if(type==='fraction-times-whole'||type==='fraction-divide-whole'){
     const a=proper(int(2,cap)),f=wholeFactorOptions(s),n=int(f.lo,f.hi),o=type==='fraction-times-whole'?'×':'÷',v=reduced(a,{n,d:1},o);
     return result([text(a),o,String(n),'=','?'],'Calculate the result. Enter a fraction or equivalent value.',text(v),'fraction');
   }
   if(type==='fraction-times-fraction'||type==='fraction-divide-fraction'){
     const a=proper(int(2,cap)),b=proper(int(2,cap)),o=type==='fraction-times-fraction'?'×':'÷',v=reduced(a,b,o);
     return result([text(a),o,text(b),'=','?'],o==='×'?'Multiply and give the fraction in its simplest form.':'Divide the fractions. Enter a fraction or equivalent value.',text(v),o==='×'?'fraction-form':'fraction');
   }
   const pairs=[];
   for(let d=2;d<=cap;d++)for(let e=2;e<=cap;e++){
     if(type==='fraction-same'&&d!==e)continue;
     if(type==='fraction-related'&&(d===e||d%e!==0&&e%d!==0))continue;
     if(type==='fraction-unlike'&&(d===e||d%e===0||e%d===0))continue;
     pairs.push([d,e]);
   }
   for(let i=0;i<160;i++){
     const [d,e]=pick(pairs),a=proper(d),b=proper(e),o=pick(addSub);
     let aa=a,bb=b,ta=text(a),tb=text(b);
     if(type==='fraction-mixed'){const wa=int(1,4),wb=int(1,4);aa={n:wa*d+a.n,d};bb={n:wb*e+b.n,d:e};ta=wa+' '+text(a);tb=wb+' '+text(b)}
     const v=reduced(aa,bb,o);
     if(!Number.isSafeInteger(v.n)||!Number.isSafeInteger(v.d)||v.n<0||(type==='fraction-same'&&v.n>v.d))continue;
     return result([ta,o,tb,'=','?'],'Calculate the result. Enter a fraction, mixed number or equivalent value.',text(v),'fraction',undefined,ta+' '+o+' '+tb+' = '+text(v));
   }
   throw Error('No fraction calculation fits these settings.');
 }
 if(type==='power-result'){
   const {base,exponent,value}=pick(powerOptions(s));
   return result([String(base)+(exponent===2?'²':'³'),'=','?'],'Calculate the power.',String(value),'number',undefined,Array(exponent).fill(base).join(' × ')+' = '+value);
 }
 if(type==='division-remainder'){
   const lim=remainderLimits(s),q=int(lim.quotient,Math.floor((s.max-lim.remainder)/lim.divisor));
   const d=int(lim.divisor,Math.floor((s.max-lim.remainder)/q));
   const r=int(lim.remainder,Math.min(d-1,s.max-q*d)),n=q*d+r;
   return result([String(n),'÷',String(d),'=',String(q),'R','?'],'The whole-number quotient is shown. Find the remainder (R).',String(r),'number',undefined,n+' = '+q+' × '+d+' + '+r);
 }
 if(type==='bracket-operation'){
   const lowOps=s.ops.filter(o=>o==='+'||o==='−'),highOps=s.ops.filter(o=>o==='×'||o==='÷');
   function question(x,o,y,p,z){
     const inner=calc(x,o,y),v=calc(inner,p,z),ungrouped=calc(x,o,calc(y,p,z));
     if(![x,y,z,v].every(inRange)||!Number.isSafeInteger(inner)||v===ungrouped||z===0)return null;
     return result(['(',fmt(x),o,fmt(y),')',p,fmt(z),'=','?'],'Work out the brackets first, then calculate the result.',fmt(v),'number',undefined,'('+fmt(x)+' '+o+' '+fmt(y)+') = '+fmt(inner)+'; '+fmt(inner)+' '+p+' '+fmt(z)+' = '+fmt(v));
   }
   // Mix integer and fixed-point operands; invert the final operation to construct
   // an exactly representable result rather than rely on a lucky decimal division.
   for(let i=0;i<100;i++){
     const o=pick(lowOps),p=pick(highOps),v=int(1,Math.min(s.max,50))*scale,z=pick(samples().filter(v=>v!==0&&v!==scale));
     const inner=p==='×'?v*scale/z:v*z/scale;
     if(!Number.isSafeInteger(inner))continue;
     for(const y of samples()){
       const x=o==='+'?inner-y:inner+y,questionValue=question(x,o,y,p,z);
       if(questionValue)return questionValue;
     }
   }
   // Every advertised bracket configuration includes 1..10. A bounded whole-number
   // fallback still honours the selected operators and range.
   const candidates=[];
   for(const o of lowOps)for(const p of highOps)for(let x=1;x<=10;x++)for(let y=1;y<=10;y++)for(let z=2;z<=5;z++){
     const q=question(x*scale,o,y*scale,p,z*scale);if(q)candidates.push(q);
   }
   if(candidates.length)return pick(candidates);
   throw Error('No bracket question fits these settings.');
 }
 const targetSample=()=>rng()<.6?int(Math.ceil(lo/scale),Math.floor(hi/scale))*scale:int(lo,hi);
 for(let attempt=0;attempt<150;attempt++){
   searchBudget=140;
   let L=count(s.left,'left'),R=count(s.right,'right'),target=targetSample(),a,b;
   if(type==='missing-result'||type==='number-bond'||type==='order-of-operations'||type==='inverse-operation')R=1;
   if(type==='equal-expressions'&&s.right===0)R=2;
   if(type==='number-bond'){
     const x=targetSample(),y=target-x;if(!inRange(x)||!inRange(y))continue;
     return result([fmt(x),'+','?','=',fmt(target)],'Complete the number bond.',fmt(y));
   }
   if(type==='inverse-operation'){
     const x=pick(samples().filter(v=>v>0)),y=pick(samples().filter(v=>v>0)),z=calc(x,'×',y);
     if(!inRange(z)||!inRange(x)||!inRange(y))continue;
     return result([fmt(x),'×',fmt(y),'=',fmt(z),' ; ',fmt(z),'÷','?','=',fmt(x)],'Use the multiplication fact to find the missing number in the division fact.',fmt(y));
   }
   if(type==='order-of-operations'){
     const x=targetSample(),y=pick(samples()),z=pick(samples().filter(v=>v!==0)),o=pick(s.ops.filter(v=>v==='+'||v==='−')),p=pick(s.ops.filter(v=>v==='×'||v==='÷'));
     const product=calc(y,p,z),v=calc(x,o,product);if(!inRange(v)||!Number.isSafeInteger(product))continue;
     return result([fmt(x),o,fmt(y),p,fmt(z),'=','?'],'Calculate the result using the correct order of operations.',fmt(v),'number',undefined,fmt(y)+' '+p+' '+fmt(z)+' = '+fmt(product)+'; '+fmt(x)+' '+o+' '+fmt(product)+' = '+fmt(v));
   }
   if(type==='compare-values'||type==='true-false'){
     const desired=type==='compare-values'?pick(s.relations):pick(['=','<','>']);
     let other=desired==='='?target:target+(desired==='<'?1:-1)*int(1,Math.max(1,Math.floor((hi-lo)/3)));
     if(!inRange(other))continue;
     a=build(target,L);b=build(other,R);if(!a||!b)continue;
     if(type==='compare-values')return result(equation(a,b,null,null,'?'),'Choose the comparison symbol that makes the statement true.',desired,'choice',s.relations.slice(),fmt(target)+' '+desired+' '+fmt(other));
     return result(equation(a,b),'Is this equation true or false?',desired==='='?'True':'False','choice',['True','False'],fmt(target)+' '+relation(target,other)+' '+fmt(other));
   }
   a=build(target,L);b=build(target,R);if(!a||!b)continue;
   if(type==='missing-result')return result(equation(a,b,null,{n:0}),'Calculate the missing result.',fmt(target));
   if(type==='missing-operation'){
     const sides=[a,b].filter(e=>e.o.length);if(!sides.length)continue;const e=pick(sides),index=int(0,e.o.length-1),good=e.o[index];
     const alternatives=s.ops.filter(o=>{let v=e.n[0]/scale;for(let j=0;j<e.o.length;j++){const p=j===index?o:e.o[j],b=e.n[j+1]/scale;v=p==='+'?v+b:p==='−'?v-b:p==='×'?v*b:b?v/b:NaN}return Number.isFinite(v)&&Math.abs(v-target/scale)<1e-9});
     if(alternatives.length!==1)continue;
     return result(equation(a,b,e===a?{o:index}:null,e===b?{o:index}:null),'Which operation makes the equation true?',good,'choice',s.ops.slice());
   }
   if(type==='missing-number'||type==='equal-expressions'){
     const e=type==='equal-expressions'?b:pick([a,b].filter(e=>e.n.length>1)),i=int(0,e.n.length-1);
     if(!uniqueOperand(e,i))continue;
     return result(equation(a,b,e===a?{n:i}:null,e===b?{n:i}:null),type==='equal-expressions'?'Make both sides of the equation equal.':'Find the missing number.',fmt(e.n[i]));
   }
 }
 throw Error('No suitable question found. Try a wider number range, fewer terms, or more operations.');
}
function generateSet(ids,count,level='medium',rng=Math.random,raw={}){
 const allowed=available(raw,level).flatMap(g=>g.ids),pool=[...new Set(ids)].filter(id=>allowed.includes(id));
 const size=Math.max(1,Math.min(10,Math.round(Number(count)||1)));
 if(!pool.length)throw Error('No compatible questions in this selection.');
 const questions=[],seen=new Set();let bag=[];
 for(let attempts=0;questions.length<size&&attempts<size*60;attempts++){
   if(!bag.length){bag=pool.slice();for(let i=bag.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}
   const type=bag.pop();
   try{const question=generate(type,level,rng,raw),key=question.targetRule?'target:'+question.targetRule.numbers.slice().sort((a,b)=>a-b).join(',')+'='+question.targetRule.target:JSON.stringify(question.tiles);if(seen.has(key))continue;seen.add(key);questions.push(question)}catch(_){}
 }
 if(questions.length!==size)throw Error('Could not make '+size+' distinct questions. Try fewer questions, a wider range or a larger denominator limit.');
 return questions;
}
// Use the configured range, not the hidden answer, to size every numeric box
// in a set. One width budget for all equations avoids question-by-question shrinkage.
function equationMetrics(questions){
 const rows=q=>{const result=[[]];for(const token of q.tiles){if(token===' ; ')result.push([]);else result.at(-1).push(token)}return result};
 const numberWidth=Math.max(2.15,...questions.map(q=>{
   const cfg=q.settings||{},dp=Number(cfg.precision)||0;
   const digits=Math.max(String(cfg.min??0).length,String(cfg.max??1000).length)+(dp?1+dp:0);
   return Math.max(q.type==='fraction-order'||q.type==='expression-order'?3.5:2.15,digits*.66+.65)
 }));
 const symbolWidth=2.05,fractionWidth=Math.max(4.3,...questions.filter(q=>q.kind?.startsWith('fraction')).map(q=>{const cap=q.settings?.denominator||12;return (String(cap*cap*8).length+1+String(cap*cap).length)*.65+.5}));
 const isHole=token=>token==='?'||/^\?\/\d+$/.test(token);
 const width=(token,q)=>{
   if(/^\?\/\d+$/.test(token))return 1.8;
   if(token==='?')return q.kind==='target-expression'?7.6:q.kind==='choice'?symbolWidth:q.kind?.startsWith('fraction')?fractionWidth:numberWidth;
   const f=parseFractionToken(token);if(f)return Math.max(.85,Math.max(f.n.length,f.d.length)*.62+.35)+(f.whole?f.whole.length*.7+.2:0);
   return /^[+−×÷=<>R]$/.test(token)?1:/^[()]$/.test(token)?.55:Math.max(.85,String(token).length*.71);
 };
 const rowWidth=(tokens,q)=>tokens.reduce((sum,token)=>sum+width(token,q),0)+Math.max(0,tokens.length-1)*.18;
 const maxUnits=Math.max(1,...questions.flatMap(q=>rows(q).map(tokens=>rowWidth(tokens,q))));
 return {rows,numberWidth,symbolWidth,fractionWidth,width,rowWidth,maxUnits,isHole};
}
G.numberChallenges={groups,titles,generate,generateSet,settings,presets,available,OPS,REL,EXTRAS,topics,equationMetrics,parseFractionToken,curriculumProfiles,curriculumSettings,targetAnswerCorrect};
})(window.TT99Goodies);
;
(function(G){
'use strict';
if(!G)return;
const {q,qa,esc,clamp,num,gcd,field,btn,setPanels}=G;
  const CO_TEMPLATES=[
    {id:'read-coordinate',category:'read',title:'Read the coordinate',desc:'Read an unlabelled point from the grid.'},
    {id:'plot-coordinate',category:'read',title:'Plot the point',desc:'Place a point at the given coordinate.'},
    {id:'missing-coordinate',category:'read',title:'Missing coordinate',desc:'Find the missing x- or y-coordinate.'},
    {id:'reflect-axis',category:'transform',title:'Reflect in an axis',desc:'Find the coordinate after reflection in the x- or y-axis.'},
    {id:'translate-point',category:'transform',title:'Translate a point',desc:'Apply a horizontal and vertical displacement.'},
    {id:'inverse-translation',category:'transform',title:'Find the original point',desc:'Work backwards from a translated point.'},
    {id:'coordinate-midpoint',category:'reason',title:'Find the midpoint',desc:'Find the point halfway between two given endpoints.'},
    {id:'coordinate-missing-endpoint',category:'reason',title:'Find the missing endpoint',desc:'Use a midpoint and one endpoint to recover the other endpoint.'},
    {id:'coordinate-rectangle-corner',category:'reason',title:'Complete the rectangle',desc:'Find the missing corner of a rectangle whose sides are parallel to the axes.'},
    {id:'coordinate-tilted-square',category:'reason',title:'Complete a tilted square',desc:'Find the missing fourth vertex of a square whose sides are not parallel to the axes.'},
    {id:'coordinate-square-centre',category:'reason',title:'Square from its centre and a vertex',desc:'Use quarter-turns about the centre to recover all three missing vertices.'},
    {id:'coordinate-reflected-triangle-area',category:'transform',title:'Reflect a triangle and find its area',desc:'Find the reflected vertices and the unchanged area of a triangle.'},
    {id:'coordinate-composite-region',category:'reason',title:'Area and perimeter of a coordinate region',desc:'Work out both measures of an L-shaped region by reading its grid coordinates.'},
    {id:'coordinate-infer-mirror',category:'transform',title:'Find the mirror line between two triangles',desc:'Infer the equation of a horizontal or vertical mirror line from corresponding vertices.'},
    {id:'coordinate-reflected-quadrilateral',category:'transform',title:'Reflect a quadrilateral in an offset mirror line',desc:'Find all four image vertices and the preserved area after reflection in x = k or y = k.'},
    {id:'coordinate-rotate-translate',category:'transform',title:'Rotate and translate a polygon in order',desc:'Apply two transformations in the stated order and find all final vertices.'},
    {id:'identify-quadrant',category:'reason',title:'Which quadrant?',desc:'Identify the quadrant containing an unlabelled point.'}
  ];

function coSettings(model={}){
 const src=model.generationSettings||model;
 return {scope:['mixed','first','four'].includes(src.scope)?src.scope:'mixed',responseLines:Math.max(1,Math.min(4,Math.round(Number(model.responseLines)||1)))};
}
function coTypes(model){const cfg=coSettings(model);return CO_TEMPLATES.filter(t=>cfg.scope!=='first'||!['reflect-axis','identify-quadrant','coordinate-reflected-triangle-area','coordinate-rotate-translate'].includes(t.id)).map(t=>({id:t.id,label:t.title}))}
function coGenerate(type,settings={},rng=Math.random){
 const cfg=coSettings(settings),template=CO_TEMPLATES.find(t=>t.id===type);
 if(!template||!coTypes(cfg).some(t=>t.id===type))throw Error('Choose a compatible coordinate-grid question.');
 const four=cfg.scope==='four'||['reflect-axis','identify-quadrant','coordinate-reflected-triangle-area','coordinate-rotate-translate'].includes(type);
 const min=four?-10:0,max=10,rand=(a,b)=>a+Math.floor(rng()*(b-a+1)),signed=()=>rand(1,8)*(rng()<.5?-1:1),coord=p=>'('+p.x+', '+p.y+')';
 let point=four?{x:rand(-9,9),y:rand(-9,9)}:{x:rand(1,9),y:rand(1,9)},points=[point],target=null,challenge;
 function task(prompt,answer,extra={}){return {mode:'standard',type,category:template.category,title:'',prompt,promptHtml:prompt,answer:String(answer),answerMode:'manual',answerSource:'',revealed:false,hiddenPointLabels:[],pointLabelOverrides:{},freezePoints:true,...extra}}
 if(type==='read-coordinate')challenge=task('What are the coordinates of point A?',coord(point),{hiddenPointLabels:[0],pointLabelOverrides:{0:'A'}});
 else if(type==='plot-coordinate'){target=point;points=[];challenge=task('Plot and label point A at '+coord(target)+'.','A = '+coord(target),{freezePoints:false,targetCoordinate:coord(target),solutionPoint:target})}
 else if(type==='missing-coordinate'){
   const hideX=rng()<.5,shown=hideX?'(?, '+point.y+')':'('+point.x+', ?)';
   challenge=task('What number is missing from the coordinate shown?',hideX?point.x:point.y,{hiddenPointLabels:[0],pointLabelOverrides:{0:shown}});
 }else if(type==='coordinate-midpoint'||type==='coordinate-missing-endpoint'){
   const m={x:rand(min+2,max-2),y:rand(min+2,max-2)},orientation=rand(0,3);
   const dx=orientation===0?0:rand(1,Math.min(4,m.x-min,max-m.x)),dy=orientation===1?0:rand(1,Math.min(4,m.y-min,max-m.y))*(rng()<.5?-1:1);
   points=[{x:m.x-dx,y:m.y-dy},{x:m.x+dx,y:m.y+dy}];target=m;
   if(type==='coordinate-missing-endpoint'){
     const reverse=rng()<.5,a=points[reverse?1:0],b=points[reverse?0:1];points=[a,m];target=b;
     challenge=task('M is the midpoint of the straight line AB. A and M are shown. What are the coordinates of B?',coord(b),{solutionPoint:b,hiddenPointLabels:[0,1],pointLabelOverrides:{0:'A',1:'M'}});
   }else challenge=task('A and B are joined by a straight line. What are the coordinates of its midpoint M?',coord(m),{solutionPoint:m,hiddenPointLabels:[0,1],pointLabelOverrides:{0:'A',1:'B'}});
 }else if(type==='coordinate-reflected-quadrilateral'){
   const axis=rng()<.5?'x':'y',k=four?(rng()<.5?-1:1)*rand(1,5):rand(4,6),sense=rng()<.5?-1:1,depth=rand(2,3),len=rand(3,5),t0=rand(min+1,max-len-1),p=(a,b)=>axis==='x'?{x:k+sense*a,y:b}:{x:b,y:k+sense*a},mirror=axis+' = '+k;
   points=[p(1,t0),p(depth,t0),p(depth,t0+len-1),p(1,t0+len)];
   const solutionPoints=points.map(q=>axis==='x'?{x:2*k-q.x,y:q.y}:{x:q.x,y:2*k-q.y}),area=(2*len-1)*(depth-1)/2;
   const stems=[
     'Reflect quadrilateral ABCD in the line '+mirror+'. List the four image vertices in any order and calculate the image area in square units.',
     'The four-sided shape on the grid is mirrored across '+mirror+'. Where are its new corners? Enter their coordinates in any order, followed by the area in square units.',
     'A designer reflects a trapezium-shaped motif in '+mirror+'. Give the four reflected corner coordinates in any order and the area of the new motif in square units.',
     'Imagine folding this grid along the line '+mirror+'. Record the four points on which the original vertices land, in any order, and find the image area in square units.',
     'The mirror line is '+mirror+', not a coordinate axis. Find the four image vertices in any order and calculate the area they enclose in square units.',
     'A pupil has drawn a quadrilateral but not its reflection. Complete the calculation for reflection in '+mirror+': give the four image coordinates in any order and the image area in square units.',
     'A four-sided tile is copied by reflection across '+mirror+'. State the four new vertex positions in any order and the area of the copy in square units.',
     'Every vertex must move to the opposite side of '+mirror+' at the same perpendicular distance. Find the four resulting coordinates in any order and the enclosed area in square units.',
     'A pattern contains two congruent trapezia related by reflection in '+mirror+'. The original is shown. Locate the four missing image vertices in any order and find the image area in square units.',
     'Work out the area of ABCD, then reflect it in '+mirror+'. Report the four reflected coordinates in any order and the preserved area in square units.',
     'A mapmaker draws a four-sided plot and its intended mirror line '+mirror+'. Find the vertices of the reflected plot in any order and its area in square units.',
     'The line '+mirror+' is the perpendicular bisector of each segment joining a vertex to its image. Use this fact to find all four image coordinates in any order and their polygon area in square units.',
     'Draw the mirror image of ABCD in '+mirror+' in your working. Enter its four corner coordinates in any order and give the area in square units.',
     'A quadrilateral and its reflection have equal area. Reflect the shown shape in '+mirror+', list its four image vertices in any order and calculate that area in square units.',
     'A trapezium is plotted on a coordinate plan. Its reflection is made in '+mirror+'. Calculate the four new coordinates in any order and the area of the reflected trapezium in square units.',
     'Use the grid and the marked mirror line '+mirror+' to reconstruct the entire image of ABCD. Give the four vertices in any order and the image area in square units.'
   ],wording=rand(0,stems.length-1);
   challenge=task(stems[wording],solutionPoints.map(coord).join('; ')+'; area = '+area+' square units',{wording,solutionPoints,solutionArea:area,givenMirrorLine:{axis,k,min,max},hiddenPointLabels:[0,1,2,3],pointLabelOverrides:{0:'A',1:'B',2:'C',3:'D'},solutionExplanation:'For reflection in '+mirror+', replace '+axis+' by 2 × ('+k+') − '+axis+' and keep the other coordinate unchanged. The parallel sides of the trapezium have lengths '+len+' and '+(len-1)+' units, with perpendicular separation '+(depth-1)+' units. Area = ('+len+' + '+(len-1)+') × '+(depth-1)+' ÷ 2 = '+area+' square units. Reflection preserves area.'});
 }else if(type==='coordinate-rotate-translate'){
   const x=rand(3,4),y=rand(3,4),w=rand(2,3),h=rand(2,3),sense=rng()<.5?1:-1,dx=(rng()<.5?-1:1)*rand(1,2),dy=(rng()<.5?-1:1)*rand(1,2),rotateFirst=rng()<.5;
   points=[{x,y},{x:x+w,y},{x:x+w,y:y+h-1},{x,y:y+h}];
   const rotate=p=>({x:-sense*p.y,y:sense*p.x}),translate=p=>({x:p.x+dx,y:p.y+dy}),first=rotateFirst?rotate:translate,second=rotateFirst?translate:rotate,intermediate=points.map(first),solutionPoints=intermediate.map(second),area=w*(2*h-1)/2,turn='rotate 90° '+(sense===1?'anticlockwise':'clockwise')+' about the origin',move='translate '+Math.abs(dx)+' unit'+(Math.abs(dx)===1?'':'s')+' '+(dx>0?'right':'left')+' and '+Math.abs(dy)+' unit'+(Math.abs(dy)===1?'':'s')+' '+(dy>0?'up':'down'),sequence=(rotateFirst?turn+', then '+move:move+', then '+turn),steps='First '+sequence+'.';
   const stems=[
     'Transform quadrilateral ABCD in the stated order. '+steps+' Give the four final vertex coordinates in any order and the final area in square units.',
     'A pupil moves a four-sided shape twice on the coordinate grid. '+steps+' List all four final corners in any order and calculate the final area in square units.',
     'A designer repositions a trapezium-shaped motif. '+steps+' Where do its corners end up? Enter their coordinates in any order and the area in square units.',
     'Follow the two instructions for the plotted polygon. '+steps+' Record the four final coordinates in any order, followed by the area in square units.',
     'The order of transformations matters in this puzzle. '+steps+' Find the final vertices of ABCD in any order and the area enclosed in square units.',
     'Imagine moving the entire tile, rather than a single point. '+steps+' Give all four final vertex coordinates in any order and its final area in square units.',
     'An unfinished coordinate drawing needs two successive transformations. '+steps+' Calculate the four resulting corner coordinates in any order and the image area in square units.',
     'Apply each movement to every vertex of the quadrilateral. '+steps+' State the final coordinates in any order and the preserved area in square units.',
     'A mapmaker shifts and turns a four-sided plot using these instructions. '+steps+' Find the final vertex positions in any order and the area of the plot in square units.',
     'Use the first transformation to create an intermediate image, then apply the second to that image. '+steps+' List the four final corners in any order and the final area in square units.',
     'A square-grid puzzle uses a trapezium and two rigid movements. '+steps+' Determine all four final vertex coordinates in any order and the area in square units.',
     'A student must move ABCD without stretching it. '+steps+' What are the coordinates of its four final vertices, in any order, and its area in square units?',
     'Start with the given vertices of ABCD. '+steps+' Work through both steps, then give the four final coordinate pairs in any order and calculate the final area in square units.',
     'The final position of a geometric motif depends on the order of these moves. '+steps+' Find every final corner in any order and the area enclosed in square units.',
     'A trapezium on a coordinate grid is to be repositioned using two transformations. '+steps+' Give the four resulting vertices in any order and the image area in square units.',
     'Calculate the final image of ABCD, not just the intermediate one. '+steps+' Report all four final coordinates in any order and its area in square units.'
   ],wording=rand(0,stems.length-1);
   challenge=task(stems[wording],solutionPoints.map(coord).join('; ')+'; area = '+area+' square units',{wording,solutionPoints,solutionArea:area,transformSequence:{sense,dx,dy,rotateFirst,intermediate},hiddenPointLabels:[0,1,2,3],pointLabelOverrides:{0:'A',1:'B',2:'C',3:'D'},solutionExplanation:steps+' After the first move: '+intermediate.map(coord).join('; ')+'. After the second: '+solutionPoints.map(coord).join('; ')+'. The parallel side lengths are '+h+' and '+(h-1)+' with separation '+w+'. Area = ('+h+' + '+(h-1)+') × '+w+' ÷ 2 = '+area+' square units. Both transformations preserve area.'});
 }else if(type==='coordinate-composite-region'){
   const w=rand(4,7),h=rand(4,7),nw=rand(1,w-2),nh=rand(1,h-2),sx=rng()<.5?-1:1,sy=rng()<.5?-1:1,x0=rand(min+1,max-w-1),y0=rand(min+1,max-h-1),p=(x,y)=>({x:x0+(sx===1?x:w-x),y:y0+(sy===1?y:h-y)});
   points=[[0,0],[w,0],[w,h-nh],[w-nw,h-nh],[w-nw,h],[0,h]].map(q=>p(...q));
   const area=w*h-nw*nh,perimeter=2*(w+h),parts=[{label:'Area',answer:area,unit:'square units'},{label:'Perimeter',answer:perimeter,unit:'units'}],stems=[
     'The six marked vertices enclose an L-shaped region on the grid. Each grid square represents one square unit. Calculate the area and perimeter.',
     'A rectangular garden has had a smaller rectangle removed from one corner. Its remaining boundary is shown on the grid. Find its area in square units and perimeter in units.',
     'A pupil draws the outline of an L-shaped tile on squared paper. Use the grid to find how much surface the tile covers and the total length of its boundary. Give the area in square units and perimeter in units.',
     'The diagram is a plan of a room with a rectangular recess at one corner. The grid intervals are one unit. Work out the floor area and the distance around the room.',
     'Find the area of the polygon shown by dividing it into rectangles. Then calculate the perimeter by following its six sides. Use square units for area and units for perimeter.',
     'A rectangular sheet has a rectangular corner cut away. The remaining piece is drawn on the coordinate grid. Calculate the area of the piece and the length of its outer boundary.',
     'An architect uses this grid to sketch an L-shaped courtyard. Each grid interval is one unit long. What are the courtyard’s area and perimeter?',
     'A mosaic occupies the region inside the six-sided outline. Count or calculate the square units it covers, and find the number of units around its boundary.',
     'Imagine completing the outline to form a rectangle. Use the dimensions of that rectangle and the missing corner to find the region’s area. Calculate its actual perimeter too.',
     'A playground has an L-shaped layout. Its outline follows the grid lines. Use the coordinates of the corners to calculate the area in square units and the perimeter in units.',
     'A designer needs to know how much material fills the marked region and how much edging surrounds it. Calculate the area and perimeter using the grid intervals as units.',
     'A six-sided polygon is plotted on the coordinate grid. All its sides are horizontal or vertical. Determine the area inside the polygon and the length of its entire boundary.',
     'The floor of a model building is represented by the outlined region. Each small grid square covers one square unit. Find the area and perimeter of the region.',
     'Read the horizontal and vertical lengths from the grid. Use them to calculate the area of the L-shaped region and the total length of its sides.',
     'A rectangular display board has a rectangular notch cut from one corner. The outline of the board is shown. How many square units of board remain, and how many units of edging are needed?',
     'The marked shape can be split into two non-overlapping rectangles. Calculate its total area in square units and its perimeter in units.'
   ],wording=rand(0,stems.length-1);
   challenge=task(stems[wording],'Area = '+area+' square units; perimeter = '+perimeter+' units',{wording,regionParts:parts,regionPartition:[p(0,h-nh),p(w-nw,h-nh)],regionDimensions:{w,h,nw,nh},hiddenPointLabels:[0,1,2,3,4,5],pointLabelOverrides:{0:'A',1:'B',2:'C',3:'D',4:'E',5:'F'},solutionExplanation:'The enclosing rectangle measures '+w+' by '+h+'. Its missing corner measures '+nw+' by '+nh+'. Area = '+w+' × '+h+' − '+nw+' × '+nh+' = '+area+' square units. The six boundary lengths are '+[w,h-nh,nw,nh,w-nw,h].join(', ')+' units; their sum is '+perimeter+' units. The dashed line shows one possible way to split the shape.'});
 }else if(type==='coordinate-infer-mirror'){
   const axis=rng()<.5?'x':'y',k=rand(four?-4:4,four?4:6),sense=rng()<.5?-1:1,d=rand(1,2),len=rand(2,4),t0=rand(min+1,max-len-1),p=(a,b)=>axis==='x'?{x:k+sense*a,y:b}:{x:b,y:k+sense*a},original=[p(d,t0),p(3,t0),p(d,t0+len)],image=original.map(q=>axis==='x'?{x:2*k-q.x,y:q.y}:{x:q.x,y:2*k-q.y});
   points=[...original,...image];const answer=axis+' = '+k,other=axis==='x'?'y':'x',choices=[answer,other+' = '+k,axis+' = '+(k+1),axis+' = '+(k-1)];for(let i=choices.length-1;i>0;i--){const j=rand(0,i);[choices[i],choices[j]]=[choices[j],choices[i]]}
   const stems=[
     'Triangle ABC has been reflected to give A′B′C′. Which equation describes the mirror line?',
     'The two triangles are mirror images of one another. A corresponds to A′, B to B′ and C to C′. Choose the equation of the line of reflection.',
     'A pupil reflected triangle ABC in a grid line but forgot to mark that line. Use the corresponding image vertices to identify its equation.',
     'Imagine folding the coordinate grid so that A meets A′, B meets B′ and C meets C′. Which grid line is the fold?',
     'Find the mirror line that maps the triangle ABC onto its image A′B′C′. Give its equation by selecting the correct option.',
     'The diagram shows a triangular pattern and its reflection. Which horizontal or vertical line lies halfway between every pair of corresponding corners?',
     'A designer mirrors a triangular motif on a coordinate grid. The original and image are shown. Identify the equation of the mirror line.',
     'Two copies of a triangle are related by reflection, with corresponding letters marked. Work backwards from the coordinates to find the line used.',
     'Which straight line is the perpendicular bisector of AA′, BB′ and CC′? Choose its equation.',
     'A mapmaker draws a triangle and its mirror image. The primed letters show the image positions. Determine the equation of the reflection line.',
     'The distances from A and A′ to the mirror line are equal. The same is true of B and B′ and C and C′. Which equation fits all three pairs?',
     'A reflection has moved each vertex of ABC to the matching primed vertex. Find the line of symmetry of this pair of triangles.',
     'The mirror itself is missing from the diagram. Use the two triangles to recover the equation of the horizontal or vertical mirror line.',
     'Look at the coordinates of any original vertex and its matching image. Find their midpoint, then identify the mirror line shared by the three midpoints.',
     'A triangular tile has been copied by reflection across an unknown grid line. Select the equation that maps A, B and C onto A′, B′ and C′.',
     'A′B′C′ is the reflected image of ABC. Which line could be placed on the grid so that the two triangles match when folded along it?'
   ],wording=rand(0,stems.length-1),a=original[0][axis],b=image[0][axis];
   challenge=task(stems[wording],answer,{wording,mirrorChoices:choices,mirrorLine:{axis,k,min,max},hiddenPointLabels:[0,1,2,3,4,5],pointLabelOverrides:{0:'A',1:'B',2:'C',3:'A′',4:'B′',5:'C′'},solutionExplanation:'The '+(axis==='x'?'horizontal':'vertical')+' coordinate changes while the other stays the same. The midpoint of the corresponding '+axis+'-coordinates of A and A′ is ('+a+' + '+b+') ÷ 2 = '+k+'. All three corresponding pairs have the same midpoint '+axis+'-coordinate. The mirror line is '+answer+'.'});
 }else if(type==='coordinate-square-centre'){
   const offsets=[[1,2],[1,3],[2,3],[2,1],[3,1],[3,2]],u=offsets[rand(0,offsets.length-1)].map(v=>v*(rng()<.5?-1:1)),radius=Math.max(...u.map(Math.abs)),o={x:rand(min+radius+1,max-radius-1),y:rand(min+radius+1,max-radius-1)},vertex=(x,y)=>({x:o.x+x,y:o.y+y}),vertices=[vertex(...u),vertex(-u[1],u[0]),vertex(-u[0],-u[1]),vertex(u[1],-u[0])],solutionPoints=vertices.slice(1);
   points=[o,vertices[0]];
   const stems=[
     'O is the centre of a square and A is one vertex. Find the coordinates of the other three vertices, in any order.',
     'Only the centre O and one corner A of a square are marked. Work out the three missing corner positions. Enter the coordinate pairs in any order.',
     'A designer places a square around centre O. One corner is fixed at A. Give the coordinates of all the other corners in any order.',
     'Imagine turning A through a quarter-turn about O three times. These turns produce the remaining vertices of a square. List their coordinates in any order.',
     'A square-shaped tile is centred on O, with A at one corner. Where are its three unmarked corners? Enter the coordinates in any order.',
     'Recover a square from the two marked points. O is its centre and A is a vertex. Give the other three vertices in any order.',
     'A pupil has plotted the centre O and a corner A of a tilted square. Complete the coordinate list by finding all three missing corners, in any order.',
     'A square has rotational symmetry of order four about O. If A is one corner, which three other coordinate pairs are corners? Give them in any order.',
     'The diagonals of a square meet at O. One endpoint of a diagonal is A. Determine the three remaining vertices in any order.',
     'A square courtyard is drawn on a plan. Its centre is O and a corner lies at A. Locate the remaining corners and enter their coordinates in any order.',
     'Use the grid to make a square with O at its centre and A on its boundary as a vertex. State the other three vertices, in any order.',
     'The four corners of a square are equally far from its centre O. A is one of those corners. Find the coordinates of the others in any order.',
     'A square has been erased except for its centre O and one vertex A. Reconstruct it by listing the three other corner coordinates in any order.',
     'A is a vertex of a square with centre O. Rotate the displacement from O to A by 90°, 180° and 270°. Enter the resulting three coordinates in any order.',
     'On this grid, O is the midpoint of both diagonals of a square, and A is one of its vertices. Which points complete the square? List all three in any order.',
     'A pattern uses a square centred on O. Its first corner is A. Find every remaining corner position, giving the three coordinates in any order.'
   ],wording=rand(0,stems.length-1);
   challenge=task(stems[wording],solutionPoints.map(coord).join('; '),{wording,solutionPoints,hiddenPointLabels:[0,1],pointLabelOverrides:{0:'O',1:'A'},solutionExplanation:'The displacement from O to A is ('+u.join(', ')+'). Rotate this vector about O by successive quarter-turns: ('+[-u[1],u[0]].join(', ')+'), ('+[-u[0],-u[1]].join(', ')+'), ('+[u[1],-u[0]].join(', ')+'). Add each displacement to O. The three remaining vertices are '+solutionPoints.map(coord).join('; ')+'.'});
 }else if(type==='coordinate-reflected-triangle-area'){
   const axis=rng()<.5?'x':'y',sx=rng()<.5?-1:1,sy=rng()<.5?-1:1,b=rand(2,5),h=rand(2,5),shift=rand(1,b-1),x=rand(1,9-b),y=rand(1,9-h),p=(u,v)=>({x:sx*u,y:sy*v});
   points=[p(x,y),p(x+b,y),p(x+shift,y+h)];
   const solutionPoints=points.map(q=>axis==='x'?{x:q.x,y:-q.y}:{x:-q.x,y:q.y}),area=b*h/2,mirror=axis+'-axis';
   const stems=[
     'Triangle ABC is reflected in the '+mirror+'. Find the three image vertices in any order and the area of the image in square units.',
     'A mirror image of the plotted triangle is made across the '+mirror+'. List its corner coordinates in any order, then calculate its area in square units.',
     'Reflect the whole triangle across the '+mirror+'. What are the coordinates of its new vertices, in any order, and its area in square units?',
     'A designer mirrors a triangular motif in the '+mirror+'. Give the three new corner positions in any order and the area of the reflected motif in square units.',
     'The triangle is copied to the other side of the '+mirror+' by reflection. Record the image coordinates in any order and work out the area in square units.',
     'Imagine folding the grid along the '+mirror+'. Where do the three vertices land? Enter their coordinates in any order and give the resulting area in square units.',
     'A pupil reflects triangle ABC in the '+mirror+'. Complete the pupil’s answer with the three reflected vertices in any order and the area in square units.',
     'Use equal perpendicular distances from the '+mirror+' to locate the reflected vertices. List them in any order and calculate the reflected triangle’s area in square units.',
     'A triangular sign on a coordinate plan is reflected in the '+mirror+'. Find the image corner positions in any order and the area enclosed by them in square units.',
     'The '+mirror+' is a line of reflection for this task. Produce the image of the triangle, enter its three corner coordinates in any order and state its area in square units.',
     'Each marked vertex must move to the opposite side of the '+mirror+' at the same perpendicular distance. Find the three image coordinates in any order and the image area in square units.',
     'A grid drawing contains a triangle on one side of the '+mirror+'. Construct its mirror image and report the vertices in any order and its area in square units.',
     'Calculate the area of the original triangle and use the properties of reflection to find the area of its image in square units. Also give the three image coordinates in any order after reflection in the '+mirror+'.',
     'A triangular tile is reflected across the '+mirror+' without changing its size. State the three new coordinate pairs in any order and the area in square units.',
     'Find the triangle obtained when ABC is reflected in the '+mirror+'. Give all three new vertices in any order, followed by the area in square units.',
     'A reflection changes position but preserves area. Reflect ABC in the '+mirror+', list the image vertices in any order and calculate the preserved area in square units.'
   ],wording=rand(0,stems.length-1);
   challenge=task(stems[wording],solutionPoints.map(coord).join('; ')+'; area = '+area+' square units',{wording,solutionPoints,solutionArea:area,reflectionAxis:axis,hiddenPointLabels:[0,1,2],pointLabelOverrides:{0:'A',1:'B',2:'C'},solutionExplanation:'Reflecting in the '+mirror+' reverses the sign of the '+(axis==='x'?'y':'x')+'-coordinate and preserves the other. The image vertices are '+solutionPoints.map(coord).join('; ')+'. Base = '+b+', perpendicular height = '+h+', so area = '+b+' × '+h+' ÷ 2 = '+area+' square units. Reflection preserves area.'});
 }else if(type==='coordinate-tilted-square'){
   const vectors=[];
   for(const dx of [-3,-2,-1,1,2,3])for(const dy of [-3,-2,-1,1,2,3])for(const sense of [-1,1]){
     if(Math.abs(dx)===Math.abs(dy))continue;
     const u=[dx,dy],v=[-sense*dy,sense*dx],relative=[[0,0],u,[u[0]+v[0],u[1]+v[1]],v],xs=relative.map(p=>p[0]),ys=relative.map(p=>p[1]);
     if(Math.max(...xs)-Math.min(...xs)<=max-min-2&&Math.max(...ys)-Math.min(...ys)<=max-min-2)vectors.push({relative,xs,ys});
   }
   const {relative,xs,ys}=vectors[rand(0,vectors.length-1)],x=rand(min+1-Math.min(...xs),max-1-Math.max(...xs)),y=rand(min+1-Math.min(...ys),max-1-Math.max(...ys)),corners=relative.map(p=>({x:x+p[0],y:y+p[1]}));
   points=corners.slice(0,3);target=corners[3];
   const stems=[
     'A, B and C are consecutive vertices of square ABCD. The sides are slanted on the grid. Find the coordinates of the missing vertex D.',
     'A square has been partly drawn on this coordinate grid. A, B and C appear in order around its boundary. Where must D be plotted to finish the square?',
     'Three neighbouring corners of square ABCD are marked. Complete the square by working out the coordinates of D.',
     'The two segments AB and BC are adjacent sides of a square. What are the coordinates of the fourth corner D?',
     'A designer marks three consecutive corners of a tilted square on a plan. Determine the position of D, the remaining corner.',
     'A square-shaped tile has been turned so that none of its edges follows a grid line. Its first three corners are A, B and C. Find the coordinate pair for D.',
     'Imagine tracing the boundary of square ABCD, beginning at A and passing through B and C. Which grid point is the final corner D?',
     'A pupil has plotted A, B and C correctly as consecutive corners of a square but has left D blank. Calculate the missing coordinates.',
     'The diagram shows two sides of square ABCD meeting at B. Extend the drawing to make the complete square. State the coordinates of D.',
     'A mapmaker draws the outline of a square courtyard. The corners A, B and C are already positioned in boundary order. Work out the position of D.',
     'Use the fact that opposite sides of a square are equal and parallel. A, B and C are consecutive corners. Find the coordinates of D.',
     'Starting at A, move along AB and then BC. These are the first two sides of a square. Where will the next side end, at D?',
     'Square ABCD is not aligned with the horizontal and vertical axes. Its corners A, B and C are shown in sequence. Identify the missing corner D.',
     'A pattern on squared paper contains a tilted square. Only three successive corners have been marked: A, B and C. Give the coordinates of its fourth corner D.',
     'An unfinished square on the coordinate grid has adjacent sides AB and BC. Locate D so that the four corners form the complete square ABCD.',
     'The movement from B to C must be repeated from A to D to form square ABCD. Use the plotted points to calculate D.'
   ],wording=rand(0,stems.length-1);
   challenge=task(stems[wording],coord(target),{wording,solutionPoint:target,hiddenPointLabels:[0,1,2],pointLabelOverrides:{0:'A',1:'B',2:'C'},solutionExplanation:'Opposite sides are parallel and equal. From B to C the displacement is ('+(points[2].x-points[1].x)+', '+(points[2].y-points[1].y)+'). Apply the same displacement to A to find D = '+coord(target)+'.'});
 }else if(type==='coordinate-rectangle-corner'){
   const x=rand(min+1,max-1),y=rand(min+1,max-1),otherX=[],otherY=[];
   for(let v=min;v<=max;v++){if(Math.abs(v-x)>=2&&Math.abs(v-x)<=6)otherX.push(v);if(Math.abs(v-y)>=2&&Math.abs(v-y)<=6)otherY.push(v)}
   const X=otherX[rand(0,otherX.length-1)],Y=otherY[rand(0,otherY.length-1)],horizontal=rng()<.5;
   points=horizontal?[{x,y},{x:X,y},{x:X,y:Y}]:[{x,y},{x,y:Y},{x:X,y:Y}];target=horizontal?{x,y:Y}:{x:X,y};
   challenge=task('A, B and C are consecutive corners of rectangle ABCD. Its sides are parallel to the axes. What are the coordinates of D?',coord(target),{solutionPoint:target,hiddenPointLabels:[0,1,2],pointLabelOverrides:{0:'A',1:'B',2:'C'}});
 }else if(type==='identify-quadrant'){
   point={x:signed(),y:signed()};points=[point];
   challenge=task('Which quadrant contains point A?',point.x>0?(point.y>0?'Quadrant I':'Quadrant IV'):(point.y>0?'Quadrant II':'Quadrant III'),{hiddenPointLabels:[0],pointLabelOverrides:{0:'A'}});
 }else if(type==='reflect-axis'){
   point={x:signed(),y:signed()};points=[point];const axis=rng()<.5?'x':'y';
   target=axis==='x'?{x:point.x,y:-point.y}:{x:-point.x,y:point.y};
   challenge=task('Point A is at '+coord(point)+'. Reflect it in the '+axis+'-axis. What are the new coordinates?',coord(target),{solutionPoint:target,reflectionAxis:axis});
 }else{
   const offsets=type==='inverse-translation'?[-3,-2,-1,0,1,2,3]:[-3,-2,-1,1,2,3],moves=[];
   for(const dx of offsets)for(const dy of offsets)if((dx||dy)&&point.x+dx>=min&&point.x+dx<=max&&point.y+dy>=min&&point.y+dy<=max)moves.push([dx,dy]);
   const [dx,dy]=moves[rand(0,moves.length-1)];target={x:point.x+dx,y:point.y+dy};
   const move=[dx?Math.abs(dx)+(dx>0?' right':' left'):'',dy?Math.abs(dy)+(dy>0?' up':' down'):''].filter(Boolean).join(' and ');
   if(type==='inverse-translation'){
     points=[target];challenge=task('Point A was translated '+move+' to A′ at '+coord(target)+'. What were the original coordinates of A?',coord(point),{solutionPoint:point,translation:{dx,dy},hiddenPointLabels:[0],pointLabelOverrides:{0:'A′ '+coord(target)}});
   }else challenge=task('Point A is at '+coord(point)+'. Translate it '+move+'. What are the new coordinates?',coord(target),{solutionPoint:target,translation:{dx,dy}});
 }
 challenge.generationSettings={...cfg};
 return {type,settings:cfg,diagram:{points,fourQuadrants:four,selected:-1},challenge};
}
function coSolution(c){
 if(c?.solutionPoint)return c.solutionPoint;
 const match=String(c?.targetCoordinate||c?.answer||'').match(/\((-?\d+),\s*(-?\d+)\)/);
 return match?{x:+match[1],y:+match[2]}:null;
}
// Shared given and solution edges keep online and worksheet graphics identical.
function coReasoningEdges(c,points,reveal=false){
 const edges=[],t=c?.solutionPoint;
 if(c?.type==='coordinate-composite-region'&&points.length===6){points.forEach((a,i)=>edges.push({a,b:points[(i+1)%6],tag:'region-boundary'}));if(reveal&&c.regionPartition?.length===2)edges.push({a:c.regionPartition[0],b:c.regionPartition[1],tag:'region-partition',answer:true})}
 if(c?.type==='coordinate-infer-mirror'&&points.length===6){for(let j=0;j<6;j+=3)for(let i=0;i<3;i++)edges.push({a:points[j+i],b:points[j+(i+1)%3],tag:j?'mirror-image-side':'polygon-side'});if(reveal&&c.mirrorLine){const {axis,k,min,max}=c.mirrorLine,p=v=>axis==='x'?{x:k,y:v}:{x:v,y:k};edges.push({a:p(min),b:p(max),tag:'mirror-line',answer:true})}}
 if(c?.type==='coordinate-square-centre'&&reveal&&points.length===2&&c.solutionPoints?.length===3){const all=[points[1],...c.solutionPoints];all.forEach((a,i)=>edges.push({a,b:all[(i+1)%4],tag:'set-completion',answer:true}))}
 if(['coordinate-reflected-triangle-area','coordinate-reflected-quadrilateral','coordinate-rotate-translate'].includes(c?.type)&&points.length>=3){points.forEach((a,i)=>edges.push({a,b:points[(i+1)%points.length],tag:'polygon-side'}));if(reveal&&c.solutionPoints?.length===points.length)c.solutionPoints.forEach((a,i)=>edges.push({a,b:c.solutionPoints[(i+1)%c.solutionPoints.length],tag:'set-completion',answer:true}))}
 if(c?.givenMirrorLine){const {axis,k,min,max}=c.givenMirrorLine,p=v=>axis==='x'?{x:k,y:v}:{x:v,y:k};edges.push({a:p(min),b:p(max),tag:'given-mirror',answer:false})}
 if(c?.type==='coordinate-midpoint'&&points.length===2)edges.push({a:points[0],b:points[1],tag:'midpoint-segment'});
 if(c?.type==='coordinate-missing-endpoint'&&points.length===2){edges.push({a:points[0],b:points[1],tag:'endpoint-segment'});if(reveal&&t)edges.push({a:points[1],b:t,tag:'endpoint-completion',answer:true})}
 if(['coordinate-rectangle-corner','coordinate-tilted-square'].includes(c?.type)&&points.length===3){edges.push({a:points[0],b:points[1],tag:'rectangle-side'},{a:points[1],b:points[2],tag:'rectangle-side'});if(reveal&&t)edges.push({a:points[2],b:t,tag:'rectangle-completion',answer:true},{a:t,b:points[0],tag:'rectangle-completion',answer:true})}
 return edges;
}
const coReasoningName=c=>({'coordinate-midpoint':'M','coordinate-missing-endpoint':'B','coordinate-rectangle-corner':'D','coordinate-tilted-square':'D'}[c?.type]||null);
function coPaper(data,teacher=false){
 const d=data.diagram,c=data.challenge,four=!!d.fourQuadrants,min=four?-10:0,max=10,task=!!c,plot=c?.type==='plot-coordinate',transform=['reflect-axis','translate-point','inverse-translation'].includes(c?.type),reasoningName=coReasoningName(c),solution=coSolution(c);
 const W=740,H=740,pad=58,size=W-2*pad,step=size/(max-min);
 const pos=p=>({x:pad+(p.x-min)*step,y:pad+(max-p.y)*step}),raw=p=>'('+p.x+', '+p.y+')';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [k,v] of Object.entries({xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':teacher?'Completed coordinate grid':'Coordinate grid'}))svg.setAttribute(k,String(v));
 function add(name,attrs={},value){const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);svg.appendChild(n);return n}
 function text(x,y,value,extra={}){return add('text',{x,y,'font-family':'Arial,sans-serif','font-size':18,fill:'#334a52',...extra},value)}
 add('rect',{width:W,height:H,fill:'#fff'});
 for(let v=min;v<=max;v++){
   const x=pos({x:v,y:0}).x,y=pos({x:0,y:v}).y;
   add('line',{x1:x,y1:pad,x2:x,y2:H-pad,stroke:'#c6d2d5','stroke-width':1.2});
   add('line',{x1:pad,y1:y,x2:W-pad,y2:y,stroke:'#c6d2d5','stroke-width':1.2});
   if(v%(four?2:1)===0){text(x,H-pad+26,v,{'text-anchor':'middle'});text(pad-12,y+6,v,{'text-anchor':'end'})}
 }
 const zero=pos({x:0,y:0});
 add('line',{x1:zero.x,y1:pad-10,x2:zero.x,y2:H-pad,stroke:'#334a52','stroke-width':2.6});
 add('line',{x1:pad,y1:zero.y,x2:W-pad+10,y2:zero.y,stroke:'#334a52','stroke-width':2.6});
 add('path',{d:'M'+(zero.x-5)+' '+(pad-3)+' L'+zero.x+' '+(pad-12)+' L'+(zero.x+5)+' '+(pad-3),stroke:'#334a52',fill:'none','stroke-width':2});
 add('path',{d:'M'+(W-pad+3)+' '+(zero.y-5)+' L'+(W-pad+12)+' '+zero.y+' L'+(W-pad+3)+' '+(zero.y+5),stroke:'#334a52',fill:'none','stroke-width':2});
 text(W-pad+26,zero.y+5,'x',{'font-weight':700});text(zero.x,pad-23,'y',{'font-weight':700,'text-anchor':'middle'});
 let points=plot?(teacher&&solution?[solution]:[]):(d.points||[]).filter(p=>p.x>=min&&p.x<=max&&p.y>=min&&p.y<=max);
 for(const edge of coReasoningEdges(c,points,teacher)){const a=pos(edge.a),b=pos(edge.b);add('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:edge.answer?'#b76926':'#52676b','stroke-width':2.6,...(edge.answer?{'stroke-dasharray':'6 5'}:{}),['data-co-'+edge.tag]:'1'})}
 const setStart=points.length;if(teacher&&c?.solutionPoints)points=[...points,...c.solutionPoints];
 if(reasoningName&&teacher&&solution)points=[...points,solution];
 if(teacher&&transform&&solution&&points.length){
   const a=pos(points[0]),b=pos(solution);
   if(c.type==='reflect-axis')add('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:'#637d83','stroke-width':2,'stroke-dasharray':'6 5'});
   else add('path',{d:'M'+a.x+' '+a.y+' H'+b.x+' V'+b.y,stroke:'#637d83',fill:'none','stroke-width':2,'stroke-dasharray':'6 5'});
   points=[...points,solution];
 }
 const boxes=[];
 points.forEach((p,i)=>{
   const {x,y}=pos(p),setAnswer=teacher&&c?.solutionPoints&&i>=setStart,answer=setAnswer||teacher&&(plot||(transform||reasoningName)&&i===points.length-1),hidden=!teacher&&c?.hiddenPointLabels?.map(Number).includes(i);
   const label=c?.regionParts||c?.mirrorLine?String(c.pointLabelOverrides?.[i]??String.fromCharCode(65+i)):c?.solutionPoints?(setAnswer?raw(p):String(c.pointLabelOverrides?.[i]??String.fromCharCode(65+i))+(teacher?' '+raw(p):'')):answer?(reasoningName?reasoningName+' ':plot||c.type==='inverse-translation'?'A ':'A′ ')+raw(p):reasoningName?String(c.pointLabelOverrides?.[i]??String.fromCharCode(65+i))+(teacher?' '+raw(p):''):c?.type==='inverse-translation'?'A′ '+raw(p):hidden?String(c.pointLabelOverrides?.[i]??String.fromCharCode(65+i)):task?'A '+raw(p):raw(p);
   add('circle',{cx:x,cy:y,r:6,fill:answer?'#b76926':'#147d75',stroke:'#fff','stroke-width':1.5,'data-co-paper-point':i,'data-co-x':p.x,'data-co-y':p.y});
   const w=label.length*10+8,h=22,choices=[[11,-11],[-11,-11],[11,24],[-11,24],[11,-34],[-11,-34]];
   const options=choices.map(([dx,dy])=>{const tx=x+dx,ty=y+dy,left=dx<0?tx-w:tx;return {tx,ty,left,right:left+w,top:ty-h,bottom:ty+4,anchor:dx<0?'end':'start'}});
   const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const fit=b=>b.left>=5&&b.right<=W-5&&b.top>=5&&b.bottom<=H-32&&!boxes.some(o=>overlap(b,o))&&!points.some(q=>{const z=pos(q);return z.x>b.left-6&&z.x<b.right+6&&z.y>b.top-6&&z.y<b.bottom+6});
   const b=options.find(fit)||options.find(o=>o.left>=5&&o.right<=W-5)||options[0];boxes.push(b);
   text(b.tx,b.ty,label,{'text-anchor':b.anchor,'font-size':17,'font-weight':700,stroke:'#fff','stroke-width':4,'paint-order':'stroke'});
 });
 if(!task)return svg;
 const lines=Math.max(data.settings?.responseLines||1,c.solutionPoints?Math.min(4,c.solutionPoints.length+(c.solutionArea===undefined?0:1)):c.category==='reason'?2:1);
 return G.exportTools.composeWorksheetCardSvg(svg,{title:CO_TEMPLATES.find(t=>t.id===c.type)?.title||'Coordinates challenge',prompt:c.prompt+(c.mirrorChoices?' Choose from '+c.mirrorChoices.join('; ')+'.':''),responseMode:plot?'none':lines>1?'lines':'box',responseLabel:'Answer',responseLines:lines,paperStyle:'plain',answer:c.answer,showAnswer:teacher,diagramMaxHeight:650});
}
function coData(model){
 const c=model.challenge?JSON.parse(JSON.stringify(model.challenge)):null;
 if(c?.mode==='custom')throw Error('Use individual export for custom coordinate tasks.');
 const diagram=JSON.parse(JSON.stringify(model.diagram||model));
 if(c){c.revealed=false;delete c.preRevealPoints;delete c.preRevealSelected;if(c.type==='plot-coordinate')diagram.points=[]}
 return {type:c?.type,settings:coSettings({...model,generationSettings:c?.generationSettings||model.generationSettings}),diagram,challenge:c};
}
G.coordinatePaperModel={settings:coSettings,types:coTypes,generate:coGenerate,render:coPaper,solution:coSolution};
if(G.publishing)G.publishing.register('coordinates',{
 label:'Coordinate grid',types:coTypes,title:item=>item.kind==='diagram'?'Coordinate grid illustration':CO_TEMPLATES.find(t=>t.id===item.data.type)?.title||'Coordinates challenge',
 signature:d=>JSON.stringify([d.type,d.challenge.prompt,d.diagram.fourQuadrants,d.diagram.points,d.challenge.pointLabelOverrides]),
 recipe:(model,type)=>({type,settings:coSettings(model)}),
 generate(recipe,rng){const ids=coTypes(recipe.settings).map(t=>t.id);return coGenerate(recipe.type==='all'?ids[Math.floor(rng()*ids.length)]:recipe.type,recipe.settings,rng)},
 capture(model){const d=coData(model);return [G.publishing.record('coordinates',d.challenge?'challenge':'diagram',d,d.challenge?{type:d.type,settings:d.settings}:null)]},
 answerSummary:item=>item.data.challenge.answer,
 answerGraphic:item=>G.exportTools.withAnswerDiagram(()=>coPaper(item.data,true)),
 answerNote:item=>{const c=item.data.challenge;if(c.type==='plot-coordinate')return 'Point A must be on the exact intersection, with x read before y.';if(c.type==='reflect-axis')return 'The image must be the same perpendicular distance from the mirror axis on its opposite side.';if(c.type==='translate-point')return 'Accept equivalent working; the horizontal and vertical moves must give the stated final coordinate.';if(c.type==='identify-quadrant')return 'Accept the matching quadrant number in Roman or Arabic numerals.';if(c.type==='coordinate-midpoint')return 'Find halfway between the two x-values and halfway between the two y-values.';if(c.type==='inverse-translation')return 'Reverse both horizontal and vertical moves to recover the starting point.';if(c.type==='coordinate-missing-endpoint')return 'Continue from M by the same horizontal and vertical displacement as from A to M.';if(c.type==='coordinate-rectangle-corner')return 'The missing corner shares one coordinate with A and the other with C; opposite sides are parallel and equal.';if(c.solutionExplanation)return c.solutionExplanation;return ''},
 render(item,teacher){return coPaper(item.data,teacher)}
});

function coordinateTool(){
  const CK=G.challengeKit,X=G.exportTools;
  let points=[],selected=-1,drag=null,view=null,fourQuadrants=false;
  const undoStack=[],redoStack=[];
  const W=600,pad=42;
  const CHALLENGE_CATEGORIES=[
    {id:'read',label:'Read & plot'},
    {id:'transform',label:'Transform'},
    {id:'reason',label:'Reasoning'}
  ];
  const CHALLENGE_TEMPLATES=CO_TEMPLATES;
  let controlTab='explore',challengeTab='standard',challengeCategory='read',challengeType='read-coordinate',challenge=null,beforeChallenge=null;
  let exportMode='diagram',responseLines=1,exportStatus='',generationSettings={scope:'mixed'};
  const historyLimit=40;let challengeHistory=[],challengeIndex=-1;
  const historyCopy=value=>JSON.parse(JSON.stringify(value));
  const currentEntry=()=>challenge?.mode==='standard'?historyCopy({challenge,diagram:teachingSnapshot(),pupil:CK?.capturePupil?.(challenge),undo:undoStack,redo:redoStack,responseLines}):null;
  function rememberChallenge(){const entry=currentEntry();if(entry&&challengeIndex>=0)challengeHistory[challengeIndex]=entry}
  function historySnapshot(){const entries=challengeHistory.slice(),entry=currentEntry();if(entry&&challengeIndex>=0)entries[challengeIndex]=entry;return {entries:historyCopy(entries),index:challengeIndex}}
  function restoreHistory(saved){const valid=(Array.isArray(saved?.entries)?saved.entries:[]).map((entry,index)=>({entry,index})).filter(({entry:e})=>e?.challenge?.mode==='standard'&&CHALLENGE_TEMPLATES.some(t=>t.id===e.challenge.type)&&e.diagram).slice(-historyLimit);challengeHistory=valid.map(({entry})=>historyCopy(entry));challengeIndex=valid.findIndex(({index})=>index===saved?.index);if(challenge?.mode==='standard'&&challengeIndex>=0){const entry=challengeHistory[challengeIndex];undoStack.push(...(entry.undo||[]).slice(-40));redoStack.push(...(entry.redo||[]).slice(-40))}if(challenge?.mode==='standard'&&challengeIndex<0){challengeHistory.push(currentEntry());if(challengeHistory.length>historyLimit)challengeHistory.shift();challengeIndex=challengeHistory.length-1}rememberChallenge()}
  function visitChallenge(index){if(!Number.isInteger(index)||index<0||index>=challengeHistory.length||index===challengeIndex)return;rememberChallenge();const entry=historyCopy(challengeHistory[index]);challengeIndex=index;restoreTeachingSnapshot(entry.diagram);drag=null;undoStack.push(...(entry.undo||[]).slice(-40));redoStack.push(...(entry.redo||[]).slice(-40));challenge=CK.normalise(entry.challenge);challengeCategory=challenge.category;challengeType=challenge.type;responseLines=entry.responseLines||1;challengeTab='standard';controlTab='challenge';exportMode='challenge';CK.restorePupil(challenge,entry.pupil);renderControls();draw()}


  function copyPoints(value=points){return value.map(p=>({x:p.x,y:p.y}))}
  function remember(snapshot=copyPoints()){
    undoStack.push(copyPoints(snapshot));
    if(undoStack.length>40)undoStack.shift();
    redoStack.length=0;
  }
  function undo(){
    if(challengeFrozen()||!undoStack.length)return;
    redoStack.push(copyPoints());
    points=copyPoints(undoStack.pop());
    selected=-1;
    draw();
  }
  function redo(){
    if(challengeFrozen()||!redoStack.length)return;
    undoStack.push(copyPoints());
    points=copyPoints(redoStack.pop());
    selected=-1;
    draw();
  }
  function config(){
    const four=!!fourQuadrants,min=four?-10:0,max=10;
    return{four,min,max,range:max-min,step:(W-2*pad)/(max-min)};
  }
  function visible(p,c=view||config()){
    return p&&p.x>=c.min&&p.x<=c.max&&p.y>=c.min&&p.y<=c.max;
  }
  function occupied(x,y,except=-1){
    return points.findIndex((p,i)=>i!==except&&p.x===x&&p.y===y);
  }
  function pointPx(p,c=view||config()){
    return{x:pad+(p.x-c.min)*c.step,y:pad+(c.max-p.y)*c.step};
  }
  function nearestCoord(e,svg,c=view||config()){
    const r=svg.getBoundingClientRect();
    const vx=(e.clientX-r.left)/Math.max(1,r.width)*W;
    const vy=(e.clientY-r.top)/Math.max(1,r.height)*W;
    return{
      x:clamp(Math.round(c.min+(vx-pad)/c.step),c.min,c.max),
      y:clamp(Math.round(c.max-(vy-pad)/c.step),c.min,c.max)
    };
  }
  function pointName(index){return String.fromCharCode(65+(index%26))}
  function rawCoordinate(p){return'('+p.x+', '+p.y+')'}
  function hiddenPoint(index){
    return !!(challenge&&!challenge.revealed&&Array.isArray(challenge.hiddenPointLabels)&&challenge.hiddenPointLabels.map(Number).includes(index));
  }
  function pointLabel(index,p){
    if(challenge?.mode==='standard'&&challenge.type==='plot-coordinate')return pointName(index);
    if(coReasoningName(challenge)||challenge?.solutionPoints||challenge?.regionParts||challenge?.mirrorLine)return String(challenge.pointLabelOverrides?.[index]??pointName(index));
    if(challenge?.type==='inverse-translation')return 'A′ '+rawCoordinate(p);
    if(!hiddenPoint(index))return rawCoordinate(p);
    const overrides=challenge&&challenge.pointLabelOverrides&&typeof challenge.pointLabelOverrides==='object'?challenge.pointLabelOverrides:{};
    return overrides[index]!=null?String(overrides[index]):pointName(index);
  }
  function pointAria(index,p){
    const label=pointLabel(index,p);
    return hiddenPoint(index)?'Point '+label+'.':'Point '+label+'.';
  }
  function pointsText(){
    const list=points.map((p,i)=>pointLabel(i,p)).join(' · ')||'none';
    const hidden=points.filter(p=>!visible(p)).length;
    return'Points: '+list+(hidden?' · '+hidden+' outside this grid '+(hidden===1?'is':'are')+' hidden':'');
  }
  function quadrantName(p){
    if(!p)return'';
    if(p.x===0&&p.y===0)return'origin';
    if(p.x===0)return'y-axis';
    if(p.y===0)return'x-axis';
    if(p.x>0&&p.y>0)return'Quadrant I';
    if(p.x<0&&p.y>0)return'Quadrant II';
    if(p.x<0&&p.y<0)return'Quadrant III';
    return'Quadrant IV';
  }
  function teachingSnapshot(){return{points:copyPoints(),selected,fourQuadrants}}
  function restoreTeachingSnapshot(value){
    if(!value)return;
    points=copyPoints(Array.isArray(value.points)?value.points:[]);
    selected=Number.isInteger(value.selected)&&value.selected>=0&&value.selected<points.length?value.selected:-1;
    fourQuadrants=!!value.fourQuadrants;
    undoStack.length=0;redoStack.length=0;
  }
  function challengeFrozen(){return !!(challenge&&challenge.mode==='standard'&&(challenge.freezePoints||challenge.revealed))}
  function toggleCoordinateReveal(){
    if(!challenge)return;
    if(challenge.mode==='standard'&&challenge.type==='plot-coordinate'){
      if(!challenge.revealed){
        const target=String(challenge.targetCoordinate||'').match(/^\((-?\d+),\s*(-?\d+)\)$/);
        if(target){
          challenge.preRevealPoints=copyPoints();
          challenge.preRevealSelected=selected;
          points=[{x:Number(target[1]),y:Number(target[2])}];
          selected=-1;
        }
      }else if(Array.isArray(challenge.preRevealPoints)){
        points=copyPoints(challenge.preRevealPoints);
        selected=Number.isInteger(challenge.preRevealSelected)?challenge.preRevealSelected:-1;
        delete challenge.preRevealPoints;
        delete challenge.preRevealSelected;
      }
    }
    challenge.revealed=!challenge.revealed;renderControls();draw();
  }
  function pointLabelLayout(x,y,minX,minY,maxX){
    const left=x>maxX-72;
    return {x:x+(left?-12:12),y:y<minY+20?y+22:y-12,anchor:left?'end':'start'};
  }
  function resolveCustomAnswerSource(source){
    const m=String(source||'').match(/^point:(\d+):(coords|x|y|quadrant)$/);
    if(!m)return'';
    const index=Number(m[1]),p=points[index];if(!p)return'';
    if(m[2]==='coords')return rawCoordinate(p);
    if(m[2]==='x')return String(p.x);
    if(m[2]==='y')return String(p.y);
    return quadrantName(p);
  }
  function customAnswerSources(){
    const sources=[];
    points.forEach((p,index)=>{
      const name=pointName(index);
      sources.push({id:'point:'+index+':coords',label:name+' coordinate'});
      sources.push({id:'point:'+index+':x',label:name+' x-coordinate'});
      sources.push({id:'point:'+index+':y',label:name+' y-coordinate'});
      if(fourQuadrants)sources.push({id:'point:'+index+':quadrant',label:name+' quadrant / axis'});
    });
    return sources;
  }
  function clearBoundHiding(){
    if(!challenge)return;
    challenge.hiddenPointLabels=[];challenge.pointLabelOverrides={};
  }
  function applyBoundHiding(source){
    clearBoundHiding();if(!challenge)return;
    const m=String(source||'').match(/^point:(\d+):(coords|x|y|quadrant)$/);if(!m)return;
    const index=Number(m[1]),p=points[index];if(!p)return;
    challenge.hiddenPointLabels=[index];
    if(m[2]==='x')challenge.pointLabelOverrides={[index]:'(?, '+p.y+')'};
    else if(m[2]==='y')challenge.pointLabelOverrides={[index]:'('+p.x+', ?)'};
    else challenge.pointLabelOverrides={[index]:pointName(index)};
  }
  function updateChallengeAnswer(){
    if(!challenge||challenge.answerMode!=='bound'||!challenge.answerSource)return;
    challenge.answer=resolveCustomAnswerSource(challenge.answerSource);
    const live=q('#co-custom-live-answer');if(live)live.textContent=challenge.answer||'—';
    if(challenge.revealed){
      const shown=q('.gd-challenge-actions em',q('#gd-stage'));
      if(shown)shown.textContent='Answer: '+challenge.answer;
    }
  }
  function challengeObject(type,prompt,answer,extra={}){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);
    const raw={mode:'standard',type,category:meta?.category||'',title:'',prompt,promptHtml:prompt,answer:String(answer??''),answerMode:'manual',answerSource:'',revealed:false,hiddenPointLabels:[],pointLabelOverrides:{},freezePoints:false,...extra};
    return CK?CK.normalise(raw):raw;
  }
  function workflowTabs(){
    return '<div class="gd-row gd-co-workflow-tabs" role="tablist" aria-label="Coordinates workflow">'+
      '<button class="gd-btn'+(controlTab==='explore'?' gd-btn--primary':'')+'" type="button" data-co-workflow="explore">Explore</button>'+
      '<button class="gd-btn'+(controlTab==='challenge'?' gd-btn--primary':'')+'" type="button" data-co-workflow="challenge">Challenge'+(challenge?' •':'')+'</button>'+
      '<button class="gd-btn'+(controlTab==='export'?' gd-btn--primary':'')+'" type="button" data-co-workflow="export">Export / reuse</button></div>';
  }
  function exploreControlsHtml(){
    return field('Grid','<label class="gd-row"><input id="co-four" type="checkbox"'+(fourQuadrants?' checked':'')+'> Four quadrants (−10 to 10)</label>')+
      '<div class="gd-row">'+btn('Undo','co-undo')+btn('Redo','co-redo')+btn('Clear points','co-clear')+'</div>'+
      '<p class="gd-help">Tap an intersection to plot a point, then drag the point to move it. Switching grid mode does not delete your work; points outside the current grid are kept and reappear when they fit again.</p>';
  }
  function challengeControlsHtml(){
    if(!CK)return '<p class="gd-help">Challenge tools are unavailable.</p>';
    const tabs=CK.tabsHtml?CK.tabsHtml('co',challengeTab):'';
    if(challengeTab==='custom'){
      const custom=challenge&&challenge.mode==='custom'?challenge:CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual'});
      return tabs+CK.editorHtml(custom,'co',{answerSources:customAnswerSources(),generatedAnswerLabel:'Keep the generated answer'})+
        '<div class="gd-row">'+(challenge&&challenge.answer?'<button class="gd-btn" id="co-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
        (challenge?'<button class="gd-btn" id="co-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
        '<div class="gd-row">'+btn('Undo','co-undo')+btn('Redo','co-redo')+'</div>'+
        '<p class="gd-help">Custom challenges stay attached to the live coordinate grid. Build the diagram first, then bind the answer to a point coordinate or one component of it if useful.</p>';
    }
    const allowed=coTypes(generationSettings).map(t=>t.id),picker=CK.pickerHtml(CHALLENGE_TEMPLATES.filter(t=>allowed.includes(t.id)),CHALLENGE_CATEGORIES,challengeCategory,challengeType,'co');
    const repeat=!!(challenge&&challenge.mode==='standard'&&challenge.type===challengeType);
    return tabs+field('Challenge grid','<select id="co-scope" class="gd-select">'+[['mixed','Mixed / suitable grid'],['first','First quadrant only'],['four','Four quadrants']].map(([v,l])=>'<option value="'+v+'"'+(generationSettings.scope===v?' selected':'')+'>'+l+'</option>').join('')+'</select>')+picker+'<div class="gd-row"><button class="gd-btn gd-btn--primary" id="co-generate" type="button">'+(repeat?'Another like this':'Generate challenge')+'</button>'+
      (challenge&&challenge.mode!=='custom'?'<button class="gd-btn" id="co-edit-challenge" type="button">Edit challenge</button>':'')+
      (challenge&&challenge.answer?'<button class="gd-btn" id="co-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
      (challenge?'<button class="gd-btn" id="co-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
      '<div class="gd-row">'+btn('Undo','co-undo')+btn('Redo','co-redo')+'</div>';
  }
  function exportControlsHtml(){
    const canCard=!!challenge;
    if(!canCard&&exportMode==='challenge')exportMode='diagram';
    return '<div class="nl-panel-title"><div><strong>Use it elsewhere</strong><span>Export a clean vector coordinate grid or a pupil-ready challenge card.</span></div></div>'+
      (canCard?'<div class="nl-export-mode co-export-mode" role="tablist" aria-label="Export content">'+
        '<button type="button" class="'+(exportMode==='challenge'?'is-active':'')+'" data-co-export-mode="challenge">Challenge card</button>'+
        '<button type="button" class="'+(exportMode==='diagram'?'is-active':'')+'" data-co-export-mode="diagram">Grid only</button></div>':'')+
      (canCard&&exportMode==='challenge'
        ?'<label class="gd-field"><span>Answer space</span><select class="gd-select" id="co-response-lines">'+
          [1,2,3,4].map(n=>'<option value="'+n+'"'+(responseLines===n?' selected':'')+'>'+n+' line'+(n===1?'':'s')+'</option>').join('')+
          '</select></label><p class="gd-help">The pupil card contains the question, coordinate grid and blank answer space. Hidden coordinates stay hidden even after Reveal answer.</p>'
        :'<p class="gd-help">Grid-only export contains the current axes, plotted points, labels and visible readout without editing controls.</p>')+
      '<div class="nl-export-grid co-export-grid">'+
        '<button class="gd-btn gd-btn--primary" id="co-copy-image" type="button">Copy '+(canCard&&exportMode==='challenge'?'challenge':'image')+'</button>'+
        '<button class="gd-btn" id="co-png" type="button">PNG</button>'+
        '<button class="gd-btn" id="co-svg-download" type="button">SVG</button>'+
        '<button class="gd-btn" id="co-print" type="button">Print / PDF</button>'+
      '</div><p class="gd-help" id="co-export-status" role="status" aria-live="polite">'+exportStatus+'</p>';
  }
  function coSvgEl(name,attrs={},text=''){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if(text!==''&&text!=null)el.textContent=String(text);
    return el;
  }
  function exportPointHidden(index,pupil=false){
    if(!challenge)return false;
    if(!pupil)return hiddenPoint(index);
    return Array.isArray(challenge.hiddenPointLabels)&&challenge.hiddenPointLabels.map(Number).includes(index);
  }
  function exportPointLabel(index,p,pupil=false){
    if(!exportPointHidden(index,pupil))return rawCoordinate(p);
    const overrides=challenge&&challenge.pointLabelOverrides&&typeof challenge.pointLabelOverrides==='object'?challenge.pointLabelOverrides:{};
    return overrides[index]!=null?String(overrides[index]):pointName(index);
  }
  function exportPointSet(pupil=false){
    if(pupil&&challenge?.mode==='standard'&&challenge.type==='plot-coordinate')return [];
    return points;
  }
  function coordinateExportSvg({pupil=false}={}){
    const c=config(),width=800,height=830,gridX=92,gridY=70,gridSize=620,gridStep=gridSize/c.range,labelEvery=c.four?2:1;
    const exportPts=exportPointSet(pupil);
    const svg=coSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Coordinate grid','data-co-export':'grid'});
    svg.appendChild(coSvgEl('rect',{x:0,y:0,width,height,fill:'#ffffff'}));
    svg.appendChild(coSvgEl('rect',{x:48,y:34,width:704,height:720,rx:18,fill:'#fbfcfc',stroke:'#c5d3d6','stroke-width':2,'data-co-export-board':'1'}));
    for(let v=c.min;v<=c.max;v++){
      const x=gridX+(v-c.min)*gridStep,y=gridY+(c.max-v)*gridStep;
      svg.appendChild(coSvgEl('line',{x1:x,y1:gridY,x2:x,y2:gridY+gridSize,stroke:'#d9e2e4','stroke-width':1}));
      svg.appendChild(coSvgEl('line',{x1:gridX,y1:y,x2:gridX+gridSize,y2:y,stroke:'#d9e2e4','stroke-width':1}));
      if(v%labelEvery===0){
        svg.appendChild(coSvgEl('text',{x,y:gridY+gridSize+24,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':11,fill:'#65787e'},v));
        svg.appendChild(coSvgEl('text',{x:gridX-14,y:y+4,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':11,fill:'#65787e'},v));
      }
    }
    const zeroX=gridX+(0-c.min)*gridStep,zeroY=gridY+(c.max-0)*gridStep;
    svg.appendChild(coSvgEl('line',{x1:zeroX,y1:gridY,x2:zeroX,y2:gridY+gridSize,stroke:'#526970','stroke-width':2.5}));
    svg.appendChild(coSvgEl('line',{x1:gridX,y1:zeroY,x2:gridX+gridSize,y2:zeroY,stroke:'#526970','stroke-width':2.5}));
    exportPts.forEach((p,index)=>{
      if(!visible(p,c))return;
      const x=gridX+(p.x-c.min)*gridStep,y=gridY+(c.max-p.y)*gridStep,label=exportPointLabel(index,p,pupil);
      svg.appendChild(coSvgEl('circle',{cx:x,cy:y,r:9,fill:'#ffffff',stroke:'#2f6f68','stroke-width':4,'data-co-export-point':index}));
      const layout=pointLabelLayout(x,y,gridX,gridY,gridX+gridSize);
      svg.appendChild(coSvgEl('text',{x:layout.x,y:layout.y,'text-anchor':layout.anchor,'font-family':'Arial,sans-serif','font-size':14,'font-weight':800,fill:'#334a52'},label));
    });
    const labels=exportPts.map((p,index)=>exportPointLabel(index,p,pupil)).join(' · ')||'none';
    const outside=exportPts.filter(p=>!visible(p,c)).length;
    const readout='Points: '+labels+(outside?' · '+outside+' outside this grid '+(outside===1?'is':'are')+' hidden':'');
    svg.appendChild(coSvgEl('text',{x:width/2,y:785,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':16,'font-weight':700,fill:'#425b62'},readout));
    svg.appendChild(coSvgEl('text',{x:width-52,y:height-18,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
    return svg;
  }
  function exportTargetSvg(){
    if(challenge?.mode==='standard'&&challenge.measurement)return mePaper(meData({diagram:snapshot(),challenge,responseLines}));
    if(challenge?.mode==='standard'&&exportMode==='challenge')return coPaper(coData({diagram:teachingSnapshot(),challenge,responseLines,generationSettings}));
    if(!challenge)return coPaper(coData({diagram:teachingSnapshot(),responseLines}));
    if(exportMode!=='challenge'||!challenge||!X?.composeChallengeCardSvg)return coordinateExportSvg({pupil:false});
    const prompt=CK?CK.plainText(challenge.promptHtml||challenge.prompt||''):challenge.prompt||'';
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return X.composeChallengeCardSvg(coordinateExportSvg({pupil:true}),{
      title:challenge.title||meta?.title||'Coordinates challenge',
      prompt:prompt+(challenge.type==='plot-coordinate'?' Mark and label the point on the grid.':''),
      responseLabel:challenge.type==='plot-coordinate'?'Working / answer':challenge.category==='reason'?'Explain your thinking':'Answer',
      responseLines,
      brand:'99 Club Studio'
    });
  }
  function exportName(){
    const meta=challenge&&CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return exportMode==='challenge'&&challenge?(challenge.title||meta?.title||'coordinates-challenge'):(fourQuadrants?'coordinate-grid-four-quadrants':'coordinate-grid');
  }
  function exportMessage(text){exportStatus=text;const el=q('#co-export-status');if(el)el.textContent=text}
  async function exportAction(kind){
    try{
      if(!X)throw new Error('Export tools are not available.');
      const target=exportTargetSvg(),isCard=exportMode==='challenge'&&!!challenge,name=exportName();
      if(kind==='copy'){await X.copyPng(target);exportMessage(isCard?'Challenge copied — paste it into your worksheet, slide or document.':'Coordinate grid copied — paste it into your slide or document.')}
      if(kind==='png'){await X.downloadPng(target,name,2);exportMessage(isCard?'Challenge PNG downloaded.':'Coordinate-grid PNG downloaded.')}
      if(kind==='svg'){X.downloadSvg(target,name);exportMessage(isCard?'Challenge SVG downloaded.':'Coordinate-grid SVG downloaded.')}
      if(kind==='print'){X.printSvg(target,{title:'',landscape:false});exportMessage('Print view opened. Choose “Save as PDF” in the print dialog.')}
    }catch(err){exportMessage(err?.message||'That export did not work.')}
  }
  function controlsHtml(){return workflowTabs()+(controlTab==='challenge'?challengeControlsHtml():controlTab==='export'?exportControlsHtml():exploreControlsHtml())}
  function renderControls(){const panel=q('#gd-controls');if(panel)panel.innerHTML=controlsHtml();bindControls()}
  function enterCustomChallenge(){
    rememberChallenge();if(CK)challenge=CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual',answerSource:''});
    challengeTab='custom';controlTab='challenge';exportMode='challenge';exportStatus='';renderControls();draw();
  }
  function setCustomAnswerSource(source){
    if(!challenge||challenge.mode!=='custom')return;
    if(source==='manual'){
      challenge.answerMode='manual';challenge.answerSource='';clearBoundHiding();
    }else if(source==='generated'){
      challenge.answerMode='bound';challenge.answerSource='';
    }else{
      challenge.answerMode='bound';challenge.answerSource=source;challenge.answer=resolveCustomAnswerSource(source);applyBoundHiding(source);
    }
    challenge.revealed=false;renderControls();draw();
  }
  function clearChallenge(){
    rememberChallenge();if(beforeChallenge){restoreTeachingSnapshot(beforeChallenge);beforeChallenge=null}
    challenge=null;challengeTab='standard';controlTab='challenge';renderControls();draw();
  }
  function setGeneratedPoints(next,four=false){
    points=copyPoints(next);selected=-1;drag=null;fourQuadrants=!!four;undoStack.length=0;redoStack.length=0;
  }
  function nonZeroSigned(){
    const n=1+Math.floor(Math.random()*8);
    return Math.random()<.5?-n:n;
  }
  function generateChallenge(type){
    const template=CHALLENGE_TEMPLATES.find(t=>t.id===type);if(!template)return;
    if(!coTypes(generationSettings).some(t=>t.id===type))return;
    rememberChallenge();if(!beforeChallenge)beforeChallenge=teachingSnapshot();else restoreTeachingSnapshot(beforeChallenge);
    const data=coGenerate(type,generationSettings);
    setGeneratedPoints(data.diagram.points,data.diagram.fourQuadrants);challenge=CK?CK.normalise(data.challenge):data.challenge;
    challengeType=type;challengeCategory=template.category;challengeTab='standard';controlTab='challenge';
    exportMode='challenge';responseLines=template.category==='reason'?2:1;exportStatus='';challengeHistory.push(currentEntry());if(challengeHistory.length>historyLimit)challengeHistory.shift();challengeIndex=challengeHistory.length-1;renderControls();draw();
  }
  function updateGeometry(){
    updateChallengeAnswer();
    qa('[data-co-point]',q('#gd-stage')).forEach(el=>{
      const i=+el.dataset.coPoint,p=points[i];if(!p||!visible(p))return;
      const v=pointPx(p);
      el.setAttribute('cx',v.x);el.setAttribute('cy',v.y);
      el.dataset.coPos=p.x+','+p.y;
      el.classList.toggle('is-selected',i===selected);
      el.setAttribute('aria-label',pointAria(i,p)+(challengeFrozen()?' Fixed for this challenge.':' Drag to move.'));
    });
    qa('[data-co-label]',q('#gd-stage')).forEach(el=>{
      const i=+el.dataset.coLabel,p=points[i];if(!p||!visible(p))return;
      const v=pointPx(p),layout=pointLabelLayout(v.x,v.y,pad,pad,W-pad);
      el.setAttribute('x',layout.x);el.setAttribute('y',layout.y);el.setAttribute('text-anchor',layout.anchor);
      el.textContent=pointLabel(i,p);
    });
    const readout=q('#co-readout');if(readout)readout.textContent=pointsText();
    const context=q('#co-context-text');
    if(context)context.textContent=challengeFrozen()
      ?'The given point'+(points.length===1?' is':'s are')+' fixed for this challenge.'
      :selected>=0&&points[selected]&&visible(points[selected])
        ?'Selected '+pointLabel(selected,points[selected])
        :'Tap the grid to plot a point. Drag an existing point to move it.';
    const del=q('[data-co-delete]');
    if(del)del.hidden=challengeFrozen()||!(selected>=0&&points[selected]&&visible(points[selected]));
    syncControls();
  }
  function movePoint(index,x,y,withHistory=true){
    const c=view||config(),p=points[index];
    if(challengeFrozen()||!p||x<c.min||x>c.max||y<c.min||y>c.max||occupied(x,y,index)>=0)return false;
    if(p.x===x&&p.y===y)return false;
    if(withHistory)remember();
    points[index]={x,y};
    selected=index;
    return true;
  }
  function deletePoint(index){
    if(challengeFrozen()||index<0||index>=points.length)return;
    remember();
    points.splice(index,1);
    selected=-1;
    draw();
  }
  function syncControls(){
    const u=q('#co-undo'),r=q('#co-redo'),clear=q('#co-clear');
    const stageUndo=q('[data-co-undo-stage]',q('#gd-stage')),stageRedo=q('[data-co-redo-stage]',q('#gd-stage'));
    const frozen=challengeFrozen();
    if(u)u.disabled=!undoStack.length||frozen;
    if(r)r.disabled=!redoStack.length||frozen;
    if(stageUndo)stageUndo.disabled=!undoStack.length||frozen;
    if(stageRedo)stageRedo.disabled=!redoStack.length||frozen;
    if(clear)clear.disabled=!points.length||frozen;
  }
  function addOrSelect(x,y){
    if(challengeFrozen())return;
    const existing=occupied(x,y);
    if(existing>=0){selected=existing;draw();return;}
    if(challenge&&challenge.mode==='standard'&&challenge.type==='plot-coordinate'&&points.length){
      remember();points[0]={x,y};selected=0;draw();return;
    }
    remember();
    points.push({x,y});
    selected=points.length-1;
    draw();
  }
  function bindStage(){
    const svg=q('#co-svg');
    svg.onclick=e=>{
      if(e.target.closest&&e.target.closest('[data-co-point]'))return;
      const p=nearestCoord(e,svg);
      addOrSelect(p.x,p.y);
    };
    qa('[data-co-point]',q('#gd-stage')).forEach(point=>{
      point.onpointerdown=e=>{
        if(challengeFrozen()||(e.button!=null&&e.button!==0))return;
        e.stopPropagation();
        const index=+point.dataset.coPoint;
        selected=index;
        drag={index,pointerId:e.pointerId,start:copyPoints(),moved:false};
        try{point.setPointerCapture(e.pointerId)}catch(_){}
        updateGeometry();
      };
      point.onpointermove=e=>{
        if(!drag||drag.pointerId!==e.pointerId||drag.index!==+point.dataset.coPoint)return;
        const target=nearestCoord(e,svg),p=points[drag.index];
        if(!p||(p.x===target.x&&p.y===target.y)||occupied(target.x,target.y,drag.index)>=0)return;
        if(!drag.moved){
          remember(drag.start);
          drag.moved=true;
        }
        points[drag.index]={x:target.x,y:target.y};
        selected=drag.index;
        updateGeometry();
      };
      const finish=e=>{
        if(!drag||drag.pointerId!==e.pointerId||drag.index!==+point.dataset.coPoint)return;
        const moved=drag.moved;
        drag=null;
        if(moved)draw();else{selected=+point.dataset.coPoint;draw();}
      };
      point.onpointerup=finish;
      point.onpointercancel=finish;
      point.onkeydown=e=>{
        if(challengeFrozen())return;
        const index=+point.dataset.coPoint,p=points[index];if(!p)return;
        if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();deletePoint(index);return;}
        let x=p.x,y=p.y;
        if(e.key==='ArrowLeft')x--;else if(e.key==='ArrowRight')x++;
        else if(e.key==='ArrowUp')y++;else if(e.key==='ArrowDown')y--;else return;
        e.preventDefault();
        const c=view||config();
        x=clamp(x,c.min,c.max);y=clamp(y,c.min,c.max);
        if(movePoint(index,x,y,true))draw();
      };
    });
    const stageUndo=q('[data-co-undo-stage]'),stageRedo=q('[data-co-redo-stage]');
    if(stageUndo)stageUndo.onclick=e=>{e.stopPropagation();undo()};
    if(stageRedo)stageRedo.onclick=e=>{e.stopPropagation();redo()};
    const del=q('[data-co-delete]');
    if(del)del.onclick=e=>{e.stopPropagation();deletePoint(selected)};
  }
  function bindChallengeStageActions(){
    const endChallenge=q('[data-challenge-action="end"]',q('#gd-stage'));if(endChallenge)endChallenge.onclick=e=>{e.stopPropagation();clearChallenge()};
    const stage=q('#gd-stage');if(!stage||!challenge)return;
    const reveal=q('[data-board-action="reveal"]',stage);
    if(reveal)reveal.onclick=e=>{e.stopPropagation();toggleCoordinateReveal()};
    const previous=q('[data-challenge-action="previous"]',stage),next=q('[data-challenge-action="next"]',stage);
    if(previous)previous.onclick=e=>{e.stopPropagation();visitChallenge(challengeIndex-1)};
    if(next)next.onclick=e=>{e.stopPropagation();visitChallenge(challengeIndex+1)};
    const another=q('[data-challenge-action="another"]',stage);
    if(another)another.onclick=e=>{e.stopPropagation();if(challenge?.mode==='standard')generateChallenge(coTypes(generationSettings).some(t=>t.id===challenge.type)?challenge.type:challengeType)};
  }
  function bindControls(){
    const controls=q('#gd-controls');if(!controls)return;
    qa('[data-co-workflow]',controls).forEach(button=>button.onclick=()=>{
      const next=button.dataset.coWorkflow;
      controlTab=next==='challenge'?'challenge':next==='export'?'export':'explore';renderControls();
    });
    if(controlTab==='export'){
      qa('[data-co-export-mode]',controls).forEach(button=>button.onclick=()=>{
        exportMode=button.dataset.coExportMode==='challenge'&&challenge?'challenge':'diagram';exportStatus='';renderControls();
      });
      const response=q('#co-response-lines',controls);if(response)response.onchange=()=>{
        responseLines=clamp(Math.round(num(response.value,1)),1,4);renderControls();
      };
      const copyImage=q('#co-copy-image',controls);if(copyImage)copyImage.onclick=()=>exportAction('copy');
      const png=q('#co-png',controls);if(png)png.onclick=()=>exportAction('png');
      const svgDownload=q('#co-svg-download',controls);if(svgDownload)svgDownload.onclick=()=>exportAction('svg');
      const print=q('#co-print',controls);if(print)print.onclick=()=>exportAction('print');
      return;
    }
    const u=q('#co-undo',controls);if(u)u.onclick=undo;
    const r=q('#co-redo',controls);if(r)r.onclick=redo;
    const clear=q('#co-clear',controls);if(clear)clear.onclick=()=>{if(challengeFrozen()||!points.length)return;remember();points=[];selected=-1;draw()};
    if(controlTab==='explore'){
      const four=q('#co-four',controls);if(four){four.disabled=challenge?.mode==='standard';four.onchange=()=>{if(challenge?.mode==='standard')return;fourQuadrants=!!four.checked;selected=-1;draw()}};
      return;
    }
    qa('[data-co-challenge-tab]',controls).forEach(button=>button.onclick=()=>{
      if(button.dataset.coChallengeTab==='custom')enterCustomChallenge();else{challengeTab='standard';renderControls()}
    });
    qa('[data-co-challenge-cat]',controls).forEach(button=>button.onclick=()=>{
      challengeCategory=button.dataset.coChallengeCat;
      const first=CHALLENGE_TEMPLATES.find(t=>t.category===challengeCategory);if(first)challengeType=first.id;
      renderControls();
    });
    qa('[data-co-challenge-type]',controls).forEach(button=>button.onclick=()=>{challengeType=button.dataset.coChallengeType;renderControls()});
    const scope=q('#co-scope',controls);if(scope)scope.onchange=()=>{generationSettings={scope:scope.value};if(!coTypes(generationSettings).some(t=>t.id===challengeType)){challengeType='read-coordinate';challengeCategory='read'}renderControls()};
    const generate=q('#co-generate',controls);if(generate)generate.onclick=()=>generateChallenge(challengeType);
    const edit=q('#co-edit-challenge',controls);if(edit)edit.onclick=enterCustomChallenge;
    const end=q('#co-clear-challenge',controls);if(end)end.onclick=clearChallenge;
    const reveal=q('#co-reveal',controls);if(reveal)reveal.onclick=toggleCoordinateReveal;
    qa('[data-gd-rich-action]',controls).forEach(button=>button.onclick=e=>{
      e.preventDefault();const editor=q('#co-custom-prompt',controls);
      if(editor&&CK&&challenge){
        CK.applyFormat(editor,button.dataset.gdRichAction);
        challenge.promptHtml=CK.sanitiseRichHtml(editor.innerHTML);
        challenge.prompt=CK.plainText(challenge.promptHtml).slice(0,600);
        draw();
      }
    });
    const title=q('#co-custom-title',controls);if(title)title.oninput=()=>{if(!challenge)return;challenge.title=title.value.slice(0,100);draw()};
    const prompt=q('#co-custom-prompt',controls);if(prompt)prompt.oninput=()=>{
      if(!challenge||!CK)return;challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml).slice(0,600);draw();
    };
    const source=q('#co-custom-answer-source',controls);if(source)source.onchange=()=>setCustomAnswerSource(source.value);
    const answer=q('#co-custom-answer',controls);if(answer)answer.oninput=()=>{
      if(!challenge)return;challenge.answer=answer.value.slice(0,400);challenge.answerMode='manual';challenge.answerSource='';
      if(challenge.revealed)draw();
    };
  }
  function draw(){
    updateChallengeAnswer();
    view=config();
    if(selected>=0&&!visible(points[selected]))selected=-1;
    let lines='',labels='';
    for(let v=view.min;v<=view.max;v++){
      const x=pad+(v-view.min)*view.step,y=pad+(view.max-v)*view.step;
      lines+='<line class="gd-gridline" x1="'+x+'" y1="'+pad+'" x2="'+x+'" y2="'+(W-pad)+'"></line>'+
        '<line class="gd-gridline" x1="'+pad+'" y1="'+y+'" x2="'+(W-pad)+'" y2="'+y+'"></line>';
      const labelEvery=view.four?2:1;
      if(v%labelEvery===0){
        labels+='<text x="'+x+'" y="'+(W-pad+22)+'" text-anchor="middle" class="gd-co-axis-label">'+v+'</text>'+
          '<text x="'+(pad-12)+'" y="'+(y+4)+'" text-anchor="end" class="gd-co-axis-label">'+v+'</text>';
      }
    }
    const zeroX=pad+(0-view.min)*view.step,zeroY=pad+(view.max-0)*view.step;
    const plotted=points.map((p,i)=>{
      if(!visible(p))return'';
      const v=pointPx(p),display=pointLabel(i,p),layout=pointLabelLayout(v.x,v.y,pad,pad,W-pad);
      return '<circle class="gd-point gd-co-point'+(i===selected?' is-selected':'')+'" data-co-point="'+i+'" data-co-pos="'+p.x+','+p.y+'" tabindex="0" role="button" aria-label="'+esc(pointAria(i,p)+(challengeFrozen()?' Fixed for this challenge.':' Drag to move.'))+'" cx="'+v.x+'" cy="'+v.y+'" r="9"></circle>'+
        '<text class="gd-co-point-label" data-co-label="'+i+'" x="'+layout.x+'" y="'+layout.y+'" text-anchor="'+layout.anchor+'" pointer-events="none">'+esc(display)+'</text>';
    }).join('');
    let reasoningOverlay='';
    for(const edge of coReasoningEdges(challenge,points,!!challenge?.revealed)){const a=pointPx(edge.a),b=pointPx(edge.b);reasoningOverlay+='<line data-co-'+edge.tag+'="1" x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" stroke="'+(edge.answer?'#b76926':'#52676b')+'" stroke-width="2.6" '+(edge.answer?'stroke-dasharray="6 5" ':'')+'pointer-events="none"/>'}
    if(challenge?.revealed&&(coReasoningName(challenge)||challenge.type==='inverse-translation')&&challenge.solutionPoint){
      const v=pointPx(challenge.solutionPoint),isMidpoint=challenge.type==='coordinate-midpoint',l=pointLabelLayout(v.x,v.y,pad,pad,W-pad);
      // Keep the live answer label short: the full coordinates are in the
      // revealed answer banner. Given points retain their original names.
      if(!isMidpoint&&points.length===1){const a=pointPx(points[0]);reasoningOverlay+='<path data-co-inverse-path="1" d="M'+a.x+' '+a.y+' H'+v.x+' V'+v.y+'" stroke="#637d83" stroke-width="2" stroke-dasharray="6 5" fill="none" pointer-events="none"/>'}
      if(isMidpoint&&points.length===2&&points[0].x===points[1].x){l.x=v.x-12;l.anchor='end'}
      reasoningOverlay+='<g data-co-reasoning-answer="1" pointer-events="none"><circle cx="'+v.x+'" cy="'+v.y+'" r="7" fill="#b76926" stroke="white" stroke-width="2"/><text class="gd-co-point-label" x="'+l.x+'" y="'+l.y+'" text-anchor="'+l.anchor+'">'+(coReasoningName(challenge)||'A')+'</text></g>'
    }
    if(challenge?.revealed&&Array.isArray(challenge.solutionPoints))for(const p of challenge.solutionPoints){const v=pointPx(p),l=pointLabelLayout(v.x,v.y,pad,pad,W-pad);reasoningOverlay+='<g data-co-set-answer="1" pointer-events="none"><circle cx="'+v.x+'" cy="'+v.y+'" r="7" fill="#b76926" stroke="white" stroke-width="2"/><text class="gd-co-point-label" x="'+l.x+'" y="'+l.y+'" text-anchor="'+l.anchor+'">'+esc(rawCoordinate(p))+'</text></g>'}
    const banner=challenge&&CK?CK.bannerHtml(challenge,{label:'Coordinates challenge',pupil:(challenge.regionParts?CK.pupilSpec('ordered-parts',{parts:challenge.regionParts,explain:true}):challenge.mirrorChoices?CK.pupilSpec('choice',{choices:challenge.mirrorChoices,explain:true}):challenge.solutionPoints?CK.pupilSpec('coordinate-set',{points:challenge.solutionPoints,area:challenge.solutionArea,explain:true}):challenge.type==='plot-coordinate'?CK.pupilSpec('model',{check:()=>points.length===1&&rawCoordinate(points[0])===challenge.targetCoordinate}):challenge.type==='identify-quadrant'?CK.pupilSpec('choice',{choices:['Quadrant I','Quadrant II','Quadrant III','Quadrant IV']}):CK.pupilSpec(challenge.type==='missing-coordinate'?'number':'coordinate')),actions:challenge.mode==='standard'?[{action:'previous',label:'Previous',disabled:challengeIndex<=0},{action:'next',label:'Next',disabled:challengeIndex>=challengeHistory.length-1},{action:'another',label:'Another like this'},{action:'end',label:'Back to setup'}]:[{action:'end',label:'End challenge'}]}):'';
    q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-coord gd-coordinate-direct">'+
      '<svg id="co-svg" data-co-min="'+view.min+'" data-co-max="'+view.max+'" viewBox="0 0 '+W+' '+W+'" aria-label="Interactive coordinate grid">'+
        lines+
        '<line class="gd-axis" x1="'+zeroX+'" y1="'+pad+'" x2="'+zeroX+'" y2="'+(W-pad)+'"></line>'+
        '<line class="gd-axis" x1="'+pad+'" y1="'+zeroY+'" x2="'+(W-pad)+'" y2="'+zeroY+'"></line>'+
        '<text x="'+(W-pad+18)+'" y="'+(zeroY+5)+'" class="gd-co-axis-label">x</text><text x="'+zeroX+'" y="'+(pad-17)+'" text-anchor="middle" class="gd-co-axis-label">y</text>'+labels+reasoningOverlay+plotted+
      '</svg>'+
      (challenge?.mode==='standard'&&challengeFrozen()?'':'<div class="gd-co-context"><span id="co-context-text">'+(challengeFrozen()?'The given point'+(points.length===1?' is':'s are')+' fixed for this challenge.':selected>=0&&points[selected]?'Selected '+esc(pointLabel(selected,points[selected])):'Tap the grid to plot a point. Drag an existing point to move it.')+'</span><div class="gd-context-actions">'+
        '<button type="button" class="gd-context-history" data-co-undo-stage'+(!undoStack.length||challengeFrozen()?' disabled':'')+'>Undo</button>'+
        '<button type="button" class="gd-context-history" data-co-redo-stage'+(!redoStack.length||challengeFrozen()?' disabled':'')+'>Redo</button>'+
        '<button type="button" class="gd-context-delete" data-co-delete'+(challengeFrozen()||!(selected>=0&&points[selected])?' hidden':'')+'>Delete point</button>'+
      '</div></div>')+
      (challenge?.mode==='standard'?'':'<div class="gd-readout" id="co-readout">'+esc(pointsText())+'</div>')+
    '</div>';
    bindStage();
    bindChallengeStageActions();
    syncControls();
  }

  setPanels(controlsHtml(),'');
  bindControls();
  draw();
  G.publishingLive=()=>{if(challenge&&challenge.mode!=='custom')return null;return G.publishing.captureLiveDiagram(pupil=>coordinateExportSvg({pupil}),challenge,responseLines)};
  G.lessonState?.register('coordinates',()=>({diagram:teachingSnapshot(),challenge,beforeChallenge,generationSettings:{...generationSettings},pupil:CK?.capturePupil?.(challenge),controlTab,challengeTab,challengeCategory,challengeType,exportMode,responseLines,challengeHistory:historySnapshot()}),saved=>{
    restoreTeachingSnapshot(saved.diagram);generationSettings={scope:coSettings(saved).scope};challenge=saved.challenge?CK.normalise(saved.challenge):null;beforeChallenge=saved.beforeChallenge||null;
    if(Object.prototype.hasOwnProperty.call(saved,'controlTab'))controlTab=saved.controlTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeTab'))challengeTab=saved.challengeTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeCategory'))challengeCategory=saved.challengeCategory;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeType'))challengeType=saved.challengeType;
    if(Object.prototype.hasOwnProperty.call(saved,'exportMode'))exportMode=saved.exportMode;
    if(Object.prototype.hasOwnProperty.call(saved,'responseLines'))responseLines=saved.responseLines;
    CK?.restorePupil?.(challenge,saved.pupil);restoreHistory(saved.challengeHistory);renderControls();draw();
  });

}

  const ME_TEMPLATES=[
    {id:'read-mark',category:'read',title:'Read the ruler',desc:'Read the orange marker to the nearest millimetre.'},
    {id:'place-mark',category:'read',title:'Place the mark',desc:'Move the marker to a requested length.'},
    {id:'measure-line',category:'measure',title:'Measure a line',desc:'Align a ruler and measure a line.'},
    {id:'measure-side',category:'measure',title:'Measure a shape side',desc:'Measure the highlighted side of a shape.'},
    {id:'measure-compare',category:'measure',title:'Compare measured lengths',desc:'Measure two lines and find the difference.'},
    {id:'measure-perimeter',category:'measure',title:'Measure perimeter',desc:'Measure the sides and calculate perimeter.'},
    {id:'distance-between',category:'read',title:'Distance between marks',desc:'Find the distance between two ruler marks.'},
    {id:'cm-to-mm',category:'convert',title:'Centimetres to millimetres',desc:'Convert a decimal centimetre length to millimetres.'},
    {id:'mm-to-cm',category:'convert',title:'Millimetres to centimetres',desc:'Convert millimetres to centimetres.'},
    {id:'cm-to-m',category:'convert',title:'Centimetres to metres',desc:'Convert centimetres to metres.'},
    {id:'unit-misconception',category:'reason',title:'Spot the conversion error',desc:'Explain a plausible ×10 / ×100 unit-conversion error.'}
  ];


const ME_DRAW_TYPES=['measure-line','measure-side','measure-perimeter','measure-compare'];
const ME_DRAW_UNIT=40,ME_DRAW_W=560,ME_DRAW_H=330;
function meDrawTask(type,cfg,rng){
 const step=cfg.precision==='whole'?10:1,rand=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=(a,b)=>rand(Math.ceil(a/step),Math.floor(b/step))*step;
 // 10 cm is the largest line that fits this fixed-size A4 exercise.
 const limit=Math.min(100,cfg.maxCm*10),fmt=n=>String(n/10);
 let points=[],edges=[],target=[],answer,prompt,method;
 function pt(x,y){points.push([x,y]);return points.length-1}
 function edge(i,j,mm){edges.push({i,j,mm});return edges.length-1}
 if(type==='measure-line'){
  const mm=pick(20,limit),a=rand(-25,25)*Math.PI/180,L=mm*4,dx=L*Math.cos(a)/2,dy=L*Math.sin(a)/2;
  edge(pt(280-dx,130-dy),pt(280+dx,130+dy),mm);target=[0];answer=mm;prompt='Measure line AB in centimetres.';method='Align zero with A and read the scale at B.';
 }else if(type==='measure-compare'){
  let a=pick(30,Math.min(90,limit)),b=pick(10,a-step);
  if(rng()<.5)[a,b]=[b,a];
  edge(pt(55,83),pt(55+a*4,83),a);edge(pt(85,208),pt(85+b*4,208),b);target=[0,1];answer=Math.abs(a-b);
  prompt='Measure AB and CD. How much longer is the longer line? Give the difference in centimetres.';method='Measure both lines from zero, then subtract the shorter length from the longer length.';
 }else{
  const w=pick(40,Math.min(100,limit)),h=pick(20,Math.min(50,limit)),a=rand(-8,8)*Math.PI/180;
  const coords=[[-w*2,-h*2],[w*2,-h*2],[w*2,h*2],[-w*2,h*2]];
  coords.forEach(([x,y])=>pt(280+x*Math.cos(a)-y*Math.sin(a),145+x*Math.sin(a)+y*Math.cos(a)));
  edge(0,1,w);edge(1,2,h);edge(2,3,w);edge(3,0,h);
  if(type==='measure-side'){const j=rand(0,3);target=[j];answer=edges[j].mm;prompt='Measure side '+String.fromCharCode(65+edges[j].i,65+edges[j].j)+' in centimetres.';method='Place zero at the start of the highlighted side and read its other endpoint.';}
  else{target=[0,1,2,3];answer=2*(w+h);prompt='Measure the sides of rectangle ABCD. Find its perimeter in centimetres.';method='Add all four side lengths, or double the sum of the length and width.';}
 }
 return {prompt,answer:fmt(answer)+' cm',measurement:{points,edges,target},solutionExplanation:method};
}
function meDrawingSvg(c,{teacher=false,paper=false}={}){
 const N='http://www.w3.org/2000/svg',svg=document.createElementNS(N,'svg');
 const el=(name,attrs={},value,parent=svg)=>{const n=document.createElementNS(N,name);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));if(value!=null)n.textContent=value;parent.appendChild(n);return n};
 const {points,edges,target}=c.measurement;
 Object.entries({xmlns:N,viewBox:paper?'0 0 '+ME_DRAW_W+' '+ME_DRAW_H:'-65 -45 690 420',role:'img','aria-label':'Measure the displayed lines or shape','data-me-measure-diagram':'1'}).forEach(([k,v])=>svg.setAttribute(k,v));
 const text=(x,y,value,size=15)=>el('text',{x,y,'font-size':size,'font-family':'Arial,sans-serif','text-anchor':'middle',fill:'#334a52','paint-order':'stroke',stroke:'#fff','stroke-width':3},value);
 if(edges.length===4)el('polygon',{points:points.map(p=>p.join(',')).join(' '),fill:paper?'none':'#e9f4f0',stroke:'none'});
 edges.forEach((e,k)=>{const a=points[e.i],b=points[e.j];el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:target.includes(k)?'#287c70':'#334a52','stroke-width':3.5,'stroke-linecap':'butt','data-me-measure-edge':k});if(teacher)text((a[0]+b[0])/2+((b[0]-a[0])<1?18:0),(a[1]+b[1])/2-12,e.mm/10+' cm',14)});
 points.forEach((p,i)=>{el('circle',{cx:p[0],cy:p[1],r:3.5,fill:'#334a52','data-me-measure-point':i});const shift=edges.length===4?(i<2?-13:23):-13;text(p[0],p[1]+shift,String.fromCharCode(65+i),15)});
 if(paper&&!teacher){
  el('line',{x1:25,y1:305,x2:225,y2:305,stroke:'#667e80','stroke-width':1.5,'data-me-calibration':'50'});
  for(const x of [25,225])el('line',{x1:x,y1:300,x2:x,y2:310,stroke:'#667e80','stroke-width':1.5});
  text(330,309,'Check: this reference line is 5 cm.',12);
 }
 if(teacher){text(280,286,'Answer: '+c.answer,17)}
 return svg;
}
function mountMeasureDrawing(host,c){
 const svg=meDrawingSvg(c,{teacher:c.revealed});svg.style.cssText='width:100%;max-height:520px;display:block;touch-action:none;margin:auto';
 const bar=document.createElement('div');bar.className='gd-row';bar.style.cssText='justify-content:center;align-items:center;flex-wrap:wrap;gap:8px';
 const clear=document.createElement('button');clear.type='button';clear.className='gd-btn';clear.textContent='Reset ruler';clear.dataset.meResetRuler='1';
 const flip=document.createElement('button');flip.type='button';flip.className='gd-btn';flip.textContent='Flip ruler';flip.dataset.meFlipRuler='1';
 const hint=document.createElement('span');hint.className='gd-help';hint.setAttribute('role','status');const mode=document.createElement('button');mode.type='button';mode.className='gd-btn';mode.textContent='Free ruler';mode.dataset.meFreeRuler='1';mode.setAttribute('aria-pressed','false');
 const utensilsHost=document.createElement('div');utensilsHost.hidden=true;bar.append(clear,flip,mode,hint);host.replaceChildren(bar,utensilsHost,svg);
 const N='http://www.w3.org/2000/svg',layer=document.createElementNS(N,'g');layer.setAttribute('pointer-events','none');layer.dataset.meRulerOverlay='1';svg.append(layer);
 let first=null,second=null,hover=null,side=1,free=false,utensils=null;
 const points=c.measurement.points;
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function node(name,attrs){const e=document.createElementNS(N,name);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));layer.append(e);return e}
 function hit(e){const p=G.instruments.worldPoint(svg,e);if(!p)return null;return G.instruments.nearestPoint(points,p,Math.min(55,25/G.instruments.screenScale(svg)))||p}
 function paint(){
  layer.replaceChildren();svg.querySelectorAll(':scope > [data-ag-utensil-layer],:scope > [data-ag-local-instrument],:scope > [data-me-point-centre]').forEach(n=>n.remove());
  if(free){hint.textContent='Drag and rotate the ruler to measure any visible edge. Read the graduations yourself.';utensils?.paint(svg);for(const [i,p] of points.entries()){const edge=utensils?.nearMeasuringEdge(p);if(edge)G.instruments.centreCue(svg,p,String(i),edge.angle)}return}
  const end=second||hover;
  hint.textContent=first===null?'Tap the point where the ruler should start.':second===null?'Tap the other endpoint to align the ruler.':'Read the graduation at the endpoint, then enter your answer. Tap a new starting point to measure again.';
  if(first&&end&&distance(first,end)>2){
   const a=Math.atan2(first[1]-end[1],end[0]-first[0])*180/Math.PI;
   G.instruments.ruler(layer,{x:first[0],y:first[1],width:ME_DRAW_UNIT*12,length:12,height:44,tickHeight:23,angle:a,side,labelSize:11});
   const n=[Math.sin(a*Math.PI/180),Math.cos(a*Math.PI/180)];
   node('line',{x1:end[0],y1:end[1],x2:end[0]+n[0]*side*25,y2:end[1]+n[1]*side*25,stroke:'#b77b32','stroke-width':2.5});
  }
  const direction=first&&end&&distance(first,end)>2?Math.atan2(first[1]-end[1],end[0]-first[0])*180/Math.PI:null;
  for(const [i,p] of [first,end].entries())if(p){node('circle',{cx:p[0],cy:p[1],r:6,fill:'#fff',stroke:'#287c70','stroke-width':2});G.instruments.centreCue(svg,p,i===0?'start':'end',direction,{parent:layer})}
 }
 if(c.revealed){bar.hidden=true;return}
 // Only visible geometry is passed to alignment: never the answer or target edge.
 const scene={points,lines:c.measurement.edges.map(e=>({a:points[e.i],b:points[e.j],ray:false}))};
 utensils=G.instruments.movable(utensilsHost,()=>svg,paint,{unitsPerCm:ME_DRAW_UNIT,kinds:['ruler'],initialOpen:true,showReadout:false,align:(t,operation,scale)=>G.instruments.align(scene,t,operation,scale)});
 mode.onclick=()=>{free=!free;mode.setAttribute('aria-pressed',String(free));mode.textContent=free?'Guided ruler':'Free ruler';utensilsHost.hidden=!free;flip.hidden=free;first=second=hover=null;utensils.clear();if(free)utensils.add('ruler');else paint()};
 clear.onclick=()=>{first=second=hover=null;if(free){utensils.clear();utensils.add('ruler')}else paint()};flip.onclick=()=>{side*=-1;paint()};
 svg.addEventListener('pointermove',e=>{if(!free&&first&&!second){hover=hit(e);paint()}});
 svg.addEventListener('pointerdown',e=>{if(free||e.button!==0)return;e.preventDefault();const p=hit(e);if(!p)return;if(first===null||second){first=p;second=null;hover=null}else if(distance(first,p)>2){second=p;hover=null}paint()});
 paint();
}

function meSettings(model={}){
 const src=model.generationSettings||model;
 return {precision:src.precision==='whole'?'whole':'tenth',maxCm:[10,20,30].includes(Number(src.maxCm))?Number(src.maxCm):30,responseLines:Math.max(1,Math.min(4,Math.round(Number(model.responseLines)||1)))};
}
function meTypes(){return ME_TEMPLATES.map(t=>({id:t.id,label:t.title}))}
function meGenerate(type,settings={},rng=Math.random){
 const cfg=meSettings(settings),meta=ME_TEMPLATES.find(t=>t.id===type);if(!meta)throw Error('Unknown measurement question.');
 const unit=cfg.precision==='whole'?10:1,limit=cfg.maxCm*10,rand=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=(a,b)=>rand(Math.ceil(a/unit),Math.floor(b/unit))*unit;
 const cmText=n=>String(n/10),metre=n=>String(n/1000);
 let mm=pick(unit,limit-unit),challenge;
 function task(prompt,answer,extra={}){return {mode:'standard',type,category:meta.category,title:'',prompt,promptHtml:prompt,answer:String(answer),answerMode:'manual',answerSource:'',revealed:false,hiddenReadout:true,freezeMarker:true,secondaryCm:null,...extra}}
 if(ME_DRAW_TYPES.includes(type)){const m=meDrawTask(type,cfg,rng);challenge=task(m.prompt,m.answer,{measurement:m.measurement,solutionExplanation:m.solutionExplanation});mm=0;}
 else if(type==='read-mark')challenge=task('What length does the orange marker show? Give your answer in centimetres.',cmText(mm)+' cm');
 else if(type==='place-mark'){
   const target=mm;mm=target<=limit/2?limit:0;
   challenge=task('Move the orange marker to '+cmText(target)+' cm.',cmText(target)+' cm',{freezeMarker:false,targetCm:target/10});
 }else if(type==='distance-between'){
   const first=pick(unit,limit-2*unit);mm=pick(first+unit,limit);
   challenge=task('How far apart are marks A and B? Give your answer in centimetres.',cmText(mm-first)+' cm',{secondaryCm:first/10});
 }else if(type==='cm-to-mm')challenge=task(cmText(mm)+' cm is how many millimetres?',mm+' mm');
 else if(type==='mm-to-cm')challenge=task(mm+' mm is how many centimetres?',cmText(mm)+' cm');
 else if(type==='cm-to-m')challenge=task(cmText(mm)+' cm is how many metres?',metre(mm)+' m');
 else{
   const valid=rng()<.5,shown=valid?mm:rng()<.5?mm*10:mm/10;
   challenge=task('A pupil says '+cmText(mm)+' cm = '+shown+' mm. Are they correct? Explain.',(valid?'Yes. ':'No. ')+cmText(mm)+' cm = '+mm+' mm because 1 cm = 10 mm.',{claimedMm:shown});
 }
 const diagram={cm:mm/10,primaryScale:'metric',secondRuler:null,activeRuler:0,syncRulers:false};
 challenge.generationSettings=cfg;challenge.initialState=JSON.parse(JSON.stringify(diagram));
 return {type,settings:cfg,diagram,challenge};
}
function meData(model){
 const c=model.challenge?JSON.parse(JSON.stringify(model.challenge)):null;
 if(c?.mode==='custom')throw Error('Use individual export for custom measurement tasks.');
 const diagram=JSON.parse(JSON.stringify(c?.initialState||model.diagram||model));
 if(c){c.revealed=false;delete c.modelBeforeReveal;if(c.type==='place-mark')diagram.cm=0;diagram.secondRuler=null;diagram.primaryScale='metric';diagram.syncRulers=false}
 return {type:c?.type,settings:meSettings({...model,generationSettings:c?.generationSettings||model.generationSettings}),diagram,challenge:c};
}
function mePaper(data,teacher=false){
 const c=data.challenge,d=data.diagram;
 if(c?.measurement){const source=meDrawingSvg(c,{teacher,paper:true}),card=G.exportTools.composeWorksheetCardSvg(source,{title:ME_TEMPLATES.find(t=>t.id===c.type)?.title||'Measurement challenge',prompt:c.prompt+(teacher?'':' Use a real ruler. Print at 100%; check the 5 cm reference line.'),responseMode:'box',responseLabel:'Answer',paperStyle:'plain',answer:c.answer,showAnswer:teacher,printDiagramScale:1.8});if(!teacher&&card!==source)card.setAttribute('data-gd-mm-per-unit',String(10/(ME_DRAW_UNIT*1.8)));return card}
 const task=!!c,place=c?.type==='place-mark',distance=c?.type==='distance-between';
 const states=task?[{cm:place?Number(c.targetCm):d.cm,scale:'metric'}]:[{cm:d.cm,scale:d.primaryScale||'metric'},...(d.secondRuler?[d.secondRuler]:[])];
 const W=1100,pad=60,cardH=task?172:220,H=states.length*cardH+12;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [k,v] of Object.entries({xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':teacher?'Solved measurement ruler':'Measurement ruler diagram'}))svg.setAttribute(k,String(v));
 function add(name,attrs={},value){const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);svg.appendChild(n);return n}
 const text=(x,y,value,size=20,extra={})=>add('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':size,'font-weight':700,fill:'#334a52',...extra},value);
 add('rect',{width:W,height:H,fill:'#fff'});
 states.forEach((state,index)=>{
   const imperial=state.scale==='imperial',full=imperial?30.48:30;
   let lo=0,hi=full;
   // Reading and placing marks use a labelled 10 cm window. Distance
   // questions use the smallest whole-centimetre window containing both.
   // This keeps the individual millimetre ticks distinguishable on paper.
   if(task){
     const left=distance?Math.min(c.secondaryCm,state.cm):state.cm,right=distance?Math.max(c.secondaryCm,state.cm):state.cm;
     const span=Math.max(10,Math.ceil(right-left)+2);
     lo=Math.max(0,Math.min(30-span,Math.floor(left)-1));hi=Math.min(30,lo+span);
   }
   const y=index*cardH+48,base=y+82,step=imperial?2.54/16:.1;
   // Aligned demonstrations use the same physical scale for both rulers.
   const span=!task&&states.length>1?30.48:hi-lo,scale=(W-2*pad)/span,endX=pad+(hi-lo)*scale;
   const px=cm=>pad+(cm-lo)*scale,divisions=Math.round((hi-lo)/step);
   add('rect',{x:pad,y,width:endX-pad,height:82,rx:4,fill:'#fbfcfc',stroke:'#9fb2b7','stroke-width':1.8});
   const graduations=G.instruments.rulerGraduations(state.scale,imperial?12:hi-lo,imperial?0:lo);
   for(let i=0;i<=divisions;i++){
     const graduation=graduations[i],v=lo+i*step,x=px(v),major=graduation.major;
     add('line',{x1:x,y1:base-43*graduation.height,x2:x,y2:base,stroke:'#344b52','stroke-width':1});
     if(major)text(x,y+25,imperial?i/16:Math.round(v),span>20?17:20);
   }
   text(endX+10,y+25,imperial?'in':'cm',18,{'text-anchor':'start'});
   function marker(value,label,kind,colour){
     const x=px(value);
     add('line',{x1:x,y1:y-7,x2:x,y2:base+4,stroke:colour,'stroke-width':2.8,'data-me-paper-marker':kind});
     add('path',{d:'M'+(x-7)+' '+(y-8)+' H'+(x+7)+' L'+x+' '+(y+3)+' Z',fill:colour});
     if(label){
       const close=distance&&Math.abs(state.cm-Number(c.secondaryCm))*scale<34;
       const offset=close?(kind==='secondary'?-15:15):0;
       if(close)add('line',{x1:x,y1:y-9,x2:x+offset,y2:y-16,stroke:colour,'stroke-width':1.2});
       text(x+offset,y-20,label,20);
     }
     if(teacher&&!distance)text(Math.max(46,Math.min(W-46,x)),base+26,Number(value.toFixed(3))+' cm',18);
   }
   if(distance)marker(Number(c.secondaryCm),'A','secondary','#3186b3');
   if(!place||teacher)marker(state.cm,distance?'B':'','main','#c67e19');
   if(teacher&&distance)text(W/2,base+28,'A = '+c.secondaryCm+' cm     ·     B = '+state.cm+' cm     ·     Difference = '+c.answer,21);
   if(!task){
     const mm=Math.round(state.cm*1000)/100,inch=state.cm/2.54;
     text(pad,y-17,'Ruler '+(index===0?'A':'B')+' · '+(imperial?'Imperial':'Metric'),18,{'text-anchor':'start'});
     text(pad,base+35,Number(state.cm.toFixed(3))+' cm  =  '+Number(mm.toFixed(2))+' mm  ≈  '+Number(inch.toFixed(3))+' in',21,{'text-anchor':'start'});
   }
 });
 if(!task)return svg;
 const prompt=place?'Draw a mark at '+c.targetCm+' cm on the ruler.':c.prompt;
 const lines=Math.max(data.settings?.responseLines||1,c.category==='reason'?3:1);
 return G.exportTools.composeWorksheetCardSvg(svg,{title:ME_TEMPLATES.find(t=>t.id===c.type)?.title||'Measurement challenge',prompt,responseMode:place?'none':lines>1?'lines':'box',responseLabel:c.category==='reason'?'Answer and explain':'Answer',responseLines:lines,paperStyle:'plain',answer:c.answer,showAnswer:teacher,diagramMaxHeight:300,compactEquation:true});
}
G.measurePaperModel={settings:meSettings,types:meTypes,generate:meGenerate,render:mePaper};
if(G.publishing)G.publishing.register('measurement',{
 label:'Ruler & measures',types:meTypes,title:item=>item.kind==='diagram'?'Ruler illustration':ME_TEMPLATES.find(t=>t.id===item.data.type)?.title||'Measurement challenge',
 signature:d=>JSON.stringify([d.type,d.challenge.prompt,d.challenge.answer,d.diagram.cm,d.challenge.secondaryCm,d.challenge.targetCm,d.challenge.measurement]),
 recipe:(model,type)=>({type,settings:meSettings(model)}),
 generate(recipe,rng){const ids=meTypes().map(t=>t.id);return meGenerate(recipe.type==='all'?ids[Math.floor(rng()*ids.length)]:recipe.type,recipe.settings,rng)},
 capture(model){if(model.challenge?.angleMeasurement)return [G.angleMeasurement.record(model.challenge)];const d=meData(model);return [G.publishing.record('measurement',d.challenge?'challenge':'diagram',d,d.challenge?{type:d.type,settings:d.settings}:null)]},
 answerSummary:item=>item.data.challenge.answer,
 answerGraphic:item=>G.exportTools.withAnswerDiagram(()=>mePaper(item.data,true)),
 answerNote:item=>{const c=item.data.challenge;if(c.measurement)return c.solutionExplanation+' Print at 100%; the pupil reference line must measure 5 cm.';if(c.type==='place-mark')return 'The mark must align with the stated scale division. Judge against the printed tick marks, not a physical ruler.';if(c.type==='distance-between')return 'Find the positive difference between the two readings (larger minus smaller). Accept equivalent working giving the requested unit.';if(c.type==='unit-misconception')return 'Accept equivalent explanations using 1 cm = 10 mm.';return ''},
 render(item,teacher){return mePaper(item.data,teacher)}
});

function measurementTool(){
  const CK=G.challengeKit,X=G.exportTools;
  let cm=12.3,dragPointer=null,primaryScale='metric',secondRuler=null,activeRuler=0,syncRulers=false;
  const INCH_CM=2.54,IMPERIAL_MAX_CM=12*INCH_CM;
  const CHALLENGE_CATEGORIES=[
    {id:'read',label:'Read & place'},
    {id:'measure',label:'Measure lines & shapes'},
    {id:'angle',label:'Measure, estimate & draw angles'},
    {id:'convert',label:'Convert units'},
    {id:'reason',label:'Reasoning'}
  ];
  const CHALLENGE_TEMPLATES=[...ME_TEMPLATES,...(G.angleMeasurement?.types()||[]).map(t=>({id:t.id,title:t.label,category:'angle',desc:'Use the same angle challenges as Geometry.'}))];
  let controlTab='explore',challengeTab='standard',challengeCategory='read',challengeType='read-mark',challenge=null,beforeChallenge=null;
  let exportMode='diagram',responseLines=1,exportStatus='',generationSettings={precision:'tenth',maxCm:30},angleLevel='medium',angleAttempt=null;
  const historyLimit=40;let challengeHistory=[],challengeIndex=-1;
  const copyHistory=value=>JSON.parse(JSON.stringify(value));
  const currentEntry=()=>challenge?.mode==='standard'?copyHistory({challenge,diagram:snapshot(),angleAttempt,pupil:CK?.capturePupil?.(challenge),responseLines}):null;
  function rememberChallenge(){const entry=currentEntry();if(entry&&challengeIndex>=0)challengeHistory[challengeIndex]=entry}
  function historySnapshot(){const entries=challengeHistory.slice(),entry=currentEntry();if(entry&&challengeIndex>=0)entries[challengeIndex]=entry;return {entries:copyHistory(entries),index:challengeIndex}}
  function restoreHistory(saved){
    const raw=Array.isArray(saved?.entries)?saved.entries:[],valid=raw.map((entry,index)=>({entry,index})).filter(({entry:e})=>e?.challenge?.mode==='standard'&&CHALLENGE_TEMPLATES.some(t=>t.id===e.challenge.type)&&e.diagram).slice(-historyLimit);
    challengeHistory=valid.map(({entry})=>copyHistory(entry));challengeIndex=valid.findIndex(({index})=>index===saved?.index);
    if(challenge?.mode==='standard'&&challengeIndex<0){challengeHistory.push(currentEntry());if(challengeHistory.length>historyLimit)challengeHistory.shift();challengeIndex=challengeHistory.length-1}rememberChallenge();
  }
  function visitChallenge(index){if(index<0||index>=challengeHistory.length||index===challengeIndex)return;rememberChallenge();const entry=copyHistory(challengeHistory[index]);challengeIndex=index;restoreSnapshot(entry.diagram);dragPointer=null;angleAttempt=entry.angleAttempt??null;challenge=CK.normalise(entry.challenge);challengeType=challenge.type;challengeCategory=challenge.category;responseLines=entry.responseLines||1;challengeTab='standard';controlTab='challenge';exportMode='challenge';CK.restorePupil(challenge,entry.pupil);renderControls();draw()}
  function challengeActions(){return [{action:'previous',label:'Previous',disabled:challengeIndex<=0},{action:'next',label:'Next',disabled:challengeIndex>=challengeHistory.length-1},{action:'another',label:'Another like this'},{action:'end',label:'Back to setup'}]}

  function roundCm(value){return Math.round(clamp(Number(value)||0,0,30)*10)/10}
  function maxCm(scale){return scale==='imperial'?IMPERIAL_MAX_CM:30}
  function snapCm(value,scale='metric'){
    const maximum=maxCm(scale),raw=clamp(Number(value)||0,0,maximum);
    return scale==='imperial'?Math.round(raw/(INCH_CM/16))*(INCH_CM/16):Math.round(raw*10)/10;
  }
  function rulerState(index=0){return index===0?{cm,scale:primaryScale}:(secondRuler||{cm,scale:primaryScale})}
  function setRulerCm(index,value){
    const state=rulerState(index),linkedMax=syncRulers&&secondRuler?Math.min(maxCm(primaryScale),maxCm(secondRuler.scale)):maxCm(state.scale);
    const next=snapCm(clamp(Number(value)||0,0,linkedMax),state.scale);
    if(index===0)cm=next;else if(secondRuler)secondRuler={...secondRuler,cm:next};
    if(syncRulers&&secondRuler){
      const shared=clamp(next,0,Math.min(maxCm(primaryScale),maxCm(secondRuler.scale)));
      if(index===0)secondRuler={...secondRuler,cm:shared};
      else cm=shared;
    }
  }
  function setRulerScale(index,scale){
    const nextScale=scale==='imperial'?'imperial':'metric',state=rulerState(index),preserve=state.cm;
    if(index===0){primaryScale=nextScale;cm=syncRulers&&secondRuler?clamp(preserve,0,Math.min(maxCm(nextScale),maxCm(secondRuler.scale))):snapCm(preserve,nextScale)}
    else if(secondRuler){
      const nextCm=syncRulers?clamp(preserve,0,Math.min(maxCm(primaryScale),maxCm(nextScale))):snapCm(preserve,nextScale);
      secondRuler={...secondRuler,cm:nextCm,scale:nextScale};
      if(syncRulers)cm=nextCm;
    }
  }
  function setCm(value){cm=roundCm(value)}
  function mmValue(value=cm){return Math.round((Number(value)||0)*10)}
  function metresValue(value=cm){return Math.round(((Number(value)||0)/100)*10000)/10000}
  function cmText(value=cm){return Number((Math.round((Number(value)||0)*10)/10).toFixed(1)).toString()}
  function mText(value=cm){return Number(((Number(value)||0)/100).toFixed(3)).toString()}
  function decimalInches(value=cm){return Number(((Number(value)||0)/INCH_CM).toFixed(3)).toString()}
  function gcd(a,b){while(b){const t=b;b=a%b;a=t}return a||1}
  function inchText(value=cm){
    const total16=Math.round((Number(value)||0)/INCH_CM*16),whole=Math.floor(total16/16),fraction=total16%16;
    if(!fraction)return String(whole);
    const g=gcd(fraction,16),frac=(fraction/g)+'/'+(16/g);
    return whole?whole+' '+frac:frac;
  }
  function imperialAria(value=cm){return inchText(value)+' inches'}
  function readoutValues(state){
    if(state.scale==='imperial'){
      return[
        ['inches',inchText(state.cm)+' in'],
        ['decimal inches',decimalInches(state.cm)+' in'],
        ['centimetres',Number((state.cm).toFixed(2)).toString()+' cm']
      ];
    }
    return[
      ['millimetres',mmValue(state.cm)+' mm'],
      ['centimetres',cmText(state.cm)+' cm'],
      ['metres',mText(state.cm)+' m']
    ];
  }
  function snapshot(){return{cm,primaryScale,secondRuler:secondRuler?{cm:secondRuler.cm,scale:secondRuler.scale}:null,activeRuler,syncRulers}}
  function restoreSnapshot(value){
    if(!value)return;
    primaryScale=value.primaryScale==='imperial'?'imperial':'metric';
    cm=snapCm(value.cm,primaryScale);
    secondRuler=value.secondRuler?{cm:snapCm(value.secondRuler.cm,value.secondRuler.scale==='imperial'?'imperial':'metric'),scale:value.secondRuler.scale==='imperial'?'imperial':'metric'}:null;
    activeRuler=secondRuler&&Number(value.activeRuler)===1?1:0;
    syncRulers=!!value.syncRulers&&!!secondRuler;
    if(syncRulers&&secondRuler){const shared=clamp(cm,0,Math.min(maxCm(primaryScale),maxCm(secondRuler.scale)));cm=shared;secondRuler.cm=shared}
    dragPointer=null;
  }
  function readoutHidden(){return !!(challenge&&!challenge.revealed&&challenge.hiddenReadout)}
  function markerFrozen(){return !!(challenge&&challenge.mode==='standard'&&(challenge.freezeMarker||challenge.revealed))}
  function liveAnswer(source){
    if(source==='cm')return cmText()+' cm';
    if(source==='mm')return mmValue()+' mm';
    if(source==='m')return mText()+' m';
    if(source==='in')return inchText()+' in';
    if(source==='in-decimal')return decimalInches()+' in';
    return'';
  }
  function customAnswerSources(){
    return[
      {id:'cm',label:'Current marker in centimetres'},
      {id:'mm',label:'Current marker in millimetres'},
      {id:'m',label:'Current marker in metres'},
      {id:'in',label:'Current marker in inches — fraction'},
      {id:'in-decimal',label:'Current marker in inches — decimal'}
    ];
  }
  function updateChallengeAnswer(){
    if(!challenge||challenge.answerMode!=='bound'||!challenge.answerSource)return;
    challenge.answer=liveAnswer(challenge.answerSource);
    const live=q('#me-custom-live-answer');if(live)live.textContent=challenge.answer||'—';
    if(challenge.revealed){
      const shown=q('.gd-challenge-actions em',q('#gd-stage'));
      if(shown)shown.textContent='Answer: '+challenge.answer;
    }
  }
  function challengeObject(type,prompt,answer,extra={}){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);
    const raw={mode:'standard',type,category:meta?.category||'',title:'',prompt,promptHtml:prompt,answer:String(answer??''),answerMode:'manual',answerSource:'',revealed:false,hiddenReadout:true,freezeMarker:true,secondaryCm:null,...extra};
    return CK?CK.normalise(raw):raw;
  }
  function workflowTabs(){
    return '<div class="gd-row gd-me-workflow-tabs" role="tablist" aria-label="Measurement workflow">'+
      '<button class="gd-btn'+(controlTab==='explore'?' gd-btn--primary':'')+'" type="button" data-me-workflow="explore">Explore</button>'+
      '<button class="gd-btn'+(controlTab==='challenge'?' gd-btn--primary':'')+'" type="button" data-me-workflow="challenge">Challenge'+(challenge?' •':'')+'</button>'+
      '<button class="gd-btn'+(controlTab==='export'?' gd-btn--primary':'')+'" type="button" data-me-workflow="export">Export / reuse</button></div>';
  }
  function exploreControlsHtml(){
    const state=rulerState(activeRuler),imperial=state.scale==='imperial',display=imperial?decimalInches(state.cm):cmText(state.cm);
    const selector='<button class="gd-btn'+(activeRuler===0?' gd-btn--primary':'')+'" type="button" data-me-select-ruler="0">Ruler A</button>'+
      (secondRuler?'<button class="gd-btn'+(activeRuler===1?' gd-btn--primary':'')+'" type="button" data-me-select-ruler="1">Ruler B</button>':'');
    return '<div class="gd-field"><span>Rulers</span><div class="gd-row">'+selector+'</div></div>'+
      '<div class="gd-row"><button class="gd-btn" id="me-add-ruler" type="button"'+(secondRuler?' disabled':'')+'>Add ruler</button>'+
      '<button class="gd-btn" id="me-remove-ruler" type="button"'+(activeRuler===0?' disabled':'')+'>Remove selected</button></div>'+
      (secondRuler?'<label class="nl-check gd-ruler-sync-toggle"><input id="me-sync-rulers" type="checkbox"'+(syncRulers?' checked':'')+'> Sync rulers to the same physical length</label>':'')+
      field('Scale','<select class="gd-select" id="me-scale"><option value="metric"'+(!imperial?' selected':'')+'>Metric — 30 cm / 1 mm</option><option value="imperial"'+(imperial?' selected':'')+'>Imperial — 12 in / 1⁄16 in</option></select>')+
      field(imperial?'Measurement (inches)':'Measurement (cm)','<input class="gd-input" id="me-cm" type="range" min="0" max="'+(imperial?'12':'30')+'" step="'+(imperial?'0.0625':'0.1')+'" value="'+display+'">')+
      '<div class="gd-row">'+btn('Random mark','me-random')+'</div>'+
      '<p class="gd-help">Use one or two rulers. Give them different scales, then sync them when you want both markers to represent the same physical length. Metric snaps to 1 mm; imperial snaps to 1⁄16 inch when moved directly.</p>';
  }
  function challengeControlsHtml(){
    if(!CK)return '<p class="gd-help">Challenge tools are unavailable.</p>';
    const tabs=CK.tabsHtml?CK.tabsHtml('me',challengeTab):'';
    if(challengeTab==='custom'){
      const custom=challenge&&challenge.mode==='custom'?challenge:CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual'});
      return tabs+CK.editorHtml(custom,'me',{answerSources:customAnswerSources(),generatedAnswerLabel:'Keep the generated answer'})+
        '<div class="gd-row">'+(challenge&&challenge.answer?'<button class="gd-btn" id="me-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
        (challenge?'<button class="gd-btn" id="me-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
        '<p class="gd-help">Custom challenges stay attached to the live ruler. Bind the answer to the marker in cm, mm or m when you want it to update as the marker moves.</p>';
    }
    const picker=CK.pickerHtml(CHALLENGE_TEMPLATES,CHALLENGE_CATEGORIES,challengeCategory,challengeType,'me');
    const repeat=!!(challenge&&challenge.mode==='standard'&&challenge.type===challengeType);
    return tabs+(challengeCategory==='angle'?field('Angle difficulty','<select class="gd-select" id="me-angle-level">'+[['easy','Easy — 15° intervals'],['medium','Medium — 5° intervals'],['hard','Hard — 1° intervals']].map(([v,l])=>'<option value="'+v+'"'+(angleLevel===v?' selected':'')+'>'+l+'</option>').join('')+'</select>'):field('Challenge precision','<select id="me-precision" class="gd-select">'+[['tenth','Millimetres (0.1 cm)'],['whole','Whole centimetres']].map(([v,l])=>'<option value="'+v+'"'+(generationSettings.precision===v?' selected':'')+'>'+l+'</option>').join('')+'</select>')+field('Maximum challenge length','<select id="me-max-length" class="gd-select">'+[10,20,30].map(n=>'<option value="'+n+'"'+(generationSettings.maxCm===n?' selected':'')+'>'+n+' cm</option>').join('')+'</select>'))+picker+'<div class="gd-row"><button class="gd-btn gd-btn--primary" id="me-generate" type="button">'+(repeat?'Another like this':'Generate challenge')+'</button>'+
      (challenge&&challenge.mode!=='custom'&&!challenge.angleMeasurement?'<button class="gd-btn" id="me-edit-challenge" type="button">Edit challenge</button>':'')+
      (challenge&&challenge.answer?'<button class="gd-btn" id="me-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
      (challenge?'<button class="gd-btn" id="me-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>';
  }
  function exportControlsHtml(){
    const canCard=!!challenge;
    if(!canCard&&exportMode==='challenge')exportMode='diagram';
    return '<div class="nl-panel-title"><div><strong>Use it elsewhere</strong><span>Export the ruler as a clean vector diagram or a pupil-ready challenge card.</span></div></div>'+
      (canCard?'<div class="nl-export-mode me-export-mode" role="tablist" aria-label="Export content">'+
        '<button type="button" class="'+(exportMode==='challenge'?'is-active':'')+'" data-me-export-mode="challenge">Challenge card</button>'+
        '<button type="button" class="'+(exportMode==='diagram'?'is-active':'')+'" data-me-export-mode="diagram">Ruler only</button></div>':'')+
      (canCard&&exportMode==='challenge'
        ?'<label class="gd-field"><span>Answer space</span><select class="gd-select" id="me-response-lines">'+
          [1,2,3,4].map(n=>'<option value="'+n+'"'+(responseLines===n?' selected':'')+'>'+n+' line'+(n===1?'':'s')+'</option>').join('')+
          '</select></label><p class="gd-help">The pupil card contains the question, ruler and blank answer space. Revealed conversions are hidden again automatically.</p>'
        :'<p class="gd-help">Ruler-only export contains the current scale, markers and visible unit readouts without editing controls.</p>')+
      '<div class="nl-export-grid me-export-grid">'+
        '<button class="gd-btn gd-btn--primary" id="me-copy-image" type="button">Copy '+(canCard&&exportMode==='challenge'?'challenge':'image')+'</button>'+
        '<button class="gd-btn" id="me-png" type="button">PNG</button>'+
        '<button class="gd-btn" id="me-svg-download" type="button">SVG</button>'+
        '<button class="gd-btn" id="me-print" type="button">Print / PDF</button>'+
      '</div><p class="gd-help" id="me-export-status" role="status" aria-live="polite">'+exportStatus+'</p>';
  }
  function meSvgEl(name,attrs={},text=''){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if(text!==''&&text!=null)el.textContent=String(text);
    return el;
  }
  function exportReadoutHidden(pupil=false){
    if(!challenge)return false;
    return pupil?!!challenge.hiddenReadout:readoutHidden();
  }
  function showMainExportMarker(pupil=false){
    return !(pupil&&challenge?.mode==='standard'&&challenge.type==='place-mark');
  }
  function rulerExportSvg({pupil=false}={}){
    if(!pupil&&!challenge&&(primaryScale==='imperial'||secondRuler))return exploreRulersExportSvg();
    const focused=pupil&&challenge?.mode==='standard',width=1100,height=focused?252:340,left=50,right=50,rulerY=72,rulerH=145,rulerW=width-left-right,baseY=rulerY+rulerH;
    const svg=meSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'30 centimetre ruler','data-me-export':'ruler'});
    svg.appendChild(meSvgEl('rect',{x:0,y:0,width,height,fill:'#ffffff'}));
    svg.appendChild(meSvgEl('rect',{x:left,y:rulerY,width:rulerW,height:rulerH,rx:8,fill:'#fbfcfc',stroke:'#9fb2b7','stroke-width':2,'data-me-export-ruler':'1'}));
    for(let i=0;i<=300;i++){
      const x=left+i/300*rulerW,h=i%10===0?64:i%5===0?42:27;
      svg.appendChild(meSvgEl('line',{x1:x,y1:baseY-h,x2:x,y2:baseY,stroke:'#344b52','stroke-width':i%10===0?1.8:1}));
      if(i%10===0)svg.appendChild(meSvgEl('text',{x,y:rulerY+27,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':11,'font-weight':700,fill:'#566a70'},i/10));
    }
    const secondary=challenge?.secondaryCm!=null&&Number.isFinite(Number(challenge.secondaryCm))?roundCm(challenge.secondaryCm):null;
    function addMarker(value,colour,label,kind){
      const x=left+roundCm(value)/30*rulerW;
      svg.appendChild(meSvgEl('line',{x1:x,y1:rulerY-8,x2:x,y2:baseY+2,stroke:colour,'stroke-width':4,'data-me-export-marker':kind}));
      svg.appendChild(meSvgEl('path',{d:'M '+(x-8)+' '+(rulerY-8)+' L '+(x+8)+' '+(rulerY-8)+' L '+x+' '+(rulerY+5)+' Z',fill:colour}));
      if(label)svg.appendChild(meSvgEl('text',{x,y:rulerY-22,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':14,'font-weight':900,fill:'#334a52'},label));
    }
    if(secondary!=null)addMarker(secondary,'#3186b3','A','secondary');
    if(showMainExportMarker(pupil))addMarker(cm,'#d98f24',secondary!=null?'B':'','main');
    const hidden=exportReadoutHidden(pupil),readY=274;
    const readouts=[
      ['millimetres',hidden?'?':mmValue()+' mm'],
      ['centimetres',hidden?'?':cmText()+' cm'],
      ['metres',hidden?'?':mText()+' m']
    ];
    const cardW=285,gap=28,start=(width-(cardW*3+gap*2))/2;
    if(!focused)readouts.forEach((item,index)=>{
      const x=start+index*(cardW+gap);
      svg.appendChild(meSvgEl('rect',{x,y:readY-29,width:cardW,height:50,rx:11,fill:'#f5f8f8',stroke:'#d8e2e4','stroke-width':1}));
      svg.appendChild(meSvgEl('text',{x:x+14,y:readY-8,'font-family':'Arial,sans-serif','font-size':10,'font-weight':700,fill:'#74868b'},item[0]));
      svg.appendChild(meSvgEl('text',{x:x+cardW-14,y:readY+6,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':17,'font-weight':900,fill:'#334a52'},item[1]));
    });
    svg.appendChild(meSvgEl('text',{x:width-50,y:height-16,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
    return svg;
  }
  function exploreRulersExportSvg(){
    const states=[rulerState(0),...(secondRuler?[rulerState(1)]:[])],width=1100,cardH=265,gap=24,height=32+states.length*(cardH+gap)+20;
    const svg=meSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Ruler comparison','data-me-export':'ruler-comparison'});
    svg.appendChild(meSvgEl('rect',{x:0,y:0,width,height,fill:'#ffffff'}));
    states.forEach((state,index)=>{
      const x0=45,y0=26+index*(cardH+gap),rulerY=y0+48,rulerH=118,rulerW=width-90,baseY=rulerY+rulerH,imperial=state.scale==='imperial';
      svg.appendChild(meSvgEl('text',{x:x0,y:y0+20,'font-family':'Arial,sans-serif','font-size':16,'font-weight':850,fill:'#334a52','data-me-export-ruler-label':index},'Ruler '+(index===0?'A':'B')+' — '+(imperial?'Imperial':'Metric')));
      svg.appendChild(meSvgEl('rect',{x:x0,y:rulerY,width:rulerW,height:rulerH,rx:8,fill:'#fbfcfc',stroke:'#9fb2b7','stroke-width':2,'data-me-export-ruler':index}));
      const divisions=imperial?192:300;
      for(let i=0;i<=divisions;i++){
        const x=x0+i/divisions*rulerW;
        let h,major;
        if(imperial){major=i%16===0;h=major?56:i%8===0?45:i%4===0?36:i%2===0?28:20}
        else{major=i%10===0;h=major?56:i%5===0?39:24}
        svg.appendChild(meSvgEl('line',{x1:x,y1:baseY-h,x2:x,y2:baseY,stroke:'#344b52','stroke-width':major?1.8:1}));
        if(major)svg.appendChild(meSvgEl('text',{x,y:rulerY+24,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':11,'font-weight':700,fill:'#566a70'},imperial?i/16:i/10));
      }
      const markerX=x0+state.cm/maxCm(state.scale)*rulerW;
      svg.appendChild(meSvgEl('line',{x1:markerX,y1:rulerY-8,x2:markerX,y2:baseY+2,stroke:'#d98f24','stroke-width':4,'data-me-export-marker':index===0?'main':'second-ruler'}));
      svg.appendChild(meSvgEl('path',{d:'M '+(markerX-8)+' '+(rulerY-8)+' L '+(markerX+8)+' '+(rulerY-8)+' L '+markerX+' '+(rulerY+5)+' Z',fill:'#d98f24'}));
      const values=readoutValues(state);
      values.forEach((item,j)=>{
        const x=x0+j*335;
        svg.appendChild(meSvgEl('text',{x,y:y0+220,'font-family':'Arial,sans-serif','font-size':10,'font-weight':700,fill:'#74868b'},item[0]));
        svg.appendChild(meSvgEl('text',{x,y:y0+242,'font-family':'Arial,sans-serif','font-size':16,'font-weight':900,fill:'#334a52','data-me-export-readout':index+'-'+j},item[1]));
      });
    });
    svg.appendChild(meSvgEl('text',{x:width-45,y:height-10,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
    return svg;
  }
  function exportTargetSvg(){
    if(challenge?.angleMeasurement)return G.angleMeasurement.render(challenge,false);
    if(challenge?.mode==='standard'&&exportMode==='challenge')return mePaper(meData({diagram:snapshot(),challenge,responseLines}));
    if(!challenge)return mePaper(meData({diagram:snapshot(),responseLines}));
    if(exportMode!=='challenge'||!challenge||!X?.composeChallengeCardSvg)return rulerExportSvg({pupil:false});
    const prompt=CK?CK.plainText(challenge.promptHtml||challenge.prompt||''):challenge.prompt||'';
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return X.composeChallengeCardSvg(rulerExportSvg({pupil:true}),{
      title:challenge.title||meta?.title||'Measurement challenge',
      prompt:challenge.type==='place-mark'?'Draw a mark at '+cmText(challenge.targetCm)+' cm on the ruler.':prompt,
      responseLabel:challenge.type==='place-mark'?'Working / answer':challenge.category==='reason'?'Explain your thinking':'Answer',
      responseLines,
      brand:'99 Club Studio'
    });
  }
  function exportName(){
    const meta=challenge&&CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return exportMode==='challenge'&&challenge?(challenge.title||meta?.title||'measurement-challenge'):(primaryScale==='imperial'||secondRuler?'measurement-rulers':'measurement-ruler');
  }
  function exportMessage(text){exportStatus=text;const el=q('#me-export-status');if(el)el.textContent=text}
  async function exportAction(kind){
    try{
      if(!X)throw new Error('Export tools are not available.');
      const target=exportTargetSvg(),isCard=exportMode==='challenge'&&!!challenge,name=exportName();
      if(kind==='copy'){await X.copyPng(target);exportMessage(isCard?'Challenge copied — paste it into your worksheet, slide or document.':'Ruler image copied — paste it into your slide or document.')}
      if(kind==='png'){await X.downloadPng(target,name,2);exportMessage(isCard?'Challenge PNG downloaded.':'Ruler PNG downloaded.')}
      if(kind==='svg'){X.downloadSvg(target,name);exportMessage(isCard?'Challenge SVG downloaded.':'Ruler SVG downloaded.')}
      if(kind==='print'){X.printSvg(target,{title:'',landscape:true});exportMessage('Print view opened. Choose “Save as PDF” in the print dialog.')}
    }catch(err){exportMessage(err?.message||'That export did not work.')}
  }
  function controlsHtml(){return workflowTabs()+(controlTab==='challenge'?challengeControlsHtml():controlTab==='export'?exportControlsHtml():exploreControlsHtml())}
  function renderControls(){const panel=q('#gd-controls');if(panel)panel.innerHTML=controlsHtml();bindControls()}
  function enterCustomChallenge(){
    rememberChallenge();if(challenge?.angleMeasurement){clearChallenge();}
    const wasCustom=challenge?.mode==='custom';
    if(!wasCustom&&!beforeChallenge)beforeChallenge=snapshot();
    if(!wasCustom){primaryScale='metric';activeRuler=0;cm=roundCm(cm)}
    if(CK)challenge=CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual',answerSource:''});
    challenge.hiddenReadout=challenge.answerMode==='bound'&&!!challenge.answerSource;
    challenge.freezeMarker=false;challenge.secondaryCm=null;
    challengeTab='custom';controlTab='challenge';exportMode='challenge';exportStatus='';renderControls();draw();
  }
  function setCustomAnswerSource(source){
    if(!challenge||challenge.mode!=='custom')return;
    if(source==='manual'){
      challenge.answerMode='manual';challenge.answerSource='';challenge.hiddenReadout=false;
    }else if(source==='generated'){
      challenge.answerMode='bound';challenge.answerSource='';challenge.hiddenReadout=false;
    }else{
      challenge.answerMode='bound';challenge.answerSource=source;challenge.answer=liveAnswer(source);challenge.hiddenReadout=true;
    }
    challenge.revealed=false;renderControls();draw();
  }
  function clearChallenge(){
    rememberChallenge();if(beforeChallenge){restoreSnapshot(beforeChallenge);beforeChallenge=null}
    challenge=null;challengeTab='standard';controlTab='challenge';renderControls();draw();
  }
  function generateChallenge(type){
    const template=CHALLENGE_TEMPLATES.find(t=>t.id===type);if(!template)return;
    rememberChallenge();if(!beforeChallenge)beforeChallenge=snapshot();else restoreSnapshot(beforeChallenge);
    angleAttempt=null;if(template.category==='angle'){const task=G.angleMeasurement.generate(type,angleLevel);challenge=CK.normalise({...task,geometryMode:task.mode,mode:'standard',angleMeasurement:true,category:'angle',answerMode:'manual',revealed:false});}else{const data=meGenerate(type,{generationSettings,responseLines});restoreSnapshot(data.diagram);challenge=CK?CK.normalise(data.challenge):data.challenge;}
    challengeType=type;challengeCategory=template.category;challengeTab='standard';controlTab='challenge';
    exportMode='challenge';responseLines=template.category==='reason'?3:1;exportStatus='';challengeHistory.push(currentEntry());if(challengeHistory.length>historyLimit)challengeHistory.shift();challengeIndex=challengeHistory.length-1;renderControls();draw();
  }
  function rulerValueFromClientX(clientX,ruler,index=0){
    const rect=ruler.getBoundingClientRect(),ratio=clamp((clientX-rect.left)/Math.max(1,rect.width),0,1),state=rulerState(index);
    return snapCm(ratio*maxCm(state.scale),state.scale);
  }
  function selectedSliderValue(){
    const state=rulerState(activeRuler);
    return state.scale==='imperial'?decimalInches(state.cm):cmText(state.cm);
  }
  function refreshLiveMeasurement(){
    CK?.refreshModelPupil?.(challenge);
    updateChallengeAnswer();
    qa('.gd-ruler-card[data-me-ruler-index]',q('#gd-stage')).forEach(card=>{
      const index=Math.round(num(card.dataset.meRulerIndex,0)),state=rulerState(index),maximum=maxCm(state.scale),imperial=state.scale==='imperial';
      const marker=q('.gd-ruler-marker.is-interactive',card);
      if(marker){
        marker.style.left=(state.cm/maximum*100)+'%';
        marker.setAttribute('aria-valuenow',imperial?decimalInches(state.cm):cmText(state.cm));
        marker.setAttribute('aria-valuemax',imperial?'12':'30');
        marker.setAttribute('aria-valuetext',imperial?imperialAria(state.cm):cmText(state.cm)+' centimetres');
      }
      const values=readoutValues(state),hidden=index===0&&readoutHidden();
      qa('[data-me-readout-value]',card).forEach((el,i)=>{if(values[i])el.textContent=hidden?'?':values[i][1]});
    });

    const slider=q('#me-cm',q('#gd-controls'));if(slider)slider.value=selectedSliderValue();
  }
  function setFromPointer(clientX,ruler,index){
    if(index===0&&markerFrozen())return;
    setRulerCm(index,rulerValueFromClientX(clientX,ruler,index));refreshLiveMeasurement();
  }
  function bindRulers(){
    qa('.gd-ruler[data-me-ruler-index]',q('#gd-stage')).forEach(ruler=>{
      const index=Math.round(num(ruler.dataset.meRulerIndex,0)),marker=q('.gd-ruler-marker.is-interactive',ruler);
      if(!marker)return;
      ruler.onpointerdown=e=>{
        if((index===0&&markerFrozen())||(e.button!=null&&e.button!==0))return;
        e.preventDefault();dragPointer={pointerId:e.pointerId,index};
        try{ruler.setPointerCapture(e.pointerId)}catch(_){}
        setFromPointer(e.clientX,ruler,index);
      };
      ruler.onpointermove=e=>{
        if(!dragPointer||dragPointer.pointerId!==e.pointerId||dragPointer.index!==index)return;
        e.preventDefault();setFromPointer(e.clientX,ruler,index);
      };
      const finish=e=>{if(dragPointer&&dragPointer.pointerId===e.pointerId&&dragPointer.index===index)dragPointer=null};
      ruler.onpointerup=finish;ruler.onpointercancel=finish;
      marker.onkeydown=e=>{
        if(index===0&&markerFrozen())return;
        const state=rulerState(index),step=state.scale==='imperial'?INCH_CM/16:.1;
        if(e.key==='ArrowLeft'){e.preventDefault();setRulerCm(index,state.cm-step);refreshLiveMeasurement()}
        else if(e.key==='ArrowRight'){e.preventDefault();setRulerCm(index,state.cm+step);refreshLiveMeasurement()}
        else if(e.key==='Home'){e.preventDefault();setRulerCm(index,0);refreshLiveMeasurement()}
        else if(e.key==='End'){e.preventDefault();setRulerCm(index,maxCm(state.scale));refreshLiveMeasurement()}
      };
    });
    qa('[data-me-select-stage]',q('#gd-stage')).forEach(button=>button.onclick=()=>{
      if(challenge)return;
      activeRuler=Number(button.dataset.meSelectStage)===1&&secondRuler?1:0;renderControls();draw();
    });
  }
  function toggleRulerReveal(){if(!challenge)return;challenge.revealed=!challenge.revealed;if(challenge.mode==='standard'&&challenge.type==='place-mark'){if(challenge.revealed){challenge.modelBeforeReveal=snapshot();setCm(challenge.targetCm)}else if(challenge.modelBeforeReveal){restoreSnapshot(challenge.modelBeforeReveal);delete challenge.modelBeforeReveal}}renderControls();draw()}
  function bindChallengeStageActions(){
    const endChallenge=q('[data-challenge-action="end"]',q('#gd-stage'));if(endChallenge)endChallenge.onclick=e=>{e.stopPropagation();clearChallenge()};
    const stage=q('#gd-stage');if(!stage||!challenge)return;
    const reveal=q('[data-board-action="reveal"]',stage);
    if(reveal)reveal.onclick=e=>{e.stopPropagation();toggleRulerReveal()};
    const previous=q('[data-challenge-action="previous"]',stage),next=q('[data-challenge-action="next"]',stage);
    if(previous)previous.onclick=e=>{e.stopPropagation();visitChallenge(challengeIndex-1)};
    if(next)next.onclick=e=>{e.stopPropagation();visitChallenge(challengeIndex+1)};
    const another=q('[data-challenge-action="another"]',stage);
    if(another)another.onclick=e=>{e.stopPropagation();if(challenge?.mode==='standard')generateChallenge(challenge.type)};
  }
  function bindControls(){
    const controls=q('#gd-controls');if(!controls)return;
    qa('[data-me-workflow]',controls).forEach(button=>button.onclick=()=>{
      const next=button.dataset.meWorkflow;
      controlTab=next==='challenge'?'challenge':next==='export'?'export':'explore';renderControls();
    });
    if(controlTab==='export'){
      qa('[data-me-export-mode]',controls).forEach(button=>button.onclick=()=>{
        exportMode=button.dataset.meExportMode==='challenge'&&challenge?'challenge':'diagram';exportStatus='';renderControls();
      });
      const response=q('#me-response-lines',controls);if(response)response.onchange=()=>{
        responseLines=clamp(Math.round(num(response.value,1)),1,4);renderControls();
      };
      const copyImage=q('#me-copy-image',controls);if(copyImage)copyImage.onclick=()=>exportAction('copy');
      const png=q('#me-png',controls);if(png)png.onclick=()=>exportAction('png');
      const svgDownload=q('#me-svg-download',controls);if(svgDownload)svgDownload.onclick=()=>exportAction('svg');
      const print=q('#me-print',controls);if(print)print.onclick=()=>exportAction('print');
      return;
    }
    if(controlTab==='explore'){
      qa('[data-me-select-ruler]',controls).forEach(button=>button.onclick=()=>{
        activeRuler=Number(button.dataset.meSelectRuler)===1&&secondRuler?1:0;renderControls();draw();
      });
      const add=q('#me-add-ruler',controls);if(add)add.onclick=()=>{
        if(secondRuler)return;
        const source=rulerState(0),scale=source.scale==='metric'?'imperial':'metric';secondRuler={cm:clamp(source.cm,0,maxCm(scale)),scale};syncRulers=false;activeRuler=1;renderControls();draw();
      };
      const remove=q('#me-remove-ruler',controls);if(remove)remove.onclick=()=>{
        if(activeRuler!==1)return;secondRuler=null;syncRulers=false;activeRuler=0;renderControls();draw();
      };
      const sync=q('#me-sync-rulers',controls);if(sync)sync.onchange=()=>{
        syncRulers=!!sync.checked;
        if(syncRulers&&secondRuler){const state=rulerState(activeRuler),shared=clamp(state.cm,0,Math.min(maxCm(primaryScale),maxCm(secondRuler.scale)));cm=shared;secondRuler={...secondRuler,cm:shared}}
        renderControls();draw();
      };
      const scale=q('#me-scale',controls);if(scale)scale.onchange=()=>{setRulerScale(activeRuler,scale.value);renderControls();draw()};
      const slider=q('#me-cm',controls);if(slider)slider.oninput=()=>{
        const state=rulerState(activeRuler),value=state.scale==='imperial'?Number(slider.value)*INCH_CM:Number(slider.value);
        setRulerCm(activeRuler,value);refreshLiveMeasurement();
      };
      const random=q('#me-random',controls);if(random)random.onclick=()=>{
        const state=rulerState(activeRuler),steps=state.scale==='imperial'?192:300,step=maxCm(state.scale)/steps;
        setRulerCm(activeRuler,Math.floor(Math.random()*(steps+1))*step);refreshLiveMeasurement();
      };
      return;
    }
    qa('[data-me-challenge-tab]',controls).forEach(button=>button.onclick=()=>{
      if(button.dataset.meChallengeTab==='custom')enterCustomChallenge();else{challengeTab='standard';renderControls()}
    });
    qa('[data-me-challenge-cat]',controls).forEach(button=>button.onclick=()=>{
      challengeCategory=button.dataset.meChallengeCat;
      const first=CHALLENGE_TEMPLATES.find(t=>t.category===challengeCategory);if(first)challengeType=first.id;
      renderControls();
    });
    qa('[data-me-challenge-type]',controls).forEach(button=>button.onclick=()=>{challengeType=button.dataset.meChallengeType;renderControls()});
    const angleDifficulty=q('#me-angle-level',controls);if(angleDifficulty)angleDifficulty.onchange=()=>{angleLevel=angleDifficulty.value;renderControls()};
    const precision=q('#me-precision',controls),maximum=q('#me-max-length',controls);if(precision)precision.onchange=()=>{generationSettings.precision=precision.value;renderControls()};if(maximum)maximum.onchange=()=>{generationSettings.maxCm=Number(maximum.value);renderControls()};
    const generate=q('#me-generate',controls);if(generate)generate.onclick=()=>generateChallenge(challengeType);
    const edit=q('#me-edit-challenge',controls);if(edit)edit.onclick=enterCustomChallenge;
    const end=q('#me-clear-challenge',controls);if(end)end.onclick=clearChallenge;
    const reveal=q('#me-reveal',controls);if(reveal)reveal.onclick=toggleRulerReveal;
    qa('[data-gd-rich-action]',controls).forEach(button=>button.onclick=e=>{
      e.preventDefault();const editor=q('#me-custom-prompt',controls);
      if(editor&&CK&&challenge){
        CK.applyFormat(editor,button.dataset.gdRichAction);
        challenge.promptHtml=CK.sanitiseRichHtml(editor.innerHTML);
        challenge.prompt=CK.plainText(challenge.promptHtml).slice(0,600);draw();
      }
    });
    const title=q('#me-custom-title',controls);if(title)title.oninput=()=>{if(!challenge)return;challenge.title=title.value.slice(0,100);draw()};
    const prompt=q('#me-custom-prompt',controls);if(prompt)prompt.oninput=()=>{
      if(!challenge||!CK)return;challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml).slice(0,600);draw();
    };
    const source=q('#me-custom-answer-source',controls);if(source)source.onchange=()=>setCustomAnswerSource(source.value);
    const answer=q('#me-custom-answer',controls);if(answer)answer.oninput=()=>{
      if(!challenge)return;challenge.answer=answer.value.slice(0,400);challenge.answerMode='manual';challenge.answerSource='';challenge.hiddenReadout=false;
      if(challenge.revealed)draw();
    };
  }
  function ticksForScale(scale){
    const imperial=scale==='imperial',length=imperial?12:30;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','gd-ruler-scale-svg');svg.setAttribute('viewBox','0 0 1000 56');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    G.instruments.ruler(svg,{x:0,y:56,width:1000,length,scale,side:-1,ticksOnly:true,tickHeight:52,labels:false});
    const labels=G.instruments.rulerGraduations(scale,length).filter(t=>t.major).map(t=>'<span class="gd-ruler-num" style="left:'+(t.value/length*100)+'%">'+t.value+'</span>').join('');
    return svg.outerHTML+labels+'<span class="gd-ruler-unit">'+(imperial?'in':'cm')+'</span>';
  }
  function rulerCardMarkup(index,state){
    const primary=index===0,imperial=state.scale==='imperial',maximum=maxCm(state.scale),hidden=primary&&readoutHidden(),frozen=primary&&markerFrozen();
    const secondary=primary&&challenge?.secondaryCm!=null&&Number.isFinite(Number(challenge.secondaryCm))?roundCm(challenge.secondaryCm):null;
    const secondaryMarker=secondary!=null
      ?'<span class="gd-ruler-marker gd-ruler-marker--secondary" style="left:'+(secondary/30*100)+'%"><span class="gd-ruler-marker-label">A</span></span>'
      :'';
    const mainLabel=secondary!=null?'B':'',values=readoutValues(state),rulerId=primary?'me-ruler':'me-ruler-1',markerId=primary?'me-marker':'me-marker-1';
    return '<section class="gd-ruler-card'+(!challenge&&activeRuler===index?' is-selected':'')+'" data-me-ruler-index="'+index+'">'+
      '<div class="gd-ruler-card-head">'+(challenge?'<strong>Ruler A</strong>':'<button type="button" class="gd-ruler-select" data-me-select-stage="'+index+'">Ruler '+(index===0?'A':'B')+' — '+(imperial?'Imperial':'Metric')+(activeRuler===index?' • selected':'')+'</button>')+'</div>'+
      '<div class="gd-ruler'+(frozen?' is-frozen':' is-interactive')+'" id="'+rulerId+'" data-me-ruler-index="'+index+'" data-me-scale="'+state.scale+'" data-me-target-cm="'+(primary&&challenge?.mode==='standard'&&challenge.type==='place-mark'?challenge.targetCm:'')+'" aria-label="'+(imperial?'12 inch':'30 centimetre')+' ruler">'+ticksForScale(state.scale)+
        secondaryMarker+
        '<span class="gd-ruler-marker is-interactive'+(frozen?' is-frozen':'')+'" id="'+markerId+'" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="'+(imperial?'12':'30')+'" aria-valuenow="'+(imperial?decimalInches(state.cm):cmText(state.cm))+'" aria-valuetext="'+(imperial?imperialAria(state.cm):cmText(state.cm)+' centimetres')+'" style="left:'+(state.cm/maximum*100)+'%">'+
          (mainLabel?'<span class="gd-ruler-marker-label">'+mainLabel+'</span>':'')+
        '</span>'+
      '</div>'+
      (primary&&challenge?.mode==='standard'&&!challenge.revealed?'':'<div class="gd-fdp-readout">'+values.map(item=>'<div class="gd-fdp-value"><span>'+item[0]+'</span><strong data-me-readout-value>'+(hidden?'?':item[1])+'</strong></div>').join('')+'</div>')+
    '</section>';
  }
  function draw(){
    if(challenge?.angleMeasurement){const stage=q('#gd-stage'),pupil=G.angleMeasurement.pupilSpec(challenge,{getAttempt:()=>angleAttempt});stage.innerHTML=CK.bannerHtml(challenge,{label:'Angle challenge',pupil,actions:challengeActions()})+'<div class="gd-ag-visual" data-me-angle-stage="1"></div>';G.angleMeasurement.mount(q('[data-me-angle-stage]',stage),challenge,{getAttempt:()=>angleAttempt,setAttempt:v=>{angleAttempt=v},onChange:()=>CK.refreshModelPupil(challenge)});bindChallengeStageActions();return}
    updateChallengeAnswer();
    const banner=challenge&&CK?CK.bannerHtml(challenge,{label:'Measurement challenge',pupil:(challenge.type==='place-mark'?CK.pupilSpec('model',{check:()=>Math.abs(cm-challenge.targetCm)<1e-8}):challenge.type==='unit-misconception'?CK.pupilSpec('choice',{choices:['Yes','No'],expected:challenge.answer.startsWith('Yes')?'Yes':'No',explain:true}):CK.pupilSpec('unit',{unit:challenge.type==='cm-to-mm'?'mm':challenge.type==='cm-to-m'?'m':'cm'})),actions:challenge.mode==='standard'?challengeActions():[{action:'end',label:'End challenge'}]}):'';
    if(challenge?.mode==='standard'&&challenge.measurement){q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-me-drawing"></div>';mountMeasureDrawing(q('.gd-me-drawing',q('#gd-stage')),challenge);bindChallengeStageActions();return}
    const targetStatus='';
    const states=challenge?[rulerState(0)]:[rulerState(0),...(secondRuler?[rulerState(1)]:[])];
    const syncReadout=!challenge&&secondRuler&&syncRulers
      ?'<div class="gd-ruler-sync-readout"><span>Linked length</span><strong>'+cmText(cm)+' cm ↔ '+inchText(cm)+' in</strong></div>':'';
    q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-measurement-direct">'+
      '<div class="gd-ruler-stack">'+states.map((state,index)=>rulerCardMarkup(index,state)).join('')+'</div>'+
      syncReadout+targetStatus+
    '</div>';
    bindRulers();bindChallengeStageActions();
    const slider=q('#me-cm',q('#gd-controls'));if(slider)slider.value=selectedSliderValue();
  }

  setPanels(controlsHtml(),'');
  bindControls();
  draw();
  G.publishingLive=()=>{if(challenge&&challenge.mode!=='custom')return null;return G.publishing.captureLiveDiagram(pupil=>pupil?rulerExportSvg({pupil:true}):exploreRulersExportSvg(),challenge,responseLines)};
  G.lessonState?.register('measurement',()=>({diagram:snapshot(),challenge,beforeChallenge,generationSettings:{...generationSettings},angleLevel,angleAttempt,pupil:CK?.capturePupil?.(challenge),controlTab,challengeTab,challengeCategory,challengeType,exportMode,responseLines,challengeHistory:historySnapshot()}),saved=>{
    restoreSnapshot(saved.diagram);angleLevel=['easy','medium','hard'].includes(saved.angleLevel)?saved.angleLevel:'medium';angleAttempt=Number.isFinite(saved.angleAttempt)?saved.angleAttempt:null;const cfg=meSettings(saved);generationSettings={precision:cfg.precision,maxCm:cfg.maxCm};challenge=saved.challenge?CK.normalise(saved.challenge):null;beforeChallenge=saved.beforeChallenge||null;
    if(Object.prototype.hasOwnProperty.call(saved,'controlTab'))controlTab=saved.controlTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeTab'))challengeTab=saved.challengeTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeCategory'))challengeCategory=saved.challengeCategory;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeType'))challengeType=saved.challengeType;
    if(Object.prototype.hasOwnProperty.call(saved,'exportMode'))exportMode=saved.exportMode;
    if(Object.prototype.hasOwnProperty.call(saved,'responseLines'))responseLines=saved.responseLines;
    CK?.restorePupil?.(challenge,saved.pupil);restoreHistory(saved.challengeHistory);renderControls();draw();
  });

}

// The Randomiser is an illustration source, not a question generator.
if(G.publishing)G.publishing.register('randomiser',{
 label:'Dice, spinner & randomiser',types:()=>[],
 title:item=>({dice:'Dice result',spinner:'Spinner result',number:'Random number',card:'Playing card'})[item.data.mode]||'Randomiser illustration',
 capture(model,svg){
   if(!svg)throw Error('The randomiser illustration is not ready.');
   return [G.publishing.record('randomiser','diagram',{mode:model.mode,svg})];
 },
 render(item){return new DOMParser().parseFromString(item.data.svg,'image/svg+xml').documentElement}
});
function randomiser(){
  const X=G.exportTools;
  let result='',diceValues=[],spinnerRotation=0,spinnerKind='colours',customSpinnerText='1\n2\n3\n4',busy=false,finishTimer=null;
  const COLOUR_SPINNER=[
    {label:'Red',colour:'#df4f4f',ink:'#ffffff'},
    {label:'Blue',colour:'#3976d3',ink:'#ffffff'},
    {label:'Green',colour:'#399b64',ink:'#ffffff'},
    {label:'Yellow',colour:'#f4cc45',ink:'#273e44'}
  ];
  const CUSTOM_WHEEL_COLOURS=['#b9ded8','#f2cf78','#a9c8ec','#efb0a7','#c9b7e8','#b9ddb3','#efc18e','#e7b5cf'];
  const OPPOSITE={1:6,6:1,2:5,5:2,3:4,4:3};
  function motionMs(){return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches?40:1250}
  function customChoices(){return String(customSpinnerText||'').split(/\n|,/).map(x=>x.trim()).filter(Boolean).slice(0,16)}
  function wheelSegments(){
    if(spinnerKind==='colours')return COLOUR_SPINNER.map(x=>({...x}));
    return customChoices().map((label,i)=>({label,colour:CUSTOM_WHEEL_COLOURS[i%CUSTOM_WHEEL_COLOURS.length],ink:'#30484f'}));
  }
  function pipFace(value){
    const maps={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]},on=new Set(maps[value]||[]);
    return '<span class="gd-die-pips" aria-hidden="true">'+Array.from({length:9},(_,i)=>'<i'+(on.has(i+1)?' class="is-on"':'')+'></i>').join('')+'</span>';
  }
  function cubeFace(pos,value){return '<span class="gd-die-face gd-die-face--'+pos+'" data-ra-face-value="'+value+'">'+pipFace(value)+'</span>'}
  function d6Faces(value){
    const front=clamp(Math.round(Number(value)||1),1,6),back=OPPOSITE[front];
    const remaining=[1,2,3,4,5,6].filter(v=>v!==front&&v!==back);
    const top=remaining[0],bottom=OPPOSITE[top],right=remaining.find(v=>v!==bottom),left=OPPOSITE[right];
    return{front,back,right,left,top,bottom};
  }
  function dieHtml(value,sides,index,rolling){
    if(sides===6){
      const faces=d6Faces(value),turns=720+index*90;
      return '<div class="gd-die-space" aria-label="Die '+(index+1)+': '+value+'"><div class="gd-die-cube'+(rolling?' is-rolling':'')+'" data-ra-die="'+index+'" data-ra-final-value="'+value+'" style="--ra-start-x:'+(turns+140)+'deg;--ra-start-y:'+(turns+230)+'deg">'+
        cubeFace('front',faces.front)+cubeFace('back',faces.back)+cubeFace('right',faces.right)+cubeFace('left',faces.left)+cubeFace('top',faces.top)+cubeFace('bottom',faces.bottom)+'</div></div>';
    }
    return '<div class="gd-poly-die gd-poly-die--d'+sides+(rolling?' is-rolling':'')+'" style="--ra-delay:'+(index*45)+'ms" aria-label="D'+sides+' die '+(index+1)+': '+value+'"><strong>'+value+'</strong><small>d'+sides+'</small></div>';
  }
  function stageAction(mode,working=false){
    const label=working?(mode==='spinner'?'Spinning…':mode==='dice'?'Rolling…':actionLabel(mode)):actionLabel(mode);
    return '<button class="gd-btn gd-btn--primary gd-random-stage-action" type="button" data-ra-stage-go'+(working?' disabled':'')+'>'+label+'</button>';
  }
  function diceStage(rolling=false){
    const count=clamp(num(q('#ra-count')?.value,2),1,8),sides=clamp(num(q('#ra-sides')?.value,6),2,100),hasResult=diceValues.length===count,vals=hasResult?diceValues:Array.from({length:count},()=>1),total=vals.reduce((a,b)=>a+b,0);
    const resultText=hasResult?vals.join(' + ')+(vals.length>1?' = '+total:''):'Press Roll';
    return '<div class="gd-vis gd-randomiser-stage"><div class="gd-dice-table"><div class="gd-dice-set '+(count>4?'is-many':'')+'">'+vals.map((v,i)=>dieHtml(v,sides,i,rolling)).join('')+'</div>'+
      '<div class="gd-random-result" aria-live="polite"><span>'+(rolling?'Rolling…':'Result')+'</span><strong data-ra-result>'+(rolling?'—':esc(resultText))+'</strong></div></div>'+stageAction('dice',rolling)+'</div>';
  }
  function wheelMarkup(segments,rotation,label,working=false){
    const list=segments.length?segments:[{label:spinnerKind==='colours'?'Red':'Add choices',colour:'#c9ded9',ink:'#30484f'}],n=Math.max(1,list.length),step=360/n;
    const stops=list.map((item,i)=>item.colour+' '+(i*step)+'deg '+((i+1)*step)+'deg').join(',');
    const settled=((rotation%360)+360)%360;
    const labels=working?'':list.map((item,i)=>{
      const angle=((i+.5)*step+settled)%360,rad=angle*Math.PI/180,x=50+Math.sin(rad)*31,y=50-Math.cos(rad)*31;
      return '<span class="gd-spinner-label" data-ra-segment-label="'+esc(item.label)+'" style="left:'+x.toFixed(2)+'%;top:'+y.toFixed(2)+'%;--ra-label-colour:'+item.ink+'"><span>'+esc(item.label)+'</span></span>';
    }).join('');
    const chosen=list.find(x=>x.label===label),swatch=spinnerKind==='colours'&&chosen?'<i class="gd-spinner-result-swatch" style="--ra-result-colour:'+chosen.colour+'" aria-hidden="true"></i>':'';
    return '<div class="gd-vis gd-randomiser-stage"><div class="gd-spinner-layout"><div class="gd-spinner-shell"><div class="gd-spinner-pointer" aria-hidden="true"></div>'+
      '<div class="gd-spinner-wheel gd-spinner-wheel--'+spinnerKind+'" id="ra-wheel" data-ra-spinner-kind="'+spinnerKind+'" style="--ra-wheel:'+stops+';transform:rotate('+rotation+'deg)"><span class="gd-spinner-hub" aria-hidden="true"></span></div><div class="gd-spinner-label-layer" aria-hidden="'+(working?'true':'false')+'">'+labels+'</div></div>'+
      '<div class="gd-spinner-choice"><span>Selected</span><div class="gd-spinner-result-line">'+swatch+'<strong data-ra-result aria-live="polite">'+esc(label||'Press Spin')+'</strong></div><small>'+n+' choice'+(n===1?'':'s')+'</small></div></div>'+stageAction('spinner',working)+'</div>';
  }
  function cardStage(){const value=result||'—',red=/[♥♦]/.test(value);return '<div class="gd-vis gd-randomiser-stage"><div class="gd-playing-card'+(red?' is-red':'')+'" aria-live="polite"><span>'+esc(value)+'</span><strong>'+esc(value)+'</strong><span>'+esc(value)+'</span></div>'+stageAction('card')+'</div>'}
  function numberStage(){return '<div class="gd-vis gd-randomiser-stage"><div class="gd-random-number"><span>Random number</span><strong aria-live="polite">'+esc(result||'—')+'</strong></div>'+stageAction('number')+'</div>'}
  function show(mode=q('#ra-mode').value,rolling=false){
    const stage=q('#gd-stage');if(!stage)return;
    if(mode==='dice')stage.innerHTML=diceStage(rolling);
    else if(mode==='spinner')stage.innerHTML=wheelMarkup(wheelSegments(),spinnerRotation,rolling?'Spinning…':(result||'Press Spin'),rolling);
    else if(mode==='card')stage.innerHTML=cardStage();
    else stage.innerHTML=numberStage();
    const stageGo=q('[data-ra-stage-go]',stage);if(stageGo&&!stageGo.disabled)stageGo.onclick=generate;
  }
  function actionLabel(mode){return mode==='dice'?'Roll dice':mode==='spinner'?'Spin wheel':mode==='number'?'Pick number':'Draw card'}
  function spinnerControls(){
    const kind=field('Spinner mode','<select class="gd-select" id="ra-spinner-kind"><option value="colours"'+(spinnerKind==='colours'?' selected':'')+'>Colours</option><option value="custom"'+(spinnerKind==='custom'?' selected':'')+'>Custom words / numbers</option></select>');
    if(spinnerKind==='colours')return kind+'<p class="gd-help">Colour mode uses four matching segments: red, blue, green and yellow. The result repeats the same colour and name.</p>';
    return kind+field('Wheel choices','<textarea class="gd-textarea" id="ra-choices" rows="6" maxlength="320">'+esc(customSpinnerText)+'</textarea>','One choice per line or separated by commas. Up to 16 choices.')+
      '<p class="gd-help">Custom choices use colourful non-semantic segments: colour helps separate choices but does not name the answer.</p>';
  }
  function draw(){
    const mode=q('#ra-mode').value;busy=false;clearTimeout(finishTimer);finishTimer=null;let controls='';
    if(mode==='dice')controls=field('Number of dice','<input class="gd-input" id="ra-count" type="number" min="1" max="8" value="2">')+
      field('Sides','<select class="gd-select" id="ra-sides"><option value="6">6 · standard dice</option><option value="4">4</option><option value="8">8</option><option value="10">10</option><option value="12">12</option><option value="20">20</option></select>')+
      '<p class="gd-help">Six-sided dice are full 3D cubes with six pip faces. They tumble, then settle with the rolled face clearly visible.</p>';
    if(mode==='spinner')controls=spinnerControls();
    if(mode==='number')controls=field('Minimum','<input class="gd-input" id="ra-min" type="number" value="1">')+field('Maximum','<input class="gd-input" id="ra-max" type="number" value="100">');
    if(mode==='card')controls='<p class="gd-help">Draw from a standard 52-card deck.</p>';
    q('#ra-extra').innerHTML=controls;
    const go=q('#ra-go');if(go){go.textContent=actionLabel(mode);go.disabled=false}
    if(mode==='dice'){
      q('#ra-count').oninput=()=>{diceValues=[];result='';show('dice')};
      q('#ra-sides').onchange=()=>{diceValues=[];result='';show('dice')};
    }
    if(mode==='spinner'){
      const kind=q('#ra-spinner-kind');if(kind)kind.onchange=()=>{spinnerKind=kind.value==='custom'?'custom':'colours';result='';spinnerRotation=0;draw()};
      const choices=q('#ra-choices');if(choices)choices.oninput=()=>{customSpinnerText=choices.value;result='';spinnerRotation=0;show('spinner')};
    }
    show(mode);
  }
  function finish(label,mode){
    busy=false;result=label;
    const go=q('#ra-go');if(go){go.disabled=false;go.textContent=actionLabel(mode)}
    if(mode==='dice'||mode==='spinner'){show(mode,false);return}
    const stage=q('#gd-stage'),out=q('[data-ra-result]',stage);if(out)out.textContent=label;
    qa('.is-rolling',stage).forEach(el=>el.classList.remove('is-rolling'));
    const stageGo=q('[data-ra-stage-go]',stage);if(stageGo){stageGo.disabled=false;stageGo.textContent=actionLabel(mode);stageGo.onclick=generate}
  }
  function rollDice(){
    const count=clamp(num(q('#ra-count').value,2),1,8),sides=clamp(num(q('#ra-sides').value,6),2,100);
    diceValues=Array.from({length:count},()=>1+Math.floor(Math.random()*sides));
    const total=diceValues.reduce((a,b)=>a+b,0),label=diceValues.join(' + ')+(count>1?' = '+total:'');
    show('dice',true);
    finishTimer=setTimeout(()=>finish(label,'dice'),motionMs());
  }
  function spinWheel(){
    const segments=wheelSegments();if(!segments.length){busy=false;const go=q('#ra-go');if(go){go.disabled=false;go.textContent=actionLabel('spinner')}result='Add choices';show('spinner');return}
    const selected=Math.floor(Math.random()*segments.length),step=360/segments.length,desired=(90-(selected+.5)*step+360)%360,current=((spinnerRotation%360)+360)%360,delta=(desired-current+360)%360,start=spinnerRotation;
    spinnerRotation=start+(4+Math.floor(Math.random()*3))*360+delta;
    const label=segments[selected].label;
    q('#gd-stage').innerHTML=wheelMarkup(segments,start,'Spinning…',true);
    requestAnimationFrame(()=>{const wheel=q('#ra-wheel');if(wheel){wheel.classList.add('is-spinning');wheel.style.transform='rotate('+spinnerRotation+'deg)'}});
    finishTimer=setTimeout(()=>finish(label,'spinner'),motionMs());
  }
  function pickNumber(){let a=num(q('#ra-min').value,1),b=num(q('#ra-max').value,100);if(a>b)[a,b]=[b,a];result=String(Math.floor(a+Math.random()*(b-a+1)));show('number')}
  function drawCard(){const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],suits=['♠','♥','♦','♣'];result=ranks[Math.floor(Math.random()*ranks.length)]+suits[Math.floor(Math.random()*suits.length)];show('card')}
  function generate(){
    if(busy)return;
    const mode=q('#ra-mode').value;busy=true;
    const go=q('#ra-go');if(go){go.disabled=true;go.textContent=mode==='spinner'?'Spinning…':mode==='dice'?'Rolling…':actionLabel(mode)}
    if(mode==='dice'){rollDice();return}
    if(mode==='spinner'){spinWheel();return}
    busy=false;if(go)go.disabled=false;
    if(mode==='number')pickNumber();else drawCard();
  }
  function raSvgEl(name,attrs={},text=''){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if(text!==''&&text!=null)el.textContent=String(text);
    return el;
  }
  function paperSvg(){
    const mode=q('#ra-mode')?.value||'dice',width=760,height=320;
    const svg=raSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Randomiser result'});
    const title=mode==='dice'?'Dice result':mode==='spinner'?'Spinner result':mode==='number'?'Random number':'Playing card';
    svg.appendChild(raSvgEl('text',{x:32,y:38,'font-family':'Arial,sans-serif','font-size':20,'font-weight':850,fill:'#334a52'},title));
    if(mode==='dice'){
      const count=clamp(num(q('#ra-count')?.value,2),1,8),vals=diceValues.length===count?diceValues:Array.from({length:count},()=>null);
      const gap=14,size=Math.min(86,(width-64-gap*(count-1))/count),totalW=count*size+(count-1)*gap,start=(width-totalW)/2,y=90;
      vals.forEach((value,i)=>{
        const x=start+i*(size+gap);
        svg.appendChild(raSvgEl('rect',{x,y,width:size,height:size,rx:14,fill:'#ffffff',stroke:'#758a90','stroke-width':2}));
        svg.appendChild(raSvgEl('text',{x:x+size/2,y:y+size/2+10,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':30,'font-weight':850,fill:'#30484f'},value==null?'?':String(value)));
      });
      if(diceValues.length===count){
        const total=diceValues.reduce((a,b)=>a+b,0);
        svg.appendChild(raSvgEl('text',{x:width/2,y:245,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':22,'font-weight':800,fill:'#176c65'},diceValues.join(' + ')+(count>1?' = '+total:'')));
      }
    }else if(mode==='spinner'){
      const segments=wheelSegments(),cx=235,cy=168,r=100,n=Math.max(1,segments.length),step=Math.PI*2/n;
      svg.appendChild(raSvgEl('circle',{cx,cy,r,fill:'#ffffff',stroke:'#74898f','stroke-width':2}));
      segments.forEach((segment,i)=>{
        const angle=-Math.PI/2+(i+.5)*step,x2=cx+Math.cos(-Math.PI/2+i*step)*r,y2=cy+Math.sin(-Math.PI/2+i*step)*r;
        svg.appendChild(raSvgEl('line',{x1:cx,y1:cy,x2,y2,stroke:'#9caeb2','stroke-width':1.5}));
        const tx=cx+Math.cos(angle)*66,ty=cy+Math.sin(angle)*66;
        svg.appendChild(raSvgEl('text',{x:tx,y:ty+4,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':12,'font-weight':750,fill:'#40565d'},segment.label.slice(0,14)));
      });
      svg.appendChild(raSvgEl('text',{x:430,y:135,'font-family':'Arial,sans-serif','font-size':14,'font-weight':700,fill:'#73858a'},'Selected'));
      svg.appendChild(raSvgEl('text',{x:430,y:175,'font-family':'Arial,sans-serif','font-size':30,'font-weight':850,fill:'#176c65'},result||'—'));
    }else if(mode==='card'){
      svg.appendChild(raSvgEl('rect',{x:290,y:70,width:180,height:210,rx:18,fill:'#ffffff',stroke:'#758a90','stroke-width':2}));
      svg.appendChild(raSvgEl('text',{x:380,y:192,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':48,'font-weight':850,fill:/[♥♦]/.test(result)?'#b24c4c':'#30484f'},result||'—'));
    }else{
      svg.appendChild(raSvgEl('rect',{x:180,y:95,width:400,height:130,rx:22,fill:'#f5f9f8',stroke:'#b8cdca','stroke-width':2}));
      svg.appendChild(raSvgEl('text',{x:380,y:178,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':52,'font-weight':850,fill:'#176c65'},result||'—'));
    }
    svg.appendChild(raSvgEl('text',{x:width-28,y:height-14,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':9,fill:'#96a4a8'},'99 Club Studio'));
    return svg;
  }
  async function exportAction(kind){
    if(!X)return;
    const mode=q('#ra-mode')?.value||'random',svg=paperSvg(),name='randomiser-'+mode;
    if(kind==='copy')await X.copyPng(svg,{transparent:true});
    if(kind==='png')await X.downloadPng(svg,name,2,{transparent:true});
    if(kind==='svg')X.downloadSvg(svg,name);
    if(kind==='print')X.printSvg(svg,{title:'',landscape:true});
  }

  setPanels(field('Tool','<select class="gd-select" id="ra-mode"><option value="dice">Dice</option><option value="spinner">Spinner wheel</option><option value="number">Random number</option><option value="card">Playing card</option></select>')+'<div id="ra-extra"></div>'+btn('Roll dice','ra-go',true)+
    '<div hidden><button id="ra-paper-export" type="button">Export</button><button id="ra-copy" type="button">Copy</button><button id="ra-png" type="button">PNG</button><button id="ra-svg" type="button">SVG</button><button id="ra-print" type="button">Print</button></div>','');
  q('#ra-mode').onchange=()=>{result='';diceValues=[];spinnerRotation=0;draw()};
  q('#ra-go').onclick=generate;
  q('#ra-paper-export').onclick=()=>{};
  q('#ra-copy').onclick=()=>exportAction('copy');
  q('#ra-png').onclick=()=>exportAction('png');
  q('#ra-svg').onclick=()=>exportAction('svg');
  q('#ra-print').onclick=()=>exportAction('print');
  draw();
  G.publishingCurrent=()=>{
    if(busy)throw Error('Finish rolling or spinning before publishing.');
    return new XMLSerializer().serializeToString(paperSvg());
  };
  G.lessonState?.register('randomiser',()=>{
    if(busy)throw new Error('Finish rolling or spinning before saving.');
    return {mode:q('#ra-mode').value,count:q('#ra-count')?.value,sides:q('#ra-sides')?.value,min:q('#ra-min')?.value,max:q('#ra-max')?.value,result,diceValues,spinnerRotation,spinnerKind,customSpinnerText};
  },saved=>{
    q('#ra-mode').value=['dice','spinner','number','card'].includes(saved.mode)?saved.mode:'dice';
    spinnerKind=saved.spinnerKind==='custom'?'custom':'colours';customSpinnerText=String(saved.customSpinnerText||'').slice(0,320);
    result=String(saved.result||'');diceValues=Array.isArray(saved.diceValues)?saved.diceValues.slice(0,8):[];spinnerRotation=Number(saved.spinnerRotation)||0;draw();
    for(const key of ['count','sides','min','max']){const el=q('#ra-'+key);if(el&&saved[key]!=null)el.value=saved[key]}show(q('#ra-mode').value);
  });
}


const NM_PAPER_TYPES=[
 {id:'missing-weight',label:'Missing number'},{id:'choose-relation',label:'Compare'},
 {id:'find-difference',label:'Difference'},{id:'make-balance',label:'Make it balance'},
 {id:'same-to-both',label:'Same to both'},{id:'spot-false-equality',label:'Spot the mistake'}
];
function nmPaperSettings(model={}){
 const raw=model.session?.generator?.difficulty||model.difficulty||model.settings?.difficulty;
 return {difficulty:['easy','medium','hard'].includes(raw)?raw:'easy',responseLines:clamp(Math.round(Number(model.responseLines??model.session?.engine?.responseLines??model.settings?.responseLines)||1),1,4)};
}
function nmFlatTopology(diagram){return {roots:{left:(diagram.left||[]).map(x=>({kind:'tile',id:String(x.id)})),right:(diagram.right||[]).map(x=>({kind:'tile',id:String(x.id)}))},blankIds:[],nextBranch:1}}
function nmPaperGenerate(type,settings={},rng=Math.random){
 const config=nmPaperSettings(settings);
 if(!NM_PAPER_TYPES.some(t=>t.id===type))throw Error('Unknown Number Mobile challenge.');
 // The live same-to-both activity is the direct equality task at every level.
 const level=type==='same-to-both'?'easy':config.difficulty;
 const diagram={left:[],right:[],showTotals:true,nextId:1,selectedId:null},topology={roots:{left:[],right:[]},blankIds:[],nextBranch:1};
 const r=(lo,hi)=>lo+Math.floor(rng()*(hi-lo+1)),coin=()=>rng()<.5;
 const tile=(side,value,hidden=false)=>{const id=diagram.nextId++;diagram[side].push({id,value,hidden});return {kind:'tile',id:String(id)}};
 const put=(side,value,hidden=false)=>{const node=tile(side,value,hidden);topology.roots[side].push(node);return node};
 const split=(sum,count)=>{const out=[];for(let i=1;i<count;i++){const v=r(2,sum-2*(count-i));out.push(v);sum-=v}out.push(sum);return out};
 const branch=(side,L,R,hideSide='',hideIndex=-1)=>{
   const n={kind:'branch',id:'b'+topology.nextBranch++,left:L.map((v,i)=>tile(side,v,hideSide==='left'&&i===hideIndex)),right:R.map((v,i)=>tile(side,v,hideSide==='right'&&i===hideIndex))};
   topology.roots[side].push(n);return n;
 };
 const balanced=(side,sum)=>branch(side,split(sum,2),[sum]);
 const hiddenBranch=(side,sum,hard=false)=>{
   const hiddenSide=hard&&coin()?'right':'left',knownCount=hard?r(1,2):1,otherCount=hard?r(1,3):1;
   const missing=r(Math.min(5,sum-2*knownCount),sum-2*knownCount),hidden=[missing,...split(sum-missing,knownCount)],other=split(sum,otherCount);
   return hiddenSide==='left'?branch(side,hidden,other,'left',0):branch(side,other,hidden,'right',0);
 };
 let prompt='',answer='',delta=null;
 if(level==='easy'){
   if(type==='missing-weight'){const a=r(4,12),b=r(3,10);put('left',a);put('left',b,true);put('right',a+b);prompt='The balance is equal. What value is hidden by the question mark?';answer=String(b)}
   else if(type==='choose-relation'){const l=r(8,18),right=l+r(-1,1)*r(2,8);put('left',l);put('right',right);prompt='Which symbol makes this comparison correct: <, > or = ?';answer=l===right?'=':l>right?'>':'<'}
   else if(type==='find-difference'){const small=r(8,20),gap=r(3,10),heavy=coin()?'left':'right';put(heavy,small+gap);put(heavy==='left'?'right':'left',small);prompt='What is the difference between the two sides?';answer=String(gap)}
   else if(type==='make-balance'){const a=r(5,12),b=r(2,7),gap=r(2,6);put('left',a);put('left',b);put('right',a+b-gap);prompt='How much must be added to the lighter main side to balance the main bar?';answer=String(gap)}
   else if(type==='same-to-both'){const base=r(5,12);delta=r(2,6);put('left',base);put('right',base);prompt='Add '+delta+' to both sides. What happens to the equality?';answer='It stays balanced.'}
   else {const a=r(4,10),b=r(3,8),wrong=a+b+r(2,6);put('left',a);put('left',b);put('right',wrong);prompt='A pupil says these two sides are equal. Are they correct? Explain.';answer='No. '+(a+b)+' is not equal to '+wrong+'.'}
 }else if(type==='missing-weight'){
   const sum=level==='hard'?r(14,24):r(8,13);hiddenBranch('left',sum,level==='hard');
   if(level==='hard')hiddenBranch('right',sum,true);else put('right',2*sum);
   prompt=level==='hard'?'Every bar is balanced. Find both missing numbers. Use the two smaller balances before checking the main bar.':'Every bar is balanced. Work out the missing number in the smaller hanging balance.';
   answer=[...diagram.left,...diagram.right].filter(x=>x.hidden).map(x=>x.value).join(' and ');
 }else{
   const side=type==='make-balance'&&coin()?'right':'left',other=side==='left'?'right':'left';
   const sum=r(9,13),gap=r(2,5);
   balanced(side,sum);
   if(level==='hard')balanced(other,type==='find-difference'?sum-gap:sum+gap);
   else put(other,2*sum+(type==='find-difference'?-gap:gap));
   const L=diagram.left.reduce((a,x)=>a+x.value,0),R=diagram.right.reduce((a,x)=>a+x.value,0);
   if(type==='choose-relation'){prompt='Compare the two main sides. Use the hanging balance'+(level==='hard'?'s':'')+' to decide which side is heavier.';answer=L>R?'Left side':'Right side'}
   else if(type==='find-difference'){prompt='Find the difference between the two main sides. Work through the hanging balance'+(level==='hard'?'s':'')+' first.';answer=String(Math.abs(L-R))}
   else if(type==='make-balance'){prompt='How much must be added to the lighter main side to balance the main bar?';answer=String(Math.abs(L-R))}
   else {prompt='A pupil says the whole mobile is balanced. Are they correct? Explain.';answer='No. The left side totals '+L+' and the right side totals '+R+'.'}
 }
 const challenge={type,prompt,answer,targetDelta:delta};
 return {type,settings:config,difficulty:level,diagram,topology,challenge};
}
function nmPaperCapture(model){
 const session=model.session,engine=session?.engine?.challenge,spec=session?.generator?.spec;
 if(engine?.mode==='custom'&&!spec)throw Error('Finish or exit the custom Number Mobile challenge before publishing.');
 const settings=nmPaperSettings(model);
 const initial=engine?.mode==='standard'&&engine.initialState;
 const diagram=JSON.parse(JSON.stringify(initial||model.diagram)),topology=JSON.parse(JSON.stringify(initial?nmFlatTopology(diagram):model.topology||nmFlatTopology(diagram)));
 const challenge=engine?{type:spec?.type||engine.type,prompt:spec?.prompt||engine.prompt,answer:spec?.answer||engine.answer,targetDelta:engine.targetDelta??null}:null;
 if(spec?.answerByToken)for(const token of [...diagram.left,...diagram.right])if(Object.prototype.hasOwnProperty.call(spec.answerByToken,String(token.id))){token.hidden=true;token.value=spec.answerByToken[String(token.id)]}
 return {type:challenge?.type,settings,difficulty:spec?.difficulty||(engine?'easy':settings.difficulty),diagram,topology,challenge};
}
function nmPaperUnknowns(data){
 const tokens=new Map([...data.diagram.left,...data.diagram.right].map(x=>[String(x.id),x])),out=[];
 const visit=nodes=>{for(const n of nodes){if(n.kind==='branch'){visit(n.left);visit(n.right)}else if(tokens.get(String(n.id))?.hidden)out.push(tokens.get(String(n.id)))}};
 visit(data.topology.roots.left);visit(data.topology.roots.right);return out;
}
function nmPaperSummary(data){
 const unknowns=nmPaperUnknowns(data);
 if(data.type==='missing-weight'&&unknowns.length>1)return unknowns.map((x,i)=>String.fromCharCode(65+i)+' = '+x.value).join('; ');
 if(data.type==='same-to-both'&&Number.isFinite(data.challenge.targetDelta)){
   const l=data.diagram.left.reduce((a,x)=>a+x.value,0),v=data.challenge.targetDelta;
   return l+' + '+v+' = '+(l+v)+' on both sides. It stays balanced.';
 }
 return data.challenge.answer;
}
function nmPaperRender(data,teacher=false,graphicOnly=false){
 const c=data.challenge,model=data.diagram,roots=JSON.parse(JSON.stringify(data.topology.roots)),tokens=new Map([...model.left,...model.right].map(x=>[String(x.id),x]));
 if(teacher&&c?.type==='same-to-both'&&Number.isFinite(c.targetDelta)){
   for(const side of ['left','right']){const id='added-'+side;tokens.set(id,{id,value:c.targetDelta,hidden:false});roots[side].push({kind:'tile',id})}
 }
 const unknowns=nmPaperUnknowns(data),labels=new Map(unknowns.map((x,i)=>[String(x.id),String.fromCharCode(65+i)])),blankIds=new Set(data.topology.blankIds||[]);
 const tileW=86,tileH=54,gap=16,branchGap=32,hang=34;
 const sum=nodes=>nodes.reduce((a,n)=>a+(n.kind==='branch'?sum(n.left)+sum(n.right):Number(tokens.get(String(n.id))?.value)||0),0);
 const listW=nodes=>Math.max(tileW,nodes.reduce((a,n)=>a+nodeW(n),0)+Math.max(0,nodes.length-1)*gap);
 const sideW=(L,R)=>Math.max(listW(L),listW(R));
 const nodeW=n=>n.kind==='branch'?2*sideW(n.left,n.right)+branchGap:tileW;
 const listH=nodes=>Math.max(tileH,...nodes.map(n=>n.kind==='branch'?hang+listH([...n.left,...n.right])+12:tileH));
 const rootW=2*sideW(roots.left,roots.right)+branchGap,W=Math.max(400,rootW+48),contentH=hang+listH([...roots.left,...roots.right])+32,H=contentH+(teacher||!c?58:36);
 const el=(name,attrs={},value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n};
 const svg=el('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Number Mobile with hanging balances'});
 const add=(name,attrs,value)=>svg.appendChild(el(name,attrs,value));
 const line=(x1,y1,x2,y2,w=2)=>add('line',{x1,y1,x2,y2,stroke:'#52666d','stroke-width':w,'stroke-linecap':'round'});
 const text=(x,y,value,attrs={})=>add('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':21,'font-weight':700,fill:'#304b52',...attrs},value);
 add('rect',{width:W,height:H,fill:'#fff'});
 function drawList(nodes,cx,y){
   let x=cx-listW(nodes)/2;
   for(const n of nodes){const w=nodeW(n),center=x+w/2;drawNode(n,center,y);x+=w+gap}
 }
 function drawNode(n,x,y){
   if(n.kind==='branch'){drawBar(n.left,n.right,x,y,n.id);return}
   const token=tokens.get(String(n.id));if(!token)return;
   const hidden=token.hidden,tag=labels.get(String(n.id)),value=blankIds.has(String(n.id))?'□':hidden&&!teacher?'?':String(token.value);
   add('rect',{x:x-tileW/2,y,width:tileW,height:tileH,rx:7,fill:hidden?'#fff4d7':'#edf6f4',stroke:hidden?'#b49a54':'#85aaa4','stroke-width':1.5,'data-nm-paper-tile':n.id});
   text(x,y+33,value,{'data-nm-paper-value':n.id});
   if(hidden&&unknowns.length>1)text(x-tileW/2+11,y+14,tag,{'font-size':12,'text-anchor':'start','data-nm-paper-label':tag});
 }
 function drawBar(L,R,x,y,id){
   const sw=sideW(L,R),dx=(sw+branchGap)/2,lc=x-dx,rc=x+dx;
   // Use a level schematic on pupil papers: do not encode a comparison answer in the tilt.
   line(x,y,x,y+8,2);line(lc,y+8,rc,y+8,5);
   add('circle',{cx:x,cy:y+8,r:4,fill:'#52666d','data-nm-paper-bar':id});
   line(lc,y+8,lc,y+hang,2);line(rc,y+8,rc,y+hang,2);
   // The horizontal distributor makes every sibling visibly attached to the bar.
   for(const [nodes,center] of [[L,lc],[R,rc]]){
     if(nodes.length>1){let pos=center-listW(nodes)/2,centers=[];for(const n of nodes){const w=nodeW(n);centers.push(pos+w/2);pos+=w+gap}line(centers[0],y+hang-8,centers[centers.length-1],y+hang-8,2);for(const a of centers)line(a,y+hang-8,a,y+hang,2)}
     drawList(nodes,center,y+hang);
   }
 }
 drawBar(roots.left,roots.right,W/2,12,'main');
 if(teacher||!c){
   const L=sum(roots.left),R=sum(roots.right),rel=L===R?'=':L>R?'>':'<';
   if(teacher||!unknowns.length){
     text(W/2,H-31,L+' '+rel+' '+R,{'data-nm-paper-solved':'1'});
     if(c?.type==='same-to-both'&&teacher)text(W/2,H-10,'After adding to both sides',{'font-size':14,fill:'#52666d'});
     else text(W/2,H-10,'Schematic: bars drawn level',{'font-size':14,fill:'#52666d'});
   }else text(W/2,H-15,'Schematic: bars drawn level',{'font-size':14,fill:'#52666d'});
 }else text(W/2,H-15,'Schematic: bars drawn level for calculation',{'font-size':14,fill:'#52666d'});
 if(!c||graphicOnly)return svg;
 const build=c.type==='same-to-both',reason=c.type==='spot-false-equality',lines=Math.max(data.settings.responseLines,reason||build?3:1);
 return G.exportTools.composeWorksheetCardSvg(svg,{title:NM_PAPER_TYPES.find(t=>t.id===c.type)?.label||'Number Mobile',prompt:c.prompt,responseMode:c.type==='missing-weight'?'none':lines>1?'lines':'box',responseLabel:reason?'Explain your thinking':'Answer',responseLines:lines,paperStyle:'plain',answer:nmPaperSummary(data),showAnswer:teacher,diagramMaxHeight:420});
}
G.numberMobilePaperModel={settings:nmPaperSettings,types:()=>NM_PAPER_TYPES,generate:nmPaperGenerate,capture:nmPaperCapture,render:nmPaperRender};
if(G.publishing)G.publishing.register('balance',{
 label:'Number mobile balance',types:()=>NM_PAPER_TYPES,
 title:item=>item.kind==='diagram'?'Number Mobile illustration':NM_PAPER_TYPES.find(t=>t.id===item.data.type)?.label||'Number Mobile',
 signature:d=>{const tokens=new Map([...d.diagram.left,...d.diagram.right].map(x=>[String(x.id),x]));const shape=nodes=>nodes.map(n=>n.kind==='branch'?[shape(n.left),shape(n.right)]:tokens.get(String(n.id))?.hidden?'?':tokens.get(String(n.id))?.value);return JSON.stringify([d.type,d.challenge.prompt,shape(d.topology.roots.left),shape(d.topology.roots.right)])},
 recipe:(model,type)=>({type,settings:nmPaperSettings(model)}),
 generate(recipe,rng){const ids=NM_PAPER_TYPES.map(t=>t.id);return nmPaperGenerate(recipe.type==='all'?ids[Math.floor(rng()*ids.length)]:recipe.type,recipe.settings,rng)},
 capture(model){const d=nmPaperCapture(model);return [G.publishing.record('balance',d.challenge?'challenge':'diagram',d,d.challenge?{type:d.type,settings:d.settings}:null)]},
 answerSummary:item=>nmPaperSummary(item.data),
 answerGraphic:item=>nmPaperRender(item.data,true,true),
 answerNote:item=>{const d=item.data;if(d.type==='missing-weight')return 'Each missing box must have its own correct value. Each smaller bar balances independently before checking the main bar.';if(d.type==='same-to-both')return 'Accept equivalent explanations that adding the same amount to equal sides preserves equality.';if(d.type==='spot-false-equality')return 'Accept equivalent reasoning comparing the total weights of the main sides, including the whole contribution of each hanging branch.';if(d.type==='make-balance')return 'Add the stated amount to the lighter main side without disturbing the smaller balances.';return ''},
 render(item,teacher){return nmPaperRender(item.data,teacher)}
});

function balanceTool(){
  const CK=G.challengeKit,X=G.exportTools;
  let left=[
    {id:1,value:8,hidden:false},
    {id:2,value:4,hidden:false}
  ];
  let right=[{id:3,value:12,hidden:false}];
  let nextId=4,selectedId=1,showTotals=true,drag=null;
  const undoStack=[],redoStack=[];
  const CHALLENGE_CATEGORIES=[
    {id:'read',label:'Read & compare'},
    {id:'build',label:'Balance it'},
    {id:'reason',label:'Reasoning'}
  ];
  const CHALLENGE_TEMPLATES=[
    {id:'missing-weight',category:'read',title:'Find the missing weight',desc:'Use equality to work out a hidden value.'},
    {id:'choose-relation',category:'read',title:'Choose <, > or =',desc:'Compare the two pan totals and choose the correct relation.'},
    {id:'find-difference',category:'read',title:'Find the difference',desc:'Work out how much heavier one side is.'},
    {id:'make-balance',category:'build',title:'Make it balance',desc:'Edit or add weights until both sides are equal.'},
    {id:'same-to-both',category:'build',title:'Do the same to both sides',desc:'Add the same amount to both sides and observe what happens.'},
    {id:'spot-false-equality',category:'reason',title:'Spot the false equality',desc:'Decide whether a claimed equality is actually true.'}
  ];
  let controlTab='explore',challengeTab='standard',challengeCategory='read',challengeType='missing-weight',challenge=null,beforeChallenge=null;
  let exportMode='diagram',responseLines=1,exportStatus='';

  function cloneSide(side){return side.map(item=>({...item}))}
  function snapshot(){return{left:cloneSide(left),right:cloneSide(right),nextId,selectedId,showTotals}}
  function restore(state){
    left=cloneSide(state?.left||[]);
    right=cloneSide(state?.right||[]);
    nextId=Math.max(Number(state?.nextId)||1,[...left,...right].reduce((m,x)=>Math.max(m,Number(x.id)||0),0)+1);
    selectedId=[...left,...right].some(x=>String(x.id)===String(state?.selectedId))?state.selectedId:([...left,...right][0]?.id??null);
    showTotals=state?.showTotals!==false;
  }
  function remember(){
    undoStack.push(snapshot());
    if(undoStack.length>60)undoStack.shift();
    redoStack.length=0;
  }
  function challengeFrozen(){return !!(challenge&&challenge.mode==='standard'&&challenge.freezeBoard)}
  function mutate(fn){
    if(challengeFrozen())return;
    remember();fn();draw();renderControls();
  }
  function undo(){
    if(!undoStack.length||challengeFrozen())return;
    redoStack.push(snapshot());restore(undoStack.pop());draw();renderControls();
  }
  function redo(){
    if(!redoStack.length||challengeFrozen())return;
    undoStack.push(snapshot());restore(redoStack.pop());draw();renderControls();
  }
  function total(side){return side.reduce((sum,item)=>sum+Math.max(0,Number(item.value)||0),0)}
  function leftTotal(){return total(left)}
  function rightTotal(){return total(right)}
  function difference(){return leftTotal()-rightTotal()}
  function absDifference(){return Math.abs(difference())}
  function relation(){
    const diff=difference();
    if(Math.abs(diff)<1e-9)return'=';
    return diff>0?'>':'<';
  }
  function selected(){return [...left,...right].find(item=>String(item.id)===String(selectedId))||null}
  function sideName(id){return left.some(x=>String(x.id)===String(id))?'left':right.some(x=>String(x.id)===String(id))?'right':null}
  function sideFor(name){return name==='left'?left:right}
  function hiddenFlag(key){return !!(challenge&&!challenge.revealed&&challenge[key])}
  function displayValue(item){
    const selectedBound=!!(challenge&&!challenge.revealed&&challenge.hiddenSelectedValue&&String(item.id)===String(selectedId));
    return item.hidden&&!challenge?.revealed||selectedBound?'?':String(Math.round((Number(item.value)||0)*100)/100);
  }
  function expression(side){return side.length?side.map(displayValue).join(' + '):'0'}
  function visibleRelation(){return hiddenFlag('hiddenRelation')?'?':relation()}
  function visibleEquation(){
    if(hiddenFlag('hiddenEquation'))return'?';
    return expression(left)+' '+visibleRelation()+' '+expression(right);
  }
  function visibleLeftTotal(){return showTotals&&!hiddenFlag('hiddenLeftTotal')?String(leftTotal()):''}
  function visibleRightTotal(){return showTotals&&!hiddenFlag('hiddenRightTotal')?String(rightTotal()):''}
  function relationReadout(){
    if(hiddenFlag('hiddenVerdict'))return'?';
    if(challenge?.type==='find-difference'&&!challenge.revealed)return'Difference = ?';
    if(challenge?.type==='same-to-both'&&!challenge.revealed)return challengeProgress();
    return leftTotal()+' '+relation()+' '+rightTotal()+(relation()==='='?' · balanced ✓':'');
  }
  function addToken(sideNameValue,value,hidden=false){
    const side=sideFor(sideNameValue),item={id:nextId++,value:Math.max(0,Number(value)||0),hidden:!!hidden};
    side.push(item);selectedId=item.id;return item;
  }
  function setSides(leftValues,rightValues,{hiddenLeft=[],hiddenRight=[]}={}){
    left=leftValues.map((value,index)=>({id:nextId++,value:Number(value),hidden:hiddenLeft.includes(index)}));
    right=rightValues.map((value,index)=>({id:nextId++,value:Number(value),hidden:hiddenRight.includes(index)}));
    selectedId=left[0]?.id||right[0]?.id||null;
  }
  function deleteToken(item){
    if(!item)return;
    const name=sideName(item.id),side=sideFor(name),index=side.indexOf(item);
    if(index>=0)side.splice(index,1);
    selectedId=[...left,...right][0]?.id??null;
  }
  function duplicateToken(item){
    if(!item)return;
    const name=sideName(item.id),side=sideFor(name),index=side.indexOf(item),copy={...item,id:nextId++};
    side.splice(index+1,0,copy);selectedId=copy.id;
  }
  function moveToken(item,target){
    if(!item||!target)return;
    const current=sideName(item.id);if(!current||current===target)return;
    const from=sideFor(current),to=sideFor(target),index=from.indexOf(item);
    if(index>=0)from.splice(index,1);
    to.push(item);selectedId=item.id;
  }
  function setTokenValue(item,value){
    if(!item)return;
    item.value=Math.max(0,Math.round((Number(value)||0)*100)/100);
  }
  function tiltData(){
    const l=leftTotal(),r=rightTotal(),diff=l-r,scale=Math.max(1,l,r);
    const deg=clamp(diff/scale*9,-6,6);
    const arm=300,lift=Math.sin(deg*Math.PI/180)*arm;
    return{deg,leftLift:lift,rightLift:-lift};
  }
  function randomInt(min,max){return min+Math.floor(Math.random()*(max-min+1))}
  function firstHiddenValue(){
    const item=[...left,...right].find(x=>x.hidden);
    return item?String(Math.round(Number(item.value)*100)/100):'';
  }
  function solvedEquation(){
    const side=s=>s.length?s.map(item=>String(Math.round(Number(item.value)*100)/100)).join(' + '):'0';
    return side(left)+' '+relation()+' '+side(right);
  }
  function challengeObject(type,prompt,answer,extra={}){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);
    const raw={mode:'standard',type,category:meta?.category||'',title:'',prompt,promptHtml:prompt,answer:String(answer??''),answerMode:'manual',answerSource:'',revealed:false,freezeBoard:true,hiddenRelation:false,hiddenVerdict:false,hiddenEquation:false,hiddenLeftTotal:false,hiddenRightTotal:false,hiddenSelectedValue:false,targetLeft:null,targetRight:null,targetDelta:null,baselineLeft:null,baselineRight:null,...extra};
    return CK?CK.normalise(raw):raw;
  }
  function challengeProgress(){
    if(!challenge||challenge.mode!=='standard')return relationReadout();
    if(challenge.type==='make-balance')return relation()==='='?'Balanced ✓':'Keep adjusting the balance';
    if(challenge.type==='same-to-both'){
      const leftAdded=leftTotal()-Number(challenge.baselineLeft||0),rightAdded=rightTotal()-Number(challenge.baselineRight||0),delta=Number(challenge.targetDelta||0);
      if(Math.abs(leftAdded-delta)<1e-9&&Math.abs(rightAdded-delta)<1e-9&&relation()==='=')return'Added '+delta+' to both sides ✓';
      return'Add '+delta+' to each side';
    }
    return relationReadout();
  }
  function resolveAnswerSource(source){
    if(source==='left-total')return String(leftTotal());
    if(source==='right-total')return String(rightTotal());
    if(source==='difference')return String(absDifference());
    if(source==='relation')return relation();
    if(source==='equation')return solvedEquation();
    if(source==='hidden-weight')return firstHiddenValue();
    if(source==='selected-value')return selected()?String(selected().value):'';
    return'';
  }
  function customAnswerSources(){
    const sources=[
      {id:'left-total',label:'Left total'},
      {id:'right-total',label:'Right total'},
      {id:'difference',label:'Difference between sides'},
      {id:'relation',label:'Relation (<, > or =)'},
      {id:'equation',label:'Complete equation'},
      {id:'selected-value',label:'Selected weight value'}
    ];
    if(firstHiddenValue()!=='')sources.push({id:'hidden-weight',label:'Hidden weight value'});
    return sources;
  }
  function clearBoundHiding(){
    if(!challenge)return;
    challenge.hiddenRelation=false;challenge.hiddenVerdict=false;challenge.hiddenEquation=false;challenge.hiddenLeftTotal=false;challenge.hiddenRightTotal=false;challenge.hiddenSelectedValue=false;
  }
  function applyBoundHiding(source){
    clearBoundHiding();if(!challenge)return;
    if(source==='left-total')challenge.hiddenLeftTotal=true;
    else if(source==='right-total')challenge.hiddenRightTotal=true;
    else if(source==='difference')challenge.hiddenVerdict=true;
    else if(source==='relation')challenge.hiddenRelation=true;
    else if(source==='equation')challenge.hiddenEquation=true;
    else if(source==='selected-value')challenge.hiddenSelectedValue=true;
    else if(source==='hidden-weight'){
      const item=[...left,...right].find(x=>x.hidden);if(item)item.hidden=true;
    }
  }
  function updateChallengeAnswer(){
    if(!challenge||challenge.answerMode!=='bound'||!challenge.answerSource)return;
    const answer=resolveAnswerSource(challenge.answerSource);if(answer!=='')challenge.answer=answer;
    const live=q('#ba-custom-live-answer');if(live)live.textContent=challenge.answer||'—';
    if(challenge.revealed){
      const shown=q('.gd-challenge-actions em',q('#gd-stage'));if(shown)shown.textContent='Answer: '+challenge.answer;
    }
  }
  function restoreBeforeChallenge(){if(beforeChallenge){restore(beforeChallenge);beforeChallenge=null;G.numberMobileTopology?.restoreSetup()}}
  function clearChallenge(){
    restoreBeforeChallenge();challenge=null;challengeTab='standard';controlTab='challenge';exportMode='diagram';exportStatus='';undoStack.length=0;redoStack.length=0;renderControls();draw();
  }
  function enterCustomChallenge(){
    if(!beforeChallenge){beforeChallenge=snapshot();G.numberMobileTopology?.captureSetup()}
    const wasCustom=challenge?.mode==='custom';
    if(CK)challenge=CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual',answerSource:''});
    if(!wasCustom)clearBoundHiding();
    challenge.freezeBoard=false;challenge.revealed=false;
    challengeTab='custom';controlTab='challenge';exportMode='challenge';exportStatus='';renderControls();draw();
  }
  function setCustomAnswerSource(source){
    if(!challenge||challenge.mode!=='custom')return;
    if(source==='manual'){challenge.answerMode='manual';challenge.answerSource='';clearBoundHiding()}
    else if(source==='generated'){challenge.answerMode='bound';challenge.answerSource='';clearBoundHiding()}
    else{challenge.answerMode='bound';challenge.answerSource=source;challenge.answer=resolveAnswerSource(source);applyBoundHiding(source)}
    challenge.revealed=false;renderControls();draw();
  }
  function generateChallenge(type){
    const template=CHALLENGE_TEMPLATES.find(t=>t.id===type);if(!template)return;
    if(!beforeChallenge){beforeChallenge=snapshot();G.numberMobileTopology?.captureSetup()}else restore(beforeChallenge);
    G.numberMobileTopology?.resetChallengeTree();
    undoStack.length=0;redoStack.length=0;showTotals=true;
    if(type==='missing-weight'){
      const a=randomInt(4,12),b=randomInt(3,10),whole=a+b;
      setSides([a,b],[whole],{hiddenLeft:[1]});
      challenge=challengeObject(type,'The balance is equal. What value is hidden by the question mark?',b,{hiddenVerdict:true});
    }else if(type==='choose-relation'){
      const l=randomInt(8,18),delta=randomInt(2,8),direction=randomInt(-1,1),r=l+direction*delta;
      setSides([l],[r]);
      challenge=challengeObject(type,'Which symbol makes this comparison correct: <, > or = ?',relation(),{hiddenRelation:true,hiddenVerdict:true});
    }else if(type==='find-difference'){
      const smaller=randomInt(8,20),gap=randomInt(3,10),larger=smaller+gap;
      const leftHeavy=Math.random()<.5;setSides(leftHeavy?[larger]:[smaller],leftHeavy?[smaller]:[larger]);
      challenge=challengeObject(type,'What is the difference between the two sides?',gap,{hiddenVerdict:true});
    }else if(type==='make-balance'){
      const a=randomInt(5,12),b=randomInt(2,7),gap=randomInt(2,6);
      setSides([a,b],[a+b-gap]);
      challenge=challengeObject(type,'How much must be added to the lighter main side to balance the main bar?',String(gap),{hiddenRelation:true,hiddenVerdict:true});
    }else if(type==='same-to-both'){
      const base=randomInt(5,12),delta=randomInt(2,6);
      setSides([base],[base]);
      challenge=challengeObject(type,'Add '+delta+' to both sides. What happens to the equality?','It stays balanced.',{freezeBoard:false,baselineLeft:base,baselineRight:base,targetDelta:delta,hiddenVerdict:false});
    }else{
      const a=randomInt(4,10),b=randomInt(3,8),wrong=a+b+randomInt(2,6);
      setSides([a,b],[wrong]);
      challenge=challengeObject(type,'A pupil says these two sides are equal. Are they correct? Explain.','No. '+(a+b)+' is not equal to '+wrong+'.',{hiddenRelation:true,hiddenVerdict:true});
    }
    challenge.initialState=snapshot();
    challengeType=type;challengeCategory=template.category;challengeTab='standard';controlTab='challenge';exportMode='challenge';exportStatus='';renderControls();draw();
  }

  function tokenHtml(item){
    const sel=String(item.id)===String(selectedId),frozen=challengeFrozen();
    return '<button type="button" class="gd-eq-weight'+(sel&&!frozen?' is-selected':'')+(item.hidden&&!challenge?.revealed?' is-hidden-value':'')+(frozen?' is-frozen':'')+'" data-ba-token="'+item.id+'" aria-label="'+(item.hidden&&!challenge?.revealed?'Hidden weight':displayValue(item)+' weight')+(frozen?' fixed for this challenge':'')+'"'+(frozen?' disabled':'')+'>'+
      '<strong>'+displayValue(item)+'</strong><span>'+(!item.hidden&&Number(item.value)===1?'unit':'')+'</span>'+
    '</button>';
  }
  function selectedEditor(){
    if(challengeFrozen())return'';
    const item=selected();if(!item)return'';
    const side=sideName(item.id),other=side==='left'?'right':'left';
    return '<div class="gd-eq-selected" data-ba-selected="'+item.id+'">'+
      '<div class="gd-eq-selected__head"><div><span>Selected weight</span><strong>'+displayValue(item)+'</strong><em>on '+side+'</em></div>'+
        '<div class="gd-row"><button class="gd-btn" id="ba-move" type="button">Move '+other+'</button><button class="gd-btn" id="ba-duplicate" type="button">Duplicate</button><button class="gd-btn gd-btn--danger" id="ba-delete" type="button">Delete</button></div></div>'+
      '<label class="gd-eq-hidden-toggle"><input type="checkbox" id="ba-hidden"'+(item.hidden?' checked':'')+'> <span>Hide this value (?)</span></label>'+
      '<div class="gd-eq-value-editor"><button class="gd-btn" id="ba-minus" type="button" aria-label="Decrease selected weight">−</button>'+
        '<input class="gd-input" id="ba-value" type="number" min="0" step="1" value="'+item.value+'" aria-label="Selected weight value">'+
        '<button class="gd-btn" id="ba-plus" type="button" aria-label="Increase selected weight">+</button></div>'+
    '</div>';
  }
  function stagePanAdd(side){
    if(challengeFrozen())return'';
    const label=side==='left'?'left':'right';
    return '<button type="button" class="gd-eq-pan-add" data-ba-stage-add="'+label+'" aria-label="Add 1 to '+label+' pan" title="Add 1 to '+label+' pan">+1</button>';
  }
  function sameToBothStageAction(){
    if(challengeFrozen()||challenge?.mode!=='standard'||challenge.type!=='same-to-both')return'';
    const delta=Math.max(0,Number(challenge.targetDelta)||0);
    return '<button type="button" class="gd-btn gd-btn--primary gd-eq-both-stage" data-ba-add-both-stage="'+delta+'">Add '+delta+' to both sides</button>';
  }
  function bindChallengeStageActions(){
    const stage=q('#gd-stage');if(!stage||!challenge)return;
    const reveal=q('[data-board-action="reveal"]',stage);
    if(reveal)reveal.onclick=e=>{e.stopPropagation();challenge.revealed=!challenge.revealed;renderControls();draw()};
    const another=q('[data-challenge-action="another"]',stage);
    if(another)another.onclick=e=>{e.stopPropagation();if(challenge?.mode==='standard')generateChallenge(challenge.type)};
  }
  function draw(){
    updateChallengeAnswer();
    const td=tiltData(),balanced=relation()==='=',banner=challenge&&CK?CK.bannerHtml(challenge,{label:'Equation Balance challenge',actions:challenge.mode==='standard'?[{action:'another',label:'Another like this'}]:[]}):'';
    q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-eq-balance-workbench">'+
      '<div class="gd-eq-summary"><div><span>Equation balance</span><strong data-ba-equation>'+visibleEquation()+'</strong></div>'+
        '<div class="gd-object-toolbar"><button class="gd-btn" id="ba-undo" type="button"'+(undoStack.length&&!challengeFrozen()?'':' disabled')+'>Undo</button><button class="gd-btn" id="ba-redo" type="button"'+(redoStack.length&&!challengeFrozen()?'':' disabled')+'>Redo</button></div></div>'+
      '<div class="gd-eq-balance" style="--ba-tilt:'+td.deg+'deg;--ba-left-lift:'+td.leftLift+'px;--ba-right-lift:'+td.rightLift+'px">'+
        '<div class="gd-eq-beam"></div><div class="gd-eq-pivot"></div><div class="gd-eq-base"></div>'+
        '<div class="gd-eq-side gd-eq-side--left" data-ba-drop="left"><div class="gd-eq-cord"></div><div class="gd-eq-pan"><div class="gd-eq-pan-label">Left</div>'+stagePanAdd('left')+'<div class="gd-eq-weights">'+(left.length?left.map(tokenHtml).join(''):'<span class="gd-eq-empty">Add a weight here</span>')+'</div><strong class="gd-eq-total" data-ba-left-total>'+visibleLeftTotal()+'</strong></div></div>'+
        '<div class="gd-eq-side gd-eq-side--right" data-ba-drop="right"><div class="gd-eq-cord"></div><div class="gd-eq-pan"><div class="gd-eq-pan-label">Right</div>'+stagePanAdd('right')+'<div class="gd-eq-weights">'+(right.length?right.map(tokenHtml).join(''):'<span class="gd-eq-empty">Add a weight here</span>')+'</div><strong class="gd-eq-total" data-ba-right-total>'+visibleRightTotal()+'</strong></div></div>'+
      '</div>'+
      '<div class="gd-eq-verdict'+(balanced?' is-balanced':'')+'"><span>Relationship</span><strong data-ba-relation>'+relationReadout()+'</strong></div>'+
      (challenge&&!challengeFrozen()&&challenge.mode==='standard'?'<div class="gd-answer-live" data-ba-target-status>'+challengeProgress()+'</div>':'')+
      sameToBothStageAction()+
      selectedEditor()+
      (!challengeFrozen()?'<p class="gd-help gd-eq-drag-hint">Use +1 on either pan to build directly. Select a weight for precise edits, or drag it across the balance to move it.</p>':'')+
    '</div>';
    bindStage();bindChallengeStageActions();
  }
  function dragMove(e){
    if(!drag||drag.pointerId!==e.pointerId)return;
    const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
    drag.moved=drag.moved||Math.abs(dx)>4||Math.abs(dy)>4;
    drag.el.style.transform='translate('+dx+'px,'+dy+'px)';
    drag.el.style.zIndex='20';
  }
  function dragEnd(e){
    if(!drag||drag.pointerId!==e.pointerId)return;
    const state=drag;drag=null;
    document.removeEventListener('pointermove',dragMove);
    document.removeEventListener('pointerup',dragEnd);
    document.removeEventListener('pointercancel',dragEnd);
    state.el.style.transform='';state.el.style.zIndex='';
    if(challengeFrozen()){draw();return}
    const item=[...left,...right].find(x=>String(x.id)===String(state.id));
    if(!item){draw();return}
    const stage=q('#gd-stage'),rect=stage.getBoundingClientRect(),target=e.clientX<rect.left+rect.width/2?'left':'right';
    if(state.moved&&target!==sideName(item.id)){
      remember();moveToken(item,target);draw();renderControls();
    }else{selectedId=item.id;draw()}
  }
  function bindStage(){
    qa('[data-ba-token]',q('#gd-stage')).forEach(button=>{
      button.onclick=()=>{if(challengeFrozen())return;selectedId=Number(button.dataset.baToken);draw()};
      button.onkeydown=e=>{
        if(challengeFrozen())return;
        const item=[...left,...right].find(x=>String(x.id)===button.dataset.baToken);if(!item)return;
        if(e.key==='ArrowUp'||e.key==='ArrowRight'){e.preventDefault();mutate(()=>setTokenValue(item,Number(item.value)+1))}
        else if(e.key==='ArrowDown'||e.key==='ArrowLeft'){e.preventDefault();mutate(()=>setTokenValue(item,Math.max(0,Number(item.value)-1)))}
        else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();mutate(()=>deleteToken(item))}
      };
      button.onpointerdown=e=>{
        if(challengeFrozen()||(e.button!=null&&e.button!==0))return;
        e.preventDefault();selectedId=Number(button.dataset.baToken);
        drag={id:button.dataset.baToken,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,el:button,moved:false};
        document.addEventListener('pointermove',dragMove);
        document.addEventListener('pointerup',dragEnd,{once:true});
        document.addEventListener('pointercancel',dragEnd,{once:true});
      };
    });
    qa('[data-ba-stage-add]',q('#gd-stage')).forEach(button=>button.onclick=()=>{
      if(challengeFrozen())return;
      const side=button.dataset.baStageAdd==='right'?'right':'left';
      mutate(()=>addToken(side,1));
    });
    const addBothStage=q('[data-ba-add-both-stage]',q('#gd-stage'));if(addBothStage)addBothStage.onclick=()=>{
      if(challengeFrozen())return;
      const value=Math.max(0,Number(addBothStage.dataset.baAddBothStage)||0);
      mutate(()=>{addToken('left',value);addToken('right',value)});
    };
    const undoBtn=q('#ba-undo');if(undoBtn)undoBtn.onclick=undo;
    const redoBtn=q('#ba-redo');if(redoBtn)redoBtn.onclick=redo;
    const move=q('#ba-move');if(move)move.onclick=()=>mutate(()=>moveToken(selected(),sideName(selected()?.id)==='left'?'right':'left'));
    const duplicate=q('#ba-duplicate');if(duplicate)duplicate.onclick=()=>mutate(()=>duplicateToken(selected()));
    const del=q('#ba-delete');if(del)del.onclick=()=>mutate(()=>deleteToken(selected()));
    const hidden=q('#ba-hidden');if(hidden)hidden.onchange=()=>mutate(()=>{const item=selected();if(item)item.hidden=hidden.checked});
    const value=q('#ba-value');if(value)value.onchange=()=>mutate(()=>setTokenValue(selected(),value.value));
    const minus=q('#ba-minus');if(minus)minus.onclick=()=>mutate(()=>setTokenValue(selected(),Math.max(0,Number(selected()?.value||0)-1)));
    const plus=q('#ba-plus');if(plus)plus.onclick=()=>mutate(()=>setTokenValue(selected(),Number(selected()?.value||0)+1));
  }

  function workflowTabs(){
    return '<div class="gd-row gd-ba-workflow-tabs" role="tablist" aria-label="Equation Balance workflow">'+
      '<button class="gd-btn'+(controlTab==='explore'?' gd-btn--primary':'')+'" type="button" data-ba-workflow="explore">Explore</button>'+
      '<button class="gd-btn'+(controlTab==='challenge'?' gd-btn--primary':'')+'" type="button" data-ba-workflow="challenge">Challenge'+(challenge?' •':'')+'</button>'+ 
      '<button class="gd-btn'+(controlTab==='export'?' gd-btn--primary':'')+'" type="button" data-ba-workflow="export">Export / reuse</button></div>';
  }
  function modelControlsHtml({showExample=false}={}){
    return '<div class="gd-field"><span>Add a weight</span><div class="gd-eq-palette">'+[1,2,5,10,20].map(v=>'<button class="gd-btn" type="button" data-ba-add="'+v+'">+'+v+'</button>').join('')+'</div></div>'+
      field('Custom value','<div class="gd-row"><input class="gd-input gd-small" id="ba-custom" type="number" min="0" step="1" value="3"><button class="gd-btn" id="ba-add-left" type="button">Add left</button><button class="gd-btn" id="ba-add-right" type="button">Add right</button></div>')+
      field('Do the same to both sides','<div class="gd-row"><input class="gd-input gd-small" id="ba-both-value" type="number" min="0" step="1" value="'+(challenge?.type==='same-to-both'?challenge.targetDelta||1:1)+'"><button class="gd-btn gd-btn--primary" id="ba-add-both" type="button">Add to both</button></div>','Adding the same amount to both sides preserves equality when the balance starts equal.')+
      '<label class="gd-eq-show-totals"><input type="checkbox" id="ba-show-totals"'+(showTotals?' checked':'')+'> <span>Show pan totals</span></label>'+
      '<div class="gd-row">'+(showExample?'<button class="gd-btn" id="ba-example" type="button">Balanced example</button>':'')+'<button class="gd-btn" id="ba-clear" type="button">Clear all</button></div>';
  }
  function exploreControlsHtml(){
    return modelControlsHtml({showExample:true})+'<p class="gd-help">Hide an individual weight to make a missing-number model. Drag weights between pans to explore what changes the balance.</p>';
  }
  function challengeControlsHtml(){
    if(!CK)return'<p class="gd-help">Challenge tools are unavailable.</p>';
    const tabs=CK.tabsHtml?CK.tabsHtml('ba',challengeTab):'';
    if(challengeTab==='custom'){
      const custom=challenge&&challenge.mode==='custom'?challenge:CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual'});
      return tabs+CK.editorHtml(custom,'ba',{answerSources:customAnswerSources(),generatedAnswerLabel:'Keep the generated answer'})+
        modelControlsHtml()+
        '<div class="gd-row">'+(challenge&&challenge.answer?'<button class="gd-btn" id="ba-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
        (challenge?'<button class="gd-btn" id="ba-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
        '<p class="gd-help">Custom challenges can bind their answer to either pan total, the difference, relation, complete equation or a hidden weight.</p>';
    }
    const picker=CK.pickerHtml(CHALLENGE_TEMPLATES,CHALLENGE_CATEGORIES,challengeCategory,challengeType,'ba');
    const repeat=!!(challenge&&challenge.mode==='standard'&&challenge.type===challengeType);
    return tabs+picker+'<div class="gd-row"><button class="gd-btn gd-btn--primary" id="ba-generate" type="button">'+(repeat?'Another like this':'Generate challenge')+'</button>'+
      (challenge&&challenge.mode!=='custom'?'<button class="gd-btn" id="ba-edit-challenge" type="button">Edit challenge</button>':'')+
      (challenge&&challenge.answer?'<button class="gd-btn" id="ba-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
      (challenge?'<button class="gd-btn" id="ba-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
      (challenge&&!challengeFrozen()?modelControlsHtml():'');
  }
  function baSvgEl(name,attrs={},text=''){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if(text!==''&&text!=null)el.textContent=String(text);
    return el;
  }
  function exportHidden(key,pupil=false){
    if(!challenge)return false;
    return pupil?!!challenge[key]:hiddenFlag(key);
  }
  function exportState(pupil=false){
    if(pupil&&challenge?.mode==='standard'&&challenge.initialState){
      const state=challenge.initialState;
      return{left:cloneSide(state.left||[]),right:cloneSide(state.right||[]),showTotals:state.showTotals!==false,fromInitial:true};
    }
    return{left:cloneSide(left),right:cloneSide(right),showTotals,fromInitial:false};
  }
  function exportTotal(side){return side.reduce((sum,item)=>sum+Math.max(0,Number(item.value)||0),0)}
  function exportRelation(state){
    const diff=exportTotal(state.left)-exportTotal(state.right);
    return Math.abs(diff)<1e-9?'=':diff>0?'>':'<';
  }
  function exportValue(item,pupil=false){
    const selectedBound=!!(challenge&&challenge.hiddenSelectedValue&&String(item.id)===String(selectedId)&&(pupil||!challenge.revealed));
    if(item.hidden&&(pupil||!challenge?.revealed)||selectedBound)return'?';
    return String(Math.round((Number(item.value)||0)*100)/100);
  }
  function exportExpression(side,pupil=false){
    return side.length?side.map(item=>exportValue(item,pupil)).join(' + '):'0';
  }
  function exportEquation(state,pupil=false){
    if(exportHidden('hiddenEquation',pupil))return'?';
    const rel=exportHidden('hiddenRelation',pupil)?'?':exportRelation(state);
    return exportExpression(state.left,pupil)+' '+rel+' '+exportExpression(state.right,pupil);
  }
  function exportRelationText(state,pupil=false){
    if(exportHidden('hiddenVerdict',pupil))return'?';
    if(pupil&&challenge?.type==='find-difference')return'Difference = ?';
    const lt=exportTotal(state.left),rt=exportTotal(state.right),rel=exportRelation(state);
    return lt+' '+rel+' '+rt+(rel==='='?' · balanced':'');
  }
  function appendExportWeight(svg,item,{x,y,side,index,pupil=false}={}){
    const label=exportValue(item,pupil),hidden=label==='?',w=58,h=48;
    svg.appendChild(baSvgEl('rect',{x,y,width:w,height:h,rx:9,fill:hidden?'#fff4d7':'#eaf6f3',stroke:hidden?'#c8a85d':'#7fa9a3','stroke-width':2,'data-ba-export-weight':String(index),'data-ba-export-side':side}));
    svg.appendChild(baSvgEl('text',{x:x+w/2,y:y+h/2+1,'text-anchor':'middle','dominant-baseline':'middle','font-family':'Arial,sans-serif','font-size':18,'font-weight':900,fill:hidden?'#765817':'#244e49','data-ba-export-weight-value':String(index)},label));
  }
  function appendExportPan(svg,state,side,{cx,top,pupil=false}={}){
    const items=side==='left'?state.left:state.right,panW=310,panH=132,x=cx-panW/2,y=top+56;
    svg.appendChild(baSvgEl('line',{x1:cx,y1:top,x2:cx,y2:y,stroke:'#71868c','stroke-width':2}));
    svg.appendChild(baSvgEl('line',{x1:x+54,y1:y-22,x2:x+54,y2:y+2,stroke:'#71868c','stroke-width':2}));
    svg.appendChild(baSvgEl('line',{x1:x+panW-54,y1:y-22,x2:x+panW-54,y2:y+2,stroke:'#71868c','stroke-width':2}));
    svg.appendChild(baSvgEl('rect',{x,y,width:panW,height:panH,rx:30,fill:'#f8fbfb',stroke:'#8ca0a5','stroke-width':3,'data-ba-export-pan':side}));
    svg.appendChild(baSvgEl('text',{x:x+12,y:y+18,'font-family':'Arial,sans-serif','font-size':10,'font-weight':900,fill:'#718288'},side.toUpperCase()));
    items.forEach((item,index)=>{
      const col=index%4,row=Math.floor(index/4),wx=x+25+col*68,wy=y+31+row*55;
      appendExportWeight(svg,item,{x:wx,y:wy,side,index,pupil});
    });
    let totalText='';
    if(state.showTotals){
      const hidden=side==='left'?exportHidden('hiddenLeftTotal',pupil):exportHidden('hiddenRightTotal',pupil);
      if(!hidden)totalText=String(exportTotal(items));
    }
    svg.appendChild(baSvgEl('text',{x:cx,y:y+panH-10,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':13,'font-weight':850,fill:'#50666c','data-ba-export-total':side},totalText));
  }
  function equationBalanceExportSvg({pupil=false}={}){
    const width=1000,height=630,state=exportState(pupil),diff=exportTotal(state.left)-exportTotal(state.right),lift=clamp(diff,-20,20)*1.5;
    const leftBeamY=156+lift,rightBeamY=156-lift;
    const svg=baSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Equation balance','data-ba-export':'equation-balance'});
    svg.appendChild(baSvgEl('rect',{x:0,y:0,width,height,fill:'#fff'}));
    svg.appendChild(baSvgEl('text',{x:64,y:48,'font-family':'Arial,sans-serif','font-size':27,'font-weight':900,fill:'#24343b'},'Equation balance'));
    svg.appendChild(baSvgEl('line',{x1:190,y1:leftBeamY,x2:810,y2:rightBeamY,stroke:'#43555c','stroke-width':10,'stroke-linecap':'round'}));
    svg.appendChild(baSvgEl('path',{d:'M 500 160 L 462 352 L 538 352 Z',fill:'#697b81'}));
    svg.appendChild(baSvgEl('rect',{x:372,y:350,width:256,height:14,rx:7,fill:'#697b81'}));
    appendExportPan(svg,state,'left',{cx:250,top:leftBeamY,pupil});
    appendExportPan(svg,state,'right',{cx:750,top:rightBeamY,pupil});
    svg.appendChild(baSvgEl('rect',{x:78,y:465,width:408,height:92,rx:12,fill:'#f5f8f8',stroke:'#d4dfe1','stroke-width':1.5}));
    svg.appendChild(baSvgEl('text',{x:94,y:493,'font-family':'Arial,sans-serif','font-size':11,'font-weight':850,fill:'#708287'},'EQUATION'));
    svg.appendChild(baSvgEl('text',{x:94,y:529,'font-family':'Arial,sans-serif','font-size':18,'font-weight':900,fill:'#304b52','data-ba-export-equation':'1'},exportEquation(state,pupil)));
    svg.appendChild(baSvgEl('rect',{x:514,y:465,width:408,height:92,rx:12,fill:'#f5f8f8',stroke:'#d4dfe1','stroke-width':1.5}));
    svg.appendChild(baSvgEl('text',{x:530,y:493,'font-family':'Arial,sans-serif','font-size':11,'font-weight':850,fill:'#708287'},'RELATIONSHIP'));
    svg.appendChild(baSvgEl('text',{x:530,y:529,'font-family':'Arial,sans-serif','font-size':17,'font-weight':900,fill:'#304b52','data-ba-export-relation':'1'},exportRelationText(state,pupil)));
    if(state.fromInitial)svg.appendChild(baSvgEl('g',{'data-ba-export-initial-state':'1','aria-hidden':'true'}));
    svg.appendChild(baSvgEl('text',{x:936,y:610,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
    return svg;
  }
  function exportTargetSvg(){
    if(exportMode!=='challenge'||!challenge||!X?.composeChallengeCardSvg)return equationBalanceExportSvg({pupil:false});
    const prompt=CK?CK.plainText(challenge.promptHtml||challenge.prompt||''):challenge.prompt||'';
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return X.composeChallengeCardSvg(equationBalanceExportSvg({pupil:true}),{
      title:challenge.title||meta?.title||'Equation Balance challenge',
      prompt,
      responseLabel:challenge.category==='reason'?'Explain your thinking':challenge.type==='make-balance'||challenge.type==='same-to-both'?'Working / answer':'Answer',
      responseLines
    });
  }
  function exportFilename(){
    if(exportMode==='challenge'&&challenge)return'equation-balance-'+(challenge.type||'challenge');
    return'equation-balance';
  }
  function exportMessage(message){exportStatus=message;const el=q('#ba-export-status');if(el)el.textContent=message}
  async function runExport(kind){
    if(!X){exportMessage('Export tools are unavailable.');return}
    const targetSvg=exportTargetSvg(),name=exportFilename();
    try{
      if(kind==='copy'){await X.copyPng(targetSvg);exportMessage('Image copied.')}
      else if(kind==='png'){await X.downloadPng(targetSvg,name);exportMessage('PNG downloaded.')}
      else if(kind==='svg'){X.downloadSvg(targetSvg,name);exportMessage('SVG downloaded.')}
      else if(kind==='print'){X.printSvg(targetSvg,{title:'',landscape:exportMode!=='challenge'});exportMessage('Print view opened. Choose “Save as PDF” in the print dialog.')}
    }catch(err){exportMessage(err?.message||'Could not export this equation balance.')}
  }
  function exportControlsHtml(){
    const canCard=!!challenge;
    if(!canCard&&exportMode==='challenge')exportMode='diagram';
    return '<div class="nl-panel-title"><div><strong>Use it elsewhere</strong><span>Export a clean vector balance or a pupil-ready challenge card.</span></div></div>'+
      (canCard?'<div class="nl-export-mode ba-export-mode" role="tablist" aria-label="Export content">'+
        '<button type="button" class="'+(exportMode==='challenge'?'is-active':'')+'" data-ba-export-mode="challenge">Challenge card</button>'+
        '<button type="button" class="'+(exportMode==='diagram'?'is-active':'')+'" data-ba-export-mode="diagram">Balance only</button></div>':'')+
      (canCard&&exportMode==='challenge'
        ?'<label class="gd-field"><span>Answer space</span><select class="gd-select" id="ba-response-lines">'+[1,2,3,4].map(n=>'<option value="'+n+'"'+(responseLines===n?' selected':'')+'>'+n+' line'+(n===1?'':'s')+'</option>').join('')+'</select></label><p class="gd-help">Pupil export always re-hides challenge answers. Interactive challenges export their original starting balance, not the teacher\'s completed solution.</p>'
        :'<p class="gd-help">Balance-only export contains the current vector weights, beam position and visible mathematical readouts without editing controls.</p>')+
      '<div class="nl-export-grid ba-export-grid">'+
        '<button class="gd-btn gd-btn--primary" id="ba-copy-image" type="button">Copy '+(canCard&&exportMode==='challenge'?'challenge':'image')+'</button>'+
        '<button class="gd-btn" id="ba-png" type="button">PNG</button>'+
        '<button class="gd-btn" id="ba-svg-download" type="button">SVG</button>'+
        '<button class="gd-btn" id="ba-print" type="button">Print / PDF</button>'+
      '</div><p class="gd-help" id="ba-export-status" role="status" aria-live="polite">'+exportStatus+'</p>';
  }

  function controlsHtml(){return workflowTabs()+(controlTab==='challenge'?challengeControlsHtml():controlTab==='export'?exportControlsHtml():exploreControlsHtml())}
  function renderControls(){q('#gd-controls').innerHTML=controlsHtml();bindControls()}
  function bindModelControls(){
    qa('[data-ba-add]',q('#gd-controls')).forEach(button=>button.onclick=()=>mutate(()=>addToken('left',Number(button.dataset.baAdd))));
    const custom=()=>Math.max(0,num(q('#ba-custom')?.value,0));
    const leftAdd=q('#ba-add-left');if(leftAdd)leftAdd.onclick=()=>mutate(()=>addToken('left',custom()));
    const rightAdd=q('#ba-add-right');if(rightAdd)rightAdd.onclick=()=>mutate(()=>addToken('right',custom()));
    const both=q('#ba-add-both');if(both)both.onclick=()=>{
      const value=Math.max(0,num(q('#ba-both-value')?.value,0));
      mutate(()=>{addToken('left',value);addToken('right',value)});
    };
    const totals=q('#ba-show-totals');if(totals)totals.onchange=()=>{showTotals=totals.checked;draw()};
    const clear=q('#ba-clear');if(clear)clear.onclick=()=>mutate(()=>{left=[];right=[];selectedId=null});
    const example=q('#ba-example');if(example)example.onclick=()=>{
      const examples=[{left:[7,5],right:[3,4,5]},{left:[18,6],right:[12,12]},{left:[9,9],right:[6,6,6]},{left:[15,5],right:[10,10]}],ex=examples[Math.floor(Math.random()*examples.length)];
      mutate(()=>{
        left=ex.left.map(value=>({id:nextId++,value,hidden:false}));
        right=ex.right.map(value=>({id:nextId++,value,hidden:false}));
        selectedId=left[0]?.id||right[0]?.id||null;
      });
    };
  }
  function bindControls(){
    qa('[data-ba-workflow]',q('#gd-controls')).forEach(button=>button.onclick=()=>{controlTab=button.dataset.baWorkflow;renderControls()});
    bindModelControls();
    if(controlTab==='export'){
      qa('[data-ba-export-mode]',q('#gd-controls')).forEach(button=>button.onclick=()=>{exportMode=button.dataset.baExportMode;exportStatus='';renderControls()});
      const lines=q('#ba-response-lines');if(lines)lines.onchange=()=>{responseLines=clamp(Math.round(num(lines.value,1)),1,4)};
      [['ba-copy-image','copy'],['ba-png','png'],['ba-svg-download','svg'],['ba-print','print']].forEach(([id,kind])=>{const button=q('#'+id);if(button)button.onclick=()=>runExport(kind)});
      return;
    }
    if(controlTab!=='challenge')return;
    qa('[data-ba-challenge-tab]',q('#gd-controls')).forEach(button=>button.onclick=()=>{
      if(button.dataset.baChallengeTab==='custom')enterCustomChallenge();
      else{challengeTab='standard';renderControls()}
    });
    qa('[data-ba-challenge-cat]',q('#gd-controls')).forEach(button=>button.onclick=()=>{
      challengeCategory=button.dataset.baChallengeCat;
      const first=CHALLENGE_TEMPLATES.find(t=>t.category===challengeCategory);if(first)challengeType=first.id;
      renderControls();
    });
    qa('[data-ba-challenge-type]',q('#gd-controls')).forEach(button=>button.onclick=()=>{challengeType=button.dataset.baChallengeType;renderControls()});
    const generate=q('#ba-generate');if(generate)generate.onclick=()=>generateChallenge(challengeType);
    const edit=q('#ba-edit-challenge');if(edit)edit.onclick=enterCustomChallenge;
    const reveal=q('#ba-reveal');if(reveal)reveal.onclick=()=>{if(challenge){challenge.revealed=!challenge.revealed;renderControls();draw()}};
    const clearChallengeBtn=q('#ba-clear-challenge');if(clearChallengeBtn)clearChallengeBtn.onclick=clearChallenge;
    if(challengeTab==='custom'&&challenge){
      const title=q('#ba-custom-title');if(title)title.oninput=()=>{challenge.title=title.value.slice(0,100);draw()};
      const prompt=q('#ba-custom-prompt');if(prompt)prompt.oninput=()=>{challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml);draw()};
      const source=q('#ba-custom-answer-source');if(source)source.onchange=()=>setCustomAnswerSource(source.value);
      const answer=q('#ba-custom-answer');if(answer)answer.oninput=()=>{challenge.answer=answer.value.slice(0,400);challenge.answerMode='manual';challenge.answerSource='';draw()};
      qa('[data-gd-rich-action]',q('#gd-controls')).forEach(button=>button.onclick=()=>{CK.applyFormat(prompt,button.dataset.gdRichAction);challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml);draw()});
    }
  }

  setPanels(controlsHtml(),'');
  bindControls();
  draw();
  // The recursive mobile adapter owns the topology; this bridge owns the
  // underlying numeric model. Neither serialises transient DOM state.
  G.numberMobileEngineState={
    challengeIdentity(){return challenge},
    capture(){return snapshot()},
    captureChallenge(){return challenge?{challenge,beforeChallenge,challengeCategory,challengeType,challengeTab,exportMode,responseLines}:null},
    restore(saved,session=null){
      restore(saved);challenge=session?.challenge?CK.normalise(session.challenge):null;
      beforeChallenge=challenge?session.beforeChallenge:null;
      controlTab=challenge?'challenge':'explore';challengeTab=challenge?.mode==='custom'?'custom':'standard';
      if(challenge){challengeCategory=session.challengeCategory||'read';challengeType=session.challengeType||'missing-weight'}
      exportMode=challenge?'challenge':'diagram';responseLines=clamp(Math.round(num(session?.responseLines,1)),1,4);
      undoStack.length=0;redoStack.length=0;drag=null;renderControls();draw()
    }
  };
}

const TV_TEMPLATES=[
    {id:'find-total',category:'read',title:'Find the total',desc:'Count equal groups and find how many items there are altogether.'},
    {id:'write-repeated',category:'connections',title:'Write repeated addition',desc:'Write the repeated-addition statement shown by the equal groups.'},
    {id:'commutative-fact',category:'connections',title:'Commutative fact',desc:'Write the multiplication fact with the factors reversed.'},
    {id:'related-division',category:'connections',title:'Related division',desc:'Complete a division fact from the equal-groups model.'},
    {id:'build-fact',category:'build',title:'Build the fact',desc:'Change the model until it shows the requested equal-groups fact.'},
    {id:'spot-error',category:'reason',title:'Spot the incorrect equation',desc:'Use the equal groups to decide whether the shown equation is correct.'}
  ];

function tvSettings(model={}){return {responseLines:clamp(Math.round(Number(model.responseLines??model.settings?.responseLines)||1),1,4)}}
function tvTypes(){return TV_TEMPLATES.map(t=>({id:t.id,label:t.title}))}
function tvGenerate(type,settings={},rng=Math.random){
 const meta=TV_TEMPLATES.find(t=>t.id===type);if(!meta)throw Error('Unknown times-table challenge.');
 let groupsCount=3,itemsPerGroup=4,selectedGroup=0,challenge;
 const randomInt=(min,max)=>min+Math.floor(rng()*(max-min+1));
 const challengeObject=(type,prompt,answer,extra={})=>({mode:'standard',type,category:meta.category,title:'',prompt,promptHtml:prompt,answer:String(answer),answerMode:'manual',answerSource:'',revealed:false,freezeModel:true,hiddenEquation:false,hiddenRepeated:false,hiddenFactFamily:false,hiddenJumps:false,hiddenSelectedPanel:false,targetGroups:null,targetItems:null,wrongTotal:null,...extra});
    const a=randomInt(3,8);let b=randomInt(4,9);if(type==='commutative-fact'&&a===b)b=a+1;const t=a*b;
    groupsCount=a;itemsPerGroup=b;selectedGroup=0;
    if(type==='find-total'){
      challenge=challengeObject(type,'How many items are there altogether in '+a+' equal groups of '+b+'?',t,{hiddenEquation:true,hiddenRepeated:true,hiddenFactFamily:true,hiddenJumps:true,hiddenSelectedPanel:true});
    }else if(type==='write-repeated'){
      challenge=challengeObject(type,'Write the repeated-addition statement shown by '+a+' groups of '+b+'.',Array.from({length:a},()=>b).join(' + ')+' = '+t,{hiddenRepeated:true,hiddenFactFamily:true,hiddenSelectedPanel:true});
    }else if(type==='commutative-fact'){
      challenge=challengeObject(type,'Write the commutative fact for '+a+' × '+b+' = '+t+'.',b+' × '+a+' = '+t,{hiddenFactFamily:true,hiddenSelectedPanel:true});
    }else if(type==='related-division'){
      challenge=challengeObject(type,'Use '+a+' × '+b+' = '+t+' to complete '+t+' ÷ '+a+' = ?.',b,{hiddenFactFamily:true,hiddenSelectedPanel:true});
    }else if(type==='build-fact'){
      const targetGroups=a,targetItems=b;
      groupsCount=2;itemsPerGroup=2;selectedGroup=0;
      challenge=challengeObject(type,'Build '+targetGroups+' equal groups with '+targetItems+' items in each group.',targetGroups+' × '+targetItems+' = '+(targetGroups*targetItems),{freezeModel:false,targetGroups,targetItems,hiddenFactFamily:false});
    }else{
      const valid=rng()<.5,shown=valid?t:t+(rng()<.5?-1:1)*randomInt(1,3);
      challenge=challengeObject(type,'The equation says '+a+' × '+b+' = '+shown+'. Use the equal groups to decide whether it is correct.',valid?'Yes. '+a+' × '+b+' = '+t+'.':'No. '+a+' × '+b+' = '+t+', not '+shown+'.',{wrongTotal:shown,hiddenRepeated:true,hiddenFactFamily:true,hiddenJumps:true,hiddenSelectedPanel:true});
    }

 const diagram={groupsCount,itemsPerGroup,selectedGroup,showRepeated:true,showJumps:true,showFactFamily:true};
 challenge.initialState={...diagram};
 return {type,settings:tvSettings(settings),diagram,challenge};
}
function tvPublicationData(model){
 const c=model.challenge?JSON.parse(JSON.stringify(model.challenge)):null;
 if(c?.mode==='custom')throw Error('Use individual export for custom equal-groups tasks.');
 if(c){c.revealed=false;delete c.modelBeforeReveal}
 return {type:c?.type,settings:tvSettings(model),diagram:JSON.parse(JSON.stringify(c?.initialState||model.diagram||model)),challenge:c};
}
function tvPaper(data,teacher=false,graphicOnly=false){
 const c=data.challenge,build=c?.type==='build-fact',d=data.diagram;
 const groups=build?c.targetGroups:d.groupsCount,items=build?c.targetItems:d.itemsPerGroup,total=groups*items;
 const cols=Math.min(groups,4),rows=Math.ceil(groups/cols),cardW=170,cardH=88,gap=12,W=800,top=12;
 const blank=build&&!teacher,H=blank?320:top+rows*(cardH+gap)+(teacher||!c?55:0);
 const el=(name,attrs={},value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n};
 const svg=el('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':blank?'Space to draw equal groups':'Equal groups'});
 const add=(name,attrs,value)=>svg.appendChild(el(name,attrs,value));
 const text=(x,y,value,attrs={})=>add('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':19,'font-weight':700,fill:'#304b52',...attrs},value);
 add('rect',{width:W,height:H,fill:'#fff'});
 if(blank){add('rect',{x:16,y:10,width:W-32,height:H-20,rx:8,fill:'#fff',stroke:'#9fb4b8','stroke-width':1.5,'data-tv-paper-working':'1'})}
 else{
   const left=(W-cols*cardW-(cols-1)*gap)/2;
   for(let g=0;g<groups;g++){
     const x=left+(g%cols)*(cardW+gap),y=top+Math.floor(g/cols)*(cardH+gap);
     add('rect',{x,y,width:cardW,height:cardH,rx:10,fill:'#f7fbfa',stroke:'#80aaa4','stroke-width':1.6,'data-tv-paper-group':g});
     const dc=Math.min(items,6),dr=Math.ceil(items/dc);
     for(let i=0;i<items;i++)add('circle',{cx:x+cardW/2+(i%dc-(dc-1)/2)*20,cy:y+cardH/2+(Math.floor(i/dc)-(dr-1)/2)*24,r:7,fill:'#27786f','data-tv-paper-dot':'1'});
   }
   if(teacher||!c)text(W/2,H-23,groups+' × '+items+' = '+total,{'data-tv-paper-equation':'1','font-size':24});
 }
 if(!c||graphicOnly)return svg;
 const lines=Math.max(data.settings.responseLines,c.category==='reason'?3:1);
 return G.exportTools.composeWorksheetCardSvg(svg,{title:TV_TEMPLATES.find(t=>t.id===c.type)?.title||'Equal groups challenge',prompt:build?'Draw '+groups+' equal groups with '+items+' items in each group.':c.prompt,responseMode:build?'none':lines>1?'lines':'box',responseLabel:c.category==='reason'?'Explain your thinking':'Answer',responseLines:lines,paperStyle:'plain',answer:c.answer,showAnswer:teacher,diagramMaxHeight:360});
}
G.timesTablePaperModel={settings:tvSettings,types:tvTypes,generate:tvGenerate,render:tvPaper};
if(G.publishing)G.publishing.register('times-table',{
 label:'Times-table visualiser',types:tvTypes,
 title:item=>item.kind==='diagram'?'Equal groups illustration':TV_TEMPLATES.find(t=>t.id===item.data.type)?.title||'Times-table challenge',
 signature:d=>JSON.stringify([d.type,d.challenge.prompt]),
 recipe:(model,type)=>({type,settings:tvSettings(model)}),
 generate(recipe,rng){const ids=tvTypes().map(t=>t.id);return tvGenerate(recipe.type==='all'?ids[Math.floor(rng()*ids.length)]:recipe.type,recipe.settings,rng)},
 capture(model){const d=tvPublicationData(model);return [G.publishing.record('times-table',d.challenge?'challenge':'diagram',d,d.challenge?{type:d.type,settings:d.settings}:null)]},
 answerSummary:item=>item.data.challenge.answer,
 answerGraphic:item=>tvPaper(item.data,true,true),
 answerNote:item=>{const c=item.data.challenge;if(c.type==='build-fact')return 'Accept any drawing with exactly '+c.targetGroups+' equal groups and '+c.targetItems+' items in each. The groups may be arranged in any order or position.';if(c.type==='write-repeated')return 'Accept equivalent notation with the correct number of identical addends and correct total.';if(c.type==='commutative-fact')return 'The two factors must be reversed, with the product unchanged.';if(c.type==='spot-error')return 'Accept equivalent reasoning that counts the equal groups or calculates the correct product.';return ''},
 render(item,teacher){return tvPaper(item.data,teacher)}
});

function timesTableVisual(){
  const CK=G.challengeKit,X=G.exportTools;
  let groupsCount=4,itemsPerGroup=6,selectedGroup=0;
  let showRepeated=true,showJumps=true,showFactFamily=true;
  const undoStack=[],redoStack=[];
  const CHALLENGE_CATEGORIES=[
    {id:'read',label:'Read the model'},
    {id:'connections',label:'Connect the facts'},
    {id:'build',label:'Build'},
    {id:'reason',label:'Reasoning'}
  ];
  const CHALLENGE_TEMPLATES=TV_TEMPLATES;
  let controlTab='explore',challengeTab='standard',challengeCategory='read',challengeType='find-total',challenge=null,beforeChallenge=null;
  let exportMode='diagram',responseLines=1,exportStatus='';

  function snapshot(){return{groupsCount,itemsPerGroup,selectedGroup,showRepeated,showJumps,showFactFamily}}
  function restore(state){
    groupsCount=clamp(Math.round(Number(state?.groupsCount)||4),1,12);
    itemsPerGroup=clamp(Math.round(Number(state?.itemsPerGroup)||6),1,12);
    selectedGroup=clamp(Math.round(Number(state?.selectedGroup)||0),0,groupsCount-1);
    showRepeated=state?.showRepeated!==false;
    showJumps=state?.showJumps!==false;
    showFactFamily=state?.showFactFamily!==false;
  }
  function remember(){
    undoStack.push(snapshot());
    if(undoStack.length>60)undoStack.shift();
    redoStack.length=0;
  }
  function challengeFrozen(){return !!(challenge&&challenge.mode==='standard'&&(challenge.freezeModel||challenge.revealed))}
  function mutate(fn){
    if(challengeFrozen())return;
    remember();fn();draw();renderControls();
  }
  function undo(){
    if(!undoStack.length||challengeFrozen())return;
    redoStack.push(snapshot());restore(undoStack.pop());draw();renderControls();
  }
  function redo(){
    if(!redoStack.length||challengeFrozen())return;
    undoStack.push(snapshot());restore(redoStack.pop());draw();renderControls();
  }
  function total(){return groupsCount*itemsPerGroup}
  function setGroups(value){
    groupsCount=clamp(Math.round(Number(value)||1),1,12);
    selectedGroup=clamp(selectedGroup,0,groupsCount-1);
  }
  function setItems(value){itemsPerGroup=clamp(Math.round(Number(value)||1),1,12)}
  function addGroup(){
    if(groupsCount>=12)return;
    groupsCount+=1;selectedGroup=groupsCount-1;
  }
  function duplicateSelected(){
    if(groupsCount>=12)return;
    groupsCount+=1;selectedGroup=clamp(selectedGroup+1,0,groupsCount-1);
  }
  function deleteSelected(){
    if(groupsCount<=1)return;
    groupsCount-=1;selectedGroup=clamp(selectedGroup,0,groupsCount-1);
  }
  function swapFactors(){
    const oldGroups=groupsCount;
    groupsCount=itemsPerGroup;
    itemsPerGroup=oldGroups;
    selectedGroup=clamp(selectedGroup,0,groupsCount-1);
  }
  function repeatedText(){
    return Array.from({length:groupsCount},()=>itemsPerGroup).join(' + ')+' = '+total();
  }
  function commutativeText(){return itemsPerGroup+' × '+groupsCount+' = '+total()}
  function divisionAText(){return total()+' ÷ '+groupsCount+' = '+itemsPerGroup}
  function divisionBText(){return total()+' ÷ '+itemsPerGroup+' = '+groupsCount}
  function hiddenFlag(key){return !!(challenge&&!challenge.revealed&&challenge[key])}
  function equationText(){
    if(challenge?.mode==='standard'&&challenge.type==='spot-error'&&!challenge.revealed)return groupsCount+' × '+itemsPerGroup+' = '+challenge.wrongTotal;
    if(hiddenFlag('hiddenEquation'))return groupsCount+' × '+itemsPerGroup+' = ?';
    return groupsCount+' × '+itemsPerGroup+' = '+total();
  }
  function repeatedDisplay(){return hiddenFlag('hiddenRepeated')?'?':repeatedText()}
  function commutativeDisplay(){return hiddenFlag('hiddenFactFamily')?'?':commutativeText()}
  function divisionADisplay(){return hiddenFlag('hiddenFactFamily')?'?':divisionAText()}
  function divisionBDisplay(){return hiddenFlag('hiddenFactFamily')?'?':divisionBText()}
  function groupHtml(index){
    const selected=index===selectedGroup,frozen=challengeFrozen();
    return '<button type="button" class="gd-tv-group'+(selected&&!frozen?' is-selected':'')+(frozen?' is-frozen':'')+'" data-tv-group="'+index+'" aria-label="Group '+(index+1)+' with '+itemsPerGroup+' items"'+(frozen?' disabled':'')+'>'+
      '<span>Group '+(index+1)+'</span><div class="gd-tv-dots">'+Array.from({length:itemsPerGroup},()=>'<i></i>').join('')+'</div>'+
      '<strong>'+itemsPerGroup+'</strong>'+
    '</button>';
  }
  function jumpHtml(index){
    const from=index*itemsPerGroup,to=(index+1)*itemsPerGroup;
    return '<div class="gd-tv-jump" data-tv-jump="'+index+'"><span>'+from+'</span><b>+'+itemsPerGroup+'</b><span>'+to+'</span></div>';
  }
  function selectedPanel(){
    if(hiddenFlag('hiddenSelectedPanel')||(challenge?.mode==='standard'&&challengeFrozen()))return'';
    const frozen=challengeFrozen();
    return '<div class="gd-tv-selected" data-tv-selected="'+selectedGroup+'">'+
      '<div><span>Selected group</span><strong>Group '+(selectedGroup+1)+' · '+itemsPerGroup+' items</strong></div>'+
      (!frozen?'<div class="gd-row"><button class="gd-btn" id="tv-duplicate" type="button"'+(groupsCount>=12?' disabled':'')+'>Duplicate group</button>'+
      '<button class="gd-btn gd-btn--danger" id="tv-delete" type="button"'+(groupsCount<=1?' disabled':'')+'>Delete group</button></div>':'')+
    '</div>';
  }
  function challengeProgress(){
    if(!challenge||challenge.type!=='build-fact')return'';
    return 'Build the groups, then press Check.';
  }
  function toggleModelReveal(){
    if(!challenge)return;
    challenge.revealed=!challenge.revealed;
    if(challenge.mode==='standard'&&challenge.type==='build-fact'){
      if(challenge.revealed){challenge.modelBeforeReveal=snapshot();setGroups(challenge.targetGroups);setItems(challenge.targetItems)}
      else if(challenge.modelBeforeReveal){restore(challenge.modelBeforeReveal);delete challenge.modelBeforeReveal}
    }
    renderControls();draw();
  }
  function bindChallengeStageActions(){
    const endChallenge=q('[data-challenge-action="end"]',q('#gd-stage'));if(endChallenge)endChallenge.onclick=e=>{e.stopPropagation();clearChallenge()};
    const stage=q('#gd-stage');if(!stage||!challenge)return;
    const reveal=q('[data-board-action="reveal"]',stage);
    if(reveal)reveal.onclick=e=>{e.stopPropagation();toggleModelReveal()};
    const another=q('[data-challenge-action="another"]',stage);
    if(another)another.onclick=e=>{e.stopPropagation();if(challenge?.mode==='standard')generateChallenge(challenge.type)};
  }
  function draw(){
    updateChallengeAnswer();
    const t=total(),frozen=challengeFrozen(),banner=challenge&&CK?CK.bannerHtml(challenge,{label:'Times-table challenge',pupil:(challenge.type==='build-fact'?CK.pupilSpec('model',{check:()=>groupsCount===challenge.targetGroups&&itemsPerGroup===challenge.targetItems}):challenge.type==='spot-error'?CK.pupilSpec('choice',{choices:['Yes','No'],expected:challenge.answer.startsWith('Yes')?'Yes':'No',explain:true}):CK.pupilSpec(challenge.type==='write-repeated'?'addition-equation':challenge.type==='commutative-fact'?'equation':'number')),actions:challenge.mode==='standard'?[{action:'another',label:'Another like this'},{action:'end',label:'Back to setup'}]:[{action:'end',label:'End challenge'}]}):'';
    q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-tv-workbench">'+
      (challenge&&frozen?'':'<div class="gd-tv-summary">'+(challenge?.mode!=='standard'?'<div><span>Equal groups</span><strong data-tv-equation>'+equationText()+'</strong></div>':'')+
        '<div class="gd-object-toolbar"><button class="gd-btn" id="tv-undo" type="button"'+(undoStack.length&&!frozen?'':' disabled')+'>Undo</button><button class="gd-btn" id="tv-redo" type="button"'+(redoStack.length&&!frozen?'':' disabled')+'>Redo</button></div></div>')+
      (!frozen?'<div class="gd-tv-direct">'+
        '<div class="gd-tv-stepper"><span>Groups</span><div><button class="gd-btn" id="tv-groups-minus" type="button"'+(groupsCount<=1?' disabled':'')+'>−</button><strong data-tv-groups>'+groupsCount+'</strong><button class="gd-btn" id="tv-groups-plus" type="button"'+(groupsCount>=12?' disabled':'')+'>+</button></div></div>'+
        '<button class="gd-btn gd-tv-swap" id="tv-swap" type="button">Swap factors ↔</button>'+
        '<div class="gd-tv-stepper"><span>In each group</span><div><button class="gd-btn" id="tv-items-minus" type="button"'+(itemsPerGroup<=1?' disabled':'')+'>−</button><strong data-tv-items>'+itemsPerGroup+'</strong><button class="gd-btn" id="tv-items-plus" type="button"'+(itemsPerGroup>=12?' disabled':'')+'>+</button></div></div>'+
      '</div>':'')+
      '<div class="gd-tv-groups" data-tv-group-count="'+groupsCount+'">'+Array.from({length:groupsCount},(_,i)=>groupHtml(i)).join('')+
        (!frozen&&groupsCount<12?'<button class="gd-tv-add-group" id="tv-add-group" type="button"><strong>+</strong><span>Add group</span></button>':'')+'</div>'+
      selectedPanel()+
      (showRepeated&&challenge?.mode!=='standard'?'<div class="gd-tv-readout"><span>Repeated addition</span><strong data-tv-repeated>'+repeatedDisplay()+'</strong></div>':'')+
      (showJumps&&challenge?.mode!=='standard'&&!hiddenFlag('hiddenJumps')?'<div class="gd-tv-jump-section"><span>Equal jumps</span><div class="gd-tv-jumps">'+Array.from({length:groupsCount},(_,i)=>jumpHtml(i)).join('')+'</div></div>':'')+
      (showFactFamily&&challenge?.mode!=='standard'?'<div class="gd-tv-fact-family"><span>Fact family</span><div>'+
        '<strong data-tv-commutative>'+commutativeDisplay()+'</strong>'+
        '<strong data-tv-division-a>'+divisionADisplay()+'</strong>'+
        '<strong data-tv-division-b>'+divisionBDisplay()+'</strong>'+
      '</div></div>':'')+
      ''+
    '</div>';
    bindStage();bindChallengeStageActions();
  }
  function bindStage(){
    qa('[data-tv-group]',q('#gd-stage')).forEach(group=>{
      group.onclick=()=>{if(challengeFrozen())return;selectedGroup=Number(group.dataset.tvGroup);draw()};
      group.onkeydown=e=>{
        if(challengeFrozen())return;
        const index=Number(group.dataset.tvGroup);
        if(e.key==='ArrowLeft'){e.preventDefault();selectedGroup=clamp(index-1,0,groupsCount-1);draw();setTimeout(()=>q('[data-tv-group="'+selectedGroup+'"]')?.focus(),0)}
        else if(e.key==='ArrowRight'){e.preventDefault();selectedGroup=clamp(index+1,0,groupsCount-1);draw();setTimeout(()=>q('[data-tv-group="'+selectedGroup+'"]')?.focus(),0)}
        else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();mutate(deleteSelected)}
        else if(e.key.toLowerCase()==='d'){e.preventDefault();mutate(duplicateSelected)}
      };
    });
    const undoBtn=q('#tv-undo');if(undoBtn)undoBtn.onclick=undo;
    const redoBtn=q('#tv-redo');if(redoBtn)redoBtn.onclick=redo;
    const gm=q('#tv-groups-minus');if(gm)gm.onclick=()=>mutate(()=>setGroups(groupsCount-1));
    const gp=q('#tv-groups-plus');if(gp)gp.onclick=()=>mutate(()=>setGroups(groupsCount+1));
    const im=q('#tv-items-minus');if(im)im.onclick=()=>mutate(()=>setItems(itemsPerGroup-1));
    const ip=q('#tv-items-plus');if(ip)ip.onclick=()=>mutate(()=>setItems(itemsPerGroup+1));
    const swap=q('#tv-swap');if(swap)swap.onclick=()=>mutate(swapFactors);
    const add=q('#tv-add-group');if(add)add.onclick=()=>mutate(addGroup);
    const duplicate=q('#tv-duplicate');if(duplicate)duplicate.onclick=()=>mutate(duplicateSelected);
    const del=q('#tv-delete');if(del)del.onclick=()=>mutate(deleteSelected);
  }

  function workflowTabs(){
    return '<div class="gd-row gd-tv-workflow-tabs" role="tablist" aria-label="Times-table Visualiser workflow">'+
      '<button class="gd-btn'+(controlTab==='explore'?' gd-btn--primary':'')+'" type="button" data-tv-workflow="explore">Explore</button>'+
      '<button class="gd-btn'+(controlTab==='challenge'?' gd-btn--primary':'')+'" type="button" data-tv-workflow="challenge">Challenge'+(challenge?' •':'')+'</button>'+ 
      '<button class="gd-btn'+(controlTab==='export'?' gd-btn--primary':'')+'" type="button" data-tv-workflow="export">Export / reuse</button></div>';
  }
  function modelControlsHtml(){
    return field('Quick setup','<div class="gd-row"><label class="gd-tv-quick"><span>Groups</span><input class="gd-input gd-small" id="tv-a" type="number" min="1" max="12" value="'+groupsCount+'"></label><span>×</span><label class="gd-tv-quick"><span>In each</span><input class="gd-input gd-small" id="tv-b" type="number" min="1" max="12" value="'+itemsPerGroup+'"></label></div>')+
      '<div class="gd-field"><span>Show connections</span>'+
        '<label class="gd-tv-check"><input type="checkbox" id="tv-show-repeated"'+(showRepeated?' checked':'')+'> <span>Repeated addition</span></label>'+
        '<label class="gd-tv-check"><input type="checkbox" id="tv-show-jumps"'+(showJumps?' checked':'')+'> <span>Equal jumps</span></label>'+
        '<label class="gd-tv-check"><input type="checkbox" id="tv-show-family"'+(showFactFamily?' checked':'')+'> <span>Fact family</span></label>'+
      '</div>';
  }
  function exploreControlsHtml(){
    return modelControlsHtml()+
      '<div class="gd-row"><button class="gd-btn" id="tv-random" type="button">Random fact</button><button class="gd-btn" id="tv-reset" type="button">Reset 4 × 6</button></div>'+
      '<p class="gd-help">Use the controls on the model itself to add or remove equal groups, change every group together, or swap the factors. Select a group and press Delete to remove it or D to duplicate it.</p>';
  }
  function challengeObject(type,prompt,answer,extra={}){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);
    const raw={mode:'standard',type,category:meta?.category||'',title:'',prompt,promptHtml:prompt,answer:String(answer??''),answerMode:'manual',answerSource:'',revealed:false,freezeModel:true,hiddenEquation:false,hiddenRepeated:false,hiddenFactFamily:false,hiddenJumps:false,hiddenSelectedPanel:false,targetGroups:null,targetItems:null,wrongTotal:null,...extra};
    return CK?CK.normalise(raw):raw;
  }
  function randomInt(min,max){return min+Math.floor(Math.random()*(max-min+1))}
  function resetChallengeModel(){
    groupsCount=3;itemsPerGroup=4;selectedGroup=0;showRepeated=true;showJumps=true;showFactFamily=true;
  }
  function generateChallenge(type){
    const template=CHALLENGE_TEMPLATES.find(t=>t.id===type);if(!template)return;
    if(!beforeChallenge)beforeChallenge=snapshot();else restore(beforeChallenge);
    undoStack.length=0;redoStack.length=0;
    let generated=tvGenerate(type,{responseLines});
    for(let i=0;i<20&&challenge?.type===type&&challenge.prompt===generated.challenge.prompt;i++)generated=tvGenerate(type,{responseLines});
    restore(generated.diagram);
    challenge=CK?CK.normalise(generated.challenge):generated.challenge;
    challengeType=type;challengeCategory=template.category;challengeTab='standard';controlTab='challenge';exportMode='challenge';responseLines=template.category==='reason'?3:1;exportStatus='';renderControls();draw();
  }
  function restoreBeforeChallenge(){if(beforeChallenge){restore(beforeChallenge);beforeChallenge=null}}
  function clearChallenge(){
    restoreBeforeChallenge();challenge=null;challengeTab='standard';controlTab='explore';undoStack.length=0;redoStack.length=0;renderControls();draw();
  }
  function clearBoundHiding(){
    if(!challenge)return;
    challenge.hiddenEquation=false;challenge.hiddenRepeated=false;challenge.hiddenFactFamily=false;challenge.hiddenJumps=false;challenge.hiddenSelectedPanel=false;
  }
  function applyBoundHiding(source){
    clearBoundHiding();if(!challenge)return;
    if(source==='total'){
      challenge.hiddenEquation=true;challenge.hiddenRepeated=true;challenge.hiddenFactFamily=true;challenge.hiddenJumps=true;
    }else if(source==='equation')challenge.hiddenEquation=true;
    if(source==='repeated')challenge.hiddenRepeated=true;
    if(['commutative','division-a','division-b'].includes(source))challenge.hiddenFactFamily=true;
  }
  function resolveAnswerSource(source){
    if(source==='total')return String(total());
    if(source==='equation')return groupsCount+' × '+itemsPerGroup+' = '+total();
    if(source==='repeated')return repeatedText();
    if(source==='commutative')return commutativeText();
    if(source==='division-a')return divisionAText();
    if(source==='division-b')return divisionBText();
    return'';
  }
  function customAnswerSources(){
    return[
      {id:'total',label:'Total items'},
      {id:'equation',label:'Multiplication equation'},
      {id:'repeated',label:'Repeated addition'},
      {id:'commutative',label:'Commutative fact'},
      {id:'division-a',label:'Division by number of groups'},
      {id:'division-b',label:'Division by items per group'}
    ];
  }
  function updateChallengeAnswer(){
    if(!challenge||challenge.answerMode!=='bound'||!challenge.answerSource)return;
    const answer=resolveAnswerSource(challenge.answerSource);if(answer!=='')challenge.answer=answer;
    const live=q('#tv-custom-live-answer');if(live)live.textContent=challenge.answer||'—';
    if(challenge.revealed){
      const shown=q('.gd-challenge-actions em',q('#gd-stage'));if(shown)shown.textContent='Answer: '+challenge.answer;
    }
  }
  function enterCustomChallenge(){
    if(!beforeChallenge)beforeChallenge=snapshot();
    const wasCustom=challenge?.mode==='custom';
    if(CK)challenge=CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual',answerSource:''});
    if(!wasCustom)clearBoundHiding();
    challenge.freezeModel=false;challenge.revealed=false;
    challengeTab='custom';controlTab='challenge';exportMode='challenge';exportStatus='';renderControls();draw();
  }
  function setCustomAnswerSource(source){
    if(!challenge||challenge.mode!=='custom')return;
    if(source==='manual'){challenge.answerMode='manual';challenge.answerSource='';clearBoundHiding()}
    else if(source==='generated'){challenge.answerMode='bound';challenge.answerSource='';clearBoundHiding()}
    else{challenge.answerMode='bound';challenge.answerSource=source;challenge.answer=resolveAnswerSource(source);applyBoundHiding(source)}
    challenge.revealed=false;renderControls();draw();
  }
  function challengeControlsHtml(){
    if(!CK)return'<p class="gd-help">Challenge tools are unavailable.</p>';
    const tabs=CK.tabsHtml?CK.tabsHtml('tv',challengeTab):'';
    if(challengeTab==='custom'){
      const custom=challenge&&challenge.mode==='custom'?challenge:CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual'});
      return tabs+CK.editorHtml(custom,'tv',{answerSources:customAnswerSources(),generatedAnswerLabel:'Keep the generated answer'})+
        modelControlsHtml()+
        '<div class="gd-row">'+(challenge&&challenge.answer?'<button class="gd-btn" id="tv-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
        (challenge?'<button class="gd-btn" id="tv-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
        '<p class="gd-help">Custom answers can follow the total, equation, repeated addition or one of the linked fact-family statements.</p>';
    }
    const picker=CK.pickerHtml(CHALLENGE_TEMPLATES,CHALLENGE_CATEGORIES,challengeCategory,challengeType,'tv');
    const repeat=!!(challenge&&challenge.mode==='standard'&&challenge.type===challengeType);
    return tabs+picker+'<div class="gd-row"><button class="gd-btn gd-btn--primary" id="tv-generate" type="button">'+(repeat?'Another like this':'Generate challenge')+'</button>'+
      (challenge&&challenge.mode!=='custom'?'<button class="gd-btn" id="tv-edit-challenge" type="button">Edit challenge</button>':'')+
      (challenge&&challenge.answer?'<button class="gd-btn" id="tv-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
      (challenge?'<button class="gd-btn" id="tv-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
      (!challengeFrozen()&&challenge?.type==='build-fact'?modelControlsHtml():'');
  }
  function exportControlsHtml(){
    const canCard=!!challenge;
    if(!canCard&&exportMode==='challenge')exportMode='diagram';
    return '<div class="nl-panel-title"><div><strong>Use it elsewhere</strong><span>Export the equal-groups model as a clean vector diagram or a pupil-ready challenge card.</span></div></div>'+
      (canCard?'<div class="nl-export-mode tv-export-mode" role="tablist" aria-label="Export content">'+
        '<button type="button" class="'+(exportMode==='challenge'?'is-active':'')+'" data-tv-export-mode="challenge">Challenge card</button>'+
        '<button type="button" class="'+(exportMode==='diagram'?'is-active':'')+'" data-tv-export-mode="diagram">Model only</button></div>':'')+
      (canCard&&exportMode==='challenge'
        ?'<label class="gd-field"><span>Answer space</span><select class="gd-select" id="tv-response-lines">'+
          [1,2,3,4].map(n=>'<option value="'+n+'"'+(responseLines===n?' selected':'')+'>'+n+' line'+(n===1?'':'s')+'</option>').join('')+
          '</select></label><p class="gd-help">The pupil card restores the original challenge state and hides any answer-bearing representation again, even after Reveal answer or teacher testing.</p>'
        :'<p class="gd-help">Model-only export contains the current equal groups and the visible mathematical representations without editing controls.</p>')+
      '<div class="nl-export-grid tv-export-grid">'+
        '<button class="gd-btn gd-btn--primary" id="tv-copy-image" type="button">Copy '+(canCard&&exportMode==='challenge'?'challenge':'image')+'</button>'+
        '<button class="gd-btn" id="tv-png" type="button">PNG</button>'+
        '<button class="gd-btn" id="tv-svg-download" type="button">SVG</button>'+
        '<button class="gd-btn" id="tv-print" type="button">Print / PDF</button>'+
      '</div><p class="gd-help" id="tv-export-status" role="status" aria-live="polite">'+exportStatus+'</p>';
  }
  function tvSvgEl(name,attrs={},text=''){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if(text!==''&&text!=null)el.textContent=String(text);
    return el;
  }
  function exportState(pupil=false){
    if(pupil&&challenge?.mode==='standard'&&challenge.initialState)return{...challenge.initialState};
    return snapshot();
  }
  function exportHidden(key,pupil=false){
    if(!challenge)return false;
    return pupil?!!challenge[key]:hiddenFlag(key);
  }
  function stateTotal(state){return Number(state.groupsCount)*Number(state.itemsPerGroup)}
  function stateRepeated(state){return Array.from({length:Number(state.groupsCount)},()=>Number(state.itemsPerGroup)).join(' + ')+' = '+stateTotal(state)}
  function stateEquation(state,pupil=false){
    if(challenge?.mode==='standard'&&challenge.type==='spot-error'&&(pupil||!challenge.revealed))return state.groupsCount+' × '+state.itemsPerGroup+' = '+challenge.wrongTotal;
    if(exportHidden('hiddenEquation',pupil))return state.groupsCount+' × '+state.itemsPerGroup+' = ?';
    return state.groupsCount+' × '+state.itemsPerGroup+' = '+stateTotal(state);
  }
  function timesTableExportSvg({pupil=false}={}){
    if(pupil&&challenge?.mode==='standard'&&challenge.type==='build-fact'){
      const svg=tvSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 900 500',role:'img','aria-label':'Space to draw equal groups'});
      svg.appendChild(tvSvgEl('rect',{x:0,y:0,width:900,height:500,fill:'#fff'}));svg.appendChild(tvSvgEl('rect',{x:30,y:30,width:840,height:440,rx:12,fill:'#fff',stroke:'#aabcc0','stroke-width':2}));return svg;
    }
    const state=exportState(pupil),groups=Number(state.groupsCount),items=Number(state.itemsPerGroup),width=900;
    const cols=Math.min(groups,4),rows=Math.ceil(groups/cols),cardW=170,cardH=128,gap=18;
    const groupsW=cols*cardW+(cols-1)*gap,groupsX=(width-groupsW)/2,groupsY=pupil?60:115;
    const showRep=!pupil&&state.showRepeated!==false,showFamily=!pupil&&state.showFactFamily!==false;
    const repHidden=exportHidden('hiddenRepeated',pupil),familyHidden=exportHidden('hiddenFactFamily',pupil),jumpsHidden=exportHidden('hiddenJumps',pupil);
    let yAfter=groupsY+rows*cardH+(rows-1)*gap+42;
    let extra=0;
    if(showRep)extra+=66;
    if(!pupil&&state.showJumps!==false&&!jumpsHidden)extra+=70;
    if(showFamily)extra+=96;
    const height=Math.max(500,yAfter+extra+70);
    const svg=tvSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Equal groups multiplication model','data-tv-export':'model'});
    svg.appendChild(tvSvgEl('rect',{x:0,y:0,width,height,fill:'#ffffff'}));
    svg.appendChild(tvSvgEl('rect',{x:34,y:30,width:width-68,height:height-62,rx:20,fill:'#fbfcfc',stroke:'#c5d3d6','stroke-width':2,'data-tv-export-model':'1'}));
    if(!pupil)svg.appendChild(tvSvgEl('text',{x:width/2,y:78,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':30,'font-weight':800,fill:'#304b52','data-tv-export-equation':'1'},stateEquation(state,pupil)));
    for(let g=0;g<groups;g++){
      const col=g%cols,row=Math.floor(g/cols),x=groupsX+col*(cardW+gap),y=groupsY+row*(cardH+gap);
      svg.appendChild(tvSvgEl('rect',{x,y,width:cardW,height:cardH,rx:16,fill:'#f7fbfa',stroke:'#8bb9b2','stroke-width':2,'data-tv-export-group':g}));
      svg.appendChild(tvSvgEl('text',{x:x+cardW/2,y:y+24,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':13,'font-weight':800,fill:'#65787e'},'Group '+(g+1)));
      const dotCols=Math.min(items,6),dotGap=18,dotRows=Math.ceil(items/dotCols),dotStartX=x+cardW/2-((dotCols-1)*dotGap)/2,dotStartY=y+48;
      for(let i=0;i<items;i++){
        const dc=i%dotCols,dr=Math.floor(i/dotCols);
        svg.appendChild(tvSvgEl('circle',{cx:dotStartX+dc*dotGap,cy:dotStartY+dr*dotGap,r:6,fill:'#2f7d75'}));
      }
      svg.appendChild(tvSvgEl('text',{x:x+cardW/2,y:y+cardH-14,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':14,'font-weight':800,fill:'#425b62'},items+' in each'));
    }
    let y=yAfter;
    if(showRep){
      svg.appendChild(tvSvgEl('text',{x:70,y,'font-family':'Arial,sans-serif','font-size':13,'font-weight':800,fill:'#718288'},'REPEATED ADDITION'));
      svg.appendChild(tvSvgEl('text',{x:70,y:y+27,'font-family':'Arial,sans-serif','font-size':19,'font-weight':800,fill:'#304b52','data-tv-export-repeated':'1'},repHidden?'?':stateRepeated(state)));
      y+=66;
    }
    if(!pupil&&state.showJumps!==false&&!jumpsHidden){
      svg.appendChild(tvSvgEl('text',{x:70,y,'font-family':'Arial,sans-serif','font-size':13,'font-weight':800,fill:'#718288'},'EQUAL JUMPS'));
      const jumps=Array.from({length:groups},(_,i)=>(i*items)+' → '+((i+1)*items)).join('   ');
      svg.appendChild(tvSvgEl('text',{x:70,y:y+27,'font-family':'Arial,sans-serif','font-size':16,'font-weight':700,fill:'#425b62','data-tv-export-jumps':'1'},jumps));
      y+=70;
    }
    if(showFamily){
      const t=stateTotal(state),family=familyHidden?['?','?','?']:[items+' × '+groups+' = '+t,t+' ÷ '+groups+' = '+items,t+' ÷ '+items+' = '+groups];
      svg.appendChild(tvSvgEl('text',{x:70,y,'font-family':'Arial,sans-serif','font-size':13,'font-weight':800,fill:'#718288'},'FACT FAMILY'));
      family.forEach((line,i)=>svg.appendChild(tvSvgEl('text',{x:70+i*260,y:y+29,'font-family':'Arial,sans-serif','font-size':17,'font-weight':800,fill:'#304b52','data-tv-export-family':i},line)));
      y+=96;
    }
    svg.appendChild(tvSvgEl('text',{x:width-52,y:height-20,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
    return svg;
  }
  function exportTargetSvg(){
    if(exportMode!=='challenge'||!challenge||!X?.composeChallengeCardSvg)return timesTableExportSvg({pupil:false});
    const prompt=CK?CK.plainText(challenge.promptHtml||challenge.prompt||''):challenge.prompt||'';
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return X.composeChallengeCardSvg(timesTableExportSvg({pupil:true}),{
      title:challenge.title||meta?.title||'Times-table challenge',
      prompt:challenge.mode==='standard'&&challenge.type==='build-fact'?'Draw '+challenge.targetGroups+' equal groups with '+challenge.targetItems+' items in each group.':prompt,
      responseLabel:challenge.type==='build-fact'?'Draw your groups / working':challenge.category==='reason'?'Explain your thinking':'Answer',
      responseLines:challenge.type==='build-fact'?Math.max(3,responseLines):responseLines,
      brand:'99 Club Studio'
    });
  }
  function exportName(){
    const meta=challenge&&CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return exportMode==='challenge'&&challenge?(challenge.title||meta?.title||'times-table-challenge'):'times-table-equal-groups';
  }
  function exportMessage(text){exportStatus=text;const el=q('#tv-export-status');if(el)el.textContent=text}
  async function exportAction(kind){
    try{
      if(!X)throw new Error('Export tools are not available.');
      const target=exportTargetSvg(),isCard=exportMode==='challenge'&&!!challenge,name=exportName();
      if(kind==='copy'){await X.copyPng(target);exportMessage(isCard?'Challenge copied — paste it into your worksheet, slide or document.':'Equal-groups model copied — paste it into your slide or document.')}
      if(kind==='png'){await X.downloadPng(target,name,2);exportMessage(isCard?'Challenge PNG downloaded.':'Equal-groups PNG downloaded.')}
      if(kind==='svg'){X.downloadSvg(target,name);exportMessage(isCard?'Challenge SVG downloaded.':'Equal-groups SVG downloaded.')}
      if(kind==='print'){X.printSvg(target,{title:'',landscape:false});exportMessage('Print view opened. Choose “Save as PDF” in the print dialog.')}
    }catch(err){exportMessage(err?.message||'That export did not work.')}
  }
  function controlsHtml(){return workflowTabs()+(controlTab==='challenge'?challengeControlsHtml():controlTab==='export'?exportControlsHtml():exploreControlsHtml())}
  function renderControls(){q('#gd-controls').innerHTML=controlsHtml();bindControls()}
  function bindModelControls(){
    const a=q('#tv-a');if(a)a.onchange=()=>mutate(()=>setGroups(a.value));
    const b=q('#tv-b');if(b)b.onchange=()=>mutate(()=>setItems(b.value));
    const repeated=q('#tv-show-repeated');if(repeated)repeated.onchange=()=>{showRepeated=repeated.checked;draw()};
    const jumps=q('#tv-show-jumps');if(jumps)jumps.onchange=()=>{showJumps=jumps.checked;draw()};
    const family=q('#tv-show-family');if(family)family.onchange=()=>{showFactFamily=family.checked;draw()};
  }
  function bindControls(){
    const controls=q('#gd-controls');if(!controls)return;
    qa('[data-tv-workflow]',controls).forEach(button=>button.onclick=()=>{controlTab=button.dataset.tvWorkflow;renderControls()});
    if(controlTab==='export'){
      qa('[data-tv-export-mode]',controls).forEach(button=>button.onclick=()=>{exportMode=button.dataset.tvExportMode==='challenge'&&challenge?'challenge':'diagram';exportStatus='';renderControls()});
      const response=q('#tv-response-lines',controls);if(response)response.onchange=()=>{responseLines=clamp(Math.round(num(response.value,1)),1,4);renderControls()};
      const copyImage=q('#tv-copy-image',controls);if(copyImage)copyImage.onclick=()=>exportAction('copy');
      const png=q('#tv-png',controls);if(png)png.onclick=()=>exportAction('png');
      const svgDownload=q('#tv-svg-download',controls);if(svgDownload)svgDownload.onclick=()=>exportAction('svg');
      const print=q('#tv-print',controls);if(print)print.onclick=()=>exportAction('print');
      return;
    }
    bindModelControls();
    if(controlTab==='explore'){
      const random=q('#tv-random');if(random)random.onclick=()=>mutate(()=>{groupsCount=1+Math.floor(Math.random()*12);itemsPerGroup=1+Math.floor(Math.random()*12);selectedGroup=0});
      const reset=q('#tv-reset');if(reset)reset.onclick=()=>mutate(()=>{groupsCount=4;itemsPerGroup=6;selectedGroup=0});
      return;
    }
    if(controlTab!=='challenge')return;
    qa('[data-tv-challenge-tab]',q('#gd-controls')).forEach(button=>button.onclick=()=>{
      if(button.dataset.tvChallengeTab==='custom')enterCustomChallenge();
      else{challengeTab='standard';renderControls()}
    });
    qa('[data-tv-challenge-cat]',q('#gd-controls')).forEach(button=>button.onclick=()=>{
      challengeCategory=button.dataset.tvChallengeCat;
      const first=CHALLENGE_TEMPLATES.find(t=>t.category===challengeCategory);if(first)challengeType=first.id;
      renderControls();
    });
    qa('[data-tv-challenge-type]',q('#gd-controls')).forEach(button=>button.onclick=()=>{challengeType=button.dataset.tvChallengeType;renderControls()});
    const generate=q('#tv-generate');if(generate)generate.onclick=()=>generateChallenge(challengeType);
    const edit=q('#tv-edit-challenge');if(edit)edit.onclick=enterCustomChallenge;
    const reveal=q('#tv-reveal');if(reveal)reveal.onclick=toggleModelReveal;
    const clear=q('#tv-clear-challenge');if(clear)clear.onclick=clearChallenge;
    if(challengeTab==='custom'&&challenge){
      const title=q('#tv-custom-title');if(title)title.oninput=()=>{challenge.title=title.value.slice(0,100);draw()};
      const prompt=q('#tv-custom-prompt');if(prompt)prompt.oninput=()=>{challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml);draw()};
      const source=q('#tv-custom-answer-source');if(source)source.onchange=()=>setCustomAnswerSource(source.value);
      const answer=q('#tv-custom-answer');if(answer)answer.oninput=()=>{challenge.answer=answer.value.slice(0,400);challenge.answerMode='manual';challenge.answerSource='';draw()};
      qa('[data-gd-rich-action]',q('#gd-controls')).forEach(button=>button.onclick=()=>{CK.applyFormat(prompt,button.dataset.gdRichAction);challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml);draw()});
    }
  }

  setPanels(controlsHtml(),'');
  bindControls();
  draw();
  G.publishingLive=()=>{if(challenge&&challenge.mode!=='custom')return null;return G.publishing.captureLiveDiagram(pupil=>timesTableExportSvg({pupil}),challenge,responseLines)};
  G.lessonState?.register('times-table',()=>({diagram:snapshot(),challenge,beforeChallenge,pupil:CK?.capturePupil?.(challenge),controlTab,challengeTab,challengeCategory,challengeType,exportMode,responseLines}),saved=>{
    restore(saved.diagram);challenge=saved.challenge?CK.normalise(saved.challenge):null;beforeChallenge=saved.beforeChallenge||null;
    if(Object.prototype.hasOwnProperty.call(saved,'controlTab'))controlTab=saved.controlTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeTab'))challengeTab=saved.challengeTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeCategory'))challengeCategory=saved.challengeCategory;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeType'))challengeType=saved.challengeType;
    if(Object.prototype.hasOwnProperty.call(saved,'exportMode'))exportMode=saved.exportMode;
    if(Object.prototype.hasOwnProperty.call(saved,'responseLines'))responseLines=saved.responseLines;
    CK?.restorePupil?.(challenge,saved.pupil);renderControls();draw();
  });

}

const FE_TEMPLATES=[
    {id:'prime-or-composite',category:'read',title:'Prime or composite?',desc:'Classify a number from its factors.'},
    {id:'missing-factor',category:'read',title:'Missing factor',desc:'Complete a factor pair for the shown number.'},
    {id:'divisible-by',category:'read',title:'Divisibility check',desc:'Decide whether a number is divisible by a given divisor.'},
    {id:'common-factors',category:'compare',title:'Common factors',desc:'Find the factors shared by two numbers.'},
    {id:'hcf',category:'compare',title:'Highest common factor',desc:'Find the HCF of two numbers.'},
    {id:'lcm',category:'compare',title:'Lowest common multiple',desc:'Find the LCM of two numbers.'},
    {id:'explain-prime',category:'reason',title:'Explain why it is prime',desc:'Use the factor evidence to justify a prime classification.'}
  ];
function fe_factors(n){const out=[];for(let i=1;i<=Math.sqrt(n);i++)if(n%i===0){out.push(i);if(i!==n/i)out.push(n/i)}return out.sort((x,y)=>x-y)}
function fe_factorPairs(n){const out=[];for(let i=1;i*i<=n;i++)if(n%i===0)out.push([i,n/i]);return out}
function fe_primeFactors(n){let x=n,out=[];for(let p=2;p*p<=x;p++)while(x%p===0){out.push(p);x/=p}if(x>1)out.push(x);return out}
function fe_isPrime(n){return fe_factors(n).length===2}
function fe_gcd2(x,y){while(y){const t=x%y;x=y;y=t}return Math.abs(x)}
function fe_lcm2(x,y){return Math.abs(x*y)/fe_gcd2(x,y)}

function feSettings(model={}){return {responseLines:clamp(Math.round(Number(model.responseLines??model.settings?.responseLines)||1),1,4)}}
function feTypes(){return FE_TEMPLATES.map(t=>({id:t.id,label:t.title}))}
function feGenerate(type,settings={},rng=Math.random,previous=''){
 const meta=FE_TEMPLATES.find(t=>t.id===type);if(!meta)throw Error('Unknown factors challenge.');
 let a=36,b=24,compare=false,selectedSide='a',selectedPair=0,challenge,variantKey='';
 const pick=list=>{const pool=list.filter(v=>JSON.stringify(v)!==previous),v=pool[Math.floor(rng()*pool.length)];variantKey=JSON.stringify(v);return v};
 const challengeObject=(type,prompt,answer,extra={})=>({mode:'standard',type,category:meta.category,title:'',prompt,promptHtml:prompt,answer:String(answer),answerMode:'manual',answerSource:'',revealed:false,hiddenClassificationSide:'',hiddenPairSide:'',hiddenPairIndex:null,hiddenAllPairsSide:'',hiddenDivisor:null,hiddenDivisorSide:'',hiddenPrimeSide:'',hiddenCommonFactors:false,hiddenHcf:false,hiddenLcm:false,...extra});
    if(type==='prime-or-composite'){
      a=pick([29,21,37,49,23,51,41,57,31,27]);compare=false;
      challenge=challengeObject(type,'Is '+a+' prime or composite? Use the factor evidence to decide.',fe_isPrime(a)?'Prime':'Composite',{hiddenClassificationSide:'a',hiddenPrimeSide:'a'});
    }else if(type==='missing-factor'){
      const item=pick([[36,4],[24,3],[42,6],[48,4],[56,7],[63,7],[72,8],[45,5]]);
      a=item[0];compare=false;selectedPair=fe_factorPairs(a).findIndex(p=>p[0]===item[1]);
      challenge=challengeObject(type,'Complete the selected factor pair: '+item[1]+' × ? = '+a+'.',String(a/item[1]),{hiddenPairSide:'a',hiddenPairIndex:selectedPair});
    }else if(type==='divisible-by'){
      const item=pick([[42,6],[45,6],[36,4],[35,4],[54,9],[56,9],[75,5],[72,5]]);
      a=item[0];compare=false;const divisor=item[1],yes=a%divisor===0;
      challenge=challengeObject(type,'Is '+a+' divisible by '+divisor+'? Explain using the evidence shown.',yes?'Yes. '+a+' ÷ '+divisor+' = '+a/divisor+'.':'No. '+a+' is not a multiple of '+divisor+'.',{hiddenDivisor:divisor,hiddenDivisorSide:'a'});
    }else if(type==='common-factors'||type==='hcf'){
      [a,b]=pick([[36,24],[18,30],[48,60],[42,28],[32,40],[45,60]]);compare=true;
      const list=fe_factors(a).filter(n=>b%n===0);
      challenge=type==='common-factors'?challengeObject(type,'What are the common factors of '+a+' and '+b+'?',list.join(', '),{hiddenCommonFactors:true}):challengeObject(type,'What is the highest common factor of '+a+' and '+b+'?',String(fe_gcd2(a,b)),{hiddenHcf:true});
    }else if(type==='lcm'){
      [a,b]=pick([[12,18],[4,6],[8,12],[6,15],[9,12],[10,15],[14,21]]);compare=true;
      challenge=challengeObject(type,'What is the lowest common multiple of '+a+' and '+b+'?',String(fe_lcm2(a,b)),{hiddenLcm:true});
    }else{
      a=pick([31,17,19,23,29,37,41,43]);compare=false;
      challenge=challengeObject(type,'Explain why '+a+' is prime using the factor information shown.',a+' has exactly two factors: 1 and '+a+'.',{hiddenClassificationSide:'a',hiddenPrimeSide:'a'});
    }

 challenge.variantKey=variantKey;
 const diagram={a,b,compare,selectedSide,selectedPair};
 return {type,settings:feSettings(settings),diagram,challenge};
}
function fePublicationData(model){
 const c=model.challenge?JSON.parse(JSON.stringify(model.challenge)):null;
 if(c?.mode==='custom')throw Error('Use individual export for custom factor tasks.');
 if(c)c.revealed=false;
 return {type:c?.type,settings:feSettings(model),diagram:JSON.parse(JSON.stringify(model.diagram||model)),challenge:c};
}
function fePaper(data,teacher=false,graphicOnly=false){
 const d=data.diagram,c=data.challenge,type=c?.type,numbers=d.compare?[d.a,d.b]:[d.a];
 const W=800,rowsMax=Math.max(...numbers.map(n=>Math.ceil(fe_factorPairs(n).length/3)));
 const H=type==='missing-factor'?210:type==='divisible-by'?100:type==='lcm'?220:!c?330+rowsMax*30:80+rowsMax*30+(teacher?40:0);
 const el=(name,attrs={},value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n};
 const svg=el('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Factor and multiple evidence'});
 const add=(name,attrs,value)=>svg.appendChild(el(name,attrs,value));
 const text=(x,y,value,attrs={})=>add('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':22,'font-weight':600,fill:'#304b52',...attrs},value);
 add('rect',{width:W,height:H,fill:'#fff'});
 if(type==='missing-factor'){
   const [r,k]=fe_factorPairs(d.a)[d.selectedPair];
   text(W/2,32,r+' × '+(teacher?k:'?')+' = '+d.a,{'data-fe-paper-equation':'1'});
   const cell=Math.min(32,600/k,146/r),x=(W-k*cell)/2,y=52;
   for(let i=0;i<r;i++)for(let j=0;j<k;j++)add('rect',{x:x+j*cell,y:y+i*cell,width:cell,height:cell,fill:'#e8f4f1',stroke:'#77918e','stroke-width':1,'data-fe-paper-cell':'1'});
 }else if(type==='divisible-by'){
   text(W/2,56,d.a+' ÷ '+c.hiddenDivisor+' = '+(teacher?Math.floor(d.a/c.hiddenDivisor)+(d.a%c.hiddenDivisor?' r '+d.a%c.hiddenDivisor:''):'?'),{'data-fe-paper-equation':'1'});
 }else{
   const common=d.compare?fe_factors(d.a).filter(n=>d.b%n===0):[],lcm=d.compare?fe_lcm2(d.a,d.b):0;
   numbers.forEach((n,i)=>{
     const cw=W/numbers.length,cx=cw*(i+.5),left=i*cw;
     text(cx,29,n,{'font-size':26,'font-weight':800});
     text(cx,57,type==='lcm'?'First 12 multiples':'Factor pairs',{'font-size':16,fill:'#52666d'});
     const values=type==='lcm'?Array.from({length:12},(_,j)=>n*(j+1)):fe_factorPairs(n);
     values.forEach((v,j)=>{
       const x=left+cw*(j%3+.5)/3,y=86+Math.floor(j/3)*30;
       const highlighted=teacher&&type==='lcm'&&v===lcm;
       if(highlighted)add('rect',{x:x-cw/6+8,y:y-23,width:cw/3-16,height:29,rx:5,fill:'#d9eee9','data-fe-paper-highlight':'1'});
       text(x,y,Array.isArray(v)?v.join(' × '):v,{'font-size':20});
     });
     if(!c){
       const y=90+rowsMax*30;
       text(cx,y,fe_isPrime(n)?'Prime number':'Composite number',{'font-size':17});
       text(cx,y+29,'Prime factors: '+fe_primeFactors(n).join(' × '),{'font-size':17});
       text(cx,y+61,'First 12 multiples',{'font-size':16});
       Array.from({length:12},(_,j)=>n*(j+1)).forEach((v,j)=>text(left+cw*(j%3+.5)/3,y+91+Math.floor(j/3)*24,v,{'font-size':16}));
     }
   });
   if(d.compare)add('line',{x1:W/2,y1:12,x2:W/2,y2:teacher&&['common-factors','hcf'].includes(type)?H-44:H-12,stroke:'#d6e0e0'});
   if(teacher&&['common-factors','hcf'].includes(type))text(W/2,H-12,'Common factors: '+common.join(', '),{'font-size':19,'data-fe-paper-common':'1'});
   if(!c&&d.compare){text(W/2,H-12,'HCF: '+fe_gcd2(d.a,d.b)+' · LCM: '+lcm,{'font-size':17,stroke:'#fff','stroke-width':4,'paint-order':'stroke'})}
 }
 if(!c||graphicOnly)return svg;
 const lines=Math.max(data.settings.responseLines,['explain-prime','divisible-by','common-factors'].includes(type)?2:1);
 return G.exportTools.composeWorksheetCardSvg(svg,{title:FE_TEMPLATES.find(t=>t.id===type)?.title||'Factors challenge',prompt:c.prompt,responseMode:lines>1?'lines':'box',responseLabel:['explain-prime','divisible-by'].includes(type)?'Explain your thinking':'Answer',responseLines:lines,paperStyle:'plain',answer:c.answer,showAnswer:teacher,diagramMaxHeight:300});
}
G.factorPaperModel={settings:feSettings,types:feTypes,generate:feGenerate,render:fePaper};
if(G.publishing)G.publishing.register('factors',{
 label:'Factors & multiples',types:feTypes,
 title:item=>item.kind==='diagram'?'Factors & multiples illustration':FE_TEMPLATES.find(t=>t.id===item.data.type)?.title||'Factors challenge',
 signature:d=>JSON.stringify([d.type,d.challenge.prompt]),
 recipe:(model,type)=>({type,settings:feSettings(model)}),
 generate(recipe,rng){const ids=feTypes().map(t=>t.id);return feGenerate(recipe.type==='all'?ids[Math.floor(rng()*ids.length)]:recipe.type,recipe.settings,rng)},
 capture(model){const d=fePublicationData(model);return [G.publishing.record('factors',d.challenge?'challenge':'diagram',d,d.challenge?{type:d.type,settings:d.settings}:null)]},
 answerSummary:item=>item.data.challenge.answer,
 answerGraphic:item=>fePaper(item.data,true,true),
 answerNote:item=>{const type=item.data.type;if(type==='common-factors')return 'Accept the complete set in any order, without additional numbers.';if(type==='explain-prime')return 'Accept equivalent reasoning that identifies exactly two positive factors, 1 and the number itself.';if(type==='divisible-by')return 'Accept an equivalent correct divisibility rule, multiplication fact or division with remainder.';if(type==='hcf')return 'The answer must be the greatest factor of both numbers.';if(type==='lcm')return 'The answer must be the smallest positive multiple shared by both numbers.';return ''},
 render(item,teacher){return fePaper(item.data,teacher)}
});

function factorExplorer(){
  const CK=G.challengeKit,X=G.exportTools;
  let a=36,b=24,compare=false,selectedSide='a',selectedPair=0;
  const undoStack=[],redoStack=[];
  const DIVISORS=[2,3,4,5,6,8,9,10];
  const CHALLENGE_CATEGORIES=[
    {id:'read',label:'Factors & primes'},
    {id:'compare',label:'Compare numbers'},
    {id:'reason',label:'Reasoning'}
  ];
  const CHALLENGE_TEMPLATES=FE_TEMPLATES;
  let controlTab='explore',challengeTab='standard',challengeCategory='read',challengeType='prime-or-composite',challenge=null,beforeChallenge=null;
  let exportMode='diagram',responseLines=1,exportStatus='';

  function norm(value,fallback=2){return clamp(Math.round(Number(value)||fallback),2,500)}
  function factors(n){const out=[];for(let i=1;i<=Math.sqrt(n);i++)if(n%i===0){out.push(i);if(i!==n/i)out.push(n/i)}return out.sort((x,y)=>x-y)}
  function factorPairs(n){const out=[];for(let i=1;i*i<=n;i++)if(n%i===0)out.push([i,n/i]);return out}
  function primeFactors(n){let x=n,out=[];for(let p=2;p*p<=x;p++)while(x%p===0){out.push(p);x/=p}if(x>1)out.push(x);return out}
  function isPrime(n){return factors(n).length===2}
  function gcd2(x,y){while(y){const t=x%y;x=y;y=t}return Math.abs(x)}
  function lcm2(x,y){return Math.abs(x*y)/gcd2(x,y)}
  function snapshot(){return{a,b,compare,selectedSide,selectedPair}}
  function restore(s){
    a=norm(s?.a,36);b=norm(s?.b,24);compare=!!s?.compare;
    selectedSide=s?.selectedSide==='b'?'b':'a';
    selectedPair=Math.max(0,Math.round(Number(s?.selectedPair)||0));
    if(!compare&&selectedSide==='b')selectedSide='a';
  }
  function remember(){undoStack.push(snapshot());if(undoStack.length>60)undoStack.shift();redoStack.length=0}
  function challengeFrozen(){return !!(challenge&&challenge.mode==='standard')}
  function mutate(fn){if(challengeFrozen())return;remember();fn();clampPair();draw();renderControls()}
  function undo(){if(!undoStack.length||challengeFrozen())return;redoStack.push(snapshot());restore(undoStack.pop());clampPair();draw();renderControls()}
  function redo(){if(!redoStack.length||challengeFrozen())return;undoStack.push(snapshot());restore(redoStack.pop());clampPair();draw();renderControls()}
  function currentNumber(){return selectedSide==='b'&&compare?b:a}
  function currentPairs(){return factorPairs(currentNumber())}
  function clampPair(){selectedPair=clamp(selectedPair,0,Math.max(0,currentPairs().length-1))}
  function setA(v){a=norm(v,a);if(selectedSide==='a')selectedPair=0}
  function setB(v){b=norm(v,b);if(selectedSide==='b')selectedPair=0}
  function setCompare(on){compare=!!on;if(!compare&&selectedSide==='b'){selectedSide='a';selectedPair=0}}
  function pairLabel(pair){return pair[0]+' × '+pair[1]}
  function factorisationText(n){return primeFactors(n).join(' × ')}
  function multiples(n){return Array.from({length:12},(_,i)=>n*(i+1))}
  function commonFactors(){if(!compare)return[];const fb=new Set(factors(b));return factors(a).filter(x=>fb.has(x))}
  function divisibilityHtml(n,prefix){
    return '<div class="gd-fe-divisibility" data-fe-divisibility="'+prefix+'">'+DIVISORS.map(d=>{
      const r=n%d,yes=r===0;
      const hidden=!!(challenge&&!challenge.revealed&&challenge.hiddenDivisor===d&&challenge.hiddenDivisorSide===prefix);
      return '<div class="gd-fe-divisor'+(yes?' is-divisible':'')+'" data-fe-divisor="'+prefix+'-'+d+'"><span>÷ '+d+'</span><strong>'+(hidden?'?':(yes?'Yes':'r '+r))+'</strong></div>';
    }).join('')+'</div>';
  }
  function pairButtons(n,side){
    const common=new Set(commonFactors());
    return factorPairs(n).map((pair,i)=>{
      const active=selectedSide===side&&selectedPair===i;
      const shared=compare&&(common.has(pair[0])||common.has(pair[1]));
      const hidden=!!(challenge&&!challenge.revealed&&((challenge.hiddenPairSide===side&&challenge.hiddenPairIndex===i)||challenge.hiddenAllPairsSide===side));
      return '<button type="button" class="gd-factor-pair gd-fe-pair'+(active?' is-selected':'')+(shared?' is-common':'')+'" data-fe-pair="'+side+'-'+i+'" data-fe-side="'+side+'" data-fe-index="'+i+'"'+(challengeFrozen()?' disabled':'')+'>'+(hidden?(pair[0]+' × ?'):pairLabel(pair))+'</button>';
    }).join('');
  }
  function multipleChips(n,side){
    const other=side==='a'?b:a;
    return multiples(n).map((x,i)=>{
      const common=compare&&x%other===0;
      return '<span class="gd-multiple gd-fe-multiple'+(common?' is-common':'')+'" data-fe-multiple="'+side+'-'+i+'" title="'+(common?'Common multiple':'Multiple '+(i+1))+'">'+x+'</span>';
    }).join('');
  }
  function numberCard(n,side,label){
    const fs=factors(n),hideClass=!!(challenge&&!challenge.revealed&&challenge.hiddenClassificationSide===side);
    return '<section class="gd-fe-number-card" data-fe-card="'+side+'">'+
      '<div class="gd-fe-card-head"><div><span>'+label+'</span><strong>'+n+'</strong><em>'+(hideClass?'?':(isPrime(n)?'Prime number':'Composite · '+fs.length+' factors'))+'</em></div>'+
        (challengeFrozen()?'':'<div class="gd-object-toolbar"><button class="gd-btn" type="button" data-fe-step="'+side+'--">−1</button><button class="gd-btn" type="button" data-fe-step="'+side+'-+">+1</button></div>')+'</div>'+
      '<div><span class="gd-fe-label">Factor pairs</span><div class="gd-factor-pairs">'+pairButtons(n,side)+'</div></div>'+
      '<div><span class="gd-fe-label">First 12 multiples</span><div class="gd-multiples">'+multipleChips(n,side)+'</div></div>'+
      '<div><span class="gd-fe-label">Prime factorisation</span><div class="gd-readout gd-fe-prime" data-fe-prime="'+side+'">'+((challenge&&!challenge.revealed&&challenge.hiddenPrimeSide===side)?'?':factorisationText(n))+'</div></div>'+
      '<div><span class="gd-fe-label">Divisibility checks</span>'+divisibilityHtml(n,side)+'</div>'+
    '</section>';
  }
  function arrayDiagram(){
    const n=currentNumber(),pairs=currentPairs(),pair=pairs[selectedPair]||pairs[0]||[1,n];
    const rows=pair[0],cols=pair[1],W=520,H=250,pad=52,gridW=W-2*pad,gridH=H-2*pad;
    let lines='';
    const vCount=Math.min(cols,24),hCount=Math.min(rows,16);
    for(let i=1;i<vCount;i++){const x=pad+gridW*i/vCount;lines+='<line x1="'+x+'" y1="'+pad+'" x2="'+x+'" y2="'+(pad+gridH)+'"></line>'}
    for(let i=1;i<hCount;i++){const y=pad+gridH*i/hCount;lines+='<line x1="'+pad+'" y1="'+y+'" x2="'+(pad+gridW)+'" y2="'+y+'"></line>'}
    const hideSelected=!!(challenge&&!challenge.revealed&&challenge.hiddenPairSide===selectedSide&&challenge.hiddenPairIndex===selectedPair);
    const pairText=hideSelected?rows+' × ? = '+n:rows+' × '+cols+' = '+n;
    const aria=hideSelected?rows+' rows by an unknown number of columns equals '+n:rows+' rows by '+cols+' columns equals '+n;
    return '<div class="gd-fe-array-panel"><div class="gd-fe-array-head"><span>Selected factor rectangle</span><strong data-fe-selected-pair>'+pairText+'</strong></div>'+
      '<svg class="gd-fe-array" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+aria+'">'+
        '<rect x="'+pad+'" y="'+pad+'" width="'+gridW+'" height="'+gridH+'"></rect><g>'+lines+'</g>'+
        '<text x="'+(W/2)+'" y="28" text-anchor="middle">'+(hideSelected?'? columns':cols+' columns')+'</text><text x="18" y="'+(H/2)+'" text-anchor="middle" transform="rotate(-90 18 '+(H/2)+')">'+rows+' rows</text>'+
      '</svg><p class="gd-help">'+(cols>24||rows>16?'Large arrays are simplified visually, but the factor pair is exact.':'Each grid division represents one row or column.')+'</p></div>';
  }
  function compareSummary(){
    if(!compare)return'';
    const cf=commonFactors(),h=gcd2(a,b),l=lcm2(a,b),hide=challenge&&!challenge.revealed;
    return '<div class="gd-fe-common" data-fe-common-summary><div><span>Common factors</span><strong>'+(hide&&challenge.hiddenCommonFactors?'?':cf.join(', '))+'</strong></div><div><span>Highest common factor</span><strong data-fe-hcf>'+(hide&&challenge.hiddenHcf?'?':h)+'</strong></div><div><span>Lowest common multiple</span><strong data-fe-lcm>'+(hide&&challenge.hiddenLcm?'?':l)+'</strong></div></div>';
  }
  // A challenge shows evidence, not the teaching dashboard or precomputed answers.
  function questionEvidence(){
    const type=challenge.type;
    if(type==='missing-factor')return arrayDiagram();
    if(type==='divisible-by')return '<div class="gd-fe-question-number">'+a+' ÷ '+challenge.hiddenDivisor+' = ?</div>';
    const useMultiples=type==='lcm';
    return '<div class="gd-fe-question-evidence">'+(compare?[a,b]:[a]).map(n=>'<section><strong class="gd-fe-question-number">'+n+'</strong><span class="gd-fe-label">'+(useMultiples?'First 12 multiples':'Factor pairs')+'</span><div class="gd-fe-question-values">'+(useMultiples?multiples(n).map(v=>'<span>'+v+'</span>'):factorPairs(n).map(pair=>'<span>'+pairLabel(pair)+'</span>')).join('')+'</div></section>').join('')+'</div>';
  }
  function questionEvidenceSvg(){
    const type=challenge.type,useMultiples=type==='lcm',numbers=compare?[a,b]:[a],width=920,height=type==='missing-factor'?320:type==='divisible-by'?160:270;
    const svg=feSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Factor question evidence'});
    svg.appendChild(feSvgEl('rect',{x:0,y:0,width,height,fill:'#fff'}));
    const text=(x,y,value,size=22)=>svg.appendChild(feSvgEl('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':size,'font-weight':700,fill:'#304b52'},value));
    if(type==='missing-factor'){
      const [rows,cols]=currentPairs()[selectedPair];text(460,36,rows+' × ? = '+a,26);
      const w=cols*24,h=rows*24,x=(width-w)/2,y=70;
      svg.appendChild(feSvgEl('rect',{x,y,width:w,height:h,fill:'#e8f4f1',stroke:'#77918e','stroke-width':2}));
      for(let i=1;i<cols;i++)svg.appendChild(feSvgEl('line',{x1:x+i*24,y1:y,x2:x+i*24,y2:y+h,stroke:'#9ab9b4'}));
      for(let i=1;i<rows;i++)svg.appendChild(feSvgEl('line',{x1:x,y1:y+i*24,x2:x+w,y2:y+i*24,stroke:'#9ab9b4'}));
    }else if(type==='divisible-by')text(460,86,a+' ÷ '+challenge.hiddenDivisor+' = ?',30);
    else numbers.forEach((n,i)=>{
      const colW=width/numbers.length,center=colW*(i+.5);text(center,38,n,30);text(center,72,useMultiples?'First 12 multiples':'Factor pairs',16);
      const values=useMultiples?multiples(n).map(String):factorPairs(n).map(pairLabel);
      values.forEach((v,j)=>text(i*colW+(j%3+.5)*colW/3,112+Math.floor(j/3)*38,v,20));
    });
    return svg;
  }
  function bindChallengeStageActions(){
    const endChallenge=q('[data-challenge-action="end"]',q('#gd-stage'));if(endChallenge)endChallenge.onclick=e=>{e.stopPropagation();clearChallenge()};
    const stage=q('#gd-stage');if(!stage||!challenge)return;
    const reveal=q('[data-board-action="reveal"]',stage);if(reveal)reveal.onclick=e=>{e.stopPropagation();challenge.revealed=!challenge.revealed;renderControls();draw()};
    const another=q('[data-challenge-action="another"]',stage);if(another)another.onclick=e=>{e.stopPropagation();if(challenge?.mode==='standard')generateChallenge(challenge.type)};
  }
  function draw(){
    updateChallengeAnswer();
    const banner=challenge&&CK?CK.bannerHtml(challenge,{label:'Factors & multiples challenge',pupil:(challenge.type==='prime-or-composite'?CK.pupilSpec('choice',{choices:['Prime','Composite']}):challenge.type==='divisible-by'?CK.pupilSpec('choice',{choices:['Yes','No'],expected:/^yes/i.test(challenge.answer)?'Yes':'No',explain:true}):challenge.type==='explain-prime'?CK.pupilSpec('discuss'):CK.pupilSpec(challenge.type==='common-factors'?'set':'number')),actions:challenge.mode==='standard'?[{action:'another',label:'Another like this'},{action:'end',label:'Back to setup'}]:[{action:'end',label:'End challenge'}]}):'';
    if(challenge?.mode==='standard'&&!challenge.revealed){q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-fe-workbench is-focused-challenge">'+questionEvidence()+'</div>';bindChallengeStageActions();return}
    q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-fe-workbench">'+
      '<div class="gd-fe-summary"><div><span>Factors & multiples</span><strong>'+(compare?a+' and '+b:a)+'</strong></div><div class="gd-object-toolbar"><button class="gd-btn" id="fe-undo" type="button"'+(undoStack.length?'':' disabled')+'>Undo</button><button class="gd-btn" id="fe-redo" type="button"'+(redoStack.length?'':' disabled')+'>Redo</button></div></div>'+
      compareSummary()+
      '<div class="gd-fe-cards">'+numberCard(a,'a','Number A')+(compare?numberCard(b,'b','Number B'):'')+'</div>'+
      arrayDiagram()+
    '</div>';
    bindStage();bindChallengeStageActions();
  }
  function bindStage(){
    qa('[data-fe-step]',q('#gd-stage')).forEach(button=>button.onclick=()=>{
      const code=button.dataset.feStep,side=code[0],delta=code.endsWith('--')?-1:1;
      mutate(()=>{selectedSide=side;if(side==='a')setA(a+delta);else setB(b+delta)});
    });
    qa('[data-fe-pair]',q('#gd-stage')).forEach(button=>button.onclick=()=>{
      if(challengeFrozen())return;selectedSide=button.dataset.feSide;selectedPair=Number(button.dataset.feIndex)||0;draw();renderControls();
    });
    const u=q('#fe-undo');if(u)u.onclick=undo;
    const r=q('#fe-redo');if(r)r.onclick=redo;
  }
  function workflowTabs(){
    return '<div class="gd-row gd-fe-workflow-tabs" role="tablist" aria-label="Factor Explorer workflow">'+
      '<button class="gd-btn'+(controlTab==='explore'?' gd-btn--primary':'')+'" type="button" data-fe-workflow="explore">Explore</button>'+
      '<button class="gd-btn'+(controlTab==='challenge'?' gd-btn--primary':'')+'" type="button" data-fe-workflow="challenge">Challenge'+(challenge?' •':'')+'</button>'+
      '<button class="gd-btn'+(controlTab==='export'?' gd-btn--primary':'')+'" type="button" data-fe-workflow="export">Export / reuse</button></div>';
  }
  function modelControlsHtml(){
    return field('Number A','<input class="gd-input" id="fe-a" type="number" min="2" max="500" value="'+a+'">','Use the model to inspect factor pairs, multiples, prime factors and divisibility.')+
      '<label class="gd-tv-check"><input type="checkbox" id="fe-compare"'+(compare?' checked':'')+'> <span>Compare with a second number</span></label>'+
      (compare?field('Number B','<input class="gd-input" id="fe-b" type="number" min="2" max="500" value="'+b+'">','Common factors and the lowest common multiple are highlighted automatically.'):'');
  }
  function exploreControlsHtml(){
    return modelControlsHtml()+
      '<div class="gd-row"><button class="gd-btn" id="fe-random" type="button">Random number'+(compare?'s':'')+'</button><button class="gd-btn" id="fe-reset" type="button">Reset</button></div>'+
      '<p class="gd-help">Click any factor pair to inspect it as a rectangle. In compare mode, shared factors and common multiples are highlighted, with HCF and LCM shown above.</p>';
  }
  function challengeObject(type,prompt,answer,extra={}){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);
    const raw={mode:'standard',type,category:meta?.category||'',title:'',prompt,promptHtml:prompt,answer:String(answer??''),answerMode:'manual',answerSource:'',revealed:false,hiddenClassificationSide:'',hiddenPairSide:'',hiddenPairIndex:null,hiddenAllPairsSide:'',hiddenDivisor:null,hiddenDivisorSide:'',hiddenPrimeSide:'',hiddenCommonFactors:false,hiddenHcf:false,hiddenLcm:false,...extra};
    return CK?CK.normalise(raw):raw;
  }
  function resolveAnswerSource(source){
    if(source==='classification-a')return isPrime(a)?'Prime':'Composite';
    if(source==='factors-a')return factors(a).join(', ');
    if(source==='prime-a')return factorisationText(a);
    if(source==='common-factors'&&compare)return commonFactors().join(', ');
    if(source==='hcf'&&compare)return String(gcd2(a,b));
    if(source==='lcm'&&compare)return String(lcm2(a,b));
    return'';
  }
  function customAnswerSources(){
    const out=[
      {id:'classification-a',label:'Number A: prime or composite'},
      {id:'factors-a',label:'Number A: all factors'},
      {id:'prime-a',label:'Number A: prime factorisation'}
    ];
    if(compare)out.push({id:'common-factors',label:'Common factors'},{id:'hcf',label:'Highest common factor'},{id:'lcm',label:'Lowest common multiple'});
    return out;
  }
  function clearBoundHiding(){
    if(!challenge)return;
    challenge.hiddenClassificationSide='';challenge.hiddenPrimeSide='';challenge.hiddenAllPairsSide='';challenge.hiddenCommonFactors=false;challenge.hiddenHcf=false;challenge.hiddenLcm=false;
  }
  function applyBoundHiding(source){
    clearBoundHiding();if(!challenge)return;
    if(source==='classification-a')challenge.hiddenClassificationSide='a';
    if(source==='factors-a')challenge.hiddenAllPairsSide='a';
    if(source==='prime-a')challenge.hiddenPrimeSide='a';
    if(source==='common-factors')challenge.hiddenCommonFactors=true;
    if(source==='hcf')challenge.hiddenHcf=true;
    if(source==='lcm')challenge.hiddenLcm=true;
  }
  function updateChallengeAnswer(){
    if(!challenge||challenge.answerMode!=='bound'||!challenge.answerSource)return;
    const answer=resolveAnswerSource(challenge.answerSource);if(answer!=='')challenge.answer=answer;
    const live=q('#fe-custom-live-answer');if(live)live.textContent=challenge.answer||'—';
    if(challenge.revealed){const shown=q('.gd-challenge-actions em',q('#gd-stage'));if(shown)shown.textContent='Answer: '+challenge.answer}
  }
  function generateChallenge(type){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);if(!meta)return;
    if(!beforeChallenge)beforeChallenge=snapshot();else restore(beforeChallenge);
    undoStack.length=0;redoStack.length=0;
    const generated=feGenerate(type,{responseLines},Math.random,challenge?.type===type?challenge.variantKey:'');
    restore(generated.diagram);
    challenge=CK?CK.normalise(generated.challenge):generated.challenge;
    challengeType=type;challengeCategory=meta.category;challengeTab='standard';controlTab='challenge';exportMode='challenge';responseLines=meta.category==='reason'?3:1;exportStatus='';renderControls();draw();
  }
  function enterCustomChallenge(){
    if(!beforeChallenge)beforeChallenge=snapshot();
    if(CK)challenge=CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual',answerSource:''});
    challenge.mode='custom';challenge.revealed=false;challengeTab='custom';controlTab='challenge';exportMode='challenge';exportStatus='';renderControls();draw();
  }
  function clearChallenge(){
    if(beforeChallenge){restore(beforeChallenge);beforeChallenge=null}
    challenge=null;challengeTab='standard';controlTab='challenge';undoStack.length=0;redoStack.length=0;renderControls();draw();
  }
  function setCustomAnswerSource(source){
    if(!challenge||challenge.mode!=='custom')return;
    if(source==='manual'){challenge.answerMode='manual';challenge.answerSource='';clearBoundHiding()}
    else if(source==='generated'){challenge.answerMode='bound';challenge.answerSource='';clearBoundHiding()}
    else{challenge.answerMode='bound';challenge.answerSource=source;challenge.answer=resolveAnswerSource(source);applyBoundHiding(source)}
    challenge.revealed=false;renderControls();draw();
  }
  function challengeControlsHtml(){
    if(!CK)return'<p class="gd-help">Challenge tools are unavailable.</p>';
    const tabs=CK.tabsHtml?CK.tabsHtml('fe',challengeTab):'';
    if(challengeTab==='custom'){
      const custom=challenge&&challenge.mode==='custom'?challenge:CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual'});
      return tabs+CK.editorHtml(custom,'fe',{answerSources:customAnswerSources(),generatedAnswerLabel:'Keep the generated answer'})+
        modelControlsHtml()+
        '<div class="gd-row">'+(challenge&&challenge.answer?'<button class="gd-btn" id="fe-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
        (challenge?'<button class="gd-btn" id="fe-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
        '<p class="gd-help">Custom answers can follow the current classification, factor list, prime factorisation, common factors, HCF or LCM.</p>';
    }
    const picker=CK.pickerHtml(CHALLENGE_TEMPLATES,CHALLENGE_CATEGORIES,challengeCategory,challengeType,'fe');
    const repeat=!!(challenge&&challenge.mode==='standard'&&challenge.type===challengeType);
    return tabs+picker+'<div class="gd-row"><button class="gd-btn gd-btn--primary" id="fe-generate" type="button">'+(repeat?'Another like this':'Generate challenge')+'</button>'+
      (challenge&&challenge.mode!=='custom'?'<button class="gd-btn" id="fe-edit-challenge" type="button">Edit challenge</button>':'')+
      (challenge&&challenge.answer?'<button class="gd-btn" id="fe-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
      (challenge?'<button class="gd-btn" id="fe-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>';
  }
  function exportControlsHtml(){
    const canCard=!!challenge;
    if(!canCard&&exportMode==='challenge')exportMode='diagram';
    return '<div class="nl-panel-title"><div><strong>Use it elsewhere</strong><span>Export a clean factors-and-multiples diagram or a pupil-ready challenge card.</span></div></div>'+
      (canCard?'<div class="nl-export-mode fe-export-mode" role="tablist" aria-label="Export content">'+
        '<button type="button" class="'+(exportMode==='challenge'?'is-active':'')+'" data-fe-export-mode="challenge">Challenge card</button>'+
        '<button type="button" class="'+(exportMode==='diagram'?'is-active':'')+'" data-fe-export-mode="diagram">Diagram only</button></div>':'')+
      (canCard&&exportMode==='challenge'
        ?'<label class="gd-field"><span>Answer space</span><select class="gd-select" id="fe-response-lines">'+
          [1,2,3,4].map(n=>'<option value="'+n+'"'+(responseLines===n?' selected':'')+'>'+n+' line'+(n===1?'':'s')+'</option>').join('')+
          '</select></label><p class="gd-help">The pupil card preserves hidden factors, classifications, divisibility evidence, common factors, HCF and LCM even after Reveal answer.</p>'
        :'<p class="gd-help">Diagram-only export contains the current number evidence, factor pairs, multiples and factor rectangle without editing controls.</p>')+
      '<div class="nl-export-grid fe-export-grid">'+
        '<button class="gd-btn gd-btn--primary" id="fe-copy-image" type="button">Copy '+(canCard&&exportMode==='challenge'?'challenge':'image')+'</button>'+
        '<button class="gd-btn" id="fe-png" type="button">PNG</button>'+
        '<button class="gd-btn" id="fe-svg-download" type="button">SVG</button>'+
        '<button class="gd-btn" id="fe-print" type="button">Print / PDF</button>'+
      '</div><p class="gd-help" id="fe-export-status" role="status" aria-live="polite">'+exportStatus+'</p>';
  }
  function feSvgEl(name,attrs={},text=''){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if(text!==''&&text!=null)el.textContent=String(text);
    return el;
  }
  function exportHidden(key,pupil=false,side=''){
    if(!challenge)return false;
    if(key==='classification')return pupil?challenge.hiddenClassificationSide===side:challenge&&!challenge.revealed&&challenge.hiddenClassificationSide===side;
    if(key==='prime')return pupil?challenge.hiddenPrimeSide===side:challenge&&!challenge.revealed&&challenge.hiddenPrimeSide===side;
    if(key==='all-pairs')return pupil?challenge.hiddenAllPairsSide===side:challenge&&!challenge.revealed&&challenge.hiddenAllPairsSide===side;
    return pupil?!!challenge[key]:challenge&&!challenge.revealed&&!!challenge[key];
  }
  function factorExplorerExportSvg({pupil=false}={}){
    if(pupil&&challenge?.mode==='standard')return questionEvidenceSvg();
    const width=920,cardGap=18,cardCount=compare?2:1,cardW=cardCount===2?410:650,cardX0=(width-(cardCount*cardW+(cardCount-1)*cardGap))/2;
    const height=compare?790:720;
    const svg=feSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Factors and multiples model','data-fe-export':'diagram'});
    svg.appendChild(feSvgEl('rect',{x:0,y:0,width,height,fill:'#ffffff'}));
    svg.appendChild(feSvgEl('text',{x:width/2,y:42,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':26,'font-weight':800,fill:'#304b52'},compare?'Factors & multiples: '+a+' and '+b:'Factors & multiples: '+a));
    const sides=compare?[['a',a,'Number A'],['b',b,'Number B']]:[['a',a,'Number A']];
    sides.forEach(([side,n,label],idx)=>{
      const x=cardX0+idx*(cardW+cardGap),y=68;
      svg.appendChild(feSvgEl('rect',{x,y,width:cardW,height:410,rx:18,fill:'#fbfdfd',stroke:'#cbd8da','stroke-width':2,'data-fe-export-card':side}));
      svg.appendChild(feSvgEl('text',{x:x+22,y:y+30,'font-family':'Arial,sans-serif','font-size':12,'font-weight':800,fill:'#718288'},label.toUpperCase()));
      svg.appendChild(feSvgEl('text',{x:x+22,y:y+62,'font-family':'Arial,sans-serif','font-size':28,'font-weight':800,fill:'#275e58'},n));
      const classText=exportHidden('classification',pupil,side)?'?':(isPrime(n)?'Prime number':'Composite · '+factors(n).length+' factors');
      svg.appendChild(feSvgEl('text',{x:x+22,y:y+86,'font-family':'Arial,sans-serif','font-size':13,'font-weight':700,fill:'#60757b'},classText));
      svg.appendChild(feSvgEl('text',{x:x+22,y:y+116,'font-family':'Arial,sans-serif','font-size':11,'font-weight':800,fill:'#718288'},'FACTOR PAIRS'));
      const pairs=factorPairs(n),hideAll=exportHidden('all-pairs',pupil,side);
      pairs.forEach((pair,i)=>{
        const col=i%3,row=Math.floor(i/3),px=x+22+col*((cardW-44)/3),py=y+144+row*34;
        const oneHidden=pupil?challenge?.hiddenPairSide===side&&challenge?.hiddenPairIndex===i:challenge&&!challenge.revealed&&challenge.hiddenPairSide===side&&challenge.hiddenPairIndex===i;
        svg.appendChild(feSvgEl('text',{x:px,y:py,'font-family':'Arial,sans-serif','font-size':15,'font-weight':800,fill:'#304b52','data-fe-export-pair':side+'-'+i},hideAll||oneHidden?pair[0]+' × ?':pairLabel(pair)));
      });
      const pairsRows=Math.max(1,Math.ceil(pairs.length/3)),mY=y+154+pairsRows*34;
      svg.appendChild(feSvgEl('text',{x:x+22,y:mY,'font-family':'Arial,sans-serif','font-size':11,'font-weight':800,fill:'#718288'},'FIRST 12 MULTIPLES'));
      const mult=multiples(n);
      svg.appendChild(feSvgEl('text',{x:x+22,y:mY+25,'font-family':'Arial,sans-serif','font-size':13,'font-weight':700,fill:'#425b62'},mult.join(' · ')));
      svg.appendChild(feSvgEl('text',{x:x+22,y:mY+58,'font-family':'Arial,sans-serif','font-size':11,'font-weight':800,fill:'#718288'},'PRIME FACTORISATION'));
      svg.appendChild(feSvgEl('text',{x:x+22,y:mY+82,'font-family':'Arial,sans-serif','font-size':15,'font-weight':800,fill:'#304b52','data-fe-export-prime':side},exportHidden('prime',pupil,side)?'?':factorisationText(n)));
      svg.appendChild(feSvgEl('text',{x:x+22,y:mY+115,'font-family':'Arial,sans-serif','font-size':11,'font-weight':800,fill:'#718288'},'DIVISIBILITY'));
      DIVISORS.forEach((d,i)=>{
        const dx=x+22+(i%4)*((cardW-44)/4),dy=mY+139+Math.floor(i/4)*27;
        const hide=pupil?challenge?.hiddenDivisor===d&&challenge?.hiddenDivisorSide===side:challenge&&!challenge.revealed&&challenge.hiddenDivisor===d&&challenge.hiddenDivisorSide===side;
        svg.appendChild(feSvgEl('text',{x:dx,y:dy,'font-family':'Arial,sans-serif','font-size':12,'font-weight':700,fill:'#4f666c','data-fe-export-divisor':side+'-'+d},'÷ '+d+': '+(hide?'?':(n%d===0?'Yes':'r '+(n%d)))));
      });
    });
    let lowerY=compare?505:500;
    if(compare){
      const cf=commonFactors(),h=gcd2(a,b),l=lcm2(a,b);
      svg.appendChild(feSvgEl('rect',{x:70,y:lowerY,width:780,height:96,rx:16,fill:'#fff8e8',stroke:'#ead9aa','stroke-width':2,'data-fe-export-common':'1'}));
      svg.appendChild(feSvgEl('text',{x:92,y:lowerY+28,'font-family':'Arial,sans-serif','font-size':12,'font-weight':800,fill:'#78683a'},'COMMON FACTORS'));
      svg.appendChild(feSvgEl('text',{x:92,y:lowerY+55,'font-family':'Arial,sans-serif','font-size':16,'font-weight':800,fill:'#554b30'},exportHidden('hiddenCommonFactors',pupil)?'?':cf.join(', ')));
      svg.appendChild(feSvgEl('text',{x:430,y:lowerY+28,'font-family':'Arial,sans-serif','font-size':12,'font-weight':800,fill:'#78683a'},'HCF'));
      svg.appendChild(feSvgEl('text',{x:430,y:lowerY+55,'font-family':'Arial,sans-serif','font-size':18,'font-weight':800,fill:'#554b30','data-fe-export-hcf':'1'},exportHidden('hiddenHcf',pupil)?'?':h));
      svg.appendChild(feSvgEl('text',{x:635,y:lowerY+28,'font-family':'Arial,sans-serif','font-size':12,'font-weight':800,fill:'#78683a'},'LCM'));
      svg.appendChild(feSvgEl('text',{x:635,y:lowerY+55,'font-family':'Arial,sans-serif','font-size':18,'font-weight':800,fill:'#554b30','data-fe-export-lcm':'1'},exportHidden('hiddenLcm',pupil)?'?':l));
      lowerY+=122;
    }
    const n=currentNumber(),pairs=currentPairs(),pair=pairs[selectedPair]||pairs[0]||[1,n],rows=pair[0],cols=pair[1];
    const ax=190,ay=lowerY+20,aw=540,ah=110;
    const hideSelectedExport=!!(challenge&&(pupil||!challenge.revealed)&&challenge.hiddenPairSide===selectedSide&&challenge.hiddenPairIndex===selectedPair);
    svg.appendChild(feSvgEl('text',{x:width/2,y:lowerY+2,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':13,'font-weight':800,fill:'#718288','data-fe-export-array-label':'1'},'SELECTED FACTOR RECTANGLE · '+rows+' × '+(hideSelectedExport?'?':cols)+' = '+n));
    svg.appendChild(feSvgEl('rect',{x:ax,y:ay,width:aw,height:ah,fill:'#f4faf8',stroke:'#2f7d75','stroke-width':3,'data-fe-export-array':'1'}));
    for(let i=1;i<Math.min(cols,24);i++){const x=ax+aw*i/Math.min(cols,24);svg.appendChild(feSvgEl('line',{x1:x,y1:ay,x2:x,y2:ay+ah,stroke:'#b8d2ce','stroke-width':1}))}
    for(let i=1;i<Math.min(rows,12);i++){const y=ay+ah*i/Math.min(rows,12);svg.appendChild(feSvgEl('line',{x1:ax,y1:y,x2:ax+aw,y2:y,stroke:'#b8d2ce','stroke-width':1}))}
    svg.appendChild(feSvgEl('text',{x:width-46,y:height-18,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
    return svg;
  }
  function exportTargetSvg(){
    if(exportMode!=='challenge'||!challenge||!X?.composeChallengeCardSvg)return factorExplorerExportSvg({pupil:false});
    const prompt=CK?CK.plainText(challenge.promptHtml||challenge.prompt||''):challenge.prompt||'';
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return X.composeChallengeCardSvg(factorExplorerExportSvg({pupil:true}),{
      title:challenge.title||meta?.title||'Factors & multiples challenge',
      prompt,
      responseLabel:challenge.category==='reason'?'Explain your thinking':'Answer',
      responseLines,
      brand:'99 Club Studio'
    });
  }
  function exportName(){
    const meta=challenge&&CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return exportMode==='challenge'&&challenge?(challenge.title||meta?.title||'factors-multiples-challenge'):(compare?'factors-multiples-comparison':'factors-multiples');
  }
  function exportMessage(text){exportStatus=text;const el=q('#fe-export-status');if(el)el.textContent=text}
  async function exportAction(kind){
    try{
      if(!X)throw new Error('Export tools are not available.');
      const target=exportTargetSvg(),isCard=exportMode==='challenge'&&!!challenge,name=exportName();
      if(kind==='copy'){await X.copyPng(target);exportMessage(isCard?'Challenge copied — paste it into your worksheet, slide or document.':'Factors diagram copied — paste it into your slide or document.')}
      if(kind==='png'){await X.downloadPng(target,name,2);exportMessage(isCard?'Challenge PNG downloaded.':'Factors PNG downloaded.')}
      if(kind==='svg'){X.downloadSvg(target,name);exportMessage(isCard?'Challenge SVG downloaded.':'Factors SVG downloaded.')}
      if(kind==='print'){X.printSvg(target,{title:'',landscape:false});exportMessage('Print view opened. Choose “Save as PDF” in the print dialog.')}
    }catch(err){exportMessage(err?.message||'That export did not work.')}
  }
  function controlsHtml(){return workflowTabs()+(controlTab==='challenge'?challengeControlsHtml():controlTab==='export'?exportControlsHtml():exploreControlsHtml())}
  function renderControls(){q('#gd-controls').innerHTML=controlsHtml();bindControls()}
  function bindControls(){
    const controls=q('#gd-controls');if(!controls)return;
    qa('[data-fe-workflow]',controls).forEach(button=>button.onclick=()=>{controlTab=button.dataset.feWorkflow;renderControls()});
    if(controlTab==='export'){
      qa('[data-fe-export-mode]',controls).forEach(button=>button.onclick=()=>{exportMode=button.dataset.feExportMode==='challenge'&&challenge?'challenge':'diagram';exportStatus='';renderControls()});
      const response=q('#fe-response-lines',controls);if(response)response.onchange=()=>{responseLines=clamp(Math.round(num(response.value,1)),1,4);renderControls()};
      const copyImage=q('#fe-copy-image',controls);if(copyImage)copyImage.onclick=()=>exportAction('copy');
      const png=q('#fe-png',controls);if(png)png.onclick=()=>exportAction('png');
      const svg=q('#fe-svg-download',controls);if(svg)svg.onclick=()=>exportAction('svg');
      const print=q('#fe-print',controls);if(print)print.onclick=()=>exportAction('print');
      return;
    }
    if(controlTab==='explore'){
      const ai=q('#fe-a');if(ai)ai.onchange=()=>mutate(()=>setA(ai.value));
      const cmp=q('#fe-compare');if(cmp)cmp.onchange=()=>mutate(()=>setCompare(cmp.checked));
      const bi=q('#fe-b');if(bi)bi.onchange=()=>mutate(()=>setB(bi.value));
      const random=q('#fe-random');if(random)random.onclick=()=>mutate(()=>{a=2+Math.floor(Math.random()*143);if(compare)b=2+Math.floor(Math.random()*143);selectedSide='a';selectedPair=0});
      const reset=q('#fe-reset');if(reset)reset.onclick=()=>mutate(()=>{a=36;b=24;compare=false;selectedSide='a';selectedPair=0});
      return;
    }
    if(controlTab!=='challenge')return;
    if(challengeTab==='custom'&&challenge){
      const ai=q('#fe-a');if(ai)ai.onchange=()=>mutate(()=>setA(ai.value));
      const cmp=q('#fe-compare');if(cmp)cmp.onchange=()=>mutate(()=>setCompare(cmp.checked));
      const bi=q('#fe-b');if(bi)bi.onchange=()=>mutate(()=>setB(bi.value));
    }
    qa('[data-fe-challenge-tab]',controls).forEach(button=>button.onclick=()=>{if(button.dataset.feChallengeTab==='custom')enterCustomChallenge();else{challengeTab='standard';renderControls()}});
    qa('[data-fe-challenge-cat]',controls).forEach(button=>button.onclick=()=>{challengeCategory=button.dataset.feChallengeCat;const first=CHALLENGE_TEMPLATES.find(t=>t.category===challengeCategory);if(first)challengeType=first.id;renderControls()});
    qa('[data-fe-challenge-type]',controls).forEach(button=>button.onclick=()=>{challengeType=button.dataset.feChallengeType;renderControls()});
    const gen=q('#fe-generate');if(gen)gen.onclick=()=>generateChallenge(challengeType);
    const edit=q('#fe-edit-challenge');if(edit)edit.onclick=enterCustomChallenge;
    const reveal=q('#fe-reveal');if(reveal)reveal.onclick=()=>{if(challenge){challenge.revealed=!challenge.revealed;renderControls();draw()}};
    const clear=q('#fe-clear-challenge');if(clear)clear.onclick=clearChallenge;
    if(challengeTab==='custom'&&challenge){
      const title=q('#fe-custom-title');if(title)title.oninput=()=>{challenge.title=title.value.slice(0,100);draw()};
      const prompt=q('#fe-custom-prompt');if(prompt)prompt.oninput=()=>{challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml);draw()};
      const source=q('#fe-custom-answer-source');if(source)source.onchange=()=>setCustomAnswerSource(source.value);
      const answer=q('#fe-custom-answer');if(answer)answer.oninput=()=>{challenge.answer=answer.value.slice(0,400);challenge.answerMode='manual';challenge.answerSource='';draw()};
      qa('[data-gd-rich-action]',controls).forEach(button=>button.onclick=()=>{CK.applyFormat(prompt,button.dataset.gdRichAction);challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml);draw()});
    }
  }

  setPanels(controlsHtml(),'');
  bindControls();
  draw();
  G.publishingLive=()=>{if(challenge&&challenge.mode!=='custom')return null;return G.publishing.captureLiveDiagram(pupil=>factorExplorerExportSvg({pupil}),challenge,responseLines)};
  G.lessonState?.register('factors',()=>({diagram:snapshot(),challenge,beforeChallenge,pupil:CK?.capturePupil?.(challenge),controlTab,challengeTab,challengeCategory,challengeType,exportMode,responseLines}),saved=>{
    restore(saved.diagram);challenge=saved.challenge?CK.normalise(saved.challenge):null;beforeChallenge=saved.beforeChallenge||null;
    if(Object.prototype.hasOwnProperty.call(saved,'controlTab'))controlTab=saved.controlTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeTab'))challengeTab=saved.challengeTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeCategory'))challengeCategory=saved.challengeCategory;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeType'))challengeType=saved.challengeType;
    if(Object.prototype.hasOwnProperty.call(saved,'exportMode'))exportMode=saved.exportMode;
    if(Object.prototype.hasOwnProperty.call(saved,'responseLines'))responseLines=saved.responseLines;
    CK?.restorePupil?.(challenge,saved.pupil);renderControls();draw();
  });

}

const FDP_TEMPLATES=[
    {id:'to-decimal',category:'convert',title:'Fraction to decimal',desc:'Convert the shown fraction to a decimal.'},
    {id:'to-percentage',category:'convert',title:'Fraction to percentage',desc:'Convert the shown fraction to a percentage.'},
    {id:'equivalent-fraction',category:'equivalent',title:'Complete an equivalent fraction',desc:'Find the missing numerator or denominator.'},
    {id:'simplify-fraction',category:'equivalent',title:'Simplify the fraction',desc:'Write the shown fraction in its simplest form.'},
    {id:'build-percentage',category:'build',title:'Build a percentage',desc:'Adjust the fraction until it represents the requested percentage.'},
    {id:'spot-percent-error',category:'reason',title:'Spot the percentage error',desc:'Decide whether a displayed percentage matches the fraction.'}
  ];
function fdpSettings(model={}){return {responseLines:clamp(Math.round(Number(model.responseLines??model.settings?.responseLines)||1),1,4)}}
function fdpTypes(){return FDP_TEMPLATES.map(t=>({id:t.id,label:t.title}))}
function fdpGenerate(type,settings={},rng=Math.random,previous=''){
 const meta=FDP_TEMPLATES.find(t=>t.id===type);if(!meta)throw Error('Unknown FDP challenge.');
 let numerator=1,denominator=2,variantKey='';
 const pick=list=>{const choices=list.filter(v=>JSON.stringify(v)!==previous),v=choices[Math.floor(rng()*choices.length)];variantKey=JSON.stringify(v);return v};
 const decimal=()=>String(Number((numerator/denominator).toFixed(4))),percent=()=>String(Number((numerator/denominator*100).toFixed(2)));
 let prompt,answer,extra={};
 if(type==='to-decimal'){
  [numerator,denominator]=pick([[3,8],[1,4],[3,5],[7,10],[5,8],[9,20],[1,8],[3,4]]);
  prompt='Write '+numerator+'/'+denominator+' as a decimal.';answer=decimal();extra={hiddenDecimal:true,hiddenPercent:true,hiddenHundred:true};
 }else if(type==='to-percentage'){
  [numerator,denominator]=pick([[3,5],[1,4],[7,10],[3,8],[4,5],[9,20],[5,8]]);
  prompt='Write '+numerator+'/'+denominator+' as a percentage.';answer=percent()+'%';extra={hiddenDecimal:true,hiddenPercent:true,hiddenHundred:true};
 }else if(type==='equivalent-fraction'){
  const [n,d,k]=pick([[3,4,2],[2,3,3],[1,5,4],[3,5,2],[2,7,2],[5,6,3]]);numerator=n;denominator=d;
  prompt='Complete the equivalent fraction: '+n+'/'+d+' = '+n*k+'/?.';answer=String(d*k);extra={hiddenEquivalentFamily:true};
 }else if(type==='simplify-fraction'){
  [numerator,denominator]=pick([[6,8],[4,6],[8,12],[10,15],[6,10],[9,12],[12,16],[15,20]]);
  const g=gcd(numerator,denominator);prompt='Write '+numerator+'/'+denominator+' in its simplest form.';answer=numerator/g+'/'+denominator/g;extra={hiddenFraction:true,hiddenEquivalentFamily:true};
 }else if(type==='build-percentage'){
  const [n,d]=pick([[3,4],[1,4],[2,5],[4,5],[3,5],[1,5],[7,10],[3,8]]);
  const targetPercent=n/d*100;prompt='Change the model until it represents '+targetPercent+'%.';answer=n+'/'+d+' = '+targetPercent+'%';extra={freezeModel:false,targetPercent,targetNumerator:n,targetDenominator:d};
 }else{
  const [n,d,wrong]=pick([[2,5,45],[1,4,20],[3,4,70],[3,5,65],[1,5,25],[7,10,75]]);numerator=n;denominator=d;
  const valid=rng()<.5,shown=valid?Number(percent()):wrong;
  prompt='The percentage shown is '+shown+'%. Is that correct? Explain.';answer=valid?'Yes. '+n+'/'+d+' = '+percent()+'%.':'No. '+n+'/'+d+' = '+percent()+'%, not '+shown+'%.';extra={wrongPercent:shown,hiddenDecimal:true,hiddenHundred:true};
 }
 const diagram={numerator,denominator,equivScale:1};
 const raw={mode:'standard',type,category:meta.category,title:'',prompt,promptHtml:prompt,answer,answerMode:'manual',answerSource:'',revealed:false,freezeModel:true,hiddenSource:false,hiddenFraction:false,hiddenDecimal:false,hiddenPercent:false,hiddenHundred:false,hiddenEquivalentFamily:false,targetPercent:null,wrongPercent:null,...extra,variantKey,initialState:{...diagram}};
 return {type,settings:fdpSettings(settings),diagram,challenge:raw};
}
function fdpPublicationData(model){
 const c=model.challenge?JSON.parse(JSON.stringify(model.challenge)):null;
 if(c?.mode==='custom')throw Error('Use individual export for custom FDP tasks.');
 const diagram=JSON.parse(JSON.stringify(c?.initialState||model.diagram||model));
 if(c){c.revealed=false;delete c.modelBeforeReveal}
 return {type:c?.type,settings:fdpSettings(model),diagram,challenge:c};
}
function fdpPaper(data,teacher=false,graphicOnly=false){
 const c=data.challenge,build=c?.type==='build-percentage',state=data.diagram;
 let n=state.numerator,d=state.denominator;
 if(build){n=c.targetNumerator;d=c.targetDenominator}
 const W=720,H=c?.type==='spot-percent-error'&&!teacher?160:130;
 const node=(name,attrs={},value)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(value!==undefined)el.textContent=String(value);return el};
 const svg=node('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':build&&!teacher?'Blank fraction bar':'Fraction bar'});
 const add=(name,attrs,value)=>svg.appendChild(node(name,attrs,value));
 const text=(x,y,value)=>add('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':22,fill:'#304b52','font-weight':700},value);
 add('rect',{width:W,height:H,fill:'#fff'});
 if(!build||teacher)text(W/2,26,n+'/'+d);
 for(let i=0;i<d;i++)add('rect',{x:30+i*660/d,y:40,width:660/d,height:64,fill:(!build||teacher)&&i<n?'#f6cf79':'#fff',stroke:'#526b70','stroke-width':1.5,'data-fdp-paper-part':i,'data-fdp-shaded':(!build||teacher)&&i<n?'1':'0'});
 if(c?.type==='spot-percent-error'&&!teacher)text(W/2,143,c.wrongPercent+'%');
 if(!c){const pct=String(Number((n/d*100).toFixed(2))),decimal=String(Number((n/d).toFixed(4)));text(W/2,126,decimal+' = '+pct+'%');return svg}
 if(graphicOnly)return svg;
 const lines=Math.max(data.settings.responseLines,c.category==='reason'?3:1);
 return G.exportTools.composeWorksheetCardSvg(svg,{title:FDP_TEMPLATES.find(t=>t.id===c.type)?.title||'FDP challenge',prompt:build?'Shade '+c.targetPercent+'% of the bar.':c.prompt,responseMode:build?'none':lines>1?'lines':'box',responseLabel:c.category==='reason'?'Explain your thinking':'Answer',responseLines:lines,paperStyle:'plain',answer:c.answer,showAnswer:teacher,diagramMaxHeight:230});
}
G.fdpPaperModel={settings:fdpSettings,types:fdpTypes,generate:fdpGenerate,render:fdpPaper};
if(G.publishing)G.publishing.register('fdp',{
 label:'Fraction–decimal–percentage',types:fdpTypes,
 title:item=>item.kind==='diagram'?'Fraction–decimal–percentage illustration':FDP_TEMPLATES.find(t=>t.id===item.data.type)?.title||'FDP challenge',
 signature:d=>JSON.stringify([d.type,d.challenge.prompt]),
 recipe:(model,type)=>({type,settings:fdpSettings(model)}),
 generate(recipe,rng){const ids=fdpTypes().map(t=>t.id);return fdpGenerate(recipe.type==='all'?ids[Math.floor(rng()*ids.length)]:recipe.type,recipe.settings,rng)},
 capture(model){const d=fdpPublicationData(model);return [G.publishing.record('fdp',d.challenge?'challenge':'diagram',d,d.challenge?{type:d.type,settings:d.settings}:null)]},
 answerSummary:item=>item.data.challenge.answer,
 answerGraphic:item=>fdpPaper(item.data,true,true),
 answerNote:item=>{const c=item.data.challenge;if(c.type==='build-percentage')return 'Accept any valid shading representing exactly '+c.targetPercent+'% of the whole.';if(c.type==='simplify-fraction')return 'The numerator and denominator must have no common factor greater than 1.';if(c.type==='spot-percent-error')return 'Accept equivalent explanations that calculate the correct percentage and compare it with the displayed value.';if(c.type==='to-decimal'||c.type==='to-percentage')return 'Accept equivalent notation, including trailing decimal zeros.';return 'The missing number must preserve the value of the original fraction, with the given numerator or denominator unchanged.'},
 render(item,teacher){return fdpPaper(item.data,teacher)}
});

function fdpExplorer(){
  const CK=G.challengeKit,X=G.exportTools;
  let numerator=3,denominator=8,equivScale=1;
  const undoStack=[],redoStack=[];
  const BENCHMARKS=[
    {label:'0',n:0,d:1},{label:'¼',n:1,d:4},{label:'½',n:1,d:2},{label:'¾',n:3,d:4},{label:'1',n:1,d:1}
  ];
  const CHALLENGE_CATEGORIES=[
    {id:'convert',label:'Convert'},
    {id:'equivalent',label:'Equivalent fractions'},
    {id:'build',label:'Build'},
    {id:'reason',label:'Reasoning'}
  ];
  const CHALLENGE_TEMPLATES=FDP_TEMPLATES;
  let controlTab='explore',challengeTab='standard',challengeCategory='convert',challengeType='to-decimal',challenge=null,beforeChallenge=null;
  let exportMode='diagram',responseLines=1,exportStatus='';

  function normalise(){
    denominator=clamp(Math.round(Number(denominator)||1),1,20);
    numerator=clamp(Math.round(Number(numerator)||0),0,denominator);
    equivScale=clamp(Math.round(Number(equivScale)||1),1,6);
  }
  function snapshot(){return{numerator,denominator,equivScale}}
  function restore(s){
    numerator=Math.round(Number(s?.numerator)||0);
    denominator=Math.round(Number(s?.denominator)||1);
    equivScale=Math.round(Number(s?.equivScale)||1);
    normalise();
  }
  function remember(){undoStack.push(snapshot());if(undoStack.length>60)undoStack.shift();redoStack.length=0}
  function challengeFrozen(){return !!(challenge&&challenge.mode==='standard'&&(challenge.freezeModel||challenge.revealed))}
  function mutate(fn){if(challengeFrozen())return;remember();fn();normalise();draw();renderControls()}
  function undo(){if(!undoStack.length||challengeFrozen())return;redoStack.push(snapshot());restore(undoStack.pop());draw();renderControls()}
  function redo(){if(!redoStack.length||challengeFrozen())return;undoStack.push(snapshot());restore(redoStack.pop());draw();renderControls()}
  function simplified(){
    if(numerator===0)return{n:0,d:1};
    const g=gcd(numerator,denominator);
    return{n:numerator/g,d:denominator/g};
  }
  function value(){return numerator/denominator}
  function decimalText(){
    const v=value(),fixed=v.toFixed(4);
    return String(Number(fixed));
  }
  function percentValue(){return value()*100}
  function percentText(){
    const p=percentValue();
    return Number.isInteger(p)?String(p):String(Number(p.toFixed(2)));
  }
  function hundredFill(){return Math.round(percentValue())}
  function hundredExact(){return Math.abs(hundredFill()-percentValue())<1e-9}
  function equivalentFamily(){
    const s=simplified(),out=[];
    for(let k=1;k<=6;k++)out.push({n:s.n*k,d:s.d*k,k});
    return out;
  }
  function setBenchmark(n,d){numerator=n;denominator=d;equivScale=1}
  function setDenominator(next){
    const oldValue=value();
    denominator=clamp(Math.round(Number(next)||1),1,20);
    numerator=clamp(Math.round(oldValue*denominator),0,denominator);
    equivScale=1;
  }
  function setNumerator(next){numerator=clamp(Math.round(Number(next)||0),0,denominator);equivScale=1}
  function setEquivalentScale(k){
    equivScale=clamp(Math.round(Number(k)||1),1,6);
    const s=simplified();
    const nd=s.d*equivScale;
    if(nd<=20){numerator=s.n*equivScale;denominator=nd}
    else equivScale=1;
  }
  function barPieces(){
    return Array.from({length:denominator},(_,i)=>{
      const fill=i<numerator;
      return '<button type="button" class="gd-fdp-piece'+(fill?' is-fill':'')+'" data-fd-piece="'+i+'" aria-label="Set numerator to '+(i+1)+' out of '+denominator+'" aria-pressed="'+(fill?'true':'false')+'"'+(challengeFrozen()?' disabled':'')+'><span>'+(i+1)+'</span></button>';
    }).join('');
  }
  function hundredCells(){
    const fills=hundredFill();
    return Array.from({length:100},(_,i)=>'<span class="'+(i<fills?'is-fill':'')+'" data-fd-cell="'+(i+1)+'"></span>').join('');
  }
  function benchmarkHtml(){
    return '<div class="gd-fdp-benchmarks" aria-label="Benchmark fractions">'+BENCHMARKS.map(b=>
      '<button type="button" class="gd-btn" data-fd-benchmark="'+b.n+'/'+b.d+'">'+b.label+'</button>'
    ).join('')+'</div>';
  }
  function equivalentHtml(){
    const current=numerator+'/'+denominator,hide=!!(challenge&&!challenge.revealed&&challenge.hiddenEquivalentFamily);
    return '<div class="gd-fdp-equivalents">'+equivalentFamily().map(item=>{
      const txt=item.n+'/'+item.d,selected=txt===current;
      return '<button type="button" class="gd-fdp-equivalent'+(selected?' is-current':'')+'" data-fd-equiv="'+item.k+'"'+(item.d>20||challengeFrozen()?' disabled':'')+'>'+(hide?'?/?':txt)+'</button>';
    }).join('')+'</div>';
  }
  function togglePercentageReveal(){
    if(!challenge)return;challenge.revealed=!challenge.revealed;
    if(challenge.type==='build-percentage'&&challenge.mode==='standard'){
      if(challenge.revealed){challenge.modelBeforeReveal=snapshot();const match=Array.from({length:20},(_,i)=>i+1).find(d=>Math.abs(challenge.targetPercent*d/100-Math.round(challenge.targetPercent*d/100))<1e-9);if(match)setBenchmark(Math.round(challenge.targetPercent*match/100),match)}
      else if(challenge.modelBeforeReveal){restore(challenge.modelBeforeReveal);delete challenge.modelBeforeReveal}
    }renderControls();draw();
  }
  function bindChallengeStageActions(){
    const endChallenge=q('[data-challenge-action="end"]',q('#gd-stage'));if(endChallenge)endChallenge.onclick=e=>{e.stopPropagation();clearChallenge()};
    const stage=q('#gd-stage');if(!stage||!challenge)return;
    const reveal=q('[data-board-action="reveal"]',stage);if(reveal)reveal.onclick=e=>{e.stopPropagation();togglePercentageReveal()};
    const another=q('[data-challenge-action="another"]',stage);if(another)another.onclick=e=>{e.stopPropagation();if(challenge?.mode==='standard')generateChallenge(challenge.type)};
  }
  function challengeProgress(){
    if(!challenge||challenge.type!=='build-percentage')return'';
    return 'Adjust the fraction, then press Check.';
  }
  function draw(){
    updateChallengeAnswer();
    const s=simplified(),same=s.n===numerator&&s.d===denominator;
    const rounded=hundredFill(),exact=hundredExact(),hidden=challenge&&!challenge.revealed;
    const fractionDisplay=hidden&&challenge.hiddenFraction?'?/?':s.n+'/'+s.d;
    const decimalDisplay=hidden&&challenge.hiddenDecimal?'?':decimalText();
    const percentDisplay=challenge?.mode==='standard'&&challenge.type==='spot-percent-error'&&hidden?challenge.wrongPercent+'%':(hidden&&challenge.hiddenPercent?'?':percentText()+'%');
    const banner=challenge&&CK?CK.bannerHtml(challenge,{label:'Fraction–decimal–percentage challenge',pupil:(challenge.type==='build-percentage'?CK.pupilSpec('model',{check:()=>Math.abs(percentValue()-challenge.targetPercent)<1e-8}):challenge.type==='spot-percent-error'?CK.pupilSpec('choice',{choices:['Yes','No'],expected:challenge.answer.startsWith('Yes')?'Yes':'No',explain:true}):challenge.type==='to-percentage'?CK.pupilSpec('unit',{unit:'%'}):CK.pupilSpec(challenge.type==='simplify-fraction'?'fraction-form':'number')),actions:challenge.mode==='standard'?[{action:'another',label:'Another like this'},{action:'end',label:'Back to setup'}]:[{action:'end',label:'End challenge'}]}):'';
    const focused=challenge?.mode==='standard'&&!challenge.revealed,build=focused&&challenge.type==='build-percentage';
    q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-fdp-main'+(focused?' is-focused-challenge':'')+'">'+
      (focused?'':'<div class="gd-fdp-summary"><div><span>Fraction value</span><strong data-fd-source>'+(hidden&&challenge.hiddenSource?'?/?':numerator+'/'+denominator)+'</strong></div>'+
        '<div class="gd-object-toolbar"><button class="gd-btn" id="fd-undo" type="button"'+(undoStack.length&&!challengeFrozen()?'':' disabled')+'>Undo</button><button class="gd-btn" id="fd-redo" type="button"'+(redoStack.length&&!challengeFrozen()?'':' disabled')+'>Redo</button></div></div>')+
      (!challengeFrozen()?'<div class="gd-fdp-direct">'+
        '<div class="gd-fdp-stepper"><span>Numerator</span><div><button class="gd-btn" id="fd-n-minus" type="button"'+(numerator<=0?' disabled':'')+'>−</button><strong data-fd-numerator>'+numerator+'</strong><button class="gd-btn" id="fd-n-plus" type="button"'+(numerator>=denominator?' disabled':'')+'>+</button></div></div>'+
        '<div class="gd-fdp-stepper"><span>Denominator</span><div><button class="gd-btn" id="fd-d-minus" type="button"'+(denominator<=1?' disabled':'')+'>−</button><strong data-fd-denominator>'+denominator+'</strong><button class="gd-btn" id="fd-d-plus" type="button"'+(denominator>=20?' disabled':'')+'>+</button></div></div>'+
      '</div>':'')+
      '<div class="gd-fdp-section"><div class="gd-fdp-section-head"><div><span>Fraction bar</span><strong>'+numerator+' of '+denominator+' equal parts</strong></div><small>'+(challengeFrozen()?'Use the model to reason about the value.':'Tap a part to set the numerator.')+'</small></div>'+
        '<div class="gd-fdp-bar" style="--fd-denominator:'+denominator+'">'+barPieces()+'</div></div>'+
      (focused?(build?'':challenge.type==='spot-percent-error'?'<div class="gd-fdp-question-value">'+percentDisplay+'</div>':''):'<div class="gd-fdp-readout">'+
        '<div class="gd-fdp-value"><span>fraction</span><strong data-fd-fraction>'+fractionDisplay+'</strong><small>'+(hidden&&challenge.hiddenFraction?'simplified form hidden':(same?'already simplified':'simplified from '+numerator+'/'+denominator))+'</small></div>'+
        '<div class="gd-fdp-value"><span>decimal</span><strong data-fd-decimal>'+decimalDisplay+'</strong><small>same value</small></div>'+
        '<div class="gd-fdp-value"><span>percentage</span><strong data-fd-percent>'+percentDisplay+'</strong><small>same value</small></div>'+
      '</div>'+
      '<div class="gd-fdp-section"><div class="gd-fdp-section-head"><div><span>Equivalent fractions</span><strong>Same amount, different-sized parts</strong></div></div>'+equivalentHtml()+'</div>')+
      (focused||hidden&&challenge.hiddenHundred?'':'<div class="gd-fdp-section"><div class="gd-fdp-section-head"><div><span>Hundred square</span><strong data-fd-hundred-label>'+rounded+' of 100 cells</strong></div><small>'+(exact?'Exact match':'Rounded from '+percentText()+'% to the nearest whole cell')+'</small></div>'+
        '<div class="gd-hundred" data-fd-hundred-exact="'+(exact?'true':'false')+'">'+hundredCells()+'</div></div>')+
      
    '</div>';
    bindStage();bindChallengeStageActions();
  }
  function bindStage(){
    qa('[data-fd-piece]',q('#gd-stage')).forEach(button=>button.onclick=()=>{if(!challengeFrozen())mutate(()=>setNumerator(Number(button.dataset.fdPiece)+1))});
    const nm=q('#fd-n-minus');if(nm)nm.onclick=()=>mutate(()=>setNumerator(numerator-1));
    const np=q('#fd-n-plus');if(np)np.onclick=()=>mutate(()=>setNumerator(numerator+1));
    const dm=q('#fd-d-minus');if(dm)dm.onclick=()=>mutate(()=>setDenominator(denominator-1));
    const dp=q('#fd-d-plus');if(dp)dp.onclick=()=>mutate(()=>setDenominator(denominator+1));
    qa('[data-fd-equiv]',q('#gd-stage')).forEach(button=>button.onclick=()=>{if(!button.disabled)mutate(()=>setEquivalentScale(Number(button.dataset.fdEquiv)))});
    const u=q('#fd-undo');if(u)u.onclick=undo;
    const r=q('#fd-redo');if(r)r.onclick=redo;
  }
  function workflowTabs(){
    return '<div class="gd-row gd-fdp-workflow-tabs" role="tablist" aria-label="FDP Explorer workflow">'+
      '<button class="gd-btn'+(controlTab==='explore'?' gd-btn--primary':'')+'" type="button" data-fd-workflow="explore">Explore</button>'+
      '<button class="gd-btn'+(controlTab==='challenge'?' gd-btn--primary':'')+'" type="button" data-fd-workflow="challenge">Challenge'+(challenge?' •':'')+'</button>'+
      '<button class="gd-btn'+(controlTab==='export'?' gd-btn--primary':'')+'" type="button" data-fd-workflow="export">Export / reuse</button></div>';
  }
  function modelControlsHtml(){
    return field('Quick fraction','<div class="gd-row"><label class="gd-tv-quick"><span>Numerator</span><input class="gd-input gd-small" id="fd-n" type="number" min="0" max="'+denominator+'" value="'+numerator+'"></label><span>/</span><label class="gd-tv-quick"><span>Denominator</span><input class="gd-input gd-small" id="fd-d" type="number" min="1" max="20" value="'+denominator+'"></label></div>')+
      field('Benchmarks',benchmarkHtml(),'Jump to useful reference values without losing the link between fraction, decimal and percentage.');
  }
  function exploreControlsHtml(){
    return modelControlsHtml()+
      '<div class="gd-row"><button class="gd-btn" id="fd-random" type="button">Random fraction</button><button class="gd-btn" id="fd-reset" type="button">Reset 3/8</button></div>'+
      '<p class="gd-help">Change the fraction directly on the bar or with the steppers. Changing the denominator preserves the value as closely as that denominator allows; equivalent-fraction buttons preserve it exactly.</p>';
  }
  function challengeObject(type,prompt,answer,extra={}){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);
    const raw={mode:'standard',type,category:meta?.category||'',title:'',prompt,promptHtml:prompt,answer:String(answer??''),answerMode:'manual',answerSource:'',revealed:false,freezeModel:true,hiddenSource:false,hiddenFraction:false,hiddenDecimal:false,hiddenPercent:false,hiddenHundred:false,hiddenEquivalentFamily:false,targetPercent:null,wrongPercent:null,...extra};
    return CK?CK.normalise(raw):raw;
  }
  function resolveAnswerSource(source){
    const s=simplified();
    if(source==='fraction')return s.n+'/'+s.d;
    if(source==='source-fraction')return numerator+'/'+denominator;
    if(source==='decimal')return decimalText();
    if(source==='percentage')return percentText()+'%';
    return'';
  }
  function customAnswerSources(){
    return[
      {id:'fraction',label:'Simplified fraction'},
      {id:'source-fraction',label:'Displayed fraction'},
      {id:'decimal',label:'Decimal'},
      {id:'percentage',label:'Percentage'}
    ];
  }
  function clearBoundHiding(){
    if(!challenge)return;
    challenge.hiddenSource=false;challenge.hiddenFraction=false;challenge.hiddenDecimal=false;challenge.hiddenPercent=false;challenge.hiddenHundred=false;challenge.hiddenEquivalentFamily=false;
  }
  function applyBoundHiding(source){
    clearBoundHiding();if(!challenge)return;
    if(source==='fraction'){challenge.hiddenFraction=true;challenge.hiddenEquivalentFamily=true;const s=simplified();if(s.n===numerator&&s.d===denominator)challenge.hiddenSource=true}
    if(source==='source-fraction')challenge.hiddenSource=true
    if(source==='decimal'){challenge.hiddenDecimal=true;challenge.hiddenPercent=true;challenge.hiddenHundred=true}
    if(source==='percentage'){challenge.hiddenPercent=true;challenge.hiddenDecimal=true;challenge.hiddenHundred=true}
  }
  function updateChallengeAnswer(){
    if(!challenge||challenge.answerMode!=='bound'||!challenge.answerSource)return;
    const answer=resolveAnswerSource(challenge.answerSource);if(answer!=='')challenge.answer=answer;
    const live=q('#fd-custom-live-answer');if(live)live.textContent=challenge.answer||'—';
    if(challenge.revealed){const shown=q('.gd-challenge-actions em',q('#gd-stage'));if(shown)shown.textContent='Answer: '+challenge.answer}
  }
  function generateChallenge(type){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);if(!meta)return;
    if(!beforeChallenge)beforeChallenge=snapshot();else restore(beforeChallenge);
    undoStack.length=0;redoStack.length=0;
    const generated=fdpGenerate(type,{responseLines},Math.random,challenge?.type===type?challenge.variantKey:'');
    restore(generated.diagram);
    challenge=CK?CK.normalise(generated.challenge):generated.challenge;
    challengeType=type;challengeCategory=meta.category;challengeTab='standard';controlTab='challenge';exportMode='challenge';responseLines=meta.category==='reason'?3:1;exportStatus='';renderControls();draw();
  }
  function enterCustomChallenge(){
    if(!beforeChallenge)beforeChallenge=snapshot();
    if(CK)challenge=CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual',answerSource:''});
    challenge.mode='custom';challenge.freezeModel=false;challenge.revealed=false;challengeTab='custom';controlTab='challenge';exportMode='challenge';exportStatus='';renderControls();draw();
  }
  function setCustomAnswerSource(source){
    if(!challenge||challenge.mode!=='custom')return;
    if(source==='manual'){challenge.answerMode='manual';challenge.answerSource='';clearBoundHiding()}
    else if(source==='generated'){challenge.answerMode='bound';challenge.answerSource='';clearBoundHiding()}
    else{challenge.answerMode='bound';challenge.answerSource=source;challenge.answer=resolveAnswerSource(source);applyBoundHiding(source)}
    challenge.revealed=false;renderControls();draw();
  }
  function clearChallenge(){
    if(beforeChallenge){restore(beforeChallenge);beforeChallenge=null}
    challenge=null;challengeTab='standard';controlTab='challenge';undoStack.length=0;redoStack.length=0;renderControls();draw();
  }
  function challengeControlsHtml(){
    if(!CK)return'<p class="gd-help">Challenge tools are unavailable.</p>';
    const tabs=CK.tabsHtml?CK.tabsHtml('fd',challengeTab):'';
    if(challengeTab==='custom'){
      const custom=challenge&&challenge.mode==='custom'?challenge:CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual'});
      return tabs+CK.editorHtml(custom,'fd',{answerSources:customAnswerSources(),generatedAnswerLabel:'Keep the generated answer'})+
        modelControlsHtml()+
        '<div class="gd-row">'+(challenge&&challenge.answer?'<button class="gd-btn" id="fd-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
        (challenge?'<button class="gd-btn" id="fd-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
        '<p class="gd-help">Custom answers can follow the simplified fraction, displayed fraction, decimal or percentage as the model changes.</p>';
    }
    const picker=CK.pickerHtml(CHALLENGE_TEMPLATES,CHALLENGE_CATEGORIES,challengeCategory,challengeType,'fd');
    const repeat=!!(challenge&&challenge.mode==='standard'&&challenge.type===challengeType);
    return tabs+picker+'<div class="gd-row"><button class="gd-btn gd-btn--primary" id="fd-generate" type="button">'+(repeat?'Another like this':'Generate challenge')+'</button>'+
      (challenge&&challenge.mode!=='custom'?'<button class="gd-btn" id="fd-edit-challenge" type="button">Edit challenge</button>':'')+
      (challenge&&challenge.answer?'<button class="gd-btn" id="fd-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
      (challenge?'<button class="gd-btn" id="fd-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
      (!challengeFrozen()&&challenge?.type==='build-percentage'?modelControlsHtml():'');
  }
  function exportControlsHtml(){
    const canCard=!!challenge;
    if(!canCard&&exportMode==='challenge')exportMode='diagram';
    return '<div class="nl-panel-title"><div><strong>Use it elsewhere</strong><span>Export the linked fraction, decimal and percentage model or a pupil-ready challenge card.</span></div></div>'+
      (canCard?'<div class="nl-export-mode fd-export-mode" role="tablist" aria-label="Export content">'+
        '<button type="button" class="'+(exportMode==='challenge'?'is-active':'')+'" data-fd-export-mode="challenge">Challenge card</button>'+
        '<button type="button" class="'+(exportMode==='diagram'?'is-active':'')+'" data-fd-export-mode="diagram">Diagram only</button></div>':'')+
      (canCard&&exportMode==='challenge'
        ?'<label class="gd-field"><span>Answer space</span><select class="gd-select" id="fd-response-lines">'+
          [1,2,3,4].map(n=>'<option value="'+n+'"'+(responseLines===n?' selected':'')+'>'+n+' line'+(n===1?'':'s')+'</option>').join('')+
          '</select></label><p class="gd-help">Pupil cards restore the original challenge state and keep hidden representations hidden even after Reveal answer or teacher testing.</p>'
        :'<p class="gd-help">Diagram-only export contains the current fraction bar, equivalent values and hundred-square representation without editing controls.</p>')+
      '<div class="nl-export-grid fd-export-grid">'+
        '<button class="gd-btn gd-btn--primary" id="fd-copy-image" type="button">Copy '+(canCard&&exportMode==='challenge'?'challenge':'image')+'</button>'+
        '<button class="gd-btn" id="fd-png" type="button">PNG</button>'+
        '<button class="gd-btn" id="fd-svg-download" type="button">SVG</button>'+
        '<button class="gd-btn" id="fd-print" type="button">Print / PDF</button>'+
      '</div><p class="gd-help" id="fd-export-status" role="status" aria-live="polite">'+exportStatus+'</p>';
  }
  function fdSvgEl(name,attrs={},text=''){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if(text!==''&&text!=null)el.textContent=String(text);
    return el;
  }
  function exportState(pupil=false){
    return pupil&&challenge?.mode==='standard'&&challenge.initialState?{...challenge.initialState}:snapshot();
  }
  function exportHidden(key,pupil=false){
    if(!challenge)return false;
    return pupil?!!challenge[key]:challenge&&!challenge.revealed&&!!challenge[key];
  }
  function stateSimplified(state){
    if(state.numerator===0)return{n:0,d:1};
    const g=gcd(state.numerator,state.denominator);
    return{n:state.numerator/g,d:state.denominator/g};
  }
  function stateValue(state){return state.numerator/state.denominator}
  function stateDecimal(state){return String(Number(stateValue(state).toFixed(4)))}
  function statePercent(state){
    const p=stateValue(state)*100;
    return Number.isInteger(p)?String(p):String(Number(p.toFixed(2)));
  }
  function stateHundredFill(state){return Math.round(stateValue(state)*100)}
  function fdpExportSvg({pupil=false}={}){
    if(pupil&&challenge?.mode==='standard'&&challenge.type==='build-percentage'){
      const divisions=Array.from({length:20},(_,i)=>i+1).find(d=>Math.abs(challenge.targetPercent*d/100-Math.round(challenge.targetPercent*d/100))<1e-8)||20;
      const svg=fdSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 920 210',role:'img','aria-label':'Blank fraction bar to shade'});
      svg.appendChild(fdSvgEl('rect',{x:0,y:0,width:920,height:210,fill:'#ffffff'}));
      for(let i=0;i<divisions;i++)svg.appendChild(fdSvgEl('rect',{x:70+i*780/divisions,y:65,width:780/divisions,height:85,fill:'#ffffff',stroke:'#526b70','stroke-width':2}));
      return svg;
    }
    const state=exportState(pupil),s=stateSimplified(state),v=stateValue(state),pct=statePercent(state),fill=stateHundredFill(state);
    const focused=pupil&&challenge?.mode==='standard';
    const width=920,height=focused?(challenge.type==='spot-percent-error'?280:235):760,pad=70,barY=115,barH=82,barW=width-2*pad;
    const svg=fdSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Fraction decimal percentage model','data-fd-export':'diagram'});
    svg.appendChild(fdSvgEl('rect',{x:0,y:0,width,height,fill:'#ffffff'}));
    svg.appendChild(fdSvgEl('text',{x:width/2,y:48,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':26,'font-weight':800,fill:'#304b52'},'Fraction · Decimal · Percentage'));
    const sourceHidden=exportHidden('hiddenSource',pupil);
    svg.appendChild(fdSvgEl('text',{x:width/2,y:82,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':20,'font-weight':800,fill:'#2f625d','data-fd-export-source':'1'},sourceHidden?'?/?':state.numerator+'/'+state.denominator));
    const pieceW=barW/state.denominator;
    for(let i=0;i<state.denominator;i++){
      svg.appendChild(fdSvgEl('rect',{x:pad+i*pieceW,y:barY,width:pieceW,height:barH,fill:i<state.numerator?'#f6cf79':'#ffffff',stroke:'#6d858a','stroke-width':1,'data-fd-export-piece':i}));
    }
    svg.appendChild(fdSvgEl('rect',{x:pad,y:barY,width:barW,height:barH,fill:'none',stroke:'#536c72','stroke-width':3}));
    if(focused){if(challenge.type==='spot-percent-error')svg.appendChild(fdSvgEl('text',{x:width/2,y:246,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':24,'font-weight':800,fill:'#304b52'},challenge.wrongPercent+'%'));return svg}
    const boxes=[
      {x:80,label:'FRACTION',value:exportHidden('hiddenFraction',pupil)?'?/?':s.n+'/'+s.d,key:'fraction'},
      {x:335,label:'DECIMAL',value:exportHidden('hiddenDecimal',pupil)?'?':stateDecimal(state),key:'decimal'},
      {x:590,label:'PERCENTAGE',value:(challenge?.mode==='standard'&&challenge.type==='spot-percent-error'&&(pupil||!challenge.revealed))?challenge.wrongPercent+'%':(exportHidden('hiddenPercent',pupil)?'?':pct+'%'),key:'percent'}
    ];
    boxes.forEach(box=>{
      svg.appendChild(fdSvgEl('rect',{x:box.x,y:235,width:250,height:105,rx:16,fill:'#f5f8f8',stroke:'#d3dfe1','stroke-width':2}));
      svg.appendChild(fdSvgEl('text',{x:box.x+125,y:267,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':12,'font-weight':800,fill:'#718288'},box.label));
      const valueAttrs={x:box.x+125,y:310,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':25,'font-weight':800,fill:'#304b52'};
      valueAttrs['data-fd-export-'+box.key]='1';
      svg.appendChild(fdSvgEl('text',valueAttrs,box.value));
    });
    svg.appendChild(fdSvgEl('text',{x:80,y:385,'font-family':'Arial,sans-serif','font-size':12,'font-weight':800,fill:'#718288'},'EQUIVALENT FRACTIONS'));
    const hideEq=exportHidden('hiddenEquivalentFamily',pupil);
    const eq=[];
    for(let k=1;k<=6;k++)if(s.d*k<=20)eq.push(hideEq?'?/?':(s.n*k)+'/'+(s.d*k));
    svg.appendChild(fdSvgEl('text',{x:80,y:417,'font-family':'Arial,sans-serif','font-size':17,'font-weight':800,fill:'#405b64','data-fd-export-equivalents':'1'},eq.join('   ')));
    const hideHundred=exportHidden('hiddenHundred',pupil);
    if(!hideHundred){
      const gridX=210,gridY=465,cell=25;
      svg.appendChild(fdSvgEl('text',{x:width/2,y:450,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':12,'font-weight':800,fill:'#718288'},'HUNDRED SQUARE · '+fill+' OF 100 CELLS'));
      for(let i=0;i<100;i++){
        const col=i%10,row=Math.floor(i/10);
        svg.appendChild(fdSvgEl('rect',{x:gridX+col*cell,y:gridY+row*cell,width:cell-2,height:cell-2,fill:i<fill?'#2f7d75':'#ffffff',stroke:'#d4dee0','stroke-width':1,'data-fd-export-cell':i+1}));
      }
    }else{
      svg.appendChild(fdSvgEl('text',{x:width/2,y:520,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':16,'font-weight':800,fill:'#89989b','data-fd-export-hundred-hidden':'1'},'Hundred-square representation hidden'));
    }
    svg.appendChild(fdSvgEl('text',{x:width-46,y:height-18,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
    return svg;
  }
  function exportTargetSvg(){
    if(exportMode!=='challenge'||!challenge||!X?.composeChallengeCardSvg)return fdpExportSvg({pupil:false});
    const prompt=CK?CK.plainText(challenge.promptHtml||challenge.prompt||''):challenge.prompt||'';
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return X.composeChallengeCardSvg(fdpExportSvg({pupil:true}),{
      title:challenge.title||meta?.title||'Fraction–decimal–percentage challenge',
      prompt:challenge.mode==='standard'&&challenge.type==='build-percentage'?'Shade '+challenge.targetPercent+'% of the bar.':prompt,
      responseLabel:challenge.category==='reason'?'Explain your thinking':'Answer',
      responseLines,
      brand:'99 Club Studio'
    });
  }
  function exportName(){
    const meta=challenge&&CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return exportMode==='challenge'&&challenge?(challenge.title||meta?.title||'fdp-challenge'):'fraction-decimal-percentage';
  }
  function exportMessage(text){exportStatus=text;const el=q('#fd-export-status');if(el)el.textContent=text}
  async function exportAction(kind){
    try{
      if(!X)throw new Error('Export tools are not available.');
      const target=exportTargetSvg(),isCard=exportMode==='challenge'&&!!challenge,name=exportName();
      if(kind==='copy'){await X.copyPng(target);exportMessage(isCard?'Challenge copied — paste it into your worksheet, slide or document.':'FDP model copied — paste it into your slide or document.')}
      if(kind==='png'){await X.downloadPng(target,name,2);exportMessage(isCard?'Challenge PNG downloaded.':'FDP PNG downloaded.')}
      if(kind==='svg'){X.downloadSvg(target,name);exportMessage(isCard?'Challenge SVG downloaded.':'FDP SVG downloaded.')}
      if(kind==='print'){X.printSvg(target,{title:'',landscape:false});exportMessage('Print view opened. Choose “Save as PDF” in the print dialog.')}
    }catch(err){exportMessage(err?.message||'That export did not work.')}
  }
  function controlsHtml(){return workflowTabs()+(controlTab==='challenge'?challengeControlsHtml():controlTab==='export'?exportControlsHtml():exploreControlsHtml())}
  function renderControls(){q('#gd-controls').innerHTML=controlsHtml();bindControls()}
  function bindControls(){
    const controls=q('#gd-controls');if(!controls)return;
    qa('[data-fd-workflow]',controls).forEach(button=>button.onclick=()=>{controlTab=button.dataset.fdWorkflow;renderControls()});
    if(controlTab==='export'){
      qa('[data-fd-export-mode]',controls).forEach(button=>button.onclick=()=>{exportMode=button.dataset.fdExportMode==='challenge'&&challenge?'challenge':'diagram';exportStatus='';renderControls()});
      const response=q('#fd-response-lines',controls);if(response)response.onchange=()=>{responseLines=clamp(Math.round(num(response.value,1)),1,4);renderControls()};
      const copy=q('#fd-copy-image',controls);if(copy)copy.onclick=()=>exportAction('copy');
      const png=q('#fd-png',controls);if(png)png.onclick=()=>exportAction('png');
      const svg=q('#fd-svg-download',controls);if(svg)svg.onclick=()=>exportAction('svg');
      const print=q('#fd-print',controls);if(print)print.onclick=()=>exportAction('print');
      return;
    }
    function bindModel(){
      const n=q('#fd-n');if(n)n.onchange=()=>mutate(()=>{const requested=clamp(Math.round(Number(n.value)||0),0,20);if(requested>denominator)denominator=requested;numerator=requested;equivScale=1});
      const d=q('#fd-d');if(d)d.onchange=()=>mutate(()=>{denominator=clamp(Math.round(Number(d.value)||1),1,20);numerator=clamp(numerator,0,denominator);equivScale=1});
      qa('[data-fd-benchmark]',controls).forEach(button=>button.onclick=()=>{const [bn,bd]=button.dataset.fdBenchmark.split('/').map(Number);mutate(()=>setBenchmark(bn,bd))});
    }
    if(controlTab==='explore'){
      bindModel();
      const random=q('#fd-random');if(random)random.onclick=()=>mutate(()=>{denominator=2+Math.floor(Math.random()*11);numerator=Math.floor(Math.random()*(denominator+1));equivScale=1});
      const reset=q('#fd-reset');if(reset)reset.onclick=()=>mutate(()=>{numerator=3;denominator=8;equivScale=1});
      return;
    }
    if(controlTab!=='challenge')return;
    if(challengeTab==='custom'&&challenge)bindModel();
    if(challenge?.type==='build-percentage'&&!challengeFrozen())bindModel();
    qa('[data-fd-challenge-tab]',controls).forEach(button=>button.onclick=()=>{if(button.dataset.fdChallengeTab==='custom')enterCustomChallenge();else{challengeTab='standard';renderControls()}});
    qa('[data-fd-challenge-cat]',controls).forEach(button=>button.onclick=()=>{challengeCategory=button.dataset.fdChallengeCat;const first=CHALLENGE_TEMPLATES.find(t=>t.category===challengeCategory);if(first)challengeType=first.id;renderControls()});
    qa('[data-fd-challenge-type]',controls).forEach(button=>button.onclick=()=>{challengeType=button.dataset.fdChallengeType;renderControls()});
    const gen=q('#fd-generate');if(gen)gen.onclick=()=>generateChallenge(challengeType);
    const edit=q('#fd-edit-challenge');if(edit)edit.onclick=enterCustomChallenge;
    const reveal=q('#fd-reveal');if(reveal)reveal.onclick=togglePercentageReveal;
    const clear=q('#fd-clear-challenge');if(clear)clear.onclick=clearChallenge;
    if(challengeTab==='custom'&&challenge){
      const title=q('#fd-custom-title');if(title)title.oninput=()=>{challenge.title=title.value.slice(0,100);draw()};
      const prompt=q('#fd-custom-prompt');if(prompt)prompt.oninput=()=>{challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml);draw()};
      const source=q('#fd-custom-answer-source');if(source)source.onchange=()=>setCustomAnswerSource(source.value);
      const answer=q('#fd-custom-answer');if(answer)answer.oninput=()=>{challenge.answer=answer.value.slice(0,400);challenge.answerMode='manual';challenge.answerSource='';draw()};
      qa('[data-gd-rich-action]',controls).forEach(button=>button.onclick=()=>{CK.applyFormat(prompt,button.dataset.gdRichAction);challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml);draw()});
    }
  }

  setPanels(controlsHtml(),'');
  bindControls();
  draw();
  G.publishingLive=()=>{if(challenge&&challenge.mode!=='custom')return null;return G.publishing.captureLiveDiagram(pupil=>fdpExportSvg({pupil}),challenge,responseLines)};
  G.lessonState?.register('fdp',()=>({diagram:snapshot(),challenge,beforeChallenge,pupil:CK?.capturePupil?.(challenge),controlTab,challengeTab,challengeCategory,challengeType,exportMode,responseLines}),saved=>{
    restore(saved.diagram);challenge=saved.challenge?CK.normalise(saved.challenge):null;beforeChallenge=saved.beforeChallenge||null;
    if(Object.prototype.hasOwnProperty.call(saved,'controlTab'))controlTab=saved.controlTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeTab'))challengeTab=saved.challengeTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeCategory'))challengeCategory=saved.challengeCategory;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeType'))challengeType=saved.challengeType;
    if(Object.prototype.hasOwnProperty.call(saved,'exportMode'))exportMode=saved.exportMode;
    if(Object.prototype.hasOwnProperty.call(saved,'responseLines'))responseLines=saved.responseLines;
    CK?.restorePupil?.(challenge,saved.pupil);renderControls();draw();
  });

}

const GE_TEMPLATES=[
    {id:'find-length',category:'measure',title:'Find the length',desc:'Measure the distance between two pegs.'},
    {id:'find-perimeter',category:'measure',title:'Find the perimeter',desc:'Work out the perimeter of the shown shape.'},
    {id:'find-area',category:'measure',title:'Find the area',desc:'Work out the area enclosed by the shown shape.'},
    {id:'perimeter-area',category:'measure',title:'Perimeter and area',desc:'Find both measurements from one shape.'},
    {id:'build-area',category:'construct',title:'Build a target area',desc:'Create any polygon with the requested area.'},
    {id:'equal-area-rectangle',category:'construct',title:'Draw a rectangle with equal area',desc:'Draw a rectangle with the same area as a fixed shaded triangle, parallelogram or pentagon.'},
    {id:'build-area-perimeter',category:'construct',title:'Draw a given area and perimeter',desc:'Draw any polygon satisfying both measurements.'},
    {id:'build-triangle-property',category:'construct',title:'Draw a triangle with a given property',desc:'Use the grid to draw any triangle with the stated angle or side property.'},
    {id:'complete-kite',category:'construct',title:'Complete a kite from given sides',desc:'Keep the given sides and complete a kite.'},
    {id:'complete-area-parallelogram',category:'construct',title:'Complete a parallelogram of given area',desc:'Keep the given base and draw any parallelogram with the target area.'},
    {id:'build-quad-three-acute',category:'construct',title:'Draw a quadrilateral with three acute angles',desc:'Choose any four pegs giving exactly three acute corners.'},
    {id:'cut-square-halves',category:'construct',title:'Divide a square into equal areas',desc:'Draw one straight cut between boundary pegs.'},
    {id:'cut-triangle-halves',category:'construct',title:'Divide a triangle into equal areas',desc:'Draw one straight cut making two equal-area triangles.'},
    {id:'cut-rectangle-triangles',category:'construct',title:'Split a rectangle into two triangles',desc:'Draw one cut making two triangles.'},
    {id:'cut-rectangle-squares',category:'construct',title:'Split a rectangle into two squares',desc:'Draw one cut making two squares.'},
    {id:'cut-concave-rectangles',category:'construct',title:'Split an L-shape into rectangles',desc:'Draw one cut so both resulting shapes are rectangles.'},
    {id:'cut-concave-halves',category:'construct',title:'Divide an L-shape into equal areas',desc:'Draw one straight interior cut to make two equal-area parts.'},
    {id:'cut-triangle-quadrilateral',category:'construct',title:'Split a triangle into a triangle and quadrilateral',desc:'Draw one straight cut to make one triangle and one quadrilateral.'},
    {id:'cut-four-four-squares-rectangle',category:'construct',title:'Split a square into four squares and a rectangle',desc:'Use four cuts to produce four squares and one nonsquare rectangle.'},
    {id:'cut-four-two-triangles',category:'construct',title:'Split a square into two triangles and three rectangles',desc:'Use four cuts to create two triangles and three rectangles.'},
    {id:'cut-four-three-squares',category:'construct',title:'Split a square into three squares and two rectangles',desc:'Use four cuts to create three squares and two nonsquare rectangles.'},
    {id:'cut-three-four-squares',category:'construct',title:'Split a rectangle into four squares',desc:'Draw three straight cuts to make four squares.'},
    {id:'cut-three-square-quarters',category:'construct',title:'Split a square into four equal squares',desc:'Draw three straight cuts, allowing internal junctions.'},
    {id:'cut-three-triangle-quarters',category:'construct',title:'Divide a triangle into four equal triangles',desc:'Draw three straight cuts to produce four triangles of equal area.'},
    {id:'cut-junction-thirds',category:'construct',title:'Divide a rectangle into three equal areas with a junction',desc:'Draw two cuts, with one ending inside the other, to make three equal areas.'},
    {id:'cut-junction-squares',category:'construct',title:'Split a square into two squares and a rectangle',desc:'Draw two cuts that meet inside the square.'},
    {id:'cut-junction-mixed',category:'construct',title:'Split a rectangle into a triangle and two quadrilaterals',desc:'Draw two cuts, with one ending on the other.'},
    {id:'cut-square-quarters',category:'construct',title:'Divide a square into four equal areas',desc:'Draw two crossing straight cuts to make four equal-area parts.'},
    {id:'cut-rectangle-four-triangles',category:'construct',title:'Split a rectangle into four equal triangles',desc:'Draw two crossing cuts making four triangles of equal area.'},
    {id:'cut-triangle-thirds',category:'construct',title:'Split a triangle into three equal triangles',desc:'Draw two cuts sharing one boundary peg to make three equal-area triangles.'},
    {id:'cut-square-thirds',category:'construct',title:'Divide a square into three equal areas',desc:'Draw two separate straight cuts to make three equal-area parts.'},
    {id:'cut-rectangle-three-squares',category:'construct',title:'Split a rectangle into three squares',desc:'Draw two separate straight cuts to make three squares.'},
    {id:'cut-rectangle-three-rectangles',category:'construct',title:'Split a rectangle into three equal rectangles',desc:'Draw two separate straight cuts to make three equal-area rectangles.'},
    {id:'symmetry-axis-one',category:'symmetry',title:'Draw a line of symmetry',desc:'Draw any valid reflection axis through the fixed shape.'},
    {id:'symmetry-axis-all',category:'symmetry',title:'Draw all lines of symmetry',desc:'Draw every distinct reflection axis of the fixed shape.'},
    {id:'symmetry-axis-judge',category:'symmetry',title:'Is this a line of symmetry?',desc:'Decide whether a proposed line reflects the whole shape.'},
    {id:'reflect-vertical',category:'symmetry',title:'Reflect across a vertical mirror line',desc:'Draw the reflected polygon on the unnumbered grid.'},
    {id:'reflect-horizontal',category:'symmetry',title:'Reflect across a horizontal mirror line',desc:'Draw the reflected polygon on the unnumbered grid.'},
    {id:'reflect-diagonal',category:'symmetry',title:'Reflect across a diagonal mirror line',desc:'Draw the reflected polygon across a sloping mirror line.'},
    {id:'symmetry-complete-half',category:'symmetry',title:'Complete a symmetric shape',desc:'Draw the missing half across the given mirror line.'},
    {id:'symmetry-shade-vertical',category:'symmetry',title:'Shade a vertical reflection',desc:'Tap squares to complete a pattern across a vertical mirror line.'},
    {id:'symmetry-shade-horizontal',category:'symmetry',title:'Shade a horizontal reflection',desc:'Tap squares to complete a pattern across a horizontal mirror line.'},
    {id:'symmetry-shade-diagonal',category:'symmetry',title:'Shade a diagonal reflection',desc:'Complete the pattern across a sloping mirror line.'},
    {id:'symmetry-shade-partial',category:'symmetry',title:'Complete a partly shaded symmetric pattern',desc:'Find missing shaded squares on either side of the mirror line.'},
    {id:'symmetry-identify',category:'symmetry',title:'Identify symmetric shapes',desc:'Select all shapes with at least one line of symmetry.'},
    {id:'symmetry-identify-one',category:'symmetry',title:'Find shapes with exactly one axis',desc:'Select only the shapes with exactly one line of symmetry.'},
    {id:'symmetry-identify-none',category:'symmetry',title:'Find shapes without line symmetry',desc:'Select all shapes with no lines of symmetry.'},
    {id:'symmetry-axis-select',category:'symmetry',title:'Identify correct mirror lines',desc:'Select all diagrams where the dashed line is a true line of symmetry.'},
    {id:'property-parallel-one',category:'properties',title:'One pair of parallel sides',desc:'Select quadrilaterals with exactly one pair of parallel sides.'},
    {id:'property-parallel-two',category:'properties',title:'Two pairs of parallel sides',desc:'Select quadrilaterals with exactly two pairs of parallel sides.'},
    {id:'property-right-angle',category:'properties',title:'Shapes with right angles',desc:'Select shapes with at least one right angle.'},
    {id:'property-equal-sides',category:'properties',title:'Shapes with equal sides',desc:'Select shapes whose sides are all the same length.'},
    {id:'property-diagonal-equal',category:'properties',title:'Equal diagonals',desc:'Select quadrilaterals with diagonals of equal length.'},
    {id:'property-diagonal-perpendicular',category:'properties',title:'Perpendicular diagonals',desc:'Select quadrilaterals whose diagonals meet at right angles.'},
    {id:'property-diagonal-bisect',category:'properties',title:'Diagonals bisect each other',desc:'Select quadrilaterals whose diagonals cut each other exactly in half.'},
    {id:'property-triangle-acute',category:'properties',title:'Acute-angled triangles',desc:'Select triangles with three acute angles.'},
    {id:'property-triangle-right',category:'properties',title:'Right-angled triangles',desc:'Select triangles with one right angle.'},
    {id:'property-triangle-obtuse',category:'properties',title:'Obtuse-angled triangles',desc:'Select triangles with one obtuse angle.'},
    {id:'property-triangle-isosceles',category:'properties',title:'Isosceles triangles',desc:'Select triangles with exactly two equal sides.'},
    {id:'property-triangle-scalene',category:'properties',title:'Scalene triangles',desc:'Select triangles with three different side lengths.'},
    {id:'property-polygon-four',category:'properties',title:'Quadrilaterals',desc:'Select all polygons with four sides.'},
    {id:'property-polygon-five',category:'properties',title:'Pentagons',desc:'Select all polygons with five sides.'},
    {id:'property-polygon-six',category:'properties',title:'Hexagons',desc:'Select all polygons with six sides.'},
    {id:'property-polygon-concave',category:'properties',title:'Concave polygons',desc:'Select polygons with an inward corner.'},
    {id:'property-metric-area',category:'properties',title:'Find shapes with equal area',desc:'Select all grid shapes with the given area.'},
    {id:'property-metric-perimeter',category:'properties',title:'Find shapes with equal perimeter',desc:'Select all grid shapes with the given perimeter.'},
    {id:'property-metric-both',category:'properties',title:'Match area and perimeter',desc:'Select shapes satisfying both measurements.'},
    {id:'property-metric-area-not-perimeter',category:'properties',title:'Same area, different perimeter',desc:'Find shapes matching the area but not the perimeter.'},
    {id:'property-metric-perimeter-not-area',category:'properties',title:'Same perimeter, different area',desc:'Find shapes matching the perimeter but not the area.'},
    {id:'property-statements-triangle',category:'properties',title:'Reason about a triangle',desc:'Select all true statements about one triangle.'},
    {id:'property-statements-quadrilateral',category:'properties',title:'Reason about a quadrilateral',desc:'Select all true statements about one quadrilateral.'},
    {id:'property-statements-metric',category:'properties',title:'Reason about a grid shape',desc:'Select all true statements about its area, perimeter and properties.'},
    {id:'property-counterexample-parallel',category:'properties',title:'Counterexamples: parallel sides',desc:'Disprove a claim linking parallel sides to right angles.'},
    {id:'property-counterexample-equal-diagonal',category:'properties',title:'Counterexamples: equal diagonals',desc:'Disprove a claim that equal diagonals imply a square.'},
    {id:'property-counterexample-perpendicular',category:'properties',title:'Counterexamples: perpendicular diagonals',desc:'Disprove a claim that perpendicular diagonals imply equal sides.'},
    {id:'translate-draw',category:'transform',title:'Translate a shape',desc:'Move the whole shape the stated number of squares in each direction.'},
    {id:'translate-describe',category:'transform',title:'Describe a translation',desc:'Read the horizontal and vertical movement between two congruent shapes.'},
    {id:'rotate-quarter',category:'transform',title:'Rotate through a quarter turn',desc:'Draw a 90-degree clockwise or anticlockwise rotation about the marked centre.'},
    {id:'rotate-half',category:'transform',title:'Rotate through a half turn',desc:'Draw a 180-degree rotation about the marked centre.'},
    {id:'transform-two-step',category:'transform',title:'Rotate, then translate',desc:'Apply two successive transformations to the same shape.'},
    {id:'translate-inverse',category:'transform',title:'Find the original before translation',desc:'Work backwards from the image to draw the original shape.'},
    {id:'rotate-inverse',category:'transform',title:'Find the original before rotation',desc:'Reverse a stated turn about the marked centre.'},
    {id:'rotate-centre-quarter',category:'transform',title:'Find the centre of a quarter turn',desc:'Mark the centre of a stated 90-degree rotation.'},
    {id:'rotate-centre-half',category:'transform',title:'Find the centre of a half turn',desc:'Mark the centre halfway between corresponding points.'},
    {id:'rotate-describe',category:'transform',title:'Describe a rotation',desc:'Identify the angle and direction of turn about the given centre.'},
    {id:'transform-identify',category:'transform',title:'Identify the transformation',desc:'Distinguish translation, reflection and rotation using two congruent shapes.'},
    {id:'reflect-then-translate',category:'transform',title:'Reflect, then translate',desc:'Combine a reflection and translation to find the final outline.'},
    {id:'enlarge-draw',category:'similarity',title:'Enlarge from a centre',desc:'Construct a larger similar shape about the marked centre.'},
    {id:'reduce-draw',category:'similarity',title:'Reduce from a centre',desc:'Construct a smaller image using a fractional scale factor.'},
    {id:'similarity-classify',category:'similarity',title:'Congruent, similar or neither?',desc:'Compare corresponding sides and angles of two shapes.'},
    {id:'similarity-scale-factor',category:'similarity',title:'Find the scale factor',desc:'Determine the multiplier from the original to its similar image.'},
    {id:'similarity-missing-length',category:'similarity',title:'Find a missing corresponding length',desc:'Use the scale factor to find the unknown side of a similar rectangle.'},
    {id:'similarity-perimeter',category:'similarity',title:'Scale factor and perimeter',desc:'Use the linear scale factor to calculate the new perimeter.'},
    {id:'similarity-area',category:'similarity',title:'Scale factor and area',desc:'Use the square of the linear scale factor to calculate the new area.'},
    {id:'enlarge-fractional',category:'similarity',title:'Enlarge with a non-integer scale factor',desc:'Construct an image using a scale factor of 3/2 or 2/3.'},
    {id:'enlarge-negative',category:'similarity',title:'Enlarge with a negative scale factor',desc:'Construct the image on the opposite side of the marked centre (advanced).'},
    {id:'enlarge-centre',category:'similarity',title:'Find the centre of enlargement',desc:'Mark the centre from two similar shapes and the given scale factor.'},
    {id:'similarity-factor-from-area',category:'similarity',title:'Find a scale factor from areas',desc:'Recover the linear scale factor from the ratio of two areas.'},
    {id:'similarity-original-area',category:'similarity',title:'Find the original area',desc:'Work backwards from the area of an image and its scale factor.'},
    {id:'similarity-original-perimeter',category:'similarity',title:'Find the original perimeter',desc:'Work backwards from an image perimeter and the scale factor.'},
    {id:'area-perimeter-units',category:'reason',title:'Same number, same measure?',desc:'Reason about area and perimeter when their numerical values match.'}
  ];
const GE_GRID_SIZES=[5,7,9,11,13];
function geGridSize(value){const n=Number(value);return GE_GRID_SIZES.includes(n)?n:7}
function geSettings(model={}){
 return {gridSize:geGridSize(model.generationGrid??model.gridSize??model.settings?.gridSize??model.diagram?.gridSize),responseLines:clamp(Math.round(Number(model.responseLines??model.settings?.responseLines)||1),1,4)};
}
function geTypes(){return GE_TEMPLATES.map(t=>({id:t.id,label:t.title}))}
function geArea(pts){return pts.length<3?0:Math.abs(pts.reduce((sum,a,i)=>{const b=pts[(i+1)%pts.length];return sum+a.x*b.y-b.x*a.y},0))/2}
function gePerimeter(pts){return pts.length<3?0:pts.reduce((sum,a,i)=>{const b=pts[(i+1)%pts.length];return sum+Math.hypot(a.x-b.x,a.y-b.y)},0)}
function geLength(pts){return pts.length===2?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y):0}
function geMetric(v){return String(Number(v.toFixed(2)))}
const geGivenBuild=type=>['complete-kite','complete-area-parallelogram'].includes(type);
const geCrossCut=type=>['cut-square-quarters','cut-rectangle-four-triangles'].includes(type);
const geSharedCut=type=>type==='cut-triangle-thirds';
const geJunctionCut=type=>['cut-junction-thirds','cut-junction-squares','cut-junction-mixed'].includes(type);
const geThreeCut=type=>['cut-three-four-squares','cut-three-square-quarters','cut-three-triangle-quarters'].includes(type);
const geFourCut=type=>['cut-four-four-squares-rectangle','cut-four-two-triangles','cut-four-three-squares'].includes(type);
const geSequentialCut=type=>geThreeCut(type)||geFourCut(type);
const geMultiCut=type=>geSequentialCut(type)||geJunctionCut(type)||geCrossCut(type)||geSharedCut(type)||['cut-square-thirds','cut-rectangle-three-squares','cut-rectangle-three-rectangles'].includes(type);
const geCutBuild=type=>geMultiCut(type)||['cut-square-halves','cut-triangle-halves','cut-rectangle-triangles','cut-rectangle-squares','cut-concave-rectangles','cut-concave-halves','cut-triangle-quadrilateral'].includes(type);
const geCutCount=type=>geFourCut(type)?8:geThreeCut(type)?6:geMultiCut(type)?4:2;
const geCanRepeatCutPeg=(type,pts,p)=>(geSequentialCut(type)||geSharedCut(type))&&pts.length>=2&&pts.length<geCutCount(type)&&(pts.length%2===0||!geSamePoint(pts.at(-1),p));
const geCutSegments=pts=>Array.from({length:Math.floor(pts.length/2)},(_,i)=>pts.slice(2*i,2*i+2));
const geAllAxes=type=>type==='symmetry-axis-all';
const geAxisBuild=type=>type==='symmetry-axis-one'||geAllAxes(type);
const geSeparateLines=type=>geMultiCut(type)||geAllAxes(type);
const geAxisJudge=type=>type==='symmetry-axis-judge';
const geReflectionBuild=type=>['reflect-vertical','reflect-horizontal','reflect-diagonal','symmetry-complete-half'].includes(type);
const geShadeBuild=type=>['symmetry-shade-vertical','symmetry-shade-horizontal','symmetry-shade-diagonal','symmetry-shade-partial'].includes(type);
const GE_PROPERTY_PROMPTS={
 'property-parallel-one':'Select all quadrilaterals with exactly one pair of parallel sides.',
 'property-parallel-two':'Select all quadrilaterals with exactly two pairs of parallel sides.',
 'property-right-angle':'Select all shapes with at least one right angle.',
 'property-equal-sides':'Select all shapes whose sides are all the same length.',
 'property-diagonal-equal':'Select all quadrilaterals whose diagonals are equal in length.',
 'property-diagonal-perpendicular':'Select all quadrilaterals whose diagonals meet at a right angle.',
 'property-diagonal-bisect':'Select all quadrilaterals whose diagonals bisect each other (cut each other in half).',
 'property-triangle-acute':'Select all triangles with three acute angles.',
 'property-triangle-right':'Select all triangles with a right angle.',
 'property-triangle-obtuse':'Select all triangles with an obtuse angle.',
 'property-triangle-isosceles':'Select all triangles with exactly two equal sides.',
 'property-triangle-scalene':'Select all triangles with three different side lengths.',
 'property-polygon-four':'Select all quadrilaterals (four-sided polygons).',
 'property-polygon-five':'Select all pentagons (five-sided polygons).',
 'property-polygon-six':'Select all hexagons (six-sided polygons).',
 'property-polygon-concave':'Select all concave polygons (shapes with an inward corner).',
 'property-metric-area':'Match area.',
 'property-metric-perimeter':'Match perimeter.',
 'property-metric-both':'Match both measurements.',
 'property-metric-area-not-perimeter':'Match area but not perimeter.',
 'property-metric-perimeter-not-area':'Match perimeter but not area.',
 'property-statements-triangle':'Select all true statements.',
 'property-statements-quadrilateral':'Select all true statements.',
 'property-statements-metric':'Select all true statements.',
 'property-counterexample-parallel':'A pupil says every quadrilateral with two pairs of parallel sides has four right angles. Select all counterexamples (shapes with two parallel pairs but without four right angles).',
 'property-counterexample-equal-diagonal':'A pupil says every quadrilateral with equal diagonals is a square. Select all counterexamples (shapes with equal diagonals that are not squares).',
 'property-counterexample-perpendicular':'A pupil says every quadrilateral with perpendicular diagonals has four equal sides. Select all counterexamples (shapes with perpendicular diagonals but not four equal sides).'
};
const geStatementProperty=type=>typeof type==='string'&&type.startsWith('property-statements-');
const geMetricProperty=type=>typeof type==='string'&&type.startsWith('property-metric-');
const geCounterexampleProperty=type=>typeof type==='string'&&type.startsWith('property-counterexample-');
const geDiagonalProperty=type=>typeof type==='string'&&(type.startsWith('property-diagonal-')||type==='property-counterexample-equal-diagonal'||type==='property-counterexample-perpendicular');
const geTriangleProperty=type=>typeof type==='string'&&type.startsWith('property-triangle-');
const geSelectProperty=type=>Object.prototype.hasOwnProperty.call(GE_PROPERTY_PROMPTS,type);
const geSelectDiagrams=type=>geSelectProperty(type)||['symmetry-identify','symmetry-identify-one','symmetry-identify-none','symmetry-axis-select'].includes(type);
const geSymmetryBuild=type=>geAxisBuild(type)||geReflectionBuild(type)||geShadeBuild(type)||geSelectDiagrams(type);
const geScaleCentre=type=>type==='enlarge-centre';
const geFindCentre=type=>geScaleCentre(type)||['rotate-centre-quarter','rotate-centre-half'].includes(type);
const geScaleBuild=type=>['enlarge-draw','reduce-draw','enlarge-fractional','enlarge-negative'].includes(type);
const geAdvancedScale=type=>['enlarge-fractional','enlarge-negative','enlarge-centre','similarity-factor-from-area','similarity-original-area','similarity-original-perimeter'].includes(type);
const geScaleDescribe=type=>['similarity-classify','similarity-scale-factor','similarity-missing-length','similarity-perimeter','similarity-area','similarity-factor-from-area','similarity-original-area','similarity-original-perimeter'].includes(type);
const geScaleTask=type=>geScaleBuild(type)||geScaleDescribe(type)||geScaleCentre(type);
const geTransformBuild=type=>geScaleBuild(type)||['translate-draw','rotate-quarter','rotate-half','transform-two-step','translate-inverse','rotate-inverse','reflect-then-translate'].includes(type)||geFindCentre(type);
const geTransformDescribe=type=>geScaleDescribe(type)||['translate-describe','rotate-describe','transform-identify'].includes(type);
const geInverseTransform=type=>['translate-inverse','rotate-inverse','rotate-centre-quarter','rotate-centre-half','rotate-describe','transform-identify','reflect-then-translate'].includes(type);
const geTransform=type=>geTransformBuild(type)||geTransformDescribe(type);
const geOpenBuild=type=>['build-area-perimeter','build-triangle-property','build-quad-three-acute'].includes(type)||geGivenBuild(type)||geCutBuild(type)||geSymmetryBuild(type)||geTransformBuild(type);
const geSamePoint=(a,b)=>a.x===b.x&&a.y===b.y;
function geReflectPoint(p,[a,b]){
 const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy;
 if(!d)return null;
 const t=(p.x-a.x)*dx+(p.y-a.y)*dy;
 // Use integer numerators; if the reflected vertex is off the peg lattice,
 // there is no exact match to a lattice polygon.
 const nx=(2*a.x-p.x)*d+2*t*dx,ny=(2*a.y-p.y)*d+2*t*dy;
 return nx%d===0&&ny%d===0?{x:nx/d,y:ny/d}:null;
}
const geCellKey=p=>p.x+','+p.y;
// Cell coordinates refer to the lower-left grid corner, not to a peg.
// Reflect doubled cell centres so half-unit coordinates remain exact integers.
function geReflectCell(p,axis){
 const q=geReflectPoint({x:2*p.x+1,y:2*p.y+1},axis.map(a=>({x:2*a.x,y:2*a.y})));
 return q&&q.x%2!==0&&q.y%2!==0?{x:(q.x-1)/2,y:(q.y-1)/2}:null;
}
function geShadeMissing(c,N){
 const given=new Set(c.referenceCells.map(geCellKey)),missing=new Map();
 for(const p of c.referenceCells){
   const q=geReflectCell(p,c.mirrorPts);
   if(!q||q.x<0||q.y<0||q.x>=N-1||q.y>=N-1)return null;
   if(!given.has(geCellKey(q)))missing.set(geCellKey(q),q);
 }
 return [...missing.values()];
}
function geShadeCheck(pts,c,N){
 if(!Array.isArray(pts)||!Array.isArray(c.referenceCells)||!Array.isArray(c.mirrorPts)||pts.some(p=>!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=N-1||p.y>=N-1))return false;
 const missing=geShadeMissing(c,N),keys=new Set(pts.map(geCellKey));
 return !!missing&&keys.size===pts.length&&keys.size===missing.length&&missing.every(p=>keys.has(geCellKey(p)));
}
function gePolygonMatch(pts,expected){
 if(!Array.isArray(pts)||!Array.isArray(expected)||pts.length<3||expected.some(p=>!p)||new Set(pts.map(p=>p.x+','+p.y)).size!==pts.length)return false;
 const simplify=arr=>arr.filter((p,i)=>{const a=arr[(i+arr.length-1)%arr.length],b=arr[(i+1)%arr.length],ux=p.x-a.x,uy=p.y-a.y,vx=b.x-p.x,vy=b.y-p.y;return ux*vy!==uy*vx||ux*vx+uy*vy<=0});
 const a=simplify(pts),b=simplify(expected);
 return a.length===b.length&&a.length>=3&&b.some((p,i)=>geSamePoint(a[0],p)&&[1,-1].some(dir=>a.every((q,j)=>geSamePoint(q,b[(i+dir*j+b.length)%b.length]))));
}
function geAxisKey([a,b]){
 const gcd=(x,y)=>y?gcd(y,x%y):x;
 let dx=b.x-a.x,dy=b.y-a.y;const d=gcd(Math.abs(dx),Math.abs(dy));if(!d)return '';
 dx/=d;dy/=d;if(dx<0||dx===0&&dy<0){dx=-dx;dy=-dy}
 return dx+','+dy+','+(dx*a.y-dy*a.x);
}
// Every reflection of a nondegenerate polygon moves at least one corner.
 // Its axis is the perpendicular bisector of a pair of moved corners.
 // Doubled coordinates allow half-integral midpoints without rounding.
function gePolygonAxes(ref){
 const p=ref.map(q=>({x:2*q.x,y:2*q.y})),axes=new Map();
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
   const a=p[i],b=p[j],mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},line=[mid,{x:mid.x+b.y-a.y,y:mid.y+a.x-b.x}],key=geAxisKey(line);
   if(key&&!axes.has(key)&&gePolygonMatch(p,p.map(q=>geReflectPoint(q,line))))axes.set(key,line);
 }
 return [...axes.values()];
}
const geSelectionPoint=i=>({x:i%3,y:Math.floor(i/3)});
const geSelectionIndex=p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<3&&p.y>=0&&p.y<2?p.y*3+p.x:-1;
// Exact integer edge tests; no angle rounding or approximate length comparisons.
function geShapeProperties(points){
 const edges=points.map((p,i)=>({x:points[(i+1)%points.length].x-p.x,y:points[(i+1)%points.length].y-p.y}));
 const lengths=edges.map(e=>e.x*e.x+e.y*e.y);
 let parallel=0,right=0,acute=0,obtuse=0;
 for(let i=0;i<edges.length;i++){
   const a=edges[i],b=edges[(i+1)%edges.length];
   const dot=a.x*b.x+a.y*b.y;
   if(dot===0)right++;
   else if(dot<0)acute++;
   else obtuse++;
   for(let j=i+1;j<edges.length;j++){
     const c=edges[j];if(a.x*c.y-a.y*c.x===0)parallel++;
   }
 }
 const sides=points.length,distinctLengths=new Set(lengths).size;
 const turns=edges.map((a,i)=>{const b=edges[(i+1)%sides];return a.x*b.y-a.y*b.x});
 const concave=turns.some(v=>v>0)&&turns.some(v=>v<0);
 let diagonalEqual=false,diagonalPerpendicular=false,diagonalBisect=false;
 if(sides===4){
   const [a,b,c,d]=points,u={x:c.x-a.x,y:c.y-a.y},v={x:d.x-b.x,y:d.y-b.y};
   diagonalEqual=u.x*u.x+u.y*u.y===v.x*v.x+v.y*v.y;
   diagonalPerpendicular=u.x*v.x+u.y*v.y===0;
   diagonalBisect=a.x+c.x===b.x+d.x&&a.y+c.y===b.y+d.y;
 }
 return {sides,parallel,right,acute,obtuse,distinctLengths,concave,diagonalEqual,diagonalPerpendicular,diagonalBisect,equal:lengths.every(v=>v===lengths[0])};
}
function geCounterexampleConditions(type,p){
 if(type==='property-counterexample-parallel')return [p.sides===4&&p.parallel===2,p.right===4];
 if(type==='property-counterexample-equal-diagonal')return [p.sides===4&&p.diagonalEqual,p.equal&&p.right===4];
 if(type==='property-counterexample-perpendicular')return [p.sides===4&&p.diagonalPerpendicular,p.equal];
 return [false,false];
}
function gePropertyMatches(type,p){
 if(geCounterexampleProperty(type)){const [premise,conclusion]=geCounterexampleConditions(type,p);return premise&&!conclusion;}
 if(type==='property-parallel-one')return p.sides===4&&p.parallel===1;
 if(type==='property-parallel-two')return p.sides===4&&p.parallel===2;
 if(type==='property-diagonal-equal')return p.diagonalEqual;
 if(type==='property-diagonal-perpendicular')return p.diagonalPerpendicular;
 if(type==='property-diagonal-bisect')return p.diagonalBisect;
 if(type==='property-triangle-acute')return p.sides===3&&p.acute===3;
 if(type==='property-triangle-right')return p.sides===3&&p.right===1;
 if(type==='property-triangle-obtuse')return p.sides===3&&p.obtuse===1;
 if(type==='property-triangle-isosceles')return p.sides===3&&p.distinctLengths===2;
 if(type==='property-triangle-scalene')return p.sides===3&&p.distinctLengths===3;
 if(type==='property-polygon-four')return p.sides===4;
 if(type==='property-polygon-five')return p.sides===5;
 if(type==='property-polygon-six')return p.sides===6;
 if(type==='property-polygon-concave')return p.concave;
 if(type==='property-right-angle')return p.right>0;
 return p.equal;
}
function gePropertyCaption(type,p){
 if(geCounterexampleProperty(type)){
   const [premise,conclusion]=geCounterexampleConditions(type,p);
   return !premise?'Condition not met':conclusion?'Fits the claim':'Counterexample';
 }
 if(type==='property-diagonal-equal')return p.diagonalEqual?'Equal diagonals':'Unequal diagonals';
 if(type==='property-diagonal-perpendicular')return p.diagonalPerpendicular?'Meet at 90°':'Do not meet at 90°';
 if(type==='property-diagonal-bisect')return p.diagonalBisect?'Bisect each other':'Do not bisect each other';
 if(type==='property-triangle-isosceles'||type==='property-triangle-scalene')return p.distinctLengths===1?'Equilateral':p.distinctLengths===2?'Isosceles':'Scalene';
 if(type==='property-polygon-concave')return p.concave?'Concave':'Convex';
 if(type.startsWith('property-polygon-'))return p.sides+' sides';
 if(geTriangleProperty(type))return p.right?'Right-angled':p.obtuse?'Obtuse-angled':'Acute-angled';
 if(type==='property-right-angle')return p.right+' right angle'+(p.right===1?'':'s');
 if(type==='property-equal-sides')return p.equal?'All sides equal':'Not all sides equal';
 return p.sides!==4?'Not a quadrilateral':p.parallel+' parallel pair'+(p.parallel===1?'':'s');
}
function geMetricMatches(type,points,target){
 if(!target||!Number.isFinite(target.area)||!Number.isFinite(target.perimeter))return false;
 const area=geArea(points)===target.area,perimeter=gePerimeter(points)===target.perimeter;
 if(type==='property-metric-area')return area;
 if(type==='property-metric-perimeter')return perimeter;
 if(type==='property-metric-both')return area&&perimeter;
 if(type==='property-metric-area-not-perimeter')return area&&!perimeter;
 if(type==='property-metric-perimeter-not-area')return perimeter&&!area;
 return false;
}
function geOptionCaption(type,points){
 return geMetricProperty(type)?'A: '+geArea(points)+' · P: '+gePerimeter(points):gePropertyCaption(type,geShapeProperties(points));
}
// Rectilinear unit-grid diagrams; canonicalize all rotations/reflections
// so equal measurements are not merely copies of one shape.
function geMetricOptionBank(){
 const bank=[],seen=new Set();
 function add(coords){
   const variants=[];
   for(let flip=0;flip<2;flip++)for(let turn=0;turn<4;turn++){
     const pts=coords.map(([x,y])=>{if(flip)x=-x;for(let i=0;i<turn;i++)[x,y]=[-y,x];return {x,y}});
     const X=Math.min(...pts.map(p=>p.x)),Y=Math.min(...pts.map(p=>p.y));
     variants.push(pts.map(p=>(p.x-X)+','+(p.y-Y)).sort().join(';'));
   }
   const key=variants.sort()[0];if(seen.has(key))return;seen.add(key);
   bank.push(coords.map(([x,y])=>({x,y})));
 }
 for(let w=1;w<=4;w++)for(let h=1;h<=4;h++){
   add([[0,0],[w,0],[w,h],[0,h]]);
   for(let a=1;a<w;a++)for(let b=1;b<h;b++)add([[0,0],[w,0],[w,b],[a,b],[a,h],[0,h]]);
 }
 return bank;
}
function geStatementBank(type,points){
 const p=geShapeProperties(points),axes=gePolygonAxes(points).length;
 const statement=(id,text,valid)=>({id,text,valid});
 if(type==='property-statements-triangle')return [
   statement('acute','All three angles are acute.',p.acute===3),
   statement('right','One angle is a right angle.',p.right===1),
   statement('obtuse','One angle is obtuse.',p.obtuse===1),
   statement('two-equal','Exactly two sides are equal.',p.distinctLengths===2),
   statement('scalene','All three sides have different lengths.',p.distinctLengths===3),
   statement('all-equal','All three sides are equal.',p.equal),
   statement('one-axis','It has exactly one line of symmetry.',axes===1),
   statement('no-axis','It has no lines of symmetry.',axes===0),
   statement('angle-sum','Its interior angles add to 180°.',true),
   statement('two-right','It has two right angles.',false)
 ];
 if(type==='property-statements-quadrilateral')return [
   statement('parallel-one','Exactly one pair of sides is parallel.',p.parallel===1),
   statement('parallel-two','Exactly two pairs of sides are parallel.',p.parallel===2),
   statement('parallel-none','No pair of sides is parallel.',p.parallel===0),
   statement('right-four','All four angles are right angles.',p.right===4),
   statement('right-none','It has no right angles.',p.right===0),
   statement('all-equal','All four sides are equal.',p.equal),
   statement('diagonal-equal','Its diagonals have equal lengths.',p.diagonalEqual),
   statement('diagonal-perp','Its diagonals meet at a right angle.',p.diagonalPerpendicular),
   statement('diagonal-bisect','Its diagonals bisect each other.',p.diagonalBisect),
   statement('symmetric','It has at least one line of symmetry.',axes>0),
   statement('no-axis','It has no lines of symmetry.',axes===0),
   statement('angle-sum','Its interior angles add to 360°.',true)
 ];
 const A=geArea(points),P=gePerimeter(points);
 return [
   statement('area','Its area is '+A+' square units.',true),
   statement('area-wrong','Its area is '+(A+1)+' square units.',false),
   statement('perimeter','Its perimeter is '+P+' units.',true),
   statement('perimeter-wrong','Its perimeter is '+(P-2)+' units.',false),
   statement('sides','It has '+p.sides+' sides.',true),
   statement('sides-wrong','It has '+(p.sides===4?6:4)+' sides.',false),
   statement('concave','It has an inward corner.',p.concave),
   statement('convex','It has no inward corners.',!p.concave),
   statement('symmetric','It has at least one line of symmetry.',axes>0),
   statement('no-axis','It has no lines of symmetry.',axes===0)
 ];
}
function geSelectionCorrect(c){
 if(geStatementProperty(c.type)){
   const bank=geStatementBank(c.type,c.statementPoints);
   return c.options.flatMap((o,i)=>bank.some(b=>b.id===o.id&&b.valid)?[i]:[]);
 }
 return c.options.flatMap((o,i)=>{
   if(geMetricProperty(c.type))return geMetricMatches(c.type,o.points,c.metricTarget)?[i]:[];
   if(geSelectProperty(c.type))return gePropertyMatches(c.type,geShapeProperties(o.points))?[i]:[];
    const count=gePolygonAxes(o.points).length,valid=c.type==='symmetry-axis-select'?gePolygonMatch(o.points,o.points.map(p=>geReflectPoint(p,o.axis))):c.type==='symmetry-identify-one'?count===1:c.type==='symmetry-identify-none'?count===0:count>0;
   return valid?[i]:[];
 });
}
function geSelectionCheck(pts,c){
 if(!Array.isArray(pts)||!Array.isArray(c.options)||c.options.length!==6)return false;
 const ids=pts.map(geSelectionIndex),expected=geSelectionCorrect(c);
 return ids.length===expected.length&&new Set(ids).size===ids.length&&expected.every(i=>ids.includes(i));
}
function geSymmetryCheck(pts,c,N){
 if(!Array.isArray(pts)||pts.some(p=>!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=N||p.y>=N))return false;
 if(geAllAxes(c.type)){
   if(!pts.length||pts.length%2||!Number.isInteger(c.axisCount))return false;
   const segments=geCutSegments(pts),keys=segments.map(geAxisKey);
   return segments.length===c.axisCount&&new Set(keys).size===keys.length&&segments.every(p=>geSymmetryCheck(p,{...c,type:'symmetry-axis-one'},N));
 }
 if(geAxisBuild(c.type)){
   if(pts.length!==2||geSamePoint(pts[0],pts[1]))return false;
   const [a,b]=pts,dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy;
   // The segment must extend across the whole shape, but its endpoints
   // need not be exactly on the outline.
   if(!c.referencePts.every(p=>{const t=(p.x-a.x)*dx+(p.y-a.y)*dy;return t>=0&&t<=d}))return false;
   return gePolygonMatch(c.referencePts,c.referencePts.map(p=>geReflectPoint(p,pts)));
 }
 if(!Array.isArray(c.mirrorPts)||c.mirrorPts.length!==2)return false;
 return gePolygonMatch(pts,c.referencePts.map(p=>geReflectPoint(p,c.mirrorPts)));
}
// A valid chord must lie strictly inside the polygon except at its two
// endpoints. Reject exterior segments, boundary overlap and grazing a third
// boundary point before constructing the two ordered boundary paths.
function geInteriorChord(a,b,ref){
 const cross=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
 const on=(p,q,r)=>cross(p,q,r)===0&&r.x>=Math.min(p.x,q.x)&&r.x<=Math.max(p.x,q.x)&&r.y>=Math.min(p.y,q.y)&&r.y<=Math.max(p.y,q.y);
 const same=(p,q)=>p.x===q.x&&p.y===q.y;
 for(let i=0;i<ref.length;i++){
   const p=ref[i],q=ref[(i+1)%ref.length],u=cross(a,b,p),v=cross(a,b,q),w=cross(p,q,a),z=cross(p,q,b);
   if(u*v<0&&w*z<0)return false;
   if(on(a,b,p)&&!same(p,a)&&!same(p,b)||on(a,b,q)&&!same(q,a)&&!same(q,b))return false;
   if(u===0&&v===0&&(on(p,q,a)&&on(p,q,b)||on(a,b,p)&&on(a,b,q)))return false;
 }
 const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};let inside=false;
 for(let i=0;i<ref.length;i++){
   const p=ref[i],q=ref[(i+1)%ref.length];
   if(on(p,q,m))return false;
   if((p.y>m.y)!==(q.y>m.y)&&m.x<(q.x-p.x)*(m.y-p.y)/(q.y-p.y)+p.x)inside=!inside;
 }
 return inside;
}
// Boundary paths plus the chord form the two actual resulting polygons.
// The interior test permits concave reference shapes as well as convex ones.
function geCutParts(pts,ref,N){
 if(!Array.isArray(pts)||pts.length!==2||pts.some(p=>!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=N||p.y>=N)||!Array.isArray(ref)||ref.length<3)return null;
 const gcd=(a,b)=>b?gcd(b,a%b):a,ring=[];
 for(let i=0;i<ref.length;i++){
   const a=ref[i],b=ref[(i+1)%ref.length],dx=b.x-a.x,dy=b.y-a.y,n=gcd(Math.abs(dx),Math.abs(dy));
   if(!n)return null;
   for(let j=0;j<n;j++)ring.push({x:a.x+j*dx/n,y:a.y+j*dy/n});
 }
 const ids=pts.map(p=>ring.findIndex(q=>p.x===q.x&&p.y===q.y));
 if(ids[0]<0||ids[1]<0||ids[0]===ids[1]||!geInteriorChord(pts[0],pts[1],ref))return null;
 const path=(a,b)=>{const v=[ring[a]];while(a!==b){a=(a+1)%ring.length;v.push(ring[a])}return v};
 const simplify=v=>v.filter((p,i)=>{const a=v[(i+v.length-1)%v.length],b=v[(i+1)%v.length];return (p.x-a.x)*(b.y-p.y)!==(p.y-a.y)*(b.x-p.x)});
 const parts=[simplify(path(ids[0],ids[1])),simplify(path(ids[1],ids[0]))];
 if(parts.some(p=>p.length<3||geArea(p)<=0)||geArea(parts[0])+geArea(parts[1])!==geArea(ref))return null;
 return parts;
}
// Each chord has distinct endpoints on the original boundary. The second
// chord must split exactly one of the two convex pieces; crossing cuts fail.
// Split a convex polygon by two complete interior chords. Half-plane
// clipping permits non-lattice intersections without rounding the geometry.
function geIntersectingPartitions(pts,c,N){
 const ref=c.referencePts,segments=geCutSegments(pts),shared=geSharedCut(c.type),eps=1e-8;
 if(new Set(pts.map(p=>p.x+','+p.y)).size!==(shared?3:4)||segments.some(p=>!geCutParts(p,ref,N)))return null;
 const cross=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<eps;
 const convex=ref.map((p,i)=>cross(ref[(i+ref.length-1)%ref.length],p,ref[(i+1)%ref.length])).filter(v=>Math.abs(v)>eps);
 if(!convex.length||convex.some(v=>Math.sign(v)!==Math.sign(convex[0])))return null;
 function clip(poly,a,b,sign){
   const out=[],push=p=>{if(!out.length||!near(p,out.at(-1)))out.push(p)};
   for(let i=0;i<poly.length;i++){
     const p=poly[i],q=poly[(i+1)%poly.length],u=sign*cross(a,b,p),v=sign*cross(a,b,q);
     if(u>=-eps)push(p);
     if(u*v<0&&Math.abs(u)>eps&&Math.abs(v)>eps){const t=u/(u-v);push({x:p.x+t*(q.x-p.x),y:p.y+t*(q.y-p.y)})}
   }
   if(out.length>1&&near(out[0],out.at(-1)))out.pop();
   return out.filter((p,i)=>Math.abs(cross(out[(i+out.length-1)%out.length],p,out[(i+1)%out.length]))>eps);
 }
 let parts=[ref];
 for(const [a,b] of segments)parts=parts.flatMap(p=>[clip(p,a,b,1),clip(p,a,b,-1)].filter(q=>q.length>=3&&geArea(q)>eps));
 if(parts.length!==(shared?3:4)||Math.abs(parts.reduce((sum,p)=>sum+geArea(p),0)-geArea(ref))>eps)return null;
 return parts;
}
// A T-junction consists of a complete boundary-to-boundary chord and a
// second segment from the original boundary to a strict interior point on it.
function geJunctionPartitions(pts,c,N){
 const ref=c.referencePts,segments=geCutSegments(pts),same=(a,b)=>a.x===b.x&&a.y===b.y;
 if(new Set(pts.map(p=>p.x+','+p.y)).size!==4||pts.some(p=>!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=N||p.y>=N))return null;
 const on=(a,b,p)=>(b.x-a.x)*(p.y-a.y)===(b.y-a.y)*(p.x-a.x)&&p.x>=Math.min(a.x,b.x)&&p.x<=Math.max(a.x,b.x)&&p.y>=Math.min(a.y,b.y)&&p.y<=Math.max(a.y,b.y);
 const boundary=p=>ref.some((a,i)=>on(a,ref[(i+1)%ref.length],p));
 for(let order=0;order<2;order++){
   const main=segments[order],branch=segments[1-order],first=geCutParts(main,ref,N);
   if(!first)continue;
   const isJunction=p=>on(...main,p)&&!same(p,main[0])&&!same(p,main[1])&&!boundary(p);
   if(!((isJunction(branch[0])&&boundary(branch[1]))||(isJunction(branch[1])&&boundary(branch[0]))))continue;
   for(let i=0;i<2;i++){
     const pieces=geCutParts(branch,first[i],N);
     if(pieces){const parts=[...pieces,first[1-i]];if(parts.reduce((sum,p)=>sum+geArea(p),0)===geArea(ref))return parts;}
   }
 }
 return null;
}
// Sequential straight lattice cuts, each splitting one existing piece. Try
// every viable order, so drawing a branch before its parent remains valid.
// A duplicate, overlapping, exterior or crossing segment cannot split a
// single current piece; a disconnected segment cannot become a chord.
function geSequentialPartitions(pts,c,N){
 const ref=c.referencePts,segments=geCutSegments(pts);
 if(!Array.isArray(ref)||ref.length<3||segments.length!==geCutCount(c.type)/2)return null;
 function split(parts,remaining){
   if(!remaining.length)return parts;
   for(let j=0;j<remaining.length;j++){
     for(let i=0;i<parts.length;i++){
       const pieces=geCutParts(remaining[j],parts[i],N);
       if(!pieces)continue;
       const result=split([...parts.slice(0,i),...pieces,...parts.slice(i+1)],remaining.filter((_,k)=>k!==j));
       if(result)return result;
     }
   }
   return null;
 }
 const parts=split([ref],segments);
 return parts&&parts.length===segments.length+1&&parts.reduce((sum,p)=>sum+geArea(p),0)===geArea(ref)?parts:null;
}
function gePartitionParts(pts,c,N){
 if(!Array.isArray(pts)||pts.length!==geCutCount(c.type))return null;
 if(geSequentialCut(c.type))return geSequentialPartitions(pts,c,N);
 if(geJunctionCut(c.type))return geJunctionPartitions(pts,c,N);
 if(geCrossCut(c.type)||geSharedCut(c.type))return geIntersectingPartitions(pts,c,N);
 const first=geCutParts(pts.slice(0,2),c.referencePts,N);if(!first||!geMultiCut(c.type))return first;
 if(new Set(pts.map(p=>p.x+','+p.y)).size!==4||!geCutParts(pts.slice(2),c.referencePts,N))return null;
 for(let i=0;i<2;i++){
   const pieces=geCutParts(pts.slice(2),first[i],N);
   if(pieces)return [...pieces,first[1-i]];
 }
 return null;
}
function geRightQuad(p,square=false){
 if(p.length!==4)return false;
 const v=p.map((a,i)=>({x:p[(i+1)%4].x-a.x,y:p[(i+1)%4].y-a.y}));
 return v.every((a,i)=>a.x*v[(i+1)%4].x+a.y*v[(i+1)%4].y===0&&(!square||a.x*a.x+a.y*a.y===v[0].x*v[0].x+v[0].y*v[0].y));
}
function geCutCheck(pts,c,N){
 const parts=gePartitionParts(pts,c,N);if(!parts)return false;
 if(c.type==='cut-four-two-triangles')return parts.filter(p=>p.length===3).length===2&&parts.filter(p=>geRightQuad(p)).length===3;
 if(geFourCut(c.type))return parts.every(p=>geRightQuad(p))&&parts.filter(p=>geRightQuad(p,true)).length===(c.type==='cut-four-three-squares'?3:4);
 if(geThreeCut(c.type))return parts.every(p=>geArea(p)===geArea(parts[0])&&(c.type==='cut-three-triangle-quarters'?p.length===3:geRightQuad(p,true)));
 if(c.type==='cut-junction-thirds')return parts.every(p=>geArea(p)===geArea(parts[0]));
 if(c.type==='cut-junction-squares')return parts.every(p=>geRightQuad(p))&&parts.filter(p=>geRightQuad(p,true)).length===2;
 if(c.type==='cut-junction-mixed')return parts.map(p=>p.length).sort((a,b)=>a-b).join(',')==='3,4,4';
 if(geCrossCut(c.type)||geSharedCut(c.type))return parts.every(p=>Math.abs(geArea(p)-geArea(parts[0]))<1e-8&&(c.type==='cut-square-quarters'||p.length===3));
 if(geMultiCut(c.type)){
   const equal=parts.every(p=>geArea(p)===geArea(parts[0]));
   return equal&&(c.type==='cut-square-thirds'||parts.every(p=>geRightQuad(p,c.type==='cut-rectangle-three-squares')));
 }
 const equal=geArea(parts[0])===geArea(parts[1]);
 if(c.type==='cut-square-halves'||c.type==='cut-concave-halves')return equal;
 if(c.type==='cut-concave-rectangles')return parts.every(p=>geRightQuad(p));
 if(c.type==='cut-triangle-quadrilateral')return parts.map(p=>p.length).sort((a,b)=>a-b).join(',')==='3,4';
 if(c.type==='cut-triangle-halves')return equal&&parts.every(p=>p.length===3);
 if(c.type==='cut-rectangle-triangles')return parts.every(p=>p.length===3);
 if(c.type==='cut-rectangle-squares')return parts.every(p=>{
   if(p.length!==4)return false;
   const v=p.map((a,i)=>({x:p[(i+1)%4].x-a.x,y:p[(i+1)%4].y-a.y}));
   return v.every((a,i)=>a.x*a.x+a.y*a.y===v[0].x*v[0].x+v[0].y*v[0].y&&a.x*v[(i+1)%4].x+a.y*v[(i+1)%4].y===0);
 });
 return false;
}
const geBuild=type=>['build-area','equal-area-rectangle'].includes(type)||geOpenBuild(type);
// Exact integer predicates on the peg grid; a sample solution is never the
// marking template. Reject degenerate, crossing and out-of-grid polygons.
// All operations use mathematical y-up coordinates; screen conversion is
// confined to the rendering layer. Positive quarter turns are anticlockwise.
function geRotatePoint(p,centre,turns){
 let x=p.x-centre.x,y=p.y-centre.y;
 for(let i=0;i<((turns%4)+4)%4;i++)[x,y]=[-y,x];
 return {x:x+centre.x,y:y+centre.y};
}
const geTranslatePoint=(p,move)=>({x:p.x+move.x,y:p.y+move.y});
function geTransformPoints(ref,centre,turns,move){
 return ref.map(p=>geTranslatePoint(turns?geRotatePoint(p,centre,turns):p,move||{x:0,y:0}));
}
function geScalePoint(p,o,num,den){
 const x=(p.x-o.x)*num,y=(p.y-o.y)*num;
 return x%den===0&&y%den===0?{x:o.x+x/den,y:o.y+y/den}:null;
}
// Exact similarity: every corresponding squared pairwise distance must
// have the same ratio, in a cyclic or reversed boundary correspondence.
function geSimilarityRatio(a,b){
 if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length||a.length<3)return null;
 const n=a.length,d=(p,q)=>(p.x-q.x)**2+(p.y-q.y)**2,den=d(a[0],a[1]);if(!den)return null;
 for(let k=0;k<n;k++)for(const dir of [1,-1]){
   const at=i=>b[(k+dir*i+n)%n],num=d(at(0),at(1));if(!num)continue;
   if(a.every((p,i)=>a.every((q,j)=>d(p,q)*num===d(at(i),at(j))*den)))return {num,den};
 }
 return null;
}
function geTransformCheck(pts,c,N){
 if(!Array.isArray(pts)||!Array.isArray(c.referencePts)||pts.some(p=>!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=N||p.y>=N))return false;
 if(geScaleCentre(c.type))return pts.length===1&&gePolygonMatch(c.targetPts,c.referencePts.map(p=>geScalePoint(p,pts[0],c.scaleNum,c.scaleDen)));
 if(geScaleBuild(c.type))return !!c.centre&&gePolygonMatch(pts,c.referencePts.map(p=>geScalePoint(p,c.centre,c.scaleNum,c.scaleDen)));
 if(geFindCentre(c.type))return pts.length===1&&gePolygonMatch(c.targetPts,c.referencePts.map(p=>geRotatePoint(p,pts[0],c.turns)));
 if(c.type==='reflect-then-translate')return gePolygonMatch(pts,c.referencePts.map(p=>geTranslatePoint(geReflectPoint(p,c.mirrorPts),c.move)));
 if(c.turns&&!c.centre)return false;
 return gePolygonMatch(pts,geTransformPoints(c.referencePts,c.centre,c.turns,c.move));
}
function geMoveText({x,y}){
 const parts=[];
 if(x)parts.push(Math.abs(x)+' '+(Math.abs(x)===1?'square':'squares')+' '+(x>0?'right':'left'));
 if(y)parts.push(Math.abs(y)+' '+(Math.abs(y)===1?'square':'squares')+' '+(y>0?'up':'down'));
 return parts.join(' and ')||'no movement';
}
function geOpenCheck(pts,c,N){
 if(geTransformBuild(c.type))return geTransformCheck(pts,c,N);
 if(geSelectDiagrams(c.type))return geSelectionCheck(pts,c);
 if(geShadeBuild(c.type))return geShadeCheck(pts,c,N);
 if(geSymmetryBuild(c.type))return geSymmetryCheck(pts,c,N);
 if(geCutBuild(c.type))return geCutCheck(pts,c,N);
 if(!Array.isArray(pts)||pts.some(p=>!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=N||p.y>=N)||!G.challengeKit.simplePolygon(pts)||geArea(pts)<=0)return false;
 if(c.type==='build-area-perimeter')return Math.abs(geArea(pts)-c.targetArea)<1e-8&&Math.abs(gePerimeter(pts)-c.targetPerimeter)<1e-8;
 const count=c.type==='build-triangle-property'?3:4;if(pts.length!==count)return false;
 const corners=pts.map((p,i)=>{const a=pts[(i+count-1)%count],b=pts[(i+1)%count],u=[a.x-p.x,a.y-p.y],v=[b.x-p.x,b.y-p.y];return {dot:u[0]*v[0]+u[1]*v[1],cross:u[0]*v[1]-u[1]*v[0],side:v[0]*v[0]+v[1]*v[1]}});
 if(corners.some(q=>q.cross===0))return false;
 if(geGivenBuild(c.type)){
   const same=(a,b)=>a.x===b.x&&a.y===b.y;
   if(!Array.isArray(c.referencePts)||!c.referencePts.slice(1).every((b,i)=>pts.some((p,j)=>{const q=pts[(j+1)%4],a=c.referencePts[i];return same(p,a)&&same(q,b)||same(p,b)&&same(q,a)})))return false;
   const sides=corners.map(q=>q.side);
   if(c.type==='complete-kite')return corners.every(q=>Math.sign(q.cross)===Math.sign(corners[0].cross))&&((sides[0]===sides[1]&&sides[2]===sides[3]&&sides[0]!==sides[2])||(sides[1]===sides[2]&&sides[3]===sides[0]&&sides[1]!==sides[3]));
   return pts[0].x+pts[2].x===pts[1].x+pts[3].x&&pts[0].y+pts[2].y===pts[1].y+pts[3].y&&Math.abs(geArea(pts)-c.targetArea)<1e-8;
 }
 if(c.type==='build-quad-three-acute')return corners.every(q=>Math.sign(q.cross)===Math.sign(corners[0].cross))&&corners.filter(q=>q.dot>0).length===3;
 const sides=new Set(corners.map(q=>q.side));
 return c.property==='right-angled'?corners.some(q=>q.dot===0):c.property==='acute-angled'?corners.every(q=>q.dot>0):c.property==='obtuse-angled'?corners.some(q=>q.dot<0):c.property==='isosceles'?sides.size<=2:c.property==='scalene'?sides.size===3:false;
}
function geOpenFeedback(pts,c,N){
 if(geTransformBuild(c.type)){
   if(geScaleCentre(c.type))return geTransformCheck(pts,c,N)?'Correct — every corresponding corner has the stated scale factor about this centre.':'Extend lines through corresponding corners. Their common intersection must give the stated scale factor.';
   if(geFindCentre(c.type))return geTransformCheck(pts,c,N)?'Correct — every corner rotates to its matching corner about this centre.':c.turns===2?'Find the midpoint between corresponding corners. It must be the same for every pair.':'Find a point that is equally distant from each pair of corresponding corners and gives the stated quarter turn.';
   if(geTransformCheck(pts,c,N))return 'Correct — the whole shape has the requested position and orientation.';
   if(geScaleBuild(c.type))return c.scaleNum<0?'The image lies on the opposite side of the centre. Multiply every distance by the magnitude of the scale factor.':'Check that every corresponding corner lies on the same ray from the cross, at the stated multiple of its original distance.';
   if(c.type==='translate-inverse')return 'Reverse each stated movement to recover the original shape.';
   if(c.type==='rotate-inverse')return 'Reverse the stated turn about the same centre to recover the original.';
   if(c.type==='reflect-then-translate')return 'Reflect each corner in the dashed line first, then move every reflected corner by the stated amount.';
   if(c.type==='translate-draw')return 'Check that every corner has moved the same distance and direction, without turning the shape.';
   if(c.type==='transform-two-step')return 'Apply the rotation about the marked centre first, then move every rotated corner by the stated translation.';
   return 'Check the direction and angle of turn about the marked centre. Each corner must stay the same distance from the centre.';
 }
 if(geSelectDiagrams(c.type)){
   if(geSelectionCheck(pts,c))return 'Correct — all selected options satisfy the question.';
   const ids=pts.map(geSelectionIndex),expected=geSelectionCorrect(c);
   return ids.some(i=>!expected.includes(i))?'Some selected options do not satisfy the question. Check each one.':'Some correct options are still unselected.';
 }
 if(geShadeBuild(c.type)){
   if(geShadeCheck(pts,c,N))return 'Correct — every shaded square has its matching reflection.';
   const missing=geShadeMissing(c,N)||[],keys=new Set(missing.map(geCellKey)),extra=pts.some(p=>!keys.has(geCellKey(p)));
   return extra?'One or more shaded squares have no matching given square. Check their positions.':'Some matching squares are still missing. Check both sides of the mirror line.';
 }
 if(geAllAxes(c.type)){
   if(geSymmetryCheck(pts,c,N))return 'Correct — you found every distinct line of symmetry.';
   const segments=geCutSegments(pts),keys=segments.map(geAxisKey);
   if(pts.length%2)return 'Finish the current line first.';
   if(segments.some(p=>!geSymmetryCheck(p,{...c,type:'symmetry-axis-one'},N)))return 'One or more lines do not reflect the whole shape. Check each line.';
   if(new Set(keys).size!==keys.length)return 'Some lines represent the same axis. Keep only one of each.';
   return 'Each drawn line is valid, but there are still lines of symmetry missing.';
 }
 if(geSymmetryBuild(c.type))return geSymmetryCheck(pts,c,N)?'Correct — the matching parts reflect exactly.':geAxisBuild(c.type)?'Not quite — check that the line goes across the whole shape and both sides match when folded.':'Not quite — check each corner is the same perpendicular distance from the mirror line, and join the corners in order.';
 if(geCutBuild(c.type))return geCutCheck(pts,c,N)?'Correct — your drawing makes the requested parts.':!gePartitionParts(pts,c,N)?(geSequentialCut(c.type)?'Draw '+geCutCount(c.type)/2+' straight cuts. Each must divide a piece from edge to edge; shared endpoints and internal junctions are allowed.':geJunctionCut(c.type)?'One cut must join two boundary pegs. The other must join a boundary peg to an interior peg on that cut.':geCrossCut(c.type)?'Draw two straight cuts crossing inside the shape, using four distinct boundary pegs.':geSharedCut(c.type)?'Draw two straight cuts sharing one boundary peg.':geMultiCut(c.type)?'Draw two separate cuts joining four different boundary pegs. The cuts must not cross.':'Choose two boundary pegs so the line passes through the inside of the shape.'):'Not quite — recheck the shapes or areas of all the pieces.';
 if(!G.challengeKit.simplePolygon(pts)||geArea(pts)<=0)return 'Use distinct pegs in boundary order to make a non-crossing polygon.';
 if(c.type==='build-area-perimeter'){
   const a=Math.abs(geArea(pts)-c.targetArea)<1e-8,p=Math.abs(gePerimeter(pts)-c.targetPerimeter)<1e-8;
   return a&&p?'Correct — both measurements match.':a?'The area matches. Recheck the perimeter.':p?'The perimeter matches. Recheck the area.':'Recheck both area and perimeter.';
 }
 return geOpenCheck(pts,c,N)?'Correct — your drawing satisfies the requested property.':geGivenBuild(c.type)?'Not quite — keep the given sides and recheck the shape and requested property.':'Not quite — recheck the requested side or angle property.';
}
function geEqualRectangle(pts,c,N){if(pts.length!==4||!G.challengeKit.simplePolygon(pts)||pts.some(p=>!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.x>=N||p.y<0||p.y>=Math.min(...c.referencePts.map(q=>q.y))))return false;const v=pts.map((p,i)=>({x:pts[(i+1)%4].x-p.x,y:pts[(i+1)%4].y-p.y}));return v.every((a,i)=>a.x*v[(i+1)%4].x+a.y*v[(i+1)%4].y===0&&(a.x||a.y))&&Math.abs(geArea(pts)-c.targetArea)<1e-8}
function geGenerate(type,settings={},rng=Math.random){
 const cfg=geSettings(settings),N=type==='equal-area-rectangle'?Math.max(9,cfg.gridSize):cfg.gridSize,max=N-1,meta=GE_TEMPLATES.find(t=>t.id===type);
 if(!meta)throw Error('Unknown Geoboard challenge.');
 const r=(a,b)=>a+Math.floor(rng()*(b-a+1)),pick=a=>a[Math.floor(rng()*a.length)];
 const dimensions=[];for(let w=2;w<=max;w++)for(let h=1;h<=max;h++)if(w*h>=4)dimensions.push([w,h]);
 const rectangle=(w,h,triangle=false)=>{const x=r(0,max-w),y=r(0,max-h);return triangle?[{x,y},{x:x+w,y},{x,y:y+h}]:[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}]};
 let pts=[],prompt='',answer='',extra={};
 if(type==='find-length'){
   const length=r(2,max),vertical=rng()<.5,x=r(0,vertical?max:max-length),y=r(0,vertical?max-length:max);
   pts=[{x,y},{x:x+(vertical?0:length),y:y+(vertical?length:0)}];prompt='What is the length of segment AB?';answer=geMetric(geLength(pts))+' units';extra={hiddenMetrics:['length']};
 }else if(type==='find-perimeter'){
   const [w,h]=pick(dimensions);pts=rectangle(w,h); // KS2: all perimeter lengths can be counted on the square grid; no hidden hypotenuse.
   prompt='What is the perimeter of this shape?';answer=geMetric(gePerimeter(pts))+' units';extra={hiddenMetrics:['perimeter']};
 }else if(type==='find-area'){
   const [w,h]=pick(dimensions);pts=rectangle(w,h,rng()<.45);
   prompt='What is the area enclosed by this shape?';answer=geMetric(geArea(pts))+' square units';extra={hiddenMetrics:['area']};
 }else if(type==='perimeter-area'){
   const [w,h]=pick(dimensions);pts=rectangle(w,h);
   prompt='Find both the perimeter and the area of this shape.';answer='Perimeter '+geMetric(gePerimeter(pts))+' units; area '+geMetric(geArea(pts))+' square units';extra={parts:[{label:'Perimeter',answer:gePerimeter(pts),unit:'units'},{label:'Area',answer:geArea(pts),unit:'square units'}],hiddenMetrics:['perimeter','area']};
 }else if(type==='equal-area-rectangle'){
   const referenceKind=pick(['parallelogram','triangle','pentagon']),h=r(2,Math.floor((max-1)/2));
   let referencePts,referenceHeight=h;
   if(referenceKind==='parallelogram'){
     const w=r(3,max-2),s=r(1,Math.min(2,max-w)),x=r(0,max-w-s),y=max-h;
     referencePts=[{x,y},{x:x+w,y},{x:x+w+s,y:y+h},{x:x+s,y:y+h}];
   }else if(referenceKind==='triangle'){
     const w=2*r(2,Math.floor(max/2)),x=r(0,max-w),y=max-h;
     referencePts=[{x,y},{x:x+w,y},{x:x+r(1,w-1),y:y+h}];
   }else{
     // A clipped rectangle forms a genuine pentagon. Choose only cases
     // with an integer-factor rectangle fitting below the reference.
     const candidates=[];
     for(let W=3;W<=max;W++)for(let H=3;H<=Math.floor((max-1)/2);H++){
       const A=W*H-2;if(dimensions.some(([w,h])=>w*h===A&&h<max-H))candidates.push([W,H]);
     }
     const [w,H]=pick(candidates),x=r(0,max-w),y=max-H;referenceHeight=H;
     referencePts=[{x,y},{x:x+w,y},{x:x+w,y:y+H-2},{x:x+w-2,y:y+H},{x,y:y+H}];
   }
   const area=geArea(referencePts),solutions=dimensions.filter(([w,h])=>w*h===area&&h<max-referenceHeight),[w,sh]=pick(solutions);
   prompt='Draw a rectangle below the shaded '+referenceKind+' on the same square grid. Your rectangle must have the same area as the '+referenceKind+'.';answer='For example, a '+w+' × '+sh+' rectangle; area '+area+' square units.';extra={referencePts,referenceKind,targetArea:area,solutionSize:[w,sh],hiddenMetrics:['area','perimeter']};
 }else if(type==='build-area-perimeter'){
   const [w,h]=pick(dimensions.filter(([w,h])=>h>=2)),targetArea=w*h,targetPerimeter=2*(w+h),solutionPts=rectangle(w,h);
   prompt='Draw any non-crossing polygon with area '+targetArea+' square units and perimeter '+targetPerimeter+' units.';answer='For example, a '+w+' by '+h+' rectangle; accept any polygon with both measurements.';extra={targetArea,targetPerimeter,solutionPts,hiddenMetrics:['area','perimeter']};
 }else if(type==='build-triangle-property'){
   const variants=[['right-angled',[[0,0],[4,0],[0,3]]],['acute-angled',[[0,0],[4,0],[2,3]]],['obtuse-angled',[[0,0],[4,0],[1,1]]],['isosceles',[[0,0],[4,0],[2,3]]],['scalene',[[0,0],[4,0],[1,2]]]];
   const [property,coords]=pick(variants),solutionPts=coords.map(([x,y])=>({x,y}));
   prompt='Draw any '+property+' triangle by joining three pegs.';answer='Accept any '+property+' triangle meeting the stated property.';extra={property,solutionPts,hiddenMetrics:['area','perimeter']};
 }else if(type==='complete-kite'){
   const x=r(0,max-4),y=r(0,max-4),turn=r(0,3);
   const rotate=([a,b])=>{for(let i=0;i<turn;i++)[a,b]=[4-b,a];return {x:x+a,y:y+b}};
   const solutionPts=[[0,2],[2,4],[4,2],[2,1]].map(rotate),referencePts=solutionPts.slice(0,3);
   prompt='Complete the two given sides to make a convex kite with two different side lengths. Join all four corners, including the three given pegs.';answer='Accept any convex kite with the two given sides and two pairs of equal adjacent sides of different lengths.';extra={solutionPts,referencePts,hiddenMetrics:['area','perimeter']};
 }else if(type==='complete-area-parallelogram'){
   const w=r(2,max-1),h=r(1,max),x=r(0,max-w-1),y=r(0,max-h),shift=r(0,max-x-w);
   const solutionPts=[{x,y},{x:x+w,y},{x:x+w+shift,y:y+h},{x:x+shift,y:y+h}],referencePts=solutionPts.slice(0,2),targetArea=w*h;
   prompt='Complete the given base to make a parallelogram with area '+targetArea+' square units. Join all four corners, including the two given pegs.';answer='Accept any parallelogram using the given base and with area '+targetArea+' square units.';extra={solutionPts,referencePts,targetArea,hiddenMetrics:['area','perimeter']};
 }else if(type==='build-quad-three-acute'){
   const solutionPts=[[0,0],[4,0],[3,2],[1,3]].map(([x,y])=>({x,y}));
   prompt='Join four pegs to draw a quadrilateral with exactly three acute interior angles.';answer='Accept any non-crossing quadrilateral with exactly three acute interior angles; the example is not unique.';extra={solutionPts,hiddenMetrics:['area','perimeter']};
 }else if(geAxisBuild(type)||geAxisJudge(type)){
   const variants=[
     ['square',[[0,0],[4,0],[4,4],[0,4]],[[2,0],[2,4]]],
     ['rectangle',[[0,1],[4,1],[4,3],[0,3]],[[2,0],[2,4]]],
     ['isosceles triangle',[[0,0],[4,0],[2,4]],[[2,0],[2,4]]],
     ['kite',[[0,3],[2,4],[4,3],[2,0]],[[2,0],[2,4]]],
     ['T-shaped polygon',[[0,3],[1,3],[1,0],[3,0],[3,3],[4,3],[4,4],[0,4]],[[2,0],[2,4]]]
   ];
   const [name,coords,axis]=pick(variants),x=r(0,max-4),y=r(0,max-4),turn=r(0,3);
   const transform=([a,b])=>{for(let i=0;i<turn;i++)[a,b]=[4-b,a];return {x:x+a,y:y+b}};
   const referencePts=coords.map(transform),solutionPts=axis.map(transform);
   // These axis-aligned and quarter-turned templates have no symmetry axes
   // outside the four directions through the centre of their bounding square.
   const candidates=[[[2,0],[2,4]],[[0,2],[4,2]],[[0,0],[4,4]],[[0,4],[4,0]]].map(line=>line.map(transform));
   const valid=candidates.filter(line=>geSymmetryCheck(line,{type:'symmetry-axis-one',referencePts},N));
   if(geAllAxes(type)){
     prompt='Draw all lines of symmetry of the '+name+'. Join two pegs for each line across the whole shape.';
     answer=valid.length+' distinct '+(valid.length===1?'line':'lines')+' of symmetry. Accept any endpoint spans across the entire shape.';
     extra={referencePts,solutionPts:valid.flat(),axisCount:valid.length,hiddenMetrics:['length','area','perimeter']};
   }else if(geAxisJudge(type)){
     const wrong=[...candidates.filter(line=>!valid.includes(line)),[[1,0],[1,4]].map(transform),[[0,1],[4,1]].map(transform)].filter(line=>!geSymmetryCheck(line,{type:'symmetry-axis-one',referencePts},N));
     const correct=rng()<.5,mirrorPts=pick(correct?valid:wrong);
     prompt='Is the dashed line a line of symmetry of this '+name+'? Write Yes or No.';
     answer=correct?'Yes — the shape matches exactly when folded along the line.':'No — the shape does not match exactly when folded along the line.';
     extra={referencePts,mirrorPts,expectedChoice:correct?'Yes':'No',hiddenMetrics:['length','area','perimeter']};
   }else{
     prompt='Draw one line of symmetry across the whole '+name+'. Join two pegs on the line.';
     answer='Accept any line across the shape that reflects its outline exactly onto itself.';
     extra={referencePts,solutionPts,hiddenMetrics:['length','area','perimeter']};
   }
 }else if(geStatementProperty(type)){
   const shapes=type==='property-statements-metric'?geMetricOptionBank().filter(p=>geArea(p)>=3):(
     type==='property-statements-triangle'?[
       [[0,0],[4,0],[2,4]],[[0,0],[4,0],[0,3]],[[0,0],[3,0],[0,3]],[[0,0],[4,0],[1,1]],[[0,0],[3,0],[1,3]]
     ]:[
       [[0,0],[4,0],[4,4],[0,4]],[[0,1],[4,1],[4,3],[0,3]],[[2,0],[4,1],[2,2],[0,1]],[[0,0],[4,0],[3,2],[1,2]],[[0,0],[3,0],[4,2],[1,2]],[[0,0],[4,0],[3,3],[0,2]],[[0,3],[2,4],[4,3],[2,0]]
     ]).map(coords=>coords.map(([x,y])=>({x,y})));
   const turn=r(0,3),flip=rng()<.5,statementPoints=pick(shapes).map(p=>{let {x,y}=p;if(flip)x=4-x;for(let i=0;i<turn;i++)[x,y]=[4-y,x];return {x,y}});
   const bank=geStatementBank(type,statementPoints),shuffle=arr=>{const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=r(0,i);[out[i],out[j]]=[out[j],out[i]]}return out};
   const good=bank.filter(b=>b.valid),bad=bank.filter(b=>!b.valid),n=r(Math.max(2,6-bad.length),Math.min(3,good.length));
   const options=shuffle([...shuffle(good).slice(0,n),...shuffle(bad).slice(0,6-n)]).map(({id,text})=>({id,text}));
   const ids=geSelectionCorrect({type,options,statementPoints}),solutionPts=ids.map(geSelectionPoint);
   prompt=(type==='property-statements-metric'?'Each grid square is 1 unit by 1 unit. ':'')+'Select all true statements about this shape.';
   answer=options.map((o,i)=>String.fromCharCode(65+i)+': '+(ids.includes(i)?'True':'False')+' — '+o.text).join(' ');
   extra={options,statementPoints,solutionPts,hiddenMetrics:['length','area','perimeter','vertices']};
 }else if(geMetricProperty(type)){
   const bank=geMetricOptionBank(),shuffle=arr=>{const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=r(0,i);[out[i],out[j]]=[out[j],out[i]]}return out};
   const targets=[...new Map(bank.map(points=>{const area=geArea(points),perimeter=gePerimeter(points);return [area+','+perimeter,{area,perimeter}]})).values()];
   const candidates=targets.map(metricTarget=>{
     const good=bank.filter(p=>geMetricMatches(type,p,metricTarget)),bad=bank.filter(p=>!geMetricMatches(type,p,metricTarget));
     return {metricTarget,good,bad};
   }).filter(c=>c.good.length>=2&&c.bad.length>=4);
   const {metricTarget,good,bad}=pick(candidates),n=r(2,Math.min(3,good.length));
   // Include distractors matching one metric, especially in two-condition questions.
   const nearBad=bad.filter(p=>geArea(p)===metricTarget.area||gePerimeter(p)===metricTarget.perimeter);
   const distractors=shuffle(nearBad).slice(0,Math.min(2,6-n));
   distractors.push(...shuffle(bad.filter(p=>!distractors.includes(p))).slice(0,6-n-distractors.length));
   const options=shuffle([...shuffle(good).slice(0,n),...distractors]).map(points=>{
     const turn=r(0,3),flip=rng()<.5;
     return {points:points.map(p=>{let {x,y}=p;if(flip)x=4-x;for(let i=0;i<turn;i++)[x,y]=[4-y,x];return {x,y}})};
   });
   const {area,perimeter}=metricTarget,A=area+' square units',P=perimeter+' units';
   const condition=type==='property-metric-area'?'area '+A:type==='property-metric-perimeter'?'perimeter '+P:type==='property-metric-both'?'area '+A+' and perimeter '+P:type==='property-metric-area-not-perimeter'?'area '+A+' but a perimeter different from '+P:'perimeter '+P+' but an area different from '+A;
   prompt='Each grid square is 1 unit by 1 unit. Select all shapes with '+condition+'.';
   const ids=geSelectionCorrect({type,options,metricTarget}),solutionPts=ids.map(geSelectionPoint);
   answer='Correct selections: '+ids.map(i=>String.fromCharCode(65+i)).join(', ')+'. A = area in square units; P = perimeter in units. '+options.map((o,i)=>String.fromCharCode(65+i)+': '+geOptionCaption(type,o.points)).join('; ')+'.';
   extra={options,metricTarget,solutionPts,hiddenMetrics:['length','area','perimeter','vertices']};
 }else if(geSelectDiagrams(type)){
   const shapes=[
     [[0,0],[4,0],[4,4],[0,4]], // square
     [[0,1],[4,1],[4,3],[0,3]], // rectangle
     [[2,0],[4,2],[2,4],[0,2]], // rotated square
     [[2,0],[4,2],[2,4],[0,2]].map(([x,y])=>[x,1+y/2]), // rhombus, with integer corners
     [[0,0],[4,0],[2,4]], // isosceles triangle
     [[0,3],[2,4],[4,3],[2,0]], // kite
     [[0,3],[1,3],[1,0],[3,0],[3,3],[4,3],[4,4],[0,4]], // T
     [[0,0],[4,0],[3,2],[1,2]], // isosceles trapezium
     [[0,0],[4,0],[3,3]], // scalene triangle
     [[0,0],[3,0],[4,2],[1,2]], // parallelogram
     [[0,0],[4,0],[4,2],[1,2],[1,4],[0,4]], // unequal L
     [[0,0],[4,0],[3,2],[0,2]], // non-isosceles trapezium
     [[0,0],[3,0],[4,1],[3,4],[0,3]] // irregular pentagon
   ];
   if(geSelectProperty(type))shapes.push(
      [[0,0],[4,0],[0,3]], // right triangle
      [[0,0],[3,0],[0,3]], // right isosceles triangle
      [[0,0],[4,0],[4,3],[2,3]], // right trapezium
      [[0,0],[3,0],[4,3],[1,3]], // slanted parallelogram
      [[0,0],[4,0],[3,3],[0,2]], // irregular quadrilateral
      [[0,0],[2,1],[4,0],[2,3]] // concave kite
    );
    if(geTriangleProperty(type))shapes.push(
      [[0,0],[3,0],[1,3]],[[0,0],[4,0],[3,4]],[[0,0],[2,0],[0,4]],
      [[0,0],[4,0],[1,1]],[[0,0],[3,0],[4,2]],[[0,0],[4,0],[3,1]]
    );
    if(type==='property-triangle-isosceles'||type==='property-triangle-scalene')shapes.push(
      [[0,0],[2,0],[1,3]],[[0,0],[4,0],[2,2]],[[0,0],[3,0],[0,2]]
    );
    if(type.startsWith('property-polygon-'))shapes.push(
      [[0,0],[4,0],[4,2],[2,4],[0,2]],
      [[0,0],[4,0],[4,4],[2,2],[0,4]],
      [[1,0],[3,0],[4,2],[3,4],[1,4],[0,2]],
      [[0,0],[3,0],[4,1],[4,3],[2,4],[0,3]],
      [[0,0],[4,0],[4,4],[3,4],[3,1],[0,1]]
    );
    if(geCounterexampleProperty(type))shapes.push(
      [[0,0],[3,0],[4,1],[1,1]],[[0,0],[4,0],[3,1],[1,1]],
      [[2,0],[4,1],[2,4],[0,1]],[[1,0],[3,2],[1,4],[0,2]],
      [[0,0],[4,0],[4,1],[0,1]],[[1,0],[3,0],[4,3],[0,3]]
    );
    const shuffle=arr=>{const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=r(0,i);[out[i],out[j]]=[out[j],out[i]]}return out};
   const pool=shapes.filter(coords=>geTriangleProperty(type)?coords.length===3:(geDiagonalProperty(type)||geCounterexampleProperty(type))?coords.length===4&&[1,-1].some(sign=>coords.every((p,i)=>{const q=coords[(i+1)%4],r=coords[(i+2)%4];return sign*((q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0]))>0})):true).map((coords,id)=>{
     const turn=r(0,3),flip=rng()<.5;
     const transform=([x,y])=>{if(flip)x=4-x;for(let i=0;i<turn;i++)[x,y]=[4-y,x];return {x,y}};
     return {id,points:coords.map(transform),lines:[[[2,0],[2,4]],[[0,2],[4,2]],[[0,0],[4,4]],[[0,4],[4,0]],[[1,0],[1,4]],[[0,1],[4,1]]].map(line=>line.map(transform))};
   });
   let good=[],bad=[];
   if(type==='symmetry-axis-select'){
     for(const {id,points,lines} of pool){
       const valid=lines.filter(line=>gePolygonMatch(points,points.map(p=>geReflectPoint(p,line)))),invalid=lines.filter(line=>!valid.includes(line));
       if(valid.length)good.push({id,points,axis:pick(valid)});
       if(invalid.length)bad.push({id,points,axis:pick(invalid)});
     }
   }else for(const {id,points} of pool){
     const count=geSelectProperty(type)?0:gePolygonAxes(points).length,valid=geSelectProperty(type)?gePropertyMatches(type,geShapeProperties(points)):type==='symmetry-identify-one'?count===1:type==='symmetry-identify-none'?count===0:count>0;
     (valid?good:bad).push({id,points});
   }
   const n=r(2,3),chosen=shuffle(good).slice(0,n),remaining=bad.filter(o=>!chosen.some(q=>q.id===o.id));
   const options=shuffle([...chosen,...shuffle(remaining).slice(0,6-n)]).map(({id,...o})=>o);
   const ids=geSelectionCorrect({type,options}),solutionPts=ids.map(geSelectionPoint);
   prompt=geSelectProperty(type)?GE_PROPERTY_PROMPTS[type]:type==='symmetry-axis-select'?'Select all diagrams where the dashed line is a line of symmetry.':type==='symmetry-identify-one'?'Select all shapes with exactly one line of symmetry.':type==='symmetry-identify-none'?'Select all shapes with no lines of symmetry.':'Select all shapes with at least one line of symmetry.';
   answer='Correct selections: '+ids.map(i=>String.fromCharCode(65+i)).join(', ')+'.';
    if(geSelectProperty(type))answer+=' '+options.map((o,i)=>String.fromCharCode(65+i)+': '+gePropertyCaption(type,geShapeProperties(o.points))).join('; ')+'.';
   extra={options,solutionPts,hiddenMetrics:['length','area','perimeter','vertices']};
 }else if(geShadeBuild(type)){
   const orientation=type==='symmetry-shade-partial'?pick(['vertical','horizontal','diagonal']):type.split('-').pop();
   const side=max,mid=side/2,flip=rng()<.5;
   const mirrorPts=orientation==='vertical'?[{x:mid,y:0},{x:mid,y:side}]:orientation==='horizontal'?[{x:0,y:mid},{x:side,y:mid}]:flip?[{x:side,y:0},{x:0,y:side}]:[{x:0,y:0},{x:side,y:side}];
   // Pick distinct reflection pairs. All board sizes contain an even number
   // of cells; both diagonal slopes reflect the entire square cell lattice.
   const pairs=[],onAxis=[];
   for(let y=0;y<side;y++)for(let x=0;x<side;x++){
     const p={x,y},q=geReflectCell(p,mirrorPts),key=geCellKey(p),other=geCellKey(q);
     if(key===other)onAxis.push(p);else if(key<other)pairs.push([p,q]);
   }
   const count=r(3,Math.min(8,pairs.length)),chosen=[];
   for(let i=0;i<count;i++)chosen.push(pairs.splice(r(0,pairs.length-1),1)[0]);
   const referenceCells=[],sideOf=p=>orientation==='vertical'?p.x<mid:orientation==='horizontal'?p.y<mid:flip?p.x+p.y<side-1:p.x<p.y;
   chosen.forEach(pair=>{
     const [a,b]=sideOf(pair[0])?pair:[pair[1],pair[0]],i=referenceCells.length;
     if(type==='symmetry-shade-partial'){
       if(i===0)referenceCells.push(a);else if(i===1)referenceCells.push(b);else if(i===2)referenceCells.push(a,b);else referenceCells.push(rng()<.5?a:b);
     }else referenceCells.push(flip?b:a);
   });
   if(onAxis.length&&rng()<.5)referenceCells.push(pick(onAxis));
   const solutionPts=geShadeMissing({referenceCells,mirrorPts},N);
   prompt=type==='symmetry-shade-partial'?'Shade the missing squares to make the whole pattern symmetric about the dashed line. Some squares are already shaded on both sides.':'Shade the missing squares so the pattern is symmetric about the dashed mirror line.';
   answer='Shade the '+solutionPts.length+' missing reflected '+(solutionPts.length===1?'square':'squares')+'. Do not add any other squares.';
   extra={referenceCells,mirrorPts,solutionPts,hiddenMetrics:['length','area','perimeter','vertices']};
 }else if(geAdvancedScale(type)){
   const hiddenMetrics=['length','area','perimeter','vertices'],factorText=(a,b)=>b===1?String(a):a+'/'+b;
   const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=r(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
   if(geScaleBuild(type)){
     const negative=type==='enlarge-negative',scaleNum=negative?-r(1,2):rng()<.5?3:2,scaleDen=negative?1:scaleNum===3?2:3;
     const limit=negative?Math.floor(max/(scaleDen+Math.abs(scaleNum))):Math.floor(max/Math.max(scaleDen,scaleNum));
     const templates=[[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1],[0,1]]];
     if(limit>=2)templates.push([[0,0],[2,0],[0,1]],[[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]]);
     const template=pick(templates),w=Math.max(...template.map(p=>p[0])),h=Math.max(...template.map(p=>p[1])),k=r(1,Math.floor(limit/Math.max(w,h))),ox=r(0,limit-k*w),oy=r(0,limit-k*h),turn=r(0,3);
     const origin={x:0,y:0},base=template.map(([x,y])=>geRotatePoint({x:x*k+ox,y:y*k+oy},origin,turn));
     const a=base.map(p=>({x:p.x*scaleDen,y:p.y*scaleDen})),b=base.map(p=>({x:p.x*scaleNum,y:p.y*scaleNum})),all=[...a,...b,origin];
     const loX=Math.min(...all.map(p=>p.x)),hiX=Math.max(...all.map(p=>p.x)),loY=Math.min(...all.map(p=>p.y)),hiY=Math.max(...all.map(p=>p.y));
     const centre={x:r(0,max-hiX+loX)-loX,y:r(0,max-hiY+loY)-loY},map=p=>geTranslatePoint(p,centre),referencePts=a.map(map),solutionPts=b.map(map),f=factorText(scaleNum,scaleDen);
     prompt='Enlarge the grey shape by scale factor '+f+' about the marked cross. Draw the new outline.';
     answer=negative?'The image is on the opposite side of the centre, with distances multiplied by '+Math.abs(scaleNum)+'.':'Multiply each distance from the centre by '+f+'. Corresponding angles stay equal.';
     extra={referencePts,solutionPts,centre,scaleNum,scaleDen,hiddenMetrics};
   }else if(geScaleCentre(type)){
     const base=geGenerate(pick(['enlarge-draw','reduce-draw','enlarge-fractional','enlarge-negative']),cfg,rng).challenge;
     const {referencePts,solutionPts,centre,scaleNum,scaleDen}=base;
     prompt='The grey shape was enlarged by scale factor '+factorText(scaleNum,scaleDen)+' to make the outlined shape. Mark the centre of enlargement on the grid.';
     answer='Extend the lines joining corresponding corners to find the centre. The stated scale factor holds for every corner.';
     extra={referencePts,targetPts:solutionPts,solutionPts:[centre],scaleNum,scaleDen,hiddenMetrics};
   }else{
     const base=geGenerate(type==='similarity-original-perimeter'?'similarity-perimeter':'similarity-area',cfg,rng).challenge;
     const {referencePts,targetPts,scaleNum,scaleDen}=base,f=factorText(scaleNum,scaleDen),a=geArea(referencePts),b=geArea(targetPts);
     let expectedChoice,choices;
     if(type==='similarity-factor-from-area'){
       expectedChoice=f;
       choices=shuffle([f,factorText(scaleDen,scaleNum),factorText(scaleNum*scaleNum,scaleDen*scaleDen),'1']);
       prompt='The grey shape has area '+geMetric(a)+' square units. The outlined similar shape has area '+geMetric(b)+' square units. Find the linear scale factor from grey to outline.';
       answer=f+'. The area ratio is '+factorText(scaleNum*scaleNum,scaleDen*scaleDen)+'; take its positive square root.';
     }else{
       const area=type==='similarity-original-area',source=area?a:gePerimeter(referencePts),image=area?b:gePerimeter(targetPts),unit=area?'square units':'units',fmt=n=>geMetric(n)+' '+unit,k=scaleNum/scaleDen;
       const wrong=[image,image*k,image/k,image*k*k,image/(k*k),source+1,source+2,source+3].filter(n=>n>0&&Math.abs(n-source)>1e-8).map(fmt).filter(v=>v!==fmt(source));
       expectedChoice=fmt(source);choices=shuffle([expectedChoice,...[...new Set(wrong)].slice(0,3)]);
       prompt='The outlined '+(area?'area':'perimeter')+' is '+fmt(image)+'. The scale factor from the grey shape to the outline is '+f+'. Find the original grey '+(area?'area':'perimeter')+'.';
       answer=expectedChoice+'. Divide the image '+(area?'area by the square of the scale factor.':'perimeter by the scale factor.');
     }
     extra={referencePts,targetPts,scaleNum,scaleDen,expectedChoice,choices,hiddenMetrics};
   }
 }else if(geScaleTask(type)){
   const hiddenMetrics=['length','area','perimeter','vertices'];
   const factorText=(a,b)=>b===1?String(a):a===b?'1':a+'/'+b;
   const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=r(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
   if(geScaleBuild(type)){
     const factor=r(2,Math.min(3,Math.floor(max/2))),k=r(1,Math.floor(max/(2*factor))),turn=r(0,3);
     const template=pick([[[0,0],[2,0],[0,1]],[[0,0],[2,0],[2,1],[0,1]],[[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]],[[0,0],[2,0],[1,1],[0,1]]]);
     // The centre is a grid peg; vary whether it is a corner or outside.
     const offsetX=r(0,Math.floor(max/(factor*k))-2),offsetY=r(0,Math.floor(max/(factor*k))-2);
     let small=template.map(([x,y])=>geRotatePoint({x:(x+offsetX)*k,y:(y+offsetY)*k},{x:0,y:0},turn)),large=small.map(p=>({x:p.x*factor,y:p.y*factor}));
     const extent=[...small,...large,{x:0,y:0}],loX=Math.min(...extent.map(p=>p.x)),hiX=Math.max(...extent.map(p=>p.x)),loY=Math.min(...extent.map(p=>p.y)),hiY=Math.max(...extent.map(p=>p.y));
     const centre={x:r(0,max-hiX+loX)-loX,y:r(0,max-hiY+loY)-loY},map=p=>geTranslatePoint(p,centre);
     small=small.map(map);large=large.map(map);
     const reduce=type==='reduce-draw',scaleNum=reduce?1:factor,scaleDen=reduce?factor:1;
     const referencePts=reduce?large:small,solutionPts=reduce?small:large;
     prompt=(reduce?'Reduce':'Enlarge')+' the grey shape by scale factor '+factorText(scaleNum,scaleDen)+' about the marked cross. Draw the new outline.';
     answer='Multiply every distance from the centre by '+factorText(scaleNum,scaleDen)+'. The corresponding angles stay equal.';
     extra={referencePts,solutionPts,centre,scaleNum,scaleDen,hiddenMetrics};
   }else{
     const factor=r(2,Math.min(3,Math.floor(max/2))),k=r(1,Math.floor(max/(2*factor))),reverse=rng()<.5,turn=r(0,3),classify=type==='similarity-classify';
     const relation=classify?pick(['Congruent','Similar but not congruent','Neither']):'Similar but not congruent';
     // Rectangles supply exact integer lengths, perimeter and area without
     // requiring Pythagoras. Classification also includes triangle pairs.
     const triangle=classify&&rng()<.5,rect=(w,h)=>triangle?[{x:0,y:0},{x:w,y:0},{x:0,y:h}]:[{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}];
     let small=rect(2*k,k),large=relation==='Congruent'?rect(2*k,k):relation==='Neither'?rect(2*k,2*k):rect(2*k*factor,k*factor);
     // Place the pair in separate strips; preserve the common grid scale.
     let a=reverse?large:small,b=reverse?small:large;
     const h=p=>Math.max(...p.map(q=>q.y)),w=p=>Math.max(...p.map(q=>q.x));
     b=b.map(p=>({x:p.x,y:p.y+h(a)+(h(a)+h(b)<max?1:0)}));
     const extent=[...a,...b],width=w(extent),height=h(extent),x=r(0,max-width),y=r(0,max-height),map=p=>{const q=geRotatePoint({x:p.x+x,y:p.y+y},{x:max/2,y:max/2},turn);return q};
     // For congruence recognition, reflect one diagram horizontally.
     if(classify&&rng()<.5){const right=w(b);b=b.map(p=>({x:right-p.x,y:p.y}))}
     const referencePts=a.map(map),targetPts=b.map(map),ratio=geSimilarityRatio(referencePts,targetPts),scaleNum=reverse?1:factor,scaleDen=reverse?factor:1;
     let expectedChoice,choices;
     if(classify){
       expectedChoice=!ratio?'Neither':ratio.num===ratio.den?'Congruent':'Similar but not congruent';
       choices=shuffle(['Congruent','Similar but not congruent','Neither']);
       prompt='Compare the grey and outlined shapes. Choose the most precise description: congruent, similar but not congruent, or neither.';
       answer=expectedChoice+'. '+(expectedChoice==='Congruent'?'Corresponding lengths and angles are equal.':expectedChoice==='Neither'?'The corresponding sides are not in the same ratio.':'Corresponding lengths have one common scale factor and angles are equal.');
     }else if(type==='similarity-scale-factor'){
       expectedChoice=factorText(scaleNum,scaleDen);choices=shuffle([expectedChoice,factorText(scaleDen,scaleNum),'1',factorText(reverse?1:factor+1,reverse?factor+1:1)]);
       prompt='What scale factor changes the grey shape into the outlined shape?';
       answer=expectedChoice+'. Divide an image length by the corresponding original length.';
     }else{
       const aw=w(a),ah=h(a),bw=reverse?2*k:2*k*factor,bh=reverse?k:k*factor,source=type==='similarity-missing-length'?ah:type==='similarity-perimeter'?2*(aw+ah):aw*ah,target=type==='similarity-missing-length'?bh:type==='similarity-perimeter'?2*(bw+bh):bw*bh;
       const units=type==='similarity-area'?'square units':'units',fmt=n=>geMetric(n)+' '+units;
       const wrong=[source,source*scaleNum/scaleDen,source*scaleDen/scaleNum,source*(scaleNum/scaleDen)**2, target+1,target+2,target+3].filter(n=>n>0&&Number.isInteger(n)&&n!==target);
       expectedChoice=fmt(target);choices=shuffle([expectedChoice,...[...new Set(wrong)].slice(0,3).map(fmt)]);
       const f=factorText(scaleNum,scaleDen);
       prompt=type==='similarity-missing-length'?'The shorter side of the grey rectangle is '+source+' units. The outlined rectangle is similar, with scale factor '+f+'. Find its shorter side.':type==='similarity-perimeter'?'The grey rectangle has perimeter '+source+' units. The outlined rectangle is similar, with scale factor '+f+'. Find its perimeter.':'The grey rectangle has area '+source+' square units. The outlined rectangle is similar, with scale factor '+f+'. Find its area.';
       answer=expectedChoice+'. '+(type==='similarity-area'?'Multiply the original area by the square of the scale factor.':'Multiply the original measurement by the scale factor.');
     }
     extra={referencePts,targetPts,choices,expectedChoice,hiddenMetrics,...(!classify?{scaleNum,scaleDen}:{})};
   }
 }else if(geInverseTransform(type)){
   const hiddenMetrics=['length','area','perimeter','vertices'],turnText=t=>t===2||t===-2?'180°':t===1?'90° anticlockwise':'90° clockwise';
   const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=r(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
   if(type==='transform-identify'){
     // A scalene triangle has no nontrivial self-isometries. Consequently
     // the mapping of its three vertices, and hence the isometry, is unique.
     const kind=pick(['Translation','Rotation','Reflection']),k=r(1,Math.floor(max/4)),turn=r(0,3);
     const a=[{x:0,y:0},{x:2*k,y:0},{x:0,y:k}],m={x:2*k,y:2*k};
     const b=kind==='Translation'?a.map(p=>geTranslatePoint(p,m)):kind==='Rotation'?a.map(p=>geRotatePoint(p,m,2)):a.map(p=>({x:4*k-p.x,y:p.y}));
     const x=r(0,max-4*k),y=r(0,max-4*k),map=p=>{const q=geRotatePoint(p,{x:2*k,y:2*k},turn);return {x:q.x+x,y:q.y+y}};
     const referencePts=a.map(map),targetPts=b.map(map);
     prompt='Which single transformation maps the grey shape onto the outlined shape?';
     answer=kind+'. The shapes have the same size and shape.';
     extra={referencePts,targetPts,choices:shuffle(['Translation','Rotation','Reflection']),expectedChoice:kind,hiddenMetrics};
   }else if(type==='reflect-then-translate'){
     const base=geGenerate(pick(['reflect-vertical','reflect-horizontal','reflect-diagonal']),cfg,rng).challenge,referencePts=base.referencePts,mirrorPts=base.mirrorPts,mid=base.solutionPts;
     const candidates=[];
     for(let x=-max;x<=max;x++)for(let y=-max;y<=max;y++){
       if(!x&&!y)continue;
       const move={x,y},end=mid.map(p=>geTranslatePoint(p,move));
       if(end.every(p=>p.x>=0&&p.y>=0&&p.x<=max&&p.y<=max)&&!gePolygonMatch(end,referencePts))candidates.push(move);
     }
     const move=pick(candidates),solutionPts=mid.map(p=>geTranslatePoint(p,move));
     prompt='Reflect the grey shape across the dashed mirror line, then translate it '+geMoveText(move)+'. Draw the final outline only.';
     answer='Reflect first, then move '+geMoveText(move)+'.';
     extra={referencePts,mirrorPts,move,solutionPts,hiddenMetrics};
   }else{
     const baseType=type==='translate-inverse'?'translate-draw':type==='rotate-centre-half'?'rotate-half':type==='rotate-describe'||type==='rotate-inverse'?pick(['rotate-quarter','rotate-half']):'rotate-quarter';
     const base=geGenerate(baseType,cfg,rng).challenge;
     if(type==='translate-inverse'||type==='rotate-inverse'){
       const move={x:-base.move.x,y:-base.move.y},turns=base.turns===2?2:-base.turns;
       prompt=type==='translate-inverse'?'The grey shape is the result of translating an original shape '+geMoveText(base.move)+'. Draw the original shape.':'The grey shape is the result of rotating an original shape '+turnText(base.turns)+' about the cross. Draw the original shape.';
       answer=type==='translate-inverse'?'Reverse the translation: '+geMoveText(move)+'.':'Reverse the turn: '+turnText(turns)+' about the same centre.';
       extra={referencePts:base.solutionPts,solutionPts:base.referencePts,centre:base.centre,turns,move,hiddenMetrics};
     }else if(geFindCentre(type)){
       prompt='The grey shape was rotated '+turnText(base.turns)+' to the outlined shape. Mark the centre of rotation on the grid.';
       answer='The marked centre maps every original corner to its corresponding image corner.';
       extra={referencePts:base.referencePts,targetPts:base.solutionPts,turns:base.turns,solutionPts:[base.centre],hiddenMetrics};
     }else{
       const expectedChoice=turnText(base.turns);
       prompt='Describe the rotation from the grey shape to the outlined shape about the marked cross.';
       answer=expectedChoice+' about the marked cross.';
       extra={referencePts:base.referencePts,targetPts:base.solutionPts,centre:base.centre,turns:base.turns,choices:shuffle(['90° clockwise','90° anticlockwise','180°']),expectedChoice,hiddenMetrics};
     }
   }
 }else if(geTransform(type)){
   const rotate=type==='rotate-quarter'||type==='rotate-half'||type==='transform-two-step';
   const templates=[[[0,0],[2,0],[0,1]],[[0,0],[2,0],[1,1],[0,1]],[[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]],[[0,0],[1,0],[2,2],[0,1]]];
   const scale=r(1,Math.max(1,Math.floor(max/4))),orient=r(0,3);
   let ref=pick(templates).map(([x,y])=>({x:x*scale,y:y*scale}));
   ref=ref.map(p=>geRotatePoint(p,{x:0,y:0},orient));
   const minX=Math.min(...ref.map(p=>p.x)),minY=Math.min(...ref.map(p=>p.y));
   ref=ref.map(p=>({x:p.x-minX,y:p.y-minY}));
   const box=p=>({l:Math.min(...p.map(q=>q.x)),r:Math.max(...p.map(q=>q.x)),b:Math.min(...p.map(q=>q.y)),t:Math.max(...p.map(q=>q.y))});
   const fit=p=>{const a=box(p);return a.r-a.l<=max&&a.t-a.b<=max};
   const apart=(a,b)=>{a=box(a);b=box(b);return a.r<=b.l||b.r<=a.l||a.t<=b.b||b.t<=a.b};
   let centre=null,turns=0,move={x:0,y:0};
   if(rotate){
     centre={x:0,y:0};turns=type==='rotate-half'?2:rng()<.5?1:-1;
     // Put the source in one quadrant, with a centre at a vertex, on an
     // edge, or outside the polygon; rotate this arrangement as a whole.
     const offset=r(0,Math.min(scale,Math.max(0,2*scale-box(ref).r))),shift=r(0,Math.min(scale,Math.max(0,2*scale-box(ref).t)));
     ref=ref.map(p=>geRotatePoint({x:p.x+offset,y:p.y+shift},centre,orient));
   }
   const middle=geTransformPoints(ref,centre,turns,{x:0,y:0});
   if(!rotate||type==='transform-two-step'){
     const candidates=[];
     for(let x=-max;x<=max;x++)for(let y=-max;y<=max;y++){
       if(!x&&!y)continue;
       const end=middle.map(p=>geTranslatePoint(p,{x,y}));
       if(!fit([...ref,...middle,...end,...(centre?[centre]:[])])||!apart(ref,end))continue;
       if(type==='transform-two-step'&&gePolygonMatch(ref,end))continue;
       candidates.push({x,y});
     }
     if(!candidates.length)throw Error('No feasible transformation.');
     move=pick(candidates);
   }
   const final=middle.map(p=>geTranslatePoint(p,move)),extent=box([...ref,...middle,...final,...(centre?[centre]:[])]),offset={x:r(0,max-(extent.r-extent.l))-extent.l,y:r(0,max-(extent.t-extent.b))-extent.b};
   const referencePts=ref.map(p=>geTranslatePoint(p,offset)),solutionPts=final.map(p=>geTranslatePoint(p,offset));
   if(centre)centre=geTranslatePoint(centre,offset);
   const turnText=turns===2?'180°':turns===1?'90° anticlockwise':'90° clockwise';
   if(geTransformDescribe(type)){
     const expectedChoice=geMoveText(move),alternatives=[{x:-move.x,y:-move.y},{x:-move.x,y:move.y},{x:move.x,y:-move.y},{x:move.y,y:move.x},{x:move.x+(move.x>=0?1:-1),y:move.y},{x:move.x,y:move.y+(move.y>=0?1:-1)}].map(geMoveText).filter(v=>v!==expectedChoice);
     const choices=[expectedChoice,...new Set(alternatives)].slice(0,4);
     for(let i=choices.length-1;i>0;i--){const j=r(0,i);[choices[i],choices[j]]=[choices[j],choices[i]]}
     prompt='The grey shape has been translated to the outlined shape. Describe the translation.';
     answer=expectedChoice+'. Every corner moves by the same amount.';
     extra={referencePts,targetPts:solutionPts,move,choices,expectedChoice,hiddenMetrics:['length','area','perimeter','vertices']};
   }else{
     prompt=type==='translate-draw'?'Translate the grey shape '+geMoveText(move)+'. Draw the new outline.':type==='transform-two-step'?'Rotate the grey shape '+turnText+' about the marked cross, then translate it '+geMoveText(move)+'. Draw the final outline only.':'Rotate the grey shape '+turnText+' about the marked cross. Draw the new outline.';
     answer=type==='translate-draw'?'The same shape moved '+geMoveText(move)+'.':type==='transform-two-step'?turnText+' about the cross, followed by '+geMoveText(move)+'.':turnText+' about the marked cross.';
     extra={referencePts,solutionPts,centre,turns,move,hiddenMetrics:['length','area','perimeter','vertices']};
   }
 }else if(geReflectionBuild(type)){
   let referencePts,mirrorPts;
   if(type==='reflect-diagonal'){
     const offset=r(0,max-4),flip=rng()<.5;
     const coords=pick([[[0,1],[0,3],[1,3]],[[0,2],[0,4],[2,4],[1,2]],[[0,2],[0,4],[2,4],[1,3],[2,3]]]);
     const transform=([a,b])=>({x:flip?max-offset-a:offset+a,y:offset+b});
     referencePts=coords.map(transform);mirrorPts=flip?[{x:max,y:0},{x:0,y:max}]:[{x:0,y:0},{x:max,y:max}];
   }else{
     const x=r(0,max-4),y=r(0,max-4),flip=rng()<.5,horizontal=type==='reflect-horizontal'||(type==='symmetry-complete-half'&&rng()<.5);
     const coords=type==='symmetry-complete-half'?pick([[[2,0],[0,0],[0,1],[1,1],[1,3],[2,3]],[[2,0],[0,2],[1,4],[2,4]],[[2,1],[0,1],[0,3],[2,3]]]):pick([[[0,0],[1,0],[0,3]],[[0,0],[1,0],[1,2],[0,4]],[[0,1],[1,0],[1,3],[0,4]]]);
     const transform=([a,b])=>{if(flip)a=4-a;return horizontal?{x:y+b,y:x+a}:{x:x+a,y:y+b}};
     referencePts=coords.map(transform);mirrorPts=horizontal?[{x:0,y:x+2},{x:max,y:x+2}]:[{x:x+2,y:0},{x:x+2,y:max}];
   }
   const solutionPts=referencePts.map(p=>geReflectPoint(p,mirrorPts));
   prompt=type==='symmetry-complete-half'?'Complete the symmetric shape by drawing the missing half on the other side of the dashed mirror line. Join its corners, including those on the mirror line.':'Reflect the shaded shape across the dashed mirror line. Join the corners of the reflected shape in order.';
   answer='The missing or reflected polygon must match the given shape exactly across the mirror line.';
   extra={referencePts,mirrorPts,solutionPts,hiddenMetrics:['length','area','perimeter']};
 }else if(geCutBuild(type)){
   let referencePts,solutionPts;
   if(geFourCut(type)){
     const three=type==='cut-four-three-squares',tri=type==='cut-four-two-triangles',k=three?3:tri?2:4,u=r(1,Math.floor(max/k)),w=k*u,turn=r(0,3),flip=rng()<.5,X=r(0,max-w),Y=r(0,max-w);
     const map=([a,b])=>{if(flip)a=w-a;for(let i=0;i<turn;i++)[a,b]=[w-b,a];return {x:X+a,y:Y+b}};
     referencePts=[[0,0],[w,0],[w,w],[0,w]].map(map);
     const cuts=tri?[[u,0],[u,w],[0,u],[u,u],[u,u],[w,u],[0,0],[u,u]]:three?[[u,0],[u,w],[0,u],[u,u],[0,2*u],[u,2*u],[2*u,0],[2*u,w]]:[[u,0],[u,w],...[1,2,3].flatMap(i=>[[0,i*u],[u,i*u]])];
     solutionPts=cuts.map(map);
     const target=tri?'two triangles and three rectangles (squares count as rectangles)':three?'exactly three squares and two rectangles that are not squares':'exactly four squares and one rectangle that is not a square';
     prompt='Draw exactly four straight cuts to divide the square into '+target+'. Cuts may share endpoints or meet at internal pegs but must not cross inside a piece.';
     answer='Accept any four valid cuts making '+target+'.';
   }else if(geThreeCut(type)){
     const unit=r(1,Math.floor(max/(type==='cut-three-square-quarters'?2:4)));
     if(type==='cut-three-triangle-quarters'){
       const w=4*unit,h=r(2,max),x=r(0,max-w),y=r(0,max-h),a={x,y},b={x:x+w,y},c={x:x+r(0,w),y:y+h};
       referencePts=[a,b,c];
       solutionPts=[1,2,3].flatMap(i=>[c,{x:x+i*unit,y}]);
     }else if(type==='cut-three-square-quarters'){
       const w=2*unit;
       referencePts=rectangle(w,w);
       const a=referencePts[0],m={x:a.x+unit,y:a.y+unit};
       solutionPts=[{x:m.x,y:a.y},{x:m.x,y:a.y+w},{x:a.x,y:m.y},m,m,{x:a.x+w,y:m.y}];
     }else{
       const vertical=rng()<.5;
       referencePts=rectangle(vertical?unit:4*unit,vertical?4*unit:unit);
       const a=referencePts[0];
       solutionPts=[1,2,3].flatMap(i=>vertical?[{x:a.x,y:a.y+i*unit},{x:a.x+unit,y:a.y+i*unit}]:[{x:a.x+i*unit,y:a.y},{x:a.x+i*unit,y:a.y+unit}]);
     }
     const shape=type==='cut-three-triangle-quarters'?'triangle':type==='cut-three-square-quarters'?'square':'rectangle',target=type==='cut-three-triangle-quarters'?'four triangles of equal area':'four squares of equal area';
     prompt='Draw exactly three straight cuts to divide the '+shape+' into '+target+'. Cuts may meet at a shared peg but must not cross inside a piece.';
     answer='Accept any three valid cuts making '+target+'. Each part has area '+geArea(referencePts)/4+' square units.';
   }else if(geJunctionCut(type)){
     const u=r(1,Math.floor(max/(type==='cut-junction-thirds'?3:2))),w=(type==='cut-junction-thirds'?3:2)*u,h=type==='cut-junction-thirds'?2*r(1,Math.floor(max/2)):w,turn=r(0,3),flip=rng()<.5;
     const rotated=turn%2!==0,X=r(0,max-(rotated?h:w)),Y=r(0,max-(rotated?w:h));
     const map=([a,b])=>{if(flip)a=w-a;return turn===0?{x:X+a,y:Y+b}:turn===1?{x:X+h-b,y:Y+a}:turn===2?{x:X+w-a,y:Y+h-b}:{x:X+b,y:Y+w-a}};
     referencePts=[[0,0],[w,0],[w,h],[0,h]].map(map);
     solutionPts=[[u,0],[u,h],[u,h/2],type==='cut-junction-mixed'?[w,0]:[w,h/2]].map(map);
     const target=type==='cut-junction-thirds'?'three parts of equal area':type==='cut-junction-squares'?'exactly two squares and one rectangle that is not a square':'one triangle and two quadrilaterals';
     prompt='Draw two straight cuts to divide the '+(type==='cut-junction-squares'?'square':'rectangle')+' into '+target+'. One cut must end at an interior peg on the other cut, forming a T-junction.';
     answer='Accept any two cuts forming an internal junction and producing '+target+'.';
   }else if(geCrossCut(type)){
     const w=2*r(1,Math.floor(max/2)),h=type==='cut-square-quarters'?w:r(2,max);
     referencePts=rectangle(w,h);
     const [a,b,c,d]=referencePts;
     solutionPts=[a,c,b,d];
     prompt=type==='cut-square-quarters'?'Draw two straight cuts crossing inside the square to divide it into four parts of equal area. Use four different boundary pegs.':'Draw two straight cuts crossing inside the rectangle to make four triangles of equal area. Use four different boundary pegs.';
     answer='Accept any two crossing cuts making '+(type==='cut-square-quarters'?'four equal-area parts':'four equal-area triangles')+'. Each part has area '+geArea(referencePts)/4+' square units.';
   }else if(geSharedCut(type)){
     const w=3*r(1,Math.floor(max/3)),h=r(2,max),x=r(0,max-w),y=r(0,max-h),a={x,y},b={x:x+w,y},c={x:x+r(0,w),y:y+h};
     referencePts=[a,b,c];
     solutionPts=[c,{x:x+w/3,y},c,{x:x+2*w/3,y}];
     prompt='Draw two straight cuts sharing one boundary peg to divide the triangle into three triangles of equal area. You may use the same peg for both cuts.';
     answer='Accept any two interior cuts producing three equal-area triangles. Each has area '+geArea(referencePts)/3+' square units.';
   }else if(geMultiCut(type)){
     const unit=r(1,Math.floor(max/3)),long=3*unit,other=type==='cut-square-thirds'?long:type==='cut-rectangle-three-squares'?unit:r(1,max),vertical=rng()<.5;
     referencePts=rectangle(vertical?other:long,vertical?long:other);
     const a=referencePts[0],b=referencePts[1],d=referencePts[3];
     solutionPts=[1,2].flatMap(i=>vertical?[{x:a.x,y:a.y+i*unit},{x:b.x,y:a.y+i*unit}]:[{x:a.x+i*unit,y:a.y},{x:a.x+i*unit,y:d.y}]);
     const shape=type==='cut-square-thirds'?'square':'rectangle',target=type==='cut-square-thirds'?'three parts of equal area':type==='cut-rectangle-three-squares'?'three squares':'three rectangles of equal area';
     prompt='Draw two straight cuts to divide the '+shape+' into '+target+'. Use four different boundary pegs; the cuts must not cross.';
     answer='Accept any two separate straight cuts making '+target+'. Each part has area '+geArea(referencePts)/3+' square units.';
   }else if(type==='cut-concave-rectangles'||type==='cut-concave-halves'){
     const u=r(1,Math.floor(max/2)),x=r(0,max-2*u),y=r(0,max-2*u),turn=r(0,3),flip=rng()<.5;
     const map=([a,b])=>{if(flip)a=2*u-a;for(let i=0;i<turn;i++)[a,b]=[2*u-b,a];return {x:x+a,y:y+b}};
     referencePts=[[0,0],[2*u,0],[2*u,u],[u,u],[u,2*u],[0,2*u]].map(map);
     solutionPts=(type==='cut-concave-halves'?[[0,0],[u,u]]:pick([[[0,u],[u,u]],[[u,0],[u,u]]])).map(map);
     prompt=type==='cut-concave-halves'?'Draw one straight cut joining two boundary pegs to divide the L-shape into two equal-area parts.':'Draw one straight cut joining two boundary pegs to split the L-shape into two rectangles. A square also counts as a rectangle.';
     answer=type==='cut-concave-halves'?'Accept any interior straight cut making two parts of equal area '+geArea(referencePts)/2+' square units.':'Accept either interior cut that makes two rectangles; the two rectangles do not need to have equal areas.';
   }else if(type==='cut-triangle-quadrilateral'){
     const w=2*r(1,Math.floor(max/2)),h=2*r(1,Math.floor(max/2)),x=r(0,max-w),y=r(0,max-h);
     const a={x,y},b={x:x+w,y},c={x:x+r(0,w),y:y+h};referencePts=[a,b,c];
     // Both endpoints are lattice midpoints when all three vertices have
     // matching x parity. Choose an even apex offset to guarantee that.
     c.x=x+2*Math.floor((c.x-x)/2);
     const mid=(p,q)=>({x:(p.x+q.x)/2,y:(p.y+q.y)/2});
     solutionPts=[mid(a,b),mid(a,c)];
     prompt='Draw one straight cut joining two boundary pegs to split the triangle into one triangle and one quadrilateral.';
     answer='Accept any interior cut that produces one three-sided and one four-sided polygon.';
   }else if(type==='cut-square-halves'){
     const side=2*r(1,Math.floor(max/2));referencePts=rectangle(side,side);
     const [a,b,c,d]=referencePts;
     solutionPts=pick([[a,c],[b,d],[{x:a.x+side/2,y:a.y},{x:d.x+side/2,y:d.y}],[{x:a.x,y:a.y+side/2},{x:b.x,y:b.y+side/2}]]);
     prompt='Draw one straight line joining two boundary pegs to divide the square into two parts of equal area.';
     answer='Accept any straight interior cut dividing the square into two equal areas of '+geArea(referencePts)/2+' square units.';
   }else if(type==='cut-triangle-halves'){
     const w=2*r(1,Math.floor(max/2)),h=r(2,max),x=r(0,max-w),y=r(0,max-h),a={x,y},b={x:x+w,y},c={x:x+r(0,w),y:y+h};
     referencePts=[a,b,c];solutionPts=[c,{x:x+w/2,y}];
     prompt='Draw one straight line joining two boundary pegs to divide the triangle into two triangles of equal area.';
     answer='Accept any median from a vertex to a midpoint on the opposite side, producing two equal-area triangles.';
   }else if(type==='cut-rectangle-triangles'){
     const [w,h]=pick(dimensions.filter(([w,h])=>w!==h&&h>=2));referencePts=rectangle(w,h);
     solutionPts=rng()<.5?[referencePts[0],referencePts[2]]:[referencePts[1],referencePts[3]];
     prompt='Draw one straight line joining two boundary pegs to split the rectangle into two triangles.';
     answer='Accept either diagonal of the rectangle.';
   }else{
     const side=r(2,Math.floor(max/2)),vertical=rng()<.5;
     referencePts=rectangle(vertical?side:2*side,vertical?2*side:side);
     const [a,b]=referencePts;
     solutionPts=vertical?[{x:a.x,y:a.y+side},{x:b.x,y:b.y+side}]:[{x:a.x+side,y:a.y},{x:a.x+side,y:a.y+side}];
     prompt='Draw one straight line joining two boundary pegs to split the rectangle into two squares.';
     answer='Accept the cut that makes two '+side+' by '+side+' squares.';
   }
   extra={referencePts,solutionPts,hiddenMetrics:['length','area','perimeter']};
 }else if(type==='build-area'){
   // Every generated target has an integer-sided rectangle that fits the chosen grid.
   const [w,h]=pick(dimensions.filter(([w,h])=>h>=2));const area=w*h;
   prompt='Show a polygon with an area of '+area+' square units.';answer='For example, a '+w+' × '+h+' rectangle.';extra={targetArea:area,solutionSize:[w,h],hiddenMetrics:['area']};
 }else{
   pts=rectangle(4,4);prompt='This square has perimeter 16 units and area 16 square units. A pupil says the two measurements are the same because both numbers are 16. Are they correct?';
   answer='No. Perimeter measures distance around the shape in units; area measures the surface inside it in square units.';
 }
 const diagram={gridSize:N,pts,selected:-1};
 const challenge={mode:'standard',type,category:meta.category,title:'',prompt,promptHtml:prompt,answer,answerMode:'manual',answerSource:'',revealed:false,hiddenMetrics:[],...extra,initialState:JSON.parse(JSON.stringify(diagram))};
 return {type,settings:{...cfg,gridSize:N},diagram,challenge};
}
function gePublicationData(model){
 const c=model.challenge?JSON.parse(JSON.stringify(model.challenge)):null;
 if(c?.mode==='custom')throw Error('Use individual export for custom Geoboard tasks.');
 const source=c?.initialState||model.diagram||model;
 const diagram={gridSize:geGridSize(source.gridSize),pts:JSON.parse(JSON.stringify(source.pts||[])),selected:-1};
 if(c){c.revealed=false;delete c.preRevealShape;if(geBuild(c.type))diagram.pts=[]}
 return {type:c?.type,settings:{...geSettings(model),gridSize:diagram.gridSize},diagram,challenge:c};
}
function geSolution(data){
 if(!geBuild(data.type))return data.diagram.pts;
 if(Array.isArray(data.challenge.solutionPts))return data.challenge.solutionPts.map(p=>({...p}));
 const [w,h]=data.challenge.solutionSize,N=data.diagram.gridSize,x=w<N-1?1:0,y=data.type==='equal-area-rectangle'?0:h<N-1?1:0;
 return [{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
}
// Shared graphic for online, paper and export; selection positions are stored
// independently of polygon geometry as two rows of three option indices.
function geSelectionGraphic(c,pts,{interactive=false,teacher=false}={}){
 const el=(name,attrs={},value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n};
 const svg=el('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 560 400',role:interactive?'group':'img','aria-label':geSelectProperty(c.type)?'Six shape-property diagrams':'Six symmetry diagrams'});
 const marked=new Set(pts.map(geSelectionIndex));
 if(geStatementProperty(c.type)){
   svg.setAttribute('viewBox','0 0 560 320');
   svg.setAttribute('aria-label','One shape and six statements');
   const xy=p=>({x:20+p.x*45,y:66+(4-p.y)*45}),coords=c.statementPoints.map(p=>{const v=xy(p);return v.x+','+v.y}).join(' ');
   svg.appendChild(el('polygon',{points:coords,fill:'#c7c7c7',stroke:'#303030','stroke-width':2.5,'stroke-linejoin':'round','data-ge-statement-shape':'1'}));
   if(c.type==='property-statements-metric'){
     for(let k=0;k<=4;k++)for(const [a,b] of [[{x:k,y:0},{x:k,y:4}],[{x:0,y:k},{x:4,y:k}]]){
       const p=xy(a),q=xy(b);svg.appendChild(el('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:'#9ca3af','stroke-width':1,'data-ge-statement-grid':'1'}));
     }
     svg.appendChild(el('polygon',{points:coords,fill:'none',stroke:'#303030','stroke-width':2.5}));
   }
   if(c.type==='property-statements-quadrilateral')for(const [a,b] of [[c.statementPoints[0],c.statementPoints[2]],[c.statementPoints[1],c.statementPoints[3]]]){
     const p=xy(a),q=xy(b);svg.appendChild(el('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:'#495c70','stroke-width':2,'stroke-dasharray':'5 3','data-ge-statement-diagonal':'1'}));
   }
   const correct=teacher?new Set(geSelectionCorrect(c)):null;
   c.options.forEach((o,i)=>{
     const x=222,y=8+i*50,checked=marked.has(i),label=String.fromCharCode(65+i);
     const g=el('g',{'data-ge-option':i,...(interactive?{role:'checkbox',tabindex:0,'aria-checked':checked,'aria-label':label+'. '+o.text,style:'cursor:pointer'}:{})});
     g.appendChild(el('rect',{x,y,width:328,height:46,rx:5,fill:'#fff',stroke:checked?'#287b72':'#b9c5c8','stroke-width':checked?2.5:1}));
     g.appendChild(el('rect',{x:x+9,y:y+12,width:20,height:20,rx:2,fill:checked?'#287b72':'#fff',stroke:'#495c70','stroke-width':1.5}));
     if(checked)g.appendChild(el('path',{d:'M'+(x+13)+' '+(y+22)+' l4 4 8 -10',stroke:'#fff','stroke-width':2.5,fill:'none','data-ge-option-mark':'1'}));
     const words=(label+'. '+o.text).split(' '),lines=[];let line='';
     for(const word of words){if(line&&line.length+word.length+1>35){lines.push(line);line=word}else line+=(line?' ':'')+word}if(line)lines.push(line);
     const t=el('text',{x:x+38,y:y+(lines.length===1?27:18),'font-family':'Arial,sans-serif','font-size':13,fill:'#304b52','data-ge-statement-text':'1'});
     lines.forEach((l,j)=>t.appendChild(el('tspan',{x:x+38,dy:j?15:0},l)));g.appendChild(t);
     if(teacher)g.appendChild(el('text',{x:x+319,y:y+38,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#304b52','data-ge-option-property':'1'},correct.has(i)?'True':'False'));
     svg.appendChild(g);
   });
   return svg;
 }
 c.options.forEach((o,i)=>{
   const x=10+(i%3)*182,y=8+Math.floor(i/3)*194,label=String.fromCharCode(65+i),checked=marked.has(i);
   const g=el('g',{'data-ge-option':i,...(interactive?{role:'checkbox',tabindex:0,'aria-checked':checked,'aria-label':'Diagram '+label,style:'cursor:pointer'}:{})});
   g.appendChild(el('rect',{x,y,width:176,height:184,rx:6,fill:'#fff',stroke:checked?'#287b72':'#b9c5c8','stroke-width':checked?3:1.2}));
   const xy=p=>({x:x+32+p.x*28,y:y+18+(4-p.y)*28}),coords=o.points.map(p=>{const v=xy(p);return v.x+','+v.y}).join(' ');
   const metric=geMetricProperty(c.type);
   g.appendChild(el('polygon',{points:coords,fill:'#c7c7c7',stroke:metric?'none':'#303030','stroke-width':2.2,'stroke-linejoin':'round'}));
   if(metric){
     for(let k=0;k<=4;k++){
       const a=xy({x:k,y:0}),b=xy({x:k,y:4}),d=xy({x:0,y:k}),e=xy({x:4,y:k});
       for(const [p,q] of [[a,b],[d,e]])g.appendChild(el('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:'#9ca3af','stroke-width':1,'data-ge-option-grid':'1'}));
     }
     g.appendChild(el('polygon',{points:coords,fill:'none',stroke:'#303030','stroke-width':2.4,'stroke-linejoin':'round','data-ge-option-outline':'1'}));
   }
   if(geDiagonalProperty(c.type)&&o.points.length===4){
     for(const [a,b] of [[o.points[0],o.points[2]],[o.points[1],o.points[3]]]){
       const p=xy(a),q=xy(b);g.appendChild(el('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:'#495c70','stroke-width':2,'stroke-dasharray':'5 3','data-ge-option-diagonal':'1'}));
     }
   }
   if(o.axis)g.appendChild(el('polyline',{points:o.axis.map(p=>{const v=xy(p);return v.x+','+v.y}).join(' '),fill:'none',stroke:'#495c70','stroke-width':2.4,'stroke-dasharray':'7 4','data-ge-option-axis':'1'}));
   g.appendChild(el('rect',{x:x+57,y:y+147,width:22,height:22,rx:2,fill:checked?'#287b72':'#fff',stroke:'#495c70','stroke-width':1.5}));
   if(checked)g.appendChild(el('path',{d:'M'+(x+61)+' '+(y+158)+' l5 5 9 -11',stroke:'#fff','stroke-width':2.8,fill:'none','stroke-linecap':'round','stroke-linejoin':'round','data-ge-option-mark':'1'}));
   g.appendChild(el('text',{x:x+89,y:y+164,'font-family':'Arial,sans-serif','font-size':18,'font-weight':700,fill:'#304b52'},label));
   if(teacher&&geSelectProperty(c.type))g.appendChild(el('text',{x:x+88,y:y+143,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':12,fill:'#304b52','data-ge-option-property':'1'},geOptionCaption(c.type,o.points)));
    else if(teacher&&c.type!=='symmetry-axis-select')g.appendChild(el('text',{x:x+88,y:y+143,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':12,fill:'#304b52','data-ge-option-count':'1'},gePolygonAxes(o.points).length+' axes'));
   svg.appendChild(g);
 });
 return svg;
}
function gePaper(data,teacher=false,graphicOnly=false){
 const N=data.diagram.gridSize,c=data.challenge,build=geBuild(c?.type),pts=build?(teacher?geSolution(data):[]):data.diagram.pts;
 if(geSelectDiagrams(c?.type)){
   const svg=geSelectionGraphic(c,pts,{teacher});
   return graphicOnly?svg:G.exportTools.composeWorksheetCardSvg(svg,{title:GE_TEMPLATES.find(t=>t.id===c.type).title,prompt:c.prompt.replace('Select all','Tick all'),responseMode:'none',paperStyle:'plain',answer:c.answer,showAnswer:teacher,diagramMaxHeight:420});
 }
 const W=520,gridPad=32,step=(W-2*gridPad)/(N-1),H=W+(teacher||!c?54:0);
 const el=(name,attrs={},value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n};
 const svg=el('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':N+' by '+N+' Geoboard'});
 const add=(name,attrs,value)=>svg.appendChild(el(name,attrs,value));
 const xy=p=>({x:gridPad+p.x*step,y:gridPad+(N-1-p.y)*step});
 const text=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':16,'font-weight':700,fill:'#304b52',...attrs},value);
 add('rect',{width:W,height:H,fill:'#fff'});
 for(let i=0;i<N;i++){const a=gridPad+i*step;add('line',{x1:a,y1:gridPad,x2:a,y2:W-gridPad,stroke:'#e1e8e8','stroke-width':1});add('line',{x1:gridPad,y1:a,x2:W-gridPad,y2:a,stroke:'#e1e8e8','stroke-width':1})}
 if(c?.referencePts)add(geGivenBuild(c.type)?'polyline':'polygon',{points:c.referencePts.map(p=>{const v=xy(p);return v.x+','+v.y}).join(' '),fill:geGivenBuild(c.type)?'none':'#c7c7c7','fill-opacity':.65,stroke:'#303030','stroke-width':2.5,'data-ge-reference':'1'});
 if(c?.targetPts)add('polygon',{points:c.targetPts.map(p=>{const v=xy(p);return v.x+','+v.y}).join(' '),fill:'none',stroke:'#287b72','stroke-width':3,'stroke-dasharray':'8 4','data-ge-target':'1'});
 if(geShadeBuild(c?.type)){
   const given=new Set(c.referenceCells.map(geCellKey)),added=new Set(pts.map(geCellKey));
   for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){
     const key=x+','+y,v=xy({x,y:y+1}),fixed=given.has(key),selected=added.has(key);
     add('rect',{x:v.x,y:v.y,width:step,height:step,fill:fixed?'#657278':selected?'#83c8bc':'#fff',stroke:'#9aa9ad','stroke-width':1.2,'data-ge-paper-cell':key,...(fixed?{'data-ge-given-cell':'1'}:selected?{'data-ge-paper-shape':'1'}:{})});
   }
 }
 if(c?.mirrorPts)add('polyline',{points:c.mirrorPts.map(p=>{const v=xy(p);return v.x+','+v.y}).join(' '),fill:'none',stroke:'#495c70','stroke-width':2.5,'stroke-dasharray':'8 5','data-ge-mirror':'1'});
 if(geShadeBuild(c?.type)){}else if(geSeparateLines(c?.type)){
   for(const segment of geCutSegments(pts))add('polyline',{points:segment.map(p=>{const v=xy(p);return v.x+','+v.y}).join(' '),fill:'none',stroke:'#287b72','stroke-width':3,'data-ge-paper-shape':'1'});
 }else if(pts.length>1)add(pts.length>2?'polygon':'polyline',{points:pts.map(p=>{const v=xy(p);return v.x+','+v.y}).join(' '),fill:pts.length>2?'#d8ede9':'none','fill-opacity':.65,stroke:'#287b72','stroke-width':3,'stroke-linejoin':'round','data-ge-paper-shape':'1'});
 if(!geShadeBuild(c?.type))for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=xy({x,y});add('circle',{cx:v.x,cy:v.y,r:Math.min(3.7,step*.09),fill:'#849a9e','data-ge-paper-pin':x+','+y})}
 if(!geShadeBuild(c?.type))pts.forEach((p,i)=>{const v=xy(p);add('circle',{cx:v.x,cy:v.y,r:Math.min(6,step*.15),fill:'#fff',stroke:'#287b72','stroke-width':2,'data-ge-paper-vertex':i});if(!geSymmetryBuild(c?.type)&&!geTransform(c?.type))text(v.x+8,v.y-8,String.fromCharCode(65+i),{'font-size':Math.min(16,step*.38),stroke:'#fff','stroke-width':3,'paint-order':'stroke'})});
 if(c?.centre||geFindCentre(c?.type)&&pts.length){const v=xy(c.centre||pts[0]),d='M'+(v.x-7)+' '+(v.y-7)+'l14 14 M'+(v.x-7)+' '+(v.y+7)+'l14 -14';add('path',{d,stroke:'#fff','stroke-width':6,'stroke-linecap':'round'});add('path',{d,stroke:'#182b35','stroke-width':2.5,'stroke-linecap':'round','data-ge-centre':'1',...(geFindCentre(c?.type)?{'data-ge-paper-shape':'1'}:{})})}
 if(teacher||!c){
   let summary=geShadeBuild(c?.type)?(N-1)+' × '+(N-1)+' squares':N+' × '+N+' pins · 1 unit between adjacent pins';
   text(W/2,W+13,summary,{'text-anchor':'middle','font-size':13,fill:'#52666d'});
   let metrics='';
   if(geCutBuild(c?.type)&&pts.length===geCutCount(c.type)){const parts=gePartitionParts(pts,c,N);if(parts)metrics='Areas: '+parts.map(p=>geMetric(geArea(p))).join(' and ')+' square units';}
   else if(geAllAxes(c?.type))metrics=c.axisCount+' distinct '+(c.axisCount===1?'line':'lines')+' of symmetry';
   else if(geAxisJudge(c?.type))metrics=c.expectedChoice+' — '+(c.expectedChoice==='Yes'?'the two halves match':'the two halves do not match');
   else if(geShadeBuild(c?.type))metrics=pts.length+' missing squares shaded';
   else if(geFindCentre(c?.type))metrics=geScaleCentre(c.type)?'Correct centre of enlargement':'Correct centre of rotation';
   else if(geTransform(c?.type))metrics=geTransformDescribe(c.type)?c.expectedChoice:'Correct transformed outline';
   else if(geSymmetryBuild(c?.type))metrics=geAxisBuild(c.type)?'Example line of symmetry':'Reflected shape';
   else if(pts.length===2)metrics='Length: '+geMetric(geLength(pts))+' units';
   else if(pts.length>2)metrics=G.challengeKit?.simplePolygon&&!G.challengeKit.simplePolygon(pts)?'Crossing polygon — measurements not shown':'Perimeter: '+geMetric(gePerimeter(pts))+' units · Area: '+geMetric(geArea(pts))+' square units';
   if(metrics)text(W/2,W+36,metrics,{'text-anchor':'middle','font-size':14,'data-ge-paper-metrics':'1'});
 }
 if(!c||graphicOnly)return svg;
 const lines=Math.max(data.settings.responseLines,c.category==='reason'?3:c.type==='perimeter-area'?2:1);
 const prompt=(c.type==='build-area'?'Draw a non-crossing polygon with an area of '+c.targetArea+' square units on the peg grid.':c.prompt)+(geShadeBuild(c.type)||geTransform(c.type)?'':' Adjacent pins are 1 unit apart.');
 return G.exportTools.composeWorksheetCardSvg(svg,{title:GE_TEMPLATES.find(t=>t.id===c.type)?.title||'Geoboard challenge',prompt,responseMode:build?'none':lines>1?'lines':'box',responseFields:c.type==='perimeter-area'?[{label:'Perimeter',unit:'units'},{label:'Area',unit:'square units'}]:[],responseLabel:c.category==='reason'?'Explain your thinking':'Answer',responseLines:lines,paperStyle:'plain',answer:c.answer,showAnswer:teacher,diagramMaxHeight:470});
}
G.geoboardPaperModel={settings:geSettings,types:geTypes,generate:geGenerate,render:gePaper,solution:geSolution,area:geArea,perimeter:gePerimeter,length:geLength,equalRectangle:geEqualRectangle,openCheck:geOpenCheck,openFeedback:geOpenFeedback};
if(G.publishing)G.publishing.register('geoboard',{
 label:'Shape & geoboard',types:geTypes,
 title:item=>item.kind==='diagram'?'Geoboard illustration':GE_TEMPLATES.find(t=>t.id===item.data.type)?.title||'Geoboard challenge',
 signature:d=>JSON.stringify([d.type,d.diagram.gridSize,d.challenge.prompt,d.diagram.pts,d.challenge.referencePts,d.challenge.mirrorPts,d.challenge.referenceCells,d.challenge.options,d.challenge.targetPts,d.challenge.centre,d.challenge.turns,d.challenge.move,d.challenge.scaleNum,d.challenge.scaleDen]),
 recipe:(model,type)=>({type,settings:geSettings(model)}),
 generate(recipe,rng){const ids=geTypes().map(t=>t.id);return geGenerate(recipe.type==='all'?ids[Math.floor(rng()*ids.length)]:recipe.type,recipe.settings,rng)},
 capture(model){const d=gePublicationData(model);return [G.publishing.record('geoboard',d.challenge?'challenge':'diagram',d,d.challenge?{type:d.type,settings:d.settings}:null)]},
 answerSummary:item=>item.data.challenge.answer,
 answerGraphic:item=>gePaper(item.data,true,true),
 answerNote:item=>{const c=item.data.challenge;if(c.type==='equal-area-rectangle')return 'Accept any rectangle drawn below the reference with exactly the same area. The illustrated rectangle is only one example.';if(geAxisJudge(c.type)||geAllAxes(c.type)||geShadeBuild(c.type)||geSelectDiagrams(c.type))return c.answer;if(geTransformDescribe(c.type)||geFindCentre(c.type))return c.answer;if(geReflectionBuild(c.type)||geTransformBuild(c.type))return c.answer+' Accept either boundary traversal and extra collinear pegs.';if(geOpenBuild(c.type))return c.answer+' The illustrated shape is only one example.';if(c.type==='build-area')return 'Accept any non-crossing polygon on the chosen peg grid with area exactly '+c.targetArea+' square units. The illustrated rectangle is only one example.';if(c.type==='area-perimeter-units')return 'Accept an equivalent explanation distinguishing the distance around a shape from its enclosed surface, with the correct units.';if(c.type==='perimeter-area')return 'Both measurements and their respective units must be correct.';return c.type==='find-area'?'Accept equivalent numerical notation in square units.':'Accept equivalent numerical notation in units.'},
 render(item,teacher){return gePaper(item.data,teacher)}
});

function geoboard(){
  const CK=G.challengeKit,X=G.exportTools;
  let pts=[],selected=-1,drag=null;
  const undoStack=[],redoStack=[];
  let N=7,generationGrid=7;const W=560,pad=55;let step=(W-2*pad)/(N-1);
  const CHALLENGE_CATEGORIES=[
    {id:'measure',label:'Measure'},
    {id:'construct',label:'Build'},
    {id:'symmetry',label:'Symmetry'},
    {id:'properties',label:'Shape properties'},
    {id:'transform',label:'Transformations'},
    {id:'similarity',label:'Similarity'},
    {id:'reason',label:'Reasoning'}
  ];
  const CHALLENGE_TEMPLATES=GE_TEMPLATES;
  let controlTab='explore',challengeTab='standard',challengeCategory='measure',challengeType='find-length',challenge=null,beforeChallenge=null;
  let exportMode='diagram',responseLines=1,exportStatus='';
  const historyLimit=40;let challengeHistory=[],challengeIndex=-1;
  const historyCopy=value=>JSON.parse(JSON.stringify(value));
  function currentHistoryEntry(){return challenge?.mode==='standard'?historyCopy({challenge,diagram:teachingSnapshot(),pupil:CK?.capturePupil?.(challenge),undo:undoStack,redo:redoStack,responseLines}):null}
  function rememberChallenge(){const entry=currentHistoryEntry();if(entry&&challengeIndex>=0)challengeHistory[challengeIndex]=entry}
  function historySnapshot(){const entries=challengeHistory.slice(),entry=currentHistoryEntry();if(entry&&challengeIndex>=0)entries[challengeIndex]=entry;return {entries:historyCopy(entries),index:challengeIndex}}
  function restoreHistory(saved){
    challengeHistory=Array.isArray(saved?.entries)?saved.entries.filter(e=>e?.challenge?.mode==='standard'&&CHALLENGE_TEMPLATES.some(t=>t.id===e.challenge.type)&&e.diagram).slice(-historyLimit).map(historyCopy):[];
    challengeIndex=Number.isInteger(saved?.index)?Math.min(challengeHistory.length-1,Math.max(-1,saved.index)):-1;
    if(challenge?.mode==='standard'&&challengeIndex<0){challengeHistory.push(currentHistoryEntry());challengeIndex=challengeHistory.length-1}
    rememberChallenge();
  }
  function visitChallenge(index){
    if(!Number.isInteger(index)||index<0||index>=challengeHistory.length||index===challengeIndex)return;
    rememberChallenge();const entry=historyCopy(challengeHistory[index]);challengeIndex=index;
    restoreTeachingSnapshot(entry.diagram);drag=null;
    undoStack.push(...(entry.undo||[]).slice(-40));redoStack.push(...(entry.redo||[]).slice(-40));
    challenge=CK.normalise(entry.challenge);challengeType=challenge.type;challengeCategory=challenge.category;
    responseLines=entry.responseLines||1;challengeTab='standard';controlTab='challenge';exportMode='challenge';
    CK.restorePupil(challenge,entry.pupil);renderControls();draw();
  }

  function shapeFrozen(){return !!(challenge?.mode==='standard'&&(!geBuild(challenge.type)||challenge.revealed))}
  function copyPts(value=pts){return value.map(p=>({x:p.x,y:p.y}))}
  function remember(snapshot=copyPts()){
    undoStack.push(copyPts(snapshot));
    if(undoStack.length>40)undoStack.shift();
    redoStack.length=0;
  }
  function undo(){
    if(shapeFrozen()||!undoStack.length)return;
    redoStack.push(copyPts());
    pts=copyPts(undoStack.pop());
    selected=-1;
    draw();
  }
  function redo(){
    if(shapeFrozen()||!redoStack.length)return;
    undoStack.push(copyPts());
    pts=copyPts(redoStack.pop());
    selected=-1;
    draw();
  }
  function area(){
    if(pts.length<3)return 0;
    let a=0;
    for(let i=0;i<pts.length;i++){
      const p=pts[i],n=pts[(i+1)%pts.length];
      a+=p.x*n.y-n.x*p.y;
    }
    return Math.abs(a)/2;
  }
  function segmentLength(){
    return pts.length===2?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y):0;
  }
  function perimeter(){
    if(pts.length<3)return 0;
    let p=0;
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length];
      p+=Math.hypot(a.x-b.x,a.y-b.y);
    }
    return p;
  }
  function cleanMetric(v){const n=Math.round((Number(v)||0)*100)/100;return Math.abs(n-Math.round(n))<1e-9?String(Math.round(n)):n.toFixed(2)}
  function teachingSnapshot(){return{pts:copyPts(),selected,gridSize:N}}
  function restoreTeachingSnapshot(value){
    if(!value)return;
    N=geGridSize(value.gridSize);step=(W-2*pad)/(N-1);
    pts=copyPts(Array.isArray(value.pts)?value.pts:[]);
    selected=Number.isInteger(value.selected)&&value.selected>=0&&value.selected<pts.length?value.selected:-1;
    undoStack.length=0;redoStack.length=0;
  }
  function metricHidden(kind){
    return !!(challenge&&!challenge.revealed&&Array.isArray(challenge.hiddenMetrics)&&challenge.hiddenMetrics.includes(kind));
  }
  function resolveAnswerSource(source){
    if(source==='vertices')return String(pts.length);
    if(source==='length'&&pts.length===2)return cleanMetric(segmentLength())+' units';
    if(source==='perimeter'&&pts.length>=3)return cleanMetric(perimeter())+' units';
    if(source==='area'&&pts.length>=3)return cleanMetric(area())+' square units';
    if(source==='perimeter-area'&&pts.length>=3)return 'Perimeter '+cleanMetric(perimeter())+' units; area '+cleanMetric(area())+' square units';
    return'';
  }
  function customAnswerSources(){
    return[
      {id:'length',label:'Current segment length'},
      {id:'perimeter',label:'Current shape perimeter'},
      {id:'area',label:'Current shape area'},
      {id:'perimeter-area',label:'Current perimeter and area'},
      {id:'vertices',label:'Number of vertices'}
    ];
  }
  function clearBoundHiding(){if(challenge)challenge.hiddenMetrics=[]}
  function applyBoundHiding(source){
    clearBoundHiding();if(!challenge)return;
    if(source==='perimeter-area')challenge.hiddenMetrics=['perimeter','area'];
    else if(['length','perimeter','area','vertices'].includes(source))challenge.hiddenMetrics=[source];
  }
  function updateChallengeAnswer(){
    if(!challenge||challenge.answerMode!=='bound'||!challenge.answerSource)return;
    const answer=resolveAnswerSource(challenge.answerSource);if(answer)challenge.answer=answer;
    const live=q('#ge-custom-live-answer');if(live)live.textContent=challenge.answer||'—';
    if(challenge.revealed){
      const shown=q('.gd-challenge-actions em',q('#gd-stage'));
      if(shown)shown.textContent='Answer: '+challenge.answer;
    }
  }
  function challengeObject(type,prompt,answer,extra={}){
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===type);
    const raw={mode:'standard',type,category:meta?.category||'',title:'',prompt,promptHtml:prompt,answer:String(answer??''),answerMode:'bound',answerSource:'',revealed:false,hiddenMetrics:[],...extra};
    return CK?CK.normalise(raw):raw;
  }
  function workflowTabs(){
    return '<div class="gd-row gd-ge-workflow-tabs" role="tablist" aria-label="Geoboard workflow">'+
      '<button class="gd-btn'+(controlTab==='explore'?' gd-btn--primary':'')+'" type="button" data-ge-workflow="explore">Explore</button>'+
      '<button class="gd-btn'+(controlTab==='challenge'?' gd-btn--primary':'')+'" type="button" data-ge-workflow="challenge">Challenge'+(challenge?' •':'')+'</button>'+
      '<button class="gd-btn'+(controlTab==='export'?' gd-btn--primary':'')+'" type="button" data-ge-workflow="export">Export / reuse</button></div>';
  }
  function gridControl(forChallenge=false){const value=forChallenge?generationGrid:N;return '<label class="gd-field"><span>'+ (forChallenge?'Grid for next challenge':'Pin grid')+'</span><select class="gd-select" id="ge-grid-size"'+(!forChallenge&&challenge?.mode==='standard'?' disabled':'')+'>'+GE_GRID_SIZES.map(n=>'<option value="'+n+'"'+(n===value?' selected':'')+'>'+n+' × '+n+' pins ('+(n*n)+')</option>').join('')+'</select></label><p class="gd-help" id="ge-grid-status" role="status">Adjacent pins are 1 unit apart.</p>'}
  function exploreControlsHtml(){
    return gridControl()+'<div class="gd-row">'+btn('Undo','ge-undo')+btn('Redo','ge-redo')+btn('Clear shape','ge-clear')+'</div>'+
      '<p class="gd-help">Tap pegs in order to make a shape. Then drag any vertex to another peg instead of rebuilding the polygon. With two vertices the tool shows segment length; with three or more it shows perimeter and area.</p>';
  }
  function challengeControlsHtml(){
    if(!CK)return '<p class="gd-help">Challenge tools are unavailable.</p>';
    const tabs=CK.tabsHtml?CK.tabsHtml('ge',challengeTab):'';
    if(challengeTab==='custom'){
      const custom=challenge&&challenge.mode==='custom'?challenge:CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual'});
      return tabs+gridControl()+CK.editorHtml(custom,'ge',{answerSources:customAnswerSources(),generatedAnswerLabel:'Keep the generated answer'})+
        '<div class="gd-row">'+(challenge&&challenge.answer?'<button class="gd-btn" id="ge-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
        (challenge?'<button class="gd-btn" id="ge-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
        '<div class="gd-row">'+btn('Undo','ge-undo')+btn('Redo','ge-redo')+'</div>'+
        '<p class="gd-help">Custom challenges stay attached to the live geoboard. Bind an answer to length, perimeter, area or vertex count when you want it to update as the shape changes.</p>';
    }
    const picker=CK.pickerHtml(CHALLENGE_TEMPLATES,CHALLENGE_CATEGORIES,challengeCategory,challengeType,'ge');
    const repeat=!!(challenge&&challenge.mode==='standard'&&challenge.type===challengeType);
    return tabs+gridControl(true)+picker+'<div class="gd-row"><button class="gd-btn gd-btn--primary" id="ge-generate" type="button">'+(repeat?'Another like this':'Generate challenge')+'</button>'+
      (challenge&&challenge.mode!=='custom'?'<button class="gd-btn" id="ge-edit-challenge" type="button">Edit challenge</button>':'')+
      (challenge&&challenge.answer?'<button class="gd-btn" id="ge-reveal" type="button">'+(challenge.revealed?'Hide answer':'Reveal answer')+'</button>':'')+
      (challenge?'<button class="gd-btn" id="ge-clear-challenge" type="button">'+(beforeChallenge?'Back to my setup':'End challenge')+'</button>':'')+'</div>'+
      '<div class="gd-row">'+btn('Undo','ge-undo')+btn('Redo','ge-redo')+'</div>';
  }
  function exportControlsHtml(){
    const canCard=!!challenge;
    if(!canCard&&exportMode==='challenge')exportMode='diagram';
    return '<div class="nl-panel-title"><div><strong>Use it elsewhere</strong><span>Export a clean vector geoboard or a pupil-ready challenge card.</span></div></div>'+
      (canCard?'<div class="nl-export-mode ge-export-mode" role="tablist" aria-label="Export content">'+
        '<button type="button" class="'+(exportMode==='challenge'?'is-active':'')+'" data-ge-export-mode="challenge">Challenge card</button>'+
        '<button type="button" class="'+(exportMode==='diagram'?'is-active':'')+'" data-ge-export-mode="diagram">Board only</button></div>':'')+
      (canCard&&exportMode==='challenge'
        ?'<label class="gd-field"><span>Answer space</span><select class="gd-select" id="ge-response-lines">'+
          [1,2,3,4].map(n=>'<option value="'+n+'"'+(responseLines===n?' selected':'')+'>'+n+' line'+(n===1?'':'s')+'</option>').join('')+
          '</select></label><p class="gd-help">The pupil card contains the question, geoboard and blank answer space. Revealed measurements are automatically hidden again.</p>'
        :'<p class="gd-help">Board-only export contains the peg grid, current shape, vertex labels and visible measurements without editing controls.</p>')+
      '<div class="nl-export-grid ge-export-grid">'+
        '<button class="gd-btn gd-btn--primary" id="ge-copy-image" type="button">Copy '+(canCard&&exportMode==='challenge'?'challenge':'image')+'</button>'+
        '<button class="gd-btn" id="ge-png" type="button">PNG</button>'+
        '<button class="gd-btn" id="ge-svg-download" type="button">SVG</button>'+
        '<button class="gd-btn" id="ge-print" type="button">Print / PDF</button>'+
      '</div><p class="gd-help" id="ge-export-status" role="status" aria-live="polite">'+exportStatus+'</p>';
  }
  function geSvgEl(name,attrs={},text=''){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
    if(text!==''&&text!=null)el.textContent=String(text);
    return el;
  }
  function exportMetricHidden(kind,pupil=false){
    if(!challenge)return false;
    if(!pupil)return metricHidden(kind);
    return Array.isArray(challenge.hiddenMetrics)&&challenge.hiddenMetrics.includes(kind);
  }
  function geoboardExportSvg({pupil=false}={}){
    if(pupil&&challenge?.mode==='standard'&&geBuild(challenge.type)&&pts.length){const previous=pts;pts=[];try{return geoboardExportSvg({pupil:true})}finally{pts=previous}}
    if(geSelectDiagrams(challenge?.type))return geSelectionGraphic(challenge,pupil?[]:pts,{teacher:!pupil&&challenge.revealed});
    const width=760,height=760,gridPad=82,gridW=596,gridStep=gridW/(N-1),readY=690;
    const svg=geSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+width+' '+height,role:'img','aria-label':'Geoboard','data-ge-export':'board'});
    svg.appendChild(geSvgEl('rect',{x:0,y:0,width,height,fill:'#ffffff'}));
    svg.appendChild(geSvgEl('rect',{x:40,y:38,width:680,height:650,rx:18,fill:'#f8fbfb',stroke:'#c5d3d6','stroke-width':2,'data-ge-export-board':'1'}));
    function px(p){return{x:gridPad+p.x*gridStep,y:gridPad+(N-1-p.y)*gridStep}}
    if(!geShadeBuild(challenge?.type))for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const v=px({x,y});
      svg.appendChild(geSvgEl('circle',{cx:v.x,cy:v.y,r:5.5,fill:'#82979b'}));
    }
    if(challenge?.referencePts){for(let i=0;i<N;i++){const a=gridPad+i*gridStep;svg.appendChild(geSvgEl('line',{x1:a,y1:gridPad,x2:a,y2:gridPad+gridW,stroke:'#c8d0d0'}));svg.appendChild(geSvgEl('line',{x1:gridPad,y1:a,x2:gridPad+gridW,y2:a,stroke:'#c8d0d0'}))}svg.appendChild(geSvgEl(geGivenBuild(challenge.type)?'polyline':'polygon',{points:challenge.referencePts.map(p=>{const v=px(p);return v.x+','+v.y}).join(' '),fill:geGivenBuild(challenge.type)?'none':'#c7c7c7','fill-opacity':.65,stroke:'#303030','stroke-width':3,'data-ge-reference':'1'}))}
    if(geShadeBuild(challenge?.type)){
      const given=new Set(challenge.referenceCells.map(geCellKey)),added=new Set(pts.map(geCellKey));
      for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){
        const key=x+','+y,v=px({x,y:y+1});svg.appendChild(geSvgEl('rect',{x:v.x,y:v.y,width:gridStep,height:gridStep,fill:given.has(key)?'#657278':added.has(key)?'#83c8bc':'#fff',stroke:'#9aa9ad','stroke-width':1.2,'data-ge-export-cell':key}));
      }
    }
    if(challenge?.targetPts)svg.appendChild(geSvgEl('polygon',{points:challenge.targetPts.map(p=>{const v=px(p);return v.x+','+v.y}).join(' '),fill:'none',stroke:'#287b72','stroke-width':4,'stroke-dasharray':'10 6','data-ge-target':'1'}));
    if(challenge?.mirrorPts)svg.appendChild(geSvgEl('polyline',{points:challenge.mirrorPts.map(p=>{const v=px(p);return v.x+','+v.y}).join(' '),fill:'none',stroke:'#495c70','stroke-width':3,'stroke-dasharray':'10 6','data-ge-mirror':'1'}));
    if(geShadeBuild(challenge?.type)){}else if(geSeparateLines(challenge?.type)){
      for(const segment of geCutSegments(pts))svg.appendChild(geSvgEl('polyline',{points:segment.map(p=>{const v=px(p);return v.x+','+v.y}).join(' '),fill:'none',stroke:'#2f6f68','stroke-width':4,'data-ge-export-shape':'1'}));
    }else if(pts.length){
      const coords=pts.map(p=>{const v=px(p);return v.x+','+v.y});
      if(pts.length>2)coords.push(coords[0]);
      svg.appendChild(geSvgEl('polyline',{points:coords.join(' '),fill:pts.length>2?'#cbe7e2':'none','fill-opacity':pts.length>2?.32:0,stroke:'#2f6f68','stroke-width':4,'stroke-linejoin':'round','stroke-linecap':'round','data-ge-export-shape':'1'}));
    }
    if(!geShadeBuild(challenge?.type))pts.forEach((p,i)=>{
      const v=px(p),label=String.fromCharCode(65+i);
      svg.appendChild(geSvgEl('circle',{cx:v.x,cy:v.y,r:10,fill:'#ffffff',stroke:'#2f6f68','stroke-width':4}));
      if(!geSymmetryBuild(challenge?.type)&&!geTransform(challenge?.type))svg.appendChild(geSvgEl('text',{x:v.x+15,y:v.y-13,'font-family':'Arial,sans-serif','font-size':16,'font-weight':800,fill:'#344d54'},label));
    });
    if(challenge?.centre||geFindCentre(challenge?.type)&&pts.length){const v=px(challenge.centre||pts[0]),d='M'+(v.x-9)+' '+(v.y-9)+'l18 18 M'+(v.x-9)+' '+(v.y+9)+'l18 -18';svg.appendChild(geSvgEl('path',{d,stroke:'#fff','stroke-width':7,'stroke-linecap':'round'}));svg.appendChild(geSvgEl('path',{d,stroke:'#182b35','stroke-width':3,'stroke-linecap':'round','data-ge-centre':'1'}))}
    const parts=[];
    if(geCutBuild(challenge?.type)){
      const pieces=gePartitionParts(pts,challenge,N);
      if(pieces&&!pupil)parts.push('Areas: '+pieces.map(p=>geMetric(geArea(p))).join(' · ')+' square units');
    }else if(!geSymmetryBuild(challenge?.type)&&!geAxisJudge(challenge?.type)&&!geTransform(challenge?.type)){
    const vertexText=exportMetricHidden('vertices',pupil)?'?':String(pts.length);
    parts.push('Vertices: '+vertexText);
    if(pts.length===2){
      parts.push('Length ≈ '+(exportMetricHidden('length',pupil)?'?':segmentLength().toFixed(2)+' units'));
    }else if(pts.length>=3){
      parts.push('Perimeter ≈ '+(exportMetricHidden('perimeter',pupil)?'?':perimeter().toFixed(2)+' units'));
      parts.push('Area = '+(exportMetricHidden('area',pupil)?'?':area().toFixed(2)+' square units'));
    }
    }
    if(!pupil)svg.appendChild(geSvgEl('text',{x:width/2,y:readY,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':17,'font-weight':700,fill:'#425b62'},parts.join('   ·   ')));
    svg.appendChild(geSvgEl('text',{x:width-48,y:height-20,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
    return svg;
  }
  function exportTargetSvg(){
    if(exportMode!=='challenge'||!challenge||!X?.composeChallengeCardSvg)return geoboardExportSvg({pupil:false});
    const prompt=CK?CK.plainText(challenge.promptHtml||challenge.prompt||''):challenge.prompt||'';
    const meta=CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return X.composeChallengeCardSvg(geoboardExportSvg({pupil:true}),{
      title:challenge.title||meta?.title||'Geoboard challenge',
      prompt:challenge.type==='build-area'?'Draw a polygon with an area of '+challenge.targetArea+' square units on the peg grid.':prompt,
      responseLabel:challenge.type==='build-area'?'Working / answer':challenge.category==='reason'?'Explain your thinking':'Answer',
      responseLines,
      brand:'99 Club Studio'
    });
  }
  function exportName(){
    const meta=challenge&&CHALLENGE_TEMPLATES.find(t=>t.id===challenge.type);
    return exportMode==='challenge'&&challenge?(challenge.title||meta?.title||'geoboard-challenge'):'geoboard-shape';
  }
  function exportMessage(text){exportStatus=text;const el=q('#ge-export-status');if(el)el.textContent=text}
  async function exportAction(kind){
    try{
      if(!X)throw new Error('Export tools are not available.');
      const target=exportTargetSvg(),isCard=exportMode==='challenge'&&!!challenge,name=exportName();
      if(kind==='copy'){await X.copyPng(target);exportMessage(isCard?'Challenge copied — paste it into your worksheet, slide or document.':'Geoboard image copied — paste it into your slide or document.')}
      if(kind==='png'){await X.downloadPng(target,name,2);exportMessage(isCard?'Challenge PNG downloaded.':'Geoboard PNG downloaded.')}
      if(kind==='svg'){X.downloadSvg(target,name);exportMessage(isCard?'Challenge SVG downloaded.':'Geoboard SVG downloaded.')}
      if(kind==='print'){X.printSvg(target,{title:'',landscape:false});exportMessage('Print view opened. Choose “Save as PDF” in the print dialog.')}
    }catch(err){exportMessage(err?.message||'That export did not work.')}
  }
  function controlsHtml(){return workflowTabs()+(controlTab==='challenge'?challengeControlsHtml():controlTab==='export'?exportControlsHtml():exploreControlsHtml())}
  function renderControls(){const panel=q('#gd-controls');if(panel)panel.innerHTML=controlsHtml();bindControls()}
  function enterCustomChallenge(){
    rememberChallenge();if(CK)challenge=CK.makeCustom(challenge||{type:'custom',title:'Challenge',promptHtml:'Write your challenge here.',answer:'',answerMode:'manual',answerSource:''});
    challengeTab='custom';controlTab='challenge';exportMode='challenge';exportStatus='';renderControls();draw();
  }
  function setCustomAnswerSource(source){
    if(!challenge||challenge.mode!=='custom')return;
    if(source==='manual'){
      challenge.answerMode='manual';challenge.answerSource='';clearBoundHiding();
    }else if(source==='generated'){
      challenge.answerMode='bound';challenge.answerSource='';
    }else{
      challenge.answerMode='bound';challenge.answerSource=source;challenge.answer=resolveAnswerSource(source);applyBoundHiding(source);
    }
    challenge.revealed=false;renderControls();draw();
  }
  function clearChallenge(){
    rememberChallenge();if(beforeChallenge){restoreTeachingSnapshot(beforeChallenge);beforeChallenge=null}
    challenge=null;challengeTab='standard';controlTab='explore';renderControls();draw();
  }
  function setGeneratedShape(next){
    pts=copyPts(next);selected=-1;drag=null;undoStack.length=0;redoStack.length=0;
  }
  function randomRect(w,h){
    const x=Math.floor(Math.random()*(N-w)),y=Math.floor(Math.random()*(N-h));
    return[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
  }
  function generateChallenge(type){
    const template=CHALLENGE_TEMPLATES.find(t=>t.id===type);if(!template)return;
    rememberChallenge();if(!beforeChallenge)beforeChallenge=teachingSnapshot();else restoreTeachingSnapshot(beforeChallenge);
    let generated=geGenerate(type,{gridSize:generationGrid,responseLines});
    for(let i=0;i<20&&challenge?.type===type&&challenge.prompt===generated.challenge.prompt&&JSON.stringify(challenge.initialState?.pts)===JSON.stringify(generated.diagram.pts)&&JSON.stringify(challenge.referencePts)===JSON.stringify(generated.challenge.referencePts)&&JSON.stringify(challenge.referenceCells)===JSON.stringify(generated.challenge.referenceCells)&&JSON.stringify(challenge.mirrorPts)===JSON.stringify(generated.challenge.mirrorPts)&&JSON.stringify(challenge.options)===JSON.stringify(generated.challenge.options)&&JSON.stringify(challenge.targetPts)===JSON.stringify(generated.challenge.targetPts)&&JSON.stringify(challenge.centre)===JSON.stringify(generated.challenge.centre);i++)generated=geGenerate(type,{gridSize:generationGrid,responseLines});
    N=generated.diagram.gridSize;step=(W-2*pad)/(N-1);setGeneratedShape(generated.diagram.pts);
    challenge=CK?CK.normalise(generated.challenge):generated.challenge;
    challengeType=type;challengeCategory=template.category;challengeTab='standard';controlTab='challenge';
    exportMode='challenge';responseLines=template.category==='reason'?3:1;exportStatus='';challengeHistory.push(currentHistoryEntry());if(challengeHistory.length>historyLimit)challengeHistory.shift();challengeIndex=challengeHistory.length-1;renderControls();draw();
  }
  function toggleGeoboardReveal(){
    if(!challenge)return;
    if(challenge.mode==='standard'&&geBuild(challenge.type)){
      if(!challenge.revealed){
        if(Array.isArray(challenge.solutionPts)){challenge.preRevealShape=teachingSnapshot();pts=copyPts(challenge.solutionPts);selected=-1;drag=null}else{
        const dimensions=challenge.solutionSize||[2,3,4,5,6].map(w=>[w,challenge.targetArea/w]).find(([w,h])=>Number.isInteger(h)&&h>=1&&h<N);
        if(dimensions){const [w,h]=dimensions;challenge.preRevealShape=teachingSnapshot();const x=w<N-1?1:0,y=challenge.type==='equal-area-rectangle'?0:h<N-1?1:0;pts=[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];selected=-1;drag=null}}
      }else if(challenge.preRevealShape){pts=copyPts(challenge.preRevealShape.pts);selected=challenge.preRevealShape.selected;delete challenge.preRevealShape}
    }
    challenge.revealed=!challenge.revealed;renderControls();draw();
  }
  function bindChallengeStageActions(){
    const endChallenge=q('[data-challenge-action="end"]',q('#gd-stage'));if(endChallenge)endChallenge.onclick=e=>{e.stopPropagation();clearChallenge()};
    const stage=q('#gd-stage');if(!stage||!challenge)return;
    const reveal=q('[data-board-action="reveal"]',stage);
    if(reveal)reveal.onclick=e=>{e.stopPropagation();toggleGeoboardReveal()};
    const previous=q('[data-challenge-action="previous"]',stage),next=q('[data-challenge-action="next"]',stage);
    if(previous)previous.onclick=e=>{e.stopPropagation();visitChallenge(challengeIndex-1)};
    if(next)next.onclick=e=>{e.stopPropagation();visitChallenge(challengeIndex+1)};
    const another=q('[data-challenge-action="another"]',stage);
    if(another)another.onclick=e=>{e.stopPropagation();if(challenge?.mode==='standard')generateChallenge(challenge.type)};
  }
  function bindControls(){
    const controls=q('#gd-controls');if(!controls)return;
    qa('[data-ge-workflow]',controls).forEach(button=>button.onclick=()=>{
      const next=button.dataset.geWorkflow;
      controlTab=next==='challenge'?'challenge':next==='export'?'export':'explore';renderControls();
    });
    if(controlTab==='export'){
      qa('[data-ge-export-mode]',controls).forEach(button=>button.onclick=()=>{
        exportMode=button.dataset.geExportMode==='challenge'&&challenge?'challenge':'diagram';exportStatus='';renderControls();
      });
      const response=q('#ge-response-lines',controls);if(response)response.onchange=()=>{
        responseLines=clamp(Math.round(num(response.value,1)),1,4);renderControls();
      };
      const copyImage=q('#ge-copy-image',controls);if(copyImage)copyImage.onclick=()=>exportAction('copy');
      const png=q('#ge-png',controls);if(png)png.onclick=()=>exportAction('png');
      const svgDownload=q('#ge-svg-download',controls);if(svgDownload)svgDownload.onclick=()=>exportAction('svg');
      const print=q('#ge-print',controls);if(print)print.onclick=()=>exportAction('print');
      return;
    }
    const grid=q('#ge-grid-size',controls);if(grid)grid.onchange=()=>{const n=geGridSize(grid.value);if(controlTab==='challenge'&&challengeTab==='standard'){generationGrid=n;return}if(challenge?.mode==='standard')return;if(pts.some(p=>p.x>=n||p.y>=n)){grid.value=String(N);q('#ge-grid-status',controls).textContent='Shape does not fit. Move or clear the outlying vertices first.';return}N=n;generationGrid=n;step=(W-2*pad)/(N-1);undoStack.length=0;redoStack.length=0;drag=null;renderControls();draw()};
    const u=q('#ge-undo',controls);if(u)u.onclick=undo;
    const r=q('#ge-redo',controls);if(r)r.onclick=redo;
    const clear=q('#ge-clear',controls);if(clear)clear.onclick=()=>{if(shapeFrozen()||!pts.length)return;remember();pts=[];selected=-1;draw()};
    if(controlTab!=='challenge')return;
    qa('[data-ge-challenge-tab]',controls).forEach(button=>button.onclick=()=>{
      if(button.dataset.geChallengeTab==='custom')enterCustomChallenge();else{challengeTab='standard';renderControls()}
    });
    qa('[data-ge-challenge-cat]',controls).forEach(button=>button.onclick=()=>{
      challengeCategory=button.dataset.geChallengeCat;
      const first=CHALLENGE_TEMPLATES.find(t=>t.category===challengeCategory);if(first)challengeType=first.id;
      renderControls();
    });
    qa('[data-ge-challenge-type]',controls).forEach(button=>button.onclick=()=>{challengeType=button.dataset.geChallengeType;renderControls()});
    const generate=q('#ge-generate',controls);if(generate)generate.onclick=()=>generateChallenge(challengeType);
    const edit=q('#ge-edit-challenge',controls);if(edit)edit.onclick=enterCustomChallenge;
    const end=q('#ge-clear-challenge',controls);if(end)end.onclick=clearChallenge;
    const reveal=q('#ge-reveal',controls);if(reveal)reveal.onclick=toggleGeoboardReveal;
    qa('[data-gd-rich-action]',controls).forEach(button=>button.onclick=e=>{
      e.preventDefault();const editor=q('#ge-custom-prompt',controls);
      if(editor&&CK&&challenge){
        CK.applyFormat(editor,button.dataset.gdRichAction);
        challenge.promptHtml=CK.sanitiseRichHtml(editor.innerHTML);
        challenge.prompt=CK.plainText(challenge.promptHtml).slice(0,600);
        draw();
      }
    });
    const title=q('#ge-custom-title',controls);if(title)title.oninput=()=>{if(!challenge)return;challenge.title=title.value.slice(0,100);draw()};
    const prompt=q('#ge-custom-prompt',controls);if(prompt)prompt.oninput=()=>{
      if(!challenge||!CK)return;challenge.promptHtml=CK.sanitiseRichHtml(prompt.innerHTML);challenge.prompt=CK.plainText(challenge.promptHtml).slice(0,600);draw();
    };
    const source=q('#ge-custom-answer-source',controls);if(source)source.onchange=()=>setCustomAnswerSource(source.value);
    const answer=q('#ge-custom-answer',controls);if(answer)answer.oninput=()=>{
      if(!challenge)return;challenge.answer=answer.value.slice(0,400);challenge.answerMode='manual';challenge.answerSource='';
      if(challenge.revealed)draw();
    };
  }
  function pointPx(p){
    return{x:pad+p.x*step,y:pad+(N-1-p.y)*step};
  }
  function cutPath(){
    return geCutSegments(pts).map(segment=>segment.map((p,i)=>{const v=pointPx(p);return (i?'L':'M')+v.x+' '+v.y}).join(' ')).join(' ');
  }
  function polyPoints(){
    if(!pts.length)return'';
    const list=pts.map(p=>{const v=pointPx(p);return v.x+','+v.y;});
    if(pts.length>2)list.push(list[0]);
    return list.join(' ');
  }
  function metricText(){
    const vertexText=metricHidden('vertices')?'?':pts.length;
    if(pts.length<2)return'Vertices: '+vertexText+' · Add at least two vertices to measure a length.';
    if(pts.length===2)return'Vertices: '+vertexText+' · Length ≈ '+(metricHidden('length')?'?':segmentLength().toFixed(2)+' units');
    if(CK?.simplePolygon&&!CK.simplePolygon(pts))return 'Vertices: '+vertexText+' · Make a non-crossing polygon to measure area and perimeter.';
    return'Vertices: '+vertexText+' · Perimeter ≈ '+(metricHidden('perimeter')?'?':perimeter().toFixed(2)+' units')+' · Area = '+(metricHidden('area')?'?':area().toFixed(2)+' square units');
  }
  function nearPeg(a,b){return a.x===b.x&&a.y===b.y;}
  function occupied(x,y,except=-1){
    return pts.findIndex((p,i)=>i!==except&&p.x===x&&p.y===y);
  }
  function nearestPeg(e,svg){
    const r=svg.getBoundingClientRect();
    const vx=(e.clientX-r.left)/Math.max(1,r.width)*W;
    const vy=(e.clientY-r.top)/Math.max(1,r.height)*W;
    return{
      x:clamp(Math.round((vx-pad)/step),0,N-1),
      y:clamp((N-1)-Math.round((vy-pad)/step),0,N-1)
    };
  }
  function cutContext(){
    const count=geAxisBuild(challenge.type)?2:geCutCount(challenge.type);
    if(geAllAxes(challenge.type))return pts.length%2?'Tap the other peg on this line.':pts.length?'Draw another line, or check when you have found them all.':'Tap two pegs to draw your first line of symmetry.';
    if(geAxisBuild(challenge.type))return pts.length===2?'Check your line, or drag an endpoint to adjust it.':pts.length?'Tap the other peg on the line.':'Tap a peg to start the line of symmetry.';
    if(pts.length===count)return 'Check your drawing, or drag an endpoint to adjust a cut.';
    if(geSequentialCut(challenge.type))return 'Cut '+(Math.floor(pts.length/2)+1)+' of '+count/2+': '+(pts.length%2?'tap the other endpoint.':'tap a peg to start. Shared endpoints are allowed.');
    if(geJunctionCut(challenge.type))return pts.length<2?(pts.length?'Tap the other boundary peg.':'Tap a boundary peg to start the first cut.'):(pts.length===2?'Start the second cut at a boundary peg or a peg inside the first cut.':'Finish the second cut at its other endpoint.');
    return (geMultiCut(challenge.type)?(pts.length<2?'First cut: ':'Second cut: '):'')+(pts.length%2?'tap the other boundary peg.':'tap a boundary peg to start.');
  }
  function updateGeometry(){
    updateChallengeAnswer();
    const poly=q('[data-ge-poly]',q('#gd-stage'));
    if(poly){if(geSeparateLines(challenge?.type)){poly.setAttribute('d',cutPath());poly.style.fill='none'}else{poly.setAttribute('points',polyPoints());poly.style.fill=pts.length<3?'none':''}}
    qa('[data-ge-vertex]',q('#gd-stage')).forEach(el=>{
      const i=+el.dataset.geVertex,p=pts[i];if(!p)return;
      const v=pointPx(p);
      el.setAttribute('cx',v.x);el.setAttribute('cy',v.y);
      el.dataset.gePos=p.x+','+p.y;
      el.classList.toggle('is-selected',i===selected);
      el.setAttribute('aria-label','Vertex '+String.fromCharCode(65+i)+' at '+p.x+', '+p.y+'. Drag to move.');
    });
    qa('[data-ge-label]',q('#gd-stage')).forEach(el=>{
      const i=+el.dataset.geLabel,p=pts[i];if(!p)return;
      const v=pointPx(p);
      el.setAttribute('x',v.x+11);el.setAttribute('y',v.y-11);
    });
    if(geFindCentre(challenge?.type)&&pts.length){const mark=q('[data-ge-centre]',q('#gd-stage')),v=pointPx(pts[0]),d='M'+(v.x-8)+' '+(v.y-8)+'l16 16 M'+(v.x-8)+' '+(v.y+8)+'l16 -16';mark?.querySelectorAll('path').forEach(n=>n.setAttribute('d',d))}
    const readout=q('#ge-readout');if(readout)readout.textContent=metricText();
    const context=q('#ge-context-text');
    if(context)context.textContent=geFindCentre(challenge?.type)?'Mark the centre of '+(geScaleCentre(challenge.type)?'enlargement':'rotation')+'. Drag or tap another peg to adjust.':geTransformBuild(challenge?.type)?'Join the transformed corners in order. Drag a corner to adjust.':geReflectionBuild(challenge?.type)?'Join the reflected corners in order. Drag a corner to adjust.':geAxisBuild(challenge?.type)||geCutBuild(challenge?.type)?cutContext():selected>=0&&pts[selected]
      ? 'Selected '+String.fromCharCode(65+selected)+' · ('+pts[selected].x+', '+pts[selected].y+')'
      : 'Tap a vertex to select it, or drag it straight to another peg.';
    const del=q('[data-ge-delete]');
    if(del)del.hidden=!(selected>=0&&pts[selected]);
    syncControls();
  }
  function moveVertex(index,x,y,withHistory=true){
    if(shapeFrozen()||!pts[index]||occupied(x,y,index)>=0)return false;
    if(pts[index].x===x&&pts[index].y===y)return false;
    if(withHistory)remember();
    pts[index]={x,y};
    selected=index;
    return true;
  }
  function deleteVertex(index){
    if(shapeFrozen()||index<0||index>=pts.length)return;
    remember();
    if(geSeparateLines(challenge?.type))pts.splice(Math.floor(index/2)*2,2);else pts.splice(index,1);
    selected=-1;
    draw();
  }
  function syncControls(){
    const u=q('#ge-undo'),r=q('#ge-redo'),clear=q('#ge-clear');
    const stageUndo=q('[data-ge-undo-stage]',q('#gd-stage')),stageRedo=q('[data-ge-redo-stage]',q('#gd-stage'));
    const frozen=shapeFrozen();
    if(u)u.disabled=frozen||!undoStack.length;
    if(r)r.disabled=frozen||!redoStack.length;
    if(stageUndo)stageUndo.disabled=frozen||!undoStack.length;
    if(stageRedo)stageRedo.disabled=frozen||!redoStack.length;
    if(clear)clear.disabled=frozen||!pts.length;
  }
  function bindStage(){
    const svg=q('#ge-svg');
    if(shapeFrozen())return;
    if(geSelectDiagrams(challenge?.type)){
      qa('[data-ge-option]',svg).forEach(option=>{
        const toggle=()=>{const i=Number(option.dataset.geOption),p=geSelectionPoint(i),j=occupied(p.x,p.y);remember();if(j>=0)pts.splice(j,1);else pts.push(p);selected=-1;draw();q('[data-ge-option="'+i+'"]',q('#gd-stage'))?.focus({preventScroll:true})};
        option.onclick=toggle;option.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}};
      });
    }
    if(geShadeBuild(challenge?.type)){
      qa('[data-ge-cell]',svg).forEach(cell=>{
        const toggle=()=>{const [x,y]=cell.dataset.geCell.split(',').map(Number);if(challenge.referenceCells.some(p=>p.x===x&&p.y===y))return;remember();const i=occupied(x,y);if(i>=0)pts.splice(i,1);else pts.push({x,y});selected=-1;draw();q('[data-ge-cell="'+x+','+y+'"]',q('#gd-stage'))?.focus({preventScroll:true})};
        cell.onclick=toggle;cell.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}};
      });
    }
    qa('[data-gp]',q('#gd-stage')).forEach(peg=>peg.onclick=()=>{
      const [x,y]=peg.dataset.gp.split(',').map(Number);
      const existing=occupied(x,y);
      if(existing>=0){if(geCanRepeatCutPeg(challenge?.type,pts,{x,y})){remember();pts.push({x,y});selected=pts.length-1;draw();return;}selected=existing;draw();return;}
      if(geFindCentre(challenge?.type)&&pts.length){remember();pts=[{x,y}];selected=0;draw();return;}
      if((geCutBuild(challenge?.type)&&pts.length===geCutCount(challenge.type))||(geAxisBuild(challenge?.type)&&!geAllAxes(challenge?.type)&&pts.length===2)){remember();pts[pts.length-1]={x,y};selected=pts.length-1;draw();return;}
      remember();
      pts.push({x,y});
      selected=pts.length-1;
      draw();
    });
    qa('[data-ge-vertex]',q('#gd-stage')).forEach(vertex=>{
      vertex.onpointerdown=e=>{
        if(e.button!=null&&e.button!==0)return;
        e.stopPropagation();
        const index=+vertex.dataset.geVertex;
        selected=index;
        drag={index,pointerId:e.pointerId,start:copyPts(),moved:false};
        try{vertex.setPointerCapture(e.pointerId)}catch(_){}
        updateGeometry();
      };
      vertex.onpointermove=e=>{
        if(!drag||drag.pointerId!==e.pointerId||drag.index!==+vertex.dataset.geVertex)return;
        const target=nearestPeg(e,svg),p=pts[drag.index];
        if(!p||(p.x===target.x&&p.y===target.y)||occupied(target.x,target.y,drag.index)>=0)return;
        if(!drag.moved){
          remember(drag.start);
          drag.moved=true;
        }
        pts[drag.index]={x:target.x,y:target.y};
        selected=drag.index;
        updateGeometry();
      };
      const finish=e=>{
        if(!drag||drag.pointerId!==e.pointerId||drag.index!==+vertex.dataset.geVertex)return;
        const moved=drag.moved;
        drag=null;
        if(moved)draw();else{
          const index=+vertex.dataset.geVertex,p=pts[index];
          if(e.type==='pointerup'&&geCanRepeatCutPeg(challenge?.type,pts,p)){remember();pts.push({...p});selected=pts.length-1;}else selected=index;
          draw();
        }
      };
      vertex.onpointerup=finish;
      vertex.onpointercancel=finish;
      vertex.onkeydown=e=>{
        const index=+vertex.dataset.geVertex,p=pts[index];if(!p)return;
        if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();deleteVertex(index);return;}
        if((e.key==='Enter'||e.key===' ')&&geCanRepeatCutPeg(challenge?.type,pts,p)){e.preventDefault();remember();pts.push({...p});selected=pts.length-1;draw();return;}
        let x=p.x,y=p.y;
        if(e.key==='ArrowLeft')x--;else if(e.key==='ArrowRight')x++;
        else if(e.key==='ArrowUp')y++;else if(e.key==='ArrowDown')y--;else return;
        e.preventDefault();
        x=clamp(x,0,N-1);y=clamp(y,0,N-1);
        if(moveVertex(index,x,y,true))draw();
      };
    });
    const stageUndo=q('[data-ge-undo-stage]'),stageRedo=q('[data-ge-redo-stage]');
    if(stageUndo)stageUndo.onclick=e=>{e.stopPropagation();undo()};
    if(stageRedo)stageRedo.onclick=e=>{e.stopPropagation();redo()};
    const del=q('[data-ge-delete]');
    if(del)del.onclick=e=>{e.stopPropagation();deleteVertex(selected)};
  }
  function draw(){
    updateChallengeAnswer();
    let grid='';
    if(challenge?.referencePts){for(let i=0;i<N;i++){const a=pad+i*step;grid+='<path d="M'+a+' '+pad+'V'+(W-pad)+' M'+pad+' '+a+'H'+(W-pad)+'" stroke="#bfcaca" stroke-width="1" fill="none" pointer-events="none"/>'}grid+='<'+(geGivenBuild(challenge.type)?'polyline':'polygon')+' points="'+challenge.referencePts.map(p=>{const v=pointPx(p);return v.x+','+v.y}).join(' ')+'" fill="'+(geGivenBuild(challenge.type)?'none':'#c7c7c7')+'" fill-opacity=".65" stroke="#303030" stroke-width="3" data-ge-reference="1" pointer-events="none"/>'}
    const shade=geShadeBuild(challenge?.type);
    if(shade){
      const given=new Set(challenge.referenceCells.map(geCellKey)),added=new Set(pts.map(geCellKey)),frozen=shapeFrozen();
      for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){
        const key=x+','+y,v=pointPx({x,y:y+1}),fixed=given.has(key),marked=added.has(key);
        grid+='<rect x="'+v.x+'" y="'+v.y+'" width="'+step+'" height="'+step+'" fill="'+(fixed?'#657278':marked?'#83c8bc':'#fff')+'" stroke="#9aa9ad" stroke-width="1.2" data-ge-cell="'+key+'" '+(fixed?'data-ge-given-cell="1" ':'')+'role="'+(fixed||frozen?'img':'button')+'" tabindex="'+(fixed||frozen?'-1':'0')+'" '+(fixed||frozen?'':'aria-pressed="'+marked+'" style="cursor:pointer" ')+'aria-label="Row '+(N-1-y)+', column '+(x+1)+(fixed?', given shaded square':marked?', shaded':', unshaded')+'"/>';
      }
    }
    if(challenge?.targetPts)grid+='<polygon points="'+challenge.targetPts.map(p=>{const v=pointPx(p);return v.x+','+v.y}).join(' ')+'" fill="none" stroke="#287b72" stroke-width="3" stroke-dasharray="9 5" data-ge-target="1" pointer-events="none"/>';
    if(challenge?.mirrorPts)grid+='<polyline points="'+challenge.mirrorPts.map(p=>{const v=pointPx(p);return v.x+','+v.y}).join(' ')+'" fill="none" stroke="#495c70" stroke-width="3" stroke-dasharray="9 6" data-ge-mirror="1" pointer-events="none"/>';
    if(!shade)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const v=pointPx({x,y});
      grid+='<circle class="gd-ge-peg" cx="'+v.x+'" cy="'+v.y+'" r="'+Math.min(5,step*.12)+'" pointer-events="none"></circle>';
    }
    let centreMark='';
    if(challenge?.centre||geFindCentre(challenge?.type)&&pts.length){const v=pointPx(challenge.centre||pts[0]),d='M'+(v.x-8)+' '+(v.y-8)+'l16 16 M'+(v.x-8)+' '+(v.y+8)+'l16 -16';centreMark='<g pointer-events="none" data-ge-centre="1"><path d="'+d+'" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="'+d+'" stroke="#182b35" stroke-width="2.5" stroke-linecap="round"/></g>'}
    const hitGrid=shade?'':Array.from({length:N*N},(_,i)=>{const x=i%N,y=Math.floor(i/N),v=pointPx({x,y});return '<circle class="gd-ge-peg-hit" cx="'+v.x+'" cy="'+v.y+'" r="'+Math.min(16,step*.45)+'" fill="transparent" data-gp="'+x+','+y+'"></circle>'}).join('');
    const poly=shade?'':geSeparateLines(challenge?.type)?'<path class="gd-poly" data-ge-poly style="fill:none" d="'+cutPath()+'"/>':'<polyline class="gd-poly" data-ge-poly'+(pts.length<3?' style="fill:none"':'')+' points="'+polyPoints()+'"></polyline>';
    const vertices=shade?'':pts.map((p,i)=>{
      const v=pointPx(p),label=String.fromCharCode(65+i);
      return '<circle class="gd-point gd-ge-vertex'+(i===selected?' is-selected':'')+'" data-ge-vertex="'+i+'" data-ge-pos="'+p.x+','+p.y+'" tabindex="'+(shapeFrozen()?'-1':'0')+'" role="'+(shapeFrozen()?'img':'button')+'" aria-label="Vertex '+label+' at '+p.x+', '+p.y+(shapeFrozen()?'. Fixed for this challenge.':'. Drag to move.')+'" cx="'+v.x+'" cy="'+v.y+'" r="10"></circle>'+
        (geSymmetryBuild(challenge?.type)||geTransform(challenge?.type)||geCutBuild(challenge?.type)?'':'<text class="gd-ge-label" pointer-events="none" data-ge-label="'+i+'" x="'+(v.x+11)+'" y="'+(v.y-11)+'">'+label+'</text>');
    }).join('');
    const banner=challenge&&CK?CK.bannerHtml(challenge,{label:'Geoboard challenge',pupil:(geOpenBuild(challenge.type)?CK.pupilSpec('model',{hint:geFindCentre(challenge.type)?'Tap one peg to mark the centre of '+(geScaleCentre(challenge.type)?'enlargement':'rotation')+'. Tap a different peg to move it.':geTransformBuild(challenge.type)?'Tap the transformed corners in boundary order.':geSelectDiagrams(challenge.type)?'Tap each correct option to tick it. Tap again to deselect.':geShadeBuild(challenge.type)?'Tap an empty square to shade it. Tap it again to remove shading.':geAllAxes(challenge.type)?'Tap two pegs for each line. Check when you have found them all.':geAxisBuild(challenge.type)?'Tap two pegs on a line of symmetry.':geReflectionBuild(challenge.type)?'Tap the reflected corners in boundary order.':geSequentialCut(challenge.type)?'Draw '+geCutCount(challenge.type)/2+' separate straight cuts. Tap a previous endpoint again to share it.':geJunctionCut(challenge.type)?'Draw a boundary-to-boundary cut, then join a boundary peg to a peg inside that cut.':geSharedCut(challenge.type)?'Tap two boundary pegs for each cut. Tap a previous endpoint again to share it.':geMultiCut(challenge.type)?'Tap two boundary pegs for the first cut, then two different pegs for the second.':geCutBuild(challenge.type)?'Tap two boundary pegs to draw one cut, then check.':'Tap pegs in boundary order, then check your drawing.',ready:()=>geFindCentre(challenge.type)?pts.length===1:geSelectDiagrams(challenge.type)||geShadeBuild(challenge.type)?pts.length>0:geAllAxes(challenge.type)?pts.length>=2&&pts.length%2===0:geAxisBuild(challenge.type)?pts.length===2:geReflectionBuild(challenge.type)||geTransformBuild(challenge.type)?pts.length>=3:geCutBuild(challenge.type)?pts.length===geCutCount(challenge.type):challenge.type==='build-area-perimeter'?pts.length>=3:pts.length===(challenge.type==='build-triangle-property'?3:4),check:()=>geOpenCheck(pts,challenge,N),feedback:()=>geOpenFeedback(pts,challenge,N)}):geTransformDescribe(challenge.type)?CK.pupilSpec('choice',{choices:challenge.choices,expected:challenge.expectedChoice}):geAxisJudge(challenge.type)?CK.pupilSpec('choice',{choices:['Yes','No'],expected:challenge.expectedChoice}):challenge.type==='equal-area-rectangle'?CK.pupilSpec('model',{hint:'Tap four grid points in order to draw your rectangle, then check.',ready:()=>pts.length===4,check:()=>geEqualRectangle(pts,challenge,N)}):challenge.type==='build-area'?CK.pupilSpec('model',{check:()=>CK.simplePolygon(pts)&&Math.abs(area()-challenge.targetArea)<1e-8}):challenge.type==='area-perimeter-units'?CK.pupilSpec('choice',{choices:['Yes','No'],expected:'No',explain:true}):(challenge.type==='perimeter-area'||challenge.answerSource==='perimeter-area')?CK.pupilSpec('metrics'):CK.pupilSpec('unit',{unit:challenge.type==='find-area'?'square units':'units'})),actions:challenge.mode==='standard'?[{action:'previous',label:'Previous',disabled:challengeIndex<=0},{action:'next',label:'Next',disabled:challengeIndex>=challengeHistory.length-1},{action:'another',label:'Another like this'},{action:'end',label:'Back to setup'}]:[{action:'end',label:'End challenge'}]}):'';
    q('#gd-stage').innerHTML=banner+'<div class="gd-vis gd-geo gd-geoboard-direct">'+
      (geSelectDiagrams(challenge?.type)?(()=>{const svg=geSelectionGraphic(challenge,pts,{interactive:!shapeFrozen(),teacher:!!challenge.revealed});svg.id='ge-svg';return svg.outerHTML})():'<svg id="ge-svg" viewBox="0 0 '+W+' '+W+'" role="img" aria-label="Interactive geoboard '+N+' by '+N+' pins">'+grid+poly+hitGrid+vertices+centreMark+'</svg>')+
      (shapeFrozen()?'':'<div class="gd-ge-context"><span id="ge-context-text">'+(geFindCentre(challenge?.type)?'Mark the centre of '+(geScaleCentre(challenge.type)?'enlargement':'rotation')+'. Drag or tap another peg to adjust.':geTransformBuild(challenge?.type)?'Join the transformed corners in order. Drag a corner to adjust.':geSelectDiagrams(challenge?.type)?'Select all correct options, then check.':shade?'Tap squares to add or remove shading. Given squares stay fixed.':geReflectionBuild(challenge?.type)?'Join the reflected corners in order. Drag a corner to adjust.':geAxisBuild(challenge?.type)||geCutBuild(challenge?.type)?cutContext():selected>=0&&pts[selected]?'Selected '+String.fromCharCode(65+selected)+' · ('+pts[selected].x+', '+pts[selected].y+')':(shapeFrozen()?'The given shape is fixed for this challenge.':'Tap a peg to add a vertex. Drag an existing vertex to reshape the polygon.'))+'</span><div class="gd-context-actions">'+
        '<button type="button" class="gd-context-history" data-ge-undo-stage'+(!undoStack.length?' disabled':'')+'>Undo</button>'+
        '<button type="button" class="gd-context-history" data-ge-redo-stage'+(!redoStack.length?' disabled':'')+'>Redo</button>'+
        '<button type="button" class="gd-context-delete" data-ge-delete'+(selected>=0&&pts[selected]?'':' hidden')+'>'+(geAllAxes(challenge?.type)?'Delete line':geMultiCut(challenge?.type)?'Delete cut':'Delete vertex')+'</button>'+
      '</div></div>')+
      (challenge?.mode!=='standard'?'<div class="gd-readout" id="ge-readout">'+metricText()+'</div>':'')+
    '</div>';
    bindStage();
    bindChallengeStageActions();
    syncControls();
  }

  setPanels(controlsHtml(),'');
  bindControls();
  draw();
  G.publishingLive=()=>{if(challenge&&challenge.mode!=='custom')return null;return G.publishing.captureLiveDiagram(pupil=>geoboardExportSvg({pupil}),challenge,responseLines)};
  G.lessonState?.register('geoboard',()=>({diagram:teachingSnapshot(),challenge,beforeChallenge,pupil:CK?.capturePupil?.(challenge),controlTab,challengeTab,challengeCategory,challengeType,exportMode,responseLines,generationGrid,challengeHistory:historySnapshot()}),saved=>{
    restoreTeachingSnapshot(saved.diagram);generationGrid=geGridSize(saved.generationGrid??saved.diagram?.gridSize);challenge=saved.challenge?CK.normalise(saved.challenge):null;beforeChallenge=saved.beforeChallenge||null;
    if(Object.prototype.hasOwnProperty.call(saved,'controlTab'))controlTab=saved.controlTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeTab'))challengeTab=saved.challengeTab;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeCategory'))challengeCategory=saved.challengeCategory;
    if(Object.prototype.hasOwnProperty.call(saved,'challengeType'))challengeType=saved.challengeType;
    if(Object.prototype.hasOwnProperty.call(saved,'exportMode'))exportMode=saved.exportMode;
    if(Object.prototype.hasOwnProperty.call(saved,'responseLines'))responseLines=saved.responseLines;
    CK?.restorePupil?.(challenge,saved.pupil);restoreHistory(saved.challengeHistory);renderControls();draw();
  });

}

function mcSvgEl(name,attrs={},text=''){
const el=document.createElementNS('http://www.w3.org/2000/svg',name);
Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));
if(text!==''&&text!=null)el.textContent=String(text);
return el;
}
function appendEquationSvg(svg,qn,tokens,metrics,font,x,y,width,align='center'){
 const N=G.numberChallenges;
 const weights=tokens.map(v=>metrics.width(v,qn)),gap=.18*font,total=metrics.rowWidth(tokens,qn)*font;
 let xx=align==='left'?x:x+(width-total)/2;
 tokens.forEach((v,i)=>{
   const w=weights[i]*font;
   const f=N.parseFractionToken(v),hole=String(v).match(/^\?\/(\d+)$/);
   if(hole||f){
     const whole=f?.whole||'',fw=whole?whole.length*.7*font:0,cx=xx+fw+(w-fw)/2,barY=y-font*.32,fs=font*.69;
     if(whole)svg.appendChild(mcSvgEl('text',{x:xx+fw/2,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':font,'font-weight':700,fill:'#24343b'},whole));
     const barW=hole?Math.min(w,font*1.6):Math.max(fs*.9,Math.max(f.n.length,f.d.length)*fs*.68);
     if(hole)svg.appendChild(mcSvgEl('rect',{x:cx-barW/2,y:barY-font*.86,width:barW,height:font*.78,rx:font*.08,fill:'#fff',stroke:'#48666b','stroke-width':1.6}));
     else svg.appendChild(mcSvgEl('text',{x:cx,y:barY-font*.16,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':fs,'font-weight':700,fill:'#24343b'},f.n));
     svg.appendChild(mcSvgEl('line',{x1:cx-barW/2,y1:barY,x2:cx+barW/2,y2:barY,stroke:'#24343b','stroke-width':Math.max(1,font*.045)}));
     svg.appendChild(mcSvgEl('text',{x:cx,y:barY+font*.7,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':fs,'font-weight':700,fill:'#24343b'},hole?hole[1]:f.d));
   }else if(v==='?')svg.appendChild(mcSvgEl('rect',{x:xx,y:y-font*.86,width:w,height:font*1.16,rx:font*.12,fill:'#fff',stroke:'#48666b','stroke-width':1.6}));
   else svg.appendChild(mcSvgEl('text',{x:xx+w/2,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':font,'font-weight':700,fill:'#24343b'},v));
   xx+=w+gap;
 });
}
function numberChallengeSvg(challenge){
 const N=G.numberChallenges;
 const metrics=N.equationMetrics([challenge]),rows=metrics.rows(challenge),W=960,compact=G.exportTools?.isDocumentCardLayout?.(),step=compact?82:114,H=compact?rows.length*step+8:rows.length*114+54;
 const svg=mcSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Unanswered arithmetic question'});
 svg.appendChild(mcSvgEl('rect',{width:W,height:H,fill:'#fff'}));
 const font=Math.min(rows.some(row=>row.some(v=>N.parseFractionToken(v)||/^\?\/\d+$/.test(v)))?(compact?42:48):(compact?44:56),880/metrics.maxUnits);
 rows.forEach((row,i)=>appendEquationSvg(svg,challenge,row,metrics,font,40,(compact?59:85)+i*step,W-80));
 return svg;
}
function arithmeticPaper(question,workingLines=0,teacher=false){
 const N=G.numberChallenges,X=G.exportTools;
 const hasHole=question.tiles.some(N.equationMetrics([question]).isHole);
 const prompt=question.prompt+(question.kind==='choice'&&question.choices?.length?' Choose: '+question.choices.join(' / ')+'.':'');
 return X.composeWorksheetCardSvg(numberChallengeSvg(question),{title:N.titles[question.type],prompt,responseLabel:teacher?'Answer':workingLines?(hasHole?'Working':'Answer / working'):'Answer',responseMode:workingLines?'lines':hasHole?'none':'box',responseLines:workingLines||1,paperStyle:'plain',compactEquation:true,answer:question.answer,showAnswer:teacher});
}
if(G.publishing)G.publishing.register('maths-canvas',{
 label:'Arithmetic',
 types:model=>G.numberChallenges.available(model.numberSettings||{},model.difficulty||'medium').flatMap(g=>g.ids.map(id=>({id,label:G.numberChallenges.titles[id]}))),
 title:item=>item.kind==='challenge'?G.numberChallenges.titles[item.data.type]:'Number & symbol tiles',
 signature:q=>q.targetRule?'target:'+q.targetRule.numbers.slice().sort((a,b)=>a-b).join(',')+'='+q.targetRule.target:JSON.stringify(q.tiles),
 recipe:(model,type)=>({type,settings:G.numberChallenges.settings(model.numberSettings||{},model.difficulty),difficulty:model.difficulty||'medium',workingLines:[0,2,4].includes(model.workingLines)?model.workingLines:0}),
 generate(recipe,rng){const N=G.numberChallenges,ids=N.available(recipe.settings,recipe.difficulty).flatMap(g=>g.ids);if(!ids.length)throw Error('No compatible arithmetic questions.');const type=recipe.type==='all'?ids[Math.min(ids.length-1,Math.floor(rng()*ids.length))]:recipe.type;if(!ids.includes(type))throw Error('This question type is not available under the selected rules.');return N.generate(type,recipe.difficulty,rng,recipe.settings)},
 capture(model,staticSvg){
  const questions=model.batch?.length>1?model.batch.map(x=>x.question):model.challenge?[model.challenge]:[];
  if(!questions.length){if(!staticSvg)throw Error('The current canvas is not ready.');return [G.publishing.record('maths-canvas','diagram',{svg:staticSvg})]}
  return questions.map(q=>G.publishing.record('maths-canvas','challenge',{...q,revealed:false},{...this.recipe(model,q.type),settings:q.settings||this.recipe(model,q.type).settings,difficulty:q.level||model.difficulty||'medium'}));
 },
 render(item,teacher){if(item.kind==='diagram')return new DOMParser().parseFromString(item.data.svg,'image/svg+xml').documentElement;return arithmeticPaper(item.data,item.recipe?.workingLines||0,teacher)}
});
function mathsCanvas(){
const I=G.interaction,CK=G.challengeKit,X=G.exportTools,N=G.numberChallenges;
if(!I){q('#gd-stage').innerHTML='<p class="gd-empty">The interactive canvas could not start.</p>';return;}
let tiles=[],next=1,grid=true,colourOpen=false,addOpen=false,combineOpen=false,splitOpen=false,controller=null;
let workflow='build',taskTitle='Number tiles task',taskPrompt='',exportMode='canvas',responseLines=2,exportStatus='';
let challenge=null,difficulty='medium',numberSettings=N.settings({},difficulty),generationError='';
let questionCount=1,setLayout='auto',batch=[],batchScope='',batchType='',curriculumProfile='custom',workingLines=0;
const colours=['#cbe7e2','#f6cf79','#cfe0f6','#efcfd9','#dbcff2','#d5ead2','#f3d7c4','#ffffff'];
function textColour(hex){const h=String(hex||'').replace('#','');if(!/^[0-9a-f]{6}$/i.test(h))return '#24343b';const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return (r*299+g*587+b*114)/1000>155?'#24343b':'#ffffff'}
function stateSnapshot(){return{tiles:JSON.parse(JSON.stringify(tiles)),next,grid}}
function restoreState(value){tiles=Array.isArray(value?.tiles)?JSON.parse(JSON.stringify(value.tiles)):[];next=Math.max(1,num(value?.next,1),...tiles.map(t=>Number(t.id)+1||1));grid=value?.grid!==false;colourOpen=false;combineOpen=false;splitOpen=false}
function selectedTile(id){return tiles.find(t=>String(t.id)===String(id))||null}
function numericTile(item){if(!item||item.symbol)return null;const raw=String(item.text??'').trim();if(!/^-?\d+(?:\.\d+)?$/.test(raw))return null;const value=Number(raw);return Number.isFinite(value)?value:null}
function niceNumber(value){const n=Math.round(Number(value)*1000)/1000;return String(n)}

function tileMarkup(t,selectedId){const selected=String(t.id)===String(selectedId),locked=!!t.locked;return '<div class="gd-tile gd-object-tile'+(t.symbol?' symbol':'')+(selected?' is-selected':'')+(locked?' is-locked':'')+'" data-gd-object="'+t.id+'" role="button" tabindex="0" aria-selected="'+(selected?'true':'false')+'" aria-label="'+esc(t.text)+(locked?' locked':'')+'" style="left:'+t.x+'px;top:'+t.y+'px;--gd-tile-fill:'+t.color+';--gd-tile-ink:'+textColour(t.color)+'">'+esc(t.text)+(locked?'<span class="gd-tile-lock" aria-hidden="true">⌑</span>':'')+'</div>'}
function railMarkup(selected,meta){
const undo=I.toolButton('undo','undo','Undo','',!meta?.canUndo);
const redo=I.toolButton('redo','redo','Redo','',!meta?.canRedo);
const gridButton=I.toolButton('grid','grid',grid?'Turn grid off':'Turn grid on',grid?'is-active':'',false);
const addButton=I.toolButton('add','plus','Add tile',addOpen?'is-active':'',false);
let object='';
if(selected){
const numeric=numericTile(selected)!=null;
object=I.toolButton('duplicate','duplicate','Duplicate tile','',false)+
(numeric?I.toolButton('combine','combine','Combine (+) with another number tile',combineOpen?'is-active':'',selected.locked):'')+
(numeric?I.toolButton('split','split','Split into equal-value tiles',splitOpen?'is-active':'',selected.locked):'')+
I.toolButton('colour','colour','Change tile colour',colourOpen?'is-active':'',selected.locked)+
I.toolButton('lock',selected.locked?'unlock':'lock',selected.locked?'Unlock tile':'Lock tile',selected.locked?'is-active':'',false)+
I.toolButton('delete','delete','Delete tile','is-danger',selected.locked);
}
const swatches=selected&&colourOpen&&!selected.locked?'<div class="gd-object-colours" role="group" aria-label="Tile colour">'+colours.map(col=>'<button type="button" data-gd-colour="'+col+'" aria-label="Use '+col+'" style="--swatch:'+col+'"></button>').join('')+'</div>':'';
const embedded=document.documentElement.classList.contains('gd-embed-page');
const palette=(addOpen||embedded)?'<div class="gd-mc-stage-palette"'+(embedded?' id="mc-board-palette" hidden':'')+' role="group" aria-label="Add a maths tile">'+(!embedded?'<button type="button" class="gd-mc-palette-close" data-gd-action="close-tiles" aria-label="Close tile palette">×</button>':'')+
  ['1','2','3','4','5','10','100'].map(x=>'<button type="button" data-gd-action="add-tile" data-mc-value="'+x+'">'+x+'</button>').join('')+
  ['+','−','×','÷','=','<','>','?'].map(x=>'<button type="button" class="is-symbol" data-gd-action="add-tile" data-mc-value="'+x+'" data-mc-symbol="true">'+x+'</button>').join('')+
  '</div>':'';
let transform='';
if(selected&&combineOpen){
  const others=tiles.filter(t=>t!==selected&&numericTile(t)!=null&&!t.locked);
  transform='<div class="gd-mc-transform-palette" role="group" aria-label="Combine number tiles"><strong>Combine '+esc(selected.text)+' + …</strong>'+(others.length?others.map(t=>'<button type="button" data-gd-action="combine-with" data-mc-other="'+t.id+'">'+esc(t.text)+'</button>').join(''):'<small>Add another number tile first.</small>')+'</div>';
}else if(selected&&splitOpen){
  const value=numericTile(selected),parts=[2,3,4,5].filter(p=>Number.isInteger(value/p));
  transform='<div class="gd-mc-transform-palette" role="group" aria-label="Split number tile"><strong>Split '+esc(selected.text)+' into</strong>'+(parts.length?parts.map(p=>'<button type="button" data-gd-action="split-into" data-mc-parts="'+p+'">'+p+' equal tiles</button>').join(''):'<small>No exact split into 2–5 equal whole-number tiles.</small>')+'</div>';
}
return '<div class="gd-object-ui"><div class="gd-object-rail'+(selected?' is-engaged':'')+'" aria-label="Canvas tools">'+addButton+'<span class="gd-object-separator"></span>'+object+(object?'<span class="gd-object-separator"></span>':'')+undo+redo+gridButton+'</div>'+swatches+palette+transform+'</div>'
}
function taskPreview(){
if(workflow!=='task')return'';
const title=String(taskTitle||'').trim(),prompt=String(taskPrompt||'').trim();
if(!title&&!prompt)return'';
return '<div class="gd-mc-task-preview">'+(title?'<strong>'+esc(title)+'</strong>':'')+(prompt?'<span>'+esc(prompt)+'</span>':'')+'</div>';
}
function generateNumberChallenge(type,scope=CK.nativeScope?.('mc')||''){
 if(!N)return;
 try{
   const groups=N.available(numberSettings,difficulty),ids=scope==='all'?groups.flatMap(g=>g.ids):scope.startsWith('category:')?groups.find(g=>g.id===scope.slice(9))?.ids||[]:[type];
   if(questionCount>1){
     const questions=N.generateSet(ids,questionCount,difficulty,Math.random,numberSettings);
     batch=questions.map(question=>({question,value:'',correct:false,revealed:false,feedback:''}));
     batchScope=scope;batchType=type;challenge=CK.normalise(questions[0]);
   }else{challenge=CK.normalise(N.generate(type,difficulty,Math.random,numberSettings));batch=[];batchScope='';batchType=''}
   generationError='';workflow='challenge';exportMode='challenge';
 }catch(e){generationError=e.message||'Unable to generate a question with these settings.'}
 renderControls();controller?.refresh();
}
function exitNumberChallenge(){challenge=null;batch=[];batchScope='';batchType='';generationError='';workflow='build';exportMode='canvas';renderControls();controller?.refresh()}
function batchCols(){return setLayout==='one'?1:setLayout==='two'?2:batch.length>=4?2:1}
function batchRows(question){const rows=[[]];for(const token of question.tiles){if(token===' ; ')rows.push([]);else rows.at(-1).push(token)}return rows}
function mathFractionHtml(v,unknownHtml){
 const hole=String(v).match(/^\?\/(\d+)$/),f=N.parseFractionToken(v);
 if(hole)return '<span class="gd-mc-fraction gd-mc-fraction-hole"><span class="gd-mc-frac-stack"><span class="gd-mc-frac-num">'+unknownHtml+'</span><span class="gd-mc-frac-den">'+esc(hole[1])+'</span></span></span>';
 if(!f)return null;
 return '<span class="gd-mc-fraction">'+(f.whole?'<span class="gd-mc-mixed-whole">'+esc(f.whole)+'</span>':'')+'<span class="gd-mc-frac-stack"><span class="gd-mc-frac-num">'+esc(f.n)+'</span><span class="gd-mc-frac-den">'+esc(f.d)+'</span></span></span>';
}
function equationTokenHtml(v,unknownHtml){
 if(v==='?')return unknownHtml;
 return mathFractionHtml(v,unknownHtml)||'<span class="gd-number-equation-token'+(/^[+−×÷=<>R]$/.test(v)?' is-operator':/^[()]$/.test(v)?' is-bracket':'')+'">'+esc(v)+'</span>';
}
function numberPupilSpec(qn){
 return CK.pupilSpec(qn.kind,qn.kind==='target-expression'?{question:qn,hint:'Enter an expression'}:qn.choices?{choices:qn.choices}:{hint:qn.kind?.startsWith('fraction')?'e.g. 2/3':'Number'});
}
function batchMarkup(){
 const shown=batch.some(item=>item.revealed),done=batch.filter(item=>item.correct).length,metrics=N.equationMetrics(batch.map(item=>item.question));
 const cards=batch.map((item,i)=>{
   const qn=item.question,locked=item.correct||item.revealed,display=item.revealed?qn.answer:item.value,choice=qn.kind==='choice',target=qn.kind==='target-expression',label='Answer to question '+(i+1);
   const answer=choice?'<select class="gd-mc-set-answer '+(qn.tiles.includes('?')?'is-symbol-answer':'is-word-answer')+'" aria-label="'+label+'" data-mc-set-value="'+i+'"'+(locked?' disabled':'')+'><option value="">?</option>'+qn.choices.map(v=>'<option value="'+esc(v)+'"'+(display===v?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>':'<input type="text" inputmode="none" data-gd-keypad="'+esc(target?'target-expression':qn.kind?.startsWith('fraction')?qn.kind:'number')+'" class="gd-mc-set-answer '+(target?'is-target-answer':qn.kind?.startsWith('fraction')?'is-fraction-answer':'is-number-answer')+'" aria-label="'+label+'" data-mc-set-value="'+i+'" autocomplete="off" maxlength="'+(target?100:24)+'" value="'+esc(display)+'" placeholder="?"'+(locked?' disabled':'')+'>';
   const hasHole=qn.tiles.some(metrics.isHole);
   const equations=batchRows(qn).map(row=>'<div class="gd-number-equation">'+row.map(v=>equationTokenHtml(v,answer)).join('')+'</div>').join('');
   return '<article class="gd-mc-set-card nl-challenge-solve'+(item.correct?' is-correct':item.revealed?' is-revealed':'')+'"><div class="gd-mc-set-card-head"><strong class="gd-mc-set-index">'+(i+1)+'.</strong><span>'+esc(N.titles[qn.type])+'</span><span class="gd-mc-set-feedback" role="status" aria-live="polite">'+esc(item.feedback||(item.revealed?'Answer shown':''))+'</span></div><div class="gd-mc-set-equations">'+(target?'<div class="gd-mc-target-rules">'+esc(qn.prompt)+'</div>':'')+equations+'</div><div class="gd-mc-set-card-foot">'+(!hasHole?answer:'')+'<button type="button" class="gd-btn gd-mc-set-check" data-challenge-check data-mc-set-check="'+i+'"'+(!item.value.trim()||locked?' disabled':'')+'>Check</button></div></article>';
 }).join('');
 return '<div class="gd-mc-set"><div class="gd-challenge-banner gd-mc-set-header" data-challenge-mode="standard"><div><strong>'+batch.length+' questions</strong> <span class="gd-mc-set-progress">'+done+' / '+batch.length+' correct</span></div><div class="gd-challenge-actions"><button type="button" class="gd-challenge-action" data-mc-new-set>New set</button><button type="button" class="gd-challenge-action" data-mc-layout-toggle>'+(batchCols()===1?'Two columns':'One column')+'</button><button type="button" class="gd-challenge-reveal" data-board-action="reveal"'+(done===batch.length?' hidden':'')+'>'+(shown?'Hide answers':'Reveal answers')+'</button><button type="button" class="gd-challenge-action" data-challenge-action="end">Exit challenge</button></div></div>'+(generationError?'<p class="gd-number-error" role="status">'+esc(generationError)+'</p>':'')+'<div class="gd-mc-set-grid" data-columns="'+batchCols()+'" style="--mc-equation-units:'+metrics.maxUnits+';--mc-number-width:'+metrics.numberWidth+'em;--mc-fraction-width:'+metrics.fractionWidth+'em;--mc-symbol-width:'+metrics.symbolWidth+'em">'+cards+'</div></div>';
}
function bindBatch(stage){
 const refresh=()=>controller.refresh();
 q('[data-mc-new-set]',stage).onclick=()=>generateNumberChallenge(batchType,batchScope);
 q('[data-mc-layout-toggle]',stage).onclick=()=>{setLayout=batchCols()===1?'two':'one';renderControls();refresh()};
 q('[data-challenge-action="end"]',stage).onclick=exitNumberChallenge;
 q('[data-board-action="reveal"]',stage).onclick=()=>{const show=!batch.some(item=>item.revealed);batch.forEach(item=>{if(!item.correct){item.revealed=show;item.feedback=''}});refresh()};
 qa('[data-mc-set-value]',stage).forEach(el=>{const i=Number(el.dataset.mcSetValue),item=batch[i];const update=()=>{item.value=el.value;item.feedback='';const card=el.closest('.gd-mc-set-card');q('[data-mc-set-check]',card).disabled=!item.value.trim();q('.gd-mc-set-feedback',card).textContent=''};el.oninput=update;el.onchange=update;el.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();q('[data-mc-set-check]',el.closest('.gd-mc-set-card')).click()}}});
 qa('[data-mc-set-check]',stage).forEach(el=>el.onclick=()=>{const item=batch[Number(el.dataset.mcSetCheck)];if(!item||item.correct||item.revealed||!item.value.trim())return;item.correct=CK.pupilAnswerCorrect(numberPupilSpec(item.question),[item.value],item.question.answer);item.feedback=item.correct?'Correct ✓':'Try again';refresh()});
}
function challengeMarkup(){
 const spec=numberPupilSpec(challenge);
 const banner=CK.bannerHtml(challenge,{pupil:spec,actions:[{action:'another',label:'Another'},{action:'end',label:'Exit challenge'}]});
 const metrics=N.equationMetrics([challenge]);
 return (generationError?'<p class="gd-number-error" role="status">'+esc(generationError)+'</p>':'')+banner+'<div class="gd-number-task-rows gd-number-equations gd-mc-single-equations" style="--mc-equation-units:'+metrics.maxUnits+';--mc-number-width:'+metrics.numberWidth+'em;--mc-fraction-width:'+metrics.fractionWidth+'em;--mc-symbol-width:'+metrics.symbolWidth+'em">'+metrics.rows(challenge).map(row=>'<div class="gd-number-equation">'+row.map(v=>equationTokenHtml(v,'<span class="gd-number-equation-token is-unknown '+(challenge.kind==='target-expression'?'is-target-answer':challenge.kind==='choice'?'is-symbol-answer':challenge.kind?.startsWith('fraction')?'is-fraction-answer':'is-number-answer')+(challenge.revealed?' is-revealed':'')+'">'+esc(challenge.revealed?challenge.answer:'?')+'</span>')).join('')+'</div>').join('')+'</div>';
}
function draw(selectedId,meta){
 if(challenge){q('#gd-stage').innerHTML=batch.length>1?batchMarkup():challengeMarkup();return}
const selected=selectedTile(selectedId);
q('#gd-stage').innerHTML=(generationError?'<p class="gd-number-error" role="status">'+esc(generationError)+'</p>':'')+taskPreview()+'<div class="gd-vis gd-object-workspace"><div class="gd-object-canvas-wrap"><div class="gd-canvas gd-object-canvas'+(grid?' has-grid':'')+'" id="mc-canvas" data-gd-canvas-bg tabindex="0" aria-label="Maths canvas. Tap a tile to select it and drag to move it.">'+tiles.map(t=>tileMarkup(t,selectedId)).join('')+'</div>'+railMarkup(selected,meta)+'</div><div class="gd-object-hint">'+(selected?(selected.locked?'Tile locked · use the lock icon to move or edit it again.':'Drag to move · the side tools duplicate, colour, lock or delete it.'):'Use + to add a common tile, then drag tiles directly around the board. Custom tile text stays in Tools.')+'</div></div>'
}
function constrainTile(item,x,y,element,canvas){const el=element||canvas.querySelector('[data-gd-object="'+item.id+'"]');const w=el?.offsetWidth||52,h=el?.offsetHeight||52;return{x:clamp(x,0,Math.max(0,canvas.clientWidth-w)),y:clamp(y,0,Math.max(0,canvas.clientHeight-h))}}
function duplicateTile(item){const canvas=q('#mc-canvas'),copy={...item,id:next++,locked:false};const w=canvas?.clientWidth||700,h=canvas?.clientHeight||420;copy.x=clamp((Number(item.x)||0)+40,0,Math.max(0,w-70));copy.y=clamp((Number(item.y)||0)+40,0,Math.max(0,h-60));tiles.push(copy);return copy}
function add(text,symbol=false){let id=null;colourOpen=false;combineOpen=false;splitOpen=false;controller.mutate(()=>{id=next++;const canvas=q('#mc-canvas'),width=canvas?.clientWidth||700,cols=Math.max(1,Math.floor(Math.max(80,width-40)/80)),i=tiles.length,x=20+(i%cols)*80,y=20+Math.floor(i/cols)*80;tiles.push({id,text,x,y,symbol,locked:false,color:symbol?'#f6cf79':'#cbe7e2'})});controller.select(id)}
function combineTiles(source,other){
if(!source||!other||source===other||source.locked||other.locked)return;
const a=numericTile(source),b=numericTile(other);if(a==null||b==null)return;
const keep=source.id;controller.mutate(()=>{source.text=niceNumber(a+b);source.symbol=false;source.x=Math.min(Number(source.x)||0,Number(other.x)||0);source.y=Math.min(Number(source.y)||0,Number(other.y)||0);tiles=tiles.filter(t=>t!==other);combineOpen=false;splitOpen=false;colourOpen=false;addOpen=false});controller.select(keep)
}
function splitTile(item,parts){
const value=numericTile(item),count=clamp(Math.round(num(parts,2)),2,5);if(value==null||item.locked||!Number.isInteger(value/count))return;
const piece=value/count,keep=item.id,canvas=q('#mc-canvas'),width=canvas?.clientWidth||700,height=canvas?.clientHeight||420;
controller.mutate(()=>{
  item.text=niceNumber(piece);combineOpen=false;splitOpen=false;colourOpen=false;addOpen=false;
  for(let i=1;i<count;i++)tiles.push({...item,id:next++,locked:false,x:clamp((Number(item.x)||0)+i*62,0,Math.max(0,width-60)),y:clamp((Number(item.y)||0)+(i%2)*62,0,Math.max(0,height-60))});
});controller.select(keep)
}
function workflowTabs(){
return '<div class="gd-row gd-mc-workflow-tabs" role="tablist" aria-label="Number and symbol tiles workflow">'+
'<button class="gd-btn'+(workflow==='build'?' gd-btn--primary':'')+'" type="button" data-mc-workflow="build">Build</button>'+
'<button class="gd-btn'+(workflow==='task'?' gd-btn--primary':'')+'" type="button" data-mc-workflow="task">Task</button>'+(N?'<button class="gd-btn'+(workflow==='challenge'?' gd-btn--primary':'')+'" type="button" data-mc-workflow="challenge">Challenge</button>':'')+
'<button class="gd-btn'+(workflow==='export'?' gd-btn--primary':'')+'" type="button" data-mc-workflow="export">Export / reuse</button></div>';
}
function buildControlsHtml(){
return '<p class="gd-section-title">Add tiles</p><div class="gd-canvas-tools">'+['1','2','3','4','5','10','100'].map(x=>'<button class="gd-btn gd-palette-tile" type="button" data-mc-add="'+x+'">'+x+'</button>').join('')+'</div>'+
'<div class="gd-canvas-tools">'+['+','−','×','÷','=','<','>','?'].map(x=>'<button class="gd-btn gd-palette-tile is-symbol" type="button" data-mc-sym="'+x+'">'+x+'</button>').join('')+'</div>'+
field('Custom tile','<div class="gd-row"><input class="gd-input" id="mc-custom" placeholder="e.g. 24"><button class="gd-btn" type="button" id="mc-add">Add</button></div>')+
btn('Clear canvas','mc-clear')+
'<p class="gd-help">Tap to add a tile, then work directly on the board. Select a tile for duplicate, colour, lock and delete. On a keyboard: arrows nudge, Delete removes, Ctrl/Cmd+D duplicates, Ctrl/Cmd+Z undoes.</p>';
}
function taskControlsHtml(){
return '<div class="nl-panel-title"><div><strong>Create a pupil task</strong><span>Use the current canvas arrangement as the starting model.</span></div></div>'+
field('Task title','<input class="gd-input" id="mc-task-title" maxlength="100" value="'+esc(taskTitle)+'" placeholder="e.g. Make the equation true">')+
field('Pupil instructions','<textarea class="gd-textarea gd-mc-task-prompt" id="mc-task-prompt" rows="5" maxlength="500" placeholder="What should pupils do with this starting layout?">'+esc(taskPrompt)+'</textarea>')+
'<p class="gd-help">The canvas stays live while you write the task, so you can arrange, lock and colour the exact starting layout pupils should receive.</p>';
}
function numberSetLayout(){
 const cols=batchCols(),W=960,pad=28,gap=26,cellW=(W-pad*2-gap*(cols-1))/cols,rowHeights=[],metrics=N.equationMetrics(batch.map(item=>item.question));
 // One consistent mathematical font, with a fixed left edge per column.
 const font=Math.min(32,(cellW-12)/metrics.maxUnits),hasFractions=batch.some(item=>item.question.tiles.some(v=>N.parseFractionToken(v)||/^\?\/\d+$/.test(v))),lineH=Math.max(32,font*(hasFractions?1.85:1.35)+3),headingH=24,rowGap=10;
 const ordering=qn=>qn.type==='fraction-order'||qn.type==='expression-order';
 const extraH=qn=>qn.kind==='target-expression'?36:ordering(qn)?20:qn.kind==='choice'?(!qn.tiles.some(metrics.isHole)?29:20):(!qn.tiles.some(metrics.isHole)?29:0);
 const workingH=workingLines?18+workingLines*36:0;
 batch.forEach((item,i)=>{const qn=item.question,height=headingH+metrics.rows(qn).length*lineH+extraH(qn)+workingH+6,index=Math.floor(i/cols);rowHeights[index]=Math.max(rowHeights[index]||0,height)});
 return {cols,W,pad,gap,cellW,rowHeights,metrics,font,lineH,headingH,rowGap,ordering,extraH,workingH};
}
function numberSetPageRanges(layout){
 // At 182 mm usable width, 1200 SVG units fit within 242 mm height.
 // Keep complete rows together and the shared equation font unchanged.
 const maxHeight=1200,ranges=[];let start=0,height=74;
 layout.rowHeights.forEach((h,i)=>{const need=h+layout.rowGap;if(i>start&&height+need>maxHeight){ranges.push([start,i]);start=i;height=74}height+=need});
 if(start<layout.rowHeights.length)ranges.push([start,layout.rowHeights.length]);return ranges;
}
function numberSetSvg({startRow=0,endRow=null,pageNumber=1,pageCount=1}={}){
 const {cols,W,pad,gap,cellW,rowHeights,metrics,font,lineH,headingH,rowGap,ordering,extraH}=numberSetLayout();
 endRow=endRow??rowHeights.length;
 const H=74+rowHeights.slice(startRow,endRow).reduce((n,h)=>n+h+rowGap,0),svg=mcSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':batch.length+' unanswered arithmetic questions','data-gd-paper-ready':'sheet','data-gd-paper-label':'99 Club Studio','data-worksheet-answer':'pupil'});
 const add=(name,attrs,txt)=>svg.appendChild(mcSvgEl(name,attrs,txt));
 add('rect',{width:W,height:H,fill:'#fff'});
 add('text',{x:pad,y:32,'font-family':'Arial,sans-serif','font-size':24,'font-weight':700,fill:'#24343b'},batch.length+' arithmetic questions'+(pageCount>1?' · page '+pageNumber+' / '+pageCount:''));
 add('text',{x:W-pad,y:32,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':15,fill:'#52666d'},'Name: __________________');
 batch.forEach((item,i)=>{
   const qn=item.question,row=Math.floor(i/cols);if(row<startRow||row>=endRow)return;
   const x=pad+(i%cols)*(cellW+gap),y=48+rowHeights.slice(startRow,row).reduce((n,h)=>n+h+rowGap,0),rows=metrics.rows(qn);
   const heading=(i+1)+'. '+N.titles[qn.type];
   add('text',{x:x+4,y:y+16,'font-family':'Arial,sans-serif','font-size':Math.min(15,(cellW-8)/Math.max(1,heading.length*.62)),'font-weight':700,fill:'#24343b','data-mc-paper-question':i+1},heading);
   rows.forEach((tokens,j)=>appendEquationSvg(svg,qn,tokens,metrics,font,x+4,y+headingH+lineH*.72+j*lineH,cellW-12,'left'));
   const bottom=y+headingH+rows.length*lineH;
   if(!qn.tiles.some(metrics.isHole)){
     const answerW=Math.min(110,cellW*.3);add('rect',{x:x+4,y:bottom+1,width:answerW,height:24,rx:3,fill:'#fff',stroke:'#48666b','stroke-width':1.5});
     if(qn.kind==='choice')add('text',{x:x+answerW+14,y:bottom+18,'font-family':'Arial,sans-serif','font-size':14,fill:'#52666d'},'Choose: '+qn.choices.join(' / '));
   }else if(qn.kind==='target-expression'){add('text',{x:x+4,y:bottom+12,'font-family':'Arial,sans-serif','font-size':13,fill:'#52666d'},'Use each number once. Allowed: '+qn.targetRule.ops.join(' '));add('text',{x:x+4,y:bottom+27,'font-family':'Arial,sans-serif','font-size':13,fill:'#52666d'},(qn.targetRule.brackets?'Brackets allowed. ':'No brackets. ')+'Exact whole-number division.');}
   else if(ordering(qn))add('text',{x:x+4,y:bottom+14,'font-family':'Arial,sans-serif','font-size':14,fill:'#52666d'},'Write the labels as digits in order.');
   else if(qn.kind==='choice')add('text',{x:x+4,y:bottom+14,'font-family':'Arial,sans-serif','font-size':14,fill:'#52666d'},'Choose: '+qn.choices.join('   /   '));
   if(workingLines){const wy=bottom+extraH(qn)+12;add('text',{x:x+4,y:wy,'font-family':'Arial,sans-serif','font-size':12,fill:'#64777d'},'Working');for(let j=0;j<workingLines;j++)add('line',{x1:x+4,y1:wy+30+j*36,x2:x+cellW-4,y2:wy+30+j*36,stroke:'#c7d2d4','stroke-width':1,'data-mc-working-line':i+1})}
   add('line',{x1:x,y1:y+rowHeights[row]+3,x2:x+cellW,y2:y+rowHeights[row]+3,stroke:'#d8e0e1','stroke-width':1});
 });
 return svg;
}
function numberSetPages(){const ranges=numberSetPageRanges(numberSetLayout());return ranges.map(([startRow,endRow],i)=>numberSetSvg({startRow,endRow,pageNumber:i+1,pageCount:ranges.length}))}
function canvasExportSvg(){
const W=960,H=560,pad=34,canvas=q('#mc-canvas'),sourceW=Math.max(1,canvas?.clientWidth||760),sourceH=Math.max(1,canvas?.clientHeight||420);
const innerW=W-pad*2,innerH=H-pad*2,scale=Math.min(innerW/sourceW,innerH/sourceH),offsetX=pad+(innerW-sourceW*scale)/2,offsetY=pad+(innerH-sourceH*scale)/2;
const svg=mcSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Maths canvas model','data-mc-export':'canvas'});
svg.appendChild(mcSvgEl('rect',{x:0,y:0,width:W,height:H,fill:'#ffffff'}));
svg.appendChild(mcSvgEl('rect',{x:pad,y:pad,width:innerW,height:innerH,rx:18,fill:'#fbfdfd',stroke:'#b9c9cc','stroke-width':2,'stroke-dasharray':'8 7'}));
if(grid){
  const step=Math.max(18,20*scale);
  for(let x=pad+step;x<pad+innerW;x+=step)svg.appendChild(mcSvgEl('line',{x1:x,y1:pad,x2:x,y2:pad+innerH,stroke:'#e7eeee','stroke-width':1}));
  for(let y=pad+step;y<pad+innerH;y+=step)svg.appendChild(mcSvgEl('line',{x1:pad,y1:y,x2:pad+innerW,y2:y,stroke:'#e7eeee','stroke-width':1}));
}
tiles.forEach(t=>{
  const node=canvas?.querySelector('[data-gd-object="'+t.id+'"]');
  const rawW=Math.max(52,node?.offsetWidth||Math.min(150,52+String(t.text||'').length*11)),rawH=Math.max(52,node?.offsetHeight||52);
  const tw=rawW*scale,th=rawH*scale,x=offsetX+(Number(t.x)||0)*scale,y=offsetY+(Number(t.y)||0)*scale;
  const stroke=t.symbol?'#bd9140':'#81aaa4';
  svg.appendChild(mcSvgEl('rect',{x,y,width:tw,height:th,rx:Math.min(12*scale,12),fill:t.color||'#ffffff',stroke,'stroke-width':2,'data-mc-export-tile':t.id}));
  svg.appendChild(mcSvgEl('text',{x:x+tw/2,y:y+th/2+7*scale,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':Math.max(8,20*scale),'font-weight':800,fill:textColour(t.color||'#ffffff')},t.text));
});
svg.appendChild(mcSvgEl('text',{x:W-36,y:H-14,'text-anchor':'end','font-family':'Arial,sans-serif','font-size':10,fill:'#87969a'},'99 Club Studio'));
return svg;
}
function numberAnswerKeySvg(){
 const questions=batch.length>1?batch.map(item=>item.question):challenge?[challenge]:[];
 if(!questions.length)throw Error('Generate a challenge first.');
 const W=960,pad=34,cols=questions.length>5?2:1,cellW=(W-2*pad)/cols,rowH=76,H=110+Math.ceil(questions.length/cols)*rowH;
 const svg=mcSvgEl('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Teacher arithmetic answer key','data-gd-paper-ready':'sheet','data-gd-paper-label':'99 Club Studio','data-worksheet-answer':'teacher'});
 const add=(name,attrs,txt)=>svg.appendChild(mcSvgEl(name,attrs,txt));
 add('rect',{width:W,height:H,fill:'#fff'});
 add('text',{x:pad,y:36,'font-family':'Arial,sans-serif','font-size':27,'font-weight':700,fill:'#24343b'},'Arithmetic · teacher answer key');
 add('text',{x:pad,y:61,'font-family':'Arial,sans-serif','font-size':15,fill:'#52666d'},questions.length+' question'+(questions.length===1?'':'s')+' · matches the current set in order');
 questions.forEach((qn,i)=>{
   const x=pad+(i%cols)*cellW,y=86+Math.floor(i/cols)*rowH,expression=qn.tiles.map(v=>v===' ; '?' · ':v).join(' ');
   add('text',{x,y,'font-family':'Arial,sans-serif','font-size':14,fill:'#52666d'},(i+1)+'. '+N.titles[qn.type]+(qn.kind==='target-expression'?' · one solution':''));
   add('text',{x,y:y+24,'font-family':'Arial,sans-serif','font-size':23,'font-weight':700,fill:'#24343b'},String(qn.answer));
   const font=Math.min(14,(cellW-22)/Math.max(1,expression.length*.64));
   add('text',{x,y:y+45,'font-family':'Arial,sans-serif','font-size':font,fill:'#52666d'},expression);
 });
 return svg;
}
function exportTargetSvg(){
if(batch.length>1&&challenge)return numberSetSvg();
if(challenge&&X?.composeWorksheetCardSvg){
 const hasHole=challenge.tiles.some(N.equationMetrics([challenge]).isHole);
 const prompt=challenge.prompt+(challenge.kind==='choice'&&challenge.choices?.length?' Choose: '+challenge.choices.join(' / ')+'.':'');
 return X.composeWorksheetCardSvg(numberChallengeSvg(challenge),{title:N.titles[challenge.type],prompt,responseLabel:workingLines?(hasHole?'Working':'Answer / working'):'Answer',responseMode:workingLines?'lines':hasHole?'none':'box',responseLines:workingLines||1,paperStyle:'plain',brand:'99 Club Studio'});
}
if(exportMode!=='task'||!X?.composeChallengeCardSvg)return canvasExportSvg();
return X.composeChallengeCardSvg(canvasExportSvg(),{
title:String(taskTitle||'Number tiles task').trim()||'Number tiles task',
prompt:String(taskPrompt||'').trim(),
responseLabel:'Working / answer',
responseLines,
brand:'99 Club Studio'
});
}
function exportMessage(text){exportStatus=text;const el=q('#mc-export-status');if(el)el.textContent=text}
async function exportAction(kind){
try{
if(!X)throw new Error('Export tools are not available.');
const teacher=kind==='key-print'||kind==='key-copy';if(teacher&&!challenge)throw Error('Generate a challenge first.');
const target=teacher?numberAnswerKeySvg():exportTargetSvg(),name=batch.length>1?'arithmetic-'+batch.length+'-questions':exportMode==='task'?'maths-canvas-task':'maths-canvas';
if(kind==='key-print'){X.printSvg(target,{title:'',landscape:false,maxHeightMm:242});exportMessage('Teacher answer key opened.');return}
if(kind==='key-copy'){await X.copyPng(target);exportMessage('Teacher answer key copied.');return}
if(kind==='copy'){await X.copyPng(target);exportMessage(exportMode==='task'?'Task card copied — paste it into your worksheet, slide or document.':'Canvas copied — paste it into your slide or document.')}
if(kind==='png'){await X.downloadPng(target,name,2);exportMessage(exportMode==='task'?'Task PNG downloaded.':'Canvas PNG downloaded.')}
if(kind==='svg'){X.downloadSvg(target,name);exportMessage(exportMode==='task'?'Task SVG downloaded.':'Canvas SVG downloaded.')}
if(kind==='print'){X.printSvg(batch.length>1&&challenge?numberSetPages():target,{title:'',landscape:false,maxHeightMm:batch.length>1||workingLines?242:150});exportMessage('Print view opened. Choose “Save as PDF” in the print dialog.')}
}catch(err){exportMessage(err?.message||'That export did not work.')}
}
function exportControlsHtml(){
const paperOptions=field('Working space per question','<select class="gd-select" id="mc-working-lines">'+[[0,'None'],[2,'2 lines'],[4,'4 lines']].map(([v,label])=>'<option value="'+v+'"'+(workingLines===v?' selected':'')+'>'+label+'</option>').join('')+'</select>')+'<p class="gd-help">Print / PDF keeps complete question rows together across A4 pages. Image exports retain a single continuous set.</p>';
if(challenge)return '<div class="nl-panel-title"><div><strong>'+(batch.length>1?'Export question set':'Export challenge')+'</strong><span>'+(batch.length>1?'All '+batch.length+' unanswered questions in the selected layout, ready for paper.':'The original unanswered question, ready for paper.')+'</span></div></div>'+paperOptions+'<div class="nl-export-grid"><button class="gd-btn gd-btn--primary" id="mc-copy-image" type="button">Copy challenge</button><button class="gd-btn" id="mc-png" type="button">PNG</button><button class="gd-btn" id="mc-svg-download" type="button">SVG</button><button class="gd-btn" id="mc-print" type="button">Print / PDF</button></div><p class="gd-section-title">Teacher only</p><div class="gd-row"><button class="gd-btn" id="mc-key-copy" type="button">Copy answer key</button><button class="gd-btn" id="mc-key-print" type="button">Print answer key</button></div><p class="gd-help" id="mc-export-status" role="status">'+esc(exportStatus)+'</p>';
return '<div class="nl-panel-title"><div><strong>Use it elsewhere</strong><span>Export the clean canvas or turn it into a pupil-ready task card.</span></div></div>'+
'<div class="nl-export-mode" role="tablist" aria-label="Number and symbol tiles export content">'+
'<button type="button" class="'+(exportMode==='canvas'?'is-active':'')+'" data-mc-export-mode="canvas">Canvas only</button>'+
'<button type="button" class="'+(exportMode==='task'?'is-active':'')+'" data-mc-export-mode="task">Task card</button></div>'+
(exportMode==='task'
?'<label class="gd-field"><span>Answer space</span><select class="gd-select" id="mc-response-lines">'+[1,2,3,4].map(n=>'<option value="'+n+'"'+(responseLines===n?' selected':'')+'>'+n+' line'+(n===1?'':'s')+'</option>').join('')+'</select></label><p class="gd-help">The card uses your current canvas arrangement, task title and pupil instructions.</p>'
:'<p class="gd-help">Canvas-only export keeps the tile arrangement and colours without editor controls.</p>')+
'<div class="nl-export-grid"><button class="gd-btn gd-btn--primary" id="mc-copy-image" type="button">Copy '+(exportMode==='task'?'task':'image')+'</button>'+
'<button class="gd-btn" id="mc-png" type="button">PNG</button><button class="gd-btn" id="mc-svg-download" type="button">SVG</button><button class="gd-btn" id="mc-print" type="button">Print / PDF</button></div>'+
'<p class="gd-help" id="mc-export-status" role="status" aria-live="polite">'+exportStatus+'</p>';
}
function advancedTopicControls(){
 const stages=[...new Set(N.topics.map(t=>t.stage))];
 return '<details class="gd-mc-advanced gd-mc-settings-section" data-mc-section="topics"><summary>Optional topics &amp; KS3 <small>'+numberSettings.topics.length+' selected</small></summary>'+stages.map(stage=>'<fieldset><legend>'+esc(stage)+'</legend>'+N.topics.filter(t=>t.stage===stage).map(t=>'<label><input type="checkbox" data-mc-toggle="topics" value="'+esc(t.id)+'"'+(numberSettings.topics.includes(t.id)?' checked':'')+'><span>'+esc(t.label)+'</span></label>').join('')+'</fieldset>').join('')+field('Maximum input denominator','<select class="gd-select" data-mc-setting="denominator">'+[4,6,8,10,12,20].map(d=>'<option value="'+d+'"'+(numberSettings.denominator===d?' selected':'')+'>'+d+'</option>').join('')+'</select>')+'<p class="gd-help">Fixed-format optional topics ignore ordinary term counts. Ordering tasks use numbered labels, entered as digits in smallest-to-largest order. Target puzzles use three positive whole-number tiles, each exactly once; ordinary term counts do not apply. Conversions use exact values between zero and one (1–99%), up to two decimal places. Fractions use the input denominator limit; answers can have larger denominators. Whole-number quantities and roots use the ordinary range. Mixed-number whole parts are 1–4. Whole multipliers/divisors are 2–12 within the ordinary range. Allowed operations filter fraction calculations. KS3 extensions start off.</p></details>';
}
function challengeControlsHtml(){
 const options=(id,label,values,value)=>field(label,'<select class="gd-select" id="'+id+'" data-mc-setting="'+id.replace('mc-','')+'">'+values.map(([v,t])=>'<option value="'+v+'"'+(Number(value)===Number(v)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>');
 const groups=N.available(numberSettings,difficulty);
 const toggles=(key,values,label)=>'<fieldset class="gd-number-options"><legend>'+label+'</legend><div class="gd-number-toggle-row">'+values.map(v=>'<label><input type="checkbox" data-mc-toggle="'+key+'" value="'+esc(v)+'"'+(numberSettings[key].includes(v)?' checked':'')+'><span>'+esc(v)+'</span></label>').join('')+'</div></fieldset>';
 const termOptions=(side)=>[[0,side==='left'?'Vary (2–4)':'Vary (1–2)'],[1,'1 number'],[2,'2 numbers'],[3,'3 numbers'],[4,'4 numbers']];
 const setControls='<div data-mc-set-controls class="gd-mc-set-controls">'+field('Questions','<select class="gd-select" id="mc-question-count">'+Array.from({length:10},(_,i)=>i+1).map(n=>'<option value="'+n+'"'+(n===questionCount?' selected':'')+'>'+n+(n===5?' · 5 a day':'')+'</option>').join('')+'</select>')+field('Layout','<select class="gd-select" id="mc-set-layout">'+[['auto','Auto'],['one','One column'],['two','Two columns']].map(([v,t])=>'<option value="'+v+'"'+(v===setLayout?' selected':'')+'>'+t+'</option>').join('')+'</select>')+'</div>';
 return '<div class="gd-mc-challenge-controls">'+setControls+'<div data-mc-settings-summary class="gd-number-settings-summary">'+esc(numberSettings.ops.join('  ')||'No operations')+' · '+numberSettings.min+' to '+numberSettings.max+' · '+(numberSettings.precision?'Up to '+numberSettings.precision+' dp':'Whole numbers')+' · '+(numberSettings.left||'2–4')+' / '+(numberSettings.right||'1–2')+' numbers</div><div class="gd-number-settings">'+
 '<div class="gd-number-settings-pair">'+field('Curriculum','<select class="gd-select" id="mc-curriculum">'+N.curriculumProfiles.map(({id,label})=>'<option value="'+id+'"'+(curriculumProfile===id?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select>')+
 field('Difficulty','<select class="gd-select" id="mc-difficulty">'+[['easy','Easy'],['medium','Medium'],['hard','Hard'],['custom','Adjusted']].map(([v,t])=>'<option value="'+v+'"'+(difficulty===v?' selected':'')+'>'+t+'</option>').join('')+'</select>')+'</div>'+
 '<details class="gd-mc-settings-section" data-mc-section="operations"><summary>Operations &amp; comparisons <small>'+esc(numberSettings.ops.join(' '))+'</small></summary>'+toggles('ops',N.OPS,'Operations')+toggles('relations',N.REL,'Comparisons')+toggles('extras',N.EXTRAS,'Other types')+'</details>'+ 
 '<details class="gd-mc-settings-section" data-mc-section="range"><summary>Range &amp; equation length <small>'+numberSettings.min+'–'+numberSettings.max+'</small></summary>'+
 '<div class="gd-number-settings-pair">'+options('mc-min','Smallest number',[-100,-20,-10,0,1,2,5,10,20,50,100,200,500,1000].filter(v=>v<numberSettings.max).map(v=>[v,String(v)]),numberSettings.min)+options('mc-max','Largest number',[10,20,50,100,200,500,1000,10000].filter(v=>v>numberSettings.min).map(v=>[v,String(v)]),numberSettings.max)+'</div>'+
 options('mc-precision','Number type',[[0,'Whole numbers'],[1,'Up to 1 decimal place'],[2,'Up to 2 decimal places']],numberSettings.precision)+
 '<div class="gd-number-settings-pair">'+options('mc-left','Numbers on left',termOptions('left'),numberSettings.left)+options('mc-right','Numbers on right',termOptions('right'),numberSettings.right)+'</div>'+
 '<p class="gd-help">Ordinary values follow this range. Division is exact except for remainder tasks. Fixed-format optional topics have separate constraints.</p></details>'+advancedTopicControls()+'</div>'+
 (generationError?'<p class="gd-number-error" role="status">'+esc(generationError)+'</p>':'')+
 (groups.length?'<button type="button" id="mc-five-generate" class="gd-btn gd-mc-five">5 a day · generate five</button>'+CK.nativeRandomHtml('mc',groups)+'<details class="gd-mc-settings-section" data-mc-section="specific"><summary>Choose a specific question type</summary>'+groups.map(g=>'<details class="gd-mc-topic-group" data-mc-section="type-'+esc(g.id)+'"><summary>'+esc(g.label)+' <small>'+g.ids.length+'</small></summary><div class="gd-mc-type-grid">'+g.ids.map(id=>'<button type="button" class="gd-btn" data-mc-challenge-mode="'+id+'">'+esc(N.titles[id])+'</button>').join('')+'</div></details>').join('')+'</details>':'<p class="gd-help">No compatible questions. Adjust operations, topics or range.</p>')+(challenge?btn('Exit challenge','mc-exit-challenge'):'')+'</div>';
}
function controlsHtml(){return workflowTabs()+(workflow==='challenge'&&N?challengeControlsHtml():workflow==='task'?taskControlsHtml():workflow==='export'?exportControlsHtml():buildControlsHtml())}
function renderControls(){const root=q('#gd-controls'),open=new Set(qa('details[data-mc-section][open]',root).map(el=>el.dataset.mcSection));root.innerHTML=controlsHtml();qa('details[data-mc-section]',root).forEach(el=>el.open=open.has(el.dataset.mcSection));bindControls()}
function bindControls(){
const controls=q('#gd-controls');if(!controls)return;
qa('[data-mc-workflow]',controls).forEach(button=>button.onclick=()=>{workflow=button.dataset.mcWorkflow;exportStatus='';if(workflow==='build'||workflow==='task'){challenge=null;batch=[];batchScope='';batchType='';exportMode='canvas'}renderControls();controller?.refresh()});
if(workflow==='challenge'&&N){
 const count=q('#mc-question-count',controls),layout=q('#mc-set-layout',controls);if(count)count.onchange=()=>{questionCount=Math.max(1,Math.min(10,Math.round(Number(count.value)||1)));renderControls()};if(layout)layout.onchange=()=>{setLayout=['auto','one','two'].includes(layout.value)?layout.value:'auto';renderControls();controller?.refresh()};
 const curriculum=q('#mc-curriculum',controls);if(curriculum)curriculum.onchange=()=>{curriculumProfile=N.curriculumProfiles.some(p=>p.id===curriculum.value)?curriculum.value:'custom';if(curriculumProfile!=='custom'){if(difficulty==='custom')difficulty='medium';numberSettings=N.curriculumSettings(curriculumProfile,difficulty)}generationError='';renderControls()};
 const level=q('#mc-difficulty',controls);if(level)level.onchange=()=>{difficulty=level.value;if(difficulty!=='custom')numberSettings=curriculumProfile==='custom'?N.settings({},difficulty):N.curriculumSettings(curriculumProfile,difficulty);generationError='';renderControls()};
 const change=()=>{difficulty='custom';curriculumProfile='custom';numberSettings=N.settings(numberSettings,difficulty);generationError='';renderControls()};
 const five=q('#mc-five-generate',controls);if(five)five.onclick=()=>{questionCount=5;generateNumberChallenge('','all')};
 qa('[data-mc-setting]',controls).forEach(el=>el.onchange=()=>{numberSettings[el.dataset.mcSetting]=Number(el.value);change()});
 qa('[data-mc-toggle]',controls).forEach(el=>el.onchange=()=>{const key=el.dataset.mcToggle,values=new Set(numberSettings[key]);if(el.checked)values.add(el.value);else values.delete(el.value);numberSettings[key]=[...values];change()});
 qa('[data-mc-challenge-mode]',controls).forEach(b=>b.onclick=()=>generateNumberChallenge(b.dataset.mcChallengeMode));const exit=q('#mc-exit-challenge',controls);if(exit)exit.onclick=exitNumberChallenge;return}
if(workflow==='build'){
qa('[data-mc-add]',controls).forEach(x=>x.onclick=()=>add(x.dataset.mcAdd,false));
qa('[data-mc-sym]',controls).forEach(x=>x.onclick=()=>add(x.dataset.mcSym,true));
const addButton=q('#mc-add');if(addButton)addButton.onclick=()=>{const input=q('#mc-custom'),v=input.value.trim();if(v){add(v,false);input.value=''}};
const clear=q('#mc-clear');if(clear)clear.onclick=()=>{if(!tiles.length)return;if(!window.confirm('Clear all tiles from this canvas?'))return;controller.mutate(()=>{tiles=[];colourOpen=false;addOpen=false})};
return;
}
if(workflow==='task'){
const title=q('#mc-task-title');if(title)title.oninput=()=>{taskTitle=title.value.slice(0,100);controller?.refresh()};
const prompt=q('#mc-task-prompt');if(prompt)prompt.oninput=()=>{taskPrompt=prompt.value.slice(0,500);controller?.refresh()};
return;
}
qa('[data-mc-export-mode]',controls).forEach(button=>button.onclick=()=>{exportMode=button.dataset.mcExportMode==='task'?'task':'canvas';exportStatus='';renderControls()});
const working=q('#mc-working-lines');if(working)working.onchange=()=>{workingLines=[0,2,4].includes(Number(working.value))?Number(working.value):0;renderControls()};
const response=q('#mc-response-lines');if(response)response.onchange=()=>{responseLines=clamp(Math.round(num(response.value,2)),1,4);renderControls()};
const copy=q('#mc-copy-image');if(copy)copy.onclick=()=>exportAction('copy');
const png=q('#mc-png');if(png)png.onclick=()=>exportAction('png');
const svg=q('#mc-svg-download');if(svg)svg.onclick=()=>exportAction('svg');
const print=q('#mc-print');if(print)print.onclick=()=>exportAction('print');
const keyCopy=q('#mc-key-copy');if(keyCopy)keyCopy.onclick=()=>exportAction('key-copy');
const keyPrint=q('#mc-key-print');if(keyPrint)keyPrint.onclick=()=>exportAction('key-print');
}
setPanels(controlsHtml(),'');
controller=I.mount({
getItems:()=>tiles,
getState:stateSnapshot,
setState:restoreState,
getCanvas:()=>q('#mc-canvas'),
getActionRoot:()=>q('#gd-stage'),
render:draw,
canAction:()=>!challenge,
afterRender:()=>{if(!challenge)return;const stage=q('#gd-stage');if(batch.length>1){bindBatch(stage);return}const another=q('[data-challenge-action="another"]',stage),exit=q('[data-challenge-action="end"]',stage),reveal=q('[data-board-action="reveal"]',stage);if(another)another.onclick=()=>{const pool=N.available(numberSettings,difficulty).flatMap(g=>g.ids);generateNumberChallenge(pool.includes(challenge.type)?challenge.type:pool[0]||challenge.type)};if(exit)exit.onclick=exitNumberChallenge;if(reveal)reveal.onclick=()=>{challenge.revealed=!challenge.revealed;controller.refresh()}},
snap:()=>grid?20:1,
nudgeStep:()=>grid?20:1,
constrain:constrainTile,
duplicate:duplicateTile,
remove:item=>{tiles=tiles.filter(t=>t!==item);colourOpen=false;combineOpen=false;splitOpen=false},
setColour:(item,colour)=>{item.color=colour;colourOpen=false},
toggleLock:item=>{item.locked=!item.locked;colourOpen=false;combineOpen=false;splitOpen=false},
onAction:(action,api,button)=>{
if(action==='add'){addOpen=!addOpen;colourOpen=false;combineOpen=false;splitOpen=false;api.refresh()}
else if(action==='add-tile'){add(button?.dataset?.mcValue||'',button?.dataset?.mcSymbol==='true')}
else if(action==='close-tiles'){addOpen=false;api.refresh()}
else if(action==='combine'){combineOpen=!combineOpen;splitOpen=false;colourOpen=false;addOpen=false;api.refresh()}
else if(action==='split'){splitOpen=!splitOpen;combineOpen=false;colourOpen=false;addOpen=false;api.refresh()}
else if(action==='combine-with'){combineTiles(api.selected(),selectedTile(button?.dataset?.mcOther))}
else if(action==='split-into'){splitTile(api.selected(),button?.dataset?.mcParts)}
else if(action==='colour'){colourOpen=!colourOpen;addOpen=false;combineOpen=false;splitOpen=false;api.refresh()}
else if(action==='grid'){api.mutate(()=>{grid=!grid;colourOpen=false;addOpen=false;combineOpen=false;splitOpen=false})}
},
onSelectionChange:item=>{
  if(!item){colourOpen=false;combineOpen=false;splitOpen=false;return}
  // Adding or selecting a tile must not dismiss the reusable tile palette.
}
});
bindControls();
controller.refresh();
G.publishingCurrent=()=>new XMLSerializer().serializeToString(exportTargetSvg());
G.lessonState?.register('maths-canvas',()=>({diagram:stateSnapshot(),workflow,taskTitle,taskPrompt,exportMode,responseLines,difficulty,numberSettings,challenge,questionCount,setLayout,batch,batchScope,batchType,curriculumProfile,workingLines,pupil:CK?.capturePupil?.(challenge)}),saved=>{
 restoreState(saved.diagram);workingLines=[0,2,4].includes(Number(saved.workingLines))?Number(saved.workingLines):0;questionCount=Math.max(1,Math.min(10,Math.round(Number(saved.questionCount)||1)));setLayout=['auto','one','two'].includes(saved.setLayout)?saved.setLayout:'auto';batch=Array.isArray(saved.batch)?saved.batch.slice(0,10).filter(item=>item?.question?.tiles&&N.titles[item.question.type]).map(item=>({...item,value:String(item.value||''),feedback:String(item.feedback||'')})):[];if(batch.length<2)batch=[];batchScope=String(saved.batchScope||'');batchType=String(saved.batchType||'');difficulty=['easy','medium','hard','custom'].includes(saved.difficulty)?saved.difficulty:'medium';numberSettings=N.settings(saved.numberSettings||{},difficulty);curriculumProfile=N.curriculumProfiles.some(p=>p.id===saved.curriculumProfile)?saved.curriculumProfile:'custom';generationError='';challenge=saved.challenge&&N?.titles[saved.challenge.type]?CK.normalise(saved.challenge):null;if(!challenge)batch=[];CK?.restorePupil?.(challenge,saved.pupil);workflow=saved.workflow==='challenge'&&!N?'build':saved.workflow;taskTitle=String(saved.taskTitle||'');taskPrompt=String(saved.taskPrompt||'');exportMode=saved.exportMode;responseLines=saved.responseLines;
 q('#gd-controls').innerHTML=controlsHtml();bindControls();controller.refresh();
});
}

Object.assign(G,{coordinateTool,measurementTool,randomiser,balanceTool,timesTableVisual,factorExplorer,fdpExplorer,geoboard,mathsCanvas});
})(window.TT99Goodies);

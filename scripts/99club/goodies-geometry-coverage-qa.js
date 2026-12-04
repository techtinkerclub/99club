'use strict';

// G7 inventory and generator smoke contracts. Do not interpret these as
// family-specific assessment, mathematical or classroom acceptance tests.
const fs=require('fs');
const M=require('../../assets/99club/goodies-angles.js');
const library=require('../../assets/99club/geometry-construction-methods.json');
const path='docs/99club-geometry-family-coverage.md';
const assert=(ok,message)=>{if(!ok)throw new Error(message)};
const ids=M.FAMILIES.map(f=>f[0]),primary=M.types({}).map(t=>t.id);
const all=M.types({enrichment:true}).map(t=>t.id),groups=M.challengeGroups({enrichment:true});
const methods=new Set(library.methods.map(m=>m.id)),mapped=M.CONSTRUCTION_METHODS_BY_TASK;
assert(new Set(ids).size===ids.length,'Duplicate geometry family ID');
assert(all.length===ids.length&&ids.every(id=>all.includes(id)),'Opt-in catalogue loses a family');
assert(primary.length===M.FAMILIES.filter(f=>f[3]!==7).length,'Default catalogue count');
assert(M.FAMILIES.every(([id,,,year])=>primary.includes(id)===(year!==7)),'Primary/enrichment leakage');
assert(new Set(library.methods.map(m=>m.id)).size===library.methods.length,'Duplicate method ID');
assert(Object.keys(mapped).length===M.labTypes.length&&M.labTypes.every(id=>methods.has(mapped[id])),'Missing assessed construction mapping');
assert(methods.size===new Set(Object.values(mapped)).size&&[...methods].every(id=>Object.values(mapped).includes(id)),'Unmapped illustrated method');
for(const m of library.methods)assert(m.steps.length===m.graphics.frames.length,'Guide stage mismatch: '+m.id);
for(const [id,answer,truths] of [['equilateral-isosceles','Always',[true]],['right-scalene','Sometimes',[true,false]],['equilateral-obtuse','Never',[false]]]){
 const m=M.geometryReasoning(id);
 assert(m.id===id&&m.answer===answer&&JSON.stringify(m.examples.map(e=>e.truth))===JSON.stringify(truths),'New reasoning statement has correct witnesses: '+id);
 if(id==='equilateral-obtuse')assert(M.reasoningDrawingCheck({}, {type:'geometry-reasoning',reasoningId:id}).manual,'Impossible equilateral angle requires a general proof');
 else{
   const st={points:[],segments:[]};for(const ex of m.examples){const p=ex.points[0],start=st.points.length;st.points.push(...p.map(v=>[v[0]+start*500,v[1]]));st.segments.push(...p.map((_,i)=>[start+i,start+(i+1)%p.length]))}
   assert(M.reasoningDrawingCheck(st,{type:'geometry-reasoning',reasoningId:id}).complete,'Relevant drawing witnesses accepted: '+id);
 }
}
// Independent cube-fold oracle: map each face's four corners onto a
// physical unit cube. Each neighbouring square must use the same shared
// edge, with its other two corners on the adjoining cube face.
function cubeVertexOracle(cells){
 const keys=new Map(cells.map((p,i)=>[p.slice(0,2).join(','),i]));
 if(cells.length!==6||keys.size!==6)return null;
 const poses=new Map([[0,[[0,0,0],[1,0,0],[1,1,0],[0,1,0]]]]),todo=[0];
 for(let head=0;head<todo.length;head++){
   const i=todo[head],p=poses.get(i),[x,y]=cells[i],axis=[0,1,2].find(k=>p.every(v=>v[k]===p[0][k]));
   if(axis===undefined)return null;
   const step=p[0][axis]===0?1:-1,move=v=>v.map((a,k)=>a+(k===axis?step:0)),[A,B,C,D]=p;
   const adjacent=[[1,0,[B,move(B),move(C),C]],[-1,0,[move(A),A,D,move(D)]],[0,1,[D,C,move(C),move(D)]],[0,-1,[move(A),move(B),B,A]]];
   for(const [dx,dy,vertices] of adjacent){
     const j=keys.get((x+dx)+','+(y+dy));if(j===undefined)continue;
     if(poses.has(j)){if(JSON.stringify(poses.get(j))!==JSON.stringify(vertices))return null}
     else{poses.set(j,vertices);todo.push(j)}
   }
 }
 if(poses.size!==6)return null;
 const planes=cells.map((_,i)=>{const p=poses.get(i),axis=[0,1,2].find(k=>p.every(v=>v[k]===p[0][k]));return [axis,p[0][axis]]});
 if(planes.some(([a,b])=>a===undefined||![0,1].includes(b))||new Set(planes.map(p=>p.join(','))).size!==6)return null;
 return planes;
}
const cubeCatalogue=M.cubeNetCatalogue();
assert(cubeCatalogue.length===35&&cubeCatalogue.filter(n=>n.valid).length===11,'All 35 free hexominoes and exactly 11 foldable cube nets');
for(const n of cubeCatalogue)for(let k=0;k<8;k++){
 const cells=M.cubeNetTransform(n.cells,k),planes=cubeVertexOracle(cells),normals=M.cubeNetFold(cells);
 assert(!!planes===n.valid&&!!normals===n.valid,'Independent vertex fold agrees for each of 280 transformed hexomino cases');
 if(planes)for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
   assert((planes[i][0]===planes[j][0])===normals[i].every((v,k)=>v===-normals[j][k]),'Independent opposite-face relationship agrees');
 }
}
// Independent world-coordinate rotation oracle: x right, y towards the
// observer, z up. Rotate signed face normals and recover their world labels.
const worldNormals=[[0,0,1],[0,0,-1],[0,1,0],[0,-1,0],[1,0,0],[-1,0,0]];
function cubeRotationOracle(labels,sequence){
 const positions=worldNormals.map(n=>n.slice());
 for(const k of sequence)for(let i=0;i<6;i++){
   const [x,y,z]=positions[i];positions[i]=k===0?[x,z,-y]:k===1?[x,-z,y]:k===2?[z,y,-x]:[-z,y,x];
 }
 return worldNormals.map(n=>labels[positions.findIndex(v=>v.every((a,i)=>a===n[i]))]);
}
const rotationLabels=[1,2,3,4,5,6],rotationStates=new Map([[rotationLabels.join(','),[]]]),rotationQueue=[[]];
for(let i=0;i<rotationQueue.length;i++)for(let k=0;k<4;k++){
 const sequence=[...rotationQueue[i],k],oracle=cubeRotationOracle(rotationLabels,sequence),actual=M.cubeRoll(rotationLabels,sequence);
 assert(actual.join(',')===oracle.join(','),'Quarter turns agree with signed world-vector rotation');
 const key=oracle.join(',');if(!rotationStates.has(key)){rotationStates.set(key,sequence);rotationQueue.push(sequence)}
}
assert(rotationStates.size===24,'All and only 24 proper cube orientations are reachable');
for(const sequence of rotationStates.values()){
 const a=M.cubeRoll(rotationLabels,sequence);
 for(const [i,j] of [[0,1],[2,3],[4,5]])assert(Math.ceil(a[i]/2)===Math.ceil(a[j]/2),'Opposite labels remain opposite after every proper rotation');
}
let seed=12345;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const counts={generated:0,choice:0,multipart:0,construction:0,response:0};
const rows=[];
for(const [id,label,mode,year] of M.FAMILIES){
 const memberships=groups.filter(g=>g.ids.includes(id));
 assert(memberships.length===1,'Family must occur in exactly one launcher group: '+id);
 const routes=new Set();
 for(const [level] of M.LEVELS)for(let j=0;j<24;j++){
  const t=M.generate({type:id,mode,level,enrichment:year===7},rng);
  counts.generated++;
  if(['linked-triangle-tiles','linked-wire-rectangle','linked-pinwheel-frame'].includes(id)){
   const m=M.linkedGeometry(t),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),area=M.polygonArea,perimeter=q=>q.reduce((sum,p,i)=>sum+dist(p,q[(i+1)%q.length]),0),near=(a,b)=>Math.abs(a-b)<1e-8;
   let expected;
   if(id==='linked-triangle-tiles'){
     const a=t.baseLength,b=t.length,c=t.hypotenuse,W=dist(m.frame[0],m.frame[1]),H=dist(m.frame[1],m.frame[2]);
     assert(near(a*a+b*b,c*c)&&near(area(m.triangle),a*b/2)&&Number.isInteger(W/a)&&Number.isInteger(H/b),'Right triangular tiles fit exact rectangular array');
     expected=[area(m.triangle),area(m.frame),area(m.frame)/area(m.triangle)];
     assert(Number.isInteger(expected[2]),'Whole number of triangles');
   }else if(id==='linked-wire-rectangle'){
     const p=m.points,L=dist(p[0],p[1]),w=dist(p[1],p[2]);assert(near(L/w,t.factor)&&near(perimeter(p),2*t.width*(1+t.factor)),'Wire length equals perimeter and stated ratio');
     expected=[w,L,area(p)];
   }else{
     const outer=m.points,hole=m.hole,tiles=m.tiles,box=q=>[Math.min(...q.map(p=>p[0])),Math.max(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[1]))],overlap=(a,b)=>{const x=box(a),y=box(b);return Math.min(x[1],y[1])-Math.max(x[0],y[0])>1e-8&&Math.min(x[3],y[3])-Math.max(x[2],y[2])>1e-8};
     assert(tiles.length===4&&tiles.every(q=>near(area(q),t.width*t.height)&&near(perimeter(q),2*(t.width+t.height))&&q.every(p=>p[0]>=0&&p[0]<=t.width+t.height&&p[1]<=0&&p[1]>=-(t.width+t.height))),'Four congruent tiles inside frame');
     assert(tiles.every((q,i)=>!overlap(q,hole)&&tiles.slice(i+1).every(r=>!overlap(q,r)))&&near(tiles.reduce((sum,q)=>sum+area(q),0)+area(hole),area(outer)),'No overlapping tiles or unaccounted gap');
     assert(hole.every((p,i)=>near(dist(p,hole[(i+1)%4]),t.width-t.height)),'Square central opening');
     expected=[perimeter(outer),perimeter(hole),area(hole)];
   }
   assert(t.parts.length===3&&t.parts.every((p,i)=>near(p.answer,expected[i])),'Independent area and perimeter answers: '+id);
   const variants=Array.from({length:8},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===8&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Eight distinct wordings preserve mathematical answers: '+id);
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved wording remains reproducible');
  }
  if(['linked-radial-fraction','linked-parallel-equal-angles','linked-hexagon-chain'].includes(id)){
   const m=M.linkedGeometry(t),near=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
   let expected;
   if(id==='linked-radial-fraction'){
     const fraction=M.polygonArea(m.shaded)/M.polygonArea(m.points),stride=t.star?2:1;
     const areas=Array.from({length:t.n},(_,i)=>M.polygonArea([[0,0],...Array.from({length:stride+1},(_,j)=>m.points[(i*stride+j)%m.points.length])]));
     assert(areas.every(a=>near(a,areas[0]))&&near(fraction,t.part/t.n),'Congruent radial sectors and exact shaded area');
     const gcd=(a,b)=>b?gcd(b,a%b):a,g=gcd(t.part,t.n);expected=[t.part/g,t.n/g,100*fraction];
   }else if(id==='linked-parallel-equal-angles'){
     const [A,B,C]=m.points,angle=(a,o,b)=>{const u=a.map((x,i)=>x-o[i]),v=b.map((x,i)=>x-o[i]);return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
     assert(near(B[1],C[1])&&near(angle([A[0]+1,A[1]],A,C),angle(C,A,B))&&near(angle(A,B,C),180-2*t.angle),'Parallel baselines, bisected angle and given angle agree');
     expected=[angle(C,A,B),angle(A,C,[C[0]+1,C[1]])];
   }else{
     const edges=new Map(),key=p=>p.map(x=>Math.round(x*1e7)).join(',');
     for(const ids of m.pieces)for(let i=0;i<6;i++){
       const a=m.points[ids[i]],b=m.points[ids[(i+1)%6]],k=[key(a),key(b)].sort().join('|');
       assert(near(dist(a,b),t.length),'Every hexagon side has stated length');edges.set(k,(edges.get(k)||0)+1);
     }
     assert([...edges.values()].every(n=>n===1||n===2)&&[...edges.values()].filter(n=>n===2).length===t.n-1,'Exactly one common edge per adjacent hexagon');
     const exposed=[...edges.values()].filter(n=>n===1).length;expected=[exposed,exposed*t.length,(exposed+4*t.offset)*t.length];
   }
   assert(t.parts.length===expected.length&&t.parts.every((p,i)=>near(p.answer,expected[i])),'Independent shape reasoning answers: '+id);
   const variants=Array.from({length:8},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===8&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Eight distinct equivalent wordings: '+id);
   assert(t.prompt===m.prompt,'Saved wording reproducible');
  }
  if(['linked-cube-rotations','linked-cube-stack-views','linked-cube-stack-hidden'].includes(id)){
   const m=M.linkedGeometry(t),actual=t.parts.map(p=>p.answer);
   if(id==='linked-cube-rotations'){
     const labels=t.faceLabels,expected=cubeRotationOracle(labels,t.turnSequence);
     assert(labels.slice().sort().join(',')==='1,2,3,4,5,6'&&m.final.join(',')===expected.join(','),'Every roll preserves arbitrary face labels and matches the independent vector oracle');
     assert(actual.join(',')===[expected[0],expected[2],expected[4]].join(','),'Ordered top/front/right answers match final world orientation');
     assert(t.turnSequence.length===({easy:1,medium:2,hard:3}[level]),'Difficulty controls roll count');
   }else{
     const heights=t.stackHeights,cubes=new Set(),top=new Set(),front=new Set(),right=new Set();
     for(let y=0;y<heights.length;y++)for(let x=0;x<heights[y].length;x++){
       const h=heights[y][x];assert(Number.isInteger(h)&&h>=0,'Height plan contains nonnegative integer columns');
       for(let z=0;z<h;z++){cubes.add([x,y,z].join(','));top.add([x,y].join(','));front.add([x,z].join(','));right.add([y,z].join(','))}
     }
     const expected=id==='linked-cube-stack-views'?[cubes.size,front.size,right.size]:[cubes.size,top.size,cubes.size-top.size];
     assert(actual.join(',')===expected.join(','),'Count and projection areas match independent unit-cell projections');
     assert(m.stack.voxels.length===cubes.size&&m.stack.voxels.every(v=>cubes.has(v.join(','))),'Model volume contains exactly the supported unit cubes');
     assert(top.size<heights.length*heights[0].length&&cubes.size>top.size,'Every challenge includes an empty cell and a multilayer column');
   }
   const variants=Array.from({length:16},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===16&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'All sixteen original spatial wordings preserve givens and answer parts');
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved spatial challenge reproduces its original wording and solution');
  }
  if(['linked-cube-net-opposites','linked-cube-net-choice'].includes(id)){
   const m=M.linkedGeometry(t),dual=id==='linked-cube-net-choice',folds=t.nets.map(cubeVertexOracle),good=folds.findIndex(Boolean);
   assert(t.nets.length===(dual?2:1)&&folds.filter(Boolean).length===1&&good===m.good,'Exactly one valid net, independently verified');
   assert(t.nets.every(cells=>cells.map(p=>p[2]).sort().join(',')==='1,2,3,4,5,6'),'Each net uses each number exactly once');
   const cells=t.nets[good],planes=folds[good],opposite=label=>{const i=cells.findIndex(p=>p[2]===label);return cells[planes.findIndex((p,j)=>j!==i&&p[0]===planes[i][0])][2]};
   const other=opposite(1)===2?3:2,expected=dual?[good+1,opposite(1)]:[opposite(1),opposite(other)];
   assert(t.parts.map(p=>p.answer).join(',')===expected.join(',')&&m.oppositePairs.length===3&&m.oppositePairs.every(([a,b])=>opposite(a)===b),'All opposite pairs and ordered answers match the independent cube vertices');
   const variants=Array.from({length:16},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===16&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Sixteen original net stems preserve the model and answers');
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved net labels and wording reproduce exactly');
  }
  if(['linked-cuboid-face-areas','linked-cuboid-packing'].includes(id)){
   const m=M.linkedGeometry(t),answers=t.parts.map(p=>p.answer);
   if(id==='linked-cuboid-face-areas'){
     const [F,T]=m.faceAreas,L=t.width,H=F/L,D=T/L;
     const faces=[[L,H],[L,H],[L,D],[L,D],[H,D],[H,D]];
     const surface=faces.reduce((sum,[a,b])=>sum+a*b,0);
     assert(Number.isInteger(H)&&Number.isInteger(D)&&H>0&&D>0&&m.faceAreas[2]===H*D,'Shared front/top edge determines two positive whole dimensions');
     assert(answers.join(',')===[H,D,L*H*D,surface].join(','),'Reverse face area, volume and six-face surface sum agree');
     assert(t.parts.map(p=>p.unit).join(',')==='cm,cm,cm³,cm²','Length, volume and area units are distinct');
   }else{
     const box=[t.width,t.depth,t.offset],item=[t.baseLength,t.length,t.height],maxima=[],orientations=new Set();
     // Independent placement enumeration rather than the generator floor-product.
     for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){
       const dims=[item[i],item[j],item[3-i-j]],cells=new Set();let count=0;
       for(let x=0;x+dims[0]<=box[0];x+=dims[0])for(let y=0;y+dims[1]<=box[1];y+=dims[1])for(let z=0;z+dims[2]<=box[2];z+=dims[2]){
         count++;
         for(let a=x;a<x+dims[0];a++)for(let b=y;b<y+dims[1];b++)for(let c=z;c<z+dims[2];c++){
           const key=a+','+b+','+c;assert(!cells.has(key),'Packed cuboids do not overlap');cells.add(key);
         }
       }
       orientations.add(dims.join(','));maxima.push(count);
       const fit=m.fits.find(f=>f.dims.join(',')===dims.join(','));
       assert(fit&&fit.total===count&&cells.size===count*item.reduce((a,b)=>a*b,1),'All generated orientation counts match enumerated in-bounds grid occupancy');
     }
     const maximum=Math.max(...maxima),remaining=box.reduce((a,b)=>a*b,1)-maximum*item.reduce((a,b)=>a*b,1);
     assert(orientations.size===6&&remaining>=0&&answers.join(',')===[maxima[0],maximum,remaining].join(','),'All six orientations considered, correct maximum and unused volume');
     assert(t.prompt.includes('Do not mix orientations.'),'Uniform-grid constraint visible to pupil');
   }
   const variants=Array.from({length:16},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===16&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Sixteen authored cuboid prompts preserve givens and solutions');
   assert(t.prompt===m.prompt&&t.note===m.note,'Cuboid wording reproducible from saved record');
  }
  if(id==='linked-gear-train'){
   const m=M.linkedGeometry(t),[A,B,C]=m.counts,[a,b,c]=m.turns,parts=t.parts.map(p=>p.answer);
   assert(new Set(m.counts).size===3&&m.counts.every(n=>Number.isInteger(n)&&n>0)&&m.turns.every(n=>Number.isInteger(n)&&n>0),'Distinct positive tooth counts and exact integer total rotations');
   assert(A*a===B*b&&B*b===C*c&&parts[0]*360===A*a&&parts[1]===b&&parts[2]===c,'Independent tooth-pitch conservation across each contact and exact angle answers');
   assert(m.note.includes('anticlockwise')&&m.note.includes('clockwise'),'Worked explanation retains alternating external mesh directions');
   const variants=Array.from({length:16},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===16&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Sixteen distinct wordings preserve the gear model and solutions');
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved gear wording reproducible');
  }
  if(['linked-tetromino-repeat','linked-tetromino-strip'].includes(id)){
   const m=M.linkedGeometry(t),W=t.width,H=t.height,strip=id==='linked-tetromino-strip',occupied=new Set();
   assert(m.tiles.length>0&&M.polygonArea(m.points)===W*H,'Board area agrees with geometry');
   for(const tile of m.tiles){
     const keys=new Set(tile.map(p=>p.join(',')));
     assert(tile.length===4&&keys.size===4&&tile.every(([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<W&&y>=0&&y<H),'Each tile contains four distinct in-bounds unit cells');
     const neighbors=tile.map(([x,y])=>tile.filter(([a,b])=>Math.abs(a-x)+Math.abs(b-y)===1).length).sort((a,b)=>a-b);
     assert(neighbors.join(',')==='1,1,1,3','Tile has the exact T tetromino adjacency graph');
     for(const key of keys){assert(!occupied.has(key),'Tiles never overlap');occupied.add(key)}
   }
   let maximum;
   if(strip){
     // Independent exhaustive occupancy search on a two-row strip.
     // Branch on the first unresolved cell, either leave it empty or cover it
     // with a legal rotated T. Memoisation avoids re-solving suffixes.
     const masks=[];for(let x=0;x<W-2;x++)for(let y=0;y<2;y++)masks.push([[x,y],[x+1,y],[x+2,y],[x+1,1-y]].reduce((n,[a,b])=>n|(1<<(2*a+b)),0));
     const full=(1<<(2*W))-1,memo=new Map();
     const best=used=>{if(used===full)return 0;if(memo.has(used))return memo.get(used);const free=(~used)&full,bit=free&-free;let count=best(used|bit);for(const mask of masks)if((mask&bit)&&!(mask&used))count=Math.max(count,1+best(used|mask));memo.set(used,count);return count};
     maximum=best(0);
     assert(maximum===m.tiles.length&&maximum<W*H/4,'Exact search verifies maximum and disproves area-only packing bound');
     assert(t.parts.map(p=>p.answer).join(',')===[W*H/4,maximum,W*H-occupied.size].join(','),'Strip answers agree with independent maximum search and occupancy');
   }else{
     assert(W%4===0&&H%4===0&&occupied.size===W*H,'Constructive repeated layout covers every cell exactly once');
     assert(t.parts.map(p=>p.answer).join(',')===[W*H/16,W*H/4,0].join(','),'Block, tile and uncovered counts exact');
   }
   const variants=Array.from({length:16},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===16&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Sixteen original wordings preserve geometry and answers');
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved wording remains reproducible');
  }
  if(['linked-rectangle-algebra','linked-tiled-area-units'].includes(id)){
   const m=M.linkedGeometry(t),near=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),area=M.polygonArea,W=dist(m.points[0],m.points[1]),H=dist(m.points[1],m.points[2]);let expected;
   if(id==='linked-rectangle-algebra'){
     const parse=s=>{const m=s.match(/^(\d*)x \+ (\d+)$/);assert(m,'Well-formed linear side expression');return [Number(m[1]||1),Number(m[2])]},[a,c]=parse(m.expressions[0]),[b,d]=parse(m.expressions[1]),x=(d-c)/(a-b);
     assert(a!==b&&Number.isInteger(x)&&x>0&&near(a*x+c,W)&&near(b*x+d,W)&&near(H,t.height),'Unique positive algebraic solution matches both actual opposite sides');
     expected=[x,W,2*(W+H),area(m.points)];
   }else{
     const cols=W/t.length,rows=H/t.length,shaded=area(m.shaded),tile=t.length*t.length;
     assert(Number.isInteger(cols)&&Number.isInteger(rows)&&Number.isInteger(shaded/tile)&&near(shaded/area(m.points),t.part/rows),'Whole square tiles cover exactly the given shaded fraction');
     expected=[area(m.points)/tile,shaded/tile,shaded,shaded/10000];
   }
   assert(t.parts.length===expected.length&&t.parts.every((p,i)=>near(p.answer,expected[i])),'Independent algebra and square unit answers: '+id);
   const variants=Array.from({length:8},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===8&&variants.every(v=>JSON.stringify(v.parts.map(p=>[p.answer,p.unit]))===JSON.stringify(m.parts.map(p=>[p.answer,p.unit]))),'Eight equivalent original wordings preserve answers and units');
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved wording and solution reproducible');
  }
  if(['linked-triangle-angle-ratio','linked-point-angle-ratio'].includes(id)){
   const m=M.linkedGeometry(t),tri=id==='linked-triangle-angle-ratio',total=tri?180:360,near=(a,b)=>Math.abs(a-b)<1e-7,angles=t.parts.map(p=>p.answer),r=t.angles;
   assert(angles.every(a=>Number.isInteger(a)&&a>0&&a<total)&&near(angles.reduce((a,b)=>a+b,0),total)&&angles.every((a,i)=>near(a*r[0],angles[0]*r[i])),'Integer angles preserve ratio and correct total');
   const vector=(a,b)=>a.map((v,i)=>v-b[i]),cross=(u,v)=>u[0]*v[1]-u[1]*v[0],dot=(u,v)=>u[0]*v[0]+u[1]*v[1],opening=(u,v)=>Math.atan2(Math.abs(cross(u,v)),dot(u,v))*180/Math.PI;
   const p=m.points,actual=tri?p.map((v,i)=>opening(vector(p[(i+2)%3],v),vector(p[(i+1)%3],v))):p.slice(1).map((v,i)=>{const u=vector(v,p[0]),w=vector(p[1+(i+1)%3],p[0]);return ((Math.atan2(-cross(u,w),dot(u,w))*180/Math.PI)%360+360)%360});
   assert(actual.every((a,i)=>near(a,angles[i])),'Independently measured geometric openings match ratio answers, including reflex turns');
   const variants=Array.from({length:8},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===8&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Eight original equivalent wordings');
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved angle-ratio wording is reproducible');
  }
  if(['linked-rectangle-packing-grid','linked-rectangle-packing-mixed'].includes(id)){
   const m=M.linkedGeometry(t),W=t.width,H=t.height,a=t.baseLength,b=t.length,unit=a*b,area=M.polygonArea,near=(a,b)=>Math.abs(a-b)<1e-7;
   assert(a>b&&near(area(m.points),W*H)&&near(area(m.tile),unit),'Distinct side lengths and exact rectangular areas');
   const occupied=new Set(),orientations=new Set();
   for(const q of m.tiles){
     const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=x1-x0,h=y1-y0;
     assert(q.length===4&&q.every(p=>Number.isInteger(p[0])&&Number.isInteger(p[1]))&&x0>=0&&y0>=0&&x1<=W&&y1<=H&&near(area(q),unit)&&((w===a&&h===b)||(w===b&&h===a)),'Every fitted tile is congruent and completely within the rectangle');
     orientations.add(w);
     for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const k=x+','+y;assert(!occupied.has(k),'No overlapping fitted tiles');occupied.add(k)}
   }
   const count=(w,h)=>{let n=0;for(let y=h;y<=H;y+=h)for(let x=w;x<=W;x+=w)n++;return n},n1=count(a,b),n2=count(b,a),N=m.tiles.length,unused=W*H-occupied.size;
   assert(occupied.size===N*unit&&unused>=0,'Unused area is the actual uncovered area');
   let expected;
   if(id==='linked-rectangle-packing-grid'){
     assert(orientations.size===1&&N===Math.max(n1,n2),'Maximum of two uniform grid counts, not unrestricted packing');
     expected=[n1,n2,N,unused];
   }else{
     assert(orientations.size===2&&N===Math.floor(W*H/unit)&&N>Math.max(n1,n2),'Constructive mixed orientation solution reaches global area upper bound and beats both uniform grids');
     expected=[N,unused];
   }
   assert(t.parts.length===expected.length&&t.parts.every((p,i)=>near(p.answer,expected[i])),'Independent rectangular packing answers: '+id);
   const variants=Array.from({length:8},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===8&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)),'Eight equivalent original contexts: '+id);
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved wording and solution reproducible: '+id);
  }
  if(['linked-shared-height-regions','linked-hexagon-triangle-mosaic'].includes(id)){
   const m=M.linkedGeometry(t),near=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),area=M.polygonArea;
   let expected;
   if(id==='linked-shared-height-regions'){
     const [A,B,C,D,E,H]=m.points,heights=m.regions.map(q=>2*area(q)/dist(q[0],q[1]));
     assert(near(A[1],B[1])&&near(D[1],A[1])&&near(E[1],A[1])&&near(H[1],A[1])&&near(H[0],C[0]),'Collinear base and exact perpendicular foot');
     assert(A[0]<D[0]&&D[0]<E[0]&&E[0]<B[0]&&D[0]<H[0]&&H[0]<E[0],'Three distinct base regions and internal perpendicular foot');
     assert([dist(A,D),dist(D,E),dist(E,B)].every((v,i)=>near(v,[t.width,t.baseLength,t.length][i]))&&heights.every(h=>near(h,t.height)),'Stated base lengths and common height are geometrically exact');
     const T=area([A,B,C]),S=area(m.shaded);
     assert(near(T,m.regions.reduce((sum,q)=>sum+area(q),0))&&near(S,area(m.regions[1])),'The three disjoint triangular regions fill the whole triangle');
     expected=[dist(C,H),T,T-S];
   }else{
     const polys=m.pieces.map(ids=>ids.map(i=>m.points[i])),hex=polys[0],triangles=polys.slice(1),unit=area(triangles[0]),side=dist(hex[0],hex[1]);
     assert(triangles.length===t.n&&hex.length===6&&hex.every((p,i)=>near(dist(p,hex[(i+1)%6]),side))&&near(area(hex),6*unit),'Regular hexagon comprises six congruent triangle-area units');
     assert(triangles.every(q=>q.every((p,i)=>near(dist(p,q[(i+1)%3]),side))&&near(area(q),unit)&&q.filter(p=>hex.some(v=>dist(p,v)<1e-7)).length===2),'Each external equilateral triangle shares a full hexagon edge');
     const overlaps=(a,b)=>[a,b].every(poly=>poly.every((p,i)=>{const q=poly[(i+1)%poly.length],axis=[p[1]-q[1],q[0]-p[0]],proj=v=>v.map(z=>z[0]*axis[0]+z[1]*axis[1]),x=proj(a),y=proj(b);return Math.min(Math.max(...x),Math.max(...y))-Math.max(Math.min(...x),Math.min(...y))>1e-7}));
     assert(polys.every((q,i)=>polys.slice(i+1).every(r=>!overlaps(q,r))),'No positive-area overlap between mosaic pieces');
     const total=polys.reduce((sum,q)=>sum+area(q),0)/unit,shaded=m.shadedPieces.reduce((sum,i)=>sum+area(polys[i]),0)/unit,n=Math.round(shaded),d=Math.round(total),gcd=(a,b)=>b?gcd(b,a%b):a,g=gcd(n,d);
     assert(near(n,shaded)&&near(d,total)&&n===(t.shadeHex?6:t.n),'Shading contains the exact intended number of area units');
     expected=[total*t.length,shaded*t.length,n/g,d/g];
   }
   assert(t.parts.length===expected.length&&t.parts.every((p,i)=>near(p.answer,expected[i])),'Independent area and reduced fraction answers: '+id);
   const variants=Array.from({length:8},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===8&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Eight equivalent original wording variants: '+id);
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved wording and solution reproducible: '+id);
  }
  if(id==='linked-overlapping-regular-shapes'){
   const m=M.linkedGeometry(t),[A,B,C,D,E,F,P,Q]=m.points,near=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),angle=(a,o,b)=>{const u=a.map((x,i)=>x-o[i]),v=b.map((x,i)=>x-o[i]);return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
   const square=[A,B,C,D],triangle=[A,E,F];
   assert(square.every((p,i)=>near(dist(p,square[(i+1)%4]),dist(A,B))&&near(angle(square[(i+3)%4],p,square[(i+1)%4]),90)),'All four square sides and angles are exact');
   assert(triangle.every((p,i)=>near(dist(p,triangle[(i+1)%3]),dist(A,E))&&near(angle(triangle[(i+2)%3],p,triangle[(i+1)%3]),60)),'All three equilateral sides and angles are exact');
   const inside=(p,a,b)=>dist(p,a)>1e-7&&dist(p,b)>1e-7&&near(dist(a,p)+dist(p,b),dist(a,b));
   assert(inside(P,A,E)&&inside(P,B,C)&&inside(Q,A,F)&&inside(Q,C,D)&&near(angle(B,A,E),t.angle),'True interior intersections and given opening');
   assert(t.parts.length===2&&near(t.parts[0].answer,angle(A,P,C))&&near(t.parts[1].answer,angle(A,Q,C)),'Linked answers equal independently measured intersection angles');
   const variants=Array.from({length:8},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===8&&variants.every(v=>JSON.stringify(v.parts)===JSON.stringify(m.parts)&&v.note===m.note),'Eight equivalent original wording variants');
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved wording and solution remain reproducible');
  }
  if(['linked-boundary-posts','linked-reverse-area-percent','linked-crossed-triangles'].includes(id)){
   const m=M.linkedGeometry(t),near=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),area=M.polygonArea,perimeter=q=>q.reduce((sum,p,i)=>sum+dist(p,q[(i+1)%q.length]),0);
   let expected;
   if(id==='linked-boundary-posts'){
     const P=perimeter(m.points),posts=new Set();
     for(let i=0;i<4;i++){
       const a=m.points[i],b=m.points[(i+1)%4],n=dist(a,b)/t.spacing;
       assert(Number.isInteger(n)&&n>0,'Exact spacing on each boundary edge');
       for(let j=0;j<n;j++)posts.add(a.map((v,k)=>Math.round((v+(b[k]-v)*j/n)*1e7)).join(','));
     }
     expected=[P,posts.size];assert(posts.size===P/t.spacing,'Closed perimeter posts counted exactly once');
   }else if(id==='linked-reverse-area-percent'){
     const A=area(m.points),S=area(m.shaded);assert(Number.isInteger(S)&&near(100*S/A,t.percent),'Exact covered percentage and integer given area');
     expected=[A,dist(m.points[1],m.points[2]),A-S];
   }else{
     const [A,B,C,D,O]=m.points,angle=(a,o,b)=>{const u=a.map((x,i)=>x-o[i]),v=b.map((x,i)=>x-o[i]);return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
     assert(near(angle(A,O,C),180)&&near(angle(B,O,D),180)&&near(angle(O,A,B),t.angle)&&near(angle(A,B,O),t.rightAngle)&&near(angle(O,D,C),t.offset),'Actual crossed triangles match all given angles and collinearity');
     expected=[angle(A,O,B),angle(D,C,O),angle(B,O,C)];
     assert(near(expected[0],angle(D,O,C))&&near(expected[0]+expected[2],180),'Vertical and adjacent angles are consistent');
   }
   assert(t.parts.length===expected.length&&t.parts.every((p,i)=>near(p.answer,expected[i])),'Independent linked problem answers: '+id);
   const variants=Array.from({length:8},(_,wording)=>M.linkedGeometry({...t,wording}));
   assert(new Set(variants.map(v=>v.prompt)).size===8&&variants.every(v=>JSON.stringify(v.parts.map(p=>[p.answer,p.unit]))===JSON.stringify(m.parts.map(p=>[p.answer,p.unit]))),'Eight context variants preserve numerical answers and units: '+id);
   assert(t.prompt===m.prompt&&t.note===m.note,'Saved wording and worked solution remain reproducible');
  }
  if(['route-direction','measure-route-distance','route-compass-turn'].includes(id)){
   const p=t.measurePoints,m=M.calibratedGeometry(t),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-8;
   const bearing=((Math.atan2(p[2][0]-p[1][0],p[1][1]-p[2][1])*180/Math.PI)%360+360)%360;
   const directions=['North','North-east','East','South-east','South','South-west','West','North-west'];
   assert(Math.min(...Array.from({length:9},(_,i)=>Math.abs(bearing-i*45)))<1e-8,'Route uses exact eight-point compass directions');
   const lengths=p.map((a,i)=>dist(a,p[(i+1)%3]));
   assert(lengths.every((v,i)=>near(v,dist(m.points[i],m.points[(i+1)%3])/40)),'Route retains calibrated centimetre geometry');
   assert(M.polygonArea(p)>0.5,'Nondegenerate triangular route');
   if(id==='route-direction')assert(t.answer===directions[Math.round(bearing/45)%8]&&t.choices.length===8,'Compass direction matches actual B to C vector');
   else if(id==='route-compass-turn'){
     const u=p[1].map((v,i)=>v-p[0][i]),v=p[2].map((v,i)=>v-p[1][i]),cross=u[0]*v[1]-u[1]*v[0],dot=u[0]*v[0]+u[1]*v[1],signed=Math.atan2(cross,dot)*180/Math.PI,expected=Math.round(Math.abs(signed))+'° '+(signed>0?'clockwise':'anticlockwise');
     assert([45,90,135].some(a=>near(a,Math.abs(signed)))&&t.answer===expected&&t.choices.length===6&&new Set(t.choices).size===6,'Turn angle and sense match actual incoming and outgoing travel vectors, not the interior angle');
     assert(t.cfg.level!=='easy'||near(Math.abs(signed),90),'Easy compass turns are quarter-turns');
   }
   else{
     const expected=[...lengths,lengths.reduce((sum,v)=>sum+v,0)].map(v=>Math.round(v*10)/10);
     assert(t.parts.length===4&&t.parts.every((v,i)=>near(v.answer,expected[i])&&v.unit==='cm'&&v.tolerance===(i===3?.3:.1)),'All route lengths and total assessed with stated tolerances');
   }
  }
  if(id==='line-pair'){
   const m=M.linePairGeometry(t),[u,v]=m.lines.map(([a,b])=>b.map((x,i)=>x-a[i])),norm=Math.hypot(...u)*Math.hypot(...v),dot=(u[0]*v[0]+u[1]*v[1])/norm,cross=(u[0]*v[1]-u[1]*v[0])/norm;
   assert(t.relation==='Parallel'?Math.abs(cross)<1e-12:t.relation==='Perpendicular'?Math.abs(dot)<1e-12:Math.abs(dot)>1e-3&&Math.abs(cross)>1e-3,'Exact line relationship at every generated orientation');
   if(t.relation==='Parallel'){const w=m.lines[1][0].map((x,i)=>x-m.lines[0][0][i]);assert(Math.abs(u[0]*w[1]-u[1]*w[0])/Math.hypot(...u)>1,'Parallel lines remain distinct');}
  }
  if(['measure-side-angle','measure-longest-largest','measure-quad-features'].includes(id)){
   const m=M.calibratedGeometry(t),raw=t.measurePoints,n=raw.length;
   const length=i=>Math.hypot(raw[i][0]-raw[(i+1)%n][0],raw[i][1]-raw[(i+1)%n][1]);
   const angle=i=>{const a=raw[(i+n-1)%n],b=raw[i],c=raw[(i+1)%n],u=a.map((v,j)=>v-b[j]),v=c.map((v,j)=>v-b[j]);return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))))*180/Math.PI};
   for(let i=0;i<n;i++)assert(Math.abs(Math.hypot(m.points[i][0]-m.points[(i+1)%n][0],m.points[i][1]-m.points[(i+1)%n][1])/40-length(i))<1e-8&&Math.abs(m.angles[i]-angle(i))<1e-8,'Measurement diagram preserves scale and angles');
   const longest=Math.max(...raw.map((_,i)=>length(i))),largest=Math.max(...raw.map((_,i)=>angle(i))),round=v=>Math.round(v*10)/10;
   const expected=id==='measure-longest-largest'?[round(longest),Math.round(largest)]:id==='measure-quad-features'?[round(length(t.measureSide)),round(length((t.measureSide+2)%n)),Math.round(angle(t.measureVertex))]:[round(length(t.measureSide)),Math.round(angle(t.measureVertex))];
   assert(t.parts.length===expected.length&&t.parts.every((p,i)=>Math.abs(p.answer-expected[i])<1e-8&&p.tolerance===(p.unit==='cm'?.1:1)),'Independent measurements and tolerances agree');
  }
  if(id.startsWith('circle-match-')){
   const names=id==='circle-match-basic'?['Radius','Diameter','Circumference']:id==='circle-match-lines'?['Chord','Tangent','Arc']:['Sector','Segment','Annulus'];
   assert(t.circleParts.length===3&&new Set(t.circleParts).size===3&&names.every(n=>t.circleParts.includes(n)),'Circle matching permutation');
   assert(t.circleRotations.length===3&&t.circleRotations.every(a=>Number.isInteger(a)&&a>=0&&a<360),'Circle matching rotations');
   assert(t.parts.length===3&&t.parts.every((p,i)=>p.label===names[i]&&t.circleParts[p.answer-1]===p.label)&&new Set(t.parts.map(p=>p.answer)).size===3,'All three matches have exactly one correct diagram');
  }
  if(['linked-hexagon-fraction','linked-curved-perimeter','linked-triangle-strip','linked-mixed-tile-dimensions','linked-parallel-triangle'].includes(id)){
   const m=M.linkedGeometry(t),p=m.points,answers=t.parts.map(q=>q.answer),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7;
   let expected;
   if(id==='linked-hexagon-fraction'){
    const areas=p.map((q,i)=>M.polygonArea([[0,0],q,p[(i+1)%6]]));assert(p.length===6&&areas.every(a=>near(a,areas[0]))&&t.part>=1&&t.part<=5,'Six equal hexagon triangles');
    expected=[t.part,6*t.length,t.part*t.length];
   }else if(id==='linked-curved-perimeter'){
    assert(near(t.width*Math.PI,t.circumference)&&near(dist(p[0],p[1]),t.length),'Exact original circumference and straight side');
    expected=[t.circumference,t.circumference+2*dist(p[0],p[1])];
   }else if(id==='linked-triangle-strip'){
    const edges=new Map();for(const ids of m.pieces)for(let i=0;i<3;i++){const a=ids[i],b=ids[(i+1)%3],k=[a,b].sort((x,y)=>x-y).join(',');assert(near(dist(p[a],p[b]),t.length),'Equilateral triangle edge');edges.set(k,(edges.get(k)||0)+1)}
    const exposed=[...edges].filter(e=>e[1]===1).length;expected=[exposed,exposed*t.length];
   }else if(id==='linked-mixed-tile-dimensions'){
    const total=m.tiles.reduce((a,q)=>a+M.polygonArea(q),0);assert(near(total,M.polygonArea(p))&&m.tiles.every(q=>near(M.polygonArea(q),t.factor*t.length*t.length)),'Congruent tiles fill large rectangle');
    expected=[t.length,dist(p[1],p[2]),total];
   }else{
    const angle=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
    const [A,B,C]=p;expected=[angle(B,A,C),angle(A,B,C),angle(A,C,B)];
   }
   assert(answers.length===expected.length&&answers.every((v,i)=>near(v,expected[i])),'Independent linked geometry check: '+id);
  }
  if(["linked-triangle-in-rectangle","linked-segment-ratio","linked-strip-length","linked-arc-fraction-length","linked-rectangle-square-difference","linked-equal-perimeter-shapes","linked-nested-perimeter"].includes(id)){
    const m=M.linkedGeometry(t),p=m.points,ans=t.parts.map(x=>x.answer),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7;
    const angle=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
    const perimeter=q=>q.reduce((s,v,i)=>s+dist(v,q[(i+1)%q.length]),0);
    let expected;
    if(id==='linked-triangle-in-rectangle'){
      const [A,B,C,D,E]=p;assert(E[0]>D[0]&&E[0]<C[0]&&E[1]===D[1]&&near(angle(B,A,E),t.angle)&&near(angle(A,B,E),t.rightAngle),'Triangle inside exact rectangle with given angles');
      expected=[angle(D,A,E),angle(A,E,B),angle(E,B,C)];
    }else if(id==='linked-segment-ratio'){
      const a=dist(p[0],p[1]),b=dist(p[1],p[2]);assert(near(a/b,t.width/t.height)&&near(a+b,dist(p[0],p[2])),'Collinear ratio');
      expected=[a,b];
    }else if(id==='linked-strip-length'){
      const total=dist(p[0],p[1]),original=dist(p[5],p[4]);assert(near(original,t.n*t.length)&&near(total-original,t.offset*t.length),'Strip extension length');
      expected=[original/t.n,total];
    }else if(id==='linked-arc-fraction-length'){
      assert(t.n>t.part&&t.part>0&&t.length%t.n===0,'Exact circumference fraction');
      const a=t.length*t.part/t.n;expected=[a,t.length-a];
    }else if(id==='linked-rectangle-square-difference'){
      const a=p.slice(0,4),b=p.slice(4),w=dist(a[0],a[1]),W=dist(b[0],b[1]),H=dist(b[1],b[2]);
      assert(near(W-w,t.offset)&&near(w-H,t.length),'Rectangle relative dimensions');
      expected=[W,H,Math.abs(M.polygonArea(a)-M.polygonArea(b))];
    }else if(id==='linked-equal-perimeter-shapes'){
      const a=p.slice(0,3),b=p.slice(3);assert(a.every((q,i)=>near(dist(q,a[(i+1)%3]),t.length))&&near(perimeter(a),perimeter(b)),'Equilateral triangle and square equal perimeters');
      expected=[perimeter(a),dist(b[0],b[1]),M.polygonArea(b)];
    }else{
      const w=dist(p[0],p[1]),W=dist(m.inner[0],m.inner[1]),H=dist(m.inner[1],m.inner[2]);
      assert(near(w,W)&&near(H,W/2)&&near(perimeter(m.inner),3*w),'Inscribed rectangle spans square and is half height');
      expected=[w,perimeter(p)];
    }
    assert(ans.length===expected.length&&ans.every((x,i)=>near(x,expected[i])),'Independent figure verifies answers: '+id);
  }
  if(["linked-straight-right","linked-vertical-quadrilateral","linked-linear-gaps","linked-cut-square","linked-nested-squares","linked-square-arrangement","linked-isosceles-two-cases"].includes(id)){
    const m=M.linkedGeometry(t),p=m.points,ans=t.parts.map(x=>x.answer),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7;
    const angle=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
    let expected;
    if(id==='linked-straight-right'){
      assert(near(angle(p[0],p[1],p[2]),180)&&near(angle(p[2],p[1],p[3]),90)&&near(angle(p[2],p[1],p[4]),t.angle),'Straight/right givens');
      expected=[angle(p[3],p[1],p[4]),angle(p[0],p[1],p[4])];
    }else if(id==='linked-vertical-quadrilateral'){
      assert(near(angle(p[3],p[0],p[1]),90)&&near(angle(p[0],p[1],p[2]),90),'Two right angles');
      const C=p[2],ext=q=>C.map((v,i)=>2*v-q[i]);
      assert(near(angle(ext(p[1]),C,ext(p[3])),t.angle),'External opposite given matches the figure');
      expected=[angle(p[1],C,p[3]),angle(C,p[3],p[0])];
    }else if(id==='linked-linear-gaps'){
      assert(m.blocks.length===t.n&&m.blocks.every(q=>near(dist(q[0],q[1]),t.width)),'Identical blocks');
      const gaps=m.blocks.slice(1).map((q,i)=>dist(m.blocks[i][1],q[0])),total=dist(p[0],p[1]);
      assert(gaps.every(g=>near(g,gaps[0]))&&near(total,t.n*t.width+gaps.reduce((a,b)=>a+b,0)),'All gaps equal and fill span');
      expected=[m.blocks.reduce((a,q)=>a+dist(q[0],q[1]),0),gaps[0]];
    }else if(id==='linked-cut-square'){
      const w=dist(p[0],p[1]);assert(p.every((q,i)=>near(dist(q,p[(i+1)%4]),w)),'Original square');
      const a=p[0].map((v,i)=>(v+p[3][i])/2),b=p[1].map((v,i)=>(v+p[2][i])/2),q=[p[0],p[1],b,a];
      assert(near(M.polygonArea(q),M.polygonArea(p)/2),'Cut halves area');expected=[w,q.reduce((a,v,i)=>a+dist(v,q[(i+1)%4]),0)];
    }else if(id==='linked-nested-squares'){
      const w=dist(p[0],p[1]),l=dist(m.hole[0],m.hole[1]);
      assert(near(w/l,t.factor)&&m.hole.every(q=>q[0]>0&&q[0]<w&&q[1]<0&&q[1]>-w),'Nested square and ratio');
      expected=[l,M.polygonArea(p)-M.polygonArea(m.hole)];
    }else if(id==='linked-square-arrangement'){
      assert(m.pieces.every(q=>q.every((v,i)=>near(dist(v,q[(i+1)%4]),dist(q[0],q[1])))),'Three genuine squares');
      assert(near(m.pieces.reduce((a,q)=>a+M.polygonArea(q),0),M.polygonArea(p)),'Pieces exactly cover outer shape');
      expected=[dist(m.pieces[1][0],m.pieces[1][1]),M.polygonArea(p)];
    }else{
      const [a,b]=m.pieces,perimeter=q=>q.reduce((sum,v,i)=>sum+dist(v,q[(i+1)%3]),0);
      assert(near(dist(a[0],a[1]),t.length)&&near(dist(b[0],b[2]),t.length)&&near(perimeter(a),perimeter(b))&&M.polygonArea(a)>0&&M.polygonArea(b)>0,'Two distinct valid isosceles cases');
      assert(!near(dist(a[0],a[1]),dist(b[0],b[1]))&&near(dist(a[0],a[2]),dist(a[1],a[2]))&&near(dist(b[0],b[2]),dist(b[1],b[2])),'Both isosceles solutions have different bases');
      expected=[dist(a[0],a[2]),dist(b[0],b[1])];
    }
    assert(ans.length===expected.length&&ans.every((x,i)=>near(x,expected[i])),'Independent figure verifies answers: '+id);
  }
  if(["linked-rectangle-diagonal-angles","linked-right-triangle-exterior","linked-circle-fraction-angle","linked-tiled-rectangle","linked-packed-circles","linked-isosceles-perimeter-ratio"].includes(id)){
    const m=M.linkedGeometry(t),p=m.points,ans=t.parts.map(x=>x.answer),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7;
    const angle=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
    let expected;
    if(id==='linked-rectangle-diagonal-angles'){
      assert(near(angle(p[1],p[0],p[2]),t.angle)&&near(angle(p[0],p[1],p[2]),90),'Rectangle givens are geometrically correct');
      expected=[angle(p[3],p[0],p[2]),angle(p[0],p[2],p[3]),angle(p[1],p[2],p[0])];
    }else if(id==='linked-right-triangle-exterior'){
      assert(near(angle(p[1],p[0],p[2]),90)&&near(angle(p[0],p[1],p[2]),t.angle),'Right triangle givens');
      expected=[angle(p[0],p[2],p[1]),angle([p[1][0]+1,p[1][1]],p[1],p[2])];
    }else if(id==='linked-circle-fraction-angle'){
      assert(t.part>0&&t.part<t.n&&360%t.n===0,'Valid sector fraction');
      expected=[360*t.part/t.n,360*(t.n-t.part)/t.n];
    }else if(id==='linked-tiled-rectangle'){
      const W=dist(p[0],p[1]),H=dist(p[1],p[2]);
      assert(near(W/t.cols,t.width)&&near(H/t.rows,t.height),'Outer dimensions match repeated tile');
      expected=[W,H,M.polygonArea(p),2*(W+H)];
    }else if(id==='linked-packed-circles'){
      const W=dist(p[0],p[1]),H=dist(p[1],p[2]),small=m.circles.slice(t.cols),big=m.circles.slice(0,t.cols);
      assert(big.length===t.cols&&small.length===t.rows&&big.every(c=>near(2*c.radius,t.width)),'Both circle rows match counts');
      for(const row of [big,small]){
        assert(near(row[0].centre[0]-row[0].radius,0)&&near(row.at(-1).centre[0]+row.at(-1).radius,W),'Circle row fills width');
        assert(row.every((c,i)=>!i||near(dist(c.centre,row[i-1].centre),c.radius+row[i-1].radius)),'Adjacent circles tangent');
      }
      assert(near(H,2*(big[0].radius+small[0].radius)),'Rectangle height equals two diameters');
      expected=[W,2*small[0].radius];
    }else{
      const b=dist(p[0],p[1]),l=dist(p[1],p[2]);
      assert(near(l,dist(p[0],p[2]))&&near(b/l,t.width/t.height)&&near(b+2*l,t.factor*(t.width+2*t.height)),'Isosceles ratio and perimeter agree');
      expected=[b,l];
    }
    assert(ans.length===expected.length&&ans.every((x,i)=>near(x,expected[i])),'Independent geometry verifies every answer: '+id);
  }
  if(['linked-axes-complement','linked-right-isosceles-exterior','linked-shaded-triangle-hole','linked-rhombus-packing'].includes(id)){
   const m=M.linkedGeometry(t),p=m.points,ans=t.parts.map(q=>q.answer),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7;
   const angle=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
   let expected;
   if(id==='linked-axes-complement'){
     assert(near(angle(p[1],m.origin,p[4]),t.angle),'Given angle from positive y-axis');
     expected=[angle(p[0],m.origin,p[4]),angle(p[2],m.origin,p[5])];
   }else if(id==='linked-right-isosceles-exterior'){
     assert(near(dist(p[0],p[2]),dist(p[1],p[2]))&&near(angle(p[0],p[2],p[1]),t.linkedApex),'Isosceles triangle matches given apex');
     expected=[angle(p[1],p[0],p[2]),180-angle(p[0],p[1],p[2])];
   }else if(id==='linked-shaded-triangle-hole'){
     assert(m.hole.every(q=>q[0]>0&&q[0]<t.width&&q[1]<0&&q[1]>-t.height),'Triangle completely inside rectangle');
     assert(near(angle(m.hole[1],m.hole[0],m.hole[2]),90),'Right angle in removed triangle');
     const a=M.polygonArea(p),h=M.polygonArea(m.hole);expected=[a,h,a-h];
   }else{
     const pieces=m.pieces.map(indices=>indices.map(i=>p[i])),rh=pieces[4],sides=q=>q.map((v,i)=>dist(v,q[(i+1)%q.length])).sort((a,b)=>a-b),base=sides(pieces[0]);
     assert(pieces.slice(0,4).every(q=>sides(q).every((v,i)=>near(v,base[i]))&&near(angle(q[0],q[1],q[2])+angle(q[1],q[2],q[3]),180)),'Four congruent parallelograms');
     assert(sides(rh).every(v=>near(v,base[0])),'Central rhombus has four equal sloping sides');
     assert(near(angle(pieces[1][2],pieces[1][3],pieces[1][0]),t.angle),'Given angle matches lower-left parallelogram');
     expected=[angle(pieces[0][3],pieces[0][0],pieces[0][1]),angle(rh[3],rh[0],rh[1])];
   }
   assert(ans.length===expected.length&&ans.every((v,i)=>near(v,expected[i])),'SATs reasoning answers agree with actual figure: '+id);
  }
  if(['linked-cyclic-angles','linked-intersecting-chords','linked-regular-polygon-reverse'].includes(id)){
   const m=M.linkedGeometry(t),p=m.points,ans=t.parts.map(q=>q.answer),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7;
   const angle=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
   let expected;
   if(id==='linked-cyclic-angles'){
     const [A,B,C,D]=p;
     assert(p.every(q=>near(dist(q,m.centre),m.radius)),'Cyclic quadrilateral vertices lie on circle');
     assert(near(angle(B,A,C),t.arcBC/2)&&near(angle(B,C,A),t.arcAB/2)&&near(angle(C,A,D),t.arcCD/2),'All given angles match the figure');
     expected=[angle(A,B,C),angle(A,D,C),angle(A,C,D)];
     assert(near(expected[0]+expected[1],180),'Opposite cyclic angles supplement each other');
   }else if(id==='linked-intersecting-chords'){
     const [A,B,C,D]=p,P=m.crossing;
     assert(p.every(q=>near(dist(q,m.centre),m.radius))&&dist(P,m.centre)<m.radius,'All chord endpoints on same circle with interior crossing');
     assert(near(dist(A,P)+dist(P,B),dist(A,B))&&near(dist(C,P)+dist(P,D),dist(C,D)),'P lies inside both chord segments');
     assert(near(dist(A,P),t.ap)&&near(dist(P,B),t.pb)&&near(dist(C,P),t.cp),'All given lengths match actual chords');
     assert(near(dist(A,P)*dist(P,B),dist(C,P)*dist(P,D)),'Intersecting chord products agree');
     expected=[dist(P,D),dist(C,D),dist(A,B)-dist(C,D)];
     assert(expected[2]>0,'AB longer than CD as stated');
   }else{
     const [A,O,B,C]=p,exterior=angle(B,O,C),interior=angle(A,O,B),sides=360/exterior;
     assert(near(interior+exterior,180)&&near(sides,t.n),'Shown corner implies the intended regular polygon');
     expected=[exterior,sides,interior*sides];
   }
   assert(ans.length===3&&ans.every((v,i)=>near(v,expected[i])),'Linked geometry matches independent figure measurements: '+id);
  }
  if(['linked-annulus','linked-similar-rectangles'].includes(id)){
   const m=M.linkedGeometry(t),ans=t.parts.map(p=>p.answer),near=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
   let expected;
   if(id==='linked-annulus'){
     const [outer,inner]=m.circles.map(c=>c.radius);
     assert(outer>inner&&inner>0&&near(dist(m.points[0],m.points[1]),2*outer),'Concentric ring has positive inner radius and correct outer diameter');
     expected=[inner,Number((3.14*outer**2-3.14*inner**2).toFixed(2)),Number((3.14*2*outer+3.14*2*inner).toFixed(2))];
   }else{
     const a=m.points.slice(0,4),b=m.points.slice(4),k=dist(b[0],b[1])/dist(a[0],a[1]);
     assert(k>1&&a.every((p,i)=>near(dist(b[i],b[(i+1)%4]),k*dist(p,a[(i+1)%4]))),'Corresponding sides share scale factor');
     assert(near(M.polygonArea(b),M.polygonArea(a)*k*k),'Area scales by square of length factor');
     expected=[k,dist(b[1],b[2]),M.polygonArea(b)];
   }
   assert(ans.length===3&&ans.every((v,i)=>near(v,expected[i])),'Linked geometry agrees with independent geometry: '+id);
  }
  if(['linked-isosceles','linked-right-triangle'].includes(id)){
   const m=M.linkedGeometry(t),[A,B,C]=m.points,answers=t.parts.map(p=>p.answer),near=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
   const angle=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])*180/Math.PI};
   let expected;
   if(id==='linked-isosceles'){
    const left=angle(B,A,C),right=angle(A,B,C),apex=angle(A,C,B),extension=[B[0]+B[0]-A[0],B[1]+B[1]-A[1]];
    assert(near(dist(A,C),dist(B,C))&&near(apex,t.linkedApex)&&near(left+right+apex,180),'Isosceles diagram matches equal-side marks and given apex');
    expected=[left,right,angle(extension,B,C)];
    assert(near(right+expected[2],180),'Exterior angle uses the actual extended baseline');
   }else{
    const ab=dist(A,B),ac=dist(A,C),bc=dist(B,C),area=Math.abs((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))/2;
    assert(near(angle(B,A,C),90)&&near(ab,t.baseLength)&&near(ac,t.length)&&near(bc,t.hypotenuse),'Right-triangle diagram matches the given legs and Pythagorean triple');
    assert(near(ab*ab+ac*ac,bc*bc),'Pythagorean relationship holds');
    expected=[bc,ab+ac+bc,area];
   }
   assert(answers.length===expected.length&&answers.every((v,i)=>near(v,expected[i])),'Independent linked triangle answer: '+id);
  }
  if(['linked-equal-area-triangle','linked-equal-area-parallelogram','linked-l-area'].includes(id)){
   const m=M.linkedGeometry(t),p=m.points,answers=t.parts.map(q=>q.answer),near=(a,b)=>Math.abs(a-b)<1e-7,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
   // Independent shoelace area and Euclidean perimeter, from the actual
   // figure rather than the generator's expected-answer expression.
   const area=q=>Math.abs(q.reduce((s,a,i)=>{const b=q[(i+1)%q.length];return s+a[0]*b[1]-a[1]*b[0]},0))/2;
   let expected;
   if(id==='linked-l-area'){
    assert(p.length===6&&p.every((a,i)=>{const b=p[(i+1)%6],c=p[(i+2)%6];return dist(a,b)>0&&near((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]),0)}),'L-shape has six positive perpendicular edges');
    assert(near(dist(p[0],p[1]),t.width)&&near(dist(p[5],p[0]),t.height)&&near(dist(p[2],p[3]),t.notchWidth)&&near(dist(p[3],p[4]),t.notchHeight),'All L-shape givens agree with diagram');
    expected=[dist(p[4],p[5]),area(p),p.reduce((s,a,i)=>s+dist(a,p[(i+1)%6]),0)];
   }else{
    const triangle=id==='linked-equal-area-triangle',r=p.slice(0,4),shape=p.slice(4,triangle?7:8),base=shape[1].map((v,i)=>v-shape[0][i]),height=dist(m.foot,m.top),vertical=m.top.map((v,i)=>v-m.foot[i]);
    assert(near(dist(r[0],r[1]),t.width)&&near(dist(r[1],r[2]),t.height)&&near(dist(shape[0],shape[1]),t.base),'Equal-area figure shows the intended dimensions');
    assert(height>0&&near(base[0]*vertical[0]+base[1]*vertical[1],0)&&near(m.foot[1],shape[0][1])&&near(m.top[1],shape[2][1]),'Height is perpendicular and connects the base and opposite vertex/edge');
    assert(near(area(r),area(shape)),'Rectangle and comparison shape have equal shoelace areas');
    expected=[area(r),height];
   }
   assert(answers.length===expected.length&&answers.every((v,i)=>near(v,expected[i])),'Independent equal-area or L-shape geometry answers: '+id);
  }
  if(['linked-joined-squares','linked-rhombus-diagonals','linked-square-circle'].includes(id)){
   const m=M.linkedGeometry(t),p=m.points,ans=t.parts.map(q=>q.answer),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7,perimeter=p.reduce((sum,a,i)=>sum+dist(a,p[(i+1)%p.length]),0);
   let expected;
   if(id==='linked-joined-squares')expected=[dist(p[2],p[3]),M.polygonArea(p),perimeter];
   else if(id==='linked-rhombus-diagonals'){assert(p.every((a,i)=>near(dist(a,p[(i+1)%4]),dist(p[0],p[1]))),'Rhombus has four equal sides');expected=[dist(p[0],p[1]),perimeter,M.polygonArea(p)]}
   else{const side=dist(p[0],p[1]),radius=side/2;expected=[side,radius,Number((M.polygonArea(p)-3.14*radius**2).toFixed(2))]}
   assert(ans.length===3&&ans.every((a,i)=>near(a,expected[i])),'Linked shape answers agree with independent diagram measurements: '+id);
  }
  if(['build-offset-trapezium','build-circle-chord-radius'].includes(id)){
   const sol=M.labSolution(t),[A,B,C,D]=sol.points,d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7;
   assert(near(d(A,B),240),'Given chord/base length');
   if(id==='build-offset-trapezium'){
     assert(near(d(C,D),40*t.rightLength)&&near(A[1]-D[1],40*t.length)&&near(D[0]-A[0],40*t.offset)&&near(C[1],D[1]),'Offset trapezium matches all givens');
     assert(Math.abs(d(A,D)-d(B,C))>1e-6,'Trapezium is not isosceles');
     assert(near(M.polygonArea([A,B,C,D]),(6+t.rightLength)*t.length*1600/2),'Trapezium area invariant');
   }else{assert(near(d(A,C),40*t.length)&&near(d(B,C),40*t.length)&&near(sol.circles[0].r,40*t.length),'Circle passes through both chord endpoints');}
   assert(M.labCheck(sol,t).correct&&M.labCheck(sol,t).precise,'Exact solution passes');
   const reflected=JSON.parse(JSON.stringify(sol));reflected.points=reflected.points.map(([x,y])=>[x,2*A[1]-y]);assert(M.labCheck(reflected,t).precise,'Reflection accepted');
   const rotated=JSON.parse(JSON.stringify(sol));rotated.points=rotated.points.map(([x,y])=>[x*Math.cos(.37)-y*Math.sin(.37),x*Math.sin(.37)+y*Math.cos(.37)]);assert(M.labCheck(rotated,t).precise,'Rotation accepted');
   const missing=JSON.parse(JSON.stringify(sol));if(id==='build-offset-trapezium')missing.segments.pop();else missing.circles=[];assert(!M.labCheck(missing,t).correct,'Missing required object rejected');
   const distorted=JSON.parse(JSON.stringify(sol));if(id==='build-offset-trapezium')distorted.points[2][1]+=.8;else distorted.circles[0].r+=.8;assert(M.labCheck(distorted,t).correct&&!M.labCheck(distorted,t).precise,'Approximation not exact');
  }
  if(['build-rectangle-diagonal','build-parallelogram-diagonals'].includes(id)){
   const sol=M.labSolution(t),[A,B,C,D]=sol.points,d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7,mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
   const angle=(a,o,b)=>Math.acos(Math.max(-1,Math.min(1,((a[0]-o[0])*(b[0]-o[0])+(a[1]-o[1])*(b[1]-o[1]))/(d(a,o)*d(b,o)))))*180/Math.PI;
   assert(near(d(A,B),240)&&near(d(C,D),40*t.length)&&near(d(mid(A,B),mid(C,D)),0),'Oblique diagonal dimensions and bisection: '+id);
   assert(near(d(A,C),d(B,D))&&near(d(B,C),d(A,D)),'Opposite sides match');
   if(id==='build-rectangle-diagonal'){assert(near(d(A,C),40*t.rightLength),'Specified side');for(const [a,o,b] of [[D,A,C],[A,C,B],[C,B,D],[B,D,A]])assert(near(angle(a,o,b),90),'Rectangle right angle')}
   else {const a=angle(B,mid(A,B),C);assert(near(Math.min(a,180-a),t.angle),'Acute angle between diagonals')}
   assert(M.labCheck(sol,t).correct&&M.labCheck(sol,t).precise,'Exact oblique construction accepted');
   const reflected=JSON.parse(JSON.stringify(sol));reflected.points=reflected.points.map(([x,y])=>[x,2*A[1]-y]);assert(M.labCheck(reflected,t).precise,'Reflected construction accepted');
   const rotated=JSON.parse(JSON.stringify(sol));rotated.points=rotated.points.map(([x,y])=>[x*Math.cos(.37)-y*Math.sin(.37),x*Math.sin(.37)+y*Math.cos(.37)]);assert(M.labCheck(rotated,t).precise,'Rotated construction accepted');
   const missing=JSON.parse(JSON.stringify(sol));missing.segments.pop();assert(!M.labCheck(missing,t).correct,'Missing diagonal rejected');
   const distorted=JSON.parse(JSON.stringify(sol));distorted.points[2][1]+=.8;assert(M.labCheck(distorted,t).correct&&!M.labCheck(distorted,t).precise,'Approximate is not precise');
  }
  if(['build-square-diagonal','build-rhombus-diagonals','build-kite-diagonals'].includes(id)){
   const sol=M.labSolution(t),[A,B,C,D]=sol.points,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b)=>Math.abs(a-b)<1e-7,mid=C.map((v,i)=>(v+D[i])/2);
   assert(near(dist(A,B),240)&&near(dist(C,D),40*t.length),'Correct diagonal lengths: '+id);
   assert(near((B[0]-A[0])*(D[0]-C[0])+(B[1]-A[1])*(D[1]-C[1]),0),'Perpendicular diagonals');
   assert(near(dist(A,mid),40*t.offset)&&near(dist(A,C),dist(A,D))&&near(dist(B,C),dist(B,D)),'Diagonal midpoint and equal side pairs');
   if(id!=='build-kite-diagonals')assert(near(dist(A,C),dist(B,C)),'Rhombus or square equal sides');
   if(id==='build-square-diagonal')assert(near(dist(A,B),dist(C,D)),'Square equal diagonals');
   assert(M.labCheck(sol,t).precise,'Exact diagonal solution passes');
   const missing=JSON.parse(JSON.stringify(sol));missing.segments.pop();assert(!M.labCheck(missing,t).correct,'Missing drawn diagonal rejected');
   const distorted=JSON.parse(JSON.stringify(sol));distorted.points[2][1]+=.8;assert(M.labCheck(distorted,t).correct&&!M.labCheck(distorted,t).precise,'Approximate construction is not exact');
   const swapped=JSON.parse(JSON.stringify(sol));[swapped.points[2],swapped.points[3]]=[swapped.points[3],swapped.points[2]];assert(M.labCheck(swapped,t).precise,'Swapped opposite vertices accepted');
  }
  // Independently check the geometry and all answer parts for the new linked
  // families, not just the presence of finite values in the generated record.
  if(['linked-rectangle-perimeter','linked-frame-area','linked-trapezium-area','linked-parallelogram-angles'].includes(id)){
   const m=M.linkedGeometry(t),p=m.points,answers=t.parts.map(v=>v.answer);
   const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
   const approx=(a,b)=>Math.abs(a-b)<1e-7;
   const perimeter=p.reduce((s,a,i)=>s+dist(a,p[(i+1)%p.length]),0);
   const opening=(a,o,b)=>{const u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))))*180/Math.PI};
   let expected;
   if(id==='linked-rectangle-perimeter'){
    assert(approx(perimeter,2*(t.width+t.height)),'Rectangle perimeter invariant');
    expected=[dist(p[0],p[1]),M.polygonArea(p),M.polygonArea(p.slice(0,3))];
   }else if(id==='linked-frame-area'){
    expected=[t.width-2*t.length,t.height-2*t.length,2*t.length*(t.width+t.height)-4*t.length*t.length];
    assert(expected[0]>0&&expected[1]>0&&expected[2]<M.polygonArea(p),'Valid positive rectangular hole');
   }else if(id==='linked-trapezium-area'){
    const upper=dist(p[2],p[3]),foot=[p[2][0],p[1][1]];
    assert(approx(dist(p[1],p[2]),t.length)&&approx(dist(p[0],p[3]),t.length),'Equal physical trapezium legs');
    assert(approx(M.polygonArea(p),(t.width+upper)*t.height/2),'Trapezium area invariant');
    expected=[upper,perimeter,M.polygonArea([p[1],p[2],foot])];
   }else{
    assert(approx(opening(p[3],p[0],p[1]),t.angle)&&approx(opening(p[1],p[0],p[2]),t.rightAngle),'Parallelogram diagram matches both given angles');
    assert(approx(dist(p[0],p[1]),dist(p[2],p[3]))&&approx(dist(p[1],p[2]),dist(p[3],p[0])),'Parallelogram opposite sides equal');
    expected=[opening(p[0],p[1],p[2]),opening(p[1],p[2],p[0]),opening(p[0],p[2],p[3])];
   }
   assert(answers.length===expected.length&&answers.every((v,i)=>approx(v,expected[i])),'Linked geometry answer does not match diagram: '+id);
  }
  assert(t.type===id&&t.mode===mode&&typeof t.prompt==='string'&&t.prompt.length&&typeof t.answer==='string'&&t.answer.length&&typeof t.note==='string'&&t.note.length,'Missing task/answer/marking data: '+id+' '+level);
  let route;
  if(t.choices){route='Choice';counts.choice++;assert(t.choices.includes(t.answer),'Expected answer missing from choices: '+id)}
  else if(t.parts){route='Multi-part';counts.multipart++;assert(t.parts.length>=2&&t.parts.every(p=>Number.isFinite(p.answer)&&p.label&&p.unit),'Invalid subparts: '+id)}
  else if(M.labTypes.includes(id)||['draw','draw-reflex'].includes(id)){route='Drawing / construction';counts.construction++}
  else{route='Response';counts.response++}
  routes.add(route);
 }
 rows.push('| `'+id+'` | '+label.replace(/\|/g,'\\|')+' | '+(year===7?'KS3 opt-in':'Y'+year)+' | '+mode+' | '+memberships[0].id+' | '+[...routes].join(' / ')+' | '+(mapped[id]?'`'+mapped[id]+'`':'—')+' | 72/72 |');
}
const matrix=[
'# Geometry challenge family coverage — G7 working inventory',
'',
'Generated by `node scripts/99club/goodies-geometry-coverage-qa.js --write`. The default invocation checks the inventory against current code and fails on drift. Year labels are advisory teaching defaults, not a statutory curriculum certification.',
'',
'## Verified inventory and scope',
'',
'- '+ids.length+' native challenge families: '+primary.length+' primary/default and '+(ids.length-primary.length)+' opt-in enrichment. '+groups.length+' non-overlapping launcher groups.',
'- '+M.labTypes.length+' assessed construction task IDs mapped to '+methods.size+' illustrated guides. A shared guide may support two assessed outcomes.',
'- '+counts.generated.toLocaleString('en-GB')+' seeded task generation samples: 24 per difficulty, three difficulties, per family. Prompt, answer, marking note, type, mode, choice answer membership and finite multi-part answers checked.',
'- The assessment column identifies the response route inferred from actual generated records; it does **not** certify that every correct or incorrect response is assessed correctly.',
'- Current capture, batch and mixed publication use the shared Angles & geometry adapter. Every family still needs specific pupil/teacher rendering, answer leakage, alternative solution, save/reopen, and touch evidence recorded before sign-off. The generator test is not that evidence.',
'- This inventory covers the Angles & geometry widget only. Coordinate Grid, Geoboard, Measures and other geometry-related widgets need their own crosswalk. The absence of a standalone family here does not establish a whole-Studio curriculum gap.',
'',
'## Family-level inventory',
'',
'| Stable family ID | Challenge | Advisory stage | Mode | Launcher group ID | Assessment route | Illustrated method ID | Generation samples |',
'|---|---|---|---|---|---|---|---|',
...rows,
'',
'## Acceptance work remaining',
'',
'Use this exact inventory to record family-specific evidence for mathematical invariants, valid/invalid assessment, saved state, current/batch/mixed publishing, pupil and teacher output, graphical annex, touch and physical A4. Separate curriculum objective mapping (statutory/guidance/enrichment) from advisory year labels. Do not mark a family complete on the basis of this smoke test. For construction, record whether tool permissions and method evidence are verified separately from final geometry. For multi-part questions, record independent subpart marking and any teacher-only method credit.',
''
].join('\n');
if(process.argv.includes('--write'))fs.writeFileSync(path,matrix);
else assert(fs.readFileSync(path,'utf8')===matrix,'Geometry coverage matrix is stale; regenerate with --write and review changes');
console.log('Geometry family inventory: '+ids.length+' families, '+counts.generated+' generation records, '+M.labTypes.length+' assessed construction IDs, '+methods.size+' methods. No inventory drift.');

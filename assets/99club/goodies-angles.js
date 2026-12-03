/* Angles & geometry: common mathematical model, teaching diagrams, assessment and publishing. */
(function(root){
'use strict';
const constructionLibraryUrl=typeof document==='undefined'?null:new URL('geometry-construction-methods.json',document.currentScript?.src||new URL('/assets/99club/goodies-angles.js',document.baseURI)).href;
let constructionLibraryPromise=null;
function loadConstructionLibrary(){if(!constructionLibraryUrl)return Promise.reject(Error('Construction library requires a browser'));if(!constructionLibraryPromise)constructionLibraryPromise=fetch(constructionLibraryUrl).then(r=>{if(!r.ok)throw Error('Construction library unavailable');return r.json()}).then(d=>{if(d.schemaVersion!==2||!Array.isArray(d.methods)||d.methods.some(m=>!m.steps?.length||m.graphics?.frames?.length!==m.steps.length))throw Error('Invalid construction library');return d.methods}).catch(e=>{constructionLibraryPromise=null;throw e});return constructionLibraryPromise}
function constructionFrame(method,step=-1){const g=method.graphics;return [...g.initial,...g.frames.slice(0,Math.max(0,step+1)).flatMap(f=>f.add)]}
function constructionMethodGraphic(method,step=-1){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),add=(tag,attrs,content)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(content!=null)el.textContent=content;svg.append(el);return el};
 svg.setAttribute('viewBox',method.graphics.viewBox.join(' '));svg.setAttribute('role','img');svg.setAttribute('aria-label',method.title+(step<0?' — starting geometry':' — step '+(step+1)));svg.dataset.agMethodGraphic='1';svg.style.cssText='display:block;width:100%;height:auto;max-height:230px;background:#fff;border-radius:6px';
 const items=constructionFrame(method,step),style=k=>k==='result'?{stroke:'#16796c','stroke-width':2.5}:k==='construction'?{stroke:'#996c36','stroke-width':1.45,'stroke-dasharray':'5 3'}:{stroke:'#31434a','stroke-width':1.8};
 for(const o of items.filter(o=>o.kind!=='point')){const attrs={fill:'none',...style(o.style),'data-ag-method-primitive':o.kind};if(o.kind==='line')add('line',{x1:o.a[0],y1:o.a[1],x2:o.b[0],y2:o.b[1],...attrs});else if(o.kind==='circle')add('circle',{cx:o.center[0],cy:o.center[1],r:o.radius,...attrs});else if(o.kind==='arc'){const at=t=>[o.center[0]+o.radius*Math.cos(t*Math.PI/180),o.center[1]+o.radius*Math.sin(t*Math.PI/180)],a=at(o.start),b=at(o.end);add('path',{d:'M '+a.join(' ')+' A '+o.radius+' '+o.radius+' 0 '+(o.end-o.start>180?1:0)+' 1 '+b.join(' '),...attrs})}}
 for(const o of items.filter(o=>o.kind==='point')){add('circle',{cx:o.at[0],cy:o.at[1],r:3,fill:o.style==='result'?'#16796c':'#31434a','data-ag-method-primitive':'point'});add('text',{x:o.at[0]+15,y:o.at[1]-15,'font-size':13,'text-anchor':'middle','dominant-baseline':'central',fill:'#31434a',stroke:'#fff','stroke-width':3,'paint-order':'stroke','data-ag-point-label':o.label,'data-ag-label-anchor':o.at.join(' ')},o.label)}
 settlePointLabels(svg);return svg
}
const CONSTRUCTION_METHODS_BY_TASK={'shape-build':'triangle-sas','build-sss':'triangle-sss','build-equilateral':'triangle-equilateral','build-right':'triangle-right-legs','build-rectangle':'rectangle-sides','build-square':'square-on-side','build-midpoint':'midpoint','build-perpendicular':'perpendicular-at-point','build-circle':'circle-given-radius','build-asa':'triangle-asa','build-bisector':'midpoint','build-rhombus':'rhombus-side-angle','build-square-diagonal':'square-from-diagonal','build-rhombus-diagonals':'rhombus-from-diagonals','build-kite-diagonals':'kite-from-diagonals','build-rectangle-diagonal':'rectangle-from-diagonal','build-parallelogram-diagonals':'parallelogram-from-diagonals','build-thirds':'divide-segment-thirds','build-parallelogram':'parallelogram-sas','build-hypotenuse':'right-triangle-hypotenuse','build-semicircle':'angle-in-semicircle','build-angle-bisector':'angle-bisector','build-golden-section':'golden-section','build-tangent':'tangent-at-point','build-inscribed-square':'square-in-circle','build-inscribed-hexagon':'regular-hexagon','build-inscribed-octagon':'regular-octagon','build-centroid':'triangle-centroid','build-circumcircle':'triangle-circumcircle','build-incircle':'triangle-incircle','build-orthocentre':'triangle-orthocentre','build-external-tangents':'tangents-external-point','build-inscribed-pentagon':'regular-pentagon','build-find-circle-centre':'circle-centre','build-two-distance-locus':'two-distance-locus','build-equidistant-locus':'equidistant-fixed-radius-locus','build-perpendicular-from-point':'perpendicular-from-point','build-parallel-through-point':'parallel-through-point','build-isosceles-trapezium':'isosceles-trapezium','build-offset-trapezium':'offset-trapezium','build-circle-chord-radius':'circle-through-two-points','build-copy-angle':'copy-angle','build-common-external-tangents':'common-external-tangents','build-common-internal-tangents':'common-internal-tangents'};
// Challenge-specific guidance is generated from the same dimensions as assessment.
function challengeConstructionMethod(method,task){
 if(!task||method.id!==CONSTRUCTION_METHODS_BY_TASK[task.type])return method;
 const type=task.type,sol=labSolution(task),[A,B,C,E,M]=sol.points,mid=labAt(A,labSub(B,A),.5),length=task.length,fmt=n=>Number(n.toFixed(3)),L=(a,b,style='construction')=>({kind:'line',a,b,style}),P=(at,label,style='given')=>({kind:'point',at,label,style}),arc=(center,radius,p,span=22)=>{const t=Math.atan2(p[1]-center[1],p[0]-center[0])/D;return {kind:'arc',center,radius,start:t-span,end:t+span,style:'construction'}},circle=(center,radius,style='construction')=>({kind:'circle',center,radius,style});
 const steps=[],frames=[],add=(instruction,...objects)=>{steps.push(instruction);frames.push({add:objects})},initial=type==='build-circle'?[P(A,'A')]:[L(A,B,'given'),P(A,'A'),P(B,'B'),...(sol.givenCircle?[circle(sol.givenCircle.o,sol.givenCircle.r,'given')]:[]),...(externalPointChallenge(type)?[P(C,'P')]:[]),...(type==='build-copy-angle'?[L(A,C,'given'),P(C,'C')]:[])];
 if(type==='build-midpoint'||type==='build-bisector'){
   const r=150,h=Math.sqrt(r*r-120*120),x=[mid[0],mid[1]-h],y=[mid[0],mid[1]+h];
   add('Set the compass opening to more than 3 cm (for example 3.75 cm).',L(A,[A[0],A[1]-r]));
   add('Draw equal arcs from A and B on both sides of AB.',arc(A,r,x),arc(A,r,y),arc(B,r,x),arc(B,r,y));
   add('Join the intersections X and Y.',P(x,'X'),P(y,'Y'),L([mid[0],mid[1]-120],[mid[0],mid[1]+120],type==='build-bisector'?'result':'construction'));
   add('Mark M where the perpendicular bisector crosses AB. AM = MB = 3 cm.',P(mid,'M','result'));
 }else if(centreChallenge(type)){
   const spec=centreChallenge(type),pts=[A,B,C],model=triangleCentres(pts),centre=model[spec.kind];
   add('Construct AC = '+fmt(length)+' cm at '+task.angle+'° to AB, then join C to B.',L(A,C,'result'),L(B,C,'result'),P(C,'C'));
   for(let i=0;i<2;i++){
     const v=pts[i],b=pts[(i+1)%3],c=pts[(i+2)%3],names=['A','B','C'],side=names[(i+1)%3]+names[(i+2)%3];
     if(spec.kind==='centroid'){
       const m=model.midpoints[i],r=.65*labDist(b,c),h=Math.sqrt(r*r-labDist(b,m)**2),u=labSub(c,b),norm=[-u[1]/Math.hypot(...u),u[0]/Math.hypot(...u)],x=labAt(m,norm,h),y=labAt(m,norm,-h);
       add('Use equal compass arcs from the endpoints of '+side+' to locate its midpoint. Join that midpoint to '+names[i]+'.',arc(b,r,x),arc(c,r,x),arc(b,r,y),arc(c,r,y),L(x,y),P(m,'M'+(i+1)),L(v,m));
     }else if(spec.kind==='circumcentre'){
       const m=model.midpoints[i],r=Math.max(.65*labDist(b,c),labDist(b,centre)+8),h=Math.sqrt(r*r-labDist(b,m)**2),u=labSub(c,b),norm=[-u[1]/Math.hypot(...u),u[0]/Math.hypot(...u)],x=labAt(m,norm,h),y=labAt(m,norm,-h);
       add('Draw equal arcs from both ends of '+side+'. Join their crossings to construct the perpendicular bisector.',arc(b,r,x),arc(c,r,x),arc(b,r,y),arc(c,r,y),L(x,y),P(m,'M'+(i+1)));
     }else if(spec.kind==='incentre'){
       const r=.48*Math.min(labDist(v,b),labDist(v,c)),x=labAt(v,labSub(b,v),r/labDist(v,b)),y=labAt(v,labSub(c,v),r/labDist(v,c)),z=labAt(x,labSub(y,v),1);
       add('Bisect the interior angle at '+names[i]+' using equal compass openings on both arms and intersecting arcs.',arc(v,r,x),arc(v,r,y),arc(x,r,z),arc(y,r,z),L(v,model.bisectorFeet[i]));
     }else{
       add('Draw the perpendicular from '+names[i]+' to the opposite side '+side+' (or its extension).',L(v,model.altitudeFeet[i]),P(model.altitudeFeet[i],'F'+(i+1)));
     }
   }
   add('Mark '+spec.label+' at the intersection of the two construction lines.',P(centre,spec.label,'result'));
   if(spec.kind==='circumcentre')add('Set the compass opening from O to any vertex. Draw the circle through all three vertices.',L(centre,A),circle(centre,model.circumradius,'result'));
   if(spec.kind==='incentre')add('Construct the perpendicular from I to one side. Transfer that distance to the compass and draw the circle touching all three sides.',L(centre,model.contacts[0]),P(model.contacts[0],'T'),circle(centre,model.inradius,'result'));
 }else if(type==='build-copy-angle'){
   const r=80,x=labAt(A,labSub(B,A),r/labDist(A,B)),y=C,z=labAt(B,labSub(A,B),r/labDist(A,B)),w=E;
   add('Set the compass opening to AC. Draw an arc centred at A through C and mark its crossing X on AB.',arc(A,r,x),arc(A,r,y),P(x,'X'));
   add('Keep the same opening. Draw an arc from B meeting BA at Y.',arc(B,r,z),P(z,'Y'));
   add('Pick up the exact distance XC with the compass. Draw an arc centred at Y to meet the previous arc at D on the same side of AB as C.',arc(z,labDist(x,y),w),P(w,'D','result'));
   add('Join B to D. Angle ABD equals angle BAC because the three sides of the compass triangles match.',L(B,w,'result'));
 }else if(commonTangentChallenge(type)){
   const R=length*LAB_UNIT,r=task.rightLength*LAB_UNIT,internal=type==='build-common-internal-tangents',a=internal?R+r:R-r;
   add('Draw the two circles centred at A and B with radii '+fmt(length)+' cm and '+fmt(task.rightLength)+' cm.',circle(A,R,'result'),circle(B,r,'result'));
   add('Find the midpoint M of AB. Draw the auxiliary circle with diameter AB.',P(mid,'M'),circle(mid,labDist(mid,A)));
   const pairs=commonTangentPairs(A,B,R,r,internal),hits=tangentContacts(A,B,a);
   add('Draw a circle centred at A of radius '+fmt(a/LAB_UNIT)+' cm ('+(internal?'sum':'difference')+' of the radii). Mark its intersections X₁ and X₂ with the diameter circle.',circle(A,a),...hits.map((p,i)=>P(p,'X'+(i+1))));
   add('Draw rays from A through X₁ and X₂. Mark T₁ and T₂ where those rays meet the original larger circle.',...pairs.flatMap(([t,u],i)=>[L(A,t),P(t,'T'+(i+1),'result')]));
   add('Through B construct parallel radii on the '+(internal?'opposite':'same')+' side of AB. Mark U₁ and U₂ on the smaller circle.',...pairs.flatMap(([t,u],i)=>[L(B,u),P(u,'U'+(i+1),'result')]));
   add('Join corresponding contact points T₁ to U₁ and T₂ to U₂. Both tangents are perpendicular to both contact radii.',...pairs.map(([t,u])=>L(t,u,'result')));
 }else if(externalPointChallenge(type)){
   const F=[C[0],A[1]],h=labDist(C,F),span=64,r=Math.hypot(h,span),x=[F[0]-span,F[1]],y=[F[0]+span,F[1]],k=Math.sqrt(90*90-span*span),g=[F[0],F[1]-k],j=[F[0],F[1]+k];
   add('From P draw equal arcs crossing AB at X and Y.',arc(C,r,x),arc(C,r,y),P(x,'X'),P(y,'Y'));
   add('Construct the perpendicular bisector of XY. It passes through P and meets AB at F.',arc(x,90,g),arc(x,90,j),arc(y,90,g),arc(y,90,j),L(C,j),P(F,'F'));
   if(type==='build-perpendicular-from-point')add('Join P to F. PF is perpendicular to AB.',L(C,F,'result'));
   else{
     const u=[C[0],C[1]-40],v=[C[0],C[1]+40],z=[C[0]+80,C[1]],opening=Math.hypot(40,80);
     add('Mark points U and V equally far from P on the perpendicular.',L(u,v),arc(C,40,u),arc(C,40,v),P(u,'U'),P(v,'V'));
     add('Draw equal arcs centred at U and V to meet at W. Draw PW. It is parallel to AB.',arc(u,opening,z),arc(v,opening,z),P(z,'W'),L(C,z,'result'));
   }
 }else if(type==='build-offset-trapezium'){
   const f=[E[0],A[1]];
   add('Mark F on AB, '+fmt(task.offset)+' cm from A.',P(f,'F'));
   add('Construct a perpendicular through F and mark D '+fmt(length)+' cm from F.',L(f,E),arc(f,length*LAB_UNIT,E),P(E,'D'));
   add('Through D construct a parallel to AB towards B. Mark C so DC = '+fmt(task.rightLength)+' cm.',L(E,C),arc(E,task.rightLength*LAB_UNIT,C),P(C,'C'));
   add('Join A to D and B to C to finish the trapezium.',L(A,E,'result'),L(E,C,'result'),L(B,C,'result'));
 }else if(type==='build-circle-chord-radius'){
   const radius=length*LAB_UNIT;
   add('Set the compass opening to '+fmt(length)+' cm. Draw arcs from A and B on the same side of AB.',arc(A,radius,C,30),arc(B,radius,C,30));
   add('Mark their intersection C. It is the centre of the required circle.',P(C,'C','result'));
   add('Keep the opening unchanged and draw the circle centred at C through A and B.',L(C,A),L(C,B),circle(C,radius,'result'));
 }else if(type==='build-isosceles-trapezium'){
   const n=[mid[0],mid[1]-task.length*LAB_UNIT],r=task.rightLength*LAB_UNIT/2;
   add('Construct the midpoint M of AB and its perpendicular bisector.',P(mid,'M'),L(mid,[mid[0],n[1]-30]));
   add('Mark N on the perpendicular at the given height of '+fmt(task.length)+' cm.',arc(mid,task.length*LAB_UNIT,n),P(n,'N'));
   add('Construct a perpendicular to MN through N. It is parallel to AB.',L([n[0]-r-25,n[1]],[n[0]+r+25,n[1]]));
   add('Set the compass to half the shorter base, '+fmt(task.rightLength/2)+' cm. Mark C and D on opposite sides of N.',arc(n,r,C),arc(n,r,E),P(C,'C'),P(E,'D'),L(C,E,'result'));
   add('Join B to C and A to D to complete the isosceles trapezium.',L(B,C,'result'),L(A,E,'result'));
 }else if(type==='build-find-circle-centre'){
   const o=sol.givenCircle.o;
   add('Choose a third point C on the circumference, well away from both ends of AB. Draw chord BC.',P(C,'C'),L(B,C));
   for(const [a,b,label] of [[A,B,'AB'],[B,C,'BC']]){
     const m=labAt(a,labSub(b,a),.5),v=labSub(b,a),n=[-v[1]/Math.hypot(...v),v[0]/Math.hypot(...v)],r=Math.max(.65*labDist(a,b),labDist(a,o)+10),h=Math.sqrt(r*r-labDist(a,m)**2),x=labAt(m,n,h),y=labAt(m,n,-h);
     add('Construct the perpendicular bisector of chord '+label+' using equal compass arcs.',arc(a,r,x),arc(b,r,x),arc(a,r,y),arc(b,r,y),L(x,y));
   }
   add('Mark the intersection O. It is equally distant from all three points on the circle.',P(o,'O','result'),L(o,A),L(o,B),L(o,C));
 }else if(type==='build-two-distance-locus'||type==='build-equidistant-locus'){
   const r=length*LAB_UNIT;
   if(type==='build-two-distance-locus'){
     add('Set the compass to '+fmt(length)+' cm and draw a circle centred at A.',circle(A,r));
     add('Keep the same opening and draw a circle centred at B.',circle(B,r));
     add('Mark BOTH intersections P and Q. Each is '+fmt(length)+' cm from A and B.',P(C,'P','result'),P(E,'Q','result'));
   }else{
     const ar=150,h=Math.sqrt(ar*ar-120*120),x=[mid[0],mid[1]-h],y=[mid[0],mid[1]+h];
     add('Find the midpoint M of AB and construct its perpendicular bisector with equal compass arcs.',arc(A,ar,x),arc(B,ar,x),arc(A,ar,y),arc(B,ar,y),P(mid,'M'),L([mid[0],mid[1]-r-15],[mid[0],mid[1]+r+15]));
     add('Draw a circle centred at M with radius '+fmt(length)+' cm.',circle(mid,r));
     add('Mark both points P and Q where the perpendicular bisector meets the circle.',P(E,'P','result'),P(M,'Q','result'));
   }
 }else if(type==='build-external-tangents'){
   const radius=length*LAB_UNIT;
   add('Draw a circle centred at A with radius '+fmt(length)+' cm. B lies outside it.',circle(A,radius,'result'));
   add('Find the midpoint M of AB using equal compass arcs from A and B.',P(mid,'M'));
   add('Draw the auxiliary circle with centre M and radius MA = MB.',circle(mid,labDist(mid,A)));
   add('Mark the two intersections T and U of the circles.',P(C,'T','result'),P(E,'U','result'));
   add('Join B to T and B to U. Both radii meet their tangents at right angles.',L(B,C,'result'),L(B,E,'result'),L(A,C),L(A,E));
 }else if(type==='build-tangent'||inscribedSides(type)){
   const radius=length*40;
   add('Draw a circle centred at A with radius '+fmt(length)+' cm.',circle(A,radius,'result'));
   if(type==='build-tangent'){
     add('Mark T where the circle meets AB.',P(C,'T','result'));
     add('Construct a perpendicular to AB through T.',L([C[0],C[1]+radius],[C[0],C[1]-radius]));
     add('Mark U on the perpendicular, '+fmt(task.tangentLength)+' cm from T. Draw TU.',arc(C,task.tangentLength*40,E),P(E,'U','result'),L(C,E,'result'));
   }else{
     const verts=sol.points.slice(2),n=verts.length,name=i=>String.fromCharCode(80+i),v=i=>verts[i%n];
     if(n===5){
       const north=[A[0],A[1]-radius],south=[A[0],A[1]+radius],m=[A[0],A[1]+radius/2],x=[A[0],A[1]+radius*(1-Math.sqrt(5))/2],opening=labDist(v(0),x);
       add('Mark P on AB. Construct the perpendicular diameter through A, marking its ends N and K.',P(v(0),'P'),L(north,south),P(north,'N'),P(south,'K'));
       add('Find the midpoint M of AK.',P(m,'M'));
       add('With centre M and opening MP, draw an arc crossing AN at X.',L(m,v(0)),arc(m,labDist(m,v(0)),x,24),P(x,'X'));
       add('Pick up the exact length PX with the compass. It is the side length of the regular pentagon.',L(v(0),x));
       for(let i=1;i<n;i++)add('With centre '+name(i-1)+', step the unchanged compass opening to '+name(i)+' on the circumference.',arc(v(i-1),opening,v(i),17),P(v(i),name(i)));
       add('Check that the last vertex T is one compass opening from P.',arc(v(4),opening,v(0),17));
     }else if(n===6){
       add('Mark P where the circle meets AB. Keep the compass opening equal to the circle radius.',P(v(0),'P'));
       for(let i=1;i<n;i++)add('With centre '+name(i-1)+', step the same compass opening around the circumference to '+name(i)+'.',arc(v(i-1),radius,v(i),17),P(v(i),name(i)));
       add('Check that the last vertex U is exactly one compass opening from P.',arc(v(5),radius,v(0),17));
     }else{
       add('Mark P on AB and extend PA through A to mark the opposite vertex '+name(n/2)+'.',L(v(0),v(n/2)),P(v(0),'P'),P(v(n/2),name(n/2)));
       add('Construct the perpendicular diameter through A, marking '+name(n/4)+' and '+name(3*n/4)+'.',L(v(n/4),v(3*n/4)),P(v(n/4),name(n/4)),P(v(3*n/4),name(3*n/4)));
       if(n===8)for(let i=1;i<4;i+=2){
         const prev=v(i-1),next=v(i+1),hit=v(i),op=v(i+4),cross=labAt(A,labSub(hit,A),Math.SQRT2);
         add('Bisect the right angle between the radii to '+name(i-1)+' and '+name(i+1)+'. Extend the bisector through A to obtain '+name(i)+' and '+name(i+4)+'.',arc(prev,radius,cross,18),arc(next,radius,cross,18),L(hit,op),P(hit,name(i)),P(op,name(i+4)));
       }
     }
     add('Join consecutive vertices in order and close the polygon. All '+n+' sides and all '+n+' interior angles are equal.',...verts.map((p,i)=>L(p,v(i+1),'result')));
   }
 }else if(type==='build-angle-bisector'){
   const X=labAt(A,labSub(B,A),2/3),Z=E;
   add('Construct AC = 4 cm at '+task.angle+'° to AB.',L(A,C,'result'),P(C,'C'));
   add('With compass centre A and radius 4 cm, mark X on AB and C on the other arm.',arc(A,160,X,12),arc(A,160,C,12),P(X,'X'));
   add('Keep the same opening and draw arcs centred at X and C. Choose their intersection D inside the angle, other than A.',arc(X,160,Z,20),arc(C,160,Z,20),P(Z,'D','result'));
   add('Join A to D. Both angles are '+fmt(task.angle/2)+'°.',L(A,Z,'result'));
 }else if(type==='build-golden-section'){
   const G=sol.points[2],o=labAt(A,labSub(B,A),.5),c=[B[0],B[1]-120],f=labAt(c,labSub(A,c),120/labDist(A,c));
   add('Find the midpoint M of AB.',P(o,'M'));
   add('At B construct a perpendicular. Mark C on it so BC = AM = 3 cm.',L(B,c),P(c,'C'));
   add('Join A to C.',L(A,c));
   add('With centre C and compass opening CB, draw an arc crossing segment CA between C and A. Label this intersection F.',arc(c,120,f),P(f,'F'));
   add('With centre A and radius AF, mark G on AB.',arc(A,labDist(A,f),G),P(G,'G','result'));
 }else if(type==='build-hypotenuse'||type==='build-semicircle'){
   const o=labAt(A,labSub(B,A),.5),r=labDist(A,o),name=type==='build-semicircle'?'T':'C';
   add('Find and mark the midpoint M of AB.',P(o,'M'));
   add('Draw a circle centred at M passing through A and B.',circle(o,r,type==='build-semicircle'?'result':'construction'));
   if(type==='build-hypotenuse')add('Set the compass to '+fmt(length)+' cm. Draw an arc from A intersecting the circle at C.',arc(A,length*40,C),P(C,name,'result'));
   else add('Choose any point T on the circumference other than A or B.',P(C,name,'result'));
   add('Join '+name+' to A and B. The angle at '+name+' is 90° because AB is a diameter.',L(A,C,'result'),L(B,C,'result'));
 }else if(type==='build-thirds'){
   const u=[30,-55],p=labAt(A,u,1),q=labAt(A,u,2),r=labAt(A,u,3),F=sol.points[2],G=sol.points[3];
   add('Draw an auxiliary ray from A at a convenient angle to AB.',L(A,r));
   add('Use the same compass opening to mark X, Y and Z consecutively on the ray.',arc(A,Math.hypot(...u),p,15),arc(p,Math.hypot(...u),q,15),arc(q,Math.hypot(...u),r,15),P(p,'X'),P(q,'Y'),P(r,'Z'));
   add('Join Z to B. Through X and Y draw lines parallel to ZB.',L(r,B),L(p,F),L(q,G));
   add('Mark the two intersections with AB. The three intervals are equal.',P(F,'P','result'),P(G,'Q','result'));
 }else if(type==='build-circle'){
   add('Set the compass opening to '+fmt(length)+' cm.',L(A,[A[0],A[1]-length*40]));
   add('Place the compass at A and draw one full circle.',circle(A,length*40,'result'));
 }else if(type==='build-perpendicular'||type==='build-right'){
   add('Align the set square or protractor with AB at A. Draw a 90° ray.',L(A,[A[0],Math.max(10,C[1]-30)]));
   add('Measure '+fmt(length)+' cm from A along the perpendicular and mark C.',arc(A,length*40,C),P(C,'C'),L(A,C,'result'));
   if(type==='build-right')add('Join B to C.',L(B,C,'result'));
 }else if(type==='build-sss'||type==='build-equilateral'){
   add('Set the compass to '+fmt(length)+' cm and draw an arc from A.',arc(A,length*40,C,30));
   add('Set the compass to '+fmt(task.rightLength)+' cm and draw an arc from B intersecting the first at C.',arc(B,task.rightLength*40,C,30),P(C,'C'));
   add('Join A to C and B to C.',L(A,C,'result'),L(B,C,'result'));
 }else if(type==='build-asa'){
   add('At A construct the '+task.angle+'° ray from AB.',L(A,C));
   add('At B construct the '+task.rightAngle+'° ray from BA on the same side.',L(B,C),P(C,'C'));
   add('Join both remaining sides at C.',L(A,C,'result'),L(B,C,'result'));
 }else if(type==='build-rectangle-diagonal'){
   add('Find the midpoint M of the given diagonal AB.',P(mid,'M'));
   add('Draw the circle with centre M and radius MA = 3 cm.',circle(mid,120));
   add('Set the compass to '+fmt(task.rightLength)+' cm. Draw an arc from A to meet the circle at C.',arc(A,40*task.rightLength,C),P(C,'C'));
   add('Draw the diameter through C and M. Mark D at the opposite intersection of this line and the circle.',L(C,E),P(E,'D'));
   add('Join A to C, C to B, B to D and D to A.',L(A,C,'result'),L(C,B,'result'),L(B,E,'result'),L(E,A,'result'));
 }else if(type==='build-parallelogram-diagonals'){
   add('Find the midpoint M of the given diagonal AB.',P(mid,'M'));
   add('Using a protractor, draw a line through M making an acute angle of '+task.angle+'° with AB.',L(C,E));
   add('Set the compass to '+fmt(length/2)+' cm and mark C and D on opposite sides of M on this line.',arc(mid,20*length,C),arc(mid,20*length,E),P(C,'C'),P(E,'D'));
   add('Join A to C, C to B, B to D and D to A.',L(A,C,'result'),L(C,B,'result'),L(B,E,'result'),L(E,A,'result'));
 }else if(diagonalChallenge(type)){
   const middle=labAt(C,labSub(E,C),.5),cm=fmt(labDist(A,middle)/LAB_UNIT),half=fmt(length/2);
   if(type==='build-kite-diagonals'){
     add('Measure '+cm+' cm from A along AB and mark M.',P(middle,'M'));
     add('Construct a perpendicular to AB through M using a set square.',L(C,E));
   }else{
     const r=150,h=Math.sqrt(r*r-120*120),x=[mid[0],mid[1]-h],y=[mid[0],mid[1]+h];
     add('Draw equal compass arcs from A and B on both sides of AB, using an opening greater than 3 cm.',arc(A,r,x),arc(B,r,x),arc(A,r,y),arc(B,r,y));
     add('Join the crossings to construct the perpendicular bisector of AB. Mark M at its intersection with AB.',L([mid[0],Math.min(C[1],x[1])-12],[mid[0],Math.max(E[1],y[1])+12]),P(middle,'M'));
   }
   add('Set the compass opening to '+half+' cm. Mark C and D on opposite sides of M on the perpendicular.',arc(middle,20*length,C),arc(middle,20*length,E),P(C,'C'),P(E,'D'),L(C,E));
   add('Join A to C, C to B, B to D and D to A to complete the quadrilateral.',L(A,C,'result'),L(C,B,'result'),L(B,E,'result'),L(E,A,'result'));
 }else if(type==='build-rectangle'||type==='build-square'){
   add('At A draw a perpendicular to AB. Mark D '+fmt(length)+' cm from A.',L(A,[A[0],Math.max(10,E[1]-25)]),arc(A,length*40,E),P(E,'D'),L(A,E,'result'));
   add('At B draw a perpendicular on the same side. Mark C '+fmt(length)+' cm from B.',L(B,[B[0],Math.max(10,C[1]-25)]),arc(B,length*40,C),P(C,'C'),L(B,C,'result'));
   add('Join C to D to complete the shape.',L(C,E,'result'));
 }else if(type==='build-parallelogram'){
   add('At A draw a ray making '+task.angle+'° with AB.',L(A,E));
   add('Set the compass to '+fmt(length)+' cm and mark D on the ray.',arc(A,length*40,E),P(E,'D'),L(A,E,'result'));
   add('Draw arcs centred at B (radius '+fmt(length)+' cm) and D (radius 6 cm). Choose their intersection C that completes the parallelogram.',arc(B,length*40,C),arc(E,240,C),P(C,'C'));
   add('Join B to C and C to D.',L(B,C,'result'),L(C,E,'result'));
 }else if(type==='build-rhombus'){
   add('At A draw a ray making '+task.angle+'° with AB.',L(A,E));
   add('Set the compass to 6 cm and mark D on the ray.',arc(A,240,E),P(E,'D'),L(A,E,'result'));
   add('Draw arcs of radius 6 cm from B and D to intersect at C, other than A.',arc(B,240,C),arc(E,240,C),P(C,'C'));
   add('Join B to C and C to D.',L(B,C,'result'),L(C,E,'result'));
 }else{
   add('At A use the protractor to draw the '+task.angle+'° ray from AB.',L(A,C));
   add('Set the compass to '+fmt(length)+' cm and mark C on the ray.',arc(A,length*40,C),P(C,'C'),L(A,C,'result'));
   add('Join B to C.',L(B,C,'result'));
 }
 const bounds=[];for(const o of [...initial,...frames.flatMap(f=>f.add)]){if(o.kind==='line')bounds.push(o.a,o.b);else if(o.kind==='point')bounds.push(o.at);else if(o.kind==='circle')bounds.push([o.center[0]-o.radius,o.center[1]-o.radius],[o.center[0]+o.radius,o.center[1]+o.radius]);else if(o.kind==='arc'){for(let t=o.start;t<o.end;t+=5)bounds.push([o.center[0]+o.radius*Math.cos(t*D),o.center[1]+o.radius*Math.sin(t*D)]);bounds.push([o.center[0]+o.radius*Math.cos(o.end*D),o.center[1]+o.radius*Math.sin(o.end*D)])}}
 const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1]),x=Math.min(...xs)-28,y=Math.min(...ys)-28,w=Math.max(...xs)-x+28,h=Math.max(...ys)-y+28;
 const given=['AB = 6 cm'],cm=v=>fmt(v)+' cm',deg=v=>fmt(v)+'°';
 let title=method.title;
 switch(type){
   case 'build-circle':given.splice(0,given.length,'Centre A','Radius = '+cm(length));break;
   case 'build-midpoint':title='Construct the midpoint of AB';break;
   case 'build-bisector':title='Construct the perpendicular bisector of AB';break;
   case 'build-sss':case 'build-equilateral':given.push('AC = '+cm(length),'BC = '+cm(task.rightLength));break;
   case 'build-right':case 'build-perpendicular':given.push('AC = '+cm(length),'Angle BAC = 90°');break;
   case 'build-rectangle':case 'build-square':given.push('BC = '+cm(length),'Four right angles');break;
   case 'build-asa':given.push('Angle BAC = '+deg(task.angle),'Angle ABC = '+deg(task.rightAngle));break;
   case 'build-tangent':given.push('Circle radius = '+cm(length),'TU = '+cm(task.tangentLength));break;
   case 'build-copy-angle':given.splice(0,given.length,'Given angle BAC and arm BA');break;
   case 'build-common-external-tangents':case 'build-common-internal-tangents':given.push('Radius at A = '+cm(length),'Radius at B = '+cm(task.rightLength));break;
   case 'build-perpendicular-from-point':case 'build-parallel-through-point':given.splice(0,given.length,'Given segment AB and external point P');break;
   case 'build-offset-trapezium':given.push('CD = '+cm(task.rightLength),'Perpendicular height = '+cm(length),'AF = '+cm(task.offset));break;
   case 'build-circle-chord-radius':given.push('Radius = '+cm(length));break;
   case 'build-isosceles-trapezium':given.push('CD = '+cm(task.rightLength),'Perpendicular height = '+cm(length));break;
   case 'build-find-circle-centre':given.splice(0,given.length,'Given circle and chord AB');break;
   case 'build-two-distance-locus':given.push('Distance from A and B = '+cm(length));break;
   case 'build-equidistant-locus':given.push('Radius from midpoint M = '+cm(length));break;
   case 'build-external-tangents':case 'build-inscribed-pentagon':case 'build-inscribed-square':case 'build-inscribed-hexagon':case 'build-inscribed-octagon':given.push('Circle radius = '+cm(length));break;
   case 'build-centroid':case 'build-circumcircle':case 'build-incircle':case 'build-orthocentre':given.push('AC = '+cm(length),'Angle BAC = '+deg(task.angle));break;
   case 'build-angle-bisector':given.push('AC = 4 cm','Angle BAC = '+deg(task.angle));break;
   case 'build-golden-section':title='Divide AB in the golden ratio';break;
   case 'build-hypotenuse':given.push('AC = '+cm(length),'Angle ACB = 90°');break;
   case 'build-semicircle':title='Construct a right angle on a circle';break;
   case 'build-thirds':title='Divide AB into three equal parts';break;
   case 'build-parallelogram':given.push('AD = '+cm(length),'Angle BAD = '+deg(task.angle));break;
   case 'build-rectangle-diagonal':given.push('One side = '+cm(task.rightLength));break;
   case 'build-parallelogram-diagonals':given.push('CD = '+cm(length),'Acute angle between diagonals = '+deg(task.angle));break;
   case 'build-square-diagonal':case 'build-rhombus-diagonals':case 'build-kite-diagonals':given.push('CD = '+cm(length));if(type==='build-kite-diagonals')given.push('AM = '+cm(task.offset));break;
   case 'build-rhombus':given.push('All four sides = 6 cm','Angle BAD = '+deg(task.angle));break;
   case 'shape-build':given.push('AC = '+cm(length),'Angle BAC = '+deg(task.angle));break;
 }
 return {...method,title,challengeSpecific:true,objective:task.prompt,given,steps,checks:[task.answer||method.checks.join('; ')],graphics:{viewBox:[x,y,w,h],initial,frames}};
}
// Independent construction checks use explicitly assigned point roles, never
// a pixel comparison with the illustrated example. Length tolerance 0.01 cm;
// angular tolerance 0.01 degrees. No claim is made about the tool sequence.
const INDEPENDENT_METHOD_ROLES={
 midpoint:['A','B','M'],
 'perpendicular-at-point':['A','B','P','X'],
 'perpendicular-from-point':['A','B','P','F'],
 'angle-bisector':['A','O','B','Z'],
 'parallel-through-point':['A','B','P','Q'],
 'triangle-equilateral':['A','B','C'],
 'square-on-side':['A','B','C','D'],
 'square-from-diagonal':['A','B','C','D'],
 'rhombus-from-diagonals':['A','B','C','D'],
 'kite-from-diagonals':['A','B','C','D'],
 'rectangle-from-diagonal':['A','B','C','D'],
 'parallelogram-from-diagonals':['A','B','C','D'],
 'rectangle-sides':['A','B','C','D'],
 'parallelogram-sas':['A','B','C','D'],
 'rhombus-side-angle':['A','B','C','D'],
 'isosceles-trapezium':['A','B','C','D'],
 'offset-trapezium':['A','B','C','D'],
 'circle-through-two-points':['A','B','C'],
 'circle-centre':['A','B','C','O'],
 'tangent-at-point':['O','T','X'],
 'tangents-external-point':['O','P','T₁','T₂'],
 'regular-hexagon':['O','A','B','C','D','E','F'],
 'square-in-circle':['O','A','B','C','D'],
 'regular-octagon':['O','A','B','C','D','E','F','G','H'],
 'regular-pentagon':['O','A','B','C','D','E'],
 'triangle-circumcircle':['A','B','C','O'],
 'triangle-incircle':['A','B','C','I','F'],
 'divide-segment-thirds':['A','B','P','Q'],
 'golden-section':['A','B','G'],
 'triangle-centroid':['A','B','C','G'],
 'triangle-orthocentre':['A','B','C','H'],
 'angle-in-semicircle':['A','B','T'],
 'copy-angle':['A','O','B','P','Q','S'],
 'triangle-sss':['A','B','C'],
 'triangle-asa':['A','B','C'],
 'triangle-sas':['A','B','C'],
 'triangle-right-legs':['A','B','C'],
 'right-triangle-hypotenuse':['A','B','C'],
 'common-external-tangents':['O','P','T1','T2','U1','U2'],
 'common-internal-tangents':['O','P','T1','T2','U1','U2'],
 'two-distance-locus':['A','B','P₁','P₂'],
 'equidistant-fixed-radius-locus':['A','B','M','P','Q'],
 'circle-given-radius':['A']
};
// Each numerical given is entered by the teacher/pupil, not derived from
// the illustrative solution. The result reports missing targets separately.
const INDEPENDENT_METHOD_DIMENSIONS={
 'triangle-sss':[['AB','AB (cm)'],['AC','AC (cm)'],['BC','BC (cm)']],
 'triangle-asa':[['AB','AB (cm)'],['angleA','Angle BAC (°)'],['angleB','Angle ABC (°)']],
 'triangle-sas':[['AB','AB (cm)'],['AC','AC (cm)'],['angleA','Angle BAC (°)']],
 'triangle-right-legs':[['AB','AB (cm)'],['AC','AC (cm)']],
 'right-triangle-hypotenuse':[['AB','Hypotenuse AB (cm)'],['AC','AC (cm)']],
 'rectangle-sides':[['AB','AB (cm)'],['AD','AD (cm)']],
 'square-from-diagonal':[['AB','Diagonal AB (cm)']],
 'rhombus-from-diagonals':[['AB','Diagonal AB (cm)'],['CD','Diagonal CD (cm)']],
 'kite-from-diagonals':[['AB','Diagonal AB (cm)'],['CD','Diagonal CD (cm)'],['AM','AM (cm)']],
 'rectangle-from-diagonal':[['AB','Diagonal AB (cm)'],['side','One side (cm)']],
 'parallelogram-from-diagonals':[['AB','Diagonal AB (cm)'],['CD','Diagonal CD (cm)'],['angleDiagonals','Acute angle between diagonals (°)']],
 'parallelogram-sas':[['AB','AB (cm)'],['AD','AD (cm)'],['angleA','Angle DAB (°)']],
 'rhombus-side-angle':[['angleA','Angle DAB (°)']],
 'isosceles-trapezium':[['AB','AB (cm)'],['CD','CD (cm)'],['height','Height (cm)']],
 'offset-trapezium':[['AB','AB (cm)'],['CD','CD (cm)'],['height','Height (cm)'],['offset','AF (cm)']],
 'circle-through-two-points':[['AB','Chord AB (cm)'],['radius','Radius (cm)']],
 'two-distance-locus':[['radius','Given distance (cm)']],
 'equidistant-fixed-radius-locus':[['radius','Given radius (cm)']],
 'circle-given-radius':[['radius','Given radius (cm)']]
};
function independentConstructionCheck(st,id,assignment,targets={}){
 const roles=id==='two-distance-locus'&&['0','1','infinite'].includes(String(targets.solutionCount))?['A','B',...(String(targets.solutionCount)==='1'?['P₁']:[])]:INDEPENDENT_METHOD_ROLES[id];if(!roles)return {supported:false,ready:false,correct:false,checks:[]};
 const ids=roles.map(k=>assignment[k]);if(ids.some(i=>!Number.isInteger(i)||!st.points[i])||(id!=='two-distance-locus'||String(targets.solutionCount)!=='infinite')&&new Set(ids).size!==ids.length)return {supported:true,ready:false,correct:false,checks:[]};
 const p=Object.fromEntries(roles.map((k,i)=>[k,st.points[ids[i]]])),{A,B,C,D:Q,O,M,P:U,F,G,H,I,T,X,Z}=p,checks=[],preciseAngle=LAB_ANGLE_TOLERANCE_DEG,preciseLength=LAB_LENGTH_TOLERANCE_CM*LAB_UNIT,eps=preciseLength;
 const d=labDist,v=labSub,dot=labDot,cross=labCross,near=(a,b)=>Math.abs(a-b)<=eps;
 const angle=(a,b)=>Math.hypot(...a)>1e-8&&Math.hypot(...b)>1e-8?Math.atan2(Math.abs(cross(a,b)),dot(a,b))/D:NaN;
 const lineDist=(q,a,b)=>d(a,b)>1e-8?Math.abs(cross(v(b,a),v(q,a)))/d(a,b):Infinity;
 const perp=(a,b)=>Math.abs(angle(a,b)-90)<=preciseAngle;
 const parallel=(a,b)=>Math.min(angle(a,b),180-angle(a,b))<=preciseAngle;
 const segment=(a,b)=>d(a,b)>eps&&labLines(st).some(l=>lineDist(a,l.a,l.ray?labAt(l.a,l.v,100):l.b)<=eps&&lineDist(b,l.a,l.ray?labAt(l.a,l.v,100):l.b)<=eps&&[a,b].every(q=>{const t=dot(v(q,l.a),l.v)/dot(l.v,l.v);return l.infinite||t>=-eps/Math.hypot(...l.v)&&(l.ray||t<=1+eps/Math.hypot(...l.v))}));
 const onSegment=(q,a,b)=>lineDist(q,a,b)<=eps&&dot(v(q,a),v(b,a))>=0&&dot(v(q,b),v(a,b))>=0;
 const circleError=(o,r)=>r>1e-8?Math.min(...st.circles.filter(c=>!isLabArc(c)&&labVisible(st,'circles',c)&&st.points[c.i]&&c.r>1e-8).map(c=>Math.max(d(st.points[c.i],o),Math.abs(c.r-r)))):Infinity;
 const circle=(o,r)=>circleError(o,r)<=preciseLength;
 const test=(label,ok,detail)=>checks.push({label,ok:!!ok,...(detail?{detail}:{})});
 // Verification tolerances are independent of display rounding and zoom.
 const residual=(label,error,tolerance,unit,divisor=1)=>{const value=error/divisor,limit=tolerance/divisor,detail=Number.isFinite(value)?'Error '+(value===0?'0':value<.0001?value.toExponential(2):value.toFixed(4))+unit+'; tolerance '+limit+unit:'Undefined geometric relationship';test(label,Number.isFinite(error)&&error<=tolerance,detail)};
 const directionError=(a,b,wanted)=>{if(Math.hypot(...a)<1e-8||Math.hypot(...b)<1e-8)return Infinity;const actual=Math.atan2(Math.abs(cross(a,b)),dot(a,b))/D;return wanted===0?Math.min(actual,180-actual):Math.abs(actual-wanted)};
 const distanceCheck=(label,error)=>residual(label,error,preciseLength,' cm',LAB_UNIT);
 const angleCheck=(label,error)=>residual(label,error,preciseAngle,'°');
 const polygon=pts=>{test('All sides are drawn',pts.every((a,i)=>segment(a,pts[(i+1)%pts.length])));test('Shape is non-degenerate and does not cross itself',validRegion(pts,pts.map((_,i)=>i)))};
 const triangle=()=>{test('Triangle has three non-collinear vertices',lineDist(C,A,B)>eps);polygon([A,B,C])};
 if(id==='midpoint'){distanceCheck('M lies halfway along AB',d(A,B)>1e-8?d(M,labAt(A,v(B,A),.5)):Infinity);test('AB is drawn',segment(A,B))}
 else if(id==='perpendicular-at-point'||id==='perpendicular-from-point'){
   const from=id==='perpendicular-at-point'?U:F,to=id==='perpendicular-at-point'?X:U;
   test('Reference line AB is drawn',segment(A,B));distanceCheck('Foot lies on the line AB',lineDist(from,A,B));angleCheck('Constructed line is perpendicular',directionError(v(B,A),v(to,from),90));test('Perpendicular is drawn',segment(from,to));
 }else if(id==='angle-bisector'){
   const a=v(A,O),b=v(B,O),z=v(Z,O),ab=angle(a,b),az=angle(a,z),zb=angle(z,b);test('Both angle arms are drawn',segment(O,A)&&segment(O,B));test('Bisector lies inside a non-degenerate angle',ab>preciseAngle&&ab<180-preciseAngle&&Math.abs(az+zb-ab)<=preciseAngle);angleCheck('Both half angles are equal',Math.abs(az-zb));test('Bisector is drawn',segment(O,Z));
 }else if(id==='parallel-through-point'){test('Reference line AB is drawn',segment(A,B));angleCheck('PQ is parallel to AB',directionError(v(B,A),v(p.Q,U),0));test('Parallel line is distinct from AB',lineDist(U,A,B)>preciseLength);test('Parallel line is drawn',segment(U,p.Q))}
 else if(id==='triangle-equilateral'){triangle();distanceCheck('Three sides are equal',Math.max(d(A,B),d(B,C),d(C,A))-Math.min(d(A,B),d(B,C),d(C,A)))}
 else if(['rectangle-from-diagonal','parallelogram-from-diagonals'].includes(id)){
   polygon([A,C,B,Q]);test('Both diagonals are drawn',segment(A,B)&&segment(C,Q));
   distanceCheck('Diagonals bisect each other',d(labAt(A,v(B,A),.5),labAt(C,v(Q,C),.5)));
   if(id==='rectangle-from-diagonal'){
     distanceCheck('Diagonals are equal',Math.abs(d(A,B)-d(C,Q)));
     for(const [a,o,b] of [[Q,A,C],[A,C,B],[C,B,Q],[B,Q,A]])angleCheck('Right angle',directionError(v(a,o),v(b,o),90));
   }
 }else if(['square-from-diagonal','rhombus-from-diagonals','kite-from-diagonals'].includes(id)){
   const middle=labAt(C,v(Q,C),.5),kite=id==='kite-from-diagonals';
   polygon([A,C,B,Q]);test('Both diagonals are drawn',segment(A,B)&&segment(C,Q));
   angleCheck('Diagonals meet at 90°',directionError(v(B,A),v(Q,C),90));
   distanceCheck('AB bisects CD',lineDist(middle,A,B));test('The diagonals meet inside AB',onSegment(middle,A,B)&&d(middle,A)>eps&&d(middle,B)>eps);
   if(kite){distanceCheck('AC and AD are equal',Math.abs(d(A,C)-d(A,Q)));distanceCheck('BC and BD are equal',Math.abs(d(B,C)-d(B,Q)));test('The two pairs have different lengths',Math.abs(d(A,C)-d(B,C))>eps)}
   else{distanceCheck('Both diagonals bisect each other',d(middle,labAt(A,v(B,A),.5)));if(id==='square-from-diagonal')distanceCheck('Diagonals are equal',Math.abs(d(A,B)-d(C,Q)))}
 }else if(id==='offset-trapezium'){
   polygon([A,B,C,Q]);angleCheck('AB and DC are parallel in the same direction',directionError(v(B,A),v(C,Q),0));test('DC points in the direction AB',dot(v(B,A),v(C,Q))>0);
   test('AB is longer than CD',d(A,B)>d(C,Q)+eps);
   const t=dot(v(Q,A),v(B,A))/dot(v(B,A),v(B,A)),u=dot(v(C,A),v(B,A))/dot(v(B,A),v(B,A));
   test('Both upper vertices project onto AB',t>=0&&u<=1&&t<u);test('The two non-parallel sides have different lengths',Math.abs(d(A,Q)-d(B,C))>eps);
 }else if(id==='circle-through-two-points'){
   test('Chord AB is drawn',segment(A,B));distanceCheck('Centre C is equidistant from A and B',Math.abs(d(C,A)-d(C,B)));distanceCheck('Circle centred at C through A and B is drawn',circleError(C,d(C,A)));
 }else if(['square-on-side','rectangle-sides','parallelogram-sas','rhombus-side-angle','isosceles-trapezium'].includes(id)){
   polygon([A,B,C,Q]);angleCheck('AB is parallel to CD',directionError(v(B,A),v(Q,C),0));
   if(id==='isosceles-trapezium'){distanceCheck('AD and BC are equal',Math.abs(d(A,Q)-d(B,C)));test('AB is longer than CD',d(A,B)>d(C,Q)+eps)}
   else{angleCheck('AD is parallel to BC',directionError(v(Q,A),v(C,B),0));distanceCheck('Opposite sides are equal',Math.max(Math.abs(d(A,B)-d(C,Q)),Math.abs(d(A,Q)-d(B,C))));if(id==='square-on-side'||id==='rectangle-sides')angleCheck('Angle at A is a right angle',directionError(v(B,A),v(Q,A),90));if(id==='square-on-side'||id==='rhombus-side-angle')distanceCheck('Adjacent sides are equal',Math.abs(d(A,B)-d(A,Q)))}
 }else if(id==='circle-centre'||id==='triangle-circumcircle'){test('A, B and C are not collinear',lineDist(C,A,B)>eps);distanceCheck('O is equidistant from A, B and C',Math.max(d(O,A),d(O,B),d(O,C))-Math.min(d(O,A),d(O,B),d(O,C)));distanceCheck('Circle through A, B and C is present',circleError(O,d(O,A)));if(id==='triangle-circumcircle')triangle()}
 else if(id==='tangent-at-point'){const r=d(O,T),errors=st.circles.filter(c=>!isLabArc(c)&&labVisible(st,'circles',c)&&st.points[c.i]&&c.r>0).map(c=>Math.max(d(st.points[c.i],O),Math.abs(c.r-r)));distanceCheck('Circle centred at O passes through T',Math.min(...errors));angleCheck('TX is perpendicular to OT',directionError(v(O,T),v(X,T),90));test('Tangent line is drawn',segment(T,X))}
 else if(id==='tangents-external-point'){const t=p['T₁'],u=p['T₂'];test('Both contacts lie on the circle',circle(O,d(O,t))&&near(d(O,t),d(O,u)));test('P lies outside the circle',d(O,U)>d(O,t)+eps);test('Two distinct perpendicular tangents are drawn',d(t,u)>2*eps&&perp(v(O,t),v(U,t))&&perp(v(O,u),v(U,u))&&segment(U,t)&&segment(U,u))}
 else if(['regular-hexagon','square-in-circle','regular-octagon','regular-pentagon'].includes(id)){
   const pts=roles.slice(1).map(k=>p[k]),r=d(O,A);polygon(pts);test('All vertices lie on the drawn circle',circle(O,r)&&pts.every(q=>near(d(O,q),r)));angleCheck('Every side subtends the required central angle',Math.max(...pts.map((q,i)=>directionError(v(q,O),v(pts[(i+1)%pts.length],O),360/pts.length))));
 }else if(id==='triangle-incircle'){triangle();test('I is inside the triangle',[[A,B,C],[B,C,A],[C,A,B]].every(([a,b,c])=>cross(v(b,a),v(I,a))*cross(v(b,a),v(c,a))>0));test('F is the perpendicular contact on BC',onSegment(F,B,C)&&perp(v(I,F),v(C,B)));test('Circle touches all three sides',circle(I,d(I,F))&&[[A,B],[B,C],[C,A]].every(([a,b])=>near(lineDist(I,a,b),d(I,F))))}
 else if(id==='divide-segment-thirds'){test('P and Q lie at one third and two thirds along AB',d(A,B)>3*eps&&d(U,labAt(A,v(B,A),1/3))<=eps&&d(p.Q,labAt(A,v(B,A),2/3))<=eps);test('AB is drawn',segment(A,B))}
 else if(id==='golden-section'){test('G divides AB in the golden ratio',d(A,B)>2*eps&&d(G,labAt(A,v(B,A),(Math.sqrt(5)-1)/2))<=eps);test('AB is drawn',segment(A,B))}
 else if(id==='triangle-centroid'){triangle();test('G is the intersection of the medians',d(G,labAt(A,v(labAt(B,v(C,B),.5),A),2/3))<=eps)}
 else if(id==='triangle-orthocentre'){triangle();test('H lies on the altitudes from A and B',Math.abs(dot(v(H,A),v(C,B)))/d(C,B)<=eps&&Math.abs(dot(v(H,B),v(C,A)))/d(C,A)<=eps)}
 else if(id==='angle-in-semicircle'){const m=labAt(A,v(B,A),.5);test('Circle has AB as its diameter',circle(m,d(A,B)/2)&&near(d(m,T),d(A,B)/2));test('Angle ATB is a right angle',perp(v(A,T),v(B,T)));test('Both sides are drawn',segment(T,A)&&segment(T,B))}
 else if(id==='copy-angle'){
   test('Original and copied angle arms are drawn',segment(O,A)&&segment(O,B)&&segment(U,p.Q)&&segment(U,p.S));
   const original=angle(v(A,O),v(B,O)),copied=angle(v(p.Q,U),v(p.S,U));test('Original angle is non-degenerate',original>preciseAngle&&original<180-preciseAngle);angleCheck('Copied angle equals original angle',Math.abs(original-copied))
 }else if(['triangle-sss','triangle-asa','triangle-sas','triangle-right-legs','right-triangle-hypotenuse'].includes(id)){
   triangle();if(id==='triangle-right-legs')test('Angle BAC is 90°',perp(v(B,A),v(C,A)));if(id==='right-triangle-hypotenuse')test('Angle ACB is 90°',perp(v(A,C),v(B,C)))
 }else if(id==='common-external-tangents'||id==='common-internal-tangents'){
   const t=p.T1,u=p.T2,x=p.U1,y=p.U2,R=d(O,t),r=d(U,x),internal=id==='common-internal-tangents';
   test('Two disjoint circles are drawn',circle(O,R)&&circle(U,r)&&d(O,U)>R+r);
   test('Contacts lie on the corresponding circles',near(d(O,u),R)&&near(d(U,y),r)&&d(t,u)>2*eps&&d(x,y)>2*eps);
   for(const [a,b] of [[t,x],[u,y]]){const va=v(b,a);test('Common tangent is drawn perpendicular to both radii',segment(a,b)&&perp(v(O,a),va)&&perp(v(U,b),va));test(internal?'Centres on opposite sides of tangent':'Centres on same side of tangent',(cross(va,v(O,a))*cross(va,v(U,a))<0)===internal)}
 }else if(id==='two-distance-locus'){
   const count=String(targets.solutionCount??'2'),expected=Number(targets.radius)*LAB_UNIT,a=p['P₁'],b=p['P₂'],r=Number.isFinite(expected)&&expected>0?expected:a?d(A,a):NaN,ab=d(A,B);
   if(Number.isFinite(r)&&r>0){
     test('Equal-radius loci are drawn',circle(A,r)&&circle(B,r));
     const actual=ab<1e-7?'infinite':Math.abs(ab-2*r)<=1e-6?'1':ab>2*r?'0':'2';
     test('Number of solutions matches the circle relationship',actual===count);
     if(count==='1')test('The single intersection satisfies both distances',near(d(A,a),r)&&near(d(B,a),r));
     if(count==='2')test('Both distinct intersections satisfy the distances',d(a,b)>2*eps&&near(d(A,a),r)&&near(d(A,b),r)&&near(d(B,a),r)&&near(d(B,b),r));
   }else if(count==='2'){test('Both distinct intersections satisfy equal distances',a&&b&&d(a,b)>2*eps&&near(d(A,a),d(B,a))&&near(d(A,a),d(A,b))&&near(d(A,a),d(B,b)))}

 }else if(id==='equidistant-fixed-radius-locus'){
   const a=U,b=p.Q,r=d(M,a);test('M is midpoint of AB',d(M,labAt(A,v(B,A),.5))<=eps&&d(A,B)>2*eps);test('Both distinct intersections are on the circle and equidistant from A and B',circle(M,r)&&near(d(M,b),r)&&d(a,b)>2*eps&&near(d(A,a),d(B,a))&&near(d(A,b),d(B,b)))
 }else if(id==='circle-given-radius'){test('A circle centred at A is drawn',st.circles.some(c=>!isLabArc(c)&&st.points[c.i]&&d(st.points[c.i],A)<=eps&&c.r>eps))}
 const pending=[];
 for(const [key,label] of INDEPENDENT_METHOD_DIMENSIONS[id]||[]){
   const expected=Number(targets[key]);if(targets[key]==null||targets[key]===''||!Number.isFinite(expected)||expected<=0){pending.push(label);continue}
   let actual=NaN;
   if(key==='AB')actual=d(A,B)/LAB_UNIT;else if(key==='AC')actual=d(A,C)/LAB_UNIT;else if(key==='BC')actual=d(B,C)/LAB_UNIT;else if(key==='AD')actual=d(A,Q)/LAB_UNIT;else if(key==='CD')actual=d(C,Q)/LAB_UNIT;
   else if(key==='side')actual=Math.abs(d(A,C)/LAB_UNIT-expected)<=Math.abs(d(A,Q)/LAB_UNIT-expected)?d(A,C)/LAB_UNIT:d(A,Q)/LAB_UNIT;
   else if(key==='angleDiagonals'){const a=angle(v(B,A),v(Q,C));actual=Math.min(a,180-a)}
   else if(key==='AM')actual=d(A,labAt(C,v(Q,C),.5))/LAB_UNIT;
   else if(key==='offset')actual=dot(v(Q,A),v(B,A))/d(A,B)/LAB_UNIT;
   else if(key==='height')actual=lineDist(Q,A,B)/LAB_UNIT;
   else if(key==='angleA')actual=angle(v(B,A),v(Q||C,A));else if(key==='angleB')actual=angle(v(A,B),v(C,B));
   else if(key==='radius'){
      if(id==='circle-through-two-points'){distanceCheck(label+' matches specified value',Math.max(circleError(C,expected*LAB_UNIT),Math.abs(d(C,A)-expected*LAB_UNIT),Math.abs(d(C,B)-expected*LAB_UNIT)));continue}
      if(id==='circle-given-radius'){distanceCheck(label+' matches specified value',circleError(A,expected*LAB_UNIT));continue}
      if(id==='two-distance-locus'){distanceCheck(label+' matches specified value',Math.max(circleError(A,expected*LAB_UNIT),circleError(B,expected*LAB_UNIT)));continue}
      actual=d(M,U)/LAB_UNIT;
   }
   if(key.startsWith('angle'))angleCheck(label+' matches specified value',Math.abs(actual-expected));else distanceCheck(label+' matches specified value',Math.abs(actual-expected)*LAB_UNIT);
 }
 return {supported:true,ready:true,correct:checks.length>0&&checks.every(c=>c.ok)&&!pending.length,checks,pending};
}
function mountConstructionLibrary(owner,button,task=null,getDrawing=null,publishMethod=null){
 const panel=document.createElement('section');panel.className='gd-ag-method-panel';panel.dataset.agMethodPanel='1';panel.setAttribute('role','region');panel.setAttribute('aria-label','Construction library');panel.hidden=true;
 panel.style.cssText='position:fixed;z-index:2147483000;top:72px;right:16px;width:min(360px,calc(100vw - 24px));max-height:calc(100dvh - 90px);overflow:auto;box-sizing:border-box;padding:10px;background:#fff;color:#31434a;border:1px solid #abc6bd;border-radius:10px;box-shadow:0 5px 24px #183a3440;font-size:13px';
 const head=document.createElement('div');head.style.cssText='display:flex;gap:8px;align-items:center;cursor:move;touch-action:none';const title=document.createElement('strong');title.textContent='Construction library';title.style.flex='1';head.append(title);
 const mk=(parent,id,label,fn)=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.textContent=label;b.dataset.agMethodAction=id;b.onclick=fn;parent.append(b);return b};
 const fold=mk(head,'collapse','−',()=>{collapsed=!collapsed;syncCollapsed();clamp()});
 const close=mk(head,'close','Close',()=>toggle(false));const body=document.createElement('div');body.style.cssText='display:grid;gap:8px;margin-top:8px';panel.append(head,body);document.body.append(panel);
 let collapsed=false;
 function syncCollapsed(){body.hidden=collapsed;body.style.display=collapsed?'none':'grid';fold.textContent=collapsed?'+':'−';fold.title=(collapsed?'Expand':'Collapse')+' construction library';fold.setAttribute('aria-label',fold.title);fold.setAttribute('aria-expanded',String(!collapsed))}
 syncCollapsed();
 let methods=[],selected=null,step=-1,graphic=false,verification=false,query='',category='all',drag=null,disposed=false,loading=false,methodStack=[],showIndependent=false,roleAssignments={},dimensionAssignments={};
 const clamp=()=>{if(panel.hidden)return;const w=document.documentElement.clientWidth,h=window.innerHeight;panel.style.maxHeight=Math.max(80,h-12)+'px';const rect=panel.getBoundingClientRect();panel.style.left=Math.max(4,Math.min(rect.left,w-rect.width-4))+'px';panel.style.top=Math.max(4,Math.min(rect.top,h-rect.height-4))+'px';panel.style.right='auto'};
 head.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;const r=panel.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};try{head.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});head.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;panel.style.left=e.clientX-drag.x+'px';panel.style.top=e.clientY-drag.y+'px';panel.style.right='auto';clamp()});for(const t of ['pointerup','pointercancel','lostpointercapture'])head.addEventListener(t,()=>{drag=null});
 const resize=()=>{if(!panel.hidden)clamp()};window.addEventListener('resize',resize);
 const observer=new MutationObserver(()=>{if(!owner.isConnected||!button.isConnected){disposed=true;observer.disconnect();window.removeEventListener('resize',resize);panel.remove()}});observer.observe(document.body,{childList:true,subtree:true});
 function toggle(open=panel.hidden){if(disposed)return;panel.hidden=!open;panel.style.display=open?'block':'none';button.setAttribute('aria-expanded',String(open));if(!open)return;collapsed=false;syncCollapsed();if(!methods.length&&!loading){loading=true;body.textContent='Loading construction methods…';loadConstructionLibrary().then(m=>{if(disposed)return;methods=m.map(method=>challengeConstructionMethod(method,task));loading=false;if(task&&!selected)selected=methods.find(x=>x.id===CONSTRUCTION_METHODS_BY_TASK[task.type])||null;render()}).catch(e=>{if(disposed)return;loading=false;body.textContent=e.message;mk(body,'retry','Retry',()=>toggle(true))})}else if(methods.length)render();clamp()}
 function el(tag,parent,text,style){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(style)e.style.cssText=style;parent.append(e);return e}
 function render(){
   body.replaceChildren();
   if(!selected){const input=el('input',body,null,'width:100%;box-sizing:border-box');input.type='search';input.placeholder='Search constructions';input.value=query;input.dataset.agMethodSearch='1';input.dataset.gdKeypad='text';input.inputMode='none';input.autocomplete='off';input.setAttribute('aria-label','Search construction methods');
     const cat=el('select',body);cat.className='gd-select';cat.dataset.agMethodCategory='1';cat.setAttribute('aria-label','Construction category');for(const [v,l] of [['all','All categories'],...[...new Set(methods.map(m=>m.category))].sort().map(c=>[c,c])]){const o=el('option',cat,l);o.value=v}cat.value=category;
     const results=el('div',body,null,'display:grid;gap:5px');function filter(){results.replaceChildren();const q=query.toLowerCase().trim();const matches=methods.filter(m=>(category==='all'||m.category===category)&&[m.title,m.category,m.objective,...m.given,...m.instruments].join(' ').toLowerCase().includes(q));el('small',results,matches.length+' methods');for(const m of matches){const b=mk(results,'method',m.title,()=>{selected=m;step=-1;graphic=false;verification=false;methodStack=[];showIndependent=false;render()});b.dataset.agMethodId=m.id;b.style.cssText='text-align:left;white-space:normal;justify-content:flex-start'}if(!matches.length)el('p',results,'No matching constructions.')}
     input.oninput=()=>{query=input.value;filter()};cat.onchange=()=>{category=cat.value;filter()};filter();return;
   }
   const top=el('div',body,null,'display:flex;gap:6px;align-items:center;flex-wrap:wrap');mk(top,'back',methodStack.length?'Back to construction':'All methods',()=>{if(methodStack.length){const last=methodStack.pop();selected=last.selected;step=last.step;graphic=last.graphic;verification=last.verification}else selected=null;render()});el('small',top,selected.category);
   el('strong',body,selected.title,'font-size:16px;line-height:1.25');if(task){const context=el('div',body,null,'padding:7px;border:1px solid #abc6bd;border-radius:6px');context.dataset.agMethodTask='1';el('strong',context,'Current challenge');el('div',context,task.prompt);el('small',context,selected.challengeSpecific?'This guide uses the dimensions of your current challenge. Reflected valid solutions may look different.':'This related method uses illustrative dimensions.')}el('div',body,'Given: '+selected.given.join('; '));el('div',body,selected.objective||selected.title);el('small',body,'Tools: '+selected.instruments.join(', '));if(step<0&&selected.setupNote&&!selected.challengeSpecific){const note=el('small',body,selected.setupNote);note.dataset.agMethodSetup='1'}
   const modes=el('div',body,null,'display:flex;gap:6px;flex-wrap:wrap');const a=mk(modes,'instructions','Instructions',()=>{graphic=false;render()}),b=mk(modes,'graphics','Graphical guide',()=>{graphic=true;render()});for(const [el,active] of [[a,!graphic],[b,graphic]]){el.classList.toggle('gd-btn--primary',active);el.setAttribute('aria-pressed',String(active))}
   el('small',body,step<0?'Starting problem':'Step '+(step+1)+' of '+selected.steps.length);const instruction=el('div',body,step<0?'Prepare the given geometry, then begin the construction.':selected.steps[step],'padding:8px;border:1px solid #dbe7e3;border-radius:6px;line-height:1.4');instruction.dataset.agMethodStep=String(step);
   if(graphic)body.append(constructionMethodGraphic(selected,step));
   if(selected.prerequisites?.length){const details=el('details',body);el('summary',details,'Related techniques');const related=el('div',details,null,'display:grid;gap:4px;margin-top:5px');for(const id of selected.prerequisites){const m=methods.find(m=>m.id===id);if(!m)continue;const link=mk(related,'related',m.title,()=>{methodStack.push({selected,step,graphic,verification});selected=m;step=-1;graphic=false;verification=false;render()});link.dataset.agMethodRelated=id;link.style.cssText='white-space:normal;text-align:left'}}
   const nav=el('div',body,null,'display:flex;gap:5px;flex-wrap:wrap');const prev=mk(nav,'previous','Previous',()=>{step--;verification=false;render()});prev.disabled=step<0;mk(nav,'restart','Restart',()=>{step=-1;verification=false;render()});const next=mk(nav,'next',step<0?'Begin':'Next step',()=>{step++;verification=false;render()});next.disabled=step>=selected.steps.length-1;
   mk(body,'verify',verification?'Hide explanation':'Check construction / why it works',()=>{verification=!verification;render()});if(verification){el('div',body,selected.why);const list=el('ul',body);for(const c of selected.checks)el('li',list,c);if(selected.conditions)el('small',body,selected.conditions)}
   if(publishMethod){const publishing=el('details',body);el('summary',publishing,'Add to document');const actions=el('div',publishing,null,'display:flex;flex-wrap:wrap;gap:5px;margin-top:6px');mk(actions,'publish-exercise','Exercise + answer key',()=>publishMethod(selected,'exercise'));mk(actions,'publish-instructions','Written instructions',()=>publishMethod(selected,'instructions'));mk(actions,'publish-illustrated','Illustrated instructions',()=>publishMethod(selected,'illustrated'))}
   if(task&&getDrawing&&selected.challengeSpecific){const feedback=el('div',body);feedback.dataset.agMethodFeedback='1';feedback.setAttribute('role','status');mk(body,'check-drawing','Check my drawing',()=>{const result=labCheck(getDrawing(),task);feedback.replaceChildren();el('strong',feedback,result.precise?'Mathematically verified — within 0.01 cm and 0.01°':result.correct?'Within practice tolerance, but not yet mathematically verified.':result.ready?'Not quite — check the required lengths and geometric relationships.':'Construction not complete yet — finish the required points, lines or circle.');feedback.style.color=result.precise?'#16796c':'#795520';if(result.precisionReady){const list=el('ul',feedback);for(const c of result.precisionChecks){const detail=c.tolerance?(Number.isFinite(c.error)?' — error '+(c.error===0?'0':c.error<.0001?c.error.toExponential(2):c.error.toFixed(4))+' '+c.unit+'; tolerance '+c.tolerance+' '+c.unit:' — undefined relationship'):'';el('li',list,(c.ok?'✓ ':'✗ ')+c.label+detail)}}})}
   if(!task&&getDrawing&&INDEPENDENT_METHOD_ROLES[selected.id]){const block=el('details',body);block.open=showIndependent;block.ontoggle=()=>{showIndependent=block.open};el('summary',block,'Verify my construction');el('small',block,'Assign the points in your drawing to the method labels. Checks use geometric relationships, not the example size or orientation. Enter any specified numerical givens below. The construction procedure itself is not assessed. Verification uses unrounded geometry: 0.01 cm distance tolerance and 0.01° angular tolerance. Numerical errors are shown where applicable.');const fields=el('div',block,null,'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:6px');const selection=roleAssignments[selected.id]||(roleAssignments[selected.id]={}),targets=dimensionAssignments[selected.id]||(dimensionAssignments[selected.id]={});if(selected.id==='two-distance-locus'){const label=el('label',block,'Number of solutions');const count=el('select',label);count.className='gd-select';count.dataset.agMethodSolutionCount='1';for(const [value,text] of [['2','Two'],['1','One'],['0','None'],['infinite','Infinitely many']]){const option=el('option',count,text);option.value=value}count.value=targets.solutionCount??'2';count.onchange=()=>{targets.solutionCount=count.value;refresh()}}const refresh=()=>{const st=getDrawing();fields.replaceChildren();for(const role of (selected.id==='two-distance-locus'&&['0','1','infinite'].includes(String(targets.solutionCount))?['A','B',...(String(targets.solutionCount)==='1'?['P₁']:[])]:INDEPENDENT_METHOD_ROLES[selected.id])){const label=el('label',fields,role);const sel=el('select',label);sel.className='gd-select';sel.dataset.agMethodRole=role;sel.style.width='100%';sel.setAttribute('aria-label','Point '+role);const empty=el('option',sel,'Choose point');empty.value='';const sync=()=>{const drawing=getDrawing(),names=drawing.points.map((_,i)=>drawing.names?.[i]||pointName(i)),labels=names.map((name,i)=>labPointText({...drawing,names},i)||name),key=JSON.stringify([names,labels]);if(sel.dataset.pointKey!==key){sel.dataset.pointKey=key;sel.replaceChildren(empty);names.forEach((name,i)=>{const label=labels[i],duplicate=labels.filter(x=>x===label).length>1;const opt=el('option',sel,duplicate?label+' (point '+name+')':label);opt.value=name})}const matches=names.filter((_,i)=>labels[i]===role),saved=selection[role];sel.value=Object.prototype.hasOwnProperty.call(selection,role)?(names.includes(saved)?saved:''):matches.length===1?matches[0]:''};sync();sel.addEventListener('focus',sync);sel.addEventListener('pointerdown',sync);sel.onchange=()=>{selection[role]=sel.value||null}}};refresh();mk(block,'refresh-points','Refresh points',refresh);if(INDEPENDENT_METHOD_DIMENSIONS[selected.id]?.length){el('small',block,'Specified dimensions (from your problem)');const dimensions=el('div',block,null,'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px');for(const [id,title] of INDEPENDENT_METHOD_DIMENSIONS[selected.id]){const label=el('label',dimensions,title),input=el('input',label);input.type='text';input.dataset.gdKeypad='dimension';input.inputMode='none';input.autocomplete='off';input.setAttribute('aria-label',title);input.style.width='100%';input.value=targets[id]??'';input.dataset.agMethodDimension=id;input.oninput=()=>{targets[id]=input.value}}}if(selected.id==='two-distance-locus')el('small',block,'Choose the number of solutions you believe exists. Assign only the points required for that case; for coincident circles assign A and B to the same centre.');const feedback=el('div',block);feedback.dataset.agMethodIndependentFeedback='1';feedback.setAttribute('role','status');mk(block,'check-independent','Check relationships',()=>{const drawing=getDrawing(),assignment=Object.fromEntries([...fields.querySelectorAll('select')].map(e=>{const role=e.dataset.agMethodRole,labels=drawing.points.map((_,i)=>labPointText(drawing,i)),matches=labels.flatMap((label,i)=>label===role?[i]:[]),explicit=Object.prototype.hasOwnProperty.call(selection,role),i=explicit?drawing.names.indexOf(selection[role]):matches.length===1?matches[0]:-1;return [role,i>=0?i:null]})),result=independentConstructionCheck(drawing,selected.id,assignment,targets);feedback.replaceChildren();if(!result.ready){el('p',feedback,'Assign a distinct existing point to every role.');return}el('strong',feedback,result.correct?'All checked relationships and specified dimensions satisfied':result.checks.every(c=>c.ok)&&result.pending?.length?'Relationships satisfied — enter missing dimensions to complete verification':'Some relationships need attention');if(result.pending?.length)el('small',feedback,'Missing: '+result.pending.join(', '));const list=el('ul',feedback);for(const c of result.checks){const li=el('li',list,(c.ok?'✓ ':'✗ ')+c.label+(c.detail?' — '+c.detail:''));li.style.color=c.ok?'#16796c':'#795520'}})}
   if(!panel.hidden)clamp()
 }
 panel.style.display='none';button.setAttribute('aria-expanded','false');return {toggle}
}
const ID='angles',D=Math.PI/180,mod=a=>(a%360+360)%360,round=v=>Math.round(v*1000)/1000;
const LEVELS=[['easy','Gentle'],['medium','Standard'],['hard','Stretch']];
const MODES=[['angle','Angle explorer & protractor'],['turn','Turns & direction'],['lines','Line relationships'],['facts','Angle facts'],['polygon','Triangles & polygons'],['circle','Circles'],['construct','Shape construction'],['free-explore','Free exploration — move points'],['loci','Dynamic geometry — loci & traces']];
const YEARS=[['custom','All / custom'],['1','Year 1'],['2','Year 2'],['3','Year 3'],['4','Year 4'],['5','Year 5'],['6','Year 6']];
const FAMILIES=[
 ['turn','Describe a turn','turn',1],['direction','Clockwise or anticlockwise','turn',2],['right-turns','Count right-angle turns','turn',3],
 ['right-count','Count right angles in a shape','polygon',3],['right','Compare with a right angle','angle',3],['classify','Name the angle type','angle',4],['compare','Compare two angles','angle',4],['order','Order three angles','angle',4],
 ['estimate','Estimate an angle','angle',5],['measure','Measure an angle independently','angle',5],['draw','Construct a given angle','angle',5],['reflex','Measure a reflex angle','angle',5],['draw-reflex','Construct a reflex angle','angle',5],['estimate-reflex','Estimate a reflex angle','angle',5],['compare-reflex','Compare reflex and other angles','angle',5],
 ['line-orientation','Horizontal or vertical','lines',3],['line-pair','Parallel or perpendicular','lines',3],
 ['straight','Missing angle on a straight line','facts',5],['point','Missing angle around a point','facts',5],['opposite','Vertically opposite angles','facts',6],
 ['measure-side-angle','Measure a named side and angle','polygon',5],['measure-longest-largest','Measure the longest side and largest angle','polygon',6],['measure-quad-features','Measure two sides and an angle','polygon',6],['rectangle','Angles in rectangles','polygon',5],['rectangle-length','Missing length in a rectangle','polygon',5],['isosceles-angle','Missing base angle in an isosceles triangle','polygon',6],['diagonal-equal','Equal diagonals in quadrilaterals','polygon',5],['diagonal-bisect','Diagonals that bisect each other','polygon',6],['diagonal-perpendicular','Perpendicular diagonals','polygon',6],['side-count','Count sides of a polygon','polygon',2],['parallel-count','Count pairs of parallel sides','polygon',3],['shape-family','Recognise inclusive shape families','polygon',5],['quad-reasoning','Quadrilateral reasoning: always, sometimes or never','polygon',6],['geometry-reasoning','Geometry reasoning: always, sometimes or never','polygon',6],['circle-part','Name a circle part','circle',6],['circle-match-basic','Match radius, diameter and circumference','circle',6],['circle-match-lines','Match chord, tangent and arc','circle',7],['circle-match-regions','Match sector, segment and annulus','circle',7],['circle-diameter','Find diameter from radius','circle',6],['circle-radius','Find radius from diameter','circle',6],['triangle-type','Classify a triangle by sides','polygon',4],['triangle-angle-type','Classify a triangle by angles','polygon',4],['triangle-centroid-ratio','Divide a median at the centroid','polygon',7],['triangle-centre','Identify a triangle centre','polygon',7],['euler-ratio','Find a distance on the Euler line','polygon',7],['quad-type','Classify a quadrilateral','polygon',4],['regularity','Regular or irregular polygon','polygon',5],
 ['triangle','Missing angle in a triangle','polygon',6],['linked-isosceles','Linked triangle angles','polygon',6],['linked-axes-complement','Angles at perpendicular axes','polygon',6],['linked-right-isosceles-exterior','Isosceles triangle: base and exterior angles','polygon',6],['linked-shaded-triangle-hole','Shaded area: rectangle minus triangle','polygon',6],['linked-rhombus-packing','Four identical parallelograms and a rhombus','polygon',6],['linked-rectangle-diagonal-angles','Rectangle diagonal: three linked angles','polygon',6],['linked-right-triangle-exterior','Right triangle: interior and exterior angles','polygon',6],['linked-circle-fraction-angle','Circle fraction: angles in degrees','polygon',5],['linked-tiled-rectangle','Tiled rectangle: dimensions, area and perimeter','polygon',6],['linked-packed-circles','Packed circles: missing diameter','polygon',6],['linked-isosceles-perimeter-ratio','Isosceles triangle: sides from perimeter and ratio','polygon',6],['linked-straight-right','Straight line with a right angle','polygon',5],['linked-vertical-quadrilateral','Vertically opposite angles and quadrilateral sum','polygon',6],['linked-linear-gaps','Equal gaps between objects','polygon',6],['linked-cut-square','Cut a square in half: new perimeter','polygon',5],['linked-nested-squares','Nested squares: shaded area','polygon',6],['linked-square-arrangement','Squares in a row: missing side and length','polygon',6],['linked-isosceles-two-cases','Isosceles perimeter: two possible triangles','polygon',6],['linked-triangle-in-rectangle','Triangle inside a rectangle: missing angles','polygon',6],['linked-segment-ratio','Divide a line in a given ratio','polygon',6],['linked-strip-length','Joined strips: repeated lengths','polygon',6],['linked-arc-fraction-length','Arc length from a given circumference','polygon',6],['linked-hexagon-fraction','Regular hexagon: shaded fraction and area','polygon',6],['linked-curved-perimeter','Rearranged curved pieces: perimeter','polygon',6],['linked-triangle-strip','Joined equilateral triangles: perimeter','polygon',6],['linked-mixed-tile-dimensions','Rotated identical tiles: dimensions and area','polygon',6],['linked-parallel-triangle','Triangle between parallel lines: linked angles','polygon',6],['linked-rectangle-square-difference','Rectangle and square: difference of areas','polygon',6],['linked-equal-perimeter-shapes','Equal perimeter: triangle and square','polygon',6],['linked-equal-area-triangle','Equal area: rectangle and triangle height','polygon',6],['linked-equal-area-parallelogram','Equal area: rectangle and parallelogram height','polygon',6],['linked-nested-perimeter','Inscribed rectangle: enclosing square perimeter','polygon',6],['linked-l-area','Compound shape: missing length, area and perimeter','polygon',6],['linked-right-triangle','Right triangle: length, perimeter and area','polygon',7],['linked-rectangle-perimeter','Rectangle: missing length, area and half-area','polygon',6],['linked-frame-area','Rectangular frame: inner dimensions and shaded area','polygon',6],['linked-trapezium-area','Trapezium: reverse area, perimeter and triangle area','polygon',7],['linked-parallelogram-angles','Parallelogram: linked angles across a diagonal','polygon',7],['linked-joined-squares','Joined squares: missing side, area and perimeter','polygon',6],['linked-rhombus-diagonals','Rhombus: side, perimeter and area from diagonals','polygon',7],['linked-square-circle','Inscribed circle: side, radius and shaded area','polygon',7],['linked-annulus','Circular ring: radii, area and boundary length','polygon',7],['linked-similar-rectangles','Similar rectangles: scale factor, length and area','polygon',7],['linked-cyclic-angles','Cyclic quadrilateral: three linked angles','polygon',7],['linked-intersecting-chords','Intersecting chords: missing length and chord comparison','polygon',7],['linked-regular-polygon-reverse','Regular polygon: exterior angle, sides and angle sum','polygon',7],['quadrilateral','Missing angle in a quadrilateral','polygon',6],['regular','Interior angle of a regular polygon','polygon',6],
 ['shape-build','Construct a triangle from dimensions and an angle','construct',6],['build-sss','Construct a triangle from three sides','construct',6],['build-equilateral','Construct an equilateral triangle','construct',5],['build-right','Construct a right-angled triangle','construct',5],['build-rectangle','Construct a rectangle','construct',5],['build-square','Construct a square','construct',4],['build-midpoint','Locate the midpoint of a segment','construct',4],['build-perpendicular','Construct a perpendicular segment','construct',5],['build-circle','Construct a circle of given radius','construct',6],['build-asa','Construct a triangle from two angles and a side','construct',6],['build-bisector','Construct a perpendicular bisector','construct',7],['build-rhombus','Construct a rhombus from a side and angle','construct',7],['build-square-diagonal','Construct a square from its diagonal','construct',6],['build-rhombus-diagonals','Construct a rhombus from its diagonals','construct',7],['build-kite-diagonals','Construct a kite from its diagonals','construct',7],['build-rectangle-diagonal','Construct a rectangle from a diagonal and side','construct',7],['build-parallelogram-diagonals','Construct a parallelogram from its diagonals and angle','construct',7],['build-thirds','Divide a segment into three equal parts','construct',7],['build-parallelogram','Construct a parallelogram from two sides and an angle','construct',7],['build-hypotenuse','Construct a right triangle from hypotenuse and leg','construct',7],['build-semicircle','Construct a right angle on a circle','construct',7],['build-angle-bisector','Construct an angle bisector','construct',7],['build-golden-section','Divide a segment in the golden ratio','construct',7],['build-tangent','Construct a tangent to a circle','construct',7],['build-inscribed-square','Inscribe a square in a circle','construct',7],['build-inscribed-hexagon','Inscribe a regular hexagon in a circle','construct',7],['build-inscribed-octagon','Inscribe a regular octagon in a circle','construct',7],['build-centroid','Construct the centroid of a triangle','construct',7],['build-circumcircle','Construct a triangle circumcircle','construct',7],['build-incircle','Construct a triangle incircle','construct',7],['build-orthocentre','Construct the orthocentre of a triangle','construct',7],['build-external-tangents','Construct two tangents from an external point','construct',7],['build-inscribed-pentagon','Inscribe a regular pentagon in a circle','construct',7],['build-find-circle-centre','Find the centre of a given circle','construct',7],['build-two-distance-locus','Locate both points at a fixed distance from A and B','construct',7],['build-equidistant-locus','Locate both points on a perpendicular bisector and circle','construct',7],['build-perpendicular-from-point','Construct a perpendicular from an external point','construct',7],['build-parallel-through-point','Construct a parallel through an external point','construct',7],['build-isosceles-trapezium','Construct an isosceles trapezium','construct',7],['build-offset-trapezium','Construct a trapezium from bases, height and offset','construct',7],['build-circle-chord-radius','Construct a circle through two points with a given radius','construct',7],['build-copy-angle','Copy a given angle with compass and ruler','construct',7],['build-common-external-tangents','Construct both common external tangents','construct',7],['build-common-internal-tangents','Construct both common internal tangents','construct',7],
 ['exterior','Exterior angle of a regular polygon','polygon',7],['circle-circumference','Find circumference using π','circle',7],['circle-area','Find circle area using π','circle',7],['circle-chord-half','Find half a bisected chord','circle',7],['circle-chord-distance','Find the perpendicular distance to a chord','circle',7],['circle-arc-length','Calculate arc length','circle',7],['circle-sector-area','Calculate sector area','circle',7],['circle-segment-area','Calculate a circular segment area','circle',7],['circle-tangent-angle','Find an angle in a radius–tangent triangle','circle',7],['parallel','Corresponding and alternate angles','facts',7],['co-interior','Co-interior angles','facts',7],['similar-side','Missing length in similar triangles','polygon',7],['triangle-comparison','Congruent, similar or neither','polygon',7],['triangle-criterion','Is the triangle uniquely determined?','polygon',7],['triangle-inequality','Can these sides form a triangle?','polygon',7],['pythagoras','Find a missing right-triangle side','polygon',7],['area-same-base','Triangles with the same base and height','polygon',6],['area-same-perimeter','Find area with a fixed perimeter','polygon',6],['perimeter-same-area','Find perimeter with a fixed area','polygon',6],['polygon-sum','Interior angle sum of a polygon','polygon',7],['polygon-missing','Missing angle in an irregular polygon','polygon',7],['polygon-turn-missing','Missing signed exterior turn','polygon',7],['polygon-diagonal-count','Count all diagonals of a polygon','polygon',7],
 ['linked-triangle-tiles','Triangular tiles: area and number needed','polygon',6],['linked-wire-rectangle','Wire rectangle: perimeter, ratio and area','polygon',6],['linked-pinwheel-frame','Four rotated tiles: inner and outer perimeter','polygon',6],
 ['linked-radial-fraction','Unpartitioned polygons: shaded fraction and percentage','polygon',6],['linked-parallel-equal-angles','Parallel lines with repeated unknown angles','polygon',6],['linked-hexagon-chain','Growing hexagon chains: shared edges and perimeter','polygon',6],
 ['linked-boundary-posts','Equal spacing around a closed boundary','polygon',6],['linked-reverse-area-percent','Reverse percentage: area and missing dimension','polygon',6],['linked-crossed-triangles','Crossed triangles: three linked angles','polygon',6],
 ['route-direction','Compass directions along a route','polygon',5],['measure-route-distance','Measure a route and return journey','polygon',6],['route-compass-turn','Compass turns: angle and direction','polygon',5],['linked-overlapping-regular-shapes','Overlapping square and equilateral triangle: linked angles','polygon',6],['linked-shared-height-regions','Triangles with a common height: shaded and remaining areas','polygon',6],['linked-hexagon-triangle-mosaic','Hexagon and triangle mosaic: area and fraction','polygon',6],['linked-rectangle-packing-grid','Rectangular packing: compare two grid orientations','polygon',6],['linked-rectangle-packing-mixed','Rectangular packing: prove a maximum with rotated tiles','polygon',6],['linked-triangle-angle-ratio','Triangle angles in a given ratio','polygon',6],['linked-point-angle-ratio','Angles around a point in a given ratio','polygon',6]
];
const rand=(rng,a,b)=>a+Math.floor(rng()*(b-a+1)),pick=(rng,a)=>a[rand(rng,0,a.length-1)];
function settings(s={}){return {level:LEVELS.some(x=>x[0]===s.level)?s.level:'medium',mode:MODES.some(x=>x[0]===s.mode)?s.mode:'angle',year:YEARS.some(x=>x[0]===String(s.year))?String(s.year):'custom',enrichment:s.enrichment===true||s.enrichment===1||s.enrichment==='1'||s.enrichment==='true'}}
function types(s={}){return FAMILIES.filter(t=>t[3]!==7||settings(s).enrichment||s.type===t[0]).map(([id,label,mode,year])=>({id,label,mode,year}))}
function challengeGroups(s={}){
 const catalogue=types(s),defs=[
  ['turn','Turns',t=>t.mode==='turn'],
  ['angle','Angles',t=>t.mode==='angle'],
  ['lines','Lines',t=>t.mode==='lines'],
  ['facts','Angle relationships',t=>t.mode==='facts'],
  ['properties','Shape properties',t=>t.mode==='polygon'&&['right-count','diagonal-equal','diagonal-bisect','diagonal-perpendicular','side-count','parallel-count','shape-family','quad-reasoning','geometry-reasoning','triangle-type','triangle-angle-type','quad-type','regularity'].includes(t.id)],
  ['polygon','Shape calculations',t=>t.mode==='polygon'&&!t.id.startsWith('linked-')&&!['right-count','diagonal-equal','diagonal-bisect','diagonal-perpendicular','side-count','parallel-count','shape-family','quad-reasoning','geometry-reasoning','triangle-type','triangle-angle-type','quad-type','regularity'].includes(t.id)],
  ['circle','Circles',t=>t.mode==='circle'],
  ['linked','Multi-step geometry',t=>t.id.startsWith('linked-')],
  ['construct','Construction',t=>t.mode==='construct'],
  ['ks3-lines','Enrichment · Lines & angles',t=>['build-bisector','build-thirds','build-angle-bisector','build-golden-section','build-perpendicular-from-point','build-parallel-through-point','build-copy-angle'].includes(t.id),true],
  ['ks3-shapes','Enrichment · Construct shapes',t=>['build-rhombus','build-rhombus-diagonals','build-kite-diagonals','build-rectangle-diagonal','build-parallelogram-diagonals','build-parallelogram','build-hypotenuse','build-isosceles-trapezium','build-offset-trapezium','build-inscribed-square','build-inscribed-pentagon','build-inscribed-hexagon','build-inscribed-octagon'].includes(t.id),true],
  ['ks3-centres','Enrichment · Triangle centres',t=>['build-centroid','build-circumcircle','build-incircle','build-orthocentre','triangle-centroid-ratio','triangle-centre','euler-ratio'].includes(t.id),true],
  ['ks3-tangents','Enrichment · Circle constructions',t=>['build-semicircle','build-tangent','build-external-tangents','build-find-circle-centre','build-circle-chord-radius','build-common-external-tangents','build-common-internal-tangents'].includes(t.id),true],
  ['ks3-loci','Enrichment · Loci',t=>['build-two-distance-locus','build-equidistant-locus'].includes(t.id),true],
  ['ks3-circles','Enrichment · Circle calculations',t=>t.mode==='circle',true],
  ['ks3-linked','Enrichment · Multi-step geometry',t=>t.id.startsWith('linked-'),true],
  ['ks3','Enrichment · Shape & angle reasoning',t=>t.mode!=='construct'&&t.mode!=='circle'&&!t.id.startsWith('linked-')&&!['triangle-centroid-ratio','triangle-centre','euler-ratio'].includes(t.id),true]
 ];
 return defs.map(([id,label,test,enrichment=false])=>({id,label,ids:catalogue.filter(t=>(enrichment?t.year===7:t.year!==7)&&test(t)).map(t=>t.id)})).filter(g=>g.ids.length);
}

const exactPolar=(x,y,r,a)=>[x+r*Math.cos(a*D),y-r*Math.sin(a*D)];
const polar=(x,y,r,a)=>exactPolar(x,y,r,a).map(round);
// Snap the movable ray to whole-degree graduations, relative to the fixed ray.
// Outside a semicircle choose the nearer endpoint, not an arbitrary 180°.
function snapAngle(raw,max=180,previous=0){
 const v=mod(raw),n=Math.round(v);
 if(max===180){if(v<=180)return Math.min(180,n);return v<270?180:0}
 if(n===360||n===0)return previous>180?360:0;
 return n;
}
function classify(a){return a===0?'Zero':a<90?'Acute':a===90?'Right':a<180?'Obtuse':a===180?'Straight':a<360?'Reflex':'Full turn'}
function trianglePoints(a,b,x=140,y=315,length=400){const c=180-a-b,other=length*Math.sin(b*D)/Math.sin(c*D);return [[x,y],[x+length,y],exactPolar(x,y,other,a)]}
const polyInterior=n=>180*(n-2)/n,polyExterior=n=>360/n;
function linePairGeometry(d){const centre=[400,220],start=d.rotation||0,angle=d.angle||0,parallel=(d.relation||(!angle?'Parallel':angle===90?'Perpendicular':'Neither'))==='Parallel';const lines=parallel?[-65,65].map(off=>{const c=exactPolar(...centre,off,start+90);return [exactPolar(...c,180,start),exactPolar(...c,180,start+180)]}):[[exactPolar(...centre,180,start),exactPolar(...centre,180,start+180)],[exactPolar(...centre,155,start+angle),exactPolar(...centre,155,start+angle+180)]];return {lines,points:[...lines.flat(),...(!parallel?[centre]:[])],parallel,centre};}
const calibratedTypes=['measure-side-angle','measure-longest-largest','measure-quad-features','measure-route-distance'];
 const ROUTE_DIRECTIONS=['North','North-east','East','South-east','South','South-west','West','North-west'];
 // The coordinates are in centimetres. Rotation and centring never rescale them.
 function calibratedGeometry(d){
   const raw=d.measurePoints,a=d.rotation*D,c=Math.cos(a),s=Math.sin(a),cx=raw.reduce((sum,p)=>sum+p[0],0)/raw.length,cy=raw.reduce((sum,p)=>sum+p[1],0)/raw.length;
   const points=raw.map(([x,y])=>[400+40*((x-cx)*c-(y-cy)*s),220+40*((x-cx)*s+(y-cy)*c)]);
   const lengths=points.map((p,i)=>Math.hypot(p[0]-points[(i+1)%points.length][0],p[1]-points[(i+1)%points.length][1])/40);
   const angles=points.map((p,i)=>{const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length],u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]];return Math.atan2(Math.abs(u[0]*v[1]-u[1]*v[0]),u[0]*v[0]+u[1]*v[1])/D});
   return {points,lengths,angles};
 }
 function generate(s={},rng=Math.random){
 const cfg=settings(s),available=types({...cfg,type:s.type}),type=s.type==='all'?pick(rng,available).id:s.type;
 if(!available.some(t=>t.id===type))throw Error('Choose an available angle challenge.');
 const mode=FAMILIES.find(t=>t[0]===type)[2],inc=cfg.level==='easy'?15:cfg.level==='hard'?1:5;
 const angle=(min=15,max=165)=>rand(rng,Math.ceil(min/inc),Math.floor(max/inc))*inc;
 const rotation=cfg.level==='easy'?pick(rng,[0,90,180,270]):rand(rng,0,11)*30;
 const base={type,mode,cfg,rotation,angle:angle(),length:5,baseLength:6};
 const task=(extra,prompt,answer,note,choices)=>({...base,...extra,prompt,answer:String(answer),note,...(choices?{choices}:{} )});
 if(['turn','direction','right-turns'].includes(type)){const a=pick(rng,type==='direction'?[90,270]:[90,180,270,360]),clockwise=rng()<.5,turns={90:'Quarter turn',180:'Half turn',270:'Three-quarter turn',360:'Full turn'};return task({angle:a,clockwise,rotation:90},type==='turn'?'How much has the arrow turned?':type==='direction'?'Follow the curved arrow. Which direction is the turn?':'How many right-angle turns are shown?',type==='turn'?turns[a]:type==='direction'?(clockwise?'Clockwise':'Anticlockwise'):a/90,'A quarter turn is one right angle. '+turns[a]+' = '+a+' degrees.',type==='turn'?Object.values(turns):type==='direction'?['Clockwise','Anticlockwise']:null)}
 if(type==='right'){const a=pick(rng,[angle(15,75),90,angle(105,165)]);return task({angle:a},'Is this angle smaller than, equal to, or larger than a right angle?',a<90?'Smaller':a===90?'Equal':'Larger','Compare the opening with a square corner, not the length of its arms.',['Smaller','Equal','Larger'])}
 if(type==='classify'){const a=pick(rng,[angle(15,75),90,angle(105,165),180,angle(195,345)]);return task({angle:a},'Name the marked angle.',classify(a),'Acute < 90°; right = 90°; obtuse between 90° and 180°; straight = 180°; reflex between 180° and 360°.',['Acute','Right','Obtuse','Straight','Reflex'])}
 if(['compare','order','compare-reflex'].includes(type)){const n=type==='order'?3:2,as=type==='compare-reflex'?[angle(195,345)]:[];while(as.length<n){const a=type==='compare-reflex'?angle(15,345):angle();if(!as.includes(a)&&as.every(b=>Math.abs(a-b)>=10))as.push(a)}const labels=['A','B','C'],order=as.map((a,i)=>({a,l:labels[i]})).sort((x,y)=>x.a-y.a).map(v=>v.l);const choices=type!=='order'?labels.slice(0,2):['A B C','A C B','B A C','B C A','C A B','C B A'];return task({angles:as},type!=='order'?'Which marked angle is larger?':'Order the marked angles from smallest to largest.',type!=='order'?order.at(-1):order.join(' '),'Actual openings: '+as.map((a,i)=>labels[i]+' = '+a+'°').join(', ')+'. Compare opening size rather than arm length.',choices)}
 if(type==='estimate'||type==='estimate-reflex'){let a=type==='estimate-reflex'?angle(195,345):angle(15,165);if(a%30===15)a+=1;const nearest=Math.round(a/30)*30,choices=Array.from({length:13},(_,i)=>i*30).filter(v=>Math.abs(v-nearest)<=60);return task({angle:a},'Which estimate is closest to the marked angle?',nearest+'°','The angle is '+a+'°. The nearest multiple of 30° is '+nearest+'°.',choices.map(v=>v+'°'))}
 if(['measure','draw','reflex','draw-reflex'].includes(type)){const a=['reflex','draw-reflex'].includes(type)?angle(195,345):angle(15,165);return task({angle:a},['draw','draw-reflex'].includes(type)?'Construct an angle of '+a+'° from the given baseline.':type==='reflex'?'Use a protractor to measure the marked reflex angle in degrees.':'Use a protractor to measure the marked angle in degrees.',a,type==='reflex'?'The full turn is 360°. The smaller angle is '+(360-a)+'°, so the reflex angle is '+a+'°.':'Align the centre and zero line with the vertex and baseline. The marked opening is '+a+'°.') }
 if(type==='line-orientation'){const a=pick(rng,[0,90]);return task({angle:a,rotation:0},'Is the marked line horizontal or vertical?',a===0?'Horizontal':'Vertical','Horizontal lines run left to right; vertical lines run up and down.',['Horizontal','Vertical'])}
 if(type==='line-pair'){const relation=pick(rng,['Parallel','Perpendicular','Neither']);return task({relation,rotation:pick(rng,[0,15,30,45,60,75,90,105,120,135,150,165]),angle:relation==='Parallel'?0:relation==='Perpendicular'?90:pick(rng,[20,35,50,65,75,80,85,95,100,110,125,145,160])},'Use a protractor or set square to check the relationship between the two lines.',relation,'Parallel lines have the same direction and never meet; perpendicular lines meet at exactly 90°. Neither means the lines are not parallel and do not meet at a right angle.',['Parallel','Perpendicular','Neither'])}
 if(type==='straight'){const a=angle(20,160);return task({angles:[a,180-a],rotation:rotation},'Find the missing angle x.',180-a,'Angles on a straight line total 180°. 180° − '+a+'° = '+(180-a)+'°.')}
 if(type==='point'){const a=angle(40,110),b=angle(40,110),c=360-a-b;return task({angles:[a,b,c],rotation:rotation},'Find the missing angle x around the point.',c,'Angles around a point total 360°. Subtract '+a+'° and '+b+'° from 360°.')}
 if(type==='opposite'){const a=angle(30,150);return task({angles:[a,180-a,a,180-a]},'Find the angle x vertically opposite the labelled angle.',a,'Vertically opposite angles are equal.')}
 if(type==='right-count'){const shape=pick(rng,['Rectangle','Right-angled triangle','Triangle with no right angle','Parallelogram with no right angles']);return task({shape},'How many right angles does the shape have?',shape==='Rectangle'?4:shape==='Right-angled triangle'?1:0,'Look for square corners, including when the shape has been rotated.');}
 if(type==='route-direction'||type==='measure-route-distance'||type==='route-compass-turn'){
   const heading=rand(rng,0,7),turn=pick(rng,type==='route-compass-turn'?(cfg.level==='easy'?[-2,2]:[-3,-2,-1,1,2,3]):[-3,-2,2,3]),next=(heading+turn+8)%8,a=rand(rng,4,7)/2,b=rand(rng,4,7)/2,step=(h,r)=>[r*Math.sin(h*Math.PI/4),-r*Math.cos(h*Math.PI/4)],B=step(heading,a),v=step(next,b),measurePoints=[[0,0],B,[B[0]+v[0],B[1]+v[1]]],wording=rand(rng,0,7),contexts=[
     'Three activity stations at an outdoor centre are marked A, B and C.',
     'A nature trail connects three marked locations A, B and C.',
     'A school orienteering course has three checkpoints labelled A, B and C.',
     'A map of a park shows three points of interest, A, B and C.',
     'A treasure hunt takes players between three marked places A, B and C.',
     'A walking route is shown between three locations labelled A, B and C.',
     'Three observation points on a survey map are labelled A, B and C.',
     'A map shows three stops, A, B and C, on a short circular journey.'
   ],intro=contexts[wording],m=calibratedGeometry({measurePoints,rotation:0}),distance=m.lengths.map(x=>Math.round(x*10)/10),extra={measurePoints,rotation:0,wording,heading,next};
   if(type==='route-direction'){
     const answer=ROUTE_DIRECTIONS[next];return task(extra,intro+' Starting at A, travel to B and then to C. In which compass direction do you travel from B to C?',answer,'Use the north arrow as your reference. The direction from B towards C is '+answer+'.',ROUTE_DIRECTIONS.slice());
   }
   if(type==='route-compass-turn'){
     const questions=[
       'Walk from A to B, then turn to face C. What is the smaller turn at B, including its direction?',
       'You are travelling from A towards B. At B you change direction to head towards C. Choose the smaller turn you make.',
       'Follow the course A → B → C. At checkpoint B, through what angle and in which direction must you turn to follow the next leg?',
       'Imagine arriving at B from A. To face C without turning more than half a revolution, which turn is needed?',
       'A player walks from A to B and then faces C. Which describes the smaller change in the direction they are facing?',
       'Travel along AB towards B, then continue along BC towards C. How far and in which direction do you turn at B?',
       'At B, you are facing along the direction in which you travelled from A. Choose the smaller rotation needed to face C.',
       'Start by moving from A to B. Before setting off for C, make the shorter turn at B. Which turn is it?'
     ],sense=turn>0?'clockwise':'anticlockwise',degrees=Math.abs(turn)*45,answer=degrees+'° '+sense,choices=[45,90,135].flatMap(n=>[n+'° clockwise',n+'° anticlockwise']);
     return task({...extra,turn},intro+' '+questions[wording],answer,'The incoming heading is '+ROUTE_DIRECTIONS[heading]+' and the outgoing heading is '+ROUTE_DIRECTIONS[next]+'. Each step around the eight-point compass is 45°. The smaller turn is '+answer+'.',choices);
   }
   const total=Math.round(m.lengths.reduce((sum,x)=>sum+x,0)*10)/10,parts=distance.map((answer,i)=>({label:['a) A to B','b) B to C','c) C to A'][i],answer,unit:'cm',tolerance:.1})).concat({label:'d) Total journey',answer:total,unit:'cm',tolerance:.3});
   return task({...extra,parts},intro+' Measure each straight leg of the route A to B to C and back to A using a ruler. Give all lengths on the map to the nearest millimetre, in centimetres. Find the total length of the whole journey as well.',parts.map(p=>p.label+' = '+p.answer+' '+p.unit).join('; '),'Measure each of the three legs, then add them. Approximate lengths: '+distance.join(' cm, ')+' cm. Total: '+total+' cm. Allow 1 mm for individual readings and 3 mm for the total.');
 }
 if(calibratedTypes.includes(type)){
   const quad=type==='measure-quad-features',raw=pick(rng,quad?[
      [[0,0],[5.4,0],[4.1,3.4],[.6,2.9]],[[0,0],[4.8,0],[5.5,2.8],[1.3,3.7]],[[0,0],[6,0],[3.9,2.6],[.8,3.8]]
   ]:[
      [[0,0],[5.4,0],[1.2,3.1]],[[0,0],[4.6,0],[3.7,3.8]],[[0,0],[5.8,0],[1.8,2.9]],[[0,0],[4.7,0],[-1.2,3.3]]
   ]),factor=pick(rng,[.8,1,1.1,1.2]),measurePoints=raw.map(p=>p.map(v=>v*factor)),m=calibratedGeometry({measurePoints,rotation}),n=raw.length,labels='ABCD',edge=i=>labels[i]+labels[(i+1)%n],corner=i=>'∠'+labels[(i+n-1)%n]+labels[i]+labels[(i+1)%n];
   const longest=m.lengths.indexOf(Math.max(...m.lengths)),largest=m.angles.indexOf(Math.max(...m.angles)),side=rand(rng,0,n-1),vertex=rand(rng,0,n-1);
   const lengthPart=(label,i)=>({label,answer:Math.round(m.lengths[i]*10)/10,unit:'cm',tolerance:.1}),anglePart=(label,i)=>({label,answer:Math.round(m.angles[i]),unit:'°',tolerance:1});
   const parts=type==='measure-longest-largest'?[lengthPart('Longest side length',longest),anglePart('Largest angle',largest)]:quad?[lengthPart('Length '+edge(side),side),lengthPart('Length '+edge((side+2)%n),(side+2)%n),anglePart(corner(vertex),vertex)]:[lengthPart('Length '+edge(side),side),anglePart(corner(vertex),vertex)];
   const targets=type==='measure-longest-largest'?'The longest side is '+edge(longest)+' and the largest angle is '+corner(largest)+'. ': '';
   return task({measurePoints,parts,measureSide:side,measureVertex:vertex},'Use a ruler and protractor to measure '+(type==='measure-longest-largest'?'the longest side and the largest interior angle.':'the requested features of the '+(quad?'quadrilateral.':'triangle.'))+' Give lengths to the nearest millimetre (in cm) and angles to the nearest degree.',parts.map(p=>p.label+' = '+p.answer+' '+p.unit).join('; '),targets+'Measure between the labelled vertices, with the ruler zero at the endpoint and the protractor centre at the angle vertex. Accept within 1 mm or 1° of the rounded answers.');
 }
 if(type==='rectangle-length'){const w=rand(rng,6,15),h=rand(rng,2,5),side=pick(rng,[2,3]);return task({width:w,height:h,missingSide:side},'Find the missing side length x in centimetres.',side===2?w:h,'Opposite sides of a rectangle have equal lengths.')}
 if(type==='isosceles-angle'){const a=pick(rng,[30,40,50,70,80,100,110,120]),b=(180-a)/2;return task({angles:[b,b,a]},'The two marked sides are equal. Find the missing base angle x.',b,'The base angles of an isosceles triangle are equal. Subtract '+a+'° from 180° and divide by 2.')}
 if(type==='diagonal-bisect'||type==='diagonal-perpendicular'){
   const shape=pick(rng,['Square','Rectangle (not square)','Rhombus (not square)','Parallelogram (not rectangle or rhombus)','Trapezium']);
   const bisect=type==='diagonal-bisect',yes=bisect?shape!=='Trapezium':shape==='Square'||shape.startsWith('Rhombus');
   return task({shape},'For a '+shape.toLowerCase()+', '+(bisect?'do the diagonals always bisect each other?':'are the diagonals always perpendicular?'),yes?'Yes':'No',bisect?'The diagonals of a parallelogram, including rectangles, rhombuses and squares, bisect each other.':'Squares and rhombuses have perpendicular diagonals. The other listed shape families do not guarantee this.',['Yes','No']);
 }
 if(type==='side-count'){const n=rand(rng,3,10);return task({n,regular:rng()<.5},'How many sides does this polygon have?',n,'Count each straight side once.')}
 if(type==='parallel-count'){const shape=pick(rng,['Square','Rectangle','Rhombus (not square)','Parallelogram (not rectangle)','Trapezium']);return task({shape},'How many pairs of parallel sides does this shape have?',shape==='Trapezium'?1:2,'Parallel sides remain the same distance apart.')}
 if(type.startsWith('linked-')){
   let extra;
   if(['linked-triangle-angle-ratio','linked-point-angle-ratio'].includes(type)){
     const pool=cfg.level==='easy'?[[1,1,2],[1,2,3],[1,2,2]]:cfg.level==='medium'?[[1,1,2],[1,2,3],[1,2,2],[2,3,4],[1,3,5],[2,2,5]]:[[2,3,4],[1,3,5],[2,2,5],[3,4,5],[3,5,7],[1,2,6]];
     const ratio=pick(rng,pool).slice();for(let i=ratio.length-1;i>0;i--){const j=rand(rng,0,i);[ratio[i],ratio[j]]=[ratio[j],ratio[i]]}
     extra={angles:ratio,wording:rand(rng,0,7)};
   }
   else if(type==='linked-rectangle-packing-grid'){const a=rand(rng,2,4),b=a+rand(rng,1,3),w=b*rand(rng,2,4)+rand(rng,0,b-1),h=a*rand(rng,2,5)+rand(rng,0,a-1);extra={width:w,height:h,baseLength:b,length:a,wording:rand(rng,0,7)}}
   else if(type==='linked-rectangle-packing-mixed'){const k=rand(rng,2,cfg.level==='hard'?5:4),cols=rand(rng,1,cfg.level==='easy'?1:2),r=rand(rng,1,2),s=cfg.level==='hard'?pick(rng,[1,3]):1,rem=cfg.level==='easy'?0:rand(rng,0,Math.floor((k-1)/cols));extra={width:6*k*cols,height:k*(2*r+3*s)+rem,baseLength:3*k,length:2*k,rows:r,offset:s,wording:rand(rng,0,7)}}
   else if(type==='linked-shared-height-regions'){extra={width:rand(rng,4,8),baseLength:rand(rng,4,8),length:rand(rng,4,8),height:2*rand(rng,2,cfg.level==='hard'?8:5),wording:rand(rng,0,7)}}
   else if(type==='linked-hexagon-triangle-mosaic'){extra={n:rand(rng,2,5),length:rand(rng,2,cfg.level==='hard'?20:10),offset:rand(rng,0,5),shadeHex:rng()<.5,rotation:rand(rng,0,11)*30,wording:rand(rng,0,7)}}
   else if(type==='linked-overlapping-regular-shapes'){extra={angle:pick(rng,cfg.level==='easy'?[10,15,20]:[10,12,14,16,18,20,22]),wording:rand(rng,0,7)}}
   else if(type==='linked-boundary-posts'){const spacing=rand(rng,2,5);extra={spacing,cols:rand(rng,3,cfg.level==='hard'?20:10),rows:rand(rng,2,cfg.level==='hard'?15:7),wording:rand(rng,0,7)}}
   else if(type==='linked-reverse-area-percent'){const percent=pick(rng,cfg.level==='easy'?[10,20,25,50]:[10,20,25,30,40,50,60,75,80]);const divisor=percent===50?2:percent%25===0?4:percent%20===0?5:10,width=divisor*rand(rng,1,2);extra={percent,width,height:width+rand(rng,1,8),wording:rand(rng,0,7)}}
   else if(type==='linked-crossed-triangles'){const angle=rand(rng,5,9)*5,rightAngle=rand(rng,7,11)*5;extra={angle,rightAngle,offset:rand(rng,4,Math.min(11,Math.floor((angle+rightAngle-20)/5)))*5,wording:rand(rng,0,7)}}
   else if(type==='linked-radial-fraction'){const n=pick(rng,[5,8,10,12]),part=pick(rng,Array.from({length:n-1},(_,i)=>i+1).filter(k=>100*k%n===0));extra={n,part,star:cfg.level!=='easy'&&rng()<.6,rotation:rand(rng,0,7)*45,wording:rand(rng,0,7)}}
   else if(type==='linked-parallel-equal-angles'){extra={angle:rand(rng,25,cfg.level==='easy'?35:40),wording:rand(rng,0,7)}}
   else if(type==='linked-hexagon-chain'){extra={n:rand(rng,2,5),length:rand(rng,2,9),offset:rand(rng,2,cfg.level==='hard'?12:6),wording:rand(rng,0,7)}}
   else if(type==='linked-triangle-tiles'){const [a,b,c]=pick(rng,[[3,4,5],[4,3,5],[6,8,10],[8,6,10],[5,12,13],[12,5,13]]),cols=rand(rng,3,cfg.level==='hard'?18:8),rows=rand(rng,2,cfg.level==='hard'?15:6);extra={baseLength:a,length:b,hypotenuse:c,cols,rows,wording:rand(rng,0,7)}}
   else if(type==='linked-wire-rectangle'){extra={width:rand(rng,3,12),factor:rand(rng,2,cfg.level==='easy'?2:5),wording:rand(rng,0,7)}}
   else if(type==='linked-pinwheel-frame'){const height=rand(rng,2,7);extra={height,width:height+rand(rng,1,8),wording:rand(rng,0,7)}}
   else if(type==='linked-axes-complement')extra={angle:rand(rng,5,13)*5};
   else if(type==='linked-right-isosceles-exterior')extra={linkedApex:cfg.level==='easy'?90:pick(rng,[90,90,60,80,100,120])};
   else if(type==='linked-shaded-triangle-hole'){const width=rand(rng,20,40),height=rand(rng,16,30),notchWidth=rand(rng,Math.ceil(width/3),Math.floor(width/2)),notchHeight=rand(rng,Math.ceil(height/3),Math.floor(height/2));extra={width,height,notchWidth,notchHeight}}
   else if(type==='linked-rhombus-packing')extra={angle:pick(rng,[110,115,120,125,130,135,140])};
   else if(type==='linked-rectangle-diagonal-angles')extra={angle:pick(rng,[25,30,35,40,50,55,60,65])};
   else if(type==='linked-right-triangle-exterior')extra={angle:rand(rng,4,14)*5};
   else if(type==='linked-circle-fraction-angle'){const n=pick(rng,[3,4,5,6,8,9,10,12]),part=rand(rng,1,Math.floor((n-1)/2));extra={n,part}}
   else if(type==='linked-tiled-rectangle'){const width=rand(rng,4,8),height=rand(rng,2,width-1),cols=rand(rng,2,4),rows=rand(rng,2,3);extra={width,height,cols,rows}}
   else if(type==='linked-packed-circles'){const [cols,rows,width]=pick(rng,[[2,3,9],[2,4,10],[3,4,8],[3,5,10],[3,6,12]]);extra={cols,rows,width}}
   else if(type==='linked-isosceles-perimeter-ratio'){const [width,height]=pick(rng,[[1,2],[2,3],[3,2],[3,4],[4,3]]),factor=rand(rng,2,6);extra={width,height,factor}}
   else if(type==='linked-straight-right')extra={angle:rand(rng,4,14)*5};
   else if(type==='linked-vertical-quadrilateral')extra={angle:pick(rng,[40,45,50,55,60,65,70])};
   else if(type==='linked-linear-gaps'){const width=rand(rng,3,8),length=rand(rng,2,5),n=rand(rng,3,5);extra={width,length,n}}
   else if(type==='linked-cut-square')extra={width:2*rand(rng,3,10)};
   else if(type==='linked-nested-squares'){const length=rand(rng,2,6),factor=rand(rng,2,4);extra={length,factor,width:length*factor}}
   else if(type==='linked-square-arrangement'){const length=rand(rng,2,7),width=length+rand(rng,2,5);extra={width,length}}
   else if(type==='linked-isosceles-two-cases'){const length=2*rand(rng,3,7),offset=rand(rng,1,2);extra={length,offset}}
   else if(type==='linked-triangle-in-rectangle'){const angle=pick(rng,[30,35,40,45,50,55]),rightAngle=pick(rng,[35,40,45,50,55,60]);extra={angle,rightAngle}}
   else if(type==='linked-segment-ratio'){const width=rand(rng,1,4),height=width+rand(rng,1,4),factor=rand(rng,3,10);extra={width,height,factor}}
   else if(type==='linked-strip-length'){const length=rand(rng,2,7),n=rand(rng,3,5),offset=rand(rng,1,2);extra={length,n,offset}}
   else if(type==='linked-hexagon-fraction'){extra={part:rand(rng,1,5),length:rand(rng,3,12),rotation:rand(rng,0,5)*60}}
   else if(type==='linked-curved-perimeter'){const circumference=rand(rng,14,54),width=circumference/Math.PI,length=Math.ceil(width)+rand(rng,3,12);extra={width,length,circumference}}
   else if(type==='linked-triangle-strip'){extra={n:rand(rng,3,8),length:rand(rng,3,12)}}
   else if(type==='linked-mixed-tile-dimensions'){extra={factor:rand(rng,2,4),cols:rand(rng,2,4),length:rand(rng,2,7)}}
   else if(type==='linked-parallel-triangle'){const angle=rand(rng,5,13)*5,rightAngle=rand(rng,5,13)*5;extra={angle,rightAngle}}
   else if(type==='linked-arc-fraction-length'){const n=pick(rng,[3,4,5,6,8,10,12]),part=rand(rng,1,Math.floor((n-1)/2)),length=n*rand(rng,3,9);extra={n,part,length}}
   else if(type==='linked-rectangle-square-difference'){const width=rand(rng,5,10),offset=rand(rng,1,3),length=rand(rng,1,3);extra={width,offset,length}}
   else if(type==='linked-equal-perimeter-shapes'){extra={length:4*rand(rng,2,6)}}
   else if(type==='linked-equal-area-triangle'||type==='linked-equal-area-parallelogram'){const base=rand(rng,4,10),width=base*pick(rng,[1,2]),height=rand(rng,3,7);extra={base,width,height}}
   else if(type==='linked-nested-perimeter'){extra={width:2*rand(rng,4,10)}}
   else if(type==='linked-isosceles')extra={linkedApex:pick(rng,cfg.level==='easy'?[40,60,80,100]:[26,38,50,64,76,92,104,118])};
   else if(type==='linked-l-area'){const width=rand(rng,7,14),height=rand(rng,6,12);extra={width,height,notchWidth:rand(rng,2,width-3),notchHeight:rand(rng,2,height-3)}}
   else if(type==='linked-rectangle-perimeter'){const height=rand(rng,3,9),width=height+rand(rng,2,9);extra={width,height}}
   else if(type==='linked-frame-area'){const length=rand(rng,1,cfg.level==='easy'?2:3),width=2*length+rand(rng,5,12),height=2*length+rand(rng,3,9);extra={width,height,length}}
   else if(type==='linked-trapezium-area'){const [offset,height,length]=pick(rng,[[3,4,5],[5,12,13],[6,8,10],[15,8,17]]),width=rand(rng,4,12)+2*offset;extra={offset,height,length,width}}
   else if(type==='linked-joined-squares'){const length=rand(rng,2,8);extra={length,width:2*length}}
   else if(type==='linked-rhombus-diagonals'){const [width,height,length]=pick(rng,[[3,4,5],[5,12,13],[6,8,10],[8,15,17],[9,12,15]]);extra={width,height,length}}
   else if(type==='linked-square-circle'){const length=rand(rng,2,9);extra={length,width:2*length}}
   else if(type==='linked-annulus'){const length=rand(rng,2,6),width=length+rand(rng,1,4);extra={length,width}}
   else if(type==='linked-similar-rectangles'){const width=rand(rng,4,8),height=rand(rng,2,width-1),factor=pick(rng,cfg.level==='hard'?[1.5,2,2.5,3]:[2,3]);extra={width,height,factor}}
   else if(type==='linked-cyclic-angles'){extra={arcAB:rand(rng,7,10)*10,arcBC:rand(rng,7,10)*10,arcCD:rand(rng,7,10)*10,rotation:rand(rng,0,35)*10}}
   else if(type==='linked-intersecting-chords'){const [ap,pb,cp]=pick(rng,[[2,12,4],[3,12,6],[4,12,6],[5,12,6],[3,10,5]]);extra={ap,pb,cp,crossing:pick(rng,[55,70,105,120]),rotation:rand(rng,0,35)*10}}
   else if(type==='linked-regular-polygon-reverse'){extra={n:pick(rng,cfg.level==='easy'?[4,5,6,8,10]:[5,6,8,9,10,12,15])}}
   else if(type==='linked-parallelogram-angles'){const a=pick(rng,[60,70,80,90,100,110,120]),b=rand(rng,3,Math.floor((a-20)/5))*5;extra={angle:a,rightAngle:b}}
   else {const [baseLength,length,hypotenuse]=pick(rng,[[3,4,5],[5,12,13],[6,8,10],[8,15,17],[9,12,15]]);extra={baseLength,length,hypotenuse}}
   const m=linkedGeometry({...extra,type}),answer=m.parts.map(p=>p.label+' = '+p.answer+' '+p.unit).join('; ');
   return task({...extra,parts:m.parts,solutionExplanation:m.note},m.prompt,answer,m.note);
 }
 if(type==='geometry-reasoning'){const statement=pick(rng,GEOMETRY_REASONING);return task({reasoningId:statement.id},statement.prompt+' Always, sometimes or never? Explain your reasoning.',statement.answer,statement.note,['Always','Sometimes','Never'])}
 if(type==='quad-reasoning'){const statement=pick(rng,QUAD_REASONING),examples=statement.examples.map(k=>({name:k,points:quadReasoningPoints(k)}));return task({quadStatement:statement.id,quadExamples:examples},statement.prompt+' Always, sometimes or never? Explain your reasoning.',statement.answer,statement.note,['Always','Sometimes','Never'])}
 if(type==='shape-family'){const [shape,claim,yes]=pick(rng,[['Square','rectangle',true],['Square','rhombus',true],['Rectangle','square',false],['Rhombus (not square)','square',false],['Rectangle','parallelogram',true],['Rhombus (not square)','parallelogram',true],['Parallelogram (not rectangle)','rectangle',false]]);return task({shape,claim},'Is every '+(shape==='Rhombus (not square)'?'rhombus':shape.startsWith('Parallelogram')?'parallelogram':shape.toLowerCase())+' a '+claim+'?',yes?'Yes':'No','A family includes all shapes that meet its defining properties. A square is both a rectangle and a rhombus.',['Yes','No'])}
 if(type==='co-interior'){const a=angle(35,145);return task({angle:a,relation:'co-interior',rotation:0},'The lines are parallel. Find the marked co-interior angle x.',180-a,'Co-interior angles on the same side of a transversal sum to 180°.')}
 if(type==='triangle-inequality'){
   const a=rand(rng,2,6),b=rand(rng,2,6),kind=pick(rng,['valid','flat','impossible']),c=kind==='valid'?a+b-rand(rng,1,Math.min(a,b)):kind==='flat'?a+b:a+b+rand(rng,1,3),lengths=[a,b,c];
   for(let i=lengths.length-1;i>0;i--){const j=rand(rng,0,i);[lengths[i],lengths[j]]=[lengths[j],lengths[i]]}
   const m=triangleInequality(lengths),[u,v,w]=m.sorted;
   return task({inequalityLengths:lengths},'Can these three side lengths form a triangle with positive area?',m.kind==='valid'?'Yes':'No',u+' + '+v+' = '+(u+v)+'. '+(m.kind==='valid'?'This is greater than '+w+', so the triangle can close.':m.kind==='flat'?'This equals '+w+', so the sides lie on a straight line.':'This is less than '+w+', so the two shorter sides cannot meet.'),['Yes','No']);
 }
 if(type==='triangle-criterion'){
   const criterion=pick(rng,Object.keys(TRIANGLE_CRITERIA)),size=pick(rng,[1,2,3]),model=triangleCriterion(criterion,size);
   return task({criterion,criterionSize:size},'Using only the stated measurements, must every possible triangle be congruent? The drawing is not a measuring task.',model.unique?'Yes':'No',TRIANGLE_CRITERIA[criterion].explanation,['Yes','No']);
 }
 if(type==='triangle-comparison'){
   const example=pick(rng,['congruent','similar','neither']),factor=example==='similar'?pick(rng,[.5,1.5,2]):1,comparison={factor,rotation:pick(rng,[0,45,90,135,180,225,270,315]),mirror:rng()<.5,distort:example==='neither'};
   const pair=triangleComparison(comparison),answer=triangleComparisonResult(pair[0],pair[1]).label;
   return task({comparison},'Compare triangles ABC and DEF using the stated side lengths. Which description is correct?',answer,'Compare the three corresponding side-length ratios. All equal to 1 means congruent; all equal but not 1 means similar but not congruent; unequal ratios mean neither. Rotation and reflection do not affect these relationships.',['Congruent','Similar, not congruent','Neither']);
 }
 if(type==='similar-side'){const base=rand(rng,3,7),height=rand(rng,2,5),factor=pick(rng,[2,3,4]);return task({baseLength:base,length:height,factor},'The two triangles are similar. Find the missing side x in centimetres.',height*factor,'The scale factor is '+factor+'. Corresponding lengths are multiplied by the same factor.')}
 if(['area-same-base','area-same-perimeter','perimeter-same-area'].includes(type)){
   const baseLength=rand(rng,3,8),height=rand(rng,3,7),kind=type==='area-same-base'?'base-height':type==='area-same-perimeter'?'perimeter':'area',values=kind==='base-height'?[-2,0,baseLength,baseLength+2]:kind==='perimeter'?Array.from({length:baseLength+height-1},(_,i)=>i+1).filter(w=>w!==baseLength&&w!==height):Array.from({length:baseLength*height},(_,i)=>i+1).filter(w=>baseLength*height%w===0&&w!==baseLength&&w!==height&&w<=baseLength*height/2),value=pick(rng,values),m=areaComparison(kind,value,baseLength,height),[a,b]=m.shapes;
   const prompt=kind==='base-height'?'Triangle A has area '+a.area+' cm². B has the same base and perpendicular height. Find the area of B in cm².':kind==='perimeter'?'The rectangles have the same perimeter ('+a.perimeter+' cm). Find the area of B in cm².':'The rectangles have the same area ('+a.area+' cm²). Find the perimeter of B in cm.';
   const note=kind==='base-height'?'A = ½ × base × perpendicular height = '+a.area+' cm² for both triangles.':kind==='perimeter'?'Half the perimeter is '+a.perimeter/2+' cm. B has height '+a.perimeter/2+' − '+b.width+' = '+b.height+' cm. Area = '+b.width+' × '+b.height+' = '+b.area+' cm².':'B has height '+a.area+' ÷ '+b.width+' = '+b.height+' cm. Perimeter = 2 × ('+b.width+' + '+b.height+') = '+b.perimeter+' cm.';
   return task({baseLength,height,areaComparisonKind:kind,areaComparisonValue:value},prompt,kind==='area'?b.perimeter:b.area,note);
 }
 if(type==='pythagoras'){const [u,v,h]=pick(rng,[[3,4,5],[5,12,13],[6,8,10],[8,15,17],[9,12,15]]),missingSide=pick(rng,['hypotenuse','base','height']),answer=missingSide==='base'?u:missingSide==='height'?v:h,other=missingSide==='base'?v:u,note=missingSide==='hypotenuse'?'x² = '+u+'² + '+v+'² = '+h*h:'x² = '+h+'² − '+other+'² = '+answer*answer;return task({baseLength:u,length:v,hypotenuse:h,missingSide},'Find the '+(missingSide==='hypotenuse'?'hypotenuse':'missing shorter side')+' x in centimetres.',answer,'Pythagoras: '+note+'. Therefore x = '+answer+' cm.')}
 if(type==='diagonal-equal'){const shape=pick(rng,['Square','Rectangle','Rhombus (not square)','Parallelogram (not rectangle)']);return task({shape},'For this type of '+(shape.startsWith('Parallelogram')?'parallelogram':'quadrilateral')+', are the two diagonals always equal in length?',shape==='Square'||shape==='Rectangle'?'Yes':'No','A rectangle (including a square) always has equal diagonals. A non-square rhombus or non-rectangular parallelogram does not.',['Yes','No'])}
 if(['circle-match-basic','circle-match-lines','circle-match-regions'].includes(type)){
   const names=type==='circle-match-basic'?['Radius','Diameter','Circumference']:type==='circle-match-lines'?['Chord','Tangent','Arc']:['Sector','Segment','Annulus'];
   const circleParts=names.slice();
   for(let i=circleParts.length-1;i>0;i--){const j=rand(rng,0,i);[circleParts[i],circleParts[j]]=[circleParts[j],circleParts[i]]}
   const circleRotations=names.map(()=>rand(rng,0,11)*30);
   const parts=names.map(label=>({label,answer:circleParts.indexOf(label)+1,unit:'diagram no.'}));
   const definitions={Radius:'a segment from the centre to the circle',Diameter:'a segment through the centre joining two points on the circle',Circumference:'the complete boundary of the circle',Chord:'a straight segment joining two points on the circle',Tangent:'a line touching the circle at just one point',Arc:'part of the circle boundary',Sector:'the region between two radii and an arc',Segment:'the region between a chord and an arc',Annulus:'the ring between two concentric circles'};
   return task({circleParts,circleRotations,parts},'Match each term to the numbered diagram. Enter each diagram number once. '+(type==='circle-match-regions'?'Look at the shaded regions.':'Look at the bold highlighted lines.'),parts.map(p=>p.label+' = '+p.answer).join('; '),parts.map(p=>p.label+' — diagram '+p.answer+': '+definitions[p.label]).join('. ')+'.');
 }
 if(type==='circle-part'){const part=pick(rng,['Radius','Diameter','Circumference','Centre']);return task({part,radius:5},'Name the highlighted part of the circle.',part,'The radius runs from the centre to the boundary, the diameter crosses the centre between two boundary points, and the circumference is the boundary.',['Radius','Diameter','Circumference','Centre'])}
 if(type==='circle-diameter'||type==='circle-radius'){const r=rand(rng,2,15);return task({radius:r},type==='circle-diameter'?'Find the diameter in centimetres.':'Find the radius in centimetres.',type==='circle-diameter'?2*r:r,'Diameter = 2 × radius. Radius = diameter ÷ 2.')}
 if(type==='circle-circumference'||type==='circle-area'){const r=rand(rng,2,10),v=type==='circle-area'?r*r:2*r;return task({radius:r},'Find the '+(type==='circle-area'?'area (cm²)':'circumference (cm)')+' of the circle. Use 3.14 for π.',String(Math.round(v*314)/100),type==='circle-area'?'Area = πr². Multiply 3.14 by '+r+' × '+r+'.':'Circumference = 2πr. Multiply 3.14 by 2 × '+r+'.')}
 if(type==='circle-chord-half'||type==='circle-chord-distance'){
   const [half,distance,r]=pick(rng,[[3,4,5],[4,3,5],[6,8,10],[8,6,10],[5,12,13],[12,5,13],[9,12,15],[12,9,15]]),span=2*Math.asin(half/r)/D;
   const isHalf=type==='circle-chord-half';
   return task({radius:r,circleStart:90-span/2,circleSpan:span,chordLength:2*half,chordHalf:half,chordDistance:distance},isHalf?'OM is perpendicular to chord AB at M. AB = '+2*half+' cm. Find AM in centimetres.':'OM is perpendicular to chord AB at M. OA = '+r+' cm, AB = '+2*half+' cm. Find OM in centimetres.',isHalf?half:distance,isHalf?'The perpendicular from the centre bisects the chord. AM = AB ÷ 2 = '+half+' cm.':'AM = AB ÷ 2 = '+half+' cm. In right triangle OMA, OM² = '+r+'² − '+half+'² = '+distance*distance+'. OM = '+distance+' cm.');
 }
 if(['circle-arc-length','circle-sector-area','circle-segment-area'].includes(type)){
   const radius=rand(rng,3,12),circleSpan=pick(rng,type==='circle-segment-area'?[90,270]:[30,45,60,90,120,135,180,225,240,270,300,315]),circleStart=90-circleSpan/2;
   const m=circleInvestigation({radius,circleStart,circleSpan}),arc=type==='circle-arc-length',segment=type==='circle-segment-area',answer=(arc?m.arc:segment?m.segment:m.sector).toFixed(2),unit=arc?'cm':'cm²';
   const question=arc?'length of the highlighted arc':segment?'area of the shaded circular segment':'area of the shaded sector';
   const note=arc?'Arc length = '+circleSpan+'/360 × 2π × '+radius:segment?'Segment area = '+circleSpan+'/360 × π × '+radius+'² '+(circleSpan===90?'−':'+')+' '+radius+'²/2. '+(circleSpan===90?'Subtract':'Add')+' the area of the right triangle.':'Sector area = '+circleSpan+'/360 × π × '+radius+'²';
   return task({radius,circleStart,circleSpan},'Find the '+question+' in '+unit+'. Radius = '+radius+' cm; selected central angle = '+circleSpan+'°. Use calculator π and round to 2 decimal places.',answer,note+' = '+answer+' '+unit+'.');
 }
 if(type==='circle-tangent-angle'){
   const radius=rand(rng,3,8),tangentAngle=pick(rng,[25,30,35,40,45,50]);
   return task({radius,circleStart:0,circleSpan:90,tangentAngle},'AT is tangent to the circle at A. Angle AOT = '+tangentAngle+'°. Find angle OTA in degrees.',90-tangentAngle,'The tangent AT is perpendicular to radius OA. Angles in triangle OAT total 180°, so 180° − 90° − '+tangentAngle+'° = '+(90-tangentAngle)+'°.');
 }
 if(type==='rectangle')return task({angles:[90,90,90,90]},'Find the missing corner angle x in this rectangle.',90,'All four angles in a rectangle are right angles.');
 if(type==='triangle-type'){const name=pick(rng,['Equilateral','Isosceles (not equilateral)','Scalene']);const a=name==='Equilateral'?60:name==='Isosceles (not equilateral)'?pick(rng,[40,50,70]):pick(rng,[35,45,55]),b=name==='Scalene'?a+10:a;return task({angles:[a,b,180-a-b],shape:name},'Classify this triangle by its side lengths.',name,'Equal angles face equal sides. A triangle with three equal sides is equilateral; exactly two equal sides is isosceles (not equilateral); no equal sides is scalene.',['Equilateral','Isosceles (not equilateral)','Scalene'])}
 if(type==='triangle-angle-type'){
   const category=pick(rng,['Acute','Right-angled','Obtuse']),a=pick(rng,[20,25,30,35,40]),angles=category==='Right-angled'?[a,90-a,90]:category==='Obtuse'?[a,15,165-a]:[a,80,100-a];
   // Shuffle which vertex carries the distinguishing angle.
   const offset=rand(rng,0,2),v=angles.slice(offset).concat(angles.slice(0,offset));
   return task({angles:v},'Classify this triangle by its angles.',category,'An acute triangle has three acute angles; a right-angled triangle has one 90° angle; an obtuse triangle has one angle greater than 90°. Here the largest angle is '+Math.max(...v)+'°.',['Acute','Right-angled','Obtuse']);
 }
 if(type==='euler-ratio'){
   const unit=rand(rng,2,12),pairs=[['OG',1],['GH',2],['OH',3]],given=rand(rng,0,2),missing=pick(rng,[0,1,2].filter(i=>i!==given)),length=unit*pairs[given][1],answer=unit*pairs[missing][1];
   return task({eulerGiven:pairs[given][0],eulerUnknown:pairs[missing][0],eulerLength:length},'O, G and H are the circumcentre, centroid and orthocentre of a non-equilateral triangle. '+pairs[given][0]+' = '+length+' cm. Find '+pairs[missing][0]+' in cm.',answer,'OG : GH : OH = 1 : 2 : 3. One part = '+length+' ÷ '+pairs[given][1]+' = '+unit+' cm. '+pairs[missing][0]+' = '+pairs[missing][1]+' × '+unit+' = '+answer+' cm.');
 }
 if(type==='triangle-centre'){const centre=pick(rng,['centroid','circumcentre','incentre','orthocentre']),angles=pick(rng,[[40,65,75],[30,40,110],[30,60,90],[35,70,75]]),names={centroid:'Centroid',circumcentre:'Circumcentre',incentre:'Incentre',orthocentre:'Orthocentre'},notes={centroid:'The medians meet at the centroid.',circumcentre:'The perpendicular bisectors meet at the circumcentre, equidistant from the vertices.',incentre:'The internal angle bisectors meet at the incentre, equidistant from the sides.',orthocentre:'The three altitude lines meet at the orthocentre.'};return task({centre,angles},'Identify the marked point P from the geometric evidence.',names[centre],notes[centre],Object.values(names))}
 if(type==='triangle-centroid-ratio'){const median=3*rand(rng,2,8),fromVertex=rng()<.5;return task({median,fromVertex,angles:[48,72,60]},'AD is a median and G is the centroid. AD = '+median+' cm. Find '+(fromVertex?'AG':'GD')+' in centimetres.',median*(fromVertex?2:1)/3,'The centroid divides every median in the ratio 2:1, with the longer part towards the vertex. '+median+' ÷ 3 = '+median/3+' cm. '+(fromVertex?'AG = 2 × '+median/3:'GD = '+median/3)+' cm.')}
 if(type==='quad-type'){const name=pick(rng,['Square','Rectangle (not square)','Rhombus (not square)','Parallelogram (not rectangle or rhombus)','Trapezium']);return task({shape:name},'Choose the most specific description of this quadrilateral.',name,'Use equal-side markings, right angles and parallel sides. Other inclusive family names may also be true. The question asks for the listed most specific description.',['Square','Rectangle (not square)','Rhombus (not square)','Parallelogram (not rectangle or rhombus)','Trapezium'])}
 if(type==='regularity'){const n=pick(rng,[4,5,6,8]),regular=rng()<.5;return task({n,regular},'Is the polygon regular or irregular?',regular?'Regular':'Irregular','A regular polygon has all sides equal and all interior angles equal.',['Regular','Irregular'])}
 if(type==='triangle'){const a=angle(30,70),b=angle(35,75),c=180-a-b;return task({angles:[a,b,c]},'Calculate the missing interior angle x.',c,'Angles in a triangle total 180°. Subtract the two given angles.')}
 if(type==='quadrilateral'){const a=angle(55,125),b=180-a;return task({angles:[a,b,a,b]},'Find the missing interior angle x in the parallelogram.',b,'The four interior angles total 360°. Subtract the three given angles.')}
 if(type==='polygon-missing'||type==='polygon-turn-missing'){
   const examples=polygonInvestigationExamples(),ex=pick(rng,examples),pts=ex.points.map(p=>p.slice()),n=pts.length,turns=polygonInvestigationTurns(pts),angles=turns.map(v=>180-v),unknown=rand(rng,0,n-1),exterior=type==='polygon-turn-missing',values=exterior?turns:angles,sum=exterior?360:180*(n-2),answer=values[unknown],known=values.filter((_,i)=>i!==unknown).reduce((a,b)=>a+b,0);
   return task({n,regular:false,investigationPoints:pts,investigationAngles:angles,investigationTurns:turns,unknownVertex:unknown},exterior?'The signed exterior turns total 360°. Negative turns are inward turns. Find the missing turn at '+pointNameForInvestigation(unknown)+' in degrees.':'Find the missing interior angle at '+pointNameForInvestigation(unknown)+' in degrees.',answer,(exterior?'Signed exterior turns total 360°.':'Interior angles total ('+n+' − 2) × 180° = '+sum+'°. ')+' The given '+(exterior?'signed turns':'angles')+' total '+known+'°. Missing value = '+sum+' − ('+known+') = '+answer+'°.');
 }
 if(type==='polygon-diagonal-count'){
   const n=rand(rng,4,12),answer=n*(n-3)/2;return task({n,regular:true},'How many different diagonals can be drawn in this '+n+'-sided polygon? Do not count sides.',answer,'Each vertex can join to '+(n-3)+' non-adjacent vertices. Each diagonal is counted twice, so '+n+' × '+(n-3)+' ÷ 2 = '+answer+'.');
 }
 if(['regular','exterior','polygon-sum'].includes(type)){const n=pick(rng,[3,4,5,6,8,9,10,12]);return task({n,regular:true},type==='regular'?'Find one interior angle of this regular '+n+'-sided polygon.':type==='exterior'?'Find the exterior turning angle of this regular '+n+'-sided polygon.':'Find the sum of all interior angles of this '+n+'-sided polygon.',type==='regular'?polyInterior(n):type==='exterior'?polyExterior(n):180*(n-2),type==='regular'?'Divide the interior angle sum '+180*(n-2)+'° by '+n+'.':type==='exterior'?'One complete turn is 360°. Divide by '+n+'.':'Divide the polygon into '+(n-2)+' triangles, each with angle sum 180°.')}
 if(type==='parallel'){const a=angle(35,145),relation=pick(rng,['corresponding','alternate']);return task({angle:a,relation,rotation:0},'The lines are parallel. Find the marked '+relation+' angle x.',a,'Corresponding and alternate angles between parallel lines are equal.')}
 if(type==='build-sss'||type==='build-equilateral'){
   const l=type==='build-equilateral'?6:rand(rng,4,7),r=type==='build-equilateral'?6:rand(rng,4,7);
   return task({length:l,rightLength:r,angle:Math.acos((36+l*l-r*r)/(12*l))/D},'Construct triangle ABC with AB = 6 cm, AC = '+l+' cm and BC = '+r+' cm. Draw the remaining sides.', 'AB = 6 cm; AC = '+l+' cm; BC = '+r+' cm','Use the compass to draw arcs of radius '+l+' cm from A and '+r+' cm from B. Their intersection is C. Join C to A and B. Reflection across AB is also valid.');
 }
 if(type==='build-right'){
   const l=rand(rng,3,6);return task({angle:90,length:l},'Construct triangle ABC with AB = 6 cm, AC = '+l+' cm and a right angle at A. Join B to C.','AB = 6 cm; AC = '+l+' cm; angle BAC = 90°','Align the set square or protractor with AB, draw a perpendicular at A, measure '+l+' cm to C and join B to C. Reflection is valid.');
 }
 if(type==='build-rectangle'||type==='build-square'){
   const l=type==='build-square'?6:rand(rng,3,5);
   return task({angle:90,length:l},'Construct '+(type==='build-square'?'a square':'a rectangle')+' ABCD with AB = 6 cm and BC = '+l+' cm. Draw all four sides.','AB = CD = 6 cm; BC = DA = '+l+' cm; four right angles','Draw perpendiculars at A and B on the same side of AB. Measure '+l+' cm along each to locate D and C. Join C and D. Reflection is valid.');
 }
 if(type==='build-midpoint')return task({},'Mark the midpoint of AB, where AB = 6 cm.','AM = MB = 3 cm','Measure 3 cm from A along AB. M must lie on AB, not merely be equidistant from its endpoints.');
 if(type==='build-perpendicular'){const l=rand(rng,2,5);return task({length:l,angle:90},'Draw AC perpendicular to AB, with AC = '+l+' cm.','AC = '+l+' cm; angle BAC = 90°','Place the set square along AB at A. Mark C '+l+' cm along the perpendicular and join A to C.');}
 if(type==='build-circle'){const l=pick(rng,[1,1.5,2]);return task({length:l},'Draw a circle with centre A and radius '+l+' cm.','Centre A; radius '+l+' cm','Set the compass opening to '+l+' cm, place its centre on A and draw the circle.');}
 if(type==='build-asa'){const a=pick(rng,[30,45,60,75]),b=pick(rng,[30,45,60,75].filter(b=>a+b<=120)),l=6*Math.sin(b*D)/Math.sin((180-a-b)*D);return task({angle:a,rightAngle:b,length:l},'Construct triangle ABC with AB = 6 cm, angle BAC = '+a+'° and angle ABC = '+b+'°. Draw both remaining sides.','Angles A = '+a+'°, B = '+b+'°, C = '+(180-a-b)+'°','Construct the two angles at A and B on the same side of AB. Mark their intersection C and join the sides. Reflections are valid.');}
 if(type==='build-bisector')return task({},'Construct a perpendicular bisector of AB. Make it cross AB and extend on both sides.','Crosses AB at its midpoint, at 90°','Draw equal compass arcs centred at A and B with opening greater than 3 cm. Join their intersections; the line passes through the midpoint at 90°.');
 if(type==='build-tangent'){const l=pick(rng,[1.5,2]);return task({length:l,tangentLength:1.5},'Draw a circle centred at A with radius '+l+' cm. Mark T where it meets AB. Draw tangent segment TU = 1.5 cm, on either side of AB.','AT = '+l+' cm; TU = 1.5 cm; angle ATU = 90°','A tangent at T is perpendicular to the radius AT. Construct that perpendicular and measure 1.5 cm along it. Either side of AB is valid.');}
 if(type==='build-inscribed-square'){const l=pick(rng,[1.5,2]);return task({length:l},'Draw a circle centred at A with radius '+l+' cm. Mark P where it meets AB. Construct a square PQRS inside the circle, with all four vertices on the circumference. Draw all sides.','Four equal sides; four right angles; all vertices on the circle','Extend PA through A to obtain the opposite vertex. Construct the perpendicular diameter for the other two vertices. Join the four points in cyclic order.');}
 if(centreChallenge(type)){const spec=centreChallenge(type),[length,angle]=pick(rng,[[4,70],[4,75],[4,80],[5,60],[5,70],[5,75],[5,80]]);return task({length,angle},'Construct triangle ABC with AB = 6 cm, AC = '+length+' cm and angle BAC = '+angle+'°. Draw both remaining sides. '+spec.prompt,spec.answer,spec.note);}
 if(type==='build-copy-angle'){const angle=pick(rng,[35,40,50,55,65,70,75]);return task({angle},'Angle BAC and arm BA are given. Copy angle BAC at B, on the same side of AB as C. Draw BD so angle ABD equals angle BAC. Use your compass and straightedge.','Angle ABD = angle BAC','Use equal-radius compass arcs and transfer the chord between the original angle arms. The three corresponding sides are equal.');}
 if(commonTangentChallenge(type)){const length=pick(rng,[1.75,2,2.5]),rightLength=pick(rng,[.75,1,1.25]),internal=type==='build-common-internal-tangents';return task({length,rightLength},'Draw circles centred at A and B with radii '+length+' cm and '+rightLength+' cm respectively. Construct both common '+(internal?'internal':'external')+' tangents. Mark all four contacts and join each corresponding pair.','Both tangents touch both circles at right angles; the tangent segments '+(internal?'cross':'do not cross')+' AB.','Use the '+(internal?'sum':'difference')+' of the radii to construct auxiliary tangents, then transfer the contact directions to the original circles.');}
 if(externalPointChallenge(type)){const offset=pick(rng,[2,2.5,3,3.5,4]),height=pick(rng,[2,2.5,3]);return task({offset,height},type==='build-perpendicular-from-point'?'AB and external point P are given. Construct the perpendicular PF from P to AB. Mark the foot F on AB.':'AB and external point P are given. Construct a line segment or ray through P parallel to AB.',type==='build-perpendicular-from-point'?'PF is perpendicular to AB and F lies on AB.':'The line through P is parallel to AB.','Draw equal arcs from P across AB, construct their perpendicular bisector, then '+(type==='build-perpendicular-from-point'?'join P to the foot F.':'construct a perpendicular to that bisector through P.'));}
 if(type==='build-offset-trapezium'){
   const length=pick(rng,[2,2.5,3,3.5]),rightLength=pick(rng,[2,3,4]),offset=pick(rng,[.5,1,1.5,2].filter(x=>x+rightLength<6&&x!==(6-rightLength)/2));
   return task({length,rightLength,offset},'Construct trapezium ABCD with AB = 6 cm, CD = '+rightLength+' cm and perpendicular height '+length+' cm. The foot F of the perpendicular from D onto AB is '+offset+' cm from A. Draw all four sides.','AB ∥ CD; CD = '+rightLength+' cm; DF = '+length+' cm; AF = '+offset+' cm','Mark F on AB at '+offset+' cm from A. Draw a perpendicular through F and mark D at the specified height. Through D draw a parallel to AB towards B and mark C '+rightLength+' cm away. Join the remaining sides. Either reflection is valid.');
 }
 if(type==='build-circle-chord-radius'){
   const length=pick(rng,[3.25,3.5,3.75,4]);
   return task({length},'A and B are 6 cm apart. Construct one circle of radius '+length+' cm passing through both A and B. Mark its centre C. Either side of AB is valid.','CA = CB = '+length+' cm; circle centred at C through A and B','Draw equal-radius arcs centred at A and B, using the specified radius. Choose either intersection as centre C. Keep the compass opening and draw the full circle centred at C.');
 }
 if(type==='build-isosceles-trapezium'){const length=pick(rng,[2,2.5,3]),rightLength=pick(rng,[2,3,4]);return task({length,rightLength},'Construct an isosceles trapezium ABCD with AB = 6 cm, CD = '+rightLength+' cm and perpendicular height '+length+' cm. Draw all sides.','AB ∥ CD; AD = BC; CD = '+rightLength+' cm; height = '+length+' cm','Construct the midpoint M of AB, then N at the required perpendicular height. Mark C and D equally far from N along the parallel to AB.');}
 if(type==='build-find-circle-centre'){const centreOffset=pick(rng,[-1.25,-1,1,1.25]);return task({centreOffset},'The circle and chord AB are given. Choose a third point C on the circumference, draw chord BC and construct the circle centre O.','O is the intersection of two chord perpendicular bisectors; OA = OB = OC','The centre lies on the perpendicular bisector of every chord. Use two well-separated chords to locate their intersection.');}
 if(type==='build-two-distance-locus'){const length=pick(rng,[3.5,3.75,4]);return task({length},'Find both points P and Q which are exactly '+length+' cm from A and also '+length+' cm from B. Draw the two circles and mark both intersections.','AP = BP = AQ = BQ = '+length+' cm','A circle is the set of points a fixed distance from its centre. Both intersections satisfy both conditions.');}
 if(type==='build-equidistant-locus'){const length=pick(rng,[1.5,2,2.5]);return task({length},'Find the midpoint M of AB. Construct both points P and Q which are equidistant from A and B and exactly '+length+' cm from M. Draw the circle centred at M.','AP = BP; AQ = BQ; MP = MQ = '+length+' cm','Construct the perpendicular bisector of AB and the circle centred at M. Mark both intersections.');}
 if(type==='build-external-tangents'){const length=pick(rng,[1.5,2]);return task({length},'Draw a circle centred at A with radius '+length+' cm. From external point B, construct both tangents BT and BU. Mark both points of contact.','AT and AU equal the radius; AT ⟂ BT and AU ⟂ BU; BT = BU','Find the midpoint of AB and draw the circle with diameter AB. Its intersections with the original circle are T and U. Join each to B.');}
 if(type==='build-inscribed-pentagon'){const length=pick(rng,[1.5,2]);return task({length},'Draw a circle centred at A with radius '+length+' cm. Mark P where it meets AB. Construct a regular pentagon PQRST on the circumference. Draw all five sides.','Five equal sides; five interior angles of 108°; all vertices on the circle','Construct the perpendicular diameter and find the midpoint of one radius. Use the compass to transfer the exact golden-ratio chord, then step this opening around the circumference.');}
 if(type==='build-inscribed-hexagon'||type==='build-inscribed-octagon'){const l=pick(rng,[1.5,2]),n=inscribedSides(type),shape=n===6?'hexagon':'octagon',last=String.fromCharCode(79+n),angle=180-360/n;return task({length:l},'Draw a circle centred at A with radius '+l+' cm. Mark P where it meets AB. Construct a regular '+shape+' with '+n+' vertices on the circle, labelled P to '+last+'. Join consecutive vertices and close the shape.',n+' equal sides; '+n+' angles of '+angle+'°; all vertices on the circle',n===6?'Keep the compass opening equal to the radius and step it around the circumference six times. Join consecutive vertices.':'Construct two perpendicular diameters, then bisect the four right angles at A. Join the eight points in order.');}
 if(type==='build-angle-bisector'){const a=pick(rng,[40,60,80,90,120]);return task({angle:a,length:4},'Draw AC = 4 cm making angle BAC = '+a+'° with AB. Construct AD inside the angle so BAD and DAC are equal.','Angle BAD = angle DAC = '+a/2+'°','Draw AC at the specified angle. Use equal compass openings to locate equal distances on the arms, then intersect equal arcs from those points. Join the interior intersection to A.');}
 if(type==='build-golden-section')return task({},'Divide AB = 6 cm in the golden ratio. Mark G on AB so AB ÷ AG = AG ÷ GB, with AG longer than GB.','AG = 3(√5 − 1) cm ≈ 3.71 cm','Construct the midpoint M. At B draw BC perpendicular to AB, with BC = AM. Join AC. Use compass opening BC from C to mark F on CA, then transfer AF from A to mark G on AB.');
 if(type==='build-hypotenuse'){const l=pick(rng,[3,4,5]);return task({length:l,angle:Math.acos(l/6)/D},'Construct triangle ABC with hypotenuse AB = 6 cm, AC = '+l+' cm and a right angle at C. Draw AC and BC.','AC = '+l+' cm; angle ACB = 90°','Find the midpoint of AB and draw the circle with diameter AB. Intersect it with an arc centred at A of radius '+l+' cm. Either intersection is valid.');}
 if(type==='build-semicircle')return task({},'Draw the circle with diameter AB = 6 cm. Choose a point T on its circumference, other than A or B, and join T to A and B.','Circle diameter AB; angle ATB = 90°','Find the midpoint M of AB and draw the circle centred there through A and B. Any point T on the circumference except the endpoints gives a right angle.');
 if(type==='build-thirds')return task({},'Divide AB = 6 cm into three equal segments. Mark both division points on AB.','AP = PQ = QB = 2 cm','Use a ruler to mark 2 cm and 4 cm from A, or construct three equal intervals on an auxiliary ray and project them onto AB using parallel lines.');
 if(type==='build-parallelogram'){const a=pick(rng,[45,60,120]),l=pick(rng,[3,4,5]);return task({angle:a,length:l},'Construct parallelogram ABCD with AB = 6 cm, AD = '+l+' cm and angle BAD = '+a+'°. Draw all four sides.','AB = CD = 6 cm; AD = BC = '+l+' cm; angle BAD = '+a+'°','Construct AD with the given length and angle. Through B draw a parallel to AD, and through D a parallel to AB; their intersection is C. A valid compass construction or reflection is also accepted.');}
 if(type==='build-rectangle-diagonal'){
   const side=pick(rng,cfg.level==='easy'?[3,4,5]:[2.5,3,3.5,4,4.5,5,5.5]);
   return task({length:6,rightLength:side,offset:3},'AB = 6 cm is a diagonal of a rectangle. Construct a rectangle ACBD with one side of length '+side+' cm. Draw both diagonals and all four sides.','AB = CD = 6 cm; one side = '+side+' cm; four right angles; diagonals bisect each other','Find the midpoint M of AB. Draw the circle centred at M through A and B, and an arc of radius '+side+' cm from A. Their intersection is C. Extend CM to meet the circle at D. Join A–C–B–D–A. Either side of AB is valid.');
 }
 if(type==='build-parallelogram-diagonals'){
   const length=pick(rng,[3,3.5,4,4.5,5]),a=pick(rng,cfg.level==='easy'?[45,60]:[30,40,45,50,60,70,75]);
   return task({length,angle:a,offset:3},'AB = 6 cm is one diagonal of a parallelogram. Construct the other diagonal CD = '+length+' cm so the acute angle between AB and CD is '+a+'°. The diagonals bisect each other. Join A–C–B–D–A.','CD = '+length+' cm; acute angle between diagonals = '+a+'°; both diagonals bisect each other','Find the midpoint M of AB. Draw a line through M at '+a+'° using a protractor. Mark C and D '+length/2+' cm from M on opposite sides, then join the four vertices in order. Either reflected orientation is valid.');
 }
 if(diagonalChallenge(type)){
   const square=type==='build-square-diagonal',kite=type==='build-kite-diagonals',length=square?6:pick(rng,cfg.level==='easy'?[2,4]:[2,2.5,3,3.5,4,4.5,5]),offset=kite?pick(rng,[1.5,2,2.5,3.5,4,4.5]):3,shape=square?'square':kite?'kite':'rhombus';
   return task({length,offset,angle:90},'AB = 6 cm is one diagonal of a '+shape+'. Construct the other diagonal CD = '+length+' cm, '+(kite?'whose midpoint M is '+offset+' cm from A along AB. AB and CD are perpendicular.':'perpendicular to AB and bisecting it at the common midpoint M.')+' Join A–C–B–D–A to draw all four sides.','CD = '+length+' cm; '+(kite?'AM = '+offset+' cm; AB bisects CD at 90°':'diagonals bisect each other at 90°')+(square?'; diagonals equal':''),'Construct '+(kite?'the perpendicular at M, '+offset+' cm from A.':'the perpendicular bisector of AB.')+' Transfer half of CD ('+length/2+' cm) to each side of M. Join A to C, C to B, B to D and D to A. Either naming of the two opposite points is valid.');
 }
 if(type==='build-rhombus'){const a=pick(rng,[45,60,120]);return task({angle:a,length:6},'Construct rhombus ABCD with AB = 6 cm and angle BAD = '+a+'°. Draw all four sides.','All four sides = 6 cm; angle BAD = '+a+'°','Draw AD = 6 cm at '+a+'° to AB. Use equal compass openings from B and D to locate C opposite A. Join BC and CD.');}
 if(type==='shape-build'){const a=angle(30,120),l=rand(rng,3,7);return task({angle:a,length:l,baseLength:6},'Use geometry instruments to construct triangle ABC with AB = 6 cm, AC = '+l+' cm and angle BAC = '+a+'°. Draw both remaining sides.',a+'°; '+l+' cm','Accept the triangle with AB = 6 cm, AC = '+l+' cm and included angle '+a+'°. Rotation or reflection is also valid on paper.')}
 throw Error('Unknown family');
}

 // Construction Lab geometry uses SVG units: 40 units = 1 cm. No target
 // values enter snapping or instrument alignment.
 const LAB_UNIT=40,LAB_A=[340,302],LAB_B=[580,302],LAB_LENGTH_TOLERANCE_CM=.01,LAB_ANGLE_TOLERANCE_DEG=.01;
 const labDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const labAngle=(a,b)=>mod(Math.atan2(a[1]-b[1],b[0]-a[0])/D);
 const labCross=(a,b)=>a[0]*b[1]-a[1]*b[0],labSub=(a,b)=>[a[0]-b[0],a[1]-b[1]],labDot=(a,b)=>a[0]*b[0]+a[1]*b[1];
 const labAt=(a,v,t)=>[a[0]+v[0]*t,a[1]+v[1]*t];

 const REGION_COLOURS=['#4c9b85','#5385c5','#d7a13c','#a080c5','#d77968'];
 function pointName(i){return String.fromCharCode(65+i%26)+(i>=26?Math.floor(i/26):'')}
 function polygonArea(points){return Math.abs(points.reduce((sum,p,i)=>sum+labCross(p,points[(i+1)%points.length]),0))/2}
 function validRegion(points,ids){
   if(!Array.isArray(ids)||ids.length<3||new Set(ids).size!==ids.length||ids.some(i=>!points[i]))return false;
   const p=ids.map(i=>points[i]),n=p.length,eps=1e-6;
   if(polygonArea(p)<eps||p.some((a,i)=>p.slice(i+1).some(b=>labDist(a,b)<eps)))return false;
   const orient=(a,b,c)=>labCross(labSub(b,a),labSub(c,a)),on=(a,b,c)=>Math.abs(orient(a,b,c))<eps&&labDot(labSub(c,a),labSub(c,b))<=eps;
   const intersects=(a,b,c,d)=>{const u=orient(a,b,c),v=orient(a,b,d),w=orient(c,d,a),z=orient(c,d,b);return (u*v<0&&w*z<0)||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b)};
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(j===i+1||i===0&&j===n-1)continue;if(intersects(p[i],p[(i+1)%n],p[j],p[(j+1)%n]))return false}
   return true;
 }

 // Place measurements in the line's local coordinate system, rather than
 // shifting the baseline vertically (which crosses steep lines).
 function labelBox(p,angle,label,size){
   const rad=angle*D,u=[Math.cos(rad),Math.sin(rad)],v=[-u[1],u[0]];
   return {p,u,v,hw:Math.max(size*.6,String(label).length*size*.31)+3,hh:size*.63+3};
 }
 function labelIntersectsLine(box,a,b){
   const local=p=>{const q=labSub(p,box.p);return [labDot(q,box.u),labDot(q,box.v)]},p=local(a),q=local(b),d=labSub(q,p);
   let lo=0,hi=1;
   for(let i=0;i<2;i++){const bound=i?box.hh:box.hw;if(Math.abs(d[i])<1e-9){if(Math.abs(p[i])>bound)return false;continue}let t=(-bound-p[i])/d[i],z=(bound-p[i])/d[i];if(t>z)[t,z]=[z,t];lo=Math.max(lo,t);hi=Math.min(hi,z);if(lo>hi)return false}
   return true;
 }
 function labelCorners(b){return [-1,1].flatMap(i=>[-1,1].map(j=>labAt(labAt(b.p,b.u,i*b.hw),b.v,j*b.hh)))}
 function boxesOverlap(a,b){return [a.u,a.v,b.u,b.v].every(axis=>Math.abs(labDot(labSub(a.p,b.p),axis))<=Math.abs(labDot(a.u,axis))*a.hw+Math.abs(labDot(a.v,axis))*a.hh+Math.abs(labDot(b.u,axis))*b.hw+Math.abs(labDot(b.v,axis))*b.hh)}
 function dimensionPlacement(a,b,label,{size=14,offset=18,outside=null,lines=[],occupied=[],bounds=null,manualOffset=null,exteriorPolygons=[]}={}){
   if(labDist(a,b)<.001)return null;
   let angle=Math.atan2(b[1]-a[1],b[0]-a[0])/D;if(angle>90)angle-=180;if(angle<=-90)angle+=180;
   const u=[Math.cos(angle*D),Math.sin(angle*D)],n=[-u[1],u[0]],m=labAt(a,labSub(b,a),.5);
   if(Array.isArray(manualOffset)&&manualOffset.length===2&&manualOffset.every(Number.isFinite)){const p=labAt(m,manualOffset,1);return {p,angle,box:labelBox(p,angle,label,size)}}
   const preferred=outside?Math.sign(labDot(labSub(outside,m),n))||1:-1;
   const base=Math.max(offset,size*.63+7);
   // Try every feasible exterior location before permitting an interior label.
   // Test the entire label, not only its centre, against real polygon outlines.
   const exterior=box=>exteriorPolygons.every(poly=>!labContains(poly,box.p)&&!labelCorners(box).some(p=>labContains(poly,p))&&!poly.some((p,i)=>labelIntersectsLine(box,p,poly[(i+1)%poly.length])));
   for(const strict of exteriorPolygons.length?[true,false]:[false])for(const side of [preferred,-preferred])for(const extra of [0,12,25,42,64,90])for(const fraction of [.5,.35,.65,.2,.8]){
     const p=labAt(labAt(a,labSub(b,a),fraction),n,side*(base+extra)),box=labelBox(p,angle,label,size);
     if(bounds&&labelCorners(box).some(q=>q[0]<bounds[0]||q[1]<bounds[1]||q[0]>bounds[2]||q[1]>bounds[3]))continue;
     if([[a,b],...lines].some(([x,y])=>labelIntersectsLine(box,x,y))||occupied.some(o=>boxesOverlap(box,o)))continue;
     if(strict&&!exterior(box))continue;
     return {p,angle,box,exterior:exteriorPolygons.length?exterior(box):null};
   }
   return null;
 }
 function angleLabelPlacement(o,r,start,sweep,label,size=18,minimum=r+22,minFont=10){
   const dir=start+sweep/2;
   const arms=[polar(...o,3000,start),polar(...o,3000,start+sweep)];
   for(let font=size;font>=minFont;font-=2){
     for(let radius=Math.max(minimum,r+font*.8+6);radius<=Math.max(minimum+100,230);radius+=4){
       const p=polar(...o,radius,dir),box=labelBox(p,0,label,font);
       if(arms.some(a=>labelIntersectsLine(box,o,a)))continue;
       // Entire label must sit beyond the angle arc, not merely its centre.
       const u=labSub(p,o),norm=Math.hypot(...u),radial=u.map(x=>x/norm),extent=Math.abs(radial[0])*box.hw+Math.abs(radial[1])*box.hh;
       if(radius-extent<r+4)continue;
       return {p,size:font,box};
     }
   }
   // Degenerate or exceptionally narrow sectors: put the annotation
   // alongside the sector instead of laying text across its arms.
   for(const delta of [15,-15,30,-30,45,-45,90,-90])for(const radius of [Math.max(minimum,r+36),Math.max(minimum,r+58),Math.max(minimum,r+80)]){
     const font=Math.max(12,minFont),p=polar(...o,radius,dir+delta),box=labelBox(p,0,label,font);
     if(!arms.some(a=>labelIntersectsLine(box,o,a)))return {p,size:font,box};
   }
   // Fixed-size print labels need clearance even when the sector is too narrow.
   if(minFont>10){for(let radius=Math.max(minimum,r+minFont*3);radius<=r+minFont*12;radius+=12)for(const delta of [0,45,-45,90,-90,135,-135,180]){const p=polar(...o,radius,dir+delta),box=labelBox(p,0,label,minFont);if(!arms.some(a=>labelIntersectsLine(box,o,a)))return {p,size:minFont,box};}}
   const p=polar(...o,r+55,dir+90);return {p,size:minFont,box:labelBox(p,0,label,minFont)};
 }

 // Point names belong in the unmarked sector, including reflex angles.
 function angleVertexPlacement(o,start,sweep,label='A',size=13){
   const span=Math.max(0,Math.min(360,sweep)),gap=360-span,mid=start+span+gap/2;
   const arms=[polar(...o,243,start),polar(...o,243,start+span)];
   for(let radius=19;radius<=220;radius+=3){
     const p=polar(...o,radius,mid),box=labelBox(p,0,label,size);
     if(gap>0&&labelCorners(box).every(q=>mod(labAngle(o,q)-start-span)<gap)&&!arms.some(a=>labelIntersectsLine(box,o,a)))return {p,box,external:false};
   }
   // Full turns have no unmarked sector. Very narrow reflex complements
   // cannot fit a legible label either: keep the name outside the arc and
   // link it to its vertex, rather than writing over the angle marking.
   const dir=gap===0?start+180:mid;
   const p=polar(...o,Math.min(220,gap>0?145:77),dir);
   for(const delta of [0,15,-15,30,-30,60,-60,90,-90]){
     const q=polar(...o,Math.hypot(p[0]-o[0],p[1]-o[1]),dir+delta),box=labelBox(q,0,label,size);
     if(!arms.some(a=>labelIntersectsLine(box,o,a)))return {p:q,box,external:true};
   }
   return {p,box:labelBox(p,0,label,size),external:true};
 }
 function vertexLabel(p,prev,next,offset=22){
   const unit=v=>{const n=Math.hypot(...v)||1;return v.map(a=>a/n)};
   if(!prev&&!next)return [p[0]+offset,p[1]-offset*.6];
   const u=prev?unit(labSub(prev,p)):[0,0],v=next?unit(labSub(next,p)):[0,0],out=[-u[0]-v[0],-u[1]-v[1]];
   const dir=Math.hypot(...out)<.01?[0,-1]:unit(out);return labAt(p,dir,offset)
 }
 function polygonRegionKey(d){return [d.shapeView||'regular',d.n||5,d.regular!==false,d.showDiagonals===true].join(':')}

 const WORKSPACE_FORMATS={A4:[210,297],A5:[148,210],A3:[297,420]};
 function workspaceSize(format='custom',orientation='landscape',width=250,height=160){
   const paper=WORKSPACE_FORMATS[format],mm=paper?(orientation==='portrait'?paper:paper.slice().reverse()):[width,height];
   return {format:paper?format:'custom',orientation:orientation==='portrait'?'portrait':'landscape',w:Math.round(Math.max(50,Math.min(650,Number(mm[0])||250))*4),h:Math.round(Math.max(50,Math.min(650,Number(mm[1])||160))*4)};
 }
 function workspaceState(st){
   const w=st.workspace||{},width=Number(w.w),height=Number(w.h);
   return {...workspaceSize(w.format||(Number.isFinite(width)&&Number.isFinite(height)?'custom':'A4'),w.orientation||'landscape',Number.isFinite(width)?width/4:250,Number.isFinite(height)?height/4:160),...(w.expanded&&width>0&&height>0&&Number.isFinite(width)&&Number.isFinite(height)?{format:'custom',w:width,h:height,x:Number.isFinite(w.x)?w.x:0,y:Number.isFinite(w.y)?w.y:0,expanded:true}:{}),gridMm:[0,5,10,20].includes(w.gridMm)?w.gridMm:10};
 }
 // The Cartesian datum lives in model space, never in the camera or paper extent.
 // SVG coordinates remain unchanged for compatibility; mathematical y increases upwards.
 function datumState(st){const d=st.datum||{},ws=workspaceState(st),valid=Array.isArray(d.origin)&&d.origin.length===2&&d.origin.every(Number.isFinite);return {origin:valid?d.origin.slice():[(ws.x||0)+ws.w/2,(ws.y||0)+ws.h/2],axes:d.axes===true,showOrigin:d.showOrigin===true,graduations:d.graduations===true,coordinates:d.coordinates===true,snapAxes:d.snapAxes===true,snapOrigin:d.snapOrigin===true,snapGrid:d.snapGrid===true,snapDirection:d.snapDirection!==false}}
 function datumCoordinates(st,p){const o=datumState(st).origin;return [(p[0]-o[0])/LAB_UNIT,(o[1]-p[1])/LAB_UNIT]}
 function datumPoint(st,xy){const o=datumState(st).origin;return [o[0]+xy[0]*LAB_UNIT,o[1]-xy[1]*LAB_UNIT]}
 function datumCoordinateText(st,p){return '('+datumCoordinates(st,p).map(n=>String(Math.round(n*100)/100)).join(', ')+')'}
 function datumGridStart(min,origin,step){return origin+(Math.floor((min-origin)/step)+1)*step}
 function datumSnap(st,p,tol){const d=datumState(st),o=d.origin,candidates=[];if(d.snapOrigin)candidates.push({p:o.slice(),kind:'Origin'});if(d.snapAxes)candidates.push({p:[p[0],o[1]],kind:'X-axis'},{p:[o[0],p[1]],kind:'Y-axis'});const step=workspaceState(st).gridMm*4;if(d.snapGrid&&step>0)candidates.push({p:p.map((v,i)=>o[i]+Math.round((v-o[i])/step)*step),kind:'Grid'});return candidates.map(c=>({...c,d:labDist(c.p,p)})).filter(c=>c.d<=tol).sort((a,b)=>a.d-b.d)[0]||{p,kind:''}}
 function datumDirection(st,o,hit,tol){if(!datumState(st).snapDirection||hit.kind)return hit;const p=hit.p,dx=p[0]-o[0],dy=p[1]-o[1];if(Math.hypot(dx,dy)<tol*2)return hit;if(Math.abs(dy)<=tol&&Math.abs(dy)<=Math.abs(dx))return {p:[p[0],o[1]],kind:'Horizontal'};if(Math.abs(dx)<=tol)return {p:[o[0],p[1]],kind:'Vertical'};return hit}
 function datumGraphic(st,bounds,emit){const d=datumState(st),[x,y,w,h]=bounds,[ox,oy]=d.origin,right=x+w,bottom=y+h,inside=(a,b)=>a>=x&&a<=right&&b>=y&&b<=bottom;
   const stroke='#708e87',attrs={'stroke-width':1.25,stroke,'pointer-events':'none'},label=(a,b,t,extra={})=>emit('text',{x:a,y:b,fill:'#536f68','font-family':'Arial,sans-serif','font-size':12,'text-anchor':'middle','pointer-events':'none',...extra},t);
   if(d.axes){if(oy>=y&&oy<=bottom){emit('line',{...attrs,x1:x,y1:oy,x2:right-3,y2:oy,'data-ag-datum-axis':'x'});emit('path',{...attrs,d:'M '+(right-12)+' '+(oy-4)+' L '+(right-3)+' '+oy+' L '+(right-12)+' '+(oy+4),fill:'none'});label(right-13,oy-9,'x')}if(ox>=x&&ox<=right){emit('line',{...attrs,x1:ox,y1:bottom,x2:ox,y2:y+3,'data-ag-datum-axis':'y'});emit('path',{...attrs,d:'M '+(ox-4)+' '+(y+12)+' L '+ox+' '+(y+3)+' L '+(ox+4)+' '+(y+12),fill:'none'});label(ox+11,y+15,'y')}}
   if(d.graduations){const step=LAB_UNIT*Math.max(1,Math.ceil(Math.max(w,h)/LAB_UNIT/40));if(oy>=y&&oy<=bottom)for(let a=datumGridStart(x,ox,step);a<right-16;a+=step){if(Math.abs(a-ox)<.001)continue;emit('line',{...attrs,x1:a,y1:oy-4,x2:a,y2:oy+4,'data-ag-datum-tick':'x'});label(a,oy+15,String(Math.round((a-ox)/LAB_UNIT)))}if(ox>=x&&ox<=right)for(let b=datumGridStart(y,oy,step);b<bottom-8;b+=step){if(Math.abs(b-oy)<.001)continue;emit('line',{...attrs,x1:ox-4,y1:b,x2:ox+4,y2:b,'data-ag-datum-tick':'y'});label(ox-9,b+4,String(Math.round((oy-b)/LAB_UNIT)),{'text-anchor':'end'})}}
   if(d.showOrigin&&inside(ox,oy)){emit('circle',{cx:ox,cy:oy,r:3,fill:stroke,'data-ag-datum-origin':'1','pointer-events':'none'});label(ox-8,oy+15,'O (0, 0)',{'text-anchor':'end'})}
 }
 // A partial compass mark is an exact circular arc (signed angular sweep).
 function isLabArc(c){return Number.isFinite(c.start)&&Number.isFinite(c.sweep)&&Math.abs(c.sweep)<360}
 function labArcContains(c,a){if(!isLabArc(c))return true;const d=mod((a-c.start)*Math.sign(c.sweep));return d<=Math.abs(c.sweep)+1e-6||d>=360-1e-6}
 function labArcPath(o,c){const p=exactPolar(...o,c.r,c.start),q=exactPolar(...o,c.r,c.start+c.sweep);return 'M '+p.join(' ')+' A '+c.r+' '+c.r+' 0 '+(Math.abs(c.sweep)>180?1:0)+' '+(c.sweep<0?1:0)+' '+q.join(' ')}
 function labCircleExtents(o,c){return isLabArc(c)?[c.start,c.start+c.sweep,...[0,90,180,270].filter(a=>labArcContains(c,a))].map(a=>exactPolar(...o,c.r,a)):[[o[0]-c.r,o[1]-c.r],[o[0]+c.r,o[1]+c.r]]}
 function labCircleDistance(o,c,p){if(labArcContains(c,labAngle(o,p)))return Math.abs(labDist(o,p)-c.r);return Math.min(labDist(p,exactPolar(...o,c.r,c.start)),labDist(p,exactPolar(...o,c.r,c.start+c.sweep)))}
 // Finite content bounds: rays contribute their origins, never their infinite extent.
 function labContentBounds(st){
   let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
   const include=(p,r=0)=>{if(!p||!p.every(Number.isFinite))return;x=Math.min(x,p[0]-r);y=Math.min(y,p[1]-r);right=Math.max(right,p[0]+r);bottom=Math.max(bottom,p[1]+r)};
   st.points.forEach((p,i)=>{include(p);if(st.pointLabels?.[st.names?.[i]]?.offset)include(labLabel(st,i))});if(st.names)for(const [i,j] of st.segments){const offset=st.dimensionLabels?.[labStyleKey(st,i,j)]?.offset;if(Array.isArray(offset)&&offset.length===2&&offset.every(Number.isFinite)&&labVisible(st,'segments',[i,j])&&labDimensionText(st,i,j,st.showMeasurements===true&&!labConstruction(st,'segments',[i,j])))include(labAt(labAt(st.points[i],labSub(st.points[j],st.points[i]),.5),offset,1))}st.circles.forEach(c=>labCircleExtents(st.points[c.i],c).forEach(p=>include(p)));for(const trail of Object.values(st.traces||{}))for(const p of trail)include(p);
   return Number.isFinite(x)?[x,y,right,bottom]:null;
 }
 function labStraightEnds(p,angle,bounds,infinite=false){return [infinite?rayEnd(p,angle+180,bounds):p,rayEnd(p,angle,bounds)]}
 function rayEnd(p,angle,bounds){const [x,y,w,h]=bounds,r=Math.max(...[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(q=>labDist(p,q)))+1;return labAt(p,[Math.cos(angle*D),-Math.sin(angle*D)],r)}
 function workspaceFits(st,w,h,x=0,y=0){
   const inside=p=>p&&p[0]>=x&&p[1]>=y&&p[0]<=x+w&&p[1]<=y+h;
   return st.points.every(inside)&&st.circles.every(c=>labCircleExtents(st.points[c.i],c).every(inside))&&Object.values(st.traces||{}).every(trail=>trail.every(p=>p===null||inside(p)));
 }

 function labNames(s){if(!Array.isArray(s.names)||s.names.length!==s.points.length){s.names=s.points.map((_,i)=>pointName(i));s.nextName=s.points.length}if(!Number.isInteger(s.nextName))s.nextName=s.points.length;if(!Array.isArray(s.regions))s.regions=[];labRayIds(s);if(s.given===false)s.datum=datumState(s);return s}
 // Prefer the exterior of a closed simple boundary, including concave polygons.
 function labOutside(s,i,j){
   const a=s.points[i],b=s.points[j],m=labAt(a,labSub(b,a),.5),v=labSub(b,a),len=Math.hypot(...v);if(len<.001)return null;
   const edges=[...s.segments,...(s.given!==false?[[0,1]]:[])],adj=k=>edges.filter(e=>e.includes(k)).map(e=>e[0]===k?e[1]:e[0]);
   let ids=[i,j],prev=i,cur=j;while(ids.length<=s.points.length){const neighbours=adj(cur);if(neighbours.length!==2)return null;const next=neighbours.find(k=>k!==prev);if(next===i){if(ids.length<3||adj(i).length!==2||!validRegion(s.points,ids))return null;let area=0;for(let k=0;k<ids.length;k++)area+=labCross(s.points[ids[k]],s.points[ids[(k+1)%ids.length]]);return labAt(m,[v[1]/len,-v[0]/len],Math.sign(area)*40)}if(next===undefined||ids.includes(next))return null;ids.push(next);prev=cur;cur=next}return null;
 }
 function labFaces(s){
   // Vector arrangement of finite straight edges and circular arcs.
   const E=1e-7,T=Math.PI*2,edges=s.segments.filter(e=>labVisible(s,'segments',e)).map(([i,j])=>({a:s.points[i],b:s.points[j],cuts:[0,1],key:'L:'+labStyleKey(s,i,j)})).filter(e=>labDist(e.a,e.b)>E);
   if(s.given!==false&&s.points.length>=2)edges.push({a:s.points[0],b:s.points[1],cuts:[0,1],key:'given'});
   const cs=s.circles.filter(c=>!isLabArc(c)&&c.r>E&&labVisible(s,'circles',c)).map(c=>({o:s.points[c.i],r:c.r,cuts:[0,Math.PI],key:'C:'+s.names[c.i]+':'+c.r}));
   const ca=(c,p)=>(Math.atan2(p[1]-c.o[1],p[0]-c.o[0])+T)%T,cp=(c,t)=>[c.o[0]+c.r*Math.cos(t),c.o[1]+c.r*Math.sin(t)];
   for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){const e=edges[i],f=edges[j],v=labSub(e.b,e.a),w=labSub(f.b,f.a),q=labSub(f.a,e.a),den=labCross(v,w);if(Math.abs(den)>E){const t=labCross(q,w)/den,u=labCross(q,v)/den;if(t>=-E&&t<=1+E&&u>=-E&&u<=1+E){e.cuts.push(Math.max(0,Math.min(1,t)));f.cuts.push(Math.max(0,Math.min(1,u)))}}else if(Math.abs(labCross(q,v))<E){for(const p of [f.a,f.b]){const t=labDot(labSub(p,e.a),v)/labDot(v,v);if(t>E&&t<1-E)e.cuts.push(t)}for(const p of [e.a,e.b]){const t=labDot(labSub(p,f.a),w)/labDot(w,w);if(t>E&&t<1-E)f.cuts.push(t)}}}
   for(const e of edges)for(const c of cs){const v=labSub(e.b,e.a),q=labSub(e.a,c.o),aa=labDot(v,v),bb=2*labDot(q,v),cc=labDot(q,q)-c.r*c.r,disc=bb*bb-4*aa*cc;if(disc< -E)continue;for(const t of [(-bb-Math.sqrt(Math.max(0,disc)))/(2*aa),(-bb+Math.sqrt(Math.max(0,disc)))/(2*aa)])if(t>=-E&&t<=1+E){const u=Math.max(0,Math.min(1,t));e.cuts.push(u);c.cuts.push(ca(c,labAt(e.a,v,u)))}}
   for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){const c=cs[i],d=cs[j],v=labSub(d.o,c.o),l=Math.hypot(...v);if(l<E||l>c.r+d.r+E||l<Math.abs(c.r-d.r)-E)continue;const x=(c.r*c.r-d.r*d.r+l*l)/(2*l),h=Math.sqrt(Math.max(0,c.r*c.r-x*x)),m=labAt(c.o,v,x/l);for(const sign of [-1,1]){const p=labAt(m,[-v[1],v[0]],sign*h/l);c.cuts.push(ca(c,p));d.cuts.push(ca(d,p))}}
   const nodes=[],adj=[],half=[];function node(p){let i=nodes.findIndex(q=>labDist(q,p)<1e-4);if(i<0){i=nodes.length;nodes.push(p);adj.push([])}return i}
   const cuts=ts=>[...new Set(ts.map(t=>Math.round(t*1e9)/1e9))].sort((a,b)=>a-b);
   function edge(a,b,key,arc=null){const i=node(a),j=node(b);if(i===j)return;const reverse=arc?{...arc,t:arc.t+arc.dt,dt:-arc.dt}:null;for(const [u,v,c] of [[i,j,arc],[j,i,reverse]]){const dir=c?c.t+Math.sign(c.dt)*Math.PI/2:Math.atan2(nodes[v][1]-nodes[u][1],nodes[v][0]-nodes[u][0]);if(!c&&adj[u].some(k=>half[k].v===v&&!half[k].arc))return;const k=half.length;half.push({u,v,arc:c,dir:Math.atan2(Math.sin(dir),Math.cos(dir)),key});adj[u].push(k)}}
   for(const e of edges){const ts=cuts(e.cuts),v=labSub(e.b,e.a);for(let i=1;i<ts.length;i++)edge(labAt(e.a,v,ts[i-1]),labAt(e.a,v,ts[i]),e.key)}
   for(const c of cs){const ts=cuts(c.cuts);for(let i=0;i<ts.length;i++){const t=ts[i],dt=(ts[i+1]??ts[0]+T)-t;if(dt>E)edge(cp(c,t),cp(c,t+dt),c.key,{...c,t,dt})}}
   adj.forEach(a=>a.sort((i,j)=>half[i].dir-half[j].dir));const seen=new Set(),faces=[];
   for(let i=0;i<half.length;i++){if(seen.has(i))continue;let k=i,walk=[];while(!seen.has(k)&&walk.length<=half.length){seen.add(k);walk.push(half[k]);const e=half[k],a=adj[e.v],rev=k^1;k=a[(a.indexOf(rev)+a.length-1)%a.length]}if(k!==i||walk.length<2)continue;
     const points=[],commands=[],keys=[];let area=0;for(const e of walk){const a=nodes[e.u],b=nodes[e.v];points.push(a);keys.push(e.key);if(e.arc){const c=e.arc,n=Math.max(2,Math.ceil(Math.abs(c.dt)/(.025)));for(let j=1;j<n;j++)points.push(cp(c,c.t+c.dt*j/n));commands.push('A '+c.r+' '+c.r+' 0 '+(Math.abs(c.dt)>Math.PI?1:0)+' '+(c.dt>0?1:0)+' '+b.join(' '));area+=(labCross(c.o,labSub(b,a))+c.r*c.r*c.dt)/2}else{commands.push('L '+b.join(' '));area+=labCross(a,b)/2}}
     if(area>1e-4)faces.push({points,area,path:'M '+nodes[walk[0].u].join(' ')+' '+commands.join(' ')+' Z',key:[...new Set(keys)].sort().join('|')});
   }
   // Disconnected nested loops are holes, not overlapping filled regions.
   for(const f of faces){const children=faces.filter(g=>g!==f&&g.area<f.area-E&&g.points.every(p=>labContains(f.points,p)));const direct=children.filter(g=>!children.some(h=>h!==g&&h.area>g.area&&g.points.every(p=>labContains(h.points,p))));f.holes=direct;f.path+=direct.map(g=>' '+g.path).join('');f.key+=direct.map(g=>'!'+g.key).sort().join('')}
   return faces;
 }
 function labContains(points,p){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
 function labInFace(f,p){return labContains(f.points,p)&&!(f.holes||[]).some(h=>labContains(h.points,p))}
 function labFaceAt(s,p){return labFaces(s).filter(f=>labInFace(f,p)).sort((a,b)=>a.area-b.area)[0]||null}
 function labRegionShapes(s){const faces=s.regions.some(r=>r.seed)?labFaces(s):[];return s.regions.flatMap(r=>{if(r.seed){const matching=faces.filter(f=>f.key===r.faceKey),f=matching.find(f=>labInFace(f,r.seed))||(matching.length===1?matching[0]:null)||faces.filter(f=>labInFace(f,r.seed)).sort((a,b)=>a.area-b.area)[0];return f?[{path:f.path,colour:r.colour}]:[]}if(r.circle){const c=s.circles.find(c=>!isLabArc(c)&&s.names[c.i]===r.circle.name&&Math.abs(c.r-r.circle.radius)<1e-5);return c&&labVisible(s,'circles',c)?[{circle:{p:s.points[c.i],r:c.r},colour:r.colour}]:[]}return r.ids&&validRegion(s.points,r.ids)?[{points:r.ids.map(i=>s.points[i]),colour:r.colour}]:[]})}
 // Persistent annotations are teaching content, independent of transient measurements.
 // Match the actual visible geometry, not the length of the physical ruler
 // or a rounded protractor display. Never guess between multiple candidates.
 // Find real named half-lines, including a vertex inside an existing ray.
 function labNamedArms(s,i){
   const o=s.points[i],points=s.points,arms=new Set();if(!o)return [];
   const on=(p,line)=>{const v=labSub(line.b,line.a),len=Math.hypot(...v);if(len<1e-8)return false;const u=v.map(x=>x/len),d=labSub(p,line.a),k=labDot(d,u);return Math.abs(labCross(d,u))<1e-6&&(line.infinite||k>=-1e-6&&(line.ray||k<=len+1e-6))};
   for(const line of instrumentScene(s).lines)if(on(o,line))points.forEach((p,j)=>{if(j!==i&&labDist(p,o)>1e-8&&on(p,line))arms.add(j)});

   return [...arms];
 }
 // Resolve actual half-lines at a vertex, even when no named point lies in that direction.
 function labRayIds(s){if(!s.rays.length&&!Number.isInteger(s.nextAngleRayId))return;let next=Number.isInteger(s.nextAngleRayId)?s.nextAngleRayId:1;for(const r of s.rays){if(Number.isInteger(r.angleId))next=Math.max(next,r.angleId+1)}for(const r of s.rays)if(!Number.isInteger(r.angleId))r.angleId=next++;s.nextAngleRayId=next}
 function labAngleSupports(s,i){const o=s.points[i],out=[];if(!o)return out;labRayIds(s);
   const on=(a,v,limit,ref,infinite=false)=>{const len=Math.hypot(...v);if(len<1e-8)return;const u=v.map(x=>x/len),d=labSub(o,a),t=labDot(d,u);if(Math.abs(labCross(d,u))>1e-5||(!infinite&&t< -1e-5)||t>limit+1e-5)return;const angle=labAngle(a,labAt(a,u,1));if(t<limit-1e-5)out.push({ref:{...ref,side:1},angle});if(infinite||t>1e-5)out.push({ref:{...ref,side:-1},angle:mod(angle+180)})};
   const segment=(e,given=false)=>{if(!given&&!labVisible(s,'segments',e))return;const ids=e.slice().sort((a,b)=>s.names[a].localeCompare(s.names[b])),a=s.points[ids[0]],b=s.points[ids[1]],v=labSub(b,a);on(a,v,Math.hypot(...v),{kind:given?'given':'segment',ends:ids.map(j=>s.names[j])})};
   for(const e of s.segments)segment(e);if(s.given!==false&&s.points.length>=2)segment([0,1],true);
   for(const r of s.rays)if(labVisible(s,'rays',r)){const a=s.points[r.i],angle=labRayAngle(s,r);on(a,[Math.cos(angle*D),-Math.sin(angle*D)],Infinity,{kind:'ray',id:r.angleId},r.infinite===true)}
   return out;
 }
 function labAngleArms(s,i){const o=s.points[i],supports=labAngleSupports(s,i),named=labNamedArms(s,i).sort((a,b)=>labDist(s.points[a],o)-labDist(s.points[b],o)),arms=[];
   const same=(a,b)=>Math.abs(Math.sin((a-b)*D/2))<1e-7;
   for(const a of supports)if(!arms.some(b=>same(a.angle,b.angle)))arms.push({...a,j:named.find(j=>same(labAngle(o,s.points[j]),a.angle))??null});
   return arms.sort((a,b)=>a.angle-b.angle);
 }
 function labSector(i,a,b){const sweep=mod(b.angle-a.angle);return {ids:[a.j,i,b.j],refs:[a.ref,b.ref],from:a.angle,sweep}}
 function labAnglePair(s,i,first,second){const arms=labAngleArms(s,i),a=arms[first],b=arms[second];return a&&b&&first!==second?[labSector(i,a,b),labSector(i,b,a)]:[]}
 function labAngleSectors(s,i){const arms=labAngleArms(s,i);if(arms.length<2)return [];const sectors=arms.flatMap((a,k)=>{const b=arms[(k+1)%arms.length],sector=labSector(i,a,b);return sector.sweep>.01&&sector.sweep<359.99?[sector]:[]});
   if(arms.length>2)for(const a of sectors.slice()){const reverse={ids:a.ids.slice().reverse(),refs:a.refs.slice().reverse(),from:mod(a.from+a.sweep),sweep:360-a.sweep};if(!sectors.some(b=>Math.abs(a.sweep+ b.sweep-360)<1e-6&&Math.abs(Math.sin((reverse.from-b.from)*D/2))<1e-7))sectors.push(reverse)}
   return sectors;
 }
 function labSectorMark(s,sector){return {names:sector.ids.map(i=>i===null?null:s.names[i]),arms:sector.refs,sweepMode:'directed'}}
 function labSectorCaption(s,sector){return sector.ids.every(i=>i!==null)?'∠'+sector.ids.map(i=>labPointText(s,i)).join(''):'Angle at '+labPointText(s,sector.ids[1])}
 function labSectorPreview(sectors,i){const sector=sectors[i],multiple=sectors.length>2,outer=multiple&&sector.sweep>180,radius=outer?76:42,mid=sector.from+sector.sweep/2,pad=Math.min(4,sector.sweep*.12);return {radius,from:mod(outer?mid-13:sector.from+pad),sweep:outer?26:sector.sweep-2*pad}}
 function labRulerTargets(s,t,scale=1){
   const origin=[t.x,t.y],tol=Math.min(2,4/Math.max(.001,scale)),direction=[Math.cos(t.angle*D),-Math.sin(t.angle*D)],names=s.names||s.points.map((_,i)=>pointName(i));
   const aligned=s.points.map((p,i)=>{const v=labSub(p,origin);return {i,p,k:labDot(v,direction),error:Math.abs(labCross(direction,v))}}).filter(v=>v.error<=tol&&v.k>=-tol&&v.k<=t.size+tol).sort((a,b)=>a.k-b.k),matches=[];
   for(let i=0;i<aligned.length;i++)for(let j=i+1;j<aligned.length;j++){const a=aligned[i],b=aligned[j];if(labDist(a.p,b.p)<1e-8)continue;matches.push({kind:'length',names:[names[a.i],names[b.i]],points:[a.p,b.p],label:(s.segments.some(e=>e.includes(a.i)&&e.includes(b.i))?'Add length ':'Add distance ')+(s.names?labPointText(s,a.i)+labPointText(s,b.i):names[a.i]+names[b.i])})}
   return matches;
 }
 function labIndependentDimensions(s){
   const segments=new Set(s.segments.map(e=>labStyleKey(s,...e)));
   return Object.keys(s.dimensionLabels||{}).filter(k=>!segments.has(k)).flatMap(key=>{const ids=key.split(':').map(n=>s.names.indexOf(n));if(ids.length!==2||ids.some(i=>i<0))return [];const [i,j]=ids,value=labDimensionText(s,i,j,false);return value&&labDist(s.points[i],s.points[j])>.001?[{key,ids,value,offset:s.dimensionLabels[key].offset}]:[]});
 }
 function distanceGuide(a,b,q){const v=labSub(b,a),len=Math.hypot(...v),u=v.map(x=>x/len),n=[-u[1],u[0]],h=labDot(labSub(q.p,a),n),p=labAt(a,n,h),r=labAt(b,n,h),gap=q.box.hw+4,mid=labDot(labSub(q.p,p),u),sign=Math.sign(h)||1;
   // Short dimensions or offset labels need a continuous line separated from
   // the text instead of a truncated gap that draws through the characters.
   if(mid-q.box.hw-6<0||mid+q.box.hw+6>len){
     const shift=Math.max(6,Math.abs(h)-q.box.hh-6)*sign,P=labAt(a,n,shift),Q=labAt(b,n,shift),tick=4;
     return 'M '+labAt(a,n,sign*3).join(' ')+' L '+labAt(P,n,sign*4).join(' ')+' M '+labAt(b,n,sign*3).join(' ')+' L '+labAt(Q,n,sign*4).join(' ')+' M '+P.join(' ')+' L '+Q.join(' ')+' M '+labAt(P,n,-tick).join(' ')+' L '+labAt(P,n,tick).join(' ')+' M '+labAt(Q,n,-tick).join(' ')+' L '+labAt(Q,n,tick).join(' ');
   }
   const x=labAt(p,u,Math.max(0,Math.min(len,mid-gap))),y=labAt(p,u,Math.max(0,Math.min(len,mid+gap))),tick=4;
   return 'M '+labAt(a,n,sign*3).join(' ')+' L '+labAt(p,n,sign*4).join(' ')+' M '+labAt(b,n,sign*3).join(' ')+' L '+labAt(r,n,sign*4).join(' ')+' M '+p.join(' ')+' L '+x.join(' ')+' M '+y.join(' ')+' L '+r.join(' ')+' M '+labAt(p,n,-tick).join(' ')+' L '+labAt(p,n,tick).join(' ')+' M '+labAt(r,n,-tick).join(' ')+' L '+labAt(r,n,tick).join(' ');
 }
 // Physical set-square corners: preserve the original triangle and its base size.
 function labSquareMatches(s,t,scale=1,snapping=false,previous=null){
   if(!['square45','square30'].includes(t.kind)||!(t.size>0)||!Array.isArray(s.names)||s.names.length!==s.points.length)return [];
   const local=[[0,0],[t.size,0],[0,-t.size*(t.kind==='square30'?Math.sqrt(3):1)*(t.hand||1)]],origin=[t.x,t.y],tol=(snapping?12:4)/Math.max(.001,scale),angleTol=snapping?3:.25,retaining=snapping&&previous?.kind?.startsWith('Aligned ')&&previous.kind.endsWith('° corner'),releaseTol=retaining?tol*1.5:tol,releaseAngle=retaining?angleTol*1.5:angleTol,diff=(a,b)=>Math.min(mod(a-b),mod(b-a)),rotate=(p,angle)=>[p[0]*Math.cos(angle*D)+p[1]*Math.sin(angle*D),-p[0]*Math.sin(angle*D)+p[1]*Math.cos(angle*D)],out=[];
   for(let corner=0;corner<3;corner++){
     const q=local[corner],offset=rotate(q,t.angle),world=labAt(origin,offset,1),others=local.filter((_,i)=>i!==corner),directions=others.map(p=>labAngle(q,p)),sweep=mod(directions[1]-directions[0]);if(sweep>180)directions.reverse();
     const expected=mod(directions[1]-directions[0]);
     for(let i=0;i<s.points.length;i++){const o=s.points[i],distance=labDist(world,o);if(distance>releaseTol)continue;const arms=labAngleArms(s,i);
       for(const a of arms){const angle=mod(a.angle-directions[0]);if(diff(angle,t.angle)>releaseAngle)continue;
         for(const b of arms){const sector=labSector(i,a,b);if(Math.abs(sector.sweep-expected)>.01||diff(b.angle,t.angle+directions[1])>releaseAngle)continue;
           const off=rotate(q,angle),pose=labSub(o,off),shift=labDist(pose,origin),key='square-corner:'+JSON.stringify([corner,o,a.angle,b.angle]);const held=retaining&&previous.snapKey===key,limit=held?releaseTol:tol,angularLimit=held?releaseAngle:angleTol;if(shift>limit||distance>limit||diff(angle,t.angle)>angularLimit||diff(b.angle,t.angle+directions[1])>angularLimit)continue;
           const mark=labSectorMark(s,sector),target={kind:'angle',...mark,points:[o,...[a,b].map(arm=>arm.j===null?exactPolar(...o,Math.min(t.size,100),arm.angle):s.points[arm.j])],label:'Add '+Math.round(expected)+'° mark',squareAngle:expected};
           out.push({target,x:pose[0],y:pose[1],angle,kind:'Aligned '+Math.round(expected)+'° corner',score:shift+diff(angle,t.angle)*.8,snapKey:key});
         }
       }
     }
   }
   return out.sort((a,b)=>a.score-b.score);
 }
 // A reference is a visible finite segment, identified by its stable point names.
 function labSquareBaseReferences(s,t,scale=1){
   if(!['square45','square30'].includes(t.kind)||!(t.size>0))return [];
   const o=[t.x,t.y],u=[Math.cos(t.angle*D),-Math.sin(t.angle*D)],tol=Math.min(2,4/Math.max(.001,scale)),out=[];
   for(const e of s.segments){
     if(!labVisible(s,'segments',e))continue;
     const [a,b]=e.map(i=>s.points[i]),v=labSub(b,a),len=Math.hypot(...v);if(len<1e-8)continue;
     const angle=Math.asin(Math.min(1,Math.abs(labCross(u,v))/len))/D;if(angle>.25)continue;
     const [p,q]=[a,b].map(x=>labSub(x,o)),lo=Math.max(0,Math.min(labDot(p,u),labDot(q,u))),hi=Math.min(t.size,Math.max(labDot(p,u),labDot(q,u)));
     if(hi-lo<Math.min(len,t.size)*.1||Math.max(Math.abs(labCross(p,u)),Math.abs(labCross(q,u)))>tol)continue;
     out.push({key:labStyleKey(s,...e),names:e.map(i=>labPointText(s,i)),points:[a,b]});
   }
   return out;
 }
 // A visual comparison has a tolerance; permanent parallel notation requires mathematical agreement.
 function labParallelMarkPlan(s,keys){
   if(!Array.isArray(keys)||keys.length!==2||keys[0]===keys[1])return {reason:'Choose two distinct segments'};
   const pair=keys.map(key=>s.segments.find(e=>labStyleKey(s,...e)===key&&labVisible(s,'segments',e)));
   if(pair.some(e=>!e))return {reason:'Reference unavailable'};
   const [a,b]=pair[0].map(i=>s.points[i]),v=labSub(b,a),len=Math.hypot(...v);
   if(len<1e-8)return {reason:'Reference unavailable'};
   const agrees=e=>{const [p,q]=e.map(i=>s.points[i]),w=labSub(q,p),l=Math.hypot(...w);return l>1e-8&&Math.atan2(Math.abs(labCross(v,w)),Math.abs(labDot(v,w)))/D<=1e-7};
   if(!agrees(pair[1]))return {reason:'Not exactly parallel'};
   if(pair[1].every(i=>Math.abs(labCross(v,labSub(s.points[i],a)))/len<=1e-7))return {reason:'Same supporting line'};
   const counts=pair.map(e=>labLineMarks(s,e).parallel),used=new Set(s.segments.map(e=>labLineMarks(s,e).parallel).filter(Boolean));
   if(counts[0]&&counts[1]&&counts[0]!==counts[1])return {reason:'Different existing arrow groups'};
   const group=counts[0]||counts[1]||[1,2,3].find(n=>!used.has(n));
   if(!group)return {reason:'All three arrow groups in use'};
   if(s.segments.some(e=>labLineMarks(s,e).parallel===group&&!agrees(e)))return {reason:'Existing arrow group conflicts'};
   if(counts.every(n=>n===group))return {reason:'Already marked'};
   return {group,pair};
 }
 function labSquareComparison(s,t,scale=1){
   const matches=labSquareBaseReferences(s,t,scale),ref=s.segments.find(e=>labStyleKey(s,...e)===t.squareReference&&labVisible(s,'segments',e));
   if(!t.squareReference)return {candidate:matches.length===1?matches[0]:null};
   if(!ref)return {missing:true};
   const [a,b]=ref.map(i=>s.points[i]),v=labSub(b,a),len=Math.hypot(...v);if(len<1e-8)return {missing:true};
   const reference={key:t.squareReference,names:ref.map(i=>labPointText(s,i)),points:[a,b]},others=matches.filter(m=>m.key!==reference.key);
   if(others.length!==1)return {reference};
   const candidate=others[0],w=labSub(candidate.points[1],candidate.points[0]),wl=Math.hypot(...w),angle=Math.atan2(Math.abs(labCross(v,w)),Math.abs(labDot(v,w)))/D;
   const collinear=angle<=.01&&candidate.points.every(p=>Math.abs(labCross(v,labSub(p,a)))/len<1e-7);
   const relation=collinear?'Collinear':angle<=.01?'Parallel':90-angle<=.01?'Perpendicular':'Neither';
   const marking=relation==='Parallel'?labParallelMarkPlan(s,[reference.key,candidate.key]):null;
   return {reference,candidate,angle,relation,marking:marking?.group?{kind:'parallel',keys:[reference.key,candidate.key],group:marking.group}:null,markingReason:marking?.reason};
 }
 function labMeasurementTarget(s,t,scale=1){
   if(['square45','square30'].includes(t.kind)){const matches=labSquareMatches(s,t,scale);return matches.length===1?matches[0].target:null}

   const origin=[t.x,t.y],tol=Math.min(2,4/Math.max(.001,scale)),direction=[Math.cos(t.angle*D),-Math.sin(t.angle*D)],points=s.points,names=s.names||points.map((_,i)=>pointName(i));
   if(t.kind==='ruler'){const matches=labRulerTargets(s,t,scale);return matches.length===1?matches[0]:null}
   if(t.kind!=='protractor'||!(t.reading>.01&&t.reading<=180))return null;
   const vertices=points.map((p,i)=>({p,i})).filter(v=>labDist(v.p,origin)<=tol);if(vertices.length!==1)return null;
   const {p:o,i}=vertices[0],arms=labAngleArms(s,i),diff=(a,b)=>Math.min(mod(a-b),mod(b-a)),hand=t.hand===-1?-1:1;
   const armAt=a=>{const matching=arms.filter(b=>diff(b.angle,a)<=.25);return matching.length===1?matching[0]:null};
   const a=armAt(t.angle),b=armAt(t.angle+hand*t.reading);if(!a||!b||a===b)return null;
   const sector=hand===1?labSector(i,a,b):labSector(i,b,a),mark=labSectorMark(s,sector);
   return {kind:'angle',...mark,points:sector.ids.map((j,k)=>j===null?polar(...o,Math.min(t.size||100,100),k===0?sector.from:sector.from+sector.sweep):points[j]),label:sector.ids.every(j=>j!==null)?'Add angle '+sector.ids.map(j=>labPointText(s,j)).join(''):'Add angle at '+labPointText(s,i)};

 }
 function labApplyMeasurement(s,target){
   if(!target)return false;
   if(target.kind==='parallel'){const plan=labParallelMarkPlan(s,target.keys);if(!plan.group||plan.group!==target.group)return false;for(const e of plan.pair)labSetLineMark(s,e,'parallel',plan.group);return true}
   const ids=target.names.map(n=>s.names.indexOf(n));if(target.kind==='length'&&(ids.length!==2||ids[0]===ids[1]||ids.some(i=>i<0)))return false;
   if(target.kind==='length'){const key=labStyleKey(s,...ids);s.dimensionLabels||={};s.dimensionLabels[key]={...s.dimensionLabels[key],mode:'measured'};delete s.dimensionLabels[key].text;return true}
   if(target.kind==='angle'){const mark={names:target.names.slice(),...(target.arms?{arms:target.arms,sweepMode:target.sweepMode}:{}),kind:Math.abs((target.squareAngle??0)-90)<.01?'right':'angle1',labelMode:'measured'};const resolved=labAngleAnnotation(s,mark);if(!resolved||(target.squareAngle!==undefined&&Math.abs(resolved.angle-target.squareAngle)>.01))return false;s.angleNotation||=[];const existing=s.angleNotation.find(m=>labSameAngle(s,m,mark));if(existing){if(mark.kind==='right')existing.kind='right';existing.labelMode='measured';delete existing.label}else s.angleNotation.push(mark);return true}
   return false;
 }
 function labMeasurementDigits(s){return s.measurementPrecision===1?1:2}
 function labLengthText(s,length,digits=labMeasurementDigits(s)){return (length/LAB_UNIT).toFixed(digits)+' cm'}
 function labAngleText(s,angle){return (labMeasurementDigits(s)===2?angle.toFixed(2):String(Math.round(angle*10)/10))+'°'}
 // Only a manually chosen construction increment is quantised; geometry-derived values retain full precision.
 function labProtractorDirection(s,base,relative,hand,free,step=free?0:1){const bounded=relative<=180?relative:relative<270?180:0,reading=step>0?Math.max(0,Math.min(180,Math.round(bounded/step)*step)):bounded;return mod(base+hand*reading)}
 function labDimensionText(s,i,j,automatic){
   const entry=s.dimensionLabels?.[labStyleKey(s,i,j)];
   if(entry?.mode==='hidden')return '';
   if(entry?.mode==='custom')return String(entry.text||'');
   if(entry?.mode==='measured'||automatic)return labLengthText(s,labDist(s.points[i],s.points[j]));
   return '';
 }
 function labAngleAnnotation(s,m){
   const ids=m.names.map(n=>s.names.indexOf(n)),o=s.points[ids[1]];if(!o)return null;let start,end;if(m.arms){const supports=labAngleSupports(s,ids[1]),match=ref=>supports.find(a=>JSON.stringify(a.ref)===JSON.stringify(ref));const a=match(m.arms[0]),b=match(m.arms[1]);if(!a||!b)return null;start=a.angle;end=b.angle}else{const a=s.points[ids[0]],b=s.points[ids[2]];if(!a||!b||labDist(a,o)<1e-8||labDist(b,o)<1e-8)return null;start=labAngle(o,a);end=labAngle(o,b)}
   const sweep=mod(end-start),directed=m.sweepMode==='directed',from=!directed&&sweep>180?end:start,angle=directed?sweep:Math.min(sweep,360-sweep);
   if(angle<.01||angle>359.99)return null;
   const value=m.labelMode==='measured'?labAngleText(s,angle):m.labelMode==='custom'?String(m.label||''):'';
   return {ids,o,from,angle,value};
 }
 // Two markings sharing arms may describe different sides of the vertex.
 function labSameAngle(s,a,b){if(a.names[1]!==b.names[1])return false;const x=labAngleAnnotation(s,a),y=labAngleAnnotation(s,b);return !!(x&&y&&Math.abs(x.angle-y.angle)<1e-6&&Math.abs(Math.sin((x.from-y.from)*D/2))<1e-7)}
 // Matching symbols are independent assertions, not movement constraints.
 function labLineMarks(s,e){const key=labStyleKey(s,...e),old=s.notation?.[key],modern=s.lineMarks?.[key]||{};return {equal:modern.equal??(/^equal[123]$/.test(old||'')?Number(old.slice(-1)):0),parallel:modern.parallel??(/^parallel[123]$/.test(old||'')?Number(old.slice(-1)):0),symmetry:modern.symmetry??(old==='symmetry')}}
 function labSetLineMark(s,e,family,value){const key=labStyleKey(s,...e),marks=labLineMarks(s,e);if(!['equal','parallel','symmetry'].includes(family))return false;if(family==='symmetry')marks.symmetry=!!value;else {if(![0,1,2,3].includes(value))return false;marks[family]=value}s.lineMarks||={};if(marks.equal||marks.parallel||marks.symmetry)s.lineMarks[key]=marks;else delete s.lineMarks[key];if(s.notation)delete s.notation[key];return true}
 function labNotation(s,emit,label=()=>{},layout=null){const edges=s.given===true&&s.points.length>=2&&!s.segments.some(e=>e.includes(0)&&e.includes(1))?[[0,1],...s.segments]:s.segments;for(const e of edges){if(!labVisible(s,'segments',e))continue;const marks=labLineMarks(s,e),a=s.points[e[0]],b=s.points[e[1]],v=labSub(b,a),l=Math.hypot(...v);if(l<8)continue;const u=v.map(x=>x/l),n=[-u[1],u[0]],m=labAt(a,v,.5),gap=marks.equal&&marks.parallel?Math.min(22,l*.19):0;if(marks.symmetry)emit('M '+a.join(' ')+' L '+b.join(' '),'symmetry');for(const family of ['equal','parallel']){const count=marks[family];if(!count)continue;const spacing=Math.min(9,l/(marks.equal&&marks.parallel?10:5)),centre=labAt(m,u,family==='equal'?-gap:gap);for(let j=0;j<count;j++){const p=labAt(centre,u,(j-(count-1)/2)*spacing),mark=family+count;if(family==='equal')emit('M '+labAt(p,n,-7).join(' ')+' L '+labAt(p,n,7).join(' '),mark,null,{key:labStyleKey(s,...e),family});else{const tip=labAt(p,u,5),back=labAt(p,u,-5);emit('M '+labAt(back,n,-5).join(' ')+' L '+tip.join(' ')+' L '+labAt(back,n,5).join(' '),mark,null,{key:labStyleKey(s,...e),family})}}}}for(const m of s.angleNotation||[]){const data=labAngleAnnotation(s,m);if(!data)continue;const {o,from,angle,value}=data;if(m.kind==='right'&&Math.abs(angle-90)>.01)continue;const count=m.kind==='angle3'?3:m.kind==='angle2'?2:1,prior=(s.angleNotation||[]).filter(x=>x!==m&&x.names[1]===m.names[1]&&s.angleNotation.indexOf(x)<s.angleNotation.indexOf(m)).reduce((sum,x)=>sum+(x.kind==='angle3'?3:x.kind==='angle2'?2:1)*9+6,0),base=23+prior;for(let j=0;j<count;j++){const r=base+j*9,p=polar(...o,r,from),q=polar(...o,r,from+angle);if(m.kind==='right'){if(Math.abs(angle-90)>1)continue;emit('M '+p.join(' ')+' L '+[p[0]+q[0]-o[0],p[1]+q[1]-o[1]].join(' ')+' L '+q.join(' '),m.kind,m)}else emit('M '+p.join(' ')+' A '+r+' '+r+' 0 '+(angle>180?1:0)+' 0 '+q.join(' '),m.kind,m)}if(value){const q=layout?labPlaceAngleLabel(layout,o,base+(count-1)*9,from,angle,value,13,base+22,m.labelOffset):{p:Array.isArray(m.labelOffset)&&m.labelOffset.length===2&&m.labelOffset.every(Number.isFinite)?labAt(o,m.labelOffset,1):angleLabelPlacement(o,base+(count-1)*9,from,angle,value,13,base+22).p};label(q.p,value,m)}}}
 function labStyleKey(s,i,j){return [s.names[i],s.names[j]].sort().join(':')}
 function labGivenSegment(s,edge){return s.given===true&&edge.includes(0)&&edge.includes(1)||(s.givenSegments||[]).some(g=>g.length===2&&g.every(i=>edge.includes(i)))}
 function labConstruction(s,kind,obj){return kind==='segments'?s.segmentStyles?.[labStyleKey(s,...obj)]===true:obj.construction!==false}
 const LAB_INK={default:null,blue:'#2359b8',red:'#b42332',green:'#14734a',purple:'#7944a3'};
 function labInk(s,kind,obj){const key=kind==='segments'?s.segmentColours?.[labStyleKey(s,...obj)]:obj.colour;return Object.hasOwn(LAB_INK,key)?LAB_INK[key]:null}
 function labVisible(s,kind,obj){return s.showConstruction!==false||!labConstruction(s,kind,obj)}
 function labReferenceAngle(s,ref,seen=new Set()){
   if(!ref)return null;let angle=null;
   if(ref.kind==='ray'){const source=s.rays.find(r=>r.angleId===ref.id);if(source&&!seen.has(source))angle=labRayAngle(s,source,seen)}
   else if(ref.kind==='segment'||ref.kind==='given'){const ids=ref.ends.map(n=>s.names.indexOf(n)),[a,b]=ids.map(i=>s.points[i]);const exists=ref.kind==='given'?s.given!==false&&ids.slice().sort().join(':')==='0:1':s.segments.some(e=>ids.every(i=>e.includes(i)));if(exists&&a&&b&&labDist(a,b)>1e-8)angle=labAngle(a,b)}
   return Number.isFinite(angle)?mod(angle+(ref.side===-1?180:0)):null;
 }
 function labRayAngle(s,r,seen=new Set()){
   if(r.referenceArm&&!seen.has(r)){const next=new Set(seen);next.add(r);const base=labReferenceAngle(s,r.referenceArm,next);if(base!==null)return mod(base+(r.relativeAngle||0))}
   const j=s.names?.indexOf(r.relativeTo);return j>=0&&j!==r.i&&labDist(s.points[r.i],s.points[j])>1e-8?mod(labAngle(s.points[r.i],s.points[j])+(r.relativeAngle||0)):r.angle;
 }
 function labReferenceArm(s,i,p,tol){
   const o=s.points[i];if(!o||labDist(o,p)<1e-8)return null;const q=labSub(p,o);
   const candidates=labAngleArms(s,i).map(a=>{const v=[Math.cos(a.angle*D),-Math.sin(a.angle*D)];return {...a,error:labDot(q,v)>0?Math.abs(labCross(q,v)):Infinity}}).filter(a=>a.error<=tol).sort((a,b)=>a.error-b.error);
   return candidates[0]||null;
 }
 // Detach dependants before deleting an object, preserving their current ink direction.
 function labDetachReferences(s,{point=-1,segment=null,ray=null}={}){
   labRayIds(s);
   const name=point>=0?s.names[point]:null,edge=segment?labStyleKey(s,...segment):null;
   const removedIds=new Set(s.rays.filter(r=>r===ray||r.i===point).map(r=>r.angleId));
   const removed=ref=>!!ref&&(ref.kind==='ray'?removedIds.has(ref.id):ref.kind==='segment'&&(ref.ends.includes(name)||(edge!==null&&ref.ends.slice().sort().join(':')===edge)));
   const affected=s.rays.filter(r=>removed(r.referenceArm)||(name!==null&&r.relativeTo===name));
   const angles=affected.map(r=>labRayAngle(s,r));
   affected.forEach((r,i)=>{r.angle=angles[i];delete r.referenceArm;delete r.relativeTo;delete r.relativeAngle;delete r.mark});
   if(s.angleNotation)s.angleNotation=s.angleNotation.filter(m=>!(name!==null&&m.names.includes(name))&&!m.arms?.some(removed));
 }
 function labRelativeRay(s,i,arm,angle,hand=1){if(!arm||!Number.isFinite(angle)||!s.points[i])return null;return {i,angle:mod(angle),referenceArm:{...arm.ref},relativeAngle:mod(angle-arm.angle),mark:{hand}}}

 function labRayDefinition(s,r){
   if(r.referenceArm&&labReferenceAngle(s,r.referenceArm)!==null)return {kind:'relative-object',origin:s.names[r.i],referenceArm:r.referenceArm,offset:mod(r.relativeAngle||0),angle:labRayAngle(s,r)};
   const j=s.names?.indexOf(r.relativeTo),linked=j>=0&&j!==r.i&&labDist(s.points[r.i],s.points[j])>1e-8;
   if(linked)return {kind:Math.abs(mod(r.relativeAngle||0))<1e-8?'through-point':'relative-angle',origin:s.names[r.i],reference:s.names[j],offset:mod(r.relativeAngle||0),angle:labRayAngle(s,r)};
   return {kind:'absolute-angle',origin:s.names?.[r.i],angle:mod(r.angle)};
 }
 function labAbsoluteRay(s,i,angle,construction){if(!s.points[i]||!Number.isFinite(angle))return null;return {i,angle:mod(angle),construction}}
 function labDirectRay(s,i,hit,construction){const o=s.points[i],a=labAngle(o,hit.p),j=hit.i;return {i,angle:a,construction,...(Number.isInteger(j)&&j!==i&&s.names?.[j]!==undefined?{relativeTo:s.names[j],relativeAngle:0}:{})}}
 function labMarks(s,i){return s.rays.filter(r=>r.i===i&&r.mark&&labVisible(s,'rays',r)).flatMap(r=>{
   let base,j=-1;if(r.referenceArm){const arm=labAngleSupports(s,i).find(a=>JSON.stringify(a.ref)===JSON.stringify(r.referenceArm));if(!arm)return [];base=arm.angle}
   else{j=s.names.indexOf(r.mark.base);if(j<0||j===i)return [];base=labAngle(s.points[i],s.points[j])}
   const a=labRayAngle(s,r),sweep=mod(r.mark.hand*(a-base));return sweep>.01&&sweep<359.99?[{r,j,start:r.mark.hand===1?base:a,sweep}]:[];
 })}
 function labAngleGraphics(s,emit,layout=null){for(let i=0;i<s.points.length;i++){const o=s.points[i];labMarks(s,i).forEach((m,k)=>{const same=(a,b)=>Math.abs(Math.sin((a-b)*D/2))<1e-6;if((s.angleNotation||[]).some(mark=>{if(mark.names[1]!==s.names[i])return false;const data=labAngleAnnotation(s,mark);return data&&same(data.from,m.start)&&Math.abs(data.angle-m.sweep)<1e-6}))return;const used=layout?(s.angleNotation||[]).filter(m=>m.names[1]===s.names[i]&&labAngleAnnotation(s,m)).reduce((n,m)=>n+(m.kind==='angle3'?3:m.kind==='angle2'?2:1)*9+6,0):0,radius=30+used+k*24,value=labAngleText(s,m.sweep),p=polar(...o,radius,m.start),q=polar(...o,radius,m.start+m.sweep),right=Math.abs(m.sweep-90)<.01;const d=right?'M '+p.join(' ')+' L '+[p[0]+q[0]-o[0],p[1]+q[1]-o[1]].join(' ')+' L '+q.join(' '):'M '+p.join(' ')+' A '+radius+' '+radius+' 0 '+(m.sweep>180?1:0)+' 0 '+q.join(' ');const label=layout?labPlaceAngleLabel(layout,o,radius,m.start,m.sweep,value,12,radius+15):angleLabelPlacement(o,radius,m.start,m.sweep,value,12,radius+15);emit(d,label.p,value,i,k)})}}
 // A single deterministic label plan is shared by the board and publication.
 // Manual offsets are preserved; automatic labels reserve their full text box.
 function labPlaceAngleLabel(layout,o,r,start,sweep,value,size,minimum,offset){
   if(Array.isArray(offset)&&offset.length===2&&offset.every(Number.isFinite)){const p=labAt(o,offset,1);return {p,box:labelBox(p,0,value,size)}}
   const dir=start+sweep/2,arms=[start,start+sweep].map(a=>[o,exactPolar(...o,3000,a)]),min=Math.max(minimum,r+size+8);
   const valid=box=>!layout.boxes.some(b=>boxesOverlap(box,b))&&![...arms,...layout.lines].some(([a,b])=>labelIntersectsLine(box,a,b))&&(!layout.bounds||labelCorners(box).every(([x,y])=>x>=layout.bounds[0]&&y>=layout.bounds[1]&&x<=layout.bounds[2]&&y<=layout.bounds[3]));
   for(let radius=min;radius<=Math.max(280,min+180);radius+=8)for(const delta of [0,-.2,.2,-.35,.35].map(k=>k*sweep)){
     const p=exactPolar(...o,radius,dir+delta),box=labelBox(p,0,value,size);if(valid(box)){layout.boxes.push(box);return {p,box}}
   }
   for(let radius=min;radius<=Math.max(280,min+180);radius+=12)for(const delta of [-30,30,-60,60,-90,90,180]){
     const p=exactPolar(...o,radius,dir+delta),box=labelBox(p,0,value,size);if(valid(box)){layout.boxes.push(box);return {p,box}}
   }
   // Crowded drawings retain the value and its contextual editability.
   const p=angleLabelPlacement(o,r,start,sweep,value,size,minimum).p,box=labelBox(p,0,value,size);layout.boxes.push(box);return {p,box};
 }
 function labAnnotationPlan(s,bounds){
   const boxes=s.points.map((p,i)=>labelBox(labLabel(s,i),0,labPointText(s,i)+(datumState(s).coordinates?' '+datumCoordinateText(s,p):''),16)),lines=labLines(s).map(l=>[l.infinite?labAt(l.a,l.v,-3000):l.a,l.ray?labAt(l.a,l.v,3000):l.b]),layout={boxes,lines,bounds},notation=[],labels=[],automatic=[];
   for(const m of s.angleNotation||[]){const data=labAngleAnnotation(s,m),offset=m.labelOffset;if(data?.value&&Array.isArray(offset)&&offset.length===2&&offset.every(Number.isFinite))boxes.push(labelBox(labAt(data.o,offset,1),0,data.value,13))}
   for(const [key,entry] of Object.entries(s.dimensionLabels||{})){if(!Array.isArray(entry.offset)||entry.offset.length!==2||!entry.offset.every(Number.isFinite))continue;const [i,j]=key.split(':').map(n=>s.names.indexOf(n));if(i<0||j<0)continue;const value=labDimensionText(s,i,j,false),q=value&&dimensionPlacement(s.points[i],s.points[j],value,{size:14,manualOffset:entry.offset});if(q)boxes.push(q.box)}
   labNotation(s,(...args)=>notation.push(args),(...args)=>labels.push(args),layout);
   labAngleGraphics(s,(...args)=>automatic.push(args),layout);
   return {boxes,notation,labels,automatic,renderNotation:(emit,label)=>{for(const a of notation)emit(...a);for(const a of labels)label(...a)},renderAutomatic:emit=>{for(const a of automatic)emit(...a)}};
 }
 // Stable point identifiers remain unchanged when a teacher edits visible names.
 function labPointText(s,i){const name=s.names[i],entry=s.pointLabels?.[name];return typeof entry?.text==='string'?entry.text:name}
 function labRenamePlan(s,i,value,protectedCount=0){
   value=String(value).trim();if(!value||!s.names[i]||i<protectedCount)return {error:'Enter a name for an editable point.'};
   const key=v=>v.toUpperCase(),old=labPointText(s,i),conflicts=s.points.map((_,j)=>j).filter(j=>j!==i&&key(labPointText(s,j))===key(value));
   if(conflicts.some(j=>j<protectedCount))return {error:'That name belongs to a given point and cannot be changed.'};
   const used=new Set(s.points.map((_,j)=>j).filter(j=>j!==i&&!conflicts.includes(j)).map(j=>key(labPointText(s,j))));used.add(key(value));
   const changes=conflicts.map(j=>{let text=old;if(used.has(key(text))){let n=0;do{text=pointName(n++)}while(used.has(key(text)))}used.add(key(text));return {id:s.names[j],from:labPointText(s,j),text}});
   return {changes:[...changes,{id:s.names[i],from:old,text:value}],conflicts:changes};
 }
 function labApplyRename(s,plan){s.pointLabels||={};for(const {id,text} of plan.changes)s.pointLabels[id]={...s.pointLabels[id],text}}
 function labLabel(s,i){const p=s.points[i],offset=s.pointLabels?.[s.names[i]]?.offset;if(Array.isArray(offset)&&offset.length===2&&offset.every(Number.isFinite))return labAt(p,offset,1);const marks=labMarks(s,i);if(marks.length){const arms=marks.flatMap(m=>[m.start,mod(m.start+m.sweep)]),valid=a=>marks.every(m=>mod(a-m.start)>m.sweep+5&&mod(a-m.start)<355);let best=null;for(let a=0;a<360;a+=5){if(!valid(a))continue;const score=Math.min(...arms.map(b=>Math.min(mod(a-b),mod(b-a))));if(!best||score>best.score)best={a,score}}if(best)return polar(...p,25,best.a);const m=marks[0];return angleVertexPlacement(p,m.start,m.sweep,labPointText(s,i),13).p}const neighbours=s.segments.filter(e=>e.includes(i)).map(e=>s.points[e[0]===i?e[1]:e[0]]);if(s.given!==false&&i<2)neighbours.push(s.points[1-i]);return vertexLabel(p,neighbours[0],neighbours[1],20)}

 function labEmpty(free=false,task=null){
   // Circle-with-diameter methods need space above AND below their baseline.
   // Keep the scale and 6 cm reference unchanged, moving only the starting ink.
   const diameterTask=!free&&(['build-hypotenuse','build-semicircle','build-external-tangents'].includes(task?.type)||diagonalChallenge(task?.type)||task?.type==='build-circle-chord-radius'),
     centred=!free&&(['build-find-circle-centre','build-two-distance-locus','build-equidistant-locus','build-copy-angle'].includes(task?.type)||commonTangentChallenge(task?.type)),
     points=free?[]:diameterTask?[[280,220],[520,220]]:centred?[[280,200],[520,200]]:[LAB_A.slice(),LAB_B.slice()],st={given:!free,points,segments:[],rays:[],circles:[],regions:[]};
   if(!free&&task?.type==='build-copy-angle'){
     points.push(exactPolar(...points[0],80,task.angle));st.segments.push([0,2]);st.givenCount=3;st.givenSegments=[[0,2]];
   }
   if(!free&&externalPointChallenge(task?.type)){
     const a=points[0];points.push([a[0]+task.offset*LAB_UNIT,a[1]-task.height*LAB_UNIT]);st.givenCount=3;st.names=['A','B','P'];st.nextName=3;
   }
   if(!free&&task?.type==='build-find-circle-centre'){
     const y=(Number.isFinite(task.centreOffset)?task.centreOffset:1)*LAB_UNIT,o=[400,200+y];
     // Immutable starting outline: it participates in snapping but its centre
     // is not a drawing vertex or an editable/erasable compass object.
     st.givenCircle={o,r:Math.hypot(120,y)};
   }
   return st;
 }
 function labLines(s,exclude=-1){return [...(s.given!==false&&s.points.length>=2?[{a:s.points[0],b:s.points[1],ray:false}]:[]),...s.segments.filter(l=>!l.includes(exclude)&&labVisible(s,'segments',l)).map(([i,j])=>({a:s.points[i],b:s.points[j],ray:false})),...s.rays.filter(r=>r.i!==exclude&&labVisible(s,'rays',r)).map(r=>({a:s.points[r.i],b:labAt(s.points[r.i],[Math.cos(labRayAngle(s,r)*D),-Math.sin(labRayAngle(s,r)*D)],1),ray:true,infinite:r.infinite===true}))].map(l=>({...l,v:labSub(l.b,l.a)}))}
 function labWithin(l,t){return l.infinite||t>=-1e-7&&(l.ray||t<=1+1e-7)}
 // Shared exact intersection candidates: no named points are created by detection.
 function labIntersectionSettings(s){const v=s.intersectionOptions||{};return {snap:v.snap!==false,show:v.show===true,auto:v.auto===true}}
 function labIntersectionLines(s,lines){const d=datumState(s);if(s.given!==false||!d.snapAxes)return lines;const [x,y]=d.origin;return [...lines,{a:[x,y],b:[x+1,y],v:[1,0],ray:true,infinite:true,axis:'x'},{a:[x,y],b:[x,y+1],v:[0,1],ray:true,infinite:true,axis:'y'}]}
 function labIntersectionCircles(s,exclude=-1){return [...s.circles.filter(c=>c.i!==exclude&&labVisible(s,'circles',c)&&c.r>1e-8).map(c=>({...c,o:s.points[c.i]})),...(s.givenCircle?[{...s.givenCircle,fixed:true}]:[])]}
 function labIntersections(s,{exclude=-1,axes=false}={}){
  const drawn=labLines(s,exclude),lines=axes?labIntersectionLines(s,drawn):drawn,circles=labIntersectionCircles(s,exclude),intersections=[];
  const add=q=>{if(q.every(Number.isFinite)&&!intersections.some(v=>labDist(v.p,q)<1e-5))intersections.push({p:q,kind:'Intersection'})};
  for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){
   const l=lines[i],m=lines[j];if(l.axis&&m.axis)continue;const v=labSub(m.a,l.a),den=labCross(l.v,m.v);
   if(Math.abs(den)<1e-7)continue;
   const t=labCross(v,m.v)/den,u=labCross(v,l.v)/den;
   if(labWithin(l,t)&&labWithin(m,u))add(labAt(l.a,l.v,t));
  }
  for(const l of lines)for(const c of circles){
   const v=labSub(l.a,c.o),aa=labDot(l.v,l.v),bb=2*labDot(v,l.v),cc=labDot(v,v)-c.r*c.r,disc=bb*bb-4*aa*cc;
   if(aa<1e-8||disc< -1e-7)continue;
   for(const t of [(-bb+Math.sqrt(Math.max(0,disc)))/(2*aa),(-bb-Math.sqrt(Math.max(0,disc)))/(2*aa)])if(labWithin(l,t)){const q=labAt(l.a,l.v,t);if(labArcContains(c,labAngle(c.o,q)))add(q)}
  }
  for(let i=0;i<circles.length;i++)for(let j=i+1;j<circles.length;j++){
   const a=circles[i],b=circles[j],dist=labDist(a.o,b.o);
   if(dist<1e-7||dist>a.r+b.r+1e-7||dist<Math.abs(a.r-b.r)-1e-7)continue;
   const x=(a.r*a.r-b.r*b.r+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,a.r*a.r-x*x)),u=labSub(b.o,a.o).map(v=>v/dist),q=labAt(a.o,u,x),v=[-u[1],u[0]];
   for(const p of [labAt(q,v,h),labAt(q,v,-h)])if(labArcContains(a,labAngle(a.o,p))&&labArcContains(b,labAngle(b.o,p)))add(p);
  }
  return intersections;
 }
 function labNewIntersections(s,before,bounds){const [x,y,w,h]=bounds;return labIntersections(s).filter(({p})=>p[0]>=x&&p[0]<=x+w&&p[1]>=y&&p[1]<=y+h&&!before.some(q=>labDist(q.p,p)<1e-5)&&!s.points.some(q=>labDist(q,p)<.001))}
 function labSnap(s,p,tol=16,enabled=true,exclude=-1,previous=null){
  if(!enabled)return {p,kind:''};
  const points=s.points.map((p,i)=>({p,kind:'Vertex',i})).filter(x=>x.i!==exclude);
  const lines=labLines(s,exclude),circles=labIntersectionCircles(s,exclude),intersections=labIntersectionSettings(s).snap?labIntersections(s,{exclude,axes:true}):[];
  const closest=(list)=>list.map(c=>({...c,d:labDist(c.p,p)})).filter(c=>c.d<=tol).sort((a,b)=>a.d-b.d)[0];
  // Prefer the closest exact target; retain an existing vertex when coincident.
  const targets=[...points,...intersections];
  // Only an actual, still-existing fixed point may be retained during a gesture.
  // Revalidate the candidate rather than freezing a previous pointer position.
  const held=previous&&targets.find(c=>c.kind===previous.kind&&(c.kind!=='Vertex'||c.i===previous.i)&&labDist(c.p,previous.p)<1e-7&&labDist(c.p,p)<=tol*1.5);
  if(held)return {...held,d:labDist(held.p,p)};
  const precise=closest(targets);if(precise)return precise;
  const guides=[];
  for(const l of lines){const den=labDot(l.v,l.v);if(den<1e-8)continue;const t=labDot(labSub(p,l.a),l.v)/den;if(labWithin(l,t))guides.push({p:labAt(l.a,l.v,t),kind:'On line'})}
  for(const c of circles){const len=labDist(p,c.o);if(len>1e-7&&labArcContains(c,labAngle(c.o,p)))guides.push({p:labAt(c.o,labSub(p,c.o),c.r/len),kind:isLabArc(c)?'On arc':'On circle'});if(isLabArc(c))for(const a of [c.start,c.start+c.sweep])guides.push({p:exactPolar(...c.o,c.r,a),kind:'Arc endpoint'})}
  return closest(guides)||{p,kind:''};
 }
 // Optional physical graduations modify only the radius/length chosen by the user.
 // Exact vertices/intersections and non-radial geometric references always win.
 function labGraduationHit(s,o,hit,stepCm){
  if(!(stepCm>0)||!['','Horizontal','Vertical','On line'].includes(hit.kind))return hit;
  const v=labSub(hit.p,o),length=Math.hypot(...v),step=stepCm*LAB_UNIT;if(length<1e-8)return hit;
  const r=Math.round(length/step)*step;if(r<=0)return hit;
  const p=labAt(o,v,r/length);
  if(hit.kind==='On line'){
    const on=(q,l,within=true)=>{const n=labDot(l.v,l.v);if(n<1e-12)return false;const t=labDot(labSub(q,l.a),l.v)/n;return (!within||labWithin(l,t))&&labDist(q,labAt(l.a,l.v,t))<1e-6};
    if(!labLines(s).some(l=>on(o,l,false)&&on(hit.p,l)&&on(p,l)))return hit;
  }
  return {...hit,p,kind:'Graduation',lengthCm:r/LAB_UNIT};
 }
 const labTypes=['shape-build','build-sss','build-equilateral','build-right','build-rectangle','build-square','build-midpoint','build-perpendicular','build-circle','build-asa','build-bisector','build-rhombus','build-square-diagonal','build-rhombus-diagonals','build-kite-diagonals','build-rectangle-diagonal','build-parallelogram-diagonals','build-thirds','build-parallelogram','build-hypotenuse','build-semicircle','build-angle-bisector','build-golden-section','build-tangent','build-inscribed-square','build-inscribed-hexagon','build-inscribed-octagon','build-centroid','build-circumcircle','build-incircle','build-orthocentre','build-external-tangents','build-inscribed-pentagon','build-find-circle-centre','build-two-distance-locus','build-equidistant-locus','build-perpendicular-from-point','build-parallel-through-point','build-isosceles-trapezium','build-offset-trapezium','build-circle-chord-radius','build-copy-angle','build-common-external-tangents','build-common-internal-tangents'];
 function commonTangentChallenge(type){return ['build-common-external-tangents','build-common-internal-tangents'].includes(type)}
 function commonTangentPairs(A,B,R,r,internal){
   const a=internal?R+r:R-r;if(!(a>0))return [];
   return tangentContacts(A,B,a).map(x=>{const n=labSub(x,A).map(v=>v/a);return [labAt(A,n,R),labAt(B,n,internal?-r:r)]});
 }
 function labCommonTangentCandidates(s,target){
   const [A,B]=s.points;if(!A||!B)return [];
   const R=target.length*LAB_UNIT,r=target.rightLength*LAB_UNIT,pairs=commonTangentPairs(A,B,R,r,target.type==='build-common-internal-tangents');if(pairs.length!==2)return [];
   const match=([t,u])=>s.segments.flatMap(([i,j])=>[[i,j],[j,i]].filter(([i,j])=>i>=2&&j>=2&&labDist(s.points[i],t)<=24&&labDist(s.points[j],u)<=24).map(([i,j])=>({i,j,t,u,p:s.points[i],q:s.points[j]})));
   const groups=pairs.map(match),out=[],circleError=Math.max(labCircleAtError(s,A,R),labCircleAtError(s,B,r));
   for(const x of groups[0])for(const y of groups[1])if(new Set([x.i,x.j,y.i,y.j]).size===4)out.push({pairs:[x,y],circleError});
   return out;
 }
 function labCopyAngleCandidates(s,target){
   const [A,B,C]=s.points;if(!A||!B||!C)return [];
   const u=labSub(B,A),v=labSub(C,A),a=labSub(A,B),theta=Math.atan2(Math.abs(labCross(u,v)),labDot(u,v))/D,side=Math.sign(labCross(u,v)),out=[];
   const add=w=>{if(Math.hypot(...w)<12||Math.sign(labCross(u,w))!==side)return;const angle=Math.atan2(Math.abs(labCross(a,w)),labDot(a,w))/D;out.push({angleError:Math.abs(angle-theta),sourceError:Math.abs(theta-target.angle)})};
   for(const [i,j] of s.segments){if(i===1&&j>=3)add(labSub(s.points[j],B));if(j===1&&i>=3)add(labSub(s.points[i],B))}
   for(const ray of s.rays)if(ray.i===1&&labVisible(s,'rays',ray)){const a=labRayAngle(s,ray)*D;add([120*Math.cos(a),-120*Math.sin(a)])}
   return out;
 }
 function externalPointChallenge(type){return ['build-perpendicular-from-point','build-parallel-through-point'].includes(type)}
 function labExternalLineCandidates(s,target){
   const [A,B,P]=s.points;if(!A||!B||!P)return [];
   const u=labSub(B,A),d=Math.hypot(...u);if(d<1e-8)return [];
   const f=labAt(A,u,labDot(labSub(P,A),u)/(d*d)),perp=target.type==='build-perpendicular-from-point',out=[],angle=v=>Math.atan2(Math.abs(labCross(u,v)),labDot(u,v))/D;
   for(let i=3;i<s.points.length;i++){const q=s.points[i];if(!s.segments.some(e=>e.includes(2)&&e.includes(i))||labDist(q,P)<12)continue;
     const a=angle(labSub(q,P));out.push({footError:labDist(q,f)/LAB_UNIT,angleError:perp?Math.abs(a-90):Math.min(a,180-a)});
   }
   if(!perp)for(const ray of s.rays)if(ray.i===2&&labVisible(s,'rays',ray)){const a=labRayAngle(s,ray)*D,v=[Math.cos(a),-Math.sin(a)],theta=angle(v);out.push({footError:0,angleError:Math.min(theta,180-theta)})}
   return out;
 }
 function labTrapeziumCandidates(s,target){
   const [A,B]=s.points;if(!A||!B)return [];
   const u=labSub(B,A),d=Math.hypot(...u);if(d<1e-8)return [];
   const v=u.map(x=>x/d),n=[v[1],-v[0]],mid=target.type==='build-offset-trapezium'?labAt(A,v,(target.offset+target.rightLength/2)*LAB_UNIT):labAt(A,u,.5),linked=(i,j)=>s.segments.some(e=>e.includes(i)&&e.includes(j)&&labVisible(s,'segments',e)),out=[];
   for(let i=2;i<s.points.length;i++)for(let j=2;j<s.points.length;j++){
     if(i===j||!linked(1,i)||!linked(i,j)||!linked(j,0))continue;
     const C=s.points[i],E=s.points[j],topMid=labAt(mid,n,(labDot(labSub(C,mid),n)<0?-1:1)*target.length*LAB_UNIT),c=labAt(topMid,v,target.rightLength*LAB_UNIT/2),e=labAt(topMid,v,-target.rightLength*LAB_UNIT/2);
     out.push({C,E,c,e,height:Math.abs(labDot(labSub(C,mid),n))/LAB_UNIT,valid:validRegion([A,B,C,E],[0,1,2,3])});
   }return out;
 }
 function locusChallenge(type){return ['build-two-distance-locus','build-equidistant-locus'].includes(type)}
 function labCircleAtError(s,o,r){return Math.min(...s.circles.filter(c=>!isLabArc(c)&&s.points[c.i]).map(c=>Math.max(labDist(s.points[c.i],o),Math.abs(c.r-r))))/LAB_UNIT}
 function labLocusCandidates(s,target){
   const [A,B]=s.points;if(!A||!B||labDist(A,B)<1e-8)return [];
   const mid=labAt(A,labSub(B,A),.5),d=labDist(A,B),v=labSub(B,A).map(x=>x/d),n=[v[1],-v[0]],r=target.length*LAB_UNIT,eq=target.type==='build-equidistant-locus',h=eq?r:Math.sqrt(r*r-d*d/4);
   if(!(h>0))return [];
   const p=labAt(mid,n,h),q=labAt(mid,n,-h),out=[],circleError=eq?labCircleAtError(s,mid,r):Math.max(labCircleAtError(s,A,r),labCircleAtError(s,B,r));
   const centres=eq?s.points.slice(2).filter(x=>labDist(x,mid)<=24):[mid];
   for(const m of centres)for(const a of s.points.slice(2))for(const b of s.points.slice(2))if(a!==b&&a!==m&&b!==m&&labDist(a,p)<=24&&labDist(b,q)<=24)out.push({a,b,m,mid,p,q,circleError});
   return out;
 }
 function labFindCentreCandidates(s){
   const [A,B]=s.points,g=s.givenCircle;if(!A||!B||!g||!g.o||!(g.r>0))return [];
   const out=[];
   for(let i=2;i<s.points.length;i++){
     const C=s.points[i];if(!s.segments.some(e=>e.includes(1)&&e.includes(i))||labDist(B,C)<12||labDist(A,C)<12)continue;
     if(!triangleProperties([A,B,C])||labDist(g.o,C)<12)continue;
     for(let j=2;j<s.points.length;j++)if(i!==j){const O=s.points[j];if(labDist(O,g.o)<=24)out.push({C,O,centreError:labDist(O,g.o)/LAB_UNIT,circumferenceError:Math.abs(labDist(C,g.o)-g.r)/LAB_UNIT})}
   }
   return out;
 }
 function centreChallenge(type){
   return ({
     'build-centroid':{kind:'centroid',label:'G',prompt:'Construct and mark the centroid G.',answer:'G is the intersection of the medians; each median is divided 2 : 1.',note:'Find the midpoints of two sides and join them to the opposite vertices. Their intersection is G.'},
     'build-circumcircle':{kind:'circumcentre',label:'O',radius:'circumradius',prompt:'Construct the circumcentre O and draw the circumcircle through A, B and C.',answer:'OA = OB = OC; the circle passes through all three vertices.',note:'Construct the perpendicular bisectors of two sides. Use their intersection O as the compass centre and open it to a vertex.'},
     'build-incircle':{kind:'incentre',label:'I',radius:'inradius',prompt:'Construct the incentre I and draw the incircle touching all three sides.',answer:'I is equally distant from all three sides; the circle is tangent to each side.',note:'Bisect two interior angles. From their intersection I construct the perpendicular to a side. Transfer that distance to the compass.'},
     'build-orthocentre':{kind:'orthocentre',label:'H',prompt:'Construct and mark the orthocentre H.',answer:'H is the intersection of the altitudes, each perpendicular to the opposite side.',note:'Construct the perpendicular from each of two vertices to its opposite side. Their intersection is H.'}
   })[type]||null;
 }
 // Candidate triangles require both actual remaining sides. Verify the centre against
 // the drawn triangle, not a hard-coded screen coordinate or vertex insertion order.
 function labCentreCandidates(s,target){
   const [A,B]=s.points,spec=centreChallenge(target.type),out=[];
   if(!A||!B||!spec||labDist(A,B)<1e-8)return out;
   const linked=(i,j)=>s.segments.some(e=>e.includes(i)&&e.includes(j));
   for(let i=2;i<s.points.length;i++){
     if(!linked(0,i)||!linked(1,i))continue;
     const C=s.points[i],model=triangleCentres([A,B,C]);if(!model)continue;
     for(let j=2;j<s.points.length;j++){
       if(i===j)continue;const p=s.points[j],expected=model[spec.kind];
       // The broad candidate window is for helpful feedback, not acceptance.
       if(labDist(p,expected)>24)continue;
       const circles=spec.radius?s.circles.filter(c=>!isLabArc(c)&&s.points[c.i]):[];
       const circleError=spec.radius?Math.min(...circles.map(c=>Math.max(labDist(s.points[c.i],p),Math.abs(c.r-model[spec.radius]))))/LAB_UNIT:0;
       out.push({C,p,model,centreError:labDist(p,expected)/LAB_UNIT,circleError});
     }
   }
   return out;
 }
 function inscribedSides(type){return ({'build-inscribed-square':4,'build-inscribed-hexagon':6,'build-inscribed-octagon':8,'build-inscribed-pentagon':5})[type]||0}
 function inscribedVertices(A,B,r,n){const len=labDist(A,B),u=labSub(B,A).map(x=>x/len),v=[u[1],-u[0]];return Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n;return labAt(labAt(A,u,r*Math.cos(a)),v,r*Math.sin(a))})}
 // These circle challenges share a circle centred on the given A and a
 // reference direction AB. Candidate roles come from the pupil's ink.
 function labCircleChallengeCandidates(s,target){
   const [A,B]=s.points;if(!A||!B||labDist(A,B)<1e-8)return [];
   const unit=labSub(B,A).map(x=>x/labDist(A,B)),normal=[unit[1],-unit[0]],r=target.length*LAB_UNIT;
   const p=labAt(A,unit,r),linked=(i,j)=>s.segments.some(e=>e.includes(i)&&e.includes(j)),out=[];
   if(target.type==='build-tangent'){
     for(let i=2;i<s.points.length;i++)for(let j=2;j<s.points.length;j++){if(i===j||!linked(i,j))continue;const a=s.points[i],b=s.points[j];out.push({points:[a,b],targets:[p,labAt(p,normal,(labDot(labSub(b,a),normal)<0?-1:1)*target.tangentLength*LAB_UNIT)]})}
   }else if(target.type==='build-external-tangents'){
     const expected=tangentContacts(A,B,r);
     if(expected.length!==2)return out;
     const groups=expected.map(q=>s.points.flatMap((a,i)=>i>=2&&linked(1,i)&&labDist(a,q)<=24?[i]:[]));
     for(const i of groups[0])for(const j of groups[1])if(i!==j)out.push({points:[s.points[i],s.points[j]],targets:expected});
   }else{
     const n=inscribedSides(target.type),expected=inscribedVertices(A,B,r,n),groups=expected.map(q=>s.points.flatMap((a,i)=>i>=2&&labDist(a,q)<=12?[i]:[]));
     // Follow actual connected polygon edges; auxiliary points and arcs never replace a missing side.
     const walk=ids=>{if(ids.length===n){if(linked(ids[n-1],ids[0]))out.push({points:ids.map(i=>s.points[i]),targets:expected});return}
       for(const i of groups[ids.length])if(!ids.includes(i)&&(!ids.length||linked(ids[ids.length-1],i)))walk([...ids,i]);};
     walk([]);
   }
   return out;
 }
 function labCircleChallengeError(s,target){const A=s.points[0],r=target.length*LAB_UNIT;return Math.min(...s.circles.filter(c=>!isLabArc(c)&&s.points[c.i]).map(c=>Math.max(labDist(s.points[c.i],A),Math.abs(c.r-r))))/LAB_UNIT}
 // AB is the given diagonal, not a side. All four perimeter edges
 // are required; swapping C and D or rotating/reflection is valid.
 function diagonalChallenge(type){return ['build-square-diagonal','build-rhombus-diagonals','build-kite-diagonals','build-rectangle-diagonal','build-parallelogram-diagonals'].includes(type)}
 function diagonalVertices(A,B,target){
   const v=labSub(B,A),l=Math.hypot(...v);if(l<1e-8)return null;
   const m=labAt(A,v,(target.type==='build-kite-diagonals'?target.offset:3)*LAB_UNIT/l),n=[v[1]/l,-v[0]/l],r=target.length*LAB_UNIT/2,u=v.map(q=>q/l);
   let C;
   if(target.type==='build-rectangle-diagonal'){
     const a=target.rightLength*LAB_UNIT,x=a*a/l,h=Math.sqrt(Math.max(0,a*a-x*x));C=labAt(labAt(A,u,x),n,h);
   }else if(target.type==='build-parallelogram-diagonals'){
     C=labAt(labAt(m,u,r*Math.cos(target.angle*D)),n,r*Math.sin(target.angle*D));
   }else C=labAt(m,n,r);
   return [C,labAt(m,labSub(C,m),-1)];
 }
 function labDiagonalCandidates(s,target){
   const [A,B]=s.points;if(!A||!B)return [];
   const expected=diagonalVertices(A,B,target);if(!expected)return [];
   const u=labSub(B,A),l2=labDot(u,u),reflect=p=>{const foot=labAt(A,u,labDot(labSub(p,A),u)/l2);return labAt(foot,labSub(p,foot),-1)},alternatives=[expected,expected.map(reflect)];
   const linked=(i,j)=>s.segments.some(e=>e.includes(i)&&e.includes(j)&&labVisible(s,'segments',e)),result=[];
   for(let i=2;i<s.points.length;i++)for(let j=2;j<s.points.length;j++){
     if(i===j||![i,j].every(k=>linked(0,k)&&linked(1,k)))continue;
     const C=s.points[i],E=s.points[j];result.push({C,E,error:Math.min(...alternatives.map(p=>Math.max(labDist(C,p[0]),labDist(E,p[1]))))/LAB_UNIT,valid:validRegion([A,C,B,E],[0,1,2,3]),diagonal:linked(i,j)||labLines(s).some(l=>{const n=Math.hypot(...l.v);if(n<1e-8)return false;return [C,E].every(p=>{const u=labSub(p,l.a),t=labDot(u,l.v)/(n*n);return Math.abs(labCross(u,l.v))/n<=.4&&labWithin(l,t)})})});
   }
   return result;
 }
 function labChordCircleCandidates(s,target){
   const [A,B]=s.points,r=target.length*LAB_UNIT;if(!A||!B)return [];
   return s.circles.filter(c=>c.i>=2&&!isLabArc(c)&&labVisible(s,'circles',c)&&s.points[c.i]&&c.r>0).map(c=>{const p=s.points[c.i],errors=[Math.abs(labDist(p,A)-r)/LAB_UNIT,Math.abs(labDist(p,B)-r)/LAB_UNIT,Math.abs(c.r-r)/LAB_UNIT];return {errors,error:Math.max(...errors)}});
 }
 function labPracticeCheck(s,target){
  const linked=(i,j)=>s.segments.some(l=>l.includes(i)&&l.includes(j)),near=(a,b,t=.15)=>Math.abs(a-b)<=t,len=(a,b)=>labDist(a,b)/LAB_UNIT;
  const A=s.points[0],B=s.points[1];if(!A||!B)return {ready:false,correct:false};const midpoint=labAt(A,labSub(B,A),.5),base=labAngle(A,B),diff=(p,q)=>Math.min(mod(p-q),mod(q-p));
  if(target.type==='build-circle'){const ready=s.circles.length>0;return {ready,correct:s.circles.some(c=>!isLabArc(c)&&labDist(s.points[c.i],A)<=6&&near(c.r/LAB_UNIT,target.length))}}
  if(s.points.length<3)return {ready:false,correct:false};
  if(diagonalChallenge(target.type)){const c=labDiagonalCandidates(s,target);return {ready:c.length>0,correct:c.some(x=>x.valid&&x.diagonal&&x.error<=.15&&near(len(A,B),6))}}
  if(target.type==='build-copy-angle'){const c=labCopyAngleCandidates(s,target);return {ready:c.length>0,correct:c.some(x=>x.angleError<=2&&x.sourceError<=2)}}
  if(commonTangentChallenge(target.type)){const c=labCommonTangentCandidates(s,target);return {ready:c.length>0,correct:c.some(x=>x.circleError<=.15&&x.pairs.every(v=>len(v.p,v.t)<=.15&&len(v.q,v.u)<=.15))}}
  if(externalPointChallenge(target.type)){const c=labExternalLineCandidates(s,target),perp=target.type==='build-perpendicular-from-point';return {ready:c.length>0,correct:c.some(x=>x.angleError<=2&&(!perp||x.footError<=.15))}}
  if(target.type==='build-circle-chord-radius'){const c=labChordCircleCandidates(s,target);return {ready:c.length>0,correct:near(len(A,B),6)&&c.some(x=>x.error<=.15)}}
  if(['build-isosceles-trapezium','build-offset-trapezium'].includes(target.type)){const c=labTrapeziumCandidates(s,target);return {ready:c.length>0,correct:c.some(x=>x.valid&&len(x.C,x.c)<=.15&&len(x.E,x.e)<=.15)}}
  if(target.type==='build-find-circle-centre'){
    const candidates=labFindCentreCandidates(s);return {ready:candidates.length>0,correct:candidates.some(c=>c.centreError<=.15&&c.circumferenceError<=.15)};
  }
  if(locusChallenge(target.type)){
    const candidates=labLocusCandidates(s,target);
    return {ready:candidates.length>0,correct:candidates.some(c=>near(len(A,B),6)&&len(c.a,c.p)<=.15&&len(c.b,c.q)<=.15&&len(c.m,c.mid)<=.15&&c.circleError<=.15)};
  }
  if(centreChallenge(target.type)){
    const candidates=labCentreCandidates(s,target);
    return {ready:candidates.length>0,correct:candidates.some(c=>near(len(A,B),6)&&near(len(A,c.C),target.length)&&near(diff(labAngle(A,c.C),base),target.angle,2)&&c.centreError<=.15&&c.circleError<=.15)};
  }
  if(['build-tangent','build-external-tangents'].includes(target.type)||inscribedSides(target.type)){
    const candidates=labCircleChallengeCandidates(s,target),circle=labCircleChallengeError(s,target)<=.15;
    return {ready:candidates.length>0,correct:circle&&candidates.some(c=>c.points.every((p,i)=>labDist(p,c.targets[i])<=6))};
  }
  if(target.type==='build-golden-section'){const g=labAt(A,labSub(B,A),(Math.sqrt(5)-1)/2);return {ready:s.points.length>2,correct:s.points.slice(2).some(p=>labDist(p,g)<=6)}}
  if(target.type==='build-angle-bisector'){
    let ready=false,correct=false;for(let i=2;i<s.points.length;i++)for(let j=2;j<s.points.length;j++){if(i===j||!linked(0,i)||!linked(0,j))continue;ready=true;const c=s.points[i],d=s.points[j],a=diff(labAngle(A,c),base),b=diff(labAngle(A,d),base),h=diff(labAngle(A,c),labAngle(A,d));if(labDist(A,d)>6&&near(len(A,c),4)&&near(a,target.angle,2)&&near(b,target.angle/2,2)&&near(b+h,a,2)&&near(b,h,2))correct=true}return {ready,correct};
  }
  if(['build-hypotenuse','build-semicircle'].includes(target.type)){
    const radius=labDist(A,B)/2,mid=labAt(A,labSub(B,A),.5),circleOk=s.circles.some(c=>!isLabArc(c)&&s.points[c.i]&&labDist(s.points[c.i],mid)<=6&&near(c.r/LAB_UNIT,radius/LAB_UNIT)),pts=s.points.slice(2).filter((p,i)=>linked(0,i+2)&&linked(1,i+2));
    return {ready:pts.length>0,correct:pts.some(p=>labDist(p,A)>6&&labDist(p,B)>6&&near(len(p,mid),radius/LAB_UNIT)&&near(diff(labAngle(p,A),labAngle(p,B)),90,2)&&(target.type==='build-hypotenuse'?near(len(A,p),target.length):circleOk))};
  }
  if(target.type==='build-thirds'){const u=labSub(B,A),p=labAt(A,u,1/3),q=labAt(A,u,2/3),pts=s.points.slice(2);return {ready:pts.length>=2,correct:pts.some((a,i)=>labDist(a,p)<=6&&pts.some((b,j)=>i!==j&&labDist(b,q)<=6))}}
  if(target.type==='build-parallelogram'){let ready=false,correct=false;for(let c=2;c<s.points.length;c++)for(let d=2;d<s.points.length;d++){if(c===d||!linked(1,c)||!linked(c,d)||!linked(d,0))continue;ready=true;const C=s.points[c],E=s.points[d],expect=labAt(B,labSub(E,A),1);if(near(len(A,E),target.length)&&near(len(B,C),target.length)&&near(len(C,E),6)&&labDist(C,expect)<=6&&near(diff(labAngle(A,E),base),target.angle,2))correct=true}return {ready,correct}}
  if(target.type==='build-midpoint')return {ready:true,correct:s.points.slice(2).some(p=>labDist(p,midpoint)<=6)};
  if(target.type==='build-perpendicular'){const candidates=s.points.slice(2).filter((p,i)=>linked(0,i+2));return {ready:candidates.length>0,correct:candidates.some(p=>near(len(A,p),target.length)&&near(diff(labAngle(A,p),base),90,2))}}
  if(target.type==='build-bisector'){const candidates=s.segments.map(([i,j])=>[s.points[i],s.points[j]]);return {ready:candidates.length>0,correct:candidates.some(([p,q])=>{const v=labSub(q,p),u=labSub(midpoint,p),n=labDot(v,v);if(n<1)return false;const t=labDot(u,v)/n;return t>0&&t<1&&labDist(midpoint,labAt(p,v,t))<=6&&near(diff(labAngle(p,q),base),90,2)})}}
  if(target.type==='build-rhombus'){let ready=false,correct=false;for(let c=2;c<s.points.length;c++)for(let d=2;d<s.points.length;d++){if(c===d||!linked(1,c)||!linked(c,d)||!linked(d,0))continue;ready=true;const C=s.points[c],E=s.points[d],expect=labAt(B,labSub(E,A),1);if(near(len(A,E),6)&&near(len(B,C),6)&&near(len(C,E),6)&&labDist(C,expect)<=6&&near(diff(labAngle(A,E),base),target.angle,2))correct=true}return {ready,correct}}
  if(target.type==='build-asa'){const candidates=s.points.slice(2).filter((p,i)=>linked(0,i+2)&&linked(1,i+2));return {ready:candidates.length>0,correct:candidates.some(p=>near(diff(labAngle(A,p),base),target.angle,2)&&near(diff(labAngle(B,p),labAngle(B,A)),target.rightAngle,2))}}
  if(target.type==='build-rectangle'||target.type==='build-square'){
    let ready=false,correct=false;
    for(let c=2;c<s.points.length;c++)for(let d=2;d<s.points.length;d++){
     if(c===d||!linked(1,c)||!linked(c,d)||!linked(d,0))continue;ready=true;
     const C=s.points[c],E=s.points[d],h=target.length*LAB_UNIT,sign=Math.sign(C[1]-B[1]);
     if(sign&&labDist(C,[B[0],B[1]+sign*h])<=6&&labDist(E,[A[0],A[1]+sign*h])<=6&&near(len(C,E),6)&&near(len(B,C),target.length)&&near(len(A,E),target.length))correct=true;
    }
    return {ready,correct};
  }
  const candidates=s.points.slice(2).map((p,k)=>{const i=k+2,angle=labAngle(A,p);return {i,length:len(A,p),rightLength:len(B,p),angle:Math.min(angle,360-angle),joined:linked(0,i)&&linked(1,i)}});
  return {ready:candidates.some(c=>c.joined),correct:candidates.some(c=>c.joined&&near(c.length,target.length)&&(['build-sss','build-equilateral'].includes(target.type)?near(c.rightLength,target.rightLength):near(c.angle,target.angle,2)))};
 }
 // The older pupil practice check deliberately allows hand-drawn approximations.
 // Precision verification is separate, uses raw geometry, and never changes the drawing.
 function labPrecisionCheck(s,target){
   const [A,B]=s.points,checks=[],lt=LAB_LENGTH_TOLERANCE_CM,at=LAB_ANGLE_TOLERANCE_DEG;
   if(!A||(!B&&target.type!=='build-circle'))return {ready:false,correct:false,checks:[]};
   const len=(a,b)=>labDist(a,b)/LAB_UNIT,linked=(i,j)=>s.segments.some(e=>e.includes(i)&&e.includes(j)),distance=(label,error)=>metric(label,error,lt,'cm'),angular=(label,error)=>metric(label,error,at,'°');
   function metric(label,error,tolerance,unit){error=Math.abs(error);return {label,error,tolerance,unit,ok:Number.isFinite(error)&&error<=tolerance+1e-10}}
   const angle=(a,o,b)=>{const u=labSub(a,o),v=labSub(b,o);return labDist(a,o)>1e-8&&labDist(b,o)>1e-8?Math.atan2(Math.abs(labCross(u,v)),labDot(u,v))/D:Infinity};
   const angleBetween=(u,v)=>Math.hypot(...u)>1e-8&&Math.hypot(...v)>1e-8?Math.atan2(Math.abs(labCross(u,v)),labDot(u,v))/D:Infinity;
   const requirement=(label,ok)=>({label,ok:!!ok});
   const base=()=>distance('AB length',len(A,B)-6),mid=()=>labAt(A,labSub(B,A),.5);
   const add=items=>checks.push(items);
   if(target.type==='build-circle'){
     for(const c of s.circles)if(!isLabArc(c)&&s.points[c.i])add([distance('Centre at A',len(s.points[c.i],A)),distance('Radius',c.r/LAB_UNIT-target.length)]);
   }else if(diagonalChallenge(target.type)){
     for(const c of labDiagonalCandidates(s,target)){
       const m=labAt(c.C,labSub(c.E,c.C),.5);
       const items=[base(),requirement('All four sides form a simple quadrilateral',c.valid),requirement('Diagonal CD is drawn',c.diagonal),distance('CD length',len(c.C,c.E)-target.length),distance('Diagonal midpoint position',len(m,labAt(A,labSub(B,A),(target.type==='build-kite-diagonals'?target.offset:3)/6))),distance('Vertex positions',c.error)];
       if(target.type==='build-rectangle-diagonal'){
         items.push(distance('Specified side length',Math.min(Math.abs(len(A,c.C)-target.rightLength),Math.abs(len(A,c.E)-target.rightLength))));
         for(const [a,o,b] of [[c.E,A,c.C],[A,c.C,B],[c.C,B,c.E],[B,c.E,A]])items.push(angular('Rectangle right angle',angle(a,o,b)-90));
       }else if(target.type==='build-parallelogram-diagonals'){
         const a=angleBetween(labSub(B,A),labSub(c.E,c.C));items.push(angular('Acute angle between diagonals',Math.min(a,180-a)-target.angle));
       }else items.push(angular('Perpendicular diagonals',angleBetween(labSub(B,A),labSub(c.E,c.C))-90));
       add(items);
     }
   }else if(target.type==='build-copy-angle'){
     for(const c of labCopyAngleCandidates(s,target))add([base(),angular('Original angle unchanged',c.sourceError),angular('Copied angle equals original',c.angleError)]);
   }else if(commonTangentChallenge(target.type)){
     for(const c of labCommonTangentCandidates(s,target)){
       const items=[base(),distance('Both specified circles',c.circleError)];
       c.pairs.forEach(({p,q,t,u},i)=>items.push(distance('T'+(i+1)+' exact contact',len(p,t)),distance('U'+(i+1)+' exact contact',len(q,u)),distance('T'+(i+1)+' on circle A',len(A,p)-target.length),distance('U'+(i+1)+' on circle B',len(B,q)-target.rightLength),angular('Perpendicular at T'+(i+1),angle(A,p,q)-90),angular('Perpendicular at U'+(i+1),angle(B,q,p)-90)));
       add(items);
     }
   }else if(externalPointChallenge(target.type)){
     const perp=target.type==='build-perpendicular-from-point';
     for(const c of labExternalLineCandidates(s,target)){const items=[base(),angular(perp?'Perpendicular angle':'Parallel direction',c.angleError)];if(perp)items.push(distance('Foot F on AB',c.footError));add(items)}
   }else if(target.type==='build-circle-chord-radius'){
     for(const c of labChordCircleCandidates(s,target))add([base(),distance('CA matches radius',c.errors[0]),distance('CB matches radius',c.errors[1]),distance('Drawn circle radius',c.errors[2])]);
   }else if(['build-isosceles-trapezium','build-offset-trapezium'].includes(target.type)){
     for(const c of labTrapeziumCandidates(s,target)){
       const a=angleBetween(labSub(B,A),labSub(c.C,c.E)),items=[base(),requirement('Simple quadrilateral',c.valid),distance('Top base CD length',len(c.C,c.E)-target.rightLength),distance('Perpendicular height',c.height-target.length),angular('AB parallel to CD',Math.min(a,180-a)),distance('C at specified position',len(c.C,c.c)),distance('D at specified position',len(c.E,c.e))];
       if(target.type==='build-offset-trapezium')items.push(distance('AF offset',labDot(labSub(c.E,A),labSub(B,A))/labDist(B,A)/LAB_UNIT-target.offset));
       else items.push(distance('Equal non-parallel sides',len(A,c.E)-len(B,c.C)));
       add(items);
     }
   }else if(target.type==='build-find-circle-centre'){
     for(const c of labFindCentreCandidates(s))add([base(),distance('C on the given circumference',c.circumferenceError),distance('Centre O',c.centreError),distance('OA and OB equal',len(c.O,A)-len(c.O,B)),distance('OA and OC equal',len(c.O,A)-len(c.O,c.C))]);
   }else if(locusChallenge(target.type)){
     const eq=target.type==='build-equidistant-locus';
     for(const c of labLocusCandidates(s,target)){
       const items=[base(),distance('First intersection P',len(c.a,c.p)),distance('Second intersection Q',len(c.b,c.q)),distance('Specified circle geometry',c.circleError)];
       for(const [label,p] of [['P',c.a],['Q',c.b]]){items.push(distance(label+' equidistant from A and B',len(p,A)-len(p,B)));items.push(distance(label+' at specified distance',len(p,eq?c.m:A)-target.length))}
       if(eq)items.push(distance('Midpoint M',len(c.m,c.mid)));
       add(items);
     }
   }else if(centreChallenge(target.type)){
     const spec=centreChallenge(target.type);
     for(const c of labCentreCandidates(s,target)){
       const items=[base(),distance('AC length',len(A,c.C)-target.length),angular('Given angle BAC',angle(B,A,c.C)-target.angle),distance('Position of '+spec.kind,c.centreError)];
       if(spec.radius)items.push(distance('Circle centre and radius',c.circleError));
       add(items);
     }
   }else if(['build-tangent','build-external-tangents'].includes(target.type)||inscribedSides(target.type)){
     for(const c of labCircleChallengeCandidates(s,target)){
       const pts=c.points,items=[base(),distance('Specified circle centre and radius',labCircleChallengeError(s,target)),...pts.map((p,i)=>distance('Vertex '+(['build-tangent','build-external-tangents'].includes(target.type)?['T','U'][i]:String.fromCharCode(80+i)),len(p,c.targets[i])))];
       if(target.type==='build-tangent')items.push(distance('TU length',len(pts[0],pts[1])-target.tangentLength),angular('Radius perpendicular to tangent',angle(A,pts[0],pts[1])-90));
       else if(target.type==='build-external-tangents'){
         for(let i=0;i<2;i++)items.push(distance('Radius to contact '+(i+1),len(A,pts[i])-target.length),angular('Radius perpendicular to tangent '+(i+1),angle(A,pts[i],B)-90));
         items.push(distance('Equal tangent lengths',len(B,pts[0])-len(B,pts[1])));
       }else {const n=inscribedSides(target.type),side=2*target.length*Math.sin(Math.PI/n),interior=180-360/n;for(let i=0;i<n;i++){const label=String.fromCharCode(80+i);items.push(distance(label+' on circumference',len(A,pts[i])-target.length),angular('Interior angle at '+label,angle(pts[(i+n-1)%n],pts[i],pts[(i+1)%n])-interior),distance('Side '+label+String.fromCharCode(80+(i+1)%n),len(pts[i],pts[(i+1)%n])-side))}}
       add(items);
     }
   }else if(target.type==='build-golden-section'){
     const g=labAt(A,labSub(B,A),(Math.sqrt(5)-1)/2);for(const p of s.points.slice(2))add([base(),distance('Distance from the exact golden-section point',len(p,g))]);
   }else if(target.type==='build-angle-bisector'){
     for(let i=2;i<s.points.length;i++)for(let j=2;j<s.points.length;j++){if(i===j||!linked(0,i)||!linked(0,j))continue;const c=s.points[i],d=s.points[j],a=angle(B,A,c),b=angle(B,A,d),h=angle(d,A,c);
       add([base(),distance('AC length',len(A,c)-4),requirement('Distinct nonzero angle arms',labDist(A,d)>lt*LAB_UNIT&&labDist(c,d)>lt*LAB_UNIT),angular('Given angle BAC',a-target.angle),angular('Bisector is inside the angle',b+h-a),angular('Equal half angles',b-h)]);
     }
   }else if(['build-hypotenuse','build-semicircle'].includes(target.type)){
     const midpoint=mid(),radius=labDist(A,B)/2;
     for(let i=2;i<s.points.length;i++){if(!linked(0,i)||!linked(1,i))continue;const p=s.points[i],items=[base(),requirement('Distinct non-collinear triangle',labDist(A,p)>lt*LAB_UNIT&&labDist(B,p)>lt*LAB_UNIT&&Math.abs(labCross(labSub(B,A),labSub(p,A)))>1e-8),angular('Right angle at the third vertex',angle(A,p,B)-90)];
       if(target.type==='build-hypotenuse')items.push(distance('AC length',len(A,p)-target.length));
       else{items.push(distance('Point on circle with diameter AB',len(p,midpoint)-radius/LAB_UNIT));items.push(distance('Circle centre and radius',Math.min(...s.circles.filter(c=>!isLabArc(c)&&s.points[c.i]).map(c=>Math.max(len(s.points[c.i],midpoint),Math.abs(c.r-radius)/LAB_UNIT)))));}
       add(items);
     }
   }else if(target.type==='build-thirds'){
     const u=labSub(B,A),p=labAt(A,u,1/3),q=labAt(A,u,2/3);
     for(let i=2;i<s.points.length;i++)for(let j=2;j<s.points.length;j++)if(i!==j)add([base(),distance('First division point',len(s.points[i],p)),distance('Second division point',len(s.points[j],q))]);
   }else if(target.type==='build-midpoint'){
     for(const p of s.points.slice(2))add([base(),distance('Distance from the true midpoint',len(p,mid()))]);
   }else if(target.type==='build-bisector'){
     for(const [i,j] of s.segments){
       const p=s.points[i],q=s.points[j],v=labSub(q,p),n=labDot(v,v);if(n<1e-12)continue;
       const t=labDot(labSub(mid(),p),v)/n;
       add([base(),requirement('Segment extends on both sides of AB',t>0&&t<1),distance('Distance from the midpoint to the line',len(mid(),labAt(p,v,t))),angular('Perpendicular angle',angleBetween(v,labSub(B,A))-90)]);
     }
   }else if(['build-rectangle','build-square','build-rhombus','build-parallelogram'].includes(target.type)){
     for(let c=2;c<s.points.length;c++)for(let d=2;d<s.points.length;d++){
       if(c===d||!linked(1,c)||!linked(c,d)||!linked(d,0))continue;
       const C=s.points[c],E=s.points[d],pts=[A,B,C,E],h=target.type==='build-rhombus'?6:target.length;
       const items=[base(),distance('BC length',len(B,C)-h),distance('CD length',len(C,E)-6),distance('DA length',len(E,A)-h),requirement('Simple, non-degenerate quadrilateral',validRegion(pts,[0,1,2,3]))];
       if(['build-rhombus','build-parallelogram'].includes(target.type)){
         items.push(angular('Angle BAD',angle(B,A,E)-target.angle),angular('AB parallel to CD',Math.min(angleBetween(labSub(B,A),labSub(E,C)),angleBetween(labSub(A,B),labSub(E,C)))),angular('AD parallel to BC',Math.min(angleBetween(labSub(E,A),labSub(C,B)),angleBetween(labSub(A,E),labSub(C,B)))));
       }else for(let i=0;i<4;i++)items.push(angular('Right angle at '+['A','B','C','D'][i],angle(pts[(i+3)%4],pts[i],pts[(i+1)%4])-90));
       add(items);
     }
   }else {
     for(let i=2;i<s.points.length;i++){
       const C=s.points[i],perpendicular=target.type==='build-perpendicular';
       if(!linked(0,i)||(!perpendicular&&!linked(1,i)))continue;
       const items=[base()];
       if(!perpendicular)items.push(requirement('Non-degenerate triangle',Math.abs(labCross(labSub(B,A),labSub(C,A)))>1e-8));
       if(target.type==='build-asa')items.push(angular('Angle BAC',angle(B,A,C)-target.angle),angular('Angle ABC',angle(A,B,C)-target.rightAngle));
       else {
         items.push(distance('AC length',len(A,C)-target.length));
         if(['build-sss','build-equilateral'].includes(target.type))items.push(distance('BC length',len(B,C)-target.rightLength));
         else items.push(angular('Angle BAC',angle(B,A,C)-(perpendicular?90:target.angle)));
       }
       add(items);
     }
   }
   const score=items=>Math.max(...items.map(c=>c.tolerance?c.error/c.tolerance:c.ok?0:Infinity));
   checks.sort((a,b)=>Number(b.every(c=>c.ok))-Number(a.every(c=>c.ok))||score(a)-score(b));
   const best=checks[0]||[];
   return {ready:best.length>0,correct:best.length>0&&best.every(c=>c.ok),checks:best};
 }
 function labCheck(s,target){
   const practice=labPracticeCheck(s,target),precision=labPrecisionCheck(s,target);
   return {...practice,precise:precision.correct,precisionReady:precision.ready,precisionChecks:precision.checks};
 }
 // Readiness is about the presence of required objects, not whether the
 // construction is correct. Never show target coordinates or calculated answers.
 function labReadiness(s,target,result=labCheck(s,target)){
   const type=target.type,points=s.points||[],segments=s.segments||[],circles=s.circles||[],given=s.givenCount||2,linked=(i,j)=>segments.some(e=>e.includes(i)&&e.includes(j)),extra=points.length-given;
   if(result.ready&&result.precisionReady)return {ready:true,message:'Drawing ready to check.'};
   if(type==='build-midpoint')return {ready:false,message:'Mark the midpoint on AB using the Point tool.'};
   if(type==='build-circle')return {ready:false,message:'Draw a complete circle using the Compass tool.'};
   if(['shape-build','build-right','build-sss','build-equilateral','build-asa','build-hypotenuse','build-semicircle'].includes(type)){
     if(extra<=0)return {ready:false,message:'Mark the third vertex or draw the first new side.'};
     const candidates=points.map((_,i)=>i).slice(given),a=candidates.filter(i=>linked(0,i)),b=candidates.filter(i=>linked(1,i));
     if(a.length&&b.length&&!a.some(i=>b.includes(i)))return {ready:false,message:'The two new sides end at different points. Join both given vertices to the same third vertex.'};
     if(a.length&&!b.length)return {ready:false,message:'Join B to the same third vertex.'};
     if(b.length&&!a.length)return {ready:false,message:'Join A to the same third vertex.'};
     if(!a.length&&!b.length)return {ready:false,message:'Use the ruler to join the third vertex to A and B.'};
   }
   if(type==='build-perpendicular')return {ready:false,message:'Draw the required segment from A.'};
   if(type==='build-bisector')return {ready:false,message:'Draw the straight bisector, not just compass arcs.'};
   if(type==='build-thirds')return {ready:false,message:'Mark both division points on AB.'};
   if(type==='build-golden-section')return {ready:false,message:'Mark the division point on AB.'};
   if(['build-rectangle','build-square','build-rhombus','build-parallelogram','build-isosceles-trapezium','build-offset-trapezium'].includes(type)||diagonalChallenge(type))return {ready:false,message:'Complete all required sides with shared corner points'+(diagonalChallenge(type)?' and draw the specified diagonal.':'.')};
   if(type==='build-angle-bisector')return {ready:false,message:'Draw the given angle arm and the bisecting segment.'};
   if(type==='build-circle-chord-radius')return {ready:false,message:'Mark a centre and draw the required complete circle.'};
   if(type==='build-copy-angle')return {ready:false,message:'Draw the new angle arm at B.'};
   if(type==='build-find-circle-centre')return {ready:false,message:'Mark the centre and complete the required chord construction.'};
   if(locusChallenge(type))return {ready:false,message:'Mark both required intersection points and complete the circle construction.'};
   if(centreChallenge(type))return {ready:false,message:'Complete the triangle and mark the required centre.'};
   if(inscribedSides(type))return {ready:false,message:'Draw the required circle and close the polygon with shared vertices.'};
   if(type==='build-tangent'||type==='build-external-tangents'||commonTangentChallenge(type))return {ready:false,message:'Complete the circle and required tangent segments.'};
   if(externalPointChallenge(type))return {ready:false,message:'Draw the required straight segment or ray through P.'};
   return {ready:false,message:'Complete the points and objects requested in the question.'};
 }
 // Diagnostic feedback uses only failed requirement categories. Do not
 // reveal expected positions, measured errors, or calculated target values.
 function labCheckFeedback(s,target,result=labCheck(s,target)){
   const ready=labReadiness(s,target,result);
   if(!ready.ready)return ready.message;
   if(result.correct&&result.precise)return 'Correct — verified to 0.01 cm / 0.01° where applicable.';
   if(result.correct)return 'Correct within practice tolerance. Not yet verified to 0.01 cm / 0.01°.';
   const failed=result.precisionChecks.filter(c=>!c.ok),topics=new Set();
   for(const c of failed){
     if(c.unit==='°')topics.add('angles and directions');
     else if(c.unit==='cm'&&/centre|center|midpoint|position|intersection|contact|vertex|point on|division point|foot|circumference|golden-section|distance from/i.test(c.label))topics.add('point positions and geometric relationships');
     else if(c.unit==='cm')topics.add('lengths and distances');
     else topics.add('connections and geometric relationships');
   }
   return 'Not quite — '+(topics.size?'recheck '+[...topics].join('; ')+'.':'recheck the required measurements and relationships.');
 }
 function labSolution(d){
  const st=labEmpty(false,d),A=st.points[0],B=st.points[1];
  if(diagonalChallenge(d.type)){const p=diagonalVertices(A,B,d);st.points.push(...p);st.segments.push([0,2],[2,1],[1,3],[3,0],[2,3]);return st}
  if(d.type==='build-copy-angle'){const p=exactPolar(...B,80,180-d.angle);st.points.push(p);st.segments.push([1,3]);return st}
  if(commonTangentChallenge(d.type)){
    const R=d.length*LAB_UNIT,r=d.rightLength*LAB_UNIT;st.circles.push({i:0,r:R,construction:false},{i:1,r,construction:false});
    for(const pair of commonTangentPairs(A,B,R,r,d.type==='build-common-internal-tangents')){const i=st.points.length;st.points.push(...pair);st.segments.push([i,i+1])}return st;
  }
  if(externalPointChallenge(d.type)){const p=st.points[2],q=d.type==='build-perpendicular-from-point'?[p[0],A[1]]:[p[0]+80,p[1]];st.points.push(q);st.segments.push([2,3]);return st}
  if(d.type==='build-circle-chord-radius'){const r=d.length*LAB_UNIT,m=labAt(A,labSub(B,A),.5),h=Math.sqrt(r*r-labDist(A,m)**2);st.points.push([m[0],m[1]-h]);st.circles.push({i:2,r,construction:false});return st}
  if(d.type==='build-offset-trapezium'){const x=A[0]+d.offset*LAB_UNIT,y=A[1]-d.length*LAB_UNIT;st.points.push([x+d.rightLength*LAB_UNIT,y],[x,y]);st.segments.push([1,2],[2,3],[3,0]);return st}
  if(d.type==='build-isosceles-trapezium'){const x=(A[0]+B[0])/2,y=A[1]-d.length*LAB_UNIT,w=d.rightLength*LAB_UNIT/2;st.points.push([x+w,y],[x-w,y]);st.segments.push([1,2],[2,3],[3,0]);return st}
  if(d.type==='build-find-circle-centre'){const {o,r}=st.givenCircle,side=Math.sign(o[1]-A[1])||-1;st.points.push([o[0],o[1]+side*r],o.slice());st.segments.push([1,2]);return st}
  if(locusChallenge(d.type)){
    const mid=labAt(A,labSub(B,A),.5),r=d.length*LAB_UNIT,eq=d.type==='build-equidistant-locus',h=eq?r:Math.sqrt(r*r-120*120),p=[mid[0],mid[1]-h],q=[mid[0],mid[1]+h];
    if(eq){st.points.push(mid,p,q);st.circles.push({i:2,r,construction:false})}
    else{st.points.push(p,q);st.circles.push({i:0,r,construction:false},{i:1,r,construction:false})}
    return st;
  }
  if(d.type==='build-midpoint'){st.points.push(labAt(A,labSub(B,A),.5));return st}
  if(d.type==='build-circle'){st.circles.push({i:0,r:40*d.length,construction:false});return st}
  if(d.type==='build-perpendicular'){st.points.push(exactPolar(...A,40*d.length,90));st.segments.push([0,2]);return st}
  if(d.type==='build-bisector'){const m=labAt(A,labSub(B,A),.5);st.points.push([m[0],m[1]-155],[m[0],m[1]+65],m);st.segments.push([2,3]);return st}
  if(centreChallenge(d.type)){
    const spec=centreChallenge(d.type),C=exactPolar(...A,d.length*LAB_UNIT,d.angle),model=triangleCentres([A,B,C]);
    st.points.push(C,model[spec.kind]);st.segments.push([0,2],[1,2]);
    if(spec.radius)st.circles.push({i:3,r:model[spec.radius],construction:false});return st;
  }
  if(d.type==='build-external-tangents'){
    const r=d.length*LAB_UNIT;st.circles.push({i:0,r,construction:false});st.points.push(...tangentContacts(A,B,r));st.segments.push([1,2],[1,3]);return st;
  }
  if(d.type==='build-tangent'||inscribedSides(d.type)){
    const r=d.length*LAB_UNIT,p=[A[0]+r,A[1]];st.circles.push({i:0,r,construction:false});
    if(d.type==='build-tangent'){st.points.push(p,[p[0],p[1]-d.tangentLength*LAB_UNIT]);st.segments.push([2,3])}
    else {const n=inscribedSides(d.type);st.points.push(...inscribedVertices(A,B,r,n));for(let i=0;i<n;i++)st.segments.push([2+i,2+(i+1)%n])}
    return st;
  }
  if(d.type==='build-golden-section'){st.points.push(labAt(A,labSub(B,A),(Math.sqrt(5)-1)/2));return st}
  if(d.type==='build-angle-bisector'){const C=exactPolar(...A,160,d.angle),E=exactPolar(...A,320*Math.cos(d.angle*D/2),d.angle/2);st.points.push(C,E);st.segments.push([0,2],[0,3]);return st}
  if(['build-hypotenuse','build-semicircle'].includes(d.type)){
    const m=labAt(A,labSub(B,A),.5),r=labDist(A,B)/2,C=d.type==='build-hypotenuse'?exactPolar(...A,d.length*LAB_UNIT,d.angle):[m[0],m[1]-r];
    st.points.push(C,m);st.segments.push([0,2],[1,2]);st.circles.push({i:3,r,construction:d.type==='build-hypotenuse'});return st
  }
  if(d.type==='build-thirds'){st.points.push(labAt(A,labSub(B,A),1/3),labAt(A,labSub(B,A),2/3));return st}
  if(d.type==='build-rhombus'||d.type==='build-parallelogram'){const E=exactPolar(...A,d.type==='build-rhombus'?240:40*d.length,d.angle),C=labAt(B,labSub(E,A),1);st.points.push(C,E);st.segments.push([1,2],[2,3],[3,0]);return st}
  if(d.type==='build-rectangle'||d.type==='build-square'){st.points.push([B[0],B[1]-40*d.length],[A[0],A[1]-40*d.length]);st.segments.push([1,2],[2,3],[3,0]);return st}
  st.points.push(exactPolar(...A,40*d.length,d.angle));st.segments.push([0,2],[1,2]);
  if(d.type==='build-sss'||d.type==='build-equilateral')st.circles.push({i:0,r:40*d.length},{i:1,r:40*d.rightLength});
  return st;
 }


 // Teaching classifications use actual geometry, not the preset name or rounded labels.
 function triangleProperties(pts){
   if(!Array.isArray(pts)||pts.length!==3)return null;
   const lengths=pts.map((p,i)=>labDist(p,pts[(i+1)%3])),scale=Math.max(...lengths),area=Math.abs(labCross(labSub(pts[1],pts[0]),labSub(pts[2],pts[0])))/2;
   if(!Number.isFinite(area)||scale<=1e-8||area<=1e-10*scale*scale)return null;
   const angles=pts.map((p,i)=>{const a=labSub(pts[(i+1)%3],p),b=labSub(pts[(i+2)%3],p);return Math.atan2(Math.abs(labCross(a,b)),labDot(a,b))/D}),equal=(a,b)=>Math.abs(a-b)<=scale*1e-9,pairs=lengths.filter((a,i)=>lengths.slice(i+1).some(b=>equal(a,b))).length;
   const sides=pairs===2?'Equilateral':pairs===1?'Isosceles':'Scalene',max=Math.max(...angles),kind=Math.abs(max-90)<=1e-8?'Right-angled':max>90?'Obtuse':'Acute',midpoints=pts.map((_,i)=>labAt(pts[(i+1)%3],labSub(pts[(i+2)%3],pts[(i+1)%3]),.5)),centroid=[0,1].map(k=>pts.reduce((sum,p)=>sum+p[k],0)/3);
   return {sides,kind,angles,lengths,midpoints,centroid,alsoIsosceles:sides==='Equilateral'};
 }
 const TRIANGLE_FAMILY_SIDES=['Equilateral','Isosceles','Scalene'],TRIANGLE_FAMILY_ANGLES=['Acute','Right-angled','Obtuse'];
 // Exclusive rows describe exact side classification; inclusive membership
 // is stated separately, since every equilateral triangle is isosceles.
 const TRIANGLE_FAMILY_EXAMPLES={
   'Equilateral|Acute':[60,60],
   'Isosceles|Acute':[50,50],'Isosceles|Right-angled':[45,45],'Isosceles|Obtuse':[30,30],
   'Scalene|Acute':[50,60],'Scalene|Right-angled':[30,60],'Scalene|Obtuse':[25,40]
 };
 function triangleFamilyExample(sides,kind){
   const a=TRIANGLE_FAMILY_EXAMPLES[sides+'|'+kind];return a?trianglePoints(a[0],a[1],0,0,300):null;
 }
 function triangleFamilyModel(points){
   const p=triangleProperties(points);if(!p)return null;
   const cells=TRIANGLE_FAMILY_SIDES.flatMap(sides=>TRIANGLE_FAMILY_ANGLES.map(kind=>({sides,kind,possible:!!TRIANGLE_FAMILY_EXAMPLES[sides+'|'+kind],selected:p.sides===sides&&p.kind===kind})));
   return {...p,points,cells,members:['Triangle',p.sides,...(p.alsoIsosceles?['Isosceles']:[]),p.kind],explanation:p.alsoIsosceles?'Three equal sides imply three 60° angles. An equilateral triangle is always acute and is also isosceles under the inclusive definition.':p.sides==='Isosceles'?'Exactly two equal sides have equal opposite angles. An isosceles triangle may be acute, right-angled or obtuse.':'Three unequal sides have three unequal opposite angles. A scalene triangle may be acute, right-angled or obtuse.'};
 }
 function triangleCentres(pts){
   const p=triangleProperties(pts);if(!p)return null;
   const [a,b,c]=pts,u=labSub(b,a),v=labSub(c,a),den=2*labCross(u,v),uu=labDot(u,u),vv=labDot(v,v);
   const O=[a[0]+(uu*v[1]-vv*u[1])/den,a[1]+(u[0]*vv-v[0]*uu)/den],H=[0,1].map(k=>a[k]+b[k]+c[k]-2*O[k]);
   const opposite=pts.map((_,i)=>labDist(pts[(i+1)%3],pts[(i+2)%3])),perimeter=opposite.reduce((s,x)=>s+x,0),I=[0,1].map(k=>pts.reduce((s,q,i)=>s+q[k]*opposite[i],0)/perimeter);
   const foot=(q,i)=>{const a=pts[(i+1)%3],v=labSub(pts[(i+2)%3],a);return labAt(a,v,labDot(labSub(q,a),v)/labDot(v,v))};
   return {centroid:p.centroid,circumcentre:O,incentre:I,orthocentre:H,circumradius:labDist(O,a),inradius:labDist(I,foot(I,0)),midpoints:p.midpoints,altitudeFeet:pts.map(foot),contacts:pts.map((_,i)=>foot(I,i)),bisectorFeet:pts.map((q,i)=>{const a=pts[(i+1)%3],b=pts[(i+2)%3],l=labDist(q,a),r=labDist(q,b);return labAt(a,labSub(b,a),l/(l+r))})};
 }
 function eulerLineModel(pts){
   const p=triangleCentres(pts);if(!p)return null;
   const O=p.circumcentre,G=p.centroid,H=p.orthocentre,scale=Math.max(...pts.map((q,i)=>labDist(q,pts[(i+1)%3]))),coincident=Math.max(labDist(O,G),labDist(G,H))<=1e-9*scale;
   return {O,G,H,coincident,OG:labDist(O,G),GH:labDist(G,H),OH:labDist(O,H)};
 }
 const TRIANGLE_CENTRE_NAMES={centroid:'Centroid',circumcentre:'Circumcentre',incentre:'Incentre',orthocentre:'Orthocentre',euler:'Euler line'};
 const TRIANGLE_CENTRE_RULES={centroid:'Medians meet at G; each is divided 2 : 1.',circumcentre:'Perpendicular bisectors meet at O; OA = OB = OC.',incentre:'Angle bisectors meet at I; equal distances to all sides.',orthocentre:'Altitude lines meet at H; each is perpendicular to its side.',euler:'O, G and H are collinear; OG : GH = 1 : 2.'};
 // A comparison uses real lengths and a shared display scale. Classification
 // checks all vertex correspondences, so relabelling or reflection cannot change it.
 function triangleComparison(settings={}){
   const factor=[.5,1,1.5,2].includes(Number(settings.factor))?Number(settings.factor):1,angle=(Number.isFinite(Number(settings.rotation))?Number(settings.rotation):0)*D,mirror=settings.mirror===true?-1:1;
   const a=[[0,0],[4,0],[0,-3]],b=settings.distort===true?[[0,0],[12,0],[0,-5]]:a;
   return [a,b.map(([x,y])=>[factor*(mirror*x*Math.cos(angle)-y*Math.sin(angle)),factor*(mirror*x*Math.sin(angle)+y*Math.cos(angle))])];
 }
 function triangleComparisonResult(a,b){
   if(!triangleProperties(a)||!triangleProperties(b))return null;
   const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],near=(x,y)=>Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(x),Math.abs(y));
   for(const order of permutations){const ratios=a.map((p,i)=>labDist(b[order[i]],b[order[(i+1)%3]])/labDist(p,a[(i+1)%3]));if(ratios.every(r=>near(r,ratios[0])))return {label:near(ratios[0],1)?'Congruent':'Similar, not congruent',factor:ratios[0],order}}
   return {label:'Neither',factor:null,order:null};
 }
 const TRIANGLE_CRITERIA={
   SSS:{label:'SSS — three sides',explanation:'Three side lengths fix the triangle, apart from rotation or reflection.'},
   SAS:{label:'SAS — two sides and included angle',explanation:'The angle between the two given sides fixes their opening.'},
   ASA:{label:'ASA — two angles and included side',explanation:'The angles fix the shape; the given side fixes the size.'},
   RHS:{label:'RHS — right angle, hypotenuse and side',explanation:'In a right triangle the hypotenuse and one leg fix the remaining leg.'},
   SSA:{label:'SSA — two sides and a non-included angle',explanation:'The non-included angle and two side lengths can allow two different third vertices. These triangles are not congruent.'},
   AAA:{label:'AAA — three angles',explanation:'Three angles fix the shape but not its size. Enlargements have the same angles.'}
 };
 function triangleCriterion(kind,size=1){
   kind=Object.hasOwn(TRIANGLE_CRITERIA,kind)?kind:'SSS';const k=[1,2,3].includes(Number(size))?Number(size):1;
   let a,b,edges=[],angles=[];
   if(kind==='SSS'){const x=(6*6+5*5-7*7)/12;a=[[0,0],[6,0],[x,-Math.sqrt(25-x*x)]];edges=[0,1,2]}
   else if(kind==='SAS'){a=[[0,0],[6,0],exactPolar(0,0,4,60)];edges=[0,2];angles=[0]}
   else if(kind==='ASA'){a=trianglePoints(50,60,0,0,6);edges=[0];angles=[0,1]}
   else if(kind==='RHS'){a=[[0,0],[4,0],[0,-3]];edges=[0,1];angles=[0]}
   else if(kind==='AAA'){a=trianglePoints(45,60,0,0,5);b=a.map(p=>p.map(v=>v*1.5));angles=[0,1,2]}
   else {const t=8*Math.cos(30*D),h=Math.sqrt(25-64*Math.sin(30*D)**2);a=[[0,0],[8,0],exactPolar(0,0,t+h,30)];b=[[0,0],[8,0],exactPolar(0,0,t-h,30)];edges=[0,1];angles=[0]}
   // Reflect the second valid solution in its baseline if the criterion is sufficient.
   const unique=!b;if(unique)b=a.map(([x,y])=>[x,-y]);
   return {kind,unique,edges,angles,triangles:[a,b].map(pts=>pts.map(p=>p.map(v=>v*k)))};
 }
 // Sort only for the mathematical test; the three original givens remain in their stated order.
 function triangleInequality(lengths){
   if(!Array.isArray(lengths)||lengths.length!==3||lengths.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<=0))return null;
   const sorted=lengths.slice().sort((a,b)=>a-b),[a,b,c]=sorted,delta=a+b-c,eps=Number.EPSILON*Math.max(a,b,c)*8;
   const kind=delta>eps?'valid':delta< -eps?'impossible':'flat';
   // Use the factored form of Heron's formula to retain precision near the boundary.
   const x=(c*c+a*a-b*b)/(2*c),h=kind==='valid'?Math.sqrt((c+a+b)*(a+b-c)*(c+a-b)*(c+b-a))/(2*c):0;
   return {sorted,delta,kind,points:kind==='valid'?[[0,0],[c,0],[x,-h]]:kind==='flat'?[[0,0],[c,0],[a,0]]:null};
 }
 function inequalitySettings(d){const a=d.inequalityLengths;return Array.isArray(a)&&a.length===3&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=15)?a.slice():[3,4,5]}
 // Classification uses actual geometry, not the chosen example's name.
 // A simple concave quadrilateral is valid; crossed and degenerate outlines are not.
 function quadrilateralProperties(pts){
   if(!Array.isArray(pts)||pts.length!==4||!pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
   const edges=pts.map((p,i)=>labSub(pts[(i+1)%4],p)),lengths=edges.map(v=>Math.hypot(...v)),scale=Math.max(...lengths),eps=1e-9*scale;
   if(scale<1e-8||lengths.some(l=>l<=eps)||!validRegion(pts,[0,1,2,3]))return null;
   const turns=edges.map((v,i)=>labCross(v,edges[(i+1)%4])),sign=turns.reduce((s,v)=>s+v,0)>0?1:-1;
   if(turns.some(v=>Math.abs(v)<=scale*eps))return null;
   const convex=turns.every(v=>v*sign>0),equal=(a,b)=>Math.abs(a-b)<=eps,parallel=(i,j)=>Math.abs(labCross(edges[i],edges[j]))<=1e-9*lengths[i]*lengths[j],parallelPairs=[0,1].filter(i=>parallel(i,i+2)),angles=pts.map((p,i)=>{const a=labSub(pts[(i+3)%4],p),b=edges[i],angle=Math.atan2(Math.abs(labCross(a,b)),labDot(a,b))/D;return turns[(i+3)%4]*sign<0?360-angle:angle});
   const right=angles.filter(a=>Math.abs(a-90)<1e-7).length,allEqual=lengths.every(l=>equal(l,lengths[0])),kite=(equal(lengths[0],lengths[1])&&equal(lengths[2],lengths[3]))||(equal(lengths[0],lengths[3])&&equal(lengths[1],lengths[2])),para=parallelPairs.length===2;
   const families=['Quadrilateral'];if(convex&&parallelPairs.length>=1)families.push('Trapezium');if(para)families.push('Parallelogram');if(para&&right===4)families.push('Rectangle');if(kite&&convex)families.push('Kite');if(para&&allEqual)families.push('Rhombus');if(para&&right===4&&allEqual)families.push('Square');
   const kind=families.includes('Square')?'Square':families.includes('Rectangle')?'Rectangle':families.includes('Rhombus')?'Rhombus':para?'Parallelogram':families.includes('Kite')?'Kite':parallelPairs.length===1&&convex?'Trapezium':convex?'Other quadrilateral':'Concave quadrilateral';
   const u=labSub(pts[2],pts[0]),v=labSub(pts[3],pts[1]),den=labCross(u,v),w=labSub(pts[1],pts[0]),t=Math.abs(den)>scale*eps?labCross(w,v)/den:null,k=t===null?null:labCross(w,u)/den,intersection=t!==null&&t>=0&&t<=1&&k>=0&&k<=1?labAt(pts[0],u,t):null;
   const diagonalEqual=equal(Math.hypot(...u),Math.hypot(...v)),diagonalPerpendicular=!!intersection&&Math.abs(labDot(u,v))<=1e-9*Math.hypot(...u)*Math.hypot(...v),diagonalBisect=!!intersection&&Math.abs(t-.5)<1e-9&&Math.abs(k-.5)<1e-9;
   return {kind,families,convex,lengths,angles,parallelPairs,right,diagonalEqual,diagonalPerpendicular,diagonalBisect,intersection};
 }
 const QUAD_REASONING=[
  {id:'square-rectangle',prompt:'A square is a rectangle.',answer:'Always',note:'A rectangle has four right angles. Every square has four right angles, regardless of its equal sides.',examples:['Square']},
  {id:'rectangle-rhombus',prompt:'A rectangle is a rhombus.',answer:'Sometimes',note:'A square is both. A rectangle with unequal adjacent sides is not a rhombus.',examples:['Square','Rectangle']},
  {id:'rhombus-equal-diagonals',prompt:'A rhombus has equal diagonals.',answer:'Sometimes',note:'A square has equal diagonals. A non-square rhombus has unequal diagonals.',examples:['Square','Rhombus']},
  {id:'parallelogram-bisect',prompt:'The diagonals of a parallelogram bisect each other.',answer:'Always',note:'Opposite sides are parallel. Opposite triangles formed by the diagonals are congruent, so each diagonal is divided into two equal lengths.',examples:['Parallelogram','Rectangle']},
  {id:'rectangle-perp',prompt:'The diagonals of a rectangle are perpendicular.',answer:'Sometimes',note:'The diagonals of a square meet at right angles. In a non-square rectangle they do not.',examples:['Square','Rectangle']},
  {id:'one-pair-square',prompt:'A quadrilateral with exactly one pair of parallel sides is a square.',answer:'Never',note:'Every square has two pairs of parallel sides. Exactly one pair excludes a square.',examples:['Trapezium']},
  {id:'equal-diagonals-rectangle',prompt:'A convex quadrilateral with equal diagonals is a rectangle.',answer:'Sometimes',note:'Rectangles have equal diagonals, but so does an isosceles trapezium that has no right angles.',examples:['Rectangle','Trapezium']},
  {id:'three-right',prompt:'A quadrilateral has exactly three right angles.',answer:'Never',note:'The interior angles sum to 360°. Three right angles total 270°, so the fourth must also be 90°.',examples:['Rectangle']},
  {id:'kite-parallel',prompt:'A convex kite has two pairs of parallel sides.',answer:'Sometimes',note:'A rhombus is a kite under the inclusive definition and has two parallel pairs. Other kites need not have parallel sides.',examples:['Rhombus','Kite']},
  {id:'concave-square',prompt:'A concave quadrilateral is a square.',answer:'Never',note:'A concave quadrilateral has an interior angle greater than 180°. A square has four 90° angles.',examples:['Concave quadrilateral']}
 ];
 // Examples are witnesses, never a substitute for the general argument.
 const GEOMETRY_REASONING=[
   {id:'isosceles-right',prompt:'An isosceles triangle is right-angled.',answer:'Sometimes',note:'A 45°, 45°, 90° triangle is isosceles and right-angled; a 50°, 50°, 80° triangle is isosceles but acute.',examples:[['triangle','Isosceles','Right-angled'],['triangle','Isosceles','Acute']]},
   {id:'two-obtuse',prompt:'A triangle has two obtuse angles.',answer:'Never',note:'Two angles greater than 90° would already sum to more than 180°. Every triangle has interior angle sum 180°.',examples:[['triangle','Scalene','Obtuse'],['triangle','Scalene','Acute']]},
   {id:'equilateral-rotation',prompt:'An equilateral triangle has rotational symmetry of order 3.',answer:'Always',note:'Its three equal sides and three equal angles give identical positions after turns of 120°, 240° and 360°. These are the only matching turns in a full revolution.',examples:[['triangle','Equilateral','Acute']]},
   {id:'equal-side-regular',prompt:'A polygon with all sides equal is regular.',answer:'Sometimes',note:'A regular polygon must have equal sides AND equal angles. A square meets both conditions. A non-square rhombus has equal sides but unequal angles.',examples:[['quad','Square'],['quad','Rhombus']]},
   {id:'concave-reflex',prompt:'A simple concave polygon has at least one reflex interior angle.',answer:'Always',note:'A simple polygon is concave precisely when it has an inward turn, corresponding to an interior angle greater than 180°.',examples:[['quad','Concave quadrilateral']]},
   {id:'perimeter-area',prompt:'Two rectangles with the same perimeter have the same area.',answer:'Sometimes',note:'A 6 × 4 and a 4 × 6 rectangle have equal areas and perimeters. A 6 × 4 and a 3 × 7 rectangle both have perimeter 20 cm, but areas 24 and 21 cm².',examples:[['pair','perimeter',4],['pair','perimeter',3]]},
   {id:'area-perimeter',prompt:'Two rectangles with the same area have the same perimeter.',answer:'Sometimes',note:'A 6 × 4 and a 4 × 6 rectangle have equal areas and perimeters. A 6 × 4 and a 3 × 8 rectangle both have area 24 cm², but perimeters 20 and 22 cm.',examples:[['pair','area',4],['pair','area',3]]},
   {id:'equilateral-isosceles',prompt:'An equilateral triangle has at least two equal sides.',answer:'Always',note:'Every equilateral triangle has three equal sides, so it necessarily has at least two. Under the inclusive definition it is also isosceles.',examples:[['triangle','Equilateral','Acute']]},
   {id:'right-scalene',prompt:'A right-angled triangle has three unequal sides.',answer:'Sometimes',note:'A 30°, 60°, 90° triangle has three unequal sides. A 45°, 45°, 90° triangle has two equal sides, so is not scalene.',examples:[['triangle','Scalene','Right-angled'],['triangle','Isosceles','Right-angled']]},
   {id:'equilateral-obtuse',prompt:'An equilateral triangle has an obtuse angle.',answer:'Never',note:'Three equal sides imply three equal angles. Each angle is 180° ÷ 3 = 60°, so none can be obtuse.',examples:[['triangle','Equilateral','Acute']]},
   {id:'triangle-three-right',prompt:'A triangle has three right angles.',answer:'Never',note:'Three right angles total 270°, but the interior angle sum of a triangle is 180°.',examples:[['triangle','Scalene','Right-angled'],['triangle','Equilateral','Acute']]}
 ];
 function geometryReasoning(id){
   const row=[...GEOMETRY_REASONING,...QUAD_REASONING].find(r=>r.id===id)||GEOMETRY_REASONING[0],near=(a,b)=>Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b)),fmt=v=>Number(v.toFixed(2));
   const examples=row.examples.map(spec=>{
     const s=typeof spec==='string'?['quad',spec.trim()]:spec;
     if(s[0]==='pair'){
       const m=areaComparison(s[1],s[2]),[a,b]=m.shapes,truth=s[1]==='area'?near(a.perimeter,b.perimeter):near(a.area,b.area);
       return {name:'Compare rectangles',points:m.shapes.map(v=>v.points),truth,evidence:'Areas: '+fmt(a.area)+' and '+fmt(b.area)+' cm²; perimeters: '+fmt(a.perimeter)+' and '+fmt(b.perimeter)+' cm.'};
     }
     const pts=s[0]==='triangle'?triangleFamilyExample(s[1],s[2]):quadReasoningPoints(s[1]),p=polygonProperties(pts),t=pts.length===3?triangleProperties(pts):null,q=pts.length===4?quadrilateralProperties(pts):null;
     let truth=false,evidence='';
     switch(row.id){
       case 'isosceles-right':truth=t.kind==='Right-angled';break;
       case 'equilateral-isosceles':truth=t.alsoIsosceles;break;
       case 'right-scalene':truth=t.sides==='Scalene';break;
       case 'equilateral-obtuse':truth=t.kind==='Obtuse';break;
       case 'two-obtuse':truth=t.angles.filter(a=>a>90+1e-8).length===2;break;
       case 'triangle-three-right':truth=t.angles.filter(a=>near(a,90)).length===3;break;
       case 'equilateral-rotation':truth=shapeSymmetry(pts).rotation===3;evidence='Rotational order: '+shapeSymmetry(pts).rotation+'. ';break;
       case 'equal-side-regular':truth=p.regular;evidence='All sides equal; '+(truth?'all angles equal. ':'angles not all equal. ');break;
       case 'concave-reflex':truth=p.angles.some(a=>a>180+1e-8);break;
       case 'square-rectangle':case 'equal-diagonals-rectangle':truth=q.families.includes('Rectangle');break;
       case 'rectangle-rhombus':truth=q.families.includes('Rhombus');break;
       case 'rhombus-equal-diagonals':truth=q.diagonalEqual;evidence='Diagonals '+(truth?'equal. ':'unequal. ');break;
       case 'parallelogram-bisect':truth=q.diagonalBisect;evidence='Diagonals '+(truth?'bisect each other. ':'do not bisect each other. ');break;
       case 'rectangle-perp':truth=q.diagonalPerpendicular;evidence='Diagonals '+(truth?'perpendicular. ':'not perpendicular. ');break;
       case 'one-pair-square':case 'concave-square':truth=q.families.includes('Square');break;
       case 'three-right':truth=q.right===3;break;
       case 'kite-parallel':truth=q.parallelPairs.length===2;break;
     }
     evidence+='Angles: '+p.angles.map(a=>fmt(a)+'°').join(', ')+(q?'; parallel pairs: '+q.parallelPairs.length: '')+'.';
     return {name:t?t.sides+' · '+t.kind:s[1],points:[pts],truth,evidence,diagonals:!!q&&/diagonal|bisect|perp/.test(row.id)};
   });
   return {...row,examples};
 }
 // Check actual drawn witnesses, not the reference illustration or point names.
 // The choice and the mathematical drawing are independent of the written proof.
 function reasoningDrawingTask(task){return ['quad-reasoning','geometry-reasoning'].includes(task?.type)}
 function reasoningDrawingCheck(st,task){
   const id=task?.quadStatement||task?.reasoningId,row=[...QUAD_REASONING,...GEOMETRY_REASONING].find(r=>r.id===id);
   if(!row)return {supported:false,complete:false,message:'No drawing assessment is defined.'};
   if(['three-right','two-obtuse','triangle-three-right','equilateral-obtuse'].includes(id))return {supported:true,manual:true,complete:false,message:'Use your drawing to support your explanation. This statement requires a general angle-sum argument, not a drawing that proves impossibility.'};
   if(!st?.points?.length)return {supported:true,complete:false,message:'Draw and close at least one relevant polygon using straight segments.'};
   const pts=st.points,adj=pts.map(()=>new Set()),polys=[],seen=new Set(),maxSides=['equal-side-regular','concave-reflex'].includes(id)?12:4;
   for(const e of st.segments||[]){const [a,b]=e;if(a!==b&&pts[a]&&pts[b]&&labVisible(st,'segments',e)&&!labConstruction(st,'segments',e)){adj[a].add(b);adj[b].add(a)}}
   // Enumerate bounded simple cycles, including an outer polygon with its
   // diagonals drawn. Stop safely in exceptionally dense diagrams.
   let budget=25000;
   function walk(start,path){
     if(--budget<0)return;
     const end=path.at(-1);
     if(path.length>=3&&adj[end].has(start)&&path[1]<end){
       const p=path.map(i=>pts[i]),key=path.join(',');
       if(!seen.has(key)&&validRegion(pts,path)){const m=polygonProperties(p);if(m){seen.add(key);polys.push({ids:path.slice(),p,m})}}
     }
     if(path.length>=maxSides)return;
     for(const j of adj[end])if(j>start&&!path.includes(j)&&budget>0)walk(start,[...path,j]);
   }
   for(let i=0;i<pts.length&&budget>0;i++)walk(i,[i]);
   const lengthTol=LAB_LENGTH_TOLERANCE_CM*LAB_UNIT,angleTol=LAB_ANGLE_TOLERANCE_DEG,eq=(a,b)=>Math.abs(a-b)<=lengthTol+1e-9,ae=(a,b)=>Math.abs(a-b)<=angleTol+1e-9,opening=(u,v)=>Math.atan2(Math.abs(labCross(u,v)),labDot(u,v))/D;
   function properties(o){
     const {p,m}=o,l=m.lengths,ang=m.angles,n=p.length,edges=p.map((a,i)=>labSub(p[(i+1)%n],a)),allEqual=l.every(a=>eq(a,l[0])),regular=m.convex&&allEqual&&ang.every(a=>ae(a,ang[0])),iso=n===3&&l.some((a,i)=>l.slice(i+1).some(b=>eq(a,b))),right=ang.filter(a=>ae(a,90)).length;
     let parallel=0,diagEqual=false,diagPerp=false,diagBisect=false,kite=false;
     if(n===4){
       parallel=[0,1].filter(i=>{const a=opening(edges[i],edges[i+2]);return ae(Math.min(a,180-a),0)}).length;
       const u=labSub(p[2],p[0]),v=labSub(p[3],p[1]);diagEqual=eq(Math.hypot(...u),Math.hypot(...v));diagPerp=ae(opening(u,v),90);diagBisect=labDist(labAt(p[0],u,.5),labAt(p[1],v,.5))<=lengthTol+1e-9;
       kite=m.convex&&((eq(l[0],l[1])&&eq(l[2],l[3]))||(eq(l[0],l[3])&&eq(l[1],l[2])));
     }
     const rectangle=n===4&&m.convex&&right===4&&parallel===2,rhombus=n===4&&m.convex&&allEqual&&parallel===2;
     return {...o,n,allEqual,regular,iso,right,parallel,diagEqual,diagPerp,diagBisect,kite,rectangle,rhombus,square:rectangle&&rhombus,area:polygonArea(p),perimeter:l.reduce((a,b)=>a+b,0)};
   }
   const shapes=polys.map(properties),hits=new Set();
   function test(a){
     switch(id){
       case 'square-rectangle':return a.square?a.rectangle:null;
       case 'rectangle-rhombus':return a.rectangle?a.rhombus:null;
       case 'rhombus-equal-diagonals':return a.rhombus?a.diagEqual:null;
       case 'parallelogram-bisect':return a.n===4&&a.m.convex&&a.parallel===2?a.diagBisect:null;
       case 'rectangle-perp':return a.rectangle?a.diagPerp:null;
       case 'one-pair-square':return a.n===4&&a.parallel===1?a.square:null;
       case 'equal-diagonals-rectangle':return a.n===4&&a.m.convex&&a.diagEqual?a.rectangle:null;
       case 'kite-parallel':return a.kite?a.parallel===2:null;
       case 'concave-square':return a.n===4&&!a.m.convex?a.square:null;
       case 'isosceles-right':return a.iso?a.right===1:null;
       case 'equilateral-isosceles':return a.n===3&&a.allEqual?a.iso:null;
       case 'right-scalene':return a.n===3&&a.right===1?!a.iso:null;
       case 'equilateral-rotation':return a.n===3&&a.allEqual?a.regular:null;
       case 'equal-side-regular':return a.allEqual?a.regular:null;
       case 'concave-reflex':return !a.m.convex?a.m.angles.some(v=>v>180+angleTol):null;
       default:return null;
     }
   }
   if(['perimeter-area','area-perimeter'].includes(id)){
     const rectangles=shapes.filter(a=>a.rectangle);
     // Area tolerance in SVG square units, equivalent to 0.01 cm².
     const areaEq=(a,b)=>Math.abs(a-b)<=.01*LAB_UNIT*LAB_UNIT+1e-9;
     for(let i=0;i<rectangles.length;i++)for(let j=i+1;j<rectangles.length;j++){
       const a=rectangles[i],b=rectangles[j];if(a.ids.some(k=>b.ids.includes(k)))continue;
       if(id==='perimeter-area'&&eq(a.perimeter,b.perimeter))hits.add(areaEq(a.area,b.area));
       if(id==='area-perimeter'&&areaEq(a.area,b.area))hits.add(eq(a.perimeter,b.perimeter));
     }
   }else for(const a of shapes){const result=test(a);if(result!==null)hits.add(result)}
   const complete=row.answer==='Sometimes'?hits.has(true)&&hits.has(false):row.answer==='Always'?hits.has(true):hits.has(false);
   const message=complete?'Drawing evidence accepted. Explain your conclusion using mathematical properties. A drawing alone is not a general proof.':!hits.size?'No relevant closed example found. Use actual straight sides (not hidden or construction lines), and check the required lengths and angles.':row.answer==='Sometimes'?'One kind of evidence found. Draw another relevant example to demonstrate the other outcome.':'The drawing does not establish the required evidence. Check the stated shape properties.';
   return {supported:true,complete,examples:hits.size,limited:budget<=0,message:budget<=0&&!complete?'Drawing is too complex to check reliably. Simplify the example or ask your teacher to review it.':message};
 }
 const QUAD_FAMILY_DEFINITIONS={
   Quadrilateral:'A simple polygon with four sides.',
   Trapezium:'A convex quadrilateral with at least one pair of parallel opposite sides.',
   Parallelogram:'Both pairs of opposite sides are parallel.',
   Rectangle:'Four right angles.',
   Kite:'Two pairs of equal adjacent sides; the pairs may be the same length.',
   Rhombus:'Four equal sides.',
   Square:'Four equal sides and four right angles.'
 };
 const QUAD_FAMILY_LINKS=[['Trapezium','Quadrilateral'],['Kite','Quadrilateral'],['Parallelogram','Trapezium'],['Rectangle','Parallelogram'],['Rhombus','Parallelogram'],['Rhombus','Kite'],['Square','Rectangle'],['Square','Rhombus']];
 const QUAD_FAMILY_EXAMPLES=['Square','Rectangle','Rhombus','Parallelogram','Trapezium','Kite','Concave quadrilateral'];
 function quadrilateralFamilyModel(points){
   const p=quadrilateralProperties(points);if(!p)return null;
   const members=p.families.slice(),nodes=Object.keys(QUAD_FAMILY_DEFINITIONS).map(name=>({name,member:members.includes(name),definition:QUAD_FAMILY_DEFINITIONS[name]}));
   return {kind:p.kind,points,members,nodes,links:QUAD_FAMILY_LINKS.map(([child,parent])=>({child,parent,active:members.includes(child)&&members.includes(parent)}))};
 }
 function quadReasoningPoints(name){return ({
   Square:[[0,0],[4,0],[4,4],[0,4]],Rectangle:[[0,0],[6,0],[6,4],[0,4]],Rhombus:[[0,0],[5,0],[8,4],[3,4]],Parallelogram:[[0,0],[6,0],[9,4],[3,4]],Trapezium:[[0,0],[8,0],[6,4],[2,4]],Kite:[[0,0],[3,4],[0,10],[-3,4]],'Concave quadrilateral':[[0,0],[6,0],[2,2],[0,6]]
 })[name].map(p=>p.map(x=>x*40))}
 // Ear clipping works for simple concave as well as convex polygons.
 // Flat vertices are intentionally rejected: they do not define a proper corner.
 function polygonProperties(pts){
   if(!Array.isArray(pts)||pts.length<3||pts.length>12||!pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
   const n=pts.length,ids=pts.map((_,i)=>i),edges=pts.map((p,i)=>labSub(pts[(i+1)%n],p)),lengths=edges.map(v=>Math.hypot(...v)),scale=Math.max(...lengths),eps=scale*scale*1e-10;
   if(!validRegion(pts,ids)||scale<1e-8||lengths.some(l=>l<scale*1e-10))return null;
   const cross=(a,b,c)=>labCross(labSub(pts[b],pts[a]),labSub(pts[c],pts[a])),winding=Math.sign(pts.reduce((sum,p,i)=>sum+labCross(p,pts[(i+1)%n]),0));
   const turns=edges.map((v,i)=>Math.atan2(winding*labCross(edges[(i+n-1)%n],v),labDot(edges[(i+n-1)%n],v))/D);
   if(turns.some(t=>Math.abs(t)<1e-8))return null;
   const angles=turns.map(t=>180-t),convex=turns.every(t=>t>0),remaining=ids.slice(),triangles=[];
   const contains=(a,b,c,p)=>winding*cross(a,b,p)>=-eps&&winding*cross(b,c,p)>=-eps&&winding*cross(c,a,p)>=-eps;
   while(remaining.length>3){
     let clipped=false;
     for(let i=0;i<remaining.length;i++){
       const a=remaining[(i+remaining.length-1)%remaining.length],b=remaining[i],c=remaining[(i+1)%remaining.length];
       if(winding*cross(a,b,c)<=eps||remaining.some(p=>p!==a&&p!==b&&p!==c&&contains(a,b,c,p)))continue;
       triangles.push([a,b,c]);remaining.splice(i,1);clipped=true;break;
     }
     if(!clipped)return null;
   }
   if(winding*cross(...remaining)<=eps)return null;
   triangles.push(remaining.slice());
   const diagonals=new Map();for(const tri of triangles)for(let i=0;i<3;i++){const a=tri[i],b=tri[(i+1)%3],gap=Math.abs(a-b);if(gap!==1&&gap!==n-1)diagonals.set([a,b].sort((a,b)=>a-b).join(':'),[a,b])}
   const regular=convex&&lengths.every(l=>Math.abs(l-lengths[0])<=scale*1e-9)&&angles.every(a=>Math.abs(a-angles[0])<=1e-7);
   return {n,winding,lengths,angles,turns,convex,regular,triangles,diagonals:[...diagonals.values()],interiorSum:angles.reduce((s,v)=>s+v,0),turnSum:turns.reduce((s,v)=>s+v,0),diagonalCount:n*(n-3)/2};
 }
 // Separate ALL vertex-pair diagonals from the non-crossing interior
 // diagonals used in a triangulation. Concave polygons need not admit a fan.
 function polygonFormulaProof(points,vertex=0){
   const p=polygonProperties(points);if(!p)return null;
   const n=p.n,i=Math.max(0,Math.min(n-1,Math.floor(Number(vertex)||0))),all=[];
   for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(b-a!==1&&b-a!==n-1)all.push([a,b]);
   const from=all.filter(pair=>pair.includes(i)),ordered=all.flatMap(([a,b])=>[[a,b],[b,a]]),fan=Array.from({length:n-2},(_,j)=>[i,(i+j+1)%n,(i+j+2)%n]);
   const triangles=p.convex?fan:p.triangles,internal=new Map();
   for(const tri of triangles)for(let j=0;j<3;j++){const a=tri[j],b=tri[(j+1)%3],gap=Math.abs(a-b);if(gap!==1&&gap!==n-1)internal.set([a,b].sort((a,b)=>a-b).join(':'),[a,b])}
   const prev=(i+n-1)%n,next=(i+1)%n,steps=[
    {title:'Start at one vertex',note:'From vertex '+pointName(i)+', exclude the vertex itself and its two neighbours '+pointName(prev)+' and '+pointName(next)+'. A diagonal joins non-neighbouring vertices. That leaves '+n+' − 3 = '+(n-3)+' possible diagonals.'},
    {title:'Count from every vertex',note:'Each of the '+n+' vertices has '+(n-3)+' possible diagonals. Multiplying gives '+n+' × '+(n-3)+' = '+ordered.length+' directed counts.'},
    {title:'Remove the double counting',note:all.length?'For example, '+pointName(all[0][0])+pointName(all[0][1])+' and '+pointName(all[0][1])+pointName(all[0][0])+' are the same diagonal. Every diagonal was counted twice, so divide by 2. Total = '+n+' × ('+n+' − 3) ÷ 2 = '+all.length+'.':'A triangle has no non-neighbouring vertices. The same formula gives 3 × (3 − 3) ÷ 2 = 0.'},
    {title:'Divide the polygon into triangles',note:(p.convex?'Draw the '+(n-3)+' non-crossing diagonals from the selected vertex.':'For a concave polygon, choose non-crossing diagonals inside the shape; a fan from an arbitrary vertex may leave the polygon.')+' Starting with one region, each of the '+internal.size+' cuts adds one region, giving 1 + ('+n+' − 3) = '+(n-2)+' triangles. Equivalently, removing one triangular ear reduces the side count by one until a final triangle remains.'},
    {title:'Find the interior angle sum',note:'Every triangle contributes 180°. The triangles fill the polygon without overlap, and their corner angles together make the original interior angles. So ('+n+' − 2) × 180° = '+180*(n-2)+'°. This also works for simple concave polygons.'}
   ];
   return {points,n,vertex:i,prev,next,convex:p.convex,all,from,ordered,triangles,internal:[...internal.values()],interiorSum:p.interiorSum,steps};
 }
 function freePolygonPoints(d){
   const n=Math.max(3,Math.min(12,Math.round(Number(d.n)||5))),p=d.polygonPoints;
   return Array.isArray(p)&&p.length===n&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite))?p.map(q=>q.slice()):Array.from({length:n},(_,i)=>exactPolar(400,195,145,90+i*360/n));
 }
 // Exact integer-angle examples, including concave polygons. Model coordinates
 // are retained; rotation and uniform scaling in the renderer preserve angles.
 function pointNameForInvestigation(i){return String.fromCharCode(65+i)}
 function polygonInvestigationExamples(){
   return [
    {name:'Bevelled pentagon',points:[[0,0],[8,0],[8,4],[5,7],[0,7]]},
    {name:'Bevelled hexagon',points:[[2,0],[8,0],[10,2],[10,6],[0,6],[0,2]]},
    {name:'Clipped heptagon',points:[[2,0],[8,0],[10,2],[10,6],[8,8],[0,8],[0,2]]},
    {name:'L-shaped hexagon',points:[[0,0],[9,0],[9,3],[4,3],[4,8],[0,8]]},
    {name:'Notched octagon',points:[[0,0],[12,0],[12,8],[8,8],[8,3],[4,3],[4,8],[0,8]]},
    {name:'Bevelled octagon',points:[[2,0],[10,0],[12,2],[12,6],[10,8],[2,8],[0,6],[0,2]]}
   ];
 }
 function polygonInvestigationTurns(pts){
   const n=pts.length,sign=Math.sign(pts.reduce((s,p,i)=>s+labCross(p,pts[(i+1)%n]),0));return pts.map((p,i)=>{const a=labSub(p,pts[(i+n-1)%n]),b=labSub(pts[(i+1)%n],p);return Math.round(Math.atan2(sign*labCross(a,b),labDot(a,b))/D)});
 }
 // Circle investigations preserve exact internal angles and lengths.
 const FACT_VIEWS=[['straight','Angles on a straight line'],['point','Angles around a point'],['opposite','Vertically opposite angles'],['corresponding','Corresponding angles'],['alternate','Alternate interior angles'],['alternate-exterior','Alternate exterior angles'],['co-interior','Co-interior angles']];
 const TRANSVERSAL_VIEWS=FACT_VIEWS.slice(3).map(([id])=>id);
 function transversalModel(d={}){
   const angle=Math.max(35,Math.min(145,Number(d.angle)||60)),tilt=d.transversalParallel===false?15:0,relation=TRANSVERSAL_VIEWS.includes(d.fact)?d.fact:TRANSVERSAL_VIEWS.includes(d.relation)?d.relation:'corresponding',dx=65/Math.tan(angle*D);
   const upper=[400+dx,125],lower=[400-dx,255];
   const sectors=(base)=>[base,angle,base+180,angle+180].map((start,i)=>({start,sweep:i%2?180-angle+base:angle-base}));
   const u=sectors(0),l=sectors(tilt),pair=relation==='alternate'?[2,0]:relation==='alternate-exterior'?[0,2]:relation==='co-interior'?[3,0]:[0,0];
   const first=u[pair[0]],second=l[pair[1]],sum=first.sweep+second.sweep,match=relation==='co-interior'?Math.abs(sum-180)<1e-8:Math.abs(first.sweep-second.sweep)<1e-8;
   return {angle,tilt,relation,upper,lower,first,second,sum,match,parallel:tilt===0};
 }
 const SHAPE_VIEWS=[['regular','General polygons'],['free-polygon','Free polygon — drag vertices'],['free-triangle','Free triangle — drag vertices'],['free-quadrilateral','Free quadrilateral — drag vertices'],['triangle-comparison','Congruence & similarity (enrichment)'],['triangle-criterion','Congruence criteria (enrichment)'],['triangle-inequality','Triangle inequality (enrichment)'],['equilateral','Equilateral triangle'],['isosceles','Isosceles triangle'],['scalene','Scalene triangle'],['right-triangle','Right-angled triangle'],['kite','Kite'],['square','Square'],['rectangle','Rectangle'],['rhombus','Rhombus'],['parallelogram','Parallelogram'],['trapezium','Trapezium']];
 const CENTRE_VIEWS=[['none','Off'],['circumcentre','Circumcentre & circumcircle'],['incentre','Incentre & incircle'],['orthocentre','Orthocentre & altitudes'],['euler','Euler line — O, G, H']];
 const CIRCLE_THEOREMS=[['centre-angle','Angle at centre & circumference'],['semicircle','Angle in a semicircle'],['same-segment','Angles in the same segment'],['cyclic-quad','Opposite angles in a cyclic quadrilateral'],['alternate-segment','Alternate segment theorem'],['equal-tangents','Equal tangents from an external point']];
 const isCircleTheorem=view=>CIRCLE_THEOREMS.some(([k])=>k===view);
 function equalTangentTheorem(d={}){
   const r=Math.max(1,Math.min(15,Number(d.radius)||5)),O=[280,205],R=65+4*r,ratio=Math.max(1.2,Math.min(2.6,Number(d.tangentRatio)||1.9)),direction=Math.max(-25,Math.min(25,Number(d.tangentDirection)||0)),P=exactPolar(...O,R*ratio,direction),[A,B]=tangentContacts(O,P,R);
   const angleAt=(p,a,b)=>{const u=labSub(a,p),v=labSub(b,p);return Math.atan2(Math.abs(labCross(u,v)),labDot(u,v))/D};
   return {view:'equal-tangents',r,O,R,P,A,B,ratio,direction,PA:labDist(P,A)*r/R,PB:labDist(P,B)*r/R,OP:labDist(O,P)*r/R,angleA:angleAt(A,O,P),angleB:angleAt(B,O,P),halfA:angleAt(P,O,A),halfB:angleAt(P,O,B)};
 }
 function circleTheoremModel(d={}){
   if(d.circleView==='equal-tangents')return equalTangentTheorem(d);
   const view=isCircleTheorem(d.circleView)?d.circleView:'centre-angle',r=Math.max(1,Math.min(15,Number(d.radius)||5)),O=[400,205],R=65+6*r,span=view==='semicircle'?180:Math.max(45,Math.min(285,Number(d.theoremSpan)||120)),start=270-span/2,end=start+span;
   const clamp=(v,min,max,fallback)=>Math.max(min,Math.min(max,Number.isFinite(v)?v:fallback)),same=view==='same-segment',cyclic=view==='cyclic-quad';
   const ranges={C:{start:end,span:360-span,lo:same?.08:.06,hi:same?.44:.94},D:cyclic?{start,span,lo:.08,hi:.92}:{start:end,span:360-span,lo:.56,hi:.92}};
   const c=clamp(d.theoremC,ranges.C.lo,ranges.C.hi,same?.25:.5),f=clamp(d.theoremD,ranges.D.lo,ranges.D.hi,cyclic?.5:.75),angles={A:start,B:end,C:end+c*(360-span),D:ranges.D.start+f*ranges.D.span};
   const points=Object.fromEntries(Object.entries(angles).map(([k,v])=>[k,exactPolar(...O,R,v)])),angleAt=(p,a,b)=>{const u=labSub(a,p),v=labSub(b,p);return Math.atan2(Math.abs(labCross(u,v)),labDot(u,v))/D},Cangle=angleAt(points.C,points.A,points.B),Dangle=angleAt(points.D,points.A,points.B);
   const T=exactPolar(...points.A,76,start+90),U=exactPolar(...points.A,76,start-90),tangentAngle=angleAt(points.A,T,points.B);
   return {view,r,O,R,span,start,end,angles,ranges,c,f,...points,Cangle,Dangle,T,U,tangentAngle};
 }
 function circleTheoremMove(d,which,p){
   const m=circleTheoremModel(d);
   if(m.view==='equal-tangents'){if(which!=='P'||labDist(m.O,p)<1e-8)return {};const direction=mod(labAngle(m.O,p)+180)-180;return {tangentRatio:Math.max(1.2,Math.min(2.6,labDist(m.O,p)/m.R)),tangentDirection:Math.max(-25,Math.min(25,direction))}}
   const range=m.ranges[which];if(!range||labDist(m.O,p)<1e-8)return {};
   const angle=labAngle(m.O,p),delta=mod(angle-range.start),lo=range.lo*range.span,hi=range.hi*range.span;
   const distance=(a,b)=>Math.abs(mod(a-b+180)-180),value=delta>=lo&&delta<=hi?delta:distance(delta,lo)<=distance(delta,hi)?lo:hi;
   return {[which==='C'?'theoremC':'theoremD']:value/range.span};
 }
 const CIRCLE_VIEWS=[['overview','Radius & diameter'],['chord','Chord & perpendicular bisector'],['sector','Arc & sector'],['segment','Circular segment'],['tangent','Radius & tangent'],...CIRCLE_THEOREMS];
 function circleInvestigation(d={}){
   const r=Math.max(1,Math.min(15,Number(d.radius)||5)),start=mod(Number.isFinite(d.circleStart)?d.circleStart:25),span=Math.max(5,Math.min(355,Number.isFinite(d.circleSpan)?d.circleSpan:110)),theta=span*D,O=[400,190],R=65+6*r,A=exactPolar(...O,R,start),B=exactPolar(...O,R,start+span),M=labAt(A,labSub(B,A),.5),normal=[Math.cos(start*D),-Math.sin(start*D)],tangent=[-normal[1],normal[0]],T=labAt(A,tangent,90),U=labAt(A,tangent,-90);
   return {r,start,span,O,R,A,B,M,T,U,chord:2*r*Math.sin(theta/2),distance:Math.abs(r*Math.cos(theta/2)),arc:r*theta,sector:r*r*theta/2,segment:r*r*(theta-Math.sin(theta))/2};
 }
 function circleInvestigationMove(d,which,p){
   const m=circleInvestigation(d);if(labDist(m.O,p)<1e-8)return {circleStart:m.start,circleSpan:m.span};
   const a=labAngle(m.O,p),end=mod(m.start+m.span),bounded=v=>Math.max(5,Math.min(355,v));
   if(which==='B')return {circleStart:m.start,circleSpan:bounded(mod(a-m.start))};
   if(d.circleView==='tangent')return {circleStart:a,circleSpan:m.span};
   const span=bounded(mod(end-a));return {circleStart:mod(end-span),circleSpan:span};
 }
 function freeQuadrilateralPoints(d){
   const p=d.quadrilateralPoints;
   return Array.isArray(p)&&p.length===4&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite))?p.map(q=>q.slice()):[[175,100],[625,100],[625,320],[175,320]];
 }
 function freeTrianglePoints(d){
   const p=d.trianglePoints;
   return Array.isArray(p)&&p.length===3&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite))?p.map(q=>q.slice()):[[170,310],[630,310],[335,95]];
 }
 // Teaching reference uses the unscaled geometric model. The diagram may
 // be fitted to the widget, so model centimetres are not a screen ruler.
 function shapeSymmetry(pts){
   const n=pts.length,centre=[0,1].map(k=>pts.reduce((s,p)=>s+p[k],0)/n),v=pts.map(p=>labSub(p,centre)),scale=Math.max(...v.map(p=>Math.hypot(...p))),eps=scale*1e-8;
   const i=v.findIndex(p=>Math.hypot(...p)>eps);if(i<0)return {reflection:0,rotation:0};
   const len=Math.hypot(...v[i]),close=(a,b)=>labDist(a,b)<=eps;let reflection=0,rotation=0;const axes=[];
   for(let j=0;j<n;j++){
     if(Math.abs(Math.hypot(...v[j])-len)>eps)continue;
     const alpha=Math.atan2(v[i][1],v[i][0]),beta=Math.atan2(v[j][1],v[j][0]),q=beta-alpha,axis=(alpha+beta)/2,co=Math.cos(q),si=Math.sin(q),u=[Math.cos(axis),Math.sin(axis)];
     if(v.every((p,k)=>close([co*p[0]-si*p[1],si*p[0]+co*p[1]],v[(j+k-i+n)%n])))rotation++;
     if(v.every((p,k)=>close([2*labDot(p,u)*u[0]-p[0],2*labDot(p,u)*u[1]-p[1]],v[(j+i-k+2*n)%n]))){reflection++;axes.push(u)}
   }
   return {reflection,rotation,axes,centre};
 }
 function shapeTeachingReference(d={}){
   if(d.mode!=='polygon'||['triangle-comparison','triangle-criterion','triangle-inequality'].includes(d.shapeView))return null;
   const shape=d.shapeView||'regular',pts=shape==='free-polygon'?freePolygonPoints(d):shape==='free-quadrilateral'?freeQuadrilateralPoints(d):shape==='free-triangle'?freeTrianglePoints(d):shape==='regular'?Array.from({length:d.n||5},(_,i)=>exactPolar(400,218,d.regular===false&&i===1?155*(1-(1-Math.cos(360/(d.n||5)*D))*.65):155,90+(d.rotation||0)+i*360/(d.n||5))):shapeGeometry(d);
   const p=polygonProperties(pts);if(!p)return {valid:false,groups:[]};
   const n=p.n,tri=n===3?triangleProperties(pts):null,quad=n===4?quadrilateralProperties(pts):null,sym=shapeSymmetry(pts),fmt=v=>Number(v.toFixed(2)).toString(),lengths=p.lengths.map(v=>v/LAB_UNIT),perimeter=lengths.reduce((s,v)=>s+v,0),area=polygonArea(pts)/(LAB_UNIT*LAB_UNIT),base=lengths[0],height=2*area/base;
   const kind=tri?tri.sides+' · '+tri.kind:quad?quad.kind:p.regular?'Regular '+n+'-gon':p.convex?'Irregular convex '+n+'-gon':'Concave '+n+'-gon';
   const properties=[['Classification',kind],['Sides and vertices',n+' of each'],['Interior angle sum','('+n+' − 2) × 180° = '+180*(n-2)+'°'],['Exterior turns','Signed sum = 360°'],['Symmetry',sym.reflection+' reflection '+(sym.reflection===1?'axis':'axes')+'; rotational order '+sym.rotation]];
   if(p.regular)properties.push(['Each interior / exterior angle',fmt(180*(n-2)/n)+'° / '+fmt(360/n)+'°']);
   if(quad)properties.push(['Opposite parallel pairs',String(quad.parallelPairs.length)],['Right angles',String(quad.right)],['Inclusive families',quad.families.join(', ')]);
   if(tri)properties.push(['Angle relationship',tri.sides==='Equilateral'?'All three angles are 60°.':tri.sides==='Isosceles'?'Angles opposite equal sides are equal.':'All three side lengths differ.']);
   if(quad){const relationships={Square:'Four equal sides; opposite sides parallel; four right angles.',Rectangle:'Opposite sides equal and parallel; four right angles.',Rhombus:'Four equal sides; opposite angles equal.',Parallelogram:'Opposite sides equal and parallel; opposite angles equal.',Trapezium:'A pair of opposite sides is parallel.',Kite:'Two pairs of adjacent sides are equal.'};if(relationships[quad.kind])properties.splice(1,0,['Key relationship',relationships[quad.kind]]);}
   if(tri?.kind==='Right-angled')properties.splice(1,0,['Key relationship','One angle is 90°; the other two add to 90°.']);
   const diagonals=[['Total diagonals',n+' × ('+n+' − 3) ÷ 2 = '+p.diagonalCount],['From each vertex',n+' − 3 = '+(n-3)],['Internal cuts in a triangulation',n+' − 3 = '+(n-3)],['Triangles in a triangulation',n+' − 2 = '+(n-2)]];
   if(quad){
     const u=labSub(pts[2],pts[0]),v=labSub(pts[3],pts[1]),I=quad.intersection,midAC=I&&labDist(I,labAt(pts[0],u,.5))<=1e-8*Math.max(...p.lengths),midBD=I&&labDist(I,labAt(pts[1],v,.5))<=1e-8*Math.max(...p.lengths);
     diagonals.push(['Diagonal lengths','AC = '+fmt(Math.hypot(...u)/LAB_UNIT)+' cm; BD = '+fmt(Math.hypot(...v)/LAB_UNIT)+' cm'],['Equal / perpendicular',(quad.diagonalEqual?'Equal':'Unequal')+'; '+(quad.diagonalPerpendicular?'perpendicular':'not perpendicular')],['Bisection',quad.diagonalBisect?'Bisect each other':midAC?'BD bisects AC only':midBD?'AC bisects BD only':'Do not bisect each other']);
   }
   const formulas=[['Perimeter', 'Add all sides = '+fmt(perimeter)+' cm'],['Area',''+fmt(area)+' cm²']];
   if(tri){
     formulas.push(['Triangle area','A = ½bh; b = '+fmt(base)+' cm, h = '+fmt(height)+' cm']);
     if(tri.sides==='Equilateral')formulas.push(['Equilateral area','A = (√3 ÷ 4)s²; P = 3s']);
     if(tri.kind==='Right-angled')formulas.push(['Pythagoras','a² + b² = c², where c is the hypotenuse']);
   }else if(quad?.kind==='Square'){
     formulas.push(['Square','A = s²; P = 4s; diagonal = s√2']);
   }else if(quad?.kind==='Rectangle'){
     formulas.push(['Rectangle','A = lw; P = 2(l + w); diagonal = √(l² + w²)']);
   }else if(quad?.kind==='Rhombus'){
     formulas.push(['Rhombus','A = bh = ½d₁d₂; P = 4s']);
   }else if(quad?.kind==='Parallelogram'){
     formulas.push(['Parallelogram','A = bh; P = 2(a + b)']);
   }else if(quad?.kind==='Trapezium'){
     formulas.push(['Trapezium','A = ½(a + b)h; a and b are parallel sides']);
   }else if(quad?.kind==='Kite'){
     formulas.push(['Kite','A = ½d₁d₂; P = 2(a + b)']);
   }else if(p.regular){
     const apothem=base/(2*Math.tan(Math.PI/n));formulas.push(['Regular polygon','P = ns; A = ½P × apothem'],['Apothem',fmt(apothem)+' cm']);
   }else formulas.push(['Irregular polygon','Split into non-overlapping triangles; add their areas.']);
   formulas.push(['Lengths','Model centimetres; display may be rescaled.']);
   return {valid:true,kind,points:pts,n,area,perimeter,symmetry:sym,polygon:p,quad,groups:[{title:'Properties & angles',rows:properties},{title:'Diagonals & triangulation',rows:diagonals},{title:'Formulae & example values',rows:formulas}]};
 }
 // Exact area-preserving demonstrations on the current shape.
 // Compare the transformed vertices, not rounded displayed angles.
 // A reflection is an isometry about an infinite mirror line.
 function reflectionInvestigation(m,degrees=0,offsetPercent=0){
   if(!m?.valid)return null;
   const pts=m.points,centre=m.symmetry.centre,n=pts.length,angle=Math.max(0,Math.min(180,Number(degrees)||0)),q=angle*D,u=[Math.cos(q),-Math.sin(q)],normal=[-u[1],u[0]],radius=Math.max(...pts.map(p=>labDist(p,centre))),offset=Math.max(-25,Math.min(25,Number(offsetPercent)||0)),origin=labAt(centre,normal,radius*offset/100),eps=radius*1e-8;
   const feet=pts.map(p=>labAt(origin,u,labDot(labSub(p,origin),u))),reflected=pts.map((p,i)=>[2*feet[i][0]-p[0],2*feet[i][1]-p[1]]);
   const match=pts.some((p,i)=>reflected.every((v,k)=>labDist(v,pts[(i-k+n)%n])<=eps));
   const axes=m.symmetry.axes.map(v=>((Math.atan2(-v[1],v[0])/D%180)+180)%180).map(x=>x>180-1e-9||x<1e-9?0:x).sort((a,b)=>a-b);
   return {angle,offset,origin,u,normal,centre,radius,feet,reflected,matches:match,axes};
 }
 function transformationInvestigation(m,settings={}){
   if(!m?.valid)return null;
   const kind=['translation','rotation','reflection','enlargement'].includes(settings.kind)?settings.kind:'translation',num=(v,f,min,max)=>v!=null&&v!==''&&Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):f;
   const centre=m.symmetry.centre,extent=Math.max(...m.points.map(p=>labDist(p,centre))),dx=num(settings.dx,2,-5,5),dy=num(settings.dy,1,-5,5),angle=num(settings.angle,45,kind==='reflection'?0:-180,180),factor=num(settings.factor,1.5,.25,2),px=num(settings.px,0,-1,1),py=num(settings.py,0,-1,1),pivot=[centre[0]+px*extent,centre[1]-py*extent],q=angle*D,u=[Math.cos(q),-Math.sin(q)];
   const original=m.points.map(p=>p.slice()),image=original.map(p=>{
     const v=labSub(p,pivot);
     if(kind==='translation')return [p[0]+dx*LAB_UNIT,p[1]-dy*LAB_UNIT];
     if(kind==='rotation')return [pivot[0]+Math.cos(q)*v[0]+Math.sin(q)*v[1],pivot[1]-Math.sin(q)*v[0]+Math.cos(q)*v[1]];
     if(kind==='reflection'){const foot=labAt(pivot,u,labDot(v,u));return [2*foot[0]-p[0],2*foot[1]-p[1]]}
     return labAt(pivot,v,factor);
   });
   const metrics=pts=>({length:labDist(pts[0],pts[1])/LAB_UNIT,perimeter:pts.reduce((a,p,i)=>a+labDist(p,pts[(i+1)%pts.length]),0)/LAB_UNIT,area:polygonArea(pts)/(LAB_UNIT*LAB_UNIT)});
   return {kind,dx,dy,angle,factor,px,py,pivot,u,centre,extent,original,image,before:metrics(original),after:metrics(image),congruent:kind!=='enlargement'||factor===1,scale:kind==='enlargement'?factor:1};
 }
 function rotationInvestigation(m,degrees=0){
   if(!m?.valid)return null;
   const pts=m.points,centre=m.symmetry.centre,n=pts.length,angle=Math.max(0,Math.min(360,Number(degrees)||0)),q=angle*D,co=Math.cos(q),si=Math.sin(q),scale=Math.max(...pts.map(p=>labDist(p,centre))),eps=scale*1e-8;
   const rotated=pts.map(p=>{const [x,y]=labSub(p,centre);return [centre[0]+co*x+si*y,centre[1]-si*x+co*y]});
   const offset=pts.findIndex((p,i)=>rotated.every((v,k)=>labDist(v,pts[(i+k)%n])<=eps));
   const order=m.symmetry.rotation,smallest=360/order,passed=Math.max(0,Math.min(order,Math.floor(angle/smallest+1e-10)));
   return {angle,centre,rotated,matches:offset>=0,offset,order,smallest,passed};
 }
 // Two equal outer squares, each containing four congruent right triangles.
 // Independent mathematical investigations in centimetres. Geometry, area
 // and perimeter are kept at full precision; only presentation is rounded.
 function areaComparison(kind='base-height',value,base=6,height=4){
   if(!['base-height','perimeter','area'].includes(kind))kind='base-height';
   base=Number(base);height=Number(height);if(!Number.isFinite(base)||base<=0)base=6;if(!Number.isFinite(height)||height<=0)height=4;
   const clamp=(v,min,max,fallback)=>Number.isFinite(Number(v))&&v!==null?Math.min(max,Math.max(min,Number(v))):fallback;
   const make=(points,width,h,apex)=>({points,width,height:h,apex,area:polygonArea(points),perimeter:points.reduce((sum,p,i)=>sum+labDist(p,points[(i+1)%points.length]),0)});
   const rect=(w,h)=>make([[0,0],[w,0],[w,h],[0,h]],w,h),tri=x=>make([[0,0],[base,0],[x,height]],base,height,x);
   let a,b,min,max,step=1,caption,explanation;
   if(kind==='base-height'){min=-2;max=base+2;value=clamp(value,min,max,base/2+2);a=tri(base/2);b=tri(value);caption='Same base and perpendicular height';explanation='Moving the apex along a line parallel to the base changes the side lengths, but not the perpendicular height. Both areas are ½ × base × height.'}
   else if(kind==='perimeter'){min=1;max=base+height-1;value=clamp(value,min,max,Math.min(max,base+1));a=rect(base,height);b=rect(value,base+height-value);caption='Same perimeter';explanation='The sum of the width and height stays fixed. Their product changes. Equal perimeter does not guarantee equal area.'}
   else {min=1;max=Math.max(1,base*height/2);value=clamp(value,min,max,Math.min(max,base+2));a=rect(base,height);b=rect(value,base*height/value);caption='Same area';explanation='Width × height stays fixed, so increasing one dimension reduces the other. The perimeter can change even when the area stays the same.'}
   return {kind,value,min,max,step,caption,explanation,shapes:[a,b]};
 }
 function measurementEnrichment(settings={}){
   const kind=['scale','units','compound'].includes(settings.kind)?settings.kind:'scale',int=(v,f,min,max)=>v==null||v===''||!Number.isFinite(Number(v))?f:Math.max(min,Math.min(max,Math.round(Number(v))));
   const width=int(settings.width,6,3,12),height=int(settings.height,4,3,8),ratio=[10,20,25,50,75,100].includes(Number(settings.ratio))?Number(settings.ratio):50,notchWidth=int(settings.notchWidth,2,1,width-1),notchHeight=int(settings.notchHeight,2,1,height-1),method=settings.method==='subtract'?'subtract':'split',unit=settings.unit==='m'?'m':'cm',reveal=settings.reveal===true;
   const planArea=width*height,actualWidth=width*ratio/100,actualHeight=height*ratio/100,actualArea=planArea*ratio*ratio/10000,missingArea=notchWidth*notchHeight,area=planArea-missingArea,perimeter=2*(width+height),parts=[width*(height-notchHeight),(width-notchWidth)*notchHeight],points=[[0,0],[width,0],[width,height-notchHeight],[width-notchWidth,height-notchHeight],[width-notchWidth,height],[0,height]];
   return {kind,width,height,ratio,notchWidth,notchHeight,method,unit,reveal,planArea,actualWidth,actualHeight,actualArea,missingArea,area,perimeter,parts,points,linearFactor:unit==='m'?100:10,areaFactor:unit==='m'?10000:100,smallUnit:unit==='m'?'cm':'mm'};
 }
 function shapeMeasureModel(m){
   if(!m?.valid)return null;
   const points=m.points.map(p=>p.map(v=>v/LAB_UNIT)),triangles=m.polygon.triangles.map(indices=>({indices,area:polygonArea(indices.map(i=>points[i]))})),edges=points.map((p,i)=>({from:i,to:(i+1)%points.length,length:labDist(p,points[(i+1)%points.length])}));
   return {points,triangles,edges,area:triangles.reduce((sum,t)=>sum+t.area,0),perimeter:edges.reduce((sum,e)=>sum+e.length,0),regular:m.polygon.regular};
 }
 function linkedGeometry(d){
   const part=(label,answer,unit)=>({label,answer,unit});
   const wording=variants=>variants[(Number.isInteger(d.wording)?d.wording:0)%variants.length]||variants[0];
   const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y-h],[x,y-h]];
   if(['linked-triangle-angle-ratio','linked-point-angle-ratio'].includes(d.type)){
     const tri=d.type==='linked-triangle-angle-ratio',r=d.angles,total=tri?180:360,sum=r.reduce((a,b)=>a+b,0),unit=total/sum,values=r.map(v=>v*unit),ratio=r.join(' : '),subject=tri?'the three interior angles of a triangle':'three consecutive angles around a point',intro=wording([
       'The ratio of '+subject+' is '+ratio+'.',
       'Divide '+total+'° between '+subject+' in the ratio '+ratio+'.',
       'The sizes of '+subject+' are in the ratio '+ratio+'.',
       'For every '+r[0]+' equal angle part(s) in x, there are '+r[1]+' in y and '+r[2]+' in z. These are '+subject+'.',
       'A diagram shows '+subject+'. Their ratio x : y : z is '+ratio+'.',
       'Three angles x, y and z make up '+(tri?'the interior of a triangle':'one full turn')+'. Their sizes are proportional to '+ratio+'.',
       'An angle puzzle gives '+subject+' in the ratio '+ratio+'.',
       'Use the angle sum for '+(tri?'a triangle':'a point')+'. The three marked angles x, y and z are in the ratio '+ratio+'.'
     ]),points=tri?trianglePoints(values[0],values[1],0,0,6):[[0,0],exactPolar(0,0,3,d.rotation),exactPolar(0,0,3,d.rotation+values[0]),exactPolar(0,0,3,d.rotation+values[0]+values[1])];
     return {points,parts:values.map((a,i)=>part(['a) x','b) y','c) z'][i],a,'°')),prompt:intro+' Find angles x, y and z in that order.',note:'The angles total '+total+'°. There are '+r.join(' + ')+' = '+sum+' equal ratio parts. One part is '+total+'° ÷ '+sum+' = '+unit+'°. Multiply one part by each ratio number: '+values.map(v=>v+'°').join(', ')+'.'};
   }
   if(['linked-rectangle-packing-grid','linked-rectangle-packing-mixed'].includes(d.type)){
     const W=d.width,H=d.height,a=d.baseLength,b=d.length,area=a*b,mixed=d.type==='linked-rectangle-packing-mixed',n1=Math.floor(W/a)*Math.floor(H/b),n2=Math.floor(W/b)*Math.floor(H/a);
     const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],grid=(w,h,y,rows)=>Array.from({length:rows*Math.floor(W/w)},(_,i)=>box(i%Math.floor(W/w)*w,y+Math.floor(i/Math.floor(W/w))*h,w,h));
     const tiles=mixed?[...grid(a,b,0,d.rows),...grid(b,a,d.rows*b,d.offset)]:n1>=n2?grid(a,b,0,Math.floor(H/b)):grid(b,a,0,Math.floor(H/a)),N=tiles.length,left=W*H-N*area;
     const context=wording([
       ['A craft club places rectangular stickers on a sheet of card.','stickers','card'],
       ['A printer arranges identical rectangular labels on a backing sheet.','labels','sheet'],
       ['A designer fits rectangular tiles onto a display panel.','tiles','panel'],
       ['A teacher arranges rectangular name cards on a noticeboard.','name cards','noticeboard'],
       ['A shop prepares rectangular price labels on a printing sheet.','labels','sheet'],
       ['A maker places rectangular patches on a fabric panel.','patches','panel'],
       ['A puzzle uses identical rectangular pieces on a rectangular board.','pieces','board'],
       ['An artist arranges rectangular paper pieces on a display sheet.','pieces','sheet']
     ]),[intro,item,host]=context,givens=' The '+host+' is '+W+' cm wide and '+H+' cm high. Each of the '+item+' measures '+a+' cm by '+b+' cm. No cutting, overhang or overlap is allowed. ';
     const parts=mixed?[part('a) Maximum number',N,'number'),part('b) Unused area',left,'cm²')]:[part('a) Long side horizontal',n1,'number'),part('b) Short side horizontal',n2,'number'),part('c) Best grid count',N,'number'),part('d) Unused area',left,'cm²')];
     const prompt=intro+givens+(mixed?'Pieces must have edges parallel to the '+host+' edges, but may be turned through 90° independently. Find the greatest number that can fit and the unused area. Sketch or explain an arrangement that proves your answer.':'Arrange the pieces in straight rows and columns, all facing the same way. Find the count with the long side horizontal, the count with the short side horizontal, the larger count and the unused area in that best grid.');
     const note=mixed?'Each piece has area '+area+' cm². The whole '+host+' has area '+W*H+' cm², so at most '+Math.floor(W*H/area)+' whole pieces can fit. Construct '+d.rows+' row(s) of '+Math.floor(W/a)+' pieces with long sides horizontal, followed by '+d.offset+' row(s) of '+Math.floor(W/b)+' rotated pieces. This fits '+N+' pieces, achieving the area upper bound. Unused area = '+W*H+' − '+N+' × '+area+' = '+left+' cm².':'Long side horizontal: '+Math.floor(W/a)+' columns × '+Math.floor(H/b)+' rows = '+n1+'. Short side horizontal: '+Math.floor(W/b)+' columns × '+Math.floor(H/a)+' rows = '+n2+'. The best of these two grids fits '+N+' pieces. Unused area = '+W*H+' − '+N+' × '+area+' = '+left+' cm².';
     return {points:box(0,0,W,H),tile:box(0,0,a,b),tiles,parts,prompt,note};
   }
   if(d.type==='linked-shared-height-regions'){
     const l=d.width,m=d.baseLength,r=d.length,h=d.height,W=l+m+r,A=[0,0],B=[W,0],C=[l+m*.4,-h],D0=[l,0],E=[l+m,0],H=[C[0],0],S=m*h/2,T=W*h/2;
     const intro=wording([
       'A triangular banner is divided into three triangular panels.',
       'A triangular flower bed is split into three planting sections.',
       'Three triangular regions make up a single triangular design.',
       'A pupil shades the middle of three triangles sharing one top vertex.',
       'A triangular flag is divided by two straight lines from its top corner.',
       'A designer divides a triangular sign into three parts.',
       'A triangular mosaic has three sections meeting at its upper vertex.',
       'A triangular patch of fabric is divided into three triangles along its base.'
     ]);
     return {points:[A,B,C,D0,E,H],shaded:[D0,E,C],regions:[[A,D0,C],[D0,E,C],[E,B,C]],parts:[part('a) Perpendicular height',h,'cm'),part('b) Total area',T,'cm²'),part('c) Unshaded area',T-S,'cm²')],prompt:intro+' The three base lengths, from left to right, are '+l+' cm, '+m+' cm and '+r+' cm. The shaded middle triangle has area '+S+' cm². Find the common perpendicular height, the area of the whole triangle and the combined unshaded area.',note:'All three triangles share the same perpendicular height. Height = 2 × '+S+' ÷ '+m+' = '+h+' cm. Whole base = '+l+' + '+m+' + '+r+' = '+W+' cm. Total area = '+W+' × '+h+' ÷ 2 = '+T+' cm². Unshaded area = '+T+' − '+S+' = '+(T-S)+' cm².'};
   }
   if(d.type==='linked-hexagon-triangle-mosaic'){
     const n=d.n,a=d.length,hex=Array.from({length:6},(_,i)=>exactPolar(0,0,1,i*60+d.rotation)),points=hex.slice(),pieces=[[0,1,2,3,4,5]];
     for(let i=0;i<n;i++){const j=(d.offset+i)%6,k=(j+1)%6,u=hex[j],v=hex[k];points.push([u[0]+v[0],u[1]+v[1]]);pieces.push([j,k,points.length-1])}
     const units=d.shadeHex?6:n,total=6+n,gcd=(a,b)=>b?gcd(b,a%b):a,g=gcd(units,total);
     const intro=wording([
       'A mosaic is made from a regular hexagon and equilateral triangles.',
       'A designer joins triangular tiles to the outside of a hexagonal tile.',
       'A geometric decoration combines a regular hexagon with equilateral triangles.',
       'A pattern on a card uses a hexagon and several triangular pieces.',
       'A puzzle is assembled using a regular hexagon and identical equilateral triangles.',
       'A tiled emblem has a hexagonal centre with triangular tiles attached.',
       'An artist arranges equilateral triangles around a regular hexagon.',
       'A pupil builds a flat shape from one regular hexagon and equilateral triangles.'
     ]);
     return {points,pieces,shadedPieces:d.shadeHex?[0]:pieces.slice(1).map((_,i)=>i+1),parts:[part('a) Total area',total*a,'cm²'),part('b) Shaded area',units*a,'cm²'),part('c) Simplified numerator',units/g,'number'),part('d) Simplified denominator',total/g,'number')],prompt:intro+' All edges of the individual tiles have the same length. Each small triangle has area '+a+' cm². The '+(d.shadeHex?'hexagon is':'outside triangles are')+' shaded. Find the total area, the shaded area and the shaded fraction in simplest form (give its numerator and denominator).',note:'The regular hexagon can be divided into six equilateral triangles of the same size as the outside tiles. There are '+n+' outside triangles, giving '+total+' equal area units in total. Total area = '+total+' × '+a+' = '+total*a+' cm². Shaded area = '+units+' × '+a+' = '+units*a+' cm². Shaded fraction = '+units+'/'+total+' = '+units/g+'/'+total/g+'.'};
   }
   if(d.type==='linked-overlapping-regular-shapes'){
     const a=d.angle,A=[0,0],B=[5,0],C=[5,-5],D0=[0,-5],E=exactPolar(0,0,10,a),F=exactPolar(0,0,10,a+60),P=[5,-5*Math.tan(a*D)],Q=[5/Math.tan((a+60)*D),-5],x=90+a,y=120-a;
     const intro=wording([
       'A designer overlays an equilateral triangle on a square.',
       'Two card shapes overlap, with one corner of each at A.',
       'A geometric pattern is made from a square and an equilateral triangle.',
       'A pupil places two regular shapes on top of one another at A.',
       'A square and a triangular tile overlap in a mosaic design.',
       'Two outlines in a logo share the vertex A.',
       'A square and an equilateral triangle have been drawn on the same sheet.',
       'An artist combines two regular polygons that meet at a common vertex.'
     ]);
     return {points:[A,B,C,D0,E,F,P,Q],parts:[part('a) x',x,'°'),part('b) y',y,'°')],prompt:intro+' ABCD is a square and AEF is an equilateral triangle. AE crosses BC at P; AF crosses CD at Q. Angle BAE is '+a+'°. Find x = angle APC and y = angle AQC. Give reasons for both answers.',note:'Angle ABP is 90° because ABCD is a square. Angle APB = 180° − 90° − '+a+'° = '+(90-a)+'°. Along BC, x = 180° − '+(90-a)+'° = '+x+'°. Angle EAF is 60° because AEF is equilateral. Angle BAF = '+a+'° + 60° = '+(a+60)+'°. Since QC is parallel to AB, y = 180° − '+(a+60)+'° = '+y+'°.'};
   }
   if(d.type==='linked-boundary-posts'){
     const s=d.spacing,W=s*d.cols,H=s*d.rows,P=2*(W+H),N=P/s;
     const contexts=[['A gardener marks out a rectangular vegetable plot.','posts'],['A school plans a fence around its rectangular garden.','posts'],['A park keeper is enclosing a rectangular flower bed.','stakes'],['A campsite marks the boundary of a rectangular pitch.','markers'],['A sports club marks the outside of a rectangular training area.','markers'],['A groundskeeper places small posts around a rectangular lawn.','posts'],['A community garden needs a boundary around a rectangular growing area.','stakes'],['A survey team marks out a rectangular site.','markers']];
     const [intro,item]=wording(contexts);
     return {points:rect(0,0,W,H),parts:[part('a) Perimeter',P,'m'),part('b) Number of '+item,N,'number')],prompt:intro+' The rectangle measures '+W+' m by '+H+' m. Place '+item+' every '+s+' m around the complete boundary, with one at each corner and no gaps in the spacing. Find the perimeter and the total number of '+item+' needed. Count each corner only once.',note:'Perimeter = 2 × ('+W+' + '+H+') = '+P+' m. There are '+P+' ÷ '+s+' = '+N+' equal intervals around the closed loop. The number of '+item+' equals the number of intervals because the starting point is also the finishing point.'};
   }
   if(d.type==='linked-reverse-area-percent'){
     const W=d.width,H=d.height,p=d.percent,A=W*H,S=A*p/100;
     const contexts=[['A rectangular room','carpeted'],['A rectangular garden','planted with flowers'],['A rectangular courtyard','paved'],['A rectangular allotment','used for vegetables'],['A rectangular school yard','painted'],['A rectangular display wall','covered with a mural'],['A rectangular patio','covered with tiles'],['A rectangular outdoor activity area','covered with rubber matting']];
     const [subject,verb]=wording(contexts);
     return {points:rect(0,0,W,H),shaded:rect(0,0,W*p/100,H),parts:[part('a) Whole area',A,'m²'),part('b) Missing length',H,'m'),part('c) Remaining area',A-S,'m²')],prompt:subject+' is '+W+' m wide. Exactly '+p+'% of its total area is '+verb+', covering '+S+' m². Work out (a) the total area, (b) the length of the rectangle and (c) the area that is not '+verb+'.',note:p+'% corresponds to '+S+' m². Total area = '+S+' × 100 ÷ '+p+' = '+A+' m². Length = '+A+' ÷ '+W+' = '+H+' m. Remaining area = '+A+' − '+S+' = '+(A-S)+' m².'};
   }
   if(d.type==='linked-crossed-triangles'){
     const a=d.angle,b=d.rightAngle,e=d.offset,f=a+b-e,x=180-a-b,h=3,O=[0,0],A=[-h/Math.tan(a*D),h],B=[h/Math.tan(b*D),h],unit=p=>p.map(v=>v/Math.hypot(...p)),D0=unit(B).map(v=>-3*v),C=unit(A).map(v=>-3*Math.sin(e*D)/Math.sin(f*D)*v);
     const intro=wording([
       'Two straight lines cross at O to form a pair of triangles.',
       'The lines AC and BD meet at O. The two triangles lie on opposite sides of O.',
       'A pair of triangles meets at the intersection O of two straight lines.',
       'Look at the two triangles formed by intersecting lines AC and BD.',
       'Two diagonal lines cross between the upper and lower triangles.',
       'AC and BD are straight lines. Their common point is O.',
       'The diagram contains two triangles and a pair of intersecting straight lines.',
       'Use the properties of straight lines and triangles to investigate the diagram.'
     ]);
     return {points:[A,B,C,D0,O],parts:[part('a) x',x,'°'),part('b) y',f,'°'),part('c) z',a+b,'°')],prompt:intro+' A, O, C are collinear and B, O, D are collinear. Angles OAB, ABO and ODC are '+a+'°, '+b+'° and '+e+'° respectively. Find x = angle AOB, y = angle DCO and z = angle BOC. Give reasons for your answers.',note:'Triangle AOB: x = 180° − '+a+'° − '+b+'° = '+x+'°. The vertically opposite angle DOC is also '+x+'°. Triangle DCO: y = 180° − '+x+'° − '+e+'° = '+f+'°. Along straight line AOC, z = 180° − '+x+'° = '+(a+b)+'°.'};
   }
   if(d.type==='linked-radial-fraction'){
     const n=d.n,k=d.part,step=360/n,R=5,points=Array.from({length:d.star?2*n:n},(_,i)=>exactPolar(0,0,d.star&&i%2?R*1.32:R,i*step/(d.star?2:1)+d.rotation)),stride=d.star?2:1;
     const shaded=[[0,0],...points.slice(0,k*stride+1)],gcd=(a,b)=>b?gcd(b,a%b):a,g=gcd(k,n),p=100*k/n,shape=d.star?'star-shaped design':'regular polygon';
     const intro=wording([
       'Part of this '+shape+' is shaded. The shape has rotational symmetry of order '+n+'.',
       'A designer colours a section of a '+shape+' with '+n+' identical repeating sections.',
       'Look at the shaded part of the '+shape+'. Its rotational symmetry is of order '+n+'.',
       'A pattern has '+n+' identical sections arranged around its centre. Some of the '+shape+' is shaded.',
       'This '+shape+' is built from '+n+' identical sections meeting at its centre.',
       'A section of a '+shape+' has been coloured. The whole design repeats '+n+' times in one full turn.',
       'The shaded region is part of a '+shape+' with '+n+' identical radial sections.',
       'A geometric design has rotational symmetry of order '+n+'. Part of the '+shape+' is shaded.'
     ]);
     return {points,shaded,parts:[part('a) Simplified numerator',k/g,'number'),part('b) Simplified denominator',n/g,'number'),part('c) Percentage shaded',p,'%')],prompt:intro+' Imagine or sketch equal sections from the centre. Write the shaded fraction in its simplest form by giving its numerator and denominator, then give the percentage shaded.',note:'Dividing the outline into '+n+' congruent radial sections gives '+k+' shaded sections. Fraction = '+k+'/'+n+' = '+(k/g)+'/'+(n/g)+'. Percentage = '+k+' ÷ '+n+' × 100 = '+p+'%.'};
   }
   if(d.type==='linked-parallel-equal-angles'){
     const b=d.angle,h=3,A=[0,0],B=[h/Math.tan(2*b*D),h],C=[h/Math.tan(b*D),h],given=180-2*b;
     const intro=wording([
       'Two parallel lines are crossed by the sides of a triangle.',
       'The triangle sits between two parallel lines.',
       'The diagram shows two parallel straight lines and a triangle joining them.',
       'A triangle is drawn with one vertex on the upper parallel line and its base on the lower line.',
       'Two sloping lines meet on the upper of a pair of parallel lines.',
       'The horizontal lines in the diagram are parallel.',
       'The sides of a triangle connect two parallel lines.',
       'Study the angle relationships in this triangle between parallel lines.'
     ]);
     return {points:[A,B,C],parts:[part('a) b',b,'°'),part('b) x',180-b,'°')],prompt:intro+' The two adjacent angles marked b are equal, and the lower-left interior angle is '+given+'°. Find b and the exterior angle x at the lower-right vertex. Give reasons.',note:'Co-interior angles total 180°, so 2b = 180° − '+given+'° = '+2*b+'°. Thus b = '+b+'°. The alternate interior angle at the lower-right vertex is '+b+'°. The adjacent exterior angle x = 180° − '+b+'° = '+(180-b)+'°.'};
   }
   if(d.type==='linked-hexagon-chain'){
     const n=d.n,s=d.length,N=n+d.offset,points=[],pieces=[];
     for(let i=0;i<n;i++){const ids=[];for(let j=0;j<6;j++){ids.push(points.length);points.push(exactPolar(i*Math.sqrt(3)*s,0,s,30+j*60))}pieces.push(ids)}
     const intro=wording([
       'Identical regular hexagonal tiles are joined in a straight row.',
       'A designer builds a border from a row of regular hexagons.',
       'A pattern grows by adding one regular hexagon to the end of a straight chain.',
       'A craft project uses regular hexagons fitted edge to edge in a line.',
       'A row of matching regular hexagonal pieces forms a single long shape.',
       'A mosaic maker connects regular hexagons in a straight strip.',
       'A display is made by joining identical regular hexagonal panels in a row.',
       'A pupil makes a growing pattern using identical regular hexagons.'
     ]);
     return {points,pieces,parts:[part('a) Exposed sides',4*n+2,'sides'),part('b) Current perimeter',(4*n+2)*s,'cm'),part('c) Longer row perimeter',(4*N+2)*s,'cm')],prompt:intro+' Each side is '+s+' cm. The row shown has '+n+' hexagons; consecutive tiles share exactly one whole edge. Find (a) the number of exposed sides, (b) the outside perimeter and (c) the outside perimeter of a row of '+N+' hexagons built in the same way.',note:'The first hexagon has six exposed sides. Every new hexagon adds four exposed sides: five new sides minus one formerly exposed side. For '+n+' tiles there are 6 + 4 × '+(n-1)+' = '+(4*n+2)+' exposed sides. Perimeter = '+(4*n+2)+' × '+s+' = '+(4*n+2)*s+' cm. For '+N+' tiles: (4 × '+N+' + 2) × '+s+' = '+(4*N+2)*s+' cm.'};
   }
   if(d.type==='linked-triangle-tiles'){
     const a=d.baseLength,b=d.length,c=d.hypotenuse,W=a*d.cols,H=b*d.rows,A=a*b/2,F=W*H,N=F/A,triangle=[[0,0],[a,0],[0,-b]],frame=rect(a+3,0,W,H);
     const size=a+' cm, '+b+' cm and '+c+' cm',dims=W+' cm by '+H+' cm';
     const intro=wording([
       'A puzzle maker has identical right-angled triangular pieces with sides '+size+'. The pieces must fill a rectangular tray measuring '+dims+'.',
       'A mosaic is made entirely from identical right-angled triangles. Each has side lengths '+size+'. The rectangular panel measures '+dims+'.',
       'A craft club is covering a rectangular board measuring '+dims+' with identical right-angled triangular tiles. Each tile has sides '+size+'.',
       'A rectangular display measuring '+dims+' is to be filled with identical right-angled triangular pieces. The three sides of each piece measure '+size+'.',
       'A designer uses identical right-angled triangular tiles with sides '+size+' to cover a rectangular panel measuring '+dims+'.',
       'A game board is '+dims+'. It is covered with identical right-angled triangles with side lengths '+size+'.',
       'A rectangular picture is built from identical right-angled triangular pieces with sides '+size+'. The finished picture measures '+dims+'.',
       'A workshop makes a rectangular pattern measuring '+dims+' using identical right-angled triangles. Each triangle has sides '+size+'.'
     ]);
     return {points:[...triangle,...frame],triangle,frame,parts:[part('a) Area of one triangle',A,'cm²'),part('b) Area of rectangle',F,'cm²'),part('c) Number of triangles',N,'pieces')],prompt:intro+' There are no gaps or overlaps. Find (a) the area of one triangle, (b) the area of the rectangle and (c) the number of triangles needed.',note:'Triangle area = '+a+' × '+b+' ÷ 2 = '+A+' cm². Rectangle area = '+W+' × '+H+' = '+F+' cm². Number of pieces = '+F+' ÷ '+A+' = '+N+'. Two triangles make a '+a+' cm by '+b+' cm rectangle; '+d.cols+' fit across and '+d.rows+' fit down.'};
   }
   if(d.type==='linked-wire-rectangle'){
     const w=d.width,k=d.factor,L=w*k,P=2*(w+L),A=w*L,ratio=k===2?'twice the width':k+' times the width';
     const intro=wording([
       'A '+P+' cm piece of wire is bent into a rectangle. Its length is '+ratio+'.',
       'A craft maker bends a wire measuring '+P+' cm into a rectangular frame. The length is '+ratio+'.',
       'A rectangular loop is made from '+P+' cm of wire. The length is '+ratio+'.',
       'A designer has '+P+' cm of wire to make the outline of a rectangle. The finished length is '+ratio+'.',
       'A piece of wire forms the complete boundary of a rectangle. Its total length is '+P+' cm, and the rectangle is '+ratio+' in length.',
       'A rectangular frame has a perimeter of '+P+' cm. Its length is '+ratio+'.',
       'A student uses '+P+' cm of wire to make a rectangular outline. Its length is '+ratio+'.',
       'The perimeter of a rectangular wire model is '+P+' cm. Its length is '+ratio+'.'
     ]);
     return {points:rect(0,0,L,w),parts:[part('a) Width',w,'cm'),part('b) Length',L,'cm'),part('c) Area',A,'cm²')],prompt:intro+' All the wire is used for the boundary, with no overlap. Find (a) the width, (b) the length and (c) the enclosed area.',note:'Half the perimeter = '+P+' ÷ 2 = '+(P/2)+' cm. Length + width contains '+(k+1)+' equal width parts. Width = '+(P/2)+' ÷ '+(k+1)+' = '+w+' cm. Length = '+k+' × '+w+' = '+L+' cm. Area = '+L+' × '+w+' = '+A+' cm².'};
   }
   if(d.type==='linked-pinwheel-frame'){
     const L=d.width,w=d.height,S=L+w,g=L-w,tiles=[rect(0,0,w,L),rect(w,0,L,w),rect(L,-w,w,L),rect(0,-L,L,w)],hole=rect(w,-w,g,g),size=L+' cm by '+w+' cm';
     const intro=wording([
       'Four identical rectangular tiles, each '+size+', are arranged to form a square with a square gap in the middle.',
       'A mosaic maker places four matching rectangles measuring '+size+' around an empty square.',
       'Four pieces of card, all '+size+', are turned and fitted together as shown to make a square frame.',
       'A square border is made from four identical rectangular tiles. Each tile measures '+size+'.',
       'A designer arranges four rectangular pieces, each '+size+', in a turning pattern around a square opening.',
       'Four identical tiles measuring '+size+' form the outline of a larger square, leaving a square hole.',
       'A picture frame is made of four matching rectangular strips, each '+size+', placed as shown.',
       'A pattern uses four equal-sized rectangles of '+size+'. Their outer boundary and the central opening are both squares.'
     ]);
     return {points:rect(0,0,S,S),tiles,hole,parts:[part('a) Outer perimeter',4*S,'cm'),part('b) Inner perimeter',4*g,'cm'),part('c) Empty area',g*g,'cm²')],prompt:intro+' The tiles touch along their edges without overlapping. Find (a) the perimeter of the outer square, (b) the perimeter of the empty square and (c) the area of the empty square.',note:'Outer side = '+L+' + '+w+' = '+S+' cm; outer perimeter = 4 × '+S+' = '+4*S+' cm. Inner side = '+L+' − '+w+' = '+g+' cm; inner perimeter = 4 × '+g+' = '+4*g+' cm. Empty area = '+g+' × '+g+' = '+g*g+' cm².'};
   }
   if(d.type==='linked-triangle-in-rectangle'){
     const a=d.angle,b=d.rightAngle,h=4,x=h/Math.tan(a*D),w=x+h/Math.tan(b*D);
     return {points:[[0,0],[w,0],[w,-h],[0,-h],[x,-h]],parts:[part('a) x',90-a,'°'),part('b) y',180-a-b,'°'),part('c) z',90-b,'°')],prompt:'ABCD is a rectangle and E lies on DC. Angle BAE = '+a+'° and ABE = '+b+'°. Find x = angle DAE, y = angle AEB and z = angle EBC. Give reasons for your answers.',note:'Each rectangle corner is 90°, so x = 90° − '+a+'° = '+(90-a)+'° and z = 90° − '+b+'° = '+(90-b)+'°. The angles of triangle ABE total 180°, so y = 180° − '+a+'° − '+b+'° = '+(180-a-b)+'°.'};
   }
   if(d.type==='linked-segment-ratio'){
     const a=d.width*d.factor,b=d.height*d.factor,w=a+b;
     return {points:[[0,0],[a,0],[w,0]],parts:[part('a) AB',a,'cm'),part('b) BC',b,'cm')],prompt:'A, B and C lie on a straight line. AC = '+w+' cm and AB : BC = '+d.width+' : '+d.height+'. Find AB and BC.',note:'There are '+(d.width+d.height)+' equal ratio parts. One part is '+w+' ÷ '+(d.width+d.height)+' = '+d.factor+' cm. AB = '+a+' cm and BC = '+b+' cm.'};
   }
   if(d.type==='linked-strip-length'){
     const u=d.length,n=d.n,o=d.offset,W=(n+o)*u;
     return {points:[[0,0],[W,0],[W,-1],[n*u,-1],[n*u,-2],[0,-2]],parts:[part('a) One equal section',u,'cm'),part('b) Total length',W,'cm')],prompt:'A long strip is divided into '+n+' equal sections and measures '+n*u+' cm. A second strip extends it by '+o+' more sections of the same length. Find one section length and the total end-to-end length.',note:'One section is '+n*u+' ÷ '+n+' = '+u+' cm. The total is ('+n+' + '+o+') × '+u+' = '+W+' cm.'};
   }
   if(d.type==='linked-hexagon-fraction'){
     const n=d.part,u=d.length,points=Array.from({length:6},(_,i)=>exactPolar(0,0,3,i*60+d.rotation));
     return {points,parts:[part('a) Shaded sixths',n,'sixths'),part('b) Whole area',6*u,'cm²'),part('c) Shaded area',n*u,'cm²')],prompt:'A regular hexagon is divided into six equal equilateral triangles. Each triangle has area '+u+' cm². Give the shaded fraction as a number of sixths, then find the whole area and shaded area.',note:'There are '+n+' shaded triangles out of six equal parts, so the fraction is '+n+'/6. Whole area = 6 × '+u+' = '+6*u+' cm². Shaded area = '+n+' × '+u+' = '+n*u+' cm².'};
   }
   if(d.type==='linked-curved-perimeter'){
     const w=d.width,l=d.length,c=d.circumference;
     return {points:[[0,0],[l,0],[l,-w],[0,-w]],parts:[part('a) Combined curved length',c,'cm'),part('b) Total perimeter',c+2*l,'cm')],prompt:'A circle has circumference '+c+' cm. Its two semicircular arcs are used as the curved ends of this shape. Each straight side is '+l+' cm long. Find the combined curved length and the perimeter of the new shape. The semicircles have the same radius as the original circle.',note:'Two semicircular arcs make a full circumference: '+c+' cm. Add two straight sides: '+c+' + 2 × '+l+' = '+(c+2*l)+' cm. The internal diameters are not part of the perimeter.'};
   }
   if(d.type==='linked-triangle-strip'){
     const n=d.n,l=d.length,h=l*Math.sqrt(3)/2,points=Array.from({length:n+2},(_,i)=>[i*l/2,i%2?-h:0]),pieces=Array.from({length:n},(_,i)=>[i,i+1,i+2]);
     return {points,pieces,parts:[part('a) Exposed sides',n+2,'sides'),part('b) Outside perimeter',(n+2)*l,'cm')],prompt:n+' identical equilateral triangles are joined edge to edge in a strip. Each side is '+l+' cm. Count the exposed sides and calculate the outside perimeter.',note:'The first triangle contributes three sides. Every additional triangle shares one edge and adds two new edges, increasing the outside count by one. There are '+(n+2)+' exposed sides, so perimeter = '+(n+2)+' × '+l+' = '+(n+2)*l+' cm.'};
   }
   if(d.type==='linked-mixed-tile-dimensions'){
     const k=d.factor,n=d.cols,u=d.length,w=k*u,W=n*w,H=u+w,tiles=[];
     for(let i=0;i<n;i++)tiles.push([[i*w,0],[(i+1)*w,0],[(i+1)*w,-u],[i*w,-u]]);
     for(let i=0;i<n*k;i++)tiles.push([[i*u,-u],[(i+1)*u,-u],[(i+1)*u,-H],[i*u,-H]]);
     return {points:[[0,0],[W,0],[W,-H],[0,-H]],tiles,parts:[part('a) Tile short side',u,'cm'),part('b) Overall height',H,'cm'),part('c) Overall area',W*H,'cm²')],prompt:'The large rectangle is made from identical small rectangles: every small rectangle has the same length and width, even when turned through 90°. The marked long side of one small rectangle is '+w+' cm. '+k+' short sides fit exactly along that long side. Find (a) the short side of one small rectangle, (b) the total height and (c) the area of the large rectangle.',note:'Short side = '+w+' ÷ '+k+' = '+u+' cm. Height = '+u+' + '+w+' = '+H+' cm. Width = '+n+' × '+w+' = '+W+' cm. Area = '+W+' × '+H+' = '+W*H+' cm².'};
   }
   if(d.type==='linked-parallel-triangle'){
     const a=d.angle,b=d.rightAngle,h=3,x=h/Math.tan(a*D),w=x+h/Math.tan(b*D),A=[0,0],B=[w,0],C=[x,-h];
     return {points:[A,B,C],parts:[part('a) x',a,'°'),part('b) y',b,'°'),part('c) z',180-a-b,'°')],prompt:'The two horizontal lines are parallel. The sloping sides meet at the upper line. The lower interior angles of the triangle are '+a+'° and '+b+'°. Find the two outer angles x and y at the top and the angle z between the sloping sides.',note:'Alternate interior angles are equal, so x = '+a+'° and y = '+b+'°. The angles along the upper straight line sum to 180°, so z = 180° − '+a+'° − '+b+'° = '+(180-a-b)+'°.'};
   }
   if(d.type==='linked-arc-fraction-length'){
     const a=d.length*d.part/d.n;
     return {points:[[-1,-1],[1,-1],[1,1],[-1,1]],parts:[part('a) Highlighted arc',a,'cm'),part('b) Remaining arc',d.length-a,'cm')],prompt:'The circumference of a circle is '+d.length+' cm. The highlighted arc is '+d.part+'/'+d.n+' of the circumference. Find the length of the highlighted arc and of the remaining circumference.',note:'Highlighted arc = '+d.length+' ÷ '+d.n+' × '+d.part+' = '+a+' cm. The remainder is '+d.length+' − '+a+' = '+(d.length-a)+' cm.'};
   }
   if(d.type==='linked-rectangle-square-difference'){
     const w=d.width,a=w+d.offset,b=w-d.length,A=w*w,B=a*b,gap=2;
     return {points:[[0,0],[w,0],[w,-w],[0,-w],[w+gap,0],[w+gap+a,0],[w+gap+a,-b],[w+gap,-b]],parts:[part('a) Rectangle width',a,'cm'),part('b) Rectangle height',b,'cm'),part('c) Difference of areas',Math.abs(A-B),'cm²')],prompt:'A square has side '+w+' cm. A rectangle is '+d.offset+' cm wider and '+d.length+' cm shorter than the square. Find the rectangle dimensions and the difference between the two areas.',note:'The rectangle is '+w+' + '+d.offset+' = '+a+' cm wide and '+w+' − '+d.length+' = '+b+' cm high. Square area = '+A+' cm²; rectangle area = '+B+' cm². Their difference is '+Math.abs(A-B)+' cm².'};
   }
   if(d.type==='linked-equal-area-triangle'||d.type==='linked-equal-area-parallelogram'){
     const tri=d.type==='linked-equal-area-triangle',w=d.width,h=d.height,b=d.base,A=w*h,H=(tri?2:1)*A/b,gap=3,x=w+gap,shift=tri?b/2:b/3;
     const rectangle=[[0,0],[w,0],[w,-h],[0,-h]],shape=tri?[[x,0],[x+b,0],[x+shift,-H]]:[[x,0],[x+b,0],[x+b+shift,-H],[x+shift,-H]],foot=[x+shift,0],top=[x+shift,-H],name=tri?'triangle':'parallelogram';
     return {points:[...rectangle,...shape,foot],foot,top,parts:[part('a) Rectangle area',A,'cm²'),part('b) Perpendicular height',H,'cm')],prompt:'The rectangle is '+w+' cm wide and '+h+' cm high. The '+name+' has base '+b+' cm and exactly the same area as the rectangle. Find (a) the area of the rectangle and (b) the perpendicular height h of the '+name+'.',note:'Rectangle area = '+w+' × '+h+' = '+A+' cm². '+(tri?'Triangle area = ½ × base × perpendicular height, so h = 2 × '+A+' ÷ '+b:'Parallelogram area = base × perpendicular height, so h = '+A+' ÷ '+b)+' = '+H+' cm.'};
   }
   if(d.type==='linked-equal-perimeter-shapes'){
     const l=d.length,w=3*l/4,h=l*Math.sqrt(3)/2,gap=3;
     return {points:[[0,0],[l,0],[l/2,-h],[l+gap,0],[l+gap+w,0],[l+gap+w,-w],[l+gap,-w]],parts:[part('a) Common perimeter',3*l,'cm'),part('b) Square side',w,'cm'),part('c) Square area',w*w,'cm²')],prompt:'An equilateral triangle has side '+l+' cm. A square has exactly the same perimeter as the triangle. Find their common perimeter, the square side and the area of the square.',note:'Perimeter = 3 × '+l+' = '+3*l+' cm. Square side = '+3*l+' ÷ 4 = '+w+' cm. Area = '+w+' × '+w+' = '+w*w+' cm².'};
   }
   if(d.type==='linked-nested-perimeter'){
     const w=d.width,h=w/2;
     return {points:[[0,0],[w,0],[w,-w],[0,-w]],inner:[[0,-w/4],[w,-w/4],[w,-3*w/4],[0,-3*w/4]],parts:[part('a) Square side',w,'cm'),part('b) Outer perimeter',4*w,'cm')],prompt:'A rectangle fits across a square from left edge to right edge. Its height is half its width. The rectangle has perimeter '+2*(w+h)+' cm. Find the side length and perimeter of the enclosing square.',note:'The rectangle perimeter is three times its width because its two short sides together equal one width. Square side = '+2*(w+h)+' ÷ 3 = '+w+' cm. Square perimeter = 4 × '+w+' = '+4*w+' cm.'};
   }
   if(d.type==='linked-straight-right'){
     const a=d.angle;
     return {points:[[-1,0],[0,0],[1,0],[0,-1],exactPolar(0,0,1,a)],parts:[part('a) x',90-a,'°'),part('b) x plus the right angle',180-a,'°')],prompt:'The two horizontal rays form a straight line. The vertical ray is perpendicular to them. The sloping ray makes '+a+'° with the rightward horizontal ray. Find angle x between the sloping and vertical rays, then find the angle between the sloping ray and the leftward horizontal ray.',note:'The right angle is 90°, so x = 90° − '+a+'° = '+(90-a)+'°. The second angle is 90° + x = '+(180-a)+'°.'};
   }
   if(d.type==='linked-vertical-quadrilateral'){
     const a=d.angle,h=2+6*Math.tan((90-a)*D);
     return {points:[[0,0],[6,0],[6,-h],[0,-2]],parts:[part('a) x',a,'°'),part('b) y',180-a,'°')],prompt:'ABCD has right angles at A and B. The sides meeting at C are extended to form the labelled vertically opposite angle of '+a+'°. Find x = angle BCD and y = angle CDA. Give reasons.',note:'Vertically opposite angles are equal, so x = '+a+'°. The angles of a quadrilateral total 360°, so y = 360° − 90° − 90° − '+a+'° = '+(180-a)+'°.'};
   }
   if(d.type==='linked-linear-gaps'){
     const w=d.width,g=d.length,n=d.n,W=n*w+(n-1)*g;
     return {points:[[0,0],[W,0],[W,-4],[0,-4]],blocks:Array.from({length:n},(_,i)=>[[i*(w+g),0],[i*(w+g)+w,0],[i*(w+g)+w,-4],[i*(w+g),-4]]),parts:[part('a) Total length of blocks',n*w,'cm'),part('b) Each gap',g,'cm')],prompt:'The '+n+' identical blocks are each '+w+' cm wide. The distance from the left edge of the first to the right edge of the last is '+W+' cm. All gaps are equal. Find the combined width of the blocks and the width of one gap.',note:'Blocks occupy '+n+' × '+w+' = '+n*w+' cm. The gaps occupy '+W+' − '+n*w+' = '+(n-1)*g+' cm. There are '+(n-1)+' gaps, so each is '+g+' cm.'};
   }
   if(d.type==='linked-cut-square'){
     const w=d.width,h=w/2;
     return {points:[[0,0],[w,0],[w,-w],[0,-w]],parts:[part('a) Original side',w,'cm'),part('b) New perimeter',2*(w+h),'cm')],prompt:'A square has perimeter '+4*w+' cm. It is cut in half along a line parallel to one side, forming two identical rectangles. Find the original side length and the perimeter of one of the rectangles.',note:'The original side is '+4*w+' ÷ 4 = '+w+' cm. One rectangle is '+w+' cm by '+h+' cm, so its perimeter is 2 × ('+w+' + '+h+') = '+2*(w+h)+' cm.'};
   }
   if(d.type==='linked-nested-squares'){
     const w=d.width,l=d.length,p=(w-l)/2;
     return {points:[[0,0],[w,0],[w,-w],[0,-w]],hole:[[p,-p],[p+l,-p],[p+l,-p-l],[p,-p-l]],parts:[part('a) Smaller side',l,'cm'),part('b) Shaded area',w*w-l*l,'cm²')],prompt:'A square of side '+w+' cm contains a smaller square. The larger side is '+d.factor+' times the smaller side. The region between the two squares is shaded. Find the smaller side length and the shaded area.',note:'Smaller side = '+w+' ÷ '+d.factor+' = '+l+' cm. Shaded area = '+w+'² − '+l+'² = '+(w*w-l*l)+' cm².'};
   }
   if(d.type==='linked-square-arrangement'){
     const w=d.width,l=d.length,W=w+2*l;
     return {points:[[0,0],[W,0],[W,-l],[w,-l],[w,-w],[0,-w]],pieces:[[[0,0],[w,0],[w,-w],[0,-w]],[[w,0],[w+l,0],[w+l,-l],[w,-l]],[[w+l,0],[W,0],[W,-l],[w+l,-l]]],parts:[part('a) Smaller side',l,'cm'),part('b) Total area',w*w+2*l*l,'cm²')],prompt:'One large square and two identical smaller squares are joined edge to edge as shown. The total width is '+W+' cm and the total height is '+w+' cm. Find the side length of each smaller square and the total area.',note:'The large square has side '+w+' cm. The two smaller squares occupy '+W+' − '+w+' = '+2*l+' cm across. Each side is '+l+' cm. Total area = '+w+'² + 2 × '+l+'² = '+(w*w+2*l*l)+' cm².'};
   }
   if(d.type==='linked-isosceles-two-cases'){
     const k=d.length,p=3*k+2*d.offset,l=(p-k)/2,b=p-2*k;
     const triangle=(base,side,shift)=>[[shift,0],[shift+base,0],[shift+base/2,-Math.sqrt(side*side-base*base/4)]],pieces=[triangle(k,l,0),triangle(b,k,k+3)];
     return {points:pieces.flat(),pieces,parts:[part('a) Equal side if base is '+k+' cm',l,'cm'),part('b) Base if equal side is '+k+' cm',b,'cm')],prompt:'An isosceles triangle has perimeter '+p+' cm and one side of '+k+' cm. There are two possible sets of side lengths. Find (a) each equal side if the known side is the base, and (b) the base if the known side is one of the equal sides.',note:'If the base is '+k+' cm, each equal side is ('+p+' − '+k+') ÷ 2 = '+l+' cm. If the equal sides are '+k+' cm each, the base is '+p+' − 2 × '+k+' = '+b+' cm. Both satisfy the triangle inequality.'};
   }
   if(d.type==='linked-rectangle-diagonal-angles'){
     const a=d.angle,h=6*Math.tan(a*D);
     return {points:[[0,0],[6,0],[6,-h],[0,-h]],parts:[part('a) x',90-a,'°'),part('b) y',a,'°'),part('c) z',90-a,'°')],prompt:'ABCD is a rectangle. Diagonal AC makes an angle of '+a+'° with AB. Find x = angle DAC, y = angle ACD and z = angle BCA. Give a reason for each.',note:'At A the right angle gives x = 90° − '+a+'° = '+(90-a)+'°. AB and CD are parallel, so y = '+a+'° (alternate angles). At C, z = 90° − '+a+'° = '+(90-a)+'°.'};
   }
   if(d.type==='linked-right-triangle-exterior'){
     const a=d.angle,h=6*Math.tan(a*D);
     return {points:[[0,0],[6,0],[0,-h]],parts:[part('a) x',90-a,'°'),part('b) y',180-a,'°')],prompt:'Triangle ABC is right-angled at A. Angle ABC = '+a+'°. AB is extended beyond B. Find interior angle x at C and exterior angle y at B. Show your reasoning.',note:'Triangle angles total 180°, so x = 180° − 90° − '+a+'° = '+(90-a)+'°. Angles on a straight line give y = 180° − '+a+'° = '+(180-a)+'°.'};
   }
   if(d.type==='linked-circle-fraction-angle'){
     const n=d.n,k=d.part,a=360*k/n;
     return {points:[[-1,-1],[1,-1],[1,1],[-1,1]],parts:[part('a) Shaded angle',a,'°'),part('b) Remaining angle',360-a,'°')],prompt:'The shaded sector is '+k+'/'+n+' of a full circle. Find (a) its angle at the centre and (b) the remaining angle around the centre.',note:'A full turn is 360°. Shaded angle = 360° ÷ '+n+' × '+k+' = '+a+'°. Remaining angle = 360° − '+a+'° = '+(360-a)+'°.'};
   }
   if(d.type==='linked-tiled-rectangle'){
     const w=d.width,h=d.height,W=w*d.cols,H=h*d.rows;
     return {points:[[0,0],[W,0],[W,-H],[0,-H]],parts:[part('a) Total width',W,'cm'),part('b) Total height',H,'cm'),part('c) Area',W*H,'cm²'),part('d) Perimeter',2*(W+H),'cm')],prompt:'Identical rectangles, each '+w+' cm wide and '+h+' cm high, are arranged as shown without gaps or overlaps. Find the total width, total height, area and outer perimeter.',note:'Count '+d.cols+' tiles across and '+d.rows+' tiles high. Width = '+d.cols+' × '+w+' = '+W+' cm; height = '+d.rows+' × '+h+' = '+H+' cm. Area = '+W+' × '+H+' = '+W*H+' cm²; outer perimeter = 2 × ('+W+' + '+H+') = '+2*(W+H)+' cm.'};
   }
   if(d.type==='linked-packed-circles'){
     const W=d.cols*d.width,b=W/d.rows,H=d.width+b;
     const circles=[...Array.from({length:d.cols},(_,i)=>({centre:[(i+.5)*d.width,-b-d.width/2],radius:d.width/2})),...Array.from({length:d.rows},(_,i)=>({centre:[(i+.5)*b,-b/2],radius:b/2}))];
     return {points:[[0,0],[W,0],[W,-H],[0,-H]],circles,parts:[part('a) Box width',W,'cm'),part('b) Smaller diameter',b,'cm')],prompt:'A rectangular box contains two rows of circles. All circles in the top row have diameter '+d.width+' cm. All circles in the bottom row are identical smaller circles. Each row exactly spans the box width, with no gaps between neighbours. Find the box width and the smaller diameter.',note:'The top row has '+d.cols+' circles, so the width is '+d.cols+' × '+d.width+' = '+W+' cm. The bottom row has '+d.rows+' circles, so each smaller diameter is '+W+' ÷ '+d.rows+' = '+b+' cm.'};
   }
   if(d.type==='linked-isosceles-perimeter-ratio'){
     const b=d.width*d.factor,l=d.height*d.factor,P=b+2*l,h=Math.sqrt(l*l-b*b/4);
     return {points:[[0,0],[b,0],[b/2,-h]],parts:[part('a) Base length',b,'cm'),part('b) Each equal side',l,'cm')],prompt:'An isosceles triangle has perimeter '+P+' cm. The ratio of its base to each equal side is '+d.width+':'+d.height+'. Find the length of the base and of each equal side.',note:'The perimeter is '+d.width+' + '+d.height+' + '+d.height+' = '+(d.width+2*d.height)+' equal ratio parts. Each part is '+P+' ÷ '+(d.width+2*d.height)+' = '+d.factor+' cm. Base = '+d.width+' × '+d.factor+' = '+b+' cm; each equal side = '+d.height+' × '+d.factor+' = '+l+' cm.'};
   }
   if(d.type==='linked-axes-complement'){
     const g=d.angle,a=90-g,O=[0,0],points=[exactPolar(...O,1,0),exactPolar(...O,1,90),exactPolar(...O,1,180),exactPolar(...O,1,270),exactPolar(...O,1,a),exactPolar(...O,1,a+180)];
     return {points,origin:O,parts:[part('a) x',a,'°'),part('b) y',a,'°')],prompt:'The horizontal and vertical lines are perpendicular. The sloping line makes an angle of '+g+'° with the upward vertical ray. Find the marked angles x and y. Give a reason for each.',note:'The axes meet at right angles, so x = 90° − '+g+'° = '+a+'°. Vertically opposite angles are equal, so y = '+a+'°.'};
   }
   if(d.type==='linked-right-isosceles-exterior'){
     const g=d.linkedApex,a=(180-g)/2,b=180-a;
     return {points:trianglePoints(a,a,0,0,6),parts:[part('a) x',a,'°'),part('b) y',b,'°')],prompt:'The triangle is isosceles. '+(g===90?'Its apex angle is a right angle.':'Its apex angle is '+g+'°.')+' Find the interior angle x and the exterior angle y. Show your working.',note:'The base angles are equal. x = (180° − '+g+'°) ÷ 2 = '+a+'°. The adjacent interior and exterior angles lie on a straight line, so y = 180° − '+a+'° = '+b+'°.'};
   }
   if(d.type==='linked-shaded-triangle-hole'){
     const W=d.width,H=d.height,u=d.notchWidth,v=d.notchHeight,x=(W-u)/2,y=-H+(H-v)/2,A=W*H,T=u*v/2,S=A-T;
     return {points:[[0,0],[W,0],[W,-H],[0,-H]],hole:[[x,y],[x+u,y],[x,y+v]],parts:[part('a) Rectangle area',A,'cm²'),part('b) Triangle area',T,'cm²'),part('c) Shaded area',S,'cm²')],prompt:'A right-angled triangle has been removed from a rectangle. The rectangle is '+W+' cm by '+H+' cm; the triangle has base '+u+' cm and perpendicular height '+v+' cm. Find (a) the rectangle area, (b) the triangle area and (c) the shaded area. Show your method.',note:'Rectangle = '+W+' × '+H+' = '+A+' cm². Triangle = '+u+' × '+v+' ÷ 2 = '+T+' cm². Shaded area = '+A+' − '+T+' = '+S+' cm².'};
   }
   if(d.type==='linked-rhombus-packing'){
     const g=d.angle,q=180-g,z=180-2*q,L=2.8,w=4.1,dx=L*Math.cos(q*D),dy=L*Math.sin(q*D),top=[0,-dy],bottom=[0,dy],left=[-dx,0],right=[dx,0],lt=[-w,-dy],lb=[-w,dy],lo=[-w-dx,0],rt=[w,-dy],rb=[w,dy],ro=[w+dx,0];
     const points=[top,lt,lo,lb,bottom,rb,ro,rt,left,right],pieces=[[2,1,0,8],[2,8,4,3],[0,7,6,9],[9,6,5,4],[0,9,4,8]];
     return {points,pieces,parts:[part('a) x',q,'°'),part('b) y',z,'°')],prompt:'Four identical parallelograms surround a rhombus as shown. One obtuse angle of a parallelogram is '+g+'°. Find (a) its acute angle x and (b) the top angle y of the rhombus. Explain your reasoning.',note:'Adjacent angles of a parallelogram total 180°: x = 180° − '+g+'° = '+q+'°. At the top of the rhombus, two identical acute parallelogram angles and y lie on a straight line. y = 180° − 2 × '+q+'° = '+z+'°.'};
   }
   if(d.type==='linked-isosceles'){
     const g=d.linkedApex,b=(180-g)/2,y=180-b;
     return {points:trianglePoints(b,b,0,0,6),parts:[part('a) x',b,'°'),part('b) y',b,'°'),part('c) z',y,'°')],prompt:'The two marked sides of the triangle are equal. Find (a) x, (b) y and (c) z on the straight line. Give angles in degrees. Show your working.',note:'Equal sides give equal base angles. x = y = (180° − '+g+'°) ÷ 2 = '+b+'°. Angles on a straight line sum to 180°, so z = 180° − '+b+'° = '+y+'°.'};
   }
   if(d.type==='linked-l-area'){
     const W=d.width,H=d.height,u=d.notchWidth,v=d.notchHeight,x=W-u,A=W*H-u*v,P=2*(W+H);
     return {points:[[0,0],[W,0],[W,-(H-v)],[W-u,-(H-v)],[W-u,-H],[0,-H]],parts:[part('a) x',x,'cm'),part('b) Area',A,'cm²'),part('c) Perimeter',P,'cm')],prompt:'Adjacent edges of the L-shaped figure are perpendicular. Find (a) the missing length x in cm, (b) its area in cm² and (c) its perimeter in cm. Show your working.',note:'x = '+W+' − '+u+' = '+x+' cm. Subtract the missing rectangle: area = '+W+' × '+H+' − '+u+' × '+v+' = '+A+' cm². Perimeter = '+W+' + '+(H-v)+' + '+u+' + '+v+' + '+x+' + '+H+' = '+P+' cm.'};
   }
   if(d.type==='linked-rectangle-perimeter'){
     const W=d.width,H=d.height,P=2*(W+H),A=W*H;
     return {points:[[0,0],[W,0],[W,-H],[0,-H]],parts:[part('a) AB',W,'cm'),part('b) Rectangle area',A,'cm²'),part('c) Triangle ABC area',A/2,'cm²')],prompt:'ABCD is a rectangle with perimeter '+P+' cm and BC = '+H+' cm. Its diagonal AC is drawn. Find (a) AB, (b) the area of ABCD and (c) the area of triangle ABC. Show your working.',note:'Half the perimeter is '+P+' ÷ 2 = '+(W+H)+' cm. AB = '+(W+H)+' − '+H+' = '+W+' cm. Rectangle area = '+W+' × '+H+' = '+A+' cm². The diagonal divides the rectangle into two equal-area triangles, so triangle ABC has area '+A+' ÷ 2 = '+A/2+' cm².'};
   }
   if(d.type==='linked-frame-area'){
     const W=d.width,H=d.height,t=d.length,x=W-2*t,y=H-2*t,A=W*H-x*y;
     return {points:[[0,0],[W,0],[W,-H],[0,-H]],parts:[part('a) Inner width',x,'cm'),part('b) Inner height',y,'cm'),part('c) Shaded area',A,'cm²')],prompt:'A rectangular frame is '+W+' cm wide and '+H+' cm high. The border is '+t+' cm wide on all four sides. Find (a) the inner width, (b) the inner height and (c) the shaded area of the border. Show your working.',note:'Subtract the border twice in each direction: inner width = '+W+' − 2 × '+t+' = '+x+' cm; inner height = '+H+' − 2 × '+t+' = '+y+' cm. Border area = '+W+' × '+H+' − '+x+' × '+y+' = '+A+' cm².'};
   }
   if(d.type==='linked-trapezium-area'){
     const W=d.width,H=d.height,o=d.offset,L=d.length,x=W-2*o,A=(W+x)*H/2,P=W+x+2*L,T=o*H/2;
     return {points:[[0,0],[W,0],[W-o,-H],[o,-H]],parts:[part('a) Upper base',x,'cm'),part('b) Perimeter',P,'cm'),part('c) One end triangle area',T,'cm²')],prompt:'This isosceles trapezium has area '+A+' cm², perpendicular height '+H+' cm, lower base '+W+' cm and two equal sloping sides of '+L+' cm. Find (a) the upper base, (b) the perimeter and (c) the area of one of the two end triangles shown by the dashed heights. Show your working.',note:'The sum of the parallel sides is 2 × '+A+' ÷ '+H+' = '+(W+x)+' cm, so the upper base is '+(W+x)+' − '+W+' = '+x+' cm. Perimeter = '+W+' + '+x+' + 2 × '+L+' = '+P+' cm. Equal sloping sides make the two end triangles congruent. Their horizontal base is ('+W+' − '+x+') ÷ 2 = '+o+' cm, giving area ½ × '+o+' × '+H+' = '+T+' cm².'};
   }
   if(d.type==='linked-joined-squares'){
     const S=d.length,L=d.width,A=L*L+S*S,P=4*L+2*S;
     return {points:[[0,0],[L+S,0],[L+S,-S],[L,-S],[L,-L],[0,-L]],parts:[part('a) Smaller side',S,'cm'),part('b) Combined area',A,'cm²'),part('c) Outer perimeter',P,'cm')],prompt:'The larger square has perimeter '+4*L+' cm. The smaller square has half its side length and shares one complete side with the larger square as shown. Find (a) the smaller side length, (b) the combined area and (c) the outer perimeter. Show your working.',note:'Larger side = '+4*L+' ÷ 4 = '+L+' cm. Smaller side = '+L+' ÷ 2 = '+S+' cm. Combined area = '+L+'² + '+S+'² = '+A+' cm². The shared side is counted twice in the individual perimeters but is not on the outside, so outer perimeter = '+4*L+' + '+4*S+' − '+2*S+' = '+P+' cm.'};
   }
   if(d.type==='linked-rhombus-diagonals'){
     const a=d.width,b=d.height,c=d.length,P=4*c,A=2*a*b;
     return {points:[[-a,0],[0,b],[a,0],[0,-b]],parts:[part('a) Side length',c,'cm'),part('b) Perimeter',P,'cm'),part('c) Area',A,'cm²')],prompt:'The diagonals of this rhombus are '+2*a+' cm and '+2*b+' cm long. Find (a) one side length, (b) the perimeter and (c) the area. Give a reason for using Pythagoras.',note:'The diagonals of a rhombus bisect each other at right angles. The half-diagonals are '+a+' cm and '+b+' cm. Pythagoras gives side = √('+a+'² + '+b+'²) = '+c+' cm. Perimeter = 4 × '+c+' = '+P+' cm. Area = ½ × '+2*a+' × '+2*b+' = '+A+' cm².'};
   }
   if(d.type==='linked-cyclic-angles'){
     const u=d.arcAB/2,v=d.arcBC/2,w=d.arcCD/2,x=180-u-v,y=u+v,z=180-y-w;
     const angles=[d.rotation,d.rotation+d.arcAB,d.rotation+d.arcAB+d.arcBC,d.rotation+d.arcAB+d.arcBC+d.arcCD],points=angles.map(a=>exactPolar(0,0,1,a));
     return {points,centre:[0,0],radius:1,parts:[part('a) ∠ABC',x,'°'),part('b) ∠ADC',y,'°'),part('c) ∠ACD',z,'°')],prompt:'A, B, C and D lie on a circle. Diagonal AC is drawn. Angle BAC = '+v+'°, BCA = '+u+'° and CAD = '+w+'°. Find (a) angle ABC, (b) angle ADC and (c) angle ACD. Give a reason for every step.',note:'Triangle ABC: ABC = 180° − '+v+'° − '+u+'° = '+x+'°. Opposite angles in a cyclic quadrilateral sum to 180°, so ADC = 180° − '+x+'° = '+y+'°. Triangle ACD: ACD = 180° − '+y+'° − '+w+'° = '+z+'°.'};
   }
   if(d.type==='linked-intersecting-chords'){
     const {ap,pb,cp,crossing,rotation}=d,pd=ap*pb/cp,AB=ap+pb,CD=cp+pd,P=[0,0],a=rotation,b=a+crossing;
     const points=[exactPolar(...P,ap,a),exactPolar(...P,pb,a+180),exactPolar(...P,cp,b),exactPolar(...P,pd,b+180)];
     // The signed projection of the centre onto each chord is the midpoint
     // of its endpoints. Solve the two linear projection equations.
     const u=exactPolar(0,0,1,a),v=exactPolar(0,0,1,b),m=(ap-pb)/2,n=(cp-pd)/2,den=labCross(u,v),centre=[(m*v[1]-n*u[1])/den,(u[0]*n-v[0]*m)/den],radius=labDist(centre,points[0]);
     return {points,centre,radius,crossing:P,parts:[part('a) PD',pd,'cm'),part('b) CD',CD,'cm'),part('c) AB − CD',AB-CD,'cm')],prompt:'Chords AB and CD intersect at P inside a circle. AP = '+ap+' cm, PB = '+pb+' cm and CP = '+cp+' cm. Find (a) PD, (b) the full length of CD and (c) how much longer AB is than CD. Use the intersecting chords theorem and show your working.',note:'AP × PB = CP × PD, so PD = '+ap+' × '+pb+' ÷ '+cp+' = '+pd+' cm. CD = '+cp+' + '+pd+' = '+CD+' cm. AB = '+ap+' + '+pb+' = '+AB+' cm, so AB − CD = '+(AB-CD)+' cm.'};
   }
   if(d.type==='linked-regular-polygon-reverse'){
     const n=d.n,e=360/n,a=180-e,S=180*(n-2),O=[0,0],points=[[-1,0],O,exactPolar(0,0,1,e),[1,0]];
     return {points,parts:[part('a) Exterior angle',e,'°'),part('b) Number of sides',n,'sides'),part('c) Interior angle sum',S,'°')],prompt:'One interior angle of a regular polygon is '+a+'°. Only one vertex is shown. Find (a) its exterior angle, (b) the number of sides and (c) the sum of its interior angles. Explain how the exterior angles help you find the number of sides.',note:'Interior and exterior angles at the vertex form a straight line: exterior = 180° − '+a+'° = '+e+'°. A full turn is 360°, so number of sides = 360° ÷ '+e+'° = '+n+'. The polygon can be split into '+(n-2)+' triangles: interior angle sum = '+(n-2)+' × 180° = '+S+'°.'};
   }
   if(d.type==='linked-annulus'){
     const R=d.width,r=d.length,t=R-r,A=Number((3.14*(R*R-r*r)).toFixed(2)),B=Number((2*3.14*(R+r)).toFixed(2));
     return {points:[[-R,-R],[R,-R],[R,R],[-R,R]],circles:[{radius:R},{radius:r}],parts:[part('a) Inner radius',r,'cm'),part('b) Shaded area',A,'cm²'),part('c) Total boundary length',B,'cm')],prompt:'A circular ring has outer diameter '+2*R+' cm and uniform thickness '+t+' cm. Find (a) its inner radius, (b) its shaded area and (c) the total length of its inner and outer circular boundaries. Use π = 3.14 and round to two decimal places if needed.',note:'Outer radius = '+2*R+' ÷ 2 = '+R+' cm. Inner radius = '+R+' − '+t+' = '+r+' cm. Ring area = 3.14 × ('+R+'² − '+r+'²) = '+A.toFixed(2)+' cm². Total boundary length = 2 × 3.14 × ('+R+' + '+r+') = '+B.toFixed(2)+' cm.'};
   }
   if(d.type==='linked-similar-rectangles'){
     const w=d.width,h=d.height,k=d.factor,W=w*k,H=h*k,A=W*H,gap=w*.45+1;
     return {points:[[0,0],[w,0],[w,-h],[0,-h],[w+gap,0],[w+gap+W,0],[w+gap+W,-H],[w+gap,-H]],parts:[part('a) Scale factor',k,'×'),part('b) Larger height',H,'cm'),part('c) Larger area',A,'cm²')],prompt:'The two rectangles are similar. The smaller rectangle measures '+w+' cm by '+h+' cm. The larger rectangle is '+W+' cm wide. Find (a) the enlargement scale factor from small to large, (b) the larger height and (c) the larger area. Show your working.',note:'Scale factor = '+W+' ÷ '+w+' = '+k+'. Larger height = '+h+' × '+k+' = '+H+' cm. Larger area = '+W+' × '+H+' = '+A+' cm² (also '+w*h+' × '+k+'²).'};
   }
   if(d.type==='linked-square-circle'){
     const R=d.length,L=d.width,A=Number((L*L-3.14*R*R).toFixed(2));
     return {points:[[0,0],[L,0],[L,-L],[0,-L]],parts:[part('a) Square side',L,'cm'),part('b) Circle radius',R,'cm'),part('c) Shaded area',A,'cm²')],prompt:'A circle touches all four sides of a square whose perimeter is '+4*L+' cm. The region outside the circle and inside the square is shaded. Find (a) the square side, (b) the circle radius and (c) the shaded area. Use π = 3.14 and give the area to two decimal places.',note:'Square side = '+4*L+' ÷ 4 = '+L+' cm. The diameter equals the square side, so radius = '+L+' ÷ 2 = '+R+' cm. Shaded area = '+L+'² − 3.14 × '+R+'² = '+A.toFixed(2)+' cm².'};
   }
   if(d.type==='linked-parallelogram-angles'){
     const a=d.angle,b=d.rightAngle,x=180-a,y=a-b,z=b,pts=trianglePoints(b,x,0,0,6),fourth=labSub(pts[2],pts[1]);
     return {points:[...pts,fourth],parts:[part('a) ∠ABC',x,'°'),part('b) ∠BCA',y,'°'),part('c) ∠ACD',z,'°')],prompt:'ABCD is a parallelogram with diagonal AC. Angle DAB = '+a+'° and angle BAC = '+b+'°. Find (a) x = angle ABC, (b) y = angle BCA and (c) z = angle ACD. Give a geometric reason for each answer.',note:'Adjacent angles in a parallelogram sum to 180°: ABC = 180° − '+a+'° = '+x+'°. The angles in triangle ABC sum to 180°: BCA = 180° − '+x+'° − '+b+'° = '+y+'°. AB is parallel to CD, so alternate angles BAC and ACD are equal: ACD = '+z+'°.'};
   }
   const a=d.baseLength,b=d.length,c=Math.hypot(a,b),P=a+b+c,A=a*b/2;
   return {points:[[0,0],[a,0],[0,-b]],parts:[part('a) x',c,'cm'),part('b) Perimeter',P,'cm'),part('c) Area',A,'cm²')],prompt:'Find (a) the hypotenuse x in cm, (b) the perimeter in cm and (c) the area in cm² of this right-angled triangle. Show your working.',note:'Pythagoras: x² = '+a+'² + '+b+'² = '+(a*a+b*b)+', so x = '+c+' cm. Perimeter = '+a+' + '+b+' + '+c+' = '+P+' cm. Area = ½ × '+a+' × '+b+' = '+A+' cm².'};
 }
 function pythagorasProof(points){
   const p=triangleProperties(points);if(p?.kind!=='Right-angled')return null;
   const i=p.angles.indexOf(Math.max(...p.angles)),a=labDist(points[i],points[(i+1)%3])/LAB_UNIT,b=labDist(points[i],points[(i+2)%3])/LAB_UNIT,c=labDist(points[(i+1)%3],points[(i+2)%3])/LAB_UNIT,L=a+b;
   const turn=q=>[L-q[1],q[0]],around=[[[0,0],[a,0],[0,b]]];
   for(let j=1;j<4;j++)around.push(around[j-1].map(turn));
   const centre=[[a,0],[L,a],[b,L],[0,b]],square=(x,y,s)=>[[x,y],[x+s,y],[x+s,y+s],[x,y+s]];
   const together=[[[a,0],[L,0],[a,a]],[[L,a],[a,a],[L,0]],[[0,a],[a,a],[0,L]],[[a,L],[0,L],[a,a]]];
   const small=[square(0,0,a),square(a,a,b)],fmt=v=>Number(v.toFixed(2)).toString();
   return {a,b,c,L,triangleArea:a*b/2,around,together,centre,small,steps:[
     {title:'Four congruent triangles',note:'Place four copies of the same right-angled triangle, with perpendicular sides a and b and hypotenuse c, at the corners of a square of side a + b.'},
     {title:'The first arrangement leaves c²',note:'The four hypotenuses form the central square. Its angles are 90° because the two acute angles of a right triangle add to 90°. The uncovered area is c².'},
     {title:'Rearrange the same triangles',note:'Put the same four triangles into two rectangles in an identical outer square. The uncovered regions are squares of sides a and b, with combined area a² + b².'},
     {title:'Equal remaining areas',note:'Both outer squares have the same area and contain the same four triangles. Subtract those equal triangle areas: a² + b² = c². Here '+fmt(a*a)+' + '+fmt(b*b)+' ≈ '+fmt(c*c)+' cm² (displayed values rounded). This proof applies to right-angled triangles.'}
   ]};
 }
 function shapeAreaProof(m){
   if(!m?.valid)return null;
   const n=m.n,kind=n===3?'triangle':m.quad?.kind;
   if(!['triangle','Parallelogram','Rhombus','Trapezium'].includes(kind))return null;
   const original=m.points;
   let i=n===4&&!m.quad.parallelPairs.includes(0)?1:0;
   if(n===4&&m.quad.parallelPairs.length===2&&labDist(original[(i+1)%4],original[(i+2)%4])>labDist(original[i],original[(i+1)%4]))i=(i+1)%4;
   const pts=Array.from({length:n},(_,j)=>original[(i+j)%n]),origin=pts[0],edge=labSub(pts[1],origin),b=Math.hypot(...edge),u=edge.map(x=>x/b),normal=[-u[1],u[0]],sign=Math.sign(labDot(labSub(pts[2],origin),normal));
   let p=pts.map(q=>[labDot(labSub(q,origin),u),sign*labDot(labSub(q,origin),normal)]);
   p[0]=[0,0];p[1]=[b,0];const h=p[2][1],eps=1e-8*Math.max(b,h);
   if(h<=eps)return null;
   const fmt=x=>Number((x/LAB_UNIT).toFixed(2)).toString(),area=x=>Number((x/(LAB_UNIT*LAB_UNIT)).toFixed(2)).toString(),originalArea=polygonArea(p);
   if(kind==='Parallelogram'||kind==='Rhombus'){
     if(p[3][0]<0)p=[p[1],p[0],p[3],p[2]].map(q=>[b-q[0],q[1]]);
     const s=p[3][0];if(s<-eps||s>b+eps)return null;
     const A=p[0],B=p[1],C=p[2],D=p[3],F=[s,0],cut=[A,F,D],rest=[F,B,C,D],moved=cut.map(q=>[q[0]+b,q[1]]),target=[F,[b+s,0],[b+s,h],D];
     return {kind:'parallelogram',base:b,height:h,originalArea,finalArea:polygonArea(target),copies:1,target,steps:[
       {pieces:[p],note:'Start with the parallelogram. Identify the base and perpendicular height.'},
       {pieces:[rest,cut],note:'Cut along the perpendicular height to separate a triangular piece.'},
       {pieces:[rest,moved],outline:target,note:'Slide the triangle across. The same pieces form a rectangle: A = b × h = '+area(originalArea)+' cm².'}]};
   }
   // Half-turn about the midpoint of the right sloping edge: the two
   // congruent copies share that edge and form one parallelogram.
   const C=p[2],B=p[1],mirror=q=>[B[0]+C[0]-q[0],B[1]+C[1]-q[1]],copy=p.map(mirror),shift=Math.max(...p.map(q=>q[0]))-Math.min(...p.map(q=>q[0]))+b*.24,apart=copy.map(q=>[q[0]+shift,q[1]]);
   const target=n===3?[p[0],copy[0],C,B]:[p[0],copy[3],copy[0],p[3]];
   // Boundary for triangle is A, B-copy(A), C? The shared edge B–C
   // is internal; outer boundary runs A,B,copy(A),C.
   const outer=n===3?[p[0],B,copy[0],C]:[p[0],copy[3],copy[0],p[3]];
   const top=n===3?b:labDist(p[2],p[3]),sum=n===3?b:b+top;
   return {kind:n===3?'triangle':'trapezium',base:b,otherBase:top,height:h,originalArea,finalArea:polygonArea(outer),copies:2,target:outer,steps:[
     {pieces:[p],note:'Start with one '+kind.toLowerCase()+'. Identify its parallel base'+(n===3?'':'s')+' and perpendicular height.'},
     {pieces:[p,apart],note:'Make an identical copy and turn it through 180°.'},
     {pieces:[p,copy],outline:outer,note:'Fit the two identical shapes together. The parallelogram has base '+fmt(sum)+' cm and height '+fmt(h)+' cm. Half its area gives '+(n===3?'A = ½bh':'A = ½(a + b)h')+' = '+area(originalArea)+' cm².'}]};
 }
 function shapeGeometry(d){
   const shape=d.shapeView,w=300,h=shape==='square'?300:Math.max(90,Math.min(280,d.shapeHeight||180)),theta=shape==='rectangle'||shape==='square'?90:Math.max(25,Math.min(85,d.shapeAngle||65)),base=shape==='scalene'?Math.max(20,Math.min(48,d.shapeBaseAngle||40)):Math.max(20,Math.min(75,d.shapeBaseAngle||50));
   if(shape==='trapezium')return [[0,0],[300,0],[240,-h],[65,-h]];
   if(shape==='kite')return [[0,-h],[150,0],[0,320],[-150,0]];
   if(shape==='right-triangle')return [[0,0],[300,0],[0,-h]];
   if(shape==='equilateral')return trianglePoints(60,60,0,0,300);
   if(shape==='isosceles')return trianglePoints(base,base,0,0,300);
   if(shape==='scalene')return trianglePoints(base,65,0,0,300);
   return [[0,0],[w,0],exactPolar(w,0,shape==='rhombus'?w:h,theta),exactPolar(0,0,shape==='rhombus'?w:h,theta)];
 }


 // A locus is a geometric constraint with a projection, guide and explanatory readout.
 const locusClamp=(v,a,b)=>Math.max(a,Math.min(b,v)),locusCircle=(p,o,r,previous)=>{let v=labSub(p,o),n=Math.hypot(...v);if(n<1e-7){v=labSub(previous,o);n=Math.hypot(...v)}return n<1e-7?[o[0]+r,o[1]]:labAt(o,v,r/n)};
 function locusLine(p,a,b,ray=false){const v=labSub(b,a),t=labDot(labSub(p,a),v)/labDot(v,v);return labAt(a,v,ray?Math.max(0,t):t)}
 const LOCUS_PRESETS={
   circle:{label:'Fixed distance from a point',initial:[540,220],anchors:{O:[400,220]},links:[['O','P']],project:(p,old)=>locusCircle(p,[400,220],140,old),guides:[{circle:[400,220,140]}],summary:p=>'OP = '+(labDist(p,[400,220])/40).toFixed(2)+' cm (constant)',rule:'P stays a fixed distance from O.'},
   bisector:{label:'Equal distance from two points',initial:[400,100],anchors:{A:[250,220],B:[550,220]},links:[['A','P'],['B','P'],['A','B']],project:p=>[400,locusClamp(p[1],45,395)],guides:[{line:[[400,28],[400,412]]}],summary:p=>'AP = BP = '+(labDist(p,[250,220])/40).toFixed(2)+' cm',rule:'P stays equidistant from A and B.'},
   parallel:{label:'Fixed distance from a line',initial:[400,100],anchors:{A:[170,220],B:[630,220]},links:[['A','B'],['P','F']],project:(p,old)=>[locusClamp(p[0],100,700),Math.abs(p[1]-220)<.001?(old[1]<220?100:340):p[1]<220?100:340],dependent:p=>({F:[p[0],220]}),guides:[{line:[[100,100],[700,100]]},{line:[[100,340],[700,340]]}],summary:()=> 'PF = 3.00 cm (constant)',rule:'P stays on either of two parallel lines.'},
   angleBisector:{label:'Equal distance from two intersecting lines',initial:[500,120],anchors:{O:[400,220],A:[650,220],B:[400,40]},links:[['O','A'],['O','B'],['P','F'],['P','G']],project:(p,old)=>{const o=[400,220],v=labSub(p,o),a=labAt(o,[1,-1],locusClamp((v[0]-v[1])/2,-165,165)),b=labAt(o,[1,1],locusClamp((v[0]+v[1])/2,-165,165)),da=labDist(a,p),db=labDist(b,p);return Math.abs(da-db)<.001?(labDist(old,a)<=labDist(old,b)?a:b):da<db?a:b},dependent:p=>({F:[p[0],220],G:[400,p[1]]}),guides:[{line:[[235,385],[565,55]]},{line:[[235,55],[565,385]]}],summary:p=>'PF = PG = '+(Math.abs(p[1]-220)/40).toFixed(2)+' cm',rule:'Both angle bisectors are valid loci for two intersecting lines.'},
   ellipse:{label:'Constant sum of distances (ellipse)',initial:[600,220],anchors:{A:[280,220],B:[520,220]},links:[['A','P'],['B','P']],project:(p,old)=>{let x=(p[0]-400)/200,y=(p[1]-220)/160;if(Math.hypot(x,y)<1e-7){x=(old[0]-400)/200;y=(old[1]-220)/160}const t=Math.atan2(y,x);return [400+200*Math.cos(t),220+160*Math.sin(t)]},guides:[{ellipse:[400,220,200,160]}],summary:p=>'AP + BP = '+((labDist(p,[280,220])+labDist(p,[520,220]))/40).toFixed(2)+' cm',rule:'The sum of the distances to the two foci remains constant.'},
   fixedAngle:{label:'Fixed angle at a moving point',initial:[400,100],anchors:{A:[280,220],B:[520,220]},links:[['A','B'],['A','P'],['B','P']],project:(p,old)=>{const q=locusCircle(p,[400,220],120,old);if(labDist(q,[280,220])<5||labDist(q,[520,220])<5)return locusCircle([q[0],220+(old[1]<220?-8:8)],[400,220],120,old);return q},guides:[{circle:[400,220,120]}],summary:()=> 'Angle APB = 90° (constant)',rule:'Every point on either semicircle, except A and B, makes a right angle at P.'},
   reflection:{label:'Reflection in a line',initial:[280,120],anchors:{A:[400,40],B:[400,400]},links:[['A','B'],['P','Q']],project:p=>[locusClamp(p[0],100,700),locusClamp(p[1],45,395)],dependent:p=>({Q:[800-p[0],p[1]],F:[400,p[1]]}),guides:[{line:[[400,28],[400,412]]}],summary:p=>'PF = FQ = '+(Math.abs(p[0]-400)/40).toFixed(2)+' cm',rule:'Q is the mirror image of P; the mirror line perpendicularly bisects PQ.'}
 };
 // Dynamic shapes use the same driver/dependency contract as the locus investigations.
 function constrainedShape(kind,c){
   const box=(kind==='rectangle'||kind==='areaRectangle'||kind==='perimeterRectangle');
   if(box){
     const A=[180,360],w0=240,h0=160,lo=80,hi=480,top=280;
     let project=p=>[A[0]+locusClamp(p[0]-A[0],lo,hi),A[1]-locusClamp(A[1]-p[1],lo,top)],initial=[A[0]+w0,A[1]-h0],guides=[],label='Rectangle — four right angles',rule='Opposite sides stay parallel and equal; all four angles remain right angles.';
     if(kind==='areaRectangle'){const area=c.area*1600,minW=Math.max(lo,area/top),maxW=Math.min(hi,area/lo),at=w=>[A[0]+w,A[1]-area/w];project=p=>at(locusClamp(p[0]-A[0],minW,maxW));initial=at((minW+maxW)/2);guides=[{polyline:Array.from({length:81},(_,i)=>at(minW+(maxW-minW)*i/80))}];label='Rectangle — constant area';rule='Changing the width changes the height so the area stays constant.'}
     if(kind==='perimeterRectangle'){const sum=c.perimeter*20,minW=Math.max(lo,sum-top),maxW=Math.min(hi,sum-lo),at=w=>[A[0]+w,A[1]-(sum-w)];project=p=>at(locusClamp((p[0]-A[0]+sum-(A[1]-p[1]))/2,minW,maxW));initial=at((minW+maxW)/2);guides=[{line:[at(minW),at(maxW)]}];label='Rectangle — constant perimeter';rule='Width plus height stays constant, even while the area changes.'}
     return {label,initial,anchors:{A},links:[['A','B'],['B','P'],['P','C'],['C','A']],project,dependent:p=>({B:[p[0],A[1]],C:[A[0],p[1]]}),guides,summary:p=>{const w=(p[0]-A[0])/40,h=(A[1]-p[1])/40;return 'Area = '+(w*h).toFixed(2)+' cm²   ·   Perimeter = '+(2*(w+h)).toFixed(2)+' cm'},rule,shape:['A','B','P','C'],rightCorners:['A','B','P','C']};
   }
   if(kind==='isosceles'){
     const A=[400-20*c.base,350],B=[400+20*c.base,350],at=y=>[400,y];return {label:'Isosceles triangle — equal sides',initial:at(130),anchors:{A,B},links:[['A','B'],['A','P'],['B','P']],project:p=>at(locusClamp(p[1],60,300)),guides:[{line:[at(60),at(300)]}],summary:p=>'AP = BP = '+(labDist(A,p)/40).toFixed(2)+' cm',rule:'The apex moves along the perpendicular bisector; the two sides stay equal.',shape:['A','B','P'],equalEdges:[['A','P'],['B','P']]};
   }
   if(kind==='rhombus'){
     const l=c.side*40,A=[260,245],B=[260+l,245],at=t=>[B[0]+l*Math.cos(t*D),B[1]-l*Math.sin(t*D)];return {label:'Rhombus — four equal sides',initial:at(65),anchors:{A,B},links:[['A','B'],['B','P'],['P','C'],['C','A']],project:p=>at(locusClamp(Math.atan2(B[1]-p[1],p[0]-B[0])/D,25,155)),dependent:p=>({C:labAt(A,labSub(p,B),1)}),guides:[{polyline:Array.from({length:81},(_,i)=>at(25+130*i/80))}],summary:p=>'All sides = '+(l/40).toFixed(2)+' cm   ·   Angle ABP = '+(180-labAngle(B,p)).toFixed(0)+'°',rule:'All four sides remain equal as the angles change.',shape:['A','B','P','C'],equalEdges:[['A','B'],['B','P'],['P','C'],['C','A']]};
   }
   if(kind==='rightTriangle'){
     const A=[230,350],B=[230+c.base*40,350],at=y=>[230,y];return {label:'Right-angled triangle',initial:at(130),anchors:{A,B},links:[['A','B'],['A','P'],['B','P']],project:p=>at(locusClamp(p[1],60,300)),guides:[{line:[at(60),at(300)]}],summary:p=>'Angle BAP = 90°   ·   BP = '+(labDist(B,p)/40).toFixed(2)+' cm',rule:'The right angle is preserved as the height and hypotenuse change.',shape:['A','B','P'],rightCorners:['A']};
   }
 }
 const SHAPE_DEFAULTS={rectangle:{},areaRectangle:{area:20},perimeterRectangle:{perimeter:24},isosceles:{base:6},rhombus:{side:4},rightTriangle:{base:6}};
 for(const [kind,c] of Object.entries(SHAPE_DEFAULTS))LOCUS_PRESETS[kind]=constrainedShape(kind,c);
 // Circle relationships use exact vector geometry, not visually estimated contacts.
 function tangentContacts(o,p,r){const v=labSub(p,o),d2=labDot(v,v);if(d2<=r*r)return [];const f=r*r/d2,k=r*Math.sqrt(d2-r*r)/d2,b=labAt(o,v,f),n=[-v[1],v[0]];return [labAt(b,n,k),labAt(b,n,-k)]}
 function circleContacts(a,b,r,s){const v=labSub(b,a),d=Math.hypot(...v);if(d<1e-8||d>r+s||d<Math.abs(r-s))return [];const x=(r*r-s*s+d*d)/(2*d),h=Math.sqrt(Math.max(0,r*r-x*x)),u=v.map(n=>n/d),m=labAt(a,u,x),n=[-u[1],u[0]];return [labAt(m,n,h),labAt(m,n,-h)]}
 function circleRelationship(kind,c){
   const O=[400,220],r=40*c.radius;
   if(kind==='tangent'){
     const ends=p=>{const v=labSub(p,O).map(n=>n/r),t=[-v[1],v[0]];return {A:labAt(p,t,120),B:labAt(p,t,-120)}};
     return {label:'Tangent at a point on a circle',initial:[400+r,220],anchors:{O},links:[['O','P'],['A','B']],project:(p,old)=>locusCircle(p,O,r,old),dependent:ends,guides:[{circle:[...O,r]}],objects:()=>[{circle:[...O,r]}],rightTriples:[['O','P','A']],summary:()=> 'OP = '+c.radius.toFixed(1)+' cm   ·   Radius meets tangent at 90°',rule:'Drag P around the circle. The tangent remains perpendicular to OP.',hiddenPoints:['A','B']};
   }
   if(kind==='externalTangents'){
     const initial=[400+Math.min(175,r+65),220],project=(p,old)=>{const v=labSub(p,O),d=Math.hypot(...v);return locusCircle(p,O,locusClamp(d,r+25,175),old)},dependent=p=>{const [T,U]=tangentContacts(O,p,r);return {T,U}};
     return {label:'Two tangents from an external point',initial,anchors:{O},links:[['O','T'],['O','U'],['P','T'],['P','U']],project,dependent,guides:[{circle:[...O,r+25]},{circle:[...O,175]}],objects:()=>[{circle:[...O,r]}],rightTriples:[['O','T','P'],['O','U','P']],equalEdges:[['P','T'],['P','U']],summary:p=>'PT = PU = '+(Math.sqrt(labDot(labSub(p,O),labSub(p,O))-r*r)/40).toFixed(2)+' cm',rule:'The two tangent lengths from the same external point are equal.'};
   }
   if(kind==='circleChord'){
     const at=y=>[400,y],project=p=>at(locusClamp(p[1],220-r+5,220+r-5)),dependent=p=>{const dx=Math.sqrt(r*r-(p[1]-220)**2);return {A:[400-dx,p[1]],B:[400+dx,p[1]]}};
     return {label:'Chord and perpendicular bisector',initial:at(220-r/2),anchors:{O},links:[['O','A'],['O','B'],['O','P'],['A','B']],project,dependent,guides:[{line:[at(220-r+5),at(220+r-5)]}],objects:()=>[{circle:[...O,r]}],equalEdges:[['P','A'],['P','B']],rightTriples:[['O','P','B']],summary:p=>'AP = PB = '+(Math.sqrt(r*r-(p[1]-220)**2)/40).toFixed(2)+' cm',rule:'The perpendicular from the centre bisects every chord.'};
   }
   if(kind==='circleIntersection'||kind==='circleTangency'||kind==='internalTangency'){
     const s=40*c.secondRadius,min=Math.abs(r-s)+12,max=r+s-12,touch=kind!=='circleIntersection',internal=kind==='internalTangency',d=internal?Math.abs(r-s):r+s,initial=[400+(touch?d:(min+max)/2),220],project=(p,old)=>{const v=labSub(p,O),dist=Math.hypot(...v),angle=Math.atan2(v[1],v[0]),range=touch?d:locusClamp(dist,min,max),t=dist<1e-8?Math.atan2(old[1]-220,old[0]-400):angle;return [400+range*Math.cos(t),220+range*Math.sin(t)]},dependent=p=>{if(touch){const v=labSub(p,O),len=Math.hypot(...v);return {T:labAt(O,v,(internal&&s>r?-r:r)/len)}}const [T,U]=circleContacts(O,p,r,s);return {T,U}};
     return {label:touch?(internal?'Internally tangent circles':'Externally tangent circles'):'Intersection of two circles',initial,anchors:{O},links:touch?[['O','P'],['O','T'],['P','T']]:[['O','T'],['P','T'],['O','U'],['P','U']],project,dependent,guides:touch?[{circle:[...O,d]}]:[{circle:[...O,min]},{circle:[...O,max]}],objects:p=>[{circle:[...O,r]},{circle:[...p,s]}],summary:p=>touch?'OP = '+(labDist(O,p)/40).toFixed(2)+' cm   ·   '+(internal?'Internal':'External')+' tangency':'OT = OU = '+c.radius.toFixed(1)+' cm   ·   PT = PU = '+c.secondRadius.toFixed(1)+' cm',rule:touch?'The centres and the single contact point remain collinear.':'Both intersection points remain on both circles as P moves.'};
   }
 }
 const RELATION_DEFAULTS={tangent:{radius:3},externalTangents:{radius:2.5},circleChord:{radius:3.5},circleIntersection:{radius:2,secondRadius:1.5},circleTangency:{radius:2,secondRadius:1},internalTangency:{radius:3,secondRadius:1.5}};
 for(const [kind,c] of Object.entries(RELATION_DEFAULTS))LOCUS_PRESETS[kind]=circleRelationship(kind,c);
 const LOCUS_PARAMETERS={
   circle:[['radius','Radius (cm)',1,4,.5,3.5]],
   bisector:[['separation','Distance AB (cm)',2,12,.5,7.5]],
   parallel:[['distance','Perpendicular distance (cm)',1,4,.5,3]],
   angleBisector:[['angle','Angle between lines (°)',30,150,15,90]],
   ellipse:[['major','Semi-major axis (cm)',3,6,.5,5],['minor','Semi-minor axis (cm)',1,4,.5,4]],
   fixedAngle:[['diameter','Diameter AB (cm)',2,8,.5,6]],
   reflection:[['axis','Mirror x-position (cm)',8,12,.5,10]],
   rectangle:[],areaRectangle:[['area','Area (cm²)',6,36,2,20]],perimeterRectangle:[['perimeter','Perimeter (cm)',10,34,2,24]],isosceles:[['base','Base AB (cm)',2,10,.5,6]],rhombus:[['side','Side length (cm)',2,4.5,.5,4]],rightTriangle:[['base','Base AB (cm)',2,10,.5,6]],
   tangent:[['radius','Radius (cm)',1,3.5,.5,3]],externalTangents:[['radius','Radius (cm)',1,3,.5,2.5]],circleChord:[['radius','Radius (cm)',1,4,.5,3.5]],circleIntersection:[['radius','Radius O (cm)',1,2,.5,2],['secondRadius','Radius P (cm)',1,1.5,.5,1.5]],circleTangency:[['radius','Radius O (cm)',1.5,2,.5,2],['secondRadius','Radius P (cm)',.5,1,.5,1]],internalTangency:[['radius','Outer radius (cm)',2.5,4,.5,3],['secondRadius','Inner radius (cm)',.5,2,.5,1.5]]
 };
 function locusParameters(kind,values={}){const out={};for(const [id,,min,max,step,initial] of LOCUS_PARAMETERS[kind]||[]){const v=Number(values[id]);out[id]=Number.isFinite(v)?locusClamp(Math.round((v-min)/step)*step+min,min,max):initial}if(kind==='ellipse')out.minor=Math.min(out.minor,out.major-.5);return out}
 function locusPreset(kind,values){
   const base=LOCUS_PRESETS[kind]||LOCUS_PRESETS.circle;if(!values)return base;const c=locusParameters(kind,values),o=[400,220];if(Object.hasOwn(SHAPE_DEFAULTS,kind))return constrainedShape(kind,c);if(Object.hasOwn(RELATION_DEFAULTS,kind))return circleRelationship(kind,c);
   if(kind==='circle'){const r=40*c.radius;return {...base,initial:[400+r,220],project:(p,old)=>locusCircle(p,o,r,old),guides:[{circle:[...o,r]}],summary:p=>'OP = '+(labDist(p,o)/40).toFixed(2)+' cm (constant)'}}
   if(kind==='bisector'){const A=[400-20*c.separation,220],B=[400+20*c.separation,220];return {...base,anchors:{A,B},summary:p=>'AP = BP = '+(labDist(p,A)/40).toFixed(2)+' cm'}}
   if(kind==='parallel'){const d=40*c.distance;return {...base,initial:[400,220-d],project:(p,old)=>[locusClamp(p[0],100,700),220+(p[1]===220?(old[1]<220?-d:d):p[1]<220?-d:d)],guides:[{line:[[100,220-d],[700,220-d]]},{line:[[100,220+d],[700,220+d]]}],summary:()=> 'PF = '+c.distance.toFixed(2)+' cm (constant)'}}
   if(kind==='angleBisector'){const t=c.angle,exact=(r,a)=>[o[0]+r*Math.cos(a*D),o[1]-r*Math.sin(a*D)],u=exact(155,t),a=exact(165,t/2),b=exact(165,t/2+90),neg=q=>labAt(o,labSub(o,q),1),foot=(p,q)=>locusLine(p,o,q),clamped=(p,q)=>{const v=labSub(q,o),f=locusClamp(labDot(labSub(p,o),v)/labDot(v,v),-1,1);return labAt(o,v,f)};return {...base,initial:exactPolar(...o,120,t/2),anchors:{O:o,A:[650,220],B:u},project:(p,old)=>{const x=clamped(p,a),y=clamped(p,b),dx=labDist(x,p),dy=labDist(y,p);return Math.abs(dx-dy)<.001?(labDist(old,x)<=labDist(old,y)?x:y):dx<dy?x:y},dependent:p=>({F:foot(p,[650,220]),G:foot(p,u)}),guides:[{line:[neg(a),a]},{line:[neg(b),b]}],summary:p=>'PF = PG = '+(labDist(p,foot(p,u))/40).toFixed(2)+' cm'}}
   if(kind==='ellipse'){const a=40*c.major,b=40*c.minor,f=Math.sqrt(a*a-b*b),A=[400-f,220],B=[400+f,220];return {...base,initial:[400+a,220],anchors:{A,B},project:(p,old)=>{let x=(p[0]-400)/a,y=(p[1]-220)/b;if(Math.hypot(x,y)<1e-7){x=(old[0]-400)/a;y=(old[1]-220)/b}const t=Math.atan2(y,x);return [400+a*Math.cos(t),220+b*Math.sin(t)]},guides:[{ellipse:[400,220,a,b]}],summary:p=>'AP + BP = '+((labDist(p,A)+labDist(p,B))/40).toFixed(2)+' cm'}}
   if(kind==='fixedAngle'){const r=20*c.diameter,A=[400-r,220],B=[400+r,220];return {...base,initial:[400,220-r],anchors:{A,B},project:(p,old)=>{const q=locusCircle(p,o,r,old);if(Math.min(labDist(q,A),labDist(q,B))<5)return locusCircle([q[0],220+(old[1]<220?-8:8)],o,r,old);return q},guides:[{circle:[400,220,r]}]}}
   if(kind==='reflection'){const x=40*c.axis;return {...base,initial:[x-120,120],anchors:{A:[x,40],B:[x,400]},project:p=>[locusClamp(p[0],Math.max(100,2*x-700),Math.min(700,2*x-100)),locusClamp(p[1],45,395)],dependent:p=>({Q:[2*x-p[0],p[1]],F:[x,p[1]]}),guides:[{line:[[x,28],[x,412]]}],summary:p=>'PF = FQ = '+(Math.abs(p[0]-x)/40).toFixed(2)+' cm'}}
   return base;
 }
 function locusInitial(kind='circle',params){const k=Object.hasOwn(LOCUS_PRESETS,kind)?kind:'circle',p=locusPreset(k,params);return {kind:k,...(params?{params:locusParameters(k,params)}:{}),p:p.initial.slice(),traceNames:[],traces:{},showLocus:false}}
 function locusProject(kind,p,previous,params){const preset=locusPreset(kind,params);return preset.project(p,previous||preset.initial)}
 function locusPoints(state){const preset=locusPreset(state.kind,state.params),p=locusProject(state.kind,state.p||preset.initial,state.p||preset.initial,state.params),anchor=Object.values(preset.anchors)[0];return {...preset.anchors,P:p,M:labAt(anchor,labSub(p,anchor),.5),...(preset.dependent?preset.dependent(p):{})}}
 function traceParts(points){const parts=[];let part=[];for(const p of points||[]){if(p===null){if(part.length>1)parts.push(part);part=[]}else part.push(p)}if(part.length>1)parts.push(part);return parts}
 function traceAdd(state,name,p,old){
   if(!state.traceNames?.includes(name))return;
   state.traces=state.traces||{};const path=state.traces[name]||(state.traces[name]=[]),last=path.at(-1);
   if(labDist(p,last||old)<.35)return;
   if(!last)path.push(old.slice());
   // Bounded rolling history: never silently stop recording new movement.
   if(path.length>=6000)path.splice(0,path.length-5500);
   path.push(p.slice());
 }
 function traceBreakPoint(state,name){const path=state.traces?.[name];if(path?.length&&path.at(-1)!==null)path.push(null)}
 // Never join disconnected branches or large angular jumps with a fictitious chord.
 function traceBreak(state){for(const name of state.traceNames||[])traceBreakPoint(state,name)}
 function locusTraceMove(state,target){
   const preset=locusPreset(state.kind,state.params),old=locusPoints(state),end=preset.project(target,old.P),kind=state.kind;
   const angular=['circle','ellipse','fixedAngle','tangent','externalTangents','circleIntersection','circleTangency','internalTangency','rhombus'].includes(kind);
   const origin=kind==='rhombus'?preset.anchors.B:[400,220],u=labSub(old.P,origin),v=labSub(end,origin);
   // For ellipse compare normalized parameter directions, not physical polar angles.
   if(kind==='ellipse'){const [, ,a,b]=preset.guides[0].ellipse;u[0]/=a;u[1]/=b;v[0]/=a;v[1]/=b}
   const ambiguous=angular&&labDot(u,v)<-1e-7*Math.hypot(...u)*Math.hypot(...v);
   const switched=kind==='parallel'&&old.P[1]!==end[1]||kind==='fixedAngle'&&(old.P[1]-220)*(end[1]-220)<0;
   let crossed=false;
   if(kind==='angleBisector'){
     const onFirst=p=>{const [a,b]=preset.guides[0].line;return Math.abs(labCross(labSub(b,a),labSub(p,a)))/labDist(a,b)<1e-6};
     crossed=labDist(old.P,[400,220])>1e-6&&labDist(end,[400,220])>1e-6&&onFirst(old.P)!==onFirst(end);
   }
   if(ambiguous||switched||crossed){traceBreak(state);state.p=end;return}
   if(!state.traceNames?.length){state.p=end;return}
   // Reproject intermediate driver positions, then resolve every dependent point
   // on that same constraint. Only bridge locally unambiguous motion.
   const steps=Math.max(1,Math.min(160,Math.ceil(labDist(old.P,end)/4)));let previous=old;
   for(let i=1;i<=steps;i++){
     const p=i===steps?end:preset.project(labAt(old.P,labSub(end,old.P),i/steps),previous.P);
     const next=locusPoints({...state,p});
     for(const name of state.traceNames)if(previous[name]&&next[name])traceAdd(state,name,next[name],previous[name]);
     previous=next;
   }
   state.p=end;
 }
 function traceToggle(state,name){
   state.traceNames=state.traceNames||[];state.traces=state.traces||{};
   if(state.traceNames.includes(name)){state.traceNames=state.traceNames.filter(n=>n!==name);const path=state.traces[name];if(path?.length&&path.at(-1)!==null)path.push(null)}
   else state.traceNames.push(name)
 }

// Acyclic construction graph: each node depends only on earlier named points.
 const CUSTOM_OPERATIONS={
  free:{label:'Free point',refs:[],place:true},
  onLine:{label:'Point on segment',refs:['Endpoint A','Endpoint B'],place:true},
  onCircle:{label:'Point on circle',refs:['Centre','Radius point'],place:true},
  midpoint:{label:'Midpoint',refs:['Point A','Point B']},
  ratio:{label:'Divide a segment in a ratio',refs:['Endpoint A','Endpoint B'],values:[.2,.25,1/3,.4,.5,.6,2/3,.75,.8]},
  foot:{label:'Perpendicular foot',refs:['Point P','Line A','Line B']},
  reflection:{label:'Reflect point in line',refs:['Point P','Line A','Line B']},
  parallel:{label:'Parallel direction point',refs:['Through P','Line A','Line B'],values:[1,2,3,4,5]},
  perpendicular:{label:'Perpendicular direction point',refs:['Through P','Line A','Line B'],values:[1,2,3,4,5]},
  angle:{label:'Fixed angle and length ratio',refs:['Vertex','Reference point'],values:[30,45,60,90,120,135,150,-30,-45,-60,-90]},
  distance:{label:'Fixed distance from point',refs:['Centre','Direction point'],values:[1,2,3,4,5]},
  lineIntersection:{label:'Intersection of two lines',refs:['Line 1 A','Line 1 B','Line 2 A','Line 2 B']},
  lineCircle:{label:'Line–circle intersection',refs:['Line A','Line B','Centre','Radius point'],branches:true},
  circleCircle:{label:'Circle–circle intersection',refs:['Centre 1','Radius point 1','Centre 2','Radius point 2'],branches:true},
  tangentContact:{label:'Tangent contact from external point',refs:['External point','Centre','Radius point'],branches:true},
  tangentDirection:{label:'Tangent direction at circle point',refs:['Centre','Contact point'],values:[1,2,3,4,5]},
  segment:{label:'Join points (segment)',refs:['Point A','Point B'],object:true},
  line:{label:'Draw straight line',refs:['Point A','Point B'],object:true},
  circle:{label:'Draw circle',refs:['Centre','Radius point'],object:true}
 };
 function customBounds(st,pad=24,fitOnly=false){let x=fitOnly?Infinity:0,y=fitOnly?Infinity:0,right=fitOnly?-Infinity:800,bottom=fitOnly?-Infinity:440;const include=(p,r=0)=>{if(!p||!p.every(Number.isFinite))return;x=Math.min(x,p[0]-r-pad);y=Math.min(y,p[1]-r-pad);right=Math.max(right,p[0]+r+pad);bottom=Math.max(bottom,p[1]+r+pad)};const {points}=customResolve(st);Object.values(points).forEach(p=>include(p));for(const o of st.objects||[])if(o.op==='circle'){const [a,b]=o.refs.map(n=>points[n]);if(a&&b)include(a,labDist(a,b))}for(const trail of Object.values(st.traces||{}))for(const p of trail)include(p);return Number.isFinite(x)?[x,y,right-x,bottom-y]:[0,0,800,440]}
 function locusFitBounds(st){
   const preset=locusPreset(st.kind,st.params),points=locusPoints(st);let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
   const include=(p,rx=0,ry=rx)=>{if(!p||!p.every(Number.isFinite))return;x=Math.min(x,p[0]-rx-40);y=Math.min(y,p[1]-ry-40);right=Math.max(right,p[0]+rx+40);bottom=Math.max(bottom,p[1]+ry+40)};
   Object.values(points).forEach(p=>include(p));for(const trail of Object.values(st.traces||{}))for(const p of trail)include(p);
   for(const g of [...(st.showLocus?preset.guides:[]),...(preset.objects?.(points.P)||[])]){if(g.circle)include(g.circle.slice(0,2),g.circle[2]);else if(g.ellipse)include(g.ellipse.slice(0,2),g.ellipse[2],g.ellipse[3]);else for(const p of g.polyline||g.line||[])include(p)}
   return Number.isFinite(x)?[x,y,right-x,bottom-y]:[0,0,800,440];
 }
 function fitGeometryBounds(bounds,width,height){const [x,y,w,h]=bounds,ratio=Math.max(1,width)/Math.max(1,height),nw=Math.max(w,h*ratio),nh=Math.max(h,w/ratio);return [x-(nw-w)/2,y-(nh-h)/2,nw,nh]}
 function customInitial(){return {kind:'custom',nodes:[],objects:[],nextId:0,traceNames:[],traces:{},grid:true}}
 function customName(i){let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s}
 function customLineCircle(a,b,o,r){const v=labSub(b,a),w=labSub(a,o),aa=labDot(v,v);if(aa<1e-10||r<1e-8)return [];const bb=2*labDot(v,w),cc=labDot(w,w)-r*r,disc=bb*bb-4*aa*cc;if(disc< -1e-7)return [];const h=Math.sqrt(Math.max(0,disc));return [labAt(a,v,(-bb+h)/(2*aa)),labAt(a,v,(-bb-h)/(2*aa))]}
 function customResolve(st){
   const p=Object.create(null),invalid=[];
   const norm=v=>{const d=Math.hypot(...v);return d>1e-8?v.map(x=>x/d):null},rot=(v,t)=>[v[0]*Math.cos(t*D)+v[1]*Math.sin(t*D),-v[0]*Math.sin(t*D)+v[1]*Math.cos(t*D)],valid=q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite);
   for(const n of st.nodes||[]){
     const spec=CUSTOM_OPERATIONS[n.op],refs=(n.refs||[]).map(id=>p[id]),[a,b,c,d]=refs;let q=null;
     if(!spec||spec.object||refs.length!==spec.refs.length||refs.some(v=>!v)){invalid.push(n.id);continue}
     const v=a&&b?labSub(b,a):null,u=v?norm(v):null,val=Number(n.value)||1,branch=n.branch===1?1:0;
     if(n.op==='free')q=n.at;
     else if(n.op==='onLine'&&u&&valid(n.at))q=labAt(a,v,locusClamp(labDot(labSub(n.at,a),v)/labDot(v,v),0,1));
     else if(n.op==='onCircle'&&u&&valid(n.at))q=locusCircle(n.at,a,labDist(a,b),b);
     else if(n.op==='midpoint')q=labAt(a,v,.5);
     else if(n.op==='ratio')q=labAt(a,v,val);
     else if((n.op==='foot'||n.op==='reflection')&&labDist(b,c)>1e-8){const f=locusLine(a,b,c);q=n.op==='foot'?f:labAt(a,labSub(f,a),2)}
     else if(n.op==='parallel'||n.op==='perpendicular'){const dir=norm(labSub(c,b));if(dir)q=labAt(a,n.op==='parallel'?dir:rot(dir,90),40*val)}
     else if(n.op==='angle'&&u)q=labAt(a,rot(v,val),1);
     else if(n.op==='distance'&&u)q=labAt(a,u,40*val);
     else if(n.op==='lineIntersection'&&u){const w=labSub(d,c),den=labCross(v,w);if(Math.abs(den)>1e-8)q=labAt(a,v,labCross(labSub(c,a),w)/den)}
     else if(n.op==='lineCircle')q=customLineCircle(a,b,c,labDist(c,d))[branch];
     else if(n.op==='circleCircle'&&labDist(a,b)>1e-8&&labDist(c,d)>1e-8)q=circleContacts(a,c,labDist(a,b),labDist(c,d))[branch];
     else if(n.op==='tangentContact'&&labDist(b,c)>1e-8)q=tangentContacts(b,a,labDist(b,c))[branch];
     else if(n.op==='tangentDirection'&&u)q=labAt(b,rot(u,90),40*val);
     if(valid(q)&&q.every(x=>Math.abs(x)<1e6))p[n.id]=q.slice();else invalid.push(n.id);
   }
   return {points:p,invalid};
 }
 function customAppend(st,op,refs=[],options={}){
   const spec=CUSTOM_OPERATIONS[op];if(!spec||refs.length!==spec.refs.length||refs.some(id=>!st.nodes.some(n=>n.id===id))||new Set(refs).size!==refs.length)throw Error('Choose distinct existing points for this relationship.');
   if(spec.object){st.objects.push({op,refs:refs.slice()});return null}
   if(st.nodes.length>=80)throw Error('This workspace supports up to 80 points.');
   const id=customName(st.nextId++),node={id,op,refs:refs.slice()};if(spec.place){if(!Array.isArray(options.at)||!options.at.every(Number.isFinite))throw Error('Choose a location.');node.at=options.at.slice()}if(spec.values)node.value=spec.values.includes(Number(options.value))?Number(options.value):spec.values[0];if(spec.branches)node.branch=options.branch===1?1:0;
   st.nodes.push(node);return id;
 }
 function customMove(st,id,p){
   const n=st.nodes.find(n=>n.id===id);if(!n||!CUSTOM_OPERATIONS[n.op]?.place||!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return false;
   const names=st.traceNames||[],old=customResolve(st).points,from=n.at.slice();n.at=p.slice();const end=customResolve(st).points;
   if(!names.length)return true;
   // For a constrained driver on a circle interpolate between resolved points,
   // not raw cursor positions (which can pass through the circle centre).
   let startAt=from,endAt=p;
   if(n.op==='onCircle'&&old[id]&&end[id]&&old[n.refs[0]]){
     const o=old[n.refs[0]],u=labSub(old[id],o),v=labSub(end[id],o);
     if(labDot(u,v)<-1e-7*Math.hypot(...u)*Math.hypot(...v)){traceBreak(st);return true}
     startAt=old[id];endAt=end[id];
   }
   const resolveAt=t=>{n.at=labAt(startAt,labSub(endAt,startAt),t);return customResolve(st).points};
   let budget=256;
   // Adaptive midpoint checks detect curved dependents and undefined/singular
   // relationships; unresolved intervals are gaps, never long fictitious chords.
   function visit(t0,a,t1,b,depth){
     const tm=(t0+t1)/2,mid=budget>0?(budget--,resolveAt(tm)):null;
     const needs=names.some(name=>{const x=a[name],y=b[name],m=mid?.[name];if(!x&&!y&&!m)return false;if(!x||!y||!m)return true;return labDist(x,y)>8||labDist(m,labAt(x,labSub(y,x),.5))>.2});
     if(needs&&mid&&depth<9&&budget>0){visit(t0,a,tm,mid,depth+1);visit(tm,mid,t1,b,depth+1);return}
     for(const name of names){
       const x=a[name],y=b[name],m=mid?.[name];
       if(!x||!y||!m||labDist(x,y)>8||labDist(m,labAt(x,labSub(y,x),.5))>.2)traceBreakPoint(st,name);
       else traceAdd(st,name,y,x);
     }
   }
   try{
     const steps=Math.max(1,Math.min(32,Math.ceil(labDist(startAt,endAt)/16)));let a=old;
     for(let i=1;i<=steps;i++){const b=i===steps?end:resolveAt(i/steps);visit((i-1)/steps,a,i/steps,b,0);a=b}
   }finally{n.at=p.slice()}
   return true;
 }
 const model={linePairGeometry,calibratedGeometry,basicAreaProgress,basicAreaGraphic,measurementEnrichment,transformationInvestigation,shapeMeasureProgress,shapeMeasureModel,shapeMeasureGraphic,shapeMeasureNote,shapeReferenceGraphic,linkedGeometry,basicAreaModel,geometryReasoning,reasoningDrawingTask,reasoningDrawingCheck,GEOMETRY_REASONING,areaComparison,pythagorasProof,polygonFormulaProof,circleTheoremModel,circleTheoremMove,triangleFamilyModel,triangleFamilyExample,quadrilateralFamilyModel,reflectionInvestigation,rotationInvestigation,shapeAreaProof,shapeTeachingReference,shapeSymmetry,transversalModel,protractorReading,utensilAlignment,squareGeometry,isLabArc,labArcContains,labCircleExtents,labContentBounds,locusFitBounds,customBounds,fitGeometryBounds,INDEPENDENT_METHOD_DIMENSIONS,INDEPENDENT_METHOD_ROLES,independentConstructionCheck,challengeConstructionMethod,CONSTRUCTION_METHODS_BY_TASK,loadConstructionLibrary,constructionFrame,constructionMethodGraphic,CUSTOM_OPERATIONS,customInitial,customName,customResolve,customAppend,customMove,customLineCircle,tangentContacts,circleContacts,LOCUS_PRESETS,LOCUS_PARAMETERS,locusParameters,locusPreset,labNotation,labLineMarks,labSetLineMark,labAngleAnnotation,labSameAngle,labAngleArms,labAngleSectors,labAnglePair,labSectorMark,labSectorPreview,labDimensionText,labRulerTargets,labIndependentDimensions,labSquareBaseReferences,labSquareComparison,labParallelMarkPlan,labSquareSlideSnap,labMeasurementTarget,labApplyMeasurement,labAngleText,labProtractorDirection,labAngleGraphics,labAnnotationPlan,boxesOverlap,labelBox,labFaces,labFaceAt,labRegionShapes,labMarks,labRayAngle,labRayDefinition,labAbsoluteRay,labDirectRay,labReferenceArm,labRelativeRay,labDetachReferences,labStraightEnds,rayEnd,labLabel,labPointText,labConstruction,labVisible,labStyleKey,labOutside,workspaceSize,workspaceState,workspaceFits,datumState,datumCoordinates,datumPoint,datumSnap,datumDirection,datumGridStart,datumGraphic,locusInitial,locusProject,locusPoints,locusTraceMove,traceParts,traceAdd,traceToggle,shapeGeometry,freeTrianglePoints,triangleComparison,triangleComparisonResult,triangleCriterion,TRIANGLE_CRITERIA,triangleInequality,inequalitySettings,triangleProperties,triangleCentres,eulerLineModel,quadrilateralProperties,freeQuadrilateralPoints,circleInvestigation,circleInvestigationMove,CIRCLE_VIEWS,polygonProperties,freePolygonPoints,polygonInvestigationExamples,polygonInvestigationTurns,QUAD_REASONING,quadReasoningPoints,angleVertexPlacement,labelCorners,dimensionPlacement,labelIntersectsLine,angleLabelPlacement,validRegion,polygonArea,vertexLabel,labEmpty,labSnap,labIntersections,labIntersectionSettings,labNewIntersections,labCheck,labReadiness,labCheckFeedback,labSolution,labTypes,MODES,LEVELS,YEARS,FAMILIES,settings,types,challengeGroups,generate,polar,classify,polyInterior,polyExterior,trianglePoints};
if(typeof module==='object'&&module.exports){module.exports=model;return}
const G=root.TT99Goodies;if(!G)return;G.angles=model;
const {q,qa,esc,field,btn,setPanels}=G,CK=G.challengeKit;
 // Shared live assessment contract. Supply getters because the pupil may
 // change their construction or angle after the challenge banner is rendered.
 function geometryPupilSpec(task,{getLab=()=>null,getAttempt=()=>null}={}){
   const draw=['draw','draw-reflex'].includes(task?.type),build=labTypes.includes(task?.type);
   if(draw||build){
     const result=()=>labCheck(getLab()||labEmpty(false,task),task);
     return CK.pupilSpec('model',{
       hint:draw?'Drag the orange arm to the correct graduation, then check.':'Use the geometry tools to complete the construction, then check.',
       ready:()=>build?labReadiness(getLab()||labEmpty(false,task),task,result()).ready:Number.isFinite(getAttempt()),
       check:()=>build?result().correct:Number.isFinite(getAttempt())&&Math.abs(getAttempt()-task.angle)<=1,
       ...(build?{feedback:()=>labCheckFeedback(getLab()||labEmpty(false,task),task,result())}:{})
     });
   }
   return task?.parts?CK.pupilSpec('ordered-parts',{parts:task.parts}):task?.choices?CK.pupilSpec('choice',{choices:task.choices,expected:task.answer}):CK.pupilSpec('number');
 }
 G.angles.pupilSpec=geometryPupilSpec;
// Reconcile automatic point names with the actual rendered font and finished
// geometry. Paper labels are enlarged for legibility; a screen-sized offset
// must not be reused blindly. Only anchored automatic labels are moved.
function settlePointLabels(svg){
 const labels=[...svg.querySelectorAll('text[data-ag-label-anchor]')];
 if(!labels.length)return svg;
 const [x,y,w,h]=svg.getAttribute('viewBox').split(/[ ,]+/).map(Number);
 const bounds=[x+2,y+2,x+w-2,y+h-2],lines=[],occupied=[];
 const vec=(n,a,b)=>[Number(n.getAttribute(a)),Number(n.getAttribute(b))];
 const segment=(a,b)=>{if([...a,...b].every(Number.isFinite))lines.push([a,b])};
 for(const n of svg.children){
   if(n.hasAttribute('data-ag-grid')||n.getAttribute('stroke')==='none')continue;
   const tag=n.localName;
   if(tag==='line')segment(vec(n,'x1','y1'),vec(n,'x2','y2'));
   else if(tag==='polygon'||tag==='polyline'){
     if(!n.hasAttribute('stroke'))continue;
     const raw=(n.getAttribute('points')||'').trim().split(/[ ,]+/).map(Number),pts=[];
     for(let i=0;i+1<raw.length;i+=2)pts.push(raw.slice(i,i+2));
     for(let i=1;i<pts.length;i++)segment(pts[i-1],pts[i]);
     if(tag==='polygon'&&pts.length>2)segment(pts.at(-1),pts[0]);
   }else if(tag==='circle'){
     const p=vec(n,'cx','cy'),r=Number(n.getAttribute('r'));
     if(!Number.isFinite(r)||r<=0)continue;
     if(r<=8){segment(p,p);continue}
     if(!n.hasAttribute('stroke'))continue;
     const count=Math.min(180,Math.max(36,Math.ceil(r*.6)));
     for(let i=0;i<count;i++)segment(exactPolar(...p,r,360*i/count),exactPolar(...p,r,360*(i+1)/count));
   }else if(tag==='path'&&n.hasAttribute('data-ag-angle-mark')&&n.hasAttribute('data-ag-angle-origin')){
     // Use analytic angle geometry even while the SVG is detached from DOM.
     const p=n.getAttribute('data-ag-angle-origin').split(' ').map(Number),r=Number(n.getAttribute('data-ag-radius')),start=Number(n.getAttribute('data-ag-start')),sweep=Number(n.getAttribute('data-ag-sweep'));
     if(n.getAttribute('data-ag-angle-style')==='right-square'){
       const a=exactPolar(...p,r*.75,start),b=exactPolar(...p,r*.75,start+90),m=[a[0]+b[0]-p[0],a[1]+b[1]-p[1]];segment(a,m);segment(m,b);
     }else{const count=Math.max(1,Math.ceil(sweep/3));for(let i=0;i<count;i++)segment(exactPolar(...p,r,start+sweep*i/count),exactPolar(...p,r,start+sweep*(i+1)/count))}
   }else if(tag==='path'&&n.hasAttribute('stroke')&&typeof n.getTotalLength==='function'){
     try{const len=n.getTotalLength(),count=Math.min(240,Math.max(1,Math.ceil(len/4)));
       if(Number.isFinite(len))for(let i=0;i<count;i++){const a=n.getPointAtLength(len*i/count),b=n.getPointAtLength(len*(i+1)/count);segment([a.x,a.y],[b.x,b.y])}
     }catch(e){/* Unsupported detached path metrics do not block publication. */}
   }
 }
 function textCentre(n,size){const p=vec(n,'x','y'),anchor=n.getAttribute('text-anchor'),baseline=n.getAttribute('dominant-baseline');
   if(anchor==='start'||!anchor)p[0]+=String(n.textContent).length*size*.29;
   if(anchor==='end')p[0]-=String(n.textContent).length*size*.29;
   if(baseline!=='central'&&baseline!=='middle')p[1]-=size*.33;
   return p;
 }
 for(const n of svg.querySelectorAll('text:not([data-ag-label-anchor])')){
   const size=Number(n.getAttribute('font-size'))||16,p=textCentre(n,size);
   const angle=Number((n.getAttribute('transform')||'').match(/rotate\(([-.\d]+)/)?.[1]||0);
   if(p.every(Number.isFinite))occupied.push(labelBox(p,angle,n.textContent,size));
 }
 for(const n of labels){
   const p=n.getAttribute('data-ag-label-anchor').split(' ').map(Number),size=Number(n.getAttribute('font-size'))||16,preferred=textCentre(n,size);
   if(p.length!==2||!p.every(Number.isFinite)||!preferred.every(Number.isFinite))continue;
   const dir=labAngle(p,preferred),valid=b=>labelCorners(b).every(q=>q[0]>=bounds[0]&&q[0]<=bounds[2]&&q[1]>=bounds[1]&&q[1]<=bounds[3])&&!labelIntersectsLine(b,p,p)&&!lines.some(([a,z])=>labelIntersectsLine(b,a,z))&&!occupied.some(q=>boxesOverlap(b,q));
   let box=labelBox(preferred,0,n.textContent,size);
   if(!valid(box)){
     box=null;
     for(let r=Math.max(20,size*.9);r<=Math.max(115,size*4);r+=6){
       for(const delta of [0,15,-15,30,-30,45,-45,60,-60,90,-90,120,-120,150,-150,180]){
         const q=exactPolar(...p,r,dir+delta),candidate=labelBox(q,0,n.textContent,size);
         if(valid(candidate)){box=candidate;break}
       }
       if(box)break;
     }
   }
   if(!box){n.setAttribute('data-ag-label-layout','unresolved');occupied.push(labelBox(preferred,0,n.textContent,size));continue}
   n.setAttribute('x',box.p[0]);n.setAttribute('y',box.p[1]);n.setAttribute('text-anchor','middle');n.setAttribute('dominant-baseline','central');n.setAttribute('data-ag-label-layout','clear');occupied.push(box);
 }
 return svg;
}
function diagram(d,teacher=false,options={}){
 const svg=diagramRaw(d,teacher,options);
 // Do not override deliberate user-authored label offsets in a saved drawing.
 return !d.labDrawing&&(options.paper||d.type!=='diagram')?settlePointLabels(svg):svg;
}
function diagramRaw(d,teacher=false,options={}){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=800,H=440,ink='#263e43',teal='#277b70',orange='#b56d2c',shapeFill=!options.paper&&d.type==='diagram'&&d.showFill===true?'#e9f4f0':'none';
 const add=(tag,attrs,t,parent=svg)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(options.paper&&k==='stroke-width'&&Number(v)>0?Math.max(.8,Number(v)*.52):options.paper&&k==='font-size'&&Number(v)>0?Math.max(29,Number(v)):v)));if(t!=null)e.textContent=t;parent.appendChild(e);return e};
 Object.entries({viewBox:'0 0 '+W+' '+H,xmlns:ns,role:'img','aria-label':'Geometry diagram'}).forEach(([k,v])=>svg.setAttribute(k,v));
 const text=(x,y,v,size=21,extra={})=>add('text',{x,y,fill:ink,'font-family':'Arial,sans-serif','font-size':size,'text-anchor':'middle',...extra},v);
 const dimensions=[];
 const dimension=(a,b,value,{size=16,offset=20,outside=null,lines=[],bounds=null,manualOffset=null,independent=false,exteriorPolygons=[]}={})=>{const actual=options.paper?Math.max(29,size):size,opts={offset:independent?Math.max(offset,actual*.63+22):offset,outside,lines,bounds,manualOffset,exteriorPolygons,occupied:dimensions},clear=dimensionPlacement(a,b,value,{...opts,size:actual}),q=clear||dimensionPlacement(a,b,value,{...opts,size});if(!q)return;dimensions.push(labelBox(q.p,q.angle,value,actual));if(independent)add('path',{d:distanceGuide(a,b,q),fill:'none',stroke:teal,'stroke-width':1.2,'data-ag-distance-guide':'1','data-ag-dimension-from':a.join(' '),'data-ag-dimension-to':b.join(' ')});text(q.p[0],q.p[1],value,size,{'dominant-baseline':'central',transform:'rotate('+q.angle+' '+q.p.join(' ')+')','data-ag-dimension':'1','data-ag-dimension-layout':clear?'clear':'fallback',...(exteriorPolygons.length?{'data-ag-dimension-position':q.exterior?'outside':'inside-fallback'}:{}),...(independent?{'data-ag-dimension-from':a.join(' '),'data-ag-dimension-to':b.join(' ')}:{})})};
 const line=(a,b,stroke=ink,width=5,extra={})=>add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke,'stroke-width':width,'stroke-linecap':'round',...extra});
 const path=(p,extra={})=>add('path',{d:p,fill:'none',stroke:teal,'stroke-width':3,...extra});
 const circle=(p,r,fill=teal)=>add('circle',{cx:p[0],cy:p[1],r,fill});
 const arc=(x,y,r,start,a,extra={})=>{if(a>=360){add('circle',{cx:x,cy:y,r,fill:'none',stroke:teal,'stroke-width':3,...extra});return}if(a<=0)return;const p=polar(x,y,r,start),e=polar(x,y,r,start+a);path('M '+p.join(' ')+' A '+r+' '+r+' 0 '+(a>180?1:0)+' 0 '+e.join(' '),extra)};
 // Angle labels sit on their own bisector; neighbouring sectors must not
 // form a single continuous arc. Keep right-angle squares conventional.
 const labelArc=(x,y,r,start,a,label,{labelSize=18,labelRadius=r+22,color=teal,shade=false,rightSquare=true}={})=>{
   // A square is a given measurement, not a neutral angle marker. Unknown
   // letter/question-mark labels must remain arcs, even at exactly 90°.
   const known=label==null||/^\s*[0-9]+(?:\.[0-9]+)?\s*°?\s*$/.test(String(label));
   const square=rightSquare&&Math.abs(a-90)<.01&&(teacher||d.type==='diagram'||known);
   const meta={'data-ag-angle-style':square?'right-square':'arc','data-ag-angle-mark':'1','data-ag-angle-origin':x+' '+y,'data-ag-radius':r,'data-ag-start':start,'data-ag-sweep':a,'stroke-width':2.5,stroke:color};
   if(shade&&a>0&&a<360){const p=polar(x,y,r,start),q=polar(x,y,r,start+a);path('M '+x+' '+y+' L '+p.join(' ')+' A '+r+' '+r+' 0 '+(a>180?1:0)+' 0 '+q.join(' ')+' Z',{fill:color,'fill-opacity':.16,stroke:'none','data-ag-angle-shade':'1'})}
   if(square){const p=polar(x,y,r*.75,start),v=polar(x,y,r*.75,start+90),u=[p[0]+v[0]-x,p[1]+v[1]-y];path('M '+p.join(' ')+' L '+u.join(' ')+' L '+v.join(' '),meta)}
   else arc(x,y,r,start,a,meta);
   if(label!=null){const size=options.paper?Math.max(29,labelSize):labelSize,q=angleLabelPlacement([x,y],r,start,a,label,size,labelRadius,options.paper?size:10);if(options.paper)dimensions.push(q.box);text(q.p[0],q.p[1],label,q.size,{'dominant-baseline':'central','font-weight':'500','data-ag-angle-label':'1','data-ag-angle-origin':x+' '+y,'data-ag-angle-start':start,'data-ag-angle-sweep':a,'data-ag-angle-radius':r})}
 };
 const ray=(x,y,r,a,color=ink)=>line([x,y],polar(x,y,r,a),color);
 const arrow=(x,y,r,a,color=ink)=>{const p=polar(x,y,r,a),l=polar(p[0],p[1],16,a+150),rr=polar(p[0],p[1],16,a-150);line([x,y],p,color,5);line(p,l,color,5);line(p,rr,color,5)};
 const background=add('rect',{width:W,height:H,fill:'#fff'});
 // Crop to the mathematical content, not a fixed landscape canvas. Keep the same coordinates for pointer mapping and paper export.
 function frame(x,y,w,h){if((options.paper||String(d.type).startsWith('linked-'))&&!d.labDrawing&&dimensions.length){const guidePoints=[...svg.querySelectorAll('[data-ag-distance-guide]')].flatMap(g=>{const nums=(g.getAttribute('d').match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi)||[]).map(Number);return Array.from({length:Math.floor(nums.length/2)},(_,i)=>[nums[i*2],nums[i*2+1]])});const corners=[...dimensions.flatMap(labelCorners),...guidePoints],right=Math.max(x+w,...corners.map(p=>p[0]+5)),bottom=Math.max(y+h,...corners.map(p=>p[1]+5));x=Math.min(x,...corners.map(p=>p[0]-5));y=Math.min(y,...corners.map(p=>p[1]-5));w=right-x;h=bottom-y}svg.setAttribute('viewBox',[x,y,w,h].join(' '));Object.entries({x,y,width:w,height:h}).forEach(([k,v])=>background.setAttribute(k,v));const outline=svg.querySelector('[data-ag-region-points]');if(outline){const saved=d.regionsByShape?.[polygonRegionKey(d)]||[];if(saved.some(r=>r.faceKey))paintPolygonFaces(svg,outline,saved)}return svg}
 const type=d.type,explore=type==='diagram',a=d.angle??60,rot=d.rotation??0,mode=d.mode||'angle';
 function protractor(x,y,r,start,full=false){G.instruments.protractor(svg,{x,y,radius:r,start,full});}
 function single(x,y,r,a,start,label,scale=false,blank=false,full=false){if(scale)protractor(x,y,r,start,full);ray(x,y,r+5,start);if(!blank){ray(x,y,r+5,start+a,teal);labelArc(x,y,Math.min(r*.27,48),start,a,label,{rightSquare:teacher||explore||label!=null})}circle([x,y],4,ink)}
 if(mode==='turn'){
   const x=400,y=225,r=136,sign=d.clockwise?-1:1,start=explore?90+rot:90,end=start+sign*a;add('circle',{cx:x,cy:y,r:r+28,fill:options.paper?'none':'#f8fbfa',stroke:'#d4e2de','stroke-width':2});for(let i=0;i<4;i++)line(polar(x,y,r+18,start+i*90),polar(x,y,r+28,start+i*90),'#a3b8b3',3);
   arrow(x,y,r,start,'#99a9ab');arrow(x,y,r,end,teal);const rr=92;if(a===360)add('circle',{cx:x,cy:y,r:rr,fill:'none',stroke:orange,'stroke-width':4});else if(d.clockwise)arc(x,y,rr,end,a,{stroke:orange,'stroke-width':4});else arc(x,y,rr,start,a,{stroke:orange,'stroke-width':4});const tip=polar(x,y,rr,end),tangent=end+(d.clockwise?-90:90);if(a>0){line(tip,polar(tip[0],tip[1],14,tangent+155),orange,4);line(tip,polar(tip[0],tip[1],14,tangent-155),orange,4);}text(400,420,teacher||explore?(a===0?'No turn':(d.clockwise?'Clockwise':'Anticlockwise')+' · '+a+'°'+({90:' · Quarter turn',180:' · Half turn',270:' · Three-quarter turn',360:' · Full turn'}[a]||'')):'Start: grey arrow   •   Finish: green arrow',24);return frame(110,43,580,397)
 }
 if(mode==='lines'){
   if(type==='line-orientation'){const x=400,y=220;line(polar(x,y,155,a),polar(x,y,155,a+180),teal,6);return frame(208,28,384,384)}
   const m=linePairGeometry(d);m.lines.forEach(([p,q],i)=>line(p,q,i?teal:ink,3,{'data-ag-line-pair':i}));
   if(!m.parallel&&(teacher||explore)){const v=a>90?180-a:a,start=a>90?rot+a:rot;labelArc(400,220,35,start,v,v+'°')}
   if(teacher&&type==='line-pair')text(400,440,d.relation,22,{'data-ag-line-pair-answer':'1'});
   return type==='line-pair'&&!options.paper&&!teacher?frame(40,-105,720,650):frame(140,-30,520,teacher?510:500)
 }
 if(['compare','order','compare-reflex'].includes(type)){const n=d.angles.length;d.angles.forEach((v,i)=>{const x=(i+.5)*W/n,y=200,r=n===3?105:162;single(x,y,r,v,(rot+i*55)%360,teacher?v+'°':null);text(x,395,['A','B','C'][i],34)});return svg}
 if(mode==='angle'){
   const draw=['draw','draw-reflex'].includes(type),pupilDraw=draw&&!teacher,blank=pupilDraw&&options.attempt==null&&!options.interactive,shown=pupilDraw?(options.attempt??0):a;
   const full=options.full??(shown>180||['reflex','draw-reflex'].includes(type)),scale=options.scale??d.scale??(teacher&&['measure','reflex'].includes(type));
   const r=238,start=rot,x=400,y=220;
   // A rotated semicircle occupies a different bounding rectangle. Include the full arc, rays, degree labels and touch handle, with generous edge clearance.
   const sweep=full?360:180,extent=Array.from({length:sweep+1},(_,i)=>polar(x,y,r+9,start+i));extent.push([x,y]);
   const pad=26,minX=Math.min(...extent.map(p=>p[0]))-pad,maxX=Math.max(...extent.map(p=>p[0]))+pad,minY=Math.min(...extent.map(p=>p[1]))-pad,maxY=Math.max(...extent.map(p=>p[1]))+pad;
   const targetH=pupilDraw&&!options.interactive&&!options.paper?42:0;if(options.measureWorkspace)frame(110,-70,580,580);else frame(minX,minY,maxX-minX,maxY-minY+targetH);
   single(x,y,r,shown,start,teacher||explore?shown+'°':null,scale,blank||options.interactive,full);
   if(pupilDraw&&!options.interactive&&!options.paper)text((minX+maxX)/2,maxY+26,'Target: '+a+'°',25);
   if(options.interactive){
     // The initial handle is at zero, independent of the answer. Show only
     // the pupil's actual ray and its unlabelled arc during construction.
     if(shown>0)labelArc(x,y,48,start,shown,teacher||explore?shown+'°':null);
     const p=polar(x,y,r+9,start+shown);
     line([x,y],p,'#be762b',shown===0?3:5,{'data-ag-moving-arm':'1'});
     add('circle',{cx:p[0],cy:p[1],r:10,fill:'#d58c42',stroke:'#fff','stroke-width':2,'data-ag-angle-handle':'1'});
     add('circle',{cx:x,cy:y,r:r+25,fill:'transparent','data-ag-angle-target':'1',style:'cursor:grab;touch-action:none'});
   }
   const named=[[polar(x,y,r+5,start),'B',start],[polar(x,y,r+5,start+shown),'C',start+shown]];
   const vertex=options.interactive&&!full?{p:polar(x,y,24,start+225),box:labelBox(polar(x,y,24,start+225),0,'A',13),external:false}:angleVertexPlacement([x,y],start,shown,'A',options.paper?29:13);
   if(vertex.external){const v=labSub(vertex.p,[x,y]),len=Math.hypot(...v);line(labAt([x,y],v,6/len),labAt([x,y],v,1-13/len),'#829793',1,{'stroke-dasharray':'3 4','data-ag-point-leader':'A'})}
   text(vertex.p[0],vertex.p[1],'A',13,{'dominant-baseline':'central','data-ag-point-label':'A','paint-order':'stroke',stroke:'#fff','stroke-width':3});
   if(!options.measureWorkspace&&!full){const corners=labelCorners(vertex.box),lx=Math.min(minX,...corners.map(q=>q[0]-3)),ly=Math.min(minY,...corners.map(q=>q[1]-3)),rx=Math.max(maxX,...corners.map(q=>q[0]+3)),by=Math.max(maxY+targetH,...corners.map(q=>q[1]+3));frame(lx,ly,rx-lx,by-ly)}
   for(const [p,name,dir] of named.slice(0,blank||shown===0?1:2)){const q=options.interactive&&name==='C'?polar(x,y,r+9+21,dir):polar(...p,options.paper?35:13,dir);text(q[0],q[1],name,13,{'data-ag-label-anchor':p.join(' '),'data-ag-point-label':name,'paint-order':'stroke',stroke:'#fff','stroke-width':3})}
   return svg
 }
 if(mode==='facts'){
   if(type==='transversal'){
     const m=transversalModel(d),{upper,lower,angle,tilt,first,second,relation,parallel}=m;
     for(const [p,dir,key] of [[upper,0,'upper'],[lower,tilt,'lower']]){
       line(exactPolar(...p,240,dir+180),exactPolar(...p,240,dir),ink,3,{'data-ag-transversal-line':key});
       if(parallel){const c=exactPolar(...p,170,dir),v1=exactPolar(...c,10,145),v2=exactPolar(...c,10,215);path('M '+v1.join(' ')+' L '+c.join(' ')+' L '+v2.join(' '),{stroke:ink,'stroke-width':2,'data-ag-transversal-parallel':key})}
     }
     line(exactPolar(...upper,52/Math.sin(angle*D),angle),exactPolar(...lower,52/Math.sin(angle*D),angle+180),teal,3,{'data-ag-transversal':'1'});
     for(const [p,v,key] of [[upper,first,'upper'],[lower,second,'lower']]){
       const label=Number(v.sweep.toFixed(2))+'°';labelArc(...p,37,v.start,v.sweep,label,{labelSize:18,labelRadius:Math.abs(v.sweep-90)>50?82:60,color:relation==='co-interior'&&key==='lower'?orange:teal,shade:!options.paper});
       circle(p,3,ink);
     }
     const name=FACT_VIEWS.find(([k])=>k===relation)[1],comparison=relation==='co-interior'?first.sweep+'° + '+second.sweep+'° = '+m.sum+'°':first.sweep+'° '+(m.match?'=':'≠')+' '+second.sweep+'°';
     text(400,370,name,20,{'data-ag-transversal-title':'1'});
     text(400,400,comparison,20,{'data-ag-transversal-comparison':'1'});
     text(400,430,parallel?(relation==='co-interior'?'Parallel lines: the two angles make a straight angle.':'Parallel lines: the marked angles are equal.'):'Without parallel lines, this relationship need not hold.',17,{'data-ag-transversal-condition':parallel?'parallel':'nonparallel'});
     if(options.interactive&&!options.paper){const p=exactPolar(...upper,52/Math.sin(angle*D),angle);add('circle',{cx:p[0],cy:p[1],r:11,fill:'#fff',stroke:orange,'stroke-width':3,'data-ag-fact-handle':'transversal','aria-label':'Drag to turn the crossing line',cursor:'grab'})}
     return frame(20,0,760,450);
   }
   if(type==='parallel'||type==='co-interior'){const y1=140,y2=300,dx=80/Math.tan(a*D),p=[400+dx,y1],u=[400-dx,y2];line([65,y1],[735,y1]);line([65,y2],[735,y2]);line(polar(...p,65/Math.sin(a*D),a),polar(...u,65/Math.sin(a*D),a+180),teal);const co=type==='co-interior',alt=d.relation==='alternate';labelArc(...u,42,0,a,a+'°');labelArc(...p,44,co?a+180:alt?180:0,co?180-a:a,teacher?(co?180-a:a)+'°':'x');return svg}
   const values=d.angles||[a,180-a],x=400,y=220,r=165;let at=rot;const count=type==='opposite'?4:values.length;
   // Give adjacent sectors different radii, including the last/first
   // pair around a point. Opposite sectors retain matching radii.
   for(let i=0;i<count;i++){
     ray(x,y,r,at);const v=values[i],missing=type==='opposite'?i===2:i===count-1;
     const label=missing&&!teacher&&!explore?'x':type==='opposite'&&i%2===1&&!teacher?null:v+'°';
     const radius=count===3?[49,70,91][i]:i%2===0?70:49;
     // Narrow sectors need additional space for multi-digit labels.
     const halfWidth=(String(label??'').length*24*.56)/2;
     const halfHeight=12,angle=Math.min(v,360-v)*D/2;
     const clearance=(halfWidth+halfHeight*.5+5)/Math.max(.2,Math.sin(angle));
     const labelRadius=Math.min(145,Math.max(radius+24,clearance));
     labelArc(x,y,radius,at,v,label,{labelSize:18,labelRadius,color:explore||teacher?([teal,orange,'#6c63a8'][type==='opposite'?i%2:i%3]):teal,shade:(explore||d.fact===type)&&!options.paper});at+=v
   }
   if(type==='straight'||explore&&values.reduce((s,v)=>s+v,0)===180)ray(x,y,r,at);circle([x,y],4,ink);
   if(explore||options.interactive||d.fact===type){const h=polar(x,y,r,rot+values[0]);if(options.interactive&&!options.paper)add('circle',{cx:h[0],cy:h[1],r:11,fill:'#fff',stroke:orange,'stroke-width':3,'data-ag-fact-handle':'ray','aria-label':'Drag the angle arm',cursor:'grab'});const fmt=v=>Number(v.toFixed(2))+'°',equation=type==='opposite'?fmt(values[0])+' = '+fmt(values[2]):values.map(fmt).join(' + ')+' = '+(type==='straight'?'180°':'360°');text(x,407,equation,20,{'data-ag-fact-equation':'1'});text(x,433,type==='straight'?'A straight line is half a turn.':type==='point'?'All the angles make one full turn.':'Opposite angles are equal.',17,{'data-ag-fact-rule':'1'});return frame(150,20,500,435)}return frame(195,20,410,400)
 }
 function polygon(points,pointNames=null){
   const outline=add('polygon',{'data-ag-inspect-polygon':'1',points:points.map(p=>p.join(',')).join(' '),fill:shapeFill,stroke:ink,'stroke-width':3,'stroke-linejoin':'round'});
   const names=pointNames||points.map((_,i)=>pointName(i)),regionPoints=points.slice(),key=polygonRegionKey(d);
   if(explore&&d.showDiagonals&&points.length===4){const u=labSub(points[2],points[0]),v=labSub(points[3],points[1]),den=labCross(u,v);if(Math.abs(den)>1e-6){regionPoints.push(labAt(points[0],u,labCross(labSub(points[1],points[0]),v)/den));names.push('O')}}
   if(explore){
     outline.setAttribute('data-ag-region-boundary',JSON.stringify(points));outline.setAttribute('data-ag-region-points',JSON.stringify(regionPoints));outline.setAttribute('data-ag-region-names',JSON.stringify(names));
     for(const region of (d.regionsByShape?.[key]||[])){if(validRegion(regionPoints,region.ids))add('polygon',{points:region.ids.map(i=>regionPoints[i].join(',')).join(' '),fill:REGION_COLOURS[region.colour]||REGION_COLOURS[0],'fill-opacity':.28,stroke:'none','data-ag-region':'1'})}
   }
   points.forEach((p,i)=>{const pos=vertexLabel(p,points[(i+points.length-1)%points.length],points[(i+1)%points.length],options.paper?34:22);circle(p,3,ink);text(pos[0],pos[1]+5,names[i],16,{'data-ag-label-anchor':p.join(' '),'data-ag-point-label':names[i],'paint-order':'stroke',stroke:'#fff','stroke-width':3})});
   if(regionPoints.length>points.length){const p=regionPoints.at(-1);circle(p,3,ink);text(p[0]+13,p[1]-10,'O',16,{'data-ag-label-anchor':p.join(' '),'data-ag-point-label':'O','paint-order':'stroke',stroke:'#fff','stroke-width':3})}
 }
 function corner(points,i,label){const p=points[i],prev=points[(i+points.length-1)%points.length],next=points[(i+1)%points.length],dir=v=>mod(Math.atan2(p[1]-v[1],v[0]-p[0])/D);let start=dir(prev),v=mod(dir(next)-start);if(v>180){start=dir(next);v=360-v}labelArc(...p,Math.min(38,Math.hypot(next[0]-p[0],next[1]-p[1])*.22,Math.hypot(prev[0]-p[0],prev[1]-p[1])*.22),start,v,label)}
 function fit(points){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),s=Math.min(540/Math.max(1,maxX-minX),300/Math.max(1,maxY-minY));return points.map(([x,y])=>[400+(x-(minX+maxX)/2)*s,210+(y-(minY+maxY)/2)*s])}
 function polygonFrame(points,pad=76){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs)-pad,y=Math.min(...ys)-pad;return frame(x,y,Math.max(...xs)-x+pad,Math.max(...ys)-y+pad)}
 if(type==='route-direction'||type==='measure-route-distance'||type==='route-compass-turn'){
   const m=calibratedGeometry(d),p=m.points,centre=p.reduce((q,v)=>[q[0]+v[0]/3,q[1]+v[1]/3],[0,0]),extent=p.slice();
   for(let i=0;i<3;i++){
     const a=p[i],b=p[(i+1)%3];if(i!==2||type!=='route-compass-turn')line(a,b,ink,2.6,{'data-ag-route-leg':i,'data-ag-inspect-segment':'1',...(i===2?{'stroke-dasharray':'7 5'}:{})});
     circle(a,4,teal);const dx=a[0]-centre[0],dy=a[1]-centre[1],len=Math.hypot(dx,dy)||1,pos=[a[0]+26*dx/len,a[1]+26*dy/len];text(pos[0],pos[1]+6,'ABC'[i],22,{'data-ag-point-label':'ABC'[i],'paint-order':'stroke',stroke:'#fff','stroke-width':3});extent.push(pos);
   }
   const left=Math.min(...p.map(v=>v[0]))-65,top=Math.min(...p.map(v=>v[1]));
   line([left,top+48],[left,top],ink,2);line([left,top],[left-9,top+13],ink,2);line([left,top],[left+9,top+13],ink,2);text(left,top-14,'N',20,{'data-ag-north-arrow':'1'});extent.push([left-12,top-25],[left+12,top+48]);
   if(teacher){const y=Math.max(...extent.map(v=>v[1]))+45;if(d.parts){d.parts.forEach((q,i)=>text(400,y+30*i,q.label+' = '+q.answer+' '+q.unit,20,{'data-ag-calibrated-answer':i}));extent.push([240,y],[560,y+90])}else if(type==='route-compass-turn'){text(400,y,'Turn at B:',20,{'data-ag-route-answer':'1'});text(400,y+27,d.answer,20,{'data-ag-route-answer':'1'});extent.push([210,y-23],[590,y+35])}else{text(400,y,'B to C: '+d.answer,20,{'data-ag-route-answer':'1'});extent.push([280,y],[520,y])}}
   return options.paper||teacher||type!=='measure-route-distance'?polygonFrame(extent,45):frame(0,-65,800,570);
 }
 if(calibratedTypes.includes(type)){
   const m=calibratedGeometry(d);polygon(m.points);
   if(teacher){const bottom=Math.max(...m.points.map(p=>p[1]))+70;d.parts.forEach((p,i)=>text(400,bottom+i*32,p.label+' = '+p.answer+' '+p.unit,20,{'data-ag-calibrated-answer':i}));return polygonFrame([...m.points,[190,bottom],[610,bottom+(d.parts.length-1)*32]],55)}
   return options.paper?polygonFrame(m.points,58):frame(0,-65,800,570);
 }
 if((mode==='construct'||mode==='free-explore')&&(d.labDrawing||teacher&&labTypes.includes(d.type))){
   const st=labNames(JSON.parse(JSON.stringify(d.labDrawing||labSolution(d)))),free=st.given===false,ws=workspaceState(st),ww=free?ws.w:800,hh=free?ws.h:400,ox=free?ws.x||0:0,oy=free?ws.y||0:0,key=options.paper&&teacher&&!free&&labTypes.includes(d.type),step=key?0:free?ws.gridMm*4:40;if(step){for(let gx=free?datumGridStart(ox,datumState(st).origin[0],step):20;gx<ox+ww;gx+=step)line([gx,free?oy:22],[gx,free?oy+hh:hh-18],'#e0e9e6',1,{'data-ag-grid':'1'});for(let gy=free?datumGridStart(oy,datumState(st).origin[1],step):22;gy<oy+hh;gy+=step)line([free?ox:20,gy],[free?ox+ww:ww-20,gy],'#e0e9e6',1,{'data-ag-grid':'1'})}
   if(free)datumGraphic(st,[ox,oy,ww,hh],add);
   if(free)for(const trail of Object.values(st.traces||{}))for(const points of traceParts(trail)){add('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:orange,'stroke-width':1.8,'stroke-dasharray':'4 3','data-ag-trace':'1'})}
   for(const region of labRegionShapes(st)){const attrs={fill:REGION_COLOURS[region.colour]||REGION_COLOURS[0],'fill-opacity':.28,stroke:'none','data-ag-region':'1'};if(region.circle)add('circle',{...attrs,cx:region.circle.p[0],cy:region.circle.p[1],r:region.circle.r});else if(region.path)add('path',{...attrs,d:region.path,'fill-rule':'evenodd'});else add('polygon',{...attrs,points:region.points.map(p=>p.join(',')).join(' ')})}
   if(st.givenCircle)add('circle',{cx:st.givenCircle.o[0],cy:st.givenCircle.o[1],r:st.givenCircle.r,fill:'none',stroke:ink,'stroke-width':2,'data-ag-given-circle':'1'});
   for(const c of st.circles)if(labVisible(st,'circles',c)){const p=st.points[c.i],construction=labConstruction(st,'circles',c);if(isLabArc(c))path(labArcPath(p,c),{stroke:labInk(st,'circles',c)||(construction?orange:teal),'stroke-width':construction?1.8:3,'stroke-dasharray':construction?'5 4':'','data-ag-compass-arc':'1'});else if(key&&construction&&['build-sss','build-equilateral'].includes(d.type)){const a=labAngle(p,st.points[2]);arc(...p,c.r,a-13,26,{stroke:orange,'stroke-width':1.8,'stroke-dasharray':'5 4','data-ag-construction-arc':'1'})}else add('circle',{cx:p[0],cy:p[1],r:c.r,fill:'none',stroke:labInk(st,'circles',c)||(construction?orange:teal),'stroke-width':construction?1.8:3,'stroke-dasharray':construction?'5 4':'','data-ag-solution-circle':key?'1':''})}
   for(const r of st.rays)if(labVisible(st,'rays',r))line(...labStraightEnds(st.points[r.i],labRayAngle(st,r),[ox,oy,ww,hh],r.infinite),labInk(st,'rays',r)||teal,labConstruction(st,'rays',r)?1.8:3,{'stroke-dasharray':labConstruction(st,'rays',r)?'7 5':''});
   const dimLines=labLines(st).map(l=>[l.infinite?labAt(l.a,l.v,-1200):l.a,l.ray?labAt(l.a,l.v,1200):l.b]),annotationPlan=labAnnotationPlan(st,[ox,oy,ox+ww,oy+hh]);dimensions.push(...annotationPlan.boxes);
   if(!free&&!(key&&d.type==='build-circle')){line(st.points[0],st.points[1],ink,4);if(!st.givenCircle&&d.type!=='build-copy-angle'&&!externalPointChallenge(d.type))dimension(st.points[0],st.points[1],'6 cm',{outside:[460,360],lines:dimLines,bounds:[0,0,ww,hh]})}
   for(const [i,j] of st.segments){const edge=[i,j];if(!labVisible(st,'segments',edge))continue;const a=st.points[i],b=st.points[j],construction=labConstruction(st,'segments',edge),given=labGivenSegment(st,edge);line(a,b,given?ink:labInk(st,'segments',edge)||(construction?orange:teal),given?4:construction?1.8:3,{'stroke-dasharray':construction&&!given?'5 4':'',...(given?{'data-ag-given-segment':'1'}:{})});const value=labDimensionText(st,i,j,!given&&!construction&&(!free||st.showMeasurements===true));if(value){const others=st.points.filter(p=>p!==a&&p!==b),mid=labAt(a,labSub(b,a),.5),c=others.length?others.reduce((v,p)=>labAt(v,p,1/others.length),[0,0]):null;dimension(a,b,value,{size:14,outside:labOutside(st,i,j)||(c?labAt(mid,labSub(mid,c),1):null),lines:dimLines,bounds:[ox,oy,ox+ww,oy+hh],manualOffset:st.dimensionLabels?.[labStyleKey(st,i,j)]?.offset})}}
   for(const d of labIndependentDimensions(st)){const [i,j]=d.ids;dimension(st.points[i],st.points[j],d.value,{size:14,offset:30,lines:dimLines,bounds:[ox,oy,ox+ww,oy+hh],manualOffset:d.offset,independent:true})}
   annotationPlan.renderNotation((d,k)=>path(d,{stroke:teal,'stroke-width':1.8,'stroke-dasharray':k==='symmetry'?'8 4 2 4':'','data-ag-notation':k}),(p,v)=>text(p[0],p[1],v,13,{'data-ag-annotation-value':'1','paint-order':'stroke',stroke:'#fff','stroke-width':3}));
   annotationPlan.renderAutomatic((d,p,v)=>{path(d,{stroke:teal,'stroke-width':1.8,'data-ag-angle-mark':'1'});text(p[0],p[1],v,12,{'data-ag-angle-value':'1','paint-order':'stroke',stroke:'#fff','stroke-width':3})});
    st.points.forEach((p,i)=>{if(key&&d.type==='build-circle'&&i!==0)return;circle(p,3,ink);const pos=labLabel(st,i);text(pos[0],pos[1]+4,['build-tangent','build-external-tangents'].includes(d.type)&&i>=2&&i<4?['T','U'][i-2]:inscribedSides(d.type)&&i>=2&&i<2+inscribedSides(d.type)?String.fromCharCode(80+i-2):commonTangentChallenge(d.type)&&i>=2&&i<6?['T1','U1','T2','U2'][i-2]:externalPointChallenge(d.type)&&i===2?'P':externalPointChallenge(d.type)&&i===3?(d.type==='build-perpendicular-from-point'?'F':'Q'):d.type==='build-find-circle-centre'&&i===3?'O':d.type==='build-two-distance-locus'&&i>=2&&i<4?['P','Q'][i-2]:d.type==='build-equidistant-locus'&&i>=2&&i<5?['M','P','Q'][i-2]:centreChallenge(d.type)&&i===3?centreChallenge(d.type).label:d.type==='build-golden-section'&&i===2?'G':d.type==='build-semicircle'&&i===2?'T':['build-hypotenuse','build-semicircle'].includes(d.type)&&i===3?'M':d.type==='build-thirds'&&i===2?'P':d.type==='build-thirds'&&i===3?'Q':d.type==='build-midpoint'&&i===2?'M':d.type==='build-bisector'&&i===4?'M':labPointText(st,i)+(free&&datumState(st).coordinates?' '+datumCoordinateText(st,p):''),16,{'data-ag-label-anchor':p.join(' '),'data-ag-point-label':st.names[i],'paint-order':'stroke',stroke:'#fff','stroke-width':3})});
   if(!free&&['shape-build','build-right','build-perpendicular','build-asa','build-rhombus','build-parallelogram'].includes(d.type))labelArc(...st.points[0],38,0,d.angle,d.angle+'°');
   if(key&&d.type==='build-asa')labelArc(...st.points[1],38,180-d.rightAngle,d.rightAngle,d.rightAngle+'°');
   if(key&&d.type==='build-circle'){const p=st.points[0],q=polar(...p,40*d.length,120);line(p,q,orange,2,{'data-ag-radius-line':'1'});dimension(p,q,d.length+' cm',{size:18,offset:24,outside:[p[0]-100,p[1]-100]})}
   if(key&&d.type==='build-tangent'){const p=st.points[2];path('M '+[p[0]-14,p[1]].join(' ')+' L '+[p[0]-14,p[1]-14].join(' ')+' L '+[p[0],p[1]-14].join(' '),{stroke:teal,'stroke-width':2,'data-ag-tangent-right-angle':'1'});dimension(st.points[0],p,d.length+' cm',{outside:[p[0],p[1]+25]})}
   if(key&&d.type==='build-copy-angle'){
     const [a,b,c,e]=st.points;labelArc(...a,35,0,d.angle,d.angle+'°');labelArc(...b,35,180-d.angle,d.angle,d.angle+'°');
   }
   if(key&&commonTangentChallenge(d.type)){
     const [a,b,...pts]=st.points;
     for(let i=0;i<4;i++){const p=pts[i],o=i%2?b:a,q=pts[i^1],u=labSub(o,p),v=labSub(q,p),x=labAt(p,u,10/Math.hypot(...u)),y=labAt(p,v,10/Math.hypot(...v));line(o,p,orange,1.4,{'stroke-dasharray':'5 4'});path('M '+x.join(' ')+' L '+[x[0]+y[0]-p[0],x[1]+y[1]-p[1]].join(' ')+' L '+y.join(' '),{stroke:teal,'stroke-width':1.8,'data-ag-common-tangent-right-angle':'1'})}
   }
   if(key&&externalPointChallenge(d.type)){
     const [a,b,p,q]=st.points;
     if(d.type==='build-perpendicular-from-point'){const v=labSub(p,q),u=labSub(b,a),r=labAt(q,v,14/Math.hypot(...v)),z=labAt(q,u,14/Math.hypot(...u));path('M '+r.join(' ')+' L '+[r[0]+z[0]-q[0],r[1]+z[1]-q[1]].join(' ')+' L '+z.join(' '),{stroke:teal,'stroke-width':2,'data-ag-external-perpendicular':'1'})}
     else {const u=labSub(b,a).map(x=>x/labDist(a,b));for(const m of [labAt(a,labSub(b,a),.5),labAt(p,labSub(q,p),.5)])path('M '+labAt(m,[u[0]-u[1],u[1]+u[0]],-7).join(' ')+' L '+m.join(' ')+' L '+labAt(m,[-u[0]-u[1],-u[1]+u[0]],7).join(' '),{stroke:teal,'stroke-width':2,'data-ag-parallel-mark':'1'})}
   }
   if(key&&diagonalChallenge(d.type)){
     const [a,b,c,e]=st.points,m=labAt(c,labSub(e,c),.5);
     if(d.type==='build-rectangle-diagonal'){
       const v=labAngle(c,a),w=labAngle(c,b),sweep=mod(w-v);labelArc(...c,16,sweep<=180?v:w,Math.min(sweep,360-sweep),null);
       dimension(a,c,d.rightLength+' cm',{outside:labAt(labAt(a,labSub(c,a),.5),labSub(a,b),.2),lines:dimLines});
     }else if(d.type==='build-parallelogram-diagonals')labelArc(...m,26,0,d.angle,d.angle+'°');
     else labelArc(...m,22,0,90,null);
     const tick=(p,q,count=1)=>{const t=labAt(p,labSub(q,p),.5),u=labSub(q,p).map(v=>v/labDist(p,q)),v=[-u[1],u[0]];for(let i=0;i<count;i++){const k=labAt(t,u,(i-(count-1)/2)*6);line(labAt(k,v,-7),labAt(k,v,7),teal,1.8,{'data-ag-diagonal-half':String(count)})}};
     tick(c,m);tick(m,e);if(d.type!=='build-kite-diagonals'){const count=['build-square-diagonal','build-rectangle-diagonal'].includes(d.type)?1:2;tick(a,m,count);tick(m,b,count)}
     circle(m,3,ink);text(m[0]+21,m[1]-17,'M',16,{'data-ag-diagonal-midpoint':'1','data-ag-point-label':'M','data-ag-label-anchor':m.join(' '),'paint-order':'stroke',stroke:'#fff','stroke-width':3});
     if(d.type==='build-kite-diagonals')dimension(a,m,d.offset+' cm',{outside:[m[0],m[1]+45],lines:dimLines,offset:32});
   }
   if(key&&d.type==='build-circle-chord-radius'){
     const [a,b,c]=st.points;for(const p of [a,b])line(c,p,orange,1.6,{'stroke-dasharray':'5 4','data-ag-chord-radius':'1'});
     dimension(c,a,d.length+' cm',{lines:[...dimLines,[c,b]],outside:[c[0]-80,c[1]-60],offset:25});
   }
   if(key&&d.type==='build-offset-trapezium'){
     const [a,b,c,e]=st.points,f=[e[0],a[1]];
     line(f,e,orange,1.6,{'stroke-dasharray':'5 4','data-ag-trapezium-height':'1'});labelArc(...f,15,0,90,null);
     circle(f,3,ink);text(f[0]+16,f[1]+18,'F',16,{'data-ag-point-label':'F','data-ag-label-anchor':f.join(' '),'paint-order':'stroke',stroke:'#fff','stroke-width':3});
     dimension(f,e,d.length+' cm',{lines:[...dimLines,[f,e]],outside:[f[0]+70,f[1]-40],offset:24});
     dimension(a,f,d.offset+' cm',{lines:[...dimLines,[f,e]],outside:[f[0],f[1]+50],offset:52});
   }
   if(key&&d.type==='build-isosceles-trapezium'){
     const [a,b,c,e]=st.points,m=labAt(a,labSub(b,a),.5),n=labAt(c,labSub(e,c),.5);
     line(m,n,orange,1.5,{'stroke-dasharray':'5 4','data-ag-trapezium-height':'1'});dimension(m,n,d.length+' cm',{outside:[m[0]+30,m[1]]});
     for(const [p,q] of [[a,e],[b,c]]){const t=labAt(p,labSub(q,p),.5),u=labSub(q,p).map(x=>x/labDist(p,q)),v=[-u[1],u[0]];line(labAt(t,v,-8),labAt(t,v,8),teal,2,{'data-ag-equal-leg':'1'})}
   }
   if(key&&d.type==='build-find-circle-centre'){
     const [a,b,c,o]=st.points;
     for(const [p,q] of [[a,b],[b,c]]){const m=labAt(p,labSub(q,p),.5),v=labSub(q,p),n=[-v[1]/Math.hypot(...v),v[0]/Math.hypot(...v)],h=Math.max(45,labDist(m,o)+20);line(labAt(m,n,-h),labAt(m,n,h),orange,1.6,{'stroke-dasharray':'5 4','data-ag-circle-centre-bisector':'1'})}
     for(const p of [a,b,c])line(o,p,orange,1.3,{'stroke-dasharray':'5 4'});
   }
   if(key&&locusChallenge(d.type)){
     const eq=d.type==='build-equidistant-locus',mid=labAt(st.points[0],labSub(st.points[1],st.points[0]),.5),p=st.points[eq?3:2],q=st.points[eq?4:3];
     line(p,q,orange,1.5,{'stroke-dasharray':'5 4','data-ag-locus-bisector':'1'});
     if(eq)dimension(mid,p,d.length+' cm',{outside:[mid[0]+30,mid[1]]});
     else {dimension(st.points[0],p,d.length+' cm',{outside:[st.points[0][0]-20,p[1]-20]});dimension(st.points[1],p,d.length+' cm',{outside:[st.points[1][0]+20,p[1]-20]})}
   }
   if(key&&d.type==='build-external-tangents'){
     const a=st.points[0],b=st.points[1];
     for(const p of st.points.slice(2,4)){line(a,p,orange,1.6,{'stroke-dasharray':'5 4'});const u=labSub(a,p),v=labSub(b,p),q=labAt(p,u,12/Math.hypot(...u)),r=labAt(p,v,12/Math.hypot(...v));path('M '+q.join(' ')+' L '+[q[0]+r[0]-p[0],q[1]+r[1]-p[1]].join(' ')+' L '+r.join(' '),{stroke:teal,'stroke-width':2,'data-ag-external-tangent-right-angle':'1'})}
     dimension(a,st.points[3],d.length+' cm',{outside:[a[0]-30,a[1]-30]});
   }
   if(key&&inscribedSides(d.type)){const n=inscribedSides(d.type),verts=st.points.slice(2,2+n),p=verts[0];if(n%2===0){for(let i=0;i<n/2;i++)line(verts[i],verts[i+n/2],orange,1.5,{'stroke-dasharray':'5 4','data-ag-inscribed-diameter':'1'})}else for(const v of verts)line(st.points[0],v,orange,1.5,{'stroke-dasharray':'5 4','data-ag-inscribed-radius':'1'});dimension(st.points[0],p,d.length+' cm',{outside:[p[0],p[1]+25]});if(n===6)dimension(p,verts[1],d.length+' cm',{outside:[p[0]+25,p[1]-25]})}
   if(key&&centreChallenge(d.type)){
     const spec=centreChallenge(d.type),pts=st.points.slice(0,3),model=triangleCentres(pts),centre=st.points[3],guide=(a,b)=>line(a,b,orange,1.6,{'stroke-dasharray':'5 4','data-ag-centre-construction':spec.kind});
     for(let i=0;i<3;i++){
       if(spec.kind==='centroid')guide(pts[i],model.midpoints[i]);
       if(spec.kind==='incentre')guide(pts[i],model.bisectorFeet[i]);
       if(spec.kind==='orthocentre')guide(pts[i],model.altitudeFeet[i]);
       if(spec.kind==='circumcentre'){const m=model.midpoints[i],v=labSub(pts[(i+2)%3],pts[(i+1)%3]),norm=[-v[1]/Math.hypot(...v),v[0]/Math.hypot(...v)],h=Math.max(35,labDist(m,centre)+12);guide(labAt(m,norm,-h),labAt(m,norm,h))}
     }
     if(spec.kind==='incentre')for(const p of model.contacts)guide(centre,p);
     if(spec.kind==='circumcentre')for(const p of pts)guide(centre,p);
     labelArc(...pts[0],38,0,d.angle,d.angle+'°');
   }
   if(key&&d.type==='build-angle-bisector'){labelArc(...st.points[0],40,0,d.angle/2,d.angle/2+'°');labelArc(...st.points[0],40,d.angle/2,d.angle/2,d.angle/2+'°')}
   if(key&&d.type==='build-golden-section'){const p=st.points[2],a=st.points[0],b=st.points[1];dimension(a,p,'≈ 3.71 cm',{outside:[(a[0]+p[0])/2,a[1]+35]});dimension(p,b,'≈ 2.29 cm',{outside:[(p[0]+b[0])/2,b[1]+35]})}
   if(key&&['build-hypotenuse','build-semicircle'].includes(d.type)){const p=st.points[2],a=st.points[0],b=st.points[1],u=labSub(a,p),v=labSub(b,p),q=labAt(p,u,16/Math.hypot(...u)),r=labAt(p,v,16/Math.hypot(...v));path('M '+q.join(' ')+' L '+[q[0]+r[0]-p[0],q[1]+r[1]-p[1]].join(' ')+' L '+r.join(' '),{stroke:teal,'stroke-width':2,'data-ag-construction-right-angle':'1'})}
   if(key&&d.type==='build-thirds'){for(let i=0;i<3;i++){const p=labAt(st.points[0],labSub(st.points[1],st.points[0]),(i+.5)/3);line([p[0],p[1]-8],[p[0],p[1]+8],teal,2,{'data-ag-thirds-tick':'1'})}}
   if(key&&['build-midpoint','build-bisector'].includes(d.type)){const m=d.type==='build-midpoint'?st.points[2]:st.points[4];for(const p of [labAt(st.points[0],labSub(m,st.points[0]),.5),labAt(m,labSub(st.points[1],m),.5)])line([p[0],p[1]-8],[p[0],p[1]+8],teal,2,{'data-ag-midpoint-tick':'1'});if(d.type==='build-bisector')labelArc(...m,25,0,90,null)}
   if(!free&&['build-rectangle','build-square'].includes(d.type)){for(let i=0;i<4;i++){const p=st.points[i],u=st.points[(i+1)%4],v=st.points[(i+3)%4],a=polar(...p,16,labAngle(p,u)),b=polar(...p,16,labAngle(p,v));path('M '+a.join(' ')+' L '+[a[0]+b[0]-p[0],a[1]+b[1]-p[1]].join(' ')+' L '+b.join(' '),{stroke:teal,'stroke-width':2})}}
   let bounds=[ox,oy,ww,hh];if(key){const ps=d.type==='build-circle'?[st.points[0]]:st.points.slice();if(['build-hypotenuse','build-semicircle'].includes(d.type)){const p=st.points[3],r=labDist(st.points[0],p);ps.push([p[0]-r,p[1]-r],[p[0]+r,p[1]+r])}if(['build-circle','build-tangent','build-external-tangents'].includes(d.type)||inscribedSides(d.type)){const p=st.points[0],r=40*d.length;ps.push([p[0]-r,p[1]-r],[p[0]+r,p[1]+r])}if(st.givenCircle){const {o,r}=st.givenCircle;ps.push([o[0]-r,o[1]-r],[o[0]+r,o[1]+r])}if(centreChallenge(d.type)||locusChallenge(d.type)||commonTangentChallenge(d.type))for(const c of st.circles){const p=st.points[c.i];ps.push([p[0]-c.r,p[1]-c.r],[p[0]+c.r,p[1]+c.r])}const xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),pad=65;bounds=[Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)-Math.min(...xs)+2*pad,Math.max(...ys)-Math.min(...ys)+2*pad]}const out=frame(...bounds);if(key)out.setAttribute('data-ag-construction-key','1');if(free){out.setAttribute('data-ag-workspace-mm',ww/4+' '+hh/4);out.setAttribute('width',ww/4+'mm');out.setAttribute('height',hh/4+'mm')}return out;
 }
 if(mode==='construct'&&labTypes.includes(d.type)&&!teacher){
   add('rect',{x:24,y:24,width:752,height:552,fill:'#fff',stroke:'#c4d3cf','stroke-width':1.5,'stroke-dasharray':'5 5','data-ag-pupil-working':'1'});
   if(d.type==='build-copy-angle'){const st=labEmpty(false,d),pts=st.points.map(p=>[p[0],p[1]+90]);line(pts[0],pts[1],ink,2);line(pts[0],pts[2],ink,2);for(let i=0;i<3;i++){circle(pts[i],3,ink);text(pts[i][0],pts[i][1]+(i===2?-12:20),['A','B','C'][i],16,{'data-ag-label-anchor':pts[i].join(' '),'data-ag-given-point':'1'})}}
   if(externalPointChallenge(d.type)){const st=labEmpty(false,d),pts=st.points.map(p=>[p[0],p[1]+45]);line(pts[0],pts[1],ink,2);for(let i=0;i<3;i++){circle(pts[i],3,ink);text(pts[i][0],pts[i][1]+(i===2?-12:20),['A','B','P'][i],16,{'data-ag-label-anchor':pts[i].join(' '),'data-ag-given-point':'1'})}}
   if(d.type==='build-find-circle-centre'){const st=labEmpty(false,d),g=st.givenCircle;add('circle',{cx:g.o[0],cy:g.o[1]+90,r:g.r,fill:'none',stroke:ink,'stroke-width':2,'data-ag-given-circle':'1'});const pts=st.points.map(p=>[p[0],p[1]+90]);line(pts[0],pts[1],ink,2);for(let i=0;i<2;i++){circle(pts[i],3,ink);text(pts[i][0],pts[i][1]+20,['A','B'][i],16,{'data-ag-label-anchor':pts[i].join(' '),'data-ag-given-point':'1'})}}
   return frame(0,0,800,600);
 }
 if(mode==='construct'){
   const show=teacher||explore||options.attempt!=null,aa=teacher||explore?a:options.attempt??0,l=teacher||explore?d.length:options.length??0;
   const x=340,y=302,unit=40,B=[x+6*unit,y],C=polar(x,y,l*unit,aa);
   for(let gx=20;gx<=780;gx+=unit)line([gx,22],[gx,342],'#e0e9e6',1);for(let gy=22;gy<=342;gy+=unit)line([20,gy],[780,gy],'#e0e9e6',1);
   line([x,y],B,ink,4);text(x-18,y+20,'A',26);text(B[0]+16,B[1]+20,'B',26);dimension([x,y],B,'6 cm',{outside:[x,y+100],size:16});
   if(show&&l>0&&aa>0){line([x,y],C,teal,4);line(C,B,ink,4);text(C[0],C[1]-14,'C',26);labelArc(x,y,43,0,aa,aa+'°');const mid=labAt([x,y],labSub(C,[x,y]),.5);dimension([x,y],C,l+' cm',{outside:labAt(mid,labSub(mid,B),1),lines:[[[x,y],B],[C,B]],size:16})}
   text(400,402,'Scale: each grid square represents 1 cm',25);return svg
 }

 if(mode==='loci'&&d.locusState?.kind==='custom'){
   const st=d.locusState,{points}=customResolve(st),attrs={'data-ag-custom-object':'1'};
   const bounds=options.dynamicBounds||customBounds(st,options.paper?48:24);if(st.grid&&!options.paper){const [x,y,w,h]=bounds,defs=add('defs',{}),pattern=add('pattern',{id:'ag-custom-grid',width:40,height:40,patternUnits:'userSpaceOnUse'},null,defs);add('path',{d:'M40 0H0V40',fill:'none',stroke:'#e3ebe8','stroke-width':1},null,pattern);add('rect',{x,y,width:w,height:h,fill:'url(#ag-custom-grid)','data-ag-custom-grid':'1'})}
   for(const object of st.objects||[]){const [a,b]=object.refs.map(id=>points[id]);if(!a||!b||labDist(a,b)<1e-8)continue;
     if(object.op==='circle')add('circle',{cx:a[0],cy:a[1],r:labDist(a,b),fill:'none',stroke:teal,'stroke-width':2,...attrs});
     else if(object.op==='line'){const angle=labAngle(a,b);line(rayEnd(a,angle+180,bounds),rayEnd(a,angle,bounds),teal,2,attrs)}
     else line(a,b,teal,2.5,attrs);
   }
   for(const [name,trail] of Object.entries(st.traces||{}))for(const pts of traceParts(trail))add('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:orange,'stroke-width':2,'data-ag-locus-trace':name});
   for(const n of st.nodes||[]){const p=points[n.id];if(!p)continue;const movable=CUSTOM_OPERATIONS[n.op]?.place;if(st.traceNames?.includes(n.id)&&!options.paper)add('circle',{cx:p[0],cy:p[1],r:10,fill:'none',stroke:orange,'stroke-width':2});add('circle',{cx:p[0],cy:p[1],r:movable?5.5:4,fill:movable?teal:ink,'data-ag-custom-point':n.id,'data-ag-custom-movable':String(!!movable)});text(p[0]+12,p[1]-10,n.id,15,{'paint-order':'stroke',stroke:'#fff','stroke-width':3})}
   return frame(...bounds);
 }
 if(mode==='loci'){
   const st=d.locusState||locusInitial(),preset=locusPreset(st.kind,st.params),points=locusPoints(st),P=points.P,showM=st.showMidpoint||st.traceNames?.includes('M')||st.traces?.M?.length,guideAttrs={fill:'none',stroke:'#83a99f','stroke-width':1.6,'stroke-dasharray':'6 5','data-ag-locus-guide':'1'};
   if(st.showLocus)for(const g of preset.guides){if(g.circle){const [cx,cy,r]=g.circle;add('circle',{cx,cy,r,...guideAttrs})}else if(g.ellipse){const [cx,cy,rx,ry]=g.ellipse;add('ellipse',{cx,cy,rx,ry,...guideAttrs})}else if(g.polyline)add('polyline',{points:g.polyline.map(p=>p.join(',')).join(' '),...guideAttrs});else line(...g.line,'#83a99f',1.6,guideAttrs)}
   for(const g of preset.objects?.(P)||[]){const [cx,cy,r]=g.circle;add('circle',{cx,cy,r,fill:'none',stroke:ink,'stroke-width':2.2,'data-ag-constraint-circle':'1'})}
   for(const [name,trail] of Object.entries(st.traces||{}))for(const pts of traceParts(trail))add('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:name==='P'?orange:'#5385c5','stroke-width':2.4,'stroke-linejoin':'round','stroke-linecap':'round','data-ag-locus-trace':name});
   if(preset.shape)add('polygon',{points:preset.shape.map(n=>points[n].join(',')).join(' '),fill:'#dceee9','fill-opacity':.45,stroke:'none','data-ag-constrained-shape':st.kind});
   for(const [a,b] of preset.links){const fixed=a in preset.anchors&&b in preset.anchors;line(points[a],points[b],fixed?ink:teal,fixed?1.5:2.5,fixed&&!preset.shape?{'stroke-dasharray':'5 4'}:{})}
   for(const n of preset.rightCorners||[]){const i=preset.shape.indexOf(n),p=points[n],a=points[preset.shape[(i+1)%preset.shape.length]],b=points[preset.shape[(i+preset.shape.length-1)%preset.shape.length]],u=labSub(a,p),v=labSub(b,p),q=labAt(p,u,13/Math.hypot(...u)),r=labAt(p,v,13/Math.hypot(...v));add('polyline',{points:[q,[q[0]+r[0]-p[0],q[1]+r[1]-p[1]],r].map(p=>p.join(',')).join(' '),fill:'none',stroke:teal,'stroke-width':1.7,'data-ag-constraint-right-angle':n})}
   for(const [a,n,b] of preset.rightTriples||[]){const p=points[n],u=labSub(points[a],p),v=labSub(points[b],p),lu=Math.hypot(...u),lv=Math.hypot(...v);if(lu<1e-6||lv<1e-6)continue;const q=labAt(p,u,Math.min(13,lu*.5)/lu),r=labAt(p,v,Math.min(13,lv*.5)/lv);add('polyline',{points:[q,[q[0]+r[0]-p[0],q[1]+r[1]-p[1]],r].map(p=>p.join(',')).join(' '),fill:'none',stroke:teal,'stroke-width':1.7,'data-ag-constraint-right-angle':n})}
   for(const [a,b] of preset.equalEdges||[]){const p=points[a],q=points[b],m=labAt(p,labSub(q,p),.5),angle=labAngle(p,q)+90;line(polar(...m,7,angle),polar(...m,7,angle+180),teal,2,{'data-ag-constraint-equal-side':'1'})}
   const namePoint=(p,name,movable=false)=>{if(st.traceNames?.includes(name)&&!options.paper)add('circle',{cx:p[0],cy:p[1],r:11,fill:'none',stroke:name==='P'?orange:'#5385c5','stroke-width':2});add('circle',{cx:p[0],cy:p[1],r:movable?6:4,fill:movable?teal:ink,'data-ag-locus-point':name});const neighbours=preset.links.filter(l=>l.includes(name)).map(l=>points[l.find(n=>n!==name)]),q=vertexLabel(p,neighbours[0],neighbours[1],18);text(q[0],q[1]+4,name,16,{'paint-order':'stroke',stroke:'#fff','stroke-width':3})};
   for(const name of Object.keys(points))if((name!=='M'||showM)&&(!preset.hiddenPoints?.includes(name)||st.traceNames?.includes(name)))namePoint(points[name],name,name==='P');
   if(options.paper){
     // Derive the printable extent from actual rendered geometry, including
     // dependent endpoints, guides and traces. The captions live below it.
     let left=65,top=10,right=735,bottom=420;
     const include=(p,rx=0,ry=rx)=>{if(!p||!p.every(Number.isFinite))return;left=Math.min(left,p[0]-rx-40);right=Math.max(right,p[0]+rx+40);top=Math.min(top,p[1]-ry-40);bottom=Math.max(bottom,p[1]+ry+40)};
     Object.values(points).forEach(p=>include(p));
     for(const trail of Object.values(st.traces||{}))for(const p of trail)include(p);
     for(const g of [...(st.showLocus?preset.guides:[]),...(preset.objects?.(P)||[])]){
       if(g.circle)include(g.circle.slice(0,2),g.circle[2]);
       else if(g.ellipse)include(g.ellipse.slice(0,2),g.ellipse[2],g.ellipse[3]);
       else for(const p of g.polyline||g.line||[])include(p);
     }
     let y=bottom+32;const width=right-left,caption=value=>{for(const row of G.exportTools.wrapPaperText(value,width-40,29,400)){text((left+right)/2,y,row,29,{'data-ag-locus-caption':'1'});y+=38}};
     caption(preset.summary(P));caption(preset.rule);if(showM)caption('M is the midpoint of '+Object.keys(preset.anchors)[0]+'P.');
     return frame(left,top,width,y-top+12);
   }
   if(!options.dynamicBounds){text(400,435,preset.summary(P),17);text(400,462,preset.rule,16);if(showM)text(400,484,'M is the midpoint of '+Object.keys(preset.anchors)[0]+'P.',15)}
   return frame(...(options.dynamicBounds||[65,10,670,490]))
 }
 if(mode==='circle'&&['circle-chord-half','circle-chord-distance','circle-arc-length','circle-sector-area','circle-segment-area','circle-tangent-angle'].includes(type)){
   const m=circleInvestigation(d),{O,A,B,M,R,start,span}=m,chord=type.startsWith('circle-chord'),tangent=type==='circle-tangent-angle',segment=type==='circle-segment-area',sector=type==='circle-sector-area',arcPath='M '+A.join(' ')+' A '+R+' '+R+' 0 '+(span>180?1:0)+' 0 '+B.join(' ');
   if(sector)path('M '+O.join(' ')+' L '+A.join(' ')+' A '+R+' '+R+' 0 '+(span>180?1:0)+' 0 '+B.join(' ')+' Z',{fill:'#dcefe8',stroke:'none','data-ag-circle-sector':'1'});
   if(segment)path(arcPath+' Z',{fill:'#f4e0be',stroke:'none','data-ag-circle-segment':'1'});
   add('circle',{cx:O[0],cy:O[1],r:R,fill:'none',stroke:ink,'stroke-width':3,'data-ag-circle-outline':'1'});
   const mark=(p,label,offset)=>{circle(p,3,ink);text(p[0]+offset[0],p[1]+offset[1],label,18,{'data-ag-label-anchor':p.join(' '),'data-ag-point-label':label,'paint-order':'stroke',stroke:'#fff','stroke-width':3})};
   line(O,A,teal,2,{'data-ag-circle-radius':'A'});mark(O,'O',[-20,25]);
   if(tangent){
     const T=[A[0],A[1]-R*Math.tan(d.tangentAngle*D)];
     line([A[0],Math.max(5,T[1]-32)],[A[0],A[1]+50],orange,3,{'data-ag-circle-tangent':'1'});line(O,T,teal,2);
     labelArc(...A,18,90,90,null);labelArc(...O,30,0,d.tangentAngle,d.tangentAngle+'°',{labelRadius:65});
     labelArc(...T,20,180+d.tangentAngle,90-d.tangentAngle,teacher?d.answer+'°':'x',{labelRadius:47});
     mark(A,'A',[20,22]);mark(T,'T',[20,-9]);
   }else{
     line(O,B,teal,2,{'data-ag-circle-radius':'B'});
     for(const [p,name,angle] of [[A,'A',start],[B,'B',start+span]]){const q=exactPolar(...O,R+27,angle);mark(p,name,[q[0]-p[0],q[1]-p[1]+6])}
     if(chord){
       line(A,B,orange,3,{'data-ag-circle-chord':'1'});line(O,M,teal,2,{'data-ag-circle-chord-bisector':'1','stroke-dasharray':'5 4'});mark(M,'M',[0,-16]);labelArc(...M,17,270,90,null);
       const p=type==='circle-chord-half'?labAt(A,labSub(M,A),.5):labAt(O,labSub(M,O),.5);
       text(p[0]+(type==='circle-chord-half'?0:20),p[1]+(type==='circle-chord-half'?-12:0),teacher?d.answer+' cm':'x',18,{'data-ag-circle-unknown':'1','paint-order':'stroke',stroke:'#fff','stroke-width':3});
     }else{
       path(arcPath,{stroke:orange,'stroke-width':4,'data-ag-circle-arc':'1'});
       if(segment)line(A,B,orange,2,{'data-ag-circle-chord':'1'});
       labelArc(...O,28,start,span,span+'°',{labelRadius:58});
     }
   }
   const given=chord?(type==='circle-chord-half'?'AB = '+d.chordLength+' cm':'OA = '+d.radius+' cm · AB = '+d.chordLength+' cm'):tangent?'AT is tangent at A.':'Radius = '+d.radius+' cm';
   text(400,375,given,19,{'data-ag-circle-challenge-given':'1'});
   if(teacher)text(400,415,(chord?(type==='circle-chord-half'?'AM':'OM'):tangent?'Angle OTA':segment?'Segment area':sector?'Sector area':'Arc length')+' = '+d.answer+(tangent?'°':segment||sector?' cm²':' cm'),20,{'data-ag-circle-challenge-answer':'1'});
   return frame(150,0,500,teacher?440:400);
 }
 if(mode==='circle'&&explore&&d.circleView==='equal-tangents'){
   const m=circleTheoremModel(d),{O,R,P,A,B}=m,fmt=v=>v.toFixed(2),markRight=(p,a,b)=>{const u=labAngle(p,a),v=labAngle(p,b);labelArc(...p,18,mod(v-u)<=180?u:v,90,null)},tick=(a,b)=>{const p=labAt(a,labSub(b,a),.5),q=labAngle(a,b);line(exactPolar(...p,7,q+90),exactPolar(...p,7,q-90),orange,2.8,{'data-ag-tangent-equal-mark':'1'})};
   add('circle',{cx:O[0],cy:O[1],r:R,fill:'none',stroke:ink,'stroke-width':3,'data-ag-circle-outline':'1'});
   line(O,A,teal,2.2);line(O,B,teal,2.2);line(A,P,orange,2.8,{'data-ag-equal-tangent':'PA'});line(B,P,orange,2.8,{'data-ag-equal-tangent':'PB'});line(O,P,ink,1.6,{'stroke-dasharray':'5 5','data-ag-tangent-bisector':'1'});
   markRight(A,O,P);markRight(B,O,P);tick(A,P);tick(B,P);
   for(const [name,p] of Object.entries({O,A,B,P})){const q=name==='O'?[p[0]-16,p[1]+14]:name==='P'?[p[0]+23,p[1]+5]:exactPolar(...O,R+24,labAngle(O,p));circle(p,5,teal);text(q[0],q[1]+4,name,18,{'data-ag-label-anchor':p.join(' '),'data-ag-point-label':name,'paint-order':'stroke',stroke:'#fff','stroke-width':3})}
   if(!options.paper)add('circle',{cx:P[0],cy:P[1],r:23,fill:'transparent',stroke:'none','data-ag-circle-handle':'P',cursor:'grab','aria-label':'Move external point P'});
   text(400,400,'Tangents drawn from the same external point are equal.',19,{'data-ag-circle-theorem':'equal-tangents'});
   text(400,430,'PA = PB = '+fmt(m.PA)+' cm',22,{'data-ag-theorem-equation':'1'});
   text(400,459,'OP bisects angle APB: '+fmt(m.halfA)+'° = '+fmt(m.halfB)+'°',18);
   text(400,487,options.paper?'OA and OB meet the tangents at right angles.':'Drag P outside the circle to change the two tangents.',16);
   return frame(40,0,720,505);
 }
 if(mode==='circle'&&explore&&isCircleTheorem(d.circleView)){
   const m=circleTheoremModel(d),{O,R,A,B,C,D:Q,start,span,angles,view}=m,same=view==='same-segment',cyclic=view==='cyclic-quad',central=view==='centre-angle',semi=view==='semicircle',alternate=view==='alternate-segment',fmt=v=>v.toFixed(2)+'°';
   add('circle',{cx:O[0],cy:O[1],r:R,fill:'none',stroke:ink,'stroke-width':3,'data-ag-circle-outline':'1'});
   path('M '+A.join(' ')+' A '+R+' '+R+' 0 '+(span>180?1:0)+' 0 '+B.join(' '),{stroke:orange,'stroke-width':4,'data-ag-theorem-arc':'1'});
   line(A,B,semi?orange:ink,2.2,{'data-ag-theorem-chord':'AB'});line(A,C,teal,2.4);line(B,C,teal,2.4);
   if(same||cyclic){line(A,Q,orange,2.4);line(B,Q,orange,2.4)}
   if(central){line(O,A,orange,2.2);line(O,B,orange,2.2);labelArc(...O,35,start,span,fmt(span),{labelSize:18,labelRadius:57,color:orange,shade:!options.paper})}
   const mark=(p,value)=>{const a=labAngle(p,A),b=labAngle(p,B),sweep=mod(b-a),st=sweep<=180?a:b;labelArc(...p,Math.min(26,R*.22),st,Math.min(sweep,360-sweep),fmt(value),{labelSize:17,labelRadius:Math.min(51,R*.44),color:cyclic&&p===Q?orange:teal,shade:!options.paper})};
   mark(C,m.Cangle);if(same||cyclic)mark(Q,m.Dangle);
   if(alternate){line(m.U,m.T,orange,2.8,{'data-ag-theorem-tangent':'1'});const t=labAngle(A,m.T),b=labAngle(A,B),s=mod(b-t);labelArc(...A,24,s<=180?t:b,Math.min(s,360-s),fmt(m.tangentAngle),{labelSize:17,labelRadius:46});const q=exactPolar(...m.T,15,t);text(q[0],q[1],'T',17,{'data-ag-label-anchor':m.T.join(' '),'data-ag-point-label':'T','paint-order':'stroke',stroke:'#fff','stroke-width':3})}
   if(central||semi){circle(O,4,ink);text(O[0],O[1]+19,'O',17,{'data-ag-label-anchor':O.join(' '),'data-ag-point-label':'O','paint-order':'stroke',stroke:'#fff','stroke-width':3})}
   for(const name of ['A','B','C',...(same||cyclic?['D']:[])]){
     const p=m[name],q=exactPolar(...O,R+25,angles[name]);circle(p,5,teal);text(q[0],q[1]+5,name,18,{'data-ag-label-anchor':p.join(' '),'data-ag-point-label':name,'paint-order':'stroke',stroke:'#fff','stroke-width':3});
     if(!options.paper&&['C','D'].includes(name))add('circle',{cx:p[0],cy:p[1],r:23,fill:'transparent',stroke:'none','data-ag-circle-handle':name,cursor:'grab','aria-label':'Move circle point '+name});
   }
   const rule=central?'The centre angle is twice the angle at the edge.':semi?'A triangle across a diameter always has a right angle.':same?'Angles looking at the same chord from the same side are equal.':alternate?'The tangent–chord angle equals the angle in the opposite segment.':'Opposite angles of a cyclic quadrilateral add to 180°.';
   const equation=central?fmt(span)+' = 2 × '+fmt(m.Cangle):semi?'Angle ACB = '+fmt(m.Cangle):same?'Angle ACB = angle ADB = '+fmt(m.Cangle):alternate?'Angle TAB = angle ACB = '+fmt(m.tangentAngle):fmt(m.Cangle)+' + '+fmt(m.Dangle)+' = 180°';
   text(400,410,rule,18,{'data-ag-circle-theorem':view});
   text(400,441,equation,21,{'data-ag-theorem-equation':'1'});
   text(400,470,options.paper?'A and B define the selected chord.':'Move '+(same||cyclic?'C and D':'C')+' along the circumference to investigate.',16);
   return frame(40,0,720,490);
 }
 if(mode==='circle'&&explore&&CIRCLE_VIEWS.slice(1).some(([k])=>k===d.circleView)){
   const m=circleInvestigation(d),{O,A,B,M,T,U,R,start,span,r}=m,view=d.circleView,show=d.circleEnrichment===true,paper=options.paper;
   svg.setAttribute('data-ag-circle-investigation-view',view);
   const arcPath='M '+A.join(' ')+' A '+R+' '+R+' 0 '+(span>180?1:0)+' 0 '+B.join(' ');
   if(view==='sector')path('M '+O.join(' ')+' L '+A.join(' ')+' A '+R+' '+R+' 0 '+(span>180?1:0)+' 0 '+B.join(' ')+' Z',{fill:'#dcefe8',stroke:'none','data-ag-circle-sector':'1'});
   if(view==='segment')path(arcPath+' Z',{fill:'#f4e0be',stroke:'none','data-ag-circle-segment':'1'});
   add('circle',{cx:O[0],cy:O[1],r:R,fill:'none',stroke:ink,'stroke-width':3,'data-ag-circle-outline':'1'});
   const tangentView=view==='tangent',chordView=view==='chord'||view==='segment';
   line(O,A,teal,2,{'data-ag-circle-radius':'A'});if(!tangentView)line(O,B,teal,2,{'data-ag-circle-radius':'B'});
   if(chordView)line(A,B,orange,3,{'data-ag-circle-chord':'1'});
   if(view==='sector'||view==='segment')path(arcPath,{stroke:orange,'stroke-width':4,'data-ag-circle-arc':'1'});
   if(view==='chord'){
     for(const [p,q] of [[A,M],[M,B]]){const mid=labAt(p,labSub(q,p),.5),angle=labAngle(p,q);line(exactPolar(...mid,7,angle+90),exactPolar(...mid,7,angle-90),orange,2.7,{'data-ag-chord-equal-mark':'1'})}
     if(labDist(O,M)>1e-6){line(O,M,teal,2,{'stroke-dasharray':'5 4','data-ag-circle-chord-bisector':'1'});const a=labAngle(M,O),b=labAngle(M,A);let st=a;if(mod(b-a)>180)st=b;labelArc(...M,14,st,90,null)}
     circle(M,4,ink);const out=labSub(M,O),len=Math.hypot(...out),normal=len>1e-6?out.map(x=>x/len):[Math.sin(start*D),Math.cos(start*D)],mp=labAt(M,normal,paper?35:24);text(...mp,'M',16,{'data-ag-label-anchor':M.join(' '),'data-ag-point-label':'M','paint-order':'stroke',stroke:'#fff','stroke-width':3});
   }
   if(tangentView){line(U,T,orange,3,{'data-ag-circle-tangent':'1'});labelArc(...A,17,mod(start+90),90,null);text(T[0]+12,T[1]+14,'t',18,{'paint-order':'stroke',stroke:'#fff','stroke-width':3})}
   else if(view==='sector'||view==='segment')labelArc(...O,Math.min(33,R*.35),start,span,span.toFixed(2)+'°',{labelSize:17});
   circle(O,4,ink);text(O[0]-13,O[1]+20,'O',16,{'data-ag-label-anchor':O.join(' '),'data-ag-circle-centre':'1','data-ag-point-label':'O','paint-order':'stroke',stroke:'#fff','stroke-width':3});
   for(const [name,p,a] of [['A',A,start],...(!tangentView?[['B',B,start+span]]:[])]){
     const q=exactPolar(...O,R+24,a);circle(p,5,teal);text(q[0],q[1]+5,name,19,{'data-ag-label-anchor':p.join(' '),'data-ag-point-label':name,'paint-order':'stroke',stroke:'#fff','stroke-width':3});
     if(!paper)add('circle',{cx:p[0],cy:p[1],r:22,fill:'transparent',stroke:'none','data-ag-circle-handle':name,cursor:'grab','aria-label':'Move circle point '+name});
   }
   const names={chord:'A perpendicular from the centre cuts a chord in half.',sector:'A sector is bounded by two radii and an arc.',segment:'A segment is bounded by a chord and its arc.',tangent:'A tangent touches the circle at one point, at 90° to the radius.'};
   const heading={chord:labDist(O,M)<1e-6?'AM = MB   ·   AB is a diameter':'AM = MB   ·   OM ⟂ AB',sector:'Arc length = (θ ÷ 360°) × 2πr',segment:'Minor segment = minor sector − triangle',tangent:'Radius ⟂ tangent'};
   // Reserve a small formula band above the circle without moving its model
   // coordinates: the pointer transform remains based on the same geometry.
   const twoLines=show&&(view==='sector'||view==='segment'),top=twoLines?-65:-35;
   text(400,top+24,show||view==='chord'||tangentView?heading[view]:view==='sector'?'Sector: a fraction of a circle':'Segment: between a chord and an arc',22,{'font-weight':700,'data-ag-circle-investigation-heading':view});
   if(view==='chord')text(400,top+51,'Chord and perpendicular bisector',16,{'data-ag-circle-investigation-title':view});
   if(twoLines)text(400,top+50,view==='sector'?'Sector area = (θ ÷ 360°) × πr²':'Major segment = circle − minor segment',19,{'data-ag-circle-investigation-general-formula':view});
   const radiusLines=[[O,A],...(!tangentView?[[O,B]]:[]),...(chordView?[[A,B]]:[]),...(tangentView?[[U,T]]:[]),...(view==='chord'&&labDist(O,M)>1e-6?[[O,M]]:[])];
   const occupied=[labelBox([O[0]-13,O[1]+20],0,'O',paper?29:16),...(!tangentView?[['A',start],['B',start+span]]:[['A',start]]).map(([name,a])=>{const q=exactPolar(...O,R+24,a);return labelBox([q[0],q[1]+5],0,name,paper?29:19)}),...(view==='chord'?[labelBox([Number(svg.querySelector('[data-ag-point-label="M"]').getAttribute('x')),Number(svg.querySelector('[data-ag-point-label="M"]').getAttribute('y'))],0,'M',paper?29:16)]:[]),...(tangentView?[labelBox([T[0]+12,T[1]+14],0,'t',paper?29:18)]:[])];
   const radiusLabel=dimensionPlacement(O,A,'r = '+r+' cm',{size:paper?29:17,offset:22,lines:radiusLines,occupied,bounds:[55,0,745,375],outside:labAt(A,labSub(A,B),1)});
   if(radiusLabel)text(...radiusLabel.p,'r = '+r+' cm',paper?29:17,{'dominant-baseline':'central','paint-order':'stroke',stroke:'#fff','stroke-width':3,transform:'rotate('+radiusLabel.angle+' '+radiusLabel.p.join(' ')+')','data-ag-circle-investigation-radius-label':'1'});
   text(400,395,names[view],19,{'data-ag-circle-investigation-rule':view});let y=425;
   const values=view==='chord'?'AM = MB = '+(m.chord/2).toFixed(2)+' cm · AB = '+m.chord.toFixed(2)+' cm':tangentView?'Angle between radius and tangent = 90°':(span>180?'Major':span===180?'Semicircle':'Minor')+' '+(view==='sector'?'sector':'segment')+' · Central angle = '+span.toFixed(2)+'°';
   text(400,y,values,18,{'data-ag-circle-investigation-value':view});
   if(view==='chord'){const dims=teachingDimensions(add,{bounds:[55,0,745,375],size:paper?29:17,lines:radiusLines,reserved:[...occupied,...(radiusLabel?[radiusLabel.box]:[])]});dims(A,B,'AB = '+m.chord.toFixed(2)+' cm',{outside:labAt(M,labSub(M,O),1),attrs:{'data-ag-circle-chord-dimension':'1'}});if(labDist(O,M)>1e-6)dims(O,M,'OM = '+m.distance.toFixed(2)+' cm',{outside:A,attrs:{'data-ag-circle-distance-dimension':'1'}})}
   if(show&&!tangentView){y+=30;const formula=view==='chord'?'OM = '+m.distance.toFixed(2)+' cm':view==='sector'?'Arc = '+m.arc.toFixed(2)+' cm · Sector area = '+m.sector.toFixed(2)+' cm²':'Arc = '+m.arc.toFixed(2)+' cm · Segment area = '+m.segment.toFixed(2)+' cm²';text(400,y,formula,18,{'data-ag-circle-investigation-formula':view})}
   return frame(45,top,710,y+30-top);
 }
 if(mode==='circle'&&['circle-match-basic','circle-match-lines','circle-match-regions'].includes(type)){
   const R=82,y=124;
   d.circleParts.forEach((name,i)=>{
     const x=140+i*260,o=[x,y],start=d.circleRotations[i],p=exactPolar(x,y,R,start),q=exactPolar(x,y,R,start+110),attrs={'data-ag-match-feature':i,'stroke-width':6};
     // All diagrams use the same radius. Number labels occupy their own band.
     add('circle',{cx:x,cy:y,r:R,fill:name==='Annulus'?'#b7d7cf':'none',stroke:name==='Circumference'?orange:ink,'stroke-width':name==='Circumference'?6:2.5,'data-ag-match-outline':i,...(name==='Circumference'||name==='Annulus'?{'data-ag-match-feature':i}:{})});
     if(name==='Radius')line(o,p,orange,6,attrs);
     else if(name==='Diameter')line(exactPolar(x,y,R,start+180),p,orange,6,attrs);
     else if(name==='Chord')line(p,q,orange,6,attrs);
     else if(name==='Tangent')line(exactPolar(...p,R*.9,start+90),exactPolar(...p,R*.9,start-90),orange,6,attrs);
     else if(name==='Arc')arc(x,y,R,start,110,{...attrs,stroke:orange});
     else if(name==='Sector'||name==='Segment'){
       const prefix=name==='Sector'?'M '+o.join(' ')+' L ':'M ';
       path(prefix+p.join(' ')+' A '+R+' '+R+' 0 0 0 '+q.join(' ')+' Z',{fill:'#b7d7cf',stroke:ink,'stroke-width':2.5,'data-ag-match-feature':i});
     }else if(name==='Annulus')add('circle',{cx:x,cy:y,r:R*.56,fill:'#fff',stroke:ink,'stroke-width':2.5});
     circle(o,3,ink);
     text(x,265,String(i+1),26,{'font-weight':700,'data-ag-match-number':i+1});
     if(teacher)text(x,302,name,24,{'data-ag-match-answer':i+1});
   });
   return frame(0,0,800,teacher?325:285);
 }
 if(mode==='circle'){
   const r=d.radius||5,x=400,y=180,R=explore?65+6*r:145,p=[x,y],left=[x-R,y],right=[x+R,y],top=[x,y-R];
   const highlight=d.part||'Radius',isPart=type==='circle-part',rad=explore||teacher&&!isPart||type!=='circle-radius'&&!isPart||isPart&&highlight==='Radius',dia=explore||teacher&&!isPart&&['circle-radius','circle-diameter'].includes(type)||type==='circle-radius'||isPart&&highlight==='Diameter';
   add('circle',{cx:x,cy:y,r:R,fill:shapeFill,stroke:isPart&&highlight==='Circumference'?orange:ink,'stroke-width':isPart&&highlight==='Circumference'?5:3,'data-ag-circle-outline':'1'});
   // Paper rendering enlarges small text to 29 units. Allow for the actual
   // rendered label size rather than reusing the smaller screen offsets.
   const pointSize=options.paper?29:13,symbolSize=options.paper?29:17,pointGap=pointSize+4,symbolGap=symbolSize*.75+6;
   const pointLabel=(q,name)=>text(q[0],q[1],name,pointSize,{'dominant-baseline':'central','data-ag-point-label':name});
   const symbolLabel=(q,name,a,b)=>{let angle=Math.atan2(b[1]-a[1],b[0]-a[0])/D;if(angle>90)angle-=180;if(angle<=-90)angle+=180;text(q[0],q[1],name,symbolSize,{'dominant-baseline':'central','font-style':'italic','data-ag-circle-symbol':name,transform:'rotate('+angle+' '+q.join(' ')+')'})};
   if(dia){if(explore){line(left,p,teal,4,{'data-ag-diameter-half':'left'});line(p,right,orange,4,{'data-ag-diameter-half':'right'});for(const k of [-1,1]){const mx=x+k*R*.5;line([mx,y-7],[mx,y+7],ink,2,{'data-ag-radius-equal-mark':'1'})}symbolLabel([x-R*.55,y+symbolGap],'D',left,right)}else{line(left,right,isPart?orange:teal,isPart?4:2.5);if(!isPart)symbolLabel([x-R*.55,y+symbolGap],'D',left,right)}}
   if(rad){const end=exactPolar(x,y,R,55);line(p,end,isPart?orange:teal,isPart?4:2.5,{'data-ag-circle-radius-line':'1'});if(!isPart){const mid=polar(x,y,R*.58,55),offset=polar(...mid,symbolGap,-35);symbolLabel(offset,'r',p,end)}}
   add('circle',{cx:x,cy:y,r:isPart&&highlight==='Centre'?7:3.5,fill:isPart&&highlight==='Centre'?orange:ink,'data-ag-circle-centre':'1'});
   if(!isPart){pointLabel([x,y+pointGap],'O');if(dia){for(const [p,name,dx] of [[left,'A',-pointGap],[right,'B',pointGap]]){circle(p,2.8,ink);pointLabel([p[0]+dx,p[1]],name)}}if(rad){const end=exactPolar(x,y,R,55),pos=polar(x,y,R+pointGap,55);circle(end,2.8,ink);pointLabel(pos,dia?'C':'A')}}
   let baseline=365;
   if(isPart){if(teacher)text(x,baseline,highlight,19);return frame(200,12,400,teacher?380:338)}
   const given=explore||teacher?'r = '+r+' cm     ·     D = '+2*r+' cm':type==='circle-radius'?'D = '+2*r+' cm':'r = '+r+' cm';
   text(x,baseline,given,18,{'data-ag-circle-values':'1'});
   if(explore)text(x,-6,'D = 2r  (Diameter = 2 × radius)',20,{'font-weight':700,'data-ag-circle-rule':'1'});
   else if(teacher&&['circle-radius','circle-diameter'].includes(type)){baseline+=25;text(x,baseline,'D = 2r  (Diameter = 2 × radius)',17,{'data-ag-circle-rule':'1'})}
   if(explore&&d.circleEnrichment){
     text(x,-58,'Circumference: C = πD = 2πr',20,{'font-weight':700,'data-ag-circle-formula':'circumference'});
     text(x,-32,'Area: A = πr²',20,{'font-weight':700,'data-ag-circle-formula':'area'});
     baseline+=26;text(x,baseline,'C = 2 × π × '+r+' ≈ '+(2*Math.PI*r).toFixed(2)+' cm',16,{'data-ag-circle-working':'circumference'});
     baseline+=25;text(x,baseline,'A = π × '+r+'² ≈ '+(Math.PI*r*r).toFixed(2)+' cm²',16,{'data-ag-circle-working':'area'});
   }
   if(teacher&&['circle-area','circle-circumference'].includes(type)){
     const area=type==='circle-area';baseline+=26;text(x,baseline,area?'A = πr²':'C = 2πr',17,{'data-ag-circle-formula':area?'area':'circumference'});
     baseline+=23;text(x,baseline,(area?'A = 3.14 × '+r+'²':'C = 2 × 3.14 × '+r)+' = '+d.answer+(area?' cm²':' cm'),16,{'data-ag-circle-working':area?'area':'circumference'});
   }
   const topEdge=explore?(d.circleEnrichment?-85:-32):12;
   return frame(190,topEdge,420,baseline+24-topEdge);
 }
 if(mode==='polygon'&&['rectangle-length','diagonal-equal','diagonal-bisect','diagonal-perpendicular','parallel-count','shape-family','isosceles-angle'].includes(type)){
   let pts;
   if(type==='isosceles-angle'){
     pts=fit(trianglePoints(d.angles[0],d.angles[1]));polygon(pts);
     for(const i of [0,1]){const p=pts[i],q=pts[2],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2],a=Math.atan2(q[1]-p[1],q[0]-p[0]);line([mid[0]-9*Math.sin(a),mid[1]+9*Math.cos(a)],[mid[0]+9*Math.sin(a),mid[1]-9*Math.cos(a)],teal,3)}
     pts.forEach((p,i)=>corner(pts,i,i===0&&!teacher?'x':i===1&&!teacher?null:d.angles[i]+'°'));return polygonFrame(pts)
   }
   if(type==='rectangle-length')pts=fit([[0,0],[d.width,0],[d.width,d.height],[0,d.height]]);
   else if(d.shape==='Square')pts=fit([[0,0],[200,0],[200,200],[0,200]]);
   else if(d.shape.startsWith('Rectangle'))pts=fit([[0,0],[320,0],[320,190],[0,190]]);
   else if(d.shape.startsWith('Rhombus'))pts=fit([[0,0],[200,0],polar(200,0,200,65),polar(0,0,200,65)]);
   else if(d.shape==='Trapezium')pts=fit([[0,0],[320,0],[240,-180],[70,-180]]);
   else pts=fit([[0,0],[320,0],polar(320,0,180,65),polar(0,0,180,65)]);
   polygon(pts);
   if(type==='rectangle-length'){pts.forEach((p,i)=>{corner(pts,i,null);const q=pts[(i+1)%4],m=labAt(p,labSub(q,p),.5);dimension(p,q,i===d.missingSide&&!teacher?'x':(i%2?d.height:d.width)+' cm',{outside:labAt(m,labSub(m,[400,210]),1),lines:pts.map((p,i)=>[p,pts[(i+1)%4]]),size:16,offset:25})})}
   else if(type.startsWith('diagonal-')){line(pts[0],pts[2],teal,3,{'stroke-dasharray':'7 4','data-ag-inspect-segment':'AC'});line(pts[1],pts[3],orange,3,{'stroke-dasharray':'7 4','data-ag-inspect-segment':'BD'});const u=labSub(pts[2],pts[0]),v=labSub(pts[3],pts[1]),o=labAt(pts[0],u,labCross(labSub(pts[1],pts[0]),v)/labCross(u,v));add('circle',{cx:o[0],cy:o[1],r:3,fill:ink,'data-ag-inspect-point':'O'});text(o[0]+13,o[1]-10,'O',15,{'data-ag-label-anchor':o.join(' '),'data-ag-point-label':'O'});if(teacher){const yes=d.answer==='Yes';text(400,410,yes?({'diagonal-equal':'Equal diagonals','diagonal-bisect':'Diagonals bisect each other','diagonal-perpendicular':'Perpendicular diagonals'}[type]):({'diagonal-equal':'Diagonals are not always equal','diagonal-bisect':'Diagonals do not always bisect each other','diagonal-perpendicular':'Diagonals are not always perpendicular'}[type]),18);return frame(70,0,660,440)}}
   return polygonFrame(pts,80)
 }

 if(mode==='polygon'&&(type==='triangle-inequality'||explore&&d.shapeView==='triangle-inequality')){
   const lengths=inequalitySettings(d),m=triangleInequality(lengths),[a,b,c]=m.sorted,show=explore?d.inequalityReveal===true:teacher,scale=480/c,fmt=n=>String(Number(n.toFixed(2)));
   lengths.forEach((n,i)=>{const y=55+i*52;line([90,y],[90+n*scale,y],i===0?teal:i===1?orange:ink,5,{'data-ag-inequality-side':i});text(65,y+6,['a','b','c'][i],20);text(665,y+7,fmt(n)+' cm',22,{'data-ag-inequality-given':i})});
   if(show){
     const y=350,s=Math.min(420/c,m.kind==='valid'?140/Math.max(1e-12,-m.points[2][1]):420/c),left=400-c*s/2,A=[left,y],B=[left+c*s,y];
     line(A,B,ink,4,{'data-ag-inequality-baseline':'1'});
     if(m.kind==='valid'){
       const C=[left+m.points[2][0]*s,y+m.points[2][1]*s];line(A,C,teal,4,{'data-ag-inequality-result-side':'1'});line(B,C,orange,4,{'data-ag-inequality-result-side':'1'});circle(C,4,teal);
       text(400,384,'The sides meet and enclose an area.',19);
     }else{
       const p=[left+a*s,y-40],q=[left+(c-b)*s,y-40];line([left,y-40],p,teal,5,{'data-ag-inequality-result-side':'1'});line(q,[left+c*s,y-40],orange,5,{'data-ag-inequality-result-side':'1'});
       if(m.kind==='impossible')line(p,q,'#9aa9a8',2,{'stroke-dasharray':'5 4','data-ag-inequality-gap':'1'});else circle(p,4,teal);
       text(400,384,m.kind==='flat'?'They meet only in a straight line.':'The two shorter sides cannot meet.',19);
     }
     text(400,423,fmt(a)+' + '+fmt(b)+' '+(m.kind==='valid'?'>':m.kind==='flat'?'=':'<')+' '+fmt(c),26,{'data-ag-inequality-equation':'1'});
     text(400,458,m.kind==='valid'?'Triangle possible':m.kind==='flat'?'No triangle — zero area':'No triangle — gap remains',22,{'data-ag-inequality-result':m.kind});
   }else text(400,273,'Could these lengths close into a triangle?',22);
   return frame(0,0,800,480)
 }
 if(mode==='polygon'&&(type==='triangle-criterion'||explore&&d.shapeView==='triangle-criterion')){
   const model=triangleCriterion(d.criterion,d.criterionSize),show=explore?d.criterionReveal===true:teacher,pair=show?model.triangles:model.triangles.slice(0,1),bounds=model.triangles.map(pts=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}),scale=Math.min(...bounds.map(([x,y,r,b])=>Math.min(260/(r-x),205/(b-y))));
   const fmt=v=>String(Number(v.toFixed(2)));
   pair.forEach((pts,j)=>{const [x,y,r,b]=bounds[j],cx=show?(j?595:205):400,placed=pts.map(([u,v])=>[cx+(u-(x+r)/2)*scale,158+(v-(y+b)/2)*scale]),names=j?['D','E','F']:['A','B','C'],properties=triangleProperties(pts);
     polygon(placed,names);text(cx,20,show?'Possible triangle '+(j+1):'Given information',20);
     for(const i of model.edges){line(placed[i],placed[(i+1)%3],teal,4,{'data-ag-criterion-edge':j+':'+i})}
     for(const i of model.angles)corner(placed,i,null);
     const givens=[...model.edges.map(i=>names[i]+names[(i+1)%3]+' = '+fmt(properties.lengths[i])+' cm'),...model.angles.map(i=>'∠'+names[i]+' = '+fmt(properties.angles[i])+'°')];
     givens.forEach((v,i)=>text(cx,294+i*26,v,19,{'data-ag-criterion-given':j+':'+i}));
   });
   if(show){text(400,397,model.unique?'Yes — '+model.kind+' fixes the triangle':'No — '+model.kind+' does not guarantee congruence',22,{'data-ag-criterion-result':model.unique?'yes':'no'});const lines=model.kind==='SSA'?['Two different third vertices satisfy the givens.','Both triangles have the stated sides and angle, but differ in shape.']:model.kind==='AAA'?['The angles fix the shape, not the size.','An enlargement has the same three angles.']:model.kind==='SSS'?['Three side lengths fix the shape and size.','Rotation or reflection does not change congruence.']:model.kind==='SAS'?['The given angle lies between the two given sides.','It fixes the remaining side.']:model.kind==='ASA'?['Two angles fix the third; the side fixes the size.']:['The right angle, hypotenuse and one leg fix the triangle.'];lines.forEach((v,i)=>text(400,430+i*25,v,17,{'data-ag-criterion-explanation':'1'}))}
   return frame(0,0,800,show?480:385)
 }
 if(mode==='polygon'&&(type==='triangle-comparison'||explore&&d.shapeView==='triangle-comparison')){
   const pair=triangleComparison(d.comparison),result=triangleComparisonResult(...pair),show=!explore?teacher:d.comparisonReveal!==false,measure=!explore||d.comparisonMeasures!==false;
   const bounds=pair.map(pts=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}),scale=Math.min(...bounds.map(([x,y,r,b])=>Math.min(270/(r-x),220/(b-y))));
   pair.forEach((pts,j)=>{const [x,y,r,b]=bounds[j],cx=j?595:205,names=j?['D','E','F']:['A','B','C'],placed=pts.map(([u,v])=>[cx+(u-(x+r)/2)*scale,165+(v-(y+b)/2)*scale]);polygon(placed,names);corner(placed,0,null);
     text(cx,24,'Triangle '+names.join(''),22,{'data-ag-comparison-title':j});
     if(measure){const lengths=pts.map((p,i)=>labDist(p,pts[(i+1)%3])),fmt=n=>String(Number(n.toFixed(2)));for(let i=0;i<3;i++)text(cx,312+i*29,names[i]+names[(i+1)%3]+' = '+fmt(lengths[i])+' cm',19,{'data-ag-comparison-length':j+':'+i})}
   });
   if(show){text(400,418,result.label,24,{'data-ag-comparison-result':'1'});text(400,451,result.label==='Congruent'?'Same shape and size; rotation and reflection preserve lengths.':result.factor===null?'The corresponding side-length ratios are not all equal.':'Same shape; scale factor '+Number(result.factor.toFixed(2))+'. Corresponding angles are equal.',17,{'data-ag-comparison-explanation':'1'});}
   return frame(0,0,800,480)
 }
 if(mode==='polygon'&&['area-same-base','area-same-perimeter','perimeter-same-area'].includes(type)){
   return areaComparisonGraphic(areaComparison(d.areaComparisonKind,d.areaComparisonValue,d.baseLength,d.height),teacher,true);
 }
 if(mode==='polygon'&&['similar-side','pythagoras'].includes(type)){
   if(type==='similar-side'){
     const ratio=d.length/d.baseLength,k=d.factor,scale=Math.min(100,260/k,230/(ratio*k)),small=[[135,310],[135+scale,310],[135,310-scale*ratio]],large=[[430,310],[430+scale*k,310],[430,310-scale*k*ratio]];
     for(const [pts,factor,names] of [[small,1,['A','B','C']],[large,k,['D','E','F']]]){
       polygon(pts,names);corner(pts,0,null);const edges=pts.map((p,i)=>[p,pts[(i+1)%3]]);
       dimension(pts[0],pts[1],d.baseLength*factor+' cm',{outside:[pts[0][0],360],size:15,lines:edges});
       dimension(pts[0],pts[2],factor===1?d.length+' cm':teacher?d.answer+' cm':'x',{outside:[pts[0][0]-70,200],size:15,lines:edges});
     }
     return frame(40,35,730,355)
   }
   const pts=fit([[0,0],[d.baseLength,0],[0,-d.length]]),edges=pts.map((p,i)=>[p,pts[(i+1)%3]]);
   polygon(pts);corner(pts,0,null);
   for(const [i,j,label] of [[0,1,!teacher&&d.missingSide==='base'?'x':d.baseLength+' cm'],[0,2,!teacher&&d.missingSide==='height'?'x':d.length+' cm'],[1,2,!teacher&&(!d.missingSide||d.missingSide==='hypotenuse')?'x':(d.hypotenuse??d.answer)+' cm']]){const a=pts[i],b=pts[j],m=labAt(a,labSub(b,a),.5),c=pts[3-i-j];dimension(a,b,label,{outside:labAt(m,labSub(m,c),1),size:16,lines:edges})}
   return polygonFrame(pts,95)
 }
 // Centre diagrams share the same analytic model in teaching, pupil and teacher output.
 function triangleCentreGraphic(pts,kind,reveal){
   if(kind==='euler'){
     const m=eulerLineModel(pts);if(!m)return pts;const {O,G,H,coincident}=m;
     if(coincident){circle(G,5,teal);text(G[0]+16,G[1]-12,'O = G = H',18,{'data-ag-euler-coincident':'1','paint-order':'stroke',stroke:'#fff','stroke-width':3});return [...pts,G]}
     line(O,H,orange,2.5,{'data-ag-euler-line':'1'});const v=labSub(H,O),n=Math.hypot(...v),normal=[-v[1]/n,v[0]/n];
     for(const [i,key] of ['O','G','H'].entries()){const p=m[key],offset=labAt(p,normal,(i===1?-1:1)*(n<65?28+i*12:20));circle(p,4,teal);line(p,offset,teal,1,{'stroke-dasharray':'2 3'});text(offset[0],offset[1]+5,key,18,{'data-ag-euler-centre':key,'paint-order':'stroke',stroke:'#fff','stroke-width':3})}
     return [...pts,O,G,H];
   }
   const model=triangleCentres(pts);if(!model||!model[kind])return pts;
   const p=model[kind],extent=[...pts,p],guide=(a,b,tag)=>{if(labDist(a,b)>1e-8){line(a,b,orange,2,{'stroke-dasharray':'6 4','data-ag-centre-guide':tag});extent.push(a,b)}};
   const through=(a,b,c,tag)=>{const v=labSub(b,a),l=labDot(v,v);if(l<1e-12)return;const t=labDot(labSub(c,a),v)/l;guide(labAt(a,v,Math.min(0,t)),labAt(a,v,Math.max(1,t)),tag)};
   const outline=(r)=>{add('circle',{cx:p[0],cy:p[1],r,fill:'none',stroke:teal,'stroke-width':2,'data-ag-centre-circle':kind});extent.push([p[0]-r,p[1]-r],[p[0]+r,p[1]+r])};
   for(let i=0;i<3;i++){
     const a=pts[(i+1)%3],b=pts[(i+2)%3],m=model.midpoints[i];
     if(kind==='centroid'){guide(pts[i],m,'median');circle(m,3,orange)}
     if(kind==='circumcentre'){const v=labSub(b,a),n=Math.hypot(...v),perp=[-v[1]/n,v[0]/n];through(m,labAt(m,perp,24),p,'perpendicular-bisector');circle(m,3,orange)}
     if(kind==='incentre')guide(pts[i],model.bisectorFeet[i],'angle-bisector');
     if(kind==='orthocentre'){const foot=model.altitudeFeet[i],v=labSub(b,a),t=labDot(labSub(foot,a),v)/labDot(v,v);if(t<0||t>1)guide(t<0?a:b,foot,'side-extension');if(labDist(pts[i],foot)>1e-8)through(pts[i],foot,p,'altitude');else{const w=labSub(b,a),n=Math.hypot(...w);through(foot,labAt(foot,[-w[1]/n,w[0]/n],24),p,'altitude')}circle(foot,3,orange)}
   }
   if(kind==='circumcentre')outline(model.circumradius);
   if(kind==='incentre'){outline(model.inradius);for(const q of model.contacts){guide(p,q,'radius');circle(q,3,teal)}}
   circle(p,5,teal);const letter=reveal?{centroid:'G',circumcentre:'O',incentre:'I',orthocentre:'H'}[kind]:'P';text(p[0]+16,p[1]-12,letter,18,{'data-ag-triangle-centre':reveal?kind:'unknown','paint-order':'stroke',stroke:'#fff','stroke-width':3});return extent;
 }
 function triangleCentreFrame(extent,kind,reveal,classification=null,rule=TRIANGLE_CENTRE_RULES[kind]){
   const xs=extent.map(p=>p[0]),ys=extent.map(p=>p[1]),x=Math.min(65,Math.min(...xs)-68),right=Math.max(735,Math.max(...xs)+68),y=Math.min(0,Math.min(...ys)-68),bottom=Math.max(380,Math.max(...ys)+68),width=right-x,centre=x+width/2;
   let base=bottom;if(classification){base+=28;text(centre,base,classification,22,{'data-ag-triangle-classification':'1'})}
   if(reveal){
     base+=34;text(centre,base,TRIANGLE_CENTRE_NAMES[kind],23,{'data-ag-centre-name':'1'});
     // Paper rendering promotes small labels to 29 units. Wrap against that
     // actual font size rather than letting a long rule escape the viewBox.
     const ruleSize=options.paper?29:17,ruleStep=options.paper?36:24;
     const ruleLines=G.exportTools.wrapPaperText(rule,width-48,ruleSize);
     for(const ruleLine of ruleLines){base+=ruleStep;text(centre,base,ruleLine,ruleSize,{'data-ag-centre-rule':'1'})}
   }
   return frame(x,y,width,base+30-y)
 }
 if(mode==='polygon'&&type==='euler-ratio'){
   const at={O:[185,170],G:[325,170],H:[605,170]},edges={OG:['O','G'],GH:['G','H'],OH:['O','H']};line(at.O,at.H,orange,3,{'data-ag-euler-line':'1'});
   for(const [key,p] of Object.entries(at)){circle(p,5,teal);text(p[0],p[1]-20,key,22,{'data-ag-euler-centre':key})}
   const drawDistance=(key,value)=>{const [a,b]=edges[key].map(k=>at[k]),y=key==='OH'?240:205;line([a[0],y],[b[0],y],ink,1.5);for(const p of [a,b])line([p[0],y-6],[p[0],y+6],ink,1.5);text((a[0]+b[0])/2,y+22,key+' = '+value,19,{'data-ag-euler-distance':key})};
   drawDistance(d.eulerGiven,d.eulerLength+' cm');drawDistance(d.eulerUnknown,teacher?d.answer+' cm':'x');
   if(teacher)text(400,300,'OG : GH : OH = 1 : 2 : 3',22,{'data-ag-euler-rule':'1'});
   return frame(70,85,660,245)
 }
 if(mode==='polygon'&&type==='triangle-centre'){
   const ar=rot*D,pts=fit(trianglePoints(d.angles[0],d.angles[1]).map(([x,y])=>[x*Math.cos(ar)-y*Math.sin(ar),x*Math.sin(ar)+y*Math.cos(ar)]));polygon(pts);const extent=triangleCentreGraphic(pts,d.centre,teacher);return triangleCentreFrame(extent,d.centre,teacher)
 }
 if(mode==='polygon'&&['polygon-missing','polygon-turn-missing','polygon-diagonal-count'].includes(type)){
   const diagonal=type==='polygon-diagonal-count',exterior=type==='polygon-turn-missing',n=d.n,ar=rot*D,raw=diagonal?Array.from({length:n},(_,i)=>exactPolar(0,0,150,90+i*360/n)):d.investigationPoints,pts=fit(raw.map(([x,y])=>[x*Math.cos(ar)-y*Math.sin(ar),x*Math.sin(ar)+y*Math.cos(ar)]));
   polygon(pts);
   if(diagonal){
     if(teacher){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(j-i!==1&&j-i!==n-1)line(pts[i],pts[j],teal,1.3,{'data-ag-counted-diagonal':i+':'+j,'stroke-opacity':.65});text(400,410,n+' × '+(n-3)+' ÷ 2 = '+d.answer,22,{'data-ag-polygon-investigation-answer':'1'})}
     return frame(30,0,740,teacher?460:400);
   }
   // A separated value table avoids ambiguous or colliding labels around
   // small edges, concave corners and rotated polygons.
   const values=exterior?d.investigationTurns:d.investigationAngles;
   for(let i=0;i<n;i++){
     const row=Math.floor(i/4),col=i%4,p=pts[i],unknown=i===d.unknownVertex,v=unknown&&!teacher?'x':String(values[i])+'°';
     if(unknown){add('circle',{cx:p[0],cy:p[1],r:10,fill:'none',stroke:orange,'stroke-width':2.5,'data-ag-polygon-unknown-vertex':i})}
     text(120+col*185,408+row*35,pointName(i)+': '+v,19,{'data-ag-polygon-investigation-value':i});
   }
   const base=408+Math.ceil(n/4)*35;if(teacher)text(400,base,(exterior?'Signed turn total = 360°':'Interior angle sum = '+180*(n-2)+'°')+' · x = '+d.answer+'°',20,{'data-ag-polygon-investigation-answer':'1'});
   return frame(15,0,770,base+(teacher?24:0))
 }
 if(mode==='polygon'&&type.startsWith('linked-')){
   const m=linkedGeometry(d),pts=fit(m.points),edges=pts.map((p,i)=>[p,pts[(i+1)%pts.length]]),val=i=>teacher?m.parts[i].answer+m.parts[i].unit:['x','y','z'][i],dim=(i,label,outside)=>dimension(pts[i],pts[(i+1)%pts.length],label,{outside,lines:edges,size:17,offset:25,independent:true,exteriorPolygons:[pts]});
   // Mark relationships supplied by the problem, never those being inferred.
   const parallelGiven=(a,b,count=1,at=.5)=>{
     const v=labSub(b,a),length=Math.hypot(...v);if(length<1e-8)return;
     const u=v.map(x=>x/length),normal=[-u[1],u[0]],mid=labAt(a,v,at);
     for(let k=0;k<count;k++){
       const p=labAt(mid,u,(k-(count-1)/2)*8),left=labAt(labAt(p,u,-6),normal,5),right=labAt(labAt(p,u,-6),normal,-5);
       path('M '+left.join(' ')+' L '+p.join(' ')+' L '+right.join(' '),{stroke:ink,'stroke-width':2,'data-ag-given-parallel':count});
     }
   };
   const rectangleGivens=(q,indices=[0,1,2,3])=>indices.forEach(i=>corner(q,i,null));
   // Put whole-shape givens in a separate caption above the figure, rather
   // than crowding short edges or introducing unasked-for unknown labels.
   const given=value=>{const y=Math.min(...pts.map(p=>p[1]))-105;text(400,y,value,19,{'data-ag-linked-given':'1','font-weight':700});return [400,y-15]};
   if(type==='linked-triangle-angle-ratio'){
     const [A,B,C]=pts;polygon(pts);corner([B,A,C],1,val(0));corner([A,B,C],1,val(1));corner([A,C,B],1,val(2));return polygonFrame(pts,95);
   }
   if(type==='linked-point-angle-ratio'){
     const o=[400,210],r=125,a=d.rotation,values=m.parts.map(p=>p.answer),starts=[a,a+values[0],a+values[0]+values[1]];
     for(let i=0;i<3;i++){line(o,exactPolar(...o,r,starts[i]),ink,2.5,{'data-ag-inspect-segment':'1'});labelArc(...o,45+i*12,starts[i],values[i],val(i))}
     circle(o,3,ink);return frame(190,0,420,420);
   }
   if(['linked-rectangle-packing-grid','linked-rectangle-packing-mixed'].includes(type)){
     const W=d.width,H=d.height,a=d.baseLength,b=d.length,scale=Math.min(340/W,220/H),x=265-W*scale/2,y=218-H*scale/2,ts=Math.min(105/a,105/b),tx=635-a*ts/2,ty=218-b*ts/2;
     const map=(q,s,x,y)=>q.map(p=>[x+s*p[0],y+s*p[1]]),board=map(m.points,scale,x,y),tile=map(m.tile,ts,tx,ty),poly=(q,attrs={})=>add('polygon',{points:q.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':2.4,...attrs});
     poly(board,{'data-ag-packing-board':'1'});poly(tile,{'data-ag-packing-unit':'1'});
     text(265,55,'Whole rectangle',22,{'font-weight':700});text(635,55,'One piece',22,{'font-weight':700});
     for(const [q,w,h,cx] of [[board,W,H,265],[tile,a,b,635]]){const es=q.map((p,i)=>[p,q[(i+1)%4]]);dimension(q[3],q[2],w+' cm',{outside:[cx,455],lines:es,size:19,offset:25,independent:true,exteriorPolygons:[q]});dimension(q[0],q[3],h+' cm',{outside:[0,218],lines:es,size:19,offset:25,independent:true,exteriorPolygons:[q]})}
     if(teacher){for(const q of m.tiles)poly(map(q,scale,x,y),{fill:'#87bfb1','fill-opacity':.55,'stroke-width':1.5,'data-ag-linked-answer':'1','data-ag-packing-fitted-piece':'1'});text(265,430,'Best arrangement: '+m.tiles.length+' pieces',22,{'data-ag-linked-answer':'1'})}
     return frame(0,0,800,teacher?465:420);
   }
   if(type==='linked-shared-height-regions'){
     const [A,B,C,D0,E,H]=pts,poly=q=>q.map(p=>p.join(',')).join(' ');
     add('polygon',{points:poly([D0,E,C]),fill:'#87bfb1',stroke:'none','data-ag-shaded-shared-height':'1'});
     for(const [u,v] of [[A,B],[B,C],[C,A],[C,D0],[C,E]])line(u,v,ink,2.5,{'data-ag-inspect-segment':'1'});
     for(const [u,v,len] of [[A,D0,d.width],[D0,E,d.baseLength],[E,B,d.length]])dimension(u,v,len+' cm',{outside:[400,550],lines:[[A,B],[A,C],[B,C],[C,D0],[C,E]],size:17,offset:26,independent:true,exteriorPolygons:[[A,B,C]]});
     const caption=given('Shaded area = '+d.baseLength*d.height/2+' cm²');
     if(teacher){line(C,H,ink,1.8,{'stroke-dasharray':'5 4','data-ag-linked-answer':'1'});corner([C,H,E],1,null);const y=Math.max(...pts.map(p=>p[1]))+95;text(400,y,'Height = '+val(0),20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[220,y],[580,y]],80)}
     return polygonFrame([...pts,caption],95);
   }
   if(type==='linked-hexagon-triangle-mosaic'){
     for(const [i,ids] of m.pieces.entries())add('polygon',{points:ids.map(j=>pts[j].join(',')).join(' '),fill:m.shadedPieces.includes(i)?'#87bfb1':'#fff',stroke:ink,'stroke-width':2.5,'data-ag-mosaic-piece':i});
     const caption=given('Each small triangle: '+d.length+' cm²');
     if(teacher){const o=pts.slice(0,6).reduce((a,p)=>[a[0]+p[0]/6,a[1]+p[1]/6],[0,0]);for(const p of pts.slice(0,6))line(o,p,ink,1.5,{'stroke-dasharray':'5 4','data-ag-linked-answer':'1'});const y=Math.max(...pts.map(p=>p[1]))+55;text(400,y,'Shaded fraction = '+m.parts[2].answer+'/'+m.parts[3].answer,20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[200,y],[600,y]],85)}
     return polygonFrame([...pts,caption,[180,caption[1]],[620,caption[1]]],85);
   }
   if(type==='linked-overlapping-regular-shapes'){
     const [A,B,C,D0,E,F,P,Q]=pts;
     for(const [u,v] of [[A,B],[B,C],[C,D0],[D0,A],[A,E],[E,F],[F,A]])line(u,v,ink,2.5,{'data-ag-overlap-edge':'1','data-ag-inspect-segment':'1'});
     for(const [p,name,dx,dy] of [[A,'A',-20,22],[B,'B',12,24],[C,'C',18,-15],[D0,'D',-18,-15],[E,'E',19,5],[F,'F',-8,-20],[P,'P',18,5],[Q,'Q',5,-19]]){circle(p,3,ink);text(p[0]+dx,p[1]+dy,name,18,{'data-ag-point-label':name,'data-ag-label-anchor':p.join(' '),'paint-order':'stroke',stroke:'#fff','stroke-width':3})}
     corner([B,A,E],1,d.angle+'°');corner([A,P,C],1,val(0));corner([A,Q,C],1,val(1));
     return polygonFrame(pts,100);
   }
   if(type==='linked-boundary-posts'){
     polygon(pts);dim(0,d.spacing*d.cols+' m',[400,500]);dim(1,d.spacing*d.rows+' m',[900,210]);
     pts.forEach(p=>circle(p,5,ink));const caption=given('Equal spacing: '+d.spacing+' m');
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+95;text(400,y,'Perimeter = '+val(0)+' · Total = '+m.parts[1].answer,20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[400,y]],80)}
     return polygonFrame([...pts,caption],95);
   }
   if(type==='linked-reverse-area-percent'){
     const [A,B,C,E]=pts,frac=d.percent/100,F=A.map((v,i)=>v+(B[i]-v)*frac),H=E.map((v,i)=>v+(C[i]-v)*frac);
     add('polygon',{points:[A,F,H,E].map(p=>p.join(',')).join(' '),fill:'#87bfb1',stroke:ink,'stroke-width':1.5,'data-ag-percent-covered':'1'});
     polygon(pts);dim(0,d.width+' m',[400,500]);dim(1,teacher?m.parts[1].answer+' m':'?',[900,210]);
     const caption=given(d.percent+'% = '+(d.width*d.height*d.percent/100)+' m²');
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+95;text(400,y,'Total area = '+m.parts[0].answer+' m²',20,{'data-ag-linked-answer':'1'});text(400,y+34,'Remaining area = '+m.parts[2].answer+' m²',20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[400,y],[400,y+34]],100)}
     return polygonFrame([...pts,caption],95);
   }
   if(type==='linked-crossed-triangles'){
     const [A,B,C,E,O]=pts;line(A,C,ink,2.5);line(B,E,ink,2.5);line(A,B,ink,2.5);line(E,C,ink,2.5);
     for(const [p,name,dx,dy] of [[A,'A',-18,23],[B,'B',18,23],[C,'C',18,-16],[E,'D',-18,-16]]){circle(p,3,ink);text(p[0]+dx,p[1]+dy,name,19,{'data-ag-point-label':name})}
     circle(O,3,ink);text(O[0]-18,O[1]+10,'O',17,{'data-ag-point-label':'O'});
     corner([O,A,B],1,d.angle+'°');corner([A,B,O],1,d.rightAngle+'°');corner([O,E,C],1,d.offset+'°');
     corner([A,O,B],1,val(0));corner([E,C,O],1,val(1));corner([B,O,C],1,val(2));
     return polygonFrame(pts,100);
   }
   if(type==='linked-radial-fraction'){
     const o=[400,210],R=140,n=d.n,k=d.part,stride=d.star?2:1,ps=Array.from({length:n*stride},(_,i)=>exactPolar(...o,d.star&&i%2?R*1.32:R,i*360/(n*stride)+d.rotation)),outline=q=>q.map(p=>p.join(',')).join(' ');
     add('polygon',{points:outline(ps),fill:'#fff',stroke:ink,'stroke-width':2.5,'data-ag-radial-outline':'1'});
     add('polygon',{points:outline([o,...ps.slice(0,k*stride+1)]),fill:'#87bfb1',stroke:ink,'stroke-width':2,'data-ag-radial-shaded':'1'});
     circle(o,3,ink);
     if(teacher){for(let i=0;i<n;i++)line(o,ps[i*stride],ink,1.4,{'stroke-dasharray':'5 4','data-ag-radial-divider':i});text(400,420,m.parts[0].answer+'/'+m.parts[1].answer+' = '+m.parts[2].answer+'%',23,{'data-ag-linked-answer':'1'})}
     return frame(175,0,450,teacher?450:405);
   }
   if(type==='linked-parallel-equal-angles'){
     const [A,B,C]=pts,lo=Math.min(A[0],B[0])-80,hi=Math.max(A[0],C[0])+105,top=[hi,A[1]],end=[hi,C[1]];
     line([lo,A[1]],top,ink,2.5);line([lo,C[1]],end,ink,2.5);line(A,B,ink,2.5);line(A,C,ink,2.5);
     parallelGiven([lo,A[1]],top,1,.9);parallelGiven([lo,C[1]],end,1,.9);
     corner([top,A,C],1,teacher?val(0):'b');corner([C,A,B],1,teacher?val(0):'b');corner([A,B,C],1,(180-2*d.angle)+'°');corner([A,C,end],1,val(1)==='y'?'x':val(1));
     return polygonFrame([...pts,[lo,A[1]],[lo,C[1]],top,end],85);
   }
   if(type==='linked-hexagon-chain'){
     for(const [i,ids] of m.pieces.entries())add('polygon',{points:ids.map(j=>pts[j].join(',')).join(' '),fill:options.paper?'none':'#e3efea',stroke:ink,'stroke-width':2.2,'data-ag-hexagon-chain-tile':i});
     const caption=given('Each side = '+d.length+' cm');
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+60;text(400,y,'Outside perimeter = '+val(1),20,{'data-ag-linked-answer':'1'});text(400,y+32,'Longer row = '+val(2),20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[400,y+32]],70)}
     return polygonFrame([...pts,caption],70);
   }
   if(['linked-triangle-tiles','linked-wire-rectangle','linked-pinwheel-frame'].includes(type)){
     const poly=(q,attrs={})=>add('polygon',{points:q.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':2.5,...attrs});
     const label=(x,y,t)=>text(x,y,t,20,{'data-ag-linked-given':'1'});
     const rectScreen=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
     if(type==='linked-triangle-tiles'){
       const a=d.baseLength,b=d.length,c=d.hypotenuse,scale=155/Math.max(a,b),w=a*scale,h=b*scale,x=110,y=245;
       const triangle=[[x,y],[x+w,y],[x,y-h]],box=rectScreen(430,76,265,169);
       poly(triangle);poly(box);line([x,y-16],[x+16,y-16],ink,1.8);line([x+16,y-16],[x+16,y],ink,1.8);
       label(x+w/2,y+35,a+' cm');label(x-35,y-h/2,b+' cm');label(x+w/2+25,y-h/2-15,c+' cm');
       label(562,280,d.cols*a+' cm');label(738,160,d.rows*b+' cm');
     }else if(type==='linked-wire-rectangle'){
       const W=240,H=W/d.factor,x=280,y=110;
       line([145,40],[655,40],ink,2.5);label(400,25,2*d.width*(1+d.factor)+' cm');
       poly(rectScreen(x,y,W,H));label(400,y+H+33,'Length = '+d.factor+' × width');
     }else{
       const L=d.width,w=d.height,S=L+w,scale=235/S,x=400,y=40,map=p=>[x+p[0]*scale,y-p[1]*scale];
       const q=rectScreen(95,60,155,155*w/L);poly(q);label(172,45,L+' cm');label(57,60+155*w/L/2,w+' cm');
       m.tiles.forEach((tile,i)=>poly(tile.map(map),{'data-ag-pinwheel-tile':i,fill:options.paper?'none':'#e3efea'}));
       poly(m.hole.map(map),{'data-ag-pinwheel-hole':'1'});
     }
     text(400,315,'Diagrams not to scale',16,{'data-ag-linked-scale-note':'1'});
     if(teacher)m.parts.forEach((p,i)=>text(400,355+i*30,p.label+' = '+p.answer+' '+p.unit,20,{'data-ag-linked-answer':'1'}));
     return frame(0,0,800,teacher?445:335);
   }
   if(type==='linked-triangle-in-rectangle'){
     const box=pts.slice(0,4),[A,B,C,E0,E]=pts;
     polygon(box,['A','B','C','D']);line(A,E,teal,2.5);line(B,E,teal,2.5);
     circle(E,3,ink);text(E[0],E[1]-24,'E',17,{'data-ag-point-label':'E','data-ag-label-anchor':E.join(' ')});
     corner([A,B,E],0,d.angle+'°');corner([A,B,E],1,d.rightAngle+'°');corner([A,B,E],2,val(1));
     corner([E0,A,E],1,val(0));corner([E,B,C],1,val(2));rectangleGivens(box,[2,3]);
     parallelGiven(A,B,1,.45);parallelGiven(E0,C,1,.25);parallelGiven(A,E0,2,.5);parallelGiven(B,C,2,.5);
     return polygonFrame(pts,95);
   }
   if(type==='linked-segment-ratio'){
     const [A,B,C]=pts;line(A,C,ink,3);
     [A,B,C].forEach((p,i)=>{circle(p,4,ink);text(p[0],p[1]+31,'ABC'[i],19,{'data-ag-point-label':'ABC'[i]})});
     const caption=given('AC = '+d.factor*(d.width+d.height)+' cm');
     dimension(A,B,teacher?val(0):d.width+' ratio parts',{lines:[[A,C]],outside:[400,-100],offset:31,independent:true});
     dimension(B,C,teacher?val(1):d.height+' ratio parts',{lines:[[A,C]],outside:[400,-100],offset:31,independent:true});
     return polygonFrame([...pts,caption],90);
   }
   if(type==='linked-strip-length'){
     const u=d.length,N=d.n+d.offset,scale=labDist(pts[0],pts[1])/(u*N),project=p=>[pts[0][0]+p[0]*scale,pts[0][1]+p[1]*scale];
     for(let i=0;i<N;i++){
       const q=[[i*u,0],[(i+1)*u,0],[(i+1)*u,i<d.n?-2:-1],[i*u,i<d.n?-2:-1]].map(project);
       add('polygon',{points:q.map(p=>p.join(',')).join(' '),fill:i<d.n?'#e3efea':'#f5e8d2',stroke:ink,'stroke-width':2,'data-ag-strip-section':i});
     }
     dimension(project([0,0]),project([d.n*u,0]),d.n*u+' cm',{outside:[400,500],offset:35,independent:true});
     dimension(project([0,-2]),project([u,-2]),teacher?val(0):'?',{outside:[400,-100],offset:25,independent:true});
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+85;text(400,y,'Total length = '+val(1),20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,[400,y]],90)}
     return polygonFrame(pts,85);
   }
   if(type==='linked-hexagon-fraction'){
     const o=[400,210],R=156,ps=Array.from({length:6},(_,i)=>exactPolar(...o,R,i*60+d.rotation));
     ps.forEach((p,i)=>add('polygon',{points:[o,p,ps[(i+1)%6]].map(q=>q.join(',')).join(' '),fill:i<d.part?'#87bfb1':'#fff',stroke:ink,'stroke-width':2.4,'data-ag-hexagon-sector':i,'data-ag-shaded':String(i<d.part)}));
     text(400,28,'Each triangle: '+d.length+' cm²',20,{'data-ag-linked-given':'1'});
     if(teacher)text(400,410,'Shaded: '+d.part+'/6 · Area: '+val(2),20,{'data-ag-linked-answer':'1'});
     return frame(170,0,460,teacher?440:385);
   }
   if(type==='linked-curved-perimeter'){
     const scale=Math.min(450/(d.width+d.length),170/d.width),R=d.width*scale/2,L=d.length*scale,x=400-L/2,y=210-R;
     const a=[x,y],b=[x+L,y],c=[x+L,y+2*R],e=[x,y+2*R];
     line(a,b,ink,3);line(c,e,ink,3);
     add('path',{d:'M '+b.join(' ')+' A '+R+' '+R+' 0 0 1 '+c.join(' '),fill:'none',stroke:teal,'stroke-width':3,'data-ag-curved-end':'1'});
     add('path',{d:'M '+e.join(' ')+' A '+R+' '+R+' 0 0 1 '+a.join(' '),fill:'none',stroke:teal,'stroke-width':3,'data-ag-curved-end':'1'});
     line(a,e,ink,1.4,{'stroke-dasharray':'5 4'});line(b,c,ink,1.4,{'stroke-dasharray':'5 4'});
     // Measure the lower straight edge outside the outline, leaving the
     // internal diameters clear. Reserve space for both printed and live labels.
     const bottom=c[1],answerY=bottom+98;
     dimension(e,c,d.length+' cm',{outside:[400,bottom+100],offset:32,lines:[[a,b],[c,e],[a,e],[b,c]],independent:true});
     text(400,37,'Original circumference = '+d.circumference+' cm',20,{'data-ag-linked-given':'1'});
     if(teacher)text(400,answerY,'Perimeter = '+val(1),20,{'data-ag-linked-answer':'1'});
     return frame(110,0,580,teacher?answerY+35:bottom+72);
   }
   if(type==='linked-triangle-strip'){
     m.pieces.forEach((ids,i)=>add('polygon',{points:ids.map(j=>pts[j].join(',')).join(' '),fill:options.paper?'none':'#e3efea',stroke:ink,'stroke-width':2.5,'data-ag-strip-triangle':i}));
     const caption=given('Each triangle side = '+d.length+' cm');
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+64;text(400,y,'Outside perimeter = '+val(1),20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[400,y]],70)}
     return polygonFrame([...pts,caption],80);
   }
   if(type==='linked-mixed-tile-dimensions'){
     const scale=labDist(pts[0],pts[1])/(d.cols*d.factor*d.length);
     // fit() preserves the input's screen-oriented y values.
     const sign=Math.sign(pts[3][1]-pts[0][1]),map=p=>[pts[0][0]+p[0]*scale,pts[0][1]-sign*p[1]*scale];
     m.tiles.forEach((tile,i)=>add('polygon',{points:tile.map(map).map(q=>q.join(',')).join(' '),fill:options.paper?'none':'#e3efea',stroke:ink,'stroke-width':1.8,'data-ag-mixed-tile':i}));
     const u=d.length,w=d.factor*u;dimension(map([0,0]),map([w,0]),w+' cm',{outside:[400,500],offset:42,independent:true,exteriorPolygons:[pts]});
     dimension(pts[1],pts[2],teacher?val(1):'?',{outside:[900,210],offset:42,independent:true,exteriorPolygons:[pts]});
     return polygonFrame(pts,85);
   }
   if(type==='linked-parallel-triangle'){
     const [A,B,C]=pts,lo=Math.min(A[0],B[0])-55,hi=Math.max(A[0],B[0])+55;
     line([lo,A[1]],[hi,A[1]],ink,2.5);line([lo,C[1]],[hi,C[1]],ink,2.5);line(A,C,teal,3);line(B,C,teal,3);
     parallelGiven([lo,A[1]],[hi,A[1]],1,.85);parallelGiven([lo,C[1]],[hi,C[1]],1,.85);
     corner([A,B,C],0,d.angle+'°');corner([A,B,C],1,d.rightAngle+'°');
     corner([[lo,C[1]],C,A],1,val(0));corner([B,C,[hi,C[1]]],1,val(1));corner([A,C,B],1,val(2));
     return polygonFrame([...pts,[lo,C[1]],[hi,C[1]],[lo,A[1]],[hi,A[1]]],85);
   }
   if(type==='linked-arc-fraction-length'){
     const o=[400,215],r=140,a=360*d.part/d.n,q=exactPolar(...o,r,0),p=exactPolar(...o,r,a);
     add('circle',{cx:o[0],cy:o[1],r,fill:'none',stroke:ink,'stroke-width':2.5});
     add('path',{d:'M '+q.join(' ')+' A '+r+' '+r+' 0 0 0 '+p.join(' '),fill:'none',stroke:teal,'stroke-width':7,'data-ag-highlighted-arc':'1'});
     line(o,q,ink,1.5,{'stroke-dasharray':'5 4'});line(o,p,ink,1.5,{'stroke-dasharray':'5 4'});circle(o,3,ink);
     const middle=exactPolar(...o,r*.66,a/2);text(...middle,d.part+'/'+d.n,20);
     text(400,30,'Circumference = '+d.length+' cm',19,{'data-ag-linked-given':'1'});
     if(teacher){text(400,395,'Highlighted arc = '+val(0),20,{'data-ag-linked-answer':'1'});text(400,425,'Remaining arc = '+val(1),20,{'data-ag-linked-answer':'1'})}
     return frame(150,0,500,teacher?445:385);
   }
   if(type==='linked-rectangle-square-difference'){
     const a=pts.slice(0,4),b=pts.slice(4);
     [a,b].forEach(q=>{add('polygon',{points:q.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3});rectangleGivens(q)});
     dimension(a[0],a[1],d.width+' cm',{lines:edges,outside:[400,500],offset:24,independent:true,exteriorPolygons:[a,b]});
     dimension(b[0],b[1],teacher?val(0):'?',{lines:edges,outside:[400,500],offset:24,independent:true,exteriorPolygons:[a,b]});
     dimension(b[1],b[2],teacher?val(1):'?',{lines:edges,outside:[900,210],offset:24,independent:true,exteriorPolygons:[a,b]});
     return polygonFrame(pts,95);
   }
   if(type==='linked-equal-area-triangle'||type==='linked-equal-area-parallelogram'){
     const a=pts.slice(0,4),b=pts.slice(4,-1),foot=pts.at(-1),top=b.at(-1),allEdges=[...a.map((p,i)=>[p,a[(i+1)%a.length]]),...b.map((p,i)=>[p,b[(i+1)%b.length]])];
     for(const q of [a,b])add('polygon',{points:q.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3});
     rectangleGivens(a);line(foot,top,teal,2,{'stroke-dasharray':'6 4','data-ag-perpendicular-height':'1'});corner([b[1],foot,top],1,null);
     dimension(a[0],a[1],d.width+' cm',{lines:allEdges,outside:[400,900],offset:25,independent:true,exteriorPolygons:[a,b]});
     dimension(a[0],a[3],d.height+' cm',{lines:allEdges,outside:[-900,210],offset:25,independent:true,exteriorPolygons:[a,b]});
     dimension(b[0],b[1],d.base+' cm',{lines:allEdges,outside:[400,900],offset:25,independent:true,exteriorPolygons:[a,b]});
     dimension(foot,top,teacher?val(1):'h',{lines:allEdges,outside:[900,210],offset:22,independent:true});
     const caption=given('Same area');return polygonFrame([...pts,caption],95);
   }
   if(type==='linked-equal-perimeter-shapes'){
     const a=pts.slice(0,3),b=pts.slice(3);
     [a,b].forEach(q=>add('polygon',{points:q.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3}));
     dimension(a[0],a[1],d.length+' cm',{lines:a.map((p,i)=>[p,a[(i+1)%3]]),outside:[400,500],offset:25,independent:true,exteriorPolygons:[a,b]});
     dimension(b[0],b[1],teacher?val(1):'?',{lines:b.map((p,i)=>[p,b[(i+1)%4]]),outside:[400,500],offset:25,independent:true,exteriorPolygons:[a,b]});
     const caption=given('Same perimeter');
     return polygonFrame([...pts,caption],85);
   }
   if(type==='linked-nested-perimeter'){
     const scale=labDist(pts[0],pts[1])/d.width,inner=m.inner.map(p=>[pts[0][0]+p[0]*scale,pts[0][1]+p[1]*scale]);
     add('polygon',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3});
     add('polygon',{points:inner.map(p=>p.join(',')).join(' '),fill:'#dcebe6',stroke:teal,'stroke-width':2.5,'data-ag-inscribed-rectangle':'1'});
     const caption=given('Inner rectangle perimeter = '+3*d.width+' cm');
     dim(0,teacher?val(0):'?', [400,500]);
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+85;text(400,y,'Square perimeter = '+val(1),20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[400,y]],85)}
     return polygonFrame([...pts,caption],85);
   }
   if(type==='linked-straight-right'){
     const o=[400,245],a=d.angle;line([160,245],[640,245],ink,3);line(o,[400,45],ink,3);line(o,exactPolar(...o,205,a),teal,3);
     labelArc(...o,25,90,90,null);labelArc(...o,42,0,a,a+'°');labelArc(...o,48,a,90-a,teacher?val(0):'x');
     if(teacher)text(400,325,'Second angle = '+val(1),20,{'data-ag-linked-answer':'1'});
     return frame(120,10,560,teacher?350:280);
   }
   if(type==='linked-vertical-quadrilateral'){
     polygon(pts,['A','B','C','D']);corner(pts,0,null);corner(pts,1,null);corner(pts,2,val(0));corner(pts,3,val(1));
     const C=pts[2],extend=p=>{const v=labSub(C,p),k=95/Math.hypot(...v);return labAt(C,v,k)},E=extend(pts[1]),F=extend(pts[3]);
     line(C,E,ink,2.5);line(C,F,ink,2.5);corner([E,C,F],1,d.angle+'°');
     return polygonFrame([...pts,E,F],95);
   }
   if(type==='linked-linear-gaps'){
     const scale=labDist(pts[0],pts[1])/(d.n*d.width+(d.n-1)*d.length),project=p=>[pts[0][0]+p[0]*scale,pts[0][1]+p[1]*scale],pieces=m.blocks.map(p=>p.map(project));
     pieces.forEach(p=>add('polygon',{points:p.map(q=>q.join(',')).join(' '),fill:'#d9e9e4',stroke:ink,'stroke-width':2.5,'data-ag-gap-block':'1'}));
     const all=pieces.flatMap(p=>p.map((q,i)=>[q,p[(i+1)%4]]));
     dimension(pts[0],pts[1],(d.n*d.width+(d.n-1)*d.length)+' cm',{lines:all,outside:[400,500],offset:38,independent:true});
     dimension(pieces[0][3],pieces[0][2],d.width+' cm',{lines:all,outside:[400,-100],offset:24,independent:true});
     dimension(pieces[0][2],pieces[1][3],teacher?val(1):'?',{lines:all,outside:[400,-100],offset:24,independent:true});
     return polygonFrame(pts,90);
   }
   if(type==='linked-cut-square'){
     add('polygon',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3});
     const a=labAt(pts[0],labSub(pts[3],pts[0]),.5),b=labAt(pts[1],labSub(pts[2],pts[1]),.5);line(a,b,teal,2.5,{'stroke-dasharray':'7 5'});
     const caption=given('Original perimeter = '+4*d.width+' cm');
     if(teacher){dim(0,val(0),[400,500]);dimension(a,pts[0],d.width/2+' cm',{lines:edges,outside:[0,210],offset:25,independent:true});const y=Math.max(...pts.map(p=>p[1]))+85;text(400,y,'New perimeter = '+val(1),20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[400,y]],90)}
     return polygonFrame([...pts,caption],85);
   }
   if(type==='linked-nested-squares'){
     const scale=labDist(pts[0],pts[1])/d.width,inner=m.hole.map(p=>[pts[0][0]+p[0]*scale,pts[0][1]+p[1]*scale]),closed=p=>'M '+p.map(q=>q.join(' ')).join(' L ')+' Z';
     add('path',{d:closed(pts)+' '+closed(inner),fill:'#d6dddb','fill-rule':'evenodd',stroke:ink,'stroke-width':3,'data-ag-nested-square':'1'});
     dim(0,d.width+' cm',[400,500]);dimension(inner[2],inner[3],teacher?val(0):'?',{lines:[...edges,...inner.map((p,i)=>[p,inner[(i+1)%4]])],outside:[400,-100],offset:22,independent:true});
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+80;text(400,y,'Shaded area = '+val(1),20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,[400,y]],85)}
     return polygonFrame(pts,85);
   }
   if(type==='linked-square-arrangement'){
     const scale=labDist(pts[0],pts[1])/(d.width+2*d.length),project=p=>[pts[0][0]+p[0]*scale,pts[0][1]+p[1]*scale],pieces=m.pieces.map(p=>p.map(project));
     pieces.forEach(p=>add('polygon',{points:p.map(q=>q.join(',')).join(' '),fill:'#e5efeb',stroke:ink,'stroke-width':2.5,'data-ag-square-piece':'1'}));
     const all=pieces.flatMap(p=>p.map((q,i)=>[q,p[(i+1)%4]]));
     dimension(pts[0],pts[1],d.width+2*d.length+' cm',{lines:all,outside:[400,500],offset:28,independent:true});
     dimension(pts[5],pts[0],d.width+' cm',{lines:all,outside:[0,210],offset:28,independent:true});
     dimension(pieces[2][2],pieces[2][3],teacher?val(0):'?',{lines:all,outside:[400,-100],offset:22,independent:true});
     return polygonFrame(pts,90);
   }
   if(type==='linked-isosceles-two-cases'){
     const pairs=[pts.slice(0,3),pts.slice(3)],k=d.length;
     pairs.forEach((p,i)=>{
       add('polygon',{points:p.map(q=>q.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':2.5});
       const all=p.map((q,j)=>[q,p[(j+1)%3]]);
       for(const j of [0,1]){const a=p[j],b=p[2],mid=labAt(a,labSub(b,a),.5),theta=Math.atan2(b[1]-a[1],b[0]-a[0]);line([mid[0]-7*Math.sin(theta),mid[1]+7*Math.cos(theta)],[mid[0]+7*Math.sin(theta),mid[1]-7*Math.cos(theta)],teal,2)}
       dimension(p[0],p[1],i===0?k+' cm':teacher?val(1):'?',{lines:all,outside:[400,500],offset:24,independent:true});
       dimension(p[1],p[2],i===1?k+' cm':teacher?val(0):'?',{lines:all,outside:[p[1][0]+150,p[1][1]-80],offset:24,independent:true});
       text((p[0][0]+p[1][0])/2,Math.max(...pts.map(q=>q[1]))+76,i===0?'Case A: known base':'Case B: known equal side',16);
     });
     const caption=given('Perimeter of each triangle = '+(3*k+2*d.offset)+' cm');
     return polygonFrame([...pts,caption,[400,Math.max(...pts.map(q=>q[1]))+76]],95);
   }
   if(type==='linked-rectangle-diagonal-angles'){
     polygon(pts,['A','B','C','D']);line(pts[0],pts[2],teal,2.5);
     rectangleGivens(pts,[1,3]);
     parallelGiven(pts[0],pts[1],1,.55);parallelGiven(pts[3],pts[2],1,.55);
     parallelGiven(pts[0],pts[3],2,.55);parallelGiven(pts[1],pts[2],2,.55);
     corner([pts[0],pts[1],pts[2]],0,d.angle+'°');
     corner([pts[0],pts[2],pts[3]],0,val(0));
     corner([pts[0],pts[2],pts[3]],1,val(1));
     corner([pts[0],pts[1],pts[2]],2,val(2));
     return polygonFrame(pts,95);
   }
   if(type==='linked-right-triangle-exterior'){
     polygon(pts,['A','B','C']);corner(pts,0,null);corner(pts,1,d.angle+'°');corner(pts,2,val(0));
     const end=[pts[1][0]+105,pts[1][1]];line(pts[1],end,ink,2.5);
     labelArc(...pts[1],42,0,180-d.angle,val(1));
     return polygonFrame([...pts,end],90);
   }
   if(type==='linked-circle-fraction-angle'){
     const o=[400,215],r=145,a=m.parts[0].answer,q=exactPolar(...o,r,0),p=exactPolar(...o,r,a);
     add('circle',{cx:o[0],cy:o[1],r,fill:'#fff',stroke:ink,'stroke-width':2.5});
     add('path',{d:'M '+o.join(' ')+' L '+q.join(' ')+' A '+r+' '+r+' 0 0 0 '+p.join(' ')+' Z',fill:'#d9e9e4',stroke:teal,'stroke-width':2.5,'data-ag-sector-fraction':'1'});
     circle(o,3,ink);
     const middle=exactPolar(...o,r*.77,a/2);text(...middle,d.part+'/'+d.n,19,{'font-weight':700});
     labelArc(...o,30,0,a,teacher?val(0):'?',{labelRadius:48});
     if(teacher)text(400,410,'Remaining angle = '+val(1),20,{'data-ag-linked-answer':'1'});
     return frame(200,40,400,teacher?405:365);
   }
   if(type==='linked-tiled-rectangle'){
     polygon(pts);
     const [A,B,C,E]=pts,at=(i,j)=>[A[0]+(B[0]-A[0])*i/d.cols,A[1]+(E[1]-A[1])*j/d.rows],all=[...edges];
     for(let i=1;i<d.cols;i++){const e=[at(i,0),at(i,d.rows)];all.push(e);line(...e,teal,1.8)}
     for(let j=1;j<d.rows;j++){const e=[at(0,j),at(d.cols,j)];all.push(e);line(...e,teal,1.8)}
     dimension(at(0,0),at(1,0),d.width+' cm',{lines:all,outside:[400,500],offset:42,independent:true,exteriorPolygons:[pts]});
     dimension(at(0,0),at(0,1),d.height+' cm',{lines:all,outside:[0,210],offset:42,independent:true,exteriorPolygons:[pts]});
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+80;text(400,y,'Total: '+m.parts[0].answer+' cm × '+m.parts[1].answer+' cm',20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,[400,y]],90)}
     return polygonFrame(pts,85);
   }
   if(type==='linked-packed-circles'){
     add('polygon',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3});
     const scale=labDist(pts[0],pts[1])/(d.width*d.cols),project=p=>[pts[0][0]+p[0]*scale,pts[0][1]+p[1]*scale];
     m.circles.forEach(c=>{const p=project(c.centre);add('circle',{cx:p[0],cy:p[1],r:c.radius*scale,fill:'none',stroke:teal,'stroke-width':2,'data-ag-packed-circle':'1'})});
     const caption=given('Larger diameter = '+d.width+' cm');
     if(teacher){const y=Math.max(...pts.map(p=>p[1]))+70;text(400,y,'Box width = '+val(0)+'; smaller diameter = '+val(1),20,{'data-ag-linked-answer':'1'});return polygonFrame([...pts,caption,[400,y]],85)}
     return polygonFrame([...pts,caption],85);
   }
   if(type==='linked-isosceles-perimeter-ratio'){
     polygon(pts);
     for(const i of [0,1]){const p=pts[i],q=pts[2],mid=labAt(p,labSub(q,p),.5),a=Math.atan2(q[1]-p[1],q[0]-p[0]);line([mid[0]-8*Math.sin(a),mid[1]+8*Math.cos(a)],[mid[0]+8*Math.sin(a),mid[1]-8*Math.cos(a)],teal,2.5)}
     const caption=given('Perimeter = '+d.factor*(d.width+2*d.height)+' cm');
     dim(0,teacher?val(0):'?', [400,500]);dim(1,teacher?val(1):'?', [800,0]);
     return polygonFrame([...pts,caption],90);
   }
   if(type==='linked-axes-complement'){
     const p=[400,220],a=90-d.angle;
     line([180,220],[620,220],ink,2.5);line([400,430],[400,30],ink,2.5);
     line([620,220],[608,213],ink,2.5);line([620,220],[608,227],ink,2.5);line([400,30],[393,42],ink,2.5);line([400,30],[407,42],ink,2.5);
     line(exactPolar(...p,184,a),exactPolar(...p,184,a+180),teal,3);
     // The two unknown angles are x and y, not coordinate axes.
     labelArc(...p,24,90,90,null);
     labelArc(...p,40,a,d.angle,d.angle+'°');labelArc(...p,52,0,a,teacher?m.parts[0].answer+'°':'x');labelArc(...p,42,180,a,teacher?m.parts[1].answer+'°':'y');
     return frame(155,0,530,450);
   }
   if(type==='linked-right-isosceles-exterior'){
     add('polygon',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3});
     for(const i of [0,1]){const p=pts[i],q=pts[2],mid=labAt(p,labSub(q,p),.5),a=Math.atan2(q[1]-p[1],q[0]-p[0]);line([mid[0]-8*Math.sin(a),mid[1]+8*Math.cos(a)],[mid[0]+8*Math.sin(a),mid[1]-8*Math.cos(a)],teal,2.5)}
     corner(pts,0,teacher?m.parts[0].answer+'°':'x');corner(pts,2,d.linkedApex===90?null:d.linkedApex+'°');
     const end=[pts[1][0]+135,pts[1][1]];line(pts[1],end,ink,3);
     labelArc(...pts[1],42,0,m.parts[1].answer,teacher?m.parts[1].answer+'°':'y');
     return polygonFrame([...pts,end],85);
   }
   if(type==='linked-shaded-triangle-hole'){
     const outer=pts,scale=labDist(outer[0],outer[1])/d.width,project=p=>[outer[0][0]+scale*p[0],outer[0][1]+scale*p[1]],inner=m.hole.map(project),closed=p=>'M '+p.map(q=>q.join(' ')).join(' L ')+' Z',all=[...edges,...inner.map((p,i)=>[p,inner[(i+1)%3]])];
     add('path',{d:closed(outer)+' '+closed(inner),fill:'#d1d6d5','fill-rule':'evenodd',stroke:ink,'stroke-width':3,'data-ag-shaded-triangle-hole':'1'});
     dimension(outer[3],outer[2],d.width+' cm',{outside:[400,-100],lines:all,offset:27,independent:true});
     dimension(outer[0],outer[3],d.height+' cm',{outside:[0,210],lines:all,offset:27,independent:true});
     dimension(inner[0],inner[1],d.notchWidth+' cm',{outside:[400,-100],lines:all,offset:24,independent:true});
     dimension(inner[2],inner[0],d.notchHeight+' cm',{outside:[0,210],lines:all,offset:24,independent:true});
     corner(inner,0,null);
     return polygonFrame(outer,92);
   }
   if(type==='linked-rhombus-packing'){
     const pieces=m.pieces.map(indices=>indices.map(i=>pts[i]));
     pieces.forEach((p,i)=>add('polygon',{points:p.map(q=>q.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':2.5,'data-ag-packing-piece':i}));
     corner(pieces[1],3,d.angle+'°');corner(pieces[0],0,teacher?m.parts[0].answer+'°':'x');corner(pieces[4],0,teacher?m.parts[1].answer+'°':'y');
     return polygonFrame(pts,95);
   }
   if(type==='linked-cyclic-angles'||type==='linked-intersecting-chords'){
     const o=[400,210],R=156,scale=R/m.radius,project=p=>labAt(o,labSub(p,m.centre),scale),ps=m.points.map(project);
     add('circle',{cx:o[0],cy:o[1],r:R,fill:'none',stroke:ink,'stroke-width':2.8,'data-ag-linked-circle':'1'});
     if(type==='linked-cyclic-angles'){for(let i=0;i<4;i++)line(ps[i],ps[(i+1)%4],ink,3);line(ps[0],ps[2],teal,2.5)}
     else{line(ps[0],ps[1],ink,3);line(ps[2],ps[3],teal,3);const p=project(m.crossing),start=labAngle(p,ps[0]),end=labAngle(p,ps[2]),sweep=mod(end-start),q=angleLabelPlacement(p,0,sweep>180?end:start,Math.min(sweep,360-sweep),'P',options.paper?29:18,options.paper?44:30,options.paper?29:10);circle(p,3,ink);text(q.p[0],q.p[1],'P',q.size,{'dominant-baseline':'central','data-ag-point-label':'P','data-ag-label-anchor':p.join(' ')})}
     for(let i=0;i<4;i++){const p=ps[i],name='ABCD'[i],q=exactPolar(...o,R+(options.paper?34:24),labAngle(o,p));circle(p,3,ink);text(...q,name,18,{'dominant-baseline':'central','data-ag-point-label':name,'data-ag-label-anchor':p.join(' ')})}
     // All supplied angles/lengths are stated in the question. Keep the
     // diagram free of crowded labels across chords and short edges.
     return frame(180,-10,440,440);
   }
   if(type==='linked-regular-polygon-reverse'){
     const p=[400,255],e=m.parts[0].answer,a=180-e,A=exactPolar(...p,180,180),B=exactPolar(...p,180,e),C=exactPolar(...p,180,0);
     line(A,p,ink,3);line(p,B,ink,3);line(p,C,teal,2,{'stroke-dasharray':'6 4'});circle(p,3,ink);
     labelArc(...p,44,e,a,a+'°',{labelRadius:76});labelArc(...p,30,0,e,null);
     text(400,330,'One vertex of the regular polygon',19);
     return frame(155,25,490,350);
   }
   if(type==='linked-annulus'){
     const o=[400,210],R=150,r=R*d.length/d.width;
     add('circle',{cx:o[0],cy:o[1],r:R,fill:'#dce8e5',stroke:ink,'stroke-width':3,'data-ag-ring-outer':'1'});
     add('circle',{cx:o[0],cy:o[1],r,fill:'#fff',stroke:ink,'stroke-width':2.5,'data-ag-ring-inner':'1'});
     circle(o,3,ink);
     const a=[o[0]-R,o[1]],b=[o[0]+R,o[1]],q=[o[0],o[1]-r],p=[o[0],o[1]-R];
     line(a,b,teal,1.8,{'stroke-dasharray':'5 4'});
     dimension(a,b,2*d.width+' cm',{outside:[400,440],lines:[[a,b]],offset:R+32,independent:true});
     line(q,p,teal,2.5);
     dimension(q,p,(d.width-d.length)+' cm',{outside:[620,100],lines:[[a,b],[q,p]],offset:R+32,independent:true});
     if(teacher){text(400,420,'Inner radius = '+d.length+' cm',20,{'data-ag-linked-answer':'1'});text(400,452,'Shaded area = '+m.parts[1].answer.toFixed(2)+' cm²',20,{'data-ag-linked-answer':'1'});text(400,484,'Total boundary = '+m.parts[2].answer.toFixed(2)+' cm',20,{'data-ag-linked-answer':'1'})}
     return frame(90,5,650,teacher?510:410);
   }
   if(type==='linked-similar-rectangles'){
     const a=pts.slice(0,4),b=pts.slice(4),lines=[...a.map((p,i)=>[p,a[(i+1)%4]]),...b.map((p,i)=>[p,b[(i+1)%4]])];
     add('polygon',{points:a.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3,'data-ag-similar-rectangle':'small'});
     add('polygon',{points:b.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3,'data-ag-similar-rectangle':'large'});
     for(const [p,value] of [[a,d.width],[b,d.width*d.factor]])dimension(p[0],p[1],value+' cm',{outside:[400,500],lines,offset:24,independent:true,exteriorPolygons:[a,b]});
     dimension(a[3],a[0],d.height+' cm',{outside:[0,210],lines,offset:24,independent:true,exteriorPolygons:[a,b]});
     dimension(b[1],b[2],teacher?m.parts[1].answer+' cm':'x',{outside:[800,210],lines,offset:24,independent:true,exteriorPolygons:[a,b]});
     const bottom=Math.max(...pts.map(p=>p[1]))+75;
     if(teacher){text(400,bottom,'Scale factor = '+d.factor,20,{'data-ag-linked-answer':'1'});text(400,bottom+32,'Larger area = '+m.parts[2].answer+' cm²',20,{'data-ag-linked-answer':'1'})}
     return polygonFrame(teacher?[...pts,[400,bottom+32]]:pts,85);
   }
   if(type==='linked-square-circle'){
     const a=pts[0],b=pts[2],o=labAt(a,labSub(b,a),.5),r=labDist(pts[0],pts[1])/2;
     add('polygon',{points:pts.map(p=>p.join(',')).join(' '),fill:'#dce8e5',stroke:ink,'stroke-width':3});
     add('circle',{cx:o[0],cy:o[1],r,fill:'#fff',stroke:ink,'stroke-width':2.5,'data-ag-inscribed-circle':'1'});
     const q=[o[0]+r,o[1]];line(o,q,teal,2,{'stroke-dasharray':'5 4'});circle(o,3,ink);
     dimension(o,q,teacher?d.length+' cm':'r',{lines:[...edges,[o,q]],offset:22,outside:[o[0],o[1]-70],independent:true});
     dim(0,teacher?d.width+' cm':'?',[400,440]);
     const caption=given('Square perimeter = '+4*d.width+' cm'),bottom=Math.max(...pts.map(p=>p[1]))+75;
     if(teacher)text(400,bottom,'Shaded area = '+m.parts[2].answer.toFixed(2)+' cm²',20,{'data-ag-linked-answer':'1'});
     return polygonFrame(teacher?[...pts,caption,[400,bottom]]:[...pts,caption],85);
   }
   if(type==='linked-joined-squares'){
     const shared=labAt(pts[0],labSub(pts[1],pts[0]),d.width/(d.width+d.length));
     polygon(pts);line(shared,pts[3],teal,2.5);
     const smaller=[shared,pts[1],pts[2],pts[3]],larger=[pts[0],shared,pts[4],pts[5]];
     corner(smaller,1,null);corner(larger,3,null);
     dimension(pts[3],pts[2],teacher?d.length+' cm':'?',{lines:[...edges,[shared,pts[3]]],outside:[pts[2][0],pts[2][1]-100],offset:25,independent:true,exteriorPolygons:[pts]});
     const caption=given('Larger square perimeter = '+4*d.width+' cm'),bottom=Math.max(...pts.map(p=>p[1]))+70;
     if(teacher){text(400,bottom,'Combined area = '+m.parts[1].answer+' cm²',20,{'data-ag-linked-answer':'1'});text(400,bottom+32,'Outer perimeter = '+m.parts[2].answer+' cm',20,{'data-ag-linked-answer':'1'})}
     return polygonFrame(teacher?[...pts,caption,[400,bottom+32]]:[...pts,caption],85);
   }
   if(type==='linked-rhombus-diagonals'){
     polygon(pts);const o=labAt(pts[0],labSub(pts[2],pts[0]),.5);
     line(pts[0],pts[2],teal,2);line(pts[1],pts[3],teal,2);labelArc(...o,20,0,90,null);
     dimension(pts[0],pts[2],2*d.width+' cm',{lines:[...edges,[pts[1],pts[3]]],offset:25,outside:[400,440],independent:true});
     dimension(pts[1],pts[3],2*d.height+' cm',{lines:[...edges,[pts[0],pts[2]]],offset:25,outside:[760,210],independent:true});
     dim(1,teacher?d.length+' cm':'x',[760,0]);
     const bottom=Math.max(...pts.map(p=>p[1]))+70;
     if(teacher){text(400,bottom,'Perimeter = '+m.parts[1].answer+' cm',20,{'data-ag-linked-answer':'1'});text(400,bottom+32,'Area = '+m.parts[2].answer+' cm²',20,{'data-ag-linked-answer':'1'})}
     return polygonFrame(teacher?[...pts,[400,bottom+32]]:pts,90);
   }
   if(type==='linked-frame-area'){
     const [a,b,c,e]=pts,dx=d.length/d.width,dy=d.length/d.height;
     const at=(u,v)=>[a[0]+(b[0]-a[0])*u,a[1]+(e[1]-a[1])*v];
     const inner=[at(dx,dy),at(1-dx,dy),at(1-dx,1-dy),at(dx,1-dy)];
     const closed=p=>'M '+p.map(q=>q.join(' ')).join(' L ')+' Z';
     add('path',{d:closed(pts)+' '+closed(inner),fill:'#dce8e5','fill-rule':'evenodd',stroke:'none','data-ag-linked-frame':'1'});
     polygon(pts);add('polygon',{points:inner.map(p=>p.join(',')).join(' '),fill:'none',stroke:ink,'stroke-width':3});
     const allEdges=[...edges,...inner.map((p,i)=>[p,inner[(i+1)%4]])];
     dimension(a,b,d.width+' cm',{outside:[400,440],lines:allEdges,size:17,offset:25,independent:true,exteriorPolygons:[pts]});
     dimension(e,a,d.height+' cm',{outside:[0,210],lines:allEdges,size:17,offset:25,independent:true,exteriorPolygons:[pts]});
     const caption=given('Uniform border width = '+d.length+' cm');
     if(teacher)text(400,Math.max(...pts.map(p=>p[1]))+65,'Border area = '+m.parts[2].answer+' cm²',20,{'data-ag-linked-answer':'1'});
     return polygonFrame(teacher?[...pts,caption,[400,Math.max(...pts.map(p=>p[1]))+65]]:[...pts,caption],82);
   }
   polygon(pts);
   if(type==='linked-rectangle-perimeter'){
     line(pts[0],pts[2],teal,2.5);rectangleGivens(pts,[1,3]);
     parallelGiven(pts[0],pts[1],1,.5);parallelGiven(pts[3],pts[2],1,.5);
     parallelGiven(pts[0],pts[3],2,.5);parallelGiven(pts[1],pts[2],2,.5);
     dim(0,teacher?d.width+' cm':'AB = ?',[400,440]);dim(1,d.height+' cm',[760,210]);
     const caption=given('Rectangle perimeter = '+2*(d.width+d.height)+' cm'),bottom=Math.max(...pts.map(p=>p[1]))+70;
     if(teacher){text(400,bottom,'Rectangle area = '+m.parts[1].answer+' cm²',20,{'data-ag-linked-answer':'1'});text(400,bottom+32,'Triangle ABC area = '+m.parts[2].answer+' cm²',20,{'data-ag-linked-answer':'1'})}
     return polygonFrame(teacher?[...pts,caption,[400,bottom+32]]:[...pts,caption],82);
   }
   if(type==='linked-trapezium-area'){
     for(const i of [2,3]){const p=pts[i],foot=[p[0],pts[0][1]];line(p,foot,teal,2,{'stroke-dasharray':'6 4'});labelArc(...foot,19,0,90,null)}
     dim(0,d.width+' cm',[400,440]);dim(2,teacher?m.parts[0].answer+' cm':'?',[400,0]);dim(1,d.length+' cm',[760,210]);dim(3,d.length+' cm',[0,210]);
     const caption=given('Area = '+(d.width-d.offset)*d.height+' cm² · Height = '+d.height+' cm'),bottom=Math.max(...pts.map(p=>p[1]))+70;
     if(teacher){text(400,bottom,'Perimeter = '+m.parts[1].answer+' cm',20,{'data-ag-linked-answer':'1'});text(400,bottom+32,'One end triangle area = '+m.parts[2].answer+' cm²',20,{'data-ag-linked-answer':'1'})}
     return polygonFrame(teacher?[...pts,caption,[400,bottom+32]]:[...pts,caption],82);
   }
   if(type==='linked-parallelogram-angles'){
     line(pts[0],pts[2],teal,3);
     parallelGiven(pts[0],pts[1],1,.5);parallelGiven(pts[3],pts[2],1,.5);
     parallelGiven(pts[0],pts[3],2,.5);parallelGiven(pts[1],pts[2],2,.5);
     corner(pts,1,val(0));
     corner([pts[0],pts[1],pts[2]],2,val(1));
     const p=pts[2],start=labAngle(p,pts[0]),end=labAngle(p,pts[3]),sweep=mod(end-start);
     labelArc(...p,62,sweep<=180?start:end,Math.min(sweep,360-sweep),val(2),{labelRadius:90});
     corner([pts[0],pts[1],pts[2]],0,d.rightAngle+'°');
     const caption=given('Angle DAB = '+d.angle+'°');
     return polygonFrame([...pts,caption],100);
   }
   if(type==='linked-isosceles'){
     for(const i of [0,1]){const p=pts[i],q=pts[2],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2],a=Math.atan2(q[1]-p[1],q[0]-p[0]);line([mid[0]-9*Math.sin(a),mid[1]+9*Math.cos(a)],[mid[0]+9*Math.sin(a),mid[1]-9*Math.cos(a)],teal,3)}
     corner(pts,0,val(0));corner(pts,1,val(1));corner(pts,2,d.linkedApex+'°');
     const end=[pts[1][0]+105,pts[1][1]];line(pts[1],end,ink,3);labelArc(...pts[1],40,0,180-m.parts[1].answer,val(2),{labelRadius:66});
     return polygonFrame([...pts,end],76);
   }
   if(type==='linked-l-area'){
     const labels=[d.width+' cm',null,d.notchWidth+' cm',d.notchHeight+' cm',teacher?m.parts[0].answer+' cm':'x',d.height+' cm'];
     const sides=[[0,1],[0,0],[0,-1],[1,0],[0,-1],[-1,0]];
     labels.forEach((l,i)=>{if(l){const mid=labAt(pts[i],labSub(pts[(i+1)%6],pts[i]),.5);dim(i,l,labAt(mid,sides[i],100))}});
   }else{
     corner(pts,0,null);
     dim(0,d.baseLength+' cm',[400,400]);dim(1,teacher?m.parts[0].answer+' cm':'x',[700,30]);dim(2,d.length+' cm',[0,200]);
   }
   const bottom=Math.max(...pts.map(p=>p[1]))+72;
   if(teacher){m.parts.slice(1).forEach((p,i)=>text(400,bottom+i*32,p.label+' = '+p.answer+' '+p.unit,20,{'data-ag-linked-answer':'1'}));return polygonFrame([...pts,[400,bottom+32],[270,bottom],[530,bottom]],78)}
   return polygonFrame(pts,78);
 }
 if(mode==='polygon'&&type==='geometry-reasoning'){
   if(teacher)return geometryReasoningGraphic(geometryReasoning(d.reasoningId),null,true);
   add('rect',{x:100,y:70,width:600,height:250,rx:10,fill:'none',stroke:'#afc2bd','stroke-dasharray':'7 5','data-ag-reasoning-space':'1'});text(400,110,'Draw an example or counterexample.',19);return frame(65,40,670,310);
 }
 if(mode==='polygon'&&type==='quad-reasoning'){
   // Pupil task leaves reasoning space rather than revealing the counterexample.
   if(!teacher){add('rect',{x:100,y:70,width:600,height:250,rx:10,fill:'none',stroke:'#afc2bd','stroke-dasharray':'7 5','data-ag-quad-reasoning-space':'1'});text(400,110,'Draw an example or counterexample.',19);return frame(65,40,670,310)}
   const examples=d.quadExamples||QUAD_REASONING.find(x=>x.id===d.quadStatement)?.examples.map(name=>({name,points:quadReasoningPoints(name)}))||[];
   examples.forEach((ex,i)=>{const m=quadrilateralProperties(ex.points),xs=ex.points.map(p=>p[0]),ys=ex.points.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),scale=Math.min(230/w,150/h),cx=examples.length===1?400:210+i*380,cy=155,pts=ex.points.map(([x,y])=>[cx+(x-(Math.min(...xs)+Math.max(...xs))/2)*scale,cy+(y-(Math.min(...ys)+Math.max(...ys))/2)*scale]);
     polygon(pts);if(/diagonal|bisect|perp/.test(d.quadStatement)){line(pts[0],pts[2],teal,2,{'stroke-dasharray':'6 4'});line(pts[1],pts[3],orange,2,{'stroke-dasharray':'6 4'})}
     text(cx,260,ex.name,20,{'data-ag-quad-reasoning-example':ex.name});if(m)text(cx,294,m.parallelPairs.length+' parallel pair'+(m.parallelPairs.length===1?'':'s')+' · '+m.right+' right angle'+(m.right===1?'':'s'),15);
   });
   text(400,350,d.answer,24,{'data-ag-quad-reasoning-answer':'1'});return frame(25,35,750,350)
 }
 if(mode==='polygon'&&explore&&d.shapeView==='free-polygon'){
   const pts=freePolygonPoints(d),m=polygonProperties(pts),i=Math.max(0,Math.min(pts.length-1,Math.round(Number(d.polygonVertex)||0)));
   if(m&&d.triangulate!==false)for(const [j,tri] of m.triangles.entries())add('polygon',{points:tri.map(k=>pts[k].join(',')).join(' '),fill:REGION_COLOURS[j%REGION_COLOURS.length], 'fill-opacity':.16,stroke:'none','data-ag-polygon-triangle':j});
   polygon(pts);
   if(m){
     if(d.triangulate!==false)m.diagonals.forEach(([a,b])=>line(pts[a],pts[b],teal,1.8,{'stroke-dasharray':'5 4','data-ag-polygon-diagonal':a+':'+b}));
     if(d.showCorners!==false){const p=pts[i],a=labAngle(p,pts[(i+1)%m.n]),b=labAngle(p,pts[(i+m.n-1)%m.n]),start=m.winding>0?b:a;labelArc(...p,Math.min(34,m.lengths[i]*.24,m.lengths[(i+m.n-1)%m.n]*.24),start,m.angles[i],m.angles[i].toFixed(2)+'°')}
     if(d.showTurns){const p=pts[i],prev=pts[(i+m.n-1)%m.n],next=pts[(i+1)%m.n],a=labAngle(prev,p),b=labAngle(p,next),start=mod(b-a)<=180?a:b;line(p,polar(...p,55,a),orange,2,{'stroke-dasharray':'4 3','data-ag-polygon-turn-extension':'1'});arc(...p,27,start,Math.abs(m.turns[i]),{'stroke':orange,'data-ag-polygon-turn':'1'});text(400,374,'Turn at '+pointName(i)+' = '+(m.turns[i]<0?'−':'')+Math.abs(m.turns[i]).toFixed(2)+'°',17,{'data-ag-polygon-turn-value':'1'})}
     if(d.showProperties!==false){
       text(400,407,(m.regular?'Regular':m.convex?'Irregular convex':'Concave')+' · '+m.n+' sides',21,{'data-ag-polygon-classification':'1'});
       text(400,438,'Interior sum: '+(m.n-2)+' × 180° = '+Math.round(m.interiorSum)+'°',19,{'data-ag-polygon-sum':'1'});
       text(400,469,'Signed exterior turns total '+Math.round(m.turnSum)+'° · '+m.diagonalCount+' possible diagonals',17,{'data-ag-polygon-turn-sum':'1'});
     }
   }else text(400,425,'Not a simple polygon: separate crossed, repeated or flat vertices.',18,{'data-ag-polygon-invalid':'1'});
   if(!options.paper)pts.forEach((p,k)=>{add('circle',{cx:p[0],cy:p[1],r:22,fill:'transparent',stroke:'none','data-ag-poly-vertex':k,cursor:'grab','aria-label':'Move vertex '+pointName(k)});add('circle',{cx:p[0],cy:p[1],r:5,fill:'#fff',stroke:teal,'stroke-width':2,'pointer-events':'none'})});
   return frame(0,0,800,510)
 }
 if(mode==='polygon'&&explore&&d.shapeView==='free-quadrilateral'){
   const pts=freeQuadrilateralPoints(d),m=quadrilateralProperties(pts);polygon(pts);
   if(m){
     if(d.showCorners!==false)pts.forEach((p,i)=>{if(m.angles[i]<=180)corner(pts,i,m.angles[i].toFixed(2)+'°');else {const a=labAngle(p,pts[(i+1)%4]),b=labAngle(p,pts[(i+3)%4]),start=mod(b-a)>180?a:b;labelArc(...p,34,start,m.angles[i],m.angles[i].toFixed(2)+'°')}});
     if(d.showSides!==false){const groups=[];m.lengths.forEach((l,i)=>{const same=x=>Math.abs(x-l)<=Math.max(...m.lengths)*1e-9;if(m.lengths.filter(same).length<2)return;let k=groups.findIndex(same);if(k<0){k=groups.length;groups.push(l)}const a=pts[i],b=pts[(i+1)%4],dir=labAngle(a,b),mid=labAt(a,labSub(b,a),.5);for(let j=0;j<=k;j++){const c=polar(...mid,(j-k/2)*8,dir);line(polar(...c,8,dir+90),polar(...c,8,dir-90),teal,3,{'data-ag-quad-equal':i})}})}
     if(d.showParallel)m.parallelPairs.forEach(i=>{for(const j of [i,i+2]){const a=pts[j],b=pts[(j+1)%4],mid=labAt(a,labSub(b,a),.5),dir=labAngle(a,b);for(let k=0;k<=i;k++){const c=polar(...mid,18+k*10,dir);line(polar(...c,8,dir+145),c,orange,2,{'data-ag-quad-parallel':j});line(polar(...c,8,dir-145),c,orange,2)}}});
     if(d.showDiagonals){line(pts[0],pts[2],teal,2,{'stroke-dasharray':'6 5','data-ag-quad-diagonal':'AC'});line(pts[1],pts[3],orange,2,{'stroke-dasharray':'6 5','data-ag-quad-diagonal':'BD'});if(m.intersection)circle(m.intersection,3,teal);text(400,380,(m.diagonalEqual?'Equal':'Unequal')+' diagonals'+(m.diagonalBisect?' · bisect each other':'')+(m.diagonalPerpendicular?' · perpendicular':''),16,{'data-ag-quad-diagonal-summary':'1'})}
     if(d.showProperties!==false){text(400,414,m.kind+' · '+m.parallelPairs.length+' parallel pair'+(m.parallelPairs.length===1?'':'s')+' · '+m.right+' right angle'+(m.right===1?'':'s'),21,{'data-ag-quad-classification':'1'});text(400,446,'Interior angle sum = 360°',17,{'data-ag-quad-sum':'1'});text(400,477,'Also: '+m.families.filter(x=>x!==m.kind).join(' · '),16,{'data-ag-quad-family':'1'})}
   }else text(400,420,'Not a quadrilateral: avoid crossing sides or collinear vertices.',19,{'data-ag-quad-invalid':'1'});
   if(!options.paper)pts.forEach((p,i)=>{add('circle',{cx:p[0],cy:p[1],r:22,fill:'transparent',stroke:'none','data-ag-quad-vertex':i,cursor:'grab','aria-label':'Move vertex '+pointName(i)});add('circle',{cx:p[0],cy:p[1],r:6,fill:'#fff',stroke:teal,'stroke-width':2,'pointer-events':'none'})});return frame(0,0,800,520)
 }
 if(mode==='polygon'&&explore&&d.shapeView&&d.shapeView!=='regular'){
   const shape=d.shapeView,freeTriangle=shape==='free-triangle';let pts=freeTriangle?freeTrianglePoints(d):shapeGeometry(d);
   if(!freeTriangle){const ar=rot*D;pts=fit(pts.map(([x,y])=>[x*Math.cos(ar)-y*Math.sin(ar),x*Math.sin(ar)+y*Math.cos(ar)]))}
   const properties=triangleProperties(pts),centre=d.triangleCentre&&d.triangleCentre!=='none'?d.triangleCentre:null;
   polygon(pts);
   function freeHandles(){if(freeTriangle&&!options.paper)pts.forEach((p,i)=>{add('circle',{cx:p[0],cy:p[1],r:22,fill:'transparent',stroke:'none','data-ag-triangle-vertex':i,cursor:'grab','aria-label':'Move vertex '+pointName(i)});add('circle',{cx:p[0],cy:p[1],r:6,fill:'#fff',stroke:teal,'stroke-width':2,'pointer-events':'none'})})}
   if(freeTriangle&&!properties){text(400,410,'Not a triangle: vertices must be distinct and non-collinear.',19,{'data-ag-triangle-invalid':'1'});freeHandles();return frame(0,0,800,520)}
   if(centre&&properties){
     const model=triangleCentres(pts),euler=centre==='euler'?eulerLineModel(pts):null,rule=euler?.coincident?'O = G = H; no unique Euler line.':TRIANGLE_CENTRE_RULES[centre],positions=euler?[euler.O,euler.G,euler.H]:[model[centre]],far=freeTriangle&&Math.max(...positions.map(p=>labDist(p,[400,220])),centre==='circumcentre'?model.circumradius:0)>2400;
     if(far){text(400,410,'Centre is too far away to display at this scale.',19,{'data-ag-centre-offscreen':'1'});if(d.showProperties!==false)text(400,442,properties.sides+' · '+properties.kind,22,{'data-ag-triangle-classification':'1'});freeHandles();return frame(0,0,800,520)}
     const extent=triangleCentreGraphic(pts,centre,true);
     if(freeTriangle&&!options.paper){const outside=extent.some(([x,y])=>x<10||x>790||y<10||y>385);add('rect',{x:0,y:385,width:800,height:135,fill:'#fff','pointer-events':'none'});if(d.showProperties!==false)text(400,410,properties.sides+' · '+properties.kind,22,{'data-ag-triangle-classification':'1'});text(400,446,TRIANGLE_CENTRE_NAMES[centre],22,{'data-ag-centre-name':'1'});text(400,473,rule,17,{'data-ag-centre-rule':'1'});if(outside)text(400,502,'Part of the construction is outside this view.',16,{'data-ag-centre-offscreen':'1'});freeHandles();return frame(0,0,800,520)}
     return triangleCentreFrame(extent,centre,true,d.showProperties!==false?properties.sides+' · '+properties.kind:null,rule)
   }
   if(d.showCorners!==false)pts.forEach((p,i)=>{const u=pts[(i+1)%pts.length],v=pts[(i+pts.length-1)%pts.length],a=labAngle(p,u),b=labAngle(p,v),ang=Math.min(mod(a-b),mod(b-a));corner(pts,i,(freeTriangle?ang.toFixed(2):Math.round(ang))+'°')});
   if(d.showDiagonals&&pts.length===4){line(pts[0],pts[2],teal,3,{'stroke-dasharray':'6 5','data-ag-quad-diagonal':'AC'});line(pts[1],pts[3],orange,3,{'stroke-dasharray':'6 5','data-ag-quad-diagonal':'BD'});const eq=Math.abs(labDist(pts[0],pts[2])-labDist(pts[1],pts[3]))<.1;const bisect=['square','rectangle','rhombus','parallelogram'].includes(shape),u=labSub(pts[2],pts[0]),v=labSub(pts[3],pts[1]),perp=Math.abs(labDot(u,v))/(Math.hypot(...u)*Math.hypot(...v))<.001;const p=labAt(pts[0],u,labCross(labSub(pts[1],pts[0]),v)/labCross(u,v));if(perp){const a=polar(...p,13,labAngle(p,pts[0])),b=polar(...p,13,labAngle(p,pts[1]));path('M '+a.join(' ')+' L '+[a[0]+b[0]-p[0],a[1]+b[1]-p[1]].join(' ')+' L '+b.join(' '),{stroke:teal,'stroke-width':1.6})}text(400,378,(eq?'Equal':'Unequal')+' diagonals'+(bisect?' · bisect each other':'')+(perp?' · perpendicular':''),16)}
   if(d.showSides!==false){const lengths=pts.map((p,i)=>labDist(p,pts[(i+1)%pts.length]));const groups=[],equal=(a,b)=>Math.abs(a-b)<(freeTriangle?Math.max(...lengths)*1e-9:.05);lengths.forEach(l=>{if(!groups.some(v=>equal(v,l)))groups.push(l)});lengths.forEach((l,i)=>{if(lengths.filter(v=>equal(v,l)).length<2)return;const p=pts[i],q=pts[(i+1)%pts.length],a=Math.atan2(q[1]-p[1],q[0]-p[0]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],count=1+groups.findIndex(v=>equal(v,l));for(let k=0;k<count;k++){const t=(k-(count-1)/2)*8,x=m[0]+t*Math.cos(a),y=m[1]+t*Math.sin(a);line([x-8*Math.sin(a),y+8*Math.cos(a)],[x+8*Math.sin(a),y-8*Math.cos(a)],teal,3)}})}
   if(d.showParallel&&pts.length===4){const pairs=shape==='kite'?[]:shape==='trapezium'?[0]:[0,1];for(const i of pairs)for(const j of [i,i+2]){const p=pts[j],q=pts[(j+1)%4],a=labAngle(p,q),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];for(let k=0;k<=i;k++){const c=polar(...m,(k+1)*17,a);line(polar(...c,8,a+145),c,orange,2);line(polar(...c,8,a-145),c,orange,2)}}}
   const notes={square:'Four equal sides · four right angles',rectangle:'Opposite sides equal · four right angles',rhombus:'Four equal sides · opposite angles equal',parallelogram:'Opposite sides and angles equal',trapezium:'One pair of parallel sides',kite:'Two pairs of adjacent equal sides','right-triangle':'One right angle · other angles sum to 90°',equilateral:'Three equal sides · three 60° angles',isosceles:'Two equal sides · equal base angles',scalene:'No equal sides · no equal angles'};
   if(d.showHeight&&pts.length===3){const a=pts[0],b=pts[1],c=pts[2],v=labSub(b,a),p=labAt(a,v,labDot(labSub(c,a),v)/labDot(v,v));line(c,p,orange,2,{'stroke-dasharray':'5 4','data-ag-region-divider':'height'});if(labDist(c,p)>1)dimension(c,p,'h',{size:15,lines:pts.map((p,i)=>[p,pts[(i+1)%3]])});text(400,378,'Area = ½ × base × perpendicular height',17)}
   if(properties&&d.showMedians){for(let i=0;i<3;i++){line(pts[i],properties.midpoints[i],orange,2,{'stroke-dasharray':'6 4','data-ag-triangle-median':i});circle(properties.midpoints[i],3,orange)}circle(properties.centroid,5,teal);text(properties.centroid[0]+16,properties.centroid[1]-12,'G',17,{'data-ag-centroid':'1','paint-order':'stroke',stroke:'white','stroke-width':3})}
   if(properties){
     if(d.showProperties!==false){text(400,410,properties.sides+' · '+properties.kind,22,{'data-ag-triangle-classification':'1'});if(properties.alsoIsosceles)text(400,444,'Also isosceles: at least two equal sides',17,{'data-ag-triangle-family':'1'})}
     if(d.showMedians)text(400,properties.alsoIsosceles&&d.showProperties!==false?478:444,'Centroid G divides each median 2 : 1',17,{'data-ag-centroid-rule':'1'});
     if(freeTriangle){freeHandles();return frame(0,0,800,520)}
     return frame(55,0,690,d.showMedians?(properties.alsoIsosceles&&d.showProperties!==false?500:466):properties.alsoIsosceles&&d.showProperties!==false?466:440)
   }
   text(400,410,notes[shape]||'',18);return frame(75,0,650,440)
 }
 if(mode==='polygon'){
   if(type==='right-count'){const raw=d.shape==='Rectangle'?[[0,0],[260,0],[260,150],[0,150]]:d.shape==='Right-angled triangle'?[[0,0],[220,0],[0,150]]:d.shape==='Triangle with no right angle'?[[0,0],[240,0],[100,160]]:[[0,0],[220,0],[290,140],[70,140]],rad=(rot+25)*D,pts=fit(raw.map(([x,y])=>[x*Math.cos(rad)-y*Math.sin(rad),x*Math.sin(rad)+y*Math.cos(rad)]));polygon(pts);if(teacher&&d.shape==='Rectangle')pts.forEach((_,i)=>corner(pts,i,'90°'));if(teacher&&d.shape==='Right-angled triangle')corner(pts,0,'90°');return polygonFrame(pts)}
   if(type==='rectangle'||type==='quad-type'||type==='quadrilateral'){let points,shape=d.shape;const a=d.angles?.[0]??65;
     if(type==='rectangle'||shape==='Rectangle (not square)')points=[[205,105],[595,105],[595,325],[205,325]];
     else if(shape==='Square')points=[[265,85],[535,85],[535,355],[265,355]];
     else if(shape==='Rhombus (not square)')points=fit([[0,0],[200,0],polar(200,0,200,65),polar(0,0,200,65)]);
     else if(shape==='Trapezium')points=[[250,100],[540,100],[650,325],[150,325]];
     else points=fit([[0,0],[320,0],polar(320,0,180,a),polar(0,0,180,a)]);
     polygon(points);
     if(type==='rectangle'){points.forEach((p,i)=>corner(points,i,i===2&&!teacher?'x':i===2?'90°':null))}
     else if(type==='quadrilateral'){points.forEach((p,i)=>corner(points,i,i===3&&!teacher?'x':d.angles[i]+'°'))}
     else {const lengths=points.map((p,i)=>Math.hypot(points[(i+1)%4][0]-p[0],points[(i+1)%4][1]-p[1]));points.forEach((p,i)=>{const n=points[(i+1)%4],l=lengths[i],equal=lengths.filter(v=>Math.abs(v-l)<.05).length;if(equal>1){const x=(p[0]+n[0])/2,y=(p[1]+n[1])/2,ang=Math.atan2(n[1]-p[1],n[0]-p[0]);const marks=Math.abs(l-Math.max(...lengths))<.05?1:2;for(let k=0;k<marks;k++){const dx=(k-(marks-1)/2)*8*Math.cos(ang),dy=(k-(marks-1)/2)*8*Math.sin(ang);line([x+dx-8*Math.sin(ang),y+dy+8*Math.cos(ang)],[x+dx+8*Math.sin(ang),y+dy-8*Math.cos(ang)],teal,3)}}});if(shape==='Square'||shape==='Rectangle (not square)')points.forEach((p,i)=>corner(points,i,null))}
     return polygonFrame(points)
   }
   if(type==='triangle-centroid-ratio'){const pts=fit(trianglePoints(d.angles[0],d.angles[1])),p=triangleProperties(pts),a=pts[0],m=p.midpoints[0],g=p.centroid;polygon(pts,['A','B','C']);line(a,m,teal,3,{'data-ag-triangle-median':'0'});circle(m,4,ink);circle(g,4,teal);text(m[0]+16,m[1]+20,'D',18);text(g[0]+17,g[1]-12,'G',18);if(teacher){text(400,410,'AG : GD = 2 : 1',22,{'data-ag-centroid-rule':'1'});return frame(65,0,670,440)}return polygonFrame([...pts,m,g],90)}
   if(type==='triangle'||type==='triangle-type'||type==='triangle-angle-type'){const v=d.angles,ar=rot*D,raw=trianglePoints(v[0],v[1]),points=fit(type==='triangle-angle-type'?raw.map(([x,y])=>[x*Math.cos(ar)-y*Math.sin(ar),x*Math.sin(ar)+y*Math.cos(ar)]):raw);polygon(points);if(type==='triangle'||teacher)points.forEach((p,i)=>corner(points,i,type==='triangle'&&i===2&&!teacher?'x':v[i]+'°'));if(type==='triangle-angle-type'&&teacher){text(400,410,triangleProperties(points).kind,22,{'data-ag-triangle-classification':'1'});return frame(65,0,670,440)}return polygonFrame(points)}
   const n=d.n||5,regular=d.regular!==false,pts=Array.from({length:n},(_,i)=>exactPolar(400,218,!regular&&i===1?155*(1-(1-Math.cos(360/n*D))*.65):155,90+rot+i*360/n));polygon(pts);
   if(type==='polygon-sum'||explore&&d.triangulate!==false){for(let i=2;i<n-1;i++)line(pts[0],pts[i],'#89aaa1',2,{'stroke-dasharray':'5 5','data-ag-polygon-diagonal':'0:'+i});if(teacher||explore)text(400,410,(n-2)+' × 180° = '+180*(n-2)+'°',24)}
   if(explore&&d.showCorners!==false&&regular)corner(pts,0,round(polyInterior(n))+'°');
   if(type==='regular')corner(pts,0,teacher?polyInterior(n)+'°':'x');
   if(type==='exterior'){const p=pts[0],prev=pts.at(-1),next=pts[1],start=mod(Math.atan2(prev[1]-p[1],p[0]-prev[0])/D),end=mod(Math.atan2(p[1]-next[1],next[0]-p[0])/D),delta=mod(end-start);ray(...p,68,end);labelArc(...p,34,delta<=180?start:end,Math.min(delta,360-delta),teacher?polyExterior(n)+'°':'x')}
   if(type==='regularity'&&teacher)text(400,410,regular?'Regular: equal sides and angles':'Irregular: sides or angles differ',27);
   return type==='regularity'&&teacher||type==='polygon-sum'||explore?frame(125,22,550,418):polygonFrame(pts,90)
 }
 return svg
}
function geometry(t){return {...t,mode:t.geometryMode||FAMILIES.find(f=>f[0]===t.type)?.[2]||t.mode}}
function challengePublicationData(t){const {reasoningExplanation,workingText,workingView,...clean}=geometry(t);return {...clean,revealed:false}}
function methodPublication(data,teacher=false){
 const m=data.constructionMethod,mode=data.publicationMode,ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=760,pad=24;
 let y=28;const add=(tag,attrs,text,parent=svg)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!=null)e.textContent=text;parent.append(e);return e};
 const para=(str,size=18,weight=400,x=pad,width=W-2*pad,attrs={})=>{for(const line of G.exportTools.wrapPaperText(String(str),width,size,weight)){add('text',{x,y,'font-size':size,'font-weight':weight,fill:'#253b40','font-family':'Arial, sans-serif',...attrs},line);y+=size*1.35}y+=5};
 const picture=(step,maxH=220)=>{const g=constructionMethodGraphic(m,step),[,,w,h]=m.graphics.viewBox,scale=Math.min((W-2*pad)/w,maxH/h);g.removeAttribute('style');g.setAttribute('x',(W-w*scale)/2);g.setAttribute('y',y);g.setAttribute('width',w*scale);g.setAttribute('height',h*scale);svg.append(g);y+=h*scale+14};
 svg.setAttribute('data-ag-method-publication',mode);
 para(m.title,24,700);para('Given: '+m.given.join('; '));para(m.objective||m.title,18,600);para('Tools: '+m.instruments.join(', '),16);
 if(mode==='exercise'){
   if(!teacher){para('Use the starting diagram as a reference. Construct your answer in the empty working space. Redraw to the specified dimensions where measurements are given; the reference is not necessarily actual size.',16);picture(-1,120);add('rect',{x:pad,y,width:W-2*pad,height:460,rx:3,fill:'white',stroke:'#a9b9b5','stroke-width':1,'data-ag-method-working':'1'});y+=478}
   else{picture(m.steps.length-1);para('Check: '+m.checks.join('; '),17);para(m.why,16)}
 }else{
   const illustrated=mode==='illustrated';if(illustrated)picture(-1,130);
   for(let i=0;i<m.steps.length;i++){para((i+1)+'. '+m.steps[i],17,400,pad,W-2*pad,{'data-ag-method-paper-step':i});if(illustrated)picture(i,135)}
   para('Check: '+m.checks.join('; '),16);para('Why it works: '+m.why,16);
 }
 if(mode!=='exercise'||teacher)para(m.conditions,15);else if(m.setupNote&&!m.challengeSpecific)para(m.setupNote,15);svg.setAttribute('viewBox','0 0 '+W+' '+Math.ceil(y+12));return svg
}
// Small purpose-specific diagrams keep the main explorer uncluttered.
// Teaching graphics share the same collision-aware, upright edge labels as geometry diagrams.
function teachingDimensions(add,{bounds,lines=[],size=13,reserved=[],exteriorPolygons=[]}={}){
 const occupied=reserved.slice();
 return (a,b,value,options={})=>{
   const fontSize=options.size||size,polygons=options.exteriorPolygons??exteriorPolygons,placement=dimensionPlacement(a,b,value,{size:fontSize,offset:options.offset||16,outside:options.outside,lines:[...lines,...(options.lines||[])],occupied,bounds,exteriorPolygons:polygons});
   if(!placement)return null;
   occupied.push(placement.box);
   const [x,y]=placement.p;
   return add('text',{x,y,'font-family':'Arial,sans-serif','font-size':fontSize,'text-anchor':'middle','dominant-baseline':'central',fill:'#263e43','paint-order':'stroke',stroke:'#fff','stroke-width':3,transform:'rotate('+placement.angle+' '+x+' '+y+')','data-ag-teaching-dimension':'1',...(polygons.length?{'data-ag-dimension-position':placement.exterior?'outside':'inside-fallback'}:{}),...(options.attrs||{})},value);
 };
}
function shapeReferenceGraphic(m,kind){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=320,H=200,pts=m.points,n=pts.length,p=m.polygon;
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const line=(u,v,attrs={})=>add('line',{x1:u[0],y1:u[1],x2:v[0],y2:v[1],stroke:'#277b70','stroke-width':2,...attrs});
 const label=(q,value,attrs={})=>add('text',{x:q[0],y:q[1],fill:'#263e43','font-family':'Arial,sans-serif','font-size':14,'text-anchor':'middle','paint-order':'stroke',stroke:'#fff','stroke-width':3,...attrs},value);
 const poly=(q,attrs={})=>add('polygon',{points:q.map(v=>v.join(',')).join(' '),fill:'#eef6f2',stroke:'#35565a','stroke-width':1.8,...attrs});
 const base=labSub(pts[1],pts[0]),len=Math.hypot(...base),foot=q=>labAt(pts[0],base,labDot(labSub(q,pts[0]),base)/(len*len));
 let altitude=null,parallelSide=null;
 if(kind==='area'&&(n===3||m.quad?.parallelPairs.length)){
   let i=0;if(n===4&&!m.quad.parallelPairs.includes(0))i=1;
   const start=pts[i],v=labSub(pts[(i+1)%n],start),q=pts[(i+2)%n],f=labAt(start,v,labDot(labSub(q,start),v)/labDot(v,v));
   altitude={a:start,b:pts[(i+1)%n],q,f};if(n===4)parallelSide=[pts[(i+2)%n],pts[(i+3)%n]];
 }
 const ext=altitude?[...pts,altitude.f]:pts,xs=ext.map(q=>q[0]),ys=ext.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,s=Math.min(205/Math.max(1,Math.max(...xs)-Math.min(...xs)),122/Math.max(1,Math.max(...ys)-Math.min(...ys))),map=q=>[160+(q[0]-cx)*s,88+(q[1]-cy)*s],v=pts.map(map);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',kind==='symmetry'?'Reflection axes of the current shape':kind==='diagonals'?'Diagonals and triangulation of the current shape':'Area measurements of the current shape');svg.dataset.agReferenceGraphic=kind;
 add('rect',{width:W,height:H,fill:'#fff'});poly(v);
 const mid=(a,b)=>labAt(a,labSub(b,a),.5),fmt=x=>Number(x.toFixed(2)).toString();
 if(kind==='symmetry'){
   const centre=map(m.symmetry.centre);
   for(const axis of m.symmetry.axes){const limits=v.map(q=>labDot(labSub(q,centre),axis)),lo=Math.min(...limits)-13,hi=Math.max(...limits)+13;line(labAt(centre,axis,lo),labAt(centre,axis,hi),{stroke:'#b56d2c','stroke-dasharray':'5 4','data-ag-reflection-axis':'1'})}
   add('circle',{cx:centre[0],cy:centre[1],r:3,fill:'#277b70','data-ag-rotation-centre':'1'});
   label([160,174],m.symmetry.reflection+' reflection '+(m.symmetry.reflection===1?'axis':'axes'));
   label([160,192],m.symmetry.rotation>1?'Smallest rotation: '+fmt(360/m.symmetry.rotation)+'°':'Only a full 360° rotation matches');
 }else if(kind==='diagonals'){
   if(n===4){line(v[0],v[2],{'data-ag-reference-diagonal':'AC','stroke-dasharray':'5 3'});line(v[1],v[3],{stroke:'#b56d2c','data-ag-reference-diagonal':'BD','stroke-dasharray':'5 3'});if(m.quad?.intersection){const q=map(m.quad.intersection);add('circle',{cx:q[0],cy:q[1],r:3,fill:'#263e43'})}}
   else if(n>3){for(const [j,tri] of p.triangles.entries())poly(tri.map(i=>v[i]),{fill:REGION_COLOURS[j%REGION_COLOURS.length],'fill-opacity':.22,stroke:'none','data-ag-reference-triangle':j});for(const [i,j] of p.diagonals)line(v[i],v[j],{'stroke-dasharray':'5 3','data-ag-reference-diagonal':i+':'+j});poly(v,{fill:'none'})}
   v.forEach((q,i)=>{const offset=labSub(q,[160,88]),k=Math.max(1,Math.hypot(...offset));label(labAt(q,offset,13/k),pointName(i),{'dominant-baseline':'central','font-size':12})});
   label([160,174],n===4?'Diagonals join opposite corners':n===3?'A triangle has no diagonals':'Split the shape into triangles');
   label([160,192],n===4?(m.quad.diagonalEqual?'Equal lengths':'Different lengths')+' · '+(m.quad.diagonalPerpendicular?'Meet at 90°':'Not perpendicular'):n===3?'Angles add to 180°':(n-2)+' triangles · '+180*(n-2)+'° altogether');
 }else{
   if(altitude){
     const {a,b,q,f}=altitude,A=map(a),B=map(b),Q=map(q),F=map(f),u=labSub(B,A),h=labSub(Q,F),ul=Math.hypot(...u),hl=Math.hypot(...h),u1=u.map(x=>x/ul),h1=h.map(x=>x/hl);
     line(A,B,{stroke:'#277b70','stroke-width':4,'data-ag-reference-base':'1'});
     const t=labDot(labSub(F,A),u1),extension=t<0?[F,A]:t>ul?[B,F]:null;
     if(extension)line(...extension,{'stroke-dasharray':'3 4','data-ag-reference-base-extension':'1'});
     line(Q,F,{stroke:'#b56d2c','stroke-dasharray':'5 3','data-ag-reference-height':'1'});
     const side=u1.map(x=>x*(t>ul?-1:1)),mark=Math.min(8,hl*.18,ul*.14);
     const corner=[labAt(F,side,mark),labAt(labAt(F,side,mark),h1,mark),labAt(F,h1,mark)];
     add('polyline',{points:corner.map(v=>v.join(',')).join(' '),fill:'none',stroke:'#b56d2c','stroke-width':1.5,'data-ag-reference-right-angle':'1'});
     if(parallelSide)line(...parallelSide.map(map),{stroke:'#277b70','stroke-width':3,'data-ag-reference-parallel-base':'1'});
     const dimensions=teachingDimensions(add,{size:10,bounds:[3,3,W-3,163],lines:[...v.map((point,i)=>[point,v[(i+1)%n]]),[Q,F],...(extension?[extension]:[]),[corner[0],corner[1]],[corner[1],corner[2]]]});
     dimensions(A,B,'b = '+fmt(labDist(a,b)/LAB_UNIT)+' cm',{outside:labAt(mid(A,B),h1,-20),exteriorPolygons:[v]});
     dimensions(F,Q,'h = '+fmt(labDist(q,f)/LAB_UNIT)+' cm',{outside:labAt(mid(F,Q),u1,labDot(labSub(F,A),u1)<ul/2?-20:20)});
     const trapezium=n===4&&m.quad.parallelPairs.length===1;
     if(trapezium&&parallelSide){const [C,D]=parallelSide.map(map);dimensions(C,D,'a = '+fmt(labDist(...parallelSide)/LAB_UNIT)+' cm',{outside:labAt(mid(C,D),h1,20),exteriorPolygons:[v],attrs:{'data-ag-reference-second-base':'1'}})}
     label([160,174],n===3?'A = ½ × b × h':trapezium?'A = ½ × (a + b) × h':'A = b × h');
   }else if(m.quad?.kind==='Kite'){
     line(v[0],v[2],{'data-ag-reference-area-diagonal':'AC'});line(v[1],v[3],{stroke:'#b56d2c','data-ag-reference-area-diagonal':'BD'});
     const dims=teachingDimensions(add,{size:10,bounds:[3,3,W-3,163],lines:[...v.map((q,i)=>[q,v[(i+1)%n]]),[v[0],v[2]],[v[1],v[3]]]});
     for(const [i,j,name] of [[0,2,'d₁'],[1,3,'d₂']])dims(v[i],v[j],name+' = '+fmt(labDist(pts[i],pts[j])/LAB_UNIT)+' cm',{attrs:{'data-ag-reference-diagonal-dimension':name}});
     label([160,174],'A = ½ × d₁ × d₂');
   }else{
     for(const [j,tri] of p.triangles.entries())poly(tri.map(i=>v[i]),{fill:REGION_COLOURS[j%REGION_COLOURS.length],'fill-opacity':.28,stroke:'#fff','stroke-width':1,'data-ag-reference-area-triangle':j});
     poly(v,{fill:'none'});label([160,174],'Area = sum of the triangle areas');
   }
   label([160,192],'Area = '+fmt(m.area)+' cm²');
 }
 return svg;
}
function areaComparisonFormula(m){return m.kind==='base-height'?'A = ½ × b × h':m.kind==='perimeter'?'P = 2 × (w + h)':'A = w × h'}
function areaComparisonGraphic(m,reveal=true,challenge=false,interactive=false){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=640,H=310;
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':17,'text-anchor':'middle',fill:'#263e43',...attrs},value);
 const fmt=v=>Math.abs(v-Number(v.toFixed(2)))>1e-9?'≈ '+Number(v.toFixed(2)):String(Number(v.toFixed(2)));
 const bounds=m.shapes.map(s=>{const xs=s.points.map(p=>p[0]);return [Math.min(...xs),Math.max(...xs),s.height]}),scale=interactive?(m.kind==='base-height'?23:m.kind==='perimeter'?13.5:10.5):Math.min(230/Math.max(...bounds.map(v=>v[1]-v[0])),124/Math.max(...bounds.map(v=>v[2])));
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',m.caption+'. Two shapes shown at the same scale.');svg.dataset.agAreaComparisonGraphic=m.kind;
 add('rect',{width:W,height:H,fill:'#fff'});
 label(320,24,interactive?(m.kind==='base-height'?'Both: base 6 cm · perpendicular height 4 cm':m.kind==='perimeter'?'Both: perimeter 20 cm':'Both: area 24 cm²'):m.caption,{'font-size':19,'font-weight':700});
 if(interactive&&m.kind==='base-height')add('line',{x1:35,y1:194-4*scale,x2:610,y2:194-4*scale,stroke:'#94a3b8','stroke-width':1.4,'stroke-dasharray':'5 4','data-ag-comparison-track':'1'});
 m.shapes.forEach((s,i)=>{
   const cx=160+i*320,[lo,hi]=bounds[i],origin=interactive?(m.kind==='base-height'?cx-3*scale:cx-72):cx-(lo+hi)/2*scale,map=p=>[origin+p[0]*scale,194-p[1]*scale],v=s.points.map(map),hidden=challenge&&!reveal&&i===1&&m.kind!=='base-height';
   label(cx,48,interactive?(i?'B · change this shape':'A · fixed reference'):(i?'Shape B':'Shape A'),{'font-weight':700});
   add('polygon',{points:v.map(p=>p.join(',')).join(' '),fill:i?'#f3d9a8':'#d9eee6',stroke:i?'#a56a2e':'#277b70','stroke-width':2.2,'data-ag-area-comparison-shape':i});
   if(m.kind==='base-height'){
     const apex=map([s.apex,s.height]),foot=map([s.apex,0]),end=map([s.width,0]),origin=map([0,0]);
     if(s.apex<0||s.apex>s.width){const near=s.apex<0?origin:end;add('line',{x1:near[0],y1:near[1],x2:foot[0],y2:foot[1],stroke:'#64748b','stroke-dasharray':'5 3','stroke-width':1.5})}
     add('line',{x1:apex[0],y1:apex[1],x2:foot[0],y2:foot[1],stroke:'#52676e','stroke-dasharray':'5 3','stroke-width':1.5,'data-ag-area-comparison-height':i});
     const q=map([s.apex+(s.apex>s.width/2?-1:1)*Math.min(.3,s.width/8),Math.min(.3,s.height/8)]);add('path',{d:'M '+foot[0]+' '+q[1]+' L '+q.join(' ')+' L '+q[0]+' '+foot[1],fill:'none',stroke:'#52676e','stroke-width':1.4});
   }
   if(interactive&&i===1){const p=map(m.kind==='base-height'?[s.apex,s.height]:[s.width,0]);add('circle',{cx:p[0],cy:p[1],r:12,fill:'#fff',stroke:'#a56a2e','stroke-width':2.5,'data-ag-comparison-handle':'1','data-ag-comparison-origin':origin,'data-ag-comparison-scale':scale});add('path',{d:'M '+(p[0]-7)+' '+p[1]+' H '+(p[0]+7)+' M '+(p[0]-7)+' '+p[1]+' l 4 -4 m -4 4 l 4 4 M '+(p[0]+7)+' '+p[1]+' l -4 -4 m 4 4 l -4 4',fill:'none',stroke:'#a56a2e','stroke-width':1.8,'pointer-events':'none'});}
   const left=map([0,0]),right=map([s.width,0]),heightBottom=map([m.kind==='base-height'?s.apex:0,0]),heightTop=map([m.kind==='base-height'?s.apex:0,s.height]),edges=v.map((p,j)=>[p,v[(j+1)%v.length]]),dims=teachingDimensions(add,{bounds:[i*320+4,56,(i+1)*320-4,247],size:interactive?12:17,lines:[...edges,[heightBottom,heightTop]]});
   const widthText=(m.kind==='base-height'?'b = ':'w = ')+fmt(s.width)+' cm',heightText='h = '+(hidden?'?':fmt(s.height)+' cm');
   if(!dims(left,right,widthText,{outside:[cx,230],exteriorPolygons:[v],attrs:{'data-ag-area-comparison-width':i}}))dims(left,right,widthText,{size:10,outside:[cx,230],exteriorPolygons:[v],attrs:{'data-ag-area-comparison-width':i}});
   const side=m.kind==='base-height'&&s.apex>s.width/2?1:-1;
   if(!dims(heightBottom,heightTop,heightText,{exteriorPolygons:m.kind==='base-height'?[]:[v],outside:[heightBottom[0]+side*30,(heightBottom[1]+heightTop[1])/2],attrs:{'data-ag-area-comparison-height-label':i}}))dims(heightBottom,heightTop,heightText,{size:10,exteriorPolygons:m.kind==='base-height'?[]:[v],outside:[heightBottom[0]+side*30,(heightBottom[1]+heightTop[1])/2],attrs:{'data-ag-area-comparison-height-label':i}});
   // A challenge must preserve the stated givens while hiding only the target
   // and any intermediate unknown. Prediction mode still hides both metrics.
   const areaKnown=reveal||challenge&&(i===0||m.kind==='area'),perimeterKnown=reveal||challenge&&(i===0||m.kind==='perimeter');
   label(cx,268,areaKnown?'Area = '+fmt(s.area)+' cm²':'Area = ?',{'data-ag-area-comparison-area':i,...(areaKnown?{'font-weight':700}:{})});
   if(!challenge||m.kind!=='base-height')label(cx,291,perimeterKnown?'Perimeter = '+fmt(s.perimeter)+' cm':'Perimeter = ?',{'data-ag-area-comparison-perimeter':i,...(perimeterKnown?{'font-weight':700}:{})});
 });
 return svg;
}
function geometryReasoningGraphic(m,index=null,reveal=false){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),examples=index===null?m.examples:[m.examples[index]],W=640,H=examples.length*218+12;
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':16,'text-anchor':'middle',fill:'#263e43',...attrs},value);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label','Geometric examples for: '+m.prompt);svg.dataset.agReasoningGraphic=m.id;
 add('rect',{width:W,height:H,fill:'#fff'});
 examples.forEach((ex,i)=>{
   const y=i*218,boxes=ex.points.map(pts=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}),scale=Math.min(...boxes.map(([x,y,r,b])=>Math.min(200/Math.max(1,r-x),124/Math.max(1,b-y))));
   label(320,y+21,ex.name,{'font-weight':700});
   ex.points.forEach((pts,j)=>{
     const [x0,y0,x1,y1]=boxes[j],cx=ex.points.length===1?320:160+j*320,v=pts.map(p=>[cx+(p[0]-(x0+x1)/2)*scale,y+97-(p[1]-(y0+y1)/2)*scale]);
     add('polygon',{points:v.map(p=>p.join(',')).join(' '),fill:j?'#f3d9a8':'#d9eee6',stroke:j?'#a56a2e':'#277b70','stroke-width':2,'data-ag-reasoning-shape':i+':'+j});
     if(ex.diagonals)for(const [a,b] of [[0,2],[1,3]])add('line',{x1:v[a][0],y1:v[a][1],x2:v[b][0],y2:v[b][1],stroke:'#52676e','stroke-width':1.6,'stroke-dasharray':'5 3'});
   });
   const lines=G.exportTools.wrapPaperText(ex.evidence,600,15,400);if(reveal)lines.forEach((line,j)=>label(320,y+168+j*16,line,{'font-size':15,'data-ag-reasoning-evidence':i}));
   label(320,y+207,reveal?(ex.truth?'Statement holds here':'Counterexample — statement fails here'):'Does the statement hold for this example?',{'font-size':16,'font-weight':700,'data-ag-reasoning-witness':reveal?String(ex.truth):'hidden'});
 });
 return svg;
}
function mountGeometryReasoning(container,demo,shape){
 const section=document.createElement('section');section.className='gd-ag-area-proof';section.dataset.agGeometryReasoning='1';
 const all=[...GEOMETRY_REASONING,...QUAD_REASONING],preferred=shape?.n===3?['isosceles-right','two-obtuse','equilateral-rotation','triangle-three-right']:shape?.n===4?QUAD_REASONING.map(r=>r.id):['equal-side-regular','concave-reflex','perimeter-area','area-perimeter'],rows=[...all.filter(r=>preferred.includes(r.id)),...all.filter(r=>!preferred.includes(r.id))];section.innerHTML='<h4>Always, sometimes or never?</h4><label>Statement <select class="gd-select" data-ag-reasoning-select>'+rows.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.prompt)+'</option>').join('')+'</select></label><p><strong data-ag-reasoning-prompt></strong></p><div class="gd-row" data-ag-reasoning-predictions>'+['Always','Sometimes','Never'].map(v=>'<button type="button" class="gd-btn" data-ag-reasoning-predict="'+v+'">'+v+'</button>').join('')+'</div><div data-ag-reasoning-picture></div><div class="gd-row"><button type="button" class="gd-btn" data-ag-reasoning-prev>Previous example</button><strong data-ag-reasoning-count></strong><button type="button" class="gd-btn" data-ag-reasoning-next>Next example</button><button type="button" class="gd-btn" data-ag-reasoning-test>Check example</button></div><p data-ag-reasoning-feedback aria-live="polite"></p><div class="gd-row"><button type="button" class="gd-btn" data-ag-reasoning-reveal>Reveal reasoning</button><button type="button" class="gd-btn" data-ag-reasoning-reset>Reset</button></div><p data-ag-reasoning-result aria-live="polite"></p>';
 const q=s=>section.querySelector(s),select=q('[data-ag-reasoning-select]');let m=geometryReasoning(demo.reasoningId||rows[0].id),index=Math.max(0,Math.min(m.examples.length-1,Math.floor(Number(demo.reasoningExample)||0))),checked=demo.reasoningChecked===true,reveal=demo.reasoningReveal===true,prediction=['Always','Sometimes','Never'].includes(demo.reasoningPrediction)?demo.reasoningPrediction:'';
 const show=()=>{Object.assign(demo,{reasoningId:m.id,reasoningExample:index,reasoningChecked:checked,reasoningReveal:reveal,reasoningPrediction:prediction});select.value=m.id;q('[data-ag-reasoning-prompt]').textContent=m.prompt;q('[data-ag-reasoning-picture]').replaceChildren(geometryReasoningGraphic(m,index,checked||reveal));q('[data-ag-reasoning-count]').textContent=(index+1)+' / '+m.examples.length;q('[data-ag-reasoning-prev]').disabled=index===0;q('[data-ag-reasoning-next]').disabled=index===m.examples.length-1;q('[data-ag-reasoning-test]').disabled=checked||reveal;q('[data-ag-reasoning-feedback]').textContent=checked||reveal?(m.examples[index].truth?'This example shows possibility. It does not prove an Always claim.':'One counterexample is enough to disprove an Always claim.'):'Inspect the shape, then check this example.';q('[data-ag-reasoning-result]').textContent=reveal?m.answer+'. '+m.note+(prediction?' Your prediction: '+prediction+'.':''):'What do you notice? Explain why you think the statement is true or false.';q('[data-ag-reasoning-reveal]').textContent=reveal?'Hide reasoning':'Reveal reasoning';section.querySelectorAll('[data-ag-reasoning-predict]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.agReasoningPredict===prediction));b.classList.toggle('gd-btn--primary',b.dataset.agReasoningPredict===prediction)})};
 const reset=()=>{index=0;checked=false;reveal=false;prediction='';show()};select.onchange=()=>{m=geometryReasoning(select.value);reset()};section.querySelectorAll('[data-ag-reasoning-predict]').forEach(b=>b.onclick=()=>{prediction=b.dataset.agReasoningPredict;show()});q('[data-ag-reasoning-prev]').onclick=()=>{index=Math.max(0,index-1);checked=false;show()};q('[data-ag-reasoning-next]').onclick=()=>{index=Math.min(m.examples.length-1,index+1);checked=false;show()};q('[data-ag-reasoning-test]').onclick=()=>{checked=true;show()};q('[data-ag-reasoning-reveal]').onclick=()=>{reveal=!reveal;show()};q('[data-ag-reasoning-reset]').onclick=reset;container.appendChild(section);show();
}
function shapeMeasureProgress(m,mode='area',count){
 const perimeter=mode==='perimeter',parts=perimeter?m.edges:m.triangles,total=parts.length,n=Math.max(1,Math.min(total,Number.isFinite(Number(count))&&count!=null?Math.floor(Number(count)):total)),values=parts.slice(0,n).map(p=>perimeter?p.length:p.area),subtotal=values.reduce((a,b)=>a+b,0);
 return {count:n,total,previous:values.slice(0,-1).reduce((a,b)=>a+b,0),added:values.at(-1),subtotal,complete:n===total};
}
function shapeMeasureGraphic(m,mode='area',count){
 const progress=shapeMeasureProgress(m,mode,count);count=progress.count;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=500,H=300,pts=m.points,n=pts.length;
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const baseVector=n===3?labSub(pts[1],pts[0]):null,foot=baseVector?labAt(pts[0],baseVector,labDot(labSub(pts[2],pts[0]),baseVector)/labDot(baseVector,baseVector)):null,extent=mode==='area'&&foot?[...pts,foot]:pts;
 const xs=extent.map(p=>p[0]),ys=extent.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,s=Math.min(330/Math.max(1e-9,Math.max(...xs)-Math.min(...xs)),180/Math.max(1e-9,Math.max(...ys)-Math.min(...ys))),map=p=>[250+(p[0]-cx)*s,120+(p[1]-cy)*s],v=pts.map(map),poly=(p,attrs)=>add('polygon',{points:p.map(q=>q.join(',')).join(' '),...attrs}),label=(x,y,t,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':17,'text-anchor':'middle',fill:'#263e43',...attrs},t),fmt=x=>Number(x.toFixed(2)).toString();
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',mode==='area'?'Non-overlapping triangles fill the current polygon':'The perimeter follows only the outside edges of the current polygon');svg.dataset.agShapeMeasureGraphic=mode;
 add('rect',{width:W,height:H,fill:'#fff'});poly(v,{fill:'#f5f8f6',stroke:'none'});
 if(mode==='area'){
   m.triangles.slice(0,count).forEach((t,i)=>{const q=t.indices.map(j=>v[j]),x=q.reduce((a,p)=>a+p[0],0)/3,y=q.reduce((a,p)=>a+p[1],0)/3;poly(q,{fill:REGION_COLOURS[i%REGION_COLOURS.length],'fill-opacity':.55,stroke:'#fff','stroke-width':2,'data-ag-measure-triangle':i});if(n>3)label(x,y,String(i+1),{'font-size':15,'font-weight':700,'paint-order':'stroke',stroke:'#fff','stroke-width':3})});
   poly(v,{fill:'none',stroke:'#35565a','stroke-width':2.5});
   if(n===3&&foot){const a=v[0],b=v[1],c=v[2],p=map(foot),u=labSub(b,a),len=Math.hypot(...u),h=labSub(c,p),hl=Math.hypot(...h),along=u.map(x=>x/len),up=h.map(x=>x/hl),t=labDot(labSub(p,a),along),dir=t>len?-1:1,side=along.map(x=>x*dir),mark=Math.min(9,hl*.18,len*.14),line=(x,y,attrs)=>add('line',{x1:x[0],y1:x[1],x2:y[0],y2:y[1],...attrs});
     if(t<0||t>len)line(t<0?a:b,p,{stroke:'#657c7e','stroke-width':1.5,'stroke-dasharray':'4 3','data-ag-measure-base-extension':'1'});
     line(c,p,{stroke:'#996221','stroke-width':2,'stroke-dasharray':'5 4','data-ag-measure-height':'1'});
     const r=labAt(p,side,mark),q=labAt(p,up,mark);add('path',{d:'M '+r.join(' ')+' L '+labAt(r,up,mark).join(' ')+' L '+q.join(' '),stroke:'#35565a',fill:'none','stroke-width':1.4,'data-ag-measure-right':'1'});
     const dimensions=teachingDimensions(add,{bounds:[4,4,W-4,239],lines:[...v.map((point,i)=>[point,v[(i+1)%n]]),[c,p],...(t<0?[[a,p]]:t>len?[[b,p]]:[])]});
     dimensions(a,b,'b = '+fmt(m.edges[0].length)+' cm',{outside:labAt(labAt(a,u,.5),up,-20),exteriorPolygons:[v],attrs:{'data-ag-measure-base-label':'1'}});
     dimensions(p,c,'h = '+fmt(2*m.area/m.edges[0].length)+' cm',{outside:labAt(labAt(p,h,.5),along,t<len/2?-20:20),attrs:{'data-ag-measure-height-label':'1'}});
   }
   const subtotal=progress.subtotal;label(250,253,n===3?'Area is the space inside the triangle':'Piece '+count+': '+fmt(progress.added)+' cm²'+(progress.complete?' · All pieces counted':''),{'data-ag-measure-added':'area'});label(250,278,(progress.complete?'Total area: ':'Area so far: ')+fmt(subtotal)+' cm²',{'font-weight':700,'data-ag-measure-total':'area'});
 }else{
   poly(v,{fill:'none',stroke:progress.complete?'#b56d2c':'#9caeab','stroke-width':progress.complete?5:2.5,'stroke-linejoin':'round','data-ag-measure-boundary':'1'});
   if(!progress.complete)for(const e of m.edges.slice(0,count)){const a=v[e.from],b=v[e.to];add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:e.from===count-1?'#a56a2e':'#277b70','stroke-width':e.from===count-1?6:4,'stroke-linecap':'round','data-ag-measure-counted-edge':e.from})}
   const reserved=[];for(const [i,p] of v.entries()){const q=vertexLabel(p,v[(i+n-1)%n],v[(i+1)%n],16);reserved.push(labelBox(q,0,pointName(i),14));label(q[0],q[1],pointName(i),{'font-size':14,'dominant-baseline':'central','paint-order':'stroke',stroke:'#fff','stroke-width':3,'data-ag-measure-vertex':i})}
   const dimensions=teachingDimensions(add,{bounds:[4,4,W-4,239],lines:v.map((point,i)=>[point,v[(i+1)%n]]),reserved,exteriorPolygons:[v]});
   const shown=progress.complete?(n<=6?m.edges:m.regular?[m.edges[0]]:[]):[m.edges[count-1]];
   for(const e of shown){const a=v[e.from],b=v[e.to],mid=labAt(a,labSub(b,a),.5),u=labSub(b,a),len=Math.hypot(...u),normal=[u[1]/len,-u[0]/len],probe=labAt(mid,normal,5),sign=labContains(v,probe)?-1:1;dimensions(a,b,fmt(e.length)+' cm',{outside:labAt(mid,normal,sign*20),attrs:{'data-ag-measure-side':e.from}})}
   label(250,253,progress.complete?'Add the '+n+' outside sides':pointName(m.edges[count-1].from)+pointName(m.edges[count-1].to)+' = '+fmt(progress.added)+' cm · '+count+' of '+n+' sides',{'data-ag-measure-added':'perimeter'});label(250,278,(progress.complete?'Perimeter: ':'Distance so far: ')+fmt(progress.subtotal)+' cm',{'font-weight':700,'data-ag-measure-total':'perimeter'});
 }
 return svg;
}
function shapeMeasureNote(m,mode,count){
 const progress=shapeMeasureProgress(m,mode,count);count=progress.count;
 const fmt=x=>Number(x.toFixed(2)).toString(),working=unit=>count===1?fmt(progress.added)+' '+unit:fmt(progress.previous)+' + '+fmt(progress.added)+' ≈ '+fmt(progress.subtotal)+' '+unit;
 if(mode==='perimeter'){if(!progress.complete)return 'Follow the outside boundary. Add side '+pointName(m.edges[count-1].from)+pointName(m.edges[count-1].to)+': '+working('cm')+'.';return (m.regular?m.edges.length+' equal sides × '+fmt(m.edges[0].length)+' cm. ':m.edges.length<=6?'Add the outside edges: '+m.edges.map(e=>fmt(e.length)).join(' + ')+' cm. ':'Walk around the shape to add each of its '+m.edges.length+' sides. ')+'Total: '+fmt(m.perimeter)+' cm (using unrounded lengths). Interior diagonals are not part of the perimeter.';}
 if(m.points.length===3){const base=m.edges[0].length,height=2*m.area/base,u=labSub(m.points[1],m.points[0]),t=labDot(labSub(m.points[2],m.points[0]),u)/labDot(u,u);return 'Area = ½ × base × perpendicular height = ½ × '+fmt(base)+' × '+fmt(height)+' ≈ '+fmt(m.area)+' cm². '+(t<0||t>1?'Extend the base to meet the perpendicular height outside the triangle.':'The height meets the base at a right angle.')}
 return (progress.complete?'The triangles fill the polygon without gaps or overlaps. ':'Add the coloured piece '+count+' to the covered area. ')+'Running total: '+working('cm²')+'. '+(progress.complete?'Total area uses unrounded measurements.':'Continue with the next piece.');
}
function shapeMeasureFormula(m,mode){
 if(mode==='perimeter')return m.regular?'P = n × s':'P = sum of the outside side lengths';
 return m.points.length===3?'A = ½ × b × h':'A = sum of the non-overlapping triangle areas';
}
function mountShapeMeasures(container,m,demo){
 const data=shapeMeasureModel(m);if(!data)return;
 const section=document.createElement('section');section.className='gd-ag-area-proof';section.dataset.agShapeMeasures='1';section.innerHTML='<h4>Area and perimeter of this shape</h4><p>Area is the space inside. Perimeter is the distance around the outside.</p><div class="gd-row"><button type="button" class="gd-btn" data-ag-shape-measure-mode="area">Area</button><button type="button" class="gd-btn" data-ag-shape-measure-mode="perimeter">Perimeter</button></div><strong class="gd-ag-teaching-formula" data-ag-shape-measure-formula></strong><div data-ag-shape-measure-picture></div><p data-ag-shape-measure-note aria-live="polite"></p><div data-ag-shape-measure-steps><button type="button" class="gd-btn gd-btn--primary" data-ag-shape-measure-play>Play area demonstration</button><details data-ag-measure-manual><summary>Inspect individual pieces</summary><div class="gd-row"><button type="button" class="gd-btn" data-ag-shape-measure-restart>First piece</button><button type="button" class="gd-btn" data-ag-shape-measure-next>Next piece</button><button type="button" class="gd-btn" data-ag-shape-measure-all>Whole shape</button></div></details></div><div class="gd-row" data-ag-perimeter-steps hidden><button type="button" class="gd-btn gd-btn--primary" data-ag-perimeter-play>Walk around the shape</button><button type="button" class="gd-btn" data-ag-perimeter-next>First side</button><button type="button" class="gd-btn" data-ag-perimeter-all>Show total</button></div>';
 const q=s=>section.querySelector(s);let token=0,playing=false,mode=demo.shapeMeasureMode==='perimeter'?'perimeter':'area';
 let areaCount=demo.shapeMeasureCount===demo.shapeMeasureTotal?data.triangles.length:shapeMeasureProgress(data,'area',demo.shapeMeasureCount).count,perimeterCount=demo.shapePerimeterCount===demo.shapePerimeterTotal?data.edges.length:shapeMeasureProgress(data,'perimeter',demo.shapePerimeterCount).count;
 const count=()=>mode==='perimeter'?perimeterCount:areaCount,setCount=n=>{if(mode==='perimeter')perimeterCount=n;else areaCount=n},total=()=>mode==='perimeter'?data.edges.length:data.triangles.length;
 const areaPlay=q('[data-ag-shape-measure-play]'),perimeterPlay=q('[data-ag-perimeter-play]');
 const show=()=>{Object.assign(demo,{shapeMeasureMode:mode,shapeMeasureCount:areaCount,shapeMeasureTotal:data.triangles.length,shapePerimeterCount:perimeterCount,shapePerimeterTotal:data.edges.length});q('[data-ag-shape-measure-formula]').textContent=shapeMeasureFormula(data,mode);q('[data-ag-shape-measure-picture]').replaceChildren(shapeMeasureGraphic(data,mode,count()));q('[data-ag-shape-measure-note]').textContent=shapeMeasureNote(data,mode,count());q('[data-ag-shape-measure-steps]').hidden=mode!=='area'||data.triangles.length===1;q('[data-ag-perimeter-steps]').hidden=mode!=='perimeter';section.dataset.agMeasureMode=mode;section.dataset.agMeasurePieces=String(data.triangles.length);q('[data-ag-shape-measure-next]').disabled=areaCount===data.triangles.length;q('[data-ag-shape-measure-all]').disabled=areaCount===data.triangles.length;q('[data-ag-shape-measure-restart]').disabled=areaCount===1;q('[data-ag-perimeter-next]').textContent=perimeterCount===data.edges.length?'First side':'Next side';q('[data-ag-perimeter-all]').disabled=perimeterCount===data.edges.length;for(const button of section.querySelectorAll('[data-ag-shape-measure-mode]')){const active=button.dataset.agShapeMeasureMode===mode;button.classList.toggle('gd-btn--primary',active);button.setAttribute('aria-pressed',String(active))}};
 const stop=()=>{token++;playing=false;areaPlay.textContent=areaCount<data.triangles.length?'Continue demonstration':'Play area demonstration';perimeterPlay.textContent=perimeterCount<data.edges.length?'Continue walking':'Walk around the shape'};
 const play=()=>{if(playing){stop();return}const id=++token;playing=true;const button=mode==='perimeter'?perimeterPlay:areaPlay;button.textContent='Pause demonstration';if(count()===total())setCount(1);show();const advance=()=>{if(id!==token)return;if(!section.isConnected||section.hidden){stop();return}if(count()>=total()){stop();button.textContent='Replay demonstration';return}setCount(count()+1);show();root.setTimeout(advance,650)};if(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){setCount(total());show();stop();return}root.setTimeout(advance,650)};
 areaPlay.onclick=perimeterPlay.onclick=play;
 for(const button of section.querySelectorAll('[data-ag-shape-measure-mode]'))button.onclick=()=>{stop();mode=button.dataset.agShapeMeasureMode;show()};q('[data-ag-shape-measure-restart]').onclick=()=>{stop();areaCount=1;show();stop()};q('[data-ag-shape-measure-next]').onclick=()=>{stop();areaCount=Math.min(data.triangles.length,areaCount+1);show();stop()};q('[data-ag-shape-measure-all]').onclick=()=>{stop();areaCount=data.triangles.length;show();stop()};q('[data-ag-perimeter-next]').onclick=()=>{stop();perimeterCount=perimeterCount===data.edges.length?1:perimeterCount+1;show();stop()};q('[data-ag-perimeter-all]').onclick=()=>{stop();perimeterCount=data.edges.length;show();stop()};container.append(section);show();stop();
}
function mountAreaComparison(container,demo,shape){
 const section=document.createElement('section');section.className='gd-ag-area-proof';section.dataset.agAreaComparison='1';
 section.innerHTML='<h4>Compare area and perimeter</h4><strong class="gd-ag-teaching-formula" data-ag-area-comparison-formula></strong><label>What stays the same? <select class="gd-select" data-ag-area-comparison-kind><option value="base-height">Same base and height</option><option value="perimeter">Same perimeter</option><option value="area">Same area</option></select></label><p data-ag-area-comparison-instruction></p><div data-ag-area-comparison-picture></div><strong data-ag-area-comparison-summary aria-live="polite"></strong><div class="gd-row"><button type="button" class="gd-btn" data-ag-area-comparison-minus aria-label="Move B left or make narrower">−</button><label data-ag-area-comparison-slider-label for="ag-area-comparison-value"></label><input id="ag-area-comparison-value" type="text" inputmode="none" autocomplete="off" maxlength="12" data-gd-keypad="angle-entry" data-gd-keypad-commit data-ag-area-comparison-value><span>cm</span><button type="button" class="gd-btn" data-ag-area-comparison-plus aria-label="Move B right or make wider">+</button></div><p data-ag-area-comparison-note aria-live="polite"></p><div class="gd-row"><button type="button" class="gd-btn" data-ag-area-comparison-reveal>Hide measurements</button><button type="button" class="gd-btn" data-ag-area-comparison-reset>Reset</button></div>';
 const q=s=>section.querySelector(s),select=q('[data-ag-area-comparison-kind]'),field=q('[data-ag-area-comparison-value]'),picture=q('[data-ag-area-comparison-picture]');let kind=demo.areaComparisonKind||(shape?.n===3?'base-height':'perimeter'),value=demo.areaComparisonValue,reveal=demo.areaComparisonReveal!==false,drag=null;
 const initial=()=>kind==='base-height'?6:kind==='perimeter'?2:3;if(value==null)value=initial();
 const limits=()=>{const m=areaComparison(kind,value);return [kind==='area'?2:m.min,m.max]};
 const show=()=>{let m=areaComparison(kind,value);if(kind==='area'&&m.value<2)m=areaComparison(kind,2);kind=m.kind;value=m.value;Object.assign(demo,{areaComparisonKind:kind,areaComparisonValue:value,areaComparisonReveal:reveal});select.value=kind;q('[data-ag-area-comparison-formula]').textContent=areaComparisonFormula(m);const [min,max]=limits();field.min=min;field.max=max;field.value=Number(value.toFixed(2));q('[data-ag-area-comparison-slider-label]').textContent=kind==='base-height'?'B: apex offset from left base corner':'B: width';q('[data-ag-area-comparison-instruction]').textContent=kind==='base-height'?'Drag the orange handle at the top of triangle B left or right along the dashed horizontal line. The base stays fixed. Watch what happens to its area and perimeter.':kind==='perimeter'?'Drag the orange handle on rectangle B to change its width. Its height adjusts to keep the perimeter at 20 cm.':'Drag the orange handle on rectangle B to change its width. Its height adjusts to keep the area at 24 cm².';picture.replaceChildren(areaComparisonGraphic(m,reveal,false,true));const [a,b]=m.shapes,same=(x,y)=>Math.abs(x-y)<1e-8;q('[data-ag-area-comparison-summary]').textContent=reveal?'Area: '+(same(a.area,b.area)?'same':'different')+' · Perimeter: '+(same(a.perimeter,b.perimeter)?'same':'different'):'Which measurement stays the same?';q('[data-ag-area-comparison-note]').textContent=reveal?m.explanation:'Predict which measurements will change, then reveal.';q('[data-ag-area-comparison-reveal]').textContent=reveal?'Hide measurements for prediction':'Reveal measurements'};
 const change=v=>{if(!Number.isFinite(v))return;const [min,max]=limits();value=Math.max(min,Math.min(max,v));show()};
 picture.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-ag-comparison-handle]'),svg=picture.querySelector('svg'),matrix=svg?.getScreenCTM();if(!h||!matrix||e.button!==0)return;drag={id:e.pointerId,inverse:matrix.inverse(),origin:Number(h.dataset.agComparisonOrigin),scale:Number(h.dataset.agComparisonScale)};e.preventDefault();try{picture.setPointerCapture(e.pointerId)}catch(_){}});
 picture.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;e.preventDefault();const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.inverse);change(Math.round((p.x-drag.origin)/drag.scale*100)/100)});
 const endDrag=e=>{if(drag?.id!==e.pointerId)return;drag=null;try{if(picture.hasPointerCapture(e.pointerId))picture.releasePointerCapture(e.pointerId)}catch(_){}};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])picture.addEventListener(event,endDrag);
 select.onchange=()=>{kind=select.value;value=initial();reveal=true;show()};field.onchange=()=>{const raw=field.value.trim();if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)||!Number.isFinite(Number(raw))){field.value=Number(value.toFixed(2));return}change(Number(raw))};q('[data-ag-area-comparison-minus]').onclick=()=>change(value-1);q('[data-ag-area-comparison-plus]').onclick=()=>change(value+1);q('[data-ag-area-comparison-reveal]').onclick=()=>{reveal=!reveal;show()};q('[data-ag-area-comparison-reset]').onclick=()=>{value=initial();reveal=true;show()};container.appendChild(section);show();
}

// Elementary area pictures use the current model dimensions, including
// fractional centimetres. Grid cells are never rounded into whole squares.
function basicAreaModel(m){
 if(!m?.quad)return null;
 const kind=m.quad.kind,pts=m.points;
 if(kind==='Rectangle'||kind==='Square'){
   const w=labDist(pts[0],pts[1])/LAB_UNIT,h=labDist(pts[1],pts[2])/LAB_UNIT;
   return {kind,w,h,area:w*h,formula:kind==='Square'?'A = s × s':'A = l × w',note:'Each full grid square is 1 cm². Multiply the length by the width, including any parts of squares.'};
 }
 if(kind==='Kite'&&m.polygon.convex&&m.quad.diagonalPerpendicular){
   const o=m.quad.intersection;if(!o)return null;
   const w=labDist(pts[0],pts[2])/LAB_UNIT,h=labDist(pts[1],pts[3])/LAB_UNIT,u=labSub(pts[2],pts[0]),v=labSub(pts[3],pts[1]),a=labDot(labSub(o,pts[0]),u)/labDot(u,u)*w,b=labDot(labSub(o,pts[1]),v)/labDot(v,v)*h;
   return {kind,w,h,a,b,area:w*h/2,formula:'A = ½ × d₁ × d₂',note:'The two diagonals form the length and width of the surrounding rectangle. Each corner triangle outside the kite has a matching triangle inside. The kite covers half the rectangle.'};
 }
 return null;
}
function basicAreaProgress(m,step){
 const kite=m.kind==='Kite',total=kite?4:Math.max(1,Math.ceil(m.h-1e-10)),count=Math.max(1,Math.min(total,step==null||!Number.isFinite(Number(step))?total:Math.floor(Number(step))));
 const height=count===total?m.h:Math.min(m.h,count),parts=kite?[m.a*m.b,(m.w-m.a)*m.b,(m.w-m.a)*(m.h-m.b),m.a*(m.h-m.b)].map(a=>a/2):null;
 const area=kite?parts.slice(0,count).reduce((a,b)=>a+b,0):m.w*height;
 return {count,total,height,area,complete:count===total};
}
function basicAreaGraphic(m,show=true,step){
 const progress=basicAreaProgress(m,step);
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=500,H=310,s=Math.min(340/m.w,(m.kind==='Kite'?190:170)/m.h),x=250-m.w*s/2,y=130-m.h*s/2,pt=(a,b)=>[x+a*s,y+b*s];
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el},label=(x,y,t,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':16,'text-anchor':'middle',fill:'#27494c',...attrs},t),fmt=v=>Number(v.toFixed(2));
 const line=(a,b,attrs={})=>{const p=pt(...a),q=pt(...b);add('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#277b70','stroke-width':1.5,...attrs})};
 const poly=(pts,attrs)=>add('polygon',{points:pts.map(q=>pt(...q).join(',')).join(' '),...attrs});
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.dataset.agBasicAreaGraphic=m.kind;svg.dataset.agBasicAreaStep=show?String(progress.count):'0';svg.setAttribute('role','img');svg.setAttribute('aria-label',m.formula+'. '+m.note);
 add('rect',{width:W,height:H,fill:'#fff'});
 if(m.kind==='Kite'){
   const corners=[[0,0],[m.w,0],[m.w,m.h],[0,m.h]],k=[[0,m.b],[m.a,0],[m.w,m.b],[m.a,m.h]],o=[m.a,m.b],colors=['#c9e8db','#f5dcac','#c9e1ef','#e2d6ef'];
   poly(k,{fill:show&&!progress.complete?'#f5f8f6':'#d9eee6',stroke:'#277b70','stroke-width':2,'data-ag-basic-outline':'kite'});
   if(show)corners.slice(0,progress.count).forEach((p,i)=>{const next=k[(i+1)%4];poly([p,k[i],next],{fill:colors[i],stroke:'#78908d','stroke-dasharray':'4 3','fill-opacity':.55,'data-ag-kite-outside':i});poly([o,k[i],next],{fill:colors[i],stroke:'#277b70','data-ag-kite-inside':i})});
   if(show)add('rect',{x,y,width:m.w*s,height:m.h*s,fill:'none',stroke:'#52676e','stroke-dasharray':'5 3','data-ag-kite-box':'1'});
   line(k[0],k[2],{'stroke-width':2,'data-ag-basic-diagonal':'d1'});line(k[1],k[3],{'stroke-width':2,'data-ag-basic-diagonal':'d2'});label(250,258,show&&!progress.complete?'Matching pairs: '+progress.count+' / 4 · Kite area so far: '+fmt(progress.area)+' cm²':'Rectangle area = '+fmt(m.w*m.h)+' cm²',{'data-ag-basic-area-progress':'kite'});
 }else{
   add('rect',{x,y,width:m.w*s,height:m.h*s,fill:'#d9eee6',stroke:'#277b70','stroke-width':2,'data-ag-basic-outline':'rectangle'});
   if(show){if(!progress.complete){add('rect',{x,y,width:m.w*s,height:progress.height*s,fill:'#89cabb','fill-opacity':.7,'data-ag-basic-covered-height':progress.height});}for(let i=1;i<m.w-1e-10;i++)line([i,0],[i,m.h],{stroke:'#87b8ae','stroke-width':1});for(let i=1;i<m.h-1e-10;i++)line([0,i],[m.w,i],{stroke:'#87b8ae','stroke-width':1});if(m.w>=1&&m.h>=1)add('rect',{x,y,width:s,height:s,fill:'#f3d9a8',stroke:'#a56a2e','stroke-width':1.5,'data-ag-unit-square':'1'});}
   label(250,258,!show?'Cover the shape with square units':!progress.complete?'Area covered: '+fmt(progress.area)+' cm² · Height: '+fmt(progress.height)+' cm':m.w>=1&&m.h>=1?'Orange square = 1 cm²':'Include parts of square units',{'data-ag-basic-area-progress':'rectangle'});
 }
 const rectangle=[[0,0],[m.w,0],[m.w,m.h],[0,m.h]],outline=m.kind==='Kite'?[[0,m.b],[m.a,0],[m.w,m.b],[m.a,m.h]]:rectangle;
 const segments=points=>points.map((p,i)=>[pt(...p),pt(...points[(i+1)%points.length])]);
 const lines=[...segments(outline),...(m.kind==='Kite'?[[pt(0,m.b),pt(m.w,m.b)],[pt(m.a,0),pt(m.a,m.h)],...(show?segments(rectangle):[])]:[])];
 const dims=teachingDimensions(add,{bounds:[4,4,W-4,246],size:14,lines,exteriorPolygons:m.kind==='Kite'?[]:[rectangle.map(p=>pt(...p))]});
 if(m.kind==='Kite'){
   const horizontal='d₁ = '+fmt(m.w)+' cm',vertical='d₂ = '+fmt(m.h)+' cm';
   const left=pt(0,m.b),right=pt(m.w,m.b),top=pt(m.a,0),bottom=pt(m.a,m.h);
   // If the matching triangles fill the rectangle, use its outer margins
   // rather than hide a dimension or print it across a diagonal.
   if(!dims(left,right,horizontal,{outside:pt(m.w/2,m.b-.2)}))
     dims(left,right,horizontal,{outside:[250,y-18],offset:m.b*s+18,size:12});
   if(!dims(top,bottom,vertical,{outside:pt(m.a-.2,m.h/2)}))
     dims(top,bottom,vertical,{outside:[x-18,130],offset:m.a*s+18,size:12});
 }else{
   dims(pt(0,m.h),pt(m.w,m.h),(m.kind==='Square'?'s':'l')+' = '+fmt(m.w)+' cm',{outside:pt(m.w/2,m.h+1)});
   dims(pt(0,0),pt(0,m.h),(m.kind==='Square'?'s':'w')+' = '+fmt(m.h)+' cm',{outside:pt(-1,m.h/2)});
 }const approximate=Math.abs(m.w-fmt(m.w))>1e-9||Math.abs(m.h-fmt(m.h))>1e-9||Math.abs(m.area-fmt(m.area))>1e-9;label(250,294,'A = '+(m.kind==='Kite'?'½ × ':'')+fmt(m.w)+' × '+fmt(m.h)+(approximate?' ≈ ':' = ')+fmt(m.area)+' cm²',{'font-size':17,'font-weight':700});return svg;
}
function mountBasicArea(container,m,demo){
 const section=document.createElement('section');section.className='gd-ag-area-proof';section.dataset.agAreaProof='1';section.dataset.agBasicArea='1';const total=basicAreaProgress(m).total;let show=demo.basicAreaVisible!==false,step=demo.basicAreaTotal===demo.basicAreaStep?total:basicAreaProgress(m,demo.basicAreaStep).count,token=0,playing=false;
 section.innerHTML='<h4>See the area</h4><strong class="gd-ag-teaching-formula" data-ag-basic-area-formula>'+esc(m.formula)+'</strong><p>'+esc(m.note)+'</p><div data-ag-basic-area-picture></div><div class="gd-row"><button type="button" class="gd-btn gd-btn--primary" data-ag-basic-area-play>Play demonstration</button><button type="button" class="gd-btn" data-ag-basic-area-toggle></button></div>';
 const q=s=>section.querySelector(s),play=q('[data-ag-basic-area-play]'),stop=()=>{token++;playing=false;play.textContent=show&&step<total?'Continue demonstration':'Play demonstration';play.setAttribute('aria-pressed','false')},render=()=>{Object.assign(demo,{basicAreaVisible:show,basicAreaStep:step,basicAreaTotal:total});q('[data-ag-basic-area-picture]').replaceChildren(basicAreaGraphic(m,show,step));q('[data-ag-basic-area-toggle]').textContent=show?'Hide overlay':'Show overlay';play.disabled=total===1};
 play.onclick=()=>{if(playing){stop();return}const id=++token;playing=true;if(!show||step>=total)step=1;show=true;play.textContent='Pause';play.setAttribute('aria-pressed','true');render();const next=()=>{if(id!==token)return;if(!section.isConnected||section.hidden){stop();return}if(step>=total){stop();return}step++;render();root.setTimeout(next,650)};if(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){step=total;render();stop();return}root.setTimeout(next,650)};q('[data-ag-basic-area-toggle]').onclick=()=>{show=!show;step=total;stop();render()};container.append(section);render();stop();
}
function pythagorasSquaresGraphic(p){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),a=[0,0],b=[p.a,0],c=[0,p.b],regions=[[a,b,[p.a,-p.a],[0,-p.a]],[a,c,[-p.b,p.b],[-p.b,0]],[b,c,[p.b,p.a+p.b],[p.a+p.b,p.a]]],all=regions.flat(),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),s=Math.min(430/(hiX-loX),245/(hiY-loY)),map=q=>[250+(q[0]-(loX+hiX)/2)*s,145-(q[1]-(loY+hiY)/2)*s];
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el},poly=(pts,attrs)=>add('polygon',{points:pts.map(q=>map(q).join(',')).join(' '),...attrs}),label=(x,y,v,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':17,'text-anchor':'middle',fill:'#27494c',...attrs},v),fmt=v=>Number(v.toFixed(2));
 svg.setAttribute('viewBox','0 0 500 330');svg.dataset.agPythagorasSquares='1';svg.setAttribute('role','img');svg.setAttribute('aria-label','The areas of the squares on the two shorter sides add to the area of the square on the hypotenuse.');
 add('rect',{width:500,height:330,fill:'#fff'});regions.forEach((r,i)=>{poly(r,{fill:['#c9e8db','#c9e1ef','#f5dcac'][i],stroke:'#52676e','stroke-width':1.8,'data-ag-pythagoras-side-square':i});const q=map([0,1].map(k=>r.reduce((sum,p)=>sum+p[k],0)/4)),v=[p.a,p.b,p.c][i];label(q[0],q[1],['a²','b²','c²'][i],{'font-weight':700,'font-size':Math.min(18,v*s/4)});if(v*s>75)label(q[0],q[1]+17,fmt(v*v)+' cm²',{'font-size':12})});poly([a,b,c],{fill:'#fff',stroke:'#35565a','stroke-width':2,'data-ag-pythagoras-triangle':'1'});const q=map(a),mark=Math.min(9,p.a*s*.18,p.b*s*.18),corner=[[q[0]+mark,q[1]],[q[0]+mark,q[1]-mark],[q[0],q[1]-mark]];add('polyline',{points:corner.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#35565a','stroke-width':1.5});
 const edges=regions.flatMap(r=>r.map((p,i)=>[map(p),map(r[(i+1)%r.length])])),reserved=regions.flatMap((r,i)=>{const q=map([0,1].map(k=>r.reduce((sum,p)=>sum+p[k],0)/4)),v=[p.a,p.b,p.c][i];return [labelBox([q[0],q[1]-5],0,['a²','b²','c²'][i],Math.min(18,v*s/4)),...(v*s>75?[labelBox([q[0],q[1]+12],0,fmt(v*v)+' cm²',12)]:[])]});
 const dims=teachingDimensions(add,{bounds:[3,3,497,291],size:12,lines:[...edges,[corner[0],corner[1]],[corner[1],corner[2]]],reserved,exteriorPolygons:[[a,b,c].map(map)]});for(const [name,u,v,side] of [['a',a,b,c],['b',a,c,b],['c',b,c,a]])dims(map(u),map(v),name,{outside:labAt(labAt(map(u),labSub(map(v),map(u)),.5),labSub(labAt(map(u),labSub(map(v),map(u)),.5),map(side)),1),offset:10,attrs:{'data-ag-pythagoras-side-dimension':name}});label(250,305,'a² + b² = c²',{'font-size':22,'font-weight':700});label(250,325,fmt(p.a*p.a)+' + '+fmt(p.b*p.b)+' ≈ '+fmt(p.c*p.c)+' cm²',{'font-size':13});return svg;
}
function pythagorasGraphic(p,index){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=500,H=265,scale=190/p.L;
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const label=(x,y,v,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':15,'text-anchor':'middle',fill:'#27494c',...attrs},v);
 const colors=['#d9eee6','#c7e2ec','#f3d9a8','#e7dcf1'];
 const layout=(x,y,which)=>{
   const map=q=>[x+q[0]*scale,y+q[1]*scale],poly=(pts,attrs)=>add('polygon',{points:pts.map(q=>map(q).join(',')).join(' '),...attrs});
   add('rect',{x,y,width:190,height:190,fill:'#fff',stroke:'#27494c','stroke-width':2,'data-ag-pythagoras-outer':which});
   (which==='c'?p.around:p.together).forEach((tri,i)=>poly(tri,{fill:colors[i],stroke:'#41636a','stroke-width':1.5,'data-ag-pythagoras-piece':i}));
   const regions=which==='c'?[p.centre]:p.small;
   if(index>0)regions.forEach((region,i)=>{poly(region,{fill:'#fff5ce',stroke:'#a56a2e','stroke-width':1.5,'data-ag-pythagoras-square':which==='c'?'c':i?'b':'a'});const q=map([0,1].map(k=>region.reduce((s,v)=>s+v[k],0)/4));label(q[0],q[1]+5,which==='c'?'c²':i?'b²':'a²',{'font-weight':700,'font-size':Math.min(17,Math.max(9,(which==='c'?p.c:i?p.b:p.a)*scale*.22))})});
   label(x+95,y-9,'a + b',{'font-size':13});label(x+95,y+210,which==='c'?'Four triangles around c²':'Same four triangles around a² + b²',{'font-size':12});
   if(index===0){const [a,b,c]=p.around[0].map(map),dims=teachingDimensions(add,{bounds:[x+2,y+2,x+188,y+188],size:12,lines:[[a,b],[a,c],[b,c]]});dims(a,b,'a',{outside:[x+30,y+24],offset:10});dims(a,c,'b',{outside:[x+24,y+30],offset:10});dims(b,c,'c',{outside:[x+95,y+95],offset:10})}
 };
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',p.steps[index].note);svg.dataset.agPythagorasGraphic=String(index);
 add('rect',{width:W,height:H,fill:'#fff'});
 if(index===3){layout(34,24,'c');layout(276,24,'ab');label(250,128,'=',{'font-size':23,'font-weight':700})}
 else layout(155,24,index===2?'ab':'c');
 label(250,257,index===3?'a² + b² = c²':p.steps[index].title,{'font-size':17,'font-weight':700,'data-ag-pythagoras-equation':'1'});return svg;
}
function mountPythagorasProof(container,proof,demo){
 let index=Math.max(0,Math.min(3,Math.floor(Number(demo.pythagorasProofStep)||0)));
 const section=document.createElement('section');section.className='gd-ag-area-proof';section.dataset.agPythagorasProof='1';
 section.innerHTML='<h4>Squares on the three sides</h4><strong class="gd-ag-teaching-formula" data-ag-pythagoras-formula>a² + b² = c²</strong><p>For a right-angled triangle, the two smaller square areas add up to the largest square area.</p><div data-ag-pythagoras-squares-picture></div><details data-ag-pythagoras-details><summary>Why does it work? Rearrange four triangles</summary><div data-ag-pythagoras-picture></div><p data-ag-pythagoras-note aria-live="polite"></p><div class="gd-row"><button type="button" class="gd-btn" data-ag-pythagoras-back>Previous</button><strong data-ag-pythagoras-count></strong><button type="button" class="gd-btn" data-ag-pythagoras-next>Next step</button><button type="button" class="gd-btn" data-ag-pythagoras-reset>Restart</button></div></details>';section.querySelector('[data-ag-pythagoras-squares-picture]').append(pythagorasSquaresGraphic(proof));const detail=section.querySelector('[data-ag-pythagoras-details]');detail.open=demo.showPythagorasDetail===true;detail.ontoggle=()=>{demo.showPythagorasDetail=detail.open};
 const q=s=>section.querySelector(s),show=()=>{demo.pythagorasProofStep=index;q('[data-ag-pythagoras-picture]').replaceChildren(pythagorasGraphic(proof,index));q('[data-ag-pythagoras-note]').textContent=proof.steps[index].note;q('[data-ag-pythagoras-count]').textContent=(index+1)+' / 4';q('[data-ag-pythagoras-back]').disabled=index===0;q('[data-ag-pythagoras-next]').disabled=index===3};
 q('[data-ag-pythagoras-back]').onclick=()=>{index=Math.max(0,index-1);show()};q('[data-ag-pythagoras-next]').onclick=()=>{index=Math.min(3,index+1);show()};q('[data-ag-pythagoras-reset]').onclick=()=>{index=0;show()};container.appendChild(section);show();
}
function areaProofGraphic(proof,index,progress=1){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),step=proof.steps[index],W=480,H=230;
 const all=proof.steps.flatMap(s=>s.pieces.flat()),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),scale=Math.min(360/(maxX-minX),120/(maxY-minY)),map=q=>[240+(q[0]-(minX+maxX)/2)*scale,101-(q[1]-(minY+maxY)/2)*scale];
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const poly=(pts,attrs)=>add('polygon',{points:pts.map(q=>map(q).join(',')).join(' '),...attrs});
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.dataset.agAreaProofGraphic=String(index);svg.setAttribute('role','img');svg.setAttribute('aria-label',step.note);
 add('rect',{width:W,height:H,fill:'#fff'});
 step.pieces.forEach((piece,i)=>{const before=index===2?proof.steps[1].pieces[i]:null,drawn=before&&progress<1?piece.map((q,j)=>labAt(before[j],labSub(q,before[j]),progress)):piece;poly(drawn,{fill:i?'#f3d9a8':'#d9eee6',stroke:i?'#a56a2e':'#277b70','stroke-width':2,'data-ag-proof-piece':i})});
 if(index===1&&proof.kind==='parallelogram'){const a=map(step.pieces[1][1]),b=map(step.pieces[1][2]);add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#a56a2e','stroke-width':2.5,'stroke-dasharray':'5 3','data-ag-proof-cut':'1'})}
 const edges=step.pieces.flatMap(piece=>piece.map((p,i)=>[map(p),map(piece[(i+1)%piece.length])]));
 if(step.outline&&progress===1)poly(step.outline,{fill:'none',stroke:'#27494c','stroke-width':2,'stroke-dasharray':'5 3','data-ag-proof-outline':'1'});
 // Use real horizontal supporting edges and the perpendicular separation
 // between them. Offset the height rail beyond the entire visible shape,
 // not just beyond the lower-left vertex (which can be to the right of the top).
 if(index===0||step.outline&&progress===1){
   const outline=(index===0?step.pieces[0]:step.outline).map(map),topY=Math.min(...outline.map(p=>p[1])),bottomY=Math.max(...outline.map(p=>p[1])),leftX=Math.min(...outline.map(p=>p[0]));
   const atY=y=>outline.filter(p=>Math.abs(p[1]-y)<1e-6).sort((a,b)=>a[0]-b[0]),bottom=atY(bottomY),top=atY(topY),rails=[];
   const addLine=(a,b,role,name,colour)=>{if(labDist(a,b)<1e-7)return;rails.push([a,b]);add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:colour,'stroke-width':role==='rail'?1.8:1,'stroke-dasharray':role==='extension'?'3 3':'none','data-ag-proof-dimension-line':role,'data-ag-proof-dimension-name':name})};
   const guides=[],horizontal=(points,name,side)=>{
     if(points.length<2)return;
     const a=points[0],b=points.at(-1),A=[a[0],a[1]+side*10],B=[b[0],b[1]+side*10];
     addLine(a,A,'extension',name,'#277b70');addLine(b,B,'extension',name,'#277b70');addLine(A,B,'rail',name,'#277b70');
     guides.push({a:A,b:B,name,outside:[(A[0]+B[0])/2,A[1]+side*20]});
   };
   horizontal(bottom,index===2&&proof.kind==='trapezium'?'a + b':'b',1);
   if(index===0&&proof.kind==='trapezium')horizontal(top,'a',-1);
   const a=bottom[0],b=top[0],A=[leftX-12,bottomY],B=[leftX-12,topY];
   addLine(a,A,'extension','h','#a56a2e');addLine(b,B,'extension','h','#a56a2e');addLine(A,B,'rail','h','#a56a2e');guides.push({a:A,b:B,name:'h',outside:[A[0]-20,(A[1]+B[1])/2]});
   const dims=teachingDimensions(add,{bounds:[3,3,W-3,205],size:12,lines:[...edges,...rails],exteriorPolygons:[outline]});
   for(const {a,b,name,outside} of guides)dims(a,b,name,{outside,offset:13,attrs:{'data-ag-proof-dimension-label':name}});
 }
 add('text',{x:240,y:217,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':16,'font-weight':700,fill:'#27494c'},index===2&&progress===1?(proof.copies===2?'Half the combined area: ':'Same area: ')+Number((proof.originalArea/(LAB_UNIT*LAB_UNIT)).toFixed(2))+' cm²':index===2?'Move the orange piece':index===1?(proof.copies===2?'Two identical shapes':'Cut along the height'):'Start with the original shape');
 return svg;
}
// All frames use the same geometric scale. Animation translates a rigid
// piece; it never interpolates between non-congruent shapes.
function mountAreaProof(container,proof,demo){
 let index=0,token=0;
 const section=document.createElement('section');section.className='gd-ag-area-proof';section.dataset.agAreaProof='1';
 const formula=proof.kind==='triangle'?'A = ½ × b × h':proof.kind==='trapezium'?'A = ½ × (a + b) × h':'A = b × h';
 const variables=proof.kind==='trapezium'?'a and b are the parallel sides; h is their perpendicular separation. ':'b is the base; h is the perpendicular height. ';
 const why=variables+(proof.copies===2?'Two identical shapes fit together. The original has half the combined area.':'Cut and move the triangle. The pieces form a rectangle without changing their area.');
 section.innerHTML='<h4>See where the area formula comes from</h4><strong class="gd-ag-teaching-formula">'+esc(formula)+'</strong><p>'+esc(why)+'</p><div data-ag-proof-picture></div><p data-ag-proof-note aria-live="polite"></p><div class="gd-row"><button type="button" class="gd-btn gd-btn--primary" data-ag-proof-play>Play demonstration</button><button type="button" class="gd-btn" data-ag-proof-final>Show result</button><button type="button" class="gd-btn" data-ag-proof-reset>Reset</button></div><details data-ag-proof-manual><summary>Go through each step</summary><div class="gd-row"><button type="button" class="gd-btn" data-ag-proof-back>Previous</button><strong data-ag-proof-count></strong><button type="button" class="gd-btn" data-ag-proof-next>Next step</button></div></details>';
 const q=s=>section.querySelector(s),show=(progress=1)=>{demo.areaProofStep=index;q('[data-ag-proof-picture]').replaceChildren(areaProofGraphic(proof,index,progress));q('[data-ag-proof-note]').textContent=proof.steps[index].note;q('[data-ag-proof-count]').textContent=(index+1)+' / 3';q('[data-ag-proof-back]').disabled=index===0;q('[data-ag-proof-next]').disabled=index===2;};
 const stop=()=>{token++;q('[data-ag-proof-play]').textContent='Play demonstration'};
 const set=i=>{stop();index=i;show()};
 const play=()=>{stop();const id=token,indexStart=performance.now(),reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;if(reduced){index=2;show();q('[data-ag-proof-play]').textContent='Replay demonstration';return}index=0;show();q('[data-ag-proof-play]').textContent='Stop';const frame=now=>{if(id!==token||!section.isConnected)return;const t=now-indexStart,next=t<650?0:t<1350?1:2,p=next===2?Math.min(1,(t-1350)/1200):1;if(index!==next||next===2){index=next;show(p*p*(3-2*p))}if(t<2550)root.setTimeout(()=>frame(performance.now()),32);else{index=2;show();q('[data-ag-proof-play]').textContent='Replay demonstration'}};root.setTimeout(()=>frame(performance.now()),32)};
 q('[data-ag-proof-play]').onclick=()=>q('[data-ag-proof-play]').textContent==='Stop'?set(index):play();q('[data-ag-proof-final]').onclick=()=>set(2);q('[data-ag-proof-back]').onclick=()=>set(Math.max(0,index-1));q('[data-ag-proof-next]').onclick=()=>set(Math.min(2,index+1));q('[data-ag-proof-reset]').onclick=()=>set(0);container.appendChild(section);show();
}

function rotationReferenceGraphic(m,degrees,interactive=false){
 const model=rotationInvestigation(m,degrees),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=420,H=280,centre=model.centre,r=Math.max(...m.points.map(p=>labDist(p,centre))),s=103/r,map=p=>[210+(p[0]-centre[0])*s,120+(p[1]-centre[1])*s];
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const poly=(pts,attrs)=>add('polygon',{points:pts.map(p=>map(p).join(',')).join(' '),...attrs});
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':15,'text-anchor':'middle',fill:'#264a49',...attrs},value);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label','Shape rotated by '+Number(model.angle.toFixed(2))+' degrees. '+(model.matches?'Matches original outline.':'Does not match original outline.'));svg.dataset.agRotationGraphic='1';svg.dataset.agRotationMatch=String(model.matches);
 add('rect',{width:W,height:H,fill:'#fff'});
 poly(m.points,{fill:'#e6f1ec',stroke:'#277b70','stroke-width':2.2,'data-ag-rotation-original':'1'});
 poly(model.rotated,{fill:'#efbd72','fill-opacity':.24,stroke:'#b56d2c','stroke-width':2.5,'stroke-dasharray':'6 4','data-ag-rotation-overlay':'1'});
 const p=map(m.points[0]),q=map(model.rotated[0]);add('line',{x1:210,y1:120,x2:p[0],y2:p[1],stroke:'#277b70','stroke-dasharray':'3 3'});add('line',{x1:210,y1:120,x2:q[0],y2:q[1],stroke:'#b56d2c','stroke-width':1.5});
 add('circle',{cx:p[0],cy:p[1],r:5,fill:'#277b70','data-ag-rotation-start-vertex':'1'});
 add('circle',{cx:q[0],cy:q[1],r:interactive?12:5,fill:'#f6d6a4',stroke:'#b56d2c','stroke-width':2,'data-ag-rotation-moving-vertex':'1'});
 add('circle',{cx:210,cy:120,r:4,fill:'#263e43'});
 const start=Math.atan2(p[1]-120,p[0]-210),arc=Math.min(34,labDist(p,[210,120])*.65),rad=model.angle*D;
 if(model.angle>0&&model.angle<360&&arc>1){const a=[210+arc*Math.cos(start),120+arc*Math.sin(start)],b=[210+arc*Math.cos(start-rad),120+arc*Math.sin(start-rad)];add('path',{d:'M '+a.join(' ')+' A '+arc+' '+arc+' 0 '+(model.angle>180?1:0)+' 0 '+b.join(' '),fill:'none',stroke:'#a56a2e','stroke-width':2,'data-ag-rotation-turn-arc':'1'});const tangent=[Math.sin(start-rad),-Math.cos(start-rad)],normal=[-tangent[1],tangent[0]],back=labAt(b,tangent,-7);add('path',{d:'M '+labAt(back,normal,3).join(' ')+' L '+b.join(' ')+' L '+labAt(back,normal,-3).join(' '),fill:'none',stroke:'#a56a2e','stroke-width':1.8})}
 label(210,249,Number(model.angle.toFixed(2))+'° — '+(model.matches?'Matches the original outline':'Does not match the original outline'),{'font-weight':700,fill:model.matches?'#175e55':'#85551f','data-ag-rotation-result':'1'});
 label(210,271,'Matches: '+model.passed+' / '+model.order+' · First match: '+Number(model.smallest.toFixed(2))+'°',{'font-size':14,'data-ag-rotation-progress':String(model.passed)});
 return svg;
}
function measurementText(m){
 const f=n=>Math.abs(n-Number(n.toFixed(2)))>1e-9?'≈ '+Number(n.toFixed(2)):String(Number(n.toFixed(2)));
 if(m.kind==='scale')return {title:'Scale drawings',formula:'Actual length = drawing length × scale factor',prompt:'A plan uses a scale of 1 : '+m.ratio+'. How large is the real rectangle?',result:'Actual: '+f(m.actualWidth)+' m × '+f(m.actualHeight)+' m · Area = '+f(m.actualArea)+' m²',note:'Area scales by '+m.ratio+'² before converting cm² to m². A drawing is not necessarily printed at its labelled scale.'};
 if(m.kind==='units')return {title:'Square units',formula:'Area conversion factor = (length conversion factor)²',prompt:'How many '+m.smallUnit+'² fit inside 1 '+m.unit+'²?',result:'1 '+m.unit+'² = '+m.areaFactor+' '+m.smallUnit+'²',note:'Both dimensions change units. Multiply the length conversion factor by itself.'};
 return {title:'Compound areas',formula:m.method==='split'?'Area = area 1 + area 2':'Area = outer rectangle − missing rectangle',prompt:'Find the area and perimeter of this L-shape.',result:m.method==='split'?m.parts.join(' + ')+' = '+m.area+' cm² · Perimeter = '+m.perimeter+' cm':m.planArea+' − '+m.missingArea+' = '+m.area+' cm² · Perimeter = '+m.perimeter+' cm',note:'Perimeter follows only the outside boundary. The two notch edges replace equal lengths on the outer rectangle.'};
}
function measurementGraphic(m){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=560,H=340,add=(tag,attrs,value)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(value!=null)n.textContent=value;svg.append(n);return n};
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':16,'text-anchor':'middle',fill:'#263e43','paint-order':'stroke',stroke:'#fff','stroke-width':3,...attrs},value),line=(a,b,attrs={})=>add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#277b70','stroke-width':2,...attrs}),rect=(x,y,w,h,attrs={})=>add('rect',{x,y,width:w,height:h,fill:'#d9eee6',stroke:'#277b70','stroke-width':2,...attrs});
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',measurementText(m).title);svg.dataset.agMeasurementGraphic=m.kind;add('rect',{width:W,height:H,fill:'#fff'});
 if(m.kind==='units'){
   const x=175,y=42,size=210,cell=size/10,small=m.unit==='m'?10:1;
   rect(x,y,size,size,{'data-ag-measurement-unit-square':'1'});rect(x,y,cell,cell,{fill:'#f3d9a8',stroke:'none','data-ag-measurement-unit-cell':'1'});
   for(let i=1;i<10;i++){line([x+i*cell,y],[x+i*cell,y+size],{stroke:'#92b8b0','stroke-width':1});line([x,y+i*cell],[x+size,y+i*cell],{stroke:'#92b8b0','stroke-width':1})}
   const dims=teachingDimensions(add,{bounds:[5,5,W-5,290],exteriorPolygons:[[[x,y],[x+size,y],[x+size,y+size],[x,y+size]]],lines:[[[x,y],[x+size,y]],[[x,y],[x,y+size]],[[x+size,y],[x+size,y+size]],[[x,y+size],[x+size,y+size]]],size:15});
   dims([x,y],[x+size,y],'1 '+m.unit+' = '+m.linearFactor+' '+m.smallUnit,{outside:[280,20]});dims([x,y],[x,y+size],'1 '+m.unit+' = '+m.linearFactor+' '+m.smallUnit,{outside:[145,147]});
   line([x+cell,y+cell/2],[420,70],{stroke:'#b56d2c','stroke-dasharray':'4 3'});label(468,65,small+' '+m.smallUnit+' × '+small+' '+m.smallUnit,{'font-size':13});label(468,84,(small*small)+' '+m.smallUnit+'²',{'font-size':13});
   label(280,296,'10 × 10 equal squares',{'font-weight':700});if(m.reveal)label(280,320,'100 × '+small*small+' = '+m.areaFactor+' '+m.smallUnit+'²',{'data-ag-measurement-answer':'1'});
 }else{
   const scale=Math.min(330/m.width,190/m.height),x=280-m.width*scale/2,y=150-m.height*scale/2,map=p=>[x+p[0]*scale,y+p[1]*scale],v=(m.kind==='scale'?[[0,0],[m.width,0],[m.width,m.height],[0,m.height]]:m.points).map(map),edges=v.map((p,i)=>[p,v[(i+1)%v.length]]);
   if(m.kind==='scale'){rect(x,y,m.width*scale,m.height*scale,{'data-ag-measurement-plan':'1'});label(280,150,'Scale 1 : '+m.ratio,{'font-size':21,'font-weight':700});}
   else{
     const p=map([m.width-m.notchWidth,m.height-m.notchHeight]);
     if(m.reveal&&m.method==='subtract'){rect(x,y,m.width*scale,m.height*scale,{fill:'none',stroke:'#94a3b8','stroke-dasharray':'6 4'});rect(p[0],p[1],m.notchWidth*scale,m.notchHeight*scale,{fill:'#fff4db',stroke:'#b56d2c','stroke-dasharray':'5 3','data-ag-measurement-cutout':'1'});}
     if(m.reveal&&m.method==='split'){rect(x,y,m.width*scale,(m.height-m.notchHeight)*scale,{fill:'#d9eee6',stroke:'none','data-ag-measurement-part':'1'});rect(x,p[1],(m.width-m.notchWidth)*scale,m.notchHeight*scale,{fill:'#f3d9a8',stroke:'none','data-ag-measurement-part':'2'});}
     add('polygon',{points:v.map(p=>p.join(',')).join(' '),fill:m.reveal&&m.method==='split'?'none':'#d9eee6',stroke:'#277b70','stroke-width':2.5,'data-ag-measurement-compound':'1'});
     if(m.reveal&&m.method==='split'){line([x,p[1]],p,{stroke:'#b56d2c','stroke-dasharray':'5 4','data-ag-measurement-split':'1'});label(x+m.width*scale/2,y+(m.height-m.notchHeight)*scale/2,'1',{'font-weight':700});label(x+(m.width-m.notchWidth)*scale/2,p[1]+m.notchHeight*scale/2,'2',{'font-weight':700})}
   }
   const dims=teachingDimensions(add,{bounds:[8,8,W-8,282],lines:edges,size:14,exteriorPolygons:[v]});
   const lengths=m.kind==='scale'?[m.width,m.height,m.width,m.height]:[m.width,m.height-m.notchHeight,m.notchWidth,m.notchHeight,m.width-m.notchWidth,m.height];
   for(let i=0;i<edges.length;i++){if(m.kind==='scale'&&i>1)continue;const [a,b]=edges[i],u=labSub(b,a),n=Math.hypot(...u),mid=labAt(a,u,.5),outside=labAt(mid,[u[1]/n,-u[0]/n],22);dims(a,b,lengths[i]+' cm',{outside,attrs:{'data-ag-measurement-edge':i}});}
   label(280,296,m.kind==='scale'?'Drawing dimensions in centimetres':'All boundary lengths in centimetres',{'font-weight':700});if(m.reveal)label(280,320,m.kind==='scale'?'Real area '+(Math.abs(m.actualArea-Number(m.actualArea.toFixed(2)))>1e-9?'≈ ':'= ')+Number(m.actualArea.toFixed(2))+' m²':'Area = '+m.area+' cm²',{'data-ag-measurement-answer':'1'});
 }
 return svg;
}
function mountMeasurementReference(container,demo){
 const section=document.createElement('section');section.className='gd-ag-area-proof';section.dataset.agMeasurementReference='1';
 section.innerHTML='<h4 data-ag-measurement-title></h4><strong class="gd-ag-teaching-formula" data-ag-measurement-formula></strong><div data-ag-measurement-picture></div><div class="gd-row" data-ag-measurement-modes>'+[['scale','Scale drawings'],['units','Square units'],['compound','Compound areas']].map(([key,name])=>'<button type="button" class="gd-btn" data-ag-measurement-kind="'+key+'">'+name+'</button>').join('')+'</div><p data-ag-measurement-prompt></p><div data-ag-measurement-controls></div><div class="gd-row"><button type="button" class="gd-btn" data-ag-measurement-reveal>Reveal</button><button type="button" class="gd-btn" data-ag-measurement-reset>Reset</button></div><p data-ag-measurement-result></p><p data-ag-measurement-note></p>';
 const q=k=>section.querySelector(k);let settings={...demo.measurementSettings};
 const show=()=>{const m=measurementEnrichment(settings),t=measurementText(m);settings={kind:m.kind,width:m.width,height:m.height,ratio:m.ratio,notchWidth:m.notchWidth,notchHeight:m.notchHeight,method:m.method,unit:m.unit,reveal:m.reveal};demo.measurementSettings={...settings};q('[data-ag-measurement-picture]').replaceChildren(measurementGraphic(m));for(const key of ['title','formula','prompt','result','note'])q('[data-ag-measurement-'+key+']').textContent=key==='result'||key==='note'?(m.reveal?t[key]:''):t[key];q('[data-ag-measurement-reveal]').textContent=m.reveal?'Hide answer':'Reveal answer';q('[data-ag-measurement-reveal]').setAttribute('aria-pressed',String(m.reveal));for(const b of section.querySelectorAll('[data-ag-measurement-kind]')){const active=b.dataset.agMeasurementKind===m.kind;b.classList.toggle('gd-btn--primary',active);b.setAttribute('aria-pressed',String(active))}return m};
 const controls=()=>{const m=show(),host=q('[data-ag-measurement-controls]');host.replaceChildren();const field=(key,name,values)=>{const l=document.createElement('label'),select=document.createElement('select');select.className='gd-select';select.dataset.agMeasurementField=key;for(const [v,caption] of values){const o=document.createElement('option');o.value=v;o.textContent=caption;select.append(o)}select.value=m[key];select.onchange=()=>{settings[key]=select.value;settings.reveal=false;controls()};l.append(document.createTextNode(name),select);host.append(l)};
   const range=(key,name,min,max)=>field(key,name,Array.from({length:max-min+1},(_,i)=>[min+i,min+i+' cm']));
   if(m.kind==='scale'){range('width','Plan width',3,12);range('height','Plan height',3,8);field('ratio','Scale',[10,20,25,50,75,100].map(n=>[n,'1 : '+n]));}
   if(m.kind==='units')field('unit','Convert',[['cm','cm² to mm²'],['m','m² to cm²']]);
   if(m.kind==='compound'){range('width','Outer width',3,12);range('height','Outer height',3,8);range('notchWidth','Notch width',1,m.width-1);range('notchHeight','Notch height',1,m.height-1);field('method','Method',[['split','Split & add'],['subtract','Subtract cutout']]);}
 };
 for(const b of section.querySelectorAll('[data-ag-measurement-kind]'))b.onclick=()=>{settings.kind=b.dataset.agMeasurementKind;settings.reveal=false;controls()};q('[data-ag-measurement-reveal]').onclick=()=>{settings.reveal=!settings.reveal;show()};q('[data-ag-measurement-reset]').onclick=()=>{settings={kind:settings.kind};controls()};container.append(section);controls();
}
function transformationText(t){
 const fmt=n=>Number(n.toFixed(2)),direction=(n,positive,negative)=>n===0?'0 cm':fmt(Math.abs(n))+' cm '+(n>0?positive:negative);
 const action=t.kind==='translation'?direction(t.dx,'right','left')+' · '+direction(t.dy,'up','down'):t.kind==='rotation'?(t.angle===0?'No turn':fmt(Math.abs(t.angle))+'° '+(t.angle>0?'anticlockwise':'clockwise')+' about O'):t.kind==='reflection'?'Mirror line at '+fmt(t.angle)+'° to the horizontal':'Scale factor k = '+fmt(t.factor)+' about O';
 return {action,formula:t.kind==='enlargement'?'Lengths × k · Perimeter × k · Area × k²':'Lengths, angles and area stay the same',result:'AB: '+fmt(t.before.length)+' → '+fmt(t.after.length)+' cm · P: '+fmt(t.before.perimeter)+' → '+fmt(t.after.perimeter)+' cm · A: '+fmt(t.before.area)+' → '+fmt(t.after.area)+' cm²',note:t.congruent?'Congruent: same shape and size.':'Similar: same angles, corresponding lengths in the ratio '+fmt(t.scale)+':1.'};
}
function transformationGraphic(t,frame=null,interactive=false){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=560,H=340,all=[...t.original,...t.image,...(t.kind==='translation'?[]:[t.pivot])],xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 frame=frame||{cx:(Math.min(...xs)+Math.max(...xs))/2,cy:(Math.min(...ys)+Math.max(...ys))/2,s:Math.min(436/Math.max(1,Math.max(...xs)-Math.min(...xs)),230/Math.max(1,Math.max(...ys)-Math.min(...ys)))};
 const {cx,cy,s}=frame,map=p=>[280+(p[0]-cx)*s,153+(p[1]-cy)*s];
 const add=(tag,attrs,value)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(value!=null)e.textContent=value;svg.append(e);return e},line=(a,b,attrs)=>{a=map(a);b=map(b);add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs})},poly=(pts,attrs)=>add('polygon',{points:pts.map(p=>map(p).join(',')).join(' '),...attrs}),label=(p,v,fill,extra={})=>add('text',{x:p[0],y:p[1],'font-size':15,'font-family':'Arial,sans-serif','text-anchor':'middle',fill,'paint-order':'stroke',stroke:'#fff','stroke-width':3,...extra},v);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.dataset.agTransformationGraphic=t.kind;svg.setAttribute('role','img');svg.setAttribute('aria-label','Original and transformed polygon with corresponding vertices');svg._agTransformFrame=frame;
 add('rect',{width:W,height:H,fill:'#fff'});
 if(t.kind==='reflection'){const p=map(t.pivot),u=t.u,limits=[(18-p[0])/u[0],(W-18-p[0])/u[0],(12-p[1])/u[1],(H-45-p[1])/u[1]].filter(Number.isFinite).filter(k=>{const x=p[0]+k*u[0],y=p[1]+k*u[1];return x>=17.999&&x<=W-17.999&&y>=11.999&&y<=H-44.999});if(limits.length>=2){const lo=Math.min(...limits),hi=Math.max(...limits);add('line',{x1:p[0]+u[0]*lo,y1:p[1]+u[1]*lo,x2:p[0]+u[0]*hi,y2:p[1]+u[1]*hi,stroke:'#427caa','stroke-width':2,'stroke-dasharray':'6 4','data-ag-transform-mirror':'1'})}}
 for(let i=0;i<t.original.length;i++)line(t.original[i],t.image[i],{stroke:'#9aa9a6','stroke-dasharray':'4 4','data-ag-transform-correspondence':i});
 if(t.kind==='enlargement')for(let i=0;i<t.original.length;i++)line(t.pivot,t.scale>=1?t.image[i]:t.original[i],{stroke:'#8ba9bd','stroke-dasharray':'3 4','data-ag-transform-ray':i});
 poly(t.original,{fill:'#d9eee6','fill-opacity':.72,stroke:'#277b70','stroke-width':2,'data-ag-transform-original':'1'});
 poly(t.image,{fill:'#f3d9a8','fill-opacity':.45,stroke:'#b56d2c','stroke-width':2.5,'data-ag-transform-image':'1',...(interactive&&t.kind==='translation'?{'data-ag-transform-drag':'translation',cursor:'grab'}:{})});
 if(t.kind==='rotation'){
   const a=map(t.original[0]),b=map(t.image[0]),o=map(t.pivot),r=Math.hypot(a[0]-o[0],a[1]-o[1]),rr=Math.min(34,r*.55);
   line(t.pivot,t.original[0],{stroke:'#427caa','stroke-dasharray':'4 3'});line(t.pivot,t.image[0],{stroke:'#427caa','stroke-dasharray':'4 3'});
   if(rr>2&&Math.abs(t.angle)>0){const v=labSub(a,o),w=labSub(b,o),p=labAt(o,v,rr/r),q=labAt(o,w,rr/r);add('path',{d:'M '+p.join(' ')+' A '+rr+' '+rr+' 0 0 '+(t.angle>0?0:1)+' '+q.join(' '),fill:'none',stroke:'#427caa','stroke-width':2.5,'data-ag-transform-turn':'1'});}
 }
 if(t.kind!=='translation'){const p=map(t.pivot);add('circle',{cx:p[0],cy:p[1],r:5,fill:'#427caa'});if(t.kind!=='reflection')label([p[0]+12,p[1]-12],'O','#427caa');}
 const identical=t.original.every((p,i)=>labDist(p,t.image[i])<1e-8),occupied=[];
 for(const [pts,prime,color,len] of [[t.original,'','#277b70',t.before.length],[t.image,'′','#b56d2c',t.after.length]]){
   if(identical&&prime)continue;
   const c=map(pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]));
   pts.forEach((p,i)=>{if(pts.length>6&&i>2)return;const q=map(p),v=labSub(q,c),n=Math.hypot(...v)||1,unit=[v[0]/n,v[1]/n],name=pointName(i)+prime;let at=labAt(q,unit,18);if(identical) {label(at,name+' / '+pointName(i)+'′',color,{'font-size':12,'pointer-events':'none'});occupied.push(at);return}for(const distance of [18,31,44]){const candidate=labAt(q,unit,distance);if(occupied.every(p=>Math.hypot(p[0]-candidate[0],p[1]-candidate[1])>=23)){at=candidate;break}}label(at,name,color,{'pointer-events':'none'});occupied.push(at)});
   const a=map(pts[0]),b=map(pts[1]),mid=labAt(a,labSub(b,a),.5),v=labSub(b,a),n=Math.hypot(...v)||1,normal=[-v[1]/n,v[0]/n],sign=labDot(labSub(mid,c),normal)>=0?1:-1,p=labAt(mid,normal,13*sign);let deg=Math.atan2(v[1],v[0])/D;if(deg>90)deg-=180;if(deg<-90)deg+=180;
   if(n>45&&(!prime||labDist(pts[0],t.original[0])+labDist(pts[1],t.original[1])>1e-8))label(p,Number(len.toFixed(2))+' cm',color,{transform:'rotate('+deg+' '+p.join(' ')+')','font-size':12,'data-ag-transform-dimension':prime?'image':'original','pointer-events':'none'});
 }
 if(interactive&&t.kind!=='translation'){const p=map(t.pivot);add('circle',{cx:p[0],cy:p[1],r:14,fill:'transparent',stroke:'#427caa','stroke-dasharray':'2 3','data-ag-transform-drag':'pivot',cursor:'grab'})}
 const unitWidth=LAB_UNIT*s;if(unitWidth>=12&&unitWidth<=115){add('line',{x1:280-unitWidth/2,y1:307,x2:280+unitWidth/2,y2:307,stroke:'#63747b','stroke-width':1.5,'data-ag-transform-scale':'1'});label([280,323],'1 cm','#63747b',{'font-size':11})}label([115,323],'Original','#277b70');label([445,323],identical?'Image coincides':'Image','#b56d2c');return svg;
}
function mountTransformationReference(container,m,demo){
 const section=document.createElement('section');section.className='gd-ag-area-proof';section.dataset.agTransformationReference='1';
 section.innerHTML='<h4>Transformations</h4><strong class="gd-ag-teaching-formula" data-ag-transform-formula></strong><div data-ag-transformation-picture></div><div class="gd-row" data-ag-transform-modes>'+['translation','rotation','reflection','enlargement'].map(k=>'<button type="button" class="gd-btn" data-ag-transform-kind="'+k+'">'+k[0].toUpperCase()+k.slice(1)+'</button>').join('')+'</div><p data-ag-transform-action></p><div data-ag-transform-controls></div><p data-ag-transform-result></p><p data-ag-transform-note></p><button type="button" class="gd-btn" data-ag-transform-reset>Reset</button>';
 const q=k=>section.querySelector(k),picture=q('[data-ag-transformation-picture]');let settings={...demo.transformationSettings},drag=null;
 const specs={translation:[['dx','Horizontal (cm)',-5,5,.25],['dy','Vertical (cm)',-5,5,.25]],rotation:[['angle','Turn (°)',-180,180,1],['px','Centre left/right',-1,1,.05],['py','Centre down/up',-1,1,.05]],reflection:[['angle','Mirror direction (°)',0,180,1],['px','Mirror left/right',-1,1,.05],['py','Mirror down/up',-1,1,.05]],enlargement:[['factor','Scale factor',.25,2,.05],['px','Centre left/right',-1,1,.05],['py','Centre down/up',-1,1,.05]]};
 const fmt=n=>Number(n.toFixed(2)),show=()=>{const t=transformationInvestigation(m,settings),copy=transformationText(t);settings={kind:t.kind,dx:t.dx,dy:t.dy,angle:t.angle,factor:t.factor,px:t.px,py:t.py};demo.transformationSettings={...settings};picture.replaceChildren(transformationGraphic(t,drag?.frame,true));for(const key of ['formula','action','result','note'])q('[data-ag-transform-'+key+']').textContent=copy[key];for(const b of section.querySelectorAll('[data-ag-transform-kind]')){const active=b.dataset.agTransformKind===t.kind;b.classList.toggle('gd-btn--primary',active);b.setAttribute('aria-pressed',String(active))}for(const input of section.querySelectorAll('[data-ag-transform-field]')){input.value=settings[input.dataset.agTransformField];input.previousElementSibling.textContent=fmt(settings[input.dataset.agTransformField])}};
 const controls=()=>{show();const host=q('[data-ag-transform-controls]');host.replaceChildren();for(const [key,name,min,max,step] of specs[settings.kind]){const label=document.createElement('label'),value=document.createElement('output'),input=document.createElement('input');input.type='range';input.min=min;input.max=max;input.step=step;input.value=settings[key];input.dataset.agTransformField=key;value.textContent=fmt(Number(input.value));label.append(document.createTextNode(name+' '),value,input);input.oninput=()=>{settings[key]=Number(input.value);show()};host.append(label)}};
 const local=(svg,e,matrix)=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(matrix)};
 picture.onpointerdown=e=>{const handle=e.target.closest('[data-ag-transform-drag]'),svg=picture.querySelector('svg');if(!handle||!svg||e.button!==0||drag)return;const matrix=svg.getScreenCTM()?.inverse();if(!matrix)return;drag={id:e.pointerId,kind:handle.dataset.agTransformDrag,matrix,frame:svg._agTransformFrame,start:local(svg,e,matrix),settings:{...settings},extent:transformationInvestigation(m,settings).extent};try{picture.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()};
 picture.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const p=local(picture.querySelector('svg'),e,drag.matrix),dx=(p.x-drag.start.x)/drag.frame.s,dy=(drag.start.y-p.y)/drag.frame.s,round=(n,step)=>Math.round(n/step)*step;if(drag.kind==='translation'){settings.dx=round(drag.settings.dx+dx/LAB_UNIT,.25);settings.dy=round(drag.settings.dy+dy/LAB_UNIT,.25)}else if(drag.extent>0){settings.px=round(drag.settings.px+dx/drag.extent,.05);settings.py=round(drag.settings.py+dy/drag.extent,.05)}show()};
 const end=e=>{if(drag?.id!==e.pointerId)return;if(e.type!=='pointerup')settings={...drag.settings};drag=null;if(picture.hasPointerCapture(e.pointerId))picture.releasePointerCapture(e.pointerId);show()};picture.onpointerup=end;picture.onpointercancel=end;picture.onlostpointercapture=end;
 for(const b of section.querySelectorAll('[data-ag-transform-kind]'))b.onclick=()=>{if(settings.kind!==b.dataset.agTransformKind){settings.kind=b.dataset.agTransformKind;controls()}};q('[data-ag-transform-reset]').onclick=()=>{settings={kind:settings.kind};controls()};container.append(section);controls();
}
function mountRotationReference(container,m,demo){
 let angle=Math.max(0,Math.min(360,Number(demo.symmetryRotation)||0)),token=0,playing=false,paused=false;
 const section=document.createElement('section');section.className='gd-ag-rotation-reference';section.dataset.agRotationReference='1';
 section.innerHTML='<h4>Rotational symmetry</h4><strong class="gd-ag-teaching-formula" data-ag-rotation-order></strong><p>Turn the orange shape to fit the green outline. Count each match after leaving the start; the full turn counts once.</p><div data-ag-rotation-picture></div><div class="gd-row"><button type="button" class="gd-btn" data-ag-rotation-reset>Reset</button><button type="button" class="gd-btn gd-btn--primary" data-ag-rotation-next-match>Turn until it fits</button><button type="button" class="gd-btn" data-ag-rotation-full-turn aria-pressed="false">Play full turn</button></div><details><summary>Set an exact angle</summary><label>Turn (degrees) <output data-ag-rotation-angle></output><input type="range" min="0" max="360" step="any" data-ag-rotation-slider aria-label="Rotation in degrees"></label><button type="button" class="gd-btn" data-ag-rotation-quarter>+ 90°</button></details>';
 const input=section.querySelector('[data-ag-rotation-slider]'),full=section.querySelector('[data-ag-rotation-full-turn]'),stop=(resume=false)=>{token++;playing=false;paused=resume;full.textContent=resume?'Continue turn':'Play full turn';full.setAttribute('aria-pressed','false')},step=360/m.symmetry.rotation;section.querySelector('[data-ag-rotation-order]').textContent='Order '+m.symmetry.rotation+' · 360° ÷ '+m.symmetry.rotation+' = '+Number(step.toFixed(2))+'°';const show=()=>{demo.symmetryRotation=angle;input.value=angle;section.querySelector('[data-ag-rotation-angle]').textContent=Number(angle.toFixed(2))+'°';section.querySelector('[data-ag-rotation-picture]').replaceChildren(rotationReferenceGraphic(m,angle,true))};
 const picture=section.querySelector('[data-ag-rotation-picture]');let drag=null;
 const pointerAngle=p=>Math.atan2(120-p.y,p.x-210)/D;
 picture.addEventListener('pointerdown',e=>{const svg=picture.querySelector('svg'),matrix=svg?.getScreenCTM();if(!e.target.closest('[data-ag-rotation-moving-vertex]')||!matrix||e.button!==0)return;const inverse=matrix.inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(inverse);stop();drag={id:e.pointerId,inverse,last:pointerAngle(p),raw:angle};e.preventDefault();try{picture.setPointerCapture(e.pointerId)}catch(_){}});
 picture.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;e.preventDefault();const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.inverse),a=pointerAngle(p),delta=mod(a-drag.last+180)-180;drag.last=a;drag.raw=mod(drag.raw+delta);angle=drag.raw;const step=360/m.symmetry.rotation,nearest=Math.round(angle/step)*step;if(Math.abs(angle-nearest)<1)angle=nearest;show()});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])picture.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null});
 input.oninput=()=>{stop();angle=Number(input.value);show()};
 section.querySelector('[data-ag-rotation-reset]').onclick=()=>{stop();angle=0;show()};
 section.querySelector('[data-ag-rotation-quarter]').onclick=()=>{stop();angle=angle===360?90:Math.min(360,angle+90);show()};
 section.querySelector('[data-ag-rotation-next-match]').onclick=()=>{stop();const step=360/m.symmetry.rotation;angle=angle>=360-1e-8?step:Math.min(360,(Math.floor((angle+1e-8)/step)+1)*step);show()};
 full.onclick=()=>{if(playing){stop(true);return}const id=++token;playing=true;if(!paused||angle>=360-1e-8)angle=0;paused=false;full.textContent='Pause turn';full.setAttribute('aria-pressed','true');show();if(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){angle=360;show();stop();return}let match=Math.min(m.symmetry.rotation,Math.floor((angle+1e-8)/step)+1);
 const active=()=>{if(id!==token)return false;if(!section.isConnected||section.hidden){stop();return false}return true};
 const next=()=>{if(!active())return;const from=angle,to=Math.min(360,match*step),start=performance.now();const animate=()=>{if(!active())return;const t=Math.min(1,(performance.now()-start)/650);angle=t===1?to:from+(to-from)*t;show();if(t<1)root.setTimeout(animate,32);else if(match<m.symmetry.rotation){match++;root.setTimeout(next,550)}else{stop();full.textContent='Replay full turn'}};animate()};next()};
 container.appendChild(section);show();
}
function reflectionReferenceGraphic(m,degrees,offset,fold=null,allAxes=false){
 const v=reflectionInvestigation(m,degrees,offset),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=420,H=310,s=78/v.radius,map=p=>[210+(p[0]-v.centre[0])*s,137+(p[1]-v.centre[1])*s];
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,x] of Object.entries(attrs))el.setAttribute(k,x);if(value!=null)el.textContent=value;svg.append(el);return el};
 const poly=(pts,attrs)=>add('polygon',{points:pts.map(p=>map(p).join(',')).join(' '),...attrs});
 const line=(p,q,attrs)=>{const a=map(p),b=map(q);return add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs})};
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':14,'text-anchor':'middle',fill:'#264a49',...attrs},value);
 const dot=(p,fill)=>{const q=map(p);add('circle',{cx:q[0],cy:q[1],r:4,fill,stroke:'#fff','stroke-width':1})};
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.dataset.agReflectionGraphic='1';svg.dataset.agReflectionMatch=String(v.matches);
 svg.setAttribute('aria-label','Reflection across a line at '+Number(v.angle.toFixed(2))+' degrees. '+(v.matches?'Matches original shape.':'Does not match original shape.'));
 add('rect',{width:W,height:H,fill:'#fff'});
 poly(m.points,{fill:'#d9eee6',stroke:'#277b70','stroke-width':2.2,'data-ag-reflection-original':'1'});
 if(allAxes){svg.dataset.agReflectionOverview='1';svg.setAttribute('aria-label',v.axes.length+' lines of reflection symmetry');for(const a of v.axes){const u=[Math.cos(a*D),-Math.sin(a*D)];line(labAt(v.centre,u,-v.radius*1.4),labAt(v.centre,u,v.radius*1.4),{stroke:'#476e9f','stroke-width':2,'stroke-dasharray':'7 4','data-ag-reflection-overview-axis':String(a)})}label(210,278,v.axes.length===0?'No line divides this shape into matching halves':v.axes.length+' line'+(v.axes.length===1?'':'s')+' of symmetry',{'font-weight':700,'data-ag-reflection-overview-count':String(v.axes.length)});label(210,300,v.axes.length?'Every blue line makes matching halves':'Try folding along different lines');return svg}
 if(fold===null)poly(v.reflected,{fill:'#f3d9a8','fill-opacity':.35,stroke:'#b56d2c','stroke-width':2.2,'stroke-dasharray':'6 4','data-ag-reflection-image':'1'});
 else {
   // Local coordinates along and perpendicular to the proposed fold line.
   // Clip one half of the original before projecting its hinge rotation.
   const o=map(v.origin),u=v.u,n=v.normal,local=m.points.map(p=>{const delta=labSub(p,v.origin);return [labDot(delta,u)*s,labDot(delta,n)*s]}),id='ag-fold-'+Math.random().toString(36).slice(2),g=add('g',{transform:'matrix('+[u[0],u[1],n[0],n[1],o[0],o[1]].join(' ')+')','data-ag-fold-layer':'1'}),defs=document.createElementNS(ns,'defs'),clip=document.createElementNS(ns,'clipPath'),rect=document.createElementNS(ns,'rect');
   clip.id=id;rect.setAttribute('x','-500');rect.setAttribute('y','0');rect.setAttribute('width','1000');rect.setAttribute('height','500');clip.append(rect);defs.append(clip);svg.prepend(defs);
   const hinge=document.createElementNS(ns,'g'),piece=document.createElementNS(ns,'polygon');hinge.setAttribute('transform','scale(1 '+Math.cos(Math.PI*fold)+')');hinge.setAttribute('data-ag-fold-progress',String(fold));piece.setAttribute('points',local.map(p=>p.join(',')).join(' '));piece.setAttribute('clip-path','url(#'+id+')');piece.setAttribute('fill','#f3d9a8');piece.setAttribute('fill-opacity','.8');piece.setAttribute('stroke','#b56d2c');piece.setAttribute('stroke-width','2');hinge.append(piece);g.append(hinge);
 }
 const ends=[labAt(v.origin,v.u,-v.radius*1.55),labAt(v.origin,v.u,v.radius*1.55)];
 line(...ends,{stroke:'#476e9f','stroke-width':2.5,'stroke-dasharray':'8 4','data-ag-reflection-mirror':'1'});
 const i=m.points.reduce((best,p,k)=>labDist(p,v.feet[k])>labDist(m.points[best],v.feet[best])?k:best,0);
 const p=m.points[i],q=v.reflected[i],f=v.feet[i];if(fold===null){line(p,q,{stroke:'#476e9f','stroke-width':1.5,'stroke-dasharray':'3 3','data-ag-reflection-perpendicular':'1'});
 if(labDist(p,f)>v.radius*.02){const n=labSub(p,f).map(x=>x/labDist(p,f)),k=v.radius*.075,corner=[labAt(f,v.u,k),labAt(labAt(f,v.u,k),n,k),labAt(f,n,k)];add('polyline',{points:corner.map(x=>map(x).join(',')).join(' '),fill:'none',stroke:'#476e9f','stroke-width':1.4,'data-ag-reflection-right-angle':'1'})}
 if(labDist(p,f)>v.radius*.12){for(const end of [p,q]){const mid=labAt(f,labSub(end,f),.5),gap=v.radius*.045;line(labAt(mid,v.u,-gap),labAt(mid,v.u,gap),{stroke:'#476e9f','stroke-width':2,'data-ag-reflection-equal-distance':'1'})}}
 dot(p,'#277b70');dot(q,'#b56d2c');dot(f,'#476e9f');}else{const h=map(ends[1]);add('circle',{cx:h[0],cy:h[1],r:10,fill:'#fff',stroke:'#476e9f','stroke-width':2,'data-ag-fold-handle':'1'});}
 label(210,278,fold!==null&&fold<1?'Will the two halves fit?':v.matches?'Both halves fit exactly':'The halves do not fit exactly',{'font-weight':700,fill:v.matches?'#175e55':'#85551f','data-ag-reflection-result':'1'});
 label(210,300,fold===null?'Matching points are equally far from the mirror':v.axes.length+' line'+(v.axes.length===1?'':'s')+' of symmetry');
 return svg;
}
function mountReflectionReference(container,m,demo){
 let angle=Math.max(0,Math.min(180,Number(demo.symmetryReflectionAngle)||0)),offset=Math.max(-25,Math.min(25,Number(demo.symmetryReflectionOffset)||0)),fold=0,token=0,drag=null,allAxes=demo.symmetryReflectionAll===true,folding=false;
 const section=document.createElement('section');section.className='gd-ag-reflection-reference';section.dataset.agReflectionReference='1';
 section.innerHTML='<h4>Reflection symmetry</h4><strong class="gd-ag-teaching-formula" data-ag-reflection-count></strong><p>Fold along the blue line. A line of symmetry makes the two halves fit exactly.</p><div data-ag-reflection-picture></div><div class="gd-row"><button type="button" class="gd-btn gd-btn--primary" data-ag-fold-play>Fold shape</button><button type="button" class="gd-btn" data-ag-mirror-next-axis>Next symmetry line</button><button type="button" class="gd-btn" data-ag-mirror-all aria-pressed="false">Show all lines</button><button type="button" class="gd-btn" data-ag-mirror-reset>Reset</button></div><details data-ag-reflection-advanced><summary>Explore an exact mirror line</summary><label>Mirror direction <output data-ag-mirror-angle-value></output><input type="range" min="0" max="180" step="any" data-ag-mirror-angle aria-label="Mirror line direction in degrees"></label><label>Mirror position <output data-ag-mirror-offset-value></output><input type="range" min="-25" max="25" step="1" data-ag-mirror-offset aria-label="Mirror line displacement"></label></details>';
 const q=s=>section.querySelector(s),direction=q('[data-ag-mirror-angle]'),position=q('[data-ag-mirror-offset]'),axes=reflectionInvestigation(m).axes,picture=q('[data-ag-reflection-picture]'),advanced=q('[data-ag-reflection-advanced]'),play=q('[data-ag-fold-play]');
 q('[data-ag-reflection-count]').textContent=axes.length+' line'+(axes.length===1?'':'s')+' of symmetry';const show=()=>{demo.symmetryReflectionAngle=angle;demo.symmetryReflectionOffset=offset;demo.symmetryReflectionAll=allAxes;direction.value=angle;position.value=offset;q('[data-ag-mirror-angle-value]').textContent=Number(angle.toFixed(2))+'°';q('[data-ag-mirror-offset-value]').textContent=offset===0?'Through centre':Math.abs(offset)+'% of radius '+(offset>0?'(+ side)':'(− side)');picture.replaceChildren(reflectionReferenceGraphic(m,angle,offset,advanced.open?null:fold,allAxes));const all=q('[data-ag-mirror-all]');all.textContent=allAxes?'Return to folding':'Show all lines';all.setAttribute('aria-pressed',String(allAxes));play.disabled=allAxes;play.textContent=folding?'Stop folding':fold===1?'Unfold shape':'Fold shape'};
 const resetFold=()=>{token++;fold=0;folding=false;allAxes=false};
 const move=e=>{if(!drag||drag.id!==e.pointerId)return;e.preventDefault();const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.inverse),a=mod(Math.atan2(137-p.y,p.x-210)/D+180)%180;angle=a;offset=0;const nearest=axes.find(v=>Math.min(Math.abs(v-a),180-Math.abs(v-a))<2);if(nearest!==undefined)angle=nearest;show()};
 picture.addEventListener('pointerdown',e=>{const matrix=picture.querySelector('svg')?.getScreenCTM();if(!e.target.closest('[data-ag-fold-handle]')||!matrix||e.button!==0)return;resetFold();drag={id:e.pointerId,inverse:matrix.inverse()};e.preventDefault();try{picture.setPointerCapture(e.pointerId)}catch(_){}});
 picture.addEventListener('pointermove',move);for(const event of ['pointerup','pointercancel','lostpointercapture'])picture.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null});
 play.onclick=()=>{if(allAxes)return;if(folding){resetFold();show();return}const id=++token,from=fold,to=fold===1?0:1,start=performance.now();folding=true;if(advanced.open)advanced.open=false;show();if(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){fold=to;folding=false;show();return}const frame=now=>{if(id!==token||!section.isConnected)return;const t=Math.min(1,(now-start)/850);fold=t>=1?to:from+(to-from)*t;if(t===1)folding=false;show();if(t<1)root.setTimeout(()=>frame(performance.now()),32)};root.setTimeout(()=>frame(performance.now()),32)};
 direction.oninput=()=>{resetFold();angle=Number(direction.value);show()};position.oninput=()=>{resetFold();offset=Number(position.value);show()};advanced.ontoggle=()=>{if(advanced.open&&allAxes)resetFold();show()};
 q('[data-ag-mirror-all]').onclick=()=>{const next=!allAxes;resetFold();allAxes=next;if(allAxes)advanced.open=false;show()};
 q('[data-ag-mirror-reset]').onclick=()=>{resetFold();angle=0;offset=0;show()};
 const next=q('[data-ag-mirror-next-axis]');next.disabled=!axes.length;if(!axes.length)next.textContent='No symmetry lines';
 next.onclick=()=>{if(!axes.length)return;resetFold();angle=offset!==0&&axes.some(v=>Math.abs(v-angle)<1e-8)?angle:axes.find(v=>v>angle+1e-8)??axes[0];offset=0;show()};
 container.appendChild(section);show();
}

function quadrilateralFamilyGraphic(f){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=600,H=356;
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const pos={Quadrilateral:[235,30],Trapezium:[120,91],Kite:[356,91],Parallelogram:[120,152],Rectangle:[78,224],Rhombus:[268,224],Square:[173,291]},width=146,height=35;
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':14,'text-anchor':'middle',fill:'#264a49',...attrs},value);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',f.kind+' belongs to '+f.members.join(', '));svg.dataset.agFamilyGraphic='1';
 add('rect',{width:W,height:H,fill:'#fff'});
 for(const e of f.links){const [x,y]=pos[e.child],[u,v]=pos[e.parent],start=[x,y-height/2],end=[u,v+height/2],dx=end[0]-start[0],dy=end[1]-start[1],len=Math.hypot(dx,dy),a=[dx/len,dy/len],n=[-a[1],a[0]],back=labAt(end,a,-8);const stroke=e.active?'#277b70':'#b5c5c3';add('line',{x1:start[0],y1:start[1],x2:end[0],y2:end[1],stroke,'stroke-width':e.active?2.5:1.4,'data-ag-family-link':e.child+'>'+e.parent});add('polyline',{points:[labAt(back,n,4),end,labAt(back,n,-4)].map(p=>p.join(',')).join(' '),fill:'none',stroke,'stroke-width':1.6})}
 for(const node of f.nodes){const [x,y]=pos[node.name];add('rect',{x:x-width/2,y:y-height/2,width,height,rx:7,fill:node.member?'#d9eee6':'#f6f8f7',stroke:node.member?'#277b70':'#c6d3d0','stroke-width':node.member?2:1,'data-ag-family-node':node.name,'data-ag-family-member':String(node.member)});label(x,y+5,node.name,{'font-weight':node.member?700:400})}
 const pts=f.points,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),s=Math.min(105/(hiX-loX),105/(hiY-loY)),map=p=>[508+(p[0]-(loX+hiX)/2)*s,191+(p[1]-(loY+hiY)/2)*s];
 add('polygon',{points:pts.map(p=>map(p).join(',')).join(' '),fill:'#d9eee6',stroke:'#277b70','stroke-width':2.3,'data-ag-family-example':'1'});label(508,267,f.kind,{'font-size':12,'font-weight':700});
 label(300,329,'Highlighted boxes are all families of this shape.',{'font-size':14,'font-weight':700});label(300,347,'Each arrow means “is a special case of”.',{'font-size':13});
 return svg;
}
// Classify by inspecting the actual shape, rather than reading a hierarchy first.
function classificationPicture(points){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=polygonProperties(points),W=420,H=260,xs=points.map(q=>q[0]),ys=points.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,s=Math.min(260/(Math.max(...xs)-Math.min(...xs)),150/(Math.max(...ys)-Math.min(...ys))),v=points.map(q=>[210+(q[0]-cx)*s,116+(q[1]-cy)*s]),n=v.length,colors=['#277b70','#b56d2c','#6c63a8','#476e9f'];
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,x] of Object.entries(attrs))el.setAttribute(k,x);if(value!=null)el.textContent=value;svg.append(el);return el},label=(q,t,attrs={})=>add('text',{x:q[0],y:q[1],fill:'#263e43','font-size':15,'text-anchor':'middle','font-family':'Arial,sans-serif','paint-order':'stroke',stroke:'#fff','stroke-width':3,...attrs},t),line=(a,b,attrs={})=>add('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs}),near=(a,b)=>Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b));
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.dataset.agClassificationPicture='1';svg.setAttribute('role','img');svg.setAttribute('aria-label','Shape with measured angles and equal sides marked');
 add('rect',{width:W,height:H,fill:'#fff'});add('polygon',{points:v.map(q=>q.join(',')).join(' '),fill:'#eef6f2',stroke:'#35565a','stroke-width':2});
 const groups=[];p.lengths.forEach((l,i)=>{let g=groups.find(g=>near(g.l,l));if(!g){g={l,ids:[]};groups.push(g)}g.ids.push(i)});
 groups.forEach((g,k)=>g.ids.forEach(i=>{const a=v[i],b=v[(i+1)%n],u=labSub(b,a),l=Math.hypot(...u),d=u.map(z=>z/l),perp=[-d[1],d[0]],mid=labAt(a,u,.5);line(a,b,{stroke:colors[k], 'stroke-width':3});if(g.ids.length>1)for(let j=0;j<=k;j++){const q=labAt(mid,d,(j-k/2)*6);line(labAt(q,perp,-6),labAt(q,perp,6),{stroke:colors[k],'stroke-width':2,'data-ag-classification-equal-side':k})}}));
 v.forEach((q,i)=>{const a=labSub(v[(i+n-1)%n],q),b=labSub(v[(i+1)%n],q),u=a.map(z=>z/Math.hypot(...a)),w=b.map(z=>z/Math.hypot(...b));if(near(p.angles[i],90)){const r=12,A=labAt(q,u,r),B=labAt(A,w,r),C=labAt(q,w,r);add('polyline',{points:[A,B,C].map(z=>z.join(',')).join(' '),stroke:'#35565a','stroke-width':1.5,fill:'none','data-ag-classification-right':'1'})}const d=labSub(q,[210,116]),l=Math.max(1,Math.hypot(...d));label(labAt(q,d,23/l),Number(p.angles[i].toFixed(2))+'°',{'data-ag-classification-angle':i})});
 // Parallel arrows are distinct from equal-length ticks and are placed
 // away from the midpoint. Only mathematically parallel pairs are marked.
 const quad=n===4?quadrilateralProperties(points):null;
 if(quad)quad.parallelPairs.forEach((pair,k)=>{for(const i of [pair,pair+2]){
   const a=v[i],b=v[(i+1)%n],u=labSub(b,a),length=Math.hypot(...u),d=u.map(z=>z/length),normal=[-d[1],d[0]];
   const dir=d[0]<-1e-8||Math.abs(d[0])<=1e-8&&d[1]<0?d.map(z=>-z):d;
   for(let j=0;j<=k;j++){const tip=labAt(labAt(a,u,.73),dir,(j-k/2)*8),back=labAt(tip,dir,-6);add('polyline',{points:[labAt(back,normal,4),tip,labAt(back,normal,-4)].map(q=>q.join(',')).join(' '),fill:'none',stroke:'#35565a','stroke-width':1.8,'data-ag-classification-parallel':pair,'data-ag-classification-edge':i})}
 }});
 if(n===3){const dims=teachingDimensions(add,{bounds:[4,4,W-4,228],size:12,lines:v.map((q,i)=>[q,v[(i+1)%n]]),exteriorPolygons:[v]});for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n],mid=labAt(a,labSub(b,a),.5);dims(a,b,Number((p.lengths[i]/LAB_UNIT).toFixed(2))+' cm',{outside:labAt(mid,labSub(mid,v[(i+2)%n]),1),offset:17,attrs:{'data-ag-classification-length':i}})}}
 label([210,246],quad?'Ticks: equal lengths · arrows: parallel sides':'Matching ticks show equal side lengths',{'font-weight':700});return svg;
}
function mountQuadrilateralFamily(container,m,demo){
 const section=document.createElement('section');section.className='gd-ag-family-reference';section.dataset.agFamilyReference='1';
 section.innerHTML='<h4>What makes this shape special?</h4><p>Look at the sides and corners. Choose another shape and compare its properties.</p><label>Example <select class="gd-select" data-ag-family-select><option value="current">Current shape</option>'+QUAD_FAMILY_EXAMPLES.map(name=>'<option value="'+esc(name)+'">'+esc(name)+'</option>').join('')+'</select></label><div data-ag-family-primary></div><p data-ag-family-key aria-live="polite"></p><p data-ag-family-also hidden></p><details data-ag-family-more><summary>See how the shape families are related</summary><div data-ag-family-picture></div><p data-ag-family-members></p><dl data-ag-family-definitions></dl><p class="gd-ag-family-convention">Convention: here a trapezium has at least one pair of parallel sides, and a kite has two pairs of adjacent equal sides (including a rhombus). Some textbooks use exclusive definitions instead.</p></details>';
 const detail=section.querySelector('[data-ag-family-more]');detail.open=demo.showFamilyDetail===true;detail.ontoggle=()=>{demo.showFamilyDetail=detail.open};const select=section.querySelector('[data-ag-family-select]');select.value=QUAD_FAMILY_EXAMPLES.includes(demo.familyExample)?demo.familyExample:'current';
 const show=()=>{demo.familyExample=select.value;const f=quadrilateralFamilyModel(select.value==='current'?m.points:quadReasoningPoints(select.value));section.querySelector('[data-ag-family-primary]').replaceChildren(classificationPicture(f.points));section.querySelector('[data-ag-family-key]').textContent=f.kind+': '+(f.nodes.find(n=>n.name===f.kind)?.definition||'Four sides.');const other=f.members.filter(name=>name!==f.kind&&name!=='Quadrilateral');section.querySelector('[data-ag-family-also]').textContent=other.length?'Also a '+other.join(', ')+'.':'';section.querySelector('[data-ag-family-also]').hidden=!other.length;section.querySelector('[data-ag-family-picture]').replaceChildren(quadrilateralFamilyGraphic(f));section.querySelector('[data-ag-family-members]').textContent=f.kind+' belongs to: '+f.members.join(', ')+'.';section.querySelector('[data-ag-family-definitions]').innerHTML=f.nodes.filter(n=>n.member).map(n=>'<dt>'+esc(n.name)+'</dt><dd>'+esc(n.definition)+'</dd>').join('')};
 select.onchange=show;container.appendChild(section);show();
}
function triangleFamilyGraphic(f){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=600,H=385;
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':14,'text-anchor':'middle',fill:'#264a49',...attrs},value);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',f.sides+' and '+f.kind+' triangle. Seven of nine side and angle combinations are possible.');svg.dataset.agTriangleFamilyGraphic='1';
 add('rect',{width:W,height:H,fill:'#fff'});
 const gridX=132,gridY=52,cw=146,ch=94;
 label(350,16,'Classify by angles',{'font-weight':700});
 TRIANGLE_FAMILY_ANGLES.forEach((name,i)=>label(gridX+cw*(i+.5),37,name,{'font-weight':700}));
 TRIANGLE_FAMILY_SIDES.forEach((name,i)=>label(66,gridY+ch*(i+.5),name,{'font-weight':700,'font-size':13}));
 for(const cell of f.cells){
   const row=TRIANGLE_FAMILY_SIDES.indexOf(cell.sides),col=TRIANGLE_FAMILY_ANGLES.indexOf(cell.kind),x=gridX+col*cw,y=gridY+row*ch;
   add('rect',{x:x+2,y:y+2,width:cw-4,height:ch-4,rx:7,fill:cell.selected?'#d9eee6':cell.possible?'#f6f9f7':'#f5f1ef',stroke:cell.selected?'#277b70':'#ccd8d4','stroke-width':cell.selected?2.5:1,'data-ag-triangle-family-cell':cell.sides+'|'+cell.kind,'data-ag-family-possible':String(cell.possible),'data-ag-family-selected':String(cell.selected)});
   if(!cell.possible){label(x+cw/2,y+41,'Impossible',{'font-weight':700,fill:'#85551f'});label(x+cw/2,y+62,'All angles are 60°',{'font-size':12});continue}
   const pts=cell.selected?f.points:triangleFamilyExample(cell.sides,cell.kind),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),s=Math.min(94/(hiX-loX),57/(hiY-loY)),map=p=>[x+cw/2+(p[0]-(loX+hiX)/2)*s,y+35+(p[1]-(loY+hiY)/2)*s];
   const v=pts.map(map);add('polygon',{points:v.map(p=>p.join(',')).join(' '),fill:cell.selected?'#d9eee6':'#fff',stroke:'#277b70','stroke-width':1.7});
   if(cell.selected)label(x+cw/2,y+82,'Current example',{'font-weight':700,'font-size':12});
   else label(x+cw/2,y+82,'Possible',{'font-size':12});
 }
 label(300,356,'One exact side classification + one angle classification',{'font-weight':700});
 label(300,376,'An equilateral triangle also belongs to the inclusive isosceles family.',{'font-size':12});
 return svg;
}
function mountTriangleFamily(container,m,demo){
 const section=document.createElement('section');section.className='gd-ag-triangle-family';section.dataset.agTriangleFamilyReference='1';
 const options=Object.keys(TRIANGLE_FAMILY_EXAMPLES);
 section.innerHTML='<h4>Describe a triangle in two ways</h4><p>Look at its sides first, then its angles. A triangle can have both descriptions.</p><label>Example <select class="gd-select" data-ag-triangle-family-select><option value="current">Current triangle</option>'+options.map(key=>'<option value="'+esc(key)+'">'+esc(key.replace('|',' · '))+'</option>').join('')+'</select></label><div data-ag-triangle-family-primary></div><p data-ag-triangle-family-result aria-live="polite"></p><p data-ag-triangle-family-measures></p><p data-ag-triangle-family-explanation></p><details data-ag-triangle-family-more><summary>Compare all possible triangles</summary><div data-ag-triangle-family-picture></div></details>';
 const detail=section.querySelector('[data-ag-triangle-family-more]');detail.open=demo.showFamilyDetail===true;detail.ontoggle=()=>{demo.showFamilyDetail=detail.open};const select=section.querySelector('[data-ag-triangle-family-select]');select.value=options.includes(demo.triangleFamilyExample)?demo.triangleFamilyExample:'current';
 const show=()=>{demo.triangleFamilyExample=select.value;const f=triangleFamilyModel(select.value==='current'?m.points:triangleFamilyExample(...select.value.split('|')));section.querySelector('[data-ag-triangle-family-primary]').replaceChildren(classificationPicture(f.points));section.querySelector('[data-ag-triangle-family-picture]').replaceChildren(triangleFamilyGraphic(f));section.querySelector('[data-ag-triangle-family-result]').textContent='By sides: '+f.sides+' · By angles: '+f.kind+'.';section.querySelector('[data-ag-triangle-family-measures]').textContent='Angles: '+f.angles.map(v=>Number(v.toFixed(2))+'°').join(' + ')+' = 180°. Side lengths (model cm): '+f.lengths.map(v=>Number((v/LAB_UNIT).toFixed(2))).join(', ')+'.';section.querySelector('[data-ag-triangle-family-explanation]').textContent=f.explanation};
 select.onchange=show;container.appendChild(section);show();
}
function polygonFormulaGraphic(proof,index,count=proof.triangles.length){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=500,H=300,pts=proof.points,n=proof.n,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys),scale=Math.min(335/(hiX-loX),172/(hiY-loY)),map=p=>[250+(p[0]-(loX+hiX)/2)*scale,119+(p[1]-(loY+hiY)/2)*scale],v=pts.map(map);
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,x] of Object.entries(attrs))el.setAttribute(k,x);if(value!=null)el.textContent=value;svg.append(el);return el};
 const poly=(points,attrs)=>add('polygon',{points:points.map(p=>p.join(',')).join(' '),...attrs});
 const line=(a,b,attrs)=>add('line',{x1:v[a][0],y1:v[a][1],x2:v[b][0],y2:v[b][1],...attrs});
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':15,'text-anchor':'middle',fill:'#263e43','paint-order':'stroke',stroke:'#fff','stroke-width':3,...attrs},value);
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label',proof.steps[index].title+'. '+proof.steps[index].note);svg.dataset.agPolygonProofGraphic=String(index);
 add('rect',{width:W,height:H,fill:'#fff'});
 poly(v,{fill:'#f2f7f4',stroke:'none'});
 if(index>=3){
   proof.triangles.forEach((tri,j)=>{const p=tri.map(i=>v[i]),active=index!==4||j<count;poly(p,{fill:active?REGION_COLOURS[j%REGION_COLOURS.length]:'#f2f7f4','fill-opacity':active?.45:1,stroke:'#fff','stroke-width':1,'data-ag-proof-triangle':j,'data-ag-angle-sum-counted':String(active)});if(active){const q=[0,1].map(k=>p.reduce((s,v)=>s+v[k],0)/3);label(q[0],q[1]+4,index===4?'180°':String(j+1),{'font-size':n>=9?11:14,'font-weight':700})}});
   proof.internal.forEach(([a,b])=>line(a,b,{stroke:'#277b70','stroke-width':2,'stroke-dasharray':'5 3','data-ag-proof-internal-cut':a+':'+b}));
 }else{
   const edges=index===0?proof.from:proof.all;
   edges.forEach(([a,b])=>line(a,b,{stroke:index===0?'#277b70':'#789e97','stroke-opacity':index===0?.95:.48,'stroke-width':index===0?2.4:1.4,'data-ag-proof-counted-diagonal':a+':'+b}));
   if(index===2&&proof.all.length){const [a,b]=proof.all[0];line(a,b,{stroke:'#b56d2c','stroke-width':3.4,'data-ag-proof-double-example':'1'});const q=labAt(v[a],labSub(v[b],v[a]),.5);label(q[0],q[1]-7,pointName(a)+pointName(b)+' = '+pointName(b)+pointName(a),{'font-size':13,'font-weight':700})}
 }
 poly(v,{fill:'none',stroke:'#35565a','stroke-width':2});
 v.forEach((p,i)=>{const selected=i===proof.vertex,excluded=index===0&&(i===proof.prev||i===proof.next),delta=labSub(p,[250,119]),len=Math.max(1,Math.hypot(...delta)),q=labAt(p,delta,15/len);add('circle',{cx:p[0],cy:p[1],r:selected&&index===0?5:3.4,fill:selected&&index===0?'#277b70':excluded?'#b56d2c':'#35565a','data-ag-proof-vertex':i});label(q[0],q[1]+4,pointName(i),{'font-size':13,'font-weight':selected?700:400})});
 const equations=[n+' − 3 = '+proof.from.length+' diagonals from one vertex',n+' × '+(n-3)+' = '+proof.ordered.length+' counts',n+' × ('+n+' − 3) ÷ 2 = '+proof.all.length+' diagonals', '1 + '+proof.internal.length+' = '+proof.triangles.length+' triangles', count+' × 180° = '+180*count+'°'];
 label(250,257,equations[index],{'font-weight':700,'font-size':17,'data-ag-proof-equation':'1'});
 label(250,281,index===1?'Each segment is counted at both endpoints.':index===2?'Count each diagonal once.':index===4?(count<proof.triangles.length?'Count the next triangle: add another 180°.':'Every coloured triangle contributes 180°.'):index===3?'The triangles fill the shape.':'The vertex and its neighbours are excluded.',{'font-size':13});
 return svg;
}
// A triangle's three angles fit together on a straight line. The exact
// corner angles from the current shape determine both sets of coloured sectors.
function triangleAngleSumGraphic(points,count=3){
 const p=triangleProperties(points),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),W=500,H=270,colors=['#277b70','#b56d2c','#6c63a8'];
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const label=(x,y,value,attrs={})=>add('text',{x,y,'font-family':'Arial,sans-serif','font-size':15,'text-anchor':'middle',fill:'#263e43','paint-order':'stroke',stroke:'#fff','stroke-width':3,...attrs},value);
 const xs=points.map(q=>q[0]),ys=points.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,s=Math.min(245/(Math.max(...xs)-Math.min(...xs)),130/(Math.max(...ys)-Math.min(...ys))),v=points.map(q=>[250+(q[0]-cx)*s,85+(q[1]-cy)*s]);
 const sector=(q,r,start,sweep,color,attrs={})=>{const a=[q[0]+r*Math.cos(start),q[1]+r*Math.sin(start)],b=[q[0]+r*Math.cos(start+sweep),q[1]+r*Math.sin(start+sweep)];add('path',{d:'M '+q.join(' ')+' L '+a.join(' ')+' A '+r+' '+r+' 0 0 1 '+b.join(' ')+' Z',fill:color,'fill-opacity':.23,stroke:color,'stroke-width':1.6,...attrs})};
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label','The three interior angles of this triangle fit together on a straight line, making 180 degrees.');svg.dataset.agTriangleAngleSum='1';
 add('rect',{width:W,height:H,fill:'#fff'});add('polygon',{points:v.map(q=>q.join(',')).join(' '),fill:'#f7faf9',stroke:'#35565a','stroke-width':2});
 v.forEach((q,i)=>{const prev=v[(i+2)%3],next=v[(i+1)%3],a=Math.atan2(prev[1]-q[1],prev[0]-q[0]),b=Math.atan2(next[1]-q[1],next[0]-q[0]),delta=((b-a)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),start=delta<=Math.PI?a:b,r=Math.min(29,labDist(q,prev)*.35,labDist(q,next)*.35);sector(q,r,start,p.angles[i]*D,colors[i],{'data-ag-angle-sum-corner':i})});
 label(250,170,'Fit the three coloured corners together',{'font-weight':700});
 const q=[250,244],r=52;let start=Math.PI;
 p.angles.forEach((a,i)=>{if(i<count)sector(q,r,start,a*D,colors[i],{'data-ag-angle-sum-piece':i});start+=a*D});
 add('line',{x1:174,y1:244,x2:326,y2:244,stroke:'#35565a','stroke-width':2});
 label(250,263,count===3?'A straight angle = 180°':count+' of 3 corners fitted together',{'font-weight':700});
 return svg;
}
function mountPolygonFormulaProof(container,m,demo){
 let index=Math.max(0,Math.min(2,Math.floor(Number(demo.polygonDiagonalStep)||0))),vertex=Math.max(0,Math.min(m.n-1,Math.floor(Number(demo.polygonProofVertex)||0))),proof=polygonFormulaProof(m.points,vertex);
 const section=document.createElement('section');section.className='gd-ag-polygon-proof';section.dataset.agPolygonProof='1';
 section.innerHTML='<h4>Why do the angles add to '+180*(m.n-2)+'°?</h4><strong class="gd-ag-teaching-formula" data-ag-angle-sum-formula>'+ (m.n===3?'Interior angle sum = 180°':'Interior angle sum = (n − 2) × 180°') +'</strong><div data-ag-angle-sum-picture></div><p data-ag-angle-sum-note></p><button type="button" class="gd-btn gd-btn--primary" data-ag-angle-sum-play>Play demonstration</button><details data-ag-diagonal-enrichment><summary>Explore further: how many diagonals?</summary><label>Start corner <select class="gd-select" data-ag-polygon-proof-vertex>'+m.points.map((_,i)=>'<option value="'+i+'">'+pointName(i)+'</option>').join('')+'</select></label><div data-ag-polygon-proof-picture></div><strong data-ag-polygon-proof-title></strong><p data-ag-polygon-proof-note aria-live="polite"></p><div class="gd-row"><button type="button" class="gd-btn" data-ag-polygon-proof-back>Previous</button><strong data-ag-polygon-proof-count></strong><button type="button" class="gd-btn" data-ag-polygon-proof-next>Next</button><button type="button" class="gd-btn" data-ag-polygon-proof-reset>Restart</button></div></details>';
 const q=s=>section.querySelector(s),select=q('[data-ag-polygon-proof-vertex]'),extra=q('[data-ag-diagonal-enrichment]');extra.open=demo.showDiagonalEnrichment===true;extra.ontoggle=()=>{demo.showDiagonalEnrichment=extra.open};
 const anglePicture=q('[data-ag-angle-sum-picture]'),play=q('[data-ag-angle-sum-play]'),total=m.n===3?3:proof.triangles.length;let token=0,count=total;
 const drawCount=()=>{anglePicture.replaceChildren(m.n===3?triangleAngleSumGraphic(m.points,count):polygonFormulaGraphic(proof,4,count));anglePicture.dataset.agAngleSumCount=String(count)};
 const stop=()=>{token++;count=total;drawCount();play.textContent='Play demonstration'};
 play.onclick=()=>{if(count<total){stop();return}const id=++token;if(root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){stop();return}count=1;drawCount();play.textContent='Show result';const next=()=>{if(id!==token||!section.isConnected)return;count++;drawCount();if(count<total)root.setTimeout(next,Math.min(700,3000/total));else play.textContent='Replay demonstration'};root.setTimeout(next,Math.min(700,3000/total))};
 extra.addEventListener('toggle',()=>{if(extra.open&&count<total)stop()});drawCount();
 q('[data-ag-angle-sum-note]').textContent=m.n===3?'Imagine cutting off the three corners and fitting them together. They make a straight line. This works for every triangle.':'n is the number of sides. Split the shape into '+(m.n-2)+' non-overlapping triangles. Each contributes 180°. '+(m.n-2)+' × 180° = '+180*(m.n-2)+'°.';
 const show=()=>{proof=polygonFormulaProof(m.points,vertex);demo.polygonDiagonalStep=index;demo.polygonProofVertex=vertex;select.value=vertex;q('[data-ag-polygon-proof-picture]').replaceChildren(polygonFormulaGraphic(proof,index));q('[data-ag-polygon-proof-title]').textContent=proof.steps[index].title;q('[data-ag-polygon-proof-note]').textContent=proof.steps[index].note;q('[data-ag-polygon-proof-count]').textContent=(index+1)+' / 3';q('[data-ag-polygon-proof-back]').disabled=index===0;q('[data-ag-polygon-proof-next]').disabled=index===2};
 select.onchange=()=>{vertex=Number(select.value);show()};q('[data-ag-polygon-proof-back]').onclick=()=>{index=Math.max(0,index-1);show()};q('[data-ag-polygon-proof-next]').onclick=()=>{index=Math.min(2,index+1);show()};q('[data-ag-polygon-proof-reset]').onclick=()=>{index=0;vertex=0;show()};container.appendChild(section);show();
}

function simpleReferenceRows(rows,includeExtra=false){const advanced=new Set(['Total diagonals','From each vertex','Internal cuts in a triangulation','Triangles in a triangulation','Exterior turns','Equilateral area','Apothem','Lengths','Regular polygon']);const core=[],extra=[];for(const [label,value] of rows){if(advanced.has(label)){extra.push([label,value]);continue}const match=value.match(/^(.*); diagonal = (.*)$/);if(match){core.push([label,match[1]]);extra.push(['Diagonal length','d = '+match[2]])}else core.push([label,value])}return includeExtra?[...core,...extra]:{core,extra}}
function appendShapeReference(svg,d){
 const m=shapeTeachingReference(d);if(!m?.valid||d.showReference===false)return svg;
 const ns='http://www.w3.org/2000/svg',view=svg.getAttribute('viewBox').trim().split(/\s+/).map(Number),[x,y,w,h]=view;let at=y+h+20;
 const add=(tag,attrs,value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!=null)el.textContent=value;svg.append(el);return el};
 const bg=add('rect',{x,y:y+h,width:w,height:1,fill:'#fff','data-ag-shape-reference':'1'});
 const size=Math.max(15,Math.min(21,w/34)),margin=20,topic=d.teachingTab||'properties';
 const formula=value=>{for(const line of G.exportTools.wrapPaperText(value,w-2*margin,size+2,700)){add('text',{x:x+margin,y:at+size+2,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#263e43','data-ag-printed-teaching-formula':'1'},line);at+=(size+2)*1.35}at+=8};
 if(topic==='properties')for(const [i,group] of m.groups.entries()){
   add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55','data-ag-shape-reference-group':group.title},group.title);at+=size+12;
   const graphic=shapeReferenceGraphic(m,['symmetry','diagonals','area'][i]),gw=Math.min(w-40,390),gh=gw*200/320;graphic.setAttribute('x',x+(w-gw)/2);graphic.setAttribute('y',at);graphic.setAttribute('width',gw);graphic.setAttribute('height',gh);svg.append(graphic);at+=gh+8;
   for(const [label,value] of simpleReferenceRows(group.rows,true).filter(([label])=>d.showDiagonalEnrichment||!['Total diagonals','From each vertex','Internal cuts in a triangulation','Triangles in a triangulation','Exterior turns','Equilateral area','Apothem','Lengths','Regular polygon','Diagonal length'].includes(label))){
     const lines=G.exportTools.wrapPaperText(label+': '+value,w-2*margin,size,400);
     for(const line of lines){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}
   }
   at+=12;
 }
 const polygonProof=polygonFormulaProof(m.points);if(topic==='polygon-proof'&&polygonProof){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Why the angles add to '+180*(m.n-2)+'°');at+=size+12;formula(m.n===3?'Interior angle sum = 180°':'Interior angle sum = (n − 2) × 180°');const stages=d.showDiagonalEnrichment?[4,0,1,2]:[4];for(const i of stages){const triangle=m.n===3&&i===4,g=triangle?triangleAngleSumGraphic(m.points):polygonFormulaGraphic(polygonProof,i),gw=Math.min(w-40,500),gh=gw*(triangle?270:300)/500;g.setAttribute('x',x+(w-gw)/2);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+6;const note=i===4?(triangle?'The three corners fit together on a straight line: 180°.':(m.n-2)+' triangles, each with angles totalling 180°.') : polygonProof.steps[i].note;for(const line of G.exportTools.wrapPaperText(note,w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}}
 if(topic==='symmetry'){const rotation=rotationReferenceGraphic(m,Number.isFinite(d.symmetryRotation)?d.symmetryRotation:360/m.symmetry.rotation),rw=Math.min(w-40,420),rh=rw*280/420;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Rotational symmetry');at+=size+12;rotation.setAttribute('x',x+(w-rw)/2);rotation.setAttribute('y',at);rotation.setAttribute('width',rw);rotation.setAttribute('height',rh);svg.append(rotation);at+=rh+16;
 const mirror=reflectionReferenceGraphic(m,Number.isFinite(d.symmetryReflectionAngle)?d.symmetryReflectionAngle:reflectionInvestigation(m).axes[0]??0,d.symmetryReflectionOffset||0,null,d.symmetryReflectionAll===true),mw=Math.min(w-40,420),mh=mw*310/420;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Reflection symmetry');at+=size+12;mirror.setAttribute('x',x+(w-mw)/2);mirror.setAttribute('y',at);mirror.setAttribute('width',mw);mirror.setAttribute('height',mh);svg.append(mirror);at+=mh+16;}
 if(topic==='families'&&(m.quad||m.n===3)){const pts=m.quad?(QUAD_FAMILY_EXAMPLES.includes(d.familyExample)?quadReasoningPoints(d.familyExample):m.points):(TRIANGLE_FAMILY_EXAMPLES[d.triangleFamilyExample]?triangleFamilyExample(...d.triangleFamilyExample.split('|')):m.points),g=classificationPicture(pts),gw=Math.min(w-40,420),gh=gw*260/420;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},m.quad?quadrilateralProperties(pts).kind:triangleProperties(pts).sides+' · '+triangleProperties(pts).kind);at+=size+12;g.setAttribute('x',x+(w-gw)/2);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+12;const description=m.quad?quadrilateralFamilyModel(pts).nodes.find(n=>n.name===quadrilateralProperties(pts).kind)?.definition:triangleFamilyModel(pts).explanation;for(const line of G.exportTools.wrapPaperText(description||'Four sides.',w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12;}
 if(topic==='families'&&d.showFamilyDetail&&m.quad){const family=quadrilateralFamilyGraphic(quadrilateralFamilyModel(QUAD_FAMILY_EXAMPLES.includes(d.familyExample)?quadReasoningPoints(d.familyExample):m.points)),fw=w-2*margin,fh=fw*356/600;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Quadrilateral family tree');at+=size+12;family.setAttribute('x',x+margin);family.setAttribute('y',at);family.setAttribute('width',fw);family.setAttribute('height',fh);svg.append(family);at+=fh+8;for(const line of G.exportTools.wrapPaperText('Inclusive definitions: a trapezium has at least one parallel pair; a kite has two pairs of adjacent equal sides.',w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}
 if(topic==='families'&&d.showFamilyDetail&&m.n===3){const family=triangleFamilyGraphic(triangleFamilyModel(TRIANGLE_FAMILY_EXAMPLES[d.triangleFamilyExample]?triangleFamilyExample(...d.triangleFamilyExample.split('|')):m.points)),fw=w-2*margin,fh=fw*385/600;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Triangle classifications');at+=size+12;family.setAttribute('x',x+margin);family.setAttribute('y',at);family.setAttribute('width',fw);family.setAttribute('height',fh);svg.append(family);at+=fh+16}
 const basic=basicAreaModel(m);if(topic==='proof'&&basic){formula(basic.formula);const g=basicAreaGraphic(basic,d.basicAreaVisible!==false,d.basicAreaStep),gw=Math.min(w-40,500),gh=gw*310/500;g.setAttribute('x',x+(w-gw)/2);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+12}
 const proof=shapeAreaProof(m);if(topic==='proof'&&proof&&!basic){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Why the area formula works');at+=size+12;formula(proof.kind==='triangle'?'A = ½ × b × h':proof.kind==='trapezium'?'A = ½ × (a + b) × h':'A = b × h');for(let i=0;i<proof.steps.length;i++){const g=areaProofGraphic(proof,i),gw=Math.min(w-40,480),gh=gw*230/480;g.setAttribute('x',x+(w-gw)/2);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+6;for(const line of G.exportTools.wrapPaperText(proof.steps[i].note,w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}}
 const pyth=pythagorasProof(m.points);if(topic==='pythagoras'&&pyth){formula('a² + b² = c²');const squares=pythagorasSquaresGraphic(pyth),sw=Math.min(w-40,500),sh=sw*330/500;squares.setAttribute('x',x+(w-sw)/2);squares.setAttribute('y',at);squares.setAttribute('width',sw);squares.setAttribute('height',sh);svg.append(squares);at+=sh+12;if(d.showPythagorasDetail){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Why Pythagoras works');at+=size+12;for(let i=0;i<pyth.steps.length;i++){const g=pythagorasGraphic(pyth,i),gw=Math.min(w-40,500),gh=gw*265/500;g.setAttribute('x',x+(w-gw)/2);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+6;for(const line of G.exportTools.wrapPaperText(pyth.steps[i].note,w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}}}
 if(topic==='shape-measures'){const measures=shapeMeasureModel(m),mode=d.shapeMeasureMode==='perimeter'?'perimeter':'area',count=shapeMeasureProgress(measures,mode,mode==='perimeter'?d.shapePerimeterCount:d.shapeMeasureCount).count,g=shapeMeasureGraphic(measures,mode,count),gw=Math.min(w-40,500),gh=gw*300/500;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},mode==='area'?'Area of this shape':'Perimeter of this shape');at+=size+12;formula(shapeMeasureFormula(measures,mode));g.setAttribute('x',x+(w-gw)/2);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+8;for(const line of G.exportTools.wrapPaperText(shapeMeasureNote(measures,mode,count),w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}
 if(topic==='measurement'){const m=measurementEnrichment(d.measurementSettings),t=measurementText(m),g=measurementGraphic(m),gw=w-2*margin,gh=gw*340/560;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},t.title);at+=size+12;formula(t.formula);g.setAttribute('x',x+margin);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+8;for(const line of G.exportTools.wrapPaperText([t.prompt,...(m.reveal?[t.result,t.note]:[])].join(' · '),w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}
 if(topic==='transformations'){const t=transformationInvestigation(m,d.transformationSettings),g=transformationGraphic(t),gw=w-2*margin,gh=gw*340/560;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Transformation: '+t.kind);at+=size+12;formula(transformationText(t).formula);g.setAttribute('x',x+margin);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+8;for(const line of G.exportTools.wrapPaperText([transformationText(t).action,transformationText(t).result,transformationText(t).note].join(' · '),w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}
 if(d.teachingTab==='area-comparison'){const m=areaComparison(d.areaComparisonKind,d.areaComparisonValue),g=areaComparisonGraphic(m,d.areaComparisonReveal===true),gw=w-2*margin,gh=gw*310/640;add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size+2,'font-weight':700,fill:'#285c55'},'Area and perimeter investigation');at+=size+12;formula(areaComparisonFormula(m));g.setAttribute('x',x+margin);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+8;for(const line of G.exportTools.wrapPaperText(d.areaComparisonReveal===true?m.explanation:'Predict which measurements stay the same and which change.',w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}
 if(d.teachingTab==='reasoning'){const m=geometryReasoning(d.reasoningId),reveal=d.reasoningReveal===true,g=geometryReasoningGraphic(m,null,reveal),gw=w-2*margin,gh=gw*(m.examples.length*218+12)/640;for(const line of G.exportTools.wrapPaperText(m.prompt+' Always, sometimes or never?',w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}g.setAttribute('x',x+margin);g.setAttribute('y',at);g.setAttribute('width',gw);g.setAttribute('height',gh);svg.append(g);at+=gh+8;if(reveal)for(const line of G.exportTools.wrapPaperText(m.answer+'. '+m.note,w-2*margin,size,400)){add('text',{x:x+margin,y:at+size,'font-family':'Arial,sans-serif','font-size':size,fill:'#263e43'},line);at+=size*1.32}at+=12}
 bg.setAttribute('height',at-y-h+10);svg.setAttribute('viewBox',[x,y,w,at-y+10].join(' '));return svg;
}
function paper(item,teacher){if(item.data.constructionMethod)return methodPublication(item.data,teacher);const d=geometry(item.data);if(item.kind==='diagram')return appendShapeReference(diagram(d,true,{scale:d.scale,paper:true}),d);let prompt=d.prompt;if(['measure','reflex'].includes(d.type))prompt+=' Use your own protractor.';if(inspectTypes.includes(d.type))prompt+=' You may use a ruler or protractor to investigate the diagram.';if(d.type==='line-pair')prompt+=' Use your own geometry instruments.';if(labTypes.includes(d.type))prompt=(d.type==='build-find-circle-centre'||d.type==='build-copy-angle'||externalPointChallenge(d.type)?'':d.type==='build-circle'?'Mark centre A in the working space. ':'Draw AB = 6 cm first using your ruler. ')+prompt+' Use your geometry set in the working space.';if(d.choices)prompt+=' Choices: '+d.choices.join(' / ')+'.';const calibrated=calibratedTypes.includes(d.type)&&!teacher; if(calibrated)prompt+=' Print at actual size (100%); check the calibration bar.';const source=diagram(d,teacher,{paper:true,scale:teacher&&['measure','reflex','draw','draw-reflex'].includes(d.type)});if(calibrated){const [x,y,w,h]=source.getAttribute('viewBox').split(' ').map(Number),ns='http://www.w3.org/2000/svg',bar=document.createElementNS(ns,'g');bar.setAttribute('data-ag-calibration','1');const add=(tag,attrs,value)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(value)e.textContent=value;bar.append(e)};const a=x+w/2-100,b=a+200,yy=y+h+14;add('path',{d:'M '+a+' '+(yy-5)+' V '+(yy+5)+' M '+a+' '+yy+' H '+b+' M '+b+' '+(yy-5)+' V '+(yy+5),stroke:'#263e43','stroke-width':1.5,fill:'none','data-ag-calibration-bar':'1'});add('text',{x:x+w/2,y:yy+29,'font-family':'Arial,sans-serif','font-size':22,'text-anchor':'middle',fill:'#263e43'},'Check: 5 cm');source.append(bar);source.setAttribute('viewBox',[x,y,w,h+52].join(' '));}const card=G.exportTools.composeWorksheetCardSvg(source,{title:'Angles & geometry',prompt,responseMode:(['draw','draw-reflex'].includes(d.type)||labTypes.includes(d.type))?'none':d.choices||d.parts?'lines':'box',responseLines:d.parts?Math.min(4,d.parts.length+1):1,responseFields:d.parts?d.parts.map(p=>({label:p.label,unit:p.unit})):[],responseLabel:d.parts?'Show your working':'Answer',paperStyle:'plain',printDiagramScale:calibrated?25/14:labTypes.includes(d.type)?null:['draw','draw-reflex','measure','reflex'].includes(d.type)?1.55:1.05,diagramMaxHeight:labTypes.includes(d.type)?830:380,answer:d.answer,showAnswer:teacher});if(calibrated)card.setAttribute('data-gd-mm-per-unit','0.14');return card}
if(G.publishing)G.publishing.register(ID,{label:'Angles & geometry',types:s=>types(s),title:item=>item.data.constructionMethod?.title||FAMILIES.find(t=>t[0]===item.data.type)?.[1]||'Angle illustration',recipe:(s,type)=>({...settings(s),type}),generate,signature:d=>d.constructionMethod?JSON.stringify([d.constructionMethod.id,d.publicationMode,d.constructionMethod.graphics,d.constructionMethod.steps]):JSON.stringify([d.type,d.angle,d.angles,d.rotation,d.clockwise,d.n,d.regular,d.shape,d.relation,d.length,d.rightLength,d.rightAngle,d.measurePoints,d.measureSide,d.measureVertex,d.heading,d.next,d.radius,d.part,d.circleParts,d.circleRotations,d.circleStart,d.circleSpan,d.fact,d.transversalParallel,d.chordLength,d.tangentAngle,d.width,d.height,d.missingSide,d.claim,d.baseLength,d.factor,d.hypotenuse,d.areaComparisonKind,d.areaComparisonValue,d.reasoningId,d.linkedApex,d.notchWidth,d.notchHeight,d.teachingTab,d.transformationSettings,d.measurementSettings,d.shapeMeasureMode,d.shapeMeasureCount,d.shapePerimeterCount,d.basicAreaVisible,d.basicAreaStep,d.showDiagonalEnrichment,d.showFamilyDetail,d.showPythagorasDetail,d.familyExample,d.triangleFamilyExample,d.symmetryRotation,d.symmetryReflectionAngle,d.symmetryReflectionOffset,d.symmetryReflectionAll,d.areaComparisonReveal,d.reasoningReveal,d.centreOffset,d.offset]),capture:s=>s.constructionPublication?[G.publishing.record(ID,s.constructionPublication.publicationMode==='exercise'?'challenge':'diagram',s.constructionPublication)]:[G.publishing.record(ID,s.task?'challenge':'diagram',s.task?challengePublicationData(s.task):s.demo)],render:paper,answerSummary:item=>item.data.constructionMethod?item.data.constructionMethod.checks.join('; '):item.data.answer,answerGraphic:item=>item.data.constructionMethod?constructionMethodGraphic(item.data.constructionMethod,item.data.constructionMethod.steps.length-1):diagram(geometry(item.data),true,{paper:true,scale:['measure','draw','draw-reflex','reflex'].includes(item.data.type)}),answerNote:item=>item.data.constructionMethod?[item.data.constructionMethod.why,item.data.constructionMethod.conditions,'Accept any mathematically valid construction satisfying the given conditions.'].join(' '):[item.data.note,labTypes.includes(item.data.type)?'Illustrative diagram; accept any construction meeting the stated conditions, including valid reflections where applicable.':''].filter(Boolean).join(' ')});

 const icon=G.instruments.icon,instrumentButton=G.instruments.button;
 function squareGeometry(o,base,kind,corner=0,hand=1){const angles=kind==='square45'?[90,45,45]:[90,30,60],opening=angles[corner],other=angles[(corner+1)%3],last=angles[(corner+2)%3],scale=140/Math.sin(angles[2]*D),edge=scale*Math.sin(last*D),r=scale*Math.sin(other*D);const exact=(length,angle)=>[o[0]+length*Math.cos(angle*D),o[1]-length*Math.sin(angle*D)];return {angles,opening,other,last,v:exact(edge,base),w:exact(r,base+hand*opening)}}
 function drawSquare(layer,o,base,kind,corner=0,hand=1){const {opening,other,last,v,w}=squareGeometry(o,base,kind,corner,hand),g=G.instruments.setSquare(layer,{points:[o,v,w],angles:[opening,other,last],unitsPerCm:LAB_UNIT,kind});g.setAttribute('pointer-events','none');return g}
 // One floating-palette implementation for free, fixed and constrained geometry.
 function geometryPanelBounds(overlay,panel){
   const parent=panel.offsetParent||overlay,b=parent.getBoundingClientRect(),sx=b.width/(parent.offsetWidth||b.width||1),sy=b.height/(parent.offsetHeight||b.height||1);
   if(!sx||!sy||!parent.clientWidth||!parent.clientHeight)return null;
   const originX=b.left+parent.clientLeft*sx-parent.scrollLeft*sx,originY=b.top+parent.clientTop*sy-parent.scrollTop*sy;
   const area=overlay.getBoundingClientRect(),win=overlay.ownerDocument.defaultView;
   let left=area.left,top=area.top,right=area.right,bottom=area.bottom;
   // Work in screen coordinates while intersecting real clipping ancestors.
   // Do not clamp normal document scrolling to the browser viewport.
   for(let node=overlay;node&&node!==overlay.ownerDocument.body&&node!==overlay.ownerDocument.documentElement;node=node.parentElement){
     const style=win.getComputedStyle(node),r=node.getBoundingClientRect(),x=r.width/(node.offsetWidth||r.width||1),y=r.height/(node.offsetHeight||r.height||1);
     if(/hidden|clip|auto|scroll/.test(style.overflowX)){left=Math.max(left,r.left+node.clientLeft*x);right=Math.min(right,r.left+(node.clientLeft+node.clientWidth)*x)}
     if(/hidden|clip|auto|scroll/.test(style.overflowY)){top=Math.max(top,r.top+node.clientTop*y);bottom=Math.min(bottom,r.top+(node.clientTop+node.clientHeight)*y)}
   }
   if(right<=left||bottom<=top)return null;
   return {sx,sy,originX,originY,left:(left-originX)/sx,top:(top-originY)/sy,right:(right-originX)/sx,bottom:(bottom-originY)/sy};
 }
 function clampGeometryPanel(overlay,panel){
   if(!overlay||panel.hidden||panel.style.display==='none')return;
   const bounds=geometryPanelBounds(overlay,panel);if(!bounds)return;
   const {sx,sy,originX,originY,left,top,right,bottom}=bounds;
   panel.style.maxHeight=Math.max(0,bottom-top-8)+'px';
   panel.style.setProperty('--gd-ag-panel-available-width',Math.max(0,right-left-8)+'px');
   const r=panel.getBoundingClientRect();if(!r.width||!r.height)return;
   panel.style.left=Math.max(left+4,Math.min((r.left-originX)/sx,right-r.width/sx-4))+'px';
   panel.style.top=Math.max(top+4,Math.min((r.top-originY)/sy,bottom-r.height/sy-4))+'px';
 }
 function geometryPalette(overlay,title,nodes,left,top,{dynamic=false,onClose=null,collapsible=true}={}){
   const panel=document.createElement('section');panel.className='gd-ag-full-panel';panel.dataset[dynamic?'agDynamicPanel':'agFullPanel']=title;panel.style.left=left;panel.style.top=top;panel.setAttribute('aria-label',title);
   const head=document.createElement('div');head.className='gd-ag-full-panel-head';const name=document.createElement('strong');name.textContent=title;
   const fold=document.createElement('button');fold.type='button';fold.className='gd-btn';const close=document.createElement('button');close.type='button';close.className='gd-btn';close.textContent='×';close.title='Close '+title;close.setAttribute('aria-label',close.title);close.dataset.agClosePanel='1';const grip=document.createElement('span');grip.className='gd-ag-panel-grip';grip.setAttribute('aria-hidden','true');grip.textContent='⠿';head.append(grip,name);if(collapsible)head.append(fold);head.append(close);close.onclick=()=>{if(onClose){onClose();return}panel.dataset.agClosed='1';panel.hidden=true;overlay.dispatchEvent(new Event('tt99-palette-closed'))};
   const content=document.createElement('div');content.className='gd-ag-full-panel-content';content.append(...nodes);panel.append(head,content);overlay.append(panel);
   const sync=()=>{const label=(content.hidden?'Expand ':'Collapse ')+title;fold.textContent=content.hidden?'+':'−';fold.title=label;fold.setAttribute('aria-label',label);fold.setAttribute('aria-expanded',String(!content.hidden))};sync();
   fold.onclick=()=>{content.hidden=!content.hidden;sync();clampGeometryPanel(overlay,panel)};
   panel.addEventListener('pointerdown',()=>{for(const other of overlay.querySelectorAll('.gd-ag-full-panel'))other.style.zIndex=other===panel?'3':'2'});
   let drag=null;head.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;const r=panel.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};try{head.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
   head.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const b=geometryPanelBounds(overlay,panel);if(!b)return;panel.style.left=(e.clientX-b.originX-drag.x)/b.sx+'px';panel.style.top=(e.clientY-b.originY-drag.y)/b.sy+'px';clampGeometryPanel(overlay,panel)});
   for(const t of ['pointerup','pointercancel','lostpointercapture'])head.addEventListener(t,e=>{if(drag?.id===e.pointerId)drag=null});
   if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(!panel.isConnected){observer.disconnect();return}clampGeometryPanel(overlay,panel)});observer.observe(panel);observer.observe(overlay)}
   return panel;
 }
 function geometryNavigation(){
   const nav=document.createElement('div');nav.className='gd-ag-lab-actions gd-ag-board-navigation';nav.setAttribute('role','group');nav.setAttribute('aria-label','Drawing navigation');nav.dataset.agBoardNavigation='1';return nav;
 }
 function geometryPaletteDock(overlay,onToggle){
   const dock=document.createElement('button');dock.type='button';dock.className='gd-btn gd-ag-full-dock';dock.dataset.agFullPanels='1';let hidden=false;
   const closed=()=>[...overlay.querySelectorAll('.gd-ag-full-panel[data-ag-closed]')];const sync=()=>{dock.textContent=hidden||closed().length?'Show panels':'Hide panels';dock.setAttribute('aria-expanded',String(!hidden))};sync();overlay.addEventListener('tt99-palette-closed',sync);
   dock.onclick=()=>{if(hidden||closed().length){hidden=false;for(const p of closed())delete p.dataset.agClosed}else hidden=true;sync();onToggle(hidden)};overlay.append(dock);return dock;
 }
 // Local controls stay readable in screen pixels and do not rotate with the utensil.
 const localInstrumentActions=G.instruments.localActions;
 // Temporary measuring utensils are separate from the mathematical drawing.
 // All positions and dimensions use the same world units as constructed marks.
 // Snap in screen-pixel tolerances, with exact world coordinates.
 // Translation and rotation are independent; snapping never changes size.
 // Convert Geometry's saved model to the shared visible-geometry contract.
 function instrumentScene(st){
   const lines=[...st.segments.filter(o=>labVisible(st,'segments',o)).map(o=>({a:st.points[o[0]],b:st.points[o[1]],ray:false})),...st.rays.filter(o=>labVisible(st,'rays',o)).map(o=>{const a=st.points[o.i],angle=labRayAngle(st,o);return {a,b:[a[0]+100*Math.cos(angle*D),a[1]-100*Math.sin(angle*D)],ray:true,infinite:o.infinite===true}})];
   if(st.given!==false&&st.points.length>=2)lines.push({a:st.points[0],b:st.points[1],ray:false});
   // Unmarked visible intersections are exact magnetic targets, not new ink.
   const crossings=labIntersectionSettings(st).snap?labIntersections(st,{axes:true}).map(h=>h.p):[];
   return {points:[...st.points,...crossings.filter(p=>!st.points.some(q=>labDist(p,q)<1e-7))],lines};
 }
 function sharedInstrumentMath(){return typeof module==='object'&&module.exports?require('./goodies-core.js'):root.TT99Goodies.instruments}
 // Guided sliding may magnetically settle only along its permitted axis.
 function labSquareSlideSnap(s,t,scale=1,previous=null){
   if(t.slideMode!=='across'||!['square45','square30'].includes(t.kind))return null;
   const o=[t.x,t.y],u=[Math.cos(t.angle*D),-Math.sin(t.angle*D)],n=[-u[1],u[0]],tol=12/Math.max(.001,scale),offsets=[];
   for(const e of s.segments){
     if(!labVisible(s,'segments',e))continue;
     const [a,b]=e.map(i=>labSub(s.points[i],o)),v=labSub(b,a),len=Math.hypot(...v);
     if(len<1e-8||Math.abs(labCross(u,v))/len>1e-9)continue;
     const p=labDot(a,u),q=labDot(b,u),overlap=Math.min(t.size,Math.max(p,q))-Math.max(0,Math.min(p,q)),delta=labDot(a,n);
     const key='square-slide:'+JSON.stringify(e.map(i=>s.points[i])),held=previous?.snapKey===key;if(overlap<Math.min(len,t.size)*.1||Math.abs(delta)>tol*(held?1.5:1))continue;
     const existing=offsets.find(x=>Math.abs(x.delta-delta)<1e-7);if(!existing)offsets.push({delta,key,held});else if(held)Object.assign(existing,{key,held});
   }
   offsets.sort((a,b)=>Number(b.held)-Number(a.held)||Math.abs(a.delta)-Math.abs(b.delta));
   if(!offsets.length||!offsets[0].held&&offsets.length>1&&Math.abs(Math.abs(offsets[0].delta)-Math.abs(offsets[1].delta))<1e-7)return null;
   const {delta,key}=offsets[0];return {x:o[0]+n[0]*delta,y:o[1]+n[1]*delta,angle:t.angle,kind:'Guided parallel edge',snapKey:key};
 }
 function utensilAlignment(st,t,mode,scale,previous=null){if(t.kind==='compass'){if(mode!=='move')return null;const hit=labSnap(st,[t.x,t.y],Math.min(42,12/Math.max(.001,scale)),true,-1,previous?.hit);return hit.kind?{x:hit.p[0],y:hit.p[1],kind:hit.kind,hit}:null}if(mode==='slide')return labSquareSlideSnap(st,t,scale,previous);if(['move','rotate'].includes(mode)&&t.kind.startsWith('square')){const matches=labSquareMatches(st,t,scale,true,previous),held=matches.find(m=>m.snapKey===previous?.snapKey);if(held||matches.length===1){const {target,score,...pose}=held||matches[0];return pose}}return sharedInstrumentMath().align(instrumentScene(st),t,mode,scale,previous)}
 function protractorReading(st,t,raw,scale,previous=null){return sharedInstrumentMath().readAngle(instrumentScene(st),t,raw,scale,previous)}
 // A point is its exact mathematical centre, not the edge of its visual dot.
 // Draw a small screen-sized, non-interactive cue above transparent instruments.
 function measuringUtensils(parent,getSvg,onPaint,getDrawing,onAnnotation,onAdd,canStart,onCompass){return G.instruments.movable(parent,getSvg,onPaint,{unitsPerCm:LAB_UNIT,hideWhenClosed:true,kinds:['ruler','protractor','square45','square30','compass'],onAdd,canStart,onCompass,precision:()=>labMeasurementDigits(getDrawing()),align:(t,mode,scale,previous)=>utensilAlignment(getDrawing(),t,mode,scale,previous),read:(t,a,scale,previous)=>protractorReading(getDrawing(),t,a,scale,previous),annotation:onAnnotation?{target:(t,scale)=>labMeasurementTarget(getDrawing(),t,scale),candidates:(t,scale)=>t.kind==='ruler'?labRulerTargets(getDrawing(),t,scale):[],squareComparison:(t,scale)=>labSquareComparison(getDrawing(),t,scale),apply:onAnnotation}:null})}
 function mountLab(box,initial,onChange,{free=false,motion=false,task=null,publishMethod=null}={}){
  let st=labNames(initial||labEmpty(free,task)),ws=workspaceState(st),ww=free?ws.w:800,hh=free?ws.h:400,corner=0,hand=1,selection=null,tool=free?'select':'segment',first=null,aligned=null,reference=null,referenceDatum=false,hover=null,history=[],snap=true,measure=free&&st.showMeasurements!==false,grid=free?ws.gridMm>0:true,moving=null,sheetPan=null,panMode=false,aperture=Number.isFinite(st.compassOpening?.radius)&&st.compassOpening.radius>0?st.compassOpening.radius:null,keepOpening=aperture!==null&&st.compassOpening?.retained===true,openingPickup=null,lengthGraduation=0,angleGraduation=free?0:1,fineMode=false,finePending=null,arcMode=false,arcStart=null,arcClockwise=false,guideOpen=false,guideStep=0,regionPick=[],regionColour=0,regionStatus='',shadeMode='region',notationMode='',notationPick=[],notationVertex=null,pointEditor=null,labelPlacement=null,angleEditor=null,anglePicking=null,manualAngle=false,angleArmMode=false,pickedArms=[];
  motion=free&&(st.allowMovement??motion);if(free){st.allowMovement=motion;st.showMeasurements=measure;}
  let draft=null,redoHistory=[],constructionSnapshot=null,namePoint=null,explicitVertex=null,followInstrumentEdge=false,lockedInstrumentEdge=null,compassPickup=null,physicalArcEnd=null,pencilMode=false,pencilPreviousFollow=false,pencilStart=null,inspectOnly=false;
  const clone=x=>JSON.parse(JSON.stringify(x)),save=()=>{cancelActive();cancelDraft();history.push(clone(st));redoHistory=[]},N='http://www.w3.org/2000/svg';
  function restoreCompassSettings(snapshot){if(!snapshot?.physicalCompass)return false;aperture=snapshot.aperture;keepOpening=snapshot.keepOpening;arcMode=snapshot.arcMode;arcClockwise=snapshot.arcClockwise;return true}
  function cancelDraft(){finePending=null;lockedInstrumentEdge=null;physicalArcEnd=null;const pickupPending=!!compassPickup;compassPickup=null;if(!draft)return pickupPending;st=draft.state;aperture=draft.aperture;if(restoreCompassSettings(draft))tool='select';draft=null;first=null;aligned=null;reference=null;referenceDatum=false;arcStart=null;hover=null;placing=null;return true}
  function commitDraft(){constructionSnapshot=draft||{state:clone(st),aperture};draft=null;lockedInstrumentEdge=null}
  function endPencil(){if(pencilMode){followInstrumentEdge=pencilPreviousFollow;pencilMode=false;pencilStart=null}}
  function exitTool(){inspectOnly=false;endPencil();cancelActive();cancelDraft();openingPickup=null;tool='select';selection=null;pointEditor=null;labelPlacement=null;angleEditor=null;anglePicking=null;manualAngle=false;panMode=false;first=null;aligned=null;reference=null;referenceDatum=false;arcStart=null;hover=null;placing=null;regionPick=[];regionStatus='';notationMode='';notationPick=[];notationVertex=null;paint()}
  const toolbar=document.createElement('div');toolbar.className='gd-ag-lab-toolbar';toolbar.setAttribute('aria-label','Construction tools');
  const instruments=document.createElement('div');instruments.className='gd-ag-lab-tools';instruments.setAttribute('role','group');instruments.setAttribute('aria-label','Drawing instruments');
  const helpers=document.createElement('div');helpers.className='gd-ag-lab-helpers';
  const actions=document.createElement('div');actions.className='gd-ag-lab-actions';actions.setAttribute('role','group');actions.setAttribute('aria-label','Drawing actions');
  const options=document.createElement('div');options.className='gd-ag-lab-options';options.setAttribute('role','group');options.setAttribute('aria-label','Drawing assistance');
  helpers.append(actions,options);toolbar.append(instruments,helpers);helpers.style.justifyContent='space-between';helpers.style.columnGap='8px';
  // On short embedded challenge viewports, alternate between the existing
  // instrument tray and its secondary options. Keep the original nodes and
  // handlers: this is only a presentation change, never a drawing action.
  const compactTabs=document.createElement('div');compactTabs.dataset.agCompactTabs='1';compactTabs.setAttribute('role','group');compactTabs.setAttribute('aria-label','Compact drawing toolbar');
  toolbar.dataset.agCompactPage='tools';instruments.dataset.agCompactInstruments='1';helpers.dataset.agCompactOptions='1';
  const compactButtons=['tools','options'].map(key=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.dataset.agCompactPageButton=key;b.textContent=key==='tools'?'Drawing tools':'Options & actions';b.setAttribute('aria-pressed',String(key==='tools'));b.onclick=()=>{toolbar.dataset.agCompactPage=key;compactButtons.forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.agCompactPageButton===key)));};compactTabs.append(b);return b});
  toolbar.prepend(compactTabs);
  const svg=document.createElementNS(N,'svg');svg.setAttribute('viewBox','0 0 '+ww+' '+hh);svg.classList.add('gd-ag-lab-canvas');svg.style.cssText='width:100%;max-height:'+(free?'820':'620')+'px;display:block;touch-action:none;user-select:none;background:white;border:1px solid #cbded8;border-radius:8px';
  const hint=document.createElement('p');hint.className='gd-help';hint.dataset.agPaperConstruction='1';hint.style.cssText='text-align:center;min-height:24px;margin:5px 0';
  const guide=document.createElement('section');guide.className='gd-ag-lab-guide';guide.hidden=true;
  const viewport=free?document.createElement('div'):null;if(viewport){viewport.className='gd-ag-sheet-viewport';viewport.style.cssText='max-width:100%;max-height:680px;overflow:auto;overscroll-behavior:contain;position:relative;border:1px solid #cbded8;border-radius:8px;background:#e4eae8;padding:8px;box-sizing:border-box';viewport.append(svg)}box.replaceChildren(toolbar,viewport||svg,hint,guide);
  let screenUnit=1,availableHeight=680,viewX=free?ws.x||0:0,viewY=free?ws.y||0:0,camera=null,fullBoard=false,fullPanels=[],dock=null,panelsHidden=false,boardReady=false,helpPanel=null,methodLibrary=null;
  const normalViewportStyle=viewport?.style.cssText,normalSvgStyle=svg.style.cssText;
  function boardExtent(){
    const x=ws.x||0,y=ws.y||0,b=labContentBounds(st);
    if(!b)return {x,y,w:ws.w,h:ws.h};
    const left=Math.min(x,b[0]),top=Math.min(y,b[1]),right=Math.max(x+ws.w,b[2]),bottom=Math.max(y+ws.h,b[3]);
    return {x:left,y:top,w:Math.ceil(right-left),h:Math.ceil(bottom-top)};
  }
  function boardWorkspace(){
    const e=boardExtent(),x=ws.x||0,y=ws.y||0;
    if(e.x===x&&e.y===y&&e.w===ws.w&&e.h===ws.h)return {...ws};
    const left=Math.floor((e.x<x?e.x-40:x)/4)*4,top=Math.floor((e.y<y?e.y-40:y)/4)*4;
    return {...ws,format:'custom',expanded:true,x:left,y:top,w:Math.ceil((Math.max(e.x+e.w+40,x+ws.w)-left)/4)*4,h:Math.ceil((Math.max(e.y+e.h+40,y+ws.h)-top)/4)*4};
  }
  function sizeCanvas(){
    if(fullBoard){
      const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight),e=boardExtent(),scale=camera?camera.scale:Math.max(.001,Math.min(w/e.w,h/e.h)),nextW=w/scale,nextH=h/scale,nx=camera?camera.x-nextW/2:e.x,ny=camera?camera.y-nextH/2:e.y,dirty=Math.abs(ww-nextW)+Math.abs(hh-nextH)+Math.abs(viewX-nx)+Math.abs(viewY-ny)>.01;
      ww=nextW;hh=nextH;viewX=nx;viewY=ny;screenUnit=scale;svg.setAttribute('viewBox',[viewX,viewY,ww,hh].join(' '));svg.style.cssText='width:100%;height:100%;display:block;touch-action:none;user-select:none;background:white;border:0;border-radius:0;max-width:none;max-height:none';if(dirty&&boardReady)paint();return
    }
    viewX=free?ws.x||0:0;viewY=free?ws.y||0:0;svg.setAttribute('viewBox',[viewX,viewY,ww,hh].join(' '));
    if(free){const challenge=!!box.closest('#gd-stage')?.querySelector(':scope > .gd-challenge-banner'),height=challenge&&viewport.clientHeight>0?viewport.clientHeight:availableHeight;screenUnit=Math.max(.02,Math.min(Math.max(1,(viewport.clientWidth||box.clientWidth||800)-18)/ww,Math.max(1,height-18)/hh));svg.style.width=ww*screenUnit+'px';svg.style.height=hh*screenUnit+'px';svg.style.maxWidth='none';svg.style.maxHeight='none';svg.style.boxSizing='content-box';svg.style.border='0';svg.style.borderRadius='0';svg.style.margin='0 auto';svg.style.boxShadow='0 0 0 1px #aebfba, 2px 3px 7px #243d3920'}
  }sizeCanvas();
  function currentCamera(){return {x:viewX+ww/2,y:viewY+hh/2,scale:screenUnit}}
  function zoomBoard(factor,anchor=null){if(!fullBoard)return;const c=currentCamera(),scale=Math.max(.005,Math.min(12,c.scale*factor)),ratio=c.scale/scale;camera={x:anchor?anchor.x+(c.x-anchor.x)*ratio:c.x,y:anchor?anchor.y+(c.y-anchor.y)*ratio:c.y,scale};hover=null;sizeCanvas();paint()}
  function fitBoard(){if(!fullBoard)return;const b=labContentBounds(st);if(!b){camera=null;sizeCanvas();paint();return}const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight),pad=70;camera={x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,scale:Math.max(.005,Math.min(12,w/Math.max(2*pad,b[2]-b[0]+2*pad),h/Math.max(2*pad,b[3]-b[1]+2*pad)))};hover=null;sizeCanvas();paint()}


  const controls=[['point','Point','Place a point'],['segment','Ruler','Draw a straight line with the ruler'],['ray','Ray','Draw a ray'],['protractor','Draw angle','Draw a new ray at an angle'],['square45','45°','45° set square'],['square30','30°–60°','30°–60° set square'],['compass','Compass','Draw a compass circle'],['erase','Erase','Erase a drawn object']];if(free)controls.splice(3,0,['line','Line','Draw an infinite straight line']);if(free)controls.push(['select','Select','Select objects, drag movable points or pan empty canvas'],['shade','Shade','Select and shade a polygonal region']);else controls.push(['select','Inspect','Select existing geometry to measure or annotate'],['name','Name point','Choose the letter or name of a constructed point']);if(free){controls.unshift(['move','Move','Move vertices freely without preserving shape properties']);controls.push(['trace','Trace','Select a point to trace its movement'])}
  function button(id,label,description,fn,parent=actions){return instrumentButton(parent,id,label,description,fn)}
  const digitalConstructionTools=new Set(['point','segment','ray','line','protractor','square45','square30','compass','erase']);
  const buttons=controls.map(([id,label,desc])=>[id,button(id,label,desc,()=>{if(utensils.isOpen()&&digitalConstructionTools.has(id))return;if(panMode&&tool===id){cancelActive();panMode=false;hover=null;paint();return}if(free&&tool===id&&id!=='select'){exitTool();return}endPencil();cancelActive();cancelDraft();openingPickup=null;tool=id;inspectOnly=id==='select'&&utensils.isOpen();namePoint=null;if(id==='name')fixedNameStatus.textContent='Tap a constructed point.';selection=null;pointEditor=null;labelPlacement=null;angleEditor=null;anglePicking=null;manualAngle=false;panMode=false;first=null;aligned=null;arcStart=null;hand=1;hover=null;guideStep=0;regionPick=[];regionStatus='';notationMode='';notationPick=[];notationVertex=null;paint()},instruments)]);
  function renameConfirmation(host){
   const panel=document.createElement('div');panel.dataset.agRenameConfirmation='1';panel.hidden=true;panel.style.cssText='width:100%;padding:6px;box-sizing:border-box;background:#f5f8f6;border:1px solid #abc6bd;border-radius:6px';
   const message=document.createElement('p');message.style.cssText='margin:0 0 6px;font:500 13px/1.4 Arial,sans-serif';
   const yes=document.createElement('button'),no=document.createElement('button');for(const b of [yes,no]){b.type='button';b.className='gd-btn';b.style.marginRight='4px'}yes.textContent='Rename both';yes.dataset.agRenameConfirm='1';no.textContent='Cancel';no.dataset.agRenameCancel='1';panel.append(message,yes,no);host.append(panel);
   const close=()=>{panel.hidden=true;yes.onclick=null};
   function request(i,value,protectedCount,status,done){
     close();const plan=labRenamePlan(st,i,value,protectedCount);if(plan.error){status.textContent=plan.error;return}
     const commit=()=>{close();if(plan.changes.some(c=>c.from!==c.text)||done){save();labApplyRename(st,plan);done?.();changed()}status.textContent='Point named '+value+'.'};
     if(!plan.conflicts.length){commit();return}
     message.textContent='Name '+value+' is already used. Rename '+plan.conflicts.map(c=>c.from+' to '+c.text).join(', ')+' and use '+value+' here?';panel.hidden=false;status.textContent='Confirm the name change.';yes.onclick=commit;no.onclick=()=>{close();status.textContent='Names unchanged.';paint()};paint();
   }
   return {panel,close,request};
 }
 const fixedNaming=document.createElement('div');fixedNaming.dataset.agFixedNaming='1';fixedNaming.className='gd-ag-lab-helpers';fixedNaming.style.cssText='position:absolute;z-index:6;display:none;flex-direction:column;align-items:stretch;gap:6px;padding:8px;width:220px;max-width:calc(100% - 12px);box-sizing:border-box;background:#fff;border:1px solid #bfcfc9;border-radius:10px;box-shadow:0 6px 22px #243d3929';
  const fixedNameInput=document.createElement('input');fixedNameInput.type='text';fixedNameInput.inputMode='none';fixedNameInput.dataset.gdKeypad='label';fixedNameInput.dataset.agFixedPointName='1';fixedNameInput.className='gd-input';fixedNameInput.maxLength=12;fixedNameInput.autocomplete='off';fixedNameInput.placeholder='Point name';fixedNameInput.setAttribute('aria-label','Name the constructed point');fixedNameInput.style.maxWidth='120px';
  const fixedNameStatus=document.createElement('span');fixedNameStatus.setAttribute('role','status');fixedNameStatus.textContent='Tap a constructed point.';
  const fixedNameApply=document.createElement('button');fixedNameApply.type='button';fixedNameApply.className='gd-btn';fixedNameApply.dataset.agFixedNameApply='1';fixedNameApply.textContent='Apply name';fixedNameApply.onclick=()=>{const i=st.names.indexOf(namePoint);if(i<(st.givenCount||2))return;fixedRename.request(i,fixedNameInput.value.trim(),st.givenCount||2,fixedNameStatus)};fixedNameInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fixedNameApply.click()}};
  const fixedClose=document.createElement('button');fixedClose.type='button';fixedClose.className='gd-btn';fixedClose.textContent='Close';fixedClose.dataset.agFixedNameClose='1';fixedClose.onclick=()=>{namePoint=null;fixedRename.close();paint()};
 fixedNaming.append(fixedNameInput,fixedNameApply,fixedNameStatus,fixedClose);const fixedRename=renameConfirmation(fixedNaming);if(!free){box.style.position='relative';box.append(fixedNaming)}
  const cancelToolButton=free?button('select','Cancel tool','Cancel unfinished drawing and return to Select (Escape)',exitTool,instruments):null;if(cancelToolButton){cancelToolButton.dataset.agTool='cancel-tool';cancelToolButton.style.minHeight='44px'}
  if(free){svg.setAttribute('tabindex','0');box.addEventListener('keydown',e=>{if(e.defaultPrevented||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;if((e.ctrlKey||e.metaKey)&&!e.altKey&&['z','y'].includes(e.key.toLowerCase())){const action=e.key.toLowerCase()==='y'||e.shiftKey?redoButton:undoButton;if(!action.disabled){e.preventDefault();e.stopPropagation();action.click()}return}if((e.key==='Delete'||e.key==='Backspace')&&tool==='select'&&selection?.markFamily&&!labelPlacement){e.preventDefault();e.stopPropagation();lineMarkRemove.click();return}if((e.key==='Delete'||e.key==='Backspace')&&tool==='select'&&selection?.dimensionKey&&!labelPlacement){e.preventDefault();e.stopPropagation();dimensionRemove.click();return}if((e.key==='Delete'||e.key==='Backspace')&&tool==='select'&&currentAngle()&&selection?.kind==='points'&&!anglePicking&&!labelPlacement){e.preventDefault();e.stopPropagation();angleEditBox.querySelector('[data-ag-edit-angle-action="remove"]').click();return}if(e.key!=='Escape')return;if(tool!=='select'||draft||compassPickup||panMode||anglePicking!==null||notationMode||labelPlacement||selection){e.preventDefault();e.stopPropagation();exitTool()}});svg.addEventListener('pointerdown',()=>{svg.focus({preventScroll:true})},true)}
  const cornerButton=button('corner','Corner','Change set square corner',()=>{corner=(corner+1)%3;paint()});
  button('flip','Mirror','Mirror across the reference edge',()=>{if(aligned!==null){hand=-hand;paint()}}).dataset.agFlip='1';
  const rotateButton=button('reset','Rotate 180°','Reverse reference edge about anchored vertex',()=>{if(aligned!==null){aligned=mod(aligned+180);paint()}});rotateButton.dataset.agTool='rotate-reference';
  const openingButton=button('compass','Change opening','Change or retain the exact compass opening',()=>{cancelActive();cancelDraft();openingPickup=null;if(aperture!==null)keepOpening=!keepOpening;first=null;aligned=null;arcStart=null;hover=null;changed()});openingButton.dataset.agTool='compass-opening';
  const pickupButton=button('compass','Pick up opening','Pick up a radius from the paper or enter an exact numerical opening',()=>{cancelActive();cancelDraft();openingPickup=openingPickup===null?-1:null;first=null;aligned=null;arcStart=null;panMode=false;hover=null;openingValue.value='';openingValue.removeAttribute('aria-invalid');openingStatus.textContent='';paint()});pickupButton.dataset.agTool='compass-pickup';
  // Both ways of choosing an opening share the same retained model radius.
  // An opening is a tool setting, not a drawn circle or an undoable ink action.
  function retainOpening(radius){
   if(!Number.isFinite(radius)||radius<=0)return false;
   aperture=radius;keepOpening=true;openingPickup=null;first=null;aligned=null;arcStart=null;hover=null;changed();return true;
  }
  const openingEntry=document.createElement('div');openingEntry.dataset.agOpeningEntry='1';openingEntry.className='gd-ag-lab-helpers';openingEntry.hidden=true;openingEntry.style.cssText='display:none;align-items:center;flex-wrap:wrap;gap:6px';
  const openingLabel=document.createElement('label');openingLabel.className='gd-ag-lab-option';openingLabel.style.cssText='display:flex;align-items:center;gap:6px';openingLabel.textContent='Or enter radius (cm) ';
  const openingValue=document.createElement('input');openingValue.type='text';openingValue.inputMode='none';openingValue.dataset.gdKeypad='dimension';openingValue.dataset.agOpeningValue='1';openingValue.className='gd-input';openingValue.autocomplete='off';openingValue.placeholder='e.g. 3.25';openingValue.maxLength=12;openingValue.style.cssText='width:100px;min-width:0';openingValue.setAttribute('aria-label','Compass opening in centimetres');
  const openingApply=document.createElement('button');openingApply.type='button';openingApply.className='gd-btn gd-btn--primary';openingApply.dataset.agOpeningApply='1';openingApply.textContent='Set opening';
  const openingStatus=document.createElement('span');openingStatus.setAttribute('role','status');openingStatus.style.cssText='font:500 12px Arial,sans-serif;color:#536f68';
  const openingNumber=()=>{const value=openingValue.value.trim().replace(',','.');return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)?Number(value):NaN};
  function applyNumericalOpening(){
   if(tool!=='compass'||openingPickup===null)return;
   const cm=openingNumber(),radius=cm*LAB_UNIT;
   if(!Number.isFinite(radius)||radius<=0){openingValue.setAttribute('aria-invalid','true');openingStatus.textContent='Enter a positive radius in centimetres.';return}
   openingValue.removeAttribute('aria-invalid');openingStatus.textContent='';cancelActive();cancelDraft();retainOpening(radius);
  }
  openingValue.oninput=()=>{openingValue.removeAttribute('aria-invalid');openingStatus.textContent=''};
  openingValue.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();applyNumericalOpening()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();openingPickup=null;hover=null;paint()}};
  openingApply.onclick=applyNumericalOpening;
  openingLabel.append(openingValue);openingEntry.append(openingLabel,openingApply,openingStatus);toolbar.append(openingEntry);
  const arcButton=button('compass','Full circle','Switch between full circles and partial arcs',()=>{cancelActive();cancelDraft();openingPickup=null;arcMode=!arcMode;arcStart=null;first=null;hover=null;paint()});arcButton.dataset.agTool='compass-arc';
  const graduationLabel=document.createElement('label');graduationLabel.className='gd-ag-lab-option';graduationLabel.title='Optional physical graduation snap for the drawing ruler and compass opening';const graduationInput=document.createElement('select');graduationInput.className='gd-select';graduationInput.dataset.agOption='length-graduation';graduationInput.setAttribute('aria-label','Length graduations');for(const [value,label] of [[0,'Free'],[.1,'1 mm'],[.01,'0.1 mm']]){const o=document.createElement('option');o.value=String(value);o.textContent=label;graduationInput.append(o)}graduationInput.onchange=()=>{cancelActive();lengthGraduation=Number(graduationInput.value)||0;hover=null;paint()};graduationLabel.append('Length ',graduationInput);options.append(graduationLabel);
  const angleGraduationLabel=document.createElement('label');angleGraduationLabel.className='gd-ag-lab-option';angleGraduationLabel.title='Optional physical angular graduations for the drawing protractor';const angleGraduationInput=document.createElement('select');angleGraduationInput.className='gd-select';angleGraduationInput.dataset.agOption='angle-graduation';angleGraduationInput.setAttribute('aria-label','Angular graduations');for(const [value,label] of [[0,'Free'],[1,'1°'],[.1,'0.1°'],[.01,'0.01°']]){const o=document.createElement('option');o.value=String(value);o.textContent=label;angleGraduationInput.append(o)}angleGraduationInput.onchange=()=>{cancelActive();angleGraduation=Number(angleGraduationInput.value)||0;hover=null;paint()};angleGraduationLabel.append('Angle ',angleGraduationInput);options.append(angleGraduationLabel);
  const fineLabel=document.createElement('label');fineLabel.className='gd-ag-lab-option';fineLabel.title='Refine the selected ruler, compass or protractor graduation before drawing';const fineInput=document.createElement('input');fineInput.type='checkbox';fineInput.dataset.agOption='fine-placement';fineInput.setAttribute('aria-label','Fine placement');fineInput.onchange=()=>{cancelActive();fineMode=fineInput.checked;paint()};fineLabel.append(fineInput,document.createTextNode(' Fine placement'));options.append(fineLabel);
  const arcDirection=button('reset','Anticlockwise','Change arc sweep direction',()=>{arcClockwise=!arcClockwise;paint()});arcDirection.dataset.agTool='arc-direction';
  function arcSweep(o,p){const a=labAngle(o,p);return arcClockwise?-mod(arcStart-a):mod(a-arcStart)}
  const undoButton=button('undo','Undo','Undo last drawing action',()=>{const active=cancelActive(),pending=cancelDraft();if(openingPickup!==null){openingPickup=null;paint();return}if(active||pending){paint();return}if(history.length){redoHistory.push(clone(st));distancePair=null;st=labNames(history.pop());if(free){st.allowMovement=motion;syncSheet()}selection=null;if(free)st.workspace={...ws};first=null;aligned=null;arcStart=null;regionPick=[];notationMode='';notationPick=[];notationVertex=null;pointEditor=null;labelPlacement=null;angleEditor=null;anglePicking=null;changed()}});
  const redoButton=button('reset','Redo','Redo last undone drawing action',()=>{const active=cancelActive(),pending=cancelDraft();if(openingPickup!==null){openingPickup=null;paint();return}if(active||pending){paint();return}if(!redoHistory.length)return;history.push(clone(st));st=labNames(redoHistory.pop());if(free){st.allowMovement=motion;st.workspace={...ws};syncSheet()}exitTool();changed()});redoButton.dataset.agTool='redo';
  button('reset','Reset','Reset construction',()=>{save();distancePair=null;const datum=st.datum,intersectionOptions=st.intersectionOptions,measurementPrecision=st.measurementPrecision;st=labNames(labEmpty(free,task));st.measurementPrecision=measurementPrecision;if(free){st.datum=datum;st.intersectionOptions=intersectionOptions;st.allowMovement=motion}selection=null;if(free)st.workspace={...ws};first=null;aligned=null;regionPick=[];aperture=null;keepOpening=false;openingPickup=null;arcStart=null;changed()});
  const expandButton=free?button('expand','Workspace','Choose paper dimensions and grid size',()=>{sheetPanel.hidden=!sheetPanel.hidden;expandButton.setAttribute('aria-expanded',String(!sheetPanel.hidden))}):null;
  if(free)button('trace','Clear traces','Remove recorded paths without changing the drawing',()=>{save();st.traces={};changed()}).dataset.agTool='clear-traces';
  const panButton=button('pan','Pan','Move around the drawing without changing geometry',()=>{cancelActive();panMode=!panMode;hover=null;paint()});
  const resetViewButton=!free?button('fit','Reset view','Return to the original view without changing the drawing',()=>{cancelActive();viewX=0;viewY=0;svg.setAttribute('viewBox',[viewX,viewY,ww,hh].join(' '));hover=null;paint()}):null;if(resetViewButton)resetViewButton.dataset.agTool='reset-view';
  const navButtons=free?[button('zoom-out','−','Zoom out',()=>zoomBoard(.8)),button('zoom-in','+','Zoom in',()=>zoomBoard(1.25)),button('fit','Fit','Fit all finite geometry in view',fitBoard)]:[];navButtons.forEach(b=>b.hidden=true);
  const navigation=free?geometryNavigation():null;
  const utensils=measuringUtensils(toolbar,()=>svg,()=>paint(),()=>draft?draft.state:st,target=>{cancelActive();cancelDraft();const prior=clone(st);if(labApplyMeasurement(st,target)){history.push(prior);redoHistory=[];changed()}else paint()},exitTool,()=>tool==='select'&&!inspectOnly&&!selection&&!labelPlacement&&anglePicking===null&&!notationMode&&!panMode&&!compassPickup&&boardPointer()===null,drawPositionedCompass);
  function toggleGeometrySet(){exitTool();followInstrumentEdge=false;utensils.toggle();paint();if(utensils.isOpen())clampGeometryPanel(box,geometrySet)}
  const utensilsButton=button('geometry-set','Geometry set','Switch between digital construction tools and the physical geometry set',toggleGeometrySet);utensilsButton.dataset.agTool='measuring-tools';
  box.style.position='relative';const geometrySet=geometryPalette(box,'Maths geometry set',[utensils.bar],'12px','58px',{onClose:toggleGeometrySet});delete geometrySet.dataset.agFullPanel;geometrySet.dataset.agPhysicalPanel='1';geometrySet.hidden=true;
  const physicalArcControls=document.createElement('div');physicalArcControls.className='gd-ag-lab-actions';physicalArcControls.hidden=true;physicalArcControls.dataset.agPhysicalArcControls='1';utensils.bar.append(physicalArcControls);
  const physicalDirections=[[false,'Anticlockwise','anticlockwise'],[true,'Clockwise','clockwise']].map(([cw,label,id])=>{const b=button(cw?'right':'reset',label,'Choose '+label.toLowerCase()+' arc sweep',()=>{arcClockwise=cw;paint()},physicalArcControls);b.dataset.agPhysicalArcAction=id;return {cw,label,b}});
  const physicalArcStatus=document.createElement('div');physicalArcStatus.className='gd-ag-inspect-message';physicalArcStatus.setAttribute('role','status');physicalArcControls.append(physicalArcStatus);
  const physicalArcCommit=button('compass','Draw arc','Commit the chosen arc',()=>{if(!draft?.physicalCompass||physicalArcEnd===null||arcStart===null)return;const o=st.points[first],p=exactPolar(...o,aperture,physicalArcEnd),sweep=arcSweep(o,p);if(Math.abs(sweep)<.1||Math.abs(sweep)>359.9)return;commitDraft();const before=beforeGeometry();st.circles.push({i:first,r:aperture,start:arcStart,sweep,construction:free?newStyles.compass:true});physicalArcEnd=null;first=null;arcStart=null;hover=null;finishGeometry(before)},physicalArcControls);physicalArcCommit.dataset.agPhysicalArcAction='commit';physicalArcCommit.classList.add('gd-btn--primary');
  const physicalArcCancel=button('clear','Cancel arc','Cancel without drawing',exitTool,physicalArcControls);physicalArcCancel.dataset.agPhysicalArcAction='cancel';
  const physicalWorkflow=document.createElement('div');physicalWorkflow.className='gd-ag-lab-actions';physicalWorkflow.dataset.agPhysicalWorkflow='1';physicalWorkflow.setAttribute('role','group');physicalWorkflow.setAttribute('aria-label','Geometry set working tools');physicalWorkflow.style.cssText='display:flex;flex-wrap:wrap;gap:5px;align-items:center;width:100%;padding:6px 0;border-bottom:1px solid #d6e1dd';utensils.bar.prepend(physicalWorkflow);
   const positionButton=button('move','Position','Move, rotate or align instruments',exitTool,physicalWorkflow);positionButton.dataset.agTool='position-utensils';
  const physicalEraser=button('erase','Eraser','Erase drawn geometry without removing the physical instruments',()=>{if(tool==='erase'){exitTool();return}exitTool();tool='erase';paint()},physicalWorkflow);physicalEraser.dataset.agTool='physical-eraser';
  const transferRadius=button('segment','Between two points','Transfer the distance between two paper points instead of using the compass centre',()=>{if(!compassPickup)return;compassPickup.anchor=null;hover=null;paint()},utensils.bar);transferRadius.dataset.agTool='physical-radius-transfer';
  const pencilKind=document.createElement('select');pencilKind.className='gd-select';pencilKind.dataset.agPhysicalPencilKind='1';pencilKind.setAttribute('aria-label','Pencil mark');for(const [value,label] of [['segment','Segment'],['ray','Ray'],...(free?[['line','Line']]:[]),['point','Point / pencil mark']]){const o=document.createElement('option');o.value=value;o.textContent=label;pencilKind.append(o)}
  const pencilButton=button('annotate','Pencil','Draw with the physical pencil along the edge of a positioned instrument',()=>{if(pencilMode){exitTool();return}exitTool();pencilPreviousFollow=followInstrumentEdge;pencilMode=true;followInstrumentEdge=true;tool=pencilKind.value;rayMode='through';paint()},physicalWorkflow);pencilButton.dataset.agTool='physical-pencil';physicalWorkflow.insertBefore(pencilButton,physicalEraser);physicalWorkflow.append(pencilKind);pencilKind.onchange=()=>{if(!pencilMode)return;cancelActive();cancelDraft();tool=pencilKind.value;rayMode='through';paint()};
  const straightEdgeMode=()=>!panMode&&['segment','ray','line'].includes(tool)&&(!free||tool==='segment'||rayMode==='through');
  const followButton=button('snap','Follow edge','Draw along a positioned physical instrument edge',()=>{cancelActive();cancelDraft();followInstrumentEdge=!followInstrumentEdge;paint()},utensils.bar);followButton.dataset.agTool='follow-instrument-edge';
  const guideButton=button('help',free?'Help':'Tool help','Show instrument instructions',()=>{guideOpen=!guideOpen;guideStep=0;paint()});
  if(free||CONSTRUCTION_METHODS_BY_TASK[task?.type]){const libraryButton=button('help',free?'Construction library':'Method guide',free?'Open searchable construction methods':'Open optional construction guidance',()=>methodLibrary.toggle());libraryButton.dataset.agTool='construction-library';methodLibrary=mountConstructionLibrary(box,libraryButton,task,()=>draft?draft.state:st,publishMethod)}
  for(const [id,label,get,set] of [['snap','Snap',()=>snap,v=>{snap=v;gestureSnap=null}],...(free?[['measure','Auto lengths',()=>measure,v=>{cancelDraft();measure=v;st.showMeasurements=v;onChange(clone(st))}]]:[]),...(free?[]:[['grid','Grid',()=>grid,v=>grid=v]])]){
   const l=document.createElement('label');l.className='gd-ag-lab-option';const input=document.createElement('input');input.type='checkbox';input.dataset.agOption=id;input.checked=get();input.onchange=()=>{set(input.checked);paint()};const t=document.createElement('span');t.textContent=label;l.append(input,icon(id),t);options.append(l);
  }
  const precisionLabel=document.createElement('label');precisionLabel.className='gd-ag-lab-option';const precisionInput=document.createElement('select');precisionInput.className='gd-select';precisionInput.dataset.agOption='precision';precisionInput.setAttribute('aria-label','Measurement precision');for(const n of [1,2]){const o=document.createElement('option');o.value=String(n);o.textContent=n===1?'0.1':'0.01';precisionInput.append(o)}precisionInput.onchange=()=>{const precision=Number(precisionInput.value);save();st.measurementPrecision=precision;changed()};precisionLabel.append('Precision ',precisionInput);options.append(precisionLabel);
  const movementLabel=document.createElement('label');movementLabel.className='gd-ag-lab-option';const movementInput=document.createElement('input');movementInput.type='checkbox';movementInput.dataset.agOption='movement';movementInput.onchange=()=>{const enabled=movementInput.checked;cancelActive();cancelDraft();motion=enabled;st.allowMovement=motion;if(!motion&&['move','trace'].includes(tool))tool='select';if(motion)tool='select';first=null;aligned=null;hover=null;moving=null;changed()};const movementText=document.createElement('span');movementText.textContent='Move points';movementLabel.title='Allow points to move';movementLabel.append(movementInput,icon('move'),movementText);if(free)options.append(movementLabel);
  const newStyles={segment:false,ray:true,line:false,compass:true};let rayMode='through';
  const styleBar=document.createElement('div');styleBar.className='gd-ag-lab-helpers';toolbar.append(styleBar);
  const localStyle=document.createElement('div');localStyle.className='gd-ag-lab-helpers';localStyle.dataset.agSelectionMenu='1';localStyle.setAttribute('role','group');localStyle.setAttribute('aria-label','Selected geometry');localStyle.style.cssText='position:absolute;z-index:5;display:none;flex-direction:column;flex-wrap:nowrap;align-items:stretch;justify-content:flex-start;gap:4px;padding:6px;width:280px;min-width:0;margin:0;background:#fff;border:1px solid #bfcfc9;border-radius:12px;box-shadow:0 6px 22px #243d3929;box-sizing:border-box;overflow:hidden;overscroll-behavior:contain';const menuHost=viewport||box;menuHost.append(localStyle);
  const menuHead=document.createElement('div');menuHead.dataset.agSelectionDrag='1';menuHead.style.cssText='display:flex;align-items:center;gap:6px;min-height:32px;padding:0 0 5px;cursor:grab;touch-action:none;user-select:none;flex-shrink:0;border-bottom:1px solid #e2ebe7';
  const menuGrip=document.createElement('span');menuGrip.textContent='⠿';menuGrip.setAttribute('aria-hidden','true');menuGrip.style.cssText='color:#5b8279;font-size:17px';
  const menuTitle=document.createElement('strong');menuTitle.style.cssText='flex:1;font:600 12px Arial,sans-serif;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
  const menuFold=document.createElement('button');menuFold.type='button';menuFold.className='gd-btn';menuFold.dataset.agSelectionFold='1';
  const menuClose=document.createElement('button');menuClose.type='button';menuClose.className='gd-btn';menuClose.textContent='×';menuClose.title='Close selection';menuClose.style.cssText='width:32px;min-width:32px;padding:0!important';menuFold.style.cssText='width:32px;min-width:32px;padding:0!important';menuClose.setAttribute('aria-label','Close selection');menuClose.dataset.agSelectionClose='1';
  const menuBack=document.createElement('button');menuBack.type='button';menuBack.className='gd-btn';menuBack.textContent='‹ Back';menuBack.dataset.agSelectionBack='1';menuBack.setAttribute('aria-label','Back to selected point');menuBack.hidden=true;menuBack.onclick=()=>{distancePair=null;anglePicking=null;angleEditor=null;pointEditor=null;manualAngle=false;editStatus.textContent='';paint()};
  const menuBody=document.createElement('div');menuBody.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:4px;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain';menuHead.append(menuGrip,menuBack,menuTitle,menuFold,menuClose);localStyle.append(menuHead,menuBody);
  let menuPosition=null,menuDrag=null,menuCollapsed=false;
  const syncMenuFold=()=>{menuBody.hidden=menuCollapsed;menuFold.textContent=menuCollapsed?'+':'−';menuFold.title=(menuCollapsed?'Expand':'Collapse')+' selection';menuFold.setAttribute('aria-label',menuFold.title);menuFold.setAttribute('aria-expanded',String(!menuCollapsed))};syncMenuFold();
  function positionMenu(x,y){const w=localStyle.offsetWidth,h=localStyle.offsetHeight;const left=Math.max(6,Math.min(Math.max(6,menuHost.clientWidth-w-6),x)),top=Math.max(6,Math.min(Math.max(6,menuHost.clientHeight-h-6),y));localStyle.style.left=(menuHost.scrollLeft+left)+'px';localStyle.style.top=(menuHost.scrollTop+top)+'px';return {x:left,y:top}}
  menuFold.onclick=()=>{menuCollapsed=!menuCollapsed;syncMenuFold();paint()};
  menuClose.onclick=()=>{distancePair=null;selection=null;angleEditor=null;pointEditor=null;manualAngle=false;anglePicking=null;labelPlacement=null;notationMode='';notationPick=[];notationVertex=null;menuCollapsed=false;syncMenuFold();paint()};
  menuHead.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;const bounds=localStyle.getBoundingClientRect();menuDrag={id:e.pointerId,x:e.clientX-bounds.left,y:e.clientY-bounds.top};menuHead.style.cursor='grabbing';try{menuHead.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();e.stopPropagation()});
  menuHead.addEventListener('pointermove',e=>{if(menuDrag?.id!==e.pointerId)return;const bounds=menuHost.getBoundingClientRect();menuPosition=positionMenu(e.clientX-bounds.left-menuHost.clientLeft-menuDrag.x,e.clientY-bounds.top-menuHost.clientTop-menuDrag.y);e.preventDefault();e.stopPropagation()});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])menuHead.addEventListener(type,e=>{if(menuDrag?.id===e.pointerId){menuDrag=null;menuHead.style.cursor='grab';e.stopPropagation()}});
   let selectionAnchor=null;
   const segmentAt=index=>index===-1&&st.given===true?[0,1]:st.segments[index];
   const styleText=document.createElement('span');styleText.style.font='650 13px Arial,sans-serif';styleBar.append(styleText);
  const styleButtons=[false,true].map(value=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.textContent=value?'Construction':'Normal';b.dataset.agStyle=String(value);b.onclick=()=>{if(!selection){if(Object.hasOwn(newStyles,tool)){newStyles[tool]=value;paint()}return}const {kind,index}=selection,obj=st[kind][index];if(!obj)return;save();if(kind==='segments'){st.segmentStyles||={};st.segmentStyles[labStyleKey(st,...obj)]=value}else obj.construction=value;changed()};styleBar.append(b);return b});
  const rayControls=document.createElement('div');rayControls.style.cssText='display:none;flex-wrap:wrap;align-items:center;gap:5px;width:100%';
  const rayModeInput=document.createElement('select');rayModeInput.className='gd-select';rayModeInput.dataset.agRayDefinition='1';rayModeInput.setAttribute('aria-label','Ray definition');
  for(const [v,l] of [['through','Through two points'],['absolute','Absolute direction (from +x)']]){const o=document.createElement('option');o.value=v;o.textContent=l;rayModeInput.append(o)}
  rayModeInput.onchange=()=>{if(lockedInstrumentEdge){cancelActive();cancelDraft()}rayMode=rayModeInput.value;hover=null;paint()};
  const rayAngleInput=document.createElement('input');rayAngleInput.dataset.gdKeypad='angle-entry';rayAngleInput.autocomplete='off';rayAngleInput.type='text';rayAngleInput.className='gd-input';rayAngleInput.inputMode='none';rayAngleInput.step='any';rayAngleInput.value='0';rayAngleInput.style.cssText='width:85px;min-width:0';rayAngleInput.dataset.agRayAngle='1';rayAngleInput.setAttribute('aria-label','Absolute angle in degrees, anticlockwise from positive x');
  const rayAngleValue=()=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(rayAngleInput.value.trim())?Number(rayAngleInput.value):NaN;
  const rayCommit=document.createElement('button');rayCommit.type='button';rayCommit.className='gd-btn gd-btn--primary';rayCommit.dataset.agRayCommit='1';rayCommit.textContent='Draw ray';
  const rayStatus=document.createElement('span');rayStatus.style.cssText='font:500 11px Arial,sans-serif;width:100%;color:#536f68';rayStatus.setAttribute('role','status');
  rayCommit.onclick=()=>{if(utensils.isOpen()||!['ray','line'].includes(tool)||first===null||rayMode!=='absolute')return;const ray=labAbsoluteRay(st,first,rayAngleValue(),newStyles[tool]);if(!ray){rayStatus.textContent='Enter a valid angle in degrees.';return}commitDraft();const before=beforeGeometry();if(tool==='line')ray.infinite=true;st.rays.push(ray);first=null;hover=null;finishGeometry(before)};
  rayAngleInput.oninput=()=>{rayCommit.disabled=first===null||!Number.isFinite(rayAngleValue());paint()};
  rayControls.append(rayModeInput,rayAngleInput,rayCommit,rayStatus);styleBar.append(rayControls);
  const rayDefinitionText=document.createElement('span');rayDefinitionText.style.cssText='font:500 12px/1.4 Arial,sans-serif;color:#385e55;width:100%';rayDefinitionText.dataset.agRaySummary='1';menuBody.append(rayDefinitionText);
  const inkButtons=Object.entries(LAB_INK).map(([key,colour])=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.dataset.agInk=key;b.title=key==='default'?'Default colour':key;b.setAttribute('aria-label',key==='default'?'Default colour':key+' colour');b.style.cssText='min-width:44px;min-height:44px;padding:8px;justify-content:center';const swatch=document.createElement('span');swatch.style.cssText='display:block;width:18px;height:18px;border-radius:50%;background:'+(colour||'#285c52')+';border:1px solid #0002';b.append(swatch);b.onclick=()=>{if(!selection||selection.kind==='points')return;const {kind,index}=selection,obj=st[kind][index];if(!obj)return;save();if(kind==='segments'){st.segmentColours||={};const k=labStyleKey(st,...obj);if(colour)st.segmentColours[k]=key;else delete st.segmentColours[k]}else if(colour)obj.colour=key;else delete obj.colour;changed()};menuBody.append(b);return b});
  const pointTrace=button('trace','Trace point','Toggle trace for selected point',()=>{if(selection?.kind!=='points'||!motion)return;save();traceToggle(st,st.names[selection.index]);changed()},styleBar);pointTrace.dataset.agTool='selected-trace';
  const notationBar=document.createElement('div');notationBar.className='gd-ag-lab-helpers';toolbar.append(notationBar);const notationSelect=document.createElement('select');notationSelect.className='gd-select';notationSelect.setAttribute('aria-label','Geometric notation');notationSelect.dataset.agNotation='1';for(const [v,l] of [['','Equal length: none'],['equal1','Equal length · one tick'],['equal2','Equal length · two ticks'],['equal3','Equal length · three ticks']]){const o=document.createElement('option');o.value=v;o.textContent=l;notationSelect.append(o)}notationSelect.onchange=()=>{if(selection?.kind!=='segments')return;save();labSetLineMark(st,segmentAt(selection.index),'equal',Number(notationSelect.value.slice(-1))||0);if(selection.markFamily==='equal'&&!notationSelect.value)selection=null;changed()};const parallelSelect=document.createElement('select');parallelSelect.className='gd-select';parallelSelect.dataset.agParallelNotation='1';parallelSelect.setAttribute('aria-label','Parallel notation');for(const [v,l] of [['0','Parallel: none'],['1','Parallel · one arrow'],['2','Parallel · two arrows'],['3','Parallel · three arrows']]){const o=document.createElement('option');o.value=v;o.textContent=l;parallelSelect.append(o)}parallelSelect.onchange=()=>{if(selection?.kind!=='segments')return;save();labSetLineMark(st,segmentAt(selection.index),'parallel',Number(parallelSelect.value));if(selection.markFamily==='parallel'&&parallelSelect.value==='0')selection=null;changed()};const symmetryMark=document.createElement('button');symmetryMark.type='button';symmetryMark.className='gd-btn';symmetryMark.dataset.agSymmetryNotation='1';symmetryMark.onclick=()=>{if(selection?.kind!=='segments')return;const e=segmentAt(selection.index);save();labSetLineMark(st,e,'symmetry',!labLineMarks(st,e).symmetry);changed()};notationBar.append(notationSelect,parallelSelect,symmetryMark);const angleSelect=document.createElement('select');angleSelect.className='gd-select';angleSelect.setAttribute('aria-label','Angle notation');angleSelect.dataset.agAngleNotation='1';for(const [v,l] of [['','Choose mark style…'],['angle1','Equal angle · one arc'],['angle2','Equal angle · two arcs'],['right','Right angle'],['remove','Remove angle mark']]){const o=document.createElement('option');o.value=v;o.textContent=l;angleSelect.append(o)}angleSelect.onchange=()=>{notationMode=angleSelect.value;notationPick=[];notationVertex=selection?.kind==='points'?selection.index:null;selection=null;paint()};notationBar.append(angleSelect);
  const dimensionSelect=document.createElement('select');dimensionSelect.className='gd-select';dimensionSelect.dataset.agDimensionMode='1';dimensionSelect.setAttribute('aria-label','Line dimension');for(const [v,l] of [['auto','Dimension: automatic'],['measured','Keep measured length'],['custom','Custom value / unknown'],['hidden','Hide dimension']]){const o=document.createElement('option');o.value=v;o.textContent=l;dimensionSelect.append(o)}
  const dimensionInput=document.createElement('input');dimensionInput.inputMode='none';dimensionInput.dataset.gdKeypad='label';dimensionInput.autocomplete='off';dimensionInput.className='gd-input';dimensionInput.type='text';dimensionInput.maxLength=30;dimensionInput.placeholder='e.g. x, ?, 12 cm';dimensionInput.setAttribute('aria-label','Custom dimension');dimensionInput.dataset.agDimensionText='1';
  const dimensionApply=document.createElement('button');dimensionApply.className='gd-btn';dimensionApply.type='button';dimensionApply.textContent='Apply label';dimensionApply.dataset.agDimensionApply='1';
  function applyDimension(){const d=selectedDimension();if(!d)return;const k=d.key,mode=dimensionSelect.value,text=dimensionInput.value.trim();if(mode==='custom'&&!text)return;save();st.dimensionLabels||={};const offset=st.dimensionLabels[k]?.offset;if(mode==='auto'&&!offset)delete st.dimensionLabels[k];else st.dimensionLabels[k]={mode,...(mode==='custom'?{text}:{}),...(offset?{offset}:{})};changed()}
  dimensionSelect.onchange=()=>{dimensionInput.hidden=dimensionApply.hidden=dimensionSelect.value!=='custom';if(dimensionSelect.value==='custom'){dimensionInput.focus()}else applyDimension()};dimensionApply.onclick=applyDimension;dimensionInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();applyDimension()}};
  const angleLabelSelect=document.createElement('select');angleLabelSelect.className='gd-select';angleLabelSelect.dataset.agAngleLabelMode='1';angleLabelSelect.setAttribute('aria-label','Angle label');for(const [v,l] of [['none','No value'],['measured','Measured angle'],['custom','Custom value / unknown']]){const o=document.createElement('option');o.value=v;o.textContent=l;angleLabelSelect.append(o)}
  const angleLabelInput=document.createElement('input');angleLabelInput.inputMode='none';angleLabelInput.dataset.gdKeypad='label';angleLabelInput.autocomplete='off';angleLabelInput.className='gd-input';angleLabelInput.type='text';angleLabelInput.maxLength=30;angleLabelInput.placeholder='e.g. x, ?, 35°';angleLabelInput.dataset.agAngleLabelText='1';angleLabelInput.setAttribute('aria-label','Custom angle label');angleLabelInput.hidden=true;angleLabelSelect.onchange=()=>{angleLabelInput.hidden=angleLabelSelect.value!=='custom'};
  const cancelNotation=document.createElement('button');cancelNotation.className='gd-btn';cancelNotation.type='button';cancelNotation.textContent='Cancel angle';cancelNotation.onclick=()=>{if(notationVertex!==null)selection={kind:'points',index:notationVertex};notationMode='';notationPick=[];notationVertex=null;manualAngle=false;paint()};notationBar.append(angleLabelSelect,angleLabelInput,cancelNotation);menuBody.append(dimensionSelect,dimensionInput,dimensionApply);
  const dimensionAction=(id,label,fn)=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.dataset.agDimensionAction=id;b.textContent=label;b.onclick=fn;menuBody.append(b);return b};
  let distancePair=null;const selectedDimension=()=>{const edge=selection?.dimensionKey?selection.dimensionKey.split(':').map(n=>st.names.indexOf(n)):selection?.kind==='segments'?(selection.index===-1?null:segmentAt(selection.index)):selection?.kind==='points'&&distancePair?.[0]===st.names[selection.index]?distancePair.map(n=>st.names.indexOf(n)):null;if(!edge||edge.some(i=>i<0))return null;const [i,j]=edge,a=st.points[i],b=st.points[j],key=labStyleKey(st,i,j);return {edge,key,mid:labAt(a,labSub(b,a),.5),value:labDimensionText(st,i,j,st.segments.some(e=>labStyleKey(st,...e)===key&&!labConstruction(st,'segments',e))&&measure)}};
  const dimensionMove=dimensionAction('position','Position length label',()=>{const d=selectedDimension();if(!d?.value)return;labelPlacement={dimension:d.key};paint()});
  const dimensionReset=dimensionAction('reset','Reset length position',()=>{const d=selectedDimension(),entry=d&&st.dimensionLabels?.[d.key];if(!entry?.offset)return;save();delete entry.offset;if(entry.mode==='auto')delete st.dimensionLabels[d.key];changed()});
  const lineMarkRemove=dimensionAction('remove-mark','Remove marking',()=>{if(selection?.kind!=='segments'||!selection.markFamily)return;const edge=segmentAt(selection.index);if(!edge)return;save();labSetLineMark(st,edge,selection.markFamily,0);selection=null;changed()});
  const dimensionRemove=dimensionAction('remove','Remove length annotation',()=>{const d=selectedDimension();if(!d?.value)return;save();st.dimensionLabels||={};if(st.segments.some(e=>labStyleKey(st,...e)===d.key&&!labConstruction(st,'segments',e)))st.dimensionLabels[d.key]={mode:'hidden'};else delete st.dimensionLabels[d.key];selection=null;distancePair=null;changed()});
  const distanceSelect=document.createElement('select');distanceSelect.className='gd-select';distanceSelect.dataset.agDistancePoint='1';distanceSelect.setAttribute('aria-label','Distance to another point');distanceSelect.onchange=()=>{const i=selectedPointIndex(),j=st.names.indexOf(distanceSelect.value);if(i<0||j<0||i===j)return;distancePair=[st.names[i],st.names[j]];const k=labStyleKey(st,i,j);if(!st.dimensionLabels?.[k]){save();labApplyMeasurement(st,{kind:'length',names:distancePair});changed()}else paint()};menuBody.append(distanceSelect);const labelEdit=document.createElement('button');labelEdit.type='button';labelEdit.className='gd-btn';labelEdit.textContent='Point label';labelEdit.style.cssText='flex:1 1 100px';labelEdit.dataset.agPointLabelEdit='1';
  const labelInput=document.createElement('input');labelInput.inputMode='none';labelInput.dataset.gdKeypad='label';labelInput.autocomplete='off';labelInput.type='text';labelInput.className='gd-input';labelInput.maxLength=30;labelInput.placeholder='Point name';labelInput.setAttribute('aria-label','Point label text');labelInput.dataset.agPointLabelText='1';labelInput.style.maxWidth='140px';
  const labelAction=(id,text,fn)=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.dataset.agPointLabelAction=id;b.textContent=text;b.onclick=fn;return b};
  function selectedPointIndex(){return selection?.kind==='points'?selection.index:-1}
  function editPointLabel(){const i=selectedPointIndex();if(i<0||!free&&i<(st.givenCount||2))return;const name=st.names[i];pointEditor=name;angleEditor=null;manualAngle=false;freeRename.close();labelStatus.textContent='';labelInput.value=labPointText(st,i);paint();if(pointEditor)labelInput.focus()}
  labelEdit.onclick=editPointLabel;
  const labelStatus=document.createElement('span');labelStatus.dataset.agPointRenameStatus='1';labelStatus.setAttribute('role','status');labelStatus.style.cssText='font:500 12px Arial,sans-serif;width:100%';
 const labelApply=labelAction('apply','Apply',()=>{const i=selectedPointIndex();if(i<0||pointEditor!==st.names[i])return;freeRename.request(i,labelInput.value.trim(),free?0:st.givenCount||2,labelStatus)});
  labelInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();labelApply.click()}};
  const labelMove=labelAction('position','Position label',()=>{const i=selectedPointIndex();if(i<0)return;labelPlacement=st.names[i];paint()});
  const labelReset=labelAction('reset','Reset label',()=>{const i=selectedPointIndex();if(i<0)return;const name=st.names[i];if(st.pointLabels?.[name]){freeRename.request(i,name,free?0:st.givenCount||2,labelStatus,()=>{delete st.pointLabels[name];labelInput.value=name})}});
  const labelCancel=labelAction('cancel','Cancel positioning',()=>{labelPlacement=null;paint()});
  notationBar.append(labelCancel);menuBody.append(labelEdit,labelInput,labelApply,labelMove,labelReset,labelStatus);const freeRename=renameConfirmation(menuBody);
  const chooseAngle=document.createElement('button');chooseAngle.type='button';chooseAngle.className='gd-btn';chooseAngle.textContent='Mark angle';chooseAngle.classList.add('gd-btn--primary');chooseAngle.style.cssText='flex:1 1 100%;font-weight:600!important';chooseAngle.dataset.agChooseAngle='1';menuBody.append(chooseAngle);
  const cancelAnglePick=document.createElement('button');cancelAnglePick.type='button';cancelAnglePick.className='gd-btn';cancelAnglePick.textContent='Cancel angle selection';cancelAnglePick.dataset.agCancelAnglePick='1';const chooseDirections=document.createElement('button');chooseDirections.type='button';chooseDirections.className='gd-btn';chooseDirections.dataset.agChooseDirections='1';chooseDirections.onclick=()=>{angleArmMode=!angleArmMode;pickedArms=[];paint()};const anglePickStatus=document.createElement('div');anglePickStatus.dataset.agAnglePickStatus='1';anglePickStatus.setAttribute('role','status');anglePickStatus.style.cssText='width:100%;font:500 12px/1.4 Arial,sans-serif;color:#385e55;padding:4px 0';const resetArms=document.createElement('button');resetArms.type='button';resetArms.className='gd-btn';resetArms.textContent='Clear arms';resetArms.dataset.agResetArms='1';resetArms.onclick=()=>{pickedArms=[];paint()};const sideButtons=[0,1].map(i=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.dataset.agAngleSide=i;b.style.cssText='flex:1 1 110px';b.onclick=()=>{const sector=currentSectors()[i];if(sector)selectSector(sector)};return b});menuBody.append(anglePickStatus,...sideButtons,chooseDirections,resetArms,cancelAnglePick);
  function currentSectors(){if(anglePicking===null)return [];if(!angleArmMode)return labAngleSectors(st,anglePicking);return pickedArms.length===2?labAnglePair(st,anglePicking,...pickedArms):[]}
  chooseAngle.onclick=()=>{if(selection?.kind!=='points')return;anglePicking=selection.index;angleArmMode=labAngleArms(st,anglePicking).length>2;pickedArms=[];angleEditor=null;pointEditor=null;manualAngle=false;paint()};
  cancelAnglePick.onclick=()=>{anglePicking=null;paint()};
  function selectSector(sector){
    st.angleNotation||=[];
    const mark={...labSectorMark(st,sector),kind:'angle1',labelMode:'none'};
    let idx=st.angleNotation.findIndex(m=>labSameAngle(st,m,mark));
    if(idx<0){save();idx=st.angleNotation.length;st.angleNotation.push(mark)}
    anglePicking=null;selection={kind:'points',index:sector.ids[1]};angleEditor=idx;const m=currentAngle();editKind.value=m.kind;editMode.value=m.labelMode||'none';editText.value=m.label||'';editStatus.textContent='';changed()
  }
  const angleExisting=document.createElement('select');angleExisting.className='gd-select';angleExisting.dataset.agAngleExisting='1';angleExisting.setAttribute('aria-label','Edit existing angle');angleExisting.style.cssText='width:100%;min-width:0';
  const angleEditBox=document.createElement('div');angleEditBox.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%';menuBody.append(angleExisting,angleEditBox);
  const angleField=(id,aria,options)=>{const e=document.createElement('select');e.className='gd-select';e.dataset[id]='1';e.setAttribute('aria-label',aria);e.style.cssText='width:auto;flex:1 1 115px;min-width:0';for(const [v,l] of options){const o=document.createElement('option');o.value=v;o.textContent=l;e.append(o)}angleEditBox.append(e);return e};
  const editKind=angleField('agEditAngleKind','Angle mark',[['angle1','Single arc'],['angle2','Double arc'],['angle3','Triple arc'],['right','Right angle']]),editMode=angleField('agEditAngleMode','Angle value',[['none','No value'],['measured','Measured angle'],['custom','Custom value / unknown']]);
  const editText=document.createElement('input');editText.inputMode='none';editText.dataset.gdKeypad='label';editText.autocomplete='off';editText.type='text';editText.className='gd-input';editText.maxLength=30;editText.placeholder='x, ?, 35°';editText.dataset.agEditAngleText='1';editText.setAttribute('aria-label','Edited angle label');angleEditBox.append(editText);
  const editStatus=document.createElement('span');editStatus.setAttribute('role','status');editStatus.style.cssText='font-size:12px;color:#a13e2d';angleEditBox.append(editStatus);
  function currentAngle(){return angleEditor===null?null:st.angleNotation?.[angleEditor]||null}
  angleExisting.onchange=()=>{angleEditor=angleExisting.value===''?null:Number(angleExisting.value);pointEditor=null;manualAngle=false;const m=currentAngle();if(m){editKind.value=m.kind;editMode.value=m.labelMode||'none';editText.value=m.label||''}editStatus.textContent='';paint()};
  editMode.onchange=()=>{editText.hidden=editMode.value!=='custom'};
  function angleAction(id,label,fn){const b=document.createElement('button');b.type='button';b.className='gd-btn';b.dataset.agEditAngleAction=id;b.textContent=label;b.onclick=fn;angleEditBox.append(b);return b}
  const applyAngle=angleAction('apply','Apply',()=>{const m=currentAngle(),data=m&&labAngleAnnotation(st,m);if(!data)return;if(editKind.value==='right'&&Math.abs(data.angle-90)>.01){editStatus.textContent='This angle is not 90°.';return}if(editMode.value==='custom'&&!editText.value.trim()){editStatus.textContent='Enter a label.';return}save();m.kind=editKind.value;m.labelMode=editMode.value;m.label=editText.value.trim();editStatus.textContent='';changed()});
  applyAngle.classList.add('gd-btn--primary');angleAction('position','Position label',()=>{const m=currentAngle();if(!m||!labAngleAnnotation(st,m)?.value)return;labelPlacement={angle:angleEditor};paint()});
  angleAction('reset-position','Auto position',()=>{const m=currentAngle();if(m?.labelOffset){save();delete m.labelOffset;changed()}});
  angleAction('remove','Remove mark',()=>{if(!currentAngle())return;save();st.angleNotation.splice(angleEditor,1);angleEditor=null;changed()});
  const visibility=document.createElement('label');visibility.className='gd-ag-lab-option';const visibleInput=document.createElement('input');visibleInput.type='checkbox';visibleInput.checked=st.showConstruction!==false;visibleInput.dataset.agOption='construction';visibleInput.onchange=()=>{save();st.showConstruction=visibleInput.checked;selection=null;changed()};const visibilityText=document.createElement('span');visibilityText.textContent='Construction lines';visibility.append(visibleInput,visibilityText);if(free)options.append(visibility);
  const regionBar=document.createElement('div');regionBar.className='gd-ag-lab-helpers';regionBar.hidden=true;toolbar.append(regionBar);
  const shadeModeButton=document.createElement('button');shadeModeButton.type='button';shadeModeButton.className='gd-btn';shadeModeButton.dataset.agShadeMode='1';shadeModeButton.onclick=()=>{shadeMode=shadeMode==='region'?'vertices':'region';regionPick=[];regionStatus='';paint()};regionBar.append(shadeModeButton);
  const colourButtons=REGION_COLOURS.map((c,i)=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.style.cssText='width:34px;min-height:36px;background:'+c+';border:2px solid white';b.setAttribute('aria-label',['Green','Blue','Gold','Purple','Coral'][i]+' region');b.onclick=()=>{regionColour=i;paint()};regionBar.append(b);return b});
  const regionAction=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.textContent=label;b.onclick=fn;regionBar.append(b);return b};
  const applyRegion=regionAction('Shade selected',()=>{if(!validRegion(st.points,regionPick))return;save();st.regions.push({ids:regionPick.slice(),colour:regionColour});regionPick=[];regionStatus='';changed()});
  const clearRegion=regionAction('Clear selection',()=>{regionPick=[];regionStatus='';paint()});
  const removeRegion=regionAction('Remove last region',()=>{if(!st.regions.length)return;save();st.regions.pop();changed()});
  const sheetPanel=document.createElement('div');sheetPanel.hidden=true;sheetPanel.className='gd-ag-sheet-settings';
  let formatInput,orientationInput,widthInput,heightInput,gridInput,sheetStatus,customFields;const datumInputs={},intersectionInputs={};
  function resizeWorkspace(next){
    if(!free)return false;
    cancelDraft();if(!workspaceFits(st,next.w,next.h)){sheetStatus.textContent='Existing drawing does not fit this sheet. Choose a larger size or undo/erase marks first.';return false}
    ws={...next};camera=null;ww=ws.w;hh=ws.h;grid=ws.gridMm>0;st.workspace={...ws};sizeCanvas();syncSheet();changed();return true
  }
  function syncSheet(){
    if(!free)return;formatInput.value=ws.format;orientationInput.value=ws.orientation;widthInput.value=ws.w/4;heightInput.value=ws.h/4;gridInput.value=ws.gridMm;for(const [key,input] of Object.entries(datumInputs))input.checked=datumState(st)[key];for(const [key,input] of Object.entries(intersectionInputs))input.checked=labIntersectionSettings(st)[key];
    customFields.hidden=ws.format!=='custom';customFields.style.display=ws.format==='custom'?'flex':'none';orientationInput.disabled=ws.format==='custom';sheetStatus.textContent=(ws.w/4)+' × '+(ws.h/4)+' mm · '+(grid?ws.gridMm+' mm grid':'Plain paper')+(fullBoard?' · Board fills screen':'');expandButton.querySelector('span').textContent='Workspace · '+(ws.format==='custom'?'Custom':ws.format)
  }
  if(free){
    sheetPanel.style.cssText='padding:4px 6px;border-top:1px solid #dce8e4';toolbar.append(sheetPanel);expandButton.setAttribute('aria-expanded','false');
    const row=document.createElement('div');row.className='gd-ag-lab-helpers';row.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;padding:0;border:0';sheetPanel.append(row);
    const field=(parent,label,values,id)=>{const l=document.createElement('label');l.style.cssText='display:flex;align-items:center;gap:5px;font-size:12px';l.append(label);const input=document.createElement(values?'select':'input');input.className='gd-select';input.style.cssText='min-height:32px;height:32px;padding:3px 7px;font-size:12px';input.dataset.agWorkspace=id;
      if(values)for(const [value,name] of values){const o=document.createElement('option');o.value=value;o.textContent=name;input.append(o)}else{input.type='text';input.inputMode='none';input.autocomplete='off';input.maxLength=7;input.dataset.gdKeypad='dimension';input.setAttribute('aria-label',label);input.style.width='90px'}l.append(input);parent.append(l);return input};
    formatInput=field(row,'Paper',[['A4','A4'],['A5','A5'],['A3','A3'],['custom','Custom']],'format');
    orientationInput=field(row,'Orientation',[['landscape','Landscape'],['portrait','Portrait']],'orientation');
    gridInput=field(row,'Grid',[['0','Plain'],['5','5 mm'],['10','10 mm'],['20','20 mm']],'grid');
    const datumDetails=document.createElement('details');datumDetails.style.cssText='margin:4px 0;padding:5px 7px;border:1px solid #dce8e4;border-radius:7px';const datumSummary=document.createElement('summary');datumSummary.textContent='Coordinate reference';datumSummary.style.cssText='font:600 12px Arial,sans-serif;cursor:pointer';datumDetails.append(datumSummary);const datumGroup=document.createElement('div');datumGroup.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:5px 0';datumDetails.append(datumGroup);for(const [key,label] of [['axes','Show axes'],['showOrigin','Show origin'],['graduations','Show graduations'],['coordinates','Point coordinates'],['snapAxes','Snap to axes'],['snapOrigin','Snap to origin'],['snapGrid','Snap to grid'],['snapDirection','Horizontal / vertical snap']]){const l=document.createElement('label');l.className='gd-ag-lab-option';l.style.cssText='font-size:11px;display:flex;align-items:center;gap:4px';const input=document.createElement('input');input.type='checkbox';input.dataset.agDatum=key;input.checked=datumState(st)[key];datumInputs[key]=input;input.onchange=()=>{cancelDraft();st.datum={...datumState(st),[key]:input.checked};changed()};l.append(input,label);datumGroup.append(l)}const datumNote=document.createElement('p');datumNote.style.cssText='margin:3px 0;font-size:11px;color:#536f68';datumNote.textContent='Coordinates in cm; positive y is up. The datum stays fixed as the paper or view changes.';datumDetails.append(datumNote);sheetPanel.append(datumDetails);const intersectionDetails=document.createElement('details');intersectionDetails.style.cssText=datumDetails.style.cssText;const intersectionSummary=document.createElement('summary');intersectionSummary.textContent='Intersections';intersectionSummary.style.cssText=datumSummary.style.cssText;intersectionDetails.append(intersectionSummary);for(const [key,label] of [['snap','Snap to intersections'],['show','Show intersections'],['auto','Create new intersection points automatically']]){const l=document.createElement('label');l.className='gd-ag-lab-option';l.style.cssText='display:flex;gap:5px;align-items:center;font-size:11px;margin:5px 0';const input=document.createElement('input');input.type='checkbox';input.dataset.agIntersection=key;input.checked=labIntersectionSettings(st)[key];intersectionInputs[key]=input;input.onchange=()=>{cancelDraft();st.intersectionOptions={...labIntersectionSettings(st),[key]:input.checked};changed()};l.append(input,label);intersectionDetails.append(l)}const note=document.createElement('p');note.style.cssText=datumNote.style.cssText;note.textContent='Preview markers are not named points. Use Point or Select to define one. Automatic creation applies only to new crossings on the visible sheet.';intersectionDetails.append(note);sheetPanel.append(intersectionDetails);
    customFields=document.createElement('div');customFields.className='gd-ag-lab-helpers';customFields.style.cssText='align-items:center;justify-content:center;gap:6px;padding:0;border:0';row.append(customFields);
    widthInput=field(customFields,'Width (mm)',null,'width');heightInput=field(customFields,'Height (mm)',null,'height');
    formatInput.onchange=()=>{customFields.hidden=formatInput.value!=='custom';customFields.style.display=formatInput.value==='custom'?'flex':'none';orientationInput.disabled=formatInput.value==='custom'};
    const apply=document.createElement('button');apply.type='button';apply.className='gd-btn gd-btn--primary';apply.textContent='Apply';apply.style.cssText='min-height:32px;padding:4px 10px;font-size:13px';apply.dataset.agWorkspace='apply';row.append(apply);
    sheetStatus=document.createElement('p');sheetStatus.className='gd-help';sheetStatus.setAttribute('role','status');sheetStatus.style.cssText='margin:3px 0 0;font-size:11px;text-align:center';sheetPanel.append(sheetStatus);
    apply.onclick=()=>{
      const width=Number(widthInput.value),height=Number(heightInput.value),format=formatInput.value,orientation=orientationInput.value,gridMm=Number(gridInput.value);
      const samePaper=format===ws.format&&(format==='custom'?width===ws.w/4&&height===ws.h/4:orientation===ws.orientation);
      // Grid changes are presentation settings, not requests to crop the board.
      // Keep the original paper and any expanded drawing extent, including on restore.
      if(samePaper){cancelDraft();ws={...ws,gridMm};grid=gridMm>0;st.workspace=fullBoard?boardWorkspace():{...ws};syncSheet();changed();}
      else{
        if(format==='custom'&&(!Number.isFinite(width)||!Number.isFinite(height)||width<50||height<50||width>650||height>650)){sheetStatus.textContent='Enter dimensions between 50 and 650 mm.';return}
        if(!resizeWorkspace({...workspaceSize(format,orientation,width,height),gridMm}))return;
      }
      sheetPanel.hidden=true;expandButton.setAttribute('aria-expanded','false');
    };
    svg.dataset.agFreeWorkspace='1';viewport.addEventListener('tt99-viewport-resize',e=>{if(fullBoard)return;const available=Math.max(120,e.detail.h-toolbar.offsetHeight-hint.offsetHeight-45);availableHeight=available;viewport.style.maxHeight=available+'px';sizeCanvas()});st.workspace={...ws};syncSheet();onChange(clone(st));if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(!svg.isConnected){observer.disconnect();return}sizeCanvas()});observer.observe(viewport)}
  }
  const angleTool=()=>['protractor','square45','square30'].includes(tool);
  const nearest=(p,skip=-1)=>{const a=st.points.map((q,i)=>({i,d:labDist(q,p)})).filter(x=>x.i!==skip).sort((a,b)=>a.d-b.d)[0];return a&&a.d<=tolerance()?a.i:-1};
  function tolerance(){const m=svg.getScreenCTM();/* A small fitted assessment canvas must not magnetically capture a nearby but different construction target. */return m?Math.min(free?42:16,20/Math.hypot(m.a,m.b)):free?20:16}
  const magnetic=(p,exclude=-1)=>{const hit=labSnap(st,p,tolerance(),snap,exclude,placing!==null?gestureSnap:null);if(placing!==null)gestureSnap=['Vertex','Intersection'].includes(hit.kind)?hit:null;if(hit.kind||!free||!snap)return hit;return datumSnap(st,p,Math.min(tolerance(),10/Math.max(.001,screenUnit)))};
  const drawingHit=p=>{if(finePending)return finePending.hit;if(draft?.physicalCompass&&arcMode&&first!==null){const o=st.points[first],hit=magnetic(p),q=labDist(o,hit.p)<1e-7?p:hit.p;if(labDist(o,q)*G.instruments.screenScale(svg)<3)return {p:o,kind:'',needsDirection:true};return {p:exactPolar(...o,aperture,labAngle(o,q)),kind:''}}if(pencilMode&&tool==='point'&&snap){const graduation=utensils.nearGraduation(p);if(graduation)return graduation}if(straightEdgeMode()&&(pencilMode||followInstrumentEdge&&(utensils.hasDrawingEdges()||lockedInstrumentEdge)))return instrumentDrawingHit(p);const provisionalStart=tool==='segment'&&first!==null&&draft&&first>=draft.state.points.length;let hit=magnetic(p,provisionalStart?first:-1);if(first===null)return hit;if(free&&snap&&['segment','ray','line'].includes(tool))hit=datumDirection(st,st.points[first],hit,Math.min(12,5/Math.max(.001,screenUnit)));if(tool==='segment'||tool==='compass'&&!keepOpening&&arcStart===null&&openingPickup===null)hit=labGraduationHit(st,st.points[first],hit,lengthGraduation);return hit};
  function instrumentDrawingHit(p){
   const edge=first===null?utensils.nearMeasuringEdge(p,Math.min(18,10/G.instruments.screenScale(svg))):lockedInstrumentEdge;
   if(!edge||!utensils.hasDrawingEdges())return {p,kind:'',needsEdge:true};
   const v=labSub(edge.b,edge.a),den=labDot(v,v),project=q=>labAt(edge.a,v,labDot(labSub(q,edge.a),v)/den);
   let q=project(p),kind='Instrument edge',index;
   if(snap){
     // A temporary mathematical ray represents only the chosen physical edge.
     // It participates in exact visible intersections without entering saved ink.
     const i=st.points.length,model={...st,points:[...st.points,edge.a],names:[...st.names,'__physical_edge__'],rays:[...st.rays,{i,angle:labAngle(edge.a,edge.b),infinite:true}]};
     const hits=[...st.points.map((p,i)=>({p,kind:'Vertex',i})),...labIntersections(model,{axes:true})].filter(h=>labDist(h.p,project(h.p))<1e-5&&labDist(h.p,p)<=tolerance()).sort((a,b)=>labDist(a.p,p)-labDist(b.p,p));
     if(hits.length){q=hits[0].p.slice();kind=hits[0].kind;index=hits[0].i}
   }
   return {p:q,kind,i:index,edge};
  }
  function drawPositionedCompass({centre,radius,setRadius},mode){
   if(mode==='pickup'){exitTool();compassPickup={anchor:centre.slice(),setRadius};paint();return}
   if(!centre.every(Number.isFinite)||!Number.isFinite(radius)||radius<=0)return;
   exitTool();
   // Borrow the construction engine without changing the ordinary compass's
   // saved opening, mode or sweep direction. The physical utensil owns its pose.
   draft={state:clone(st),aperture,keepOpening,arcMode,arcClockwise,physicalCompass:true};
   tool='compass';arcMode=mode==='arc';openingPickup=null;arcStart=null;hover=null;aperture=radius;keepOpening=true;
   if(arcMode){first=point(centre,{p:centre,kind:''});paint();return}
   place(centre,null,{p:centre,kind:''});exitTool();
  }
  function point(p,resolved=null){const hit=resolved||magnetic(p);const i=hit.kind==='Vertex'&&Number.isInteger(hit.i)&&st.points[hit.i]&&labDist(st.points[hit.i],hit.p)<1e-7?hit.i:st.points.findIndex(q=>labDist(q,hit.p)<.001);if(i>=0)return i;const used=new Set(st.points.map((_,j)=>labPointText(st,j).toUpperCase()));st.points.push(hit.p.slice());let name;do{name=pointName(st.nextName++)}while(st.names.includes(name));st.names.push(name);if(!free||used.has(name.toUpperCase())){let k=0;while(used.has(pointName(k)))k++;const visible=pointName(k);if(visible!==name){st.pointLabels||={};st.pointLabels[name]={text:visible}}}return st.points.length-1}
  function finishGeometry(before){if(constructionSnapshot){const prior=constructionSnapshot;constructionSnapshot=null;if(restoreCompassSettings(prior))tool='select';const count=x=>x.segments.length+x.rays.length+x.circles.length;if(count(st)===count(prior.state)){st=prior.state;aperture=prior.aperture;paint();return}history.push(prior.state);redoHistory=[]}if(free&&before&&labIntersectionSettings(st).auto){for(const {p} of labNewIntersections(st,before,[viewX,viewY,ww,hh]))point(p,{p,kind:'Intersection'})}changed()}
  const beforeGeometry=()=>free&&labIntersectionSettings(st).auto?labIntersections(st):null;
  function changed(){labRayIds(st);const directions=st.rays.map(r=>labRayAngle(st,r));st.rays.forEach((r,i)=>{if(r.referenceArm&&Number.isFinite(directions[i]))r.angle=directions[i]});st.showMeasurements=measure;if(aperture!==null)st.compassOpening={radius:aperture,retained:keepOpening};else delete st.compassOpening;if(fullBoard)st.workspace=boardWorkspace();onChange(clone(st));paint()}
  function el(tag,attrs,txt){if(free&&['line','path','circle','polygon','polyline'].includes(tag)&&attrs['stroke-width']!=null&&attrs['vector-effect']==null){const w=Number(attrs['stroke-width']);attrs={...attrs,'stroke-width':attrs['data-ag-grid']?0.5:w>=9?4:w===3?2:w===1.8?1.5:w===1.2?1:w,'vector-effect':'non-scaling-stroke'};}const x=document.createElementNS(N,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);if(txt!=null)x.textContent=txt;svg.append(x);return x}
  function line(a,b,color='#284d46',w=2.5,dash=''){if(free&&dash&&w===1.8)w=1.25;el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:color,'stroke-width':w,'stroke-linecap':'round','stroke-dasharray':dash})}
  function text(p,t,color='#325a50',size=15){el('text',{x:p[0],y:p[1],fill:color,'font-size':size,'font-family':'Arial,sans-serif','text-anchor':'middle','paint-order':'stroke',stroke:'white','stroke-width':3},t)}
  function circle(p,r,stroke,fill='none',dash=''){el('circle',{cx:p[0],cy:p[1],r,stroke,fill,'stroke-width':2,'stroke-dasharray':dash})}
  let dimBoxes=[],dimLines=[],unplaced=[];
  function dim(a,b,value,color='#325a50',outside=null,preview=false,manualOffset=null,independent=false,key=null){const q=dimensionPlacement(a,b,value,{size:13,offset:independent?30:17,outside,manualOffset,lines:dimLines,occupied:dimBoxes,bounds:[viewX+5,viewY+5,viewX+ww-5,viewY+hh-5]});if(!q){if(!preview){const i=st.points.indexOf(a),j=st.points.indexOf(b);unplaced.push((i>=0&&j>=0?st.names[i]+st.names[j]+': ':'')+value)};return}dimBoxes.push(q.box);const active=key&&selection?.dimensionKey===key,hit=key&&tool==='select'&&!panMode?{'data-ag-dimension-key':key,cursor:'pointer'}:{};if(active)color='#b45309';if(independent){const guide=distanceGuide(a,b,q);el('path',{d:guide,fill:'none',stroke:color,'stroke-width':1.2,'data-ag-distance-guide':'1'});if(Object.keys(hit).length)el('path',{d:guide,fill:'none',stroke:'transparent','stroke-width':12,'vector-effect':'non-scaling-stroke','pointer-events':'stroke',...hit})}el('text',{x:q.p[0],y:q.p[1],fill:color,'font-size':13,'font-family':'Arial,sans-serif','text-anchor':'middle','dominant-baseline':'central',transform:'rotate('+q.angle+' '+q.p.join(' ')+')','data-ag-dimension':'1',...hit,...(Object.keys(hit).length?{'pointer-events':'bounding-box','aria-label':'Edit length '+value}:{})},value)}
  function segment(a,b,color='#285c52',outside=null){line(a,b,color,3);if(measure)dim(a,b,(labDist(a,b)/LAB_UNIT).toFixed(labMeasurementDigits(st))+' cm',color,outside)}
  // Instrument is anchored to the chosen vertex and aligned to a direction
  // selected by the pupil. The triangle edges, not target angles, determine rays.
  function instrument(o,base){
   if(tool==='protractor'){
    G.instruments.protractor(svg,{x:o[0],y:o[1],radius:170,start:base,direction:hand});
   }else drawSquare(svg,o,base,tool,corner,hand);
   if(!finePending)localInstrumentActions(svg,o,tool==='protractor'?'Protractor':(tool==='square45'?[90,45,45]:[90,30,60])[corner]+'° corner',[tool==='protractor'?null:['corner','Change corner','corner',()=>{corner=(corner+1)%3;paint()}],['mirror','Mirror','flip',()=>{hand=-hand;paint()}],['reverse','Rotate 180°','reset',()=>{aligned=mod(aligned+180);paint()}]].filter(Boolean),'agGuidedAction');
  }
  function selectedAngle(o,p,hit=null){
   const a=labAngle(o,p),base=aligned??0,relative=mod(hand*(a-base));
   if(tool==='protractor'){const exact=['Vertex','Intersection','On line','On circle','On arc','Arc endpoint','Fine adjustment'].includes(hit?.kind);return labProtractorDirection(st,base,relative,hand,free,exact?0:angleGraduation)}
   const choices=[0,(tool==='square45'?[90,45,45]:[90,30,60])[corner]];
   // Actual set-square orientation is adjusted below to show the chosen edge.
   const diff=(x,y)=>Math.min(mod(x-y),mod(y-x));return mod(base+hand*choices.reduce((x,y)=>diff(y,relative)<diff(x,relative)?y:x));
  }
  const helpSteps={
   select:['Select an existing point, line, ray or circle.','To mark an angle, select its vertex, choose Mark angle and tap a faint arc.','Choose Measured angle or a custom value in the editor and Apply. To use real-paper-style instruments, open Geometry set.'],
   move:['Select Move.','Drag a vertex; connected marks follow it, but equal sides or right angles may be lost.','Compare the altered shape with the original. Use Undo to restore it.'],
   trace:['Select Trace.','Tap an existing point to switch its trace on or off.','Select Move and drag that point to record its path. Clear traces removes paths without altering geometry.'],
   point:['Select Point.','Touch near an endpoint or crossing. The magnetic highlight shows the exact snap position.','Place the point. You can now join other lines to it.'],
   name:['Select Name point.','Tap a constructed point. Enter the intended letter or name and choose Apply name.','Given points keep their original names. Renaming does not move a point or change its connected geometry.'],
   segment:['Select Ruler.','Tap the starting point.','Touch the ending point, slide to refine the length, and release. A straight segment joins the two points.'],
   ray:['Select Ray.','Tap the origin.','Choose a second point to define the ray, or enter an absolute direction measured anticlockwise from +x.'],
   line:['Select Line.','Tap the first defining point.','Choose a second point or an exact direction. The line extends indefinitely in both directions.'],
   protractor:['Select Draw angle to construct a new ray. To measure existing geometry instead, open Measure and add a protractor.','Tap the vertex, then tap along the reference line to align the zero edge.','Read the graduations from that edge. Touch the required direction and release to draw the ray. For the traditional method, open Geometry set, position its protractor, choose Pencil → Point / pencil mark, mark a graduation, then align a ruler through the vertex and mark and draw a ray.'],
   square45:['Select the 45° set square.','Choose a corner, tap a vertex and align the reference edge. Use Mirror if the instrument faces the wrong way.','Draw along the other edge of the triangle. The tool has two 45° corners and one 90° corner.'],
   square30:['Select the 30°–60° set square.','Choose the appropriate corner, tap a vertex and align the reference edge. Use Mirror if needed.','Draw along the other edge. This instrument has 30°, 60° and 90° corners.'],
   compass:['Select Compass. Tap the centre.','Slide to set the radius using its readout, or snap to an existing point. Release to draw a circle.','Choose Pick up opening to copy a distance from the paper or enter a radius in centimetres. Tap a new centre to transfer the retained radius. Mark intersections with Point.'],
   shade:['Select Shade.','Tap at least three existing vertices in perimeter order.','Choose a colour and apply shading. Use Undo or Remove last region to correct it.'],
   erase:['Select Erase.','Tap the object you want to remove. A point and its attached objects are removed together.','Undo restores the previous construction. Given challenge baselines are protected.']
  };
  function guideGraphic(step){
   // This sample is isolated from pupil work, and is available only in free mode.
   const sample=labEmpty();const A=sample.points[0],B=sample.points[1],C=polar(...A,180,40);
   if(tool==='segment'||tool==='erase'||tool==='point'){
    if(step>=1)sample.points.push(C);
    if((tool==='segment'&&step===2)||tool==='erase'&&step===1)sample.segments.push([0,2]);
    if(tool==='erase'&&step===2)sample.points.pop();
   }else if(tool==='compass'){if(step>=1)sample.circles.push({i:0,r:180});if(step===2){sample.rays.push({i:0,angle:40});sample.points.push(C)}}
   else if(tool==='ray'||tool==='line'){if(step>=1)sample.points.push(C);if(step===2)sample.rays.push({i:0,angle:40,infinite:tool==='line'})}
   else if(step===2)sample.rays.push({i:0,angle:tool==='square45'?45:tool==='square30'?30:40});
   const picture=diagram({type:'diagram',mode:'construct',labDrawing:sample},true);picture.setAttribute('aria-label','Worked example of '+tool);
   picture.style.cssText='width:100%;max-height:230px;display:block';
   if(step>=1&&tool==='segment'){G.instruments.ruler(picture,{x:A[0],y:A[1],width:240,length:6,height:44,tickHeight:23,angle:40,labelSize:11});}
   if(step>=1&&['protractor','square45','square30'].includes(tool)){
    const add=(tag,attrs,content)=>{const e=document.createElementNS(N,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));if(content!=null)e.textContent=content;picture.append(e);return e};
    if(tool==='protractor'){G.instruments.protractor(picture,{x:A[0],y:A[1],radius:170,start:0});}
    else{const a=tool==='square45'?45:30,v=polar(...A,150,0),w=polar(...A,150/Math.cos(a*D),a);add('polygon',{points:[A,v,w].map(p=>p.join(',')).join(' '),fill:'#c5e3da','fill-opacity':.6,stroke:'#458778','stroke-width':2});const p=polar(...A,42,a/2);add('text',{x:p[0],y:p[1]+4,'font-size':15,fill:'#285d51'},a+'°')}
    if(step===2){const p=polar(...A,200,tool==='square45'?45:tool==='square30'?30:40);add('line',{x1:A[0],y1:A[1],x2:p[0],y2:p[1],stroke:'#b77b32','stroke-width':3})}
   }
   return picture;
  }
  let guideKey='';
  function paintGuide(){
   guideButton.setAttribute('aria-expanded',String(guideOpen));guide.hidden=!guideOpen;
   if(fullBoard&&guideOpen&&!panelsHidden&&!helpPanel){helpPanel=geometryPalette(toolbar,'Instrument help',[guide],'calc(100% - 325px)','240px',{collapsible:false,onClose:()=>{guideOpen=false;paint()}})}
   if(helpPanel&&(!guideOpen||panelsHidden||!fullBoard)){box.append(guide);helpPanel.remove();helpPanel=null}
   if(helpPanel)clampGeometryPanel(toolbar,helpPanel);
   const key=[guideOpen,tool,guideStep,free].join(':');if(key===guideKey)return;guideKey=key;
   if(!guideOpen){guide.replaceChildren();return}
   const steps=helpSteps[tool],header=document.createElement('strong');header.textContent=controls.find(c=>c[0]===tool)?.[2]||'Using the tool';
   const body=document.createElement('div');body.className='gd-ag-guide-body';
   const list=document.createElement('ol');steps.forEach((t,i)=>{const li=document.createElement('li');li.textContent=t;if(free&&i===guideStep)li.className='is-current';list.append(li)});body.append(list);
   if(free){const demo=document.createElement('div');demo.className='gd-ag-guide-example';demo.append(guideGraphic(guideStep));const nav=document.createElement('div');nav.className='gd-row';const prev=document.createElement('button'),next=document.createElement('button'),read=document.createElement('span');for(const b of [prev,next]){b.className='gd-btn';b.type='button'}prev.textContent='Previous';prev.disabled=guideStep===0;prev.onclick=()=>{guideStep--;paintGuide()};next.textContent=guideStep===2?'Replay':'Next step';next.onclick=()=>{guideStep=(guideStep+1)%3;paintGuide()};read.textContent='Step '+(guideStep+1)+' / 3';nav.append(prev,read,next);demo.append(nav);body.append(demo)}
   guide.replaceChildren(header,body);
  }
  function paint(){
   precisionInput.value=String(labMeasurementDigits(st));
   // A ghost sector is valid only while its selected vertex and visible arms remain available.
   if(anglePicking!==null&&(tool!=='select'||selection?.kind!=='points'||selection.index!==anglePicking||!labAngleSectors(st,anglePicking).length))anglePicking=null;if(selection?.kind!=='points'&&!notationMode)manualAngle=false;if(anglePicking===null){angleArmMode=false;pickedArms=[]}
   regionBar.hidden=tool!=='shade';regionBar.style.display=tool==='shade'?'flex':'none';shadeModeButton.textContent=shadeMode==='region'?'By enclosed region':'By vertices';applyRegion.hidden=clearRegion.hidden=shadeMode!=='vertices';applyRegion.disabled=!validRegion(st.points,regionPick);removeRegion.disabled=!st.regions.length;colourButtons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===regionColour));b.style.outline=i===regionColour?'2px solid #263e43':'none'});
   if(panButton){panButton.setAttribute('aria-pressed',String(panMode));panButton.classList.toggle('gd-btn--primary',panMode);svg.style.cursor=panMode?'grab':''}if(resetViewButton)resetViewButton.hidden=Math.abs(viewX)+Math.abs(viewY)<1e-8;
   fineLabel.hidden=panMode||!((tool==='protractor'&&angleGraduation>0)||(lengthGraduation>0&&(tool==='segment'||tool==='compass'&&!keepOpening&&arcStart===null&&openingPickup===null)));fineInput.checked=fineMode;angleGraduationLabel.hidden=panMode||tool!=='protractor';angleGraduationInput.value=String(angleGraduation);graduationLabel.hidden=panMode||!(tool==='segment'||tool==='compass'&&!keepOpening&&arcStart===null&&openingPickup===null);graduationInput.value=String(lengthGraduation);openingButton.hidden=tool!=='compass'||!!draft?.physicalCompass;openingButton.disabled=aperture===null;openingButton.setAttribute('aria-pressed',String(keepOpening));openingButton.querySelector('span').textContent=keepOpening?'Change opening':'Keep opening';openingButton.title=aperture===null?'Choose an opening':(keepOpening?'Retained: ':'Previous opening: ')+(aperture/LAB_UNIT).toFixed(labMeasurementDigits(st))+' cm';pickupButton.hidden=tool!=='compass'||!!draft?.physicalCompass;pickupButton.disabled=false;openingEntry.hidden=tool!=='compass'||openingPickup===null;openingEntry.style.display=openingEntry.hidden?'none':'flex';pickupButton.setAttribute('aria-expanded',String(!openingEntry.hidden));pickupButton.setAttribute('aria-pressed',String(openingPickup!==null));pickupButton.querySelector('span').textContent=openingPickup!==null?'Cancel pickup':'Pick up opening';arcButton.hidden=tool!=='compass'||!!draft?.physicalCompass;arcButton.querySelector('span').textContent=arcMode?'Arc':'Full circle';arcButton.setAttribute('aria-pressed',String(arcMode));arcDirection.hidden=tool!=='compass'||!arcMode||!!draft?.physicalCompass;arcDirection.querySelector('span').textContent=arcClockwise?'Clockwise':'Anticlockwise';
   notationBar.hidden=!(tool==='select'&&(notationMode||labelPlacement));notationBar.style.display=notationBar.hidden?'none':'flex';notationSelect.hidden=parallelSelect.hidden=symmetryMark.hidden=selection?.kind!=='segments';const lineMarks=selection?.kind==='segments'?labLineMarks(st,segmentAt(selection.index)):{equal:0,parallel:0,symmetry:false};notationSelect.value=lineMarks.equal?'equal'+lineMarks.equal:'';parallelSelect.value=String(lineMarks.parallel);symmetryMark.textContent=lineMarks.symmetry?'Remove symmetry mark':'Mark symmetry axis';symmetryMark.setAttribute('aria-pressed',String(lineMarks.symmetry));angleSelect.value=notationMode;cancelNotation.hidden=!notationMode;labelCancel.hidden=!labelPlacement;cancelAnglePick.hidden=anglePicking===null;chooseDirections.hidden=anglePicking===null;chooseDirections.textContent=angleArmMode?'Show all sectors':'Choose two arms';anglePickStatus.hidden=anglePicking===null;resetArms.hidden=anglePicking===null||!angleArmMode||!pickedArms.length;anglePickStatus.textContent=angleArmMode?(pickedArms.length<2?pickedArms.length+'/2 arms selected · Tap '+(pickedArms.length?'the second':'the first')+' line or ray direction.':'2/2 arms selected · Tap inside either angular region or choose a side below.'):'Tap a preview arc, or choose two arms for a specific angle.';const sides=angleArmMode&&pickedArms.length===2?currentSectors():[];sideButtons.forEach((b,i)=>{const q=sides[i];b.hidden=!q;if(q){b.textContent=Math.abs(q.sweep-180)<.01?(i===0?'Side 1':'Side 2'):q.sweep>180?'Reflex side':'Smaller side';b.setAttribute('aria-label','Mark '+b.textContent);b.onpointerenter=()=>{hover=polar(...st.points[anglePicking],60/G.instruments.screenScale(svg),q.from+q.sweep/2);paint()};b.onpointerleave=()=>{hover=null;paint()}}});
   const selected=selection&&(selection.kind==='segments'?segmentAt(selection.index):st[selection.kind]?.[selection.index]);
   rayControls.style.display=free&&!utensils.isOpen()&&['ray','line'].includes(tool)&&!panMode?'flex':'none';rayCommit.textContent=tool==='line'?'Draw line':'Draw ray';rayModeInput.setAttribute('aria-label',tool==='line'?'Line definition':'Ray definition');rayModeInput.value=rayMode;rayAngleInput.hidden=rayCommit.hidden=rayMode!=='absolute';rayCommit.disabled=first===null||!Number.isFinite(rayAngleValue());
   rayStatus.textContent=rayMode==='absolute'?(first===null?'Select an origin, then enter a direction.':'Direction in degrees, anticlockwise from +x.'):(first===null?'Select or place the origin.':'Select or place the second point.');
   rayDefinitionText.hidden=!(tool==='select'&&selection?.kind==='rays'&&selected&&!panMode);
   if(!rayDefinitionText.hidden){const d=labRayDefinition(st,selected);const name=n=>labPointText(st,st.names.indexOf(n));const noun=selected.infinite?'Line':'Ray';rayDefinitionText.textContent=d.kind==='through-point'?noun+' '+name(d.origin)+' through '+name(d.reference):d.kind==='relative-object'?noun+' at '+(Math.round(d.offset*100)/100)+'° from its reference '+(d.referenceArm.kind==='ray'?'straight object':'segment'):d.kind==='relative-angle'?noun+' at '+(Math.round(d.offset*100)/100)+'° from '+name(d.origin)+name(d.reference):noun+' through '+name(d.origin)+' · '+(Math.round(d.angle*100)/100)+'° from +x'}
   styleBar.hidden=!(free&&!panMode&&(tool==='select'&&selected||Object.hasOwn(newStyles,tool)));styleBar.style.display=styleBar.hidden?'none':'flex';visibleInput.checked=st.showConstruction!==false;const selectedPoint=!!selected&&selection.kind==='points';styleButtons.forEach(b=>b.hidden=selectedPoint||!free&&selection?.kind==='segments'&&selected&&labGivenSegment(st,selected));pointTrace.hidden=!selectedPoint||!motion;if(selectedPoint){styleText.textContent='Point '+labPointText(st,selection.index);pointTrace.setAttribute('aria-pressed',String(!!st.traceNames?.includes(st.names[selection.index])));pointTrace.querySelector('span').textContent=st.traceNames?.includes(st.names[selection.index])?'Stop tracing':'Trace point'}else if(selected){styleText.textContent=(selection.kind==='circles'&&isLabArc(selected)?'Arc':({segments:'Segment',rays:selected.infinite?'Line':'Ray',circles:'Circle'})[selection.kind])+' style';styleButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(labConstruction(st,selection.kind,selected)===Boolean(i))))}else if(Object.hasOwn(newStyles,tool)){styleText.textContent='New '+({segment:'segment',ray:'ray',line:'line',compass:'circle'})[tool];styleButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(newStyles[tool]===Boolean(i))))}
   {
     const contextual=!!selected&&tool==='select'&&!panMode&&!labelPlacement;const directDimension=!!selection?.dimensionKey,directMark=selection?.markFamily;
     const destination=contextual?menuBody:styleBar;
     const titleDestination=contextual?menuTitle:styleBar;if(styleText.parentNode!==titleDestination)titleDestination.append(styleText);
     for(const node of [...styleButtons,pointTrace,notationSelect,parallelSelect,symmetryMark])if(node.parentNode!==destination)destination.append(node);
     for(const node of [angleSelect,angleLabelSelect,angleLabelInput]){const dest=contextual&&selectedPoint?menuBody:notationBar;if(node.parentNode!==dest)dest.append(node)}
     const showManual=false;angleSelect.hidden=!showManual;angleLabelSelect.hidden=!showManual;angleLabelInput.hidden=!showManual||angleLabelSelect.value!=='custom';
     const d=selectedDimension(),entry=d?st.dimensionLabels?.[d.key]:null;dimensionSelect.hidden=!(contextual&&d);dimensionSelect.value=entry?.mode||'auto';dimensionInput.value=entry?.text||'';dimensionInput.hidden=dimensionApply.hidden=dimensionSelect.hidden||dimensionSelect.value!=='custom';dimensionMove.hidden=dimensionSelect.hidden||!selectedDimension()?.value;dimensionReset.hidden=dimensionSelect.hidden||!entry?.offset;dimensionRemove.hidden=!(contextual&&directDimension&&d?.value);
     chooseAngle.hidden=!(contextual&&selectedPoint&&labAngleSectors(st,selection.index).length);labelEdit.hidden=!(contextual&&selectedPoint&&(free||selection.index>=(st.givenCount||2)));const editing=contextual&&selectedPoint&&pointEditor===st.names[selection.index];labelEdit.setAttribute('aria-expanded',String(editing));for(const node of [labelInput,labelApply,labelMove,labelReset,labelStatus])node.hidden=!editing;if(!editing)freeRename.close();
     const marks=selectedPoint?(st.angleNotation||[]).map((m,i)=>({m,i})).filter(({m})=>m.names[1]===st.names[selection.index]):[];if(!marks.some(x=>x.i===angleEditor))angleEditor=null;const markCaption=m=>{const data=labAngleAnnotation(st,m),suffix=data?.angle>180?' (reflex)':Math.abs((data?.angle??0)-180)<.01?' (straight)':'';return (m.names.every(n=>n!==null)?'∠'+m.names.map(n=>labPointText(st,st.names.indexOf(n))).join(''):'Angle at '+labPointText(st,st.names.indexOf(m.names[1])))+suffix+(m.names.includes(null)&&data?' · '+Math.round(data.from)+'° direction':'')};const markKey=JSON.stringify(marks.map(({m,i})=>[i,markCaption(m)]));if(angleExisting.dataset.key!==markKey){angleExisting.dataset.key=markKey;angleExisting.replaceChildren();for(const [v,l] of [['','Edit angle…'],...marks.map(({m,i})=>[String(i),markCaption(m)])]){const o=document.createElement('option');o.value=v;o.textContent=l;angleExisting.append(o)}}angleExisting.value=angleEditor===null?'':String(angleEditor);const page=contextual&&directMark?'line-mark':contextual&&directDimension?'dimension':contextual&&selectedPoint?(anglePicking!==null?'pick-angle':currentAngle()?'angle':editing?'point-label':'root'):'root';localStyle.dataset.agSelectionPage=page;menuBack.hidden=page==='root'||page==='dimension'||page==='line-mark';if(page!=='root')styleText.textContent=page==='angle'?'Edit angle':page==='point-label'?'Point label':'Mark angle';const root=page==='root';distanceSelect.hidden=!(contextual&&selectedPoint&&root&&st.points.length>1);if(!distanceSelect.hidden){const opts=st.names.filter((_,i)=>i!==selection.index);const key=JSON.stringify(opts.map(n=>[n,labPointText(st,st.names.indexOf(n))]));if(distanceSelect.dataset.key!==key){distanceSelect.dataset.key=key;distanceSelect.replaceChildren();for(const [v,l] of [['','Measure distance to…'],...opts.map(n=>[n,labPointText(st,st.names.indexOf(n))])]){const o=document.createElement('option');o.value=v;o.textContent=l;distanceSelect.append(o)}}distanceSelect.value=distancePair?.[0]===st.names[selection.index]?distancePair[1]:''}if(!root&&selectedPoint&&!directDimension)dimensionSelect.hidden=dimensionInput.hidden=dimensionApply.hidden=dimensionMove.hidden=dimensionReset.hidden=true;chooseAngle.hidden=chooseAngle.hidden||!root;labelEdit.hidden=labelEdit.hidden||!root;pointTrace.hidden=pointTrace.hidden||!root;angleExisting.hidden=!(contextual&&marks.length&&(root||page==='angle'));angleEditBox.style.display=page==='angle'?'flex':'none';editText.hidden=editMode.value!=='custom';
     styleBar.style.display=!contextual&&!styleBar.hidden?'flex':'none';
     localStyle.style.display=contextual?'flex':'none';
     for(const b of inkButtons){b.hidden=!contextual||selectedPoint||!free&&selection?.kind==='segments'&&selected&&labGivenSegment(st,selected);const active=!!selected&&!selectedPoint&&(labInk(st,selection.kind,selected)||null)===LAB_INK[b.dataset.agInk];b.setAttribute('aria-pressed',String(active));b.style.outline=active?'2px solid #325a50':'none'}
     lineMarkRemove.hidden=!(contextual&&directMark);
     if(contextual&&directMark){styleText.textContent=directMark==='equal'?'Equal-length mark':'Parallel mark';for(const node of [...styleButtons,...inkButtons,symmetryMark,rayDefinitionText,pointTrace,dimensionSelect,dimensionInput,dimensionApply,dimensionMove,dimensionReset,dimensionRemove])node.hidden=true;notationSelect.hidden=directMark!=='equal';parallelSelect.hidden=directMark!=='parallel'}
     if(contextual&&directDimension){styleText.textContent='Length '+d.edge.map(i=>labPointText(st,i)).join('–');for(const node of [...styleButtons,...inkButtons,notationSelect,parallelSelect,symmetryMark,rayDefinitionText,pointTrace])node.hidden=true}
     if(contextual){
       const anchor=directDimension?selectionAnchor:selectedPoint?st.points[selection.index]:selectionAnchor;
       const matrix=svg.getScreenCTM(),v=menuHost.getBoundingClientRect();
       localStyle.style.maxWidth=Math.max(0,menuHost.clientWidth-12)+'px';localStyle.style.maxHeight=Math.max(0,menuHost.clientHeight-12)+'px';
       if(menuPosition){menuPosition=positionMenu(menuPosition.x,menuPosition.y)}else if(anchor&&matrix){
         const p=new DOMPoint(...anchor).matrixTransform(matrix),x=p.x-v.left-menuHost.clientLeft,y=p.y-v.top-menuHost.clientTop,w=localStyle.offsetWidth,h=localStyle.offsetHeight;
         if(x<0||y<0||x>menuHost.clientWidth||y>menuHost.clientHeight)localStyle.style.display='none';
         else{const clearance=anglePicking!==null?100:18,right=x+clearance,left=x-w-clearance;if(right+w<=menuHost.clientWidth-6)positionMenu(right,y-24);else if(left>=6)positionMenu(left,y-24);else positionMenu(x-w/2,y-h-clearance>=6?y-h-clearance:y+clearance)}
       }else localStyle.style.display='none';
     }
   }
   paintGuide();cornerButton.hidden=!tool.startsWith('square')||aligned!==null;const flip=toolbar.querySelector('[data-ag-flip]');flip.hidden=true;rotateButton.hidden=true;
   movementInput.checked=motion;const clearTrace=toolbar.querySelector('[data-ag-tool="clear-traces"]');if(clearTrace)clearTrace.hidden=!motion;buttons.forEach(([id,b])=>{b.hidden=digitalConstructionTools.has(id)&&utensils.isOpen()||['move','trace'].includes(id)&&!motion;if(id==='select')b.querySelector('span').textContent=utensils.isOpen()?'Inspect':'Select';const active=!panMode&&id===tool&&(id!=='select'||!utensils.isOpen()||inspectOnly||!!selection||!!labelPlacement||anglePicking!==null);b.classList.toggle('gd-btn--primary',active);b.setAttribute('aria-pressed',String(active))});undoButton.disabled=!draft&&boardPointer()===null&&history.length===0;redoButton.disabled=!!draft||boardPointer()!==null||redoHistory.length===0;if(cancelToolButton)cancelToolButton.hidden=tool==='select'&&!panMode;
   svg.replaceChildren();dimLines=labLines(st).map(l=>[l.infinite?labAt(l.a,l.v,-1200):l.a,l.ray?labAt(l.a,l.v,1200):l.b]);const annotationPlan=labAnnotationPlan(st,free?[ws.x||0,ws.y||0,(ws.x||0)+ws.w,(ws.y||0)+ws.h]:[0,0,800,400]);dimBoxes=annotationPlan.boxes.slice();unplaced=[];el('rect',{x:viewX,y:viewY,width:ww,height:hh,fill:'#fff'});
   if(grid&&fullBoard){const step=ws.gridMm*4,defs=el('defs',{}),pattern=document.createElementNS(N,'pattern');pattern.setAttribute('id','ag-full-grid');pattern.setAttribute('width',step);pattern.setAttribute('height',step);pattern.setAttribute('patternUnits','userSpaceOnUse');pattern.setAttribute('x',datumState(st).origin[0]);pattern.setAttribute('y',datumState(st).origin[1]);const path=document.createElementNS(N,'path');path.setAttribute('d','M '+step+' 0 H 0 V '+step);path.setAttribute('fill','none');path.setAttribute('stroke','#e1ebe6');path.setAttribute('stroke-width',String(.5/G.instruments.screenScale(svg)));pattern.append(path);defs.append(pattern);el('rect',{x:viewX,y:viewY,width:ww,height:hh,fill:'url(#ag-full-grid)','data-ag-grid':'1'})}else if(grid){const step=free?ws.gridMm*4:40;for(let x=datumGridStart(viewX,free?datumState(st).origin[0]:20,step);x<viewX+ww;x+=step)el('line',{x1:x,y1:free?viewY:viewY+22,x2:x,y2:free?viewY+hh:viewY+hh-18,stroke:'#e1ebe6','stroke-width':1,'data-ag-grid':'1'});for(let y=datumGridStart(viewY,free?datumState(st).origin[1]:22,step);y<viewY+hh;y+=step)el('line',{x1:free?viewX:viewX+20,y1:y,x2:free?viewX+ww:viewX+ww-20,y2:y,stroke:'#e1ebe6','stroke-width':1,'data-ag-grid':'1'})}
   if(free)datumGraphic(st,[viewX,viewY,ww,hh],el);
   if(free&&['ray','line'].includes(tool)&&rayMode==='absolute'&&first!==null&&Number.isFinite(rayAngleValue())&&!panMode){const o=st.points[first];line(...labStraightEnds(o,mod(rayAngleValue()),[viewX,viewY,ww,hh],tool==='line'),'#b77b32',2,'5 4')}
   if(free)for(const trail of Object.values(st.traces||{}))for(const points of traceParts(trail)){el('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#b56d2c','stroke-width':2,'stroke-dasharray':'4 3','data-ag-trace':'1'})}
   for(const region of labRegionShapes(st)){const attrs={fill:REGION_COLOURS[region.colour]||REGION_COLOURS[0],'fill-opacity':.32,stroke:'none','data-ag-region':'1'};if(region.circle)el('circle',{...attrs,cx:region.circle.p[0],cy:region.circle.p[1],r:region.circle.r});else if(region.path)el('path',{...attrs,d:region.path,'fill-rule':'evenodd'});else el('polygon',{...attrs,points:region.points.map(p=>p.join(',')).join(' ')})}
   if(tool==='shade'&&regionPick.length>=2)el('polygon',{points:regionPick.map(i=>st.points[i].join(',')).join(' '),fill:validRegion(st.points,regionPick)?REGION_COLOURS[regionColour]:'none','fill-opacity':.15,stroke:REGION_COLOURS[regionColour],'stroke-width':2,'stroke-dasharray':'5 4'});
   if(st.givenCircle)el('circle',{cx:st.givenCircle.o[0],cy:st.givenCircle.o[1],r:st.givenCircle.r,fill:'none',stroke:'#283f3a','stroke-width':2,'data-ag-given-circle':'1'});
   for(const [k,c] of st.circles.entries())if(labVisible(st,'circles',c)){const cons=labConstruction(st,'circles',c);const color=labInk(st,'circles',c)||(cons?'#a97830':'#285c52');if(selection?.kind==='circles'&&selection.index===k){if(isLabArc(c))el('path',{d:labArcPath(st.points[c.i],c),fill:'none',stroke:'#e6ad55','stroke-opacity':.5,'stroke-width':9});else el('circle',{cx:st.points[c.i][0],cy:st.points[c.i][1],r:c.r,fill:'none',stroke:'#f5d49e','stroke-width':9})}if(isLabArc(c))el('path',{d:labArcPath(st.points[c.i],c),fill:'none',stroke:color,'stroke-width':cons?1.8:3,'stroke-dasharray':cons?'5 4':'','data-ag-compass-arc':'1'});else circle(st.points[c.i],c.r,color,'none',cons?'5 4':'')}
   for(const [k,r] of st.rays.entries())if(labVisible(st,'rays',r)){const cons=labConstruction(st,'rays',r);if(selection?.kind==='rays'&&selection.index===k)line(...labStraightEnds(st.points[r.i],labRayAngle(st,r),[viewX,viewY,ww,hh],r.infinite),'#f5d49e',9);line(...labStraightEnds(st.points[r.i],labRayAngle(st,r),[viewX,viewY,ww,hh],r.infinite),labInk(st,'rays',r)||'#63978a',cons?1.8:3,cons?'7 5':'')}
   if(st.given!==false&&st.points.length>=2){if(selection?.kind==='segments'&&selection.index===-1&&!selection.markFamily)line(st.points[0],st.points[1],'#f5d49e',9);line(st.points[0],st.points[1],'#283f3a',4);if(!st.givenCircle&&task?.type!=='build-copy-angle'&&!externalPointChallenge(task?.type))dim(st.points[0],st.points[1],'6 cm','#325a50',[460,360])}
   for(const [k,edge] of st.segments.entries()){if(!labVisible(st,'segments',edge))continue;const [i,j]=edge,cons=labConstruction(st,'segments',edge),given=labGivenSegment(st,edge),color=given?'#283f3a':labInk(st,'segments',edge)||(cons?'#a97830':'#285c52');if(selection?.kind==='segments'&&!selection.dimensionKey&&!selection.markFamily&&selection.index===k)line(st.points[i],st.points[j],'#f5d49e',9);line(st.points[i],st.points[j],color,given?4:cons?1.8:3,cons&&!given?'5 4':'');const value=labDimensionText(st,i,j,!given&&!cons&&measure);if(value)dim(st.points[i],st.points[j],value,color,labOutside(st,i,j),false,st.dimensionLabels?.[labStyleKey(st,i,j)]?.offset,false,labStyleKey(st,i,j))}
   for(const d of labIndependentDimensions(st)){const [i,j]=d.ids;dim(st.points[i],st.points[j],d.value,'#325a50',null,false,d.offset,true,d.key)}
   annotationPlan.renderNotation((d,k,m,mark)=>{const index=m?st.angleNotation.indexOf(m):-1,active=tool==='select'&&(index>=0&&angleEditor===index&&selection?.kind==='points'||mark&&selection?.markFamily===mark.family&&selection.kind==='segments'&&labStyleKey(st,...segmentAt(selection.index))===mark.key);el('path',{d,fill:'none',stroke:active?'#b45309':'#287f6c','stroke-width':active?3:1.8,'stroke-dasharray':k==='symmetry'?'8 4 2 4':'','data-ag-notation':k});if(tool==='select'&&!panMode&&index>=0)el('path',{d,fill:'none',stroke:'transparent','stroke-width':14,'vector-effect':'non-scaling-stroke','pointer-events':'stroke','data-ag-angle-annotation':index,cursor:'pointer','aria-label':'Edit angle mark'});if(tool==='select'&&!panMode&&mark)el('path',{d,fill:'none',stroke:'transparent','stroke-width':10,'vector-effect':'non-scaling-stroke','pointer-events':'stroke','data-ag-line-mark-key':mark.key,'data-ag-line-mark-family':mark.family,cursor:'pointer','aria-label':mark.family==='equal'?'Edit equal-length mark':'Edit parallel mark'})},(p,v,m)=>{const index=st.angleNotation.indexOf(m),active=tool==='select'&&angleEditor===index&&selection?.kind==='points';el('text',{x:p[0],y:p[1],fill:active?'#b45309':'#325a50','font-size':13,'text-anchor':'middle','dominant-baseline':'central','paint-order':'stroke',stroke:'#fff','stroke-width':3,'data-ag-annotation-value':'1',...(tool==='select'&&!panMode?{'data-ag-angle-annotation':index,'pointer-events':'bounding-box',cursor:'pointer','aria-label':'Edit angle '+v}:{})},v)});
   if(free&&labIntersectionSettings(st).show){const scale=G.instruments.screenScale(svg);for(const {p} of labIntersections(st,{axes:true}))if(!st.points.some(q=>labDist(q,p)<.001)&&p[0]>=viewX&&p[0]<=viewX+ww&&p[1]>=viewY&&p[1]<=viewY+hh)el('circle',{cx:p[0],cy:p[1],r:4/scale,fill:'white',stroke:'#b77925','stroke-width':1.5,'vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-intersection-preview':'1'})}
   if(anglePicking!==null&&!panMode){
     const o=st.points[anglePicking],scale=G.instruments.screenScale(svg),sectors=currentSectors();
     if(o&&angleArmMode)labAngleArms(st,anglePicking).forEach((a,i)=>{const p=polar(...o,54/scale,a.angle),chosen=pickedArms.includes(i);if(pickedArms.length===2&&!chosen)return;el('line',{x1:o[0],y1:o[1],x2:p[0],y2:p[1],stroke:chosen?'#16796e':'#a0bcb6','stroke-width':chosen?4:2,'vector-effect':'non-scaling-stroke','pointer-events':'none',...(chosen?{'data-ag-selected-arm':i}:{})});el('circle',{cx:p[0],cy:p[1],r:chosen?7/scale:9/scale,fill:chosen?'#16796e':'white',stroke:'#16796e','stroke-width':2,'vector-effect':'non-scaling-stroke','data-ag-direction-choice':i,cursor:'pointer','aria-label':'Choose direction '+(i+1)})});
     if(o)sectors.forEach((sector,i)=>{const preview=labSectorPreview(sectors,i),r=preview.radius/scale,a=polar(...o,r,preview.from),b=polar(...o,r,preview.from+preview.sweep),path='M '+a.join(' ')+' A '+r+' '+r+' 0 '+(preview.sweep>180?1:0)+' 0 '+b.join(' '),hit=hover&&(angleArmMode&&pickedArms.length===2?labDist(hover,o)*scale>12&&mod(labAngle(o,hover)-sector.from)<sector.sweep:Math.abs(labDist(hover,o)*scale-preview.radius)<=10&&mod(labAngle(o,hover)-preview.from)<=preview.sweep);if(hit&&angleArmMode&&pickedArms.length===2){const p=polar(...o,r,sector.from),q=polar(...o,r,sector.from+sector.sweep);el('path',{d:'M '+o.join(' ')+' L '+p.join(' ')+' A '+r+' '+r+' 0 '+(sector.sweep>180?1:0)+' 0 '+q.join(' ')+' Z',fill:'#168c79','fill-opacity':.16,stroke:'none','pointer-events':'none','data-ag-angle-region-preview':i})}if(hit&&sector.sweep>180&&sectors.length>2){const p=polar(...o,r,sector.from),q=polar(...o,r,sector.from+sector.sweep);el('path',{d:'M '+p.join(' ')+' A '+r+' '+r+' 0 1 0 '+q.join(' '),fill:'none',stroke:'#16796e','stroke-width':2,'vector-effect':'non-scaling-stroke','pointer-events':'none'})}
       el('path',{d:path,fill:'none',stroke:hit?'#16796e':'#86aaa3','stroke-width':hit?3:2,'stroke-dasharray':hit?'':'4 3','vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-ghost-angle':i});
       el('path',{d:path,fill:'none',stroke:'transparent','stroke-width':20,'vector-effect':'non-scaling-stroke','pointer-events':'stroke','data-ag-angle-choice':i,cursor:'pointer','aria-label':'Choose '+(sector.sweep>180?'reflex ':'')+labSectorCaption(st,sector)});
     });
   }
   if(notationMode&&notationVertex!==null){const o=st.points[notationVertex];if(o){circle(o,12,'#b45309','none');for(const i of notationPick)line(o,st.points[i],'#b45309',3);if(hover){const i=nearest(hover);if(i>=0&&i!==notationVertex&&!notationPick.includes(i))line(o,st.points[i],'#b45309',2,'4 3')}}}
   annotationPlan.renderAutomatic((d,p,v)=>{el('path',{d,fill:'none',stroke:'#287f6c','stroke-width':1.8,'data-ag-angle-mark':'1'});el('text',{x:p[0],y:p[1],fill:'#325a50','font-size':12,'text-anchor':'middle','dominant-baseline':'central','paint-order':'stroke',stroke:'#fff','stroke-width':3,'data-ag-angle-value':'1'},v)});
    if(!panMode&&angleTool()&&first!==null){if(aligned!==null)instrument(st.points[first],aligned);else if(free)localInstrumentActions(svg,st.points[first],'Choose reference',[['datum-x','Use +x','line',()=>{aligned=0;referenceDatum=true;hover=null;paint()}],['datum-y','Use +y','line',()=>{aligned=90;referenceDatum=true;hover=null;paint()}]],'agGuidedAction')}
   if(!panMode&&hover&&!(free&&['ray','line'].includes(tool)&&rayMode==='absolute'&&first!==null)){const hit=drawingHit(hover),p=hit.p;
    if(tool==='compass'&&openingPickup===null&&!arcMode&&keepOpening&&aperture!==null&&first===null){circle(p,aperture,'#b77b32');circle(p,4,'#b77b32','#fff')}
    if(tool==='compass'&&openingPickup!==null){const i=nearest(hover,openingPickup);if(i>=0){circle(st.points[i],8/G.instruments.screenScale(svg),'#b77b32','none');if(openingPickup>=0)line(st.points[openingPickup],st.points[i],'#b77b32',2,'4 3')}}
    if(first!==null){const a=st.points[first];
     if(angleTool()&&aligned!==null){const v=selectedAngle(a,p,hit);line(a,polar(...a,190,v),'#b77b32',3);{const sweep=mod(hand*(v-aligned)),value=tool==='protractor'&&angleGraduation===.01?sweep.toFixed(2)+'°':labAngleText(st,sweep);const q=angleLabelPlacement(a,38,aligned,hand*sweep,value,13,65);text(q.p,value,'#996221',q.size)}}
     else if(tool==='compass'){const r=arcMode&&(arcStart!==null||keepOpening)&&aperture!==null?aperture:labDist(a,p);if(r>1&&!draft?.physicalCompass){const q=polar(...a,r,labAngle(a,p));if(arcMode&&arcStart!==null){const sweep=arcSweep(a,p);if(Math.abs(sweep)>.01)el('path',{d:labArcPath(a,{r,start:arcStart,sweep}),fill:'none',stroke:'#b77b32','stroke-width':2,'data-ag-arc-preview':'1'})}else circle(a,r,'#b77b32');line(a,q,'#b77b32',1.5);dim(a,q,'r = '+labLengthText(st,r,Math.max(labMeasurementDigits(st),lengthGraduation===.01?2:1)),'#996221',null,true)}}
     else if(tool==='segment'){const len=labDist(a,p);if(len>1){if(!pencilMode&&!lockedInstrumentEdge){const mm=Math.ceil(len/(LAB_UNIT/10)-1e-9)+5,cm=mm/10;G.instruments.ruler(svg,{x:a[0],y:a[1],width:mm*(LAB_UNIT/10),length:cm,height:44,tickHeight:23,angle:labAngle(a,p),labelSize:11});}line(a,p,'#b77b32',2,'5 4');if(measure)dim(a,p,labLengthText(st,len,Math.max(labMeasurementDigits(st),lengthGraduation===.01?2:1)),'#996221',polar(...a,70,labAngle(a,p)+90),true)}}else if(tool==='line'&&labDist(a,p)>1e-8)line(...labStraightEnds(a,labAngle(a,p),[viewX,viewY,ww,hh],true),'#b77b32',2,'5 4');else if(tool==='ray'||angleTool())line(a,p,'#b77b32',2,'5 4');
    }
    if(placing!==null&&openingPickup===null&&(tool==='point'||first===null)&&!hit.kind){const u=1/G.instruments.screenScale(svg);el('circle',{cx:p[0],cy:p[1],r:4*u,fill:'#b77b32',stroke:'#fff','stroke-width':1.5,'vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-placement-preview':'1'})}
    if(hit.kind&&openingPickup===null){const u=1/G.instruments.screenScale(svg);for(const [radius,fill] of [[10,'#d5eee5'],[3,'#2e9982']])el('circle',{cx:p[0],cy:p[1],r:radius*u,fill,stroke:'#2e9982','stroke-width':1.5,'vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-snap-cue':hit.kind});el('text',{x:p[0],y:p[1]-15*u,fill:'#287b69','font-size':12*u,'text-anchor':'middle','paint-order':'stroke',stroke:'white','stroke-width':2*u,'pointer-events':'none','data-ag-snap-caption':'1'},hit.kind==='Graduation'?hit.lengthCm.toFixed(Math.max(labMeasurementDigits(st),lengthGraduation===.01?2:1))+' cm · graduation':hit.kind)}
   }
   if(tool==='compass'&&openingPickup!==null&&openingPickup>=0&&st.points[openingPickup])circle(st.points[openingPickup],10/G.instruments.screenScale(svg),'#b77b32','none');
   st.points.forEach((p,i)=>{if(motion&&st.traceNames?.includes(st.names[i]))circle(p,10,'#b56d2c','none');if(regionPick.includes(i))circle(p,11,REGION_COLOURS[regionColour],'none');if(selection?.kind==='points'&&!selection.dimensionKey&&selection.index===i)el('circle',{cx:p[0],cy:p[1],r:13/G.instruments.screenScale(svg),fill:'none',stroke:'#b45309','stroke-width':2,'vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-selection-halo':'1'});el('circle',{cx:p[0],cy:p[1],r:i===first?6:4,stroke:'white',fill:st.given!==false&&i<(st.givenCount||2)?'#28413d':'#287f6c','stroke-width':2,'data-ag-lab-vertex':i});const pos=labLabel(st,i);el('text',{x:pos[0],y:pos[1],fill:'#325a50','font-size':13,'text-anchor':'middle','dominant-baseline':'central','paint-order':'stroke',stroke:'#fff','stroke-width':3,'data-ag-point-label':st.names[i]},labPointText(st,i)+(free&&datumState(st).coordinates?' '+datumCoordinateText(st,p):''))});
   if(labelPlacement&&hover){if(labelPlacement.dimension){const d=selectedDimension();if(d?.key===labelPlacement.dimension){line(d.mid,hover,'#b45309',1.4,'4 3');text(hover,d.value,'#b45309',13)}}else if(typeof labelPlacement==='object'){const m=st.angleNotation?.[labelPlacement.angle],data=m&&labAngleAnnotation(st,m);if(data){line(data.o,hover,'#b45309',1.4,'4 3');text(hover,data.value,'#b45309',13)}}else{const i=st.names.indexOf(labelPlacement);if(i>=0){line(st.points[i],hover,'#b45309',1.4,'4 3');text(hover,labPointText(st,i),'#b45309',13)}}}
   if(utensils){utensils.paint(svg);const physical=utensils.isOpen();toolbar.dataset.agConstructionMode=physical?'physical':'digital';utensilsButton.setAttribute('aria-expanded',String(physical));utensilsButton.setAttribute('aria-pressed',String(physical));utensilsButton.querySelector('span').textContent=physical?'Switch to digital tools':'Geometry set';utensilsButton.classList.toggle('gd-btn--primary',physical);geometrySet.hidden=!physical||panelsHidden}
   if(draft?.physicalCompass&&arcMode&&first!==null&&!panMode){
     const o=st.points[first],r=aperture,u=1/G.instruments.screenScale(svg),hit=physicalArcEnd!==null?{p:exactPolar(...o,r,physicalArcEnd)}:hover?drawingHit(hover):null;
     const marker=(a,name,colour)=>{const q=exactPolar(...o,r,a);el('circle',{cx:q[0],cy:q[1],r:5*u,fill:'#fff',stroke:colour,'stroke-width':2,'vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-physical-arc-marker':name});el('text',{x:q[0],y:q[1]-11*u,fill:colour,'font-size':12*u,'text-anchor':'middle','paint-order':'stroke',stroke:'#fff','stroke-width':3*u,'pointer-events':'none'},name)};
     if(arcStart!==null)marker(arcStart,'Start','#16796e');
     if(hit&&!hit.needsDirection){const a=labAngle(o,hit.p);if(arcStart!==null){const sweep=arcSweep(o,hit.p);if(Math.abs(sweep)>.1&&Math.abs(sweep)<359.9)el('path',{d:labArcPath(o,{r,start:arcStart,sweep}),fill:'none',stroke:'#b77b32','stroke-width':2.3,'stroke-dasharray':'7 3','vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-arc-preview':'1'})}marker(a,arcStart===null?'Start':'End','#a56a24')}
   }
   physicalArcControls.hidden=!(draft?.physicalCompass&&arcMode);for(const {cw,label,b} of physicalDirections){const active=cw===arcClockwise,angle=physicalArcEnd!==null&&arcStart!==null?(cw?mod(arcStart-physicalArcEnd):mod(physicalArcEnd-arcStart)):null;b.querySelector('span').textContent=label+(angle===null?'':' · '+Number(angle.toFixed(1))+'°');b.setAttribute('aria-pressed',String(active));b.classList.toggle('gd-btn--primary',active)}physicalArcStatus.textContent=physicalArcEnd===null?'Choose start and end directions.':'Choose either arc direction, then confirm.';physicalArcCommit.disabled=physicalArcEnd===null;
   pencilButton.setAttribute('aria-pressed',String(pencilMode));pencilButton.classList.toggle('gd-btn--primary',pencilMode);pencilKind.hidden=!pencilMode;physicalEraser.setAttribute('aria-pressed',String(tool==='erase'&&!panMode));physicalEraser.classList.toggle('gd-btn--primary',tool==='erase'&&!panMode);followButton.hidden=true;followButton.setAttribute('aria-pressed',String(followInstrumentEdge));followButton.classList.toggle('gd-btn--primary',followInstrumentEdge);const positioning=tool==='select'&&!inspectOnly&&!selection&&!labelPlacement&&anglePicking===null&&!notationMode&&!panMode&&!compassPickup;positionButton.setAttribute('aria-pressed',String(positioning));positionButton.classList.toggle('gd-btn--primary',positioning);
   if(lockedInstrumentEdge&&utensils.hasDrawingEdges()){const {a,b}=lockedInstrumentEdge;el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#16796e','stroke-width':2.5,'pointer-events':'none','data-ag-construction-edge-guide':'1'})}
   if(pencilMode&&hover&&!panMode){const hit=drawingHit(hover),p=hit.p,scale=1/G.instruments.screenScale(svg),g=document.createElementNS(N,'g');if(first===null&&tool!=='point'&&hit.edge){const {a,b}=hit.edge;el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#16796e','stroke-width':3,'stroke-opacity':.8,'vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-pencil-ready-edge':'1'})}if(hit.needsEdge){g.setAttribute('opacity','.38');g.setAttribute('data-ag-pencil-blocked','1')}g.setAttribute('data-ag-physical-pencil','1');g.setAttribute('pointer-events','none');g.setAttribute('transform','translate('+p.join(' ')+') scale('+scale+') rotate(35)');for(const [tag,attrs] of [['path',{d:'M0 0 L-5 -12 V-42 H5 V-12 Z',fill:'#d9aa53',stroke:'#91672b'}],['path',{d:'M0 0 L-5 -12 H5 Z',fill:'#f4d8af',stroke:'#91672b'}],['path',{d:'M0 0 L-2 -4 H2 Z',fill:'#263e38'}],['rect',{x:-5,y:-50,width:10,height:8,rx:2,fill:'#d19494'}]]){const n=document.createElementNS(N,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);g.append(n)}svg.append(g)}
   if(!panMode){
     const activeIndices=new Set(),directions=new Map();
     if(first!==null)activeIndices.add(first);
     if(moving)activeIndices.add(moving.i);
     if(selection?.kind==='points')activeIndices.add(selection.index);
     if(selection?.kind==='segments'){const edge=segmentAt(selection.index);if(edge){const a=labAngle(st.points[edge[0]],st.points[edge[1]]);for(const i of edge){activeIndices.add(i);directions.set(i,a)}}}
     if(selection&&['rays','circles'].includes(selection.kind)){const item=st[selection.kind][selection.index];if(item){activeIndices.add(item.i);if(selection.kind==='rays')directions.set(item.i,labRayAngle(st,item))}}
     if(hover){const i=nearest(hover);if(i>=0)activeIndices.add(i)}
     if(tool==='segment'&&first!==null&&hover){const p=drawingHit(hover).p,a=st.points[first];if(labDist(a,p)>1e-7){const angle=labAngle(a,p);directions.set(first,angle);const i=st.points.findIndex(q=>labDist(q,p)<1e-7);if(i>=0){activeIndices.add(i);directions.set(i,angle)}else G.instruments.centreCue(svg,p,'preview',angle)}}
     st.points.forEach((p,i)=>{
       const edge=utensils?.nearMeasuringEdge(p);if(!activeIndices.has(i)&&!edge)return;
       let angle=directions.get(i)??edge?.angle??null;
       if(angle===null){const incident=st.segments.filter(e=>e.includes(i)&&labVisible(st,'segments',e)).map(e=>labAngle(st.points[e[0]],st.points[e[1]]));if(st.given!==false&&i<2&&st.points.length>=2)incident.push(labAngle(st.points[0],st.points[1]));for(const ray of st.rays)if(ray.i===i&&labVisible(st,'rays',ray))incident.push(labRayAngle(st,ray));if(incident.length&&incident.every(a=>Math.abs(Math.sin((a-incident[0])*D))<1e-7))angle=incident[0]}
       G.instruments.centreCue(svg,p,st.names[i],angle);
     });
   }
   if(finePending&&!panMode)paintFinePlacement();
   if(!free){const naming=tool==='name'&&!panMode,i=st.names.indexOf(namePoint),editable=i>=(st.givenCount||2);fixedNaming.style.display=naming&&editable?'flex':'none';fixedNameInput.hidden=fixedNameApply.hidden=!editable;if(!naming||!editable)fixedRename.close();if(naming&&!editable){namePoint=null;fixedNameInput.value='';}if(naming&&editable){const p=st.points[i],matrix=svg.getScreenCTM(),rect=box.getBoundingClientRect();if(matrix&&rect.width&&rect.height){const q=new DOMPoint(...p).matrixTransform(matrix),sx=box.clientWidth/rect.width,sy=box.clientHeight/rect.height,x=(q.x-rect.left)*sx,y=(q.y-rect.top)*sy,w=fixedNaming.offsetWidth,h=fixedNaming.offsetHeight;fixedNaming.style.left=Math.max(6,Math.min(box.clientWidth-w-6,x+18+w<=box.clientWidth?x+18:x-w-18))+'px';fixedNaming.style.top=Math.max(6,Math.min(box.clientHeight-h-6,y-20))+'px'}el('circle',{cx:p[0],cy:p[1],r:10/G.instruments.screenScale(svg),fill:'none',stroke:'#b45309','stroke-width':2,'vector-effect':'non-scaling-stroke','pointer-events':'none'})}}
   G.instruments.adaptMarkings(svg);
   hint.textContent=tool==='name'&&!panMode?'Tap a constructed point to choose its name. Given points keep their original names.':finePending?'Use the local adjustment buttons, then Place to commit or Cancel to choose again.':anglePicking!==null?(angleArmMode&&pickedArms.length<2?'Choose '+(pickedArms.length?'the second':'the first')+' highlighted direction.':angleArmMode?'Choose which side of the two directions to mark.':'Choose an arc, or use Choose two arms to define a specific pair. Outer short arcs select reflex angles at crossings.'):labelPlacement?'Tap the desired position for the label, or cancel.':panMode?'Drag to move around the drawing. Tap Pan again to resume '+(controls.find(c=>c[0]===tool)?.[1]||'drawing')+'.':tool==='move'?'Drag a vertex freely. Its connected geometry will follow.':tool==='trace'?'Tap a point to toggle tracing, then select Move.':tool==='select'?(notationMode?(notationVertex!==null?'Angle at '+st.names[notationVertex]+': tap the two arm points. ':'Tap three points in order: arm, vertex, arm. ')+notationPick.map(i=>st.names[i]).join(' → '):'Tap a vertex to mark an angle, or another object to edit it. Open Geometry set to position an instrument.'+(motion?' Drag points to move.':'')+(fullBoard?' Drag empty space to pan.':'')):tool==='shade'?(regionStatus||(shadeMode==='region'?'Tap inside a closed contour to shade or unshade.':'Tap vertices in perimeter order. ')+regionPick.map(i=>st.names[i]).join(' → ')+(regionPick.length>=3&&!validRegion(st.points,regionPick)?' · Invalid or crossing region.':'')):angleTool()?(first===null?'Tap a vertex to place the instrument.':aligned===null?(free?'Tap a reference edge, or use +x / +y at the vertex.':'Tap along the reference edge to align the instrument.'):'Choose a direction on the instrument to draw a ray.'):tool==='compass'?(openingPickup!==null?(openingPickup<0?(st.points.length>=2||st.circles.some(c=>labVisible(st,'circles',c))?'Tap a visible circle or two marked points, or enter a radius above.':'Enter a radius above to set the compass opening.'):'Choose the second marked point, or enter a radius above.'):arcMode?(first===null?'Tap arc centre.':arcStart===null?(keepOpening&&aperture!==null?'Retained radius: '+(aperture/LAB_UNIT).toFixed(labMeasurementDigits(st))+' cm · Choose arc start direction.':'Choose arc start and radius.'):'Choose the arc end in the selected direction.'):keepOpening?'Retained radius: '+(aperture/LAB_UNIT).toFixed(labMeasurementDigits(st))+' cm · Drag or tap the new centre, then release. Change opening to adjust.':first===null?'Tap the centre of the circle.':hover?'Radius: '+(labDist(st.points[first],drawingHit(hover).p)/LAB_UNIT).toFixed(Math.max(labMeasurementDigits(st),lengthGraduation===.01?2:1))+' cm · Release to draw.':'Touch and slide to set the radius.'):['ray','line'].includes(tool)&&free?(first===null?'Choose the first defining point.':rayMode==='absolute'?'Enter the absolute direction and confirm.':'Choose the second defining point.'):tool==='point'?'Tap a point or a highlighted intersection.':tool==='erase'?'Tap a drawn point, line or circle to erase.':first===null?'Tap the starting point.':'Touch, slide to refine, then release to place.';
   if(utensils.isOpen()&&tool==='select'&&!panMode&&!selection&&!notationMode&&!labelPlacement&&!compassPickup)hint.textContent=inspectOnly?'Inspect · Tap a point, line or annotation to edit or measure it.':'Position · Drag an instrument, or choose Inspect to edit the drawing.';
    if(pencilMode&&!panMode)hint.textContent=tool==='point'?'Pencil · Tap the paper or a scale graduation.':first!==null?'Pencil · Drag or tap the end along the highlighted edge.':!utensils.hasDrawingEdges()?'Pencil · Add a ruler, set square or protractor first.':hover&&drawingHit(hover).edge?'Pencil · Edge ready. Click or drag to draw.':'Pencil · Move to a straight instrument edge to start.';
   if(draft?.physicalCompass&&arcMode&&!panMode)hint.textContent=arcStart===null?'Arc · Step 1 of 3: tap the start on the faint circle, or in its direction.':physicalArcEnd===null?'Arc · Step 2 of 3: tap the end direction.':'Arc · Step 3 of 3: choose Clockwise or Anticlockwise in the geometry set. Tap another end to adjust, then Draw arc to confirm.';
   transferRadius.hidden=!compassPickup||compassPickup.anchor===null;
    if(compassPickup){hint.textContent=compassPickup.anchor===null?'Radius · Choose the first point or intersection.':'Radius · Choose the other point or intersection.';const hit=hover?labSnap(st,hover,tolerance(),true):null,valid=hit&&['Vertex','Intersection'].includes(hit.kind);if(compassPickup.anchor!==null){const p=compassPickup.anchor,u=1/G.instruments.screenScale(svg);el('circle',{cx:p[0],cy:p[1],r:12*u,fill:'none',stroke:'#16796e','stroke-width':2,'pointer-events':'none','data-ag-compass-pickup-point':'1'});if(valid&&labDist(p,hit.p)>1e-7){const q=hit.p,r=labDist(p,q),mid=[(p[0]+q[0])/2,(p[1]+q[1])/2],label=(r/LAB_UNIT).toFixed(labMeasurementDigits(st))+' cm';el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#16796e','stroke-width':2,'stroke-dasharray':'5 4','vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-radius-preview':'1'});el('text',{x:mid[0],y:mid[1]-10*u,'text-anchor':'middle','font-size':14*u,fill:'#16796e','paint-order':'stroke',stroke:'white','stroke-width':3*u,'pointer-events':'none','data-ag-radius-preview-value':'1'},label);hint.textContent='Radius · Click to use '+label+'.'}}if(valid){const u=1/G.instruments.screenScale(svg);el('circle',{cx:hit.p[0],cy:hit.p[1],r:8*u,fill:'none',stroke:'#16796e','stroke-width':2,'vector-effect':'non-scaling-stroke','pointer-events':'none','data-ag-radius-target':'1'})}}
   if(!utensils.isOpen()&&!pencilMode&&straightEdgeMode()&&utensils.hasDrawingEdges())hint.textContent=followInstrumentEdge?(first===null?'Choose the first point on a physical instrument edge.':'Choose the second point along the highlighted edge. Use Position tools to move the instruments.'):'Draw freely; the physical instruments stay in place. Choose Follow edge to draw along one of their edges.';
   if(!free&&!draft){const count=st.givenCount||2,close=[];for(let i=0;i<count;i++)for(let j=count;j<st.points.length;j++)if(labDist(st.points[i],st.points[j])<LAB_UNIT*.25)close.push(labPointText(st,i)+' and '+labPointText(st,j));if(close.length)hint.textContent+=' · Separate points close together: '+close.join(', ')+'. Tap the intended existing point when joining lines.';}
   if(unplaced.length)hint.textContent+=' · Measurements in crowded areas: '+unplaced.join(', ');
   hint.textContent+=motion?' · Free exploration: no geometric constraints are applied.':' · Drawn marks are fixed. Use Undo or Erase to correct them.';
  }
  function coords(e){const m=svg.getScreenCTM();if(!m)return null;return new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())}
  let placing=null,gestureSnap=null;
  const boardPointer=()=>placing??moving?.id??sheetPan?.id??null;
  function cancelBoardGesture(){pencilStart=null;const id=boardPointer(),prior=moving?.prior,wasFine=!!finePending;finePending=null;placing=null;explicitVertex=null;gestureSnap=null;moving=null;sheetPan=null;hover=null;if(prior){st=prior;changed()}if(id!==null&&svg.hasPointerCapture?.(id))try{svg.releasePointerCapture(id)}catch(_){}return id!==null||wasFine}
  function cancelActive(){utensils?.cancelGesture();return cancelBoardGesture()}
  function objectHit(p){const dist=(a,b,ray=false,infinite=false)=>{const v=labSub(b,a),t=labDot(labSub(p,a),v)/(labDot(v,v)||1);return labDist(p,labAt(a,v,infinite?t:Math.max(0,ray?t:Math.min(1,t))))};const hits=[];if(tool==='select'&&st.given===true&&st.points.length>=2){const d=dist(st.points[0],st.points[1]);if(d<=tolerance())hits.push({kind:'segments',index:-1,d})}for(const [kind,items] of [['segments',st.segments],['rays',st.rays],['circles',st.circles]])items.forEach((obj,index)=>{if(!labVisible(st,kind,obj))return;const d=kind==='segments'?dist(st.points[obj[0]],st.points[obj[1]]):kind==='rays'?dist(st.points[obj.i],exactPolar(...st.points[obj.i],1,labRayAngle(st,obj)),true,obj.infinite):labCircleDistance(st.points[obj.i],obj,p);if(d<=tolerance())hits.push({kind,index,d})});return hits.sort((a,b)=>a.d-b.d)[0]||null}
  // Middle-button pan is a temporary gesture, never a tool switch or ink action.
  svg.addEventListener('pointerdown',e=>{if(e.button!==1||e.pointerType!=='mouse')return;e.preventDefault();e.stopPropagation();if(boardPointer()!==null||utensils.hasActiveGesture())return;sheetPan={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport?.scrollLeft||0,top:viewport?.scrollTop||0,camera:fullBoard?currentCamera():null,view:!free?{x:viewX,y:viewY,scale:G.instruments.screenScale(svg)}:null};try{svg.setPointerCapture(e.pointerId)}catch(_){}},true);
  svg.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault()});
  svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;if(boardPointer()!==null||finePending){e.preventDefault();return}if(panMode){e.preventDefault();sheetPan={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport?.scrollLeft||0,top:viewport?.scrollTop||0,camera:fullBoard?currentCamera():null,view:!free?{x:viewX,y:viewY,scale:G.instruments.screenScale(svg)}:null};try{svg.setPointerCapture(e.pointerId)}catch(_){}return}const z=coords(e);if(!z)return;const p=[z.x,z.y];e.preventDefault();hover=p;
   if(compassPickup){const hit=labSnap(st,p,tolerance(),true);if(!['Vertex','Intersection'].includes(hit.kind))return;if(compassPickup.anchor===null){compassPickup.anchor=hit.p.slice();paint();return}const pick=compassPickup,radius=labDist(pick.anchor,hit.p);if(radius<1e-7)return;compassPickup=null;hover=null;pick.setRadius(radius);return}
   if(anglePicking!==null){const o=st.points[anglePicking],sectors=currentSectors(),scale=G.instruments.screenScale(svg);if(angleArmMode){const arms=labAngleArms(st,anglePicking),target=e.target.closest?.('[data-ag-direction-choice]');let idx=target?Number(target.dataset.agDirectionChoice):-1;if(idx<0&&pickedArms.length<2&&labDist(p,o)*scale>12){const candidates=arms.map((a,i)=>{const v=[Math.cos(a.angle*D),-Math.sin(a.angle*D)],q=labSub(p,o),along=labDot(q,v);return {i,d:along>0?Math.abs(labCross(q,v))*scale:Infinity}}).filter(a=>a.d<=10).sort((a,b)=>a.d-b.d);idx=candidates[0]?.i??-1}if(idx>=0&&arms[idx]){if(pickedArms.includes(idx))pickedArms=pickedArms.filter(i=>i!==idx);else if(pickedArms.length<2)pickedArms.push(idx);paint();return}if(pickedArms.length<2)return}const hit=e.target.closest?.('[data-ag-angle-choice]');let sector=hit?sectors[Number(hit.dataset.agAngleChoice)]:null;if(!sector&&o)sector=sectors.find((a,i)=>{const q=labSectorPreview(sectors,i);return Math.abs(labDist(p,o)*scale-q.radius)<=10&&mod(labAngle(o,p)-q.from)<=q.sweep});if(!sector&&o&&angleArmMode&&pickedArms.length===2&&labDist(p,o)*scale>12)sector=sectors.find(a=>{const d=mod(labAngle(o,p)-a.from);return d>.001&&d<a.sweep-.001});if(sector)selectSector(sector);return}
   if(labelPlacement){const target=labelPlacement;labelPlacement=null;if(target.dimension){const d=selectedDimension();if(d?.key===target.dimension&&d.value){save();st.dimensionLabels||={};st.dimensionLabels[d.key]={mode:'auto',...st.dimensionLabels[d.key],offset:labSub(p,d.mid)};changed()}else paint()}else if(typeof target==='object'){const m=st.angleNotation?.[target.angle],data=m&&labAngleAnnotation(st,m);if(data){save();m.labelOffset=labSub(p,data.o);changed()}else paint()}else{const i=st.names.indexOf(target);if(i>=0){save();st.pointLabels||={};st.pointLabels[target]={...st.pointLabels[target],offset:labSub(p,st.points[i])};changed()}else paint()}return}
   if((tool==='select'||free&&tool==='move')&&!notationMode){
     const lineMark=e.target.closest?.('[data-ag-line-mark-key]');if(lineMark){const key=lineMark.dataset.agLineMarkKey,family=lineMark.dataset.agLineMarkFamily,index=st.given===true&&labStyleKey(st,0,1)===key?-1:st.segments.findIndex(edge=>labStyleKey(st,...edge)===key),edge=index===-1&&!(st.given===true&&labStyleKey(st,0,1)===key)?null:segmentAt(index);if(edge&&['equal','parallel'].includes(family)&&labLineMarks(st,edge)[family]){selection={kind:'segments',index,markFamily:family};selectionAnchor=p.slice();distancePair=null;pointEditor=null;angleEditor=null;manualAngle=false;tool='select';paint();return}}
     const length=e.target.closest?.('[data-ag-dimension-key]');if(length){const key=length.dataset.agDimensionKey,ids=key.split(':').map(n=>st.names.indexOf(n)),index=st.segments.findIndex(e=>labStyleKey(st,...e)===key);if(ids.length===2&&ids.every(i=>i>=0)){selection=index>=0?{kind:'segments',index,dimensionKey:key}:{kind:'points',index:ids[0],dimensionKey:key};selectionAnchor=p.slice();distancePair=null;pointEditor=null;angleEditor=null;manualAngle=false;tool='select';paint();return}}
     const annotation=e.target.closest?.('[data-ag-angle-annotation]');if(annotation){const index=Number(annotation.dataset.agAngleAnnotation),m=st.angleNotation?.[index],i=m?st.names.indexOf(m.names[1]):-1;if(i>=0&&labAngleAnnotation(st,m)){selection={kind:'points',index:i};distancePair=null;pointEditor=null;manualAngle=false;angleEditor=index;tool='select';editKind.value=m.kind;editMode.value=m.labelMode||'none';editText.value=m.label||'';editStatus.textContent='';paint();return}}
     let i=nearest(p);const hit=objectHit(p);if(i<0&&free&&labIntersectionSettings(st).show){const candidates=labIntersections(st,{axes:true}).map(v=>({...v,d:labDist(v.p,p)})).filter(v=>v.d<=tolerance()).sort((a,b)=>a.d-b.d);if(candidates.length){save();i=point(candidates[0].p,candidates[0]);changed()}}
     if(i>=0){if(distancePair?.[0]!==st.names[i])distancePair=null;if(pointEditor!==st.names[i])pointEditor=null;if(selection?.kind!=='points'||selection.index!==i){angleEditor=null;manualAngle=false}selection={kind:'points',index:i};tool='select';if(motion){moving={i,id:e.pointerId,pending:true,x:e.clientX,y:e.clientY};try{svg.setPointerCapture(e.pointerId)}catch(_){}}paint();return}
     if(hit){pointEditor=null;angleEditor=null;manualAngle=false;selection=hit;selectionAnchor=p.slice();tool='select';paint();return}
     selection=null;pointEditor=null;hover=null;if(i<0&&fullBoard){sheetPan={id:e.pointerId,x:e.clientX,y:e.clientY,camera:currentCamera(),pending:true};try{svg.setPointerCapture(e.pointerId)}catch(_){}}paint();return
   }
   if(!free&&tool==='name'){fixedRename.close();const i=nearest(p);if(i<0){namePoint=null;fixedNameStatus.textContent='Tap a constructed point.';}else if(i<(st.givenCount||2)){namePoint=null;fixedNameStatus.textContent='Given point '+labPointText(st,i)+' keeps its name.';}else{namePoint=st.names[i];fixedNameInput.value=labPointText(st,i);fixedNameStatus.textContent='Choose a name for '+labPointText(st,i)+'.';}paint();return}
   if(['point','segment','ray','line','compass','protractor','square45','square30'].includes(tool)){
     // Dragging a point that already exists in Point mode must not add new ink.
     if(tool==='point'&&drawingHit(p).kind==='Vertex'){hover=null;paint();return}
     if(pencilMode&&tool!=='point'&&first===null){const hit=drawingHit(p);if(hit.needsEdge){hint.textContent='Place a straight instrument edge on the paper and start the pencil on that edge.';return;}place(p,e,hit);if(first===null)return;pencilStart={x:e.clientX,y:e.clientY}}
     const marked=!free&&snap?e.target.closest?.('[data-ag-lab-vertex]'):null;explicitVertex=marked?{i:Number(marked.dataset.agLabVertex),x:e.clientX,y:e.clientY}:null;gestureSnap=null;placing=e.pointerId;try{svg.setPointerCapture(e.pointerId)}catch(_){}paint();return
   }
   place(p,e);
  });
  // A local vernier is an optional instrument adjustment, not a dimension
  // constraint. No target/task dimensions are consulted; exact snaps bypass it.
  function beginFinePlacement(hit){
   if(!fineMode||first===null||!hit||labDist(st.points[first],hit.p)<8)return false;
   const angular=tool==='protractor'&&aligned!==null&&angleGraduation>0&&!hit.kind,length=!angular&&hit.kind==='Graduation'&&lengthGraduation>0&&(tool==='segment'||tool==='compass'&&!keepOpening&&arcStart===null&&openingPickup===null);
   if(!angular&&!length)return false;
   const o=st.points[first],direction=labAngle(o,hit.p),radius=labDist(o,hit.p),step=angular?angleGraduation:lengthGraduation;
   const value=angular?Math.min(180,mod(hand*(selectedAngle(o,hit.p,hit)-aligned))):radius/LAB_UNIT;
   finePending={angular,o:o.slice(),direction,radius,step,ticks:Math.round(value/step),increment:step,hit};updateFinePlacement();return true;
  }
  function updateFinePlacement(){
   const f=finePending;if(!f)return;const value=f.ticks*f.step,p=exactPolar(...f.o,f.angular?f.radius:value*LAB_UNIT,f.angular?aligned+hand*value:f.direction);
   f.hit={p,kind:'Fine adjustment'};hover=p.slice();paint();
  }
  function paintFinePlacement(){
   const f=finePending;if(!f)return;const digits=Math.max(labMeasurementDigits(st),f.step===.01?2:1),unit=f.angular?'°':' cm',format=v=>Number(v.toFixed(2))+unit;
   const value=(f.ticks*f.step).toFixed(digits)+unit;
   const nudge=sign=>{const n=f.ticks+sign*Math.round(f.increment/f.step),min=f.angular?0:Math.ceil(8/(LAB_UNIT*f.step));f.ticks=Math.max(min,Math.min(f.angular?Math.round(180/f.step):Number.MAX_SAFE_INTEGER,n));updateFinePlacement()};
   const cycle=()=>{const max=f.angular?1:.1,steps=[f.step,f.step*10,f.step*100].filter(x=>x<=max+1e-9);const i=steps.findIndex(x=>Math.abs(x-f.increment)<1e-9);f.increment=steps[(i+1)%steps.length];paint()};
   localInstrumentActions(svg,f.hit.p,value,[
     ['minus','Decrease by '+format(f.increment),'zoom-out',()=>nudge(-1),undefined,'−'],
     ['step','Change adjustment increment','measure',cycle,undefined,format(f.increment)],
     ['plus','Increase by '+format(f.increment),'zoom-in',()=>nudge(1),undefined,'+'],
     ['place','Commit fine placement','select',()=>{const hit=f.hit;finePending=null;hover=null;place(hit.p,null,hit);paint()},undefined,'Place'],
     ['cancel','Cancel fine placement and choose again','clear',()=>{finePending=null;hover=null;paint()},undefined,'Cancel']
   ],'agFineAction');
  }
  function place(p,e,resolved=null){
   if(tool==='compass'&&openingPickup!==null){const i=nearest(p,openingPickup);if(i>=0){if(openingPickup<0){openingPickup=i;hover=null;paint();return}const r=labDist(st.points[openingPickup],st.points[i]);if(r>0)retainOpening(r);return}if(openingPickup<0){const c=st.circles.filter(c=>labVisible(st,'circles',c)).map(c=>({c,d:labCircleDistance(st.points[c.i],c,p)})).filter(q=>q.d<=tolerance()).sort((a,b)=>a.d-b.d)[0]?.c;if(c)retainOpening(c.r)}return}
   if(tool==='select'){if(notationMode){const i=nearest(p);if(i<0||i===notationVertex||notationPick.includes(i))return;notationPick.push(i);if(notationPick.length===(notationVertex===null?3:2)){const ids=notationVertex===null?notationPick:[notationPick[0],notationVertex,notationPick[1]],names=ids.map(i=>st.names[i]);save();st.angleNotation||=[];st.angleNotation=st.angleNotation.filter(m=>!labSameAngle(st,m,{names}));if(notationMode!=='remove')st.angleNotation.push({names,kind:notationMode,labelMode:angleLabelSelect.value,label:angleLabelInput.value.trim()});notationPick=[];notationMode='';notationVertex=null;changed()}else paint();return}selection=objectHit(p);selectionAnchor=p.slice();paint();return}
   if(motion&&tool==='trace'){const i=nearest(p);if(i>=0){save();const name=st.names[i];traceToggle(st,name);changed()}return}
   if(motion&&tool==='move'){const i=nearest(p);if(i>=0){moving={i,id:e.pointerId,pending:true,x:e.clientX,y:e.clientY};try{svg.setPointerCapture(e.pointerId)}catch(_){}}return}
   if(tool==='shade'){if(shadeMode==='region'){const face=labFaceAt(st,p);if(face){const old=st.regions.findIndex(r=>r.seed&&labInFace(face,r.seed));save();if(old>=0)st.regions.splice(old,1);else st.regions.push({seed:p.slice(),faceKey:face.key,colour:regionColour});regionStatus='';changed();return}const c=st.circles.filter(c=>!isLabArc(c)&&labVisible(st,'circles',c)&&labDist(st.points[c.i],p)<c.r).sort((a,b)=>a.r-b.r)[0];if(c){const key={name:st.names[c.i],radius:c.r},old=st.regions.findIndex(r=>r.circle?.name===key.name&&r.circle?.radius===key.radius);save();if(old>=0)st.regions.splice(old,1);else st.regions.push({circle:key,colour:regionColour});regionStatus='';changed();return}regionStatus='No closed region here. Draw a closed boundary or use vertices.';paint();return}const i=nearest(p);if(i>=0){regionPick=regionPick.includes(i)?regionPick.filter(j=>j!==i):[...regionPick,i];regionStatus='';paint()}return}
   if(tool==='erase'){const i=nearest(p);if(i>=(st.given===false?0:st.givenCount||2)){save();labDetachReferences(st,{point:i});const removed=st.names[i];if(st.pointLabels)delete st.pointLabels[removed];for(const marks of [st.notation,st.lineMarks])if(marks)for(const key of Object.keys(marks))if(key.split(':').includes(removed))delete marks[key];if(st.dimensionLabels)for(const k of Object.keys(st.dimensionLabels))if(k.split(':').includes(removed))delete st.dimensionLabels[k];if(st.traces)delete st.traces[removed];if(st.traceNames)st.traceNames=st.traceNames.filter(n=>n!==removed);st.points.splice(i,1);st.names.splice(i,1);st.regions=st.regions.filter(r=>!r.ids?.includes(i)&&r.circle?.name!==removed).map(r=>r.ids?({...r,ids:r.ids.map(j=>j>i?j-1:j)}):r);regionPick=[];st.segments=st.segments.filter(l=>!l.includes(i)).map(l=>l.map(j=>j>i?j-1:j));for(const k of ['rays','circles'])st[k]=st[k].filter(r=>r.i!==i).map(r=>({...r,i:r.i>i?r.i-1:r.i}));changed();return}
    const distanceTo=(a,b,ray=false,infinite=false)=>{const v=labSub(b,a),t=labDot(labSub(p,a),v)/(labDot(v,v)||1);return labDist(p,labAt(a,v,infinite?t:Math.max(0,ray?t:Math.min(1,t))))};
    let k=st.segments.findIndex(e=>!labGivenSegment(st,e)&&labVisible(st,'segments',e)&&distanceTo(st.points[e[0]],st.points[e[1]])<tolerance());if(k>=0){save();labDetachReferences(st,{segment:st.segments[k]});if(st.segmentColours)delete st.segmentColours[labStyleKey(st,...st.segments[k])];if(st.notation)delete st.notation[labStyleKey(st,...st.segments[k])];if(st.lineMarks)delete st.lineMarks[labStyleKey(st,...st.segments[k])];if(st.dimensionLabels)delete st.dimensionLabels[labStyleKey(st,...st.segments[k])];st.segments.splice(k,1)}else{k=st.rays.findIndex(r=>labVisible(st,'rays',r)&&distanceTo(st.points[r.i],exactPolar(...st.points[r.i],1,labRayAngle(st,r)),true,r.infinite)<tolerance());if(k>=0){save();labDetachReferences(st,{ray:st.rays[k]});st.rays.splice(k,1)}else{k=st.circles.findIndex(c=>labVisible(st,'circles',c)&&labCircleDistance(st.points[c.i],c,p)<tolerance());if(k>=0){save();st.circles.splice(k,1)}}}changed();return;
   }
   if(tool==='point'){const hit=resolved||magnetic(p);if(st.points.some(q=>labDist(q,hit.p)<.001))return;save();point(p,hit);hover=null;changed();return}
   if(tool==='compass'&&!arcMode&&keepOpening&&aperture!==null){commitDraft();const before=beforeGeometry(),i=point(p,resolved);if(!st.circles.some(c=>!isLabArc(c)&&c.i===i&&Math.abs(c.r-aperture)<1e-7))st.circles.push({i,r:aperture,construction:free?newStyles.compass:true});hover=null;finishGeometry(before);return}
   if(first===null){if(straightEdgeMode()&&(pencilMode||followInstrumentEdge&&utensils.hasDrawingEdges())){if(!resolved?.edge)return;lockedInstrumentEdge=resolved.edge}draft={state:clone(st),aperture};referenceDatum=false;first=point(p,resolved);hover=null;paint();return}
   if(free&&['ray','line'].includes(tool)&&rayMode==='absolute'){paint();return}
   const o=st.points[first],hit=resolved||drawingHit(p);if(hit.needsEdge||hit.needsDirection||labDist(o,hit.p)<(draft?.physicalCompass&&arcMode?1e-8:8))return;
   if(angleTool()&&aligned===null){const target=hit.p;if(labDist(o,target)<1e-8)return;const arm=free&&snap?labReferenceArm(st,first,target,tolerance()):null;aligned=arm?arm.angle:labAngle(o,target);referenceDatum=false;reference=exactPolar(...o,labDist(o,target),aligned);paint();return}
   if(tool==='compass'&&arcMode){if(arcStart===null){const q=hit.p,r=keepOpening&&aperture!==null?aperture:labDist(o,q);if(r<=0)return;aperture=r;arcStart=labAngle(o,q);hover=null;paint();return}const sweep=arcSweep(o,hit.p);if(Math.abs(sweep)<.1||Math.abs(sweep)>359.9)return;if(draft?.physicalCompass){physicalArcEnd=labAngle(o,hit.p);hover=null;paint();return}commitDraft();const before=beforeGeometry();st.circles.push({i:first,r:aperture,start:arcStart,sweep,construction:free?newStyles.compass:true});keepOpening=true;first=null;arcStart=null;hover=null;finishGeometry(before);return}
   commitDraft();const before=beforeGeometry();
   if(tool==='segment'){const j=point(p,hit);if(j!==first&&!st.segments.some(l=>l.includes(first)&&l.includes(j))){st.segments.push([first,j]);if(free&&newStyles.segment){st.segmentStyles||={};st.segmentStyles[labStyleKey(st,first,j)]=true}}}
   else if(tool==='compass'){const r=labDist(o,hit.p);if(r>0){aperture=r;keepOpening=true;st.circles.push({i:first,r,construction:free?newStyles.compass:true})}}
   else if(tool==='line'||tool==='ray'||angleTool()){const a=angleTool()?selectedAngle(o,hit.p,hit):null;if(angleTool()){if(free&&referenceDatum){st.rays.push(labAbsoluteRay(st,first,a,true));first=null;aligned=null;referenceDatum=false;hover=null;finishGeometry(before);return}const distance=reference?labDist(o,reference):120;const target=exactPolar(...o,Math.max(8,distance),aligned),arm=free?labReferenceArm(st,first,target,1e-5):null;if(arm){st.rays.push(labRelativeRay(st,first,arm,a,hand));first=null;aligned=null;hover=null;finishGeometry(before);return}const j=point(target,{p:target,kind:''});if(j!==first){const base=labAngle(o,st.points[j]),relative=mod(a-base),given=st.given!==false&&[first,j].sort().join(':')==='0:1';if(!given&&!st.segments.some(l=>l.includes(first)&&l.includes(j))){st.segments.push([first,j]);st.segmentStyles||={};st.segmentStyles[labStyleKey(st,first,j)]=true}st.rays.push({i:first,angle:a,relativeTo:st.names[j],relativeAngle:relative,mark:{base:st.names[j],hand}})}else st.rays.push({i:first,angle:a})}else {if(labDist(o,hit.p)>1e-8){if(free){const j=point(p,hit);if(j!==first){const r=labDirectRay(st,first,{p:st.points[j],i:j},newStyles[tool]);if(tool==='line')r.infinite=true;st.rays.push(r)}}else st.rays.push(labDirectRay(st,first,hit,true))}}}
   first=null;aligned=null;hover=null;finishGeometry(before);
  }
  function moveBoardPointer(e){if(finePending&&!sheetPan)return;if(boardPointer()!==null&&boardPointer()!==e.pointerId)return;if(panMode||sheetPan?.id===e.pointerId){if(sheetPan?.id===e.pointerId){if(sheetPan.pending&&Math.hypot(sheetPan.x-e.clientX,sheetPan.y-e.clientY)<5)return;sheetPan.pending=false;if(fullBoard&&sheetPan.camera){const c=sheetPan.camera;camera={...c,x:c.x+(sheetPan.x-e.clientX)/c.scale,y:c.y+(sheetPan.y-e.clientY)/c.scale};sizeCanvas()}else if(sheetPan.view){const v=sheetPan.view;viewX=v.x+(sheetPan.x-e.clientX)/v.scale;viewY=v.y+(sheetPan.y-e.clientY)/v.scale;svg.setAttribute('viewBox',[viewX,viewY,ww,hh].join(' '));paint()}else if(viewport){viewport.scrollLeft=sheetPan.left+sheetPan.x-e.clientX;viewport.scrollTop=sheetPan.top+sheetPan.y-e.clientY}}return}const z=coords(e);if(!z)return;hover=[z.x,z.y];if(motion&&moving?.id===e.pointerId){if(moving.pending){if(Math.hypot(moving.x-e.clientX,moving.y-e.clientY)<5)return;moving.prior=clone(st);moving.pending=false}const p=fullBoard?[z.x,z.y]:[Math.max(viewX+5,Math.min(viewX+ww-5,z.x)),Math.max(viewY+5,Math.min(viewY+hh-5,z.y))],i=moving.i,name=st.names[i],old=st.points[i];traceAdd(st,name,p,old);st.points[i]=p;changed()}else paint()}
  svg.addEventListener('pointermove',moveBoardPointer);
  svg.addEventListener('pointerup',e=>{if(boardPointer()!==null&&boardPointer()!==e.pointerId)return;if(sheetPan?.id===e.pointerId){moveBoardPointer(e);sheetPan=null;hover=null;paint();return}if(placing===e.pointerId){const z=coords(e),p=z&&[z.x,z.y],chosen=explicitVertex,vertex=chosen&&st.points[chosen.i],tap=vertex&&Math.hypot(e.clientX-chosen.x,e.clientY-chosen.y)<=5,hit=p&&(tap&&!pencilMode&&!draft?.physicalCompass&&!(followInstrumentEdge&&straightEdgeMode()&&utensils.hasDrawingEdges())?{p:vertex,kind:'Vertex',i:chosen.i}:drawingHit(p));explicitVertex=null;placing=null;gestureSnap=null;const start=pencilStart;pencilStart=null;if(p&&(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>4)&&!beginFinePlacement(hit))place(p,e,hit)}if(moving?.id===e.pointerId){const z=coords(e),p=z&&st.points[moving.i];if(z&&p&&labDist(p,[z.x,z.y])>1e-8)moveBoardPointer(e);if(moving.prior){history.push(moving.prior);redoHistory=[]}moving=null}paint()});
  svg.addEventListener('wheel',e=>{if(!fullBoard||!e.deltaY)return;e.preventDefault();if(boardPointer()!==null||utensils.hasActiveGesture())return;const anchor=coords(e);zoomBoard(e.deltaY<0?1.25:.8,anchor);if(anchor){const actual=coords(e);if(actual&&Math.hypot(actual.x-anchor.x,actual.y-anchor.y)>1e-7){const c=currentCamera();camera={...c,x:c.x+anchor.x-actual.x,y:c.y+anchor.y-actual.y};sizeCanvas();paint()}}},{passive:false});
  const cancel=e=>{const owner=boardPointer();if(owner!==null&&owner!==e.pointerId)return;if(e.type==='lostpointercapture'&&owner===null)return;const view=sheetPan?.view,wasPan=!!sheetPan;if(view){viewX=view.x;viewY=view.y;svg.setAttribute('viewBox',[viewX,viewY,ww,hh].join(' '))}cancelBoardGesture();if(!wasPan)cancelDraft();paint()};svg.addEventListener('pointercancel',cancel);svg.addEventListener('lostpointercapture',cancel);
  // A maximised lab is a real drawing surface, not an enlarged paper preview.
  // Reparent existing controls rather than duplicating their state or handlers.
  function floatingPanel(title,nodes,left,top){const panel=geometryPalette(toolbar,title,nodes,left,top);fullPanels.push(panel);return panel}
  function clampPanel(panel){clampGeometryPanel(toolbar,panel)}
  function fullResize(){if(!fullBoard){clampGeometryPanel(box,geometrySet);return}sizeCanvas();fullPanels.forEach(clampPanel);clampGeometryPanel(box,geometrySet);if(helpPanel)clampPanel(helpPanel)}
  if(free)svg._tt99SetFullBoard=active=>{
    active=!!active;if(active===fullBoard){if(active)fullResize();return}
    cancelActive();cancelDraft();fullBoard=active;camera=null;navButtons.forEach(b=>b.hidden=!active);box.classList.toggle('gd-ag-full-board',active);panMode=false;hover=null;
    const stage=box.closest('#gd-stage');stage?.classList.toggle('gd-ag-full-stage',active);document.documentElement.classList.toggle('gd-ag-full-page',active);
    if(active){
      viewport.style.cssText='position:absolute;inset:0;overflow:hidden;background:white;padding:0;border:0;border-radius:0;max-width:none;max-height:none';
      toolbar.classList.add('gd-ag-full-tools');navigation.append(panButton,...navButtons);toolbar.append(navigation);floatingPanel('Instruments',[instruments],'10px','46px');const drawingPanel=floatingPanel('Drawing options',[helpers,styleBar,notationBar,regionBar,sheetPanel],'calc(100% - 365px)','54px');toolbar.append(geometrySet);if(viewport.clientWidth<600)drawingPanel.querySelector('.gd-ag-full-panel-head button').click();
      panelsHidden=false;dock=geometryPaletteDock(toolbar,hidden=>{panelsHidden=hidden;fullPanels.forEach(p=>p.hidden=hidden);geometrySet.hidden=hidden||!utensils.isOpen();if(hidden){guideOpen=false;methodLibrary?.toggle(false)}else fullResize();paintGuide()});
      // Instrument help floats independently of the tool palettes.
      fullResize();syncSheet();
    }else{
      ws=boardWorkspace();ww=ws.w;hh=ws.h;st.workspace={...ws};actions.append(panButton,...navButtons);navigation.remove();toolbar.classList.remove('gd-ag-full-tools');toolbar.append(instruments,helpers,styleBar,notationBar,regionBar,sheetPanel);panelsHidden=false;box.append(guide,geometrySet);helpPanel?.remove();helpPanel=null;fullPanels.forEach(p=>p.remove());fullPanels=[];dock?.remove();dock=null;viewport.style.cssText=normalViewportStyle;svg.style.cssText=normalSvgStyle;sizeCanvas();syncSheet();onChange(clone(st));
    }
    paint()
  };
  if(typeof ResizeObserver!=='undefined'){const fullObserver=new ResizeObserver(()=>{if(!svg.isConnected){fullObserver.disconnect();if(fullBoard&&!document.querySelector('.gd-ag-full-board')){document.documentElement.classList.remove('gd-ag-full-page');document.getElementById('gd-stage')?.classList.remove('gd-ag-full-stage')}return}fullResize()});fullObserver.observe(viewport||box)}
  if(viewport)viewport.addEventListener('scroll',()=>{if(selection)paint()},{passive:true});
  boardReady=true;paint();
 }


 // Optional investigation tools: measurements come from the rendered
 // polygon coordinates, never from its answer or named shape family.
 const inspectTypes=['right-count','triangle-type','triangle-angle-type','quad-type','regularity','diagonal-equal','diagonal-bisect','diagonal-perpendicular','parallel-count','shape-family','side-count'];
 function mountInvestigation(box,svg,{givenPoints=null,givenSegments=null,calibrated=false,activate=false}={}){
  const outline=svg.querySelector('[data-ag-inspect-polygon]');
  if(!outline&&!givenPoints)return;
  const points=givenPoints?givenPoints.map(p=>p.slice()):outline.getAttribute('points').trim().split(/\s+/).map(v=>v.split(',').map(Number));
  if(points.length<2)return;
  const segments=givenSegments?givenSegments.map(e=>e.slice()):points.map((_,i)=>[i,(i+1)%points.length]);
  function givenIndex(p){let i=points.findIndex(q=>labDist(q,p)<.001);if(i<0){i=points.length;points.push(p.slice())}return i}
  for(const p of svg.querySelectorAll('[data-ag-inspect-point]')){const pos=[Number(p.getAttribute('cx')),Number(p.getAttribute('cy'))];if(pos.every(Number.isFinite))givenIndex(pos)}
  // Only explicitly rendered geometric lines may participate in snapping.
  // Do not treat annotation leaders or angle marks as construction geometry.
  for(const line of svg.querySelectorAll('line[data-ag-inspect-segment]')){
    const a=[+line.getAttribute('x1'),+line.getAttribute('y1')],b=[+line.getAttribute('x2'),+line.getAttribute('y2')];
    if([...a,...b].every(Number.isFinite)&&labDist(a,b)>.001){const edge=[givenIndex(a),givenIndex(b)];if(!segments.some(e=>e.includes(edge[0])&&e.includes(edge[1])))segments.push(edge)}
  }
  const N='http://www.w3.org/2000/svg';
  let auxMode='',auxStart=null,auxPreview=null,auxMarks=[],auxHistory=[],followEdge=false,lockedEdge=null,arcStart=null,arcEnd=null,arcHand=1,arcEndChosen=false,annotationPick=[],selectedNote=-1,movingNote=false,inkDraft=null,angleHover=null,annotationFeedback='';
  const auxLayer=document.createElementNS(N,'g');auxLayer.setAttribute('data-ag-auxiliary','1');auxLayer.setAttribute('pointer-events','none');svg.append(auxLayer);
  const auxBar=document.createElement('div');auxBar.className='gd-ag-inspect-tools';auxBar.hidden=true;const auxStatus=document.createElement('span');auxStatus.className='gd-ag-inspect-message';auxStatus.setAttribute('role','status');
  function cancelInk(){const d=inkDraft;inkDraft=null;if(d)try{if(svg.hasPointerCapture(d.id))svg.releasePointerCapture(d.id)}catch(_){}}
  function resetAuxDraft(){cancelInk();angleHover=null;annotationFeedback='';auxStart=null;auxPreview=null;lockedEdge=null;arcStart=null;arcEnd=null;arcEndChosen=false;annotationPick=[];selectedNote=-1;movingNote=false}
  function stopAux(){auxMode='';resetAuxDraft();auxBar.hidden=true;auxToggle.setAttribute('aria-pressed','false');svg.style.touchAction=physicalMode.isActive()?'none':'auto';paintAux();physicalMode.refresh()}
  function auxSnapshot(){auxHistory.push(JSON.parse(JSON.stringify(auxMarks)));if(auxHistory.length>60)auxHistory.shift()}
  function auxModel(){const ps=points.map(p=>p.slice()),edges=segments.map(e=>e.slice()),circles=[],rays=[];const index=p=>{let i=ps.findIndex(q=>labDist(p,q)<.001);if(i<0){i=ps.length;ps.push(p.slice())}return i};for(const m of auxMarks){if(m.kind==='annotation')continue;const i=index(m.a);if(m.kind==='segment')edges.push([i,index(m.b)]);else if(m.kind==='circle'||m.kind==='arc')circles.push({i,r:m.r,...(m.kind==='arc'?{start:m.start,sweep:m.sweep}:{})});else if(m.kind==='ray'||m.kind==='line')rays.push({i,angle:labAngle(m.a,m.b),infinite:m.kind==='line'})}return {given:false,points:ps,segments:edges,circles,rays}}
  const straightMode=()=>['segment','ray','line'].includes(auxMode);
  function edgeProjection(edge,p,finite=false){const v=labSub(edge.b,edge.a),t=labDot(labSub(p,edge.a),v)/(labDot(v,v)||1);return labAt(edge.a,v,finite?Math.max(0,Math.min(1,t)):t)}
  function snapOnGuide(model,edge,raw,tol){
    const i=model.points.length,extended={...model,points:[...model.points,edge.a.slice()],rays:[...model.rays,{i,angle:labAngle(edge.a,edge.b),infinite:true}]};
    const candidates=[...model.points,...labIntersections(extended).map(x=>x.p)].filter(v=>labDist(v,edgeProjection(edge,v))<1e-5&&labDist(v,raw)<=tol).sort((a,b)=>labDist(a,raw)-labDist(b,raw));
    return candidates.length?candidates[0].slice():edgeProjection(edge,raw);
  }
  function auxPosition(e){
    const m=svg.getScreenCTM();if(!m)return null;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()),raw=[q.x,q.y],scale=Math.hypot(m.a,m.b),tol=Math.min(42,20/scale),model=auxModel();
    let p=labSnap(model,raw,tol,true).p,edge=null,start=null;
    if(straightMode()){
      edge=lockedEdge;
      if(!auxStart){
        const threshold=Math.min(18,10/scale),hits=physicalMode.drawingEdges().map(edge=>({...edge,d:labDist(raw,edgeProjection(edge,raw,true))})).filter(e=>e.d<=threshold).sort((a,b)=>a.d-b.d);
        if(hits.length){
          const first=hits[0],contact=edgeProjection(first,raw,true),junctionTol=Math.min(4,2/scale);
          // A corner or crossing can belong to more than one real edge.
          // Keep only edges sharing the same contact, not arbitrary nearby edges.
          const options=hits.filter(h=>labDist(contact,edgeProjection(h,raw,true))<=junctionTol&&h.d<=first.d+junctionTol);
          edge={...first,options,rawStart:raw.slice(),startTol:tol};
        }
      }else if(edge?.options?.length>1){
        const score=h=>labDist(raw,edgeProjection(h,raw));
        const best=edge.options.reduce((a,b)=>score(b)<score(a)-1e-7?b:a);
        edge={...edge,a:best.a,b:best.b};
        start=snapOnGuide(model,edge,edge.rawStart,edge.startTol);
      }
      if(edge)p=snapOnGuide(model,edge,raw,tol);
    }
    return {raw,p,tol,edge,start,needsEdge:straightMode()&&!edge}
  }
  function compassAngle(p,tol){const pose=physicalMode.compassPose();if(!pose||labDist(p,pose.centre)<1e-6)return null;const model=auxModel(),i=model.points.length;model.points.push(pose.centre);model.circles.push({i,r:pose.radius});const hit=labSnap(model,p,tol,true).p;return labAngle(pose.centre,Math.abs(labDist(hit,pose.centre)-pose.radius)<1e-5?hit:p)}
  function compassSweep(a,b){return arcHand*mod((b-a)*arcHand)}
  function noteDistance(m,p){
    const node=auxLayer.querySelector('[data-ag-aux-note="'+auxMarks.indexOf(m)+'"]');
    if(node){try{const b=node.getBBox(),dx=Math.max(b.x-p[0],0,p[0]-b.x-b.width),dy=Math.max(b.y-p[1],0,p[1]-b.y-b.height);return Math.hypot(dx,dy)}catch(_){}}
    return labDist(m.anchor,p)
  }
  const isInk=m=>m?.kind==='annotation'&&['pen','highlighter'].includes(m.notation);
  function inkDistance(m,p){let d=labDist(m.points[0],p);for(let i=1;i<m.points.length;i++)d=Math.min(d,auxDistance({kind:'segment',a:m.points[i-1],b:m.points[i]},p));return Math.max(0,d-(m.notation==='highlighter'?7:1.4))}
  function auxDistance(m,p){if(isInk(m))return inkDistance(m,p);if(m.kind==='annotation')return m.notation==='text'?noteDistance(m,p):m.notation==='arrow'?auxDistance({kind:'segment',a:m.a,b:m.b},p):labDist(m.anchor,p);if(m.kind==='point')return labDist(m.a,p);if(m.kind==='circle')return Math.abs(labDist(m.a,p)-m.r);if(m.kind==='arc')return labArcContains(m,labAngle(m.a,p))?Math.abs(labDist(m.a,p)-m.r):Math.min(labDist(p,exactPolar(...m.a,m.r,m.start)),labDist(p,exactPolar(...m.a,m.r,m.start+m.sweep)));const v=labSub(m.b,m.a),raw=labDot(labSub(p,m.a),v)/(labDot(v,v)||1),t=m.kind==='line'?raw:m.kind==='ray'?Math.max(0,raw):Math.max(0,Math.min(1,raw));return labDist(p,labAt(m.a,v,t))}
  const lineAnnotationFamily=m=>m.kind==='annotation'&&/^(equal|parallel)[123]$/.test(m.notation)?m.notation.slice(0,-1):null;
  const sameAnnotationEdge=(m,a,b)=>!!lineAnnotationFamily(m)&&(labDist(m.a,a)<.001&&labDist(m.b,b)<.001||labDist(m.a,b)<.001&&labDist(m.b,a)<.001);
  function annotationKind(){return annotationSelect.value}
  const angleKind=()=>annotationKind().startsWith('angle')||annotationKind()==='right';
  // Hit-test actual visible straight arms and their exact intersections, not
  // decorative angle arcs, labels or arbitrary points on the page.
  function angleAt(q){
    const model=auxModel(),lines=labLines(model),vertices=[...model.points];
    for(const {p} of labIntersections(model))if(!vertices.some(v=>labDist(v,p)<1e-5))vertices.push(p);
    if(vertices.some(v=>labDist(v,q.raw)<=Math.min(7,q.tol*.35)))return null;
    const limit=Math.min(96,Math.max(55,q.tol*2.5)),hits=[];
    for(const o of vertices){
      const distance=labDist(o,q.raw);if(distance>limit||distance<1)continue;
      const arms=[];
      for(const l of lines){
        const length=Math.hypot(...l.v);if(length<1e-8)continue;
        const u=l.v.map(x=>x/length),d=labSub(o,l.a),along=labDot(d,u);
        if(Math.abs(labCross(d,u))>1e-5||!labWithin(l,along/length))continue;
        const add=angle=>{if(!arms.some(a=>Math.abs(Math.sin((a-angle)*D/2))<1e-7))arms.push(mod(angle))};
        const direction=labAngle(l.a,l.b);
        if(l.infinite||l.ray||along<length-1e-5)add(direction);
        if(l.infinite||along>1e-5)add(direction+180);
      }
      arms.sort((a,b)=>a-b);if(arms.length<2)continue;
      const direction=labAngle(o,q.raw);
      for(let i=0;i<arms.length;i++){
        const from=arms[i],sweep=mod(arms[(i+1)%arms.length]-from),delta=mod(direction-from);
        if(sweep<.01||sweep>359.99||delta<=.01||delta>=sweep-.01)continue;
        hits.push({o,from,sweep,distance,points:[exactPolar(...o,40,from),o.slice(),exactPolar(...o,40,from+sweep)]});
      }
    }
    return hits.sort((a,b)=>a.distance-b.distance)[0]||null
  }
  function commitAngle(kind,ps,directed=false){
    const [a,b,c]=ps,value=annotationText.value.trim(),sweep=mod(labAngle(b,c)-labAngle(b,a)),angle=directed?sweep:Math.min(sweep,360-sweep);
    if(angle<.01||angle>359.99){annotationFeedback='Choose two different angle arms.';return false}
    if(kind==='right'&&angle>180+.00001){annotationFeedback='A reflex angle cannot be a right angle. Choose an angle arc instead.';return false}
    if(kind==='angle-custom'&&!value){annotationFeedback='Enter the angle value or unknown before marking it.';return false}
    if(kind==='right'&&calibrated&&Math.abs(angle-90)>.01){annotationFeedback='This calibrated angle is not a right angle. Choose an angle arc instead.';return false}
    auxSnapshot();auxMarks.push({kind:'annotation',notation:kind,a,b,c,value,directed,anchor:b.slice()});annotationPick=[];angleHover=null;annotationFeedback='';return true
  }
  function annotationPoint(q){const hit=labSnap(auxModel(),q.raw,q.tol,true);return ['Vertex','Intersection'].includes(hit.kind)?hit.p.slice():null}
  function annotate(q){const kind=annotationKind();
    if(kind==='text'){
      const value=annotationText.value.trim();if(!value)return;
      auxSnapshot();auxMarks.push({kind:'annotation',notation:'text',anchor:q.raw.slice(),value});annotationText.value='';return
    }
    if(kind==='arrow'){
      if(!auxStart){auxStart=q.raw.slice();auxPreview=q.raw.slice();return}
      if(labDist(auxStart,q.raw)<=1)return;
      auxSnapshot();auxMarks.push({kind:'annotation',notation:'arrow',a:auxStart.slice(),b:q.raw.slice(),anchor:auxStart.slice()});auxStart=null;auxPreview=null;return
    }
    if(['text-edit','arrow-edit','ink-edit'].includes(kind)){
      const note=auxMarks[selectedNote],target=kind==='text-edit'?'text':'arrow',matches=m=>kind==='ink-edit'?isInk(m):m?.kind==='annotation'&&m.notation===target;
      if(movingNote&&matches(note)){auxSnapshot();const d=labSub(q.raw,note.anchor);if(isInk(note))note.points=note.points.map(p=>labAt(p,d,1));else if(target==='arrow'){note.a=q.raw.slice();note.b=labAt(note.b,d,1)}note.anchor=q.raw.slice();movingNote=false;return}
      const hits=auxMarks.map((m,i)=>({i,d:matches(m)?auxDistance(m,q.raw):Infinity})).filter(h=>h.d<=q.tol).sort((a,b)=>a.d-b.d||b.i-a.i);
      selectedNote=hits[0]?.i??-1;annotationText.value=auxMarks[selectedNote]?.value||'';return
    }
    annotationFeedback='';
    if(angleKind()&&!annotationPick.length){const hit=angleAt(q);if(hit){commitAngle(kind,hit.points,true);return}}
    const model=auxModel();if(/^(equal|parallel)[123]$/.test(kind)){const hits=model.segments.map(e=>({e,d:auxDistance({kind:'segment',a:model.points[e[0]],b:model.points[e[1]]},q.raw)})).filter(h=>h.d<=q.tol).sort((a,b)=>a.d-b.d);if(!hits.length)return;const [a,b]=hits[0].e.map(i=>model.points[i].slice());const family=kind.slice(0,-1),existing=auxMarks.findIndex(m=>sameAnnotationEdge(m,a,b)&&lineAnnotationFamily(m)===family);if(existing>=0&&auxMarks[existing].notation===kind)return;auxSnapshot();const mark={kind:'annotation',notation:kind,a,b,anchor:labAt(a,labSub(b,a),.5)};if(existing>=0)auxMarks[existing]=mark;else auxMarks.push(mark);return}const p=annotationPoint(q);if(!p||annotationPick.some(a=>labDist(a,p)<.001)){annotationFeedback=angleKind()?'Tap inside an angle, or choose three distinct points in order.':'Choose a visible point or intersection.';return;}const need=kind.startsWith('angle')||kind==='right'?3:2;annotationPick.push(p);if(annotationPick.length<need)return;const [a,b,c]=annotationPick;if(angleKind()){if(!commitAngle(kind,[a,b,c]))annotationPick=[];return}annotationPick=[];const value=annotationText.value.trim();if(kind==='length'&&!value&&!calibrated||kind==='angle-custom'&&!value)return;auxSnapshot();auxMarks.push({kind:'annotation',notation:kind,a,b,...(c?{c}:{}),value,anchor:c?b.slice():labAt(a,labSub(b,a),.5)})}
  function paintAux(){auxLayer.replaceChildren();function add(tag,attrs){const e=document.createElementNS(N,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);auxLayer.append(e);return e}function draw(m,preview=false){if(isInk(m)){
      const selected=!preview&&auxMode==='annotate'&&annotationKind()==='ink-edit'&&auxMarks[selectedNote]===m,highlight=m.notation==='highlighter',points=m.points,colour=highlight?'#eab308':'#16796e',width=highlight?14:2.8;
      const attrs={fill:'none',stroke:colour,'stroke-width':width,'stroke-opacity':highlight?.32:1,'stroke-linejoin':'round','stroke-linecap':'round',...(preview?{'data-ag-aux-ink-preview':'1'}:{'data-ag-aux-annotation':m.notation,'data-ag-aux-ink':auxMarks.indexOf(m),...(selected?{'data-ag-aux-ink-selected':'1'}:{})})};
      const d='M '+points.map(p=>p.join(' ')).join(' L ')+(points.length===1?' l 0.01 0':'');if(selected)add('path',{d,fill:'none',stroke:'#b45309','stroke-width':width+3,'stroke-opacity':.8,'stroke-linecap':'round','stroke-linejoin':'round','data-ag-aux-ink-outline':'1'});add('path',{...attrs,d});return
    }if(m.kind==='annotation'){if(m.notation==='arrow'){
      const d=labSub(m.b,m.a),l=Math.hypot(...d);if(l<=1)return;const u=d.map(v=>v/l),n=[-u[1],u[0]],h=Math.min(12,l*.35),base=labAt(m.b,u,-h),left=labAt(base,n,h*.42),right=labAt(base,n,-h*.42),selected=!preview&&auxMode==='annotate'&&annotationKind()==='arrow-edit'&&auxMarks[selectedNote]===m;
      add('path',{d:'M '+m.a.join(' ')+' L '+m.b.join(' ')+' M '+left.join(' ')+' L '+m.b.join(' ')+' L '+right.join(' '),fill:'none',stroke:selected?'#b45309':'#16796e','stroke-width':selected?3:2,'stroke-linecap':'round','stroke-linejoin':'round',...(preview?{'data-ag-aux-arrow-preview':'1','stroke-dasharray':'5 3'}:{'data-ag-aux-annotation':'arrow','data-ag-aux-arrow':auxMarks.indexOf(m),'data-ag-aux-arrow-start':m.a.join(','),'data-ag-aux-arrow-end':m.b.join(','),...(selected?{'data-ag-aux-arrow-selected':'1'}:{})})});return
    }if(m.notation==='text'){
      const selected=auxMode==='annotate'&&annotationKind()==='text-edit'&&auxMarks[selectedNote]===m;
      const node=add('text',{x:m.anchor[0],y:m.anchor[1],'font-size':16,fill:'#16796e','paint-order':'stroke',stroke:'white','stroke-width':3,'stroke-linejoin':'round','data-ag-aux-note':auxMarks.indexOf(m),'data-ag-aux-annotation':'text',...(selected?{'text-decoration':'underline','data-ag-aux-note-selected':'1'}:{})});node.textContent=m.value;return
    }const {a,b,c,notation,value}=m,model={given:false,points:c?[a,b,c]:[a,b],names:c?['A','B','C']:['A','B'],segments:c?[[0,1],[1,2]]:[[0,1]],rays:[],circles:[]};if(notation==='length'){const text=value||(calibrated?labLengthText(model,labDist(a,b)):'');if(!text)return;const q=dimensionPlacement(a,b,text,{size:13,offset:24,lines:[],occupied:[],bounds:[svg.viewBox.baseVal.x,svg.viewBox.baseVal.y,svg.viewBox.baseVal.x+svg.viewBox.baseVal.width,svg.viewBox.baseVal.y+svg.viewBox.baseVal.height]});if(q){add('path',{d:distanceGuide(a,b,q),stroke:'#16796e',fill:'none','data-ag-aux-annotation':'length'});const t=add('text',{x:q.p[0],y:q.p[1],'text-anchor':'middle','dominant-baseline':'central','font-size':13,fill:'#16796e','paint-order':'stroke',stroke:'white','stroke-width':3,'data-ag-aux-annotation-value':'1'});t.textContent=text}return}if(c){if(notation==='right'&&!calibrated){
      const first=labAngle(b,a),second=labAngle(b,c),sweep=mod(second-first),middle=first+(sweep<=180?sweep/2:-(360-sweep)/2),p=exactPolar(...b,18,middle-45),q=exactPolar(...b,18,middle+45);
      add('path',{d:'M '+p.join(' ')+' L '+[p[0]+q[0]-b[0],p[1]+q[1]-b[1]].join(' ')+' L '+q.join(' '),stroke:'#16796e','stroke-width':2,fill:'none','data-ag-aux-annotation':'right'});return
    }model.angleNotation=[{names:['A','B','C'],sweepMode:m.directed?'directed':'minor',kind:notation==='right'?'right':notation==='angle2'?'angle2':notation==='angle3'?'angle3':'angle1',labelMode:notation==='angle-custom'?'custom':notation==='angle-measured'&&calibrated?'measured':'none',label:value}]}else {const group=auxMarks.filter(n=>sameAnnotationEdge(n,a,b));if(group[0]!==m)return;for(const n of group)labSetLineMark(model,[0,1],lineAnnotationFamily(n),Number(n.notation.slice(-1)))}labNotation(model,(d,k)=>add('path',{d,stroke:'#16796e','stroke-width':2,fill:'none','data-ag-aux-annotation':k}),(p,v)=>{const t=add('text',{x:p[0],y:p[1],'text-anchor':'middle','font-size':13,fill:'#16796e','paint-order':'stroke',stroke:'white','stroke-width':3,'data-ag-aux-annotation-value':'1'});t.textContent=v});return}const attrs={stroke:'#ad762b','stroke-width':preview?1.5:2,fill:'none','stroke-dasharray':'6 4',...(preview?{'data-ag-aux-preview':'1'}:{'data-ag-aux-mark':m.kind})};if(m.kind==='point')add('circle',{...attrs,cx:m.a[0],cy:m.a[1],r:4,fill:'#ad762b','stroke-dasharray':''});else if(['segment','ray','line'].includes(m.kind)){const v=svg.viewBox.baseVal,bounds=[v.x,v.y,v.width,v.height],ends=m.kind==='segment'?[m.a,m.b]:labDist(m.a,m.b)>1?labStraightEnds(m.a,labAngle(m.a,m.b),bounds,m.kind==='line'):[m.a,m.b];add('line',{...attrs,x1:ends[0][0],y1:ends[0][1],x2:ends[1][0],y2:ends[1][1]})}else if(m.kind==='arc')add('path',{...attrs,d:labArcPath(m.a,m),'data-ag-arc-start':m.start,'data-ag-arc-sweep':m.sweep,'data-ag-arc-radius':m.r,'data-ag-arc-centre':m.a.join(',')});else add('circle',{...attrs,cx:m.a[0],cy:m.a[1],r:m.r})}for(const m of auxMarks)draw(m);if(inkDraft)draw(inkDraft.mark,true);if(angleHover&&auxMode==='annotate'&&angleKind()&&!annotationPick.length){const {o,from,sweep}=angleHover,r=30,p=exactPolar(...o,r,from),q=exactPolar(...o,r,from+sweep);add('path',{d:'M '+o.join(' ')+' L '+p.join(' ')+' A '+r+' '+r+' 0 '+(sweep>180?1:0)+' 0 '+q.join(' ')+' Z',fill:'#16796e','fill-opacity':.16,stroke:'#16796e','stroke-width':1.5,'data-ag-aux-angle-preview':'1'})}for(const p of annotationPick)add('circle',{cx:p[0],cy:p[1],r:7,fill:'none',stroke:'#16796e','stroke-width':2,'data-ag-aux-annotation-pick':'1'});const pose=physicalMode.compassPose();if(auxMode==='compass-arc'&&pose&&arcStart!==null){draw({kind:'point',a:exactPolar(...pose.centre,pose.radius,arcStart)},true);if(arcEnd!==null){const sweep=compassSweep(arcStart,arcEnd);if(Math.abs(sweep)>.01&&Math.abs(sweep)<359.99)draw({kind:'arc',a:pose.centre,r:pose.radius,start:arcStart,sweep},true)}}if(auxStart&&auxPreview){if(auxMode==='annotate'&&annotationKind()==='arrow')draw({kind:'annotation',notation:'arrow',a:auxStart,b:auxPreview},true);if(['segment','ray','line'].includes(auxMode))draw({kind:auxMode,a:auxStart,b:auxPreview},true);if(auxMode==='circle')draw({kind:'circle',a:auxStart,r:labDist(auxStart,auxPreview)},true)}if(auxStart)draw({kind:'point',a:auxStart},true);if(lockedEdge)add('line',{x1:lockedEdge.a[0],y1:lockedEdge.a[1],x2:lockedEdge.b[0],y2:lockedEdge.b[1],stroke:'#16796e','stroke-width':3,'data-ag-aux-edge-guide':'1'});edgeButton.hidden=true;followEdge=true;for(const b of auxBar.querySelectorAll('[data-ag-aux="circle"]'))b.hidden=followEdge;edgeButton.setAttribute('aria-pressed',String(followEdge));edgeButton.classList.toggle('gd-btn--primary',followEdge);traceCompass.hidden=!pose;traceArc.hidden=!pose;traceArc.setAttribute('aria-pressed',String(auxMode==='compass-arc'));const tracingArc=auxMode==='compass-arc'&&!!pose;arcDirection.hidden=arcClockwiseButton.hidden=arcConfirm.hidden=arcCancel.hidden=!tracingArc;arcDirection.setAttribute('aria-pressed',String(arcHand===1));arcClockwiseButton.setAttribute('aria-pressed',String(arcHand===-1));arcDirection.classList.toggle('gd-btn--primary',arcHand===1);arcClockwiseButton.classList.toggle('gd-btn--primary',arcHand===-1);const ccw=arcStart!==null&&arcEndChosen?mod(arcEnd-arcStart):null;arcDirection.querySelector('span').textContent='Anticlockwise'+(ccw===null?'':' · '+Math.round(ccw)+'°');arcClockwiseButton.querySelector('span').textContent='Clockwise'+(ccw===null?'':' · '+Math.round(mod(-ccw))+'°');arcConfirm.disabled=!arcEndChosen||ccw<.1||ccw>359.9;const annotationTools=auxBar.parentElement===annotationContent;for(const b of auxBar.querySelectorAll('[data-ag-aux]:not([data-ag-aux-guide])')){b.setAttribute('aria-pressed',String(b.dataset.agAux===auxMode));b.hidden=annotationTools&&['segment','ray','line','point','circle'].includes(b.dataset.agAux)}traceCompass.hidden=traceArc.hidden=annotationTools||!pose;auxUndo.disabled=!auxHistory.length;auxClear.disabled=!auxMarks.length;auxStatus.textContent=auxMode==='compass-arc'?(arcStart===null?'Arc · Choose the start direction.':!arcEndChosen?'Arc · Choose the end direction.':'Arc · Choose clockwise or anticlockwise, then confirm.'):auxMode==='erase'?'Tap an auxiliary mark to remove it. Original geometry is protected.':auxMode==='point'?'Tap to mark a point or intersection.':auxMode==='circle'?(auxStart?'Tap the radius endpoint.':'Tap the centre of the circle.'):(auxMode==='ray'?(auxStart?'Tap a second point to set the ray direction.':'Tap the ray origin.'):auxMode==='line'?(auxStart?'Tap a second point to extend the line in both directions.':'Tap a point on the line.'):(auxStart?'Tap the second endpoint.':'Tap the first endpoint.'));if(followEdge&&straightMode())auxStatus.textContent=lockedEdge?'Pencil · Choose the end along the highlighted edge.':physicalMode.drawingEdges().length?'Pencil · Start on an instrument edge.':'Pencil · Position a ruler, protractor or set square first.';auxToggle.setAttribute('aria-pressed',String(!!auxMode&&auxBar.parentElement===geometryContent));annotateButton.setAttribute('aria-pressed',String(!annotationSet.hidden));annotationPanel.hidden=auxMode!=='annotate';const noteKind=annotationKind(),noteSelected=noteKind==='ink-edit'?isInk(auxMarks[selectedNote]):auxMarks[selectedNote]?.notation===(noteKind==='arrow-edit'?'arrow':'text');
    annotationText.hidden=!['length','angle-custom','text'].includes(noteKind)&&!(noteKind==='text-edit'&&noteSelected);
    annotationText.maxLength=['text','text-edit'].includes(noteKind)?80:30;annotationText.placeholder=['text','text-edit'].includes(noteKind)?'Write text or maths':'Value / unknown';
    noteActions.hidden=auxMode!=='annotate'||!['text-edit','arrow-edit','ink-edit'].includes(noteKind)||!noteSelected;noteApply.hidden=noteKind!=='text-edit';
    noteMove.setAttribute('aria-pressed',String(movingNote));
    if(auxMode==='annotate'&&noteKind==='text')auxStatus.textContent='Text · Enter a note, then tap anywhere on the paper.';
    else if(auxMode==='annotate'&&['pen','highlighter'].includes(noteKind))auxStatus.textContent=(noteKind==='pen'?'Pen':'Highlighter')+' · Press and drag on the paper.';
    else if(auxMode==='annotate'&&noteKind==='ink-edit')auxStatus.textContent=movingNote?'Move stroke · Tap its new starting position.':noteSelected?'Edit stroke · Move or remove.':'Edit stroke · Tap an existing pen or highlighter mark.';
    else if(auxMode==='annotate'&&noteKind==='arrow')auxStatus.textContent=auxStart?'Arrow · Tap the feature to point at.':'Arrow · Tap the start of the arrow.';
    else if(auxMode==='annotate'&&noteKind==='arrow-edit')auxStatus.textContent=movingNote?'Move arrow · Tap its new tail position.':noteSelected?'Edit arrow · Move or remove the selected arrow.':'Edit arrow · Tap an existing arrow.';
    else if(auxMode==='annotate'&&noteKind==='text-edit')auxStatus.textContent=movingNote?'Move text · Tap its new position.':noteSelected?'Edit text · Apply the new wording, move or remove.':'Edit text · Tap an existing note.';
    else if(auxMode==='annotate')auxStatus.textContent=/^(equal|parallel)/.test(annotationKind())?'Marking · Tap a segment.':annotationKind()==='length'?'Dimension · Choose two points'+(!calibrated?' and enter the known value.':'.'):'Angle · '+(annotationPick.length===1?'Tap the vertex (corner).':annotationPick.length===2?'Tap the second arm point.':'Tap inside the minor or reflex angle, or choose first arm point, vertex and second arm point for the smaller angle.');if(auxMode==='annotate'&&annotationFeedback)auxStatus.textContent=annotationFeedback;}
  function chooseAux(mode){if(mode==='circle')return;auxMode=mode;resetAuxDraft();paintAux()}
  for(const [id,label] of [['segment','Segment'],['ray','Ray'],['line','Line'],['point','Point'],['erase','Erase']]){const b=instrumentButton(auxBar,id==='circle'?'compass':id,label,label+' auxiliary mark',()=>chooseAux(id),'agAux');b.dataset.agAux=id;b.classList.add('gd-ag-inspect-btn')}
  const annotationPanel=document.createElement('div');annotationPanel.dataset.agAuxAnnotationPanel='1';annotationPanel.hidden=true;annotationPanel.className='gd-ag-inspect-tools';const annotationSelect=document.createElement('select');annotationSelect.className='gd-select';annotationSelect.dataset.agAuxAnnotationKind='1';annotationSelect.setAttribute('aria-label','Annotation kind');for(const [v,l] of [['equal1','Equal · one tick'],['equal2','Equal · two ticks'],['equal3','Equal · three ticks'],['parallel1','Parallel · one arrow'],['parallel2','Parallel · two arrows'],['parallel3','Parallel · three arrows'],['angle1','Angle · one arc'],['angle2','Angle · two arcs'],['angle3','Angle · three arcs'],['right','Right angle'],['angle-custom','Angle value / unknown'],...(calibrated?[['angle-measured','Measured angle']]:[]),['length','Length / distance'],['text','Free text / maths'],['text-edit','Edit text'],['arrow','Pointer arrow'],['arrow-edit','Edit arrow'],['pen','Freehand pen'],['highlighter','Highlighter'],['ink-edit','Edit pen / highlighter']]){const o=document.createElement('option');o.value=v;o.textContent=l;annotationSelect.append(o)}annotationSelect.onchange=()=>{resetAuxDraft();if(['text','text-edit'].includes(annotationKind()))annotationText.value='';paintAux()};const annotationText=document.createElement('input');annotationText.className='gd-input';annotationText.inputMode='none';annotationText.autocomplete='off';annotationText.dataset.gdKeypad='label';annotationText.maxLength=30;annotationText.dataset.agAuxAnnotationText='1';annotationText.placeholder='Value / unknown';annotationText.setAttribute('aria-label','Annotation value');annotationPanel.append(annotationSelect,annotationText);
  const noteActions=document.createElement('span');noteActions.className='gd-ag-inspect-tools';noteActions.hidden=true;noteActions.dataset.agAuxNoteActions='1';
  const noteApply=instrumentButton(noteActions,'check','Apply','Apply edited note',()=>{const note=auxMarks[selectedNote],value=annotationText.value.trim();if(note?.notation!=='text'||!value||value===note.value)return;auxSnapshot();note.value=value;movingNote=false;paintAux()},'agAuxNote');noteApply.dataset.agAuxNote='apply';
  const noteMove=instrumentButton(noteActions,'move','Move','Place selected note elsewhere on the paper',()=>{if(!['text','arrow','pen','highlighter'].includes(auxMarks[selectedNote]?.notation))return;movingNote=!movingNote;paintAux()},'agAuxNote');noteMove.dataset.agAuxNote='move';
  const noteRemove=instrumentButton(noteActions,'erase','Remove','Remove selected note',()=>{if(!['text','arrow','pen','highlighter'].includes(auxMarks[selectedNote]?.notation))return;auxSnapshot();auxMarks.splice(selectedNote,1);selectedNote=-1;movingNote=false;annotationText.value='';paintAux()},'agAuxNote');noteRemove.dataset.agAuxNote='remove';
  annotationPanel.append(noteActions);auxBar.append(annotationPanel);
  const edgeButton=instrumentButton(auxBar,'snap','Follow edge','Constrain straight marks to a physical instrument edge',()=>{followEdge=!followEdge;resetAuxDraft();paintAux()},'agAux');
  edgeButton.dataset.agAuxGuide='edge';edgeButton.classList.add('gd-ag-inspect-btn');
  const traceCompass=instrumentButton(auxBar,'compass','Trace circle','Draw a circle using the positioned compass and its current opening',()=>{const pose=physicalMode.compassPose();if(!pose)return;auxSnapshot();auxMarks.push({kind:'circle',a:pose.centre,r:pose.radius});resetAuxDraft();paintAux()},'agAux');
  traceCompass.dataset.agAuxGuide='compass';traceCompass.classList.add('gd-ag-inspect-btn');
  const traceArc=instrumentButton(auxBar,'compass','Trace arc','Draw an arc at the current compass opening',()=>chooseAux('compass-arc'),'agAux');traceArc.dataset.agAuxGuide='arc';traceArc.classList.add('gd-ag-inspect-btn');
  const arcDirection=instrumentButton(auxBar,'flip','Anticlockwise','Choose anticlockwise sweep',()=>{arcHand=1;paintAux()},'agAux');arcDirection.dataset.agAuxGuide='arc-direction';arcDirection.classList.add('gd-ag-inspect-btn');
  const arcClockwiseButton=instrumentButton(auxBar,'flip','Clockwise','Choose clockwise sweep',()=>{arcHand=-1;paintAux()},'agAux');arcClockwiseButton.dataset.agAuxGuide='arc-clockwise';arcClockwiseButton.classList.add('gd-ag-inspect-btn');
  const arcConfirm=instrumentButton(auxBar,'compass','Draw arc','Commit selected arc',()=>{const pose=physicalMode.compassPose();if(!pose||!arcEndChosen)return;const sweep=compassSweep(arcStart,arcEnd);if(Math.abs(sweep)<.1||Math.abs(sweep)>359.9)return;auxSnapshot();auxMarks.push({kind:'arc',a:pose.centre,r:pose.radius,start:arcStart,sweep});resetAuxDraft();paintAux()},'agAux');arcConfirm.dataset.agAuxGuide='arc-confirm';
  const arcCancel=instrumentButton(auxBar,'clear','Cancel arc','Cancel uncommitted arc',()=>chooseAux('point'),'agAux');arcCancel.dataset.agAuxGuide='arc-cancel';
  const auxUndo=instrumentButton(auxBar,'undo','Undo','Undo auxiliary mark',()=>{if(auxHistory.length)auxMarks=auxHistory.pop();resetAuxDraft();paintAux()},'agAux');auxUndo.classList.add('gd-ag-inspect-btn');const auxClear=instrumentButton(auxBar,'clear','Clear marks','Remove all auxiliary marks',()=>{if(auxMarks.length){auxSnapshot();auxMarks=[]}resetAuxDraft();paintAux()},'agAux');auxClear.classList.add('gd-ag-inspect-btn');auxBar.append(auxStatus);
  // A single physical instrument toolbar; auxiliary drawing stays independent.
  const physicalMode=mountAngleMeasurement(box,svg,{}, {inspectionPoints:points,snapModel:auxModel,calibrated,onChoose:()=>{stopAux();if(!annotationSet.hidden)closePanel(annotationSet,annotateButton)},isDrawing:()=>!!auxMode,onPoseChange:()=>{if(auxMode){resetAuxDraft();if(auxMode==='compass-arc'&&!physicalMode.compassPose())auxMode='segment'}paintAux()}});
  const bar=physicalMode.bar;
  const categories=document.createElement('div');categories.className='gd-ag-inspect-tools';categories.dataset.agChallengeToolbox='1';box.insertBefore(categories,svg);
  box.style.position='relative';
  const geometryButton=instrumentButton(categories,'geometry-set','Geometry set','Open or close the movable geometry set',()=>togglePanel(geometrySet,geometryButton),'agInspect');geometryButton.dataset.agInspect='geometry-set';
  const annotateButton=instrumentButton(categories,'annotate','Annotations','Open paper markings, dimensions and notes',()=>{if(!annotationSet.hidden&&auxMode==='annotate'){closePanel(annotationSet,annotateButton);return}openAnnotations()},'agInspect');annotateButton.dataset.agInspect='annotate';
  const clear=instrumentButton(categories,'clear','Clear','Remove instruments and auxiliary marks',()=>{stopAux();physicalMode.deactivate();if(auxMarks.length){auxSnapshot();auxMarks=[];paintAux()}},'agInspect');clear.classList.add('gd-ag-inspect-btn');
  const auxToggle=instrumentButton(bar,'pencil','Pencil','Draw using an actual instrument edge; select a tool to reposition it',()=>{if(auxMode&&auxBar.parentElement===geometryContent){stopAux();return}closePanel(annotationSet,annotateButton);geometryContent.append(auxBar);auxBar.hidden=false;chooseAux('segment');physicalMode.refresh();clampGeometryPanel(box,geometrySet)},'agInspect');auxToggle.dataset.agInspect='auxiliary';auxToggle.classList.add('gd-ag-inspect-btn');auxToggle.setAttribute('aria-pressed','false');
  // Keep the pencil in the same visual tool grid as the five instruments.
  const toolGrid=bar.querySelector('[data-ag-instrument]');toolGrid.insertBefore(toolGrid.querySelector('[data-ag-instrument-choice="compass"]'),toolGrid.querySelector('[data-ag-instrument-choice="square45"]'));toolGrid.append(auxToggle);
  const geometrySet=geometryPalette(box,'Maths geometry set',[bar,auxBar],'8px','52px',{onClose:()=>closePanel(geometrySet,geometryButton)});delete geometrySet.dataset.agFullPanel;geometrySet.dataset.agInvestigationGeometry='1';bar.dataset.agGeometrySetControls='1';const geometryContent=geometrySet.querySelector('.gd-ag-full-panel-content');
  const annotationSet=geometryPalette(box,'Annotations',[],'calc(100% - 300px)','52px',{onClose:()=>closePanel(annotationSet,annotateButton)});delete annotationSet.dataset.agFullPanel;annotationSet.dataset.agInvestigationAnnotations='1';const annotationContent=annotationSet.querySelector('.gd-ag-full-panel-content');
  geometrySet.hidden=annotationSet.hidden=true;geometryButton.setAttribute('aria-expanded','false');annotateButton.setAttribute('aria-expanded','false');
  function showPanel(panel,button){panel.hidden=false;button.setAttribute('aria-expanded','true');for(const other of [geometrySet,annotationSet])other.style.zIndex=other===panel?'3':'2';clampGeometryPanel(box,panel)}
  function closePanel(panel,button){if(auxBar.parentElement===panel.querySelector('.gd-ag-full-panel-content'))stopAux();panel.hidden=true;button.setAttribute('aria-expanded','false');if(panel===annotationSet)annotateButton.setAttribute('aria-pressed','false')}
  function togglePanel(panel,button){if(panel.hidden)showPanel(panel,button);else closePanel(panel,button)}
  function openAnnotations(){annotationContent.append(auxBar);auxBar.hidden=false;chooseAux('annotate');physicalMode.refresh();showPanel(annotationSet,annotateButton);annotateButton.setAttribute('aria-pressed','true')}
  if(activate)physicalMode.activate();if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(!box.isConnected){observer.disconnect();return}clampGeometryPanel(box,geometrySet);clampGeometryPanel(box,annotationSet)});observer.observe(box)}

  function inkPoint(e){const m=svg.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return [p.x,p.y]}
  function appendInk(e,force=false){const p=inkPoint(e),ps=inkDraft?.mark.points;if(!p||!ps)return;const d=labDist(ps[ps.length-1],p);if(d<(force?.001:1))return;if(ps.length>=2048){inkDraft.mark.points=ps.filter((_,i)=>i%2===0||i===ps.length-1)}inkDraft.mark.points.push(p)}
  function beginInk(e){const p=inkPoint(e);if(!p)return;inkDraft={id:e.pointerId,mark:{kind:'annotation',notation:annotationKind(),anchor:p.slice(),points:[p]}};try{svg.setPointerCapture(e.pointerId)}catch(_){}paintAux()}
  function finishInk(e){if(inkDraft?.id!==e.pointerId)return;e.preventDefault();if(e.type==='pointerup'){appendInk(e,true);auxSnapshot();auxMarks.push(inkDraft.mark)}cancelInk();paintAux()}
  for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,finishInk);
  svg.addEventListener('pointermove',e=>{if(inkDraft){if(inkDraft.id===e.pointerId){e.preventDefault();appendInk(e);paintAux()}return}if(auxMode){const q=auxPosition(e);if(q&&auxMode==='annotate'&&angleKind()&&!annotationPick.length){angleHover=angleAt(q);paintAux();return}if(q&&auxMode==='compass-arc'&&arcStart!==null&&!arcEndChosen){arcEnd=compassAngle(q.raw,q.tol);paintAux()}else if(q&&auxStart){if(q.start){auxStart=q.start;lockedEdge=q.edge}auxPreview=auxMode==='annotate'&&annotationKind()==='arrow'?q.raw:q.p;paintAux()}}});
  svg.addEventListener('pointerdown',e=>{if(auxMode&&e.button===0){if(inkDraft)return;if(auxMode==='annotate'&&['pen','highlighter'].includes(annotationKind())){e.preventDefault();beginInk(e);return}const q=auxPosition(e);if(!q)return;e.preventDefault();if(q.needsEdge){paintAux();return}if(auxMode==='annotate'){annotate(q);paintAux();return}if(auxMode==='compass-arc'){const pose=physicalMode.compassPose(),a=compassAngle(q.raw,q.tol);if(!pose||a===null)return;if(arcStart===null)arcStart=a;else{arcEnd=a;arcEndChosen=true}}else if(auxMode==='erase'){const hits=auxMarks.map((m,i)=>({i,d:auxDistance(m,q.raw)})).filter(m=>m.d<=q.tol).sort((a,b)=>a.d-b.d);if(hits.length){auxSnapshot();auxMarks.splice(hits[0].i,1)}}else if(auxMode==='point'){if(!auxMarks.some(m=>m.kind==='point'&&labDist(m.a,q.p)<.001)){auxSnapshot();auxMarks.push({kind:'point',a:q.p})}}else if(!auxStart){auxStart=q.p;auxPreview=q.p;lockedEdge=q.edge}else if(labDist(q.start||auxStart,q.p)>1){const first=q.start||auxStart;auxSnapshot();auxMarks.push(auxMode==='circle'?{kind:'circle',a:first,r:labDist(first,q.p)}:{kind:auxMode,a:first,b:q.p});auxStart=null;auxPreview=null;lockedEdge=null}paintAux();return}});
 }


 // Independent measurement: the pupil places and aligns the same instrument
 // used in the explorer. No computed answer or target angle is displayed.
 function mountAngleMeasurement(box,svg,d,{inspectionPoints=null,snapModel=null,calibrated=false,onChoose=null,isDrawing=()=>false,onPoseChange=null}={}){
  const N='http://www.w3.org/2000/svg',vertex=[400,220],rays=[mod(d.rotation||0),mod((d.rotation||0)+d.angle)],radius=inspectionPoints?155:208;
  let active=false,centre=null,start=0,aligned=false,full=false,direction=1,drag=null,preview=null,kind='protractor',corner=0,opening=100,rulerSize=calibrated?400:320,keep=false,slide=false,docked=false,pickup=false,pickAnchor=null;
  const parked=new Map();
  const pose=()=>({kind,centre:centre?.slice()||null,start,aligned,full,direction,corner,opening,rulerSize});
  function loadPose(p){({kind,centre,start,aligned,full,direction,corner,opening,rulerSize=calibrated?400:320}=p);centre=centre?.slice()||null;slide=false;docked=false;drag=null;preview=null}
  const bar=document.createElement('div');bar.className='gd-ag-inspect-tools';
  const message=document.createElement('span');message.className='gd-ag-inspect-message';message.setAttribute('role','status');
  const layer=document.createElementNS(N,'g');layer.setAttribute('data-ag-measure-overlay','1');layer.setAttribute('pointer-events','none');svg.append(layer);
  function button(id,label,fn){const b=instrumentButton(bar,id,label,label,fn,'agMeasure');b.classList.add('gd-ag-inspect-btn');return b}
  const show=button('show','Protractor',()=>{active=!active;if(!active){centre=null;aligned=false;preview=null;parked.clear();slide=false;docked=false}paint()});
  // Reuse the construction toolbar's labelled instrument icons. Selecting
  // a different utensil retains its current centre and orientation.
  const instrumentChoices=[];
  if(inspectionPoints){
   show.hidden=true;
   const palette=document.createElement('div');palette.dataset.agInstrument='1';palette.setAttribute('role','group');palette.setAttribute('aria-label','Physical instruments');palette.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:4px;max-width:100%';
   bar.append(palette);
   for(const [value,label] of [['protractor','Protractor'],['ruler','Ruler'],['square45','45° set square'],['square30','30°–60° set square'],['compass','Compass']]){
    const b=instrumentButton(palette,value,label,'Use '+label,()=>{onChoose?.();if(value!==kind||!active){pickup=false;pickAnchor=null;const previous=pose(),saved=parked.get(value);if(keep&&active&&centre&&value!==kind)parked.set(kind,previous);if(saved){parked.delete(value);loadPose(saved)}else if(keep&&active&&centre&&value!==kind){const p=initialCentre();loadPose({kind:value,centre:[p[0]+25*parked.size,p[1]-25*parked.size],start:0,aligned:false,full:false,direction:1,corner:0,opening:100})}else{kind=value;slide=false;docked=false}}active=true;drag=null;preview=null;if(!centre)centre=initialCentre();paint();onPoseChange?.()},'agMeasure');b.classList.add('gd-ag-inspect-btn');b.dataset.agInstrumentChoice=value;b.setAttribute('aria-label',label);b.style.minHeight='44px';instrumentChoices.push([value,b]);
   }
  }
  const keepButton=inspectionPoints&&onChoose?button('duplicate','Keep instruments on paper',()=>{keep=!keep;if(!keep){parked.clear();slide=false;docked=false}paint();onPoseChange?.()}):null;
  if(keepButton)keepButton.dataset.agMeasure='keep-instruments';
  const slideButton=inspectionPoints&&onChoose?button('move','Slide along ruler',()=>{slide=!slide;if(!slide)docked=false;paint();onPoseChange?.()}):null;
  if(slideButton)slideButton.dataset.agMeasure='slide-along-ruler';
  const alignBase=inspectionPoints&&onChoose?button('snap','Align base to ruler',()=>{if(docked){unlockDock();paint();onPoseChange?.();return}const r=parked.get('ruler');if(!r||!centre||!kind.startsWith('square'))return;start=r.start;direction=r.direction;centre=dockedCentre(centre,r);aligned=true;slide=true;docked=true;paint();onPoseChange?.()}):null;
  if(alignBase)alignBase.dataset.agMeasure='align-base-to-ruler';
  function dockedCentre(p,r){const u=[Math.cos(r.start*D),-Math.sin(r.start*D)],{v}=squareGeometry([0,0],r.start,kind,corner,r.direction),length=labDist([0,0],v),max=Math.max(0,(r.rulerSize??(calibrated?400:320))-length);return labAt(r.centre,u,Math.max(0,Math.min(max,labDot(labSub(p,r.centre),u))))}
  function unlockDock(){docked=false;slide=false}
  const radiusPickup=inspectionPoints?button('compass','Pick up radius',()=>{onChoose?.();pickup=!pickup;pickAnchor=pickup?centre?.slice()||null:null;preview=null;paint()}):null;
  if(radiusPickup)radiusPickup.dataset.agMeasure='radius-pickup';
  const radiusTransfer=inspectionPoints?button('segment','Between two points',()=>{pickup=true;pickAnchor=null;preview=null;paint()}):null;if(radiusTransfer)radiusTransfer.dataset.agMeasure='radius-transfer';
  const radiusCancel=inspectionPoints?button('clear','Cancel pickup',()=>{pickup=false;pickAnchor=null;preview=null;paint()}):null;if(radiusCancel)radiusCancel.dataset.agMeasure='radius-cancel';
  const cornerBtn=button('corner','Corner',()=>{unlockDock();corner=(corner+1)%3;paint();onPoseChange?.()});
  const format=button('format','360° protractor',()=>{full=!full;paint();onPoseChange?.()});
  const flip=button('flip','Flip',()=>{unlockDock();direction*=-1;paint();onPoseChange?.()});
  const left=button('left','−1°',()=>{unlockDock();start=mod(start-1);aligned=true;paint();onPoseChange?.()});
  const right=button('right','+1°',()=>{unlockDock();start=mod(start+1);aligned=true;paint();onPoseChange?.()});
  const reset=button('reset','Reset',()=>{pickup=false;pickAnchor=null;unlockDock();centre=null;aligned=false;start=0;direction=1;preview=null;paint();onPoseChange?.()});
  const remove=inspectionPoints&&onChoose?button('clear','Remove instrument',()=>{pickup=false;pickAnchor=null;const next=[...parked.values()].at(-1);if(next){parked.delete(next.kind);loadPose(next)}else{active=false;centre=null;aligned=false;drag=null;preview=null;slide=false;docked=false}paint();onPoseChange?.()}):null;
  if(remove)remove.dataset.agMeasure='remove-instrument';
  bar.append(message);box.insertBefore(bar,svg);
  function el(tag,attrs){const n=document.createElementNS(N,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));layer.append(n);return n}
  function initialCentre(){const v=svg.viewBox.baseVal;return [v.x+v.width*.36,v.y+v.height*.76]}
  function point(e){const m=svg.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return [p.x,p.y]}
  function tol(){const m=svg.getScreenCTM();return m?Math.min(60,26/Math.hypot(m.a,m.b)):25}
  function snapCentre(p){if(snapModel)return labSnap(snapModel(),p,tol(),true).p;const candidates=inspectionPoints||[vertex],nearest=candidates.reduce((a,b)=>labDist(a,p)<labDist(b,p)?a:b);return labDist(nearest,p)<=tol()?nearest.slice():p}
  function orientation(p){const a=labAngle(centre,p),delta=(u,v)=>Math.min(mod(u-v),mod(v-u));const candidates=inspectionPoints?(snapModel?snapModel().points:inspectionPoints).filter(p=>labDist(p,centre)>.01).map(p=>labAngle(centre,p)):rays;const nearest=candidates.reduce((u,v)=>delta(u,a)<=delta(v,a)?u:v,a+180);return (inspectionPoints||labDist(centre,vertex)<.01)&&delta(nearest,a)<=5?nearest:mod(Math.round(a))}
  function paint(){
   layer.replaceChildren();show.setAttribute('aria-pressed',String(active));show.classList.toggle('gd-btn--primary',active);
   for(const [value,b] of instrumentChoices){const chosen=active&&kind===value,retained=parked.has(value);b.setAttribute('aria-pressed',String(chosen));b.classList.toggle('gd-btn--primary',chosen);b.dataset.agInstrumentRetained=String(retained);b.style.outline=retained?'2px solid #16796e':'';b.title=retained?'Select retained '+b.getAttribute('aria-label'):b.getAttribute('aria-label')}
   for(const b of [format,flip,left,right,reset,cornerBtn])b.hidden=!active;format.hidden=!active||kind!=='protractor';cornerBtn.hidden=!active||!kind.startsWith('square');left.hidden=right.hidden=!active||kind==='compass';
   for(const b of [flip,left,right])b.disabled=!centre;
   format.querySelector('span').textContent=full?'180° protractor':'360° protractor';flip.hidden=!active||kind==='compass'||(kind==='protractor'&&full);
   if(remove)remove.hidden=!active;
   if(!active||kind!=='compass'||!centre||isDrawing()){pickup=false;pickAnchor=null}
   if(radiusPickup){radiusPickup.hidden=!active||kind!=='compass'||!centre||isDrawing()||pickup;radiusTransfer.hidden=!pickup||!pickAnchor;radiusCancel.hidden=!pickup}
   if(keepButton){keepButton.setAttribute('aria-pressed',String(keep));keepButton.classList.toggle('gd-btn--primary',keep)}
   if(slideButton){slideButton.hidden=!active||!kind.startsWith('square')||!parked.has('ruler');slideButton.setAttribute('aria-pressed',String(slide));slideButton.classList.toggle('gd-btn--primary',slide)}
   if(alignBase){alignBase.hidden=!active||!centre||!kind.startsWith('square')||!parked.has('ruler');alignBase.setAttribute('aria-pressed',String(docked));alignBase.classList.toggle('gd-btn--primary',docked);const title=docked?'Release ruler':'Align base to ruler';alignBase.querySelector('span').textContent=title;alignBase.setAttribute('aria-label',title);alignBase.title=title}
   svg.style.touchAction=active||isDrawing()?'none':'auto';
   message.textContent=!active?(inspectionPoints?'Select an instrument when you are ready to measure.':'Select the protractor when you are ready to measure.'):!centre?'Tap the angle vertex to position the centre.':!aligned?'Tap or slide along an arm to align the zero line.':'Read the correct scale. Drag a graduation to realign, or drag the centre to reposition.';
   if(isDrawing())message.textContent=active?'Instrument stays in place while drawing. Select its icon to move or rotate it again.':'Draw temporary marks. Select an instrument when needed.';
   if(!active)return;
   for(const p of parked.values())drawPose(p,false);
   if(inspectionPoints&&!isDrawing()){message.textContent=!centre?'Tap to position the instrument.':kind==='compass'?'Drag the centre to move; drag the radius handle to change its opening.':'Drag the centre to move; drag the amber handle to rotate. No answer is calculated.';if(kind==='ruler')message.textContent+=' Drag the green square to change its length.';if(keep)message.textContent+=' Kept instruments stay on the paper; select their icons to move them.';if(docked)message.textContent+=' Drag the centre along the ruler edge. Choose Release ruler to move freely.';else if(slide)message.textContent+=' Slide mode: move the centre parallel to the retained ruler.';else if(kind.startsWith('square'))message.textContent+=parked.has('ruler')?' Choose Align base to ruler to slide without rotating.':' To dock: turn on Keep instruments, position a ruler, then select the set square again.'}
   if(!centre&&preview){const q=snapCentre(preview);if(labDist(q,preview)<.001&&(inspectionPoints||labDist(q,vertex)<.001))el('circle',{cx:q[0],cy:q[1],r:12,fill:'#c5e3da',stroke:'#287c70','stroke-width':2})}
   if(!centre)return;
   drawPose(pose(),true);
   if(pickup){message.textContent=pickAnchor?'Radius · Choose the other point or intersection.':'Radius · Choose the first point or intersection.';const hit=preview&&pickupTarget(preview);if(pickAnchor){el('circle',{cx:pickAnchor[0],cy:pickAnchor[1],r:7,fill:'none',stroke:'#16796e','stroke-width':2,'data-ag-inspection-radius-anchor':'1'});if(hit&&labDist(pickAnchor,hit)>1e-7){el('line',{x1:pickAnchor[0],y1:pickAnchor[1],x2:hit[0],y2:hit[1],stroke:'#16796e','stroke-width':2,'stroke-dasharray':'5 4','data-ag-inspection-radius-preview':'1'});if(calibrated){const t=el('text',{x:(pickAnchor[0]+hit[0])/2,y:(pickAnchor[1]+hit[1])/2-8,'text-anchor':'middle',fill:'#16796e','font-size':13,'paint-order':'stroke',stroke:'white','stroke-width':3});t.textContent=(labDist(pickAnchor,hit)/40).toFixed(1)+' cm'}}}if(hit)el('circle',{cx:hit[0],cy:hit[1],r:6,fill:'none',stroke:'#16796e','stroke-width':2,'data-ag-inspection-radius-target':'1'})}
  }
  function pickupTarget(p){if(!snapModel)return null;const hit=labSnap(snapModel(),p,tol(),true);return ['Vertex','Intersection'].includes(hit.kind)?hit.p:null}
  function drawPose(p,selected){
   const {kind,centre,start,direction,full,corner,opening,rulerSize=calibrated?400:320}=p;if(!centre)return;
   const before=layer.children.length;
   let handleRadius=radius;if(kind==='protractor')G.instruments.protractor(layer,{x:centre[0],y:centre[1],radius,start,direction,full});else if(kind==='ruler'){handleRadius=rulerSize;G.instruments.ruler(layer,{x:centre[0],y:centre[1],width:handleRadius,length:handleRadius/40,height:44,tickHeight:23,angle:start,side:direction,labelSize:11,unitLabel:calibrated})}else if(kind.startsWith('square')){handleRadius=140;drawSquare(layer,centre,start,kind,corner,direction)}else{handleRadius=opening;el('circle',{cx:centre[0],cy:centre[1],r:opening,fill:'none',stroke:'#789097','stroke-opacity':.42,'stroke-width':1.1,'stroke-dasharray':'3 6','data-geometry-instrument':'compass'})}
   const body=layer.children[before];if(body){body.setAttribute('data-ag-instrument-pose',kind);body.setAttribute('data-ag-instrument-retained',String(!selected))}
   if(kind==='ruler'&&body)body.setAttribute('data-ag-ruler-length',String(rulerSize/40));
   if(!selected)return;
   if(docked&&kind.startsWith('square')){const {v}=squareGeometry(centre,start,kind,corner,direction);el('line',{x1:centre[0],y1:centre[1],x2:v[0],y2:v[1],stroke:'#16796e','stroke-width':2.6,'data-ag-docked-square-base':'1'})}
   // The drawing handle must use the same exact geometry as the instrument edge.
   const zero=exactPolar(...centre,handleRadius,start);
   el('line',{x1:centre[0],y1:centre[1],x2:zero[0],y2:zero[1],stroke:'#b77b32','stroke-width':2.5});
   el('circle',{cx:centre[0],cy:centre[1],r:7,fill:'#fff',stroke:'#287c70','stroke-width':2,'data-ag-measure-centre':'1'});
   el('circle',{cx:zero[0],cy:zero[1],r:8,fill:'#e4b56a',stroke:'#fff','stroke-width':2,'data-ag-measure-handle':'1'});
   if(kind==='ruler'&&inspectionPoints&&!isDrawing()){const q=exactPolar(...zero,34,start+90*direction),rr=9;el('rect',{x:q[0]-rr,y:q[1]-rr,width:2*rr,height:2*rr,rx:3,fill:'white',stroke:'#16796e','stroke-width':2,'data-ag-measure-resize':'1','pointer-events':'all',cursor:'grab','aria-label':'Resize ruler'});const a=exactPolar(...q,6,start+180),b=exactPolar(...q,6,start);el('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#16796e','stroke-width':2,'pointer-events':'none'})}
  }
  svg.addEventListener('pointerdown',e=>{
   if(!active||isDrawing()||e.button!==0)return;const p=point(e);if(!p)return;e.preventDefault();
   if(pickup){const hit=pickupTarget(p);if(!hit)return;if(!pickAnchor){pickAnchor=hit.slice();paint();return}const radius=labDist(pickAnchor,hit);if(radius>1e-7){opening=radius;pickup=false;pickAnchor=null;preview=null;paint();onPoseChange?.()}return}
   if(!centre){centre=snapCentre(p);aligned=false;preview=null;paint();return}
   const resizePoint=kind==='ruler'?exactPolar(...exactPolar(...centre,rulerSize,start),34,start+90*direction):null;
   const resize=inspectionPoints&&resizePoint&&(e.target.closest?.('[data-ag-measure-resize]')||labDist(p,resizePoint)<=12);
   drag={id:e.pointerId,kind:resize?'resize':labDist(p,centre)<=tol()?'centre':'rotate',origin:centre.slice()};
   if(resize){const t={kind:'ruler',x:centre[0],y:centre[1],angle:start,size:rulerSize,hand:direction,snap:false};drag.resize=G.instruments.beginGesture(t,p,'resize',e.pointerId)}
   if(drag.kind==='rotate'&&labDist(p,centre)>10){if(docked)unlockDock();start=orientation(p);if(kind==='compass')opening=Math.max(5,labDist(p,centre));aligned=true}
   try{svg.setPointerCapture(e.pointerId)}catch(_){}paint();
  });
  svg.addEventListener('pointermove',e=>{
   if(!active||isDrawing())return;const p=point(e);if(!p)return;
   if(pickup){preview=p;paint();return}
   if(!centre){preview=p;paint();return}
   if(!drag||drag.id!==e.pointerId)return;e.preventDefault();
   if(drag.kind==='resize'){G.instruments.moveGesture(drag.resize,p,G.instruments.screenScale(svg),{spec:G.instruments.rulerSpec(40),step:4});rulerSize=drag.resize.t.size}else if(drag.kind==='centre'){if(slide&&parked.has('ruler')){const r=parked.get('ruler'),u=[Math.cos(r.start*D),-Math.sin(r.start*D)],q=labAt(drag.origin,u,labDot(labSub(p,drag.origin),u));centre=docked?dockedCentre(q,r):q}else centre=snapCentre(p)}else if(labDist(p,centre)>10){if(docked)unlockDock();start=orientation(p);if(kind==='compass')opening=Math.max(5,labDist(p,centre));aligned=true}paint();
  });
  const finish=e=>{if(drag?.id!==e.pointerId)return;if(drag.kind==='resize'){const p=point(e);if(e.type==='pointerup'&&p)G.instruments.moveGesture(drag.resize,p,G.instruments.screenScale(svg),{spec:G.instruments.rulerSpec(40),step:4});rulerSize=G.instruments.finishGesture(drag.resize,e.type==='pointerup').size;drag=null;paint();onPoseChange?.()}else drag=null};svg.addEventListener('pointerup',finish);svg.addEventListener('pointercancel',finish);svg.addEventListener('lostpointercapture',finish);
  function drawingEdges(){return active?[...edgesFor(pose()),...[...parked.values()].flatMap(edgesFor)]:[]}
  function edgesFor(p){
    const {kind,centre,start,direction,full,corner,rulerSize=calibrated?400:320}=p;
    if(!centre||kind==='compass')return [];
    if(kind.startsWith('square')){const {v,w}=squareGeometry(centre,start,kind,corner,direction);return [{a:centre.slice(),b:v},{a:centre.slice(),b:w},{a:v,b:w}]}
    const exact=(r,a)=>[centre[0]+r*Math.cos(a*D),centre[1]-r*Math.sin(a*D)];
    if(kind==='ruler')return [{a:centre.slice(),b:exact(rulerSize,start)}];
    return full?[]:[{a:exact(radius,start+180),b:exact(radius,start)}];
  }
  paint();return {bar,activate(){if(!active)show.click()},deactivate(){if(active)show.click();else{centre=null;parked.clear();paint()}},parkForDigital(){active=false;pickup=false;pickAnchor=null;drag=null;preview=null;paint()},isActive:()=>active,refresh(){drag=null;preview=null;paint()},drawingEdges,compassPose:()=>active&&centre&&kind==='compass'?{centre:centre.slice(),radius:opening}:null};
 }


 // Use the construction engine's planar faces, from the actual visible boundary
 // and marked geometric dividers only (never angle ticks, labels or dimension guides).
 function polygonVisibleFaces(svg,outline){
   const boundary=JSON.parse(outline.getAttribute('data-ag-region-boundary')||'[]');
   if(!validRegion(boundary,boundary.map((_,i)=>i)))return {boundary,faces:[]};
   const st=labEmpty(true);st.points=boundary.map(p=>p.slice());st.names=boundary.map((_,i)=>pointName(i));st.segments=boundary.map((_,i)=>[i,(i+1)%boundary.length]);
   const node=(p,name)=>{const i=st.points.findIndex(q=>labDist(p,q)<1e-6);if(i>=0)return i;st.points.push(p);st.names.push(name);return st.points.length-1};
   for(const [i,line] of [...svg.querySelectorAll('line[data-ag-quad-diagonal],line[data-ag-polygon-diagonal],line[data-ag-region-divider],line[data-ag-triangle-median]')].entries()){
     const a=[+line.getAttribute('x1'),+line.getAttribute('y1')],b=[+line.getAttribute('x2'),+line.getAttribute('y2')];if(![...a,...b].every(Number.isFinite)||labDist(a,b)<1e-6)continue;st.segments.push([node(a,'divider'+i+'a'),node(b,'divider'+i+'b')]);
   }
   return {boundary,faces:labFaces(st)};
 }
 function paintPolygonFaces(svg,outline,regions,geometry=polygonVisibleFaces(svg,outline)){
   svg.querySelectorAll('[data-ag-region-face]').forEach(n=>n.remove());
   let previous=outline;for(const region of regions){if(!region.faceKey)continue;const face=geometry.faces.find(f=>f.key===region.faceKey);if(!face)continue;const node=document.createElementNS('http://www.w3.org/2000/svg','path');for(const [k,v] of Object.entries({d:face.path,fill:REGION_COLOURS[region.colour]||REGION_COLOURS[0],'fill-opacity':.28,'fill-rule':'evenodd',stroke:'none','pointer-events':'none','data-ag-region':'1','data-ag-region-face':face.key}))node.setAttribute(k,v);previous.after(node);previous=node}
 }
 function mountPolygonRegions(box,svg,d,onChange){
   const outline=svg.querySelector('[data-ag-region-points]');if(!outline)return;
   const points=JSON.parse(outline.getAttribute('data-ag-region-points')),names=JSON.parse(outline.getAttribute('data-ag-region-names')),key=polygonRegionKey(d),N='http://www.w3.org/2000/svg';
   const geometry=polygonVisibleFaces(svg,outline);let active=false,method='inside',selected=[],colour=0,regions=(d.regionsByShape?.[key]||[]).slice();
   const bar=document.createElement('div');bar.className='gd-ag-inspect-tools';
   const toggle=document.createElement('button');toggle.type='button';toggle.className='gd-btn';toggle.textContent='Shade regions';toggle.dataset.agPolygonShade='1';bar.append(toggle);
   const actions=document.createElement('div');actions.className='gd-ag-lab-helpers';bar.append(actions);
   const status=document.createElement('span');status.className='gd-ag-inspect-message';status.setAttribute('role','status');bar.append(status);box.insertBefore(bar,svg);
   const layer=document.createElementNS(N,'g');layer.setAttribute('pointer-events','none');svg.append(layer);
   const colours=REGION_COLOURS.map((c,i)=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.style.cssText='width:32px;min-height:34px;background:'+c+';border:2px solid white';b.setAttribute('aria-label',['Green','Blue','Gold','Purple','Coral'][i]+' region');b.onclick=()=>{colour=i;paint()};actions.append(b);return b});
   function action(label,fn){const b=document.createElement('button');b.type='button';b.className='gd-btn';b.textContent=label;b.onclick=fn;actions.append(b);return b}
   const chooseInside=action('Click inside',()=>{method='inside';selected=[];paint()});chooseInside.dataset.agShadeMethod='inside';const chooseVertices=action('Choose vertices',()=>{method='vertices';selected=[];paint()});chooseVertices.dataset.agShadeMethod='vertices';
   const apply=action('Shade selected',()=>{if(!validRegion(points,selected))return;regions.push({ids:selected.slice(),colour});selected=[];commit()});
   const undo=action('Remove last',()=>{regions.pop();commit()});
   action('Clear regions',()=>{regions=[];selected=[];commit()});
   function el(tag,attrs){const node=document.createElementNS(N,tag);Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,String(v)));layer.append(node);return node}
   function commit(){
     d.regionsByShape={...(d.regionsByShape||{}),[key]:regions.slice()};onChange(d.regionsByShape);
     svg.querySelectorAll('[data-ag-region]').forEach(e=>e.remove());let previous=outline;
     for(const region of regions){if(!validRegion(points,region.ids))continue;const node=el('polygon',{points:region.ids.map(i=>points[i].join(',')).join(' '),fill:REGION_COLOURS[region.colour],'fill-opacity':.28,stroke:'none','data-ag-region':'1'});previous.after(node);previous=node}
     paintPolygonFaces(svg,outline,regions,geometry);paint()
   }
   function paint(){
     layer.replaceChildren();toggle.setAttribute('aria-pressed',String(active));toggle.classList.toggle('gd-btn--primary',active);actions.hidden=!active;actions.style.display=active?'flex':'none';status.hidden=!active;status.textContent=!active?'':method==='inside'?'Tap inside a closed region to shade or unshade it.':selected.length>=3&&!validRegion(points,selected)?'Invalid region. Choose vertices in perimeter order.':'Tap vertices in perimeter order: '+selected.map(i=>names[i]).join(' → ');for(const b of [chooseInside,chooseVertices]){const on=b.dataset.agShadeMethod===method;b.setAttribute('aria-pressed',String(on));b.classList.toggle('gd-btn--primary',on)}apply.hidden=method!=='vertices';
     colours.forEach((b,i)=>{b.style.outline=i===colour?'2px solid #263e43':'none';b.setAttribute('aria-pressed',String(i===colour))});apply.disabled=!validRegion(points,selected);undo.disabled=!regions.length;svg.style.touchAction=active?'none':'auto';
     if(!active||method!=='vertices')return;
     if(selected.length>=2)el('polygon',{points:selected.map(i=>points[i].join(',')).join(' '),fill:'none',stroke:REGION_COLOURS[colour],'stroke-width':2,'stroke-dasharray':'5 4'});
     points.forEach((p,i)=>{el('circle',{cx:p[0],cy:p[1],r:selected.includes(i)?10:6,fill:selected.includes(i)?REGION_COLOURS[colour]:'white','fill-opacity':.8,stroke:REGION_COLOURS[colour],'stroke-width':2})})
   }
   toggle.onclick=()=>{active=!active;selected=[];paint()};
   svg.addEventListener('pointerdown',e=>{if(!active||e.button!==0)return;const m=svg.getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());if(method==='inside'){const point=[p.x,p.y];if(!labContains(geometry.boundary,point))return;const face=geometry.faces.filter(f=>labInFace(f,point)).sort((a,b)=>a.area-b.area)[0];if(!face)return;e.preventDefault();const index=regions.findIndex(r=>r.faceKey===face.key);if(index>=0)regions.splice(index,1);else regions.push({faceKey:face.key,colour});commit();return}let nearest=-1,dist=Math.min(45,25/Math.hypot(m.a,m.b));points.forEach((q,i)=>{const l=labDist(q,[p.x,p.y]);if(l<dist){nearest=i;dist=l}});if(nearest<0)return;e.preventDefault();selected=selected.includes(nearest)?selected.filter(i=>i!==nearest):[...selected,nearest];paint()});
   paint();
 }


 // Full-board dynamic workspaces keep the same controls and coordinate model.
 function dynamicBoard(box,surface,groups,getBounds,redraw,getFitBounds=getBounds,canPan=()=>false,geometryBusy=()=>false,cancelGeometry=()=>{}){
   const originalStyle=surface.style.cssText;let active=false,bounds=null,overlay=null,dock=null,panels=[],hidden=false,camera=null,pan=false,drag=null,nav=null,panButton=null;
   surface.dataset.agDynamicWorkspace='1';
   const clamp=panel=>clampGeometryPanel(overlay,panel),size=()=>[Math.max(1,surface.clientWidth),Math.max(1,surface.clientHeight)];
   const resize=()=>{if(!active)return;const [w,h]=size(),next=camera?[camera.x-w/(2*camera.scale),camera.y-h/(2*camera.scale),w/camera.scale,h/camera.scale]:fitGeometryBounds(getBounds(),w,h);if(!bounds||next.some((v,i)=>Math.abs(v-bounds[i])>1e-6)){bounds=next;redraw()}panels.forEach(clamp)};
   const current=()=>{const [w]=size();return {x:bounds[0]+bounds[2]/2,y:bounds[1]+bounds[3]/2,scale:w/bounds[2]}};
   function setPan(value){cancelGeometry();pan=value;drag=null;if(panButton){panButton.setAttribute('aria-pressed',String(pan));panButton.classList.toggle('gd-btn--primary',pan)}surface.style.cursor=pan?'grab':''}
   function worldAt(e){const m=surface.querySelector('svg')?.getScreenCTM();return m?new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()):null}
   function zoom(factor,event=null){
     if(!active||!bounds||drag||geometryBusy())return;
     const anchor=event?worldAt(event):null,c=current(),scale=Math.max(.005,Math.min(12,c.scale*factor)),ratio=c.scale/scale;
     if(scale===c.scale)return;
     camera={x:anchor?anchor.x+(c.x-anchor.x)*ratio:c.x,y:anchor?anchor.y+(c.y-anchor.y)*ratio:c.y,scale};resize();
     if(anchor){const actual=worldAt(event);if(actual&&Math.hypot(anchor.x-actual.x,anchor.y-actual.y)>1e-7){const next=current();camera={...next,x:next.x+anchor.x-actual.x,y:next.y+anchor.y-actual.y};resize()}}
   }
   function fit(){if(!active)return;const [w,h]=size(),[x,y,bw,bh]=fitGeometryBounds(getFitBounds(),w,h);camera={x:x+bw/2,y:y+bh/2,scale:Math.max(.005,Math.min(12,w/bw))};resize()}
   function makeNavigation(){
     nav=geometryNavigation();overlay.append(nav);
     panButton=instrumentButton(nav,'pan','Pan','Pan drawing without moving geometry',()=>setPan(!pan),'agNav');setPan(false);
     instrumentButton(nav,'zoom-out','−','Zoom out',()=>zoom(.8),'agNav');instrumentButton(nav,'zoom-in','+','Zoom in',()=>zoom(1.25),'agNav');instrumentButton(nav,'fit','Fit','Fit all finite geometry in view',fit,'agNav');
   }
   function makePanel(group,i){
     const [title,node]=group,panel=geometryPalette(overlay,title,[node],i?'calc(100% - 340px)':'10px',i?'54px':'46px',{dynamic:true});panels.push(panel);
     if(i&&surface.clientWidth<600)panel.querySelector('.gd-ag-full-panel-head button').click();
   }
   // Capture navigation gestures before construction/constraint handlers.
   surface.addEventListener('pointerdown',e=>{
     if(!active||!bounds)return;
     const middle=e.button===1&&e.pointerType==='mouse';
     if(middle)e.preventDefault();
     if(geometryBusy())return;
     if(drag){e.preventDefault();e.stopImmediatePropagation();return}
     if(e.target.closest?.('[data-ag-local-instrument]')||(!middle&&(e.button!==0||(!pan&&!canPan(e)))))return;
     e.preventDefault();e.stopImmediatePropagation();drag={id:e.pointerId,x:e.clientX,y:e.clientY,c:current(),pending:!pan&&!middle};try{surface.setPointerCapture(e.pointerId)}catch(_){}
   },true);
   function moveCamera(e){
     if(drag?.id!==e.pointerId)return;
     if(drag.pending&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<5)return;
     drag.pending=false;const c=drag.c;camera={...c,x:c.x+(drag.x-e.clientX)/c.scale,y:c.y+(drag.y-e.clientY)/c.scale};resize()
   }
   surface.addEventListener('pointermove',e=>{if(!active||(!pan&&drag?.id!==e.pointerId))return;e.preventDefault();e.stopImmediatePropagation();moveCamera(e)},true);
   for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,e=>{if(!active||(!pan&&drag?.id!==e.pointerId))return;e.stopImmediatePropagation();if(drag?.id===e.pointerId){if(type==='pointerup')moveCamera(e);drag=null}},true);
   surface.addEventListener('auxclick',e=>{if(active&&e.button===1)e.preventDefault()});
   surface.addEventListener('wheel',e=>{if(!active||!e.deltaY)return;e.preventDefault();zoom(e.deltaY<0?1.25:.8,e)},{passive:false});
   for(const [,node] of groups)node.addEventListener('click',e=>{if(pan&&e.target.closest('button,select,input'))setPan(false)},true);
   surface._tt99SetFullBoard=value=>{value=!!value;if(value===active){if(value)resize();return}active=value;camera=null;setPan(false);surface.dataset.agFullActive=String(active);box.classList.toggle('gd-ag-full-board',active);box.closest('#gd-stage')?.classList.toggle('gd-ag-full-stage',active);document.documentElement.classList.toggle('gd-ag-full-page',active);
     if(active){surface.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none;background:white';overlay=document.createElement('div');overlay.className='gd-ag-lab-toolbar gd-ag-full-tools';box.append(overlay);makeNavigation();groups.forEach(makePanel);hidden=false;dock=geometryPaletteDock(overlay,value=>{hidden=value;panels.forEach(p=>p.hidden=hidden);if(!hidden)panels.forEach(clamp)});resize()
     }else{for(const [,node] of groups)box.insertBefore(node,surface);overlay?.remove();overlay=null;panels=[];dock=null;nav=null;panButton=null;bounds=null;surface.style.cssText=originalStyle;redraw()}
   };
   if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(!surface.isConnected){observer.disconnect();return}resize()});observer.observe(surface)}
   return {bounds:()=>active?bounds:null,isFull:()=>active,refreshPanels:()=>{panels.forEach((panel,i)=>{if(groups[i][1].hidden)panel.style.display='none';else{panel.style.display='';clamp(panel)}})},style:svg=>{svg.style.cssText=active?'width:100%;height:100%;display:block;max-height:none;max-width:none':'width:100%;height:auto;max-height:620px;display:block'}};
 }
 function localTraceAction(svg,point,name,st,onToggle){
   if(!point)return;
   const enabled=st.traceNames?.includes(name);
   localInstrumentActions(svg,point,'Point '+name,[['toggle',(enabled?'Stop':'Start')+' tracing '+name,'trace',onToggle,!!enabled]],'agPointTrace');
 }
 function mountCustomGeometry(box,initial,onChange,onExit){
   let st=JSON.parse(JSON.stringify(initial||customInitial())),op='free',placing=null,drag=null,tracing=false,history=[],status='',selectedPoint=null;
   const bar=document.createElement('div');bar.className='gd-ag-inspect-tools gd-ag-dynamic-controls';
   const mode=document.createElement('select');mode.className='gd-select';mode.setAttribute('aria-label','Dynamic geometry workspace');mode.dataset.agLocusPreset='1';
   for(const [id,label] of [['custom','Custom construction'],...Object.entries(LOCUS_PRESETS).map(([k,v])=>[k,v.label])]){const o=document.createElement('option');o.value=id;o.textContent=label;mode.append(o)}mode.value='custom';mode.onchange=()=>{const kind=mode.value;cancelDrag();onExit(kind)};bar.append(mode);
   const panel=document.createElement('div');panel.className='gd-ag-inspect-tools gd-ag-dynamic-controls';
   const select=document.createElement('select');select.className='gd-select';select.dataset.agCustomOperation='1';select.setAttribute('aria-label','Construction operation');
   for(const [title,filter] of [['Points',k=>CUSTOM_OPERATIONS[k].place],['Dependent relationships',k=>!CUSTOM_OPERATIONS[k].place&&!CUSTOM_OPERATIONS[k].object],['Lines and circles',k=>CUSTOM_OPERATIONS[k].object]]){const group=document.createElement('optgroup');group.label=title;for(const [id,spec] of Object.entries(CUSTOM_OPERATIONS).filter(([k])=>filter(k))){const o=document.createElement('option');o.value=id;o.textContent=spec.label;group.append(o)}select.append(group)}panel.append(select);
   const fields=document.createElement('div');fields.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:6px';panel.append(fields);
   const makeButton=(parent,id,label,fn)=>{const b=document.createElement('button');b.className='gd-btn gd-ag-inspect-btn';b.type='button';b.textContent=label;b.dataset.agCustomAction=id;b.onclick=fn;parent.append(b);return b};
   const trace=makeButton(bar,'trace','Trace',()=>{tracing=!tracing;placing=null;selectedPoint=null;paint()});
   const grid=makeButton(bar,'grid','Grid',()=>{st.grid=!st.grid;changed()});
   const undo=makeButton(bar,'undo','Undo',()=>{if(cancelDrag()){paint();return}if(history.length){st=history.pop();placing=null;selectedPoint=null;changed(true)}});
   makeButton(bar,'clear-traces','Clear traces',()=>{st.traces={};changed()});
   makeButton(bar,'reset','Reset',()=>{cancelDrag();remember();st=customInitial();placing=null;selectedPoint=null;changed(true)});
   const hint=document.createElement('span');hint.className='gd-ag-inspect-message';hint.setAttribute('role','status');bar.append(hint);
   const addBtn=makeButton(panel,'add','Place point',()=>{try{const spec=CUSTOM_OPERATIONS[op],refs=[...fields.querySelectorAll('[data-ag-custom-ref]')].map(e=>e.value),value=Number(fields.querySelector('[data-ag-custom-value]')?.value),branch=Number(fields.querySelector('[data-ag-custom-branch]')?.value)||0;if(refs.some(id=>!id)||new Set(refs).size!==refs.length)throw Error('Choose the required distinct points.');tracing=false;selectedPoint=null;if(spec.place){placing={op,refs,value,branch};status='Tap the workspace to position the point.';paint()}else{remember();customAppend(st,op,refs,{value,branch});placing=null;status='Relationship added.';changed(true)}}catch(e){status=e.message;paint()}});
   const surface=document.createElement('div');surface.style.cssText='touch-action:none;width:100%;min-width:0';box.replaceChildren(bar,panel,surface);const boardView=dynamicBoard(box,surface,[['Dynamic geometry',bar],['Construction',panel]],()=>customBounds(st),()=>paint(),()=>customBounds(st,40,true),e=>{if(placing||tracing)return false;const hit=locate(e);return !!hit&&!Object.values(customResolve(st).points).some(p=>labDist(p,hit.p)<=hit.tol)},()=>!!drag,cancelDrag);
   function remember(){history.push(JSON.parse(JSON.stringify(st)));if(history.length>60)history.shift()}
   function buildFields(){const previous=[...fields.querySelectorAll('[data-ag-custom-ref]')].map(e=>e.value);fields.replaceChildren();const spec=CUSTOM_OPERATIONS[op];
     function field(label,options,data,index,current){const wrap=document.createElement('label');wrap.style.cssText='display:flex;align-items:center;gap:4px;font-size:11px';wrap.textContent=label;const el=document.createElement('select');el.className='gd-select';el.dataset[data]=index;el.setAttribute('aria-label',label);for(const [v,l] of options){const o=document.createElement('option');o.value=v;o.textContent=l;el.append(o)}if(options.some(x=>String(x[0])===String(current)))el.value=current;wrap.append(el);fields.append(wrap)}
     spec.refs.forEach((label,i)=>field(label,[['','Choose'],...st.nodes.map(n=>[n.id,n.id])],'agCustomRef',i,previous[i]||st.nodes[i]?.id));
     if(spec.values)field(op==='ratio'?'Fraction of AB':op==='angle'?'Angle (°)':'Length (cm)',spec.values.map(v=>[v,op==='ratio'?({0.3333333333333333:'1/3',0.6666666666666666:'2/3'}[v]||String(v)):String(v)]),'agCustomValue',1,spec.values[0]);
     if(spec.branches)field('Solution',[[0,'First'],[1,'Second']],'agCustomBranch',1,0);
     addBtn.textContent=spec.place?'Place point':spec.object?'Draw':'Add point';addBtn.disabled=st.nodes.length<spec.refs.length;select.value=op
   }
   select.onchange=()=>{op=select.value;placing=null;tracing=false;selectedPoint=null;status='';buildFields();paint()};
   function changed(rebuild=false){if(rebuild)buildFields();onChange(JSON.parse(JSON.stringify(st)));paint()}
   function paint(){const {points,invalid}=customResolve(st);trace.setAttribute('aria-pressed',String(tracing));grid.setAttribute('aria-pressed',String(st.grid));undo.disabled=!history.length&&!drag;hint.textContent=(tracing?'Tap a point to toggle its trace.':placing?'Tap to position the new point.':status||'Drag green points; tap any point for tracing. Dependent dark points follow. Drag empty space to pan in full board.')+(invalid.length?' Undefined relationships: '+invalid.join(', ')+'.':'');const svg=diagram({type:'diagram',mode:'loci',locusState:st},false,{dynamicBounds:boardView.bounds()});boardView.style(svg);surface.replaceChildren(svg);if(!tracing&&!placing&&!drag&&selectedPoint)localTraceAction(svg,points[selectedPoint],selectedPoint,st,()=>{remember();traceToggle(st,selectedPoint);changed()})}
   function locate(e){const svg=surface.querySelector('svg'),m=svg?.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());const {x,y,width:w,height:h}=svg.viewBox.baseVal;return {p:[locusClamp(p.x,x+8,x+w-8),locusClamp(p.y,y+8,y+h-8)],tol:Math.min(40,24/Math.hypot(m.a,m.b))}}
   surface.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;const hit=locate(e);if(!hit)return;e.preventDefault();const points=customResolve(st).points;
     const nearest=Object.keys(points).sort((a,b)=>labDist(points[a],hit.p)-labDist(points[b],hit.p)).find(n=>labDist(points[n],hit.p)<=hit.tol);
     if(tracing){if(nearest){traceToggle(st,nearest);changed()}return}
     if(placing){try{remember();customAppend(st,placing.op,placing.refs,{...placing,at:hit.p});placing=null;status='Point added.';changed(true)}catch(e){status=e.message;paint()}return}
     if(!nearest){selectedPoint=null;paint();return}drag={id:e.pointerId,name:nearest,x:e.clientX,y:e.clientY,pending:true,movable:!!CUSTOM_OPERATIONS[st.nodes.find(n=>n.id===nearest)?.op]?.place};try{surface.setPointerCapture(e.pointerId)}catch(_){}
   });
   function cancelDrag(){if(!drag)return false;const d=drag;drag=null;if(d.prior){st=d.prior;changed()}try{if(surface.hasPointerCapture(d.id))surface.releasePointerCapture(d.id)}catch(_){}return true}
   function moveDrag(e){if(!drag||drag.id!==e.pointerId||!drag.movable)return;e.preventDefault();if(drag.pending){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;drag.prior=JSON.parse(JSON.stringify(st));drag.pending=false;selectedPoint=null}for(const sample of [...(e.getCoalescedEvents?.()||[]),e]){const hit=locate(sample);if(hit)customMove(st,drag.name,hit.p)}changed()}
   surface.addEventListener('pointermove',moveDrag);
   const finish=e=>{if(drag?.id!==e.pointerId)return;if(e.type!=='pointerup'){cancelDrag();paint();return}moveDrag(e);const d=drag;drag=null;if(d.prior){history.push(d.prior);if(history.length>60)history.shift()}if(d.pending&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)selectedPoint=d.name;paint()};for(const t of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(t,finish);
   buildFields();paint();
 }
 function mountLoci(box,initial,onChange){
   if(initial?.kind==='custom'){mountCustomGeometry(box,initial,onChange,kind=>{const st=locusInitial(kind);onChange(st);mountLoci(box,st,onChange)});return}
   let st=JSON.parse(JSON.stringify(initial||locusInitial())),drag=null,selecting=false,selectedPoint=null;
   const bar=document.createElement('div');bar.className='gd-ag-inspect-tools gd-ag-dynamic-controls';
   const choice=document.createElement('select');choice.className='gd-select';choice.setAttribute('aria-label','Locus relationship');choice.dataset.agLocusPreset='1';
   for(const [title,filter] of [['Loci & relationships',k=>!Object.hasOwn(SHAPE_DEFAULTS,k)&&!Object.hasOwn(RELATION_DEFAULTS,k)],['Constrained shapes',k=>Object.hasOwn(SHAPE_DEFAULTS,k)],['Circles & tangents',k=>Object.hasOwn(RELATION_DEFAULTS,k)]]){const group=document.createElement('optgroup');group.label=title;for(const [value,{label}] of Object.entries(LOCUS_PRESETS).filter(([k])=>filter(k))){const o=document.createElement('option');o.value=value;o.textContent=label;group.append(o)}choice.append(group)}const customOption=document.createElement('option');customOption.value='custom';customOption.textContent='Custom construction';choice.append(customOption);choice.value=st.kind;bar.append(choice);
   const button=(id,label,fn)=>{const b=document.createElement('button');b.type='button';b.className='gd-btn gd-ag-inspect-btn';b.dataset.agLocusAction=id;b.textContent=label;b.onclick=fn;bar.append(b);return b};
   const configure=button('settings','Dimensions',()=>{settingsBar.hidden=!settingsBar.hidden;configure.setAttribute('aria-pressed',String(!settingsBar.hidden));boardView.refreshPanels()});
   const trace=button('trace','Select trace point',()=>{selecting=!selecting;selectedPoint=null;paint()});
   const mid=button('midpoint','Show midpoint M',()=>{st.showMidpoint=!st.showMidpoint;changed()});
   const guide=button('guide','Reveal locus',()=>{st.showLocus=!st.showLocus;changed()});
   button('clear','Clear traces',()=>{st.traces={};changed()});
   button('reset','Reset',()=>{cancelDrag();st=locusInitial(st.kind,st.params);selecting=false;selectedPoint=null;changed()});
   const hint=document.createElement('span');hint.className='gd-ag-inspect-message';hint.setAttribute('role','status');bar.append(hint);
   const settingsBar=document.createElement('div');settingsBar.className='gd-ag-inspect-tools gd-ag-dynamic-controls';settingsBar.hidden=true;const surface=document.createElement('div');surface.style.cssText='touch-action:none;width:100%';box.replaceChildren(bar,settingsBar,surface);const boardView=dynamicBoard(box,surface,[['Dynamic geometry',bar],['Dimensions',settingsBar]],()=>[0,0,800,440],()=>paint(),()=>locusFitBounds(st),e=>{if(selecting)return false;const hit=locate(e);return !!hit&&!Object.values(locusPoints(st)).some(p=>labDist(p,hit.p)<=hit.tol)},()=>!!drag,cancelDrag);
   function buildSettings(){settingsBar.replaceChildren();const values=locusParameters(st.kind,st.params);for(const [id,label,min,max,step] of LOCUS_PARAMETERS[st.kind]||[]){const wrap=document.createElement('label');wrap.style.cssText='display:flex;align-items:center;gap:6px;font-size:12px';wrap.textContent=label;const input=document.createElement('select');input.className='gd-select';input.style.width='76px';for(let v=min;v<=max+1e-8;v+=step){const option=document.createElement('option');option.value=v;option.textContent=v;input.append(option)}input.value=values[id];input.dataset.agLocusParameter=id;wrap.append(input);settingsBar.append(wrap)}const apply=instrumentButton(settingsBar,'reset','Apply','Apply dimensions and clear previous traces',()=>{const raw=Object.fromEntries([...settingsBar.querySelectorAll('[data-ag-locus-parameter]')].map(e=>[e.dataset.agLocusParameter,e.value]));const params=locusParameters(st.kind,raw),next=locusInitial(st.kind,params);next.showMidpoint=st.showMidpoint;next.showLocus=st.showLocus;next.traceNames=st.traceNames;st=next;selectedPoint=null;buildSettings();changed()},'agLocusAction');apply.dataset.agLocusAction='apply';apply.classList.add('gd-ag-inspect-btn');const note=document.createElement('span');note.className='gd-ag-inspect-message';note.textContent='Applying new dimensions clears old traces.';settingsBar.append(note)}
   choice.onchange=()=>{cancelDrag();if(choice.value==='custom'){const next=customInitial();onChange(next);mountLoci(box,next,onChange);return}st=locusInitial(choice.value);selecting=false;selectedPoint=null;buildSettings();changed()};buildSettings();
   function changed(){onChange(JSON.parse(JSON.stringify(st)));paint()}
   function paint(){
     trace.setAttribute('aria-pressed',String(selecting));trace.classList.toggle('gd-btn--primary',selecting);configure.hidden=!(LOCUS_PARAMETERS[st.kind]?.length);if(configure.hidden){settingsBar.hidden=true;configure.setAttribute('aria-pressed','false')}guide.hidden=!locusPreset(st.kind,st.params).guides.length;
     mid.textContent=st.showMidpoint?'Hide midpoint M':'Show midpoint M';mid.setAttribute('aria-pressed',String(!!st.showMidpoint));guide.textContent=st.showLocus?'Hide locus guide':'Reveal locus';guide.setAttribute('aria-pressed',String(!!st.showLocus));
     hint.textContent=selecting?'Tap a moving or dependent point to toggle its trace.':('Drag P to investigate; tap a point for tracing. Tracing: '+(st.traceNames?.join(', ')||'off')+'.'+(boardView.isFull()?' Drag empty space to pan.':''));
     if(boardView.isFull())hint.textContent+=' '+locusPreset(st.kind,st.params).summary(st.p)+' · '+locusPreset(st.kind,st.params).rule;const svg=diagram({type:'diagram',mode:'loci',locusState:st},false,{dynamicBounds:boardView.bounds()});boardView.style(svg);surface.replaceChildren(svg);if(!selecting&&!drag&&selectedPoint)localTraceAction(svg,locusPoints(st)[selectedPoint],selectedPoint,st,()=>{traceToggle(st,selectedPoint);changed()});boardView.refreshPanels()
   }
   function locate(e){const svg=surface.querySelector('svg'),m=svg?.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return {p:[p.x,p.y],tol:Math.min(45,28/Math.hypot(m.a,m.b))}}
   surface.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;const hit=locate(e);if(!hit)return;const pts=locusPoints(st);
     if(selecting){const name=Object.keys(pts).filter(n=>!(n in locusPreset(st.kind,st.params).anchors)&&!locusPreset(st.kind,st.params).hiddenPoints?.includes(n)&&(n!=='M'||st.showMidpoint||st.traceNames?.includes('M')||st.traces?.M?.length)).sort((a,b)=>labDist(hit.p,pts[a])-labDist(hit.p,pts[b])).find(n=>labDist(hit.p,pts[n])<=hit.tol);if(name){traceToggle(st,name);changed()}return}
     const preset=locusPreset(st.kind,st.params),name=Object.keys(pts).filter(n=>!(n in preset.anchors)&&!preset.hiddenPoints?.includes(n)&&(n!=='M'||st.showMidpoint||st.traceNames?.includes('M')||st.traces?.M?.length)).sort((a,b)=>labDist(hit.p,pts[a])-labDist(hit.p,pts[b])).find(n=>labDist(hit.p,pts[n])<=hit.tol);if(!name){selectedPoint=null;paint();return}e.preventDefault();drag={id:e.pointerId,name,x:e.clientX,y:e.clientY,pending:true};try{surface.setPointerCapture(e.pointerId)}catch(_){}
   });
   function cancelDrag(){if(!drag)return false;const d=drag;drag=null;if(d.prior){st=d.prior;changed()}try{if(surface.hasPointerCapture(d.id))surface.releasePointerCapture(d.id)}catch(_){}return true}
   function moveDrag(e){if(drag?.id!==e.pointerId||drag.name!=='P')return;e.preventDefault();if(drag.pending){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;drag.prior=JSON.parse(JSON.stringify(st));drag.pending=false;selectedPoint=null}const samples=e.getCoalescedEvents?.()||[];for(const sample of [...samples,e]){const hit=locate(sample);if(hit)locusTraceMove(st,hit.p)}changed()}
   surface.addEventListener('pointermove',moveDrag);
   const finish=e=>{if(drag?.id!==e.pointerId)return;if(e.type!=='pointerup'){cancelDrag();paint();return}moveDrag(e);const d=drag;drag=null;if(d.pending&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)selectedPoint=d.name;paint()};for(const t of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(t,finish);
   paint();
 }

// Measurement hosts reuse the canonical geometry task model, diagrams and
// publication adapter instead of maintaining duplicate angle question families.
// Shared angle-construction workspace: the attempt stays in the host's
// lesson state, never in the canonical generated question or paper record.
function mountAngleDrawing(box,d,{getAttempt=()=>null,setAttempt=()=>{},onChange=()=>{}}={}){
 const max=d.type==='draw-reflex'?360:180,teacher=!!d.revealed;
 let drag=null;
 box.toggleAttribute('data-ag-fit-diagram',true);
 box.style.touchAction=teacher?'auto':'none';
 const canvas=box,row=document.createElement('div');
 row.className='gd-row';row.style.cssText='justify-content:center;flex-wrap:wrap;padding:8px;gap:8px';
 box.nextElementSibling?.matches('[data-ag-drawing-controls]')&&box.nextElementSibling.remove();box.replaceChildren();row.dataset.agDrawingControls='1';
 if(!teacher){row.innerHTML='<span>Angle</span><button class="gd-btn" data-ag-adjust="-10">−10°</button><button class="gd-btn" data-ag-adjust="-1">−1°</button><strong id="ag-attempt"></strong><button class="gd-btn" data-ag-adjust="1">+1°</button><button class="gd-btn" data-ag-adjust="10">+10°</button>';box.after(row)}
 function paint(){
   const svg=diagram(d,teacher,{attempt:getAttempt(),scale:true,interactive:!teacher,full:max===360});
   svg.style.cssText='width:100%;height:auto;max-height:560px;display:block;margin:auto';
   const previous=canvas.querySelector(':scope > svg');if(previous)previous.replaceWith(svg);else canvas.prepend(svg);const status=row.querySelector('#ag-attempt');if(status)status.textContent=Number.isFinite(getAttempt())?'Arm positioned':'Move the arm';
 }
 function update(v){setAttempt(v===null?null:Math.max(0,Math.min(max,Math.round(v))));paint();onChange()}
 function move(e){if(drag?.id!==e.pointerId)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.inverse);if(Math.hypot(p.x-400,p.y-220)<16)return;const v=snapAngle(Math.atan2(220-p.y,p.x-400)/D-(d.rotation||0),max,getAttempt()??0);if(v!==getAttempt())update(v)}
 if(!teacher){
   canvas.addEventListener('pointerdown',e=>{if(drag||e.button!==0||!e.target.closest('[data-ag-angle-target]'))return;const matrix=canvas.querySelector('svg')?.getScreenCTM();if(!matrix)return;drag={id:e.pointerId,inverse:matrix.inverse(),prior:getAttempt()};e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch(_){}move(e)});
   canvas.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){e.preventDefault();move(e)}});
   for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(drag?.id!==e.pointerId)return;const prior=drag.prior;if(type==='pointerup')move(e);drag=null;if(type!=='pointerup')update(prior);try{if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)}catch(_){}});
   row.querySelectorAll('[data-ag-adjust]').forEach(b=>b.onclick=()=>update((getAttempt()??0)+Number(b.dataset.agAdjust)));
 }
 paint();return canvas.querySelector('svg');
}
G.angleMeasurement={
 types:()=>types().filter(t=>['measure','reflex','estimate','estimate-reflex','draw','draw-reflex'].includes(t.id)),
 generate:(type,level,rng=Math.random)=>generate({type,level,mode:'angle'},rng),
 record:task=>G.publishing.record(ID,'challenge',{...geometry(task),revealed:false},{...settings(task.cfg||{}),type:task.type}),
 render(task,teacher=false){return paper(this.record(task),teacher)},
 pupilSpec:geometryPupilSpec,
 mount(host,task,attemptOptions={}){
   const d=geometry(task);if(['draw','draw-reflex'].includes(d.type))return mountAngleDrawing(host,d,attemptOptions);
   const teacher=!!task.revealed,measuring=['measure','reflex'].includes(d.type)&&!teacher;
   const svg=diagram(d,teacher,{scale:teacher&&['measure','reflex'].includes(d.type),measureWorkspace:measuring});
   svg.style.cssText='width:100%;height:auto;max-height:560px;display:block;margin:auto';host.replaceChildren(svg);
   if(measuring)mountAngleMeasurement(host,svg,d);
   return svg;
 }
};
G.anglesTool=function(){
 let cfg=settings(),demo={type:'diagram',mode:'angle',angle:60,rotation:0,scale:true,clockwise:false,n:5,regular:true,length:5,baseLength:6},task=null,workflow='build',attempt=null,attemptLength=null,scope='',status='',draft=null,lab=null,freeLab=null,motionLab=null,locusState=null;
 const challengeHistoryLimit=40;let challengeHistory=[],challengeIndex=-1;
 const copyChallenge=value=>JSON.parse(JSON.stringify(value));
 // Direct teaching topics are board navigation, not extra drawing tools. Keep
 // the underlying lesson state and standalone controls as the single source of truth.
 const topicRows=[];
 const topic=(value,label,group,mode,extra={})=>topicRows.push({value,label,group,mode,extra});
 for(const [value,label] of MODES.filter(([v])=>['angle','turn','lines'].includes(v)))topic(value,label,'Angles & lines',value);
 for(const [fact,label] of FACT_VIEWS)topic(fact==='straight'?'facts':'facts:'+fact,label,'Angle relationships','facts',{fact});
 for(const [shape,label] of SHAPE_VIEWS){
   const group=shape==='regular'||shape==='free-polygon'?'Polygons':shape.startsWith('triangle-')?'Enrichment — triangles': ['free-triangle','equilateral','isosceles','scalene','right-triangle'].includes(shape)?'Triangles':'Quadrilaterals';
   topic(shape==='regular'?'polygon':'polygon:'+shape,label,group,'polygon',{shapeView:shape});
 }
 topic('centre:centroid','Medians & centroid','Enrichment — triangle centres','polygon',{shapeView:'free-triangle',showMedians:true,triangleCentre:'none'});
 for(const [centre,label] of CENTRE_VIEWS.slice(1))topic('centre:'+centre,label,'Enrichment — triangle centres','polygon',{shapeView:'free-triangle',showMedians:false,triangleCentre:centre});
 for(const [view,label] of CIRCLE_VIEWS)topic(view==='overview'?'circle':'circle:'+view,label,isCircleTheorem(view)?'Enrichment — circle theorems':'Circles','circle',{circleView:view});
 topic('construct','Geometry Construction Lab','Geometry workspaces','construct');
 topic('loci','Dynamic geometry — loci & traces','Geometry workspaces','loci');
 G.geometryTopics={
   read(){
     let value=demo.mode;
     if(value==='polygon'){
       const shape=demo.shapeView||'regular';
       value=shape==='regular'?'polygon':'polygon:'+shape;
       if(shape==='free-triangle'){
         if(demo.showMedians)value='centre:centroid';
         else if(CENTRE_VIEWS.slice(1).some(([k])=>k===demo.triangleCentre))value='centre:'+demo.triangleCentre;
       }
     }else if(value==='facts'&&demo.fact&&demo.fact!=='straight')value='facts:'+demo.fact;
     else if(value==='circle'&&demo.circleView&&demo.circleView!=='overview')value='circle:'+demo.circleView;
     if(!topicRows.some(t=>t.value===value))return null;
     return {value,options:topicRows.map(({value,label,group})=>({value,label,group,disabled:false}))};
   },
   set(value){
     const row=topicRows.find(t=>t.value===value);if(!row||task)return false;
     workflow='build';demo.areaProofStep=0;delete demo.basicAreaVisible;delete demo.basicAreaStep;delete demo.basicAreaTotal;delete demo.shapeMeasureCount;delete demo.shapeMeasureTotal;delete demo.shapePerimeterCount;delete demo.shapePerimeterTotal;demo.shapeMeasureMode='area';delete demo.areaComparisonKind;delete demo.areaComparisonValue;delete demo.transformationSettings;delete demo.measurementSettings;demo.symmetryRotation=0;demo.symmetryReflectionAngle=0;demo.symmetryReflectionOffset=0;demo.symmetryReflectionAll=false;demo.familyExample='current';demo.triangleFamilyExample='current';demo.showFamilyDetail=false;demo.showPythagorasDetail=false;demo.teachingTab='properties';demo.teachingScreen='explore';delete demo.reasoningId;demo.reasoningExample=0;demo.reasoningChecked=false;demo.reasoningReveal=false;demo.reasoningPrediction='';demo.polygonProofStep=0;demo.polygonDiagonalStep=0;demo.showDiagonalEnrichment=false;demo.polygonProofVertex=0;demo.mode=cfg.mode=row.mode;
     if(row.mode==='construct')demo.freeLab=true;
     if(row.mode==='polygon'&&!value.startsWith('centre:')){demo.showMedians=false;demo.triangleCentre='none'}
     Object.assign(demo,row.extra);render();return true;
   }
 };
 const currentChallenge=()=>task?copyChallenge({task,attempt,attemptLength,scope,lab,pupil:CK.capturePupil(task)}):null;
 function rememberChallenge(){const entry=currentChallenge();if(entry&&challengeIndex>=0)challengeHistory[challengeIndex]=entry}
 function historySnapshot(){const entries=challengeHistory.slice();const entry=currentChallenge();if(entry&&challengeIndex>=0)entries[challengeIndex]=entry;return {entries:copyChallenge(entries),index:challengeIndex}}
 function restoreHistory(saved){
   challengeHistory=Array.isArray(saved?.entries)?saved.entries.filter(e=>e?.task&&FAMILIES.some(f=>f[0]===e.task.type)).slice(-challengeHistoryLimit).map(copyChallenge):[];
   challengeIndex=Number.isInteger(saved?.index)?Math.min(challengeHistory.length-1,Math.max(-1,saved.index)):-1;
   if(task&&challengeIndex<0){challengeHistory.push(currentChallenge());challengeIndex=challengeHistory.length-1}
   rememberChallenge();
 }
 function visitChallenge(index){
   if(!Number.isInteger(index)||index<0||index>=challengeHistory.length||index===challengeIndex)return;
   rememberChallenge();const entry=copyChallenge(challengeHistory[index]);challengeIndex=index;
   task=CK.normalise(entry.task);attempt=entry.attempt??null;attemptLength=entry.attemptLength??null;scope=entry.scope||'';lab=entry.lab||null;
   CK.restorePupil(task,entry.pupil);workflow='challenge';render();
 }
 const snapshot=()=>({...cfg,demo:demoData(),task,workflow,attempt,attemptLength,scope,lab,freeLab,motionLab,locusState,pupil:CK.capturePupil(task),challengeHistory:historySnapshot()});
 const select=(id,opts,current)=>'<select class="gd-select" id="'+id+'">'+opts.map(([v,l])=>'<option value="'+esc(v)+'"'+(String(v)===String(current)?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
 const report=s=>{status=s;const el=q('#ag-status');if(el)el.textContent=s};
 function launch(type,newScope=CK.nativeScope('ag')||scope){try{const actual=type==='all'?pick(Math.random,types(cfg)).id:type,next=CK.normalise({...generate({...cfg,type:actual}),mode:'standard',answerMode:'manual',revealed:false});next.geometryMode=FAMILIES.find(t=>t[0]===actual)[2];rememberChallenge();task=next;attempt=null;attemptLength=null;lab=null;scope=newScope;workflow='challenge';challengeHistory.push(currentChallenge());if(challengeHistory.length>challengeHistoryLimit)challengeHistory.shift();challengeIndex=challengeHistory.length-1;render()}catch(e){report(e.message)}}
 // CK reserves mode for standard/custom; restore the geometry display mode for drawing/export.
 function geometryTask(t){return t?{...t,mode:t.geometryMode||FAMILIES.find(f=>f[0]===t.type)?.[2]||t.mode}:null}
 function exportRecord(){return {tool:ID,kind:task?'challenge':'diagram',data:task?challengePublicationData(task):demoData()}}
 async function exportAction(kind){try{const teacher=kind.startsWith('key-');if(teacher&&!task)return;const X=G.exportTools,out=paper(exportRecord(),teacher);if(kind==='copy'||kind==='key-copy')await X.copyPng(out);else if(kind==='png')await X.downloadPng(out,'angles-and-geometry',2);else if(kind==='svg')X.downloadSvg(out,'angles-and-geometry');else X.printSvg(out,{title:teacher?'Angles — teacher key':'Angles & geometry',landscape:true});report('Export ready.')}catch(e){report(e.message)}}
 function publishMethod(method,publicationMode){const P=G.publishing;try{if(!P)throw Error('Publishing unavailable');draft=draft||P.createDocument();draft.addCurrent(ID,{constructionPublication:{type:'construction-method',constructionMethod:method,publicationMode}});P.openEditor(draft)}catch(e){report(e.message)}}
 function publish(batch){const P=G.publishing;try{if(!P)throw Error('Publishing unavailable');draft=draft||P.createDocument();if(batch)P.openQuickGenerate(draft,ID,snapshot());else{draft.addCurrent(ID,snapshot());P.openEditor(draft)}}catch(e){report(e.message)}}
 function controls(){const host=q('#gd-controls'),openSections=new Set([...host.querySelectorAll('details[data-ag-section][open]')].map(e=>e.dataset.agSection)),tabs='<div class="gd-row" role="tablist" aria-label="Angles workflow">'+[['build','Explore'],['challenge','Challenge'],['export','Export']].map(([v,l])=>'<button type="button" class="gd-btn'+(workflow===v?' gd-btn--primary':'')+'" data-ag-workflow="'+v+'">'+l+'</button>').join('')+'</div>';
  const common=field('Curriculum suggestions',select('ag-year',YEARS,cfg.year))+field('Difficulty',select('ag-level',LEVELS,cfg.level))+'<label class="gd-field"><span><input type="checkbox" id="ag-enrich"'+(cfg.enrichment?' checked':'')+'> Include KS3 enrichment</span></label>';
  const avail=types(cfg),groups=challengeGroups(cfg);
  const challenge='<div class="gd-ag-challenge-catalogue" data-gd-native-prefix="ag" data-gd-native-groups="'+esc(JSON.stringify(groups))+'"><button type="button" class="gd-btn gd-btn--primary" data-gd-native-random="all">Random challenge</button><p class="gd-help">Choose any question, or generate randomly from a category.</p>'+groups.map((g,index)=>'<details class="gd-ag-challenge-section" data-ag-section="'+g.id+'"><summary>'+esc(g.label)+' <span>'+g.ids.length+'</span></summary><div class="gd-ag-challenge-options"><button type="button" class="gd-btn" data-gd-native-random="'+index+'">Random · '+esc(g.label)+'</button><div class="gd-ag-challenge-types">'+g.ids.map(id=>{const t=avail.find(x=>x.id===id);return '<button type="button" class="gd-btn" data-ag-challenge-mode="'+t.id+'">'+esc(t.label)+'</button>'}).join('')+'</div></div></details>').join('')+'</div><details class="gd-ag-challenge-section" data-ag-section="settings"><summary>Generation settings</summary><div class="gd-ag-challenge-options">'+common+'<p class="gd-help">Year suggestions are advisory; KS3 is optional.</p></div></details>';
  const angleField=(max=360,min=0)=>field(demo.mode==='turn'?'Turn amount':'Angle opening',select('ag-value',Array.from({length:max-min+1},(_,i)=>[i+min,(i+min)+'°']),Math.max(min,Math.min(max,demo.angle))));
  const rotationField=field(demo.mode==='turn'?'Starting direction':'Orientation',select('ag-rotation',Array.from({length:24},(_,i)=>[i*15,i*15+'°']),demo.rotation));
  const check=(id,label,on)=>'<label class="gd-field"><span><input type="checkbox" id="'+id+'"'+(on?' checked':'')+'> '+label+'</span></label>';
  const modeFields={
    angle:angleField()+rotationField+check('ag-scale','Show protractor',demo.scale),
    turn:angleField()+rotationField+field('Turn direction',select('ag-direction',[['cw','Clockwise'],['ccw','Anticlockwise']],demo.clockwise?'cw':'ccw')),
    polygon:check('ag-fill','Shade whole shape (demonstration)',demo.showFill===true)+field('Shape',select('ag-shape-view',SHAPE_VIEWS,demo.shapeView||'regular'))+(demo.shapeView==='triangle-inequality'?inequalitySettings(demo).map((v,i)=>field('Side '+['a','b','c'][i]+' (cm)',select('ag-inequality-'+i,Array.from({length:15},(_,j)=>[j+1,j+1]),v))).join('')+'<p class="gd-help">Choose three side lengths, predict whether they can close, then reveal.</p>':demo.shapeView==='triangle-criterion'?field('Given information',select('ag-criterion',Object.entries(TRIANGLE_CRITERIA).map(([id,v])=>[id,v.label]),demo.criterion||'SSS'))+field('Example size',select('ag-criterion-size',[[1,'Small'],[2,'Medium'],[3,'Large']],demo.criterionSize||1))+'<p class="gd-help">Predict whether the stated information fixes a unique triangle, then reveal.</p>':demo.shapeView==='triangle-comparison'?field('Scale factor',select('ag-comparison-factor',[[.5,'½'],[1,'1'],[1.5,'1½'],[2,'2']],demo.comparison?.factor||1))+field('Second triangle orientation',select('ag-comparison-rotation',Array.from({length:8},(_,i)=>[i*45,i*45+'°']),demo.comparison?.rotation||0))+check('ag-comparison-mirror','Reflect second triangle',demo.comparison?.mirror===true)+check('ag-comparison-distort','Change proportions',demo.comparison?.distort===true)+check('ag-comparison-measures','Show side lengths',demo.comparisonMeasures!==false):['free-triangle','free-quadrilateral','free-polygon'].includes(demo.shapeView)?'<p class="gd-help">Drag any vertex to investigate the changing properties.</p>':rotationField)+(['triangle-criterion','triangle-comparison','triangle-inequality'].includes(demo.shapeView)?'':(demo.shapeView==='free-polygon'?field('Sides',select('ag-sides',Array.from({length:10},(_,i)=>[i+3,i+3]),demo.n))+check('ag-triangulate','Show triangulation',demo.triangulate!==false)+field('Inspect vertex',select('ag-polygon-vertex',Array.from({length:demo.n||5},(_,i)=>[i,pointName(i)]),Math.min(demo.n-1,demo.polygonVertex||0)))+check('ag-polygon-turns','Show exterior turn',demo.showTurns===true):!demo.shapeView||demo.shapeView==='regular'?field('Sides',select('ag-sides',Array.from({length:10},(_,i)=>[i+3,i+3]),demo.n))+check('ag-regular','Regular polygon',demo.regular)+check('ag-triangulate','Show triangulation',demo.triangulate!==false):check('ag-sides-mark','Mark equal sides',demo.showSides!==false)+(['free-quadrilateral','square','rectangle','rhombus','parallelogram','trapezium','kite'].includes(demo.shapeView)?check('ag-diagonals','Show diagonals',demo.showDiagonals===true)+check('ag-parallel','Mark parallel sides',demo.showParallel===true):''))+check('ag-corners','Show interior angles',demo.showCorners!==false)+(['free-quadrilateral','free-polygon'].includes(demo.shapeView)?check('ag-properties','Reveal classifications',demo.showProperties!==false):'')+(['free-triangle','equilateral','isosceles','scalene','right-triangle'].includes(demo.shapeView)?check('ag-height','Show perpendicular height',demo.showHeight===true)+check('ag-properties','Reveal classifications',demo.showProperties!==false)+check('ag-medians','Medians & centroid (enrichment)',demo.showMedians===true)+field('Triangle centre (enrichment)',select('ag-triangle-centre',CENTRE_VIEWS,demo.triangleCentre||'none')):'')),
    circle:field('Explore',select('ag-circle-view',CIRCLE_VIEWS,demo.circleView||'overview'))+((!demo.circleView||demo.circleView==='overview')?check('ag-fill','Shade whole circle (demonstration)',demo.showFill===true):'<p class="gd-help">'+(demo.circleView==='equal-tangents'?'Drag P outside the circle.':'Drag the labelled point or points around the circumference.')+'</p>')+field('Radius (cm)',select('ag-radius',Array.from({length:15},(_,i)=>[i+1,(i+1)+' cm']),demo.radius||5))+(isCircleTheorem(demo.circleView)?'':check('ag-circle-extension','Show KS3 formulae and working',demo.circleEnrichment===true)),
    'free-explore':'<p class="gd-help">Draw freely and move vertices to test what happens when a shape loses its properties. Trace any chosen point.</p>',
    loci:'<p class="gd-help">Move a constrained point and record the path it follows.</p>',
    construct:'<p class="gd-help">Draw with instruments. Enable Allow points to move in the workspace to explore and trace the same drawing.</p>' ,
    facts:angleField(TRANSVERSAL_VIEWS.includes(demo.fact)?145:170,TRANSVERSAL_VIEWS.includes(demo.fact)?35:10)+field('Angle relationship',select('ag-fact',FACT_VIEWS,demo.fact||'straight'))+(TRANSVERSAL_VIEWS.includes(demo.fact)?check('ag-transversal-parallel','Lines are parallel',demo.transversalParallel!==false):rotationField),
    lines:field('Line relationship',select('ag-relation',[['Parallel','Parallel'],['Perpendicular','Perpendicular'],['Neither','Neither']],demo.relation||'Neither'))+rotationField+(!demo.relation||demo.relation==='Neither'?angleField(80,10):'')
  };
  const modeGroups=[['Teaching diagrams',['angle','turn','lines','facts','polygon','circle']],['Geometry workspaces',['construct','loci']]];
  const modeLabels={'construct':'Geometry Construction Lab','free-explore':'Free exploration — movable points','loci':'Dynamic geometry — loci & traces'};
  const groupedModes='<select class="gd-select" id="ag-mode" aria-label="Geometry activity">'+modeGroups.map(([group,ids])=>'<optgroup label="'+esc(group)+'">'+ids.map(id=>'<option value="'+esc(id)+'"'+(demo.mode===id?' selected':'')+'>'+esc(modeLabels[id]||MODES.find(m=>m[0]===id)[1])+'</option>').join('')+'</optgroup>').join('')+'</select>';
  const exploration=field('Geometry activity',groupedModes)+modeFields[demo.mode];
  const exports='<p class="gd-help">'+(task?'Pupil copies always hide the answer. Use a separate teacher key.':'Export the current teaching diagram.')+'</p><div class="gd-row">'+btn('Copy image','ag-copy')+btn('PNG','ag-png')+btn('SVG','ag-svg')+btn('Print / PDF','ag-print')+'</div>'+(task?'<div class="gd-row">'+btn('Copy answer key','ag-key-copy')+btn('Print answer key','ag-key-print')+'</div>':'')+'<div class="gd-row">'+btn('Add current item','ag-add')+btn('Generate questions…','ag-batch')+'</div>'+btn('Review worksheet','ag-review');
  host.innerHTML=tabs+(workflow==='challenge'?challenge:workflow==='export'?exports:exploration)+'<p class="gd-help" id="ag-status" role="status">'+esc(status)+'</p>';
  host.querySelectorAll('details[data-ag-section]').forEach(el=>el.open=openSections.has(el.dataset.agSection));
  qa('[data-ag-workflow]',host).forEach(b=>b.onclick=()=>{workflow=b.dataset.agWorkflow;if(workflow==='build'){rememberChallenge();task=null;attempt=null;scope=''}render()});
  qa('[data-ag-challenge-mode]',host).forEach(b=>b.onclick=()=>{launch(b.dataset.agChallengeMode,CK.nativeScope('ag')||'')});
  const bind=(id,fn)=>{const el=q('#'+id,host);if(el)el.onchange=e=>{fn(e.target);render()}};
  bind('ag-year',e=>cfg.year=e.value);bind('ag-level',e=>cfg.level=e.value);bind('ag-enrich',e=>cfg.enrichment=e.checked);bind('ag-mode',e=>{demo.mode=e.value;cfg.mode=e.value;if(e.value==='construct')demo.freeLab=true});bind('ag-value',e=>demo.angle=+e.value);bind('ag-rotation',e=>demo.rotation=+e.value);bind('ag-scale',e=>demo.scale=e.checked);bind('ag-direction',e=>demo.clockwise=e.value==='cw');bind('ag-sides',e=>{demo.n=+e.value;delete demo.polygonPoints;demo.polygonVertex=0});bind('ag-polygon-vertex',e=>demo.polygonVertex=+e.value);bind('ag-polygon-turns',e=>demo.showTurns=e.checked);bind('ag-regular',e=>demo.regular=e.checked);bind('ag-triangulate',e=>demo.triangulate=e.checked);bind('ag-corners',e=>demo.showCorners=e.checked);bind('ag-height',e=>demo.showHeight=e.checked);bind('ag-properties',e=>demo.showProperties=e.checked);bind('ag-medians',e=>{demo.showMedians=e.checked;if(e.checked)demo.triangleCentre='none'});bind('ag-triangle-centre',e=>{demo.triangleCentre=e.value;if(e.value!=='none')demo.showMedians=false});bind('ag-shape-view',e=>demo.shapeView=e.value);for(const [id,key,read] of [['ag-comparison-factor','factor',e=>+e.value],['ag-comparison-rotation','rotation',e=>+e.value],['ag-comparison-mirror','mirror',e=>e.checked],['ag-comparison-distort','distort',e=>e.checked]])bind(id,e=>demo.comparison={...(demo.comparison||{}),[key]:read(e)});bind('ag-comparison-measures',e=>demo.comparisonMeasures=e.checked);bind('ag-criterion',e=>{demo.criterion=e.value;demo.criterionReveal=false});bind('ag-criterion-size',e=>{demo.criterionSize=+e.value;demo.criterionReveal=false});for(let i=0;i<3;i++)bind('ag-inequality-'+i,e=>{const a=inequalitySettings(demo);a[i]=+e.value;demo.inequalityLengths=a;demo.inequalityReveal=false});bind('ag-sides-mark',e=>demo.showSides=e.checked);bind('ag-diagonals',e=>demo.showDiagonals=e.checked);bind('ag-parallel',e=>demo.showParallel=e.checked);bind('ag-radius',e=>demo.radius=+e.value);bind('ag-circle-view',e=>demo.circleView=e.value);bind('ag-fill',e=>demo.showFill=e.checked);bind('ag-circle-extension',e=>demo.circleEnrichment=e.checked);bind('ag-length',e=>demo.length=+e.value);bind('ag-free-lab',e=>demo.freeLab=e.checked);bind('ag-fact',e=>demo.fact=e.value);bind('ag-transversal-parallel',e=>demo.transversalParallel=e.checked);bind('ag-relation',e=>demo.relation=e.value);
  for(const kind of ['copy','png','svg','print',...(task?['key-copy','key-print']:[])]){let el=q('#ag-'+kind,host);if(!el){el=document.createElement('button');el.hidden=true;el.type='button';host.appendChild(el)}el.setAttribute('data-gd-direct-export',kind);el.onclick=()=>exportAction(kind)}
  const ad=q('#ag-add',host);if(ad)ad.onclick=()=>publish(false);const ba=q('#ag-batch',host);if(ba)ba.onclick=()=>publish(true);const re=q('#ag-review',host);if(re)re.onclick=()=>{const P=G.publishing;if(P){draft=draft||P.createDocument();P.openEditor(draft)}};
 }
 function demoData(){if(demo.mode==='facts'){const f=demo.fact||'straight',a=Math.max(10,Math.min(170,demo.angle));if(TRANSVERSAL_VIEWS.includes(f))return {...demo,type:'transversal',fact:f,angle:Math.max(35,Math.min(145,a))};return {...demo,type:f,angles:f==='straight'?[a,180-a]:f==='point'?[a,90,270-a]:[a,180-a,a,180-a]}}if(demo.mode==='lines')return {...demo,angle:demo.relation==='Parallel'?0:demo.relation==='Perpendicular'?90:Math.max(10,Math.min(80,demo.angle)),relation:demo.relation||'Neither'};if(demo.mode==='loci')return {...demo,locusState:locusState||locusInitial()};if(demo.mode==='free-explore')return {...demo,labDrawing:motionLab||labEmpty(true)};if(demo.mode==='construct')return {...demo,angle:Math.max(10,Math.min(170,demo.angle)),labDrawing:freeLab||labEmpty(true)};return demo}
 function stage(){const host=q('#gd-stage'),draw=['draw','draw-reflex'].includes(task?.type),build=labTypes.includes(task?.type),reasoning=reasoningDrawingTask(task),construct=draw||build,d=task?geometryTask(task):demoData(),teacher=!task||task.revealed;
  const pupil=geometryPupilSpec(task,{getLab:()=>lab,getAttempt:()=>attempt});
  host.innerHTML=(task?CK.bannerHtml(task,{pupil,actions:[{action:'previous',label:'Previous',disabled:challengeIndex<=0},{action:'next',label:'Next',disabled:challengeIndex>=challengeHistory.length-1},{action:'another',label:'Another'},{action:'end',label:'Exit challenge'}]}):'')+'<div class="gd-ag-visual" style="width:100%;max-width:920px;margin:0 auto"></div>';
  const box=q('.gd-ag-visual',host);
  function bindTaskActions(){q('[data-challenge-action="previous"]',host).onclick=()=>visitChallenge(challengeIndex-1);q('[data-challenge-action="next"]',host).onclick=()=>visitChallenge(challengeIndex+1);q('[data-challenge-action="another"]',host).onclick=()=>{const current=task.type;if(scope==='all')launch('all');else if(scope.startsWith('category:')){const group=scope.slice(9),ids=challengeGroups(cfg).find(g=>g.id===group)?.ids||[];launch(ids.length?pick(Math.random,ids):current)}else launch(current)};q('[data-challenge-action="end"]',host).onclick=()=>{rememberChallenge();task=null;attempt=null;scope='';workflow='build';render()};const reveal=q('[data-board-action="reveal"]',host);if(reveal)reveal.onclick=()=>{task.revealed=!task.revealed;stage()}}
  if(draw){mountAngleDrawing(box,d,{getAttempt:()=>attempt,setAttempt:v=>{attempt=v},onChange:()=>CK.refreshModelPupil(task)});bindTaskActions();return}
  if(reasoning){
    box.style.maxWidth='none';
    if(!task.revealed){
      const note=document.createElement('p');note.className='gd-help';note.textContent='Draw an example or counterexample with the geometry tools. For a sometimes statement, show both outcomes. Check the drawing separately from your choice.';
      const evidence=document.createElement('section');evidence.dataset.agReasoningEvidence='1';evidence.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0';
      const check=document.createElement('button');check.type='button';check.className='gd-btn';check.dataset.agCheckReasoningDrawing='1';check.textContent='Check drawing';
      const result=document.createElement('span');result.dataset.agReasoningDrawingResult='1';result.setAttribute('role','status');result.textContent='Drawing not checked yet.';
      evidence.append(check,result);
      const explanation=document.createElement('label');explanation.style.cssText='display:block;margin:8px 0';explanation.textContent='Explain your reasoning (teacher review)';
      const input=document.createElement('textarea');input.dataset.agReasoningExplanation='1';input.rows=3;input.placeholder='Use shape properties, angle facts or measurements to explain your answer.';input.value=task.reasoningExplanation||'';input.style.cssText='display:block;width:100%;box-sizing:border-box;resize:vertical;font:inherit;padding:8px;margin-top:5px;border:1px solid #abc6bd;border-radius:6px';input.oninput=()=>{task.reasoningExplanation=input.value};explanation.append(input);
      mountLab(box,lab||labEmpty(true),v=>{lab=v;result.textContent='Drawing changed — check again.';delete result.dataset.agEvidenceComplete;},{free:true,motion:true,publishMethod});
      box.prepend(note);box.append(evidence,explanation);
      check.onclick=()=>{const checked=reasoningDrawingCheck(lab,task);result.textContent=checked.message;result.dataset.agEvidenceComplete=checked.manual?'manual':String(checked.complete)};
    }else{
      const svg=diagram(d,true);svg.style.cssText='width:100%;height:auto;max-height:560px;display:block;margin:auto';box.append(svg);
      if(task.reasoningExplanation){const p=document.createElement('p');p.dataset.agReasoningSavedExplanation='1';p.textContent='Your explanation: '+task.reasoningExplanation;box.append(p)}
    }
    bindTaskActions();return;
  }
  if(task?.type?.startsWith('linked-')){
    // The diagram and the workspace are alternate views of the same problem.
    // Numeric answers remain in the shared challenge banner; switching tabs
    // must never discard entered answers, written working or drawn objects.
    const tabs=document.createElement('nav');tabs.dataset.agLinkedWorkTabs='1';tabs.className='gd-row';tabs.setAttribute('aria-label','Question and working');tabs.style.cssText='justify-content:center;flex-wrap:wrap;gap:8px;margin:6px 0';
    const panel=document.createElement('div');panel.dataset.agLinkedWorkPanel='1';
    const buttons=['diagram','working'].map((key,i)=>{const b=document.createElement('button');b.type='button';b.className='gd-btn';b.dataset.agLinkedView=key;b.textContent=i?'Working space':'Question diagram';b.onclick=()=>show(key,true);tabs.append(b);return b});
    const show=(key,persist=false)=>{
      if(key==='working'&&task.revealed)key='diagram';
      // Rendering/restoring a question is read-only; only a pupil tab choice changes saved state.
      if(persist&&!task.revealed)task.workingView=key;
      buttons.forEach(b=>{const selected=b.dataset.agLinkedView===key;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('gd-btn--primary',selected);b.disabled=task.revealed&&b.dataset.agLinkedView==='working'});
      panel.replaceChildren();box.style.maxWidth=key==='working'?'none':'920px';
      box.toggleAttribute('data-ag-fit-diagram',key==='diagram');
      if(key==='diagram'){
        const svg=diagram(d,!!task.revealed);svg.style.cssText='width:100%;height:auto;max-height:560px;display:block;margin:auto';panel.append(svg);
        if(task.revealed&&task.workingText){const p=document.createElement('p');p.dataset.agLinkedSavedWorking='1';p.textContent='Your working: '+task.workingText;panel.append(p)}
        return;
      }
      const note=document.createElement('p');note.className='gd-help';note.textContent='Use the drawing tools for a sketch or construction, and write calculations below. Your numerical answers are checked above; working is for teacher review.';
      const drawing=document.createElement('div');drawing.dataset.agLinkedDrawing='1';
      const label=document.createElement('label');label.textContent='Show your working (teacher review)';label.style.cssText='display:block;margin:8px 0';
      const input=document.createElement('textarea');input.rows=3;input.dataset.agLinkedWorkingText='1';input.placeholder='Write your calculations and geometric reasons here.';input.value=task.workingText||'';input.style.cssText='display:block;width:100%;box-sizing:border-box;resize:vertical;font:inherit;padding:8px;margin-top:5px;border:1px solid #abc6bd;border-radius:6px';input.oninput=()=>{task.workingText=input.value};label.append(input);
      panel.append(note,drawing,label);mountLab(drawing,lab||labEmpty(true),v=>{lab=v},{free:true,motion:true,publishMethod});
    };
    box.append(tabs,panel);show(task.revealed?'diagram':task.workingView==='working'?'working':'diagram');bindTaskActions();return;
  }
  let reference=null;
  function syncReferenceTabs(){
    if(!reference)return;
    const body=q('[data-ag-shape-reference-body]',reference),nav=q('[data-ag-teaching-tabs]',reference),sections=[...body.querySelectorAll(':scope > section')];
    const tabs=[['properties','Key properties'],['polygon-proof','Angle sums'],['symmetry','Symmetry'],['families','Compare shapes'],['proof','Why area works'],['pythagoras','Pythagoras'],['shape-measures','Area & perimeter'],['area-comparison','Compare areas'],['reasoning','Think & explain'],['transformations','Transformations'],['measurement','Measurement']];
    sections.forEach(section=>{section.dataset.agTeachingPanel=section.matches('[data-ag-rotation-reference],[data-ag-reflection-reference]')?'symmetry':section.matches('[data-ag-family-reference],[data-ag-triangle-family-reference]')?'families':section.matches('[data-ag-transformation-reference]')?'transformations':section.matches('[data-ag-measurement-reference]')?'measurement':section.matches('[data-ag-geometry-reasoning]')?'reasoning':section.matches('[data-ag-shape-measures]')?'shape-measures':section.matches('[data-ag-area-comparison]')?'area-comparison':section.matches('[data-ag-pythagoras-proof]')?'pythagoras':section.matches('[data-ag-area-proof]')?'proof':section.matches('[data-ag-polygon-proof]')?'polygon-proof':'properties'});
    const available=tabs.filter(([key])=>sections.some(s=>s.dataset.agTeachingPanel===key)),signature=available.map(([key])=>key).join(',');
    const selected=available.some(([key])=>key===demo.teachingTab)?demo.teachingTab:'properties';
    demo.teachingTab=selected;
    const explore=demo.teachingScreen!=='lesson';reference.dataset.agTeachingScreen=explore?'explore':'lesson';
    if(nav.dataset.signature!==signature){
      nav.dataset.signature=signature;nav.replaceChildren();
      const overview=document.createElement('button');overview.type='button';overview.className='gd-btn';overview.dataset.agTeachingExplore='1';overview.textContent='Explore shape';overview.onclick=()=>{demo.teachingScreen='explore';demo.teachingTab='properties';syncReferenceTabs();host.scrollTop=0};nav.append(overview);
      for(const [key,label] of available){const button=document.createElement('button');button.type='button';button.className='gd-btn';button.dataset.agTeachingTab=key;button.textContent=label;button.onclick=()=>{demo.teachingScreen='lesson';demo.teachingTab=key;syncReferenceTabs();host.scrollTop=0};nav.appendChild(button)}
    }
    for(const button of nav.querySelectorAll('button')){const active=explore?button.hasAttribute('data-ag-teaching-explore'):button.dataset.agTeachingTab===selected;button.setAttribute('aria-pressed',String(active));button.classList.toggle('gd-btn--primary',active)}
    for(const section of sections){section.hidden=section.dataset.agTeachingPanel!==selected;section.style.setProperty('--gd-ag-lesson-rows',String(Math.max(1,section.children.length-1)))}
    nav.hidden=!available.length;
    body.dataset.agTeachingActive=selected;
  }
  function updateReference(){
    if(!reference)return;const m=shapeTeachingReference(d),body=q('[data-ag-shape-reference-body]',reference),title=q('[data-ag-teaching-title]',reference);
    const view=d.shapeView||'regular',names={3:'triangle',4:'quadrilateral',5:'pentagon',6:'hexagon',7:'heptagon',8:'octagon',9:'nonagon',10:'decagon',11:'hendecagon',12:'dodecagon'};title.textContent=view==='regular'?(d.regular!==false?'Regular ':'Irregular ')+(names[d.n||5]||'polygon'):SHAPE_VIEWS.find(([k])=>k===view)?.[1].split(' — ')[0]||'Explore shapes';
    if(!m?.valid){body.innerHTML='<p>Move the vertices to form a simple, non-degenerate polygon before inspecting its properties.</p>';syncReferenceTabs();return}
    const renderRows=rows=>rows.map(([label,value])=>'<div data-ag-property-row><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('');
    body.innerHTML=m.groups.map((g,i)=>{const {core,extra:advanced}=simpleReferenceRows(g.rows),title=['Shape & angles',m.n===4?'Diagonal relationships':'How the corners connect','Area & perimeter'][i];const visible=core.filter(([label])=>label!=='Inclusive families');advanced.push(...core.filter(([label])=>label==='Inclusive families'));return '<section data-ag-property-card="'+i+'"><h4>'+title+'</h4><dl>'+renderRows(visible)+'</dl>'+(advanced.length?'<details data-ag-reference-extra><summary>More mathematical detail</summary><dl>'+renderRows(advanced)+'</dl></details>':'')+'</section>'}).join('');
    [...body.querySelectorAll('section')].forEach((section,i)=>section.insertBefore(shapeReferenceGraphic(m,['symmetry','diagonals','area'][i]),section.querySelector('dl')));
    mountPolygonFormulaProof(body,m,demo);
    mountRotationReference(body,m,demo);
    mountReflectionReference(body,m,demo);
    if(m.quad)mountQuadrilateralFamily(body,m,demo);
    if(m.n===3)mountTriangleFamily(body,m,demo);
    const basic=basicAreaModel(m),proof=shapeAreaProof(m);if(basic)mountBasicArea(body,basic,demo);else if(proof)mountAreaProof(body,proof,demo);const pyth=pythagorasProof(m.points);if(pyth)mountPythagorasProof(body,pyth,demo);
    mountShapeMeasures(body,m,demo);
    if(m.n===3||['Square','Rectangle'].includes(m.quad?.kind))mountAreaComparison(body,demo,m);
    mountGeometryReasoning(body,demo,m);
    mountTransformationReference(body,m,demo);
    mountMeasurementReference(body,demo);
    // Open optional explanations as focused pages, retaining native disclosure
    // state for publication and allowing a direct return without losing the lesson.
    for(const detail of body.querySelectorAll('section > details')){
      const section=detail.parentElement,summary=detail.querySelector(':scope > summary');
      if(!summary)continue;
      detail.dataset.agLessonDetail=detail.matches('[data-ag-proof-manual],[data-ag-reflection-advanced]')||section.matches('[data-ag-rotation-reference]')?'controls':'page';
      const label=document.createElement('span');label.dataset.agDetailLabel='1';label.textContent=summary.textContent;
      const back=document.createElement('span');back.dataset.agDetailBack='1';back.textContent='← Back to lesson';
      summary.replaceChildren(label,back);
      detail.addEventListener('toggle',()=>{if(!detail.open||!detail.isConnected)return;for(const other of body.querySelectorAll('section > details[open]'))if(other!==detail&&other.parentElement.dataset.agTeachingPanel===section.dataset.agTeachingPanel)other.open=false;host.scrollTop=0});
    }
    const pictures='[data-ag-angle-sum-picture],[data-ag-proof-picture],[data-ag-basic-area-picture],[data-ag-family-primary],[data-ag-triangle-family-primary],[data-ag-pythagoras-squares-picture],[data-ag-shape-measure-picture],[data-ag-area-comparison-picture],[data-ag-reasoning-picture],[data-ag-transformation-picture],[data-ag-measurement-picture]';
    for(const section of body.querySelectorAll(':scope > section')){
      const picture=section.querySelector(':scope > :is('+pictures+')');if(!picture)continue;
      const formula=section.querySelector(':scope > .gd-ag-teaching-formula'),heading=section.querySelector(':scope > h4');
      let header=null;if(formula||heading){header=document.createElement('div');header.dataset.agLessonHeader='1';if(heading)header.append(heading);if(formula)header.append(formula);section.prepend(header)}
      const controls=document.createElement('div');controls.dataset.agLessonCopy='1';for(const node of [...section.children])if(node!==picture&&node!==header&&node.tagName!=='DETAILS')controls.append(node);section.append(controls);section.dataset.agSplitLesson='1'
    }
    syncReferenceTabs();
  }
  // Capture on the persistent wrapper: the SVG may be replaced on every
  // snapped degree, but pointer capture and the coordinate transform survive.
  let drag=null,triangleDrag=null,circleDrag=null,factDrag=null;const freeFact=!task&&demo.mode==='facts',freeCircle=!task&&demo.mode==='circle'&&CIRCLE_VIEWS.slice(1).some(([k])=>k===demo.circleView),theoremCircle=freeCircle&&isCircleTheorem(demo.circleView);
  const freeTriangle=!task&&demo.mode==='polygon'&&demo.shapeView==='free-triangle',freeQuad=!task&&demo.mode==='polygon'&&demo.shapeView==='free-quadrilateral',freePoly=!task&&demo.mode==='polygon'&&demo.shapeView==='free-polygon',freeShape=freeTriangle||freeQuad||freePoly,shapePoints=freePoly?freePolygonPoints:freeQuad?freeQuadrilateralPoints:freeTrianglePoints,shapeKey=freePoly?'polygonPoints':freeQuad?'quadrilateralPoints':'trianglePoints';
  // Screen-only teaching shell. Keep the original SVG and its annotations
  // intact for publication; the screen uses a stable, geometry-only viewBox.
  function mountCircleTeaching(svg){
    const view=d.circleView||'overview',title=CIRCLE_VIEWS.find(([key])=>key===view)?.[1]||'Radius & diameter',r=Number(d.radius)||5;
    const content={
      overview:['D = 2r','The diameter passes through the centre and is twice the radius.','Change the radius. What happens to the diameter?'],
      chord:['OM ⟂ AB ⇒ AM = MB','A perpendicular from the centre bisects a chord. If AB is a diameter, M and O coincide.','Move A or B. Compare the two halves.'],
      sector:['Sector area = (θ ÷ 360°) × πr²','A sector is the region between two radii and their arc.','Move A or B to change the fraction of the circle.'],
      segment:['Minor segment = minor sector − triangle','A segment is bounded by a chord and its arc. The major segment is the rest of the circle.','Move A or B to compare minor and major segments.'],
      tangent:['Radius ⟂ tangent','A tangent touches a circle at one point and is perpendicular to the radius there.','Move the contact point A. Does the right angle change?'],
      'centre-angle':['∠AOB = 2 × ∠ACB','The angle at the centre is twice the angle at the circumference standing on the same arc.','Move C around the circumference.'],
      semicircle:['∠ACB = 90°','An angle subtended by a diameter at the circumference is a right angle.','Move C around the semicircle.'],
      'same-segment':['∠ACB = ∠ADB','Angles standing on the same chord in the same segment are equal.','Move C and D and compare their angles.'],
      'cyclic-quad':['∠ACB + ∠ADB = 180°','Opposite angles of a cyclic quadrilateral are supplementary.','Move C or D and add the opposite angles.'],
      'alternate-segment':['∠TAB = ∠ACB','The angle between a tangent and chord equals the angle in the alternate segment.','Move C and compare the marked angles.'],
      'equal-tangents':['PA = PB','Tangents from the same external point have equal lengths. OP also bisects the angle between them.','Drag P outside the circle and compare PA and PB.']
    }[view];
    if(!content)return;
    const heading=document.createElement('header');heading.dataset.agCircleTeachingHeader='1';
    const h=document.createElement('h3');h.textContent=title;const formula=document.createElement('strong');formula.textContent=content[0];heading.append(h,formula);
    const notes=document.createElement('aside');notes.dataset.agCircleTeachingNotes='1';
    const paragraph=(label,value)=>{const p=document.createElement('p'),b=document.createElement('strong');b.textContent=label;p.append(b,document.createTextNode(value));notes.append(p)};
    paragraph('What do we know? ',content[1]);
    const readouts=[...svg.querySelectorAll('[data-ag-circle-values],[data-ag-circle-formula],[data-ag-circle-working],[data-ag-circle-investigation-value],[data-ag-circle-investigation-formula],[data-ag-circle-investigation-general-formula],[data-ag-theorem-equation]')].map(n=>n.textContent);
    if(view==='chord'){const m=circleInvestigation(d);readouts.push('OM = '+m.distance.toFixed(2)+' cm')}
    if(view==='sector'&&d.circleEnrichment)readouts.unshift('Arc length = (θ ÷ 360°) × 2πr');
    if(view==='segment'&&d.circleEnrichment)readouts.unshift('Major segment = circle − minor segment');
    if(view==='equal-tangents'){const m=circleTheoremModel(d);readouts.push('∠APO = ∠OPB = '+m.halfA.toFixed(2)+'°')}
    const values=document.createElement('div');values.dataset.agCircleTeachingValues='1';for(const value of new Set(readouts)){const line=document.createElement('div');line.textContent=value;values.append(line)}notes.append(values);
    paragraph('Investigate: ',content[2]);
    const metadata='[data-ag-circle-values],[data-ag-circle-rule],[data-ag-circle-formula],[data-ag-circle-working],[data-ag-circle-investigation-heading],[data-ag-circle-investigation-title],[data-ag-circle-investigation-general-formula],[data-ag-circle-investigation-rule],[data-ag-circle-investigation-value],[data-ag-circle-investigation-formula],[data-ag-circle-theorem],[data-ag-theorem-equation]';
    for(const n of svg.querySelectorAll('text'))if(n.matches(metadata)||(isCircleTheorem(view)&&Number(n.getAttribute('y'))>=400&&!n.hasAttribute('data-ag-point-label')))n.style.display='none';
    // Fixed bounds for each radius and view, independent of dragged angles.
    // This keeps the pointer transform constant throughout a gesture.
    const R=65+6*r,centreY=view==='overview'?180:isCircleTheorem(view)?205:190,pad=view==='tangent'||view==='alternate-segment'?110:65,extent=R+pad;
    const bounds=view==='equal-tangents'?[100,-35,580,480]:[400-extent,centreY-extent,2*extent,2*extent];
    svg.setAttribute('viewBox',bounds.join(' '));const bg=svg.querySelector(':scope > rect');if(bg)for(const [k,v] of Object.entries({x:bounds[0],y:bounds[1],width:bounds[2],height:bounds[3]}))bg.setAttribute(k,v);
    box.prepend(heading);box.append(notes);
  }
  function drawSvg(){
    const interactive=freeShape||freeCircle||freeFact||(!task&&demo.mode==='angle')||(draw&&!task.revealed);
    box.style.touchAction=interactive?'none':'auto';
    const measuring=!!task&&['measure','reflex'].includes(task.type)&&!task.revealed;
    const svg=diagram(d,teacher,{attempt,length:attemptLength,scale:task?(task.revealed&&['measure','reflex'].includes(task.type)||['draw','draw-reflex'].includes(task.type)):demo.scale,measureWorkspace:measuring,interactive,...(drag?{full:drag.max===360}:{})});
    svg.style.cssText='width:100%;height:auto;max-height:560px;display:block;margin:auto';
    box.toggleAttribute('data-ag-circle-explorer',!task&&demo.mode==='circle');
    const calibrated=!!task&&!task.revealed&&calibratedTypes.includes(task.type),lineCheck=!!task&&!task.revealed&&task.type==='line-pair';
    box.toggleAttribute('data-ag-fit-diagram',!measuring&&!calibrated&&!lineCheck&&!(task&&!task.revealed&&inspectTypes.includes(task.type)));
    box.replaceChildren(svg);if(!task&&demo.mode==='circle')mountCircleTeaching(svg);updateReference();if(measuring)mountAngleMeasurement(box,svg,d);else if(calibrated){mountInvestigation(box,svg,{givenPoints:calibratedGeometry(d).points,calibrated:true,activate:true});}else if(lineCheck){const m=linePairGeometry(d);mountInvestigation(box,svg,{givenPoints:m.points,givenSegments:m.lines.map((_,i)=>[i*2,i*2+1]),activate:true});}else if(task&&!task.revealed&&inspectTypes.includes(task.type))mountInvestigation(box,svg);else if(!task&&demo.mode==='polygon'&&!['triangle-comparison','triangle-criterion','triangle-inequality'].includes(demo.shapeView))mountPolygonRegions(box,svg,d,v=>demo.regionsByShape=v);const bar=q('[data-ag-polygon-shade]',box)?.closest('.gd-ag-inspect-tools'),tools=q('[data-ag-shape-explore-controls]',host);if(bar&&tools){q('[data-ag-polygon-shade]',tools)?.closest('.gd-ag-inspect-tools')?.remove();tools.append(bar)}
  }
  if(freeFact){
    const moveFact=e=>{if(factDrag?.id!==e.pointerId)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(factDrag.inverse),trans=factDrag.kind==='transversal',raw=mod(Math.atan2((trans?190:220)-p.y,p.x-400)/D-(trans?0:d.rotation||0)),min=trans?35:10,max=trans?145:170,angle=Math.max(min,Math.min(max,Math.round(raw>270?0:raw>180?180:raw)));demo.angle=angle;Object.assign(d,demoData());const field=q('#ag-value');if(field)field.value=String(angle);const readout=q('[data-ag-demo-value]',host);if(readout)readout.textContent=angle+'°';drawSvg()};
    box.addEventListener('pointerdown',e=>{const handle=e.target.closest('[data-ag-fact-handle]'),matrix=q('svg',box)?.getScreenCTM();if(!handle||!matrix||e.button!==0)return;factDrag={id:e.pointerId,kind:handle.dataset.agFactHandle,inverse:matrix.inverse(),prior:demo.angle};e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){}});
    box.addEventListener('pointermove',e=>{if(factDrag?.id===e.pointerId){e.preventDefault();moveFact(e)}});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(type,e=>{if(factDrag?.id!==e.pointerId)return;if(type==='pointerup')moveFact(e);else{demo.angle=factDrag.prior;Object.assign(d,demoData());drawSvg()}factDrag=null});
  }
  if(freeCircle){
    const moveCircle=e=>{if(circleDrag?.id!==e.pointerId)return;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(circleDrag.inverse),values=(theoremCircle?circleTheoremMove:circleInvestigationMove)(d,circleDrag.which,[q.x+circleDrag.offset[0],q.y+circleDrag.offset[1]]);Object.assign(demo,values);Object.assign(d,values);drawSvg()};
    box.addEventListener('pointerdown',e=>{if(circleDrag||e.button!==0)return;const node=e.target.closest('[data-ag-circle-handle]'),matrix=q('svg',box)?.getScreenCTM();if(!node||!matrix)return;const inverse=matrix.inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(inverse),m=(theoremCircle?circleTheoremModel:circleInvestigation)(d),which=node.dataset.agCircleHandle;circleDrag={id:e.pointerId,which,inverse,prior:theoremCircle?(m.view==='equal-tangents'?{tangentRatio:m.ratio,tangentDirection:m.direction}:{theoremC:m.c,theoremD:m.f}):{circleStart:m.start,circleSpan:m.span},offset:[m[which][0]-p.x,m[which][1]-p.y]};e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){}});
    box.addEventListener('pointermove',e=>{if(circleDrag?.id===e.pointerId){e.preventDefault();moveCircle(e)}});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(type,e=>{if(circleDrag?.id!==e.pointerId)return;const g=circleDrag;if(type==='pointerup')moveCircle(e);else{Object.assign(demo,g.prior);Object.assign(d,g.prior)}circleDrag=null;drawSvg()});
  }
  if(freeShape){
    const vertexMove=e=>{if(!triangleDrag||triangleDrag.id!==e.pointerId)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(triangleDrag.inverse),pts=shapePoints(d);pts[triangleDrag.index]=[Math.max(65,Math.min(735,p.x+triangleDrag.offset[0])),Math.max(45,Math.min(345,p.y+triangleDrag.offset[1]))];d[shapeKey]=demo[shapeKey]=pts;drawSvg()};
    box.addEventListener('pointerdown',e=>{if(triangleDrag||e.button!==0||q('[data-ag-polygon-shade][aria-pressed="true"]',host))return;const node=e.target.closest(freePoly?'[data-ag-poly-vertex]':freeQuad?'[data-ag-quad-vertex]':'[data-ag-triangle-vertex]'),m=q('svg',box)?.getScreenCTM();if(!node||!m)return;const index=Number(freePoly?node.dataset.agPolyVertex:freeQuad?node.dataset.agQuadVertex:node.dataset.agTriangleVertex),inverse=m.inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(inverse),prior=shapePoints(d);triangleDrag={id:e.pointerId,index,inverse,prior,offset:[prior[index][0]-p.x,prior[index][1]-p.y]};e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){}});
    box.addEventListener('pointermove',e=>{if(triangleDrag?.id===e.pointerId){e.preventDefault();vertexMove(e)}});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(type,e=>{if(triangleDrag?.id!==e.pointerId)return;const gesture=triangleDrag;if(type==='pointerup')vertexMove(e);else d[shapeKey]=demo[shapeKey]=gesture.prior;triangleDrag=null;drawSvg()});
  }
  function updateDemo(v){
    demo.angle=v;d.angle=v;const label=q('#ag-value');
    if(label)label.value=String(v);
    const readout=q('[data-ag-demo-value]',host);if(readout)readout.textContent=v+'° · '+classify(v);
    drawSvg();
  }
  function movePointer(e){
    if(!drag||e.pointerId!==drag.id)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.inverse);
    if(Math.hypot(p.x-400,p.y-220)<16)return;
    const raw=Math.atan2(220-p.y,p.x-400)/D-(d.rotation||0),previous=draw?(attempt??0):demo.angle;
    const v=snapAngle(raw,drag.max,previous);
    if(draw){if(attempt!==v)setAngle(v)}else if(demo.angle!==v)updateDemo(v);
  }
  box.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.target.closest('[data-ag-angle-target]'))return;
    const svg=q('svg',box),matrix=svg?.getScreenCTM();if(!matrix)return;
    const max=draw?(task.type==='draw-reflex'?360:180):(demo.angle>180?360:180);
    drag={id:e.pointerId,inverse:matrix.inverse(),max};
    e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(_){}
    movePointer(e);
  });
  box.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){e.preventDefault();movePointer(e)}});
  function endDrag(e){if(!drag||e.pointerId!==drag.id)return;drag=null;try{if(box.hasPointerCapture(e.pointerId))box.releasePointerCapture(e.pointerId)}catch(_){}}
  box.addEventListener('pointerup',endDrag);box.addEventListener('pointercancel',endDrag);box.addEventListener('lostpointercapture',endDrag);
  function setAngle(v){attempt=Math.max(0,Math.min(task?.type==='draw-reflex'?360:180,Math.round(v)));drawSvg();const el=q('#ag-attempt',host);if(el)el.textContent=draw?'Arm positioned':attempt+'°';CK.refreshModelPupil(task)}
  if(build&&!task.revealed){box.style.maxWidth='1200px';const check=host.querySelector('[data-gd-pupil-check]'),status=document.createElement('span');status.dataset.agConstructionReadiness='1';status.setAttribute('role','status');status.style.cssText='display:inline-block;font-size:12px;color:#52676b;margin-inline-start:8px';check?.insertAdjacentElement('afterend',status);const sync=()=>{const r=labReadiness(lab||labEmpty(false,task),task);if(status.textContent!==r.message)status.textContent=r.message;status.dataset.ready=String(r.ready)};mountLab(box,lab,v=>{lab=v;CK.refreshModelPupil(task);sync()},{task,publishMethod});sync()}else if(!task&&demo.mode==='loci'){box.style.maxWidth='none';mountLoci(box,locusState,v=>{locusState=v})}else if(!task&&demo.mode==='free-explore'){box.style.maxWidth='none';mountLab(box,motionLab,v=>{motionLab=v},{free:true,motion:true,publishMethod})}else if(!task&&demo.mode==='construct'){box.style.maxWidth='none';mountLab(box,freeLab,v=>{freeLab=v},{free:true,publishMethod})}else drawSvg();

  if(task)bindTaskActions();
  else {
    const row=document.createElement('div');row.className='gd-row';row.style.cssText='justify-content:center;flex-wrap:wrap;gap:8px';
    const action=(id,label)=>'<button type="button" class="gd-btn" data-ag-action="'+id+'">'+label+'</button>';
    const angleButtons=(label)=>'<button type="button" class="gd-btn" data-ag-action="minus" data-ag-demo="-5">−5°</button>'+'<strong data-ag-demo-value>'+esc(label)+'</strong>'+'<button type="button" class="gd-btn" data-ag-action="plus" data-ag-demo="5">+5°</button>';
    const m=demo.mode;
    if(m==='angle')row.innerHTML=angleButtons(demo.angle+'° · '+classify(demo.angle));
    else if(m==='turn')row.innerHTML=action('minus-turn','−¼ turn')+'<strong>'+demo.angle+'° · '+(demo.clockwise?'Clockwise':'Anticlockwise')+'</strong>'+action('plus-turn','+¼ turn')+action('direction','Reverse direction')+action('reset-turn','Reset');
    else if(m==='polygon'&&demo.shapeView==='triangle-inequality')row.innerHTML=action('inequality-reveal',demo.inequalityReveal?'Hide explanation':'Reveal result')+action('inequality-reset','Reset sides');
    else if(m==='polygon'&&demo.shapeView==='triangle-criterion')row.innerHTML=action('criterion-reveal',demo.criterionReveal?'Hide explanation':'Reveal possible triangles');
    else if(m==='polygon'&&demo.shapeView==='triangle-comparison')row.innerHTML=action('comparison-reset','Reset comparison')+action('comparison-reveal',demo.comparisonReveal===false?'Reveal relationship':'Hide relationship');
    else if(m==='polygon'&&demo.shapeView==='free-polygon')row.innerHTML=action('reset-polygon','Reset polygon')+action('triangulate',demo.triangulate===false?'Show triangles':'Hide triangles')+action('polygon-turns',demo.showTurns?'Hide exterior turn':'Show exterior turn')+action('toggle-corners',demo.showCorners===false?'Show angle':'Hide angle');
    else if(m==='polygon'&&demo.shapeView==='free-quadrilateral')row.innerHTML=action('reset-quad','Reset quadrilateral')+action('toggle-side-marks',demo.showSides===false?'Show equal sides':'Hide equal sides')+action('toggle-corners',demo.showCorners===false?'Show angles':'Hide angles')+action('diagonal',demo.showDiagonals?'Hide diagonals':'Show diagonals')+action('parallel-marks',demo.showParallel?'Hide parallel marks':'Show parallel marks');
    else if(m==='polygon'&&demo.shapeView==='free-triangle')row.innerHTML=action('reset-triangle','Reset triangle')+action('toggle-side-marks',demo.showSides===false?'Show equal sides':'Hide equal sides')+action('toggle-corners',demo.showCorners===false?'Show angles':'Hide angles');
    else if(m==='polygon'&&demo.shapeView&&demo.shapeView!=='regular')row.innerHTML=action('next-shape','Next shape')+action('toggle-side-marks',demo.showSides===false?'Show equal sides':'Hide equal sides')+action('toggle-corners',demo.showCorners===false?'Show angles':'Hide angles')+(['square','rectangle','rhombus','parallelogram','trapezium','kite'].includes(demo.shapeView)?action('diagonal',demo.showDiagonals?'Hide diagonals':'Show diagonals')+action('parallel-marks',demo.showParallel?'Hide parallel marks':'Show parallel marks'):'')+(['rectangle','parallelogram','trapezium','right-triangle','kite'].includes(demo.shapeView)?action('shape-shorter','− height')+action('shape-taller','+ height'):'')+(['rhombus','parallelogram','isosceles','scalene'].includes(demo.shapeView)?action('shape-angle-down','− opening')+action('shape-angle-up','+ opening'):'')+(['free-triangle','equilateral','isosceles','scalene','right-triangle'].includes(demo.shapeView)?action('shape-height',demo.showHeight?'Hide height':'Show height'):'');
    else if(m==='circle'&&theoremCircle)row.innerHTML=action('circle-reset','Reset points')+(demo.circleView==='equal-tangents'?'<strong>Move external point P</strong>':demo.circleView==='semicircle'?'<strong>Diameter AB</strong>':action('theorem-span-down','−15° arc')+'<strong>Arc: '+circleTheoremModel(d).span+'°</strong>'+action('theorem-span-up','+15° arc'))+action('radius-down','−1 cm')+'<strong>Radius: '+(demo.radius||5)+' cm</strong>'+action('radius-up','+1 cm');
    else if(m==='circle'&&freeCircle)row.innerHTML=action('circle-reset','Reset points')+action('radius-down','−1 cm')+'<strong>Radius: '+(demo.radius||5)+' cm</strong>'+action('radius-up','+1 cm')+action('circle-extension',demo.circleEnrichment?'Hide KS3 working':'Show KS3 working');
    else if(m==='circle')row.innerHTML=action('radius-down','−1 cm')+'<strong>Radius: '+(demo.radius||5)+' cm</strong>'+action('radius-up','+1 cm')+action('circle-extension',demo.circleEnrichment?'Hide KS3 working':'Show KS3 working');
    else if(m==='polygon')row.innerHTML=action('minus-side','− side')+'<strong>'+demo.n+' sides · '+(demo.regular?'Regular':'Irregular')+'</strong>'+action('plus-side','+ side')+action('regular',demo.regular?'Make irregular':'Make regular')+action('triangulate',demo.triangulate===false?'Show triangles':'Hide triangles');
    else if(m==='facts')row.innerHTML=angleButtons(d.angle+'°')+action('fact','Change relationship')+(TRANSVERSAL_VIEWS.includes(demo.fact)?action('transversal-parallel',demo.transversalParallel===false?'Make parallel':'Make non-parallel'):'');
    else if(m==='lines')row.innerHTML=action('relation','Change relationship')+'<strong>'+esc(d.relation)+'</strong>'+(d.relation==='Neither'?angleButtons(d.angle+'°'):'')+action('rotate','Rotate 15°');
    
    host.appendChild(row);
    if(m==='polygon'&&shapeTeachingReference(d)){
      reference=document.createElement('details');reference.className='gd-ag-shape-reference';reference.dataset.agShapeReference='1';reference.open=true;demo.showReference=true;if(!demo.teachingScreen)demo.teachingScreen=demo.teachingTab&&demo.teachingTab!=='properties'?'lesson':'explore';reference.innerHTML='<summary>Shape teaching &amp; investigations</summary><h2 data-ag-teaching-title></h2><nav data-ag-teaching-tabs aria-label="Shape teaching sections"></nav><div data-ag-shape-reference-body></div>';reference.ontoggle=()=>{if(!reference.open){reference.open=true;demo.teachingScreen='explore';syncReferenceTabs()}};row.dataset.agShapeExploreControls='1';const shade=q('[data-ag-polygon-shade]',box)?.closest('.gd-ag-inspect-tools');if(shade)row.append(shade);host.prepend(reference);updateReference();
    }
    const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
    const cycle=(v,arr)=>arr[(arr.indexOf(v)+1)%arr.length];
    qa('[data-ag-action]',row).forEach(b=>b.onclick=()=>{const id=b.dataset.agAction;
      if(id==='minus'||id==='plus'){const trans=m==='facts'&&TRANSVERSAL_VIEWS.includes(demo.fact),min=m==='angle'?0:trans?35:10,max=m==='angle'?360:m==='lines'?80:trans?145:170;demo.angle=clamp(d.angle+(id==='plus'?5:-5),min,max)}
      else if(id==='minus-turn'||id==='plus-turn')demo.angle=clamp(demo.angle+(id==='plus-turn'?90:-90),0,360);
      else if(id==='direction')demo.clockwise=!demo.clockwise;
      else if(id==='reset-turn')demo.angle=0;
      else if(id==='minus-side'||id==='plus-side')demo.n=clamp(demo.n+(id==='plus-side'?1:-1),3,12);
      else if(id==='regular')demo.regular=!demo.regular;
      else if(id==='triangulate')demo.triangulate=demo.triangulate===false;
      else if(id==='fact')demo.fact=cycle(demo.fact||'straight',FACT_VIEWS.map(([k])=>k));
      else if(id==='transversal-parallel')demo.transversalParallel=demo.transversalParallel===false;
      else if(id==='relation')demo.relation=cycle(d.relation,['Parallel','Perpendicular','Neither']);
      else if(id==='rotate')demo.rotation=mod(demo.rotation+15);
      else if(id==='shape-shorter'||id==='shape-taller')demo.shapeHeight=clamp((demo.shapeHeight||180)+(id==='shape-taller'?15:-15),90,280);
      else if(id==='shape-angle-down'||id==='shape-angle-up'){const k=id==='shape-angle-up'?5:-5;if(['isosceles','scalene'].includes(demo.shapeView))demo.shapeBaseAngle=clamp((demo.shapeBaseAngle||(demo.shapeView==='scalene'?40:50))+k,20,demo.shapeView==='scalene'?48:75);else demo.shapeAngle=clamp((demo.shapeAngle||65)+k,25,85)}
      else if(id==='inequality-reveal')demo.inequalityReveal=!demo.inequalityReveal;
      else if(id==='inequality-reset'){demo.inequalityLengths=[3,4,5];demo.inequalityReveal=false}
      else if(id==='criterion-reveal')demo.criterionReveal=!demo.criterionReveal;
      else if(id==='comparison-reset'){demo.comparison={};demo.comparisonMeasures=true;demo.comparisonReveal=true}
      else if(id==='comparison-reveal')demo.comparisonReveal=demo.comparisonReveal===false;
      else if(id==='reset-polygon'){delete demo.polygonPoints;demo.polygonVertex=0}
      else if(id==='polygon-turns')demo.showTurns=!demo.showTurns;
      else if(id==='reset-quad')delete demo.quadrilateralPoints;
      else if(id==='reset-triangle')delete demo.trianglePoints;
      else if(id==='shape-height')demo.showHeight=!demo.showHeight;
      else if(id==='next-shape')demo.shapeView=cycle(demo.shapeView,['equilateral','isosceles','scalene','right-triangle','square','rectangle','rhombus','parallelogram','trapezium','kite']);
      else if(id==='toggle-side-marks')demo.showSides=demo.showSides===false;
      else if(id==='toggle-corners')demo.showCorners=demo.showCorners===false;
      else if(id==='diagonal')demo.showDiagonals=!demo.showDiagonals;
      else if(id==='parallel-marks')demo.showParallel=!demo.showParallel;
      else if(id==='radius-down'||id==='radius-up')demo.radius=clamp((demo.radius||5)+(id==='radius-up'?1:-1),1,15);
      else if(id==='circle-reset'){delete demo.circleStart;delete demo.circleSpan;delete demo.theoremSpan;delete demo.theoremC;delete demo.theoremD;delete demo.tangentRatio;delete demo.tangentDirection}
      else if(id==='theorem-span-down'||id==='theorem-span-up')demo.theoremSpan=clamp(circleTheoremModel(d).span+(id==='theorem-span-up'?15:-15),45,285);
      else if(id==='circle-extension')demo.circleEnrichment=!demo.circleEnrichment;
      else if(id==='minus-length'||id==='plus-length')demo.length=clamp(demo.length+(id==='plus-length'?1:-1),1,7);
      render();
    });
  }
 }
 function render(){controls();stage()}
 setPanels('','');render();G.lessonState.register(ID,()=>({...snapshot(),demo:demoData()}),s=>{cfg=settings(s);demo={...demo,...s.demo,type:'diagram'};workflow=['build','challenge','export'].includes(s.workflow)?s.workflow:'build';task=s.task?CK.normalise(s.task):null;attempt=Number.isFinite(s.attempt)?s.attempt:null;attemptLength=Number.isFinite(s.attemptLength)?s.attemptLength:null;scope=String(s.scope||'');lab=s.lab||null;freeLab=s.freeLab||null;motionLab=s.motionLab||null;if(demo.mode==='free-explore'){demo.mode='construct';freeLab=motionLab||s.demo?.labDrawing||freeLab||labEmpty(true);freeLab.allowMovement=true}else if(!freeLab&&demo.mode==='construct')freeLab=s.demo?.labDrawing||null;demo.freeLab=true;locusState=s.locusState||s.demo?.locusState||null;CK.restorePupil(task,s.pupil);restoreHistory(s.challengeHistory);render()});
};
})(typeof globalThis!=='undefined'?globalThis:this);

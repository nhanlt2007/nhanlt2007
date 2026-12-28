// Quadratic loss with two principal curvatures. GD is momentum with beta zero.
const loss=(x,y)=>(x*x+9*y*y)/2, TAU=2*Math.PI, mint='#ff866a', gold='#ffe38c';
function trace(eta,beta,steps=36){
 let x=-3.7,y=1.25,vx=0,vy=0,path=[];
 for(let k=0;k<=steps;k++){
   path.push({x,y,L:loss(x,y)});
   vx=beta*vx+x;vy=beta*vy+9*y;
   x-=eta*vx;y-=eta*vy;
 }
 return path
}
const fmt=n=>n===0?'0':n<.001||n>9999?n.toExponential(1):n.toFixed(3);
function painter(c){
 function line(points,color,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function text(x,y,str,size,col='#fff4dd',bold=500,align='left'){c.textAlign=align;c.font=bold+' '+size+'px system-ui,sans-serif';c.fillStyle=col;c.fillText(str,x,y)}
 function point([x,y],r,col){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
 return {text,line,point}
}
function landscape(c,paths,step,theta=1.48,eta=.21,beta=.63){
 const {text,line,point}=painter(c);
 c.save();c.beginPath();c.rect(0,0,600,406);c.clip();
 let bg=c.createRadialGradient(290,204,0,304,190,355);bg.addColorStop(0,'#472448');bg.addColorStop(1,'#151326');c.fillStyle=bg;c.fillRect(0,0,600,406);
 let limit=Math.max(15.8,...paths.map(p=>p[step].L*1.06)),r=Math.sqrt(2*limit);
 // Coordinates x and y are expressed in different screen units.
 const co=Math.cos(theta),si=Math.sin(theta);
 function pr(x,y,z){
    let u=x/r,v=3*y/r;
    return [300+265*(u*co-v*si),311+101*(v*co+u*si)-z*169/limit]
 }
 const pos=({x,y,L})=>pr(x,y,L);
 let ring=(a,d,h=a*a*limit)=>pr(r*a*Math.cos(d),r*a*Math.sin(d)/3,h);
 const arr=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 for(let i=1;i<=6;i++)line(arr(96,t=>ring(i/6,t*TAU,0)),'#7a4b865e',1);
 for(let j=0;j<16;j++)line([pr(0,0,0),ring(1,j*TAU/16,0)],'#85458c53',1);
 for(let j=0;j<100;j++){let x=(j*133.39)%600,y=(j*j*29.661)%402;point([x,y],j%5===0?1.1:.58,'#bd9883a0')}
 function shade(a,alpha){let v=1-a;return 'hsla('+(39-124*a)+','+(88-6*a)+'%,'+(61+10*a)+'%,'+alpha+')'}
 for(let j=0;j<30;j++){
   let a=j/30,b=(j+1)/30;
   const points=[...arr(128,t=>ring(a,TAU*t)),...arr(128,t=>ring(b,-TAU*t))];
   c.beginPath();points.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
   c.fillStyle=shade(a,.1+.13*b);c.fill('evenodd');
 }
 for(let k=0;k<72;k++){
  const d=TAU*k/72;
  let grad=c.createLinearGradient(300,310,...ring(1,d));grad.addColorStop(0,'#ffcf848a');grad.addColorStop(.6,'#ff85789c');grad.addColorStop(1,'#d38afd99');
  line(arr(32,t=>ring(t,d)),grad,k%3===0?1.25:.65)
 }
 for(let j=1;j<=27;j++){
  const a=j/27;
  line(arr(120,t=>ring(a,TAU*t)),shade(a,j%3===0?.85:.55),j%3===0?1.35:.8)
 }
 for(let j=0;j<2;j++){
  let path=paths[j],col=j?gold:mint;
  const pts=path.slice(0,step+1).map(pos);
  if(pts.length>1){line(pts,'#120f0fef',5);line(pts,col,2.55)}
  for(const pt of pts)point(pt,2.45,col);
  let p=pts.at(-1);c.shadowColor=col;c.shadowBlur=13;point(p,8,col);c.shadowBlur=0;point(p,4,'#fff');
 }
 point(pos(paths[0][0]),5,'#fff');
 text(28,38,'L(w) = ½ (w₁² + 9w₂²)',21,'#fff',650);
 text(569,38,'STEP  '+String(step).padStart(2,'0'),16,'#e3cee7',600,'right');
 text(28,390,'η = '+eta.toFixed(2),18,'#e3cee7');text(570,390,'β = '+beta.toFixed(2),18,'#e3cee7',500,'right');
 c.restore();
}
function curves(c,paths,step){
 const {text,line,point}=painter(c);
 c.save();c.fillStyle='#151326';c.fillRect(0,0,404,406);
 text(25,46,'Loss per step',28,'#fff3db',700);
 const lo=-6,hi=Math.max(2,...paths.flatMap(p=>p.slice(0,step+1).map(d=>Math.ceil(Math.log10(d.L)))));
 const y=v=>236-(v-lo)*161/(hi-lo),x=k=>82+286*k/(paths[0].length-1);
 for(let m=lo;m<=hi;m+=Math.ceil((hi-lo)/4)){
  const v=y(m);line([[82,v],[368,v]],'#413453');
  text(70,v+5,m===0?'1':'1e'+m,15,'#c1b3ca',500,'right')
 }
 for(let k=0;k<=36;k+=9)text(x(k),259,k,14,'#c1b3ca',500,'center');
 for(let j=0;j<2;j++){
  let col=j?gold:mint,pts=paths[j].slice(0,step+1).map((p,i)=>[x(i),y(Math.max(lo,Math.log10(p.L)))]);
  if(j===0)c.setLineDash([6,4]);line(pts,col,3);c.setLineDash([]);point(pts.at(-1),4.5,col);
  let yy=310+j*51;point([32,yy-6],6,col);
  text(50,yy,j?'Momentum':'Gradient descent',20,'#f7ebe0',600);
  text(370,yy,fmt(paths[j][step].L),21,col,650,'right')
 }
 c.restore()
}

// Let the numerical tests exercise the same update rule as the browser.
if (typeof module !== "undefined") module.exports = { loss, trace };

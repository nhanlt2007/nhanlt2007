const palette=['#ffd887','#f580ac','#ee8750','#e9ed8d','#ff6467','#bd87ff','#77e0c7','#ffaa7a','#ff93ac','#e0caff'];
const wrong=DATA.map((p,i)=>p[4]>=0&&p[3]!==p[4]?i:-1).filter(i=>i>=0);
const sizes=palette.map((_,n)=>DATA.filter(p=>p[3]===n).length);
function render(c,w,h,az,tilt,zoom=1,picked=-1,filter=-1,mode='all',poster=false){
 const scale=Math.min(w*.495,h*.505)*zoom,cx=w*.5,cy=h*.49;
 const C=Math.cos(az),S=Math.sin(az),P=Math.cos(tilt),Q=Math.sin(tilt);
 function project(x,y,z){
   const u=x*C+z*S,v=z*C-x*S,depth=v*P+y*Q,d=1/(1-depth*.18);
   return [cx+scale*u*d,cy+scale*(y*P-v*Q)*d,depth]
 }
 c.save();
 c.beginPath();c.rect(0,0,w,h);c.clip();
 const gradient=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.62);
 gradient.addColorStop(0,'#37254b');gradient.addColorStop(1,'#151326');c.fillStyle=gradient;c.fillRect(0,0,w,h);
 for(let i=0;i<180;i++){c.fillStyle=i%3?'#725481':'#af7f99';c.fillRect((i*101.822*w)%w,((i+3)*13.1345*h)%h,1,1)}
 c.lineWidth=.8;
 const draw=(p,q,col)=>{c.strokeStyle=col;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()};
 for(let i=-6;i<=6;i++){
   let t=i/6,tone=i===0?'#836184':'#453357';
   draw(project(t,.86,-1),project(t,.86,1),tone);
   draw(project(-1,.86,t),project(1,.86,t),tone);
 }
 let order=DATA.map(([x,y,z,l,g],i)=>{
   let [a,b,d]=project(x,y,z),error=g>=0&&g!==l;
   return {i,a,b,d,l,error,on:(filter<0||l===filter)&&(mode==='all'||(mode==='test'?g>=0:error))};
 }).sort((a,b)=>a.d-b.d);
 const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 let rad=poster?2.5:Math.min(3.15,Math.max(1.85,h*.0054));rad*=Math.sqrt(zoom);
 for(let pt of order){
   const {a,b,d,l,on,error}=pt;
   if(!on){c.fillStyle='#9986752e';dot(a,b,rad*.66);continue}
   let r=rad*(1+.45*d)*(mode==='err'?1.85:1);
   c.fillStyle=palette[l];c.globalAlpha=.09;dot(a,b,r*2.05);
   c.globalAlpha=Math.min(1,.8+.32*d);dot(a,b,r);
   c.fillStyle='#ffffff';c.globalAlpha=.28;dot(a-r*.26,b-r*.25,r*.41);
   c.globalAlpha=1;
   if(error&&mode==='err'){c.beginPath();c.arc(a,b,r+3,0,Math.PI*2);c.strokeStyle='#ffc7b9';c.lineWidth=1.1;c.stroke()}
 }
 let focus=order.find(p=>p.i===picked);
 if(focus){
  const {a,b,l}=focus;
  c.fillStyle=palette[l];dot(a,b,4);c.strokeStyle='#fff';c.lineWidth=1.7;c.beginPath();c.arc(a,b,10,0,Math.PI*2);c.stroke();
  c.beginPath();c.strokeStyle='#ffffff60';c.arc(a,b,15,0,Math.PI*2);c.stroke();
 }
 c.restore();return order;
}
function tiles(c,id,x,y,size){
 let a=DATA[id],u=size/8;
 for(let j=0;j<64;j++){
  c.fillStyle='#2b2244';c.fillRect(x+(j%8)*u,y+Math.floor(j/8)*u,u-1,u-1);
  c.fillStyle=palette[a[3]];c.globalAlpha=parseInt(a[5][j],17)/16;
  c.fillRect(x+(j%8)*u,y+Math.floor(j/8)*u,u-1,u-1);c.globalAlpha=1
 }
}

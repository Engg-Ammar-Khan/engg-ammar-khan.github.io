/* Background scenes — all procedurally generated (no measured data). */
(function(){
const root=document.getElementById("bgfx");if(!root)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const scenes={};root.querySelectorAll("[data-scene]").forEach(d=>scenes[d.dataset.scene]=d);
const MAP=[["about","grains"],["education","blueprint"],["projects","blueprint"],["experience","fem"],["skills","fem"],["leadership","spray"],["contact","spray"]];
let cur=null,since=0;

function canvasIn(div){const c=document.createElement("canvas");div.appendChild(c);return c}
function fit(c,scale){const w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale));if(c.width!==w||c.height!==h){c.width=w;c.height=h;return true}return false}

/* ---- grains: nucleation and growth (Johnson–Mehl), low-res then blurred by CSS ---- */
const G={c:scenes.grains&&canvasIn(scenes.grains),arr:null,own:null,col:null,tmax:0};
function grainsInit(){const c=G.c;fit(c,0.16);const W=c.width,H=c.height,n=Math.round(W*H/260);
 const nx=[],ny=[],nt=[];for(let i=0;i<n;i++){nx.push(Math.random()*W);ny.push(Math.random()*H);nt.push(Math.random()*6)}
 G.arr=new Float32Array(W*H);G.own=new Int32Array(W*H);const v=6;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let best=1e9,o=0;for(let i=0;i<n;i++){const dx=x-nx[i],dy=y-ny[i],t=nt[i]+Math.sqrt(dx*dx+dy*dy)/v;if(t<best){best=t;o=i}}G.arr[y*W+x]=best;G.own[y*W+x]=o}
 G.tmax=0;for(const a of G.arr)if(a>G.tmax)G.tmax=a;
 G.col=[];for(let i=0;i<n;i++){const k=30+Math.random()*45;G.col.push([k+18,k+6,k-4])}
 G.img=c.getContext("2d").createImageData(W,H)}
function grainsDraw(t){const c=G.c,W=c.width,H=c.height,d=G.img.data,cyc=G.tmax+3,tt=reduce?cyc:(t%cyc);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,p=i*4;
  if(G.arr[i]>tt){d[p]=d[p+1]=d[p+2]=0;d[p+3]=0;continue}
  const o=G.own[i];const edge=(x+1<W&&G.own[i+1]!==o&&G.arr[i+1]<=tt)||(y+1<H&&G.own[i+W]!==o&&G.arr[i+W]<=tt)||(tt-G.arr[i]<0.25);
  if(edge){d[p]=255;d[p+1]=159;d[p+2]=67}else{const k=G.col[o];d[p]=k[0];d[p+1]=k[1];d[p+2]=k[2]}d[p+3]=255}
 c.getContext("2d").putImageData(G.img,0,0)}

/* ---- spray: particles hitting a substrate and building a layer ---- */
const S={c:scenes.spray&&canvasIn(scenes.spray),ps:[],h:null};
function sprayInit(){fit(S.c,1);S.h=new Float32Array(Math.ceil(S.c.width/4)+1);S.ps=[]}
function sprayDraw(){const c=S.c,ctx=c.getContext("2d"),W=c.width,H=c.height,base=H*0.92,nzx=W*0.72;
 if(Math.max(...S.h)>H*0.35)sprayInit();
 for(let k=0;k<(reduce?0:6);k++)S.ps.push({x:nzx+(Math.random()-.5)*30,y:H*0.08,vx:(Math.random()-.5)*5,vy:9+Math.random()*6,r:2+Math.random()*2.5});
 ctx.clearRect(0,0,W,H);
 ctx.fillStyle="rgba(125,211,252,.35)";ctx.fillRect(nzx-22,0,44,H*0.08);
 ctx.fillStyle="#23262d";ctx.fillRect(0,base,W,H-base);
 ctx.fillStyle="rgba(255,159,67,.55)";ctx.beginPath();ctx.moveTo(0,base);
 for(let i=0;i<S.h.length;i++)ctx.lineTo(i*4,base-S.h[i]);ctx.lineTo(W,base);ctx.closePath();ctx.fill();
 ctx.fillStyle="#ffb766";
 S.ps=S.ps.filter(p=>{p.x+=p.vx;p.y+=p.vy;const i=Math.max(0,Math.min(S.h.length-1,Math.round(p.x/4)));
  if(p.y>=base-S.h[i]){for(let j=-2;j<=2;j++){const q=i+j;if(q>=0&&q<S.h.length)S.h[q]+=p.r*0.35/(1+Math.abs(j))}return false}
  ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();return true})}

/* ---- blueprint: strokes draw themselves ---- */
const B=scenes.blueprint?[...scenes.blueprint.querySelectorAll("path,polygon,polyline,line,ellipse,circle,rect")]:[];
B.forEach(el=>{let L=1000;try{L=el.getTotalLength()}catch(e){}el.style.setProperty("--L",L);el.style.strokeDasharray=L});
function blueprint(p){scenes.blueprint&&scenes.blueprint.style.setProperty("--p",reduce?1:p);B.forEach(el=>el.style.setProperty("--p",reduce?1:p))}

/* ---- fem: play own simulation clips only while visible ---- */
function fem(on){if(!scenes.fem)return;scenes.fem.querySelectorAll("video").forEach(v=>{if(on&&!reduce){v.preload="auto";v.play().catch(()=>{})}else v.pause()})}

function pick(){let best=null,bd=1e9;const mid=innerHeight/2;
 for(const[id,sc]of MAP){const e=document.getElementById(id);if(!e||!scenes[sc])continue;const r=e.getBoundingClientRect();
  const d=r.top<=mid&&r.bottom>=mid?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));if(d<bd){bd=d;best=sc}}
 if(scrollY<innerHeight*0.4&&scenes.grains)best="grains";
 if(best!==cur){if(cur&&scenes[cur])scenes[cur].classList.remove("on");cur=best;since=performance.now();
  if(cur){scenes[cur].classList.add("on")}fem(cur==="fem");if(cur==="blueprint")blueprint(0)}}

function loop(now){const t=(now-since)/1000;
 if(cur==="grains"&&G.c)grainsDraw(t*2.2);
 if(cur==="spray"&&S.c)sprayDraw();
 if(cur==="blueprint")blueprint(Math.min(1,t/3));
 requestAnimationFrame(loop)}

function init(){if(G.c)grainsInit();if(S.c)sprayInit()}
init();pick();
addEventListener("scroll",pick,{passive:true});
let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{init();pick()},250)});
requestAnimationFrame(loop);
})();

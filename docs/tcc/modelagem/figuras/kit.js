// liga(a,b,{de:'b'|'t'|'l'|'r',para:..., cor:'ia', rot:'texto', tr:true(tracejado), pos:0.5, dx,dy, seta:true, curva:0.5})
const ICONES={
 aluno:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
 prof:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
 dona:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
 ia:'<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><path d="M8 16h.01"/><path d="M16 16h.01"/>',
 brilho:'<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
 livro:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
 sino:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 chave:'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
 email:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
 banco:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
 celular:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
 tela:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
 fone:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
 slides:'<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
 nuvem:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
 raio:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
 cadeado:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 servidor:'<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01"/><path d="M6 18h.01"/>',
 bussola:'<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
 alerta:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
 check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
 x:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
 relogio:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
 play:'<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
 fila:'<path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/>',
 refazer:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
 pergunta:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
 tabela:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
 grafo:'<circle cx="5" cy="6" r="3"/><circle cx="19" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M7.5 7.5 10.5 16"/><path d="M16.5 7.5 13.5 16"/><path d="M8 6h8"/>',
 escudo:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
 lista:'<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
 salvar:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
};
function ic(nome,g){return `<span class="ic${g?' g':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome]||''}</svg></span>`}
const COR={ia:'#5b3fb8',prof:'#1d6b62',aluno:'#2c4a9a',lim:'#a9452a',banco:'#8a6214',ext:'#8e84a3',tinta:'#4a4061'};
// no(id,{x,y,w,cor,icone,titulo,texto,v,cheio,h})
function no(id,o){const d=document.createElement('div');d.id=id;d.className=`no c-${o.cor||'ia'}${o.v?' v':''}${o.cheio?' cheio':''}${o.mono?' mono':''}`;
 Object.assign(d.style,{left:o.x+'px',top:o.y+'px'});if(o.w)d.style.width=o.w+'px';if(o.h)d.style.height=o.h+'px';
 d.innerHTML=(o.icone?ic(o.icone,o.g):'')+`<div class="t">${o.titulo?`<h4>${o.titulo}</h4>`:''}${o.texto?`<p>${o.texto}</p>`:''}</div>`;
 if(o.v||!o.icone)d.style.justifyContent='center';
 FIG.appendChild(d);return d}
function grupo(o){const d=document.createElement('div');d.className=`grupo c-${o.cor||'ia'}`;Object.assign(d.style,{left:o.x+'px',top:o.y+'px',width:o.w+'px',height:o.h+'px'});d.innerHTML=`<b>${o.t}</b>`;FIG.appendChild(d);return d}
function nota(o){const d=document.createElement('div');d.className='nota';Object.assign(d.style,{left:o.x+'px',top:o.y+'px'});if(o.w)d.style.width=o.w+'px';d.innerHTML=o.t;FIG.appendChild(d);return d}
function rotulo(x,y,t,cor,sem){const d=document.createElement('div');d.className='rot'+(sem?' sem':'');d.style.setProperty('--c',COR[cor]||cor);d.style.left=x+'px';d.style.top=y+'px';d.innerHTML=t;FIG.appendChild(d);return d}
function ponto(el,lado,f=0.5){const r=el.getBoundingClientRect(),F=FIG.getBoundingClientRect();const x=r.left-F.left,y=r.top-F.top;
 return {b:[x+r.width*f,y+r.height],t:[x+r.width*f,y],l:[x,y+r.height*f],r:[x+r.width,y+r.height*f]}[lado]}
const DIR={b:[0,1],t:[0,-1],l:[-1,0],r:[1,0]};
function liga(a,b,o={}){const A=typeof a==='string'?document.getElementById(a):a,B=typeof b==='string'?document.getElementById(b):b;
 const p=o.p1||ponto(A,o.de||'b',o.fa??0.5),q=o.p2||ponto(B,o.para||'t',o.fb??0.5);const cor=COR[o.cor||'tinta'];
 const dist=Math.hypot(q[0]-p[0],q[1]-p[1]);const k=(o.curva??0.45)*dist;const d1=DIR[o.de||'b'],d2=DIR[o.para||'t'];
 const c1=[p[0]+d1[0]*k,p[1]+d1[1]*k],c2=[q[0]+d2[0]*k,q[1]+d2[1]*k];
 const fim=o.seta===false?q:[q[0]+d2[0]*7,q[1]+d2[1]*7];
 const path=o.reto?`M${p} L${fim}`:`M${p} C${c1} ${c2} ${fim}`;
 const id='m'+Math.random().toString(36).slice(2);
 SV.insertAdjacentHTML('beforeend',`<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${cor}"/></marker></defs><path d="${path}" fill="none" stroke="${cor}" stroke-width="${o.w||2.6}" stroke-linecap="round" ${o.tr?'stroke-dasharray="7 7"':''} ${o.seta===false?'':`marker-end="url(#${id})"`} ${o.ida?`marker-start="url(#${id})"`:''}/>`);
 if(o.rot){const t=o.pos??0.5,u=1-t;const P=o.reto?[p[0]*u+q[0]*t,p[1]*u+q[1]*t]:[u*u*u*p[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*q[0],u*u*u*p[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*q[1]];rotulo(P[0]+(o.dx||0),P[1]+(o.dy||0),o.rot,o.cor||'tinta',o.sem)}}
let FIG,SV;function inicio(w,h){FIG=document.getElementById('fig');FIG.style.width=w+'px';FIG.style.height=h+'px';SV=document.createElementNS('http://www.w3.org/2000/svg','svg');SV.id='lig';SV.setAttribute('width',w);SV.setAttribute('height',h);FIG.appendChild(SV)}
function fim(pad=8){let mx=0,my=0;const F=FIG.getBoundingClientRect();FIG.querySelectorAll('.no,.rot,.nota,.grupo,.term,.dot,.msgt').forEach(e=>{const r=e.getBoundingClientRect();mx=Math.max(mx,r.right-F.left);my=Math.max(my,r.bottom-F.top)});
 FIG.style.height=(my+pad)+'px';SV.setAttribute('height',my+pad)}
function igualar(ids){const els=ids.map(i=>document.getElementById(i));const h=Math.max(...els.map(e=>e.offsetHeight));els.forEach(e=>e.style.height=h+'px')}
// caminho por pontos, com cantos arredondados: rota(a,b,{de,para,fa,fb,via:[[x,y]|{x}|{y}],cor,rot,rotEm:[x,y],tr,ida})
function rota(a,b,o={}){const A=typeof a==='string'?document.getElementById(a):a,B=typeof b==='string'?document.getElementById(b):b;
 const p=o.p1||ponto(A,o.de||'b',o.fa??0.5),q=o.p2||ponto(B,o.para||'t',o.fb??0.5);const cor=COR[o.cor||'tinta']||o.cor;
 // via aceita {x} ou {y}: completa com a coordenada anterior
 const pts=[p];let cur=p;for(const v of (o.via||[])){let n;if(Array.isArray(v))n=v;else if(v.x!==undefined)n=[v.x,cur[1]];else n=[cur[0],v.y];pts.push(n);cur=n}
 // último trecho: alinha com q pelo eixo de entrada
 const d2=DIR[o.para||'t'];if(d2[0]===0){ if(cur[0]!==q[0]){pts.push([q[0],cur[1]])} } else { if(cur[1]!==q[1]){pts.push([cur[0],q[1]])} }
 const fim=[q[0]+d2[0]*7,q[1]+d2[1]*7];pts.push(fim);
 const R=o.r??14;let d=`M${pts[0]}`;
 for(let i=1;i<pts.length-1;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],[x2,y2]=pts[i+1];
  const l1=Math.hypot(x1-x0,y1-y0),l2=Math.hypot(x2-x1,y2-y1);const r=Math.min(R,l1/2,l2/2);
  const a1=[x1-(x1-x0)/l1*r,y1-(y1-y0)/l1*r],a2=[x1+(x2-x1)/l2*r,y1+(y2-y1)/l2*r];d+=` L${a1} Q${x1},${y1} ${a2}`}
 d+=` L${pts[pts.length-1]}`;
 const id='m'+Math.random().toString(36).slice(2);
 SV.insertAdjacentHTML('beforeend',`<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${cor}"/></marker></defs><path d="${d}" fill="none" stroke="${cor}" stroke-width="${o.w||2.6}" stroke-linejoin="round" stroke-linecap="round" ${o.tr?'stroke-dasharray="7 7"':''} marker-end="url(#${id})" ${o.ida?`marker-start="url(#${id})"`:''}/>`);
 if(o.rot){const P=o.rotEm||[(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2];rotulo(P[0],P[1],o.rot,o.cor||'tinta',o.sem)}}
// ---------- sequência ----------
const SQ={x:{},cor:{},y:0,topo:{},quadros:[]};
function atores(lista,W=1000,wn=176){const n=lista.length,passo=(W-wn)/(n-1);let mb=0;
 lista.forEach((a,i)=>{const e=no(a.id,{x:i*passo,y:0,w:wn,cor:a.cor,icone:a.icone,titulo:a.t,texto:a.texto,v:SQ.v});e.classList.add('ator');SQ.x[a.id]=i*passo+wn/2;SQ.cor[a.id]=a.cor});
 igualar(lista.map(a=>a.id));lista.forEach(a=>{const b=ponto(document.getElementById(a.id),'b')[1];SQ.topo[a.id]=b;mb=Math.max(mb,b)});SQ.y=mb+26;SQ.ids=lista.map(a=>a.id)}
function msg(a,b,t,o={}){const xa=SQ.x[a],xb=SQ.x[b];const d=document.createElement('div');d.className='msgt';d.innerHTML=t;d.style.left=((xa+xb)/2)+'px';d.style.top=SQ.y+'px';FIG.appendChild(d);
 const yl=SQ.y+d.offsetHeight+8;const cor=COR[o.cor||SQ.cor[a]]||o.cor;const s=Math.sign(xb-xa);
 const id='m'+Math.random().toString(36).slice(2);
 SV.insertAdjacentHTML('beforeend',`<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${cor}"/></marker></defs><line x1="${xa+s*5}" y1="${yl}" x2="${xb-s*9}" y2="${yl}" stroke="${cor}" stroke-width="2.6" ${o.tr?'stroke-dasharray="7 7"':''} marker-end="url(#${id})"/><circle cx="${xa}" cy="${yl}" r="4.5" fill="${cor}"/>`);
 SQ.y=yl+16}
function snota(a,b,t,o={}){const W=parseFloat(FIG.style.width);const e=nota({x:0,y:SQ.y,t});e.classList.add('sq');e.style.whiteSpace='nowrap';const wt=e.offsetWidth;let x1=SQ.x[a]-(o.m??70),x2=SQ.x[b||a]+(o.m??70);if(x2-x1<wt){const c=(x1+x2)/2;x1=c-wt/2;x2=c+wt/2}if(x1<8){x2+=8-x1;x1=8}if(x2>W-8){x1-=x2-W+8;x2=W-8}e.style.left=x1+'px';e.style.width=(x2-x1)+'px';e.style.boxSizing='border-box';SQ.y+=e.offsetHeight+14}
function quadro(t,cor,partes){const x1=o=>0,y0=SQ.y;const q=document.createElement('div');q.className='quadro';q.style.setProperty('--c',COR[cor]||cor);FIG.appendChild(q);
 q.innerHTML=`<b>${t}</b>`;SQ.y+=44;const seps=[];partes.forEach((p,i)=>{if(i>0){seps.push([SQ.y-8,p[0]]);SQ.y+=34}p[1]()});SQ.y+=2;
 Object.assign(q.style,{left:'8px',top:y0+'px',width:(parseFloat(FIG.style.width)-16)+'px',height:(SQ.y-y0)+'px'});
 seps.forEach(([y,tt])=>{q.insertAdjacentHTML('beforeend',`<i style="top:${y-y0}px"><span>${tt}</span></i>`)});SQ.y+=18}
function seqFim(){SQ.ids.forEach(id=>{SV.insertAdjacentHTML('afterbegin',`<line x1="${SQ.x[id]}" y1="${SQ.topo[id]}" x2="${SQ.x[id]}" y2="${SQ.y}" stroke="${COR[SQ.cor[id]]}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round"/>`)});
 FIG.style.height=(SQ.y+6)+'px';SV.setAttribute('height',SQ.y+6)}
function pronto(fn){Promise.all(['400 16px Inter','600 16px Inter','700 20px "Space Grotesk"','600 16px "Space Grotesk"'].map(f=>document.fonts.load(f))).then(()=>{fn();window.__ok=1})}
function term(id,x,y,t){const d=document.createElement('div');d.id=id;d.className=t?'term':'dot';if(t)d.textContent=t;d.style.left=x+'px';d.style.top=y+'px';FIG.appendChild(d);return d}
function dotFim(id,x,y){const d=term(id,x,y);d.classList.add('fim');return d}

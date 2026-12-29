// Panel que sube desde abajo (a la izquierda en pantallas anchas) y navegación por pasos
const P={pos:'medio',pila:[],
 alto(q=this.pos){const h=$('#ap').clientHeight-$('#dk').offsetHeight;return q==='bajo'?(this.bajo||138):q==='todo'?h-74:Math.round(h*.52)},
 a(q,ya){this.pos=q;const p=$('#pa');$('#ap').dataset.pos=q;if(innerWidth>=900){p.style.height='';return}p.classList.toggle('ya',!!ya);p.style.height=this.alto()+'px';document.documentElement.style.setProperty('--pa',Math.min(this.alto(),this.alto('medio'))+'px')},
 cima(){return this.pila.at(-1)||{v:U.tab}},
 ve(o,q='medio'){this.guardaY();const c=this.cima();if(c.v===o.v&&['sitio','cat','buscar'].includes(o.v)&&this.pila.length)this.pila[this.pila.length-1]=o;else{this.pila.push(o);if(!EN)try{history.pushState({n:this.pila.length},'')}catch{}}pinta();this.a(q)},
 guardaY(){const c=this.cima();c.y=$('#vi').scrollTop},
 atras(){if(!this.pila.length)return;if(!EN&&history.state?.n){history.back();return}this.saca()},
 saca(){const s=this.pila.pop();if(!s)return;if(s.v==='ruta'||s.v==='dmap')Mapa.limpia();const c=this.cima();if(!['sitio','ruta'].includes(c.v))Mapa.marca(null);if(['cat','buscar'].includes(s.v)&&c.v!=='cat'){F.cat=null;F.q='';F.sub=null;filtra()}pinta();$('#vi').scrollTop=c.y||0;this.a(c.v==='buscar'?'todo':'medio');if(c.v==='sitio'){const p=pto(c.p);Mapa.marca(p)}},
 vacia(){this.pila=[];Mapa.limpia();Mapa.marca(null);F.cat=null;F.q='';F.sub=null;filtra()},
 toques(){const pa=$('#pa'),vi=$('#vi');let y0,x0,h0,on=0,ult=[],eje=0;
  const fin=()=>{if(!on)return;on=0;pa.classList.remove('ya');const h=pa.offsetHeight,v=ult.length>1?(ult[0][1]-ult.at(-1)[1])/Math.max(1,ult.at(-1)[0]-ult[0][0]):0,q=['bajo','medio','todo'],d=q.map(k=>Math.abs(this.alto(k)-h));let i=d.indexOf(Math.min(...d));if(Math.abs(v)>.45){const w=q.filter(k=>v>0?this.alto(k)>h-8:this.alto(k)<h+8);i=q.indexOf(v>0?w[0]:w.at(-1));if(i<0)i=v>0?2:0}this.a(q[i])};
  const mueve=y=>{const h=Math.max(90,Math.min(this.alto('todo'),h0+y0-y));pa.style.height=h+'px';ult.push([performance.now(),y]);if(ult.length>5)ult.shift()};
  const asa=$('#asa');asa.addEventListener('pointerdown',e=>{if(innerWidth>=900)return;on=1;y0=e.clientY;h0=pa.offsetHeight;ult=[[performance.now(),y0]];pa.classList.add('ya');asa.setPointerCapture(e.pointerId)});asa.addEventListener('pointermove',e=>{if(on)mueve(e.clientY)});asa.addEventListener('pointerup',e=>{const q=Math.abs(e.clientY-y0)<5;fin();if(q)this.a(this.pos==='todo'?'medio':this.pos==='medio'?'todo':'medio')});asa.addEventListener('pointercancel',fin);
  vi.addEventListener('touchstart',e=>{eje=0;on=0;x0=e.touches[0].clientX;y0=e.touches[0].clientY;if(e.target.closest('input[type=range],.pano'))eje=2},{passive:true});
  vi.addEventListener('touchmove',e=>{if(innerWidth>=900||eje===2)return;const X=e.touches[0].clientX,Y=e.touches[0].clientY;if(!eje){if(Math.hypot(X-x0,Y-y0)<7)return;if(Math.abs(X-x0)>Math.abs(Y-y0)){eje=2;return}const sube=Y<y0;if(sube?this.pos!=='todo':vi.scrollTop<=0){eje=1;on=1;y0=Y;h0=pa.offsetHeight;ult=[[performance.now(),Y]];pa.classList.add('ya')}else{eje=2;return}}if(e.cancelable)e.preventDefault();mueve(Y)},{passive:false});
  vi.addEventListener('touchend',fin);vi.addEventListener('touchcancel',fin);
  if(!EN)addEventListener('popstate',()=>this.saca())}};

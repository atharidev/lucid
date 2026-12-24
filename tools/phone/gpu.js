// counts what the page hands to the graphics card, live and at its highest, by kind
(()=>{const G={tex:0,rb:0,buf:0,peak:0,at:'',tops:new Map(),L:[]};window.__gpu=G;const T=new WeakMap();const now=()=>{const s=G.tex+G.rb+G.buf;if(s>G.peak){G.peak=s;G.pt=performance.now()|0;G.pk=[G.tex,G.rb,G.buf].map(v=>v/1048576|0).join('/')}};
const BPP={[0x8058]:4,[0x8C43]:4,[0x881A]:8,[0x8814]:16,[0x822D]:2,[0x822E]:4,[0x8229]:1,[0x822B]:2,[0x81A5]:2,[0x81A6]:4,[0x8CAC]:4,[0x88F0]:4,[0x8CAD]:8,[0x8C3A]:4,[0x8051]:4,[0x822F]:4,[0x8230]:8,[0x8D62]:2,[0x8059]:4,[0x1908]:4,[0x1907]:4,[0x8056]:2,[0x8057]:2,[0x9274]:.5,[0x9278]:1};const P=WebGL2RenderingContext.prototype;const w=(n,f)=>{const o=P[n];P[n]=function(...a){const r=o.apply(this,a);try{f.call(this,a,r)}catch(e){}return r}};
const cur={};let unit=0;w('activeTexture',([u])=>{unit=u});const key=t=>unit+':'+(t>=0x8515&&t<=0x851A?0x8513:t);w('bindTexture',([t,x])=>{cur[key(t)]=x});
const set=(o,k,b,kind,info)=>{let m=T.get(o);if(!m)T.set(o,m={kind,p:{},n:0,ref:new WeakRef(o)}),G.L.push(m);const d=b-(m.p[k]||0);m.p[k]=b;m.n+=d;m.info=info;G[kind]+=d;now()};
const lv=(w,h,l)=>{let s=0;for(let i=0;i<l;i++)s+=Math.max(1,w>>i)*Math.max(1,h>>i);return s};
w('texStorage2D',([t,l,f,W,H])=>set(cur[key(t)],'s',lv(W,H,l)*(BPP[f]||4)*(t===0x8513?6:1),'tex',W+'x'+H+' f'+f.toString(16)+' l'+l+(t===0x8513?' cube':'')));
w('texStorage3D',([t,l,f,W,H,D])=>set(cur[key(t)],'s',lv(W,H,l)*D*(BPP[f]||4),'tex',W+'x'+H+'x'+D));
w('texImage2D',a=>{const [t,l,f]=a;let W,H;if(a.length>=8){W=a[3];H=a[4]}else{const s=a[5];W=s.width;H=s.height}set(cur[key(t)],t+'/'+l,W*H*(BPP[f]||4),'tex',W+'x'+H+' f'+f.toString(16)+' i')});
w('texImage3D',a=>{set(cur[key(a[0])],a[1],a[3]*a[4]*a[5]*(BPP[a[2]]||4),'tex',a[3]+'x'+a[4]+'x'+a[5])});
w('generateMipmap',([t])=>{const m=T.get(cur[key(t)]);if(m&&!m.p.s){const b=Object.entries(m.p).filter(([k])=>k!=='mip').reduce((s,e)=>s+e[1],0);set(cur[key(t)],'mip',b/3,'tex',m.info+' mip')}});
w('deleteTexture',([x])=>{const m=x&&T.get(x);if(m){G.tex-=m.n;m.n=0;T.delete(x)}});
let rb;w('bindRenderbuffer',([,r])=>{rb=r});w('renderbufferStorage',([,f,W,H])=>set(rb,'s',W*H*(BPP[f]||4),'rb',W+'x'+H));w('renderbufferStorageMultisample',([,s,f,W,H])=>set(rb,'s',W*H*(BPP[f]||4)*Math.max(1,s),'rb',W+'x'+H+' x'+s));w('deleteRenderbuffer',([x])=>{const m=x&&T.get(x);if(m){G.rb-=m.n;m.n=0;T.delete(x)}});
const cb={};w('bindBuffer',([t,b])=>{cb[t]=b});w('bindVertexArray',()=>{});w('bufferData',function([t,d]){const b=this.getParameter(t===0x8892?0x8894:t===0x8893?0x8895:t===0x8A11?0x8A28:0x8894)||cb[t];set(b,'s',typeof d==='number'?d:d.byteLength,'buf','')});w('deleteBuffer',([x])=>{const m=x&&T.get(x);if(m){G.buf-=m.n;m.n=0;T.delete(x)}});
G.top=(n=25)=>{const q={};for(const m of G.L)if(m.n>2e5&&m.kind!=='buf'){const k=m.kind+' '+m.info;(q[k]=q[k]||[0,0])[0]++;q[k][1]+=m.n}return Object.entries(q).sort((a,b)=>b[1][1]-a[1][1]).slice(0,n).map(([k,v])=>k+' ×'+v[0]+' '+(v[1]/1048576).toFixed(1)).join('\n')};
G.say=()=>[G.tex,G.rb,G.buf,G.peak].map(v=>+(v/1048576).toFixed(0));G.reset=()=>{G.peak=0;now()};
const c0=HTMLCanvasElement.prototype.getContext;})();

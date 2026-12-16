// CONVERSOR DE FOTO A LÁMINA (dentro de la tablet, sin servidor) — página Galería, Julio 15-12.
// Hace lo mismo que herramientas/zonas/gen8.py, en sencillo: superpíxeles (SLIC) + k-means de colores +
// suavizado + unir zonas demasiado pequeñas (radio mínimo) + líneas + un número por zona.
// Resultado: {lineas (Uint8Array gris, 40 = línea, 255 = blanco), zonas [[x,y,num,radio]], colores {n:[#hex,'Tono n']}, nzonas}
// Niveles (mismo criterio que nuestras láminas, a escala de 1296 px de ancho): medio D 62 / radio 20 / 45 colores; difícil D 42 / radio 13 / 65 colores (algo más fino que gen8 porque las fotos del usuario se ven a 1152 px).
const NIVELES_GALERIA={medio:{D:62,RMIN:20,K:45},dificil:{D:42,RMIN:13,K:65}};

async function convertirFoto(rgba,W,H,nivel,avance){
  const P=NIVELES_GALERIA[nivel]||NIVELES_GALERIA.medio,esc=Math.max(W,H)/1728; // escala respecto a la lámina de 1296x1728
  const D=P.D*esc,RMINf=P.RMIN*esc*0.6;     // radio mínimo final (como unir_pequenas: 13/22 del de gen8)
  const pausa=()=>new Promise(r=>setTimeout(r,0));
  const paso=(t)=>{if(avance)avance(t)};
  // --- 1) media escala y color Lab ---
  const w=W>>1,h=H>>1,n=w*h;
  const Lc=new Float32Array(n),Ac=new Float32Array(n),Bc=new Float32Array(n);
  const lin=v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4)};
  const LUT=new Float32Array(256);for(let i=0;i<256;i++)LUT[i]=lin(i);
  const f=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,g=0,b=0;
    for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const p=((2*y+dy)*W+2*x+dx)*4;r+=LUT[rgba[p]];g+=LUT[rgba[p+1]];b+=LUT[rgba[p+2]]}
    r/=4;g/=4;b/=4;
    const X=f((r*.4124+g*.3576+b*.1805)/.95047),Y=f(r*.2126+g*.7152+b*.0722),Z=f((r*.0193+g*.1192+b*.9505)/1.08883);
    const i=y*w+x;Lc[i]=116*Y-16;Ac[i]=500*(X-Y);Bc[i]=200*(Y-Z)}
  // suavizado ligero (dos pasadas de caja 3x3)
  for(const ch of [Lc,Ac,Bc])for(let k=0;k<2;k++)cajaBlur(ch,w,h,1);
  paso(0.1);await pausa();
  // --- 2) SLIC: superpíxeles de tamaño parecido ---
  const S=Math.max(4,Math.round(D/2)),m=10;
  const cx=[],cy=[],cL=[],cA=[],cB=[];
  for(let y=S>>1;y<h;y+=S)for(let x=S>>1;x<w;x+=S){const i=y*w+x;cx.push(x);cy.push(y);cL.push(Lc[i]);cA.push(Ac[i]);cB.push(Bc[i])}
  const nc=cx.length,lab=new Int32Array(n).fill(-1),dist=new Float32Array(n);const wxy=(m/S)*(m/S);
  for(let it=0;it<6;it++){
    dist.fill(1e30);
    for(let k=0;k<nc;k++){const x0=Math.max(0,Math.round(cx[k]-S)),x1=Math.min(w-1,Math.round(cx[k]+S)),y0=Math.max(0,Math.round(cy[k]-S)),y1=Math.min(h-1,Math.round(cy[k]+S));
      for(let y=y0;y<=y1;y++){const dy=y-cy[k];for(let x=x0;x<=x1;x++){const i=y*w+x,dx=x-cx[k],dl=Lc[i]-cL[k],da=Ac[i]-cA[k],db=Bc[i]-cB[k];
        const d=dl*dl+da*da+db*db+wxy*(dx*dx+dy*dy);if(d<dist[i]){dist[i]=d;lab[i]=k}}}}
    const sx=new Float64Array(nc),sy=new Float64Array(nc),sL=new Float64Array(nc),sA=new Float64Array(nc),sB=new Float64Array(nc),cn=new Float64Array(nc);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=lab[i];if(k<0)continue;sx[k]+=x;sy[k]+=y;sL[k]+=Lc[i];sA[k]+=Ac[i];sB[k]+=Bc[i];cn[k]++}
    for(let k=0;k<nc;k++)if(cn[k]){cx[k]=sx[k]/cn[k];cy[k]=sy[k]/cn[k];cL[k]=sL[k]/cn[k];cA[k]=sA[k]/cn[k];cB[k]=sB[k]/cn[k]}
    paso(0.1+0.04*it);await pausa()}
  // --- 3) k-means de los colores de los superpíxeles ---
  const cnt=new Float64Array(nc);for(let i=0;i<n;i++)if(lab[i]>=0)cnt[lab[i]]++;
  const K=Math.min(P.K,nc),kL=new Float64Array(K),kA=new Float64Array(K),kB=new Float64Array(K);
  let semilla=7;const rnd=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
  {let k0=0,mx=-1;for(let k=0;k<nc;k++)if(cnt[k]>mx){mx=cnt[k];k0=k}kL[0]=cL[k0];kA[0]=cA[k0];kB[0]=cB[k0];
   const dmin=new Float64Array(nc).fill(1e30);
   for(let j=1;j<K;j++){let tot=0;for(let k=0;k<nc;k++){const d=(cL[k]-kL[j-1])**2+(cA[k]-kA[j-1])**2+(cB[k]-kB[j-1])**2;if(d<dmin[k])dmin[k]=d;tot+=dmin[k]*cnt[k]}
     let r=rnd()*tot,s=0,el=0;for(let k=0;k<nc;k++){s+=dmin[k]*cnt[k];if(s>=r){el=k;break}}kL[j]=cL[el];kA[j]=cA[el];kB[j]=cB[el]}}
  const asig=new Int32Array(nc);
  for(let it=0;it<20;it++){
    for(let k=0;k<nc;k++){let b=0,bd=1e30;for(let j=0;j<K;j++){const d=(cL[k]-kL[j])**2+(cA[k]-kA[j])**2+(cB[k]-kB[j])**2;if(d<bd){bd=d;b=j}}asig[k]=b}
    const sL=new Float64Array(K),sA=new Float64Array(K),sB=new Float64Array(K),sn=new Float64Array(K);
    for(let k=0;k<nc;k++){const j=asig[k];sL[j]+=cL[k]*cnt[k];sA[j]+=cA[k]*cnt[k];sB[j]+=cB[k]*cnt[k];sn[j]+=cnt[k]}
    for(let j=0;j<K;j++)if(sn[j]){kL[j]=sL[j]/sn[j];kA[j]=sA[j]/sn[j];kB[j]=sB[j]/sn[j]}}
  let C=new Int32Array(n);for(let i=0;i<n;i++)C[i]=lab[i]>=0?asig[lab[i]]:0;
  paso(0.4);await pausa();
  // --- 4) suavizar bordes: filtro de mayoría por color ---
  C=mayoria(C,w,h,K,3);
  paso(0.5);await pausa();
  // --- 5) zonas = trozos conectados; unir las que no llegan al radio mínimo ---
  const RMINh=P.RMIN*esc/2;
  let R,nR,regC;
  for(let pasada=0;pasada<10;pasada++){
    ({R,nR}=componentes(C,w,h));regC=new Int32Array(nR);for(let i=0;i<n;i++)regC[R[i]]=C[i];
    const dt=distBorde(R,w,h),rmax=new Float32Array(nR);for(let i=0;i<n;i++)if(dt[i]>rmax[R[i]])rmax[R[i]]=dt[i];
    const peq=new Uint8Array(nR);let hay=0;for(let r=0;r<nR;r++)if(rmax[r]<RMINh){peq[r]=1;hay++}
    if(!hay)break;
    // vecino con más borde compartido (y color parecido)
    const vec=new Map();
    const suma=(a,b)=>{if(!peq[a])return;const key=a*nR+b;vec.set(key,(vec.get(key)||0)+1)};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=R[i];if(x+1<w){const b=R[i+1];if(b!==a){suma(a,b);suma(b,a)}}if(y+1<h){const b=R[i+w];if(b!==a){suma(a,b);suma(b,a)}}}
    const dest=new Int32Array(nR).fill(-1),mejor=new Float64Array(nR);
    for(const[key,v]of vec){const a=Math.floor(key/nR),b=key-a*nR,ca=regC[a],cb=regC[b];
      const dE=Math.sqrt((kL[ca]-kL[cb])**2+(kA[ca]-kA[cb])**2+(kB[ca]-kB[cb])**2),s=v/(1+dE/12)*(peq[b]?0.5:1);
      if(s>mejor[a]){mejor[a]=s;dest[a]=b}}
    // las pequeñas toman el color del vecino elegido (si el vecino también es pequeño, en la siguiente pasada se resuelve)
    const nuevo=new Int32Array(nR);for(let r=0;r<nR;r++)nuevo[r]=(peq[r]&&dest[r]>=0)?regC[dest[r]]:regC[r];
    // evitar intercambios a la vez: si a->b y b->a, solo cambia el menor
    for(let r=0;r<nR;r++)if(peq[r]&&dest[r]>=0&&peq[dest[r]]&&dest[dest[r]]===r&&r>dest[r])nuevo[r]=regC[r];
    for(let i=0;i<n;i++)C[i]=nuevo[R[i]];
    if(pasada===4)C=mayoria(C,w,h,K,2);
    paso(0.5+0.04*pasada);await pausa()}
  ({R,nR}=componentes(C,w,h));regC=new Int32Array(nR);for(let i=0;i<n;i++)regC[R[i]]=C[i];
  // --- 6) tamaño final: líneas en el borde de las zonas ---
  const N=W*H,Rf=new Int32Array(N);
  for(let y=0;y<H;y++){const yy=Math.min(h-1,y>>1);for(let x=0;x<W;x++)Rf[y*W+x]=R[yy*w+Math.min(w-1,x>>1)]}
  const linea=new Uint8Array(N);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=Rf[i];
    if((x+1<W&&Rf[i+1]!==a)||(y+1<H&&Rf[i+W]!==a)){linea[i]=1;if(x+1<W)linea[i+1]=1;if(y+1<H)linea[i+W]=1;if(x+1<W&&y+1<H)linea[i+W+1]=1}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<3||y<3||x>=W-3||y>=H-3)linea[y*W+x]=1;
  paso(0.85);await pausa();
  // --- 7) un número por zona (en el punto más alejado de las líneas) ---
  const comp=componentesLibres(linea,W,H),nZ=comp.n,Z=comp.Z;
  const dtf=distLinea(linea,W,H),zr=new Float32Array(nZ),zp=new Int32Array(nZ).fill(-1),area=new Int32Array(nZ);
  for(let i=0;i<N;i++){const z=Z[i];if(z<0)continue;area[z]++;if(dtf[i]>zr[z]){zr[z]=dtf[i];zp[z]=i}}
  // colores de la paleta: media de la FOTO dentro de cada color (como gen8), numerados de claro a oscuro
  const sR=new Float64Array(K),sG=new Float64Array(K),sBl=new Float64Array(K),sN=new Float64Array(K);
  for(let i=0;i<N;i++){if(linea[i])continue;const c=regC[Rf[i]],p=i*4;sR[c]+=rgba[p];sG[c]+=rgba[p+1];sBl[c]+=rgba[p+2];sN[c]++}
  const usados=[];for(let c=0;c<K;c++)if(sN[c])usados.push(c);
  usados.sort((a,b)=>kL[b]-kL[a]);
  const num=new Int32Array(K).fill(0),colores={};
  usados.forEach((c,j)=>{num[c]=j+1;const hx=v=>Math.round(v/sN[c]).toString(16).padStart(2,'0');colores[j+1]=['#'+hx(sR[c])+hx(sG[c])+hx(sBl[c]),'Tono '+(j+1)]});
  const zonas=[],mota=new Uint8Array(nZ);
  for(let z=0;z<nZ;z++){const p=zp[z];if(p<0)continue;
    if(area[z]<40||zr[z]<1.5){mota[z]=1;continue}  // motas: pasan a ser línea
    zonas.push([p%W,Math.floor(p/W),num[regC[Rf[p]]],Math.round(zr[z]*10)/10])}
  for(let i=0;i<N;i++)if(Z[i]>=0&&mota[Z[i]])linea[i]=1;
  const lineas=new Uint8Array(N);for(let i=0;i<N;i++)lineas[i]=linea[i]?40:255;
  paso(1);
  return {lineas,zonas,colores,nzonas:zonas.length,radioMin:RMINf};
}
function cajaBlur(a,w,h,r){const t=new Float32Array(a.length);
  for(let y=0;y<h;y++){let s=0,c=0;for(let x=-r;x<w+r;x++){if(x+r<w){s+=a[y*w+x+r];c++}if(x-r-1>=0){s-=a[y*w+x-r-1];c--}if(x>=0&&x<w)t[y*w+x]=s/c}}
  for(let x=0;x<w;x++){let s=0,c=0;for(let y=-r;y<h+r;y++){if(y+r<h){s+=t[(y+r)*w+x];c++}if(y-r-1>=0){s-=t[(y-r-1)*w+x];c--}if(y>=0&&y<h)a[y*w+x]=s/c}}}
function mayoria(C,w,h,K,r){const n=w*h,best=new Float32Array(n),arg=new Int32Array(C),m=new Float32Array(n);
  const pres=new Uint8Array(K);for(let i=0;i<n;i++)pres[C[i]]=1;
  for(let c=0;c<K;c++){if(!pres[c])continue;for(let i=0;i<n;i++)m[i]=C[i]===c?1:0;cajaBlur(m,w,h,r);cajaBlur(m,w,h,r);
    for(let i=0;i<n;i++)if(m[i]>best[i]){best[i]=m[i];arg[i]=c}}
  return arg}
function componentes(C,w,h){const n=w*h,R=new Int32Array(n).fill(-1),pila=new Int32Array(n);let nR=0;
  for(let s=0;s<n;s++){if(R[s]>=0)continue;const c=C[s];let sp=0;pila[sp++]=s;R[s]=nR;
    while(sp){const i=pila[--sp],x=i%w;
      if(x>0&&R[i-1]<0&&C[i-1]===c){R[i-1]=nR;pila[sp++]=i-1}
      if(x<w-1&&R[i+1]<0&&C[i+1]===c){R[i+1]=nR;pila[sp++]=i+1}
      if(i>=w&&R[i-w]<0&&C[i-w]===c){R[i-w]=nR;pila[sp++]=i-w}
      if(i<n-w&&R[i+w]<0&&C[i+w]===c){R[i+w]=nR;pila[sp++]=i+w}}
    nR++}
  return {R,nR}}
function componentesLibres(linea,W,H){const N=W*H,Z=new Int32Array(N).fill(-1),pila=new Int32Array(N);let nZ=0;
  for(let s=0;s<N;s++){if(linea[s]||Z[s]>=0)continue;let sp=0;pila[sp++]=s;Z[s]=nZ;
    while(sp){const i=pila[--sp],x=i%W;
      if(x>0&&!linea[i-1]&&Z[i-1]<0){Z[i-1]=nZ;pila[sp++]=i-1}
      if(x<W-1&&!linea[i+1]&&Z[i+1]<0){Z[i+1]=nZ;pila[sp++]=i+1}
      if(i>=W&&!linea[i-W]&&Z[i-W]<0){Z[i-W]=nZ;pila[sp++]=i-W}
      if(i<N-W&&!linea[i+W]&&Z[i+W]<0){Z[i+W]=nZ;pila[sp++]=i+W}}
    nZ++}
  return {Z,n:nZ}}
// distancia (aprox. chaflán) al borde de la zona / a la línea más cercana
function chaflan(d,w,h){const a=1,b=1.4142;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=d[i];if(!v)continue;
    if(x>0)v=Math.min(v,d[i-1]+a);if(y>0){v=Math.min(v,d[i-w]+a);if(x>0)v=Math.min(v,d[i-w-1]+b);if(x<w-1)v=Math.min(v,d[i-w+1]+b)}d[i]=v}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;let v=d[i];if(!v)continue;
    if(x<w-1)v=Math.min(v,d[i+1]+a);if(y<h-1){v=Math.min(v,d[i+w]+a);if(x<w-1)v=Math.min(v,d[i+w+1]+b);if(x>0)v=Math.min(v,d[i+w-1]+b)}d[i]=v}
  return d}
function distBorde(R,w,h){const d=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,a=R[i];
    d[i]=(x===0||y===0||x===w-1||y===h-1||R[i-1]!==a||R[i+1]!==a||R[i-w]!==a||R[i+w]!==a)?0:1e9}
  return chaflan(d,w,h)}
function distLinea(linea,W,H){const d=new Float32Array(W*H);for(let i=0;i<d.length;i++)d[i]=linea[i]?0:1e9;return chaflan(d,W,H)}

// ALMACÉN DE LA GALERÍA (IndexedDB 'colorear', almacén 'galeria'): {id,titulo,fecha,foto,mini,niveles:{medio:{img,zonas,colores,nzonas},dificil:{...}}}
const GALERIA_DB={
  abre(){return new Promise((ok,ko)=>{const r=indexedDB.open('colorear',2);r.onupgradeneeded=()=>{for(const s of ['galeria','estudio'])if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})},
  async todas(){const db=await this.abre();return new Promise((ok,ko)=>{const q=db.transaction('galeria').objectStore('galeria').getAll();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ko(q.error)})},
  async pon(o){const db=await this.abre();return new Promise((ok,ko)=>{const t=db.transaction('galeria','readwrite');t.objectStore('galeria').put(o);t.oncomplete=()=>ok();t.onerror=()=>ko(t.error)})},
  async borra(id){const db=await this.abre();return new Promise((ok,ko)=>{const t=db.transaction('galeria','readwrite');t.objectStore('galeria').delete(id);t.oncomplete=()=>ok();t.onerror=()=>ko(t.error)})}
};
// Mi estudio (Julio 15-12): la imagen a tamaño completo de cada obra guardada va aquí (store 'estudio' {id,img}); en localStorage solo la miniatura
const ESTUDIO_DB={
  async pon(id,img){const db=await GALERIA_DB.abre();return new Promise((ok,ko)=>{const t=db.transaction('estudio','readwrite');t.objectStore('estudio').put({id,img});t.oncomplete=()=>ok();t.onerror=()=>ko(t.error)})},
  async lee(id){const db=await GALERIA_DB.abre();return new Promise((ok,ko)=>{const q=db.transaction('estudio').objectStore('estudio').get(id);q.onsuccess=()=>ok(q.result?q.result.img:null);q.onerror=()=>ko(q.error)})},
  async borra(id){const db=await GALERIA_DB.abre();return new Promise((ok,ko)=>{const t=db.transaction('estudio','readwrite');t.objectStore('estudio').delete(id);t.oncomplete=()=>ok();t.onerror=()=>ko(t.error)})}
};
// Entradas para lamina.html (mismo formato que catalogo.json)
function galeriaComoLaminas(obras){const out=[];
  for(const o of obras.sort((a,b)=>(a.fecha<b.fecha?-1:1)))for(const nv of ['medio','dificil']){const L=o.niveles&&o.niveles[nv];if(!L)continue;
    out.push({id:o.id+'-'+nv,titulo:o.titulo,coleccion:'galeria',nivel:nv,img:L.img,zonas:'galeria',zonasLista:L.zonas,  // las zonas van en memoria, sin fetch
      
      foto:o.foto,mini:o.mini,numeros:true,nzonas:L.nzonas,colores:L.colores})}
  return out}

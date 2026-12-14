/* Swap the lettering along the same moving front as the metal treatment.
   The HTML name stays selectable and sets the line metrics at every level. */
window.engraveName=function(word){
 const ns='http://www.w3.org/2000/svg';
 let current='',printed=-1,layer=[],native;
 const cache=new Map();
 function warm(){
   if(document.documentElement.lang.startsWith('zh'))return;
   for(const pair of window.nameReliefs){
     const src=pair[document.documentElement.dataset.theme==='light'?1:0];
     if(!cache.has(src)){const img=new Image();img.src=src;cache.set(src,img)}
   }
 }
 for(const name of ['play-orbit','mirror-start'])document.getElementById(name).addEventListener('click',warm);
 word.addEventListener('pointerenter',()=>{
   if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('frozen'))return;
   if(printed>0&&native?.isConnected)layer[printed].querySelector('animateTransform')?.beginElement?.();
 });
 function plate(n){
   const svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 1000 360');svg.setAttribute('aria-hidden','true');
   svg.setAttribute('preserveAspectRatio','none');svg.classList.add('plate','plate-'+n);
   const id='alloy'+n, shape=window.nameOutlines[n-1],texture=window.nameReliefs[n-1];
   const ref=name=>'url(#'+id+'-'+name+')';
   const layers=['night','day'].map((key,i)=>'<image href="'+texture[i]+'" class="cut-'+key+'" preserveAspectRatio="none" width="1000" height="330"/>').join('');
   // The SVG face is available immediately even on a slow connection. Its
   // silhouette also clips the moving reflection on top of the cast relief.
   svg.innerHTML='<defs>'+
    '<path id="'+id+'-body" d="'+shape+'"/>'+
    '<clipPath id="'+id+'-bound"><use href="#'+id+'-body"/></clipPath>'+
    '<linearGradient id="'+id+'-face" x1=".2" x2=".24" y1="0" y2="1"><stop stop-color="var(--gleam)"/><stop offset=".4" stop-color="var(--metal)"/><stop offset="1" stop-color="var(--shade)"/></linearGradient>'+
    '<linearGradient id="'+id+'-band" gradientUnits="userSpaceOnUse" x1="-300" x2="-153" gradientTransform="skewX(-17)"><animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="1490 0" begin="indefinite" dur="1.32s" additive="sum"/><stop stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#fffbe8" stop-opacity=".46"/><stop offset=".5" stop-color="white" stop-opacity=".76"/><stop offset=".53" stop-color="white" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
    '</defs>'+
    '<use href="#'+id+'-body" fill="'+ref('face')+'"/>'+layers+
    // Tint the original three contours on the same relief as the stems.
    // The inset preserves a fine metal edge even with a saturated score.
    window.namePips[n-1].map((path,i)=>'<path d="'+path+'" data-pip="'+i+'"/>').join('')+
    '<g clip-path="'+ref('bound')+'"><rect class="shine-cut" width="1000" height="330" fill="'+ref('band')+'"/></g>';
   word.append(svg);return svg;
 }
 function prepare(){
   const lang=document.documentElement.lang;
   if(native?.isConnected&&lang===current)return;
   current=lang;printed=-1;
   native=document.createElement('span');native.className='native-name';
   native.append(...word.childNodes);word.append(native);
   native.querySelectorAll('.dot').forEach((dot,i)=>dot.dataset.slot=i);
   layer=[native];
 }
 function show(n,front){
   if(!window.nameOutlines||document.documentElement.lang.startsWith('zh'))return;
   if(!n&&!native?.isConnected)return;
   prepare();
   if(!layer[n])layer[n]=plate(n);
   if(front&&n>0&&!layer[n-1])layer[n-1]=plate(n-1);
   if(!front&&printed===n)return;
   for(let i=0;i<layer.length;i++){
     const el=layer[i];if(!el)continue;
     const showing=i===n||(front&&i===n-1);
     el.style.opacity=showing?'1':'0';
     if(!showing||!front)el.style.clipPath='';
     if(i)el.style.display=showing?'block':'none';
   }
   if(front){
     // The metal plates include the g descender while the native span
     // keeps the browser's line box. Project one wipe onto both heights.
     for(const i of [n-1,n]){
       const r=layer[i].getBoundingClientRect();
       const cut=y=>(front.x-front.a*(y-front.y)-r.left).toFixed(1)+'px';
       const a=cut(r.top-r.height*.08),b=cut(r.bottom+r.height*.14);
       const tail=i===n?'106%':'-6%';
       layer[i].style.clipPath='polygon('+a+' -8%,'+tail+' -8%,'+tail+' 114%,'+b+' 114%)';
     }
   }
   printed=front?-1:n;
 }
 return show;
};

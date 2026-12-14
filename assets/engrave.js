/* Swap the lettering along the same moving front as the pigment wash.
   The HTML name stays selectable and sets the line metrics at every level. */
window.engraveName=function(word){
 const ns='http://www.w3.org/2000/svg';
 let current='',printed=-1,layer=[],native;
 function plate(n){
   const svg=document.createElementNS(ns,'svg');
   svg.setAttribute('aria-hidden','true');svg.classList.add('plate','plate-'+n);
   // Only the lettering scales to the available measure. The outer SVG
   // remains in CSS pixels, so each score dot stays round at every width.
   svg.innerHTML=`
     <svg viewBox="0 0 1000 360" preserveAspectRatio="none">
       <path fill="var(--pigment)" d="${window.nameOutlines[n-1]}"/>
     </svg>
     ${window.namePips[n-1].map((x,i)=>`<circle cx="${x/10}%" cy="17.22%" r=".065em" data-pip="${i}"/>`).join('')}`;
   word.append(svg);return svg;
 }
 function prepare(){
   const lang=document.documentElement.lang;
   if(native?.isConnected&&lang===current)return;
   current=lang;printed=-1;
   native=document.createElement('span');native.className='native-name';
   native.append(...[...word.childNodes].filter(el=>!el.matches?.('.note-key')));word.prepend(native);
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
     // The SVG outlines include the g descender while the native span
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

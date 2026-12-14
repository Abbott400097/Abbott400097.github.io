/* Swap the lettering along the same moving front as the metal treatment.
   The HTML name stays selectable and sets the line metrics at every level. */
window.engraveName=function(word){
 const ns='http://www.w3.org/2000/svg';
 let current='',printed=-1,layer=[],native;
 function charm(x,y,r){
   return '<path transform="translate('+x+' '+y+') scale('+r+')" d="M0 -1.5 Q.1 -.14 .95 0 Q.1 .13 0 1.5 Q-.1 .13 -.95 0 Q-.1 -.14 0 -1.5Z"/>';
 }
 function plate(n,zh){
   const svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 1000 280');svg.setAttribute('aria-hidden','true');
   svg.setAttribute('preserveAspectRatio','none');svg.classList.add('plate','plate-'+n);
   const id='alloy'+n, shape=window.nameOutlines[(zh?3:0)+n-1];
   const pattern=n===2?
     '<path d="M-14 0Q0 10 14 0T42 0 M-14 7Q0 17 14 7T42 7 M-14 14Q0 24 14 14T42 14 M-14 -7Q0 3 14 -7T42 -7" fill="none" stroke="var(--cut)" stroke-width="1.1"/>':
     '<g stroke="var(--cut)" stroke-width="1.3" fill="none"><path d="M0 0Q16 1 16 16Q16 1 32 0Q17 0 16 16Q16 31 32 32Q16 31 16 16Q16 31 0 32Q15 31 16 16Q1 16 0 0M0 32Q1 16 16 16Q31 16 32 32M32 0Q31 16 16 16Q1 16 0 32"/><path d="M16 5L21 16L16 27L11 16Z"/></g><circle cx="16" cy="16" r="1.9" fill="var(--gleam)"/>';
   const stops=['var(--gleam)','var(--metal)','var(--gleam)','var(--shade)','var(--metal)'];
   const gold='url(#'+id+'-fill)';
   const url='#'+id;
   const under=zh?'':n===2?
    '<path d="M14 241C61 137 304 253 418 209C307 260 65 150 14 241ZM564 243C674 147 913 287 984 196C935 298 672 150 564 243Z"/>'+
    charm(743,208,11)+charm(83,178,8):
    n===3?'<path d="M16 234Q68 218 172 234Q247 245 302 229Q251 250 172 239Q71 223 16 234ZM560 243C627 209 713 258 814 225C742 264 627 214 560 243Z"/>'+charm(134,232,11)+charm(711,238,10)+charm(971,61,10):'';
   const trim=zh&&n>=2?charm(335,72,10)+charm(657,223,10):under;
   svg.innerHTML='<defs><linearGradient id="'+id+'-fill" x1=".22" x2=".31" y1="0" y2="1">'+
    stops.map((s,i)=>'<stop offset="'+[0,.31,.46,.82,1][i]+'" stop-color="'+s+'"/>').join('')+'</linearGradient>'+
    '<path id="'+id+'" d="'+shape+'"/><pattern id="'+id+'-tile" width="32" height="'+(n===2?14:32)+'" patternUnits="userSpaceOnUse">'+pattern+'</pattern></defs>'+
    (n===3?'<use href="'+url+'" transform="translate(0 4)" fill="var(--cut)" stroke="var(--shade)" stroke-width="1.5"/>':'')+
    '<use href="'+url+'" fill="'+gold+'" stroke="'+gold+'" stroke-width="'+(n===1?1.2:.8)+'"/>'+
    (n<2?'':'<use href="'+url+'" fill="url(#'+id+'-tile)" opacity="'+(n===2?.37:.57)+'" stroke="var(--gleam)" stroke-width="1"/>')+
    '<g class="flourish" fill="'+gold+'">'+trim+'</g>';
   word.append(svg);return svg;
 }
 function prepare(){
   const lang=document.documentElement.lang;
   if(native?.isConnected&&lang===current)return;
   current=lang;printed=-1;
   native=document.createElement('span');native.className='native-name';
   native.append(...word.childNodes);word.append(native);
   layer=[native];
 }
 function show(n,front){
   if(!window.nameOutlines)return;
   if(!n&&!native?.isConnected)return;
   prepare();
   const zh=current.startsWith('zh');
   if(!layer[n])layer[n]=plate(n,zh);
   if(front&&n>0&&!layer[n-1])layer[n-1]=plate(n-1,zh);
   if(!front&&printed===n)return;
   for(let i=0;i<layer.length;i++){
     const el=layer[i];if(!el)continue;
     const showing=i===n||(front&&i===n-1);
     el.style.opacity=showing?'1':'0';
     if(!showing||!front)el.style.clipPath='';
     if(i)el.style.display=showing?'block':'none';
   }
   if(front){
     const r=word.getBoundingClientRect();
     const a=(front.x-front.a*(r.top-front.y)-r.left).toFixed(1)+'px';
     const b=(front.x-front.a*(r.bottom-front.y)-r.left).toFixed(1)+'px';
     layer[n-1].style.clipPath='polygon(-5% -3%,'+a+' -3%,'+b+' 103%,-5% 103%)';
     layer[n].style.clipPath='polygon('+a+' -3%,105% -3%,105% 103%,'+b+' 103%)';
   }
   printed=front?-1:n;
 }
 return show;
};

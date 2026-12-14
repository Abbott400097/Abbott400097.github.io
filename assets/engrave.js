/* Swap the lettering along the same moving front as the metal treatment.
   The HTML name stays selectable and sets the line metrics at every level. */
window.engraveName=function(word){
 const ns='http://www.w3.org/2000/svg';
 let current='',printed=-1,layer=[],native;
 function plate(n){
   const svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 1000 300');svg.setAttribute('aria-hidden','true');
   svg.setAttribute('preserveAspectRatio','none');svg.classList.add('plate','plate-'+n);
   const id='alloy'+n, shape=window.nameOutlines[n-1];
   const pattern=n===2?
     '<path d="M-14 0Q0 10 14 0T42 0 M-14 7Q0 17 14 7T42 7 M-14 14Q0 24 14 14T42 14 M-14 -7Q0 3 14 -7T42 -7" fill="none" stroke="var(--cut)" stroke-width="1.1"/>':
     '<g stroke="var(--cut)" stroke-width="1.3" fill="none"><path d="M0 0Q16 1 16 16Q16 1 32 0Q17 0 16 16Q16 31 32 32Q16 31 16 16Q16 31 0 32Q15 31 16 16Q1 16 0 0M0 32Q1 16 16 16Q31 16 32 32M32 0Q31 16 16 16Q1 16 0 32"/><path d="M16 5L21 16L16 27L11 16Z"/></g><circle cx="16" cy="16" r="1.9" fill="var(--gleam)"/>';
   // The polished face never moves. The metal edge, cut lines and ambient
   // shadow deepen behind it instead of displacing the glyph outlines.
   const gold='url(#'+id+'-face)',side='url(#'+id+'-edge)',url='#'+id;
   const depth=[0,3.5,6.5,10][n];
   const grad=(key,axis,stops)=>'<linearGradient id="'+id+'-'+key+'" '+axis+'>'+
     stops.map(([a,b])=>'<stop offset="'+a+'" stop-color="var(--'+b+')"/>').join('')+'</linearGradient>';
   const draw=(fill,attrs='')=>'<use href="'+url+'" fill="'+fill+'" '+attrs+'/>';
   const edge=Array.from({length:Math.ceil(depth)},(_,i)=>{
      const z=depth-i;
      return draw(side,'transform="translate('+(z*.39)+' '+z+')" stroke="'+side+'" stroke-width=".9"');
   }).join('');
   const lip=n===1?1.3:n===2?1.8:2.5;
   svg.innerHTML='<defs>'+
    grad('face','x1=".26" x2=".31" y1="0" y2="1"',[[0,'gleam'],[.25,'metal'],[.405,'shine'],[.452,'gleam'],[.72,'metal'],[.98,'shade']])+
    grad('edge','x1=".28" x2=".59" y1="0" y2=".39"',[[0,'cut'],[.28,'shade'],[.41,'cut'],[.55,'shade'],[.8,'cut'],[1,'shade']])+
    '<path id="'+id+'" d="'+shape+'"/><pattern id="'+id+'-tile" width="32" height="'+(n===2?14:32)+'" patternUnits="userSpaceOnUse">'+pattern+'</pattern>'+
    '<clipPath id="'+id+'-mask">'+draw('white')+'</clipPath></defs>'+
    '<g stroke-linejoin="round">'+edge+
    draw(gold,'stroke="var(--gleam)" stroke-width="1.2"')+
    '<g clip-path="url(#'+id+'-mask)">'+
    (n===1?'':draw('url(#'+id+'-tile)','opacity="'+(n===2?.33:.48)+'"'))+
    draw('none','transform="translate(-.9 -1.2)" stroke="var(--cut)" stroke-width="'+lip+'" opacity=".68"')+
    draw('none','transform="translate(.75 1.2)" stroke="var(--shine)" stroke-width="'+(lip*.73)+'" opacity=".94"')+
    '</g></g>';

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

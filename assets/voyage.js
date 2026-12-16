/* The portfolio keeps only earned unlocks and the route through the projects.
   The current hand score, camera and in-flight controls are never serialized. */
(()=>{
 'use strict';
 const key='bl2-voyage-v1',html=document.documentElement;
 // V26 and V27 stored positions. Freeze their original order here only.
 const legacy=['pi0', 'memory', 'ideal', 'models', 'signalmap', 'human-atlas', 'twin', 'video-frame-boost', 'mirror', 'flight'];
 const works=window.networkWorks,index=new Map(works.map((w,i)=>[w.id,i]));
 const position=id=>typeof id==='string'?index.get(id):id;
 const project=id=>Number.isInteger(id)&&id>=0&&id<works.length;
 const stars=n=>Number.isInteger(n)&&n>=0&&n<=3?n:0;
 const today=()=>{const d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const savedIds=Array.isArray(saved.ids)?saved.ids:
   Array.isArray(saved.visits)?saved.visits.filter(Number.isInteger).map(i=>legacy[i]):[];
 const visits=[...new Set(savedIds.map(id=>index.get(id)).filter(project))];
 let rank=stars(saved.rank),route=rank>=2&&saved.route===true;
 // Keep a completed journey available while new work awaits discovery.
 const validDate=/^\d{4}-\d\d-\d\d$/.test(saved.date);
 const printed=Number.isInteger(saved.printed)?saved.printed:legacy.length;
 let edition=validDate&&printed>0&&printed<=visits.length?printed:0;
 if(visits.length===works.length)edition=visits.length;
 let date=edition?(validDate?saved.date:today()):'';
 const tone=(name,level,pan=0)=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name,level,pan}}));
 function save(type,id){
   html.dataset.wings=rank;
   try{localStorage.setItem(key,JSON.stringify({rank,route,ids:visits.map(i=>works[i].id),visits,date,printed:edition}))}catch{}
   document.dispatchEvent(new CustomEvent('voyage-change',{detail:{type,id,rank,count:visits.length,route}}));
 }
 const voyage=window.voyage=Object.freeze({
   get rank(){return rank}, get route(){return route},
   get edition(){return visits.slice(0,edition)},
   get visits(){return visits.slice()}, get date(){return date},
   seen:id=>visits.includes(position(id)),
   visit(id){
     id=position(id);
     if(!project(id)||visits.includes(id))return false;
     visits.push(id);
     if(visits.length===works.length){edition=visits.length;date=today()}
     save('visit',id);
     const span=Math.max(1,works.length-1);
     tone('voyage-star',visits.length===works.length?10:1+Math.floor(9*(visits.length-1)/span),id/span-.5);
     return true;
   },
   award(level){
     if(stars(level)<=rank)return;
     rank=level;save('rank',rank);
   },
   completeRoute(){
     if(rank<2||route)return;
     route=true;save('route');tone('voyage-route',rank);
   }
 });
 html.dataset.wings=rank;
})();

/* The portfolio keeps only earned unlocks and the route through the ten projects.
   The current hand score, camera and in-flight controls are never serialized. */
(()=>{
 'use strict';
 const key='bl2-voyage-v1',html=document.documentElement;
 const project=id=>Number.isInteger(id)&&id>=0&&id<10;
 const stars=n=>Number.isInteger(n)&&n>=0&&n<=3?n:0;
 const today=()=>{const d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const visits=[...new Set(Array.isArray(saved.visits)?saved.visits.filter(project):[])];
 let rank=stars(saved.rank),route=rank>=2&&saved.route===true;
 let date=visits.length===10?(/^\d{4}-\d\d-\d\d$/.test(saved.date)?saved.date:today()):'';
 const tone=(name,level,pan=0)=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name,level,pan}}));
 function save(type,id){
   html.dataset.wings=rank;
   try{localStorage.setItem(key,JSON.stringify({rank,route,visits,date}))}catch{}
   document.dispatchEvent(new CustomEvent('voyage-change',{detail:{type,id,rank,count:visits.length,route}}));
 }
 const voyage=window.voyage=Object.freeze({
   get rank(){return rank}, get route(){return route},
   get visits(){return visits.slice()}, get date(){return date},
   seen:id=>visits.includes(id),
   visit(id){
     if(!project(id)||visits.includes(id))return false;
     visits.push(id);
     if(visits.length===10)date=today();
     save('visit',id);tone('voyage-star',visits.length,(id-4.5)*.11);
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

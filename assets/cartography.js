/* Human Atlas • Coastlines adapted from Natural Earth 1:110m Land
   (public domain, naturalearthdata.com). Signed quarter-degree deltas,
   split into small sectors so back-facing coastlines disappear at the limb. */
(()=>{
 'use strict';
 const {PI,sin,cos,hypot,min,max,floor}=Math,tau=2*PI,rad=PI/180;
 const land='7O_TFHhBANG.5nB7TPBTKUA.pLvTCAARrBFdCUGYQ.nLvTIDGLNB.perSUAdBAE.rfrSMBZC.3Y_RWDvBE.jR3RBJxBCIGQAGSMB.3hBvWnLAAqBIEwCC4BJsDBsBEAEzCGGOfIwBBiBIXI9BGHM4BDqBIBI4CKCA.vWvWnLAA-D6DBuBGOHmBD2BAGEXIFKwBHyBAMG.zOhQfFEJNBPLYLKLGVnBPlBH1BAcJVALDAFWHuDNaJkCMmBBA_BnLAAqEGC0BJUEgBFUC0BKJaIGBKIGwBUcE.nLvUSAQGiDIJIvBBBEGIuEWOGCEHCyBUWDAEOCCDmBCEDCAAxEnLA.A9R-BOiBFMGODYGaBIFkBCoBGOKoBJKGoBGAtFnLA.oLhRUE4BQ4BRUEoBDGJPHKDHHODOESQgBCKKYImBAKIOHCAA1FnLA.wW5QiBCMDgBCYOcLiCIIFqBDMG2CAOCCIAAAlGnLA.4hBpQAAUN2BCkBNoBDEEkCRkBAgBHPPJAhBPBJKJSDpBDPNgBLsCP2BBApBnLA.9QtNWHhBFXITOeJOM.zO3MGDBDVBDE.yRtMLAAIOB.skBlKGDQCBRPBJS.orBnKIACFdhBJFTECKiBUMQ.0rBhJSNOCDLFAPTDECKJEIQPYMF.4pBxFRIFK.ysBpECHHABE.6sBlEFAMG.4pB3DCFDA.oLpGHCFYKUDKEQEC.wMrDERFCBTT3BLDDCAqCQGSa.4hBrIFIXInBFPFDHTCZJXGAGGCAOFMgFA.4cvHNgBEDBIGFFOGWAFOMmBKMMAIGGEFCKEBQSGCUJIUQEFGaHAtE.omBvHANNPJddLJILFJCRIDKLGECBGLFKMBGLHBHHMAc.8jBtDEFIAMjBOHMRIBUbBfvEAAuECAKEEDLVmBVGEGSBKIY.woBzCEBJE.mexCNGIC.moBtCHAAE.kfxCHAEIaG.wd_BKFTB.4e_BBFVA.kb1BQBCEoBNZB5BOGG.2hBxBDFCM.gnB1BDBFIAI.gmBrBNFPEOGGDIGBEGA.0gBXCFVCCG.qmBjBDBBINIMD.yhBJCLEBAHJEFDHKOELANKQG.4hBXEBGIQEyBPMNODCDHBCFcXVCPSJCLDCFFBbKNDKKFOXM.qfMLJbABFIHSINLOZDDDEEGJADOFBCTJAEIHOIYKIYB.mgBKFRDWEE.uatBHARM5BuCSBaZODKLBFUR.wdOIFJBBLHFBTLALIJDNEBMHIAOGGMBAIOCegBULPR.0fkCBRDIDDCJJGAIFELFCIaIAG.qUyBHBDGEYMR.nPwCHACGGC.gfyCHJDGEKEABFGI.0dqCJHSYCF.wegDIDHH.sfiDCJFCCHDADKGCFG.seoDBFHK.qe0EIACLFHANSDAJHIRCCGHEGc.rQyENBCE.nTuEJGQB.jS-EOCULTAFHFGRACEQAJI.yb2ELBCKOC.7mB4EDAAKKF.9T2FMBgBTbBGGpBQECZFWK.rT-FHGCG.qe2FDFFMMOEB.nT0GBDDI.2hByIDHPBGI.0I-ILJFE.-F-IUFVC.8DyJDNTIAG.qCqKEPHBDQ.4hBuIAAAGfDIFJRBKFCBGYSUA.ojBqJFPjBNFCAGAAAIGAIOGDQMGYICGRHH.sCyKFFAKGC.gkBiLKCCJLBFHNGDJHABIOIEQ.9P0LOAFDNG.tPoMVGOA.7ekMRCVOWB.hO2MDHEEGBBDSBBFGCAPJACILFDAGEHCXBBEGCDCcaCD.lhBwNIABHGFPMAE.-jB2MINLCFLILFEFFCoBFIGSGD.1BiNZDGIDKYKIF.mD8NFFHEAEKC.nmBoOHBFGSECD.X2OHJQCHNIAQTATpBHDCSKNEICBKMAAENGBIDDFMKQ.AsNEDKBFHEDLB.5TyPHBCE.9qB-PYDVA.pVuQqBPXCTHBGLBIECO.zD0QBFKDLHdFfEIEREOAAEPAEGMCOF.9S6QJBBEEGOB.3rB0QaEOHTDDJtBOJBEBDDAgBoBN.9XoRfEMG.gtB2RJCKE.1sB4RJBAGUB.3hByO_CWJBCFdFCMIEbPGDxBZrBH6BYGMJDdCCIPALGFIMOMBSGFGGChBBXKcGWDnBSEGYCKIsBIiBFmCBwBJUE.vWwHAHBALGXBTNDtBOZaBQGEOCAA5BJCbSZBrBSPOCMFKbYCGXUDINAYZGTKHDDRQAKVOGGJIBE.zWsRAHECAlBAAFHTHLPAHMBINKCIBA3G1FADKLEALCBJALYZMfuBE0BFMOBEHBQVMPCBMLEAGVQPUHCA6CqBGGDMGOHKGCFoCDKDJDqBAIDKEHCEEQAmBHYAAGUBBHMGEIRIAKKGeNHD.vMvHdjBJDbIKJENHJLDXAAPDBRAAHMDHBHRHAHJOHBHZTILNBHJfMDcKOLCMWIDEQFEBJDAIgBBQQmBAU.pUwHKXFPHGPiBLBDCdACFFBA_BYEFZDCAPFDgBAOHDfMPeEOFOSaMEDFDEDBPGGDKMKONQCKFGGSAFBCDODAHODEJKFeBSLKTDNQBAHGGWHAAAvFVLHLBRHJrFAAKM6BBatBcd8BLIBMOQJEAKemBAQJYHCHFEFHBAETGJMBDFEBMNQRCAiE.vWmRGEQPOMAKYBKDFHGFPHTALNVFAAA3BoBNWABHIPMHMKJSWIEGAGPMKIFUiBCiBLCPMFaQYZBFkBLCHKDAHhBPzBAjBbkBUMAGDFFENYBIIAFGBrBTFABIOGVACDdNCJEABECDdFOAPBHNDEEHHJBQAJFCGBETjBXJNCFTAAAAAPAFEXBABDA.nLLAAEJkBAkBTGPHTXZDlBNhBHHVBBB.xcoSDBeBIEOJECFIYBINcHADNAGDDBbE5BFfMmBCrBCDEUCbCOK.jasSHFLG.hToSbBJECEWA.vW6RAABICC.zVqSGFcKOHBFYGeLOCcHOJND4BPRNVMJBBDYJEHBFdIUNVCtBUXDFCEGgBCAGKIBEvBUDDrBCdEFCIELAAAAKEGeE.hZuSaBHDMDBFTDZKQCHE.8jBqSdAIE.pXmSRFDMMGgBD.je8RTDXGQQHE8BAQFdH.rX4SFDTEQG.okB8SFFpBBPGOI.zYmTGDDJVACGNBAG.hbiTUFzBHLCQEvBASKmBHOALIQC.sO2RdARGAEiBYsBK4BGEDxCRXPAF.1XoTaBMFAJTADKfGCE.vWgTGDgCCMFRD_BC.hduTFJtBDeM.AsBPFPEbHLEbURePMFSKUAWFQeuBeSAAsCA.rCwHAACUSMIOeDSGAWAARPPAJFHITBCMDABKGOFOMGwBBGUZQAGYADIIDIEA9E.4HvHPRZNZCTHJCDWJO.oLmDFBFCHUCMNWJGJcHENaHECMHNNQctBBHKFGdIDGPgBbDFKJICAnClBhBLfGBBNKRCfJPPFVRGhBXNEDFTJJvDALSJuBTgBASQeAKFICKJcZgBIaBMHITDNQTANFAkGoLA.AwHAwBMEmCGADGCFZeHoBTOUSASJeFIGeDScCKDEEEdFFGJAADVELMEGDEYOQBSImBHQAMIBGlBUMIDEKEZDFHMBBDRFLIGGLCAEHBHLHAFNANGDTFJGJBGDDBJEKVHCCLFAFCRcAMbOHMFCBDAGFCHBCLwBdBDLGBFGBJLDQhBSHONCPHbBAHRHFRAAA4CeOIMaEGEFMEMQGBJGAJHCHIDMEMFcISBMGCSICMFEMHABGuBGVEbFLIBOEGgBOLINBHJbNFLOJPJFVJCNHViBNJVCFcsBUiBakBQqBKeCYFJBIFKEmCTCFVFpBGMFCLQFCEFEGESFICFGSIQDEGHOMBAxJ.wWuFXBAFlBhBPDDtBRRHIX4BFqBRBJIEEbYlBDXEHCHMNFZKJSRAAAGRMHBFGJCKEBCNSASUERQFIJZhBfLBH5BVAPyBINnBNTVTAiHoLA.yMwHBCPBAAXAAyJKAEDJBGF8BQGAHDKBgBIKFIGHEECkBDcJGERIBMaQWFHFIHBLKDTRKAUMDEEGJABGIILGQEBGIDDHSIgBDHGAKyBCFEgBKAtL.sewHEHZjBVNpBJBJDABKJCTPBFMROLCbfZBMZWHACGHAFhBOTUPBHITVMXuBBFEeLsBPJHCDeFALYHABHBAAiC.4aoTCDeCaHlBLcBEFQEaBCDiBAAGeBMDEDDDWJIIWAA_GLHJElBbQXDNTDDSGCDGLCGMJEZHKMDEhBRMJOCOFLBNNWZAFFBCF7HAAuLCA0CGcK.4hB-RmBBDIKCoCDcLgBCWDAFKB2BAOFKCFGECqBAiBHAfTDOLAFPCbFbNJErBFLLADKBBJJHCDNDBHLBBHLHJkBEKGIMCsBaGKJAZPFKTBTNGDdDAGLC7BF3BhBYHOEKJCFHHDVjBjBDB.oMqKMHHAFLEJMFaEAOHCCGDACIOAHIHFAKTOICAGOAAMfBRP.xbuTZAeC.mGuTRBNCGCFCSC.9XwTLBLIaB._YyTpBCICJE.oayTrBBOKgBD.yE-TaFTDDFHADHHARGICbIFI.sGkUQD7BDVG.oLkUBACA.6MkUdDTEAAoBE.gZ4TnBAdKmBIiBL.vWyTXAHEGGNBNIUGDCSAUF.3V-TKDZHHAAS.vWqULGMC.jR4U2BBBDtBFSAtBNtBDMAFBGDhBJODTDnCCAEOCDGaDJGNAYIPIqBC7BCFEAIkBESDgBI.nLiPZEfcAILGEGFEUMGKfDEKWBhBKIGTSfK5BAXImBEzBEAE8BIECVCuBKDEiDGsBFAAPEQE.3G8UyBF5CDwCDJD8BGcF9BHSAPLAHKFZBQFCFJAMHRAIDXDKHTAUFEFNBPICFHDgBArBNnBFbNbDLPLFANFHLCAsFEADAAIME';
 const codes='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
 function unit(lon,lat){
   const a=lon*rad,b=lat*rad;
   return [sin(a)*cos(b),sin(b),cos(a)*cos(b)];
 }
 const sectors=land.split('.').map(s=>{
   let i=0,x=0,y=0;
   function number(){
     let acc=0,p=1,c;
     do{c=codes.indexOf(s[i++]);acc+=p*(c&31);p*=32}while(c>=32);
     return acc&1?-(acc+1)/2:acc/2;
   }
   const points=[];
   while(i<s.length){x+=number();y+=number();points.push([x*.25,y*.25])}
   const ring=[];
   points.forEach(([a,b],j)=>{
     const [c,d]=points[(j+1)%points.length];
     const n=Math.ceil(max(Math.abs(c-a),Math.abs(d-b))/5);
     for(let k=0;k<n;k++)ring.push(unit(a+(c-a)*k/n,b+(d-b)*k/n));
   });
   return ring;
 });
 const grid=[];
 for(let lon=0;lon<360;lon+=20)grid.push(Array.from({length:41},(_,j)=>unit(lon,j*4.5-90)));
 for(let lat=-75;lat<=75;lat+=15)grid.push(Array.from({length:73},(_,j)=>unit(j*5,lat)));
 // Centres of learning, from the ancient Mediterranean to the Pacific.
 const points=[[-.13,51.5],[12.5,41.9],[29.9,31.2],[44.4,33.3],[77,28.6],[116.4,39.9],[139.7,35.7],[-3,16.8],[-74,40.7],[-99,19.4],[-43,-22.9],[18.4,-33.9],[-71,-33.4],[-122,37.8],[151,-33.9],[18,59.3],[104,1.3],[39,-6]].map(p=>unit(...p));
 const routes=[[8,0],[0,2],[2,7],[2,4],[4,5],[1,3],[5,6],[7,10],[8,9],[10,12],[13,9],[6,13],[11,17],[15,3],[14,16],[16,4]].map(([a,b],i)=>{
   const curve=[];
   for(let k=0;k<=28;k++){
     const t=k/28,[x,y,z]=points[a].map((v,j)=>v*(1-t)+points[b][j]*t);
     const d=(1+(.11+i%3*.055)*sin(PI*t))/hypot(x,y,z);
     curve.push([x*d,y*d,z*d]);
   }
   return curve;
 });
 const ink='#0a2365',navy='#0a1855',butter='#fff3be',papaya='#ff9560',ice='#86fff3';
 let seed=9428;
 const rng=()=>((seed=seed*16807%2147483647)/2147483647);
 const specks=Array.from({length:267},()=>[rng()*600-300,rng()*375-187.5,rng(),rng()]);
 function fill(g,color,a=1){g.fillStyle=color;g.globalAlpha=a;g.fill()}
 function stroke(g,color,w=1,a=1){g.strokeStyle=color;g.globalAlpha=a;g.lineWidth=w;g.stroke()}
 function disk(g,x,y,r,c,a=1){g.beginPath();g.arc(x,y,r,0,tau);fill(g,c,a)}
 function circle(g,x,y,r,c,w=1,a=1){g.beginPath();g.arc(x,y,r,0,tau);stroke(g,c,w,a)}
 function gradient(g,x,y,xx,yy,cols){
   const bg=g.createLinearGradient(x,y,xx,yy);
   cols.forEach((c,i)=>bg.addColorStop(i/(cols.length-1),c));return bg;
 }
 function aura(g,x,y,r,c,a){
   const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,c);p.addColorStop(1,c+'00');
   g.fillStyle=p;g.globalAlpha=a;g.fillRect(x-r,y-r,r*2,r*2);
 }
 const paths=new Map();
 function draw(g,d,c,outline,width=1){
   if(!paths.has(d))paths.set(d,new Path2D(d));
   const path=paths.get(d);
   g.globalAlpha=1;
   if(c){g.fillStyle=c;g.fill(path)}
   if(outline){g.strokeStyle=outline;g.lineWidth=width;g.stroke(path)}
 }
 function star(g,x,y,r,color,a=1){
   g.save();g.translate(x,y);g.scale(r,r);
   g.beginPath();g.moveTo(0,-1.35);g.quadraticCurveTo(.07,-.075,1,0);g.quadraticCurveTo(.07,.09,0,1.35);
   g.quadraticCurveTo(-.07,.09,-1,0);g.quadraticCurveTo(-.07,-.075,0,-1.35);fill(g,color,a);g.restore();
 }
 // A hand-cut relief cameo, with a broken outer ring and a laurel sprig.
 function medal(g){
   const face=gradient(g,9,-27,-12,31,['#fff9d7','#ffe2a0','#ff9b52']);
   disk(g,4,6,40,navy,.52);disk(g,0,0,40,ink);disk(g,0,0,38.4,papaya);
   circle(g,0,0,36,butter,3);disk(g,0,0,33,'#c74931');
   circle(g,0,0,31,butter,1.15,.93);
   for(let j=0;j<44;j++)disk(g,36*cos(j*tau/44),36*sin(j*tau/44),.93,'#e56634');
   g.save();g.beginPath();g.arc(0,0,30.5,0,tau);g.clip();
   draw(g,'M-23 30Q-10 23-9 13C-22 6-18-18-10-21Q4-32 15-17L16-10 15-7 21 0 16 1 18 4 16 6 17 8Q18 15 8 13Q6 23 19 25L21 32Z',face,navy,1.2);
   draw(g,'M-10 22Q-3 19-2 11Q-1 17 9 18L8 13Q-1 13-5 5Q-2 15-10 22M-16 28Q-1 20 17 26L-5 31Z','#ed693c');
   draw(g,'M-10 13Q-8 5-14 3Q-12-6-8-5L-3-1 -1-8Q3-6 4-12Q8-8 10-14Q19-13 16-22Q11-28 4-26Q-3-31-11-25Q-21-27-22-16Q-30-11-23-5Q-27 3-20 6Q-19 12-10 13Z',ink);
   draw(g,'M-9 4Q-13 0-10-3Q-7-6-5-2M7-7Q11-10 14-8M8-5L14-5 11-3ZM13 5L17 5M5 13L-2 10',null,navy,1.2);
   draw(g,'M-18 6Q-23-13 9-21M-19-3Q-27-8-22-14Q-18-13-19-3M-13-11Q-17-20-13-21Q-9-19-13-11M-15-9Q-7-15-4-12Q-7-8-15-9M-5-17Q-7-26-3-25Q0-22-5-17M1-19Q5-25 10-24Z',butter,butter,.7);
   g.restore();
 }
 function knight(g){
   const shell=gradient(g,-30,-30,19,37,['#fffbd6','#ffedac','#ffa867']);
   draw(g,'M-24 36Q-15 22-23 5Q-28-14-12-26L-10-43 1-35 14-42 12-28 30-10 28 0 21 5 4-3Q24 14 18 34H-25Z',navy,navy,3);
   draw(g,'M-27 32Q-22 22-28 3Q-33-19-14-28L-14-44 0-36 10-43 9-30 27-10 25-2 18 2 1-5Q25 13 15 32Z',shell,ink,1.65);
   draw(g,'M-14-27Q-34-13-26 7Q-21 22-24 29L-15 29Q-5 14-12 3Q-21-13-4-24L-14-27Z','#ea673b');
   draw(g,'M-18-23L-25-12-15-15-28-3-18-6-27 6-14 0-24 14-11 8-22 23-8 16',null,ink,2);
   draw(g,'M-8-29L4-21 11-23M4-18L11-17 8-14ZM18-4L24-7 24-3M-4-8L5-4M-3 0Q-6 10 6 16M-7 28L17 28',null,ink,2);
   draw(g,'M-12-41L-4-34-11-32ZM20-9L23-11 24-9 22-7Z',ink);
   draw(g,'M-25 30L17 30 21 36 22 39-30 39-29 35Z',butter,ink,2);
   draw(g,'M-31 38H23L27 45H-34Z','#ff9e4e',ink,1.8);
   draw(g,'M-28 41H17',null,butter,2);
 }
 function visible(p){return p.z>0||p.x*p.x+p.y*p.y>=125*125}
 function projected(g,line,project){
   let moving=false;
   for(const v of line){
     const p=project(v);
     if(!visible(p)){moving=false;continue}
     if(moving)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y);
     moving=true;
   }
 }
 // The background and the engraved tint plate are fixed. The projected
 // coastline, grid, light and route positions are solved for every view.
 let sky,plate;
 function stock(w,h,ratio){
   const el=document.createElement('canvas');el.width=w*ratio;el.height=h*ratio;
   const g=el.getContext('2d',{alpha:false});g.setTransform(ratio,0,0,ratio,el.width*.5,el.height*.5);
   return g;
 }
 function prepare(){
   const g=stock(600,376,1.5);
   g.fillStyle=gradient(g,-206,-188,162,178,['#142e9e','#164bdd','#111991','#090e4c']);
   g.fillRect(-300,-188,600,376);
   aura(g,215,-153,367,'#04ddfa',.95);aura(g,-238,120,277,'#094cfe',.8);
   aura(g,-66,-192,218,'#8c76ff',.65);aura(g,76,194,229,'#5c34ec',.55);
   for(const [x,y,k,j] of specks){
     disk(g,x,y,.32+k*k*.87,j>.32?ice:butter,.47+.28*cos(24*j));
   }
   sky=g.canvas;
   const relief=stock(256,256,2);
   relief.fillStyle=gradient(relief,-70,-118,100,89,['#fff1ae','#ffdb8a','#ff9868','#ed5646']);
   relief.fillRect(-128,-128,256,256);
   relief.beginPath();
   for(let y=-178;y<=180;y+=4.3){
     relief.moveTo(-130,y);relief.bezierCurveTo(-38,y-32,46,y+66,130,y+6);
   }
   stroke(relief,'#b93d36',.58,.32);
   plate=relief.canvas;
 }
 window.paintAtlas=function(g,u,t,px=0,py=0){
   if(!sky)prepare();
   g.save();g.lineCap='round';g.lineJoin='round';
   g.globalAlpha=1;
   g.drawImage(sky,-300,-188,600,376);
   for(const [x,y,r] of [[-163,-103,10],[-235,-46,5],[113,-142,6],[246,38,11],[158,101,8],[-231,120,7],[-95,127,5],[-128,-131,3],[162,-98,7],[233,-134,5]]){
     star(g,x+px*4,y+py*4,r*(1+.21*sin(1.2*t+x)),butter,.93);
   }
   g.translate(px*3,-7+py*3);
   const R=125,lon=(u-.45)*tau+.35+.26*sin(t*.19)+px*.14,lat=.34+py*.165+.025*sin(t*.37);
   const C=cos(lon),S=sin(lon),a=cos(lat),b=sin(lat);
   const project=([x,y,z])=>{
     const X=x*C-z*S,Z=z*C+x*S;
     return {x:R*X,y:R*(-y*a+Z*b),z:Z*a+y*b};
   };
   const roll=-.315+.045*sin(t*.41)+.055*py;
   function loop(front){
     g.save();g.rotate(roll);
     const begin=front?0:PI;
     g.beginPath();g.ellipse(0,0,252,66,0,begin,begin+PI);
     stroke(g,front?butter:ice,front?1.65:1.15,front?.98:.68);
     g.beginPath();g.ellipse(0,0,258,72,0,begin+.1,begin+PI-.11);
     stroke(g,front?butter:ice,.62,.5);
     for(let j=0;j<4;j++){
       const q=(j*PI*.5+.28*t)%tau;
       if((q<=PI)!==front)continue;
       const x=252*cos(q),y=66*sin(q);
       disk(g,x,y,j%2?3:4.7,j%2?ice:papaya);circle(g,x,y,j%2?4:7,butter,.85);
     }
     g.restore();
   }
   loop(false);
   g.save();g.rotate(.2+px*.045);
   disk(g,4,8,R+7,navy,.41);
   circle(g,0,0,R+16,'#bceaff',.85,.5);
   for(let j=0;j<156;j++){
     const alpha=j*tau/156,d=j%13?3:9;
     g.beginPath();g.moveTo((R+13)*cos(alpha),(R+13)*sin(alpha));g.lineTo((R+13+d)*cos(alpha),(R+13+d)*sin(alpha));
     stroke(g,j%13?ice:butter,j%13?.7:1.8,j%13?.51:.98);
   }
   const sea=g.createRadialGradient(-44,-69,5,0,0,R);
   sea.addColorStop(0,'#48cffa');sea.addColorStop(.42,'#0296ef');sea.addColorStop(.84,'#0059c5');sea.addColorStop(1,'#052787');
   disk(g,0,0,R,sea);g.save();g.clip();
   g.beginPath();grid.forEach(l=>projected(g,l,project));stroke(g,'#a7fffa',.82,.48);
   g.beginPath();
   for(const ring of sectors){
     let visible=false;
     const vertices=ring.map(v=>{const p=project(v);if(p.z>0)visible=true;return p});
     if(!visible)continue;
     for(let i=0;i<vertices.length;i++){
       let {x,y,z}=vertices[i];
       if(z<0){const f=(R+.42)/max(.01,hypot(x,y));x*=f;y*=f}
       if(i)g.lineTo(x,y);else g.moveTo(x,y);
     }
     g.closePath();
   }
   g.save();g.clip();
   g.globalAlpha=1;g.drawImage(plate,-128,-128,256,256);
   g.beginPath();grid.forEach(l=>projected(g,l,project));stroke(g,'#ae382f',.69,.33);
   g.restore();
   aura(g,104,93,144,'#030a57',.52);
   g.restore();
   circle(g,0,0,R,navy,2.5);circle(g,0,0,R+2,butter,1.3);
   const pin=c=>project(c);
   for(const [i,route] of routes.entries()){
     g.beginPath();projected(g,route,project);stroke(g,ink,1.5,.81);stroke(g,butter,.85,.94);
     const f=(t*.18+i*.383)%1,k=min(27,floor(f*28)),s=f*28-k;
     const p=pin(route[k]),q=pin(route[k+1]);
     if(visible(p)&&visible(q))disk(g,p.x+(q.x-p.x)*s,p.y+(q.y-p.y)*s,2.2,'#fffbd3');
   }
   for(const city of points){
     const p=pin(city);
     if(p.z<.06)continue;
     disk(g,p.x,p.y,3.2,ink);circle(g,p.x,p.y,3.15,butter,.94);
     disk(g,p.x,p.y,1.06,'#fffadc');
   }
   g.restore();
   loop(true);
   for(const [side,art] of [[-1,medal],[1,knight]]){
     const q=(side<0?PI+.16:-.04)+.22*sin(t*.41+side)+px*.13;
     g.save();g.rotate(roll);g.translate(223*cos(q),66*sin(q));g.rotate(-roll+side*.11+.075*sin(t*.73+side));art(g);g.restore();
   }
   g.restore();
 };
})();

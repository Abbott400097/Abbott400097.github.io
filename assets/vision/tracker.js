/* Run inference away from the render thread. One in-flight frame, no queue. */
'use strict';
let tracker=null;
self.onmessage=async({data})=>{
 const {image,files,stamp}=data;
 try{
   if(files){
     for(const [key,file] of Object.entries(files)){
       if(file instanceof Blob)files[key]=URL.createObjectURL(file);
     }
     importScripts(files['vision_bundle.js']);
     const {FilesetResolver,HandLandmarker}=self.handVision;
     const simd=await FilesetResolver.isSimdSupported();
     const key='vision_wasm_'+(simd?'':'nosimd_')+'internal';
     const vision={wasmLoaderPath:files[key+'.js'],wasmBinaryPath:files[key+'.wasm']};
     const response=await fetch(files['hand.task']);
     if(!response.ok)throw Error('Model unavailable');
     const modelAssetBuffer=new Uint8Array(await response.arrayBuffer());
     tracker=await HandLandmarker.createFromOptions(vision,{
       baseOptions:{modelAssetBuffer,delegate:'CPU'},
       runningMode:'VIDEO',numHands:1,minTrackingConfidence:.52,
       minHandDetectionConfidence:.53,minHandPresenceConfidence:.52
     });
     self.postMessage({ready:true});return;
   }
   const result=tracker.detectForVideo(image,stamp);
   self.postMessage({points:result.landmarks[0]||null,label:result.handedness[0]?.[0]?.categoryName});
 }catch(e){
   self.postMessage({failure:e.message||'Local inference failed'});
 }finally{image?.close()}
};

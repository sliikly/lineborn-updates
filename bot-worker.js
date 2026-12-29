// «Експерт» думає до третини секунди: в окремому потоці, щоб гра тим часом не смикалася. Запитує bot-levels.js
self.window=self;
importScripts('rules.js','bot-brain.js');
onmessage=({data:{id,match,seat,level}})=>{
 let action=null,error='';
 try{action=LBBrain.think(match,seat,level);}catch(e){error=String(e?.stack||e);}
 postMessage({id,action,error});
};

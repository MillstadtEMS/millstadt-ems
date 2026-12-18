// One short-lived worker, one compressed atlas at a time. Decode to the
// device's native block format and hand off each mip without copying.
importScripts('./basis_transcoder.js');
async function bytes(name){
  const response=await fetch('./'+name,{mode:'same-origin',redirect:'error'});
  if(!response.ok)throw Error('Surface unavailable');
  return new Uint8Array(await response.arrayBuffer());
}
self.onmessage=async({data:{size,formats,budget}})=>{
  try{
    if(![128,256,512].includes(size))throw Error('Atlas resolution');
    const decoder=await BASIS({wasmBinary:await bytes('basis_transcoder.wasm')});
    decoder.initializeBasis();
    const channels=['color','normal','orm'];
    for(const [index,role] of channels.entries()){
      const file=new decoder.KTX2File(await bytes(size+'-'+role+'.ktx2'));
      try{
        const format=formats[index],levels=file.getLevels();
        if(!file.isValid()||file.getWidth()!==size*4||file.getHeight()!==size*8||
            levels!==1+Math.log2(size*8)||!!file.isUASTC()!==(role==='normal')||
            file.getFaces()!==1||file.getLayers()>1||file.getHasAlpha()||!file.startTranscoding())
          throw Error('Invalid surface atlas');
        const mips=[];
        for(let i=0;i<levels;i++){
          const width=Math.max(1,(size*4)>>i),height=Math.max(1,(size*8)>>i);
          const n=file.getImageTranscodedSizeInBytes(i,0,0,format);
          budget-=n;
          if(n<=0||budget<0)throw Error('Surface budget exceeded');
          const data=new Uint8Array(n);
          if(!file.transcodeImage(data,i,0,0,format,0,-1,-1))throw Error('Surface transcode failed');
          mips.push({width,height,data});
        }
        self.postMessage({index,mips},mips.map(m=>m.data.buffer));
      }finally{file.close();file.delete()}
    }
  }catch{self.postMessage({failed:true})}
};

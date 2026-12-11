// Use the OS-provided PingFang font. No Apple font files are distributed.
export const PINGFANG_ALIAS='ChatStudioPingFang';
export const CHAT_FONT_STACK='"PingFang SC", -apple-system, BlinkMacSystemFont, "Noto Sans CJK SC", sans-serif';
export async function loadPingFang(FontFaceClass=globalThis.FontFace,fontSet=globalThis.document?.fonts){
 if(!FontFaceClass||!fontSet)return {available:false,family:CHAT_FONT_STACK};
 try{
 const face=new FontFaceClass(PINGFANG_ALIAS,'local("PingFangSC-Regular"), local("PingFang SC Regular"), local("PingFang SC")',{weight:'400',style:'normal'});
 const loaded=await face.load();fontSet.add(loaded);
 return {available:true,family:`"${PINGFANG_ALIAS}", ${CHAT_FONT_STACK}`};
 }catch{return {available:false,family:CHAT_FONT_STACK};}
}

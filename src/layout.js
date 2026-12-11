export const sourceGeometry = {width:941,height:2048,composerTop:1837};
export const defaults = {canvasMode:'phone',width:393,avatar:40.1,margin:11.7,gap:11.7,messageGap:16.7,fontSize:16.5,lineHeight:23.1,paddingX:11.7,paddingY:8.5,maxBubble:275,background:'#eeeeee',green:'#95ed69',title:'备考答疑',time:'9:23',scale:3,chrome:true};
export const demo = {version:1,settings:{...defaults},messages:[{side:'left',type:'text',text:'老师，阅读刷了不少，为什么还是错？'},{side:'right',type:'text',text:'先别急着加题量，把最近一套的错题发来，我们先找原因～'},{side:'left',type:'text',text:'我基本是看完解析，觉得懂了就下一题了😂'},{side:'right',type:'text',text:'标出定位句，再写下题干和原文是怎么对应的。'},{type:'time',text:'今天 09:23'},{side:'left',type:'text',text:'懂啦！今天先把这套错题整理明白💪'}]};
const clamp=(x,a,b,d)=>Number.isFinite(Number(x))?Math.max(a,Math.min(b,Number(x))):d;
export function normalize(input){
 if(!input||typeof input!=='object'||!Array.isArray(input.messages)) throw Error('不是有效的项目文件');
 if(input.messages.length>100) throw Error('最多支持100条消息');
 const s={...defaults,...input.settings};
 for(const [k,a,b] of [['fontSize',12,24],['lineHeight',18,36],['messageGap',4,40],['maxBubble',160,285],['scale',1,4]])s[k]=clamp(s[k],a,b,defaults[k]);
 for(const k of ['width','avatar','margin','gap','paddingX','paddingY'])s[k]=defaults[k];
 for(const k of ['background','green'])if(!/^#[\da-f]{6}$/i.test(s[k]))s[k]=defaults[k];
 s.canvasMode=s.canvasMode==='long'?'long':'phone';
 s.title=String(s.title).slice(0,40);s.time=String(s.time).slice(0,10);s.chrome=!!s.chrome;
 const asset=v=>typeof v==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(v)&&v.length<8e6?v:undefined;
 const avatars={left:asset(input.avatars?.left),right:asset(input.avatars?.right)};
 const annotations=Array.isArray(input.annotations)?input.annotations.slice(0,30).map(a=>({type:a.type==='wave'?'wave':'caption',after:Math.floor(clamp(a.after,0,99,0)),text:String(a.text??'').slice(0,36),x:clamp(a.x,12,350,70),offset:clamp(a.offset,-120,100,12),size:clamp(a.size,14,34,22),line:Math.floor(clamp(a.line,0,100,0)),start:Math.floor(clamp(a.start,0,100,0)),length:Math.floor(clamp(a.length,1,100,10))})):[];
 return {version:1,settings:s,avatars,annotations,messages:input.messages.map(m=>({side:m.side==='right'?'right':'left',type:['text','time','image'].includes(m.type)?m.type:'text',text:String(m.text??'').slice(0,3000),image:asset(m.image),highlight:!!m.highlight,spaceAfter:clamp(m.spaceAfter,0,120,0),imageWidth:clamp(m.imageWidth,72,220,220)}))};
}
export function wrapText(text,maxWidth,measure){
 const lines=[];for(const paragraph of String(text).split('\n')){let line='';for(const ch of Array.from(paragraph)){if(line&&measure(line+ch)>maxWidth){
 const previous=Array.from(line);let carry='';
 if(/[，。！？；：、）》」』】”’…～％%!?;:,.)]/u.test(ch)&&previous.length>1)carry=previous.pop();
 if(/[（《「『【“‘(]$/u.test(previous.join(''))&&previous.length>1)carry=previous.pop()+carry;
 lines.push(previous.join(''));line=carry+ch;
 }else line+=ch;}lines.push(line);}return lines;
}
export function layout(project,measure,imageSizes={}){
 const s=project.settings;let y=s.chrome?110:16;const rows=[];
 for(const [index,m] of project.messages.entries()){
 if(m.type==='time'){rows.push({...m,index,y:y+8,height:35});y+=51;continue;}
 let lines=[],w,h;
 if(m.type==='image'){const z=imageSizes[index]||{width:220,height:180};const factor=Math.min(1,(m.imageWidth||220)/z.width,500/z.height);w=z.width*factor;h=z.height*factor;}
 else {lines=wrapText(m.text,s.maxBubble-2*s.paddingX,measure);w=Math.max(s.fontSize,...lines.map(measure))+2*s.paddingX;h=Math.max(s.avatar,lines.length*s.lineHeight+2*s.paddingY);}
 const x=m.side==='left'?s.margin+s.avatar+s.gap:s.width-s.margin-s.avatar-s.gap-w;
 rows.push({...m,index,x,y,width:w,height:h,lines,avatarX:m.side==='left'?s.margin:s.width-s.margin-s.avatar});y+=Math.max(h,s.avatar)+s.messageGap+(m.spaceAfter||0);
 }
 const contentBottom=rows.reduce((bottom,row)=>Math.max(bottom,row.y+row.height),s.chrome?110:16);
 const phoneHeight=s.width*sourceGeometry.height/sourceGeometry.width;
 const height=s.canvasMode==='phone'?phoneHeight:Math.ceil(y+(s.chrome?88:32));
 const composerTop=s.chrome?height-(s.canvasMode==='phone'?s.width*(sourceGeometry.height-sourceGeometry.composerTop)/sourceGeometry.width:88):height-32;
 return {rows,height,composerTop,contentBottom,overflow:contentBottom+12>composerTop};
}

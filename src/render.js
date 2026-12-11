import {layout} from './layout.js';
import {CHAT_FONT_STACK} from './fonts.js';
import {drawWeuiIcon} from './icons.js';
import {drawAnnotations} from './annotations.js';
const round=(c,x,y,w,h,r,fill,stroke)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke();}};
async function load(src){if(!src)return null;return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src;});}
export async function render(canvas,project,{fontFamily=CHAT_FONT_STACK}={}){
 const textFont=(size,weight=400)=>`${weight} ${size}px ${fontFamily}`;
 const s=project.settings,images={},avatars={left:await load(project.avatars?.left),right:await load(project.avatars?.right)};
 await Promise.all(project.messages.map(async(m,i)=>{if(m.type==='image')images[i]=await load(m.image);}));
 let c=canvas.getContext('2d');const font=textFont(s.fontSize);c.font=font;
 const sizes=Object.fromEntries(Object.entries(images).filter(([,im])=>im).map(([i,im])=>[i,{width:im.width,height:im.height}]));
 const plan=layout(project,t=>c.measureText(t).width,sizes);
 if(plan.overflow)throw Error('聊天内容超出整屏，请选择“内容长图”或减少消息');
 if(plan.height*s.scale>30000||s.width*plan.height*s.scale*s.scale>60e6)throw Error('图片过长，请减少消息或降低导出倍率');
 canvas.width=Math.round(s.width*s.scale);canvas.height=Math.round(plan.height*s.scale);c=canvas.getContext('2d');c.scale(s.scale,s.scale);c.fillStyle=s.background;c.fillRect(0,0,s.width,plan.height);c.textBaseline='middle';
 if(s.chrome){c.fillStyle='#111';c.font=textFont(17,500);c.fillText(s.time,30,31);c.font=textFont(14);c.fillText('▂▄▆  ◉  ▰',289,31);drawWeuiIcon(c,'back',14,62,12,24);c.font=textFont(17,500);c.textAlign='center';c.fillText(s.title,s.width/2,75);c.textAlign='left';drawWeuiIcon(c,'more',354,62,27,27);c.strokeStyle='#ddd';c.beginPath();c.moveTo(0,96);c.lineTo(s.width,96);c.stroke();}
 function avatar(side,x,y){const im=avatars[side];c.save();c.beginPath();c.roundRect(x,y,s.avatar,s.avatar,4.5);c.clip();if(im){const z=Math.max(s.avatar/im.width,s.avatar/im.height);c.drawImage(im,x+(s.avatar-im.width*z)/2,y+(s.avatar-im.height*z)/2,im.width*z,im.height*z);}else{c.fillStyle='#bdbdbd';c.fillRect(x,y,s.avatar,s.avatar);}c.restore();}
 for(const row of plan.rows){if(row.type==='time'){c.font=textFont(12);c.fillStyle='#999';c.textAlign='center';c.fillText(row.text,s.width/2,row.y+12);c.textAlign='left';continue;}
 avatar(row.side,row.avatarX,row.y);
 if(row.type==='image'){const im=images[row.index];if(im)c.drawImage(im,row.x,row.y,row.width,row.height);else{round(c,row.x,row.y,row.width,row.height,4,'#ddd');c.font=textFont(14);c.fillStyle='#666';c.fillText('请上传图片',row.x+12,row.y+24);}continue;}
 const color=row.side==='right'?s.green:'#fff';round(c,row.x,row.y,row.width,row.height,4.5,color);c.fillStyle=color;c.beginPath();const tx=row.side==='left'?row.x:row.x+row.width,dir=row.side==='left'?-1:1;c.moveTo(tx,row.y+13);c.lineTo(tx+dir*5,row.y+18);c.lineTo(tx,row.y+23);c.fill();c.font=font;c.fillStyle='#111';row.lines.forEach((line,i)=>c.fillText(line,row.x+s.paddingX,row.y+s.paddingY+s.lineHeight*(i+.5)));
 if(row.highlight)round(c,row.x-2,row.y-2,row.width+4,row.height+4,5,null,'#ce343b');}
 if(s.chrome){const y=plan.composerTop;c.fillStyle='#f7f7f7';c.fillRect(0,y,s.width,88);round(c,47,y+8,260,38,8,'#fff');c.font=textFont(16);c.fillStyle='#bbb';c.fillText('按住说话 / 输入消息',77,y+28);for(const [x,name] of [[23,'voice'],[331,'sticker'],[370,'add2']])drawWeuiIcon(c,name,x-15,y+13,30,30);}
 drawAnnotations(c,project,plan,fontFamily);
 c.fillStyle='#666';c.font=textFont(11);c.textAlign='center';c.fillText('情景演绎 · 原创对话示意，非真实学员反馈',s.width/2,plan.height-15);c.textAlign='left';return plan;
}

// Decoration layer; coordinates are separate from chat content.
export function drawAnnotations(c,project,plan,fontFamily){
 const s=project.settings;
 for(const a of project.annotations||[]){
 const row=plan.rows.find(r=>r.index===a.after);if(!row)continue;
 c.save();
 if(a.type==='wave'){
 const line=row.lines?.[a.line];if(line){c.font=`400 ${s.fontSize}px ${fontFamily}`;const chars=Array.from(line);const prefix=chars.slice(0,a.start).join(''),part=chars.slice(a.start,a.start+a.length).join('');
 const x=row.x+s.paddingX+c.measureText(prefix).width,w=c.measureText(part).width,y=row.y+s.paddingY+s.lineHeight*(a.line+1)-1;
 c.strokeStyle='#ce343b';c.lineWidth=1.3;c.lineCap='round';c.beginPath();for(let dx=0;dx<=w;dx+=1){const yy=y+Math.sin(dx/3.3)*1.4;if(dx===0)c.moveTo(x+dx,yy);else c.lineTo(x+dx,yy);}c.stroke();}
 }else{
 const y=row.y+row.height+a.offset;const lines=a.text.split('\n');c.font=`900 ${a.size}px "Noto Sans CJK SC", ${fontFamily}`;c.textBaseline='top';
 const width=Math.max(...lines.map(t=>c.measureText(t).width)),x=Math.max(12,Math.min(a.x,s.width-width-14));
 lines.forEach((line,i)=>{const yy=y+i*a.size*1.1,w=c.measureText(line).width;
 c.strokeStyle='#ffd45c';c.lineCap='butt';c.lineWidth=12;c.beginPath();c.moveTo(x-6,yy+a.size*.83);c.lineTo(x+w+7,yy+a.size*.72);c.stroke();
 c.lineWidth=3;c.globalAlpha=.65;for(let j=0;j<3;j++){c.beginPath();c.moveTo(x-11+j*2,yy+a.size*.95+j);c.lineTo(x+w+10-j*3,yy+a.size*.81+j);c.stroke();}c.globalAlpha=1;
 c.lineWidth=4.5;c.lineJoin='round';c.strokeStyle='#fff';c.strokeText(line,x,yy);c.fillStyle='#039bd4';c.fillText(line,x,yy);});
 const sx=Math.min(s.width-11,x+width+12),sy=y-3;c.fillStyle='#ffd053';c.beginPath();c.moveTo(sx,sy-7);c.lineTo(sx+2,sy-2);c.lineTo(sx+7,sy);c.lineTo(sx+2,sy+2);c.lineTo(sx,sy+7);c.lineTo(sx-2,sy+2);c.lineTo(sx-7,sy);c.lineTo(sx-2,sy-2);c.closePath();c.fill();
 }
 c.restore();
 }
}

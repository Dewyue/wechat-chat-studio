import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const paths=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const failures=[];
for(const path of paths){
 if(/\.(?:ttf|otf|ttc|otc|woff2?|eot|zip|7z|rar|tar|gz|tgz|bz2|xz)$/i.test(path))failures.push(`${path}: font/archive file`);
 const data=readFileSync(path);
 if(data.length>=4&&['00010000','4f54544f','74746366','774f4646','774f4632'].includes(data.subarray(0,4).toString('hex')))failures.push(`${path}: font binary signature`);
 const text=data.toString('utf8');
 const embeddedFont=new RegExp('data:'+'(?:font/[^;,]+|application/(?:x-font[^;,]*|font[^;,]*|vnd\\.ms-fontobject|octet-stream));base64,','i');
 if(embeddedFont.test(text))failures.push(`${path}: embedded font/binary data`);
 if(/url\(\s*[^)]*\.(?:ttf|otf|ttc|otc|woff2?|eot)(?:[?#][^)]*)?\s*\)/i.test(text))failures.push(`${path}: linked font file`);
}
if(failures.length){console.error(failures.join('\n'));process.exit(1);}
console.log(`Checked ${paths.length} tracked files: no fonts, archives, font URLs or embedded font data.`);

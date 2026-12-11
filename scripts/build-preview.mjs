import {readFile,writeFile} from 'node:fs/promises';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const html=await read('index.html'),css=await read('style.css');
const code=(await Promise.all(['fonts','layout','icons','annotations','render','app'].map(n=>read('src/'+n+'.js')))).map(s=>s.replace(/^import .*?;\n/gm,'').replace(/\bexport /g,'')).join('\n');
const notice=(await read('THIRD_PARTY_NOTICES.md')).replaceAll('--','—');
await writeFile(process.argv[2]||'wechat-chat-studio-preview.html',html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script type="module" src="src/app.js"></script>','<!--\n'+notice+'\n--><script type="module">'+code+'</script>'));

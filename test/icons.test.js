import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {weuiIcons} from '../src/icons.js';
test('embedded vector paths match vendored official SVGs',async()=>{for(const [name,icon] of Object.entries(weuiIcons)){const svg=await readFile(new URL(`../assets/weui/${name}.svg`,import.meta.url),'utf8');const paths=[...svg.matchAll(/<path\b[^>]*\bd="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(icon.paths.map(p=>p.d),paths);assert.match(svg,new RegExp(`width="${icon.width}"`));assert.match(svg,new RegExp(`height="${icon.height}"`));}});

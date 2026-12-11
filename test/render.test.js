import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demo,normalize} from '../src/layout.js';
import {render} from '../src/render.js';
test('renderer produces bounded dimensions and mandatory disclosure',async()=>{globalThis.Path2D=class{constructor(d){this.d=d;}};const texts=[],paths=[];const ctx=new Proxy({measureText:t=>({width:Array.from(t).length*16}),fillText:t=>texts.push(t),fill:p=>{if(p?.d)paths.push(p.d);}}, {get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>(o[k]=v,true)});const canvas={getContext:()=>ctx};const plan=await render(canvas,normalize(demo));assert.equal(canvas.width,1179);assert.equal(canvas.height,Math.round(plan.height*3));assert.equal(canvas.height,2566);assert.ok(texts.includes('情景演绎 · 原创对话示意，非真实学员反馈'));assert.ok(texts.some(t=>t.includes('老师')));assert.equal(paths.length,5);for(const old of ['‹','•••','☺','＋'])assert.ok(!texts.includes(old));delete globalThis.Path2D;});

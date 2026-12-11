import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadPingFang,CHAT_FONT_STACK} from '../src/fonts.js';
test('PingFang precedes system and substitute fonts',()=>assert.ok(CHAT_FONT_STACK.startsWith('"PingFang SC"')));
test('only a successfully loaded local font is marked available',async()=>{const added=[];class Face{constructor(name,source,options){assert.match(source,/local\("PingFangSC-Regular"\)/);assert.equal(options.weight,'400');}async load(){return this;}}const result=await loadPingFang(Face,{add:f=>added.push(f)});assert.equal(result.available,true);assert.equal(added.length,1);assert.match(result.family,/ChatStudioPingFang/);});
test('missing local font does not claim a successful PingFang match',async()=>{class Missing{async load(){throw Error('font absent');}}const result=await loadPingFang(Missing,{add(){throw Error('must not register missing font');}});assert.equal(result.available,false);});

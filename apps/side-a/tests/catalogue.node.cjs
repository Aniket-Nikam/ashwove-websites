const assert=require('node:assert/strict');
const {content,catalogue,aria}=require('../lib/catalogue.cjs');
const originalFetch=global.fetch;
(async()=>{try{
  global.fetch=async()=>({ok:true,json:async()=>({records:[{slug:'aria',title:'Aria <test>',artist:'A & B',genre:'Piano',description:'Readable music',listening:'Listen',rights:'CC0',source:'https://example.invalid',year:'2012'}]})});
  const live=await content(true);assert.equal(live.state,'live');assert.equal(live.records[0].title,'Aria <test>');
  assert(catalogue(live).includes('Aria &lt;test&gt;'));assert(!catalogue(live).includes('<h2>Aria <test>'));
  global.fetch=async()=>{throw Error('Synthetic network outage');};const fallback=await content(true);assert.equal(fallback.state,'fallback');assert.equal(fallback.records[0].title,'Aria <test>');
  assert.equal((await content()).state,'fallback'); // A known warm-cache failure must not be relabelled live.
  global.fetch=async()=>({ok:true,json:async()=>({records:[{slug:'../../invalid',title:'Bad'}]})});assert.equal((await content(true)).state,'fallback');
  global.fetch=async()=>({ok:true,json:async()=>({records:[{slug:'valid',title:'Incomplete',artist:'Missing render fields'}]})});assert.equal((await content(true)).state,'fallback');
  global.fetch=async()=>({ok:true,json:async()=>({records:[]})});const empty=await content(true);assert.equal(empty.state,'live');assert.equal(empty.records.length,0);assert(aria(empty).includes('This sleeve is off the shelf.'));
  console.log('PASS: CMS success, escaped output, network fallback, invalid-contract fallback, empty collection and missing release.');
}finally{global.fetch=originalFetch;}})().catch(e=>{console.error(e);process.exitCode=1;});

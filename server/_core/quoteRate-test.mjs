import {getFxRate} from './quoteRate.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
test('reject wrong base, stale, missing and invalid rates, including unknown same-currency quotes',async()=>{
  const clock=()=>100000000;
  const quote=(data)=>getFxRate('EUR','STN',async()=>Response.json({base:'EUR',time_last_updated:99900,rates:{STN:25},...data}),clock);
  for(const bad of [{base:'USD'},{time_last_updated:1},{time_last_updated:100001},{rates:{}},{rates:{STN:-1}},{rates:{STN:'25'}}])await assert.rejects(quote(bad));
  await assert.rejects(getFxRate('ZZZ','ZZZ'));
  assert.equal(await quote({}),25);
  await assert.rejects(getFxRate('EUR','STN',async()=>new Response('',{status:503}),()=>clock()+30001));
});

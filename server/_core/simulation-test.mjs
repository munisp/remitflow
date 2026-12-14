import {simulationAllowed} from './simulation.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
test('local completion prohibited outside isolated test or opted-in development',()=>{
  for (const NODE_ENV of [undefined,'production','staging','preview']) {
    assert.equal(simulationAllowed({NODE_ENV,ENABLE_PAYMENT_SIMULATION:'true'}),false);
  }
  assert.equal(simulationAllowed({NODE_ENV:'development'}),false);
  assert.equal(simulationAllowed({NODE_ENV:'development',ENABLE_PAYMENT_SIMULATION:'true'}),true);
});

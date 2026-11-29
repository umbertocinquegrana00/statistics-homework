'use strict';
const assert = require('node:assert/strict');
const app=require('./script.js');
const result=app.referenceTests();
for(const t of result){console.log(`${t.pass?'PASS':'FAIL'} ${t.name}`);assert(t.pass,`Failed: ${t.name}`)}
assert.equal(result.length,20);
console.log(`\n${result.length}/${result.length} tests passed.`);

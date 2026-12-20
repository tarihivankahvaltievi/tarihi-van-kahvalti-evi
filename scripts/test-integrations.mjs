import assert from 'node:assert/strict';
import {createHmac, randomBytes} from 'node:crypto';
import {visitFile, consentRecord} from '../src/app/integrations/visits.ts';
import {verifySignature, receivedRefs} from '../src/app/integrations/whatsapp.ts';
process.env.VISIT_INTEGRATION_SECRET=randomBytes(48).toString('hex');
const now = Date.now(), day=86400000;
const id='van-20261220-abcdefabcdefabcdefabcdef', click='Example_Click_987654';
const row={ id, source:'website',status:'confirmed', attendance:'arrived', customerName:'PRIVATE',customerPhone:'PRIVATE',
  arrivedAt:new Date(now-100000).toISOString(),offline:consentRecord(click,true,new Date(now-day)) };
assert.equal(consentRecord(click,false),undefined);
assert.equal(consentRecord('=unsafe',true),undefined);
assert.ok(!JSON.stringify(row).includes(click));
const csv=visitFile([row],now);
assert.ok(csv.includes(click));
assert.match(visitFile([]), /\r\n,,,,empty\r\n$/);
assert.match(csv, /,visit\r\n$/);
assert.ok(!csv.includes(",empty"));
assert.ok(!csv.includes('PRIVATE') && !csv.includes(id));
assert.equal(csv,visitFile([row],now+1000));
for(const changes of [{status:'cancelled'},{attendance:'no_show'},{source:'staff'},{offline:undefined},{offline:{...row.offline,sealed:'bad'}},{arrivedAt:undefined},{status:'pending'}]) {
  assert.equal(visitFile([{...row,...changes}],now),visitFile([]));
}
assert.equal(visitFile([row],now+31*day),visitFile([]));
const body={object:'whatsapp_business_account',entry:[{changes:[{field:'messages',value:{metadata:{phone_number_id:'123'},messages:[{type:'text',from:'12345',text:{body:'Talep Referansı: #'+id+' [TR]'}}]}}]}]};
const raw=Buffer.from(JSON.stringify(body)),secret='test';
const sig='sha256='+createHmac('sha256',secret).update(raw).digest('hex');
assert.equal(verifySignature(raw,sig,secret),true);
assert.equal(verifySignature(raw,sig,'wrong'),false);
assert.deepEqual([...receivedRefs(body,'123')],[id]);
assert.equal(receivedRefs(body,'456').size,0);
console.log('Offline visit opt-in, encryption, exclusions, stable ID, WhatsApp signature and reference matching passed.');

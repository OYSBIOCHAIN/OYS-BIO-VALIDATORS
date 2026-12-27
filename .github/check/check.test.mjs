import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, checkChanges, keccak256, recover } from './check.mjs';
const text = readFileSync(new URL('../../examples/validator-application.json', import.meta.url), 'utf8'), good = JSON.parse(text);
const having = (x, o) => check(JSON.stringify({ ...good, ...x }), o).join('\n');
test('keccak-256 of the empty text and of a long one', () => {
  assert.equal(keccak256(Buffer.alloc(0)).toString('hex'), 'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470');
  assert.equal('0x' + keccak256(Buffer.from(good.sealPublicKey.slice(2), 'hex')).toString('hex'), good.sealKeyId);
});
test('the example, signed by a real node, passes', () => assert.deepEqual(check(text), []));
test('a signature for another name, address or key is refused', () => {
  assert.match(having({ github: 'someone-else' }), /signature/);
  assert.match(having({ address: '0x' + '11'.repeat(20) }), /signature/);
  assert.match(having({ sealKeyId: '0x' + '22'.repeat(32) }), /sealKeyId/);
  assert.equal(recover('x', '0x' + '00'.repeat(65)), null);
});
test('the Mainnet, unknown fields and bad values are refused', () => {
  assert.match(having({ network: 'mainnet' }), /not open/);
  assert.match(having({ note: 'hi' }), /Unknown field/);
  assert.match(having({ website: 'http://x.example' }), /website/);
  assert.match(having({ application: '12' }), /application/);
  assert.match(check('{').join(), /not valid JSON/);
  assert.match(check('null').join(), /one JSON object/);
  assert.match(check(' '.repeat(9000)).join(), /too large/);
});
test('an IP address, an enode and a secret key are caught', () => {
  assert.match(having({ organization: 'Lab 203.0.113.10' }), /IP address/);
  assert.match(having({ country: 'enode://00' }), /enode/);
  assert.match(having({ crypto: {} }), /secret key/);
});
test('one organization, one validator', () => {
  const other = { ...good, organization: 'Other', website: 'https://other.example', github: 'other', address: '0x' + '11'.repeat(20), sealKeyId: '0x' + '22'.repeat(32) };
  assert.equal(having({}, [other]), '');
  assert.match(having({}, [{ ...other, address: good.address }]), /address is already/);
  assert.match(having({}, [{ ...other, sealKeyId: good.sealKeyId }]), /seal key is already/);
  assert.match(having({}, [{ ...other, website: 'https://www.harbourfern.example/x' }]), /already has/);
  assert.match(having({}, [{ ...other, organization: 'HARBOURFERN laboratory co-operative' }]), /already has/);
});
test('a pull request changes one own file only', () => {
  const f = (file, status = 'A', mode = '100644') => ({ file, status, mode });
  assert.equal(checkChanges([f('README.md', 'M')]).skip, true);
  assert.deepEqual(checkChanges([f('applications/testnet/my-lab.json')]).bad, []);
  for (const bad of [[f('applications/testnet/a-lab.json'), f('README.md', 'M')], [f('applications/mainnet/my-lab.json')], [f('applications/testnet/../x.json')], [f('applications/testnet/my-lab.json', 'D', '000000')], [f('applications/testnet/my-lab.json', 'A', '120000')]]) assert.equal(checkChanges(bad).bad.length, 1);
});

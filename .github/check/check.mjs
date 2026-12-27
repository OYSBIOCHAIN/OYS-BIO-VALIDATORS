// Checks a validator application (one JSON file in applications/testnet/). No dependencies.
//   node .github/check/check.mjs file <path>     check one file on your own computer
//   node .github/check/check.mjs pr              used by the workflow, which never runs code from the pull request
import { readFileSync, readdirSync, existsSync, appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// ---- keccak-256 and secp256k1 public key recovery (public data only, so speed and timing do not matter)
const M64 = (1n << 64n) - 1n;
const RC = [0x1n, 0x8082n, 0x800000000000808an, 0x8000000080008000n, 0x808bn, 0x80000001n, 0x8000000080008081n, 0x8000000000008009n, 0x8an, 0x88n, 0x80008009n, 0x8000000an, 0x8000808bn, 0x800000000000008bn, 0x8000000000008089n, 0x8000000000008003n, 0x8000000000008002n, 0x8000000000000080n, 0x800an, 0x800000008000000an, 0x8000000080008081n, 0x8000000000008080n, 0x80000001n, 0x8000000080008008n];
const rol = (v, n) => (n ? ((v << BigInt(n)) | (v >> BigInt(64 - n))) & M64 : v);
export function keccak256(data) {
  const p = Buffer.alloc(Math.ceil((data.length + 1) / 136) * 136);
  Buffer.from(data).copy(p); p[data.length] ^= 1; p[p.length - 1] ^= 0x80;
  const s = Array(25).fill(0n);
  for (let o = 0; o < p.length; o += 136) {
    for (let i = 0; i < 17; i++) s[i] ^= p.readBigUInt64LE(o + i * 8);
    for (const rc of RC) {
      const c = [0, 1, 2, 3, 4].map((x) => s[x] ^ s[x + 5] ^ s[x + 10] ^ s[x + 15] ^ s[x + 20]);
      for (let x = 0; x < 5; x++) { const d = c[(x + 4) % 5] ^ rol(c[(x + 1) % 5], 1); for (let y = 0; y < 25; y += 5) s[x + y] ^= d; }
      let x = 1, y = 0, cur = s[1];
      for (let t = 0; t < 24; t++) { [x, y] = [y, (2 * x + 3 * y) % 5]; const j = x + 5 * y, k = s[j]; s[j] = rol(cur, (((t + 1) * (t + 2)) / 2) % 64); cur = k; }
      for (let j = 0; j < 25; j += 5) { const r = s.slice(j, j + 5); for (let i = 0; i < 5; i++) s[j + i] = r[i] ^ (~r[(i + 1) % 5] & M64 & r[(i + 2) % 5]); }
      s[0] ^= rc;
    }
  }
  const out = Buffer.alloc(32); for (let i = 0; i < 4; i++) out.writeBigUInt64LE(s[i], i * 8); return out;
}
const P = 2n ** 256n - 2n ** 32n - 977n, N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;
const G = [0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n, 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n];
const mod = (a, m = P) => ((a % m) + m) % m;
const pow = (b, e, m) => { let r = 1n; for (b = mod(b, m); e; e >>= 1n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; } return r; };
const inv = (a, m = P) => pow(a, m - 2n, m);
const add = (a, b) => {
  if (!a) return b; if (!b) return a;
  if (a[0] === b[0] && mod(a[1] + b[1]) === 0n) return null;
  const l = a[0] === b[0] ? mod(3n * a[0] * a[0] * inv(2n * a[1])) : mod((b[1] - a[1]) * inv(b[0] - a[0]));
  const x = mod(l * l - a[0] - b[0]); return [x, mod(l * (a[0] - x) - a[1])];
};
const mul = (p, k) => { let r = null; for (; k; k >>= 1n) { if (k & 1n) r = add(r, p); p = add(p, p); } return r; };
export function recover(message, signature) {
  const m = Buffer.from(message), h = BigInt('0x' + keccak256(Buffer.concat([Buffer.from(`\x19Ethereum Signed Message:\n${m.length}`), m])).toString('hex'));
  const b = Buffer.from(signature.slice(2), 'hex'), r = BigInt('0x' + b.subarray(0, 32).toString('hex')), s = BigInt('0x' + b.subarray(32, 64).toString('hex')), v = b[64] >= 27 ? b[64] - 27 : b[64];
  if (!r || !s || r >= N || s > N / 2n || v > 1) return null;
  const y2 = mod(r * r * r + 7n); let y = pow(y2, (P + 1n) / 4n, P);
  if (mod(y * y) !== y2) return null;
  if ((y & 1n) !== BigInt(v)) y = P - y;
  const q = mul(add(mul([r, y], s), mul(G, mod(-h, N))), inv(r, N));
  return q && '0x' + keccak256(Buffer.from(q.map((c) => c.toString(16).padStart(64, '0')).join(''), 'hex')).subarray(12).toString('hex');
}

// ---- the rules
const FIELDS = {
  network: [/^testnet$/, 'must be "testnet": the Mainnet is not open for applications yet'],
  organization: [/^[\p{L}\p{N}][\p{L}\p{N} .,&'()-]{2,79}$/u, 'the full name of your organization, 3 to 80 characters'],
  country: [/^[\p{L}][\p{L} .'()-]{2,59}$/u, 'the country of your organization'],
  website: [/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[\w./-]*)?$/i, 'an https:// address with a domain name'],
  github: [/^[a-z0-9](?:[a-z0-9-]{0,38})$/i, 'your GitHub name, without @'],
  address: [/^0x[0-9a-f]{40}$/, 'the validator address: 0x and 40 lower-case characters'],
  sealPublicKey: [/^0x[0-9a-f]{2624}$/, 'the publicKey from data/pqseal.pub.json'],
  sealKeyId: [/^0x[0-9a-f]{64}$/, 'the publicKeyId from data/pqseal.pub.json'],
  signature: [/^0x[0-9a-f]{130}$/, 'the result of eth.sign, 0x and 130 characters'],
};
export const messageOf = (a) => `OysBio validator application | ${a.network} | ${a.github} | ${a.address} | ${a.sealKeyId}`;
const host = (u) => new URL(u).hostname.replace(/^www\./, '').toLowerCase(), plain = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function check(text, others = []) {
  const bad = [];
  if (text.length > 8000) return ['The file is too large.'];
  if (/(^|[^\d.])(\d{1,3}\.){3}\d{1,3}(?![\d.])/.test(text)) bad.push('There is an IP address in the file. Remove it: we ask for it later, in private.');
  if (/enode:/i.test(text)) bad.push('There is an enode in the file. Remove it: we ask for it later, in private.');
  if (/"(crypto|ciphertext|privateKey|seed|mnemonic|password)"/i.test(text)) bad.push('This looks like a secret key. Treat that key as stolen, make a new one and read SECURITY.md.');
  let a; try { a = JSON.parse(text); } catch { return [...bad, 'The file is not valid JSON. Compare it with examples/validator-application.json.']; }
  if (!a || typeof a !== 'object' || Array.isArray(a)) return [...bad, 'The file must hold one JSON object.'];
  for (const k of Object.keys(a)) if (k !== 'application' && !Object.hasOwn(FIELDS, k)) bad.push(`Unknown field ${JSON.stringify(k.slice(0, 30))}: remove it.`);
  if (!Number.isInteger(a.application) || a.application < 1) bad.push('application: the number of your application issue, for example 12');
  for (const [k, [re, say]] of Object.entries(FIELDS)) if (typeof a[k] !== 'string' || !re.test(a[k])) bad.push(`${k}: ${say}`);
  if (bad.length) return bad;
  if ('0x' + keccak256(Buffer.from(a.sealPublicKey.slice(2), 'hex')).toString('hex') !== a.sealKeyId) bad.push('sealKeyId does not belong to sealPublicKey. Copy both from data/pqseal.pub.json.');
  if (recover(messageOf(a), a.signature) !== a.address) bad.push('signature: it was not made by this address for this text. Sign again with the command in the guide.');
  for (const o of others) {
    if (o.address === a.address) bad.push('This validator address is already in another application.');
    if (o.sealKeyId === a.sealKeyId) bad.push('This seal key is already in another application.');
    if (plain(o.organization) === plain(a.organization) || host(o.website) === host(a.website) || o.github.toLowerCase() === a.github.toLowerCase()) bad.push('This organization already has an application. One organization runs one validator.');
  }
  return bad;
}

// ---- in a pull request
const FILE = /^applications\/testnet\/[a-z0-9][a-z0-9-]{1,59}\.json$/;
export function readOthers(dir, except) {
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json') && f !== except).map((f) => JSON.parse(readFileSync(path.join(dir, f), 'utf8'))) : [];
}
export function checkChanges(changes) { // [{ status, mode, file }]
  const mine = changes.filter((c) => c.file.startsWith('applications/'));
  if (!mine.length) return { skip: true, bad: [] };
  if (changes.length !== 1) return { bad: ['Change only your own file in applications/testnet/, nothing else.'] };
  const [c] = mine;
  if (!FILE.test(c.file)) return { bad: ['The file must be applications/testnet/<your-organization>.json, with small letters, digits and hyphens. The Mainnet is not open yet.'] };
  if (!['A', 'M'].includes(c.status) || c.mode !== '100644') return { bad: ['Add or change a normal file; do not delete, rename or link one.'] };
  return { file: c.file, status: c.status, bad: [] };
}
async function pr() {
  const { PR, AUTHOR, BASE_SHA, HEAD_SHA, REPO, GH_TOKEN } = process.env, git = (...x) => execFileSync('git', x, { encoding: 'utf8', maxBuffer: 1e7 });
  const base = git('merge-base', BASE_SHA, HEAD_SHA).trim();
  const raw = git('diff', '--raw', '--no-renames', '--no-abbrev', '-z', base, HEAD_SHA).split('\0').filter(Boolean), changes = [];
  for (let i = 0; i < raw.length; i += 2) { const x = raw[i].split(' '); changes.push({ mode: x[1], status: x[4][0], file: raw[i + 1] }); }
  const r = checkChanges(changes); if (r.skip) return report([], 'This pull request holds no application.');
  if (!r.bad.length) {
    const text = git('show', `${HEAD_SHA}:${r.file}`), name = path.basename(r.file);
    r.bad = check(text, readOthers('applications/testnet', name));
    if (r.status === 'M' && existsSync(r.file) && JSON.parse(readFileSync(r.file, 'utf8')).github.toLowerCase() !== AUTHOR.toLowerCase()) r.bad.push('This file belongs to another applicant.');
    if (!r.bad.length) {
      const a = JSON.parse(text);
      if (a.github.toLowerCase() !== AUTHOR.toLowerCase()) r.bad.push('github: open the pull request with the account that is named in the file.');
      const q = await fetch(`https://api.github.com/repos/${REPO}/issues/${a.application}`, { headers: { accept: 'application/vnd.github+json', ...(GH_TOKEN ? { authorization: `Bearer ${GH_TOKEN}` } : {}) } });
      if (q.status !== 200 && q.status !== 404 && q.status !== 410) throw new Error('GitHub API ' + q.status);
      const issue = q.status === 200 ? await q.json() : null;
      if (!issue || issue.pull_request || issue.user.login.toLowerCase() !== AUTHOR.toLowerCase()) r.bad.push('application: this must be the number of the application issue that you opened yourself.');
    }
  }
  report(r.bad, `Pull request ${Number(PR)}: the file is complete and the key belongs to the applicant. People check the rest.`);
}
function report(bad, ok) {
  const lines = bad.length ? ['## Not complete yet', '', ...bad.map((b) => '- ' + b), '', 'Correct the file in the same pull request. The guide: GUIDE.md'] : ['## Check passed', '', ok];
  console.log(lines.join('\n')); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
  if (bad.length) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === 'pr') await pr();
  else if (process.argv[2] === 'file' && process.argv[3]) report(check(readFileSync(process.argv[3], 'utf8'), readOthers('applications/testnet', path.basename(process.argv[3]))), 'The file is complete and the signature belongs to the address.');
  else { console.log('node .github/check/check.mjs file <path>'); process.exitCode = 2; }
}

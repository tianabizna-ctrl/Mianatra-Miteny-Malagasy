/* Behavioral worker tests: failed optional assets, consent, offline clips and isolation. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const base = 'https://example.test/malagasy/';
const version = fs.readFileSync(path.join(__dirname, '../VERSION'), 'utf8').trim();
const code = fs.readFileSync(path.join(__dirname, '../APP/sw.js'), 'utf8');
const key = request => new URL(typeof request === 'string' ? request : request.url, base).href;
class Cache {
  constructor() { this.entries = new Map(); }
  async put(req, res) { this.entries.set(key(req), res.clone()); }
  async match(req, opts = {}) {
    const want = key(req);
    for (const [url, res] of this.entries) {
      if (url === want || (opts.ignoreSearch && url.split('?')[0] === want.split('?')[0])) return res.clone();
    }
  }
  async keys() { return [...this.entries.keys()].map(url => new Request(url)); }
  async add(req) {
    const url = key(req);
    if (url.includes('record.js')) throw new Error('Optional asset missing');
    await this.put(req, new Response(url.includes('index.html') || url === base ? '<html>release</html>' : 'release code'));
  }
  async addAll(reqs) { await Promise.all(reqs.map(req => this.add(req))); }
}
async function run() {
  const stores = new Map();
  const events = {};
  let skips = 0, fetches = 0;
  const caches = {
    async open(name) { if (!stores.has(name)) stores.set(name, new Cache()); return stores.get(name); },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); }
  };
  const self = {SALAMA_VERSION:version, location:{origin:'https://example.test'},
    addEventListener:(name, fn) => { events[name] = fn; }, skipWaiting:() => { skips++; }, clients:{claim:async () => {}}};
  vm.runInNewContext(code, {self, importScripts() {}, caches, Request:class extends Request {
    constructor(url, opts) { super(new URL(url, base), opts); }
  }, Response, URL, fetch:async () => { fetches++; throw new Error('offline'); }, console});
  let pending;
  events.install({waitUntil:p => {pending = p;}});
  await pending;
  assert.equal(skips, 0, 'Install must not skip waiting without consent');
  const current = await caches.open('salama-v' + version);
  assert(await current.match('./js/views/board.js'), 'Other optional assets survive a failed optional fetch');
  const old = await caches.open('salama-v-old');
  await old.put('./media/audio_custom/test.wav?v=old', new Response('0123456789', {headers:{'Content-Type':'audio/wav'}}));
  await caches.open('unrelated-app');
  events.activate({waitUntil:p => {pending = p;}});
  await pending;
  assert(stores.has('unrelated-app'));
  assert(!stores.has('salama-v-old'));
  assert(await current.match('./media/audio_custom/test.wav', {ignoreSearch:true}));
  async function request(url, headers) {
    let result;
    events.fetch({request:new Request(new URL(url, base), {headers}), respondWith:p => {result=p;}});
    return result;
  }
  const shell = await request('./js/core.js?v=unknown');
  assert.equal(await shell.text(), 'release code');
  assert.equal(fetches, 0, 'Current shell must stay together without silent replacement');
  const audio = await request('./media/audio_custom/test.wav?v=new');
  assert.equal(await audio.text(), '0123456789');
  const range = await request('./media/audio_custom/test.wav', {Range:'bytes=2-5'});
  assert.equal(range.status, 206);
  assert.equal(await range.text(), '2345');
  assert.equal(range.headers.get('Content-Range'), 'bytes 2-5/10');
  const missing = await request('./js/views/not-present.js');
  assert.equal(missing.status, 503);
  assert(!(await missing.text()).includes('<html'));
  events.message({data:{type:'SKIP_WAITING'}});
  assert.equal(skips, 1);
  const coreCache = await caches.open('salama-v' + version);
  const originalAddAll = coreCache.addAll;
  coreCache.addAll = async () => { throw new Error('Core unavailable'); };
  events.install({waitUntil:p => {pending = p;}});
  await assert.rejects(pending, /Core unavailable/, 'Incomplete core must not replace a working release');
  coreCache.addAll = originalAddAll;
  console.log('PASS: optional failures, consented updates, isolated cleanup, preserved audio, byte ranges and offline shell');
}
run().catch(error => { console.error(error); process.exitCode = 1; });

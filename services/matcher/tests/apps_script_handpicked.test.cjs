const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const ctx=vm.createContext({console});
vm.runInContext(fs.readFileSync('apps-script/Code.gs','utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);

assert.equal(run("DISCOVERY_SOURCES.find(s=>s.provider==='handpicked').name"),'Handpicked Berlin');
run(`var hp=DISCOVERY_SOURCES.find(s=>s.provider==='handpicked');
var fixture=[
 {id:'good-1',company:'Fictional Co',title:'Head of Operations',location:'Berlin',remoteType:'hybrid',remoteCountryCodes:[],postedAt:new Date().toISOString().slice(0,10),url:'https://fictional.example/jobs/head-1'},
 {id:'good-2',company:'Fictional Co',title:'Strategy & Operations Manager',location:'Remote',remoteType:'remote',remoteCountryCodes:['DE'],postedAt:new Date().toISOString().slice(0,10),url:'https://fictional.example/jobs/strategy-2'},
 {id:'us-3',company:'Fictional Co',title:'Head of Operations',location:'Remote US only',remoteType:'remote',remoteCountryCodes:['US'],postedAt:new Date().toISOString().slice(0,10),url:'https://fictional.example/jobs/us-3'},
 {id:'old-4',company:'Fictional Co',title:'Head of Operations',location:'Berlin',remoteType:'onsite',remoteCountryCodes:[],postedAt:'2020-01-01',url:'https://fictional.example/jobs/old-4'}
];
fetchResponse=url=>{if(url!=='https://handpickedberlin.com/jobs/search-index.json')throw Error('wrong URL');return {getContentText:()=>JSON.stringify(fixture)}};
var hpFeed=discoverFeed(hp);`);
assert.equal(run('hpFeed.jobs.length'),2);
assert.equal(run('hpFeed.jobs[0].employer_live_verified'),false);
assert.equal(run('hpFeed.jobs[0].requires_employer_verification'),true);
assert.equal(run('hpFeed.jobs[1].location'),'Remote Germany; Remote');
assert.equal(run('hpFeed.truncated'),false);
assert.equal(run('discoverFeed(Object.assign({},hp,{max_leads:1})).truncated'),true);
run(`fetchResponse=()=>{throw new Error('Temporary outage')};`);
assert.throws(()=>run('discoverFeed(hp)'),/Temporary outage/);
console.log('PASS: Handpicked Berlin bounded discovery, provenance, Germany, and source error');

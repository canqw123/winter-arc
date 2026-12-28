// Run: node test.js
const fs=require('fs'),vm=require('vm'),a=require('assert');
const src=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const L=vm.runInNewContext(src+';({B,DAYS,allOf,key,currentIndex,handoff,shotsOf,merge,same})');
a.deepEqual([0,1,2,3].map(d=>L.B.filter(b=>b.day===d).length),[8,12,5,14]);
a.equal(L.shotsOf(L.B.find(b=>b.id==='reels')).length,20);
const ks=L.B.flatMap(b=>L.allOf(b).map(t=>L.key(b.id,t)));a.equal(new Set(ks).size,ks.length);
L.B.forEach((b,i)=>{a(b.to>b.from,b.id);if(i)a(b.from>=L.B[i-1].to,b.id+' overlaps')});
const now=s=>L.B[L.currentIndex(Date.parse(s))].id;
a.equal(now('2026-12-28T12:00+08:00'),'airport');
a.equal(now('2026-12-30T22:10+08:00'),'sophia-night');
a.equal(now('2027-01-01T00:10+08:00'),'countdown');   // crosses midnight
a.equal(now('2026-12-31T15:10+08:00'),'bath');        // gap shows what is next
a.equal(now('2027-01-05T00:00+08:00'),'hotel-wrap');
const h=L.handoff({ticks:{'sophia-night:Low-angle dome':1},notes:{1:{t:Date.parse('2026-12-30T22:14+08:00'),block:'sophia-night',kind:'Edit',text:'Best take'}}},Date.parse('2026-12-30T22:20+08:00'));
a(h.includes('30 Dec 22:14 | Saint Sophia Cathedral, night | Best take'));
a(h.includes('MUST GET: Clean background plates')&&!h.includes('Low-angle dome')&&!h.includes('Morning market'));
// two devices: the newest change to each item wins, either way round
const x={ticks:{a:5,b:3},done:{},notes:{1:{u:9,text:''}}},y={ticks:{a:-7,c:1},done:{},notes:{1:{u:2,text:'old'},2:{u:1,text:'new'}}};
const m=L.merge(x,y);a(L.same(m,L.merge(y,x)));a.equal(m.ticks.a,-7);a.equal(m.ticks.b,3);a.equal(m.notes[1].text,'');a.equal(m.notes[2].text,'new');
console.log('ok,',L.B.length,'blocks,',ks.length,'ticks');

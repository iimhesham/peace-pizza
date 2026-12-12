const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;
for(const f of ['career-clubs.js','career-content.js','career-decisions.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const s=CS.newGame({nat:'EG',pos:'W',name:'Test'});s.age=25;s.period=1;s.actionsLeft=3;s.pending={kind:'period'};s.fame=35;
const post=CS.POSTS.find(p=>p.risk>0);assert(post);
Math.random=()=>.01;CS.postNow(s,post.id);
assert.equal(CS.storyPreview(s).chapter.id,'media');
assert(CS.chooseStory(s,'fire'));assert.equal(s.room,44);assert.equal(CS.storyPreview(s).chapter.id,'room');
assert.equal(CS.chooseStory(s,'talk'),false);
s.period=2;assert(CS.chooseStory(s,'talk'));assert.equal(s.room,54);assert.equal(CS.storyPreview(s).record.length,2);
assert(!CS.storyPreview(s).chapter);
const p=CS.newGame({nat:'EG',pos:'CB',name:'Test'});p.age=17;p.period=2;p.actionsLeft=3;p.pending={kind:'period'};p.squadNeed=.9;p.minutesMod=1.4;
for(const k of Object.keys(p.attrs))p.attrs[k]=70;
Math.random=()=>.999;CS.advance(p);
/* آخر فترة في الموسم لازم تطّلع كارت قرار قبل التقرير حتى لو رمية 0.62 خابت —
   الموسم مبيعديش من غير قرار. على شجرة v259 كان بيطّلع 'report' على طول. */
assert.equal(CS.node(p).kind,'decision','advance at the last period must render a decision card before the report');
CS.choose(p,0);assert.equal(CS.node(p).kind,'report');
assert.equal(CS.storyPreview(p).chapter.id,'mentor');
p.pending={kind:'period'};p.period=1;const prior=p.attrs.pos;assert(CS.chooseStory(p,'study'));assert(p.attrs.pos>prior);
p.stories.pending.push({id:'room',why:'trust',season:p.season,club:{...p.club}});p.club.idx++;
assert(!CS.storyPreview(p).chapter);
console.log('PASS risky post opens a media story, choice changes room trust, one story choice per period, eligible youth gets a mentor, stale club story disappears');

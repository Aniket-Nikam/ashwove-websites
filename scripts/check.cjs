const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),pub=path.join(root,'apps/side-a/public');
new vm.Script(fs.readFileSync(path.join(pub,'app.js'),'utf8'));
const html=fs.readFileSync(path.join(pub,'index.html'),'utf8');
for(const m of html.matchAll(/(?:src|href)="(assets[/][^"?#]+|[^"/]+\.(?:css|js))"/g))assert(fs.existsSync(path.join(pub,m[1])),m[1]);
assert.equal((html.match(/data-record=/g)||[]).length,3);
assert(!html.includes('Independent finds'));assert(!html.includes('<audio'));
for(const f of ['theme/little-rill/functions.php','theme/little-rill/patterns/home.php','scripts/seed.php','mu-plugins/local-isolation.php'])assert(fs.existsSync(path.join(root,'apps/little-rill',f)),f);
console.log('PASS: JavaScript syntax, local entry assets, three-record shelf and WordPress source structure.');

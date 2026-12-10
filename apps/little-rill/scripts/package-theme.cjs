// Explicit release artifact only; does not deploy, copy a database or start services.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const theme=path.resolve(__dirname,'../theme/little-rill');
const destination=process.argv[2];
assert(destination && /\.tar\.gz$/.test(destination),'Provide a new .tar.gz output path outside the theme');
const output=path.resolve(destination);
assert(!output.startsWith(theme+path.sep),'Output must be outside the theme');
assert(!fs.existsSync(output),'Refuse to overwrite an existing artifact');
let bytes=0,excluded=0;
function inspect(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory())inspect(file);else if(item.name.endsWith('-master.png'))excluded+=fs.statSync(file).size;else {bytes+=fs.statSync(file).size;if(/\.(php|css|js)$/.test(file))assert(!/["'(][^"'()\s]*-master\.png/.test(fs.readFileSync(file,'utf8')),'Runtime references a master: '+file);}}}
inspect(theme);fs.mkdirSync(path.dirname(output),{recursive:true});
cp.execFileSync('tar',['-czf',output,'--exclude=*-master.png','-C',path.dirname(theme),'little-rill']);
const entries=cp.execFileSync('tar',['-tzf',output],{encoding:'utf8'});
assert(!entries.includes('-master.png'));assert(entries.includes('little-rill/assets/images/garden-play-bank-dry.webp'));
console.log(JSON.stringify({runtimeThemeBytes:bytes,excludedSourceBytes:excluded,archiveBytes:fs.statSync(output).size,mastersPreserved:true,artifact:output},null,2));

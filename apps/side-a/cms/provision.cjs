// Explicit local bootstrap from an authorized private snapshot. Never imports into populated data.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),zlib=require('node:zlib');
const args=Object.fromEntries(process.argv.slice(2).map(value=>{const at=value.indexOf('=');return [value.slice(2,at),value.slice(at+1)];}));
const run=(argv,input)=>{const r=cp.spawnSync('docker',argv,{input,maxBuffer:256*1024*1024});if(r.status!==0)throw Error(r.stderr.toString());return r.stdout;};
const compose=(...argv)=>run(['compose','-f',path.join(__dirname,'compose.yaml'),...argv]);
(async()=>{
  for(const name of ['database','content','db-password-file','db-root-password-file'])if(!args[name]||!fs.existsSync(args[name]))throw Error('Provide all four authorized private input paths; see cms/README.md.');
  const secretDir=path.join(__dirname,'secrets');fs.mkdirSync(secretDir,{recursive:true});
  for(const [source,target]of [['db-password-file','db_password.txt'],['db-root-password-file','db_root_password.txt']]){const file=path.join(secretDir,target);if(!fs.existsSync(file))fs.copyFileSync(args[source],file);}
  compose('up','-d','--wait','db');
  const db='ash-side-a-cms-db-1',wp='ash-side-a-cms-wordpress-1';
  const count=+run(['exec',db,'sh','-c','mariadb -N -uroot --password="$(cat /run/secrets/db_root_password)" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=\'side_a\'"']).toString().trim();
  if(count)throw Error('Refusing import: side_a already contains tables. Use normal compose startup; preserve existing work.');
  const sql=zlib.gunzipSync(fs.readFileSync(args.database));
  if(/(?:CREATE|DROP)\s+DATABASE|^USE\s/mi.test(sql.toString()))throw Error('Use a single-schema snapshot without database creation/switch commands.');
  run(['exec','-i',db,'sh','-c','exec mariadb -uroot --password="$(cat /run/secrets/db_root_password)" side_a'],sql);
  compose('up','-d','--wait','wordpress');
  for(let i=0;i<30;i++){try{run(['exec',wp,'test','-f','/var/www/html/wp-config.php']);break;}catch{await new Promise(resolve=>setTimeout(resolve,500));}}
  const archive=fs.readFileSync(args.content),members=run(['exec','-i',wp,'tar','-tzf','-'],archive).toString().trim().split('\n');
  if(members.some(name=>!name.startsWith('wp-content/')||name.split('/').includes('..')))throw Error('Archive must contain only wp-content paths.');
  run(['exec','-i',wp,'tar','-xzf','-','-C','/var/www/html'],archive);
  run(['cp',path.join(__dirname,'../content/records.json'),wp+':/tmp/sa-records.json']);
  run(['cp',path.join(__dirname,'seed.php'),wp+':/tmp/sa-seed.php']);
  console.log(run(['exec',wp,'php','/tmp/sa-seed.php']).toString());
})().catch(error=>{console.error(error.message);process.exitCode=1;});

const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(__dirname,'..');
require('esbuild').buildSync({entryPoints:[path.join(root,'src/cloud.js')],bundle:true,minify:true,format:'iife',platform:'browser',target:['es2020'],outfile:path.join(root,'cloud.bundle.js'),legalComments:'linked'});
const output=path.join(root,'dist');
fs.mkdirSync(output,{recursive:true});
for(const file of ['index.html','style.css','refresh.css','auth.css','polish.css','app.js','progress.js','pwa.js','auth.js','config.js','cloud.bundle.js','sw.js','manifest.webmanifest']){
  fs.copyFileSync(path.join(root,file),path.join(output,file));
}
fs.cpSync(path.join(root,'icons'),path.join(output,'icons'),{recursive:true});
if(fs.existsSync(path.join(root,'cloud.bundle.js.LEGAL.txt')))fs.copyFileSync(path.join(root,'cloud.bundle.js.LEGAL.txt'),path.join(output,'cloud.bundle.js.LEGAL.txt'));
const notices=[];
for(const scope of ['@supabase','@standard-schema']){
  const scopePath=path.join(root,'node_modules',scope);if(!fs.existsSync(scopePath))continue;
  for(const pkg of fs.readdirSync(scopePath))for(const file of ['LICENSE','LICENSE.md','LICENSE.txt']){
    const license=path.join(scopePath,pkg,file);
    if(fs.existsSync(license))notices.push(`\n${scope}/${pkg}\n${fs.readFileSync(license,'utf8')}`);
  }
}
fs.writeFileSync(path.join(root,'THIRD_PARTY_NOTICES.txt'),notices.join('\n'));
fs.copyFileSync(path.join(root,'THIRD_PARTY_NOTICES.txt'),path.join(output,'THIRD_PARTY_NOTICES.txt'));
console.log('Static PWA built in dist/');

import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, copyFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';
const repo = 'https://github.com/macg4dave/TillyOS';
const root = path.resolve('.upstream');
const base = '/TillyOS-Website';
await rm(root,{recursive:true,force:true});
execFileSync('git',['clone','--depth','1','--filter=blob:none','--sparse',repo+'.git',root],{stdio:'inherit'});
execFileSync('git',['-C',root,'sparse-checkout','set','docs','images','themes','.github'],{stdio:'inherit'});
const commit = execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const mapping = {
 'docs/DOWNLOAD.md':'download','docs/WHATS-NEW.md':'whats-new','docs/FEATURES.md':'features',
 'docs/DEVICES.md':'devices','docs/devices/MAGNETON.md':'devices/magneton','docs/INSTALL.md':'install',
 'docs/FAQ.md':'faq','.github/SUPPORT.md':'support','HARDWARE.md':'hardware','docs/APPS.md':'apps',
 'docs/SHELLMATE.md':'shellmate','docs/BRANDING.md':'branding','docs/DEVELOPMENT.md':'development',
 'docs/DEBIAN-INSTALLER.md':'debian-installer','TESTING.md':'testing','CONTRIBUTING.md':'contributing',
 'docs/RELEASING.md':'releasing','docs/RUST.md':'rust','docs/SLINT.md':'slint',
 'docs/MAGNETON-KERNEL-RELEASE.md':'magneton-kernel-release','docs/REPOSITORY-SETTINGS.md':'repository-settings',
 'ROADMAP.md':'roadmap','CHANGELOG.md':'changelog'
};
const dest='src/content/docs';
await rm(dest,{recursive:true,force:true});
await mkdir(dest,{recursive:true});
await mkdir('public/art',{recursive:true});
await mkdir('src/assets/upstream',{recursive:true});
await mkdir('src/data',{recursive:true});
const artwork = {
 'images/icons/tillyos-lavender.svg':'icon.svg',
 'images/wallpapers/tillyos-light.svg':'wallpaper-light.svg',
 'images/wallpapers/tillyos-dark.svg':'wallpaper-dark.svg',
 'images/mascot/together/sitting.png':'ruby-dusty.png',
 'images/banners/tillyos-social-preview.png':'social.png'
};
for(const [src,file] of Object.entries(artwork)) await copyFile(path.join(root,src),path.join('public/art',file));
// Abstract theme wallpapers are small SVGs and are served as they are.
const wallpapers = {
 light:['iris','peach','rose','lagoon','porcelain','glass'],
 dark:['amethyst','ember','mulberry','abyss','eclipse','flow']
};
await rm('public/art/wallpapers',{recursive:true,force:true});
await mkdir('public/art/wallpapers',{recursive:true});
for(const [mode,names] of Object.entries(wallpapers)) for(const name of names)
 await copyFile(path.join(root,'themes',mode,'background','tillyos-'+name+'.svg'),path.join('public/art/wallpapers',name+'.svg'));
// Mascot and illustrated PNGs are large; Astro resizes them to WebP at build time.
const illustrations = {
 'images/mascot/together/standing.png':'ruby-dusty-standing.png',
 'images/mascot/together/lap.png':'ruby-dusty-lap.png',
 'images/mascot/together/petting.png':'ruby-dusty-petting.png',
 'images/mascot/together/sitting.png':'ruby-dusty-sitting.png',
 'images/mascot/dusty/box.png':'dusty-box.png',
 'images/mascot/dusty/plant.png':'dusty-plant.png',
 'themes/light/background/ruby-and-dusty-laptop-light.png':'scene-laptop.png',
 'themes/light/background/ruby-and-dusty-desk.png':'scene-desk.png',
 'themes/dark/background/ruby-and-dusty-pc-build.png':'scene-pc-build.png',
 'themes/dark/background/ruby-and-dusty-moon.png':'scene-moon.png'
};
await rm('src/assets/upstream/art',{recursive:true,force:true});
await mkdir('src/assets/upstream/art',{recursive:true});
for(const [src,file] of Object.entries(illustrations)) await copyFile(path.join(root,src),path.join('src/assets/upstream/art',file));
for(const mode of ['light','dark']) await copyFile(path.join(root,'images/logos/tillyos-'+mode+'.svg'),'src/assets/upstream/logo-'+mode+'.svg');
function link(source, raw){
 if (/^(?:https?:|mailto:|#|data:)/i.test(raw)) {
   const prefix=repo+'/blob/main/';
   if(raw.startsWith(prefix)) return link(source,'/'+raw.slice(prefix.length));
   return raw;
 }
 const [target,...fragments]=raw.split('#');
 const suffix=fragments.length?'#'+fragments.join('#'):'';
 const resolved=path.posix.normalize(target.startsWith('/')?target.slice(1):path.posix.join(path.posix.dirname(source),target));
 if(resolved.toLowerCase()==='readme.md'){
   if(suffix==='#create-your-installation-usb')return base+'/docs/create-usb/';
   return suffix?repo+'/blob/'+commit+'/'+resolved+suffix:base+'/';
 }
 if(mapping[resolved])return base+'/docs/'+mapping[resolved]+'/'+suffix;
 if(artwork[resolved])return base+'/art/'+artwork[resolved]+suffix;
 if(/\.(svg|png|jpe?g|webp|gif)$/i.test(resolved))return 'https://raw.githubusercontent.com/macg4dave/TillyOS/'+commit+'/'+resolved+suffix;
 return repo+'/blob/'+commit+'/'+resolved+suffix;
}
async function importDoc(source,slug,md,title){
 // Starlight already provides navigation; remove the repeated GitHub link bar.
 md=md.replace(/^\[Home\]\([^\n]*\)(?:[ \t]*·[ \t]*\[[^\n]+\]\([^\n]+\))+[ \t]*\r?\n/m,'');
 // Rewrite relative links outside fenced code blocks; preserve examples.
 md=md.split(/(^```[^\n]*\n[\s\S]*?^```[^\n]*$)/m).map((part,i)=>i%2?part:part.replace(/(\]\()([^\s)]+)(\))/g,(_,a,url,z)=>a+link(source,url)+z).replace(/((?:href|src)=")([^"]+)(")/g,(_,a,url,z)=>a+link(source,url)+z)).join('');
 // GitHub alert syntax to Starlight admonitions.
 md=md.replace(/^> \[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\r?\n((?:>[^\n]*\n?)*)/gm,(_,kind,body)=>':::'+({NOTE:'note',TIP:'tip',IMPORTANT:'note',WARNING:'caution',CAUTION:'danger'}[kind])+'\n'+body.replace(/^> ?/gm,'').trimEnd()+'\n:::\n');
 // GitHub expandable FAQ HTML is retained by Markdown rendering.
 const out=path.join(dest,'docs',slug+'.md');
 await mkdir(path.dirname(out),{recursive:true});
 await writeFile(out,'---\ntitle: '+JSON.stringify(title)+'\neditUrl: '+JSON.stringify(repo+'/edit/main/'+source)+'\n---\n\n'+md);
}
for(const [source,slug] of Object.entries(mapping)){
 const md=await readFile(path.join(root,source),'utf8');
 const title=md.match(/^# (.+)$/m)?.[1]||slug;
 await importDoc(source,slug,md.replace(/^# .+\r?\n/,''),title);
}
// Use the upstream README's USB instructions as the single source of truth.
const readme=await readFile(path.join(root,'readme.md'),'utf8');
const usbHeading=/^## Create your installation USB\r?\n/m;
const usbStart=usbHeading.exec(readme);
if(usbStart){
 const rest=readme.slice(usbStart.index+usbStart[0].length);
 const next=rest.search(/^## /m);
 const usb=next===-1?rest:rest.slice(0,next);
 await importDoc('readme.md','create-usb',usb.trim()+'\n','Create your installation USB');
}else{
 // Keep the site available if the upstream heading changes.
 await importDoc('readme.md','create-usb','See the [USB instructions on GitHub]('+repo+'/blob/'+commit+'/readme.md).\n','Create your installation USB');
}
await copyFile(path.join(root,'LICENSE.md'),'public/art/UPSTREAM-LICENSE.txt');
let releases=[];
try {
 const response=await fetch('https://api.github.com/repos/macg4dave/TillyOS/releases?per_page=30',{headers:{Accept:'application/vnd.github+json','User-Agent':'TillyOS-Website',...(process.env.GH_TOKEN?{Authorization:'Bearer '+process.env.GH_TOKEN}:{})}});
 if(!response.ok)throw Error('GitHub API '+response.status);
 const data=await response.json();
 if(!Array.isArray(data))throw Error('Unexpected release response');
 releases=data.filter(r=>!r.draft).map(r=>({tag:r.tag_name,title:r.name||r.tag_name,prerelease:r.prerelease,date:r.published_at,url:r.html_url,assets:r.assets.map(a=>({name:a.name,size:a.size,url:a.browser_download_url}))}));
} catch(e){console.warn('Release metadata unavailable; linking to GitHub instead:',e.message);}
await writeFile('src/data/releases.json',JSON.stringify({commit,releases},null,2));
console.log('Synced TillyOS documentation at '+commit);

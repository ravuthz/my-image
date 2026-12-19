import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync as run} from 'node:child_process'
import {parseArgs} from 'node:util'
const fields='base out text box count font size color style gsap'.split(' ')
const {values:o}=parseArgs({options:Object.fromEntries(fields.map(k=>[k,{type:'string'}]))})
const presets=[
 ['Moul-Regular.ttf','#fff58b,#ffe400,#ffae00','raised'],
 ['Koulen-Regular.ttf','#ffffff,#ffedc4','outline'],
 ['KhmerOSDangrek.ttf','#fff8fc,#ff97b6','raised'],
 ['KhmerOSMoulpali.ttf','#eeffff,#58efd1','outline'],
 ['KhmerOSNew-Bold.ttf','#fffef5,#ffc35c','shadow'],
 ['KhmerOSBattambang-Bold.ttf','#ffffff,#91dfff','outline'],
 ['KhmerOSBassac.ttf','#fff4ca,#ff9664','raised'],
 ['KhmerOSContent-Bold.ttf','#ffffff,#dfbaff','shadow'],
 ['KhmerOSMoul.ttf','#fffbd3,#dfff7c','outline']
]
const n=Number(o.count??presets.length)
if(!o.base||!o.out||!o.text?.trim()||/[\r\n]/.test(o.text)||!Number.isInteger(n)||n<1)
 throw Error('Use --base clean.png --out new-folder --text "one line" [--count 9]')
const [w,h]=run('magick',['identify','-format','%w %h',path.resolve(o.base)],{encoding:'utf8'}).split(' ').map(Number)
const box=o.box?o.box.split(',').map(Number):[w*.05,h*.3,w*.9,h*.4]
const [x,y,bw,bh]=box
if(box.length!==4||!box.every(Number.isFinite)||x<0||y<0||bw<=0||bh<=0||x+bw>w||y+bh>h)throw Error('Box must be x,y,width,height inside the image')
const size=o.size===undefined?null:Number(o.size)
if(size!==null&&(!Number.isFinite(size)||size<=0))throw Error('Invalid pixel size')
const fonts=path.join(os.homedir(),'Library/Fonts')
const variants=Array.from({length:n},(_,i)=>{
 const [file,palette,effect]=presets[i%presets.length]
 const font=o.font?path.resolve(o.font):path.join(fonts,file)
 const style=o.style??effect, colors=(o.color??palette).split(',')
 if(!['raised','outline','shadow','flat'].includes(style)||!colors.every(c=>/^#[0-9a-f]{6}$/i.test(c)))throw Error('Invalid style or hex colors')
 const charset=run('fc-query',['--format=%{charset}',font],{encoding:'utf8'}).trim().split(/\s+/).map(s=>s.split('-').map(v=>parseInt(v,16)))
 for(const ch of o.text){
  const cp=ch.codePointAt(0)
  if(cp>=0x1780&&cp<=0x17ff&&!charset.some(([a,b=a])=>cp>=a&&cp<=b))throw Error(font+' lacks '+ch)
 }
 return {font,colors,style,scale:size?1:[1,.96,.98,.94,.97,.99,.95,.93,.92][i%presets.length]*Math.pow(.93,Math.floor(i/presets.length))}
})
let gsap=o.gsap
if(!gsap){
 const dir=path.join(run('npm',['root','-g'],{encoding:'utf8'}).trim(),'hyperframes/dist/vendor/npm')
 gsap=path.join(dir,fs.readdirSync(dir).filter(f=>f.startsWith('gsap@')).sort().at(-1),'dist/gsap.min.js')
}
const base=path.resolve(o.base),out=path.resolve(o.out);gsap=path.resolve(gsap)
fs.mkdirSync(out)
process.chdir(out)
fs.mkdirSync('assets/fonts',{recursive:true})
fs.writeFileSync('.gitignore','node_modules/\n.env*\n*.log\n.DS_Store\n.hyperframes/\nrenders/\ndist/\n.vscode/\n*.mp4\n')
fs.copyFileSync(gsap,'assets/gsap.js')
run('magick',[base,'assets/base.png'])
const faces=variants.map(({font},i)=>{
 const local='assets/fonts/f'+i+path.extname(font)
 fs.copyFileSync(font,local)
 return '@font-face{font-family:f'+i+';src:url('+local+')}'
}).join('\n')
const config=JSON.stringify({text:o.text,box,size,variants},null,2)
fs.writeFileSync('samples.json',config)
function compose({text,box,size,variants}){
 const [x,y,w,h]=box
 const tl=gsap.timeline({paused:true})
 const jobs=variants.map(({colors,style,scale},i)=>{
  const el=document.getElementById('label'+i)
  tl.set(el,{opacity:1},i).set(el,{opacity:0},i+1)
  return document.fonts.load('100px f'+i).then(()=>{
   const c=el.getContext('2d')
   c.scale(2,2)
   c.font='100px f'+i
   const m=c.measureText(text)
   const fit=100*Math.min(w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
   c.font=(size??fit*scale)+'px f'+i
   const a=c.measureText(text)
   const left=x+(w+a.actualBoundingBoxLeft-a.actualBoundingBoxRight)/2
   const top=y+(h+a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2
   const fill=c.createLinearGradient(0,top-a.actualBoundingBoxAscent,0,top+a.actualBoundingBoxDescent)
   colors.forEach((v,j)=>fill.addColorStop(j/Math.max(1,colors.length-1),v))
   const d=Math.max(.5,Math.min(h,size??fit)/30)
   c.lineJoin='round'
   if(style!=='flat'){
    c.shadowColor='#220900dd';c.shadowBlur=d*3;c.shadowOffsetY=d*2
    c.strokeStyle='#451506';c.lineWidth=style==='outline'?d*1.4:d*.55
    c.strokeText(text,left,top+(style==='raised'?d:0))
    c.shadowColor='transparent'
   }
   if(style==='raised'){
    c.fillStyle='#ae410b'
    for(let k=d;k>0;k-=.5)c.fillText(text,left,top+k)
    c.strokeStyle='#fffad5';c.lineWidth=d*.5;c.strokeText(text,left,top-.5)
   }
   c.fillStyle=fill;c.fillText(text,left,top)
  })
 })
 window.__timelines={samples:tl}
}
const layers=variants.map((_,i)=>'<canvas id="label'+i+'" width="'+2*w+'" height="'+2*h+'"></canvas>').join('\n')
fs.writeFileSync('index.html',`<!doctype html><html><head><meta charset="utf-8"><style>
${faces}
body{margin:0}img,canvas{position:absolute;inset:0;width:${w}px;height:${h}px}canvas{opacity:0}
</style></head><body>
<div data-composition-id="samples" data-width="${w}" data-height="${h}" data-start="0" data-duration="${n}">
<img src="assets/base.png">
${layers}
</div><script src="assets/gsap.js"></script><script>
(${compose})(${config.replaceAll('<','\\u003c')})
</script></body></html>`)
const hf=(...args)=>run('hyperframes',args,{stdio:'inherit'})
hf('check','--json')
hf('snapshot','--at',variants.map((_,i)=>i+.5).join(','),'--keep','--no-end','-o','renders')
const results=variants.map((_,i)=>{
 const name='sample-'+(i+1)+'.png'
 fs.copyFileSync('renders/at-'+(i+.5)+'s.png',name)
 return name
})
const tiles=results.flatMap((name,i)=>['-label',String(i+1),name])
run('magick',['montage','-font',path.join(fonts,'KhmerOSNew-Bold.ttf'),'-pointsize','24','-fill','#28211a',...tiles,'-tile',Math.min(3,n)+'x'+Math.ceil(n/3),'-geometry','480x480+8+8','-background','#ffffff','-quality','94','preview.jpg'])
console.log(out)

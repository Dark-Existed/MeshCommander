import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import path from 'node:path'
const tmp = fs.mkdtempSync(path.resolve('.cache/smoke-'))
const app = tmp+'/MeshCommander.app'
function run(command,args) {
  const p=spawnSync(command,args,{stdio:'inherit',timeout:30000})
  if(p.status!==0) throw p.error || Error(command+' failed')
}
try {
  run('cp',['-cR','dist/MeshCommander.app',app])
  const root=app+'/Contents/Resources/app.nw/'
  const report=tmp+'/result'
  const html=fs.readFileSync(root+'index.html','utf8')
  const probe=`<script>
  const failures=[]
  window.addEventListener('error',e=>failures.push(e.message || e.target.src || 'resource'),true)
  window.addEventListener('load',()=>setTimeout(()=>{
    let result
    try {
      if (!nw.Window.get().menu) throw Error('missing menu')
      if (!computerlist.length) {
        addComputer()
        if (xxdialogMode!=4) throw Error('dialog unavailable')
        d4name.value='MacSmoke'
        d4hostname.value='mac-smoke.invalid'
        addComputerButton()
        result='added'
      } else if(computerlist[0].name==='MacSmoke') result='restored'
    } catch(e){ failures.push(e.stack) }
    setTimeout(()=>{
    require('fs').writeFileSync(${JSON.stringify(report)},JSON.stringify({result,failures,version:window.version}))
    nw.App.quit()
    },900)
  },700))
  </script>`
  fs.writeFileSync(root+'index.html',html.replace('<head>','<head>'+probe))
  run('codesign',['--force','--sign','-',app])
  for(const expected of ['added','restored']){
    run(app+'/Contents/MacOS/nwjs',['--user-data-dir='+tmp+'/profile'])
    const data=JSON.parse(fs.readFileSync(report))
    console.log(data)
    if(data.result!==expected || data.failures.length) throw Error('Smoke test failed')
  }
} finally {fs.rmSync(tmp,{recursive:true,force:true})}

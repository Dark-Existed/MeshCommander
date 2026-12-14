import fs from 'node:fs'
import vm from 'node:vm'
const out = process.argv[2]
const read = file => fs.readFileSync('upstream/' + file, 'utf8')
const write = (file, data) => fs.writeFileSync(out + '/' + file, data)
// The final string list in the .NET compiler configuration is the FullSite preset.
const preset = read('websitecompiler/NodeWebkit-Commander.wcc').split('FullSite').at(-1)
const features = new Set(preset.match(/[A-Za-z][A-Za-z0-9-]{3,}/g))
for (const key of ['Mode-NodeWebkit','ComputerSelector','Look-Commander','Desktop','IDER'])
  if (!features.has(key)) throw Error('Missing feature ' + key)
function compile(file) {
  const stack = []
  const result = read(file).split(/\r?\n/).filter(line => {
    const marker = line.match(/###(BEGIN|END)###\{([^}]+)\}/)
    if (!marker) return stack.every(Boolean)
    const [, op, key] = marker
    if (op === 'BEGIN') stack.push(key.startsWith('!') ? !features.has(key.slice(1)) : features.has(key))
    else if (!stack.length) throw Error(file + ' unmatched ' + key)
    else stack.pop()
    return false
  }).join('\n')
  if (stack.length) throw Error(file + ' unclosed block')
  return result
}
fs.mkdirSync(out,{recursive:true})
for (const file of ['images','images-commander','scriptblocks.txt','trustedCA','LICENSE','favicon.png','mesh256.png'])
  fs.cpSync('upstream/'+file,out+'/'+file,{recursive:true})
// The script function table references functions declared by the main page.
const html = compile('index.html').replace(
  /<script [^>]*src="(amt-script-[^"]+.js)"><\/script>/,
  (_, file) => '').replace('        startup();', () =>
    compile('amt-script-0.2.0.js') + '\n        startup();')
  // Node 26 requires explicit key and IV. Both come from the existing
  // random prefix in this app's separate local storage profile.
  .replace(/crypto\.create(Cipher|Decipher)\('aes-256-ctr', k\)/g,
    "crypto.create$1iv('aes-256-ctr', Buffer.from(k.slice(0,64),'hex'), Buffer.from(k.slice(64,96),'hex'))")
for (const [,file] of html.matchAll(/<(?:script|link) [^>]*?(?:src|href)="([^"]+\.(?:js|css))"/g)) {
  const src = compile(file)
  if (file.endsWith('.js')) new vm.Script(src,{filename:file})
  if (file.includes('/')) fs.mkdirSync(out+'/'+file.split('/')[0],{recursive:true})
  write(file,src)
}
for (const [,src] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)) new vm.Script(src)
write('index.html',html)
const version = html.match(/var version = '([\d.]+)'/)[1]
write('package.json',JSON.stringify({name:'MeshCommanderMac',version, main:'index.html',
  window:{...JSON.parse(read('package.json')).window,width:1160,height:800}}))
console.log(version)

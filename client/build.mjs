import {build} from 'esbuild'
import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
if(!process.argv.includes('--js-only')){
  execFileSync('blood',['build','friends','--target','wasm32-unknown-unknown','--emit','cdylib','-o','../../docs/core.wasm'],{cwd:'client/core',stdio:'inherit'})
}
await build({entryPoints:['client/app.js'],bundle:true,minify:true,format:'esm',target:'es2022',outfile:'docs/app.js',legalComments:'eof'})
const licenses=['trystero','@trystero-p2p/core','@trystero-p2p/nostr','@noble/secp256k1'].map(p=>p+'\n'+readFileSync('node_modules/'+p+'/LICENSE','utf8'))
licenses.push('Blood\n'+readFileSync('notices/LICENSE','utf8'), readFileSync('notices/THIRD-PARTY-NOTICES.md','utf8'),readFileSync('notices/UNICODE-LICENSE.txt','utf8'))
writeFileSync('docs/licenses.txt',licenses.join('\n\n'))

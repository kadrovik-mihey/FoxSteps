import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
mkdirSync('docs',{recursive:true})
cpSync('public','docs',{recursive:true})
cpSync('vps/LICENSES.txt','docs/LICENSES.txt')
writeFileSync('docs/.nojekyll','')
writeFileSync('docs/style.css',readFileSync('app/globals.css','utf8').replaceAll('url(/','url(./'))
await build({entryPoints:['pages/entry.tsx'],bundle:true,minify:true,jsx:'automatic',outfile:'docs/app.js',define:{'process.env.NODE_ENV':'"production"','process.env.NEXT_PUBLIC_FOX_PAGES':'"1"'}})
const version=file=>file+'?v='+createHash('sha256').update(readFileSync('docs/'+file)).digest('hex').slice(0,12)
writeFileSync('docs/index.html',readFileSync('vps/public/index.html','utf8').replaceAll('="/','="./').replace('./app.js',version('./app.js')).replace('./style.css',version('./style.css')).replace('<body>','<body><noscript>Включи JavaScript для запуска FoxSteps.</noscript>'))

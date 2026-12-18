import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const result=await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false})
const template=readFileSync('src/template.html','utf8')
writeFileSync('index.html',template.replace('<script src=game.js>',()=>'<script>'+result.outputFiles[0].text))

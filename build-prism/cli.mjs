import {readFileSync} from 'node:fs'
import {analyze} from './graph.mjs'
try {
  const tasks=JSON.parse(readFileSync(process.argv[2]||0,'utf8'))
  console.log(JSON.stringify(analyze(tasks),null,2))
} catch(e) {
  console.error(e.message)
  process.exitCode=1
}

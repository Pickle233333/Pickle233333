import {readFileSync} from 'node:fs'
import {check} from './check.mjs'
try{
  const report=check(JSON.parse(readFileSync(process.argv[2]||0,'utf8')))
  console.log(JSON.stringify(report,null,2))
  process.exitCode=report.issues.length ? 1 : 0
}catch(err){console.error(err.message);process.exitCode=2}

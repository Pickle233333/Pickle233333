import {render} from './cli.mjs'
import {writeFile} from 'node:fs/promises'
const files=[
 ['Release/Prism-macos.zip',8239422,'Archive',1],
 ['Studio/Forest.wav',29160484,'Media',2],
 ['Design/Northstar.svg',2048,'Media'],
 ['Snapshots/Prism-macos.zip',8239422,'Archive',1],
 ['Experiments/Atlas.apk',14400248,'Android'],
 ['Studio/Field/Forest-take-2.wav',29160484,'Media',2],
 ['Notes/Project notes.md',1904,'Notes'],
 ['Archive/Launch.mp4',78048824,'Media']
].map(([name,size,kind,match],i)=>({name,size,kind,match,time:Date.UTC(2026,5,21-i)}))
await writeFile(new URL('index.html',import.meta.url),await render({files,sets:2,bytes:37399906,skipped:[]},true))

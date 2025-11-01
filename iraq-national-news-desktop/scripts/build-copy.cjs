
const fs = require('fs'); const path = require('path')
const src = path.join(__dirname, '..', 'dist', 'renderer')
const dest = path.join(__dirname, '..', 'dist', 'electron', 'renderer')
fs.mkdirSync(dest, { recursive: true })
for (const f of fs.readdirSync(src)) {
  fs.cpSync(path.join(src,f), path.join(dest,f), { recursive: true })
}
console.log('Renderer copied.')

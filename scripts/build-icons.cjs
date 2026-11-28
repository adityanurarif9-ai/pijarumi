const sharp = require('sharp');
const path = require('node:path');
const fs = require('node:fs/promises');
const root = path.resolve(__dirname, '..');
async function main() {
  const source = await fs.readFile(path.join(root, 'icons/icon.svg'));
  for (const [size, name] of [[192,'icon-192.png'],[512,'icon-512.png'],[180,'apple-touch-icon.png']]) {
    await sharp(source).resize(size,size).png().toFile(path.join(root,'icons',name));
  }
  // Keep every meaningful mark inside the central safe zone of a maskable icon.
  const inset = await sharp(source).resize(400,400).png().toBuffer();
  await sharp({create:{width:512,height:512,channels:4,background:'#342550'}}).composite([{input:inset,left:56,top:56}]).png().toFile(path.join(root,'icons/maskable-512.png'));
}
main().catch(error=>{console.error(error);process.exitCode=1;});

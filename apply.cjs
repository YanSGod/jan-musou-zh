'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { brotliDecompressSync } = require('node:zlib')
const decode = require('./decode.cjs')
const pack = require('./pack.cjs')
const blocks = require('./blocks.json')
const source = 'd23eb264aa48697bc2a917a09370a4a6afcc4927fc8e1f5604b25ae478e0e929'
const target = 'ebaee484027fdef105225ceee9bfb8beec2e4b4a8bfc4cb696af74cb92683301'
const hash = data => crypto.createHash('sha256').update(data).digest('hex')

function apply(input, output = 'ULJM05136-zh.iso') {
  if (!input) throw Error('用法  node apply.cjs "0660.iso" [输出文件.iso]')
  if (fs.existsSync(output)) throw Error('输出文件已存在，请另选文件名')
  if (fs.statSync(input).size !== 630585344) throw Error('镜像大小不匹配')
  const image = fs.readFileSync(input)
  if (hash(image) !== source) throw Error('输入校验失败，请使用 README 所列的 日版原盘')
  const diff = brotliDecompressSync(fs.readFileSync(path.join(__dirname, 'changes.br')), {
    maxOutputLength: blocks.reduce((sum, row) => sum + row[3], 0)
  })
  let pos = 0
  for (const [offset, size, compressed, length] of blocks) {
    const segment = image.subarray(offset, offset + size)
    const data = compressed ? decode(segment) : segment
    if (data.length !== length || pos + length > diff.length) throw Error('数据块长度不符')
    for (let i = 0; i < length; i++) data[i] ^= diff[pos++]
    if (compressed) {
      const rebuilt = pack(data, segment)
      if (rebuilt.length > size) throw Error('压缩数据超出空间')
      segment.fill(0)
      segment.set(rebuilt)
      segment.writeUInt32LE(size, 12)
    }
  }
  if (pos !== diff.length || hash(image) !== target) throw Error('输出校验失败，未写入文件')
  fs.writeFileSync(output, image, { flag: 'wx' })
  console.log('校验通过', output, target)
}

try { apply(...process.argv.slice(2)) }
catch (err) { console.error(err.message); process.exitCode = 1 }

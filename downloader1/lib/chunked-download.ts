import { createReadStream, createWriteStream } from 'fs'
import { pipeline } from 'stream/promises'
import { createHash } from 'crypto'

interface ChunkConfig {
  offset: number
  size: number
  outputPath: string
}

export class ChunkedDownloader {
  async downloadChunk(
    sourceStream: NodeJS.ReadableStream,
    config: ChunkConfig
  ): Promise<{ hash: string; bytesWritten: number }> {
    return new Promise((resolve, reject) => {
      const hash = createHash('sha256')
      let bytesWritten = 0
      let bytesRead = 0

      const writeStream = createWriteStream(config.outputPath, {
        flags: 'a',
      })

      sourceStream.on('data', (chunk) => {
        bytesRead += chunk.length

        // Only write chunks within the range
        if (bytesRead > config.offset && bytesRead <= config.offset + config.size) {
          const startInChunk = Math.max(0, config.offset - (bytesRead - chunk.length))
          const endInChunk = Math.min(chunk.length, config.offset + config.size - (bytesRead - chunk.length))

          if (startInChunk < endInChunk) {
            const toWrite = chunk.slice(startInChunk, endInChunk)
            hash.update(toWrite)
            bytesWritten += toWrite.length
            writeStream.write(toWrite)
          }
        }

        // Stop reading if we've read enough
        if (bytesRead >= config.offset + config.size) {
          sourceStream.destroy()
        }
      })

      sourceStream.on('error', reject)

      writeStream.on('finish', () => {
        resolve({
          hash: hash.digest('hex'),
          bytesWritten,
        })
      })

      writeStream.on('error', reject)
    })
  }

  async verifyChunkIntegrity(
    filePath: string,
    offset: number,
    size: number,
    expectedHash: string
  ): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const hash = createHash('sha256')
      const readStream = createReadStream(filePath, { start: offset, end: offset + size - 1 })

      readStream.on('data', (chunk) => {
        hash.update(chunk)
      })

      readStream.on('end', () => {
        resolve(hash.digest('hex') === expectedHash)
      })

      readStream.on('error', reject)
    })
  }
}

export const chunkedDownloader = new ChunkedDownloader()

import path from 'node:path'
import process from 'node:process'

import consola from 'consola'
import fs from 'fs-extra'
import { tocSheetId } from '~~/config'
import { collectionTOC, config, spreadsheetToken } from './config'

import { convertCSVToJSON, getCSVFilePath, sleep } from './utils'

/**
 * Download all dataset CSV files
 */
async function downloadAllCSV(downloadCSV: typeof import('@yunlefun/feishu').downloadCSV) {
  for (const collection of collectionTOC) {
    const csvFilePath = getCSVFilePath(collection.id)
    const sub_id = collection.sheet_id
    if (sub_id) {
      await downloadCSV({
        token: spreadsheetToken,
        sub_id,
        csvFilePath,
      })
    }
    else {
      consola.warn(`Skip downloading ${collection.name} ...`)
    }
  }
}

export async function main() {
  const branch = process.env.CF_PAGES_BRANCH?.trim()
  const isPreview = process.env.CF_PAGES === '1' && branch && branch !== 'main'
  if (isPreview && !process.env.FEISHU_APP_ID && !process.env.FEISHU_APP_SECRET) {
    consola.info('Pages preview: converting the checked-in CSV files without syncing Feishu.')
    return
  }

  // The Feishu client validates its credentials at import time.
  const { downloadCSV } = await import('@yunlefun/feishu')
  await fs.ensureDir(config.csvDataPath)

  // 下载合集目录
  const tocCSVFilePath = path.resolve(config.csvDataPath, '../toc.csv')
  await downloadCSV({
    token: spreadsheetToken,
    sub_id: tocSheetId,
    csvFilePath: tocCSVFilePath,
  })
  await sleep(100)
  await convertCSVToJSON(tocCSVFilePath)

  consola.start('Downloading all dataset CSV files ... 🚀')
  await downloadAllCSV(downloadCSV)
}

main()

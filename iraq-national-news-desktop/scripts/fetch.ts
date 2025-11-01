
import Parser from 'rss-parser'
import fetch from 'node-fetch'
import { XMLParser } from 'fast-xml-parser'
import Database from 'better-sqlite3'
import os from 'os'; import path from 'path'

const userData = path.join(os.homedir(), '.iraq-news-dev')
const db = new Database(path.join(userData, 'news.db'))
db.pragma('journal_mode = WAL')

function saveNews(n:{title:string, body:string, category:string, governorate?:string, is_breaking?:boolean, published_at?:string}){
  const stmt = db.prepare('INSERT INTO news (title, body, category, governorate, is_breaking, published_at) VALUES (?,?,?,?,?,?)')
  stmt.run(n.title, n.body, n.category, n.governorate || null, n.is_breaking?1:0, n.published_at || new Date().toISOString())
}

async function fetchINA(){
  // INA does not expose an obvious RSS feed. Fallback: scrape "latest" page.
  const url = 'https://ina.iq/en/latest/'
  const res = await fetch(url)
  const html = await res.text()
  const items = [...html.matchAll(/<a href=\"([^\"]+)\" class=\"title\">([^<]+)<\/a>/g)].slice(0,10)
  for (const m of items){
    const link = m[1]; const title = m[2]
    saveNews({ title, body: link, category: 'سياسة' })
  }
}

async function main(){
  await fetchINA()
  console.log('Fetched.')
  db.close()
}
main()

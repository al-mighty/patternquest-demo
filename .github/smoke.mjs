import assert from 'node:assert/strict'

async function page(path, marker) {
  const res = await fetch(new URL(path, 'https://cheslav.space'), {signal: AbortSignal.timeout(15000)})
  assert.equal(res.status, 200, path)
  const text = await res.text()
  assert(text.length && text.includes(marker), path)
  console.log('OK', path)
  return text
}

const html = await page('/game/', 'PatternQuest')
const bundle = html.match(/src="(\/game\/_expo\/[^"]+\.js)"/)
assert(bundle)
await page(bundle[1], 'cheslav.space/api/patternquest')
assert(Array.isArray(JSON.parse(await page('/api/patternquest/game/scores', ''))))
const ws = new WebSocket('wss://cheslav.space/socket.io/?EIO=4&transport=websocket')
const timer = setTimeout(() => { throw Error('Leaderboard timeout') }, 12000)
ws.onmessage = ({data}) => {
  if (data.startsWith('0')) ws.send('40/api/patternquest,')
  if (data.includes('leaderboard:update')) {
    clearTimeout(timer)
    ws.close()
    console.log('Leaderboard received')
  }
}

// node --test test/  (Node 23+ strips the types). Shared file: GA page_location / page_referrer (src/gaPage.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gaLocation, gaReferrer } from '../src/gaPage.ts'

test('referrer from Google becomes its origin only', () => {
  assert.equal(gaReferrer('https://www.google.com/search?q=x', 'knock.integ.life', true), 'https://www.google.com/')
  assert.equal(gaReferrer('https://games.integ.life/toys/?from=x', 'knock.integ.life', true), 'https://games.integ.life/')
})

test('same-host, empty, unparsable and later page_views send no referrer', () => {
  assert.equal(gaReferrer('https://knock.integ.life/g/?w=abc', 'knock.integ.life', true), '')
  assert.equal(gaReferrer('', 'knock.integ.life', true), '')
  assert.equal(gaReferrer('not a url', 'knock.integ.life', true), '')
  assert.equal(gaReferrer('android-app://com.google.android.gm/', 'knock.integ.life', true), '')
  assert.equal(gaReferrer('https://www.google.com/', 'knock.integ.life', false), '')
})

test('page_location keeps utm_* only, in a fixed order, URL-encoded', () => {
  assert.equal(gaLocation('knock.integ.life', '/', ''), 'https://knock.integ.life/')
  assert.equal(gaLocation('knock.integ.life', '/', '?foo=bar&w=secret'), 'https://knock.integ.life/')
  assert.equal(
    gaLocation('knock.integ.life', '/', '?utm_source=sitecheck&utm_medium=test&foo=bar'),
    'https://knock.integ.life/?utm_source=sitecheck&utm_medium=test',
  )
  assert.equal(
    gaLocation('knock.integ.life', '/', '?utm_content=c d&foo=1&utm_campaign=x&utm_term=t&utm_medium=m&utm_source=s'),
    'https://knock.integ.life/?utm_source=s&utm_medium=m&utm_campaign=x&utm_term=t&utm_content=c+d',
  )
  assert.equal(gaLocation('knock.integ.life', '/', '?utm_source=a%26b'), 'https://knock.integ.life/?utm_source=a%26b')
})

import assert from 'node:assert/strict'
import { readFile, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { collectActivity, sync } from './sync-github.mjs'

const user = { login: 'tetsuyakaito' }
const repo = {
  name: 'demo', full_name: 'tetsuyakaito/demo', owner: user,
  html_url: 'https://github.com/tetsuyakaito/demo',
  fork: false, private: false, size: 5, language: 'Python', stargazers_count: 1,
  created_at: '2026-03-14T02:00:00Z', pushed_at: '2026-04-01T00:00:00Z',
}
const commit = {
  repository: repo, author: user, html_url: repo.html_url + '/commit/abc',
  commit: { message: 'Test glyphs\n\nBody omitted', committer: { date: repo.pushed_at } },
}
const issue = {
  user, title: 'Example', number: 138, created_at: repo.created_at,
  repository_url: 'https://api.github.com/repos/other/example',
  html_url: 'https://github.com/other/example/issues/138',
}

function api(path) {
  if (path.startsWith('users/')) return [
    repo, { ...repo, name: 'private', private: true }, { ...repo, name: 'fork', fork: true },
    { ...repo, name: 'empty', size: 0 }, { ...repo, name: 'skills-introduction-to-github' },
  ]
  assert.match(path, /author:tetsuyakaito\+is:public/)
  if (path.startsWith('search/commits')) return { items: [
    commit, commit, { ...commit, author: null }, { ...commit, repository: { ...repo, private: true } },
  ] }
  assert.match(path, /-user:tetsuyakaito/)
  return { items: [
    issue, { ...issue, number: 139, pull_request: {}, html_url: 'https://github.com/other/example/pull/139' },
    { ...issue, repository: { private: true } },
  ] }
}

test('keeps public work, distinct commit subjects, creation and push dates and external issue types', async () => {
  const result = await collectActivity(api)
  assert.deepEqual(Object.keys(result.projects), ['demo'])
  assert.deepEqual(result.commits.map((item) => item.title), ['Test glyphs'])
  assert.equal(result.created[0].date, new Date(repo.created_at).toISOString())
  assert.equal(result.updated[0].date, new Date(repo.pushed_at).toISOString())
  assert.deepEqual(result.contributions.map((item) => item.title), ['Issue #138 · Example', 'PR #139 · Example'])
  assert.equal(result.contributions[0].repo, 'other/example')
})

test('a failed sync keeps the last good file and fails clearly if no cache exists', async (t) => {
  const file = pathToFileURL(join(tmpdir(), 'activity-' + crypto.randomUUID() + '.json'))
  const offline = () => { throw new Error('offline') }
  await assert.rejects(sync(offline, file), /without a usable local snapshot/)
  await sync(api, file)
  t.after(() => unlink(file))
  const first = await readFile(file, 'utf8')
  await sync(api, file)
  await sync(offline, file)
  await sync(() => [], file)
  assert.equal(await readFile(file, 'utf8'), first)
})

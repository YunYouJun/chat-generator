import assert from 'node:assert/strict'
// eslint-disable-next-line test/no-import-node-test -- Use the built-in runner via the repo's existing tsx script.
import { test } from 'node:test'
import { chatNavigation } from '../../app/config/navigation'
import { currentTab, dispatchNavigation, hostInsets, navigationPayload } from './index'

const chat = chatNavigation(false)

test('the same tabs cover direct routes, nested pages and slash normalization', () => {
  for (const [path, id] of Object.entries({
    '/': 'library',
    '/dataset/joker/': 'library',
    '/user/': 'edit',
    '/random': 'random',
    '/settings': 'settings',
    '/about/': 'settings',
  })) {
    assert.equal(currentTab(chat, path)?.id, id)
    assert.equal(navigationPayload(chat, path)?.selectedTab, id)
  }
  assert.equal(navigationPayload(chat, '/dataset-other'), null)
  assert.equal(navigationPayload(chat, '/404'), null)
})

test('wire payload omits all application data, routes and web-only icons', () => {
  const payload = navigationPayload(chat, '/user')
  assert.ok(payload)
  assert.deepEqual(Object.keys(payload), ['version', 'title', 'tabs', 'menu', 'selectedTab'])
  assert.equal(payload.version, 1)
  for (const item of [...payload.tabs, ...payload.menu])
    assert.deepEqual(Object.keys(item), ['id', 'title', 'icon'])
  assert.equal(navigationPayload(chatNavigation(true), '/user')?.menu[1]?.title, '切换为浅色')
})

test('only explicit preferences override the system appearance', () => {
  assert.equal(navigationPayload(chatNavigation(true, 'system'), '/')?.appearance, undefined)
  assert.equal(navigationPayload(chatNavigation(false, 'light'), '/')?.appearance, 'light')
  assert.equal(navigationPayload(chatNavigation(true, 'dark'), '/')?.appearance, 'dark')
})

test('tab events use local destinations and only known IDs in their own group', () => {
  const paths: string[] = []
  const actions: string[] = []
  for (const detail of [
    { kind: 'tab', id: 'edit', path: 'https://invalid.example' },
    { kind: 'menu', id: 'help' },
    { kind: 'tab', id: 'help' },
    { kind: 'menu', id: 'edit' },
    { kind: 'menu', id: 'missing' },
    { kind: 'unknown', id: 'help' },
    null,
  ]) {
    dispatchNavigation(chat, detail, path => paths.push(path), id => actions.push(id))
  }
  assert.deepEqual(paths, ['/user'])
  assert.deepEqual(actions, ['help'])
})

test('a second app can reuse the adapter with no Chat paths or menu', () => {
  const config = {
    title: '笔记',
    tabs: [
      { id: 'notes', title: '笔记', icon: 'note', webIcon: 'note', path: '/notes', sections: ['/notes'] },
      { id: 'search', title: '搜索', icon: 'magnifyingglass', webIcon: 'search', path: '/search' },
    ],
    menu: [],
  }
  assert.equal(navigationPayload(config, '/notes/1')?.selectedTab, 'notes')
  const result: string[] = []
  dispatchNavigation(config, { kind: 'tab', id: 'search' }, path => result.push(path), () => assert.fail())
  assert.deepEqual(result, ['/search'])
})

test('the viewport reserves only uncovered edges and clears floating controls', () => {
  const env = {
    platform: 'ios',
    titleBarVisible: true,
    safeAreaInsets: { top: 47, bottom: 34, left: 20, right: 0 },
    capsuleRect: { y: 50, height: 44 },
  }
  assert.deepEqual(hostInsets(env, true), { top: 0, bottom: 0, left: 20, right: 0 })
  assert.equal(hostInsets(env, false).bottom, 34)
  assert.equal(hostInsets({ ...env, titleBarVisible: false }, false).top, 100)
  assert.equal(hostInsets({ ...env, titleBarVisible: false, capsuleVisible: false }, false).top, 47)
})

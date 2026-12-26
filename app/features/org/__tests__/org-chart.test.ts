import type { DeptTreeNode } from '@/lib/api-types'
import { useVueFlow, VueFlowInjection } from '@vue-flow/core'
import { createApp, h, nextTick, ref } from 'vue'
import { expect, it, vi } from 'vitest'
import OrgChart from '../OrgChart.vue'

// 保留 Vue Flow 的实际节点和连线处理，隔离无关的卡片渲染与文案。
vi.mock('../OrgChartNode.vue', () => ({ default: () => null }))
vi.mock('vue-i18n', () => ({ useI18n: () => ({ t: (key: string) => key }) }))

function dept(id: string, parentId: string | null, children: DeptTreeNode[] = []): DeptTreeNode {
  return {
    id, parentId, children, name: id, status: 'enabled', sort: 0,
    leaderId: null, leaderName: null, leaderAvatar: null, code: null
  }
}

it('反复展开两个分支时，每个可见的下级组织都保留唯一的父子连线', async () => {
  const tree = [dept('总部', null, [
    dept('客户', '总部', [dept('华东', '客户'), dept('华南', '客户')]),
    dept('技术', '总部', [dept('交付', '技术')])
  ])]
  const collapsed = ref(new Set(['客户', '技术']))
  const flow = useVueFlow()
  const app = createApp(() => h(OrgChart, { tree, collapsed: collapsed.value }))
  app.provide(VueFlowInjection, flow)
  // jsdom 不执行布局测量，此处只检查实际登记到 Vue Flow 的父子关系。
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })

  async function check(hidden: string[], expected: string[]) {
    collapsed.value = new Set(hidden)
    await nextTick()
    expect(flow.nodes.value).toHaveLength(expected.length + 1)
    expect(flow.edges.value.map(edge => `${edge.source}->${edge.target}`).sort()).toEqual(expected.sort())
  }

  try {
    app.mount(document.createElement('div'))
    const firstLevel = ['总部->客户', '总部->技术']
    const sales = ['客户->华东', '客户->华南']
    await check(['客户', '技术'], firstLevel)
    await check(['技术'], [...firstLevel, ...sales])
    await check([], [...firstLevel, ...sales, '技术->交付'])
    await check(['客户'], [...firstLevel, '技术->交付'])
    await check(['总部'], [])
    await check([], [...firstLevel, ...sales, '技术->交付'])
  } finally {
    app.unmount()
    flow.$destroy()
    vi.unstubAllGlobals()
  }
})

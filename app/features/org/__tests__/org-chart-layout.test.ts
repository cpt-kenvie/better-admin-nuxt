import { describe, expect, it } from 'vitest'
import { branchPan } from '../org-chart-layout'

const parent = { x: 138, y: 212 }
const children = [{ x: 0, y: 424 }, { x: 276, y: 424 }]
const canvas = { width: 864, height: 816 }

describe('展开组织分支时保持可见', () => {
  it('父子节点在视口内时保持原位置', () => {
    expect(branchPan(parent, children, { x: 60, y: 280, zoom: 0.75 }, canvas))
      .toEqual({ x: 0, y: 0 })
  })

  it('放大后仅将被左侧和底部遮住的部分移回视口', () => {
    expect(branchPan(parent, children, { x: -22, y: 143, zoom: 1.25 }, canvas))
      .toEqual({ x: 38, y: -13 })
  })

  it('右侧越界时向左平移', () => {
    expect(branchPan(parent, children, { x: 400, y: 0, zoom: 1 }, canvas))
      .toEqual({ x: -68, y: 0 })
  })

  it('分支宽于画布时保留父节点与展开按钮', () => {
    const offset = branchPan(parent, children, { x: 0, y: 0, zoom: 1 }, { width: 390, height: 640 })
    expect(offset).toEqual({ x: -63, y: 0 })
  })
})

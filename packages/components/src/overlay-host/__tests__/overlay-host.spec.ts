import { describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import OverlayHost from '../overlay-host.vue'
import { getOverlayHost, setOverlayHost } from '../../utils/overlay-host-ref'
import { overlayManager } from '../../utils/overlay'

/**
 * 宿主栈行为：uni-app 用 navigateTo 打开新页面时旧页面不会卸载，只有
 * navigateBack 才卸载新页面。宿主必须能在这两个动作下正确交接。
 */
describe('overlay-host 宿主栈', () => {
  afterEach(() => {
    setOverlayHost(null)
    overlayManager.reset()
  })

  it('新页面挂载后成为当前宿主，返回上一页后旧宿主恢复', async () => {
    const pageA = mount(OverlayHost)
    await nextTick()
    const hostA = getOverlayHost()
    expect(hostA).not.toBeNull()

    // navigateTo：页面 B 挂载，A 仍在栈中
    const pageB = mount(OverlayHost)
    await nextTick()
    const hostB = getOverlayHost()
    expect(hostB).not.toBeNull()
    expect(hostB).not.toBe(hostA)

    // navigateBack：B 卸载，A 重新成为当前宿主
    pageB.unmount()
    await nextTick()
    expect(getOverlayHost()).toBe(hostA)

    pageA.unmount()
    await nextTick()
    expect(getOverlayHost()).toBeNull()
  })

  it('非栈顶宿主被移除时不影响当前宿主', async () => {
    const pageA = mount(OverlayHost)
    await nextTick()
    const pageB = mount(OverlayHost)
    await nextTick()
    const hostB = getOverlayHost()

    // 异常顺序：先卸载旧页面
    pageA.unmount()
    await nextTick()
    expect(getOverlayHost()).toBe(hostB)

    pageB.unmount()
    await nextTick()
    expect(getOverlayHost()).toBeNull()
  })

  it('页面带着未关闭的弹层卸载时释放 z-index', async () => {
    const page = mount(OverlayHost)
    await nextTick()

    getOverlayHost()?.add({ render: () => null })
    getOverlayHost()?.add({ render: () => null })
    expect(overlayManager.size()).toBe(2)

    page.unmount()
    await nextTick()
    expect(overlayManager.size()).toBe(0)
  })
})

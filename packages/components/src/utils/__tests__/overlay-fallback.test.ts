import { describe, it, expect, afterEach } from 'vitest'
import { setOverlayHost } from '../overlay-host-ref'
import { Dialog } from '../../dialog/dialog'
import { HalfScreenDialog } from '../../half-screen-dialog/half-screen-dialog'
import { Actionsheet } from '../../actionsheet/actionsheet'
import { Picker } from '../../picker/picker'
import { Toast } from '../../toast/toast'
import { Toptips } from '../../toptips/toptips'
import { Gallery } from '../../gallery/gallery'
import { overlayManager } from '../overlay'

/**
 * 缺少 overlay-host 时各命令式 API 的行为不一致，文档
 * （skills/weui-uniapp-setup/references/components-feedback.md）按这张表描述。
 * 该契约变化时必须同步文档。
 */
describe('缺少 overlay-host 时的降级行为', () => {
  afterEach(() => {
    setOverlayHost(null)
    overlayManager.reset()
  })

  it('Dialog 抛错', async () => {
    await expect(Dialog.show({ content: 'x' })).rejects.toThrow('WeuiOverlayHost is not mounted')
    await expect(Dialog.alert({ content: 'x' })).rejects.toThrow('WeuiOverlayHost is not mounted')
    await expect(Dialog.confirm({ content: 'x' })).rejects.toThrow('WeuiOverlayHost is not mounted')
  })

  it('HalfScreenDialog 抛错', async () => {
    await expect(HalfScreenDialog.show({ title: 'x' })).rejects.toThrow('WeuiOverlayHost is not mounted')
  })

  it('Actionsheet 降级为取消', async () => {
    await expect(Actionsheet.show({ items: [{ label: 'a' }] })).resolves.toEqual({
      item: null,
      index: -1,
    })
  })

  it('Picker 降级为取消', async () => {
    await expect(Picker.show({ columns: [] })).resolves.toEqual({
      action: 'cancel',
      indexes: [],
      values: [],
    })
  })

  it('Toast 静默 resolve', async () => {
    await expect(Toast.success('x')).resolves.toBeUndefined()
  })

  it('Gallery 静默 resolve 为 hide，且 close 可安全调用', async () => {
    const { close, promise } = Gallery.show({ src: 'x' })
    await expect(promise).resolves.toBe('hide')
    expect(() => close()).not.toThrow()
  })

  it('Toptips 静默不抛错', () => {
    expect(() => Toptips.warn('x')).not.toThrow()
  })
})

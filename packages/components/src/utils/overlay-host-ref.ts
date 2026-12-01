// overlay-host 实例的运行时引用。
// uni-app 的扁平 SFC 产物会复制这段工具模块，因此必须通过同一运行时
// key 共享宿主；使用命名空间字符串以兼容 uni-app 编译器的多模块产物。
//
// 注册采用栈结构：uni-app 用 navigateTo 打开新页面时旧页面仍挂载，新页面的
// 宿主会压栈；navigateBack 卸载新页面后出栈，旧页面重新成为当前宿主。

export interface OverlayHostHandle {
  add: (component: import('vue').Component, props?: Record<string, unknown>) => { id: number; zIndex: number }
  remove: (id: number) => void
}

const overlayHostKey = '__WEUI_UNIAPP_DESIGN_OVERLAY_HOST__'
type OverlayHostGlobal = typeof globalThis & {
  [key: string]: unknown
}

const runtime = globalThis as OverlayHostGlobal

function getStack(): OverlayHostHandle[] {
  const stack = runtime[overlayHostKey]
  if (Array.isArray(stack)) return stack as OverlayHostHandle[]
  const created: OverlayHostHandle[] = []
  runtime[overlayHostKey] = created
  return created
}

/** 覆盖当前宿主；传 null 清空。用于测试与「只有一个宿主」的场景。 */
export function setOverlayHost(h: OverlayHostHandle | null): void {
  const stack = getStack()
  stack.length = 0
  if (h) stack.push(h)
}

/** 压入宿主，成为当前生效的宿主。 */
export function pushOverlayHost(h: OverlayHostHandle): void {
  getStack().push(h)
}

/** 移除指定宿主；非栈顶宿主被移除时不影响当前宿主。 */
export function popOverlayHost(h: OverlayHostHandle): void {
  const stack = getStack()
  const index = stack.lastIndexOf(h)
  if (index !== -1) stack.splice(index, 1)
}

/** 获取当前生效的宿主（栈顶），未注册时返回 null */
export function getOverlayHost(): OverlayHostHandle | null {
  const stack = getStack()
  return stack[stack.length - 1] ?? null
}

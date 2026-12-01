<template>
  <div :class="['weui-overlay-host', extClass]" v-bind="$attrs">
    <!-- 命令式弹层在此渲染 -->
    <OverlayRenderer
      v-for="item in items"
      :key="item.id"
      :component="item.component"
      :component-props="item.props"
      @weui-close="handleClose(item.id)"
    />
  </div>
</template>

<script lang="ts">
export default {
  name: 'WeuiOverlayHost',
  inheritAttrs: false,
  options: {
    styleIsolation: 'apply-shared',
    addGlobalClass: true,
  },
}
</script>

<script setup lang="ts">
import { defineComponent, h, ref, shallowRef, onMounted, onBeforeUnmount } from 'vue'
import type { Component, PropType } from 'vue'
import { overlayManager } from '../utils/overlay'
import { popOverlayHost, pushOverlayHost } from '../utils/overlay-host-ref'
import type { OverlayHostHandle } from '../utils/overlay-host-ref'

export interface OverlayItem {
  id: number
  component: Component
  props: Record<string, unknown>
  zIndex: number
}

export interface WeuiOverlayHostProps {
  /** 宿主节点的扩展类名。 */
  extClass?: string
}

withDefaults(defineProps<WeuiOverlayHostProps>(), {
  extClass: undefined,
})

const OverlayRenderer = defineComponent({
  name: 'WeuiOverlayRenderer',
  props: {
    component: { type: [Object, Function] as PropType<Component>, required: true },
    componentProps: { type: Object as PropType<Record<string, unknown>>, default: () => ({}) },
  },
  emits: ['weui-close'],
  setup(props, { emit }) {
    return () => h(props.component, {
      ...props.componentProps,
      onWeuiClose: () => emit('weui-close'),
    })
  },
})

const items = shallowRef<OverlayItem[]>([])
const nextId = ref(1)

/** 添加命令式弹层，返回 id 与 z-index */
const add = (component: Component, props: Record<string, unknown> = {}): { id: number; zIndex: number } => {
  const id = nextId.value++
  const zIndex = overlayManager.push()
  const item: OverlayItem = { id, component, props: { ...props, zIndex }, zIndex }
  items.value = [...items.value, item]
  return { id, zIndex }
}

/** 移除命令式弹层，并精确释放其 z-index。 */
const remove = (id: number): void => {
  const index = items.value.findIndex((i) => i.id === id)
  if (index === -1) return
  overlayManager.remove(items.value[index].zIndex)
  items.value = items.value.filter((i) => i.id !== id)
}

const handleClose = (id: number): void => {
  remove(id)
}

// 挂载时压栈注册，供命令式弹层 API 调用。
// 压栈而非覆盖：navigateTo 打开的新页面与旧页面同时挂载，navigateBack 后
// 旧页面的宿主自动恢复为当前宿主。
const self: OverlayHostHandle = { add, remove }

onMounted(() => {
  pushOverlayHost(self)
})

onBeforeUnmount(() => {
  popOverlayHost(self)
  // 页面带着未关闭的弹层卸载时，宿主的 DOM 一并销毁，但 z-index 仍在全局栈里。
  // 逐个释放，否则后续弹层的层级会从高位继续累加。
  for (const item of items.value) overlayManager.remove(item.zIndex)
  items.value = []
})

// 暴露 API 给命令式调用方
defineExpose({ add, remove })
</script>

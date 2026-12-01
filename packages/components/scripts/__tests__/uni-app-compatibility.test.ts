import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { transformUniAppSource } from '../uni-app-transform.mjs'
import { collectUniAppCompatibilityIssues } from '../check-uni-app-compat.mjs'
import { generateUniAppOutput } from '../copy-uniapp-components.mjs'

// 生成 uni-app 产物是整目录重写，全量并行测试时单次要数秒。
// 两个用例都需要产物，缓存 Promise 只生成一次，避免重复 I/O 触发超时。
let uniAppOutput: Promise<void> | null = null

function ensureUniAppOutput(): Promise<void> {
  uniAppOutput ??= generateUniAppOutput()
  return uniAppOutput
}

function findVueFiles(root: string): string[] {
  const files: string[] = []

  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.name === '__tests__') continue

    const filePath = join(root, entry.name)
    if (entry.isDirectory()) {
      files.push(...findVueFiles(filePath))
    } else if (entry.isFile() && extname(entry.name) === '.vue') {
      files.push(filePath)
    }
  }

  return files
}

describe('uni-app compatibility audit', () => {
  it('transformed component templates and WXSS pass the compatibility checker', () => {
    const root = sourceRoot()
    const issues = findVueFiles(root).flatMap((filePath) => {
      const transformed = transformUniAppSource(readFileSync(filePath, 'utf-8'), filePath)
      return collectUniAppCompatibilityIssues(transformed, filePath)
    })

    expect(issues).toEqual([])
  })

  it('uses automatic fallthrough instead of unsupported $attrs bindings in uni-app output', () => {
    const source = `
      <template><div v-bind="$attrs" :class="rootClass" /></template>
      <script setup lang="ts">const binding = 'v-bind="$attrs"'</script>
    `

    const transformed = transformUniAppSource(source, 'component.vue')

    expect(transformed).toContain('<view :class="rootClass" />')
    expect(transformed).toContain("const binding = 'v-bind=\"$attrs\"'")
    expect(transformed).not.toContain('inheritAttrs: false')
    expect(collectUniAppCompatibilityIssues(transformed)).toEqual([])
  })

  it('removes nested WeUI component dependencies from uni-app output', () => {
    const cases = [
      {
        relativePath: 'cell/cell-group.vue',
        forbiddenTemplate: [
          '<weui-cells',
          '<weui-cell',
        ],
        forbiddenScript: [],
      },
      {
        relativePath: 'msg/msg.vue',
        forbiddenTemplate: ['<weui-icon'],
        forbiddenScript: ['WeuiIcon'],
      },
      {
        relativePath: 'picker/picker.vue',
        forbiddenTemplate: [],
        forbiddenScript: [],
      },
      {
        relativePath: 'form/form.vue',
        forbiddenTemplate: ['<weui-form-tips', '<weui-form-opr', '<weui-form-extra'],
        forbiddenScript: [],
      },
    ] as const

    for (const { relativePath, forbiddenTemplate, forbiddenScript } of cases) {
      const sourcePath = join(sourceRoot(), relativePath)
      const transformed = transformUniAppSource(readFileSync(sourcePath, 'utf-8'), sourcePath)
      const template = transformed.match(/<template\b[^>]*>([\s\S]*?)<\/template>/i)?.[1] ?? ''

      for (const fragment of forbiddenTemplate) {
        expect(template, `${relativePath} template`).not.toContain(fragment)
      }
      for (const fragment of forbiddenScript) {
        expect(transformed, `${relativePath} script`).not.toContain(fragment)
      }
    }

    const pickerTransformed = transformUniAppSource(
      readFileSync(join(sourceRoot(), 'picker/picker.vue'), 'utf-8'),
      join(sourceRoot(), 'picker/picker.vue'),
    )
    expect(pickerTransformed).toContain("import WeuiPickerGroup from './picker-group.vue'")

    const cellGroupSource = readFileSync(
      join(sourceRoot(), 'cell/cell-group.vue'),
      'utf-8',
    )
    const cellGroupTemplate = transformUniAppSource(
      cellGroupSource,
      join(sourceRoot(), 'cell/cell-group.vue'),
    ).match(/<template\b[^>]*>([\s\S]*?)<\/template>/i)?.[1] ?? ''
    expect(cellGroupTemplate.match(/<([a-z][\w-]*)\b/gi)).toEqual(['<view', '<slot'])
    expect(cellGroupTemplate).toContain(':class="groupClass"')
    expect(cellGroupSource).toContain("['weui-cells__group']")

    const formSourcePath = join(sourceRoot(), 'form/form.vue')
    const formTransformed = transformUniAppSource(
      readFileSync(formSourcePath, 'utf-8'),
      formSourcePath,
    )
    const formTemplate = formTransformed.match(/<template\b[^>]*>([\s\S]*?)<\/template>/i)?.[1] ?? ''
    expect(formTemplate).toContain('class="weui-form__bd"')
    expect(formTemplate).toContain('weui-form__control-area')
    expect(formTemplate).toContain('class="weui-form__ft"')
    expect(formTemplate).toContain('<slot />')
    for (const slotName of ['hd', 'tips', 'opr', 'tips-b', 'extra']) {
      expect(formTemplate, `form slot ${slotName}`).toContain(`name="${slotName}"`)
    }
    for (const removedSlot of ['title', 'desc', 'control', 'title-content', 'footer']) {
      expect(formTemplate, `removed form slot ${removedSlot}`).not.toContain(`name="${removedSlot}"`)
    }
    expect(formTemplate.indexOf('name="hd"')).toBeLessThan(formTemplate.indexOf('weui-form__text-area'))
    expect(formTemplate).not.toContain('weui-form__hd')
    expect(formTemplate).not.toMatch(/<weui-form-(?:tips|opr|extra)\b/i)
  })

  it('inlines the default Msg icon in generated uni-app output', async () => {
    await ensureUniAppOutput()

    const outputPath = join(dirname(sourceRoot()), 'dist/uni-app/msg.vue')
    const generated = readFileSync(outputPath, 'utf-8')

    expect(generated).toContain("['weui-icon-' + type, 'weui-icon_msg']")
    expect(generated).toContain(':style="iconStyle"')
    expect(generated).not.toMatch(/<weui-icon\b/i)
  }, 30_000)

  it('does not retain standalone Cells title/tips sources', () => {
    for (const componentName of ['cells-title', 'cells-tips']) {
      expect(existsSync(join(sourceRoot(), 'cells', `${componentName}.vue`)), componentName).toBe(false)
    }
  })

  it('adds options.virtualHost = true to every uni-app component', () => {
    for (const filePath of findVueFiles(sourceRoot())) {
      const transformed = transformUniAppSource(readFileSync(filePath, 'utf-8'), filePath)
      expect(transformed, filePath).toMatch(
        /options\s*:\s*\{[\s\S]*?virtualHost\s*:\s*true\b/,
      )
    }
  })

  it('publishes an easycom file for every component tag used by the example', async () => {
    const packageRoot = dirname(sourceRoot())
    const exampleRoot = resolve(packageRoot, '../../examples/uni-app/src')
    const outputRoot = join(packageRoot, 'dist/uni-app')

    // CI 全新 checkout 时 dist 尚未构建，测试自行生成 uni-app 产物后再校验发布契约
    await ensureUniAppOutput()

    const tags = new Set<string>()

    for (const filePath of findVueFiles(exampleRoot)) {
      const source = readFileSync(filePath, 'utf-8')
      for (const match of source.matchAll(/<weui-([a-z0-9-]+)\b/gi)) {
        tags.add(match[1].toLowerCase())
      }
    }

    const missing = [...tags]
      .filter((tag) => !existsSync(join(outputRoot, `${tag}.vue`)))
      .sort()

    expect(missing).toEqual([])
  }, 30_000)

  it('does not retain standalone Form component sources for uni-app generation', () => {
    for (const componentName of ['form-control', 'form-tips', 'form-opr', 'form-extra']) {
      expect(existsSync(join(sourceRoot(), componentName)), componentName).toBe(false)
    }
  })

  it('uses native mini-program form controls without retaining H5 fallbacks', () => {
    const cases = [
      ['switch-ctrl/switch-ctrl.vue', '<switch', 'type="checkbox"'],
      ['radio/radio.vue', '<radio', 'type="radio"'],
      ['radio/radio-group.vue', '<radio-group', ''],
      ['agree/agree.vue', '<checkbox', 'type="checkbox"'],
      ['checkbox/checkbox.vue', '<checkbox', 'type="checkbox"'],
      ['checkbox/checkbox-group.vue', '<checkbox-group', ''],
    ] as const

    for (const [relativePath, nativeTag, removedFallback] of cases) {
      const sourcePath = join(sourceRoot(), relativePath)
      const transformed = transformUniAppSource(readFileSync(sourcePath, 'utf-8'), sourcePath)
      const template = transformed.match(/<template\b[^>]*>([\s\S]*?)<\/template>/i)?.[1] ?? ''
      // 断言前先去掉注释，避免源码里的契约说明文字被当成真实标记命中
      const markup = template.replace(/<!--[\s\S]*?-->/g, '')

      expect(markup, relativePath).toContain(nativeTag)
      if (removedFallback) expect(markup, relativePath).not.toContain(removedFallback)
      if (relativePath === 'checkbox/checkbox.vue' || relativePath === 'radio/radio.vue') {
        // 小程序原生 checkbox/radio 无法用 appearance 渲染官方圆形勾选框，
        // 必须走 weui.css 的「weui-check 代理 + aria-checked 相邻兄弟」契约：
        //   .weui-cells_checkbox .weui-check[aria-checked="true"] + .weui-icon-checked
        // 所以非 H5 产物里 class="weui-check" 与 .weui-icon-checked 是必需的，
        // 且代理元素必须紧邻在视觉元素之前，否则 + 选择器命中不到。
        expect(markup, relativePath).toContain('class="weui-check"')
        expect(markup, relativePath).toContain('aria-checked="{{')
        expect(markup.replace(/\s+/g, ' '), relativePath).toMatch(
          /aria-checked="\{\{[^"]*\}\}"[^>]*\/>\s*<view class="weui-icon-checked"/,
        )
      }
      expect(transformed, relativePath).not.toMatch(/<!--\s*#(?:ifdef|ifndef|endif)/)
    }
  })

  it('reports unsupported selectors and template attributes', () => {
    const source = `
      <template><a href="#"><img /></a></template>
      <style>.x[readonly] + .y { color: red; }</style>
    `

    expect(collectUniAppCompatibilityIssues(source)).toEqual([
      '<source>: unresolved template tag <a>',
      '<source>: unresolved template tag <img>',
      '<source>: unresolved href attribute',
      '<source>: attribute selector in WXSS: .x[readonly] + .y',
      '<source>: sibling selector in WXSS: .x[readonly] + .y',
    ])
  })

  it('reports object-form v-bind directives', () => {
    expect(collectUniAppCompatibilityIssues('<template><view v-bind="attrs" /></template>')).toEqual([
      '<source>: unsupported object-form v-bind',
    ])
  })

  it('reports unresolved nested WeUI component tags', () => {
    expect(collectUniAppCompatibilityIssues('<template><weui-icon /></template>')).toEqual([
      '<source>: unresolved custom component <weui-icon>',
    ])
  })

  it('reports mapped void tags that are not self-closed', () => {
    // 源文件里的 <img>（无自闭合斜杠）会被改写成 <image>，而 image 不是空元素
    const source = '<template><img :src="a"></template>'

    const transformed = transformUniAppSource(source, 'component.vue')

    expect(transformed).toContain('<image :src="a">')
    expect(collectUniAppCompatibilityIssues(transformed, 'component.vue')).toEqual([
      'component.vue: <image> 未自闭合——源文件里的 <img> 会被改写为 <image>，'
        + '而 image 不是空元素，必须写成 <image ... />',
    ])
  })

  it('accepts self-closed mapped void tags', () => {
    const source = '<template><img :src="a" /></template>'

    const transformed = transformUniAppSource(source, 'component.vue')

    expect(transformed).toContain('<image :src="a" />')
    expect(collectUniAppCompatibilityIssues(transformed, 'component.vue')).toEqual([])
  })

  it('accepts explicitly paired image tags', () => {
    // 手写成对闭合的 <image>...</image> 同样合法，不应误报
    const source = '<template><image :src="a"></image></template>'

    const transformed = transformUniAppSource(source, 'component.vue')

    expect(transformed).toContain('<image :src="a"></image>')
    expect(collectUniAppCompatibilityIssues(transformed, 'component.vue')).toEqual([])
  })
})

function sourceRoot(): string {
  const packageRoot = existsSync(join(process.cwd(), 'src'))
    ? process.cwd()
    : join(process.cwd(), 'packages/components')
  return join(packageRoot, 'src')
}

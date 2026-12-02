import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const repositoryRoot = existsSync(join(process.cwd(), 'packages'))
  ? process.cwd()
  : join(process.cwd(), '../..')

const sourceRoot = join(repositoryRoot, 'packages/components/src')
const skillRoot = join(repositoryRoot, 'skills/weui-uniapp-setup')
const skillEntry = join(skillRoot, 'SKILL.md')
const referenceFiles = [
  'components-basic.md',
  'components-layout.md',
  'components-form.md',
  'components-feedback.md',
].map((file) => join(skillRoot, 'references', file))

/** Skill 内全部文本文件：用于「不得出现某类表述」的全量扫描。 */
function collectSkillFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name)
    if (entry.isDirectory()) return collectSkillFiles(filePath)
    return /\.(?:md|json)$/.test(entry.name) ? [filePath] : []
  })
}

/** 所有组件共享、在 SKILL.md 中统一声明的 props，不要求逐表列出。 */
const GLOBAL_PROPS = new Set(['extClass', 'wrapperClass', 'zIndex'])
/** overlay-host 内部协议事件，不对业务暴露。 */
const INTERNAL_EMITS = new Set(['weui-close'])
/** default 是隐式插槽，允许文档显式提及。 */
const IMPLICIT_SLOT = 'default'

interface ComponentApi {
  props: string[]
  emits: string[]
  slots: string[]
}

function collectVueFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name)
    if (entry.isDirectory()) {
      return entry.name === '__tests__' ? [] : collectVueFiles(filePath)
    }
    return entry.name.endsWith('.vue') ? [filePath] : []
  })
}

function toKebabCase(componentName: string): string {
  return componentName
    .replace(/^Weui/, 'weui-')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
}

function readComponentApis(): Map<string, ComponentApi> {
  const apis = new Map<string, ComponentApi>()

  for (const filePath of collectVueFiles(sourceRoot)) {
    const source = readFileSync(filePath, 'utf8')
    const nameMatch = source.match(/name:\s*'(Weui[\w]+)'/)
    if (!nameMatch) continue

    const propsBlock = source.match(/export interface Weui\w+Props \{([\s\S]*?)\n\}/)
    const props = propsBlock
      ? [...propsBlock[1].matchAll(/^\s{2}([a-zA-Z][\w]*)\??:/gm)].map((match) => match[1])
      : []
    const emits = [...source.matchAll(/\(e:\s*'([\w:-]+)'/g)]
      .map((match) => match[1])
      .filter((event) => !INTERNAL_EMITS.has(event))
    const slots = [...source.matchAll(/<slot\b[^>]*\bname="([\w-]+)"/g)].map((match) => match[1])

    apis.set(toKebabCase(nameMatch[1]), {
      props: [...new Set(props)],
      emits: [...new Set(emits)],
      slots: [...new Set(slots)],
    })
  }

  return apis
}

function readSkillSections(): Map<string, string> {
  const sections = new Map<string, string>()

  for (const filePath of referenceFiles) {
    let current: string | null = null

    for (const line of readFileSync(filePath, 'utf8').split('\n')) {
      const headingMatch = line.match(/^#{1,3} `<weui-([a-z-]+)>/)
      const propsHeadingMatch = line.match(/^\*\*(weui-[a-z-]+) Props\*\*/)

      if (headingMatch) {
        current = `weui-${headingMatch[1]}`
        if (!sections.has(current)) sections.set(current, '')
        continue
      }

      if (propsHeadingMatch) {
        current = propsHeadingMatch[1]
        if (!sections.has(current)) sections.set(current, '')
        continue
      }

      if (/^#{1,3} /.test(line)) {
        current = null
        continue
      }

      if (current) {
        sections.set(current, `${sections.get(current) ?? ''}${line}\n`)
      }
    }
  }

  return sections
}

function readDocumentedProps(section: string): string[] {
  return [...section.matchAll(/^\| ([a-zA-Z][\w]*) \|/gm)]
    .map((match) => match[1])
    .filter((name) => name !== '名称')
}

function readDocumentedEmits(section: string): string[] {
  return [...section.matchAll(/\*\*Events\*\*[^\n：]*：([^\n]*)/g)]
    .flatMap((match) => [...match[1].matchAll(/`([\w:-]+)`/g)].map((token) => token[1]))
}

function readDocumentedSlots(section: string): string[] {
  const inlineMatches = [...section.matchAll(/\*\*Slots\*\*[^\n：]*：([^\n]*)/g)]
    .flatMap((match) => [...match[1].matchAll(/`([\w-]+)`/g)].map((token) => token[1]))

  if (inlineMatches.length > 0) return inlineMatches

  // 槽位也可能写成表格：**Slots** 之后的表格首列为槽位名
  const markerIndex = section.indexOf('**Slots**')
  if (markerIndex === -1) return []

  return [...section.slice(markerIndex).matchAll(/^\| `([\w-]+)` \|/gm)].map((match) => match[1])
}

function diff(expected: string[], actual: string[]): { missing: string[]; extra: string[] } {
  const actualSet = new Set(actual)
  const expectedSet = new Set(expected)
  return {
    missing: expected.filter((item) => !actualSet.has(item)),
    extra: actual.filter((item) => !expectedSet.has(item)),
  }
}

describe('weui-uniapp-setup skill 与组件源码的一致性', () => {
  const apis = readComponentApis()
  const sections = readSkillSections()

  it('覆盖全部组件，且没有多余或拼错的章节', () => {
    const missingSections = [...apis.keys()].filter((tag) => !sections.has(tag))
    const unknownSections = [...sections.keys()].filter((tag) => !apis.has(tag))

    expect(missingSections, `缺少章节：${missingSections.join(', ')}`).toEqual([])
    expect(unknownSections, `未知章节：${unknownSections.join(', ')}`).toEqual([])
  })

  it('Props 与源码接口一致', () => {
    const problems: string[] = []

    for (const [tag, api] of apis) {
      const section = sections.get(tag) ?? ''
      const documented = readDocumentedProps(section)
      const expected = api.props.filter((prop) => !GLOBAL_PROPS.has(prop))
      const { missing, extra } = diff(expected, documented)

      if (missing.length > 0) problems.push(`${tag} 缺少 props：${missing.join(', ')}`)
      if (extra.length > 0) problems.push(`${tag} 多出 props：${extra.join(', ')}`)
    }

    expect(problems).toEqual([])
  })

  it('Events 与源码声明一致', () => {
    const problems: string[] = []

    for (const [tag, api] of apis) {
      const section = sections.get(tag) ?? ''
      const { missing } = diff(api.emits, readDocumentedEmits(section))
      if (missing.length > 0) problems.push(`${tag} 缺少 events：${missing.join(', ')}`)
    }

    expect(problems).toEqual([])
  })

  it('Slots 与模板一致', () => {
    const problems: string[] = []

    for (const [tag, api] of apis) {
      const section = sections.get(tag) ?? ''
      const documented = readDocumentedSlots(section).filter((slot) => slot !== IMPLICIT_SLOT)
      const { missing } = diff(api.slots, documented)
      if (missing.length > 0) problems.push(`${tag} 缺少 slots：${missing.join(', ')}`)
    }

    expect(problems).toEqual([])
  })

  it('SKILL.md 中的组件数量与 index.ts 导出一致', () => {
    const entrySource = readFileSync(join(sourceRoot, 'index.ts'), 'utf8')
    const exportedCount = [...entrySource.matchAll(/withInstall\(/g)].length
    const description = readFileSync(skillEntry, 'utf8').match(/description:\s*"([^"]+)"/)?.[1] ?? ''
    const declaredCount = Number(description.match(/(\d+)\s*个导出组件/)?.[1] ?? Number.NaN)

    expect(Number.isNaN(declaredCount), 'description 中缺少「N 个导出组件」').toBe(false)
    expect(declaredCount).toBe(exportedCount)
  })

  it('不出现 rpx：WeUI 与 weui.css 全部使用 px', () => {
    // rpx 是 uni-app 的响应式单位，不属于 WeUI 体系。组件源码、weui.css
    // 与示例工程都没有 rpx，Skill 里出现会让读者误以为需要按 rpx 标注尺寸。
    // 注意不能用 \brpx\b：数字与 r 之间没有词边界，`750rpx` 会漏检。
    const offenders = collectSkillFiles(skillRoot).flatMap((filePath) =>
      readFileSync(filePath, 'utf8')
        .split('\n')
        .map((line, index) => ({ line, number: index + 1 }))
        .filter(({ line }) => /rpx/i.test(line))
        .map(({ line, number }) => `${filePath}:${number} ${line.trim()}`),
    )

    expect(offenders).toEqual([])
  })
})

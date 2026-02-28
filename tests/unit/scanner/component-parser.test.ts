import { describe, it, expect } from 'vitest'
import { parseComponent } from '@/lib/scanner/component-parser'

describe('ComponentParser', () => {
  it('基本的なコンポーネントを解析できる', () => {
    const code = `
export function Button() {
  return <button>Click me</button>
}
    `

    const info = parseComponent(code, '/components/Button.tsx')

    expect(info.name).toBe('Button')
    expect(info.path).toBe('/components/Button.tsx')
    expect(info.exports).toContain('Button')
  })

  it('default exportのコンポーネントを解析できる', () => {
    const code = `
export default function Card() {
  return <div>Card</div>
}
    `

    const info = parseComponent(code, '/components/Card.tsx')

    expect(info.name).toBe('Card')
    expect(info.exports).toContain('default')
  })

  it('複数のexportを検出できる', () => {
    const code = `
export function Button() {
  return <button>Button</button>
}

export function IconButton() {
  return <button><Icon /></button>
}

export const buttonVariants = {}
    `

    const info = parseComponent(code, '/components/Button.tsx')

    expect(info.exports).toContain('Button')
    expect(info.exports).toContain('IconButton')
    expect(info.exports).toContain('buttonVariants')
  })

  it('importを検出できる', () => {
    const code = `
import { cn } from '@/lib/utils'
import { Slot } from '@radix-ui/react-slot'

export function Button() {
  return <button className={cn()}>Button</button>
}
    `

    const info = parseComponent(code, '/components/Button.tsx')

    expect(info.imports).toBeDefined()
    expect(info.imports?.length).toBeGreaterThan(0)

    const utilsImport = info.imports?.find(i => i.source === '@/lib/utils')
    expect(utilsImport?.imports).toContain('cn')

    const radixImport = info.imports?.find(i => i.source === '@radix-ui/react-slot')
    expect(radixImport?.imports).toContain('Slot')
  })

  it('TypeScriptのinterfaceからpropsを推測できる', () => {
    const code = `
interface ButtonProps {
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

export function Button(props: ButtonProps) {
  return <button>Button</button>
}
    `

    const info = parseComponent(code, '/components/Button.tsx')

    expect(info.props).toBeDefined()
    expect(info.props?.length).toBeGreaterThan(0)

    const variantProp = info.props?.find(p => p.name === 'variant')
    expect(variantProp?.required).toBe(false)
  })

  it('空のファイルでもエラーにならない', () => {
    const code = ''
    const info = parseComponent(code, '/empty.tsx')

    expect(info.name).toBe('empty')
    expect(info.exports).toEqual([])
  })
})

// 根据光标前的内容推荐标签，补全时替换整个词。
export function searchToken(text: string, caret: number) {
  const prefix = text.slice(0, caret).split(/\s/u).pop() ?? ''
  const suffix = text.slice(caret).match(/^\S*/u)?.[0] ?? ''
  return { prefix, start: caret - prefix.length, end: caret + suffix.length }
}

export function searchKeyAction(key: string, selected: number, count: number) {
  if (key === 'Escape')
    return { type: 'close' } as const
  if (key === 'Enter') {
    if (selected >= 0 && selected < count)
      return { type: 'complete', index: selected } as const
    return { type: 'submit' } as const
  }
  if (!count)
    return
  if (key === 'ArrowDown')
    return { type: 'highlight', index: (selected + 1) % count } as const
  if (key === 'ArrowUp')
    return { type: 'highlight', index: selected <= 0 ? count - 1 : selected - 1 } as const
}

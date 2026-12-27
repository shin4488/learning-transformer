// Keep authored diagrams usable on GitHub; only the site's fence renderer changes.
// `drawings` maps the source of a diagram to the name of the saved drawing that the site shows for it.
export function mermaidMarkdown(md, drawings = new Map()) {
  const fallback = md.renderer.rules.fence
  md.renderer.rules.fence = (tokens, index, options, env, self) => {
    const token = tokens[index]
    if (!['mermaid', 'mmd'].includes(token.info.trim())) {
      return fallback(tokens, index, options, env, self)
    }
    const graph = encodeURIComponent(token.content).replace(/'/g, '%27')
    const drawing = drawings.get(token.content)
    return `<MermaidDiagram graph="${graph}"${drawing ? ` drawing="${drawing}"` : ''} />\n`
  }
}

// Mermaid configuration is global.
// Serialize initialization and rendering so concurrent diagrams and theme changes cannot borrow each other's settings.
export function createMermaidRenderer(load = () => import('mermaid')) {
  let queue = Promise.resolve()
  let nextId = 0
  return (graph, theme) => {
    const pending = queue.then(async () => {
      const { default: mermaid } = await load()
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        // Without this, a failed render() leaves Mermaid's error graphic in a temporary element under document.body. render() rejects with or without it.
        suppressErrorRendering: true,
        theme,
        // The light theme's xychart palette starts with near-white colors, which leave lines and bars almost invisible on the white chart background.
        ...(theme === 'default' ? { themeVariables: { xyChart: { plotColorPalette: '#1f6feb,#e36209,#1a7f37,#cf222e,#57606a' } } } : {}),
      })
      return mermaid.render(`book-diagram-${++nextId}`, graph)
    })
    queue = pending.catch(() => {})
    return pending
  }
}

export const renderMermaid = createMermaidRenderer()

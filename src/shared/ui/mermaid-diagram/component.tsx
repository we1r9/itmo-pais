import { useEffect, useRef, useId } from 'react'
import mermaid from 'mermaid'

mermaid.initialize({ startOnLoad: false, theme: 'dark' })

export const MermaidDiagram = ({ chart }: { chart: string }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const rawId = useId()
  const id = 'm' + rawId.replace(/:/g, '')

  useEffect(() => {
    if (!containerRef.current) return
    let cancelled = false
    mermaid.render(id, chart)
      .then(({ svg }) => {
        if (!cancelled && containerRef.current) containerRef.current.innerHTML = svg
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [chart, id])

  return <div ref={containerRef} />
}

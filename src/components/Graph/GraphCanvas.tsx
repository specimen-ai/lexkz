import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import type { GraphNode, GraphLink } from '../../types'
import { graphNodes, graphLinks } from '../../lib/data'

interface GraphCanvasProps {
  searchQuery: string
  filters: { ref: boolean; amend: boolean; conflict: boolean }
  onNodeClick: (node: GraphNode) => void
}

const linkColors: Record<string, string> = { ref: '#475569', amend: '#28385F', conflict: '#DC2626' }

export function GraphCanvas({ searchQuery, filters, onNodeClick }: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const simRef = useRef<d3.Simulation<GraphNode, GraphLink>>()
  const linksRef = useRef<d3.Selection<SVGLineElement, GraphLink, SVGGElement, unknown>>()
  const nodesRef = useRef<d3.Selection<SVGCircleElement, GraphNode, SVGGElement, unknown>>()
  const labelsRef = useRef<d3.Selection<SVGTextElement, GraphNode, SVGGElement, unknown>>()

  // Init D3
  useEffect(() => {
    const svg = d3.select(svgRef.current!)
    const container = svgRef.current!.parentElement!
    const w = container.clientWidth
    const h = container.clientHeight
    svg.attr('width', w).attr('height', h)

    // Deep clone data
    const nodes: GraphNode[] = graphNodes.map(n => ({ ...n }))
    const links: GraphLink[] = graphLinks.map(l => ({ ...l }))

    // Defs
    const defs = svg.append('defs')
    const glow = defs.append('filter').attr('id', 'glow')
    glow.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur')
    const merge = glow.append('feMerge')
    merge.append('feMergeNode').attr('in', 'blur')
    merge.append('feMergeNode').attr('in', 'SourceGraphic')

    for (const [type, color] of Object.entries(linkColors)) {
      defs.append('marker').attr('id', `arrow-${type}`).attr('viewBox', '0 -5 10 10')
        .attr('refX', 28).attr('markerWidth', 6).attr('markerHeight', 6).attr('orient', 'auto')
        .append('path').attr('d', 'M0,-5L10,0L0,5').attr('fill', color)
    }

    const g = svg.append('g')

    // Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.3, 3])
      .on('zoom', (e) => g.attr('transform', e.transform))
    svg.call(zoom)
    svg.call(zoom.transform, d3.zoomIdentity.translate(w / 2, h / 2).scale(0.9))

    // Links
    linksRef.current = g.append('g').selectAll<SVGLineElement, GraphLink>('line')
      .data(links).enter().append('line')
      .attr('stroke', d => linkColors[d.type])
      .attr('stroke-width', d => d.type === 'conflict' ? 2.5 : 1.5)
      .attr('stroke-dasharray', d => d.type === 'conflict' ? '6,4' : 'none')
      .attr('stroke-opacity', d => d.type === 'conflict' ? 0.9 : 0.5)
      .attr('marker-end', d => `url(#arrow-${d.type})`)
      .style('filter', d => d.type === 'conflict' ? 'url(#glow)' : 'none')

    // Nodes
    nodesRef.current = g.append('g').selectAll<SVGCircleElement, GraphNode>('circle')
      .data(nodes).enter().append('circle')
      .attr('r', d => d.group === 'codex' ? 22 : 16)
      .attr('fill', d => d.conflicts > 0 ? '#1C2236' : d.group === 'codex' ? '#1E2A4A' : '#28385F')
      .attr('stroke', d => d.conflicts > 0 ? '#DC2626' : d.group === 'codex' ? '#3D5080' : '#6A7BA0')
      .attr('stroke-width', d => d.conflicts > 0 ? 2.5 : 1.5)
      .style('filter', d => d.conflicts > 0 ? 'url(#glow)' : 'none')
      .style('cursor', 'pointer')
      .on('click', (_e, d) => onNodeClick(d))
      .call(d3.drag<SVGCircleElement, GraphNode>()
        .on('start', (e, d) => { if (!e.active) simRef.current?.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y })
        .on('drag', (_e, d) => { d.fx = _e.x; d.fy = _e.y })
        .on('end', (e, d) => { if (!e.active) simRef.current?.alphaTarget(0); d.fx = null; d.fy = null })
      )

    // Labels
    labelsRef.current = g.append('g').selectAll<SVGTextElement, GraphNode>('text')
      .data(nodes).enter().append('text')
      .text(d => d.short)
      .attr('font-size', d => d.group === 'codex' ? 11 : 10)
      .attr('font-family', 'Inter, sans-serif')
      .attr('font-weight', 500)
      .attr('fill', '#D1D5DB')
      .attr('text-anchor', 'middle')
      .attr('dy', d => (d.group === 'codex' ? 22 : 16) + 14)
      .style('pointer-events', 'none')

    // Simulation
    simRef.current = d3.forceSimulation<GraphNode>(nodes)
      .force('link', d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(120))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide().radius(40))
      .on('tick', () => {
        linksRef.current!
          .attr('x1', d => (d.source as GraphNode).x ?? 0).attr('y1', d => (d.source as GraphNode).y ?? 0)
          .attr('x2', d => (d.target as GraphNode).x ?? 0).attr('y2', d => (d.target as GraphNode).y ?? 0)
        nodesRef.current!.attr('cx', d => d.x ?? 0).attr('cy', d => d.y ?? 0)
        labelsRef.current!.attr('x', d => d.x ?? 0).attr('y', d => d.y ?? 0)
      })

    // Pulse
    const pulse = setInterval(() => {
      nodesRef.current?.filter(d => d.conflicts > 0)
        .transition().duration(800).attr('stroke-width', 4).attr('stroke-opacity', 1)
        .transition().duration(800).attr('stroke-width', 2.5).attr('stroke-opacity', 0.7)
    }, 1600)

    return () => {
      clearInterval(pulse)
      simRef.current?.stop()
      svg.selectAll('*').remove()
    }
  }, [])

  // Search filter
  useEffect(() => {
    const q = searchQuery.toLowerCase().trim()
    const match = (n: GraphNode) => !q || n.name.toLowerCase().includes(q) || n.short.toLowerCase().includes(q)
    nodesRef.current?.attr('opacity', d => match(d) ? 1 : 0.15)
    labelsRef.current?.attr('opacity', d => match(d) ? 1 : 0.15)
    linksRef.current?.attr('opacity', d => {
      if (!q) return 1
      const s = d.source as GraphNode, t = d.target as GraphNode
      return match(s) || match(t) ? 1 : 0.08
    })
  }, [searchQuery])

  // Filter toggle
  useEffect(() => {
    linksRef.current?.attr('display', d => filters[d.type] ? 'block' : 'none')
  }, [filters])

  return <svg ref={svgRef} className="w-full h-full" />
}

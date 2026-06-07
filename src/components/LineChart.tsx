import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface LineChartProps {
  data: number[];
  labels?: string[];
  size?: { w: number; h: number };
  color?: string;
}

export default function LineChart({
  data,
  labels,
  size = { w: 400, h: 200 },
  color = '#1f8f42',
}: LineChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 20, bottom: 30, left: 40 };
    const width = size.w - margin.left - margin.right;
    const height = size.h - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const x = d3
      .scaleLinear()
      .domain([0, data.length - 1])
      .range([0, width]);

    const yMin = d3.min(data) ?? 0;
    const yMax = d3.max(data) ?? 100;
    const yPadding = (yMax - yMin) * 0.15 || 10;

    const y = d3
      .scaleLinear()
      .domain([Math.max(0, yMin - yPadding), yMax + yPadding])
      .range([height, 0])
      .nice();

    const gradId = `area-grad-${color.replace('#', '')}`;
    const defs = svg.append('defs');
    const gradient = defs
      .append('linearGradient')
      .attr('id', gradId)
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    gradient.append('stop').attr('offset', '0%').attr('stop-color', color).attr('stop-opacity', 0.3);
    gradient.append('stop').attr('offset', '100%').attr('stop-color', color).attr('stop-opacity', 0);

    const yTicks = y.ticks(4);
    g.selectAll('.y-grid')
      .data(yTicks)
      .join('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', (d) => y(d))
      .attr('y2', (d) => y(d))
      .attr('stroke', 'rgba(212, 160, 23, 0.08)')
      .attr('stroke-dasharray', '2,4');

    g.selectAll('.y-label')
      .data(yTicks)
      .join('text')
      .attr('x', -10)
      .attr('y', (d) => y(d))
      .attr('text-anchor', 'end')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'rgba(230, 237, 243, 0.4)')
      .attr('font-size', 10)
      .attr('font-family', '"IBM Plex Sans", sans-serif')
      .text((d) => d);

    if (labels && labels.length > 0) {
      const xTickCount = Math.min(labels.length, 6);
      const step = Math.ceil(labels.length / xTickCount);
      const xIndices = [];
      for (let i = 0; i < labels.length; i += step) xIndices.push(i);
      if (xIndices[xIndices.length - 1] !== labels.length - 1) xIndices.push(labels.length - 1);

      g.selectAll('.x-label')
        .data(xIndices)
        .join('text')
        .attr('x', (d) => x(d))
        .attr('y', height + 20)
        .attr('text-anchor', 'middle')
        .attr('fill', 'rgba(230, 237, 243, 0.4)')
        .attr('font-size', 10)
        .attr('font-family', '"IBM Plex Sans", sans-serif')
        .text((d) => labels[d]);
    }

    const area = d3
      .area<number>()
      .x((_, i) => x(i))
      .y0(height)
      .y1((d) => y(d))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', `url(#${gradId})`)
      .attr('d', area);

    const line = d3
      .line<number>()
      .x((_, i) => x(i))
      .y((d) => y(d))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 2.5)
      .attr('d', line)
      .style('filter', `drop-shadow(0 0 6px ${color}66)`);

    g.selectAll('.data-point')
      .data(data)
      .join('circle')
      .attr('cx', (_, i) => x(i))
      .attr('cy', (d) => y(d))
      .attr('r', 3.5)
      .attr('fill', color)
      .attr('stroke', '#0D1117')
      .attr('stroke-width', 2)
      .style('filter', `drop-shadow(0 0 3px ${color})`);

    const lastIdx = data.length - 1;
    g.append('text')
      .attr('x', x(lastIdx) + 8)
      .attr('y', y(data[lastIdx]))
      .attr('text-anchor', 'start')
      .attr('dominant-baseline', 'middle')
      .attr('fill', color)
      .attr('font-size', 12)
      .attr('font-weight', 'bold')
      .attr('font-family', '"Chakra Petch", sans-serif')
      .text(data[lastIdx]);
  }, [data, labels, size, color]);

  return (
    <svg
      ref={svgRef}
      width={size.w}
      height={size.h}
      viewBox={`0 0 ${size.w} ${size.h}`}
    />
  );
}

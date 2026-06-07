import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { PlayerSkills } from '@/types';

interface RadarChartProps {
  data: PlayerSkills;
  size?: number;
  color?: string;
}

const axes = [
  { key: 'shooting' as const, label: '射门' },
  { key: 'passing' as const, label: '传球' },
  { key: 'defending' as const, label: '防守' },
  { key: 'stamina' as const, label: '体能' },
];

export default function RadarChart({ data, size = 300, color = '#D4A017' }: RadarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const center = size / 2;
    const radius = size * 0.35;
    const levels = 4;
    const angleSlice = (Math.PI * 2) / axes.length;

    const g = svg.append('g').attr('transform', `translate(${center}, ${center})`);

    const rScale = d3.scaleLinear().domain([0, 100]).range([0, radius]);

    for (let i = levels; i > 0; i--) {
      const levelR = (radius / levels) * i;
      const points = axes
        .map((_, idx) => {
          const angle = angleSlice * idx - Math.PI / 2;
          return `${levelR * Math.cos(angle)},${levelR * Math.sin(angle)}`;
        })
        .join(' ');

      g.append('polygon')
        .attr('points', points)
        .attr('fill', 'none')
        .attr('stroke', 'rgba(212, 160, 23, 0.1)')
        .attr('stroke-width', 1);
    }

    axes.forEach((_, idx) => {
      const angle = angleSlice * idx - Math.PI / 2;
      g.append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', radius * Math.cos(angle))
        .attr('y2', radius * Math.sin(angle))
        .attr('stroke', 'rgba(212, 160, 23, 0.15)')
        .attr('stroke-width', 1);
    });

    const dataPoints = axes.map((axis, idx) => {
      const angle = angleSlice * idx - Math.PI / 2;
      const value = data[axis.key];
      return [rScale(value) * Math.cos(angle), rScale(value) * Math.sin(angle)] as [number, number];
    });

    const dataLine = dataPoints.map((d) => d.join(',')).join(' ');

    const gradId = `radar-grad-${color.replace('#', '')}`;
    const defs = svg.append('defs');
    const gradient = defs.append('radialGradient').attr('id', gradId);
    gradient.append('stop').attr('offset', '0%').attr('stop-color', color).attr('stop-opacity', 0.4);
    gradient.append('stop').attr('offset', '100%').attr('stop-color', color).attr('stop-opacity', 0.05);

    g.append('polygon')
      .attr('points', dataLine)
      .attr('fill', `url(#${gradId})`)
      .attr('stroke', color)
      .attr('stroke-width', 2)
      .style('filter', `drop-shadow(0 0 8px ${color}66)`);

    dataPoints.forEach((point) => {
      g.append('circle')
        .attr('cx', point[0])
        .attr('cy', point[1])
        .attr('r', 4)
        .attr('fill', color)
        .attr('stroke', '#0D1117')
        .attr('stroke-width', 2)
        .style('filter', `drop-shadow(0 0 4px ${color})`);
    });

    axes.forEach((axis, idx) => {
      const angle = angleSlice * idx - Math.PI / 2;
      const labelR = radius + 24;
      const x = labelR * Math.cos(angle);
      const y = labelR * Math.sin(angle);

      g.append('text')
        .attr('x', x)
        .attr('y', y)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', 'rgba(230, 237, 243, 0.7)')
        .attr('font-size', 12)
        .attr('font-family', '"Chakra Petch", sans-serif')
        .text(axis.label);

      g.append('text')
        .attr('x', rScale(data[axis.key]) * Math.cos(angle))
        .attr('y', rScale(data[axis.key]) * Math.sin(angle) - 10)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', color)
        .attr('font-size', 11)
        .attr('font-weight', 'bold')
        .attr('font-family', '"Chakra Petch", sans-serif')
        .text(data[axis.key]);
    });
  }, [data, size, color]);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
    />
  );
}

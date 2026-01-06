import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface LossCurveProps {
  lossHistory: Array<{ epoch: number; loss: number }>;
  width?: number;
  height?: number;
}

const LossCurve: React.FC<LossCurveProps> = ({
  lossHistory,
  width = 600,
  height = 300,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || lossHistory.length === 0) return;

    const margin = { top: 20, right: 20, bottom: 40, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3
      .select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3
      .scaleLinear()
      .domain([0, d3.max(lossHistory, (d) => d.epoch) || 1])
      .range([0, innerWidth]);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(lossHistory, (d) => d.loss) || 1])
      .range([innerHeight, 0])
      .nice();

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(10);
    const yAxis = d3.axisLeft(yScale).ticks(5);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .style('color', '#9CA3AF');

    g.append('g')
      .call(yAxis)
      .style('color', '#9CA3AF');

    // Labels
    g.append('text')
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight + 35)
      .attr('text-anchor', 'middle')
      .style('fill', '#9CA3AF')
      .text('Epoch');

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerHeight / 2)
      .attr('y', -45)
      .attr('text-anchor', 'middle')
      .style('fill', '#9CA3AF')
      .text('Loss');

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .call(yAxis.tickSize(-innerWidth).tickFormat(() => ''))
      .style('stroke', '#374151')
      .style('stroke-opacity', 0.3);

    // Line generator
    const line = d3
      .line<{ epoch: number; loss: number }>()
      .x((d) => xScale(d.epoch))
      .y((d) => yScale(d.loss))
      .curve(d3.curveMonotoneX);

    // Area generator for gradient fill
    const area = d3
      .area<{ epoch: number; loss: number }>()
      .x((d) => xScale(d.epoch))
      .y0(innerHeight)
      .y1((d) => yScale(d.loss))
      .curve(d3.curveMonotoneX);

    // Draw gradient area
    const gradient = svg
      .append('defs')
      .append('linearGradient')
      .attr('id', 'loss-gradient')
      .attr('x1', '0%')
      .attr('x2', '0%')
      .attr('y1', '0%')
      .attr('y2', '100%');

    gradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#667eea')
      .attr('stop-opacity', 0.3);

    gradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#667eea')
      .attr('stop-opacity', 0);

    g.append('path')
      .datum(lossHistory)
      .attr('fill', 'url(#loss-gradient)')
      .attr('d', area);

    // Draw line
    g.append('path')
      .datum(lossHistory)
      .attr('fill', 'none')
      .attr('stroke', '#667eea')
      .attr('stroke-width', 2)
      .attr('d', line);

    // Draw points
    g.selectAll('.loss-point')
      .data(lossHistory)
      .enter()
      .append('circle')
      .attr('class', 'loss-point')
      .attr('cx', (d) => xScale(d.epoch))
      .attr('cy', (d) => yScale(d.loss))
      .attr('r', 3)
      .attr('fill', '#667eea')
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)
      .on('mouseover', function (event, d) {
        d3.select(this).attr('r', 5);

        // Tooltip
        const tooltip = g
          .append('g')
          .attr('class', 'tooltip')
          .attr('transform', `translate(${xScale(d.epoch)},${yScale(d.loss) - 20})`);

        tooltip
          .append('rect')
          .attr('x', -40)
          .attr('y', -20)
          .attr('width', 80)
          .attr('height', 18)
          .attr('fill', '#1F2937')
          .attr('rx', 4);

        tooltip
          .append('text')
          .attr('text-anchor', 'middle')
          .attr('dy', -8)
          .style('fill', '#fff')
          .style('font-size', '12px')
          .text(`Loss: ${d.loss.toFixed(4)}`);
      })
      .on('mouseout', function () {
        d3.select(this).attr('r', 3);
        g.selectAll('.tooltip').remove();
      });

  }, [lossHistory, width, height]);

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-2 text-gray-200">Loss Curve</h3>
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default LossCurve;

import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface DataPoint {
  x: number;
  y: number;
  label?: number;
}

interface ScatterPlotProps {
  data: DataPoint[];
  width?: number;
  height?: number;
  predictions?: number[];
  decisionBoundary?: Array<{ x: number; y: number }>;
}

const ScatterPlot: React.FC<ScatterPlotProps> = ({
  data,
  width = 600,
  height = 400,
  predictions,
  decisionBoundary,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const margin = { top: 20, right: 20, bottom: 40, left: 50 };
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
    const xExtent = d3.extent(data, (d) => d.x) as [number, number];
    const yExtent = d3.extent(data, (d) => d.y) as [number, number];

    const xScale = d3
      .scaleLinear()
      .domain([xExtent[0] - 1, xExtent[1] + 1])
      .range([0, innerWidth]);

    const yScale = d3
      .scaleLinear()
      .domain([yExtent[0] - 1, yExtent[1] + 1])
      .range([innerHeight, 0]);

    // Axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .style('color', '#9CA3AF');

    g.append('g')
      .call(yAxis)
      .style('color', '#9CA3AF');

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis.tickSize(-innerHeight).tickFormat(() => ''))
      .style('stroke', '#374151')
      .style('stroke-opacity', 0.3);

    g.append('g')
      .attr('class', 'grid')
      .call(yAxis.tickSize(-innerWidth).tickFormat(() => ''))
      .style('stroke', '#374151')
      .style('stroke-opacity', 0.3);

    // Draw decision boundary if provided
    if (decisionBoundary && decisionBoundary.length > 0) {
      const line = d3
        .line<{ x: number; y: number }>()
        .x((d) => xScale(d.x))
        .y((d) => yScale(d.y));

      g.append('path')
        .datum(decisionBoundary)
        .attr('fill', 'none')
        .attr('stroke', '#10B981')
        .attr('stroke-width', 2)
        .attr('d', line);
    }

    // Color scale
    const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

    // Draw data points
    g.selectAll('.point')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'point')
      .attr('cx', (d) => xScale(d.x))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', 5)
      .attr('fill', (d, i) => {
        if (predictions && predictions[i] !== undefined) {
          return colorScale(predictions[i].toString());
        }
        return d.label !== undefined ? colorScale(d.label.toString()) : '#667eea';
      })
      .attr('opacity', 0.7)
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)
      .on('mouseover', function () {
        d3.select(this).attr('r', 7).attr('opacity', 1);
      })
      .on('mouseout', function () {
        d3.select(this).attr('r', 5).attr('opacity', 0.7);
      });

  }, [data, width, height, predictions, decisionBoundary]);

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default ScatterPlot;

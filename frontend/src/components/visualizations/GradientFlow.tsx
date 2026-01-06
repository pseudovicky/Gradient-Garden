import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface GradientFlowProps {
  gradients: Array<{ name: string; values: number[] }>;
  width?: number;
  height?: number;
}

const GradientFlow: React.FC<GradientFlowProps> = ({
  gradients,
  width = 600,
  height = 300,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || gradients.length === 0) return;

    const margin = { top: 20, right: 20, bottom: 40, left: 100 };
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

    // Calculate gradient magnitudes
    const gradientData = gradients.map((grad) => ({
      name: grad.name,
      magnitude: Math.sqrt(
        grad.values.reduce((sum, val) => sum + val * val, 0) / grad.values.length
      ),
    }));

    // Scales
    const xScale = d3
      .scaleLinear()
      .domain([0, d3.max(gradientData, (d) => d.magnitude) || 1])
      .range([0, innerWidth]);

    const yScale = d3
      .scaleBand()
      .domain(gradientData.map((d) => d.name))
      .range([0, innerHeight])
      .padding(0.2);

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(5);
    const yAxis = d3.axisLeft(yScale);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .style('color', '#9CA3AF');

    g.append('g')
      .call(yAxis)
      .style('color', '#9CA3AF');

    // Draw bars
    g.selectAll('.gradient-bar')
      .data(gradientData)
      .enter()
      .append('rect')
      .attr('class', 'gradient-bar')
      .attr('x', 0)
      .attr('y', (d) => yScale(d.name) || 0)
      .attr('width', 0)
      .attr('height', yScale.bandwidth())
      .attr('fill', '#764ba2')
      .transition()
      .duration(500)
      .attr('width', (d) => xScale(d.magnitude));

    // Add value labels
    g.selectAll('.gradient-label')
      .data(gradientData)
      .enter()
      .append('text')
      .attr('class', 'gradient-label')
      .attr('x', (d) => xScale(d.magnitude) + 5)
      .attr('y', (d) => (yScale(d.name) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .style('fill', '#9CA3AF')
      .style('font-size', '12px')
      .text((d) => d.magnitude.toExponential(2));

  }, [gradients, width, height]);

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-2 text-gray-200">Gradient Magnitudes</h3>
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default GradientFlow;

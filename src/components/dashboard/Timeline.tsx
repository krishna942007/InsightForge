"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";

import { useAppStore } from "@/lib/store";

const EMPTY_EVENTS: any[] = [];

export function Timeline() {
  const d3Container = useRef<SVGSVGElement | null>(null);
  
  // Select active project events
  const data = useAppStore(state => {
      const activeProj = state.projects.find(p => p._id === state.activeProjectId || p.id === state.activeProjectId);
      return activeProj ? activeProj.events : EMPTY_EVENTS;
  });

  useEffect(() => {
    if (d3Container.current && data.length > 0) {
      const svg = d3.select(d3Container.current);
      svg.selectAll("*").remove(); // Clear previous render

      const width = d3Container.current.parentElement?.clientWidth || 600;
      const height = d3Container.current.parentElement?.clientHeight || 300;
      const margin = { top: 40, right: 40, bottom: 40, left: 40 };

      // Scales
      const parsedData = data.map(d => ({ ...d, date: new Date(d.date) }));
      const minDate = d3.min(parsedData, d => d.date) || new Date();
      const maxDate = d3.max(parsedData, d => d.date) || new Date();
      
      const x = d3.scaleTime()
        .domain([minDate, maxDate])
        .range([margin.left, width - margin.right]);

      // Base Line
      svg.append("line")
        .attr("x1", margin.left)
        .attr("y1", height / 2)
        .attr("x2", width - margin.right)
        .attr("y2", height / 2)
        .attr("stroke", "rgba(255, 255, 255, 0.2)")
        .attr("stroke-width", 2);

      // Color mapping
      const colors: Record<string, string> = {
          upload: "#00f0ff", // cyan
          experiment: "#ff0055", // fuchsia
          insight: "#39ff14", // neon green
      };

      // Nodes
      const nodes = svg.selectAll("g.node")
        .data(parsedData)
        .enter()
        .append("g")
        .attr("class", "node")
        .attr("transform", d => `translate(${x(d.date)}, ${height / 2})`);

      // Hover Tooltip logic
      const tooltip = d3.select(d3Container.current.parentElement)
        .append("div")
        .style("position", "absolute")
        .style("visibility", "hidden")
        .style("background", "rgba(0,0,0,0.8)")
        .style("border", "1px solid rgba(255,255,255,0.1)")
        .style("backdrop-filter", "blur(10px)")
        .style("color", "white")
        .style("padding", "8px 12px")
        .style("border-radius", "8px")
        .style("font-size", "12px")
        .style("font-family", "monospace")
        .style("pointer-events", "none")
        .style("z-index", 100);

      nodes.append("circle")
        .attr("r", 0) // start small for animation
        .attr("fill", d => colors[d.type])
        .attr("stroke", "white")
        .attr("stroke-width", 2)
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            d3.select(this)
              .transition().duration(200)
              .attr("r", 12)
              .attr("stroke-width", 3);
            
            tooltip.html(`<strong>${d.title}</strong><br/>${d.date.toLocaleDateString()}`)
              .style("visibility", "visible");
        })
        .on("mousemove", function(event) {
            tooltip.style("top", `${event.pageY - 60}px`)
                   .style("left", `${event.pageX + 10}px`);
        })
        .on("mouseout", function() {
            d3.select(this)
              .transition().duration(200)
              .attr("r", 8)
              .attr("stroke-width", 2);
            tooltip.style("visibility", "hidden");
        })
        .transition() // Entrance animation
        .duration(800)
        .delay((d, i) => i * 100)
        .attr("r", 8);

    }
  }, [data]); // Re-run D3 logic when global data array changes

  return (
    <div className="w-full h-full relative">
      <svg className="w-full h-full" ref={d3Container} />
    </div>
  );
}


import React, { useEffect, useRef, useState } from 'react';
import { 
  select, 
  scaleLinear, 
  scalePoint, 
  scaleOrdinal, 
  axisBottom 
} from 'd3';
import { TrendData } from '../types';

interface TrendRadarProps {
  data: TrendData[];
  onRefresh: () => void;
  isLoading: boolean;
  lastUpdated: Date | null;
}

const TrendRadar: React.FC<TrendRadarProps> = ({ data, onRefresh, isLoading, lastUpdated }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    let interval: number | undefined;
    if (autoRefresh) {
      // Auto-refresh every 60 seconds
      interval = window.setInterval(() => {
        onRefresh();
      }, 60000);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [autoRefresh, onRefresh]);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const width = 800;
    const height = 500;
    const margin = { top: 40, right: 120, bottom: 40, left: 140 };
    const isDark = document.documentElement.classList.contains('dark');

    const svg = select(svgRef.current);
    svg.selectAll("*").remove();

    const x = scaleLinear()
      .domain([0, 100])
      .range([margin.left, width - margin.right]);

    const y = scalePoint()
      .domain(data.map(d => d.name))
      .range([margin.top, height - margin.bottom])
      .padding(1);

    const categories = ['Frontend', 'Backend', 'Database', 'DevOps', 'AI/ML', 'Cloud', 'Language'];
    const color = scaleOrdinal<string>()
      .domain(categories)
      .range(['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ec4899', '#06b6d4', '#ef4444']);

    // Grid lines
    svg.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(0, ${height - margin.bottom})`)
      .call(axisBottom(x).ticks(5).tickSize(-height + margin.top + margin.bottom).tickFormat(() => ""))
      .attr("stroke", isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)")
      .attr("stroke-dasharray", "4,4");

    // Horizontal segments
    const groups = svg.selectAll(".trend-group")
      .data(data)
      .enter()
      .append("g")
      .attr("class", "trend-group");

    groups.append("line")
      .attr("x1", margin.left)
      .attr("x2", d => x(d.value))
      .attr("y1", d => y(d.name)!)
      .attr("y2", d => y(d.name)!)
      .attr("stroke", d => color(d.category))
      .attr("stroke-width", 2)
      .attr("opacity", 0.4);

    // Points
    groups.append("circle")
      .attr("cx", d => x(d.value))
      .attr("cy", d => y(d.name)!)
      .attr("r", 8)
      .attr("fill", d => color(d.category))
      .attr("filter", "drop-shadow(0 0 8px rgba(59, 130, 246, 0.3))")
      .attr("class", "cursor-pointer transition-transform hover:scale-125");

    // Labels
    groups.append("text")
      .attr("x", margin.left - 15)
      .attr("y", d => y(d.name)!)
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .attr("fill", isDark ? "#9ca3af" : "#4b5563")
      .attr("font-size", "13px")
      .attr("font-weight", "500")
      .text(d => d.name);

    groups.append("text")
      .attr("x", d => x(d.value) + 15)
      .attr("y", d => y(d.name)!)
      .attr("dy", "0.35em")
      .attr("fill", isDark ? "white" : "#1e293b")
      .attr("font-size", "11px")
      .attr("class", "mono")
      .text(d => `${d.value}%`);

    // Category Legend
    const legend = svg.append("g")
      .attr("transform", `translate(${width - margin.right + 25}, ${margin.top})`);

    categories.forEach((cat, i) => {
      const g = legend.append("g")
        .attr("transform", `translate(0, ${i * 22})`);
      g.append("circle").attr("r", 5).attr("fill", color(cat));
      g.append("text")
        .attr("x", 12)
        .attr("y", 4)
        .attr("fill", isDark ? "#9ca3af" : "#4b5563")
        .attr("font-size", "11px")
        .attr("font-weight", "600")
        .text(cat);
    });

  }, [data]);

  return (
    <div className="w-full glass rounded-3xl p-8 overflow-hidden transition-all border border-gray-200/50 dark:border-white/5 shadow-2xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Adoption Velocity</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Granular market sentiment by ecosystem</p>
          {lastUpdated && (
            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase mt-1">
              Last Sync: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-4 bg-gray-50 dark:bg-white/5 p-1.5 rounded-2xl border border-gray-200 dark:border-white/10">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
              autoRefresh 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                : 'text-gray-500 dark:text-gray-400 hover:text-blue-500'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? 'bg-white animate-pulse' : 'bg-gray-400'}`}></span>
            Auto-Intel
          </button>
          
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className={`p-2 rounded-xl transition-all ${
              isLoading 
                ? 'bg-blue-600/10 text-blue-500 cursor-not-allowed' 
                : 'text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-white/5 shadow-sm active:scale-90'
            }`}
            title="Refresh Analysis"
          >
            <svg 
              className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      <div className={`flex justify-center overflow-x-auto transition-opacity duration-500 ${isLoading ? 'opacity-30 pointer-events-none grayscale' : 'opacity-100'}`}>
        <svg ref={svgRef} width="800" height="500" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet" className="max-w-full drop-shadow-2xl"></svg>
      </div>
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/10 dark:bg-black/10 backdrop-blur-[1px] pointer-events-none">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest animate-pulse">Processing New Vectors...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrendRadar;

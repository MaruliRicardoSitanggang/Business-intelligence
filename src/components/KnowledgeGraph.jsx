import React, { useEffect, useRef } from 'react';
import { Network } from 'vis-network';
import networkData from '../data/networkData.json';
import { useSearch } from '../context/SearchContext';

export default function KnowledgeGraph() {
  const containerRef = useRef(null);
  const networkRef = useRef(null);
  const originalNodesRef = useRef({});
  const { searchQuery } = useSearch();

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Validasi Nodes: Pastikan node punya ID yang valid
    const validNodes = (networkData.nodes || []).filter(n => n.id !== undefined && n.id !== null);

    const nodes = validNodes.map(node => {
      let nodeColor = '#cbd5e1'; // Warna default
      
      // Mengatasi perbedaan penamaan atribut (group atau Node Type)
      const nodeType = node['Node Type'] || node.group || '';
      
      if (nodeType === 'Person') nodeColor = '#60a5fa'; 
      else if (nodeType === 'Song') nodeColor = '#4ade80'; 
      else if (nodeType === 'RecordLabel') nodeColor = '#f87171'; 
      else if (nodeType === 'Album') nodeColor = '#facc15'; 
      else if (nodeType === 'MusicalGroup') nodeColor = '#c084fc'; 

      const formattedNode = {
        id: node.id,
        label: node.name || node.label || `Node ${node.id}`,
        group: nodeType,
        value: 10,
        color: { background: nodeColor, border: nodeColor },
        font: { color: '#e2e8f0', size: 14 }
      };
      
      originalNodesRef.current[node.id] = formattedNode;
      return formattedNode;
    });

    // 2. Validasi Edges: Tangani baik atribut "links" maupun "edges", lalu petakan source/target ke from/to
    const rawEdges = networkData.links || networkData.edges || [];
    const edges = rawEdges
      .filter(link => link.source !== undefined && link.target !== undefined)
      .map(link => ({
        from: link.source,
        to: link.target,
        color: { color: '#475569', highlight: '#94a3b8' },
        arrows: 'to', 
      }));

    // Cek di konsol untuk memastikan data masuk
    console.log("Total Nodes loaded:", nodes.length);
    console.log("Total Edges loaded:", edges.length);

    const data = { nodes, edges };
    
    // 3. Optimasi Keras untuk Data 3000+ Node
    const options = {
      nodes: { 
        shape: 'dot', 
        scaling: { min: 10, max: 30 } 
      },
      edges: { 
        width: 1, 
        smooth: false // MATIKAN garis lengkung agar komputer tidak hang
      },
      layout: {
        improvedLayout: false // MATIKAN kalkulasi posisi agar muat lebih cepat
      },
      physics: {
        barnesHut: { 
          gravitationalConstant: -2000, 
          centralGravity: 0.3, 
          springLength: 150 
        },
        stabilization: {
          enabled: true,
          iterations: 50 // Turunkan iterasi stabilisasi awal
        }
      },
      interaction: { 
        hover: true, 
        tooltipDelay: 200,
        hideEdgesOnDrag: true, 
        hideEdgesOnZoom: true  
      }
    };

    networkRef.current = new Network(containerRef.current, data, options);

    // 4. Fitur Interaktif (Klik)
    networkRef.current.on("click", function (params) {
      if (!networkRef.current) return;
      const nodesData = networkRef.current.body.data.nodes;
      const allNodes = nodesData.get();

      if (params.nodes.length > 0) {
        const selectedNodeId = params.nodes[0];
        const connectedNodes = networkRef.current.getConnectedNodes(selectedNodeId);
        
        const updateArray = allNodes.map(node => {
          if (node.id === selectedNodeId || connectedNodes.includes(node.id)) {
            return { ...originalNodesRef.current[node.id], id: node.id };
          } else {
            return { id: node.id, color: 'rgba(200,200,200,0.1)', font: { color: 'rgba(200,200,200,0.1)' } };
          }
        });
        nodesData.update(updateArray);
      } else {
        nodesData.update(Object.values(originalNodesRef.current));
      }
    });

    return () => {
      if (networkRef.current) networkRef.current.destroy();
    };
  }, []);

  // 5. Fitur Interaktif (Cari)
  useEffect(() => {
    if (!networkRef.current) return;
    const network = networkRef.current;
    const nodesData = network.body.data.nodes;
    const allNodes = nodesData.get();
    
    if (!searchQuery || searchQuery.trim() === '') {
      nodesData.update(Object.values(originalNodesRef.current));
      return;
    }

    const query = searchQuery.toLowerCase();
    let foundNodeId = null;

    const updateArray = allNodes.map(node => {
      if ((node.label || '').toLowerCase().includes(query)) {
        if (!foundNodeId) foundNodeId = node.id;
        return { ...originalNodesRef.current[node.id], id: node.id };
      } else {
        return { id: node.id, color: 'rgba(200,200,200,0.1)', font: { color: 'rgba(200,200,200,0.1)' } };
      }
    });

    nodesData.update(updateArray);

    if (foundNodeId) {
      network.focus(foundNodeId, {
        scale: 1.5,
        animation: { duration: 800, easingFunction: 'easeInOutQuad' }
      });
    }
  }, [searchQuery]);

  return <div ref={containerRef} className="w-full h-full outline-none" />;
}
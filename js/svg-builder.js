function buildSystemSVG(prefix, isInteractive) {
    const states = [
        // Inbound (Vertical Left)
        { id: 'i0', cx: 200, cy: 100 },
        { id: 'i1', cx: 200, cy: 180 },
        { id: 'i2', cx: 200, cy: 260 },
        { id: 'i3', cx: 200, cy: 340 },
        { id: 'i4', cx: 200, cy: 420 },
        { id: 'i5', cx: 200, cy: 500 },
        { id: 'i6', cx: 200, cy: 580 },
        { id: 'i7', cx: 200, cy: 660 },
        { id: 'i8', cx: 200, cy: 740 },
        { id: 'i9', cx: 200, cy: 820 },
        { id: 'i10', cx: 200, cy: 900 },
        { id: 'i11', cx: 200, cy: 980, isFinal: true },
        
        // Outbound (Vertical Right)
        { id: 'o0', cx: 1400, cy: 140 },
        { id: 'o1', cx: 1400, cy: 220 },
        { id: 'o2', cx: 1400, cy: 300 },
        { id: 'o3', cx: 1400, cy: 380 },
        { id: 'o4', cx: 1400, cy: 460 },
        { id: 'o5', cx: 1400, cy: 540 },
        { id: 'o6', cx: 1400, cy: 620 },
        { id: 'o7', cx: 1400, cy: 700 },
        { id: 'o8', cx: 1400, cy: 780 },
        { id: 'o9', cx: 1400, cy: 860, isFinal: true }
    ];

    const arcs = [
        { from: 'i0', to: 'i1', label: 'arrive' }, { from: 'i1', to: 'i2', label: 'register' }, { from: 'i2', to: 'i3', label: 'dock' },
        { from: 'i1', to: 'i0', label: 'docs_fail', isLoop: true, cx1: 290, cy1: 140 },
        { from: 'i3', to: 'i4', label: 'unload' }, { from: 'i4', to: 'i5', label: 'stage' }, 
        { from: 'i4', to: 'i3', label: 'qc_fail', isLoop: true, cx1: 300, cy1: 380 },
        { from: 'i5', to: 'i6', label: 'undock' }, { from: 'i6', to: 'i7', label: 'depart' },
        { from: 'i7', to: 'i8', label: 'confirmed' }, { from: 'i8', to: 'i9', label: 'store' }, { from: 'i9', to: 'i10', label: 'rack_place' }, { from: 'i10', to: 'i11', label: 'done' },
        
        { from: 'o0', to: 'o1', label: 'pick_order' }, { from: 'o1', to: 'o2', label: 'transport' }, 
        { from: 'o2', to: 'o1', label: 'repack', isLoop: true, cx1: 1300, cy1: 260 },
        { from: 'o2', to: 'o3', label: 'stage_out' },
        { from: 'o3', to: 'o4', label: 'await_truck' }, { from: 'o4', to: 'o5', label: 'truck_arrives' }, 
        { from: 'o4', to: 'o3', label: 'truck_delayed', isLoop: true, cx1: 1260, cy1: 420 },
        { from: 'o5', to: 'o6', label: 'dock_out' }, { from: 'o6', to: 'o7', label: 'load_truck' },
        { from: 'o7', to: 'o8', label: 'undock_out' }, { from: 'o8', to: 'o9', label: 'depart_out' }
    ];

    const places = [
        { id: 'gate', name: 'p_gate', cx: 800, cy: 200, color: 'var(--color-gate)', tokens: 1, path: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2Z M7 11V7a5 5 0 0 1 10 0v4' },
        { id: 'ramps', name: 'p_ramps', cx: 800, cy: 400, color: 'var(--color-ramp)', tokens: 12, path: 'M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z M6 18h12 M6 14h12 M10 16h4v6h-4z' },
        { id: 'vhs', name: 'p_vhs', cx: 800, cy: 600, color: 'var(--color-vhs)', tokens: 3, path: 'M10 17h4V5H2v12h3 M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h2 M7.5 17.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M17.5 17.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z' },
        { id: 'sgs', name: 'p_sgs', cx: 800, cy: 800, color: 'var(--color-sgs)', tokens: 2, path: 'M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5' }
    ];

    const pnArcs = [
        // Internal PN connections (logical flow of logistics)
        { type: 'internal', from: 'gate', to: 'ramps', label: 'in_flow' },
        { type: 'internal', from: 'ramps', to: 'vhs', label: 'in_flow' },
        { type: 'internal', from: 'vhs', to: 'sgs', label: 'in_flow' },
        { type: 'internal', from: 'sgs', to: 'vhs', label: 'out_flow' },
        { type: 'internal', from: 'vhs', to: 'ramps', label: 'out_flow' },
        { type: 'internal', from: 'ramps', to: 'gate', label: 'out_flow' },

        // Inbound
        { type: 'consume', place: 'gate', event: 'register', state: 'i1', color: 'var(--color-gate)' },
        { type: 'consume', place: 'ramps', event: 'dock', state: 'i2', color: 'var(--color-ramp)' },
        { type: 'consume', place: 'vhs', event: 'unload', state: 'i3', color: 'var(--color-vhs)' },
        { type: 'consume', place: 'gate', event: 'undock', state: 'i5', color: 'var(--color-gate)' },
        { type: 'consume', place: 'sgs', event: 'store', state: 'i8', color: 'var(--color-sgs)' },
        
        { type: 'free', place: 'gate', event: 'dock', state: 'i3', color: 'var(--color-gate)' },
        { type: 'free', place: 'vhs', event: 'undock', state: 'i6', color: 'var(--color-vhs)' },
        { type: 'free', place: 'ramps', event: 'depart', state: 'i7', color: 'var(--color-ramp)' },
        { type: 'free', place: 'gate', event: 'depart', state: 'i7', color: 'var(--color-gate)' },
        { type: 'free', place: 'sgs', event: 'done', state: 'i11', color: 'var(--color-sgs)' },
        { type: 'free', place: 'vhs', event: 'qc_fail', state: 'i3', color: 'var(--color-vhs)' },
        
        // Outbound
        { type: 'consume', place: 'sgs', event: 'pick_order', state: 'o0', color: 'var(--color-sgs)' },
        { type: 'consume', place: 'vhs', event: 'stage_out', state: 'o2', color: 'var(--color-vhs)' },
        { type: 'consume', place: 'gate', event: 'truck_arrives', state: 'o4', color: 'var(--color-gate)' },
        { type: 'consume', place: 'ramps', event: 'dock_out', state: 'o5', color: 'var(--color-ramp)' },
        { type: 'consume', place: 'vhs', event: 'load_truck', state: 'o6', color: 'var(--color-vhs)' },
        { type: 'consume', place: 'gate', event: 'undock_out', state: 'o7', color: 'var(--color-gate)' },
        
        { type: 'free', place: 'sgs', event: 'stage_out', state: 'o3', color: 'var(--color-sgs)' },
        { type: 'free', place: 'vhs', event: 'await_truck', state: 'o4', color: 'var(--color-vhs)' },
        { type: 'free', place: 'gate', event: 'dock_out', state: 'o6', color: 'var(--color-gate)' },
        { type: 'free', place: 'ramps', event: 'undock_out', state: 'o8', color: 'var(--color-ramp)' },
        { type: 'free', place: 'vhs', event: 'undock_out', state: 'o8', color: 'var(--color-vhs)' },
        { type: 'free', place: 'gate', event: 'depart_out', state: 'o9', color: 'var(--color-gate)' }
    ];

    let svg = `<svg class="system-diagram" id="${prefix}diagram" width="100%" height="100%" style="width:100%;height:100%;min-height:500px;" viewBox="0 0 1600 1100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="${prefix}arrow-blue" markerWidth="8" markerHeight="8" refX="26" refY="4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M0,0 L0,8 L8,4 z" fill="var(--accent-blue)"/>
          </marker>
          <marker id="${prefix}arrow-violet" markerWidth="8" markerHeight="8" refX="26" refY="4" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M0,0 L0,8 L8,4 z" fill="var(--accent-violet)"/>
          </marker>
          
          <!-- PN Markers -->
          <marker id="${prefix}arrow-gate" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="var(--color-gate)"/>
          </marker>
          <marker id="${prefix}arrow-ramps" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="var(--color-ramp)"/>
          </marker>
          <marker id="${prefix}arrow-vhs" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="var(--color-vhs)"/>
          </marker>
          <marker id="${prefix}arrow-sgs" markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="var(--color-sgs)"/>
          </marker>
          
          <filter id="${prefix}glow-filter">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        <!-- Titulos de zonas -->
        <rect x="50" y="10" width="300" height="30" rx="8" fill="rgba(58,134,255,0.1)" stroke="var(--accent-blue)" stroke-width="1"/>
        <text x="200" y="30" text-anchor="middle" fill="var(--accent-blue)" font-size="16" font-family="var(--font-display)" font-weight="600" letter-spacing="1">AFD — INBOUND</text>
        
        <rect x="710" y="10" width="180" height="30" rx="8" fill="rgba(0,212,255,0.1)" stroke="var(--accent-cyan)" stroke-width="1"/>
        <text x="800" y="30" text-anchor="middle" fill="var(--accent-cyan)" font-size="16" font-family="var(--font-display)" font-weight="600" letter-spacing="1">RED DE PETRI</text>
        
        <rect x="1250" y="10" width="300" height="30" rx="8" fill="rgba(124,58,237,0.1)" stroke="var(--accent-violet)" stroke-width="1"/>
        <text x="1400" y="30" text-anchor="middle" fill="var(--accent-violet)" font-size="16" font-family="var(--font-display)" font-weight="600" letter-spacing="1">AFD — OUTBOUND</text>
        
        <line x1="450" y1="20" x2="450" y2="1080" stroke="var(--glass-border)" stroke-width="1" stroke-dasharray="6 4"/>
        <line x1="1150" y1="20" x2="1150" y2="1080" stroke="var(--glass-border)" stroke-width="1" stroke-dasharray="6 4"/>
    `;

    let svgArcs = '';
    
    // Initial states arrows
    svgArcs += `<path d="M 120 100 L 175 100" stroke="var(--accent-blue)" stroke-width="2" marker-end="url(#${prefix}arrow-blue)" fill="none"/>
                <text x="140" y="90" font-family="var(--font-mono)" font-size="12" fill="var(--accent-blue)">start</text>`;
                
    svgArcs += `<path d="M 1320 140 L 1375 140" stroke="var(--accent-violet)" stroke-width="2" marker-end="url(#${prefix}arrow-violet)" fill="none"/>
                <text x="1340" y="130" font-family="var(--font-mono)" font-size="12" fill="var(--accent-violet)">start</text>`;
    
    arcs.forEach(arc => {
        const fromState = states.find(s => s.id === arc.from);
        const toState = states.find(s => s.id === arc.to);
        const isBlue = arc.from.startsWith('i');
        const arrow = isBlue ? `${prefix}arrow-blue` : `${prefix}arrow-violet`;
        const color = isBlue ? 'var(--accent-blue)' : 'var(--accent-violet)';
        
        let midX, midY;
        if (arc.isLoop) {
            midX = arc.cx1;
            midY = arc.cy1;
            svgArcs += `<path d="M ${fromState.cx} ${fromState.cy} Q ${midX} ${midY} ${toState.cx} ${toState.cy}" 
                          stroke="${color}" stroke-width="2" opacity="0.6" marker-end="url(#${arrow})" fill="none"/>`;
            midX = (fromState.cx + toState.cx)/2 * 0.5 + arc.cx1 * 0.5;
            midY = (fromState.cy + toState.cy)/2 * 0.5 + arc.cy1 * 0.5;
            if (isBlue) midX += 30; else midX -= 30;
        } else {
            midX = fromState.cx;
            midY = (fromState.cy + toState.cy) / 2;
            svgArcs += `<path d="M ${fromState.cx} ${fromState.cy} L ${toState.cx} ${toState.cy}" 
                          stroke="${color}" stroke-width="2" opacity="0.6" marker-end="url(#${arrow})" fill="none"/>`;
        }
        
        svgArcs += `
            <g class="hover-node" data-info="${arc.label}">
              <rect x="${midX - (arc.label.length * 4)}" y="${midY - 18}" width="${arc.label.length * 8}" height="20" fill="var(--bg-deep)" rx="4" opacity="0.8"/>
              <text x="${midX}" y="${midY - 4}" text-anchor="middle" fill="#e2e8f0" font-size="11" font-family="var(--font-mono)" letter-spacing="0.5">${arc.label}</text>
            </g>
        `;
    });

    // Draw PN Arcs (Resource bindings directly to Nodes & Internal PN Arcs)
    pnArcs.forEach(pn => {
        if (pn.type === 'internal') {
            const p1 = places.find(pl => pl.id === pn.from);
            const p2 = places.find(pl => pl.id === pn.to);
            if (!p1 || !p2) return;
            
            // Draw internal flow arrows between PN places
            const dx = p2.cx - p1.cx; const dy = p2.cy - p1.cy;
            const dist = Math.sqrt(dx*dx + dy*dy);
            const pOffset = 40;
            
            // In_flow arrows slightly on the left, out_flow slightly on the right
            const offsetX = pn.label === 'in_flow' ? -20 : 20;
            
            const x1 = p1.cx + offsetX;
            const y1 = p1.cy + (dy/dist)*pOffset;
            const x2 = p2.cx + offsetX;
            const y2 = p2.cy - (dy/dist)*pOffset;
            
            const color = pn.label === 'in_flow' ? 'rgba(58,134,255,0.4)' : 'rgba(124,58,237,0.4)';
            const arrowColor = pn.label === 'in_flow' ? `${prefix}arrow-blue` : `${prefix}arrow-violet`;
            
            svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" 
                          stroke="${color}" stroke-width="2" stroke-dasharray="4 2" 
                          marker-end="url(#${arrowColor})" 
                          class="pn-internal-connection"/>`;
            return;
        }

        const p = places.find(pl => pl.id === pn.place);
        const s = states.find(st => st.id === pn.state);
        if (!p || !s) return;
        
        let x1, y1, x2, y2;
        const offset = 20; // state radius is 20
        const pOffset = 32; // place radius is 32
        
        if (pn.type === 'consume') {
            // Usuario solicitó: desde el estado de AFD hacia la Red
            const dx = p.cx - s.cx; const dy = p.cy - s.cy;
            const dist = Math.sqrt(dx*dx + dy*dy);
            x1 = p.cx - (dx/dist)*pOffset;
            y1 = p.cy - (dy/dist)*pOffset;
            x2 = s.cx + (dx/dist)*offset;
            y2 = s.cy + (dy/dist)*offset;
            
            const opacity = isInteractive ? '0.2' : '0.5';
            const idAttr = isInteractive ? `id="conn-${pn.event}-${pn.place}-${pn.type}"` : '';
            const arrow = s.id.startsWith('i') ? `${prefix}arrow-blue` : `${prefix}arrow-violet`;
            
            svg += `<line ${idAttr} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" 
                          stroke="${pn.color}" stroke-width="1.5" stroke-dasharray="6 4" 
                          marker-end="url(#${arrow})" 
                          opacity="${opacity}" class="resource-connection"/>`;
        } else {
            // Usuario solicitó: desde el estado de AFD hacia la Red (se devuelve a la red)
            const dx = p.cx - s.cx; const dy = p.cy - s.cy;
            const dist = Math.sqrt(dx*dx + dy*dy);
            x1 = s.cx + (dx/dist)*offset;
            y1 = s.cy + (dy/dist)*offset;
            x2 = p.cx - (dx/dist)*pOffset;
            y2 = p.cy - (dy/dist)*pOffset;

            const opacity = isInteractive ? '0.2' : '0.5';
            const idAttr = isInteractive ? `id="conn-${pn.event}-${pn.place}-${pn.type}"` : '';
            
            svg += `<line ${idAttr} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" 
                          stroke="${pn.color}" stroke-width="1.5" stroke-dasharray="6 4" 
                          marker-end="url(#${prefix}arrow-${pn.place})" 
                          opacity="${opacity}" class="resource-connection"/>`;
        }
    });

    svg += svgArcs; // Draw DFA arcs on top of PN arcs

    // Draw PN Places
    places.forEach(p => {
        const idAttr = isInteractive ? `id="place-${p.id}"` : '';
        const tokenAttr = isInteractive ? `id="tokens-${p.id}-svg"` : '';
        svg += `
            <g class="hover-node" data-info="${p.id}">
              <circle cx="${p.cx}" cy="${p.cy}" r="32" fill="var(--bg-panel)" stroke="${p.color}" stroke-width="3" ${idAttr}/>
              <text x="${p.cx}" y="${p.cy+6}" text-anchor="middle" fill="#fff" font-size="20" font-family="var(--font-display)" font-weight="bold" ${tokenAttr}>${p.tokens}</text>
              <text x="${p.cx}" y="${p.cy+52}" text-anchor="middle" fill="var(--text-secondary)" font-size="12" font-family="var(--font-mono)">${p.name}</text>
              <g transform="translate(${p.cx - 50}, ${p.cy - 12})" stroke="${p.color}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="${p.path}"/>
              </g>
            </g>
        `;
    });

    // Draw DFA States
    states.forEach(s => {
        const isBlue = s.id.startsWith('i');
        const color = isBlue ? 'var(--accent-blue)' : 'var(--accent-violet)';
        const idAttr = isInteractive ? `id="state-${s.id}"` : '';
        const finalStroke = s.isFinal ? `stroke="var(--accent-green)" stroke-width="4" stroke-dasharray="4"` : `stroke="${color}" stroke-width="2"`;
        const fill = isBlue ? 'rgba(58,134,255,0.1)' : 'rgba(124,58,237,0.1)';
        
        svg += `
            <g class="hover-node" data-info="${s.id}">
              <circle cx="${s.cx}" cy="${s.cy}" r="20" fill="${fill}" ${finalStroke} ${idAttr}/>
              <text x="${s.cx}" y="${s.cy+4}" text-anchor="middle" fill="#fff" font-size="13" font-weight="600" font-family="var(--font-mono)">${s.id}</text>
            </g>
        `;
    });

    svg += `</svg>`;
    return svg;
}

let currentDfaTable = 'inbound';

function renderDFATable() {
  const tbody = document.querySelector('#dfa-table tbody');
  const title = document.getElementById('dfa-table-title');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  // dfa engine MUST be loaded before properties.js
  const dfa = currentDfaTable === 'inbound' ? DFA_INBOUND : DFA_OUTBOUND;
  if (title) title.textContent = currentDfaTable === 'inbound' ? 'AFD Inbound' : 'AFD Outbound';
  
  for (const [state, arr] of Object.entries(dfa.transitions)) {
    arr.forEach(t => {
      const tr = document.createElement('tr');
      const resKeys = Object.keys(t.resources || {});
      const resStr = resKeys.length > 0 ? resKeys.map(k => `${k}(${t.resources[k]})`).join(', ') : '—';
      
      tr.innerHTML = `
        <td><code>${state}</code></td>
        <td>${t.event}</td>
        <td style="color:var(--accent-amber)">${resStr}</td>
        <td><code>${t.next}</code></td>
      `;
      tbody.appendChild(tr);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const btnToggle = document.getElementById('btn-toggle-dfa');
  if (btnToggle) {
    btnToggle.addEventListener('click', () => {
      currentDfaTable = currentDfaTable === 'inbound' ? 'outbound' : 'inbound';
      btnToggle.innerHTML = currentDfaTable === 'inbound' 
        ? '<i data-lucide="refresh-cw" style="width:14px;height:14px;margin-right:6px;vertical-align:middle;"></i> Cambiar a Tabla Outbound' 
        : '<i data-lucide="refresh-cw" style="width:14px;height:14px;margin-right:6px;vertical-align:middle;"></i> Cambiar a Tabla Inbound';
      renderDFATable();
      if (window.lucide) {
        lucide.createIcons();
      }
    });
  }
});

function renderIncidenceMatrix() {
  const table = document.getElementById('incidence-matrix');
  if (!table) return;

  const places = ['p_gate', 'p_ramps', 'p_vhs', 'p_sgs'];
  const transMap = {};
  
  // Incluimos ambos procesos para ver el sistema global
  for (const arr of Object.values(DFA_INBOUND.transitions)) {
    arr.forEach(t => transMap[t.event] = t);
  }
  for (const arr of Object.values(DFA_OUTBOUND.transitions)) {
    arr.forEach(t => transMap[t.event] = t);
  }
  
  const transitions = Object.keys(transMap);

  let html = '<thead><tr><th>P \\ T</th>';
  transitions.forEach(t => html += `<th>${t}</th>`);
  html += '</tr></thead><tbody>';

  places.forEach(p => {
    html += `<tr><th>${p}</th>`;
    transitions.forEach(tName => {
      const trans = transMap[tName];
      const res = p.replace('p_', '');
      
      let val = 0;
      if (trans.resources && trans.resources[res]) val -= trans.resources[res];
      if (trans.frees && trans.frees[res]) val += trans.frees[res];
      
      let color = val > 0 ? 'var(--accent-green)' : (val < 0 ? 'var(--accent-red)' : 'inherit');
      html += `<td style="color:${color}">${val}</td>`;
    });
    html += '</tr>';
  });

  html += '</tbody>';
  table.innerHTML = html;
}

function updateInvariant(marking) {
  const invGateFree = document.getElementById('inv-gate-free');
  const invGateUsed = document.getElementById('inv-gate-used');
  if (!invGateFree || !invGateUsed) return;

  const free = marking.gate;
  const used = marking.orders.reduce((sum, o) => {
    if (o.assignedResources && o.assignedResources.gate) return sum + o.assignedResources.gate;
    return sum;
  }, 0);

  invGateFree.textContent = free;
  invGateUsed.textContent = used;
}

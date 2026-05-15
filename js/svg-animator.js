class SVGAnimator {
  initTooltips() {
    const tooltip = document.getElementById('tooltip');
    if (!tooltip) return;

    document.querySelectorAll('.hover-node').forEach(node => {
      node.addEventListener('mouseenter', (e) => {
        const key = node.getAttribute('data-info');
        if (INFO_MAP[key]) {
          tooltip.innerHTML = INFO_MAP[key];
          tooltip.style.opacity = '1';
        }
      });
      
      node.addEventListener('mousemove', (e) => {
        tooltip.style.left = e.clientX + 'px';
        tooltip.style.top = e.clientY + 'px';
      });
      
      node.addEventListener('mouseleave', () => {
        tooltip.style.opacity = '0';
      });
    });
  }

  updateTokens(marking) {
    ['gate', 'ramps', 'vhs', 'sgs'].forEach(res => {
      const el = document.getElementById(`tokens-${res}-svg`);
      if (el) el.textContent = marking[res];
      
      const uiEl = document.getElementById(`tokens-${res}`);
      if (uiEl) uiEl.textContent = marking[res];

      const valEl = document.getElementById(`rc-${res}-val`);
      if (valEl) {
        const max = {gate:1, ramps:12, vhs:3, sgs:2}[res];
        valEl.textContent = `${marking[res]}/${max}`;
        
        const bar = document.getElementById(`rb-${res}`);
        if (bar) bar.style.width = `${(marking[res] / max) * 100}%`;
      }
    });
  }

  highlightActiveOrders(orders) {
    document.querySelectorAll('.state-active').forEach(el => el.classList.remove('state-active'));
    document.querySelectorAll('.connection-active').forEach(el => el.classList.remove('connection-active'));
    
    orders.forEach(o => {
      const stateEl = document.getElementById(`state-${o.state}`);
      if (stateEl) stateEl.classList.add('state-active');

      if (!o.isWaiting && o.lastEvent) {
        document.querySelectorAll(`[id^="conn-${o.lastEvent}-"]`).forEach(el => {
          el.classList.add('connection-active');
        });
      }
    });

    const tracker = document.getElementById('order-tracker');
    if (tracker && orders.length > 0) {
      // Tomamos la primera orden activa o en espera para no saturar
      const target = orders[0];
      const type = target.type === 'inbound' ? 'Inbound' : 'Outbound';
      const status = target.isWaiting ? `<span style="color:var(--accent-amber)">[Esperando Recurso]</span>` : `<span style="color:var(--accent-green)">[Procesando]</span>`;
      const txt = INFO_MAP[target.state] || target.state;
      
      tracker.innerHTML = `
        <strong>Orden:</strong> ${target.id} (${type}) <br/>
        <strong>Estado:</strong> <code>${target.state}</code> ${status}<br/>
        <strong>Info:</strong> ${txt}<br/>
        ${target.isWaiting && target.pendingTransition ? `<strong>Pendiente:</strong> <i>Requiere ${Object.keys(target.pendingTransition.resources||{})} para avanzar</i>` : ''}
      `;
    } else if (tracker) {
      tracker.innerHTML = `<i>No hay órdenes activas fluyendo en la red en este momento.</i>`;
    }
  }

  logEvent(logContainer, eventObj) {
    const div = document.createElement('div');
    div.className = 'log-entry';
    div.innerHTML = `<span class="log-time">[${eventObj.time}]</span> 
                     <span style="color:var(--accent-blue)">${eventObj.order}</span>: 
                     ${eventObj.from} → ${eventObj.to} (<i>${eventObj.event}</i>)`;
    logContainer.prepend(div);
  }

  updateOrdersList(container, orders) {
    container.innerHTML = '';
    orders.forEach(o => {
      const div = document.createElement('div');
      div.className = `order-item ${o.type} ${o.isWaiting ? 'waiting' : ''}`;
      div.innerHTML = `
        <span>${o.type === 'inbound' ? '🚛' : '📦'} ${o.id}</span>
        <span>Estado: <b>${o.state}</b> ${o.isWaiting ? '⏳' : ''}</span>
      `;
      container.appendChild(div);
    });
  }
}

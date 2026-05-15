document.addEventListener('DOMContentLoaded', () => {
  try {
    const animator = new SVGAnimator();
    
    // Build SVGs
    const staticContainer = document.getElementById('static-diagram-container');
    const interactiveContainer = document.getElementById('interactive-diagram-container');
    if (staticContainer) staticContainer.innerHTML = buildSystemSVG('static-', false);
    if (interactiveContainer) {
      interactiveContainer.innerHTML = buildSystemSVG('', true);
      const svgElement = interactiveContainer.querySelector('svg');

      if (svgElement && window.svgPanZoom) {
        try {
          window.sysZoom = svgPanZoom(svgElement, {
            zoomEnabled: true,
            panEnabled: true,
            controlIconsEnabled: false,
            mouseWheelZoomEnabled: false,
            fit: true,
            center: true,
            minZoom: 0.2,
            maxZoom: 10
          });

          const btnZoomIn = document.getElementById('btn-zoom-in');
          const btnZoomOut = document.getElementById('btn-zoom-out');

          if (btnZoomIn) {
            btnZoomIn.addEventListener('click', () => {
              window.sysZoom.zoomIn();
              window.sysZoom.enableMouseWheelZoom();
              interactiveContainer.style.cursor = 'grab';
            });
          }
          if (btnZoomOut) {
            btnZoomOut.addEventListener('click', () => {
              window.sysZoom.zoomOut();
              window.sysZoom.enableMouseWheelZoom();
              interactiveContainer.style.cursor = 'grab';
            });
          }

          interactiveContainer.addEventListener('mousedown', () => {
            interactiveContainer.style.cursor = 'grabbing';
          });
          interactiveContainer.addEventListener('mouseup', () => {
            interactiveContainer.style.cursor = 'grab';
          });
        } catch (e) {
          console.error('Error initializing svgPanZoom:', e);
        }
      }
    }

    animator.initTooltips();

    renderDFATable();
    renderIncidenceMatrix();

    const sim = new WarehouseSimulator();
    
    const ui = {
      clock: document.getElementById('clock-display'),
      btnStart: document.getElementById('btn-start'),
      btnStep: document.getElementById('btn-step'),
      btnPause: document.getElementById('btn-pause'),
      btnReset: document.getElementById('btn-reset'),
      speedSlider: document.getElementById('speed-slider'),
      speedLabel: document.getElementById('speed-label'),
      btnAddIn: document.getElementById('btn-add-inbound'),
      btnAddOut: document.getElementById('btn-add-outbound'),
      btnAddStress: document.getElementById('btn-add-stress'),
      prioritySelect: document.getElementById('priority-select'),
      log: document.getElementById('event-log'),
      ordersList: document.getElementById('orders-list'),
      statDone: document.getElementById('stat-done'),
      statActive: document.getElementById('stat-active'),
      statConflicts: document.getElementById('stat-conflicts'),
      statDeadlock: document.getElementById('stat-deadlock')
    };

    let intervalId = null;

    function updateUI() {
      try {
        if (ui.clock) ui.clock.textContent = sim.formatTime(sim.clock);
        animator.updateTokens(sim.petri.marking);
        animator.updateOrdersList(ui.ordersList, sim.petri.marking.orders);
        animator.highlightActiveOrders(sim.petri.marking.orders);
        
        if (ui.statDone) ui.statDone.textContent = sim.stats.completed;
        if (ui.statActive) ui.statActive.textContent = sim.petri.marking.orders.length;
        if (ui.statConflicts) ui.statConflicts.textContent = sim.stats.conflicts;
        
        const dl = sim.isDeadlock();
        if (ui.statDeadlock) {
          ui.statDeadlock.textContent = dl ? '🚨 DEADLOCK' : '✓ OK';
          ui.statDeadlock.style.color = dl ? 'var(--accent-red)' : 'var(--accent-green)';
        }
        
        updateInvariant(sim.petri.marking);
      } catch (e) {
        console.error('Error en updateUI:', e);
      }
    }

    function handleEvent(eventObj) {
      animator.logEvent(ui.log, eventObj);
    }

    function runStep() {
      sim.step(handleEvent);
      updateUI();
    }

    if (ui.btnStart) {
      ui.btnStart.addEventListener('click', () => {
        if (intervalId) return;
        const speed = parseInt(ui.speedSlider ? ui.speedSlider.value : 3);
        const delay = 1000 / speed;
        intervalId = setInterval(runStep, delay);
        ui.btnStart.classList.add('btn--primary');
        animator.initTooltips();
      });
    }

    if (ui.btnPause) {
      ui.btnPause.addEventListener('click', () => {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      });
    }

    if (ui.btnStep) {
      ui.btnStep.addEventListener('click', () => {
        runStep();
      });
    }

    if (ui.btnReset) {
      ui.btnReset.addEventListener('click', () => {
        sim.reset();
        updateUI();
        animator.highlightActiveOrders([]);
        if (ui.log) ui.log.innerHTML = '';
      });
    }

    if (ui.speedSlider) {
      ui.speedSlider.addEventListener('input', (e) => {
        if (ui.speedLabel) ui.speedLabel.textContent = e.target.value + 'x';
        if (intervalId) {
          clearInterval(intervalId);
          const delay = 1000 / e.target.value;
          intervalId = setInterval(runStep, delay);
        }
      });
    }

    if (ui.btnAddIn) ui.btnAddIn.addEventListener('click', () => { sim.createOrder('inbound'); updateUI(); });
    if (ui.btnAddOut) ui.btnAddOut.addEventListener('click', () => { sim.createOrder('outbound'); updateUI(); });
    if (ui.btnAddStress) {
      ui.btnAddStress.addEventListener('click', () => {
        for(let i=0; i<5; i++) sim.createOrder(Math.random() > 0.5 ? 'inbound' : 'outbound');
        updateUI();
      });
    }

    if (ui.prioritySelect) {
      ui.prioritySelect.addEventListener('change', (e) => {
        sim.priorityPolicy = e.target.value;
      });
    }

    // Initial draw
    updateUI();
    
    if (window.lucide) {
      lucide.createIcons();
    }
  } catch (err) {
    console.error('Error de inicialización en main.js:', err);
  }
});

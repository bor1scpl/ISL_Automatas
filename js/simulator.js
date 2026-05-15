class WarehouseSimulator {
  constructor() {
    this.petri = new PetriNet({ gate: 1, ramps: 12, vhs: 3, sgs: 2, orders: [], done: [] });
    this.clock = 0; // 06:00
    this.tickTime = 1;
    this.stats = { waitGate: 0, waitRamp: 0, waitVhs: 0, waitSgs: 0, completed: 0, conflicts: 0 };
    this.priorityPolicy = 'fifo';
  }

  formatTime(mins) {
    const h = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  createOrder(type = 'inbound') {
    const order = {
      id: `ORD-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      type,
      state: type === 'inbound' ? 'i0' : 'o0',
      created: this.clock,
      t_next: this.clock,
      assignedResources: {},
      pendingTransition: null,
      lastEvent: null,
      waitTime: 0,
      isWaiting: false
    };
    this.petri.marking.orders.push(order);
    return order;
  }

  step(onEvent) {
    const m = this.petri.marking;
    this.clock += this.tickTime;
    let events = [];

    // 1. Release resources
    for (const order of m.orders) {
      if (order.t_next <= this.clock && order.t_next > this.clock - this.tickTime) {
        // Just finished its duration in current state. Ready to transition next tick
        // Actually, if it finishes, we should evaluate next state.
      }
    }

    // Sort by priority
    let sorted = [...m.orders];
    if (this.priorityPolicy === 'fifo') {
      sorted.sort((a, b) => a.created - b.created);
    } else if (this.priorityPolicy === 'inbound-first') {
      sorted.sort((a, b) => (a.type === 'inbound' ? -1 : 1));
    } else if (this.priorityPolicy === 'outbound-first') {
      sorted.sort((a, b) => (a.type === 'outbound' ? -1 : 1));
    }

    for (const order of sorted) {
      if (order.t_next > this.clock) continue; // Still processing

      const dfa = order.type === 'inbound' ? DFA_INBOUND : DFA_OUTBOUND;
      
      if (!order.pendingTransition) {
        order.pendingTransition = dfa.delta(order.state);
      }
      
      const t = order.pendingTransition;
      if (!t) continue; // Final state or error

      const needed = t.resources || {};
      
      if (this.petri.canFire(needed)) {
        if (t.frees) this.petri.releaseResources(t.frees);
        this.petri.consumeResources(needed);
        
        events.push({ time: this.formatTime(this.clock), order: order.id, from: order.state, to: t.next, event: t.event });
        
        order.state = t.next;
        order.t_next = this.clock + t.duration;
        order.assignedResources = needed;
        order.lastEvent = t.event;
        order.pendingTransition = null;
        order.isWaiting = false;
        
        if (onEvent) onEvent(events[events.length - 1], m);
      } else {
        order.isWaiting = true;
        this.stats.conflicts++;
      }
    }

    // Process done
    m.orders = m.orders.filter(order => {
      const isDone = (order.type === 'inbound' && order.state === 'i11') || (order.type === 'outbound' && order.state === 'o9');
      if (isDone) {
        m.done.push(order);
        this.stats.completed++;
        return false;
      }
      return true;
    });

    return events;
  }

  isDeadlock() {
    const m = this.petri.marking;
    if (m.orders.length === 0) return false;
    
    // Deadlock if ALL orders are waiting AND no order is currently processing (t_next > clock)
    const allWaiting = m.orders.every(o => o.isWaiting);
    const anyProcessing = m.orders.some(o => o.t_next > this.clock);
    
    return allWaiting && !anyProcessing;
  }

  reset() {
    this.petri.reset();
    this.clock = 0;
    this.stats = { waitGate: 0, waitRamp: 0, waitVhs: 0, waitSgs: 0, completed: 0, conflicts: 0 };
  }
}

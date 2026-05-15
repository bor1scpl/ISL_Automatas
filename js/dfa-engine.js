const DFA_INBOUND = {
  transitions: {
    'i0': [{ event:'arrive',    next:'i1',  duration:0,  resources:{} }],
    'i1': [
      { event:'register',  next:'i2',  duration:1,  resources:{ gate:1 } },
      { event:'docs_fail', next:'i0',  duration:2,  resources:{} }
    ],
    'i2': [{ event:'dock',      next:'i3',  duration:4,  resources:{ ramps:1 }, frees:{ gate:1 } }],
    'i3': [{ event:'unload',    next:'i4',  duration:4,  resources:{ vhs:1 } }],
    'i4': [
      { event:'stage',     next:'i5',  duration:4,  resources:{} },
      { event:'qc_fail',   next:'i3',  duration:2,  resources:{}, frees:{ vhs:1 } }
    ],
    'i5': [{ event:'undock',    next:'i6',  duration:10, resources:{ gate:1 }, frees:{ vhs:1 } }],
    'i6': [{ event:'depart',    next:'i7',  duration:4,  resources:{}, frees:{ ramps:1, gate:1 } }],
    'i7': [{ event:'confirmed', next:'i8',  duration:0,  resources:{} }],
    'i8': [{ event:'store',     next:'i9',  duration:15, resources:{ sgs:1 } }],
    'i9': [{ event:'rack_place',next:'i10', duration:5,  resources:{} }],
    'i10':[{ event:'done',      next:'i11', duration:0,  resources:{}, frees:{ sgs:1 } }]
  },
  delta(state) {
    const opts = this.transitions[state];
    if (!opts) return null;
    if (opts.length > 1 && Math.random() < 0.15) return opts[1];
    return opts[0];
  }
};

const DFA_OUTBOUND = {
  transitions: {
    'o0': [{ event:'pick_order', next:'o1', duration:15, resources:{ sgs:1 } }],
    'o1': [{ event:'transport',  next:'o2', duration:10, resources:{} }],
    'o2': [
      { event:'stage_out',  next:'o3', duration:4,  resources:{ vhs:1 }, frees:{ sgs:1 } },
      { event:'repack',     next:'o1', duration:3,  resources:{} }
    ],
    'o3': [{ event:'await_truck',next:'o4', duration:0,  resources:{}, frees:{ vhs:1 } }],
    'o4': [
      { event:'truck_arrives',next:'o5',duration:1, resources:{ gate:1 } },
      { event:'truck_delayed',next:'o3',duration:5, resources:{} }
    ],
    'o5': [{ event:'dock_out',   next:'o6', duration:4,  resources:{ ramps:1 }, frees:{ gate:1 } }],
    'o6': [{ event:'load_truck', next:'o7', duration:8,  resources:{ vhs:1 } }],
    'o7': [{ event:'undock_out', next:'o8', duration:4,  resources:{ gate:1 }, frees:{ ramps:1, vhs:1 } }],
    'o8': [{ event:'depart_out', next:'o9', duration:0,  resources:{}, frees:{ gate:1 } }]
  },
  delta(state) {
    const opts = this.transitions[state];
    if (!opts) return null;
    if (opts.length > 1 && Math.random() < 0.15) return opts[1];
    return opts[0];
  }
};

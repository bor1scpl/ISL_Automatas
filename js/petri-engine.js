class PetriNet {
  constructor(initialMarking) {
    this.initialMarking = structuredClone(initialMarking);
    this.marking = structuredClone(initialMarking);
  }

  canFire(needed) {
    for (const [res, amount] of Object.entries(needed)) {
      if (this.marking[res] < amount) return false;
    }
    return true;
  }

  consumeResources(needed) {
    for (const [res, amount] of Object.entries(needed)) {
      this.marking[res] -= amount;
    }
  }

  releaseResources(frees) {
    if (!frees) return;
    for (const [res, amount] of Object.entries(frees)) {
      this.marking[res] += amount;
    }
  }

  reset() {
    this.marking = structuredClone(this.initialMarking);
    this.marking.orders = [];
    this.marking.done = [];
  }
}

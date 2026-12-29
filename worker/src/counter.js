// A single named Durable Object serializes every budget mutation.
export class FeedbackCounter {
  constructor(ctx) { this.ctx = ctx; this.tail = Promise.resolve(); }
  fetch(request) { const job = this.tail.then(() => this.handle(request)); this.tail = job.catch(() => {}); return job; }
  async handle(request) {
    const body = await request.json();
    let state = await this.ctx.storage.get('state') || { day: '', clients: {}, global: {}, spent: 0, pending: 0, reservations: {} };
    // Local development may retain the previous round's state shape.
    if (!state.reservations) state = { ...state, spent: state.spent ?? state.observed ?? 0, pending: state.pending ?? state.reserved ?? 0, reservations: {} };
    if (typeof state.global !== 'object') state.global = { feedback: state.global || 0 };
    if (body.action === 'reserve') {
      if (!Number.isFinite(body.reservationCost) || body.reservationCost < 0) return new Response('bad reservation', { status: 400 });
      if (state.day !== body.day) { state.day = body.day; state.clients = {}; state.global = {}; }
      const count = state.clients[body.client] || 0;
      if (state.spent + state.pending + body.reservationCost > body.lifetimeSpend) return Response.json({ ok: false, code: 'LIFETIME_BUDGET_EXHAUSTED' });
      if (count >= body.perClientDaily) return Response.json({ ok: false, code: 'RATE_LIMITED' });
      const scope = body.scope === 'punctuation' ? 'punctuation' : 'feedback';
      if ((state.global[scope] || 0) >= body.globalDaily) return Response.json({ ok: false, code: 'DAILY_BUDGET_EXHAUSTED' });
      state.clients[body.client] = count + 1; state.global[scope] = (state.global[scope] || 0) + 1; state.pending += body.reservationCost; state.reservations[body.id] = body.reservationCost;
      await this.ctx.storage.put('state', state); return Response.json({ ok: true });
    }
    if (body.action === 'settle') {
      const reserved = state.reservations[body.id];
      if (reserved === undefined || !Number.isFinite(body.amount) || body.amount < 0) return new Response('bad settle', { status: 400 });
      delete state.reservations[body.id]; state.pending -= reserved; state.spent += body.amount;
      await this.ctx.storage.put('state', state); return Response.json({ ok: true });
    }
    return new Response('bad action', { status: 400 });
  }
}

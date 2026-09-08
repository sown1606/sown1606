import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

// Original portfolio demonstration. Every provider response and delivery is simulated.
export class ReviewWorkflow {
  #items = new Map();
  #events = [];
  constructor({ ownerId, sourceIds, recipientId, timeoutMs = 100 }) {
    if (!ownerId || !recipientId || !Array.isArray(sourceIds) || !sourceIds.length ||
        !Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new Error('invalid_configuration');
    Object.defineProperties(this, {
      ownerId: { value: ownerId }, recipientId: { value: recipientId },
      sourceIds: { value: Object.freeze([...sourceIds]) }, timeoutMs: { value: timeoutMs }
    });
  }
  #actor(actorId) { if (actorId !== this.ownerId) throw new Error('access_denied'); }
  #log(id, event) { this.#events.push({ id, event, at: new Date().toISOString() }); }
  draft(actorId, id, modelOutput) {
    this.#actor(actorId);
    if (typeof id !== 'string' || !/^[a-z0-9-]{1,64}$/.test(id)) throw new Error('invalid_id');
    if (this.#items.has(id)) throw new Error('duplicate_id');
    const keys = modelOutput && typeof modelOutput === 'object' ? Object.keys(modelOutput).sort() : [];
    if (keys.join(',') !== 'sourceId,text' || typeof modelOutput.text !== 'string' ||
        !modelOutput.text.trim() || modelOutput.text.length > 2000 ||
        !this.sourceIds.includes(modelOutput.sourceId)) {
      this.#log(id, 'draft_rejected');
      throw new Error('invalid_model_output');
    }
    // Recipient and owner come from trusted application context, never model output.
    const payload = Object.freeze({ text: modelOutput.text, sourceId: modelOutput.sourceId,
      recipientId: this.recipientId, ownerId: this.ownerId });
    const digest = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    this.#items.set(id, { payload, digest, status: 'draft', receipt: null });
    this.#log(id, 'draft_created');
    return this.review(actorId, id);
  }
  review(actorId, id) {
    this.#actor(actorId);
    const item = this.#items.get(id);
    if (!item) throw new Error('not_found');
    return { id, ...item.payload, digest: item.digest, status: item.status, receipt: item.receipt };
  }
  async send(actorId, id, reviewedDigest, deliver) {
    this.#actor(actorId);
    const item = this.#items.get(id);
    if (!item) throw new Error('not_found');
    if (item.digest !== reviewedDigest) throw new Error('review_mismatch');
    if (item.status !== 'draft') return this.review(actorId, id);
    if (typeof deliver !== 'function') throw new Error('invalid_provider');
    // This method represents an explicit authenticated human action in a real app.
    // Claim synchronously before awaiting to prevent overlapping duplicate attempts.
    item.status = 'sending';
    this.#log(id, 'send_started');
    let timer;
    const controller = new AbortController();
    try {
      const receipt = await Promise.race([
        Promise.resolve().then(() => deliver(item.payload, {
          idempotencyKey: `${this.ownerId}:${id}`, signal: controller.signal
        })),
        new Promise((_, reject) => { timer = setTimeout(() => {
          controller.abort(); reject(new Error('timeout'));
        }, this.timeoutMs); })
      ]);
      if (!receipt || receipt.accepted !== true || typeof receipt.id !== 'string' ||
          !/^[a-zA-Z0-9_-]{1,80}$/.test(receipt.id)) throw new Error('invalid_receipt');
      item.status = 'sent'; item.receipt = receipt.id;
      this.#log(id, 'delivery_confirmed');
    } catch {
      // A timeout or error cannot prove that the provider did not perform the action.
      // Never automatically resend an uncertain side effect.
      item.status = 'needs_reconciliation';
      this.#log(id, 'delivery_unconfirmed');
    } finally { clearTimeout(timer); }
    return this.review(actorId, id);
  }
  audit(actorId) { this.#actor(actorId); return this.#events.map(event => ({ ...event })); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flow = new ReviewWorkflow({ ownerId: 'demo-user', sourceIds: ['synthetic-001'], recipientId: 'demo-recipient' });
  const draft = flow.draft('demo-user', 'reply-001', { sourceId: 'synthetic-001', text: 'Thanks. Could you share the remote work policy?' });
  console.log('SIMULATION ONLY. No AI API, email or social network is contacted.');
  console.log('Before review:', draft.status);
  const result = await flow.send('demo-user', draft.id, draft.digest, async () => ({ accepted: true, id: 'simulated-receipt-001' }));
  console.log('After explicit simulated approval:', result.status);
  console.table(flow.audit('demo-user'));
}

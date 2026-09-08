import test from 'node:test';
import assert from 'node:assert/strict';
import { ReviewWorkflow } from './ai-workflow-lab.mjs';

const setup = () => new ReviewWorkflow({ ownerId: 'alice', sourceIds: ['source-1'], recipientId: 'selected-recipient', timeoutMs: 20 });
const output = () => ({ sourceId: 'source-1', text: 'Synthetic reply for review.' });
const draft = flow => flow.draft('alice', 'reply-1', output());

test('draft creation never sends and leaves a reviewable record', () => {
  const flow = setup(); const item = draft(flow);
  assert.equal(item.status, 'draft'); assert.equal(item.receipt, null);
  assert.equal(item.recipientId, 'selected-recipient');
  assert.deepEqual(flow.audit('alice').map(x => x.event), ['draft_created']);
});
test('untrusted model approval and recipient fields are rejected', () => {
  for (const extra of [{ approved: true }, { recipientId: 'attacker' }, { ownerId: 'bob' }]) {
    assert.throws(() => setup().draft('alice', 'reply-1', { ...output(), ...extra }), /invalid_model_output/);
  }
});
test('unknown source references are rejected', () => {
  assert.throws(() => setup().draft('alice', 'reply-1', { ...output(), sourceId: 'invented' }), /invalid_model_output/);
});
test('malformed or excessive model output is rejected', () => {
  for (const value of [null, [], {}, { sourceId: 'source-1', text: ' ' }, { sourceId: 'source-1', text: 123 }, { sourceId: 'source-1', text: 'x'.repeat(2001) }]) {
    assert.throws(() => setup().draft('alice', 'reply-1', value), /invalid_model_output/);
  }
});
test('a different actor cannot create, read, audit or send', async () => {
  const flow = setup(); const item = draft(flow);
  assert.throws(() => flow.draft('bob', 'reply-2', output()), /access_denied/);
  assert.throws(() => flow.review('bob', item.id), /access_denied/);
  assert.throws(() => flow.audit('bob'), /access_denied/);
  await assert.rejects(flow.send('bob', item.id, item.digest, () => assert.fail('must not send')), /access_denied/);
});
test('approval must match exactly the reviewed payload', async () => {
  const flow = setup(); const item = draft(flow);
  await assert.rejects(flow.send('alice', item.id, 'outdated-digest', () => assert.fail('must not send')), /review_mismatch/);
  assert.equal(flow.review('alice', item.id).status, 'draft');
});
test('mutating input or returned review does not change stored payload', () => {
  const flow = setup(); const input = output(); const review = flow.draft('alice', 'reply-1', input);
  input.text = 'replacement'; review.text = 'replacement'; review.status = 'sent';
  assert.equal(flow.review('alice', 'reply-1').text, 'Synthetic reply for review.');
  assert.equal(flow.review('alice', 'reply-1').status, 'draft');
});
test('confirmed delivery carries the trusted recipient and stable idempotency key', async () => {
  const flow = setup(); const item = draft(flow);
  const result = await flow.send('alice', item.id, item.digest, async (payload, options) => {
    assert.equal(payload.recipientId, 'selected-recipient');
    assert.equal(options.idempotencyKey, 'alice:reply-1');
    return { accepted: true, id: 'receipt-1' };
  });
  assert.equal(result.status, 'sent'); assert.equal(result.receipt, 'receipt-1');
});
test('concurrent requests and later repeats invoke the provider once', async () => {
  const flow = setup(); const item = draft(flow); let calls = 0;
  const deliver = async () => { calls++; return { accepted: true, id: 'receipt-1' }; };
  await Promise.all([flow.send('alice', item.id, item.digest, deliver), flow.send('alice', item.id, item.digest, deliver)]);
  await flow.send('alice', item.id, item.digest, deliver);
  assert.equal(calls, 1); assert.equal(flow.review('alice', item.id).status, 'sent');
});
test('timeout requests abort and requires reconciliation, never automatic retry', async () => {
  const flow = setup(); const item = draft(flow); let calls = 0; let signal;
  const deliver = (_, options) => { calls++; signal = options.signal; return new Promise(() => {}); };
  const result = await flow.send('alice', item.id, item.digest, deliver);
  assert.equal(result.status, 'needs_reconciliation'); assert.equal(result.receipt, null); assert.equal(signal.aborted, true);
  await flow.send('alice', item.id, item.digest, deliver); assert.equal(calls, 1);
});
test('a late success cannot overwrite an uncertain delivery', async () => {
  const flow = setup(); const item = draft(flow); let resolve;
  await flow.send('alice', item.id, item.digest, () => new Promise(r => { resolve = r; }));
  resolve({ accepted: true, id: 'late-receipt' }); await Promise.resolve();
  assert.equal(flow.review('alice', item.id).status, 'needs_reconciliation');
});
test('provider errors and invalid receipts are not recorded as sent', async () => {
  for (const deliver of [async () => { throw new Error('private provider token'); }, async () => null, async () => ({ accepted: false, id: 'r' }), async () => ({ accepted: true })]) {
    const flow = setup(); const item = draft(flow);
    assert.equal((await flow.send('alice', item.id, item.digest, deliver)).status, 'needs_reconciliation');
    assert.equal(JSON.stringify(flow.audit('alice')).includes('private provider token'), false);
  }
});
test('audit is copied and excludes raw message content', () => {
  const flow = setup(); draft(flow); const audit = flow.audit('alice'); audit[0].event = 'forged';
  assert.equal(flow.audit('alice')[0].event, 'draft_created');
  assert.equal(JSON.stringify(flow.audit('alice')).includes('Synthetic reply'), false);
});
test('duplicate IDs cannot replace an existing review', () => {
  const flow = setup(); draft(flow);
  assert.throws(() => flow.draft('alice', 'reply-1', { ...output(), text: 'replacement' }), /duplicate_id/);
});

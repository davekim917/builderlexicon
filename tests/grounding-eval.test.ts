import { TERMS } from '../src/data/terms';
import { ANTI_PATTERN_SIGNATURES, AUDIT_RULES } from '../src/data/auditRules';
import { auditSpec, buildSynthesisPrompt, groundPrompt } from '../src/lib/lexicon';
import { loadGroundingEvalDataset, scoreSplit } from '../scripts/eval-grounding';

describe('Stage B grounding & audit eval regression gate (train / val)', () => {
  const ds = loadGroundingEvalDataset();

  it('meets grounding recall, MRR, zero control noise, near-miss hits, and audit recall/precision floors on train and val', () => {
    for (const split of ['train', 'val'] as const) {
      const s = scoreSplit(split, ds.splits[split]);
      expect(s.groundHitRate, `${split} ground Hit@6`).toBeGreaterThanOrEqual(0.95);
      expect(s.groundMrr, `${split} ground MRR@6`).toBeGreaterThanOrEqual(0.9);
      expect(s.emptyControlNoiseRate, `${split} empty control noise`).toBe(0);
      expect(s.nearMissExpectedHits, `${split} near-miss expected hits`).toBe(s.nearMissExpectedTotal);
      expect(s.forbiddenFps, `${split} forbidden FPs`).toBe(0);
      expect(s.auditMissingRecall, `${split} audit missing recall`).toBeGreaterThanOrEqual(0.95);
      expect(s.auditAntiRecall, `${split} audit anti-pattern recall`).toBeGreaterThanOrEqual(0.95);
      expect(s.auditControlFpRate, `${split} audit control FP rate`).toBe(0);
    }
  });
});

describe('parser, negation, acronym, and synthesis edge-case regressions', () => {
  it('does not treat problem-statement wording ("has a cache stampede" / "causes layout thrashing") as mitigation coverage', () => {
    const r = auditSpec('The Redis cache has a cache stampede when the hot key expires.');
    expect(r.missingCriticalTerms.map((m) => m.slug)).toContain('cache-stampede-singleflight');
    expect(r.coveredTerms.map((c) => c.slug)).not.toContain('cache-stampede-singleflight');

    const reflow = auditSpec('The scroll event causes layout thrashing & forced reflow on our card list.');
    expect(reflow.missingCriticalTerms.map((m) => m.slug)).toContain('layout-thrashing-reflow');
    expect(reflow.coveredTerms.map((c) => c.slug)).not.toContain('layout-thrashing-reflow');
  });

  it('suppresses anti-patterns on healthy specs that disavow them, leading contrast lists, and double negatives', () => {
    const disavowCases: Array<[string, string]> = [
      ['We avoid a big-bang cutover and use release rings.', 'progressive-rollout-release-rings'],
      ['The webhook handler never trusts the incoming JSON body directly and verifies HMAC.', 'webhook-hmac-replay-protection'],
      ['Our public API never allows unlimited request rate.', 'token-bucket-rate-limiting'],
      ['On SIGTERM we do not kill the HTTP server immediately.', 'graceful-shutdown-connection-draining'],
      ['Use cursor pagination rather than offset pagination, OFFSET page * page size, or SQL LIMIT 20 OFFSET 100.', 'keyset-cursor-pagination'],
      ['Instead of offset pagination, OFFSET page * page size, or LIMIT 20 OFFSET 100, we use cursor pagination.', 'keyset-cursor-pagination'],
      ['Never serve cache misses without request coalescing.', 'cache-stampede-singleflight'],
    ];
    for (const [spec, slug] of disavowCases) {
      const r = auditSpec(spec);
      expect(r.antiPatternFindings.map((f) => f.slug), spec).not.toContain(slug);
    }

    const contrastLeak = auditSpec('Never serve stale data, but we serve cache misses without request coalescing.');
    expect(contrastLeak.antiPatternFindings.map((f) => f.slug)).toContain('cache-stampede-singleflight');
  });

  it('keeps negation scope across "without dedup and retry logic" and avoids false lowercase did triggers', () => {
    const r = auditSpec('Our daily pipeline runs without dedup and retry logic so it double counts.');
    expect(r.missingCriticalTerms.map((m) => m.slug)).toContain('idempotency');

    const ab = auditSpec('We did run an A/B test with a control group and treatment variant.');
    expect(ab.coveredTerms.map((c) => c.slug)).not.toContain('difference-in-differences');

    for (const q of ['Why did the deployment rollout fail', 'Why did our staggered deployment rollout fail?']) {
      const rollout = groundPrompt(q);
      expect(rollout.recommendedTerms.map((t) => t.slug), q).not.toContain('difference-in-differences');
    }

    const ml = buildSynthesisPrompt('build a machine learning training pipeline without feature leakage');
    expect(ml.mode).toBe('technical-spec');
    expect(ml.text).toContain('Technical Spec');
  });

  it('does not fire narrow frontend/systems rules on unrelated dbt or ingestion specs', () => {
    const dbtSpec = auditSpec('Build a dbt model with an is_active boolean flag and an ingestion job that respects vendor rate limits using Redis as a distributed lock.');
    const missing = dbtSpec.missingCriticalTerms.map((m) => m.slug);
    expect(missing).not.toContain('ui-state-machines');
    expect(missing).not.toContain('cache-stampede-singleflight');
    expect(missing).not.toContain('load-shedding-admission-control');
  });
});

describe('catalog graph & audit-rule structural hygiene', () => {
  it('has 0 broken links, 0 self-links, 0 orphans, and 0 companionTerms duplicated inside relatedTerms', () => {
    const slugSet = new Set(TERMS.map((t) => t.slug));
    const incoming = new Map(TERMS.map((t) => [t.slug, 0]));
    const issues: string[] = [];

    for (const t of TERMS) {
      const compSet = new Set(t.companionTerms);
      for (const r of t.relatedTerms) {
        if (!slugSet.has(r)) issues.push(`${t.slug}: broken relatedTerm ${r}`);
        else if (r !== t.slug) incoming.set(r, (incoming.get(r) ?? 0) + 1);
        if (r === t.slug) issues.push(`${t.slug}: self-link in relatedTerms`);
        if (compSet.has(r)) issues.push(`${t.slug}: companionTerm ${r} duplicated in relatedTerms`);
      }
      for (const c of t.companionTerms) {
        if (!slugSet.has(c)) issues.push(`${t.slug}: broken companionTerm ${c}`);
        else if (c !== t.slug) incoming.set(c, (incoming.get(c) ?? 0) + 1);
        if (c === t.slug) issues.push(`${t.slug}: self-link in companionTerms`);
      }
    }
    for (const [slug, count] of incoming) {
      if (count === 0) issues.push(`orphan term with 0 incoming links: ${slug}`);
    }
    expect(issues, issues.slice(0, 15).join('\n')).toEqual([]);
  });

  it('validates unique audit rule IDs, live slugs, and valid requiresAnyRule references', () => {
    const slugSet = new Set(TERMS.map((t) => t.slug));
    const ruleIds = new Set<string>();
    for (const r of AUDIT_RULES) {
      expect(ruleIds.has(r.id), `duplicate audit rule id: ${r.id}`).toBe(false);
      ruleIds.add(r.id);
      for (const req of r.requires) {
        expect(slugSet.has(req.slug), `unknown slug "${req.slug}" in rule "${r.id}"`).toBe(true);
      }
    }
    for (const sig of ANTI_PATTERN_SIGNATURES) {
      expect(slugSet.has(sig.slug), `unknown slug "${sig.slug}" in ANTI_PATTERN_SIGNATURES`).toBe(true);
      for (const reqId of sig.requiresAnyRule ?? []) {
        expect(ruleIds.has(reqId), `unknown requiresAnyRule "${reqId}" on "${sig.slug}"`).toBe(true);
      }
    }
  });
});

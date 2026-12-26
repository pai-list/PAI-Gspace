import { describe, it, expect, vi, afterEach } from 'vitest';
import { GET } from '../api/telemetry/route';

describe('GET /api/telemetry', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports ACTIVE consciousness with 100% attention and cache headers when all 6 probes succeed', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('mcp.axiomid.app')) {
        return new Response(
          JSON.stringify({ totalCalls: 42, errors: 0, byTool: { pi_kyc_verify: 7 } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('ok', { status: 200 });
    });

    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe(
      'public, s-maxage=15, stale-while-revalidate=45',
    );

    const json = (await res.json()) as {
      globalWorkspace: {
        attention: number;
        consciousness: string;
        activeAgents: number;
        totalProbes: number;
        degraded: boolean;
        totalInvocations: number;
      };
      skills: Array<{ id: string; up: boolean; errors: number; calls: number }>;
    };

    expect(json.globalWorkspace).toEqual({
      attention: 100,
      consciousness: 'ACTIVE',
      activeAgents: 6,
      totalProbes: 6,
      degraded: false,
      totalInvocations: 42,
    });
    expect(json.skills).toHaveLength(5);
    expect(json.skills.every((s) => s.up && s.errors === 0)).toBe(true);
    expect(json.skills[0]?.calls).toBe(7);
  });

  it('reports DEGRADED when one probe returns HTTP 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      if (String(input).includes('earn.axiomid.app')) {
        return new Response('boom', { status: 500 });
      }
      return new Response('ok', { status: 200 });
    });

    const res = await GET();
    const json = (await res.json()) as {
      globalWorkspace: { consciousness: string; degraded: boolean; activeAgents: number };
      skills: Array<{ id: string; up: boolean; errors: number }>;
    };

    expect(json.globalWorkspace.consciousness).toBe('DEGRADED');
    expect(json.globalWorkspace.degraded).toBe(true);
    expect(json.globalWorkspace.activeAgents).toBe(5);
    const earn = json.skills.find((s) => s.id === 'pi_wallet_pay');
    expect(earn?.up).toBe(false);
    expect(earn?.errors).toBe(1);
  });

  it('reports OFFLINE with 0 attention when all probes throw network errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network down'));

    const res = await GET();
    const json = (await res.json()) as {
      globalWorkspace: { attention: number; consciousness: string; activeAgents: number };
    };

    expect(json.globalWorkspace.attention).toBe(0);
    expect(json.globalWorkspace.consciousness).toBe('OFFLINE');
    expect(json.globalWorkspace.activeAgents).toBe(0);
  });
});

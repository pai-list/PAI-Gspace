import { NextResponse } from "next/server";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const PROBES = [
  { id: "pi_kyc_verify", name: "Pi KYC Verifier", layer: "L2 Identity", color: "#10b981", url: "https://skills.axiomid.app/api/telemetry" },
  { id: "pi_wallet_pay", name: "Pi Payment Escrow", layer: "L7 Labor", color: "#fbbf24", url: "https://earn.axiomid.app" },
  { id: "aip_tok_issue", name: "AIP Zero-Key Vault", layer: "L2 Security", color: "#c084fc", url: "https://aip.axiomid.app" },
  { id: "memory_recall", name: "7-Layer Memory Graph", layer: "L5 Memory", color: "#38bdf8", url: "https://mcp.axiomid.app/api/telemetry" },
  { id: "ppp_usb_pack", name: "PPP USB Wire Formatter", layer: "L3 Protocol", color: "#f43f5e", url: "https://ppp.axiomid.app" },
  { id: "gateway_health", name: "Full Gateway", layer: "L1 Edge", color: "#8b5cf6", url: "https://axiomid.app" },
];

interface ProbeResult {
  ok: boolean;
  latencyMs: number;
  json?: unknown;
}

async function probe(url: string, timeoutMs = 3000, parseJson = false): Promise<ProbeResult> {
  const start = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), method: "GET", cache: "no-store" });
    const json = parseJson && res.ok ? await res.json().catch(() => undefined) : undefined;
    return { ok: res.ok, latencyMs: Math.max(1, Date.now() - start), json };
  } catch {
    return { ok: false, latencyMs: Math.max(1, Date.now() - start) };
  }
}

export async function GET() {
  const results = await Promise.all(
    PROBES.map((p, idx) => probe(p.url, 3000, idx === 0 || idx === 3)),
  );

  const skillsPayload = results[0]?.json as {
    totalCalls?: number;
    totalErrors?: number;
    skills?: Array<{ name: string; calls: number; errors: number }>;
  } | undefined;

  const mcpPayload = results[3]?.json as {
    totalCalls?: number;
    errors?: number;
    byTool?: Record<string, number>;
  } | undefined;

  const skillStatsMap = new Map<string, { calls: number; errors: number }>();
  for (const s of skillsPayload?.skills ?? []) {
    skillStatsMap.set(s.name, { calls: s.calls ?? 0, errors: s.errors ?? 0 });
  }
  const mcpByTool = mcpPayload?.byTool ?? {};

  const skills = PROBES.slice(0, 5).map((p, i) => {
    const skillStat = skillStatsMap.get(p.id);
    const mcpCalls = mcpByTool[p.id] ?? 0;
    const calls = (skillStat?.calls ?? 0) + mcpCalls;
    const errors = (skillStat?.errors ?? 0) + (results[i].ok ? 0 : 1);
    return {
      id: p.id,
      name: p.name,
      layer: p.layer,
      status: results[i].ok ? "ALIVE" : "DOWN",
      color: p.color,
      latency: results[i].latencyMs,
      calls,
      errors,
      up: results[i].ok,
    };
  });

  const gateway = results[5];
  const healthy = results.filter((r) => r.ok).length;
  const healthRatio = healthy / PROBES.length;
  const totalInvocations = (skillsPayload?.totalCalls ?? 0) + (mcpPayload?.totalCalls ?? 0);
  const totalErrors = (skillsPayload?.totalErrors ?? 0) + (mcpPayload?.errors ?? 0);
  const successRate = totalInvocations > 0 ? Math.max(0, 1 - totalErrors / totalInvocations) : 1;
  const attention = Math.max(0, Math.min(100, Math.round(healthRatio * 75 + successRate * 25)));

  return NextResponse.json(
    {
      globalWorkspace: {
        attention,
        consciousness: gateway.ok ? "ACTIVE" : "DEGRADED",
        activeAgents: healthy,
        degraded: !gateway.ok,
        totalInvocations,
      },
      skills,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

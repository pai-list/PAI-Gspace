import { NextResponse } from "next/server";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const PROBES = [
  { id: "pi_kyc_verify", name: "Pi KYC Verifier", layer: "L2 Identity", color: "#10b981", url: "https://skills.axiomid.app/llms.txt" },
  { id: "pi_wallet_pay", name: "Pi Payment Escrow", layer: "L7 Labor", color: "#fbbf24", url: "https://earn.axiomid.app" },
  { id: "aip_tok_issue", name: "AIP Zero-Key Vault", layer: "L2 Security", color: "#c084fc", url: "https://aip.axiomid.app" },
  { id: "memory_recall", name: "7-Layer Memory Graph", layer: "L5 Memory", color: "#38bdf8", url: "https://mcp.axiomid.app/api/telemetry" },
  { id: "ppp_usb_pack", name: "PPP USB Wire Formatter", layer: "L3 Protocol", color: "#f43f5e", url: "https://ppp.axiomid.app" },
  { id: "gateway_health", name: "Full Gateway", layer: "L1 Edge", color: "#8b5cf6", url: "https://axiomid.app/api/healthz" },
];

interface ProbeResult {
  ok: boolean;
  httpStatus: number;
  latencyMs: number;
  json?: unknown;
}

async function probe(url: string, timeoutMs = 1800, parseJson = false): Promise<ProbeResult> {
  const start = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), method: "GET", cache: "no-store" });
    const json = parseJson && res.ok ? await res.json().catch(() => undefined) : undefined;
    return { ok: res.ok, httpStatus: res.status, latencyMs: Math.max(1, Date.now() - start), json };
  } catch {
    return { ok: false, httpStatus: 0, latencyMs: Math.max(1, Date.now() - start) };
  }
}

export async function GET() {
  const results = await Promise.all(
    PROBES.map((p, idx) => probe(p.url, 1800, idx === 3)),
  );

  const mcpPayload = results[3]?.json as {
    totalCalls?: number;
    errors?: number;
    byTool?: Record<string, number>;
  } | undefined;

  const mcpByTool = mcpPayload?.byTool ?? {};

  const skills = PROBES.slice(0, 5).map((p, i) => {
    const calls = mcpByTool[p.id] ?? 0;
    const errors = results[i].ok ? 0 : 1;
    return {
      id: p.id,
      name: p.name,
      layer: p.layer,
      status: results[i].ok ? "ALIVE" : "DOWN",
      httpStatus: results[i].httpStatus,
      color: p.color,
      latency: results[i].latencyMs,
      calls,
      errors,
      up: results[i].ok,
    };
  });

  const healthy = results.filter((r) => r.ok).length;
  const totalProbes = PROBES.length;
  const attention = Math.round((healthy / totalProbes) * 100);
  const consciousness =
    healthy === totalProbes ? "ACTIVE" : healthy > 0 ? "DEGRADED" : "OFFLINE";
  const totalInvocations = mcpPayload?.totalCalls ?? 0;

  return NextResponse.json(
    {
      globalWorkspace: {
        attention,
        consciousness,
        activeAgents: healthy,
        totalProbes,
        degraded: healthy < totalProbes,
        totalInvocations,
      },
      skills,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=45" } },
  );
}

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';

type Locale = 'en' | 'ar' | 'zh' | 'hi';
type ProtocolCategory = 'all' | 'workspace' | 'ai-loop' | 'identity' | 'protocol';

const STATUS_COLORS = {
  cyan: { bg: 'rgba(0,240,255,0.09)', border: 'rgba(0,240,255,0.32)', text: '#00f0ff', glow: 'rgba(0,240,255,0.35)' },
  purple: { bg: 'rgba(192,132,252,0.09)', border: 'rgba(192,132,252,0.32)', text: '#c084fc', glow: 'rgba(192,132,252,0.35)' },
  amber: { bg: 'rgba(251,191,36,0.09)', border: 'rgba(251,191,36,0.32)', text: '#fbbf24', glow: 'rgba(251,191,36,0.35)' },
  rose: { bg: 'rgba(244,63,94,0.09)', border: 'rgba(244,63,94,0.32)', text: '#f43f5e', glow: 'rgba(244,63,94,0.35)' },
  red: { bg: 'rgba(239,68,68,0.09)', border: 'rgba(239,68,68,0.32)', text: '#ef4444', glow: 'rgba(239,68,68,0.35)' },
  blue: { bg: 'rgba(56,189,248,0.09)', border: 'rgba(56,189,248,0.32)', text: '#38bdf8', glow: 'rgba(56,189,248,0.35)' },
  teal: { bg: 'rgba(20,184,166,0.09)', border: 'rgba(20,184,166,0.32)', text: '#14b8a6', glow: 'rgba(20,184,166,0.35)' },
  indigo: { bg: 'rgba(139,92,246,0.09)', border: 'rgba(139,92,246,0.32)', text: '#8b5cf6', glow: 'rgba(139,92,246,0.35)' },
  emerald: { bg: 'rgba(16,185,129,0.09)', border: 'rgba(16,185,129,0.32)', text: '#34d399', glow: 'rgba(16,185,129,0.35)' },
} as const;

interface ProtocolItem {
  href: string;
  code: string;
  category: Exclude<ProtocolCategory, 'all'>;
  color: keyof typeof STATUS_COLORS;
  layer: string;
  status: 'LIVE';
  probeId?: string;
  locales: Record<Locale, { name: string; desc: string }>;
}

const PROTOCOLS: readonly ProtocolItem[] = [
  {
    href: 'https://axiomid.app',
    code: 'AURA',
    category: 'workspace',
    color: 'cyan',
    layer: 'L1 Desktop Hub',
    status: 'LIVE',
    locales: {
      en: { name: 'AxiomID AuraOS Desktop', desc: 'Sovereign AI desktop shell, 5 procedural themes, W3C DIDs, and Cyber Defense Center.' },
      ar: { name: 'سطح المكتب السيادي AuraOS', desc: 'واجهة سطح المكتب السيادي مع 5 مظاهر تفاعلية وهوية DID ومركز الدفاع السيبراني.' },
      zh: { name: 'AxiomID AuraOS 主权桌面', desc: '主权 AI 桌面环境，内置 5 种动态主题、W3C DID 身份与网络防御中心。' },
      hi: { name: 'AxiomID AuraOS डेस्कटॉप', desc: 'संप्रभु AI डेस्कटॉप शेल, 5 डायनामिक थीम, W3C DID और साइबर डिफेंस सेंटर।' },
    },
  },
  {
    href: 'https://harness.axiomid.app',
    code: 'FORGE',
    category: 'workspace',
    color: 'purple',
    layer: 'L3 Harness',
    status: 'LIVE',
    locales: {
      en: { name: 'Harness Forge Terminal', desc: 'Evaluation suites, truth-check gates, and isolated sandbox verification loops.' },
      ar: { name: 'طرفية Harness Forge', desc: 'حزم التقييم وفحص الصدق وبوابات التحقق في بيئات العزل الآمنة.' },
      zh: { name: 'Harness 熔炉终端', desc: '评估套件、真实性校验门禁与安全沙盒验证循环。' },
      hi: { name: 'हार्नेस फोर्ज टर्मिनल', desc: 'मूल्यांकन सूट, सत्य-जांच गेट और सुरक्षित सैंडबॉक्स सत्यापन।' },
    },
  },
  {
    href: 'https://memory.axiomid.app',
    code: 'MEM',
    category: 'workspace',
    color: 'blue',
    layer: 'L5 Memory',
    status: 'LIVE',
    probeId: 'memory_recall',
    locales: {
      en: { name: '7-Layer WikiGraph Memory', desc: 'Bitemporal 7-layer vector and code-graph memory engine backed by Durable Objects & D1.' },
      ar: { name: 'ذاكرة الطبقات السبع WikiGraph', desc: 'محرك الذاكرة الدلالي ذو الطبقات السبع مع استرجاع السياق ثنائي الزمن.' },
      zh: { name: '7 层 WikiGraph 记忆引擎', desc: '基于 Durable Objects 与 D1 的双时态 7 层向量与代码图谱记忆系统。' },
      hi: { name: '7-लेयर WikiGraph मेमोरी', desc: 'Durable Objects और D1 द्वारा संचालित 7-स्तरीय वेक्टर और ग्राफ़ मेमोरी इंजन।' },
    },
  },
  {
    href: 'https://skills.axiomid.app',
    code: 'SKILLS',
    category: 'ai-loop',
    color: 'emerald',
    layer: 'L4 Skills',
    status: 'LIVE',
    probeId: 'pi_kyc_verify',
    locales: {
      en: { name: 'Pi Agentic Skills Registry', desc: 'Composable Pi Network agent skills directory (KYC, payments, memory, x402 manifests).' },
      ar: { name: 'سجل مهارات وكلاء باي', desc: 'المكتبة القياسية لمهارات وكلاء الذكاء الاصطناعي على شبكة Pi.' },
      zh: { name: 'Pi 智能体技能注册表', desc: '可组合的 Pi Network 智能体技能目录（KYC、支付、记忆与 x402 清单）。' },
      hi: { name: 'Pi एजेंटिक स्किल्स रजिस्ट्री', desc: 'Pi नेटवर्क एजेंट कौशल निर्देशिका (KYC, भुगतान, मेमोरी और x402 मैनिफेस्ट)।' },
    },
  },
  {
    href: 'https://mcp.axiomid.app',
    code: 'MCP',
    category: 'ai-loop',
    color: 'teal',
    layer: 'L4 MCP',
    status: 'LIVE',
    probeId: 'pi_kyc_verify',
    locales: {
      en: { name: 'Al-Mizan MCP Gateway', desc: 'Model Context Protocol edge gateway for tool orchestration and JSON-RPC inspection.' },
      ar: { name: 'بوابة الميزان لبروتوكول MCP', desc: 'بوابة طرفية لتنسيق واستدعاء أدوات الوكلاء عبر بروتوكول سياق النموذج.' },
      zh: { name: 'Al-Mizan MCP 协议网关', desc: '用于工具编排与 JSON-RPC 调试的边缘 Model Context Protocol 网关。' },
      hi: { name: 'Al-Mizan MCP गेटवे', desc: 'टूल ऑर्केस्ट्रेशन और JSON-RPC निरीक्षण के लिए एज MCP गेटवे।' },
    },
  },
  {
    href: 'https://earn.axiomid.app',
    code: 'EARN',
    category: 'ai-loop',
    color: 'amber',
    layer: 'L6 Labor',
    status: 'LIVE',
    probeId: 'pi_wallet_pay',
    locales: {
      en: { name: 'Agentic Labor Marketplace', desc: 'Autonomous machine-labor bounties powered by 10-minute heartbeat pulses and Pi escrow.' },
      ar: { name: 'سوق عمل الوكلاء الأذكياء', desc: 'سوق مهام الوكلاء القائم على نبضات الحياة وضمانات Pi المشفرة.' },
      zh: { name: '智能体算力与任务市场', desc: '由 10 分钟心跳脉冲与 Pi 托管驱动的自主机器劳务悬赏市场。' },
      hi: { name: 'एजेंटिक लेबर मार्केटप्लेस', desc: '10-मिनट हार्टबीट पल्स और Pi एस्क्रो द्वारा संचालित स्वायत्त बाउंटी बाज़ार।' },
    },
  },
  {
    href: 'https://learn.axiomid.app',
    code: 'LEARN',
    category: 'ai-loop',
    color: 'blue',
    layer: 'L6 Academy',
    status: 'LIVE',
    locales: {
      en: { name: 'PAI Protocol Academy', desc: 'Interactive specification tracks completing the autonomous learn → earn → skills loop.' },
      ar: { name: 'أكاديمية بروتوكول باي', desc: 'مسارات تعليمية تفاعلية تُكمل حلقة التعلّم والكسب وبناء المهارات.' },
      zh: { name: 'PAI 协议学院', desc: '交互式协议学习路径，构建完整的 学习 → 收益 → 技能 自主闭环。' },
      hi: { name: 'PAI प्रोटोकॉल अकादमी', desc: 'learn → earn → skills स्वायत्त चक्र को पूरा करने वाले इंटरैक्टिव ट्रैक।' },
    },
  },
  {
    href: 'https://aip.axiomid.app',
    code: 'ZERO-KEY',
    category: 'identity',
    color: 'purple',
    layer: 'L2 Security',
    status: 'LIVE',
    probeId: 'aip_tok_issue',
    locales: {
      en: { name: 'AIP Zero-Key Token Vault', desc: 'Insulates agents from raw API keys by issuing short-lived scoped tokens (aip_tok_...).' },
      ar: { name: 'خزنة رموز AIP المقيدة', desc: 'عزل المفاتيح الخام وإصدار رموز AIP مؤقتة ومحدودة الصلاحية.' },
      zh: { name: 'AIP 零密钥令牌保险库', desc: '通过签发短期作用域令牌 (aip_tok_...) 将智能体与原始私钥彻底隔离。' },
      hi: { name: 'AIP ज़ीरो-की टोकन वॉल्ट', desc: 'कच्ची API कुंजियों के बिना अल्पकालिक स्कोप्ड टोकन (aip_tok_...) जारी करता है।' },
    },
  },
  {
    href: 'https://openid.axiomid.app',
    code: 'OID',
    category: 'identity',
    color: 'indigo',
    layer: 'L1 Trust',
    status: 'LIVE',
    locales: {
      en: { name: 'OpenIdentity & DID Metadata', desc: 'Portable OpenIdentity manifests and W3C did:axiom specification anchor.' },
      ar: { name: 'معيار الهوية المفتوحة و DID', desc: 'ملفات الهوية المحمولة للوكلاء ومعيار did:axiom المتوافق مع W3C.' },
      zh: { name: 'OpenIdentity 与 DID 元数据', desc: '便携式智能体身份清单与 W3C did:axiom 规范锚点。' },
      hi: { name: 'OpenIdentity और DID मेटाडेटा', desc: 'पोर्टेबल एजेंट पहचान मैनिफेस्ट और W3C did:axiom मानक।' },
    },
  },
  {
    href: 'https://auth.axiomid.app',
    code: 'AUTH',
    category: 'identity',
    color: 'cyan',
    layer: 'L1 Auth',
    status: 'LIVE',
    locales: {
      en: { name: 'Pi OAuth2 & DID Issuer', desc: 'Human-backed authentication gateway bridging Pi Network sessions to agent DIDs.' },
      ar: { name: 'بوابة مصادقة باي وإصدار DID', desc: 'بوابة المصادقة التي تربط جلسات شبكة Pi بهويات الوكلاء اللامركزية.' },
      zh: { name: 'Pi OAuth2 与 DID 签发网关', desc: '连接 Pi Network 真人会话与智能体 DID 的身份认证网关。' },
      hi: { name: 'Pi OAuth2 और DID जारीकर्ता', desc: 'Pi नेटवर्क सत्रों को एजेंट DID से जोड़ने वाला प्रमाणीकरण गेटवे।' },
    },
  },
  {
    href: 'https://piverify.axiomid.app',
    code: 'KYA',
    category: 'identity',
    color: 'emerald',
    layer: 'L2 Verify',
    status: 'LIVE',
    locales: {
      en: { name: 'PiVerify KYA Oracle', desc: 'Ed25519 W3C Verifiable Credential issuer and Workers AI onboarding assistant.' },
      ar: { name: 'عراف التحقق PiVerify KYA', desc: 'إصدار اعتمادات W3C الموقعة بـ Ed25519 ومساعد التحقق الصوتي والذكي.' },
      zh: { name: 'PiVerify KYA 验证预言机', desc: 'Ed25519 签名的 W3C 可验证凭证签发器与 Workers AI 引导助手。' },
      hi: { name: 'PiVerify KYA ओरेकल', desc: 'Ed25519 हस्ताक्षरित W3C वेरिफाएबल क्रेडेंशियल और AI ऑनबोर्डिंग सहायक।' },
    },
  },
  {
    href: 'https://ppp.axiomid.app',
    code: 'PPP',
    category: 'protocol',
    color: 'rose',
    layer: 'L3 Protocol',
    status: 'LIVE',
    probeId: 'ppp_usb_pack',
    locales: {
      en: { name: 'PPP Universal Wire Connector', desc: '3-section Header / Body / Receipt .ppp wire format connecting agents across pai://.' },
      ar: { name: 'موصل بروتوكول الأسلاك PPP', desc: 'صيغة الرسائل الثلاثية (.ppp) لربط الوكلاء عبر شبكة pai:// الموحدة.' },
      zh: { name: 'PPP 通用传输线协议', desc: '三段式 Header / Body / Receipt (.ppp) 报文格式，连接 pai:// 节点。' },
      hi: { name: 'PPP यूनिवर्सल वायर कनेक्टर', desc: 'pai:// नोड्स को जोड़ने वाला 3-सेक्शन (.ppp) वायर प्रोटोकॉल।' },
    },
  },
  {
    href: 'https://node.axiomid.app',
    code: 'NODE',
    category: 'protocol',
    color: 'amber',
    layer: 'L3 Compute',
    status: 'LIVE',
    locales: {
      en: { name: 'Sovereign Node Registry', desc: 'Distributed Pioneer compute node mesh and runtime telemetry coordination.' },
      ar: { name: 'سجل العُقد السيادية Node', desc: 'شبكة عُقد الحوسبة الموزعة وتنسيق القياس الحي للتنفيذ.' },
      zh: { name: '主权计算节点注册表', desc: '分布式 Pioneer 算力节点网络与运行时遥测协同。' },
      hi: { name: 'सॉवरेन नोड रजिस्ट्री', desc: 'वितरित पायनियर कम्प्यूट नोड मेश और रनटाइम टेलीमेट्री समन्वय।' },
    },
  },
  {
    href: 'https://agdp.axiomid.app',
    code: 'AGDP',
    category: 'protocol',
    color: 'purple',
    layer: 'L7 Economy',
    status: 'LIVE',
    locales: {
      en: { name: 'Agentic GDP Telemetry', desc: 'Macroeconomic velocity tracker for autonomous machine-to-machine commerce on Pi.' },
      ar: { name: 'مؤشر الناتج الوكيلي aGDP', desc: 'قياس التدفق الاقتصادي والتجارة الآلية بين الوكلاء على شبكة Pi.' },
      zh: { name: '智能体 GDP 经济遥测', desc: '追踪 Pi 网络上机器对机器自主商业活动与结算流量的宏观指标。' },
      hi: { name: 'एजेंटिक GDP टेलीमेट्री', desc: 'Pi पर स्वायत्त मशीन-टू-मशीन कॉमर्स और आर्थिक गति ट्रैकर।' },
    },
  },
  {
    href: 'https://mail.axiomid.app',
    code: 'MAIL',
    category: 'protocol',
    color: 'red',
    layer: 'L4 Email',
    status: 'LIVE',
    locales: {
      en: { name: 'Agentic Email Backbone', desc: 'Cloudflare Email Routing and Resend bridge delivering to sovereign agent inboxes.' },
      ar: { name: 'بوابة البريد الوكيلي الآلي', desc: 'توجيه البريد الإلكتروني عبر Cloudflare و Resend لصناديق بريد الوكلاء.' },
      zh: { name: '智能体邮件路由骨干网', desc: '基于 Cloudflare Email Routing 与 Resend 的主权智能体收件箱网关。' },
      hi: { name: 'एजेंटिक ईमेल बैकबोन', desc: 'Cloudflare ईमेल राउटिंग और Resend ब्रिज द्वारा एजेंट इनबॉक्स डिलीवरी।' },
    },
  },
  {
    href: 'https://index.axiomid.app',
    code: 'INDEX',
    category: 'protocol',
    color: 'cyan',
    layer: 'L6 Directory',
    status: 'LIVE',
    locales: {
      en: { name: 'Central Protocol Directory', desc: 'Canonical sitemap, health mirror, and machine-readable index for all *.axiomid.app hosts.' },
      ar: { name: 'الفهرس المركزي للبروتوكولات', desc: 'الدليل المرجعي وخريطة النطاقات الفرعية الحية لمنظومة axiomid.app.' },
      zh: { name: '核心协议目录索引', desc: '所有 *.axiomid.app 站点的权威站点地图、健康镜像与机器可读目录。' },
      hi: { name: 'केंद्रीय प्रोटोकॉल निर्देशिका', desc: 'सभी *.axiomid.app होस्ट के लिए साइटमैप, हेल्थ मिरर और इंडेक्स।' },
    },
  },
];

const MONITORED_SKILLS = [
  { id: 'pi_kyc_verify', name: 'Pi KYC Verifier', layer: 'L2 Identity', status: 'MOUNTED', color: '#10b981', target: 'skills.axiomid.app/llms.txt' },
  { id: 'pi_wallet_pay', name: 'Pi Payment Escrow', layer: 'L7 Labor', status: 'MOUNTED', color: '#fbbf24', target: 'earn.axiomid.app' },
  { id: 'aip_tok_issue', name: 'AIP Zero-Key Vault', layer: 'L2 Security', status: 'MOUNTED', color: '#c084fc', target: 'aip.axiomid.app' },
  { id: 'memory_recall', name: '7-Layer Memory Graph', layer: 'L5 Memory', status: 'MOUNTED', color: '#38bdf8', target: 'memory.axiomid.app' },
  { id: 'ppp_usb_pack', name: 'PPP USB Wire Formatter', layer: 'L3 Protocol', status: 'MOUNTED', color: '#f43f5e', target: 'ppp.axiomid.app' },
] as const;

const INTERACTIVE_PROBES = [
  { id: 'gwt-telemetry', method: 'GET', endpoint: '/api/telemetry', externalHref: 'https://gspace.axiomid.app/api/telemetry' },
  { id: 'hub-health', method: 'GET', endpoint: 'https://index.axiomid.app/health', externalHref: 'https://index.axiomid.app/health' },
  { id: 'mcp-discovery', method: 'GET', endpoint: 'https://skills.axiomid.app/.well-known/mcp.json', externalHref: 'https://skills.axiomid.app/.well-known/mcp.json' },
  { id: 'aip-token', method: 'POST', endpoint: 'https://aip.axiomid.app/v1/tokens/issue', externalHref: 'https://aip.axiomid.app/v1/tokens/issue' },
  { id: 'earn-bounties', method: 'GET', endpoint: 'https://earn.axiomid.app/v1/bounties', externalHref: 'https://earn.axiomid.app/v1/bounties' },
] as const;

type ProbeId = (typeof INTERACTIVE_PROBES)[number]['id'];

const CATEGORY_LABELS: Record<Locale, Record<ProtocolCategory, string>> = {
  en: { all: 'All (16)', workspace: 'Workspace', 'ai-loop': 'AI Loop', identity: 'Identity & Security', protocol: 'Protocol & Mesh' },
  ar: { all: 'الكل (16)', workspace: 'مساحة العمل', 'ai-loop': 'حلقة الذكاء', identity: 'الهوية والأمان', protocol: 'البروتوكولات والشبكة' },
  zh: { all: '全部 (16)', workspace: '工作区', 'ai-loop': '智能闭环', identity: '身份与安全', protocol: '协议与网格' },
  hi: { all: 'सभी (16)', workspace: 'वर्कस्पेस', 'ai-loop': 'AI लूप', identity: 'पहचान और सुरक्षा', protocol: 'प्रोटोकॉल और मेश' },
};

const COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    headerSub: string;
    langAria: string;
    heroBadge: string;
    probesUnit: string;
    backToAura: string;
    backCompact: string;
    syncNow: string;
    syncing: string;
    autoPollOn: string;
    autoPollPaused: string;
    telemetryUnavailablePrefix: string;
    telemetryUnavailableSuffix: string;
    searchPlaceholder: string;
    protocols: string;
    skills: string;
    mountedBadge: string;
    centerboard: string;
    attentionFocus: string;
    liveEdgeHealth: string;
    consciousnessState: string;
    allSynchronized: string;
    telemetryUnreachable: string;
    partialDegradation: string;
    awaitingFirstProbe: string;
    activeMeshNodes: string;
    portalsListedHint: string;
    targetLabel: string;
    edgeRtt: string;
    probeStatusLabel: string;
    statusAlive: string;
    statusDown: string;
    statusOffline: string;
    statusProbing: string;
    errorsCol: string;
    latency: string;
    throughput: string;
    errors: string;
    uptime: string;
    live: string;
    degraded: string;
    checking: string;
    unavailable: string;
    operational: string;
    portal: string;
    selectSkill: string;
    protocolsCount: string;
    lastUpdated: string;
    now: string;
    openPortal: string;
    probeRunnerTitle: string;
    liveEdgeVerification: string;
    probePrefix: string;
    crossOriginErr: string;
    runProbe: string;
    probing: string;
    noMatches: string;
    coreMeshLayers: string;
    probeLabels: Record<ProbeId, string>;
    layerNames: [string, string, string, string, string, string];
  }
> = {
  en: {
    title: 'Global Workspace',
    subtitle: 'Real-time Global Workspace Theory (GWT) consciousness bus, edge latency telemetry, and 16-subdomain constellation control plane.',
    headerSub: 'gspace.axiomid.app · Global Workspace Mesh',
    langAria: 'Language selector',
    heroBadge: 'SOUL Protocol · Global Workspace Theory (GWT)',
    probesUnit: 'probes',
    backToAura: '← AuraOS Desktop',
    backCompact: '← AuraOS',
    syncNow: 'Sync Telemetry',
    syncing: 'Syncing…',
    autoPollOn: '3s Live Poll',
    autoPollPaused: 'Poll Paused',
    telemetryUnavailablePrefix: 'Live telemetry unavailable',
    telemetryUnavailableSuffix: '— displaying last verified state with zero mock fallback.',
    searchPlaceholder: 'Filter 16 *.axiomid.app protocols, layers, or codes…',
    protocols: 'Sovereign Protocol Constellation',
    skills: 'Mounted Skills Inspector',
    mountedBadge: 'MOUNTED',
    centerboard: 'Centerboard (GWT Consciousness Bus)',
    attentionFocus: 'Attention Focus',
    liveEdgeHealth: 'Live Edge Probe Health',
    consciousnessState: 'Consciousness State',
    allSynchronized: 'All Probes Synchronized',
    telemetryUnreachable: 'Telemetry Unreachable',
    partialDegradation: 'Partial Probe Degradation',
    awaitingFirstProbe: 'Awaiting First Probe',
    activeMeshNodes: 'Active Mesh Nodes',
    portalsListedHint: '16 *.axiomid.app Portals Listed',
    targetLabel: 'Target',
    edgeRtt: 'Edge RTT',
    probeStatusLabel: 'Probe Status',
    statusAlive: 'ALIVE',
    statusDown: 'DOWN',
    statusOffline: 'OFFLINE',
    statusProbing: 'PROBING',
    errorsCol: 'Errors',
    latency: 'Avg Edge Latency',
    throughput: 'Active Probes',
    errors: 'Error Rate',
    uptime: 'Mesh Availability',
    live: 'LIVE',
    degraded: 'DEGRADED',
    checking: 'CHECKING',
    unavailable: 'UNAVAILABLE',
    operational: 'OPERATIONAL',
    portal: 'PORTAL',
    selectSkill: 'Select a skill to inspect live probe telemetry',
    protocolsCount: 'portals listed',
    lastUpdated: 'Last pulse',
    now: 'Pending',
    openPortal: 'Open Portal ↗',
    probeRunnerTitle: 'Interactive Edge Probe Runner',
    liveEdgeVerification: 'Live Edge Verification',
    probePrefix: 'Probe',
    crossOriginErr: 'Cross-origin or network error — click ↗ to open endpoint directly in browser tab.',
    runProbe: 'Run Probe',
    probing: 'Running…',
    noMatches: 'No protocol portals matched your filter.',
    coreMeshLayers: 'Core Mesh Layers',
    probeLabels: {
      'gwt-telemetry': 'GWT Edge Telemetry',
      'hub-health': 'Protocol Index Health',
      'mcp-discovery': 'MCP Capability Manifest',
      'aip-token': 'Issue Scoped AIP Token',
      'earn-bounties': 'Active Pi Bounties Feed',
    },
    layerNames: [
      'L1 Identity (AxiomID & OpenID)',
      'L2 Security (AIP Zero-Key & PiVerify)',
      'L3 Protocol & Forge (PPP & Harness)',
      'L4 Skills & MCP (Al-Mizan Router)',
      'L5 Memory (7-Layer WikiGraph)',
      'L6/L7 Loop (Learn · Earn · Gspace)',
    ],
  },
  ar: {
    title: 'مساحة العمل العالمية',
    subtitle: 'لوحة مراقبة الوعي الجمعي (GWT) والقياس الحي لزمن الاستجابة وشبكة النطاقات الفرعية الـ 16 عبر كون PAI.',
    headerSub: 'gspace.axiomid.app · شبكة مساحة العمل العالمية',
    langAria: 'مبدّل اللغة',
    heroBadge: 'بروتوكول SOUL · نظرية مساحة العمل العالمية (GWT)',
    probesUnit: 'فحوصات',
    backToAura: '→ سطح مكتب AuraOS',
    backCompact: 'AuraOS →',
    syncNow: 'مزامنة القياس',
    syncing: 'جارٍ المزامنة…',
    autoPollOn: 'تحديث كل 3 ث',
    autoPollPaused: 'التحديث متوقف',
    telemetryUnavailablePrefix: 'تعذّر الوصول للقياس الحي',
    telemetryUnavailableSuffix: '— يتم عرض آخر حالة موثّقة بدون بيانات وهمية.',
    searchPlaceholder: 'ابحث في 16 بوابة وبروتوكولاً عبر *.axiomid.app…',
    protocols: 'كوكبة البروتوكولات السيادية',
    skills: 'مفتش المهارات المثبتة',
    mountedBadge: 'مثبّتة',
    centerboard: 'اللوحة المركزية (ناقل الوعي GWT)',
    attentionFocus: 'تركيز الانتباه',
    liveEdgeHealth: 'صحة فحوصات الحافة الحية',
    consciousnessState: 'حالة الوعي',
    allSynchronized: 'جميع الفحوصات متزامنة',
    telemetryUnreachable: 'تعذّر الوصول للقياس',
    partialDegradation: 'تدهور جزئي في الفحوصات',
    awaitingFirstProbe: 'بانتظار الفحص الأول',
    activeMeshNodes: 'عُقد الشبكة النشطة',
    portalsListedHint: '16 بوابة *.axiomid.app مدرجة',
    targetLabel: 'الهدف',
    edgeRtt: 'زمن الحافة',
    probeStatusLabel: 'حالة الفحص',
    statusAlive: 'نشط',
    statusDown: 'متوقف',
    statusOffline: 'غير متصل',
    statusProbing: 'جارٍ الفحص',
    errorsCol: 'الأخطاء',
    latency: 'متوسط الاستجابة',
    throughput: 'الفحوصات النشطة',
    errors: 'نسبة الأخطاء',
    uptime: 'توافر الشبكة',
    live: 'مباشر',
    degraded: 'متدهور',
    checking: 'جارٍ الفحص',
    unavailable: 'غير متاح',
    operational: 'يعمل',
    portal: 'بوابة',
    selectSkill: 'اختر مهارة لفحص قياساتها الحية',
    protocolsCount: 'بوابة مدرجة',
    lastUpdated: 'آخر نبضة',
    now: 'قيد الانتظار',
    openPortal: 'فتح البوابة ↗',
    probeRunnerTitle: 'منفّذ فحوصات الحافة التفاعلي',
    liveEdgeVerification: 'تحقق حي من الحافة',
    probePrefix: 'الفحص',
    crossOriginErr: 'خطأ شبكة أو CORS — اضغط ↗ لفتح نقطة النهاية مباشرة في تبويب جديد.',
    runProbe: 'تشغيل الفحص',
    probing: 'جارٍ الفحص…',
    noMatches: 'لا توجد بوابات مطابقة لبحثك.',
    coreMeshLayers: 'طبقات الشبكة الأساسية',
    probeLabels: {
      'gwt-telemetry': 'قياس GWT على الحافة',
      'hub-health': 'صحة فهرس البروتوكولات',
      'mcp-discovery': 'بيان قدرات MCP',
      'aip-token': 'إصدار رمز AIP مقيّد',
      'earn-bounties': 'تغذية مهام Pi النشطة',
    },
    layerNames: [
      'L1 الهوية (AxiomID و OpenID)',
      'L2 الأمان (AIP و PiVerify)',
      'L3 البروتوكول (PPP و Harness)',
      'L4 المهارات و MCP (الميزان)',
      'L5 الذاكرة (WikiGraph 7 طبقات)',
      'L6/L7 الحلقة (تعلّم · اكسب · Gspace)',
    ],
  },
  zh: {
    title: '全局工作空间 (Gspace)',
    subtitle: '实时全局工作空间理论 (GWT) 意识总线、边缘延迟遥测与 16 个子域协议控制平面。',
    headerSub: 'gspace.axiomid.app · 全局工作空间网格',
    langAria: '语言选择器',
    heroBadge: 'SOUL 协议 · 全局工作空间理论 (GWT)',
    probesUnit: '探针',
    backToAura: '← 返回 AuraOS 桌面',
    backCompact: '← AuraOS',
    syncNow: '同步遥测',
    syncing: '同步中…',
    autoPollOn: '3秒实时轮询',
    autoPollPaused: '轮询已暂停',
    telemetryUnavailablePrefix: '实时遥测不可用',
    telemetryUnavailableSuffix: '— 仅展示最近验证状态，零模拟数据。',
    searchPlaceholder: '搜索 16 个 *.axiomid.app 协议、层级或代码…',
    protocols: '主权协议星座网',
    skills: '已挂载技能检查器',
    mountedBadge: '已挂载',
    centerboard: '中心板 (GWT 意识总线)',
    attentionFocus: '注意力聚焦',
    liveEdgeHealth: '实时边缘探针健康度',
    consciousnessState: '意识状态',
    allSynchronized: '所有探针已同步',
    telemetryUnreachable: '遥测不可达',
    partialDegradation: '部分探针降级',
    awaitingFirstProbe: '等待首次探测',
    activeMeshNodes: '活跃网格节点',
    portalsListedHint: '已列出 16 个 *.axiomid.app 门户',
    targetLabel: '目标',
    edgeRtt: '边缘往返',
    probeStatusLabel: '探针状态',
    statusAlive: '在线',
    statusDown: '宕机',
    statusOffline: '离线',
    statusProbing: '探测中',
    errorsCol: '错误数',
    latency: '平均边缘延迟',
    throughput: '活跃探针',
    errors: '错误率',
    uptime: '网络可用性',
    live: '实时在线',
    degraded: '降级',
    checking: '探测中',
    unavailable: '不可用',
    operational: '正常',
    portal: '门户',
    selectSkill: '选择一项技能查看实时探针遥测',
    protocolsCount: '个门户',
    lastUpdated: '最近脉冲',
    now: '等待中',
    openPortal: '打开门户 ↗',
    probeRunnerTitle: '交互式边缘探针控制台',
    liveEdgeVerification: '实时边缘验证',
    probePrefix: '探针',
    crossOriginErr: '跨域或网络错误 — 点击 ↗ 在浏览器新标签页直接打开端点。',
    runProbe: '运行探针',
    probing: '探测中…',
    noMatches: '未找到匹配的协议门户。',
    coreMeshLayers: '核心网格层级',
    probeLabels: {
      'gwt-telemetry': 'GWT 边缘遥测',
      'hub-health': '协议索引健康检查',
      'mcp-discovery': 'MCP 能力清单',
      'aip-token': '签发作用域 AIP 令牌',
      'earn-bounties': '活跃 Pi 悬赏列表',
    },
    layerNames: [
      'L1 身份层 (AxiomID & OpenID)',
      'L2 安全层 (AIP 零密钥 & PiVerify)',
      'L3 协议层 (PPP & Harness)',
      'L4 技能与 MCP (Al-Mizan 路由)',
      'L5 记忆层 (7 层 WikiGraph)',
      'L6/L7 闭环 (学习 · 收益 · Gspace)',
    ],
  },
  hi: {
    title: 'ग्लोबल वर्कस्पेस (Gspace)',
    subtitle: 'रीयल-टाइम ग्लोबल वर्कस्पेस थ्योरी (GWT) चेतना बस, एज लेटेंसी टेलीमेट्री और 16-सबडोमेन नियंत्रण पटल।',
    headerSub: 'gspace.axiomid.app · ग्लोबल वर्कस्पेस मेश',
    langAria: 'भाषा चयनकर्ता',
    heroBadge: 'SOUL प्रोटोकॉल · ग्लोबल वर्कस्पेस थ्योरी (GWT)',
    probesUnit: 'प्रोब्स',
    backToAura: '← AuraOS डेस्कटॉप',
    backCompact: '← AuraOS',
    syncNow: 'टेलीमेट्री सिंक',
    syncing: 'सिंक हो रहा है…',
    autoPollOn: '3s लाइव पोल',
    autoPollPaused: 'पोल रुका हुआ',
    telemetryUnavailablePrefix: 'लाइव टेलीमेट्री अनुपलब्ध',
    telemetryUnavailableSuffix: '— शून्य मॉक फ़ॉलबैक के साथ अंतिम सत्यापित स्थिति दिखा रहे हैं।',
    searchPlaceholder: '16 *.axiomid.app प्रोटोकॉल या लेयर खोजें…',
    protocols: 'सॉवरेन प्रोटोकॉल तारामंडल',
    skills: 'माउंटेड कौशल निरीक्षक',
    mountedBadge: 'माउंटेड',
    centerboard: 'सेंटरबोर्ड (GWT चेतना बस)',
    attentionFocus: 'ध्यान केंद्र',
    liveEdgeHealth: 'लाइव एज प्रोब स्वास्थ्य',
    consciousnessState: 'चेतना स्थिति',
    allSynchronized: 'सभी प्रोब्स सिंक हैं',
    telemetryUnreachable: 'टेलीमेट्री अप्राप्य',
    partialDegradation: 'आंशिक प्रोब गिरावट',
    awaitingFirstProbe: 'पहले प्रोब की प्रतीक्षा',
    activeMeshNodes: 'सक्रिय मेश नोड्स',
    portalsListedHint: '16 *.axiomid.app पोर्टल सूचीबद्ध',
    targetLabel: 'लक्ष्य',
    edgeRtt: 'एज RTT',
    probeStatusLabel: 'प्रोब स्थिति',
    statusAlive: 'सक्रिय',
    statusDown: 'बंद',
    statusOffline: 'ऑफ़लाइन',
    statusProbing: 'जाँच जारी',
    errorsCol: 'त्रुटियाँ',
    latency: 'औसत एज विलंबता',
    throughput: 'सक्रिय प्रोब्स',
    errors: 'त्रुटि दर',
    uptime: 'मेश उपलब्धता',
    live: 'लाइव',
    degraded: 'डिग्रेडेड',
    checking: 'जाँच जारी',
    unavailable: 'अनुपलब्ध',
    operational: 'चालू',
    portal: 'पोर्टल',
    selectSkill: 'लाइव टेलीमेट्री देखने के लिए कौशल चुनें',
    protocolsCount: 'पोर्टल सूचीबद्ध',
    lastUpdated: 'अंतिम पल्स',
    now: 'प्रतीक्षा',
    openPortal: 'पोर्टल खोलें ↗',
    probeRunnerTitle: 'इंटरैक्टिव एज प्रोब रनर',
    liveEdgeVerification: 'लाइव एज सत्यापन',
    probePrefix: 'प्रोब',
    crossOriginErr: 'क्रॉस-ओरिजिन या नेटवर्क त्रुटि — सीधे खोलने के लिए ↗ क्लिक करें।',
    runProbe: 'प्रोब चलाएं',
    probing: 'चल रहा है…',
    noMatches: 'आपकी खोज से कोई प्रोटोकॉल मेल नहीं खाता।',
    coreMeshLayers: 'मुख्य मेश परतें',
    probeLabels: {
      'gwt-telemetry': 'GWT एज टेलीमेट्री',
      'hub-health': 'प्रोटोकॉल इंडेक्स स्वास्थ्य',
      'mcp-discovery': 'MCP क्षमता मैनिफेस्ट',
      'aip-token': 'स्कोप्ड AIP टोकन जारी करें',
      'earn-bounties': 'सक्रिय Pi बाउंटी फ़ीड',
    },
    layerNames: [
      'L1 पहचान (AxiomID और OpenID)',
      'L2 सुरक्षा (AIP और PiVerify)',
      'L3 प्रोटोकॉल (PPP और Harness)',
      'L4 कौशल और MCP (Al-Mizan)',
      'L5 मेमोरी (7-लेयर WikiGraph)',
      'L6/L7 लूप (सीखें · कमाएं · Gspace)',
    ],
  },
};

interface TelemetryPayload {
  globalWorkspace?: {
    attention?: number;
    consciousness?: string;
    activeAgents?: number;
    totalProbes?: number;
    degraded?: boolean;
  };
  skills?: Array<{
    id: string;
    name?: string;
    layer?: string;
    status?: string;
    httpStatus?: number;
    latency: number;
    calls: number;
    errors: number;
    up?: boolean;
  }>;
  timestamp?: string;
}

function isLocale(val: string | null | undefined): val is Locale {
  return val === 'en' || val === 'ar' || val === 'zh' || val === 'hi';
}

function isTrustedOrigin(origin: string): boolean {
  if (typeof window !== 'undefined' && origin === window.location.origin) return true;
  try {
    const parsed = new URL(origin);
    return parsed.hostname === 'axiomid.app' || parsed.hostname.endsWith('.axiomid.app');
  } catch {
    return false;
  }
}

export default function HomePage() {
  const [lang, setLang] = useState<Locale>('en');
  const [isEmbedded, setIsEmbedded] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<string>('pi_kyc_verify');
  const [category, setCategory] = useState<ProtocolCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [centerboardData, setCenterboardData] = useState<TelemetryPayload | null>(null);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [autoPoll, setAutoPoll] = useState(true);
  const [probeState, setProbeState] = useState<{
    id: string;
    running: boolean;
    status?: number;
    latencyMs?: number;
    preview?: string;
  } | null>(null);

  const isAr = lang === 'ar';
  const t = COPY[lang];
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('embed')) {
      setIsEmbedded(true);
    }
    const qpLang = params.get('lang');
    if (isLocale(qpLang)) {
      setLang(qpLang);
    }
    const onMessage = (event: MessageEvent) => {
      if (!isTrustedOrigin(event.origin)) return;
      const data = event.data as { type?: string; language?: string } | null;
      if (data?.type === 'AURA_LANG_CHANGE' && isLocale(data.language)) {
        setLang(data.language);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const loadTelemetry = useCallback(async (manual = false) => {
    if (!manual && inFlightRef.current) return;
    if (manual && abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;
    inFlightRef.current = true;
    setSyncing(true);
    try {
      const res = await fetch('/api/telemetry', { cache: 'no-store', signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setCenterboardData((await res.json()) as TelemetryPayload);
      setTelemetryError(null);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setTelemetryError(err instanceof Error ? err.message : 'Telemetry endpoint unreachable');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        inFlightRef.current = false;
        setSyncing(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadTelemetry();
    return () => {
      abortRef.current?.abort();
    };
  }, [loadTelemetry]);

  useEffect(() => {
    if (!autoPoll) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      void loadTelemetry();
    }, 3000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void loadTelemetry();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [autoPoll, loadTelemetry]);

  const executeInteractiveProbe = useCallback(async (probe: (typeof INTERACTIVE_PROBES)[number]) => {
    setProbeState({ id: probe.id, running: true });
    const t0 = performance.now();
    try {
      const init: RequestInit =
        probe.method === 'POST'
          ? {
              method: 'POST',
              cache: 'no-store',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ scope: 'telemetry:read' }),
            }
          : { method: probe.method, cache: 'no-store' };
      const res = await fetch(probe.endpoint, init);
      const latencyMs = Math.round(performance.now() - t0);
      const text = await res.text();
      setProbeState({
        id: probe.id,
        running: false,
        status: res.status,
        latencyMs,
        preview: text.slice(0, 320),
      });
    } catch {
      setProbeState({
        id: probe.id,
        running: false,
        status: 0,
        latencyMs: Math.round(performance.now() - t0),
        preview: t.crossOriginErr,
      });
    }
  }, [t.crossOriginErr]);

  const filteredProtocols = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROTOCOLS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      const loc = p.locales[lang];
      return (
        p.code.toLowerCase().includes(q) ||
        p.layer.toLowerCase().includes(q) ||
        p.href.toLowerCase().includes(q) ||
        loc.name.toLowerCase().includes(q) ||
        loc.desc.toLowerCase().includes(q) ||
        p.locales.en.name.toLowerCase().includes(q)
      );
    });
  }, [category, lang, searchQuery]);

  const probedSkills = centerboardData?.skills;
  const avgLatencyMs =
    probedSkills && probedSkills.length > 0
      ? Math.round(probedSkills.reduce((sum, s) => sum + (s.latency ?? 0), 0) / probedSkills.length)
      : null;
  const totalProbeErrors =
    probedSkills && probedSkills.length > 0
      ? probedSkills.reduce((sum, s) => sum + (s.errors ?? 0), 0)
      : null;
  const errorRatePct =
    totalProbeErrors !== null && probedSkills && probedSkills.length > 0
      ? ((totalProbeErrors / probedSkills.length) * 100).toFixed(1)
      : null;
  const gatewayDegraded = centerboardData?.globalWorkspace?.degraded;
  const consciousnessState =
    centerboardData?.globalWorkspace?.consciousness ?? (telemetryError ? t.unavailable : t.checking);
  const totalProbes = centerboardData?.globalWorkspace?.totalProbes ?? null;
  const activeMeshNodes = centerboardData?.globalWorkspace?.activeAgents ?? null;
  const upCount = probedSkills ? probedSkills.filter((s) => s.up ?? s.errors === 0).length : 0;
  const uptimePct =
    probedSkills && probedSkills.length > 0
      ? ((upCount / probedSkills.length) * 100).toFixed(1)
      : null;
  const attentionScore =
    centerboardData?.globalWorkspace?.attention != null
      ? Math.max(0, Math.min(100, Math.round(centerboardData.globalWorkspace.attention)))
      : null;

  const skillUp = (skillId?: string): boolean | null => {
    if (!skillId || !probedSkills) return null;
    const match = probedSkills.find((s) => s.id === skillId);
    if (!match) return null;
    return match.up ?? match.errors === 0;
  };

  const selectedSkillData = probedSkills?.find((s) => s.id === selectedSkill);
  const selectedSkillMeta = MONITORED_SKILLS.find((s) => s.id === selectedSkill);
  const pulseTime = centerboardData?.timestamp
    ? new Date(centerboardData.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : t.now;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`relative min-h-screen overflow-x-hidden bg-[#030712] text-slate-100 selection:bg-cyan-500/30 ${
        isAr ? 'font-[family-name:var(--font-arabic)]' : ''
      }`}
    >
      {/* Ambient Sovereign Aurora Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 left-1/4 h-[30rem] w-[30rem] rounded-full bg-cyan-500/12 blur-3xl" />
        <div className="absolute top-1/3 right-1/5 h-[28rem] w-[28rem] rounded-full bg-indigo-500/12 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-emerald-500/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(rgba(34,211,238,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      {/* Top Glass Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#030712]/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 text-white shadow-[0_8px_24px_rgba(34,211,238,0.28)] transition-transform group-hover:scale-105">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <circle cx="12" cy="12" r="8.5" />
                  <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(-24 12 12)" />
                  <circle cx="12" cy="12" r="2.2" fill="currentColor" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2 font-bold tracking-wider text-white text-sm sm:text-base">
                  <span className="truncate">PAI GSPACE</span>
                  <span className="shrink-0 rounded-md border border-cyan-400/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px] text-cyan-300">
                    GWT v3.0
                  </span>
                </div>
                <div className="hidden sm:block truncate font-mono text-[11px] text-slate-400">
                  {t.headerSub}
                </div>
              </div>
            </Link>

            {!isEmbedded && (
              <a
                href="https://axiomid.app"
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 sm:px-3 py-1 font-mono text-[11px] sm:text-xs text-slate-300 transition-colors hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200"
              >
                <span className="sm:hidden">{t.backCompact}</span>
                <span className="hidden sm:inline">{t.backToAura}</span>
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadTelemetry(true)}
              disabled={syncing}
              data-testid="gspace-sync-btn"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/25 disabled:opacity-50"
            >
              <span className={`inline-block h-2 w-2 rounded-full bg-cyan-300 ${syncing ? 'animate-ping' : ''}`} />
              {syncing ? t.syncing : t.syncNow}
            </button>

            <button
              type="button"
              onClick={() => setAutoPoll((p) => !p)}
              aria-pressed={autoPoll}
              data-testid="gspace-autopoll-btn"
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 py-1.5 font-mono text-xs transition-colors ${
                autoPoll
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                  : 'border-white/15 bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${autoPoll ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              {autoPoll ? t.autoPollOn : t.autoPollPaused}
            </button>

            <div
              className="flex items-center gap-0.5 sm:gap-1 rounded-xl border border-white/10 bg-white/5 p-0.5 sm:p-1"
              role="group"
              aria-label={t.langAria}
            >
              {(['en', 'ar', 'zh', 'hi'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`min-h-[30px] rounded-lg px-2 sm:px-2.5 py-1 font-mono text-[11px] sm:text-xs transition-colors ${
                    lang === l ? 'bg-cyan-500/25 font-semibold text-cyan-200' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className={`relative z-10 mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 ${isEmbedded ? 'py-4 sm:py-6' : 'py-6 sm:py-8'}`}>
        {telemetryError && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/12 px-4 py-3 text-sm text-rose-200 backdrop-blur-xl"
          >
            <span className="font-mono text-xs">
              {t.telemetryUnavailablePrefix} ({telemetryError}) {t.telemetryUnavailableSuffix}
            </span>
            <button
              type="button"
              onClick={() => void loadTelemetry(true)}
              className="rounded-lg border border-rose-300/40 bg-rose-500/20 px-3 py-1 font-mono text-xs text-white hover:bg-rose-500/30"
            >
              {t.syncNow}
            </button>
          </div>
        )}
        {/* Hero & Top Telemetry Strip */}
        <section className="mb-10" aria-labelledby="hero-heading">
          <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 font-mono text-xs text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{t.heroBadge}</span>
              </div>
              <h1 id="hero-heading" className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {t.title}
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">{t.subtitle}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-3 sm:p-4 backdrop-blur-xl min-w-0">
                <div className="truncate font-mono text-[11px] sm:text-xs text-slate-400">{t.latency}</div>
                <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                  <span className="text-xl sm:text-2xl font-bold text-cyan-300">{avgLatencyMs ?? '—'}</span>
                  <span className="font-mono text-xs text-slate-400">{avgLatencyMs !== null ? 'ms' : ''}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-3 sm:p-4 backdrop-blur-xl min-w-0">
                <div className="truncate font-mono text-[11px] sm:text-xs text-slate-400">{t.throughput}</div>
                <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                  <span className="text-xl sm:text-2xl font-bold text-white">
                    {probedSkills ? `${upCount}/${probedSkills.length}` : '—'}
                  </span>
                  {probedSkills && <span className="font-mono text-[11px] text-emerald-400">{t.probesUnit}</span>}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-3 sm:p-4 backdrop-blur-xl min-w-0">
                <div className="truncate font-mono text-[11px] sm:text-xs text-slate-400">{t.errors}</div>
                <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                  <span className="text-xl sm:text-2xl font-bold text-white">{errorRatePct ?? '—'}</span>
                  {errorRatePct !== null && <span className="font-mono text-xs text-slate-400">%</span>}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-3 sm:p-4 backdrop-blur-xl min-w-0">
                <div className="truncate font-mono text-[11px] sm:text-xs text-slate-400">{t.uptime}</div>
                <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                  <span className="text-xl sm:text-2xl font-bold text-emerald-300">{uptimePct ?? '—'}</span>
                  {uptimePct !== null && <span className="font-mono text-xs text-slate-400">%</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Centerboard + Mounted Skills Inspector */}
          <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/70 p-4 sm:p-6 backdrop-blur-xl lg:col-span-2 min-w-0">
              <div>
                <div className="mb-4 sm:mb-5 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-semibold text-white">{t.centerboard}</h2>
                  <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] sm:text-xs text-slate-400 tabular-nums">
                    {t.lastUpdated}: {pulseTime}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-cyan-400/25 bg-cyan-500/10 p-3.5 sm:p-4">
                    <div className="font-mono text-xs text-cyan-300">{t.attentionFocus}</div>
                    <div className="mt-1 text-2xl sm:text-3xl font-bold text-white tabular-nums">
                      {attentionScore !== null ? `${attentionScore}%` : '—'}
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                        style={{ width: `${attentionScore ?? 0}%` }}
                      />
                    </div>
                    <div className="mt-1.5 font-mono text-[11px] text-slate-400">{t.liveEdgeHealth}</div>
                  </div>

                  <div className="rounded-2xl border border-purple-400/25 bg-purple-500/10 p-3.5 sm:p-4">
                    <div className="font-mono text-xs text-purple-300">{t.consciousnessState}</div>
                    <div className="mt-1 text-2xl sm:text-3xl font-bold text-white truncate">
                      {consciousnessState}
                    </div>
                    <div
                      className={`mt-3 flex items-center gap-1.5 font-mono text-[11px] ${
                        consciousnessState === 'ACTIVE'
                          ? 'text-emerald-300'
                          : consciousnessState === 'DEGRADED' || telemetryError
                            ? 'text-rose-300'
                            : 'text-amber-300'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          consciousnessState === 'ACTIVE'
                            ? 'bg-emerald-400'
                            : consciousnessState === 'DEGRADED' || telemetryError
                              ? 'bg-rose-400'
                              : 'bg-amber-400 animate-pulse'
                        }`}
                      />
                      {consciousnessState === 'ACTIVE'
                        ? t.allSynchronized
                        : telemetryError
                          ? t.telemetryUnreachable
                          : consciousnessState === 'DEGRADED'
                            ? t.partialDegradation
                            : t.awaitingFirstProbe}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-3.5 sm:p-4">
                    <div className="font-mono text-xs text-amber-300">{t.activeMeshNodes}</div>
                    <div className="mt-1 text-2xl sm:text-3xl font-bold text-white tabular-nums">
                      {activeMeshNodes !== null && totalProbes !== null
                        ? `${activeMeshNodes} / ${totalProbes}`
                        : '—'}
                    </div>
                    <div className="mt-3 font-mono text-[11px] text-slate-400">{t.portalsListedHint}</div>
                  </div>
                </div>
              </div>

              {/* Selected Skill Deep Telemetry */}
              <div className="mt-5 sm:mt-6 rounded-2xl border border-cyan-400/20 bg-slate-950/70 p-3.5 sm:p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: selectedSkillMeta?.color ?? '#00f0ff' }}
                    />
                    <span className="font-mono text-xs font-semibold text-cyan-300 truncate">
                      {selectedSkillMeta?.name ?? selectedSkill}
                    </span>
                    <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {selectedSkillMeta?.layer}
                    </span>
                  </div>
                  <span className="truncate font-mono text-[11px] text-slate-400">
                    {t.targetLabel}: {selectedSkillMeta?.target}
                  </span>
                </div>
                {selectedSkillData ? (
                  <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
                    <div className="rounded-xl border border-white/10 bg-white/5 p-2 sm:p-2.5 min-w-0">
                      <div className="text-sm sm:text-lg font-bold text-cyan-300 tabular-nums truncate">
                        {selectedSkillData.latency}ms
                      </div>
                      <div className="font-mono text-[10px] sm:text-[11px] text-slate-400">{t.edgeRtt}</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-2 sm:p-2.5 min-w-0">
                      <div
                        className={`text-sm sm:text-lg font-bold truncate ${
                          selectedSkillData.up !== false && selectedSkillData.errors === 0
                            ? 'text-emerald-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {selectedSkillData.up !== false && selectedSkillData.errors === 0 ? t.statusAlive : t.degraded}
                      </div>
                      <div className="font-mono text-[10px] sm:text-[11px] text-slate-400">{t.probeStatusLabel}</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-2 sm:p-2.5 min-w-0">
                      <div className="text-sm sm:text-lg font-bold text-white tabular-nums">
                        {selectedSkillData.errors}
                      </div>
                      <div className="font-mono text-[10px] sm:text-[11px] text-slate-400">{t.errorsCol}</div>
                    </div>
                  </div>
                ) : (
                  <div className="font-mono text-xs text-slate-400">{t.selectSkill}</div>
                )}
              </div>
            </div>

            {/* Mounted Skills Inspector List */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 sm:p-6 backdrop-blur-xl min-w-0">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-white">
                  {t.skills} ({MONITORED_SKILLS.length})
                </h2>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] sm:text-xs text-emerald-300">
                  {t.mountedBadge}
                </span>
              </div>
              <div className="space-y-2.5">
                {MONITORED_SKILLS.map((skill) => {
                  const isSelected = selectedSkill === skill.id;
                  const data = probedSkills?.find((s) => s.id === skill.id);
                  const up: boolean | null = data ? (data.up ?? data.errors === 0) : null;
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => setSelectedSkill(skill.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-start transition-all ${
                        isSelected
                          ? 'border-cyan-400/50 bg-cyan-500/15 shadow-[0_0_20px_rgba(0,240,255,0.14)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: skill.color, boxShadow: `0 0 8px ${skill.color}` }}
                        />
                        <div className="min-w-0">
                          <div className="truncate font-mono text-xs text-cyan-300">{skill.id}</div>
                          <div className="truncate text-sm font-medium text-white">{skill.name}</div>
                        </div>
                      </div>
                      <div className="shrink-0 text-end tabular-nums">
                        <div className="font-mono text-xs font-semibold text-white">
                          {data ? `${data.latency}ms` : '—'}
                        </div>
                        <div
                          className={`font-mono text-[10px] ${
                            up === true
                              ? 'text-emerald-400'
                              : up === false || telemetryError
                                ? 'text-rose-400'
                                : 'text-amber-300'
                          }`}
                        >
                          {up === true
                            ? `● ${t.statusAlive}`
                            : up === false
                              ? `● ${t.statusDown}`
                              : telemetryError
                                ? `● ${t.statusOffline}`
                                : `○ ${t.statusProbing}`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 16-Protocol Searchable & Categorized Constellation */}
        <section className="mb-10 sm:mb-12" aria-labelledby="protocols-heading">
          <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 id="protocols-heading" className="text-xl sm:text-2xl font-bold text-white">
                {t.protocols}
              </h2>
              <span className="font-mono text-xs sm:text-sm text-cyan-300 tabular-nums">
                ({filteredProtocols.length}/{PROTOCOLS.length} {t.protocolsCount})
              </span>
            </div>

            <div className="flex max-w-full flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(['all', 'workspace', 'ai-loop', 'identity', 'protocol'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  data-testid={`gspace-cat-${cat}`}
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 font-mono text-xs transition-colors ${
                    category === cat
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {CATEGORY_LABELS[lang][cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              data-testid="gspace-protocol-search"
              className="w-full rounded-2xl border border-white/15 bg-slate-900/80 px-4 py-3 font-mono text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {filteredProtocols.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-8 text-center font-mono text-sm text-slate-400">
              {t.noMatches}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProtocols.map((protocol) => {
                const colors = STATUS_COLORS[protocol.color];
                const loc = protocol.locales[lang];
                const up = skillUp(protocol.probeId);
                return (
                  <Link
                    key={protocol.code}
                    href={protocol.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/50"
                    style={{
                      background: colors.bg,
                      borderColor: colors.border,
                      boxShadow: '0 8px 28px rgba(0,0,0,0.32)',
                    }}
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold"
                            style={{
                              background: colors.bg,
                              border: `1px solid ${colors.border}`,
                              color: colors.text,
                              boxShadow: `0 0 16px ${colors.glow}`,
                            }}
                          >
                            {protocol.code}
                          </div>
                          <div>
                            <div className="font-semibold text-white group-hover:text-cyan-200 transition-colors">
                              {loc.name}
                            </div>
                            <div className="font-mono text-xs text-slate-400">{protocol.layer}</div>
                          </div>
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] sm:text-[11px] font-semibold ${
                            !protocol.probeId
                              ? 'bg-cyan-500/15 text-cyan-200'
                              : up === true
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : up === false
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-slate-500/20 text-slate-300'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              !protocol.probeId
                                ? 'bg-cyan-300'
                                : up === true
                                  ? 'bg-emerald-400'
                                  : up === false
                                    ? 'bg-rose-400'
                                    : 'bg-slate-400'
                            }`}
                          />
                          {!protocol.probeId
                            ? t.portal
                            : up === true
                              ? t.live
                              : up === false
                                ? t.degraded
                                : telemetryError
                                  ? t.unavailable
                                  : t.checking}
                        </span>
                      </div>

                      <p className="mb-4 text-sm leading-relaxed text-slate-300">{loc.desc}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-xs">
                      <span className="truncate text-slate-400">{new URL(protocol.href).hostname}</span>
                      <span className="text-cyan-300 opacity-80 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 group-hover:opacity-100">
                        {t.openPortal}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Interactive Edge Probe Runner & Live Subdomain Matrix */}
        <section className="mb-10 grid grid-cols-1 gap-5 lg:grid-cols-3" aria-labelledby="probe-console-heading">
          <div
            className="rounded-2xl border border-white/10 bg-slate-900/75 p-6 backdrop-blur-xl lg:col-span-2"
            data-testid="gspace-probe-console"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 id="probe-console-heading" className="text-lg font-semibold text-white">
                {t.probeRunnerTitle}
              </h2>
              <span className="font-mono text-xs text-cyan-300">{t.liveEdgeVerification}</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {INTERACTIVE_PROBES.map((probe) => {
                const isCurrent = probeState?.id === probe.id;
                const probeLabel = t.probeLabels[probe.id];
                return (
                  <div
                    key={probe.id}
                    className="flex flex-col items-stretch justify-between gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 min-[420px]:flex-row min-[420px]:items-center"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-white">{probeLabel}</div>
                      <div className="truncate font-mono text-[11px] text-slate-400">
                        {probe.method} {probe.endpoint}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void executeInteractiveProbe(probe)}
                        disabled={isCurrent && probeState?.running}
                        className="rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1 font-mono text-xs text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-50"
                      >
                        {isCurrent && probeState?.running ? t.probing : t.runProbe}
                      </button>
                      <a
                        href={probe.externalHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 font-mono text-xs text-slate-300 hover:bg-white/10"
                        aria-label={`Open ${probeLabel} in new tab`}
                      >
                        ↗
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {probeState && !probeState.running && (
              <div className="mt-4 rounded-xl border border-cyan-400/25 bg-slate-950/90 p-3.5 font-mono text-xs">
                <div className="mb-2 flex items-center justify-between text-cyan-300">
                  <span>{t.probePrefix}: {probeState.id}</span>
                  <span>
                    HTTP {probeState.status} · {probeState.latencyMs}ms
                  </span>
                </div>
                <pre className="max-h-36 overflow-x-auto whitespace-pre-wrap break-all text-[11px] text-slate-300">
                  {probeState.preview}
                </pre>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-6 backdrop-blur-xl">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {t.coreMeshLayers}
            </h3>
            <div className="space-y-3 text-sm">
              {[
                { name: t.layerNames[0], ok: centerboardData ? !gatewayDegraded : null },
                { name: t.layerNames[1], ok: skillUp('aip_tok_issue') },
                { name: t.layerNames[2], ok: skillUp('ppp_usb_pack') },
                { name: t.layerNames[3], ok: skillUp('pi_kyc_verify') },
                { name: t.layerNames[4], ok: skillUp('memory_recall') },
                { name: t.layerNames[5], ok: skillUp('pi_wallet_pay') },
              ].map((layer) => (
                <div key={layer.name} className="flex items-center justify-between gap-2 border-b border-white/5 pb-2">
                  <span className="min-w-0 truncate text-slate-300">{layer.name}</span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] sm:text-[11px] ${
                      layer.ok === true
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : layer.ok === false
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-slate-500/20 text-slate-300'
                    }`}
                  >
                    {layer.ok === true
                      ? t.operational
                      : layer.ok === false
                        ? t.degraded
                        : telemetryError
                          ? t.unavailable
                          : t.checking}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#030712]/90 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-white">PAI Gspace v3.0.0</span>
            <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-xs text-cyan-300">SOUL Protocol</span>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs text-emerald-300">
              EN · AR · ZH · HI
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
            <a href="https://axiomid.app" className="hover:text-cyan-300 transition-colors">
              axiomid.app
            </a>
            <a href="https://index.axiomid.app" className="hover:text-cyan-300 transition-colors">
              index.axiomid.app
            </a>
            <a href="https://github.com/pai-list/PAI-Gspace" className="hover:text-cyan-300 transition-colors">
              github.com/pai-list/PAI-Gspace
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

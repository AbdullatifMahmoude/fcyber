import { useMemo, useState } from 'react';
import { Cloud, KeyRound, Lock, Radio, ShieldCheck, Terminal, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { CyberLabId } from '../data/cyberLectures';
import {
  DH_GROUPS,
  SHARED_RESPONSIBILITY_MATRIX,
  SYSLOG_FACILITIES,
  SYSLOG_SEVERITIES,
  buildChmodString,
  calculateRisk,
  checkPasswordPolicy,
  decodeSyslogPri,
  encodeSyslogPri,
  evaluateNtfsPropagation,
  evaluateSqliInput,
  evaluateZpfPacket,
  generateSaltHex,
  modPowSteps,
  sha256Hex,
  simpleHmacHex,
  solveDiffieHellman,
  type CloudModel,
  type FirewallZone,
  type ModPowStepsResult,
  type ZpfAction,
} from '../math/cyberSim';

const LAB_TABS: { id: CyberLabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dh', label: 'Diffie-Hellman', icon: <KeyRound className="w-3.5 h-3.5" /> },
  { id: 'syslog', label: 'Syslog PRI', icon: <Radio className="w-3.5 h-3.5" /> },
  { id: 'chmod', label: 'chmod و NTFS', icon: <Terminal className="w-3.5 h-3.5" /> },
  { id: 'hash', label: 'Hash / Salt / Policy', icon: <Lock className="w-3.5 h-3.5" /> },
  { id: 'firewall', label: 'ZPF و SQLi', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  { id: 'risk', label: 'Risk و Cloud', icon: <Cloud className="w-3.5 h-3.5" /> },
];

interface CyberLabStudioProps {
  activeLab: CyberLabId;
  onSelectLab: (id: CyberLabId) => void;
}

export function CyberLabStudio({ activeLab, onSelectLab }: CyberLabStudioProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[var(--surface)]">
      {/* Lab selector strip */}
      <div className="px-3.5 sm:px-5 pt-3 pb-2 shrink-0 overflow-x-auto no-scrollbar">
        <div className="max-w-5xl mx-auto flex gap-1.5 w-max sm:w-full sm:flex-wrap">
          {LAB_TABS.map((t) => {
            const active = t.id === activeLab;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectLab(t.id)}
                style={
                  active
                    ? { backgroundColor: 'var(--admin-ink)', color: 'var(--admin-ink-fg)' }
                    : undefined
                }
                className={`h-9 px-3.5 rounded-full flex items-center gap-1.5 text-[12px] font-semibold cursor-pointer whitespace-nowrap transition-all ${
                  active
                    ? 'shadow-xs'
                    : 'border border-[var(--border)] bg-[var(--admin-circle-bg)] text-[var(--text-muted)] hover:bg-[var(--admin-circle-hover)]'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lab Body */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scroll px-3.5 sm:px-5 pb-6">
        <div className="max-w-5xl mx-auto pt-2 space-y-4">
          {activeLab === 'dh' && <DhLab />}
          {activeLab === 'syslog' && <SyslogLab />}
          {activeLab === 'chmod' && <ChmodNtfsLab />}
          {activeLab === 'hash' && <HashSaltLab />}
          {activeLab === 'firewall' && <FirewallSqliLab />}
          {activeLab === 'risk' && <RiskCloudLab />}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Diffie-Hellman Key Exchange Solver                                      */
/* -------------------------------------------------------------------------- */
function DhLab() {
  const [p, setP] = useState(23);
  const [g, setG] = useState(5);
  const [a, setA] = useState(6);
  const [b, setB] = useState(15);

  const res = useMemo(() => solveDiffieHellman(p, g, a, b), [p, g, a, b]);
  const traceA = useMemo(() => modPowSteps(res.g, res.a, res.p), [res.g, res.a, res.p]);
  const traceB = useMemo(() => modPowSteps(res.g, res.b, res.p), [res.g, res.b, res.p]);
  const traceSA = useMemo(() => modPowSteps(res.B, res.a, res.p), [res.B, res.a, res.p]);
  const traceSB = useMemo(() => modPowSteps(res.A, res.b, res.p), [res.A, res.b, res.p]);

  const fmtTrace = (t: ModPowStepsResult) => {
    const terms = t.powers
      .map((pw) => `${t.base}^${pw.pow}≡${pw.val}${pw.bit === '1' ? '✓' : ''}`)
      .join(' ، ');
    return `الأس ${t.exp} بالثنائي = (${t.binary})₂ | القوى (mod ${t.mod}): ${terms} | نضرب القوى ذات البت 1: ${t.productExpr} = ${t.result}`;
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="bento-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold">حلّال Diffie-Hellman</h2>
            <p className="text-[12px] text-[var(--text-muted)]">مُحمّل افتراضيًا بمثال المحاضرة الرابعة</p>
          </div>
          <button
            type="button"
            onClick={() => { setP(23); setG(5); setA(6); setB(15); }}
            className="h-8 px-3 rounded-full text-[11px] font-semibold border border-[var(--border)] bg-[var(--surface)] cursor-pointer"
          >
            مثال المحاضرة
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumField label="العدد الأولي p" value={p} onChange={setP} />
          <NumField label="الأساس g" value={g} onChange={setG} />
          <NumField label="سر Alice (a)" value={a} onChange={setA} />
          <NumField label="سر Bob (b)" value={b} onChange={setB} />
        </div>

        <div className="space-y-2">
          {res.steps.map((st, i) => (
            <div key={i} className="bento-subcard rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px]">
              <span className="font-semibold">{st.label}</span>
              <div className="text-end font-mono-num">
                <span className="text-[var(--text-subtle)] me-2">{st.expr}</span>
                <b className="text-[var(--pastel-sky-accent)]">{st.result}</b>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bento-card rounded-3xl p-5 space-y-3">
        <h3 className="text-[15px] font-bold">مجموعات Cisco IOS DH Groups</h3>
        <div className="space-y-2">
          {DH_GROUPS.map((grp) => (
            <div key={grp.group} className="bento-subcard rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px]">
              <span className="font-mono-num font-bold">Group {grp.group} ({grp.bits} bit)</span>
              <span className="text-[var(--text-muted)] text-[11.5px]">{grp.note}</span>
            </div>
          ))}
        </div>
      </div>

      <CyberStepsCard
        title="خطوات الحل اليدوي بالتربيع والضرب المتكرر (Square-and-Multiply — Lec 4)"
        steps={[
          {
            label: `1) اختيار القيم العامة (Public): p = ${res.p}${res.pIsPrime ? ' (أولي ✓)' : ' (تحذير: ليس أوليًا ✗)'} ، g = ${res.g}`,
            detail: `الطرفان يتفقان علنًا على p و g، بينما يحتفظ كل طرف بأسه السري: a = ${res.a} (عند Alice) و b = ${res.b} (عند Bob).`,
          },
          {
            label: `2) حساب مفتاح Alice العام: A = g^a mod p = ${res.g}^${res.a} mod ${res.p} = ${res.A}`,
            detail: fmtTrace(traceA),
          },
          {
            label: `3) حساب مفتاح Bob العام: B = g^b mod p = ${res.g}^${res.b} mod ${res.p} = ${res.B}`,
            detail: fmtTrace(traceB),
          },
          {
            label: `4) السر المشترك عند Alice: S = B^a mod p = ${res.B}^${res.a} mod ${res.p} = ${res.sharedAlice}`,
            detail: fmtTrace(traceSA),
          },
          {
            label: `5) السر المشترك عند Bob: S = A^b mod p = ${res.A}^${res.b} mod ${res.p} = ${res.sharedBob}`,
            detail: fmtTrace(traceSB),
          },
          {
            label: '6) لماذا يعجز المتنصت (Eve)؟ — Discrete Logarithm Problem',
            detail: `Eve ترى القيم العلنية الأربعة فقط (p=${res.p}, g=${res.g}, A=${res.A}, B=${res.B}). استرجاع a أو b يتطلب حل اللوغاريتم المتقطع، وهو صعب حسابيًا عند استخدام Group 14 (2048-bit) فأعلى. تنبيه: DH وحده عرضة لهجوم MITM ما لم يُوثّق بشهادات/توقيع رقمي.`,
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Syslog PRI Encoder / Decoder                                            */
/* -------------------------------------------------------------------------- */
function SyslogLab() {
  const [facility, setFacility] = useState(4);
  const [severity, setSeverity] = useState(2);
  const [decodeInput, setDecodeInput] = useState(134);

  const pri = encodeSyslogPri(facility, severity);
  const decoded = decodeSyslogPri(decodeInput);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="bento-card rounded-3xl p-5 space-y-4">
        <div>
          <h2 className="text-[16px] font-bold">حاسبة Syslog PRI (UDP 514)</h2>
          <p className="text-[12px] text-[var(--text-muted)] font-mono-num">PRI = (Facility × 8) + Severity</p>
        </div>

        <label className="block space-y-1">
          <span className="text-[11.5px] font-semibold text-[var(--text-muted)]">Facility</span>
          <select
            value={facility}
            onChange={(e) => setFacility(Number(e.target.value))}
            className="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px]"
          >
            {SYSLOG_FACILITIES.map((f) => (
              <option key={f.code} value={f.code}>
                {f.code} — {f.name} ({f.ar})
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-[11.5px] font-semibold text-[var(--text-muted)]">Severity (0..7)</span>
          <select
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
            className="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px]"
          >
            {SYSLOG_SEVERITIES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} — {s.name} ({s.ar})
              </option>
            ))}
          </select>
        </label>

        <div className="bento-subcard rounded-2xl p-4 space-y-1 font-mono-num">
          <div className="text-[12px] text-[var(--text-subtle)]">({facility} × 8) + {severity} =</div>
          <div className="text-[28px] font-bold text-[var(--pastel-sky-accent)]">&lt;{pri}&gt;</div>
          <div className="text-[11px] text-[var(--text-muted)] break-all">
            &lt;{pri}&gt;Dec 31 14:00:00 fw01 {SYSLOG_FACILITIES.find((f) => f.code === facility)?.name ?? 'sys'}: Event logged
          </div>
        </div>
      </div>

      <div className="bento-card rounded-3xl p-5 space-y-4">
        <h3 className="text-[15px] font-bold">فك شفرة PRI عكسيًا</h3>
        <NumField label="أدخل قيمة PRI (0..191)" value={decodeInput} onChange={setDecodeInput} />
        <div className="bento-subcard rounded-2xl p-4 font-mono-num text-[13px] space-y-1.5">
          {decoded.valid ? (
            <>
              <div>Facility = floor({decodeInput} / 8) = <b>{decoded.facility}</b></div>
              <div>Severity = {decodeInput} mod 8 = <b>{decoded.severity}</b> ({SYSLOG_SEVERITIES[decoded.severity]?.name})</div>
              <div className="text-[12px] text-[var(--text-muted)] font-sans">{SYSLOG_SEVERITIES[decoded.severity]?.ar}</div>
            </>
          ) : (
            <div className="text-rose-500">القيمة خارج النطاق الصحيح (0–191)</div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {SYSLOG_SEVERITIES.map((s) => (
            <div key={s.code} className="bento-subcard rounded-xl px-2.5 py-1.5 flex items-center gap-2 text-[11px]">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              <span className="font-mono-num font-bold">{s.code}</span>
              <span className="truncate">{s.name}</span>
            </div>
          ))}
        </div>
      </div>

      <CyberStepsCard
        title="خطوات ترميز وفك ترميز Syslog PRI وصيغة الحزمة (RFC 3164 — UDP 514)"
        steps={[
          {
            label: `1) الترميز الأمامي (Encode): PRI = (Facility × 8) + Severity`,
            detail: `Facility = ${facility} (${SYSLOG_FACILITIES.find((f) => f.code === facility)?.name ?? 'sys'}) × 8 = ${facility * 8} ، ثم نجمع Severity = ${severity} (${SYSLOG_SEVERITIES[severity]?.name ?? ''}) ⇒ ${facility * 8} + ${severity} = ${pri} ويكتب <${pri}>.`,
          },
          {
            label: '2) بنية رسالة Syslog القياسية',
            detail: `تنقسم الرسالة إلى 3 أجزاء: PRI (<${pri}>) + HEADER (الطابع الزمني واسم الجهاز) + MSG (الوسم ونص الحدث). تُرسل عبر UDP المنفذ 514 ويجب ألا يتجاوز حجمها 1024 بايت (< 1KB).`,
          },
          {
            label: `3) الفك العكسي (Decode) للقيمة ${decodeInput}`,
            detail: decoded.valid
              ? `بقسمة ${decodeInput} ÷ 8 نحصل على خارج القسمة Q = floor(${decodeInput}/8) = ${decoded.facility} (Facility) والباقي R = ${decodeInput} mod 8 = ${decoded.severity} (Severity: ${SYSLOG_SEVERITIES[decoded.severity]?.name}). التحقق: (${decoded.facility} × 8) + ${decoded.severity} = ${decoded.facility * 8 + decoded.severity} ✓`
              : `القيمة ${decodeInput} خارج المجال المسموح (0 إلى 191 لأن Facility من 0..23 و Severity من 0..7).`,
          },
          {
            label: '4) قاعدة الامتحان في ترتيب الخطورة',
            detail: 'كلما صغر رقم Severity زادت خطورة الحدث: 0 = Emergency (الأخطر)، 1 = Alert، 2 = Critical، 3 = Error، 4 = Warning، 5 = Notice، 6 = Informational، 7 = Debug.',
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Linux chmod & Windows NTFS Propagation Lab                              */
/* -------------------------------------------------------------------------- */
function ChmodNtfsLab() {
  const [u, setU] = useState(7);
  const [g, setG] = useState(6);
  const [o, setO] = useState(4);
  const [op, setOp] = useState<'move' | 'copy'>('move');
  const [sameVol, setSameVol] = useState(true);
  const [explicitDeny, setExplicitDeny] = useState(false);

  const chmod = buildChmodString(u, g, o, false);
  const ntfs = evaluateNtfsPropagation(op, sameVol, explicitDeny);

  const toggleBit = (val: number, bit: number, setter: (n: number) => void) => setter(val ^ bit);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="bento-card rounded-3xl p-5 space-y-4">
        <h2 className="text-[16px] font-bold">حاسبة صلاحيات Linux (chmod)</h2>
        <div className="space-y-2.5">
          {[
            { name: 'Owner (u)', val: u, set: setU },
            { name: 'Group (g)', val: g, set: setG },
            { name: 'Others (o)', val: o, set: setO },
          ].map((row) => (
            <div key={row.name} className="bento-subcard rounded-2xl p-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-[12.5px] font-bold">{row.name}</div>
                <div className="text-[11px] font-mono-num text-[var(--text-subtle)]">{row.val.toString(2).padStart(3, '0')} = {row.val}</div>
              </div>
              <div className="flex gap-1.5">
                {[{ lbl: 'r (4)', b: 4 }, { lbl: 'w (2)', b: 2 }, { lbl: 'x (1)', b: 1 }].map((bit) => {
                  const on = (row.val & bit.b) !== 0;
                  return (
                    <button
                      key={bit.lbl}
                      type="button"
                      onClick={() => toggleBit(row.val, bit.b, row.set)}
                      className={`h-8 px-2.5 rounded-lg text-[11px] font-mono-num font-bold cursor-pointer border ${
                        on
                          ? 'bg-[var(--admin-ink)] text-[var(--admin-ink-fg)] border-transparent'
                          : 'bg-[var(--surface-card)] text-[var(--text-muted)] border-[var(--border)]'
                      }`}
                    >
                      {bit.lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="bento-subcard rounded-2xl p-4 font-mono-num space-y-1">
          <div className="text-[20px] font-bold text-[var(--pastel-sky-accent)]">chmod {chmod.octal} file</div>
          <div className="text-[13px]">{chmod.symbolic} • {chmod.binary}</div>
        </div>
      </div>

      <div className="bento-card rounded-3xl p-5 space-y-4">
        <h2 className="text-[16px] font-bold">مختبر وراثة صلاحيات NTFS و Deny</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOp('move')}
            className={`flex-1 h-9 rounded-xl text-[12.5px] font-semibold cursor-pointer border ${
              op === 'move' ? 'bg-[var(--admin-ink)] text-[var(--admin-ink-fg)]' : 'bg-[var(--surface)] border-[var(--border)]'
            }`}
          >
            Move (نقل)
          </button>
          <button
            type="button"
            onClick={() => setOp('copy')}
            className={`flex-1 h-9 rounded-xl text-[12.5px] font-semibold cursor-pointer border ${
              op === 'copy' ? 'bg-[var(--admin-ink)] text-[var(--admin-ink-fg)]' : 'bg-[var(--surface)] border-[var(--border)]'
            }`}
          >
            Copy (نسخ)
          </button>
        </div>

        <label className="bento-subcard rounded-2xl p-3 flex items-center justify-between cursor-pointer text-[12.5px]">
          <span>داخل نفس القرص (Same Volume)</span>
          <input type="checkbox" checked={sameVol} onChange={(e) => setSameVol(e.target.checked)} className="w-4 h-4 accent-blue-600" />
        </label>
        <label className="bento-subcard rounded-2xl p-3 flex items-center justify-between cursor-pointer text-[12.5px]">
          <span>تطبيق Explicit Deny على المستخدم/المجموعة</span>
          <input type="checkbox" checked={explicitDeny} onChange={(e) => setExplicitDeny(e.target.checked)} className="w-4 h-4 accent-rose-600" />
        </label>

        <div className={`rounded-2xl p-4 border text-[12.5px] leading-relaxed ${
          ntfs.result === 'denied'
            ? 'bg-[var(--pastel-rose)] border-[var(--pastel-rose-border)]'
            : ntfs.result === 'keep'
            ? 'bg-[var(--pastel-mint)] border-[var(--pastel-mint-border)]'
            : 'bg-[var(--pastel-sky)] border-[var(--pastel-sky-border)]'
        }`}>
          <b className="block mb-1">{ntfs.titleAr}</b>
          <span>{ntfs.explainAr}</span>
        </div>
      </div>

      <CyberStepsCard
        title="خطوات حساب chmod وقواعد وراثة صلاحيات NTFS"
        steps={[
          {
            label: `1) تحويل البتات إلى الرقم الثماني (Octal): chmod ${chmod.octal}`,
            detail: [
              { n: 'Owner (u)', v: u },
              { n: 'Group (g)', v: g },
              { n: 'Others (o)', v: o },
            ]
              .map(({ n, v }) => {
                const parts = [(v & 4) ? 'r(4)' : '-(0)', (v & 2) ? 'w(2)' : '-(0)', (v & 1) ? 'x(1)' : '-(0)'].join(' + ');
                return `${n}: ${parts} = ${v}`;
              })
              .join('  |  '),
          },
          {
            label: `2) تفكيك الحقول السبعة في أمر ls -l (${chmod.symbolic})`,
            detail: `الخانة 1 = نوع الملف (- عادي، d مجلد، l رابط) • 2–4 = Owner (${chmod.symbolic.slice(1, 4)}) • 5–7 = Group (${chmod.symbolic.slice(4, 7)}) • 8–10 = Others (${chmod.symbolic.slice(7, 10)}) • يليها عدد الروابط الصلبة، المالك، المجموعة، الحجم، التاريخ، والاسم.`,
          },
          {
            label: '3) قواعد وراثة صلاحيات NTFS الأربع في الامتحان',
            detail: '1) Move داخل نفس القرص (Same Volume) = يحتفظ الملف بصلاحياته الأصلية. 2) Move بين قرصين مختلفين = يرث صلاحيات المجلد الهدف (لأنه Copy ثم Delete). 3) Copy في أي مكان = يرث دائمًا صلاحيات المجلد الهدف. 4) Create ملف/مجلد جديد = يرث من المجلد الأب.',
          },
          {
            label: '4) قاعدة الأولوية المطلقة (Precedence)',
            detail: 'Explicit Deny (المنع الصريح) > Explicit Allow > Inherited Deny > Inherited Allow. لذلك أي Explicit Deny يتغلب على جميع أذونات Allow حتى لو كان المستخدم عضوًا في مجموعة لها Full Control.',
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. SHA-256 + Salt + HMAC + Password Policy Lab                             */
/* -------------------------------------------------------------------------- */
function HashSaltLab() {
  const [pwd, setPwd] = useState('Cyber@2026');
  const [saltA, setSaltA] = useState('9f2a4c81e0b3');
  const [saltB, setSaltB] = useState('3d71a902c5f8');
  const [hmacKey, setHmacKey] = useState('shared-secret-key');

  const rawHash = useMemo(() => sha256Hex(pwd), [pwd]);
  const hashA = useMemo(() => sha256Hex(saltA + pwd), [saltA, pwd]);
  const hashB = useMemo(() => sha256Hex(saltB + pwd), [saltB, pwd]);
  const hmac = useMemo(() => simpleHmacHex(hmacKey, pwd), [hmacKey, pwd]);
  const policy = useMemo(() => checkPasswordPolicy(pwd), [pwd]);

  return (
    <div className="bento-card rounded-3xl p-5 space-y-4">
      <div>
        <h2 className="text-[16px] font-bold">مختبر التجزئة SHA-256 وSalting وHMAC وسياسة كلمات المرور</h2>
        <p className="text-[12px] text-[var(--text-muted)]">شاهد كيف ينتج نفس النص هاشًا متطابقًا بدون Salt، وهاشين مختلفين تمامًا مع CSPRNG Salt.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-[11.5px] font-semibold text-[var(--text-muted)]">كلمة المرور / الرسالة</span>
          <input
            type="text"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono-num text-[13px]"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11.5px] font-semibold text-[var(--text-muted)]">مفتاح HMAC السري المشترك</span>
          <input
            type="text"
            value={hmacKey}
            onChange={(e) => setHmacKey(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono-num text-[13px]"
          />
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div className="rounded-2xl p-3.5 border bg-[var(--pastel-rose)] border-[var(--pastel-rose-border)] space-y-1">
          <div className="text-[11.5px] font-bold">بدون Salt (معرّض لـ Rainbow Table)</div>
          <div className="font-mono-num text-[11px] break-all">User A & B: {rawHash}</div>
        </div>
        <div className="rounded-2xl p-3.5 border bg-[var(--pastel-sky)] border-[var(--pastel-sky-border)] space-y-1">
          <div className="text-[11.5px] font-bold">HMAC-SHA256 (سلامة + مصادقة المصدر)</div>
          <div className="font-mono-num text-[11px] break-all">{hmac}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div className="bento-subcard rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[11.5px]">
            <b>User A + Salt ({saltA})</b>
            <button type="button" onClick={() => setSaltA(generateSaltHex(12))} className="underline text-[var(--pastel-sky-accent)] cursor-pointer">تجديد</button>
          </div>
          <div className="font-mono-num text-[11px] break-all text-[var(--pastel-mint-accent)]">{hashA}</div>
        </div>
        <div className="bento-subcard rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center justify-between text-[11.5px]">
            <b>User B + Salt ({saltB})</b>
            <button type="button" onClick={() => setSaltB(generateSaltHex(12))} className="underline text-[var(--pastel-sky-accent)] cursor-pointer">تجديد</button>
          </div>
          <div className="font-mono-num text-[11px] break-all text-[var(--pastel-sky-accent)]">{hashB}</div>
        </div>
      </div>

      {/* Password policy check (Lec 9) */}
      <div className="bento-subcard rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between">
          <b className="text-[13px]">فحص سياسة كلمات المرور (Lecture 9: ≥8 خانات، 3 من 4 فئات)</b>
          <span className={`text-[12px] font-bold flex items-center gap-1 ${policy.compliant ? 'text-emerald-600' : 'text-rose-500'}`}>
            {policy.compliant ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            {policy.compliant ? 'مطابقة للسياسة' : 'غير مطابقة'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px]">
          {[
            { ok: policy.lengthOk, lbl: '≥ 8 خانات' },
            { ok: policy.hasUpper, lbl: 'أحرف كبيرة A-Z' },
            { ok: policy.hasLower, lbl: 'أحرف صغيرة a-z' },
            { ok: policy.hasDigit, lbl: 'أرقام 0-9' },
            { ok: policy.hasSymbol, lbl: 'رموز !@#' },
          ].map((c) => (
            <span key={c.lbl} className={`px-2.5 py-1 rounded-full font-semibold ${c.ok ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-[var(--surface-alt)] text-[var(--text-subtle)]'}`}>
              {c.ok ? '✓' : '✗'} {c.lbl}
            </span>
          ))}
        </div>
      </div>

      <CyberStepsCard
        title="خطوات التجزئة SHA-256 وSalting وHMAC وسياسة Windows لكلمات المرور"
        steps={[
          {
            label: '1) لماذا تفشل التجزئة بدون Salt؟',
            detail: `User A و User B يملكان نفس كلمة المرور "${pwd}" فينتجان نفس الهاش تمامًا (${rawHash.slice(0, 16)}…). المهاجم يلاحظ التطابق فورًا ويفكّها عبر Rainbow Tables المُحسَبة مسبقًا.`,
          },
          {
            label: '2) خطوة إضافة CSPRNG Salt (التخزين الصحيح)',
            detail: `نُولّد Salt عشوائيًا فريدًا لكل مستخدم ونُلحقه قبل التجزئة: H(salt || password). تُخزّن قاعدة البيانات الزوج (salt, hash) مثل (${saltA}, ${hashA.slice(0, 12)}…) للمستخدم A و (${saltB}, ${hashB.slice(0, 12)}…) للمستخدم B. عند الدخول نعيد نفس الحساب بالـ Salt المحفوظ ونقارن.`,
          },
          {
            label: '3) معادلة HMAC-SHA256 (التحقق من السلامة + المصدر)',
            detail: `HMAC(K, m) = H( (K' ⊕ opad) || H( (K' ⊕ ipad) || m ) ) حيث ipad = 0x36 (ثابت داخلي) و opad = 0x5C (ثابت خارجي). بدون المفتاح السري K لا يستطيع المهاجم تزوير التوقيع حتى لو عدّل الرسالة.`,
          },
          {
            label: '4) ثوابت سياسة Windows / Lecture 9 في الامتحان',
            detail: `الطول الأدنى ≥ 8 خانات (الحالة الحالية: ${pwd.length}) • تعقيد 3 من 4 فئات (كبيرة/صغيرة/أرقام/رموز) • Enforce Password History = 24 كلمة مرور سابقة • Account Lockout = 5 محاولات فاشلة ثم قفل لمدة 30 دقيقة.`,
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. ZPF Firewall Rules & SQL Injection Sandbox                              */
/* -------------------------------------------------------------------------- */
function FirewallSqliLab() {
  const [src, setSrc] = useState<FirewallZone>('public');
  const [dst, setDst] = useState<FirewallZone>('private');
  const [action, setAction] = useState<ZpfAction>('inspect');
  const [port, setPort] = useState(443);

  const [sqliInput, setSqliInput] = useState("' OR '1'='1' --");
  const [sqliMode, setSqliMode] = useState<'vulnerable' | 'parameterized'>('vulnerable');

  const fw = useMemo(() => evaluateZpfPacket(src, dst, action, port), [src, dst, action, port]);
  const sqli = useMemo(() => evaluateSqliInput(sqliInput, sqliMode), [sqliInput, sqliMode]);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="bento-card rounded-3xl p-5 space-y-4">
        <h2 className="text-[16px] font-bold">محاكي سياسات DMZ / ZPF</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <label className="space-y-1 text-[11.5px]">
            <span className="text-[var(--text-muted)]">من منطقة (SRC)</span>
            <select value={src} onChange={(e) => setSrc(e.target.value as FirewallZone)} className="w-full h-9 px-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <option value="private">Private (LAN)</option>
              <option value="dmz">DMZ</option>
              <option value="public">Public (Internet)</option>
            </select>
          </label>
          <label className="space-y-1 text-[11.5px]">
            <span className="text-[var(--text-muted)]">إلى منطقة (DST)</span>
            <select value={dst} onChange={(e) => setDst(e.target.value as FirewallZone)} className="w-full h-9 px-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <option value="private">Private (LAN)</option>
              <option value="dmz">DMZ</option>
              <option value="public">Public (Internet)</option>
            </select>
          </label>
          <label className="space-y-1 text-[11.5px]">
            <span className="text-[var(--text-muted)]">إجراء ZPF</span>
            <select value={action} onChange={(e) => setAction(e.target.value as ZpfAction)} className="w-full h-9 px-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <option value="inspect">Inspect (Stateful)</option>
              <option value="pass">Pass (One-way)</option>
              <option value="drop">Drop</option>
            </select>
          </label>
          <label className="space-y-1 text-[11.5px]">
            <span className="text-[var(--text-muted)]">المنفذ (Port)</span>
            <select value={port} onChange={(e) => setPort(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono-num">
              <option value={443}>443 (HTTPS)</option>
              <option value={80}>80 (HTTP)</option>
              <option value={53}>53 (DNS)</option>
              <option value={22}>22 (SSH)</option>
              <option value={3389}>3389 (RDP)</option>
            </select>
          </label>
        </div>

        <div className={`rounded-2xl p-4 border text-[12.5px] leading-relaxed ${
          fw.allowedOutbound
            ? fw.allowedReturn
              ? 'bg-[var(--pastel-mint)] border-[var(--pastel-mint-border)]'
              : 'bg-[var(--pastel-peach)] border-[var(--pastel-peach-border)]'
            : 'bg-[var(--pastel-rose)] border-[var(--pastel-rose-border)]'
        }`}>
          <b className="block mb-1">{fw.badge}</b>
          <span>{fw.explainAr}</span>
        </div>
      </div>

      <div className="bento-card rounded-3xl p-5 space-y-4">
        <h2 className="text-[16px] font-bold">مختبر SQL Injection مقابل Stored Procedure</h2>
        <input
          type="text"
          value={sqliInput}
          onChange={(e) => setSqliInput(e.target.value)}
          className="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono-num text-[12.5px]"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSqliMode('vulnerable')}
            className={`flex-1 h-8 rounded-xl text-[11.5px] font-semibold cursor-pointer border ${sqliMode === 'vulnerable' ? 'bg-rose-600 text-white border-transparent' : 'bg-[var(--surface)] border-[var(--border)]'}`}
          >
            استعلام ضعيف (String Concat)
          </button>
          <button
            type="button"
            onClick={() => setSqliMode('parameterized')}
            className={`flex-1 h-8 rounded-xl text-[11.5px] font-semibold cursor-pointer border ${sqliMode === 'parameterized' ? 'bg-emerald-600 text-white border-transparent' : 'bg-[var(--surface)] border-[var(--border)]'}`}
          >
            آمن (Parameterized SQL)
          </button>
        </div>

        <pre className="bento-subcard rounded-2xl p-3 font-mono-num text-[11px] overflow-x-auto whitespace-pre-wrap break-all">
          {sqli.query}
        </pre>

        <div className={`rounded-2xl p-3 border text-[12px] flex items-center gap-2 ${
          sqli.bypassed ? 'bg-[var(--pastel-rose)] border-[var(--pastel-rose-border)]' : 'bg-[var(--pastel-mint)] border-[var(--pastel-mint-border)]'
        }`}>
          {sqli.bypassed ? <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          <span>{sqli.bypassed ? 'تم تجاوز المصادقة بنجاح (Auth Bypass)!' : 'الاستعلام محمي ولا يمكن حقنه.'}</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {sqli.validationChecks.map((v) => (
            <div key={v.rule} className="bento-subcard rounded-xl p-2">
              <b className={v.passed ? 'text-emerald-600' : 'text-rose-500'}>{v.passed ? '✓' : '✗'} {v.rule}</b>
              <div className="text-[var(--text-subtle)]">{v.detail}</div>
            </div>
          ))}
        </div>
      </div>

      <CyberStepsCard
        title="تتبع قرار جدار الحماية ZPF وخطوات إحباط حقن SQL"
        steps={[
          {
            label: `1) فحص نفس المنطقة (Same Zone?): ${src.toUpperCase()} → ${dst.toUpperCase()}`,
            detail: src === dst
              ? 'المرور داخل نفس المنطقة مسموح افتراضيًا دون الحاجة إلى Zone-Pair.'
              : 'مناطق مختلفة ⇒ يجب وجود Zone-Pair صريح ومفعّل بين المصدر والوجهة، وإلا فالقاعدة الافتراضية هي Drop.',
          },
          {
            label: '2) فحص حماية الشبكة الداخلية (To Private?)',
            detail: dst === 'private' && src !== 'private'
              ? 'الدخول المباشر من Public/DMZ إلى Private ممنوع أمنيًا إلا إذا كان ردًا على اتصال بدأ من داخل Private ومُسجلًا في جدول الحالة (Stateful Table).'
              : 'الاتجاه ليس دخولًا خارجيًا جديدًا إلى Private ⇒ ننتقل لفحص المنفذ والسياسة.',
          },
          {
            label: `3) فحص المنفذ والسياسة: Port ${port} | Action = ${action.toUpperCase()}`,
            detail: action === 'inspect'
              ? 'Inspect (Stateful): يفحص الحزمة، يسجل الجلسة في جدول الحالة، ويسمح تلقائيًا بعودة الرد المطابق لنفس الجلسة.'
              : action === 'pass'
              ? 'Pass (Stateless/One-way): يمرر الحزمة في اتجاه واحد فقط ولا يُنشئ حالة لعودة الرد (يلزم Zone-Pair عكسي).'
              : `Drop: تُرفض الحزمة فورًا وتسقط بصمت. القرار النهائي للحالة الحالية: ${fw.badge}.`,
          },
          {
            label: `4) مقارنة SQL Injection (${sqliMode === 'vulnerable' ? 'الوضع الضعيف' : 'الوضع الآمن'})`,
            detail: sqliMode === 'vulnerable'
              ? 'في String Concatenation تُدمج مدخلات المستخدم كجزء من أمر SQL، فيُحوّل الشرط إلى قيمة صحيحة دائمًا (OR 1=1) ويُتجاهل التحقق من كلمة المرور.'
              : 'في Parameterized SQL / Stored Procedure يُجمَّد هيكل الاستعلام أولًا ثم تُمرر القيمة كبيانات نصية فقط (Data)، فلا يمكن للمدخلات تغيير منطق الاستعلام مهما احتوت على علامات اقتباس أو تعليقات (--).',
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Risk Matrix & Cloud Shared Responsibility Explorer                      */
/* -------------------------------------------------------------------------- */
function RiskCloudLab() {
  const [prob, setProb] = useState(4);
  const [impact, setImpact] = useState(4);
  const [cloud, setCloud] = useState<CloudModel>('iaas');
  const risk = calculateRisk(prob, impact);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="bento-card rounded-3xl p-5 space-y-4">
        <h2 className="text-[16px] font-bold">مصفوفة المخاطر (Risk = P × I)</h2>
        <div className="grid grid-cols-5 gap-1.5">
          {[5, 4, 3, 2, 1].map((pVal) =>
            [1, 2, 3, 4, 5].map((iVal) => {
              const r = calculateRisk(pVal, iVal);
              const sel = pVal === prob && iVal === impact;
              return (
                <button
                  key={`${pVal}-${iVal}`}
                  type="button"
                  onClick={() => { setProb(pVal); setImpact(iVal); }}
                  style={{ backgroundColor: r.color }}
                  className={`h-10 rounded-xl text-white font-mono-num text-[12px] font-bold cursor-pointer transition-transform ${sel ? 'ring-3 ring-[var(--admin-ink)] scale-105' : 'opacity-85 hover:opacity-100'}`}
                >
                  {r.score}
                </button>
              );
            })
          )}
        </div>
        <div className="bento-subcard rounded-2xl p-3.5 flex items-center justify-between text-[13px]">
          <span>P={prob} × I={impact}</span>
          <b style={{ color: risk.color }}>Risk = {risk.score} • {risk.labelAr}</b>
        </div>
      </div>

      <div className="bento-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-[16px] font-bold">جدول المسؤولية المشتركة (Lec 8)</h2>
          <div className="flex gap-1">
            {(['onprem', 'iaas', 'paas', 'saas'] as CloudModel[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCloud(m)}
                className={`h-7 px-2.5 rounded-full text-[11px] font-semibold uppercase cursor-pointer border ${
                  cloud === m ? 'bg-[var(--admin-ink)] text-[var(--admin-ink-fg)] border-transparent' : 'bg-[var(--surface)] border-[var(--border)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          {SHARED_RESPONSIBILITY_MATRIX.map((row) => {
            const owner = row[cloud];
            const cls =
              owner === 'Client'
                ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                : owner === 'Shared'
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
            return (
              <div key={row.layer} className="bento-subcard rounded-xl px-3 py-2 flex items-center justify-between text-[12px]">
                <span>{row.ar} <span className="text-[var(--text-subtle)] text-[11px]">({row.layer})</span></span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cls}`}>{owner}</span>
              </div>
            );
          })}
        </div>
      </div>

      <CyberStepsCard
        title="خطوات تقييم المخاطر (Risk = P × I) وفهم انتقال المسؤولية السحابية"
        steps={[
          {
            label: `1) حساب درجة الخطر الحالية: P × I = ${prob} × ${impact} = ${risk.score}`,
            detail: `الاحتمالية (Likelihood/Probability) = ${prob} من 5 × الأثر (Impact) = ${impact} من 5 = ${risk.score} من 25 ⇒ التصنيف: ${risk.labelAr}.`,
          },
          {
            label: '2) جدول العتبات القياسي لتصنيف المخاطر',
            detail: '1–4: منخفض (Low — قبول أو مراقبة) • 5–9: متوسط (Medium — ضوابط تخفيف) • 10–16: عالٍ (High — أولوية معالجة سريعة) • 17–25: حرج (Critical — إجراء فوري وإيقاف الخطر أو نقله).',
          },
          {
            label: `3) انتقال المسؤولية في نموذج ${cloud.toUpperCase()}`,
            detail: cloud === 'onprem'
              ? 'On-Premises: العميل مسؤول بالكامل عن كل الطبقات من الفيزياء والشبكة حتى البيانات والحسابات.'
              : cloud === 'iaas'
              ? 'IaaS: المزود يتولى البنية الفيزيائية والخوادم والـ Hypervisor، بينما يتحمل العميل نظام التشغيل والتحديثات والتطبيق والبيانات.'
              : cloud === 'paas'
              ? 'PaaS: المزود يتولى حتى نظام التشغيل وبيئة التشغيل (Runtime)، ويبقى العميل مسؤولًا عن كود التطبيق وإعداداته والبيانات والهويات.'
              : 'SaaS: المزود يدير كل الطبقات التقنية تقريبًا، لكن مسؤولية البيانات والهويات وتصنيف الصلاحيات (Access Control) تبقى دائمًا على عاتق العميل!',
          },
        ]}
      />
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11.5px] font-semibold text-[var(--text-muted)]">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-mono-num text-[14px] font-bold"
      />
    </label>
  );
}

function CyberStepsCard({ title, steps }: { title: string; steps: { label: string; detail: string }[] }) {
  return (
    <div className="bento-card rounded-3xl p-5 space-y-3 md:col-span-2">
      <h3 className="text-[14.5px] font-bold flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[var(--pastel-sky-accent)]" />
        <span>{title}</span>
      </h3>
      <div className="space-y-2">
        {steps.map((s, i) => (
          <div key={i} className="bento-subcard rounded-2xl px-4 py-3 space-y-1 text-[12.5px] leading-relaxed">
            <div className="font-bold text-[var(--text-primary)]">{s.label}</div>
            <div className="text-[var(--text-muted)] font-mono-num break-words">{s.detail}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

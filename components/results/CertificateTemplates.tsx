import React, { type ReactNode } from "react";
import { Award, Medal, QrCode, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AWARD_LABELS,
  MEDAL_LABELS,
  type AwardKind,
  type MedalTier,
  type PublicVerificationRecord,
} from "@/lib/results/demo";

/**
 * Certificate TEMPLATES — design only.
 *
 * - Accept a PublicVerificationRecord, which has no marks, rank or DOB, so those cannot be printed.
 * - `synthetic: true` is required by the type: real student records cannot be passed in.
 * - Every template carries a visible SPECIMEN banner; none is an issued certificate.
 * - No bulk generation, no PDF export, no network. Signatory names, wording and any tie handling
 *   are owner decisions (D7, BLOCKED) and are shown as placeholders.
 */

export const SPECIMEN_NOTICE = "SPECIMEN — design layout only, not an issued certificate";
export const SIGNATORY_PLACEHOLDER = "Signatory name and designation — to be confirmed by owner";

interface TemplateProps {
  record: PublicVerificationRecord;
  /** Synthetic demo code only, e.g. DEMO-PART. */
  verificationCode: string;
  className?: string;
}

const MEDAL_STYLES: Record<MedalTier, { ring: string; text: string; fill: string }> = {
  gold: { ring: "border-yellow-500", text: "text-yellow-700", fill: "bg-yellow-50" },
  silver: { ring: "border-slate-400", text: "text-slate-600", fill: "bg-slate-50" },
  bronze: { ring: "border-orange-700", text: "text-orange-800", fill: "bg-orange-50" },
};

const KIND_BORDER: Record<AwardKind, string> = {
  participation: "border-tejas-blue/30",
  merit: "border-tejas-saffron/50",
  medal: "border-tejas-gold/60",
};

function Frame({
  kind,
  title,
  badge,
  record,
  verificationCode,
  className,
  children,
}: TemplateProps & { kind: AwardKind; title: string; badge: ReactNode; children?: ReactNode }) {
  return (
    <article
      data-testid={`certificate-${kind}`}
      data-synthetic="true"
      aria-label={`${title} specimen`}
      className={cn(
        "relative overflow-hidden rounded-2xl border-4 bg-white p-8 shadow-tejas-lg",
        KIND_BORDER[kind],
        className,
      )}
    >
      <p className="rounded bg-red-50 px-3 py-1 text-center text-[11px] font-bold uppercase tracking-widest text-red-700">
        {SPECIMEN_NOTICE}
      </p>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-tejas-muted">
            Department of Holistic Education
          </p>
          <h3 className="mt-2 text-2xl font-bold text-tejas-blue">{title}</h3>
          <p className="mt-1 text-sm text-tejas-muted">{record.edition}</p>
        </div>
        {badge}
      </div>

      <p className="mt-6 text-sm text-tejas-muted">This is to certify that</p>
      <p className="mt-1 text-2xl font-bold text-tejas-ink" data-field="studentName">
        {record.studentName}
      </p>
      <dl className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs uppercase tracking-wide text-tejas-muted">Class</dt>
          <dd className="font-medium text-tejas-ink" data-field="class">
            {record.classLabel}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-tejas-muted">Stream</dt>
          <dd className="font-medium text-tejas-ink" data-field="stream">
            {record.stream}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-tejas-muted">School</dt>
          <dd className="font-medium text-tejas-ink" data-field="school">
            {record.schoolName}
          </dd>
        </div>
      </dl>
      {children}

      <div className="mt-8 flex items-end justify-between gap-4 border-t border-stone-200 pt-5">
        <div>
          <div className="h-8 w-40 border-b border-tejas-ink/30" />
          <p className="mt-1 max-w-[16rem] text-xs text-tejas-muted" data-field="signatory">
            {SIGNATORY_PLACEHOLDER}
          </p>
        </div>
        <div className="flex flex-col items-center gap-1 text-center">
          <QrCode className="h-12 w-12 text-tejas-blue/50" aria-hidden />
          <p className="text-[10px] text-tejas-muted" data-field="code">
            Demo code: {verificationCode}
          </p>
        </div>
      </div>
    </article>
  );
}

export function ParticipationCertificate(props: TemplateProps) {
  return (
    <Frame
      {...props}
      kind="participation"
      title={AWARD_LABELS.participation}
      badge={<Star className="h-10 w-10 text-tejas-blue/60" aria-hidden />}
    >
      <p className="mt-4 text-sm leading-relaxed text-tejas-muted">
        has participated in the <span className="font-semibold text-tejas-ink">{props.record.stream}</span>{" "}
        Olympiad.
      </p>
    </Frame>
  );
}

export function MeritCertificate(props: TemplateProps) {
  return (
    <Frame
      {...props}
      kind="merit"
      title={AWARD_LABELS.merit}
      badge={<Award className="h-10 w-10 text-tejas-saffron" aria-hidden />}
    >
      <p className="mt-4 text-sm leading-relaxed text-tejas-muted">
        has been recognised for merit in the <span className="font-semibold text-tejas-ink">{props.record.stream}</span>{" "}
        Olympiad. Merit criteria are to be confirmed by the owner.
      </p>
    </Frame>
  );
}

export function MedalCertificate(props: TemplateProps) {
  const tier: MedalTier = props.record.medalTier ?? "gold";
  const s = MEDAL_STYLES[tier];
  return (
    <Frame
      {...props}
      kind="medal"
      title={AWARD_LABELS.medal}
      badge={
        <div
          data-field="medalTier"
          className={cn("flex flex-col items-center rounded-full border-4 px-3 py-2", s.ring, s.fill, s.text)}
        >
          <Medal className="h-8 w-8" aria-hidden />
          <span className="text-[10px] font-bold uppercase">{MEDAL_LABELS[tier]}</span>
        </div>
      }
    >
      <p className="mt-4 text-sm leading-relaxed text-tejas-muted">
        has been awarded the <span className="font-semibold text-tejas-ink">{MEDAL_LABELS[tier]}</span> in the{" "}
        <span className="font-semibold text-tejas-ink">{props.record.stream}</span> Olympiad. Medal rules and how
        ties are handled are owner decisions that are still pending.
      </p>
    </Frame>
  );
}

export function CertificateForRecord(props: TemplateProps) {
  switch (props.record.awardKind) {
    case "medal":
      return <MedalCertificate {...props} />;
    case "merit":
      return <MeritCertificate {...props} />;
    default:
      return <ParticipationCertificate {...props} />;
  }
}

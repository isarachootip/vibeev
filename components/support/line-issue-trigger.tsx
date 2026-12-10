"use client";

import { MessageSquareWarning } from "lucide-react";
import type { IssueTicket } from "@/lib/validations/ticket.schema";
import { useLiffProfile } from "@/hooks/use-liff-profile";
import { useIssueReporter } from "@/hooks/use-issue-reporter";
import { IssueReportModal } from "./issue-report-modal";

interface LineIssueTriggerProps {
  chargerId: string;
  connectorId?: string;
  sessionId?: string;
  buttonLabel?: string;
  onReported?: (ticket: IssueTicket) => void;
}

export function LineIssueTrigger({
  chargerId,
  connectorId,
  sessionId,
  buttonLabel = "แจ้งปัญหา / ขอความช่วยเหลือผ่าน LINE ilifecharge",
  onReported,
}: LineIssueTriggerProps) {
  const { profile } = useLiffProfile();
  const reporter = useIssueReporter({
    defaultChargerId: chargerId,
    defaultConnectorId: connectorId,
    defaultSessionId: sessionId,
    lineUserId: profile.userId,
    lineDisplayName: profile.displayName,
    onSuccess: onReported,
  });

  return (
    <>
      <button
        type="button"
        onClick={reporter.openModal}
        className="w-full mt-3 py-3 px-4 rounded-xl bg-white hover:bg-[#e8f6fd] border border-[#249cd4] text-[#0284c7] font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <MessageSquareWarning size={15} className="text-[#249cd4]" />
        <span>{buttonLabel}</span>
      </button>

      <IssueReportModal
        isOpen={reporter.isOpen}
        chargerId={chargerId}
        connectorId={connectorId}
        sessionId={sessionId}
        lineDisplayName={profile.displayName}
        category={reporter.category}
        description={reporter.description}
        isSubmitting={reporter.isSubmitting}
        error={reporter.error}
        submittedTicket={reporter.submittedTicket}
        onSelectCategory={reporter.selectCategory}
        onDescriptionChange={reporter.setDescription}
        onSubmit={() => void reporter.submitIssue()}
        onClose={reporter.closeModal}
      />
    </>
  );
}

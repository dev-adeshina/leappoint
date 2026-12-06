import { Paperclip } from 'lucide-react';
import type { AttachmentSummary } from '@/types/marketplace';

/**
 * File chips for attachments on chat messages and case milestones.
 * Images get an inline thumbnail (served through the authorised
 * inline preview); everything links to the authorised download.
 */
export function AttachmentList({
    attachments,
}: {
    attachments: AttachmentSummary[];
}) {
    if (attachments.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap gap-2">
            {attachments.map((attachment) =>
                attachment.isImage && attachment.inlineUrl ? (
                    <a
                        key={attachment.id}
                        href={attachment.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col gap-1"
                    >
                        <img
                            src={attachment.inlineUrl}
                            alt={attachment.name}
                            className="max-h-40 rounded-lg border object-contain"
                        />
                        <span className="text-xs text-muted-foreground">
                            {attachment.name} · {attachment.sizeLabel}
                        </span>
                    </a>
                ) : (
                    <a
                        key={attachment.id}
                        href={attachment.downloadUrl}
                        className="inline-flex max-w-full items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm transition-shadow hover:shadow"
                    >
                        <Paperclip
                            aria-hidden="true"
                            className="size-3.5 shrink-0"
                        />
                        <span className="truncate">{attachment.name}</span>
                        <span className="shrink-0 text-muted-foreground">
                            {attachment.sizeLabel}
                        </span>
                    </a>
                ),
            )}
        </div>
    );
}

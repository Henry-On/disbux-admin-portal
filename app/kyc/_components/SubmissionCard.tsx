import Link from 'next/link'
import { dateTime, fullName } from '../_lib/format'
import type { Submission } from '../_lib/types'

export function SubmissionCard({
  submission,
  canReview,
  onPhotos,
  onApprove,
  onReject,
}: {
  submission: Submission
  canReview: boolean
  onPhotos: () => void
  onApprove: () => void
  onReject: () => void
}) {
  const user = submission.user || {}
  const statusClass =
    submission.status === 'APPROVED'
      ? 'approved'
      : submission.status === 'REJECTED'
        ? 'rejected'
        : ''

  return (
    <article className="submission">
      <div className="submission-head">
        <div>
          <h3 className="submission-name">{fullName(user)}</h3>
          <p className="submission-sub">
            {user.email || 'no email'} · {user.phoneNumber || 'No phone number'} ·
            Submitted {dateTime(submission.createdAt)}
          </p>
        </div>

        <span className={`badge ${statusClass}`}>
          {submission.status.replaceAll('_', ' ')}
        </span>
      </div>

      {submission.checks?.summary === 'ATTENTION' && (
        <p className="check-alert">Auto checks need a close look before you decide: face, ID text, or duplicate flags did not pass cleanly.</p>
      )}

      <div className="submission-details">
        <Detail label="Username" value={user.username} />
        <Detail label="Date of birth" value={user.DOB} />
        <Detail label="Account type" value={user.accountType} />
        <Detail label="NIN" value={user.NIN} />
        <Detail label="BVN" value={user.BVN} />
        {submission.rejectionReason && (
          <Detail label="Rejection reason" value={submission.rejectionReason} />
        )}
        {submission.checks && (
          <>
            <Detail label="Auto checks" value={formatStatus(submission.checks.summary)} />
            <Detail
              label="Face match"
              value={
                submission.checks.faceMatch
                  ? `${formatStatus(submission.checks.faceMatch.status)}${submission.checks.faceMatch.score != null ? ` (${submission.checks.faceMatch.score})` : ''}`
                  : undefined
              }
            />
            <Detail label="ID text" value={formatStatus(submission.checks.idText?.status)} />
            <Detail
              label="Duplicates"
              value={
                submission.checks.duplicates
                  ? `${formatStatus(submission.checks.duplicates.status)} (ID ${submission.checks.duplicates.identityCount || 0}, photo ${submission.checks.duplicates.photoCount || 0})`
                  : undefined
              }
            />
            <Detail label="Registry" value={formatStatus(submission.checks.registry?.status)} />
          </>
        )}
      </div>

      {canReview && submission.status === 'PENDING_REVIEW' && (
        <div className="submission-actions">
          <button className="button outline" type="button" onClick={onPhotos}>
            View private photos
          </button>
          <button className="button success" type="button" onClick={onApprove}>
            Approve
          </button>
          <button className="button danger" type="button" onClick={onReject}>
            Reject
          </button>
        </div>
      )}
    </article>
  )
}

export function PendingRow({ item }: { item: Submission }) {
  const user = item.user || {}
  const name = [user.firstName, user.otherNames, user.lastName].filter(Boolean).join(' ')
    || user.username || 'Unnamed user'

  return (
    <Link className="recent-row" href="/kyc">
      <span className="recent-name">{name}</span>
      <span className="recent-sub">{user.email || 'no email'} · submitted {dateTime(item.createdAt)}</span>
    </Link>
  )
}

function formatStatus(value?: string) {
  return value ? value.replaceAll('_', ' ') : undefined
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value || '—'}</span>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { AdminLayout, Modal, Notice } from '@/components/AdminLayout'
import { useAdminStore } from '@/stores/adminStore'
import { SubmissionCard } from './_components/SubmissionCard'
import { Kyc } from './_lib/api'
import { kycQueryKeys, useKycSubmissions } from './_lib/queries'
import { rejectionSchema, type RejectionFields } from './_lib/validation'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.'
}

const PAGE_SIZE = 50

export default function KycPage() {
  const permissions = useAdminStore((state) => state.permissions)
  const [filter, setFilter] = useState('PENDING_REVIEW')
  const [offset, setOffset] = useState(0)
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState({
    text: '',
    kind: '' as '' | 'error' | 'success',
  })
  const [photoId, setPhotoId] = useState('')
  const [reviewTarget, setReviewTarget] = useState('')
  const queryClient = useQueryClient()
  const submissionsQuery = useKycSubmissions(filter, { limit: PAGE_SIZE, offset })
  const submissions = submissionsQuery.data?.items ?? []
  const counts = submissionsQuery.data?.counts ?? { PENDING_REVIEW: 0, APPROVED: 0, REJECTED: 0, ALL: 0 }
  const pagination = submissionsQuery.data?.pagination ?? {
    limit: PAGE_SIZE,
    offset,
    total: 0,
    hasMore: false,
  }
  const loading = submissionsQuery.isLoading
  const reasonForm = useForm<RejectionFields>({
    resolver: zodResolver(rejectionSchema),
    defaultValues: { reason: '' },
  })

  const term = search.trim().toLowerCase()
  const visibleSubmissions = term
    ? submissions.filter((item) => {
        const user = item.user || {}
        return [user.firstName, user.lastName, user.otherNames, user.username, user.email, user.NIN, user.BVN]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(term)
      })
    : submissions

  const filterOptions = [
    { value: 'PENDING_REVIEW', label: 'Pending', count: counts.PENDING_REVIEW },
    { value: 'APPROVED', label: 'Approved', count: counts.APPROVED },
    { value: 'REJECTED', label: 'Rejected', count: counts.REJECTED },
    { value: 'ALL', label: 'All', count: counts.ALL },
  ]


  const reviewMutation = useMutation({
    mutationFn: ({ id, decision, reason }: { id: string; decision: 'APPROVED' | 'REJECTED'; reason?: string }) =>
      Kyc.review(id, decision, reason),
  })
  const photoQuery = useQuery({
    queryKey: kycQueryKeys.photos(photoId),
    enabled: Boolean(photoId),
    gcTime: 0,
    queryFn: async () => {
      const [selfie, idPhoto] = await Promise.all([
        Kyc.photo(photoId, 'selfie'),
        Kyc.photo(photoId, 'idPhoto'),
      ])

      const items = [
        { label: 'Selfie', url: selfie.data?.url || '' },
        { label: 'Identity document', url: idPhoto.data?.url || '' },
      ]

      const invalid = items.some(({ url }) => {
        try {
          const parsed = new URL(url)
          return parsed.protocol !== 'https:' || parsed.hostname !== 'api.cloudinary.com'
        } catch {
          return true
        }
      })

      if (invalid) {
        throw new Error('The server returned an invalid private image link.')
      }

      return items
    },
  })

  async function review(
    id: string,
    decision: 'APPROVED' | 'REJECTED',
    rejectionReason = ''
  ) {
    setNotice({ text: '', kind: '' })

    try {
      const result = await reviewMutation.mutateAsync({ id, decision, reason: rejectionReason })
      setReviewTarget('')
      setNotice({
        text: result.message || `KYC ${decision.toLowerCase()} successfully.`,
        kind: 'success',
      })
      await queryClient.invalidateQueries({ queryKey: kycQueryKeys.all })
    } catch (error) {
      if (decision === 'REJECTED') {
        setNotice({ text: messageOf(error), kind: 'error' })
      } else {
        setNotice({ text: messageOf(error), kind: 'error' })
      }
    }
  }

  function openPhotos(id: string) {
    setPhotoId(id)
  }

  async function reject({ reason }: RejectionFields) {
    await review(reviewTarget, 'REJECTED', reason)
  }

  return (
    <AdminLayout requiredPermission="kyc.view">
      <div className="portal-content">
      <div className="welcome">
        <div>
          <p className="eyebrow">IDENTITY VERIFICATION</p>
          <h1>KYC submissions</h1>
          <p className="muted">
            Approving verifies the user and creates their funding account. Rejections
            need a reason.
          </p>
        </div>
      </div>

      <div className="filter-chips" role="tablist" aria-label="Filter submissions by status">
        {filterOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={filter === option.value}
            className={`filter-chip${filter === option.value ? ' active' : ''}`}
            onClick={() => {
              setFilter(option.value)
              setOffset(0)
            }}
          >
            {option.label} <span className="filter-chip-count">{option.count}</span>
          </button>
        ))}
      </div>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">QUEUE</p>
            <h2>Submissions</h2>
          </div>

          <div className="toolbar">
            <label className="sr-only" htmlFor="kyc-search">
              Search by name, email, username, NIN or BVN
            </label>
            <input
              id="kyc-search"
              className="search-input"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, NIN or BVN"
            />

            <button
              className="button outline"
              type="button"
              onClick={() => void submissionsQuery.refetch()}
              disabled={loading}
            >
              Refresh
            </button>
          </div>
        </div>

        <Notice
          message={
            notice.text ||
            (submissionsQuery.isError ? messageOf(submissionsQuery.error) : '')
          }
          kind={notice.kind || (submissionsQuery.isError ? 'error' : '')}
        />

        <div className="submission-list" aria-live="polite">
          {loading ? (
            <div className="empty-state">Loading KYC submissions…</div>
          ) : visibleSubmissions.length === 0 ? (
            <div className="empty-state">{term ? `No submissions match “${search.trim()}” on this page.` : 'No submissions found for this status.'}</div>
          ) : (
            visibleSubmissions.map((submission) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                canReview={permissions.includes('kyc.review')}
                onPhotos={() => void openPhotos(submission.id)}
                onApprove={() => {
                  if (
                    window.confirm(
                      'Approve this KYC submission? The user will be verified and may receive a funding account.'
                    )
                  ) {
                    void review(submission.id, 'APPROVED')
                  }
                }}
                onReject={() => {
                  setReviewTarget(submission.id)
                  reasonForm.reset({ reason: '' })
                }}
              />
            ))
          )}
        </div>

        {pagination.total > 0 && (
          <div className="form-footer" style={{ marginTop: 12 }}>
            <span className="muted">
              Showing {Math.min(offset + 1, pagination.total)}–{Math.min(offset + submissions.length, pagination.total)} of {pagination.total}
            </span>
            <div className="toolbar">
              <button
                className="button outline"
                type="button"
                disabled={loading || offset === 0}
                onClick={() => setOffset(Math.max(offset - PAGE_SIZE, 0))}
              >
                Previous
              </button>
              <button
                className="button outline"
                type="button"
                disabled={loading || !pagination.hasMore}
                onClick={() => setOffset(offset + PAGE_SIZE)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {photoId && (
        <Modal title="KYC photos" eyebrow="PRIVATE IDENTITY DOCUMENTS" wide onClose={() => setPhotoId('')}>
          <Notice message={photoQuery.isError ? messageOf(photoQuery.error) : ''} kind="error" />

          <div className="photo-grid">
            {photoQuery.isLoading ? <div className="empty-state">Loading private photos…</div> : null}
            {(photoQuery.data ?? []).map((photo) => (
              <div key={photo.label}>
                <p className="photo-label">{photo.label}</p>
                <div className="photo-frame">
                  <img src={photo.url} alt={photo.label} referrerPolicy="no-referrer" />
                </div>
              </div>
            ))}
          </div>

          <p className="muted small">
            These private links expire after five minutes. Close this window when you’re
            done reviewing.
          </p>
        </Modal>
      )}

      {reviewTarget && (
        <Modal title="Reject submission" eyebrow="KYC REVIEW" onClose={() => setReviewTarget('')}>
          <form className="form-stack" onSubmit={reasonForm.handleSubmit(reject)}>
            <label htmlFor="rejection-reason">Reason (5–500 characters)</label>
            <textarea
              id="rejection-reason"
              rows={4}
              maxLength={500}
              {...reasonForm.register('reason')}
            />
            {reasonForm.formState.errors.reason && <span className="field-error">{reasonForm.formState.errors.reason.message}</span>}

            <div className="form-footer">
              <button className="button outline" type="button" onClick={() => setReviewTarget('')} disabled={reviewMutation.isPending}>
                Cancel
              </button>
              <button className="button danger" type="submit" disabled={reviewMutation.isPending}>
                {reviewMutation.isPending ? 'Saving…' : 'Reject KYC'}
              </button>
            </div>
          </form>
        </Modal>
      )}
      </div>
    </AdminLayout>
  )
}


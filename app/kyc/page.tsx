'use client'

import Link from 'next/link'
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { AdminLayout, Modal, Notice } from '@/components/AdminLayout'
import { useAdminStore } from '@/stores/adminStore'
import { PendingRow, SubmissionCard } from './_components/SubmissionCard'
import { Kyc } from './_lib/api'
import { dateTime } from './_lib/format'
import { kycQueryKeys, useKycSubmissions } from './_lib/queries'
import { rejectionSchema, type RejectionFields } from './_lib/validation'

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.'
}

export default function KycPage() {
  const permissions = useAdminStore((state) => state.permissions)
  const [filter, setFilter] = useState('PENDING_REVIEW')
  const [notice, setNotice] = useState({
    text: '',
    kind: '' as '' | 'error' | 'success',
  })
  const [photoId, setPhotoId] = useState('')
  const [reviewTarget, setReviewTarget] = useState('')
  const queryClient = useQueryClient()
  const submissionsQuery = useKycSubmissions(filter)
  const allSubmissionsQuery = useKycSubmissions('ALL')
  const submissions = submissionsQuery.data ?? []
  const allSubmissions = allSubmissionsQuery.data ?? []
  const loading = submissionsQuery.isLoading || allSubmissionsQuery.isLoading
  const reasonForm = useForm<RejectionFields>({
    resolver: zodResolver(rejectionSchema),
    defaultValues: { reason: '' },
  })

  const pending = allSubmissions.filter((item) => item.status === 'PENDING_REVIEW')
  const approved = allSubmissions.filter((item) => item.status === 'APPROVED').length
  const rejected = allSubmissions.filter((item) => item.status === 'REJECTED').length

  const chartData = [
    { status: 'Pending', count: pending.length },
    { status: 'Approved', count: approved },
    { status: 'Rejected', count: rejected },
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

      <section className="panel dashboard-chart">
        <div className="section-heading">
          <div>
            <p className="eyebrow">VERIFICATION</p>
            <h2>KYC status overview</h2>
          </div>
        </div>
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} accessibilityLayer>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="status" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#6a007f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel" style={{ marginTop: 18 }}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">WORKLOAD</p>
            <h2>Oldest pending KYC</h2>
          </div>
          <Link className="button outline" href="/kyc">Review all</Link>
        </div>
        {pending.length ? (
          <div className="recent-list">
            {pending.slice(0, 5).map((item) => (
              <PendingRow item={item} key={item.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">No pending KYC submissions. Everything is reviewed.</div>
        )}
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">QUEUE</p>
            <h2>Submissions</h2>
          </div>

          <div className="toolbar">
            <label className="sr-only" htmlFor="kyc-filter">
              Submission status
            </label>
            <select
              id="kyc-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="PENDING_REVIEW">Pending review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="ALL">All submissions</option>
            </select>

            <button
              className="button outline"
              type="button"
              onClick={() => void Promise.all([submissionsQuery.refetch(), allSubmissionsQuery.refetch()])}
              disabled={loading}
            >
              Refresh
            </button>
          </div>
        </div>

        <Notice
          message={
            notice.text ||
            (submissionsQuery.isError
              ? messageOf(submissionsQuery.error)
              : allSubmissionsQuery.isError ? messageOf(allSubmissionsQuery.error) : '')
          }
          kind={notice.kind || (submissionsQuery.isError || allSubmissionsQuery.isError ? 'error' : '')}
        />

        <div className="submission-list" aria-live="polite">
          {loading ? (
            <div className="empty-state">Loading KYC submissions…</div>
          ) : submissions.length === 0 ? (
            <div className="empty-state">No submissions found for this status.</div>
          ) : (
            submissions.map((submission) => (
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


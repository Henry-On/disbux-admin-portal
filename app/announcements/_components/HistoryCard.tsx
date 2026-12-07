import { Edit3, Eye, EyeOff, Trash2 } from 'lucide-react'
import { dateTime } from '../_lib/format'
import type { Announcement } from '../_lib/types'

export function HistoryCard({
  item,
  busy,
  onEdit,
  onToggle,
  onDelete,
  canUpdate,
  canDelete,
}: {
  item: Announcement
  busy: boolean
  onEdit: () => void
  onToggle: () => void
  onDelete: () => void
  canUpdate: boolean
  canDelete: boolean
}) {
  const active = item.active !== false

  return (
    <article className={`history-row${active ? '' : ' inactive'}`}>
      <div>
        <h3 className="history-title">{item.title || '(untitled)'}</h3>
        <p className="history-body">{item.body || ''}</p>
        <p className="history-meta">
          {active ? 'Visible in carousel' : 'Hidden from carousel'} · {dateTime(item.createdAt)}
        </p>

        <div className="submission-actions">
          {canUpdate && <button className="button outline" type="button" onClick={onEdit} disabled={busy}>
            <Edit3 size={15} aria-hidden="true" />
            Edit
          </button>}
          {canUpdate && <button className="button outline" type="button" onClick={onToggle} disabled={busy}>
            {active ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
            {active ? 'Hide' : 'Show'}
          </button>}
          {canDelete && <button className="button danger" type="button" onClick={onDelete} disabled={busy}>
            <Trash2 size={15} aria-hidden="true" />
            Delete
          </button>}
        </div>
      </div>
    </article>
  )
}

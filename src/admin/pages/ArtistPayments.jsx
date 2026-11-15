import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { CheckCircle, XCircle, Loader2, Banknote, Clock } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import FilterTabs from '../components/common/FilterTabs'
import {
  fetchArtistPayments,
  approveArtistPayment,
  rejectArtistPayment,
  setFilter,
} from '../features/artistPayments/artistPaymentsSlice'

const statusStyles = {
  pending: 'bg-gray-100 text-gray-600 border-gray-200',
  paid: 'bg-amber-100 text-amber-700 border-amber-200',
  approved: 'bg-green-100 text-green-700 border-green-200',
  rejected: 'bg-red-100 text-red-700 border-red-200',
  failed: 'bg-red-100 text-red-700 border-red-200',
}

function PaymentCard({ payment }) {
  const dispatch = useDispatch()
  const [loading, setLoading] = useState(null)

  const handleApprove = async () => {
    setLoading('approve')
    const result = await dispatch(approveArtistPayment(payment.id))
    setLoading(null)
    if (approveArtistPayment.fulfilled.match(result)) {
      toast.success(`${payment.artistName} approved — profile is now live.`)
    } else {
      toast.error(result.payload || 'Approval failed')
    }
  }

  const handleReject = async () => {
    if (!window.confirm(`Reject the registration payment for ${payment.artistName}?`)) return
    setLoading('reject')
    const result = await dispatch(rejectArtistPayment(payment.id))
    setLoading(null)
    if (rejectArtistPayment.fulfilled.match(result)) {
      toast.success('Payment rejected.')
    } else {
      toast.error(result.payload || 'Rejection failed')
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center gap-4">
      <img src={payment.avatar} alt="" className="w-14 h-14 rounded-full object-cover shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-gray-900 truncate">{payment.artistName}</h3>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusStyles[payment.status] || statusStyles.pending}`}>
            {payment.status}
          </span>
        </div>
        <p className="text-xs text-gray-400 truncate">{payment.email}</p>
        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-gray-500">
          <span className="font-mono">{payment.order_id}</span>
          {payment.paidAt && (
            <span className="flex items-center gap-1">
              <Clock size={11} /> Paid {new Date(payment.paidAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      <div className="text-right shrink-0">
        <p className="text-lg font-black text-gray-900">
          {payment.currency} {payment.amount.toLocaleString()}
        </p>
        <p className="text-[10px] text-gray-400 uppercase font-bold">Registration fee</p>
      </div>

      {payment.status === 'paid' && (
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleApprove}
            disabled={!!loading}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
          >
            {loading === 'approve' ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
            Approve
          </button>
          <button
            onClick={handleReject}
            disabled={!!loading}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {loading === 'reject' ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
            Reject
          </button>
        </div>
      )}
    </div>
  )
}

export default function ArtistPayments() {
  const dispatch = useDispatch()
  const { list, filter, loading } = useSelector(s => s.artistPayments)

  useEffect(() => {
    dispatch(fetchArtistPayments({ per_page: 50 }))
  }, [dispatch])

  const handleFilter = (f) => {
    dispatch(setFilter(f))
    const params = { per_page: 50 }
    if (f !== 'all') params.status = f
    dispatch(fetchArtistPayments(params))
  }

  const filtered = filter === 'all' ? list : list.filter(p => p.status === filter)

  return (
    <div>
      <PageHeader
        title="Artist Payments"
        subtitle="Review registration fee payments and approve artists to go live."
      />

      <div className="mb-5">
        <FilterTabs
          tabs={[
            { value: 'paid', label: 'Pending Approval' },
            { value: 'approved', label: 'Approved' },
            { value: 'rejected', label: 'Rejected' },
            { value: 'all', label: 'All' },
          ]}
          active={filter}
          onChange={handleFilter}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-gray-300" size={32} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mx-auto mb-4">
            <Banknote size={32} />
          </div>
          <h4 className="font-bold text-gray-900">No payments found</h4>
          <p className="text-gray-500 text-sm mt-2">Artist registration payments will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(payment => (
            <PaymentCard key={payment.id} payment={payment} />
          ))}
        </div>
      )}
    </div>
  )
}
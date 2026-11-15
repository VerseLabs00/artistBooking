import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Trash2, Check, X, Landmark, Loader2, BadgeDollarSign } from 'lucide-react'
import api from '../api/axios'
import {
  fetchArtists,
  verifyArtist,
  approveArtistPayment,
  deleteArtist,
  setFilter,
  setSearchQuery,
  selectFilteredArtists,
} from '../features/artists/artistsSlice'
import PageHeader from '../components/common/PageHeader'
import StatCard from '../components/common/StatCard'
import SearchBar from '../components/common/SearchBar'
import FilterTabs from '../components/common/FilterTabs'
import StatusBadge from '../components/common/StatusBadge'

const filterTabs = [
  { label: 'All', value: 'all' },
  { label: 'Verified', value: 'verified' },
  { label: 'Pending', value: 'pending' },
  { label: 'Suspended', value: 'suspended' },
]

function ConfirmModal({ open, title, message, confirmLabel, confirmClass, onConfirm, onCancel }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl p-7 w-full max-w-sm mx-4 border border-gray-100">
        <h3 className="text-base font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="btn-secondary px-5 py-2 text-sm">Cancel</button>
          <button onClick={onConfirm} className={`${confirmClass} px-5 py-2 text-sm rounded-full font-semibold transition-all active:scale-95`}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

function BankDetailsModal({ open, artist, bankDetails, payment, loading, onClose, onReviewPayment }) {
  if (!open) return null

  const paymentStatus = payment?.status || artist?.paymentStatus || 'unpaid'
  const paid = paymentStatus === 'paid' || paymentStatus === 'approved'

  const paymentStatusLabel = paid
    ? (paymentStatus === 'approved' ? 'Paid & approved' : 'Paid — awaiting approval')
    : paymentStatus === 'rejected'
      ? 'Payment rejected'
      : paymentStatus === 'failed'
        ? 'Payment failed'
        : paymentStatus === 'pending'
          ? 'Payment pending'
          : 'Not paid'

  const paymentStatusClass = paid
    ? 'text-green-600'
    : paymentStatus === 'rejected' || paymentStatus === 'failed'
      ? 'text-red-600'
      : 'text-amber-600'

  const rows = [
    { label: 'Order ID',      value: payment?.order_id },
    { label: 'Amount',        value: payment?.amount != null ? `LKR ${Number(payment.amount).toLocaleString()}` : null },
    { label: 'Currency',      value: payment?.currency },
    { label: 'Paid At',       value: payment?.paid_at ? new Date(payment.paid_at).toLocaleString() : null },
    { label: 'Approved At',   value: payment?.approved_at ? new Date(payment.approved_at).toLocaleString() : null },
  ].filter(r => r.value != null && r.value !== '')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-7 w-full max-w-md mx-4 border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-5">
          <h3 className="text-lg font-bold text-gray-900">Bank Details &amp; Payment</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        {loading ? (
          <div className="py-8 flex justify-center"><Loader2 className="animate-spin text-gray-400" size={24} /></div>
        ) : (
          <>
            {bankDetails && (
              <div className="space-y-4">
                <div><p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Artist Name</p><p className="font-semibold text-gray-900">{artist?.name}</p></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Bank Name</p><p className="font-semibold text-gray-900">{bankDetails.bank_name}</p></div>
                  <div><p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Branch</p><p className="font-semibold text-gray-900">{bankDetails.branch || '-'}</p></div>
                </div>
                <div><p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Account Holder</p><p className="font-semibold text-gray-900">{bankDetails.account_holder_name}</p></div>
                <div><p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Account Number</p><p className="font-semibold text-gray-900">{bankDetails.account_number}</p></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Account Type</p><p className="font-semibold text-gray-900 capitalize">{bankDetails.account_type}</p></div>
                  <div><p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">IFSC/SWIFT</p><p className="font-semibold text-gray-900">{bankDetails.ifsc_code || '-'}</p></div>
                </div>
              </div>
            )}

            {/* Registration fee payment — proof the artist actually paid the site. */}
            <div className="mt-5 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Registration Fee Payment</p>
                <span className={`text-sm font-bold ${paymentStatusClass}`}>{paymentStatusLabel}</span>
              </div>

              {rows.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {rows.map(r => (
                    <div key={r.label} className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">{r.label}</span>
                      <span className="font-semibold text-gray-900 text-right">{r.value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-gray-400">No payment has been made to the site by this artist yet.</p>
              )}

              {!paid && (
                <p className="mt-3 text-xs text-amber-600">
                  This artist has not completed their registration fee payment to the site.
                </p>
              )}

              {payment && (
                <button
                  onClick={onReviewPayment}
                  className="mt-3 text-xs font-bold text-blue-600 underline"
                >
                  Open Artist Payments →
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Artists() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const allArtists = useSelector(s => s.artists.list)
  const filter = useSelector(s => s.artists.filter)
  const searchQuery = useSelector(s => s.artists.searchQuery)
  const filtered = useSelector(selectFilteredArtists)
  const { loading, error } = useSelector(s => s.artists)

  const [modal, setModal] = useState(null)
  const [selectedArtist, setSelectedArtist] = useState(null)

  const [bankModalOpen, setBankModalOpen] = useState(false)
  const [bankDetails, setBankDetails] = useState(null)
  const [payment, setPayment] = useState(null)
  const [loadingBank, setLoadingBank] = useState(false)

  const handleViewBank = async (artist) => {
    setSelectedArtist(artist)
    setBankModalOpen(true)
    setLoadingBank(true)
    setBankDetails(null)
    setPayment(artist.payment || null)
    try {
      const { data } = await api.get(`/admin/artists/${artist.id}`)
      setBankDetails(data.bank_details || null)
      // Full payment record (order id, amount, paid_at, approved_at, method…)
      setPayment(data.payment || null)
    } catch (err) {
      toast.error('Failed to load payment details.')
      setBankDetails(null)
    } finally {
      setLoadingBank(false)
    }
  }

  useEffect(() => {
    dispatch(fetchArtists())
  }, [dispatch])

  const verified = allArtists.filter(a => a.status === 'verified').length
  const pending = allArtists.filter(a => a.status === 'pending').length
  const suspended = allArtists.filter(a => a.status === 'suspended').length

  const handleVerify = async (artist, status) => {
    const result = await dispatch(verifyArtist({ id: artist.id, status }))
    if (verifyArtist.fulfilled.match(result)) {
      status === 'approved'
        ? toast.success(`${artist.name} approved!`)
        : toast.error(`${artist.name} rejected.`)
    } else {
      toast.error(result.payload || 'Action failed')
    }
  }

  const handleApprovePayment = async (artist) => {
    const result = await dispatch(approveArtistPayment(artist.id))
    if (approveArtistPayment.fulfilled.match(result)) {
      toast.success(`${artist.name}'s registration fee approved — profile is now live.`)
    } else {
      toast.error(result.payload || 'Payment approval failed')
    }
  }

  const handleDelete = async () => {
    if (!selectedArtist) return
    const result = await dispatch(deleteArtist(selectedArtist.id))
    if (deleteArtist.fulfilled.match(result)) {
      toast.success(`${selectedArtist.name} deleted successfully.`)
    } else {
      toast.error(result.payload || 'Delete failed')
    }
    setModal(null)
    setSelectedArtist(null)
  }

  const modalConfig = {
    delete: { 
      title: 'Delete Artist', 
      message: `Are you sure you want to permanently delete ${selectedArtist?.name}? This will remove all their data and access to the platform.`, 
      confirmLabel: 'Delete', 
      confirmClass: 'bg-red-600 text-white hover:bg-red-700', 
      onConfirm: handleDelete 
    },
  }

  return (
    <div>
      <PageHeader title="Artists" subtitle={`Manage all ${allArtists.length} artists on the platform.`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-5">
        <StatCard label="Verified" value={verified} badge="Active" badgeColor="green" />
        <StatCard label="Pending" value={pending} badge="Waiting" badgeColor="orange" />
        <StatCard label="Suspended" value={suspended} badge="Active" badgeColor="red" />
        <StatCard label="Total" value={allArtists.length} badge="Active" badgeColor="green" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 border-b border-gray-100">
          <SearchBar value={searchQuery} onChange={v => dispatch(setSearchQuery(v))} placeholder="Search artist..." />
          <div className="overflow-x-auto w-full sm:w-auto">
            <FilterTabs tabs={filterTabs} active={filter} onChange={v => dispatch(setFilter(v))} />
          </div>
        </div>

        {loading && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-header text-left">Artist</th>
                  <th className="table-header text-left">Category</th>
                  <th className="table-header text-left hidden md:table-cell">Location</th>
                  <th className="table-header text-left hidden md:table-cell">Bookings</th>
                  <th className="table-header text-left">Rating</th>
                  <th className="table-header text-left">Status</th>
                  <th className="table-header text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {[1,2,3,4,5].map(i => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="table-cell"><div className="flex items-center gap-2 md:gap-3"><div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-gray-100 animate-pulse shrink-0" /><div><div className="h-4 bg-gray-100 rounded w-24 animate-pulse mb-1" /><div className="h-3 bg-gray-100 rounded w-16 animate-pulse hidden sm:block" /></div></div></td>
                    <td className="table-cell"><div className="h-4 bg-gray-100 rounded w-16 animate-pulse" /></td>
                    <td className="table-cell hidden md:table-cell"><div className="h-4 bg-gray-100 rounded w-20 animate-pulse" /></td>
                    <td className="table-cell hidden md:table-cell"><div className="h-4 bg-gray-100 rounded w-8 animate-pulse" /></td>
                    <td className="table-cell"><div className="h-4 bg-gray-100 rounded w-8 animate-pulse" /></td>
                    <td className="table-cell"><div className="h-6 bg-gray-100 rounded w-16 animate-pulse" /></td>
                    <td className="table-cell"><div className="flex items-center gap-1 md:gap-2"><div className="w-7 h-7 rounded bg-gray-100 animate-pulse" /><div className="w-7 h-7 rounded bg-gray-100 animate-pulse" /><div className="w-7 h-7 rounded bg-gray-100 animate-pulse" /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {error && !loading && (
          <div className="text-center py-12 text-red-400 text-sm">{error}</div>
        )}

        {!loading && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-header text-left">Artist</th>
                  <th className="table-header text-left">Category</th>
                  <th className="table-header text-left hidden md:table-cell">Location</th>
                  <th className="table-header text-left hidden md:table-cell">Bookings</th>
                  <th className="table-header text-left">Rating</th>
                  <th className="table-header text-left">Status</th>
                  <th className="table-header text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                      No artists found.
                    </td>
                  </tr>
                ) : (
                  filtered.map(artist => (
                    <tr key={artist.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center gap-2 md:gap-3">
                          <img src={artist.avatar} alt="" className="w-8 h-8 md:w-9 md:h-9 rounded-full object-cover shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 text-sm truncate">{artist.name}</p>
                            <p className="text-xs text-gray-400 truncate hidden sm:block">{artist.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell text-gray-500 text-sm">{artist.category}</td>
                      <td className="table-cell text-gray-500 text-sm hidden md:table-cell">{artist.location}</td>
                      <td className="table-cell text-gray-700 hidden md:table-cell">{artist.bookings}</td>
                      <td className="table-cell">
                        <span className="flex items-center gap-1">
                          <span className="text-yellow-400">★</span>
                          <span className="font-medium text-gray-700 text-sm">{artist.rating}</span>
                        </span>
                      </td>
                      <td className="table-cell"><StatusBadge status={artist.status} /></td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 md:gap-2">
                          {artist.status !== 'verified' && (
                            <button 
                              onClick={() => handleVerify(artist, 'approved')} 
                              className="p-1.5 text-gray-400 hover:text-green-600 transition-colors rounded-lg hover:bg-green-50"
                              title="Approve Artist"
                            >
                              <Check size={16} />
                            </button>
                          )}
                          
                          {artist.status !== 'suspended' && (
                            <button 
                              onClick={() => handleVerify(artist, 'rejected')} 
                              className="p-1.5 text-gray-400 hover:text-orange-600 transition-colors rounded-lg hover:bg-orange-50"
                              title="Reject Artist"
                            >
                              <X size={16} />
                            </button>
                          )}

                          {/* Approve the registration fee (payment) — mirrors the
                              document check mark. Both must be right to go live.
                              Shown until the fee is approved so the admin can always
                              act; the backend explains if there's no payment yet. */}
                          {artist.paymentStatus !== 'approved' && (
                            <button
                              onClick={() => handleApprovePayment(artist)}
                              className="p-1.5 text-gray-400 hover:text-emerald-600 transition-colors rounded-lg hover:bg-emerald-50"
                              title="Approve Registration Fee Payment"
                            >
                              <BadgeDollarSign size={16} />
                            </button>
                          )}

                          <button 
                            onClick={() => handleViewBank(artist)} 
                            className="relative p-1.5 text-gray-400 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
                            title="View Bank Details & Payment Status"
                          >
                            <Landmark size={16} />
                            {/* Same check mark for docs + payment: green once the fee is paid. */}
                            <span
                              className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                                artist.paymentStatus === 'approved' || artist.paymentStatus === 'paid'
                                  ? 'bg-green-500'
                                  : artist.paymentStatus === 'rejected'
                                    ? 'bg-red-500'
                                    : 'bg-amber-400'
                              }`}
                              title={
                                artist.paymentStatus === 'approved' || artist.paymentStatus === 'paid'
                                  ? 'Registration fee paid'
                                  : artist.paymentStatus === 'rejected'
                                    ? 'Payment rejected'
                                    : 'Registration fee not paid'
                              }
                            />
                          </button>

                          <button 
                            onClick={() => { setSelectedArtist(artist); setModal('delete'); }} 
                            className="p-1.5 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                            title="Delete Artist"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="px-4 py-3 text-xs text-gray-400">
            Showing {filtered.length} of {allArtists.length} artists
          </div>
        )}
      </div>

      {modal && modalConfig[modal] && (
        <ConfirmModal 
          open={true} 
          {...modalConfig[modal]} 
          onCancel={() => { setModal(null); setSelectedArtist(null); }} 
        />
      )}

      <BankDetailsModal
        open={bankModalOpen}
        artist={selectedArtist}
        bankDetails={bankDetails}
        payment={payment}
        loading={loadingBank}
        onClose={() => { setBankModalOpen(false); setSelectedArtist(null); setBankDetails(null); setPayment(null) }}
        onReviewPayment={() => {
          setBankModalOpen(false)
          navigate('/admin/artist-payments')
        }}
      />
    </div>
  )
}

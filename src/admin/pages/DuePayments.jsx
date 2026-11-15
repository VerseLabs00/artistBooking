import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getDuePaymentsApi } from '../api/bookingsApi'
import PageHeader from '../components/common/PageHeader'
import SearchBar from '../components/common/SearchBar'
import { AlertCircle, Clock, Users, Banknote, RefreshCw, CheckCircle } from 'lucide-react'

const statusStyles = {
  unpaid:   'bg-red-100 text-red-700 border-red-200',
  pending:  'bg-amber-100 text-amber-700 border-amber-200',
  rejected: 'bg-red-100 text-red-700 border-red-200',
  failed:   'bg-red-100 text-red-700 border-red-200',
}

const statusLabels = {
  unpaid:   'Not paid',
  pending:  'Payment pending',
  rejected: 'Payment rejected',
  failed:   'Payment failed',
}

export default function DuePayments() {
  const navigate = useNavigate()
  const [artists, setArtists] = useState([])
  const [totalDue, setTotalDue] = useState(0)
  const [fee, setFee] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = useCallback(async (q = '') => {
    setLoading(true)
    try {
      const { data } = await getDuePaymentsApi(q ? { search: q } : {})
      setArtists(data.artists ?? [])
      setTotalDue(data.total_due ?? 0)
      setFee(data.fee ?? 0)
    } catch {
      toast.error('Failed to load due payments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSearch = (v) => {
    setSearch(v)
    load(v)
  }

  const unpaidCount = artists.filter(a => a.payment_status === 'unpaid').length
  const pendingCount = artists.filter(a => a.payment_status === 'pending').length

  const statCards = [
    { label: 'Total Due',        value: `LKR ${totalDue.toLocaleString()}`, icon: <Banknote size={20} />,   color: 'text-primary' },
    { label: 'Artists Owing',    value: artists.length,                    icon: <Users size={20} />,      color: 'text-red-500' },
    { label: 'Awaiting Payment', value: pendingCount,                      icon: <Clock size={20} />,      color: 'text-amber-500' },
  ]

  return (
    <div>
      <PageHeader
        title="Due Payments"
        subtitle="Artists who still need to pay their registration fee to the site."
        action={
          <button
            onClick={() => load(search)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        {statCards.map(c => (
          <div key={c.label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-4">
            <div className={`${c.color} bg-gray-50 rounded-xl p-2.5`}>{c.icon}</div>
            <div>
              <p className="text-xs text-gray-400">{c.label}</p>
              <p className={`text-xl font-extrabold ${c.color}`}>{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 border-b border-gray-100">
          <SearchBar
            value={search}
            onChange={handleSearch}
            placeholder="Search artist by name or email..."
          />
          <span className="text-xs text-gray-400 sm:ml-auto">
            Registration fee: LKR {fee.toLocaleString()}
          </span>
        </div>

        {loading ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-header text-left">Artist</th>
                  <th className="table-header text-left hidden md:table-cell">Category</th>
                  <th className="table-header text-left">Payment Status</th>
                  <th className="table-header text-left">Amount Due</th>
                  <th className="table-header text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="table-cell"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse" /><div className="h-4 bg-gray-100 rounded w-24 animate-pulse" /></div></td>
                    <td className="table-cell hidden md:table-cell"><div className="h-4 bg-gray-100 rounded w-16 animate-pulse" /></td>
                    <td className="table-cell"><div className="h-5 bg-gray-100 rounded w-24 animate-pulse" /></td>
                    <td className="table-cell"><div className="h-4 bg-gray-100 rounded w-20 animate-pulse" /></td>
                    <td className="table-cell"><div className="h-8 bg-gray-100 rounded w-20 animate-pulse" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : artists.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">
            <CheckCircle size={32} className="mx-auto mb-3 text-green-300" />
            Every artist has paid their registration fee. 🎉
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-header text-left">Artist</th>
                  <th className="table-header text-left hidden md:table-cell">Category</th>
                  <th className="table-header text-left">Payment Status</th>
                  <th className="table-header text-left">Amount Due</th>
                  <th className="table-header text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {artists.map(artist => (
                  <tr key={artist.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <img src={artist.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate max-w-[120px] md:max-w-none">{artist.name}</p>
                          <p className="text-[10px] text-gray-400 truncate max-w-[120px] md:max-w-none">{artist.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell text-sm text-gray-500 hidden md:table-cell">{artist.category}</td>
                    <td className="table-cell">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusStyles[artist.payment_status] || statusStyles.unpaid}`}>
                        <AlertCircle size={9} />
                        {statusLabels[artist.payment_status] || artist.payment_status}
                      </span>
                    </td>
                    <td className="table-cell">
                      <p className="text-sm font-extrabold text-primary">LKR {Number(artist.amount_due).toLocaleString()}</p>
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => navigate(`/artists/${artist.id}`)}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        View Artist →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-4 py-3 text-xs text-gray-400">
              {artists.length} artist{artists.length !== 1 ? 's' : ''} owe the site · {unpaidCount} never paid
            </div>
          </div>
        )}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-700 mt-5">
        <strong>How this works:</strong> Artists must pay a one-time registration fee to go live.
        This list shows every artist who has <strong>not</strong> completed that payment yet. Once an artist
        pays and the fee is approved, they move to <strong>Artist Payments</strong>.
      </div>
    </div>
  )
}
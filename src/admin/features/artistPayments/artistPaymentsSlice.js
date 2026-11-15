import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
  getArtistPaymentsApi,
  approveArtistPaymentApi,
  rejectArtistPaymentApi,
} from '../../api/artistPaymentsApi'

const initialState = {
  list: [],
  filter: 'paid', // paid | approved | rejected | all
  loading: false,
  error: null,
  pagination: null,
}

function normalisePayment(p) {
  const artist = p.artist_profile || p.artistProfile || {}
  const user = p.user || {}
  return {
    ...p,
    id: p.id,
    artistName: artist.stage_name || artist.full_name || user.name || '—',
    email: user.email || '—',
    avatar: user.avatar_url || artist.avatar_url || `https://i.pravatar.cc/80?u=${user.id || p.id}`,
    amount: parseFloat(p.amount ?? 0),
    currency: p.currency || 'LKR',
    status: p.status || 'pending',
    order_id: p.order_id,
    paidAt: p.paid_at,
    createdAt: p.created_at,
  }
}

export const fetchArtistPayments = createAsyncThunk(
  'artistPayments/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await getArtistPaymentsApi(params)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load artist payments')
    }
  }
)

export const approveArtistPayment = createAsyncThunk(
  'artistPayments/approve',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await approveArtistPaymentApi(id)
      return data.payment || { id, status: 'approved' }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Approval failed')
    }
  }
)

export const rejectArtistPayment = createAsyncThunk(
  'artistPayments/reject',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await rejectArtistPaymentApi(id)
      return data.payment || { id, status: 'rejected' }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Rejection failed')
    }
  }
)

const artistPaymentsSlice = createSlice({
  name: 'artistPayments',
  initialState,
  reducers: {
    setFilter(state, action) {
      state.filter = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchArtistPayments.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchArtistPayments.fulfilled, (state, { payload }) => {
        state.loading = false
        const raw = Array.isArray(payload) ? payload : (payload.data ?? [])
        state.list = raw.map(normalisePayment)
        state.pagination = {
          current_page: payload.current_page ?? 1,
          last_page: payload.last_page ?? 1,
          total: payload.total ?? raw.length,
        }
      })
      .addCase(fetchArtistPayments.rejected, (state, { payload }) => {
        state.loading = false
        state.error = payload
      })
      .addCase(approveArtistPayment.fulfilled, (state, { payload }) => {
        const updated = normalisePayment(payload)
        const idx = state.list.findIndex(p => p.id === updated.id)
        if (idx !== -1) state.list[idx] = { ...state.list[idx], ...updated }
      })
      .addCase(rejectArtistPayment.fulfilled, (state, { payload }) => {
        const updated = normalisePayment(payload)
        const idx = state.list.findIndex(p => p.id === updated.id)
        if (idx !== -1) state.list[idx] = { ...state.list[idx], ...updated }
      })
  },
})

export const { setFilter } = artistPaymentsSlice.actions

export const selectPendingPayments = (state) =>
  state.artistPayments.list.filter(p => p.status === 'paid')

export default artistPaymentsSlice.reducer
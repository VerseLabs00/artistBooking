import api from './axios'

// GET /api/admin/artist-payments?status=&per_page=
export const getArtistPaymentsApi = (params = {}) =>
  api.get('/admin/artist-payments', { params })

// POST /api/admin/artist-payments/:id/approve
export const approveArtistPaymentApi = (id) =>
  api.post(`/admin/artist-payments/${id}/approve`)

// POST /api/admin/artist-payments/:id/reject
export const rejectArtistPaymentApi = (id) =>
  api.post(`/admin/artist-payments/${id}/reject`)
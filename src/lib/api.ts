import type {
  AiStatus,
  Analysis,
  ApiError,
  Board,
  BraidColor,
  CustomLook,
  Hairstyle,
  MeResponse,
  Preferences,
  Preview,
  SavedItem,
} from './types.ts'

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  const res = await fetch(path, { credentials: 'include', ...init, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const error = new Error((data as { error?: string }).error || 'Something went wrong.') as ApiError
    error.code = (data as { code?: string }).code
    error.status = res.status
    throw error
  }
  return data as T
}

const post = (body: unknown) => ({ method: 'POST', body: JSON.stringify(body) })

export const api = {
  me: () => request<MeResponse>('/api/me'),
  signup: (email: string, password: string) => request<MeResponse>('/api/auth/signup', post({ email, password })),
  login: (email: string, password: string) => request<MeResponse>('/api/auth/login', post({ email, password })),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  savePreferences: (prefs: Preferences) =>
    request<{ preferences: Preferences }>('/api/preferences', { method: 'PUT', body: JSON.stringify(prefs) }),
  updateProfile: (displayName: string) =>
    request<{ displayName: string }>('/api/profile', { method: 'PUT', body: JSON.stringify({ displayName }) }),
  consent: () => request<{ consentAt: string }>('/api/consent', post({ consent: true })),

  aiStatus: () => request<AiStatus>('/api/ai/status'),

  categories: () => request<{ categories: { id: string; name: string; image: string; blurb: string }[] }>('/api/categories'),
  hairstyles: (params?: { q?: string; category?: string }) => {
    const search = new URLSearchParams()
    if (params?.q) search.set('q', params.q)
    if (params?.category) search.set('category', params.category)
    const qs = search.toString()
    return request<{ hairstyles: Hairstyle[] }>(`/api/hairstyles${qs ? `?${qs}` : ''}`)
  },
  colors: () => request<{ colors: BraidColor[] }>('/api/colors'),
  addColor: (color: { code: string; name: string; hex: string; family: string }) =>
    request<{ color: BraidColor }>('/api/colors', post(color)),

  analyses: () => request<{ analyses: Analysis[] }>('/api/analyses'),
  createAnalysis: (payload: { image?: string; consent?: boolean; manualFaceShape?: string }) =>
    request<{ analysis: Analysis }>('/api/analyses', post(payload)),
  correctAnalysis: (id: string, faceShape: string) =>
    request<{ analysis: Analysis }>(`/api/analyses/${id}`, { method: 'PATCH', body: JSON.stringify({ faceShape }) }),
  deleteAnalysis: (id: string) => request<{ ok: boolean }>(`/api/analyses/${id}`, { method: 'DELETE' }),

  saved: () => request<{ saved: SavedItem[] }>('/api/saved'),
  save: (hairstyleId: string) => request<{ ok: boolean }>('/api/saved', post({ hairstyleId })),
  unsave: (hairstyleId: string) => request<{ ok: boolean }>(`/api/saved/${hairstyleId}`, { method: 'DELETE' }),

  boards: () => request<{ boards: Board[] }>('/api/boards'),
  createBoard: (name: string) => request<{ board: Board }>('/api/boards', post({ name })),
  deleteBoard: (id: string) => request<{ ok: boolean }>(`/api/boards/${id}`, { method: 'DELETE' }),
  addToBoard: (boardId: string, hairstyleId: string) =>
    request<{ ok: boolean }>(`/api/boards/${boardId}/items`, post({ hairstyleId })),
  removeFromBoard: (boardId: string, hairstyleId: string) =>
    request<{ ok: boolean }>(`/api/boards/${boardId}/items/${hairstyleId}`, { method: 'DELETE' }),

  previews: () => request<{ previews: Preview[] }>('/api/previews'),
  createPreview: (look: Pick<CustomLook, 'hairstyleId' | 'colors' | 'length' | 'thickness'> & { analysisId: string }) =>
    request<{ preview: Preview }>('/api/previews', post(look)),
  deletePreview: (id: string) => request<{ ok: boolean }>(`/api/previews/${id}`, { method: 'DELETE' }),

  deleteAllPhotos: () => request<{ ok: boolean }>('/api/account/photos', { method: 'DELETE' }),
  deleteAccount: () => request<{ ok: boolean }>('/api/account', { method: 'DELETE' }),
}

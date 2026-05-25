import { useEffect, useState } from 'react'
import api from '../lib/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import { User, Save } from 'lucide-react'

export default function ProfilePage() {
  const { user, fetchProfile } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ first_name: '', last_name: '', username: '', bio: '' })

  useEffect(() => {
    api.get('/auth/profile/').then(({ data }) => {
      setForm({ first_name: data.first_name || '', last_name: data.last_name || '', username: data.username || '', bio: data.bio || '' })
    })
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.patch('/auth/profile/', form)
      await fetchProfile()
      toast.success('Profil mis à jour !')
    } catch {
      toast.error('Erreur lors de la mise à jour')
    } finally {
      setLoading(false)
    }
  }

  const roleLabels = { admin: 'Administrateur', teacher: 'Enseignant', student: 'Étudiant' }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-800">Mon profil</h1>

      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center font-display font-bold text-2xl text-primary-700">
            {user?.fullName?.[0] || user?.email?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="font-semibold text-slate-800">{user?.fullName || user?.email}</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="badge bg-primary-100 text-primary-700 text-xs mt-1">
              {roleLabels[user?.role]}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Prénom</label>
              <input className="input" value={form.first_name} onChange={e => set('first_name', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Nom</label>
              <input className="input" value={form.last_name} onChange={e => set('last_name', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nom d'utilisateur</label>
            <input className="input" value={form.username} onChange={e => set('username', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio</label>
            <textarea className="input resize-y" rows={3} value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="Parlez-nous de vous..." />
          </div>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            <Save size={16} /> {loading ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </form>
      </div>
    </div>
  )
}

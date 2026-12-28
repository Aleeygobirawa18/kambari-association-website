
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import ExecutivesManager from './ExecutivesManager'
import GalleryManager from './GalleryManager'
import MembershipManager from './MembershipManager'
import NewsManager from './NewsManager'
import EventsManager from './src/EventsManager'
import HomepageManager from './HomepageManager'
import DocumentsManager from './DocumentsManager'

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [email, setEmail] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function checkAdmin() {
      try {
        const { data: { user }, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError

        if (!user) {
          setLoading(false)
          return
        }

        setEmail(user.email || '')

        const { data, error } = await supabase.rpc('is_admin')

        if (error) throw error

        setIsAdmin(data === true)
      } catch (error) {
        console.error('Admin access check failed:', error)
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Unable to verify administrator access.'
        )
        setIsAdmin(false)
      } finally {
        setLoading(false)
      }
    }

    checkAdmin()
  }, [])

  async function logout() {
    await supabase.auth.signOut()
    window.location.href = '/admin'
  }

  if (loading) {
    return <p>Checking administrator access...</p>
  }

  if (!isAdmin) {
    return (
      <main style={{ padding: 40, textAlign: 'center' }}>
        <h1>Access denied</h1>
        <p>You are not authorised to access this dashboard.</p>
        {errorMessage && (
          <p style={{ color: 'red' }}>{errorMessage}</p>
        )}
        <button onClick={logout}>Sign out</button>
      </main>
    )
  }

  return (
    <main style={{ maxWidth: 1100, margin: '40px auto', padding: 24 }}>
      <h1>Kambari Admin Dashboard</h1>
      <p>Welcome, {email}</p>

      <button onClick={logout}>Sign out</button>

      <hr />

      <h2>Website Management</h2>
      <p>Manage the Association of Kambari Tribe website content.</p>

      <ExecutivesManager />
      <hr />

      <GalleryManager />
      <hr />

      <MembershipManager />
      <hr />

      <NewsManager />
      <hr />

      <EventsManager />
      <hr />

      <HomepageManager />
      <hr />

      <DocumentsManager />
    </main>
  )
}

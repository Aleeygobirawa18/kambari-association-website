
import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase';

type Executive = {
  id: string
  full_name: string
  position: string
  bio: string | null
  image_url: string | null
  display_order: number
  is_active: boolean
  created_at: string
}

export default function ExecutivesManager() {
  const [executives, setExecutives] = useState<Executive[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [fullName, setFullName] = useState('')
  const [position, setPosition] = useState('')
  const [bio, setBio] = useState('')
  const [displayOrder, setDisplayOrder] = useState('1')
  const [image, setImage] = useState<File | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  async function loadExecutives() {
    const { data, error } = await supabase
      .from('executives')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setExecutives(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadExecutives()
  }, [])

  function resetForm() {
    setFullName('')
    setPosition('')
    setBio('')
    setDisplayOrder('1')
    setImage(null)
    setEditingId(null)

    const fileInput = document.getElementById(
      'executive-image'
    ) as HTMLInputElement | null

    if (fileInput) fileInput.value = ''
  }

  function editExecutive(person: Executive) {
    setEditingId(person.id)
    setFullName(person.full_name)
    setPosition(person.position)
    setBio(person.bio || '')
    setDisplayOrder(String(person.display_order))
    setImage(null)
    setError('')
    setMessage('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  async function deleteExecutive(person: Executive) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${person.full_name}? This action cannot be undone.`
  )

  if (!confirmed) return

  setError('')
  setMessage('')

  const { error: deleteError } = await supabase
    .from('executives')
    .delete()
    .eq('id', person.id)

  if (deleteError) {
    setError(deleteError.message)
    return
  }

  setMessage(`${person.full_name} deleted successfully.`)
  await loadExecutives()
}

  async function saveExecutive(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (saving) return

    setSaving(true)
    setError('')
    setMessage('')

    try {
      let imageUrl: string | null = null

      // Upload a photograph only when a new one is selected.
      if (image) {
        const filePath = `executives/${Date.now()}-${image.name.replace(
          /[^a-zA-Z0-9._-]/g,
          '-'
        )}`

        const { error: uploadError } = await supabase.storage
          .from('kambari-media')
          .upload(filePath, image)

        if (uploadError) throw uploadError

        const { data } = supabase.storage
          .from('kambari-media')
          .getPublicUrl(filePath)

        imageUrl = data.publicUrl
      }

      if (editingId) {
        // UPDATE the existing executive using its unique database ID.
        const updateData: {
          full_name: string
          position: string
          bio: string | null
          display_order: number
          image_url?: string
        } = {
          full_name: fullName.trim(),
          position: position.trim(),
          bio: bio.trim() || null,
          display_order: Number(displayOrder)
        }

        if (imageUrl) {
          updateData.image_url = imageUrl
        }

        const { data, error: updateError } = await supabase
          .from('executives')
          .update(updateData)
          .eq('id', editingId)
          .select('id')

        if (updateError) throw updateError

        if (!data || data.length === 0) {
          throw new Error(
            'No executive was updated. Please check administrator permissions.'
          )
        }

        setMessage('Executive updated successfully.')
      } else {
        // INSERT a new executive only when not in editing mode.
        const { error: insertError } = await supabase
          .from('executives')
          .insert({
            full_name: fullName.trim(),
            position: position.trim(),
            bio: bio.trim() || null,
            image_url: imageUrl,
            display_order: Number(displayOrder),
            is_active: true
          })

        if (insertError) throw insertError

        setMessage('Executive added successfully.')
      }

      resetForm()
      await loadExecutives()
    } catch (err) {
      const errorMessage =
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Something went wrong.'

      setError(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Loading executives...</p>

  return (
    <section style={{ marginTop: 30 }}>
      <h2>Manage Executives</h2>
      <p>Add, edit and view the association's executives.</p>

      <form
        onSubmit={saveExecutive}
        style={{
          border: '1px solid #ddd',
          borderRadius: 10,
          padding: 20,
          marginTop: 20,
          maxWidth: 600
        }}
      >
        <h3>
          {editingId ? 'Edit Executive' : 'Add New Executive'}
        </h3>

        <label>Full Name</label>
        <input
          type="text"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          required
          style={{
            width: '100%',
            padding: 10,
            margin: '8px 0 16px'
          }}
        />

        <label>Position</label>
        <input
          type="text"
          value={position}
          onChange={e => setPosition(e.target.value)}
          required
          style={{
            width: '100%',
            padding: 10,
            margin: '8px 0 16px'
          }}
        />

        <label>Biography</label>
        <textarea
          value={bio}
          onChange={e => setBio(e.target.value)}
          rows={4}
          style={{
            width: '100%',
            padding: 10,
            margin: '8px 0 16px'
          }}
        />

        <label>Display Order</label>
        <input
          type="number"
          min="1"
          value={displayOrder}
          onChange={e => setDisplayOrder(e.target.value)}
          required
          style={{
            width: '100%',
            padding: 10,
            margin: '8px 0 16px'
          }}
        />

        <label>Executive Photograph</label>
        <input
          id="executive-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={e => setImage(e.target.files?.[0] || null)}
          style={{
            display: 'block',
            margin: '8px 0 20px'
          }}
        />

        <button type="submit" disabled={saving}>
          {saving
            ? 'Saving...'
            : editingId
              ? 'Update Executive'
              : 'Add Executive'}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            disabled={saving}
            style={{ marginLeft: 10 }}
          >
            Cancel Editing
          </button>
        )}

        {message && (
          <p style={{ color: 'green' }}>{message}</p>
        )}

        {error && (
          <p style={{ color: 'red' }}>Error: {error}</p>
        )}
      </form>

      <h3 style={{ marginTop: 30 }}>Registered Executives</h3>

      {executives.length === 0 ? (
        <p>No executives have been added yet.</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 20
          }}
        >
          {executives.map(person => (
            <article
              key={person.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: 10,
                padding: 20
              }}
            >
              {person.image_url && (
                <img
                  src={person.image_url}
                  alt={person.full_name}
                  style={{
                    width: '100%',
                    height: 180,
                    objectFit: 'contain',
                    backgroundColor: '#f5f5f5',
                    borderRadius: 8
                  }}
                />
              )}

              <h3>{person.full_name}</h3>
              <p>{person.position}</p>
              <p>{person.is_active ? 'Active' : 'Inactive'}</p>

              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
  <button
    type="button"
    onClick={() => editExecutive(person)}
  >
    Edit Executive
  </button>

  <button
    type="button"
    onClick={() => deleteExecutive(person)}
    style={{
      backgroundColor: '#dc2626',
      color: '#fff',
      border: 'none',
      padding: '8px 12px',
      borderRadius: 5,
      cursor: 'pointer'
    }}
  >
    Delete
  </button>
</div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

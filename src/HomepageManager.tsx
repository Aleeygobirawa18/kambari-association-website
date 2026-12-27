
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

type HomepageContent = {
  hero_eyebrow: string
  hero_title: string
  hero_description: string
  heritage_title: string
  heritage_description: string
  chapter_title: string
  chapter_description: string
  involvement_title: string
  involvement_description: string
}

const defaultContent: HomepageContent = {
  hero_eyebrow: 'Association of Kambari Tribe · Kano State Chapter',
  hero_title: 'Kambari heritage. Alive in Kano.',
  hero_description: 'We bring Kambari people in Kano State together to keep our languages and traditions alive and support each other.',
  heritage_title: 'Stories in the chapter crest.',
  heritage_description: 'A thatched roof, a shade tree and traditional objects share a place on our crest. Explore the music, languages and everyday objects that carry Kambari traditions forward.',
  chapter_title: 'Hand to hand.',
  chapter_description: 'Our chapter is a place to meet, share traditions and contribute to community life.',
  involvement_title: 'Be part of the community.',
  involvement_description: 'Apply to join the chapter or sign in to the private Community.'
}

export default function HomepageManager() {
  const [content, setContent] = useState<HomepageContent>(defaultContent)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadContent() {
      try {
        const { data, error } = await supabase
          .from('homepage_content')
          .select('content')
          .eq('id', 1)
          .single()

        if (error) throw error

        if (data?.content) {
          setContent({
            ...defaultContent,
            ...data.content
          })
        }
      } catch (error) {
        console.error('Homepage content loading error:', error)
        setMessage('Could not load homepage content.')
      } finally {
        setLoading(false)
      }
    }

    loadContent()
  }, [])

  function updateField(
    field: keyof HomepageContent,
    value: string
  ) {
    setContent(previous => ({
      ...previous,
      [field]: value
    }))
  }

  async function saveContent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const { error } = await supabase
        .from('homepage_content')
        .upsert({
          id: 1,
          content,
          updated_at: new Date().toISOString()
        })

      if (error) throw error

      setMessage('Homepage content saved successfully.')
    } catch (error) {
      console.error('Homepage save error:', error)
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to save homepage content.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p>Loading homepage content...</p>
  }

  return (
    <section style={{ marginTop: 40 }}>
      <h2>Homepage Management</h2>
      <p>Edit the text displayed on your public homepage.</p>

      <form onSubmit={saveContent}>
        <h3>Hero Section</h3>

        <label>Eyebrow Text</label>
        <input
          style={fieldStyle}
          value={content.hero_eyebrow}
          onChange={e => updateField('hero_eyebrow', e.target.value)}
        />

        <label>Main Heading</label>
        <input
          style={fieldStyle}
          value={content.hero_title}
          onChange={e => updateField('hero_title', e.target.value)}
        />

        <label>Introduction</label>
        <textarea
          style={fieldStyle}
          rows={3}
          value={content.hero_description}
          onChange={e => updateField('hero_description', e.target.value)}
        />

        <hr />

        <h3>Our Heritage Section</h3>

        <label>Heading</label>
        <input
          style={fieldStyle}
          value={content.heritage_title}
          onChange={e => updateField('heritage_title', e.target.value)}
        />

        <label>Description</label>
        <textarea
          style={fieldStyle}
          rows={3}
          value={content.heritage_description}
          onChange={e => updateField('heritage_description', e.target.value)}
        />

        <hr />

        <h3>Chapter Life Section</h3>

        <label>Heading</label>
        <input
          style={fieldStyle}
          value={content.chapter_title}
          onChange={e => updateField('chapter_title', e.target.value)}
        />

        <label>Description</label>
        <textarea
          style={fieldStyle}
          rows={3}
          value={content.chapter_description}
          onChange={e => updateField('chapter_description', e.target.value)}
        />

        <hr />

        <h3>Get Involved Section</h3>

        <label>Heading</label>
        <input
          style={fieldStyle}
          value={content.involvement_title}
          onChange={e => updateField('involvement_title', e.target.value)}
        />

        <label>Description</label>
        <textarea
          style={fieldStyle}
          rows={3}
          value={content.involvement_description}
          onChange={e => updateField('involvement_description', e.target.value)}
        />

        <button
          type="submit"
          disabled={saving}
          style={{
            padding: '12px 24px',
            marginTop: 20,
            background: '#8a642d',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer'
          }}
        >
          {saving ? 'Saving...' : 'Save Homepage Content'}
        </button>

        {message && (
          <p role="status" style={{ marginTop: 15 }}>
            {message}
          </p>
        )}
      </form>
    </section>
  )
}

const fieldStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  maxWidth: 700,
  padding: 12,
  marginTop: 8,
  marginBottom: 18,
  border: '1px solid #ccc',
  borderRadius: 6,
  font: 'inherit'
}

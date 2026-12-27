
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';

type EventItem = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  start_at: string | null;
  end_at: string | null;
  image_url: string | null;
  is_published: boolean;
  created_at: string;
};

export default function EventsManager() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    setFetching(true);

    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_at', { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setEvents(data || []);
      setError('');
    }

    setFetching(false);
  }

  function resetForm() {
    setTitle('');
    setDescription('');
    setLocation('');
    setStartAt('');
    setEndAt('');
    setImage(null);
    setEditingId(null);
    setCurrentImage('');
  }

  function editEvent(event: EventItem) {
    setEditingId(event.id);
    setTitle(event.title);
    setDescription(event.description || '');
    setLocation(event.location || '');
    setStartAt(event.start_at ? event.start_at.slice(0, 16) : '');
    setEndAt(event.end_at ? event.end_at.slice(0, 16) : '');
    setCurrentImage(event.image_url || '');
    setImage(null);
    setMessage('');
    setError('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) {
      setError('Please enter an event title.');
      return;
    }

    setLoading(true);
    setMessage('');
    setError('');

    try {
      let imageUrl = currentImage;

      if (image) {
        const safeName = image.name.replace(/[^a-zA-Z0-9.-]/g, '-');
        const filePath = `events/${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from('kambari-media')
          .upload(filePath, image);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('kambari-media')
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      }

      const eventData = {
        title: title.trim(),
        description: description.trim() || null,
        location: location.trim() || null,
        start_at: startAt ? new Date(startAt).toISOString() : null,
        end_at: endAt ? new Date(endAt).toISOString() : null,
        image_url: imageUrl || null,
      };

      if (editingId) {
        const { error: updateError } = await supabase
          .from('events')
          .update(eventData)
          .eq('id', editingId);

        if (updateError) throw updateError;

        setMessage('Event updated successfully.');
      } else {
        const { error: insertError } = await supabase
          .from('events')
          .insert({
            ...eventData,
            is_published: false,
          });

        if (insertError) throw insertError;

        setMessage('Event added successfully. It is currently unpublished.');
      }

      resetForm();
      await loadEvents();
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function togglePublish(event: EventItem) {
    setMessage('');
    setError('');

    const { error } = await supabase
      .from('events')
      .update({ is_published: !event.is_published })
      .eq('id', event.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      event.is_published
        ? 'Event unpublished successfully.'
        : 'Event published successfully.'
    );

    await loadEvents();
  }

  async function deleteEvent(event: EventItem) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.title}"?`
    );

    if (!confirmed) return;

    setMessage('');
    setError('');

    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', event.id);

    if (error) {
      setError(error.message);
      return;
    }

    if (editingId === event.id) resetForm();

    setMessage('Event deleted successfully.');
    await loadEvents();
  }

  return (
    <section className="admin-section">
      <h2>Events Management</h2>
      <p>Add, edit, publish and manage association events.</p>

      <h3>{editingId ? 'Edit Event' : 'Add New Event'}</h3>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="event-title">Event Title *</label>
          <input
            id="event-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Enter event title"
          />
        </div>

        <div>
          <label htmlFor="event-description">Description</label>
          <textarea
            id="event-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Describe the event"
          />
        </div>

        <div>
          <label htmlFor="event-location">Location</label>
          <input
            id="event-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter event location"
          />
        </div>

        <div>
          <label htmlFor="event-start">Event Start Date and Time</label>
          <input
            id="event-start"
            type="datetime-local"
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="event-end">Event End Date and Time</label>
          <input
            id="event-end"
            type="datetime-local"
            value={endAt}
            onChange={(e) => setEndAt(e.target.value)}
            min={startAt || undefined}
          />
        </div>

        <div>
          <label htmlFor="event-image">Event Photograph</label>
          <input
            id="event-image"
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
          />
          {currentImage && !image && (
            <p>Current photograph will be retained unless you select another.</p>
          )}
          {image && <p>Selected: {image.name}</p>}
        </div>

        <button type="submit" disabled={loading}>
          {loading
            ? 'Saving...'
            : editingId
              ? 'Update Event'
              : 'Add Event'}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel Editing
          </button>
        )}
      </form>

      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <hr />

      <h3>Existing Events</h3>

      {fetching && <p>Loading events...</p>}

      {!fetching && events.length === 0 && (
        <p>No events have been added yet.</p>
      )}

      <div className="two">
        {events.map((event) => (
          <article key={event.id}>
            {event.image_url && (
              <img
                src={event.image_url}
                alt={event.title}
                style={{
                  width: '100%',
                  height: '200px',
                  objectFit: 'cover',
                  borderRadius: '10px',
                }}
              />
            )}

            <h3>{event.title}</h3>
            <p>
              {event.start_at
                ? new Date(event.start_at).toLocaleString('en-GB')
                : 'Start date not specified'}
            </p>

            {event.end_at && (
              <p>
                Ends: {new Date(event.end_at).toLocaleString('en-GB')}
              </p>
            )}

            {event.location && <p>Location: {event.location}</p>}
            {event.description && <p>{event.description}</p>}

            <p>
              Status: {event.is_published ? 'Published' : 'Unpublished'}
            </p>

            <button type="button" onClick={() => editEvent(event)}>
              Edit
            </button>

            <button type="button" onClick={() => togglePublish(event)}>
              {event.is_published ? 'Unpublish' : 'Publish'}
            </button>

            <button type="button" onClick={() => deleteEvent(event)}>
              Delete
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

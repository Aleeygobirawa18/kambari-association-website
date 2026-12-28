import {useEffect,useState} from 'react';
import {Link,NavLink,Route,Routes,useLocation} from 'react-router-dom';
import {Menu,X,ArrowUpRight,ArrowRight,Mail,MapPin,LockKeyhole,Users,HeartHandshake,BookOpen,CalendarDays,Image as ImageIcon} from 'lucide-react';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';
import { supabase } from './supabase';
const address='No. 6, New Dr. Bello Street, Danbare, Kano, Kano State, Nigeria.',email='kambariassociation@gmail.com';
const nav=[['Our Culture','/culture'],['Leadership','/leadership'],['Membership','/membership'],['News & Events','/news'],['Gallery','/gallery'],['Donations','/donations'],['Members’ Portal','/portal'],['Downloads','/downloads'],['Contact Us','/contact']];
const pageTitles:Record<string,string>={'/':'Kambari Heritage. Alive in Kano.','/about':'About the Association','/culture':'Our Culture','/leadership':'Leadership','/membership':'Membership','/news':'News & Events','/gallery':'Heritage Gallery','/donations':'Donations','/portal':'Members’ Portal','/downloads':'Downloads','/contact':'Contact Us'};
function App(){const loc=useLocation(),[open,setOpen]=useState(false);useEffect(()=>{setOpen(false);document.title=`${pageTitles[loc.pathname]||'Association of Kambari Tribe'} | Association of Kambari Tribe, Kano State Chapter`;const site=(import.meta.env.VITE_SITE_URL||window.location.origin).replace(/\/$/,'');let c=document.querySelector('link[rel="canonical"]')||document.createElement('link');c.setAttribute('rel','canonical');c.setAttribute('href',site+loc.pathname);if(!c.parentNode)document.head.appendChild(c);window.scrollTo(0,0)},[loc]);if (loc.pathname.startsWith('/admin')) return <Routes><Route path="/admin" element={<AdminLogin/>}/><Route path="/admin/dashboard" element={<AdminDashboard/>}/></Routes>;return <><a className="skip" href="#main">Skip to content</a><header><Link className="brand" to="/"><img src="/images/kambari-association-logo.jpg" alt="Association of Kambari Tribe crest"/><span><b>Association of Kambari Tribe</b><small>Kano State Chapter</small></span></Link><button className="menubtn" onClick={()=>setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open?<X/>:<Menu/>} Menu</button><nav className={open?'nav open':'nav'} aria-label="Main navigation">{nav.map(([n,p])=><NavLink key={p} to={p}>{n}</NavLink>)}</nav></header><main id="main" tabIndex={-1}><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/culture" element={<Culture/>}/><Route path="/leadership" element={<Leadership/>}/><Route path="/membership" element={<Membership/>}/><Route path="/news" element={<News/>}/><Route path="/gallery" element={<Gallery/>}/><Route path="/donations" element={<Donations/>}/><Route path="/portal" element={<Portal/>}/><Route path="/downloads" element={<Downloads/>}/><Route path="/contact" element={<Contact/>}/><Route path="/admin" element={<AdminLogin/>}/><Route path="/admin/dashboard" element={<AdminDashboard/>}/><Route path="*" element={<Intro title="Page not found" body="Use the navigation to find the page you need."/>}/></Routes></main><Footer/></>}
function Intro({title,body,eyebrow}:{title:string,body?:string,eyebrow?:string}){return <section className="intro"><div className="wrap"><Link to="/" className="back">← Home</Link>{eyebrow&&<p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{body&&<p className="lead">{body}</p>}</div></section>}
function CTA({to,children}:{to:string,children:string}){return <Link className="textlink" to={to}>{children} <ArrowUpRight size={17}/></Link>}

function Home() {
  const [content, setContent] = useState({
    hero_eyebrow: 'Association of Kambari Tribe · Kano State Chapter',
    hero_title: 'Kambari heritage. Alive in Kano.',
    hero_description: 'We bring Kambari people in Kano State together to keep our languages and traditions alive and support each other.',
    heritage_title: 'Stories in the chapter crest.',
    heritage_description: 'A thatched roof, a shade tree and traditional objects share a place on our crest. Explore the music, languages and everyday objects that carry Kambari traditions forward.',
    chapter_title: 'Hand to hand.',
    chapter_description: 'Our chapter is a place to meet, share traditions and contribute to community life.',
    involvement_title: 'Be part of the community.',
    involvement_description: 'Apply to join the chapter or sign in to the private Community.'
  })

  useEffect(() => {
    async function loadHomepage() {
      const { data, error } = await supabase
        .from('homepage_content')
        .select('content')
        .eq('id', 1)
        .maybeSingle()

      if (error) {
        console.error('Homepage loading error:', error)
        return
      }

      if (data?.content) {
        setContent(previous => ({
          ...previous,
          ...data.content
        }))
      }
    }

    loadHomepage()
  }, [])

  const titleParts = content.hero_title.split('. ')

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">{content.hero_eyebrow}</p>
          <h1>
            {titleParts[0]}
            {titleParts.length > 1 && (
              <>
                <br />
                <em>{titleParts.slice(1).join('. ')}</em>
              </>
            )}
          </h1>
          <p className="lead">{content.hero_description}</p>
          <div className="actions">
            <Link className="btn gold" to="/culture">Explore our culture <ArrowUpRight/></Link>
            <Link className="btn outline" to="/membership">Join the chapter <ArrowUpRight/></Link>
          </div>
          <div className="values">Unity <i>•</i> Culture <i>•</i> Development <i>•</i> Global Awareness</div>
        </div>
        <div className="heroimg">
          <img src="/images/kambari-association-logo.jpg" alt="Official Kambari Association crest showing traditional cultural objects" fetchPriority="high"/>
        </div>
      </section>

      <section className="section cream">
        <div className="wrap split">
          <div>
            <p className="eyebrow">Our heritage</p>
            <h2>{content.heritage_title}</h2>
            <p>{content.heritage_description}</p>
            <CTA to="/culture">Explore music and dance</CTA>
          </div>
          <img className="crest" src="/images/kambari-association-logo.jpg" alt="Kambari chapter crest with a hut, tree, drum and woven objects" loading="lazy"/>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="center">
            <p className="eyebrow">Chapter life</p>
            <h2>{content.chapter_title}</h2>
            <p>{content.chapter_description}</p>
          </div>
          <div className="cards">
            <Card icon={<Users/>} title="About the chapter" body="Our purpose, priorities and values." to="/about"/>
            <Card icon={<CalendarDays/>} title="News & events" body="Chapter notices, meetings and programmes." to="/news"/>
            <Card icon={<HeartHandshake/>} title="Support our community" body="Education, welfare and cultural preservation." to="/donations"/>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap bandinner">
          <div>
            <p className="eyebrow">Get involved in Kano</p>
            <h2>{content.involvement_title}</h2>
            <p>{content.involvement_description}</p>
          </div>
          <div className="actions">
            <Link className="btn light" to="/membership">Apply for membership <ArrowUpRight/></Link>
            <Link className="btn outline" to="/portal">Members’ Portal <ArrowUpRight/></Link>
          </div>
        </div>
      </section>
    </>
  )
}

function Card({icon,title,body,to}:{icon:React.ReactNode,title:string,body:string,to:string}){return <Link className="card" to={to}><span className="icon">{icon}</span><h3>{title}</h3><p>{body}</p><b>Explore <ArrowRight size={16}/></b></Link>}
function About(){return <><Intro eyebrow="Kano State Chapter" title="About the association" body="We bring Kambari people living in Kano together to sustain our heritage and support our community."/><section className="section"><div className="wrap narrow"><p className="eyebrow">Kambari roots</p><h2>Kambari communities and roots.</h2><p>Kambari communities live in northwestern Nigeria, including around Kainji Lake. The Kambari Language Project documents language clusters associated with Salka, Agwara and Auna–Warra.</p><a className="textlink" href="https://kambari-language-project.org/" target="_blank" rel="noreferrer">Kambari Language Project <ArrowUpRight/></a><div className="two"><article><h3>Vision</h3><p>A united Kambari community in Kano that supports its people and passes its heritage on to the next generation.</p></article><article><h3>Mission</h3><p>Connect members, support welfare and education, and preserve Kambari languages and culture.</p></article></div><h2>What we work toward.</h2><p>Unity, culture, development and global awareness guide the chapter’s work.</p><div className="tags"> <span>Unity</span><span>Culture</span><span>Development</span><span>Global awareness</span></div><CTA to="/leadership">Meet the chapter</CTA>　<CTA to="/contact">Contact us</CTA></div></section></>}

function Culture() {
  return (
    <>
      <Intro
        eyebrow="Kambari heritage"
        title="Our culture"
        body="Explore the history, languages, music and traditions passed down through Kambari communities."
      />

      <section className="section">
        <div className="wrap narrow">
          <h2>History and cultural heritage.</h2>
          <p>
            Discover Kambari history, traditional practices,
            community life and cultural stories through the
            Kambari Photo-Speak archive.
          </p>

          <div className="list">
            <a
              href="https://www.kambari.org/en/photo-speak/pictures"
              target="_blank"
              rel="noreferrer"
            >
              Explore Kambari Photo-Speak and pictures <ArrowUpRight />
            </a>
          </div>

          <h2>Music at the centre of celebration.</h2>
          <p>
            The Kambari Language Project documents Azagunu dance in its festival photography. Research by Mansur and Yusuf Wara records Ganga drumming and a lead vocalist in one account of Ugunu festival dance.
          </p>

          <p className="note">
            Cultural descriptions and spellings should be reviewed
            by the association before publication.
          </p>

          <h2>Academic research and cultural preservation.</h2>
          <p>
            Explore academic research examining the role of civil
            society in preserving cultural practices and heritage
            among the Kambari people of Nigeria.
          </p>

          <div className="list">
            <a
              href="https://epress.lib.uts.edu.au/journals/index.php/mcs/article/view/9541"
              target="_blank"
              rel="noreferrer"
            >
              Read the research paper: Civil Society in Cultural
              Preservation in Africa <ArrowUpRight />
            </a>
          </div>

          <div className="two">
            <article>
              <h3>Festivals</h3>
              <p>
                Music and dance, marriage customs and traditional dress.
              </p>
            </article>

            <article>
              <h3>Language & everyday life</h3>
              <p>
                Kambari language varieties include Tsishingini around
                Salka, Cishingini around Agwara and Tsikimba around
                Auna–Warra.
              </p>
            </article>

            <article>
              <h3>History and oral heritage</h3>
              <p>
                Traditional food, everyday objects and stories passed
                between generations.
              </p>
            </article>

            <article>
              <h3>Earth, shade and thatch.</h3>
              <p>
                The earthen walls, layered thatch and shade tree on
                the chapter crest frame a place for people to gather.
              </p>
            </article>
          </div>

          <CTA to="/gallery">Explore the visual record</CTA>
        </div>
      </section>
    </>
  );
}


function Leadership() {
  const [executives, setExecutives] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadExecutives() {
      const { data, error } = await supabase
        .from('executives')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })

      if (error) {
        setError(error.message)
      } else {
        setExecutives(data || [])
      }

      setLoading(false)
    }

    loadExecutives()
  }, [])

  return (
    <>
      <Intro
        title="Leadership"
        body="Meet the executives serving the Association of Kambari Tribe, Kano State Chapter."
      />

      <section className="section">
        <div className="wrap">
          <h2>Our Chapter Executives</h2>
          <p>
            Meet the people entrusted with leadership and
            responsibilities within the association.
          </p>

          {loading && <p>Loading executives...</p>}

          {error && (
            <p style={{ color: 'red' }}>
              Unable to load executives: {error}
            </p>
          )}

          {!loading && !error && executives.length === 0 && (
            <p>No executives are currently listed.</p>
          )}

          {!loading && !error && executives.length > 0 && (
            <div className="gallery">
              {executives.map((person) => (
                <div key={person.id} className="gallery-item">
                  {person.image_url && (
                    <img
                      src={person.image_url}
                      alt={person.full_name}
                      loading="lazy"
                      style={
                        person.position === 'President'
                          ? { objectPosition: 'center 20%' }
                          : undefined
                      }
                    />
                  )}

                  <b>{person.full_name}</b>
                  <p>{person.position}</p>
                </div>
              ))}
            </div>
          )}

          <div className="notice">
            <h2>Connect with the association</h2>
            <p>
              Contact the chapter for enquiries about its
              leadership and activities.
            </p>
            <CTA to="/contact">Contact the chapter</CTA>
          </div>
        </div>
      </section>
    </>
  )
}


function FormField({label,name,type='text',required=true}:{label:string,name:string,type?:string,required?:boolean}){return <label className="field">{label}<input name={name} type={type} required={required} autoComplete={name==='email'?'email':'on'}/></label>}
function NetlifyForm({name,children}:{name:string,children:React.ReactNode}){const [status,setStatus]=useState('');async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=e.currentTarget;setStatus('Sending…');const data=new URLSearchParams(new FormData(f) as any);data.set('form-name',name);try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:data.toString()});if(!r.ok)throw Error();f.reset();setStatus('Thank you. Your submission has been received by the website.')}catch{setStatus('We could not submit your message. Please try again or email the chapter.')}}return <form className="form" name={name} method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={submit}><input type="hidden" name="form-name" value={name}/><p className="hidden"><label>Leave blank<input name="bot-field"/></label></p>{children}<button className="btn gold" disabled={status==='Sending…'}>{status==='Sending…'?'Sending…':name==='membership'?'Send membership application':'Send enquiry'} <ArrowUpRight/></button>{status&&<p role="status" className="status">{status}</p>}</form>}


function Membership() {
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadMembershipPhotos() {
      const { data, error } = await supabase
        .from('membership_photos')
        .select('id, caption, image_url, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true })

      if (error) {
        console.error('Membership photos loading error:', error)
        setError(error.message)
      } else {
        setMembers(data || [])
      }

      setLoading(false)
    }

    loadMembershipPhotos()
  }, [])

  return (
    <>
      <Intro
        title="Membership"
        body="Connect with other Kambari people in Kano State and take part in the chapter’s cultural and community work."
      />

      <section className="section">
        <div className="wrap">

          <h2>Our Members</h2>
          <p>
            Celebrating the people who make our association
            a strong and united community.
          </p>

          {loading && <p>Loading membership photos...</p>}

          {error && (
            <p style={{ color: 'red' }}>
              Unable to load membership photos: {error}
            </p>
          )}

          {!loading && !error && members.length === 0 && (
            <p>No membership photos have been published yet.</p>
          )}

          {!loading && !error && members.length > 0 && (
            <div className="gallery">
              {members.map((member) => (
                <div key={member.id} className="gallery-item">
                  <img
                    src={member.image_url}
                    alt={member.caption}
                    loading="lazy"
                  />
                  <b>{member.caption}</b>
                </div>
              ))}
            </div>
          )}

          <div className="narrow">
            <h2>Join the chapter</h2>
            <p>
              If you are part of the Kambari community in Kano State,
              use this form to start your application. The chapter
              will confirm the applicable eligibility requirements,
              membership rules and any dues directly with you.
            </p>

            <div className="two">
              <article>
                <h3>What members can take part in</h3>
                <p>
                  Meetings, heritage activities, welfare initiatives
                  and opportunities to contribute to community programmes.
                </p>
              </article>

              <article>
                <h3>How to apply</h3>
                <ol>
                  <li>Send your details using the form.</li>
                  <li>
                    The chapter will contact you about eligibility
                    and any further information it needs.
                  </li>
                  <li>
                    The chapter will confirm its decision and explain
                    the next steps for approved members.
                  </li>
                </ol>
              </article>
            </div>

            <h2>Start your application</h2>
            <p>
              The chapter uses your details to respond and review
              your request. Apply with contact information you can access.
            </p>

            <NetlifyForm name="membership">
              <div className="formgrid">
                <FormField label="First name" name="firstName"/>
                <FormField label="Last name" name="lastName"/>
                <FormField label="Email address" name="email" type="email"/>
                <FormField label="City or town" name="city"/>
              </div>

              <label className="field">
                Message (optional)
                <textarea name="message" rows={4}/>
              </label>
            </NetlifyForm>

            <p>
              Prefer email? <a href={`mailto:${email}`}>Write to the chapter</a>.
            </p>

            <div className="notice">
              <h3>Membership rules</h3>
              <p>
                The chapter will confirm the current rules,
                responsibilities and any dues during the review process.
                You can request the approved constitution from the chapter.
              </p>

              <b>Already a member?</b>
              <p>
                Visit the Members’ Portal page for information
                about access and member support.
              </p>

              <CTA to="/portal">Members’ Portal</CTA>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}


function Gallery() {
  const photos = [
    { name: 'Together on the court', file: 'together-on-the-court.jpg', alt: 'Kambari community members gathered together on the court' },
    { name: 'From the benches', file: 'from-the-benches.jpg', alt: 'Kambari community members seated on benches' },
    { name: 'Under the pavilion', file: 'under-the-pavilion.jpg', alt: 'Kambari community gathering under the pavilion' },
    { name: 'A presentation', file: 'a-presentation.jpg', alt: 'Presentation during a Kambari community gathering' },
    { name: 'Women and children', file: 'women-and-children.jpg', alt: 'Kambari women and children at a community gathering' },
    { name: 'Men and boys', file: 'men-and-boys.jpg', alt: 'Kambari men and boys at a community gathering' },
    { name: 'First Association Meeting', file: 'first-meeting-october-2025.jpg', alt: 'First association meeting in October 2025' },
    { name: 'Community Gathering', file: 'first-meeting-two.jpg', alt: 'Kambari community members at a meeting' },
  ]

  const [databasePhotos, setDatabasePhotos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadGallery() {
      const { data, error } = await supabase
        .from('gallery')
        .select('id, title, description, image_url, category, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true })

      if (error) {
        setError(error.message)
      } else {
        setDatabasePhotos(data || [])
      }

      setLoading(false)
    }

    loadGallery()
  }, [])

  return (
    <>
      <Intro
        eyebrow="Heritage gallery"
        title="Look closer."
        body="Explore photographs, cultural archives and memories from the Association of Kambari Tribe, Kano State Chapter."
      />

      <section className="section">
        <div className="wrap">
          <h2>Chapter photographs.</h2>

          <p className="note">
            Moments, memories and the shared heritage of the Kambari community in Kano.
          </p>

          {loading && <p>Loading gallery photographs...</p>}

          {error && (
            <p style={{ color: 'red' }}>
              Unable to load new gallery photographs: {error}
            </p>
          )}

          {!loading && (
            <>
              {databasePhotos.length > 0 && (
                <>
                  <h3>Latest chapter photographs</h3>

                  <div className="gallery">
                    {databasePhotos.map(photo => (
                      <div className="gallery-item" key={photo.id}>
                        <img
                          src={photo.image_url}
                          alt={photo.title}
                          loading="lazy"
                        />
                        <b>{photo.title}</b>

                        {photo.description && <p>{photo.description}</p>}
                        {photo.category && <small>{photo.category}</small>}
                      </div>
                    ))}
                  </div>
                </>
              )}

              <h3>Heritage archive</h3>

              <div className="gallery">
                {photos.map(photo => (
                  <div className="gallery-item" key={photo.file}>
                    <img
                      src={`/images/${photo.file}`}
                      alt={photo.alt}
                      loading="lazy"
                    />
                    <b>{photo.name}</b>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="notice">
            <h2>Explore the Kambari visual archive.</h2>
            <p>
              Discover more photographs documenting Kambari
              people, traditions and cultural heritage.
            </p>
            <a
              className="textlink"
              href="https://www.kambari.org/en/photo-speak/pictures"
              target="_blank"
              rel="noreferrer"
            >
              Visit Kambari Photo-Speak <ArrowUpRight />
            </a>
          </div>

          <div className="notice">
            <h2>Share a chapter photograph.</h2>
            <p>
              Send a caption, date and the photographer’s permission
              for images you’d like the chapter to consider for its archive.
            </p>
            <CTA to="/contact">Contact the chapter</CTA>
          </div>
        </div>
      </section>
    </>
  )
}


function News() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadNews() {
      const { data, error } = await supabase
        .from('news')
        .select('id, title, slug, excerpt, content, image_url, published_at')
        .eq('is_published', true)
        .order('published_at', { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setArticles(data || []);
      }

      setLoading(false);
    }

    loadNews();
  }, []);

  return (
    <>
      <Intro
        title="News & Events"
        body="Stay connected with the meetings, celebrations and activities of the Association of Kambari Tribe, Kano State Chapter."
      />

      <section className="section">
        <div className="wrap">
          <h2>Latest News and Updates</h2>

          {loading && <p>Loading latest news...</p>}

          {error && (
            <p style={{ color: 'red' }}>
              Unable to load news: {error}
            </p>
          )}

          {!loading && !error && articles.length === 0 && (
            <p>No published news articles yet.</p>
          )}

          <div className="two">
            {articles.map((article) => (
              <article key={article.id}>
                {article.image_url && (
                  <img
                    src={article.image_url}
                    alt={article.title}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '260px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                    }}
                  />
                )}

                <h3>{article.title}</h3>

                {article.published_at && (
                  <p>
                    {new Date(article.published_at).toLocaleDateString('en-GB')}
                  </p>
                )}

                {article.excerpt && <p>{article.excerpt}</p>}
                {article.content && <p>{article.content}</p>}
              </article>
            ))}
          </div>

          <hr />

          <h2>Our Activities and Events</h2>
          <p>
            Moments that bring our community together
            and strengthen our shared identity.
          </p>

          <div className="two">
            <article>
              <img
                src="/images/first-meeting-october-2025.jpg"
                alt="Association of Kambari Tribe first meeting, October 2025"
                loading="lazy"
                style={{
                  width: '100%',
                  height: '260px',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  borderRadius: '12px',
                }}
              />
              <h3>First Association Meeting</h3>
              <p>October 2025</p>
              <p>
                A gathering of Kambari community members
                in Kano State to strengthen unity and
                discuss the association's activities.
              </p>
            </article>

            <article>
              <img
                src="/images/first-meeting-two.jpg"
                alt="Members attending the first association meeting"
                loading="lazy"
                style={{
                  width: '100%',
                  height: '260px',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  borderRadius: '12px',
                }}
              />
              <h3>Community Gathering</h3>
              <p>October 2025</p>
              <p>
                Members came together to build relationships,
                exchange ideas and contribute to community life.
              </p>
            </article>

            <article>
              <h3>A Member's Naming Ceremony</h3>
              <video
                controls
                preload="metadata"
                style={{
                  width: '100%',
                  maxHeight: '300px',
                  borderRadius: '12px',
                }}
              >
                <source
                  src="/images/naming-ceremony-of-member.mp4"
                  type="video/mp4"
                />
                Your browser does not support video playback.
              </video>
            </article>
          </div>

          <div className="notice">
            <h2>Have an event to share?</h2>
            <p>
              Send the chapter photographs, videos and
              information about community activities.
            </p>
            <CTA to="/contact">Contact the chapter</CTA>
          </div>
        </div>
      </section>
    </>
  );
}


function Donations(){return <><Intro title="Donations" body="Support the chapter’s work in welfare, education, cultural preservation and community development."/><section className="section"><div className="wrap narrow"><div className="notice"><h2>Ask about giving</h2><p>Contact the chapter for current fundraising priorities, approved payment details and information on receipts. You can also ask about donating materials, time or expertise.</p><CTA to="/contact">Request official donation details</CTA></div><div className="two"><article><h3>Community development and welfare</h3><p>Ask about practical support for members and local community initiatives.</p></article><article><h3>Education and cultural preservation</h3><p>Ask about literacy, language documentation or educational support.</p></article><article><h3>Youth and women’s empowerment</h3><p>Ask about mentoring, skills development and other ways to contribute.</p></article><article><h3>Accountability reports</h3><p>Request the latest approved fundraising or project report from the chapter. Published reports will be listed in Downloads.</p><CTA to="/downloads">Find chapter documents</CTA></article></div></div></section></>}
function Portal(){const [show,setShow]=useState(false);return <><Intro eyebrow="Kano State Chapter" title="Members’ Portal" body="Sign in to the private Community for chapter announcements, events, discussion and member resources."/><section className="section"><div className="wrap narrow"><div className="two"><article><span className="icon"><Users/></span><h2>New member?</h2><p>Apply to join the Kano State Chapter. The chapter will review your application.</p><Link className="btn gold" to="/membership">Apply for membership <ArrowUpRight/></Link></article><article><span className="icon"><LockKeyhole/></span><h2>Already a member?</h2><p>Use your registered email to sign in. Authentication is not yet connected.</p><form className="form" onSubmit={e=>{e.preventDefault();alert('Member login is not activated yet. Please contact the chapter for access setup.')}}><FormField label="Enter your email" name="email" type="email"/><label className="field">Enter your password<input type={show?'text':'password'} autoComplete="current-password" required/></label><label className="check"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/> Show password</label><button className="btn gold">Login <ArrowUpRight/></button><p className="note">Forgot password? Password recovery will be available once authentication is configured.</p></form></article></div><div className="two"><article><h3>Access and member records.</h3><p>Use the email address registered with the chapter. Contact the chapter for help with portal access, membership status or contributions.</p><CTA to="/contact">Ask about member access</CTA></article><article><h3>Find chapter information</h3><p>Public news, events and downloads are available to visitors.</p><CTA to="/news">Public news & events</CTA>　<CTA to="/downloads">Public downloads</CTA></article></div></div></section></>}
function Downloads(){return <><Intro title="Downloads" body="The directory for public and authorised chapter documents."/><section className="section"><div className="wrap narrow"><div className="notice"><h2>Document directory</h2><p>Approved files will appear here when the chapter releases them. To request a copy, name the document in your email. The chapter can confirm whether public or member access applies.</p><CTA to="/contact">Request a document</CTA></div><div className="docs">{['Association constitution','Membership forms','Meeting notices','Annual reports','Community development reports','Approved publications and official documents'].map(x=><div key={x}><BookOpen/>{x}<small>Awaiting approved file</small></div>)}</div></div></section></>}
function Contact(){return <><Intro title="Contact Us" body="Reach the Kano State Chapter for membership, cultural activities, community support or general enquiries."/><section className="section"><div className="wrap contact"><div><p className="eyebrow">Chapter office</p><h2>Association of Kambari Tribe<br/>Kano State Chapter</h2><p><MapPin/> {address}</p><p><Mail/> <a href={`mailto:${email}`}>{email}</a></p><a className="textlink" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer">Search the address on Maps <ArrowUpRight/></a></div><div><h2>Send an enquiry</h2><p>Tell us how we can help. For membership applications, use the Membership page.</p><NetlifyForm name="contact"><div className="formgrid"><FormField label="First name" name="firstName"/><FormField label="Email address" name="email" type="email"/></div><label className="field">Enquiry topic<select name="topic" required defaultValue=""><option value="" disabled>Select a topic</option>{['Membership','Cultural activities','Donations and support','Member portal','General enquiry'].map(x=><option key={x}>{x}</option>)}</select></label><label className="field">Message<textarea name="message" rows={5} required/></label></NetlifyForm></div></div><div className="wrap"><p className="note">Form submissions are handled by the configured website form service. Include only information needed for your enquiry. For questions about a submission, email the chapter.</p></div></section></>}
function Footer(){return <footer><div className="wrap footgrid"><div><img src="/images/kambari-association-logo.jpg" alt="Association of Kambari Tribe crest" loading="lazy"/><h3>Association of Kambari Tribe</h3><p>Kano State Chapter</p><small>Unity · Culture · Development · Global Awareness</small></div><div><h4>Explore</h4><div className="footlinks">{nav.map(([n,p])=><Link key={p} to={p}>{n}</Link>)}</div></div><div><h4>Get in touch</h4><p>{address}</p><a href={`mailto:${email}`}>{email}</a><p><Link to="/contact">Contact the chapter <ArrowUpRight/></Link></p></div></div><div className="wrap footbottom"><span>© {new Date().getFullYear()} Association of Kambari Tribe, Kano State Chapter</span><span>Photo credits · Form privacy</span></div></footer>}
export default App;

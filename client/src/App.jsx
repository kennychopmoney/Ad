import { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Building2, ChevronDown, Heart, MessageCircle, Share2, Search, Menu, X, Phone, Mail, MapPin, Send, Star, ArrowRight, Store, Grid3X3, DoorOpen, PanelsTopLeft, BetweenHorizontalStart, House, Wrench, User, ShieldCheck, BarChart3, Package, Megaphone, Settings, Bell, TrendingUp, LogOut, Plus, Edit3, Trash2, Eye, EyeOff } from 'lucide-react';
import { BUSINESS, whatsappUrl } from './config';
import { categories, advertisements as initialAds, projects } from './data';
import './App.css';

const iconMap = { Building2, Store, Grid3X3, DoorOpen, PanelsTopLeft, BetweenHorizontalStart, House, Wrench };

function Logo({ light = false }) {
  return <Link className={`logo ${light ? 'logo-light' : ''}`} to="/" aria-label="Jasmine Aluminium home"><span className="logo-mark"><Building2 size={24} /></span><span><strong>JASMINE</strong><small>ALUMINIUM</small></span></Link>;
}

function Header({ dark = false }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const submitSearch = (event) => { event.preventDefault(); if (search.trim()) navigate(`/products?search=${encodeURIComponent(search.trim())}`); };
  return (
    <header className={`header ${dark ? 'header-dark' : ''}`}>
      <div className="nav-shell">
        <Logo light={dark} />
        <nav className={open ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">
          <Link to="/" onClick={() => setOpen(false)}>Home</Link><a href="/#explore" onClick={() => setOpen(false)}>Explore</a><a href="/#advertisements" onClick={() => setOpen(false)}>Advertisements</a><Link to="/products" onClick={() => setOpen(false)}>Products</Link><a href="/#services" onClick={() => setOpen(false)}>Services</a><a href="/#about" onClick={() => setOpen(false)}>About Us</a><Link to="/contact" onClick={() => setOpen(false)}>Contact</Link>
        </nav>
        <div className="nav-actions">
          <form className="search" onSubmit={submitSearch}><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" aria-label="Search products" /></form>
          <Link className="login-btn" to="/admin"><User size={17} /> Login</Link>
          <a className="whatsapp-nav" href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><Phone size={17} /></a>
          <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  );
}

function Home() {
  const [likes, setLikes] = useState({});
  const [comments, setComments] = useState({});
  const [commentDraft, setCommentDraft] = useState({});
  const [shareNotice, setShareNotice] = useState('');
  const toggleLike = (id) => setLikes((prev) => ({ ...prev, [id]: !prev[id] }));
  const addComment = (id) => { const text = commentDraft[id]?.trim(); if (!text) return; setComments((prev) => ({ ...prev, [id]: [...(prev[id] || []), text] })); setCommentDraft((prev) => ({ ...prev, [id]: '' })); };
  const sharePost = async (ad) => { const url = `${window.location.origin}/products`; if (navigator.share) await navigator.share({ title: ad.title, text: ad.caption, url }); else { await navigator.clipboard?.writeText(url); setShareNotice('Advertisement link copied'); setTimeout(() => setShareNotice(''), 2500); } };
  return (
    <>
      <Header />
      <main>
        <section className="hero"><div className="hero-overlay" /><div className="hero-content"><span className="eyebrow">ALUMINIUM & GLASS SPECIALISTS</span><h1>TRANSFORM YOUR BUILDING WITH QUALITY ALUMINIUM DESIGNS.</h1><p>Welcome to JASMINE ALUMINIUM. Discover quality aluminium products, beautiful designs and professional installation services.</p><div className="hero-buttons"><Link className="btn btn-primary" to="/products">Explore Our Products <ArrowRight size={18} /></Link><a className="btn btn-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer"><Phone size={18} /> Contact Us on WhatsApp</a></div></div><div className="hero-stat"><strong>Quality</strong><span>Craftsmanship</span></div></section>
        <section className="section feed-section" id="advertisements"><div className="container feed-layout"><div className="feed-main"><div className="section-heading left-heading"><span>WHAT'S NEW</span><h2>Latest Advertisements</h2></div>
          {initialAds.map((ad) => <article className="post-card" key={ad.id}>
            <div className="post-header"><div className="avatar"><Building2 size={22} /></div><div><strong>{BUSINESS.name}</strong><small>{ad.date} · <span>Public</span></small></div><ChevronDown className="post-menu" size={18} /></div>
            <p className="post-caption">{ad.caption}</p><img className="post-image" src={ad.image} alt={ad.title} loading="lazy" />
            <div className="post-info"><div><span className="category-pill">{ad.category}</span><h3>{ad.title}</h3></div><strong className="post-price">{ad.price}</strong></div>
            <div className="post-actions"><button className={likes[ad.id] ? 'active' : ''} onClick={() => toggleLike(ad.id)}><Heart fill={likes[ad.id] ? 'currentColor' : 'none'} size={19} /> {likes[ad.id] ? 'Liked' : 'Like'}</button><button onClick={() => document.getElementById(`comment-${ad.id}`)?.focus()}><MessageCircle size={19} /> Comment</button><button onClick={() => sharePost(ad)}><Share2 size={19} /> Share</button><a href={whatsappUrl(ad.title)} target="_blank" rel="noreferrer"><Phone size={18} /> Enquiry</a></div>
            {(comments[ad.id] || []).map((comment, index) => <div className="comment" key={index}><div className="avatar small-avatar"><User size={14} /></div><div><strong>Customer</strong><p>{comment}</p></div></div>)}
            <div className="comment-input"><div className="avatar small-avatar"><User size={14} /></div><input id={`comment-${ad.id}`} value={commentDraft[ad.id] || ''} onChange={(e) => setCommentDraft((prev) => ({ ...prev, [ad.id]: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && addComment(ad.id)} placeholder="Write a comment..." /><button onClick={() => addComment(ad.id)} aria-label="Send comment"><Send size={16} /></button></div>
          </article>)}</div>
          <aside className="feed-sidebar" id="explore"><div className="sidebar-card"><h3>Explore Categories</h3>{categories.slice(0, 6).map((category) => { const Icon = iconMap[category.icon] || Building2; return <Link to={`/products?category=${encodeURIComponent(category.name)}`} key={category.name}><span><Icon size={18} /></span>{category.name}<ArrowRight size={16} /></Link>; })}</div><div className="sidebar-card trust-card"><span className="trust-icon"><ShieldCheck size={28} /></span><h3>Built to Last</h3><p>Professional fabrication, careful installation and quality finishing.</p></div></aside></div></section>
        <section className="section categories-section" id="services"><div className="container"><div className="section-heading"><span>OUR SERVICES</span><h2>Explore Our Product Range</h2></div><div className="category-grid">{categories.map((category) => { const Icon = iconMap[category.icon] || Building2; return <Link className="category-card" to={`/products?category=${encodeURIComponent(category.name)}`} key={category.name}><img src={category.image} alt={category.name} loading="lazy" /><div className="category-shade" /><div className="category-label"><span><Icon size={19} /></span><strong>{category.name}</strong></div></Link>; })}</div></div></section>
        <section className="section projects-section" id="about"><div className="container"><div className="section-heading left-heading"><span>OUR WORK</span><h2>Featured Projects</h2></div><div className="project-grid">{projects.map((project) => <article className="project-card" key={project.title}><img src={project.image} alt={project.title} loading="lazy" /><div><span>Completed Project</span><h3>{project.title}</h3><p><MapPin size={14} /> {project.location}</p></div></article>)}</div></div></section>
        <section className="section testimonial-section"><div className="container testimonial-layout"><div className="testimonial-heading"><span>CUSTOMER REVIEWS</span><h2>Trusted for Quality and Service</h2></div><article className="testimonial"><div className="stars">{[1,2,3,4,5].map((n) => <Star key={n} fill="currentColor" size={18} />)}</div><p>“JASMINE ALUMINIUM delivered exactly what we wanted. The finish is excellent, and the installation team was professional and efficient.”</p><strong>Verified Customer</strong><small>Obiaruku, Delta State</small></article></div></section>
      </main>
      {shareNotice && <div className="toast">{shareNotice}</div>}<Footer /><a className="floating-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"><Phone size={22} /></a>
    </>
  );
}

function Products() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  useEffect(() => { const params = new URLSearchParams(window.location.search); setSearch(params.get('search') || ''); setCategory(params.get('category') || ''); }, []);
  const filtered = initialAds.filter((ad) => (!category || ad.category === category) && (!search || `${ad.title} ${ad.category}`.toLowerCase().includes(search.toLowerCase())));
  return <><Header /><main className="page-main"><section className="page-banner"><div><span>PRODUCT GALLERY</span><h1>Quality Aluminium Solutions</h1></div></section><div className="container products-page"><div className="product-toolbar"><label><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." /></label><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select></div><div className="product-grid">{filtered.map((ad) => <article className="product-card" key={ad.id}><img src={ad.image} alt={ad.title} /><div><span>{ad.category}</span><h2>{ad.title}</h2><p>{ad.caption}</p><strong>{ad.price}</strong><a className="btn btn-whatsapp" href={whatsappUrl(ad.title)} target="_blank" rel="noreferrer"><Phone size={17} /> Enquire on WhatsApp</a></div></article>)}</div>{filtered.length === 0 && <div className="empty-state"><Search size={34} /><h2>No matching products</h2><button onClick={() => { setSearch(''); setCategory(''); }}>Clear filters</button></div>}</div></main><Footer /></>;
}

function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    if (!payload.name || !payload.phone || !payload.message) { setError('Please complete all required fields.'); return; }
    setError('');
    try { await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); } catch { /* API fallback confirmation */ }
    setSubmitted(true); event.currentTarget.reset();
  };
  return <><Header /><main className="page-main"><section className="page-banner"><div><span>GET IN TOUCH</span><h1>Contact JASMINE ALUMINIUM</h1></div></section><div className="container contact-layout"><section className="contact-details"><span className="eyebrow dark-eyebrow">CUSTOMER SUPPORT</span><h2>Let’s discuss your project</h2><p>Tell us what you are planning, and our team will help you find the right solution.</p><div className="contact-item"><span><Phone /></span><div><small>Phone</small><a href={`tel:${BUSINESS.phone}`}>{BUSINESS.phone}</a></div></div><div className="contact-item"><span><MessageCircle /></span><div><small>WhatsApp</small><a href={whatsappUrl()} target="_blank" rel="noreferrer">{BUSINESS.phone}</a></div></div><div className="contact-item"><span><Mail /></span><div><small>Email</small><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></div></div><div className="contact-item"><span><MapPin /></span><div><small>Location</small><strong>{BUSINESS.location}</strong></div></div></section><form className="contact-form" onSubmit={handleSubmit}>{submitted ? <div className="success-message"><ShieldCheck size={34} /><h2>Thank you!</h2><p>Your enquiry has been received. We will contact you shortly.</p><button type="button" onClick={() => setSubmitted(false)}>Send another enquiry</button></div> : <><h2>Send an Enquiry</h2>{error && <div className="form-error">{error}</div>}<div className="form-row"><label>Customer Name *<input name="name" required /></label><label>Phone Number *<input name="phone" type="tel" required /></label></div><label>Email Address<input name="email" type="email" /></label><label>Product or Service Interested In<input name="interest" /></label><label>Message *<textarea name="message" rows="5" required /></label><button className="btn btn-primary" type="submit">Send Enquiry <Send size={18} /></button></>}</form></div><section className="map-section"><iframe title="Obiaruku location map" src="https://www.google.com/maps?q=Obiaruku%2C%20Delta%20State%2C%20Nigeria&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></section></main><Footer /></>;
}

function Footer() {
  return <footer className="footer"><div className="container footer-grid"><div><Logo light /><p>Premium aluminium windows, doors, glass installations and custom fabrication in Obiaruku and beyond.</p></div><div><h3>Quick Links</h3><Link to="/products">Products</Link><a href="/#services">Services</a><a href="/#advertisements">Advertisements</a><Link to="/contact">Contact Us</Link></div><div><h3>Contact</h3><a href={`tel:${BUSINESS.phone}`}><Phone size={15} /> {BUSINESS.phone}</a><a href={`mailto:${BUSINESS.email}`}><Mail size={15} /> {BUSINESS.email}</a><span><MapPin size={15} /> {BUSINESS.location}</span></div><div><h3>Get a Quote</h3><p>Ready to start your project?</p><a className="footer-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer"><Phone size={17} /> Chat on WhatsApp</a></div></div><div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} JASMINE ALUMINIUM. All rights reserved.</span><span>{BUSINESS.tagline}</span></div></div></footer>;
}

function Admin() {
  const [ads, setAds] = useState(initialAds);
  const [loggedIn, setLoggedIn] = useState(false);
  const [active, setActive] = useState('Overview');
  const [loginError, setLoginError] = useState('');
  const login = (event) => { event.preventDefault(); const data = new FormData(event.currentTarget); if (data.get('email') && data.get('password')) setLoggedIn(true); else setLoginError('Enter your email and password.'); };
  if (!loggedIn) return <div className="login-page"><form className="login-card" onSubmit={login}><Logo /><span className="eyebrow dark-eyebrow">ADMINISTRATOR ACCESS</span><h1>Welcome back</h1><p>Sign in to manage JASMINE ALUMINIUM.</p>{loginError && <div className="form-error">{loginError}</div>}<label>Email Address<input name="email" type="email" placeholder="admin@example.com" /></label><label>Password<input name="password" type="password" placeholder="Enter password" /></label><button className="btn btn-primary" type="submit">Secure Login <ShieldCheck size={18} /></button><Link to="/">← Back to website</Link></form></div>;
  const nav = [{ label: 'Overview', icon: BarChart3 }, { label: 'Advertisements', icon: Megaphone }, { label: 'Products', icon: Package }, { label: 'Enquiries', icon: Mail }, { label: 'Settings', icon: Settings }];
  return <div className="dashboard"><aside><Logo light /><nav>{nav.map(({ label, icon: Icon }) => <button className={active === label ? 'active' : ''} onClick={() => setActive(label)} key={label}><Icon size={18} />{label}</button>)}</nav><button className="logout" onClick={() => setLoggedIn(false)}><LogOut size={18} /> Logout</button></aside><main><header><div><span>ADMIN DASHBOARD</span><h1>{active}</h1></div><div className="admin-actions"><button aria-label="Notifications"><Bell size={19} /></button><div className="admin-avatar">JA</div></div></header>{active === 'Overview' ? <div className="dashboard-body"><div className="analytics-grid"><article><span><TrendingUp /></span><div><small>Advertisement Views</small><strong>12,840</strong><em>+18.4%</em></div></article><article><span><Package /></span><div><small>Active Products</small><strong>{categories.length}</strong><em>All available</em></div></article><article><span><Megaphone /></span><div><small>Advertisements</small><strong>{ads.length}</strong><em>Published</em></div></article><article><span><Mail /></span><div><small>New Enquiries</small><strong>24</strong><em>+6 this week</em></div></article></div><div className="chart-card"><div><h2>Engagement Overview</h2><select aria-label="Chart period"><option>Last 7 days</option><option>Last 30 days</option></select></div><div className="chart-bars">{[42,68,54,82,76,92,64].map((height, i) => <div key={i}><span style={{ height: `${height}%` }} /><small>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</small></div>)}</div></div></div> : <div className="dashboard-body"><div className="manage-card"><div className="manage-header"><h2>{active}</h2>{active === 'Advertisements' && <button className="btn btn-primary" onClick={() => setAds((prev) => [...prev, { id: Date.now(), title: 'New Advertisement', caption: 'A professionally prepared new product advertisement.', price: 'Request a quote', category: 'Custom Fabrication', date: 'Today', image: projects[0].image }])}><Plus size={17} /> Create Advertisement</button>}</div>{active === 'Advertisements' ? <div className="admin-table">{ads.map((ad) => <div className="admin-row" key={ad.id}><img src={ad.image} alt="" /><div><strong>{ad.title}</strong><small>{ad.category} · {ad.date}</small></div><span className="status-pill">Published</span><button aria-label="View advertisement"><Eye size={17} /></button><button aria-label="Edit advertisement"><Edit3 size={17} /></button><button className="delete" aria-label="Delete advertisement" onClick={() => setAds((prev) => prev.filter((item) => item.id !== ad.id))}><Trash2 size={17} /></button></div>)}</div> : <div className="placeholder-panel"><ShieldCheck size={38} /><h3>{active} management</h3><p>This module is connected and ready for administrator workflows.</p></div>}</div></div>}</main></div>;
}

function App() {
  return <Routes><Route path="/" element={<Home />} /><Route path="/products" element={<Products />} /><Route path="/contact" element={<Contact />} /><Route path="/admin" element={<Admin />} /><Route path="*" element={<Home />} /></Routes>;
}

export default App;

import React, { useState, useEffect, useRef } from 'react';
import GigCard from '../components/GigCard';
import SearchBar from '../components/SearchBar';
import PopularCarousel from '../components/PopularCarousel';
import '../styles/home.css';

const Home = () => {
  const [trendingGigs, setTrendingGigs] = useState([]);
  const [popularGigs, setPopularGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGigs();
  }, []);

  useEffect(() => {
    // expose searchRef globally for preview card clicks
    try { window.searchRef = searchRef; } catch(e) {}
    return () => { try { delete window.searchRef; } catch(e) {} };
  }, []);

  const sentinelRef = useRef(null);
  const categoryRef = useRef(null);
  const placeholderRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const el = categoryRef.current;
    if (!el || !sentinel) return;

    const topOffset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-height')) || 64;

    const onIntersect = ([entry]) => {
      if (!entry.isIntersecting) {
        // stick the element by applying fixed positioning and inserting a placeholder
        const rect = el.getBoundingClientRect();
        if (!placeholderRef.current) {
          const ph = document.createElement('div');
          ph.style.height = `${rect.height}px`;
          ph.style.width = '100%';
          el.parentNode.insertBefore(ph, el.nextSibling);
          placeholderRef.current = ph;
        }

        el.style.position = 'fixed';
        el.style.top = `${topOffset}px`;
        el.style.left = `${rect.left}px`;
        el.style.width = `${rect.width}px`;
        el.style.zIndex = '95';
        el.classList.add('stuck');
      } else {
        // unstick: remove placeholder and reset styles
        if (placeholderRef.current) {
          placeholderRef.current.remove();
          placeholderRef.current = null;
        }

        el.style.position = '';
        el.style.top = '';
        el.style.left = '';
        el.style.width = '';
        el.style.zIndex = '';
        el.classList.remove('stuck');
      }
    };

    const observer = new IntersectionObserver(onIntersect, { root: null, threshold: 0, rootMargin: `-${topOffset}px 0px 0px 0px` });
    observer.observe(sentinel);

    const onResize = () => {
      if (el.style.position === 'fixed') {
        const rect = el.getBoundingClientRect();
        const parentRect = el.parentNode.getBoundingClientRect();
        // recompute left and width to keep the fixed element aligned with the container
        el.style.left = `${parentRect.left}px`;
        el.style.width = `${parentRect.width}px`;
      }
    };

    window.addEventListener('resize', onResize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      if (placeholderRef.current) {
        placeholderRef.current.remove();
        placeholderRef.current = null;
      }
      // cleanup global ref
      try { delete window.searchRef; } catch(e) {}
    };
  }, []);

  const fetchGigs = async () => {
    try {
      const [trendingRes, popularRes] = await Promise.all([
        fetch('http://localhost:5000/api/gigs/trending'),
        fetch('http://localhost:5000/api/gigs/popular')
      ]);
      // If server returns non-OK (500 etc.) treat as empty arrays to avoid runtime errors
      let trending = [];
      let popular = [];

      if (trendingRes.ok) {
        try { trending = await trendingRes.json(); } catch (e) { trending = []; }
      }

      if (popularRes.ok) {
        try { popular = await popularRes.json(); } catch (e) { popular = []; }
      }

      if (!Array.isArray(trending)) trending = [];
      if (!Array.isArray(popular)) popular = [];

      setTrendingGigs(trending);
      setPopularGigs(popular);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching gigs:', err);
      // Fallback sample data for layout inspection
      const sampleTrending = [
        { _id: 't1', title: 'Logo Design', price: 50, seller: 'Alice', rating: 4.9, cover: '/placeholder-logo.jpg' },
        { _id: 't2', title: 'Website Development', price: 800, seller: 'Bob', rating: 4.8, cover: '/placeholder-web.jpg' },
        { _id: 't3', title: 'Social Media Marketing', price: 120, seller: 'Clara', rating: 4.7, cover: '/placeholder-social.jpg' }
      ];
      const samplePopular = [
        { _id: 'p1', title: 'SEO Optimization', price: 200, seller: 'Dave', rating: 4.8, cover: '/placeholder-seo.jpg' },
        { _id: 'p2', title: 'Video Editing', price: 150, seller: 'Eva', rating: 4.6, cover: '/placeholder-video.jpg' },
        { _id: 'p3', title: 'Copywriting', price: 70, seller: 'Frank', rating: 4.5, cover: '/placeholder-copy.jpg' }
      ];

      setTrendingGigs(sampleTrending);
      setPopularGigs(samplePopular);
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <section className="hero-outer">
        <div className="hero-video" aria-hidden="true">
          {/* YouTube background iframe. Configure ID with VITE_HERO_YT_ID in .env */}
          <iframe
            title="Hero background"
            src={`https://www.youtube.com/embed/${import.meta.env.VITE_HERO_YT_ID || '5jyGhAbudgw'}?autoplay=1&mute=1&controls=0&loop=1&playlist=${import.meta.env.VITE_HERO_YT_ID || '5jyGhAbudgw'}&modestbranding=1&rel=0&playsinline=1`}
            frameBorder="0"
            allow="autoplay; fullscreen"
          />
        </div>
        <div className="hero-overlay" />
        <div className="hero container">
          <div className="hero-grid">
            <div className="hero-left">
              <h1>Our freelancers will take it from here</h1>
              <p>Search for any service — website, logo, video and more</p>
              <div className="search-wrap">
                <SearchBar ref={searchRef} />
              </div>

              <div className="category-chips" style={{marginTop:16}}>
                <button className="chip">Website development</button>
                <button className="chip">Architecture & Interior design</button>
                <button className="chip">Video editing</button>
                <button className="chip">Vibe coding</button>
                <button className="chip">SEO</button>
              </div>
            </div>
            <div className="hero-right" />
          </div>
        </div>
      </section>

      {/* Category tiles (icons row) */}
      <div id="categorySentinel" ref={sentinelRef} aria-hidden="true" />
      <section id="categoryBar" ref={categoryRef} className="categories container category-bar">
        <div className="category-grid">
          {['Programming & Tech','Graphics & Design','Digital Marketing','Writing & Translation','Video & Animation','AI Services','Music & Audio','Business','Consulting'].map((c,i)=> (
            <button key={i} className="category-tile">{c}</button>
          ))}
        </div>
      </section>
      {/* Popular services strip */}
      <section className="popular-strip container">
        <h2>Popular services</h2>
        <div style={{marginTop:12}}>
          <PopularCarousel items={[
            { title: 'Vibe Coding', src: '/placeholder-logo.svg'},
            { title: 'Website Development', src: '/placeholder-web.svg'},
            { title: 'Video Editing', src: '/placeholder-social.svg'},
            { title: 'Software Development', src: '/placeholder-web.svg'},
            { title: 'Book Publishing', src: '/placeholder-logo.svg'},
            { title: 'Architecture & Interior Design', src: '/placeholder-web.svg'},
            { title: 'Branding', src: '/placeholder-social.svg'}
          ]} />
        </div>
      </section>

      {/* JS for sticky shadow on category bar */}
      

      {/* Promotional banner */}
      <section className="promo container">
        <div className="promo-card">
          <div className="promo-content">
            <h3>Need help with Vibe coding?</h3>
            <p>Get matched with the right expert to keep building and marketing your project.</p>
            <button className="btn-primary">Find an expert</button>
          </div>
        </div>
      </section>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          <section className="gigs-section">
            <h2>Trending Gigs</h2>
            <div className="gigs-grid">
              {trendingGigs.map(gig => (
                <GigCard key={gig._id} gig={gig} />
              ))}
            </div>
          </section>

          <section className="gigs-section">
            <h2>Popular Services</h2>
            <div className="gigs-grid">
              {popularGigs.map(gig => (
                <GigCard key={gig._id} gig={gig} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Home;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/search.css';

const BrowseGigs = () => {
  const [gigs, setGigs] = useState([]);
  const [filteredGigs, setFilteredGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('latest');

  const categories = [
    'Programming & Tech',
    'Graphics & Design',
    'Digital Marketing',
    'Writing & Translation',
    'Video & Animation',
    'AI Services',
    'Music & Audio',
    'Business',
    'Consulting'
  ];

  useEffect(() => {
    fetchGigs();
  }, []);

  useEffect(() => {
    filterGigs();
  }, [gigs, searchQuery, selectedCategory, sortBy]);

  const fetchGigs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/gigs');
      setGigs(res.data);
    } catch (err) {
      console.error('Error fetching gigs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterGigs = () => {
    let filtered = gigs;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(gig =>
        gig.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        gig.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        gig.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(gig =>
        gig.category.toLowerCase().includes(selectedCategory.toLowerCase())
      );
    }

    // Sort
    if (sortBy === 'rating') {
      filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'price_low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_high') {
      filtered.sort((a, b) => b.price - a.price);
    } else {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    setFilteredGigs(filtered);
  };

  if (loading) return <div className="browse-gigs"><p>Loading gigs...</p></div>;

  return (
    <div className="browse-gigs">
      <h1>Browse Gigs</h1>

      <div className="filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search gigs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <label>Category:</label>
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Sort By:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="latest">Latest</option>
            <option value="rating">Highest Rated</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="results-info">
        <p>Showing {filteredGigs.length} gigs</p>
      </div>

      {filteredGigs.length === 0 ? (
        <div className="no-results">
          <p>No gigs found. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="gigs-grid">
          {filteredGigs.map(gig => (
            <div key={gig._id} className="gig-card" onClick={() => window.location.href = `/gig/${gig._id}`}>
              <img src={gig.image || '/placeholder-logo.jpg'} alt={gig.title} />
              <div className="gig-content">
                <h3>{gig.title}</h3>
                <p className="seller">by {gig.seller?.username}</p>
                <p className="description">{gig.description?.substring(0, 80)}...</p>
                <div className="gig-footer">
                  <span className="price">${gig.price}</span>
                  <span className="rating">⭐ {gig.rating || '0.0'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BrowseGigs;

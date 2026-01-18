import React, { useState, forwardRef, useImperativeHandle } from 'react';
import axios from 'axios';
import '../styles/search.css';

const SearchBar = forwardRef((props, ref) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const doSearch = async (q) => {
    if (!q || !q.trim()) return;
    try {
      const res = await axios.get('http://localhost:5000/api/search', {
        params: { q }
      });
      setResults(res.data);
      setShowResults(true);
    } catch (err) {
      console.error('Search error:', err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    await doSearch(query);
  };

  useImperativeHandle(ref, () => ({
    search: (q) => {
      setQuery(q);
      doSearch(q);
    }
  }));

  return (
    <div className="search-container">
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="What service are you looking for?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="search-btn">Search</button>
      </form>

      {showResults && results && (
        <div className="search-results">
          {results.gigs && results.gigs.length > 0 && (
            <div className="result-group">
              <h3>Services ({results.gigs.length})</h3>
              {results.gigs.slice(0, 5).map(gig => (
                <a key={gig._id} href={`/gig/${gig._id}`} className="result-item">
                  {gig.title}
                </a>
              ))}
            </div>
          )}

          {results.jobs && results.jobs.length > 0 && (
            <div className="result-group">
              <h3>Jobs ({results.jobs.length})</h3>
              {results.jobs.slice(0, 5).map(job => (
                <a key={job._id} href={`/job/${job._id}`} className="result-item">
                  {job.title}
                </a>
              ))}
            </div>
          )}

          {results.users && results.users.length > 0 && (
            <div className="result-group">
              <h3>Freelancers ({results.users.length})</h3>
              {results.users.slice(0, 5).map(user => (
                <a key={user._id} href={`/profile/${user._id}`} className="result-item">
                  {user.username}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default SearchBar;

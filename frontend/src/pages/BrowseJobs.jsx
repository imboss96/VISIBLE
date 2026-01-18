import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/search.css';

const BrowseJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [myProposals, setMyProposals] = useState([]);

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
    fetchJobs();
    checkMyProposals();
  }, []);

  useEffect(() => {
    filterJobs();
  }, [jobs, searchQuery, selectedCategory, sortBy]);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/jobs');
      setJobs(res.data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkMyProposals = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (userId) {
        // This would check jobs where current user has proposals
        // For now, we'll skip this
      }
    } catch (err) {
      console.error('Error checking proposals:', err);
    }
  };

  const filterJobs = () => {
    let filtered = jobs;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(job =>
        job.category.toLowerCase().includes(selectedCategory.toLowerCase())
      );
    }

    // Sort
    if (sortBy === 'budget_high') {
      filtered.sort((a, b) => b.budget - a.budget);
    } else if (sortBy === 'budget_low') {
      filtered.sort((a, b) => a.budget - b.budget);
    } else {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    setFilteredJobs(filtered);
  };

  const handleViewJob = (jobId) => {
    window.location.href = `/job/${jobId}`;
  };

  if (loading) return <div className="browse-jobs"><p>Loading jobs...</p></div>;

  return (
    <div className="browse-jobs">
      <h1>Browse Jobs</h1>

      <div className="filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search jobs..."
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
            <option value="budget_high">Budget: High to Low</option>
            <option value="budget_low">Budget: Low to High</option>
          </select>
        </div>
      </div>

      <div className="results-info">
        <p>Showing {filteredJobs.length} jobs</p>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="no-results">
          <p>No jobs found. Try adjusting your filters or check back later.</p>
        </div>
      ) : (
        <div className="jobs-list">
          {filteredJobs.map(job => (
            <div key={job._id} className="job-card">
              <div className="job-header">
                <h3>{job.title}</h3>
                <span className="budget">${job.budget}</span>
              </div>
              
              <p className="job-poster">by {job.poster?.username}</p>
              <p className="job-category">{job.category}</p>
              
              <p className="job-description">
                {job.description?.substring(0, 150)}...
              </p>

              <div className="job-meta">
                <span className="proposals">💬 {job.proposals?.length || 0} proposals</span>
                <span className="status">
                  {job.status === 'open' ? '🔵 Open' : job.status === 'in_progress' ? '🟡 In Progress' : '✅ Completed'}
                </span>
              </div>

              <div className="job-skills">
                {job.skillsRequired?.slice(0, 3).map((skill, idx) => (
                  <span key={idx} className="skill-tag">{skill}</span>
                ))}
                {job.skillsRequired?.length > 3 && (
                  <span className="skill-tag">+{job.skillsRequired.length - 3} more</span>
                )}
              </div>

              <button 
                onClick={() => handleViewJob(job._id)}
                className="btn-primary"
              >
                View & Apply
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BrowseJobs;

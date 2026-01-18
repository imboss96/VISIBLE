import React from 'react';
import '../styles/gigcard.css';

const GigCard = ({ gig }) => {
  const cover = gig?.cover || '/placeholder-logo.svg';
  const avatar = gig?.avatar || '/avatar-placeholder.svg';
  const title = gig?.title || 'Untitled Service';
  const seller = gig?.seller || 'Unknown';
  const price = gig?.price ?? '0';
  const rating = gig?.rating ?? '0';
  const description = gig?.description || 'Short description about the service offered.';

  return (
    <article className="gig-card" role="article">
      <div className="gig-image">
        <img src={cover} alt={title} />
      </div>

      <div className="gig-content">
        <div className="row">
          <img className="seller-avatar" src={avatar} alt={seller} />
          <div style={{ flex: 1 }}>
            <h3>{title}</h3>
            <div className="seller">by {seller}</div>
          </div>
        </div>

        <div className="gig-rating">
          <strong>{rating}</strong>
          <span className="reviews">(120)</span>
        </div>

        <div className="description">{description}</div>

        <div className="gig-footer">
          <button className="btn-contact">Contact</button>
        </div>
      </div>
    </article>
  );
};

export default GigCard;

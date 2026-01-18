import React from 'react';
import '../styles/footer.css';

const Footer = () => {
  return (
    <footer id="siteFooter" className="app-footer">
      <div className="footer-inner container">
        <div className="footer-col">
          <h4>Explore</h4>
          <ul>
            <li><a href="#">How it works</a></li>
            <li><a href="#">Browse services</a></li>
            <li><a href="#">Business Solutions</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>About</h4>
          <ul>
            <li><a href="#">About Visible</a></li>
            <li><a href="#">Privacy</a></li>
            <li><a href="#">Terms</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Resources</h4>
          <ul>
            <li><a href="#">Docs</a></li>
            <li><a href="#">Support</a></li>
            <li><a href="#">Contact</a></li>
          </ul>
        </div>

        <div className="footer-col footer-disclaimer">
          <h4>Demo</h4>
          <p>This project is a non-branded demonstration and is not affiliated with or endorsed by any third party.</p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">© {new Date().getFullYear()} Demo Marketplace — For education and prototyping only.</div>
      </div>
    </footer>
  );
};

export default Footer;

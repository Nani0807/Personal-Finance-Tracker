import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer mt-auto py-3 bg-white border-top">
      <div className="container text-center">
        <span className="text-muted small">
          &copy; {currentYear} FinTrack - Personal Finance Tracker. Designed for B.Tech Mini Project.
        </span>
      </div>
    </footer>
  );
};

export default Footer;

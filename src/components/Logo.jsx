// Brand mark used on the login card and in the sidebar.
// Drawn with inline SVG so it needs no image file and stays sharp at any size.
function Logo() {
  return (
    <div className="logo">
      <svg className="logo-icon" viewBox="0 0 32 32" aria-hidden="true">
        {/* white circle with a small tail, like a map pin */}
        <circle cx="16" cy="15" r="13" fill="#ffffff" />
        <path d="M7 23 L4 30 L12 27 Z" fill="#ffffff" />
        {/* signal arcs + dot, in the current text colour (teal) */}
        <path d="M11 16 A5 5 0 0 1 16 21" stroke="currentColor" strokeWidth="2.4" fill="none" />
        <path d="M11 10.5 A10.5 10.5 0 0 1 21.5 21" stroke="currentColor" strokeWidth="2.4" fill="none" />
        <circle cx="11.5" cy="20.5" r="2" fill="currentColor" />
      </svg>
      <span className="logo-text">kloudspot</span>
    </div>
  );
}

export default Logo;

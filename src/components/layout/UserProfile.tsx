
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./UserProfile.css";

export function UserProfile() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState(
    () => localStorage.getItem("gc_username") || "User"
  );

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("gc_token");
    localStorage.removeItem("gc_username");
    localStorage.removeItem("gc_role");

    setIsOpen(false);

    navigate("/login", { replace: true });
  }

  const initials = username
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="gc-user-profile" ref={menuRef}>
      <button
        type="button"
        className="gc-user-trigger"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <div className="gc-user-avatar">
          {initials || "U"}
        </div>

        <span className="gc-user-name">
          {username}
        </span>

        <svg
          className={`gc-user-chevron ${isOpen ? "open" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="m7 10 5 5 5-5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="gc-user-dropdown" role="menu">
          <div className="gc-user-dropdown-header">
            <div className="gc-user-avatar gc-user-avatar-large">
              {initials || "U"}
            </div>

            <div className="gc-user-details">
              <strong>{username}</strong>
              <span>
                {localStorage.getItem("gc_role") || "Company User"}
              </span>
            </div>
          </div>

          <div className="gc-user-dropdown-divider" />

          <button
            type="button"
            className="gc-user-logout"
            onClick={handleLogout}
            role="menuitem"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 17l5-5-5-5M15 12H3m9-9h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}

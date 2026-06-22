import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaSearch, FaBell, FaCog, FaUserCircle } from "react-icons/fa";

import "../styles/navbar.css";

export default function Navbar({
  sidebarOpen,
  setSidebarOpen,
  searchOpen,
  setSearchOpen,
}) {
  const location = useNavigate();

  const [hidden, setHidden] = useState(false);
  const [lastScroll, setLastScroll] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      const current = window.scrollY;

      setScrolled(current > 20);

      if (current > lastScroll && current > 80) {
        setHidden(true);
      } else {
        setHidden(false);
      }

      setLastScroll(current);
    }

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScroll]);

  const page =
    location.pathname === "/"
      ? "home"
      : location.pathname.startsWith("/animelist")
      ? "list"
      : "";

  return (
    <header
      className={`navbar
      ${hidden ? "navbar-hide" : ""}
      ${scrolled ? "navbar-glass" : ""}
    `}
    >
      <div className="nav-left">
        <button
          className="nav-icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <FaBars />
        </button>

        <div className="logo" onClick={() => navigate("/")}>
          <span className="logo-white">ANIME</span>

          <span className="logo-red">VOID</span>
        </div>
      </div>

      <div className="nav-center">
        <button
          className={page === "home" ? "nav-link active" : "nav-link"}
          onClick={() => navigate("/")}
        >
          Home
        </button>

        <button
          className={page === "list" ? "nav-link active" : "nav-link"}
          onClick={() => navigate("/animelist")}
        >
          Anime List
        </button>
      </div>

      <div className="nav-right">
        <button className="nav-icon" onClick={() => setSearchOpen(!searchOpen)}>
          <FaSearch />
        </button>

        <button className="nav-icon">
          <FaBell />
        </button>

        <button className="nav-icon">
          <FaCog />
        </button>

        <button className="profile">
          <FaUserCircle />
        </button>
      </div>
    </header>
  );
}

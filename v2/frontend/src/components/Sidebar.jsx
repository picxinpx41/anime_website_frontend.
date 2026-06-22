import { useLocation, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaList,
  FaFire,
  FaHistory,
  FaHeart,
  FaClock,
  FaRandom,
  FaTimes,
} from "react-icons/fa";

import "../styles/sidebar.css";

export default function Sidebar({ open, setOpen }) {
  const location = useNavigate();

  const current =
    location.pathname === "/"
      ? "home"
      : location.pathname.startsWith("/animelist")
      ? "list"
      : location.pathname.startsWith("/season")
      ? "season"
      : location.pathname.startsWith("/watch")
      ? "watch"
      : "";

  const menu = [
    {
      icon: <FaHome />,
      text: "Home",
      path: "/",
      active: current === "home",
    },
    {
      icon: <FaList />,
      text: "Anime List",
      path: "/animelist",
      active: current === "list" || current === "season" || current === "watch",
    },
    {
      icon: <FaFire />,
      text: "Trending",
    },
    {
      icon: <FaClock />,
      text: "Recently Added",
    },
    {
      icon: <FaHeart />,
      text: "Favorites",
    },
    {
      icon: <FaHistory />,
      text: "Continue Watching",
    },
    {
      icon: <FaRandom />,
      text: "Random Anime",
      action: async () => {
        const res = await fetch("/api/library");
        const data = await res.json();
        const list = data.library || [];
        if (!list.length) return;
        const anime = list[Math.floor(Math.random() * list.length)];
        navigate(`/watch/${anime.slug}`);
      },
    },
  ];

  return (
    <>
      <div
        className={open ? "sidebar-overlay show" : "sidebar-overlay"}
        onClick={() => setOpen(false)}
      />

      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="sidebar-top">
          <h2>AnimeVoid</h2>

          <button className="close-btn" onClick={() => setOpen(false)}>
            <FaTimes />
          </button>
        </div>

        <div className="sidebar-menu">
          {menu.map((item, index) => (
            <button
              key={index}
              className={item.active ? "sidebar-item active" : "sidebar-item"}
              onClick={async () => {
                if (item.action) {
                  await item.action();
                } else if (item.path) {
                  navigate(item.path);
                }
                setOpen(false);
              }}
            >
              <span className="sidebar-icon">{item.icon}</span>

              <span className="sidebar-text">{item.text}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <h4>Library</h4>

          <div className="sidebar-info">
            <span>Status</span>

            <strong className="online">Backend Online</strong>
          </div>

          <div className="sidebar-info">
            <span>API</span>

            <strong>/api/library</strong>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="version">AnimeVoid v2</div>

          <small>OpenWrt • Docker • Node • Nginx</small>
        </div>
      </aside>
    </>
  );
}

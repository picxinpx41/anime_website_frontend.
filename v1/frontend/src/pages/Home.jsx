import { useEffect, useMemo, useState } from "react";
import "../styles.css";

import { FaBars, FaSearch, FaHome } from "react-icons/fa";
import { MdList } from "react-icons/md";
import { IoArrowBack } from "react-icons/io5";

const API_BASE = "";
const HOME_LIMIT = 18;

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

export default function Home({ goHome, goList, goAnime }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [animeData, setAnimeData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/anime`)
      .then((res) => {
        if (!res.ok) throw new Error(`API failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setAnimeData(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load anime:", err);
        setAnimeData([]);
        setLoading(false);
      });
  }, []);

  const homeAnime = useMemo(() => {
    return shuffleArray(animeData).slice(0, HOME_LIMIT);
  }, [animeData]);

  const searchResults = animeData.filter((anime) => {
    const text = `${anime.title || ""} ${(anime.altTitles || []).join(" ")}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const handleSearchSubmit = () => {
    if (!search.trim()) return;

    const found = searchResults[0];

    if (found) {
      goAnime(found);
      setSearch("");
      setSearchOpen(false);
    } else {
      alert("Anime not found");
    }
  };

  const highlightText = (text) => {
    if (!search.trim()) return text;

    const lowerText = text.toLowerCase();
    const lowerSearch = search.toLowerCase();
    const index = lowerText.indexOf(lowerSearch);

    if (index === -1) return text;

    return (
      <>
        {text.slice(0, index)}
        <span className="highlight">
          {text.slice(index, index + search.length)}
        </span>
        {text.slice(index + search.length)}
      </>
    );
  };

  return (
    <div className="container">
      <div className="navbar">
        <div className="left">
          <FaBars className="icon" onClick={() => setMenuOpen(true)} />

          <span
            className="logo"
            onClick={() => {
              goHome();
              setMenuOpen(false);
            }}
          >
            ANIME
          </span>
        </div>

        <div className="right">
          {searchOpen ? (
            <div className="search-box">
              <IoArrowBack
                className="icon"
                onClick={() => {
                  setSearchOpen(false);
                  setSearch("");
                }}
              />

              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  placeholder="Search anime..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearchSubmit();
                  }}
                  autoFocus
                />

                {search && (
                  <div className="suggestions">
                    {searchResults.length > 0 ? (
                      searchResults.slice(0, 10).map((anime, index) => (
                        <div
                          key={index}
                          className="suggest-item"
                          onClick={() => {
                            goAnime(anime);
                            setSearch("");
                            setSearchOpen(false);
                          }}
                        >
                          {highlightText(anime.title)}
                        </div>
                      ))
                    ) : (
                      <div className="suggest-item">No result</div>
                    )}
                  </div>
                )}
              </div>

              <FaSearch className="icon yellow" onClick={handleSearchSubmit} />
            </div>
          ) : (
            <FaSearch
              className="icon yellow"
              onClick={() => setSearchOpen(true)}
            />
          )}
        </div>
      </div>

      {menuOpen && (
        <div className="overlay" onClick={() => setMenuOpen(false)} />
      )}

      <div className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="close" onClick={() => setMenuOpen(false)}>
          ✖
        </div>

        <ul>
          <li
            className="active"
            onClick={() => {
              goHome();
              setMenuOpen(false);
            }}
          >
            <FaHome className="menu-icon" />
            <span>Home</span>
          </li>

          <li
            onClick={() => {
              goList();
              setMenuOpen(false);
            }}
          >
            <MdList className="menu-icon" />
            <span>Anime List</span>
          </li>
        </ul>
      </div>

      <div className="notice">
        welcome to my anime website
      </div>

      <div className="section-title">Recent Releases</div>

      {loading && (
        <div style={{ padding: "20px", color: "white" }}>
          Loading anime library...
        </div>
      )}

      {!loading && homeAnime.length === 0 && (
        <div style={{ padding: "20px", color: "white" }}>
          No anime found.
        </div>
      )}

      <div className="grid">
        {homeAnime.map((anime, index) => (
          <div
            key={`${anime.folderName || anime.title}-${index}`}
            className="card"
            onClick={() => goAnime(anime)}
          >
            <div className="img-box">
              <img
                src={`${API_BASE}${anime.poster}`}
                alt={anime.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <span className="badge">SUB</span>
            </div>

            <h3>{anime.title}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

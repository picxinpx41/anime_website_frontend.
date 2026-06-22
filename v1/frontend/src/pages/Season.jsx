import { useEffect, useState } from "react";
import "../styles.css";

import { FaBars, FaSearch, FaHome } from "react-icons/fa";
import { MdList } from "react-icons/md";
import { IoArrowBack } from "react-icons/io5";

const API_BASE = "";

export default function Season({ anime, goHome, goList, goWatch, goAnime }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [animeInfo, setAnimeInfo] = useState(anime || null);
  const [allAnime, setAllAnime] = useState([]);

  const animeFolder = anime?.folderName || anime?.title || anime;

  useEffect(() => {
    if (!animeFolder) return;

    fetch(`${API_BASE}/api/anime/${encodeURIComponent(animeFolder)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`API failed: ${res.status}`);
        return res.json();
      })
      .then((data) => setAnimeInfo(data))
      .catch((err) => console.error("Failed to load anime details:", err));
  }, [animeFolder]);

  useEffect(() => {
    fetch(`${API_BASE}/api/anime`)
      .then((res) => res.json())
      .then((data) => setAllAnime(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Failed to load anime list:", err));
  }, []);

  const searchResults = allAnime.filter((item) => {
    const text = `${item.title || ""} ${(item.altTitles || []).join(" ")}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const handleSearchSubmit = () => {
    if (!search.trim()) return;

    const found = searchResults[0];

    if (found && goAnime) {
      goAnime(found);
      setSearch("");
      setSearchOpen(false);
    } else {
      alert("Anime not found");
    }
  };

  if (!animeInfo) {
    return (
      <div className="season-page">
        <div className="navbar">
          <div className="left">
            <FaBars className="icon" />
            <span className="logo" onClick={goHome}>
              ANIME
            </span>
          </div>
        </div>

        <div style={{ color: "white", padding: "20px" }}>
          Loading anime details...
        </div>
      </div>
    );
  }

  const seasons = animeInfo.seasons || [];
  const extras = animeInfo.extras || [];

  return (
    <div className="season-page">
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
                      searchResults.slice(0, 10).map((item, index) => (
                        <div
                          key={index}
                          className="suggest-item"
                          onClick={() => {
                            goAnime(item);
                            setSearch("");
                            setSearchOpen(false);
                          }}
                        >
                          {item.title}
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

      <div className="season-top">
        {animeInfo.title}
        {animeInfo.releaseYear ? ` (${animeInfo.releaseYear})` : ""}
      </div>

      <div className="season-body">
        <img
          className="season-poster"
          src={`${API_BASE}${animeInfo.banner || animeInfo.poster}`}
          alt={animeInfo.title}
          onError={(e) => {
            if (animeInfo.poster) e.currentTarget.src = `${API_BASE}${animeInfo.poster}`;
          }}
        />

        <div className="season-text">
          <h2>
            {animeInfo.title}
            {animeInfo.releaseYear ? ` (${animeInfo.releaseYear})` : ""}
          </h2>

          {animeInfo.type && (
            <p>
              <span className="label">Type:</span> {animeInfo.type}
            </p>
          )}

          {animeInfo.description && (
            <>
              <p>
                <span className="label">Synopsis:</span>
              </p>
              <p className="desc">{animeInfo.description}</p>
            </>
          )}

          {animeInfo.genres?.length > 0 && (
            <p>
              <span className="label">Genres:</span>{" "}
              {animeInfo.genres.join(", ")}
            </p>
          )}

          {animeInfo.releaseYear && (
            <p>
              <span className="label">Released:</span> {animeInfo.releaseYear}
            </p>
          )}

          {animeInfo.status && (
            <p>
              <span className="label">Status:</span> {animeInfo.status}
            </p>
          )}
        </div>
      </div>

      {seasons.length > 0 && (
        <div className="episode-block">
          <h3>Seasons</h3>
          <div className="line"></div>

          {seasons.map((season, index) => (
            <button
              key={index}
              className="season-btn"
              onClick={() => goWatch(season)}
              style={{ marginRight: "10px", marginBottom: "10px" }}
            >
              ▶ {season.replace(/_/g, " ")}
            </button>
          ))}
        </div>
      )}

      {extras.length > 0 && (
        <div className="episode-block">
          <h3>Movie / OVA / Special</h3>
          <div className="line"></div>

          {extras.map((extra, index) => (
            <button
              key={index}
              className="season-btn"
              onClick={() => goWatch(extra)}
              style={{ marginRight: "10px", marginBottom: "10px" }}
            >
              ▶ {extra.replace(/_/g, " ")}
            </button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "center" }}>
        <button className="comment-btn">Show Comments</button>
      </div>
    </div>
  );
}

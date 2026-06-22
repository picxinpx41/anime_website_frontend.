import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaTimes, FaClock, FaFire } from "react-icons/fa";

import "../styles/searchoverlay.css";

export default function SearchOverlay({ open, setOpen }) {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");

  const [results, setResults] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);

        if (!res.ok) throw new Error();

        const data = await res.json();

        setResults(data.results ?? []);
        c;
      } catch (err) {
        console.error(err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  function openAnime(anime) {
    setOpen(false);

    navigate(`/season/${anime.slug}`);
  }

  return (
    <div className="search-overlay">
      <div className="search-backdrop" onClick={() => setOpen(false)} />

      <div className="search-window">
        <div className="search-header">
          <div className="search-input-wrapper">
            <FaSearch />

            <input
              autoFocus
              value={query}
              placeholder="Search anime..."
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <button className="search-close" onClick={() => setOpen(false)}>
            <FaTimes />
          </button>
        </div>

        {!query && (
          <>
            <div className="search-section">
              <h3>
                <FaFire />
                Trending
              </h3>

              <p>Start typing to search your AnimeVoid library.</p>
            </div>

            <div className="search-section">
              <h3>
                <FaClock />
                Recent Searches
              </h3>

              <p>Search history will appear here.</p>
            </div>
          </>
        )}

        {query && (
          <div className="search-results">
            {loading && (
              <div className="search-loading">
                Searching AnimeVoid Library...
              </div>
            )}

            {!loading && results.length === 0 && (
              <div className="search-empty">
                <FaSearch size={42} />

                <h3>No Anime Found</h3>

                <p>Try another keyword.</p>
              </div>
            )}

            {!loading &&
              results.map((anime) => (
                <button
                  key={anime.slug}
                  className="search-card"
                  onClick={() => openAnime(anime)}
                >
                  <div className="search-poster">
                    {anime.poster ? (
                      <img
                        src={anime.poster}
                        alt={anime.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="poster-placeholder">AV</div>
                    )}
                  </div>

                  <div className="search-meta">
                    <h4>{anime.title}</h4>

                    <span>{anime.year ?? "Unknow"}</span>

                    <small>{anime.type || "TV"}</small>

                    {anime.rating != null && (
                      <div className="search-rating">
                        ⭐ {Number(anime.rating).toFixed(1)}
                      </div>
                    )}
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

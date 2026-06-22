import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaSearch, FaFilter, FaTimes, FaSyncAlt } from "react-icons/fa";

import "../styles/Animelist.css";

export default function Animelist() {
  const [library, setLibrary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("default");

  async function loadLibrary() {
    try {
      setLoading(true);

      const res = await fetch("/api/library");

      if (!res.ok) {
        throw new Error("Failed to load library");
      }

      const data = await res.json();

      setLibrary(data.library || []);

      setError("");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLibrary();
  }, []);

  const genres = useMemo(() => {
    const set = new Set();

    library.forEach((anime) => {
      (anime.genres || []).forEach((g) => set.add(g));
    });

    return ["All", ...Array.from(set).sort()];
  }, [library]);

  const filteredAnime = useMemo(() => {
    let list = [...library];

    if (search.trim()) {
      const q = search.toLowerCase();

      list = list.filter(
        (anime) =>
          anime.title?.toLowerCase().includes(q) ||
          anime.slug?.toLowerCase().includes(q)
      );
    }

    if (genre !== "All") {
      list = list.filter((anime) => (anime.genres || []).includes(genre));
    }

    if (status !== "All") {
      list = list.filter((anime) => anime.status === status);
    }

    switch (sort) {
      case "az":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;

      case "za":
        list.sort((a, b) => b.title.localeCompare(a.title));
        break;

      case "rating":
        list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
        break;

      case "year":
        list.sort(
          (a, b) => Number(b.releaseYear || 0) - Number(a.releaseYear || 0)
        );
        break;

      default:
        break;
    }

    return list;
  }, [library, search, genre, status, sort]);

  if (loading) {
    return <div className="anime-loading">Loading Anime Library...</div>;
  }

  if (error) {
    return (
      <div className="anime-error">
        <h2>Unable to load library</h2>

        <p>{error}</p>

        <button onClick={loadLibrary}>
          <FaSuncAlt size={18} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="animelist-page">
      <div className="library-header">
        <div>
          <h1>Anime Library</h1>

          <p>{filteredAnime.length} Anime Available</p>
        </div>

        <button className="refresh-btn" onClick={loadLibrary}>
          <FaSyncAlt size={18} />
          Refresh
        </button>
      </div>
      <div className="library-toolbar">
        <div className="search-box">
          <FaSearch size={18} />

          <input
            type="text"
            placeholder="Search anime..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button className="clear-btn" onClick={() => setSearch("")}>
              <FaTimes size={16} />
            </button>
          )}
        </div>

        <div className="filter-group">
          <div className="filter-select">
            <FaFilter size={17} />

            <select value={genre} onChange={(e) => setGenre(e.target.value)}>
              {genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <select
            value={status}
            className="status-select"
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Releasing">Releasing</option>
            <option value="Upcoming">Upcoming</option>
          </select>

          <select
            value={sort}
            className="sort-select"
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Default</option>
            <option value="az">A-Z</option>
            <option value="za">Z-A</option>
            <option value="rating">Highest Rating</option>
            <option value="year">Newest</option>
          </select>
        </div>
      </div>

      <div className="genre-chips">
        {genres.map((g) => (
          <button
            key={g}
            className={genre === g ? "genre-chip active" : "genre-chip"}
            onClick={() => setGenre(g)}
          >
            {g}
          </button>
        ))}
      </div>

      {filteredAnime.length === 0 ? (
        <div className="empty-library">
          <h2>No Anime Found</h2>
          <p>Try another search or filter.</p>
        </div>
      ) : (
        <div className="anime-grid">
          {filteredAnime.map((anime) => (
            <Link
              key={anime.slug}
              to={`/season/${anime.slug}`}
              className="anime-card"
            >
              <div className="anime-poster">
                <img
                  src={anime.poster || anime.banner}
                  alt={anime.title}
                  loading="lazy"
                />

                <div className="anime-overlay">
                  <span>{anime.status || "Unknown"}</span>
                </div>
              </div>

              <div className="anime-info">
                <h3>{anime.title}</h3>

                <p>
                  {anime.releaseYear || "----"} • {anime.type || "TV"}
                </p>

                <div className="anime-tags">
                  {(anime.genres || []).slice(0, 3).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

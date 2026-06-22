import { useEffect, useMemo, useState } from "react";
import "../styles.css";

import { FaBars, FaSearch, FaHome } from "react-icons/fa";
import { MdList } from "react-icons/md";
import { IoArrowBack } from "react-icons/io5";

const API_BASE = "";
const EPISODE_PAGE_SIZE = 50;

function cleanEpisodeName(fileName) {
  if (!fileName) return "";

  return fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/_/g, " ")
    .replace(/-/g, " ");
}

export default function Watch({
  anime,
  folder,
  episode,
  setEpisode,
  goHome,
  goList,
  goSeason,
  goAnime,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [episodes, setEpisodes] = useState([]);
  const [currentEpisode, setCurrentEpisode] = useState(episode || null);
  const [allAnime, setAllAnime] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(EPISODE_PAGE_SIZE);

  const animeFolder = anime?.folderName || anime?.title || anime;
  const animeTitle = anime?.title || animeFolder;

  useEffect(() => {
    if (!animeFolder) return;

    setLoading(true);
    setEpisodes([]);
    setCurrentEpisode(null);
    setVisibleCount(EPISODE_PAGE_SIZE);

    const url = folder
      ? `${API_BASE}/api/anime/${encodeURIComponent(animeFolder)}/${encodeURIComponent(folder)}`
      : `${API_BASE}/api/anime/${encodeURIComponent(animeFolder)}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`API failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const eps = Array.isArray(data.episodes) ? data.episodes : [];

        setEpisodes(eps);

        if (eps.length > 0) {
          const firstEpisode = episode || eps[0];
          setCurrentEpisode(firstEpisode);

          if (setEpisode) {
            setEpisode(firstEpisode);
          }
        }

        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load episodes:", err);
        setLoading(false);
      });
  }, [animeFolder, folder]);

  useEffect(() => {
    fetch(`${API_BASE}/api/anime`)
      .then((res) => res.json())
      .then((data) => setAllAnime(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Failed to load anime search:", err));
  }, []);

  const currentIndex = episodes.findIndex((ep) => ep === currentEpisode);

  const videoUrl =
    currentEpisode && folder
      ? `${API_BASE}/stream/${encodeURIComponent(animeFolder)}/${encodeURIComponent(folder)}/${encodeURIComponent(currentEpisode)}`
      : currentEpisode
      ? `${API_BASE}/stream/${encodeURIComponent(animeFolder)}/${encodeURIComponent(currentEpisode)}`
      : "";

  const visibleEpisodes = useMemo(() => {
    return episodes.slice(0, visibleCount);
  }, [episodes, visibleCount]);

  const searchResults = allAnime.filter((item) => {
    const text = `${item.title || ""} ${(item.altTitles || []).join(" ")}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const selectEpisode = (ep) => {
    setCurrentEpisode(ep);

    if (setEpisode) {
      setEpisode(ep);
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const playPrevious = () => {
    if (currentIndex > 0) {
      selectEpisode(episodes[currentIndex - 1]);
    }
  };

  const playNext = () => {
    if (currentIndex >= 0 && currentIndex < episodes.length - 1) {
      selectEpisode(episodes[currentIndex + 1]);
    }
  };

  const handleEpisodeNumberSearch = (value) => {
    const number = value.trim();

    if (!number) return;

    const foundIndex = episodes.findIndex((ep, index) => {
      const epText = ep.toLowerCase();
      const epNumber = String(index + 1);

      return epText.includes(number.toLowerCase()) || epNumber === number;
    });

    if (foundIndex !== -1) {
      setVisibleCount(Math.max(EPISODE_PAGE_SIZE, foundIndex + 1));
      selectEpisode(episodes[foundIndex]);
    }
  };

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

  return (
    <div className="watch-page">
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

          {folder && (
            <li
              onClick={() => {
                goSeason();
                setMenuOpen(false);
              }}
            >
              <MdList className="menu-icon" />
              <span>Seasons</span>
            </li>
          )}
        </ul>
      </div>

      <div className="watch-info">
        <h3>
          {animeTitle}
          {folder ? ` - ${folder.replace(/_/g, " ")}` : ""}
        </h3>

        {currentEpisode && (
          <p className="desc">Now Playing: {cleanEpisodeName(currentEpisode)}</p>
        )}
      </div>

      <div className="video-container">
        <div className="video-wrapper">
          {loading && (
            <div style={{ color: "white", padding: "25px" }}>
              Loading episodes...
            </div>
          )}

          {!loading && !currentEpisode && (
            <div style={{ color: "white", padding: "25px" }}>
              No playable episode found.
            </div>
          )}

          {currentEpisode && (
            <video key={videoUrl} controls playsInline preload="metadata">
              <source src={videoUrl} />
              Your browser does not support video playback.
            </video>
          )}
        </div>
      </div>

      <div className="episode-nav">
        <button
          className="nav-btn"
          onClick={playPrevious}
          disabled={currentIndex <= 0}
        >
          ‹ Prev
        </button>

        <button className="all-btn">All Episodes</button>

        <button
          className="nav-btn"
          onClick={playNext}
          disabled={currentIndex === -1 || currentIndex >= episodes.length - 1}
        >
          Next ›
        </button>
      </div>

      <div className="episode-section">
        <div className="episode-header">
          <h3>List of episodes:</h3>

          <input
            type="text"
            placeholder="Number of Ep"
            onChange={(e) => handleEpisodeNumberSearch(e.target.value)}
          />
        </div>

        <div className="episode-list">
          {visibleEpisodes.map((ep, index) => (
            <div
              key={index}
              className={`episode-item ${currentEpisode === ep ? "active" : ""}`}
              onClick={() => selectEpisode(ep)}
            >
              <span className="ep-num">{index + 1}</span>
              <span>{cleanEpisodeName(ep)}</span>
            </div>
          ))}
        </div>

        {visibleCount < episodes.length && (
          <div style={{ display: "flex", justifyContent: "center", padding: "20px" }}>
            <button
              className="season-btn"
              onClick={() =>
                setVisibleCount((count) =>
                  Math.min(count + EPISODE_PAGE_SIZE, episodes.length)
                )
              }
            >
              Load More Episodes ({Math.min(visibleCount, episodes.length)} / {episodes.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

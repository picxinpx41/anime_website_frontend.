import { useEffect, useMemo, useState } from "react";
import "../styles.css";
import "../list.css";

import { FaBars, FaSearch, FaHome } from "react-icons/fa";
import { MdList } from "react-icons/md";
import { IoArrowBack } from "react-icons/io5";

const API_BASE = "";
const letters = ["All", "#", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"];

export default function Animelist({ goHome, goAnime }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [animeData, setAnimeData] = useState([]);
  const [activeLetter, setActiveLetter] = useState("All");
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
        console.error("Failed to load anime list:", err);
        setAnimeData([]);
        setLoading(false);
      });
  }, []);

  const filteredAnime = useMemo(() => {
    let result = animeData;

    if (activeLetter !== "All") {
      result = result.filter((anime) => {
        const first = (anime.title || "").trim()[0]?.toUpperCase();

        if (activeLetter === "#") {
          return first && !/[A-Z]/.test(first);
        }

        return first === activeLetter;
      });
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((anime) => {
        const text = `${anime.title || ""} ${(anime.altTitles || []).join(" ")}`.toLowerCase();
        return text.includes(q);
      });
    }

    return result;
  }, [animeData, activeLetter, search]);

  const handleSearchSubmit = () => {
    if (!search.trim()) return;

    const found = filteredAnime[0];

    if (found) {
      goAnime(found);
      setSearch("");
      setSearchOpen(false);
    } else {
      alert("Anime not found");
    }
  };

  return (
    <div className="list-page">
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

          <li className="active">
            <MdList className="menu-icon" />
            <span>Anime List</span>
          </li>
        </ul>
      </div>

      <div className="list-banner">
        <h1>Anime List</h1>

        <div className="pagination">
          <span className="active">1</span>
          <span>2</span>
          <span>3</span>
          <span>4</span>
          <span>5</span>
        </div>
      </div>

      <div className="letter-filter">
        {letters.map((letter) => (
          <button
            key={letter}
            className={activeLetter === letter ? "active" : ""}
            onClick={() => setActiveLetter(letter)}
          >
            {letter}
          </button>
        ))}
      </div>

      {loading && (
        <div style={{ padding: "20px", color: "white" }}>
          Loading anime list...
        </div>
      )}

      {!loading && filteredAnime.length === 0 && (
        <div style={{ padding: "20px", color: "white" }}>
          No anime found.
        </div>
      )}

      <div className="anime-name-list">
        {filteredAnime.map((anime, index) => (
          <div
            key={`${anime.folderName || anime.title}-${index}`}
            className="anime-name-item"
            onClick={() => goAnime(anime)}
          >
            {anime.title}
          </div>
        ))}
      </div>
    </div>
  );
}

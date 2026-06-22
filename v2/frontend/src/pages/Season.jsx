import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "../styles/Season.css";

export default function Season() {
  const { slug } = useParams();

  const navigate = useNavigate();

  const [anime, setAnime] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnime() {
      try {
        const res = await fetch(`/api/anime/${slug}`);

        if (!res.ok) {
          throw new Error("Anime not found");
        }

        const data = await res.json();

        setAnime(data.anime);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadAnime();
  }, [slug]);

  if (loading) {
    return (
      <div className="season-loading">
        <div className="loader" />
        <p>Loading Seasons...</p>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="season-empty">
        <h2>Anime Not Found</h2>

        <button onClick={() => navigate("/animelist")}>Back To Library</button>
      </div>
    );
  }

  return (
    <main className="season-page">
      <section
        className="season-hero"
        style={{
          backgroundImage: `url(${anime.banner || anime.poster})`,
        }}
      >
        <div className="season-overlay" />

        <div className="season-content">
          <span>{anime.type}</span>

          <h1>{anime.title}</h1>

          <p>
            {anime.description ||
              "Browse available seasons and start watching instantly."}
          </p>
        </div>
      </section>

      <div className="season-container">
        <div className="season-grid">
          {(anime.seasons || []).map((season) => (
            <div key={season.number} className="season-card">
              <div className="season-card-header">
                <h2>{season.title}</h2>

                <span>{season.episodes.length || 0} Episodes</span>
              </div>

              <div className="season-preview">
                {(season.episodes || []).slice(0, 4).map((episode) => (
                  <div key={episode.number} className="season-thumb">
                    {anime.poster ? (
                      <img src={anime.poster || anime.banner} alt={anime.title} />
                    ) : (
                      <div className="poster-placeholder">
                        {anime.title.charAt(0)}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="season-list">
                {(season.episodes || []).map((episode) => (
                  <button
                    key={episode.number}
                    className="season-item"
                    onClick={() =>
                      navigate(
                        `/watch/${anime.slug}/${season.number}/${episode.number}`
                      )
                    }
                  >
                    <span>Episode {episode.number}</span>

                    <small>{episode.title || 'Episode ${episode.number}'}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className="season-footer">
        <h3>{anime.title}</h3>

        <small>{anime.seasonsCount || (anime.seasons || []).length} Seasons</small>
      </footer>
    </main>
  );
}

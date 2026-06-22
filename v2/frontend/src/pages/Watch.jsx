import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "../styles/Watch.css";

export default function Watch() {
  const { slug, season, episode } = useParams();

  const navigate = useNavigate();

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEpisode() {
      try {
        const res = await fetch(
          `/api/watch/${slug}/${season || 1}/${episode || 1}`
        );

        if (!res.ok) {
          throw new Error("Episode not found");
        }

        const json = await res.json();

        setData(json);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadEpisode();
  }, [slug, season, episode]);

  if (loading) {
    return (
      <div className="watch-loading">
        <div className="loader" />
        <p>Loading Anime...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="watch-notfound">
        <h2>Anime Not Found</h2>

        <button onClick={() => navigate("/animelist")}>Back To Library</button>
      </div>
    );
  }

  const {
    anime,
    season: seasonInfo,
    episode: currentEpisode,
    navigation,
    episodeList,
    recommended,
  } = data;

  function openEpisode(number) {
    navigate(`/watch/${anime.slug}/${seasonInfo.number}/${number}`);
  }

  return (
    <main className="watch-page">
      <section className="watch-player">
        <div className="video-player">
          <div className="video-placeholder">
            <div className="play-circle">▶</div>

            <p>{currentEpisode.title}</p>
          </div>
        </div>

        <div className="watch-info">
          <h1>{anime.title}</h1>

          <p>
            Season {seasonInfo.number} • Episode {currentEpisode.number}
          </p>

          <div className="watch-actions">
            {navigation.previous && (
              <button
                className="secondary-btn"
                onClick={() => openEpisode(navigation.previous)}
              >
                ◀ Previous
              </button>
            )}

            {navigation.next && (
              <button
                className="play-btn"
                onClick={() => openEpisode(navigation.next)}
              >
                Next ▶
              </button>
            )}
          </div>
        </div>
      </section>

      <aside className="episode-panel">
        <div className="episode-header">
          <h2>{seasonInfo.title}</h2>

          <span>{episodeList.length} Episodes</span>
        </div>

        <div className="episode-list">
          {episodeList.map((ep) => (
            <button
              key={ep.number}
              className={
                ep.number === currentEpisode.number
                  ? "episode-item active"
                  : "episode-item"
              }
              onClick={() => openEpisode(ep.number)}
            >
              <span>Episode {ep.number}</span>

              <small>{ep.title}</small>
            </button>
          ))}
        </div>
      </aside>

      {recommended?.length > 0 && (
        <section className="related-section">
          <h2>You May Also Like</h2>

          <div className="related-grid">
            {recommended.map((item) => (
              <div
                key={item.slug}
                className="related-card"
                onClick={() => navigate(`/season/${item.slug}`)}
              >
                <div className="related-poster">
                  <img src={item.poster} alt={item.title} />
                </div>

                <div className="related-info">
                  <h3>{item.title}</h3>

                  <span>{item.type}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="watch-footer">
        <small>AnimeVoid • Self Hosted Streaming Platform</small>
      </footer>
    </main>
  );
}

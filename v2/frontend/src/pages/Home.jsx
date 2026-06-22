import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Home.css";

export default function Home() {
  const navigate = useNavigate();

  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const library = useMemo(() => {
    return [...recent, ...trending];
  }, [recent, trending]);

  useEffect(() => {
    async function loadHome() {
      try {
        const res = await fetch("/api/home");

        if (!res.ok) {
          throw new Error("Unable to load home");
        }

        const data = await res.json();

        setHomeData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadHome();
  }, []);

  const featured = useMemo(() => {
    return homeData?.hero?.[0] || null;
  }, [homeData]);

  const trending = useMemo(() => {
    return homeData?.trending || [];
  }, [homeData]);

  const recent = useMemo(() => {
    return homeData?.recent || [];
  }, [homeData]);

  function openAnime(anime) {
    navigate(`/season/${anime.slug}`);
  }

  function Row({ title, items }) {
    if (!items.length) return null;

    return (
      <section className="home-row">
        <div className="row-header">
          <h2>{title}</h2>

          <button className="row-more" onClick={() => navigate("/animelist")}>
            View All →
          </button>
        </div>

        <div className="row-scroll">
          {items.map((anime) => (
            <div
              key={anime.slug}
              className="anime-card"
              onClick={() => openAnime(anime)}
            >
              <div className="anime-poster">
                {anime.poster ? (
                  <img src={anime.poster} alt={anime.title} loading="lazy" />
                ) : (
                  <div className="poster-placeholder">
                    {anime.title?.charAt(0)}
                  </div>
                )}
              </div>

              <div className="anime-info">
                <h3>{anime.title}</h3>

                <span>
                  {anime.type} • ⭐ {anime.rating?.toFixed(1) ?? "N/A"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <div className="home-loading">
        <div className="loader" />
        <p>Loading AnimeVoid...</p>
      </div>
    );
  }

  return (
    <main className="home-page">
      {featured && (
        <section className="hero-banner">
          <div className="hero-backdrop">
            <img
              src={featured.banner ?? featured.poster}
              alt={featured.title}
            />
          </div>

          <div className="hero-overlay" />

          <div className="hero-content">
            <span className="hero-badge">ANIMEVOID ORIGINAL EXPERIENCE</span>

            <h1>{featured.title}</h1>

            <p>
              {featured.description ||
                "Watch in high quality with fast streaming, automatic episode detection and beautiful library management."}
            </p>

            <div className="hero-buttons">
              <button className="play-btn" onClick={() => navigate('/season/${featured.slug}')}>
                ▶ Watch Now
              </button>

              <button
                className="info-btn"
                onClick={() => navigate("/animelist")}
              >
                Browse Library
              </button>
            </div>
          </div>
        </section>
      )}

      <Row title="🔥 Trending Now" items={trending} />

      <Row title="🆕 Recently Added" items={recent} />

      <footer className="home-footer">
        <h3>AnimeVoid</h3>

        <p>Your personal self-hosted anime streaming platform.</p>

        <small>
          {homeData?.stats?.anime ?? library.length} Anime •{" "}
          {homeData?.stats?.episodes ?? 0} Episodes
        </small>
      </footer>
    </main>
  );
}

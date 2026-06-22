import { useState } from "react";

import Home from "./pages/Home";
import Animelist from "./pages/Animelist";
import Season from "./pages/Season";
import Watch from "./pages/Watch";

const API_BASE = "";

export default function App() {
  const [page, setPage] = useState("home");
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [selectedEpisode, setSelectedEpisode] = useState(null);

  const openAnime = async (anime) => {
    try {
      const animeFolder = anime.folderName || anime.title;

      const res = await fetch(
        `${API_BASE}/api/anime/${encodeURIComponent(animeFolder)}`
      );

      if (!res.ok) {
        throw new Error(`Failed to load anime details: ${res.status}`);
      }

      const fullAnime = await res.json();

      setSelectedAnime(fullAnime);
      setSelectedFolder(null);
      setSelectedEpisode(null);

      const hasSeasons = fullAnime.seasons && fullAnime.seasons.length > 0;
      const hasExtras = fullAnime.extras && fullAnime.extras.length > 0;
      const hasRootEpisodes =
        fullAnime.episodes && fullAnime.episodes.length > 0;

      if (hasSeasons || hasExtras) {
        setPage("season");
        return;
      }

      if (hasRootEpisodes) {
        setPage("watch");
        return;
      }

      if (fullAnime.layout === "seasonal") {
        setPage("season");
        return;
      }

      setPage("watch");
    } catch (err) {
      console.error("Failed to open anime:", err);
      alert("Failed to open anime. Check backend/proxy.");
    }
  };

  const openFolder = (folderName) => {
    setSelectedFolder(folderName);
    setSelectedEpisode(null);
    setPage("watch");
  };

  return (
    <>
      {page === "home" && (
        <Home
          goHome={() => setPage("home")}
          goList={() => setPage("list")}
          goAnime={openAnime}
        />
      )}

      {page === "list" && (
        <Animelist
          goHome={() => setPage("home")}
          goAnime={openAnime}
        />
      )}

      {page === "season" && selectedAnime && (
        <Season
          anime={selectedAnime}
          goHome={() => setPage("home")}
          goList={() => setPage("list")}
          goWatch={openFolder}
          goAnime={openAnime}
        />
      )}

      {page === "watch" && selectedAnime && (
        <Watch
          anime={selectedAnime}
          folder={selectedFolder}
          episode={selectedEpisode}
          setEpisode={setSelectedEpisode}
          goHome={() => setPage("home")}
          goList={() => setPage("list")}
          goSeason={() => setPage("season")}
          goAnime={openAnime}
        />
      )}
    </>
  );
}

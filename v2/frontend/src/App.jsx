import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import SearchOverlay from "./components/SearchOverlay";

import Home from "./pages/Home";
import Animelist from "./pages/Animelist";
import Season from "./pages/Season";
import Watch from "./pages/Watch";

import { useState } from "react";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <Navbar
        onMenu={() => setSidebarOpen(true)}
        onSearch={() => setSearchOpen(true)}
      />

      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <SearchOverlay open={searchOpen} setOpen={setSearchOpen} />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/animelist" element={<Animelist />} />

        <Route path="/season/:slug" element={<Season />} />

        <Route path="/watch/:slug/:season/:episode" element={<Watch />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import Notes from "./Notes.tsx";
import Svarog from "./Svarog.tsx";
import Badminton from "./Badminton.tsx";
import Timer from "./Timer.tsx";
import Hobbies from "./hobbies/HobbiesPage.tsx";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import "./index.css";
import "./App.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Router>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/badminton" element={<Badminton />} />
        <Route path="/timer" element={<Timer />} />
        <Route path="/hobbies" element={<Hobbies />} />
        <Route path="/hobbies/:hobby" element={<Hobbies />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/svarog" element={<Svarog />} />
      </Routes>
    </Router>
  </React.StrictMode>
);

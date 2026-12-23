import React, { useEffect, useState } from "react";
import { api } from "@course/ui/api";
import Feedback from "./pages/Feedback.jsx";
import Practice from "./pages/Practice.jsx";
import Profiles from "./pages/Profiles.jsx";

const PAGES = { Profiles, Practice, Feedback };

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/profiles").then((rows) => {
      setProfiles(rows);
      setProfileId((current) => current || rows[0]?._id || "");
    }).catch((err) => setError(err.message));
  }, []);

  function addProfile(profile) {
    setProfiles((rows) => [profile, ...rows]);
    setProfileId(profile._id);
  }

  const Page = PAGES[page];
  return (
    <>
      <header>
        <strong>Interview preparation</strong>
        <nav>
          {Object.keys(PAGES).map((name) => (
            <button key={name} aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)}>{name}</button>
          ))}
        </nav>
      </header>
      <main>
        {error && <p className="error" role="alert">{error}</p>}
        {page !== "Profiles" && (
          <label>Profile
            <select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
              {!profiles.length && <option value="">Create a profile first</option>}
              {profiles.map((p) => <option key={p._id} value={p._id}>{p.role} ({p.experienceLevel})</option>)}
            </select>
          </label>
        )}
        {(page === "Profiles" || profileId) && (
          <Page key={page + profileId} profiles={profiles} profileId={profileId} onCreated={addProfile} />
        )}
      </main>
    </>
  );
}

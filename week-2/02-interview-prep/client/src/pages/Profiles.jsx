import React, { useState } from "react";
import { api } from "@course/ui/api";
import { useAction } from "@course/ui/useAction";

const EMPTY = { role: "", experienceLevel: "Beginner", topics: "" };

export default function Profiles({ profiles, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const { busy, error, run } = useAction();
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function submit(e) {
    e.preventDefault();
    run(async () => {
      const topics = form.topics.split(",").map((t) => t.trim()).filter(Boolean);
      onCreated(await api("/profiles", "POST", { ...form, topics }));
      setForm(EMPTY);
    });
  }

  return (
    <>
      <h1>Profiles</h1>
      <form className="panel" onSubmit={submit}>
        <div className="row">
          <label>Role<input required maxLength={100} value={form.role} onChange={set("role")} placeholder="Frontend Developer" /></label>
          <label>Experience level
            <select value={form.experienceLevel} onChange={set("experienceLevel")}>
              {["Beginner", "Intermediate", "Advanced"].map((level) => <option key={level}>{level}</option>)}
            </select>
          </label>
        </div>
        <label>Topics, separated by commas<input required value={form.topics} onChange={set("topics")} placeholder="JavaScript, React" /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? "Creating…" : "Create profile"}</button>
      </form>
      {profiles.map((p) => (
        <section className="panel" key={p._id}>
          <h2>{p.role}</h2>
          <span className="tag">{p.experienceLevel}</span> {p.topics.join(", ")}
        </section>
      ))}
    </>
  );
}

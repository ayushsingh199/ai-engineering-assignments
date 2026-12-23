import React, { useState } from "react";
import { api } from "@course/ui/api";
import { useAction } from "@course/ui/useAction";

const DEFAULTS = [
  { name: "Functionality", description: "Meets the assignment requirements." },
  { name: "Validation", description: "Rejects invalid input clearly." },
  { name: "Error handling", description: "Handles failures without leaking internals." },
  { name: "Code organization", description: "Separates responsibilities." },
];

export default function RubricForm({ onCreated }) {
  const [title, setTitle] = useState("");
  const [assignmentInstructions, setInstructions] = useState("");
  const [criteria, setCriteria] = useState(DEFAULTS);
  const { busy, error, run } = useAction();
  const edit = (index, field) => (e) =>
    setCriteria(criteria.map((c, i) => (i === index ? { ...c, [field]: e.target.value } : c)));

  function submit(e) {
    e.preventDefault();
    run(async () => onCreated(await api("/rubrics", "POST", { title, assignmentInstructions, criteria })));
  }

  return (
    <form className="panel" onSubmit={submit}>
      <label>Title<input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label>Assignment instructions<textarea required maxLength={5000} value={assignmentInstructions} onChange={(e) => setInstructions(e.target.value)} /></label>
      <h2>Criteria</h2>
      {criteria.map((c, i) => (
        <div className="row" key={i}>
          <label>Name<input required maxLength={100} value={c.name} onChange={edit(i, "name")} /></label>
          <label>Description<input required maxLength={1000} value={c.description} onChange={edit(i, "description")} /></label>
        </div>
      ))}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button disabled={busy}>Save rubric</button>
        <button type="button" className="secondary" disabled={criteria.length >= 20} onClick={() => setCriteria([...criteria, { name: "", description: "" }])}>Add criterion</button>
        <button type="button" className="secondary" disabled={criteria.length === 1} onClick={() => setCriteria(criteria.slice(0, -1))}>Remove last</button>
      </div>
    </form>
  );
}

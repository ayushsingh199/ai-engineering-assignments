import React, { useState } from "react";
import { api } from "@course/ui/api";
import { useAction } from "@course/ui/useAction";

export default function SubmissionForm({ rubrics, onCreated }) {
  const [form, setForm] = useState({ rubricId: "", projectName: "", summary: "", codeExcerpt: "" });
  const { busy, error, run } = useAction();
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function submit(e) {
    e.preventDefault();
    run(async () => onCreated(await api("/submissions", "POST", form)));
  }

  return (
    <form className="panel" onSubmit={submit}>
      <p className="muted">Use synthetic projects only. Submissions are sent to Gemini.</p>
      <label>Rubric
        <select required value={form.rubricId} onChange={set("rubricId")}>
          <option value="">Choose a rubric</option>
          {rubrics.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
        </select>
      </label>
      <label>Project name<input required maxLength={200} value={form.projectName} onChange={set("projectName")} /></label>
      <label>Summary<textarea required maxLength={5000} value={form.summary} onChange={set("summary")} /></label>
      <label>Code excerpt (optional)<textarea maxLength={20000} value={form.codeExcerpt} onChange={set("codeExcerpt")} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>Save submission</button>
    </form>
  );
}

import React, { useState } from "react";
import { api } from "../services/api.js";

/** Generate, edit and approve an AI plan. Nothing is saved until the student confirms. */
export default function AiPlanPreview({ goals, onSaved }) {
  const [goalId, setGoalId] = useState("");
  const [preview, setPreview] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function discard() {
    setPreview(null);
    setText("");
    setError("");
  }

  async function run(label, action) {
    if (busy) return;
    setBusy(label);
    setError("");
    setSaved(false);
    try {
      await action();
    } catch (err) {
      if (err.status === 409) discard();
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  const generate = () => run("Generating preview…", async () => {
    const next = await api("/plans/preview", "POST", { goalId });
    setPreview(next);
    setText(next.generatedPlan);
  });

  const confirm = () => run("Saving plan…", async () => {
    const { goalVersion, previewId } = preview;
    await api("/plans/confirm", "POST", { goalId, goalVersion, previewId, generatedPlan: text });
    discard();
    setSaved(true);
    await onSaved();
  });

  return (
    <section className="panel">
      <h2>Create a plan with AI</h2>
      <label>
        Study goal
        <select disabled={!!busy} value={goalId} onChange={(e) => { setGoalId(e.target.value); setSaved(false); discard(); }}>
          <option value="">Select a goal</option>
          {goals.map((g) => <option key={g._id} value={g._id}>{g.subject}</option>)}
        </select>
      </label>
      {error && <div className="error" role="alert">{error}</div>}
      {preview && (
        <label>
          Preview, not saved yet: {preview.days} day{preview.days === 1 ? "" : "s"}, {preview.availableHours} hours in total
          <textarea rows={14} maxLength={50000} disabled={!!busy} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      )}
      <div className="actions">
        {preview && <button disabled={!!busy || !text.trim()} onClick={confirm}>Confirm and save</button>}
        <button className={preview ? "secondary" : ""} disabled={!!busy || !goalId} onClick={generate}>{preview ? "Regenerate" : "Generate preview"}</button>
        {preview && <button className="secondary" disabled={!!busy} onClick={discard}>Discard</button>}
      </div>
      {(busy || saved) && <p role="status">{busy || "Plan saved."}</p>}
    </section>
  );
}

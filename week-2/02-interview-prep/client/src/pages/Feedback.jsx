import React, { useEffect, useState } from "react";
import { api } from "@course/ui/api";
import { useAction } from "@course/ui/useAction";

export default function Feedback({ profileId }) {
  const [reviews, setReviews] = useState(null);
  const { error, run } = useAction();
  useEffect(() => { run(async () => setReviews(await api(`/profiles/${profileId}/reviews`))); }, []);

  return (
    <>
      <h1>Feedback history</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {!reviews && !error && <p role="status">Loading…</p>}
      {reviews?.length === 0 && <p>No feedback yet. Answer a question on the Practice page.</p>}
      {reviews?.map((r) => (
        <article className="panel" key={r._id}>
          <h2>{r.question}</h2>
          <p className="muted">{new Date(r.createdAt).toLocaleString()} · {r.rubric} rubric</p>
          <pre className="text">{r.answer}</pre>
          <p className="text">{r.feedback}</p>
        </article>
      ))}
    </>
  );
}

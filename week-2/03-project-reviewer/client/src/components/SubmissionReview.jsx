import React, { useEffect, useState } from "react";
import { api } from "@course/ui/api";
import { useAction } from "@course/ui/useAction";

export default function SubmissionReview({ submission, rubric, onApproved }) {
  const [reviews, setReviews] = useState([]);
  const { busy, error, run } = useAction();
  const path = `/submissions/${submission._id}/reviews`;
  const approved = reviews.some((review) => review.status === "approved");

  useEffect(() => { run(async () => setReviews(await api(path))); }, []);

  const generate = () => run(async () => {
    const review = await api(path, "POST");
    setReviews((rows) => [review, ...rows]);
  });
  const approve = (id, finalFeedback) => run(async () => {
    const saved = await api(`/reviews/${id}/approve`, "PATCH", { finalFeedback });
    setReviews((rows) => rows.map((row) => (row._id === id ? saved : row)));
    onApproved();
  });

  return (
    <div>
      <section className="panel">
        <h2>{submission.projectName}</h2>
        <p className="muted">Rubric: {rubric?.title ?? "unavailable"}</p>
        <p className="text">{submission.summary}</p>
        {submission.codeExcerpt ? <pre className="text">{submission.codeExcerpt}</pre> : <p className="muted">No code supplied.</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy} onClick={generate}>{busy ? "Working…" : reviews.length ? "Generate another draft" : "Generate AI draft"}</button>
      </section>
      {reviews.map((review) => (
        <ReviewCard key={review._id} review={review} locked={busy || approved} onApprove={approve} />
      ))}
    </div>
  );
}

function ReviewCard({ review, locked, onApprove }) {
  const [text, setText] = useState(review.draftFeedback);
  if (review.status === "approved") {
    return (
      <section className="panel">
        <h2>Approved feedback <span className="tag done">approved</span></h2>
        <p className="text">{review.finalFeedback}</p>
        <details><summary>Original AI draft</summary><p className="text">{review.draftFeedback}</p></details>
      </section>
    );
  }
  return (
    <section className="panel">
      <h2>AI draft <span className="tag">not released</span></h2>
      <label>Edit before approving<textarea rows={10} maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <button disabled={locked || !text.trim()} onClick={() => onApprove(review._id, text)}>Approve this feedback</button>
    </section>
  );
}

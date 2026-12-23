import React, { useEffect, useState } from "react";
import { api } from "@course/ui/api";
import { useAction } from "@course/ui/useAction";
import RubricForm from "./components/RubricForm.jsx";
import SubmissionForm from "./components/SubmissionForm.jsx";
import SubmissionReview from "./components/SubmissionReview.jsx";

const PAGES = ["Dashboard", "New submission", "New rubric"];

export default function App() {
  const [page, setPage] = useState(PAGES[0]);
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const { error, run } = useAction();

  useEffect(() => {
    run(async () => {
      const [r, s] = await Promise.all([api("/rubrics"), api("/submissions")]);
      setRubrics(r);
      setSubmissions(s);
    });
  }, []);

  function submissionCreated(submission) {
    setSubmissions((rows) => [submission, ...rows]);
    setSelectedId(submission._id);
    setPage(PAGES[0]);
  }
  const markReviewed = (id) =>
    setSubmissions((rows) => rows.map((row) => (row._id === id ? { ...row, status: "reviewed" } : row)));

  const selected = submissions.find((row) => row._id === selectedId);
  return (
    <>
      <header>
        <strong>Project reviews</strong>
        <nav>
          {PAGES.map((name) => (
            <button key={name} aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)}>{name}</button>
          ))}
        </nav>
      </header>
      <main>
        <h1>{page}</h1>
        {error && <p className="error" role="alert">{error}</p>}
        {page === "New rubric" && <RubricForm onCreated={(rubric) => { setRubrics((rows) => [rubric, ...rows]); setPage("New submission"); }} />}
        {page === "New submission" && <SubmissionForm rubrics={rubrics} onCreated={submissionCreated} />}
        {page === "Dashboard" && (
          <div className="split">
            <div className="list" aria-label="Submissions">
              {!submissions.length && <p>No submissions yet.</p>}
              {submissions.map((row) => (
                <button key={row._id} aria-pressed={row._id === selectedId} onClick={() => setSelectedId(row._id)}>
                  {row.projectName}<br />
                  <span className={`tag ${row.status === "reviewed" ? "done" : ""}`}>{row.status}</span>
                </button>
              ))}
            </div>
            {selected
              ? <SubmissionReview key={selected._id} submission={selected} rubric={rubrics.find((r) => r._id === selected.rubricId)} onApproved={() => markReviewed(selected._id)} />
              : <p>Select a submission to review it.</p>}
          </div>
        )}
      </main>
    </>
  );
}

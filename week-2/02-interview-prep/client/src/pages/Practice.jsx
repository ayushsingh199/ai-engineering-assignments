import React, { useEffect, useState } from "react";
import { api } from "@course/ui/api";
import { useAction } from "@course/ui/useAction";

export default function Practice({ profileId }) {
  const [count, setCount] = useState(5);
  const [set, setSet] = useState(null);
  const [answer, setAnswer] = useState({ question: "", answer: "", rubric: "conceptual" });
  const [review, setReview] = useState(null);
  const generation = useAction();
  const evaluation = useAction();
  const edit = (field) => (e) => setAnswer({ ...answer, [field]: e.target.value });

  useEffect(() => {
    generation.run(async () => setSet((await api(`/profiles/${profileId}/practice-sets`))[0] ?? null));
  }, []);

  const generate = (e) => {
    e.preventDefault();
    generation.run(async () => setSet(await api("/practice/generate", "POST", { profileId, questionCount: Number(count) })));
  };
  const evaluate = (e) => {
    e.preventDefault();
    setReview(null);
    evaluation.run(async () => setReview(await api("/practice/review", "POST", { profileId, ...answer })));
  };

  return (
    <>
      <h1>Practice</h1>
      <form className="panel" onSubmit={generate}>
        <h2>Questions</h2>
        <label>Number of questions (1 to 10)<input type="number" min="1" max="10" required value={count} onChange={(e) => setCount(e.target.value)} /></label>
        {generation.error && <p className="error" role="alert">{generation.error}</p>}
        {set && <p className="text">{set.questionsText}</p>}
        <button disabled={generation.busy}>{generation.busy ? "Working…" : "Generate questions"}</button>
      </form>
      <form className="panel" onSubmit={evaluate}>
        <h2>Your answer</h2>
        <label>Question<input required maxLength={2000} value={answer.question} onChange={edit("question")} placeholder="Paste one question from above" /></label>
        <label>Answer<textarea required maxLength={10000} value={answer.answer} onChange={edit("answer")} /></label>
        <label>Rubric
          <select value={answer.rubric} onChange={edit("rubric")}>
            <option value="conceptual">Conceptual</option>
            <option value="coding">Coding</option>
          </select>
        </label>
        {evaluation.error && <p className="error" role="alert">{evaluation.error}</p>}
        <button disabled={evaluation.busy}>{evaluation.busy ? "Evaluating…" : "Get feedback"}</button>
      </form>
      {review && <section className="panel" role="status"><h2>Feedback (saved)</h2><p className="text">{review.feedback}</p></section>}
    </>
  );
}

export const rubric = {
  title: "Express API project",
  assignmentInstructions: "Build a REST API that creates and lists tasks.",
  criteria: [
    { name: "Functionality", description: "Creates and lists tasks as specified." },
    { name: "Validation", description: "Rejects invalid input with HTTP 400." },
    { name: "Error handling", description: "Handles failures without leaking internals." },
    { name: "Code organization", description: "Separates routes, logic and data access." },
  ],
};
export const submission = {
  projectName: "Task API (synthetic)",
  summary: "An Express API that stores tasks in memory and validates the title.",
  codeExcerpt: 'app.post("/tasks", (req, res) => {\n  if (!req.body.title?.trim()) return res.status(400).json({ error: "title required" });\n  tasks.push({ title: req.body.title });\n  res.status(201).end();\n});',
};

# AI engineering assignments

My submissions for weeks 1 to 3 of the [L-D AI Engineering course](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/tree/main/assignments): twelve assignments in JavaScript, Express, LangChain, Gemini, React and MongoDB.

| Week | Assignment | Main idea |
| --- | --- | --- |
| [1](week-1/README.md) | [01 Customer support](week-1/01-customer-support) | Native Gemini SDK, policy as context |
| | [02 Interview evaluator](week-1/02-interview-evaluator) | LangChain, scoring rubric |
| | [03 Career research](week-1/03-career-research) | Tavily search agent, checked sources |
| | [04 University helpdesk](week-1/04-university-helpdesk) | One custom tool |
| | [05 Expense assistant](week-1/05-expense-assistant) | Several tools, arithmetic in JavaScript |
| | [06 Shopping advisor](week-1/06-shopping-advisor) | Store tools plus web search |
| 2 | [01 Study plan preview](week-2/01-study-plan/ASSIGNMENT.md) | StudyPilot: preview, then confirm |
| | [02 Interview preparation](week-2/02-interview-prep/README.md) | Two AI services with saved context |
| | [03 Project reviewer](week-2/03-project-reviewer/README.md) | AI drafts, human approval |
| 3 | [01 Memory tutor](week-3/01-memory-tutor/README.md) | Stateless, shared array, then Map |
| | [02 Multi-chat UI](week-3/02-multi-chat-ui/README.md) | Conversation IDs in React state |
| | [03 Persistent memory](week-3/03-persistent-memory/README.md) | MongoDB-backed history |

## Setup

Needs Node 20.12 or newer. This is an npm workspace, so one install covers every app.

```sh
npm install
cp .env.example .env   # add GEMINI_API_KEY, and TAVILY_API_KEY for week 1 assignments 03 and 06
```

Apps with a database also need `MONGO_URI` in their own `server/.env`. Copy the `.env.example` beside it. An app's own `.env` wins over the root one, and placeholder values are ignored.

## Commands

| Command | What it does | Needs keys |
| --- | --- | --- |
| `npm test` | Every test suite | No |
| `npm run build` | Builds all the React clients | No |
| `npm run evidence` | Runs the acceptance scenarios on real Gemini and writes a `LIVE_RESULTS.md` per assignment | Yes |

`npm run dev:offline`, inside a week 2 server or a week 3 backend, starts that API with canned replies and, where it needs one, a temporary database. It lets you try the interface without any keys.

## What has been tested

The automated tests replace only the model (and Tavily). Express, the LangChain agent loop, the custom tools and MongoDB are real. Database tests start a temporary `mongod`, downloading one the first time if none is installed.

Real Gemini and Tavily answers were recorded separately with `npm run evidence`. Each `LIVE_RESULTS.md` holds the requests, responses and, for agents, the tools that ran:

- Week 1: [all six backends](week-1/evidence/LIVE_RESULTS.md)
- Week 2: [study plan](week-2/01-study-plan/evidence/LIVE_RESULTS.md), [interview preparation](week-2/02-interview-prep/evidence/LIVE_RESULTS.md), [project reviewer](week-2/03-project-reviewer/evidence/LIVE_RESULTS.md)
- Week 3: [memory tutor](week-3/01-memory-tutor/evidence/LIVE_RESULTS.md), [persistent memory](week-3/03-persistent-memory/evidence/LIVE_RESULTS.md)

The `ui-*.png` screenshots also show real replies, except `ui-error.png`, where the offline tutor simulates a provider failure. The scripts pace themselves for the free Gemini tier (15 requests a minute), so a full run takes about ten minutes. Set `EVIDENCE_RPM` if your quota differs. Model wording varies between runs.

## Shared code

- [`packages/shared`](packages/shared/src): environment loading, the Gemini client, validation, error handling, the database connection and test helpers.
- [`packages/ui`](packages/ui/src): styles, the fetch helper and the Vite config for the React clients.

These are local, single-user classroom apps that listen on `127.0.0.1` and use synthetic data. Only StudyPilot has sign-in.

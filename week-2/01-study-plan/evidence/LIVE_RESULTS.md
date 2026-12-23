# Week 2, Assignment 01: live results

Recorded 2026-12-23T09:32:22.159Z against the live configured model.

### Goal four days from today

Request:

```json
{
  "method": "POST",
  "path": "/goals",
  "body": {
    "subject": "React",
    "topics": [
      "Hooks",
      "Routing",
      "Redux"
    ],
    "hoursPerDay": 1.5,
    "proficiency": "Beginner",
    "deadline": "2026-12-27T00:00:00.000Z"
  }
}
```

Response (HTTP 201):

```json
{
  "owner": "6b2b9526233652b492ebf3df",
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-27T00:00:00.000Z",
  "hoursPerDay": 1.5,
  "proficiency": "Beginner",
  "status": "active",
  "_id": "6b2b9526233652b492ebf3e4",
  "createdAt": "2026-12-23T09:32:22.180Z",
  "updatedAt": "2026-12-23T09:32:22.180Z",
  "__v": 0
}
```

### Preview

Request:

```json
{
  "method": "POST",
  "path": "/plans/preview",
  "body": {
    "goalId": "6b2b9526233652b492ebf3e4"
  }
}
```

Response (HTTP 200):

```json
{
  "goalId": "6b2b9526233652b492ebf3e4",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-23T09:32:22.180Z",
  "previewId": "0e8b8a79-502c-45e1-9208-0c0a5212e3e1",
  "generatedPlan": "Day 1:\nLearning Objective: Understand React Hooks fundamentals (useState and useEffect) and core beginner concepts.\nTime Allocation:\n- Introduction & useState Theory: 25 minutes\n- useEffect Hook & Practical Example: 35 minutes\n- Practical Exercise (Build a simple counter and data fetcher): 20 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 2:\nLearning Objective: Master advanced/custom Hooks (useContext, custom hooks) and prioritize core Hook mastery before moving on.\nTime Allocation:\n- useContext Theory & Implementation: 30 minutes\n- Custom Hooks Concepts: 20 minutes\n- Practical Exercise (Create a theme toggler with Context): 30 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 3:\nLearning Objective: Learn React Router fundamentals for single-page applications (Routing).\nTime Allocation:\n- React Router Setup & BrowserRouter: 25 minutes\n- Dynamic Routes & Navigation (useParams, Link): 35 minutes\n- Practical Exercise (Build a multi-page navbar and route setup): 20 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 4:\nLearning Objective: Understand state management basics using Redux Toolkit.\nTime Allocation:\n- Redux Concepts (Store, Actions, Reducers): 30 minutes\n- Setting up Redux Toolkit (configureStore and createSlice): 30 minutes\n- Practical Exercise (Implement a basic shopping cart or todo state): 20 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 5:\nLearning Objective: Integrate all learned topics and perform final revision and self-assessment.\nTime Allocation:\n- Review Hooks, Routing, and Redux Integration: 25 minutes\n- Final Practical Exercise (Mini-app combining Router, Hooks, and Redux): 45 minutes\n- Final Self-Assessment & Quiz: 20 minutes\nTotal: 90 minutes"
}
```

### Regenerate

Request:

```json
{
  "method": "POST",
  "path": "/plans/preview",
  "body": {
    "goalId": "6b2b9526233652b492ebf3e4"
  }
}
```

Response (HTTP 200):

```json
{
  "goalId": "6b2b9526233652b492ebf3e4",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "2026-12-23T09:32:22.180Z",
  "previewId": "a2fb1153-be7c-4dc5-a96d-65c2c14ad97e",
  "generatedPlan": "Day 1:\nLearning Objectives: Understand React Hooks fundamentals (useState and useEffect).\nTime Allocation:\n- Introduction to Hooks & useState: 35 minutes\n- useEffect & Side Effects: 35 minutes\n- Practical Exercise (Build a counter and data fetcher): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 2:\nLearning Objectives: Master advanced React Hooks (useContext, useRef, and custom hooks).\nTime Allocation:\n- useContext & useRef: 35 minutes\n- Creating Custom Hooks: 35 minutes\n- Practical Exercise (Build a theme toggler and custom fetch hook): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 3:\nLearning Objectives: Learn Client-Side Routing using React Router (Routes, Route, Link).\nTime Allocation:\n- React Router Setup & Basic Navigation: 35 minutes\n- Dynamic Routing & URL Parameters: 35 minutes\n- Practical Exercise (Implement a multi-page navigation layout): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 4:\nLearning Objectives: Introduction to State Management with Redux Toolkit (Store, Slices).\nTime Allocation:\n- Redux Core Concepts & Store Setup: 35 minutes\n- Creating Slices, Actions, and Reducers: 35 minutes\n- Practical Exercise (Configure store and a basic counter slice): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 5:\nLearning Objectives: Connect Redux with React components and perform a comprehensive review.\nTime Allocation:\n- Using useSelector and useDispatch: 35 minutes\n- Complete Feature Integration & End-to-End Review: 35 minutes\n- Practical Exercise (Connect Redux state to a React form component): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes"
}
```

### Nothing saved yet

Request:

```json
{
  "method": "GET",
  "path": "/plans"
}
```

Response (HTTP 200):

```json
[]
```

### Confirm

Request:

```json
{
  "method": "POST",
  "path": "/plans/confirm",
  "body": {
    "goalId": "6b2b9526233652b492ebf3e4",
    "goalVersion": "2026-12-23T09:32:22.180Z",
    "previewId": "a2fb1153-be7c-4dc5-a96d-65c2c14ad97e",
    "generatedPlan": "Day 1:\nLearning Objectives: Understand React Hooks fundamentals (useState and useEffect).\nTime Allocation:\n- Introduction to Hooks & useState: 35 minutes\n- useEffect & Side Effects: 35 minutes\n- Practical Exercise (Build a counter and data fetcher): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 2:\nLearning Objectives: Master advanced React Hooks (useContext, useRef, and custom hooks).\nTime Allocation:\n- useContext & useRef: 35 minutes\n- Creating Custom Hooks: 35 minutes\n- Practical Exercise (Build a theme toggler and custom fetch hook): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 3:\nLearning Objectives: Learn Client-Side Routing using React Router (Routes, Route, Link).\nTime Allocation:\n- React Router Setup & Basic Navigation: 35 minutes\n- Dynamic Routing & URL Parameters: 35 minutes\n- Practical Exercise (Implement a multi-page navigation layout): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 4:\nLearning Objectives: Introduction to State Management with Redux Toolkit (Store, Slices).\nTime Allocation:\n- Redux Core Concepts & Store Setup: 35 minutes\n- Creating Slices, Actions, and Reducers: 35 minutes\n- Practical Exercise (Configure store and a basic counter slice): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 5:\nLearning Objectives: Connect Redux with React components and perform a comprehensive review.\nTime Allocation:\n- Using useSelector and useDispatch: 35 minutes\n- Complete Feature Integration & End-to-End Review: 35 minutes\n- Practical Exercise (Connect Redux state to a React form component): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes"
  }
}
```

Response (HTTP 201):

```json
{
  "owner": "6b2b9526233652b492ebf3df",
  "goalId": "6b2b9526233652b492ebf3e4",
  "title": "AI Study Plan: React",
  "generatedPlan": "Day 1:\nLearning Objectives: Understand React Hooks fundamentals (useState and useEffect).\nTime Allocation:\n- Introduction to Hooks & useState: 35 minutes\n- useEffect & Side Effects: 35 minutes\n- Practical Exercise (Build a counter and data fetcher): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 2:\nLearning Objectives: Master advanced React Hooks (useContext, useRef, and custom hooks).\nTime Allocation:\n- useContext & useRef: 35 minutes\n- Creating Custom Hooks: 35 minutes\n- Practical Exercise (Build a theme toggler and custom fetch hook): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 3:\nLearning Objectives: Learn Client-Side Routing using React Router (Routes, Route, Link).\nTime Allocation:\n- React Router Setup & Basic Navigation: 35 minutes\n- Dynamic Routing & URL Parameters: 35 minutes\n- Practical Exercise (Implement a multi-page navigation layout): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 4:\nLearning Objectives: Introduction to State Management with Redux Toolkit (Store, Slices).\nTime Allocation:\n- Redux Core Concepts & Store Setup: 35 minutes\n- Creating Slices, Actions, and Reducers: 35 minutes\n- Practical Exercise (Configure store and a basic counter slice): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 5:\nLearning Objectives: Connect Redux with React components and perform a comprehensive review.\nTime Allocation:\n- Using useSelector and useDispatch: 35 minutes\n- Complete Feature Integration & End-to-End Review: 35 minutes\n- Practical Exercise (Connect Redux state to a React form component): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes",
  "source": "ai",
  "tasks": [],
  "previewId": "a2fb1153-be7c-4dc5-a96d-65c2c14ad97e",
  "_id": "6b2b9530233652b492ebf3f3",
  "createdAt": "2026-12-23T09:32:32.679Z",
  "updatedAt": "2026-12-23T09:32:32.679Z",
  "__v": 0
}
```

### One saved plan

Request:

```json
{
  "method": "GET",
  "path": "/plans"
}
```

Response (HTTP 200):

```json
[
  {
    "_id": "6b2b9530233652b492ebf3f3",
    "owner": "6b2b9526233652b492ebf3df",
    "goalId": {
      "_id": "6b2b9526233652b492ebf3e4",
      "subject": "React"
    },
    "title": "AI Study Plan: React",
    "generatedPlan": "Day 1:\nLearning Objectives: Understand React Hooks fundamentals (useState and useEffect).\nTime Allocation:\n- Introduction to Hooks & useState: 35 minutes\n- useEffect & Side Effects: 35 minutes\n- Practical Exercise (Build a counter and data fetcher): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 2:\nLearning Objectives: Master advanced React Hooks (useContext, useRef, and custom hooks).\nTime Allocation:\n- useContext & useRef: 35 minutes\n- Creating Custom Hooks: 35 minutes\n- Practical Exercise (Build a theme toggler and custom fetch hook): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 3:\nLearning Objectives: Learn Client-Side Routing using React Router (Routes, Route, Link).\nTime Allocation:\n- React Router Setup & Basic Navigation: 35 minutes\n- Dynamic Routing & URL Parameters: 35 minutes\n- Practical Exercise (Implement a multi-page navigation layout): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 4:\nLearning Objectives: Introduction to State Management with Redux Toolkit (Store, Slices).\nTime Allocation:\n- Redux Core Concepts & Store Setup: 35 minutes\n- Creating Slices, Actions, and Reducers: 35 minutes\n- Practical Exercise (Configure store and a basic counter slice): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 5:\nLearning Objectives: Connect Redux with React components and perform a comprehensive review.\nTime Allocation:\n- Using useSelector and useDispatch: 35 minutes\n- Complete Feature Integration & End-to-End Review: 35 minutes\n- Practical Exercise (Connect Redux state to a React form component): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes",
    "source": "ai",
    "tasks": [],
    "previewId": "a2fb1153-be7c-4dc5-a96d-65c2c14ad97e",
    "createdAt": "2026-12-23T09:32:32.679Z",
    "updatedAt": "2026-12-23T09:32:32.679Z",
    "__v": 0
  }
]
```

### Edit the goal

Request:

```json
{
  "method": "PATCH",
  "path": "/goals/6b2b9526233652b492ebf3e4",
  "body": {
    "hoursPerDay": 2
  }
}
```

Response (HTTP 200):

```json
{
  "_id": "6b2b9526233652b492ebf3e4",
  "owner": "6b2b9526233652b492ebf3df",
  "subject": "React",
  "topics": [
    "Hooks",
    "Routing",
    "Redux"
  ],
  "deadline": "2026-12-27T00:00:00.000Z",
  "hoursPerDay": 2,
  "proficiency": "Beginner",
  "status": "active",
  "createdAt": "2026-12-23T09:32:22.180Z",
  "updatedAt": "2026-12-23T09:32:32.694Z",
  "__v": 0
}
```

### Confirm a stale preview

Request:

```json
{
  "method": "POST",
  "path": "/plans/confirm",
  "body": {
    "goalId": "6b2b9526233652b492ebf3e4",
    "goalVersion": "2026-12-23T09:32:22.180Z",
    "generatedPlan": "Day 1:\nLearning Objectives: Understand React Hooks fundamentals (useState and useEffect).\nTime Allocation:\n- Introduction to Hooks & useState: 35 minutes\n- useEffect & Side Effects: 35 minutes\n- Practical Exercise (Build a counter and data fetcher): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 2:\nLearning Objectives: Master advanced React Hooks (useContext, useRef, and custom hooks).\nTime Allocation:\n- useContext & useRef: 35 minutes\n- Creating Custom Hooks: 35 minutes\n- Practical Exercise (Build a theme toggler and custom fetch hook): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 3:\nLearning Objectives: Learn Client-Side Routing using React Router (Routes, Route, Link).\nTime Allocation:\n- React Router Setup & Basic Navigation: 35 minutes\n- Dynamic Routing & URL Parameters: 35 minutes\n- Practical Exercise (Implement a multi-page navigation layout): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 4:\nLearning Objectives: Introduction to State Management with Redux Toolkit (Store, Slices).\nTime Allocation:\n- Redux Core Concepts & Store Setup: 35 minutes\n- Creating Slices, Actions, and Reducers: 35 minutes\n- Practical Exercise (Configure store and a basic counter slice): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes\n\nDay 5:\nLearning Objectives: Connect Redux with React components and perform a comprehensive review.\nTime Allocation:\n- Using useSelector and useDispatch: 35 minutes\n- Complete Feature Integration & End-to-End Review: 35 minutes\n- Practical Exercise (Connect Redux state to a React form component): 10 minutes\n- Revision & Self-Assessment: 10 minutes\nTotal: 90 minutes"
  }
}
```

Response (HTTP 409):

```json
{
  "error": "The goal changed after this preview. Generate a new preview."
}
```

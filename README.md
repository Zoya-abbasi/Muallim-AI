# Muallim AI – Setup and Configuration Guide

## Setup Instructions

Follow the steps below in the specified order.

### 1. Supabase Configuration

No SQL execution is required. Your existing database schema and data will remain unchanged.

### 2. n8n Workflow Configuration

There are four workflows to configure.

**Before making any changes, back up all four existing workflows:**
- Open each workflow.
- Click the three-dot menu (⋯).
- Select **Download** to save a backup.

Next, update each existing workflow using the following procedure:

1. Open the existing workflow.
2. Select the entire canvas using `Ctrl + A`.
3. Press `Delete` to remove the existing nodes.
4. Open the three-dot menu (⋯).
5. Select **Import from File**.
6. Import the corresponding workflow file from the `n8n/` folder.
7. Save and **Publish** the workflow.

**Important:** Do not create new workflows. The MCP server references the existing workflow IDs, so replacing workflows instead of updating them helps preserve those references.

**Import order:**
1. Practice
2. Assessment
3. Learning Plan
4. MCP Server

**Post-import verification:**

After importing the workflows, verify the following:

- Ensure that the correct credentials are selected for every Gemini, Supabase, and Bearer node.
- Copy the **Production URL** from every Webhook node.
- The Learning Plan workflow contains a new Webhook node that was not present in the previous version. Make sure to configure and copy its Production URL.
- The Supabase credential used in n8n must contain the `service_role` key. This key must only be used in n8n and must never be exposed through frontend environment variables.

### 3. Environment Variables

Configure the following environment variables in your `.env.local` file or through **AI Studio → Secrets**.

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
GEMINI_API_KEY=

N8N_ASSESSMENT_WEBHOOK_URL=
N8N_LEARNING_PLAN_WEBHOOK_URL=
N8N_PRACTICE_WEBHOOK_URL=

# MCP is used only when webhook URLs are not provided:
N8N_MCP_SERVER_URL=
N8N_MCP_BEARER_TOKEN=
```

**Security note:** Never place the Supabase `service_role` key in a `VITE_` environment variable. Variables prefixed with `VITE_` are exposed to the frontend.

### 4. Install Dependencies and Run the Application

Install the project dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application at:

`http://localhost:3000`

**For production:**

```bash
npm run build && npm start
```

### 5. Test with Your Own Account

Log in using your actual student account and test all three subjects:

- English
- Mathematics
- Computer Science

For each subject, test all three question types:

- Multiple Choice
- Short Answer
- True/False

Generate questions, submit your answers, and verify that the results appear correctly in History and My Progress.

---

## Issues Identified and Fixes Implemented

The following issues were identified during development and addressed in the updated implementation.

| Issue | Root Cause | Implemented Fix |
|---|---|---|
| Incorrect subject selection and MCQ-only generation | Webhook data was received inside `body`, while the prompt expected `$json.subject`, resulting in an empty value. | Added a `Normalize Input` node and a `Validate Questions` node to reject incorrectly formatted output. |
| Computer Science assessment errors | The same input-handling issue affected subject mapping. In the MCP route, values such as Mathematics could incorrectly become English. | Implemented consistent subject mapping across both execution routes. |
| Empty History and Dashboard sections | The frontend requested fields such as `user_id` and `score_percent` that did not exist in the database schema. | Rewrote `databaseService.ts` to work with the actual database schema. |
| Incomplete Submit Answers functionality | Submitting answers only changed the displayed screen without persisting the results. | Implemented insertion into `quiz_attempts` and updates to `student_progress`. |
| Assessment generation failure | The workflow did not contain the question-generation logic. | Added a `generate` branch to the workflow. |
| Learning Plan issues | The workflow lacked a Webhook node and used hardcoded student and subject values. | Added a Webhook node and implemented dynamic student and subject values. |
| AI Tutor issues | The model identifier was `gemini-helium`, and chat messages were being stored in incorrect database columns. | Updated the model identifier to `gemini-3.5-flash-lite` and configured message storage using the `messages` JSONB field. |
| MCP fallback issues | Requests were being sent without completing the MCP handshake. | Implemented the official MCP client. |
| Security vulnerability | A user could submit another student's `userId` and potentially access or modify their data. | Updated the server to derive the authenticated user ID from the login token. |
| `npm install` failure | Conflicting esbuild and Vite versions caused dependency installation issues. | Updated esbuild to resolve the compatibility conflict. |
| Existing account issues | Some existing accounts did not have corresponding rows in the `profiles` table, preventing certain operations from being saved. | Implemented profile-row creation during login when a profile is missing. |

---

## Application Architecture and Data Flow

The following diagram illustrates how the frontend, backend, automation workflows, AI services, and database interact.

```text
pages/*.tsx
    |
    v
services/workflowService
    |
    v
server.ts
    |
    v
n8n Webhook (or MCP)
    |
    v
Gemini
    |
    v
Supabase
```

Direct database operations follow a separate path:

```text
pages/*.tsx
    |
    v
services/databaseService
    |
    v
Supabase (RLS)
```

AI Tutor responses and short-answer evaluation follow this path:

```text
AI Tutor / Short-Answer Marking
    |
    v
server.ts
    |
    v
Gemini
```

---

## Important Implementation Notes and Limitations

- **All Subjects:** Tutor conversations using the "All Subjects" option are not saved because the current database schema only supports three subjects.
- **Daily Goal:** Daily goals are measured in activities rather than minutes. The application currently tracks quizzes and assessments, as time spent learning is not recorded in the database.
- **Learning Plan Progress:** The learning plan progress bar was removed because the database does not contain a corresponding progress column.
- **Answer Visibility:** Correct answers are accessible to the browser. Therefore, the current implementation is suitable for practice and learning, not for secure examination environments.
- **n8n Webhook Security:** The current n8n webhooks do not have password protection. Keep webhook URLs private. Before a public launch, implement Header Authentication. The corresponding authorization header must also be added to the server-side requests.
- **Existing Learning Plans:** Previously saved learning plans containing hardcoded student information will remain unchanged.

---

## Testing and Verification

The updated implementation was tested using:

- A local n8n 1.123 environment.
- The actual workflow files.
- A test PostgreSQL database configured with the provided schema, including Row Level Security (RLS).
- A mocked Gemini service.

A total of **62 out of 62 checks passed** across both the Webhook and MCP execution routes.

**Testing limitation:** The implementation has not yet been tested against the actual n8n Cloud environment, production Supabase instance, or live Gemini API.

Additional verification is recommended before deploying the application to production.

---

**Muallim AI – Setup and Configuration Guide**

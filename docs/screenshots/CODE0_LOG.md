# Code0 Development Log

This log records the Code0 conversations supplied for the **SpendWise** project. The prompts and findings below are based on the provided conversation export. Where the export does not contain a final answer or independent verification, that is stated rather than guessed.

## Activity 1: Understanding the architecture
- **Prompt given:** "Look at the SpendWise folder. Explain in simple terms what each folder under server/ is for, and whether this structure suits an Express and MongoDB app"
- **What Code0 suggested:** Code0 described `config/` as the place for database and environment configuration; `controllers/` for request-handling logic; `middleware/` for request processing such as authentication and validation; `models/` for Mongoose schemas; `routes/` for URL mappings; and `tests/` for backend tests. It said this is a suitable Express/MongoDB structure. It also noted that, at the time of inspection, the folders contained only `.gitkeep` placeholders and that the backend implementation had not yet been added.
- **What I verified myself:** Code0 inspected the `server/` folder and matching project files. I should confirm the current folder contents in VS Code because the project may have changed since this conversation.
- **Changes made:** The conversation records an architecture review, not a code change.
- **Outcome:** The planned backend folder structure was judged suitable for a MERN application, with the note that the folders were initially placeholders.

## Activity 2: Reviewing an Express API
- **Prompt given:** "Review this controller for bugs, missing validation, or security issues"
- **What Code0 suggested:** Code0 inspected the transaction routes, controller, model, and error middleware. It reported that transaction endpoints were public and the transaction model had no owner field, meaning users could potentially read or modify other users' transactions. It also identified weak handling of request bodies, incomplete/empty `PUT` updates, and missing handling for Mongoose cast errors and invalid dates.
- **What I verified myself:** Code0 searched the backend routes, controllers, models, middleware, and related authentication references. The supplied conversation contains the findings, but it does not show a later independent security retest of every finding.
- **Changes made:** The conversation shows Code0 offering to fix the highest-severity issues or all issues, but it does not record which fixes were accepted. Do not claim these issues were fixed based on this log alone.
- **Outcome:** A security review identified important authorization and validation risks that should be checked against the current backend implementation.

## Activity 3: Reviewing a React component
- **Prompt given:** "Review this form for validation gaps or bugs compared with my backend schema"
- **What Code0 suggested:** Code0 compared `AddTransactionPage.jsx` and `TransactionForm.jsx` with the transaction model and related utilities. It reported that the Add Transaction page only updated temporary preview state instead of calling the MongoDB API; amount validation did not explicitly reject `Infinity` or `-Infinity` and lacked a `min="0.01"` input constraint; date validation could accept impossible calendar dates; and title/description inputs lacked `maxLength` constraints.
- **What I verified myself:** Code0 opened the form, page, model, constants, and formatter files and compared the frontend rules with the backend schema. The conversation also contains a later, focused review of `TransactionForm.jsx` with similar findings.
- **Changes made:** The supplied conversation records suggestions to fix the validation gaps, but does not document which changes were accepted or committed.
- **Outcome:** The review found frontend validation gaps and a temporary submission flow that needed to be replaced with a real API call. These points should be checked against the current code before marking them resolved.

## Activity 4: Debugging a real error
- **Prompt given:** "I hit this real error: listen EADDRINUSE: address already in use :::5000. It happened because port 5000 was already occupied by another SpendWise server process. Please explain why this happens and how to fix or prevent it safely on Windows." *(Error recorded after Code0 attempted to start another server: `Error: listen EADDRINUSE: address already in use :::5000`)*
- **What Code0 suggested:** The supplied conversation shows Code0 reproducing the port-in-use error and preparing the explanation request. It does not include Code0's final explanation or a recorded fix, so no fix is attributed to Code0 here.
- **What I verified myself:** The terminal output recorded `EADDRINUSE` on port 5000, which indicates that another process was already listening on that port. The transcript does not show a completed follow-up verification after a fix.
- **Changes made:** No completed code or process change is recorded in the supplied conversation.
- **Outcome:** A real server-startup conflict was captured. The resolution still needs to be documented after checking which process owns port 5000 and safely stopping or reusing the intended server.

## Activity 5: Testing or refactoring
- **Prompt given:** "What important edge cases are missing from transactions.test.js?"
- **What Code0 suggested:** Code0 recommended adding tests for missing or invalid required fields; whitespace-only and overlong titles; overlong descriptions; null, array, or primitive request bodies; empty and partial `PUT` requests; attempts to submit a `user` field; cross-user `GET`/`PUT`/`DELETE` access; invalid IDs; malformed filters and dates; invalid pagination limits; expired or forged tokens; deleted users; invalid update values; dashboard behavior for future and past dates; timezone boundaries; database failures; oversized request bodies; and unexpected field types.
- **What I verified myself:** In the supplied conversation, Code0 inspected the transaction tests, schema, and controller branches. In the separate debugging activity, Code0 reported that the server test suite passed 47/47, and it ran the client build and lint commands. I should rerun these commands locally to confirm the current project still passes.
- **Changes made:** The conversation records a test-coverage review and proposed edge cases. It does not show that all suggested tests were added.
- **Outcome:** The review produced a concrete list of missing test cases. The 47/47 test result was reported by Code0 during its session; it should be independently reproduced before being used as final evidence.
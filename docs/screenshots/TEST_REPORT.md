# SpendWise Test Report

## Automated tests

Command: `cd server && npm test`
Result: 47 passed, 47 total

Covers: creating, reading, updating and deleting transactions; validation
(negative, zero and non-numeric amounts, invalid type, category and date);
search and filters; dashboard calculations; registration and login;
protected routes; and isolation between users.

## Bugs found and fixed

| Bug | How found | Fix |
|---|---|---|
| Non-numeric amount and invalid date returned 500 instead of 400 | Postman testing (Phase 9) | Added CastError handling in the error middleware (Phase 16) |
| Tests returned 401 and "User is required" after login was added | `npm test` (30 of 34 failed) | Updated the tests to create a user and send a token |
| Lint error: setState called inside an effect | `npm run lint` | Calculated the date-range error during rendering |
| Lint error: hook exported from a component file | `npm run lint` | Moved `useAuth` to its own file |

## Manual test results

| Area | Test | Result |
|---|---|---|
| Auth | Register, login, logout, wrong password | [Pass] |
| Auth | Second user cannot see first user's data | [Pass] |
| Transactions | Add, edit, delete with confirmation | [Pass] |
| Search and filters | Search, type, category, date range, clear | [Pass] |
| Dashboard | Totals equal hand calculation | [Pass] |
| Analytics | Charts and category breakdown correct | [Pass] |
| Errors | Backend off shows error message and retry | [Pass] |
| Responsive | Desktop, tablet, mobile | [Pass] |

## Known limitations

See the Known Limitations section of the README.
# Manual acceptance checklist

Run both the Angular and mock API terminals. Select a demo identity in the top bar. Choose future working dates that do not overlap seeded records.

- [ ] Build: npm run build completes without errors.
- [ ] Tests: npm test -- --watch=false --browsers=ChromeHeadless completes.
- [ ] API: /api/employees, /api/leaveTypes and /api/leaves return JSON.
- [ ] Employee dashboard: own counts and balances; no team links.
- [ ] Employee direct route /leave/team redirects to own applications.
- [ ] Employee create: select type, dates and reason; verify full-day/half-day calculation.
- [ ] Reject invalid end date, past date, weekend-only range, overlap and excessive balance.
- [ ] Edit pending application; verify its original duration is excluded from overlap and balance checks.
- [ ] View approved/rejected detail including approver and comments.
- [ ] Cancel own pending application; verify available balance increases.
- [ ] Manager sees only assigned direct reports; admin sees all other employees.
- [ ] Manager creates on behalf; approves/rejects another employee pending request with comments.
- [ ] Team list search, department/employee/type/status/date filters, pagination and card/table toggle.
- [ ] Personal and team balances: year, type and people filters; select employee for detailed card view.
- [ ] Calendar previous/next/today, holidays, application click; weekend/holiday exclusion.
- [ ] Reports filters change charts and summary cards; employee data stays scoped.
- [ ] API failure shows loading/error feedback; unavailable India holiday API shows demo-calendar warning.
- [ ] Toggle dark mode: forms, tables, buttons, dialogs and charts remain legible.
- [ ] Select Arabic: sidebar right, text alignment, filters, form validation, chart labels and calendar localized.
- [ ] Reload: theme and language persist; mock records persist in db.local.json.
- [ ] Check narrow and wide viewports; keyboard navigation and dialog focus.
- [ ] Capture screenshots of actual verified screens for README.

Record observed failures and resolve them before submission.

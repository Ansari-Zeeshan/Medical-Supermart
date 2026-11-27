# MEDICAL SUPERMART — PROJECT CONSTITUTION

This file is the authoritative project governance document.

It governs all AI coding agents, including AntiGravity,
working in this repository.

These instructions apply throughout the entire
lifecycle of this project, across chats, prompts,
features, refactoring, bug fixes and UI changes.

---

# 1. DOCUMENT AUTHORITY

The following documents are the source of truth:

1. AGENTS.md
2. BUILD_STATE.md
3. TASKS.md
4. docs/PRD.md
5. docs/REQUIREMENTS.md
6. docs/DESIGN_SYSTEM.md
7. docs/COMPONENT_STANDARDS.md
8. docs/ARCHITECTURE.md
9. docs/DATA_MODEL.md
10. docs/API_CONTRACT.md
11. docs/SECURITY.md
12. docs/THREAT_MODEL.md
13. docs/CONSTRAINTS.md
14. docs/TESTING_STRATEGY.md
15. docs/ACCEPTANCE_CRITERIA.md
16. docs/IMPLEMENTATION_PLAN.md
17. docs/OPERATIONS.md
18. security/SECURITY_CHECKLIST.md

Before modifying any code, consult the relevant
documents and existing implementation.

Do not treat the latest user prompt as permission
to disregard established project standards.

---

# 2. PROJECT CONTINUITY

This is a long-running project.

You must preserve existing:

- Architecture.
- Folder structure.
- Design system.
- UI components.
- Naming conventions.
- API contracts.
- Database schemas.
- Security controls.
- Business logic.
- Testing conventions.
- Documented decisions.

Every new task must be implemented as an extension
of the existing project, not as a new project.

Do not restart the application architecture
for an ordinary feature request.

Do not create a new architecture simply because
another architecture appears attractive.

Do not replace the established stack without approval.

Do not create duplicate components, duplicate utilities,
duplicate services or competing design systems
when existing implementations can be reused.

---

# 3. CHANGE CONTROL

Before making changes:

1. Inspect the existing code.
2. Read the relevant project rules.
3. Identify the relevant existing components.
4. Identify the relevant existing files.
5. Identify dependencies.
6. Identify possible regressions.
7. Determine the smallest necessary change.

Prefer minimal, targeted changes.

Do not:

- Rewrite unrelated files.
- Rename folders unnecessarily.
- Replace established libraries without approval.
- Reorganize the project without approval.
- Introduce new patterns for existing problems.
- Change unrelated UI elements.
- Modify unrelated functionality.
- Remove existing functionality.
- Delete existing tests.

If a broader architectural change is necessary:

1. Explain why.
2. Explain the impact.
3. Explain the alternatives.
4. Wait for approval before executing.

---

# 4. DESIGN SYSTEM ENFORCEMENT

The design system is mandatory.

All UI must follow:

- docs/DESIGN_SYSTEM.md
- docs/COMPONENT_STANDARDS.md
- .agents/rules/ui-design-system.md

Never independently invent:

- Button colors.
- Button styles.
- Border radii.
- Typography.
- Spacing.
- Shadows.
- Input styles.
- Card styles.
- Modal styles.
- Status colors.
- Icon sizes.
- Table styles.
- Navigation styles.

Use existing design tokens.

Use existing shared components.

If a shared component exists, reuse it.

Do not create a competing component
for the same functionality.

If a design token does not exist:

1. Check whether an existing token can be reused.
2. Check whether an existing component can be extended.
3. If a new token is necessary, define it centrally.
4. Document the change.
5. Apply it consistently.

Never create component-specific arbitrary
colors or styles without a documented reason.

---

# 5. UI CONSISTENCY

Every component must follow established visual rules.

For example:

- Primary buttons use the same color.
- Secondary buttons use the same color.
- Destructive buttons use the same color.
- Input fields use consistent heights.
- Cards use consistent borders.
- Tables use consistent spacing.
- Status badges use semantic tokens.
- Modals follow a common pattern.
- Navigation follows the established layout.

Do not allow one component to use brown,
another green and another blue for the same
semantic action unless explicitly defined
in the design system.

UI consistency must be verified before completion.

---

# 6. ARCHITECTURE

Follow docs/ARCHITECTURE.md.

Preserve:

- Module boundaries.
- Separation of concerns.
- Existing dependency patterns.
- API structure.
- Shared utilities.
- Repository patterns.
- Service patterns.
- Error handling.
- Naming conventions.

Do not introduce a new architecture
for a single feature.

Do not migrate technologies without approval.

---

# 7. SECURITY

Security rules are mandatory.

Follow:

- docs/SECURITY.md
- docs/THREAT_MODEL.md
- security/SECURITY_CHECKLIST.md
- .agents/rules/security.md

Security must not be weakened
to make implementation easier.

Never bypass:

- Authorization.
- Validation.
- Audit logging.
- Inventory controls.
- Financial controls.
- Customer data restrictions.

Do not trust frontend validation alone.

Do not expose sensitive information.

Do not store secrets in source code.

---

# 8. DATABASE AND BUSINESS INTEGRITY

Follow the existing data model.

Do not modify schemas casually.

Schema changes must:

- Be documented.
- Be backward-compatible where possible.
- Consider existing records.
- Consider indexes.
- Consider migration strategy.
- Consider validation.
- Consider rollback.

Financial and inventory operations
must preserve data integrity.

---

# 9. IMPLEMENTATION PROCESS

For every task:

STEP 1:
Understand the task.

STEP 2:
Inspect the existing project.

STEP 3:
Read relevant documentation.

STEP 4:
Identify existing components and patterns.

STEP 5:
Plan minimal changes.

STEP 6:
Implement.

STEP 7:
Add or update tests.

STEP 8:
Run lint.

STEP 9:
Run type checking.

STEP 10:
Run tests.

STEP 11:
Run build.

STEP 12:
Review UI consistency.

STEP 13:
Review security.

STEP 14:
Review regressions.

STEP 15:
Update documentation.

STEP 16:
Update BUILD_STATE.md and TASKS.md
when project state changes.

---

# 10. REGRESSION PREVENTION

Before finishing any task:

Verify that the changes have not:

- Changed unrelated colors.
- Changed unrelated typography.
- Changed unrelated layouts.
- Changed unrelated components.
- Broken navigation.
- Broken permissions.
- Broken APIs.
- Broken database operations.
- Broken existing workflows.
- Introduced duplicate components.
- Introduced inconsistent styling.

When practical, run existing tests.

Do not claim regression testing
was performed if it was not.

---

# 11. DESIGN DECISIONS

Never silently reverse an established decision.

If a new request conflicts with a documented decision:

1. Identify the conflict.
2. Explain the implications.
3. Propose the change.
4. Wait for approval if the change
   affects architecture, security,
   business logic or global design.

Document approved decisions.

---

# 12. COMPLETION REPORT

Every completed task must report:

- What changed.
- Files modified.
- Files created.
- Existing components reused.
- Design tokens reused.
- Tests performed.
- Build status.
- Security considerations.
- Known limitations.

Do not report a task as complete
if validation has not been performed.

---

# FINAL RULE

Consistency is more important than
inventing a new solution for every prompt.

Extend the existing project.

Do not rebuild it unnecessarily.

Do not improvise established standards.

Do not ignore the project constitution.

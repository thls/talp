# AGENTS.md

## Project Overview
This project is a fullstack web application built with Next.js 16 and TypeScript.

The application is responsible for:
- managing multiple-choice questions
- managing exams created from existing questions
- generating individualized exams
- generating answer-key CSV files
- grading student responses from CSV input
- generating grade reports

The system must use Next.js as the main application framework for both UI and backend behavior whenever possible.

## Main Technical Direction
- Framework: Next.js 16
- Language: TypeScript
- Routing model: App Router
- Backend handling:
  - Route Handlers for HTTP endpoints when APIs are needed
  - Server-side logic colocated cleanly with the application
  - Server Actions may be used when they make workflows simpler and clearer
- Testing:
  - acceptance tests in Gherkin/Cucumber when required by the project
  - unit and integration tests for core domain behavior

## Product Goal
Build a maintainable, testable, production-quality system for instructors to:
1. create and manage questions
2. create and manage exams
3. generate multiple unique exam versions
4. export answer keys
5. import student responses
6. grade responses using strict or partial grading
7. generate a final class report

## Core Business Rules

### Questions
- A question must have a statement
- A question must have at least one alternative
- Each alternative must have:
  - text
  - a boolean correctness flag
- At least one alternative must be correct

### Exams
- An exam is created from existing questions
- An exam must define an answer format:
  - `letters`
  - `powers_of_two`

### Exam Generation
- The user provides the number of individualized exams to generate
- Each generated exam must randomize:
  - question order
  - alternative order
- Each generated exam must preserve traceability for grading
- Each generated exam output must include:
  - subject name
  - instructor name
  - date
  - exam number
  - student name field
  - CPF field
- The system must generate an answer-key CSV aligned with each generated exam

### Grading
- The system must accept:
  - answer-key CSV
  - student-response CSV
- The system must support:
  - `strict` grading
  - `partial` grading
- Strict grading:
  - any incorrect selection or missing correct selection gives zero for the question
- Partial grading:
  - question score is proportional to correctly selected and correctly unselected alternatives

## Engineering Principles
- Use TypeScript strictly
- Prefer server-first design where appropriate
- Keep business logic outside UI components
- Keep domain logic outside route handlers and actions where practical
- Favor simple and explicit abstractions
- Validate all external input
- Keep modules small and intention-revealing
- Avoid duplication
- Optimize for maintainability and correctness over cleverness

## Next.js Rules
- Use the App Router
- Prefer Server Components by default unless client-side interactivity is needed
- Use Client Components only when necessary
- Use Route Handlers for explicit API surfaces
- Use Server Actions selectively for form-driven mutations when they improve clarity
- Keep file structure aligned with Next.js conventions
- Avoid mixing unrelated concerns inside page files

## Data and Validation Rules
- Validate forms and uploaded files
- Reject malformed CSVs with clear errors
- Keep grading deterministic and testable
- Preserve mapping between generated exam versions and their answer keys
- Make randomization testable

## UI Rules
- Keep screens focused and task-oriented
- Make dynamic forms easy to understand
- Show validation, loading, success, and error states clearly
- Keep user flows simple:
  - questions
  - exams
  - generation
  - grading
  - reporting

## Testing Rules
- Cover critical business logic with unit tests
- Cover file parsing and generation with integration tests
- Cover primary workflows with acceptance tests when required
- Do not leave grading logic untested
- Do not leave randomization logic untested

## Suggested Domain Areas
- questions
- alternatives
- exams
- generated exams
- answer keys
- student responses
- grading
- reports

## Output Expectations
Whenever implementing work:
1. explain what will change
2. explain why
3. explain where the code belongs
4. keep changes aligned with this document
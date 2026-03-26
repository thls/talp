# AGENTS.md

## Project Overview
This project is a web application for creating, generating, and grading multiple-choice exams.

The system must support:
- Question management
- Exam management
- Individualized PDF generation
- Answer key CSV generation
- Exam grading from CSV input
- Grade report generation

## Tech Stack
- Frontend: React + TypeScript
- Backend: Node.js + TypeScript
- Acceptance tests: Cucumber with Gherkin

## Product Goals
Build a clean, maintainable, testable system that allows instructors to:
1. Create and manage multiple-choice questions
2. Create exams from existing questions
3. Generate multiple unique exam versions
4. Export answer keys
5. Grade student responses from CSV files
6. Generate a class grade report

## Core Business Rules

### Questions
- A question must have a statement
- A question must have alternatives
- Each alternative must have:
  - a text description
  - a boolean flag indicating whether it is correct
- At least one alternative must be correct

### Exams
- An exam is created from pre-existing questions
- An exam must define an answer format:
  - letters
  - powers_of_two
- If the answer format is:
  - `letters`: the exam must display space for letter-based answers
  - `powers_of_two`: the exam must display space for summed numeric answers

### Exam Generation
- The user informs how many individual exams must be generated
- Each generated exam must randomize:
  - question order
  - alternative order
- Each exam PDF must contain:
  - subject name
  - instructor name
  - date
  - exam number in the footer
  - student name field
  - CPF field
- The system must generate an answer-key CSV
- Each CSV row must include:
  - exam number
  - correct answer for each question

### Grading
- The system must accept:
  - answer-key CSV
  - student-response CSV
- Grading must support two modes:
  - `strict`
  - `partial`
- Strict mode:
  - any incorrect selection or missing correct selection gives zero for the question
- Partial mode:
  - score is proportional to the number of correctly selected/unselected alternatives

## Engineering Rules
- Use TypeScript everywhere
- Prefer small, focused modules
- Keep domain logic out of controllers and UI components
- Separate concerns clearly:
  - domain
  - application/services
  - infrastructure
  - presentation
- Avoid duplication
- Favor readability over cleverness
- Validate all external inputs
- Write code that is easy to test
- Keep function names explicit and intention-revealing

## Frontend Rules
- Use functional React components
- Keep components focused and reusable
- Avoid placing business logic directly in UI components
- Prefer controlled forms or a clear form-handling pattern
- Show validation and error messages clearly
- Keep the UI simple and task-oriented

## Backend Rules
- Expose clear APIs for:
  - questions
  - exams
  - exam generation
  - grading
  - reports
- Validate request payloads
- Validate uploaded/imported CSV files
- Encapsulate PDF generation and CSV generation in dedicated services
- Encapsulate grading logic in dedicated services
- Keep randomization deterministic when needed for testing

## Testing Rules
- Write acceptance tests in Gherkin
- Cover the main user flows end-to-end
- Add unit tests for core business rules
- Add integration tests for services handling:
  - PDF generation
  - CSV generation
  - grading
- Do not merge incomplete features without tests for core behavior

## Suggested Domain Entities
Use these as a starting point:
- Question
- Alternative
- Exam
- ExamQuestion
- GeneratedExam
- GeneratedExamQuestion
- GeneratedExamAlternative
- AnswerKey
- StudentResponse
- GradeResult
- GradeReport

## Output Quality Expectations
The final system must be:
- correct
- maintainable
- modular
- readable
- extensible
- testable

When implementing, always explain:
1. what is being changed
2. why it is needed
3. how it aligns with these instructions
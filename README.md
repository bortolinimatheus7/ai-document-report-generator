# AI Document Report Generator

**Public, synthetic portfolio demo** of a document-reporting workflow, independent from any employer's code or infrastructure.

This repository deliberately contains **no original company source code, client documents, real estate records, internal templates, production URLs, secrets, or proprietary financial rules**.

## Workflow
```text
Fictional JSON input -> field validation -> generic text template -> TXT report
```

A production solution could add AI-based extraction and human confirmation before backend processing; these integrations are **not implemented** in this demo.

## Run
Requires Node.js 18+. No external dependencies.
```bash
npm test
npm run demo
```
The demonstration report is created at `output/demo-report.txt`.

## Files
- `src/index.js`: validation and template rendering
- `test/demo.test.js`: automated tests
- `examples/input.json`: fictional example
- `templates/report.txt`: original generic template
- `.gitignore`: excludes outputs and sensitive local files

This is an educational illustration, **not** a production system or a legal/financial calculator.

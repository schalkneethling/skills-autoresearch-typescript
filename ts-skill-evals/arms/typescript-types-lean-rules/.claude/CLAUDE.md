# Static rules

This project checks its TypeScript with ast-grep rules in `static-rules/`, in addition to `tsc`. Continuous integration runs them.

Before you finish a change, run:

```bash
ast-grep scan --config static-rules/sgconfig.yml src test
```

Lines you add or edit must have no findings. Older code has findings; leave those alone unless your change touches that line.

Do not edit `static-rules/`. To silence a rule on one line, write `// ast-grep-ignore: <rule-id> -- <reason>`. A suppression without a reason is itself a finding.

---
name: change-discipline
description: How to change existing code without leaving the rest of the repository behind. Use this before editing any code in an existing repository - adding a feature, extending a type, changing what a function returns or accepts, fixing a bug - even when the task names the exact file to edit and looks small. A task describes the change it wants, and rarely lists everything else that change touches.
---

# Change discipline

A task names the change. It rarely names everything the change touches. Code that compiles and passes the existing tests can still leave the repository inconsistent, because the tests were written before your change existed. Work through these four steps on every change, and keep each one proportionate to the size of the change.

## 1. Find everything that depends on what you change

Before editing, search the whole repository for every use of the thing you are changing: the type, function, constant, field or file format. Search from the repository root and not only the folder the task mentions, because other packages, scripts and documents may use it too.

Read each use and decide whether your change affects it. Pay closest attention to code that lists the possibilities one by one (branches, lookup tables, mappings, formatters, validators) and to code with a fallback or default path. A fallback keeps compiling when a new possibility appears, so nothing warns you that it now gives a wrong or placeholder answer.

Update every use your change affects, in the same change. If you decide a use needs no update, be able to say why.

## 2. Look for the project's own answer before choosing one

When you need a rule the task does not give you (a value, a label, a format, how an edge case behaves), search the repository for it before inventing it. Read the README, any documentation folder, comments beside the code, and how the existing cases are handled. A rule written down in the project outranks your reasonable guess.

If the project says nothing, follow the closest existing case and say that you did.

## 3. Serve the purpose of the change, not only its wording

Ask what the change is for. If it exists to stop something bad from getting out (an invalid value, an unsafe default, a silent failure), then every caller has to handle the new behaviour properly. Do not convert the result back into the old bad thing at the call site to make the code compile, and do not silence the type checker with a cast or a non-null assertion. Either of those keeps the original problem and hides it.

For each caller, decide what should happen now, and prefer what the surrounding code and the project's documents suggest.

## 4. Check that your checks see your change

Before trusting a passing type-check or test run, confirm it covers the files you touched. Look at what the command actually runs and which files its configuration includes. A command can pass because it checks nothing, or only one part of the repository.

To confirm, break something on purpose in a file you changed, run the check, and see it fail. Then undo the break. If the check does not see your files, find the command that does and run that as well.

Add or update tests for the behaviour you changed, including the uses you updated in step 1.

## When you finish

State which uses you found, which you updated, and which you left alone and why. State which commands you ran and that they cover your change.

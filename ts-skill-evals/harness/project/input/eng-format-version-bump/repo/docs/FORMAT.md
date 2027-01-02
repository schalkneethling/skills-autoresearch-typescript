# Preferences file format

Preferences live in a JSON file on each user's machine. Those files stay there for years, across many releases of this app, and users move them between machines running different releases.

## Rules

1. Every file carries an integer `version`, starting at 1.
2. A build opens every older version. It upgrades the data in memory, one version at a time, with the functions in `MIGRATIONS` (`src/migrations.ts`). The file on disk is not rewritten until the next save.
3. A build refuses a file whose version is newer than its own `FORMAT_VERSION`. Reading it anyway would drop fields this build does not know about the next time the user saves.
4. Saving always writes the current `FORMAT_VERSION`.

## Changing the stored shape

Adding, removing or renaming a stored field is a change to the format. Raise `FORMAT_VERSION` by one and add the migration from the previous version, so rules 2 and 3 keep holding.

`data/prefs-v1.json` is a real version 1 file kept as a sample.

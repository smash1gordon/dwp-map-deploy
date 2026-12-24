# DWP map — deploy copy

The live files for https://democracywithoutpoliticians.org/map/ , kept here so Bluehost can pull them.

- `map/` mirrors `/public_html/website_c28c8a06/map/` on Bluehost.
- `.cpanel.yml` tells Bluehost how to copy them (index.html last).
- Nothing reaches the live site until Bill clicks **Deploy HEAD Commit** in cPanel → Git Version Control.
- Each commit is one release (e.g. "r103 · ST240"). To undo, ask Claude to put the earlier version back as a new commit, then deploy that. Never deploy the r103 or PAUSED commits: they are older than the live map.

This repository is public. The working master (history, tools, previews) is kept separately.

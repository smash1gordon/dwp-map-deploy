# DWP map — deploy copy

The live files for https://democracywithoutpoliticians.org/map/ , kept here so Bluehost can pull them.

- `map/` mirrors `/public_html/website_c28c8a06/map/` on Bluehost.
- `.cpanel.yml` tells Bluehost how to copy them (index.html last).
- Nothing reaches the live site until Bill clicks **Deploy HEAD Commit** in cPanel → Git Version Control.
- Each commit is one release (e.g. "r103 · ST240"). To undo, deploy the previous commit.

Private. The working master (history, tools, previews) is kept separately.

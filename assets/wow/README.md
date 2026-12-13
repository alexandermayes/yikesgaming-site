# WoW icons

Game icons for the guild's World of Warcraft pages. One folder, so every page shows the same art.

- `icons/<name>.jpg`: 56 x 56 icons, named the way Wowhead names them (`spell_nature_starfall`, `classicon_druid`).
- Source: Wowhead's icon set, https://www.wowhead.com/forever. Files come from `https://wow.zamimg.com/images/wow/icons/large/<name>.jpg`.
- The art belongs to Blizzard Entertainment. World of Warcraft is a trademark of Blizzard Entertainment, Inc. This is a fan site with no tie to Blizzard or Wowhead. A page that shows these icons says where they come from.

## Add or find an icon

```
node tools/wow-icons.mjs --find "Starfall"     look up a spell, item or boss and print its icon name
node tools/wow-icons.mjs                       fetch every icon a page names that is not here yet
node tools/wow-icons.mjs --add inv_scroll_03   fetch icons by name
node tools/wow-icons.mjs --check               no network: fail if a page names an icon that is not here
```

A page names an icon by writing its name in double quotes. Do not add files by hand. The rules for picking and showing icons are in `DESIGN.md` under "WoW icons".

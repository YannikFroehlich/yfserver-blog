YFNotes is an app for handwritten notes on Android tablets with a stylus, built for the Galaxy Tab S7+ with S Pen. It belongs to the same family as [YFPaint](/en/projects/yfpaint/) and looks the part.

## Features

- **Notebooks:** A4 pages or an endless canvas. Paper is blank, ruled, squared or dotted, with templates such as Cornell, to-do, music staves and a weekly planner.
- **Writing:** fountain pen, ballpoint, pencil and highlighter. Save the pens you like as favorites.
- **Shapes:** rest the stylus at the end of a stroke and a wobbly circle becomes a clean one.
- **Lasso:** circle what you wrote, then move, rotate, resize or recolor it, or copy it to another notebook.
- **PDF:** import PDFs and write on them, append them to a notebook, or share the notebook as a PDF.
- **Finding things:** handwriting search, folders and tags, bookmarks and an overview of all pages.
- **Quick note:** a tile in the quick settings opens a blank page right away.
- **Presenting:** a laser pointer draws a red line that fades after a second.

## Backup and sync

Everything is saved automatically. All notebooks can be backed up to a ZIP file. If you want, the app syncs several devices through its own service on the home network, without anyone else's cloud. If a notebook changes on two devices, both versions are kept.

## Technology

Kotlin, without a UI framework. Strokes are stored as vectors and stay sharp when you zoom. Handwriting search runs on the device with ML Kit.

How the app came about is covered in the [blog post](/en/blog/yfnotes/).

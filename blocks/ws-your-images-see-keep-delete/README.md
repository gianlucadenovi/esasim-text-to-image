# Your images: see, keep, delete

Every image the runs made, newest first and kept across runs: large view with arrows, details, download, Save all, trash with Undo

Wire the Text to image block: images to Images, table to Table, telemetry to Live. A small preview appears as each image is made, then the full file. Click an image to see it large (arrows, Esc, Delete). The trash hides an image (Undo for a few seconds); Save all downloads the images left, with a table of their details.

An [EsaSim](https://esacode.com/) blueprint block: a view that draws in the browser, in JavaScript (`frontend.js`, `function render(ctx)`).

| | |
|---|---|
| Block | `ws-your-images-see-keep-delete` · version 3 |
| Workspace | Gianluca De Novi's workspace |
| Author | Gianluca De Novi |

## Inputs

| Port | Type | Description |
|---|---|---|
| `images` Images | Files (png, jpg, jpeg, webp) | The images of the Text to image block Optional. |
| `table` Table | Table (csv) | images.csv: prompt, style, seed, size, model of each image Optional. |
| `live` Live | Stream | The Text to image block's telemetry: the pictures as they are made Optional. |

## Use it in EsaSim

In a workspace, open **Projects > Blocks > New block**, choose this kind of block, copy the ports and settings above and paste the code; or ask an AI assistant connected to EsaSim (MCP) to create it from this folder.

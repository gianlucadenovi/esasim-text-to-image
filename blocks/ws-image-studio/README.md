# Image Studio

Three steps to a set of images (subject, style, how many and what shape), a gear for the model, a run screen with rings around the logo

Wire the Text to image block's telemetry to Status. 1: describe the subject (or pick an idea). 2: styles (with "One style per image" each image takes the next style), light and framing; the line "The model reads" shows the prompt. 3: how many images and the shape, then Create the images. The gear opens the model, where it runs, the file type, first seed, steps, guidance and what to avoid. After a run: Change the style, New takes (the next seeds) or Something else. Settings go to the node named in Text to image node (default gen) for that run only.

An [EsaSim](https://esacode.com/) blueprint block: a view that draws in the browser, in JavaScript (`frontend.js`, `function render(ctx)`).

| | |
|---|---|
| Block | `ws-image-studio` · version 3 |
| Workspace | Gianluca De Novi's workspace |
| Author | Gianluca De Novi |

## Inputs

| Port | Type | Description |
|---|---|---|
| `status` Status | Stream | The Text to image block's telemetry: download, step, image, generate Optional. |

## Settings

| Key | Type | Default | Description |
|---|---|---|---|
| `gen_node` Text to image node | text | `"gen"` | The id of the Text to image node the Studio's settings go to |

## Use it in EsaSim

In a workspace, open **Projects > Blocks > New block**, choose this kind of block, copy the ports and settings above and paste the code; or ask an AI assistant connected to EsaSim (MCP) to create it from this folder.

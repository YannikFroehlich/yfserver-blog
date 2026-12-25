YFPaint is a drawing app for Android phones and tablets, for finger or stylus. I developed it on a Galaxy Tab S7+ with S Pen. Phones get their own, more compact interface.

## Features

- **Brushes:** more than 100 presets in ten groups, from pencils to manga nibs. The brush editor covers shape, grain, scatter, pressure and much more, and you can create your own brushes.
- **Stylus:** stroke width follows pressure, the side button erases, and your palm is ignored.
- **Layers:** as many as you like, with 17 blend modes, groups, masks and clipping masks. Adjustment layers and effects such as drop shadows stay editable.
- **Shapes:** hold the stylus still at the end of a stroke and it becomes a clean line, ellipse or rectangle.
- **Drawing aids:** ruler, perspective with up to three vanishing points, isometric grid and symmetry up to a kaleidoscope.
- **Colors:** color wheel, color harmonies and your own palettes, also extracted from an image.
- **Selecting and warping:** lasso, magic wand and color range, plus distort, warp and liquify.
- **Time-lapse:** every picture records frames while you paint and can be exported as a video.
- **Export:** PNG, JPEG, WebP and PSD with layers. PSD files can be opened too.

## Nothing gets lost

The picture is saved two seconds after every change. Versions are created automatically, and you can go back to them. Deleted pictures stay in the trash for 30 days, and the whole gallery can be backed up to a ZIP file.

## Technology

Kotlin without a UI framework: one `Activity`, one custom `View` and a few AndroidX libraries. The current stroke is drawn into a front buffer, and motion prediction helps keep the line close to the stylus. Effects run as AGSL shaders on the GPU.

Why I built my own drawing app is covered in the [blog post](/en/blog/yfpaint/).

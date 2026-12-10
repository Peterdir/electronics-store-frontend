# TEC logo assets

The website uses the symbol and TEC wordmark without the explanatory tagline.
Both edits were created with the built-in imagegen tool from the existing web
logos. The original Gemini exports remain available in `public/branding/`.

| Variant | Edited source | Optimized website asset |
| --- | --- | --- |
| Dark background | `public/branding/tec-logo-no-tagline.png` | `public/branding/web/tec-logo-no-tagline.png` |
| Light background | `public/branding/tec-logo-no-tagline-light.png` | `public/branding/web/tec-logo-no-tagline-light.png` |

The optimized 720 × 240 website logos and favicon files are committed in
`public/branding/web/` and are used directly during builds and at runtime.
`BrandLogo` selects the appropriate logo using the website's `dark` class.

## Dark logo edit prompt

```text
Use case: precise-object-edit. Edit target: the attached existing TEC logo for a website. Remove ONLY the small line of text 'Technology, Experience & Connection' under TEC, replacing that line with the same existing dark background. Retain the entire cyan angular T connection emblem on the left and the large white letters TEC on the right EXACTLY as in the source. Do not redesign, redraw, recolor, respace, stylize or alter the mark or letters. Preserve their shapes, proportions, locations, existing color, edges, and the dark background. Output one clean horizontal logo image at the same 656:200 aspect ratio, showing only the symbol and TEC, with no tagline, no additional text, no annotations, no mockup. No cropping of the descending left emblem. The output will be used directly in the existing website header and footer.
```

## Light logo edit prompt

```text
Use case: precise-object-edit. Edit target: the attached existing TEC logo for a website. Remove ONLY the small line of text 'Technology, Experience & Connection' under TEC, replacing that line with the same existing white background. Retain the entire dark/cyan angular T connection emblem on the left and the large dark letters TEC on the right EXACTLY as in the source. Do not redesign, redraw, recolor, respace, stylize or alter the mark or letters. Preserve their shapes, proportions, locations, existing colors, edges, and the white background. Output one clean horizontal logo image at the same 656:200 aspect ratio, showing only the symbol and TEC, with no tagline, no additional text, no annotations, no mockup. No cropping of the descending left emblem. The output will be used directly in the existing website header and footer.
```

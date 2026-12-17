# Yan Wang · personal site

Static site for GitHub Pages. No build step needed to publish: push these files to a repo named `<username>.github.io`.

## Before publishing
1. GitHub username is already set to `realwooha`.
2. Optional profile links: in `index.html`, fill the empty `href=""` for Google Scholar / ORCID / Semantic Scholar. Empty ones stay hidden.
3. BibTeX for SAGE and PRISM: search `TODO` in `index.html` and complete author names.
4. Visitor stats: sign up at goatcounter.com, put your code into the commented GoatCounter line in `<head>` and uncomment it.
5. Project figures: drop `ramsd.png`, `sage.png`, `prism.png`, `situ.png` into `images/`.

## Editing styles
`style.css` is compiled from `src/input.css` with Tailwind CSS v4. If you add new Tailwind classes to `index.html`, rebuild:

    npx @tailwindcss/cli -i src/input.css -o style.css --minify

Text-only edits to `index.html` don't need a rebuild.

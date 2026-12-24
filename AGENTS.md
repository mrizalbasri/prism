<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Git Commits & Push Rule
- Agents are allowed to run `git commit` and `git push`, following Conventional Commits, as long as the work is done on a feature branch that has (or gets) a Pull Request. Open the PR first (or together with the first push); never commit or push directly to `main`.
- Do NOT add `Co-Authored-By:` or any AI/agent co-author attribution trailers (including "Generated with ..." lines) to commit messages or PR bodies.

# Component Modularization Rule
- Split large files/pages (e.g., more than 500 lines or files containing multiple complex sections/tabs like dashboard forms and tables) into modular sub-components inside the `components/` folder. Avoid writing large chunks of inline JSX for multiple tabs inside a single page component to keep the codebase clean, readable, and maintainable.



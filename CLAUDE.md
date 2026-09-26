# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Rivo Blocks — a WordPress plugin providing custom Gutenberg blocks (`navigation-menu`, `hero-slider`, more later). PHP backend (PSR-4, namespace `RivoBlocks`) + a webpack/`@wordpress/scripts` JS build. Text domain: `rivoblocks`. Used by the RivoFrame theme, but has no dependency on it.

## Commands

- Install PHP deps / regenerate autoloader: `composer install`
- Build JS/CSS (required before the blocks will register — see `context/issues.md`): `npm run build`
- Dev watch mode: `npm run start`
- Lint a PHP file: `php -l path/to/file.php`
- No automated test suite exists.

## Read before working

| File | Read it for |
|---|---|
| [context/architecture.md](context/architecture.md) | Bootstrap flow, block registration, the InstanceCss scoped-CSS system, admin settings |
| [context/coding-standard.md](context/coding-standard.md) | Namespace/constant/prefix conventions actually used in this repo |
| [context/ai-workflow.md](context/ai-workflow.md) | Rules for how an AI agent should make changes here |
| [context/issues.md](context/issues.md) | Known gaps — check before "fixing" something that's already tracked |
| [context/specs/](context/specs/) | Planned work, one file per independently testable unit. Read the folder README first; read an individual spec only when working it |

## Working agreement

- Run `php -l` on every PHP file you touch; run `npm run build` after touching anything under `src/assets/`.
- Update `context/issues.md` when you introduce or resolve a tracked gap.
- Update `context/architecture.md` when block registration, hooks, or the build pipeline change.
- Keep every top-level `context/*.md` file short — read in full, every session, cheaply. `context/specs/` is the exception: it is a backlog, not session context — read its README, and only open a spec you are about to work on.

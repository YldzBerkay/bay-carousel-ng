# Changelog

All notable changes to this project are documented in this file.

The format follows categories:
- Added
- Changed
- Fixed
- Deprecated
- Removed

## 0.2.1 - 2026-12-28

### Added
- Descriptions of every input and output in the type definitions, for editors and coding assistants.
- `LICENSE` file.

### Fixed
- Autoplay no longer starts a timer on the server during server-side rendering.

## 0.2.0 - 2026-12-28

### Added
- `effect` input with four transitions: `coverflow`, `cards`, `parallax` and `depth`. Slides follow the finger while dragging, and `loop` continues in the same direction instead of rewinding.
- `peek` and `align` inputs. Slides at the edges can stay partly in view, on both sides or after the last full slide.
- `--bay-carousel-slide-width` and `--bay-carousel-effect-duration` CSS variables for effects.
- `funding` link in `package.json`.

### Changed
- With an effect, the plain slide is used for people who ask their device for less motion.

### Fixed
- The row lines up again when `slidesPerView` or `spaceBetween` changes while the carousel is in use.
- Mouse drag continues when the pointer crosses text, images or other elements inside a slide.
- Mouse drag works on slides that contain images and links.
- When more slides fit, for example after the window gets wider, the carousel no longer leaves an empty gap at the end.
- Dots are buttons, so they can be reached and used with the keyboard. The current dot has `aria-current`.
- The carousel has `role="group"`, so screen readers can read its label.

### Migration Notes
- Dots changed from `span` to `button`. If you style or select them by tag name, use the `bay-carousel-dot` class instead.

## 0.1.2 - 2026-12-28

### Fixed
- Arrows, dots and links inside slides respond to taps on touch screens, and the page scrolls when the finger starts on the carousel. Touch events are no longer cancelled by default.
- A swipe that the browser interrupts, usually to scroll the page, returns to the current slide.
- Mouse presses no longer throw `TouchEvent is not defined` in desktop Safari and Firefox, so `simulateTouch` works there.
- With `loop` on, the arrows stay enabled at the first and last slide and wrap around.
- In a `syncGroup`, a carousel with fewer positions no longer pulls the others back from their last slides.
- Right-to-left layouts move in the right direction, and the arrows swap sides.

### Changed
- When `dir` is not set, the carousel follows the direction of the page.

### Migration Notes
- To keep the old touch behavior, set `[touchStartPreventDefault]="true"`.

## 0.1.0 - 2026-03-27

### Added
- Extended unit tests for loop, breakpoint resolution, sync group behavior, swipe threshold, and keyboard controls.
- `Breaking Change Policy` section in README.
- `Accessibility Checklist` section in README.
- Light and dark theme preset examples in README.
- Release process documentation (`RELEASING.md`).

### Changed
- `simulateTouch` documentation now explicitly states the default is `false`.

### Fixed
- Mouse drag default and cursor-state behavior were aligned and covered by tests.

### Deprecated
- None.

### Removed
- None.

### Migration Notes
- No migration needed for existing consumers in this release set.
- Future breaking changes will be announced here with step-by-step upgrade notes.

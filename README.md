# One Person, Many Boxes

The site is a Next.js app in `site/`. The research text is an AI-written draft from cited sources, for you to check and revise. Eleven images were added on 26 November 2026: eight pages of the quoted documents and three credited historical photographs. On 29 November 2026 the São Paulo photograph was removed because its rights are unclear, leaving ten: eight document pages and two photographs. The Tobique chapter has no images, and its image fields are still placeholders, as are those of the São Paulo photograph. On 27 November 2026 the site was rebuilt as an interactive exhibition: a story bar that shows where you are, a person card that follows the section in view, a "then and now" comparison in section 6, a document viewer with zoom and highlighted passages, a composed opening and chapter title pages, and a comparison matrix on the ending page. On 28 November 2026 it was refined: a journey through the chapters, an "Image not shown" display and an "Original source" link for items without an image, passage navigation in the close view, a short descriptor beside each section number, a "then and now" summary after beat 6, and two checking scripts. This file explains how to run the site, change its content, and what was left out on purpose.

## Run, test and build

You need Node.js. All commands run inside `site/`.

```
cd site
npm install
npm run dev      # the site at http://localhost:3000, reloads as you edit
npm test         # the tests
npm run lint     # code checks
npm run build    # the production build; all six pages are prerendered
npm start        # serves the production build, after npm run build
```

Two checks run from the repository root, with Node alone (no packages needed):

```
node site/scripts/check-site.mjs          # every image, chapter page and in-site link the site uses exists
node site/scripts/placeholder-audit.mjs   # rewrites docs/placeholder-audit.md, the list of unfilled slots
node site/scripts/placeholder-audit.mjs --check   # says whether docs/placeholder-audit.md is current
```

- `check-site.mjs` checks that every image named in the content is in `site/public` with the width and height the content gives (read from the file itself), that every chapter has a page, and that every in-site link (the journey, the ending's matrix, beat 6, the person card, the story bar, each chapter's next link and the opening's Begin) goes to a page that exists and, for a link to a section (`#beat-4`), to a section that chapter has. It prints what it counted and every miss, and exits with an error on any miss. Run it after adding an image or changing which sections a chapter has.
- `placeholder-audit.mjs` lists every slot still unfilled, by chapter and field, in two groups: those that only describe an image that is intentionally not shown (the page leaves these out; see "Fill a slot"), and the rest. Run it again after filling a slot or adding an image.

The tests run whole pages under jsdom, so each test may take up to 30 seconds (`testTimeout` in `site/vitest.config.ts`).

## Put it online

The site is a standard Next.js app, so any host that runs Next.js will serve it. The app is in the `site/` folder, not the repository root: wherever a host asks for a "root directory" or "base directory", give it `site`.

- **Vercel** (the simplest): import the GitHub repository, set Root Directory to `site`, and deploy. Build command `npm run build`, no environment variables.
- **Your own server:** in `site/`, run `npm install`, `npm run build`, then `npm start` (it listens on port 3000; add `-- -p 8080` for another port).

Before you publish, read "Assets, credits and AI use" below: some image holders' reuse terms are unconfirmed, and one photograph must keep its licence line.

## Where the content lives

All text and images are set in `site/src/content/`:

- `chapters/louisiana.ts`, `chapters/sao-paulo.ts`, `chapters/johannesburg.ts`, `chapters/tobique.ts`: one file per chapter.
- `person.ts`: the person card.
- `pages.ts`: the opening and ending pages.
- `types.ts`: the shape every chapter must have. TypeScript reports an error if a file does not match it.

The order of the chapters is set in `site/src/content/index.ts`.

## Fill a slot

A slot is a placeholder, written `slot("…")`. The note inside the quotes says what belongs there. On the page a slot shows as "Not yet written" followed by the note in square brackets, inside a dashed outline, so you can see what is still missing. The label is real text, so screen readers read it too (`site/src/components/SlotText.tsx`, styled in `site/src/app/styles/sources.css`).

A slot that only describes an image the site intentionally does not show is left off the page instead: an item's alternative text, description and alterations when it has no image, every provenance field of such an item when none of them is filled, and a chapter's photograph context while its place photograph has no image. A filled field always shows. The rule is in `site/src/components/sources/itemFields.ts`, and `docs/placeholder-audit.md` lists these slots under "Depends on an image that is intentionally not shown" (see "Run, test and build"). Today every unfilled slot is in that group.

To fill a slot, replace `slot("…")` with a string:

```ts
// before
explanation: slot("your explanation"),
// after: your own words between the quotes
explanation: "…",
```

Only one test file reads your content files: `site/src/content/content.test.ts`. Every other test runs against a made-up set of placeholder chapters in `site/src/test/fixtures.ts`, so filling slots, adding images or removing a beat from a chapter does not change them. The tests in `content.test.ts` that change as you work:

- "leaves a placeholder only where the text depends on an image not yet added": fails if a slot remains anywhere except the image-dependent fields (the place photograph and its context, each item's `alt`, `longDescription` and `alterations`, and `imageCredits`). Fill those as you add images; the test keeps passing.
- "validates every chapter": fails if a chapter refers to something that is not there, or breaks a rule below (a document image without a transcription, person-card facts listed on a page without the card). Fix the content, not the test.
- "has the four chapters in order", "has the fixed places, countries and dates" and "gives Tobique no outcome": change them only if you change those decisions.
- "shows the person card in every chapter but Tobique": change it if you change `showPersonCard` in a chapter file.

## Add an image

1. Put the file in `site/public/` (create the folder if it is not there), for example in a folder `site/public/images/`.
2. In the item, replace `image: null` with the file's path from `public`, and its width and height in pixels:

   ```ts
   image: { src: "/images/your-file.jpg", width: 1200, height: 1600 },
   ```

3. The close view loads the file at `src` as it is (not resized), so zooming in stays sharp up to that file's own size: use the largest file you have.
4. Fill the item's `alt` (short alternative text) and `longDescription`. A document with an image must also have a `transcription`. The tests report a document image without one.
5. Add the image's row to your credits ledger (see below), and fill the item's `provenance` fields.

Leave `image: null` until you have the file. The item's display then shows, in the same mat an image would sit in, an "Image not shown" notice with the item's stored `gapNote` as the reason and, for a sourced item whose reference or gap note gives a web address, an "Original source" link to it (the link names the site it goes to). It is never a stand-in picture. Beat 6's empty frames show the gap note alone (or "No image").

Then run `node site/scripts/check-site.mjs`: it reports a file that is missing or whose size differs from the one you wrote.

On the page every image carries a `sizes` hint (`MOUNT_SIZES` in `site/src/components/Mount.tsx`), measured from the layout, so a phone fetches a file about as wide as the picture is drawn rather than one as wide as the largest screen. No image is given priority: on every page the first image is below the first screen (the chapter title page fills it). If you change the reading column's width or the sheets' padding, measure the drawn width again and update `MOUNT_SIZES`.

## The person card

Each chapter file has a `showPersonCard` line. When it is `true`, the chapter page shows the person card: in its own column on wide screens, and behind a "Person card" button on narrow ones. On a chapter page each fact's reason is folded behind a small "Reason" toggle and the chapter's outcome confidence sits right under the fiction statement, so at 1280 by 800 the whole card fits its column; the opening page shows every reason. When it is `false`, the page shows no person card at any width, and beat 4 lists no person-card facts. A chapter with `showPersonCard: false` must keep `cardFactsUsed: []` in both of its bases; the tests report it otherwise.

By default the Louisiana, São Paulo and Johannesburg pages show the card, and the Tobique page does not. The design plan ("The Tobique chapter") makes placing a fictional person in relation to that community a decision for you and your instructor, so the default is the fallback that places no one there. The opening page always shows the card. To show it on the Tobique page once that is decided, change this one line in `site/src/content/chapters/tobique.ts`:

```ts
showPersonCard: true,
```

## Mark an item as sensitive

Every item has `contentNote: null`, so it is shown open. To mark one item as sensitive, replace its `null` with your content note:

```ts
contentNote: "…", // your content note between the quotes
```

The item is then shown closed, as a disclosure labelled "Content note:" followed by your note, and opens only when the visitor chooses to. Each chapter also has its own chapter-level `contentNote`, shown under the chapter heading.

## The journey and the sections

- **The journey** (`site/src/components/journey/ChapterJourney.tsx`, styled in `site/src/app/styles/journey.css`) lists the way through the site in order: the opening, the four chapters with both of their years ("Louisiana, 1930 → 2020"; screen readers hear "Louisiana, 1930 to 2020"), the ending. The current page is marked by a filled brass mark, brass type and `aria-current`. It is in the header's menu (whose panel is never wider than the window and scrolls inside when the window is too short for it, as at 320 by 568 with 200% text), under "Begin" on the opening, and in each chapter's last section (beat 8), labelled "All chapters". Its stops are built from the content on the server (`site/src/components/navLinks.ts`), so a fifth chapter added to `site/src/content/index.ts` appears in it. While the menu is open it sits above the chapter's fixed controls and the place-and-date tag.
- **Section openings.** Each chapter section from 2 to 8 opens with its number, a short rule and a descriptor of its job in the chapter (for example "02", a rule, "The setting"), then its heading and a hairline. The number and rule are decoration; the descriptor is read. Sections 3, 4, 5 and 8 leave the same 2.5rem between their opening and their content.
- **Then and now** (beat 6). After the comparison stage, and in the page without scripts, a compact summary sets the two eras side by side: who decides, on what evidence and the rule as quoted (its opening lines, with "Read the full rule" linking to section 4 or 7, which quote it in full with its citation). From 640 pixels wide it is a grid of question, then, now; narrower, each question's two answers follow one another, each with its year. Once the script runs, the era the stage has in view is marked with a brass bar and "In view". It sits outside the pinned part, so it never pins. Every answer is the chapter's own stored text (`summary`, the bases' quotations). Set in `EraComparison` in `site/src/components/beats/ChangeOfDate.tsx` and `site/src/app/styles/story.css`.

## The close view

"Open close view" (with a magnifier mark) under each item opens a dialog that fills a phone's screen and is a large sheet on wider ones. It sits directly under the item's caption, before the highlights listed under the page. A click or tap on the page image itself opens it too: the image shows a zoom cursor and, under the pointer, its mat's edge turns brass. Nothing is drawn over the image, and the image is no control of its own (no role, not in the tab order), so the button stays the one way in by keyboard and the one focus returns to. In beat 6, "Read the 1930 document" (or the year in view) opens the same dialog for the document in view (see "Beat 6, the change of date"). On the left of the dialog (on top, on narrower screens) is the page itself; beside it, the transcription, the annotations and the source information (the provenance fields, folded). Focus moves into the dialog when it opens and back to the control that opened it when it closes, without scrolling the page, also when that control is below the view in beat 2's pin (opened by a click on the photograph; before 29 November beat 2's pin took the returned focus for keyboard focus and scrolled 455 pixels at 1280 by 800); Escape closes it, and nothing behind it can be reached while it is open. Once the script runs, the dialog is placed at the end of the page (a portal), not beside its control: a pin (beats 2 and 6) takes its section out of the page and back when it is measured again or when the window crosses 1024 pixels, and a modal dialog moved that way stops being modal. For the same reason, opening or closing the dialog, or a disclosure inside it, no longer makes the pins measure again (`site/src/motion/gsap.ts`).

- **First view.** A document whose whole page would fill less than two thirds of the image area's width opens at fit width, from the top of the page: at 1280 by 800 a portrait page is drawn about 630 pixels wide instead of about 300, large enough to read. A photograph, and a document that already fills most of the width (on a phone), open whole. Opened at a highlight, the view goes to that highlight. Set in `firstView` in `site/src/components/viewer/transform.ts`.
- **Zoom and move.** Zoom in, Zoom out, Fit width (the page's width across the view) and Reset (back to the whole page) are buttons. The mouse wheel or a trackpad zooms about the pointer, two fingers pinch on a touch screen, dragging moves the page, and a double-click zooms in twice as far about the point clicked (at the largest zoom it goes back to the whole page; on a highlight's outline a click chooses the highlight instead). When the image area itself has keyboard focus, the arrow keys move the page and plus and minus zoom; a line under the image says so. The page can be zoomed up to eight times its whole-page size and can never be moved out of view. With motion on, Reset, Fit width and choosing a highlight glide to their view; with motion off every change is instant. If the window changes size during a glide, the glide stops and the view is fitted to the new size. The arithmetic is in `site/src/components/viewer/transform.ts`, with its tests beside it.
- **Loading.** The close view loads the original file, as it is. Until the file has loaded and decoded, the image area says "Loading the page…" (a status message, so screen readers hear it, and the area is marked busy); the area keeps its size meanwhile, so nothing moves when the page appears. If the file cannot be loaded, the area says "The page could not be loaded." with the item's "Original source" link where the item has one (the same rule as the page's own link).
- **Highlights.** `site/src/content/regions.ts` lists, for each document image, the passages its transcription quotes, as rectangles in fractions of the image, each with a label ("Paragraph 151") and the annotations that discuss it. In the close view each one is a numbered outline over the page, a button named by its label, placed from the same view as the page, so it stays on its passage at every zoom and after the window is resized (measured in Chrome at the whole page, fit width and eight times, and across 1024 pixels with the dialog open: under 0.1 pixel apart; `ViewerStage.test.tsx` checks the same at every step); choosing it zooms to it and marks its annotations (a bar and "About the chosen highlight"), scrolling them into view when the panel scrolls on its own. An annotation with a highlight has a "Show on page" button that does the same from the other side, and the highlights are also listed by name under the image. "Show highlights" hides the outlines for an unobstructed page. In the chapter page, the highlights are listed under each document image ("Highlights on this page"); each opens the close view at that passage. An item with no image, or no entry in `regions.ts`, simply has no highlights. To add or move one, measure the rectangle on the image file and give it as `x`, `y`, `w`, `h` between 0 and 1; the tests report a region outside the image or an annotation id that is not on the item.
- **Passages.** Under the page, "Previous passage" and "Next passage" step through the highlights in the order of `regions.ts`, and "Clear highlight" unmarks the chosen one (the page stays where it is). Beside them the position is said in words: "Passage 2 of 3", with ", the first" or ", the last" at either end, or "none chosen". A control that cannot go further stays in place and focusable, without its underline. Screen readers hear one message per choice, such as "Passage 2 of 3. Showing Paragraph 151. Annotations 1 and 2 marked.", and "Highlight cleared." when cleared. The chosen highlight's annotations are labelled "About the chosen highlight: Paragraph 151". Set in `site/src/components/viewer/PassageNav.tsx` and `DocumentViewer.tsx`.
- **Zoom controls.** Zoom in, Zoom out, Fit width and Reset form one group named "Zoom"; the zoom level beside them reads, for example, "100%, whole page". Below 1024 pixels the image area is as tall as the page drawn across the dialog's width, so a wide page leaves no empty band (`site/src/app/styles/viewer.css`).
- **Caption and source information.** Under the page, the item's title and holder (only those that are filled) and "See source information", which opens the folded source information and moves focus there. The source information leaves out, as the page does, the fields that only record an image that is not shown; an item with none left has no source information and no such button.
- **Items without an image.** The close view of an item without an image is a reading view: the "Image not shown" notice with the gap note and the "Original source" link, then the transcription, annotations and source information, with no zoom or passage controls. An item without an image, a transcription or annotations has nothing more to show close up, so it has no "Open close view" control (today, the Tobique and São Paulo place photographs).
- **Translations.** An item's `translation` and a basis's `quoteTranslation` hold an English translation of a source that is not in English (`null` otherwise). Where one is set, the original and the translation are shown side by side, each labelled ("Original", "English translation"), wherever there is room, and one above the other in narrow spaces: in the item, the close view, beat 4, beat 6 and beat 7. In the close view the side panel is made wider for a translated item, so at 1280 pixels the two sit side by side there too; on phones they stack. The original keeps the source's typeface; the translation is in the site's own.

## Interface labels

The site's own words (beat headings, button and link labels, and labels such as "Content note:", "Confidence:", "Citation:", "Person-card facts used:", "No image", "Reason:" and the ending page's headings) are working labels, not research text. They were written by AI, like the code. Review them and reword any you like. They are set in:

- `site/src/components/story.ts`: the section descriptors shown beside each section number (`SECTION_DESCRIPTORS`: "The setting", "The documents", "The rule, then", "The rule applied", "Then and now", "The rule, now", "Where to go next"), the section labels ("Title", "Place", "Items", "Basis", "Outcome", "Change of date", "Present day", "Next"), used both for the section headings and in the story bar ("04 Basis"), and the confidence words ("High", "Moderate", "Low", "Cannot be determined") and the person card's marks ("1930: used", "2020: not used");
- `site/src/components/BeatHeading.tsx`: the small section numbers ("02", "03" and so on) shown above each chapter section heading. They are decoration, hidden from screen readers, and show the beat number;
- `site/src/components/beats/`: "Content note:", "Person-card facts used:", "Confidence:", "Citation", "Instrument", "Reflection", "No items.", and in beat 6 (`ChangeOfDate.tsx`) "Read the 1930 document" (with the era's year), "Who decides", "On what evidence", "The rule, as quoted", "Outcome confidence", "See the outcome", "Read the full rule:" (shown while the stage is pinned, and under each quotation in the then-and-now), and the then-and-now's "Then and now" and "In view". "No fictional person is placed in this chapter, so no outcome is given." is in `story.ts` (`NO_PERSON_PLACED`), shared by beat 6 and the ending's matrix;
- `site/src/components/ItemView.tsx`: "Alternative text", "Image description", "Transcription", "Annotations", "Provenance", "Content note:";
- `site/src/components/Mount.tsx`: "Image not shown" (an item without an image) and "No image" (beat 6's empty frame without a gap note);
- `site/src/components/sources/SourceLink.tsx`: "Original source", followed by the site's address (`sources/ItemCaption.tsx` sets the caption line under each mount: the title, the holder and that link);
- `site/src/components/SlotText.tsx`: "Not yet written" (styled in `site/src/app/styles/sources.css`);
- `site/src/components/CloseView.tsx`: "Open close view", "Highlights on this page";
- `site/src/components/viewer/DocumentViewer.tsx`: "Close view:", "Close", "Highlights", "Show highlights", "Transcription", "Annotations", "About the chosen highlight" (with the highlight's name: "About the chosen highlight: Paragraph 151"), "Show on page:", "Source information", "See source information", "Highlight cleared.", and what screen readers hear when a highlight is chosen ("Passage 2 of 3. Showing Paragraph 151. Annotations 1 and 2 marked.");
- `site/src/components/viewer/PassageNav.tsx`: "Previous passage", "Next passage", "Clear highlight", the group name "Passages" and the position ("Passage 2 of 3", ", the first", ", the last", "none chosen");
- `site/src/components/viewer/ViewerStage.tsx`: "Zoom in", "Zoom out", "Fit width", "Reset" (read as "Reset to the whole page"), the group name "Zoom", ", whole page" after the zoom level, the instruction under the image, the image area's name "Page image", the spoken zoom level ("Zoom 125 percent"), "Loading the page…" and "The page could not be loaded.";
- `site/src/components/Bilingual.tsx`: "Original" and "English translation";
- `site/src/components/ProvenanceList.tsx`: the provenance field names, shared by the item and the close view;
- `site/src/components/PersonCardView.tsx` and `PersonCardPanel.tsx`: "Person card", "Reason" (a toggle in a chapter), "Reason:" (on the opening page), "See the rule", "In this chapter", "Outcome confidence", "Close", and for screen readers "outcome, confidence:" and "facts used in this section";
- `site/src/components/PlaceDateTag.tsx`: "Chapter 1 of 4" and the others (the place and year beside it come from the chapter file);
- `site/src/components/EraSwitch.tsx` (the two years as buttons, named "Show 1930" and "Show 2020" and so on for screen readers, and the range, named "Date, from 1930 to 2020"); `site/src/motion/era.ts` (the range's spoken value, such as "1962, 1930 in view"); `site/src/motion/ChangeOfDateMotion.tsx` (what screen readers hear when the era changes, "Now showing 2020."); `BeatTicks.tsx` ("Previous", "Next", "Sections", and for screen readers "Sections in this chapter", "Previous section", "Next section", "Sections, current:"), `NavMenu.tsx` ("Menu"), `navLinks.ts` ("Opening", "Ending", and the cover's "Chapter 1 of 4"), `journey/ChapterJourney.tsx` ("All chapters", and a chapter's name for screen readers, "Louisiana, 1930 to 2020"), `beats/ChapterCard.tsx` ("Chapter 01" on the title page), `RestartButton.tsx` ("Restart"; the ending's closing panel names the same control "Start again"), `MotionSwitch.tsx` ("Motion on" and "Motion off": screen readers hear "Motion" and whether it is pressed), `StatusLabel.tsx` (see below);
- `site/src/motion/OpeningMotion.tsx`: "Skip";
- `site/src/app/layout.tsx`: "Skip to content";
- `site/src/app/page.tsx`: "Introduction", "Note on language and content", "Begin:";
- `site/src/app/ending/page.tsx`: "Ending", "Comparing the four cases", "Then and now", "Reflection", "Method note", "Note on language", "References", "Bibliography", "Image credits", "Closing", "What is fictional or reconstructed", "AI-use disclosure", "Return to the opening" and "Start again";
- `site/src/components/ending/matrix.ts`: the matrix's three views ("Who decides", "On what evidence", "Outcome and confidence"); `ComparisonMatrix.tsx`: the column headings "Then" and "Now" (with the year in each card: "Then, 1930"), "Read the outcome", "Confidence" (the legend) and, for screen readers, "Place" and each table's caption ("Who decides, in each place: then and now"); `MatrixViews.tsx`: "Show", "Emphasise", "Both", "Then", "Now", and what screen readers hear when the view changes ("Showing: On what evidence.");
- `site/src/app/title.ts`: the working site title, used in every page's document title, and each page's description and Open Graph title and description (built from the content's own words and the chapter's place and years, no new prose).

The feature stylesheets are in `site/src/app/styles/` (`sources.css` for items without an image, source links, provenance and slots; `journey.css` for the journey, the menu and the Motion button; `viewer.css` for the close view; `story.css` for the section openings and the then-and-now), imported at the top of `site/src/app/globals.css`. Keep these files in plain ASCII, comments included: the development server's CSS step stopped picking up `globals.css` changes when a comment held an accented letter.

## Status labels

Each item shows one of three status words: sourced, reconstructed or fictional. They are plain interface labels, not research text, and you may reword them.

- The item's `status` in the chapter file must stay one of the three values `"sourced"`, `"reconstructed"` or `"fictional"`. The type in `site/src/content/types.ts` checks this.
- The word shown on the page is printed by `site/src/components/StatusLabel.tsx`, which currently prints the value as it is, in capitals. To reword the labels, change what that file prints for each value.

## Typefaces

The four type voices are loaded in `site/src/app/layout.tsx` through `next/font/google`. The source typeface, for words quoted from a source (currently IBM Plex Mono), is provisional. Choose it once you have seen your real sources, change it in `layout.tsx`, and record the choice in your visual-choice table.

## Motion

- Full motion runs only when the window is at least 1024 pixels wide. The same width is the layout breakpoint (Tailwind's `lg`). It is set in pixels in three places that must agree: `MOTION_QUERY` in `site/src/motion/gsap.ts`, `--breakpoint-lg` and the media queries in `site/src/app/globals.css`.
- At that width, only beats 2 and 6 pin. Beat 2 pins for about one screen of scrolling; meanwhile the place and the year, set large and upright in the column beside the photograph, drift upward at two different rates and the pool of light behind the page drifts a little. The photograph and its sheet stay still, whole and uncropped; the column is decoration, hidden from screen readers, and is the same whether or not the chapter has a photograph (Tobique and São Paulo show their empty frames). Beat 6 pins for about one and a half screens; see "Beat 6, the change of date" below.
- Below 1024 pixels nothing pins.
- Every tween and scroll trigger is made inside a scoped set-up (`useGSAP` with the helpers in `site/src/motion/`) and is removed when the page goes away and when Motion is turned off, leaving no inline style behind, not even an empty `style` attribute. `site/src/motion/cleanup.test.tsx` checks this on the four real chapter pages.
- The Motion button in the header turns full motion on or off. It reads "Motion on" or "Motion off" (the word keeps one width, so the button does not move); screen readers hear "Motion" and whether it is pressed, and when it is pressed, motion is on. It overrides the system's reduced-motion setting for the rest of the visit. With motion off, the site is the still version: nothing pins and nothing moves over time, but beat 6's controls still work, instantly. Switching it on a chapter page adds or removes the pins and their spacing, so the page keeps the reader at the same place in the same section (`MotionSwitch.tsx`; the arithmetic is `placeAt` and `scrollForPlace` in `site/src/components/story.ts`).
- By default the site follows the system setting: reduced motion means the still version.

### Beat 6, the change of date

Beat 6 compares the two dates. Without scripts, and before the page's script has run, it shows each era as a complete panel, one after the other: the year, the document (or its empty frame with the gap note), the instrument's title, who decides, on what evidence, the rule as quoted (with its citation behind "Citation", its web address a link, as in sections 4, 5 and 7) and, where the chapter has outcomes, the outcome's confidence with a link to the outcome. Tobique, which places no fictional person, says so instead.

Once the script runs, at every width and in both motion modes, the two panels become one stage with one control:

- a range from the historical year to 2020, with the two years as buttons at its ends. Arrow keys, Home and End work on the range;
- the 2020 document wipes over the historical one from the left, with a brass divider, as the range moves; where either document has no image, the two swap at the midpoint instead, so an empty frame's note is never cut;
- a large date counts between the two years (decoration; screen readers hear the range's value instead);
- the information panel shows the era in view, switching at the midpoint, and screen readers hear "Now showing 2020." (or the historical year) when it switches (not while the range has focus: its own value says it). The panel not in view is hidden; if focus was inside it, focus moves to the range;
- beside "Instrument" at the top of the panel, "Read the 1930 document" (the year of the era in view; screen readers hear it followed by the document's title) opens that document in the close view, where it can be read at full size, zoomed and moved, with its transcription and highlights. Only the era in view's control can be reached: the other panel is hidden and inert. It is offered by the same rule as under items: a document with no image, transcription or annotations has none (Tobique's two documents have transcriptions, so they open as reading views without a page). It works pinned or not, with motion on or off; opening and closing it leaves the pinned page where it was;
- the person card emphasises the facts used by the rule of the era in view;
- the place-and-date tag at the top right shows the year of the era in view while beat 6 is the active section. Above beat 6 it shows the historical year, wherever the range was left; from beat 7 it shows 2020. Without scripts it shows the historical year.

In full motion at 1024 pixels and wider, the section pins and scrolling moves the same value: scrolling moves the range, dragging the range scrolls the page to the matching place, and the year buttons scroll there smoothly. Elsewhere nothing pins: the range moves the stage directly, and the year buttons carry it across in about a second and a half in full motion, or at once with motion off. Switching Motion, or crossing 1024 pixels, keeps the value unless the section was pinned; leaving the pin returns it to the historical year. Set in `site/src/components/beats/ChangeOfDate.tsx` (the panels), `site/src/motion/ChangeOfDateMotion.tsx` (the stage), `site/src/components/EraSwitch.tsx` (the control), `site/src/motion/era.ts` (the arithmetic) and the beat 6 rules in `site/src/app/globals.css`.

### Motion extras

These time-based extras run whenever motion is on, at any window width (only the pinning and beat 2's drift need 1024 pixels). With motion off, or with the system's reduced-motion setting and no override, none of them runs, nothing is ever hidden and no element carries a leftover style. Nothing in them loops, and each plays once.

- **Title reveals.** Each page's main heading (the opening title, the chapter heading with its place and date, the ending heading) rises into place line by line. Once the page has loaded, screen readers read the whole heading, during the reveal too. Once the lines are in place the heading is ordinary text again. Set in `site/src/motion/Reveal.tsx`.
- **Animated opening.** On the opening page, once per visit, the light comes up, the title rises line by line, the introduction follows, the person card is set down and a thin border draws around it, then the note and the Begin link arrive (about three seconds). A "Skip" button finishes it at once, and moving keyboard focus onto any part of the page finishes it too. Every part is readable by screen readers and reachable by keyboard throughout: only its opacity and position change. Restart clears the record, so the opening plays again. The still page is the finished composition. Set in `site/src/motion/OpeningMotion.tsx` and `useSequence.ts`; the parts are marked `data-opening-part` in `site/src/app/page.tsx`.
- **Chapter title page.** Each chapter opens on a title page: the chapter number ("Chapter 01") and the historical year in very large, faint figures behind the title. They come up first, then the title rises, except after arriving by a link that moves keyboard focus to the title (a menu link or the next-chapter link): then the title page is shown complete at once and the title does not rise, on purpose (`site/src/motion/Reveal.tsx`). Both are decoration, hidden from screen readers (the heading and the header's "Chapter 1 of 4" say the same). The content note is never animated and can be read from the first moment. Set in `site/src/components/beats/ChapterCard.tsx` and `site/src/motion/ChapterEntrance.tsx`.
- **Section reveals.** As each later section scrolls into view, its number, heading and rule arrive in turn, then each block of its content rises a little and fades in, once; scrolling back does not replay them. Whatever is already on screen when the page loads is left alone, keyboard focus moving into a block that has not arrived yet completes it at once, and reaching the end of the page completes anything left. Set in `site/src/motion/SectionReveals.tsx` (the chapter's `<main>`).
- **Cover between pages.** Choosing the menu links, the next-chapter link, the opening's Begin link or Restart fades a dark panel over the page showing where you are going: the chapter number, place and year, or "Ending" or "Opening". It holds for a moment, the page changes under it, and it fades away as the new page appears; the new page's heading receives keyboard focus as before. The panel is hidden from screen readers. Links within a page, a link to the page already shown, Back, Forward, reload and opening a link in a new tab are plain cuts. If the new page does not arrive within 4 seconds, the panel fades away anyway. Set in `site/src/motion/CoverProvider.tsx` and `CoverLink.tsx`; the title cards are built in `site/src/components/navLinks.ts`.
- **Hover and focus.** Links, buttons and document sheets change colour, border or shadow on hover and focus over 0.15 seconds with motion on, and at once with motion off; beat 6's range turns from brass to paper under the pointer. Every focusable control draws the same 2-pixel ring: brass on the dark surround (7.35:1, 6.75:1 on the header and bars) and deep brass on paper and sheets (5.54:1 on paper, 5.37:1 on the sheet, 4.96:1 on a mat), checked on every control of the opening, a chapter and the ending in Chrome.

The eases and durations are defined once, in `site/src/motion/gsap.ts` (`HOUSE_EASE`, `DURATION`, `STAGGER`, `RISE`); the hover transitions read the same ease and duration from `--ease-house` and `--duration-quick` in `site/src/app/globals.css`, and a test keeps the two equal.

One exception to "no hidden starting state in CSS": while the page loads, a short script in `site/src/app/layout.tsx` marks the page (`data-motion-pending`) when motion will be on, and `site/src/app/globals.css` hides the elements marked for a reveal (`data-reveal`: page titles and decorations) and makes the opening's parts see-through (never hidden from screen readers) while that mark is there, so nothing shows finished and then jumps. The mark is removed as soon as the reveals are set up, and after 2.5 seconds at the latest. Without scripts it is never set.

To turn one extra off for good, leaving the others:

- title reveals: in `site/src/motion/Reveal.tsx`, change `if (mode !== "full" || !el || cueNow.current === "finish") return;` to `return;`;
- animated opening: in `site/src/app/page.tsx`, remove the `<OpeningMotion>` wrapper (keep what is inside it), and remove the light and border if you do not want them in the still page either;
- chapter title page: in `site/src/components/beats/ChapterCard.tsx`, replace `<ChapterEntrance>` with a fragment;
- section reveals: in `site/src/motion/SectionReveals.tsx`, change `if (mode !== "full" || !root) return;` to `return;`;
- cover: in `site/src/app/layout.tsx`, remove the `<CoverProvider>` wrapper (keep what is inside it). The links then work as plain links.

## Assets, credits and AI use

The site holds no generated images, sound or video. Its ten images are in `site/public/images/`: eight pages of the cited documents, each one whole page of the holder's file (for the 1930 instructions, a scan of a two-page opening), rendered from the holders' files, and one historical photograph each for Louisiana (U.S. National Archives) and Johannesburg (Touring Club Italiano, CC BY-SA 4.0, so it must keep its credit and licence line). The São Paulo photograph (Arquivo Nacional) was removed on 29 November 2026 because its rights are unclear: Wikimedia Commons marks it public domain, but the archive's own Flickr page shows "All rights reserved". Its gap note says so, and its provenance is kept in the chapter file. They were chosen, downloaded and described by AI at your request, and resized only. Each item's `provenance` and the ending page's `imageCredits` record the holder, reference and rights as the holder states them; several holders state no rights, and the items say so. Confirm with your instructor that these are acceptable to use, and replace or remove any that are not. The Tobique chapter has no images on purpose (see `design-plan.md`, "The Tobique chapter"). An item without an image shows an "Image not shown" notice with its stored gap note and, where an address is known, a link to the original source (beat 6's frames show the gap note alone). Never put a stand-in picture there. Keep it that way.

The text is AI-generated. The code, this README, the interface labels (see "Interface labels" above) and, since 26 November 2026, the research content in `site/src/content/` were produced by AI at your request: the fictional person's four facts, the quotations and citations, the explanations, the outcomes, the reflections, the method note and the bibliography. On 27 November 2026 AI also built the interactive features, measured where each quoted passage sits on its scanned page (the highlight rectangles in `site/src/content/regions.ts`, each checked by cropping the real image), wrote the short "who decides" and "on what evidence" summaries from the existing text, and corrected four points against sources re-read that day (the São Paulo photograph's date, the citation for the Lovelace decision, the 2020 Brazilian survey, and a South African definition). On 28 November 2026 every text field was compared with its cited source, fetched fresh that day, and thirteen points were corrected with AI (committed on 29 November). On 29 November 2026 the text was checked against the sources again, with further corrections made with AI, and one more statute, the Group Areas Further Amendment Act, No. 68 of 1955, was read for the first time. Also on 29 November 2026 the wording of the text was edited with AI for grammar, clarity and tone, at the level of the sentence: quotations, transcriptions, translations, citations and the bibliography were not changed, no fact, source or argument was added, and `docs/editorial-pass-2026-11-29.md` shows the earlier and the edited wording of every passage, with the passages left for you to revise in your own words (`node .unlazy/prose-guard.mjs e0806f0` repeats the check that no quoted phrase, number or web address changed). Each quotation was copied from a source fetched on 26 or 27 November (the Flickr licence wording, on 29 November) and compared with it again in separate automated checks on 27, 28 and 29 November 2026, but you are responsible for it: open each cited source, confirm the wording and the reference details, and rewrite the reflections in your own words. The ending page's AI-use disclosure says the same thing to visitors; keep it accurate as you revise. Disclose all of this as your course requires; the "Read this first" section of `design-plan.md` gives the disclosure guidance.

Log every asset you make or alter in a credits ledger from the day you add it: creator, title, holder, reference number, rights statement or licence, where it is used, alterations permitted and alterations made. The ledger is your own record. The site shows what you write in each item's `provenance` and in the ending page's `imageCredits`.

## The ending page

The ending page runs in this order: "Comparing the four cases" (`comparability`, which explains why the four systems cannot be ranked on one scale), the comparison matrix, the reflection, method and language notes, the references, and a closing panel.

- **Comparison matrix ("Then and now").** Four places down, two dates across. It is built only from the content files: each chapter's `summary.historical` and `summary.present` (`decides`, `evidence`) and each outcome's `level`, with the outcome's full `text` behind "Read the outcome". It adds no text of its own beyond labels. Three views: who decides, on what evidence, outcome and confidence (the same word and four-step meter as the person card, with a legend). Every cell links to the chapter section it summarises (beat 4 or 7 for the rule, 5 or 7 for the outcome) through the cover between pages, and the chapter opens at that section with its heading focused. Tobique's outcome cells say that no fictional person is placed in that chapter, with no meter, and link to its beat 6, which says the same. From 768 pixels wide each view is a table; below that, one card per place with the same headings and links. With scripts, a "Show" group of buttons picks one view (the chosen one is pressed, and screen readers hear the change once) and an "Emphasise" group can stress one date's column. Without scripts all three views are shown, one table after another. With motion on, the rows of the view shown rise in, in turn, once, the first time the matrix scrolls into view. Set in `site/src/components/ending/` (`matrix.ts` chooses what each cell shows) and the CSS at the end of `site/src/app/globals.css`.
- **References.** `bibliography` and `imageCredits` are read when the page is built: a blank line starts a new group, a short first line without a full stop ("Louisiana", "Place photographs") is the group's heading, and every other line is one entry. Each group with a heading opens and closes; a group without one is always shown. Every `https://` address becomes a link (up to the next space, leaving out a full stop or an unopened bracket at its end). Keep that layout when you edit them: write `\n` for a new line and `\n\n` between groups, or use a template string (between backticks) with real line breaks. Set in `site/src/components/ending/references.ts` and `ReferenceList.tsx`.
- **Closing.** What is fictional (`fictionStatement`), the AI-use disclosure (`aiUse`), "Return to the opening" and "Start again" (the same as Restart: it clears what this visit stored, so the opening plays again).
- The other notes (`reflection`, `methodNote`, `languageNote`) keep their line breaks, as in a transcription.

## Accessibility

Checked on 29 November 2026, by automated scan and by script in Chrome. Nothing here was tried with a real screen reader or other assistive technology (see the list at the end).

- **Automated, in the tests.** `site/src/app/axe.test.tsx` runs axe-core (a development dependency) under jsdom on the opening page, a chapter with the person card and an outcome, a chapter like Tobique (no card, no outcome, no images), the ending, the open menu and an open close view, with the page in the layout's frame (`lang`, skip link, header). It expects no violation. Only the rules jsdom cannot decide are off, each with its reason: colour contrast (no painting), target size (no boxes) and scrollable regions (no scroll sizes). It runs on the test fixture, not your content.
- **Automated, in the browser.** axe-core 4.14 on the production build at 1280 by 800, on all six pages with Motion off and with Motion on (each page scrolled to the end and back, so the reveals had run), with the menu open, with a close view open, with beat 6 pinned, and with the person card sheet open at 375 by 812; Lighthouse's accessibility audit on a chapter page (97 before the fix below; its one failure was the decorative contrast described below). Found and fixed: the place-and-date tag was outside every landmark (axe `region`); it is now a landmark named "Where you are" (`PlaceDateTag.tsx`). Still reported, and judged not to be faults: the chapter title page's large year and beat 2's large place and year fail contrast (1.15:1 and 1.18:1) because they are deliberately faint decoration, hidden from screen readers and repeating the heading (WCAG 1.4.3 exempts pure decoration); and the journey's chapter links ("Louisiana, 1930 → 2020", named "Louisiana, 1930 to 2020") fail axe's `label-content-name-mismatch`, because axe drops the arrow and then finds "1930 2020" missing from the name. The arrow means "to", which WCAG 2.5.3 allows a name to say in words; the name keeps the visible words in order. The tests fix both the visible arrow and the spoken "to".
- **Contrast** (computed from the palette and confirmed on the page): paper on the surround 14.80:1, on the header 13.57:1; secondary text on the surround 7.15:1, on the header 6.56:1; brass on the surround 7.35:1, on the header 6.75:1; ink on paper 13.90:1, on the sheet 13.48:1; secondary ink on paper 6.47:1, on a mat 5.80:1, on the sheet 6.28:1; the focus ring on paper 5.54:1, on the sheet 5.37:1, on a mat 4.96:1. Controls that cannot go further in the close view use the secondary colour (at least 5.80:1) and lose their underline. No text is set over an image. The person card's text sits on opaque paper (axe could not decide it because of the light behind the card).
- **Keyboard** (real Tab presses in the browser pane, the focused element logged by script): every control on a chapter page is reached in reading order (header, the sections, the person card, the story bar), each with a 2-pixel ring, none hidden, inert or under the header, the tag or the story bar, beat 6 pinned included. Focus lands on the new page's `h1` after the next-chapter link (Motion on, through the cover) and after a menu link (Motion off), and the document title names the page. Escape (a real key) closes the close view and the person card sheet, and focus returns to the control that opened it: the "Open close view" button (also after a click on the page image), and beat 6's "Read the 1930 document" (without moving the page). The image area's plus, minus and arrow keys were checked with dispatched key events (zoom 125%, announced once as "Zoom 125 percent").
- **Beat 6**: the range is named "Date, from 1930 to 2020" with a value text ("1930 in view"); the year buttons are named and pressed; choosing 2020 put "Now showing 2020." in the polite live region once; the counting date is hidden from screen readers.
- **Ending matrix**: each view is a table with a caption and column and row headers (`scope`); the Show and Emphasise buttons are in named groups and pressed.
- **Structure**: every page has `lang="en"`, one `h1`, no skipped heading level, a unique title and the skip link; every image has alternative text from the content (no empty or placeholder alt on any page).
- **Motion off**: no animation and no transition runs (`document.getAnimations()` empty, every transition 0s, after scrolling a whole chapter), and no text is left hidden. The system's reduced-motion setting leads to the same still mode (tested in `pages.test.tsx`); it could not be emulated in the browser pane.
- **Reflow**: at 640 by 400 and 320 by 256 CSS pixels (200% and 400% zoom of 1280 by 800), no page scrolls sideways and nothing but decoration runs past the edge.

Still to be tested by a person, with real assistive technology (none of this was done):

- screen readers: NVDA and JAWS with Firefox and Chrome on Windows, VoiceOver on macOS and iOS, TalkBack on Android. In particular how the cover between pages, the focused `h1`, beat 6's live region and range, the close view's zoom announcements and the person card's emphasis are read;
- voice control (Voice Control on macOS and iOS, Dragon, Voice Access on Android), including saying the journey links with their arrow;
- switch access and other keyboard emulators;
- real touch devices (phones and tablets), including the close view's pinch and drag and beat 6's range;
- Windows high-contrast (forced colours) mode, which was not emulated: the focus ring, the confidence meter's squares, the pressed buttons and the highlight outlines need checking there;
- real browser zoom at 200% and 400% (emulated here by window size) and the operating system's large-text settings.

## Not built, on purpose

These items from the design plan were not built:

- the prediction (no question, guess or reveal anywhere on the site);
- snap;
- pointer drift;
- an outline of the earlier mount left visible after the change of date;
- a travelling close view (the close view opens in place);
- a drawn line (beat 6's rule under its heading is a plain hairline).

These gaps in the default design were not built either:

- The person card and the outcome sheet carry no status label (sourced, reconstructed or fictional). Only items do.
- No image is given priority, because none is on a page's first screen. Beat 6's two documents are lazy in the page (no preload); once its comparison is set up, both are told to load at low priority as soon as the page has loaded and the browser is idle, and at once if the stage comes within one and a half screens of the view first, because a document clipped or hidden by the comparison is otherwise never fetched until it starts to show. Measured in Chrome with a slow connection emulated, reading down from section 3 at 1000 pixels a second: before, on "Slow 4G", the 2020 scan had not arrived by the middle of the pin; now, on "Slow 3G", both scans were requested 2.9 seconds after the page was opened, arrived at 11.5 and 12.2 seconds, and were there when the stage came into view. A reader who reaches beat 6 sooner on a connection that slow (or jumps straight to it) can still see the empty sheet for a moment.

The Tobique chapter has no outcome and no reserved-colour mark. A test checks this.

## Known limitations

Small issues found in review and left for later:

- Content checks:
  - `site/src/content/chapters/tobique.ts` (the only chapter file with one) and the test fixtures (`site/src/test/fixtures.ts`) each have their own copy of the `provenance()` placeholder helper.
  - The chapter check always uses the site's own person card, so a test cannot supply a different one.
  - Duplicate item ids or annotation ids are not reported. Keep every id unique.
- `site/README.md` is a leftover from the project template. `site/AGENTS.md` is not: `next dev` writes it (notes for AI coding tools about this Next.js version) and writes it again if it is deleted, so leave it.
- The tests for names only check that a name exists. Many disclosures share the plain labels "Citation" and "Provenance".
- Layout:
  - On large screens the person card sits on the left, but in reading order it comes after the main content.
  - Beats 2 and 6 pin their whole content. In beat 6 the pinned section is one grid: from 1280 pixels the document takes the whole height of the left column and the heading, control and panel are stacked on the right; from 1024 to 1279 the panel takes the whole height of the right column and the heading and control sit above the document. While pinned, the section's column widens from 50rem to 66rem where the window has room. The document is scaled down to fit, never cropped, and nothing scrolls inside the pin: the panel shows the quotation shortened to a few lines (two on a touch screen), with a link to the section that quotes it in full (4 or 7) in place of its citation, and the full quotation is still in the page and read in full. Width the scans are drawn at, before and after (Louisiana 1930 and 2020, São Paulo 1950 and 2020, Johannesburg 1955 and 2020), with a mouse: 1024 by 768, 267 for all six before, 326 for all six now; 1280 by 800, 438, 438, 367, 414, 382, 414 before, 480, 480, 434, 480, 452, 480 now; 1440 by 900, 438, 438, 430, 438, 438, 438 before, 576, 576, 497, 560, 517, 559 now; 1920 by 1080, 591 for all six now (before, the same 800-pixel column as at 1440, so 438 at most). Tobique's empty frames fit whole at every size. Each was measured in Chrome in all four chapters, both eras, with nothing past the header or the story bar. Touch (pointer: coarse) was emulated in Chrome at 1024 by 768, 1280 by 800 and 1440 by 900: every panel fits (the longest, São Paulo's, ends 15 to 35 pixels inside the pin), with the panel's type a step smaller and, from 1280, half the width for the panel, so the scans are a little narrower there (268 at 1024; 396 at 1280). No real tablet was tried. At 1024 by 768 the scan is still small, and "Read the 1930 document" is the way to read it. (Until 29 November, in full motion from 1024 pixels, the chapter pages were 0.8 pixels wider than the window: a pin's spacer has a whole-pixel width, 870 pixels in an 869.6-pixel column at 1280, and as the column's least width it widened the column; a browser with classic scrollbars drew a horizontal scrollbar that pulled the story bar up by 10 pixels. The column may now be narrower than its content's least width (`min-w-0` on the chapter's `<main>`), and the sideways scroll is 0 at every width measured.) Beat 2 is not scaled: if your real content there is taller than the window, the bottom part is out of view until the pin ends.
  - Large text (measured by setting the page's root font size to 200%, in Chrome): at 1280 by 800 with motion off, nothing runs past the window on any page, and the close view, the menu and the person card keep every control on screen or within their own scrolling. With motion on, beat 6's pin, sized for the site's own text size, is too crowded: its section opening (kept on one line) runs up to 150 pixels past the right edge and the panel runs under the story bar; Motion off shows the unpinned stage, which fits. At 320 by 568 with 200% text (in effect a 160-pixel window) the header's controls wrap inside their words, the place-and-date tag overlaps them (it lets clicks through), and the section openings (one line each) and the title page's large year (decoration) run past the edge, so a chapter page scrolls sideways by up to 194 pixels; the opening and ending pages do not. The close view, the menu and the person card are still usable.
  - At 400% zoom (320 by 256 CSS pixels) a chapter page's fixed parts take 102 of the 256 pixels: the header and the place-and-date tag's row (70 at the top) and the story bar (32 at the bottom). Everything can still be scrolled to and read, and keyboard focus stays clear of them, but the reading area is small. A short-window layout without the tag's row was not built.
  - Below 1024 pixels the place-and-date tag sits on its own row under the header and lets clicks through, so it covers no control, but it does cover a strip of the page beneath it. Keyboard focus is kept clear of it, of the header, of the person card button and of the story bar (measured at 320, 375, 768, 1024 and 1440 pixels on all six pages).
- On a touch screen a web address inside a citation or a reference is a 44-pixel target by padding that reaches into the line spacing above and below, so a tap just above or below an address can open it. With a mouse, such addresses are the height of their line of text, as text links usually are.
- In the close view, a highlight's outline on the page is as large as its passage drawn at the current zoom, which can be under 24 pixels tall at the whole page; the same highlight is also a full-size button by name in the list under the page.
  - A person-card panel opened on a narrow window stays open if the window is widened past 1024 pixels; it no longer dims the page there.
- Without scripts:
  - The "Open close view" button, beat 6's "Read the 1930 document", a click on a page image and the highlight names under a document image do nothing. The image, transcription and annotations are shown in the page itself.
  - The previous and next beat links go to beats 1 and 2.
- Behaviour:
  - The menu marks the current page by an exact path match. This would break if trailing slashes were turned on in the Next.js config.
  - Restart clears what the site has stored, but the Motion button keeps its setting until the page is reloaded.
  - While the cover between pages is up (about one and a half seconds), keyboard focus stays on the page beneath it.
  - Scroll positions are measured again whenever any disclosure outside the close view, or the person-card panel, opens or closes.
  - Pins are placed under the header by finding it as `body > header`. Moving the header breaks this.
  - On the ending page the matrix's "Show" and "Emphasise" buttons are added once the script runs (without it they would do nothing, and all three views are shown), so the matrix moves down by their row as the page loads: a layout shift of 0.004 at 768 by 1024, the only width measured where the matrix is in the first screen. Every other page and width measured at most 0.0001 (beat 6's counting date as its pin begins, from 1024 pixels) after the fixes of 29 November (the place-and-date tag's year now has figures of one width, and the person card's marks keep the width of their bold form, which on touch at 1024 had rewrapped the facts for a shift of 0.035).
  - A link to a part of a chapter page (`#…`) that names nothing on the page starts at the top.
- Checked by hand in a browser but not by the automated tests: closing the close view with Escape, a real mouse drag and double-click in the close view, and pinch (the arithmetic behind them is tested; its keys, wheel, double-click and the outlines' placement through resizes are tested). Touch in the close view was tried only in a desktop browser's emulation, never on a real phone or tablet. While the page is zoomed (and a document opens zoomed to fit width wherever the whole page would leave a third of the width empty, which includes a tablet held upright), a one-finger drag on the image moves the page, not the dialog; the dialog still scrolls from anywhere outside the image.
- Untested: scrolling to a named part of a page, starting at the top, and scroll restoration.

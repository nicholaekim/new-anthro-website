# One Person, Many Boxes: design plan

## Read this first

- **Show it to your instructor before you build.** The level of detail here (a favoured direction, a chapter skeleton, a schedule) could go past brainstorming for a strict instructor. Only your instructor can say where the line is.
- **The choices are yours.** Treat the favoured direction as an option to accept, change or reject, and justify whichever you pick in your own words.
- **What is not here.** No code, no wording meant to appear on the site, no historical explanation, no generated assets. Anything in [square brackets] is an empty slot for your own research and writing. Every name in this plan (for beats, controls, status labels, directions) is a working label, not on-screen text.
- **Your assets.** Everything you make or alter should be made without generative tools, including fill, retouch and upscaling features, and logged in your credits ledger.

**Assumptions (mine; correct them if wrong):** one builder, four to six weeks, roughly eight to ten hours a week for building, comfortable with React, new to GSAP, Next.js App Router.

**Checked on 2026-11-23 to 26:** GSAP facts against gsap.com (current version 3.15, every plugin free in the public package since 3.13), accessibility facts against W3C pages, Next.js facts against nextjs.org. Most documentation was read through a tool that summarises pages, so confirm exact option names on the page before relying on them.

## Words used in this plan

| Word | Meaning here |
|---|---|
| Tween, timeline, label | A tween is one animated change. A timeline is a sequence of tweens. A label is a named point on a timeline. |
| Trigger | A ScrollTrigger: the thing that connects a timeline to the scroll position. |
| Pin | Holding a section still on screen while the visitor keeps scrolling. |
| Scrub | Tying a timeline's progress to the scrollbar, so scrolling back reverses it. |
| Beat | One section of a chapter page with one job. |
| Era | Which of a chapter's two dates is being shown. |
| Person card | The one element that holds the fictional person's facts. |
| Chapter card | The black section that opens a chapter with its place and date. |
| Mount | The plain surround every sourced item sits in, so all items are presented the same way. |
| Instrument | Whatever a system used to record, in your sources: a form, a register, something else. |
| Basis | Whatever your sources show classification rested on in a given place and date. |
| Still version | The page with no pinning and no scroll-linked motion: ordinary sections in story order. |
| Backdrop | A full-screen layer that stays put behind the scrolling content, using the browser's own fixed positioning. Not a pin. |
| Grey boxes | Placeholder rectangles at the right proportions, used before real assets exist. |
| Content file | One data file per chapter holding that chapter's slots. |
| Grader | The person marking the project. |

## Possible visual directions

Four directions were developed independently, then reviewed for cinematic craft, feasibility for one student, access (phones, keyboard, screen readers, performance), and representation plus academic integrity. The reviews are judgements of plans, not measurements.

| | Direction | What it feels like | Art to make or source | Biggest risk | How it reviewed |
|---|---|---|---|---|---|
| A | Table | A camera looking straight down at one surface where material is laid out | About 20 items for a complete build | One shot scale for a long time, and it can read as an examiner's desk | Strongest on access and integrity, good on craft |
| B | Screening room | A letterboxed film advanced by scroll, with a different camera move per chapter | About 15 at its smallest, about 30 at full scope | Its full version is one long page of roughly 30 pinned scenes | Strongest on craft. Its smallest version is very buildable and its full version is not. |
| C | Constant centre | One fixed element mid-screen while outlines, fields and labels rearrange around it | Fewest images, but 16 layouts to design | Rests on the most fragile GSAP combination for a beginner, and a drawn figure enclosed repeatedly invites reading a body | Strong idea, weak on feasibility and representation |
| D | Illustrated rooms | A hub leading to four hand-illustrated rooms with depth layers and objects to find | About 37 made pieces plus 12 to 16 sourced | Artwork alone exceeds the time available, and imagined interiors of real places are unsourced claims | Weakest on every lens, with useful interface ideas |

The rest of this plan works out one combination: A's surface, with B's film habits (a composed view, black between chapters, moments where nothing moves) and D's show-everything default. If you prefer another direction, sections 2, 4 and 5 still apply to it.

Two questions to answer before any staging (they are also in section 8):

- What does an overhead surface with material laid out on it make the visitor? [Your answer, and whether you still want this direction.]
- What status do the facts on the person card have? [Your position.]

## 1. Cinematic storytelling

### Story spine

| Chapter | Place | Historical date | Present-day date |
|---|---|---|---|
| 1 | Louisiana, United States | 1930 | 2020 |
| 2 | São Paulo, Brazil | 1950 | 2020 |
| 3 | Johannesburg, South Africa | 1955 | 2020 |
| 4 | Tobique, New Brunswick, Canada | 1960 | 2020 |

The default order is the one in your brief. A visitor may arrive at any chapter first, so no chapter should depend on another.

### The person card

- It holds [the facts you define about the fictional person] and [your visible statement that the person is fictional].
- It never moves after the page loads. Only a highlight on its lines changes.
- It carries no physical description, and each fact has [your sourced reason for including it]. Open question: [how you will handle a source whose basis involves appearance, without describing or depicting a body].

### Staging on desktop

- **One viewport composition, used on every chapter page.** A narrow column reserved for the person card and the fixed controls, which section content never enters. An item area. A reading column.
- **One backdrop per chapter page.** It holds the surface, the light and the person card. The light belongs to the backdrop only and never covers anything in a section.
- **Beats are sibling sections in page order** that scroll over the backdrop. The chapter card, the place photograph and the closing section are opaque, so they hide the backdrop. Their edges simply scroll past. The black of the chapter card is what separates chapters.
- **Two sections pin, for about one screen each:** the place photograph and the change of date. They are siblings and never sit inside one another.
- **Items belong to their own section,** so they scroll away by themselves.

### Staging on phones

No backdrop and no pins. The page is the still version in a single column, with short fades as sections arrive. The person card becomes a fixed button above the content that opens the card, placed so it never covers the element that has keyboard focus.

### Before you use the skeleton

First describe, for each place and date, how classification operated according to your sources. The skeleton below assumes four things: a written basis, a body that records, an instrument, and an outcome recorded for an individual. Where an assumption does not hold for a place or date, drop or replace that beat.

Also decide how alike the four chapters should look, because either choice says something:

| Option | What it implies |
|---|---|
| Uniform treatment: the same light, framing and pacing in every chapter | That the four cases can be set side by side |
| Differentiated treatment: each chapter's treatment follows from its sources | That they cannot be assumed comparable. Each departure needs [its justification and source]. |

### Chapter skeleton (a starting point to test, not a mould)

| Beat | View | What it holds | What the visitor can do | Scroll behaviour on desktop |
|---|---|---|---|---|
| 1 | Black | Place and date, [your chapter-level content note] | Read on | Ordinary section |
| 2 | Wide | One sourced photograph, whole and still, in its mount, with [your context] | Open its provenance | Pinned about one screen, scrubbed. Only your own foreground shapes move. |
| 3 | Overhead | This place's sourced items, each in the same mount | Inspect an item, read its transcription and provenance | Ordinary scrolling over the backdrop |
| 4 | Overhead | [How your sources show classification operated here, quoted with citation] beside [your explanation], with a highlight on [the person-card facts your sources show were used, if any] | Open citations | Ordinary scrolling |
| 5 | Overhead | [Your reasoned application of that basis to the fictional case, your stated confidence, the citation], as ordinary text under a heading on a sheet you made | Nothing | Ordinary section |
| 6 | Overhead | The historical item's mount and the present-day item's mount at the same position, one giving way to the other, with a decorative date line | Era switch, which works inside this beat only | Pinned about one screen, scrubbed |
| 7 | Overhead | Regions for [the present-day instrument, in whatever medium your sources show, or the gap], [its basis, if any], [the outcome, if one is recorded], [your reflection] | The same inspection actions | Ordinary scrolling |
| 8 | Black | Next-chapter control | Move on | Ordinary section |

Beat 5 has no staging by default. Whether an outcome should be emphasised anywhere, and why, is [your decision]. A timed reveal of a category in every chapter has the shape of suspense followed by a verdict.

Why so little pinning: Nielsen Norman Group's scrolljacking article (read 2026-11-23) reports that altered scrolling disoriented most of their test participants, more so when it ran long and more so on phones, and it advises against it on mobile and against putting important content inside such stretches.

### Chapter introductions: three options

1. A black chapter card with place and date, then the photograph. Cheapest.
2. A decorative date line runs back from the previous chapter's present-day date to this chapter's historical date before the card appears.
3. The photograph is present from the start and the place and date sit in the dark area beside it.

### Opening route

Purpose: establish the person card and the fiction, and give the visitor [your site-level note on language and content] before any source material.

Default: a still page. The person card, [your title] and [your framing text] are ordinary visible content, followed by the control that leads to chapter 1. A restart control clears anything stored and returns here.

Extra: a decorative light coming up and one border line appearing around the card. The card and title stay visible throughout, and the sequence must be skippable.

### Ending route

Decide first: [your conclusion on whether and how the four cases can be compared]. The layout follows from it. If they can be set side by side, show the records together. If not, present them in sequence. Then [your reflection on what the site asked the visitor to do], your method note, note on language, bibliography, image credits and the statement of what is fictional or reconstructed. It is a plain page by default.

### Layers and pacing

- In beat 2, depth comes from two or three foreground shapes you make yourself and reuse in every chapter. They move slightly as the visitor scrolls. The photograph does not move. You may sample colours from each photograph, but the shapes are your own material.
- Put the quietest moment directly before each change of date.
- The weightiest moment gets the least motion.
- Give all four places equal time for evidence and analysis.
- No flicker, shake, bounce, glitch, light leaks or scratches.

Two moments are worth your polish: beat 2 and beat 6. Everything else can be plain.

## 2. GSAP techniques

Each block gives what the feature is, where this design uses it, and the warning that matters most. Ask your instructor whether every technique you list has to be demonstrated in the build, because several are marked as extras here.

**Scroll-driven storytelling**
- What: ScrollTrigger connects a timeline to scroll. `pin` holds a section and `scrub` ties progress to the scrollbar. A numeric scrub is the seconds the playhead takes to catch up, which smooths it. `snap` can settle on timeline labels after the visitor stops, and gives way if they scroll again.
- Where: beats 2 and 6 on desktop. Snap is an extra.
- Warning: with scrub, durations are proportions of the scroll distance, not seconds.

**Parallax backgrounds**
- What: scrubbed tweens on transform that move layers by different amounts over the same scroll distance.
- Where: beat 2 only, on shapes you made.
- Warning: give each source of movement its own wrapper. Two tweens on the same element's transform overwrite each other. `gsap.quickTo()` exists for pointer-driven drift, which is an extra.

**Historical-to-modern transitions**
- What: two layers at the same position, cross-faded with opacity on one pinned, scrubbed timeline.
- Where: beat 6, between the historical item's mount and the present-day item's mount. The person card is in the backdrop and is not part of the animation, which is why it reads as constant.
- Warning: do not animate blur, filters or gradients. An outline of the earlier mount left faintly visible afterwards is an extra, and must be decoration only. A hand-driven version is also an extra: a native range slider can drive a paused timeline (read about `gsap.utils.mapRange()`).

**Animated timelines**
- What: a line that grows between two dates. A bar scaled along its length with a transform needs no plugin. DrawSVGPlugin draws a stroked line progressively if you want a drawn look.
- Where: the decorative date line in beat 6. It is separate from the place-and-date tag in the interface and is hidden from assistive technology. If your research gives you [dated points in between], list them as ordinary buttons in page order.
- Warning: DrawSVG needs a stroke. `gsap.utils.snap()` rounds a tweened number to whole years.

**Interactive documents**
- What: the Flip plugin records where an element is, lets the layout change, then animates from the old position to the new one.
- Where: an extra. By default an item is a small image, and its close view is a separate large image in a dialog.
- Warning: in React the layout change happens on a later render, and the animation has to start after it. The Flip page covers this, and its way of pairing two different elements. Flip does not handle 3D transforms. Keeping it out of scrubbed scenes is this plan's advice.

**Chapter transitions**
- What: each chapter begins and ends on black, so a plain route change already reads as a cut.
- Where: a plain route change is the default. A cover layer that closes before the route changes is an extra.
- Warning: the App Router has no hook that waits for a scripted exit animation. The Link component documents an onNavigate handler (Next.js 15.3 and later) that can cancel a navigation, but it covers Link clicks only. Back, Forward and other navigation cut straight through. Next.js also documents declarative transitions through React's ViewTransition, placed in each page, not the shared layout. That guide assumes recent versions, so check yours.

**Text and typography**
- What: SplitText breaks text into lines, words or characters. `mask` clips lines for a rising reveal. `autoSplit` re-splits when fonts load or the width changes. CustomEase defines your own curve. ScrollTrigger's `toggleActions` sets what happens on entering and leaving, and its default plays on first arrival and does not reset.
- Where: the first extra to add, on the title and chapter place and date only.
- Warning: SplitText's default labels the split element and hides the pieces from screen readers. That works on a heading without links. For other text, the SplitText and GSAP accessibility pages describe an alternative, and either way test with a screen reader. With autoSplit, the reveal has to be built inside the `onSplit` callback, or it keeps pointing at pieces that were discarded. Body text is simply present, and words from sources are never animated letter by letter.

### Rules that hold the build together

- **One timeline, one trigger.** Put the trigger on the parent timeline, not on tweens inside it. Otherwise two things drive the same playhead.
- **Scrub or toggleActions, not both, on one trigger.** A GSAP forum administrator wrote that they are mutually exclusive "as far as I know" (gsap.com/community/forums/topic/33904, read 2026-11-23). The docs do not say so directly.
- **One input per timeline.** If scroll drives a timeline, nothing else sets its progress, because the next scroll movement overrides it. So on desktop the era switch moves the page between the start and end of beat 6, which the trigger already knows. On phones, where beat 6 is not scrubbed, the switch plays a timed cross-fade in place. The page's era comes from scroll position alone.
- **React.** The `useGSAP()` hook comes from the separate @gsap/react package. It limits selectors to one component only when given a scope. Without one, a selector matches every copy of a repeated component. It reverts what was created while it ran when the component unmounts. Handlers that start animations later need `contextSafe`, and a change in dependencies reverts nothing unless `revertOnUpdate` is on.
- **Next.js.** Animated pieces are client components. React strict mode runs set-up twice in development, which the hook's clean-up absorbs.
- **Responsive and reduced motion.** `gsap.matchMedia()` is part of the core. It runs a set-up while a media query matches and reverts it when it stops matching. A visible motion switch is your own setting, not a media query. The `gsap.matchMediaRefresh()` page describes exactly that case.
- **Back, Forward and reload.** Decide the behaviour and test it once pins exist. Starting at the top of the chapter is the simple choice, and ScrollTrigger documents a way to clear remembered scroll positions.
- **Debugging.** `markers` shows each trigger's start and end. GSDevTools does not work with scroll-driven animations, so get each timeline working on a clock first.

### Pitfalls stated in the GSAP docs

- Do not animate the pinned element itself. Pin a plain wrapper and move something inside it.
- Nested pinning is not supported.
- Create triggers in page order.
- An ancestor with a transform breaks pinning.
- Positions are measured at creation and on refresh, so refresh after late content loads. The SplitText page says fonts loading late shift layout.
- Native smooth scrolling should be off wherever GSAP controls scrolling, and CSS transitions should not sit on properties GSAP animates.
- ScrollTrigger has a setting, `ignoreMobileResize`, for the phone address bar. `ScrollTrigger.normalizeScroll()` is documented as experimental.
- The `once` option removes a trigger after it fires, which also unpins it, so it does not suit a pinned section.

This plan's own advice, not GSAP's: give every image its dimensions so nothing shifts after measuring, and if you size full-height scenes with small-viewport units, check on a phone what shows when the address bar retracts.

### Pieces to use

| When | Pieces | Note |
|---|---|---|
| Start with | ScrollTrigger, CustomEase, gsap.matchMedia (core), the useGSAP hook (separate package) | Covers the default design |
| First extra | SplitText | Title and chapter-card reveals |
| Other extras | Flip, DrawSVGPlugin, ScrollToPlugin, one Draggable, snap | A travelling close view, a drawn line, animated jumps, a hand-driven change of date |
| Not needed | ScrollSmoother, MorphSVGPlugin, MotionPathPlugin, InertiaPlugin, ScrambleTextPlugin, TextPlugin, Observer | ScrollSmoother applies no smoothing on touch by default, wants all page content inside one content element with fixed interface outside it, and allows one instance. MotionPath's alignment is calculated once and not re-applied on resize. ScrambleText and TextPlugin give no screen-reader guidance. None has a job here. |

## 3. Interactive environments

### What exploring means here

The photograph is for looking. The surface is for inspecting. One primary action, inspecting an item, works the same way everywhere. Secondary actions are few: open provenance, open a citation, switch era.

### Items

| Item | What the visitor can do | Design note |
|---|---|---|
| A sourced document or photograph | Open a close view with [your transcription] beside it and numbered buttons for [your annotations] | A modal dialog. The native dialog element, opened modally, makes the rest of the page inert and closes on Escape (per MDN). You still supply a visible title that names it, a visible close control, and where focus lands. The large image is also reachable as a plain link. |
| A sensitive item | Shown closed with [your content note]. The visitor chooses whether to open it. | The browser's built-in disclosure element works without scripts. |
| Provenance and citations | Open [creator, title, holding institution, reference number, rights statement, any alteration you made] | The same built-in disclosure element, in the same corner of every item |
| The person card | A highlight shows [which facts your sources show were used here, if any] | Static |
| A sheet you made | Shows your reconstruction or your reasoned outcome | In your own voice, on visibly different paper, with [your status label for a reconstruction]. It must not pass for a record in a screenshot. |
| An empty mount | [Your note on the gap] | Do not fill gaps with stand-ins |

Three statuses need distinct, always-visible labels: material from a source, material you reconstructed, and what is fictional. The label wording is yours.

Two decisions for every sourced item, in all four places: [whether to show or redact any real person it names, and why], and [whether people pictured may appear near classification content]. Consider sourcing blank instruments that carry no individual's entry.

On phones the items appear one after another in the column, and the transcription is the main reading surface with the scan beside it.

### The prediction (undecided, and not in the default build)

You asked for predictions, and both integrity reviews raised the same concern: choosing a category on a reconstructed instrument is close to doing the classifying, and guess-then-reveal has the shape of a game. Treat this as a question for your instructor. If you keep it:

- For each place and date, establish from your sources who determines what is recorded. Then decide whether a prediction is coherent there.
- The basis is shown before the prompt. The prompt wording is [yours] and concerns the system's output.
- The visitor can always pass, there is no score, and nothing is counted.
- The question and the answer are never visible together, including in the still version and on phones.
- Buttons on phones are at least 44 CSS pixels.
- Its states and what, if anything, is stored are yours to design.
- Consider using it once on the whole site.

### Showing everything

- Every item is listed as a labelled button in story order. Finding things in a picture is never required.
- Small ticks show the beats in this chapter, taken from the chapter's own list. Previous and next controls move to the start of a beat.
- A grader with ten minutes can reach every piece of evidence and analysis without hunting.
- Hotspots placed on an image are an extra, and need an always-visible indicator.

### Reading aids for any chapter, as your sources require

- A large or dense sheet: numbered buttons that move a highlight from line to line.
- A source of several sheets: previous and next controls.
- A source not in English, or in more than one language: [your exact transcription] and [your translation] as separate labelled text.

### The Tobique chapter

This chapter names one living community. In this chapter there is no prediction, no recorded outcome for a person and no reserved-colour mark, whatever else is decided.

- **A gate, not a default.** The form of this chapter depends on [your instructor's ruling on whether a fictional person is placed in relation to the community at all] and on [any response from the community, if you ask]. Name a date by which you need both. If either is missing by then, the fallback is a chapter that presents only [what your sources show about the system], with no person placed in the community, or an empty mount with your note.
- Permission applies to material the community publishes and to material about the community held by outside archives.
- Naming: several forms of the community's name appear on its own website (tobiquefirstnation.ca, read 2026-11-23 and 25). Find the community's own stated preference and record [the name, the order, and your source].
- Keep [any label or notice attached to an item] visible beside it.
- In your method note: [protocols you read and what you did as a result]. Do not claim to have followed or complied with them.
- Invent no interiors, motifs or personal details.

### Ideas set aside

Hidden-object hunts with counters, dragging category words onto a record, laying classifications over a figure on demand, role-playing an applicant or an official, rooms that must be panned to find things, and regrouping the records as an activity.

## 4. Visual design

### Light and atmospheric backgrounds

| Layer | Contribution | Options |
|---|---|---|
| Surround | The dark that everything sits in | A warm near-black, flat, or with a very soft vignette baked into one image |
| Surface | Material and weight | Your own photograph of a plain surface, or a plain dark field if you want less staging |
| Light | Focus | One soft pool in the backdrop, or none, letting paper against dark do the work |

- The light is part of the backdrop and never sits over an item or over text. The person card sits outside the pool at full contrast.
- The present day is not brighter, cleaner or lighter in mood by default. What changed between the two dates, if anything, is your analysis, and the visual treatment must not answer it for you.
- Grain, tone and any blur are baked into exported images. Nothing loops.

### Palette as roles

Sample the actual values from your own scans and photographs.

| Role | Used for | Rule |
|---|---|---|
| Surround dark | Everything outside the light | Not pure black, so edges stay distinct |
| Paper | Sourced items and your own sheets | The real tone of each sourced item. No artificial ageing. Your sheets use a visibly different stock. |
| Ink | Text inside a document view | One colour |
| Reserved colour | Only where the site shows a system recording something | Nowhere else. Pair it with a simple drawn shape, and do not imitate a stamp. |
| Interface neutral | Navigation, ticks, focus ring | Never the reserved colour |
| Place tint (optional) | One quiet tint per chapter's menu entry | No flag colours, no skin-tone scale or gradient |

### Typography as voices

| Voice | Carries | Kind of typeface |
|---|---|---|
| Source | Words quoted from a source, and exact transcriptions, always with citation | Visibly distinct from yours. Choose it after seeing your actual sources, and enter it in the visual-choice table. |
| Yours | Analysis, context, reconstructions, the reasoned outcome | A calm text face. Open-licence families to audition: Source Serif 4, Newsreader, Inter. |
| Title | The site title, and place and date on chapter cards | The only large type. To audition: Fraunces, Cormorant, Playfair Display, Archivo Narrow. |
| Interface | Controls, the place-and-date tag, status labels, provenance fields, the person card's facts | Can reuse the family of your own voice at a smaller size |

- The source voice never carries your words.
- Choose and load typefaces in the first week, through the framework's font handling, so measurements are made in the final typeface.

### Historical imagery

- Show sourced items whole and at rest by default. Movement and atmosphere go on material you made.
- No colourising, no artificial ageing, no cutting people out for depth layers, no interactive points on people.
- If any text is visible inside a photograph, treat it under the same content-note choice as documents.
- Keep [why this image is appropriate, who is pictured, and on what terms] for each one.

### Materials you make

Scanned or photographed straight down: a surface, card stock for the person card, a distinct stock for your own sheets, a simple shape in the reserved colour, and two or three foreground shapes.

### Consistency

One viewport composition. One navigation menu, plus a small set of controls (previous and next beat, era switch, motion switch, restart). One place-and-date tag. One reserved colour. Four type voices. One chapter skeleton that bends.

### A source for every visual choice

Before animating, make a three-column table: the visual choice (a motion, a light change, a framing, a typeface), where it is used, and the source that justifies it. If the third column is empty, use the plain default.

### Where to look, and how to credit

Rights are set per item and nothing here is cleared. Open these in a normal browser.

| Place | Collections to search |
|---|---|
| Louisiana | Library of Congress Prints and Photographs. Louisiana Digital Library. The Historic New Orleans Collection. |
| São Paulo | Arquivo Público do Estado de São Paulo. Arquivo Nacional. Brasiliana Fotográfica (its own site was not opened). |
| Johannesburg | Wits Historical Papers Research Archive. National Archives and Records Service of South Africa (its own site was not opened). |
| Tobique and New Brunswick | Provincial Archives of New Brunswick. UNB Archives and Special Collections. Library and Archives Canada. |
| Present-day material | Whatever body and instrument your research identifies for each place. They may differ in kind from place to place. |

- Keep a ledger row per item from day one: creator, title, holder, reference number, rights statement or licence, where used, alterations permitted, alterations made.
- Creative Commons' attribution guidance recommends title if supplied, creator, source and licence, with any change noted. Library and Archives Canada's crediting page asks for its own format, and other archives have theirs.
- A no-derivatives licence may rule out cropping, grading or compositing. Ask your library's copyright office when unsure.
- Every document image needs [exact transcription], [short alternative text] and [longer description].
- No sound by default. If you add any, use your own recordings or licensed human-made audio, started from a visible control.

## 5. User experience and navigation

### Structure

Six routes under one shared layout: opening, four chapters, ending. The navigation menu lists all six, with each chapter named by place and both dates.

### Getting around

- Linear by default, with the menu always reachable from one button.
- The place-and-date tag changes only at beat boundaries.
- Leave arrow, space and page keys doing what the browser does.
- After a chapter change, move keyboard focus to the new chapter's heading.

### Desktop and mobile

Use one agreed width as the breakpoint for both layout (Tailwind) and animation (the matchMedia condition).

| | Desktop | Phone |
|---|---|---|
| Layout | The three-area composition over the backdrop | One column, no backdrop |
| Pinning | Beats 2 and 6, about one screen each | None |
| Change of date | Scrubbed cross-fade, plus the era switch | Timed cross-fade from the era switch, both states also readable in sequence |
| Documents | Close view beside the transcription | Full-screen sheet, transcription first, native pinch-zoom on the scan |
| Person card | In its reserved column | A fixed button that opens it |
| Pointer effects | Extras only | None |

Tailwind notes: define the palette roles as named theme colours. Tailwind has variants for the reduced-motion preference and utilities for small-viewport heights. Do not put its transition utilities on anything GSAP animates. Each document has a small image for the page and a large one that loads only when the close view opens.

### Reduced motion and the still version

Build the still version first, with every slot present. It is the reduced-motion version and a plain reading route. Honour the system preference and offer a visible motion switch. Test: anything learnable in the animated version is learnable in the still version, in the same order.

Without scripts, the text, images, disclosures and links still work, and the dialog, era switch and motion switch do not. Make sure both eras and every item are readable in sequence in that case.

Content is visible by default and hidden states are applied by the animation set-up. For anything at the top of a page, the default here is to leave it un-animated. GSAP's page on flashes of unstyled content describes the alternative.

### Accessibility checklist

- Targets at least 24 by 24 CSS pixels (WCAG 2.5.8, level AA). This plan adopts 44 by 44 on touch, the figure from 2.5.5 (level AAA).
- Anything draggable also works without dragging (WCAG 2.5.7).
- Text contrast of 4.5 to 1, or 3 to 1 for large text (WCAG 1.4.3), measured at the least favourable spot the text can sit on: the lightest for light text, the darkest for dark text (W3C failure technique F83).
- A visible focus indicator (2.4.7) that is never entirely hidden behind a fixed or pinned layer (2.4.11), with 3 to 1 contrast on it and on meaningful indicators (1.4.11).
- No loss of content and no sideways scrolling at 320 CSS pixels wide (1.4.10). Document scans are the exception, which is another reason for transcriptions.
- Motion that starts by itself, lasts more than five seconds and runs beside other content needs a way to pause, stop or hide it (2.2.2).
- Outcomes are ordinary text under a heading in reading order. Decorative layers are hidden from assistive technology.

### Performance checklist

- Animate transforms and opacity only.
- The first image on each page is a real image, loaded eagerly, visible without script. The setting's name depends on your Next.js version.
- Give every image its dimensions and a sizes hint.
- Write per-frame values straight to the element, not through React state, which would re-render the component on every frame.

## 6. Build order

One review estimated the build work in the previous draft at 70 to 80 hours, against the 48 to 60 that six weeks at eight to ten hours provides. That is an estimate, not a measurement. The default below has already been cut in response: no prediction, no pinned outcome, still opening and ending. Research, sourcing, asset making and writing are on top of the build hours, so give them their own weekly time.

**First days, before any build**

- Send your instructor: this plan, the Tobique questions, any accessibility expectation, whether listed techniques must be demonstrated, and what form the submission takes.
- Ask the library's copyright office whether a public course site is covered by an educational exception.
- Send archive permission requests. They have the longest lead time.
- Answer the two questions under the directions. Decide the chapter order and where the site is hosted.

**Research and sourcing track, every week, with its own hours**

- By the end of week 1: notes on how classification operated in all four places at both dates, and the departures each chapter needs from the skeleton.
- By the end of week 2: the Tobique gate date.
- Throughout: the ledger, and a transcription and two descriptions for each item as it clears. The visual-choice table before animating.

**Build track**

| Week | Goal |
|---|---|
| 1 | Project set-up and first publish, so a phone can reach it. Typefaces loaded. One chapter as a still page in grey boxes with every slot, controls as inert placeholders, on desktop and phone. Learn tweens and timelines. |
| 2 | Walk all four chapters through the content file on paper, then fix its shape. Beat 2 pinned and scrubbed with debug markers. Beat 6 with the era switch, on desktop and phone. |
| 3 | The other three chapters as content, with each real asset brought in as it clears. The close-view dialog. Provenance and citation disclosures. Menu, ticks, previous and next. |
| 4 | Opening and ending as still pages. Route changes, restart, focus after a chapter change, the Back and reload decision, the motion switch, reading aids your sources need. |
| 5 | Remaining assets, contrast, a keyboard and screen-reader pass, performance on a phone, a second browser. |
| 6 | A reader test, the grader's ten-minute path, fixes, method note, bibliography, credits, submission. |

**Assets for a complete build, about 20:** 12 to 16 sourced (per place a photograph, one or two historical items, a present-day item) and about six you make (surface, person card, your sheet stock, reserved-colour shape, two or three foreground shapes).

**If you have four weeks:** one historical item per place, no annotations, no foreground shapes, and beat 6 as the only animated beat in all four chapters. Weeks 1 and 2 merge, and weeks 5 and 6 merge.

## 7. Cut list

Extras were never scheduled, so skipping them costs nothing: split-text reveals, snap, pointer drift, an animated opening, an outline of the earlier mount, a hand-driven change of date, a travelling close view, a drawn line, hotspots on images, a cover between routes, the prediction.

Real cuts, in order:

1. Foreground shapes in beat 2. It becomes an ordinary section, and the site no longer has parallax.
2. Annotations on items. Keep transcription and provenance.
3. The scrubbed change of date. Use the timed cross-fade from the era switch everywhere.
4. The close-view dialog. Link to the large image and keep the transcription on the page.
5. The motion switch. Rely on the system preference.

Never cut: provenance, the three status labels, transcriptions, content notes, the still version, keyboard access, credits and disclosure.

## 8. Decisions that are yours

1. **Whether this plan is within what your course allows,** and what disclosure is required.
2. **Which direction.** The surface, another of the four, or your own.
3. **The two questions under the directions.**
4. **How alike the four chapters look.** Uniform or differentiated.
5. **The constant.** A person card, or a figure you draw. A figure, however neutral, carries cues of body, hair and dress.
6. **The prediction.** Keep it, limit it to one, or leave it out.
7. **Whether any outcome is emphasised,** and why.
8. **A view that changes shape between dates.** A narrow view for the past that opens wide for the present suggests something has lifted. The default here is one view for both.
9. **The Tobique chapter.** See section 3.
10. **Practical questions.** Chapter order, hosting, submission format, any accessibility expectation, whether listed techniques must be demonstrated, and the copyright position of a public site.

## 9. Sources and limits

GSAP: gsap.com/docs/v3/Plugins/ScrollTrigger, gsap.com/resources/st-mistakes, gsap.com/resources/mistakes, gsap.com/resources/fouc, gsap.com/docs/v3/Plugins/SplitText, gsap.com/docs/v3/Plugins/Flip, gsap.com/docs/v3/Plugins/ScrollSmoother, gsap.com/resources/React, gsap.com/resources/a11y, gsap.com/standard-license.

Next.js, React and MDN: nextjs.org/docs/app/guides/view-transitions, nextjs.org/docs/app/api-reference/components/link, nextjs.org/docs/app/api-reference/components/image, react.dev/reference/react/StrictMode, developer.mozilla.org (the dialog and details elements).

Experience and accessibility: nngroup.com/articles/scrolljacking-101, pudding.cool/process/responsive-scrollytelling, web.dev/articles/animations-guide, web.dev/blog/viewport-units, w3.org/WAI/WCAG22/Understanding, w3.org/WAI/WCAG22/Techniques/failures/F83, w3.org/WAI/ARIA/apg/patterns/dialog-modal, w3.org/WAI/tutorials/images/textual.

Representation and rights: fnigc.ca/ocap-training, localcontexts.org, tobiquefirstnation.ca, rightsstatements.org, creativecommons.org/share-your-work/cclicenses, wiki.creativecommons.org (recommended practices for attribution), canada.ca/en/library-archives/services/public/using-material/crediting-citing.html.

Precedents to study for structure only, listed at docubase.mit.edu (some older pieces may no longer run): Snow Fall (chaptered long scroll), Firestorm (one continuous scroll carrying several media), Bear 71 (map hub held together by narration), Highrise: Out My Window (hub and rooms with hotspots), Welcome to Pine Point (scrapbook pages and object handling).

Limits:

- Corrections from two rounds of review of earlier drafts are applied here, and this final text has not been reviewed again.
- Guidance on route transitions in Next.js changes between versions. Check it against what you install.
- Nothing was measured on a device, and the hours figures are estimates.
- Nothing here clears any image for use, and none of it is legal advice.
- Two archive sites could not be opened and are marked in the table.

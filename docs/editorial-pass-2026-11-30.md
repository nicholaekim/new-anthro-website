# Language edit of 30 November 2026: record

This file records a second sentence-level edit of the site's written text, made on 30 November 2026, and the rewritten Tobique paragraph of the method note. It shows the earlier and the new wording of every passage that changed and lists the points left for the author. The earlier record is `docs/editorial-pass-2026-11-29.md`.

## What the edit was and was not

The edit split long sentences, made references clearer and replaced a few loose phrases. Quotations, transcriptions, translations, citations, numbers, dates and stated uncertainties are unchanged. No argument, interpretation or fact was added. Proposed changes that would have altered meaning, actor, scope or a hedge were not made (see "Not made" below).

The Tobique paragraph of the method note is not a language edit. It replaces four sentences that contradicted each other with an account of what was read on 30 November 2026 and what was not done. Its sources are listed in the bibliography.

## Every edited passage

### Ending: comparison of the four places

`ending.comparability` (`site/src/content/pages.ts`)

**Before**

> In 2020 all three instruments record, in the first instance, what the person declares, or in Louisiana and São Paulo what another informant declares for them, against a fixed list of categories, none of them “mixed”.

**After**

> In 2020 all three instruments record, in the first instance, a declaration made against a fixed list of categories, none of them “mixed”. The declaration is the person’s own or, in Louisiana and São Paulo, another informant’s made for them.

### Ending: reflection

`ending.reflection` (`site/src/content/pages.ts`)

**Before**

> The visitor is asked to accept an unfinished answer.
>
> Two limits were set on it.

**After**

> In those cases the visitor is asked to accept an unfinished answer.
>
> Two limits were set on that exercise.

### Ending: method note

`ending.methodNote` (`site/src/content/pages.ts`)

**Before**

> One statute, the Group Areas Further Amendment Act, No. 68 of 1955, was first read on 29 November 2026, and the Group Areas Amendment Acts, No. 65 of 1952 and No. 6 of 1955, on 30 November 2026. The sources added after that carry their own access dates in the bibliography.
>
> … did not amend it, and each of the three Acts was read in its gazette text.
>
> No instructions for telephone interviews were found, and which edition governed interviews in 2020 was not confirmed, although …

**After**

> The Group Areas Further Amendment Act, No. 68 of 1955, was first read on 29 November 2026, and the Group Areas Amendment Acts, No. 65 of 1952 and No. 6 of 1955, on 30 November 2026. Sources added later carry their own access dates in the bibliography.
>
> … did not amend it. Each of the three Acts was read in its gazette text.
>
> No instructions for telephone interviews were found. Which edition governed interviews in 2020 was not confirmed, although …

### Ending: method note, Tobique paragraph

`ending.methodNote` (`site/src/content/pages.ts`), the sentences after “… and no fictional person is placed there.”

**Before**

> This draft was written without reading the protocols that guide work with First Nations information, such as the First Nations principles of OCAP®. That reading is still to be done. OCAP® is a registered trademark of the First Nations Information Governance Centre (FNIGC), https://fnigc.ca/ocap-training/. That page was read on 30 November 2026 in the Internet Archive copy of 24 November 2026.

**After**

> The chapter was drafted before any guidance on First Nations information was read. On 30 November 2026 two guides were read as background. One was the First Nations Information Governance Centre’s page “The First Nations Principles of OCAP®”, in the Internet Archive copy of 24 November 2026. The other was chapter 9 of the Tri-Council Policy Statement (TCPS 2, 2022), with Article 2.2 of chapter 2. FNIGC’s course, The Fundamentals of OCAP®, was not taken. FNIGC says that each First Nations community or region may interpret the principles in its own way. No research or information protocol of Tobique First Nation (Neqotkuk) was found on its website. TCPS 2 says that research relying only on publicly available information does not require community engagement. Its guidance on that rule adds that researchers should seek culturally informed advice before using such information. No such advice has been sought. The chapter does not claim to meet the OCAP® principles or to have anyone’s approval. OCAP® is a registered trademark of the First Nations Information Governance Centre (FNIGC), https://fnigc.ca/ocap-training/.

### Louisiana: historical document 2, note 2

`items[1].annotations[1]` (`site/src/content/chapters/louisiana.ts`)

**Before**

> … “negro or black race”; the court affirmed an acquittal, …

**After**

> … “negro or black race”. The court affirmed an acquittal, …

### Louisiana: explanation of the historical rule

`basis.explanation` (`site/src/content/chapters/louisiana.ts`)

**Before**

> Louisiana’s Supreme Court read the state’s word “colored” the same way, as covering anyone whose African ancestry was “traceable.”

**After**

> Louisiana’s Supreme Court read the state’s word “colored” in the same way as paragraph 151, as covering anyone whose African ancestry was “traceable.”

### Louisiana: reflection

`present.reflection` (`site/src/content/chapters/louisiana.ts`)

**Before**

> The form allows more than one box and has write-in lines, so the respondent, who may be the person or another household member, can write in the word “mixed,” though the Bureau then classifies what is written.

**After**

> The form allows more than one box and has write-in lines. The respondent, who may be the person or another household member, can therefore write in the word “mixed,” though the Bureau then classifies what is written.

### São Paulo: historical outcome

`outcome.text` (`site/src/content/chapters/sao-paulo.ts`)

**Before**

> The code numbers 'Parda — Mulata' as 4 and 'Mestiço' as 7, so the result depends on the Portuguese word used.

**After**

> In the code, 'Parda — Mulata' is number 4 and 'Mestiço' number 7, so the result depends on the Portuguese word used.

### São Paulo: reflection

`present.reflection` (`site/src/content/chapters/sao-paulo.ts`)

**Before**

> In 1950 a coder matched the written word, which could be one such as 'Mestiço', against a numbered list after the interview.

**After**

> In 1950 a coder matched the written word (for instance 'Mestiço') against a numbered list after the interview.

### Johannesburg: historical document 1, notes 1 and 3

`items[0].annotations[0]` and `items[0].annotations[2]` (`site/src/content/chapters/johannesburg.ts`)

The sentence “The numeral printed after each definition, such as "(iv)", is kept as it appears in the source.” was moved, unchanged, from the end of note 3 (on section 11) to the end of note 1 (on the wording as enacted in 1950), which is the note attached to the highlighted definitions.

### Johannesburg: historical document 2, note 2

`items[1].annotations[1]` (`site/src/content/chapters/johannesburg.ts`)

**Before**

> Section 2 of the Group Areas Amendment Act, No. 65 of 1952, amended it before 1955.

**After**

> Section 2 of the Group Areas Amendment Act, No. 65 of 1952, amended this section before 1955.

### Johannesburg: 2020 outcome, confidence

`present.outcome.confidence` (`site/src/content/chapters/johannesburg.ts`)

**Before**

> Low. The form records what the person declares, and the card says only that they describe themself as "mixed", a term the form does not offer, so which box or boxes they would mark cannot be known from the card.

**After**

> Low. The form records what the person declares. The card says only that they describe themself as "mixed", a term the form does not offer, so the card cannot show which box or boxes they would mark.

### Johannesburg: reflection

`present.reflection` (`site/src/content/chapters/johannesburg.ts`)

**Before**

> … and the Supreme Court heard appeals against one's own classification.

**After**

> … and the Supreme Court heard a person's appeal against their own classification.

### Tobique: reflection

`present.reflection` (`site/src/content/chapters/tobique.ts`)

**Before**

> The 1950s provisions traced entitlement largely through men and made a woman who married a man outside the Act's definition not entitled to be registered.

**After**

> The 1950s provisions traced entitlement largely through men, and under them a woman who married a man outside the Act's definition was not entitled to be registered.

## Corrections from sources, São Paulo 2020 (not language edits)

These passages were changed on 30 November 2026 because sources read that day showed a sentence to be weaker than it looked, or added a fact. Which edition of the manual interviewers used in 2020 is still not established.

### São Paulo: 2020 document, note 1

`present.instrument.annotations[0]` (`site/src/content/chapters/sao-paulo.ts`)

**Before**

> IBGE's core questionnaire headed '2018 (1 Trimestre) – ATUAL' ('2018 (first quarter) – current') asks 'Cor ou raça' with these five options at every interview.

**After**

> IBGE's survey pages as archived in 2020 linked a complete questionnaire headed 'Questionário Completo 13/02/2017' ('Complete questionnaire 13/02/2017') and a basic questionnaire headed 'Questionário Básico para à Internet - 21 03 2018' ('Basic questionnaire for the internet - 21 03 2018'). Both ask 'Cor ou raça' with these five options at each of the five interviews, and the first also records who gave the information. A later IBGE file headed '2018 (1 Trimestre) – ATUAL' ('2018 (first quarter) – current'), first archived in July 2023, shows the same question. IBGE's dictionary of the 2020 fifth-visit microdata lists a sixth value for this question, 'Ignorado' ('unknown'). No document found says how an answer comes to be recorded so.

Sources: doc5360, Internet Archive capture of 17 July 2020 (question 10, "(SE 1 ≤ ENTREVISTA ≤ 5) Cor ou raça", and question 11, "Quem foi o informante da parte 2?"), linked as "Questionário completo" on survey page 17270 (capture of 10 November 2020) and on page 9171 (capture of 29 March 2020); doc5527, capture of 17 July 2020, linked on page 9171 (capture of 5 June 2020); doc5676, whose first Internet Archive capture is of 31 July 2023; the 2020 fifth-visit microdata dictionary, variable V2010, values 1 to 5 and 9, "Ignorado".

**Before**

> IBGE's note on the April 2020 collection adds that there was no time to adjust the questionnaire when collection moved to telephone in March 2020.

**After**

> IBGE's note on the April 2020 collection adds that there was no time to adjust the questionnaire when collection moved to telephone in March 2020. The same note says the survey was designed to be collected face to face, and that there was even a guideline that it not be done by telephone. IBGE's technical notes on the survey of 28 May, 6 August and 31 August 2020, and its note announcing figures on the work of children and adolescents, do not mention the colour or race question.

Sources: the note of 28 May 2020 ("a PNAD Contínua foi desenhada para ser coletada de forma presencial, existindo, inclusive, uma orientação para que a pesquisa não fosse feita por telefone"); the four notes in IBGE's Nota_Tecnica directory dated in 2020.

### São Paulo: 2020 document, note 2

`present.instrument.annotations[1]` (`site/src/content/chapters/sao-paulo.ts`)

**Before**

> … and it linked this August 2018 edition by May 2021.

**After**

> … and it linked this August 2018 edition by May 2021. The earliest archived copy of the 2018 edition found is from 10 July 2021.

Source: the Internet Archive's capture list for doc5609.pdf, whose first capture is 20210710072534.

### São Paulo: 2020 outcome

`present.outcome.text` (`site/src/content/chapters/sao-paulo.ts`)

**Before**

> To be recorded, the respondent must choose 'Branca', 'Preta', 'Amarela', 'Parda' or 'Indígena'.

**After**

> Under those instructions, to be recorded, the respondent must choose 'Branca', 'Preta', 'Amarela', 'Parda' or 'Indígena'.

Source: the outcome's own scope, "Under IBGE's 2016 and 2018 manuals".

### São Paulo: reflection

`present.reflection` (`site/src/content/chapters/sao-paulo.ts`)

**Before**

> In 2020 the sorting happens during the interview itself, because whoever answers must fit 'mixed' into one of the five listed categories.

**After**

> As the manuals describe it, in 2020 the sorting happens during the interview itself, because whoever answers is to fit 'mixed' into one of the five listed categories.

### Ending: method note, Brazil sentences

`ending.methodNote` (`site/src/content/pages.ts`)

**Before**

> For Brazil in 2020 the instrument is the August 2018 edition of IBGE’s interview manual, … although IBGE’s core questionnaire headed “2018 (1 Trimestre) – ATUAL” asks the same colour or race question.

**After**

> For Brazil in 2020 the page shown is from the August 2018 edition of IBGE’s interview manual, … although the questionnaires IBGE linked from its survey pages in 2020 ask the same colour or race question.

The bibliography gained entries for the two questionnaires, the quarterly survey page, the microdata dictionary and the notes of 31 August 2020 and on the work of children and adolescents. The entry for doc5676 now gives its first archive date.

## Not made

- **Tobique, explanation of the 1960 rule.** “A person was one in law if registered or entitled to be registered.” was to become “A person had that status in law …”. The sentence before speaks of how the Act defined an "Indian", not of a status, so “that status” would have no clear referent. The sentence is unchanged.

## Left for the author

1. Ending reflection: its first paragraph describes how the site works. What should a visitor make of the unfinished answers: where do the outcomes stop, and what does that show? Its second paragraph names two limits. Do they answer the difficulty of classifying an invented person, or only reduce it?
2. Ending comparison, first paragraph: "The four cases" is followed by five kinds of instrument. Say how the five relate to the four places.
3. Ending comparison, 2020 sentence: "in the first instance" signals a fallback the paragraph never names (the Census Bureau's coding; the employer's "reliable historical and existing data"; none is named for São Paulo). Name it for each place or drop the phrase.
4. Johannesburg reflection, first sentence: "the first step" is not explained until near the end. Decide where to explain it.
5. Tobique: the 1960 explanation and the summary label say entitlement ran "through men"; a note and the reflection say "largely through men". Check against section 11 (paragraph (f) covers wives) and decide which the site says.
6. Tobique reflection: it quotes "order of enfranchisement", a phrase not in any passage transcribed on the page (section 108(2) as transcribed says "may by order declare"), and says "a person's status" where the note on section 108(2) speaks of a woman and her children. Decide whether to change either.
7. Tobique, note on section 108(2): "end such a woman's legal status by order" relies on the note before it for who "such a woman" is. Make the note stand on its own.
8. São Paulo 2020: two different things are both called a "note" on 'Amarela' (the definition in the table, in both editions; the boxed warning, in the 2018 edition only). Decide how to tell them apart.
9. Louisiana 2020 outcome: its first and last sentences state the same conclusion. Decide whether the last adds anything.
10. São Paulo 1950: the coding document is called the coders' manual, the manual, the Code and the code. Choose one name.
11. Punctuation at closing quotation marks, and the mix of curly and straight quotation marks across the content files (point 13 of the earlier record). Choose one style.
12. Method of the Tobique chapter: does this coursework count as research under TCPS 2? Are the Indian Act and the Lovelace decision "publicly available information" in its sense? Should culturally informed advice be sought, and from whom (the instructor, the university's Indigenous office)? Does OCAP® reach a reading of published statutes? FNIGC's texts do not address this, and it is for First Nations to interpret.
13. Image rights still unresolved: IBGE's terms of use for its library documents (the page refuses automated fetches; read it in a browser or ask IBGE's library); whether any copyright subsists in the typeset gazette page from gov.za beyond its stated non-commercial terms; the São Paulo photograph stays out unless the Arquivo Nacional gives permission.
14. São Paulo 2020: what does the "Ignorado" value in the 2020 microdata mean for the outcome's statement that the answer is one of five options?
15. São Paulo 2020: should the chapter say that the published 2020 figures come from fifth visits, most by telephone?
16. São Paulo 2020: the outcome and its confidence line still speak of "the person" choosing, although another informant may answer (point 5 of the earlier record). Decide how to word them.

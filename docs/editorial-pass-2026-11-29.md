# Language edit of 29 November 2026: record

This file records a sentence-level edit of the site's written text, made with AI (Claude, made by Anthropic) on 29 November 2026 at the author's request. It shows the earlier and the edited wording of every passage that changed, explains the changes that could bear on historical meaning, and lists the passages that were left for the author to revise in their own words. The earlier wording is the text at commit `e0806f0`.

## What the edit was and was not

The edit covered grammar, syntax, clarity, flow and tone: long sentences were split, semicolons and colons used to chain clauses were replaced by full stops or ordinary conjunctions, and wording was made plainer. It did not add a fact, an example, an argument, an interpretation or a source, and it did not write a replacement reflection or conclusion.

Not touched at all: every transcription, translation, quotation, citation, provenance entry, image description and short summary label, the bibliography, the person card (`site/src/content/person.ts`), and every unfilled placeholder.

Inside the passages that were edited, every phrase in quotation marks, every number and every web address is the same as before. A script, `.unlazy/prose-guard.mjs`, checks this by loading the content at `e0806f0` and now and comparing them; run `node .unlazy/prose-guard.mjs e0806f0` to repeat the check, and add `--list` to print the comparison this record was built from.

## How it was done and checked

1. Five AI editors worked on one file each (the four chapters, and the opening and ending), under the same written rules.
2. Two independent AI reviewers, which made none of the edits, compared every edited passage with its earlier wording, sentence by sentence, looking for a changed actor, scope, link, hedge or attribution.
3. Wherever a reviewer found that the wording had shifted what a sentence claims, the earlier wording of that clause was put back (see "Put back after review" below).
4. The site's tests (427), lint, type-check and production build were run after the last change.

No person other than the author has read the result. The author is responsible for reading it against the sources.

## Counts

43 passages changed.

| Measure, in the edited passages | Before | After |
| --- | --- | --- |
| Semicolons | 35 | 1 |
| Colons | 31 | 9 |
| Numbered pointers ("Fact 1", "facts 1, 3 and 4") | 19 | 0 |
| Words | 4203 | 3782 |
| Average words per sentence | 21.9 | 16.4 |

The counts leave out the AI-use statement, which only gained two sentences. The frame "What changed is… / What did not change is…" appeared in all four chapters' reflections; it now appears once, in Tobique, where it was restored because its replacement narrowed the claim. The numbered pointers to the person card ("Fact 1", "facts 1, 3 and 4") were replaced by naming the fact, because the card on the page shows labels and not numbers.

## Changes that could bear on historical meaning

Each of these was checked by a reviewer against the quotation or transcription in the same chapter.

- **Pointers to the person card.** "Fact 1" became "the ancestry on paper", "fact 2" "how the person describes themself" or "the person's own description", "fact 3" "standing among neighbours", "fact 4" "the birth certificate". In São Paulo "Facts 1, 3 and 4" became "the other three facts on the card". Which facts each rule turns on is unchanged, and so is the list of facts each section marks as used.
- **Louisiana, reflection.** "What did not change is that the state still asks the question…" became "Yet the state still asks the question…". The two uses of "still" carry the point that this held at both dates.
- **São Paulo, explanation of the 1950 rule.** "The coders' manual then matched the written word…" became "Coders then matched the written word against the numbered list in their manual." The chapter's own note on the manual says coders used it after collection.
- **São Paulo, reflection.** "Between 1950 and 2020 the official question in São Paulo moved from a word supplied by a declarant… to a choice among five read-out options…" became two sentences, "In 1950 the official question in São Paulo was answered with a word supplied by a declarant, often the head of the family. By 2020 the answer was a choice among five read-out options, made by the person or another informant." "What changed is where the sorting happens." became "The two dates differ in where the sorting happens."
- **São Paulo, 2020 outcome.** The bracketed remark on the June 2022 edition of the manual became its own sentence after the sentence on the August 2018 edition. Both editions are still named with what each provides.
- **Johannesburg, reflection.** The first sentence became "In Johannesburg the decision moved from an official to the person between 1955 and 2020." "What did not change is the set of named categories:" became "The set of named categories did not change." The last sentence, which ended "the employer's “reliable historical and existing data” now, if the employee refuses or gives inaccurate information", became "In 2020 it is the employer, using “reliable historical and existing data”, if the employee refuses or gives inaccurate information." The regulation quoted in the chapter says the employer may establish the designation by using such data, and the chapter's summary already names the employer.
- **Johannesburg, note on the 2020 form.** "…and left this one as enacted" became "…and left the definition of “black people” as enacted", so that it is clear which definition is meant.
- **Johannesburg, note on the Group Areas Act.** The statement about section 2 is now one sentence per Act. All four points are kept at the same strength: whether section 2 changed before the end of 1955 is not established; Act No. 68 of 1955, read in its gazette text, does not amend it; Act No. 6 of 1955 was read only in a United Nations description; no text of Act No. 65 of 1952 was found. In the method note the same statement was restored word for word.
- **Tobique.** The content note keeps every commitment word for word; only its semicolons and colon became full stops. In the notes on the statute, "so section 26 let…" became "Section 26 therefore let…", and "considered Sandra Lovelace" became "considered the case of Sandra Lovelace". Nothing was added about her, the community or the present day.
- **Ending, AI-use statement.** Two sentences were added and nothing was removed: "On 29 November 2026 the wording of the site's text was also edited with AI for grammar, clarity and tone, at the level of the sentence. Quotations, transcriptions, translations, citations and the bibliography were not changed, and no fact, source or argument was added."

## Put back after review

The first pass went too far in these places, and the earlier wording was restored:

- **Opening, introduction.** The first pass added a sentence stating the site's purpose ("It asks who decides which box a person is put in, and on what evidence."). The author did not write it and it does not fit the Tobique chapter, so it was removed, and the first two sentences are as they were.
- **Ending, method note.** The first pass put the limitations in chapter order. That changes structure, not sentences, so the original order is back, and only sentence splits remain.
- **Louisiana.** "Between 1930 and 2020 the decision moved from the census taker to the respondent." (the first pass had "the census taker wrote the race entry", which turns who decides into who records); the colon in "fixed the answer in advance: any share at all led to…"; two sentences where punctuation had been left outside a closing quotation mark.
- **São Paulo.** "The card does not say which." as its own sentence; "play no part" (the first pass had narrowed it to the code); "placed responsibility for every answer on a declarant" (the first pass had described what people did, where the instruction says where responsibility lies); "limits only on…" (the first pass had counted "two limits"); "The person's own description is only the starting point." in its earlier place.
- **Johannesburg.** The sentence on the decision moving from an official to the person is first in the reflection again, so it cannot be read as following from the 1991 repeal.
- **Tobique.** "Between 1960 and 2020 the decision stayed in the same place: a federal Registrar…"; "What did not change is that the Act, rather than the community, defines…"; "The criteria themselves were set by Parliament."; and the sentence on the 1950s provisions, rejoined.

## Left for the author to revise

These need more than a language edit. They concern what the text argues or what evidence a reader can see, so they were not rewritten. The descriptions say what the problem is; the revision is the author's.

1. **Opening, introduction.** If the purpose of the project should be stated in the first lines, as a question or an aim, that sentence has to be the author's own. The introduction now says what the site does, as before.
2. **Ending, reflection.** Most of it describes how the site works (the rule comes before the outcome; an outcome stops where the card is silent). It says little about what the comparison showed or what building it taught. Its second paragraph names a real difficulty, that classifying an invented person is still classifying, and then lists two limits without weighing whether they answer it.
3. **Ending, comparison.** "The three chapters with outcomes run the same way" and "Tobique is not a fourth instance of that pattern" refer to a pattern the paragraph never states. The three historical cases it then lists differ from one another; only the 2020 sentence states something common to all three. The pattern needs a sentence of the author's own.
4. **Louisiana, explanation of the 1930 rule and note 2 on the instructions.** Both rest on paragraph 152 of the 1930 instructions, but the transcription shown gives only paragraphs 150, 151 and 155, so a reader cannot see the wording the note quotes.
5. **São Paulo, 2020 outcome and its confidence line.** They speak of "the person" choosing, although the same outcome says another resident or a non-resident informant may answer.
6. **São Paulo, explanation of the 2020 rule.** It mentions a note on 'Indígena', but the row that carries that note is cut from the transcription shown.
7. **Johannesburg, reflection.** It says a person could appeal against their own classification to the Supreme Court. No section quoted or cited in the chapter is given for this.
8. **Johannesburg, 1955 outcome.** It says the person could object to their own classification under section 11(1), while note 3 on the Act describes section 11 as covering objections to someone else's classification. One of the two needs checking against the Act.
9. **Tobique, reflection.** It says the decision "stayed in the same place: a federal Registrar". The editor noted that the chapter's own notes mention orders under sections 26 and 109 and, for 2020, registration on application under section 5(5), and that the claim may need qualifying. This is a point about the argument.
10. **Tobique, explanation of the 1960 rule.** It refers to section 9 and to the 1956 amendment allowing only one reference to a judge. Neither is in a transcribed passage.
11. **Tobique, explanation of the 2020 rule.** It cites section 6(1)(a.3), which is not transcribed, while the reflection's point about the marriage rule rests on 6(1)(a.1), which the explanation does not mention.
12. **Person card, reason for the first fact.** "The 1930 United States census instructions decided by ancestry": strictly, the enumerator decided and the instructions set the test. Minor.
13. **Punctuation at closing quotation marks.** The text sometimes puts the comma or full stop inside the marks (“colored,”) and sometimes outside. Because a quoted phrase may not gain or lose a character in an edit like this one, the choice of one style for the whole site was left to the author.
14. **Interface wording (not part of the content files, not changed).** The link text "Read the full rule: 04 Basis" reads mechanically, and the heading "Then and now" is used both for section 6 of a chapter and for the ending's table of all four places.

## Every edited passage

The path under each heading is the field's place in `site/src/content/`.

### Opening: introduction

`opening.framing`

**Before**

> This site follows one fictional person through four places. For each place it shows the official documents that sorted people at a date between 1930 and 1960 and again in 2020, quotes the rule they worked from, and reasons from that rule to the four facts on the person’s card. The facts stay the same throughout; the rule, and who applies it, do not. The fourth chapter, on Tobique, New Brunswick, is different: it describes the federal registration system only and places no fictional person in the community.

**After**

> This site follows one fictional person through four places. For each place it shows the official documents that sorted people at a date between 1930 and 1960 and again in 2020, quotes the rule they worked from, and reasons from that rule to the four facts on the person’s card. The facts stay the same throughout, but the rule, and who applies it, do not. The fourth chapter, on Tobique, New Brunswick, is different. It describes the federal registration system only and places no fictional person in the community.

### Opening: note on the site

`opening.siteNote`

**Before**

> The sources quoted on this site use the racial and legal terms of their time and place, and some of those terms are offensive now. They appear only inside quotation marks or in the names of laws and registers (the Indian Act, the Indian Register), as the sources’ own wording, and each chapter opens with its own note. The quoted documents are real and each quotation carries a citation. The person is invented. The images are pages of the quoted documents and credited historical photographs of two of the places; none is generated or retouched, and a frame is left empty, with a note, where no image is shown.

**After**

> The sources quoted on this site use the racial and legal terms of their time and place, and some of those terms are offensive now. They appear only inside quotation marks or in the names of laws and registers (the Indian Act, the Indian Register), as the sources’ own wording. Each chapter opens with its own note. The quoted documents are real and each quotation carries a citation. The person is invented. The images are pages of the quoted documents and credited historical photographs of two of the places. None is generated or retouched. Where no image is shown, a frame is left empty, with a note.

### Louisiana: explanation of the historical rule

`chapters.0.basis.explanation`

**Before**

> The 1930 instructions speak to the enumerator, who wrote the race entry; these paragraphs give the person counted no part in it. Paragraph 151 made ancestry the test for a person “of mixed white and Negro blood” and fixed the answer in advance: any share at all led to “Neg.” Paragraphs 151 and 152 show the instructions could give weight to how a community regarded someone, but only where the category they call “Indian” was involved, never for this mixture. Louisiana’s Supreme Court read the state’s word “colored” the same way, as covering anyone whose African ancestry was “traceable.” The paragraphs do not say how the enumerator was to learn a person’s ancestry.

**After**

> The 1930 instructions speak to the enumerator, who wrote the race entry. These paragraphs give the person being counted no part in it. Paragraph 151 made ancestry the test for a person “of mixed white and Negro blood” and fixed the answer in advance: any share at all led to “Neg.” Paragraphs 151 and 152 show that the instructions could give weight to how a community regarded someone, but only where the category they call “Indian” was involved, and never for this mixture. Louisiana’s Supreme Court read the state’s word “colored” the same way, as covering anyone whose African ancestry was “traceable.” The paragraphs do not say how the enumerator was to learn a person’s ancestry.

### Louisiana: historical document 2, note 1

`chapters.0.items.1.annotations.0.text`

**Before**

> Louisiana’s marriage law used the same word. In this 1910 opinion the court quoted the miscegenation law (Act No. 54 of 1894) as providing that “marriage between white persons and persons of color is prohibited.” Civil Code article 94 still carried that wording after 1930: the Louisiana Supreme Court described it in Sunseri v. Cassagne (1938) as one that “prohibits the marriage of white persons and persons of color,” and the Court of Appeal quoted it in part in Ryan v. Barthelmy (1947).

**After**

> Louisiana’s marriage law used the same word. In this 1910 opinion the court quoted the miscegenation law (Act No. 54 of 1894) as providing that “marriage between white persons and persons of color is prohibited.” Civil Code article 94 still carried that wording after 1930. In Sunseri v. Cassagne (1938) the Louisiana Supreme Court described it as one that “prohibits the marriage of white persons and persons of color,” and in Ryan v. Barthelmy (1947) the Court of Appeal quoted it in part.

### Louisiana: historical outcome, confidence

`chapters.0.outcome.confidence`

**Before**

> High. Paragraph 151 names this mixture in so many words; the only open point is whether the enumerator knew of the grandparent, which the card cannot settle.

**After**

> High. Paragraph 151 names this mixture in so many words. The only open point is whether the enumerator knew of the grandparent, and the card cannot settle that.

### Louisiana: historical outcome

`chapters.0.outcome.text`

**Before**

> Fact 1 decides the case. One of four grandparents was recorded as of African descent, so under paragraph 151 the person is “of mixed white and Negro blood,” and such a person “should be returned as a Negro, no matter how small the percentage of Negro blood.” The enumerator would write “Neg” in column 12. Facts 2 and 3 do not count: the rule has no place for the word “mixed” or for standing among neighbours. Fact 4 offers no race entry to consult. These paragraphs do not say how the enumerator was to learn of the grandparent.

**After**

> The ancestry on paper settles the answer. One of four grandparents was recorded as of African descent, so under paragraph 151 the person is “of mixed white and Negro blood,” and such a person “should be returned as a Negro, no matter how small the percentage of Negro blood.” The enumerator would write “Neg” in column 12. The rule has no place for the word “mixed” or for standing among neighbours, so neither counts. The birth certificate offers no race entry to consult. These paragraphs do not say how the enumerator was to learn of the grandparent.

### Louisiana: context of the place photograph

`chapters.0.photographContext`

**Before**

> An aerial view of Shreveport, Louisiana, looking west across the city from above the river. The National Archives holds the print among the Army Air Forces “Airscapes” of American and Foreign Areas (Record Group 18) under the title “Louisiana - Shreveport.” The catalogue record gives no date for the item; the figures printed on the photograph, “6-1-30,” appear to give 1 June 1930, and a typed note on the mount records that the print was received from Maxwell Field, Alabama, on 11 December 1931. The photographer is not named. The National Archives lists the item’s use as “Unrestricted.”

**After**

> An aerial view of Shreveport, Louisiana, looking west across the city from above the river. The National Archives holds the print among the Army Air Forces “Airscapes” of American and Foreign Areas (Record Group 18) under the title “Louisiana - Shreveport.” The catalogue record gives no date for the item. The figures printed on the photograph, “6-1-30,” appear to give 1 June 1930. A typed note on the mount records that the print was received from Maxwell Field, Alabama, on 11 December 1931. The photographer is not named. The National Archives lists the item’s use as “Unrestricted.”

### Louisiana: explanation of the 2020 rule

`chapters.0.present.basis.explanation`

**Before**

> In 2020 the question is put to the household. The Census Bureau states that the answer rests on self-identification and that it does not direct which boxes to mark; the form asks the respondent to mark “one or more boxes AND print origins.” The Bureau describes its categories as “generally” reflecting “a social definition of race” rather than a biological one, and it classifies written answers under the Office of Management and Budget’s standards. Nothing in the question asks for ancestry records or papers. One limit remains: the form is completed by one person in the household, who is asked to “provide information for each person living here,” so the answer may be another household member’s account.

**After**

> In 2020 the question is put to the household. The Census Bureau states that the answer rests on self-identification and that it does not direct which boxes to mark. The form asks the respondent to mark “one or more boxes AND print origins.” The Bureau describes its categories as “generally” reflecting “a social definition of race” rather than a biological one, and it classifies written answers under the Office of Management and Budget’s standards. Nothing in the question asks for ancestry records or papers. One limit remains. A single person in the household completes the form and is asked to “provide information for each person living here,” so the answer may be another household member’s account.

### Louisiana: 2020 outcome

`chapters.0.present.outcome.text`

**Before**

> Fact 2 decides the case, as far as the form allows. “Mixed” is not one of the printed boxes, so the person, or the household member filling in the form, would choose how to express it: for example by marking both “White” and “Black or African Am.” and printing origins, or by marking “Some other race” and printing “mixed.” Fact 1 matters only if the respondent chooses to draw on it. Facts 3 and 4 play no part. Which boxes would be marked cannot be known from the card; what is settled is that the choice of answer belongs to the respondent, though the Census Bureau classifies what is written.

**After**

> Now the person’s own description settles the answer, as far as the form allows. “Mixed” is not one of the printed boxes, so the person, or the household member filling in the form, would choose how to express it. They might, for example, mark both “White” and “Black or African Am.” and print origins, or mark “Some other race” and print “mixed.” The ancestry on paper matters only if the respondent chooses to draw on it. Standing among neighbours and the birth certificate do not enter into it. Which boxes would be marked cannot be known from the card. What is settled is that the choice of answer belongs to the respondent, though the Census Bureau classifies what is written.

### Louisiana: reflection

`chapters.0.present.reflection`

**Before**

> Between 1930 and 2020 the decision moved from the census taker to the respondent. In 1930 paragraph 151 told the enumerator to record a person “of mixed white and Negro blood” as “Neg,” whatever the share, and Louisiana’s Supreme Court read the state’s word “colored” the same way. The person’s own description and standing among neighbours had no bearing; only ancestry counted. In 2020 the Census Bureau says the answer rests on self-identification and allows more than one box, so the word “mixed” can be written in by the person, though the Bureau then classifies what is written. What did not change is that the state still asks the question and still sorts every answer into a fixed list of categories. The grandparent on paper now matters only if the person chooses to report it.

**After**

> Between 1930 and 2020 the decision moved from the census taker to the respondent. In 1930 paragraph 151 told the enumerator to record a person “of mixed white and Negro blood” as “Neg,” whatever the share, and Louisiana’s Supreme Court read the state’s word “colored” the same way. Only ancestry counted, and the person’s own description and standing among neighbours had no bearing. In 2020 the Census Bureau says the answer rests on self-identification and allows more than one box, so the person can write in the word “mixed” as their answer, though the Bureau then classifies what is written. Yet the state still asks the question and still sorts every answer into a fixed list of categories. The grandparent on paper now matters only if the person chooses to report it.

### São Paulo: explanation of the historical rule

`chapters.1.basis.explanation`

**Before**

> The 1950 census did not tell enumerators to judge colour by sight. Its instructions placed responsibility for every answer on a declarant: the head of the family for everyone on the family bulletin, or the person themself on the individual bulletin. The colour question came with limits only on 'Amarela', reserved for people 'de raça amarela' ('of the yellow race': Japanese, Chinese, etc., and their descendants), and a bar on the answer 'morena'. The coders' manual then matched the written word against a numbered list, and its cover notes that the list includes many other words that may occur, according to the declarant's own understanding.

**After**

> The 1950 census did not tell enumerators to judge colour by sight. Its instructions placed responsibility for every answer on a declarant: the head of the family for everyone on the family bulletin, or the person themself on the individual bulletin. The colour question came with limits only on 'Amarela', reserved for people 'de raça amarela' ('of the yellow race': Japanese, Chinese, etc., and their descendants), and a bar on the answer 'morena'. Coders then matched the written word against the numbered list in their manual. The manual's cover notes that the list includes many other words that may occur, according to the declarant's own understanding.

### São Paulo: historical document 1, note 1

`chapters.1.items.0.annotations.0.text`

**Before**

> Section 10.7 makes the head of the family, or if the head is unable a spouse, eldest child or other able resident, answer for everyone on the family bulletin. A head of family, including a person living alone, therefore answers for themself; so does a person enumerated on their own in a collective dwelling, on the individual bulletin.

**After**

> Section 10.7 makes the head of the family answer for everyone on the family bulletin. If the head is unable, a spouse, the eldest child or another able resident answers instead. A head of family, including a person living alone, therefore answers for themself. So does a person enumerated on their own in a collective dwelling, who answers on the individual bulletin.

### São Paulo: historical document 1, note 2

`chapters.1.items.0.annotations.1.text`

**Before**

> The instruction for question 8 defines no colour except 'Amarela', which it applies only to people 'de raça amarela' ('of the yellow race': Japanese, Chinese, etc., and their descendants); a further sentence, cut here, adds that the term does not cover people whose skin is yellowed by illness. Its remaining rule bars the answer 'morena'. It does not tell the enumerator to judge colour by sight.

**After**

> The instruction for question 8 defines only one colour, 'Amarela'. It applies the term only to people 'de raça amarela' ('of the yellow race': Japanese, Chinese, etc., and their descendants). A further sentence, cut here, adds that the term does not cover people whose skin is yellowed by illness. The instruction's one other rule bars the answer 'morena'. It does not tell the enumerator to judge colour by sight.

### São Paulo: historical outcome

`chapters.1.outcome.text`

**Before**

> First, someone declares a colour. If the person heads their household, or is enumerated on their own in a collective dwelling, they answer for themself; otherwise the head of the family, or a stand-in such as a spouse or eldest child, answers for them. The card does not say which. Second, the word written decides the code. Fact 2 counts only if the declarant reports the person's own description; the instructions list no answers for question 8. The code numbers 'Parda — Mulata' as 4 and 'Mestiço' as 7, so the result depends on the Portuguese word used, and the code gives no rule for a word it does not list. Facts 1, 3 and 4 play no part: apart from applying 'Amarela' only to people 'de raça amarela' and their descendants, the rule asks for no ancestry, community standing or papers.

**After**

> Someone first declares a colour. If the person heads their household, or is enumerated on their own in a collective dwelling, they answer for themself. Otherwise the head of the family, or a stand-in such as a spouse or eldest child, answers for them. The card does not say which. The word written down then decides the code. How the person describes themself counts only if the declarant reports that description. The instructions list no answers for question 8. The code numbers 'Parda — Mulata' as 4 and 'Mestiço' as 7, so the result depends on the Portuguese word used. The code gives no rule for a word it does not list. The other three facts on the card play no part. Apart from applying 'Amarela' only to people 'de raça amarela' and their descendants, the rule asks for no ancestry, standing among neighbours or papers.

### São Paulo: explanation of the 2020 rule

`chapters.1.present.basis.explanation`

**Before**

> IBGE's continuous household survey asks colour or race by declaration. The interviewer's manual says to read out five options and mark the one declared, without influencing the answer even when the interviewer disagrees. Each option is defined by what the person declares; 'Amarela' alone carries a note on origin, and 'Indígena' a note that it applies on and off indigenous lands. The manual also has the interviewer record whether the answers came from the person, another resident or a non-resident, so one member of a household may still answer for another.

**After**

> IBGE's continuous household survey asks for colour or race as a declaration. The interviewer's manual says to read out five options and mark the one declared, without influencing the answer even when the interviewer disagrees. Each option is defined by what the person declares. Only 'Amarela' carries a note on origin, and 'Indígena' has a note that it applies on and off indigenous lands. The manual also has the interviewer record whether the answers came from the person, another resident or a non-resident, so one member of a household may still answer for another.

### São Paulo: 2020 document, note 1

`chapters.1.present.instrument.annotations.0.text`

**Before**

> The census planned for 2020 was not taken that year: IBGE's 2020 management report (Relatório de Gestão 2020, listed in the bibliography) records that in mid-March its board decided to postpone the Demographic Census to 2021. The continuous household survey (PNAD Contínua) went on, by telephone. IBGE's core questionnaire, headed as current from the first quarter of 2018, asks 'Cor ou raça' with these five options at every interview. IBGE's technical note 04/2022 says the 2020 figures on residents' general characteristics came from fifth-visit interviews and that collection was entirely by telephone from March 2020; its note on the April 2020 collection adds that there was no time to adjust the questionnaire.

**After**

> The census planned for 2020 was not taken that year. IBGE's 2020 management report (Relatório de Gestão 2020, listed in the bibliography) records that in mid-March its board decided to postpone the Demographic Census to 2021. The continuous household survey (PNAD Contínua) went on by telephone. IBGE's core questionnaire, headed as current from the first quarter of 2018, asks 'Cor ou raça' with these five options at every interview. IBGE's technical note 04/2022 says the 2020 figures on residents' general characteristics came from fifth-visit interviews and that collection was entirely by telephone from March 2020. IBGE's note on the April 2020 collection adds that there was no time to adjust the questionnaire.

### São Paulo: 2020 outcome

`chapters.1.present.outcome.text`

**Before**

> The procedure is fixed, and the answer belongs to whoever is interviewed: the person, another resident or a non-resident informant. Fact 2 is only the starting point. Asked, the person says 'mixed', which is not one of the five options, so to be recorded the respondent must choose 'Branca', 'Preta', 'Amarela', 'Parda' or 'Indígena'. The August 2018 manual gives no rule for an answer outside the five options (the June 2022 edition adds one: the interviewer rereads the options and asks the person to choose), and it does not let the interviewer choose. Facts 1, 3 and 4 play no part: apart from a note on origin under 'Amarela', the instruction asks for no ancestry, community standing or documents.

**After**

> The procedure is fixed. The answer belongs to whoever is interviewed, whether the person, another resident or a non-resident informant. The person's own description is only the starting point. When asked, the person says 'mixed', but this is not one of the five options. To be recorded, the respondent must choose 'Branca', 'Preta', 'Amarela', 'Parda' or 'Indígena'. The August 2018 manual gives no rule for an answer outside the five options, and it does not let the interviewer choose. The June 2022 edition adds such a rule, under which the interviewer rereads the options and asks the person to choose. The other three facts on the card play no part. Apart from a note on origin under 'Amarela', the instruction asks for no ancestry, standing among neighbours or documents.

### São Paulo: reflection

`chapters.1.present.reflection`

**Before**

> Between 1950 and 2020 the official question in São Paulo moved from a word supplied by a declarant, often the head of the family, to a choice among five read-out options made by the person or another informant. At both dates the state asked for a declaration rather than evidence: neither instruction asks about ancestry, neighbours or papers, so facts 1, 3 and 4 stay outside the record. What changed is where the sorting happens. In 1950 a coder matched the written word, which could be one such as 'Mestiço', against a numbered list after the interview. In 2020 the sorting happens during the interview itself, because the person must fit 'mixed' into one of the five listed categories.

**After**

> In 1950 the official question in São Paulo was answered with a word supplied by a declarant, often the head of the family. By 2020 the answer was a choice among five read-out options, made by the person or another informant. At both dates the state asked for a declaration rather than evidence. Neither instruction asks about ancestry, neighbours or papers, so the other three facts on the card stay outside the record. The two dates differ in where the sorting happens. In 1950 a coder matched the written word, which could be one such as 'Mestiço', against a numbered list after the interview. In 2020 the sorting happens during the interview itself, because the person must fit 'mixed' into one of the five listed categories.

### Johannesburg: explanation of the historical rule

`chapters.2.basis.explanation`

**Before**

> The Act made classification an administrative decision. Section 5(1) required the Director of Census to place every registered person in one of three categories, applying the definitions in section 1. Those definitions rest on three tests: how a person looked, whether others generally accepted them as belonging to a group, and, for "native", whether the person "in fact" was a member of an "aboriginal race or tribe of Africa". Section 19(1) added that a person who "in appearance obviously is a white person" is "presumed to be a white person until the contrary is proved". Section 3 told the Director to draw the register's particulars from the 1951 census returns and other available records. The person's own description of themself is not named anywhere in these provisions.

**After**

> The Act made classification an administrative decision. Section 5(1) required the Director of Census to place every registered person in one of three categories, applying the definitions in section 1. Those definitions rest on three tests: how a person looked, whether others generally accepted them as belonging to a group, and, for "native", whether the person "in fact" was a member of an "aboriginal race or tribe of Africa". Section 19(1) added that a person who "in appearance obviously is a white person" is "presumed to be a white person until the contrary is proved". Section 3 told the Director to draw the register's particulars from the 1951 census returns and other available records. None of these provisions mentions the person's own description of themself.

### Johannesburg: historical document 2, note 1

`chapters.2.items.1.annotations.0.text`

**Before**

> The Group Areas Act sets out its own groups using almost the same tests of appearance and general acceptance as the Population Registration Act, rather than referring to the population register. Group membership mattered here because section 1 as enacted defines a "disqualified person" in a group area as one "who is not a member of the group specified" for that area.

**After**

> Rather than referring to the population register, the Group Areas Act sets out its own groups, using almost the same tests of appearance and general acceptance as the Population Registration Act. Group membership mattered here because section 1, as enacted, defines a "disqualified person" in a group area as one "who is not a member of the group specified" for that area.

### Johannesburg: historical document 2, note 2

`chapters.2.items.1.annotations.1.text`

**Before**

> Sub-paragraphs (b)(ii) and (c)(ii), cut here, placed in the "native group" or "coloured group" any woman married to, or living with, a member of that group. This is the text as enacted in 1950; the Act was amended before the end of 1955, and whether section 2 had changed by then is not established here: the Group Areas Further Amendment Act, No. 68 of 1955, read in its gazette text, does not amend section 2; Act No. 6 of 1955 was read only in a United Nations description, which does not mention section 2; and no text of Act No. 65 of 1952 could be found.

**After**

> Sub-paragraphs (b)(ii) and (c)(ii), cut here, placed in the "native group" or "coloured group" any woman married to, or living with, a member of that group. This is the text as enacted in 1950. The Act was amended before the end of 1955, and whether section 2 had changed by then is not established here. The Group Areas Further Amendment Act, No. 68 of 1955, was read in its gazette text and does not amend section 2. Act No. 6 of 1955 was read only in a United Nations description, which does not mention section 2. No text of Act No. 65 of 1952 could be found.

### Johannesburg: historical document 2, note on the missing image

`chapters.2.items.1.gapNote`

**Before**

> No image is shown: South African History Online, which holds the scan, asks for permission before its material is republished on the web. The Act can be read there at https://sahistory.org.za/sites/default/files/archive-files3/leg19500707.028.020.041.pdf.

**After**

> No image is shown because South African History Online, which holds the scan, asks for permission before its material is republished on the web. The Act can be read there at https://sahistory.org.za/sites/default/files/archive-files3/leg19500707.028.020.041.pdf.

### Johannesburg: historical outcome

`chapters.2.outcome.text`

**Before**

> The Director decides (section 5(1)). The first limb of the "white person" definition, appearance, cannot be applied from the card alone. The second limb, general acceptance, depends on fact 3: no single community claims this person, so the card shows no general acceptance as "white", as "coloured" or as a member of an "aboriginal race or tribe of Africa". The Act does not say whether one grandparent recorded as of African descent (fact 1) makes someone "in fact" such a member. Self-description (fact 2) is not a test in the definitions, though the person could object to their own classification under section 11(1), and the birth certificate (fact 4) records no race. Because "coloured person" is the residual category, the result turns on the Director's judgement of appearance and of whether the person is "in fact" such a member.

**After**

> Under section 5(1) the Director decides. The first limb of the "white person" definition, appearance, cannot be applied from the card alone. The second limb, general acceptance, depends on the person's standing among neighbours. No single community claims this person, so the card shows no general acceptance as "white", as "coloured" or as a member of an "aboriginal race or tribe of Africa". The Act does not say whether one grandparent recorded as of African descent makes someone "in fact" such a member. How the person describes themself is not a test in the definitions, though the person could object to their own classification under section 11(1). The birth certificate records no race. Because "coloured person" is the residual category, the result turns on the Director's judgement of appearance and of whether the person is "in fact" such a member.

### Johannesburg: context of the place photograph

`chapters.2.photographContext`

**Before**

> This aerial photograph shows Johannesburg from above, with tall apartment and office blocks, tree-lined avenues and a palm-planted traffic circle in front, and pale mine dumps along the horizon. The photograph is dated 1954, a year before this chapter's year of 1955. Its photographer is not named. It belongs to the historical archive of the Touring Club Italiano in Milan, which released it on Wikimedia Commons under a free licence. It is used here under a Creative Commons Attribution-ShareAlike 4.0 licence, credited to Touring Club Italiano, and has only been resized.

**After**

> This aerial photograph shows Johannesburg, with tall apartment and office blocks, tree-lined avenues and a palm-planted traffic circle in front, and pale mine dumps along the horizon. It is dated 1954, one year before 1955, the year this chapter looks at. Its photographer is not named. It belongs to the historical archive of the Touring Club Italiano in Milan, which released it on Wikimedia Commons under a free licence. It is used here under a Creative Commons Attribution-ShareAlike 4.0 licence, credited to Touring Club Italiano, and has only been resized.

### Johannesburg: 2020 document, note 1

`chapters.2.present.instrument.annotations.0.text`

**Before**

> The form defines none of its four categories, and the Employment Equity Act says only that "black people" is a "generic term which means Africans, Coloureds and Indians" (Employment Equity Act, No. 55 of 1998, section 1; the Employment Equity Amendment Act, No. 47 of 2013, replaced the definition of 'designated groups', whose wording the form closely follows, and left this one as enacted; both listed in the bibliography). There is no box for "mixed" and no instruction for a person who belongs to more than one category.

**After**

> The form defines none of its four categories. The Employment Equity Act says only that "black people" is a "generic term which means Africans, Coloureds and Indians" (Employment Equity Act, No. 55 of 1998, section 1). The Employment Equity Amendment Act, No. 47 of 2013, replaced the definition of 'designated groups', whose wording the form closely follows, and left the definition of "black people" as enacted. Both Acts are listed in the bibliography. There is no box for "mixed" and no instruction for a person who belongs to more than one category.

### Johannesburg: 2020 outcome

`chapters.2.present.outcome.text`

**Before**

> This applies only if the person works for a designated employer, which the card does not state. The form asks the person to mark with an "X" the "categories" they belong to, listing "African", "Coloured", "Indian" and "White". Fact 2 is the starting point, but "mixed" is not offered. The form does not limit the person to one box or say what to do if more than one applies, and the person may add information, as regulation 8(2) allows. Appearance, neighbours' acceptance (fact 3) and ancestry (fact 1) are not asked. If the answer were inaccurate, the employer could use "reliable historical and existing data", but the birth certificate (fact 4) holds no race entry. Whether the person falls in a "designated group" also depends on citizenship, which the card does not state.

**After**

> This applies only if the person works for a designated employer, which the card does not state. The form asks the person to mark with an "X" the "categories" they belong to, and it lists "African", "Coloured", "Indian" and "White". The answer starts from how the person describes themself, but "mixed" is not offered. The form does not limit the person to one box or say what to do if more than one applies, and regulation 8(2) allows the person to add information. The form does not ask about appearance, standing among neighbours or ancestry. If the answer were inaccurate, the employer could use "reliable historical and existing data", but the birth certificate the person holds has no race entry. Whether the person falls in a "designated group" also depends on citizenship, which the card does not state.

### Johannesburg: reflection

`chapters.2.present.reflection`

**Before**

> Between 1955 and 2020 the decision in Johannesburg moved from an official to the person. In 1955 the Director of Census classified each registered person under definitions that turned on appearance, general acceptance and, for "native", membership "in fact", and anyone could object to someone else's classification before a board. The Population Registration Act was repealed by Act No. 114 of 1991. In 2020 an employee marks a box on a confidential form, used to count a workforce rather than to enter them in a national register. What did not change is the set of named categories: the 2020 form still lists "Coloured" and "White" among four boxes and has no place for "mixed". Both systems also leave the last word with someone other than the person: the Director, on objection a board and, on appeal against one's own classification, the Supreme Court then; the employer's "reliable historical and existing data" now, if the employee refuses or gives inaccurate information.

**After**

> In Johannesburg the decision moved from an official to the person between 1955 and 2020. In 1955 the Director of Census classified each registered person under definitions that turned on appearance, general acceptance and, for "native", membership "in fact". Anyone could object to someone else's classification before a board. The Population Registration Act was repealed by Act No. 114 of 1991. In 2020 an employee marks a box on a confidential form, which is used to count a workforce rather than to enter employees in a national register. The set of named categories did not change. The 2020 form still lists "Coloured" and "White" among its four boxes and has no place for "mixed". Both systems also leave the last word with someone other than the person. In 1955 that was the Director, a board on objection, and the Supreme Court on appeal against one's own classification. In 2020 it is the employer, using "reliable historical and existing data", if the employee refuses or gives inaccurate information.

### Tobique: explanation of the historical rule

`chapters.3.basis.explanation`

**Before**

> In 1960 the Act defined an "Indian" by registration itself: a person was one in law if registered or entitled to be registered. The decision lay with the Registrar, an officer of the federal Department, who added or deleted names using the tests in sections 11 and 12. Those tests turned on recorded descent through men, band membership and marriage, not on how a person or a community described them. Under section 9 a protest against an addition or deletion went first to the Registrar, whose decision could be referred to a judge for review; the 1956 amendment allowed only one such reference. The criteria themselves were set by Parliament.

**After**

> In 1960 the Act defined an "Indian" by registration itself. A person was one in law if registered or entitled to be registered. The decision lay with the Registrar, an officer of the federal Department, who added or deleted names using the tests in sections 11 and 12. Those tests turned on recorded descent through men, band membership and marriage, not on how a person or a community described them. Under section 9 a protest against an addition or deletion went first to the Registrar. The Registrar's decision could then be referred to a judge for review, and the 1956 amendment allowed only one such reference. The criteria themselves were set by Parliament.

### Tobique: content note

`chapters.3.contentNote`

**Before**

> This chapter quotes federal legislation and a United Nations decision; the term "Indian" is the legal term of the Indian Act and appears here only as the statute's wording, and the 1950s provisions quoted apply rules that differ by sex. No fictional person is placed in this community, and no outcome is given for anyone; the one real person named, Sandra Lovelace, appears only as the published United Nations decision in her case describes her: the chapter describes the federal registration system as it applied to Tobique First Nation (Neqotkuk), a Wolastoqiyik community, using only legislation, a published decision and the name the community gives itself on its website.

**After**

> This chapter quotes federal legislation and a United Nations decision. The term "Indian" is the legal term of the Indian Act and appears here only as the statute's wording. The 1950s provisions quoted apply rules that differ by sex. No fictional person is placed in this community, and no outcome is given for anyone. The one real person named, Sandra Lovelace, appears only as the published United Nations decision in her case describes her. The chapter describes the federal registration system as it applied to Tobique First Nation (Neqotkuk), a Wolastoqiyik community, using only legislation, a published decision and the name the community gives itself on its website.

### Tobique: historical document 1, note 1

`chapters.3.items.0.annotations.0.text`

**Before**

> Section 5 keeps one national Indian Register in the federal Department, and section 7(1) gives the Registrar, a departmental officer, the power to add or delete names according to the Act's tests.

**After**

> Section 5 keeps one national Indian Register in the federal Department. Section 7(1) gives the Registrar, a departmental officer, the power to add or delete names according to the Act's tests.

### Tobique: historical document 1, note 2

`chapters.3.items.0.annotations.1.text`

**Before**

> Section 11 traces entitlement largely through men: a male person's descent "in the male line" from a male person described in paragraph 11(a) or (b), or being the "wife or widow" of an entitled person under paragraph 11(f).

**After**

> Section 11 traces entitlement largely through men. A male person is entitled by descent "in the male line" from a male person described in paragraph 11(a) or (b), and so is the "wife or widow" of an entitled person under paragraph 11(f).

### Tobique: historical document 1, note on the missing image

`chapters.3.items.0.gapNote`

**Before**

> No image has been added yet; the text can be read in Library and Archives Canada's archived transcription at https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/aboriginaldocs/stat/html/1951.htm.

**After**

> No image has been added yet. The text can be read in Library and Archives Canada's archived transcription at https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/aboriginaldocs/stat/html/1951.htm.

### Tobique: historical document 2, note 1

`chapters.3.items.1.annotations.0.text`

**Before**

> The 1956 wording keeps the rule that a woman who "married a person who is not an Indian" is not entitled to be registered, with one exception: a later marriage to a man described in section 11. No parallel rule applied to men, whose wives became entitled under paragraph 11(f).

**After**

> The 1956 wording keeps the rule that a woman who "married a person who is not an Indian" is not entitled to be registered. It allows one exception, a later marriage to a man described in section 11. No parallel rule applied to men, whose wives became entitled under paragraph 11(f).

### Tobique: historical document 2, note 2

`chapters.3.items.1.annotations.1.text`

**Before**

> Under section 109 as replaced by the same 1956 Act, a person enfranchised by order was "deemed not to be an Indian within the meaning of this Act or any other statute or law", so section 26 let the federal Cabinet end such a woman's legal status by order.

**After**

> Under section 109, as replaced by the same 1956 Act, a person enfranchised by order was "deemed not to be an Indian within the meaning of this Act or any other statute or law". Section 26 therefore let the federal Cabinet end such a woman's legal status by order.

### Tobique: historical document 2, note 3

`chapters.3.items.1.annotations.2.text`

**Before**

> In Lovelace v. Canada (views adopted 30 July 1981), the UN Human Rights Committee considered Sandra Lovelace, who had lost her status under paragraph 12(1)(b) after marrying in 1970, and found that denying her "the legal right to reside on the Tobique Reserve" breached article 27 of the International Covenant on Civil and Political Rights (Communication No. R.6/24, Official Records of the General Assembly, Thirty-sixth Session, Supplement No. 40 (A/36/40), annex XVIII, paragraph 19, p. 174; United Nations copy listed in the bibliography).

**After**

> In Lovelace v. Canada (views adopted 30 July 1981), the UN Human Rights Committee considered the case of Sandra Lovelace, who had lost her status under paragraph 12(1)(b) after marrying in 1970. It found that denying her "the legal right to reside on the Tobique Reserve" breached article 27 of the International Covenant on Civil and Political Rights (Communication No. R.6/24, Official Records of the General Assembly, Thirty-sixth Session, Supplement No. 40 (A/36/40), annex XVIII, paragraph 19, p. 174; United Nations copy listed in the bibliography).

### Tobique: historical document 2, note on the missing image

`chapters.3.items.1.gapNote`

**Before**

> No image has been added yet; the text can be read in Library and Archives Canada's archived copy at https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/aboriginaldocs/stat/pdf/1956au14.PDF.

**After**

> No image has been added yet. The text can be read in Library and Archives Canada's archived copy at https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/aboriginaldocs/stat/pdf/1956au14.PDF.

### Tobique: explanation of the 2020 rule

`chapters.3.present.basis.explanation`

**Before**

> In 2020 the Registrar, an officer of the Department of Indigenous Services, still decided entitlement, and under section 5(5) a name did not have to be recorded unless an application was made. Entitlement under paragraphs 6(1)(a.3) and (f) and subsection 6(2) turned on a parent's or ancestor's entitlement, so an application under those provisions rested on evidence of descent. Where a parent or ancestor was unknown or not named on a birth certificate, section 5(6) required the Registrar to rely on any credible evidence and draw every reasonable inference in the applicant's favour. Registration remained federal; band membership could be governed separately under section 10.

**After**

> In 2020 the Registrar, an officer of the Department of Indigenous Services, still decided entitlement. Under section 5(5) a name did not have to be recorded unless an application was made. Entitlement under paragraphs 6(1)(a.3) and (f) and subsection 6(2) turned on a parent's or ancestor's entitlement, so an application under those provisions rested on evidence of descent. Where a parent or ancestor was unknown or not named on a birth certificate, section 5(6) required the Registrar to rely on any credible evidence and draw every reasonable inference in the applicant's favour. Registration remained federal, while band membership could be governed separately under section 10.

### Tobique: 2020 document, note on the missing image

`chapters.3.present.instrument.gapNote`

**Before**

> No image has been added yet; the text can be read on the Department of Justice Canada's Justice Laws Website at https://laws-lois.justice.gc.ca/eng/acts/I-5/20190815/P1TT3xt3.html.

**After**

> No image has been added yet. The text can be read on the Department of Justice Canada's Justice Laws Website at https://laws-lois.justice.gc.ca/eng/acts/I-5/20190815/P1TT3xt3.html.

### Tobique: reflection

`chapters.3.present.reflection`

**Before**

> Between 1960 and 2020 the decision stayed in the same place: a federal Registrar applying tests written by Parliament and recording the result in one Indian Register. What the tests looked at changed. The 1950s provisions traced entitlement through men and made a woman who married a man outside the Act's definition not entitled to be registered; section 6 in 2020 counts descent through either parent and treats removal under that marriage rule as a ground for entitlement. The evidence changed, since the Registrar must now rely on credible evidence and draw every reasonable inference in the applicant's favour where an ancestor is unknown or unstated. What did not change is that the Act, rather than the community, defines who is an "Indian" in law, although a band may now set its own membership rules under section 10.

**After**

> Between 1960 and 2020 the decision stayed in the same place: a federal Registrar applying tests written by Parliament and recording the result in one Indian Register. The content of the tests changed. The 1950s provisions traced entitlement through men and made a woman who married a man outside the Act's definition not entitled to be registered. Section 6 in 2020 counts descent through either parent, and it treats removal under that marriage rule as a ground for entitlement. The evidence changed as well. Where an ancestor is unknown or unstated, the Registrar must now rely on credible evidence and draw every reasonable inference in the applicant's favour. What did not change is that the Act, rather than the community, defines who is an "Indian" in law, although a band may now set its own membership rules under section 10.

### Ending: AI-use statement

`ending.aiUse`

**Before**

> The text of this site was drafted by an AI model (Claude, made by Anthropic) on 26 and 27 November 2026 at the author’s request, corrected with AI after a further source check dated 28 November (committed 29 November), and checked against the sources again on 29 November 2026, with further corrections made with AI. That covers the fictional person’s four facts, the choice of sources, the quotations and citations, the translations from Portuguese, the explanations, outcomes and reflections, and the notes on this page. The site’s code and interface labels were also produced with AI. Each quotation was copied from a source retrieved on 26 or 27 November (the Flickr licence wording, on 29 November) and compared with it again in separate automated checks on 27, 28 and 29 November 2026. No image, sound or video on this site is AI-generated. The author is responsible for checking the text against the cited sources and for any change made after 29 November 2026.

**After**

> The text of this site was drafted by an AI model (Claude, made by Anthropic) on 26 and 27 November 2026 at the author’s request, corrected with AI after a further source check dated 28 November (committed 29 November), and checked against the sources again on 29 November 2026, with further corrections made with AI. That covers the fictional person’s four facts, the choice of sources, the quotations and citations, the translations from Portuguese, the explanations, outcomes and reflections, and the notes on this page. The site’s code and interface labels were also produced with AI. Each quotation was copied from a source retrieved on 26 or 27 November (the Flickr licence wording, on 29 November) and compared with it again in separate automated checks on 27, 28 and 29 November 2026. On 29 November 2026 the wording of the site’s text was also edited with AI for grammar, clarity and tone, at the level of the sentence. Quotations, transcriptions, translations, citations and the bibliography were not changed, and no fact, source or argument was added. No image, sound or video on this site is AI-generated. The author is responsible for checking the text against the cited sources and for any change made after 29 November 2026.

### Ending: comparison of the four places

`ending.comparability`

**Before**

> The four cases can be compared on two questions the sources answer directly: who decides, and on what evidence. They cannot be ranked on one scale, because the instruments did different work: a census column, a national population register, a household survey, a workplace form, and a register of legal status.
> 
> On those two questions the three chapters with outcomes run the same way. In Louisiana in 1930 an enumerator decided by ancestry. In São Paulo in 1950 a declarant, often the head of the family, supplied a word and a coder matched it against a numbered list. In Johannesburg in 1955 an official decided under definitions that turned on appearance, general acceptance and, for one category, membership “in fact”. In 2020 all three instruments record, in the first instance, what the person or another informant declares, against a printed list of categories that does not include the word “mixed”.
> 
> Tobique is not a fourth instance of that pattern. The Indian Act kept the decision with a federal Registrar at both dates, and what the Registrar decides is a legal status defined by statute. That chapter places no fictional person in the community, so it has no outcome to set beside the others.

**After**

> The four cases can be compared on two questions the sources answer directly: who decides, and on what evidence. They cannot be ranked on one scale, because the instruments did different work: a census column, a national population register, a household survey, a workplace form, and a register of legal status.

### Ending: method note

`ending.methodNote`

**Before**

> Each chapter was built from documents that could be read in full online on 26 and 27 November 2026 (one statute, the Group Areas Further Amendment Act, No. 68 of 1955, was first read on 29 November 2026): statutes, census instructions, court opinions, official forms and manuals. Every quotation was copied from the source’s text or page image and then compared with the source again in separate checks on 27, 28 and 29 November 2026. Citations give the address used and the date of access.
> 
> Limits. The South African Acts of 1950 are quoted as enacted; the earliest amendment found to the Population Registration Act is from 1956, and whether section 2 of the Group Areas Act changed before the end of 1955 is not established: the Group Areas Further Amendment Act, No. 68 of 1955, read in its gazette text, does not amend it; Act No. 6 of 1955 was read only in a United Nations description, which does not mention section 2; and no text of Act No. 65 of 1952 could be found. The 1930 census instructions are quoted from the IPUMS USA transcription; the page image shown is the U.S. Census Bureau’s scan of the printed booklet, which reads the same in the passages quoted. Article 94 of Louisiana’s Civil Code is quoted as later courts quoted it. For Brazil in 2020 the instrument is the August 2018 edition of IBGE’s interview manual, the latest edition found from before 2020; no later edition before June 2022 was found, so which edition governed interviews in 2020 was not confirmed, although IBGE’s core questionnaire, current from 2018, kept the same colour or race question. The Canadian provisions for 1960 are quoted from the 1952 revision and the 1956 amending Act. Translations from Portuguese are unofficial. A rights statement is recorded only where the holder gave one.
> 
> Tobique. The chapter uses federal legislation, one United Nations decision and the name the community gives itself on its own website. No one in the community was contacted, no community material beyond that public page was used, and no fictional person is placed there. This draft was written without reading the protocols that guide work with First Nations information, such as the First Nations principles of OCAP; that reading is still to be done.

**After**

> Each chapter was built from documents that could be read in full online on 26 and 27 November 2026: statutes, census instructions, court opinions, official forms and manuals. One statute, the Group Areas Further Amendment Act, No. 68 of 1955, was first read on 29 November 2026. Every quotation was copied from the source’s text or page image. It was then compared with the source again in separate checks on 27, 28 and 29 November 2026. Citations give the address used and the date of access.

### Ending: reflection

`ending.reflection`

**Before**

> The site asks the visitor to hold one set of facts still and watch the rule change around it. Each chapter gives the rule in its own words before any outcome, so the reasoning can be checked against the quotation instead of being taken on trust. Where a rule turns on something the card does not hold, such as appearance, the outcome says so and stops, and the visitor is asked to accept an unfinished answer.
> 
> Classifying an invented person is still an exercise in classifying, and the site does not escape that. Two limits were set on it: the card carries no physical description, and no fictional person is placed in the Tobique chapter.

**After**

> The site asks the visitor to hold one set of facts still and watch the rule change around it. Each chapter gives the rule in its own words before any outcome, so the reasoning can be checked against the quotation instead of being taken on trust. Where a rule turns on something the card does not hold, such as appearance, the outcome says so and stops there. The visitor is asked to accept an unfinished answer.

import { slot } from "../slot";
import type { Chapter } from "../types";

const instructions1950 =
  "Instituto Brasileiro de Geografia e Estatística, Conselho Nacional de Estatística, Serviço Nacional de Recenseamento, Censo demográfico: Instruções ao recenseador, C. D. 1.30 (Recenseamento Geral de 1950)";
const instructions1950Url = "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc46.pdf";
const code1950 = "Serviço Nacional de Recenseamento, Divisão Técnica, Censo demográfico 1950: Código para uso do codificador";
const code1950Url = "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc48.pdf";
const manual2018 =
  "Instituto Brasileiro de Geografia e Estatística, Diretoria de Pesquisas, Coordenação de Trabalho e Rendimento, Pesquisa Nacional por Amostra de Domicílios Contínua: Manual básico da entrevista (Rio de Janeiro: IBGE, August 2018)";
const manual2018Url = "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5609.pdf";
const manual2016 =
  "Instituto Brasileiro de Geografia e Estatística, Diretoria de Pesquisas, Coordenação de Trabalho e Rendimento, Pesquisa Nacional por Amostra de Domicílios Contínua: Manual básico da entrevista (Rio de Janeiro: IBGE, October 2016)";
const manual2016Url = "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5361.pdf";
const accessed2016 = "accessed 30 November 2026.";
const accessed = "accessed 26 November 2026.";

export const saoPaulo: Chapter = {
  slug: "sao-paulo",
  place: "São Paulo",
  country: "Brazil",
  historicalYear: 1950,
  presentYear: 2020,
  showPersonCard: true,
  summary: {
    historical: {
      decides: "A declarant, often the head of the family; a coder then matches the word against a list",
      evidence: "A declared word; no ancestry (beyond the 'Amarela' rule), standing or papers asked",
    },
    present: {
      decides: "Whoever is interviewed: the person, another resident or a non-resident informant (2016 and 2018 manuals)",
      evidence: "A declaration among five read-out options (2016 and 2018 manuals)",
    },
  },
  contentNote:
    "The quoted census documents on this page use historical Portuguese colour and race terms, some of which are now considered offensive. They appear only inside quotation marks, as the documents' own wording.",
  photograph: {
    id: "sao-paulo-photograph",
    kind: "photograph",
    status: "sourced",
    image: null,
    alt: slot("short alternative text"),
    longDescription: slot("longer description"),
    transcription: null,
    translation: null,
    provenance: {
      creator:
        "Photographer unknown (the Wikimedia Commons record, uploaded from the Arquivo Nacional's collection, gives \"Unknown\")",
      title: "Catedral Metropolitana de São Paulo",
      holder: "Arquivo Nacional (Brazilian National Archives), Rio de Janeiro; digital copy published on Wikimedia Commons through the Arquivo Nacional GLAM partnership",
      reference:
        "Accession number BR_RJANRIO_PH_0_FOT_03819_0004 (Fundo Correio da Manhã); https://commons.wikimedia.org/wiki/File:Catedral_Metropolitana_de_S%C3%A3o_Paulo,_Fundo_Correio_da_Manh%C3%A3.tif; also published by the Arquivo Nacional at https://www.flickr.com/photos/arquivonacionalbrasil/29962135408/, where the reference is written BR_RJANRIO_PH_0_FOT_03819_004 and the date August 1958",
      rights:
        "Public domain, as stated on the Wikimedia Commons file page: \"This media is a faithful reproduction of public domain multimedia and it was the result of a GLAM partnership between the Arquivo Nacional and the Wikimedia Users Group in Brazil.\" Requested attribution: \"Domínio público / Acervo Arquivo Nacional\" (English: \"Public domain / Arquivo Nacional Collection\"). The Arquivo Nacional's own Flickr page for the same photograph shows the licence \"All rights reserved.\" The Arquivo Nacional's page on the Correio da Manhã collection says: \"Reproduções podem ser solicitadas conforme as normas vigentes, que incluem a assinatura, em duas vias, de termo de responsabilidade pelo uso da imagem, no qual está explícita a proibição de repasse das reproduções a terceiros.\" (English: \"Reproductions may be requested under the rules in force, which include signing, in two copies, a statement of responsibility for the use of the image, in which the ban on passing the reproductions on to third parties is explicit.\") (https://www.gov.br/arquivonacional/pt-br/servicos/acervos/copy_of_acervos-mais-consultados/correio-da-manha, accessed 30 November 2026).",
      alterations: slot("any alteration you made"),
    },
    contentNote: null,
    annotations: [],
    gapNote:
      "No photograph is shown here. It was removed on 29 November 2026 because its rights are unclear: Wikimedia Commons marks it public domain, while the Arquivo Nacional's own Flickr page for it shows \"All rights reserved\".",
  },
  photographContext: slot("your context"),
  items: [
    {
      id: "sao-paulo-item-1",
      kind: "document",
      status: "sourced",
      image: { src: "/images/sao-paulo/sao-paulo-item-1.jpg", width: 1600, height: 2552 },
      alt: "Scanned page 28 of the 1950 Brazilian census instructions to enumerators, printed in Portuguese, carrying the instruction for question 8 on colour.",
      longDescription:
        "A single column of printed text on a greyish scanned page, with the page number 28 centred at the foot. The page opens with the end of the instruction for the preceding question on nationality, then runs through headings of the form \"QUESITO 8 — Côr.\" for questions 8 to 12, each followed by one or more paragraphs. The question 8 instruction on colour is the short section in the upper third of the page. The passage on responsibility for the declarations, also transcribed here, is on a different page (printed page 11) and is not shown.",
      transcription:
        "10.7 — RESPONSABILIDADE DAS DECLARAÇÕES\nA responsabilidade das declarações cabe:\na) no boletim de família, ao Chefe da família; no impedimento dêste, ao cônjuge, ao filho mais velho ou a outra pessoa residente no domicílio e em condições de responsabilizar-se pelas informações;\nb) no boletim individual, ao próprio recenseado; [...]\nQUESITO 8 — Côr.\nA côr Amarela sòmente se aplica a pessoas de raça amarela (japonêses, chineses, etc. e seus descendentes). [...]\nEm caso algum deverá ser usada, como resposta, a expressão \"morena\".",
      originalLang: "pt",
      translation:
        "10.7 — RESPONSIBILITY FOR THE DECLARATIONS\nResponsibility for the declarations lies:\na) on the family bulletin, with the head of the family; if the head is prevented from doing so, with the spouse, the eldest child or another person living in the household and able to take responsibility for the information;\nb) on the individual bulletin, with the person enumerated; [...]\nQUESTION 8 — Colour.\nThe colour Yellow applies only to persons of the yellow race (Japanese, Chinese, etc. and their descendants). [...]\nIn no case is the expression \"morena\" to be used as an answer.",
      provenance: {
        creator:
          "Instituto Brasileiro de Geografia e Estatística (IBGE), Conselho Nacional de Estatística, Serviço Nacional de Recenseamento",
        title: "Censo demográfico: Instruções ao recenseador (Recenseamento Geral de 1950)",
        titleLang: "pt",
        holder: "IBGE Biblioteca (digital library of the Instituto Brasileiro de Geografia e Estatística)",
        reference:
          "Form number C. D. 1.30, printed on the cover; IBGE digital library file doc46.pdf. Passages from printed pages 11 and 28.",
        rights:
          "No rights or reuse statement found in the PDF; IBGE's site-wide terms could not be checked. Check before reuse.",
        alterations:
          "Page 29 of the PDF (printed page 28) rendered to an image 1600 pixels wide; not otherwise altered.",
      },
      contentNote: null,
      annotations: [
        {
          id: "sao-paulo-item-1-annotation-1",
          text: "Section 10.7 makes the head of the family answer for everyone on the family bulletin. If the head is prevented from doing so, a spouse, the eldest child or another able resident answers instead. A head of family, including a person living alone, therefore answers for themself. So does a person enumerated on their own in a collective dwelling, who answers on the individual bulletin.",
        },
        {
          id: "sao-paulo-item-1-annotation-2",
          text: "The instruction for question 8 defines only one colour, 'Amarela'. It applies the term only to people 'de raça amarela' ('of the yellow race': Japanese, Chinese, etc., and their descendants). A further sentence, cut here, adds that the term does not cover people whose skin is yellowed by illness. The instruction's one other rule bars the answer 'morena'. It does not tell the enumerator to judge colour by sight.",
        },
      ],
      gapNote: null,
    },
    {
      id: "sao-paulo-item-2",
      kind: "document",
      status: "sourced",
      image: { src: "/images/sao-paulo/sao-paulo-item-2.jpg", width: 1600, height: 2443 },
      alt: "Scanned page from the 1950 Brazilian census coders' code, printed in Portuguese, listing the numbered codes for question 8 on colour.",
      longDescription:
        "A printed page without a visible page number. At the top, the codes for question 7 on nationality are set in two columns; below them, the centred heading for question 8 introduces two columns of numbered colour codes, the passage transcribed here. Lower down come the headings for questions 9 and 10 and instructions for coding age in fields 9 and 10. Faint mirror-image text from the other side of the sheet, a list of numbered country names, shows through across the page.",
      transcription:
        "4. Estão incluídas neste Código, além das designações corretas e adequadas, muitas outras que poderão ocorrer, de acôrdo com o próprio entendimento do declarante. [...]\nQUESITO 8 — Côr.\n[left column] 1 — Branca\n2 — Preta — De côr\n3 — Amarela\n4 — Parda — Mulata\n9 — Ignorada\n[right column] 5 — Cafuso\n6 — Caboclo\n7 — Mestiço\n8 — Índio\n9 — Ignorada",
      originalLang: "pt",
      translation:
        "4. This Code includes, besides the correct and suitable designations, many others that may occur, according to the declarant's own understanding. [...]\nQUESTION 8 — Colour.\n[left column] 1 — White\n2 — Black — \"De côr\"\n3 — Yellow\n4 — Brown — \"Mulata\"\n9 — Unknown\n[right column] 5 — \"Cafuso\"\n6 — \"Caboclo\"\n7 — \"Mestiço\"\n8 — Indigenous (\"Índio\")\n9 — Unknown",
      provenance: {
        creator: "Serviço Nacional de Recenseamento, Divisão Técnica (Brazil)",
        title: "Censo demográfico 1950: Código para uso do codificador",
        titleLang: "pt",
        holder: "IBGE Biblioteca (digital library of the Instituto Brasileiro de Geografia e Estatística)",
        reference:
          "No form number printed on the cover; IBGE digital library file doc48.pdf. Passages from the cover (item 4) and PDF page 8.",
        rights:
          "No rights or reuse statement found in the PDF; IBGE's site-wide terms could not be checked. Check before reuse.",
        alterations: "Page 8 of the PDF rendered to an image 1600 pixels wide; not otherwise altered.",
      },
      contentNote: null,
      annotations: [
        {
          id: "sao-paulo-item-2-annotation-1",
          text: "This was the coders' manual, used after collection to turn written answers into numbers. Its cover notes that the Code lists, besides the correct designations, many others that may occur, according to the declarant's own understanding.",
        },
        {
          id: "sao-paulo-item-2-annotation-2",
          text: "The right-hand column gives separate numbers to 'Cafuso', 'Caboclo', 'Mestiço' and 'Índio'. This page does not say how those codes were grouped in the published tables.",
        },
      ],
      gapNote: null,
    },
  ],
  basis: {
    quote:
      "\"A responsabilidade das declarações cabe: a) no boletim de família, ao Chefe da família; no impedimento dêste, ao cônjuge, ao filho mais velho ou a outra pessoa residente no domicílio e em condições de responsabilizar-se pelas informações; b) no boletim individual, ao próprio recenseado; [...]\"",
    citation: instructions1950 + ", 11, " + instructions1950Url + ", " + accessed,
    explanation:
      "The 1950 census did not tell enumerators to judge colour by sight. Its instructions placed responsibility for every answer on a declarant: the head of the family for everyone on the family bulletin, or the person themself on the individual bulletin. The colour question came with limits only on 'Amarela', reserved for people 'de raça amarela' ('of the yellow race': Japanese, Chinese, etc., and their descendants), and a bar on the answer 'morena'. Coders then matched the written word against the numbered list in their manual. The manual's cover notes that the Code includes many other words that may occur, according to the declarant's own understanding.",
    originalLang: "pt",
    quoteTranslation:
      "\"Responsibility for the declarations lies: a) on the family bulletin, with the head of the family; if the head is prevented from doing so, with the spouse, the eldest child or another person living in the household and able to take responsibility for the information; b) on the individual bulletin, with the person enumerated; [...]\"",
    cardFactsUsed: ["fact-2"],
  },
  outcome: {
    level: "low",
    text:
      "Someone first declares a colour. If the person heads their household, or is enumerated on their own in a collective dwelling, they answer for themself. Otherwise the head of the family, or a stand-in such as a spouse or eldest child, answers for them. The card does not say which. The word written down then decides the code. How the person describes themself counts only if the declarant reports that description. The instructions list no answers for question 8. In the code, 'Parda — Mulata' is number 4 and 'Mestiço' number 7, so the result depends on the Portuguese word used. The code gives no rule for a word it does not list. The other three facts on the card play no part. Apart from applying 'Amarela' only to people 'de raça amarela' and their descendants, the rule asks for no ancestry, standing among neighbours or papers.",
    confidence:
      "Low. The result turns on who answers and which word they give, then on how that word is coded, and the card settles none of these.",
    citation:
      instructions1950 + ", 11 and 28, " + instructions1950Url + ", " + accessed + " " + code1950 + ", cover and PDF page 8, " + code1950Url + ", " + accessed,
  },
  changeOfDate: {
    historicalItemId: "sao-paulo-item-1",
    presentItemId: "sao-paulo-present-instrument",
  },
  present: {
    instrument: {
      id: "sao-paulo-present-instrument",
      kind: "document",
      status: "sourced",
      image: { src: "/images/sao-paulo/sao-paulo-present-instrument.jpg", width: 1600, height: 2263 },
      alt: "Page 61 of IBGE's August 2018 PNAD Contínua interview manual, in Portuguese, with the section on colour or race (question 10) and its table of five options.",
      longDescription:
        "A typeset page with a running header naming the survey and the IBGE logo at top right, and the page number 61 in a box at bottom right. Three numbered section headings run down the page: age (10.9), colour or race (10.10) and the informant for this part (10.11). Under 10.10, two paragraphs (the first with \"pelo próprio entrevistado\" in bold) are followed by a two-column table with a black header row, option names on the left and descriptions on the right in alternating grey bands. Below the table, a warning triangle sits beside a rounded box with a further note on the option 'Amarela'.",
      transcription:
        "Cor ou raça (Quesito 10)\nA cor ou raça dos moradores deve ser determinada pelo próprio entrevistado, sem qualquer influência do entrevistador, mesmo que este discorde das informações declaradas. [...]\nLeia as opções de cor ou raça para o entrevistado e marque aquela que for declarada:\n1. Branca | Para a pessoa que se declarar branca.\n2. Preta | Para a pessoa que se declarar preta.\n3. Amarela | Para a pessoa que se declarar de cor amarela (de origem oriental: japonesa, chinesa, coreana etc.).\n4. Parda | Para a pessoa que se declarar parda.\n5. Indígena | Para a pessoa que se declarar indígena ou índia. [...]",
      originalLang: "pt",
      translation:
        "Colour or race (Question 10)\nThe colour or race of the residents must be determined by the person interviewed, without any influence from the interviewer, even if the interviewer disagrees with the information declared. [...]\nRead the colour or race options to the person interviewed and mark the one declared:\n1. White | For the person who declares themself white.\n2. Black | For the person who declares themself black.\n3. Yellow | For the person who declares themself of yellow colour (of \"oriental\" origin: Japanese, Chinese, Korean etc.).\n4. Brown | For the person who declares themself brown.\n5. Indigenous | For the person who declares themself indigenous or \"índia\". [...]",
      provenance: {
        creator:
          "Instituto Brasileiro de Geografia e Estatística (IBGE), Diretoria de Pesquisas, Coordenação de Trabalho e Rendimento",
        title: "Pesquisa Nacional por Amostra de Domicílios Contínua: Manual básico da entrevista (August 2018 edition)",
        titleLang: "pt",
        holder: "IBGE Biblioteca (digital library of the Instituto Brasileiro de Geografia e Estatística)",
        reference: "IBGE digital library file doc5609.pdf; passage on page 61. No other reference number stated.",
        rights:
          "The PDF carries the notice \"©Projeto gráfico e editoração: DPE/GPO/GEPES, IBGE, 2018.\" No other rights statement seen; check before reuse.",
        alterations: "Page 61 of the PDF rendered to an image 1600 pixels wide; not otherwise altered.",
      },
      contentNote: null,
      annotations: [
        {
          id: "sao-paulo-present-instrument-annotation-1",
          text: "The census planned for 2020 was not taken that year. IBGE's 2020 management report (Relatório de Gestão 2020, listed in the bibliography) records that in mid-March its board decided to postpone the Demographic Census to 2021. The continuous household survey (PNAD Contínua) went on by telephone from 17 March 2020, according to IBGE's note of 6 August 2020. IBGE's survey pages as archived in 2020 linked a complete questionnaire headed 'Questionário Completo 13/02/2017' ('Complete questionnaire 13/02/2017') and a basic questionnaire headed 'Questionário Básico para à Internet - 21 03 2018' ('Basic questionnaire for the internet - 21 03 2018'). Both ask 'Cor ou raça' with these five options at each of the five interviews, and the first also records who gave the information. A later IBGE file headed '2018 (1 Trimestre) – ATUAL' ('2018 (first quarter) – current'), first archived in July 2023, shows the same question. IBGE's dictionary of the 2020 fifth-visit microdata lists a sixth value for this question, 'Ignorado' ('unknown'). No document found says how an answer comes to be recorded so. IBGE's technical note 04/2022 says the 2020 figures on residents' general characteristics came from fifth-visit interviews and that collection was entirely by telephone from March 2020. IBGE's note on the April 2020 collection adds that there was no time to adjust the questionnaire when collection moved to telephone in March 2020. The same note says the survey was designed to be collected face to face, and that there was even a guideline that it not be done by telephone. IBGE's technical notes on the survey of 28 May, 6 August and 31 August 2020, and its note announcing figures on the work of children and adolescents, do not mention the colour or race question.",
        },
        {
          id: "sao-paulo-present-instrument-annotation-2",
          text: "This August 2018 edition is the latest edition from before 2020 found in IBGE's library. No edition dated between August 2018 and June 2022 was found there. IBGE's survey page, as archived through 2020, listed the October 2016 edition as the interview manual, and it linked this August 2018 edition by May 2021. The earliest archived copy of the 2018 edition found is from 10 July 2021. The two editions give the same instruction on colour or race, except that only the 2018 edition adds the note on 'Amarela'. No IBGE instructions for telephone interviews were found, and the edition interviewers used in 2020 is not confirmed. In the transcription, a vertical bar marks the break between the option and description columns of the manual's table.",
        },
      ],
      gapNote: null,
    },
    basis: {
      quote:
        "\"A cor ou raça dos moradores deve ser determinada pelo próprio entrevistado, sem qualquer influência do entrevistador, mesmo que este discorde das informações declaradas.\"",
      citation:
        manual2018 + ", 61, " + manual2018Url + ", " + accessed + " " + manual2016 + ", 53, " + manual2016Url + ", " + accessed2016,
      explanation:
        "IBGE's continuous household survey asks for colour or race as a declaration. IBGE's 2016 and 2018 manuals for interviewers say to read out five options and mark the one declared, without influencing the answer even when the interviewer disagrees. In both editions each option is defined by what the person declares. Only 'Amarela' carries a note on origin, and 'Indígena' has a note that it applies on and off indigenous lands. Both editions also have the interviewer record whether the answers came from the person, another resident or a non-resident, so one member of a household may still answer for another.",
      originalLang: "pt",
      quoteTranslation:
        "\"The colour or race of the residents must be determined by the person interviewed, without any influence from the interviewer, even if the interviewer disagrees with the information declared.\"",
      cardFactsUsed: ["fact-2"],
    },
    outcome: {
      level: "moderate",
      text:
        "Under IBGE's 2016 and 2018 manuals, the procedure is fixed. The answer belongs to whoever is interviewed, whether the person, another resident or a non-resident informant. The person's own description is only the starting point. When asked, the person says 'mixed', but this is not one of the five options. Under the manuals' instructions, the respondent must choose 'Branca', 'Preta', 'Amarela', 'Parda' or 'Indígena' for the answer to be recorded. Neither manual gives a rule for an answer outside the five options, and neither lets the interviewer choose. The June 2022 edition adds such a rule, under which the interviewer rereads the options and asks the person to choose. The other three facts on the card play no part. Apart from a note on origin under 'Amarela', the instruction asks for no ancestry, standing among neighbours or documents.",
      confidence:
        "Moderate. The procedure is stated plainly, but which of the five options the person would choose cannot be read from the card. Which edition of the manual governed interviews in 2020 was not confirmed, and the card does not say who would answer.",
      citation:
        manual2018 +
        ", 61–62, " +
        manual2018Url +
        ", " +
        accessed +
        " " +
        manual2016 +
        ", 53, " +
        manual2016Url +
        ", " +
        accessed2016 +
        " For the later rule: the same manual, June 2022 edition, 63–64, https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5642.pdf, " +
        accessed,
    },
    reflection:
      "In 1950 the official question in São Paulo was answered with a word supplied by a declarant, often the head of the family. By 2020, as IBGE's 2016 and 2018 manuals describe it, the answer was a choice among five read-out options, made by the person or another informant. At both dates the state asked for a declaration rather than evidence. Apart from the rule on 'Amarela', neither instruction asks about ancestry, neighbours or papers, so the other three facts on the card stay outside the record. The two dates differ in where the sorting happens. In 1950 a coder matched the written word (it could be, for instance, 'Mestiço') against a numbered list after the interview. As the manuals describe it, in 2020 the sorting happens during the interview itself, because whoever answers is to fit 'mixed' into one of the five listed categories.",
  },
};

// The sources of the bibliography (pages.ts, ending.bibliography) again, in APA 7th edition form.
// The Chicago citations and bibliography stay the citations of record: each entry here restates
// one bibliography entry and adds no fact. key is the first web address of that bibliography
// entry; group is the bibliography's group it sits in. An entry is written in runs: plain text, or
// a run in italics (titles of standalone works) and, for a Portuguese title, with its language.
// lead is the author (or, with no author, what stands in the author's place); date is APA's date
// element, given only where APA puts one (a year of null prints "n.d."; detail is the month and
// day); after is the rest. The letters that tell apart one author's works of the same year
// (2020a, n.d.-b) are worked out from the whole list (components/ending/apa.ts), never written here.
// named: where a chapter names the source without its address, the chapter's own words for it, so
// the source is listed on that chapter's page too.

export type Run = string | { text: string; italic?: boolean; lang?: string };

export type ApaGroup = "Louisiana" | "São Paulo" | "Johannesburg" | "Tobique";

export interface ApaSource {
  key: string;
  group: ApaGroup;
  lead: Run[];
  date?: { year: number | null; detail?: string };
  after: Run[];
  named?: string[];
}

const it = (text: string): Run => ({ text, italic: true });
const itPt = (text: string): Run => ({ text, italic: true, lang: "pt" });
const retrieved = (date: string, url: string) => `Retrieved ${date}, from ${url}`;

const IBGE = "Instituto Brasileiro de Geografia e Estatística.";
const PNAD = "Pesquisa Nacional por Amostra de Domicílios Contínua";
const PNAD_EN = "Continuous National Household Sample Survey";
const TCPS_AUTHORS =
  "Canadian Institutes of Health Research, Natural Sciences and Engineering Research Council of Canada, & Social Sciences and Humanities Research Council of Canada.";
const TCPS = "Tri-Council Policy Statement: Ethical conduct for research involving humans – TCPS 2 (2022)";
const QUEENS_PRINTER = "Queen’s Printer and Controller of Stationery.";

export const apaSources: readonly ApaSource[] = [
  // Louisiana
  {
    key: "https://lil.law.harvard.edu/blog/2024/03/26/transitions-for-the-caselaw-access-project",
    group: "Louisiana",
    lead: ["Harvard Law School Library Innovation Lab."],
    date: { year: null },
    after: [it("Transitions for the Caselaw Access Project"), ". https://lil.law.harvard.edu/blog/2024/03/26/transitions-for-the-caselaw-access-project"],
  },
  {
    key: "https://usa.ipums.org/usa/voliii/inst1930.shtml",
    group: "Louisiana",
    lead: ["IPUMS USA."],
    date: { year: null },
    after: [it("1930 census: Enumerator instructions"), ". https://usa.ipums.org/usa/voliii/inst1930.shtml"],
  },
  {
    key: "https://static.case.law/la/126.pdf",
    group: "Louisiana",
    lead: [it("Louisiana Reports"), " (Vol. 126)."],
    date: { year: 1911 },
    after: ["West Publishing Company. Caselaw Access Project volume scan. https://static.case.law/la/126.pdf"],
  },
  {
    key: "https://static.case.law/so2d/32/html/0467-01.html",
    group: "Louisiana",
    lead: ["Ryan v. Barthelmy, 32 So. 2d 467 (La. Ct. App. 1947). https://static.case.law/so2d/32/html/0467-01.html"],
    after: [],
    named: ["Ryan v. Barthelmy"],
  },
  {
    key: "https://static.case.law/la/126/html/0299-01.html",
    group: "Louisiana",
    lead: ["State v. Treadaway et al., 126 La. 300, 52 So. 500 (La. 1910). https://static.case.law/la/126/html/0299-01.html"],
    after: [],
    named: ["State v. Treadaway"],
  },
  {
    key: "https://static.case.law/la/191/html/0209-01.html",
    group: "Louisiana",
    lead: ["Sunseri v. Cassagne, 191 La. 209, 185 So. 1 (La. 1938). https://static.case.law/la/191/html/0209-01.html"],
    after: [],
    named: ["Sunseri v. Cassagne"],
  },
  {
    key: "https://www.census.gov/topics/population/race/about.html",
    group: "Louisiana",
    lead: ["U.S. Census Bureau."],
    date: { year: 2026, detail: "April 2" },
    after: [it("About the topic of race"), ". " + retrieved("November 26, 2026", "https://www.census.gov/topics/population/race/about.html")],
  },
  {
    key: "https://www2.census.gov/programs-surveys/decennial/2020/technical-documentation/questionnaires-and-instructions/questionnaires/2020-informational-questionnaire-english_DI-Q1.pdf",
    group: "Louisiana",
    lead: ["U.S. Census Bureau."],
    date: { year: null },
    after: [
      it("2020 Census informational questionnaire"),
      " (Form DI-Q1, 05-31-2019). https://www2.census.gov/programs-surveys/decennial/2020/technical-documentation/questionnaires-and-instructions/questionnaires/2020-informational-questionnaire-english_DI-Q1.pdf",
    ],
  },
  {
    key: "https://www2.census.gov/programs-surveys/decennial/2020/technical-documentation/complete-tech-docs/summary-file/2020Census_PL94_171Redistricting_StatesTechDoc_English.pdf",
    group: "Louisiana",
    lead: ["U.S. Census Bureau."],
    date: { year: 2021, detail: "June" },
    after: [
      it("2020 Census state redistricting data (Public Law 94-171) summary file: Technical documentation"),
      ". https://www2.census.gov/programs-surveys/decennial/2020/technical-documentation/complete-tech-docs/summary-file/2020Census_PL94_171Redistricting_StatesTechDoc_English.pdf",
    ],
  },
  {
    key: "https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1930instructions.pdf",
    group: "Louisiana",
    lead: ["U.S. Department of Commerce, Bureau of the Census."],
    date: { year: 1930 },
    after: [
      it("Fifteenth Census: Instructions to enumerators, population and agriculture"),
      " (Form 15-100). Government Printing Office. https://www.census.gov/content/dam/Census/programs-surveys/decennial/technical-documentation/questionnaires/1930instructions.pdf",
    ],
  },
  {
    key: "https://catalog.archives.gov/id/23940497",
    group: "Louisiana",
    lead: ["U.S. National Archives and Records Administration."],
    date: { year: null },
    after: [
      it("Louisiana - Shreveport"),
      " (National Archives Identifier 23940497) [Photograph]. " + retrieved("November 29, 2026", "https://catalog.archives.gov/id/23940497"),
    ],
  },

  // São Paulo
  {
    key: "https://www.flickr.com/photos/arquivonacionalbrasil/29962135408/",
    group: "São Paulo",
    lead: ["Arquivo Nacional (Brazil)."],
    date: { year: 1958, detail: "August" },
    after: [
      itPt("Catedral da Sé, SP"),
      " [Sé Cathedral, SP] [Photograph]. Flickr. " + retrieved("November 29, 2026", "https://www.flickr.com/photos/arquivonacionalbrasil/29962135408/"),
    ],
  },
  {
    key: "https://commons.wikimedia.org/wiki/File:Catedral_Metropolitana_de_S%C3%A3o_Paulo,_Fundo_Correio_da_Manh%C3%A3.tif",
    group: "São Paulo",
    lead: ["Arquivo Nacional (Brazil)."],
    date: { year: null },
    after: [
      itPt("Catedral Metropolitana de São Paulo"),
      " [Metropolitan Cathedral of São Paulo] [Photograph]. Wikimedia Commons. " +
        retrieved("November 29, 2026", "https://commons.wikimedia.org/wiki/File:Catedral_Metropolitana_de_S%C3%A3o_Paulo,_Fundo_Correio_da_Manh%C3%A3.tif"),
    ],
  },
  {
    key: "https://www.gov.br/arquivonacional/pt-br/servicos/acervos/copy_of_acervos-mais-consultados/correio-da-manha",
    group: "São Paulo",
    lead: ["Arquivo Nacional (Brazil)."],
    date: { year: null },
    after: [
      itPt("Correio da Manhã"),
      " [Morning Mail]. " +
        retrieved("November 30, 2026", "https://www.gov.br/arquivonacional/pt-br/servicos/acervos/copy_of_acervos-mais-consultados/correio-da-manha"),
    ],
  },
  {
    key: "https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Anual/Microdados/Visita/Visita_5/Documentacao/dicionario_PNADC_microdados_2020_visita5_20220224.xls",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: null },
    after: [
      itPt(
        "Dicionário das variáveis da PNAD contínua – 5ª visita com parte de características gerais dos moradores e rendimentos de outras fontes – 2020",
      ),
      " [Dictionary of the variables of the PNAD Contínua – 5th visit, with the part on residents’ general characteristics and income from other sources – 2020] [Data dictionary]. https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Anual/Microdados/Visita/Visita_5/Documentacao/dicionario_PNADC_microdados_2020_visita5_20220224.xls",
    ],
    named: ["dictionary of the 2020 fifth-visit microdata"],
  },
  {
    key: "https://web.archive.org/web/20200605165827/https://www.ibge.gov.br/estatisticas/sociais/trabalho/9171-pesquisa-nacional-por-amostra-de-domicilios-continua-mensal.html",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: null },
    after: [
      itPt(`${PNAD} - PNAD Contínua`),
      ` [${PNAD_EN} – PNAD Contínua] [Survey page, copy archived by the Internet Archive on June 5, 2020]. https://web.archive.org/web/20200605165827/https://www.ibge.gov.br/estatisticas/sociais/trabalho/9171-pesquisa-nacional-por-amostra-de-domicilios-continua-mensal.html`,
    ],
    named: ["survey page, as archived through 2020", "survey pages as archived in 2020"],
  },
  {
    key: "https://web.archive.org/web/20201110051418/https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: null },
    after: [
      itPt(`${PNAD} - PNAD Contínua`),
      ` [${PNAD_EN} – PNAD Contínua] [Quarterly survey page, copy archived by the Internet Archive on November 10, 2020]. https://web.archive.org/web/20201110051418/https://www.ibge.gov.br/estatisticas/sociais/trabalho/17270-pnad-continua.html`,
    ],
    named: ["survey pages as archived in 2020"],
  },
  {
    key: "https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Nota_Tecnica/NotaTecnica_Calendario_Agosto_2020.pdf",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: 2020, detail: "August 6" },
    after: [
      itPt(`${PNAD}: Nota técnica – Alteração no Calendário de Divulgação da PNAD Contínua em função da pandemia da COVID 19`),
      ` [${PNAD_EN}: Technical note – Change to the PNAD Contínua release calendar because of the COVID 19 pandemic]. https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Nota_Tecnica/NotaTecnica_Calendario_Agosto_2020.pdf`,
    ],
    named: ["note of 6 August 2020", "notes on the survey of 28 May, 6 August and 31 August 2020"],
  },
  {
    key: "https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Nota_Tecnica/NotaTecnica_Coleta_da_PNAD_Continua_Abril_2020.pdf",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: 2020, detail: "May 28" },
    after: [
      itPt(`${PNAD}: Nota técnica – Informações referentes à coleta do mês de abril de 2020`),
      ` [${PNAD_EN}: Technical note – Information on the collection for the month of April 2020]. https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Nota_Tecnica/NotaTecnica_Coleta_da_PNAD_Continua_Abril_2020.pdf`,
    ],
    named: ["note on the April 2020 collection", "notes on the survey of 28 May, 6 August and 31 August 2020"],
  },
  {
    key: "https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Nota_Tecnica/Nota_Tecnica_Divulgacao_2Tri2020_Agosto_2020.pdf",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: 2020, detail: "August 31" },
    after: [
      itPt(`${PNAD}: Nota técnica – Informações referentes à divulgação dos dados do 2o trimestre de 2020`),
      ` [${PNAD_EN}: Technical note – Information on the release of the data for the 2nd quarter of 2020]. https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Nota_Tecnica/Nota_Tecnica_Divulgacao_2Tri2020_Agosto_2020.pdf`,
    ],
    named: ["notes on the survey of 28 May, 6 August and 31 August 2020"],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/livros/liv101961.pdf",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: 2022, detail: "July 22" },
    after: [
      itPt(`${PNAD}: Nota técnica 04/2022, Sobre as Características gerais dos moradores em 2020 e 2021`),
      ` [${PNAD_EN}: Technical note 04/2022, On the general characteristics of residents in 2020 and 2021]. https://biblioteca.ibge.gov.br/visualizacao/livros/liv101961.pdf`,
    ],
    named: ["technical note 04/2022"],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5676.pdf",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: null },
    after: [
      itPt(`${PNAD}: Núcleo Básico 2018 (1 Trimestre) – ATUAL`),
      ` [${PNAD_EN}: Basic core 2018 (first quarter) – current] [Questionnaire, first archived by the Internet Archive on July 31, 2023]. https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5676.pdf`,
    ],
    named: ["2018 (1 Trimestre) – ATUAL"],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5527.pdf",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: null },
    after: [
      itPt(`${PNAD}: Questionário Básico para à Internet - 21 03 2018`),
      ` [${PNAD_EN}: Basic questionnaire for the internet - 21 03 2018] [Questionnaire]. https://web.archive.org/web/20200717004823/https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5527.pdf`,
    ],
    named: ["Questionário Básico para à Internet - 21 03 2018"],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5360.pdf",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: null },
    after: [
      itPt(`${PNAD}: Questionário Completo 13/02/2017`),
      ` [${PNAD_EN}: Complete questionnaire 13/02/2017] [Questionnaire]. https://web.archive.org/web/20200717071806/https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5360.pdf`,
    ],
    named: ["Questionário Completo 13/02/2017"],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/periodicos/223/relatorio_gestao_2020.pdf",
    group: "São Paulo",
    lead: [IBGE],
    date: { year: null },
    after: [itPt("Relatório de Gestão 2020"), " [2020 management report]. https://biblioteca.ibge.gov.br/visualizacao/periodicos/223/relatorio_gestao_2020.pdf"],
    named: ["Relatório de Gestão 2020"],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc46.pdf",
    group: "São Paulo",
    lead: ["Instituto Brasileiro de Geografia e Estatística, Conselho Nacional de Estatística, Serviço Nacional de Recenseamento."],
    date: { year: null },
    after: [
      itPt("Censo demográfico: Instruções ao recenseador"),
      " (C. D. 1.30) [Demographic census: Instructions to the enumerator]. ",
      { text: "Recenseamento Geral de 1950", lang: "pt" },
      " [General Census of 1950]. https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc46.pdf",
    ],
  },
  {
    key: "https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Nota_Tecnica/Nota_Tecnica_Divulgacao_Trabalho_Criancas_e_Adolescentes_2020_11_17.pdf",
    group: "São Paulo",
    lead: ["Instituto Brasileiro de Geografia e Estatística, Diretoria de Pesquisas."],
    date: { year: null },
    after: [
      itPt(`${PNAD}: Nota técnica – Divulgação de informações sobre trabalho das crianças e adolescentes no Brasil`),
      ` [${PNAD_EN}: Technical note – Release of information on the work of children and adolescents in Brazil]. https://ftp.ibge.gov.br/Trabalho_e_Rendimento/Pesquisa_Nacional_por_Amostra_de_Domicilios_continua/Nota_Tecnica/Nota_Tecnica_Divulgacao_Trabalho_Criancas_e_Adolescentes_2020_11_17.pdf`,
    ],
    named: ["note announcing figures on the work of children and adolescents"],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5361.pdf",
    group: "São Paulo",
    lead: ["Instituto Brasileiro de Geografia e Estatística, Diretoria de Pesquisas, Coordenação de Trabalho e Rendimento."],
    date: { year: 2016, detail: "October" },
    after: [
      itPt(`${PNAD}: Manual básico da entrevista`),
      ` [${PNAD_EN}: Basic interview manual]. https://web.archive.org/web/20200717004745/https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5361.pdf`,
    ],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5609.pdf",
    group: "São Paulo",
    lead: ["Instituto Brasileiro de Geografia e Estatística, Diretoria de Pesquisas, Coordenação de Trabalho e Rendimento."],
    date: { year: 2018, detail: "August" },
    after: [
      itPt(`${PNAD}: Manual básico da entrevista`),
      ` [${PNAD_EN}: Basic interview manual]. https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5609.pdf`,
    ],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5642.pdf",
    group: "São Paulo",
    lead: ["Instituto Brasileiro de Geografia e Estatística, Diretoria de Pesquisas, Coordenação de Pesquisas por Amostra de Domicílios."],
    date: { year: 2022, detail: "June" },
    after: [
      itPt(`${PNAD}: Manual básico da entrevista`),
      ` [${PNAD_EN}: Basic interview manual]. https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5642.pdf`,
    ],
  },
  {
    key: "https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc48.pdf",
    group: "São Paulo",
    lead: ["Serviço Nacional de Recenseamento, Divisão Técnica."],
    date: { year: null },
    after: [
      itPt("Censo demográfico 1950: Código para uso do codificador"),
      " [1950 demographic census: Code for the coder’s use]. https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc48.pdf",
    ],
  },

  // Johannesburg
  {
    key: "https://commons.wikimedia.org/wiki/File:Photo_Aerial_view_of_Joannesburg_1954_-_Touring_Club_Italiano_BBs_232.jpg",
    group: "Johannesburg",
    lead: ["Archivio Storico del Touring Club Italiano."],
    date: { year: 1954 },
    after: [
      it("Aerial view of Johannesburg"),
      " [Photograph]. Wikimedia Commons. " +
        retrieved("November 29, 2026", "https://commons.wikimedia.org/wiki/File:Photo_Aerial_view_of_Joannesburg_1954_-_Touring_Club_Italiano_BBs_232.jpg"),
    ],
  },
  {
    key: "https://www.gov.za/sites/default/files/gcis_document/201409/a55-98ocr.pdf",
    group: "Johannesburg",
    lead: ["Employment Equity Act, No. 55 of 1998 (Republic of South Africa). Government Gazette No. 19370, 19 October 1998. https://www.gov.za/sites/default/files/gcis_document/201409/a55-98ocr.pdf"],
    after: [],
    named: ["Employment Equity Act, No. 55 of 1998"],
  },
  {
    key: "https://www.gov.za/sites/default/files/gcis_document/201409/37238act47of2013employequity.pdf",
    group: "Johannesburg",
    lead: [
      "Employment Equity Amendment Act, No. 47 of 2013 (Republic of South Africa). Government Gazette No. 37238, 16 January 2014. https://www.gov.za/sites/default/files/gcis_document/201409/37238act47of2013employequity.pdf",
    ],
    after: [],
    named: ["Employment Equity Amendment Act, No. 47 of 2013"],
  },
  {
    key: "https://www.gov.za/sites/default/files/gcis_document/201505/act-114-1991.pdf",
    group: "Johannesburg",
    lead: [
      "Population Registration Act Repeal Act, No. 114 of 1991 (Republic of South Africa). Government Gazette No. 13342, 28 June 1991. https://www.gov.za/sites/default/files/gcis_document/201505/act-114-1991.pdf",
    ],
    after: [],
    named: ["Act No. 114 of 1991"],
  },
  {
    key: "https://www.gov.za/sites/default/files/gcis_document/201409/37873rg10241gon595.pdf",
    group: "Johannesburg",
    lead: [
      "Employment Equity Regulations, 2014 (South Africa, Department of Labour). Government Notice No. R. 595. Government Gazette No. 37873, 1 August 2014. https://www.gov.za/sites/default/files/gcis_document/201409/37873rg10241gon595.pdf",
    ],
    after: [],
  },
  {
    key: "https://www.gov.za/terms-and-conditions-use-0",
    group: "Johannesburg",
    lead: ["South African Government."],
    date: { year: null },
    after: [it("Terms and conditions of use"), ". " + retrieved("November 29, 2026", "https://www.gov.za/terms-and-conditions-use-0")],
  },
  {
    key: "https://www.sahistory.org.za/policy",
    group: "Johannesburg",
    lead: ["South African History Online."],
    date: { year: null },
    after: [it("Copyright, disclaimer & privacy policy"), ". " + retrieved("November 29, 2026", "https://www.sahistory.org.za/policy")],
  },
  {
    key: "https://sahistory.org.za/sites/default/files/archive-files3/leg19500707.028.020.041.pdf",
    group: "Johannesburg",
    lead: [
      "Group Areas Act, No. 41 of 1950 (Union of South Africa). South African History Online. https://sahistory.org.za/sites/default/files/archive-files3/leg19500707.028.020.041.pdf",
    ],
    after: [],
  },
  {
    key: "https://archive.gazettes.africa/archive/za/1952/za-government-gazette-dated-1952-07-11-no-4888.pdf",
    group: "Johannesburg",
    lead: [
      "Group Areas Amendment Act, No. 65 of 1952 (Union of South Africa). Union Gazette Extraordinary No. 4888, 11 July 1952, Government Notice No. 1597, p. 35 (section 2). https://archive.gazettes.africa/archive/za/1952/za-government-gazette-dated-1952-07-11-no-4888.pdf",
    ],
    after: [],
    named: ["Group Areas Amendment Act, No. 65 of 1952"],
  },
  {
    key: "https://archive.gazettes.africa/archive/za/1955/za-government-gazette-dated-1955-03-25-no-5441.pdf",
    group: "Johannesburg",
    lead: [
      "Group Areas Amendment Act, No. 6 of 1955 (Union of South Africa). Union Gazette Extraordinary No. 5441, 25 March 1955, Government Notice No. 666, pp. 2–4. https://archive.gazettes.africa/archive/za/1955/za-government-gazette-dated-1955-03-25-no-5441.pdf",
    ],
    after: [],
    named: ["Group Areas Amendment Act, No. 6 of 1955"],
  },
  {
    key: "https://www.lac.org.na/laws/GGsa/sagg5512.pdf",
    group: "Johannesburg",
    lead: [
      "Group Areas Further Amendment Act, No. 68 of 1955 (Union of South Africa). Union Gazette Extraordinary, 6 July 1955. Reproduced by Sabinet Online. https://www.lac.org.na/laws/GGsa/sagg5512.pdf",
    ],
    after: [],
    named: ["Group Areas Further Amendment Act, No. 68 of 1955"],
  },
  {
    key: "https://www.sahistory.org.za/sites/default/files/archive-files2/leg19500707.028.020.030.pdf",
    group: "Johannesburg",
    lead: [
      "Population Registration Act, No. 30 of 1950 (Union of South Africa). South African History Online. https://www.sahistory.org.za/sites/default/files/archive-files2/leg19500707.028.020.030.pdf",
    ],
    after: [],
  },
  {
    key: "https://commons.wikimedia.org/wiki/File:Population_Registration_Act_1950.pdf",
    group: "Johannesburg",
    lead: ["Wikimedia Commons."],
    date: { year: null },
    after: [
      it("Population Registration Act 1950.pdf"),
      " [From the Statutes of the Union of South Africa, 1950]. " +
        retrieved("November 29, 2026", "https://commons.wikimedia.org/wiki/File:Population_Registration_Act_1950.pdf"),
    ],
  },

  // Tobique
  {
    key: "https://archive.org/details/actsofparl1956v01cana",
    group: "Tobique",
    lead: ["Canada."],
    date: { year: 1956 },
    after: [
      "An Act to amend the Indian Act (Chapter 40, assented to 14 August 1956). In ",
      it("Acts of the Parliament of Canada, 1956 (4-5 Elizabeth II): Part I, Public General Acts"),
      " (pp. 285–294). " + QUEENS_PRINTER + " Internet Archive. https://archive.org/details/actsofparl1956v01cana",
    ],
  },
  {
    key: "https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/aboriginaldocs/stat/pdf/1956au14.PDF",
    group: "Tobique",
    lead: [
      "An Act to amend the Indian Act, S.C. 1956, c. 40 (Canada). Electronic transcription. Library and Archives Canada, archived web content. https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/aboriginaldocs/stat/pdf/1956au14.PDF",
    ],
    after: [],
  },
  {
    key: "https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/aboriginaldocs/stat/html/1951.htm",
    group: "Tobique",
    lead: [
      "Indian Act, R.S.C. 1952, c. 149 (Canada). Electronic transcription. Library and Archives Canada, archived web content. https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/aboriginaldocs/stat/html/1951.htm",
    ],
    after: [],
  },
  {
    key: "https://laws-lois.justice.gc.ca/eng/acts/I-5/20190815/P1TT3xt3.html",
    group: "Tobique",
    lead: [
      "Indian Act, R.S.C. 1985, c. I-5 (Canada). Version of document from 2019-08-15 to 2026-11-12. Justice Laws Website. https://laws-lois.justice.gc.ca/eng/acts/I-5/20190815/P1TT3xt3.html",
    ],
    after: [],
  },
  {
    key: "https://archive.org/details/revised-statutes-of-canada-1952-volume-3",
    group: "Tobique",
    lead: ["Canada."],
    date: { year: 1952 },
    after: [
      "Indian Act (Chapter 149). In ",
      it("The Revised Statutes of Canada, 1952"),
      " (Vol. III, pp. 3349–3354 [sections 1 to 12] and 3387–3389 [sections 108 to 110]). " +
        QUEENS_PRINTER +
        " Internet Archive. https://archive.org/details/revised-statutes-of-canada-1952-volume-3",
    ],
  },
  {
    key: "https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter2-chapitre2.html",
    group: "Tobique",
    lead: [TCPS_AUTHORS],
    date: { year: 2022 },
    after: ["Chapter 2: Scope and approach. In ", it(TCPS), ". https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter2-chapitre2.html"],
  },
  {
    key: "https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter9-chapitre9.html",
    group: "Tobique",
    lead: [TCPS_AUTHORS],
    date: { year: 2022 },
    after: [
      "Chapter 9: Research involving the First Nations, Inuit, and Métis Peoples of Canada. In ",
      it(TCPS),
      ". https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter9-chapitre9.html",
    ],
  },
  {
    key: "https://laws-lois.justice.gc.ca/eng/FAQ/",
    group: "Tobique",
    lead: ["Department of Justice Canada."],
    date: { year: null },
    after: [it("Frequently asked questions"), ". Justice Laws Website. " + retrieved("November 26, 2026", "https://laws-lois.justice.gc.ca/eng/FAQ/")],
  },
  {
    key: "https://fnigc.ca/ocap-training/",
    group: "Tobique",
    lead: ["First Nations Information Governance Centre."],
    date: { year: null },
    after: [it("The First Nations principles of OCAP®"), ". https://web.archive.org/web/20261124175616/https://fnigc.ca/ocap-training/"],
  },
  {
    key: "https://tobiquefirstnation.ca/",
    group: "Tobique",
    lead: ["Tobique First Nation."],
    date: { year: null },
    after: ["[Home page]. " + retrieved("November 26, 2026", "https://tobiquefirstnation.ca/")],
    named: ["the name the community gives itself on its website"],
  },
  {
    key: "https://tobiquefirstnation.ca/policies/",
    group: "Tobique",
    lead: ["Tobique First Nation."],
    date: { year: null },
    after: [it("Policies"), ". " + retrieved("November 30, 2026", "https://tobiquefirstnation.ca/policies/")],
  },
  {
    key: "https://digitallibrary.un.org/record/24432/files/A_36_40-EN.pdf",
    group: "Tobique",
    lead: ["United Nations Human Rights Committee."],
    date: { year: 1981, detail: "July 30" },
    after: [
      "Sandra Lovelace v. Canada, Communication No. R.6/24. Official Records of the General Assembly, Thirty-sixth Session, Supplement No. 40 (U.N. Doc. A/36/40), annex XVIII, pp. 166–175. https://digitallibrary.un.org/record/24432/files/A_36_40-EN.pdf",
    ],
    named: ["Lovelace v. Canada"],
  },
];

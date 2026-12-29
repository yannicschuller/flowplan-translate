// The glossary's first entries (migration 2): Flowplan's core terms as the
// existing catalogues (flowplan/locales/fr.json, zh.json) render them, with
// the German term as a note. Reviewers maintain the glossary afterwards.
// Russian came later (migration 4, RU_TERMS below), Polish after it
// (migration 5, PL_TERMS below), European Portuguese (migration 6,
// PT_TERMS below), Traditional Chinese (migration 7, ZH_HANT_TERMS below),
// Spanish (migration 8, ES_TERMS below), Hindi (migration 10, HI_TERMS
// below), Brazilian Portuguese (migration 11, PT_BR_TERMS below), Korean last
// (migration 12, KO_TERMS below).
const TERMS: [term: string, de: string, fr: string, zh: string][] = [
  ["Workspace", "Arbeitsbereich", "Espace de travail", "工作区"],
  ["Database", "Datenbank", "Base de données", "数据库"],
  ["Whiteboard", "Whiteboard", "Tableau blanc", "白板"],
  ["Journal", "Tagebuch", "Journal", "日记"],
  ["Page", "Seite", "Page", "页面"],
  ["Block", "Block", "Bloc", "区块"],
  ["Template", "Vorlage", "Modèle", "模板"],
  ["Record", "Eintrag", "Enregistrement", "记录"],
  ["Space", "Bereich", "Espace", "空间"],
  ["Workflow", "Workflow", "Workflow", "工作流"],
  ["Task", "Aufgabe", "Tâche", "任务"],
  ["Inbox", "Eingang", "Boîte de réception", "收件箱"],
  ["Dashboard", "Dashboard", "Tableau de bord", "仪表板"],
  ["View", "Ansicht", "Vue", "视图"],
  ["Property", "Eigenschaft", "Propriété", "属性"],
  ["Look", "Erscheinungsbild", "Apparence", "外观"],
  ["Marketplace", "Marketplace", "Marketplace", "市场"],
  ["Member", "Mitglied", "Membre", "成员"],
  ["Calendar", "Kalender", "Calendrier", "日历"],
  ["Tag", "Tag", "Étiquette", "标签"],
];

export const GLOSSARY_SEED = TERMS.flatMap(([term, de, fr, zh]) => [
  { lang: "fr", term, translation: fr, note: `Deutsch: ${de}` },
  { lang: "zh", term, translation: zh, note: `Deutsch: ${de}` },
]);

// Russian (migration 4): the same core terms in the usual Russian UI
// wording (Microsoft/Apple/Google terminology where there is one).
const RU_TERMS: Record<string, string> = {
  Workspace: "Рабочее пространство",
  Database: "База данных",
  Whiteboard: "Доска",
  Journal: "Дневник",
  Page: "Страница",
  Block: "Блок",
  Template: "Шаблон",
  Record: "Запись",
  Space: "Раздел",
  Workflow: "Рабочий процесс",
  Task: "Задача",
  Inbox: "Входящие",
  Dashboard: "Панель мониторинга",
  View: "Представление",
  Property: "Свойство",
  Look: "Внешний вид",
  Marketplace: "Маркетплейс",
  Member: "Участник",
  Calendar: "Календарь",
  Tag: "Тег",
};

export const GLOSSARY_SEED_RU = TERMS.map(([term, de]) => ({ lang: "ru", term, translation: RU_TERMS[term], note: `Deutsch: ${de}` }));

export const LANGUAGE_NOTES_SEED_RU = [
  {
    lang: "ru",
    note:
      "Formal address everywhere: «вы» (lowercase, as Apple, Google and Microsoft write it in their interfaces), never «ты»; imperatives in the formal form (Нажмите, Выберите). Quotes « », no space before : ; ! ?. There are no plural rules in the code: with a number, prefer forms that fit any count (e.g. «Записей: {0}»).",
  },
];

// Polish (migration 5): the same core terms as the contributed catalogue
// (flowplan/locales/pl.json) renders them where it uses them as nouns, and
// the usual Polish UI wording (Microsoft/Apple/Google) where the catalogue
// has a verb or a stray rendering (Record → Rekord, not "Nagraj"; View →
// Widok; Look → Wygląd; Marketplace kept as the name, not "Rynek").
const PL_TERMS: Record<string, string> = {
  Workspace: "Obszar roboczy",
  Database: "Baza danych",
  Whiteboard: "Tablica",
  Journal: "Dziennik",
  Page: "Strona",
  Block: "Blok",
  Template: "Szablon",
  Record: "Rekord",
  Space: "Przestrzeń",
  Workflow: "Przepływ pracy",
  Task: "Zadanie",
  Inbox: "Skrzynka odbiorcza",
  Dashboard: "Pulpit nawigacyjny",
  View: "Widok",
  Property: "Właściwość",
  Look: "Wygląd",
  Marketplace: "Marketplace",
  Member: "Członek",
  Calendar: "Kalendarz",
  Tag: "Tag",
};

export const GLOSSARY_SEED_PL = TERMS.map(([term, de]) => ({ lang: "pl", term, translation: PL_TERMS[term], note: `Deutsch: ${de}` }));

export const LANGUAGE_NOTES_SEED_PL = [
  {
    lang: "pl",
    note:
      "Informal address everywhere: „ty”, as the contributed catalogue does (Twój, Tobie – the pronouns capitalised as in Polish UIs), never the formal „Pan”/„Pani”; imperatives in the informal form (Kliknij, Wybierz). Polish quotes „…”, no space before : ; ! ?. Polish has several plural forms but there are no plural rules in the code: with a number, prefer forms that fit any count (e.g. „Rekordy: {0}”).",
  },
];

// European Portuguese (migration 6): the core terms as the contributed
// catalogue (flowplan/locales/pt.json, flowplan#566) renders them – pt-PT
// after the 1990 spelling agreement (Registo, Aspeto), "Base de dados",
// "Vista", "Painel"; Marketplace kept as the name.
const PT_TERMS: Record<string, string> = {
  Workspace: "Espaço de trabalho",
  Database: "Base de dados",
  Whiteboard: "Quadro branco",
  Journal: "Diário",
  Page: "Página",
  Block: "Bloco",
  Template: "Modelo",
  Record: "Registo",
  Space: "Espaço",
  Workflow: "Fluxo de trabalho",
  Task: "Tarefa",
  Inbox: "Caixa de entrada",
  Dashboard: "Painel",
  View: "Vista",
  Property: "Propriedade",
  Look: "Aspeto",
  Marketplace: "Marketplace",
  Member: "Membro",
  Calendar: "Calendário",
  Tag: "Etiqueta",
};

export const GLOSSARY_SEED_PT = TERMS.map(([term, de]) => ({ lang: "pt", term, translation: PT_TERMS[term], note: `Deutsch: ${de}` }));

export const LANGUAGE_NOTES_SEED_PT = [
  {
    lang: "pt",
    note:
      "European Portuguese (pt-PT, spelling after the 1990 agreement: ação, ativo, registo, aspeto), not Brazilian: definições (not configurações), ecrã (not tela), ficheiro (not arquivo), ligação (not link/conexão), utilizador (not usuário), guardar (not salvar). Polite address without “você”: the verb in the third person and “o seu/a sua” (Guarde as suas alterações), never “tu”. Platform terms as Apple and Google write them for Portugal (ecrã principal, Definições rápidas, Atividades em direto). Quotes “…” as in the catalogue. There are no plural rules in the code: with a number, prefer forms that fit any count (e.g. “Registos: {0}”).",
  },
];

// Traditional Chinese (migration 7, flowplan#1057): the same core terms in
// Traditional characters with Taiwan terminology, as Apple, Google and
// Microsoft write them for Taiwan – not the Simplified terms converted
// character by character (資料庫, not 數據庫; 範本, not 模板; 檢視, not 視圖;
// 收件匣, 行事曆, 市集).
const ZH_HANT_TERMS: Record<string, string> = {
  Workspace: "工作區",
  Database: "資料庫",
  Whiteboard: "白板",
  Journal: "日記",
  Page: "頁面",
  Block: "區塊",
  Template: "範本",
  Record: "記錄",
  Space: "空間",
  Workflow: "工作流程",
  Task: "任務",
  Inbox: "收件匣",
  Dashboard: "儀表板",
  View: "檢視",
  Property: "屬性",
  Look: "外觀",
  Marketplace: "市集",
  Member: "成員",
  Calendar: "行事曆",
  Tag: "標籤",
};

export const GLOSSARY_SEED_ZH_HANT = TERMS.map(([term, de]) => ({ lang: "zh-Hant", term, translation: ZH_HANT_TERMS[term], note: `Deutsch: ${de}` }));

export const LANGUAGE_NOTES_SEED_ZH_HANT = [
  {
    lang: "zh-Hant",
    note:
      "Traditional Chinese (zh-Hant) with Taiwan terminology (zh-TW), as Apple, Google and Microsoft write it for Taiwan: 設定, 檔案, 資料夾, 資料庫, 程式, 帳號, 行事曆, 範本, 檢視 – never Simplified characters, and not the Simplified terms converted character by character (not 設置, 文件, 數據庫, 視圖). Informal address «你», as the Simplified catalogue uses it, not «您». Full-width punctuation (，。：；？！); quotes 「」 (nested 『』). No spaces between Chinese characters; a space between Chinese and Latin words, numbers or placeholders. There are no plural rules in the code.",
  },
];

// Spanish (migration 8, flowplan#1244): the core terms in neutral Spanish
// that reads naturally in Spain and in Latin America – the words Apple,
// Google and Microsoft use in both ("Base de datos", "Plantilla", "Registro",
// "Vista", "Panel", "Apariencia"); Marketplace kept as the name.
const ES_TERMS: Record<string, string> = {
  Workspace: "Espacio de trabajo",
  Database: "Base de datos",
  Whiteboard: "Pizarra",
  Journal: "Diario",
  Page: "Página",
  Block: "Bloque",
  Template: "Plantilla",
  Record: "Registro",
  Space: "Espacio",
  Workflow: "Flujo de trabajo",
  Task: "Tarea",
  Inbox: "Bandeja de entrada",
  Dashboard: "Panel",
  View: "Vista",
  Property: "Propiedad",
  Look: "Apariencia",
  Marketplace: "Marketplace",
  Member: "Miembro",
  Calendar: "Calendario",
  Tag: "Etiqueta",
};

export const GLOSSARY_SEED_ES = TERMS.map(([term, de]) => ({ lang: "es", term, translation: ES_TERMS[term], note: `Deutsch: ${de}` }));

export const LANGUAGE_NOTES_SEED_ES = [
  {
    lang: "es",
    note:
      "Neutral Spanish that reads naturally in Spain and in Latin America: no regional words or slang, and where the two differ, the word both understand or the one Apple, Google and Microsoft use in both (archivo, not fichero; dispositivo instead of ordenador/computadora). Informal address with «tú» everywhere (Guarda tus cambios, Elige una vista), never «usted» and never «vos»; avoid the plural «vosotros»/«ustedes» – speak to the one person reading. Opening ¿ and ¡ before questions and exclamations. Quotes “…” as in the English source. There are no plural rules in the code: with a number, prefer forms that fit any count (e.g. «Registros: {0}»).",
  },
];

// Hindi (migration 10): the core terms in standard Hindi as Google's and
// Microsoft's Hindi interfaces render them – established English loanwords
// written in Devanagari (वर्कस्पेस, डेटाबेस, टेम्पलेट, डैशबोर्ड), Hindi words
// where they are the usual UI term (सदस्य, रूप-रंग).
const HI_TERMS: Record<string, string> = {
  Workspace: "वर्कस्पेस",
  Database: "डेटाबेस",
  Whiteboard: "व्हाइटबोर्ड",
  Journal: "जर्नल",
  Page: "पेज",
  Block: "ब्लॉक",
  Template: "टेम्पलेट",
  Record: "रिकॉर्ड",
  Space: "स्पेस",
  Workflow: "वर्कफ़्लो",
  Task: "टास्क",
  Inbox: "इनबॉक्स",
  Dashboard: "डैशबोर्ड",
  View: "व्यू",
  Property: "प्रॉपर्टी",
  Look: "रूप-रंग",
  Marketplace: "मार्केटप्लेस",
  Member: "सदस्य",
  Calendar: "कैलेंडर",
  Tag: "टैग",
};

export const GLOSSARY_SEED_HI = TERMS.map(([term, de]) => ({ lang: "hi", term, translation: HI_TERMS[term], note: `Deutsch: ${de}` }));

export const LANGUAGE_NOTES_SEED_HI = [
  {
    lang: "hi",
    note:
      "Standard Hindi in Devanagari, as Google's and Microsoft's Hindi interfaces write it: established English loanwords in Devanagari (डेटाबेस, टेम्पलेट, डैशबोर्ड, सेटिंग्स) rather than coined Sanskrit words, and no Latin-script Hindi (Hinglish). Polite address with «आप» everywhere (अपने बदलाव सेव करें, कोई व्यू चुनें), never «तुम» or «तू». The danda । ends a sentence instead of the full stop, but never inside numbers, versions, addresses or code (1.5, v2.0, flowplan.org stay as they are); ? and ! as in the source. Western digits (0–9), not Devanagari digits. There are no plural rules in the code: with a number, prefer forms that fit any count (e.g. «रिकॉर्ड: {0}»).",
  },
];

// Brazilian Portuguese (migration 11): the core terms as
// flowplan/locales/pt-BR.json renders them – the words Apple, Google and
// Microsoft use in Brazil ("Banco de dados", "Registro", "Visual") instead of
// the European ones above.
const PT_BR_TERMS: Record<string, string> = {
  Workspace: "Espaço de trabalho",
  Database: "Banco de dados",
  Whiteboard: "Quadro branco",
  Journal: "Diário",
  Page: "Página",
  Block: "Bloco",
  Template: "Modelo",
  Record: "Registro",
  Space: "Espaço",
  Workflow: "Fluxo de trabalho",
  Task: "Tarefa",
  Inbox: "Caixa de entrada",
  Dashboard: "Painel",
  View: "Visualização",
  Property: "Propriedade",
  Look: "Visual",
  Marketplace: "Marketplace",
  Member: "Membro",
  Calendar: "Calendário",
  Tag: "Etiqueta",
};

export const GLOSSARY_SEED_PT_BR = TERMS.map(([term, de]) => ({ lang: "pt-BR", term, translation: PT_BR_TERMS[term], note: `Deutsch: ${de}` }));

export const LANGUAGE_NOTES_SEED_PT_BR = [
  {
    lang: "pt-BR",
    note:
      "Brazilian Portuguese (pt-BR), not European: configurações (not definições), tela (not ecrã), arquivo (not ficheiro), link (not ligação), usuário (not utilizador), senha (not palavra-passe), salvar (not guardar), excluir (not eliminar), compartilhar (not partilhar), baixar (not transferir), celular (not telemóvel). Address with “você” and “seu/sua” (Salve suas alterações), never “tu”; ongoing actions in the gerund (Carregando…, not A carregar…). Platform terms as Apple, Google and Microsoft write them for Brazil (Tela de Início, Configurações rápidas, Atividades ao Vivo). Quotes “…” as in the catalogue. There are no plural rules in the code: with a number, prefer forms that fit any count (e.g. “Registros: {0}”).",
  },
];

// Korean (migration 12, flowplan#1919): the core terms as
// flowplan/locales/ko.json renders them.
const KO_TERMS: Record<string, string> = {
  Workspace: "워크스페이스",
  Database: "데이터베이스",
  Whiteboard: "화이트보드",
  Journal: "저널",
  Page: "페이지",
  Block: "블록",
  Template: "템플릿",
  Record: "레코드",
  Space: "스페이스",
  Workflow: "워크플로",
  Task: "작업",
  Inbox: "수신함",
  Dashboard: "대시보드",
  View: "보기",
  Property: "속성",
  Look: "스타일",
  Marketplace: "마켓플레이스",
  Member: "멤버",
  Calendar: "캘린더",
  Tag: "태그",
};

export const GLOSSARY_SEED_KO = TERMS.map(([term, de]) => ({ lang: "ko", term, translation: KO_TERMS[term], note: `Deutsch: ${de}` }));

export const LANGUAGE_NOTES_SEED_KO = [
  {
    lang: "ko",
    note:
      "Buttons, menu entries, tabs and headings as nouns without an ending (저장, 페이지 만들기). Messages in 합니다체 (저장했습니다.), instructions with -세요 (이름을 입력하세요.), questions with -할까요?. No 당신 or 귀하: leave the subject out. After a placeholder or a name the particle depends on an unknown last sound: word it without one (“{0} 삭제됨”) or write both, 을(를), 이(가). Counts with a counter: 페이지 {0}개, 사용자 {0}명. Quotes “ ”, ASCII punctuation, correct spacing (할 수 있습니다). reminder = 리마인더, notification = 알림.",
  },
];

export const LANGUAGE_NOTES_SEED = [
  {
    lang: "fr",
    note: "Use « vous » everywhere (the maintainer's rule), never « tu ».",
  },
  { lang: "zh", note: "Simplified Chinese (zh-Hans / zh-CN). Full-width punctuation (，。：？！)." },
];

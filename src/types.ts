export type LanguageMode = "en" | "ro" | "both";

export type BoyAction = "sit" | "jump" | "run";

export interface BilingualText {
  en: string;
  ro: string;
}

export interface StoryParagraph {
  en: string;
  ro: string;
}

export interface StoryChoice {
  id: string;
  en: string;
  ro: string;
  teaserEn: string;
  teaserRo: string;
}

export interface FolkloreWord {
  wordRo: string;
  meaningEn: string;
  meaningRo: string;
}

export interface StoryChapter {
  chapterNumber: number;
  storyTitleEn: string;
  storyTitleRo: string;
  chapterTitleEn: string;
  chapterTitleRo: string;
  paragraphs: StoryParagraph[];
  bunicaWhisper: BilingualText;
  folkloreWord: FolkloreWord;
  isEnding: boolean;
  choices: StoryChoice[];
  chosenOption?: BilingualText;
}

export interface FolkloreTheme {
  id: string;
  titleEn: string;
  titleRo: string;
  subtitleEn: string;
  subtitleRo: string;
  promptHintEn: string;
  promptHintRo: string;
}

export type HotspotId = "caciula" | "attire" | "rug" | "bunica" | "book";

export interface CulturalHotspot {
  id: HotspotId;
  xPercent: number;
  yPercent: number;
  labelEn: string;
  labelRo: string;
  titleEn: string;
  titleRo: string;
  kickerEn: string;
  kickerRo: string;
  descriptionEn: string;
  descriptionRo: string;
  heritageNoteEn: string;
  heritageNoteRo: string;
}

export interface MoldovanProverb {
  ro: string;
  en: string;
  reflectionEn: string;
  reflectionRo: string;
}

export type ReaderMode = 'ltr' | 'rtl' | 'vertical' | 'webtoon';

export type NavigationMapKind =
  | 'disabled'
  | 'l_shaped'
  | 'right_and_left'
  | 'kindlish'
  | 'edge';

export type TappingInvertMode = 'none' | 'horizontal' | 'vertical' | 'both';

export interface ReaderPage {
  readonly index: number;
  readonly chapterId: string;
  readonly imageUrl: string;
  readonly width?: number;
  readonly height?: number;
}

export type ReaderUiItem =
  | {
      readonly type: 'page';
      readonly key: string;
      readonly chapterId: string;
      readonly page: ReaderPage;
    }
  | {
      readonly type: 'transition';
      readonly key: string;
      readonly fromChapterId: string;
      readonly toChapterId: string | null;
      readonly label: string;
    };

export interface ReaderSettings {
  readonly mode: ReaderMode;
  readonly navigationMap: NavigationMapKind;
  readonly invertMode: TappingInvertMode;
  readonly dataSaver: boolean;
  readonly preloadPages: number;
  readonly grayscale: boolean;
  readonly invertedColors: boolean;
  readonly brightnessOffset: number; // -0.5..0
  readonly keepScreenOn: boolean;
}

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  mode: 'ltr',
  navigationMap: 'right_and_left',
  invertMode: 'none',
  dataSaver: false,
  preloadPages: 4,
  grayscale: false,
  invertedColors: false,
  brightnessOffset: 0,
  keepScreenOn: true,
};

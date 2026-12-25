export type MainTabParamList = {
  Library: undefined;
  Feed: undefined;
  Browse: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  MangaDetail: {
    readonly mangaId: string;
    readonly title: string;
  };
  Categories: undefined;
  Settings: undefined;
  Reader: {
    readonly mangaId: string;
    readonly chapterId: string;
    readonly title: string;
  };
};

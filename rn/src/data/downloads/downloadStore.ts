import { create } from 'zustand';

export type DownloadStatus =
  | 'queued'
  | 'downloading'
  | 'paused'
  | 'completed'
  | 'error';

export interface DownloadItem {
  readonly chapterId: string;
  readonly mangaId: string;
  readonly mangaTitle: string;
  readonly chapterTitle: string;
  readonly status: DownloadStatus;
  readonly downloadedPages: number;
  readonly totalPages: number;
  readonly error: string | null;
}

export interface DownloadQueueState {
  readonly queue: readonly DownloadItem[];
  readonly isPaused: boolean;
  enqueue(
    item: Omit<DownloadItem, 'status' | 'downloadedPages' | 'error'>,
  ): void;
  updateProgress(chapterId: string, downloadedPages: number): void;
  markCompleted(chapterId: string): void;
  markError(chapterId: string, error: string): void;
  pauseAll(): void;
  resumeAll(): void;
  remove(chapterId: string): void;
  clearCompleted(): void;
}

export function createDownloadStore() {
  return create<DownloadQueueState>((set, get) => ({
    queue: [],
    isPaused: false,

    enqueue(item) {
      if (get().queue.some(q => q.chapterId === item.chapterId)) {
        return;
      }
      set({
        queue: [
          ...get().queue,
          {
            ...item,
            status: get().isPaused ? 'paused' : 'queued',
            downloadedPages: 0,
            error: null,
          },
        ],
      });
    },

    updateProgress(chapterId, downloadedPages) {
      set({
        queue: get().queue.map(item =>
          item.chapterId === chapterId
            ? { ...item, status: 'downloading', downloadedPages, error: null }
            : item,
        ),
      });
    },

    markCompleted(chapterId) {
      set({
        queue: get().queue.map(item =>
          item.chapterId === chapterId
            ? {
                ...item,
                status: 'completed',
                downloadedPages: item.totalPages,
                error: null,
              }
            : item,
        ),
      });
    },

    markError(chapterId, error) {
      set({
        queue: get().queue.map(item =>
          item.chapterId === chapterId
            ? { ...item, status: 'error', error }
            : item,
        ),
      });
    },

    pauseAll() {
      set({
        isPaused: true,
        queue: get().queue.map(item =>
          item.status === 'queued' || item.status === 'downloading'
            ? { ...item, status: 'paused' }
            : item,
        ),
      });
    },

    resumeAll() {
      set({
        isPaused: false,
        queue: get().queue.map(item =>
          item.status === 'paused' ? { ...item, status: 'queued' } : item,
        ),
      });
    },

    remove(chapterId) {
      set({
        queue: get().queue.filter(item => item.chapterId !== chapterId),
      });
    },

    clearCompleted() {
      set({
        queue: get().queue.filter(item => item.status !== 'completed'),
      });
    },
  }));
}

export const useDownloadStore = createDownloadStore();

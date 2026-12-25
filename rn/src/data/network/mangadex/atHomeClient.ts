import type { Result } from 'neverthrow';

import type { AppError } from '../../../core/result';
import { createHttpClient, type HttpClient } from '../httpClient';
import { createTokenBucketRateLimiter } from '../rateLimiter';
import { MdConstants } from './constants';

export interface AtHomeChapterDto {
  readonly hash: string;
  readonly data: readonly string[];
  readonly dataSaver: readonly string[];
}

export interface AtHomeDto {
  readonly baseUrl: string;
  readonly chapter: AtHomeChapterDto;
}

export interface AtHomeClient {
  getAtHomeServer(
    chapterId: string,
    forcePort443?: boolean,
    signal?: AbortSignal,
  ): Promise<Result<AtHomeDto, AppError>>;
}

export function buildAtHomePageUrls(
  dto: AtHomeDto,
  dataSaver: boolean,
): readonly string[] {
  const base = dto.baseUrl.endsWith('/')
    ? dto.baseUrl.slice(0, -1)
    : dto.baseUrl;
  const quality = dataSaver ? 'data-saver' : 'data';
  const files = dataSaver ? dto.chapter.dataSaver : dto.chapter.data;
  return files.map(file => `${base}/${quality}/${dto.chapter.hash}/${file}`);
}

export function createAtHomeClient(
  httpClient: HttpClient = createHttpClient({
    baseUrl: MdConstants.api.baseUrl,
    rateLimiter: createTokenBucketRateLimiter({
      capacity: 40,
      refillPeriodMs: 60_000,
    }),
  }),
): AtHomeClient {
  return {
    getAtHomeServer: (chapterId, forcePort443 = false, signal) =>
      httpClient.getJson<AtHomeDto>(
        `${MdConstants.api.atHomeServer}/${chapterId}`,
        {
          headers: { 'Cache-Control': 'no-cache' },
          query: { forcePort443 },
          signal,
        },
      ),
  };
}

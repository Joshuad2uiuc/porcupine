import type { ContentData } from '../../../shared/types/content';
import type { UserData } from '../../../shared/types/user';
import type { SearchResultItem } from '../SearchResults';

export function hasAnyResults(
  contentResults?: ContentData[],
  userResults?: UserData[],
  legacyResults?: SearchResultItem[]
): boolean {
  const hasContentResults = (contentResults?.length ?? 0) > 0;
  const hasUserResults = (userResults?.length ?? 0) > 0;
  const hasLegacyResults = (legacyResults?.length ?? 0) > 0;
  // Use intermediate variable to avoid chained OR operators
  const hasContentOrUsers = hasContentResults || hasUserResults;
  return hasContentOrUsers || hasLegacyResults;
}

export function getTotalResultsCount(
  contentTotal: number | undefined,
  userTotal: number | undefined,
  legacyResultsLength: number
): number {
  const content = contentTotal ?? 0;
  const user = userTotal ?? 0;
  const combined = content + user;
  return combined > 0 ? combined : legacyResultsLength;
}

export function shouldShowEmpty(
  isLoading: boolean,
  error: string | undefined,
  contentResults: ContentData[] | undefined,
  userResults: UserData[] | undefined,
  legacyResults: SearchResultItem[],
  query: string
): boolean {
  if (isLoading || error) {
    return false;
  }
  const hasContent = (contentResults?.length ?? 0) > 0;
  const hasUsers = (userResults?.length ?? 0) > 0;
  const hasLegacy = legacyResults.length > 0;
  const hasQuery = query.trim() !== '';
  return !hasContent && !hasUsers && !hasLegacy && hasQuery;
}

export function shouldShowLegacyResults(
  legacyResults: SearchResultItem[],
  contentResults: ContentData[] | undefined,
  userResults: UserData[] | undefined
): boolean {
  const hasLegacy = legacyResults.length > 0;
  const hasContent = (contentResults?.length ?? 0) > 0;
  const hasUsers = (userResults?.length ?? 0) > 0;
  return hasLegacy && !hasContent && !hasUsers;
}

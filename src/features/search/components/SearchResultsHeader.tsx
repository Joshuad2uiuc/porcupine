import { typography } from '../../../shared/styles/tailwind-patterns';

interface SearchResultsHeaderProps {
  totalResults: number;
  query: string;
}

export function SearchResultsHeader(props: SearchResultsHeaderProps) {
  return (
    <h2 class={`${typography.sectionTitle} mb-4`}>
      {props.totalResults} results for "{props.query}"
    </h2>
  );
}

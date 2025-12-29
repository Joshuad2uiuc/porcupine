import { Input } from '../../../shared/components';

interface SearchFilterProps {
  value: string;
  onInput: (value: string) => void;
  placeholder?: string;
}

export function SearchFilter(props: SearchFilterProps) {
  return (
    <div class="w-full md:w-96">
      <Input
        type="text"
        placeholder={props.placeholder ?? 'Search...'}
        value={props.value}
        onInput={(e) => props.onInput(e.currentTarget.value)}
      />
    </div>
  );
}


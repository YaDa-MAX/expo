import { KeyValue, Muted } from './components';
import { getCategory } from '../domain';
import { formatValue } from '../domain/attributes';
import type { Gear } from '../domain/types';

/** Shows an item's attributes with the labels its category defines. */
export function AttributeList({ item }: { item: Gear }) {
  const fields = getCategory(item.domain, item.category)?.fields ?? [];
  const known = new Set(fields.map((field) => field.key));
  const extraKeys = Object.keys(item.attributes).filter((key) => !known.has(key));

  const rows = [
    ...fields
      .filter((field) => item.attributes[field.key] !== undefined)
      .map((field) => ({
        key: field.key,
        label: field.unit ? `${field.label} (${field.unit})` : field.label,
        value: formatValue(item.attributes[field.key]),
      })),
    ...extraKeys.map((key) => ({ key, label: key, value: formatValue(item.attributes[key]) })),
  ];

  if (rows.length === 0) {
    return (
      <Muted>
        Für dieses Teil sind keine Eigenschaften hinterlegt — ohne sie greift keine Regel.
      </Muted>
    );
  }

  return (
    <>
      {rows.map((row) => (
        <KeyValue key={row.key} label={row.label} value={row.value} />
      ))}
    </>
  );
}

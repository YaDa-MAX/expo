import { Text, View } from 'react-native';

import { Badge, Card, VerdictBadge } from './components';
import { formatPrice } from './format';
import { radius, space, useTheme, type Status } from './theme';
import { AVAILABILITY_LABEL } from '../catalog/define';
import { isRecent } from '../catalog/freshness';
import { categoryIcon, categoryLabel } from '../domain';
import type { Gear } from '../domain/types';

/** Frisch im Katalog — die Markierung verschwindet nach drei Wochen von selbst. */
export function NewBadge({ item }: { item: Gear }) {
  const theme = useTheme();
  if (!isRecent(item)) return null;
  return (
    <View
      style={{
        backgroundColor: theme.accent,
        borderRadius: radius.pill,
        paddingHorizontal: space.md,
        paddingVertical: 5,
        alignSelf: 'flex-start',
      }}>
      <Text style={{ color: theme.dark ? '#101014' : '#FFFFFF', fontSize: 12, fontWeight: '800' }}>
        neu!
      </Text>
    </View>
  );
}

/** Only worth a badge when it is *not* simply on the shelf. */
export function AvailabilityBadge({ item }: { item: Gear }) {
  if (!item.availability || item.availability === 'neu') return null;
  return (
    <Badge
      label={AVAILABILITY_LABEL[item.availability]}
      tone={item.availability === 'gebraucht' ? 'warn' : 'neutral'}
    />
  );
}

interface Props {
  item: Gear;
  status?: Status;
  /** Extra line under the title, e.g. why this item is being suggested. */
  note?: string;
  badge?: React.ReactNode;
  onPress?: () => void;
}

export function GearCard({ item, status, note, badge, onPress }: Props) {
  const theme = useTheme();
  const price = formatPrice(item.priceEur);

  return (
    <Card onPress={onPress} style={{ gap: space.sm }}>
      <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }}>
        <Text style={{ fontSize: 24 }}>{categoryIcon(item)}</Text>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: theme.muted, fontSize: 12, fontWeight: '600' }}>
            {item.brand} · {categoryLabel(item)}
          </Text>
          <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>{item.name}</Text>
          {note ? (
            <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19 }}>{note}</Text>
          ) : null}
        </View>
        {price ? <Text style={{ color: theme.muted, fontSize: 13 }}>{price}</Text> : null}
      </View>
      {status ||
      badge ||
      item.origin === 'agent' ||
      isRecent(item) ||
      (item.availability && item.availability !== 'neu') ? (
        <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
          <NewBadge item={item} />
          {status ? <VerdictBadge status={status} /> : null}
          {badge}
          <AvailabilityBadge item={item} />
          {item.origin === 'agent' ? <Badge label="Täglich ergänzt" tone="accent" /> : null}
        </View>
      ) : null}
    </Card>
  );
}

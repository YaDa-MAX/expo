import { Text, View } from 'react-native';

import { Card, VerdictBadge } from './components';
import { formatPrice } from './format';
import { space, useTheme, type Status } from './theme';
import { categoryIcon, categoryLabel } from '../domain';
import type { Gear } from '../domain/types';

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
          {note ? <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19 }}>{note}</Text> : null}
        </View>
        {price ? <Text style={{ color: theme.muted, fontSize: 13 }}>{price}</Text> : null}
      </View>
      {status || badge ? (
        <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
          {status ? <VerdictBadge status={status} /> : null}
          {badge}
        </View>
      ) : null}
    </Card>
  );
}

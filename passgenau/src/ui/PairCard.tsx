import { Text, View } from 'react-native';

import { Card, Divider, FindingRow, VerdictBadge } from './components';
import { space, useTheme, type Status } from './theme';
import { categoryIcon } from '../domain';
import type { Gear, PairAssessment } from '../domain/types';

function GearLine({ item }: { item: Gear }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flex: 1 }}>
      <Text style={{ fontSize: 16 }}>{categoryIcon(item)}</Text>
      <Text
        style={{ color: theme.text, fontSize: 14, fontWeight: '600', flexShrink: 1 }}
        numberOfLines={2}>
        {item.brand} {item.name}
      </Text>
    </View>
  );
}

/** One comparison: the two parts, the verdict, and every rule that had a say. */
export function PairCard({ pair, onPress }: { pair: PairAssessment; onPress?: () => void }) {
  const theme = useTheme();
  return (
    <Card onPress={onPress}>
      <View style={{ gap: space.sm }}>
        <GearLine item={pair.a} />
        <Text style={{ color: theme.muted, fontSize: 12, marginLeft: 2 }}>trifft auf</Text>
        <GearLine item={pair.b} />
      </View>
      <VerdictBadge status={pair.verdict as Status} />
      <Divider />
      <View>
        {pair.findings.map((finding) => (
          <FindingRow key={finding.ruleId} finding={finding} />
        ))}
      </View>
    </Card>
  );
}

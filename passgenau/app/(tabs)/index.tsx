import { Link, useRouter } from 'expo-router';
import { View } from 'react-native';

import { domains } from '../../src/domain';
import type { DomainDef } from '../../src/domain/types';
import { useInventoryAssessment } from '../../src/hooks/useAssessment';
import { useInventory } from '../../src/store/inventory';
import {
  Badge,
  Body,
  Button,
  Card,
  EmptyState,
  Muted,
  ScrollScreen,
  SectionTitle,
  Subtitle,
  Title,
} from '../../src/ui/components';
import { GearCard } from '../../src/ui/GearCard';
import { pluralize } from '../../src/ui/format';
import { space, useTheme } from '../../src/ui/theme';

export default function InventoryScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { items, ready } = useInventory();
  const assessment = useInventoryAssessment();

  const usedDomains = domains.filter((domain) => items.some((item) => item.domain === domain.id));

  return (
    <ScrollScreen>
      <View style={{ gap: space.xs }}>
        <Title>Mein Equipment</Title>
        <Subtitle>
          {items.length === 0
            ? 'Alles, was du besitzt — an einem Ort, auf diesem Gerät.'
            : `${pluralize(items.length, 'Teil', 'Teile')} in ${pluralize(
                usedDomains.length,
                'Themenwelt',
                'Themenwelten',
              )}.`}
        </Subtitle>
      </View>

      {items.length > 0 ? (
        <Card>
          <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
            <Badge
              label={pluralize(assessment.conflictCount, 'Konflikt', 'Konflikte')}
              tone={assessment.conflictCount > 0 ? 'bad' : 'neutral'}
              icon={assessment.conflictCount > 0 ? '✕' : '✓'}
            />
            <Badge
              label={pluralize(assessment.warningCount, 'Einschränkung', 'Einschränkungen')}
              tone={assessment.warningCount > 0 ? 'warn' : 'neutral'}
            />
            <Badge
              label={`${pluralize(assessment.pairs.length, 'Paar', 'Paare')} geprüft`}
              tone="accent"
            />
          </View>
          <Muted>
            {assessment.conflictCount > 0
              ? 'Mindestens zwei Teile passen nicht zusammen. Der Reiter „Kompatibilität“ zeigt, welche.'
              : assessment.pairs.length === 0
                ? 'Noch nichts zu vergleichen — füge ein zweites, dazu passendes Teil hinzu.'
                : 'Keine Konflikte in deinem Setup.'}
          </Muted>
        </Card>
      ) : null}

      <Button label="Equipment hinzufügen" onPress={() => router.push('/add')} />

      {ready && items.length === 0 ? (
        <EmptyState
          icon="🎒"
          title="Noch nichts eingetragen"
          body="Wähle deine Teile aus dem mitgelieferten Katalog oder trage sie mit ihren Eckdaten selbst ein. Danach prüft die App, was zusammenpasst und was du dazukaufen kannst."
        />
      ) : null}

      {usedDomains.map((domain: DomainDef) => (
        <View key={domain.id} style={{ gap: space.md }}>
          <SectionTitle>{`${domain.icon}  ${domain.label}`}</SectionTitle>
          {items
            .filter((item) => item.domain === domain.id)
            .sort((a, b) => a.addedAt - b.addedAt)
            .map((item) => (
              <GearCard
                key={item.id}
                item={item}
                status={assessment.statusById[item.id]}
                badge={
                  item.catalogId ? undefined : <Badge label="Selbst eingetragen" tone="neutral" />
                }
                onPress={() => router.push(`/item/${item.id}`)}
              />
            ))}
        </View>
      ))}

      {items.length > 0 ? (
        <Link href="/market" style={{ marginTop: space.md }}>
          <Body style={{ color: theme.accent, fontWeight: '600' }}>
            Passendes Zubehör im Markt ansehen →
          </Body>
        </Link>
      ) : null}
    </ScrollScreen>
  );
}

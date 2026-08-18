import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Platform, View } from 'react-native';

import { categoryLabel } from '../../src/domain';
import { useInventoryAssessment } from '../../src/hooks/useAssessment';
import { useInventory } from '../../src/store/inventory';
import { AttributeList } from '../../src/ui/AttributeList';
import {
  Badge,
  Body,
  Button,
  Card,
  EmptyState,
  Muted,
  ScrollScreen,
  SectionTitle,
  Title,
} from '../../src/ui/components';
import { PairCard } from '../../src/ui/PairCard';
import { formatPrice, pluralize } from '../../src/ui/format';
import { space, VERDICT_LABEL } from '../../src/ui/theme';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { items, remove } = useInventory();
  const assessment = useInventoryAssessment();

  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return (
      <ScrollScreen>
        <EmptyState
          icon="🤷"
          title="Nicht gefunden"
          body="Dieses Teil steht nicht mehr in deinem Bestand."
          action={<Button label="Zurück" variant="secondary" onPress={() => router.back()} />}
        />
      </ScrollScreen>
    );
  }

  const pairs = assessment.pairs.filter((pair) => pair.a.id === item.id || pair.b.id === item.id);
  const status = assessment.statusById[item.id] ?? 'unrelated';
  const price = formatPrice(item.priceEur);

  function confirmRemove() {
    if (!item) return;
    const message = `„${item.name}" wird aus deinem Bestand entfernt.`;
    if (Platform.OS === 'web') {
      if (typeof confirm === 'function' && !confirm(message)) return;
      remove(item.id).then(() => router.back());
      return;
    }
    Alert.alert('Teil entfernen?', message, [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Entfernen',
        style: 'destructive',
        onPress: () => {
          remove(item.id).then(() => router.back());
        },
      },
    ]);
  }

  return (
    <ScrollScreen>
      <Stack.Screen options={{ title: item.name }} />

      <View style={{ gap: space.xs }}>
        <Muted>{`${item.brand} · ${categoryLabel(item)}`}</Muted>
        <Title>{item.name}</Title>
      </View>

      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
        <Badge
          label={
            status === 'unrelated'
              ? 'Noch nichts verglichen'
              : `${VERDICT_LABEL[status]} im aktuellen Setup`
          }
          tone={
            status === 'compatible'
              ? 'ok'
              : status === 'partial'
                ? 'warn'
                : status === 'incompatible'
                  ? 'bad'
                  : 'neutral'
          }
        />
        {item.catalogId ? null : <Badge label="Selbst eingetragen" tone="neutral" />}
        {price ? <Badge label={price} tone="neutral" /> : null}
      </View>

      <Card>
        <SectionTitle>Eigenschaften</SectionTitle>
        <AttributeList item={item} />
      </Card>

      <SectionTitle>
        {pairs.length === 0
          ? 'Vergleiche'
          : `${pluralize(pairs.length, 'Vergleich', 'Vergleiche')}`}
      </SectionTitle>

      {pairs.length === 0 ? (
        <Card>
          <Body>Noch kein anderes Teil deines Bestands hat mit diesem hier zu tun.</Body>
          <Muted>
            Sobald du etwas einträgst, das daran angeschlossen, angesetzt oder angezogen wird,
            erscheint hier das Ergebnis.
          </Muted>
        </Card>
      ) : (
        pairs.map((pair) => <PairCard key={`${pair.a.id}-${pair.b.id}`} pair={pair} />)
      )}

      <View style={{ height: space.lg }} />
      <Button label="Aus dem Bestand entfernen" variant="danger" onPress={confirmRemove} />
    </ScrollScreen>
  );
}

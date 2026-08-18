import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { findCatalogItem } from '../../src/catalog';
import { AVAILABILITY_HINT, AVAILABILITY_LABEL } from '../../src/catalog/define';
import { categoryLabel } from '../../src/domain';
import { useCandidateAssessment, useSuggestions } from '../../src/hooks/useAssessment';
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
  VerdictBadge,
} from '../../src/ui/components';
import { PairCard } from '../../src/ui/PairCard';
import { AvailabilityBadge, NewBadge } from '../../src/ui/GearCard';
import { formatPrice, pluralize } from '../../src/ui/format';
import { openUrl } from '../../src/ui/openUrl';
import { space, useTheme } from '../../src/ui/theme';

export default function MarketDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { items, addFromCatalog } = useInventory();

  const item = findCatalogItem(id);
  const assessment = useCandidateAssessment(item);
  const suggestion = useSuggestions(item?.domain).find((entry) => entry.item.id === id);

  if (!item) {
    return (
      <ScrollScreen>
        <EmptyState
          icon="🤷"
          title="Nicht im Katalog"
          body="Zu dieser Kennung gibt es keinen Eintrag."
          action={<Button label="Zurück" variant="secondary" onPress={() => router.back()} />}
        />
      </ScrollScreen>
    );
  }

  const alreadyOwned = items.some((entry) => entry.catalogId === item.id);
  const price = formatPrice(item.priceEur);
  const relatedPairs = assessment?.relatedPairs ?? [];

  return (
    <ScrollScreen>
      <Stack.Screen options={{ title: item.name }} />

      <View style={{ gap: space.xs }}>
        <Muted>{`${item.brand} · ${categoryLabel(item)}`}</Muted>
        <Title>{item.name}</Title>
      </View>

      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
        <NewBadge item={item} />
        {assessment && assessment.verdict !== 'unrelated' ? (
          <VerdictBadge status={assessment.verdict} />
        ) : null}
        {suggestion ? <Badge label={suggestion.headline} tone="accent" /> : null}
        {price ? <Badge label={price} tone="neutral" /> : null}
        {item.releaseYear ? <Badge label={`ab ${item.releaseYear}`} tone="neutral" /> : null}
        <AvailabilityBadge item={item} />
      </View>

      <Card>
        <SectionTitle>Eigenschaften</SectionTitle>
        <AttributeList item={item} />
      </Card>

      <Card>
        <SectionTitle>Verfügbarkeit</SectionTitle>
        <Body>{AVAILABILITY_LABEL[item.availability ?? 'neu']}</Body>
        <Muted>{AVAILABILITY_HINT[item.availability ?? 'neu']}</Muted>
        {item.origin === 'agent' ? (
          <Muted>
            {`Vom täglichen Katalog-Agenten ergänzt${item.addedOn ? ` am ${item.addedOn}` : ''}.`}
          </Muted>
        ) : null}
        {item.sourceUrl ? (
          <Pressable onPress={() => openUrl(item.sourceUrl as string)}>
            <Body style={{ color: theme.accent, fontWeight: '600' }}>
              Quelle der Angaben öffnen →
            </Body>
          </Pressable>
        ) : null}
      </Card>

      <SectionTitle>Passt das zu dir?</SectionTitle>

      {items.length === 0 ? (
        <Card>
          <Body>
            Du hast noch nichts eingetragen — es gibt also nichts, wogegen geprüft werden könnte.
          </Body>
          <Button
            label="Equipment hinzufügen"
            variant="secondary"
            onPress={() => router.push('/add')}
          />
        </Card>
      ) : relatedPairs.length === 0 ? (
        <Card>
          <Body>Keines deiner Teile hat mit diesem hier direkt zu tun.</Body>
          <Muted>
            Das heißt nicht, dass es nicht passt — es gibt schlicht keine Regel, die die beiden
            Kategorien verbindet.
          </Muted>
        </Card>
      ) : (
        <>
          <Muted>{`Geprüft gegen ${pluralize(relatedPairs.length, 'Teil', 'Teile')} deines Setups.`}</Muted>
          {relatedPairs.map((pair) => (
            <PairCard key={`${pair.a.id}-${pair.b.id}`} pair={pair} />
          ))}
        </>
      )}

      <View style={{ height: space.lg }} />
      {alreadyOwned ? (
        <Card>
          <Body>Dieses Teil steht bereits in deinem Bestand.</Body>
        </Card>
      ) : (
        <Button
          label="Zu meinem Equipment hinzufügen"
          onPress={() => {
            addFromCatalog(item).then(() => router.back());
          }}
        />
      )}
    </ScrollScreen>
  );
}

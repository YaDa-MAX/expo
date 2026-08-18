import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { catalogByDomain } from '../../src/catalog';
import { matchesQuery } from '../../src/catalog/search';
import { allRules, domains } from '../../src/domain';
import type { DomainId, Gear } from '../../src/domain/types';
import { assessCandidate } from '../../src/engine/assess';
import type { SuggestionKind } from '../../src/engine/suggest';
import { useSuggestions } from '../../src/hooks/useAssessment';
import { useInventory } from '../../src/store/inventory';
import {
  Badge,
  Button,
  Chip,
  ChipBar,
  EmptyState,
  Muted,
  ScrollScreen,
  SectionTitle,
  Subtitle,
  Title,
} from '../../src/ui/components';
import { GearCard } from '../../src/ui/GearCard';
import { pluralize } from '../../src/ui/format';
import { radius, space, useTheme } from '../../src/ui/theme';

const KIND_LABEL: Record<SuggestionKind, string> = {
  extension: 'Erweiterung',
  upgrade: 'Upgrade',
  alternative: 'Alternative',
};

type KindFilter = SuggestionKind | 'all';

export default function MarketScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { items } = useInventory();

  const ownedDomain = domains.find((domain) => items.some((item) => item.domain === domain.id));
  const [domainId, setDomainId] = useState<DomainId>(ownedDomain?.id ?? 'camera');
  const [mode, setMode] = useState<'suggestions' | 'catalog'>('suggestions');
  const [kind, setKind] = useState<KindFilter>('all');
  const [onlyNew, setOnlyNew] = useState(false);
  const [query, setQuery] = useState('');

  // Entries without an availability are hand-entered gear — treat them as current.
  const inStock = (item: Gear) => !onlyNew || (item.availability ?? 'neu') === 'neu';

  const suggestions = useSuggestions(domainId);
  const visibleSuggestions = suggestions.filter(
    (entry) => (kind === 'all' || entry.kind === kind) && inStock(entry.item),
  );

  const domainInventory = useMemo(
    () => items.filter((item) => item.domain === domainId),
    [items, domainId],
  );

  const catalogRows = useMemo(
    () =>
      catalogByDomain(domainId)
        .filter((item) => matchesQuery(item, query) && inStock(item))
        .map((item) => ({ item, assessment: assessCandidate(item, domainInventory, allRules) })),
    [domainId, domainInventory, query, onlyNew],
  );

  const ownedCatalogIds = new Set(items.map((item) => item.catalogId));

  return (
    <ScrollScreen
      header={
        <ChipBar>
          {domains.map((domain) => (
            <Chip
              key={domain.id}
              label={`${domain.icon} ${domain.label}`}
              active={domainId === domain.id}
              onPress={() => setDomainId(domain.id)}
            />
          ))}
        </ChipBar>
      }>
      <View style={{ gap: space.xs }}>
        <Title>Markt</Title>
        <Subtitle>
          Was du dazukaufen kannst — geprüft gegen genau die Teile, die du besitzt. Preise sind
          grobe Anhaltspunkte, keine Angebote.
        </Subtitle>
      </View>

      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
        <Chip
          label="Für dein Setup"
          active={mode === 'suggestions'}
          onPress={() => setMode('suggestions')}
        />
        <Chip
          label="Ganzer Katalog"
          active={mode === 'catalog'}
          onPress={() => setMode('catalog')}
        />
        <Chip
          label="Nur neu im Handel"
          active={onlyNew}
          onPress={() => setOnlyNew((current) => !current)}
        />
      </View>

      {mode === 'suggestions' ? (
        <>
          {domainInventory.length === 0 ? (
            <EmptyState
              icon="🛒"
              title="Noch kein Bezugspunkt"
              body="Trage zuerst ein Teil aus dieser Themenwelt ein. Danach zeigt die App nur noch Zubehör, das dazu passt."
              action={<Button label="Equipment hinzufügen" onPress={() => router.push('/add')} />}
            />
          ) : (
            <>
              <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
                <Chip label="Alle" active={kind === 'all'} onPress={() => setKind('all')} />
                {(Object.keys(KIND_LABEL) as SuggestionKind[]).map((entry) => (
                  <Chip
                    key={entry}
                    label={KIND_LABEL[entry]}
                    active={kind === entry}
                    onPress={() => setKind(entry)}
                  />
                ))}
              </View>

              <SectionTitle>{`${pluralize(visibleSuggestions.length, 'Vorschlag', 'Vorschläge')}`}</SectionTitle>

              {visibleSuggestions.length === 0 ? (
                <Muted>
                  Für diese Auswahl gibt es nichts, was zu deinem Setup passt. Wechsle den Filter
                  oder die Themenwelt.
                </Muted>
              ) : null}

              {visibleSuggestions.map((suggestion) => (
                <GearCard
                  key={suggestion.item.id}
                  item={suggestion.item}
                  status={suggestion.verdict}
                  note={suggestion.headline}
                  badge={<Badge label={KIND_LABEL[suggestion.kind]} tone="accent" />}
                  onPress={() => router.push(`/market/${suggestion.item.id}`)}
                />
              ))}
            </>
          )}
        </>
      ) : (
        <>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Marke oder Modell suchen"
            placeholderTextColor={theme.muted}
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: StyleSheet.hairlineWidth,
              borderRadius: radius.md,
              paddingHorizontal: space.md,
              paddingVertical: 12,
              color: theme.text,
              fontSize: 15,
            }}
          />
          <SectionTitle>{`${pluralize(catalogRows.length, 'Eintrag', 'Einträge')}`}</SectionTitle>
          {catalogRows.map(({ item, assessment }) => (
            <GearCard
              key={item.id}
              item={item}
              status={domainInventory.length === 0 ? undefined : assessment.verdict}
              note={
                domainInventory.length === 0
                  ? undefined
                  : assessment.relatedPairs.length === 0
                    ? 'Kein Teil deines Setups hat damit zu tun.'
                    : `Geprüft gegen ${pluralize(assessment.relatedPairs.length, 'Teil', 'Teile')} deines Setups.`
              }
              badge={
                ownedCatalogIds.has(item.id) ? (
                  <Badge label="Besitzt du bereits" tone="ok" />
                ) : undefined
              }
              onPress={() => router.push(`/market/${item.id}`)}
            />
          ))}
        </>
      )}
    </ScrollScreen>
  );
}

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { domains } from '../../src/domain';
import type { DomainId, PairAssessment } from '../../src/domain/types';
import { useInventoryAssessment } from '../../src/hooks/useAssessment';
import { useInventory } from '../../src/store/inventory';
import {
  Button,
  Chip,
  ChipBar,
  EmptyState,
  ScrollScreen,
  SectionTitle,
  Subtitle,
  Title,
} from '../../src/ui/components';
import { PairCard } from '../../src/ui/PairCard';
import { pluralize } from '../../src/ui/format';
import { space } from '../../src/ui/theme';

type Filter = DomainId | 'all';

export default function CheckScreen() {
  const router = useRouter();
  const { items } = useInventory();
  const assessment = useInventoryAssessment();
  const [filter, setFilter] = useState<Filter>('all');

  const visible = assessment.pairs.filter((pair) => filter === 'all' || pair.a.domain === filter);
  const groups: { title: string; pairs: PairAssessment[] }[] = [
    { title: 'Passt nicht zusammen', pairs: visible.filter((p) => p.verdict === 'incompatible') },
    { title: 'Nur mit Einschränkung', pairs: visible.filter((p) => p.verdict === 'partial') },
    { title: 'Passt', pairs: visible.filter((p) => p.verdict === 'compatible') },
  ];

  const usedDomains = domains.filter((domain) => items.some((item) => item.domain === domain.id));

  return (
    <ScrollScreen
      header={
        usedDomains.length > 1 ? (
          <ChipBar>
            <Chip label="Alle" active={filter === 'all'} onPress={() => setFilter('all')} />
            {usedDomains.map((domain) => (
              <Chip
                key={domain.id}
                label={domain.label}
                active={filter === domain.id}
                onPress={() => setFilter(domain.id)}
              />
            ))}
          </ChipBar>
        ) : null
      }>
      <View style={{ gap: space.xs }}>
        <Title>Kompatibilität</Title>
        <Subtitle>
          {assessment.pairs.length === 0
            ? 'Sobald zwei Teile etwas miteinander zu tun haben, erscheint hier das Ergebnis.'
            : `${pluralize(visible.length, 'Paar', 'Paare')} geprüft — jede Zeile nennt die Regel dahinter.`}
        </Subtitle>
      </View>

      {items.length < 2 ? (
        <EmptyState
          icon="🔍"
          title="Zu wenig zum Vergleichen"
          body="Trage mindestens zwei Teile ein, die etwas miteinander zu tun haben — zum Beispiel eine Kamera und ein Objektiv."
          action={<Button label="Equipment hinzufügen" onPress={() => router.push('/add')} />}
        />
      ) : null}

      {groups.map((group) =>
        group.pairs.length === 0 ? null : (
          <View key={group.title} style={{ gap: space.md }}>
            <SectionTitle>{`${group.title} · ${group.pairs.length}`}</SectionTitle>
            {group.pairs.map((pair) => (
              <PairCard key={`${pair.a.id}-${pair.b.id}`} pair={pair} />
            ))}
          </View>
        ),
      )}
    </ScrollScreen>
  );
}

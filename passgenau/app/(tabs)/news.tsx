import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { catalog } from '../../src/catalog';
import { FRESH_DAYS, recentEntries } from '../../src/catalog/freshness';
import { domains } from '../../src/domain';
import type { DomainId } from '../../src/domain/types';
import { articles } from '../../src/news';
import {
  Badge,
  Body,
  Card,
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
import { space, useTheme } from '../../src/ui/theme';

type Filter = DomainId | 'all';

export default function NewsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [filter, setFilter] = useState<Filter>('all');

  const fresh = recentEntries(catalog, new Date(), filter === 'all' ? undefined : filter);
  const visibleArticles = articles.filter(
    (article) => filter === 'all' || article.domain === filter,
  );
  const domainOf = (id: DomainId) => domains.find((domain) => domain.id === id);

  return (
    <ScrollScreen
      header={
        <ChipBar>
          <Chip label="Alle" active={filter === 'all'} onPress={() => setFilter('all')} />
          {domains.map((domain) => (
            <Chip
              key={domain.id}
              label={`${domain.icon} ${domain.label}`}
              active={filter === domain.id}
              onPress={() => setFilter(domain.id)}
            />
          ))}
        </ChipBar>
      }>
      <View style={{ gap: space.xs }}>
        <Title>Neuheiten</Title>
        <Subtitle>
          {`Was in den letzten ${FRESH_DAYS} Tagen in den Katalog gekommen ist — mit einer Einordnung, was es für ein bestehendes Setup bedeutet.`}
        </Subtitle>
      </View>

      {visibleArticles.length === 0 && fresh.length === 0 ? (
        <EmptyState
          icon="✨"
          title="Gerade nichts Neues"
          body="Sobald der Katalog-Agent das nächste Mal etwas findet, steht es hier — mit einem Artikel dazu."
        />
      ) : null}

      {visibleArticles.length > 0 ? (
        <View style={{ gap: space.md }}>
          <SectionTitle>{pluralize(visibleArticles.length, 'Artikel', 'Artikel')}</SectionTitle>
          {visibleArticles.map((article) => (
            <Card key={article.id} onPress={() => router.push(`/news/${article.id}`)}>
              <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
                <Badge
                  label={`${domainOf(article.domain)?.icon ?? ''} ${domainOf(article.domain)?.label ?? article.domain}`}
                  tone="accent"
                />
                <Badge label={article.date} tone="neutral" />
                {article.origin === 'agent' ? <Badge label="Vom Agenten" tone="neutral" /> : null}
              </View>
              <Body style={{ fontSize: 18, fontWeight: '700' }}>{article.title}</Body>
              <Muted>{article.teaser}</Muted>
              <Body style={{ color: theme.accent, fontWeight: '600', fontSize: 14 }}>
                {`Lesen · ${pluralize(article.entryIds.length, 'Neuzugang', 'Neuzugänge')} →`}
              </Body>
            </Card>
          ))}
        </View>
      ) : null}

      {fresh.length > 0 ? (
        <View style={{ gap: space.md }}>
          <SectionTitle>{`Neu im Katalog · ${fresh.length}`}</SectionTitle>
          {fresh.map((item) => (
            <GearCard key={item.id} item={item} onPress={() => router.push(`/market/${item.id}`)} />
          ))}
        </View>
      ) : null}

      {visibleArticles.length > 0 || fresh.length > 0 ? (
        <Muted>
          {`Die Markierung „neu!" verschwindet ${FRESH_DAYS} Tage nach der Aufnahme von selbst. Der Grundbestand trägt kein Datum und gilt deshalb nie als Neuheit.`}
        </Muted>
      ) : null}
    </ScrollScreen>
  );
}

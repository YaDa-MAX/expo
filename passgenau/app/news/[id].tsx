import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { domains } from '../../src/domain';
import { entriesOf, findArticle } from '../../src/news';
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
import { GearCard } from '../../src/ui/GearCard';
import { pluralize } from '../../src/ui/format';
import { openUrl } from '../../src/ui/openUrl';
import { space, useTheme } from '../../src/ui/theme';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();

  const article = findArticle(id);

  if (!article) {
    return (
      <ScrollScreen>
        <EmptyState
          icon="📰"
          title="Artikel nicht gefunden"
          body="Zu dieser Kennung gibt es keinen Beitrag."
          action={<Button label="Zurück" variant="secondary" onPress={() => router.back()} />}
        />
      </ScrollScreen>
    );
  }

  const domain = domains.find((entry) => entry.id === article.domain);
  const entries = entriesOf(article);

  return (
    <ScrollScreen>
      <Stack.Screen options={{ title: domain?.label ?? 'Neuheiten' }} />

      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
        <Badge label={`${domain?.icon ?? ''} ${domain?.label ?? article.domain}`} tone="accent" />
        <Badge label={article.date} tone="neutral" />
        <Badge
          label={article.origin === 'agent' ? 'Vom Katalog-Agenten' : 'Redaktionell'}
          tone="neutral"
        />
      </View>

      <Title>{article.title}</Title>
      <Body style={{ fontSize: 18, lineHeight: 26, color: theme.muted }}>{article.teaser}</Body>

      <View style={{ gap: space.md }}>
        {article.body.map((paragraph, index) => (
          <Body key={index} style={{ fontSize: 16, lineHeight: 24 }}>
            {paragraph}
          </Body>
        ))}
      </View>

      {article.sourceUrl ? (
        <Pressable onPress={() => openUrl(article.sourceUrl as string)}>
          <Body style={{ color: theme.accent, fontWeight: '600' }}>Quelle öffnen →</Body>
        </Pressable>
      ) : null}

      <SectionTitle>{`Darum geht es · ${pluralize(entries.length, 'Eintrag', 'Einträge')}`}</SectionTitle>

      {entries.length === 0 ? (
        <Card>
          <Body>Die Einträge zu diesem Artikel stehen nicht mehr im Katalog.</Body>
        </Card>
      ) : (
        entries.map((item) => (
          <GearCard key={item.id} item={item} onPress={() => router.push(`/market/${item.id}`)} />
        ))
      )}

      <Muted>
        Ob ein Neuzugang zu deinem Bestand passt, steht auf seiner Detailseite — dort läuft dieselbe
        Prüfung wie im Reiter „Kompatibilität".
      </Muted>
    </ScrollScreen>
  );
}

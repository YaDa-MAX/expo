import { Alert, Platform, View } from 'react-native';

import { agentEntryCount, catalog, catalogByDomain, curatedCatalog } from '../../src/catalog';
import { FRESH_DAYS, recentEntries } from '../../src/catalog/freshness';
import { articles } from '../../src/news';
import { allRules, domains } from '../../src/domain';
import { useInventory } from '../../src/store/inventory';
import {
  Body,
  Button,
  Card,
  KeyValue,
  Muted,
  ScrollScreen,
  SectionTitle,
  Subtitle,
  Title,
} from '../../src/ui/components';
import { space } from '../../src/ui/theme';

export default function InfoScreen() {
  const { items, clear } = useInventory();

  function confirmClear() {
    const message = `Damit werden ${items.length} eingetragene Teile von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.`;
    if (Platform.OS === 'web') {
      if (typeof confirm === 'function' && !confirm(message)) return;
      clear();
      return;
    }
    Alert.alert('Equipment löschen?', message, [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Löschen',
        style: 'destructive',
        onPress: () => {
          clear();
        },
      },
    ]);
  }

  return (
    <ScrollScreen>
      <View style={{ gap: space.xs }}>
        <Title>Über PassGenau</Title>
        <Subtitle>
          Eine Kompatibilitätsprüfung für dein eigenes Equipment — kostenlos, ohne Konto und ohne
          Internet.
        </Subtitle>
      </View>

      <Card>
        <SectionTitle>So funktioniert es</SectionTitle>
        <Body>
          Du trägst ein, was du besitzt. Für jedes Paar aus deinem Bestand prüft die App Regeln, die
          auf messbaren Eigenschaften beruhen — Bajonett, Sockel, Bandanstoß, Akkusystem. Jedes
          Ergebnis nennt die geprüfte Eigenschaft, den Grund und den nächsten Schritt.
        </Body>
        <Body>
          Im Reiter „Markt" läuft dieselbe Prüfung gegen einen mitgelieferten Katalog. Daraus
          entstehen Erweiterungen (etwas Neues, das dazupasst), Upgrades (etwas Besseres in einer
          Kategorie, die du schon hast) und Alternativen (etwas Gleichwertiges).
        </Body>
      </Card>

      <Card>
        <SectionTitle>Deine Daten</SectionTitle>
        <Body>
          Alles bleibt auf diesem Gerät. Es gibt keinen Server, kein Konto, keine Anmeldung und
          keine Übertragung an Dritte. Das ist der Grund, warum die App nichts kostet — und der
          Grund, warum die Daten weg sind, wenn du die App löschst.
        </Body>
      </Card>

      <Card>
        <SectionTitle>Umfang</SectionTitle>
        {domains.map((domain) => (
          <KeyValue
            key={domain.id}
            label={`${domain.icon}  ${domain.label}`}
            value={`${catalogByDomain(domain.id).length} Einträge · ${domain.rules.length} Regeln`}
          />
        ))}
        <KeyValue label="Gesamt" value={`${catalog.length} Einträge · ${allRules.length} Regeln`} />
      </Card>

      <Card>
        <SectionTitle>Täglich aktuell</SectionTitle>
        <Body>
          Einmal am Tag durchsucht ein KI-Agent das Netz nach Geräten, die neu am Markt sind und im
          Katalog noch fehlen — reihum durch alle vier Themenwelten. Jeder Vorschlag wird gegen
          dieselben Regeln geprüft, die auch die Kompatibilität berechnen: unbekannte Eigenschaften,
          erfundene Werte oder fehlende Pflichtangaben werden abgelehnt, bevor sie in die App
          kommen.
        </Body>
        <Body>
          Findet er etwas, schreibt er dazu einen kurzen Artikel und sortiert ihn in die passende
          Themenwelt ein — im Reiter „Neuheiten" steht er neben den frisch aufgenommenen Geräten.
          Deren Markierung
          {` „neu!" verschwindet nach ${FRESH_DAYS} Tagen von selbst.`}
        </Body>
        <KeyValue label="Von Hand gepflegt" value={`${curatedCatalog.length} Einträge`} />
        <KeyValue label="Vom Agenten ergänzt" value={`${agentEntryCount()} Einträge`} />
        <KeyValue
          label="Aktuell als neu markiert"
          value={`${recentEntries(catalog).length} Einträge`}
        />
        <KeyValue label="Artikel in den Neuheiten" value={`${articles.length}`} />
        <Muted>
          Agenten-Einträge sind im Markt gekennzeichnet und führen die Quelle mit, aus der ihre
          Daten stammen.
        </Muted>
      </Card>

      <Card>
        <SectionTitle>Genauigkeit</SectionTitle>
        <Body>
          Der Katalog deckt den verbreiteten Markt ab — neu im Handel, Auslaufmodelle und Klassiker,
          die es nur noch gebraucht gibt —, aber nicht jedes Produkt. Preise sind grobe
          Straßenpreise zur Einordnung, keine Angebote. Prüfe vor einem Kauf die Herstellerangaben,
          besonders bei Maßen im Millimeterbereich. Kleidung lässt sich nicht vollständig
          katalogisieren: dort stehen Archetypen quer durch die Stilwelten, dein konkretes Teil
          trägst du mit Stilniveau und Stilwelt selbst ein.
        </Body>
        <Muted>
          Fehlt dir etwas, trage es über „Equipment hinzufügen → Selbst eintragen" mit seinen
          Eckdaten ein. Die Regeln gelten dann genauso.
        </Muted>
      </Card>

      {items.length > 0 ? (
        <Button label="Alles Equipment löschen" variant="danger" onPress={confirmClear} />
      ) : null}
    </ScrollScreen>
  );
}

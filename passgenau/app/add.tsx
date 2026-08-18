import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { catalogByDomain } from '../src/catalog';
import { matchesQuery } from '../src/catalog/search';
import { domains, getDomain } from '../src/domain';
import type { AttributeValue, CategoryDef, DomainId, Gear } from '../src/domain/types';
import { useInventory } from '../src/store/inventory';
import {
  Badge,
  Body,
  Button,
  Card,
  Chip,
  Muted,
  ScrollScreen,
  SectionTitle,
  Subtitle,
  Title,
} from '../src/ui/components';
import { FieldInput } from '../src/ui/FieldInput';
import { GearCard } from '../src/ui/GearCard';
import { pluralize } from '../src/ui/format';
import { radius, space, useTheme } from '../src/ui/theme';

type Step = 'domain' | 'source' | 'catalog' | 'category' | 'form';

export default function AddScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { add, addFromCatalog, items } = useInventory();

  const [step, setStep] = useState<Step>('domain');
  const [domainId, setDomainId] = useState<DomainId | null>(null);
  const [category, setCategory] = useState<CategoryDef | null>(null);
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('');
  const [name, setName] = useState('');
  const [attributes, setAttributes] = useState<Record<string, AttributeValue | undefined>>({});

  const domain = domainId ? getDomain(domainId) : undefined;
  const ownedCatalogIds = new Set(items.map((item) => item.catalogId));

  const missingRequired = category
    ? category.fields.filter((field) => field.required && attributes[field.key] === undefined)
    : [];
  const canSave = name.trim().length > 0 && missingRequired.length === 0;

  async function saveCustom() {
    if (!domainId || !category || !canSave) return;
    await add({
      domain: domainId,
      category: category.id,
      brand: brand.trim() || 'Eigenes Teil',
      name: name.trim(),
      attributes,
      catalogId: null,
    });
    router.back();
  }

  async function saveFromCatalog(item: Gear) {
    await addFromCatalog(item);
    router.back();
  }

  const inputStyle = {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    color: theme.text,
    fontSize: 15,
  };

  // ── Schritt 1: Themenwelt ──────────────────────────────────────────────
  if (step === 'domain' || !domain) {
    return (
      <ScrollScreen>
        <Title>Themenwelt wählen</Title>
        <Subtitle>
          Jede Themenwelt bringt ihre eigenen Regeln und ihren eigenen Katalog mit.
        </Subtitle>
        {domains.map((entry) => (
          <Card
            key={entry.id}
            onPress={() => {
              setDomainId(entry.id);
              setStep('source');
            }}>
            <Body
              style={{ fontSize: 17, fontWeight: '700' }}>{`${entry.icon}  ${entry.label}`}</Body>
            <Muted>{entry.tagline}</Muted>
            <Muted>{`${catalogByDomain(entry.id).length} Katalogeinträge · ${entry.rules.length} Regeln`}</Muted>
          </Card>
        ))}
      </ScrollScreen>
    );
  }

  const backChip = (
    <Chip
      label="← Zurück"
      onPress={() => {
        if (step === 'form') setStep('category');
        else if (step === 'category' || step === 'catalog') setStep('source');
        else setStep('domain');
      }}
    />
  );

  // ── Schritt 2: Quelle ──────────────────────────────────────────────────
  if (step === 'source') {
    return (
      <ScrollScreen>
        <View style={{ flexDirection: 'row' }}>{backChip}</View>
        <Title>{domain.label}</Title>
        <Subtitle>Woher kommen die Daten für dein Teil?</Subtitle>

        <Card onPress={() => setStep('catalog')}>
          <Body style={{ fontSize: 17, fontWeight: '700' }}>Aus dem Katalog wählen</Body>
          <Muted>
            {`${catalogByDomain(domain.id).length} gepflegte Einträge — alle Eigenschaften sind bereits hinterlegt.`}
          </Muted>
        </Card>

        <Card onPress={() => setStep('category')}>
          <Body style={{ fontSize: 17, fontWeight: '700' }}>Selbst eintragen</Body>
          <Muted>
            Für alles, was nicht im Katalog steht. Du gibst die Eckdaten an, die für die Prüfung
            zählen — die Regeln greifen danach genauso.
          </Muted>
        </Card>
      </ScrollScreen>
    );
  }

  // ── Schritt 3a: Katalogauswahl ─────────────────────────────────────────
  if (step === 'catalog') {
    const results = catalogByDomain(domain.id).filter((item) => matchesQuery(item, query));

    return (
      <ScrollScreen>
        <View style={{ flexDirection: 'row' }}>{backChip}</View>
        <Title>Katalog</Title>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Marke oder Modell suchen"
          placeholderTextColor={theme.muted}
          style={inputStyle}
        />
        <SectionTitle>{pluralize(results.length, 'Treffer', 'Treffer')}</SectionTitle>
        {results.map((item) => (
          <GearCard
            key={item.id}
            item={item}
            badge={
              ownedCatalogIds.has(item.id) ? (
                <Badge label="Bereits im Bestand" tone="ok" />
              ) : undefined
            }
            onPress={() => {
              saveFromCatalog(item);
            }}
          />
        ))}
        {results.length === 0 ? (
          <Card>
            <Body>Nichts gefunden.</Body>
            <Muted>
              Trage das Teil selbst ein — dafür brauchst du nur die Eckdaten vom Typenschild.
            </Muted>
            <Button
              label="Selbst eintragen"
              variant="secondary"
              onPress={() => setStep('category')}
            />
          </Card>
        ) : null}
      </ScrollScreen>
    );
  }

  // ── Schritt 3b: Kategorie für die eigene Eingabe ───────────────────────
  if (step === 'category') {
    return (
      <ScrollScreen>
        <View style={{ flexDirection: 'row' }}>{backChip}</View>
        <Title>Was ist es?</Title>
        <Subtitle>
          Die Kategorie bestimmt, welche Eigenschaften für die Prüfung gebraucht werden.
        </Subtitle>
        {domain.categories.map((entry) => (
          <Card
            key={entry.id}
            onPress={() => {
              setCategory(entry);
              setAttributes({});
              setStep('form');
            }}>
            <Body
              style={{ fontSize: 16, fontWeight: '700' }}>{`${entry.icon}  ${entry.label}`}</Body>
            <Muted>{entry.fields.map((field) => field.label).join(' · ')}</Muted>
          </Card>
        ))}
      </ScrollScreen>
    );
  }

  // ── Schritt 4: Formular ────────────────────────────────────────────────
  const activeCategory = category ?? domain.categories[0];

  return (
    <ScrollScreen>
      <View style={{ flexDirection: 'row' }}>{backChip}</View>
      <Title>{activeCategory.label}</Title>
      <Subtitle>
        Nur die Pflichtfelder werden für die Prüfung gebraucht. Alles andere macht das Ergebnis
        genauer.
      </Subtitle>

      <Card>
        <View style={{ gap: space.sm }}>
          <Body style={{ fontWeight: '600', fontSize: 14 }}>Bezeichnung</Body>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="z. B. α7 IV"
            placeholderTextColor={theme.muted}
            style={inputStyle}
          />
        </View>
        <View style={{ gap: space.sm }}>
          <Body style={{ fontWeight: '600', fontSize: 14 }}>Marke</Body>
          <TextInput
            value={brand}
            onChangeText={setBrand}
            placeholder="z. B. Sony"
            placeholderTextColor={theme.muted}
            style={inputStyle}
          />
        </View>
      </Card>

      <Card>
        {activeCategory.fields.map((field) => (
          <View key={field.key} style={{ paddingVertical: space.sm }}>
            <FieldInput
              field={field}
              value={attributes[field.key]}
              onChange={(value) => setAttributes((current) => ({ ...current, [field.key]: value }))}
            />
          </View>
        ))}
      </Card>

      {!canSave ? (
        <Muted>
          {name.trim().length === 0
            ? 'Gib dem Teil eine Bezeichnung, damit du es später wiedererkennst.'
            : `Es fehlt noch: ${missingRequired.map((field) => field.label).join(', ')}.`}
        </Muted>
      ) : null}

      <Button
        label="Speichern"
        onPress={() => {
          saveCustom();
        }}
        disabled={!canSave}
      />
    </ScrollScreen>
  );
}

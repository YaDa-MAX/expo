import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RECIPES } from '@/content/recipes';
import { GOAL_LABELS, dailyTargets, recipesForGoal, suggestDay, type Recipe } from '@/domain/nutrition';
import type { Goal } from '@/domain/types';
import { useWeekStats } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { Card, Chip, SectionTitle, StatTile } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

const GOALS: Goal[] = ['fatloss', 'maintain', 'muscle', 'performance'];

export default function NutritionScreen() {
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const week = useWeekStats();
  const [openRecipe, setOpenRecipe] = useState<string | null>(null);

  const targets = useMemo(
    () => dailyTargets(settings, week.averageDailyKcal),
    [settings, week.averageDailyKcal]
  );
  const dayPlan = useMemo(() => suggestDay(RECIPES, targets, settings.goal), [targets, settings.goal]);
  const others = useMemo(
    () => recipesForGoal(RECIPES, settings.goal).filter((recipe) => !dayPlan.some((entry) => entry.id === recipe.id)),
    [dayPlan, settings.goal]
  );

  const planKcal = dayPlan.reduce((sum, recipe) => sum + recipe.kcal, 0);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionTitle>Ziel</SectionTitle>
      <View style={styles.chips}>
        {GOALS.map((goal) => (
          <Chip
            key={goal}
            label={GOAL_LABELS[goal]}
            selected={settings.goal === goal}
            onPress={() => updateSettings({ goal })}
          />
        ))}
      </View>

      <Card>
        <Text style={styles.headline}>{targets.headline}</Text>
        <View style={styles.statRow}>
          <StatTile label="Tagesziel" value={`${targets.kcal}`} hint="kcal" accent={colors.accent} />
          <StatTile label="Erhalt" value={`${targets.maintenance}`} hint="kcal" />
          <StatTile label="Grundumsatz" value={`${targets.bmr}`} hint="kcal" />
        </View>
        <View style={styles.macros}>
          <MacroBar label="Eiweiß" grams={targets.macros.protein} kcal={targets.macros.protein * 4} total={targets.kcal} color={colors.accent} />
          <MacroBar label="Kohlenhydrate" grams={targets.macros.carbs} kcal={targets.macros.carbs * 4} total={targets.kcal} color={colors.rest} />
          <MacroBar label="Fett" grams={targets.macros.fat} kcal={targets.macros.fat * 9} total={targets.kcal} color={colors.prepare} />
        </View>
        <Text style={styles.hint}>
          Enthält deinen durchschnittlichen Trainingsverbrauch der letzten Woche ({week.averageDailyKcal} kcal/Tag). Je
          mehr du trainierst, desto höher fällt das Ziel aus.
        </Text>
      </Card>

      <SectionTitle>Vorschlag für heute</SectionTitle>
      <Text style={styles.subline}>
        {dayPlan.length} Gerichte · zusammen {planKcal} kcal ({Math.round((planKcal / targets.kcal) * 100)} % vom Ziel)
      </Text>
      {dayPlan.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          open={openRecipe === recipe.id}
          onToggle={() => setOpenRecipe(openRecipe === recipe.id ? null : recipe.id)}
        />
      ))}

      {others.length > 0 ? (
        <>
          <SectionTitle>Weitere Gerichte für dieses Ziel</SectionTitle>
          {others.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              open={openRecipe === recipe.id}
              onToggle={() => setOpenRecipe(openRecipe === recipe.id ? null : recipe.id)}
            />
          ))}
        </>
      ) : null}

      <Text style={styles.disclaimer}>
        Die Werte sind Schätzungen auf Basis von Größe, Gewicht, Alter und Trainingsumfang. Sie ersetzen keine
        Ernährungsberatung — bei Beschwerden oder Vorerkrankungen ärztlichen Rat einholen.
      </Text>
    </ScrollView>
  );
}

const SLOT_LABELS: Record<Recipe['slot'], string> = {
  breakfast: 'Frühstück',
  lunch: 'Mittag',
  dinner: 'Abend',
  snack: 'Snack',
};

function RecipeCard({ recipe, open, onToggle }: { recipe: Recipe; open: boolean; onToggle: () => void }) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={`Rezept ${recipe.name}`}>
      <Card style={styles.recipe}>
        <View style={styles.recipeHeader}>
          <View style={styles.recipeTitleGroup}>
            <Text style={styles.recipeSlot}>
              {SLOT_LABELS[recipe.slot]} · {recipe.minutes} min
            </Text>
            <Text style={styles.recipeName}>{recipe.name}</Text>
          </View>
          <Text style={styles.recipeKcal}>{recipe.kcal} kcal</Text>
        </View>
        <Text style={styles.recipeMacros}>
          {recipe.macros.protein} g Eiweiß · {recipe.macros.carbs} g KH · {recipe.macros.fat} g Fett
        </Text>
        {open ? (
          <View style={styles.recipeBody}>
            <Text style={styles.recipeSectionTitle}>Zutaten</Text>
            {recipe.ingredients.map((item) => (
              <Text key={item} style={styles.recipeLine}>
                • {item}
              </Text>
            ))}
            <Text style={styles.recipeSectionTitle}>Zubereitung</Text>
            {recipe.steps.map((step, index) => (
              <Text key={step} style={styles.recipeLine}>
                {index + 1}. {step}
              </Text>
            ))}
            {recipe.note ? <Text style={styles.recipeNote}>{recipe.note}</Text> : null}
          </View>
        ) : (
          <Text style={styles.recipeHint}>Tippen für Rezept</Text>
        )}
      </Card>
    </Pressable>
  );
}

function MacroBar({
  label,
  grams,
  kcal,
  total,
  color,
}: {
  label: string;
  grams: number;
  kcal: number;
  total: number;
  color: string;
}) {
  return (
    <View style={styles.macroRow}>
      <Text style={styles.macroLabel}>{label}</Text>
      <View style={styles.macroTrack}>
        <View style={[styles.macroFill, { width: `${Math.min(100, (kcal / total) * 100)}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.macroValue}>{grams} g</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  headline: { ...typography.body, color: colors.text },
  statRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  macros: { gap: spacing.xs, marginTop: spacing.md },
  macroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  macroLabel: { ...typography.caption, color: colors.textMuted, width: 104 },
  macroTrack: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceHigh },
  macroFill: { height: '100%', borderRadius: radius.pill },
  macroValue: { ...typography.caption, color: colors.text, width: 48, textAlign: 'right' },
  hint: { ...typography.caption, color: colors.textFaint, lineHeight: 18, marginTop: spacing.sm },
  subline: { ...typography.caption, color: colors.textMuted },
  recipe: { marginBottom: spacing.sm },
  recipeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md },
  recipeTitleGroup: { flex: 1 },
  recipeSlot: { ...typography.caption, color: colors.textFaint, textTransform: 'uppercase', letterSpacing: 0.8 },
  recipeName: { ...typography.heading, color: colors.text },
  recipeKcal: { ...typography.label, color: colors.accent },
  recipeMacros: { ...typography.caption, color: colors.textMuted },
  recipeHint: { ...typography.caption, color: colors.textFaint },
  recipeBody: { gap: 2, marginTop: spacing.sm },
  recipeSectionTitle: { ...typography.label, color: colors.text, marginTop: spacing.sm },
  recipeLine: { ...typography.body, color: colors.textMuted, lineHeight: 21 },
  recipeNote: { ...typography.caption, color: colors.prepare, marginTop: spacing.sm },
  disclaimer: { ...typography.caption, color: colors.textFaint, lineHeight: 18, marginTop: spacing.lg },
});

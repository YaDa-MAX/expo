import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  radius,
  space,
  useTheme,
  VERDICT_ICON,
  VERDICT_LABEL,
  VERDICT_TONE,
  type Status,
  type Tone,
} from './theme';
import type { Finding } from '../domain/types';

export function Screen({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  return (
    <SafeAreaView edges={['top']} style={[{ flex: 1, backgroundColor: theme.bg }, style]}>
      {children}
    </SafeAreaView>
  );
}

export function ScrollScreen({
  children,
  header,
  style,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Screen style={style}>
      {header}
      <ScrollView
        contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl * 2, gap: space.md }}
        keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </Screen>
  );
}

export function Title({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const theme = useTheme();
  return (
    <Text style={[{ color: theme.text, fontSize: 28, fontWeight: '700' }, style]}>{children}</Text>
  );
}

export function Subtitle({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return <Text style={{ color: theme.muted, fontSize: 15, lineHeight: 21 }}>{children}</Text>;
}

export function SectionTitle({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.rowBetween}>
      <Text
        style={{
          color: theme.muted,
          fontSize: 12,
          fontWeight: '700',
          letterSpacing: 0.8,
          textTransform: 'uppercase',
          marginTop: space.sm,
        }}>
        {children}
      </Text>
      {right}
    </View>
  );
}

export function Body({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const theme = useTheme();
  return (
    <Text style={[{ color: theme.text, fontSize: 15, lineHeight: 21 }, style]}>{children}</Text>
  );
}

export function Muted({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const theme = useTheme();
  return (
    <Text style={[{ color: theme.muted, fontSize: 13, lineHeight: 19 }, style]}>{children}</Text>
  );
}

export function Card({
  children,
  onPress,
  style,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const content = (
    <View
      style={[
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: StyleSheet.hairlineWidth,
          borderRadius: radius.lg,
          padding: space.lg,
          gap: space.sm,
        },
        style,
      ]}>
      {children}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      {content}
    </Pressable>
  );
}

export function Badge({
  label,
  tone = 'neutral',
  icon,
}: {
  label: string;
  tone?: Tone;
  icon?: string;
}) {
  const theme = useTheme();
  const colors = theme.tone[tone];
  return (
    <View
      style={{
        backgroundColor: colors.bg,
        borderRadius: radius.pill,
        paddingHorizontal: space.md,
        paddingVertical: 5,
        alignSelf: 'flex-start',
      }}>
      <Text style={{ color: colors.fg, fontSize: 12, fontWeight: '700' }}>
        {icon ? `${icon} ` : ''}
        {label}
      </Text>
    </View>
  );
}

export function VerdictBadge({ status }: { status: Status }) {
  return (
    <Badge label={VERDICT_LABEL[status]} tone={VERDICT_TONE[status]} icon={VERDICT_ICON[status]} />
  );
}

export function Chip({
  label,
  active,
  onPress,
  tone = 'accent',
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  tone?: Tone;
}) {
  const theme = useTheme();
  const colors = theme.tone[tone];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: active ? colors.bg : theme.surface,
        borderColor: active ? colors.fg : theme.border,
        borderWidth: StyleSheet.hairlineWidth,
        borderRadius: radius.pill,
        paddingHorizontal: space.md,
        paddingVertical: space.sm,
        opacity: pressed ? 0.7 : 1,
      })}>
      <Text style={{ color: active ? colors.fg : theme.muted, fontSize: 13, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}) {
  const theme = useTheme();
  const background =
    variant === 'primary' ? theme.accent : variant === 'danger' ? theme.tone.bad.bg : theme.surface;
  const color =
    variant === 'primary' ? '#FFFFFF' : variant === 'danger' ? theme.tone.bad.fg : theme.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        backgroundColor: background,
        borderColor: variant === 'secondary' ? theme.border : 'transparent',
        borderWidth: StyleSheet.hairlineWidth,
        borderRadius: radius.md,
        paddingVertical: 14,
        paddingHorizontal: space.lg,
        alignItems: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
      })}>
      <Text style={{ color, fontSize: 15, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: string;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: space.md, paddingVertical: space.xxl }}>
      <Text style={{ fontSize: 44 }}>{icon}</Text>
      <Text style={{ color: theme.text, fontSize: 18, fontWeight: '700', textAlign: 'center' }}>
        {title}
      </Text>
      <Text
        style={{
          color: theme.muted,
          fontSize: 15,
          lineHeight: 21,
          textAlign: 'center',
          maxWidth: 340,
        }}>
        {body}
      </Text>
      {action}
    </View>
  );
}

export function KeyValue({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.rowBetween, { paddingVertical: 6, gap: space.lg }]}>
      <Text style={{ color: theme.muted, fontSize: 14, flexShrink: 1 }}>{label}</Text>
      <Text
        style={{
          color: theme.text,
          fontSize: 14,
          fontWeight: '600',
          flexShrink: 1,
          textAlign: 'right',
        }}>
        {value}
      </Text>
    </View>
  );
}

/** One rule result: what was checked, what came out, and what to do about it. */
export function FindingRow({ finding }: { finding: Finding }) {
  const theme = useTheme();
  const tone = theme.tone[VERDICT_TONE[finding.verdict]];
  return (
    <View style={{ flexDirection: 'row', gap: space.md, paddingVertical: space.sm }}>
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: radius.pill,
          backgroundColor: tone.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text style={{ color: tone.fg, fontSize: 12, fontWeight: '800' }}>
          {VERDICT_ICON[finding.verdict]}
        </Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: theme.muted, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 }}>
          {finding.aspect.toUpperCase()}
          {finding.kind === 'style' ? ' · STILHINWEIS' : ''}
        </Text>
        <Text style={{ color: theme.text, fontSize: 14, lineHeight: 20 }}>{finding.message}</Text>
        {finding.hint ? (
          <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19 }}>→ {finding.hint}</Text>
        ) : null}
      </View>
    </View>
  );
}

export function Divider() {
  const theme = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: theme.border }} />;
}

export function Row({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.rowBetween, style]}>{children}</View>;
}

export function ChipBar({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // Without this the row stretches to fill the surrounding column and the
      // chips grow into ovals.
      style={{ flexGrow: 0, flexShrink: 0 }}
      contentContainerStyle={{
        gap: space.sm,
        paddingHorizontal: space.lg,
        paddingTop: space.md,
        paddingBottom: space.sm,
        alignItems: 'center',
      }}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
});

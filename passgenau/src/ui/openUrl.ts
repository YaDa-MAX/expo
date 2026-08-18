import { Linking } from 'react-native';

/**
 * Öffnet eine Adresse und schluckt den Fehler nicht.
 *
 * `Linking.openURL` lehnt ab, wenn kein Programm für die Adresse zuständig ist.
 * Das ist nichts, was ein Nutzer beheben kann, also bleibt die Oberfläche
 * stehen — gemeldet wird es trotzdem, sonst sucht man den Fehler an der
 * falschen Stelle.
 */
export function openUrl(url: string): void {
  Linking.openURL(url).catch((error: unknown) => {
    console.warn(
      `Die Adresse ${url} ließ sich nicht öffnen — auf diesem Gerät ist kein Browser dafür ` +
        `registriert. Kopiere sie und öffne sie von Hand. Ursache: ${String(error)}`,
    );
  });
}

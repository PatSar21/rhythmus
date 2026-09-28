/**
 * Reihenfolge der Hauptseiten.
 *
 * Eine Liste, zwei Leser: die Leiste unten (`BottomNav`) und das Wischen
 * (`useSwipeNavigation`). Was unten von links nach rechts steht, liegt beim
 * Wischen in derselben Richtung — zwei Listen waeren zwei Gelegenheiten, dass
 * das auseinanderlaeuft.
 */
// Seit 1.7.0 steht "Wissen" an der Stelle von "Supps"; die Supplement-Liste ist
// von dort aus erreichbar (Tab zeigt dann weiter "Wissen" als aktiv).
export const NAV_REIHENFOLGE = ["/", "/zyklus", "/ernaehrung", "/themen", "/sport", "/profil"] as const;

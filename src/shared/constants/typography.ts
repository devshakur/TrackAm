/**
 * Inter — UI font for TrackAm. Loaded via expo-font in the root layout.
 * Use fontFamily (not fontWeight alone) so weights render correctly on native.
 */
export const AppFontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export type AppFontWeight = keyof typeof AppFontFamily;

export function appFontFamily(weight: AppFontWeight = 'regular') {
  return AppFontFamily[weight];
}

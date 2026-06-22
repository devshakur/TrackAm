import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthColors } from '@/features/auth/constants/auth-theme';
import type { AuthMode } from '@/features/auth/types/auth.types';
import { AppFontFamily } from '@/shared/constants/typography';
import { Spacing } from '@/shared/constants/theme';

type AuthTabSwitcherProps = {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
};

export function AuthTabSwitcher({ mode, onModeChange }: AuthTabSwitcherProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: mode === 'login' }}
        onPress={() => onModeChange('login')}
        style={[styles.tab, mode === 'login' && styles.tabActive]}>
        <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Login</Text>
      </Pressable>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: mode === 'register' }}
        onPress={() => onModeChange('register')}
        style={[styles.tab, mode === 'register' && styles.tabActive]}>
        <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>Register</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: AuthColors.inputBackground,
    borderRadius: 999,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two + 2,
    borderRadius: 999,
  },
  tabActive: {
    backgroundColor: AuthColors.accent,
  },
  tabText: {
    fontSize: 15,
    fontFamily: AppFontFamily.semiBold,
    color: '#6B7280',
  },
  tabTextActive: {
    fontFamily: AppFontFamily.semiBold,
    color: '#111827',
  },
});

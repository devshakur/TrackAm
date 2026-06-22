import { StyleSheet, Text, View } from 'react-native';

import { AuthColors } from '@/features/auth/constants/auth-theme';
import { AppFontFamily } from '@/shared/constants/typography';
import { Spacing } from '@/shared/constants/theme';

export function AuthDivider() {
  return (
    <View style={styles.container}>
      <View style={styles.line} />
      <Text style={styles.text}>Or continue with</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: AuthColors.divider,
  },
  text: {
    fontSize: 13,
    fontFamily: AppFontFamily.regular,
    color: '#9CA3AF',
  },
});

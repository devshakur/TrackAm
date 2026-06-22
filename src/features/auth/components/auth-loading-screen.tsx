import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedView } from '@/shared/components/themed-view';

export function AuthLoadingScreen() {
  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator size="large" />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

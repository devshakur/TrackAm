import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { SymbolView } from 'expo-symbols';
import { useMemo, useEffect, type ComponentProps } from 'react';
import { Alert, Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/features/auth/context/auth-context';
import { HomeColors } from '@/features/home/constants/home-theme';
import { MOCK_DEVICE } from '@/features/home/constants/mock-device';
import { AppFontFamily } from '@/shared/constants/typography';
import { Spacing } from '@/shared/constants/theme';

type DeviceBottomSheetProps = {
  onRefresh: () => void;
  onHeightChange?: (height: number) => void;
};

function SheetActionRow({
  icon,
  label,
}: {
  icon: ComponentProps<typeof SymbolView>['name'];
  label: string;
}) {
  return (
    <Pressable style={styles.actionRow}>
      <View style={styles.actionIconWrap}>
        <SymbolView name={icon} size={18} tintColor={HomeColors.title} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

export function DeviceBottomSheet({ onRefresh, onHeightChange }: DeviceBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const windowHeight = Dimensions.get('window').height;
  const snapPoints = useMemo(
    () => [Math.round(windowHeight * 0.45), Math.round(windowHeight * 0.85)],
    [windowHeight],
  );

  useEffect(() => {
    onHeightChange?.(snapPoints[0]);
  }, [onHeightChange, snapPoints]);

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          void signOut();
        },
      },
    ]);
  };

  return (
    <BottomSheet
      index={0}
      snapPoints={snapPoints}
      handleIndicatorStyle={styles.handle}
      backgroundStyle={styles.sheetBackground}
      enablePanDownToClose={false}
      style={styles.sheet}
      onChange={(index) => {
        const nextHeight = snapPoints[index] ?? snapPoints[0];
        onHeightChange?.(nextHeight);
      }}>
      <BottomSheetView style={[styles.content, { paddingBottom: insets.bottom + Spacing.three }]}>
        <View style={styles.headerRow}>
          <View style={styles.deviceAvatar}>
            <SymbolView
              name={{ ios: 'sensor.tag.radiowaves.forward.fill', android: 'sensors', web: 'sensors' }}
              size={20}
              tintColor={HomeColors.mapPin}
            />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.deviceName}>{MOCK_DEVICE.name}</Text>
            <Text style={styles.deviceStatus}>{MOCK_DEVICE.status}</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sign out"
              style={styles.iconButton}
              onPress={handleSignOut}>
              <SymbolView name={{ ios: 'gearshape', android: 'settings', web: 'settings' }} size={20} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Refresh location"
              style={styles.iconButton}
              onPress={onRefresh}>
              <SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={20} />
            </Pressable>
          </View>
        </View>

        <Pressable style={styles.findNearbyCard}>
          <View style={styles.findNearbyIconWrap}>
            <SymbolView
              name={{ ios: 'dot.radiowaves.left.and.right', android: 'wifi_tethering', web: 'wifi_tethering' }}
              size={22}
              tintColor={HomeColors.mapPin}
            />
          </View>
          <View style={styles.findNearbyText}>
            <Text style={styles.findNearbyTitle}>Find nearby</Text>
            <Text style={styles.findNearbySubtitle}>
              Play sound, get hints as you approach device
            </Text>
          </View>
          <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={18} />
        </Pressable>

        <View style={styles.actionsList}>
          <SheetActionRow icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }} label="Play sound" />
          <SheetActionRow
            icon={{ ios: 'person.badge.plus', android: 'person_add', web: 'person_add' }}
            label="Share device"
          />
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    zIndex: 2,
  },
  sheetBackground: {
    backgroundColor: HomeColors.sheetBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handle: {
    backgroundColor: HomeColors.sheetHandle,
    width: 40,
  },
  content: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  deviceAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: HomeColors.actionIconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  deviceName: {
    fontFamily: AppFontFamily.semiBold,
    fontSize: 18,
    color: HomeColors.title,
  },
  deviceStatus: {
    fontFamily: AppFontFamily.regular,
    fontSize: 14,
    color: HomeColors.subtitle,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  findNearbyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: HomeColors.findNearbyBackground,
    borderColor: HomeColors.findNearbyBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
  },
  findNearbyIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  findNearbyText: {
    flex: 1,
    gap: 4,
  },
  findNearbyTitle: {
    fontFamily: AppFontFamily.semiBold,
    fontSize: 16,
    color: HomeColors.title,
  },
  findNearbySubtitle: {
    fontFamily: AppFontFamily.regular,
    fontSize: 13,
    color: HomeColors.subtitle,
    lineHeight: 18,
  },
  actionsList: {
    gap: Spacing.one,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  actionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: HomeColors.actionIconBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontFamily: AppFontFamily.medium,
    fontSize: 16,
    color: HomeColors.title,
  },
});

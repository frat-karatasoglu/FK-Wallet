import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Text } from '@/src/components/ScaledText';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/src/store/useAuthStore';
import { useAccessInfo } from '@/src/store/useSubscriptionStore';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { CURRENCY_OPTIONS, type CurrencyCode } from '@/src/lib/format';
import { colors, spacing, iconTile, surface } from '@/src/theme';
import { Enter, PressableScale, useFocusEntrance } from '@/src/components/motion';
import { openFeedbackEmail, openStoreListing } from '@/src/lib/support';

const LEAD_DAY_OPTIONS = [1, 2, 3, 5, 7];

function getDisplayName(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : 'FK Cüzdan Kullanıcısı';
}

export default function SettingsScreen() {
  const session = useAuthStore((state) => state.session);
  const signOut = useAuthStore((state) => state.signOut);
  const notificationLeadDays = useSettingsStore((state) => state.notificationLeadDays);
  const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
  const currency = useSettingsStore((state) => state.currency);
  const fetchSettings = useSettingsStore((state) => state.fetchSettings);
  const updateNotificationLeadDays = useSettingsStore((state) => state.updateNotificationLeadDays);
  const updateNotificationsEnabled = useSettingsStore((state) => state.updateNotificationsEnabled);
  const updateCurrency = useSettingsStore((state) => state.updateCurrency);
  const router = useRouter();
  const access = useAccessInfo();
  const [isSigningOut, setIsSigningOut] = useState(false);

  function openManageSubscriptions() {
    // Google Play'in abonelik yönetim sayfası; iptal ve ödeme yöntemi buradan değişir.
    void Linking.openURL('https://play.google.com/store/account/subscriptions?package=com.fkwallet.app');
  }
  const [isSavingLeadDays, setIsSavingLeadDays] = useState<number | null>(null);
  const [isTogglingNotifications, setIsTogglingNotifications] = useState(false);
  const [isSavingCurrency, setIsSavingCurrency] = useState<string | null>(null);

  useEffect(() => { void fetchSettings(); }, [fetchSettings]);

  const displayName = getDisplayName(session?.user.user_metadata.display_name);
  const initials = useMemo(
    () => displayName.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toLocaleUpperCase('tr-TR'),
    [displayName]
  );

  async function handleSelectLeadDays(days: number) {
    setIsSavingLeadDays(days);
    await updateNotificationLeadDays(days);
    setIsSavingLeadDays(null);
  }

  async function handleToggleNotifications(value: boolean) {
    setIsTogglingNotifications(true);
    await updateNotificationsEnabled(value);
    setIsTogglingNotifications(false);
  }

  async function handleSelectCurrency(code: CurrencyCode) {
    setIsSavingCurrency(code);
    await updateCurrency(code);
    setIsSavingCurrency(null);
  }

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOut();
  }

  const entrance = useFocusEntrance();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Enter time={entrance} index={0}><Text style={styles.pageTitle}>Ayarlar</Text></Enter>

        <Enter time={entrance} index={1} style={styles.accountCard}>
          <Text style={styles.cardHeading}>Hesabım</Text>
          <View style={styles.accountRow}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
            <View style={styles.accountCopy}>
              <Text style={styles.name} numberOfLines={1}>{displayName}</Text>
              <Text style={styles.email} numberOfLines={1}>{session?.user.email}</Text>
            </View>
          </View>
        </Enter>

        {access.status !== 'free' ? (
        <Enter time={entrance} index={2} style={styles.subscriptionCard}>
          <View style={styles.reminderHeader}>
            <View style={[styles.reminderIcon, access.status === 'premium' && styles.premiumIcon]}>
              <Ionicons name="diamond-outline" size={20} color={access.status === 'premium' ? colors.white : colors.primary} />
            </View>
            <View style={styles.reminderTitleWrap}>
              <Text style={styles.reminderTitle}>Abonelik</Text>
              <Text style={[styles.enabledText, access.status === 'expired' && styles.expiredText]}>
                {access.status === 'premium'
                  ? 'Premium aktif'
                  : access.status === 'trial'
                    ? `Ücretsiz deneme · ${access.trialDaysLeft} gün kaldı`
                    : 'Deneme süresi doldu'}
              </Text>
            </View>
          </View>
          {access.status === 'premium' ? (
            <Pressable style={({ pressed }) => [styles.subscriptionButtonOutline, pressed && styles.pressed]} onPress={openManageSubscriptions}>
              <Text style={styles.subscriptionButtonOutlineText}>Aboneliği yönet</Text>
            </Pressable>
          ) : (
            <Pressable style={({ pressed }) => [styles.subscriptionButton, pressed && styles.pressed]} onPress={() => router.push('/paywall')}>
              <Text style={styles.subscriptionButtonText}>Premium’a geç</Text>
            </Pressable>
          )}
        </Enter>
        ) : null}

        <Enter time={entrance} index={3} style={styles.reminderCard}>
          <View style={styles.reminderHeader}>
            <View style={styles.reminderIcon}><Ionicons name="notifications-outline" size={20} color={colors.primary} /></View>
            <View style={styles.reminderTitleWrap}>
              <Text style={styles.reminderTitle}>Hatırlatmalar</Text>
              <Text style={styles.enabledText}>
                {notificationsEnabled ? 'Bildirimler açık' : 'Bildirimler kapalı'}
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleToggleNotifications}
              disabled={isTogglingNotifications}
              trackColor={{ true: colors.primary }}
            />
          </View>

          {notificationsEnabled ? (
            <>
              <Text style={styles.question}>Kaç gün önce hatırlatalım?</Text>
              <View style={styles.chipRow}>
                {LEAD_DAY_OPTIONS.map((days) => {
                  const selected = days === notificationLeadDays;
                  return (
                    <Pressable
                      key={days}
                      onPress={() => handleSelectLeadDays(days)}
                      disabled={isSavingLeadDays != null}
                      style={({ pressed }) => [styles.dayChip, selected && styles.dayChipSelected, pressed && styles.pressed]}
                    >
                      <Text style={[styles.dayChipText, selected && styles.dayChipTextSelected]}>{days} gün</Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.reminderDivider} />
              <View style={styles.dayReminderRow}>
                <Ionicons name="time-outline" size={16} color={colors.slate500} />
                <Text style={styles.dayReminderText}>Ödeme günü ayrıca hatırlatılır.</Text>
              </View>
            </>
          ) : null}
        </Enter>

        <Enter time={entrance} index={4} style={styles.currencyCard}>
          <View style={styles.currencyHeader}>
            <View style={styles.currencyIcon}><Ionicons name="wallet-outline" size={18} color={colors.primary} /></View>
            <Text style={styles.currencyTitle}>Para birimi</Text>
          </View>
          <View style={styles.chipRow}>
            {CURRENCY_OPTIONS.map((option) => {
              const selected = option.code === currency;
              return (
                <Pressable
                  key={option.code}
                  onPress={() => handleSelectCurrency(option.code)}
                  disabled={isSavingCurrency != null}
                  style={({ pressed }) => [styles.currencyChip, selected && styles.dayChipSelected, pressed && styles.pressed]}
                >
                  <Text style={[styles.dayChipText, selected && styles.dayChipTextSelected]}>
                    {option.symbol} {option.code}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Enter>

        <Enter time={entrance} index={5} style={styles.supportCard}>
          <Text style={[styles.cardHeading, styles.supportHeading]}>Destek</Text>
          <SupportRow icon="help-circle-outline" title="Yardım ve SSS" onPress={() => router.push('/help')} />
          <SupportRow icon="star-outline" title="Uygulamayı değerlendir" onPress={() => void openStoreListing()} />
          <SupportRow icon="mail-outline" title="Geri bildirim gönder" onPress={() => void openFeedbackEmail()} last />
        </Enter>

        <Enter time={entrance} index={6}>
        <PressableScale
          innerStyle={[styles.signOutButton, isSigningOut && styles.disabled]}
          onPress={handleSignOut}
          disabled={isSigningOut}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.overdue} />
          <Text style={styles.signOutText}>{isSigningOut ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}</Text>
        </PressableScale>
        </Enter>
      </ScrollView>
    </SafeAreaView>
  );
}

function SupportRow({
  icon,
  title,
  onPress,
  last = false,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.supportRow, !last && styles.supportRowBorder, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={styles.supportIcon}><Ionicons name={icon} size={19} color={colors.primary} /></View>
      <Text style={styles.supportTitle}>{title}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.slate400} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  supportCard: { ...surface, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, marginBottom: spacing.md },
  supportHeading: { marginBottom: spacing.xs },
  supportRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 13 },
  supportRowBorder: { borderBottomWidth: 1, borderBottomColor: '#eef2f7' },
  supportIcon: { ...iconTile, width: 36, height: 36, borderRadius: 11, backgroundColor: '#e8f0ff' },
  supportTitle: { flex: 1, color: colors.slate800, fontSize: 15, fontWeight: '600' },
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.5 },
  pageTitle: { color: '#0f2852', fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  accountCard: { ...surface, padding: spacing.lg },
  cardHeading: { color: '#94a3b8', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  avatar: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  avatarText: { color: colors.white, fontSize: 18, fontWeight: '800' },
  accountCopy: { flex: 1, minWidth: 0 },
  name: { color: '#112c59', fontSize: 16, fontWeight: '700' },
  email: { color: '#70819f', fontSize: 13, marginTop: 1 },
  reminderCard: { ...surface, padding: spacing.lg },
  subscriptionCard: { ...surface, padding: spacing.lg, marginBottom: spacing.md, gap: spacing.md },
  premiumIcon: { backgroundColor: colors.income },
  expiredText: { color: colors.overdue },
  subscriptionButton: { minHeight: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  subscriptionButtonText: { color: colors.white, fontSize: 14, fontWeight: '700' },
  subscriptionButtonOutline: { minHeight: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.primary },
  subscriptionButtonOutlineText: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  reminderHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  reminderIcon: { ...iconTile, backgroundColor: '#e8f0ff' },
  reminderTitleWrap: { flex: 1, minWidth: 0 },
  reminderTitle: { color: '#112c59', fontSize: 16, fontWeight: '700' },
  enabledText: { color: colors.primary, fontSize: 13, fontWeight: '600', marginTop: 2 },
  question: { color: '#70819f', fontSize: 13, fontWeight: '500', marginTop: spacing.lg },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  dayChip: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: '#d6e0ef' },
  currencyChip: { minWidth: 82, flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: '#d6e0ef' },
  dayChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayChipText: { color: '#17315e', fontSize: 13, fontWeight: '600' },
  dayChipTextSelected: { color: colors.white },
  reminderDivider: { height: 1, backgroundColor: '#e6edf7', marginTop: spacing.lg },
  dayReminderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  dayReminderText: { flex: 1, color: '#70819f', fontSize: 13 },
  currencyCard: { ...surface, padding: spacing.lg },
  currencyHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  currencyIcon: { ...iconTile, backgroundColor: '#e8f0ff' },
  currencyTitle: { color: '#112c59', fontSize: 16, fontWeight: '700' },
  signOutButton: { minHeight: 52, borderRadius: 16, borderWidth: 1, borderColor: '#fecdd3', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: '#fff5f6' },
  signOutText: { color: colors.overdue, fontSize: 15, fontWeight: '700' },
});

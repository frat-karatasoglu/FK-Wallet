import { useState, type ComponentProps } from 'react';
import { LayoutAnimation, Platform, Pressable, ScrollView, StyleSheet, UIManager, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { Text } from '@/src/components/ScaledText';
import { openFeedbackEmail, openStoreListing } from '@/src/lib/support';
import { colors, iconTile, spacing, surface } from '@/src/theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Kart nasıl eklerim?',
    a: 'Alttaki + butonuna bas ve "Kart"ı seç. Banka adını, kesim ve son ödeme gününü, istersen limitini gir. Güncel borcu ve ekstreyi daha sonra kart detayında kalem simgesine basarak güncelleyebilirsin.',
  },
  {
    q: 'Güncel borç ile ekstre arasındaki fark ne?',
    a: 'Güncel borç kartının toplam borcudur. Ekstre ise bu ay kesilen ve son ödeme gününe kadar ödemen gereken tutardır. Bu yüzden ekstre güncel borcu geçemez.',
  },
  {
    q: 'Hatırlatmalar ne zaman gelir?',
    a: 'Son ödeme gününden, Ayarlar > Hatırlatmalar’da seçtiğin gün sayısı kadar önce (1–7 gün) ve ödeme günü sabah 09:00’da bildirim gelir. Telefonun bildirim izninin açık olması gerekir.',
  },
  {
    q: 'Harcamayı nereden ödediğimi nasıl seçerim?',
    a: 'Gider eklerken "Nereden ödendi?" kısmından seç: kart seçersen tutar kartın borcuna eklenir, hesap seçersen hesabın bakiyesinden, nakit seçersen elindeki nakitten düşülür.',
  },
  {
    q: '"Nakit (elimdeki)" ne işe yarar?',
    a: 'Cüzdanım > Hesaplarım’da cebindeki parayı tutar. Gelir eklerken "Nakit"i seçersen tutar buraya eklenir. Kalem simgesine basıp istediğin zaman düzeltebilirsin.',
  },
  {
    q: 'Kredi ve taksitleri nasıl takip ederim?',
    a: '+ butonundan "Borç / Kredi"yi seç. Taksit tutarını, taksit sayısını ve ödeme aralığını (her ay, 3, 6 ya da 12 ayda bir) gir. Her ödemede "Taksit Ödendi"ye bas; kalan borç ve ödeme geçmişi güncellenir.',
  },
  {
    q: 'Planlı ödeme nedir?',
    a: 'Fatura, kira, abonelik gibi düzenli ödemelerin içindir. Ödendi olarak işaretlediğinde bir sonraki döneme kendiliğinden taşınır ve yine hatırlatılır.',
  },
  {
    q: 'Net Durum nasıl hesaplanıyor?',
    a: 'Hesaplarındaki bakiye + elindeki nakit − tüm borçların (kart borçları ve Borçlarım). Artıdaysa mavi, eksideyse kırmızı görünür.',
  },
  {
    q: 'Para birimini değiştirebilir miyim?',
    a: 'Evet. Ayarlar > Para birimi’nden TL, dolar, euro ya da sterlin seçebilirsin.',
  },
  {
    q: 'Verilerim güvende mi?',
    a: 'Verilerin hesabına bağlı olarak şifreli bağlantıyla saklanır ve sadece sen görürsün. Uygulama banka hesabına bağlanmaz; kart numarasının tamamını, şifre ya da CVV istemez, sadece son 4 haneyi kullanır.',
  },
  {
    q: 'Şifremi unuttum, ne yapmalıyım?',
    a: 'Giriş ekranında "Şifremi unuttum"a bas. E-postana gelen kodu girip yeni şifreni belirleyebilirsin.',
  },
  {
    q: 'Hesabımı nasıl silerim?',
    a: 'Sağ üstteki profil simgesine bas, açılan Profil ekranında "Hesabımı Sil"i seç. Hesabın ve tüm verilerin kalıcı olarak silinir.',
  },
];

function Row({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} onPress={onPress} accessibilityRole="button">
      <View style={styles.rowIcon}><Ionicons name={icon} size={20} color={colors.primary} /></View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.slate400} />
    </Pressable>
  );
}

export default function HelpScreen() {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(0);

  function toggle(i: number) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((current) => (current === i ? null : i));
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <Text style={styles.sectionLabel}>Sık sorulan sorular</Text>
      <View style={styles.card}>
        {FAQ.map((item, i) => {
          const expanded = open === i;
          return (
            <View key={item.q} style={[styles.faqItem, i > 0 && styles.divider]}>
              <Pressable
                onPress={() => toggle(i)}
                style={styles.faqHeader}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
              >
                <Text style={styles.question}>{item.q}</Text>
                <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.slate400} />
              </Pressable>
              {expanded ? <Text style={styles.answer}>{item.a}</Text> : null}
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Daha fazla yardım</Text>
      <View style={styles.card}>
        <Row icon="play-circle-outline" title="Tanıtımı tekrar izle" subtitle="Uygulamanın kısa turu" onPress={() => router.push('/onboarding')} />
        <View style={styles.divider} />
        <Row icon="mail-outline" title="Bize yaz" subtitle="Soru, hata bildirimi ya da öneri" onPress={() => void openFeedbackEmail()} />
        <View style={styles.divider} />
        <Row icon="star-outline" title="Uygulamayı değerlendir" subtitle="Google Play’de puan ver" onPress={() => void openStoreListing()} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  sectionLabel: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  card: { ...surface, overflow: 'hidden', marginBottom: spacing.md },
  faqItem: { paddingHorizontal: spacing.lg },
  divider: { borderTopWidth: 1, borderTopColor: '#eef2f7' },
  faqHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 15 },
  question: { flex: 1, color: colors.slate800, fontSize: 15, fontWeight: '700' },
  answer: { color: colors.slate600, fontSize: 14, lineHeight: 21, paddingBottom: 16, marginTop: -4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 14 },
  rowIcon: { ...iconTile, backgroundColor: colors.primaryLight },
  rowCopy: { flex: 1 },
  rowTitle: { color: colors.slate800, fontSize: 15, fontWeight: '700' },
  rowSubtitle: { color: colors.slate500, fontSize: 12.5, marginTop: 1 },
  pressed: { backgroundColor: '#f6f8fc' },
});

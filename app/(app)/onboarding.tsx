import { useRef, useState, type ComponentProps } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/src/components/ScaledText';
import { markOnboardingSeen } from '@/src/lib/onboarding';
import { colors, heroGradients, heroShadows, spacing, type HeroTone } from '@/src/theme';

interface Slide {
  tone: HeroTone;
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  text: string;
}

const SLIDES: Slide[] = [
  {
    tone: 'blue',
    icon: 'card-outline',
    title: 'Kartların tek yerde',
    text: 'Kredi kartlarını ekle; güncel borcu, ekstreyi, kesim ve son ödeme gününü bir bakışta gör.',
  },
  {
    tone: 'red',
    icon: 'people-outline',
    title: 'Borç ve taksitler',
    text: 'Kredi, kira, fatura ya da kişisel borçlarını ekle. Taksit ödedikçe kalan borcun güncellensin.',
  },
  {
    tone: 'green',
    icon: 'notifications-outline',
    title: 'Ödeme gününü kaçırma',
    text: 'Son ödemeden önce ve ödeme günü sabah 09:00’da hatırlatma gelir. Kaç gün önce uyarılacağını Ayarlar’dan seç.',
  },
  {
    tone: 'amber',
    icon: 'add',
    title: 'Saniyeler içinde ekle',
    text: 'Alttaki + butonuyla gelir, gider, kart, hesap, borç ya da planlı ödeme ekle.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== index) setIndex(next);
  }

  async function finish() {
    await markOnboardingSeen();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  function next() {
    if (isLast) {
      void finish();
      return;
    }
    scrollRef.current?.scrollTo({ x: width * (index + 1), animated: true });
    setIndex(index + 1);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        {!isLast ? (
          <Pressable onPress={finish} hitSlop={12} accessibilityRole="button">
            <Text style={styles.skip}>Atla</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.flex}
      >
        {SLIDES.map((slide) => (
          <View key={slide.title} style={[styles.slide, { width }]}>
            <View style={[styles.artShadow, { shadowColor: heroShadows[slide.tone] }]}>
              <LinearGradient
                colors={heroGradients[slide.tone]}
                locations={[0, 0.6, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.art}
              >
                <View style={styles.artIcon}>
                  <Ionicons name={slide.icon} size={64} color="#ffffff" />
                </View>
              </LinearGradient>
            </View>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.text}>{slide.text}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((slide, i) => (
            <View key={slide.title} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <Pressable
          onPress={next}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{isLast ? 'Başlayalım' : 'İleri'}</Text>
          <Ionicons name={isLast ? 'checkmark' : 'arrow-forward'} size={20} color={colors.white} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  topBar: { height: 48, alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: spacing.xl },
  skip: { color: colors.slate500, fontSize: 15, fontWeight: '700' },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxl },
  artShadow: {
    borderRadius: 48,
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
    backgroundColor: colors.white,
  },
  art: { width: 180, height: 180, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  artIcon: {
    width: 112,
    height: 112,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: 44, fontSize: 26, fontWeight: '800', color: colors.slate800, textAlign: 'center' },
  text: { marginTop: 12, fontSize: 15.5, lineHeight: 23, color: colors.slate500, textAlign: 'center' },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.slate300 },
  dotActive: { width: 22, backgroundColor: colors.primary },
  button: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  pressed: { opacity: 0.88 },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});

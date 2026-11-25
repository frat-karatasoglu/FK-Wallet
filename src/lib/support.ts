// Destek ve geri bildirim bağlantıları (mağaza sayfasındaki iletişim adresiyle aynı).
import { Linking } from 'react-native';

export const SUPPORT_EMAIL = 'karatasoglufirat@gmail.com';
export const PLAY_PACKAGE = 'com.fkwallet.app';

/** Google Play'de uygulamanın sayfasını açar; puan ve yorum buradan verilir. */
export async function openStoreListing() {
  try {
    await Linking.openURL(`market://details?id=${PLAY_PACKAGE}`);
  } catch {
    await Linking.openURL(`https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}`);
  }
}

/** Kullanıcının e-posta uygulamasını hazır konu satırıyla açar. */
export async function openFeedbackEmail() {
  const subject = encodeURIComponent('FK Cüzdan geri bildirim');
  await Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}`);
}

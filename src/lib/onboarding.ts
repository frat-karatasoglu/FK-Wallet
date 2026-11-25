import AsyncStorage from '@react-native-async-storage/async-storage';

// Tanıtım turu cihaz başına bir kez gösterilir; Yardım ekranından tekrar açılabilir.
const KEY = 'fkc.onboarding.v1';

export async function hasSeenOnboarding() {
  try {
    return (await AsyncStorage.getItem(KEY)) === 'done';
  } catch {
    return true; // Depolama okunamazsa kullanıcıyı turla rahatsız etme.
  }
}

export async function markOnboardingSeen() {
  try {
    await AsyncStorage.setItem(KEY, 'done');
  } catch {
    // Yazılamazsa bir dahaki açılışta tekrar gösterilir; sorun değil.
  }
}

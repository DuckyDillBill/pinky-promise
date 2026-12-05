import { useRef } from "react";
import { StyleSheet, View, Share } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import * as Haptics from "expo-haptics";

const APP_URL = "https://pinky-promise-viridis2.vercel.app";
const PAPER = "#FFD9E5";

export default function App() {
  const web = useRef(null);

  // The web app posts small messages so the phone can buzz and open the native share sheet.
  const onMessage = async (e) => {
    let msg;
    try { msg = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (msg.type === "haptic") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (msg.type === "tap") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (msg.type === "share" && msg.url) {
      try { await Share.share({ message: msg.text || "", url: msg.url }); } catch {}
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
        <StatusBar style="dark" backgroundColor={PAPER} />
        <View style={styles.root}>
          <WebView
            ref={web}
            source={{ uri: APP_URL }}
            style={styles.root}
            originWhitelist={["*"]}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            allowsInlineMediaPlayback
            allowsBackForwardNavigationGestures
            mediaCapturePermissionGrantType="grant"
            bounces={false}
            overScrollMode="never"
            setSupportMultipleWindows={false}
            injectedJavaScriptBeforeContentLoaded={"window.PINKY_NATIVE = true; true;"}
            onMessage={onMessage}
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PAPER },
});

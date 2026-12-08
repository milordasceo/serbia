import { useEffect, useRef, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { color, space } from "@/theme";

type Props = {
  children: ReactNode;
  scroll?: boolean;
  /** Changes after a close on this screen: scroll back to the top. */
  scrollKey?: number;
};

export function Screen({ children, scroll = true, scrollKey }: Props) {
  const scroller = useRef<ScrollView>(null);
  const prevKey = useRef(scrollKey);

  useEffect(() => {
    if (!scroll || scrollKey === undefined) return;
    if (prevKey.current === scrollKey) return;
    prevKey.current = scrollKey;
    // Second frame: the new task changes content height after the first scroll.
    const scrollTop = () => scroller.current?.scrollTo({ y: 0, animated: false });
    scrollTop();
    const frame = requestAnimationFrame(scrollTop);
    return () => cancelAnimationFrame(frame);
  }, [scroll, scrollKey]);

  if (!scroll) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={["top"]}>
        {children}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }} edges={["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scroller}
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 40,
            paddingTop: 8,
            gap: space.xl,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ gap: space.xl }}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

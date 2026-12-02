import React from "react";
import {
  Pressable as NativePressable,
  TouchableOpacity as NativeTouchableOpacity,
} from "react-native";
import { playSfx } from "../../services/audioService";

function withTapSound(Component) {
  return React.forwardRef(function SoundedTouchable(
    { disabled, onPress, ...props },
    ref,
  ) {
    const handlePress = onPress
      ? (...args) => {
          if (!disabled) playSfx("ui_tap");
          onPress(...args);
        }
      : undefined;

    return (
      <Component
        {...props}
        ref={ref}
        disabled={disabled}
        onPress={handlePress}
      />
    );
  });
}

export const Pressable = withTapSound(NativePressable);
export const TouchableOpacity = withTapSound(NativeTouchableOpacity);

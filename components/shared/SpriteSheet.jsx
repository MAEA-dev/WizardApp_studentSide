
import { useEffect, useRef, useState } from "react";
import { Image, View, StyleSheet } from "react-native";

export default function SpriteSheet({
  source,
  frameWidth = 128,
  frameHeight = 128,
  frameCount = 6,
  fps = 6,
  scale = 1,
  loop = true,
  paused = false,
  onComplete,
  layers = [],
  imageStyle,
}) {
  const [frameIndex, setFrameIndex] = useState(0);
  const timeoutRef = useRef(null);
  const currentFrameRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  const sources = [source, ...layers].filter(Boolean);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (paused || !source) return undefined;

    let completed = false;
    const frameSpeed = 1000 / fps;

    currentFrameRef.current = 0;
    setFrameIndex(0);

    const animate = () => {
      const nextFrame = currentFrameRef.current + 1;

      if (nextFrame >= frameCount) {
        if (!loop) {
          completed = true;
          onCompleteRef.current?.();
          return;
        }

        currentFrameRef.current = 0;
      } else {
        currentFrameRef.current = nextFrame;
      }

      setFrameIndex(currentFrameRef.current);
      timeoutRef.current = setTimeout(animate, frameSpeed);
    };

    timeoutRef.current = setTimeout(animate, frameSpeed);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [source, frameCount, fps, loop, paused]);

  return (
    <View
      style={[
        styles.frame,
        {
          width: frameWidth * scale,
          height: frameHeight * scale,
        },
      ]}
    >
      {sources.map((imageSource, index) => (
        <Image
          key={index}
          source={imageSource}
          style={[
            {
              position: "absolute",
              top: 0,
              left: 0,
              width: frameWidth * frameCount * scale,
              height: frameHeight * scale,
              transform: [
                {
                  translateX: -frameIndex * frameWidth * scale,
                },
              ],
            },
            imageStyle,
          ]}
          resizeMode="stretch"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: "hidden",
  },
});

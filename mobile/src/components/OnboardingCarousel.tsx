import React, { forwardRef, useImperativeHandle, useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { OnboardingSlide } from './OnboardingSlide';
import { PageDots } from './PageDots';
import { SkipQueue, VideoConsult, Prescription } from '@/assets/illustrations';

export interface OnboardingCarouselRef {
  scrollToLastSlide: () => void;
  activeIndex: number;
}

interface SlideData {
  id: string;
  headlineKey: string;
  textKey: string;
  illustration: React.ReactNode;
}

const SLIDES: SlideData[] = [
  {
    id: 'slide-1',
    headlineKey: 'onboarding.slide1.headline',
    textKey: 'onboarding.slide1.text',
    illustration: <SkipQueue width={220} height={220} />,
  },
  {
    id: 'slide-2',
    headlineKey: 'onboarding.slide2.headline',
    textKey: 'onboarding.slide2.text',
    illustration: <VideoConsult width={220} height={220} />,
  },
  {
    id: 'slide-3',
    headlineKey: 'onboarding.slide3.headline',
    textKey: 'onboarding.slide3.text',
    illustration: <Prescription width={220} height={220} />,
  },
];

export const OnboardingCarousel = forwardRef<OnboardingCarouselRef>((_props, ref) => {
  const { width } = useWindowDimensions();
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoAdvanceEnabled, setAutoAdvanceEnabled] = useState(true);

  const flatListRef = useRef<FlatList<SlideData>>(null);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  // Handler defined early with useCallback
  const onUserScrollBegin = useCallback(() => {
    setAutoAdvanceEnabled(false);
  }, []);

  // Update active dot index based on scroll position
  const onMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = e.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / width);
      if (index >= 0 && index < SLIDES.length) {
        setActiveIndex(index);
      }
    },
    [width]
  );

  // Imperative handle for parent to control skip
  useImperativeHandle(
    ref,
    () => ({
      scrollToLastSlide: () => {
        setAutoAdvanceEnabled(false);
        const lastIndex = SLIDES.length - 1;
        flatListRef.current?.scrollToIndex({ index: lastIndex, animated: true });
        setActiveIndex(lastIndex);
      },
      activeIndex,
    }),
    [activeIndex]
  );

  // Auto advance every 4 seconds until user manually swipes
  useEffect(() => {
    if (!autoAdvanceEnabled) return;

    const timer = setInterval(() => {
      const nextIndex = (activeIndexRef.current + 1) % SLIDES.length;
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
      setActiveIndex(nextIndex);
    }, 4000);

    return () => clearInterval(timer);
  }, [autoAdvanceEnabled]);

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        snapToInterval={width}
        snapToAlignment="center"
        decelerationRate="fast"
        onScrollBeginDrag={onUserScrollBegin}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={(_data, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => (
          <OnboardingSlide
            width={width}
            illustration={item.illustration}
            headline={t(item.headlineKey)}
            text={t(item.textKey)}
          />
        )}
      />
      <PageDots total={SLIDES.length} activeIndex={activeIndex} />
    </View>
  );
});

OnboardingCarousel.displayName = 'OnboardingCarousel';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
});

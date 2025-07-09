import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Types

type RootStackParamList = {
  Age: { gender: string };
  Height: { gender: string; age: number | string };
};

type AgeScreenProps = NativeStackScreenProps<RootStackParamList, 'Age'>;

const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 7;

const AgeScreen = ({ navigation, route }: AgeScreenProps) => {
  const { gender } = route.params || {};
  const ageOptions = Array.from({ length: 83 }, (_, i) => i + 18); // 18 to 100
  const [selectedAge, setSelectedAge] = useState<number>(28);
  const flatListRef = useRef<FlatList>(null);

  // Scroll to selected age on mount
  React.useEffect(() => {
    const idx = ageOptions.indexOf(selectedAge);
    if (flatListRef.current && idx > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: idx, animated: false });
      }, 100);
    }
  }, []);

  const handleContinue = () => {
    navigation.navigate('Height', { gender, age: selectedAge });
  };

  const handleSkip = () => {
    navigation.navigate('Height', { gender, age: 'Other' });
  };

  const renderItem = ({ item }: { item: number }) => {
    const isSelected = item === selectedAge;
    return (
      <View style={[styles.ageItem, isSelected && styles.selectedAgeItem]}>
        <Text style={[styles.ageText, isSelected && styles.selectedAgeText]}>
          {item}
        </Text>
        {isSelected && <Text style={styles.unitInline}> years</Text>}
      </View>
    );
  };

  const onScroll = (e: any) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const idx = Math.round(offsetY / ITEM_HEIGHT);
    const age = ageOptions[idx];
    if (age !== selectedAge) setSelectedAge(age);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>{'<'}</Text>
        </TouchableOpacity>
        <View style={styles.progressBar}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.stepText}>3/10</Text>
      </View>

      {/* Title */}
      <Text style={styles.title}>Enter Your Age</Text>
      <Text style={styles.subtitle}>Your age helps us design suitable workouts.</Text>

      {/* Custom Age Picker fills all space between subtitle and buttons */}
      <View style={styles.flexGrowPickerArea}>
        <View style={styles.pickerContainer}>
          {/* Fade effect overlays */}
          <LinearGradient
            colors={['#fff', 'rgba(255,255,255,0.0)']}
            style={styles.fadeTop}
            pointerEvents="none"
          />
          <LinearGradient
            colors={['rgba(255,255,255,0.0)', '#fff']}
            style={styles.fadeBottom}
            pointerEvents="none"
          />
          {/* Highlight lines and selected area */}
          <View style={[styles.highlightLine, { top: (ITEM_HEIGHT * ((VISIBLE_ITEMS - 1) / 2)) }]} />
          <View style={[styles.highlightLine, { top: (ITEM_HEIGHT * ((VISIBLE_ITEMS + 1) / 2)) }]} />
          <FlatList
            ref={flatListRef}
            data={ageOptions}
            keyExtractor={(item) => item.toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            snapToInterval={ITEM_HEIGHT}
            decelerationRate="fast"
            bounces={false}
            style={styles.flatList}
            contentContainerStyle={{
              paddingTop: ITEM_HEIGHT * Math.floor(VISIBLE_ITEMS / 2),
              paddingBottom: ITEM_HEIGHT * Math.floor(VISIBLE_ITEMS / 2),
              alignItems: 'center',
            }}
            getItemLayout={(_, index) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index })}
            onScroll={onScroll}
            scrollEventThrottle={16}
          />
        </View>
      </View>

      {/* Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default AgeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 36,
    paddingHorizontal: 18,
  },
  backArrow: {
    fontSize: 24,
    marginRight: 10,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#eee',
    borderRadius: 10,
    marginHorizontal: 10,
    marginTop: 2,
  },
  progressFill: {
    width: '30%',
    height: 8,
    backgroundColor: '#2563eb',
    borderRadius: 10,
  },
  stepText: {
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 0,
  },
  flexGrowPickerArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 0,
    marginBottom: 0,
  },
  pickerContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  flatList: {
    width: 200,
    height: '100%',
    backgroundColor: 'transparent',
  },
  fadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT * 2.5,
    zIndex: 10,
  },
  fadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT * 2.5,
    zIndex: 10,
  },
  highlightLine: {
    position: 'absolute',
    left: 24,
    right: 24,
    height: 2,
    backgroundColor: '#e6e6e6',
    zIndex: 2,
  },
  ageItem: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  ageText: {
    fontSize: 26,
    color: '#222',
    fontWeight: '400',
    textAlign: 'center',
    opacity: 0.5,
  },
  selectedAgeItem: {
    zIndex: 3,
  },
  selectedAgeText: {
    fontSize: 36,
    color: '#2563eb',
    fontWeight: 'bold',
    opacity: 1,
  },
  unitInline: {
    fontSize: 22,
    color: '#2563eb',
    marginLeft: 4,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 24,
    marginTop: 8,
  },
  skipButton: {
    backgroundColor: '#e6f0ff',
    paddingVertical: 15,
    paddingHorizontal: 36,
    borderRadius: 30,
  },
  continueButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 15,
    paddingHorizontal: 36,
    borderRadius: 30,
  },
  skipText: {
    color: '#2563eb',
    fontWeight: '600',
    fontSize: 16,
  },
  continueText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

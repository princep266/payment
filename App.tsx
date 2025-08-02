import React, { useMemo, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Pressable,
  Dimensions,
  Alert,
  StyleProp,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import RazorpayCheckout from 'react-native-razorpay';
import Svg, { Path } from 'react-native-svg';

import Icon from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');
const RAZORPAY_KEY = 'rzp_test_9xpsdNjk1nk7yG';

type DurationKey = 'monthly' | 'yearly';

// Custom Checkmark Icon Component
const CheckmarkIcon = ({ size = width * 0.04, color = "#1FDE82" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
      fill={color}
    />
  </Svg>
);

// Add StarSVG component
const StarSVG = ({ size = 24, color = "#FFD600", style }: { size?: number; color?: string; style?: StyleProp<ViewStyle> }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
    <Path
      d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
      fill={color}
    />
  </Svg>
);

// Add reviews array
const REVIEWS = [
  {
    text: 'Soula is a must-have! The chatbot, content, and tracker are awesome.',
    author: 'Annabelle, Alabama',
    stars: 5,
  },
  {
    text: 'This app helped me stay on track with my fitness goals. Highly recommended!',
    author: 'Rahul, Mumbai',
    stars: 5,
  },
  {
    text: 'Great features and easy to use. The community support is fantastic.',
    author: 'Emily, London',
    stars: 5,
  },
];

type Plan = {
  id: string;
  title: string;
  icon: string;
  description: string;
  benefits: string[];
  recommended?: boolean;
  primary?: boolean; // top card styling
  prices: { monthly: number; yearly: number };
  footLink?: string;
};

const PLANS: Plan[] = [
  {
    id: 'basic',
    title: 'Basic',
    icon: 'star-outline',
    description: 'Essential features for getting started.',
    benefits: [
      'Basic workout plans',
      'Progress tracking',
      'Community support',
      'Email support'
    ],
    recommended: true,
    primary: true,
    prices: { monthly: 99, yearly: 799 },
   
  },
  {
    id: 'pro',
    title: 'Pro',
    icon: 'rocket-outline',
    description: 'Advanced features for growing users.',
    benefits: [
      'All Basic features',
      'Personalized coaching',
      'Advanced analytics',
      'Priority support',
      'Custom meal plans'
    ],
    prices: { monthly: 299, yearly: 1999 },
  },
  {
    id: 'elite',
    title: 'Elite',
    icon: 'star-outline',
    description: 'All features and premium support.',
    benefits: [
      'All Pro features',
      '1-on-1 coaching sessions',
      'Premium meal plans',
      '24/7 support',
      'Exclusive content',
      'Advanced tracking'
    ],
    prices: { monthly: 399, yearly: 2999 },
  },
];

export default function PlanSelectionScreen() {
  // Restore billingType state
  const [billingType, setBillingType] = useState<'monthly' | 'yearly'>('yearly');
  // Change initial state for selectedPlanId to null
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<DurationKey>('monthly');
  const [currentReview, setCurrentReview] = useState(0);
  const reviewScrollRef = useRef(null);

  const selectedPlan = useMemo(
    () => PLANS.find(p => p.id === selectedPlanId)!,
    [selectedPlanId]
  );

  /** Razorpay Payment Handler **/
  const handlePayment = () => {
    const amount = selectedPlan.prices[billingType]
      ? parseInt(selectedPlan.prices[billingType].toString())
      : 8299;

    const options = {
      description: `${selectedPlan.title} - ${selectedDuration} weeks`,
      currency: 'INR',
      key: RAZORPAY_KEY,
      amount: amount * 100, 
      name: 'Fit App',
      prefill: {
        email: 'user@example.com',
        contact: '9999999999',
        name: 'Test User',
      },
      theme: { color: '#23E67A' },
    };

    RazorpayCheckout.open(options)
      .then((data: any) => {
        Alert.alert('Success', `Payment ID: ${data.razorpay_payment_id}`);
      })
      .catch((error: any) => {
        Alert.alert('Payment Failed', error.description || 'Something went wrong');
      });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* <LinearGradient
        colors={['#667eea', '#764ba2']} // Purple to blue gradient
        style={styles.root}
      > */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{ paddingBottom: height * 0.2 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Replace the topCard section with a horizontal ScrollView for reviews */}
          <View style={styles.topCard}>
            <Text style={{ color: C.text, fontWeight: 'bold', fontSize: width * 0.07, marginBottom: height * 0.015, textAlign: 'center', marginTop: height * 0.04 }}>Choose your plan</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: height * 0.01 }}>
              {[...Array(5)].map((_, i) => (
                <StarSVG key={i} size={width * 0.06} color="#FFD600" style={{ marginHorizontal: 2 }} />
              ))}
            </View>
            <ScrollView
              ref={reviewScrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={e => {
                const index = Math.round(
                  e.nativeEvent.contentOffset.x / (width - 2 * (width * 0.04))
                );
                setCurrentReview(index);
              }}
              scrollEventThrottle={16}
              style={{ width: '100%' }}
              contentContainerStyle={{ alignItems: 'center' }}
            >
              {REVIEWS.map((review, idx) => (
                <View key={idx} style={{ width: width - 2 * (width * 0.04), alignItems: 'center', paddingHorizontal: 8 }}>
                  <Text style={{ color: C.text, fontWeight: '600', fontSize: width * 0.045, textAlign: 'center', marginBottom: height * 0.005 }}>
                    {review.text}
                  </Text>
                  <Text style={{ color: C.textDim, fontSize: width * 0.035, textAlign: 'center' }}>by {review.author}</Text>
                </View>
              ))}
            </ScrollView>
            {/* Pagination dots */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 10 }}>
              {REVIEWS.map((_, idx) => (
                <View
                  key={idx}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    marginHorizontal: 4,
                    backgroundColor: idx === currentReview ? '#E06714' : '#E0E0E0',
                  }}
                />
              ))}
            </View>
          </View>

          {/* Add the toggle above the plan cards, before the map */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginVertical: height * 0.015 }}>
            <Pressable
              onPress={() => setBillingType('monthly')}
              style={{
                backgroundColor: billingType === 'monthly' ? '#E06714' : '#F6E1D3',
                paddingHorizontal: width * 0.045,
                paddingVertical: height * 0.01,
                borderRadius: width * 0.05,
                marginRight: width * 0.02,
              }}
            >
              <Text style={{ color: billingType === 'monthly' ? '#F6E1D3' : '#E06714', fontWeight: 'bold', fontSize: width * 0.035 }}>Monthly</Text>
            </Pressable>
            <Pressable
              onPress={() => setBillingType('yearly')}
              style={{
                backgroundColor: billingType === 'yearly' ? '#E06714' : '#F6E1D3',
                paddingHorizontal: width * 0.045,
                paddingVertical: height * 0.01,
                borderRadius: width * 0.05,
              }}
            >
              <Text style={{ color: billingType === 'yearly' ? '#F6E1D3' : '#E06714', fontWeight: 'bold', fontSize: width * 0.035 }}>Yearly</Text>
            </Pressable>
          </View>

          {PLANS.map((plan, idx) => {
            const isActive = selectedPlanId === plan.id;
            return (
              <React.Fragment key={plan.id}>
                <PlanCard
                  plan={plan}
                  active={isActive}
                  selectedDuration={billingType}
                  onSelect={() => setSelectedPlanId(plan.id)}
                  onPickDuration={d => setBillingType(d)}
                  isFirst={idx === 0}
                />
                {/* Spacer to not hide behind bottom bar */}
                <View style={{ height: height * 0.02 }} />
              </React.Fragment>
            );
          })}
        </ScrollView>

       

        {/* Fixed checkout bar */}
        <View style={styles.bottomBarShadow}>
          <View style={styles.bottomBarCentered}>
            <Pressable
              onPress={handlePayment}
              android_ripple={{ color: 'rgba(123, 97, 255, 0)' }}
              style={[styles.enrollBtnWrap, !selectedPlanId && { opacity: 0.5 }]}
              disabled={!selectedPlanId}
            >
              <View style={styles.enrollBtn}>
                <Text style={styles.enrollText}>Pay Now</Text>
              </View>
            </Pressable>
          </View>
        </View>
      {/* </LinearGradient> */}
    </SafeAreaView>
  );
}

/* Card Component */
function PlanCard({
  plan,
  active,
  selectedDuration,
  onPickDuration,
  onSelect,
  isFirst,
}: {
  plan: Plan;
  active: boolean;
  selectedDuration: DurationKey;
  onPickDuration: (d: DurationKey) => void;
  onSelect: () => void;
  isFirst?: boolean;
}) {
  const card = (
    <View
      style={[
        styles.card,
        active && styles.cardActive,
        isFirst ? { marginTop: height * 0.005 } : null,
      ]}
    >
      {/* Gold ribbon for recommended */}
      {plan.recommended && active && (
        <LinearGradient
          colors={['#E06714', '#F6E1D3']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.ribbon}
        >
          <Text style={styles.ribbonText}>Recommended for you</Text>
        </LinearGradient>
      )}

    

      <View style={styles.cardBody}>
        <Text style={styles.planTitle}>{plan.title}</Text>
        {/* Description */}
        <Text style={styles.planDescription}>{plan.description}</Text>
        {/* Benefits inside the card if active */}
        {active && (
          <View style={styles.benefitsContainer}>
            {plan.benefits.map((benefit, index) => (
              <View key={index} style={styles.benefitRow}>
                <View style={styles.benefitIcon}>
                  <CheckmarkIcon size={width * 0.04} color="#1FDE82" />
                </View>
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>
        )}
        {/* Price row - always visible */}
        <View style={styles.priceRow}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={styles.pricePerWeek}>
              ₹{plan.prices[selectedDuration]}
              <Text style={styles.pricePeriod}> / {selectedDuration}</Text>
            </Text>
          </View>
          {!!plan.footLink && active && (
            <Pressable onPress={() => {}}>
              <Text style={styles.link}>{plan.footLink}</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <Pressable onPress={onSelect} style={{ width: '100%' }}>
      {card}
    </Pressable>
  );
}



const C = {
  bg: '#F7F7FA', // light background
  card: '#FFFFFF', // white card
  cardBorder: '#E0E0E0', // light gray border
  text: '#181B21', // dark text
  textDim: '#6B6F76', // dimmed dark text
  green: '#1FDE82',
  link: '#7B61FF', // purple accent
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  root: { flex: 1, backgroundColor: C.bg },
  title: {
    marginTop: height * 0.05,
    fontSize: width * 0.05,
    fontWeight: '700',
    color: C.text,
    paddingHorizontal: width * 0.03,
    paddingTop: height * 0.008,
    paddingBottom: height * 0.015,
  },
  scroll: { flex: 1, paddingHorizontal: width * 0.03 },

  card: {
    borderRadius: width * 0.04,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
    marginBottom: height * 0.008, // reduced from 0.018
    overflow: 'hidden',
  },
  cardPrimary: { borderColor: '#E06714' },
  cardActive: {
    borderColor: '#E06714',
    transform: [{ scale: 1.0 }],
    backgroundColor: '#F6E1D3', // subtle highlight for active card
  },

  ribbon: { height: height * 0.047, justifyContent: 'center', paddingHorizontal: width * 0.035, backgroundColor: '#E06714' },
  ribbonText: { fontSize: width * 0.03, fontWeight: '700', color: '#F6E1D3' },

  badgeWrap: {
    position: 'absolute',
    top: height * 0.012,
    right: width * 0.03,
    height: width * 0.06,
    width: width * 0.06,
    borderRadius: width * 0.03,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOuter: {
    height: width * 0.05,
    width: width * 0.05,
    borderRadius: width * 0.025,
    borderWidth: 2,
    borderColor: '#338f21',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeInner: { height: width * 0.02, width: width * 0.02, borderRadius: width * 0.01, backgroundColor: '#338f21' },

  cardBody: { paddingHorizontal: width * 0.035, paddingTop: height * 0.015, paddingBottom: height * 0.018 },
  planTitle: { fontSize: width * 0.04, fontWeight: '700', color: C.text, marginBottom: height * 0.015 },
  planDescription: {
    color: C.textDim,
    fontSize: width * 0.033,
    marginBottom: height * 0.015,
    textAlign: 'center',
    lineHeight: height * 0.022,
  },

  durationRow: { flexDirection: 'row', gap: width * 0.025 },
  pill: {
    height: height * 0.045,
    paddingHorizontal: width * 0.035,
    borderRadius: width * 0.025,
    backgroundColor: '#F0F0F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: '#E7C668', borderColor: '#E7C668' },
  pillText: { color: C.text, fontSize: width * 0.033, fontWeight: '600' },
  pillTextActive: { color: C.text },

  saveRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: height * 0.008 },
  saveText: { fontSize: width * 0.028, fontWeight: '700', color: C.green },

  priceRow: {
    marginTop: height * 0.015,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  pricePerWeek: { fontSize: width * 0.04, color: C.text, fontWeight: '800', marginRight: width * 0.025 },
  pricePeriod: {
    color: C.textDim,
    fontSize: width * 0.03,
  },
  strikeWrap: { fontSize: width * 0.03, color: C.textDim },
  strikeNow: { color: C.textDim },
  strike: { color: '#B0B0B0', textDecorationLine: 'line-through' },
  link: { fontSize: width * 0.033, fontWeight: '700', color: C.link },

  iconContainer: {
    alignItems: 'center',
    marginBottom: height * 0.01,
  },

  bannerWrap: { position: 'absolute', left: width * 0.03, right: width * 0.03, bottom: height * 0.12 },
  banner: {
    backgroundColor: '#E7C668',
    borderRadius: width * 0.04,
    height: height * 0.055,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerText: { color: '#B89B2B', fontWeight: '800' },

  bottomBarShadow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: height * 0.01,
    // backgroundColor removed for transparency
  },
  bottomBarCentered: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.012,
    // backgroundColor removed for transparency
  },
  bottomPrice: { flex: 1 },
  totalPrice: { color: C.text, fontSize: width * 0.045, fontWeight: '900' },
  totalSuffix: { color: C.textDim, fontSize: width * 0.033, fontWeight: '700' },
  totalPlanName: { color: C.textDim, marginTop: height * 0.002, fontSize: width * 0.03, fontWeight: '600' },

  enrollBtnWrap: { marginLeft: width * 0.03, borderRadius: width * 0.5, overflow: 'visible', alignItems: 'center', justifyContent: 'center' },
  enrollBtn: {
    backgroundColor: '#E06714',
    borderRadius: width * 0.5,
    paddingHorizontal: width * 0.12,
    paddingVertical: height * 0.018,
    minWidth: Math.min(width * 0.5, 320),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 0,
    borderColor: '#E5E0FF',
},
enrollText: { color: '#F6E1D3', fontWeight: 'bold', fontSize: width * 0.045, textAlign: 'center' },
  benefitsContainer: {
    marginVertical: height * 0.015,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: height * 0.01,
    paddingHorizontal: width * 0.01,
  },
  benefitIcon: {
    marginRight: width * 0.025,
    marginTop: height * 0.001,
  },
  benefitText: {
    color: C.text,
    fontSize: width * 0.033,
    flex: 1,
    lineHeight: height * 0.022,
  },
  topCard: {
    marginTop: height * 0.03,
    marginBottom: height * 0.03,
    width: '100%',
    alignItems: 'center',
  },
});
 
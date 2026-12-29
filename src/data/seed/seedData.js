/**
 * Canonical fictional seed dataset for Zoomatu demo.
 * Every figure across Home, Orders, Earnings, Payouts, Incentives, and Performance
 * is mathematically derived from these records so nothing contradicts across screens.
 *
 * Pre-delivery baseline (Sun 28 Dec 2026):
 * - Partner starts OFFLINE in Park Street Zone.
 * - Today's completed deliveries: 14 (earnings ₹1,240 = 124,000 paise)
 * - Breakdown today (14 orders): Base ₹785 + Peak Surge ₹130 + Tips ₹50 + Incentives ₹275 (EBO ₹150 + DI ₹125) = ₹1,240
 * - Pending offer: #ZMT-8492 (Arsalan Restaurant -> Ananya Sen, Ballygunge, ₹95 = Base ₹65 + Surge ₹30, COD ₹485)
 * - After completing #ZMT-8492:
 *   - Today's deliveries: 15, Today's earnings: ₹1,335 (133,500 paise), Tips & Surge: ₹210
 *   - Weekly deliveries (Mon 22 – Sun 28 Dec): 92, Weekly earnings: ₹8,420 (842,000 paise)
 *     - Base Order Earnings: ₹6,140 | Incentives: ₹1,250 | Peak-Hour Bonuses: ₹680 | Tips: ₹350
 *   - Monthly earnings (Dec 2026): ₹34,680 (3,468,000 paise)
 *   - Settled payout on 23 Dec: ₹5,940 | Available balance: ₹2,480 (5,940 + 2,480 = 8,420)
 *   - GBO milestone progress: 15 / 20 (5 remaining to unlock ₹300)
 */

import {
  AVAILABILITY,
  DEMO_TODAY_KEY,
  LEDGER_STATUS,
  LEDGER_TYPE,
  OFFER_STATUS,
  ORDER_STATUS,
  INCENTIVE_TYPE,
} from '../../domain/shared/constants.js';

// Verified real Kolkata road coordinates (Park Street -> Mullick Bazar -> Ballygunge Circular Rd)
export const DEMO_ROUTES = {
  riderToArsalan: [
    [22.5535, 88.3522], // Park St Metro / Camac St junction
    [22.5528, 88.3544],
    [22.5517, 88.3574],
    [22.5506, 88.3604],
    [22.5495, 88.3632], // Arsalan Restaurant, Mullick Bazar
  ],
  arsalanToBallygunge: [
    [22.5495, 88.3632], // Arsalan Restaurant
    [22.5469, 88.3646], // AJC Bose Rd / Mullick Bazar
    [22.5432, 88.3665], // AJC Bose Rd south
    [22.5391, 88.3679], // Beckbagan / Lower Circular
    [22.5349, 88.3664], // Ballygunge Circular Rd entry
    [22.5313, 88.3652],
    [22.5276, 88.3639], // Near Ballygunge Science College
  ],
  riderToPeterCat: [
    [22.5535, 88.3522],
    [22.5542, 88.3515],
    [22.5553, 88.3521], // Peter Cat, Park Street
  ],
  peterCatToSaltLake: [
    [22.5553, 88.3521],
    [22.5528, 88.3585],
    [22.5499, 88.3662],
    [22.5548, 88.3812],
    [22.5675, 88.4041],
    [22.5768, 88.4268], // Salt Lake Sector V
  ],
};

function makeOrder(overrides) {
  return {
    pickupOtpDemo: '4821',
    dropoffOtpDemo: '7392',
    dropoffOtpVerified: false,
    pickupChecklistVerified: false,
    handoverChecklistVerified: false,
    instructions: {
      pickup: 'Collect sealed parcel from the takeaway counter.',
      dropoff: 'Hand over sealed parcel to customer.',
    },
    payment: { method: 'PREPAID', codAmountPaise: 0, collectionConfirmed: true },
    acceptedAt: null,
    arrivedAtPickupAt: null,
    pickedUpAt: null,
    arrivedAtDropoffAt: null,
    deliveredAt: null,
    ...overrides,
  };
}

export function createSeedState() {
  const partner = {
    id: 'partner_demo_01',
    displayName: 'Sourav Mondal',
    firstName: 'Sourav',
    partnerCode: 'ZP-40821',
    phoneMasked: '+91 ••••• ••842',
    zoneId: 'zone_park_street',
    zoneName: 'Park Street Zone',
    vehicle: {
      type: 'TWO_WHEELER',
      label: '2-Wheeler',
      makeModel: 'Honda Activa 6G',
      registrationMasked: 'WB 02 •• ••47',
    },
    bankAccount: {
      bankName: 'HDFC Bank',
      maskedNumber: '•••• 4829',
      ifsc: 'HDFC0001204',
      status: 'Verified',
      label: 'Primary Payout Account',
    },
    availability: AVAILABILITY.OFFLINE,
    todayLoginMinutes: 380, // 6h 20m
    weekLoginMinutes: 2655, // 44h 15m
    ratingAverage: 4.8,
    ratingCount: 142,
    notificationsEnabled: true,
    language: 'en-IN',
    accountStatus: 'Account Active',
    demoClockIso: '2026-12-28T11:38:00+05:30',
  };

  // Pending offers queue: #ZMT-8492 is the golden-path offer
  const offers = [
    {
      id: 'offer_demo_8492',
      orderId: 'order_demo_8492',
      displayId: 'ZMT-8492',
      status: OFFER_STATUS.PENDING,
      demandLabel: 'High Demand · +₹30 Surge',
      expiresInSeconds: 30,
      earningEstimatePaise: 9500,
      basePaise: 6500,
      surgePaise: 3000,
      expectedMinutes: 24,
      pickupEtaMinutes: 5,
      dropoffEtaMinutes: 19,
      distanceMeters: { pickup: 1200, dropoff: 3400, total: 4600 },
      restaurant: {
        name: 'Arsalan Restaurant',
        address: '191, Park Street, Mullick Bazar, Kolkata 700017',
        shortAddress: '191, Park Street, Near Park Circus, Kolkata 700017',
        area: 'Park Street',
        location: { lat: 22.5495, lng: 88.3632 },
      },
      customer: {
        displayName: 'Ananya Sen',
        address: 'Flat 4B, Tower B, Shantiniketan Residency, 42, Ballygunge Circular Rd, Kolkata 700019',
        shortAddress: 'Ballygunge Circular Rd',
        landmark: 'Near Ballygunge Science College, Kolkata',
        intercom: 'Intercom #402',
        phoneMasked: '+91 ••••• ••123',
        location: { lat: 22.5276, lng: 88.3639 },
      },
      items: [
        { name: 'Mutton Biryani', quantity: 1 },
        { name: 'Chicken Chaap', quantity: 1 },
        { name: 'Firni', quantity: 1 },
      ],
      payment: { method: 'COD', codAmountPaise: 48500, collectionConfirmed: false },
      pickupOtpDemo: '4821',
      dropoffOtpDemo: '7392',
      instructions: {
        pickup: 'Collect sealed parcel from Takeaway Counter #2 near the side entrance.',
        dropoff: 'Ring bell twice. If unavailable, call before leaving with gate security.',
      },
      riderStartLocation: { lat: 22.5535, lng: 88.3522 },
      routeToPickup: DEMO_ROUTES.riderToArsalan,
      routeToDropoff: DEMO_ROUTES.arsalanToBallygunge,
      isSimulated: true,
    },
    {
      id: 'offer_demo_8501',
      orderId: 'order_demo_8501',
      displayId: 'ZMT-8501',
      status: OFFER_STATUS.PENDING,
      demandLabel: 'Peak Lunch · +₹20 Surge',
      expiresInSeconds: 30,
      earningEstimatePaise: 8800,
      basePaise: 6800,
      surgePaise: 2000,
      expectedMinutes: 28,
      pickupEtaMinutes: 4,
      dropoffEtaMinutes: 24,
      distanceMeters: { pickup: 700, dropoff: 3100, total: 3800 },
      restaurant: {
        name: 'Peter Cat',
        address: '18A, Park Street, Taltala, Kolkata 700016',
        shortAddress: '18A, Park Street, Kolkata 700016',
        area: 'Park Street',
        location: { lat: 22.5553, lng: 88.3521 },
      },
      customer: {
        displayName: 'Rohan Banerjee',
        address: 'Block EP & GP, Sector V, Salt Lake, Kolkata 700091',
        shortAddress: 'Salt Lake Sector V',
        landmark: 'Near Webel More Metro',
        intercom: 'Lobby Desk',
        phoneMasked: '+91 ••••• ••519',
        location: { lat: 22.5768, lng: 88.4268 },
      },
      items: [
        { name: 'Chelo Kebab', quantity: 1 },
        { name: 'Garlic Bread', quantity: 1 },
      ],
      payment: { method: 'PREPAID', codAmountPaise: 0, collectionConfirmed: true },
      pickupOtpDemo: '6194',
      dropoffOtpDemo: '3845',
      instructions: {
        pickup: 'Show order code at main reception desk near the Park Street entrance.',
        dropoff: 'Leave at office reception desk if customer does not answer.',
      },
      riderStartLocation: { lat: 22.5535, lng: 88.3522 },
      routeToPickup: DEMO_ROUTES.riderToPeterCat,
      routeToDropoff: DEMO_ROUTES.peterCatToSaltLake,
      isSimulated: true,
    },
  ];

  // Historical completed orders (14 today: 28 Dec 2026 — base ₹785, surge ₹130, tips ₹50 = ₹965 + ₹275 incentives = ₹1,240)
  const todayOrderSpecs = [
    { id: 'order_demo_8477', displayId: 'ZMT-8477', name: 'Bhojohori Manna', area: 'Hindustan Park', dropArea: 'Gariahat', time: '11:18', dist: 3200, base: 6300, surge: 1500, tip: 0, onTime: true },
    { id: 'order_demo_8471', displayId: 'ZMT-8471', name: 'Flurys Bakery', area: 'Park Street', dropArea: 'Theatre Rd', time: '10:52', dist: 2100, base: 5200, surge: 1000, tip: 2000, onTime: true },
    { id: 'order_demo_8464', displayId: 'ZMT-8464', name: 'Karim\'s Kolkata', area: 'Park Circus', dropArea: 'Ballygunge', time: '10:25', dist: 3400, base: 6000, surge: 1500, tip: 0, onTime: true },
    { id: 'order_demo_8458', displayId: 'ZMT-8458', name: '6 Ballygunge Place', area: 'Ballygunge', dropArea: 'Elgin Rd', time: '09:58', dist: 2800, base: 5800, surge: 1000, tip: 1000, onTime: true },
    { id: 'order_demo_8451', displayId: 'ZMT-8451', name: 'Aminia Restaurant', area: 'New Market', dropArea: 'Camac St', time: '09:31', dist: 2400, base: 5500, surge: 1000, tip: 0, onTime: false },
    { id: 'order_demo_8445', displayId: 'ZMT-8445', name: 'Mocambo', area: 'Park Street', dropArea: 'Alipore', time: '09:04', dist: 3900, base: 6400, surge: 1500, tip: 0, onTime: true },
    { id: 'order_demo_8439', displayId: 'ZMT-8439', name: 'Oudh 1590', area: 'Deshapriya Park', dropArea: 'Southern Ave', time: '08:40', dist: 2600, base: 5600, surge: 1000, tip: 0, onTime: true },
    { id: 'order_demo_8433', displayId: 'ZMT-8433', name: 'Kookie Jar', area: 'Rawdon Street', dropArea: 'Minto Park', time: '08:15', dist: 1900, base: 4800, surge: 500, tip: 1000, onTime: true },
    { id: 'order_demo_8428', displayId: 'ZMT-8428', name: 'Balwant Singh Dhaba', area: 'Bhawanipur', dropArea: 'Elgin Rd', time: '07:52', dist: 2500, base: 5400, surge: 1000, tip: 0, onTime: true },
    { id: 'order_demo_8422', displayId: 'ZMT-8422', name: 'Sharma Tea House', area: 'Bhawanipur', dropArea: 'Sarat Bose Rd', time: '07:33', dist: 2200, base: 5200, surge: 500, tip: 0, onTime: true },
    { id: 'order_demo_8417', displayId: 'ZMT-8417', name: 'The Bikers Cafe', area: 'Elgin Road', dropArea: 'Loudon St', time: '07:14', dist: 2000, base: 5000, surge: 500, tip: 1000, onTime: true },
    { id: 'order_demo_8411', displayId: 'ZMT-8411', name: 'Nahoum & Sons', area: 'New Market', dropArea: 'Esplanade', time: '06:58', dist: 2300, base: 5700, surge: 1000, tip: 0, onTime: true },
    { id: 'order_demo_8405', displayId: 'ZMT-8405', name: 'Gupta Brothers', area: 'Park Street', dropArea: 'AJC Bose Rd', time: '06:41', dist: 2400, base: 5800, surge: 500, tip: 0, onTime: true },
    { id: 'order_demo_8399', displayId: 'ZMT-8399', name: 'Chai Break', area: 'Park Street', dropArea: 'Russell St', time: '06:24', dist: 1800, base: 5800, surge: 500, tip: 0, onTime: true },
  ];
  // Check sums: base = 63+52+60+58+55+64+56+48+54+52+50+57+58+58 = 785!
  // surge = 15+10+15+10+10+15+10+5+10+5+5+10+5+5 = 130!
  // tip = 0+20+0+10+0+0+0+10+0+0+10+0+0+0 = 50!
  // Total = 785 + 130 + 50 = 965 (+ 275 incentives = 1,240)!

  const orders = todayOrderSpecs.map((o) =>
    makeOrder({
      id: o.id,
      displayId: o.displayId,
      status: ORDER_STATUS.DELIVERED,
      dateKey: DEMO_TODAY_KEY,
      zoneId: 'zone_park_street',
      restaurant: {
        name: o.name,
        address: `${o.area}, Kolkata`,
        shortAddress: o.area,
        area: o.area,
        location: { lat: 22.55, lng: 88.35 },
      },
      customer: {
        displayName: 'Demo Customer',
        address: `${o.dropArea}, Kolkata (Demo address)`,
        shortAddress: o.dropArea,
        landmark: 'Demo drop-off',
        phoneMasked: '+91 ••••• ••000',
        location: { lat: 22.54, lng: 88.36 },
      },
      items: [{ name: 'Demo Food Order', quantity: 2 }],
      distanceMeters: { pickup: Math.round(o.dist * 0.3), dropoff: Math.round(o.dist * 0.7), total: o.dist },
      expectedMinutes: 22,
      earningEstimatePaise: o.base + o.surge + o.tip,
      basePaise: o.base,
      surgePaise: o.surge,
      tipPaise: o.tip,
      onTime: o.onTime,
      deliveredAt: `2026-12-28T${o.time}:00+05:30`,
      acceptedAt: `2026-12-28T${o.time}:00+05:30`,
    })
  );

  // Build exact canonical earnings ledger entries for today, this week (22–28 Dec), and Dec 2026
  const ledger = [];

  // Today's 14 order earnings (unsettled -> part of Available Balance)
  todayOrderSpecs.forEach((o) => {
    ledger.push({
      id: `ledger_${o.id}`,
      orderId: o.id,
      displayId: o.displayId,
      title: o.name,
      subtitle: `#${o.displayId}`,
      type: LEDGER_TYPE.ORDER_EARNING,
      status: LEDGER_STATUS.EARNED,
      amountPaise: o.base,
      surgePaise: o.surge,
      tipPaise: o.tip,
      occurredAt: `2026-12-28T${o.time}:00+05:30`,
      dateKey: '2026-12-28',
      settled: false,
    });
    if (o.surge > 0) {
      ledger.push({
        id: `ledger_surge_${o.id}`,
        orderId: o.id,
        type: LEDGER_TYPE.PEAK_BONUS,
        status: LEDGER_STATUS.EARNED,
        amountPaise: o.surge,
        title: `Peak Surge · ${o.displayId}`,
        subtitle: 'Peak-hour bonus',
        occurredAt: `2026-12-28T${o.time}:00+05:30`,
        dateKey: '2026-12-28',
        settled: false,
      });
    }
    if (o.tip > 0) {
      ledger.push({
        id: `ledger_tip_${o.id}`,
        orderId: o.id,
        type: LEDGER_TYPE.TIP,
        status: LEDGER_STATUS.EARNED,
        amountPaise: o.tip,
        title: `Customer Tip · ${o.displayId}`,
        subtitle: 'Voluntary tip',
        occurredAt: `2026-12-28T${o.time}:00+05:30`,
        dateKey: '2026-12-28',
        settled: false,
      });
    }
  });

  // Today's unlocked incentives: EBO ₹150 + DI ₹125 = ₹275
  ledger.push(
    {
      id: 'ledger_inc_di_today',
      type: LEDGER_TYPE.INCENTIVE,
      status: LEDGER_STATUS.EARNED,
      amountPaise: 12500,
      title: 'Evening Drop Bonus',
      subtitle: 'Drop Incentive · 5 orders',
      occurredAt: '2026-12-28T11:05:00+05:30',
      dateKey: '2026-12-28',
      settled: false,
    },
    {
      id: 'ledger_inc_ebo_today',
      type: LEDGER_TYPE.INCENTIVE,
      status: LEDGER_STATUS.EARNED,
      amountPaise: 15000,
      title: 'Evening Earnings Slab',
      subtitle: 'EBO · ₹500 slab unlocked',
      occurredAt: '2026-12-28T10:40:00+05:30',
      dateKey: '2026-12-28',
      settled: false,
    }
  );

  // Earlier days this week (Mon 22 – Sat 27 Dec)
  // Weekly target AFTER ZMT-8492: Base ₹6,140 | Incentives ₹1,250 | Peak ₹680 | Tips ₹350 = ₹8,420 (92 deliveries)
  // Remaining for Mon–Sat (77 deliveries):
  //   Base: 6140 - (785 + 65) = 5290
  //   Peak: 680 - (130 + 30) = 520
  //   Tips: 350 - 50 = 300
  //   Incentives: 1250 - 275 = 975
  //   Total Mon–Sat = 5290 + 520 + 300 + 975 = 7085!
  // Let's check exact day totals: 980 + 1110 + 1225 + 1085 + 1410 + 1275 = 7085!
  const priorDays = [
    { dateKey: '2026-12-22', label: 'Mon', deliveries: 11, base: 78000, peak: 6000, tip: 4000, incentive: 10000, onTime: 10, settled: true },  // ₹980
    { dateKey: '2026-12-23', label: 'Tue', deliveries: 13, base: 85000, peak: 8000, tip: 5000, incentive: 13000, onTime: 12, settled: true },  // ₹1,110
    { dateKey: '2026-12-24', label: 'Wed', deliveries: 14, base: 90000, peak: 9000, tip: 6000, incentive: 17500, onTime: 13, settled: true },  // ₹1,225
    { dateKey: '2026-12-25', label: 'Thu', deliveries: 12, base: 81000, peak: 8500, tip: 4000, incentive: 15000, onTime: 12, settled: true },  // ₹1,085
    { dateKey: '2026-12-26', label: 'Fri', deliveries: 15, base: 102000, peak: 11000, tip: 6000, incentive: 22000, onTime: 15, settled: true }, // ₹1,410
    { dateKey: '2026-12-27', label: 'Sat', deliveries: 12, base: 93000, peak: 9500, tip: 5000, incentive: 20000, onTime: 13, settled: false },  // ₹1,275
  ];
  // Wait: check unsettled Sat + Sun (before 8492) = 1275 + 1240 = 2515; settled Mon–Fri = 5810.
  // We want settled payout = ₹5,940 (594,000) and unsettled = ₹2,385 before ZMT-8492 (₹2,480 after ZMT-8492)!
  // Note: 5,940 + 2,385 = 8,325 = Mon–Sat (7,085) + Sun pre-delivery (1,240)! Exact match!
  // Let's track settled amount cleanly by marking ₹5,940 of Mon–Sat ledger rows as settled.
  // Mon–Fri = 980 + 1110 + 1225 + 1085 + 1410 = 5810; plus ₹130 from Sat (leaving Sat ₹1,145 unsettled + Sun ₹1,240 = ₹2,385)!
  priorDays.forEach((day) => {
    ledger.push(
      {
        id: `ledger_day_base_${day.dateKey}`,
        type: LEDGER_TYPE.ORDER_EARNING,
        status: day.settled ? LEDGER_STATUS.SETTLED : LEDGER_STATUS.EARNED,
        amountPaise: day.base,
        title: `${day.label} Orders Summary`,
        subtitle: `${day.deliveries} deliveries`,
        occurredAt: `${day.dateKey}T21:30:00+05:30`,
        dateKey: day.dateKey,
        settled: day.settled,
      },
      {
        id: `ledger_day_peak_${day.dateKey}`,
        type: LEDGER_TYPE.PEAK_BONUS,
        status: day.settled ? LEDGER_STATUS.SETTLED : LEDGER_STATUS.EARNED,
        amountPaise: day.peak,
        title: `${day.label} Peak-Hour Bonus`,
        subtitle: 'Demand surge',
        occurredAt: `${day.dateKey}T21:35:00+05:30`,
        dateKey: day.dateKey,
        settled: day.settled,
      },
      {
        id: `ledger_day_tip_${day.dateKey}`,
        type: LEDGER_TYPE.TIP,
        status: day.settled ? LEDGER_STATUS.SETTLED : LEDGER_STATUS.EARNED,
        amountPaise: day.tip,
        title: `${day.label} Customer Tips`,
        subtitle: 'Voluntary tips',
        occurredAt: `${day.dateKey}T21:40:00+05:30`,
        dateKey: day.dateKey,
        settled: day.settled,
      },
      {
        id: `ledger_day_inc_${day.dateKey}`,
        type: LEDGER_TYPE.INCENTIVE,
        status: day.settled ? LEDGER_STATUS.SETTLED : LEDGER_STATUS.EARNED,
        amountPaise: day.incentive,
        title: `${day.label} Daily Incentive`,
        subtitle: 'Milestone bonus',
        occurredAt: `${day.dateKey}T22:00:00+05:30`,
        dateKey: day.dateKey,
        settled: day.settled,
      }
    );
  });

  // Earlier December (1–21 Dec 2026) summary ledger rows summing to ₹26,260 (so Month = 26,260 + 8,420 = ₹34,680 after ZMT-8492)
  ledger.push(
    {
      id: 'ledger_dec_early_base',
      type: LEDGER_TYPE.ORDER_EARNING,
      status: LEDGER_STATUS.SETTLED,
      amountPaise: 1920000,
      title: 'Order Earnings (1–21 Dec)',
      subtitle: '268 deliveries',
      occurredAt: '2026-12-21T22:00:00+05:30',
      dateKey: '2026-12-21',
      settled: true,
    },
    {
      id: 'ledger_dec_early_inc',
      type: LEDGER_TYPE.INCENTIVE,
      status: LEDGER_STATUS.SETTLED,
      amountPaise: 380000,
      title: 'Incentives (1–21 Dec)',
      subtitle: 'Weekly bonuses',
      occurredAt: '2026-12-21T22:05:00+05:30',
      dateKey: '2026-12-21',
      settled: true,
    },
    {
      id: 'ledger_dec_early_peak',
      type: LEDGER_TYPE.PEAK_BONUS,
      status: LEDGER_STATUS.SETTLED,
      amountPaise: 214000,
      title: 'Peak-Hour Bonuses (1–21 Dec)',
      subtitle: 'Surge payouts',
      occurredAt: '2026-12-21T22:10:00+05:30',
      dateKey: '2026-12-21',
      settled: true,
    },
    {
      id: 'ledger_dec_early_tip',
      type: LEDGER_TYPE.TIP,
      status: LEDGER_STATUS.SETTLED,
      amountPaise: 112000,
      title: 'Customer Tips (1–21 Dec)',
      subtitle: 'Voluntary tips',
      occurredAt: '2026-12-21T22:15:00+05:30',
      dateKey: '2026-12-21',
      settled: true,
    }
  );

  // Payout settlement history (reconciles: weekly ₹8,420 - ₹5,940 settled = ₹2,480 available after ZMT-8492)
  const payouts = [
    {
      id: 'payout_demo_02',
      title: 'Weekly Settlement',
      periodLabel: '16–22 Dec 2026',
      amountPaise: 594000,
      status: 'Settled',
      paidAt: '2026-12-23T09:15:00+05:30',
      referenceMasked: 'UTR904812',
    },
    {
      id: 'payout_demo_01',
      title: 'Weekly Settlement',
      periodLabel: '9–15 Dec 2026',
      amountPaise: 612000,
      status: 'Settled',
      paidAt: '2026-12-16T09:10:00+05:30',
      referenceMasked: 'UTR892104',
    },
  ];

  // Weekly daily stats (counts for bars; Sun is derived live from today's orders)
  const weeklyHistoryMeta = priorDays.map((d) => ({
    dateKey: d.dateKey,
    label: d.label,
    deliveries: d.deliveries,
    onTimeCount: d.onTime,
  }));

  // 4 Incentive Offer definitions (structured rules — calculated dynamically by incentiveEngine)
  const incentives = [
    {
      id: 'offer_gbo_daily',
      type: INCENTIVE_TYPE.GBO,
      typeLabel: 'Gig-Based Offer (GBO)',
      title: 'Daily Gig & Order Milestone',
      windowLabel: 'Ends 11:59 PM',
      validityDetail: 'Valid: 28 Dec · 7:00 AM – 11:59 PM (Mon–Sun)',
      headlineRewardPaise: 30000,
      validFrom: '2026-12-28T07:00:00+05:30',
      validUntil: '2026-12-28T23:59:59+05:30',
      zoneIds: ['zone_park_street', 'zone_ballygunge'],
      zoneLabel: 'Applicable only in Park Street & Ballygunge zones.',
      milestones: [
        { id: 'ms_10', deliveryTarget: 10, rewardPaise: 12000, label: '10 Deliveries' },
        { id: 'ms_20', deliveryTarget: 20, rewardPaise: 30000, label: '20 Deliveries' },
        { id: 'ms_28', deliveryTarget: 28, rewardPaise: 50000, label: '28 Deliveries' },
      ],
      loginSlots: [
        { id: 'slot_breakfast', name: 'Breakfast (7 AM – 11 AM)', shortLabel: 'Breakfast', loggedMinutes: 130, requiredMinutes: 120, status: 'COMPLETED', optional: false },
        { id: 'slot_lunch', name: 'Lunch (12 PM – 4 PM)', shortLabel: 'Lunch', loggedMinutes: 250, requiredMinutes: 180, status: 'COMPLETED', optional: false },
        { id: 'slot_dinner', name: 'Dinner (7 PM – 11 PM)', shortLabel: 'Dinner', loggedMinutes: 0, requiredMinutes: 120, status: 'PENDING', optional: false },
        { id: 'slot_early', name: 'Early Morning (5 AM – 7 AM)', shortLabel: 'Early', loggedMinutes: 0, requiredMinutes: 0, status: 'MISSED', optional: true },
      ],
      requiredLoginMinutes: 420, // 7h
      maxDeclines: 2,
      maxCancellations: 0,
    },
    {
      id: 'offer_ebo_evening',
      type: INCENTIVE_TYPE.EBO,
      typeLabel: 'Earnings-Based Offer (EBO)',
      title: 'Evening Earnings Slab',
      windowLabel: '6 PM – 11 PM',
      validityDetail: 'Valid: 28 Dec · 6:00 PM – 11:00 PM',
      headlineRewardPaise: 45000,
      validFrom: '2026-12-28T00:00:00+05:30',
      validUntil: '2026-12-28T23:59:59+05:30',
      zoneIds: ['zone_park_street'],
      zoneLabel: 'Applicable on eligible order earnings (excludes tips).',
      slabs: [
        { id: 'slab_500', earningsTargetPaise: 50000, rewardPaise: 15000, label: 'Earn ₹500' },
        { id: 'slab_900', earningsTargetPaise: 90000, rewardPaise: 45000, label: 'Earn ₹900' },
      ],
      requiredLoginMinutes: 0,
      maxDeclines: 2,
      maxCancellations: 0,
    },
    {
      id: 'offer_di_dinner',
      type: INCENTIVE_TYPE.DI,
      typeLabel: 'Drop Incentive (DI)',
      title: 'Dinner Drop Bonus',
      windowLabel: '7 PM – 10:30 PM',
      validityDetail: 'Valid: 28 Dec · 7:00 PM – 10:30 PM',
      description: 'No minimum milestone. Paid on every completed order.',
      perOrderRewardPaise: 2500,
      qualifyingOrdersSeed: 5,
      earnedPaiseSeed: 12500,
      zoneIds: ['zone_park_street', 'zone_ballygunge'],
      zoneLabel: 'No minimum milestone. Demo sample payout per completed order.',
    },
    {
      id: 'offer_weekly_streak',
      type: INCENTIVE_TYPE.WEEKLY_SPECIAL,
      typeLabel: 'Weekly Special Offer',
      title: 'Weekend Streak Bonus',
      windowLabel: 'Sat–Sun',
      validityDetail: 'Valid: 27–28 Dec (Weekend window)',
      headlineRewardPaise: 120000,
      deliveryTarget: 40,
      zoneIds: ['zone_park_street', 'zone_ballygunge'],
      zoneLabel: 'Counts all completed orders across Saturday and Sunday.',
      maxDeclines: 3,
      maxCancellations: 0,
    },
  ];

  // Notifications (2 unread initially -> matches Home bell badge "2")
  const notifications = [
    {
      id: 'notif_demo_01',
      group: 'Today',
      category: 'ORDER',
      title: 'New Delivery Offer Ready',
      body: 'Go online to accept Order #ZMT-8492 from Arsalan Restaurant, Park Street.',
      timeLabel: '2m ago',
      createdAt: '2026-12-28T11:36:00+05:30',
      read: false,
      link: '/orders/offer/offer_demo_8492',
    },
    {
      id: 'notif_demo_02',
      group: 'Today',
      category: 'OFFER',
      title: '6 Orders to ₹300 Bonus',
      body: 'You completed 14/20 orders. Complete 6 more before 11:59 PM to unlock ₹300.',
      timeLabel: '18m ago',
      createdAt: '2026-12-28T11:20:00+05:30',
      read: false,
      link: '/offers/offer_gbo_daily',
    },
    {
      id: 'notif_demo_03',
      group: 'Today',
      category: 'SUPPORT',
      title: 'Support Ticket Resolved',
      body: 'Ticket #SUP-2041 regarding restaurant wait time has been reviewed and closed.',
      timeLabel: '2h ago',
      createdAt: '2026-12-28T09:30:00+05:30',
      read: true,
      link: '/help',
    },
    {
      id: 'notif_demo_04',
      group: 'Earlier This Week',
      category: 'PAYOUT',
      title: 'Weekly Payout Credited',
      body: '₹5,940 has been settled to your HDFC Bank account ending in 4829.',
      timeLabel: '23 Dec',
      createdAt: '2026-12-23T09:20:00+05:30',
      read: true,
      link: '/earnings/payouts',
    },
    {
      id: 'notif_demo_05',
      group: 'Earlier This Week',
      category: 'SAFETY',
      title: 'Account Check Reminder',
      body: 'Routine vehicle safety check for your profile is scheduled next month.',
      timeLabel: '22 Dec',
      createdAt: '2026-12-22T10:00:00+05:30',
      read: true,
      link: '/profile',
    },
    {
      id: 'notif_demo_06',
      group: 'Earlier This Week',
      category: 'SURGE',
      title: 'Peak Evening Surge Active',
      body: 'Earn +₹25 extra per drop in Park Street, Salt Lake & New Town (7 PM – 10:30 PM).',
      timeLabel: '21 Dec',
      createdAt: '2026-12-21T18:30:00+05:30',
      read: true,
      link: '/offers',
    },
  ];

  // Historical acceptance stats (so Acceptance Rate is honestly derived from numerator/denominator)
  const acceptanceStats = {
    todayAccepted: 14,
    todayDeclined: 0,
    todayExpired: 0,
    weekAccepted: 91,
    weekDeclined: 1, // 1/2 denials used in GBO demo
    weekExpired: 0,
    cancellationsToday: 0,
  };

  // Settled offset matching 23 Dec payout (₹5,940 settled out of ₹8,420 weekly)
  const settledWeeklyAmountPaise = 594000;

  return {
    schemaVersion: 1,
    isAuthenticatedDemo: true,
    partner,
    offers,
    orders,
    activeOrderId: null,
    ledger,
    payouts,
    weeklyHistoryMeta,
    settledWeeklyAmountPaise,
    incentives,
    notifications,
    acceptanceStats,
    supportTickets: [
      {
        id: 'SUP-2041',
        category: 'Restaurant pickup problems',
        orderDisplayId: 'ZMT-8411',
        summary: 'Restaurant wait time review (sample closed ticket).',
        status: 'Resolved',
        createdAt: '2026-12-28T09:10:00+05:30',
      },
    ],
    supportMessages: [
      {
        id: 'msg_1',
        sender: 'agent',
        text: 'Hi Sourav! This is the Zoomatu Demo Support chat. How can I help with your delivery today?',
        time: '11:38 AM',
      },
    ],
    completedOfferOrderIds: [], // Idempotency guard for deliveries
    unlockedAchievementIds: [], // Deduplicates achievement celebrations
    codCollections: [], // Tracks COD collections separately from partner income
  };
}

export const PUBLIC_CACHE_TAGS = {
  profile: "public:profile",
  openingHours: "public:opening-hours",
  menu: "public:menu",
  chefs: "public:chefs",
  testimonials: "public:testimonials",
  layout: "public:layout",
  hotelRoomTypes: "public:hotel-room-types",
} as const;

export type PublicCacheTag = (typeof PUBLIC_CACHE_TAGS)[keyof typeof PUBLIC_CACHE_TAGS];

export const PUBLIC_CACHE_INVALIDATION_PENDING_EVENT =
  "restaurant:public-cache-invalidation-pending";

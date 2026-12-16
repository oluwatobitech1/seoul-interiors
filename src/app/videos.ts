// Seoul Interiors — project videos
//
// HOW TO ADD A VIDEO
// 1. Put the video file in  public/videos/   (e.g. public/videos/living-room-01.mp4)
// 2. Put its cover image in public/videos/posters/ (e.g. public/videos/posters/living-room-01.jpg)
//    The poster is optional, but it makes the page load much faster.
// 3. Add one entry to the list below.
//
// Keep each video under ~20 MB (GitHub refuses files over 100 MB).
// "category" decides which filter button the video appears under on the Videos page.

export type ProjectVideo = {
  slug: string;
  title: string;
  category: string;
  src: string;
  poster?: string;
  description?: string;
  /** "portrait" for phone videos filmed upright, "landscape" for wide videos */
  orientation?: "portrait" | "landscape";
};

export const videos: ProjectVideo[] = [
  {
    slug: "living-room-led-makeover",
    title: "Living Room Makeover with LED Ceiling",
    category: "Complete Makeovers",
    src: "/videos/living-room-led-makeover.mp4",
    poster: "/videos/posters/living-room-led-makeover.jpg",
    orientation: "portrait",
  },
  {
    slug: "gold-pelmet-curtains",
    title: "Gold Curtains with Carved Pelmets",
    category: "Curtains & Blinds",
    src: "/videos/gold-pelmet-curtains.mp4",
    poster: "/videos/posters/gold-pelmet-curtains.jpg",
    orientation: "portrait",
  },
  {
    slug: "grey-wooden-blinds",
    title: "Grey Wooden Blinds Installation",
    category: "Curtains & Blinds",
    src: "/videos/grey-wooden-blinds.mp4",
    poster: "/videos/posters/grey-wooden-blinds.jpg",
    orientation: "portrait",
  },
  // Example entry — copy this pattern for each video:
  // {
  //   slug: "living-room-01",
  //   title: "Living Room Curtain Installation",
  //   category: "Curtains & Blinds",
  //   src: "/videos/living-room-01.mp4",
  //   poster: "/videos/posters/living-room-01.jpg",
  //   orientation: "portrait",
  // },
];

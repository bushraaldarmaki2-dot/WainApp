// sample data for the Wain pages (colors/emoji stand in for photos,
// add an `image` url to any item to show a real picture)
export const categories = ["Culture", "Food", "Handicrafts", "Nature"];

export const categoryTiles = [
  { name: "Culture", label: "Culture", image: "/images/nizwa-fort.jpg", emoji: "🏰", colors: ["#c9824a", "#7a4a2a"] },
  { name: "Food", label: "Local Food", image: "/images/cooking-class.jpg", emoji: "🍲", colors: ["#d9a066", "#8a4b2a"] },
  { name: "Handicrafts", label: "Handicrafts", image: "/images/khanjar-workshop.jpg", emoji: "🧵", colors: ["#b5533c", "#6e2c1f"] },
  { name: "Nature", label: "Nature", image: "/images/al-hajar-hike.jpg", emoji: "⛰️", colors: ["#6b8f5e", "#2f5a3a"] },
];

export const hosts = [
  { id: 1, name: "Ahmed Al Balushi", initials: "AB", role: "Local Guide", rating: 4.9, bio: "Sharing the beauty of Oman through authentic local experiences.", skills: ["History", "Culture", "Nature", "Food"] },
  { id: 2, name: "Fatma Al Harthy", initials: "FH", role: "Local Cook", rating: 4.8, bio: "Cooking the dishes I grew up with and sharing them at my table.", skills: ["Food", "Culture"] },
  { id: 3, name: "Salim Al Hinai", initials: "SH", role: "Mountain Guide", rating: 4.7, bio: "Born in the Hajar mountains, I know every trail by heart.", skills: ["Nature", "History"] },
];

export const interestTiles = [
  { name: "Cultural", image: "/images/nizwa-fort.jpg", emoji: "🏺", colors: ["#c9824a", "#7a4a2a"] },
  { name: "Local Food", image: "/images/cooking-class.jpg", emoji: "🍛", colors: ["#d9a066", "#8a4b2a"] },
  { name: "Handicrafts", image: "/images/khanjar-workshop.jpg", emoji: "🧶", colors: ["#b5533c", "#6e2c1f"] },
  { name: "Nature", image: "/images/al-hajar-hike.jpg", emoji: "🌄", colors: ["#6b8f5e", "#2f5a3a"] },
];

export const welcomeImage = "/images/welcome.jpg";
export const bannerImage = "/images/home-desert.jpg";

export const dates = ["2026-12-22", "2026-12-24", "2026-12-27", "2026-12-30", "2027-01-03"];
export const times = ["8:00 AM", "10:00 AM", "2:00 PM", "4:00 PM"];

export const experiences = [
  { id: 1, image: "/images/nizwa-fort.jpg", title: "Nizwa Heritage Tour", place: "Nizwa", price: 20, category: "Culture", hostId: 1, emoji: "🏰", colors: ["#c9824a", "#7a4a2a"], about: "Explore the historic Nizwa Fort and experience the rich Omani culture with a local guide." },
  { id: 2, image: "/images/cooking-class.jpg", title: "Omani Cooking Class", place: "Muscat", price: 15, category: "Food", hostId: 2, emoji: "🍲", colors: ["#d9a066", "#8a4b2a"], about: "Learn to cook traditional Omani dishes such as shuwa and halwa, then eat what you make." },
  { id: 3, image: "/images/old-muscat.jpg", title: "Old Muscat Walk", place: "Muscat", price: 10, category: "Culture", hostId: 1, emoji: "🕌", colors: ["#b5533c", "#6e2c1f"], about: "Walk through the old streets, souqs and forts of Muscat and hear the stories behind them." },
  { id: 4, image: "/images/al-hajar-hike.jpg", title: "Hike at Al Hajar Mountain", place: "Jebel Akhdar", price: 25, category: "Nature", hostId: 3, emoji: "⛰️", colors: ["#6b8f5e", "#2f5a3a"], about: "A guided hike on the mountain trails with views over the terraced villages." },
  { id: 5, image: "/images/wahiba-sands.jpg", title: "Wahiba Sands Desert Night", place: "Wahiba Sands", price: 40, category: "Nature", hostId: 3, emoji: "🏜️", colors: ["#e0a85a", "#a8672b"], about: "Ride the dunes at sunset, enjoy a Bedouin dinner and sleep under the stars." },
  { id: 6, image: "/images/khanjar-workshop.jpg", title: "Silver and Khanjar Workshop", place: "Nizwa", price: 18, category: "Handicrafts", hostId: 1, emoji: "🗡️", colors: ["#9a8f86", "#4d4540"], about: "Meet a local silversmith and learn how the traditional khanjar is made." },
];

export const findExperience = (id) => experiences.find((e) => e.id === Number(id));
export const findHost = (id) => hosts.find((h) => h.id === Number(id));

export const formatDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });

export const initialsOf = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

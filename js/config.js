/**
 * Central Wedding Invitation Configuration
 * --------------------------------------
 * Edit this single file to customize all names, dates, venues, events,
 * story milestones, reception details, RSVP contacts, and background audio.
 */
window.WEDDING_CONFIG = {
  couple: {
    groom: "Aarav",
    bride: "Ananya",
    title: "SHUBH VIVAAH",
    subtitle: "A WEDDING INVITATION",
    hashtag: "#AaravWedsAnanya"
  },

  parents: {
    groomParents: "Mr. Vikram & Mrs. Meera Sharma",
    brideParents: "Mr. Rajesh & Mrs. Priya Kapoor",
    togetherLine: "TOGETHER WITH THEIR FAMILIES",
    inviteLine:
      "Request the honour of your presence and blessings at the auspicious wedding celebrations of their beloved children"
  },

  wedding: {
    // ISO 8601 timestamp used for the live countdown and .ics calendar export
    isoDate: "2027-02-12T19:00:00+05:30",
    durationHours: 5,
    displayDate: "FRIDAY, 12 FEBRUARY 2027",
    shortDate: "12 · 02 · 2027",
    displayTime: "7:00 PM ONWARDS"
  },

  venue: {
    name: "The Raj Vilas Palace",
    city: "Jaipur, Rajasthan",
    fullAddress: "The Raj Vilas Palace, Goner Road, Babaji Ka Modh, Jaipur, Rajasthan 302031",
    mapsUrl: "https://maps.google.com/?q=The+Oberoi+Rajvilas+Jaipur"
  },

  festivities: [
    {
      id: "haldi",
      name: "Haldi Ceremony",
      subtitle: "SUNSHINE & TURMERIC",
      svgType: "haldi",
      icon: "🌼",
      day: "Thursday, 11 Feb 2027",
      time: "10:30 AM",
      venue: "Surya Courtyard, Raj Vilas",
      dressCode: "Marigold Yellow",
      swatchHex: "#e4a828",
      description: "Morning rituals with sacred turmeric, marigold showers, and folk melodies."
    },
    {
      id: "mehendi",
      name: "Mehendi & High Tea",
      subtitle: "HENNA & HERITAGE",
      svgType: "mehendi",
      icon: "🌿",
      day: "Thursday, 11 Feb 2027",
      time: "3:30 PM",
      venue: "Bagh Lawns, Raj Vilas",
      dressCode: "Emerald & Sage",
      swatchHex: "#2e6b4e",
      description: "Intricate henna artistry, chaat bazaar, and acoustic sitar by the gardens."
    },
    {
      id: "sangeet",
      name: "Sangeet Night",
      subtitle: "MUSIC, DANCE & STARLIGHT",
      svgType: "sangeet",
      icon: "✨",
      day: "Thursday, 11 Feb 2027",
      time: "7:30 PM",
      venue: "Sheesh Mahal Pavilion",
      dressCode: "Midnight Shimmer",
      swatchHex: "#2b2548",
      description: "An evening of family performances, Sufi fusion, and dancing under the stars."
    },
    {
      id: "baraat",
      name: "Baraat & Milni",
      subtitle: "THE ROYAL PROCESSION",
      svgType: "baraat",
      icon: "🎺",
      day: "Friday, 12 Feb 2027",
      time: "5:00 PM",
      venue: "Hathi Pol Gate, Raj Vilas",
      dressCode: "Ivory & Pastels",
      swatchHex: "#e8d8c8",
      description: "Dhol beats, vintage procession, and the joyous welcoming of the groom's family."
    },
    {
      id: "pheras",
      name: "Varmala & Pheras",
      subtitle: "SEVEN SACRED VOWS",
      svgType: "pheras",
      icon: "🔥",
      day: "Friday, 12 Feb 2027",
      time: "7:00 PM",
      venue: "Lotus Mandap, Raj Vilas",
      dressCode: "Crimson & Gold",
      swatchHex: "#7b1e2e",
      description: "Sacred Vedic vows around the ceremonial fire as two souls unite."
    }
  ],

  story: [
    {
      id: "meet",
      year: "2022",
      title: "First Glance in Mumbai",
      sceneType: "first-meet",
      location: "Kala Ghoda, Mumbai",
      caption: "An architecture gallery opening, one shared umbrella, and a conversation that outlasted the rain."
    },
    {
      id: "coffee",
      year: "2023",
      title: "Sunday Filter Coffee",
      sceneType: "coffee-rain",
      location: "Bandra, Mumbai",
      caption: "Countless monsoon mornings turned into our favorite weekend ritual."
    },
    {
      id: "jaipur",
      year: "2025",
      title: "Under Jaipur Skies",
      sceneType: "jaipur-trip",
      location: "Amer & Nahargarh, Jaipur",
      caption: "Watching sunset paint the sandstone forts gold—where we fell in love with the Pink City."
    },
    {
      id: "proposal",
      year: "2026",
      title: "She Said Yes",
      sceneType: "proposal",
      location: "Pichola Lake, Udaipur",
      caption: "Surrounded by candlelit diyas and quiet waters, forever officially began."
    }
  ],

  reception: {
    title: "Grand Reception",
    subtitle: "An Evening of Champagne, Music & Celebration",
    date: "SATURDAY, 13 FEBRUARY 2027",
    time: "8:00 PM ONWARDS",
    venue: "Darbar Hall, The Raj Vilas Palace, Jaipur",
    dressCode: "BLACK TIE & SAREES",
    swatchHex: "#1c1917"
  },

  rsvp: {
    deadline: "15 January 2027",
    // International format without '+' or spaces for WhatsApp deep links
    whatsappNumber: "919876543210",
    email: "rsvp@aaravwedsananya.example.com",
    hostNames: "The Sharma & Kapoor Families",
    messagePrefix: "Namaste! Confirming our RSVP for Aarav & Ananya's Wedding:"
  },

  audio: {
    // Optional path to a custom MP3/OGG file, e.g. "assets/wedding-theme.mp3".
    // Leave empty to use the built-in Web Audio API gentle ambient chime & tanpura drone.
    src: "",
    volume: 0.35,
    fallbackChime: true
  }
};

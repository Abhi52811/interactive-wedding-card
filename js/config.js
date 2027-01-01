/**
 * Central Wedding Invitation Configuration
 * --------------------------------------
 * Edit this single file to customize all names, dates, venues, events,
 * story milestones, reception/celebration details, RSVP contacts, and audio.
 */
window.WEDDING_CONFIG = {
  couple: {
    bride: "Swati",
    groom: "Parag",
    monogram: "S & P",
    title: "SHUBH VIVAAH",
    subtitle: "A WEDDING INVITATION",
    hashtag: "#SwatiWedsParag",
    invocation:
      "श्री गणेशाय नमः | वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥"
  },

  parents: {
    brideParents: "D/o Late Smt. Rajni Gupta & Shri Madan Mohan Agarwal",
    groomParents: "S/o Smt. Kusum Lata & Shri Sanjay Ji Singhal",
    togetherLine: "TOGETHER WITH THEIR FAMILIES",
    inviteLine:
      "With the blessings of the Almighty and under the guidance of our elders, we invite you to celebrate the wedding of"
  },

  wedding: {
    // ISO 8601 timestamp used for the live countdown and .ics calendar export
    isoDate: "2027-01-25T19:00:00+05:30",
    durationHours: 5,
    displayDay: "SUNDAY",
    displayDate: "SUNDAY, 25 JANUARY 2027",
    shortDate: "24–25 · 01 · 2027",
    displayTime: "EVENING"
  },

  venue: {
    name: "Eden Garden and Resorts",
    city: "Jaipur, Rajasthan",
    fullAddress:
      "Eden Garden and Resorts, Kesar Circle, Muhana Mandi Road, Jaipur, Rajasthan",
    mapsUrl:
      "https://maps.google.com/?q=Eden+Garden+and+Resorts+Kesar+Circle+Muhana+Mandi+Road+Jaipur+Rajasthan"
  },

  festivities: [
    {
      id: "haldi",
      name: "Haldi",
      subtitle: "SUNSHINE & TURMERIC",
      svgType: "haldi",
      icon: "🌼",
      day: "24th January 2027",
      time: "11:00 AM onwards",
      venue: "Eden Garden and Resorts, Jaipur",
      dressCode: "Yellow & Pink",
      swatchHex: "#f4c430",
      description: "Haldi on Our Hands, Happiness in Our Hearts!"
    },
    {
      id: "sangeet",
      name: "Mahila Sangeet",
      subtitle: "MUSIC, DANCE & MELODIES",
      svgType: "sangeet",
      icon: "✨",
      day: "24th January 2027",
      time: "6:00 PM onwards",
      venue: "Eden Garden and Resorts, Jaipur",
      dressCode: "Festive Glam",
      swatchHex: "#7b1e2e",
      description:
        "An evening of music, dance and melodies celebrating two hearts becoming one."
    },
    {
      id: "bhaat",
      name: "Bhaat",
      subtitle: "SACRED FAMILY TRADITION",
      svgType: "baraat",
      icon: "🪷",
      day: "25th January 2027",
      time: "11:00 AM onwards",
      venue: "Eden Garden and Resorts, Jaipur",
      dressCode: "Traditional Ethnic",
      swatchHex: "#c3a05c",
      description:
        "A cherished family ritual of love, blessings, and warm traditions."
    },
    {
      id: "wedding",
      name: "Wedding",
      subtitle: "SEVEN SACRED PROMISES",
      svgType: "pheras",
      icon: "🔥",
      day: "25th January 2027",
      time: "Evening",
      venue: "Eden Garden and Resorts, Jaipur",
      dressCode: "Royal Traditional",
      swatchHex: "#6e1f2f",
      description:
        "One sacred bond, seven promises, countless moments of togetherness."
    }
  ],

  story: [
    {
      id: "story-1",
      year: "24 Jan 2027",
      title: "Haldi & Morning Blessings",
      sceneType: "haldi-bloom",
      location: "Jaipur",
      caption: "Haldi on Our Hands, Happiness in Our Hearts!"
    },
    {
      id: "story-2",
      year: "24 Jan 2027",
      title: "Mahila Sangeet",
      sceneType: "sangeet-night",
      location: "Jaipur",
      caption:
        "An evening of music, dance and melodies celebrating two hearts becoming one."
    },
    {
      id: "story-3",
      year: "25 Jan 2027",
      title: "Eden Garden & Resorts",
      sceneType: "jaipur-palace",
      location: "Kesar Circle, Jaipur",
      caption:
        "Surrounded by family blessings, marigold blooms, and timeless traditions."
    },
    {
      id: "story-4",
      year: "25 Jan 2027",
      title: "Seven Sacred Promises",
      sceneType: "sacred-vows",
      location: "The Wedding",
      caption:
        "One sacred bond, seven promises, countless moments of togetherness."
    }
  ],

  reception: {
    title: "Wedding Celebration",
    subtitle: "One sacred bond, seven promises, countless moments of togetherness.",
    date: "SUNDAY, 25 JANUARY 2027",
    time: "EVENING",
    venue: "Eden Garden and Resorts, Kesar Circle, Muhana Mandi Road, Jaipur",
    dressCode: "ROYAL TRADITIONAL",
    swatchHex: "#6e1f2f"
  },

  rsvp: {
    deadline: "15 January 2027",
    // International format without '+' or spaces for WhatsApp deep links (optional)
    whatsappNumber: "",
    email: "",
    hostNames: "Agarwal & Singhal Families",
    closingText:
      "With folded hands and hearts full of joy, we await your gracious presence.",
    messagePrefix: "Namaste! Confirming our RSVP for Swati & Parag's Wedding:"
  },

  audio: {
    // Optional path to a custom MP3/OGG file, e.g. "assets/wedding-theme.mp3".
    // Leave empty to use the built-in Web Audio API gentle ambient chime & tanpura drone.
    src: "",
    volume: 0.35,
    fallbackChime: true
  }
};

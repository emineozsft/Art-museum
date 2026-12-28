const giftPrices = {
  "Starry night teacup": 18,
  "Seated Spartan": 14,
  "Wildflower bookmarks": 6,
  "Enchanted garden lamp": 32,
  "Ionic column mug": 16,
  "Crimson petal lamp": 29,
  "Atlas and the globe": 24,
  "Rose keepsake box": 15,
  "Woodland teacups": 28,
  "Golden charm bookmark": 8,
  "Miniature cello": 22,
  "Sophocles bust": 18,
  "Roman numeral pocket watch": 25,
  "Bluebell pendant": 45,
  "Olive garden teapot": 26,
  "Autumn miniatures": 12,
  "Fern garden bookmarks": 6,
  "Gilded treasure chest": 19,
  "Candlelight miniature": 10,
  "Ferris wheel miniature": 24,
  "Pearl and green stone ring": 19,
  "Floral band ring": 16,
  "Swing carousel miniature": 26,
  "Butterfly blossom ring": 20
}

// The demo catalog uses fixed sample prices in both currencies.
const sampleLiraPerEuro = 50
const giftPriceNumber = new Intl.NumberFormat('tr-TR')
function formatGiftPrice(euros) {
  return '€' + euros + ' · ' + giftPriceNumber.format(euros * sampleLiraPerEuro) + ' TL'
}

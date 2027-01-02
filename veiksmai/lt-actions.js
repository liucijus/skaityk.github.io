// Action words (3rd person, "what is it doing?") with their pictures.
//
// [word, pictures, also]
//   word     - split into syllables with "-"
//   pictures - shown for this word; two emojis separated by a space are one
//              picture (rabbit + carrot = "valgo").
//   also     - pictures of OTHER words that could pass for this one too (a
//              singing bird also flies). Never offered as a wrong answer.
const LT_ACTIONS = [
  // Moving
  ["SKREN-DA", ["✈️", "🚁", "🦅", "🦋", "🚀"], ["🐦 🎵", "🍂"]],
  ["PLAU-KIA", ["🐟", "🚢", "🐬", "🏊", "⛵"], ["🐸"]],
  ["VA-ŽIUO-JA", ["🚗", "🚌", "🚂", "🚴"], ["⛷️"]],
  ["BĖ-GA", ["🏃", "🐎"], ["🐶", "🐱", "🐷", "🐮", "🐓", "🐇", "🦘", "👦 ⚽"]],
  ["EI-NA", ["🚶"], ["🏃", "🐎", "🐶", "🐱", "🐷", "🐮", "🐓", "🐇", "🦘", "🐌", "🐛", "🧗", "🛒", "👩 🛍️"]],
  ["ŠO-KI-NĖ-JA", ["🦘", "🐇"], ["🐸", "💃", "🕺", "👦 ⚽"]],
  ["ŠLIAU-ŽIA", ["🐍", "🐌", "🐛"], []],
  ["LI-PA", ["🧗"], []],
  ["SLI-DI-NĖ-JA", ["⛷️"], []],
  ["KREN-TA", ["🍂"], ["🌧️", "☔", "🌨️", "❄️"]],

  // Every day
  ["MIE-GA", ["😴", "🛌"], []],
  ["VAL-GO", ["🐰 🥕", "🐵 🍌", "🐭 🧀", "🐼 🎋"], ["🍲", "🍳"]],
  ["GE-RIA", ["👶 🍼", "👧 🥤", "👨 ☕", "🐱 🥛"], []],
  ["KE-PA", ["🍳", "👨‍🍳 🥞"], ["👩‍🍳 🍲", "🍲"]],
  ["VER-DA", ["🍲", "👩‍🍳 🍲"], ["🍳", "👨‍🍳 🥞"]],
  ["PER-KA", ["🛒", "👩 🛍️"], []],
  ["PLAU-NA", ["👐 🧼", "🧽 🍽️"], ["🛀", "🚿"]],
  ["MAU-DO-SI", ["🛀", "🚿"], ["👐 🧼", "🏊"]],
  ["KER-PA", ["✂️", "💇"], []],
  ["KA-LA", ["🔨", "👷 🔨"], []],
  ["KE-LIA", ["🏋️"], []],
  ["ŽVE-JO-JA", ["🎣"], []],

  // Learning and playing
  ["SKAI-TO", ["👧 📖", "🤓 📚"], []],
  ["RA-ŠO", ["✍️", "👦 ✏️"], ["👧 🖍️", "👩‍🎨"]],
  ["PIE-ŠIA", ["👧 🖍️", "👩‍🎨"], ["✍️", "👦 ✏️"]],
  ["ŽAI-DŽIA", ["👦 ⚽", "🧒 🧸", "🎮"], []],
  ["ŠO-KA", ["💃", "🕺"], ["🦘", "🐇", "🐸", "👦 ⚽"]],
  ["DAI-NUO-JA", ["👩‍🎤", "👧 🎤"], ["🐦 🎵", "🗣️"]],
  ["GRO-JA", ["👦 🎸", "👧 🎻", "🥁"], ["👩‍🎤"]],
  ["FO-TO-GRA-FUO-JA", ["📸", "👩 📷"], []],

  // People and feelings
  ["VER-KIA", ["😭", "😢"], []],
  ["JUO-KIA-SI", ["😂", "🤣"], []],
  ["PYK-STA", ["😡", "😠"], []],
  ["GAL-VO-JA", ["🤔"], ["🤓 📚"]],
  ["KAL-BA", ["🗣️", "👩 📞"], ["👩‍🎤", "👧 🎤"]],
  ["BU-ČIUO-JA", ["😘", "💏"], []],
  ["MO-JA", ["👋"], []],
  ["PLO-JA", ["👏"], []],
  ["SER-GA", ["🤒"], ["🤧", "🥶"]],
  ["ČIAU-DI", ["🤧"], ["🤒"]],

  // Animal voices
  ["LO-JA", ["🐶"], []],
  ["MIAU-KIA", ["🐱"], ["🐱 🥛"]],
  ["MŪ-KIA", ["🐮"], []],
  ["KRIUK-SI", ["🐷"], []],
  ["KVAR-KIA", ["🐸"], []],
  ["GIE-DA", ["🐓", "🐦 🎵"], ["👩‍🎤", "👧 🎤"]],

  // Weather, nature, things
  ["LY-JA", ["🌧️", "☔"], []],
  ["SNIN-GA", ["🌨️", "❄️"], []],
  ["ŠĄ-LA", ["🥶"], ["🌨️", "❄️"]],
  ["ŠVIE-ČIA", ["☀️", "💡", "🔦"], ["🔥", "🕯️"]],
  ["DE-GA", ["🔥", "🕯️"], ["☀️", "💡", "🔦"]],
  ["ŽY-DI", ["🌷", "🌻", "🌹"], ["🌳"]],
  ["AU-GA", ["🌱", "🌳"], ["🌷", "🌻", "🌹"]],
  ["SKAM-BA", ["🔔", "☎️", "⏰"], ["👩 📞", "👦 🎸", "👧 🎻", "🥁", "👩‍🎤", "👧 🎤", "🐦 🎵"]],
];

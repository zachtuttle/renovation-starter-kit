// Project Library — data file. The app reads window.LIBRARY.
// Loaded via <script src>, NOT fetch(), so it works by double-clicking index.html.
// Claude edits this with tools/lib.js (never by hand-rewriting the whole file).

window.LIBRARY = {
  "meta": {
    "project": "My Renovation",
    "updated": "",
    "goal": "Describe the finished result in one sentence.",
    "priorities": []
  },
  "sections": [
    { "key": "materials", "label": "Materials & finishes", "lede": "Flooring, tile, paint, countertops, cabinets — every option considered." },
    { "key": "fixtures", "label": "Fixtures & hardware", "lede": "Faucets, lighting, appliances, pulls, hinges.", "picks": "buy" },
    { "key": "pros", "label": "Contractors & quotes", "lede": "Who was contacted, what they quoted, how they compare." },
    { "key": "suppliers", "label": "Stores & suppliers", "lede": "Where to buy, local first." },
    { "key": "inspiration", "label": "Inspiration", "lede": "Real projects worth copying, and what exactly to copy from each." }
  ],
  "context": [
    { "k": "Start here", "v": "Nothing yet. Open Claude in this folder and say: \"I'm renovating my ___. Interview me and set this project up.\"" }
  ],
  "materials": [
    {
      "name": "Example card — delete me",
      "meta": "One line: what it is · price range · where",
      "note": "Claude's write-up: why it's a contender, the catch, and how it fits your priorities. Mark it Final, Finalist, Research or Archive with the buttons below.",
      "price": "$0.00 / sq ft",
      "url": "https://example.com",
      "tag": "example"
    }
  ],
  "fixtures": [],
  "pros": [],
  "suppliers": [],
  "inspiration": []
};

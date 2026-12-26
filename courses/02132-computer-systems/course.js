// Computer systems: its colour and study tools, in tab order. The settings of each tool are described at the top of features/<type>/<type>.js.
COURSE('02132', {
  color: ['#a9d7e5', '#0b2730'],
  features: [
    {
      type: 'flashcards',
      scripts: ['courses/02132-computer-systems/cards.js'],
      deck: '02132',
      images: 'courses/02132-computer-systems/img/',
      // Kept from the first version of the flashcards, so progress saved there carries over.
      storageKey: 'cs-cards-1',
    },
  ],
});

(() => {
  const photoDishes = [
    { name: 'Chicken Kurkure Momos', aliases: ['Chicken Kukure Momos'], src: 'assets/dishes/CHICKEN-KURKURE-MOMOS-140-.jpeg', alt: 'Chicken kurkure momos with red chutney and mayo dip' },
    { name: 'Chicken Szechuan Momos', src: 'assets/dishes/CHICKEN-SZECHUAN-MOMOS-150-.jpeg', alt: 'Chicken Szechuan momos with red chutney and mayo dip' },
    { name: 'Veg Fried Momos', src: 'assets/dishes/VEG-FRY-MOMOS-90-.jpeg', alt: 'Vegetable fried momos with red chutney and mayo dip' },
    { name: 'Veg Kukure Momos', aliases: ['Veg Kurkure Momos'], src: 'assets/dishes/VEG-KUKURE-MOMOS-130-.jpeg', alt: 'Vegetable kukure momos with red chutney and mayo dip' },
    { name: 'Veg Chatpata Momos', src: 'assets/dishes/VEG-CHATPATA-MOMOS-120-.jpeg', alt: 'Vegetable chatpata momos with red chutney and mayo dip' },
    { name: 'Veg Szechuan Momos', aliases: ['Schezwan Fried Momos', 'Veg Schezwan Momos'], src: 'assets/dishes/VEG-SZECHUAN-MOMOS-140-.jpeg', alt: 'Vegetable Szechuan momos with red chutney and mayo dip' },
    { name: 'Veg Malai Momos', src: 'assets/dishes/VEG-MALAI-MOMOS-150-.jpeg', alt: 'Vegetable malai momos with red chutney and mayo dip' },
    { name: 'Paneer Steamed Momos', aliases: ['Paneer Momos'], src: 'assets/dishes/PANEER-STEAM-MOMOS-100-.jpeg', alt: 'Paneer steamed momos with red chutney and mayo dip' },
    { name: 'Paneer Fried Momos', src: 'assets/dishes/PANEER-FRY-MOMOS-110-.jpeg', alt: 'Paneer fried momos with red chutney and mayo dip' },
    { name: 'Paneer Chatpata Momos', src: 'assets/dishes/PANEER-CHATPATA-MOMOS.jpeg', alt: 'Paneer chatpata momos with red chutney and mayo dip' },
    { name: 'Chicken Fried Momos', src: 'assets/dishes/CHICKEN-FRY-MOMOS-100-.jpeg', alt: 'Chicken fried momos with red chutney and mayo dip' },
    { name: 'Chicken Steamed Momos', src: 'assets/dishes/CHICKEN-STEAM-MOMOS-90-.jpeg', alt: 'Chicken steamed momos with red chutney and mayo dip' },
  ];

  const normalizeName = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const photosByName = new Map();

  photoDishes.forEach((dish) => {
    [dish.name, ...(dish.aliases || [])].forEach((name) => photosByName.set(normalizeName(name), dish));
  });

  function merge(serverItems) {
    if (!Array.isArray(serverItems)) return [];

    return serverItems.map((item) => {
      const photo = photosByName.get(normalizeName(item.name));
      if (!photo) return { ...item };
      return { ...item, photo: { src: photo.src, alt: photo.alt } };
    });
  }

  window.PTownMenuCatalog = Object.freeze({ merge });
})();

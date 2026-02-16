// Données des Nissan Pathfinder pour le projet Off-Road de Grégoire
// Budget: 7000€ total (véhicule < 5000€)

const vehicles = [
    {
        id: 1,
        title: "Nissan Pathfinder 2.5 dCi LE",
        price: 4500,
        year: 2007,
        km: 185000,
        fuel: "Diesel",
        location: "Lyon (69)",
        source: "Leboncoin",
        image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400",
        url: "https://www.leboncoin.fr/ad/voitures/",
        score: "excellent",
        pros: [
            "Moteur 2.5 dCi fiable et coupleux (174ch)",
            "Boîte auto robuste",
            "4x4 avec blocage de différentiel",
            "7 places - idéal famille",
            "Cuir et options confort"
        ],
        cons: [
            "Pneus à prévoir (comptez 400-600€)",
            "Vérifier courroie de distribution (tous 180k km)"
        ]
    },
    {
        id: 2,
        title: "Nissan Pathfinder 3.0 V6 dCi",
        price: 4900,
        year: 2009,
        km: 210000,
        fuel: "Diesel",
        location: "Marseille (13)",
        source: "La Centrale",
        image: "https://images.unsplash.com/photo-1503376763036-066120622c74?w=400",
        url: "https://www.lacentrale.fr/auto/",
        score: "good",
        pros: [
            "V6 3.0L puissant (231ch) - excellent pour le tout-terrain",
            "Boîte auto 7 rapports",
            "Attelage déjà monté",
            "Historique complet disponible"
        ],
        cons: [
            "Consommation élevée (12-14L/100)",
            "FAP à vérifier",
            "Frais d'entretien plus chers que le 2.5"
        ]
    },
    {
        id: 3,
        title: "Nissan Pathfinder 2.5 dCi SE",
        price: 3800,
        year: 2006,
        km: 245000,
        fuel: "Diesel",
        location: "Toulouse (31)",
        source: "Autoscout24",
        image: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=400",
        url: "https://www.autoscout24.fr/",
        score: "negotiate",
        pros: [
            "Prix attractif",
            "Entretien régulier (factures disponibles)",
            "Pneus neufs",
            "Attelage"
        ],
        cons: [
            "Kilométrage élevé",
            "Carrosserie à vérifier (rouille possible)",
            "Turbo peut être fatigué à ce km"
        ]
    },
    {
        id: 4,
        title: "Nissan Pathfinder 2.5 dCi",
        price: 5200,
        year: 2008,
        km: 165000,
        fuel: "Diesel",
        location: "Nantes (44)",
        source: "Leboncoin",
        image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400",
        url: "https://www.leboncoin.fr/ad/voitures/",
        score: "negotiate",
        pros: [
            "Kilométrage raisonnable",
            "Révision récente",
            "Toit ouvrant panoramique",
            "GPS intégré"
        ],
        cons: [
            "Prix au-dessus du budget (à négocier vers 4800€)",
            "Sellerie tissus (moins pratique camping)",
            "Système multimédia daté"
        ]
    },
    {
        id: 5,
        title: "Nissan Pathfinder 2.5 dCi Sport",
        price: 4200,
        year: 2005,
        km: 195000,
        fuel: "Diesel",
        location: "Lille (59)",
        source: "ParuVendu",
        image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400",
        url: "https://www.paruvendu.fr/",
        score: "good",
        pros: [
            "Version Sport avec jantes 18'",
            "Suspension rehaussée d'origine",
            "Barres de toit incluses",
            "Intérieur cuir/tissu sport"
        ],
        cons: [
            "Première génération (2005)",
            "Consommation légèrement supérieure",
            "GPS d'origine obsolète"
        ]
    },
    {
        id: 6,
        title: "Nissan Pathfinder 2.5 dCi Confort",
        price: 3500,
        year: 2006,
        km: 280000,
        fuel: "Diesel",
        location: "Bordeaux (33)",
        source: "Leboncoin",
        image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400",
        url: "https://www.leboncoin.fr/ad/voitures/",
        score: "avoid",
        pros: [
            "Prix très bas",
            "CT récent",
            "7 places"
        ],
        cons: [
            "Kilométrage très élevé (280k)",
            "Risque mécanique important",
            "Investissements à prévoir",
            "Pas d'historique entretien complet"
        ]
    }
];

module.exports = vehicles;
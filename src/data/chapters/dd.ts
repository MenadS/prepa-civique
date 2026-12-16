import { chapter } from './helpers';

export const DD_CHAPTERS = [
  chapter({
    id: 'dd-libertes',
    theme: 'dd',
    title: 'Les droits fondamentaux et les libertés individuelles',
    pages: [25, 27],
    intro:
      'Être citoyen d’un État, c’est avoir sa nationalité, avec des droits et des devoirs. La plupart des droits et devoirs s’appliquent à toute personne qui réside en France ; certains sont réservés aux citoyens français (vote, défense nationale, jury d’assises).',
    illustration: 'ddhc',
    sections: [
      {
        title: 'Les textes qui garantissent nos droits',
        p: [25],
        points: [
          'La Constitution de la Ve République (et son préambule).',
          'La Déclaration des droits de l’homme et du citoyen de 1789 (DDHC).',
          'Le préambule de la Constitution de 1946.',
          'La Charte de l’environnement de 2004.',
          'Les textes internationaux ratifiés par la France, comme la Convention européenne des droits de l’homme (CEDH).',
          'La loi s’applique à tous : Code civil (règles entre les personnes, créé en 1804 par Napoléon Bonaparte), Code pénal (infractions et peines). Les lois sont consultables sur legifrance.gouv.fr.',
        ],
      },
      {
        title: 'Liberté de choix, de pensée, de conscience et de religion',
        p: [26],
        points: [
          'Chacun décide de son mode de vie, de ses relations, de ses projets, dans les limites de la loi.',
          'Article 10 de la DDHC : « Nul ne doit être inquiété pour ses opinions, même religieuses, pourvu que leur manifestation ne trouble pas l’ordre public. »',
          'La liberté de pensée est totale : on peut croire, réfléchir, douter. On peut croire en un ou plusieurs dieux ou n’avoir aucune religion. Les personnes détenues gardent la liberté de culte.',
          'Chacun est libre d’adhérer à un parti politique.',
        ],
      },
      {
        title: 'Liberté d’expression et liberté de la presse',
        p: [26, 27],
        points: [
          'Chacun peut exprimer ses idées et opinions, dans les limites de la loi : pas d’appel à la violence, pas d’insultes ni de menaces, pas de propos discriminatoires.',
          'Sur les réseaux sociaux aussi, la liberté d’expression est protégée, mais les contenus qui incitent à la haine ou à la violence sont interdits.',
          'Article 11 de la DDHC : la « libre communication des pensées et des opinions ». La presse est libre : les journalistes informent et donnent leur avis, y compris sur les institutions ou les religions.',
          'Interdits : injure, diffamation, provocation à la haine, apologie de crimes contre l’humanité, contestation de crimes contre l’humanité.',
        ],
      },
      {
        title: 'Liberté d’aller et venir',
        p: [27],
        points: [
          'Tout citoyen circule librement en France et dans l’Union européenne, et peut entrer et sortir du territoire.',
          'Un mineur qui voyage sans ses parents doit avoir une autorisation de sortie du territoire.',
          'Exceptions : prisonniers ; étrangers non européens (visa, puis titre de séjour) ; crise exceptionnelle comme l’état d’urgence.',
          'Espace Schengen : 23 États de l’UE + Norvège, Islande, Suisse, Liechtenstein, sans contrôle aux frontières intérieures.',
        ],
      },
    ],
    retenir: [
      ['definition', 'Être citoyen d’un État', 'Avoir la nationalité de cet État, avec des droits et des devoirs', 25],
      ['principe', 'Droits réservés aux citoyens français', 'Droit de vote, défense nationale, jury d’assises', 25],
      ['institution', 'Textes garantissant les droits fondamentaux', 'Constitution de 1958, DDHC de 1789, préambule de 1946, Charte de l’environnement de 2004, CEDH', 25],
      ['date', 'Code civil promulgué par Napoléon Bonaparte', '1804', 25],
      ['principe', 'Article 1er de la DDHC', '« Les hommes naissent et demeurent libres et égaux en droits »', 78, undefined, 'ddhc'],
      ['principe', 'Article 10 de la DDHC', 'Nul ne doit être inquiété pour ses opinions, même religieuses, si l’ordre public n’est pas troublé', 26],
      ['principe', 'Article 11 de la DDHC', 'La libre communication des pensées et des opinions (liberté d’expression et de la presse)', 27],
      ['definition', 'Limites de la liberté d’expression', 'Injures, diffamation, appel à la haine ou à la violence, apologie ou négation de crimes contre l’humanité', 27],
      ['definition', 'Liberté d’aller et venir', 'Circuler librement en France et dans l’UE, entrer et sortir du territoire', 27],
      ['chiffre', 'Espace Schengen', '23 États de l’UE + 4 États associés (Norvège, Islande, Suisse, Liechtenstein)', 27],
    ],
  }),
  chapter({
    id: 'dd-dignite',
    theme: 'dd',
    title: 'Vie privée, dignité et liberté de disposer de son corps',
    pages: [28, 29],
    intro:
      'Les droits liés à la dignité protègent la personne : sa vie privée, son image, son corps. Une personne ne doit jamais être traitée comme un objet.',
    illustration: 'dignite',
    sections: [
      {
        title: 'Le respect de la vie privée',
        p: [28],
        points: [
          'Il comprend l’intimité, le secret médical, le droit à l’image, des limites à la surveillance (écoutes) et des règles pour les outils numériques.',
          'Un médecin ne peut pas révéler un dossier médical sans l’accord du patient.',
          'Il est interdit de photographier, filmer ou enregistrer une personne sans son autorisation dans un lieu privé (ou là où elle pense ne pas être observée).',
          'Victime ? On peut porter plainte auprès de la police nationale ou de la gendarmerie nationale. Le juge judiciaire veille au respect de la vie privée.',
        ],
      },
      {
        title: 'La dignité de la personne humaine',
        p: [28],
        points: [
          'Principe inscrit dans le préambule de la Constitution de 1946.',
          'La Charte des droits fondamentaux de l’UE cite 5 droits : dignité humaine, droit à la vie, intégrité de la personne, interdiction de la torture et des traitements inhumains, interdiction de l’esclavage et du travail forcé.',
          'Exemple d’atteinte à la dignité : une personne employée par une entreprise sans être payée.',
        ],
      },
      {
        title: 'Disposer de son corps',
        p: [29, 46],
        points: [
          'Chacun fait ses choix concernant son corps, notamment médicaux. On peut refuser un traitement. La vaccination des enfants est obligatoire.',
          'Interdits et punis : viol, mutilation, stérilisation forcée, excision.',
          'Contraception : garantie, y compris pour les mineurs (pilule autorisée par la loi Neuwirth de 1967).',
          'IVG : dépénalisée par la loi Veil (17 janvier 1975) ; depuis le 8 mars 2024, la liberté de recourir à l’avortement est garantie par la Constitution, y compris pour une mineure.',
          'PMA ouverte à toutes les femmes (loi de bioéthique du 2 août 2021). La GPA (gestation pour autrui) est interdite et constitue un délit.',
        ],
      },
    ],
    retenir: [
      ['principe', 'Vie privée', 'Intimité, secret médical, droit à l’image, protection face à la surveillance', 28],
      ['definition', 'Droit à l’image', 'Interdiction de photographier ou filmer quelqu’un sans son accord dans un lieu privé', 28],
      ['definition', 'Dignité humaine', 'Une personne ne doit jamais être traitée comme un objet ou un moyen', 28],
      ['date', 'Liberté de recourir à l’IVG inscrite dans la Constitution', '8 mars 2024', 29],
      ['date', 'Loi Veil dépénalisant l’avortement', '17 janvier 1975', 46],
      ['date', 'Loi Neuwirth autorisant la pilule contraceptive', '1967', 46],
      ['date', 'Loi de bioéthique ouvrant la PMA à toutes les femmes', '2 août 2021', 29],
      ['principe', 'Gestation pour autrui (GPA)', 'Interdite en France : c’est un délit', 29],
      ['principe', 'Excision, mutilations, stérilisation forcée', 'Interdites et sanctionnées', 29],
    ],
  }),
  chapter({
    id: 'dd-justice',
    theme: 'dd',
    title: 'Sûreté, justice, droits politiques et environnement',
    pages: [29, 31],
    intro:
      'Personne ne peut être arrêté sans raison légale. Chacun a droit à un procès équitable. Les citoyens disposent aussi de droits politiques : voter, se réunir, manifester, s’associer.',
    illustration: 'justice',
    sections: [
      {
        title: 'Le droit à la sûreté',
        p: [29],
        points: [
          'Il protège contre toute arrestation, détention ou sanction arbitraire. Toute privation de liberté est contrôlée par un juge.',
          'Police et gendarmerie maintiennent l’ordre, enquêtent, préviennent et assistent.',
          'En cas d’arrestation ou de garde à vue : la personne est informée des motifs et de ses droits — garder le silence, être assistée par un avocat, prévenir un proche.',
        ],
      },
      {
        title: 'Le droit à la justice',
        p: [30],
        points: [
          'Procès équitable, juges indépendants et impartiaux, droit d’être entendu, de se défendre et d’avoir un avocat.',
          'Présomption d’innocence tant qu’il n’y a pas de condamnation définitive. Les peines sont prévues par la loi et proportionnées.',
          'Aide juridictionnelle : l’État paie tout ou partie de l’avocat des personnes aux revenus modestes.',
          'Défenseur des droits (créé en 2011) : autorité indépendante qui aide en cas de litige avec une administration, de discrimination ou d’atteinte aux droits.',
          'Maisons de justice et du droit : conseils juridiques gratuits.',
        ],
      },
      {
        title: 'Les droits politiques',
        p: [30, 31],
        points: [
          'Droit de vote et d’être candidat : fondements de la démocratie représentative.',
          'Liberté de réunion : se rassembler pacifiquement. Le maire ou le préfet peut la restreindre en cas de risque de troubles, sous le contrôle du juge.',
          'Liberté de manifester : une manifestation doit être déclarée à l’administration (parcours, organisateurs).',
          'Liberté d’association : loi du 1er juillet 1901. Une association qui ne respecte pas les principes républicains peut être dissoute.',
        ],
      },
      {
        title: 'Les droits environnementaux',
        p: [31],
        points: [
          'Chacun a le droit de vivre dans un environnement équilibré et respectueux de la santé (Charte de l’environnement de 2004, intégrée à la Constitution).',
        ],
      },
    ],
    retenir: [
      ['definition', 'Droit à la sûreté', 'Protection contre toute arrestation ou détention arbitraire', 29],
      ['principe', 'Droits en garde à vue', 'Être informé, garder le silence, être assisté d’un avocat, prévenir un proche', 29],
      ['definition', 'Présomption d’innocence', 'Toute personne est innocente tant qu’elle n’a pas été définitivement condamnée', 30],
      ['institution', 'Aide juridictionnelle', 'Prise en charge par l’État des frais d’avocat des personnes aux faibles revenus', 30],
      ['institution', 'Défenseur des droits (2011)', 'Autorité indépendante : litiges avec l’administration, discriminations, atteintes aux droits', 30],
      ['institution', 'Maisons de justice et du droit', 'Conseils juridiques gratuits', 30],
      ['date', 'Loi sur la liberté d’association', '1er juillet 1901', 31],
      ['principe', 'Manifestation', 'Doit être déclarée à l’administration (parcours, organisateurs)', 31],
      ['date', 'Charte de l’environnement', '2004', 31],
    ],
  }),
  chapter({
    id: 'dd-lois',
    theme: 'dd',
    title: 'Respecter les lois et les institutions',
    pages: [32, 33],
    intro:
      'Toute personne vivant en France doit respecter les lois. Le juge sanctionne les infractions, classées en trois catégories selon leur gravité.',
    illustration: 'infractions',
    sections: [
      {
        title: 'Les trois catégories d’infractions',
        p: [32, 33],
        points: [
          'Contraventions (les moins graves) : excès de vitesse, tapage nocturne… Amende obligatoire, pas de prison. Jugées par le tribunal de police.',
          'Délits : vol, fraude fiscale, harcèlement moral, agression sexuelle, homicide involontaire… Amende de 3 750 € ou plus et jusqu’à 10 ans de prison. Jugés par le tribunal correctionnel.',
          'Crimes (les plus graves) : braquage, viol, meurtre, assassinat, terrorisme… Réclusion criminelle jusqu’à la perpétuité. Jugés par la cour d’assises ou la cour criminelle.',
          'Certaines condamnations graves (viol, agression sexuelle…) peuvent priver la personne de ses droits civiques et politiques pendant plusieurs années : elle ne peut plus voter ni être candidate.',
        ],
      },
      {
        title: 'Le respect des institutions',
        p: [33],
        points: [
          'Respecter l’autorité de l’État, des collectivités et de la justice : agents publics, élus, juges.',
          'Les violences contre des personnes chargées d’une mission de service public (policiers, juges, enseignants…) sont plus sévèrement punies. L’outrage est sanctionné (article 433-5 du Code pénal).',
          'Refuser d’obéir à un ordre d’un policier ou d’un gendarme est un délit.',
          'L’outrage au drapeau ou à l’hymne national est puni.',
          'Les décisions de justice doivent être respectées par tous.',
        ],
      },
    ],
    retenir: [
      ['definition', 'Contravention', 'Infraction la moins grave (ex. excès de vitesse) : amende, tribunal de police', 32, undefined, 'infractions'],
      ['definition', 'Délit', 'Infraction intermédiaire (ex. vol) : jusqu’à 10 ans de prison, tribunal correctionnel', 32, undefined, 'infractions'],
      ['definition', 'Crime', 'Infraction la plus grave (ex. meurtre, viol) : jusqu’à la perpétuité, cour d’assises ou cour criminelle', 33, undefined, 'infractions'],
      ['chiffre', 'Amende minimale pour un délit', '3 750 €', 32],
      ['chiffre', 'Prison maximale pour un délit', '10 ans', 32],
      ['principe', 'Refuser d’obéir à un policier ou un gendarme', 'C’est un délit', 33],
      ['principe', 'Outrage au drapeau ou à l’hymne', 'Puni par le Code pénal', 33],
      ['principe', 'Privation des droits civiques', 'Peut suivre une condamnation grave : plus de vote ni de candidature pendant plusieurs années', 33],
    ],
  }),
  chapter({
    id: 'dd-devoirs',
    theme: 'dd',
    title: 'Les devoirs du citoyen',
    pages: [34, 36],
    intro:
      'Les droits s’accompagnent de devoirs : partager les valeurs de la République, participer à la vie démocratique, payer ses impôts, défendre le pays, protéger l’environnement, éduquer ses enfants, aider les autres.',
    illustration: 'devoirs',
    sections: [
      {
        title: 'Valeurs et vie démocratique',
        p: [34],
        points: [
          'Être Français, c’est partager et respecter au quotidien la liberté, l’égalité et la fraternité.',
          'Voter n’est pas obligatoire mais c’est un devoir civique qui donne leur légitimité aux élus.',
          'Les résultats des élections s’imposent à tous, quelles que soient ses opinions.',
        ],
      },
      {
        title: 'Contribuer aux charges publiques',
        p: [34],
        points: [
          'Article 13 de la DDHC : une contribution commune est indispensable, répartie selon les moyens de chacun.',
          'Tous les résidents (pas seulement les Français) financent les services publics : transports, éducation, santé, sécurité…',
          'Chaque année, toute personne majeure résidant en France (et qui n’est plus rattachée au foyer fiscal de ses parents) doit déclarer tous ses revenus et payer ses impôts. Une fausse déclaration est sanctionnée.',
        ],
      },
      {
        title: 'Défendre la patrie',
        p: [35],
        points: [
          'La défense repose sur une armée de métier et la dissuasion nucléaire. Le service militaire obligatoire n’existe plus depuis 1997.',
          'Dès 16 ans, les jeunes Français se font recenser à la mairie et participent à la Journée Défense et Citoyenneté (JDC).',
          'Depuis le 1er janvier 2026 : service militaire volontaire (SMV) de 8 mois, pour les 18-25 ans, français ou étrangers, exclus du marché de l’emploi.',
          'Réserves : militaire, police, citoyenne, sanitaire. En cas de crise ou de guerre, tout citoyen peut être appelé à défendre le pays.',
        ],
      },
      {
        title: 'Environnement, éducation, solidarité',
        p: [35, 36],
        points: [
          'Article 2 de la Charte de l’environnement : « Toute personne a le devoir de prendre part à la préservation et à l’amélioration de l’environnement. »',
          'Scolarité obligatoire de 3 à 16 ans : les parents qui ne la respectent pas s’exposent à des poursuites.',
          'Les parents transmettent les valeurs de la République ; les parents étrangers s’engagent aussi à le faire et à accompagner l’apprentissage du français (loi du 26 janvier 2024).',
          'Assistance à personne en danger : chacun doit porter secours s’il peut le faire sans danger pour lui. La non-assistance à personne en danger est un délit.',
        ],
      },
    ],
    retenir: [
      ['principe', 'Payer ses impôts', 'Devoir constitutionnel (article 13 de la DDHC) pour tous les résidents, selon leurs moyens', 34],
      ['principe', 'Déclaration de revenus', 'Obligatoire chaque année pour toute personne majeure résidant en France', 34],
      ['date', 'Fin du service militaire obligatoire', '1997', 35],
      ['institution', 'Journée Défense et Citoyenneté (JDC)', 'Après le recensement à la mairie dès 16 ans', 35],
      ['date', 'Service militaire volontaire (8 mois, 18-25 ans)', '1er janvier 2026', 35],
      ['principe', 'Article 2 de la Charte de l’environnement', 'Chacun doit participer à la préservation de l’environnement', 35],
      ['chiffre', 'Scolarité obligatoire', 'De 3 à 16 ans', 36],
      ['definition', 'Non-assistance à personne en danger', 'Ne pas porter secours alors qu’on le pouvait sans danger : c’est un délit', 36],
      ['principe', 'Jury d’assises', 'Devoir réservé aux citoyens français (Charte des droits et devoirs du citoyen)', 80],
    ],
  }),
];

import { chapter } from './helpers';

export const PVR_CHAPTERS = [
  chapter({
    id: 'pvr-devise',
    theme: 'pvr',
    title: 'La devise : Liberté, Égalité, Fraternité',
    pages: [6, 7],
    intro:
      'La devise « Liberté, Égalité, Fraternité » résume les valeurs qui fondent la République. On la voit sur la façade des bâtiments publics (mairies, préfectures…).',
    illustration: 'devise',
    sections: [
      {
        title: 'Liberté',
        p: [6],
        points: [
          'Chacun est libre de ses choix, de ses opinions, de sa façon de penser, de s’exprimer et de vivre.',
          'La Déclaration des droits de l’homme et du citoyen (DDHC) de 1789, article 4 : « la liberté consiste à pouvoir faire tout ce qui ne nuit pas à autrui ».',
          'Autrement dit : on peut faire tout ce qui ne gêne pas les autres, dans le cadre fixé par la loi.',
          'Les libertés sont les mêmes pour tous les citoyens, dans le respect des lois.',
        ],
      },
      {
        title: 'Égalité',
        p: [6, 7],
        points: [
          'L’égalité est un principe fondamental (article 1er de la Constitution de 1958).',
          'Tous les citoyens ont les mêmes droits, quels que soient leur sexe, leur origine, leur religion, leurs opinions ou leur orientation sexuelle.',
          'L’égalité entre les femmes et les hommes est inscrite dans le préambule de la Constitution depuis 1946 : elle s’applique au travail, à la santé, à l’éducation…',
          'Une discrimination = traiter une personne moins bien qu’une autre, dans une situation comparable, à cause de son origine, son sexe, son âge, sa religion, son apparence… Les discriminations sont punies par la loi.',
          'L’État lutte contre le sexisme, le racisme, l’antisémitisme (haine dirigée contre les Juifs), la discrimination religieuse et la haine anti-LGBT+.',
        ],
        tip: 'Au travail, toute décision d’un employeur (embauche, promotion…) doit reposer sur des raisons professionnelles, jamais personnelles.',
      },
      {
        title: 'Fraternité',
        p: [7],
        points: [
          'La fraternité, c’est voir en l’autre un semblable malgré les différences. Elle est civique : elle ne dépend ni de l’origine ni de la religion.',
          'Elle se traduit par la solidarité collective : la Nation protège chacun (exemple : la Sécurité sociale) ; payer ses impôts finance les services publics pour tous ; chaque citoyen participe à la défense du pays si nécessaire.',
          'Elle se traduit aussi par la solidarité entre générations : en cotisant, les salariés financent les retraites.',
          'S’engager dans une association ou participer à une collecte humanitaire, c’est mettre en œuvre la fraternité.',
          'La fraternité contribue à réduire les inégalités, notamment sociales.',
        ],
      },
    ],
    retenir: [
      ['principe', 'Devise de la République', 'Liberté, Égalité, Fraternité', 6, 'Inscrite sur la façade des bâtiments publics (mairies, préfectures…).', 'devise'],
      ['definition', 'Liberté (article 4 de la DDHC)', 'Pouvoir faire tout ce qui ne nuit pas à autrui', 6, 'Les limites de la liberté sont fixées par la loi.'],
      ['definition', 'Égalité', 'Tous les citoyens ont les mêmes droits, sans distinction de sexe, d’origine, de religion, d’opinion ou d’orientation sexuelle', 6],
      ['date', 'Égalité femmes-hommes inscrite dans le préambule de la Constitution', '1946', 6],
      ['definition', 'Discrimination', 'Traiter une personne moins bien qu’une autre, dans une situation comparable, en raison de son origine, sexe, âge, religion, apparence…', 6, 'Les discriminations sont punies par la loi.'],
      ['definition', 'Antisémitisme', 'Forme de racisme et de haine dirigée contre les Juifs', 7],
      ['definition', 'Fraternité', 'Voir en l’autre un semblable malgré les différences ; elle se traduit par la solidarité', 7],
      ['principe', 'Exemples de solidarité collective', 'Sécurité sociale, impôts qui financent les services publics, défense de la Nation', 7],
      ['principe', 'Solidarité intergénérationnelle', 'Les cotisations des salariés financent les retraites', 7],
    ],
  }),
  chapter({
    id: 'pvr-symboles',
    theme: 'pvr',
    title: 'Les symboles de la République',
    pages: [8, 9],
    intro:
      'Les symboles de la France rassemblent les citoyens. On les retrouve sur les documents et les sites internet de l’administration. La Charte des droits et devoirs du citoyen (p. 79) les rappelle.',
    illustration: 'symboles',
    links: { timeline: true },
    sections: [
      {
        title: 'La fête nationale : le 14 juillet',
        p: [8, 57],
        points: [
          'Le 14 juillet 1789, le peuple de Paris prend la Bastille, une prison royale : c’est le début de la Révolution française.',
          'Le 14 juillet 1790 a lieu la Fête de la Fédération.',
          'Depuis 1880, le 14 juillet est le jour de la fête nationale ; il commémore ces deux événements.',
          'Ce jour-là : défilé militaire sur les Champs-Élysées à Paris en présence du président de la République, puis bals, concerts et feux d’artifice dans tout le pays.',
        ],
      },
      {
        title: 'L’hymne national : La Marseillaise',
        p: [8, 9],
        points: [
          'Écrite en 1792 par Rouget de Lisle.',
          'Premières paroles : « Allons enfants de la Patrie, le jour de gloire est arrivé ! »',
          'Refrain : « Aux armes, citoyens, formez vos bataillons, marchons, marchons… »',
          'Elle est étudiée par les enfants à l’école primaire.',
        ],
      },
      {
        title: 'Marianne, le drapeau, la langue, le coq',
        p: [8],
        points: [
          'Marianne est une femme portant un bonnet phrygien (symbole de la liberté). Elle représente la République. Sa statue (buste) se trouve dans toutes les mairies ; elle figure sur les documents officiels.',
          'Le drapeau tricolore bleu, blanc, rouge est né pendant la Révolution ; il est devenu le drapeau officiel en 1794 (sauf pendant la Restauration, 1814-1830).',
          'La langue officielle de la République est le français.',
          'Le coq représente la fierté, le courage et la vigilance. Il n’a pas de statut officiel dans la Constitution, mais il est largement reconnu comme symbole national (par exemple sur le maillot des équipes de France).',
        ],
        tip: 'Symboles officiels cités par la Charte des droits et devoirs du citoyen : drapeau tricolore, Marseillaise, devise, 14 juillet, Marianne, langue française. Le coq n’en fait pas partie.',
      },
      {
        title: 'Respecter les symboles',
        p: [33],
        points: [
          'Le Code pénal sanctionne l’outrage au drapeau tricolore ou à l’hymne national, notamment lors d’une manifestation publique.',
        ],
      },
    ],
    retenir: [
      ['date', 'Prise de la Bastille', '14 juillet 1789', 8, 'Début de la Révolution française.', 'bastille'],
      ['date', 'Fête de la Fédération', '14 juillet 1790', 8],
      ['date', 'Le 14 juillet devient fête nationale', '1880', 8],
      ['date', 'Écriture de La Marseillaise', '1792', 8, 'Par Rouget de Lisle.', 'marseillaise'],
      ['personnage', 'Rouget de Lisle', 'Auteur de La Marseillaise (1792)', 55, 'Officier du génie et écrivain.'],
      ['principe', 'Hymne national', 'La Marseillaise', 8, '« Allons enfants de la Patrie, le jour de gloire est arrivé ! »', 'marseillaise'],
      ['principe', 'Marianne', 'Femme portant un bonnet phrygien, symbole de la République', 8, 'Présente dans toutes les mairies et sur les documents officiels.', 'marianne'],
      ['definition', 'Bonnet phrygien', 'Symbole de la liberté', 8, undefined, 'marianne'],
      ['date', 'Drapeau tricolore devenu officiel', '1794', 8, 'Bleu, blanc, rouge — sauf sous la Restauration (1814-1830).', 'drapeau'],
      ['principe', 'Langue de la République', 'Le français', 8],
      ['principe', 'Le coq', 'Symbole de fierté, courage et vigilance — sans statut officiel', 8, 'On le voit sur les maillots des équipes de France.'],
    ],
  }),
  chapter({
    id: 'pvr-principes',
    theme: 'pvr',
    title: 'Une République indivisible, laïque, démocratique et sociale',
    pages: [10, 14],
    intro:
      'Article 1er de la Constitution du 4 octobre 1958 : « La France est une République indivisible, laïque, démocratique et sociale ». La Constitution est le texte le plus important : elle est au-dessus de toutes les lois.',
    illustration: 'constitution',
    links: { schema: 'pouvoirs' },
    sections: [
      {
        title: 'La Constitution',
        p: [10],
        points: [
          'C’est l’acte fondateur de l’État : l’ensemble des règles fondamentales qui organisent le pays.',
          'Dans un État de droit, elle est tout en haut de la hiérarchie des normes, au-dessus des lois.',
          'Elle fixe les droits et libertés des citoyens et explique comment les pouvoirs (gouvernement, Parlement, tribunaux) sont partagés.',
        ],
      },
      {
        title: 'Indivisible',
        p: [10],
        points: [
          'Aucun individu ni aucun groupe ne peut décider à la place de l’ensemble des Français.',
          'Partout (métropole et outre-mer), les mêmes lois, les mêmes droits et les mêmes devoirs s’appliquent : c’est l’unité de la République.',
          'Une seule langue officielle : le français.',
        ],
      },
      {
        title: 'Démocratique',
        p: [14],
        points: [
          'La souveraineté nationale (le pouvoir) appartient au peuple (article 3 de la Constitution), qui l’exerce par ses représentants élus et par le référendum.',
          'Le président, les parlementaires, les maires, les élus des régions, départements et communes sont élus au suffrage universel direct ou indirect.',
          'Suffrage direct : les citoyens votent eux-mêmes pour leurs représentants. Suffrage indirect : des élus élisent à leur tour des représentants (ex. : les sénateurs).',
          'Peuvent voter et être candidats : tous les citoyens, femmes et hommes, d’au moins 18 ans, qui ont leurs droits civils et politiques.',
        ],
      },
      {
        title: 'Sociale',
        p: [14],
        points: [
          'Conséquence de l’égalité (« Les hommes naissent et demeurent libres et égaux en droits », DDHC art. 1er).',
          'L’État favorise l’égalité des chances et aide les plus fragiles : école gratuite, logement social, emploi (RSA, aide au retour à l’emploi), santé (Sécurité sociale).',
        ],
      },
    ],
    retenir: [
      ['principe', 'Article 1er de la Constitution', 'La France est une République indivisible, laïque, démocratique et sociale', 10],
      ['date', 'Constitution de la Ve République', '4 octobre 1958', 10, 'Adoptée par référendum le 28 septembre 1958.'],
      ['definition', 'Constitution', 'Texte fondateur de l’État, au sommet de la hiérarchie des normes (au-dessus des lois)', 10],
      ['definition', 'République indivisible', 'Les mêmes lois, droits et devoirs pour tous, partout, en métropole comme en outre-mer', 10],
      ['principe', 'Souveraineté nationale (article 3)', 'Elle appartient au peuple, qui l’exerce par ses représentants et par le référendum', 14],
      ['definition', 'Suffrage universel direct', 'Les citoyens votent directement pour leurs représentants', 14],
      ['definition', 'Suffrage universel indirect', 'Des élus choisis par les citoyens élisent à leur tour les représentants', 14],
      ['principe', 'République sociale', 'L’État aide les plus fragiles : école gratuite, logement social, emploi, Sécurité sociale', 14],
    ],
  }),
  chapter({
    id: 'pvr-laicite',
    theme: 'pvr',
    title: 'La laïcité',
    pages: [10, 13],
    intro:
      'La laïcité est un principe essentiel de la République, de valeur constitutionnelle. Elle garantit la liberté de conscience et impose la neutralité de l’État. Elle est célébrée le 9 décembre.',
    illustration: 'laicite',
    sections: [
      {
        title: 'Ce que garantit la laïcité',
        p: [10],
        points: [
          'La liberté de conscience : chacun est libre d’avoir une religion, de ne pas en avoir, d’en changer ou d’arrêter d’en avoir.',
          'La liberté de manifester ses croyances et de pratiquer sa religion dans le respect de l’ordre public (article 10 de la DDHC).',
          'Le libre exercice des cultes et le respect de toutes les croyances.',
          'Athée : personne qui ne croit en aucune religion. Agnostique : personne sceptique vis-à-vis de la religion.',
        ],
      },
      {
        title: 'La neutralité de l’État (loi de 1905)',
        p: [11],
        points: [
          'La loi de 1905 sépare les Églises et l’État. La loi est la même pour tous, quelle que soit la religion.',
          'L’État ne soutient aucune religion : il ne finance pas la construction d’un lieu de culte et ne paie pas de personnel religieux.',
          'Exception : l’État peut financer la restauration d’un monument religieux classé au patrimoine. L’Alsace et la Moselle ont, pour des raisons historiques, des accords particuliers avec certaines religions.',
          'L’État, les collectivités et les services publics sont neutres : chacun est traité de la même manière, quelle que soit sa religion.',
        ],
      },
      {
        title: 'Prosélytisme et blasphème',
        p: [11, 12],
        points: [
          'Le prosélytisme (vouloir convaincre quelqu’un d’adopter sa religion) est autorisé, sans violence, menace ni pression. Il est interdit dans les services publics.',
          'Distribuer des tracts religieux dans la rue est permis si l’ordre public n’est pas troublé.',
          'Le blasphème (critiquer ou insulter une religion ou une divinité) n’est pas un délit en France : c’est la liberté d’expression, y compris par la caricature.',
          'Limites de la liberté d’expression : diffamation, injures publiques, incitation à la haine ou à la discrimination, apologie du terrorisme, négationnisme (nier la Shoah).',
        ],
      },
      {
        title: 'La laïcité selon les lieux',
        p: [12, 13],
        points: [
          'Espace public (rue, parc, transports…) : chacun peut porter un signe religieux et exprimer ses convictions, dans le respect de l’ordre public. La loi du 11 octobre 2010 interdit de cacher son visage (cagoule, masque, voile intégral).',
          'Services publics : les agents (hôpital, école, mairie…) doivent être neutres et ne montrent pas leur religion au travail. Les usagers, eux, peuvent porter un signe religieux, mais ne peuvent pas exiger une adaptation du service au nom de leur religion.',
          'Entreprises privées : les salariés peuvent exprimer leur religion, sauf si cela perturbe le fonctionnement ou pour des raisons de sécurité ; le règlement intérieur peut fixer des limites justifiées.',
          'Fête religieuse : un salarié ou un agent peut demander une autorisation d’absence ; l’employeur peut refuser si ce n’est pas discriminatoire (nécessités de service, règlement intérieur).',
          'École publique : la loi du 15 mars 2004 interdit aux élèves les signes religieux ostensibles (visibles immédiatement) ; les signes discrets sont autorisés. On ne peut pas refuser un cours ou une règle au nom de sa religion. La Charte de la laïcité à l’École rappelle ces règles.',
        ],
        tip: 'Pour les mises en situation, retenez : l’agent public est neutre, l’usager est libre (dans le respect des règles du service).',
      },
    ],
    retenir: [
      ['date', 'Journée de la laïcité', '9 décembre', 10, 'Anniversaire de la loi de 1905.'],
      ['date', 'Loi de séparation des Églises et de l’État', '9 décembre 1905', 11, 'Texte fondateur de la laïcité.', 'laicite'],
      ['definition', 'Laïcité', 'Liberté de conscience pour tous + neutralité de l’État + séparation des Églises et de l’État', 10],
      ['definition', 'Liberté de conscience', 'Être libre d’avoir une religion, de ne pas en avoir ou d’en changer', 10],
      ['definition', 'Neutralité de l’État', 'L’État et les services publics traitent chacun de la même manière, quelle que soit sa religion', 11],
      ['definition', 'Athée', 'Personne qui ne croit en aucune religion', 10],
      ['definition', 'Agnostique', 'Personne sceptique vis-à-vis de la religion', 10],
      ['definition', 'Prosélytisme', 'Chercher à convaincre quelqu’un d’adopter sa religion — autorisé sans pression, interdit dans les services publics', 11],
      ['definition', 'Blasphème', 'Critiquer ou insulter une religion — ce n’est pas un délit en France', 11],
      ['date', 'Loi interdisant de dissimuler son visage dans l’espace public', '11 octobre 2010', 12],
      ['date', 'Loi sur les signes religieux ostensibles à l’école', '15 mars 2004', 13],
      ['principe', 'Agent public / usager', 'L’agent doit être neutre ; l’usager peut porter un signe religieux', 12],
      ['institution', 'Charte de la laïcité à l’École', 'Rassemble les règles de laïcité pour les élèves, les personnels et les parents', 13],
      ['principe', 'Financement public et religions', 'L’État ne finance pas la construction d’un lieu de culte mais peut restaurer un monument religieux classé', 11],
    ],
  }),
];

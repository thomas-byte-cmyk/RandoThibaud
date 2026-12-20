import type { DayDef, Obj } from './types'
import { Save } from '../save'

// Les 18 jours de l'aventure. Chaque jour : une intro (sur la carte), des missions, une conclusion.
// Format des répliques : « CODE> texte » (voir types.ts).

const atelier = (titre: string, diff: number) => ({ titre, diff })

export const DAYS: DayDef[] = [
  // ------------------------------------------------------------------ JOUR 1
  {
    n: 1,
    titre: 'L’héritage',
    intro: [
      'N> Un matin de décembre, une lettre arrive chez Thibaud et Marion. Papier épais, tampon officiel, odeur de vieux bois.',
      'Z> « Madame, Monsieur, vous êtes les héritiers du Refuge des Deux-Sapins, au-dessus de Bärgdorf. Merci de vous présenter sur place. Prévoir de bonnes chaussures. »',
      'T> Un refuge ? On n’a aucune famille à Bärgdorf.',
      'M> Moi, j’ai juste lu « refuge ». On part quand ?',
      'T> …Je prends la caisse à outils.',
    ],
    objs: [
      {
        id: 'd1.zbinden',
        zone: 'refuge',
        spot: 'arrivee',
        npc: 'zbinden',
        text: 'Retrouver Maître Zbinden devant le refuge',
        run: async (c) => {
          await c.talk(
            'Z> Ah, vous voilà ! Je vous présente… votre refuge.',
            'N> Le refuge penche. Le toit a des trous. La porte tient avec une ficelle. Une marmotte sort par une fenêtre et vous salue.',
            'M> Il a… du caractère.',
            'T> Il a surtout besoin d’un charpentier. Ça tombe bien.',
            'Z> Le testament est formel : le refuge revient à « un charpentier, et une personne capable de mettre de l’ordre dans n’importe quel dossier ». Nous avons cherché très longtemps.',
            'M> De l’ordre dans un dossier ? Je tiens le secrétariat d’une concession Mercedes. Un lundi matin, c’est pire qu’un testament.',
            'T> Mais qui a écrit ce testament ?',
            'Z> Secret professionnel. Et puis le dossier a pris l’eau en 1987. Voici les clés, et trois planches pour commencer. L’établi est à côté de la porte. Bonne chance !',
          )
          c.reward({ bois: 3 })
        },
      },
      { id: 'd1.porte', zone: 'refuge', spot: 'etabli', build: 'porte', need: ['d1.zbinden'], text: 'Réparer la porte à l’établi (Thibaud)' },
      {
        id: 'd1.grenier',
        zone: 'refuge',
        spot: 'grenier',
        who: 'marion',
        need: ['d1.porte'],
        text: 'Faire le tri dans le grenier (Marion)',
        run: async (c) => {
          await c.talk('M> Bon. Le grenier. On garde ce qui sert, on jette le reste.', 'T> On garde tout. Le bois, ça se recycle.', 'M> La fondue de 1987 aussi ?')
          await c.mini('Tri', { set: 'grenier', diff: 1 })
          await c.talk(
            'N> Sous une pile de couvertures, une poutre porte une inscription gravée au couteau : « A + R — 1923 ».',
            'M> A et R… Les anciens propriétaires ?',
            'T> En tout cas, A savait tenir un ciseau à bois. Les lettres sont parfaites.',
          )
          await c.souvenir('gravure', 'La poutre gravée', '« A + R — 1923 », gravé dans la grande poutre du grenier.')
          c.reward({ bois: 2 })
        },
      },
    ],
    outro: [
      'N> Première nuit au refuge. Le vent siffle par les trous du toit, mais la porte, elle, ferme parfaitement.',
      'T> Demain, le toit. Il me faudra du bois. Beaucoup de bois.',
      'M> Il y a une forêt juste à côté. Et des marmottes. Je les ai entendues. Elles avaient l’air… indisciplinées.',
    ],
    journal: 'Nous avons hérité d’un refuge délabré au-dessus de Bärgdorf. Maître Zbinden reste très mystérieux. La porte est réparée. Dans le grenier, une poutre gravée : « A + R — 1923 ».',
  },
  // ------------------------------------------------------------------ JOUR 2
  {
    n: 2,
    titre: 'Les marmottes de la forêt',
    intro: ['M> Debout ! La forêt nous attend. Porter des bûches, c’est du crossfit gratuit.', 'T> Il fait nuit.', 'M> Il fait jour depuis dix minutes. Échauffement, et on y va.'],
    objs: [
      { id: 'd2.bois', zone: 'foret', spot: 'marmottes', gather: { kind: 'bois', n: 3 }, text: 'Ramasser 3 fagots de bois dans la forêt' },
      {
        id: 'd2.kevin',
        zone: 'foret',
        spot: 'marmottes',
        npc: 'kevin',
        who: 'marion',
        text: 'Discuter avec la bande de marmottes (Marion)',
        run: async (c) => {
          await c.talk(
            'K> Yo. C’est notre forêt, ici. Péage : trois noisettes.',
            'M> Bonjour. On enlève la casquette quand on parle à quelqu’un qui a fait cent burpees ce matin.',
            'K> …T’es qui, toi ?',
            'M> Quelqu’un qui gère le standard d’un garage un lundi matin. Range ce téléphone.',
            'K> Les gars… on a un problème.',
            'N> Les marmottes décident de tester la patience de Marion. Toutes en même temps.',
            'M> Vous avez de l’énergie à revendre ? Parfait. WOD de vingt minutes. Et pas de triche : je compte les répétitions.',
          )
          const r = await c.mini('Surveillance', { titre: 'La bande à Kevin', diff: 1, lieu: 'prairie' })
          if (r.stars >= 3) c.ach('prof_marmottes')
          await c.talk('K> Ok, ok. Respect. Vous pouvez passer. Et si vous avez besoin de bras… on a des pattes.', 'M> Merci Kevin. Et la casquette.', 'K> (enlève sa casquette)')
          c.reward({ aide: 2 })
        },
      },
      {
        id: 'd2.meleze',
        zone: 'foret',
        spot: 'melèze',
        who: 'thibaud',
        text: 'Examiner le vieux mélèze creux (Thibaud)',
        run: async (c) => {
          await c.talk(
            'N> Dans le tronc creux d’un mélèze centenaire, une boîte en fer-blanc.',
            'T> Quelqu’un l’a calée là exprès. Et ce quelqu’un savait travailler le bois : regarde ces chevilles.',
            'N> À l’intérieur, un morceau de plan très ancien. Une signature : « Anselme ».',
            'M> A comme Anselme !',
          )
          await c.souvenir('plan1', 'Fragment de plan n°1', 'Un morceau de plan signé « Anselme ». On y devine un escalier.', 'plan')
        },
      },
      { id: 'd2.toit1', zone: 'refuge', spot: 'etabli', build: 'toit1', need: ['d2.bois'], text: 'Rafistoler le toit à l’établi' },
    ],
    outro: [
      'T> Le toit ne fuit presque plus.',
      'M> « Presque » ?',
      'T> Les gouttes tombent dans la casserole. C’est maîtrisé.',
      'M> Demain, on descend au village. Il nous faut des vitres, des bras… et des réponses.',
    ],
    journal: 'La forêt des mélèzes regorge de bois. Kevin et sa bande de marmottes ont compris qui commandait. Dans un mélèze creux : un morceau de plan signé « Anselme ». Le toit est rafistolé.',
  },
  // ------------------------------------------------------------------ JOUR 3
  {
    n: 3,
    titre: 'Bärgdorf',
    intro: ['N> Bärgdorf : 312 habitants, une boulangerie, une église, une mairie, et une opinion sur absolument tout.', 'M> Il nous faut un permis pour les fenêtres. Et des gens pour porter les vitres.', 'T> Et des croissants.'],
    objs: [
      {
        id: 'd3.rosli',
        zone: 'village',
        spot: 'boulangerie',
        npc: 'rosli',
        text: 'Faire connaissance avec Mme Rösli, la boulangère',
        run: async (c) => {
          await c.talk(
            'RO> C’est vous, les nouveaux du refuge ! Tout le village en parle. Tenez, des croissants.',
            'T> Tout le monde est au courant de tout, ici ?',
            'RO> Ici, on sait que vous êtes arrivés avant que vous le sachiez vous-mêmes. Le refuge… ma grand-mère y montait le dimanche. C’était le plus bel endroit de la vallée.',
            'M> Il le redeviendra.',
            'RO> Alors il vous faudra de l’aide. Je vais en parler autour de moi.',
          )
          c.reward({ aide: 2 })
        },
      },
      {
        id: 'd3.gaston',
        zone: 'village',
        spot: 'place',
        npc: 'gaston',
        text: 'Écouter Gaston (à vos risques et périls)',
        run: async (c) => {
          await c.talk(
            'G> Vous rénovez le refuge ? Petit conseil : pour un toit étanche, peignez-le en bleu. La pluie croit que c’est le ciel et tombe à côté.',
            'T> …',
            'M> Merci Gaston. On va… y réfléchir.',
            'G> Et si vous avez des questions, je suis toujours là. Tous les jours. J’ai un conseil pour chaque situation.',
          )
          Save.collect('gaston.0')
          Save.get().stats.gaston++
          Save.changed()
        },
      },
      {
        id: 'd3.permis',
        zone: 'village',
        spot: 'mairie',
        npc: 'zbinden',
        who: 'marion',
        text: 'Obtenir le permis de rénover à la mairie (Marion)',
        run: async (c) => {
          await c.talk(
            'Z> Pour rénover, il vous faut le formulaire B-12. Et le B-12 bis. Et l’attestation de non-avalanche.',
            'M> Donnez-moi tout ça. Le secrétariat, c’est mon métier. Aucun formulaire ne me fait peur. Même le B-12 bis.',
          )
          await c.mini('Tri', { set: 'admin', diff: 1 })
          await c.talk('Z> Impressionnant. Le permis est accordé. Et les villageois proposent de monter vos vitres au refuge.')
          c.reward({ aide: 2 })
        },
      },
      { id: 'd3.fenetres', zone: 'refuge', spot: 'etabli', build: 'fenetres', need: ['d3.permis'], text: 'Poser les fenêtres à l’établi' },
    ],
    outro: [
      'M> Gaston m’a conseillé de rentrer à reculons, « pour voir d’où on vient ».',
      'T> Et ?',
      'M> Je suis tombée dans la fontaine.',
      'T> Je propose qu’on note ses conseils. Pour la science.',
    ],
    journal: 'Bärgdorf nous a adoptés : Mme Rösli et ses croissants, Gaston et ses conseils (à ne jamais suivre), Maître Zbinden et ses formulaires. Les fenêtres sont posées, avec l’aide du village.',
  },
  // ------------------------------------------------------------------ JOUR 4
  {
    n: 4,
    titre: 'Monsieur Bernard',
    intro: [
      'T> Pour la cheminée, il faut de la pierre. De la belle pierre plate.',
      'M> Le lac de l’Alpette en est plein, d’après Rösli.',
      'T> Et d’après Gaston ?',
      'M> D’après Gaston, il faut d’abord demander la permission au lac.',
    ],
    objs: [
      {
        id: 'd4.bernard',
        zone: 'lac',
        spot: 'bernard',
        npc: 'bernard',
        text: 'Passer le bouquetin qui bloque le chemin',
        run: async (c) => {
          await c.talk('B> …', 'T> Excusez-moi, on voudrait passer.', 'B> …')
          for (;;) {
            const k = await c.choose('marion', 'Comment faire bouger ce bouquetin ?', ['Lui demander poliment', 'Lui offrir un croissant', 'Le regard « secrétariat, lundi 8 h »'])
            if (k === 0) await c.talk('T> Monsieur le bouquetin, auriez-vous l’amabilité de…', 'B> (mâche lentement, sans bouger d’un millimètre)', 'T> Il a dit non. Je crois.')
            else if (k === 1) await c.talk('B> (mange le croissant)', 'B> (ne bouge pas)', 'M> Il a pris le croissant. Et il reste. Typique.')
            else break
          }
          await c.talk(
            'M> (regard noir) Monsieur. On se pousse. Maintenant.',
            'B> …',
            'N> Le bouquetin se pousse. Avec une dignité infinie.',
            'T> Comment tu fais ça ?',
            'M> Des années d’accueil client. Les bouquetins, c’est comme les clients pressés.',
            'N> Sur son collier, une plaque gravée : « Monsieur Bernard ». Il appartient à quelqu’un ? Ou c’est l’inverse ?',
          )
          Save.get().stats.bernard++
          Save.changed()
        },
      },
      { id: 'd4.pierre', zone: 'lac', spot: 'rive', gather: { kind: 'pierre', n: 3 }, need: ['d4.bernard'], text: 'Ramasser 3 pierres plates au bord du lac' },
      {
        id: 'd4.cascade',
        zone: 'lac',
        spot: 'cascade',
        who: 'thibaud',
        need: ['d4.bernard'],
        text: 'Regarder derrière la cascade (Thibaud)',
        run: async (c) => {
          await c.talk(
            'N> Derrière le rideau d’eau, une cavité. Une boîte en bois, parfaitement sèche.',
            'T> Encore une boîte d’Anselme. Mêmes chevilles, même bois de mélèze.',
            'N> À l’intérieur : un deuxième morceau de plan… et une paire de jumelles en laiton.',
            'M> Parfait pour photographier les panoramas ! Il y a des longues-vues un peu partout dans la vallée.',
          )
          await c.souvenir('plan2', 'Fragment de plan n°2', 'Le deuxième morceau : on y voit une grande pièce voûtée, sous terre.', 'plan')
          await c.item('jumelles', 'Les jumelles d’Anselme', 'Pour admirer les panoramas. Cherchez les longues-vues dans chaque zone.')
        },
      },
      { id: 'd4.cheminee', zone: 'refuge', spot: 'etabli', build: 'cheminee', need: ['d4.pierre'], text: 'Construire la cheminée à l’établi' },
    ],
    outro: ['T> Trois pierres de vingt kilos, aller-retour. Le coach de la salle serait fier.', 'N> Premier feu dans la cheminée depuis 1987.', 'M> Ça sent le bois, la soupe et l’aventure.', 'T> Ça sent surtout le pull qui sèche.'],
    journal: 'Rencontre avec Monsieur Bernard, bouquetin, qui a un collier et aucun sens du partage. Derrière la cascade : un deuxième morceau de plan et des jumelles. La cheminée fume enfin.',
  },
  // ------------------------------------------------------------------ JOUR 5
  {
    n: 5,
    titre: 'La vieille scierie',
    intro: [
      'T> Pour un vrai toit, il me faut des planches sciées. Pas des branches.',
      'M> Rösli parle d’une vieille scierie. Le propriétaire s’appelle Fritz. « Sonnez fort, et n’insistez pas s’il grogne. »',
      'T> Il grogne ?',
      'M> On verra bien.',
    ],
    objs: [
      {
        id: 'd5.fritz',
        zone: 'scierie',
        spot: 'fritz',
        npc: 'fritz',
        text: 'Rencontrer Fritz, le scieur',
        run: async (c) => {
          await c.talk(
            'F> On n’achète rien, on ne vend rien, on ne signe rien.',
            'T> Bonjour. Je suis charpentier.',
            'F> …Charpentier comment ?',
            'T> Tenon-mortaise, queue d’aronde, chevilles en chêne.',
            'F> (long silence) Entrez. Mais la grande roue est cassée depuis 1987. Plus rien ne tourne, ici. Même pas moi.',
          )
        },
      },
      {
        id: 'd5.roue',
        zone: 'scierie',
        spot: 'roue',
        who: 'thibaud',
        need: ['d5.fritz'],
        text: 'Réparer la roue de la scierie (Thibaud)',
        run: async (c) => {
          await c.mini('Atelier', atelier('La roue de la scierie', 2))
          await c.hammer()
          await c.talk(
            'N> La grande roue grince… puis tourne. L’eau chante, la scie siffle.',
            'F> Elle tourne. ELLE TOURNE ! (s’éclaircit la gorge) Bon. Ce n’est pas mal.',
            'F> Prenez ces planches. Et ça : ma salopette de charpentier, quand j’avais votre âge. Elle a plus d’histoires que moi.',
          )
          c.reward({ bois: 6 })
          await c.outfits(['salopette'])
        },
      },
      {
        id: 'd5.plans',
        zone: 'scierie',
        spot: 'plans',
        npc: 'fritz',
        need: ['d5.roue'],
        text: 'Reconstituer le vieux plan de Fritz',
        run: async (c) => {
          await c.talk('F> Puisque vous êtes du métier… j’ai ce plan depuis toujours. Déchiré. Il vient du refuge.')
          await c.mini('Plans', { plan: 'facade', diff: 1 })
          await c.talk(
            'N> C’est le plan de la façade du refuge. Signé : « Anselme Brügger, charpentier, 1923 ».',
            'N> Dans un coin, une note : « Pour Rosa, secrétaire de la commune de Bärgdorf, qui range toute la vallée dans un seul classeur. »',
            'M> Rosa ! R ! Un charpentier et une secrétaire !',
            'T> Comme… nous.',
            'F> Le vieil Anselme ? Mon père m’en parlait. Il a construit la moitié de la vallée. Et il cachait toujours des choses dans ses murs.',
          )
          await c.souvenir('plan_facade', 'Le plan de la façade', 'Signé « Anselme Brügger, charpentier, 1923 ». Pour Rosa, secrétaire de la commune.', 'plan')
        },
      },
      { id: 'd5.toit2', zone: 'refuge', spot: 'etabli', build: 'toit2', need: ['d5.roue'], text: 'Poser le vrai toit à l’établi' },
    ],
    outro: [
      'M> Anselme et Rosa. Un charpentier et une secrétaire.',
      'T> Le testament cherchait des gens comme nous. Ce n’est pas un hasard.',
      'M> Alors il faut découvrir qui a écrit ce testament. Et pourquoi.',
    ],
    journal: 'Fritz grogne beaucoup mais il a un cœur (en chêne massif). La roue de la scierie tourne à nouveau. Le plan de la façade révèle les noms : Anselme Brügger, charpentier, et Rosa, secrétaire de la commune. Comme nous.',
  },
  // ------------------------------------------------------------------ JOUR 6
  {
    n: 6,
    titre: 'La tempête',
    intro: ['N> Le ciel est devenu violet. Le vent fait claquer les volets… qui n’existent pas encore.', 'T> On reste au refuge aujourd’hui.', 'M> On a de la visite, regarde.'],
    objs: [
      {
        id: 'd6.lina',
        zone: 'refuge',
        spot: 'arrivee',
        npc: 'lina',
        text: 'Accueillir la randonneuse trempée',
        run: async (c) => {
          await c.talk(
            'L> Salut ! Lina, guide de montagne. Je descends du col : une énorme tempête arrive.',
            'T> On a un toit. Tout neuf.',
            'L> Alors je reste ici avec vous, si ça ne vous dérange pas. Et je pense que vous allez avoir d’autres visiteurs…',
          )
        },
      },
      {
        id: 'd6.abri',
        zone: 'refuge',
        spot: 'porte',
        who: 'marion',
        need: ['d6.lina'],
        text: 'Gérer les marmottes réfugiées (Marion)',
        run: async (c) => {
          await c.talk('N> Quarante marmottes frappent à la porte. Kevin en tête.', 'K> Yo. C’est la tempête. On peut squatter ?', 'M> Une condition : le règlement intérieur. Et un échauffement.', 'K> Le quoi ?')
          const r = await c.mini('Surveillance', { titre: 'Règlement intérieur', diff: 2, lieu: 'refuge' })
          if (r.stars >= 3) c.ach('prof_marmottes')
          await c.talk('L> C’est incroyable. Elles dorment en rang, par ordre de taille.', 'M> Le secret, c’est la constance.')
          c.reward({ aide: 2 })
        },
      },
      {
        id: 'd6.photo',
        zone: 'refuge',
        spot: 'grenier',
        who: 'thibaud',
        need: ['d6.abri'],
        text: 'Vérifier le grenier après la tempête (Thibaud)',
        run: async (c) => {
          await c.talk('N> Une planche du mur s’est décrochée. Derrière, un cadre poussiéreux.')
          await c.souvenir('photo', 'La photo de 1923', 'Un homme moustachu avec un rabot, une femme qui rit, devant le refuge tout neuf. Au dos : « Rosa & Anselme, inauguration, été 1923 ».', 'photo_ra')
          await c.talk('M> Ils ont l’air tellement heureux.', 'T> Regarde la porte, derrière eux. C’est celle que j’ai réparée. Exactement la même.')
        },
      },
      { id: 'd6.volets', zone: 'refuge', spot: 'etabli', build: 'volets', need: ['d6.lina'], text: 'Fabriquer des volets à l’établi' },
    ],
    outro: [
      'L> La tempête est passée, et votre refuge a tenu. Vous savez, au-dessus du col, il y a un sommet sans nom. Les anciens disent que le refuge en garde le secret.',
      'M> Un sommet secret ?',
      'L> Pour monter là-haut, il faut du matériel. Ueli, à la station de ski, pourra vous aider. Enfin… s’il arrête de parler de lui.',
    ],
    journal: 'Une tempête, quarante marmottes, une guide de montagne (Lina) et une nuit mémorable. Derrière une planche : la photo de Rosa et Anselme, en 1923, devant notre porte. Lina parle d’un sommet sans nom.',
  },
  // ------------------------------------------------------------------ JOUR 7
  {
    n: 7,
    titre: 'Ueli, légende autoproclamée',
    intro: ['M> La station du Grand-Ueli. Elle s’appelle comme ça depuis quand ?', 'T> Depuis qu’Ueli l’a renommée lui-même, d’après Rösli.'],
    objs: [
      {
        id: 'd7.ueli',
        zone: 'station',
        spot: 'ueli',
        npc: 'ueli',
        text: 'Rencontrer Ueli, à la station',
        run: async (c) => {
          await c.talk(
            'U> Bienvenue ! Ueli. Meilleur skieur des Alpes. Onze fois vainqueur de la Coupe Ueli.',
            'T> Qui organise la Coupe Ueli ?',
            'U> Moi.',
            'M> Et qui y participe ?',
            'U> …Moi. Mais le niveau est très relevé ! Vous voulez des skis ? Prenez ceux-là, millésime 1974. Et ces tenues assorties : le style, c’est la moitié de la descente.',
          )
          await c.item('skis', 'Skis de 1974', 'Des skis en bois et métal, avec des fixations « qui ont fait leurs preuves ».')
          await c.outfits(['ski74', 'ski_m'])
        },
      },
      {
        id: 'd7.course',
        zone: 'station',
        spot: 'depart',
        need: ['d7.ueli'],
        text: 'Faire la course contre Ueli',
        run: async (c) => {
          await c.talk('U> Petite descente amicale ? Le perdant paie la fondue.', 'M> Amicale, hein.')
          const r = await c.mini('Ski', { titre: 'Course contre Ueli', diff: 1, rival: true })
          if (r.data?.won) {
            c.ach('ueli_bat')
            await c.talk('U> Vous avez… gagné ? C’est le vent. Le vent de face. Uniquement pour moi.', 'T> Bien sûr, Ueli.')
          } else await c.talk('U> Ha ! Ne soyez pas tristes : personne ne bat Ueli. Même pas Ueli, certains jours.')
          c.reward({ pierre: 2, aide: 1 })
        },
      },
      { id: 'd7.terrasse', zone: 'refuge', spot: 'etabli', build: 'terrasse', need: ['d7.ueli'], text: 'Construire la terrasse (pour les fans d’Ueli)' },
    ],
    outro: [
      'U> Au fait… votre refuge. J’en étais le gardien. Jusqu’en 1987.',
      'T> 1987 ! Tout s’est arrêté en 1987 !',
      'U> Hein ? Ah, il se fait tard. Je dois cirer mes skis. Les deux paires. À plus !',
      'M> Il nous cache quelque chose.',
    ],
    journal: 'Ueli, « meilleur skieur des Alpes » (d’après Ueli), nous a prêté des skis de 1974. Il était le gardien du refuge jusqu’en 1987… et il change de sujet très vite. La terrasse est prête.',
  },
  // ------------------------------------------------------------------ JOUR 8
  {
    n: 8,
    titre: 'Plus haut !',
    intro: [
      'L> (au téléphone) Si vous voulez monter en haute montagne, il vous faut des raquettes. Thibaud, tu sais faire des raquettes ?',
      'T> Je sais tout faire en bois.',
      'M> C’est vrai. Il a fabriqué une boîte en bois pour ranger ses sabots en bois.',
    ],
    objs: [
      {
        id: 'd8.raquettes',
        zone: 'refuge',
        spot: 'atelier',
        who: 'thibaud',
        text: 'Fabriquer des raquettes à neige (Thibaud)',
        run: async (c) => {
          await c.mini('Atelier', atelier('Raquettes en frêne', 2))
          await c.item('raquettes', 'Raquettes en frêne', 'Cintrées à la vapeur, laçées au cuir. On ne s’enfonce plus dans la neige profonde.')
          await c.talk('M> Et moi, je sors ma tenue de crossfit. Là-haut, ce sera un WOD géant.', 'T> Tu as pris ta corde à sauter ?', 'M> J’ai pris deux cordes à sauter.')
          await c.outfits(['crossfit_m'])
        },
      },
      {
        id: 'd8.lina',
        zone: 'haute',
        spot: 'lina',
        npc: 'lina',
        need: ['d8.raquettes'],
        text: 'Rejoindre Lina en haute montagne',
        run: async (c) => {
          await c.talk(
            'L> Vous êtes venus ! Avec des raquettes en bois massif. Évidemment.',
            'T> Frêne, cintré à la vapeur.',
            'L> Écoutez : au col, il y a un vieux cairn. On raconte qu’Anselme y laissait des messages pour Rosa.',
            'M> On y va !',
          )
        },
      },
      {
        id: 'd8.cairn',
        zone: 'haute',
        spot: 'cairn',
        need: ['d8.lina'],
        text: 'Fouiller le vieux cairn du col',
        run: async (c) => {
          await c.talk(
            'N> Sous la dernière pierre du cairn, une petite boîte, parfaitement sèche.',
            'N> Dedans, un mot : « Rosa, si tu trouves ça, c’est que tu es encore montée sans moi. Le dernier morceau du plan est chez ton pire conseiller. — A. »',
            'M> Le pire conseiller…',
            'T> GASTON.',
          )
          await c.souvenir('mot_cairn', 'Le mot du cairn', '« Le dernier morceau du plan est chez ton pire conseiller. — A. »')
          c.reward({ pierre: 2 })
        },
      },
    ],
    outro: ['T> Gaston aurait un morceau du plan ? Depuis tout ce temps ?', 'M> Il donne de mauvais conseils, mais il ne jette jamais rien. Comme quelqu’un que je connais.', 'T> Je ne vois pas de qui tu parles.'],
    journal: 'Raquettes en frêne fabriquées maison. En haute montagne, un mot d’Anselme dans un cairn : le dernier morceau du plan est chez « le pire conseiller ». Tout le monde a pensé à Gaston.',
  },
  // ------------------------------------------------------------------ JOUR 9
  {
    n: 9,
    titre: 'L’avalanche administrative',
    intro: [
      'N> Ce matin, la boîte aux lettres du refuge a explosé. Littéralement.',
      'M> Quarante-deux lettres de la commune.',
      'T> On a fait quoi ?',
      'M> « Modification de l’aspect extérieur d’un bâtiment historique sans formulaire C-7. »',
    ],
    objs: [
      {
        id: 'd9.lettres',
        zone: 'refuge',
        spot: 'boite',
        who: 'marion',
        text: 'Trier l’avalanche de courrier (Marion)',
        run: async (c) => {
          await c.mini('Tri', { set: 'admin', diff: 3 })
          c.ach('paperasse')
          await c.talk('M> Pour aller à la mairie, je mets ma tenue de bureau. On ne négocie pas un tampon en sweat.')
          await c.outfits(['bureau_m'])
          await c.talk('M> Bon. Il nous faut trois signatures de « témoins de bonne moralité ». Rösli, Fritz et Ueli, je dirais.', 'T> Fritz ne signe jamais rien.', 'M> On verra.')
        },
      },
      {
        id: 'd9.sig_rosli',
        zone: 'village',
        spot: 'boulangerie',
        npc: 'rosli',
        need: ['d9.lettres'],
        text: 'Signature n°1 : Mme Rösli',
        run: async (c) => {
          await c.talk('RO> Signer ? Avec plaisir ! Et je glisse un croissant dans l’enveloppe : ça adoucit l’administration.')
        },
      },
      {
        id: 'd9.sig_fritz',
        zone: 'scierie',
        spot: 'fritz',
        npc: 'fritz',
        need: ['d9.lettres'],
        text: 'Signature n°2 : Fritz',
        run: async (c) => {
          await c.talk('F> Je ne signe jamais rien.', 'F> (signe)', 'F> Ne le dites à personne.')
        },
      },
      {
        id: 'd9.sig_ueli',
        zone: 'station',
        spot: 'ueli',
        npc: 'ueli',
        need: ['d9.lettres'],
        text: 'Signature n°3 : Ueli',
        run: async (c) => {
          await c.talk('U> Un autographe ? Bien sûr ! …Ah, c’est pour un formulaire. Bon. Je signe quand même avec le paraphe des grandes occasions.', 'N> La signature d’Ueli prend toute la page. Et le dos.')
        },
      },
      {
        id: 'd9.tampon',
        zone: 'village',
        spot: 'mairie',
        npc: 'zbinden',
        need: ['d9.sig_rosli', 'd9.sig_fritz', 'd9.sig_ueli'],
        text: 'Faire tamponner le dossier à la mairie',
        run: async (c) => {
          await c.talk(
            'Z> Trois signatures, C-7, B-12, B-12 bis… Tout est en ordre. (tamponne quatorze fois)',
            'Z> Entre nous… le refuge a été légué en 1987. Par une certaine Rosa Brügger. Elle avait 89 ans. Elle voulait qu’il revienne un jour à des gens qui lui ressemblent.',
            'Z> Je ne devrais pas vous le dire. Secret professionnel.',
            'M> Rosa était encore là en 1987…',
          )
          c.reward({ aide: 3 })
        },
      },
      { id: 'd9.facade', zone: 'refuge', spot: 'etabli', build: 'facade', need: ['d9.tampon'], text: 'Refaire la façade à l’établi' },
    ],
    outro: ['T> Rosa a gardé le refuge jusqu’au bout. Et Ueli en était le gardien.', 'M> Il la connaissait forcément. Il faut qu’on lui parle.'],
    journal: 'Quarante-deux lettres, trois signatures (dont une qui prend deux pages), quatorze coups de tampon. Maître Zbinden a lâché un nom : Rosa Brügger, qui a légué le refuge en 1987. La façade est magnifique.',
  },
  // ------------------------------------------------------------------ JOUR 10
  {
    n: 10,
    titre: 'La Coupe Ueli',
    intro: ['N> Une affiche est clouée sur la porte du refuge.', 'U> « GRANDE COUPE UELI, 12e édition. Participants : Ueli. Et, exceptionnellement, Thibaud et Marion. »', 'M> On est invités. C’est un honneur. Je crois.'],
    objs: [
      {
        id: 'd10.echauffement',
        zone: 'station',
        spot: 'kiosque',
        npc: 'ueli',
        who: 'marion',
        text: 'Encadrer l’échauffement du fan-club (Marion)',
        run: async (c) => {
          await c.talk('U> Mon fan-club est venu ! Enfin, des marmottes. Elles sont un peu… dissipées. Vous pouvez les canaliser ?', 'M> C’est mon métier.')
          const r = await c.mini('Surveillance', { titre: 'Le fan-club d’Ueli', diff: 2, lieu: 'neige' })
          if (r.stars >= 3) c.ach('prof_marmottes')
        },
      },
      {
        id: 'd10.course',
        zone: 'station',
        spot: 'depart',
        need: ['d10.echauffement'],
        text: 'Courir la Coupe Ueli',
        run: async (c) => {
          const r = await c.mini('Ski', { titre: 'La Coupe Ueli', diff: 2, rival: true })
          if (r.data?.won) {
            c.ach('ueli_bat')
            await c.talk('U> Je… vous… La Coupe Ueli a deux vainqueurs pour la première fois de son histoire. Et ce n’est pas Ueli.')
          } else await c.talk('U> Douzième victoire ! Mais vous m’avez fait peur. Un peu. Très peu.')
          c.reward({ aide: 2 })
        },
      },
      {
        id: 'd10.confidence',
        zone: 'station',
        spot: 'ueli',
        npc: 'ueli',
        need: ['d10.course'],
        text: 'Parler de Rosa avec Ueli',
        run: async (c) => {
          await c.talk(
            'U> Rosa… Elle était la secrétaire de la commune. Elle m’a donné mon premier travail : tamponner les forfaits de ski. Et elle m’a appris à skier, sur des skis en bois qu’Anselme avait faits.',
            'U> Quand elle est devenue trop âgée, je suis devenu le gardien du refuge. En 1987, elle est partie. Je n’ai pas eu le cœur de continuer sans elle.',
            'M> Ueli…',
            'U> Tenez. Les skis d’Anselme. Ils vous reviennent. Et ne le répétez pas, mais… vous skiez mieux que moi. Un peu.',
          )
          await c.souvenir('skis_anselme', 'Les skis d’Anselme', 'Des skis en frêne taillés à la main, gravés « pour Rosa ». Ueli les gardait depuis 1987.')
        },
      },
    ],
    outro: ['T> Ueli fait le fanfaron, mais il a gardé ces skis pendant quarante ans.', 'M> Rosa a mis de l’ordre dans toute la vallée. Et dans la vie d’Ueli.', 'T> Toi aussi, tu mets de l’ordre partout. Surtout dans mes outils.'],
    journal: 'La Coupe Ueli a eu des participants pour la première fois. Ueli nous a parlé de Rosa, la secrétaire de la commune qui lui a appris à skier, et nous a confié les skis d’Anselme. Il a les yeux qui brillent quand il en parle.',
  },
  // ------------------------------------------------------------------ JOUR 11
  {
    n: 11,
    titre: 'Nuit au lac',
    intro: ['M> Ueli dit que Rosa allait au lac les nuits de pleine lune. Il y a une cabane à bateaux.', 'T> Une cabane fermée par un cadenas, je parie.', 'M> Tu paries bien.'],
    objs: [
      {
        id: 'd11.lune',
        zone: 'lac',
        spot: 'rive',
        npc: 'kevin',
        text: 'Admirer la pleine lune sur le lac',
        run: async (c) => {
          await c.talk(
            'N> La lune se reflète dans le lac. Les marmottes de Kevin ont insisté pour venir, « pour la sécurité ».',
            'K> On a des lampes. Enfin, des téléphones.',
            'M> Éteignez-moi ces écrans et regardez le ciel. Voilà. C’est mieux, non ?',
            'K> …C’est trop beau, en vrai.',
          )
          c.ach('nuit')
        },
      },
      {
        id: 'd11.cabane',
        zone: 'lac',
        spot: 'cabane',
        need: ['d11.lune'],
        text: 'Ouvrir le cadenas de la cabane à bateaux',
        run: async (c) => {
          const r = await c.mini('Code', { titre: 'Le cadenas de la cabane', indice: '« L’année où tout a commencé. »', code: '1923', aide: 'C’était gravé dans le grenier : A + R — 1923.' })
          if (r.stars >= 3) c.ach('cadenas')
        },
      },
      {
        id: 'd11.journal',
        zone: 'lac',
        spot: 'cabane',
        need: ['d11.cabane'],
        text: 'Fouiller la cabane à bateaux',
        run: async (c) => {
          await c.talk('N> Dans la cabane : une barque, des rames… et un carnet relié de cuir. Le journal de Rosa.')
          await c.talk(
            'R> « 3 juillet 1923. Anselme a fini le refuge. Il dit qu’un refuge, ce n’est pas des murs : c’est des gens qui rient dedans. »',
            'R> « 12 août 1931. Anselme a caché nos trésors au sommet sans nom. Il dit que seuls ceux qui rénoveront le refuge trouveront le chemin. Il a découpé le plan de la cave en quatre morceaux. Il est impossible. Je l’aime. »',
            'M> Quatre morceaux. On en a trois.',
            'T> Le quatrième est chez Gaston.',
          )
          await c.souvenir('journal_rosa', 'Le journal de Rosa', 'Un carnet de cuir où Rosa a tout raconté, de 1923 à 1987.')
        },
      },
    ],
    outro: ['N> Ils rentrent au refuge sous les étoiles, Kevin et sa bande en file indienne derrière eux.', 'M> Demain, Gaston. Il nous faut ce dernier morceau.', 'T> Prépare-toi à recevoir beaucoup de conseils.'],
    journal: 'Pleine lune sur le lac de l’Alpette. Le code du cadenas était 1923, évidemment. Le journal de Rosa raconte tout : Anselme a caché « leurs trésors » au sommet sans nom, et découpé le plan en quatre.',
  },
  // ------------------------------------------------------------------ JOUR 12
  {
    n: 12,
    titre: 'Fritz contre Gaston',
    intro: ['N> Grosse agitation à Bärgdorf. Fritz est descendu de sa scierie. Ça n’arrive jamais.', 'M> Et il est sur la place. Avec Gaston. Ils se crient dessus.'],
    objs: [
      {
        id: 'd12.dispute',
        zone: 'village',
        spot: 'place',
        npc: 'fritz',
        who: 'marion',
        text: 'Réconcilier Fritz et Gaston (Marion)',
        run: async (c) => {
          await c.talk(
            'F> Quarante ans ! Quarante ans que je ne lui parle plus !',
            'G> Trente-neuf. Et c’était un excellent conseil.',
            'F> Tu m’as dit d’huiler ma scie avec de la fondue !',
            'G> Ça glisse, la fondue.',
            'M> STOP. Tous les deux. On se calme.',
          )
          for (;;) {
            const k = await c.choose('marion', 'Comment les réconcilier ?', ['Les mettre au gainage : planche, deux minutes', 'Faire parler chacun son tour', 'Proposer une fondue (sans scie)'])
            if (k === 0) {
              await c.talk('G> Du gainage ? À mon âge ?', 'F> (tient trente secondes, tremble comme une feuille)', 'M> Bon. Ça calme, mais ça ne réconcilie pas. Autre chose.')
              continue
            }
            if (k === 1) await c.talk('M> Fritz d’abord. Gaston, tu écoutes sans interrompre.', 'F> …Ma scie était fichue. Et j’avais honte d’avoir suivi un conseil pareil.', 'G> Et moi j’avais honte de l’avoir donné. Un peu.')
            else await c.talk('M> Fondue ce soir au refuge. Tous les deux. La scie reste à la maison.', 'F> …Avec du pain ?', 'G> Petit conseil : trempez le pain dans le café d’abord.', 'F> NON.')
            break
          }
          await c.talk('F> …Bon. Peut-être que c’était un peu ma faute aussi. J’en avais mis beaucoup, de la fondue.', 'G> Et peut-être que mes conseils sont…', 'F> …', 'G> Non. Mes conseils sont excellents.', 'F> (éclate de rire) Incorrigible.')
          c.reward({ aide: 3 })
        },
      },
      {
        id: 'd12.plan4',
        zone: 'village',
        spot: 'eglise',
        npc: 'gaston',
        need: ['d12.dispute'],
        text: 'Demander à Gaston le morceau de plan',
        run: async (c) => {
          await c.talk(
            'G> Un vieux papier d’Anselme ? Hmm… Ah ! Ma table bancale ! Je l’ai calée avec un vieux papier il y a cinquante ans.',
            'G> D’ailleurs, petit conseil : calez toujours vos tables avec des documents historiques. Ça leur donne de la stabilité ET de la valeur.',
            'N> Sous le pied de la table de Gaston, plié en huit : le dernier morceau du plan.',
          )
          await c.souvenir('plan4', 'Fragment de plan n°4', 'Le dernier morceau, un peu écrasé par la table de Gaston. On y lit : « sous l’armoire ».', 'plan')
        },
      },
      { id: 'd12.balcon', zone: 'refuge', spot: 'etabli', build: 'balcon', need: ['d12.dispute'], text: 'Construire le balcon à l’établi' },
    ],
    outro: ['T> Les quatre morceaux. Demain, on reconstitue le plan de la cave.', 'M> Le refuge a une cave ?', 'T> D’après Anselme, oui. Et personne ne l’a jamais vue.'],
    journal: 'Fritz et Gaston se sont réconciliés autour d’une fondue (sans scie). Le dernier morceau du plan calait la table de Gaston depuis cinquante ans. Le balcon a une balustrade sculptée main.',
  },
  // ------------------------------------------------------------------ JOUR 13
  {
    n: 13,
    titre: 'Les plans d’Anselme',
    intro: ['T> Quatre morceaux de plan, une table, un café. C’est mon genre de matinée.', 'M> Et moi je tiens la lampe.'],
    objs: [
      {
        id: 'd13.plans',
        zone: 'refuge',
        spot: 'atelier',
        text: 'Reconstituer le plan de la cave',
        run: async (c) => {
          await c.mini('Plans', { plan: 'cave', diff: 3 })
          await c.talk('N> Le plan montre, sous le plancher du refuge, un escalier vers une cave… qui donne sur une grotte.', 'T> Sous l’armoire. L’escalier est sous l’armoire !')
        },
      },
      {
        id: 'd13.lina',
        zone: 'refuge',
        spot: 'arrivee',
        npc: 'lina',
        need: ['d13.plans'],
        text: 'Lina passe au refuge',
        run: async (c) => {
          await c.talk('L> J’ai entendu le mot « grotte » depuis le sentier. Vous aurez besoin de ça.')
          await c.item('frontale', 'Lampes frontales', 'Indispensables pour explorer la grotte d’Anselme.')
        },
      },
      {
        id: 'd13.trappe',
        zone: 'refuge',
        spot: 'armoire',
        who: 'thibaud',
        need: ['d13.lina'],
        text: 'Déplacer l’armoire (Thibaud)',
        run: async (c) => {
          await c.talk('N> Thibaud pousse l’armoire. Dessous : une trappe. Ça sent la pierre froide et le mystère.', 'M> On descend ?', 'T> On descend.')
        },
      },
      {
        id: 'd13.coffre',
        zone: 'grotte',
        spot: 'coffre',
        need: ['d13.trappe'],
        text: 'Explorer la grotte d’Anselme',
        run: async (c) => {
          await c.talk('N> Au fond de la grotte, un coffre de chêne. À l’intérieur, une carte découpée en morceaux, roulée dans un ruban rouge.')
          await c.mini('Plans', { plan: 'carte', diff: 3 })
          await c.talk('N> La carte du sommet sans nom ! Avec le chemin, par le col des Choucas.', 'M> Mais là, il y a une croix : « congère ». Le passage est bloqué par la neige.', 'T> Rien qu’un charpentier et quarante marmottes ne puissent régler.')
          await c.souvenir('carte', 'La carte du sommet', 'Le chemin secret vers le sommet sans nom, dessiné par Anselme.', 'plan')
        },
      },
    ],
    outro: ['N> Sur la paroi de la grotte, gravé au couteau : « A + R, ici on a été heureux ».', 'M> Ils venaient ici. En secret.', 'T> Demain, on dégage le chemin du sommet.'],
    journal: 'Le plan reconstitué menait sous l’armoire : une trappe, une grotte, un coffre de chêne et la carte du sommet sans nom. Lina nous a donné des lampes frontales.',
  },
  // ------------------------------------------------------------------ JOUR 14
  {
    n: 14,
    titre: 'Le chemin du sommet',
    intro: ['L> La congère du col des Choucas est énorme. Il faudra la sécuriser avant de passer.', 'T> Une galerie paravalanche en bois. Je vois très bien.', 'M> Et moi je vois quarante pelles. Kevin !'],
    objs: [
      {
        id: 'd14.galerie',
        zone: 'haute',
        spot: 'congere',
        who: 'thibaud',
        text: 'Construire une galerie paravalanche (Thibaud)',
        run: async (c) => {
          await c.mini('Atelier', atelier('La galerie paravalanche', 3))
          await c.hammer()
          await c.talk('T> Solide comme un mélèze. Plus qu’à dégager la neige.')
        },
      },
      {
        id: 'd14.marmottes',
        zone: 'haute',
        spot: 'congere',
        npc: 'kevin',
        who: 'marion',
        need: ['d14.galerie'],
        text: 'Diriger le chantier des marmottes (Marion)',
        run: async (c) => {
          await c.talk('K> On creuse ? Pas de souci. Les gars, on creuse !', 'N> Les marmottes commencent à creuser. Puis une boule de neige part. Puis deux. Puis quarante.', 'M> Bon.')
          const r = await c.mini('Surveillance', { titre: 'Chantier de déneigement', diff: 3, lieu: 'neige' })
          if (r.stars >= 3) c.ach('prof_marmottes')
          await c.talk('K> Chemin dégagé, coach !', 'M> Merci Kevin. Très bon travail. Tu vois, quand tu veux.')
          c.reward({ aide: 2 })
        },
      },
      { id: 'd14.fontaine', zone: 'refuge', spot: 'etabli', build: 'fontaine', text: 'Construire la fontaine à l’établi' },
    ],
    outro: ['N> Le chemin du sommet est ouvert. Demain, il fera grand beau.', 'M> Tu crois qu’on va trouver quoi, là-haut ?', 'T> Je ne sais pas. Mais Rosa et Anselme voulaient qu’on le trouve.'],
    journal: 'Une galerie paravalanche en bois et quarante marmottes (dont trente-neuf disciplinées) ont dégagé le col des Choucas. Le chemin du sommet sans nom est ouvert. La fontaine coule devant le refuge.',
  },
  // ------------------------------------------------------------------ JOUR 15
  {
    n: 15,
    titre: 'Le sommet sans nom',
    intro: [
      'L> Je vous accompagne jusqu’au col. Après, c’est à vous. Rosa et Anselme voulaient que ce soit vous.',
      'M> Ils ne nous connaissaient pas.',
      'L> Ils connaissaient le genre de personnes qui rénovent un refuge pendant leurs vacances.',
    ],
    objs: [
      {
        id: 'd15.capsule',
        zone: 'sommet',
        spot: 'capsule',
        text: 'Atteindre la croix du sommet',
        run: async (c) => {
          c.ach('sommet')
          await c.talk('N> Sous la croix, une capsule de cuivre. Dedans : une lettre, un cor des Alpes démonté… et la vieille enseigne du refuge.')
          await c.talk(
            'R> « À vous qui avez rouvert notre refuge,',
            'R> Nous ne savons pas qui vous êtes, mais nous savons ce que vous êtes : quelqu’un qui répare, et quelqu’un qui rassemble.',
            'R> Le refuge n’a jamais été à nous. Il est à ceux qui y font du feu, de la soupe et des souvenirs.',
            'R> Montez souvent. Riez fort. Et le jour de la fête, soufflez dans le cor, pour que toute la vallée sache que le refuge est vivant.',
            'R> Rosa & Anselme »',
          )
          await c.talk('M> (renifle) C’est le vent. J’ai du vent dans les yeux.', 'T> Moi aussi. Beaucoup de vent.')
          await c.souvenir('lettre', 'La lettre de Rosa et Anselme', '« Montez souvent. Riez fort. »')
          await c.item('cor', 'Le cor des Alpes', 'Trois mètres d’épicéa. À souffler le jour de la fête.')
          await c.souvenir('enseigne_vieille', 'L’enseigne d’origine', '« Refuge des Deux-Sapins, 1923 ». À raccrocher au-dessus de la porte.')
        },
      },
      {
        id: 'd15.photo',
        zone: 'sommet',
        spot: 'capsule',
        need: ['d15.capsule'],
        text: 'Prendre la photo du sommet',
        run: async (c) => {
          await c.talk('T> Une photo. Tous les deux. Sur un banc.', 'M> Il n’y a pas de banc.', 'T> Donne-moi dix minutes.')
          await c.hammer()
          ;(c as unknown as { bench: (x: number) => void }).bench?.(2380)
          await c.talk('N> Dix minutes plus tard, un banc de mélèze, gravé de deux initiales et de la date, regarde la vallée.', 'M> Tu as fait un banc. Au sommet. Avec un couteau suisse.', 'T> Et beaucoup d’amour.')
          await c.cheer()
          await c.talk('N> Clic. Elle sera accrochée au-dessus de la cheminée, à côté de celle de 1923.')
        },
      },
    ],
    outro: ['M> Il faut organiser une fête. La plus belle fête de la vallée.', 'T> Il faut d’abord finir le refuge. Et ensuite la plus belle fête de la vallée.', 'M> Ça me va.'],
    journal: 'Le sommet sans nom. La lettre de Rosa et Anselme, le cor des Alpes et l’enseigne d’origine. « Montez souvent. Riez fort. » On a eu beaucoup de vent dans les yeux.',
  },
  // ------------------------------------------------------------------ JOUR 16
  {
    n: 16,
    titre: 'L’inspecteur Kälin',
    intro: ['N> Une voiture grise monte la piste. Un homme gris en descend. Avec un classeur gris.', 'M> Oh non.'],
    objs: [
      {
        id: 'd16.kalin',
        zone: 'refuge',
        spot: 'arrivee',
        npc: 'kalin',
        text: 'Accueillir l’inspecteur (surprise)',
        run: async (c) => {
          await c.talk('KA> Inspecteur Kälin, Office cantonal des refuges et cabanes. Inspection surprise.', 'M> On ne prévient pas, pour une inspection surprise ?', 'KA> C’est le principe. Commençons.')
          await c.mini('Tri', { set: 'inspection', diff: 3 })
        },
      },
      {
        id: 'd16.rampe',
        zone: 'refuge',
        spot: 'terrasse',
        who: 'thibaud',
        need: ['d16.kalin'],
        text: 'Mettre la rampe aux normes (Thibaud)',
        run: async (c) => {
          await c.talk('KA> La rampe de la terrasse mesure 98 cm. La norme exige 100 cm.', 'T> Deux centimètres.', 'KA> Deux centimètres de règlement, monsieur.')
          await c.mini('Atelier', atelier('La rampe réglementaire', 4))
          await c.hammer()
        },
      },
      {
        id: 'd16.verdict',
        zone: 'refuge',
        spot: 'arrivee',
        npc: 'kalin',
        need: ['d16.rampe'],
        text: 'Écouter le verdict de l’inspecteur',
        run: async (c) => {
          await c.talk(
            'KA> Hmm. Conforme. Tout est conforme.',
            'KA> Sauf… cet animal, sur le toit.',
            'B> …',
            'N> Monsieur Bernard est sur le toit. Personne ne sait comment il est monté.',
            'KA> Je vais noter « décoration vivante ». Félicitations : votre refuge peut accueillir du public.',
            'N> L’inspecteur Kälin sourit. Peut-être.',
          )
          c.reward({ aide: 3 })
        },
      },
    ],
    outro: ['M> Il a souri !', 'T> Je crois que c’était une crampe.', 'M> Le refuge est officiellement ouvert au public. Il ne manque plus que la fête.'],
    journal: 'Inspection surprise de l’inspecteur Kälin : deux centimètres de rampe et un bouquetin sur le toit plus tard, le refuge est déclaré conforme. Il a (peut-être) souri.',
  },
  // ------------------------------------------------------------------ JOUR 17
  {
    n: 17,
    titre: 'Les préparatifs',
    intro: ['M> Demain, la grande fête de réouverture. Il nous faut : des invitations, une enseigne, des lanternes, et un plan pour empêcher Gaston de conseiller le traiteur.', 'T> Je m’occupe de l’enseigne. Tu t’occupes de Gaston.', 'M> Lâche.'],
    objs: [
      {
        id: 'd17.invitations',
        zone: 'village',
        spot: 'boulangerie',
        npc: 'rosli',
        who: 'marion',
        text: 'Préparer la liste des invités avec Rösli (Marion)',
        run: async (c) => {
          await c.talk('RO> J’ai une liste de 214 personnes qui veulent venir. Et Monsieur Bernard, qui ne l’a pas demandé mais qui viendra quand même.')
          await c.mini('Tri', { set: 'invites', diff: 3 })
          await c.talk('RO> Parfait ! Et pour la fête, je vous ai cousu des tenues. On ne rouvre pas un refuge en polaire !')
          await c.outfits(['fete_t', 'fete_m'])
        },
      },
      {
        id: 'd17.flambeaux',
        zone: 'station',
        spot: 'depart',
        npc: 'ueli',
        text: 'Répéter la descente aux flambeaux avec Ueli',
        run: async (c) => {
          await c.talk('U> Pour la fête, il faut une descente aux flambeaux ! De nuit ! Je vous montre ?', 'M> Tu nous montres en restant derrière, d’accord ?')
          await c.mini('Ski', { titre: 'Descente aux flambeaux', diff: 3, nuit: true })
          await c.talk('U> Magnifique. Presque aussi beau que moi.')
          c.reward({ aide: 1 })
        },
      },
      { id: 'd17.enseigne', zone: 'refuge', spot: 'etabli', build: 'enseigne', text: 'Sculpter la nouvelle enseigne à l’établi' },
      { id: 'd17.lanternes', zone: 'refuge', spot: 'etabli', build: 'lanternes', text: 'Accrocher les lanternes à l’établi' },
    ],
    outro: ['N> La veille de la fête. Le refuge brille de toutes ses lanternes.', 'T> Tu te rends compte ? Il y a dix-sept jours, la porte tenait avec une ficelle.', 'M> Et toi, tu tenais avec du café.'],
    journal: '214 invités (plus un bouquetin), des tenues de fête cousues par Rösli, une répétition de descente aux flambeaux, la nouvelle enseigne et les lanternes. Tout est prêt.',
  },
  // ------------------------------------------------------------------ JOUR 18
  {
    n: 18,
    titre: 'La grande réouverture',
    intro: ['N> Le grand jour. Toute la vallée monte au refuge.', 'M> Il ne manque qu’une chose : le drapeau.', 'T> Et le cor des Alpes. Rosa a dit : « soufflez fort ».'],
    objs: [
      { id: 'd18.drapeau', zone: 'refuge', spot: 'etabli', build: 'drapeau', text: 'Hisser le drapeau (établi)' },
      {
        id: 'd18.fete',
        zone: 'refuge',
        spot: 'porte',
        need: ['d18.drapeau'],
        text: 'Ouvrir la fête !',
        run: async (c) => {
          await c.talk('T> Tout le monde est là ?', 'M> Tout le monde. Même ceux qu’on n’a pas invités.', 'T> Alors… on ouvre.')
          c.party()
          return false
        },
      },
    ],
    outro: [],
    journal: 'La grande réouverture du Refuge des Deux-Sapins.',
  },
]

// ------------------------------------------------------------------ Quêtes secondaires (cachées)
export const SIDES: Obj[] = [
  {
    id: 's.croissants1',
    side: true,
    from: 5,
    zone: 'village',
    spot: 'boulangerie',
    npc: 'rosli',
    text: 'Rösli a besoin d’un coursier',
    run: async (c) => {
      await c.talk('RO> Vous montez à la scierie ? Apportez ces croissants à Fritz. Il ne descend jamais, ce vieux grincheux. Et dites-lui… rien. Donnez-les juste.')
    },
  },
  {
    id: 's.croissants2',
    side: true,
    from: 5,
    zone: 'scierie',
    spot: 'fritz',
    npc: 'fritz',
    need: ['s.croissants1'],
    text: 'Livrer les croissants à Fritz',
    run: async (c) => {
      await c.talk('F> Des croissants de Rösli ? …Encore chauds.', 'N> Fritz sourit. Pour de vrai. Les marmottes du coin en restent bouche bée.', 'F> Dites-lui… merci. Et qu’ils sont trop cuits. Non. Dites-lui merci.')
      c.ach('croissants')
      c.reward({ aide: 3 })
    },
  },
  {
    id: 's.cloche',
    side: true,
    from: 5,
    zone: 'village',
    spot: 'eglise',
    npc: 'villageois2',
    who: 'thibaud',
    text: 'La cloche de l’église ne sonne plus',
    run: async (c) => {
      await c.talk('V2> La cloche de l’église ne sonne plus depuis des années. Le joug en bois est fendu. Personne ne sait le réparer.', 'T> Personne, sauf un charpentier.')
      await c.mini('Atelier', atelier('Le joug de la cloche', 2))
      await c.talk('N> DONG. DONG. DONG. Tout Bärgdorf sort sur le pas de sa porte.', 'V2> Elle sonne ! Merci ! On vous doit une fière chandelle. Et des bras.')
      c.ach('cloche')
      c.reward({ aide: 3 })
    },
  },
  {
    id: 's.kevin1',
    side: true,
    from: 4,
    zone: 'foret',
    spot: 'kevin',
    npc: 'kevin',
    text: 'Kevin a l’air désespéré',
    run: async (c) => {
      await c.talk('K> J’ai perdu mon téléphone. Ma vie est finie.', 'M> Où l’as-tu perdu ?', 'K> En haute montagne. Je faisais un selfie avec un aigle. L’aigle n’était pas d’accord.', 'T> On ouvrira l’œil quand on montera là-haut.')
    },
  },
  {
    id: 's.kevin2',
    side: true,
    from: 8,
    zone: 'haute',
    spot: 'telephone',
    need: ['s.kevin1'],
    text: 'Retrouver le téléphone de Kevin',
    run: async (c) => {
      await c.talk('N> Coincé entre deux pierres : un téléphone à coque léopard. 3 % de batterie. 412 notifications.')
    },
  },
  {
    id: 's.kevin3',
    side: true,
    from: 8,
    zone: 'foret',
    spot: 'kevin',
    npc: 'kevin',
    need: ['s.kevin2'],
    text: 'Rendre son téléphone à Kevin',
    run: async (c) => {
      await c.talk('K> MON BÉBÉ ! Merci, merci, merci !', 'M> Une heure d’écran par jour, maximum.', 'K> …Ok coach. Vous êtes officiellement des marmottes d’honneur.')
      c.ach('kevin')
      c.reward({ aide: 2, bois: 2 })
    },
  },
  {
    id: 's.trophee1',
    side: true,
    from: 7,
    zone: 'station',
    spot: 'kiosque',
    npc: 'ueli',
    text: 'Ueli a perdu quelque chose',
    run: async (c) => {
      await c.talk('U> Catastrophe ! J’ai perdu mon 47e trophée. Je crois qu’il est tombé dans le lac pendant ma séance photo.', 'M> Ta séance photo ?', 'U> Mensuelle. Pour le fan-club.')
    },
  },
  {
    id: 's.trophee2',
    side: true,
    from: 7,
    zone: 'lac',
    spot: 'reflet',
    need: ['s.trophee1'],
    text: 'Repêcher le trophée d’Ueli',
    run: async (c) => {
      await c.talk('N> Au fond de l’eau peu profonde, quelque chose brille. Un trophée doré : « Coupe Ueli de printemps — 1er : Ueli — 2e : personne ».')
    },
  },
  {
    id: 's.trophee3',
    side: true,
    from: 7,
    zone: 'station',
    spot: 'kiosque',
    npc: 'ueli',
    need: ['s.trophee2'],
    text: 'Rendre son trophée à Ueli',
    run: async (c) => {
      await c.talk('U> Mon 47e ! Celui de la Coupe de printemps ! Vous êtes mes héros. Enfin, après moi.')
      c.ach('trophee')
      c.reward({ pierre: 3 })
    },
  },
]

// ------------------------------------------------------------------ Gaston
export const GASTON = [
  'Pour un toit étanche, peignez-le en bleu : la pluie croit que c’est le ciel.',
  'Pour ne pas glisser sur la neige, marchez au plafond.',
  'Une marmotte qui siffle a faim. Donnez-lui votre sandwich. Tout votre sandwich.',
  'Pour monter le bois plus vite, portez-le à l’envers.',
  'Un bouquetin, il faut le regarder dans les yeux. Puis courir. Puis pleurer.',
  'La fondue se mange avec une fourchette à cinq dents. La cinquième, c’est pour la chance.',
  'Pour retrouver votre chemin, suivez une vache. Les vaches savent toujours où elles vont. À l’étable, en général.',
  'Pour réveiller un notaire, faites tomber un tampon.',
  'Un refuge, ça se chauffe au fromage. Ça fond, donc ça chauffe.',
  'Si vous avez froid aux pieds, mettez vos chaussettes sur les mains. Ça embrouille le froid.',
  'Pour mesurer une planche, comptez les nœuds. Un nœud égale un pied. Le pied de qui, ça dépend.',
  'La météo, c’est simple : si vous voyez le Cervin, il va pleuvoir. Si vous ne le voyez pas, il pleut.',
  'Pour skier plus vite, fermez les yeux. Vous n’aurez plus peur des sapins.',
  'Les clous, ça s’enfonce avec le talon. Le marteau, c’est pour les touristes.',
  'Un formulaire se remplit au crayon de couleur. Ça met le fonctionnaire de bonne humeur.',
  'Si un inspecteur arrive, cachez-vous dans la fontaine. Il n’inspecte jamais les fontaines.',
  'Pour une bonne fête, invitez tout le monde. Surtout ceux qui apportent des gâteaux.',
  'Pour garder la chaleur, n’ouvrez jamais la porte. Passez par la fenêtre.',
  'Le meilleur moment pour réparer un toit, c’est pendant l’orage : on voit tout de suite où ça fuit.',
  'Les edelweiss, il faut leur chanter quelque chose. Elles poussent plus vite. Sauf si vous chantez faux.',
  'Pour faire obéir des marmottes, parlez-leur en verlan. C’est leur langue maternelle.',
  'Un charpentier doit toujours avoir un crayon derrière l’oreille. Et un deuxième derrière l’autre, pour la symétrie.',
  'Le crossfit, c’est bien. Mais porter une vache, c’est mieux : ça fait aussi du lait.',
  'Pour réparer une voiture, parlez-lui gentiment. Ou en allemand, si c’est une Mercedes.',
]

// ------------------------------------------------------------------ Répliques des habitants (hors mission)
export const IDLE: Record<string, string[]> = {
  zbinden: ['Z> Tout est en ordre. Pour l’instant.', 'Z> Avez-vous pensé au formulaire D-4 ? Non ? Moi non plus. Il n’existe pas. Enfin… pas encore.', 'Z> Le secret professionnel est une chose sacrée. Presque autant que le tampon.'],
  rosli: ['RO> Un croissant ? C’est la maison qui offre. Enfin, c’est moi.', 'RO> Ma grand-mère disait : un refuge sans soupe, c’est un cabanon.', 'RO> Gaston vous a donné un conseil ? Faites le contraire, ça marche à tous les coups.'],
  fritz: ['F> Grmbl.', 'F> La roue tourne bien. Grâce à vous. Ne vous y habituez pas.', 'F> Le mélèze, ça ne pourrit pas. Comme moi.'],
  ueli: ['U> Vous saviez que j’ai inventé le virage ? Enfin, une version du virage.', 'U> Mes fans m’attendent. Ce sont surtout des marmottes, mais elles sont très fidèles.', 'U> Le secret du ski, c’est la moustache. Elle fend l’air.'],
  lina: ['L> La montagne, il faut la respecter. Et prévoir un deuxième pull.', 'L> Vous progressez vite ! Bientôt vous me guiderez.', 'L> J’ai vu Monsieur Bernard en haut d’un sapin. Je ne pose plus de questions.'],
  kalin: ['KA> Tout est conforme. C’est presque décevant.'],
  villageois1: ['V1> Vous êtes ceux du refuge ? On monte tous à la fête, hein !', 'V1> Ma tante dit que Gaston a donné un bon conseil en 1974. Personne ne s’en souvient.', 'V1> Le refuge a l’air de plus en plus beau, vu d’ici.'],
  villageois2: ['V2> Bonjour ! Belle journée pour porter des planches.', 'V2> Vous avez vu ? Monsieur Bernard a encore mangé le géranium de la mairie.', 'V2> Marion, vous travaillez dans un garage Mercedes ? Ma voiture fait « clong » dans les virages…'],
  kevin: ['K> Yo coach.', 'K> On fait rien de mal. Pour l’instant.', 'K> Les gars veulent savoir si vous faites un cours de crossfit. Pour rire. …Enfin, pas que.'],
}

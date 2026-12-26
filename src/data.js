export const CATEGORIES = {
      conectores: {
        label: 'Connecteurs 80/20',
        short: 'Connecteurs',
        weight: 26,
        desc: 'Les mots-liens qui transforment un français A2 mécanique en conversation naturelle.'
      },
      verbos: {
        label: 'Super-Verbes',
        short: 'Verbes',
        weight: 28,
        desc: '16 structures polyvalentes qui couvrent la majorité des idées du quotidien.'
      },
      oral: {
        label: 'Oral réel (Rue)',
        short: 'Oral réel',
        weight: 22,
        desc: 'Comment parlent vraiment les Français par rapport au français des manuels.'
      },
      supervivencia: {
        label: 'Vie en France',
        short: 'Quotidien',
        weight: 14,
        desc: 'Expressions essentielles pour les cafés, transports, amis, magasins, santé et démarches.'
      },
      gramatica: {
        label: 'Raccourcis grammaire',
        short: 'Grammaire',
        weight: 10,
        desc: 'Les 4 temps qui couvrent 90 % de l\'oral et les pièges classiques pour hispanophones.'
      }
    };

    export const SIX_MONTH_PHASES = [
      {
        month: 1,
        days: [1, 30],
        level: 'A2 → A2+',
        title: 'Mois 1 · Survie & Oral réel',
        goal: 'Automatiser les salutations, la boulangerie, les transports, les contractions orales et les connecteurs de base.'
      },
      {
        month: 2,
        days: [31, 60],
        level: 'A2+ → B1',
        title: 'Mois 2 · Fluidité & Super-Verbes',
        goal: 'Penser directement en structures françaises (venir de, être en train de, avoir besoin de, arriver à) sans traduire mot à mot.'
      },
      {
        month: 3,
        days: [61, 90],
        level: 'B1',
        title: 'Mois 3 · Récits, Passé & Pronoms',
        goal: 'Raconter des anecdotes avec passé composé + imparfait et utiliser naturellement les pronoms Y et EN.'
      },
      {
        month: 4,
        days: [91, 120],
        level: 'B1 → B1+',
        title: 'Mois 4 · Opinions & Vie sociale',
        goal: 'Nuancer ses idées, comparer et débattre naturellement avec par contre, quand même, plutôt et franchement.'
      },
      {
        month: 5,
        days: [121, 150],
        level: 'B1+ → B2',
        title: 'Mois 5 · Écoute rapide et répétition',
        goal: 'Comprendre le français rapide à 1,0×–1,15× sans sous-titres et reproduire l\'intonation parisienne.'
      },
      {
        month: 6,
        days: [151, 180],
        level: 'B2',
        title: 'Mois 6 · Autonomie complète',
        goal: 'Gérer des situations imprévues, des appels téléphoniques et des conversations spontanées avec aisance.'
      }
    ];

    export const CARDS = [
      // --- CONECTORES (15) ---
      {
        id: 'c1', cat: 'conectores', impact: 'Top 1%',
        fr: 'Du coup',
        oral: 'Du coup, ...',
        es: 'Entonces / Así que / Por lo tanto',
        phonetic: 'dü cu',
        exampleFr: 'Il pleut trop, du coup on reste ici.',
        exampleEs: 'Llueve demasiado, así que nos quedamos aquí.',
        example2Fr: 'Le métro était bloqué, du coup j\'ai marché jusqu\'à la gare.',
        example2Es: 'El metro estaba bloqueado, así que caminé hasta la estación.',
        tip: 'Le mot-lien le plus utilisé en France aujourd\'hui. Parfait pour relier une cause et une conséquence à l\'oral.'
      },
      {
        id: 'c2', cat: 'conectores', impact: 'Top 1%',
        fr: 'En fait',
        oral: 'En fait, ...',
        es: 'De hecho / En realidad / La verdad es que',
        phonetic: 'an fet',
        exampleFr: 'En fait, j\'habite en France seulement jusqu\'à la fin du mois.',
        exampleEs: 'En realidad, vivo en Francia solo hasta fin de mes.',
        example2Fr: 'Je pensais que c\'était loin, mais en fait c\'est juste à côté.',
        example2Es: 'Pensaba que estaba lejos, pero en realidad está justo al lado.',
        tip: 'Prononce bien le « t » final (« fait »). Il te donne une seconde pour réfléchir tout en sonnant très naturel.'
      },
      {
        id: 'c3', cat: 'conectores', impact: 'Top 1%',
        fr: 'Par contre',
        oral: 'Par contre, ...',
        es: 'En cambio / Eso sí / Sin embargo',
        phonetic: 'par contr',
        exampleFr: 'Le café est bon, par contre c\'est un peu cher.',
        exampleEs: 'El café está bueno, en cambio es un poco caro.',
        example2Fr: 'Je peux venir ce soir, par contre je dois partir tôt demain.',
        example2Es: 'Puedo venir esta noche, eso sí, tengo que salir temprano mañana.',
        tip: 'Beaucoup plus courant à l\'oral que « cependant » ou « néanmoins » pour introduire un contraste.'
      },
      {
        id: 'c4', cat: 'conectores', impact: 'Top 2%',
        fr: 'Quand même',
        oral: 'Quand même',
        es: 'Aún así / De todos modos / ¡Qué barbaridad!',
        phonetic: 'kan mem',
        exampleFr: 'C\'est difficile, mais j\'essaie de parler français quand même.',
        exampleEs: 'Es difícil, pero intento hablar francés de todos modos.',
        example2Fr: 'Il fait frais aujourd\'hui, prends ton manteau quand même.',
        example2Es: 'Hace fresco hoy, lleva tu abrigo de todos modos.',
        tip: 'En fin de phrase, il nuance une idée (« malgré tout ») ou exprime une surprise positive.'
      },
      {
        id: 'c5', cat: 'conectores', impact: 'Top 2%',
        fr: 'Franchement',
        oral: 'Franchement, ...',
        es: 'Francamente / Sinceramente / La verdad',
        phonetic: 'fransh-man',
        exampleFr: 'Franchement, j\'adore cette boulangerie.',
        exampleEs: 'Sinceramente, me encanta esta panadería.',
        example2Fr: 'Franchement, pour un niveau A2, tu parles déjà très bien.',
        example2Es: 'Sinceramente, para un nivel A2, ya hablas muy bien.',
        tip: 'Idéal pour donner une opinion directe et sincère avec des amis ou des collègues.'
      },
      {
        id: 'c6', cat: 'conectores', impact: 'Top 2%',
        fr: 'Bref',
        oral: 'Bref, ...',
        es: 'En resumen / En fin / Total que...',
        phonetic: 'bref',
        exampleFr: 'Le train a eu du retard, j\'ai raté le métro... bref, je suis enfin là !',
        exampleEs: 'El tren se retrasó, perdí el metro... en fin, ¡ya estoy aquí!',
        example2Fr: 'On a beaucoup marché, il pleuvait... bref, on était fatigués.',
        example2Es: 'Caminamos mucho, llovía... en resumen, estábamos cansados.',
        tip: 'Très pratique quand ton explication devient longue et que tu veux conclure rapidement.'
      },
      {
        id: 'c7', cat: 'conectores', impact: 'Top 3%',
        fr: 'Au fait',
        oral: 'Au fait, ...',
        es: 'Por cierto / A propósito (cambio de tema)',
        phonetic: 'o fet',
        exampleFr: 'Au fait, tu connais un bon resto dans le quartier ?',
        exampleEs: 'Por cierto, ¿conoces un buen restaurante en el barrio?',
        example2Fr: 'Au fait, tu rentres à quelle heure ce soir ?',
        example2Es: 'Por cierto, ¿a qué hora vuelves esta noche?',
        tip: 'Ne pas confondre avec « En fait ». « Au fait » sert à changer de sujet ou à introduire une question soudaine.'
      },
      {
        id: 'c8', cat: 'conectores', impact: 'Top 3%',
        fr: 'D\'ailleurs',
        oral: 'D\'ailleurs, ...',
        es: 'Por cierto / Además (añadiendo algo ligado al tema)',
        phonetic: 'da-yör',
        exampleFr: 'J\'aime beaucoup Lyon, d\'ailleurs j\'y vais ce week-end.',
        exampleEs: 'Me gusta mucho Lyon, por cierto voy este fin de semana.',
        example2Fr: 'Cette boulangerie est super, d\'ailleurs leurs croissants sont encore chauds.',
        example2Es: 'Esta panadería es genial, además sus croissants todavía están calientes.',
        tip: 'Ajoute une information supplémentaire directement liée à ce que tu viens de dire.'
      },
      {
        id: 'c9', cat: 'conectores', impact: 'Top 3%',
        fr: 'C\'est-à-dire',
        oral: 'C\'est-à-dire que...',
        es: 'Es decir / O sea',
        phonetic: 'se-ta-dir',
        exampleFr: 'Je comprends, c\'est-à-dire si on parle pas trop vite.',
        exampleEs: 'Entiendo, es decir, si no se habla demasiado rápido.',
        example2Fr: 'Je reste presque un mois, c\'est-à-dire jusqu\'au vingt.',
        example2Es: 'Me quedo casi un mes, es decir, hasta el día veinte.',
        tip: 'Essentiel au niveau A2 pour reformuler une idée quand un mot précis ne te revient pas.'
      },
      {
        id: 'c10', cat: 'conectores', impact: 'Top 3%',
        fr: 'Tant pis / Tant mieux',
        audioFr: 'Tant pis ! Tant mieux !',
        oral: 'Tant pis ! / Tant mieux !',
        es: 'Qué le vamos a hacer (ni modo) / ¡Qué bien (mejor)!',
        phonetic: 'tan pi / tan miö',
        exampleFr: 'Il n\'y a plus de croissants ? Tant pis, je prends un pain au chocolat.',
        exampleEs: '¿Ya no hay croissants? Ni modo, llevo un pain au chocolat.',
        example2Fr: 'Il fait finalement beau aujourd\'hui ? Ah, tant mieux !',
        example2Es: '¿Al final hace buen tiempo hoy? ¡Ah, qué bien!',
        tip: 'Deux réactions courtes ultra-françaises à utiliser plusieurs fois par jour.'
      },
      {
        id: 'c11', cat: 'conectores', impact: 'Top 4%',
        fr: 'Plutôt',
        oral: 'C\'est plutôt...',
        es: 'Más bien / Bastante / Preferiblemente',
        phonetic: 'plü-tó',
        exampleFr: 'On se voit plutôt vers 19 heures ?',
        exampleEs: '¿Nos vemos más bien hacia las 19:00?',
        example2Fr: 'Je préfère prendre un café plutôt qu\'un dessert.',
        example2Es: 'Prefiero tomar un café antes que un postre.',
        tip: 'Adoucit une proposition ou un avis. En français, c\'est beaucoup plus poli qu\'une affirmation trop directe.'
      },
      {
        id: 'c12', cat: 'conectores', impact: 'Top 4%',
        fr: 'Alors que',
        oral: 'Alors que...',
        es: 'Mientras que (contraste)',
        phonetic: 'a-lor kö',
        exampleFr: 'Il fait froid ici, alors que chez moi il fait chaud.',
        exampleEs: 'Aquí hace frío, mientras que en mi país hace calor.',
        example2Fr: 'Le matin le métro est plein, alors que le soir c\'est calme.',
        example2Es: 'Por la mañana el metro va lleno, mientras que por la noche está tranquilo.',
        tip: 'Parfait pour comparer deux situations ou deux cultures — un sujet fréquent en conversation.'
      },
      {
        id: 'c13', cat: 'conectores', impact: 'Top 4%',
        fr: 'Sinon',
        oral: 'Sinon, ...',
        es: 'Si no / Por otro lado / Aparte de eso',
        phonetic: 'si-non',
        exampleFr: 'On peut marcher, sinon on prend le bus.',
        exampleEs: 'Podemos caminar, si no tomamos el autobús.',
        example2Fr: 'Sinon, tu fais quoi de beau ce week-end ?',
        example2Es: 'Aparte de eso, ¿qué planes buenos tienes este fin de semana?',
        tip: 'Sert aussi à relancer une conversation après un silence : « Sinon, ça va ? ».'
      },
      {
        id: 'c14', cat: 'conectores', impact: 'Top 5%',
        fr: 'À peu près',
        oral: 'À peu près',
        es: 'Más o menos / Aproximadamente',
        phonetic: 'a pö pre',
        exampleFr: 'C\'est à peu près dix minutes à pied.',
        exampleEs: 'Está a más o menos diez minutos a pie.',
        example2Fr: 'Ça coûte à peu près quinze euros par personne.',
        example2Es: 'Cuesta más o menos quince euros por persona.',
        tip: 'Plus naturel que « plus ou moins » pour estimer une distance, une durée ou un prix.'
      },
      {
        id: 'c15', cat: 'conectores', impact: 'Top 1%',
        fr: 'Voilà / Bah / Tu vois',
        audioFr: 'Et voilà ! Bah, tu vois, c\'est simple.',
        oral: 'Et voilà ! / Bah... / Enfin, tu vois...',
        es: 'Listo / Aquí tienes / Pues... / ¿Sabes? (muletillas reales)',
        phonetic: 'vua-la / ba / tü vua',
        exampleFr: 'Et voilà votre monnaie, bonne journée !',
        exampleEs: '¡Aquí tiene su cambio, que tenga un buen día!',
        example2Fr: 'Bah, au début c\'était dur, mais enfin tu vois, maintenant je m\'en sors !',
        example2Es: 'Pues al principio era duro, pero bueno ya sabes, ¡ahora me las arreglo!',
        tip: '« Et voilà » conclut un achat ou une explication ; « Bah / Ben » te laisse une seconde pour réfléchir.'
      },

      // --- SUPER-VERBOS (16) ---
      {
        id: 'v1', cat: 'verbos', impact: 'Top 1%',
        fr: 'Aller + infinitif (Futur proche)',
        audioFr: 'On va prendre un verre.',
        oral: 'Je vais / On va + verbe',
        es: 'Ir a + infinitivo (reemplaza al futuro simple en el 85% del habla)',
        phonetic: 'on va...',
        exampleFr: 'On va prendre un verre après le travail.',
        exampleEs: 'Vamos a tomar algo después del trabajo.',
        example2Fr: 'Je vais acheter une baguette avant de rentrer à la maison.',
        example2Es: 'Voy a comprar una baguette antes de volver a casa.',
        tip: 'Pas besoin de stresser avec le futur simple irrégulier : « je vais / on va + infinitif » couvre la majorité de l\'oral.'
      },
      {
        id: 'v2', cat: 'verbos', impact: 'Top 1%',
        fr: 'Venir de + infinitif',
        audioFr: 'Je viens d\'arriver.',
        oral: 'Je viens de...',
        es: 'Acabar de + infinitivo',
        phonetic: 'zhö vién dö...',
        exampleFr: 'Je viens d\'arriver à la gare.',
        exampleEs: 'Acabo de llegar a la estación.',
        example2Fr: 'On vient de finir le repas, on demande l\'addition ?',
        example2Es: 'Acabamos de terminar la comida, ¿pedimos la cuenta?',
        tip: 'Raccourci précieux pour le passé immédiat sans conjuguer des participes complexes.'
      },
      {
        id: 'v3', cat: 'verbos', impact: 'Top 1%',
        fr: 'Être en train de + infinitif',
        audioFr: 'Je suis en train d\'apprendre le français.',
        oral: 'Chuis en train de...',
        es: 'Estar haciendo algo (ahora mismo)',
        phonetic: 'shüi an tren dö...',
        exampleFr: 'Je suis en train d\'apprendre le français rapidement.',
        exampleEs: 'Estoy aprendiendo francés rápidamente.',
        example2Fr: 'Désolé, je suis en train de payer à la caisse, je te rappelle.',
        example2Es: 'Disculpa, estoy pagando en la caja, te vuelvo a llamar.',
        tip: 'Pour une action en cours maintenant, utilise toujours « être en train de + infinitif ».'
      },
      {
        id: 'v4', cat: 'verbos', impact: 'Top 1%',
        fr: 'Il faut / Il faudrait',
        audioFr: 'Il faut partir. Il faudrait réserver.',
        oral: 'Faut / Faudrait + verbe',
        es: 'Hay que / Haría falta / Tengo que',
        phonetic: 'fo / fo-dre',
        exampleFr: 'Il faut que je parte tôt, il faudrait réserver le billet.',
        exampleEs: 'Tengo que irme temprano, habría que reservar el billete.',
        example2Fr: 'Pour progresser vite, il faut pratiquer un peu chaque jour.',
        example2Es: 'Para progresar rápido, hay que practicar un poco cada día.',
        tip: 'À l\'oral, on supprime presque toujours « il » : « Faut que j\'y aille ».'
      },
      {
        id: 'v5', cat: 'verbos', impact: 'Top 1%',
        fr: 'Je voudrais / Je pourrais',
        audioFr: 'Je voudrais, je pourrais.',
        oral: 'J\'voudrais / J\'pourrais',
        es: 'Quisiera / ¿Podría...? (Cortesía obligatoria)',
        phonetic: 'zhö vu-dre / zhö pu-re',
        exampleFr: 'Bonjour, je voudrais une baguette bien cuite, s\'il vous plaît.',
        exampleEs: 'Buenos días, quisiera una baguette bien horneada, por favor.',
        example2Fr: 'Excusez-moi, je pourrais avoir le plat du jour sans sel ?',
        example2Es: 'Disculpe, ¿podría pedir el plato del día sin sal?',
        tip: 'Dans un magasin en France, « je veux » paraît sec. Utilise toujours le conditionnel : « je voudrais ».'
      },
      {
        id: 'v6', cat: 'verbos', impact: 'Top 2%',
        fr: 'Avoir besoin de',
        audioFr: 'J\'ai besoin d\'un ticket de métro.',
        oral: 'J\'ai besoin de...',
        es: 'Necesitar',
        phonetic: 'zhe bö-zuén dö',
        exampleFr: 'J\'ai besoin d\'un ticket de métro pour aller au centre.',
        exampleEs: 'Necesito un billete de metro para ir al centro.',
        example2Fr: 'Tu as besoin d\'aide pour trouver le quai du train ?',
        example2Es: '¿Necesitas ayuda para encontrar el andén del tren?',
        tip: 'Pour une personne, n\'utilise pas « nécessiter » : dis toujours « avoir besoin de ».'
      },
      {
        id: 'v7', cat: 'verbos', impact: 'Top 2%',
        fr: 'Avoir envie de',
        audioFr: 'J\'ai envie de goûter une vraie crêpe.',
        oral: 'J\'ai envie de...',
        es: 'Tener ganas de / Apetecer',
        phonetic: 'zhe an-vi dö',
        exampleFr: 'J\'ai vraiment envie de goûter une vraie crêpe.',
        exampleEs: 'Tengo muchas ganas de probar una crêpe de verdad.',
        example2Fr: 'On a envie de visiter un musée demain matin.',
        example2Es: 'Tenemos ganas de visitar un museo mañana por la mañana.',
        tip: 'La structure la plus naturelle pour exprimer un désir sans paraître exigeant.'
      },
      {
        id: 'v8', cat: 'verbos', impact: 'Top 2%',
        fr: 'Arriver à + infinitif',
        audioFr: 'J\'arrive pas à comprendre.',
        oral: 'J\'arrive pas à...',
        es: 'Lograr / Conseguir / Poder hacer algo',
        phonetic: 'zha-riv pa a...',
        exampleFr: 'Des fois, j\'arrive pas à comprendre quand ils parlent vite.',
        exampleEs: 'A veces no consigo entender cuando hablan rápido.',
        example2Fr: 'Avec un peu de pratique, j\'arrive mieux à suivre les dialogues.',
        example2Es: 'Con un poco de práctica, consigo seguir mejor los diálogos.',
        tip: '« J\'arrive pas à... » est souvent plus naturel que « je ne peux pas » quand quelque chose demande un effort.'
      },
      {
        id: 'v9', cat: 'verbos', impact: 'Top 2%',
        fr: 'Se rendre compte (que / de)',
        audioFr: 'Je me rends compte.',
        oral: 'Je me rends compte que...',
        es: 'Darse cuenta de',
        phonetic: 'zhö mö ran cont kö',
        exampleFr: 'Je me suis rendu compte que le métro ferme tôt.',
        exampleEs: 'Me di cuenta de que el metro cierra temprano.',
        example2Fr: 'Je me rends compte que j\'utilise déjà plein de mots français.',
        example2Es: 'Me doy cuenta de que ya uso muchísimas palabras francesas.',
        tip: 'Au passé composé, ce verbe utilise l\'auxiliaire « être » : « Je me suis rendu compte ».'
      },
      {
        id: 'v10', cat: 'verbos', impact: 'Top 3%',
        fr: 'S\'en sortir',
        audioFr: 'Je m\'en sors bien !',
        oral: 'Je m\'en sors !',
        es: 'Arreglárselas / Apañárselas / Salir adelante',
        phonetic: 'zhö man sor',
        exampleFr: 'Mon français est A2, mais je m\'en sors bien.',
        exampleEs: 'Mi francés es A2, pero me las arreglo bien.',
        example2Fr: 'Merci, ne vous inquiétez pas, je m\'en sors tout seul !',
        example2Es: 'Gracias, no se preocupe, ¡me las arreglo solo!',
        tip: 'Si quelqu\'un te propose son aide et que tout va bien : « Merci, je m\'en sors ! ».'
      },
      {
        id: 'v11', cat: 'verbos', impact: 'Top 3%',
        fr: 'Avoir l\'air (+ adjectif / de)',
        audioFr: 'Ça a l\'air bon !',
        oral: 'Ça a l\'air bon !',
        es: 'Parecer / Tener pinta de',
        phonetic: 'sa a ler bon',
        exampleFr: 'Ce plat a l\'air délicieux !',
        exampleEs: '¡Este plato tiene una pinta deliciosa!',
        example2Fr: 'Ce quartier a l\'air vraiment sympa pour dîner ce soir.',
        example2Es: 'Este barrio tiene pinta de ser muy agradable para cenar esta noche.',
        tip: 'Économise beaucoup de vocabulaire : « Ça a l\'air super / compliqué / délicieux ».'
      },
      {
        id: 'v12', cat: 'verbos', impact: 'Top 3%',
        fr: 'Avoir l\'habitude de',
        audioFr: 'J\'ai pas l\'habitude.',
        oral: 'J\'ai pas l\'habitude de...',
        es: 'Estar acostumbrado a / Soler',
        phonetic: 'zhe pa la-bi-tüd dö',
        exampleFr: 'Je n\'ai pas l\'habitude de dîner si tard.',
        exampleEs: 'No estoy acostumbrado a cenar tan tarde.',
        example2Fr: 'Maintenant j\'ai l\'habitude de dire bonjour partout.',
        example2Es: 'Ahora ya tengo la costumbre de decir buenos días en todas partes.',
        tip: 'Exprime une routine ou un réflexe habituel au présent ou à l\'imparfait.'
      },
      {
        id: 'v13', cat: 'verbos', impact: 'Top 3%',
        fr: 'Manquer (sujet inversé !)',
        audioFr: 'Tu me manques. Il manque une cuillère.',
        oral: 'Tu me manques / Il manque...',
        es: 'Extrañar (sujeto invertido) / Faltar',
        phonetic: 'tü mö mank',
        exampleFr: 'La France va me manquer !',
        exampleEs: '¡Voy a extrañar Francia!',
        example2Fr: 'Excusez-moi, il manque une cuillère sur la table.',
        example2Es: 'Disculpe, falta una cuchara en la mesa.',
        tip: 'Attention au sujet inversé : la personne ou le lieu absent est le sujet (« Tu me manques », « Il me manque une cuillère »).'
      },
      {
        id: 'v14', cat: 'verbos', impact: 'Top 4%',
        fr: 'Passer (verbe polyvalent)',
        audioFr: 'Je passe chez toi.',
        oral: 'Je passe / On passe...',
        es: 'Pasar (tiempo, por un lugar) / Presentar un examen / Pásame',
        phonetic: 'zhö pas',
        exampleFr: 'Je passe chez toi vers dix-huit heures.',
        exampleEs: 'Paso por tu casa hacia las seis de la tarde.',
        example2Fr: 'Tu peux me passer le sel et la carafe d\'eau, s\'il te plaît ?',
        example2Es: '¿Me puedes pasar la sal y la jarra de agua, por favor?',
        tip: 'Attention : « passer un examen » signifie faire l\'examen ; l\'obtenir se dit « réussir un examen ».'
      },
      {
        id: 'v15', cat: 'verbos', impact: 'Top 4%',
        fr: 'Ça te dit / Ça vous dit (de...)?',
        audioFr: 'Ça te dit ? Ça vous dit ?',
        oral: 'Ça te dit un café ?',
        es: '¿Te apetece...? / ¿Te animas a...?',
        phonetic: 'sa tö di',
        exampleFr: 'Ça te dit d\'aller au musée demain ?',
        exampleEs: '¿Te apetece ir al museo mañana?',
        example2Fr: 'Ça vous dit de prendre un café en terrasse après ?',
        example2Es: '¿Les apetece tomar un café en terraza después?',
        tip: 'La formule numéro 1 pour proposer une sortie. Réponse enthousiaste : « Carrément ! » ou « Oui, grave ! ».'
      },
      {
        id: 'v16', cat: 'verbos', impact: 'Top 4%',
        fr: 'Faire + infinitif',
        audioFr: 'Je fais réparer mon téléphone.',
        oral: 'Je fais réparer...',
        es: 'Hacer que alguien haga algo / Mandar a hacer',
        phonetic: 'zhö fe re-pa-re',
        exampleFr: 'Je dois faire réparer mon téléphone.',
        exampleEs: 'Tengo que mandar a arreglar mi teléfono.',
        example2Fr: 'Je vais faire imprimer mon billet avant d\'aller à la gare.',
        example2Es: 'Voy a mandar a imprimir mi billete antes de ir a la estación.',
        tip: 'Très utile pour les services et démarches : « faire nettoyer », « faire imprimer », « ça me fait plaisir ».'
      },

      // --- ORAL REAL VS LIBRO (15) ---
      {
        id: 'o1', cat: 'oral', impact: 'Top 1%',
        fr: 'Je ne sais pas',
        oral: 'Chais pas',
        es: 'No sé',
        phonetic: 'she pa',
        exampleFr: 'Chais pas où est la sortie du métro.',
        exampleEs: 'No sé dónde está la salida del metro.',
        example2Fr: 'Tu viens au resto ce soir ? — Chais pas encore, je te dis plus tard.',
        example2Es: '¿Vienes al restaurante esta noche? — Todavía no sé, te aviso más tarde.',
        tip: 'En français parlé, le « ne » de la négation disparaît presque toujours ; il reste surtout « pas ».'
      },
      {
        id: 'o2', cat: 'oral', impact: 'Top 1%',
        fr: 'Je suis',
        oral: 'Chuis',
        es: 'Soy / Estoy',
        phonetic: 'shüi',
        exampleFr: 'Chuis désolé, chuis un peu en retard !',
        exampleEs: '¡Lo siento, llego un poco tarde!',
        example2Fr: 'Chuis juste devant la boulangerie, j\'arrive tout de suite.',
        example2Es: 'Estoy justo delante de la panadería, llego enseguida.',
        tip: 'Si tu entends « chuis », ce n\'est pas un nouveau mot : c\'est « je suis » contracté.'
      },
      {
        id: 'o3', cat: 'oral', impact: 'Top 1%',
        fr: 'Il y a / Il n\'y a pas',
        audioFr: 'Il y a. Il n\'y a pas.',
        oral: 'Y\'a / Y\'a pas',
        es: 'Hay / No hay',
        phonetic: 'ya / ya pa',
        exampleFr: 'Y\'a pas de souci, on peut se voir demain !',
        exampleEs: '¡No hay problema, nos podemos ver mañana!',
        example2Fr: 'Y\'a beaucoup de monde dans le métro aujourd\'hui.',
        example2Es: 'Hay mucha gente en el metro hoy.',
        tip: '« Y\'a pas de souci » s\'entend partout en France pour rassurer quelqu\'un.'
      },
      {
        id: 'o4', cat: 'oral', impact: 'Top 1%',
        fr: 'Nous → On + verbe',
        audioFr: 'On va. On mange ensemble ?',
        oral: 'On + verbe (troisième personne du singulier)',
        es: 'Nosotros (95% del habla en Francia usa "On")',
        phonetic: 'on va / on a',
        exampleFr: 'On mange ensemble ce soir ?',
        exampleEs: '¿Cenamos juntos esta noche?',
        example2Fr: 'On a pris le train de midi pour aller à Lyon.',
        example2Es: 'Tomamos el tren de mediodía para ir a Lyon.',
        tip: 'Gain 80/20 énorme : à l\'oral, « On » + conjugaison de il/elle remplace « Nous » dans 95 % des phrases.'
      },
      {
        id: 'o5', cat: 'oral', impact: 'Top 1%',
        fr: 'Tu es / Tu as',
        audioFr: 'Tu es, tu as.',
        oral: 'T\'es / T\'as',
        es: 'Eres / Estás / Tienes',
        phonetic: 'te / ta',
        exampleFr: 'T\'es prêt ? T\'as pris ton manteau ?',
        exampleEs: '¿Estás listo? ¿Cogiste tu abrigo?',
        example2Fr: 'T\'as vu ? Le soleil sort enfin après la pluie !',
        example2Es: '¿Has visto? ¡El sol sale por fin después de la lluvia!',
        tip: 'Devant une voyelle, « tu » fusionne souvent avec le verbe à l\'oral (mais jamais à l\'écrit formel).'
      },
      {
        id: 'o6', cat: 'oral', impact: 'Top 2%',
        fr: 'Ça marche !',
        oral: 'Ça marche / Ok ça marche',
        es: '¡Vale! / ¡Trato hecho! / ¡Perfecto!',
        phonetic: 'sa marsh',
        exampleFr: 'On se retrouve devant la gare à 14h ? — Ça marche !',
        exampleEs: '¿Nos vemos frente a la estación a las 14h? — ¡Vale, perfecto!',
        example2Fr: 'Je t\'envoie l\'adresse par message. — Ok, ça marche, merci !',
        example2Es: 'Te mando la dirección por mensaje. — Vale, perfecto, ¡gracias!',
        tip: 'Remplace le classique « d\'accord » et donne immédiatement un rythme très naturel.'
      },
      {
        id: 'o7', cat: 'oral', impact: 'Top 2%',
        fr: 'C\'est nickel / C\'est carré',
        audioFr: 'C\'est nickel ! C\'est carré !',
        oral: 'Nickel !',
        es: 'Impecable / Perfecto / Genial',
        phonetic: 'ni-kel',
        exampleFr: 'Merci beaucoup, c\'est nickel !',
        exampleEs: '¡Muchas gracias, quedó perfecto!',
        example2Fr: 'Le technicien est passé ce matin, le chauffage marche nickel.',
        example2Es: 'El técnico pasó esta mañana, la calefacción funciona impecable.',
        tip: 'Très utilisé dans les commerces et entre amis quand tout est parfait ou bien fait.'
      },
      {
        id: 'o8', cat: 'oral', impact: 'Top 2%',
        fr: 'Un truc / Un machin',
        audioFr: 'Un truc, un machin.',
        oral: 'Un truc...',
        es: 'Una cosa / Un chisme / Algo (comodín universal)',
        phonetic: 'en trük',
        exampleFr: 'Je dois acheter un truc pour le dîner.',
        exampleEs: 'Tengo que comprar una cosa para la cena.',
        example2Fr: 'Tu connais le truc pour ouvrir la porte de l\'immeuble ?',
        example2Es: '¿Sabes el truco para abrir la puerta del edificio?',
        tip: 'Ton joker universel quand tu oublies un nom précis : « le truc pour ouvrir la porte ».'
      },
      {
        id: 'o9', cat: 'oral', impact: 'Top 2%',
        fr: 'Qu\'est-ce que tu fais ?',
        oral: 'Tu fais quoi ?',
        es: '¿Qué haces?',
        phonetic: 'tü fe cua',
        exampleFr: 'Tu fais quoi ce week-end ? Tu viens d\'où ?',
        exampleEs: '¿Qué haces este fin de semana? ¿De dónde vienes?',
        example2Fr: 'On mange où ce midi ? Tu préfères quoi ?',
        example2Es: '¿Dónde comemos hoy al mediodía? ¿Qué prefieres?',
        tip: 'À l\'oral, le mot interrogatif se place souvent à la fin (sujet + verbe + quoi/où/quand) avec une intonation montante.'
      },
      {
        id: 'o10', cat: 'oral', impact: 'Top 3%',
        fr: 'Carrément ! / Grave !',
        audioFr: 'Carrément ! Grave !',
        oral: 'Carrément !',
        es: '¡Totalmente! / ¡Por supuesto! / ¡Muchísimo!',
        phonetic: 'ca-re-man / grav',
        exampleFr: 'Ça t\'a plu Paris ? — Oui, carrément !',
        exampleEs: '¿Te gustó París? — ¡Sí, totalmente!',
        example2Fr: 'Ça te dit d\'aller voir l\'expo samedi ? — Grave, j\'adore !',
        example2Es: '¿Te apetece ir a ver la expo el sábado? — ¡Totalmente, me encanta!',
        tip: '« Carrément » fonctionne dans tout contexte informel ; « grave » s\'emploie surtout entre amis.'
      },
      {
        id: 'o11', cat: 'oral', impact: 'Top 3%',
        fr: 'C\'est pas grave / T\'inquiète',
        audioFr: 'C\'est pas grave, t\'inquiète.',
        oral: 'T\'inquiète (pas)',
        es: 'No pasa nada / No te preocupes',
        phonetic: 'ten-kiet',
        exampleFr: 'Désolé pour mon accent ! — T\'inquiète, je te comprends très bien.',
        exampleEs: '¡Perdón por mi acento! — Tranqui, te entiendo muy bien.',
        example2Fr: 'J\'ai oublié mon parapluie ! — C\'est pas grave, on partage le mien.',
        example2Es: '¡Olvidé mi paraguas! — No pasa nada, compartimos el mío.',
        tip: 'Avec un inconnu ou en contexte formel, préfère « Ne vous inquiétez pas » ou « Ce n\'est pas grave ».'
      },
      {
        id: 'o12', cat: 'oral', impact: 'Top 3%',
        fr: 'C\'est bon / J\'en ai marre',
        audioFr: 'C\'est bon ! J\'en ai marre !',
        oral: 'C\'est bon !',
        es: 'Ya está / Listo / Es suficiente (o "estoy harto")',
        phonetic: 'se bon / zhan-ne mar',
        exampleFr: 'C\'est bon, j\'ai trouvé mon billet !',
        exampleEs: '¡Listo, encontré mi billete!',
        example2Fr: 'J\'en ai marre de cette pluie, j\'ai envie de soleil.',
        example2Es: 'Estoy harto de esta lluvia, tengo ganas de sol.',
        tip: '« C\'est bon ? » à la caisse ou au restaurant signifie « Tout est prêt / ça suffit ? ».'
      },
      {
        id: 'o13', cat: 'oral', impact: 'Top 4%',
        fr: 'Avoir la flemme',
        audioFr: 'J\'ai la flemme.',
        oral: 'J\'ai la flemme',
        es: 'Tener pereza / Qué flojera',
        phonetic: 'zhe la flem',
        exampleFr: 'J\'ai la flemme de cuisiner ce soir, on commande ?',
        exampleEs: 'Me da pereza cocinar esta noche, ¿pedimos comida?',
        example2Fr: 'Il fait trop froid dehors, j\'ai la flemme de sortir.',
        example2Es: 'Hace demasiado frío afuera, me da pereza salir.',
        tip: 'Expression culturelle incontournable entre amis et collègues en France.'
      },
      {
        id: 'o14', cat: 'oral', impact: 'Top 4%',
        fr: 'C\'est ouf / C\'est relou',
        audioFr: 'C\'est ouf ! C\'est relou !',
        oral: 'C\'est un truc de ouf !',
        es: 'Es una locura (verlan de fou) / Es pesado-molesto (verlan de lourd)',
        phonetic: 'se uf / se rö-lu',
        exampleFr: 'La queue au musée était relou, mais l\'expo était ouf.',
        exampleEs: 'La cola en el museo era pesada, pero la expo era increíble.',
        example2Fr: 'T\'as appris tout ça en trois semaines ? C\'est un truc de ouf !',
        example2Es: '¿Aprendiste todo eso en tres semanas? ¡Es una locura!',
        tip: 'Pas obligatoire de parler en verlan, mais reconnaître « ouf » et « relou » t\'aide à suivre la conversation.'
      },
      {
        id: 'o15', cat: 'oral', impact: 'Top 1%',
        fr: 'Ça fait... (durée / prix / émotion)',
        audioFr: 'Ça fait deux semaines que je suis ici. Ça fait plaisir !',
        oral: 'Ça fait combien ? / Ça fait plaisir !',
        es: 'Hace... (duración) / Son... (precio) / Me alegra ("ça fait plaisir")',
        phonetic: 'sa fe',
        exampleFr: 'Ça fait deux mois que j\'habite ici, ça passe trop vite !',
        exampleEs: 'Hace dos meses que vivo aquí, ¡pasa demasiado rápido!',
        example2Fr: 'Ça fait combien ? — Ça fait quinze euros. Merci, ça fait plaisir !',
        example2Es: '¿Cuánto es? — Son quince euros. ¡Gracias, qué gusto!',
        tip: 'Structure polyvalente : exprime une durée (« ça fait 2 semaines que... »), un prix (« ça fait combien ? ») ou un plaisir.'
      },

      // --- SUPERVIVENCIA EN FRANCIA (14) ---
      {
        id: 's1', cat: 'supervivencia', impact: 'Top 1%',
        fr: 'Vous pouvez répéter un peu plus lentement, s\'il vous plaît ?',
        oral: 'Pardon, vous pouvez parler un peu moins vite ?',
        es: '¿Puede repetir un poco más despacio, por favor?',
        phonetic: 'vu pu-ve re-pe-te en pö plü lan-tö-man',
        exampleFr: 'Excusez-moi, j\'apprends le français, vous pouvez répéter plus lentement ?',
        exampleEs: 'Disculpe, estoy aprendiendo francés, ¿puede repetir más lento?',
        example2Fr: 'Pardon, je n\'ai pas bien entendu, vous pouvez répéter le numéro de voie ?',
        example2Es: 'Perdón, no escuché bien, ¿puede repetir el número de vía?',
        tip: 'Ta phrase numéro 1 d\'autonomie : préciser « j\'apprends le français » rend presque toujours ton interlocuteur plus patient.'
      },
      {
        id: 's2', cat: 'supervivencia', impact: 'Top 1%',
        fr: 'Comment on dit « ... » en français ?',
        audioFr: 'Comment on dit ça en français ?',
        oral: 'Ça s\'appelle comment, ça ?',
        es: '¿Cómo se dice "..." en francés? / ¿Cómo se llama esto?',
        phonetic: 'sa sa-pel co-man, sa',
        exampleFr: 'Excusez-moi, ça s\'appelle comment ce gâteau ?',
        exampleEs: 'Disculpe, ¿cómo se llama este pastel?',
        example2Fr: 'Comment on dit ça en français ? Ah, un ticket de caisse !',
        example2Es: '¿Cómo se dice eso en francés? ¡Ah, un recibo!',
        tip: 'Transforme chaque achat ou échange en mini-leçon de vocabulaire en situation réelle.'
      },
      {
        id: 's3', cat: 'supervivencia', impact: 'Top 1%',
        fr: 'Sur place ou à emporter ?',
        oral: 'C\'est pour manger ici ou à emporter ?',
        es: '¿Para tomar aquí o para llevar?',
        phonetic: 'sür plas u a an-por-te',
        exampleFr: 'Un café allongé, à emporter s\'il vous plaît.',
        exampleEs: 'Un café largo, para llevar por favor.',
        example2Fr: 'On va manger sur place, il y a une table libre au soleil.',
        example2Es: 'Vamos a comer aquí, hay una mesa libre al sol.',
        tip: 'Question posée dans chaque boulangerie et café. Réponds simplement « Sur place » ou « À emporter ».'
      },
      {
        id: 's4', cat: 'supervivencia', impact: 'Top 1%',
        fr: 'Une carafe d\'eau / L\'addition, s\'il vous plaît',
        audioFr: 'Une carafe d\'eau et l\'addition, s\'il vous plaît.',
        oral: 'On pourrait avoir une carafe d\'eau ?',
        es: 'Una jarra de agua (gratis en Francia) / La cuenta, por favor',
        phonetic: 'ün ca-raf do / la-di-sion',
        exampleFr: 'Excusez-moi, on pourrait avoir une carafe d\'eau et l\'addition ?',
        exampleEs: 'Disculpe, ¿nos podría traer una jarra de agua y la cuenta?',
        example2Fr: 'Pour commencer, une carafe d\'eau bien fraîche, s\'il vous plaît.',
        example2Es: 'Para empezar, una jarra de agua bien fría, por favor.',
        tip: 'Par la loi en France, « une carafe d\'eau » est gratuite au restaurant. Demander seulement « de l\'eau » peut amener une bouteille payante.'
      },
      {
        id: 's5', cat: 'supervivencia', impact: 'Top 2%',
        fr: 'Je peux payer sans contact / par carte ?',
        audioFr: 'Je peux payer sans contact ou par carte ?',
        oral: 'Vous prenez la carte ?',
        es: '¿Puedo pagar sin contacto / con tarjeta?',
        phonetic: 'vu prö-ne la cart',
        exampleFr: 'Bonjour, je peux payer sans contact ? — Oui, allez-y.',
        exampleEs: 'Buenos días, ¿puedo pagar sin contacto? — Sí, adelante.',
        example2Fr: 'Excusez-moi, vous prenez la carte même pour une baguette ?',
        example2Es: 'Disculpe, ¿aceptan tarjeta incluso por una baguette?',
        tip: '« Allez-y » signifie « vous pouvez approcher votre carte / passez ».'
      },
      {
        id: 's6', cat: 'supervivencia', impact: 'Top 2%',
        fr: 'Je regarde juste, merci !',
        oral: 'Je fais juste un tour, merci.',
        es: 'Solo estoy mirando, ¡gracias!',
        phonetic: 'zhö rö-gard zhüst, mer-si',
        exampleFr: 'Bonjour ! Je peux vous aider ? — Bonjour, je regarde juste, merci.',
        exampleEs: '¡Buenos días! ¿Le puedo ayudar? — Buenos días, solo miro, gracias.',
        example2Fr: 'Je fais juste un petit tour, je vous appelle si j\'ai besoin d\'aide.',
        example2Es: 'Solo doy una vueltita, le aviso si necesito ayuda.',
        tip: 'Pense à dire toujours « Bonjour » dès que tu entres dans un petit commerce en France.'
      },
      {
        id: 's7', cat: 'supervivencia', impact: 'Top 2%',
        fr: 'Est-ce que ce train va bien à... ?',
        audioFr: 'Est-ce que ce train va bien à Lyon ?',
        oral: 'C\'est bien le quai pour... ?',
        es: '¿Este tren sí va a...? / ¿Es este el andén para...?',
        phonetic: 'se bién lö ke pur',
        exampleFr: 'Excusez-moi, c\'est bien le quai pour Lyon Part-Dieu ?',
        exampleEs: 'Disculpe, ¿es este el andén para Lyon Part-Dieu?',
        example2Fr: 'Pardon, est-ce que ce bus va bien jusqu\'au centre-ville ?',
        example2Es: 'Perdón, ¿este autobús sí va hasta el centro de la ciudad?',
        tip: 'Ajouter « bien » sert à confirmer une information (« c\'est bien ce train ? »). Très pratique en gare.'
      },
      {
        id: 's8', cat: 'supervivencia', impact: 'Top 2%',
        fr: 'Vous descendez au prochain arrêt ?',
        oral: 'Pardon, je descends !',
        es: '¿Se baja en la próxima parada? / ¡Permiso, bajo!',
        phonetic: 'vu de-san-de o pro-shen a-re',
        exampleFr: 'Excusez-moi, vous descendez au prochain arrêt ?',
        exampleEs: 'Disculpe, ¿baja en la próxima parada?',
        example2Fr: 'Pardon, je descends ici, merci beaucoup !',
        example2Es: '¡Permiso, me bajo aquí, muchas gracias!',
        tip: 'Indispensable dans le métro ou le bus aux heures de pointe pour avancer poliment vers la porte.'
      },
      {
        id: 's9', cat: 'supervivencia', impact: 'Top 3%',
        fr: 'J\'ai mal à... / Vous avez quelque chose pour... ?',
        audioFr: 'J\'ai mal à la gorge. Vous avez quelque chose pour la douleur ?',
        oral: 'J\'ai mal à la gorge depuis deux jours.',
        es: 'Me duele... / ¿Tiene algo para...?',
        phonetic: 'zhe mal a la gorzh',
        exampleFr: 'Bonjour, j\'ai mal à la tête et de la fièvre, vous avez quelque chose sans ordonnance ?',
        exampleEs: 'Buenos días, tengo dolor de cabeza y fiebre, ¿tiene algo sin receta?',
        example2Fr: 'J\'ai mal à la gorge depuis hier soir, vous me conseillez quoi ?',
        example2Es: 'Me duele la garganta desde anoche, ¿qué me aconseja?',
        tip: '« Sans ordonnance » = sans prescription médicale. Les pharmaciens en France donnent d\'excellents conseils.'
      },
      {
        id: 's10', cat: 'supervivencia', impact: 'Top 3%',
        fr: 'Est-ce qu\'il y aurait un problème avec... ?',
        audioFr: 'J\'ai un petit souci avec ma réservation.',
        oral: 'J\'ai un petit souci avec...',
        es: 'Tengo un pequeño problema con... (cortés y efectivo)',
        phonetic: 'zhe en pö-ti su-si a-vek',
        exampleFr: 'Bonjour, j\'ai un petit souci avec ma réservation.',
        exampleEs: 'Buenos días, tengo un pequeño problema con mi reserva.',
        example2Fr: 'Excusez-moi, j\'ai un petit souci avec mon ticket de métro, il ne marche pas.',
        example2Es: 'Disculpe, tengo un pequeño problema con mi billete de metro, no funciona.',
        tip: 'Adoucir une réclamation avec « un petit souci » ouvre beaucoup plus de portes qu\'un ton brusque.'
      },
      {
        id: 's11', cat: 'supervivencia', impact: 'Top 3%',
        fr: 'Bonne journée ! / Bon courage !',
        audioFr: 'Bonne journée ! Bon courage !',
        oral: 'Merci, bonne journée !',
        es: '¡Que tenga buen día! / ¡Mucho ánimo (con el trabajo)!',
        phonetic: 'bon zhur-ne / bon cu-razh',
        exampleFr: 'Merci beaucoup, bonne fin de journée et bon courage !',
        exampleEs: '¡Muchas gracias, buena tarde y mucho ánimo!',
        example2Fr: 'Merci pour votre aide, bonne soirée et à bientôt !',
        example2Es: 'Gracias por su ayuda, ¡buena noche y hasta pronto!',
        tip: 'Terminer un échange par « Bonne journée / Bonne soirée » est un vrai réflexe culturel en France.'
      },
      {
        id: 's12', cat: 'supervivencia', impact: 'Top 3%',
        fr: 'Je n\'ai pas bien compris, vous voulez dire que... ?',
        audioFr: 'Si j\'ai bien compris, vous voulez dire que...',
        oral: 'Si j\'ai bien compris, ...',
        es: 'Si entendí bien, ... (para confirmar datos clave)',
        phonetic: 'si zhe bién con-pri',
        exampleFr: 'Si j\'ai bien compris, je dois revenir demain matin avec mon passeport ?',
        exampleEs: 'Si entendí bien, ¿debo volver mañana por la mañana con mi pasaporte?',
        example2Fr: 'Pardon, vous voulez dire que le train part désormais de la voie G ?',
        example2Es: 'Perdón, ¿quiere decir que el tren sale ahora desde la vía G?',
        tip: 'Permet de confirmer une heure, un document ou une adresse sans malentendu.'
      },
      {
        id: 's13', cat: 'supervivencia', impact: 'Top 1%',
        fr: 'Nombres 70–99 et heure 24h (70 / 80 / 90)',
        audioFr: 'Soixante-dix, quatre-vingts, quatre-vingt-dix, dix-neuf heures trente.',
        oral: 'Soixante-dix / Quatre-vingts / Quatre-vingt-dix',
        es: '70 (60+10), 80 (4×20), 90 (4×20+10) + horas: et quart / et demie / 19h30',
        phonetic: 'sua-sant-dis / catr-ven / catr-ven-dis',
        exampleFr: 'Ça fait quatre-vingt-dix euros ou soixante-quinze euros avec la réduction ?',
        exampleEs: '¿Son noventa euros o setenta y cinco euros con el descuento?',
        example2Fr: 'Le train part à dix-neuf heures trente, on se retrouve à sept heures et quart ?',
        example2Es: 'El tren sale a las 19:30, ¿nos vemos a las siete y cuarto?',
        tip: 'Point clé aux caisses et dans les gares : 75 = soixante-quinze (60+15), 80 = quatre-vingts, 95 = quatre-vingt-quinze (80+15). Les horaires officiels utilisent le format 24h.'
      },
      {
        id: 's14', cat: 'supervivencia', impact: 'Top 2%',
        fr: 'Poser une question / Demander un renseignement',
        audioFr: 'Excusez-moi, je peux vous poser une question ?',
        oral: 'Je peux vous poser une petite question ?',
        es: 'Hacer una pregunta / Pedir información (nunca "demander une question")',
        phonetic: 'zhö pö vu po-ze ün kes-tion',
        exampleFr: 'Bonjour, excusez-moi, je peux vous poser une petite question ?',
        exampleEs: 'Buenos días, disculpe, ¿le puedo hacer una pequeña pregunta?',
        example2Fr: 'Je viens demander un renseignement pour le billet de train.',
        example2Es: 'Vengo a pedir información sobre el billete de tren.',
        tip: 'En français, on « pose » une question (« poser une question »), tandis que « demander » sert à réclamer ou solliciter quelque chose.'
      },

      // --- ATAJOS GRAMATICALES (10) ---
      {
        id: 'g1', cat: 'gramatica', impact: 'Top 1%',
        fr: 'Passé composé · avoir ou être',
        audioFr: 'J\'ai mangé. Je suis allé.',
        oral: 'J\'ai mangé / Je suis allé',
        es: 'Acción terminada en el pasado (14 verbos de movimiento + reflexivos usan ÊTRE)',
        phonetic: 'zhe man-zhe / zhö süi za-le',
        exampleFr: 'Hier, je suis sorti tôt et j\'ai visité le quartier.',
        exampleEs: 'Ayer salí temprano y visité el barrio.',
        example2Fr: 'Je suis rentré tard, mais j\'ai super bien mangé avec mes amis.',
        example2Es: 'Volví tarde a casa, pero comí súper bien con mis amigos.',
        tip: 'Les 6 verbes avec ÊTRE les plus fréquents : aller, venir, arriver, partir, sortir, rester (+ tous les verbes pronominaux).'
      },
      {
        id: 'g2', cat: 'gramatica', impact: 'Top 1%',
        fr: 'Imparfait ou passé composé',
        audioFr: 'Il faisait beau, alors j\'ai pris un café.',
        oral: 'C\'était / Il faisait ou J\'ai fait',
        es: 'Imparfait = escenario, clima, emoción, hábito. Passé Composé = evento puntual.',
        phonetic: 'se-te / il fö-ze',
        exampleFr: 'Il faisait beau et j\'étais fatigué, alors j\'ai pris un café.',
        exampleEs: 'Hacía buen tiempo y estaba cansado, así que me tomé un café.',
        example2Fr: 'Au début, je ne comprenais pas tout, mais hier j\'ai tenu toute une conversation.',
        example2Es: 'Al principio no entendía todo, pero ayer mantuve toda una conversación.',
        tip: 'Règle 80/20 : décor, météo, émotion ou habitude = Imparfait (« c\'était, j\'avais, j\'étais ») ; action précise = Passé composé.'
      },
      {
        id: 'g3', cat: 'gramatica', impact: 'Top 2%',
        fr: 'Pronom « Y » (lieu / à + chose)',
        audioFr: 'J\'y vais ! On y va !',
        oral: 'J\'y vais ! / On y va !',
        es: 'Reemplaza un lugar o "à + cosa"',
        phonetic: 'zhi ve / on i va',
        exampleFr: 'Tu vas au supermarché ? — Oui, j\'y vais maintenant !',
        exampleEs: '¿Vas al supermercado? — ¡Sí, voy para allá ahora!',
        example2Fr: 'On est prêts ? Allez, on y va !',
        example2Es: '¿Estamos listos? ¡Venga, vámonos!',
        tip: 'Mémorise 3 réflexes immédiats : « On y va », « J\'y vais », « J\'y pense ».'
      },
      {
        id: 'g4', cat: 'gramatica', impact: 'Top 2%',
        fr: 'Pronom « EN » (quantité / de + chose)',
        audioFr: 'J\'en veux deux. J\'en ai pas.',
        oral: 'J\'en veux deux / J\'en ai pas',
        es: 'Reemplaza "de + cosa" o sustantivo tras número/cantidad',
        phonetic: 'zhan vö dö / zhan-ne pa',
        exampleFr: 'Des baguettes ? J\'en prends deux, s\'il vous plaît.',
        exampleEs: '¿Baguettes? Llevo dos, por favor.',
        example2Fr: 'Tu as de la monnaie ? — Désolé, je n\'en ai pas sur moi.',
        example2Es: '¿Tienes cambio suelto? — Lo siento, no llevo encima.',
        tip: 'Devant un chiffre ou une quantité, le pronom « en » est obligatoire avant le verbe : « J\'en prends deux ».'
      },
      {
        id: 'g5', cat: 'gramatica', impact: 'Top 2%',
        fr: 'C\'est ou Il est',
        audioFr: 'C\'est un bon resto, il est super !',
        oral: 'C\'est génial / C\'est un ami',
        es: 'C\'est + artículo/nombre o comentario general. Il est + adjetivo/profesión sola.',
        phonetic: 'se zhe-nial / i le',
        exampleFr: 'C\'est un bon resto, c\'est super !',
        exampleEs: 'Es un buen restaurante, ¡es genial!',
        example2Fr: 'Mon voisin est français, il est vraiment sympa.',
        example2Es: 'Mi vecino es francés, es muy simpático.',
        tip: 'Pour commenter une situation ou un objet avec un article, utilise « C\'est » (« C\'est génial », « C\'est un bon resto »).'
      },
      {
        id: 'g6', cat: 'gramatica', impact: 'Top 3%',
        fr: 'Depuis / Pendant / Dans (Temps)',
        audioFr: 'Depuis deux mois, pendant une heure, dans trois jours.',
        oral: 'Depuis 2 mois / Dans 3 jours',
        es: 'Depuis = desde hace (sigue) · Pendant = durante · Dans = dentro de (futuro)',
        phonetic: 'dö-püi / pan-dan / dan',
        exampleFr: 'Je suis ici depuis trois mois et je repars dans trois semaines.',
        exampleEs: 'Estoy aquí desde hace tres meses y vuelvo dentro de tres semanas.',
        example2Fr: 'J\'ai étudié le français pendant une heure, puis je suis sorti marcher.',
        example2Es: 'Estudié francés durante una hora, y luego salí a caminar.',
        tip: '« Depuis » = durée toujours en cours · « Pendant » = durée fermée · « Dans » = futur (« dans six mois »).'
      },
      {
        id: 'g7', cat: 'gramatica', impact: 'Top 3%',
        fr: 'Pour ou Par (piège fréquent)',
        audioFr: 'Pour travailler. Par hasard.',
        oral: 'Pour travailler / Par hasard',
        es: 'Pour = objetivo, destinatario, duración prevista · Par = medio, lugar de paso, causa',
        phonetic: 'pur / par',
        exampleFr: 'Je suis venu en France pour étudier, et j\'ai trouvé ce café par hasard.',
        exampleEs: 'Vine a Francia para estudiar y encontré este café por casualidad.',
        example2Fr: 'Merci pour ton aide, on peut payer par carte ici.',
        example2Es: 'Gracias por tu ayuda, podemos pagar con tarjeta aquí.',
        tip: 'Attention : « Merci POUR » (+ nom) ou « Merci DE » (+ infinitif) ; « par » indique le moyen (« par carte », « par hasard »).'
      },
      {
        id: 'g8', cat: 'gramatica', impact: 'Top 3%',
        fr: 'Négations 80/20 : Plus / Jamais / Rien',
        audioFr: 'Il n\'y a plus de place. Je n\'ai rien compris.',
        oral: 'J\'ai plus de... / Je comprends rien',
        es: 'Ne... plus (ya no) · Ne... jamais (nunca) · Ne... rien (nada)',
        phonetic: 'zhe plü dö / zhö con-pran rién',
        exampleFr: 'Il n\'y a plus de place dans le train.',
        exampleEs: 'Ya no queda sitio en el tren.',
        example2Fr: 'Je n\'ai rien compris au début, mais je ne baisse jamais les bras.',
        example2Es: 'No entendí nada al principio, pero nunca me rindo.',
        tip: 'Au passé composé, « rien / jamais / plus » se placent entre l\'auxiliaire et le participe : « J\'ai rien vu ».'
      },
      {
        id: 'g9', cat: 'gramatica', impact: 'Top 2%',
        fr: 'Savoir ou Connaître',
        audioFr: 'Je sais où c\'est, je connais bien ce quartier.',
        oral: 'Je sais + verbe/phrase · Je connais + lieu/personne',
        es: 'Savoir = saber un dato o habilidad · Connaître = conocer un lugar, persona o cosa',
        phonetic: 'zhö se / zhö co-ne',
        exampleFr: 'Je connais un bon bar dans ce quartier, mais je ne sais pas s\'il est ouvert.',
        exampleEs: 'Conozco un buen bar en este barrio, pero no sé si está abierto.',
        example2Fr: 'Tu connais Lyon ? Oui, et je sais prendre le métro tout seul !',
        example2Es: '¿Conoces Lyon? ¡Sí, y sé tomar el metro solo!',
        tip: 'Avec un nom (lieu, personne, restaurant) utilise toujours « connaître » ; avec un verbe ou « où / si / que », utilise « savoir ».'
      },
      {
        id: 'g10', cat: 'gramatica', impact: 'Top 2%',
        fr: 'C\'est bon ou C\'est bien',
        audioFr: 'Ce gâteau, c\'est bon ! Et ce quartier, c\'est bien !',
        oral: 'C\'est bon (goût / prêt) · C\'est bien (qualité / idée)',
        es: 'C\'est bon = rico (comida) o "ya está" · C\'est bien = está bien / buena idea / buena calidad',
        phonetic: 'se bon / se bién',
        exampleFr: 'Franchement, ce plat c\'est trop bon ! Et le service ici, c\'est vraiment bien.',
        exampleEs: 'Sinceramente, ¡este plato está riquísimo! Y el servicio aquí es muy bueno.',
        example2Fr: 'Tu parles déjà bien français, c\'est bien ! — C\'est bon, on y va ?',
        example2Es: 'Ya hablas bien francés, ¡está genial! — ¿Listo, nos vamos?',
        tip: 'Utilise « c\'est bien » pour une idée ou une qualité générale ; réserve « c\'est bon » pour le goût (cuisine) ou pour dire « prêt / ça suffit ».'
      }
    ];

    // =========================================================================
    // 2. ACTIVE SENTENCE BUILDER & CLOZE EXERCISES (20 ITEMS — IMMERSION FR)
    // =========================================================================
    export const EXERCISES = [
      {
        id: 'ex1', type: 'tiles', cat: 'conectores',
        promptEs: 'Relie la cause (il pleut trop) et la conséquence (prendre un café) en français oral :',
        answer: 'Il pleut trop, du coup on va prendre un café.',
        tokens: ['Il pleut trop,', 'du coup', 'on va', 'prendre', 'un café.'],
        distractors: ['alors que', 'nous allons prendre'],
        note: '« Du coup » + « on va + infinitif » est la combinaison la plus naturelle du français actuel.'
      },
      {
        id: 'ex2', type: 'tiles', cat: 'verbos',
        promptEs: 'Exprime un passé récent (arriver à la gare) + un besoin (un billet) :',
        answer: 'Je viens d\'arriver à la gare et j\'ai besoin d\'un billet.',
        tokens: ['Je viens', 'd\'arriver', 'à la gare', 'et j\'ai besoin', 'd\'un billet.'],
        distractors: ['je suis arrivé', 'je nécessite'],
        note: 'Utilise « venir de + infinitif » pour le passé récent et « avoir besoin de » pour exprimer un besoin.'
      },
      {
        id: 'ex3', type: 'tiles', cat: 'supervivencia',
        promptEs: 'Demande poliment à quelqu\'un de répéter moins vite :',
        answer: 'Excusez-moi, vous pouvez répéter un peu plus lentement, s\'il vous plaît ?',
        tokens: ['Excusez-moi,', 'vous pouvez', 'répéter', 'un peu plus lentement,', 's\'il vous plaît ?'],
        distractors: ['répétez', 'trop vite'],
        note: 'Commencer par « Excusez-moi » et utiliser « vous pouvez » garantit toujours une réponse aimable.'
      },
      {
        id: 'ex4', type: 'tiles', cat: 'verbos',
        promptEs: 'Précise que tu apprends le français en ce moment et que tu te débrouilles bien :',
        answer: 'En fait, je suis en train d\'apprendre le français et je m\'en sors bien.',
        tokens: ['En fait,', 'je suis en train', 'd\'apprendre', 'le français', 'et je m\'en sors bien.'],
        distractors: ['Au fait,', 'je suis apprenant'],
        note: 'Action en cours = « être en train de ». « S\'en sortir » = se débrouiller.'
      },
      {
        id: 'ex5', type: 'tiles', cat: 'supervivencia',
        promptEs: 'Commande poliment deux baguettes pour les emporter à la maison :',
        answer: 'Bonjour, je voudrais deux baguettes à emporter, s\'il vous plaît.',
        tokens: ['Bonjour,', 'je voudrais', 'deux baguettes', 'à emporter,', 's\'il vous plaît.'],
        distractors: ['je veux', 'sur place'],
        note: 'À la boulangerie : « Bonjour » + « je voudrais » + « à emporter » = réflexe 100 % local.'
      },
      {
        id: 'ex6', type: 'tiles', cat: 'gramatica',
        promptEs: 'Indique depuis quand tu es en France (2 mois) et quand tu rentres (3 semaines) :',
        answer: 'Je suis en France depuis deux mois et je rentre dans trois semaines.',
        tokens: ['Je suis en France', 'depuis deux mois', 'et je rentre', 'dans trois semaines.'],
        distractors: ['pendant deux mois', 'en trois semaines.'],
        note: '« Depuis » = durée qui continue encore. « Dans » = moment dans le futur.'
      },
      {
        id: 'ex7', type: 'tiles', cat: 'oral',
        promptEs: 'Propose à un ami de boire un verre ce soir et réponds avec enthousiasme :',
        answer: 'Ça te dit de prendre un verre ce soir ? Oui, carrément !',
        tokens: ['Ça te dit', 'de prendre un verre', 'ce soir ?', 'Oui,', 'carrément !'],
        distractors: ['Tu aimes', 'tant pis !'],
        note: '« Ça te dit de... ? » est l\'invitation informelle numéro 1 en France.'
      },
      {
        id: 'ex8', type: 'tiles', cat: 'conectores',
        promptEs: 'Oppose deux idées : l\'appartement est petit, mais son emplacement est idéal :',
        answer: 'L\'appart est petit, par contre il est super bien placé.',
        tokens: ['L\'appart est petit,', 'par contre', 'il est', 'super bien placé.'],
        distractors: ['du coup', 'c\'est un'],
        note: '« L\'appart » est le diminutif courant d\'appartement. « Par contre » marque le contraste.'
      },
      {
        id: 'ex9', type: 'tiles', cat: 'gramatica',
        promptEs: 'Raconte hier : décor météo (froid) + conséquence (rester à la maison) :',
        answer: 'Hier il faisait froid, du coup je suis resté à la maison.',
        tokens: ['Hier', 'il faisait froid,', 'du coup', 'je suis resté', 'à la maison.'],
        distractors: ['il a fait froid,', 'j\'ai resté'],
        note: 'Météo / contexte = Imparfait (« il faisait »). « Rester » utilise ÊTRE au passé composé (« je suis resté »).'
      },
      {
        id: 'ex10', type: 'tiles', cat: 'verbos',
        promptEs: 'Explique que tu ne réussis pas toujours à comprendre le français très rapide :',
        answer: 'Parfois, j\'arrive pas à comprendre quand ils parlent très vite.',
        tokens: ['Parfois,', 'j\'arrive pas à', 'comprendre', 'quand ils parlent', 'très vite.'],
        distractors: ['je manque de', 'pendant ils parlent'],
        note: '« Arriver à + infinitif » exprime la capacité ou la réussite. À l\'oral, le « ne » disparaît.'
      },
      {
        id: 'ex11', type: 'cloze', cat: 'conectores',
        promptEs: 'Complète avec l\'expression de résignation (« ce n\'est pas grave, dommage ») :',
        before: 'Il n\'y a plus de croissants ?',
        after: ', je prends un pain au chocolat.',
        accepted: ['Tant pis', 'tant pis'],
        hint: 'Deux mots, commence par « T... »',
        note: '« Tant pis » exprime une résignation simple. Son contraire est « Tant mieux ».'
      },
      {
        id: 'ex12', type: 'cloze', cat: 'gramatica',
        promptEs: 'Complète avec le pronom obligatoire devant une quantité (« deux ») :',
        before: 'Des croissants ? J\'',
        after: 'prends deux, s\'il vous plaît.',
        accepted: ['en'],
        hint: 'Pronom de 2 lettres qui remplace « de croissants »',
        note: 'En français, on ne laisse jamais le verbe sans pronom devant une quantité : toujours « j\'en prends deux ».'
      },
      {
        id: 'ex13', type: 'cloze', cat: 'verbos',
        promptEs: 'Complète la structure impersonnelle d\'obligation :',
        before: 'Il',
        after: 'que je parte avant 18h.',
        accepted: ['faut'],
        hint: 'Verbe « falloir » au présent (4 lettres)',
        note: '« Il faut » + infinitif ou « il faut que » + subjonctif est incontournable.'
      },
      {
        id: 'ex14', type: 'cloze', cat: 'supervivencia',
        promptEs: 'Demande l\'eau gratuite du robinet dans un restaurant en France :',
        before: 'On pourrait avoir une',
        after: 'd\'eau, s\'il vous plaît ?',
        accepted: ['carafe'],
        hint: 'Mot féminin de 6 lettres',
        note: '« Une carafe d\'eau » est toujours gratuite par la loi dans les restaurants en France.'
      },
      {
        id: 'ex15', type: 'cloze', cat: 'gramatica',
        promptEs: 'Complète le verbe qui exprime la nostalgie (attention au sujet inversé !) :',
        before: 'La France va me',
        after: '!',
        accepted: ['manquer'],
        hint: 'Infinitif de 7 lettres',
        note: 'En français, la chose ou la personne qui nous manque est le sujet : « La France va me manquer ».'
      },
      {
        id: 'ex16', type: 'cloze', cat: 'oral',
        promptEs: 'Réponds « d\'accord / parfait » en français oral naturel :',
        before: 'On se voit à 19h devant le métro ? — Oui, ça',
        after: '!',
        accepted: ['marche'],
        hint: 'Verbe « marcher » au présent',
        note: '« Ça marche ! » est la réponse la plus naturelle pour confirmer un rendez-vous.'
      },
      {
        id: 'ex17', type: 'cloze', cat: 'conectores',
        promptEs: 'Introduis un changement de sujet ou une question qui te vient à l\'esprit :',
        before: '',
        after: ', tu connais un bon bar par ici ?',
        accepted: ['Au fait', 'au fait'],
        hint: 'Deux mots (à ne pas confondre avec « En fait »)',
        note: '« Au fait » change de sujet ; « En fait » précise ou corrige une information.'
      },
      {
        id: 'ex18', type: 'cloze', cat: 'gramatica',
        promptEs: 'Complète avec le pronom qui remplace le lieu (« au musée ») :',
        before: 'Tu vas au musée ? — Oui, j\'',
        after: 'vais maintenant !',
        accepted: ['y'],
        hint: 'Une seule lettre',
        note: '« Y » remplace tout lieu introduit par à / au / en / dans.'
      },
      {
        id: 'ex19', type: 'tiles', cat: 'gramatica',
        promptEs: 'Dis depuis combien de temps tu es ici (2 semaines) et que tu connais le quartier :',
        answer: 'Ça fait deux semaines que je suis ici et je connais déjà bien le quartier.',
        tokens: ['Ça fait deux semaines', 'que je suis ici', 'et je connais', 'déjà bien', 'le quartier.'],
        distractors: ['je sais déjà', 'il fait deux semaines'],
        note: 'Durée : « Ça fait + temps + que... ». Pour un lieu ou une personne, utilise toujours « connaître ».'
      },
      {
        id: 'ex20', type: 'cloze', cat: 'supervivencia',
        promptEs: 'Complète le verbe exact utilisé avec « une question » en français :',
        before: 'Excusez-moi, je peux vous',
        after: 'une question ?',
        accepted: ['poser'],
        hint: 'Verbe de 5 lettres (jamais « demander une question »)',
        note: 'En français, on ne dit jamais « demander une question », mais toujours « poser une question ».'
      },
      {
        id: 'ex21', type: 'tiles', cat: 'conectores', level: 'B1+',
        promptEs: 'Exprime une concession nuancée : malgré le retard du train, tu arrives à l\'heure :',
        answer: 'Même si le train a du retard, j\'arrive quand même à l\'heure.',
        tokens: ['Même si', 'le train', 'a du retard,', 'j\'arrive', 'quand même', 'à l\'heure.'],
        distractors: ['Du coup', 'en retard.'],
        note: '« Même si ... quand même » est une structure très naturelle pour nuancer une difficulté.'
      },
      {
        id: 'ex22', type: 'tiles', cat: 'verbos', level: 'B1+',
        promptEs: 'Propose poliment de déplacer un rendez-vous à demain matin :',
        answer: 'Si ça vous arrange, on pourrait fixer le rendez-vous demain matin.',
        tokens: ['Si ça vous arrange,', 'on pourrait', 'fixer', 'le rendez-vous', 'demain matin.'],
        distractors: ['on doit', 'hier soir.'],
        note: '« Si ça vous arrange » + « on pourrait » adoucit toute négociation professionnelle ou quotidienne.'
      },
      {
        id: 'ex23', type: 'tiles', cat: 'oral', level: 'B1→B2',
        promptEs: 'Réagis spontanément à une proposition d\'amis en français oral :',
        answer: 'Franchement, on verra plus tard, mais moi ça me dit carrément !',
        tokens: ['Franchement,', 'on verra', 'plus tard,', 'mais moi', 'ça me dit', 'carrément !'],
        distractors: ['tant pis', 'jamais !'],
        note: 'Enchaîner « Franchement », « on verra » et « carrément » donne tout de suite un rythme très naturel.'
      },
      {
        id: 'ex24', type: 'cloze', cat: 'gramatica', level: 'B1+',
        promptEs: 'Complète avec le subjonctif courant d\'« aller » après « il faut que » :',
        before: 'Il faut que j\'y',
        after: 'maintenant, sinon je vais rater le métro.',
        accepted: ['aille'],
        hint: 'Subjonctif présent de « aller » (5 lettres)',
        note: '« Il faut que j\'y aille » est l\'un des subjonctifs les plus utilisés au quotidien en France.'
      },
      {
        id: 'ex25', type: 'cloze', cat: 'conectores', level: 'B1→B2',
        promptEs: 'Complète le connecteur qui oppose deux préférences :',
        before: 'Lui il préfère rester en ville,',
        after: 'que moi j\'adore marcher dehors.',
        accepted: ['alors'],
        hint: 'Connecteur de 5 lettres suivi de « que »',
        note: '« Alors que » sert à opposer deux personnes ou deux habitudes dans la même phrase.'
      },
      {
        id: 'ex26', type: 'cloze', cat: 'supervivencia', level: 'B2',
        promptEs: 'Complète la formule clé pour confirmer une information sans malentendu :',
        before: 'Si j\'ai bien',
        after: ', la pharmacie ferme à vingt heures ?',
        accepted: ['compris'],
        hint: 'Participe passé de « comprendre » (7 lettres)',
        note: '« Si j\'ai bien compris... » te permet de vérifier un horaire ou un prix avec beaucoup d\'aisance.'
      }
    ];

    // =========================================================================
    // 3. INTERACTIVE FRANCE ROLEPLAY DIALOGUES (8 REAL SCENARIOS — IMMERSION FR)
    // =========================================================================
    export const SCENARIOS = [
      {
        id: 'boulangerie',
        title: 'À la boulangerie',
        month: 1, level: 'A2',
        context: 'Tu entres dans une boulangerie animée en France pour commander un petit-déjeuner rapide et un café.',
        npcName: 'La boulangère',
        turns: [
          {
            npcFr: 'Bonjour ! Ce sera pour vous ?',
            npcOral: 'Bonjour ! C\'est pour vous ?',
            npcEs: '¡Buenos días! ¿Qué le pongo / qué desea?',
            options: [
              {
                fr: 'Bonjour ! Je voudrais une tradition et un café allongé, s\'il vous plaît.',
                es: "¡Buenos días! Quisiera una baguette tradicional y un café largo, por favor.",
                score: 2,
                feedback: 'Impeccable ! « Bonjour » d\'abord, conditionnel poli (« je voudrais ») et « une tradition » (la meilleure baguette artisanale).'
              },
              {
                fr: 'Je veux un pain et un café.',
                es: "Quiero un pan y un café.",
                score: 0,
                feedback: 'En France, oublier « Bonjour » et dire « je veux » paraît assez brusque. Dis plutôt : « Bonjour, je voudrais... ».'
              },
              {
                fr: 'Bonjour, est-ce que je peux avoir un croissant ? Merci.',
                es: "Buenos días, ¿me puede dar un cruasán? Gracias.",
                score: 1,
                feedback: 'Très poli et correct. Pour sonner encore plus naturel, utilise « je voudrais... » ou « je vais prendre... ».'
              }
            ]
          },
          {
            npcFr: 'Très bien ! C\'est sur place ou à emporter ? Et avec ceci ?',
            npcOral: 'Sur place ou à emporter ? Avec ceci ?',
            npcEs: '¡Muy bien! ¿Para tomar aquí o para llevar? ¿Algo más?',
            options: [
              {
                fr: 'Pour porter. Non, fini.',
                es: "Para llevar. No, ya está.",
                score: 0,
                feedback: 'Calque de l\'espagnol : on dit « à emporter » (jamais « pour porter »). Pour terminer, dis « Ce sera tout, merci ».'
              },
              {
                fr: 'Je mange ici, et rien de plus, merci.',
                es: "Como aquí y nada más, gracias.",
                score: 1,
                feedback: 'On comprend très bien, mais « Sur place, et ce sera tout, merci » est la formule 80/20 standard.'
              },
              {
                fr: 'À emporter, s\'il vous plaît. Ce sera tout, merci !',
                es: "Para llevar, por favor. ¡Eso es todo, gracias!",
                score: 2,
                feedback: 'Niveau local ! « Ce sera tout » est exactement ce que disent les Français pour clore une commande.'
              }
            ]
          },
          {
            npcFr: 'Ça vous fait 4 euros 30. Vous réglez comment ?',
            npcOral: '4 euros 30. Par carte ?',
            npcEs: 'Son 4,30 €. ¿Cómo paga?',
            options: [
              {
                fr: 'Sans contact, s\'il vous plaît. Merci, bonne journée !',
                es: "Sin contacto, por favor. ¡Gracias, que tenga un buen día!",
                score: 2,
                feedback: '10/10 ! « Sans contact » + formule de départ indispensable « bonne journée » — parfait.'
              },
              {
                fr: 'Avec ma carte de crédit, au revoir.',
                es: "Con mi tarjeta de crédito, adiós.",
                score: 1,
                feedback: 'Correct, mais en France on dit simplement « Par carte » ou « Sans contact », suivi presque toujours de « Bonne journée ».'
              },
              {
                fr: 'Oui, je paye avec argent.',
                es: "Sí, pago con dinero.",
                score: 0,
                feedback: 'Pour payer en liquide, on dit « en espèces » (pas « avec argent ») ; pour la carte, « par carte » ou « sans contact ».'
              }
            ]
          }
        ]
      },
      {
        id: 'amis',
        title: 'Prendre un verre avec des Français',
        month: 2, level: 'A2+',
        context: 'Un ami français t\'invite à prendre un verre en fin de journée. Pratique le français oral réel et les connecteurs.',
        npcName: 'Lucas (ami français)',
        turns: [
          {
            npcFr: 'Salut ! Ça te dit d\'aller prendre un verre après ? Je ne sais pas encore où, tu as une idée ?',
            npcOral: 'Salut ! Ça te dit un verre après ? Chais pas où, t\'as une idée ?',
            npcEs: '¡Hola! ¿Te apetece ir a tomar algo luego? Aún no sé dónde, ¿tienes alguna idea?',
            options: [
              {
                fr: 'Carrément ! En fait, je connais un petit bar sympa pas loin, par contre il y a souvent du monde.',
                es: "¡Claro! De hecho, conozco un bar muy agradable cerca, aunque suele haber mucha gente.",
                score: 2,
                feedback: 'Excellent ! Tu combines « Carrément », « En fait » et « par contre » dans une phrase très naturelle.'
              },
              {
                fr: 'Oui, je veux boire un verre. Je sais un bar.',
                es: "Sí, quiero tomar algo. Conozco un bar.",
                score: 0,
                feedback: 'Attention : pour un lieu ou une personne, utilise « connaître » (je connais un bar), jamais « savoir ».'
              },
              {
                fr: 'Oui, d\'accord ! On peut aller au bar près du métro.',
                es: "Sí, ¡de acuerdo! Podemos ir al bar que está cerca del metro.",
                score: 1,
                feedback: 'Très bien, tu as utilisé « On peut ». Ajouter « Ça marche » ou « Plutôt » rendrait la phrase encore plus fluide.'
              }
            ]
          },
          {
            npcFr: 'T\'inquiète, on trouvera de la place ! Au fait, tu continues le français encore longtemps ?',
            npcOral: 'T\'inquiète ! Au fait, tu continues le français combien de temps ?',
            npcEs: '¡Tranqui, encontraremos sitio! Por cierto, ¿cuánto tiempo sigues con el francés?',
            options: [
              {
                fr: 'Je retourne en quelques mois, pour ça j\'étudie beaucoup.',
                es: "Vuelvo en unos meses, por eso estudio mucho.",
                score: 0,
                feedback: 'Deux pièges classiques : pour le futur, utilise « dans » (pas « en »), et pour la conséquence dis « du coup / c\'est pour ça ».'
              },
              {
                fr: 'Franchement, ça passe trop vite : je vise un super niveau dans six mois, du coup j\'essaie de pratiquer un max !',
                es: "La verdad es que el tiempo vuela. Quiero alcanzar un nivel muy bueno en seis meses, así que intento practicar todo lo que puedo.",
                score: 2,
                feedback: 'Parfait ! « dans six mois » (futur correct) + « du coup » + « un max » (français oral authentique).'
              },
              {
                fr: 'Je me donne six mois, donc je veux parler français tous les jours.',
                es: "Me doy seis meses, así que quiero hablar francés todos los días.",
                score: 1,
                feedback: 'Tout à fait correct et clair. Remplacer « donc » par « du coup » sonne encore plus quotidien.'
              }
            ]
          },
          {
            npcFr: 'C\'est top ! Bon, on se retrouve vers 19h devant le métro ?',
            npcOral: 'Top ! On s\'retrouve à 19h devant le métro ?',
            npcEs: '¡Genial! Bueno, ¿nos vemos sobre las 19h frente al metro?',
            options: [
              {
                fr: 'Oui, à bientôt !',
                es: "Sí, ¡hasta pronto!",
                score: 1,
                feedback: 'Correct, mais si vous vous voyez plus tard le même jour, « À tout à l\'heure » (ou « À toute ! ») est plus naturel.'
              },
              {
                fr: 'Oui, jusqu\'à après.',
                es: "Sí, hasta luego.",
                score: 0,
                feedback: 'Pour prendre congé, dis « À tout à l\'heure » (aujourd\'hui) ou « À plus tard ».'
              },
              {
                fr: 'Ça marche, c\'est nickel ! À tout à l\'heure !',
                es: "¡De acuerdo, perfecto! ¡Hasta luego!",
                score: 2,
                feedback: 'Parfait ! « À tout à l\'heure » (le même jour) + « Ça marche » = 100 % français réel.'
              }
            ]
          }
        ]
      },
      {
        id: 'gare',
        title: 'Une correspondance à la gare',
        month: 1, level: 'A2',
        context: 'Ton train a du retard à la gare et tu dois vérifier le quai ainsi que ta correspondance.',
        npcName: 'Agent SNCF',
        turns: [
          {
            npcFr: 'Bonjour, je peux vous renseigner ?',
            npcOral: 'Bonjour, vous cherchez un train ?',
            npcEs: 'Buenos días, ¿le puedo informar / ayudar?',
            options: [
              {
                fr: 'Où est le train 14h20 ? J\'ai une connexion.',
                es: "¿Dónde está el tren de las 14:20? Tengo un enlace.",
                score: 0,
                feedback: 'Il manque « Bonjour » au début, et pour un train ou le métro on dit « une correspondance » (pas « une connexion »).'
              },
              {
                fr: 'Bonjour ! Excusez-moi, c\'est bien le quai pour le train de 14h20 ? J\'ai un petit souci, j\'ai une correspondance.',
                es: "¡Buenos días! Disculpe, ¿es este el andén del tren de las 14:20? Tengo un pequeño problema, tengo que hacer transbordo.",
                score: 2,
                feedback: 'Parfait ! « C\'est bien le quai pour... » + « correspondance » est du vocabulaire en or en France.'
              },
              {
                fr: 'Bonjour, est-ce que le train de 14h20 part d\'ici ?',
                es: "Buenos días, ¿el tren de las 14:20 sale de aquí?",
                score: 1,
                feedback: 'Très bien et clair. Pense aussi à mentionner ta « correspondance » pour éviter toute surprise.'
              }
            ]
          },
          {
            npcFr: 'Alors, votre train a vingt minutes de retard, mais ne vous inquiétez pas, la correspondance va vous attendre voie G.',
            npcOral: 'Il a 20 min de retard, mais la correspondance attend voie G.',
            npcEs: 'Bueno, su tren lleva 20 minutos de retraso, pero no se preocupe, la conexión les esperará en la vía G.',
            options: [
              {
                fr: 'Oui oui, merci.',
                es: "Sí, sí, gracias.",
                score: 1,
                feedback: 'Au niveau A2, on dit parfois « oui » sans être sûr à 100 %. Reformuler le point clé évite de rater son train !'
              },
              {
                fr: 'Quoi ? Je comprends pas.',
                es: "¿Qué? No entiendo.",
                score: 0,
                feedback: '« Quoi ? » avec un inconnu paraît très familier. Utilise toujours « Pardon ? » ou « Excusez-moi, vous pouvez répéter ? ».'
              },
              {
                fr: 'Pardon, si j\'ai bien compris, je ne dois pas changer de billet, juste aller voie G ?',
                es: "Perdone, si lo he entendido bien, ¿no tengo que cambiar el billete, solo ir a la vía G?",
                score: 2,
                feedback: 'Réflexe parfait ! « Si j\'ai bien compris... » confirme l\'information essentielle en toute sérénité.'
              }
            ]
          }
        ]
      },
      {
        id: 'pharmacie',
        title: 'À la pharmacie',
        month: 2, level: 'A2+',
        context: 'Tu as mal à la gorge et un rhume depuis deux jours. Tu vas à la pharmacie demander un remède sans ordonnance.',
        npcName: 'Le pharmacien',
        turns: [
          {
            npcFr: 'Bonjour ! Qu\'est-ce que je peux faire pour vous ?',
            npcOral: 'Bonjour ! Je vous écoute.',
            npcEs: '¡Buenos días! ¿Qué puedo hacer por usted?',
            options: [
              {
                fr: 'Bonjour, j\'ai mal à la gorge depuis deux jours. Vous auriez quelque chose sans ordonnance ?',
                es: "Buenos días, me duele la garganta desde hace dos días. ¿Tendría algo sin receta?",
                score: 2,
                feedback: 'Excellent ! « Avoir mal à... » + « depuis deux jours » + conditionnel « vous auriez » + « sans ordonnance ».'
              },
              {
                fr: 'Bonjour, ma gorge me fait douleur deux jours. Je veux un médicament.',
                es: "Buenos días, me duele la garganta desde hace dos días. Quiero un medicamento.",
                score: 0,
                feedback: 'Dis « j\'ai mal à la gorge depuis deux jours » (pas « fait douleur ») et « vous auriez... » au lieu de « je veux ».'
              },
              {
                fr: 'Bonjour, j\'ai un rhume et mal à la gorge, vous pouvez m\'aider ?',
                es: "Buenos días, estoy resfriado y me duele la garganta, ¿puede ayudarme?",
                score: 1,
                feedback: 'Bien expliqué et poli. Préciser « depuis... » aide le pharmacien à mieux te conseiller.'
              }
            ]
          },
          {
            npcFr: 'D\'accord, je vous propose ces pastilles. Il faut en prendre trois par jour maximum, après les repas.',
            npcOral: 'Prenez ces pastilles, trois par jour max après manger.',
            npcEs: 'De acuerdo, le propongo estas pastillas. Hay que tomar máximo tres al día, después de las comidas.',
            options: [
              {
                fr: 'Ok, merci, je prends trois chaque jour.',
                es: "Vale, gracias, tomo tres al día.",
                score: 1,
                feedback: 'Bien compris. N\'oublie pas le pronom « en » devant une quantité : « J\'en prends trois par jour ».'
              },
              {
                fr: 'C\'est noté ! Et je dois éviter quelque chose ou ça suffit pour quelques jours ?',
                es: "¡Entendido! ¿Y tengo que evitar algo o con esto me basta para unos días?",
                score: 2,
                feedback: 'Très naturel ! « C\'est noté » + question pratique te donne la maîtrise complète de l\'échange.'
              },
              {
                fr: 'Trois pour jour ? C\'est beaucoup.',
                es: "¿Tres al día? Es mucho.",
                score: 0,
                feedback: 'Pour une fréquence quotidienne, on dit « par jour » (jamais « pour jour »).'
              }
            ]
          }
        ]
      },
      {
        id: 'souci',
        title: 'Demander un échange au magasin',
        month: 3, level: 'B1',
        context: 'Tu as acheté un article hier, il ne fonctionne pas bien, et tu retournes au magasin avec ton ticket de caisse.',
        npcName: 'La vendeuse',
        turns: [
          {
            npcFr: 'Bonjour ! Je peux vous aider ?',
            npcOral: 'Bonjour ! Vous cherchez quelque chose ?',
            npcEs: '¡Buenos días! ¿Le puedo ayudar?',
            options: [
              {
                fr: 'Ce produit est cassé, je veux mon argent maintenant.',
                es: "Este producto está roto, quiero mi dinero ahora.",
                score: 0,
                feedback: 'Trop direct pour les codes culturels en France. Commencer calmement par « Bonjour, j\'ai un petit souci » est bien plus efficace.'
              },
              {
                fr: 'Bonjour, j\'ai acheté ça hier mais il y a un problème.',
                es: "Buenos días, compré esto ayer, pero hay un problema.",
                score: 1,
                feedback: 'Clair et correct. Préciser « il ne marche pas » et « j\'ai le ticket de caisse » accélère la solution.'
              },
              {
                fr: 'Bonjour, j\'ai un petit souci : j\'ai acheté cet article hier mais il ne marche pas. J\'ai le ticket de caisse.',
                es: "Buenos días, tengo un pequeño problema. Compré este artículo ayer, pero no funciona. Tengo el recibo.",
                score: 2,
                feedback: 'Impeccable ! « Un petit souci » adoucit le ton, « il ne marche pas » est exact et « ticket de caisse » est le mot juste.'
              }
            ]
          },
          {
            npcFr: 'Ah oui, effectivement ! Vous préférez un échange ou un remboursement ?',
            npcOral: 'Effectivement ! Vous voulez un échange ou un remboursement ?',
            npcEs: '¡Ah sí, efectivamente! ¿Prefiere un cambio o un reembolso?',
            options: [
              {
                fr: 'Je préfère changer, merci.',
                es: "Prefiero cambiarlo, gracias.",
                score: 1,
                feedback: 'Très compréhensible. « Plutôt un échange » sonne encore plus idiomatique.'
              },
              {
                fr: 'Plutôt un échange, si vous en avez encore en stock. Merci beaucoup !',
                es: "Prefiero un cambio, si les quedan unidades. ¡Muchas gracias!",
                score: 2,
                feedback: 'Maîtrise totale ! « Plutôt... » + « si vous en avez encore » (pronom EN parfait).'
              },
              {
                fr: 'Donnez-moi un autre.',
                es: "Deme otro.",
                score: 0,
                feedback: 'Évite l\'impératif sec avec un inconnu ; dis « Je voudrais un échange » ou « Je pourrais en avoir un autre ? ».'
              }
            ]
          }
        ]
      },
      {
        id: 'budget', month: 4, level: 'B1+',
        title: 'Un dîner pour tous les budgets',
        context: 'Pour le dîner de samedi, tu veux éviter de dépasser vingt euros par personne. Propose une solution sans imposer ton choix.',
        npcName: 'Camille',
        turns: [
          {
            npcFr: 'Le nouveau restaurant me tente bien, mais le menu est à trente euros. Tu en penses quoi ?',
            npcOral: 'Le nouveau resto me tente bien, mais trente euros le menu… T’en penses quoi ?',
            npcEs: 'Me apetece mucho ir al restaurante nuevo, pero el menú cuesta treinta euros. ¿Qué opinas?',
            options: [
              { score: 2, fr: 'Ça me tente aussi. Par contre, je préférerais rester autour de vingt euros.', es: 'A mí también me apetece. Eso sí, preferiría quedarme en torno a los veinte euros.', feedback: '« Par contre » permet de nuancer ton avis sans dire non au projet.' },
              { score: 0, fr: 'Trente euros, ça me va très bien.', es: 'Treinta euros me parece muy bien.', feedback: 'Tu acceptes le prix alors que tu veux payer moins.' },
              { score: 1, fr: 'Je trouve le menu un peu cher.', es: 'El menú me parece un poco caro.', feedback: 'Ton avis est clair. Précise aussi ton budget.' }
            ]
          },
          {
            npcFr: 'Sinon, on pourrait dîner chez moi. Le seul souci, c’est que je travaille samedi.',
            npcOral: 'Sinon, on mange chez moi ? Le truc, c’est que je bosse samedi.',
            npcEs: 'Si no, podríamos cenar en mi casa. El único problema es que trabajo el sábado.',
            options: [
              { score: 1, fr: 'Chez toi, c’est une bonne idée.', es: 'En tu casa es buena idea.', feedback: 'Tu es d’accord, mais qui va préparer le dîner ?' },
              { score: 2, fr: 'Et si chacun apportait un plat ? Comme ça, tu n’aurais rien à préparer.', es: '¿Y si cada uno llevara un plato? Así no tendrías que preparar nada.', feedback: '« Et si » avec l’imparfait permet de faire une proposition.' },
              { score: 0, fr: 'Tu peux tout préparer samedi après le travail.', es: 'Puedes prepararlo todo el sábado después del trabajo.', feedback: 'Tu laisses tout le travail à Camille.' }
            ]
          },
          {
            npcFr: 'D’accord pour un plat chacun. Tu veux bien en parler aux autres ?',
            npcOral: 'Bon, chacun apporte un plat. Tu leur en parles ?',
            npcEs: 'De acuerdo, un plato por persona. ¿Puedes comentárselo a los demás?',
            options: [
              { score: 0, fr: 'Oui, je vais leur dire de réserver une table.', es: 'Sí, les diré que reserven una mesa.', feedback: 'Attention, le dîner est chez Camille.' },
              { score: 1, fr: 'Oui, je vais parler aux autres.', es: 'Sí, hablaré con los demás.', feedback: 'Correct. Utilise « leur » pour éviter de répéter « aux autres ».' },
              { score: 2, fr: 'Oui, je leur en parle ce soir et je te dis qui apporte quoi.', es: 'Sí, se lo comento esta noche y te digo quién lleva qué.', feedback: '« Leur » pour les autres, « en » pour le projet de dîner.' }
            ]
          }
        ]
      },
      {
        id: 'reunion', month: 5, level: 'B1+ → B2',
        title: 'La réunion a changé d’heure',
        context: 'Au téléphone, tu entends mal ton collègue. Tu es en formation jeudi matin. Vérifie le jour, l’heure et le lieu de la réunion.',
        npcName: 'Hugo',
        turns: [
          {
            npcFr: 'On a avancé la réunion de vendredi à jeudi. Tu pourrais venir à neuf heures ?',
            npcOral: 'On a avancé la réunion. C’est jeudi au lieu de vendredi. Neuf heures, tu peux ?',
            npcEs: 'Hemos adelantado la reunión del viernes al jueves. ¿Podrías venir a las nueve?',
            options: [
              { score: 1, fr: 'Je ne peux pas jeudi matin.', es: 'No puedo el jueves por la mañana.', feedback: 'C’est clair, mais propose une autre heure.' },
              { score: 0, fr: 'Parfait, à vendredi matin alors.', es: 'Perfecto, hasta el viernes por la mañana entonces.', feedback: '« Avancé » veut dire que la réunion a lieu plus tôt.' },
              { score: 2, fr: 'Jeudi matin, je suis en formation. On pourrait se voir vers quatorze heures ?', es: 'El jueves por la mañana tengo una formación. ¿Podríamos vernos sobre las dos de la tarde?', feedback: 'Tu expliques le problème et tu proposes une autre heure.' }
            ]
          },
          {
            npcFr: 'Jeudi après le déjeuner, ça marche. Disons quatorze heures et demie, dans la petite salle.',
            npcOral: 'Jeudi après le déjeuner, ça marche. Deux heures et demie, petite salle.',
            npcEs: 'El jueves después de comer me va bien. Digamos a las dos y media, en la sala pequeña.',
            options: [
              { score: 2, fr: 'Pardon, ça coupe un peu. Tu as bien dit quatorze heures et demie ?', es: 'Perdona, se corta un poco. ¿Has dicho a las dos y media?', feedback: 'Tu précises ce que tu veux vérifier sans faire répéter toute la phrase.' },
              { score: 1, fr: 'Excuse-moi, tu peux répéter ?', es: 'Perdona, ¿puedes repetir?', feedback: 'Très poli. Précise si tu veux vérifier le lieu ou l’heure.' },
              { score: 0, fr: 'Très bien, je note quatorze heures pile.', es: 'Muy bien, apunto las dos en punto.', feedback: '« Et demie » ajoute trente minutes.' }
            ]
          },
          {
            npcFr: 'Oui, quatorze heures trente. Par contre, la petite salle est déjà prise. On se retrouve en ligne ?',
            npcOral: 'Oui, deux heures et demie. La petite salle est prise. On fait ça en ligne ?',
            npcEs: 'Sí, las dos y media. Eso sí, la sala pequeña ya está ocupada. ¿Nos reunimos en línea?',
            options: [
              { score: 0, fr: 'C’est noté, à jeudi dans la petite salle.', es: 'Anotado, hasta el jueves en la sala pequeña.', feedback: 'La salle est prise, donc elle n’est plus disponible.' },
              { score: 2, fr: 'D’accord pour jeudi à quatorze heures trente en ligne. Tu m’envoies le lien ?', es: 'De acuerdo, el jueves a las dos y media en línea. ¿Me envías el enlace?', feedback: 'Tu confirmes les détails et tu demandes le lien.' },
              { score: 1, fr: 'D’accord, en ligne ça me va.', es: 'De acuerdo, en línea me va bien.', feedback: 'Oui, mais pense aussi à demander le lien.' }
            ]
          }
        ]
      },
      {
        id: 'fuite', month: 6, level: 'B2',
        title: 'Une fuite dans la cuisine',
        context: 'Tu appelles l’agence pour une fuite qui vient de reprendre. Tu dois partir à midi. Trouve une solution et demande une confirmation par écrit.',
        npcName: 'L’agence',
        turns: [
          {
            npcFr: 'Le plombier est déjà passé lundi. Le problème est toujours le même ?',
            npcOral: 'Le plombier est passé lundi, non ? C’est toujours pareil ?',
            npcEs: 'El fontanero ya pasó el lunes. ¿Sigue siendo el mismo problema?',
            options: [
              { score: 1, fr: 'Oui, il y a encore une fuite dans la cuisine.', es: 'Sí, sigue habiendo una fuga en la cocina.', feedback: 'Le lieu est clair. Précise quand la fuite a repris.' },
              { score: 2, fr: 'Après son passage, tout allait bien. Or, depuis ce matin, l’eau coule de nouveau sous l’évier.', es: 'Después de su visita, todo iba bien. Sin embargo, desde esta mañana vuelve a salir agua debajo del fregadero.', feedback: '« Or » introduit un fait qui change la situation. « Depuis » précise le début du problème.' },
              { score: 0, fr: 'Non, personne n’est venu lundi.', es: 'No, nadie vino el lunes.', feedback: 'Le plombier est passé lundi. Explique ce qui a changé depuis.' }
            ]
          },
          {
            npcFr: 'Je peux vous proposer un passage entre onze heures et treize heures, sans garantie pour l’heure exacte.',
            npcOral: 'Entre onze heures et une heure, c’est possible. Pour l’heure exacte, je peux rien garantir.',
            npcEs: 'Puedo ofrecerle una visita entre las once y la una, sin garantizar la hora exacta.',
            options: [
              { score: 0, fr: 'Très bien, je vous attends à onze heures précises.', es: 'Muy bien, les espero a las once en punto.', feedback: '« Onze heures » est une possibilité, pas une garantie.' },
              { score: 1, fr: 'Je dois partir à midi, ça risque d’être compliqué.', es: 'Tengo que irme a mediodía, podría ser complicado.', feedback: 'Tu précises le risque, mais tu ne proposes pas de solution.' },
              { score: 2, fr: 'Oui, à condition que le plombier passe avant midi. Sinon, auriez-vous un autre créneau ?', es: 'Sí, con la condición de que pasen antes de mediodía. Si no, ¿tendrían otra franja horaria?', feedback: '« À condition que » avec le subjonctif précise ta limite. « Sinon » permet de proposer une autre solution.' }
            ]
          },
          {
            npcFr: 'Finalement, le plombier peut passer demain entre huit heures et dix heures. Cela vous convient ?',
            npcOral: 'J’ai une place demain entre huit et dix. Ça vous va ?',
            npcEs: 'Al final, el fontanero puede pasar mañana entre las ocho y las diez. ¿Le viene bien?',
            options: [
              { score: 2, fr: 'Ça me convient. Pourriez-vous me confirmer ce créneau par écrit, s’il vous plaît ?', es: 'Me viene bien. ¿Podría confirmarme esa franja horaria por escrito, por favor?', feedback: 'Le conditionnel permet de demander une confirmation de façon polie.' },
              { score: 0, fr: 'Merci, je vous attends cet après-midi.', es: 'Gracias, les espero esta tarde.', feedback: 'Attention au jour, le rendez-vous est pour demain matin.' },
              { score: 1, fr: 'Oui, demain matin, c’est parfait. Merci beaucoup.', es: 'Sí, mañana por la mañana es perfecto. Muchas gracias.', feedback: 'Tu acceptes le rendez-vous, mais pense à demander une confirmation par écrit.' }
            ]
          }
        ]
      }
    ];

    // =========================================================================
    // 4. REAL-WORLD DAILY MISSIONS (6-MONTH / 180-DAY PROGRESSIVE CYCLE)
    // =========================================================================
    export const DAILY_MISSIONS = [
      { focus: 'conectores', title: 'Brise la glace avec « Du coup » et « En fait »', challenge: 'Utilise « Du coup » ou « En fait » au moins deux fois aujourd\'hui dans une vraie phrase ou à voix haute en racontant ta journée.' },
      { focus: 'supervivencia', title: 'Mission Boulangerie / Café 100 % en français', challenge: 'Commande aujourd\'hui avec : « Bonjour, je voudrais..., à emporter / sur place, s\'il vous plaît » et termine par « Bonne journée ! ».' },
      { focus: 'oral', title: 'Habitue ton oreille à l\'oral réel', challenge: 'Écoute une conversation ou un audio en français et repère chaque fois que tu entends « On », « Y\'a », « Chais pas » ou « C\'est pas... ».' },
      { focus: 'verbos', title: 'Les 3 temps express (Venir de / En train de / Aller)', challenge: 'Formule à voix haute 3 phrases sur ta journée : ce que tu viens de faire, ce que tu es en train de faire et ce que tu vas faire.' },
      { focus: 'conectores', title: 'Nuance tes idées avec « Par contre » et « Quand même »', challenge: 'Compare deux choses (ton pays et la France, deux villes ou deux cafés) en utilisant « par contre » ou « alors que » en 30 secondes à voix haute.' },
      { focus: 'supervivencia', title: 'Demande une recommandation locale', challenge: 'Pose une question naturelle : « Excusez-moi, je peux vous poser une question ? Vous connaissez un bon café dans le quartier ? ».' },
      { focus: 'gramatica', title: 'Automatise les pronoms « Y » et « EN »', challenge: 'Quand tu parles d\'une quantité ou d\'un lieu aujourd\'hui, place le pronom avant le verbe : « J\'en prends deux » / « J\'y vais maintenant ».' },
      { focus: 'oral', title: 'Réactions locales : Ça marche, Nickel, Tant pis', challenge: 'Remplace « d\'accord » par « Ça marche ! » et « ok » par « C\'est nickel ! » tout au long de ta pratique aujourd\'hui.' },
      { focus: 'verbos', title: 'Politesse fluide (Je pourrais / Il faudrait)', challenge: 'Formule une demande ou une suggestion au conditionnel : « Excusez-moi, est-ce que je pourrais... ? » ou « Il faudrait... ».' },
      { focus: 'supervivencia', title: 'Confirmer sans stress (« Si j\'ai bien compris... »)', challenge: 'Après avoir écouté un audio ou un interlocuteur, reformule le point clé en commençant par « Si j\'ai bien compris... ».' },
      { focus: 'gramatica', title: 'Distingue « Savoir » et « Connaître » sans hésiter', challenge: 'Invente à voix haute 2 phrases avec « je connais + lieu/personne » et 2 phrases avec « je sais + verbe/où/si ».' },
      { focus: 'oral', title: 'Répétition à vitesse réelle (1,0×)', challenge: 'Choisis une histoire dans Lecture & Audio, active le mode Répétition et répète les phrases en imitant le rythme et les liaisons.' }
    ];

    // =========================================================================
    // 5. ORAL VS TEXTBOOK DECODER TABLE
    // =========================================================================
    export const ORAL_DECODER = [
      { written: 'Je ne sais pas', spoken: 'Chais pas', phonetic: 'she pa', es: 'No sé' },
      { written: 'Je suis', spoken: 'Chuis', phonetic: 'shüi', es: 'Soy / Estoy' },
      { written: 'Il y a / Il n\'y a pas', spoken: 'Y\'a / Y\'a pas', phonetic: 'ya / ya pa', es: 'Hay / No hay' },
      { written: 'Tu es / Tu as', spoken: 'T\'es / T\'as', phonetic: 'te / ta', es: 'Eres / Tienes' },
      { written: 'Nous allons / Nous avons', spoken: 'On va / On a', phonetic: 'on va / on a', es: 'Vamos / Tenemos' },
      { written: 'Ce n\'est pas grave', spoken: 'C\'est pas grave', phonetic: 'se pa grav', es: 'No pasa nada' },
      { written: 'Il faut que j\'y aille', spoken: 'Faut qu\'j\'y aille', phonetic: 'fo kzhi ay', es: 'Me tengo que ir' },
      { written: 'Qu\'est-ce que tu fais ?', spoken: 'Tu fais quoi ?', phonetic: 'tü fe cua', es: '¿Qué haces?' },
      { written: 'Parce que', spoken: 'Pasque', phonetic: 'pas-kö', es: 'Porque' },
      { written: 'Tout à l\'heure', spoken: 'T\'à l\'heure / À toute', phonetic: 'ta-lör / a tut', es: 'Luego / Hace un rato' },
      { written: 'Quelque chose', spoken: 'Quequ\'chose', phonetic: 'kek-shoz', es: 'Algo' },
      { written: 'Ne t\'inquiète pas', spoken: 'T\'inquiète', phonetic: 'ten-kiet', es: 'No te preocupes' }
    ];

    // =========================================================================
    // 5B. READING & LISTENING AUDIO TRACKS (6 AUTHENTIC STORIES — 100% FR QUIZ)
    // =========================================================================
    export const LISTENING_STORIES = [
      {
        id: 'rl1', month: 1,
        title: 'Un matin à la boulangerie du quartier',
        category: 'Vie quotidienne · A2',
        durationLabel: '~45 s',
        summary: 'Une matinée réelle à la boulangerie : commander du pain, discuter vite fait avec la boulangère et payer sans contact.',
        lines: [
          { fr: 'Ce matin, il pleuvait un peu, du coup je suis descendu vite fait à la boulangerie en bas de chez moi.', es: 'Esta mañana llovía un poco, así que bajé rapidito a la panadería de debajo de mi casa.', oralNote: '« vite fait » = rapidement, en un instant.' },
          { fr: 'Comme toujours, il y avait déjà une petite queue devant le comptoir.', es: 'Como siempre, ya había una pequeña fila frente al mostrador.', oralNote: 'À l\'oral, on entend souvent « y\'avait déjà une petite queue ».' },
          { fr: 'Quand c\'était mon tour, j\'ai dit : Bonjour ! Je voudrais une baguette tradition bien cuite et un croissant, s\'il vous plaît.', es: 'Cuando fue mi turno, dije: ¡Buenos días! Quisiera una baguette tradition bien horneada y un croissant, por favor.', oralNote: '« bien cuite » = bien dorée et croustillante (contraire : « pas trop cuite »).' },
          { fr: 'La boulangère m\'a répondu : Ah désolée, il n\'y a plus de croissants, par contre les pains au chocolat viennent de sortir du four !', es: 'La panadera me respondió: Ah lo siento, ya no quedan croissants, en cambio ¡los pains au chocolat acaban de salir del horno!', oralNote: '« viennent de sortir » = passé récent (juste à l\'instant).' },
          { fr: 'Franchement, je ne pouvais pas dire non, alors j\'en ai pris deux à emporter.', es: 'Sinceramente, no podía decir que no, así que llevé dos para llevar.', oralNote: '« j\'en ai pris deux » utilise le pronom EN obligatoire + « à emporter ».' },
          { fr: 'J\'ai payé sans contact, j\'ai souhaité une bonne journée et je suis rentré avec une odeur incroyable.', es: 'Pagué sin contacto, deseé un buen día y volví a casa con un olor increíble.', oralNote: '« payer sans contact » = approcher sa carte ou son téléphone.' }
        ],
        glossary: [
          { term: 'du coup', meaning: 'así que / entonces' },
          { term: 'en bas de chez moi', meaning: 'abajo de mi casa / en mi misma calle' },
          { term: 'une queue', meaning: 'una fila / cola' },
          { term: 'viennent de sortir', meaning: 'acaban de salir' },
          { term: 'j\'en ai pris deux', meaning: 'llevé dos (de esos)' }
        ],
        questions: [
          {
            q: 'Pourquoi le narrateur n\'a-t-il pas acheté de croissant ?',
            opts: ['Les croissants venaient de sortir du four et étaient trop chauds', 'Les croissants étaient trop chers dans cette boulangerie', 'Il n\'y avait plus de croissants ce matin'],
            ans: 2
          },
          {
            q: 'Qu\'a-t-il finalement acheté en plus de la baguette tradition ?',
            opts: ['Deux pains au chocolat tout chauds à emporter', 'Deux croissants bien cuits sur place', 'Un pain au chocolat et un café allongé'],
            ans: 0
          },
          {
            q: 'Comment a-t-il payé sa commande au comptoir ?',
            opts: ['En espèces avec de la monnaie', 'Sans contact (carte ou téléphone)', 'Avec un chèque au comptoir'],
            ans: 1
          }
        ]
      },
      {
        id: 'rl2', month: 1,
        title: 'Message vocal : On se voit ce soir ?',
        category: 'Oral rapide · A2+',
        durationLabel: '~50 s',
        summary: 'Un message vocal typique d\'un ami français qui organise une sortie le soir, rempli de connecteurs 80/20.',
        lines: [
          { fr: 'Coucou ! Chuis en train de finir le boulot, du coup je t\'envoie un petit vocal vite fait.', es: '¡Hola! Estoy terminando el trabajo, así que te mando un audio cortito rápido.', oralNote: '« le boulot » = le travail (très courant à l\'oral).' },
          { fr: 'En fait, ce soir on va prendre un verre avec Camille et Théo près du canal, ça te dit de venir avec nous ?', es: 'De hecho, esta noche vamos a tomar algo con Camille y Théo cerca del canal, ¿te apetece venir con nosotros?', oralNote: '« ça te dit de... ? » = tu as envie de... ?' },
          { fr: 'Normalement on se retrouve vers 19h30 devant la sortie du métro, mais t\'inquiète si tu arrives un peu plus tard.', es: 'En principio nos vemos sobre las 19:30 frente a la salida del metro, pero tranqui si llegas un poco más tarde.', oralNote: '« normalement » = en principe, si tout va bien.' },
          { fr: 'Par contre, prends une veste parce qu\'il fait assez frais dès que le soleil se couche.', es: 'Eso sí, lleva una chaqueta porque hace bastante fresco en cuanto se pone el sol.', oralNote: 'À l\'oral rapide, « parce qu\'il » sonne « pasqu\'il ».' },
          { fr: 'Au fait, si tu as la flemme de cuisiner après, il y a une super crêperie juste à côté qui ferme tard.', es: 'Por cierto, si te da pereza cocinar después, hay una crepería genial justo al lado que cierra tarde.', oralNote: '« avoir la flemme » = ne pas avoir la motivation / avoir la paresse.' },
          { fr: 'Bref, dis-moi si ça marche pour toi ! À tout à l\'heure !', es: 'En fin, ¡dime si te viene bien! ¡Hasta luego!', oralNote: '« ça marche » = d\'accord, ça me convient.' }
        ],
        glossary: [
          { term: 'le boulot', meaning: 'el trabajo (oral)' },
          { term: 'ça te dit', meaning: '¿te apetece?' },
          { term: 'normalement', meaning: 'en principio / salvo imprevistos' },
          { term: 'avoir la flemme', meaning: 'tener pereza' },
          { term: 'à tout à l\'heure', meaning: 'hasta luego (hoy mismo)' }
        ],
        questions: [
          {
            q: 'À quelle heure et où se retrouvent-ils normalement ?',
            opts: ['Vers 19h30 devant la sortie du métro', 'À 19h00 dans la crêperie près du canal', 'À 19h30 chez Camille et Théo'],
            ans: 0
          },
          {
            q: 'Quel conseil l\'ami donne-t-il à cause de la météo ?',
            opts: ['Prendre un parapluie parce qu\'il pleut déjà', 'Partir tôt parce que le canal ferme vite', 'Prendre une veste parce qu\'il fait frais le soir'],
            ans: 2
          },
          {
            q: 'Que propose-t-il si on a la flemme de cuisiner après ?',
            opts: ['Cuisiner quelque chose de rapide chez Théo', 'Aller dans une super crêperie juste à côté', 'Commander un plat à emporter avant le bar'],
            ans: 1
          }
        ]
      },
      {
        id: 'rl3', month: 2,
        title: 'Annonce SNCF : Retard et correspondance',
        category: 'Transports · Essentiel',
        durationLabel: '~45 s',
        summary: 'Comprendre les annonces réelles dans les trains et les gares en France sans paniquer.',
        lines: [
          { fr: 'Mesdames, messieurs, votre attention s\'il vous plaît.', es: 'Señoras y señores, su atención por favor.', oralNote: 'Formule standard de toutes les annonces en gare.' },
          { fr: 'En raison d\'un incident technique sur la voie, le TGV numéro 6215 à destination de Lyon aura environ quinze minutes de retard.', es: 'Debido a un incidente técnico en la vía, el TGV número 6215 con destino a Lyon tendrá unos quince minutos de retraso.', oralNote: '« en raison de » = à cause de (registre formel). « environ » = à peu près.' },
          { fr: 'Le départ, initialement prévu à 14h10, est désormais annoncé à 14h25, quai numéro 7.', es: 'La salida, inicialmente prevista a las 14:10, se anuncia ahora a las 14:25, andén número 7.', oralNote: '« désormais » = à partir de maintenant.' },
          { fr: 'Pour les voyageurs qui ont une correspondance à Lyon Part-Dieu, ne vous inquiétez pas : le train suivant vous attendra voie C.', es: 'Para los viajeros que tienen una conexión en Lyon Part-Dieu, no se preocupen: el tren siguiente les esperará en la vía C.', oralNote: '« correspondance » = changement de train ou de métro.' },
          { fr: 'Nous vous rappelons qu\'il faut étiqueter vos bagages et ne jamais les laisser sans surveillance.', es: 'Les recordamos que hay que etiquetar su equipaje y no dejarlo nunca sin vigilancia.', oralNote: '« sans surveillance » = laissé seul sans personne.' },
          { fr: 'La SNCF vous remercie pour votre compréhension et vous souhaite un bon voyage.', es: 'La SNCF les agradece su comprensión y les desea un buen viaje.', oralNote: 'On dit toujours « remercier pour » (ou « remercier de »).' }
        ],
        glossary: [
          { term: 'en raison de', meaning: 'debido a / por causa de' },
          { term: 'le quai / la voie', meaning: 'el andén / la vía' },
          { term: 'une correspondance', meaning: 'conexión / transbordo' },
          { term: 'environ', meaning: 'aproximadamente' },
          { term: 'sans surveillance', meaning: 'sin vigilancia' }
        ],
        questions: [
          {
            q: 'Combien de retard le TGV pour Lyon a-t-il et pour quelle raison ?',
            opts: ['Dix minutes de retard à cause de la pluie', 'Vingt-cinq minutes à cause d\'un bagage oublié', 'Environ quinze minutes à cause d\'un incident technique'],
            ans: 2
          },
          {
            q: 'De quel quai et à quelle heure le train partira-t-il désormais ?',
            opts: ['Quai numéro 7 à 14h25', 'Quai numéro 7 à 14h10', 'Voie C à 14h25'],
            ans: 0
          },
          {
            q: 'Que se passe-t-il pour les voyageurs avec une correspondance à Lyon Part-Dieu ?',
            opts: ['Ils doivent acheter un autre billet au quai 7', 'Le train suivant va les attendre voie C', 'Ils ont raté leur correspondance jusqu\'au soir'],
            ans: 1
          }
        ]
      },
      {
        id: 'rl4', month: 2,
        title: 'Au restaurant : Commander comme un local',
        category: 'Café & Resto · A2+',
        durationLabel: '~50 s',
        summary: 'Dialogue authentique entre un serveur français et une table : plat du jour, carafe d\'eau et addition.',
        lines: [
          { fr: 'Bonsoir ! Vous avez choisi ou vous avez encore besoin de quelques minutes ?', es: '¡Buenas noches! ¿Ya han elegido o necesitan todavía unos minutos?', oralNote: '« avoir encore besoin de » = avoir besoin de plus de temps.' },
          { fr: 'Bonsoir ! En fait, on est prêts. Pour moi, ce sera le plat du jour, s\'il vous plaît.', es: '¡Buenas noches! De hecho, estamos listos. Para mí será el plato del día, por favor.', oralNote: '« Pour moi, ce sera... » est la formule la plus élégante pour commander.' },
          { fr: 'Très bon choix ! Aujourd\'hui c\'est du saumon grillé avec des légumes de saison. Et comme boisson ?', es: '¡Muy buena elección! Hoy es salmón a la plancha con verduras de temporada. ¿Y de bebida?', oralNote: '« de saison » = frais selon la saison actuelle.' },
          { fr: 'Est-ce qu\'on pourrait avoir une carafe d\'eau fraîche et un verre de vin blanc, plutôt sec ?', es: '¿Podríamos tener una jarra de agua fresca y una copa de vino blanco, más bien seco?', oralNote: '« carafe d\'eau » = eau gratuite du robinet. « plutôt » = de préférence.' },
          { fr: 'Bien sûr, je vous apporte ça tout de suite. Vous souhaitez un café ou un dessert après ?', es: 'Claro, se lo traigo enseguida. ¿Desean un café o un postre después?', oralNote: 'À l\'oral, on entend souvent « tout de suite » sans la voyelle de « de ».' },
          { fr: 'On verra plus tard, merci beaucoup ! Ah, et on pourra payer séparément si c\'est possible ?', es: 'Ya veremos luego, ¡muchas gracias! Ah, ¿y podremos pagar por separado si es posible?', oralNote: '« On verra » = on décidera plus tard. « Payer séparément » = chacun sa part.' }
        ],
        glossary: [
          { term: 'ce sera...', meaning: 'para mí será / voy a pedir...' },
          { term: 'une carafe d\'eau', meaning: 'jarra de agua (gratuita en Francia)' },
          { term: 'tout de suite', meaning: 'enseguida / ahora mismo' },
          { term: 'on verra', meaning: 'ya veremos' },
          { term: 'payer séparément', meaning: 'pagar por separado' }
        ],
        questions: [
          {
            q: 'Quel est le plat du jour proposé aujourd\'hui ?',
            opts: ['Du poisson au four avec du pain frais', 'Du saumon grillé avec des légumes de saison', 'Une grande salade fraîche et un dessert'],
            ans: 1
          },
          {
            q: 'Que demandent les clients comme boisson ?',
            opts: ['Une bouteille d\'eau et un café allongé', 'Deux verres de vin blanc et un dessert', 'Une carafe d\'eau fraîche et un verre de vin blanc plutôt sec'],
            ans: 2
          },
          {
            q: 'Que décident-ils pour le dessert et pour l\'addition ?',
            opts: ['Ils verront plus tard pour le dessert et demandent à payer séparément', 'Ils commandent un café tout de suite sur une seule addition', 'Ils refusent le dessert et payent avant le repas'],
            ans: 0
          }
        ]
      },
      {
        id: 'rl5', month: 3,
        title: 'Objectif 6 mois : Parler français naturellement',
        category: 'Parcours B1 · Immersion',
        durationLabel: '~55 s',
        summary: 'Un monologue sur la méthode Pareto 80/20 pour passer du niveau A2 scolaire à une vraie fluidité en six mois.',
        lines: [
          { fr: 'Je me suis rendu compte qu\'en six mois de pratique régulière, on peut vraiment transformer son niveau de français.', es: 'Me di cuenta de que en seis meses de práctica regular realmente se puede transformar el nivel de francés.', oralNote: '« je me suis rendu compte » = passé composé de « se rendre compte ».' },
          { fr: 'Au début, quand je parlais en français, j\'avais souvent peur de faire des fautes devant les natifs.', es: 'Al principio, cuando hablaba en francés, a menudo tenía miedo de cometer errores frente a los nativos.', oralNote: 'Imparfait (« j\'avais peur », « je parlais ») pour une habitude passée.' },
          { fr: 'Maintenant mon niveau est autour d\'A2 : je comprends pas mal de choses à l\'écrit, par contre à l\'oral c\'est encore rapide.', es: 'Ahora mi nivel está alrededor de A2: entiendo bastantes cosas por escrito, en cambio en lo oral todavía es rápido.', oralNote: '« pas mal de » = beaucoup de, assez de (oral positif).' },
          { fr: 'Du coup, j\'ai décidé d\'appliquer le principe de Pareto : me concentrer sur les expressions que tout le monde utilise vraiment.', es: 'Así que decidí aplicar el principio de Pareto: concentrarme en las expresiones que todo el mundo usa de verdad.', oralNote: '« tout le monde » s\'accorde toujours au singulier (utilise).' },
          { fr: 'Chaque jour, j\'écoute un peu de français, je répète à voix haute, et j\'essaie de lancer une vraie conversation dans la rue.', es: 'Cada día escucho un poco de francés, repito en voz alta e intento iniciar una conversación real en la calle.', oralNote: '« à voix haute » = en parlant fort pour entraîner sa prononciation.' },
          { fr: 'Même si je ne parle pas parfaitement, je m\'en sors de mieux en mieux et j\'adore les progrès chaque semaine !', es: 'Aunque no hable perfectamente, me las arreglo cada vez mejor ¡y me encantan los avances cada semana!', oralNote: '« de mieux en mieux » = avec un progrès constant.' }
        ],
        glossary: [
          { term: 'se rendre compte', meaning: 'darse cuenta' },
          { term: 'pas mal de', meaning: 'bastantes / muchos' },
          { term: 'à voix haute', meaning: 'en voz alta' },
          { term: 's\'en sortir', meaning: 'arreglárselas / apañárselas' },
          { term: 'de mieux en mieux', meaning: 'cada vez mejor' }
        ],
        questions: [
          {
            q: 'Quelle est la difficulté principale du narrateur au niveau A2 ?',
            opts: ['Il comprend pas mal de choses à l\'écrit, mais l\'oral reste encore rapide', 'Il ne comprend pas l\'écrit même s\'il parle très vite', 'Il n\'a jamais encore écouté de français'],
            ans: 0
          },
          {
            q: 'Quelle routine suit-il chaque jour pour progresser ?',
            opts: ['Il lit seulement des listes de grammaire sans audio', 'Il évite de parler avant d\'être parfait', 'Il écoute du français, répète à voix haute et lance de vraies conversations'],
            ans: 2
          },
          {
            q: 'Que signifie l\'expression « de mieux en mieux » ?',
            opts: ['Un peu moins bien qu\'au début', 'Avec un progrès constant, toujours mieux', 'De plus en plus lentement'],
            ans: 1
          }
        ]
      },
      {
        id: 'rl6', month: 3,
        title: 'Petit souci d\'appartement : Appeler le propriétaire',
        category: 'Démarches & Logement · B1',
        durationLabel: '~50 s',
        summary: 'Comment expliquer un problème pratique au téléphone (chauffage, eau, clés) avec calme et politesse.',
        lines: [
          { fr: 'Allô, bonjour Monsieur Martin ! C\'est votre locataire de l\'appartement au troisième étage.', es: '¿Aló? ¡Buenos días señor Martin! Soy su inquilino del apartamento del tercer piso.', oralNote: 'Au téléphone en France, on dit presque toujours « Allô, bonjour ».' },
          { fr: 'Je vous appelle parce que j\'ai un petit souci depuis hier soir : le chauffage du salon ne marche plus.', es: 'Le llamo porque tengo un pequeño problema desde ayer por la noche: la calefacción del salón ya no funciona.', oralNote: '« ne marche plus » = ne fonctionne plus.' },
          { fr: 'J\'ai vérifié les boutons et le compteur, mais rien n\'a changé, il fait vraiment froid ce matin.', es: 'Revisé los botones y el contador, pero nada cambió, hace realmente frío esta mañana.', oralNote: '« vérifier » = contrôler si tout fonctionne.' },
          { fr: 'Est-ce qu\'il faudrait appeler un technicien ou vous passez voir ça vous-même ?', es: '¿Habría que llamar a un técnico o se pasa usted mismo a verlo?', oralNote: '« il faudrait » = conditionnel doux pour proposer une action.' },
          { fr: 'Si ça vous arrange, je suis chez moi demain matin jusqu\'à midi, sinon je peux laisser les clés chez la gardienne.', es: 'Si le viene bien, estoy en casa mañana por la mañana hasta mediodía, si no puedo dejar las llaves con la portera.', oralNote: '« si ça vous arrange » = si cela vous convient.' },
          { fr: 'Merci beaucoup pour votre réactivité, bonne journée à vous !', es: 'Muchas gracias por su rapidez, ¡que tenga un buen día!', oralNote: 'Formule professionnelle idéale pour conclure un appel en France.' }
        ],
        glossary: [
          { term: 'locataire / propriétaire', meaning: 'inquilino / propietario' },
          { term: 'ne marche plus', meaning: 'ya no funciona' },
          { term: 'il faudrait', meaning: 'habría que / haría falta' },
          { term: 'si ça vous arrange', meaning: 'si le viene bien' },
          { term: 'jusqu\'à midi', meaning: 'hasta las 12:00 del mediodía' }
        ],
        questions: [
          {
            q: 'Quel est le problème dans l\'appartement du troisième étage ?',
            opts: ['Le compteur électrique du salon est cassé', 'Le locataire a perdu ses clés hier soir', 'Le chauffage du salon ne marche plus depuis hier soir'],
            ans: 2
          },
          {
            q: 'Quand le locataire est-il disponible chez lui ?',
            opts: ['Demain matin jusqu\'à midi', 'Cet après-midi après le travail', 'Demain soir à partir de dix-huit heures'],
            ans: 0
          },
          {
            q: 'Quelle solution propose-t-il si le propriétaire ne peut pas venir le matin ?',
            opts: ['Appeler lui-même un technicien ce soir', 'Laisser les clés chez la gardienne', 'Attendre la semaine prochaine'],
            ans: 1
          }
        ]
      },
      {
        id: 'rl7', month: 4, title: 'Un dîner chez nous ?',
        category: 'Vie sociale · B1+', durationLabel: '~35 s',
        summary: 'Comparer deux idées et proposer une solution.',
        challenge: 'Invite un ami en 30 secondes. Présente un avantage, puis une réserve avec « par contre ». Propose un compromis.',
        lines: [
          { fr: "Franchement, ça me ferait plaisir de vous voir samedi, mais le resto, ça commence à faire cher.", es: "La verdad, me encantaría veros el sábado, pero salir a cenar ya empieza a resultar caro.", oralNote: "Ça commence à faire cher." },
          { fr: "Chez nous, par contre, on peut prendre le temps de discuter.", es: "En casa, en cambio, podemos tomarnos el tiempo de charlar.", oralNote: "Par contre, chez nous…" },
          { fr: "Le souci, c’est que la dernière fois, j’ai passé la soirée à faire la cuisine.", es: "El problema es que la última vez me pasé la noche cocinando.", oralNote: "Le souci, c’est que…" },
          { fr: "Alors, si chacun apporte un plat, moi, je veux bien m’occuper du dessert.", es: "Así que, si cada uno trae un plato, yo me encargo del postre con gusto.", oralNote: "Je veux bien…" },
          { fr: "Et s’il fait beau, on peut même manger dehors, sur la terrasse.", es: "Y si hace buen tiempo, hasta podemos comer fuera, en la terraza.", oralNote: "S’il fait beau…" }
        ],
        glossary: [{ term: 'je veux bien', meaning: 'con gusto' }, { term: 'par contre', meaning: 'en cambio' }],
        questions: [
          { q: "Pourquoi éviter le resto ?", opts: ["Pour le prix", "Pour le bruit", "Pour le service"], ans: 0, line: 0 },
          { q: "Pourquoi demander un plat à chacun ?", opts: ["Pour manger dehors", "Pour finir plus tôt", "Pour avoir le temps de discuter"], ans: 2, line: 2 },
          { q: "Qu’est-ce qui dépend du temps ?", opts: ["Le choix du dessert", "Le dîner sur la terrasse", "Le prix du repas"], ans: 1, line: 4 }
        ]
      },
      {
        id: 'rl8', month: 5, title: 'On se retrouve où, du coup ?',
        category: 'Message vocal · B1+ → B2', durationLabel: '~30 s',
        summary: 'Comprendre un changement de programme à la dernière minute.',
        challenge: 'Réécoute à vitesse normale, puis à 1,15×. Répète la correction sans lire. Laisse ensuite un message de 20 secondes avec le lieu et l’heure.',
        lines: [
          { fr: "Dis, pour ce soir, j’viens de voir ton message, là.", es: "Oye, acabo de ver tu mensaje sobre lo de esta noche.", oralNote: "J’viens de voir…" },
          { fr: "J’pensais qu’on se retrouvait devant la gare, mais en fait, y a des travaux.", es: "Creía que habíamos quedado delante de la estación, pero resulta que hay obras.", oralNote: "Y a des travaux." },
          { fr: "Du coup, attends-moi plutôt à la sortie du métro, côté marché.", es: "Así que mejor espérame a la salida del metro, del lado del mercado.", oralNote: "Du coup, attends-moi…" },
          { fr: "J’y serai vers sept heures… enfin, sept heures et demie, le temps de passer à la pharmacie.", es: "Estaré allí sobre las siete… bueno, las siete y media, que tengo que pasar por la farmacia.", oralNote: "Enfin, sept heures et demie." },
          { fr: "Si jamais t’es déjà sur place, va prendre un café, j’te rejoins là-bas.", es: "Si ya estás por allí, ve a tomarte un café y voy a buscarte allí.", oralNote: "Si jamais t’es déjà sur place…" }
        ],
        glossary: [{ term: 'enfin', meaning: 'bueno, mejor dicho' }, { term: 'sur place', meaning: 'en el lugar' }],
        questions: [
          { q: "Où faut-il attendre en principe ?", opts: ["Devant la gare", "À la sortie du métro", "À la pharmacie"], ans: 1, line: 2 },
          { q: "Quelle heure faut-il retenir ?", opts: ["Sept heures et demie", "Sept heures", "Six heures et demie"], ans: 0, line: 3 },
          { q: "Dans quel cas aller au café ?", opts: ["Si le marché est fermé", "Si le métro est en retard", "Si on est déjà sur place"], ans: 2, line: 4 }
        ]
      },
      {
        id: 'rl9', month: 6, title: 'Un billet à quelle condition ?',
        category: 'Négociation · B2', durationLabel: '~40 s',
        summary: 'Au téléphone, comprendre une proposition et négocier une autre solution.',
        challenge: 'Joue le rôle de la personne au guichet. En 45 secondes, reformule les deux contraintes, propose une solution et demande une confirmation.',
        lines: [
          { fr: "Bonjour, je vous rappelle au sujet du train de demain qui vient d’être annulé.", es: "Buenos días, vuelvo a llamar por el tren de mañana que acaban de cancelar.", oralNote: "Au sujet du train…" },
          { fr: "Si j’ai bien compris, vous me proposez un départ plus tôt, sans frais.", es: "Si lo he entendido bien, me ofrecen salir antes sin coste adicional.", oralNote: "Si j’ai bien compris…" },
          { fr: "Sur le principe, ça me va, sauf que le premier métro arrive après le départ du train.", es: "En principio me parece bien, salvo que el primer metro llega después de que salga el tren.", oralNote: "Ça me va, sauf que…" },
          { fr: "À moins que vous puissiez prendre en charge le taxi, je préfère partir ce soir.", es: "A menos que puedan hacerse cargo del taxi, prefiero salir esta noche.", oralNote: "À moins que vous puissiez…" },
          { fr: "Encore faudrait-il que le billet soit valable ce soir, ce qui n’est pas clair sur votre site.", es: "Aunque para eso el billete tendría que ser válido esta noche, algo que no queda claro en su página.", oralNote: "Encore faudrait-il que…" },
          { fr: "Vous pourriez me le confirmer par écrit avant que je change ma réservation ?", es: "¿Podrían confirmármelo por escrito antes de que cambie mi reserva?", oralNote: "Me le confirmer par écrit." }
        ],
        glossary: [{ term: 'à moins que', meaning: 'a menos que' }, { term: 'prendre en charge', meaning: 'hacerse cargo de' }],
        questions: [
          { q: "Pourquoi le départ proposé pose-t-il problème ?", opts: ["Le billet est trop cher", "Le train est complet", "Le métro arrive trop tard"], ans: 2, line: 2 },
          { q: "Dans quel cas le départ du matin reste-t-il possible ?", opts: ["Si le billet est valable ce soir", "Si la compagnie paie le taxi", "Si le départ est gratuit"], ans: 1, line: 3 },
          { q: "Que faut-il confirmer par écrit ?", opts: ["La possibilité de voyager ce soir avec ce billet", "Le prix du taxi", "L’heure du premier métro"], ans: 0, line: 4 }
        ]
      }
    ];

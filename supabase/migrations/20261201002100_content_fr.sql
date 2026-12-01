-- fr translations for curated content, keyed by the English text.

update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Communication","description":"Comment vous parlez, écoutez et vous disputez"}'::jsonb)
  where name = 'Communication';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Valeurs","description":"Ce qui compte le plus pour chacun de vous"}'::jsonb)
  where name = 'Values';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Loisirs","description":"Ce que vous aimez faire, seuls et ensemble"}'::jsonb)
  where name = 'Hobbies';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Intimité","description":"Complicité, désir et tendresse"}'::jsonb)
  where name = 'Intimacy';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Famille","description":"Les liens familiaux et la famille que vous pourriez fonder"}'::jsonb)
  where name = 'Family';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Avenir","description":"Projets et rêves pour les années à venir"}'::jsonb)
  where name = 'Future';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Activités","description":"Des façons de passer du temps ensemble"}'::jsonb)
  where name = 'Activities';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Physique","description":"Corps, mouvement et attirance"}'::jsonb)
  where name = 'Physical';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Rendez-vous","description":"Ce qui fait un rendez-vous réussi"}'::jsonb)
  where name = 'Dates';
update public.quiz_categories set translations = translations || jsonb_build_object('fr', '{"name":"Personnalité","description":"Qui vous êtes, au fond"}'::jsonb)
  where name = 'Personality';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est ton type de rendez-vous idéal ?","options":["Dîner romantique","Sortie culturelle (musée, théâtre)","Activité en plein air","Soirée tranquille à la maison"]}'::jsonb)
  where text = 'What is your ideal date type?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, quelle importance ont les surprises pour toi lors d''un rendez-vous ?","scale_labels":{"max":"J''adore les surprises","min":"Je n''aime pas les surprises"}}'::jsonb)
  where text = 'On a scale of 0-10, how important are surprises to you on a date?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Selon toi, qui devrait organiser les rendez-vous ?","options":["Celui ou celle qui invite","On organise ensemble","Chacun son tour","Peu importe"]}'::jsonb)
  where text = 'Who do you think should plan the dates?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Tu aimes les sorties avec d''autres couples ?"}'::jsonb)
  where text = 'Do you enjoy group dates with other couples?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est ton meilleur souvenir de rendez-vous avec moi ?"}'::jsonb)
  where text = 'What is your best date memory with me?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"À quelle fréquence aimerais-tu qu''on ait un « vrai » rendez-vous (juste tous les deux, sans distractions) ?","options":["Une fois par semaine","Toutes les deux semaines","Une fois par mois","Quand l''occasion se présente"]}'::jsonb)
  where text = 'How often would you like us to have a "real" date (just the two of us, no distractions)?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point est-ce important de bien s''habiller pour un rendez-vous ?","scale_labels":{"max":"Très important","min":"Pas du tout important"}}'::jsonb)
  where text = 'On a scale of 0-10, how important is it to dress up for a date?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est le pire faux pas lors d''un rendez-vous ?"}'::jsonb)
  where text = 'What is the biggest date faux pas?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Préfères-tu découvrir un nouvel endroit ou retourner dans un lieu qu''on adore tous les deux ?","options":["Un nouvel endroit","Notre endroit préféré","On alterne"]}'::jsonb)
  where text = 'Do you prefer trying a new place or going back to a place we both love?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est le rendez-vous de tes rêves que tu n''as jamais vécu ?"}'::jsonb)
  where text = 'What is your dream date that you''ve never had?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Où te vois-tu vivre dans 10 ans ?","options":["Dans la même ville","Dans une autre ville","À la campagne","À l''étranger"]}'::jsonb)
  where text = 'Where do you see yourself living in 10 years?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point nos objectifs professionnels sont-ils alignés ?","scale_labels":{"max":"Parfaitement alignés","min":"Pas du tout alignés"}}'::jsonb)
  where text = 'On a scale of 0-10, how aligned are our career goals?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est le plus grand rêve que tu aimerais qu''on réalise ensemble ?"}'::jsonb)
  where text = 'What is the biggest dream you would like us to achieve together?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Le mariage est-il une étape importante d''une relation pour toi ?"}'::jsonb)
  where text = 'Is marriage an important step for you in a relationship?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Comment imagines-tu notre retraite ?"}'::jsonb)
  where text = 'How do you imagine our retirement?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point es-tu prêt·e à faire des sacrifices pour mes projets d''avenir ?","scale_labels":{"max":"Tout à fait prêt·e","min":"Pas du tout prêt·e"}}'::jsonb)
  where text = 'On a scale of 0-10, how willing are you to make sacrifices for my future goals?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est selon toi le plus grand défi qui nous attend ?"}'::jsonb)
  where text = 'What is the biggest challenge you think we will face in the future?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Devenir propriétaires est-il une priorité pour toi ?"}'::jsonb)
  where text = 'Is owning our own home a priority for you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel impact aimerais-tu qu''on ait sur le monde ?"}'::jsonb)
  where text = 'What impact would you like us to have on the world?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Si on gagnait au loto, quelle serait la première chose qu''on ferait ?","options":["Acheter une maison","Faire le tour du monde","Investir","Aider nos proches","Quitter nos jobs"]}'::jsonb)
  where text = 'If we won the lottery, what would be the first thing we would do?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel genre de vacances préfères-tu ?","options":["Plage et détente","Aventure et exploration","Culture et histoire","Road trip"]}'::jsonb)
  where text = 'What type of vacation do you prefer?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point aimes-tu tester de nouveaux restaurants ?","scale_labels":{"max":"J''adore ça","min":"Pas du tout"}}'::jsonb)
  where text = 'On a scale of 0-10, how much do you enjoy trying new restaurants?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"À quoi ressemblerait ta soirée de semaine idéale ?"}'::jsonb)
  where text = 'What would be your ideal weeknight?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Le week-end, préfères-tu qu''on soit juste tous les deux ou avec des amis ?","options":["Juste nous deux","Avec des amis","Un peu des deux"]}'::jsonb)
  where text = 'Do you prefer to spend time just the two of us or with friends on the weekend?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle activité n''as-tu jamais faite et aimerais faire avec moi ?"}'::jsonb)
  where text = 'What activity have you never done and would like to do with me?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point aimes-tu les soirées animées ?","scale_labels":{"max":"J''adore sortir","min":"Je préfère rester à la maison"}}'::jsonb)
  where text = 'On a scale of 0-10, how much do you enjoy lively parties?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est le meilleur concert ou spectacle que tu aies vu ?"}'::jsonb)
  where text = 'What is the best concert or show you have ever seen?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Tu aimes qu''on cuisine ensemble ?"}'::jsonb)
  where text = 'Do you enjoy cooking together?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle est ta saison préférée pour les activités en plein air ?","options":["Printemps","Été","Automne","Hiver"]}'::jsonb)
  where text = 'What is your favorite season for outdoor activities?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Si on devait choisir une activité à faire chaque dimanche, ce serait laquelle ?"}'::jsonb)
  where text = 'If we had to choose one activity to do every Sunday, what would it be?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle place a la famille dans ta vie ?","options":["C''est ce qui compte le plus","Très important","Plutôt important","Peu important"]}'::jsonb)
  where text = 'How important is family in your life?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point t''entends-tu bien avec ma famille ?","scale_labels":{"max":"Très bien","min":"Pas du tout"}}'::jsonb)
  where text = 'On a scale of 0-10, how well do you get along with my family?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Combien d''enfants aimerais-tu avoir, idéalement ?","options":["0","1","2","3+","Je ne sais pas encore"]}'::jsonb)
  where text = 'How many children would you ideally like to have?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Comment imagines-tu nos rôles de parents ?"}'::jsonb)
  where text = 'How do you envision our roles as parents?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Est-ce important pour toi qu''on passe les fêtes (Noël, etc.) en famille ?"}'::jsonb)
  where text = 'Is it important for you that we spend holidays (Christmas, etc.) with our families?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle tradition familiale de ton enfance aimerais-tu perpétuer ?"}'::jsonb)
  where text = 'What family tradition from your childhood would you like to continue?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point l''avis de ta famille influence-t-il tes grandes décisions ?","scale_labels":{"max":"Énormément, vraiment","min":"Pas du tout"}}'::jsonb)
  where text = 'On a scale of 0-10, how much do your family''s opinions influence your major decisions?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Comment décrirais-tu ta relation avec tes parents ?","options":["Très proche","Proche","Distante","Compliquée"]}'::jsonb)
  where text = 'How would you describe your relationship with your parents?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Penses-tu que c''est important de vivre près de sa famille ?"}'::jsonb)
  where text = 'Do you think it''s important to live near family?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est ton plus beau souvenir de famille ?"}'::jsonb)
  where text = 'What is your fondest family memory?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est ton principal langage de l''amour ?","options":["Paroles valorisantes","Moments de qualité","Cadeaux","Services rendus","Toucher physique"]}'::jsonb)
  where text = 'What is your primary love language?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point es-tu satisfait·e de notre vie intime ?","scale_labels":{"max":"Très satisfait·e","min":"Pas du tout satisfait·e"}}'::jsonb)
  where text = 'On a scale of 0-10, how satisfied are you with our intimate life?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Y a-t-il quelque chose de nouveau que tu aimerais explorer ensemble dans l''intimité ?"}'::jsonb)
  where text = 'Is there anything new you would like to explore together intimately?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Dans l''intimité, préfères-tu la spontanéité ou l''organisation ?","options":["Spontanéité","Organisation","Les deux autant"]}'::jsonb)
  where text = 'Is spontaneity or planning more important to you when it comes to intimacy?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Comment puis-je te faire te sentir plus désiré·e ?"}'::jsonb)
  where text = 'How can I make you feel more desired?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"À quelle fréquence aimerais-tu qu''on fasse l''amour ?","options":["Plusieurs fois par semaine","Une fois par semaine","Quelques fois par mois","Ça dépend du moment"]}'::jsonb)
  where text = 'How often would you like to be intimate?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"L''intimité émotionnelle est-elle aussi importante que l''intimité physique pour toi ?"}'::jsonb)
  where text = 'Is emotional intimacy as important as physical intimacy for you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point est-ce facile pour toi de parler de tes désirs et de tes limites ?","scale_labels":{"max":"Très facile","min":"Très difficile"}}'::jsonb)
  where text = 'On a scale of 0-10, how easy is it for you to talk about your desires and boundaries?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est pour toi le geste non sexuel le plus intime ?"}'::jsonb)
  where text = 'What is the most intimate non-sexual gesture for you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Penses-tu que notre intimité a évolué positivement avec le temps ?"}'::jsonb)
  where text = 'Do you think our level of intimacy has evolved positively over time?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, quelle importance a l''attirance physique dans un couple pour toi ?","scale_labels":{"max":"Très important","min":"Peu important"}}'::jsonb)
  where text = 'On a scale of 0-10, how important is physical attraction in a relationship for you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel compliment sur ton physique préfères-tu recevoir ?"}'::jsonb)
  where text = 'What is your favorite physical compliment to receive?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Y a-t-il une activité physique (sport, danse, etc.) que tu aimerais faire ensemble ?"}'::jsonb)
  where text = 'Is there a physical activity (sport, dance, etc.) you would like to do together?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Que penses-tu des démonstrations d''affection en public ?","options":["J''adore","Ça me va","Ça me met mal à l''aise","Ça dépend du contexte"]}'::jsonb)
  where text = 'How do you feel about public displays of affection?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Qu''est-ce que tu préfères dans mon physique ?"}'::jsonb)
  where text = 'What is your favorite physical feature of mine?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point es-tu satisfait·e de ton apparence physique ?","scale_labels":{"max":"Très satisfait·e","min":"Pas du tout satisfait·e"}}'::jsonb)
  where text = 'On a scale of 0-10, how satisfied are you with your own physical appearance?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Le style vestimentaire de ton/ta partenaire est-il important pour toi ?"}'::jsonb)
  where text = 'Is your partner''s dress sense important to you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel contact physique non sexuel apprécies-tu le plus ?","options":["Câlins","Se tenir la main","Massages","Caresses dans les cheveux"]}'::jsonb)
  where text = 'What type of non-sexual physical contact do you appreciate the most?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Y a-t-il quelque chose que je puisse faire pour que tu te sentes plus séduisant·e ?"}'::jsonb)
  where text = 'Is there anything I can do to make you feel more attractive?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Penses-tu que l''alchimie physique se construit ou qu''elle est immédiate ?","options":["Elle se construit","Immédiate","Un peu des deux à la fois"]}'::jsonb)
  where text = 'Do you think physical chemistry is something that is built or is it instantaneous?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Te considères-tu plutôt introverti·e ou extraverti·e ?","options":["Introverti·e","Extraverti·e","Ambiverti·e"]}'::jsonb)
  where text = 'Do you consider yourself more of an introvert or an extrovert?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point es-tu spontané·e ?","scale_labels":{"max":"Très spontané·e","min":"Pas du tout spontané·e"}}'::jsonb)
  where text = 'On a scale of 0-10, how spontaneous are you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle est la qualité que tu admires le plus chez moi ?"}'::jsonb)
  where text = 'What is the greatest quality you admire in me?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Es-tu plutôt optimiste, pessimiste ou réaliste ?","options":["Optimiste","Pessimiste","Réaliste"]}'::jsonb)
  where text = 'Are you more of an optimist, a pessimist, or a realist?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Comment gères-tu le stress ?"}'::jsonb)
  where text = 'How do you handle stress?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point es-tu ordonné·e et organisé·e ?","scale_labels":{"max":"Très organisé·e","min":"Très désordonné·e"}}'::jsonb)
  where text = 'On a scale of 0-10, how neat and organized are you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel trait de caractère as-tu le plus de mal à supporter chez les autres ?"}'::jsonb)
  where text = 'What personality trait do you have the hardest time dealing with in others?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"As-tu besoin de beaucoup de temps seul·e pour te ressourcer ?"}'::jsonb)
  where text = 'Do you need a lot of alone time to recharge?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle est ta plus grande peur ?"}'::jsonb)
  where text = 'What is your biggest fear?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Si tu pouvais changer une chose dans ta personnalité, ce serait quoi ?"}'::jsonb)
  where text = 'If you could change one thing about your personality, what would it be?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel nouveau loisir aimerais-tu essayer avec moi ?"}'::jsonb)
  where text = 'What new hobby would you like to try with me?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Préfères-tu les activités calmes à la maison ou les sorties aventureuses ?","options":["Au calme à la maison","Sorties aventureuses","Un peu des deux"]}'::jsonb)
  where text = 'Do you prefer quiet activities at home or adventurous outings?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point aimes-tu le sport ?","scale_labels":{"max":"J''adore","min":"Je déteste"}}'::jsonb)
  where text = 'On a scale of 0-10, how much do you enjoy sports activities?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Y a-t-il un de mes loisirs que tu aimerais mieux comprendre ou partager ?"}'::jsonb)
  where text = 'Is there one of my hobbies that you would like to better understand or share?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel genre de musique aimes-tu le plus écouter ?","options":["Pop/Rock","Hip-hop/R&B","Classique/Jazz","Électro","Autre"]}'::jsonb)
  where text = 'What type of music do you enjoy listening to the most?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel est le dernier livre ou film qui t''a vraiment marqué·e ?"}'::jsonb)
  where text = 'What is the last book or movie that really made an impression on you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Tu aimes les jeux de société ou les jeux vidéo ?","options":["Jeux de société","Jeux vidéo","Les deux","Ni l''un ni l''autre"]}'::jsonb)
  where text = 'Do you enjoy board games or video games?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point es-tu créatif·ve ?","scale_labels":{"max":"Très créatif·ve","min":"Pas du tout"}}'::jsonb)
  where text = 'On a scale of 0-10, how creative are you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle activité te détend le plus ?"}'::jsonb)
  where text = 'What activity relaxes you the most?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Si on avait un week-end entièrement libre, qu''est-ce qu''on ferait ?","options":["Voyager","Randonner","Enchaîner les séries","Voir amis/famille","Rien de spécial"]}'::jsonb)
  where text = 'If we had a completely free weekend, what would we do?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle importance accordes-tu à la religion ou à la spiritualité dans la vie ?","options":["Très important","Assez important","Peu important","Pas du tout important"]}'::jsonb)
  where text = 'What is your opinion on the importance of religion or spirituality in life?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, quelle importance a l''engagement politique et social pour toi ?","scale_labels":{"max":"Énormément","min":"Pas du tout"}}'::jsonb)
  where text = 'On a scale of 0-10, how important is political and social engagement to you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"La fidélité est-elle une valeur absolue pour toi, ou peut-elle se discuter ?","options":["Absolue","Ça se discute"]}'::jsonb)
  where text = 'Is fidelity an absolute value for you, or can it be discussed?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle importance accordes-tu à l''indépendance financière de chacun ?","options":["Essentiel","Important mais pas obligatoire","Peu important","Pas important"]}'::jsonb)
  where text = 'How much importance do you place on the financial independence of each partner?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Comment définirais-tu une « belle vie » ?"}'::jsonb)
  where text = 'How would you define a "good life"?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Penses-tu qu''il faut toujours dire la vérité, même si elle peut blesser ?"}'::jsonb)
  where text = 'Do you think it''s important to always tell the truth, even if it might hurt?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point est-ce important pour toi qu''on partage les mêmes valeurs ?","scale_labels":{"max":"Absolument essentiel","min":"Pas si important"}}'::jsonb)
  where text = 'On a scale of 0-10, how important is it for you that we share the same core values?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle est ta position sur le partage des tâches ménagères ?","options":["Moitié-moitié","Selon nos disponibilités","Selon nos préférences","Rôles traditionnels"]}'::jsonb)
  where text = 'What is your stance on sharing household chores?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle est la valeur la plus importante que tes parents t''ont transmise ?"}'::jsonb)
  where text = 'What is the most important value your parents passed on to you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Qu''est-ce qui compte le plus pour toi : être heureux·se ou réussir ?","options":["Heureux·se","Réussir","Les deux sont liés","Ni l''un ni l''autre"]}'::jsonb)
  where text = 'Is it more important for you to be happy or to be successful?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Comment préfères-tu communiquer quand on n''est pas ensemble ?","options":["Appels","Messages","Appels vidéo","Messages vocaux"]}'::jsonb)
  where text = 'How do you prefer to communicate when we''re not together?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, à quel point te sens-tu écouté·e dans notre couple ?","scale_labels":{"max":"Parfaitement écouté·e","min":"Pas du tout écouté·e"}}'::jsonb)
  where text = 'On a scale of 0-10, how listened to do you feel in our relationship?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quelle est la chose la plus importante que je puisse faire pour mieux communiquer avec toi ?"}'::jsonb)
  where text = 'What''s the most important thing I can do to be a better communicator with you?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Préfères-tu régler les problèmes dès qu''ils surviennent ou attendre un peu ?","options":["Tout de suite","Après avoir pris du recul","Ça dépend"]}'::jsonb)
  where text = 'Do you prefer to address issues as soon as they arise or wait a bit?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Comment réagis-tu en général quand je te fais une critique constructive ?","options":["Je l''apprécie","Je me braque","J''ai besoin de temps pour y réfléchir","Ça dépend de la façon dont c''est dit"]}'::jsonb)
  where text = 'How do you typically react to constructive criticism from me?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"À quelle fréquence aimerais-tu qu''on ait des « vraies discussions » sur notre couple ?","options":["Tous les jours","Chaque semaine","Chaque mois","Seulement si nécessaire"]}'::jsonb)
  where text = 'How often would you like us to have "deep talks" about our relationship?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Quel sujet est le plus difficile à aborder avec moi ?"}'::jsonb)
  where text = 'What topic is the hardest for you to bring up with me?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Penses-tu qu''on se comprend bien sur la communication non verbale ?"}'::jsonb)
  where text = 'Do you think we are on the same page regarding non-verbal communication?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Sur une échelle de 0 à 10, quelle place a le rire dans notre communication ?","scale_labels":{"max":"Essentiel","min":"Pas important"}}'::jsonb)
  where text = 'On a scale of 0-10, how important is laughter in our communication?';
update public.questions set translations = translations || jsonb_build_object('fr', '{"text":"Y a-t-il quelque chose que tu aimerais qu''on arrête de faire quand on se dispute ?"}'::jsonb)
  where text = 'Is there anything you wish we would stop doing when we argue?';
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Pique-nique au coucher du soleil","description":"Emportez du fromage, des fruits et une couverture, puis trouvez la plus belle vue de la ville.","tags":["plein air","petit budget"]}'::jsonb)
  where title = 'Picnic at sunset' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Cuisiner une nouvelle cuisine","description":"Choisissez un pays dont aucun de vous n''a jamais cuisiné les plats et préparez un dîner complet.","tags":["maison","cuisine"]}'::jsonb)
  where title = 'Cook a new cuisine' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Nuit à la belle étoile","description":"Éloignez-vous des lumières de la ville avec un thermos et une appli de carte du ciel.","tags":["plein air","soirée"]}'::jsonb)
  where title = 'Stargazing night' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Cours de poterie","description":"Mettez les mains dans l''argile et rapportez deux tasses un peu bancales.","tags":["créatif","cours"]}'::jsonb)
  where title = 'Pottery class' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Musée et une question chacun","description":"Visitez un musée ; dans chaque salle, posez-vous une question.","tags":["culture","discussion"]}'::jsonb)
  where title = 'Museum and a question each' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Rando au lever du soleil","description":"Réveil aux aurores, et le petit-déj se mérite au sommet.","tags":["plein air","sportif"]}'::jsonb)
  where title = 'Sunrise hike' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Bar à jeux","description":"Essayez un jeu que vous ne connaissez pas et laissez l''équipe vous l''expliquer.","tags":["jeux","intérieur"]}'::jsonb)
  where title = 'Board game café' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Duo au karaoké","description":"Choisissez une chanson l''un pour l''autre, sans droit de veto.","tags":["musique","fun"]}'::jsonb)
  where title = 'Karaoke duet' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Balade à vélo sans but","description":"Roulez sans destination ; arrêtez-vous là où ça vous plaît.","tags":["plein air","sportif","petit budget"]}'::jsonb)
  where title = 'Bike ride to nowhere' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Dégustation de vin ou de thé","description":"Goûtez-en cinq, classez-les à l''aveugle, comparez vos avis.","tags":["cuisine","discussion"]}'::jsonb)
  where title = 'Wine or tea tasting' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Revivre votre premier rendez-vous","description":"Même endroit, même commande, nouveaux souvenirs.","tags":["nostalgie"]}'::jsonb)
  where title = 'Recreate your first date' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Échange en librairie","description":"Chacun choisit un livre à moins de 15 € pour l''autre, puis lisez le premier chapitre autour d''un café.","tags":["culture","petit budget"]}'::jsonb)
  where title = 'Bookshop swap' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Cours de danse","description":"Salsa, swing ou tango : un cours débutant, plein de fous rires.","tags":["sportif","cours"]}'::jsonb)
  where title = 'Dance class' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Marathon ciné dans une cabane","description":"Construisez une cabane en couvertures, choisissez une trilogie, commandez à manger.","tags":["maison","cocooning"]}'::jsonb)
  where title = 'Movie marathon fort' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Brunch du marché","description":"Faites le marché ensemble, puis cuisinez un brunch avec vos trouvailles.","tags":["cuisine","plein air"]}'::jsonb)
  where title = 'Farmers market brunch' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Escape game","description":"Une heure, un cadenas : découvrez comment vous fonctionnez en équipe.","tags":["jeux","intérieur"]}'::jsonb)
  where title = 'Escape room' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Balade photo","description":"Un téléphone chacun, un thème, et échangez vos dix meilleures photos à la fin.","tags":["créatif","plein air"]}'::jsonb)
  where title = 'Photo walk' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Faire du bénévolat ensemble","description":"Passez une matinée dans un refuge, une banque alimentaire ou à nettoyer un parc.","tags":["qui a du sens"]}'::jsonb)
  where title = 'Volunteer together' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Soirée spa à la maison","description":"Masques, bougies, une playlist et les téléphones dans une autre pièce.","tags":["maison","cocooning"]}'::jsonb)
  where title = 'Spa night at home' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Escapade d''un jour en train","description":"Prenez le premier train vers une ville que vous n''avez jamais visitée.","tags":["voyage","spontané"]}'::jsonb)
  where title = 'Day trip by train' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Soirée humour","description":"Trouvez une scène ouverte ou un stand-up et allez boire un verre après.","tags":["soirée","fun"]}'::jsonb)
  where title = 'Comedy night' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Écrire au nous du futur","description":"Écrivez une lettre à ouvrir dans cinq ans, scellez-la, cachez-la.","tags":["maison","qui a du sens"]}'::jsonb)
  where title = 'Write letters to future us' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Patinoire ou roller","description":"Tenez-vous la main pour l''équilibre, évidemment.","tags":["sportif","fun"]}'::jsonb)
  where title = 'Ice skating or roller rink' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Peinture et apéro","description":"Peignez le portrait de l''autre. Sans jugement.","tags":["créatif","maison"]}'::jsonb)
  where title = 'Paint and sip' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Concert live","description":"Choisissez une petite salle et un groupe que vous ne connaissez pas.","tags":["musique","soirée"]}'::jsonb)
  where title = 'Live music' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Planifier le voyage de vos rêves","description":"Ordis sortis, budget illimité : planifiez chaque détail d''un voyage que vous ferez un jour.","tags":["maison","discussion"]}'::jsonb)
  where title = 'Plan a dream trip' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Kayak ou paddle","description":"Louez-en un pour une heure sur un lac ou une rivière.","tags":["plein air","sportif"]}'::jsonb)
  where title = 'Kayak or paddleboard' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Tournée street food","description":"Cinq arrêts, un plat chacun, on partage tout.","tags":["cuisine","plein air"]}'::jsonb)
  where title = 'Street food crawl' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Planétarium ou observatoire","description":"Allongez-vous et laissez quelqu''un d''autre vous expliquer l''univers.","tags":["culture","intérieur"]}'::jsonb)
  where title = 'Planetarium or observatory' and kind = 'date' and external_id is null;
update public.swipe_items set translations = translations || jsonb_build_object('fr', '{"title":"Les trente-six questions","description":"Parcourez les fameuses « 36 questions pour tomber amoureux » pendant le dîner.","tags":["discussion","maison"]}'::jsonb)
  where title = 'Thirty-six questions' and kind = 'date' and external_id is null;

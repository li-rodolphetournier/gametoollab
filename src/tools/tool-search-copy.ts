export const frenchToolSearchCopy: Record<string, { heading: string; title: string; description: string; example: string }> = {
  'calculateur-stockage-jeux': {
    heading: 'Calculateur de stockage pour jeux vidéo',
    title: 'Calculateur de stockage gaming : combien de jeux sur ton SSD ?',
    description: 'Indique l’espace libre, la taille installée de tes jeux et la réserve souhaitée pour savoir combien de jeux tiennent sur ton SSD ou ta console.',
    example: 'Avec 250 Go libres, deux jeux de 80 et 45 Go et une réserve de 20 Go, il te reste 105 Go au-delà de la réserve. Saisis les tailles installées et garde tous tes chiffres dans la même unité.',
  },
  'test-manette': {
    heading: 'Testeur de manette en ligne',
    title: 'Testeur de manette en ligne : vérifie le stick drift et les boutons',
    description: 'Vérifie les boutons, gâchettes et axes de ta manette dans le navigateur. Observe si un joystick reste décalé au repos et compare les deux sticks.',
    example: 'Bouge le stick, puis relâche-le plusieurs fois. Compare sa position au repos avec celle de l’autre stick. Un écart répété est un indice ; ce test ne suffit pas à confirmer une panne.',
  },
  'calculateur-temps-telechargement': {
    heading: 'Calculateur de temps de téléchargement',
    title: 'Calculateur de temps de téléchargement : durée selon ton débit',
    description: 'Estime le temps pour télécharger un jeu avec sa taille en Go et ton débit réel en Mbit/s ou Mo/s. Le calcul n’inclut pas l’installation.',
    example: 'Pour 100 Go à 100 Mbit/s constants, le calcul donne 2 h 13 min 20 s. Si Steam affiche 30 Mo/s, choisis directement Mo/s dans l’outil : inutile de convertir à la main.',
  },
}

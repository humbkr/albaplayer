/* eslint-disable max-len */

const fr: Translation = {
  common: {
    by: 'par',
    forms: {
      requiredField: 'Ce champ est obligatoire.',
    },
    title: 'Titre',
    edit: 'Modifier',
    create: 'Créer',
    back: 'Retour',
    add: 'Ajouter',
    cancel: 'Annuler',
    space: 'Espace',
    enter: 'Entrer',
    press: 'Presser',
    search: 'Rechercher',
    clear: 'Réinitialiser',
    validate: 'Valider',
    unknown: 'Inconnu',
    fullscreen: 'Plein écran',
    exitFullscreen: 'Quitter le plein écran',
    errors: {
      unknown:
        "Une erreur inconnue s'est produite. Veuillez réesayer ultérieurement.",
    },
  },
  sidebar: {
    navigation: {
      nowPlaying: 'Liste de lecture',
      libraryBrowser: 'Bibliothèque',
      collections: 'Collections',
      inspiration: 'Inspiration',
    },
  },
  player: {
    actions: {
      playNow: 'Jouer maintenant',
      playAfter: 'Jouer après',
      addToQueue: 'Jouer en dernier',
    },
    noTrackPlaying: 'Pas de titre en train de jouer.',
    queue: 'Liste de lecture',
    queueHeader: {
      track: 'chanson',
      artist: 'artiste',
      album: 'album',
    },
    queueActions: {
      playTrack: 'Jouer la chanson',
      removeTrack: 'Supprimer la chanson de la liste',
      clearQueue: 'Vider la liste',
    },
    queueItem: {
      disc: 'disque {{disc}}',
    },
    toggleTimeDisplay: 'Basculer entre le temps écoulé et le temps restant',
  },
  collections: {
    title: 'Collections',
    createError: 'Impossible de créer "{{title}}", veuillez réessayer.',
    sort: {
      name: 'nom',
      dateCreated: 'création',
      dateModified: 'dernière modification',
    },
    care: {
      experimental: 'Expérimental',
      found: 'trouvé',
      notFound: 'non trouvé',
      start: 'Commencer',
    },
    albums: {
      title: 'Albums',
      empty: "Vous n'avez pas encore de collection d'albums",
      defaultCollectionName: "Nouvelle collection d'albums",
      itemsCount: '{{count}} album(s)',
      deleteConfirm:
        "Êtes-vous sûr de vouloir supprimer cette collection d'albums ?",
      deleted: "Collection d'albums supprimée",
      actions: {
        addToCollection: "Ajouter à une collection d'albums...",
        createNewCollection: "+ Créer une nouvelle collection d'albums",
        createANewCollection: "Créer une nouvelle collection d'albums",
        editCollection: "Modifier la collection d'albums",
        deleteCollection: "Supprimer la collection d'albums",
        removeFromCollection: "Retirer de la collection d'albums",
      },
      care: {
        fixDeadItems: 'Réparer les albums manquants...',
        description:
          "répare une collection d'albums désynchronisée de la bibliothèque, par exemple après avoir nettoyé puis reconstruit la bibliothèque. Cela va tenter de retrouver vos albums et mettre à jour la collection.",
      },
    },
    artists: {
      title: 'Artistes',
      empty: "Vous n'avez pas encore de collection d'artistes",
      defaultCollectionName: "Nouvelle collection d'artistes",
      itemsCount: '{{count}} artiste(s)',
      deleteConfirm:
        "Êtes-vous sûr de vouloir supprimer cette collection d'artistes ?",
      deleted: "Collection d'artistes supprimée",
      actions: {
        addToCollection: "Ajouter à une collection d'artistes...",
        createNewCollection: "+ Créer une nouvelle collection d'artistes",
        createANewCollection: "Créer une nouvelle collection d'artistes",
        editCollection: "Modifier la collection d'artistes",
        deleteCollection: "Supprimer la collection d'artistes",
        removeFromCollection: "Retirer de la collection d'artistes",
      },
      care: {
        fixDeadItems: 'Réparer les artistes manquants...',
        description:
          "répare une collection d'artistes désynchronisée de la bibliothèque, par exemple après avoir nettoyé puis reconstruit la bibliothèque. Cela va tenter de retrouver vos artistes et mettre à jour la collection.",
      },
    },
    playlists: {
      title: 'Playlists',
      empty: "Vous n'avez pas encore de playlist",
      defaultCollectionName: 'Nouvelle playlist',
      copyOf: 'Copie de {{title}}',
      itemsCount: '{{count}} piste(s)',
      deleteConfirm: 'Etes-vous sûr(e) de vouloir supprimer cette playlist ?',
      deleted: 'Playlist supprimée',
      actions: {
        addToPlaylist: 'Ajouter à la playlist...',
        createNewPlaylist: '+ Créer une nouvelle playlist',
        duplicatePlaylist: '+ Dupliquer la playlist',
        createANewCollection: 'Créer une nouvelle playlist',
        editCollection: 'Modifier la playlist',
        deleteCollection: 'Supprimer la playlist',
        removeFromCollection: 'Supprimer de la playlist',
      },
      care: {
        fixDeadItems: 'Corriger les chansons manquantes...',
        description:
          "Corriger une playlist qui s'est désynchronisée de la bibliothèque, par exemple suite à une suppression et re-scan de celle-ci. Cette fonctionnalité va tenter de retrouver les chansons et de mettre à jour la playlist.",
      },
    },
  },
  browser: {
    actions: {
      findAllByArtist: 'Trouver tout par cet artiste',
      findAllOnAlbum: 'Trouver toutes les chansons de cet album',
      pressToAddToPlaylist:
        'une fois de plus pour ajouter à la liste de lecture courante',
      pressToReplacePlaylist:
        'pour remplacer la liste de lecture courante par la sélection',
    },
    album: {
      disc: 'Disque {{disc}}',
      title: 'Album',
    },
    albums: {
      title: 'Albums',
      sort: {
        title: 'titre',
        year: 'année',
        artist: 'artiste',
      },
      addedToQueue: '{{itemName}} ajouté à la liste de lecture',
    },
    artists: {
      title: 'Artistes',
      sort: {
        name: 'nom',
      },
      addedToQueue: '{{itemName}} ajouté à la liste de lecture',
    },
    tracks: {
      title: 'Chansons',
      selectAnArtistOrAlbum: 'Sélectionner un artiste ou album',
      sort: {
        title: 'titre',
        artist: 'artiste',
        album: 'album',
        number: 'numéro de chanson',
      },
      addedToQueue: '{{itemName}} ajouté à la liste de lecture',
      discAddedToQueue: 'Disque {{itemName}} ajouté à la liste de lecture',
    },
  },
  notifications: {
    nowPlaying: 'Lecture en cours : {{itemName}}',
    playingNext: '{{itemName}} sera joué après',
    addedToQueue: '{{itemName}} ajouté à la liste de lecture',
    addedToPlaylist: '{{itemName}} ajouté à la playlist {{playlistName}}',
    playlistDuplicated: 'Playlist dupliquée',
    queueAddedToPlaylist:
      'Liste de lecture ajoutée à la playlist {{playlistName}}',
    removedFromQueue: '{{itemName}} supprimé de la liste de lecture',
    removedFromPlaylist: '{{itemName}} supprimé de la playlist',
    addedToCollection: '{{itemName}} ajouté à la collection {{collectionName}}',
    removedFromCollection: '{{itemName}} retiré de la collection',
  },
  dashboard: {
    noAlbumsFound: 'Aucun album trouvé dans la bibliothèque.',
    scanLibrary: 'Scanner la bibliothèque',
    randomAlbums: 'Albums random',
    recentlyAdded: 'Ajouté récemment',
    seeMore: 'Voir plus',
  },
  library: {
    unknownArtist: 'Artiste inconnu',
    unknownAlbum: 'Album inconnu',
    unknownTitle: 'Chanson inconnue',
    initializing: 'Initialisation de la bibliothèque...',
    initialisationFailed:
      "L'initialisation a échouée, veuillez vérifier que votre serveur est accessible.",
  },
  settings: {
    administration: {
      title: 'Administration',
    },
    preferences: {
      title: 'Préférences',
    },
    title: 'Réglages',
    library: {
      title: 'Bibliothèque',
      stats:
        'Il y a actuellement {{nbArtists}} artistes, {{nbAlbums}} albums, et {{nbTracks}} chansons dans la bibliothèque.',
      updateButton: 'Scanner la bibliothèque',
      updateInProgress:
        'La bibliothèque est en train de se mettre à jour. Cela peut prendre quelques minutes.',
      scanSteps: {
        counting: 'Comptage des fichiers...',
        scanning: '{{processed}} / {{total}} fichiers scannés',
        cleaningUpStarting: 'Suppression des fichiers effacés...',
        cleaningUp:
          'Suppression des fichiers effacés : {{processed}} / {{total}}',
      },
      scanErrors: {
        message_one: 'Le dernier scan a rencontré {{count}} erreur.',
        message_other: 'Le dernier scan a rencontré {{count}} erreurs.',
        detailsButton: 'Voir les détails',
        modalTitle: 'Erreurs du scan de la bibliothèque',
      },
      clearButton: 'Vider la bibliothèque',
      clearConfirm:
        'Etes-vous sûr(e) de vouloir vider la bibliothèque ? Cette action ne peut pas être annulée.',
    },
    appearance: {
      title: 'Apparence et comportement',
    },
    global: {
      theme: 'Thème',
      themeMode: 'Mode du thème',
      themeModes: {
        system: 'Identique au système',
        light: 'Clair',
        dark: 'Sombre',
      },
      highlightColor: "Couleur d'accentuation",
      accessibility: 'Accessibilité',
      highContrast: 'Contraste élevé',
      highlightColors: {
        teal: 'Bleu canard',
        cyan: 'Cyan',
        green: 'Vert',
        blue: 'Bleu',
        indigo: 'Indigo',
        purple: 'Violet',
        pink: 'Rose',
        red: 'Rouge',
        orange: 'Orange',
      },
    },
    libraryBrowser: {
      title: 'Bibliothèque',
      clickBehavior: {
        label: "Lors d'un double-click sur un item:",
        play: "Remplacer la liste de lecture courante et jouer l'item",
        add: "Ajouter l'item à la liste de lecture courante",
        none: 'Ne rien faire',
      },
      tracksPaneDisplay: {
        label: "Lorsqu'un album est sélectionné:",
        displayAlbumInfo: "Afficher les informations de l'album",
        displayTracksOnly: 'Afficher la liste des chansons uniquement',
      },
    },
    player: {
      title: 'Lecteur',
      timeVisibility: {
        label: 'Afficher la durée de lecture :',
        always: 'Toujours',
        progressBarHover: 'Uniquement au survol de la barre de progression',
        never: 'Jamais',
      },
    },
    logs: {
      title: 'Journaux',
      enable: 'Enregistrer les journaux sur cet appareil',
      filters: {
        level: 'Niveau',
        category: 'Catégorie',
        all: 'Tous',
        unexpectedStopsOnly: 'Arrêts inattendus uniquement',
      },
      levels: {
        info: 'Info',
        warn: 'Avertissement',
        error: 'Erreur',
      },
      categories: {
        player: 'Lecteur',
        lifecycle: "Cycle de vie de l'application",
        network: 'Réseau',
        auth: 'Authentification',
        error: 'Erreurs',
      },
      count_one: '{{count}} entrée enregistrée (maximum {{max}}).',
      count_other: '{{count}} entrées enregistrées (maximum {{max}}).',
      empty: 'Aucune entrée.',
      noMatch: 'Aucune entrée ne correspond aux filtres.',
      moreActions: "Plus d'actions",
      copy: 'Copier en JSON',
      copied: 'Journaux copiés dans le presse-papiers.',
      copyError: "Les journaux n'ont pas pu être copiés.",
      download: 'Télécharger',
      clear: 'Effacer les journaux',
      clearConfirm:
        'Supprimer toutes les entrées enregistrées sur cet appareil ?',
    },
    about: {
      title: 'A propos',
      version: 'Version: {{version}}',
    },
    refreshAppData: 'Synchroniser',
    saveError:
      "Vos paramètres n'ont pas pu être enregistrés, veuillez réessayer.",
    updateAvailable:
      'Une nouvelle version est disponible. Cliquez pour mettre à jour.',
    libraryUpdateAvailable:
      'La bibliothèque a été mise à jour. Cliquez pour rafraîchir.',
  },
  user: {
    login: {
      username: "Nom d'utilisateur",
      password: 'Mot de passe',
      title: 'Connexion',
      login: 'Se connecter',
      errors: {
        invalidCredentials: 'Information invalide',
      },
    },
    createRoot: {
      username: "Nom d'utilisateur",
      password: 'Mot de passe',
      confirmPassword: 'Confirmer mot de passe',
      title: 'Créer un utilisateur principal',
      description:
        "Ceci est votre première ustilisation de l'application. Veuiller créer un utilisateur admin.",
      description_noauth:
        "Cet utilisateur sera utilisé en cas d'activation ultérieure de la fonctionnalité d'authentification.",
      create: "Créer l'utilisateur",
      errors: {
        generic: 'Une erreur est survenue',
        passwordConfirm: 'Les mots de passe ne correspondent pas',
        noWhitespace: "Le nom d'utilisateur ne doit pas contenir d'espace",
      },
    },
    profile: {
      title: 'Profil',
      roles: 'Rôle(s)',
      username: "Nom d'utilisateur",
      changePassword: 'Changez le mot de passe',
      keepPassword: 'Garder le mot de passe',
      currentPassword: 'Mot de passe actuel',
      newPassword: 'Nouveau mot de passe',
      submit: 'Mettre à jour',
      errors: {
        passwordMinLength:
          'Le mot de passe doit contenir au moins {{count}} caractères',
        currentPassword: 'Mot de passe actuel invalide',
        noWhitespace: "Le nom d'utilisateur ne doit pas contenir d'espace",
      },
      profileUpdated: 'Profil mis à jour',
    },
    logout: {
      label: 'Déconnexion',
      errors: {
        generic: 'Une erreur est survenue',
      },
    },
    usersManagement: {
      title: 'Utilisateurs',
      newUser: 'Nouvel utilisateur',
      columns: {
        id: 'ID',
        name: 'Nom',
        roles: 'Rôles',
        created: 'Créé',
      },
      confirmDeleteUser: 'Etes-vous sûr de vouloir supprimer cet utilisateur ?',
      userCreated: 'Utilisateur créé',
      userDeleted: 'Utilisateur supprimé',
      userUpdated: 'Utilisateur mis à jour',
      you: 'vous',
      form: {
        editUser: "Modifier l'utilisateur",
        editUserCancel: 'annuler',
        addUser: 'Ajouter un nouvel utilisateur',
        username: "Nom d'utilisateur",
        password: 'Mot de passe',
        newPassword: 'Nouveau mot de passe',
        roles: 'Rôle(s)',
      },
      errors: {
        passwordMinLength:
          'Le mot de passe doit contenir au moins {{count}} caractères',
      },
    },
    roles: {
      owner: {
        label: 'Propriétaire',
        description: "A le controle total sur l'application",
      },
      admin: {
        label: 'Admin',
        description: 'Peut gérer les utilisateurs et rescanner la bibliothèque',
      },
      listener: {
        label: 'Auditeur',
        description: "Peut utiliser l'application et modifier son profil",
      },
    },
  },
}

export default fr

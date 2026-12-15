// https://nuxt.com/docs/api/configuration/nuxt-config
const vueI18nConfigPath = new URL('./i18n.config.ts', import.meta.url).pathname

export default defineNuxtConfig({
  alias: {
    assets: "/<rootDir>/assets",
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'fr',
    locales: [
      { code: 'fr', name: 'Français' },
      { code: 'en', name: 'English' }
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root'
    },
    vueI18n: vueI18nConfigPath
  },
  modules: [
    ['@nuxtjs/i18n', {
      strategy: 'prefix_except_default',
      defaultLocale: 'fr',
      locales: [
        { code: 'fr', name: 'Français' },
        { code: 'en', name: 'English' }
      ],
      detectBrowserLanguage: {
        useCookie: true,
        cookieKey: 'i18n_redirected',
        redirectOn: 'root'
      },
      vueI18n: vueI18nConfigPath,
      _vueI18nInline: {
        legacy: false,
        locale: 'fr',
        fallbackLocale: 'fr',
        messages: {
          fr: {
            nav: {
              home: 'Accueil',
              about: 'A Propos',
              services: 'Services',
              rooms: 'Salles',
              bookRoom: 'Reserver la salle',
              gallery: 'Gallerie',
              package: 'Package',
              hotel: 'Hotel',
              contact: 'Contact',
              signIn: 'Se connecter',
              dashboard: 'Tableau de bord',
              logout: 'Déconnexion',
              language: 'Langue'
            },
            pageHeader: {
              default: {
                title: 'LaBertha Villa',
                subtitle: 'Des espaces élégants pour vos événements'
              },
              about: {
                title: 'À propos',
                subtitle: 'Découvrez LaBertha Villa et notre engagement qualité'
              },
              services: {
                title: 'Services',
                subtitle: 'Des offres complètes pour vos événements'
              },
              gallery: {
                title: 'Galerie',
                subtitle: 'Un aperçu des ambiances que nous créons'
              },
              contact: {
                title: 'Contact',
                subtitle: 'Parlons de votre projet événementiel'
              },
              book: {
                title: 'Réserver',
                subtitle: 'Choisissez vos dates et confirmez en ligne'
              },
              package: {
                title: 'Package',
                subtitle: 'Des formules prêtes pour votre événement'
              },
              hotel: {
                title: 'Hotel',
                subtitle: 'Bientot Disponible'
              },
              dashboard: {
                title: 'Tableau de bord',
                subtitle: 'Gérez vos réservations personnelles'
              }
            },
            footer: {
              description: 'Hébergement hôtelier et location de salle de réception à Karurama (Cibitoke), dans la nouvelle province de Bujumbura, Burundi.',
              navigation: 'Navigation',
              contact: 'Contact',
              rights: 'Tous droits réservés'
            },
            home: {
              hero: {
                reserveOnline: 'Réserver en ligne',
                viewGallery: 'Voir la galerie'
              },
              slides: {
                s1Title: 'Des événements élégants dans des espaces premium',
                s1Subtitle: 'Hôtel et salle de réception à Karurama (Cibitoke) — séjours, mariages, séminaires et événements privés.',
                s2Title: 'Réservez facilement en ligne',
                s2Subtitle: 'Choisissez votre salle, vos dates et confirmez votre demande en quelques clics.',
                s3Title: 'Un accompagnement professionnel du début à la fin',
                s3Subtitle: 'Hospitalité burundaise, confort moderne et excellence de service.'
              },
              welcome: {
                kicker: 'Bienvenue',
                title: 'Bienvenue chez LaBertha Villa',
                text: 'Hôtel et location de salle de réception à Karurama (Cibitoke), dans la nouvelle province de Bujumbura, Burundi. Profitez d’un cadre élégant, paisible et sécurisé pour vos séjours professionnels ou touristiques et pour l’organisation d’événements privés ou institutionnels.',
                reserveNow: 'Réserver maintenant',
                contactUs: 'Nous contacter'
              },
              why: {
                title: 'Pourquoi choisir LaBertha Villa',
                subtitle: 'Une expérience fluide, moderne et professionnelle pour tous vos événements.',
                fastBookingTitle: 'Réservation rapide',
                fastBookingText: 'Vérifiez les disponibilités et réservez directement en ligne en quelques clics.',
                flexibleRoomsTitle: 'Salles modulables',
                flexibleRoomsText: 'Plusieurs espaces adaptés à vos besoins, avec capacité et configuration flexibles.',
                supportTitle: 'Support dédié',
                supportText: 'Notre équipe vous accompagne avant, pendant et après votre événement.'
              },
              aboutHighlight: {
                kicker: 'À propos',
                visionTitle: 'Vision',
                visionText: 'Devenir une référence régionale en matière d’hôtellerie et d’événementiel, alliant hospitalité burundaise, confort moderne et excellence de service.',
                missionTitle: 'Mission',
                missionText: 'Offrir des services d’hébergement et d’organisation événementielle de qualité supérieure, adaptés aux besoins des particuliers, entreprises et institutions, dans un environnement chaleureux et professionnel.',
                valuesTitle: 'Nos valeurs',
                values: {
                  hospitality: 'Hospitalité',
                  quality: 'Qualité',
                  professionalism: 'Professionnalisme',
                  integrity: 'Intégrité',
                  satisfaction: 'Satisfaction client'
                },
                learnMore: 'En savoir plus'
              },
              halls: {
                title: 'Nos salles disponibles',
                subtitle: 'Des espaces pensés pour des expériences mémorables.',
                persons: 'pers.',
                perDay: 'Fbu / jour',
                reserveThis: 'Réserver cette salle'
              },
              cta: {
                title: 'Prêt à réserver votre date ?',
                subtitle: 'Consultez les disponibilités et soumettez votre demande en ligne.',
                start: 'Commencer ma réservation'
              },
              findUs: {
                title: 'Nous trouver'
              }
            },
            about: {
              generalTitle: 'Présentation générale',
              generalText: 'LaBertha Villa est un établissement hôtelier et un espace de réception situé à Karurama (Cibitoke), dans la nouvelle province de Bujumbura, Burundi. Nous mettons à disposition des salles adaptées aux événements privés et institutionnels, avec une approche axée sur la qualité, l’accueil et l’efficacité.',
              vision: 'Vision',
              visionText: 'Devenir une référence régionale en matière d’hôtellerie et d’événementiel, en alliant hospitalité burundaise, confort moderne et excellence de service.',
              mission: 'Mission',
              missionText: 'Offrir des services d’hébergement et d’organisation événementielle de qualité supérieure, adaptés aux besoins des particuliers, entreprises et institutions, dans un environnement chaleureux et professionnel.',
              values: 'Valeurs',
              valuesText: 'Hospitalité, qualité, professionnalisme, intégrité et satisfaction client guident chacune de nos prestations.',
              services: 'Nos services',
              strengthsClients: 'Nos atouts & clients',
              strengths: 'Atouts',
              clients: 'Clients',
              clientsItems: {
                individuals: 'Particuliers (mariages, anniversaires, cérémonies)',
                businesses: 'Entreprises (séminaires, ateliers, événements)',
                public: 'Institutions publiques, ONG et projets',
                travelers: 'Voyageurs et visiteurs (séjours)'
              }
            },
            services: {
              title: 'Nos services',
              intro: 'Des prestations flexibles pour accompagner votre événement, de la location à la coordination.',
              viewPackages: 'Voir les packages',
              reserveRoom: 'Reserver la salle',
              lodgingTitle: 'Hébergement hôtelier',
              lodgingText: 'Un hébergement de standing, confortable et soigné pour séjours professionnels ou touristiques.',
              hallTitle: 'Salle de réception',
              hallText: 'Mariages, conférences, séminaires et événements privés ou institutionnels.',
              cateringTitle: 'Restauration & traiteur',
              cateringText: 'Restauration et service traiteur sur demande, adaptés au format de votre événement.',
              outdoorTitle: 'Espaces extérieurs',
              outdoorText: 'Des espaces extérieurs pour événements, dans un environnement calme et naturel.',
              securityTitle: 'Sécurité & parking',
              securityText: 'Cadre élégant, paisible et sécurisé, avec parking sécurisé.',
              partnershipsTitle: 'Partenariats',
              partnershipsText: 'Partenariats ouverts avec entreprises, ONG et institutions.',
              ctaTitle: 'Besoin d’une offre personnalisée ?',
              ctaText: 'Contactez-nous ou réservez directement en ligne.',
              contactUs: 'Nous contacter',
              packages: 'Packages',
              reserve: 'Reserver'
            },
            contact: {
              title: 'Coordonnées',
              sendMessage: 'Envoyer un message',
              name: 'Nom',
              email: 'Email',
              message: 'Message',
              send: 'Envoyer',
              hours: 'Lun - Sam : 08h00 - 19h00',
              findUs: 'Nous trouver',
              successMessage: 'Votre message a été envoyé. Nous vous répondrons rapidement.'
            },
            package: {
              page: {
                pill: 'Packages',
                title: 'Des formules simples, claires et modernes',
                intro: 'Choisissez un package selon votre budget et le type d’événement. Chaque formule peut être ajustée sur demande (décoration, sonorisation, disposition, etc.).',
                meta: {
                  booking: 'Réservation',
                  bookingValue: 'En ligne',
                  confirmation: 'Confirmation',
                  confirmationValue: 'Par email',
                  support: 'Support',
                  supportValue: 'Dédié'
                },
                cards: {
                  essential: {
                    name: 'Essentiel',
                    desc: 'Idéal pour une réservation rapide avec les besoins principaux.',
                    items: {
                      i1: 'Salle + disposition standard',
                      i2: 'Nettoyage inclus',
                      i3: 'Assistance de base sur place',
                      i4: 'Accès calendrier des disponibilités'
                    },
                    action: 'Reserver la salle'
                  },
                  premium: {
                    name: 'Premium',
                    desc: 'Une formule complète pour une expérience fluide et élégante.',
                    items: {
                      i1: 'Décoration de base + éclairage',
                      i2: 'Sonorisation (standard)',
                      i3: 'Accompagnement avant événement',
                      i4: 'Priorité support'
                    },
                    action: 'Demander un devis'
                  },
                  signature: {
                    name: 'Signature',
                    desc: 'Pour les grands événements et une personnalisation totale.',
                    items: {
                      i1: 'Décoration avancée',
                      i2: 'Sonorisation + lumière améliorées',
                      i3: 'Coordination événementielle',
                      i4: 'Options additionnelles à la carte'
                    },
                    action: 'Parler à un conseiller'
                  }
                }
              },
              ctaTitle: 'Besoin d’un package personnalisé ?',
              ctaText: 'Contactez-nous et recevez une proposition adaptée à votre événement.',
              contactUs: 'Nous contacter',
              viewGallery: 'Voir la gallerie',
              reserveRoom: 'Reserver la salle',
              requestQuote: 'Demander un devis',
              talkAdvisor: 'Parler à un conseiller',
              recommended: 'Recommandé',
              popular: 'Populaire',
              custom: 'Sur mesure'
            },
            hotel: {
              comingSoon: 'Bientot Disponible',
              title: 'Hotel LaBertha Villa',
              text: 'Cette section est en cours de préparation. Très bientôt, vous pourrez découvrir nos chambres, nos services et effectuer vos réservations en ligne.',
              backHome: 'Retour à l’accueil'
            },
            gallery: {
              items: {
                weddingSetup: 'Configuration mariage',
                conferenceHall: 'Salle conférence',
                eveningDecor: 'Décoration soirée',
                privateReception: 'Réception privée',
                banquet: 'Banquet',
                corporateEvent: 'Événement corporate'
              }
            },
            booking: {
              calendar: 'Calendrier',
              booked: 'Réservé',
              selection: 'Sélection',
              range: 'Intervalle',
              start: 'Début',
              end: 'Fin',
              notSelected: 'Non sélectionné',
              clear: 'Effacer',
              weekdays: {
                mon: 'Lun',
                tue: 'Mar',
                wed: 'Mer',
                thu: 'Jeu',
                fri: 'Ven',
                sat: 'Sam',
                sun: 'Dim'
              },
              bookingSummary: 'Résumé de réservation',
              hall: 'Salle',
              selectHall: 'Sélectionnez une salle',
              capacity: 'Capacité',
              personsShort: 'pers.',
              pricePerDay: 'Prix / jour',
              duration: 'Durée',
              daysSuffix: 'jour(s)',
              totalEstimated: 'Total estimé',
              customerInfo: 'Informations client',
              fullName: 'Nom complet',
              email: 'Email',
              phone: 'Téléphone',
              eventType: "Type d'événement",
              startDate: 'Date début',
              endDate: 'Date fin',
              hallPlaceholder: 'Sélectionner une salle',
              hallPriceSuffix: 'Fbu/jour',
              submit: {
                sending: 'Envoi en cours...',
                confirm: 'Confirmer la réservation'
              },
              eventTypes: {
                wedding: 'Mariage',
                seminar: 'Séminaire',
                conference: 'Conférence',
                birthday: 'Anniversaire',
                meeting: 'Réunion',
                other: 'Autre'
              },
              notify: {
                hasBookedDates: 'Cette période contient des dates déjà réservées',
                loadHallsFail: 'Impossible de charger les salles',
                selectAtLeastOneDate: 'Veuillez sélectionner au moins une date',
                periodAlreadyBooked: 'Cette période est déjà réservée',
                bookingSuccess: 'Réservation enregistrée avec succès',
                bookingFail: 'Échec de la réservation'
              }
            },
            auth: {
              login: {
                title: 'Bon retour',
                subtitle: 'Connectez-vous pour accéder à votre tableau de bord',
                tabPassword: 'Téléphone + mot de passe',
                tabMagic: 'Lien magique (email)',
                phoneLabel: 'Téléphone (username)',
                phonePlaceholder: 'Ex: 25779382580',
                passwordLabel: 'Mot de passe',
                submit: 'Se connecter',
                emailLabel: 'Email',
                emailPlaceholder: 'Entrer Votre emaail',
                magicSubmit: 'Recevoir un lien de connexion',
                magicHint: 'Vous recevrez un lien de connexion sécurisé valable 15 minutes.',
                noAccount: "Vous n'avez pas de compte ?",
                signUp: "S'inscrire",
                validation: {
                  usernameRequired: "Le nom d'utilisateur est requis",
                  passwordRequired: 'Le mot de passe est requis',
                  emailRequired: 'Email requis'
                },
                notify: {
                  success: 'Connexion réussie !',
                  invalidCredentials: 'Identifiants invalides',
                  genericError: 'Une erreur est survenue. Veuillez réessayer.',
                  magicSent: 'Lien de connexion envoyé par email.',
                  magicSendFail: "Impossible d'envoyer le lien. Réessayez.",
                  magicInvalid: 'Lien invalide ou expiré'
                }
              },
              register: {
                title: 'Créer un compte',
                subtitle: "Rejoignez-nous et commencez dès aujourd'hui",
                phoneLabel: 'Téléphone (chiffres uniquement)',
                phonePlaceholder: 'Ex: 25779382580',
                firstName: 'Prénom',
                lastName: 'Nom',
                email: 'Email',
                password: 'Mot de passe',
                password2: 'Confirmer le mot de passe',
                submit: "S'inscrire",
                haveAccount: 'Vous avez déjà un compte ?',
                signIn: 'Se connecter',
                validation: {
                  phoneRequired: 'Le numéro de téléphone est requis',
                  phoneInvalid: 'Numéro de téléphone invalide',
                  firstNameRequired: 'Le prénom est requis',
                  lastNameRequired: 'Le nom est requis',
                  emailRequired: "L'email est requis",
                  passwordRequired: 'Le mot de passe est requis',
                  password2Required: 'La confirmation du mot de passe est requise',
                  passwordMismatch: 'Les mots de passe ne correspondent pas'
                },
                notify: {
                  success: 'Inscription réussie ! Vous pouvez maintenant vous connecter.',
                  failed: "Échec de l'inscription. Veuillez vérifier les champs.",
                  genericError: 'Une erreur est survenue. Veuillez réessayer.'
                }
              }
            },
            dashboard: {
              loginRequired: 'Connexion requise',
              loginText: 'Connectez-vous pour accéder à votre tableau de bord et voir vos réservations.',
              signIn: 'Se connecter',
              createAccount: 'Créer un compte',
              hello: 'Bonjour {name}',
              client: 'Client',
              subtitle: 'Suivez vos réservations et vos paiements en un coup d’œil.',
              newBooking: 'Nouvelle réservation',
              myBookings: 'Mes réservations',
              pending: 'En attente',
              confirmed: 'Confirmées',
              totalAmount: 'Montant total',
              history: 'Historique de réservation',
              refresh: 'Actualiser',
              table: {
                reference: 'Référence',
                event: 'Événement',
                period: 'Période',
                amount: 'Montant',
                status: 'Statut'
              },
              empty: 'Aucune réservation trouvée.',
              loading: 'Chargement...',
              security: 'Sécurité',
              securitySubtitle: 'Optionnel : définissez un mot de passe permanent. Sinon, vous pouvez continuer à vous connecter via lien magique.',
              newPassword: 'Nouveau mot de passe',
              confirmPassword: 'Confirmer le mot de passe',
              minChars: 'Minimum 6 caractères',
              repeatPassword: 'Répétez le mot de passe',
              saving: 'Enregistrement...',
              save: 'Enregistrer',
              statusText: {
                confirmed: 'Confirmée',
                cancelled: 'Annulée',
                paid: 'Payée',
                pending: 'En attente'
              },
              notify: {
                loadBookingsFail: 'Impossible de charger les réservations',
                passwordMin: 'Mot de passe (min 6 caractères) requis',
                passwordMismatch: 'Les mots de passe ne correspondent pas',
                passwordSetSuccess: 'Mot de passe défini avec succès',
                passwordSetFail: 'Impossible de définir le mot de passe'
              }
            }
          },
          en: {
            nav: {
              home: 'Home',
              about: 'About',
              services: 'Services',
              rooms: 'Halls',
              bookRoom: 'Book a hall',
              gallery: 'Gallery',
              package: 'Packages',
              hotel: 'Hotel',
              contact: 'Contact',
              signIn: 'Sign in',
              dashboard: 'Dashboard',
              logout: 'Logout',
              language: 'Language'
            },
            pageHeader: {
              default: {
                title: 'LaBertha Villa',
                subtitle: 'Elegant spaces for your events'
              },
              about: {
                title: 'About',
                subtitle: 'Discover LaBertha Villa and our quality commitment'
              },
              services: {
                title: 'Services',
                subtitle: 'Complete offers for your events'
              },
              gallery: {
                title: 'Gallery',
                subtitle: 'A glimpse of the atmospheres we create'
              },
              contact: {
                title: 'Contact',
                subtitle: "Let's talk about your event project"
              },
              book: {
                title: 'Booking',
                subtitle: 'Pick your dates and confirm online'
              },
              package: {
                title: 'Packages',
                subtitle: 'Ready-made options for your event'
              },
              hotel: {
                title: 'Hotel',
                subtitle: 'Coming soon'
              },
              dashboard: {
                title: 'Dashboard',
                subtitle: 'Manage your personal bookings'
              }
            },
            footer: {
              description: 'Hotel accommodation and event hall rental in Karurama (Cibitoke), in the new province of Bujumbura, Burundi.',
              navigation: 'Navigation',
              contact: 'Contact',
              rights: 'All rights reserved'
            },
            home: {
              hero: {
                reserveOnline: 'Book online',
                viewGallery: 'View gallery'
              },
              slides: {
                s1Title: 'Elegant events in premium spaces',
                s1Subtitle: 'Hotel and event hall in Karurama (Cibitoke) — stays, weddings, seminars and private events.',
                s2Title: 'Book easily online',
                s2Subtitle: 'Pick your hall and dates and confirm your request in a few clicks.',
                s3Title: 'Professional support from start to finish',
                s3Subtitle: 'Burundian hospitality, modern comfort and service excellence.'
              },
              welcome: {
                kicker: 'Welcome',
                title: 'Welcome to LaBertha Villa',
                text: 'Hotel and event hall rental in Karurama (Cibitoke), in the new province of Bujumbura, Burundi. Enjoy an elegant, peaceful and secure setting for business or leisure stays and for private or institutional events.',
                reserveNow: 'Book now',
                contactUs: 'Contact us'
              },
              why: {
                title: 'Why choose LaBertha Villa',
                subtitle: 'A smooth, modern and professional experience for your events.',
                fastBookingTitle: 'Fast booking',
                fastBookingText: 'Check availability and book online in just a few clicks.',
                flexibleRoomsTitle: 'Flexible halls',
                flexibleRoomsText: 'Multiple spaces with flexible capacity and setup options.',
                supportTitle: 'Dedicated support',
                supportText: 'Our team supports you before, during and after your event.'
              },
              aboutHighlight: {
                kicker: 'About',
                visionTitle: 'Vision',
                visionText: 'Become a regional reference in hospitality and events, combining Burundian hospitality, modern comfort and service excellence.',
                missionTitle: 'Mission',
                missionText: 'Provide high-quality accommodation and event services tailored to individuals, businesses and institutions in a warm and professional environment.',
                valuesTitle: 'Our values',
                values: {
                  hospitality: 'Hospitality',
                  quality: 'Quality',
                  professionalism: 'Professionalism',
                  integrity: 'Integrity',
                  satisfaction: 'Customer satisfaction'
                },
                learnMore: 'Learn more'
              },
              halls: {
                title: 'Available halls',
                subtitle: 'Spaces designed for memorable experiences.',
                persons: 'people',
                perDay: 'BIF / day',
                reserveThis: 'Book this hall'
              },
              cta: {
                title: 'Ready to book your date?',
                subtitle: 'Check availability and submit your request online.',
                start: 'Start my booking'
              },
              findUs: {
                title: 'Find us'
              }
            },
            about: {
              generalTitle: 'General overview',
              generalText: 'LaBertha Villa is a hotel and event venue located in Karurama (Cibitoke), in the new province of Bujumbura, Burundi. We offer spaces for private and institutional events, with a focus on quality, hospitality and efficiency.',
              vision: 'Vision',
              visionText: 'Become a regional reference in hospitality and events by combining Burundian hospitality, modern comfort and service excellence.',
              mission: 'Mission',
              missionText: 'Deliver high-quality accommodation and event services tailored to individuals, businesses and institutions in a warm and professional environment.',
              values: 'Values',
              valuesText: 'Hospitality, quality, professionalism, integrity and customer satisfaction guide every service we provide.',
              services: 'Our services',
              strengthsClients: 'Strengths & clients',
              strengths: 'Strengths',
              clients: 'Clients',
              clientsItems: {
                individuals: 'Individuals (weddings, birthdays, ceremonies)',
                businesses: 'Businesses (seminars, workshops, events)',
                public: 'Public institutions, NGOs and projects',
                travelers: 'Travelers and visitors (stays)'
              }
            },
            services: {
              title: 'Our services',
              intro: 'Flexible services to support your event, from booking to coordination.',
              viewPackages: 'View packages',
              reserveRoom: 'Book a hall',
              lodgingTitle: 'Hotel accommodation',
              lodgingText: 'Comfortable, well-kept accommodation for business or leisure stays.',
              hallTitle: 'Event hall',
              hallText: 'Weddings, conferences, seminars and private or institutional events.',
              cateringTitle: 'Catering',
              cateringText: 'Restaurant and catering service on request, tailored to your event.',
              outdoorTitle: 'Outdoor spaces',
              outdoorText: 'Outdoor spaces for events in a calm, natural environment.',
              securityTitle: 'Security & parking',
              securityText: 'Elegant, peaceful and secure setting with secure parking.',
              partnershipsTitle: 'Partnerships',
              partnershipsText: 'Open partnerships with companies, NGOs and institutions.',
              ctaTitle: 'Need a custom offer?',
              ctaText: 'Contact us or book directly online.',
              contactUs: 'Contact us',
              packages: 'Packages',
              reserve: 'Book'
            },
            contact: {
              title: 'Contact details',
              sendMessage: 'Send a message',
              name: 'Name',
              email: 'Email',
              message: 'Message',
              send: 'Send',
              hours: 'Mon - Sat: 08:00 - 19:00',
              findUs: 'Find us',
              successMessage: 'Your message has been sent. We will get back to you soon.'
            },
            package: {
              page: {
                pill: 'Packages',
                title: 'Simple, clear and modern options',
                intro: 'Choose a package based on your budget and event type. Each option can be adjusted on request (decor, sound system, layout, etc.).',
                meta: {
                  booking: 'Booking',
                  bookingValue: 'Online',
                  confirmation: 'Confirmation',
                  confirmationValue: 'By email',
                  support: 'Support',
                  supportValue: 'Dedicated'
                },
                cards: {
                  essential: {
                    name: 'Essential',
                    desc: 'Ideal for a quick booking with the core needs.',
                    items: {
                      i1: 'Hall + standard layout',
                      i2: 'Cleaning included',
                      i3: 'Basic on-site assistance',
                      i4: 'Access to availability calendar'
                    },
                    action: 'Book a hall'
                  },
                  premium: {
                    name: 'Premium',
                    desc: 'A complete option for a smooth and elegant experience.',
                    items: {
                      i1: 'Basic decor + lighting',
                      i2: 'Sound system (standard)',
                      i3: 'Pre-event support',
                      i4: 'Priority support'
                    },
                    action: 'Request a quote'
                  },
                  signature: {
                    name: 'Signature',
                    desc: 'For major events and full customization.',
                    items: {
                      i1: 'Advanced decor',
                      i2: 'Upgraded sound + lighting',
                      i3: 'Event coordination',
                      i4: 'Optional add-ons'
                    },
                    action: 'Talk to an advisor'
                  }
                }
              },
              ctaTitle: 'Need a custom package?',
              ctaText: 'Contact us and receive a proposal tailored to your event.',
              contactUs: 'Contact us',
              viewGallery: 'View gallery',
              reserveRoom: 'Book a hall',
              requestQuote: 'Request a quote',
              talkAdvisor: 'Talk to an advisor',
              recommended: 'Recommended',
              popular: 'Popular',
              custom: 'Custom'
            },
            hotel: {
              comingSoon: 'Coming soon',
              title: 'Hotel LaBertha Villa',
              text: 'This section is being prepared. Soon you will be able to discover our rooms, services and book online.',
              backHome: 'Back to home'
            },
            gallery: {
              items: {
                weddingSetup: 'Wedding setup',
                conferenceHall: 'Conference hall',
                eveningDecor: 'Evening decor',
                privateReception: 'Private reception',
                banquet: 'Banquet',
                corporateEvent: 'Corporate event'
              }
            },
            booking: {
              calendar: 'Calendar',
              booked: 'Booked',
              selection: 'Selection',
              range: 'Range',
              start: 'Start',
              end: 'End',
              notSelected: 'Not selected',
              clear: 'Clear',
              weekdays: {
                mon: 'Mon',
                tue: 'Tue',
                wed: 'Wed',
                thu: 'Thu',
                fri: 'Fri',
                sat: 'Sat',
                sun: 'Sun'
              },
              bookingSummary: 'Booking summary',
              hall: 'Hall',
              selectHall: 'Select a hall',
              capacity: 'Capacity',
              personsShort: 'people',
              pricePerDay: 'Price / day',
              duration: 'Duration',
              daysSuffix: 'day(s)',
              totalEstimated: 'Estimated total',
              customerInfo: 'Customer information',
              fullName: 'Full name',
              email: 'Email',
              phone: 'Phone',
              eventType: 'Event type',
              startDate: 'Start date',
              endDate: 'End date',
              hallPlaceholder: 'Select a hall',
              hallPriceSuffix: 'BIF/day',
              submit: {
                sending: 'Sending...',
                confirm: 'Confirm booking'
              },
              eventTypes: {
                wedding: 'Wedding',
                seminar: 'Seminar',
                conference: 'Conference',
                birthday: 'Birthday',
                meeting: 'Meeting',
                other: 'Other'
              },
              notify: {
                hasBookedDates: 'This period contains already booked dates',
                loadHallsFail: 'Unable to load halls',
                selectAtLeastOneDate: 'Please select at least one date',
                periodAlreadyBooked: 'This period is already booked',
                bookingSuccess: 'Booking saved successfully',
                bookingFail: 'Booking failed'
              }
            },
            auth: {
              login: {
                title: 'Welcome back',
                subtitle: 'Sign in to access your dashboard',
                tabPassword: 'Phone + password',
                tabMagic: 'Magic link (email)',
                phoneLabel: 'Phone (username)',
                phonePlaceholder: 'Ex: 25779382580',
                passwordLabel: 'Password',
                submit: 'Sign in',
                emailLabel: 'Email',
                emailPlaceholder: 'Enter you email',
                magicSubmit: 'Send me a login link',
                magicHint: 'You will receive a secure login link valid for 15 minutes.',
                noAccount: "Don't have an account?",
                signUp: 'Sign up',
                validation: {
                  usernameRequired: 'Username is required',
                  passwordRequired: 'Password is required',
                  emailRequired: 'Email is required'
                },
                notify: {
                  success: 'Signed in successfully!',
                  invalidCredentials: 'Invalid credentials',
                  genericError: 'Something went wrong. Please try again.',
                  magicSent: 'Login link sent by email.',
                  magicSendFail: 'Unable to send the link. Please try again.',
                  magicInvalid: 'Invalid or expired link'
                }
              },
              register: {
                title: 'Create an account',
                subtitle: 'Join us and get started today',
                phoneLabel: 'Phone (digits only)',
                phonePlaceholder: 'Ex: 25779382580',
                firstName: 'First name',
                lastName: 'Last name',
                email: 'Email',
                password: 'Password',
                password2: 'Confirm password',
                submit: 'Sign up',
                haveAccount: 'Already have an account?',
                signIn: 'Sign in',
                validation: {
                  phoneRequired: 'Phone number is required',
                  phoneInvalid: 'Invalid phone number',
                  firstNameRequired: 'First name is required',
                  lastNameRequired: 'Last name is required',
                  emailRequired: 'Email is required',
                  passwordRequired: 'Password is required',
                  password2Required: 'Password confirmation is required',
                  passwordMismatch: 'Passwords do not match'
                },
                notify: {
                  success: 'Account created! You can now sign in.',
                  failed: 'Sign up failed. Please check the fields.',
                  genericError: 'Something went wrong. Please try again.'
                }
              }
            },
            dashboard: {
              loginRequired: 'Sign in required',
              loginText: 'Sign in to access your dashboard and view your bookings.',
              signIn: 'Sign in',
              createAccount: 'Create an account',
              hello: 'Hello {name}',
              client: 'Customer',
              subtitle: 'Track your bookings and payments at a glance.',
              newBooking: 'New booking',
              myBookings: 'My bookings',
              pending: 'Pending',
              confirmed: 'Confirmed',
              totalAmount: 'Total amount',
              history: 'Booking history',
              refresh: 'Refresh',
              table: {
                reference: 'Reference',
                event: 'Event',
                period: 'Period',
                amount: 'Amount',
                status: 'Status'
              },
              empty: 'No bookings found.',
              loading: 'Loading...',
              security: 'Security',
              securitySubtitle: 'Optional: set a permanent password. Otherwise, you can keep signing in via magic link.',
              newPassword: 'New password',
              confirmPassword: 'Confirm password',
              minChars: 'Minimum 6 characters',
              repeatPassword: 'Repeat password',
              saving: 'Saving...',
              save: 'Save',
              statusText: {
                confirmed: 'Confirmed',
                cancelled: 'Cancelled',
                paid: 'Paid',
                pending: 'Pending'
              },
              notify: {
                loadBookingsFail: 'Unable to load bookings',
                passwordMin: 'Password (min 6 characters) is required',
                passwordMismatch: 'Passwords do not match',
                passwordSetSuccess: 'Password set successfully',
                passwordSetFail: 'Unable to set password'
              }
            }
          }
        }
      }
    }]
  ],
  app: {
    head: {
      title: 'LaBertha Villa',
      meta: [
        { name: 'description', content: 'LaBertha Villa — hôtel et location de salle de réception à Karurama (Cibitoke), dans la nouvelle province de Bujumbura, Burundi.' },
        { property: 'og:title', content: 'LaBertha Villa' },
        { property: 'og:description', content: 'Hébergement hôtelier et organisation d’événements (mariages, conférences, séminaires) dans un cadre élégant, paisible et sécurisé.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: 'https://labertha-villa.com' },
      ],
      link: [
        { rel: 'canonical', href: 'https://labertha-villa.com' },
        {
          rel: "stylesheet",
          href: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css",
          integrity:
            "sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA==",
          crossorigin: "anonymous",
          referrerpolicy: "no-referrer",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@700;800&display=swap"
        }
      ],
      script: [
        { innerHTML: "document.documentElement.classList.add('lv-reveal-ready')" }
      ],
    },
  },
  runtimeConfig: {
    public: {
      // apiBase: "http://127.0.0.1:8000/api/",
      // apiBase: "https://api.labertha-villa.com/api/", 
      apiBase: "https://testapi.labertha-villa.com/api/",
      // Set to false (or NUXT_PUBLIC_MAINTENANCE_MODE=false) to reopen the site.
      maintenanceMode: true,
    },
  },

  css: [
    "@/assets/css/main.css",
    "@/assets/css/components.css",
    "@/assets/css/client.css",
  ],
})

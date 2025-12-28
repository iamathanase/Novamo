/**
 * Novamo Internationalization (i18n)
 * Multi-language support
 */

(function() {
    'use strict';

    // =====================================================
    // TRANSLATIONS
    // =====================================================

    const translations = {
        en: {
            // Navigation
            'nav.home': 'Home',
            'nav.how_it_works': 'How It Works',
            'nav.for_affiliates': 'For Affiliates',
            'nav.for_businesses': 'For Businesses',
            'nav.login': 'Log In',
            'nav.register': 'Get Started',
            'nav.dashboard': 'Dashboard',
            'nav.programs': 'Programs',
            'nav.links': 'My Links',
            'nav.analytics': 'Analytics',
            'nav.wallet': 'Wallet',
            'nav.payouts': 'Payouts',
            'nav.academy': 'Academy',
            'nav.community': 'Community',
            'nav.achievements': 'Achievements',
            'nav.settings': 'Settings',
            'nav.logout': 'Logout',

            // Common
            'common.loading': 'Loading...',
            'common.save': 'Save',
            'common.cancel': 'Cancel',
            'common.delete': 'Delete',
            'common.edit': 'Edit',
            'common.view': 'View',
            'common.search': 'Search',
            'common.filter': 'Filter',
            'common.all': 'All',
            'common.active': 'Active',
            'common.pending': 'Pending',
            'common.completed': 'Completed',
            'common.failed': 'Failed',

            // Dashboard
            'dashboard.welcome': 'Welcome back, {name}! 👋',
            'dashboard.subtitle': "Here's what's happening with your affiliate business today.",
            'dashboard.total_earnings': 'Total Earnings',
            'dashboard.total_clicks': 'Total Clicks',
            'dashboard.conversions': 'Conversions',
            'dashboard.conversion_rate': 'Conversion Rate',
            'dashboard.quick_actions': 'Quick Actions',
            'dashboard.create_link': 'Create Link',
            'dashboard.find_programs': 'Find Programs',
            'dashboard.withdraw': 'Withdraw',
            'dashboard.learn': 'Learn',

            // Programs
            'programs.title': 'Affiliate Programs',
            'programs.subtitle': 'Discover and join top affiliate programs',
            'programs.join': 'Join Program',
            'programs.joined': 'Joined',
            'programs.commission': 'Commission',
            'programs.affiliates': 'Affiliates',

            // Links
            'links.title': 'My Affiliate Links',
            'links.create': 'Create New Link',
            'links.copy': 'Copy Link',
            'links.share': 'Share',
            'links.clicks': 'Clicks',
            'links.earnings': 'Earnings',

            // Wallet
            'wallet.balance': 'Available Balance',
            'wallet.withdraw': 'Withdraw Funds',
            'wallet.history': 'Transaction History',
            'wallet.pending': 'Pending',

            // Auth
            'auth.login': 'Log In',
            'auth.register': 'Create Account',
            'auth.email': 'Email Address',
            'auth.password': 'Password',
            'auth.confirm_password': 'Confirm Password',
            'auth.first_name': 'First Name',
            'auth.last_name': 'Last Name',
            'auth.forgot_password': 'Forgot Password?',
            'auth.no_account': "Don't have an account?",
            'auth.have_account': 'Already have an account?',
            'auth.or_continue': 'Or continue with',

            // Errors
            'error.required': 'This field is required',
            'error.email_invalid': 'Please enter a valid email',
            'error.password_short': 'Password must be at least 8 characters',
            'error.passwords_mismatch': 'Passwords do not match',
            'error.login_failed': 'Invalid email or password',
            'error.network': 'Network error. Please try again.',

            // Success
            'success.saved': 'Changes saved successfully',
            'success.copied': 'Copied to clipboard!',
            'success.link_created': 'Link created successfully',
            'success.withdrawal_requested': 'Withdrawal request submitted'
        },

        fr: {
            // Navigation
            'nav.home': 'Accueil',
            'nav.how_it_works': 'Comment ça marche',
            'nav.for_affiliates': 'Pour les Affiliés',
            'nav.for_businesses': 'Pour les Entreprises',
            'nav.login': 'Connexion',
            'nav.register': 'Commencer',
            'nav.dashboard': 'Tableau de bord',
            'nav.programs': 'Programmes',
            'nav.links': 'Mes Liens',
            'nav.analytics': 'Analytique',
            'nav.wallet': 'Portefeuille',
            'nav.payouts': 'Paiements',
            'nav.academy': 'Académie',
            'nav.community': 'Communauté',
            'nav.achievements': 'Réalisations',
            'nav.settings': 'Paramètres',
            'nav.logout': 'Déconnexion',

            // Common
            'common.loading': 'Chargement...',
            'common.save': 'Enregistrer',
            'common.cancel': 'Annuler',
            'common.delete': 'Supprimer',
            'common.edit': 'Modifier',
            'common.view': 'Voir',
            'common.search': 'Rechercher',
            'common.filter': 'Filtrer',
            'common.all': 'Tout',
            'common.active': 'Actif',
            'common.pending': 'En attente',
            'common.completed': 'Terminé',
            'common.failed': 'Échoué',

            // Dashboard
            'dashboard.welcome': 'Bon retour, {name}! 👋',
            'dashboard.subtitle': "Voici ce qui se passe avec votre entreprise d'affiliation aujourd'hui.",
            'dashboard.total_earnings': 'Gains Totaux',
            'dashboard.total_clicks': 'Clics Totaux',
            'dashboard.conversions': 'Conversions',
            'dashboard.conversion_rate': 'Taux de Conversion',
            'dashboard.quick_actions': 'Actions Rapides',
            'dashboard.create_link': 'Créer un Lien',
            'dashboard.find_programs': 'Trouver des Programmes',
            'dashboard.withdraw': 'Retirer',
            'dashboard.learn': 'Apprendre',

            // Programs
            'programs.title': "Programmes d'Affiliation",
            'programs.subtitle': "Découvrez et rejoignez les meilleurs programmes d'affiliation",
            'programs.join': 'Rejoindre',
            'programs.joined': 'Rejoint',
            'programs.commission': 'Commission',
            'programs.affiliates': 'Affiliés',

            // Auth
            'auth.login': 'Connexion',
            'auth.register': 'Créer un Compte',
            'auth.email': 'Adresse Email',
            'auth.password': 'Mot de passe',
            'auth.forgot_password': 'Mot de passe oublié?',
            'auth.no_account': "Vous n'avez pas de compte?",
            'auth.have_account': 'Vous avez déjà un compte?',

            // Errors
            'error.required': 'Ce champ est requis',
            'error.email_invalid': 'Veuillez entrer un email valide',
            'error.login_failed': 'Email ou mot de passe invalide',

            // Success
            'success.saved': 'Modifications enregistrées',
            'success.copied': 'Copié dans le presse-papiers!'
        },

        es: {
            // Navigation
            'nav.home': 'Inicio',
            'nav.how_it_works': 'Cómo Funciona',
            'nav.for_affiliates': 'Para Afiliados',
            'nav.for_businesses': 'Para Empresas',
            'nav.login': 'Iniciar Sesión',
            'nav.register': 'Comenzar',
            'nav.dashboard': 'Panel',
            'nav.programs': 'Programas',
            'nav.links': 'Mis Enlaces',
            'nav.analytics': 'Analítica',
            'nav.wallet': 'Cartera',
            'nav.payouts': 'Pagos',
            'nav.academy': 'Academia',
            'nav.community': 'Comunidad',
            'nav.achievements': 'Logros',
            'nav.settings': 'Configuración',
            'nav.logout': 'Cerrar Sesión',

            // Common
            'common.loading': 'Cargando...',
            'common.save': 'Guardar',
            'common.cancel': 'Cancelar',
            'common.delete': 'Eliminar',
            'common.edit': 'Editar',
            'common.view': 'Ver',
            'common.search': 'Buscar',

            // Dashboard
            'dashboard.welcome': '¡Bienvenido de nuevo, {name}! 👋',
            'dashboard.subtitle': 'Esto es lo que está pasando con tu negocio de afiliados hoy.',
            'dashboard.total_earnings': 'Ganancias Totales',
            'dashboard.total_clicks': 'Clics Totales',
            'dashboard.conversions': 'Conversiones',
            'dashboard.conversion_rate': 'Tasa de Conversión',

            // Auth
            'auth.login': 'Iniciar Sesión',
            'auth.register': 'Crear Cuenta',
            'auth.email': 'Correo Electrónico',
            'auth.password': 'Contraseña',
            'auth.forgot_password': '¿Olvidaste tu contraseña?',

            // Success
            'success.saved': 'Cambios guardados',
            'success.copied': '¡Copiado al portapapeles!'
        },

        pt: {
            'nav.home': 'Início',
            'nav.login': 'Entrar',
            'nav.register': 'Começar',
            'nav.dashboard': 'Painel',
            'dashboard.welcome': 'Bem-vindo de volta, {name}! 👋',
            'dashboard.total_earnings': 'Ganhos Totais',
            'auth.login': 'Entrar',
            'auth.email': 'Email',
            'auth.password': 'Senha'
        },

        ar: {
            'nav.home': 'الرئيسية',
            'nav.login': 'تسجيل الدخول',
            'nav.register': 'ابدأ الآن',
            'nav.dashboard': 'لوحة التحكم',
            'dashboard.welcome': 'مرحباً بعودتك، {name}! 👋',
            'dashboard.total_earnings': 'إجمالي الأرباح',
            'auth.login': 'تسجيل الدخول',
            'auth.email': 'البريد الإلكتروني',
            'auth.password': 'كلمة المرور'
        }
    };

    // =====================================================
    // I18N CLASS
    // =====================================================

    class I18n {
        constructor() {
            this.currentLocale = this.getStoredLocale() || this.detectLocale();
            this.fallbackLocale = 'en';
        }

        // Detect browser locale
        detectLocale() {
            const browserLang = navigator.language || navigator.userLanguage;
            const shortLang = browserLang.split('-')[0];
            return translations[shortLang] ? shortLang : this.fallbackLocale;
        }

        // Get stored locale
        getStoredLocale() {
            return localStorage.getItem('novamo_locale');
        }

        // Set locale
        setLocale(locale) {
            if (translations[locale]) {
                this.currentLocale = locale;
                localStorage.setItem('novamo_locale', locale);
                document.documentElement.lang = locale;
                
                // Set RTL for Arabic
                if (locale === 'ar') {
                    document.documentElement.dir = 'rtl';
                } else {
                    document.documentElement.dir = 'ltr';
                }
                
                this.updatePageTranslations();
                return true;
            }
            return false;
        }

        // Get current locale
        getLocale() {
            return this.currentLocale;
        }

        // Get available locales
        getAvailableLocales() {
            return Object.keys(translations).map(code => ({
                code,
                name: this.getLocaleName(code)
            }));
        }

        // Get locale name
        getLocaleName(code) {
            const names = {
                en: 'English',
                fr: 'Français',
                es: 'Español',
                pt: 'Português',
                ar: 'العربية'
            };
            return names[code] || code;
        }

        // Translate key
        t(key, params = {}) {
            let text = translations[this.currentLocale]?.[key] || 
                       translations[this.fallbackLocale]?.[key] || 
                       key;

            // Replace parameters
            Object.entries(params).forEach(([param, value]) => {
                text = text.replace(`{${param}}`, value);
            });

            return text;
        }

        // Update all translations on page
        updatePageTranslations() {
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.dataset.i18n;
                const params = el.dataset.i18nParams ? JSON.parse(el.dataset.i18nParams) : {};
                el.textContent = this.t(key, params);
            });

            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                const key = el.dataset.i18nPlaceholder;
                el.placeholder = this.t(key);
            });

            document.querySelectorAll('[data-i18n-title]').forEach(el => {
                const key = el.dataset.i18nTitle;
                el.title = this.t(key);
            });
        }

        // Format number
        formatNumber(number, options = {}) {
            return new Intl.NumberFormat(this.currentLocale, options).format(number);
        }

        // Format currency
        formatCurrency(amount, currency = 'USD') {
            return new Intl.NumberFormat(this.currentLocale, {
                style: 'currency',
                currency
            }).format(amount);
        }

        // Format date
        formatDate(date, options = {}) {
            return new Intl.DateTimeFormat(this.currentLocale, options).format(new Date(date));
        }

        // Format relative time
        formatRelativeTime(date) {
            const rtf = new Intl.RelativeTimeFormat(this.currentLocale, { numeric: 'auto' });
            const diff = Date.now() - new Date(date).getTime();
            const seconds = Math.floor(diff / 1000);
            const minutes = Math.floor(seconds / 60);
            const hours = Math.floor(minutes / 60);
            const days = Math.floor(hours / 24);

            if (days > 0) return rtf.format(-days, 'day');
            if (hours > 0) return rtf.format(-hours, 'hour');
            if (minutes > 0) return rtf.format(-minutes, 'minute');
            return rtf.format(-seconds, 'second');
        }
    }

    // Create global instance
    window.i18n = new I18n();

    // Shorthand function
    window.t = (key, params) => i18n.t(key, params);

    // =====================================================
    // LANGUAGE SWITCHER COMPONENT
    // =====================================================

    function createLanguageSwitcher() {
        const locales = i18n.getAvailableLocales();
        const current = i18n.getLocale();

        const switcher = document.createElement('div');
        switcher.className = 'language-switcher';
        switcher.innerHTML = `
            <button class="language-btn" aria-label="Change language">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="2" y1="12" x2="22" y2="12"/>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
                <span>${i18n.getLocaleName(current)}</span>
            </button>
            <div class="language-dropdown">
                ${locales.map(locale => `
                    <button class="language-option ${locale.code === current ? 'active' : ''}" 
                            data-locale="${locale.code}">
                        ${locale.name}
                    </button>
                `).join('')}
            </div>
        `;

        // Toggle dropdown
        const btn = switcher.querySelector('.language-btn');
        const dropdown = switcher.querySelector('.language-dropdown');
        
        btn.addEventListener('click', () => {
            dropdown.classList.toggle('active');
        });

        // Handle language selection
        switcher.querySelectorAll('.language-option').forEach(option => {
            option.addEventListener('click', () => {
                const locale = option.dataset.locale;
                i18n.setLocale(locale);
                btn.querySelector('span').textContent = i18n.getLocaleName(locale);
                dropdown.classList.remove('active');
                
                // Update active state
                switcher.querySelectorAll('.language-option').forEach(opt => {
                    opt.classList.toggle('active', opt.dataset.locale === locale);
                });

                // Show toast
                if (window.showToast) {
                    showToast(`Language changed to ${i18n.getLocaleName(locale)}`, 'success');
                }
            });
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!switcher.contains(e.target)) {
                dropdown.classList.remove('active');
            }
        });

        return switcher;
    }

    // =====================================================
    // INITIALIZE
    // =====================================================

    function init() {
        // Set document language
        document.documentElement.lang = i18n.getLocale();
        
        // Set RTL if needed
        if (i18n.getLocale() === 'ar') {
            document.documentElement.dir = 'rtl';
        }

        // Update translations
        i18n.updatePageTranslations();

        // Add language switcher to header if placeholder exists
        const placeholder = document.querySelector('.language-switcher-placeholder');
        if (placeholder) {
            placeholder.replaceWith(createLanguageSwitcher());
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

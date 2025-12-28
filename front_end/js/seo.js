/**
 * Novamo SEO & Structured Data
 * JSON-LD, Meta tags, Open Graph, Twitter Cards
 */

(function() {
    'use strict';

    // =====================================================
    // SEO MANAGER
    // =====================================================

    const seoManager = {
        // Set page title
        setTitle(title, suffix = ' | Novamo') {
            document.title = title + suffix;
        },

        // Set meta description
        setDescription(description) {
            let meta = document.querySelector('meta[name="description"]');
            if (!meta) {
                meta = document.createElement('meta');
                meta.name = 'description';
                document.head.appendChild(meta);
            }
            meta.content = description;
        },

        // Set meta keywords
        setKeywords(keywords) {
            let meta = document.querySelector('meta[name="keywords"]');
            if (!meta) {
                meta = document.createElement('meta');
                meta.name = 'keywords';
                document.head.appendChild(meta);
            }
            meta.content = Array.isArray(keywords) ? keywords.join(', ') : keywords;
        },

        // Set canonical URL
        setCanonical(url) {
            let link = document.querySelector('link[rel="canonical"]');
            if (!link) {
                link = document.createElement('link');
                link.rel = 'canonical';
                document.head.appendChild(link);
            }
            link.href = url || window.location.href.split('?')[0];
        },

        // Set Open Graph tags
        setOpenGraph(data) {
            const ogTags = {
                'og:title': data.title,
                'og:description': data.description,
                'og:image': data.image,
                'og:url': data.url || window.location.href,
                'og:type': data.type || 'website',
                'og:site_name': 'Novamo',
                'og:locale': data.locale || 'en_US'
            };

            Object.entries(ogTags).forEach(([property, content]) => {
                if (content) {
                    let meta = document.querySelector(`meta[property="${property}"]`);
                    if (!meta) {
                        meta = document.createElement('meta');
                        meta.setAttribute('property', property);
                        document.head.appendChild(meta);
                    }
                    meta.content = content;
                }
            });
        },

        // Set Twitter Card tags
        setTwitterCard(data) {
            const twitterTags = {
                'twitter:card': data.card || 'summary_large_image',
                'twitter:site': '@novamo',
                'twitter:title': data.title,
                'twitter:description': data.description,
                'twitter:image': data.image
            };

            Object.entries(twitterTags).forEach(([name, content]) => {
                if (content) {
                    let meta = document.querySelector(`meta[name="${name}"]`);
                    if (!meta) {
                        meta = document.createElement('meta');
                        meta.name = name;
                        document.head.appendChild(meta);
                    }
                    meta.content = content;
                }
            });
        },

        // Set all meta tags at once
        setMeta(data) {
            if (data.title) this.setTitle(data.title);
            if (data.description) this.setDescription(data.description);
            if (data.keywords) this.setKeywords(data.keywords);
            this.setCanonical(data.canonical);
            this.setOpenGraph(data);
            this.setTwitterCard(data);
        }
    };

    // =====================================================
    // JSON-LD STRUCTURED DATA
    // =====================================================

    const structuredData = {
        // Add JSON-LD script
        add(data) {
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.textContent = JSON.stringify(data);
            document.head.appendChild(script);
        },

        // Remove existing JSON-LD
        clear() {
            document.querySelectorAll('script[type="application/ld+json"]').forEach(s => s.remove());
        },

        // Organization schema
        organization() {
            return {
                '@context': 'https://schema.org',
                '@type': 'Organization',
                'name': 'Novamo',
                'url': 'https://novamo.com',
                'logo': 'https://novamo.com/images/Novamo.png',
                'description': 'The ultimate affiliate marketing platform. Earn money by promoting products you love.',
                'sameAs': [
                    'https://twitter.com/novamo',
                    'https://facebook.com/novamo',
                    'https://linkedin.com/company/novamo',
                    'https://instagram.com/novamo'
                ],
                'contactPoint': {
                    '@type': 'ContactPoint',
                    'telephone': '+1-800-NOVAMO',
                    'contactType': 'customer service',
                    'availableLanguage': ['English', 'French', 'Spanish']
                }
            };
        },

        // Website schema
        website() {
            return {
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                'name': 'Novamo',
                'url': 'https://novamo.com',
                'potentialAction': {
                    '@type': 'SearchAction',
                    'target': 'https://novamo.com/search?q={search_term_string}',
                    'query-input': 'required name=search_term_string'
                }
            };
        },

        // Software Application schema (for PWA)
        softwareApplication() {
            return {
                '@context': 'https://schema.org',
                '@type': 'SoftwareApplication',
                'name': 'Novamo',
                'operatingSystem': 'Web, iOS, Android',
                'applicationCategory': 'BusinessApplication',
                'offers': {
                    '@type': 'Offer',
                    'price': '0',
                    'priceCurrency': 'USD'
                },
                'aggregateRating': {
                    '@type': 'AggregateRating',
                    'ratingValue': '4.8',
                    'ratingCount': '12847'
                }
            };
        },

        // FAQ schema
        faq(questions) {
            return {
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                'mainEntity': questions.map(q => ({
                    '@type': 'Question',
                    'name': q.question,
                    'acceptedAnswer': {
                        '@type': 'Answer',
                        'text': q.answer
                    }
                }))
            };
        },

        // How-to schema
        howTo(data) {
            return {
                '@context': 'https://schema.org',
                '@type': 'HowTo',
                'name': data.name,
                'description': data.description,
                'totalTime': data.totalTime,
                'step': data.steps.map((step, index) => ({
                    '@type': 'HowToStep',
                    'position': index + 1,
                    'name': step.name,
                    'text': step.text,
                    'image': step.image
                }))
            };
        },

        // Breadcrumb schema
        breadcrumb(items) {
            return {
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                'itemListElement': items.map((item, index) => ({
                    '@type': 'ListItem',
                    'position': index + 1,
                    'name': item.name,
                    'item': item.url
                }))
            };
        },

        // Product schema (for affiliate programs)
        product(data) {
            return {
                '@context': 'https://schema.org',
                '@type': 'Product',
                'name': data.name,
                'description': data.description,
                'image': data.image,
                'brand': {
                    '@type': 'Brand',
                    'name': data.brand
                },
                'offers': {
                    '@type': 'AggregateOffer',
                    'priceCurrency': 'USD',
                    'lowPrice': data.lowPrice,
                    'highPrice': data.highPrice
                },
                'aggregateRating': data.rating ? {
                    '@type': 'AggregateRating',
                    'ratingValue': data.rating.value,
                    'reviewCount': data.rating.count
                } : undefined
            };
        },

        // Article schema (for blog/academy)
        article(data) {
            return {
                '@context': 'https://schema.org',
                '@type': 'Article',
                'headline': data.title,
                'description': data.description,
                'image': data.image,
                'author': {
                    '@type': 'Person',
                    'name': data.author
                },
                'publisher': {
                    '@type': 'Organization',
                    'name': 'Novamo',
                    'logo': {
                        '@type': 'ImageObject',
                        'url': 'https://novamo.com/images/Novamo.png'
                    }
                },
                'datePublished': data.datePublished,
                'dateModified': data.dateModified || data.datePublished
            };
        },

        // Person schema (for testimonials)
        person(data) {
            return {
                '@context': 'https://schema.org',
                '@type': 'Person',
                'name': data.name,
                'jobTitle': data.jobTitle,
                'image': data.image,
                'worksFor': data.company ? {
                    '@type': 'Organization',
                    'name': data.company
                } : undefined
            };
        },

        // Review schema
        review(data) {
            return {
                '@context': 'https://schema.org',
                '@type': 'Review',
                'itemReviewed': {
                    '@type': 'SoftwareApplication',
                    'name': 'Novamo'
                },
                'reviewRating': {
                    '@type': 'Rating',
                    'ratingValue': data.rating,
                    'bestRating': '5'
                },
                'author': {
                    '@type': 'Person',
                    'name': data.author
                },
                'reviewBody': data.text,
                'datePublished': data.date
            };
        },

        // Initialize default schemas
        init() {
            this.add(this.organization());
            this.add(this.website());
            this.add(this.softwareApplication());
        }
    };

    // =====================================================
    // PAGE-SPECIFIC SEO
    // =====================================================

    const pageSEO = {
        home() {
            seoManager.setMeta({
                title: 'Turn Your Influence Into Income',
                description: 'Join thousands building sustainable income through ethical affiliate marketing. Free training, trusted brands, and real opportunities.',
                keywords: ['affiliate marketing', 'earn money online', 'passive income', 'affiliate programs', 'influencer marketing'],
                image: 'https://novamo.com/images/og-home.png'
            });

            structuredData.add(structuredData.faq([
                {
                    question: 'What is Novamo?',
                    answer: 'Novamo is an affiliate marketing platform that connects content creators and influencers with top brands. Earn commissions by promoting products you love.'
                },
                {
                    question: 'How much can I earn with Novamo?',
                    answer: 'Earnings vary based on your audience and effort. Top affiliates earn $10,000+ monthly. Most beginners start earning within their first week.'
                },
                {
                    question: 'Is Novamo free to join?',
                    answer: 'Yes! Novamo is completely free to join. There are no hidden fees or monthly charges. You only earn - never pay.'
                },
                {
                    question: 'How do I get paid?',
                    answer: 'We offer multiple payout methods including PayPal, bank transfer, and cryptocurrency. Minimum payout is just $50.'
                }
            ]));
        },

        howItWorks() {
            seoManager.setMeta({
                title: 'How It Works',
                description: 'Learn how to start earning with Novamo in 3 simple steps. Sign up, choose programs, share links, and earn commissions.',
                keywords: ['how affiliate marketing works', 'start affiliate marketing', 'earn commissions']
            });

            structuredData.add(structuredData.howTo({
                name: 'How to Start Earning with Novamo',
                description: 'A step-by-step guide to becoming a successful affiliate marketer',
                totalTime: 'PT10M',
                steps: [
                    { name: 'Create Your Account', text: 'Sign up for free in under 2 minutes' },
                    { name: 'Choose Programs', text: 'Browse 500+ affiliate programs and join the ones you love' },
                    { name: 'Share Your Links', text: 'Get unique tracking links and share with your audience' },
                    { name: 'Earn Commissions', text: 'Get paid for every sale made through your links' }
                ]
            }));
        },

        dashboard() {
            seoManager.setMeta({
                title: 'Dashboard',
                description: 'Your affiliate marketing command center. Track earnings, manage links, and grow your business.',
                robots: 'noindex, nofollow' // Don't index dashboard
            });
        },

        programs() {
            seoManager.setMeta({
                title: 'Affiliate Programs',
                description: 'Browse 500+ affiliate programs from top brands. Find the perfect programs for your audience and start earning today.',
                keywords: ['affiliate programs', 'best affiliate programs', 'high paying affiliate programs']
            });
        }
    };

    // =====================================================
    // INITIALIZE
    // =====================================================

    function init() {
        // Add default structured data
        structuredData.init();

        // Set canonical URL
        seoManager.setCanonical();

        // Apply page-specific SEO based on current page
        const path = window.location.pathname;
        
        if (path === '/' || path.includes('index.html')) {
            pageSEO.home();
        } else if (path.includes('how-it-works')) {
            pageSEO.howItWorks();
        } else if (path.includes('dashboard.html') && !path.includes('admin')) {
            pageSEO.dashboard();
        } else if (path.includes('programs')) {
            pageSEO.programs();
        }
    }

    // Run on load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export to window
    window.seoManager = seoManager;
    window.structuredData = structuredData;
    window.pageSEO = pageSEO;

})();

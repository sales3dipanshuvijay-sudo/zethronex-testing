document.addEventListener('DOMContentLoaded', () => {
    // --- Phase 5: Cinematic Scroll Engine ---
    
    // 1. Text Splitter Utility (Word-by-Word Staggering)
    const splitTextElements = document.querySelectorAll('.reveal-text');
    splitTextElements.forEach(el => {
        const text = el.innerText;
        el.innerText = '';
        const words = text.split(' ');
        words.forEach((word, wordIndex) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'word';
            wordSpan.style.display = 'inline-block';
            wordSpan.style.marginRight = '0.25em';
            wordSpan.innerText = word;
            // Base delay plus stagger
            const baseDelay = parseFloat(el.getAttribute('data-delay') || '0');
            wordSpan.style.transitionDelay = `${baseDelay + (wordIndex * 0.05)}s`;
            el.appendChild(wordSpan);
        });
    });

    // 2. Advanced Intersection Observer for Staggered Reveals & Themes
    const cinematicObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target.classList.contains('reveal-text')) {
                    entry.target.classList.add('reveal-active');
                }
                if (entry.target.hasAttribute('data-section-theme')) {
                    const theme = entry.target.getAttribute('data-section-theme');
                    document.body.setAttribute('data-theme', theme);
                }
            }
        });
    }, { threshold: 0.2, rootMargin: "-10% 0px -10% 0px" });

    document.querySelectorAll('.reveal-text, [data-section-theme]').forEach(el => cinematicObserver.observe(el));

    // 3. Parallax, 3D Tilt & Story Scroll Listener (Desktop Only for Performance)
    const isMobile = window.innerWidth < 768;
    if (!isMobile) {
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            document.documentElement.style.setProperty('--scroll', scrollY);
            
            // 3D Tilt calculation
            const tiltElements = document.querySelectorAll('.tilt-element');
            tiltElements.forEach(el => {
                const rect = el.getBoundingClientRect();
                const centerY = rect.top + rect.height / 2;
                const viewCenter = window.innerHeight / 2;
                const distance = centerY - viewCenter;
                const tilt = Math.max(-10, Math.min(10, distance * -0.015)); // subtle tilt
                el.style.transform = `rotateX(${tilt}deg) translateY(${distance * -0.05}px)`; // parallax + tilt
            });
            
            // Sticky Scroll Story
            const storyContainer = document.querySelector('.sticky-scroll-container');
            if (storyContainer) {
                const rect = storyContainer.getBoundingClientRect();
                // Progress from 0 to 1 when container is scrolling past viewport
                const rawProgress = -rect.top / (rect.height - window.innerHeight);
                const progress = Math.max(0, Math.min(1, rawProgress));
                
                const steps = document.querySelectorAll('.story-step');
                if(steps.length > 0) {
                    const activeIndex = Math.min(steps.length - 1, Math.floor(progress * steps.length));
                    steps.forEach((step, idx) => {
                        if (idx === activeIndex) {
                            step.classList.add('active');
                        } else {
                            step.classList.remove('active');
                        }
                    });
                }
            }
        });
    }

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Modals
    const modals = document.querySelectorAll('.modal');
    const overlay = document.getElementById('modal-overlay');
    const modalTriggers = document.querySelectorAll('[data-modal]');
    const closeBtns = document.querySelectorAll('.modal-close');

    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            overlay.classList.add('active');
        }
    }

    function closeModals() {
        modals.forEach(m => m.classList.remove('active'));
        overlay.classList.remove('active');
    }

    modalTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const modalId = trigger.getAttribute('data-modal');
            openModal(modalId);
        });
    });

    closeBtns.forEach(btn => btn.addEventListener('click', closeModals));
    overlay.addEventListener('click', closeModals);

    // Product Tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));

            // Add active to current
            btn.classList.add('active');
            const target = document.getElementById(btn.getAttribute('data-tab'));
            if (target) target.classList.add('active');
        });
    });

    // FAQ Accordion
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            // Close all
            faqItems.forEach(i => {
                i.classList.remove('active');
                i.querySelector('.faq-answer').style.maxHeight = null;
            });
            // Open clicked if it wasn't active
            if (!isActive) {
                item.classList.add('active');
                const answer = item.querySelector('.faq-answer');
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });

    // Scroll Animations & Counters
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Trigger counters if inside this section
                const counters = entry.target.querySelectorAll('.counter');
                counters.forEach(counter => {
                    if (!counter.classList.contains('counted')) {
                        counter.classList.add('counted');
                        const target = +counter.getAttribute('data-target');
                        const duration = 2000;
                        const step = target / (duration / 16); // ~60fps
                        let current = 0;
                        
                        const updateCounter = () => {
                            current += step;
                            if (current < target) {
                                counter.innerText = Math.ceil(current).toLocaleString();
                                requestAnimationFrame(updateCounter);
                            } else {
                                counter.innerText = target.toLocaleString();
                            }
                        };
                        updateCounter();
                    }
                });
                
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

    // Live Product Demo Animations
    const chatPreviewWindow = document.querySelector('.mockup-ui-small.chat-preview .chat-window');
    if (chatPreviewWindow) {
        // Reset styles for animation
        const bubbles = chatPreviewWindow.querySelectorAll('.chat-bubble');
        bubbles.forEach(b => {
            b.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        });

        setInterval(() => {
            bubbles.forEach(b => {
                b.style.opacity = '0';
                b.style.transform = 'translateY(10px)';
            });
            
            setTimeout(() => { if(bubbles[0]) { bubbles[0].style.opacity = '1'; bubbles[0].style.transform = 'translateY(0)'; } }, 500);
            setTimeout(() => { if(bubbles[1]) { bubbles[1].style.opacity = '1'; bubbles[1].style.transform = 'translateY(0)'; } }, 2000);
            setTimeout(() => { if(bubbles[2]) { bubbles[2].style.opacity = '1'; bubbles[2].style.transform = 'translateY(0)'; } }, 3500);
        }, 8000);
    }

    const heroChatWindow = document.querySelector('.inbox-mockup .chat-window');
    if (heroChatWindow) {
        const heroBubbles = heroChatWindow.querySelectorAll('.chat-bubble');
        heroBubbles.forEach(b => b.style.transition = 'opacity 0.5s ease');
        
        setInterval(() => {
            if(heroBubbles.length >= 2) {
                heroBubbles[0].style.opacity = '0';
                heroBubbles[1].style.opacity = '0';
                
                setTimeout(() => { heroBubbles[0].style.opacity = '1'; }, 500);
                setTimeout(() => { heroBubbles[1].style.opacity = '1'; }, 2000);
            }
        }, 5000);
    }

    // Form Submission to Google Sheets
    const forms = document.querySelectorAll('.lead-form');
    // The user needs to replace this URL with their Google Apps Script Web App URL
    const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_SCRIPT_WEB_APP_URL_HERE';

    forms.forEach(form => {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'Submitting...';
            submitBtn.disabled = true;

            const formData = new FormData(form);
            
            fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                body: formData,
                mode: 'no-cors' // Prevent CORS errors
            }).then(() => {
                submitBtn.innerText = 'Success!';
                form.reset();
                setTimeout(() => {
                    submitBtn.innerText = originalText;
                    submitBtn.disabled = false;
                    closeModals();
                }, 3000);
            }).catch(error => {
                console.error('Error!', error.message);
                submitBtn.innerText = 'Error! Try Again';
                submitBtn.disabled = false;
            });
        });
    });
});

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Scroll Animations (Intersection Observer)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: stop observing once visible if you only want it to animate once
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-fade-in-up').forEach(element => {
        scrollObserver.observe(element);
    });

    // 2. Animated Counter function
    const animateValue = (obj, start, end, duration) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                const target = parseInt(entry.target.getAttribute('data-target') || 0);
                animateValue(entry.target, 0, target, 2000);
                entry.target.classList.add('counted');
            }
        });
    }, { threshold: 0.5 });
    
    document.querySelectorAll('.stat-counter').forEach(counter => {
        counterObserver.observe(counter);
    });

    // 3. Navbar scroll effect for Dark Theme
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.classList.add('shadow-lg', 'shadow-green-900/20');
                navbar.style.backgroundColor = 'rgba(11, 15, 20, 0.95)';
                navbar.style.backdropFilter = 'blur(10px)';
                navbar.style.borderBottom = '1px solid rgba(0, 255, 156, 0.1)';
            } else {
                navbar.classList.remove('shadow-lg', 'shadow-green-900/20');
                navbar.style.backgroundColor = 'transparent';
                navbar.style.backdropFilter = 'none';
                navbar.style.borderBottom = '1px solid transparent';
            }
        });
    }

    // 4. Mobile Menu Toggle
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
    
    // 5. Card dynamic lighting effect (Cursor tracking glow)
    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // --- Gamification Logic ---
    const updateNavPoints = () => {
        const navPoints = document.getElementById('nav-points');
        if (navPoints) {
            const pts = localStorage.getItem('ecoPoints') || '0';
            navPoints.textContent = pts;
            // Add a little pop animation when points change
            navPoints.parentElement.classList.add('scale-110');
            setTimeout(() => navPoints.parentElement.classList.remove('scale-110'), 200);
        }
    };

    // Initialize points if new user
    if (!localStorage.getItem('ecoPoints')) {
        localStorage.setItem('ecoPoints', '100'); // Starter points
    }
    
    updateNavPoints();

    // Listen for points updates from other pages/scripts
    window.addEventListener('storage', (e) => {
        updateNavPoints();
    });

    // Also update when internal scripts dispatch the event
    window.addEventListener('ecoPointsUpdated', () => {
        updateNavPoints();
    });
});


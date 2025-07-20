document.addEventListener('DOMContentLoaded', () => {

    // --- 1. GENERAL SETUP & HELPERS ---
    const snapContainer = document.getElementById('snap-container');
    const movingDot = document.getElementById('moving-timeline-dot');

    // Function to set dynamic copyright year
    const setCopyrightYear = () => {
        const yearSpan = document.getElementById('copyright-year');
        if (yearSpan) {
            yearSpan.textContent = new Date().getFullYear();
        }
    };


    // --- 2. REVEAL-ON-SCROLL ANIMATIONS ---
    const setupAnimationObserver = () => {
        const animationObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const elementsToReveal = entry.target.querySelectorAll('.reveal-on-scroll');
                    elementsToReveal.forEach(el => el.classList.add('is-visible'));
                    if (entry.target.classList.contains('reveal-on-scroll')) {
                        entry.target.classList.add('is-visible');
                    }
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });

        document.querySelectorAll('.snap-section, #projects-sticky-container').forEach(section => {
            animationObserver.observe(section);
        });
    };


    // --- 3. INTERACTIVE SKILLS MARQUEE ---
    const setupSkillsMarquee = () => {
        const skillsSection = document.getElementById('skills');
        const marqueeRow1 = document.getElementById('marquee-row-1');
        const marqueeRow2 = document.getElementById('marquee-row-2');

        if (!skillsSection || !marqueeRow1 || !marqueeRow2) return;

        const skillsObserver = new IntersectionObserver((entries) => {
            const [entry] = entries;
            const baseDuration = 100;
            if (entry.isIntersecting) {
                const speedChange = 50;
                const newDuration = baseDuration - (entry.intersectionRatio * speedChange);
                marqueeRow1.style.animationDuration = `${newDuration}s`;
                marqueeRow2.style.animationDuration = `${newDuration}s`;
            } else {
                marqueeRow1.style.animationDuration = `${baseDuration}s`;
                marqueeRow2.style.animationDuration = `${baseDuration}s`;
            }
        }, { threshold: Array.from(Array(101).keys(), i => i / 100) });
        skillsObserver.observe(skillsSection);
    };


    // --- 4. TIMELINE DOT VISIBILITY LOGIC ---
    const setupTimelineDot = () => {
        const timelineSections = document.querySelectorAll('.is-timeline');
        if (!movingDot || timelineSections.length === 0) return;

        const visibleTimelineSections = new Set();
        const timelineObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    visibleTimelineSections.add(entry.target);
                } else {
                    visibleTimelineSections.delete(entry.target);
                }
            });

            if (visibleTimelineSections.size > 0) {
                movingDot.style.opacity = '1';
                movingDot.style.pointerEvents = 'auto';
            } else {
                movingDot.style.opacity = '0';
                movingDot.style.pointerEvents = 'none';
            }
        }, {
            threshold: 0.8, // Stricter threshold to prevent flickering on wrong sections
        });
        timelineSections.forEach(section => timelineObserver.observe(section));
    };

    // --- 5. HORIZONTAL SCROLLING PROJECTS (Rebuilt) ---
    const setupHorizontalScroll = () => {
        const projectsWrapper = document.getElementById('projects-wrapper');
        const projectsContainer = document.querySelector('.projects-container');
        if (!snapContainer || !projectsWrapper || !projectsContainer) return;

        const projectSlots = projectsContainer.querySelectorAll('.project-card-slot');
        if (projectSlots.length <= 1) return;

        // Dynamically set the wrapper height to control scroll duration.
        // This gives each project 80vh of scroll "space". Adjust 80 as needed.
        projectsWrapper.style.height = `${80 * projectSlots.length}vh`;

        let isAnimating = false;

        const handleScroll = () => {
            const wrapperRect = projectsWrapper.getBoundingClientRect();

            if (wrapperRect.top <= 0 && wrapperRect.bottom >= window.innerHeight) {
                if (!snapContainer.classList.contains('no-snap')) {
                    snapContainer.classList.add('no-snap');
                }

                // --- BULLETPROOF CALCULATION ---
                // Total distance to travel is (Num of Projects - 1) * screen width
                const totalHorizontalMove = (projectSlots.length - 1) * window.innerWidth;

                // Map vertical scroll progress to horizontal scroll progress
                const verticalScrollRange = projectsWrapper.offsetHeight - window.innerHeight;
                const scrollInsideWrapper = -wrapperRect.top;
                const scrollFraction = Math.max(0, Math.min(1, scrollInsideWrapper / verticalScrollRange));

                // Apply the transform
                const newTranslateX = scrollFraction * totalHorizontalMove;
                projectsContainer.style.transform = `translateX(-${newTranslateX}px)`;

            } else {
                if (snapContainer.classList.contains('no-snap')) {
                    snapContainer.classList.remove('no-snap');
                }
            }
            isAnimating = false;
        };

        const onScroll = () => {
            if (!isAnimating) {
                isAnimating = true;
                window.requestAnimationFrame(handleScroll);
            }
        };
        snapContainer.addEventListener('scroll', onScroll);
    };

    // --- 6. NAVIGATION AND ACTIVE LINK HIGHLIGHTING ---
    const setupNavigation = () => {
        const menuToggle = document.getElementById('menu-toggle');
        const menuClose = document.getElementById('menu-close');
        const mobileMenu = document.getElementById('mobile-menu');
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('.snap-section, #projects-wrapper');

        if (!menuToggle || !menuClose || !mobileMenu) return;

        // Open/Close mobile menu
        const toggleMenu = () => {
            mobileMenu.classList.toggle('is-open');
            document.body.style.overflow = mobileMenu.classList.contains('is-open') ? 'hidden' : '';
        };

        menuToggle.addEventListener('click', toggleMenu);
        menuClose.addEventListener('click', toggleMenu);

        // Close menu when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (mobileMenu.classList.contains('is-open')) {
                    toggleMenu();
                }
            });
        });

        // Active link highlighting on scroll
        const activeLinkObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    document.querySelectorAll('.nav-link.active').forEach(a => a.classList.remove('active'));
                    document.querySelector(`.nav-link[href="#${id}"]`)?.classList.add('active');
                }
            });
        }, { rootMargin: '-50% 0px -50% 0px' }); // Activates when section is in the middle of the screen

        sections.forEach(section => activeLinkObserver.observe(section));
    };
    
    // --- INITIALIZE ALL FEATURES ---
    setCopyrightYear();
    setupAnimationObserver();
    setupSkillsMarquee();
    setupTimelineDot();
    setupHorizontalScroll();
    setupNavigation();
});
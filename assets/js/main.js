(() => {
    const basePath = document.documentElement.dataset.base || '.';

    const resolveUrl = (relativePath) => {
        if (/^(https?:|mailto:|tel:|#)/i.test(relativePath)) {
            return relativePath;
        }
        return `${basePath}/${relativePath}`.replace(/\/{2,}/g, '/');
    };

    const showStatusMessage = (anchor, text) => {
        if (!anchor || !anchor.parentElement) return;
        let status = anchor.parentElement.querySelector('.site-status');
        if (!status) {
            status = document.createElement('p');
            status.className = 'site-status';
            status.setAttribute('role', 'status');
            status.setAttribute('aria-live', 'polite');
            anchor.insertAdjacentElement('afterend', status);
        }
        status.textContent = text;
    };

    /* ----------------------------------------------------------------------
       1. Responsive Navbar Toggle & Dropdown Accessibility
       ---------------------------------------------------------------------- */
    const navbarToggler = document.querySelector('.navbar-toggler[data-bs-target]');
    if (navbarToggler) {
        const targetId = navbarToggler.getAttribute('data-bs-target')?.replace(/^#/, '');
        const collapseEl = targetId ? document.getElementById(targetId) : null;
        if (collapseEl) {
            navbarToggler.removeAttribute('data-bs-toggle');
            navbarToggler.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();
                const isExpanded = navbarToggler.getAttribute('aria-expanded') === 'true';
                navbarToggler.setAttribute('aria-expanded', String(!isExpanded));
                collapseEl.classList.toggle('show', !isExpanded);
            });
        }
    }

    const dropdownTriggers = [...document.querySelectorAll('[data-bs-toggle="dropdown"]')];
    const closeAllDropdowns = () => {
        dropdownTriggers.forEach((trigger) => {
            trigger.setAttribute('aria-expanded', 'false');
            trigger.closest('.dropdown')?.querySelector('.dropdown-menu')?.classList.remove('show');
        });
    };

    dropdownTriggers.forEach((trigger) => {
        trigger.removeAttribute('data-bs-toggle');
        trigger.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            const menu = trigger.closest('.dropdown')?.querySelector('.dropdown-menu');
            const isOpen = trigger.getAttribute('aria-expanded') === 'true';
            closeAllDropdowns();
            if (!isOpen) {
                trigger.setAttribute('aria-expanded', 'true');
                menu?.classList.add('show');
            }
        });
    });

    document.addEventListener('click', (event) => {
        if (!event.target.closest('.dropdown')) {
            closeAllDropdowns();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeAllDropdowns();
        }
    });

    /* ----------------------------------------------------------------------
       2. Scroll Reveal Animations
       ---------------------------------------------------------------------- */
    const revealTargets = document.querySelectorAll(
        '.candidate-card, .company-group, .service-card, .plan-card, .job-card, .faq-item'
    );
    if (revealTargets.length) {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(
                (entries, obs) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('site-revealed');
                            obs.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.08 }
            );
            revealTargets.forEach((el) => {
                el.classList.add('site-reveal');
                observer.observe(el);
            });
        } else {
            revealTargets.forEach((el) => el.classList.add('site-revealed'));
        }
    }

    /* ----------------------------------------------------------------------
       3. Home Page: Hero Search, Category Filter, Table Sorting, Pagination
       ---------------------------------------------------------------------- */
    const jobSearchInput = document.querySelector('.search-box');
    const jobSearchBtn = document.querySelector('.search-button');
    const jobCards = [...document.querySelectorAll('.job-card')];

    if (jobSearchInput && jobSearchBtn && jobCards.length) {
        const filterJobs = (queryText) => {
            const query = queryText.trim().toLowerCase();
            let matches = 0;
            jobCards.forEach((card) => {
                const visible = !query || card.textContent.toLowerCase().includes(query);
                card.hidden = !visible;
                if (visible) matches += 1;
            });
            const wrapper = document.querySelector('.hero-search-wrapper') || jobSearchBtn;
            showStatusMessage(
                wrapper,
                query ? `${matches} matching job${matches === 1 ? '' : 's'} found.` : 'Showing all latest jobs.'
            );
            document.getElementById('latest-jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        jobSearchInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                filterJobs(jobSearchInput.value);
            }
        });

        jobSearchBtn.addEventListener('click', () => filterJobs(jobSearchInput.value));

        document.querySelectorAll('.service-card').forEach((card) => {
            card.addEventListener('click', () => {
                const category = card.querySelector('h3')?.textContent.trim() || '';
                jobSearchInput.value = '';
                jobCards.forEach((jobCard) => {
                    jobCard.hidden = false;
                });
                const section = document.getElementById('latest-jobs');
                if (section) {
                    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    showStatusMessage(section.querySelector('.section-header') || section, `Browsing opportunities in ${category}.`);
                }
            });
        });
    }

    document.querySelectorAll('.job-apply-btn').forEach((btn) => {
        btn.addEventListener('click', (event) => {
            event.preventDefault();
            showStatusMessage(btn, 'Application draft ready — please log in to submit your resume.');
        });
    });

    const freelancerTable = document.getElementById('freelancers-table');
    if (freelancerTable) {
        const headers = [...freelancerTable.querySelectorAll('thead th')];
        const tbody = freelancerTable.querySelector('tbody');
        headers.forEach((th, colIndex) => {
            th.style.cursor = 'pointer';
            th.setAttribute('title', 'Click to sort');
            let ascending = true;
            th.addEventListener('click', () => {
                const rows = [...tbody.querySelectorAll('tr')];
                rows.sort((a, b) => {
                    const aText = a.children[colIndex]?.textContent.trim() || '';
                    const bText = b.children[colIndex]?.textContent.trim() || '';
                    const aNum = parseFloat(aText.replace(/[^0-9.-]/g, ''));
                    const bNum = parseFloat(bText.replace(/[^0-9.-]/g, ''));
                    let cmp;
                    if (!Number.isNaN(aNum) && !Number.isNaN(bNum) && /^[$\d.,\s]+$/.test(aText)) {
                        cmp = aNum - bNum;
                    } else {
                        cmp = aText.localeCompare(bText);
                    }
                    return ascending ? cmp : -cmp;
                });
                ascending = !ascending;
                headers.forEach((header) => {
                    const icon = header.querySelector('.icon-arrow');
                    if (icon) icon.textContent = '↑';
                });
                const activeIcon = th.querySelector('.icon-arrow');
                if (activeIcon) activeIcon.textContent = ascending ? '↓' : '↑';
                rows.forEach((row) => tbody.appendChild(row));
            });
        });
    }

    /* ----------------------------------------------------------------------
       4. Pagination Controls (Home & Candidates)
       ---------------------------------------------------------------------- */
    document.querySelectorAll('.pagination-bar').forEach((bar) => {
        const pageLinks = [...bar.querySelectorAll('.page-num')];
        const prevBtn = bar.querySelector('[data-page="prev"]');
        const nextBtn = bar.querySelector('[data-page="next"]');
        if (!pageLinks.length) return;

        let currentIndex = Math.max(0, pageLinks.findIndex((link) => link.classList.contains('is-active')));
        const setActivePage = (index) => {
            currentIndex = Math.max(0, Math.min(pageLinks.length - 1, index));
            pageLinks.forEach((link, idx) => {
                link.classList.toggle('is-active', idx === currentIndex);
                if (idx === currentIndex) {
                    link.setAttribute('aria-current', 'page');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        };

        pageLinks.forEach((link, idx) => {
            link.addEventListener('click', (event) => {
                event.preventDefault();
                setActivePage(idx);
            });
        });
        prevBtn?.addEventListener('click', () => setActivePage(currentIndex - 1));
        nextBtn?.addEventListener('click', () => setActivePage(currentIndex + 1));
    });

    /* ----------------------------------------------------------------------
       5. Candidates Page: Live Search, Skill Tag Filter & Sorting
       ---------------------------------------------------------------------- */
    const candidateList = document.getElementById('candidate-list');
    const locationInput = document.getElementById('filter-location');
    const skillInput = document.getElementById('filter-skill');
    const categorySelect = document.getElementById('filter-category');
    const sortSelect = document.getElementById('sort-candidates');
    const candidateCountEl = document.getElementById('candidate-count');

    if (candidateList && locationInput && skillInput) {
        const candidateCards = [...candidateList.querySelectorAll('.candidate-card')];

        const applyCandidateFilters = () => {
            const loc = locationInput.value.trim().toLowerCase();
            const skill = skillInput.value.trim().toLowerCase();
            const category = (categorySelect?.value || '').toLowerCase();
            let visibleCount = 0;

            candidateCards.forEach((card) => {
                const text = card.textContent.toLowerCase();
                const cardRole = (card.dataset.role || '').toLowerCase();
                const matchesLoc = !loc || text.includes(loc);
                const matchesSkill = !skill || text.includes(skill);
                const matchesCat = !category || category === 'all' || cardRole.includes(category) || text.includes(category);
                const visible = matchesLoc && matchesSkill && matchesCat;
                card.hidden = !visible;
                if (visible) visibleCount += 1;
            });

            if (candidateCountEl) {
                candidateCountEl.textContent = String(visibleCount);
            }
        };

        locationInput.addEventListener('input', applyCandidateFilters);
        skillInput.addEventListener('input', applyCandidateFilters);
        categorySelect?.addEventListener('change', applyCandidateFilters);

        candidateList.querySelectorAll('.skill-tag').forEach((tag) => {
            tag.addEventListener('click', () => {
                const value = tag.textContent.trim();
                skillInput.value = skillInput.value.trim().toLowerCase() === value.toLowerCase() ? '' : value;
                applyCandidateFilters();
            });
        });

        sortSelect?.addEventListener('change', () => {
            const mode = sortSelect.value;
            const sorted = [...candidateCards].sort((a, b) => {
                if (mode === 'name-asc') {
                    return (a.dataset.name || '').localeCompare(b.dataset.name || '');
                }
                if (mode === 'name-desc') {
                    return (b.dataset.name || '').localeCompare(a.dataset.name || '');
                }
                if (mode === 'rate-desc') {
                    return Number(b.dataset.rate || 0) - Number(a.dataset.rate || 0);
                }
                if (mode === 'rate-asc') {
                    return Number(a.dataset.rate || 0) - Number(b.dataset.rate || 0);
                }
                return Number(a.dataset.order || 0) - Number(b.dataset.order || 0);
            });
            sorted.forEach((card) => candidateList.appendChild(card));
        });
    }

    /* ----------------------------------------------------------------------
       6. Companies Page: Alphabet Filter
       ---------------------------------------------------------------------- */
    const companyGroups = [...document.querySelectorAll('.company-group')];
    const alphaLinks = [...document.querySelectorAll('.alpha-bar a')];
    const companyStatus = document.getElementById('company-filter-status');

    if (companyGroups.length && alphaLinks.length) {
        const filterCompaniesByLetter = (letter) => {
            let visibleCount = 0;
            companyGroups.forEach((group) => {
                const groupLetter = (group.dataset.letter || '').toUpperCase();
                const visible = !letter || groupLetter === letter.toUpperCase();
                group.hidden = !visible;
                if (visible) visibleCount += 1;
            });
            if (companyStatus) {
                companyStatus.textContent = letter
                    ? visibleCount
                        ? `Showing companies starting with "${letter}". Click "${letter}" again to show all.`
                        : `No companies listed under "${letter}" yet.`
                    : '';
            }
        };

        alphaLinks.forEach((link) => {
            link.addEventListener('click', (event) => {
                event.preventDefault();
                const letter = link.textContent.trim();
                const wasActive = link.getAttribute('aria-current') === 'true';
                alphaLinks.forEach((item) => item.removeAttribute('aria-current'));
                if (wasActive) {
                    filterCompaniesByLetter('');
                } else {
                    link.setAttribute('aria-current', 'true');
                    filterCompaniesByLetter(letter);
                }
            });
        });
    }

    /* ----------------------------------------------------------------------
       7. Forms: Contact, Post Job Step 2, Login, Sign Up & Newsletter
       ---------------------------------------------------------------------- */
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!contactForm.reportValidity()) return;
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            showStatusMessage(submitBtn, 'Thank you! Your message has been recorded (demo mode — connect a backend API to send).');
            contactForm.reset();
        });
    }

    const selectedPlanEl = document.getElementById('selected-plan');
    const jobPostForm = document.getElementById('job-form');
    if (selectedPlanEl) {
        const planNames = {
            free: 'Free Plan ($0)',
            standard: 'Standard Plan ($39)',
            premium: 'Premium Plan ($100)'
        };
        const selectedPlan = new URLSearchParams(window.location.search).get('plan');
        if (selectedPlan && planNames[selectedPlan]) {
            selectedPlanEl.textContent = `Selected: ${planNames[selectedPlan]}`;
        }
    }
    if (jobPostForm) {
        jobPostForm.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!jobPostForm.reportValidity()) return;
            const status = document.getElementById('form-status');
            if (status) {
                status.textContent = 'Job details validated! Ready to publish once connected to a backend server.';
                status.hidden = false;
            }
            jobPostForm.reset();
        });
    }

    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        const password = signupForm.querySelector('[name="password"]');
        const confirmPassword = signupForm.querySelector('[name="confirm-password"]');
        const validateMatch = () => {
            if (password && confirmPassword) {
                confirmPassword.setCustomValidity(
                    password.value === confirmPassword.value ? '' : 'Passwords do not match.'
                );
            }
        };
        password?.addEventListener('input', validateMatch);
        confirmPassword?.addEventListener('input', validateMatch);
        signupForm.addEventListener('submit', (event) => {
            event.preventDefault();
            validateMatch();
            if (!signupForm.reportValidity()) return;
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            showStatusMessage(submitBtn, 'Registration details validated! Demo mode — redirecting to home...');
            setTimeout(() => {
                window.location.assign(resolveUrl('index.html'));
            }, 900);
        });
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!loginForm.reportValidity()) return;
            window.location.assign(resolveUrl('index.html'));
        });
    }

    document.querySelectorAll('.subscribe-form').forEach((form) => {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = form.querySelector('input[type="email"]');
            if (!input || !input.reportValidity()) return;
            showStatusMessage(form, 'Subscribed! (Static demo — connect a newsletter API for live delivery.)');
            form.reset();
        });
    });
})();

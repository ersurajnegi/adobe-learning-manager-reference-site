/*
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

(function (document, window, $) {
    "use strict";

    // Selectors
    const SELECTORS = {
        menuToggle: '.aangandco-menu-toggle',
        mobileNav: '.aangandco-mobile-nav',
        mobileNavClose: '.aangandco-mobile-nav-close',
        profileTrigger: '.aangandco-profile-trigger',
        profileDropdown: '.aangandco-profile-dropdown',
        avatar: '.aangandco-avatar',
        dropdownAvatar: '.aangandco-dropdown-avatar',
        mobileAvatar: '.aangandco-mobile-avatar',
        dropdownName: '.aangandco-dropdown-name',
        mobileUserName: '.aangandco-mobile-user-name',
        homeNav: '.aangandco-home-nav',
        learningNav: '.aangandco-learning-nav',
        communityNav: '.aangandco-community-nav',
        loginBtn: '.aangandco-login-btn',
        logoutBtn: '.aangandco-logout-btn',
        registerBtn: '.aangandco-register-btn',
        profileLink: '.aangandco-profile-link'
    };

    const DEFAULT_USER_AVATAR = '/content/dam/learning/site/default_user_avatar.svg';

    function isAuthor() {
        return window.ALM && window.ALM.ALMConfig && window.ALM.ALMConfig.authorMode === true;
    }

    function isPrimeUserLoggedIn() {
        return window.ALM && window.ALM.isPrimeUserLoggedIn && window.ALM.isPrimeUserLoggedIn();
    }

    function updateUserProfile(imageURL, userName) {
        $(SELECTORS.avatar).attr('src', imageURL);
        $(SELECTORS.dropdownAvatar).attr('src', imageURL);
        $(SELECTORS.mobileAvatar).attr('src', imageURL);
        if (userName) {
            $(SELECTORS.dropdownName).text(userName);
            $(SELECTORS.mobileUserName).text(userName);
        }
    }

    function highlightActiveNav() {
        if (!window.ALM || !window.ALM.getALMConfig) return;
        
        const ALM_CONFIG = window.ALM.getALMConfig();
        const currentPath = window.location.pathname;

        const navMap = {
            [ALM_CONFIG.homePath]: SELECTORS.homeNav,
            [ALM_CONFIG.learningPath]: SELECTORS.learningNav,
            [ALM_CONFIG.communityPath]: SELECTORS.communityNav
        };

        const activeSelector = navMap[currentPath];
        if (activeSelector) {
            $(activeSelector).addClass('active');
        }
    }

    function setupLoginButtons() {
        if (isAuthor()) {
            // In author mode, hide all login/logout/register options
            $(SELECTORS.loginBtn).hide();
            $(SELECTORS.logoutBtn).hide();
            $(SELECTORS.registerBtn).hide();
            if (!isPrimeUserLoggedIn()) {
                $(SELECTORS.profileLink).hide();
            }
        } else {
            if (isPrimeUserLoggedIn()) {
                $(SELECTORS.loginBtn).hide();
                $(SELECTORS.registerBtn).hide();
            } else {
                $(SELECTORS.logoutBtn).hide();
                $(SELECTORS.profileLink).hide();
            }
        }
    }

    function fetchProfileDetails() {
        if (!window.ALM || !window.ALM.getALMUser) return;
        
        window.ALM.getALMUser().then(function (user) {
            try {
                const userAttrs = JSON.parse(user).data.attributes;
                updateUserProfile(userAttrs.avatarUrl, userAttrs.name);
            } catch (e) {
                console.error('Unable to fetch user details.');
            }
        });
    }

    function setupEventListeners() {
        // Mobile menu toggle
        $(SELECTORS.menuToggle).on('click', function() {
            $(SELECTORS.mobileNav).addClass('open');
            document.body.style.overflow = 'hidden';
        });

        // Mobile menu close
        $(SELECTORS.mobileNavClose).on('click', function() {
            $(SELECTORS.mobileNav).removeClass('open');
            document.body.style.overflow = '';
        });

        // Close mobile menu when clicking outside
        $(SELECTORS.mobileNav).on('click', function(e) {
            if (e.target === this) {
                $(this).removeClass('open');
                document.body.style.overflow = '';
            }
        });

        // Profile dropdown toggle
        $(SELECTORS.profileTrigger).on('click', function(e) {
            e.stopPropagation();
            $(SELECTORS.profileDropdown).toggleClass('open');
        });

        // Close dropdown when clicking outside
        $(document).on('click', function(e) {
            if (!$(e.target).closest(SELECTORS.profileTrigger).length &&
                !$(e.target).closest(SELECTORS.profileDropdown).length) {
                $(SELECTORS.profileDropdown).removeClass('open');
            }
        });

        // Navigation
        $(SELECTORS.homeNav).on('click', function() {
            if (window.ALM && window.ALM.navigateToHomePage) {
                window.ALM.navigateToHomePage();
            }
        });

        $(SELECTORS.learningNav).on('click', function() {
            if (window.ALM && window.ALM.navigateToLearningPage) {
                window.ALM.navigateToLearningPage();
            }
            if (window.ALM && window.ALM.navigateToMyLearningPage) {
                window.ALM.navigateToMyLearningPage();
            }
        });

        $(SELECTORS.communityNav).on('click', function() {
            if (window.ALM && window.ALM.navigateToCommunityPage) {
                window.ALM.navigateToCommunityPage();
            }
        });

        // Auth actions
        $(SELECTORS.loginBtn).on('click', function() {
            if (window.ALM && window.ALM.handleLogIn) {
                window.ALM.handleLogIn();
            }
        });

        $(SELECTORS.logoutBtn).on('click', function() {
            if (window.ALM && window.ALM.handleLogOut) {
                window.ALM.handleLogOut();
            }
        });

        $(SELECTORS.registerBtn).on('click', function() {
            if (window.ALM && window.ALM.handleRegister) {
                window.ALM.handleRegister();
            }
        });

        $(SELECTORS.profileLink).on('click', function() {
            if (window.ALM && window.ALM.navigateToProfilePage) {
                window.ALM.navigateToProfilePage();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', function() {
        setupLoginButtons();
        highlightActiveNav();
        setupEventListeners();

        if (isPrimeUserLoggedIn()) {
            fetchProfileDetails();
        } else {
            updateUserProfile(DEFAULT_USER_AVATAR, 'Guest');
        }
    });

    // Expose update function for external use
    window.ALM = window.ALM || {};
    window.ALM.updateAangandcoUserProfile = updateUserProfile;

})(document, window, jQuery);


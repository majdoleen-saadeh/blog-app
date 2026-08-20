<?php

use CodeIgniter\Router\RouteCollection;


/** @var RouteCollection $routes */

$routes->get('/', 'Home::index');

$routes->group('api/v1', function ($routes) {
    //public routes
    $routes->group('auth', function ($routes) {
        $routes->post('register', 'Users::processRegister');
        $routes->post('login', 'Users::processLogin');
        $routes->post('forgot-password', 'Users::forgotPassword'); // Added
        $routes->post('reset-password', 'Users::processResetPassword');
    });

    // Public User & Posts Routes
    $routes->get('users', 'Users::index');
    $routes->get('users/(:num)', 'Users::show/$1'); // Public Profile
    $routes->get('users/(:num)/posts', 'Posts::getUserPosts/$1'); // Public User Posts

    $routes->get('posts', 'Posts::index'); // All published posts (with search)
    $routes->get('posts/(:num)', 'Posts::show/$1'); // Post details
    $routes->get('posts/(:num)/comments', 'Comments::index/$1'); // Comments list for a post
    $routes->get('posts/(:num)/votes', 'Votes::count/$1'); // Votes count for a post
    //token data
    $routes->group('', ['filter' => 'auth'], function ($routes) {

        // Auth Actions
        $routes->post('auth/logout', 'Users::logout');

        // User Profile (Me)
        $routes->get('me', 'Me::index');
        $routes->post('me', 'Me::update'); // Changed to POST
        $routes->post('me/avatar', 'Me::uploadAvatar');
        $routes->post('me/password', 'Me::changePassword'); // Added

        // Personal Posts
        $routes->get('me/posts', 'Posts::myPosts'); // Added for filtering (All, Draft, Published)
        $routes->get('me/saved-posts', 'SavedPosts::index'); // Saved (bookmarked) posts

        // Posts Management
        $routes->post('posts', 'Posts::create');
        $routes->post('posts/(:num)', 'Posts::update/$1'); // POST used for multipart/form-data (image updates)
        $routes->delete('posts/(:num)', 'Posts::delete/$1');

        // Comments Management
        $routes->post('posts/(:num)/comments', 'Comments::create/$1');
        $routes->delete('comments/(:num)', 'Comments::delete/$1');

        // Votes (Likes) Management
        $routes->post('posts/(:num)/votes/toggle', 'Votes::toggle/$1');

        // Saved Posts (Bookmarks) Management
        $routes->post('posts/(:num)/save/toggle', 'SavedPosts::toggle/$1');

        // Dashboard
        $routes->get('dashboard', 'Dashboard::index');
    });
});

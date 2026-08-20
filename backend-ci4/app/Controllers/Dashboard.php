<?php

namespace App\Controllers;

use App\Models\PostModel;
use App\Models\CommentModel;

class Dashboard extends BaseController
{
    public function index()
    {
        $userId = $this->getUserIdFromToken();

        $postModel = new PostModel();
        $commentModel = new CommentModel();

        // how many posts, published posts, and draft posts for the authenticated user
        $totalPosts = $postModel->where('user_id', $userId)->countAllResults();

        // published posts
        $publishedPosts = $postModel->where('user_id', $userId)
            ->where('status', 'published')
            ->countAllResults();

        // draft posts
        $draftPosts = $postModel->where('user_id', $userId)
            ->where('status', 'draft')
            ->countAllResults();
        $commentsMade = $commentModel->where('user_id', $userId)->countAllResults();

        $data = [
            'total_posts'     => $totalPosts,
            'published_posts' => $publishedPosts,
            'draft_posts'     => $draftPosts,
            'comments_made'   => $commentsMade
        ];

        return $this->sendResponse($data, 'Dashboard data retrieved successfully.');
    }
}

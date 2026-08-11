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
        //how many posts, published posts, draft posts, and comments received for the authenticated user
        $totalPosts = $postModel->where('user_id', $userId)->countAllResults();
        //published posts
        $publishedPosts = $postModel->where('user_id', $userId)
            ->where('status', 'published')
            ->countAllResults();
        //draft posts
        $draftPosts = $postModel->where('user_id', $userId)
            ->where('status', 'draft')
            ->countAllResults();

        //comments received on the user's posts
        $commentsReceived = $commentModel->select('comments.id')
            ->join('posts', 'posts.id = comments.post_id')
            ->where('posts.user_id', $userId)
            ->countAllResults();

        $data = [
            'total_posts'       => $totalPosts,
            'published_posts'   => $publishedPosts,
            'draft_posts'       => $draftPosts,
            'comments_received' => $commentsReceived
        ];

        return $this->sendResponse($data, 'Dashboard data retrieved successfully.');
    }
}

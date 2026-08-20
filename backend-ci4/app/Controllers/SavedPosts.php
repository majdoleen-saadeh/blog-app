<?php

namespace App\Controllers;

use App\Models\SavedPostModel;
use App\Models\PostModel;

class SavedPosts extends BaseController
{
    public function index()
    {
        $userId = $this->getUserIdFromToken();
        if (!$userId) {
            return $this->sendError('Unauthorized.', 401);
        }

        $db = \Config\Database::connect();
        $savedPosts = $db->table('saved_posts')
            ->select('posts.id, posts.title, posts.body, posts.featured_image, posts.status, posts.published_at, posts.user_id, user_profiles.display_name as author_name, saved_posts.created_at as saved_at')
            ->join('posts', 'posts.id = saved_posts.post_id')
            ->join('user_profiles', 'user_profiles.user_id = posts.user_id', 'left')
            ->where('saved_posts.user_id', $userId)
            ->orderBy('saved_posts.created_at', 'DESC')
            ->get()
            ->getResultArray();

        foreach ($savedPosts as &$post) {
            if (!empty($post['featured_image'])) {
                $post['featured_image_url'] = base_url('uploads/posts/' . $post['featured_image']);
            }
        }

        return $this->sendResponse($savedPosts, 'Saved posts retrieved successfully.');
    }
    public function toggle(int $postId)
    {
        $userId = $this->getUserIdFromToken();
        if (!$userId) {
            return $this->sendError('Unauthorized.', 401);
        }

        $postModel = new PostModel();
        $post = $postModel->find($postId);
        if (!$post) {
            return $this->sendError('Post not found.', 404);
        }

        $model = new SavedPostModel();
        $existingSave = $model->where(['post_id' => $postId, 'user_id' => $userId])->first();

        if ($existingSave) {

            $model->delete($existingSave['id']);
            $isSaved = false;
        } else {

            $model->insert(['post_id' => $postId, 'user_id' => $userId]);
            $isSaved = true;
        }

        return $this->sendResponse([
            'post_id'  => $postId,
            'is_saved' => $isSaved,
        ], $isSaved ? 'Post saved.' : 'Post removed from saved.');
    }
}
